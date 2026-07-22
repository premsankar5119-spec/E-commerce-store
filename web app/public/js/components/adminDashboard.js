/**
 * AuraMart Admin Dashboard Component
 * Chart.js Telemetry, Product Inventory Management, Order Status Modifier
 */

window.AuraAdmin = {
  salesChartInstance: null,

  async renderAdminModal() {
    const body = document.getElementById('adminModalBody');
    if (!body) return;

    const res = await window.AuraAPI.getAdminStats();
    if (!res.success) {
      window.AuraUI.showToast('Failed to load admin analytics.', 'error');
      return;
    }

    const { stats, recentOrders, lowStockProducts } = res;

    body.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
        <h2 style="font-family: var(--font-heading);"><i class="fa-solid fa-chart-line" style="color: var(--accent-primary);"></i> Admin Telemetry Control Center</h2>
        <button class="btn-primary" onclick="window.AuraAdmin.openAddProductForm()"><i class="fa-solid fa-plus"></i> Add New Product</button>
      </div>

      <!-- Overview Metric Cards -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 30px;">
        <div class="glass-panel" style="padding: 20px;">
          <span style="color: var(--text-muted); font-size: 0.85rem;">Gross Revenue</span>
          <h3 style="font-size: 1.8rem; font-weight: 800; color: var(--success);">$${stats.totalRevenue.toLocaleString()}</h3>
        </div>
        <div class="glass-panel" style="padding: 20px;">
          <span style="color: var(--text-muted); font-size: 0.85rem;">Total Orders</span>
          <h3 style="font-size: 1.8rem; font-weight: 800; color: var(--accent-primary);">${stats.totalOrders}</h3>
        </div>
        <div class="glass-panel" style="padding: 20px;">
          <span style="color: var(--text-muted); font-size: 0.85rem;">Active Products</span>
          <h3 style="font-size: 1.8rem; font-weight: 800;">${stats.totalProducts}</h3>
        </div>
        <div class="glass-panel" style="padding: 20px;">
          <span style="color: var(--text-muted); font-size: 0.85rem;">Total Customers</span>
          <h3 style="font-size: 1.8rem; font-weight: 800;">${stats.totalCustomers}</h3>
        </div>
      </div>

      <!-- Chart.js Revenue Trend Canvas -->
      <div class="glass-panel" style="padding: 24px; margin-bottom: 30px;">
        <h3 style="font-family: var(--font-heading); margin-bottom: 16px;">Monthly Sales & Order Volume</h3>
        <div style="height: 280px; position: relative;">
          <canvas id="adminSalesChart"></canvas>
        </div>
      </div>

      <!-- Recent Orders Table -->
      <div class="glass-panel" style="padding: 24px;">
        <h3 style="font-family: var(--font-heading); margin-bottom: 16px;">Recent Orders</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="text-align: left; border-bottom: 1px solid var(--border-glass);">
              <th style="padding: 10px;">Order ID</th>
              <th style="padding: 10px;">Customer</th>
              <th style="padding: 10px;">Total</th>
              <th style="padding: 10px;">Status</th>
              <th style="padding: 10px;">Action</th>
            </tr>
          </thead>
          <tbody>
            ${recentOrders.map(o => `
              <tr style="border-bottom: 1px solid var(--border-subtle);">
                <td style="padding: 10px; font-weight: 700;">#${o.id}</td>
                <td style="padding: 10px;">${o.customerName}</td>
                <td style="padding: 10px; color: var(--accent-primary); font-weight: 700;">${window.AuraApp.formatPrice(o.total)}</td>
                <td style="padding: 10px;"><span class="product-badge">${o.status}</span></td>
                <td style="padding: 10px;">
                  <select class="nav-select" onchange="window.AuraAdmin.changeOrderStatus('${o.id}', this.value)">
                    <option value="Processing" ${o.status === 'Processing' ? 'selected' : ''}>Processing</option>
                    <option value="Shipped" ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="Out for Delivery" ${o.status === 'Out for Delivery' ? 'selected' : ''}>Out for Delivery</option>
                    <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                  </select>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    setTimeout(() => this.initChart(res.salesAnalytics), 100);
  },

  initChart(analytics) {
    const ctx = document.getElementById('adminSalesChart');
    if (!ctx) return;

    if (this.salesChartInstance) {
      this.salesChartInstance.destroy();
    }

    this.salesChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: analytics.labels,
        datasets: [
          {
            label: 'Monthly Revenue ($)',
            data: analytics.datasets[0].data,
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99, 102, 241, 0.15)',
            fill: true,
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#f8fafc' } }
        },
        scales: {
          x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
      }
    });
  },

  async changeOrderStatus(orderId, status) {
    const res = await window.AuraAPI.updateOrderStatus(orderId, status);
    if (res.success) {
      window.AuraUI.showToast(`Order status updated to ${status}!`, 'success');
    }
  },

  openAddProductForm() {
    const modalBody = document.getElementById('adminModalBody');
    if (!modalBody) return;

    modalBody.innerHTML = `
      <h2 style="font-family: var(--font-heading); margin-bottom: 20px;">Add New Inventory Product</h2>
      <form onsubmit="window.AuraAdmin.submitNewProduct(event)">
        <div style="margin-bottom: 12px;">
          <label style="display:block; margin-bottom: 4px;">Product Title</label>
          <input type="text" id="newProdName" required style="width:100%; padding:10px; background: var(--bg-tertiary); border: 1px solid var(--border-glass); color: var(--text-primary); border-radius: var(--radius-sm);">
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
          <div>
            <label style="display:block; margin-bottom: 4px;">Price ($)</label>
            <input type="number" step="0.01" id="newProdPrice" required style="width:100%; padding:10px; background: var(--bg-tertiary); border: 1px solid var(--border-glass); color: var(--text-primary); border-radius: var(--radius-sm);">
          </div>
          <div>
            <label style="display:block; margin-bottom: 4px;">Category</label>
            <select id="newProdCat" class="nav-select" style="width:100%; padding:10px;">
              <option value="cat_electronics">Electronics</option>
              <option value="cat_audio">Audio & Acoustics</option>
              <option value="cat_fashion">Fashion & Wearables</option>
              <option value="cat_home">Smart Home</option>
            </select>
          </div>
        </div>
        <div style="margin-bottom: 20px;">
          <label style="display:block; margin-bottom: 4px;">Description</label>
          <textarea id="newProdDesc" rows="3" style="width:100%; padding:10px; background: var(--bg-tertiary); border: 1px solid var(--border-glass); color: var(--text-primary); border-radius: var(--radius-sm);"></textarea>
        </div>
        <button type="submit" class="btn-primary">Save Product</button>
        <button type="button" class="btn-primary" style="background: var(--bg-tertiary); margin-left: 10px;" onclick="window.AuraAdmin.renderAdminModal()">Cancel</button>
      </form>
    `;
  },

  async submitNewProduct(e) {
    e.preventDefault();
    const name = document.getElementById('newProdName').value;
    const price = document.getElementById('newProdPrice').value;
    const categoryId = document.getElementById('newProdCat').value;
    const description = document.getElementById('newProdDesc').value;

    const res = await window.AuraAPI.addAdminProduct({ name, price, categoryId, description });
    if (res.success) {
      window.AuraUI.showToast('New product added to catalog!', 'success');
      await window.AuraApp.loadCatalog();
      this.renderAdminModal();
    }
  }
};
