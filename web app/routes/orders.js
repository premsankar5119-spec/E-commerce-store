/**
 * Checkout, Orders & Coupon Validation Routes
 */

const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth');

/**
 * @route   POST /api/v1/orders
 * @desc    Place a new order
 */
router.post('/', verifyToken, async (req, res) => {
    const { items, subtotal, tax, shipping, discount, total, paymentMethod, shippingAddress } = req.body;

    if (!items || items.length === 0 || !shippingAddress || !total) {
        return res.status(400).json({ success: false, message: 'Invalid order request payload' });
    }

    try {
        // Start Order Number Generation
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const orderNumber = `ORD-${dateStr}-${randomNum}`;

        // Validate items stock first
        for (const item of items) {
            const product = await db.getQuery('SELECT name, stock FROM products WHERE id = ?', [item.id]);
            if (!product) {
                return res.status(404).json({ success: false, message: `Product ID ${item.id} not found` });
            }
            if (product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for '${product.name}'. Available: ${product.stock}, Requested: ${item.quantity}`
                });
            }
        }

        // Deduct inventory and record order
        const serializedAddress = JSON.stringify(shippingAddress);
        const paymentStatus = paymentMethod.toLowerCase() === 'cod' ? 'unpaid' : 'paid';

        const orderResult = await db.runQuery(`
            INSERT INTO orders (user_id, order_number, subtotal, tax, shipping, discount, total, payment_method, payment_status, shipping_address)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            req.user.id,
            orderNumber,
            parseFloat(subtotal),
            parseFloat(tax),
            parseFloat(shipping),
            parseFloat(discount || 0),
            parseFloat(total),
            paymentMethod,
            paymentStatus,
            serializedAddress
        ]);

        const orderId = orderResult.lastID;

        // Insert items and adjust stock
        for (const item of items) {
            await db.runQuery(`
                INSERT INTO order_items (order_id, product_id, price, quantity, color, size)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [orderId, item.id, parseFloat(item.price), parseInt(item.quantity), item.color || '', item.size || '']);

            await db.runQuery(`
                UPDATE products SET stock = stock - ? WHERE id = ?
            `, [parseInt(item.quantity), item.id]);
        }

        // Clear user cart if persisted
        await db.runQuery('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);

        res.status(201).json({
            success: true,
            message: 'Order placed successfully!',
            orderId,
            orderNumber
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error processing order placement' });
    }
});

/**
 * @route   GET /api/v1/orders
 * @desc    Get user order list
 */
router.get('/', verifyToken, async (req, res) => {
    try {
        const orders = await db.allQuery(
            'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
            [req.user.id]
        );
        res.json({ success: true, count: orders.length, orders });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error loading orders history' });
    }
});

/**
 * @route   GET /api/v1/orders/:id
 * @desc    Get single order details by ID
 */
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const order = await db.getQuery(
            'SELECT * FROM orders WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );
        
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        // Load items details
        const items = await db.allQuery(`
            SELECT oi.*, p.name, p.brand, p.images
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
        `, [order.id]);

        res.json({
            success: true,
            order: {
                ...order,
                shipping_address: JSON.parse(order.shipping_address),
                items
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error loading order details' });
    }
});

/**
 * @route   PUT /api/v1/orders/:id/cancel
 * @desc    Cancel order (updates status & restocks inventory)
 */
router.put('/:id/cancel', verifyToken, async (req, res) => {
    try {
        const order = await db.getQuery(
            'SELECT * FROM orders WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        if (order.status !== 'pending' && order.status !== 'processing') {
            return res.status(400).json({
                success: false,
                message: `Order cannot be cancelled because it is already: ${order.status}`
            });
        }

        // Update status
        await db.runQuery('UPDATE orders SET status = "cancelled" WHERE id = ?', [order.id]);

        // Restock products stock
        const items = await db.allQuery('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [order.id]);
        for (const item of items) {
            await db.runQuery(
                'UPDATE products SET stock = stock + ? WHERE id = ?',
                [item.quantity, item.product_id]
            );
        }

        res.json({ success: true, message: 'Order cancelled successfully and stock returned.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error cancelling order' });
    }
});

/**
 * @route   POST /api/v1/orders/coupon
 * @desc    Validate a promotional coupon code
 */
router.post('/coupon', async (req, res) => {
    const { code } = req.body;
    if (!code) {
        return res.status(400).json({ success: false, message: 'Coupon code required' });
    }

    try {
        const coupon = await db.getQuery('SELECT * FROM coupons WHERE code = ? AND is_active = 1', [code.toUpperCase()]);
        if (!coupon) {
            return res.status(400).json({ success: false, message: 'Invalid coupon code' });
        }

        // Validate expiration date
        const expDate = new Date(coupon.expiry_date);
        if (expDate < new Date()) {
            return res.status(400).json({ success: false, message: 'This coupon has expired' });
        }

        res.json({
            success: true,
            message: 'Coupon code applied!',
            code: coupon.code,
            discountPercent: coupon.discount_percent
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error applying coupon' });
    }
});

module.exports = router;
