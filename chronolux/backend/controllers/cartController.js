const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    'items.product',
    'name price discountPrice images stock'
  );

  if (!cart) {
    return res.json({ success: true, data: { items: [], totalPrice: 0 } });
  }

  const totalPrice = cart.items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  res.json({ success: true, data: { ...cart.toObject(), totalPrice } });
});

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const qty = parseInt(quantity) || 1;

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (product.stock < qty) {
    res.status(400);
    throw new Error(`Only ${product.stock} units available`);
  }

  const price = product.discountPrice > 0 ? product.discountPrice : product.price;

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = await Cart.create({
      user: req.user._id,
      items: [{ product: productId, quantity: qty, price }],
    });
  } else {
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      const newQty = existingItem.quantity + qty;
      if (newQty > product.stock) {
        res.status(400);
        throw new Error(`Only ${product.stock} units available`);
      }
      existingItem.quantity = newQty;
      existingItem.price = price;
    } else {
      cart.items.push({ product: productId, quantity: qty, price });
    }

    await cart.save();
  }

  const updatedCart = await Cart.findOne({ user: req.user._id }).populate(
    'items.product',
    'name price discountPrice images stock'
  );

  const totalPrice = updatedCart.items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  res.json({ success: true, data: { ...updatedCart.toObject(), totalPrice } });
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const qty = parseInt(quantity);

  if (!qty || qty < 1) {
    res.status(400);
    throw new Error('Quantity must be at least 1');
  }

  const product = await Product.findById(req.params.productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (qty > product.stock) {
    res.status(400);
    throw new Error(`Only ${product.stock} units available`);
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const item = cart.items.find(
    (i) => i.product.toString() === req.params.productId
  );

  if (!item) {
    res.status(404);
    throw new Error('Item not found in cart');
  }

  item.quantity = qty;
  await cart.save();

  const updatedCart = await Cart.findOne({ user: req.user._id }).populate(
    'items.product',
    'name price discountPrice images stock'
  );

  const totalPrice = updatedCart.items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  res.json({ success: true, data: { ...updatedCart.toObject(), totalPrice } });
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== req.params.productId
  );

  await cart.save();

  const updatedCart = await Cart.findOne({ user: req.user._id }).populate(
    'items.product',
    'name price discountPrice images stock'
  );

  const totalPrice = (updatedCart ? updatedCart.items : []).reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  res.json({
    success: true,
    data: updatedCart ? { ...updatedCart.toObject(), totalPrice } : { items: [], totalPrice: 0 },
  });
});

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (cart) {
    cart.items = [];
    await cart.save();
  }

  res.json({ success: true, message: 'Cart cleared', data: { items: [], totalPrice: 0 } });
});

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
