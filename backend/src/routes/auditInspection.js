// routes/auditInspection.js

const express = require("express");
const XLSX = require("xlsx");
const upload = require("../middleware/uploadExcel");

const router = express.Router();

router.post("/import", upload.single("file"), async (req, res) => {
  try {
    const workbook = XLSX.read(req.file.buffer, {
      type: "buffer",
    });

    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    const rows = XLSX.utils.sheet_to_json(sheet);

    console.log(rows);

    // Insert into database
    for (const row of rows) {
      await AuditInspection.create({
        date: row.Date,
        division: row.Division,
        departmentId: row.DepartmentId,
        sectionId: row.SectionId,
        observation: row.Observation,
        correctiveAction: row.CorrectiveAction,
        priority: row.Priority,
        status: row.Status,
        condition: row.Condition,
        immediateCauses: row.ImmediateCauses,
        source: row.Source,
        targetDate: row.TargetDate,
      });
    }

    res.json({
      success: true,
      message: "Excel imported successfully",
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

module.exports = router;