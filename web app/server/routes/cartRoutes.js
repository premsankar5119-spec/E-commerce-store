/**
 * Cart Routes for auraMart Shopping Cart operations
 */

const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../db');
const { authenticateToken } = require('../middleware/authMiddleware');

// GET /api/cart - Get user cart
router.get('/', authenticateToken, (req, res) => {
  const db = readDB();
  res.json({ success: true, cart: db.cart });
});

// POST /api/cart/add - Add item to cart
router.post('/add', authenticateToken, (req, res) => {
  const { productId, quantity = 1, color, size } = req.body;
  const db = readDB();

  const product = db.products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  const existingIndex = db.cart.findIndex(
    item => item.productId === productId && item.color === (color || product.colors[0]) && item.size === (size || product.sizes[0])
  );

  if (existingIndex !== -1) {
    db.cart[existingIndex].quantity += quantity;
  } else {
    db.cart.push({
      id: `cart_${Date.now()}`,
      productId: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.images[0],
      color: color || product.colors[0] || 'Default',
      size: size || product.sizes[0] || 'Standard',
      quantity,
      stock: product.stock
    });
  }

  writeDB(db);
  res.json({ success: true, message: `${product.name} added to cart!`, cart: db.cart });
});

// PUT /api/cart/update - Update item quantity
router.put('/update', authenticateToken, (req, res) => {
  const { cartItemId, quantity } = req.body;
  const db = readDB();

  const itemIndex = db.cart.findIndex(i => i.id === cartItemId);
  if (itemIndex !== -1) {
    if (quantity <= 0) {
      db.cart.splice(itemIndex, 1);
    } else {
      db.cart[itemIndex].quantity = quantity;
    }
    writeDB(db);
    return res.json({ success: true, cart: db.cart });
  }

  res.status(404).json({ success: false, message: 'Cart item not found.' });
});

// DELETE /api/cart/remove/:id - Remove single cart item
router.delete('/remove/:id', authenticateToken, (req, res) => {
  const db = readDB();
  db.cart = db.cart.filter(i => i.id !== req.params.id);
  writeDB(db);
  res.json({ success: true, message: 'Item removed from cart.', cart: db.cart });
});

// POST /api/cart/apply-coupon
router.post('/apply-coupon', (req, res) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ success: false, message: 'Please enter a coupon code.' });
  }

  const db = readDB();
  const coupon = db.coupons.find(c => c.code.toUpperCase() === code.toUpperCase());

  if (!coupon) {
    return res.status(404).json({ success: false, message: 'Invalid coupon code.' });
  }

  res.json({
    success: true,
    message: `Coupon '${coupon.code}' applied successfully! (${coupon.discountPercent}% discount)`,
    coupon
  });
});

// DELETE /api/cart/clear - Clear cart
router.delete('/clear', authenticateToken, (req, res) => {
  const db = readDB();
  db.cart = [];
  writeDB(db);
  res.json({ success: true, message: 'Cart cleared.', cart: [] });
});

module.exports = router;
