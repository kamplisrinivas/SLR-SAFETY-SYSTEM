const router = require("express").Router();

const {
  authenticate,
} = require("../auth/auth.middleware");

const authorize = require("../../middleware/authorize.middleware");

const {
  getNotifications,
  markNotificationAsRead,
} = require("./notification.controller");

router.get(
  "/",
  authenticate,
  authorize(
    "ADMIN",
    "EMPLOYEE",
    "MANAGEMENT",
    "SAFETY_ADMIN"
  ),
  getNotifications
);

router.patch(
  "/:id/read",
  authenticate,
  authorize(
    "ADMIN",
    "EMPLOYEE",
    "MANAGEMENT",
    "SAFETY_ADMIN"
  ),
  markNotificationAsRead
);

module.exports = router;