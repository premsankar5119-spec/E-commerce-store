/**
 * AuraMart Main Master Application Store & Router Controller
 * State orchestration, theme switching, multi-currency formatting, events wiring
 */

window.AuraApp = {
  // Global Application State Store
  state: {
    products: [],
    categories: [],
    cart: [],
    wishlist: [],
    user: null,
    activeCategory: 'all',
    activeCurrency: 'USD',
    currencyRates: {
      USD: 1.0,
      EUR: 0.92,
      GBP: 0.78,
      INR: 83.5
    },
    currencySymbols: {
      USD: '$',
      EUR: '€',
      GBP: '£',
      INR: '₹'
    },
    appliedCoupon: null,
    searchQuery: '',
    minPrice: 0,
    maxPrice: 500
  },

  // Initialize application
  async init() {
    console.log('🚀 Initializing AuraMart Web Platform...');

    // Load initial theme from localStorage
    const savedTheme = localStorage.getItem('auramart_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    this.updateThemeIcon(savedTheme);

    // Initialize Swiper Hero Carousel
    if (typeof Swiper !== 'undefined') {
      new Swiper('.swiper-hero', {
        loop: true,
        autoplay: { delay: 4000, disableOnInteraction: false },
        pagination: { el: '.swiper-pagination', clickable: true }
      });
    }

    // Initialize UI Components & Chat
    window.AuraUI.initBackToTop();
    window.AuraChat.initChat();

    // Fetch Catalog Data & Cart
    await this.loadCatalog();
    await this.loadCart();
    await this.loadWishlist();
    await this.checkUserSession();

    // Wire Event Listeners
    this.bindEvents();

    // Start Live Flash Sale Countdown Timer
    this.startFlashTimer();
  },

  // Load product catalog & categories from REST API
  async loadCatalog() {
    const categoriesRes = await window.AuraAPI.getCategories();
    if (categoriesRes.success) {
      this.state.categories = categoriesRes.categories;
      window.AuraProducts.renderCategoriesGrid(this.state.categories);
    }

    const productsRes = await window.AuraAPI.getProducts();
    if (productsRes.success) {
      this.state.products = productsRes.products;
      window.AuraProducts.renderProductCards(this.state.products);
    }
  },

  // Load User Cart
  async loadCart() {
    const res = await window.AuraAPI.getCart();
    if (res.cart) {
      this.state.cart = res.cart;
      window.AuraCart.renderCartDrawer(this.state.cart, this.state.appliedCoupon);
    }
  },

  // Load Wishlist
  async loadWishlist() {
    const res = await window.AuraAPI.getWishlist();
    if (res.wishlist) {
      this.state.wishlist = res.wishlist;
      const countEl = document.getElementById('wishlistCount');
      if (countEl) countEl.innerText = this.state.wishlist.length;
    }
  },

  // Check Auth Session
  async checkUserSession() {
    const res = await window.AuraAPI.getMe();
    if (res.user) {
      this.state.user = res.user;
    }
  },

  // Format Currency with Conversion
  formatPrice(priceUSD) {
    const rate = this.state.currencyRates[this.state.activeCurrency] || 1.0;
    const symbol = this.state.currencySymbols[this.state.activeCurrency] || '$';
    const converted = (priceUSD * rate).toFixed(2);
    return `${symbol}${converted}`;
  },

  // Filter Catalog Actions
  filterByCategory(catId) {
    this.state.activeCategory = catId;
    this.applyFilters();
  },

  async applyFilters() {
    const search = this.state.searchQuery;
    const category = this.state.activeCategory;
    const maxPrice = document.getElementById('priceRangeSlider') ? document.getElementById('priceRangeSlider').value : 500;
    const sort = document.getElementById('sortSelect') ? document.getElementById('sortSelect').value : 'newest';

    const res = await window.AuraAPI.getProducts({
      search,
      category,
      maxPrice,
      sort
    });

    if (res.success) {
      this.state.products = res.products;
      window.AuraProducts.renderProductCards(this.state.products);
    }
  },

  // Add Item to Shopping Cart
  async addToCart(productId, quantity = 1, color = '', size = '') {
    const res = await window.AuraAPI.addToCart(productId, quantity, color, size);
    if (res.success) {
      this.state.cart = res.cart;
      window.AuraCart.renderCartDrawer(this.state.cart, this.state.appliedCoupon);
      window.AuraUI.showToast(res.message, 'success');
    }
  },

  // Update Cart Quantity
  async updateCartQty(cartItemId, quantity) {
    const res = await window.AuraAPI.updateCartItem(cartItemId, quantity);
    if (res.success) {
      this.state.cart = res.cart;
      window.AuraCart.renderCartDrawer(this.state.cart, this.state.appliedCoupon);
    }
  },

  // Remove Cart Item
  async removeCartItem(cartItemId) {
    const res = await window.AuraAPI.removeCartItem(cartItemId);
    if (res.success) {
      this.state.cart = res.cart;
      window.AuraCart.renderCartDrawer(this.state.cart, this.state.appliedCoupon);
      window.AuraUI.showToast('Item removed from cart', 'info');
    }
  },

  // Toggle Wishlist
  async toggleWishlist(productId) {
    const res = await window.AuraAPI.toggleWishlist(productId);
    if (res.success) {
      this.state.wishlist = res.wishlist;
      const countEl = document.getElementById('wishlistCount');
      if (countEl) countEl.innerText = this.state.wishlist.length;
      window.AuraProducts.renderProductCards(this.state.products);
      window.AuraUI.showToast(res.message, res.isAdded ? 'success' : 'info');
    }
  },

  // Cart Drawer Toggle
  toggleCartDrawer(show = true) {
    const drawer = document.getElementById('cartDrawer');
    if (drawer) {
      if (show) drawer.classList.add('active');
      else drawer.classList.remove('active');
    }
  },

  // Modal Controllers
  async openProductModal(productId) {
    const res = await window.AuraAPI.getProductDetails(productId);
    if (res.success) {
      window.AuraProducts.renderProductModalContent(res.product, res.relatedProducts, res.reviews);
      window.AuraUI.openModal('productModal');
    }
  },

  closeModal(modalId) {
    window.AuraUI.closeModal(modalId);
  },

  // Bind Event Listeners
  bindEvents() {
    // Theme Toggle
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('auramart_theme', next);
        this.updateThemeIcon(next);
      });
    }

    // Currency Switcher
    const currencySelect = document.getElementById('currencySelect');
    if (currencySelect) {
      currencySelect.addEventListener('change', (e) => {
        this.state.activeCurrency = e.target.value;
        window.AuraProducts.renderProductCards(this.state.products);
        window.AuraCart.renderCartDrawer(this.state.cart, this.state.appliedCoupon);
      });
    }

    // Cart Toggle
    const cartBtn = document.getElementById('cartToggleBtn');
    if (cartBtn) {
      cartBtn.addEventListener('click', () => this.toggleCartDrawer(true));
    }

    // User Account Menu / Dashboard
    const userBtn = document.getElementById('userMenuBtn');
    if (userBtn) {
      userBtn.addEventListener('click', () => {
        if (!this.state.user) {
          window.AuraUI.openModal('authModal');
        } else {
          window.AuraUserDashboard.renderDashboardModal();
          window.AuraUI.openModal('userDashboardModal');
        }
      });
    }

    // Admin Dashboard Button
    const adminBtn = document.getElementById('adminViewBtn');
    if (adminBtn) {
      adminBtn.addEventListener('click', () => {
        window.AuraAdmin.renderAdminModal();
        window.AuraUI.openModal('adminModal');
      });
    }

    // Progress Dashboard Button
    const progressBtn = document.getElementById('progressDashboardBtn');
    if (progressBtn) {
      progressBtn.addEventListener('click', () => {
        window.AuraProgress.render();
        window.AuraUI.openModal('progressModal');
      });
    }

    // Search Autocomplete
    const searchInput = document.getElementById('searchInput');
    const suggestionsDropdown = document.getElementById('searchSuggestions');
    if (searchInput && suggestionsDropdown) {
      searchInput.addEventListener('input', async (e) => {
        const query = e.target.value.trim();
        this.state.searchQuery = query;

        if (query.length >= 2) {
          const res = await window.AuraAPI.getSearchSuggestions(query);
          if (res.suggestions && res.suggestions.length > 0) {
            suggestionsDropdown.innerHTML = res.suggestions.map(s => `
              <div class="suggestion-item" onclick="window.AuraApp.openProductModal('${s.id}')">
                <img src="${s.image}">
                <div>
                  <div style="font-weight:600;">${s.name}</div>
                  <div style="font-size:0.8rem; color:var(--text-muted);">${s.category} • ${this.formatPrice(s.price)}</div>
                </div>
              </div>
            `).join('');
            suggestionsDropdown.classList.add('active');
          } else {
            suggestionsDropdown.classList.remove('active');
          }
        } else {
          suggestionsDropdown.classList.remove('active');
        }

        this.applyFilters();
      });
    }

    // Voice Search Simulation
    const voiceBtn = document.getElementById('voiceSearchBtn');
    if (voiceBtn) {
      voiceBtn.addEventListener('click', () => {
        window.AuraUI.showToast('🎙️ Listening... (Voice Search Activated)', 'info');
        setTimeout(() => {
          if (searchInput) searchInput.value = 'Headphones';
          this.state.searchQuery = 'Headphones';
          this.applyFilters();
          window.AuraUI.showToast('Showing results for "Headphones"', 'success');
        }, 1800);
      });
    }

    // View Mode Toggles (Grid / List)
    const gridBtn = document.getElementById('gridViewBtn');
    const listBtn = document.getElementById('listViewBtn');
    if (gridBtn && listBtn) {
      gridBtn.addEventListener('click', () => {
        window.AuraProducts.activeViewMode = 'grid';
        gridBtn.classList.add('active');
        listBtn.classList.remove('active');
        window.AuraProducts.renderProductCards(this.state.products);
      });
      listBtn.addEventListener('click', () => {
        window.AuraProducts.activeViewMode = 'list';
        listBtn.classList.add('active');
        gridBtn.classList.remove('active');
        window.AuraProducts.renderProductCards(this.state.products);
      });
    }

    // Price Range Slider
    const rangeSlider = document.getElementById('priceRangeSlider');
    const rangeLabel = document.getElementById('priceRangeLabel');
    if (rangeSlider && rangeLabel) {
      rangeSlider.addEventListener('input', (e) => {
        rangeLabel.innerText = e.target.value;
        this.applyFilters();
      });
    }

    // Sort Selector
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', () => this.applyFilters());
    }

    // Apply Coupon Code
    const applyCouponBtn = document.getElementById('applyCouponBtn');
    if (applyCouponBtn) {
      applyCouponBtn.addEventListener('click', async () => {
        const input = document.getElementById('couponInput');
        if (!input || !input.value.trim()) return;

        const res = await window.AuraAPI.applyCoupon(input.value.trim());
        if (res.success) {
          this.state.appliedCoupon = res.coupon;
          window.AuraCart.renderCartDrawer(this.state.cart, this.state.appliedCoupon);
          window.AuraUI.showToast(res.message, 'success');
        } else {
          window.AuraUI.showToast(res.message, 'error');
        }
      });
    }

    // Proceed to Checkout
    const checkoutBtn = document.getElementById('checkoutTriggerBtn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        if (this.state.cart.length === 0) {
          window.AuraUI.showToast('Your cart is empty!', 'error');
          return;
        }
        this.toggleCartDrawer(false);
        window.AuraCheckout.currentStep = 1;
        window.AuraCheckout.renderCheckoutModal(this.state.cart, this.state.user);
        window.AuraUI.openModal('checkoutModal');
      });
    }

    // Auth Form Login/Register Toggle
    const authToggleLink = document.getElementById('authToggleLink');
    if (authToggleLink) {
      let isLoginMode = true;
      authToggleLink.addEventListener('click', (e) => {
        e.preventDefault();
        isLoginMode = !isLoginMode;
        document.getElementById('authModalTitle').innerText = isLoginMode ? 'Sign In' : 'Create Account';
        document.getElementById('nameFieldGroup').style.display = isLoginMode ? 'none' : 'block';
        document.getElementById('authSubmitBtn').innerText = isLoginMode ? 'Login' : 'Register';
        document.getElementById('authToggleText').innerText = isLoginMode ? "Don't have an account?" : "Already have an account?";
        authToggleLink.innerText = isLoginMode ? 'Register Now' : 'Sign In';
      });
    }

    // Auth Form Submission
    const authForm = document.getElementById('authForm');
    if (authForm) {
      authForm.addEventListener('click', (e) => {
        if (e.target.id === 'authSubmitBtn') {
          e.preventDefault();
          const email = document.getElementById('authEmail').value;
          const password = document.getElementById('authPassword').value;
          const name = document.getElementById('authName').value;
          const isLogin = document.getElementById('authModalTitle').innerText === 'Sign In';

          if (isLogin) {
            window.AuraAPI.login(email, password).then(res => {
              if (res.success) {
                this.state.user = res.user;
                window.AuraAPI.setToken(res.token);
                window.AuraUI.showToast(`Welcome back, ${res.user.name}!`, 'success');
                window.AuraUI.closeModal('authModal');
              } else {
                window.AuraUI.showToast(res.message, 'error');
              }
            });
          } else {
            window.AuraAPI.register({ name, email, password }).then(res => {
              if (res.success) {
                this.state.user = res.user;
                window.AuraAPI.setToken(res.token);
                window.AuraUI.showToast('Account created successfully!', 'success');
                window.AuraUI.closeModal('authModal');
              } else {
                window.AuraUI.showToast(res.message, 'error');
              }
            });
          }
        }
      });
    }
  },

  updateThemeIcon(theme) {
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.innerHTML = theme === 'dark' ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
    }
  },

  // Live Flash Sale Timer countdown loop
  startFlashTimer() {
    let seconds = 8 * 3600 + 42 * 60 + 19;
    setInterval(() => {
      if (seconds <= 0) return;
      seconds--;

      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;

      const hEl = document.getElementById('timerHours');
      const mEl = document.getElementById('timerMins');
      const sEl = document.getElementById('timerSecs');

      if (hEl) hEl.innerText = h.toString().padStart(2, '0');
      if (mEl) mEl.innerText = m.toString().padStart(2, '0');
      if (sEl) sEl.innerText = s.toString().padStart(2, '0');
    }, 1000);
  }
};

// Auto Start App on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  window.AuraApp.init();
});
