const prisma = require('../../config/db');

const generateCaseNumber = async () => {

    const count = await prisma.nearMiss.count();

    return `NM-${String(count + 1).padStart(5, '0')}`;
};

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

    // ✅ CAPA CREATION LOGIC (ADD THIS)
    await prisma.cAPA.create({
        data: {
            capaNumber: `CAPA-${Date.now()}`,

            nearMissId: nearMiss.id,

            sourceType: "NEAR_MISS",

            actionTitle: `Action for ${nearMiss.caseNumber}`,

            actionDescription: nearMiss.hazardDetails,

            assignedToId: userId,

            dueDate: new Date(
                Date.now() + 7 * 24 * 60 * 60 * 1000
            ),

            status: "OPEN",
        },
    });

    console.log(
        "✅ CAPA created for NearMiss:",
        nearMiss.id
    );

    return nearMiss;
};

const getAllNearMisses = async (query) => {

    const {
        page = 1,
        limit = 10,
        status,
        department,
        severity,
        search
    } = query;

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
            {
                caseNumber: {
                    contains: search,
                    mode: 'insensitive'
                }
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
                    mode: 'insensitive'
                }
            }
        ];
    }

    const total = await prisma.nearMiss.count({
        where
    });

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
},

        skip: Number(skip),

        take: Number(limit),

        orderBy: {
            createdAt: 'desc'
        }
    });

    return {
        total,
        page: Number(page),
        limit: Number(limit),
        data
    };
};


const getNearMissStats = async () => {
  const total = await prisma.nearMiss.count();

  const pending = await prisma.nearMiss.count({
    where: {
      status: {
        in: ["SUBMITTED", "UNDER_REVIEW"],
      },
    },
  });

  const resolved = await prisma.nearMiss.count({
    where: {
      status: "CLOSED",
    },
  });

  return {
    total,
    pending,
    resolved,
  };
};

module.exports = {
    createNearMiss,
    getAllNearMisses,
    getNearMissStats
};

