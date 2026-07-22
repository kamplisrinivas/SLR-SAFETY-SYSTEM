const express = require('express');

const router = express.Router();

const nearMissController = require('./nearMiss.controller');
const upload = require('../../middleware/upload.middleware');
const authorize = require('../../middleware/authorize.middleware');

const {
  authenticate,
} = require('../auth/auth.middleware');

// CREATE NEAR MISS
router.post(
  '/',
  authenticate,
  authorize(
    'REPORTER',
    'SAFETY_ADMIN',
    'SAFETY_AUDITOR',
    'ADMIN',
  ),
  upload.fields([
    {
      name: 'incidentPhotos',
      maxCount: 20,
    },
    {
      name: 'closurePhotos',
      maxCount: 20,
    },
  ]),
  nearMissController.createNearMiss
);

// GET ALL NEAR MISSES
router.get(
  "/stats",
  authenticate,
  nearMissController.getNearMissStats
);

router.get(
  '/',
  authenticate,
  nearMissController.getAllNearMisses
);

module.exports = router;