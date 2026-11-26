const express = require('express');
const router = express.Router();
const {
  createOrder, getMyOrders, getOrderById, cancelOrder,
  getAllOrders, updateOrderStatus,
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/auth');

// User routes
router.post('/', protect, createOrder);
router.get('/my', protect, getMyOrders);
router.get('/myorders', protect, getMyOrders);
router.get('/admin/all', protect, admin, getAllOrders);
router.get('/:id', protect, getOrderById);
router.put('/:id/cancel', protect, cancelOrder);
router.put('/:id/status', protect, admin, updateOrderStatus);

// Admin routes (alias)
router.get('/', protect, admin, getAllOrders);

module.exports = router;
