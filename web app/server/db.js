/**
 * AuraMart E-Commerce Database Engine
 * Lightweight, zero-dependency file-backed JSON database with SQL-like CRUD helper methods.
 * Supports Users, Products, Categories, Brands, Orders, OrderItems, Cart, Wishlist, Reviews, Coupons, Addresses, Notifications.
 */

const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DB_DIR, 'ecommerce_db.json');

// Initial seed dataset
const SEED_DATA = {
  users: [
    {
      id: "usr_101",
      name: "Alex Morgan",
      email: "alex@example.com",
      passwordHash: "hash_alex123", // demo password: password123
      role: "customer",
      phone: "+1 (555) 234-5678",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
      createdAt: "2026-01-15T10:00:00Z"
    },
    {
      id: "usr_admin",
      name: "Admin AuraMart",
      email: "admin@auramart.com",
      passwordHash: "hash_admin123", // demo password: admin123
      role: "admin",
      phone: "+1 (555) 999-0000",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
      createdAt: "2026-01-01T08:00:00Z"
    }
  ],
  categories: [
    { id: "cat_electronics", name: "Electronics", slug: "electronics", icon: "fa-laptop", banner: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80" },
    { id: "cat_fashion", name: "Fashion & Wearables", slug: "fashion", icon: "fa-tshirt", banner: "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&q=80" },
    { id: "cat_audio", name: "Audio & Acoustics", slug: "audio", icon: "fa-headphones", banner: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=80" },
    { id: "cat_home", name: "Smart Home", slug: "smart-home", icon: "fa-home", banner: "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=1200&q=80" },
    { id: "cat_lifestyle", name: "Lifestyle & Accessories", slug: "lifestyle", icon: "fa-gem", banner: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80" }
  ],
  brands: [
    { id: "brand_aura", name: "Aura Sound", logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80" },
    { id: "brand_lumina", name: "Lumina Tech", logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80" },
    { id: "brand_urban", name: "Urban Edge", logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80" },
    { id: "brand_apex", name: "Apex Design", logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80" }
  ],
  products: [
    {
      id: "prod_1",
      sku: "AURA-PRO-01",
      name: "Aura Noise-Canceling Wireless Headphones",
      brand: "Aura Sound",
      categoryId: "cat_audio",
      categoryName: "Audio & Acoustics",
      price: 299.99,
      originalPrice: 349.99,
      discountPercent: 14,
      rating: 4.9,
      reviewCount: 128,
      stock: 45,
      isFeatured: true,
      isTrending: true,
      isBestSeller: true,
      isFlashSale: true,
      badge: "Best Seller",
      images: [
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80"
      ],
      colors: ["Matte Black", "Midnight Blue", "Silver Frost"],
      sizes: ["Standard"],
      description: "Experience serene acoustic bliss with custom dynamic 40mm drivers, industry-leading active noise cancellation, ambient passthrough mode, and up to 40 hours of battery life on a single charge.",
      specifications: {
        "Bluetooth Version": "5.3",
        "Battery Life": "40 Hours (ANC On)",
        "Charging Port": "USB-C Fast Charge",
        "Weight": "250 grams",
        "Warranty": "2 Years International"
      }
    },
    {
      id: "prod_2",
      sku: "LUMINA-SMART-02",
      name: "Lumina Ultra-Thin Smartwatch Series X",
      brand: "Lumina Tech",
      categoryId: "cat_electronics",
      categoryName: "Electronics",
      price: 199.99,
      originalPrice: 249.99,
      discountPercent: 20,
      rating: 4.8,
      reviewCount: 94,
      stock: 30,
      isFeatured: true,
      isTrending: true,
      isBestSeller: false,
      isFlashSale: true,
      badge: "Flash Sale",
      images: [
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80"
      ],
      colors: ["Space Gray", "Rose Gold", "Starlight"],
      sizes: ["40mm", "44mm"],
      description: "Next-generation AMOLED sapphire display with ECG monitoring, blood oxygen tracking, GPS navigation, cellular connectivity, and water resistance up to 50 meters.",
      specifications: {
        "Display": "1.9-inch Curved AMOLED",
        "Water Resistance": "50 Meters (5 ATM)",
        "Sensors": "Optical Heart, SpO2, ECG, Gyro",
        "Battery": "Up to 5 Days Normal Usage"
      }
    },
    {
      id: "prod_3",
      sku: "URBAN-BAG-03",
      name: "Urban Minimalist Waterproof Laptop Backpack",
      brand: "Urban Edge",
      categoryId: "cat_lifestyle",
      categoryName: "Lifestyle & Accessories",
      price: 89.99,
      originalPrice: 119.99,
      discountPercent: 25,
      rating: 4.7,
      reviewCount: 76,
      stock: 60,
      isFeatured: true,
      isTrending: false,
      isBestSeller: true,
      isFlashSale: false,
      badge: "Popular",
      images: [
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=800&q=80"
      ],
      colors: ["Charcoal Black", "Slate Grey", "Olive Green"],
      sizes: ["15-inch Laptop Capacity", "17-inch Extended"],
      description: "Crafted from recycled military-grade ballistic nylon with ergonomic lumbar support, integrated USB charging port, hidden anti-theft back pocket, and rainproof zipper seal.",
      specifications: {
        "Material": "1680D Ballistic Nylon",
        "Capacity": "28 Liters",
        "Laptop Compartment": "Padded up to 16.5 inch",
        "Weight": "0.95 kg"
      }
    },
    {
      id: "prod_4",
      sku: "APEX-EAR-04",
      name: "Apex Studio True Wireless Earbuds",
      brand: "Apex Design",
      categoryId: "cat_audio",
      categoryName: "Audio & Acoustics",
      price: 149.50,
      originalPrice: 179.99,
      discountPercent: 17,
      rating: 4.6,
      reviewCount: 52,
      stock: 22,
      isFeatured: true,
      isTrending: true,
      isBestSeller: false,
      isFlashSale: false,
      badge: "New Arrival",
      images: [
        "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=800&q=80"
      ],
      colors: ["Ceramic White", "Onyx Black"],
      sizes: ["Standard"],
      description: "Lossless spatial audio with dynamic head tracking, dual beamforming microphones, IPX7 sweat-proofing, and compact wireless charging case.",
      specifications: {
        "Codec": "LDAC, AAC, SBC",
        "Battery": "8 Hrs Earbuds + 24 Hrs Case",
        "Water Resistance": "IPX7",
        "Charging": "Qi Wireless & USB-C"
      }
    },
    {
      id: "prod_5",
      sku: "LUMINA-CAM-05",
      name: "Lumina 4K Ultra HD AI Smart Security Camera",
      brand: "Lumina Tech",
      categoryId: "cat_home",
      categoryName: "Smart Home",
      price: 119.99,
      originalPrice: 159.99,
      discountPercent: 25,
      rating: 4.8,
      reviewCount: 88,
      stock: 18,
      isFeatured: false,
      isTrending: true,
      isBestSeller: true,
      isFlashSale: true,
      badge: "Top Rated",
      images: [
        "https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=800&q=80"
      ],
      colors: ["Pure White"],
      sizes: ["Indoor/Outdoor Pack"],
      description: "360-degree pan & tilt tracking, color night vision, AI face detection, two-way crystal audio, and cloud/microSD encryption.",
      specifications: {
        "Resolution": "4K Ultra HD 3840x2160",
        "Field of View": "140 Degrees",
        "Night Vision": "Infrared & Starlight Color LED",
        "Storage": "Cloud & MicroSD up to 256GB"
      }
    },
    {
      id: "prod_6",
      sku: "URBAN-JCKT-06",
      name: "Urban Performance Weather-Shield Parka",
      brand: "Urban Edge",
      categoryId: "cat_fashion",
      categoryName: "Fashion & Wearables",
      price: 179.99,
      originalPrice: 220.00,
      discountPercent: 18,
      rating: 4.9,
      reviewCount: 45,
      stock: 15,
      isFeatured: false,
      isTrending: true,
      isBestSeller: false,
      isFlashSale: false,
      badge: "Trending",
      images: [
        "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=80"
      ],
      colors: ["Midnight Navy", "Black Gold", "Storm Grey"],
      sizes: ["Small", "Medium", "Large", "X-Large"],
      description: "All-weather breathable shell with synthetic thermal down insulation, taped seams, magnetic storm flap, and multiple utility zip pockets.",
      specifications: {
        "Shell Material": "3-Layer GORE-TEX Breathable Fabric",
        "Insulation": "Primaloft Gold ECO Thermal",
        "Fit": "Modern Tailored Fit",
        "Care": "Machine Wash Cold"
      }
    },
    {
      id: "prod_7",
      sku: "AURA-SPKR-07",
      name: "Aura Horizon Portable Hi-Fi Bluetooth Speaker",
      brand: "Aura Sound",
      categoryId: "cat_audio",
      categoryName: "Audio & Acoustics",
      price: 129.99,
      originalPrice: 159.99,
      discountPercent: 19,
      rating: 4.7,
      reviewCount: 63,
      stock: 40,
      isFeatured: true,
      isTrending: false,
      isBestSeller: true,
      isFlashSale: false,
      badge: "Best Seller",
      images: [
        "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80"
      ],
      colors: ["Alpine White", "Space Black", "Sunset Orange"],
      sizes: ["Portable Compact"],
      description: "360-degree room-filling acoustic radiance with dual passive radiators, IP67 dust/waterproof body, RGB dynamic sound reactive LED rings.",
      specifications: {
        "Power Output": "30W RMS Peak",
        "Battery Playtime": "20 Hours continuous",
        "IP Rating": "IP67 Waterproof & Dustproof",
        "Multi-Sync": "Pair up to 100 speakers"
      }
    },
    {
      id: "prod_8",
      sku: "APEX-HUB-08",
      name: "Apex 12-in-1 Thunderbolt 4 Glass Docking Station",
      brand: "Apex Design",
      categoryId: "cat_electronics",
      categoryName: "Electronics",
      price: 219.99,
      originalPrice: 269.99,
      discountPercent: 18,
      rating: 4.9,
      reviewCount: 39,
      stock: 12,
      isFeatured: false,
      isTrending: false,
      isBestSeller: false,
      isFlashSale: false,
      badge: "Pro Grade",
      images: [
        "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80"
      ],
      colors: ["Space Aluminum"],
      sizes: ["Standard"],
      description: "Dual 4K @ 60Hz or single 8K monitor output, 100W Power Delivery laptop passthrough, SD/MicroSD UHS-II readers, Gigabit Ethernet, audio jack.",
      specifications: {
        "Ports": "3x TB4, 4x USB-A 10Gbps, 2x HDMI 2.1, 2.5G LAN",
        "Power Output": "100W PD Smart Charging",
        "Material": "Anodized Aluminum + Tempered Glass"
      }
    }
  ],
  reviews: [
    {
      id: "rev_1",
      productId: "prod_1",
      userName: "Sarah Jenkins",
      userAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
      rating: 5,
      date: "2026-06-10",
      title: "Phenomenal sound stage and killer noise cancellation!",
      comment: "I travel frequently for business and these headphones are an absolute game changer. The battery literally lasts through international flights with ANC enabled."
    },
    {
      id: "rev_2",
      productId: "prod_1",
      userName: "David Chen",
      userAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
      rating: 5,
      date: "2026-06-18",
      title: "Super comfortable for all-day coding sessions",
      comment: "Zero ear fatigue after 8 hours. Build quality is luxury tier."
    },
    {
      id: "rev_3",
      productId: "prod_2",
      userName: "Elena Rostova",
      userAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
      rating: 4,
      date: "2026-07-02",
      title: "Sleek display & precise fitness metrics",
      comment: "Love the AMOLED glass screen. Battery easily gets me 4 full days with workout tracking enabled daily."
    }
  ],
  coupons: [
    { code: "WELCOME10", discountPercent: 10, minSpend: 50, description: "10% OFF on orders over $50" },
    { code: "AURA20", discountPercent: 20, minSpend: 150, description: "20% OFF on premium audio & wearables over $150" },
    { code: "FLASH30", discountPercent: 30, minSpend: 200, description: "Special $30% OFF Flash Coupon" }
  ],
  orders: [
    {
      id: "ORD-94821",
      userId: "usr_101",
      customerName: "Alex Morgan",
      customerEmail: "alex@example.com",
      date: "2026-07-12T14:30:00Z",
      status: "Delivered",
      timeline: [
        { status: "Order Placed", date: "2026-07-12 14:30", done: true },
        { status: "Processing", date: "2026-07-12 16:00", done: true },
        { status: "Shipped", date: "2026-07-13 09:15", done: true },
        { status: "Out for Delivery", date: "2026-07-15 08:00", done: true },
        { status: "Delivered", date: "2026-07-15 13:45", done: true }
      ],
      items: [
        { productId: "prod_1", productName: "Aura Noise-Canceling Wireless Headphones", price: 299.99, quantity: 1, color: "Matte Black", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=200&q=80" }
      ],
      shippingAddress: {
        fullName: "Alex Morgan",
        addressLine: "742 Evergreen Terrace",
        city: "Springfield",
        state: "OR",
        zipCode: "97477",
        country: "United States"
      },
      paymentMethod: "Credit Card (Visa ending in 4242)",
      subtotal: 299.99,
      discount: 30.00,
      tax: 21.60,
      shipping: 0.00,
      total: 291.59
    }
  ],
  cart: [],
  wishlist: [],
  addresses: [
    {
      id: "addr_1",
      userId: "usr_101",
      title: "Home",
      fullName: "Alex Morgan",
      addressLine: "742 Evergreen Terrace",
      city: "Springfield",
      state: "OR",
      zipCode: "97477",
      country: "United States",
      isDefault: true
    }
  ],
  notifications: [
    { id: "notif_1", userId: "usr_101", title: "Order Delivered!", message: "Your order #ORD-94821 has been successfully delivered.", date: "2026-07-15T13:45:00Z", isRead: false },
    { id: "notif_2", userId: "usr_101", title: "Exclusive 20% Coupon", message: "Use coupon code AURA20 on your next purchase.", date: "2026-07-20T10:00:00Z", isRead: true }
  ]
};

// Initialize DB file
function initDatabase() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(SEED_DATA, null, 2), 'utf8');
    console.log('Database file created and pre-seeded with AuraMart demo dataset.');
  }
}

// Read database
function readDB() {
  try {
    initDatabase();
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading DB, returning memory seed:', err);
    return SEED_DATA;
  }
}

// Write database
function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing DB:', err);
    return false;
  }
}

module.exports = {
  readDB,
  writeDB,
  initDatabase
};
