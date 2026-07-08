const express = require('express');

const router = express.Router();

const analyticsController = require('./analytics.controller');

const {
  authenticate,
  authorize
} = require('../auth/auth.middleware');

// ======================
// DASHBOARD SUMMARY
// ======================
router.get(
  '/summary',
  authenticate,
  authorize(
    'MANAGEMENT',
    'EMPLOYEE',
    'ADMIN',
    'SAFETY_ADMIN'
  ),
  analyticsController.getDashboardSummary
);

// ======================
// DEPARTMENT ANALYTICS
// ======================
router.get(
  '/department',
  authenticate,
  authorize(
    'MANAGEMENT',
    'SAFETY_ADMIN',
    'ADMIN',
    'EMPLOYEE',
    'SAFETY_AUDITOR'
  ),
  analyticsController.getDepartmentAnalytics
);

// ======================
// SEVERITY ANALYTICS
// ======================
router.get(
  '/severity',
  authenticate,
  authorize(
    'MANAGEMENT',
    'SAFETY_ADMIN',
    'ADMIN',
    'EMPLOYEE',
    'SAFETY_AUDITOR'
  ),
  analyticsController.getSeverityAnalytics
);

// ======================
// STATUS ANALYTICS
// ======================
router.get(
  '/status',
  authenticate,
  authorize(
    'MANAGEMENT',
    'ADMIN',
    'SAFETY_ADMIN',
    'EMPLOYEE',
    'SAFETY_AUDITOR'
  ),
  analyticsController.getStatusAnalytics
);

module.exports = router;