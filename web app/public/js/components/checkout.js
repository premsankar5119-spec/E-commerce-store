/**
 * AuraMart Checkout Wizard Component
 * Multi-step checkout flow, payment mock validation, order summary & invoice trigger
 */

window.AuraCheckout = {
  currentStep: 1,
  selectedPayment: 'card',

  renderCheckoutModal(cart, user) {
    const modalBody = document.getElementById('checkoutModalBody');
    if (!modalBody) return;

    let subtotal = 0;
    cart.forEach(i => subtotal += i.price * i.quantity);
    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    modalBody.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
        <h2 style="font-family: var(--font-heading);">Checkout Wizard</h2>
        <div style="display: flex; gap: 8px;">
          <span class="product-badge" style="${this.currentStep >= 1 ? 'background: var(--accent-primary)' : 'background: var(--bg-tertiary)'}">1. Address</span>
          <span class="product-badge" style="${this.currentStep >= 2 ? 'background: var(--accent-primary)' : 'background: var(--bg-tertiary)'}">2. Payment</span>
          <span class="product-badge" style="${this.currentStep >= 3 ? 'background: var(--accent-primary)' : 'background: var(--bg-tertiary)'}">3. Place Order</span>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 300px; gap: 24px;">
        <!-- Left: Form Step -->
        <div>
          ${this.renderStepContent(user)}
        </div>

        <!-- Right: Order Summary Sidebar -->
        <div class="glass-panel" style="padding: 20px; height: fit-content;">
          <h4 style="font-family: var(--font-heading); margin-bottom: 16px;">Order Summary</h4>
          <div style="max-height: 200px; overflow-y: auto; margin-bottom: 16px;">
            ${cart.map(i => `
              <div style="display: flex; gap: 10px; margin-bottom: 10px; font-size: 0.88rem;">
                <img src="${i.image}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;">
                <div style="flex:1;">
                  <div style="font-weight: 600; line-height: 1.2;">${i.name}</div>
                  <div style="color: var(--text-muted);">${i.quantity} x ${window.AuraApp.formatPrice(i.price)}</div>
                </div>
              </div>
            `).join('')}
          </div>
          <hr style="border: none; border-top: 1px solid var(--border-subtle); margin-bottom: 12px;">
          <div style="display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 6px;"><span>Subtotal:</span> <span>${window.AuraApp.formatPrice(subtotal)}</span></div>
          <div style="display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 6px;"><span>Estimated Tax:</span> <span>${window.AuraApp.formatPrice(tax)}</span></div>
          <div style="display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 12px;"><span>Shipping:</span> <span style="color: var(--success); font-weight: 700;">FREE</span></div>
          <div style="display: flex; justify-content: space-between; font-size: 1.2rem; font-weight: 800; color: var(--accent-primary);"><span>Total:</span> <span>${window.AuraApp.formatPrice(total)}</span></div>
        </div>
      </div>
    `;
  },

  renderStepContent(user) {
    if (this.currentStep === 1) {
      return `
        <h3 style="margin-bottom: 16px;">Shipping & Delivery Address</h3>
        <form id="checkoutAddressForm" onsubmit="event.preventDefault(); window.AuraCheckout.currentStep = 2; window.AuraCheckout.renderCheckoutModal(window.AuraApp.state.cart, window.AuraApp.state.user);">
          <div style="margin-bottom: 12px;">
            <label style="display: block; font-size: 0.88rem; margin-bottom: 4px;">Full Name</label>
            <input type="text" id="shipName" required value="${user ? user.name : 'Alex Morgan'}" style="width: 100%; padding: 10px; background: var(--bg-tertiary); border: 1px solid var(--border-glass); color: var(--text-primary); border-radius: var(--radius-sm);">
          </div>
          <div style="margin-bottom: 12px;">
            <label style="display: block; font-size: 0.88rem; margin-bottom: 4px;">Street Address</label>
            <input type="text" id="shipAddress" required value="742 Evergreen Terrace" style="width: 100%; padding: 10px; background: var(--bg-tertiary); border: 1px solid var(--border-glass); color: var(--text-primary); border-radius: var(--radius-sm);">
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
            <div>
              <label style="display: block; font-size: 0.88rem; margin-bottom: 4px;">City</label>
              <input type="text" id="shipCity" required value="Springfield" style="width: 100%; padding: 10px; background: var(--bg-tertiary); border: 1px solid var(--border-glass); color: var(--text-primary); border-radius: var(--radius-sm);">
            </div>
            <div>
              <label style="display: block; font-size: 0.88rem; margin-bottom: 4px;">Zip Code</label>
              <input type="text" id="shipZip" required value="97477" style="width: 100%; padding: 10px; background: var(--bg-tertiary); border: 1px solid var(--border-glass); color: var(--text-primary); border-radius: var(--radius-sm);">
            </div>
          </div>
          <button type="submit" class="btn-primary" style="width: 100%; justify-content: center;">Continue to Payment <i class="fa-solid fa-arrow-right"></i></button>
        </form>
      `;
    } else {
      return `
        <h3 style="margin-bottom: 16px;">Select Payment Method</h3>
        <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px;">
          <label class="glass-panel" style="padding: 14px; display: flex; align-items: center; gap: 12px; cursor: pointer;">
            <input type="radio" name="payMethod" value="card" checked onclick="window.AuraCheckout.selectedPayment = 'card';">
            <i class="fa-solid fa-credit-card" style="font-size: 1.4rem; color: var(--accent-primary);"></i>
            <div>
              <strong>Credit / Debit Card (Stripe Integrated)</strong>
              <div style="font-size: 0.8rem; color: var(--text-muted);">Visa, MasterCard, Amex</div>
            </div>
          </label>

          <label class="glass-panel" style="padding: 14px; display: flex; align-items: center; gap: 12px; cursor: pointer;">
            <input type="radio" name="payMethod" value="paypal" onclick="window.AuraCheckout.selectedPayment = 'paypal';">
            <i class="fa-brands fa-paypal" style="font-size: 1.4rem; color: #0070ba;"></i>
            <div>
              <strong>PayPal Express Checkout</strong>
              <div style="font-size: 0.8rem; color: var(--text-muted);">Instant 1-Click Pay</div>
            </div>
          </label>

          <label class="glass-panel" style="padding: 14px; display: flex; align-items: center; gap: 12px; cursor: pointer;">
            <input type="radio" name="payMethod" value="cod" onclick="window.AuraCheckout.selectedPayment = 'cod';">
            <i class="fa-solid fa-hand-holding-dollar" style="font-size: 1.4rem; color: var(--success);"></i>
            <div>
              <strong>Cash on Delivery (COD)</strong>
              <div style="font-size: 0.8rem; color: var(--text-muted);">Pay upon delivery</div>
            </div>
          </label>
        </div>

        <div style="display: flex; gap: 12px;">
          <button class="btn-primary" style="background: var(--bg-tertiary); color: var(--text-primary);" onclick="window.AuraCheckout.currentStep = 1; window.AuraCheckout.renderCheckoutModal(window.AuraApp.state.cart, window.AuraApp.state.user);">Back</button>
          <button class="btn-primary" style="flex:1; justify-content: center;" onclick="window.AuraCheckout.handleOrderSubmission()">Confirm & Pay <i class="fa-solid fa-check"></i></button>
        </div>
      `;
    }
  },

  async handleOrderSubmission() {
    const address = {
      fullName: document.getElementById('shipName') ? document.getElementById('shipName').value : 'Alex Morgan',
      addressLine: document.getElementById('shipAddress') ? document.getElementById('shipAddress').value : '742 Evergreen Terrace',
      city: document.getElementById('shipCity') ? document.getElementById('shipCity').value : 'Springfield',
      zipCode: document.getElementById('shipZip') ? document.getElementById('shipZip').value : '97477',
      country: 'United States'
    };

    window.AuraUI.showToast('Processing order & authorizing payment...', 'info');

    const res = await window.AuraAPI.placeOrder({
      items: window.AuraApp.state.cart,
      shippingAddress: address,
      paymentMethod: this.selectedPayment === 'card' ? 'Credit Card (Visa)' : (this.selectedPayment === 'paypal' ? 'PayPal' : 'Cash on Delivery')
    });

    if (res.success) {
      window.AuraUI.showToast('🎉 Order placed successfully!', 'success');
      window.AuraApp.state.cart = [];
      window.AuraCart.renderCartDrawer([]);
      window.AuraUI.closeModal('checkoutModal');

      // Open Invoice preview
      window.open(`/api/orders/${res.order.id}/invoice`, '_blank');
    }
  }
};
