const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const Product = require('../models/Product');

// @desc    Create review
// @route   POST /api/reviews
// @access  Private
const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;

  if (!productId || !rating || !comment) {
    res.status(400);
    throw new Error('Please provide productId, rating and comment');
  }

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const existingReview = await Review.findOne({ user: req.user._id, product: productId });
  if (existingReview) {
    res.status(400);
    throw new Error('You have already reviewed this product');
  }

  const review = await Review.create({
    user: req.user._id,
    product: productId,
    name: req.user.name,
    rating: Number(rating),
    comment,
  });

  // Recalculate product rating
  const allReviews = await Review.find({ product: productId });
  const totalRating = allReviews.reduce((acc, r) => acc + r.rating, 0);
  product.rating = totalRating / allReviews.length;
  product.numReviews = allReviews.length;
  await product.save();

  res.status(201).json({ success: true, data: review });
});

// @desc    Get reviews for a product
// @route   GET /api/reviews/:productId
// @access  Public
const getProductReviews = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;

  const product = await Product.findById(req.params.productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const count = await Review.countDocuments({ product: req.params.productId });
  const reviews = await Review.find({ product: req.params.productId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(limit * (page - 1))
    .populate('user', 'name avatar');

  res.json({ success: true, count, page, pages: Math.ceil(count / limit), data: reviews });
});

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this review');
  }

  const productId = review.product;
  await review.deleteOne();

  // Recalculate product rating
  const product = await Product.findById(productId);
  if (product) {
    const allReviews = await Review.find({ product: productId });
    if (allReviews.length > 0) {
      const totalRating = allReviews.reduce((acc, r) => acc + r.rating, 0);
      product.rating = totalRating / allReviews.length;
      product.numReviews = allReviews.length;
    } else {
      product.rating = 0;
      product.numReviews = 0;
    }
    await product.save();
  }

  res.json({ success: true, message: 'Review deleted successfully' });
});

module.exports = { createReview, getProductReviews, deleteReview };
