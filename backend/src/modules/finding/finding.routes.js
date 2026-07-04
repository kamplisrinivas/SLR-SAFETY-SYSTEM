const express = require('express');

const router = express.Router();

const findingController = require('./finding.controller');

const {
    authenticate
} = require('../auth/auth.middleware');

router.post(
    '/',
    authenticate,
    findingController.createFinding
);

router.get(
    '/',
    authenticate,
    findingController.getAllFindings
);

module.exports = router;