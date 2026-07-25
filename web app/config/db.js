/**
 * SQLite Database Configuration & Initial Seeding
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, '../ecommerce.db');

// Establish Database Connection
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to SQLite Database:', err.message);
    } else {
        console.log('Connected to the SQLite database: ecommerce.db');
    }
});

// Helper functions for running sqlite3 queries as Promises
const runQuery = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve(this);
        });
    });
};

const getQuery = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
};

const allQuery = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

/**
 * Initialize Database Tables and Seeds
 */
async function initDB() {
    try {
        // 1. Create Users Table
        await runQuery(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT DEFAULT 'customer',
                avatar TEXT,
                phone TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 2. Create Products Table
        await runQuery(`
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                sku TEXT UNIQUE NOT NULL,
                brand TEXT NOT NULL,
                category TEXT NOT NULL,
                description TEXT NOT NULL,
                specs TEXT NOT NULL, -- JSON string
                price REAL NOT NULL,
                discount REAL DEFAULT 0, -- percentage (e.g. 10 for 10% off)
                rating REAL DEFAULT 0,
                reviews_count INTEGER DEFAULT 0,
                stock INTEGER DEFAULT 0,
                images TEXT NOT NULL, -- Comma-separated Unsplash URLs
                is_featured INTEGER DEFAULT 0, -- 0 or 1
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // 3. Create Reviews Table
        await runQuery(`
            CREATE TABLE IF NOT EXISTS reviews (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER NOT NULL,
                user_id INTEGER NOT NULL,
                user_name TEXT NOT NULL,
                rating INTEGER NOT NULL,
                comment TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
        `);

        // 4. Create Orders Table
        await runQuery(`
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                order_number TEXT UNIQUE NOT NULL,
                subtotal REAL NOT NULL,
                tax REAL NOT NULL,
                shipping REAL NOT NULL,
                discount REAL DEFAULT 0,
                total REAL NOT NULL,
                status TEXT DEFAULT 'pending', -- pending, processing, shipped, delivered, cancelled
                payment_method TEXT NOT NULL, -- PayPal, Stripe, Cod, etc.
                payment_status TEXT DEFAULT 'unpaid', -- unpaid, paid, refunded
                shipping_address TEXT NOT NULL, -- JSON string
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
        `);

        // 5. Create Order Items Table
        await runQuery(`
            CREATE TABLE IF NOT EXISTS order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER NOT NULL,
                product_id INTEGER NOT NULL,
                price REAL NOT NULL,
                quantity INTEGER NOT NULL,
                color TEXT,
                size TEXT,
                FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
                FOREIGN KEY (product_id) REFERENCES products (id)
            )
        `);

        // 6. Create Coupons Table
        await runQuery(`
            CREATE TABLE IF NOT EXISTS coupons (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT UNIQUE NOT NULL,
                discount_percent REAL NOT NULL,
                is_active INTEGER DEFAULT 1,
                expiry_date TEXT NOT NULL
            )
        `);

        // 7. Create Addresses Table
        await runQuery(`
            CREATE TABLE IF NOT EXISTS addresses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT DEFAULT 'Home',
                address_line1 TEXT NOT NULL,
                address_line2 TEXT,
                city TEXT NOT NULL,
                state TEXT NOT NULL,
                zip TEXT NOT NULL,
                country TEXT NOT NULL,
                is_default INTEGER DEFAULT 0,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
        `);

        // 8. Create Wishlists Table (junction table)
        await runQuery(`
            CREATE TABLE IF NOT EXISTS wishlists (
                user_id INTEGER NOT NULL,
                product_id INTEGER NOT NULL,
                PRIMARY KEY (user_id, product_id),
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
                FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
            )
        `);

        // 9. Create Cart Items Table (persisted cart)
        await runQuery(`
            CREATE TABLE IF NOT EXISTS cart_items (
                user_id INTEGER NOT NULL,
                product_id INTEGER NOT NULL,
                quantity INTEGER NOT NULL,
                color TEXT,
                size TEXT,
                PRIMARY KEY (user_id, product_id, color, size),
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
                FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
            )
        `);

        // Seeding Data
        await seedUsers();
        await seedProducts();
        await seedCoupons();

        console.log('Database tables verified and seeded successfully.');
    } catch (err) {
        console.error('Error during database initialization:', err);
        throw err;
    }
}

/**
 * Seed Admin & Test Customer accounts
 */
async function seedUsers() {
    const userCount = await getQuery('SELECT count(*) as count FROM users');
    if (userCount.count === 0) {
        const adminPassHash = await bcrypt.hash('admin123', 10);
        const customerPassHash = await bcrypt.hash('user123', 10);

        // Insert Admin
        await runQuery(`
            INSERT INTO users (name, email, password, role, avatar, phone)
            VALUES (?, ?, ?, ?, ?, ?)
        `, ['Administrator', 'admin@store.com', adminPassHash, 'admin', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', '+1 (555) 019-2834']);

        // Insert Customer
        await runQuery(`
            INSERT INTO users (name, email, password, role, avatar, phone)
            VALUES (?, ?, ?, ?, ?, ?)
        `, ['John Doe', 'john@gmail.com', customerPassHash, 'customer', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', '+1 (555) 012-3456']);

        console.log('Database: User accounts seeded (admin@store.com / user123, john@gmail.com / user123).');
    }
}

/**
 * Seed Premium Products list
 */
async function seedProducts() {
    const prodCount = await getQuery('SELECT count(*) as count FROM products');
    if (prodCount.count === 0) {
        const items = [
            {
                name: 'iPhone 15 Pro Max',
                sku: 'ELEC-APL-IP15P',
                brand: 'Apple',
                category: 'Electronics',
                description: 'Experience titanium durability, standard-setting mobile performance, A17 Pro Chip, and an customizable Action button. The ultimate pro camera system with a 5x Telephoto lens captures the finest details.',
                specs: JSON.stringify({
                    "Display": "6.7-inch Super Retina XDR OLED",
                    "Processor": "A17 Pro Chip with 6-core GPU",
                    "Camera": "48MP Main + 12MP Ultra Wide + 12MP Telephoto",
                    "Battery": "Up to 29 hours video playback",
                    "Weight": "221g",
                    "Colors": "Natural Titanium, Blue Titanium, White, Black"
                }),
                price: 1199.99,
                discount: 10,
                rating: 4.8,
                reviews_count: 142,
                stock: 25,
                images: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800,https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800',
                is_featured: 1
            },
            {
                name: 'Sony WH-1000XM5 Wireless Headphones',
                sku: 'ELEC-SNY-XM5',
                brand: 'Sony',
                category: 'Electronics',
                description: 'Industry-leading noise cancellation, exceptional sound quality, and crystal clear hands-free calling. Features standard smart technologies like Speak-to-Chat and multipoint connection for seamless audio routing.',
                specs: JSON.stringify({
                    "Battery Life": "Up to 30 hours (ANC ON)",
                    "Charging": "USB-C Quick Charge (3 min for 3 hours)",
                    "Drivers": "30mm specially designed unit",
                    "Bluetooth": "Version 5.2 (LDAC, AAC, SBC)",
                    "Weight": "250g",
                    "Features": "Active Noise Cancellation, Ambient Sound Control"
                }),
                price: 398.00,
                discount: 15,
                rating: 4.7,
                reviews_count: 98,
                stock: 42,
                images: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800,https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800',
                is_featured: 1
            },
            {
                name: 'Nike Air Max 270',
                sku: 'FOOT-NKE-AM270',
                brand: 'Nike',
                category: 'Footwear',
                description: 'Nikes first lifestyle Air Max shoe delivers style, comfort and big attitude. Inspired by Air Max icons, it showcases Nikes greatest innovation with its large window and fresh array of colors.',
                specs: JSON.stringify({
                    "Material": "Knit mesh upper & synthetic overlays",
                    "Sole": "Dual-density foam & Max Air unit",
                    "Closure": "Lace-up structure",
                    "Sizes": "8, 9, 10, 11, 12",
                    "Colors": "Triple Black, White-Dusty Cactus, Red-Black"
                }),
                price: 160.00,
                discount: 0,
                rating: 4.5,
                reviews_count: 67,
                stock: 55,
                images: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800,https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800',
                is_featured: 1
            },
            {
                name: 'MacBook Pro 14" M3',
                sku: 'ELEC-APL-MBP14',
                brand: 'Apple',
                category: 'Electronics',
                description: 'The ultimate portable powerhouse laptop. Powered by the groundbreaking M3 chip, featuring stunning Liquid Retina XDR display, up to 22 hours of battery life, and complete ports connectivity.',
                specs: JSON.stringify({
                    "Processor": "Apple M3 Chip (8-core CPU, 10-core GPU)",
                    "Memory": "16GB Unified RAM",
                    "Storage": "512GB SSD",
                    "Display": "14.2-inch Liquid Retina XDR (120Hz Liquid)",
                    "Ports": "HDMI, SDXC, MagSafe 3, 2x Thunderbolt 4"
                }),
                price: 1599.99,
                discount: 5,
                rating: 4.9,
                reviews_count: 84,
                stock: 12,
                images: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800,https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800',
                is_featured: 0
            },
            {
                name: 'Premium Leather Backpack',
                sku: 'ACCS-NOM-LBP',
                brand: 'Nomad',
                category: 'Accessories',
                description: 'Crafted from premium full-grain Horween leather, this laptop backpack develops a beautiful patina over time. Ample storage space with cushioned laptop compartment and invisible magnetic passport slots.',
                specs: JSON.stringify({
                    "Material": "Horween Leather & Ballistic Nylon base",
                    "Capacity": "22 Liters",
                    "Dimensions": "18 x 12 x 6 inches",
                    "Laptop Size": "Up to 16-inch laptops",
                    "Zippers": "YKK Weatherproof zippers"
                }),
                price: 249.99,
                discount: 20,
                rating: 4.6,
                reviews_count: 35,
                stock: 18,
                images: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?w=800,https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',
                is_featured: 1
            },
            {
                name: 'Apple Watch Ultra 2',
                sku: 'ACCS-APL-AWU2',
                brand: 'Apple',
                category: 'Accessories',
                description: 'The most rugged and capable Apple Watch pushes limits again. Featuring the all-new S9 SiP, a magical hands-free double tap gesture, Apple’s brightest display ever, and customizable outdoor features.',
                specs: JSON.stringify({
                    "Case Size": "49mm Aerospace Titanium Case",
                    "Display": "Always-On Retina OLED (Up to 3000 nits)",
                    "Battery Life": "Up to 36 hours regular / 72 hours low power",
                    "Water Resistance": "100m, Recreational Dive to 40m",
                    "GPS": "Dual-frequency GPS (L1 and L5)"
                }),
                price: 799.00,
                discount: 0,
                rating: 4.8,
                reviews_count: 53,
                stock: 15,
                images: 'https://images.unsplash.com/photo-1434056886845-dac89ffee9b5?w=800,https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800',
                is_featured: 0
            },
            {
                name: 'Samsung Galaxy S24 Ultra',
                sku: 'ELEC-SAM-S24U',
                brand: 'Samsung',
                category: 'Electronics',
                description: 'The pinnacle of smartphone innovation with Galaxy AI integrations. Capture breathtaking views with the 200MP camera, jot details down with the integrated S-Pen, and enjoy optimal gaming performance.',
                specs: JSON.stringify({
                    "Display": "6.8-inch Dynamic AMOLED 2X, QHD+",
                    "Processor": "Snapdragon 8 Gen 3 for Galaxy",
                    "Camera": "200MP + 50MP + 12MP + 10MP Quad Camera",
                    "Storage": "256GB / 512GB UFS 4.0",
                    "Battery": "5000 mAh with 45W Fast Charge"
                }),
                price: 1299.99,
                discount: 8,
                rating: 4.7,
                reviews_count: 110,
                stock: 20,
                images: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800,https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800',
                is_featured: 0
            },
            {
                name: 'Adidas Ultraboost Light',
                sku: 'FOOT-ADI-UBL',
                brand: 'Adidas',
                category: 'Footwear',
                description: 'Experience epic energy in the new Ultraboost Light, our lightest Ultraboost ever. The secret is the new generation of Adidas Boost: the Light Boost midsole with responsive cushioning design.',
                specs: JSON.stringify({
                    "Midsole": "Light Boost cushioning",
                    "Upper": "Primeknit+ textile upper",
                    "Outsole": "Continental Better Rubber",
                    "Weight": "262g",
                    "Sustainability": "Made with 30% recycled materials"
                }),
                price: 190.00,
                discount: 10,
                rating: 4.6,
                reviews_count: 45,
                stock: 30,
                images: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=800,https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800',
                is_featured: 0
            },
            {
                name: 'Logitech MX Master 3S',
                sku: 'ELEC-LOG-MX3S',
                brand: 'Logitech',
                category: 'Electronics',
                description: 'An icon remastered. Feel every moment of your workflow with even more precision, tactility, and performance, thanks to Quiet Clicks and an 8,000 DPI track-on-glass sensor.',
                specs: JSON.stringify({
                    "Sensor DPI": "200 to 8000 DPI",
                    "Scroll Wheel": "MagSpeed Electromagnetic wheel",
                    "Buttons": "7 Buttons (Customize with Options+)",
                    "Battery": "Up to 70 days on a full charge",
                    "Connectivity": "Logi Bolt, Bluetooth Low Energy"
                }),
                price: 99.99,
                discount: 0,
                rating: 4.8,
                reviews_count: 122,
                stock: 45,
                images: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800,https://images.unsplash.com/photo-1625842268584-8f3296236761?w=800',
                is_featured: 1
            },
            {
                name: 'Ray-Ban Classic Wayfarer',
                sku: 'ACCS-RAY-CWF',
                brand: 'Ray-Ban',
                category: 'Accessories',
                description: 'Ray-Ban Original Wayfarer Classics are the most recognizable style in the history of sunglasses. Since its initial design in 1952, Wayfarer Classics gained popularity among celebrities, musicians and artists.',
                specs: JSON.stringify({
                    "Frame Material": "Polished Black Acetate",
                    "Lens Tech": "G-15 Green Classic (UV protection)",
                    "Fit": "Standard / Regular",
                    "Bridge Width": "22 mm",
                    "Temple Length": "150 mm"
                }),
                price: 163.00,
                discount: 12,
                rating: 4.4,
                reviews_count: 29,
                stock: 60,
                images: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800,https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800',
                is_featured: 0
            }
        ];

        for (const item of items) {
            await runQuery(`
                INSERT INTO products (name, sku, brand, category, description, specs, price, discount, rating, reviews_count, stock, images, is_featured)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [item.name, item.sku, item.brand, item.category, item.description, item.specs, item.price, item.discount, item.rating, item.reviews_count, item.stock, item.images, item.is_featured]);
        }

        // Add some seed reviews for products
        await runQuery(`
            INSERT INTO reviews (product_id, user_id, user_name, rating, comment)
            VALUES 
            (1, 2, 'John Doe', 5, 'Absolutely stunning device! The screen is unbelievably bright and titanium makes it feel light.'),
            (1, 2, 'Emily Smith', 4, 'Very fast phone, camera is exceptional. Just a bit expensive.'),
            (2, 2, 'John Doe', 5, 'The active noise cancellation is pure magic. I block out entire subway commutes. Battery lasts forever.')
        `);

        console.log('Database: Products and initial reviews seeded.');
    }
}

/**
 * Seed Promotional Discount Coupons
 */
async function seedCoupons() {
    const couponCount = await getQuery('SELECT count(*) as count FROM coupons');
    if (couponCount.count === 0) {
        await runQuery(`
            INSERT INTO coupons (code, discount_percent, expiry_date)
            VALUES 
            ('SAVE10', 10.0, '2027-12-31'),
            ('WELCOME20', 20.0, '2027-12-31'),
            ('SUPERDEAL50', 50.0, '2027-12-31')
        `);
        console.log('Database: Promotional coupons seeded (SAVE10, WELCOME20, SUPERDEAL50).');
    }
}

module.exports = {
    db,
    runQuery,
    getQuery,
    allQuery,
    initDB
};
