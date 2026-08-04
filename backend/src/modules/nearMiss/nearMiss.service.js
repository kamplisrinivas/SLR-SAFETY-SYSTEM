const prisma = require('../../config/db');

/* ============================= */
/* HELPERS */
/* ============================= */

const generateCaseNumber = async () => {
  const count = await prisma.nearMiss.count();
  return `NM-${String(count + 1).padStart(5, '0')}`;
};

// Notifications are matched by userName (via Employee), not a userId FK.
// This resolves the canonical name for a given User the same way notification.controller.js does.
const resolveEmployeeName = async (user) => {
  if (!user) return null;
  if (!user.employeeId) return user.name || null;

  const employee = await prisma.employee.findUnique({
    where: { employeeId: user.employeeId },
    select: { name: true },
  });

  return employee?.name || user.name || null;
};



const notifyDepartment = async (departmentId, { title, message, referenceId, referenceType }) => {
  const members = await prisma.user.findMany({
    where: { departmentId, isActive: true },
    select: { employeeId: true, name: true },
  });

  if (!members.length) return;

  const employeeIds = members.map((m) => m.employeeId).filter(Boolean);

  const employees = employeeIds.length
    ? await prisma.employee.findMany({
        where: { employeeId: { in: employeeIds } },
        select: { employeeId: true, name: true },
      })
    : [];

  const nameByEmployeeId = new Map(employees.map((e) => [e.employeeId, e.name]));

  const data = members
    .map((m) => ({
      userName: (m.employeeId && nameByEmployeeId.get(m.employeeId)) || m.name,
      title,
      message,
      type: referenceType,
      referenceId,
      referenceType,
    }))
    .filter((n) => n.userName);

  if (data.length) {
    await prisma.notification.createMany({ data });
  }
};

/* ============================= */
/* CREATE NEAR MISS */
/* ============================= */

const createNearMiss = async (data, userId) => {
  const caseNumber = await generateCaseNumber();

  const nearMiss = await prisma.nearMiss.create({
    data: {
      caseNumber,
      reportType: data.reportType,
      category: data.category,
      investigationRequirement: data.investigationRequirement,
      locationId: data.locationId,
      eventDate: new Date(data.eventDate),
      hazardDetails: data.hazardDetails,
      causeDetails: data.causeDetails,
      preventionAction: data.preventionAction,
      departmentId: data.departmentId,
      section: data.section,
      division: data.division,
      severity: data.severity,
      incidentPhotos: data.incidentPhotos || [],
      closurePhotos: data.closurePhotos || [],
      reportedById: userId,
    },
  });

  // Assign the auto-CAPA to a member of the affected department, fall back to the reporter
  const deptMember = await prisma.user.findFirst({
    where: { departmentId: data.departmentId, isActive: true },
    orderBy: { createdAt: 'asc' },
  });

  const capa = await prisma.cAPA.create({
    data: {
      capaNumber: `CAPA-${Date.now()}`,
      nearMissId: nearMiss.id,
      sourceType: 'NEAR_MISS',
      actionTitle: `Action for ${nearMiss.caseNumber}`,
      actionDescription: nearMiss.hazardDetails,
      assignedToId: deptMember?.id || userId,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      status: 'OPEN',
    },
  });

  await prisma.cAPAHistory.create({
    data: {
      capaId: capa.id,
      action: 'CREATED',
      toStatus: 'OPEN',
      comment: `Auto-created from Near Miss ${nearMiss.caseNumber}`,
      changedById: userId,
    },
  });

  await notifyDepartment(data.departmentId, {
    title: 'New Near Miss Reported',
    message: `${nearMiss.caseNumber}: ${nearMiss.hazardDetails}. Please review and submit a corrective action.`,
    referenceId: nearMiss.id,
    referenceType: 'NEAR_MISS',
  });

  console.log('✅ CAPA created for NearMiss:', nearMiss.id);

  return nearMiss;
};

/* ============================= */
/* GET SINGLE NEAR MISS */
/* ============================= */

const getNearMissById = async (id) => {
  const nearMiss = await prisma.nearMiss.findUnique({
    where: { id },
    include: {
      department: { select: { id: true, name: true } },
      location: { select: { id: true, name: true } },
      reportedBy: { select: { id: true, name: true, employeeId: true } },
      capas: true,
    },
  });

  if (!nearMiss) {
    const err = new Error('Near miss not found');
    err.status = 404;
    throw err;
  }

  return nearMiss;
};

/* ============================= */
/* GET ALL NEAR MISSES */
/* ============================= */

const getAllNearMisses = async (query) => {
  const { page = 1, limit = 10, status, department, severity, search } = query;

  const skip = (page - 1) * limit;

  const where = {};

  if (status) {
    where.status = status;
  }

  if (department) {
    where.departmentId = department; // keep as string UUID
  }

  if (severity) {
    where.severity = severity;
  }

  if (search) {
    where.OR = [
      { caseNumber: { contains: search, mode: 'insensitive' } },
      { location: { name: { contains: search, mode: 'insensitive' } } },
      { hazardDetails: { contains: search, mode: 'insensitive' } },
    ];
  }

  const total = await prisma.nearMiss.count({ where });

  const data = await prisma.nearMiss.findMany({
    where,
    include: {
  department: {
    select: {
      id: true,
      name: true,
    },
  },

  location: {
    select: {
      id: true,
      name: true,
    },
  },

  reportedBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },

  capas: {
    select: {
      id: true,
      actionDescription: true,
      verificationNote: true,
      status: true,
      completionDate: true,
      assignedTo: {
        select: {
          name: true,
        },
      },
    },
  },
},
    skip: Number(skip),
    take: Number(limit),
    orderBy: { createdAt: 'desc' },
  });

  return { total, page: Number(page), limit: Number(limit), data };
};

/* ============================= */
/* STATS */
/* ============================= */

const getNearMissStats = async () => {
  const total = await prisma.nearMiss.count();

  const pending = await prisma.nearMiss.count({
    where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW'] } },
  });

  const resolved = await prisma.nearMiss.count({
    where: { status: 'CLOSED' },
  });

  return { total, pending, resolved };
};

/* ============================= */
/* RESPOND TO NEAR MISS */
/* ============================= */

const respondToNearMiss = async (nearMissId, userId, payload) => {


  console.log("===== RESPONSE PAYLOAD =====");
console.log(payload);
console.log("Corrective Action:", payload.correctiveAction);
console.log("Remark:", payload.remark);
console.log("Photos:", payload.closurePhotos);
  const nearMiss = await prisma.nearMiss.findUnique({
    where: { id: nearMissId },
    include: {
      capas: true,
      reportedBy: { select: { id: true, name: true, employeeId: true } },
    },
  });

  if (!nearMiss) {
    const err = new Error('Near miss not found');
    err.status = 404;
    throw err;
  }

  const responder = await prisma.user.findUnique({ where: { id: userId } });

  const isDeptMember = responder?.departmentId === nearMiss.departmentId;
  const isPrivileged = ['ADMIN', 'SAFETY_ADMIN'].includes(responder?.role);

  if (!isDeptMember && !isPrivileged) {
    const err = new Error('You are not authorized to respond to this near miss');
    err.status = 403;
    throw err;
  }

  const capa = nearMiss.capas[0];
  if (!capa) {
    const err = new Error('No CAPA found for this near miss');
    err.status = 404;
    throw err;
  }

  const fromStatus = capa.status;
  const nextStatus = payload.markComplete ? 'PENDING_VERIFICATION' : 'IN_PROGRESS';

  const updatedCapa = await prisma.cAPA.update({
  where: { id: capa.id },
  data: {
    actionDescription: payload.correctiveAction,
    verificationNote: payload.remark || undefined,
    status: nextStatus,
    completionDate: payload.markComplete ? new Date() : undefined,
  },
});

// Update Near Miss with closure photos and status
await prisma.nearMiss.update({
  where: { id: nearMissId },
  data: {
    closurePhotos:
      payload.closurePhotos?.length > 0
        ? payload.closurePhotos
        : undefined,

    status: payload.markComplete
      ? "UNDER_REVIEW"
      : "RESPONDED",
  },
});

  await prisma.cAPAHistory.create({
    data: {
      capaId: capa.id,
      action: 'RESPONSE_SUBMITTED',
      fromStatus,
      toStatus: nextStatus,
      comment: payload.correctiveAction,
      changedById: userId,
    },
  });

  const reporterName = await resolveEmployeeName(nearMiss.reportedBy);

  if (reporterName) {
    await prisma.notification.create({
      data: {
        userName: reporterName,
        title: 'Near Miss Update',
        message: `${nearMiss.caseNumber} received a corrective action response from ${responder?.name || 'a department member'}.`,
        type: 'NEAR_MISS_RESPONDED',
        referenceId: nearMiss.id,
        referenceType: 'NEAR_MISS',
      },
    });
  }

  return updatedCapa;
};

/* ============================= */
/* FULL LOG / TIMELINE */
/* ============================= */

const getNearMissLog = async (nearMissId) => {
  const nearMiss = await prisma.nearMiss.findUnique({
    where: { id: nearMissId },
    include: {
      department: { select: { id: true, name: true } },
      reportedBy: { select: { id: true, name: true } },
      capas: {
        include: {
          assignedTo: { select: { id: true, name: true } },
          verifiedBy: { select: { id: true, name: true } },
          history: {
            include: { changedBy: { select: { id: true, name: true } } },
            orderBy: { createdAt: 'asc' },
          },
        },
      },
    },
  });

  if (!nearMiss) {
    const err = new Error('Near miss not found');
    err.status = 404;
    throw err;
  }

  const timeline = [
    {
      action: 'REPORTED',
      toStatus: nearMiss.status,
      comment: nearMiss.hazardDetails,
      by: nearMiss.reportedBy?.name,
      at: nearMiss.createdAt,
    },
    ...nearMiss.capas.flatMap((capa) =>
      capa.history.map((h) => ({
        action: h.action,
        fromStatus: h.fromStatus,
        toStatus: h.toStatus,
        comment: h.comment,
        by: h.changedBy?.name,
        at: h.createdAt,
      }))
    ),
  ].sort((a, b) => new Date(a.at) - new Date(b.at));

  return { nearMiss, timeline };
};

module.exports = {
  createNearMiss,
  getAllNearMisses,
  getNearMissStats,
  getNearMissById,
  respondToNearMiss,
  getNearMissLog,
};