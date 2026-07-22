/**
 * Product Review Routes
 */

const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../db');
const { authenticateToken } = require('../middleware/authMiddleware');

// GET /api/reviews/:productId
router.get('/:productId', (req, res) => {
  const db = readDB();
  const reviews = db.reviews.filter(r => r.productId === req.params.productId);
  res.json({ success: true, reviews });
});

// POST /api/reviews - Submit new review
router.post('/', authenticateToken, (req, res) => {
  const { productId, rating, title, comment } = req.body;

  if (!productId || !rating || !comment) {
    return res.status(400).json({ success: false, message: 'Product ID, rating, and comment are required.' });
  }

  const db = readDB();
  const product = db.products.find(p => p.id === productId);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  const newReview = {
    id: `rev_${Date.now()}`,
    productId,
    userName: req.user ? req.user.name : 'Verified Buyer',
    userAvatar: req.user ? req.user.avatar : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    rating: parseInt(rating),
    date: new Date().toISOString().split('T')[0],
    title: title || 'Great product!',
    comment
  };

  db.reviews.unshift(newReview);

  // Recalculate average rating & review count for product
  const productReviews = db.reviews.filter(r => r.productId === productId);
  const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
  product.rating = parseFloat((sum / productReviews.length).toFixed(1));
  product.reviewCount = productReviews.length;

  writeDB(db);

  res.json({
    success: true,
    message: 'Thank you for your feedback! Review published.',
    review: newReview,
    updatedProductRating: product.rating
  });
});

module.exports = router;
