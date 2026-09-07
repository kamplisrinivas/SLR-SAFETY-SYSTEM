const express = require('express');

const router = express.Router();

const authController = require('./auth.controller');

const activityLogger = require("../../middleware/activity-log.middleware");

const {
    authenticate,
    authorize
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


/*
|--------------------------------------------------------------------------
| ADMIN RESET USER PASSWORD
|--------------------------------------------------------------------------
*/

router.put(
    "/users/:id/reset-password",
    authenticate,
    authorize("ADMIN"),
    activityLogger("RESET PASSWORD", "USER"),
    authController.adminResetPassword
);



module.exports = router;