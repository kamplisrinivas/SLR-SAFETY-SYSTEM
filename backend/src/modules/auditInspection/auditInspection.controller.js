const prisma = require("../../config/db");

exports.getAuditInspections = async (req, res) => {
  try {
    const audits = await prisma.auditInspection.findMany({
      include: {
        department: true,
        section: true,
        photos: true,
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