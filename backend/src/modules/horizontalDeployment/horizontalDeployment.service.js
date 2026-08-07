const prisma = require("../../config/db");

// const {
//   generateCAPANumber,
// } = require("../capa/capa.service");

const DESIGNATIONS = [
  'MANAGING DIRECTOR',
  'VICE PRESIDENT',
  'ASSISTANT VICE PRESIDENT',
  'GENERAL MANAGER',
  'SENIOR DEPUTY GENERAL MANAGER',
  'SENIOR GENERAL MANAGER',
  'SENIOR ASSISTANT GENERAL MANAGER',
  'ASSISTANT GENERAL MANAGER',
  'SENIOR MANAGER',
  'DEPUTY MANAGER',
  'MANAGER',
  'CHIEF OPERATING OFFICER',
  'DEPUTY GENERAL MANAGER',
  'CHIEF FINANCE OFFICER',
  'DEPUTY CFO',
];

const NORMALIZED_DESIGNATIONS = DESIGNATIONS.map((d) => d.trim().toUpperCase());

const assignHorizontalDeployment = async (data, user) => {
  const {
    capaId,
    divisionId,
    departmentIds,
    sectionIds,
    caution,
  } = data;

  const capa = await prisma.cAPA.findUnique({
    where: { id: capaId },
    include: {
      nearMiss: true,
      auditInspection: {
        select: {
          auditNumber: true,
        },
      },
    },
  });

  if (!capa) {
    throw new Error("CAPA not found");
  }

  const deployments = [];

  // Sections are independent of department — fetch by id only
  const selectedSections = await prisma.section.findMany({
    where: {
      id: { in: sectionIds },
    },
  });

  for (const departmentId of departmentIds) {
    for (const section of selectedSections) {
      const deployment = await prisma.horizontalDeployment.create({
        data: {
          capaId,
          divisionId: divisionId || null,
          departmentId,
          sectionId: section.id,
          caution,
          assignedById: user.id,
        },
        include: {
          division: true,
          department: true,
          section: true,
          assignedBy: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      // const parentNumber =
      //   capa.nearMiss?.caseNumber ||
      //   capa.auditInspection?.auditNumber ||
      //   capa.capaNumber;

      // const childCount = await prisma.cAPA.count({
      //   where: { parentCapaId: capa.id },
      // });

      // All department users — still used as CAPA assignee fallback
      const users = await prisma.user.findMany({
        where: { departmentId },
      });

      // Only notify/assign users whose linked Employee.designation matches DESIGNATIONS
      const departmentEmployees = await prisma.employee.findMany({
        where: { departmentId },
      });

      const eligibleEmployeeIds = departmentEmployees
        .filter(
          (e) =>
            e.designation &&
            NORMALIZED_DESIGNATIONS.includes(e.designation.trim().toUpperCase())
        )
        .map((e) => e.employeeId);

      const notifyUsers = users.filter(
        (u) => u.employeeId && eligibleEmployeeIds.includes(u.employeeId)
      );

      if (notifyUsers.length === 0) {
        console.warn(
          `No users with matching designation found for department ${departmentId}. ` +
          `Falling back to department head/first user for CAPA assignment.`
        );
      }

      // const subPointNumber = `${parentNumber}-${String(childCount + 1).padStart(2, "0")}`;

      // await prisma.cAPA.create({
      //   data: {
      //     capaNumber: await generateCAPANumber(),
      //     parentCapaId: capa.id,
      //     subPointNumber,
      //     horizontalDeploymentId: deployment.id,
      //     sourceType: "HORIZONTAL_DEPLOYMENT",
      //     nearMissId: capa.nearMissId,
      //     assignedToId: notifyUsers.length
      //       ? notifyUsers[0].id
      //       : (users.length ? users[0].id : capa.assignedToId),
      //     dueDate: capa.dueDate,
      //     status: "OPEN",
      //     actionTitle: capa.actionTitle,
      //     actionDescription: capa.actionDescription,
      //     attachment: capa.attachment,
      //   },
      // });

      for (const employee of notifyUsers) {
        await prisma.notification.create({
          data: {
            userId: employee.id,
            userName: employee.name,
            title: "Horizontal Deployment",
            message: `CAPA ${capa.capaNumber} has been assigned to your department.`,
            type: "HORIZONTAL_DEPLOYMENT",
            referenceId: deployment.id,
            referenceType: "HORIZONTAL_DEPLOYMENT",
          },
        });
      }

      deployments.push(deployment);
    }
  }

  return deployments;
};

// ===============================
// Get by CAPA
// ===============================
const getDeploymentsByCAPA = async (capaId) => {
  return prisma.horizontalDeployment.findMany({
    where: {
      capaId,
    },
    include: {
      division: true,
      department: true,
      section: true,
      assignedBy: {
        select: {
          id: true,
          name: true,
        },
      },
      capa: {
        select: {
          id: true,
          capaNumber: true,
          actionTitle: true,
          status: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

// ===============================
// Respond to Deployment (Department side)
// ===============================
const respondDeployment = async (id, data, user) => {
  return prisma.horizontalDeployment.update({
    where: {
      id,
    },
    data: {
      responseStatus: data.responseStatus,
      responseRemark: data.responseRemark || null,
      actionTaken: data.actionTaken || null,
      completionDate: data.completionDate
        ? new Date(data.completionDate)
        : null,
      respondedAt: new Date(),
      respondedById: user.id,
    },
  });
};

// ===============================
// Delete Deployment
// ===============================
const deleteDeployment = async (id) => {
  return prisma.horizontalDeployment.delete({
    where: {
      id,
    },
  });
};

// ===============================
// Admin Approval
// ===============================
const approveDeployment = async (id, data, user) => {
  const existing = await prisma.horizontalDeployment.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("Deployment not found");
  }

  if (!existing.respondedById) {
    throw new Error("Department has not responded yet.");
  }

  return prisma.horizontalDeployment.update({
    where: { id },
    data: {
      approvalStatus: data.approvalStatus,
      adminRemark: data.adminRemark || null,
      approvedById: user.id,
      approvedAt: new Date(),
    },
    include: {
      division: true,
      department: true,
      section: true,
      respondedBy: {
        select: { id: true, name: true },
      },
      approvedBy: {
        select: { id: true, name: true },
      },
      capa: {
        select: {
          id: true,
          capaNumber: true,
        },
      },
    },
  });
};

const getDeploymentById = async (id) => {
  return prisma.horizontalDeployment.findUnique({
    where: { id },
    include: {
      capa: {
        select: {
          id: true,
          capaNumber: true,
        },
      },
      department: true,
      section: true,
      division: true,
    },
  });
};

const assignEmployee = async (deploymentId, employeeId, managerId) => {
  const deployment = await prisma.horizontalDeployment.findUnique({
    where: {
      id: deploymentId,
    },
    include: {
      department: true,
    },
  });

  if (!deployment) throw new Error("Horizontal Deployment not found");

  const employee = await prisma.user.findUnique({
    where: {
      id: employeeId,
    },
  });

  if (!employee) throw new Error("Employee not found");

  if (employee.departmentId !== deployment.departmentId) {
    throw new Error("Employee does not belong to this department.");
  }

  const hd = await prisma.horizontalDeployment.update({
    where: {
      id: deploymentId,
    },
    data: {
      employeeAssignedId: employeeId,
      assignedByManagerId: managerId,
      employeeAssignedAt: new Date(),
    },
    include: {
      assignedEmployee: true,
    },
  });

  await prisma.notification.create({
    data: {
      userId: employee.id,
      title: "Horizontal Deployment Assigned",
      message: "Your manager assigned you a Horizontal Deployment.",
      type: "HD_EMPLOYEE",
      referenceId: hd.id,
    },
  });

  return hd;
};

module.exports = {
  assignHorizontalDeployment,
  getDeploymentsByCAPA,
  deleteDeployment,
  respondDeployment,
  approveDeployment,
  getDeploymentById,
  assignEmployee,
};