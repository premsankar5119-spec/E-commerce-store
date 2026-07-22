/**
 * AuraMart User Dashboard Component
 * Profile management, order history timeline, wishlist, invoice download
 */

window.AuraUserDashboard = {
  activeTab: 'orders', // 'orders', 'profile', 'wishlist'

  async renderDashboardModal() {
    const body = document.getElementById('userDashboardBody');
    if (!body) return;

    const user = window.AuraApp.state.user || { name: 'Alex Morgan', email: 'alex@example.com', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80' };
    const ordersRes = await window.AuraAPI.getOrders();
    const orders = ordersRes.orders || [];

    body.innerHTML = `
      <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 24px; padding-bottom: 20px; border-bottom: 1px solid var(--border-subtle);">
        <img src="${user.avatar}" style="width: 70px; height: 70px; border-radius: 50%; object-fit: cover; border: 2px solid var(--accent-primary);">
        <div>
          <h2 style="font-family: var(--font-heading); margin-bottom: 4px;">Welcome back, ${user.name}!</h2>
          <p style="color: var(--text-muted); font-size: 0.9rem;">${user.email} • Customer Account</p>
        </div>
      </div>

      <!-- Tabs Header -->
      <div style="display: flex; gap: 12px; margin-bottom: 24px; border-bottom: 1px solid var(--border-subtle); padding-bottom: 12px;">
        <button class="nav-select ${this.activeTab === 'orders' ? 'active' : ''}" style="padding: 10px 20px; cursor: pointer;" onclick="window.AuraUserDashboard.activeTab = 'orders'; window.AuraUserDashboard.renderDashboardModal();">
          <i class="fa-solid fa-box-archive"></i> Order History (${orders.length})
        </button>
        <button class="nav-select ${this.activeTab === 'wishlist' ? 'active' : ''}" style="padding: 10px 20px; cursor: pointer;" onclick="window.AuraUserDashboard.activeTab = 'wishlist'; window.AuraUserDashboard.renderDashboardModal();">
          <i class="fa-solid fa-heart"></i> Saved Wishlist (${window.AuraApp.state.wishlist.length})
        </button>
        <button class="nav-select ${this.activeTab === 'profile' ? 'active' : ''}" style="padding: 10px 20px; cursor: pointer;" onclick="window.AuraUserDashboard.activeTab = 'profile'; window.AuraUserDashboard.renderDashboardModal();">
          <i class="fa-solid fa-user-gear"></i> Account Settings
        </button>
      </div>

      <!-- Tab Content -->
      <div>
        ${this.renderTabContent(orders, user)}
      </div>
    `;
  },

  renderTabContent(orders, user) {
    if (this.activeTab === 'orders') {
      if (orders.length === 0) {
        return `<p style="color: var(--text-muted); text-align: center; padding: 40px;">No past orders found.</p>`;
      }
      return `
        <div style="display: flex; flex-direction: column; gap: 16px;">
          ${orders.map(o => `
            <div class="glass-panel" style="padding: 20px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <div>
                  <strong style="font-size: 1.1rem;">Order #${o.id}</strong>
                  <div style="font-size: 0.82rem; color: var(--text-muted);">${new Date(o.date).toLocaleDateString()} • ${o.paymentMethod}</div>
                </div>
                <div style="text-align: right;">
                  <span class="product-badge" style="background: var(--accent-primary);">${o.status}</span>
                  <div style="font-weight: 800; font-size: 1.1rem; margin-top: 4px;" class="gradient-text">${window.AuraApp.formatPrice(o.total)}</div>
                </div>
              </div>

              <!-- Item Preview -->
              <div style="display: flex; gap: 12px; overflow-x: auto; margin-bottom: 16px; padding: 8px 0;">
                ${o.items.map(item => `
                  <img src="${item.image}" title="${item.productName}" style="width: 50px; height: 50px; object-fit: cover; border-radius: var(--radius-sm);">
                `).join('')}
              </div>

              <!-- Order Timeline Status -->
              <div style="display: flex; justify-content: space-between; margin-bottom: 16px; background: var(--bg-tertiary); padding: 12px; border-radius: var(--radius-sm);">
                ${o.timeline.map(t => `
                  <div style="text-align: center; font-size: 0.78rem;">
                    <i class="fa-solid ${t.done ? 'fa-circle-check' : 'fa-circle'}" style="color: ${t.done ? 'var(--success)' : 'var(--text-muted)'}"></i>
                    <div>${t.status}</div>
                  </div>
                `).join('')}
              </div>

              <div style="display: flex; gap: 12px; justify-content: flex-end;">
                <a href="/api/orders/${o.id}/invoice" target="_blank" class="btn-primary" style="padding: 8px 16px; font-size: 0.85rem;">
                  <i class="fa-solid fa-file-invoice"></i> Download Invoice
                </a>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (this.activeTab === 'wishlist') {
      const wishlist = window.AuraApp.state.wishlist;
      if (wishlist.length === 0) {
        return `<p style="color: var(--text-muted); text-align: center; padding: 40px;">Your wishlist is currently empty.</p>`;
      }
      return `
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px;">
          ${wishlist.map(w => `
            <div class="glass-panel" style="padding: 16px;">
              <img src="${w.image}" style="width: 100%; height: 140px; object-fit: cover; border-radius: 8px; margin-bottom: 10px;">
              <h4 style="font-size: 0.95rem; margin-bottom: 6px;">${w.name}</h4>
              <strong style="color: var(--accent-primary); display: block; margin-bottom: 10px;">${window.AuraApp.formatPrice(w.price)}</strong>
              <button class="add-cart-btn" style="width: 100%; justify-content: center;" onclick="window.AuraApp.addToCart('${w.productId}')">Add to Cart</button>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      return `
        <form onsubmit="event.preventDefault(); window.AuraUI.showToast('Profile updated!', 'success');">
          <div style="margin-bottom: 12px;">
            <label style="display: block; margin-bottom: 4px; font-size: 0.88rem;">Display Name</label>
            <input type="text" value="${user.name}" style="width: 100%; padding: 10px; background: var(--bg-tertiary); border: 1px solid var(--border-glass); color: var(--text-primary); border-radius: var(--radius-sm);">
          </div>
          <div style="margin-bottom: 12px;">
            <label style="display: block; margin-bottom: 4px; font-size: 0.88rem;">Email</label>
            <input type="email" value="${user.email}" disabled style="width: 100%; padding: 10px; background: var(--bg-tertiary); border: 1px solid var(--border-glass); color: var(--text-muted); border-radius: var(--radius-sm);">
          </div>
          <button type="submit" class="btn-primary">Save Profile Changes</button>
        </form>
      `;
    }
  }
};
