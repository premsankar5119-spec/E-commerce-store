/**
 * Wishlist Routes
 */

const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../db');
const { authenticateToken } = require('../middleware/authMiddleware');

// GET /api/wishlist
router.get('/', authenticateToken, (req, res) => {
  const db = readDB();
  res.json({ success: true, wishlist: db.wishlist });
});

// POST /api/wishlist/toggle - Add or remove product from wishlist
router.post('/toggle', authenticateToken, (req, res) => {
  const { productId } = req.body;
  const db = readDB();

  const product = db.products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  const existingIndex = db.wishlist.findIndex(item => item.productId === productId);
  let isAdded = false;

  if (existingIndex !== -1) {
    db.wishlist.splice(existingIndex, 1);
  } else {
    db.wishlist.push({
      id: `wl_${Date.now()}`,
      productId: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.images[0],
      rating: product.rating,
      stock: product.stock
    });
    isAdded = true;
  }

  writeDB(db);
  res.json({
    success: true,
    isAdded,
    message: isAdded ? `Added ${product.name} to wishlist!` : `Removed ${product.name} from wishlist.`,
    wishlist: db.wishlist
  });
});

module.exports = router;
