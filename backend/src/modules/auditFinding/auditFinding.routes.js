const router = require('express').Router();

const controller = require('./auditFinding.controller');

const authenticate = require('../auth/auth.middleware').authenticate;

router.post(
    '/',
    authenticate,
    controller.createFinding
);

module.exports = router;
