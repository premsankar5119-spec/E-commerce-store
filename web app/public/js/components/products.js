/**
 * AuraMart Product Component Engine
 * Product grid/list rendering, quick view modal, specifications, reviews, price filters
 */

window.AuraProducts = {
  activeViewMode: 'grid', // 'grid' or 'list'

  // Render product catalog cards
  renderProductCards(products, containerId = 'productsContainer') {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!products || products.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
          <i class="fa-solid fa-box-open" style="font-size: 3.5rem; color: var(--text-muted); margin-bottom: 16px;"></i>
          <h3 style="font-family: var(--font-heading); margin-bottom: 8px;">No Products Found</h3>
          <p style="color: var(--text-secondary);">Try adjusting your search keywords or price filters.</p>
        </div>
      `;
      return;
    }

    container.className = `products-grid ${this.activeViewMode === 'list' ? 'list-view' : ''}`;

    container.innerHTML = products.map(p => {
      const isWishlisted = window.AuraApp && window.AuraApp.state.wishlist.some(w => w.productId === p.id);

      return `
        <div class="glass-panel product-card" data-id="${p.id}">
          <div class="product-thumb">
            <img src="${p.images[0]}" alt="${p.name}" loading="lazy">
            <div class="product-badges">
              ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
              ${p.discountPercent ? `<span class="product-badge" style="background: var(--accent-secondary);">${p.discountPercent}% OFF</span>` : ''}
            </div>
            <div class="product-actions-hover">
              <button class="icon-btn" onclick="window.AuraApp.toggleWishlist('${p.id}')" title="Wishlist">
                <i class="${isWishlisted ? 'fa-solid' : 'fa-regular'} fa-heart" style="${isWishlisted ? 'color: var(--accent-secondary);' : ''}"></i>
              </button>
              <button class="icon-btn" onclick="window.AuraApp.openProductModal('${p.id}')" title="Quick View">
                <i class="fa-solid fa-eye"></i>
              </button>
            </div>
          </div>

          <div class="product-body">
            <span class="product-category">${p.categoryName}</span>
            <a href="#" class="product-name" onclick="event.preventDefault(); window.AuraApp.openProductModal('${p.id}')">${p.name}</a>

            <div class="product-rating">
              <div>${this.renderStarRating(p.rating)}</div>
              <span>(${p.reviewCount})</span>
            </div>

            <div class="product-price-row">
              <div>
                <span class="price-tag">${window.AuraApp.formatPrice(p.price)}</span>
                ${p.originalPrice ? `<span class="original-price">${window.AuraApp.formatPrice(p.originalPrice)}</span>` : ''}
              </div>
              <button class="add-cart-btn" onclick="window.AuraApp.addToCart('${p.id}')">
                <i class="fa-solid fa-cart-plus"></i> Add
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  // Helper for star rating HTML
  renderStarRating(rating) {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    let starsHtml = '';

    for (let i = 0; i < fullStars; i++) {
      starsHtml += '<i class="fa-solid fa-star"></i>';
    }
    if (hasHalf) {
      starsHtml += '<i class="fa-solid fa-star-half-stroke"></i>';
    }
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      starsHtml += '<i class="fa-regular fa-star"></i>';
    }
    return starsHtml;
  },

  // Render Category filter list
  renderCategoriesGrid(categories) {
    const grid = document.getElementById('categoriesGrid');
    const filterList = document.getElementById('categoryFilterList');

    if (grid) {
      grid.innerHTML = categories.map(cat => `
        <div class="glass-panel category-card" onclick="window.AuraApp.filterByCategory('${cat.id}')">
          <i class="fa-solid ${cat.icon}"></i>
          <h3 style="font-size: 1.1rem; font-family: var(--font-heading); margin-bottom: 4px;">${cat.name}</h3>
          <span style="color: var(--text-muted); font-size: 0.85rem;">Shop Collection →</span>
        </div>
      `).join('');
    }

    if (filterList) {
      filterList.innerHTML = `
        <div style="margin-bottom: 8px;">
          <label style="cursor: pointer; display: flex; align-items: center; gap: 8px;">
            <input type="radio" name="catFilter" value="all" checked onchange="window.AuraApp.filterByCategory('all')">
            <span>All Categories</span>
          </label>
        </div>
        ${categories.map(cat => `
          <div style="margin-bottom: 8px;">
            <label style="cursor: pointer; display: flex; align-items: center; gap: 8px;">
              <input type="radio" name="catFilter" value="${cat.id}" onchange="window.AuraApp.filterByCategory('${cat.id}')">
              <span>${cat.name}</span>
            </label>
          </div>
        `).join('')}
      `;
    }
  },

  // Render Product Quick View Modal HTML
  renderProductModalContent(product, relatedProducts = [], reviews = []) {
    const modalBody = document.getElementById('productModalBody');
    if (!modalBody) return;

    modalBody.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 32px;">
        <!-- Left: Image Gallery -->
        <div>
          <div style="width: 100%; height: 360px; border-radius: var(--radius-md); overflow: hidden; background: #000; margin-bottom: 16px;">
            <img id="mainGalleryImg" src="${product.images[0]}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s ease;">
          </div>
          <div style="display: flex; gap: 12px; overflow-x: auto;">
            ${product.images.map((img, i) => `
              <img src="${img}" style="width: 70px; height: 70px; object-fit: cover; border-radius: var(--radius-sm); cursor: pointer; border: 2px solid ${i === 0 ? 'var(--accent-primary)' : 'transparent'};" onclick="document.getElementById('mainGalleryImg').src = '${img}'">
            `).join('')}
          </div>
        </div>

        <!-- Right: Product Details -->
        <div>
          <span class="product-category">${product.categoryName} • SKU: ${product.sku}</span>
          <h2 style="font-family: var(--font-heading); font-size: 1.8rem; margin: 8px 0;">${product.name}</h2>

          <div class="product-rating" style="margin-bottom: 16px;">
            ${this.renderStarRating(product.rating)}
            <span>${product.rating} (${product.reviewCount} customer reviews)</span>
          </div>

          <div style="font-size: 2rem; font-weight: 800; margin-bottom: 16px;" class="gradient-text">
            ${window.AuraApp.formatPrice(product.price)}
            ${product.originalPrice ? `<span class="original-price" style="font-size: 1.2rem; font-weight: 400;">${window.AuraApp.formatPrice(product.originalPrice)}</span>` : ''}
          </div>

          <p style="color: var(--text-secondary); margin-bottom: 24px;">${product.description}</p>

          <!-- Color Selector -->
          ${product.colors ? `
            <div style="margin-bottom: 20px;">
              <label style="display: block; font-weight: 600; margin-bottom: 8px;">Select Color:</label>
              <div style="display: flex; gap: 10px;" id="modalColorOptions">
                ${product.colors.map((c, i) => `
                  <button class="nav-select ${i === 0 ? 'active' : ''}" style="padding: 8px 16px; cursor: pointer;" onclick="document.querySelectorAll('#modalColorOptions button').forEach(b => b.classList.remove('active')); this.classList.add('active');">${c}</button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Size Selector -->
          ${product.sizes ? `
            <div style="margin-bottom: 24px;">
              <label style="display: block; font-weight: 600; margin-bottom: 8px;">Select Size / Variant:</label>
              <div style="display: flex; gap: 10px;" id="modalSizeOptions">
                ${product.sizes.map((s, i) => `
                  <button class="nav-select ${i === 0 ? 'active' : ''}" style="padding: 8px 16px; cursor: pointer;" onclick="document.querySelectorAll('#modalSizeOptions button').forEach(b => b.classList.remove('active')); this.classList.add('active');">${s}</button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div style="display: flex; gap: 16px; align-items: center;">
            <div style="display: flex; align-items: center; background: var(--bg-tertiary); border: 1px solid var(--border-glass); border-radius: var(--radius-full); padding: 4px 12px;">
              <button class="icon-btn" style="width:30px; height:30px; border:none;" onclick="const qty = document.getElementById('modalQtyInput'); if (parseInt(qty.value) > 1) qty.value = parseInt(qty.value) - 1;">-</button>
              <input type="number" id="modalQtyInput" value="1" min="1" max="${product.stock}" style="width: 40px; text-align: center; background: transparent; border: none; color: var(--text-primary); font-weight: 700;">
              <button class="icon-btn" style="width:30px; height:30px; border:none;" onclick="const qty = document.getElementById('modalQtyInput'); qty.value = parseInt(qty.value) + 1;">+</button>
            </div>

            <button class="btn-primary" style="flex:1; justify-content: center;" onclick="
              const qty = parseInt(document.getElementById('modalQtyInput').value) || 1;
              const colorBtn = document.querySelector('#modalColorOptions .active');
              const sizeBtn = document.querySelector('#modalSizeOptions .active');
              window.AuraApp.addToCart('${product.id}', qty, colorBtn ? colorBtn.innerText : '', sizeBtn ? sizeBtn.innerText : '');
              window.AuraUI.closeModal('productModal');
            ">
              <i class="fa-solid fa-cart-plus"></i> Add to Shopping Cart
            </button>
          </div>
        </div>
      </div>

      <!-- Specifications Table -->
      <div style="margin-top: 40px; padding-top: 30px; border-top: 1px solid var(--border-subtle);">
        <h3 style="font-family: var(--font-heading); margin-bottom: 16px;">Technical Specifications</h3>
        <table style="width: 100%; border-collapse: collapse;">
          ${Object.entries(product.specifications || {}).map(([k, v]) => `
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid var(--border-subtle); color: var(--text-muted); width: 40%; font-weight: 600;">${k}</td>
              <td style="padding: 10px; border-bottom: 1px solid var(--border-subtle);">${v}</td>
            </tr>
          `).join('')}
        </table>
      </div>

      <!-- Reviews Section -->
      <div style="margin-top: 40px;">
        <h3 style="font-family: var(--font-heading); margin-bottom: 20px;">Customer Reviews (${reviews.length})</h3>
        <div style="display: flex; flex-direction: column; gap: 16px;">
          ${reviews.map(r => `
            <div class="glass-panel" style="padding: 16px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                  <img src="${r.userAvatar}" style="width: 36px; height: 36px; border-radius: 50%;">
                  <strong>${r.userName}</strong>
                </div>
                <span style="color: var(--text-muted); font-size: 0.85rem;">${r.date}</span>
              </div>
              <div class="product-rating" style="margin-bottom: 6px;">${this.renderStarRating(r.rating)}</div>
              <h5 style="margin-bottom: 4px;">${r.title}</h5>
              <p style="color: var(--text-secondary); font-size: 0.95rem;">${r.comment}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
};
