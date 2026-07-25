/**
 * Dual-Mode E-Commerce API Client Wrapper
 * Communicates with live Express API backend, or falls back seamlessly
 * to a simulated client-side SQLite/LocalStorage database (MockDatabase).
 */

class MockDatabase {
    constructor() {
        this.init();
    }

    init() {
        // Seed default products if empty
        if (!localStorage.getItem('mock_products')) {
            const defaultProducts = [
                {
                    id: 1,
                    name: 'iPhone 15 Pro Max',
                    sku: 'ELEC-APL-IP15P',
                    brand: 'Apple',
                    category: 'Electronics',
                    description: 'Experience titanium durability, standard-setting mobile performance, A17 Pro Chip, and an customizable Action button. The ultimate pro camera system with a 5x Telephoto lens captures the finest details.',
                    specs: {
                        "Display": "6.7-inch Super Retina XDR OLED",
                        "Processor": "A17 Pro Chip with 6-core GPU",
                        "Camera": "48MP Main + 12MP Ultra Wide + 12MP Telephoto",
                        "Battery": "Up to 29 hours video playback",
                        "Weight": "221g",
                        "Colors": "Natural Titanium, Blue Titanium, White, Black"
                    },
                    price: 1199.99,
                    discount: 10,
                    rating: 4.8,
                    reviews_count: 142,
                    stock: 25,
                    images: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800,https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800',
                    is_featured: 1,
                    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString()
                },
                {
                    id: 2,
                    name: 'Sony WH-1000XM5 Wireless Headphones',
                    sku: 'ELEC-SNY-XM5',
                    brand: 'Sony',
                    category: 'Electronics',
                    description: 'Industry-leading noise cancellation, exceptional sound quality, and crystal clear hands-free calling. Features standard smart technologies like Speak-to-Chat and multipoint connection for seamless audio routing.',
                    specs: {
                        "Battery Life": "Up to 30 hours (ANC ON)",
                        "Charging": "USB-C Quick Charge (3 min for 3 hours)",
                        "Drivers": "30mm specially designed unit",
                        "Bluetooth": "Version 5.2 (LDAC, AAC, SBC)",
                        "Weight": "250g"
                    },
                    price: 398.00,
                    discount: 15,
                    rating: 4.7,
                    reviews_count: 98,
                    stock: 42,
                    images: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800,https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800',
                    is_featured: 1,
                    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString()
                },
                {
                    id: 3,
                    name: 'Nike Air Max 270',
                    sku: 'FOOT-NKE-AM270',
                    brand: 'Nike',
                    category: 'Footwear',
                    description: 'Nikes first lifestyle Air Max shoe delivers style, comfort and big attitude. Inspired by Air Max icons, it showcases Nikes greatest innovation with its large window and fresh array of colors.',
                    specs: {
                        "Material": "Knit mesh upper & synthetic overlays",
                        "Sole": "Dual-density foam & Max Air unit",
                        "Sizes": "8, 9, 10, 11, 12",
                        "Colors": "Triple Black, Red-Black"
                    },
                    price: 160.00,
                    discount: 0,
                    rating: 4.5,
                    reviews_count: 67,
                    stock: 55,
                    images: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800,https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800',
                    is_featured: 1,
                    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString()
                },
                {
                    id: 4,
                    name: 'MacBook Pro 14" M3',
                    sku: 'ELEC-APL-MBP14',
                    brand: 'Apple',
                    category: 'Electronics',
                    description: 'The ultimate portable powerhouse laptop. Powered by the groundbreaking M3 chip, featuring stunning Liquid Retina XDR display, up to 22 hours of battery life, and complete ports connectivity.',
                    specs: {
                        "Processor": "Apple M3 Chip (8-core CPU, 10-core GPU)",
                        "Memory": "16GB Unified RAM",
                        "Storage": "512GB SSD"
                    },
                    price: 1599.99,
                    discount: 5,
                    rating: 4.9,
                    reviews_count: 84,
                    stock: 12,
                    images: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800,https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800',
                    is_featured: 0,
                    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString()
                },
                {
                    id: 5,
                    name: 'Premium Leather Backpack',
                    sku: 'ACCS-NOM-LBP',
                    brand: 'Nomad',
                    category: 'Accessories',
                    description: 'Crafted from premium full-grain Horween leather, this laptop backpack develops a beautiful patina over time. Ample storage space with cushioned laptop compartment and invisible magnetic passport slots.',
                    specs: {
                        "Material": "Horween Leather",
                        "Capacity": "22 Liters",
                        "Dimensions": "18 x 12 x 6 inches"
                    },
                    price: 249.99,
                    discount: 20,
                    rating: 4.6,
                    reviews_count: 35,
                    stock: 18,
                    images: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?w=800,https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',
                    is_featured: 1,
                    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString()
                },
                {
                    id: 6,
                    name: 'Apple Watch Ultra 2',
                    sku: 'ACCS-APL-AWU2',
                    brand: 'Apple',
                    category: 'Accessories',
                    description: 'The most rugged and capable Apple Watch pushes limits again. Featuring the all-new S9 SiP, a magical hands-free double tap gesture, Apple’s brightest display ever, and customizable outdoor features.',
                    specs: {
                        "Case Size": "49mm Aerospace Titanium Case",
                        "Display": "Always-On Retina OLED (Up to 3000 nits)",
                        "Battery": "Up to 36 hours regular"
                    },
                    price: 799.00,
                    discount: 0,
                    rating: 4.8,
                    reviews_count: 53,
                    stock: 15,
                    images: 'https://images.unsplash.com/photo-1434056886845-dac89ffee9b5?w=800,https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800',
                    is_featured: 0,
                    created_at: new Date().toISOString()
                },
                {
                    id: 7,
                    name: 'Samsung Galaxy S24 Ultra',
                    sku: 'ELEC-SAM-S24U',
                    brand: 'Samsung',
                    category: 'Electronics',
                    description: 'The pinnacle of smartphone innovation with Galaxy AI integrations. Capture breathtaking views with the 200MP camera, jot details down with the integrated S-Pen, and enjoy optimal gaming performance.',
                    specs: {
                        "Display": "6.8-inch Dynamic AMOLED 2X",
                        "Processor": "Snapdragon 8 Gen 3 for Galaxy",
                        "Camera": "200MP + 50MP + 12MP + 10MP"
                    },
                    price: 1299.99,
                    discount: 8,
                    rating: 4.7,
                    reviews_count: 110,
                    stock: 20,
                    images: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800,https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800',
                    is_featured: 0,
                    created_at: new Date().toISOString()
                },
                {
                    id: 8,
                    name: 'Adidas Ultraboost Light',
                    sku: 'FOOT-ADI-UBL',
                    brand: 'Adidas',
                    category: 'Footwear',
                    description: 'Experience epic energy in the new Ultraboost Light, our lightest Ultraboost ever. The secret is the new generation of Adidas Boost: the Light Boost midsole with responsive cushioning design.',
                    specs: {
                        "Midsole": "Light Boost cushioning",
                        "Upper": "Primeknit+ textile upper",
                        "Weight": "262g"
                    },
                    price: 190.00,
                    discount: 10,
                    rating: 4.6,
                    reviews_count: 45,
                    stock: 30,
                    images: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=800,https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800',
                    is_featured: 0,
                    created_at: new Date().toISOString()
                },
                {
                    id: 9,
                    name: 'Logitech MX Master 3S',
                    sku: 'ELEC-LOG-MX3S',
                    brand: 'Logitech',
                    category: 'Electronics',
                    description: 'An icon remastered. Feel every moment of your workflow with even more precision, tactility, and performance, thanks to Quiet Clicks and an 8,000 DPI track-on-glass sensor.',
                    specs: {
                        "Sensor DPI": "200 to 8000 DPI",
                        "Scroll Wheel": "MagSpeed Electromagnetic wheel"
                    },
                    price: 99.99,
                    discount: 0,
                    rating: 4.8,
                    reviews_count: 122,
                    stock: 45,
                    images: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800,https://images.unsplash.com/photo-1625842268584-8f3296236761?w=800',
                    is_featured: 1,
                    created_at: new Date().toISOString()
                },
                {
                    id: 10,
                    name: 'Ray-Ban Classic Wayfarer',
                    sku: 'ACCS-RAY-CWF',
                    brand: 'Ray-Ban',
                    category: 'Accessories',
                    description: 'Ray-Ban Original Wayfarer Classics are the most recognizable style in the history of sunglasses. Since its initial design in 1952, Wayfarer Classics gained popularity among celebrities, musicians and artists.',
                    specs: {
                        "Frame Material": "Polished Black Acetate",
                        "Lens Tech": "G-15 Green Classic"
                    },
                    price: 163.00,
                    discount: 12,
                    rating: 4.4,
                    reviews_count: 29,
                    stock: 60,
                    images: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800,https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800',
                    is_featured: 0,
                    created_at: new Date().toISOString()
                }
            ];
            localStorage.setItem('mock_products', JSON.stringify(defaultProducts));
        }

        // Seed users
        if (!localStorage.getItem('mock_users')) {
            const defaultUsers = [
                {
                    id: 1,
                    name: 'Administrator',
                    email: 'admin@store.com',
                    password: 'admin123', // Mock plaintext matching for offline simple compare
                    role: 'admin',
                    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
                    phone: '+1 (555) 019-2834'
                },
                {
                    id: 2,
                    name: 'John Doe',
                    email: 'john@gmail.com',
                    password: 'user123',
                    role: 'customer',
                    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
                    phone: '+1 (555) 012-3456'
                }
            ];
            localStorage.setItem('mock_users', JSON.stringify(defaultUsers));
        }

        // Seed coupons
        if (!localStorage.getItem('mock_coupons')) {
            const defaultCoupons = [
                { code: 'SAVE10', discountPercent: 10 },
                { code: 'WELCOME20', discountPercent: 20 },
                { code: 'SUPERDEAL50', discountPercent: 50 }
            ];
            localStorage.setItem('mock_coupons', JSON.stringify(defaultCoupons));
        }

        // Initialize review database
        if (!localStorage.getItem('mock_reviews')) {
            const defaultReviews = [
                { id: 1, product_id: 1, user_id: 2, user_name: 'John Doe', rating: 5, comment: 'Absolutely stunning device! The screen is unbelievably bright and titanium makes it feel light.', created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
                { id: 2, product_id: 1, user_id: 2, user_name: 'Emily Smith', rating: 4, comment: 'Very fast phone, camera is exceptional. Just a bit expensive.', created_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString() },
                { id: 3, product_id: 2, user_id: 2, user_name: 'John Doe', rating: 5, comment: 'The active noise cancellation is pure magic. I block out entire subway commutes. Battery lasts forever.', created_at: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString() }
            ];
            localStorage.setItem('mock_reviews', JSON.stringify(defaultReviews));
        }

        // Initialize orders
        if (!localStorage.getItem('mock_orders')) {
            const defaultOrders = [
                {
                    id: 1,
                    user_id: 2,
                    order_number: 'ORD-20260722-1004',
                    subtotal: 1079.99,
                    tax: 86.40,
                    shipping: 15.00,
                    discount: 0,
                    total: 1181.39,
                    status: 'shipped',
                    payment_method: 'Stripe',
                    payment_status: 'paid',
                    shipping_address: {
                        address_line1: '123 Tech Blvd',
                        city: 'San Francisco',
                        state: 'CA',
                        zip: '94105',
                        country: 'USA'
                    },
                    created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
                    items: [
                        { id: 1, name: 'iPhone 15 Pro Max', price: 1079.99, quantity: 1, color: 'Natural Titanium', size: '256GB' }
                    ]
                }
            ];
            localStorage.setItem('mock_orders', JSON.stringify(defaultOrders));
        }

        // Initialize addresses
        if (!localStorage.getItem('mock_addresses')) {
            const defaultAddresses = [
                { id: 1, user_id: 2, title: 'Home', address_line1: '456 Elm Street', address_line2: 'Apt 4B', city: 'Brooklyn', state: 'NY', zip: '11201', country: 'USA', is_default: 1 }
            ];
            localStorage.setItem('mock_addresses', JSON.stringify(defaultAddresses));
        }
    }

    // --- Core Operations ---

    getLocalStorage(key) {
        return JSON.parse(localStorage.getItem(key)) || [];
    }

    setLocalStorage(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    // --- Authentication ---
    login(email, password) {
        const users = this.getLocalStorage('mock_users');
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
        if (!user) throw new Error('Invalid credentials');
        
        const mockToken = 'mock_jwt_token_' + btoa(user.email);
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(user));
        return { success: true, user, token: mockToken };
    }

    register(name, email, password) {
        const users = this.getLocalStorage('mock_users');
        if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
            throw new Error('User already exists');
        }

        const newUser = {
            id: users.length + 1,
            name,
            email: email.toLowerCase(),
            password,
            role: 'customer',
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff`,
            phone: ''
        };

        users.push(newUser);
        this.setLocalStorage('mock_users', users);

        return this.login(email, password);
    }

    getProfile(userId) {
        const users = this.getLocalStorage('mock_users');
        const user = users.find(u => u.id === userId);
        if (!user) throw new Error('User not found');
        return user;
    }

    updateProfile(userId, data) {
        const users = this.getLocalStorage('mock_users');
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex === -1) throw new Error('User not found');

        users[userIndex] = {
            ...users[userIndex],
            name: data.name || users[userIndex].name,
            phone: data.phone !== undefined ? data.phone : users[userIndex].phone,
            avatar: data.avatar || users[userIndex].avatar
        };

        if (data.password && data.password.trim() !== '') {
            users[userIndex].password = data.password;
        }

        this.setLocalStorage('mock_users', users);
        localStorage.setItem('user', JSON.stringify(users[userIndex]));
        return users[userIndex];
    }

    // --- Products ---
    getProducts(filters = {}) {
        let products = this.getLocalStorage('mock_products');

        if (filters.category) {
            products = products.filter(p => p.category === filters.category);
        }
        if (filters.brand) {
            products = products.filter(p => p.brand === filters.brand);
        }
        if (filters.search) {
            const query = filters.search.toLowerCase();
            products = products.filter(p => 
                p.name.toLowerCase().includes(query) || 
                p.description.toLowerCase().includes(query) ||
                p.brand.toLowerCase().includes(query)
            );
        }
        if (filters.minPrice) {
            products = products.filter(p => (p.price * (1 - p.discount/100)) >= parseFloat(filters.minPrice));
        }
        if (filters.maxPrice) {
            products = products.filter(p => (p.price * (1 - p.discount/100)) <= parseFloat(filters.maxPrice));
        }
        if (filters.rating) {
            products = products.filter(p => p.rating >= parseFloat(filters.rating));
        }

        // Sorting
        if (filters.sortBy === 'price-asc') {
            products.sort((a, b) => (a.price * (1 - a.discount/100)) - (b.price * (1 - b.discount/100)));
        } else if (filters.sortBy === 'price-desc') {
            products.sort((a, b) => (b.price * (1 - b.discount/100)) - (a.price * (1 - a.discount/100)));
        } else if (filters.sortBy === 'rating') {
            products.sort((a, b) => b.rating - a.rating);
        } else {
            products.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        }

        return products;
    }

    getProduct(id) {
        const products = this.getLocalStorage('mock_products');
        const product = products.find(p => p.id === id);
        if (!product) throw new Error('Product not found');

        const reviews = this.getLocalStorage('mock_reviews').filter(r => r.product_id === id);
        return {
            ...product,
            reviews
        };
    }

    addReview(userId, productId, rating, comment) {
        const reviews = this.getLocalStorage('mock_reviews');
        const user = JSON.parse(localStorage.getItem('user'));
        
        const newReview = {
            id: reviews.length + 1,
            product_id: productId,
            user_id: userId,
            user_name: user ? user.name : 'Anonymous',
            rating: parseInt(rating),
            comment,
            created_at: new Date().toISOString()
        };

        reviews.push(newReview);
        this.setLocalStorage('mock_reviews', reviews);

        // Recalculate average rating
        const prodReviews = reviews.filter(r => r.product_id === productId);
        const avg = prodReviews.reduce((sum, r) => sum + r.rating, 0) / prodReviews.length;
        
        const products = this.getLocalStorage('mock_products');
        const pIndex = products.findIndex(p => p.id === productId);
        if (pIndex !== -1) {
            products[pIndex].rating = parseFloat(avg.toFixed(1));
            products[pIndex].reviews_count = prodReviews.length;
            this.setLocalStorage('mock_products', products);
        }

        return { rating: avg, reviews_count: prodReviews.length };
    }

    // --- Orders ---
    createOrder(userId, orderData) {
        const orders = this.getLocalStorage('mock_orders');
        const products = this.getLocalStorage('mock_products');

        // Check stock
        for (const item of orderData.items) {
            const prod = products.find(p => p.id === item.id);
            if (!prod) throw new Error(`Product ${item.id} not found`);
            if (prod.stock < item.quantity) throw new Error(`Out of stock for ${prod.name}`);
        }

        // Deduct stock
        for (const item of orderData.items) {
            const pIndex = products.findIndex(p => p.id === item.id);
            products[pIndex].stock -= item.quantity;
        }
        this.setLocalStorage('mock_products', products);

        const orderNumber = `ORD-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.floor(1000 + Math.random()*9000)}`;
        const newOrder = {
            id: orders.length + 1,
            user_id: userId,
            order_number: orderNumber,
            subtotal: orderData.subtotal,
            tax: orderData.tax,
            shipping: orderData.shipping,
            discount: orderData.discount || 0,
            total: orderData.total,
            status: 'pending',
            payment_method: orderData.paymentMethod,
            payment_status: orderData.paymentMethod.toLowerCase() === 'cod' ? 'unpaid' : 'paid',
            shipping_address: orderData.shippingAddress,
            created_at: new Date().toISOString(),
            items: orderData.items
        };

        orders.push(newOrder);
        this.setLocalStorage('mock_orders', orders);
        return newOrder;
    }

    cancelOrder(orderId, userId) {
        const orders = this.getLocalStorage('mock_orders');
        const orderIndex = orders.findIndex(o => o.id === orderId && o.user_id === userId);
        if (orderIndex === -1) throw new Error('Order not found');

        const order = orders[orderIndex];
        if (order.status !== 'pending' && order.status !== 'processing') {
            throw new Error(`Cannot cancel order which is ${order.status}`);
        }

        orders[orderIndex].status = 'cancelled';
        this.setLocalStorage('mock_orders', orders);

        // Restock products
        const products = this.getLocalStorage('mock_products');
        for (const item of order.items) {
            const pIndex = products.findIndex(p => p.id === item.id);
            if (pIndex !== -1) {
                products[pIndex].stock += item.quantity;
            }
        }
        this.setLocalStorage('mock_products', products);
        return true;
    }

    // --- Admin Operations ---
    getAdminStats() {
        const orders = this.getLocalStorage('mock_orders');
        const users = this.getLocalStorage('mock_users').filter(u => u.role === 'customer');
        const products = this.getLocalStorage('mock_products');

        const activeOrders = orders.filter(o => o.status !== 'cancelled');
        const totalRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);

        const categorySales = {};
        for (const o of activeOrders) {
            for (const item of o.items) {
                const prod = products.find(p => p.id === item.id);
                if (prod) {
                    categorySales[prod.category] = (categorySales[prod.category] || 0) + item.quantity;
                }
            }
        }

        const formattedCategorySales = Object.keys(categorySales).map(cat => ({
            category: cat,
            salesCount: categorySales[cat]
        }));

        const lowStock = products.filter(p => p.stock < 15).slice(0, 5);

        return {
            summary: {
                totalRevenue: parseFloat(totalRevenue.toFixed(2)),
                totalOrders: orders.length,
                totalUsers: users.length,
                totalProducts: products.length
            },
            lowStock,
            categorySales: formattedCategorySales,
            recentOrders: orders.slice(0, 5),
            salesTrends: [
                { month: 'Jan', sales: totalRevenue * 0.08 },
                { month: 'Feb', sales: totalRevenue * 0.12 },
                { month: 'Mar', sales: totalRevenue * 0.10 },
                { month: 'Apr', sales: totalRevenue * 0.15 },
                { month: 'May', sales: totalRevenue * 0.18 },
                { month: 'Jun', sales: totalRevenue * 0.15 },
                { month: 'Jul', sales: totalRevenue * 0.22 }
            ]
        };
    }
}

// Global API Class
class ApiService {
    constructor() {
        this.baseUrl = '/api/v1';
        this.isOfflineMode = false;
        this.mockDB = new MockDatabase();
        this.checkBackendConnection();
    }

    async checkBackendConnection() {
        try {
            const res = await fetch(`${this.baseUrl}/products/featured`, { signal: AbortSignal.timeout(1500) });
            this.isOfflineMode = !res.ok;
        } catch (err) {
            this.isOfflineMode = true;
            console.warn('Backend server not detected. Seamlessly falling back to LocalStorage-based MockDatabase client-side.');
        }
    }

    getHeaders() {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
        };
    }

    getCurrentUserId() {
        const user = JSON.parse(localStorage.getItem('user'));
        return user ? user.id : null;
    }

    async handleResponse(response) {
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Something went wrong');
        }
        return response.json();
    }

    // --- Authentication ---
    async login(email, password) {
        await this.checkBackendConnection();
        if (this.isOfflineMode) {
            return this.mockDB.login(email, password);
        }

        const res = await fetch(`${this.baseUrl}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await this.handleResponse(res);
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
    }

    async register(name, email, password) {
        await this.checkBackendConnection();
        if (this.isOfflineMode) {
            return this.mockDB.register(name, email, password);
        }

        const res = await fetch(`${this.baseUrl}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await this.handleResponse(res);
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }

    async getProfile() {
        if (this.isOfflineMode) {
            const uId = this.getCurrentUserId();
            return { success: true, user: this.mockDB.getProfile(uId) };
        }

        const res = await fetch(`${this.baseUrl}/auth/me`, { headers: this.getHeaders() });
        return this.handleResponse(res);
    }

    async updateProfile(profileData) {
        if (this.isOfflineMode) {
            const uId = this.getCurrentUserId();
            const updated = this.mockDB.updateProfile(uId, profileData);
            return { success: true, user: updated };
        }

        const res = await fetch(`${this.baseUrl}/auth/profile`, {
            method: 'PUT',
            headers: this.getHeaders(),
            body: JSON.stringify(profileData)
        });
        return this.handleResponse(res);
    }

    // --- Products catalog ---
    async getProducts(filters = {}) {
        await this.checkBackendConnection();
        if (this.isOfflineMode) {
            const products = this.mockDB.getProducts(filters);
            return { success: true, count: products.length, products };
        }

        const queryParams = new URLSearchParams(filters).toString();
        const res = await fetch(`${this.baseUrl}/products?${queryParams}`);
        return this.handleResponse(res);
    }

    async getProduct(id) {
        await this.checkBackendConnection();
        if (this.isOfflineMode) {
            return { success: true, product: this.mockDB.getProduct(parseInt(id)) };
        }

        const res = await fetch(`${this.baseUrl}/products/${id}`);
        return this.handleResponse(res);
    }

    async getFeaturedProducts() {
        await this.checkBackendConnection();
        if (this.isOfflineMode) {
            const products = this.mockDB.getLocalStorage('mock_products').filter(p => p.is_featured === 1);
            return { success: true, products };
        }

        const res = await fetch(`${this.baseUrl}/products/featured`);
        return this.handleResponse(res);
    }

    async getCategories() {
        await this.checkBackendConnection();
        if (this.isOfflineMode) {
            const products = this.mockDB.getLocalStorage('mock_products');
            const cats = [...new Set(products.map(p => p.category))];
            const brands = [...new Set(products.map(p => p.brand))];
            return { success: true, categories: cats, brands };
        }

        const res = await fetch(`${this.baseUrl}/products/categories`);
        return this.handleResponse(res);
    }

    async addReview(productId, rating, comment) {
        if (this.isOfflineMode) {
            const uId = this.getCurrentUserId();
            const stats = this.mockDB.addReview(uId, parseInt(productId), rating, comment);
            return { success: true, message: 'Review posted', ...stats };
        }

        const res = await fetch(`${this.baseUrl}/products/${productId}/reviews`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({ rating, comment })
        });
        return this.handleResponse(res);
    }

    // --- Orders & Coupons ---
    async getOrders() {
        if (this.isOfflineMode) {
            const uId = this.getCurrentUserId();
            const oList = this.mockDB.getLocalStorage('mock_orders').filter(o => o.user_id === uId);
            return { success: true, count: oList.length, orders: oList };
        }

        const res = await fetch(`${this.baseUrl}/orders`, { headers: this.getHeaders() });
        return this.handleResponse(res);
    }

    async getOrder(id) {
        if (this.isOfflineMode) {
            const uId = this.getCurrentUserId();
            const o = this.mockDB.getLocalStorage('mock_orders').find(order => order.id === parseInt(id) && order.user_id === uId);
            if (!o) throw new Error('Order not found');
            return { success: true, order: o };
        }

        const res = await fetch(`${this.baseUrl}/orders/${id}`, { headers: this.getHeaders() });
        return this.handleResponse(res);
    }

    async createOrder(orderData) {
        if (this.isOfflineMode) {
            const uId = this.getCurrentUserId();
            const order = this.mockDB.createOrder(uId, orderData);
            return { success: true, message: 'Order placed', orderId: order.id, orderNumber: order.orderNumber };
        }

        const res = await fetch(`${this.baseUrl}/orders`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify(orderData)
        });
        return this.handleResponse(res);
    }

    async cancelOrder(orderId) {
        if (this.isOfflineMode) {
            const uId = this.getCurrentUserId();
            this.mockDB.cancelOrder(parseInt(orderId), uId);
            return { success: true, message: 'Order cancelled successfully' };
        }

        const res = await fetch(`${this.baseUrl}/orders/${orderId}/cancel`, {
            method: 'PUT',
            headers: this.getHeaders()
        });
        return this.handleResponse(res);
    }

    async applyCoupon(code) {
        if (this.isOfflineMode) {
            const coupons = this.mockDB.getLocalStorage('mock_coupons');
            const coupon = coupons.find(c => c.code === code.toUpperCase());
            if (!coupon) throw new Error('Invalid coupon code');
            return { success: true, code: coupon.code, discountPercent: coupon.discountPercent };
        }

        const res = await fetch(`${this.baseUrl}/orders/coupon`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code })
        });
        return this.handleResponse(res);
    }

    // --- Addresses ---
    async getAddresses() {
        if (this.isOfflineMode) {
            const uId = this.getCurrentUserId();
            const addrs = this.mockDB.getLocalStorage('mock_addresses').filter(a => a.user_id === uId);
            return { success: true, addresses: addrs };
        }

        const res = await fetch(`${this.baseUrl}/auth/addresses`, { headers: this.getHeaders() });
        return this.handleResponse(res);
    }

    async addAddress(addressData) {
        if (this.isOfflineMode) {
            const uId = this.getCurrentUserId();
            const addrs = this.mockDB.getLocalStorage('mock_addresses');
            if (addressData.is_default === 1) {
                addrs.forEach(a => { if (a.user_id === uId) a.is_default = 0; });
            }
            const newAddr = {
                id: addrs.length + 1,
                user_id: uId,
                title: addressData.title || 'Home',
                address_line1: addressData.address_line1,
                address_line2: addressData.address_line2 || '',
                city: addressData.city,
                state: addressData.state,
                zip: addressData.zip,
                country: addressData.country,
                is_default: addressData.is_default || 0
            };
            addrs.push(newAddr);
            this.mockDB.setLocalStorage('mock_addresses', addrs);
            return { success: true, addressId: newAddr.id };
        }

        const res = await fetch(`${this.baseUrl}/auth/addresses`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify(addressData)
        });
        return this.handleResponse(res);
    }

    async deleteAddress(id) {
        if (this.isOfflineMode) {
            const uId = this.getCurrentUserId();
            const addrs = this.mockDB.getLocalStorage('mock_addresses').filter(a => !(a.id === parseInt(id) && a.user_id === uId));
            this.mockDB.setLocalStorage('mock_addresses', addrs);
            return { success: true, message: 'Address deleted' };
        }

        const res = await fetch(`${this.baseUrl}/auth/addresses/${id}`, {
            method: 'DELETE',
            headers: this.getHeaders()
        });
        return this.handleResponse(res);
    }

    // --- Admin Operations ---
    async getAdminStats() {
        if (this.isOfflineMode) {
            return { success: true, ...this.mockDB.getAdminStats() };
        }

        const res = await fetch(`${this.baseUrl}/admin/stats`, { headers: this.getHeaders() });
        return this.handleResponse(res);
    }

    async getAdminProducts() {
        if (this.isOfflineMode) {
            return { success: true, products: this.mockDB.getLocalStorage('mock_products') };
        }

        const res = await fetch(`${this.baseUrl}/admin/products`, { headers: this.getHeaders() });
        return this.handleResponse(res);
    }

    async createProduct(productData) {
        if (this.isOfflineMode) {
            const products = this.mockDB.getLocalStorage('mock_products');
            const newProd = {
                id: products.length + 1,
                name: productData.name,
                sku: productData.sku.toUpperCase(),
                brand: productData.brand,
                category: productData.category,
                description: productData.description,
                specs: typeof productData.specs === 'string' ? JSON.parse(productData.specs) : productData.specs,
                price: parseFloat(productData.price),
                discount: parseFloat(productData.discount || 0),
                rating: 0,
                reviews_count: 0,
                stock: parseInt(productData.stock || 0),
                images: productData.images,
                is_featured: parseInt(productData.is_featured || 0),
                created_at: new Date().toISOString()
            };
            products.push(newProd);
            this.mockDB.setLocalStorage('mock_products', products);
            return { success: true, productId: newProd.id };
        }

        const res = await fetch(`${this.baseUrl}/admin/products`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify(productData)
        });
        return this.handleResponse(res);
    }

    async updateProduct(id, productData) {
        if (this.isOfflineMode) {
            const products = this.mockDB.getLocalStorage('mock_products');
            const idx = products.findIndex(p => p.id === parseInt(id));
            if (idx === -1) throw new Error('Product not found');

            products[idx] = {
                ...products[idx],
                ...productData,
                price: parseFloat(productData.price),
                discount: parseFloat(productData.discount || 0),
                stock: parseInt(productData.stock || 0),
                is_featured: parseInt(productData.is_featured || 0)
            };
            this.mockDB.setLocalStorage('mock_products', products);
            return { success: true, message: 'Product updated' };
        }

        const res = await fetch(`${this.baseUrl}/admin/products/${id}`, {
            method: 'PUT',
            headers: this.getHeaders(),
            body: JSON.stringify(productData)
        });
        return this.handleResponse(res);
    }

    async deleteProduct(id) {
        if (this.isOfflineMode) {
            const products = this.mockDB.getLocalStorage('mock_products').filter(p => p.id !== parseInt(id));
            this.mockDB.setLocalStorage('mock_products', products);
            return { success: true, message: 'Product deleted' };
        }

        const res = await fetch(`${this.baseUrl}/admin/products/${id}`, {
            method: 'DELETE',
            headers: this.getHeaders()
        });
        return this.handleResponse(res);
    }

    async getAdminOrders() {
        if (this.isOfflineMode) {
            const orders = this.mockDB.getLocalStorage('mock_orders');
            const users = this.mockDB.getLocalStorage('mock_users');
            const populated = orders.map(o => {
                const u = users.find(user => user.id === o.user_id) || {};
                return {
                    ...o,
                    customer_name: u.name || 'Anonymous',
                    customer_email: u.email || 'N/A'
                };
            });
            return { success: true, orders: populated };
        }

        const res = await fetch(`${this.baseUrl}/admin/orders`, { headers: this.getHeaders() });
        return this.handleResponse(res);
    }

    async updateOrderStatus(orderId, status) {
        if (this.isOfflineMode) {
            const orders = this.mockDB.getLocalStorage('mock_orders');
            const idx = orders.findIndex(o => o.id === parseInt(orderId));
            if (idx === -1) throw new Error('Order not found');
            orders[idx].status = status;
            this.mockDB.setLocalStorage('mock_orders', orders);
            return { success: true, message: 'Order status updated' };
        }

        const res = await fetch(`${this.baseUrl}/admin/orders/${orderId}/status`, {
            method: 'PUT',
            headers: this.getHeaders(),
            body: JSON.stringify({ status })
        });
        return this.handleResponse(res);
    }

    async getAdminUsers() {
        if (this.isOfflineMode) {
            const customers = this.mockDB.getLocalStorage('mock_users').filter(u => u.role === 'customer');
            return { success: true, customers };
        }

        const res = await fetch(`${this.baseUrl}/admin/users`, { headers: this.getHeaders() });
        return this.handleResponse(res);
    }

    async deleteReview(id) {
        if (this.isOfflineMode) {
            const reviews = this.mockDB.getLocalStorage('mock_reviews').filter(r => r.id !== parseInt(id));
            this.mockDB.setLocalStorage('mock_reviews', reviews);
            return { success: true, message: 'Review deleted' };
        }

        const res = await fetch(`${this.baseUrl}/admin/reviews/${id}`, {
            method: 'DELETE',
            headers: this.getHeaders()
        });
        return this.handleResponse(res);
    }
}

// Instantiate global API service
window.API = new ApiService();
window.MockDB = window.API.mockDB; // Expose for quick debugging
