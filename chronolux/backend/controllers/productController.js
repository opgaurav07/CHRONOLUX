const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');
const Category = require('../models/Category');

// @desc    Get all products with filters, search, pagination
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const pageSize = parseInt(req.query.limit) || 12;
  const page = parseInt(req.query.page) || 1;

  const filter = {};

  // Category filter
  if (req.query.category) {
    filter.category = req.query.category;
  }

  // Brand filter
  if (req.query.brand) {
    filter.brand = { $in: req.query.brand.split(',') };
  }

  // Price range
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
  }

  // Boolean flags
  if (req.query.isFeatured === 'true') filter.isFeatured = true;
  if (req.query.isBestSeller === 'true') filter.isBestSeller = true;
  if (req.query.isNewArrival === 'true') filter.isNewArrival = true;

  // Text search
  if (req.query.search) {
    filter.$text = { $search: req.query.search };
  }

  // Sort
  let sortOption = { createdAt: -1 };
  if (req.query.sort === 'price_asc') sortOption = { price: 1 };
  else if (req.query.sort === 'price_desc') sortOption = { price: -1 };
  else if (req.query.sort === 'rating') sortOption = { rating: -1 };
  else if (req.query.sort === 'popular') sortOption = { sold: -1 };
  else if (req.query.sort === 'newest') sortOption = { createdAt: -1 };

  const count = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort(sortOption)
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.json({
    success: true,
    count,
    page,
    pages: Math.ceil(count / pageSize),
    data: products,
  });
});

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.json({ success: true, data: product });
});

// @desc    Get product by slug
// @route   GET /api/products/slug/:slug
// @access  Public
const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate('category', 'name slug');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.json({ success: true, data: product });
});

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const {
    name, description, price, discountPrice, images, category, brand,
    stock, specifications, isFeatured, isBestSeller, isNewArrival,
  } = req.body;

  if (!name || !description || !price || !category || !brand) {
    res.status(400);
    throw new Error('Please provide all required fields');
  }

  const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '') + '-' + Date.now();

  const product = await Product.create({
    name, slug, description, price, discountPrice, images: images || [],
    category, brand, stock: stock || 0, specifications: specifications || {},
    isFeatured: isFeatured || false, isBestSeller: isBestSeller || false,
    isNewArrival: isNewArrival || false,
  });

  const populatedProduct = await product.populate('category', 'name slug');
  res.status(201).json({ success: true, data: populatedProduct });
});

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const {
    name, description, price, discountPrice, images, category, brand,
    stock, specifications, isFeatured, isBestSeller, isNewArrival,
  } = req.body;

  if (name && name !== product.name) {
    product.slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '') + '-' + Date.now();
  }

  product.name = name || product.name;
  product.description = description || product.description;
  product.price = price !== undefined ? price : product.price;
  product.discountPrice = discountPrice !== undefined ? discountPrice : product.discountPrice;
  product.images = images || product.images;
  product.category = category || product.category;
  product.brand = brand || product.brand;
  product.stock = stock !== undefined ? stock : product.stock;
  product.specifications = specifications || product.specifications;
  product.isFeatured = isFeatured !== undefined ? isFeatured : product.isFeatured;
  product.isBestSeller = isBestSeller !== undefined ? isBestSeller : product.isBestSeller;
  product.isNewArrival = isNewArrival !== undefined ? isNewArrival : product.isNewArrival;

  const updatedProduct = await product.save();
  const populatedProduct = await updatedProduct.populate('category', 'name slug');
  res.json({ success: true, data: populatedProduct });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted successfully' });
});

// @desc    Get related products
// @route   GET /api/products/:id/related
// @access  Public
const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const relatedProducts = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
  })
    .populate('category', 'name slug')
    .limit(8);

  res.json({ success: true, data: relatedProducts });
});

module.exports = {
  getProducts, getProductById, getProductBySlug, createProduct,
  updateProduct, deleteProduct, getRelatedProducts,
};
