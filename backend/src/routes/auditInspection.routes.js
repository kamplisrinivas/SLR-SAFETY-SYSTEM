const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const { upload } = require("../../middleware/upload"); // adjust path if needed

router.post("/", upload.array("photos", 10), async (req, res) => {
  try {
    console.log("BODY:", req.body);
    console.log("FILES:", req.files);

    const photos = req.files?.map((file) => ({
      url: file.path,
    })) || [];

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
    } = req.body || {};

    if (!date || !departmentId || !observation || !correctiveAction) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing",
      });
    }

    const result = await prisma.auditInspection.create({
      data: {
        date: new Date(date),
        division: division || null,
        departmentId,
        sectionId: sectionId || null,
        observation,
        correctiveAction,
        responsiblePerson,
        targetDate: targetDate ? new Date(targetDate) : null,
        priority,
        status: status || "Open",
        condition,
        immediateCauses,
        source,

        photos: {
          create: photos,
        },
      },
      include: {
        photos: true,
      },
    });

    res.json({ success: true, data: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;