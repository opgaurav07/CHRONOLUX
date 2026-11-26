const asyncHandler = require('express-async-handler');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @desc    Create Razorpay order
// @route   POST /api/payments/razorpay/create-order
// @access  Private
const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { amount, currency, receipt } = req.body;

  if (!amount) {
    res.status(400);
    throw new Error('Amount is required');
  }

  const options = {
    amount: Math.round(amount * 100), // amount in paise
    currency: currency || 'INR',
    receipt: receipt || `receipt_${Date.now()}`,
  };

  try {
    const order = await razorpay.orders.create(options);
    res.json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        key: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (error) {
    res.status(500);
    throw new Error(`Razorpay error: ${error.message}`);
  }
});

// @desc    Verify Razorpay payment
// @route   POST /api/payments/razorpay/verify
// @access  Private
const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    res.status(400);
    throw new Error('Payment verification data is incomplete');
  }

  // Create expected signature
  const body = razorpay_order_id + '|' + razorpay_payment_id;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  const isValid = expectedSignature === razorpay_signature;

  if (!isValid) {
    res.status(400);
    throw new Error('Invalid payment signature. Payment verification failed.');
  }

  // Update order if orderId provided
  if (orderId) {
    const order = await Order.findById(orderId);
    if (order) {
      order.isPaid = true;
      order.paidAt = new Date();
      order.orderStatus = 'confirmed';
      order.paymentResult = {
        id: razorpay_payment_id,
        status: 'paid',
        updateTime: new Date().toISOString(),
        emailAddress: req.user.email,
      };
      await order.save();
    }
  }

  res.json({
    success: true,
    message: 'Payment verified successfully',
    data: {
      razorpay_order_id,
      razorpay_payment_id,
      verified: true,
    },
  });
});

module.exports = { createRazorpayOrder, verifyRazorpayPayment };
