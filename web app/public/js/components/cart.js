/**
 * AuraMart Cart Drawer Component
 * Cart items drawer rendering, quantity modifier, coupon calculator
 */

window.AuraCart = {
  renderCartDrawer(cart, appliedCoupon = null) {
    const container = document.getElementById('cartDrawerItems');
    const badgeCount = document.getElementById('cartCount');
    const subtotalEl = document.getElementById('cartSubtotal');
    const discountEl = document.getElementById('cartDiscount');
    const totalEl = document.getElementById('cartTotal');

    const totalItemCount = cart.reduce((acc, i) => acc + i.quantity, 0);
    if (badgeCount) badgeCount.innerText = totalItemCount;

    let subtotal = 0;
    cart.forEach(item => {
      subtotal += item.price * item.quantity;
    });

    let discount = 0;
    if (appliedCoupon) {
      discount = (subtotal * (appliedCoupon.discountPercent / 100));
    }

    const total = subtotal - discount;

    if (subtotalEl) subtotalEl.innerText = window.AuraApp.formatPrice(subtotal);
    if (discountEl) discountEl.innerText = `-${window.AuraApp.formatPrice(discount)}`;
    if (totalEl) totalEl.innerText = window.AuraApp.formatPrice(total);

    if (!container) return;

    if (cart.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 60px 20px;">
          <i class="fa-solid fa-cart-arrow-down" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 16px;"></i>
          <h4 style="font-family: var(--font-heading); margin-bottom: 8px;">Your Shopping Cart is Empty</h4>
          <p style="color: var(--text-secondary); font-size: 0.9rem;">Explore our catalog and add premium electronics to your bag!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-details">
          <h4 style="font-size: 0.95rem; font-weight: 600; line-height: 1.3; margin-bottom: 4px;">${item.name}</h4>
          <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 8px;">
            Variant: ${item.color} ${item.size !== 'Standard' ? `| ${item.size}` : ''}
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <strong style="color: var(--accent-primary); font-size: 1rem;">${window.AuraApp.formatPrice(item.price)}</strong>

            <!-- Quantity adjustment -->
            <div style="display: flex; align-items: center; background: var(--bg-tertiary); border: 1px solid var(--border-glass); border-radius: var(--radius-full); padding: 2px 8px;">
              <button class="icon-btn" style="width:24px; height:24px; border:none; font-size:0.75rem;" onclick="window.AuraApp.updateCartQty('${item.id}', ${item.quantity - 1})">-</button>
              <span style="font-size: 0.85rem; font-weight: 700; width: 24px; text-align: center;">${item.quantity}</span>
              <button class="icon-btn" style="width:24px; height:24px; border:none; font-size:0.75rem;" onclick="window.AuraApp.updateCartQty('${item.id}', ${item.quantity + 1})">+</button>
            </div>

            <button class="icon-btn" style="width:28px; height:28px; border:none; color:var(--danger);" onclick="window.AuraApp.removeCartItem('${item.id}')" title="Remove">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }
};
