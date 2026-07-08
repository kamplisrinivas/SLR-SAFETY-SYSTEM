const prisma = require("../../config/db");
const XLSX = require("xlsx");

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
      status,
      condition,
      immediateCauses,
      source,
    } = req.body;

    const photos =
      req.files?.map((file) => ({
        url: `/uploads/${file.filename}`
      })) || [];

    const audit = await prisma.auditInspection.create({
      data: {
        date: new Date(date),
        division,
        departmentId,
        sectionId,
        observation,
        correctiveAction,
        responsiblePerson,
        targetDate: targetDate ? new Date(targetDate) : null,
        priority,
        status,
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
        approvalStatus: "APPROVED",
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

exports.importAuditInspection = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Excel file is required",
      });
    }

    const workbook = XLSX.readFile(req.file.path);

const sheetName = workbook.SheetNames[0];

const rows = XLSX.utils.sheet_to_json(
  workbook.Sheets[sheetName]
);

let imported = 0;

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
    continue;
  }

   console.log("Creating audit...");

  await prisma.auditInspection.create({
    data: {
      date: new Date(row.Date),

      division: row.Division,

      departmentId: department.id,

      sectionId: section?.id || null,

      observation: row.Observation,

      correctiveAction: row["Corrective Action"],

      responsiblePerson: row["Responsible Person"],

      targetDate: row["Target Date"]
        ? new Date(row["Target Date"])
        : null,

      priority: row.Priority,

      status: row.Status,

      condition: row["Type of Observation"],

      immediateCauses: row["Event Mechanism"],

      source: row["Mode of Observation"],
    },
  });

  imported++;
  
}

    res.json({
      success: true,
      message: `${rows.length} Audit records imported successfully.`,
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: "Failed to import Excel.",
    });
  }
};