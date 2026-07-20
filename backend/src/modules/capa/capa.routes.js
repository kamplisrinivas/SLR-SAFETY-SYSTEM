const express = require('express');

const router = express.Router();

const capaController = require('./capa.controller');

const {
  authenticate,
  authorize
} = require('../auth/auth.middleware');

// ======================
// CREATE CAPA
// ======================
router.post(
  '/',
  authenticate,
  authorize(
    'REPORTER',
    'SAFETY_ADMIN',
    'EMPLOYEE',
    'ADMIN',
    'SAFETY_AUDITOR',
    'HOD'
  ),
  capaController.createCAPA
);

// ======================
// GET ALL CAPAs
// ======================
router.get(
  '/',
  authenticate,
  authorize(
    'REPORTER',
    'SAFETY_ADMIN',
    'ADMIN',
    'SAFETY_AUDITOR',
    'EMPLOYEE',
    'HOD',
    'DEPARTMENT_MEMBER',
    'MANAGEMENT'
  ),
  capaController.getAllCAPAs
);

// ======================
// GET SINGLE CAPA
// IMPORTANT:
// PLACE BEFORE /:id/history
// ======================
router.get(
  '/:id',
  authenticate,
  authorize(
    'REPORTER',
    'SAFETY_ADMIN',
    'SAFETY_AUDITOR',
    'EMPLOYEE',
    'ADMIN',
    'HOD',
    'DEPARTMENT_MEMBER',
    'MANAGEMENT'
  ),
  capaController.getCAPAById
);

// ======================
// UPDATE STATUS
// ======================
router.patch(
  '/:id/status',
  authenticate,
  authorize(
    'SAFETY_ADMIN',
    'SAFETY_AUDITOR',
    'EMPLOYEE',
    'HOD',
    'DEPARTMENT_MEMBER',
    'ADMIN'
  ),
  capaController.updateCAPAStatus
);

// ======================
// STATS
// ======================
router.get(
  '/stats',
  authenticate,
  authorize(
    'REPORTER',
    'SAFETY_ADMIN',
    'SAFETY_AUDITOR',
    'ADMIN',
    'EMPLOYEE',
    'MANAGEMENT'
  ),
  capaController.getCAPAStats
);

// ======================
// HISTORY
// ======================
router.get(
  '/:id/history',
  authenticate,
  authorize(
    'REPORTER',
    'SAFETY_ADMIN',
    'SAFETY_AUDITOR',
    'ADMIN',
    'EMPLOYEE',
    'HOD'
  ),
  capaController.getCAPAHistory
);

module.exports = router;