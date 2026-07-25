/**
 * Product Catalog & Review Routes
 */

const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth');

/**
 * @route   GET /api/v1/products
 * @desc    Fetch products with filtering, search, and sorting
 */
router.get('/', async (req, res) => {
    const { category, brand, search, minPrice, maxPrice, rating, sortBy } = req.query;
    
    let query = 'SELECT * FROM products WHERE 1=1';
    let params = [];

    if (category) {
        query += ' AND category = ?';
        params.push(category);
    }

    if (brand) {
        query += ' AND brand = ?';
        params.push(brand);
    }

    if (search) {
        query += ' AND (name LIKE ? OR description LIKE ? OR brand LIKE ?)';
        const searchParam = `%${search}%`;
        params.push(searchParam, searchParam, searchParam);
    }

    if (minPrice) {
        query += ' AND (price * (1 - discount/100.0)) >= ?';
        params.push(parseFloat(minPrice));
    }

    if (maxPrice) {
        query += ' AND (price * (1 - discount/100.0)) <= ?';
        params.push(parseFloat(maxPrice));
    }

    if (rating) {
        query += ' AND rating >= ?';
        params.push(parseFloat(rating));
    }

    // Sorting logic
    if (sortBy === 'price-asc') {
        query += ' ORDER BY (price * (1 - discount/100.0)) ASC';
    } else if (sortBy === 'price-desc') {
        query += ' ORDER BY (price * (1 - discount/100.0)) DESC';
    } else if (sortBy === 'rating') {
        query += ' ORDER BY rating DESC';
    } else {
        query += ' ORDER BY created_at DESC'; // default: Newest
    }

    try {
        const products = await db.allQuery(query, params);
        res.json({ success: true, count: products.length, products });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error fetching products' });
    }
});

/**
 * @route   GET /api/v1/products/featured
 * @desc    Fetch featured products
 */
router.get('/featured', async (req, res) => {
    try {
        const products = await db.allQuery('SELECT * FROM products WHERE is_featured = 1 LIMIT 6');
        res.json({ success: true, products });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error fetching featured products' });
    }
});

/**
 * @route   GET /api/v1/products/categories
 * @desc    Get list of unique categories and brands
 */
router.get('/categories', async (req, res) => {
    try {
        const categories = await db.allQuery('SELECT DISTINCT category FROM products');
        const brands = await db.allQuery('SELECT DISTINCT brand FROM products');
        res.json({
            success: true,
            categories: categories.map(c => c.category),
            brands: brands.map(b => b.brand)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error fetching categories' });
    }
});

/**
 * @route   GET /api/v1/products/search/suggest
 * @desc    Get autocomplete search suggestions
 */
router.get('/search/suggest', async (req, res) => {
    const { q } = req.query;
    if (!q || q.trim() === '') {
        return res.json({ success: true, suggestions: [] });
    }

    try {
        const suggestions = await db.allQuery(
            'SELECT name, category FROM products WHERE name LIKE ? OR brand LIKE ? LIMIT 5',
            [`%${q}%`, `%${q}%`]
        );
        res.json({ success: true, suggestions });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error fetching suggestions' });
    }
});

/**
 * @route   GET /api/v1/products/:id
 * @desc    Get single product by ID (including specs & reviews)
 */
router.get('/:id', async (req, res) => {
    try {
        const product = await db.getQuery('SELECT * FROM products WHERE id = ?', [req.params.id]);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // Get reviews for product
        const reviews = await db.allQuery('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC', [req.params.id]);

        res.json({
            success: true,
            product: {
                ...product,
                specs: JSON.parse(product.specs),
                reviews
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error fetching product details' });
    }
});

/**
 * @route   GET /api/v1/products/:id/related
 * @desc    Get related products (same category, excluding current)
 */
router.get('/:id/related', async (req, res) => {
    try {
        const product = await db.getQuery('SELECT category FROM products WHERE id = ?', [req.params.id]);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const related = await db.allQuery(
            'SELECT * FROM products WHERE category = ? AND id != ? LIMIT 4',
            [product.category, req.params.id]
        );
        res.json({ success: true, products: related });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error fetching related products' });
    }
});

/**
 * @route   POST /api/v1/products/:id/reviews
 * @desc    Add review to product
 */
router.post('/:id/reviews', verifyToken, async (req, res) => {
    const { rating, comment } = req.body;
    const productId = req.params.id;

    if (!rating || !comment) {
        return res.status(400).json({ success: false, message: 'Please provide rating and comment' });
    }

    try {
        const product = await db.getQuery('SELECT * FROM products WHERE id = ?', [productId]);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // Get user name
        const user = await db.getQuery('SELECT name FROM users WHERE id = ?', [req.user.id]);

        // Insert review
        await db.runQuery(
            'INSERT INTO reviews (product_id, user_id, user_name, rating, comment) VALUES (?, ?, ?, ?, ?)',
            [productId, req.user.id, user.name, parseInt(rating), comment]
        );

        // Recalculate average rating & reviews count
        const stats = await db.getQuery(
            'SELECT AVG(rating) as avgRating, COUNT(id) as count FROM reviews WHERE product_id = ?',
            [productId]
        );

        const newRating = parseFloat(stats.avgRating.toFixed(1));
        const newCount = stats.count;

        await db.runQuery(
            'UPDATE products SET rating = ?, reviews_count = ? WHERE id = ?',
            [newRating, newCount, productId]
        );

        res.status(201).json({
            success: true,
            message: 'Review added successfully',
            rating: newRating,
            reviewsCount: newCount
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error adding review' });
    }
});

module.exports = router;
