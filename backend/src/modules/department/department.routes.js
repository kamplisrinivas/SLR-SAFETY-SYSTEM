const express = require('express');
const router = express.Router();

const controller = require('./department.controller');
const { authenticate } = require('../auth/auth.middleware');

router.get('/', authenticate, controller.getAllDepartments);

module.exports = router;