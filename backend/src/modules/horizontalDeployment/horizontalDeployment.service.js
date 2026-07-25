const prisma = require("../../config/db");

// ===============================
// Assign Horizontal Deployment
// ===============================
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

// Find ALL users in this department
const users = await prisma.user.findMany({
  where: {
    departmentId,
  },
});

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
  getDeploymentById,
};