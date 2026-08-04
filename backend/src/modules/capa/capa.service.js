const prisma = require("../../config/db");
const { logCAPAHistory } = require("./capa.history.service");

// --------------------
// Generate CAPA Number
// --------------------
const generateCAPANumber = async () => {
  const count = await prisma.cAPA.count();
  return `CAPA-${String(count + 1).padStart(5, "0")}`;
};

// --------------------
// CREATE CAPA
// --------------------
const createCAPA = async (data, userId) => {
  const capaNumber = await generateCAPANumber();

  const capa = await prisma.cAPA.create({
    data: {
  capaNumber,

  sourceType: data.sourceType,

  auditFindingId: data.auditFindingId || null,

  nearMissId: data.nearMissId || null,

  auditInspectionId: data.auditInspectionId || null,

  actionTitle: data.actionTitle,

  actionDescription: data.actionDescription,

  assignedToId: data.assignedToId,

  dueDate: new Date(data.dueDate),

  attachment: data.attachment || null,

  status: "OPEN",
},

    include: {
      assignedTo: true,

      nearMiss: true,

      auditInspection: {
        include: {
          department: true,
          section: true,
          photos: true,
        },
      },
    },
  });

  await logCAPAHistory({
    capaId: capa.id,
    action: "CAPA_CREATED",
    fromStatus: null,
    toStatus: "OPEN",
    comment: "CAPA created successfully",
    userId,
  });

  return capa;
};

// --------------------
// GET ALL CAPAs
// --------------------
const getAllCAPAs = async () => {
  try {
    return await prisma.cAPA.findMany({
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
            department: true,
          },
        },

        auditFinding: true,

        subCAPAs: {
          include: {
            assignedTo: true,
          },
        },

        auditInspection: {
          include: {
            department: true,
            section: true,
            photos: true,
          },
        },

        verifiedBy: {
          select: {
            id: true,
            name: true,
          },
        },

        nearMiss: {
          include: {
            department: true,
            location: true,
            reportedBy: true,
          },
        },

        history: {
          orderBy: {
            createdAt: "desc",
          },
        },

        horizontalDeployments: {
    include: {
        section: true,
        department: true,
        respondedBy: {
            select: {
                id: true,
                name: true
            }
        }
    }
},

// ADD THIS — needed so HORIZONTAL_DEPLOYMENT sub-point rows can
// show the original observation / evidence / corrective action
parentCapa: {
  include: {
    auditInspection: {
      include: {
        photos: true,
      },
    },
    nearMiss: true,
    horizontalDeployments: {
      include: {
        department: true,
      },
    },
  },
},
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  } catch (err) {
    console.error("GET CAPA ERROR:");
    console.error(err);
    throw err;
  }
};

// --------------------
// GET CAPA BY ID
// --------------------
const getCAPAById = async (id) => {
  return prisma.cAPA.findUnique({
    where: { id },

    include: {
      assignedTo: {
        select: {
          id: true,
          name: true,
          email: true,
          department: true,
        },
      },

      auditFinding: true,

      subCAPAs: {
  include: {
    assignedTo: {
      select: {
        id: true,
        name: true,
      },
    },

    horizontalDeployment: {
      include: {
        department: true,
        section: true,
      },
    },

    history: {
      orderBy: {
        createdAt: "desc",
      },
    },
  },
},

      // NEW
      auditInspection: {
        include: {
          department: true,
          section: true,
          photos: true,
        },
      },

      verifiedBy: {
        select: {
          id: true,
          name: true,
        },
      },

      nearMiss: {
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
      },

      history: {
        orderBy: {
          createdAt: "desc",
        },
      },

      horizontalDeployments: {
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
},
    },
  });
};

// --------------------
// UPDATE STATUS
// --------------------
const updateCAPAStatus = async (
  id,
  status,
  user,
  verificationNote = null
) => {
  const oldCAPA = await prisma.cAPA.findUnique({
    where: { id },
  });

  if (!oldCAPA) {
    throw new Error("CAPA not found");
  }

  const allowedTransitions = {
    OPEN: ["IN_PROGRESS"],

    IN_PROGRESS: ["PENDING_VERIFICATION"],

    PENDING_VERIFICATION: [
      "VERIFIED",
      "REJECTED",
    ],

    VERIFIED: ["CLOSED"],

    REJECTED: ["IN_PROGRESS"],

    CLOSED: [],
  };

  const allowed =
    allowedTransitions[oldCAPA.status] || [];

  if (!allowed.includes(status)) {
    throw new Error(
      `Invalid status transition from ${oldCAPA.status} to ${status}`
    );
  }

  const updatedCAPA =
    await prisma.cAPA.update({
      where: { id },

      data: {
        status,

        verificationNote:
          status === "VERIFIED"
            ? verificationNote
            : oldCAPA.verificationNote,

        verifiedById:
          status === "VERIFIED"
            ? user.id
            : oldCAPA.verifiedById,

        verifiedAt:
          status === "VERIFIED"
            ? new Date()
            : oldCAPA.verifiedAt,

        completionDate:
          status === "CLOSED"
            ? new Date()
            : oldCAPA.completionDate,
      },

      include: {
        assignedTo: true,

        verifiedBy: true,

        nearMiss: true,

        // NEW
        auditInspection: {
          include: {
            department: true,
            section: true,
            photos: true,
          },
        },
      },
    });

  await logCAPAHistory({
    capaId: id,

    action: "STATUS_UPDATED",

    fromStatus: oldCAPA.status,

    toStatus: status,

    comment: `Status changed from ${oldCAPA.status} to ${status}`,

    userId: user.id,
  });

  return updatedCAPA;
};

// --------------------
// CAPA STATS
// --------------------
const getCAPAStats = async () => {
  return prisma.cAPA.groupBy({
    by: ["status"],

    _count: {
      status: true,
    },
  });
};

// --------------------
// CAPA HISTORY
// --------------------
const getCAPAHistory = async (capaId) => {
  return prisma.cAPAHistory.findMany({
    where: {
      capaId,
    },

    include: {
      changedBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });
};

module.exports = {
  generateCAPANumber,
  createCAPA,
  getAllCAPAs,
  getCAPAById,
  updateCAPAStatus,
  getCAPAStats,
  getCAPAHistory,
};