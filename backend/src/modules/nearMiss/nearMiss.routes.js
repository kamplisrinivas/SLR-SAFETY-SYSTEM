const express = require('express');

const router = express.Router();

const nearMissController = require('./nearMiss.controller');
const upload = require('../../middleware/upload.middleware');
const authorize = require('../../middleware/authorize.middleware');

const { authenticate } = require('../auth/auth.middleware');

// CREATE NEAR MISS
router.post(
  '/',
  authenticate,
  authorize('REPORTER', 'SAFETY_ADMIN', 'SAFETY_AUDITOR',"EMPLOYEE", 'ADMIN'),
  upload.fields([
    { name: 'incidentPhotos', maxCount: 20 },
    { name: 'closurePhotos', maxCount: 20 },
  ]),
  nearMissController.createNearMiss
);

// STATS — must come before '/:id'
router.get('/stats', authenticate, nearMissController.getNearMissStats);

// LIST
router.get('/', authenticate, nearMissController.getAllNearMisses);

// SINGLE RECORD
router.get('/:id', authenticate, nearMissController.getNearMissById);

// DEPARTMENT RESPONSE (corrective action)
router.patch(
  "/:id/respond",
  authenticate,
  authorize(
    "ADMIN",
    "EMPLOYEE",
    "MANAGEMENT",
    "SAFETY_ADMIN",
    "SAFETY_AUDITOR",
    "REPORTER"
  ),
  upload.fields([
    {
      name: "closurePhotos",
      maxCount: 10,
    },
  ]),
  nearMissController.respondToNearMiss
);

router.patch(
  "/:id/review",
  authenticate,
  authorize("ADMIN", "SAFETY_ADMIN"),
  nearMissController.reviewNearMiss
);
// FULL AUDIT LOG / TIMELINE
router.get('/:id/log', authenticate, nearMissController.getNearMissLog);

module.exports = router;