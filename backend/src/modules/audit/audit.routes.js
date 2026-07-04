const express = require('express');

const router = express.Router();

const auditController = require('./audit.controller');
const authorize = require('../../middleware/authorize.middleware');

const {
    authenticate
} = require('../auth/auth.middleware');

router.post(
    '/',
    authenticate,
    authorize(
        'SAFETY_ADMIN',
        'SAFETY_AUDITOR'
    ),
    auditController.createAudit
);

router.get(
    '/',
    authenticate,
    auditController.getAllAudits
);

module.exports = router;