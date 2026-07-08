const express = require("express");
const router = express.Router();
const excelUpload = require("../../middleware/excelUpload");
const { upload } = require("../../middleware/upload");

const {
  getAuditInspections,
  createAuditInspection,
  updateAuditStatus,
  approveAudit,
  rejectAudit,
  importAuditInspection,
} = require("./auditInspection.controller");

console.log("AUDIT INSPECTION ROUTES LOADED");

router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Audit Inspection Route Working",
  });
});

router.post(
  "/import",
  excelUpload.single("file"),
  importAuditInspection
);
router.post("/", upload.array("photos", 10), createAuditInspection);

router.get("/", getAuditInspections);

router.put(
  "/:id/status",
  upload.array("completionPhotos", 10),
  updateAuditStatus
);

router.put("/:id/approve", approveAudit);

router.put("/:id/reject", rejectAudit);

module.exports = router;