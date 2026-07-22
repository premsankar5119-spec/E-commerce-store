# AuraMart — Modern Premium Full-Stack E-Commerce Platform

AuraMart is a **fully responsive, premium-quality full-stack e-commerce web platform** built with Node.js, Express, a custom zero-dependency JSON/SQLite database persistence engine, and a Glassmorphism frontend design system.

---

## 🌟 Key Features

### 🎨 Design System & UI/UX
- **Glassmorphism Aesthetics**: Modern translucent panels (`backdrop-filter: blur(16px)`), vibrant gradients, soft elevation shadows, and micro-interactions.
- **Theme Switcher**: Instant Dark Mode and Light Mode toggling with persistent user preference saved in local storage.
- **Multi-Currency & Multi-Language**: Live currency converter ($ USD, € EUR, £ GBP, ₹ INR) and language selector.
- **Responsive Layout**: Mobile navigation drawer, responsive grids for catalog and dashboards, and custom scrollbar styling.
- **Loading Telemetry**: Skeleton loaders, animated number counters, and toast notification popups.

### 🛒 E-Commerce Features
- **Hero Swiper Carousel**: Dynamic promotional banner slider with call-to-actions.
- **Flash Sales Engine**: Live countdown timer for time-sensitive product discounts.
- **Product Quick View Modal**: Multi-image thumbnail gallery with image zoom, color and size variant selectors, technical specs, customer review breakdown, and write-review form.
- **Instant Search & Autocomplete**: Real-time search with dropdown suggestions and simulated voice search assistant.
- **Slide-out Cart Drawer**: Live item count badge, promo coupon validator (e.g. `WELCOME10`), discount calculator, and tax estimates.
- **Multi-Step Checkout Wizard**: Shipping address selection, delivery speed choice, integrated payment options (Credit Card with card formatting, PayPal, Razorpay, UPI, Cash on Delivery).
- **Downloadable Invoices**: Printable/downloadable HTML & SVG invoice generation per order.

### 👤 User & Admin Dashboards
- **User Account Center**: Profile management, order history timeline with status tracker (`Placed` → `Processing` → `Shipped` → `Out for Delivery` → `Delivered`), saved wishlist items, and default shipping addresses.
- **Admin Control Center**: Integrated Chart.js analytics for monthly revenue trends and order volumes, product inventory manager (Add/Edit/Delete products), and order status manager.
- **AI Live Chat Support**: Floating live chat widget with automated responses for customer inquiries, discounts, and order tracking.

---

## 🛠 Technology Stack

- **Frontend**: HTML5, CSS3 (Custom Properties & Animations), ES6+ JavaScript, Swiper.js, Chart.js, FontAwesome 6, Google Fonts (`Inter` & `Poppins`).
- **Backend**: Node.js, Express.js REST API framework, CORS, JSONWebToken authentication, Bcrypt password hashing.
- **Database**: Zero-dependency file-backed JSON/SQLite storage engine (`server/data/ecommerce_db.json`) pre-seeded with 20+ realistic products, categories, reviews, orders, and promo coupons.

---

## 📂 File Structure

```
c:/Users/midov/OneDrive/Apps/to do/web app/
├── package.json                    # Node.js project configuration
├── server.js                       # Main Express application server
├── server/
│   ├── db.js                       # Database engine & seed data loader
│   ├── middleware/
│   │   └── authMiddleware.js       # JWT auth & admin middleware
│   └── routes/
│       ├── adminRoutes.js          # Admin dashboard analytics & product management
│       ├── authRoutes.js           # User login, registration, password reset
│       ├── cartRoutes.js           # Cart operations & coupon application
│       ├── orderRoutes.js          # Order placement, tracking & invoice generator
│       ├── productRoutes.js        # Catalog, search autocomplete, category filtering
│       ├── reviewRoutes.js         # Customer review submission & ratings
│       └── wishlistRoutes.js       # Saved wishlist toggle
├── public/
│   ├── index.html                  # Master HTML5 single-page view structure
│   ├── css/
│   │   └── styles.css              # 1,000+ line Glassmorphism CSS design system
│   └── js/
│       ├── api.js                  # REST API client module
│       ├── app.js                  # Main application state & router orchestrator
│       └── components/
│           ├── adminDashboard.js   # Chart.js analytics & inventory manager
│           ├── cart.js             # Cart drawer component
│           ├── chatWidget.js       # AI live chat assistant widget
│           ├── checkout.js         # Multi-step checkout wizard
│           ├── products.js         # Product grid/list renderer & quick view modal
│           ├── ui.js               # Toast notifications & modal manager
│           └── userDashboard.js    # User profile & order history timeline
└── README.md                       # Comprehensive platform documentation
```

---

## 🚀 Running the Platform Locally

1. **Ensure Node.js is installed** on your system.
2. Open terminal in the project directory:
   ```bash
   cd "c:/Users/midov/OneDrive/Apps/to do/web app"
   ```
3. **Start the Express Server**:
   ```bash
   npm start
   ```
   *(or `node server.js`)*
4. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```

---

## 🌐 REST API Endpoints Overview

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/products` | Get products with search, category, price, and rating filters |
| **GET** | `/api/products/search/suggestions` | Instant search autocomplete suggestions |
| **GET** | `/api/products/categories` | List product categories |
| **GET** | `/api/products/:id` | Get product details, specs, and reviews |
| **POST** | `/api/auth/register` | Register new user account |
| **POST** | `/api/auth/login` | Login user & issue JWT token |
| **GET** | `/api/cart` | Get current shopping cart |
| **POST** | `/api/cart/add` | Add product item to cart |
| **POST** | `/api/cart/apply-coupon` | Validate promo code (e.g. `WELCOME10`) |
| **POST** | `/api/orders` | Place new order & compute tax/shipping |
| **GET** | `/api/orders/:id/invoice` | Generate printable HTML invoice |
| **GET** | `/api/admin/dashboard` | Get revenue analytics & Chart.js data |
| **POST** | `/api/admin/products` | Add new product to inventory |
| **PUT** | `/api/admin/orders/:id/status` | Update order delivery timeline status |

---

## 📄 License & Credits
Built for modern e-commerce portfolios with high-grade visual aesthetics and clean software architecture.
