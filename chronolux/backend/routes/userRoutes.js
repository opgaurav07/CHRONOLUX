const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const { getProfile, updateProfile } = require('../controllers/authController');

// User profile routes (alias for /auth/profile)
router.get('/me', protect, getProfile);
router.put('/me', protect, updateProfile);

module.exports = router;
