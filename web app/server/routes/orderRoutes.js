/**
 * Order Processing & Invoice Generation Routes
 */

const express = require('express');
const router = express.Router();
const { readDB, writeDB } = require('../db');
const { authenticateToken } = require('../middleware/authMiddleware');

// GET /api/orders - Get user order history
router.get('/', authenticateToken, (req, res) => {
  const db = readDB();
  res.json({ success: true, orders: db.orders });
});

// GET /api/orders/:id - Single order details & timeline
router.get('/:id', authenticateToken, (req, res) => {
  const db = readDB();
  const order = db.orders.find(o => o.id === req.params.id);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  res.json({ success: true, order });
});

// POST /api/orders - Place a new order
router.post('/', authenticateToken, (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode, discountAmount = 0 } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Cart is empty.' });
  }

  const db = readDB();
  const orderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;

  let subtotal = 0;
  const orderItems = items.map(item => {
    subtotal += item.price * item.quantity;
    return {
      productId: item.productId,
      productName: item.name,
      price: item.price,
      quantity: item.quantity,
      color: item.color || 'Standard',
      size: item.size || 'Standard',
      image: item.image
    };
  });

  const tax = parseFloat((subtotal * 0.08).toFixed(2));
  const shipping = subtotal > 100 ? 0.00 : 15.00;
  const total = parseFloat((subtotal - discountAmount + tax + shipping).toFixed(2));

  const now = new Date();

  const newOrder = {
    id: orderId,
    userId: req.user ? req.user.id : 'usr_101',
    customerName: req.user ? req.user.name : (shippingAddress ? shippingAddress.fullName : 'Valued Customer'),
    customerEmail: req.user ? req.user.email : 'alex@example.com',
    date: now.toISOString(),
    status: 'Processing',
    timeline: [
      { status: 'Order Placed', date: now.toLocaleString(), done: true },
      { status: 'Processing', date: now.toLocaleString(), done: true },
      { status: 'Shipped', date: 'Expected within 24h', done: false },
      { status: 'Out for Delivery', date: 'Pending', done: false },
      { status: 'Delivered', date: 'Pending', done: false }
    ],
    items: orderItems,
    shippingAddress: shippingAddress || {
      fullName: 'Alex Morgan',
      addressLine: '742 Evergreen Terrace',
      city: 'Springfield',
      state: 'OR',
      zipCode: '97477',
      country: 'United States'
    },
    paymentMethod: paymentMethod || 'Credit Card',
    couponCode: couponCode || null,
    subtotal: parseFloat(subtotal.toFixed(2)),
    discount: parseFloat(discountAmount.toFixed(2)),
    tax,
    shipping,
    total
  };

  db.orders.unshift(newOrder);
  db.cart = []; // Empty cart after successful checkout

  // Add notification
  db.notifications.unshift({
    id: `notif_${Date.now()}`,
    userId: newOrder.userId,
    title: 'Order Confirmed!',
    message: `Your order #${orderId} of $${total.toFixed(2)} has been placed successfully.`,
    date: now.toISOString(),
    isRead: false
  });

  writeDB(db);

  res.json({
    success: true,
    message: 'Order placed successfully!',
    order: newOrder
  });
});

// GET /api/orders/:id/invoice - Render downloadable HTML Invoice
router.get('/:id/invoice', (req, res) => {
  const db = readDB();
  const order = db.orders.find(o => o.id === req.params.id) || db.orders[0];

  const invoiceHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Invoice #${order.id} - AuraMart</title>
      <style>
        body { font-family: 'Segoe UI', Roboto, sans-serif; background: #f8fafc; color: #1e293b; padding: 40px; }
        .invoice-box { max-width: 800px; margin: auto; padding: 30px; border: 1px solid #e2e8f0; background: #fff; border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #6366f1; padding-bottom: 20px; }
        .logo { font-size: 28px; font-weight: 800; color: #4f46e5; letter-spacing: -1px; }
        .invoice-title { font-size: 24px; font-weight: 700; color: #334155; }
        .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 30px 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid #e2e8f0; }
        th { background: #f1f5f9; font-weight: 600; }
        .total-row { font-weight: 700; font-size: 18px; color: #4f46e5; }
        .badge { background: #e0e7ff; color: #4338ca; padding: 4px 12px; border-radius: 9999px; font-size: 13px; font-weight: 600; }
        .print-btn { background: #4f46e5; color: #fff; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: 600; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="invoice-box">
        <div class="header">
          <div>
            <div class="logo">AuraMart</div>
            <p style="color: #64748b; margin: 4px 0 0 0;">Premium E-Commerce Experience</p>
          </div>
          <div style="text-align: right;">
            <div class="invoice-title">INVOICE</div>
            <div style="color: #64748b; margin-top: 4px;">#${order.id}</div>
            <div class="badge" style="margin-top: 6px; display: inline-block;">${order.status}</div>
          </div>
        </div>

        <div class="details-grid">
          <div>
            <strong>Billed To:</strong><br>
            ${order.customerName}<br>
            ${order.shippingAddress.addressLine}<br>
            ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}<br>
            ${order.shippingAddress.country}<br>
            Email: ${order.customerEmail}
          </div>
          <div style="text-align: right;">
            <strong>Order Date:</strong> ${new Date(order.date).toLocaleDateString()}<br>
            <strong>Payment Method:</strong> ${order.paymentMethod}<br>
            <strong>Status:</strong> ${order.status}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item Description</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th style="text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${order.items.map(item => `
              <tr>
                <td>${item.productName} (${item.color})</td>
                <td>${item.quantity}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td style="text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="width: 300px; margin-left: auto; margin-top: 20px;">
          <div style="display: flex; justify-content: space-between; padding: 6px 0;"><span>Subtotal:</span> <span>$${order.subtotal.toFixed(2)}</span></div>
          <div style="display: flex; justify-content: space-between; padding: 6px 0; color: #16a34a;"><span>Discount:</span> <span>-$${order.discount.toFixed(2)}</span></div>
          <div style="display: flex; justify-content: space-between; padding: 6px 0;"><span>Estimated Tax:</span> <span>$${order.tax.toFixed(2)}</span></div>
          <div style="display: flex; justify-content: space-between; padding: 6px 0;"><span>Shipping:</span> <span>$${order.shipping.toFixed(2)}</span></div>
          <hr style="border: none; border-top: 1px solid #e2e8f0;">
          <div style="display: flex; justify-content: space-between; padding: 10px 0;" class="total-row"><span>Total Paid:</span> <span>$${order.total.toFixed(2)}</span></div>
        </div>

        <button class="print-btn" onclick="window.print()">Print Invoice</button>
      </div>
    </body>
    </html>
  `;

  res.send(invoiceHtml);
});

module.exports = router;
