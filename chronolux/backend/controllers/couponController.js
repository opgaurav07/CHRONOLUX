const asyncHandler = require('express-async-handler');
const Coupon = require('../models/Coupon');

// @desc    Apply coupon
// @route   POST /api/coupons/apply
// @access  Private
const applyCoupon = asyncHandler(async (req, res) => {
  const { code, orderTotal } = req.body;

  if (!code) {
    res.status(400);
    throw new Error('Coupon code is required');
  }

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });

  if (!coupon) {
    res.status(404);
    throw new Error('Invalid coupon code');
  }

  if (!coupon.isActive) {
    res.status(400);
    throw new Error('This coupon is no longer active');
  }

  if (new Date() > coupon.expiryDate) {
    res.status(400);
    throw new Error('This coupon has expired');
  }

  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    res.status(400);
    throw new Error('This coupon has reached its usage limit');
  }

  if (orderTotal < coupon.minOrderValue) {
    res.status(400);
    throw new Error(`Minimum order value of ₹${coupon.minOrderValue} required for this coupon`);
  }

  let discountAmount = 0;

  if (coupon.discountType === 'percentage') {
    discountAmount = (orderTotal * coupon.discountValue) / 100;
    if (coupon.maxDiscount !== null) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    }
  } else {
    discountAmount = coupon.discountValue;
  }

  discountAmount = Math.min(discountAmount, orderTotal);

  res.json({
    success: true,
    data: {
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount: Math.round(discountAmount),
      finalTotal: Math.round(orderTotal - discountAmount),
    },
  });
});

// @desc    Create coupon (Admin)
// @route   POST /api/coupons
// @access  Private/Admin
const createCoupon = asyncHandler(async (req, res) => {
  const {
    code, discountType, discountValue, minOrderValue,
    maxDiscount, usageLimit, expiryDate, isActive,
  } = req.body;

  if (!code || !discountType || !discountValue || !expiryDate) {
    res.status(400);
    throw new Error('Please provide code, discountType, discountValue and expiryDate');
  }

  const coupon = await Coupon.create({
    code: code.toUpperCase(),
    discountType,
    discountValue,
    minOrderValue: minOrderValue || 0,
    maxDiscount: maxDiscount || null,
    usageLimit: usageLimit || null,
    expiryDate,
    isActive: isActive !== undefined ? isActive : true,
  });

  res.status(201).json({ success: true, data: coupon });
});

// @desc    Get all coupons (Admin)
// @route   GET /api/coupons
// @access  Private/Admin
const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, count: coupons.length, data: coupons });
});

// @desc    Update coupon (Admin)
// @route   PUT /api/coupons/:id
// @access  Private/Admin
const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);

  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }

  const {
    code, discountType, discountValue, minOrderValue,
    maxDiscount, usageLimit, expiryDate, isActive,
  } = req.body;

  coupon.code = code ? code.toUpperCase() : coupon.code;
  coupon.discountType = discountType || coupon.discountType;
  coupon.discountValue = discountValue !== undefined ? discountValue : coupon.discountValue;
  coupon.minOrderValue = minOrderValue !== undefined ? minOrderValue : coupon.minOrderValue;
  coupon.maxDiscount = maxDiscount !== undefined ? maxDiscount : coupon.maxDiscount;
  coupon.usageLimit = usageLimit !== undefined ? usageLimit : coupon.usageLimit;
  coupon.expiryDate = expiryDate || coupon.expiryDate;
  coupon.isActive = isActive !== undefined ? isActive : coupon.isActive;

  const updatedCoupon = await coupon.save();
  res.json({ success: true, data: updatedCoupon });
});

// @desc    Delete coupon (Admin)
// @route   DELETE /api/coupons/:id
// @access  Private/Admin
const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);

  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }

  await coupon.deleteOne();
  res.json({ success: true, message: 'Coupon deleted successfully' });
});

module.exports = { applyCoupon, createCoupon, getCoupons, updateCoupon, deleteCoupon };
