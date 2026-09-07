const prisma = require("../../config/db");
const XLSX = require("xlsx");

const {
  sendNotificationEmail,
} = require("../services/email.service");


async function generateAuditNumber() {
  const lastAudit = await prisma.auditInspection.findFirst({
    where: {
      auditNumber: {
        not: null,
      },
    },
    orderBy: {
      auditNumber: "desc",
    },
    select: {
      auditNumber: true,
    },
  });

  if (!lastAudit) {
    return "A100001";
  }

  const lastNumber = Number(lastAudit.auditNumber.substring(1));

  return `A${lastNumber + 1}`;
}

exports.getAuditInspections = async (req, res) => {
  try {
    const audits = await prisma.auditInspection.findMany({
  include: {
    department: true,
    section: true,
    photos: true,
    completionPhotos: true,
  },
  orderBy: {
    createdAt: "desc",
  },
});

    res.json({
      success: true,
      data: audits,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch audit inspections",
    });
  }
};

exports.createAuditInspection = async (req, res) => {
  try {
    console.log("BODY:", req.body);
    console.log("FILES:", req.files);

    const {
      date,
      division,
      departmentId,
      sectionId,
      observation,
      correctiveAction,
      responsiblePerson,
      targetDate,
      priority,
      //status,
      condition,
      immediateCauses,
      source,
    } = req.body;

    const photos =
      req.files?.map((file) => ({
        url: `/uploads/${file.filename}`
      })) || [];

    const auditNumber = await generateAuditNumber();

   

    

const audit = await prisma.auditInspection.create({
  data: {
    auditNumber,
    date: new Date(date),
    division,
    departmentId,
    sectionId,
    observation,
    correctiveAction,
    responsiblePerson,
    targetDate: targetDate ? new Date(targetDate) : null,
    priority,
    status: "Open",
    condition,
    immediateCauses,
    source,
    photos: {
      create: photos,
    },
  },
  include: {
    photos: true,
    department: true,
    section: true,
  },
});

  /* =========================================================
   NOTIFY RESPONSIBLE EMPLOYEE
   IN-APP + COMPANY EMAIL
========================================================= */

const responsibleEmployee =
  await prisma.employee.findFirst({
    where: {
      name: responsiblePerson,
    },

    select: {
      employeeId: true,
      name: true,
      companyEmail: true,
    },
  });


if (responsibleEmployee) {

  /* -------------------------------------------------------
     IN-APP NOTIFICATION
  ------------------------------------------------------- */

  await prisma.notification.create({
    data: {
      userName: responsibleEmployee.name,

      title: "New Audit Assigned",

      message:
        `Audit ${audit.auditNumber} assigned to you for "${observation}"`,

      type: "AUDIT",

      referenceId: audit.id,

      referenceType: "AUDIT_INSPECTION",

      isRead: false,
    },
  });


  /* -------------------------------------------------------
     EMAIL NOTIFICATION
  ------------------------------------------------------- */

  if (responsibleEmployee.companyEmail) {

    try {

      await sendNotificationEmail({
        to: responsibleEmployee.companyEmail,

        employeeName:
          responsibleEmployee.name,

        title:
          "New Audit Assigned",

        message:
          `Audit ${audit.auditNumber} has been assigned to you for "${observation}". Please review the audit and complete the required corrective action.`,
      });

      console.log(
        `📧 Audit email sent to ${responsibleEmployee.companyEmail}`
      );

    } catch (emailError) {

      console.error(
        `❌ Failed to send audit email to ${responsibleEmployee.companyEmail}:`,
        emailError.message
      );

    }

  } else {

    console.warn(
      `⚠️ Company email not found for ${responsibleEmployee.name}`
    );

  }

} else {

  console.warn(
    `⚠️ Responsible employee not found: ${responsiblePerson}`
  );

}

    console.log("Created:", audit.id);
    
    // ✅ CAPA CREATION LOGIC (auto-create, same pattern as Near Miss)
    await prisma.cAPA.create({
      data: {
        capaNumber: `CAPA-${Date.now()}`,

        auditInspectionId: audit.id,

        sourceType: "AUDIT_INSPECTION",

        actionTitle: `Action for Audit Inspection - ${audit.division || audit.department?.name || "General"}`,

        actionDescription: audit.correctiveAction || audit.observation,

        assignedToId: req.user?.id,

        dueDate: audit.targetDate
          ? new Date(audit.targetDate)
          : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),

        status: "OPEN",
      },
    });

    

    console.log(
      "✅ CAPA created for AuditInspection:",
      audit.id
    );

    res.status(201).json({
      success: true,
      data: audit,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to create audit inspection",
    });
  }
};


exports.updateAuditStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      remark,
      completionStatus,
      completionTargetDate,
    } = req.body;

    // ✅ Delete old completion photos first
    await prisma.auditInspectionCompletionPhoto.deleteMany({
  where: {
    auditInspectionId: id,
  },
});

    const completionPhotos =
      req.files?.map((file) => ({
        url: `/uploads/${file.filename}`,
      })) || [];

    const audit = await prisma.auditInspection.update({
      where: { id },
      data: {
        remark,
        status: completionStatus,
        completionTargetDate: completionTargetDate
          ? new Date(completionTargetDate)
          : null,

        approvalStatus: "PENDING",

        completionPhotos: {
          create: completionPhotos,
        },
      },
      include: {
        completionPhotos: true,
      },
    });

    


/* =========================================================
   NOTIFY ADMINS
   IN-APP + COMPANY EMAIL
========================================================= */

const adminUsers = await prisma.user.findMany({
  where: {
    role: "ADMIN",
    isActive: true,
  },

  select: {
    id: true,
    name: true,
    employeeId: true,
  },
});


for (const admin of adminUsers) {

  let adminEmployee = null;


  /* -------------------------------------------------------
     FIND ADMIN EMPLOYEE RECORD
  ------------------------------------------------------- */

  if (admin.employeeId) {

    adminEmployee =
      await prisma.employee.findUnique({
        where: {
          employeeId: admin.employeeId,
        },

        select: {
          name: true,
          companyEmail: true,
        },
      });

  }


  /* -------------------------------------------------------
     IN-APP NOTIFICATION
  ------------------------------------------------------- */

  await prisma.notification.create({
    data: {
      userId: admin.id,

      userName:
        adminEmployee?.name ||
        admin.name,

      title:
        "Audit Updated",

      message:
        `${audit.responsiblePerson} submitted completion evidence for Audit ${audit.auditNumber}.`,

      type:
        "AUDIT",

      referenceId:
        audit.id,

      referenceType:
        "AUDIT_INSPECTION",

      isRead:
        false,
    },
  });


  /* -------------------------------------------------------
     EMAIL
  ------------------------------------------------------- */

  if (adminEmployee?.companyEmail) {

    try {

      await sendNotificationEmail({
        to:
          adminEmployee.companyEmail,

        employeeName:
          adminEmployee.name ||
          admin.name,

        title:
          "Audit Updated",

        message:
          `${audit.responsiblePerson} submitted completion evidence for Audit ${audit.auditNumber}. The audit is waiting for verification.`,
      });


      console.log(
        `📧 Audit update email sent to ${adminEmployee.companyEmail}`
      );

    } catch (emailError) {

      console.error(
        `❌ Failed to send audit update email to ${adminEmployee.companyEmail}:`,
        emailError.message
      );

    }

  }

}

//     await prisma.notification.create({
//   data: {
//     userName: "ADMIN",
//     title: "Audit Updated",
//     message: `${audit.responsiblePerson} updated audit and waiting for verification`,
//     type: "AUDIT_UPDATE",
//   },
// });

    res.json({
      success: true,
      data: audit,
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: "Unable to update audit.",
    });
  }
};


exports.approveAudit = async (req, res) => {
  try {
    const { id } = req.params;

    const audit = await prisma.auditInspection.update({
      where: { id },
      data: {
        approvalStatus: "VERIFIED",
        approvedBy: req.user.name,
        approvedAt: new Date(),
      },
    });

    res.json({
      success: true,
      data: audit,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.rejectAudit = async (req, res) => {
  try {
    const { id } = req.params;

    const { adminRemark } = req.body;

    const audit = await prisma.auditInspection.update({
      where: { id },
      data: {
        approvalStatus: "REJECTED",
        adminRemark,
      },
    });

    res.json({
      success: true,
      data: audit,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ✅ Robust Excel date parser
// Handles: real Date objects, Excel serial numbers, and date strings.
//
// IMPORTANT: whatever the input, we normalize the result to NOON UTC on the
// intended calendar day (not midnight). Midnight UTC has zero buffer — any
// timezone behind UTC (or any local-time formatting downstream) can roll it
// back to the previous day, which is what caused "8" to show as "7".
// Noon UTC gives a +/-12 hour cushion so that can't happen.
function parseExcelDate(value) {
  if (!value && value !== 0) return null;

  let y, m, d;

  if (value instanceof Date) {
    if (isNaN(value.getTime())) return null;
    // xlsx (with cellDates: true) hands back dates anchored at UTC midnight.
    // Read the calendar day using UTC getters, not local getters, or you'll
    // reintroduce the same shift on servers running in a non-UTC timezone.
    y = value.getUTCFullYear();
    m = value.getUTCMonth();
    d = value.getUTCDate();
  } else if (typeof value === "number") {
    // Excel serial number (e.g. 45678).
    // Excel's epoch is Dec 30 1899; 25569 is the day-offset to the Unix epoch.
    const utcMs = Math.round(value) * 86400 * 1000 - 25569 * 86400 * 1000;
    const asDate = new Date(utcMs);
    if (isNaN(asDate.getTime())) return null;
    y = asDate.getUTCFullYear();
    m = asDate.getUTCMonth();
    d = asDate.getUTCDate();
  } else if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const asDate = new Date(trimmed);
    if (isNaN(asDate.getTime())) return null;
    y = asDate.getUTCFullYear();
    m = asDate.getUTCMonth();
    d = asDate.getUTCDate();
  } else {
    return null;
  }

  return new Date(Date.UTC(y, m, d, 12, 0, 0));
}

exports.importAuditInspection = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Excel file is required",
      });
    }

    // NOTE: cellDates: true asks xlsx to convert date-formatted cells into
    // real JS Date objects instead of raw serial numbers where possible.
    // parseExcelDate() still handles the cases where it doesn't (e.g. cells
    // typed as plain numbers, or read as strings).
    const workbook = XLSX.readFile(req.file.path, { cellDates: true });

    const sheetName = workbook.SheetNames[0];

    const rows = XLSX.utils.sheet_to_json(
      workbook.Sheets[sheetName]
    );

    let imported = 0;
    let skipped = 0;

    for (const row of rows) {

      console.log("Current Row:", row);

      const department = await prisma.department.findFirst({
        where: {
          name: row.Department?.trim(),
        },
      });

      console.log("Department Found:", department);

      const section = row.Section
        ? await prisma.section.findFirst({
            where: {
              name: row.Section.trim(),
            },
          })
        : null;

      console.log("Section Found:", section);

      if (!department) {
        console.log(`Department not found: ${row.Department}`);
        skipped++;
        continue;
      }

      const parsedDate = parseExcelDate(row.Date);

      if (!parsedDate) {
        console.log(`Skipping row - invalid/missing Date value:`, row.Date);
        skipped++;
        continue;
      }

      console.log("Creating audit...");

      const auditNumber = await generateAuditNumber();

      const audit = await prisma.auditInspection.create({
        data: {
          auditNumber, 

          date: parsedDate,

          division: row.Division,

          departmentId: department.id,

          sectionId: section?.id || null,

          observation: row.Observation,

          correctiveAction: row["Corrective Action"],

          responsiblePerson: row["Responsible Person"],

          targetDate: row["Target Date"]
            ? parseExcelDate(row["Target Date"])
            : null,

          // Severity column
          priority: row.Severity,

          // Default values
          status: "Open",
          approvalStatus: "PENDING",

          condition: row["Type of Observation"],

          immediateCauses: row["Event Mechanism"],

          source: row["Mode of Observation"],
        },
      });


      // ================================
      // AUTO CREATE CAPA FOR IMPORTED AUDIT
      // ================================

      await prisma.cAPA.create({
        data: {
          capaNumber: `CAPA-${Date.now()}-${imported}`,

          auditInspectionId: audit.id,

          sourceType: "AUDIT_INSPECTION",

          actionTitle:
            `Action for Audit Inspection - ${
              row.Division || department.name || "General"
            }`,

          actionDescription:
            row["Corrective Action"] || row.Observation,

          assignedToId: req.user?.id || null,

          dueDate: row["Target Date"]
            ? parseExcelDate(row["Target Date"])
            : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),

          status: "OPEN",
        },
      });

      /* =========================================================
   NOTIFY RESPONSIBLE EMPLOYEE FOR IMPORTED AUDIT
   IN-APP + COMPANY EMAIL
========================================================= */

const responsibleEmployee =
  await prisma.employee.findFirst({
    where: {
      name:
        row["Responsible Person"]?.trim(),
    },

    select: {
      employeeId: true,
      name: true,
      companyEmail: true,
    },
  });


if (responsibleEmployee) {

  /* -------------------------------------------------------
     IN-APP NOTIFICATION
  ------------------------------------------------------- */

  await prisma.notification.create({
    data: {
      userName:
        responsibleEmployee.name,

      title:
        "New Audit Assigned",

      message:
        `Audit ${audit.auditNumber} assigned to you for "${row.Observation}"`,

      type:
        "AUDIT",

      referenceId:
        audit.id,

      referenceType:
        "AUDIT_INSPECTION",

      isRead:
        false,
    },
  });


  /* -------------------------------------------------------
     EMAIL
  ------------------------------------------------------- */

  if (responsibleEmployee.companyEmail) {

    try {

      await sendNotificationEmail({
        to:
          responsibleEmployee.companyEmail,

        employeeName:
          responsibleEmployee.name,

        title:
          "New Audit Assigned",

        message:
          `Audit ${audit.auditNumber} has been assigned to you for "${row.Observation}". Please review the audit and complete the required corrective action.`,
      });


      console.log(
        `📧 Imported audit email sent to ${responsibleEmployee.companyEmail}`
      );

    } catch (emailError) {

      console.error(
        `❌ Failed to send imported audit email to ${responsibleEmployee.companyEmail}:`,
        emailError.message
      );

    }

  } else {

    console.warn(
      `⚠️ Company email not found for ${responsibleEmployee.name}`
    );

  }

} else {

  console.warn(
    `⚠️ Responsible employee not found: ${row["Responsible Person"]}`
  );

}

      imported++;
    }

    res.json({
      success: true,
      message: `${imported} Audit records imported successfully.${
        skipped ? ` ${skipped} row(s) skipped (missing department or invalid date).` : ""
      }`,
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: "Failed to import Excel.",
    });
  }
};
