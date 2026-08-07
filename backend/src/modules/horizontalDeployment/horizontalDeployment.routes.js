const express = require("express");

const router = express.Router();

const controller = require("./horizontalDeployment.controller");

const {
  authenticate,
  authorize,
} = require("../auth/auth.middleware");

// ======================================
// Assign Horizontal Deployment
// ======================================
router.post(
  "/assign",
  authenticate,
  authorize("ADMIN"),
  controller.assignHorizontalDeployment
);

router.get(
  "/deployment/:id",
  authenticate,
  authorize(
    "ADMIN",
    "EMPLOYEE",
    "MANAGEMENT",
    "SAFETY_ADMIN"
  ),
  controller.getDeploymentById
);

router.patch(
  "/:id/approve",
  authenticate,
  authorize("ADMIN", "SAFETY_ADMIN"),
  controller.approveDeployment
);

router.patch(
  "/:id/assign-employee",
  authenticate,
  authorize("HOD", "MANAGEMENT"),
  controller.assignEmployee // was: horizontalDeploymentController.assignEmployee (undefined var)
);

router.patch(
  "/:id/respond",
  authenticate,
  authorize(
    "EMPLOYEE",
    "ADMIN",
    "SAFETY_ADMIN",
    "MANAGEMENT"
  ),
  controller.respondDeployment
);

// ======================================
// Get Deployments of a CAPA
// ======================================
router.get(
  "/:capaId",
  authenticate,
  authorize(
    "ADMIN",
    "EMPLOYEE",
    "HOD",
    "SAFETY_ADMIN",
    "SAFETY_AUDITOR",
    "MANAGEMENT"
  ),
  controller.getDeploymentsByCAPA
);

// ======================================
// Delete Deployment
// ======================================
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  controller.deleteDeployment
);

module.exports = router;