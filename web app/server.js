/**
 * Premium E-Commerce Website Backend
 * Main Application Server Entry Point (Express.js)
 */

const express = require('express');
const path = require('path');
const cors = require('cors');
const db = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable Cross-Origin Resource Sharing
app.use(cors());

// Body parser middleware for handling JSON payloads and urlencoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend assets from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Log requests in development
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Import API Routers
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

// Mount API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/admin', adminRoutes);

// Fallback: For non-API routes, serve index.html (or let frontend handle it)
app.get('*', (req, res) => {
    if (!req.path.startsWith('/api/')) {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    } else {
        res.status(404).json({ success: false, message: 'API endpoint not found' });
    }
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Unhandled Server Error:', err);
    res.status(500).json({
        success: false,
        message: 'A server-side error occurred',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

// Initialize DB and start server
db.initDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`===================================================`);
            console.log(` E-Commerce server running on port: ${PORT}`);
            console.log(` Local URL: http://localhost:${PORT}`);
            console.log(` Mode: Live Database-Driven Backend (SQLite)`);
            console.log(`===================================================`);
        });
    })
    .catch(err => {
        console.error('Database initialization failed. Server cannot start.', err);
        process.exit(1);
    });
