const prisma = require("../../config/db");

const {
  sendNotificationEmail,
} = require("../services/email.service");

/* ============================= */
/* HELPERS */
/* ============================= */

const generateCaseNumber = async () => {
  const nearMisses = await prisma.nearMiss.findMany({
    where: {
      caseNumber: {
        startsWith: "NM-",
      },
    },
    select: {
      caseNumber: true,
    },
  });

  let maxNumber = 0;

  for (const item of nearMisses) {
    const match = item.caseNumber?.match(/^NM-(\d+)$/);

    if (match) {
      const number = Number(match[1]);

      if (number > maxNumber) {
        maxNumber = number;
      }
    }
  }

  return `NM-${String(maxNumber + 1).padStart(5, "0")}`;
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

const DESIGNATIONS = [
  "MANAGING DIRECTOR",
  "VICE PRESIDENT",
  "ASSISTANT VICE PRESIDENT",
  "GENERAL MANAGER",
  "SENIOR DEPUTY GENERAL MANAGER",
  "SENIOR GENERAL MANAGER",
  "SENIOR ASSISTANT GENERAL MANAGER",
  "ASSISTANT GENERAL MANAGER",
  "SENIOR MANAGER",
  "DEPUTY MANAGER",
  "MANAGER",
  "CHIEF OPERATING OFFICER",
  "DEPUTY GENERAL MANAGER",
  "CHIEF FINANCE OFFICER",
  "ASSISTANT MANAGER",
  "DEPUTY CFO",
];

const notifyDepartment = async (
  departmentId,
  { title, message, referenceId, referenceType }
) => {
  try {
    /* =====================================================
       1. FIND EMPLOYEES IN DEPARTMENT
       WITH REQUIRED DESIGNATIONS
    ===================================================== */

    const employees = await prisma.employee.findMany({
      where: {
        departmentId,

        designation: {
          in: DESIGNATIONS,
        },
      },

      select: {
        employeeId: true,
        name: true,
        companyEmail: true,
      },
    });

    if (!employees.length) {
      console.log(
        `⚠️ No eligible employees found for department: ${departmentId}`
      );

      return;
    }


    /* =====================================================
       2. FIND ACTIVE USERS MAPPED TO EMPLOYEES
    ===================================================== */

    const users = await prisma.user.findMany({
      where: {
        employeeId: {
          in: employees.map((e) => e.employeeId),
        },

        isActive: true,
      },

      select: {
        id: true,
        employeeId: true,
        name: true,
      },
    });

    if (!users.length) {
      console.log(
        `⚠️ No active users found for department: ${departmentId}`
      );

      return;
    }


    /* =====================================================
       3. CREATE IN-APP NOTIFICATIONS
    ===================================================== */

    await prisma.notification.createMany({
      data: users.map((user) => {
        const employee = employees.find(
          (e) => e.employeeId === user.employeeId
        );

        return {
          userId: user.id,

          userName:
            employee?.name ||
            user.name,

          title,

          message,

          type: referenceType,

          referenceId,

          referenceType,

          isRead: false,
        };
      }),
    });


    console.log(
      `🔔 In-app notifications created for ${users.length} employee(s)`
    );


    /* =====================================================
       4. SEND EMAIL TO COMPANY EMAIL
    ===================================================== */

    for (const user of users) {

      const employee = employees.find(
        (e) => e.employeeId === user.employeeId
      );

      if (!employee) {
        console.warn(
          `⚠️ Employee record not found for user: ${user.name}`
        );

        continue;
      }


      /* -------------------------------------------------
         ONLY COMPANY EMAIL
      ------------------------------------------------- */

      if (!employee.companyEmail) {

        console.warn(
          `⚠️ Company email not available for ${employee.name}`
        );

        continue;
      }


      /* -------------------------------------------------
         SEND EMAIL
      ------------------------------------------------- */

      try {

        await sendNotificationEmail({
          to: employee.companyEmail,

          employeeName:
            employee.name || user.name,

          title,

          message,
        });

        console.log(
          `📧 Near Miss email sent successfully to ${employee.companyEmail}`
        );

      } catch (emailError) {

        console.error(
          `❌ Failed to send Near Miss email to ${employee.companyEmail}:`,
          emailError.message
        );

      }
    }

  } catch (error) {

    console.error(
      "❌ notifyDepartment error:",
      error
    );

    throw error;
  }
};

/* ============================= */
/* CREATE NEAR MISS */
/* ============================= */

const createNearMiss = async (data, userId) => {
  let nearMiss = null;

  // Prevent case-number collisions from concurrent submissions
  for (let attempt = 0; attempt < 10; attempt++) {
    const caseNumber = await generateCaseNumber();

    try {
      nearMiss = await prisma.nearMiss.create({
        data: {
          caseNumber,

          reportType: data.reportType,
          category: data.category || null,
          investigationRequirement:
            data.investigationRequirement || null,

          // Location
          locationId:
            data.locationId && data.locationId !== "OTHER"
              ? data.locationId
              : null,

          locationOther:
            data.locationId === "OTHER"
              ? data.locationOther || null
              : null,

          eventDate: new Date(data.eventDate),

          hazardDetails: data.hazardDetails,

          causeDetails: data.causeDetails || null,

          preventionAction: data.preventionAction || null,

          departmentId: data.departmentId,

          // Section
          sectionId:
            data.sectionId && data.sectionId !== "OTHER"
              ? data.sectionId
              : null,

          sectionOther:
            data.sectionId === "OTHER"
              ? data.sectionOther || null
              : null,

          // Division
          divisionId:
            data.divisionId && data.divisionId !== "OTHER"
              ? data.divisionId
              : null,

          severity: data.severity,

          incidentPhotos: data.incidentPhotos || [],
          closurePhotos: data.closurePhotos || [],

          reportedById: userId,
        },
      });

      // Creation succeeded
      break;
    } catch (error) {
      // Case number collision
      if (
        error.code === "P2002" &&
        error.meta?.target?.includes("caseNumber")
      ) {
        console.warn(
          `Near Miss case number collision. Retry ${attempt + 1}/10`
        );

        continue;
      }

      // Any other database error should immediately fail
      throw error;
    }
  }

  if (!nearMiss) {
    const err = new Error(
      "Unable to generate a unique Near Miss case number"
    );

    err.status = 500;
    throw err;
  }

  // =====================================================
  // AUTO-CAPA ASSIGNMENT
  // =====================================================

  const employees = await prisma.employee.findMany({
    where: {
      departmentId: data.departmentId,
      designation: {
        in: DESIGNATIONS,
      },
    },
    orderBy: {
      designation: "asc",
    },
  });

  const deptMember = await prisma.user.findFirst({
    where: {
      employeeId: {
        in: employees.map((e) => e.employeeId),
      },
      isActive: true,
    },
  });

  // =====================================================
  // CREATE CAPA
  // =====================================================

  const capa = await prisma.cAPA.create({
    data: {
      capaNumber: `CAPA-${Date.now()}`,
      nearMissId: nearMiss.id,
      sourceType: "NEAR_MISS",
      actionTitle: `Action for ${nearMiss.caseNumber}`,
      actionDescription: nearMiss.hazardDetails,
      assignedToId: deptMember?.id || userId,
      dueDate: new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
      ),
      status: "OPEN",
    },
  });

  // =====================================================
  // CAPA HISTORY
  // =====================================================

  await prisma.cAPAHistory.create({
    data: {
      capaId: capa.id,
      action: "CREATED",
      toStatus: "OPEN",
      comment: `Auto-created from Near Miss ${nearMiss.caseNumber}`,
      changedById: userId,
    },
  });

  // =====================================================
  // NOTIFICATIONS
  // =====================================================

  await notifyDepartment(data.departmentId, {
    title: "New Near Miss Reported",
    message: `${nearMiss.caseNumber}: ${nearMiss.hazardDetails}. Please review and submit a corrective action.`,
    referenceId: nearMiss.id,
    referenceType: "NEAR_MISS",
  });

  console.log(
    "CAPA created for NearMiss:",
    nearMiss.id
  );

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
      reportedBy: {
  select: {
    id: true,
    name: true,
    employeeId: true,
    department: {
      select: {
        id: true,
        name: true,
      },
    },
  },
},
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

const getAllNearMisses = async (query, user) => {
  const {
    page = 1,
    limit = 10,
    status,
    department,
    severity,
    search,
  } = query;

  const skip = (Number(page) - 1) * Number(limit);

  const where = {};

  console.log("===== USER =====");
  console.log(user);

  const isAdmin = [
    "ADMIN",
    "SAFETY_ADMIN",
    "SAFETY_AUDITOR",
  ].includes(user.role);

  if (!isAdmin) {
  let departmentId = user.departmentId;

  if (!departmentId && user.employeeId) {
    const employee = await prisma.employee.findUnique({
      where: { employeeId: user.employeeId },
      select: {
        departmentId: true,
      },
    });

    departmentId = employee?.departmentId;
  }

  if (departmentId) {
    where.OR = [
      // Concerned department can see it
      {
        departmentId: departmentId,
      },

      // Person who raised it can see it
      {
        reportedById: user.id,
      },
    ];
  } else {
    // If department is not mapped, user can still see
    // the Near Misses raised by themselves
    where.reportedById = user.id;
  }
}

  console.log("===== WHERE FILTER =====");
  console.log(where);

  if (status) {
    where.status = status;
  }

  if (department) {
    where.departmentId = department;
  }

  if (severity) {
    where.severity = severity;
  }

  if (search) {
    where.OR = [
      {
        caseNumber: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        location: {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
      },
      {
        hazardDetails: {
          contains: search,
          mode: "insensitive",
        },
      },
    ];
  }

  const total = await prisma.nearMiss.count({
    where,
  });

  let data;

try {
  data = await prisma.nearMiss.findMany({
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
          employeeId: true,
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
    orderBy: {
      createdAt: "desc",
    },
  });
} catch (error) {
  console.error("GET ALL NEAR MISSES PRISMA ERROR:", error);
  throw error;
}


// Get unique employee IDs of Near Miss reporters
const employeeIds = [
  ...new Set(
    data
      .map((record) => record.reportedBy?.employeeId)
      .filter(Boolean)
  ),
];

// Fetch each reporting employee's department
const employees = await prisma.employee.findMany({
  where: {
    employeeId: {
      in: employeeIds,
    },
  },
  select: {
    employeeId: true,
    department: {
      select: {
        id: true,
        name: true,
      },
    },
  },
});

// Map employees by employeeId
const employeeMap = new Map(
  employees.map((employee) => [
    employee.employeeId,
    employee,
  ])
);

// Attach the reporting employee's department
const recordsWithReporterDepartment = data.map((record) => ({
  ...record,
  reportedBy: record.reportedBy
    ? {
        ...record.reportedBy,
        department:
          employeeMap.get(record.reportedBy.employeeId)?.department || null,
      }
    : null,
}));

  return {
  total,
  page: Number(page),
  limit: Number(limit),
  data: recordsWithReporterDepartment,
};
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

  const responder = await prisma.user.findUnique({
  where: { id: userId },
  select: {
    id: true,
    name: true,
    employeeId: true,
    departmentId: true,
    role: true,
  },
});

if (!responder) {
  const err = new Error("User not found");
  err.status = 404;
  throw err;
}

// Get department from User first
let responderDepartmentId = responder.departmentId;

// If User doesn't have departmentId,
// resolve it from Employee using employeeId
if (!responderDepartmentId && responder.employeeId) {
  const employee = await prisma.employee.findUnique({
    where: {
      employeeId: responder.employeeId,
    },
    select: {
      departmentId: true,
    },
  });

  responderDepartmentId = employee?.departmentId;
}

const isDeptMember =
  responderDepartmentId === nearMiss.departmentId;

const isPrivileged = [
  "ADMIN",
  "SAFETY_ADMIN",
  "SAFETY_AUDITOR",
].includes(responder.role);

console.log("===== RESPONSE AUTHORIZATION =====");
console.log("User ID:", responder.id);
console.log("Employee ID:", responder.employeeId);
console.log("User Department:", responder.departmentId);
console.log("Resolved Department:", responderDepartmentId);
console.log("Near Miss Department:", nearMiss.departmentId);
console.log("User Role:", responder.role);
console.log("Is Department Member:", isDeptMember);
console.log("Is Privileged:", isPrivileged);

if (!isDeptMember && !isPrivileged) {
  const err = new Error(
    "You are not authorized to respond to this near miss"
  );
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

const reviewNearMiss = async (nearMissId, userId, payload) => {

  const nearMiss = await prisma.nearMiss.findUnique({
    where: { id: nearMissId },
    include: {
      capas: true,
    },
  });

  if (!nearMiss)
    throw new Error("Near Miss not found");

  const capa = nearMiss.capas[0];

  if (!capa)
    throw new Error("CAPA not found");

  if (payload.approved) {

    await prisma.cAPA.update({
      where: { id: capa.id },
      data: {
        status: "CLOSED",
        verifiedById: userId,
        verifiedAt: new Date(),
        verificationNote: payload.adminRemark,
      },
    });

    await prisma.nearMiss.update({
      where: { id: nearMissId },
      data: {
        status: "CLOSED",
      },
    });

    await prisma.cAPAHistory.create({
      data: {
        capaId: capa.id,
        action: "APPROVED",
        fromStatus: capa.status,
        toStatus: "CLOSED",
        comment: payload.adminRemark,
        changedById: userId,
      },
    });

  } else {

    await prisma.cAPA.update({
      where: { id: capa.id },
      data: {
        status: "IN_PROGRESS",
        verificationNote: payload.adminRemark,
      },
    });

    await prisma.nearMiss.update({
      where: { id: nearMissId },
      data: {
        status: "RESPONDED",
      },
    });

    await prisma.cAPAHistory.create({
      data: {
        capaId: capa.id,
        action: "REJECTED",
        fromStatus: capa.status,
        toStatus: "IN_PROGRESS",
        comment: payload.adminRemark,
        changedById: userId,
      },
    });

  }

  return { success: true };
};

module.exports = {
  createNearMiss,
  getAllNearMisses,
  getNearMissStats,
  getNearMissById,
  respondToNearMiss,
  getNearMissLog,
  reviewNearMiss,
};