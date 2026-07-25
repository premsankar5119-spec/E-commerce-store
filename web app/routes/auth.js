/**
 * Authentication & User Profile Routes
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { verifyToken, JWT_SECRET } = require('../middleware/auth');

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 */
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    try {
        // Check if user already exists
        const existingUser = await db.getQuery('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'User with this email already exists' });
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff`;

        // Insert new user
        const result = await db.runQuery(
            'INSERT INTO users (name, email, password, role, avatar) VALUES (?, ?, ?, ?, ?)',
            [name, email.toLowerCase(), hashedPassword, 'customer', defaultAvatar]
        );

        // Generate JWT Token
        const token = jwt.sign(
            { id: result.lastID, email: email.toLowerCase(), role: 'customer' },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: {
                id: result.lastID,
                name,
                email: email.toLowerCase(),
                role: 'customer',
                avatar: defaultAvatar
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error during registration' });
    }
});

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate user & get token
 */
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Please enter all fields' });
    }

    try {
        const user = await db.getQuery('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' });
        }

        // Generate token
        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatar: user.avatar,
                phone: user.phone
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error during login' });
    }
});

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current user profile details
 */
router.get('/me', verifyToken, async (req, res) => {
    try {
        const user = await db.getQuery('SELECT id, name, email, role, avatar, phone, created_at FROM users WHERE id = ?', [req.user.id]);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.json({ success: true, user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error fetching user profile' });
    }
});

/**
 * @route   PUT /api/v1/auth/profile
 * @desc    Update user profile info
 */
router.put('/profile', verifyToken, async (req, res) => {
    const { name, phone, avatar, password } = req.body;
    
    try {
        let updateQuery = 'UPDATE users SET name = ?, phone = ?, avatar = ?';
        let queryParams = [name, phone, avatar];

        if (password && password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            updateQuery += ', password = ?';
            queryParams.push(hashedPassword);
        }

        updateQuery += ' WHERE id = ?';
        queryParams.push(req.user.id);

        await db.runQuery(updateQuery, queryParams);

        const updatedUser = await db.getQuery('SELECT id, name, email, role, avatar, phone FROM users WHERE id = ?', [req.user.id]);
        
        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: updatedUser
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error updating profile' });
    }
});

/**
 * @route   GET /api/v1/auth/addresses
 * @desc    Get all addresses for a user
 */
router.get('/addresses', verifyToken, async (req, res) => {
    try {
        const addresses = await db.allQuery('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC', [req.user.id]);
        res.json({ success: true, addresses });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error loading addresses' });
    }
});

/**
 * @route   POST /api/v1/auth/addresses
 * @desc    Add a new address
 */
router.post('/addresses', verifyToken, async (req, res) => {
    const { title, address_line1, address_line2, city, state, zip, country, is_default } = req.body;

    if (!address_line1 || !city || !state || !zip || !country) {
        return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    try {
        // If this is set to default, unset others first
        if (is_default === 1) {
            await db.runQuery('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
        }

        const result = await db.runQuery(
            `INSERT INTO addresses (user_id, title, address_line1, address_line2, city, state, zip, country, is_default)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [req.user.id, title || 'Home', address_line1, address_line2 || '', city, state, zip, country, is_default || 0]
        );

        res.status(201).json({
            success: true,
            message: 'Address added successfully',
            addressId: result.lastID
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error adding address' });
    }
});

/**
 * @route   DELETE /api/v1/auth/addresses/:id
 * @desc    Delete an address
 */
router.delete('/addresses/:id', verifyToken, async (req, res) => {
    try {
        await db.runQuery('DELETE FROM addresses WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
        res.json({ success: true, message: 'Address deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error deleting address' });
    }
});

module.exports = router;
