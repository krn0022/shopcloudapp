const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// @route  GET /api/products
// @desc   Get all products (with optional search & pagination)
router.get('/', async (req, res, next) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Product.countDocuments(query),
    ]);

    res.json({
      success: true,
      count: products.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: products,
    });
  } catch (err) {
    next(err);
  }
});

// @route  GET /api/products/:id
// @desc   Get single product
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      const err = new Error('Product not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// @route  POST /api/products
// @desc   Create a new product
router.post('/', async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// @route  PUT /api/products/:id
// @desc   Update a product
router.put('/:id', async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      const err = new Error('Product not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// @route  DELETE /api/products/:id
// @desc   Delete a product
router.delete('/:id', async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      const err = new Error('Product not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, message: 'Product deleted successfully', data: {} });
  } catch (err) {
    next(err);
  }
});

// @route  POST /api/products/seed
// @desc   Seed sample products (dev only)
router.post('/seed/run', async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ success: false, message: 'Seeding not allowed in production' });
    }
    await Product.deleteMany({});
    const sampleProducts = [
      { name: 'Wireless Noise-Cancelling Headphones', price: 4999, quantity: 50, category: 'Electronics', description: 'Premium over-ear headphones with 30hr battery life.', imageUrl: 'https://placehold.co/400x300/1a1a2e/e0e0e0?text=Headphones' },
      { name: 'Ergonomic Mechanical Keyboard', price: 3499, quantity: 30, category: 'Electronics', description: 'TKL layout with Cherry MX switches and RGB backlight.', imageUrl: 'https://placehold.co/400x300/16213e/e0e0e0?text=Keyboard' },
      { name: 'Minimalist Leather Wallet', price: 899, quantity: 100, category: 'Accessories', description: 'Slim bifold wallet, genuine full-grain leather.', imageUrl: 'https://placehold.co/400x300/0f3460/e0e0e0?text=Wallet' },
      { name: 'Stainless Steel Water Bottle', price: 649, quantity: 200, category: 'Lifestyle', description: '750ml double-wall vacuum insulated bottle.', imageUrl: 'https://placehold.co/400x300/533483/e0e0e0?text=Bottle' },
      { name: 'USB-C Hub 7-in-1', price: 1999, quantity: 75, category: 'Electronics', description: 'HDMI 4K, 3×USB-A, SD card, PD charging.', imageUrl: 'https://placehold.co/400x300/e94560/ffffff?text=USB+Hub' },
      { name: 'Bamboo Desk Organizer', price: 499, quantity: 60, category: 'Office', description: 'Sustainable bamboo with 5 compartments.', imageUrl: 'https://placehold.co/400x300/2d6a4f/ffffff?text=Organizer' },
    ];
    const products = await Product.insertMany(sampleProducts);
    res.status(201).json({ success: true, message: `${products.length} products seeded`, data: products });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
