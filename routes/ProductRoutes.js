const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// GET all products
router.get('/', async (req, res, next) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) query.name = { $regex: search, $options: 'i' };
    if (category) query.category = { $regex: category, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Product.countDocuments(query),
    ]);

    res.json({ success: true, count: products.length, total, page: Number(page), data: products });
  } catch (err) {
    next(err);
  }
});

// GET single product
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) { const e = new Error('Product not found'); e.statusCode = 404; return next(e); }
    res.json({ success: true, data: product });
  } catch (err) { next(err); }
});

// POST create product
router.post('/', async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) { next(err); }
});

// PUT update product
router.put('/:id', async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) { const e = new Error('Product not found'); e.statusCode = 404; return next(e); }
    res.json({ success: true, data: product });
  } catch (err) { next(err); }
});

// DELETE product
router.delete('/:id', async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) { const e = new Error('Product not found'); e.statusCode = 404; return next(e); }
    res.json({ success: true, message: 'Product deleted', data: {} });
  } catch (err) { next(err); }
});

// POST seed
router.post('/seed/run', async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ success: false, message: 'Seeding not allowed in production' });
    }
    await Product.deleteMany({});
    const samples = [
      { name: 'Wireless Headphones', price: 4999, quantity: 50, category: 'Electronics', description: 'Premium over-ear headphones.', imageUrl: 'https://placehold.co/400x300/1a1a2e/e0e0e0?text=Headphones' },
      { name: 'Mechanical Keyboard', price: 3499, quantity: 30, category: 'Electronics', description: 'TKL layout with RGB backlight.', imageUrl: 'https://placehold.co/400x300/16213e/e0e0e0?text=Keyboard' },
      { name: 'Leather Wallet', price: 899, quantity: 100, category: 'Accessories', description: 'Slim bifold wallet.', imageUrl: 'https://placehold.co/400x300/0f3460/e0e0e0?text=Wallet' },
    ];
    const products = await Product.insertMany(samples);
    res.status(201).json({ success: true, message: `${products.length} products seeded`, data: products });
  } catch (err) { next(err); }
});

module.exports = router;
