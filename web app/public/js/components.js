/**
 * Reusable UI Components & Toast Notification Engine
 */

// Centralized Toast Notification System
function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    else if (type === 'error') icon = 'fa-exclamation-circle';

    toast.innerHTML = `
        <i class="fas ${icon}" style="font-size: 1.2rem;"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    // Auto-remove toast after 4 seconds
    setTimeout(() => {
        toast.style.animation = 'slide-in 0.3s reverse forwards';
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3500);
}

// Global Toast Access
window.showToast = showToast;

/**
 * Render Header Navigation Bar
 */
function renderHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const user = JSON.parse(localStorage.getItem('user'));
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    // Check current path to mark active links
    const path = window.location.pathname;
    const isHome = path.endsWith('index.html') || path.endsWith('/') || path === '';
    const isCart = path.endsWith('cart.html');
    const isDashboard = path.endsWith('dashboard.html');
    const isAdmin = path.endsWith('admin.html');

    header.innerHTML = `
        <nav class="navbar">
            <div class="container nav-container">
                <a href="index.html" class="nav-brand">
                    <i class="fas fa-bolt"></i> NEXUS
                </a>
                
                <ul class="nav-links" id="nav-links">
                    <li><a href="index.html" class="${isHome ? 'active' : ''}">Shop</a></li>
                    <li><a href="cart.html" class="${isCart ? 'active' : ''}">Cart</a></li>
                    ${user ? `<li><a href="dashboard.html" class="${isDashboard ? 'active' : ''}">Dashboard</a></li>` : ''}
                    ${user && user.role === 'admin' ? `<li><a href="admin.html" class="${isAdmin ? 'active' : ''}">Admin Control</a></li>` : ''}
                </ul>

                <div class="nav-actions">
                    <!-- Search button -->
                    <button class="nav-btn" id="search-btn-trigger" title="Search Products">
                        <i class="fas fa-search"></i>
                    </button>

                    <!-- Theme Toggle -->
                    <button class="nav-btn" id="theme-toggle" title="Toggle Theme">
                        <i class="fas fa-moon"></i>
                    </button>

                    <!-- Shopping Cart -->
                    <a href="cart.html" class="nav-btn" title="View Cart">
                        <i class="fas fa-shopping-cart"></i>
                        ${cartCount > 0 ? `<span class="cart-badge" id="cart-badge-count">${cartCount}</span>` : '<span class="cart-badge" id="cart-badge-count" style="display:none">0</span>'}
                    </a>

                    <!-- User Actions -->
                    <div class="nav-user-area" style="position: relative;">
                        ${user ? `
                            <img src="${user.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name)}" class="profile-avatar-nav" id="profile-avatar-nav" title="${user.name}">
                            <div class="user-dropdown-menu" id="user-dropdown-menu" style="display:none; position:absolute; right:0; top:45px; background:var(--bg-surface); border:1px solid var(--border-color); border-radius:var(--border-radius-sm); box-shadow:var(--shadow-lg); width:180px; z-index:1001; padding:8px 0;">
                                <a href="dashboard.html" style="display:block; padding:10px 16px; font-size:14px; font-weight:500;"><i class="fas fa-user-circle" style="margin-right:8px;"></i>My Account</a>
                                <a href="#" id="logout-link" style="display:block; padding:10px 16px; font-size:14px; font-weight:500; color:#ef4444; border-top:1px solid var(--border-color);"><i class="fas fa-sign-out-alt" style="margin-right:8px;"></i>Logout</a>
                            </div>
                        ` : `
                            <button class="btn btn-primary btn-sm" id="auth-modal-trigger">
                                <i class="fas fa-sign-in-alt"></i> Login
                            </button>
                        `}
                    </div>

                    <!-- Mobile Menu Toggle -->
                    <button class="menu-toggle" id="menu-toggle" title="Menu">
                        <i class="fas fa-bars"></i>
                    </button>
                </div>
            </div>
        </nav>
    `;

    // Initialize Event Listeners for Header controls
    initHeaderEvents();
}

/**
 * Initialize Header interactions
 */
function initHeaderEvents() {
    // 1. Dark/Light Mode Switcher
    const themeBtn = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const theme = document.documentElement.getAttribute('data-theme');
            const newTheme = theme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
            showToast(`Theme switched to ${newTheme} mode!`, 'info');
        });
    }

    // 2. User Avatar Dropdown
    const avatar = document.getElementById('profile-avatar-nav');
    const dropdown = document.getElementById('user-dropdown-menu');
    if (avatar && dropdown) {
        avatar.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
        });

        document.addEventListener('click', () => {
            dropdown.style.display = 'none';
        });
    }

    // 3. Logout action
    const logoutBtn = document.getElementById('logout-link');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            API.logout();
            showToast('Logged out successfully', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        });
    }

    // 4. Mobile responsive menu drawer
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
            if (navLinks.style.display === 'flex') {
                navLinks.style.flexDirection = 'column';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '80px';
                navLinks.style.left = '0';
                navLinks.style.right = '0';
                navLinks.style.backgroundColor = 'var(--bg-surface)';
                navLinks.style.borderBottom = '1px solid var(--border-color)';
                navLinks.style.padding = '20px';
                navLinks.style.gap = '16px';
            }
        });
    }

    // 5. Auth Modal Event Hooks
    const authTrigger = document.getElementById('auth-modal-trigger');
    if (authTrigger) {
        authTrigger.addEventListener('click', () => {
            openAuthModal();
        });
    }
}

function updateThemeIcon(theme) {
    const themeBtn = document.getElementById('theme-toggle');
    if (!themeBtn) return;
    const icon = themeBtn.querySelector('i');
    if (theme === 'dark') {
        icon.className = 'fas fa-sun';
    } else {
        icon.className = 'fas fa-moon';
    }
}

/**
 * Render Footer Component
 */
function renderFooter() {
    const footer = document.getElementById('site-footer');
    if (!footer) return;

    footer.innerHTML = `
        <div class="container footer-grid">
            <div>
                <div class="footer-logo">
                    <i class="fas fa-bolt"></i> NEXUS
                </div>
                <p class="footer-desc">Experience the future of premium shopping. Nexus brings you state of the art electronics, accessories, and designer footwear styled for today.</p>
                <div class="footer-social-links">
                    <a href="#" class="social-btn"><i class="fab fa-facebook-f"></i></a>
                    <a href="#" class="social-btn"><i class="fab fa-twitter"></i></a>
                    <a href="#" class="social-btn"><i class="fab fa-instagram"></i></a>
                    <a href="#" class="social-btn"><i class="fab fa-youtube"></i></a>
                </div>
            </div>

            <div>
                <h4 class="footer-title">Explore Store</h4>
                <ul class="footer-links">
                    <li><a href="index.html">Featured Deals</a></li>
                    <li><a href="index.html?category=Electronics">Electronics</a></li>
                    <li><a href="index.html?category=Footwear">Footwear</a></li>
                    <li><a href="index.html?category=Accessories">Accessories</a></li>
                </ul>
            </div>

            <div>
                <h4 class="footer-title">Quick Links</h4>
                <ul class="footer-links">
                    <li><a href="dashboard.html">My Dashboard</a></li>
                    <li><a href="cart.html">View Cart</a></li>
                    <li><a href="#">Support Center</a></li>
                    <li><a href="#">Privacy Policy</a></li>
                </ul>
            </div>

            <div>
                <h4 class="footer-title">Stay Connected</h4>
                <p class="footer-desc" style="margin-bottom: 16px;">Subscribe to our newsletter for exclusive launches, discount drops, and product reviews.</p>
                <form class="newsletter-form" id="newsletter-footer-form">
                    <input type="email" class="form-control" placeholder="Enter your email" style="padding: 10px 14px;" required>
                    <button class="btn btn-primary btn-sm" type="submit">Subscribe</button>
                </form>
            </div>
        </div>
        <div class="container footer-bottom">
            <p>&copy; 2026 Nexus Premium Stores Inc. All rights reserved.</p>
            <p>Designed with <i class="fas fa-heart" style="color:#ec4899;"></i> by Antigravity Pair</p>
        </div>
    `;

    // Hook newsletter subscribe
    const newsForm = document.getElementById('newsletter-footer-form');
    if (newsForm) {
        newsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = newsForm.querySelector('input');
            showToast(`Thank you for subscribing, ${input.value}!`, 'success');
            input.value = '';
        });
    }
}

/**
 * Generate Star Rating icons
 */
function renderStarRating(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;
    
    let starsHtml = '';
    for (let i = 0; i < fullStars; i++) {
        starsHtml += '<i class="fas fa-star"></i>';
    }
    if (halfStar) {
        starsHtml += '<i class="fas fa-star-half-alt"></i>';
    }
    for (let i = 0; i < emptyStars; i++) {
        starsHtml += '<i class="far fa-star"></i>';
    }
    return starsHtml;
}

/**
 * Create dynamic Product Grid Card HTML
 */
function createProductCardHTML(product) {
    const discountedPrice = (product.price * (1 - product.discount / 100)).toFixed(2);
    const hasDiscount = product.discount > 0;
    const firstImg = product.images.split(',')[0];
    
    // Check if wishlist contains product
    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    const isWished = wishlist.some(id => id === product.id);

    return `
        <div class="product-card" data-aos="fade-up">
            ${hasDiscount ? `<span class="product-badge badge-discount">-${product.discount}%</span>` : ''}
            <button class="product-wishlist-btn ${isWished ? 'active' : ''}" data-id="${product.id}" title="Add to Wishlist">
                <i class="${isWished ? 'fas' : 'far'} fa-heart"></i>
            </button>
            <div class="product-card-img-wrap">
                <a href="product.html?id=${product.id}">
                    <img src="${firstImg}" alt="${product.name}" class="product-card-img" loading="lazy">
                </a>
            </div>
            <div class="product-card-body">
                <span class="product-card-category">${product.category}</span>
                <a href="product.html?id=${product.id}">
                    <h3 class="product-card-title">${product.name}</h3>
                </a>
                <div class="product-card-rating">
                    ${renderStarRating(product.rating)}
                    <span class="rating-count">(${product.reviews_count})</span>
                </div>
                <div class="product-card-footer">
                    <div class="product-card-price-group">
                        <span class="product-card-price">$${discountedPrice}</span>
                        ${hasDiscount ? `<span class="product-card-old-price">$${product.price.toFixed(2)}</span>` : ''}
                    </div>
                    <div class="product-card-add-btn" data-id="${product.id}" title="Quick Add to Cart">
                        <i class="fas fa-plus"></i>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Render loading skeleton loaders in catalog
 */
function renderSkeletons(containerId, count = 4) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let skeletonHtml = '';
    for (let i = 0; i < count; i++) {
        skeletonHtml += `
            <div class="product-card" style="pointer-events: none;">
                <div class="product-card-img-wrap" style="background-color: var(--border-color);">
                    <div class="skeleton skeleton-img" style="width: 80%; height: 160px; margin: 0 auto;"></div>
                </div>
                <div class="product-card-body">
                    <div class="skeleton skeleton-text" style="width: 40%;"></div>
                    <div class="skeleton skeleton-text" style="width: 90%; height: 20px;"></div>
                    <div class="skeleton skeleton-text" style="width: 60%;"></div>
                    <div class="product-card-footer" style="margin-top: 16px;">
                        <div class="skeleton skeleton-text" style="width: 50px; height: 24px;"></div>
                        <div class="skeleton" style="width: 40px; height: 40px; border-radius: var(--border-radius-sm);"></div>
                    </div>
                </div>
            </div>
        `;
    }
    container.innerHTML = skeletonHtml;
}

/**
 * Open Floating Authentication Modal (Login / Register)
 */
function openAuthModal() {
    let modal = document.getElementById('auth-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'auth-modal';
        modal.className = 'modal-overlay';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3 id="auth-modal-title">Sign In to Nexus</h3>
                <button class="modal-close-btn" id="close-auth-modal">&times;</button>
            </div>
            
            <!-- Login Form -->
            <form id="login-form">
                <div class="form-group">
                    <label class="form-label">Email Address</label>
                    <input type="email" class="form-control" id="login-email" placeholder="john@gmail.com" required>
                </div>
                <div class="form-group" style="margin-bottom: 8px;">
                    <label class="form-label">Password</label>
                    <input type="password" class="form-control" id="login-password" placeholder="••••••••" required>
                </div>
                <div class="form-group" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
                    <label style="font-size:13px; color:var(--text-secondary); display:flex; align-items:center; gap:6px;">
                        <input type="checkbox" id="login-remember"> Remember me
                    </label>
                    <a href="#" id="forgot-password-link" style="font-size:13px; color:var(--primary); font-weight:500;">Forgot Password?</a>
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%; margin-bottom:16px;">Login</button>
                <p style="text-align:center; font-size:14px; color:var(--text-secondary);">
                    New to Nexus? <a href="#" id="toggle-to-register" style="color:var(--primary); font-weight:600;">Create account</a>
                </p>
            </form>

            <!-- Register Form (Hidden initially) -->
            <form id="register-form" style="display:none;">
                <div class="form-group">
                    <label class="form-label">Full Name</label>
                    <input type="text" class="form-control" id="reg-name" placeholder="John Doe" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Email Address</label>
                    <input type="email" class="form-control" id="reg-email" placeholder="john@gmail.com" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Password</label>
                    <input type="password" class="form-control" id="reg-password" placeholder="At least 6 characters" required>
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%; margin-bottom:16px;">Register</button>
                <p style="text-align:center; font-size:14px; color:var(--text-secondary);">
                    Already have an account? <a href="#" id="toggle-to-login" style="color:var(--primary); font-weight:600;">Sign In</a>
                </p>
            </form>
        </div>
    `;

    modal.classList.add('active');

    // Add Close Event Hook
    const closeBtn = document.getElementById('close-auth-modal');
    closeBtn.onclick = () => {
        modal.classList.remove('active');
    };

    // Form toggles
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const title = document.getElementById('auth-modal-title');
    const toRegister = document.getElementById('toggle-to-register');
    const toLogin = document.getElementById('toggle-to-login');

    if (toRegister && toLogin) {
        toRegister.onclick = (e) => {
            e.preventDefault();
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
            title.textContent = 'Join Nexus Community';
        };
        toLogin.onclick = (e) => {
            e.preventDefault();
            registerForm.style.display = 'none';
            loginForm.style.display = 'block';
            title.textContent = 'Sign In to Nexus';
        };
    }

    // Forgot password simulation
    const forgotLink = document.getElementById('forgot-password-link');
    if (forgotLink) {
        forgotLink.onclick = (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            if (!email) {
                showToast('Please type your email address first!', 'error');
            } else {
                showToast(`Reset password link sent to: ${email}`, 'success');
            }
        };
    }

    // Handle Form Submissions
    loginForm.onsubmit = async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-password').value;
        try {
            const data = await API.login(email, pass);
            showToast(`Welcome back, ${data.user.name}!`, 'success');
            modal.classList.remove('active');
            renderHeader(); // redraw header
            // If on dashboards or checkout, reload to update session view
            if (window.location.pathname.includes('dashboard.html') || window.location.pathname.includes('cart.html')) {
                window.location.reload();
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };

    registerForm.onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const pass = document.getElementById('reg-password').value;

        if (pass.length < 6) {
            showToast('Password must be at least 6 characters long', 'error');
            return;
        }

        try {
            const data = await API.register(name, email, pass);
            showToast('Registration successful! Welcome to Nexus.', 'success');
            modal.classList.remove('active');
            renderHeader();
            if (window.location.pathname.includes('dashboard.html') || window.location.pathname.includes('cart.html')) {
                window.location.reload();
            }
        } catch (err) {
            showToast(err.message, 'error');
        }
    };
}

// Global scope bindings
window.renderHeader = renderHeader;
window.renderFooter = renderFooter;
window.renderStarRating = renderStarRating;
window.createProductCardHTML = createProductCardHTML;
window.renderSkeletons = renderSkeletons;
window.openAuthModal = openAuthModal;
