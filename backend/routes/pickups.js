
const express = require('express');
const router = express.Router();

const {
  getMyPickups,
  getAgentPickups,
  getAvailablePickups,
  acceptPickup,
  getPickupById,
  updateStatus,
  updateWeight,
  uploadVerificationImages,
} = require('../controllers/pickupController');

// IMPORTANT: auth is exported directly, not as { auth }
const auth = require('../middleware/auth');

const { isAgent } = require('../middleware/roleCheck');

// Customer routes
router.get('/my-pickups', auth, getMyPickups);

// Agent routes
router.get('/agent-pickups', auth, isAgent, getAgentPickups);

// Specific routes before /:id
router.get('/available', auth, isAgent, getAvailablePickups);
router.post('/:id/accept', auth, isAgent, acceptPickup);

// Common pickup routes
router.get('/:id', auth, getPickupById);
router.patch('/:id/status', auth, updateStatus);
router.patch('/:id/weight', auth, isAgent, updateWeight);
router.post('/:id/images', auth, isAgent, uploadVerificationImages);

module.exports = router;
