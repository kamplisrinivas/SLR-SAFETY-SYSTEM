const prisma = require("../../config/db");

// ===============================
// Assign Horizontal Deployment
// ===============================

// const generateSubPointNumber = async (parentNumber) => {
//   const count = await prisma.horizontalDeploymentAction.count({
//     where: {
//       parentNumber,
//     },
//   });

//   return `${parentNumber}-${String(count + 1).padStart(2, "0")}`;
// };

const {
  generateCAPANumber,
} = require("../capa/capa.service");

const generateSubPointNumber = async (parentNumber, parentCapaId) => {
  const count = await prisma.cAPA.count({
    where: {
      parentCapaId,
    },
  });

  return `${parentNumber}-${String(count + 1).padStart(2, "0")}`;
};

const assignHorizontalDeployment = async (data, user) => {
  const {
  capaId,
  divisionId,
  departmentIds,
  sectionIds,
  caution,
} = data;
  // Check CAPA exists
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

  console.log("Received Data:", data);

for (const departmentId of departmentIds) {

  console.log("Department:", departmentId);
  console.log("Selected Sections:", sectionIds);

  const allSections = await prisma.section.findMany({
    where: {
      id: { in: sectionIds },
    },
  });

  console.log("Actual Sections:", allSections);

  const departmentSections = await prisma.section.findMany({
    where: {
      id: { in: sectionIds },
      //departmentId,
    },
  });

  console.log("Matching Sections:", departmentSections);

  for (const section of departmentSections) {

    console.log("Creating deployment for:", section.name);

    const deployment =
  await prisma.horizontalDeployment.create({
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

  // Parent Number
const parentNumber =
  capa.nearMiss?.caseNumber ||
  capa.auditInspection?.auditNumber ||
  capa.capaNumber;

const childCount = await prisma.cAPA.count({
  where: {
    parentCapaId: capa.id,
  },
});

const users = await prisma.user.findMany({
  where: {
    departmentId,
  },
});

const subPointNumber =
  `${parentNumber}-${String(childCount + 1).padStart(2, "0")}`;

await prisma.cAPA.create({
  data: {
    capaNumber: await generateCAPANumber(),

    parentCapaId: capa.id,

    subPointNumber,

    horizontalDeploymentId: deployment.id,

    sourceType: "HORIZONTAL_DEPLOYMENT",

    nearMissId: capa.nearMissId,

    // DO NOT include auditInspectionId

    assignedToId: users.length
      ? users[0].id
      : capa.assignedToId,

    dueDate: capa.dueDate,

    status: "OPEN",

    actionTitle: capa.actionTitle,

    actionDescription: capa.actionDescription,

    attachment: capa.attachment,
  },
});

// Find ALL users in this department


console.log("Department:", departmentId);
console.log("Users Found:", users.length);

// Create notification for every employee
for (const employee of users) {
  await prisma.notification.create({
    data: {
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


const respondDeployment = async (id, data, user) => {

    return prisma.horizontalDeployment.update({

        where:{
            id
        },

        data:{

            responseStatus:data.status,

            responseRemark:data.remark || null,

            respondedAt:new Date(),

            respondedById:user.id

        }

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
// Admin Approval (NEW)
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

module.exports = {
  assignHorizontalDeployment,
  getDeploymentsByCAPA,
  deleteDeployment,
  respondDeployment,
  approveDeployment,
  getDeploymentById,
};