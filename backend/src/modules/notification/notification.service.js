const prisma = require("../../config/db");

const {
  sendNotificationEmail,
} = require("../notification/email.service");


/* =========================================================
   HELPERS
========================================================= */

const generateCaseNumber = async () => {
  const count = await prisma.nearMiss.count();

  return `NM-${String(count + 1).padStart(5, "0")}`;
};


/* =========================================================
   RESOLVE EMPLOYEE NAME
========================================================= */

const resolveEmployeeName = async (user) => {
  if (!user) return null;

  if (!user.employeeId) {
    return user.name || null;
  }

  const employee = await prisma.employee.findUnique({
    where: {
      employeeId: user.employeeId,
    },

    select: {
      name: true,
    },
  });

  return employee?.name || user.name || null;
};


/* =========================================================
   DESIGNATIONS
========================================================= */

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


/* =========================================================
   NOTIFY DEPARTMENT
   - Creates in-app notification
   - Sends email notification
========================================================= */

const notifyDepartment = async (
  departmentId,
  {
    title,
    message,
    referenceId,
    referenceType,
  }
) => {

  /* -------------------------------------------------------
     GET EMPLOYEES FROM DEPARTMENT
     WITH REQUIRED DESIGNATIONS
  ------------------------------------------------------- */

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
      `⚠️ No eligible employees found for department ${departmentId}`
    );

    return;
  }


  /* -------------------------------------------------------
     CREATE EMPLOYEE MAP
  ------------------------------------------------------- */

  const employeeMap = new Map(
    employees.map((employee) => [
      employee.employeeId,
      employee,
    ])
  );


  /* -------------------------------------------------------
     GET ACTIVE USERS
  ------------------------------------------------------- */

  const users = await prisma.user.findMany({
    where: {
      employeeId: {
        in: employees.map(
          (employee) => employee.employeeId
        ),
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
      `⚠️ No active users found for department ${departmentId}`
    );

    return;
  }


  /* =======================================================
     1. CREATE IN-APP NOTIFICATIONS
  ======================================================= */

  await prisma.notification.createMany({
    data: users.map((user) => {

      const employee =
        employeeMap.get(user.employeeId);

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
    `🔔 ${users.length} in-app notification(s) created`
  );


  /* =======================================================
     2. SEND EMAIL NOTIFICATIONS
  ======================================================= */

  for (const user of users) {

    const employee =
      employeeMap.get(user.employeeId);


    if (!employee) {
      console.warn(
        `⚠️ Employee record not found for user ${user.id}`
      );

      continue;
    }


    if (!employee.email) {
      console.warn(
        `⚠️ Email not available for employee ${employee.name}`
      );

      continue;
    }


    try {

      await sendNotificationEmail({
        to: employee.email,

        employeeName:
          employee.name ||
          user.name,

        title,

        message,
      });


      console.log(
        `📧 Notification email sent to ${employee.email}`
      );

    } catch (emailError) {

      /*
        IMPORTANT:

        Email failure should NOT stop the
        Near Miss workflow.

        The database notification has already
        been created.
      */

      console.error(
        `❌ Failed to send email to ${employee.email}:`,
        emailError.message
      );
    }
  }
};


/* =========================================================
   CREATE NEAR MISS
========================================================= */

const createNearMiss = async (
  data,
  userId
) => {

  /* -------------------------------------------------------
     GENERATE CASE NUMBER
  ------------------------------------------------------- */

  const caseNumber =
    await generateCaseNumber();


  /* -------------------------------------------------------
     CREATE NEAR MISS
  ------------------------------------------------------- */

  const nearMiss =
    await prisma.nearMiss.create({
      data: {

        caseNumber,

        reportType:
          data.reportType,

        category:
          data.category,

        investigationRequirement:
          data.investigationRequirement,

        locationId:
          data.locationId,

        eventDate:
          new Date(data.eventDate),

        hazardDetails:
          data.hazardDetails,

        causeDetails:
          data.causeDetails,

        preventionAction:
          data.preventionAction,

        departmentId:
          data.departmentId,

        section:
          data.section,

        division:
          data.division,

        severity:
          data.severity,

        incidentPhotos:
          data.incidentPhotos || [],

        closurePhotos:
          data.closurePhotos || [],

        reportedById:
          userId,
      },
    });


  /* =======================================================
     AUTO CAPA ASSIGNMENT
  ======================================================= */

  const employees =
    await prisma.employee.findMany({

      where: {

        departmentId:
          data.departmentId,

        designation: {
          in: DESIGNATIONS,
        },
      },

      orderBy: {
        designation: "asc",
      },
    });


  const deptMember =
    await prisma.user.findFirst({

      where: {

        employeeId: {
          in: employees.map(
            (employee) =>
              employee.employeeId
          ),
        },

        isActive: true,
      },
    });


  /* -------------------------------------------------------
     CREATE CAPA
  ------------------------------------------------------- */

  const capa =
    await prisma.cAPA.create({

      data: {

        capaNumber:
          `CAPA-${Date.now()}`,

        nearMissId:
          nearMiss.id,

        sourceType:
          "NEAR_MISS",

        actionTitle:
          `Action for ${nearMiss.caseNumber}`,

        actionDescription:
          nearMiss.hazardDetails,

        assignedToId:
          deptMember?.id ||
          userId,

        dueDate:
          new Date(
            Date.now() +
            7 * 24 * 60 * 60 * 1000
          ),

        status:
          "OPEN",
      },
    });


  /* -------------------------------------------------------
     CAPA HISTORY
  ------------------------------------------------------- */

  await prisma.cAPAHistory.create({

    data: {

      capaId:
        capa.id,

      action:
        "CREATED",

      toStatus:
        "OPEN",

      comment:
        `Auto-created from Near Miss ${nearMiss.caseNumber}`,

      changedById:
        userId,
    },
  });


  /* =======================================================
     NOTIFY DEPARTMENT
     EMAIL + IN-APP
  ======================================================= */

  await notifyDepartment(
    data.departmentId,
    {

      title:
        "New Near Miss Reported",

      message:
        `${nearMiss.caseNumber}: ${nearMiss.hazardDetails}. Please review and submit a corrective action.`,

      referenceId:
        nearMiss.id,

      referenceType:
        "NEAR_MISS",
    }
  );


  console.log(
    "✅ CAPA created for NearMiss:",
    nearMiss.id
  );


  return nearMiss;
};


/* =========================================================
   GET SINGLE NEAR MISS
========================================================= */

const getNearMissById = async (
  id
) => {

  const nearMiss =
    await prisma.nearMiss.findUnique({

      where: {
        id,
      },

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

        capas: true,
      },
    });


  if (!nearMiss) {

    const err =
      new Error(
        "Near miss not found"
      );

    err.status = 404;

    throw err;
  }


  return nearMiss;
};


/* =========================================================
   GET ALL NEAR MISSES
========================================================= */

const getAllNearMisses = async (
  query,
  user
) => {

  const {
    page = 1,
    limit = 10,
    status,
    department,
    severity,
    search,
  } = query;


  const skip =
    (page - 1) * limit;


  const where = {};


  console.log(
    "===== USER ====="
  );

  console.log(user);


  const isAdmin =
    [
      "ADMIN",
      "SAFETY_ADMIN",
      "SAFETY_AUDITOR",
    ].includes(user.role);


  if (!isAdmin) {

    where.departmentId =
      user.departmentId;
  }


  console.log(
    "===== WHERE FILTER ====="
  );

  console.log(where);


  /* -------------------------------------------------------
     STATUS FILTER
  ------------------------------------------------------- */

  if (status) {

    where.status =
      status;
  }


  /* -------------------------------------------------------
     DEPARTMENT FILTER
  ------------------------------------------------------- */

  if (department) {

    where.departmentId =
      department;
  }


  /* -------------------------------------------------------
     SEVERITY FILTER
  ------------------------------------------------------- */

  if (severity) {

    where.severity =
      severity;
  }


  /* -------------------------------------------------------
     SEARCH
  ------------------------------------------------------- */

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


  /* -------------------------------------------------------
     TOTAL
  ------------------------------------------------------- */

  const total =
    await prisma.nearMiss.count({
      where,
    });


  /* -------------------------------------------------------
     DATA
  ------------------------------------------------------- */

  const data =
    await prisma.nearMiss.findMany({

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

            actionDescription:
              true,

            verificationNote:
              true,

            status:
              true,

            completionDate:
              true,

            assignedTo: {
              select: {
                name: true,
              },
            },

          },
        },

      },

      skip:
        Number(skip),

      take:
        Number(limit),

      orderBy: {
        createdAt: "desc",
      },
    });


  return {
    total,
    page: Number(page),
    limit: Number(limit),
    data,
  };
};


/* =========================================================
   STATS
========================================================= */

const getNearMissStats =
  async () => {

    const total =
      await prisma.nearMiss.count();


    const pending =
      await prisma.nearMiss.count({

        where: {
          status: {
            in: [
              "SUBMITTED",
              "UNDER_REVIEW",
            ],
          },
        },

      });


    const resolved =
      await prisma.nearMiss.count({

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


/* =========================================================
   RESPOND TO NEAR MISS
========================================================= */

const respondToNearMiss =
  async (
    nearMissId,
    userId,
    payload
  ) => {

    console.log(
      "===== RESPONSE PAYLOAD ====="
    );

    console.log(payload);

    console.log(
      "Corrective Action:",
      payload.correctiveAction
    );

    console.log(
      "Remark:",
      payload.remark
    );

    console.log(
      "Photos:",
      payload.closurePhotos
    );


    /* -------------------------------------------------------
       GET NEAR MISS
    ------------------------------------------------------- */

    const nearMiss =
      await prisma.nearMiss.findUnique({

        where: {
          id: nearMissId,
        },

        include: {

          capas: true,

          reportedBy: {
            select: {
              id: true,
              name: true,
              employeeId: true,
            },
          },

        },
      });


    if (!nearMiss) {

      const err =
        new Error(
          "Near miss not found"
        );

      err.status = 404;

      throw err;
    }


    /* -------------------------------------------------------
       GET RESPONDER
    ------------------------------------------------------- */

    const responder =
      await prisma.user.findUnique({

        where: {
          id: userId,
        },

      });


    const isDeptMember =
      responder?.departmentId ===
      nearMiss.departmentId;


    const isPrivileged =
      [
        "ADMIN",
        "SAFETY_ADMIN",
      ].includes(
        responder?.role
      );


    if (
      !isDeptMember &&
      !isPrivileged
    ) {

      const err =
        new Error(
          "You are not authorized to respond to this near miss"
        );

      err.status = 403;

      throw err;
    }


    /* -------------------------------------------------------
       GET CAPA
    ------------------------------------------------------- */

    const capa =
      nearMiss.capas[0];


    if (!capa) {

      const err =
        new Error(
          "No CAPA found for this near miss"
        );

      err.status = 404;

      throw err;
    }


    /* -------------------------------------------------------
       STATUS
    ------------------------------------------------------- */

    const fromStatus =
      capa.status;


    const nextStatus =
      payload.markComplete
        ? "PENDING_VERIFICATION"
        : "IN_PROGRESS";


    /* -------------------------------------------------------
       UPDATE CAPA
    ------------------------------------------------------- */

    const updatedCapa =
      await prisma.cAPA.update({

        where: {
          id: capa.id,
        },

        data: {

          actionDescription:
            payload.correctiveAction,

          verificationNote:
            payload.remark ||
            undefined,

          status:
            nextStatus,

          completionDate:
            payload.markComplete
              ? new Date()
              : undefined,
        },

      });


    /* -------------------------------------------------------
       UPDATE NEAR MISS
    ------------------------------------------------------- */

    await prisma.nearMiss.update({

      where: {
        id: nearMissId,
      },

      data: {

        closurePhotos:
          payload.closurePhotos?.length > 0
            ? payload.closurePhotos
            : undefined,

        status:
          payload.markComplete
            ? "UNDER_REVIEW"
            : "RESPONDED",
      },

    });


    /* -------------------------------------------------------
       CAPA HISTORY
    ------------------------------------------------------- */

    await prisma.cAPAHistory.create({

      data: {

        capaId:
          capa.id,

        action:
          "RESPONSE_SUBMITTED",

        fromStatus,

        toStatus:
          nextStatus,

        comment:
          payload.correctiveAction,

        changedById:
          userId,
      },

    });


    /* =======================================================
       NOTIFY REPORTER
       IN-APP + EMAIL
    ======================================================= */

    const reporter =
      nearMiss.reportedBy;


    if (reporter) {

      let reporterEmployee =
        null;


      /* -----------------------------------------------------
         GET REPORTER EMAIL
      ----------------------------------------------------- */

      if (reporter.employeeId) {

        reporterEmployee =
          await prisma.employee.findUnique({

            where: {
              employeeId:
                reporter.employeeId,
            },

            select: {
              name: true,
              email: true,
            },

          });
      }


      const notificationTitle =
        "Near Miss Update";


      const notificationMessage =
        `${nearMiss.caseNumber} received a corrective action response from ${
          responder?.name ||
          "a department member"
        }.`;


      /* -----------------------------------------------------
         CREATE IN-APP NOTIFICATION
      ----------------------------------------------------- */

      await prisma.notification.create({

        data: {

          userId:
            reporter.id,

          userName:
            reporterEmployee?.name ||
            reporter.name,

          title:
            notificationTitle,

          message:
            notificationMessage,

          type:
            "NEAR_MISS_RESPONDED",

          referenceId:
            nearMiss.id,

          referenceType:
            "NEAR_MISS",

          isRead:
            false,
        },

      });


      console.log(
        `🔔 Near Miss response notification created for ${reporter.name}`
      );


      /* -----------------------------------------------------
         SEND EMAIL
      ----------------------------------------------------- */

      if (reporterEmployee?.email) {

        try {

          await sendNotificationEmail({

            to:
              reporterEmployee.email,

            employeeName:
              reporterEmployee.name ||
              reporter.name,

            title:
              notificationTitle,

            message:
              notificationMessage,

          });


          console.log(
            `📧 Near Miss response email sent to ${reporterEmployee.email}`
          );

        } catch (emailError) {

          console.error(
            `❌ Failed to send Near Miss response email to ${reporterEmployee.email}:`,
            emailError.message
          );

        }

      } else {

        console.warn(
          `⚠️ Reporter email not found for ${reporter.name}`
        );

      }

    }


    return updatedCapa;
  };


/* =========================================================
   FULL LOG / TIMELINE
========================================================= */

const getNearMissLog =
  async (nearMissId) => {

    const nearMiss =
      await prisma.nearMiss.findUnique({

        where: {
          id: nearMissId,
        },

        include: {

          department: {
            select: {
              id: true,
              name: true,
            },
          },

          reportedBy: {
            select: {
              id: true,
              name: true,
            },
          },

          capas: {

            include: {

              assignedTo: {
                select: {
                  id: true,
                  name: true,
                },
              },

              verifiedBy: {
                select: {
                  id: true,
                  name: true,
                },
              },

              history: {

                include: {

                  changedBy: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },

                },

                orderBy: {
                  createdAt: "asc",
                },

              },

            },

          },

        },

      });


    if (!nearMiss) {

      const err =
        new Error(
          "Near miss not found"
        );

      err.status = 404;

      throw err;
    }


    const timeline = [

      {

        action:
          "REPORTED",

        toStatus:
          nearMiss.status,

        comment:
          nearMiss.hazardDetails,

        by:
          nearMiss.reportedBy?.name,

        at:
          nearMiss.createdAt,
      },


      ...nearMiss.capas.flatMap(
        (capa) =>
          capa.history.map(
            (h) => ({

              action:
                h.action,

              fromStatus:
                h.fromStatus,

              toStatus:
                h.toStatus,

              comment:
                h.comment,

              by:
                h.changedBy?.name,

              at:
                h.createdAt,

            })
          )
      ),

    ].sort(
      (a, b) =>
        new Date(a.at) -
        new Date(b.at)
    );


    return {
      nearMiss,
      timeline,
    };
  };


/* =========================================================
   REVIEW NEAR MISS
========================================================= */

const reviewNearMiss =
  async (
    nearMissId,
    userId,
    payload
  ) => {

    const nearMiss =
      await prisma.nearMiss.findUnique({

        where: {
          id: nearMissId,
        },

        include: {
          capas: true,
        },

      });


    if (!nearMiss) {
      throw new Error(
        "Near Miss not found"
      );
    }


    const capa =
      nearMiss.capas[0];


    if (!capa) {
      throw new Error(
        "CAPA not found"
      );
    }


    /* =======================================================
       APPROVE
    ======================================================= */

    if (payload.approved) {

      await prisma.cAPA.update({

        where: {
          id: capa.id,
        },

        data: {

          status:
            "CLOSED",

          verifiedById:
            userId,

          verifiedAt:
            new Date(),

          verificationNote:
            payload.adminRemark,
        },

      });


      await prisma.nearMiss.update({

        where: {
          id: nearMissId,
        },

        data: {
          status:
            "CLOSED",
        },

      });


      await prisma.cAPAHistory.create({

        data: {

          capaId:
            capa.id,

          action:
            "APPROVED",

          fromStatus:
            capa.status,

          toStatus:
            "CLOSED",

          comment:
            payload.adminRemark,

          changedById:
            userId,
        },

      });

    }


    /* =======================================================
       REJECT
    ======================================================= */

    else {

      await prisma.cAPA.update({

        where: {
          id: capa.id,
        },

        data: {

          status:
            "IN_PROGRESS",

          verificationNote:
            payload.adminRemark,
        },

      });


      await prisma.nearMiss.update({

        where: {
          id: nearMissId,
        },

        data: {

          status:
            "RESPONDED",
        },

      });


      await prisma.cAPAHistory.create({

        data: {

          capaId:
            capa.id,

          action:
            "REJECTED",

          fromStatus:
            capa.status,

          toStatus:
            "IN_PROGRESS",

          comment:
            payload.adminRemark,

          changedById:
            userId,
        },

      });

    }


    return {
      success: true,
    };
  };


/* =========================================================
   EXPORTS
========================================================= */

module.exports = {

  createNearMiss,

  getAllNearMisses,

  getNearMissStats,

  getNearMissById,

  respondToNearMiss,

  getNearMissLog,

  reviewNearMiss,

};