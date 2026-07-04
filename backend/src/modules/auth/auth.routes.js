const express = require('express');

const router = express.Router();

const authController = require('./auth.controller');
const activityLogger = require("../../middleware/activity-log.middleware");

const {
  authenticate
} = require('./auth.middleware');

router.post(
  '/register',
  activityLogger("REGISTER", "AUTH"),
  authController.register
);

router.post(
  '/login',
  activityLogger("LOGIN", "AUTH"),
  authController.login
);

router.get(
  '/users',
  authenticate,
  activityLogger("VIEW", "USER"),
  authController.getUsers
);

router.post(
    "/change-password",
    authenticate,
    activityLogger("CHANGE PASSWORD", "AUTH"),
    authController.changePassword
);

module.exports = router;