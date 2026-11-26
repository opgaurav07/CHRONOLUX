const express = require('express');
const router = express.Router();
const {
  getCart, addToCart, updateCartItem, removeCartItem, clearCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getCart);
router.post('/', protect, addToCart);
router.put('/:productId', protect, updateCartItem);
router.delete('/', protect, clearCart);
router.delete('/:productId', protect, removeCartItem);

module.exports = router;
