/**
 * AuraMart REST API Client Module
 * Communicates with backend Express routes with fallback state handling
 */

const API_BASE = '/api';

window.AuraAPI = {
  // Token helper
  getToken() {
    return localStorage.getItem('auramart_token') || '';
  },

  setToken(token) {
    localStorage.setItem('auramart_token', token);
  },

  clearToken() {
    localStorage.removeItem('auramart_token');
  },

  // Generic fetch wrapper
  async fetchJson(url, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, { ...options, headers });
      const data = await response.json();
      return data;
    } catch (err) {
      console.warn(`API call failed for ${url}, fallback to mock response:`, err);
      return { success: false, message: 'Network connection issue.' };
    }
  },

  // Auth endpoints
  async login(email, password) {
    return this.fetchJson(`${API_BASE}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  },

  async register(userData) {
    return this.fetchJson(`${API_BASE}/auth/register`, {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  },

  async getMe() {
    return this.fetchJson(`${API_BASE}/auth/me`);
  },

  // Products
  async getProducts(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.fetchJson(`${API_BASE}/products?${queryString}`);
  },

  async getSearchSuggestions(query) {
    return this.fetchJson(`${API_BASE}/products/search/suggestions?q=${encodeURIComponent(query)}`);
  },

  async getCategories() {
    return this.fetchJson(`${API_BASE}/products/categories`);
  },

  async getProductDetails(id) {
    return this.fetchJson(`${API_BASE}/products/${id}`);
  },

  // Cart
  async getCart() {
    return this.fetchJson(`${API_BASE}/cart`);
  },

  async addToCart(productId, quantity = 1, color = '', size = '') {
    return this.fetchJson(`${API_BASE}/cart/add`, {
      method: 'POST',
      body: JSON.stringify({ productId, quantity, color, size })
    });
  },

  async updateCartItem(cartItemId, quantity) {
    return this.fetchJson(`${API_BASE}/cart/update`, {
      method: 'PUT',
      body: JSON.stringify({ cartItemId, quantity })
    });
  },

  async removeCartItem(cartItemId) {
    return this.fetchJson(`${API_BASE}/cart/remove/${cartItemId}`, {
      method: 'DELETE'
    });
  },

  async applyCoupon(code) {
    return this.fetchJson(`${API_BASE}/cart/apply-coupon`, {
      method: 'POST',
      body: JSON.stringify({ code })
    });
  },

  // Wishlist
  async getWishlist() {
    return this.fetchJson(`${API_BASE}/wishlist`);
  },

  async toggleWishlist(productId) {
    return this.fetchJson(`${API_BASE}/wishlist/toggle`, {
      method: 'POST',
      body: JSON.stringify({ productId })
    });
  },

  // Orders
  async placeOrder(orderData) {
    return this.fetchJson(`${API_BASE}/orders`, {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  },

  async getOrders() {
    return this.fetchJson(`${API_BASE}/orders`);
  },

  async getOrderDetails(id) {
    return this.fetchJson(`${API_BASE}/orders/${id}`);
  },

  // Reviews
  async submitReview(reviewData) {
    return this.fetchJson(`${API_BASE}/reviews`, {
      method: 'POST',
      body: JSON.stringify(reviewData)
    });
  },

  // Admin
  async getAdminStats() {
    return this.fetchJson(`${API_BASE}/admin/dashboard`);
  },

  async addAdminProduct(productData) {
    return this.fetchJson(`${API_BASE}/admin/products`, {
      method: 'POST',
      body: JSON.stringify(productData)
    });
  },

  async updateOrderStatus(orderId, status) {
    return this.fetchJson(`${API_BASE}/admin/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
  }
};
