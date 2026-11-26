const asyncHandler = require('express-async-handler');
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
    'products',
    'name price discountPrice images rating brand stock'
  );

  if (!wishlist) {
    return res.json({ success: true, data: { products: [] } });
  }

  res.json({ success: true, data: wishlist });
});

// @desc    Add product to wishlist
// @route   POST /api/wishlist
// @access  Private
const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  let wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: req.user._id,
      products: [productId],
    });
  } else {
    if (wishlist.products.includes(productId)) {
      res.status(400);
      throw new Error('Product already in wishlist');
    }
    wishlist.products.push(productId);
    await wishlist.save();
  }

  const updatedWishlist = await Wishlist.findOne({ user: req.user._id }).populate(
    'products',
    'name price discountPrice images rating brand stock'
  );

  res.json({ success: true, data: updatedWishlist });
});

// @desc    Remove product from wishlist
// @route   DELETE /api/wishlist/:productId
// @access  Private
const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    res.status(404);
    throw new Error('Wishlist not found');
  }

  wishlist.products = wishlist.products.filter(
    (p) => p.toString() !== req.params.productId
  );

  await wishlist.save();

  const updatedWishlist = await Wishlist.findOne({ user: req.user._id }).populate(
    'products',
    'name price discountPrice images rating brand stock'
  );

  res.json({ success: true, data: updatedWishlist });
});

// @desc    Toggle product in wishlist
// @route   POST /api/wishlist/toggle
// @access  Private
const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  let wishlist = await Wishlist.findOne({ user: req.user._id });

  let added = false;

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [productId] });
    added = true;
  } else {
    const idx = wishlist.products.findIndex((p) => p.toString() === productId);
    if (idx > -1) {
      wishlist.products.splice(idx, 1);
      added = false;
    } else {
      wishlist.products.push(productId);
      added = true;
    }
    await wishlist.save();
  }

  const updatedWishlist = await Wishlist.findOne({ user: req.user._id }).populate(
    'products',
    'name price discountPrice images rating brand stock'
  );

  res.json({ success: true, added, data: updatedWishlist });
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist, toggleWishlist };
