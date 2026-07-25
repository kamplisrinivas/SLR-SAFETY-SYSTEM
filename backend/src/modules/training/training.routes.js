const express = require("express");

const router = express.Router();

const controller =
  require("./training.controller");

const {
  authenticate,
  authorize
} = require("../auth/auth.middleware");

// CREATE
router.post(
  "/",
  authenticate,
  authorize(
    "ADMIN",
    "SAFETY_ADMIN",
    "SAFETY_AUDITOR",
    "EMPLOYEE",
    "HOD"
  ),
  controller.createTraining
);

// GET ALL
router.get(
  "/",
  authenticate,
  controller.getAllTrainings
);


// ADDED: employee completion percentage across all programs
router.get(
  "/employee-stats",
  authenticate,
  controller.getEmployeeTrainingStats
);

// MARK ATTENDANCE
router.patch(
  "/:id/attendance",
  authenticate,
  authorize(
    "ADMIN",
    "SAFETY_ADMIN",
    "SAFETY_AUDITOR",
    "EMPLOYEE"
  ),
  controller.markAttendance
);

// REPORT
router.get(
  "/:id/report",
  authenticate,
  authorize(
    "ADMIN",
    "SAFETY_ADMIN",
    "SAFETY_AUDITOR",
    "EMPLOYEE"
  ),
  controller.getTrainingReport
);

router.post(
  "/attendance/bulk",
  authenticate,
  authorize("SAFETY_ADMIN", "ADMIN","SAFETY_AUDITOR", "EMPLOYEE", "HOD"),
  controller.bulkSaveAttendance
);

module.exports = router;