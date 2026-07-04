const express = require("express");

const router = express.Router();

const activityLogController = require("./activity-log.controller");

const {
    authenticate,
    authorize
} = require("../auth/auth.middleware");

// GET ALL LOGS (Admin only)
router.get(
    "/",
    authenticate,
    authorize("ADMIN"),
    activityLogController.getAllLogs
);

module.exports = router;