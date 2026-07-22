/**
 * Admin Dashboard API Routes
 */

const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../db');
const { requireAdmin } = require('../middleware/authMiddleware');

// GET /api/admin/dashboard - High level analytics overview
router.get('/dashboard', requireAdmin, (req, res) => {
  const db = readDB();

  const totalRevenue = db.orders.reduce((acc, o) => acc + (o.total || 0), 0);
  const totalOrders = db.orders.length;
  const totalProducts = db.products.length;
  const totalCustomers = db.users.filter(u => u.role === 'customer').length;

  const lowStockProducts = db.products.filter(p => p.stock < 20);

  // Revenue chart data (by month)
  const salesAnalytics = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    datasets: [
      { label: 'Revenue ($)', data: [12400, 15800, 14200, 19500, 24100, 28900, totalRevenue || 31200] },
      { label: 'Orders', data: [85, 110, 98, 145, 172, 210, totalOrders || 240] }
    ]
  };

  // Category distribution
  const categoryDistribution = db.categories.map(cat => {
    const count = db.products.filter(p => p.categoryId === cat.id).length;
    return { name: cat.name, count };
  });

  res.json({
    success: true,
    stats: {
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      totalOrders,
      totalProducts,
      totalCustomers,
      lowStockCount: lowStockProducts.length
    },
    salesAnalytics,
    categoryDistribution,
    recentOrders: db.orders.slice(0, 5),
    lowStockProducts
  });
});

// POST /api/admin/products - Add product
router.post('/products', requireAdmin, (req, res) => {
  const { name, brand, categoryId, categoryName, price, originalPrice, stock, description, images, colors, sizes } = req.body;

  if (!name || !price || !categoryId) {
    return res.status(400).json({ success: false, message: 'Name, price, and category are required.' });
  }

  const db = readDB();
  const newProd = {
    id: `prod_${Date.now()}`,
    sku: `AURA-NEW-${Math.floor(100 + Math.random() * 900)}`,
    name,
    brand: brand || 'Aura Sound',
    categoryId,
    categoryName: categoryName || 'Electronics',
    price: parseFloat(price),
    originalPrice: parseFloat(originalPrice || price),
    discountPercent: originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0,
    rating: 5.0,
    reviewCount: 0,
    stock: parseInt(stock || 50),
    isFeatured: true,
    isTrending: true,
    images: images && images.length ? images : ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'],
    colors: colors || ['Standard'],
    sizes: sizes || ['Standard'],
    description: description || 'Premium product from AuraMart.',
    specifications: { "Warranty": "1 Year Standard" }
  };

  db.products.unshift(newProd);
  writeDB(db);

  res.json({ success: true, message: 'Product created successfully!', product: newProd });
});

// PUT /api/admin/products/:id - Edit product
router.put('/products/:id', requireAdmin, (req, res) => {
  const db = readDB();
  const prodIndex = db.products.findIndex(p => p.id === req.params.id);

  if (prodIndex === -1) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  db.products[prodIndex] = { ...db.products[prodIndex], ...req.body };
  writeDB(db);

  res.json({ success: true, message: 'Product updated successfully!', product: db.products[prodIndex] });
});

// DELETE /api/admin/products/:id - Delete product
router.delete('/products/:id', requireAdmin, (req, res) => {
  const db = readDB();
  db.products = db.products.filter(p => p.id !== req.params.id);
  writeDB(db);
  res.json({ success: true, message: 'Product deleted successfully.' });
});

// PUT /api/admin/orders/:id/status - Update order status
router.put('/orders/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body;
  const db = readDB();
  const order = db.orders.find(o => o.id === req.params.id);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  order.status = status;
  const timelineItem = order.timeline.find(t => t.status.toLowerCase() === status.toLowerCase());
  if (timelineItem) {
    timelineItem.done = true;
    timelineItem.date = new Date().toLocaleString();
  }

  writeDB(db);
  res.json({ success: true, message: `Order status updated to ${status}!`, order });
});

module.exports = router;
