# Premium E-Commerce Storefront (Nexus Store)

Nexus is a premium-quality, fully responsive full-stack e-commerce web application featuring a modern glassmorphism design system. 

It implements a complete shopping flow: dynamic catalog querying, search suggestion autocomplete filters, item parameter configuration, coupon code discounts, a multi-step checkout wizard, an interactive customer profile panel, and an administrator analytical CRUD dashboard.

---

## 🚀 Dual-Mode Running Options

To ensure maximum portability and ease of testing, this project includes a **Dual-Mode API Service Wrapper (`public/js/api.js`)**. You can execute the app in two ways:

### Mode 1: Zero-Install Client Simulator (Recommended for instant testing)
If Node.js is not active or installed on your host machine, you can open and test the site instantly by double-clicking:
📂 **[public/index.html](file:///c:/Users/midov/OneDrive/Apps/to%20do/web%20app/public/index.html)** in any web browser.

- **How it works:** The frontend detects that the backend server is offline and triggers a simulated client database class (`MockDatabase`) powered by `localStorage`.
- **Supported features:** Complete registration/login, adding reviews, editing account profiles, saved address additions, cart operations with tax/shipping calculations, coupon drops, place order wizards with payment gateway simulation, expanding order status trackers, and administrative product CRUD operations. All modifications persist inside your browser cache.

---

### Mode 2: Live Server-Driven Full-Stack Backend
Once Node.js is available on your local system, you can boot the live, database-backed Express server:

1. Open a terminal in the project root directory.
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Boot the Express server:
   ```bash
   npm start
   ```
4. Open your browser and navigate to: **`http://localhost:5000`**

- **Database:** It connects automatically to a self-contained local SQLite database file `ecommerce.db` generated at boot time.
- **Backend Architecture:** The Express server handles API routing, authorization filters (JWT), password cryptography (`bcryptjs`), and inventory adjustments inside SQL transaction logic.

---

## 🔑 Default Accounts (For Testing)

You can sign in using these default seeded accounts for both Client Simulator and Live Server mode:

### 1. Customer Account
* **Email:** `john@gmail.com`
* **Password:** `user123`
* **Features:** Reviews submission, cart management, checking order histories and timeline statuses, address updates.

### 2. Administrator Console
* **Email:** `admin@store.com`
* **Password:** `admin123`
* **Features:** Total sales analytics charts (Chart.js), order status revisions (delivering, shipping), products CRUD (edit prices, stock counters, insert brand items).

---

## 📁 Project Architecture & Files

```
/
├── package.json          - Project dependencies & run configurations
├── server.js            - Main Express.js backend server entry point
├── config/
│   └── db.js            - SQLite database configuration & seeded tables
├── middleware/
│   └── auth.js          - JWT token authorization middleware
├── routes/
│   ├── auth.js          - User credentials, profile and address API routes
│   ├── products.js      - Products catalog, search and reviews API routes
│   ├── orders.js        - Coupon validation and checkout placement API routes
│   └── admin.js         - Admin analytics, inventory CRUD and orders moderations
├── public/              - Static frontend assets served by Express
│   ├── index.html       - E-Commerce main landing page
│   ├── product.html     - Product details, zoom galleries, and review forms
│   ├── cart.html        - Shopping bag checkout wizard
│   ├── dashboard.html   - Customer tracking panel and address forms
│   ├── admin.html       - Administrator metrics dashboard
│   ├── css/
│   │   └── styles.css   - CSS3 design system with dark/light mode variables
│   └── js/
│       ├── api.js       - API client wrapper with LocalStorage simulated database
│       ├── components.js - Modular HTML elements renderer and Toast notifications
│       ├── app.js       - Core page controller and actions mapper
│       └── charts.js    - Chart.js loaders for sales trends graphs
└── README.md            - Technical developer guide
```

---

## 🎨 UI/UX Specifications

- **Glassmorphism:** Navigation menus and modals utilize frosted-glass overlay backing (`backdrop-filter: blur(16px)`).
- **Responsive Layout:** Adaptive styles adjust between mobile phones, tablets, and full desktops using CSS Grid and Flexible layouts.
- **Micro-interactions:** Interactive elements have smooth hover transitions, card glowing borders, floating input highlights, and animated toast notifications.
- **Dark/Light mode:** Synchronized dark mode switches body backgrounds between clean white surfaces and deep dark space backdrops without screen flickering.
