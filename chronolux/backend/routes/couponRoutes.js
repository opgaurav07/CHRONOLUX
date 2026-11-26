const express = require('express');
const router = express.Router();
const {
  applyCoupon, createCoupon, getCoupons, updateCoupon, deleteCoupon,
} = require('../controllers/couponController');
const { protect, admin } = require('../middleware/auth');

// User route
router.post('/apply', protect, applyCoupon);

// Admin routes
router.get('/admin/all', protect, admin, getCoupons);
router.get('/', protect, admin, getCoupons);
router.post('/', protect, admin, createCoupon);
router.put('/:id', protect, admin, updateCoupon);
router.delete('/:id', protect, admin, deleteCoupon);

module.exports = router;
