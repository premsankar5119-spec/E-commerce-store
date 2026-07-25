/**
 * Core Application Controller
 * Handles client-side routing, state mutations (Cart & Wishlist),
 * search interactions, checkout steps, review posts, and admin CRUD modals.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial Render of Global Header and Footer
    renderHeader();
    renderFooter();

    // 2. Global State Event Delegates (Cart & Wishlist clicks on product cards)
    initGlobalDelegates();

    // 3. Router logic: run code for the active page
    if (document.getElementById('home-page-container')) {
        initHomePage();
    } else if (document.getElementById('product-page-container')) {
        initProductPage();
    } else if (document.getElementById('cart-page-container')) {
        initCartPage();
    } else if (document.getElementById('dashboard-page-container')) {
        initDashboardPage();
    } else if (document.getElementById('admin-page-container')) {
        initAdminPage();
    }

    // 4. Global Search Suggestions Overlay
    initSearchOverlay();

    // 5. Initialize AOS (Animate On Scroll) if loaded
    if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 800, once: true });
    }
});

/* ==========================================================================
   Global Cart & Wishlist Operations
   ========================================================================== */
function initGlobalDelegates() {
    // Click delegate for quick Add to Cart
    document.body.addEventListener('click', async (e) => {
        const addBtn = e.target.closest('.product-card-add-btn');
        if (addBtn) {
            e.preventDefault();
            const pId = parseInt(addBtn.dataset.id);
            try {
                const res = await API.getProduct(pId);
                const p = res.product;
                addToCart({
                    id: p.id,
                    name: p.name,
                    price: p.price * (1 - p.discount/100),
                    image: p.images.split(',')[0],
                    color: p.specs.Colors ? p.specs.Colors.split(',')[0].trim() : 'Standard',
                    size: p.specs.Sizes ? p.specs.Sizes.split(',')[0].trim() : 'Default',
                    quantity: 1
                });
            } catch (err) {
                showToast('Failed to add product to cart', 'error');
            }
        }

        // Click delegate for Wishlist toggles
        const wishBtn = e.target.closest('.product-wishlist-btn');
        if (wishBtn) {
            e.preventDefault();
            const pId = parseInt(wishBtn.dataset.id);
            toggleWishlist(pId, wishBtn);
        }
    });
}

function addToCart(item) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if item with matching color/size exists
    const matchIndex = cart.findIndex(c => c.id === item.id && c.color === item.color && c.size === item.size);
    if (matchIndex !== -1) {
        cart[matchIndex].quantity += item.quantity;
    } else {
        cart.push(item);
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    showToast(`Added '${item.name}' to shopping cart!`, 'success');
    
    // Refresh header bag count
    const badge = document.getElementById('cart-badge-count');
    if (badge) {
        const count = cart.reduce((sum, i) => sum + i.quantity, 0);
        badge.textContent = count;
        badge.style.display = 'flex';
    }
}

function toggleWishlist(productId, btnElement) {
    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    const index = wishlist.indexOf(productId);
    
    if (index === -1) {
        wishlist.push(productId);
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        showToast('Item added to wishlist!', 'success');
        btnElement.classList.add('active');
        btnElement.querySelector('i').className = 'fas fa-heart';
    } else {
        wishlist.splice(index, 1);
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        showToast('Item removed from wishlist', 'info');
        btnElement.classList.remove('active');
        btnElement.querySelector('i').className = 'far fa-heart';
    }
}

/* ==========================================================================
   Page Controller: Home Page
   ========================================================================== */
async function initHomePage() {
    renderSkeletons('featured-products-grid', 4);
    renderSkeletons('all-products-grid', 8);

    // Initial Flash Sale Timer (Simulates a countdown to 2 days from now)
    const countdownElement = document.getElementById('flash-sale-timer');
    if (countdownElement) {
        const targetDate = new Date(Date.now() + 1000 * 60 * 60 * 48); // 48 Hours
        setInterval(() => {
            const now = new Date();
            const diff = targetDate - now;
            
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const secs = Math.floor((diff % (1000 * 60)) / 1000);
            
            countdownElement.textContent = `${hours.toString().padStart(2, '0')}h : ${mins.toString().padStart(2, '0')}m : ${secs.toString().padStart(2, '0')}s`;
        }, 1000);
    }

    try {
        // 1. Fetch Featured Products
        const featRes = await API.getFeaturedProducts();
        const featGrid = document.getElementById('featured-products-grid');
        if (featGrid) {
            featGrid.innerHTML = featRes.products.map(p => createProductCardHTML(p)).join('');
        }

        // 2. Fetch Catalog (with pagination/filters)
        const catRes = await API.getProducts();
        const allGrid = document.getElementById('all-products-grid');
        if (allGrid) {
            allGrid.innerHTML = catRes.products.map(p => createProductCardHTML(p)).join('');
        }

        // 3. Setup Category Pill filters
        const categoryPills = document.querySelectorAll('.category-pill');
        categoryPills.forEach(pill => {
            pill.addEventListener('click', async (e) => {
                e.preventDefault();
                categoryPills.forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                
                const selectedCat = pill.dataset.category;
                const filter = selectedCat ? { category: selectedCat } : {};
                
                // Show skeletons while reloading
                renderSkeletons('all-products-grid', 4);
                const filterRes = await API.getProducts(filter);
                
                if (allGrid) {
                    if (filterRes.products.length === 0) {
                        allGrid.innerHTML = `
                            <div style="grid-column: 1/-1; text-align:center; padding: 40px; color: var(--text-muted);">
                                <i class="fas fa-box-open" style="font-size: 3rem; margin-bottom: 16px;"></i>
                                <p>No products found in this category.</p>
                            </div>
                        `;
                    } else {
                        allGrid.innerHTML = filterRes.products.map(p => createProductCardHTML(p)).join('');
                    }
                }
            });
        });

    } catch (err) {
        showToast('Error loading storefront products', 'error');
    }
}

/* ==========================================================================
   Page Controller: Product Details Page
   ========================================================================== */
async function initProductPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    if (!productId) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const res = await API.getProduct(productId);
        const p = res.product;
        
        // Populate DOM elements
        document.getElementById('p-title').textContent = p.name;
        document.getElementById('p-brand').textContent = p.brand;
        document.getElementById('p-category').textContent = p.category;
        document.getElementById('p-sku').textContent = p.sku;
        document.getElementById('p-desc').textContent = p.description;
        
        const discountedPrice = (p.price * (1 - p.discount / 100)).toFixed(2);
        document.getElementById('p-price').textContent = `$${discountedPrice}`;
        if (p.discount > 0) {
            const oldPriceEl = document.getElementById('p-old-price');
            oldPriceEl.textContent = `$${p.price.toFixed(2)}`;
            oldPriceEl.style.display = 'inline';
        }

        // Render stock and availability status
        const stockEl = document.getElementById('p-stock-status');
        if (p.stock > 0) {
            stockEl.textContent = `In Stock (${p.stock} available)`;
            stockEl.style.color = 'var(--accent)';
        } else {
            stockEl.textContent = 'Out of Stock';
            stockEl.style.color = '#ef4444';
            document.getElementById('p-add-cart-btn').disabled = true;
            document.getElementById('p-buy-now-btn').disabled = true;
        }

        // Main Image Gallery Setup
        const imageList = p.images.split(',');
        const mainImg = document.getElementById('p-main-img');
        const galleryThumbs = document.getElementById('p-gallery-thumbs');
        
        mainImg.src = imageList[0];
        
        if (galleryThumbs) {
            galleryThumbs.innerHTML = imageList.map((imgUrl, index) => `
                <img src="${imgUrl}" alt="Thumb" class="gallery-thumb ${index === 0 ? 'active' : ''}" data-index="${index}">
            `).join('');

            // Click swap thumb image
            galleryThumbs.addEventListener('click', (e) => {
                const thumb = e.target.closest('.gallery-thumb');
                if (thumb) {
                    document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
                    thumb.classList.add('active');
                    mainImg.src = imageList[thumb.dataset.index];
                }
            });
        }

        // Zoom Hover Effect for main image
        const zoomContainer = document.querySelector('.product-zoom-container');
        if (zoomContainer && mainImg) {
            zoomContainer.addEventListener('mousemove', (e) => {
                const { left, top, width, height } = zoomContainer.getBoundingClientRect();
                const x = ((e.pageX - left - window.scrollX) / width) * 100;
                const y = ((e.pageY - top - window.scrollY) / height) * 100;
                mainImg.style.transformOrigin = `${x}% ${y}%`;
                mainImg.style.transform = 'scale(1.8)';
            });

            zoomContainer.addEventListener('mouseleave', () => {
                mainImg.style.transform = 'scale(1)';
            });
        }

        // Specifications List
        const specsList = document.getElementById('p-specs-list');
        if (specsList) {
            specsList.innerHTML = Object.entries(p.specs).map(([key, val]) => `
                <div style="display:flex; justify-content:space-between; padding: 8px 0; border-bottom:1px solid var(--border-color);">
                    <span style="font-weight:600; color:var(--text-secondary);">${key}</span>
                    <span style="color:var(--text-primary); text-align:right;">${val}</span>
                </div>
            `).join('');
        }

        // Star Rating summary
        const starsSummary = document.getElementById('p-stars-summary');
        if (starsSummary) {
            starsSummary.innerHTML = renderStarRating(p.rating);
        }
        document.getElementById('p-rating-value').textContent = p.rating;
        document.getElementById('p-review-count').textContent = `(${p.reviews_count} Customer reviews)`;

        // Reviews list rendering
        renderReviewsList(p.reviews);

        // Hook Add to cart and buy now click
        const qtyInput = document.getElementById('p-qty-input');
        
        document.getElementById('p-qty-minus').onclick = () => {
            if (parseInt(qtyInput.value) > 1) qtyInput.value = parseInt(qtyInput.value) - 1;
        };
        document.getElementById('p-qty-plus').onclick = () => {
            if (parseInt(qtyInput.value) < p.stock) qtyInput.value = parseInt(qtyInput.value) + 1;
        };

        const colorSelect = document.getElementById('p-color-select');
        const sizeSelect = document.getElementById('p-size-select');
        
        if (colorSelect && p.specs.Colors) {
            colorSelect.innerHTML = p.specs.Colors.split(',').map(c => `<option value="${c.trim()}">${c.trim()}</option>`).join('');
        }
        if (sizeSelect && p.specs.Sizes) {
            sizeSelect.innerHTML = p.specs.Sizes.split(',').map(s => `<option value="${s.trim()}">${s.trim()}</option>`).join('');
        }

        document.getElementById('p-add-cart-btn').onclick = () => {
            addToCart({
                id: p.id,
                name: p.name,
                price: parseFloat(discountedPrice),
                image: imageList[0],
                color: colorSelect ? colorSelect.value : 'Standard',
                size: sizeSelect ? sizeSelect.value : 'Default',
                quantity: parseInt(qtyInput.value)
            });
        };

        document.getElementById('p-buy-now-btn').onclick = () => {
            addToCart({
                id: p.id,
                name: p.name,
                price: parseFloat(discountedPrice),
                image: imageList[0],
                color: colorSelect ? colorSelect.value : 'Standard',
                size: sizeSelect ? sizeSelect.value : 'Default',
                quantity: parseInt(qtyInput.value)
            });
            window.location.href = 'cart.html';
        };

        // Handle review submission
        const reviewForm = document.getElementById('submit-review-form');
        if (reviewForm) {
            reviewForm.onsubmit = async (e) => {
                e.preventDefault();
                const user = localStorage.getItem('user');
                if (!user) {
                    showToast('Please sign in to write a review!', 'error');
                    openAuthModal();
                    return;
                }

                const score = document.getElementById('review-rating-select').value;
                const comment = document.getElementById('review-comment-input').value;

                try {
                    const revRes = await API.addReview(p.id, parseInt(score), comment);
                    showToast('Review posted successfully!', 'success');
                    reviewForm.reset();
                    
                    // Reload details to refresh scores
                    setTimeout(() => {
                        window.location.reload();
                    }, 1000);
                } catch (err) {
                    showToast(err.message, 'error');
                }
            };
        }

        // Render Related Products
        const relatedRes = await API.getProducts({ category: p.category });
        const relatedGrid = document.getElementById('related-products-grid');
        if (relatedGrid) {
            // Filter out current product
            const filtered = relatedRes.products.filter(item => item.id !== p.id).slice(0, 4);
            if (filtered.length > 0) {
                relatedGrid.innerHTML = filtered.map(item => createProductCardHTML(item)).join('');
            } else {
                relatedGrid.parentElement.style.display = 'none';
            }
        }

    } catch (err) {
        showToast('Error loading product detail fields', 'error');
    }
}

function renderReviewsList(reviews) {
    const list = document.getElementById('p-reviews-list');
    if (!list) return;

    if (!reviews || reviews.length === 0) {
        list.innerHTML = `<p style="color:var(--text-muted); text-align:center; padding: 24px 0;">Be the first to review this product!</p>`;
        return;
    }

    list.innerHTML = reviews.map(r => `
        <div style="border-bottom:1px solid var(--border-color); padding: 16px 0;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <div style="display:flex; align-items:center; gap:8px;">
                    <div style="width:32px; height:32px; border-radius:50%; background-color:var(--primary); color:white; display:flex; justify-content:center; align-items:center; font-weight:600; font-size:13px;">
                        ${r.user_name.charAt(0)}
                    </div>
                    <span style="font-weight:600; font-size:14px;">${r.user_name}</span>
                </div>
                <span style="font-size:12px; color:var(--text-muted);">${new Date(r.created_at).toLocaleDateString()}</span>
            </div>
            <div style="color:#fbbf24; font-size:12px; margin-bottom:8px;">
                ${renderStarRating(r.rating)}
            </div>
            <p style="font-size:14px; color:var(--text-secondary);">${r.comment}</p>
        </div>
    `).join('');
}

/* ==========================================================================
   Page Controller: Cart & Checkout Wizard
   ========================================================================== */
function initCartPage() {
    const cartList = document.getElementById('cart-items-list');
    const emptyState = document.getElementById('cart-empty-state');
    const summaryCard = document.getElementById('cart-summary-card');
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];

    if (cart.length === 0) {
        if (cartList) cartList.style.display = 'none';
        if (summaryCard) summaryCard.style.display = 'none';
        if (emptyState) emptyState.style.display = 'block';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';
    if (cartList) cartList.style.display = 'block';
    if (summaryCard) summaryCard.style.display = 'block';

    renderCartItems();
    calculateCartCosts();

    // Coupon Code Hook
    const couponForm = document.getElementById('apply-coupon-form');
    if (couponForm) {
        couponForm.onsubmit = async (e) => {
            e.preventDefault();
            const input = document.getElementById('coupon-input');
            const code = input.value.trim();

            try {
                const coupRes = await API.applyCoupon(code);
                showToast(`Coupon applied! ${coupRes.discountPercent}% OFF.`, 'success');
                localStorage.setItem('applied_coupon', JSON.stringify(coupRes));
                calculateCartCosts();
            } catch (err) {
                showToast(err.message, 'error');
            }
        };
    }

    // Checkout wizard wizard step changes
    initCheckoutWizard();
}

function renderCartItems() {
    const list = document.getElementById('cart-items-list');
    if (!list) return;

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    list.innerHTML = cart.map((item, index) => `
        <div class="cart-item-row" data-index="${index}">
            <div class="cart-item-img-wrap">
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            </div>
            <div class="cart-item-details">
                <h4 class="cart-item-title">${item.name}</h4>
                <div class="cart-item-meta">Color: ${item.color} | Size: ${item.size}</div>
            </div>
            <div class="cart-item-qty-selector">
                <button class="qty-btn cart-qty-minus">-</button>
                <input type="text" class="qty-input" value="${item.quantity}" readonly>
                <button class="qty-btn cart-qty-plus">+</button>
            </div>
            <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
            <button class="cart-item-remove-btn"><i class="fas fa-trash"></i></button>
        </div>
    `).join('');

    // Set up quantity and remove event listeners
    list.querySelectorAll('.cart-item-row').forEach(row => {
        const idx = parseInt(row.dataset.index);
        
        row.querySelector('.cart-qty-minus').onclick = () => {
            updateCartQuantity(idx, -1);
        };
        row.querySelector('.cart-qty-plus').onclick = () => {
            updateCartQuantity(idx, 1);
        };
        row.querySelector('.cart-item-remove-btn').onclick = () => {
            removeCartItem(idx);
        };
    });
}

function updateCartQuantity(index, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart[index]) {
        cart[index].quantity += change;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCartItems();
        calculateCartCosts();
        renderHeader(); // refresh navbar cart badge count
    }
}

function removeCartItem(index) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    
    if (cart.length === 0) {
        localStorage.removeItem('applied_coupon');
    }

    renderCartItems();
    calculateCartCosts();
    renderHeader();

    if (cart.length === 0) {
        window.location.reload(); // show empty state
    }
}

function calculateCartCosts() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Check coupon discount
    let couponDiscount = 0;
    const coupon = JSON.parse(localStorage.getItem('applied_coupon'));
    if (coupon) {
        couponDiscount = subtotal * (coupon.discountPercent / 100);
        document.getElementById('coupon-row-val').textContent = `-$${couponDiscount.toFixed(2)}`;
        document.getElementById('coupon-row-lbl').textContent = `Coupon (${coupon.code})`;
        document.getElementById('cart-summary-coupon-row').style.display = 'flex';
    } else {
        document.getElementById('cart-summary-coupon-row').style.display = 'none';
    }

    const tax = (subtotal - couponDiscount) * 0.08; // 8% sales tax
    const shipping = subtotal > 150 ? 0 : 15.00; // Free shipping over $150
    const total = subtotal - couponDiscount + tax + shipping;

    document.getElementById('summary-subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('summary-tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('summary-shipping').textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
    document.getElementById('summary-total').textContent = `$${total.toFixed(2)}`;

    // Store calculations temporarily for Checkout Create
    localStorage.setItem('checkout_calculations', JSON.stringify({
        subtotal: subtotal.toFixed(2),
        tax: tax.toFixed(2),
        shipping: shipping.toFixed(2),
        discount: couponDiscount.toFixed(2),
        total: total.toFixed(2)
    }));
}

function initCheckoutWizard() {
    const wizardPanel = document.getElementById('checkout-wizard-panel');
    if (!wizardPanel) return;

    const cartContent = document.getElementById('cart-content-panel');
    const addressPanel = document.getElementById('checkout-address-panel');
    const paymentPanel = document.getElementById('checkout-payment-panel');
    const successPanel = document.getElementById('checkout-success-panel');

    const nextToAddress = document.getElementById('proceed-to-address-btn');
    const nextToPayment = document.getElementById('proceed-to-payment-btn');
    const completeCheckout = document.getElementById('complete-order-btn');

    const nodes = document.querySelectorAll('.wizard-step-node');

    nextToAddress.onclick = () => {
        const user = localStorage.getItem('user');
        if (!user) {
            showToast('Please log in or register to place your order!', 'error');
            openAuthModal();
            return;
        }
        
        // Transition panel
        cartContent.style.display = 'none';
        addressPanel.style.display = 'block';
        nodes[0].classList.add('completed');
        nodes[1].classList.add('active');
        
        // Auto prefill addresses if any exist
        loadCheckoutAddresses();
    };

    nextToPayment.onclick = () => {
        // Simple address validation
        const addr1 = document.getElementById('ship-addr1').value;
        const city = document.getElementById('ship-city').value;
        const state = document.getElementById('ship-state').value;
        const zip = document.getElementById('ship-zip').value;
        const country = document.getElementById('ship-country').value;

        if (!addr1 || !city || !state || !zip || !country) {
            showToast('Please fill out all mandatory shipping address fields', 'error');
            return;
        }

        addressPanel.style.display = 'none';
        paymentPanel.style.display = 'block';
        nodes[1].classList.add('completed');
        nodes[2].classList.add('active');
    };

    completeCheckout.onclick = async () => {
        const cart = JSON.parse(localStorage.getItem('cart'));
        const calc = JSON.parse(localStorage.getItem('checkout_calculations'));
        const method = document.querySelector('input[name="payment-method"]:checked').value;

        const address = {
            address_line1: document.getElementById('ship-addr1').value,
            address_line2: document.getElementById('ship-addr2').value,
            city: document.getElementById('ship-city').value,
            state: document.getElementById('ship-state').value,
            zip: document.getElementById('ship-zip').value,
            country: document.getElementById('ship-country').value
        };

        const payload = {
            items: cart,
            ...calc,
            paymentMethod: method,
            shippingAddress: address
        };

        completeCheckout.disabled = true;
        completeCheckout.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing Payment...';

        // Simulate payment gateway connection
        setTimeout(async () => {
            try {
                const orderRes = await API.createOrder(payload);
                showToast(orderRes.message, 'success');
                
                // Show order success
                paymentPanel.style.display = 'none';
                successPanel.style.display = 'block';
                nodes[2].classList.add('completed');
                document.getElementById('success-order-num').textContent = orderRes.orderNumber;
                
                // Clear cart locally
                localStorage.removeItem('cart');
                localStorage.removeItem('applied_coupon');
                localStorage.removeItem('checkout_calculations');
                
                renderHeader(); // reset badge
            } catch (err) {
                showToast(err.message, 'error');
                completeCheckout.disabled = false;
                completeCheckout.innerHTML = 'Place Order';
            }
        }, 1500);
    };
}

async function loadCheckoutAddresses() {
    try {
        const res = await API.getAddresses();
        const addressSelect = document.getElementById('pre-saved-address-select');
        if (addressSelect && res.addresses && res.addresses.length > 0) {
            addressSelect.parentElement.style.display = 'block';
            addressSelect.innerHTML = '<option value="">-- Choose Pre-saved Shipping Address --</option>' + 
                res.addresses.map((a, i) => `<option value="${i}">${a.title} (${a.address_line1}, ${a.city})</option>`).join('');

            addressSelect.onchange = () => {
                const idx = addressSelect.value;
                if (idx !== '') {
                    const a = res.addresses[idx];
                    document.getElementById('ship-addr1').value = a.address_line1;
                    document.getElementById('ship-addr2').value = a.address_line2;
                    document.getElementById('ship-city').value = a.city;
                    document.getElementById('ship-state').value = a.state;
                    document.getElementById('ship-zip').value = a.zip;
                    document.getElementById('ship-country').value = a.country;
                }
            };
        }
    } catch (err) {
        console.warn('Could not load checkout addresses');
    }
}

/* ==========================================================================
   Page Controller: User Dashboard Page
   ========================================================================== */
async function initDashboardPage() {
    const user = localStorage.getItem('user');
    if (!user) {
        window.location.href = 'index.html';
        return;
    }

    // Tab switcher links
    const tabs = document.querySelectorAll('.dashboard-nav-item');
    const panels = document.querySelectorAll('.dashboard-panel');

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            panels.forEach(p => p.style.display = 'none');
            const targetId = tab.dataset.panel;
            document.getElementById(targetId).style.display = 'block';
        });
    });

    // Populate profile form fields
    const parsedUser = JSON.parse(user);
    document.getElementById('profile-display-name').textContent = parsedUser.name;
    document.getElementById('profile-display-email').textContent = parsedUser.email;
    document.getElementById('profile-avatar-large').src = parsedUser.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(parsedUser.name);

    document.getElementById('edit-profile-name').value = parsedUser.name;
    document.getElementById('edit-profile-phone').value = parsedUser.phone || '';
    document.getElementById('edit-profile-avatar').value = parsedUser.avatar || '';

    // Handle Profile edit form
    const editForm = document.getElementById('edit-profile-form');
    if (editForm) {
        editForm.onsubmit = async (e) => {
            e.preventDefault();
            const payload = {
                name: document.getElementById('edit-profile-name').value,
                phone: document.getElementById('edit-profile-phone').value,
                avatar: document.getElementById('edit-profile-avatar').value,
                password: document.getElementById('edit-profile-pass').value
            };

            try {
                const res = await API.updateProfile(payload);
                showToast(res.message || 'Profile details updated!', 'success');
                // Reload dashboard to draw updates
                setTimeout(() => { window.location.reload(); }, 1000);
            } catch (err) {
                showToast(err.message, 'error');
            }
        };
    }

    // Load and render addresses panel
    loadDashboardAddresses();

    // Load and render user orders
    loadDashboardOrders();

    // Load and render wishlist
    loadDashboardWishlist();
}

async function loadDashboardAddresses() {
    const list = document.getElementById('dashboard-addresses-list');
    if (!list) return;

    try {
        const res = await API.getAddresses();
        if (!res.addresses || res.addresses.length === 0) {
            list.innerHTML = '<p style="color:var(--text-muted);">No shipping addresses saved. Add one below!</p>';
            return;
        }

        list.innerHTML = res.addresses.map(a => `
            <div class="checkout-card" style="display:flex; justify-content:space-between; align-items:center; padding:16px;">
                <div>
                    <h4 style="font-weight:600;">${a.title} ${a.is_default ? '<span style="font-size:10px; background:var(--primary); color:white; padding:2px 6px; border-radius:4px; margin-left:6px;">Default</span>' : ''}</h4>
                    <p style="font-size:14px; color:var(--text-secondary);">${a.address_line1}, ${a.address_line2 ? a.address_line2 + ',' : ''} ${a.city}, ${a.state} ${a.zip}, ${a.country}</p>
                </div>
                <button class="btn btn-outline btn-sm delete-address-btn" data-id="${a.id}" style="padding:4px 8px; border-width:1px; color:#ef4444; border-color:#ef4444;"><i class="fas fa-trash"></i></button>
            </div>
        `).join('');

        // Address deletion bindings
        list.querySelectorAll('.delete-address-btn').forEach(btn => {
            btn.onclick = async () => {
                const id = btn.dataset.id;
                try {
                    await API.deleteAddress(id);
                    showToast('Address deleted successfully', 'success');
                    loadDashboardAddresses();
                } catch (err) {
                    showToast('Failed to delete address', 'error');
                }
            };
        });
    } catch (err) {
        list.innerHTML = '<p style="color:red;">Error loading addresses</p>';
    }

    // Address add form Hook
    const addAddrForm = document.getElementById('add-address-form');
    if (addAddrForm) {
        addAddrForm.onsubmit = async (e) => {
            e.preventDefault();
            const payload = {
                title: document.getElementById('addr-title').value,
                address_line1: document.getElementById('addr-line1').value,
                address_line2: document.getElementById('addr-line2').value,
                city: document.getElementById('addr-city').value,
                state: document.getElementById('addr-state').value,
                zip: document.getElementById('addr-zip').value,
                country: document.getElementById('addr-country').value,
                is_default: document.getElementById('addr-default').checked ? 1 : 0
            };

            try {
                await API.addAddress(payload);
                showToast('Address added successfully!', 'success');
                addAddrForm.reset();
                loadDashboardAddresses();
            } catch (err) {
                showToast('Failed to add address', 'error');
            }
        };
    }
}

async function loadDashboardOrders() {
    const list = document.getElementById('dashboard-orders-list');
    if (!list) return;

    try {
        const res = await API.getOrders();
        if (!res.orders || res.orders.length === 0) {
            list.innerHTML = `
                <div style="text-align:center; padding: 32px 0; color:var(--text-muted);">
                    <i class="fas fa-receipt" style="font-size:3rem; margin-bottom:12px;"></i>
                    <p>No orders placed yet.</p>
                </div>
            `;
            return;
        }

        list.innerHTML = res.orders.map(o => {
            let statusBadgeColor = 'var(--text-muted)';
            if (o.status === 'delivered') statusBadgeColor = 'var(--accent)';
            else if (o.status === 'processing' || o.status === 'shipped') statusBadgeColor = 'var(--primary)';
            else if (o.status === 'cancelled') statusBadgeColor = '#ef4444';

            return `
                <div class="checkout-card" style="margin-bottom:20px;">
                    <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border-color); padding-bottom:12px; margin-bottom:12px; flex-wrap:wrap; gap:12px;">
                        <div>
                            <h4 style="font-weight:600;">Order: #${o.order_number}</h4>
                            <span style="font-size:12px; color:var(--text-muted);">${new Date(o.created_at).toLocaleString()}</span>
                        </div>
                        <div>
                            <span style="font-size:12px; font-weight:700; text-transform:uppercase; padding:4px 8px; border-radius:4px; background-color:rgba(0,0,0,0.05); color:${statusBadgeColor};">${o.status}</span>
                        </div>
                    </div>
                    
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                        <span style="font-size:14px; color:var(--text-secondary);">Payment Method: <strong>${o.payment_method}</strong></span>
                        <span style="font-weight:700; font-size:18px;">Total: $${o.total.toFixed(2)}</span>
                    </div>

                    <!-- Cancel / Track options -->
                    <div style="display:flex; gap:12px; justify-content:flex-end;">
                        ${(o.status === 'pending' || o.status === 'processing') ? `
                            <button class="btn btn-outline btn-sm cancel-order-btn" data-id="${o.id}" style="color:#ef4444; border-color:#ef4444;">Cancel Order</button>
                        ` : ''}
                        <button class="btn btn-primary btn-sm track-order-btn" data-id="${o.id}">Track Status</button>
                    </div>
                    
                    <!-- Dynamic tracking timeline inside order -->
                    <div class="order-tracking-timeline" id="tracking-timeline-${o.id}" style="display:none; margin-top:20px; border-top:1px dashed var(--border-color); padding-top:20px;">
                        <div class="timeline">
                            <div class="timeline-item ${['pending', 'processing', 'shipped', 'delivered'].includes(o.status) ? 'completed' : ''}">
                                <div class="timeline-icon"></div>
                                <div class="timeline-content">
                                    <h4>Order Placed</h4>
                                    <p>Order registered in our system.</p>
                                </div>
                            </div>
                            <div class="timeline-item ${['processing', 'shipped', 'delivered'].includes(o.status) ? 'completed' : ''}">
                                <div class="timeline-icon"></div>
                                <div class="timeline-content">
                                    <h4>Processing</h4>
                                    <p>Items checked and packaged for shipping.</p>
                                </div>
                            </div>
                            <div class="timeline-item ${['shipped', 'delivered'].includes(o.status) ? 'completed' : ''} ${o.status === 'shipped' ? 'active' : ''}">
                                <div class="timeline-icon"></div>
                                <div class="timeline-content">
                                    <h4>In Transit</h4>
                                    <p>Order handed over to shipping courier.</p>
                                </div>
                            </div>
                            <div class="timeline-item ${o.status === 'delivered' ? 'completed active' : ''}">
                                <div class="timeline-icon"></div>
                                <div class="timeline-content">
                                    <h4>Delivered</h4>
                                    <p>Order delivered to destination address.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Action bindings
        list.querySelectorAll('.cancel-order-btn').forEach(btn => {
            btn.onclick = async () => {
                if (confirm('Are you sure you want to cancel this order?')) {
                    const id = btn.dataset.id;
                    try {
                        await API.cancelOrder(id);
                        showToast('Order cancelled successfully', 'success');
                        loadDashboardOrders();
                    } catch (err) {
                        showToast(err.message, 'error');
                    }
                }
            };
        });

        list.querySelectorAll('.track-order-btn').forEach(btn => {
            btn.onclick = () => {
                const id = btn.dataset.id;
                const timeline = document.getElementById(`tracking-timeline-${id}`);
                if (timeline) {
                    const isHidden = timeline.style.display === 'none';
                    timeline.style.display = isHidden ? 'block' : 'none';
                    btn.textContent = isHidden ? 'Hide Tracking' : 'Track Status';
                }
            };
        });

    } catch (err) {
        list.innerHTML = '<p style="color:red;">Error loading orders list</p>';
    }
}

async function loadDashboardWishlist() {
    const grid = document.getElementById('dashboard-wishlist-grid');
    if (!grid) return;

    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    if (wishlist.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align:center; padding: 32px 0; color:var(--text-muted);">
                <i class="far fa-heart" style="font-size:3rem; margin-bottom:12px;"></i>
                <p>Your wishlist is empty. Browse shop to add products!</p>
            </div>
        `;
        return;
    }

    try {
        grid.innerHTML = '';
        renderSkeletons('dashboard-wishlist-grid', wishlist.length);
        
        const allRes = await API.getProducts();
        // Filter products in wishlist
        const wishedProds = allRes.products.filter(p => wishlist.includes(p.id));
        
        if (wishedProds.length > 0) {
            grid.innerHTML = wishedProds.map(p => createProductCardHTML(p)).join('');
        } else {
            grid.innerHTML = '<p>No items found</p>';
        }
    } catch (err) {
        grid.innerHTML = '<p style="color:red;">Error loading wishlist products</p>';
    }
}

/* ==========================================================================
   Page Controller: Admin Panel Control Dashboard
   ========================================================================== */
async function initAdminPage() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    // Sidebar panel selector toggles
    const sidebarItems = document.querySelectorAll('.admin-nav-item');
    const sections = document.querySelectorAll('.admin-section');

    sidebarItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            sidebarItems.forEach(s => s.classList.remove('active'));
            item.classList.add('active');

            sections.forEach(sec => sec.style.display = 'none');
            const targetId = item.dataset.section;
            document.getElementById(targetId).style.display = 'block';
        });
    });

    // Populate Overview and Chart analytics
    loadAdminAnalytics();

    // Populate Products table CRUD
    loadAdminProductsTable();

    // Populate Orders status update list
    loadAdminOrdersList();

    // Populate Customers list
    loadAdminCustomersList();
}

async function loadAdminAnalytics() {
    try {
        const res = await API.getAdminStats();
        
        // Counter stats
        document.getElementById('stat-revenue').textContent = `$${res.summary.totalRevenue.toLocaleString()}`;
        document.getElementById('stat-orders').textContent = res.summary.totalOrders;
        document.getElementById('stat-users').textContent = res.summary.totalUsers;
        document.getElementById('stat-products').textContent = res.summary.totalProducts;

        // Render low stock warning badges
        const lowStockTbody = document.getElementById('admin-low-stock-tbody');
        if (lowStockTbody) {
            lowStockTbody.innerHTML = res.lowStock.map(p => `
                <tr>
                    <td style="padding: 10px 0; font-weight:600;">${p.name}</td>
                    <td style="padding: 10px 0; color:#ef4444; font-weight:700;">${p.stock} units</td>
                    <td style="padding: 10px 0; text-align:right;">$${p.price.toFixed(2)}</td>
                </tr>
            `).join('');
        }

        // Initialize Chart.js graphic graphs
        if (window.initAdminCharts) {
            window.initAdminCharts(res);
        }

    } catch (err) {
        showToast('Error fetching analytics metrics', 'error');
    }
}

async function loadAdminProductsTable() {
    const tbody = document.getElementById('admin-products-tbody');
    if (!tbody) return;

    try {
        const res = await API.getAdminProducts();
        tbody.innerHTML = res.products.map(p => `
            <tr style="border-bottom:1px solid var(--border-color);">
                <td style="padding:16px 12px; font-weight:600;">#${p.id}</td>
                <td style="padding:16px 12px; display:flex; align-items:center; gap:8px;">
                    <img src="${p.images.split(',')[0]}" style="width:36px; height:36px; object-fit:contain; background:rgba(0,0,0,0.02); border-radius:4px;">
                    <span>${p.name}</span>
                </td>
                <td style="padding:16px 12px;">${p.category}</td>
                <td style="padding:16px 12px; font-weight:700;">$${p.price.toFixed(2)}</td>
                <td style="padding:16px 12px; color:${p.stock < 15 ? '#ef4444' : 'var(--text-primary)'}; font-weight:600;">${p.stock}</td>
                <td style="padding:16px 12px; text-align:right;">
                    <button class="btn btn-outline btn-sm edit-prod-btn" data-id="${p.id}" style="padding:4px 8px; border-width:1px;"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-outline btn-sm delete-prod-btn" data-id="${p.id}" style="padding:4px 8px; border-width:1px; color:#ef4444; border-color:#ef4444;"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');

        // Bind delete product trigger
        tbody.querySelectorAll('.delete-prod-btn').forEach(btn => {
            btn.onclick = async () => {
                if (confirm('Are you sure you want to delete this product?')) {
                    const id = btn.dataset.id;
                    try {
                        await API.deleteProduct(id);
                        showToast('Product deleted from database', 'success');
                        loadAdminProductsTable();
                        loadAdminAnalytics(); // refresh stats
                    } catch (err) {
                        showToast('Failed to delete product', 'error');
                    }
                }
            };
        });

        // Bind edit product modal trigger
        tbody.querySelectorAll('.edit-prod-btn').forEach(btn => {
            btn.onclick = () => {
                const id = btn.dataset.id;
                openProductFormModal(id);
            };
        });

        // Add Product Button
        const addBtn = document.getElementById('admin-add-product-btn');
        if (addBtn) {
            addBtn.onclick = () => {
                openProductFormModal(null);
            };
        }

    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="6" style="color:red; text-align:center;">Failed to load products list</td></tr>';
    }
}

function openProductFormModal(productId = null) {
    let modal = document.getElementById('product-form-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'product-form-modal';
        modal.className = 'modal-overlay';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div class="modal-header">
                <h3>${productId ? 'Edit Product details' : 'Insert New Product'}</h3>
                <button class="modal-close-btn" id="close-prod-modal">&times;</button>
            </div>
            <form id="product-crud-form">
                <div class="grid grid-cols-2">
                    <div class="form-group">
                        <label class="form-label">Product Name</label>
                        <input type="text" class="form-control" id="form-p-name" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">SKU ID</label>
                        <input type="text" class="form-control" id="form-p-sku" required>
                    </div>
                </div>
                <div class="grid grid-cols-3" style="gap:12px;">
                    <div class="form-group">
                        <label class="form-label">Brand</label>
                        <input type="text" class="form-control" id="form-p-brand" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Category</label>
                        <select class="form-control" id="form-p-category" required>
                            <option value="Electronics">Electronics</option>
                            <option value="Footwear">Footwear</option>
                            <option value="Accessories">Accessories</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Featured (0/1)</label>
                        <input type="number" class="form-control" id="form-p-featured" min="0" max="1" value="0">
                    </div>
                </div>
                <div class="grid grid-cols-3" style="gap:12px;">
                    <div class="form-group">
                        <label class="form-label">Price ($)</label>
                        <input type="number" class="form-control" id="form-p-price" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Discount (%)</label>
                        <input type="number" class="form-control" id="form-p-discount" min="0" max="99" value="0">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Stock Quantity</label>
                        <input type="number" class="form-control" id="form-p-stock" min="0" required>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Image URLs (comma separated)</label>
                    <input type="text" class="form-control" id="form-p-images" placeholder="https://unsplash.com/photo-..." required>
                </div>
                <div class="form-group">
                    <label class="form-label">Description</label>
                    <textarea class="form-control" id="form-p-desc" rows="3" required></textarea>
                </div>
                <div class="form-group">
                    <label class="form-label">Specifications (JSON Format)</label>
                    <textarea class="form-control" id="form-p-specs" placeholder='{"Display": "6.1 inches", "Weight": "180g"}' rows="2"></textarea>
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%;">${productId ? 'Save Changes' : 'Create Product'}</button>
            </form>
        </div>
    `;

    modal.classList.add('active');

    // Close binding
    document.getElementById('close-prod-modal').onclick = () => {
        modal.classList.remove('active');
    };

    // Prefill fields if edit mode
    if (productId) {
        API.getProduct(productId).then(res => {
            const prod = res.product;
            document.getElementById('form-p-name').value = prod.name;
            document.getElementById('form-p-sku').value = prod.sku;
            document.getElementById('form-p-brand').value = prod.brand;
            document.getElementById('form-p-category').value = prod.category;
            document.getElementById('form-p-featured').value = prod.is_featured;
            document.getElementById('form-p-price').value = prod.price;
            document.getElementById('form-p-discount').value = prod.discount;
            document.getElementById('form-p-stock').value = prod.stock;
            document.getElementById('form-p-images').value = prod.images;
            document.getElementById('form-p-desc').value = prod.description;
            // Specs format
            document.getElementById('form-p-specs').value = JSON.stringify(prod.specs);
        });
    }

    // Modal submit handler
    const form = document.getElementById('product-crud-form');
    form.onsubmit = async (e) => {
        e.preventDefault();
        
        let specObj = {};
        try {
            const specStr = document.getElementById('form-p-specs').value || '{}';
            specObj = JSON.parse(specStr);
        } catch (err) {
            showToast('Invalid JSON syntax in Specifications field!', 'error');
            return;
        }

        const payload = {
            name: document.getElementById('form-p-name').value,
            sku: document.getElementById('form-p-sku').value,
            brand: document.getElementById('form-p-brand').value,
            category: document.getElementById('form-p-category').value,
            is_featured: parseInt(document.getElementById('form-p-featured').value || 0),
            price: parseFloat(document.getElementById('form-p-price').value),
            discount: parseFloat(document.getElementById('form-p-discount').value || 0),
            stock: parseInt(document.getElementById('form-p-stock').value),
            images: document.getElementById('form-p-images').value,
            description: document.getElementById('form-p-desc').value,
            specs: specObj
        };

        try {
            if (productId) {
                await API.updateProduct(productId, payload);
                showToast('Product updated successfully!', 'success');
            } else {
                await API.createProduct(payload);
                showToast('Product created successfully!', 'success');
            }
            modal.classList.remove('active');
            loadAdminProductsTable();
            loadAdminAnalytics();
        } catch (err) {
            showToast(err.message, 'error');
        }
    };
}

async function loadAdminOrdersList() {
    const tbody = document.getElementById('admin-orders-tbody');
    if (!tbody) return;

    try {
        const res = await API.getAdminOrders();
        tbody.innerHTML = res.orders.map(o => `
            <tr style="border-bottom:1px solid var(--border-color);">
                <td style="padding:16px 12px; font-weight:600;">#${o.order_number}</td>
                <td style="padding:16px 12px;">
                    <div><strong>${o.customer_name}</strong></div>
                    <span style="font-size:12px; color:var(--text-muted);">${o.customer_email}</span>
                </td>
                <td style="padding:16px 12px;">${new Date(o.created_at).toLocaleDateString()}</td>
                <td style="padding:16px 12px; font-weight:700;">$${o.total.toFixed(2)}</td>
                <td style="padding:16px 12px;">
                    <select class="form-control admin-status-select" data-id="${o.id}" style="padding:6px; font-size:13px; font-weight:600; width:120px;">
                        <option value="pending" ${o.status === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="processing" ${o.status === 'processing' ? 'selected' : ''}>Processing</option>
                        <option value="shipped" ${o.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                        <option value="delivered" ${o.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                        <option value="cancelled" ${o.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                    </select>
                </td>
            </tr>
        `).join('');

        // Bind select dropdown changes
        tbody.querySelectorAll('.admin-status-select').forEach(select => {
            select.onchange = async () => {
                const id = select.dataset.id;
                const status = select.value;
                try {
                    await API.updateOrderStatus(id, status);
                    showToast(`Order status updated to '${status}'!`, 'success');
                    loadAdminAnalytics(); // refresh charts
                } catch (err) {
                    showToast('Failed to update status', 'error');
                }
            };
        });

    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="5" style="color:red; text-align:center;">Failed to load order logs</td></tr>';
    }
}

async function loadAdminCustomersList() {
    const tbody = document.getElementById('admin-customers-tbody');
    if (!tbody) return;

    try {
        const res = await API.getAdminUsers();
        tbody.innerHTML = res.customers.map(c => `
            <tr style="border-bottom:1px solid var(--border-color);">
                <td style="padding:16px 12px; font-weight:600;">#${c.id}</td>
                <td style="padding:16px 12px; display:flex; align-items:center; gap:8px;">
                    <img src="${c.avatar || 'https://ui-avatars.com/api/?name='+encodeURIComponent(c.name)}" style="width:32px; height:32px; border-radius:50%; object-fit:cover;">
                    <span>${c.name}</span>
                </td>
                <td style="padding:16px 12px;">${c.email}</td>
                <td style="padding:16px 12px;">${c.phone || 'N/A'}</td>
                <td style="padding:16px 12px;">${new Date(c.created_at).toLocaleDateString()}</td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = '<tr><td colspan="5" style="color:red; text-align:center;">Failed to load customer list</td></tr>';
    }
}

/* ==========================================================================
   Global Search suggestions overlay
   ========================================================================== */
function initSearchOverlay() {
    const trigger = document.getElementById('search-btn-trigger');
    if (!trigger) return;

    let overlay = document.getElementById('search-dialog-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'search-dialog-overlay';
        overlay.className = 'modal-overlay';
        document.body.appendChild(overlay);
    }

    overlay.innerHTML = `
        <div class="modal-content" style="max-width: 500px; padding: 24px; border-radius: var(--border-radius-sm);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                <h4 style="font-weight:600;"><i class="fas fa-search" style="margin-right:6px; color:var(--primary);"></i>Instant Catalog Search</h4>
                <button class="modal-close-btn" id="close-search-dialog" style="font-size:24px;">&times;</button>
            </div>
            <div class="form-group" style="position:relative; margin-bottom:12px;">
                <input type="text" class="form-control" id="search-instant-input" placeholder="Search brands, category, name..." autocomplete="off">
            </div>
            
            <!-- Auto Suggestions list -->
            <div id="search-suggestions-container" style="border:1px solid var(--border-color); border-radius:var(--border-radius-sm); max-height:220px; overflow-y:auto; display:none;">
            </div>
        </div>
    `;

    trigger.onclick = () => {
        overlay.classList.add('active');
        const input = document.getElementById('search-instant-input');
        input.focus();
    };

    document.getElementById('close-search-dialog').onclick = () => {
        overlay.classList.remove('active');
    };

    const searchInput = document.getElementById('search-instant-input');
    const suggestList = document.getElementById('search-suggestions-container');

    if (searchInput && suggestList) {
        searchInput.oninput = async () => {
            const query = searchInput.value.trim();
            if (query === '') {
                suggestList.style.display = 'none';
                return;
            }

            try {
                const res = await API.getProducts({ search: query });
                if (res.products && res.products.length > 0) {
                    suggestList.style.display = 'block';
                    suggestList.innerHTML = res.products.map(p => `
                        <a href="product.html?id=${p.id}" style="display:block; padding:10px 16px; font-size:14px; border-bottom:1px solid var(--border-color); font-weight:500;">
                            <span style="color:var(--text-primary); font-weight:600;">${p.name}</span>
                            <span style="font-size:12px; color:var(--text-muted); float:right;">${p.category}</span>
                        </a>
                    `).join('');
                } else {
                    suggestList.style.display = 'block';
                    suggestList.innerHTML = `<div style="padding:12px; font-size:13px; color:var(--text-muted); text-align:center;">No results matched query</div>`;
                }
            } catch (err) {
                console.warn('Search suggestions error');
            }
        };
    }
}
