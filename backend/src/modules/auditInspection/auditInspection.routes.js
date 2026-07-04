const express = require("express");
const router = express.Router();
const { upload } = require("../../middleware/upload");

const {
  getAuditInspections,
  createAuditInspection,
} = require("./auditInspection.controller");

console.log("AUDIT INSPECTION ROUTES LOADED");

router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Audit Inspection Route Working",
  });
});

// ✅ IMPORTANT: multer must be here
router.post("/", upload.array("photos", 10), createAuditInspection);

router.get("/", getAuditInspections);

module.exports = router;