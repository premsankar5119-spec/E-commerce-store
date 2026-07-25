/**
 * Administrator Dashboard, Analytics, & Product CRUD Routes
 */

const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyAdmin } = require('../middleware/auth');

// Apply verifyAdmin middleware to all admin endpoints
router.use(verifyAdmin);

/**
 * @route   GET /api/v1/admin/stats
 * @desc    Fetch overview metrics and charts data
 */
router.get('/stats', async (req, res) => {
    try {
        // 1. Basic Stats
        const revenueResult = await db.getQuery('SELECT SUM(total) as revenue FROM orders WHERE status != "cancelled"');
        const totalRevenue = revenueResult.revenue || 0;

        const orderCountResult = await db.getQuery('SELECT COUNT(id) as count FROM orders');
        const totalOrders = orderCountResult.count || 0;

        const userCountResult = await db.getQuery('SELECT COUNT(id) as count FROM users WHERE role = "customer"');
        const totalUsers = userCountResult.count || 0;

        const productCountResult = await db.getQuery('SELECT COUNT(id) as count FROM products');
        const totalProducts = productCountResult.count || 0;

        // 2. Low Stock Products
        const lowStock = await db.allQuery('SELECT id, name, stock, price FROM products WHERE stock < 15 ORDER BY stock ASC LIMIT 5');

        // 3. Category Sales Distribution (Chart data)
        const categorySales = await db.allQuery(`
            SELECT p.category, SUM(oi.quantity) as salesCount, SUM(oi.price * oi.quantity) as revenue
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            JOIN orders o ON oi.order_id = o.id
            WHERE o.status != "cancelled"
            GROUP BY p.category
        `);

        // 4. Recent Transactions
        const recentOrders = await db.allQuery(`
            SELECT o.id, o.order_number, o.total, o.status, o.created_at, u.name as customer_name
            FROM orders o
            JOIN users u ON o.user_id = u.id
            ORDER BY o.created_at DESC
            LIMIT 5
        `);

        // 5. Monthly Sales Trends (Mock data matched with database values)
        const salesTrends = [
            { month: 'Jan', sales: totalRevenue * 0.08 },
            { month: 'Feb', sales: totalRevenue * 0.12 },
            { month: 'Mar', sales: totalRevenue * 0.10 },
            { month: 'Apr', sales: totalRevenue * 0.15 },
            { month: 'May', sales: totalRevenue * 0.18 },
            { month: 'Jun', sales: totalRevenue * 0.15 },
            { month: 'Jul', sales: totalRevenue * 0.22 }
        ];

        res.json({
            success: true,
            summary: {
                totalRevenue: parseFloat(totalRevenue.toFixed(2)),
                totalOrders,
                totalUsers,
                totalProducts
            },
            lowStock,
            categorySales,
            recentOrders,
            salesTrends
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error loading analytics stats' });
    }
});

/**
 * @route   GET /api/v1/admin/products
 * @desc    Fetch all products with stock quantity for admin table
 */
router.get('/products', async (req, res) => {
    try {
        const products = await db.allQuery('SELECT * FROM products ORDER BY id DESC');
        res.json({ success: true, count: products.length, products });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error loading admin products' });
    }
});

/**
 * @route   POST /api/v1/admin/products
 * @desc    Create a new product (CRUD)
 */
router.post('/products', async (req, res) => {
    const { name, sku, brand, category, description, specs, price, discount, stock, images, is_featured } = req.body;

    if (!name || !sku || !brand || !category || !description || !price || !images) {
        return res.status(400).json({ success: false, message: 'Please fill in all mandatory fields' });
    }

    try {
        const existingProduct = await db.getQuery('SELECT id FROM products WHERE sku = ?', [sku.toUpperCase()]);
        if (existingProduct) {
            return res.status(400).json({ success: false, message: 'Product SKU already exists' });
        }

        // Format specs object to JSON string if it is an object
        const specsString = typeof specs === 'object' ? JSON.stringify(specs) : specs;

        const result = await db.runQuery(`
            INSERT INTO products (name, sku, brand, category, description, specs, price, discount, stock, images, is_featured)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            name,
            sku.toUpperCase(),
            brand,
            category,
            description,
            specsString || '{}',
            parseFloat(price),
            parseFloat(discount || 0),
            parseInt(stock || 0),
            images,
            parseInt(is_featured || 0)
        ]);

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            productId: result.lastID
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error creating product' });
    }
});

/**
 * @route   PUT /api/v1/admin/products/:id
 * @desc    Update an existing product (CRUD)
 */
router.put('/products/:id', async (req, res) => {
    const { name, sku, brand, category, description, specs, price, discount, stock, images, is_featured } = req.body;
    const productId = req.params.id;

    try {
        const product = await db.getQuery('SELECT id FROM products WHERE id = ?', [productId]);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const specsString = typeof specs === 'object' ? JSON.stringify(specs) : specs;

        await db.runQuery(`
            UPDATE products 
            SET name = ?, sku = ?, brand = ?, category = ?, description = ?, specs = ?, price = ?, discount = ?, stock = ?, images = ?, is_featured = ?
            WHERE id = ?
        `, [
            name,
            sku.toUpperCase(),
            brand,
            category,
            description,
            specsString,
            parseFloat(price),
            parseFloat(discount || 0),
            parseInt(stock || 0),
            images,
            parseInt(is_featured || 0),
            productId
        ]);

        res.json({ success: true, message: 'Product updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error updating product' });
    }
});

/**
 * @route   DELETE /api/v1/admin/products/:id
 * @desc    Delete a product (CRUD)
 */
router.delete('/products/:id', async (req, res) => {
    try {
        await db.runQuery('DELETE FROM products WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error deleting product' });
    }
});

/**
 * @route   GET /api/v1/admin/orders
 * @desc    Get all orders for administration tracking
 */
router.get('/orders', async (req, res) => {
    try {
        const orders = await db.allQuery(`
            SELECT o.*, u.name as customer_name, u.email as customer_email
            FROM orders o
            JOIN users u ON o.user_id = u.id
            ORDER BY o.created_at DESC
        `);
        res.json({ success: true, count: orders.length, orders });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error loading admin orders list' });
    }
});

/**
 * @route   PUT /api/v1/admin/orders/:id/status
 * @desc    Update shipping status of an order
 */
router.put('/orders/:id/status', async (req, res) => {
    const { status } = req.body;
    if (!status) {
        return res.status(400).json({ success: false, message: 'Order status is required' });
    }

    try {
        await db.runQuery('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ success: true, message: `Order status updated to '${status}'` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error updating order status' });
    }
});

/**
 * @route   GET /api/v1/admin/users
 * @desc    Get list of customer accounts
 */
router.get('/users', async (req, res) => {
    try {
        const customers = await db.allQuery('SELECT id, name, email, avatar, phone, created_at FROM users WHERE role = "customer"');
        res.json({ success: true, count: customers.length, customers });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error loading customers' });
    }
});

/**
 * @route   DELETE /api/v1/admin/reviews/:id
 * @desc    Moderate/Delete an inappropriate review
 */
router.delete('/reviews/:id', async (req, res) => {
    try {
        await db.runQuery('DELETE FROM reviews WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Review deleted (moderated) successfully.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error moderating review' });
    }
});

module.exports = router;
