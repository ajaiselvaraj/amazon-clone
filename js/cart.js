/* ==========================================================================
   SHOPPING CART & CHECKOUT CONTROLLER (js/cart.js)
   LocalStorage persistence ("amz_cart", "amz_orders", "amz_promo")
   ========================================================================== */

(function () {
  "use strict";

  const CART_KEY = "amz_cart";
  const ORDERS_KEY = "amz_orders";
  const PROMO_KEY = "amz_promo";

  const PROMO_CODES = {
    SAVE10: { rate: 0.10, label: "10% off (SAVE10)" },
    PRIME20: { rate: 0.20, label: "20% off (PRIME20)" }
  };

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartUI();
  }

  function loadOrders() {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveOrder(order) {
    const orders = loadOrders();
    orders.unshift(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }

  function add(productId, quantity = 1, variant = null, options = {}) {
    const id = Number(productId);
    const qty = Math.max(1, Math.min(20, Number(quantity) || 1));
    const product = window.Store.getProductById(id);
    if (!product) return;

    const chosenVariant = variant || product.variants?.[0] || "Standard";
    const cart = loadCart();
    const existing = cart.find((item) => item.id === id && item.variant === chosenVariant);

    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + qty);
    } else {
      cart.push({ id, quantity: qty, variant: chosenVariant });
    }

    saveCart(cart);

    if (!options.silent) {
      window.Store.toast?.(`Added "${product.name}" to your Cart!`, "success", {
        label: "View Cart",
        href: "cart.html"
      });
    }
  }

  function updateQuantity(index, deltaOrValue, isAbsolute = false) {
    const cart = loadCart();
    const item = cart[index];
    if (!item) return;

    const nextQty = isAbsolute ? Number(deltaOrValue) : item.quantity + Number(deltaOrValue);
    if (nextQty <= 0) {
      cart.splice(index, 1);
      window.Store.toast?.("Item removed from Cart.", "info");
    } else {
      item.quantity = Math.min(20, nextQty);
    }
    saveCart(cart);
  }

  function removeAt(index) {
    const cart = loadCart();
    const removed = cart[index];
    if (!removed) return;
    const prod = window.Store.getProductById(removed.id);
    cart.splice(index, 1);
    saveCart(cart);
    window.Store.toast?.(`Removed "${prod?.name || "Item"}" from Cart.`, "info");
  }

  function getDetailedCart() {
    return loadCart()
      .map((entry, idx) => {
        const product = window.Store.getProductById(entry.id);
        if (!product) return null;
        return {
          ...product,
          cartIndex: idx,
          quantity: entry.quantity,
          variant: entry.variant || product.variants?.[0] || "Standard",
          lineTotal: product.price * entry.quantity
        };
      })
      .filter(Boolean);
  }

  function getTotals() {
    const items = getDetailedCart();
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

    const promoCode = (localStorage.getItem(PROMO_KEY) || "").toUpperCase();
    const promo = PROMO_CODES[promoCode] || null;
    const discountAmount = promo ? subtotal * promo.rate : 0;

    const isPrime = localStorage.getItem("amz_prime") === "true";
    const qualifiesFreeShipping = subtotal === 0 || isPrime || subtotal >= 35;
    const shipping = qualifiesFreeShipping ? 0 : 5.99;
    const total = Math.max(0, subtotal - discountAmount + shipping);

    return {
      items,
      totalItems,
      subtotal,
      promoCode: promo ? promoCode : "",
      promoLabel: promo ? promo.label : "",
      discountAmount,
      shipping,
      total,
      isPrime
    };
  }

  function updateCartUI() {
    const totalCount = loadCart().reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    document.querySelectorAll("[data-cart-count]").forEach((badge) => {
      badge.textContent = totalCount;
    });
    if (document.getElementById("cart-page-root")) {
      renderCartPage();
    }
  }

  function renderCartPage() {
    const root = document.getElementById("cart-page-root");
    if (!root) return;

    const summaryRoot = document.getElementById("cart-summary-root");
    const countSubtitle = document.getElementById("cart-subtitle-count");
    const totals = getTotals();

    if (countSubtitle) {
      countSubtitle.textContent = `${totals.totalItems} ${totals.totalItems === 1 ? "item" : "items"}`;
    }

    if (totals.items.length === 0) {
      root.innerHTML = `
        <div class="empty-state" style="box-shadow:none;padding:34px 16px;">
          <div class="empty-state-icon">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
          </div>
          <h2>Your Amazon Cart is empty</h2>
          <p>Looks like you haven't added anything yet. Browse today's top deals or explore categories to get started.</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <a href="products.html?deal=true" class="btn btn-primary btn-lg">Shop Today's Deals</a>
            <a href="products.html" class="btn btn-secondary btn-lg">Continue Shopping</a>
          </div>
        </div>
      `;

      if (summaryRoot) {
        summaryRoot.innerHTML = `
          <h3 style="margin-bottom:10px;">Order Summary</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:14px;">Add items to your cart to calculate shipping, discounts, and order total.</p>
          <a href="wishlist.html" class="btn btn-secondary btn-block">Check Your Wishlist</a>
        `;
      }
      renderCartRecommendations();
      return;
    }

    root.innerHTML = totals.items
      .map(
        (item) => `
        <div class="cart-item-row" data-cart-index="${item.cartIndex}">
          <a href="product-details.html?id=${item.id}">
            <img src="${item.image}" alt="${window.Store.escapeHtml(item.name)}" class="cart-item-img" />
          </a>

          <div>
            <a href="product-details.html?id=${item.id}" class="cart-item-title">${window.Store.escapeHtml(item.name)}</a>
            <div class="cart-item-meta">
              Brand: <strong>${window.Store.escapeHtml(item.brand)}</strong> &bull; Option: <strong>${window.Store.escapeHtml(item.variant)}</strong>
            </div>
            <div style="font-size:0.8rem;color:var(--success-green);font-weight:700;margin-bottom:4px;">In Stock (${item.stock} available)</div>
            <div style="font-size:0.8rem;color:var(--text-secondary);">
              ${item.prime ? `<span class="prime-badge"><span class="prime-check">&#10003;</span>prime</span> ` : ""}
              FREE delivery <strong>${window.Store.getDeliveryDateText(item.deliveryDays)}</strong>
            </div>

            <div class="cart-item-controls">
              <div class="qty-stepper" aria-label="Quantity selector">
                <button type="button" data-cart-dec="${item.cartIndex}" aria-label="Decrease quantity">&minus;</button>
                <span aria-live="polite">${item.quantity}</span>
                <button type="button" data-cart-inc="${item.cartIndex}" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="cart-action-link" data-cart-remove="${item.cartIndex}">Delete</button>
              <button type="button" class="cart-action-link" data-cart-save-wishlist="${item.cartIndex}">Save to Wishlist</button>
            </div>
          </div>

          <div class="cart-item-price-col">
            <div class="cart-item-unit-price">${window.Store.formatPrice(item.lineTotal)}</div>
            <div class="cart-item-line-total">${window.Store.formatPrice(item.price)} each</div>
          </div>
        </div>
      `
      )
      .join("");

    if (summaryRoot) {
      const remainingForFree = Math.max(0, 35 - totals.subtotal);
      summaryRoot.innerHTML = `
        <div class="summary-free-shipping">
          <span style="font-weight:900;font-size:1rem;">&#10003;</span>
          <span>
            ${
              totals.shipping === 0
                ? "Your order qualifies for <strong>FREE Shipping</strong>!"
                : `Add <strong>${window.Store.formatPrice(remainingForFree)}</strong> more for FREE Shipping (or activate Prime).`
            }
          </span>
        </div>

        <div class="summary-row">
          <span>Items (${totals.totalItems}):</span>
          <span>${window.Store.formatPrice(totals.subtotal)}</span>
        </div>
        ${
          totals.discountAmount > 0
            ? `<div class="summary-row" style="color:var(--success-green);font-weight:600;">
                <span>Promo (${totals.promoCode}):</span>
                <span>-${window.Store.formatPrice(totals.discountAmount)}</span>
              </div>`
            : ""
        }
        <div class="summary-row">
          <span>Shipping &amp; handling:</span>
          <span>${totals.shipping === 0 ? '<strong style="color:var(--success-green);">FREE</strong>' : window.Store.formatPrice(totals.shipping)}</span>
        </div>
        <div class="summary-row total">
          <span>Order Total:</span>
          <span style="color:var(--deal-red);">${window.Store.formatPrice(totals.total)}</span>
        </div>

        <form id="promo-code-form" class="promo-form">
          <input type="text" id="promo-code-input" class="form-control" placeholder="Promo code (e.g. SAVE10)" value="${totals.promoCode}" aria-label="Promo code" />
          <button type="submit" class="btn btn-secondary btn-sm">Apply</button>
        </form>
        <div class="promo-hint">Try <strong>SAVE10</strong> (10% off) or <strong>PRIME20</strong> (20% off)${totals.promoCode ? ' &bull; <button type="button" id="remove-promo-btn" style="background:none;border:none;color:var(--link-teal);font-weight:600;font-size:0.76rem;">Remove</button>' : ""}</div>

        <button type="button" id="proceed-checkout-btn" class="btn btn-primary btn-lg btn-block">
          Proceed to Checkout (${totals.totalItems} ${totals.totalItems === 1 ? "item" : "items"})
        </button>
      `;
    }

    renderCartRecommendations();
  }

  function renderCartRecommendations() {
    const recGrid = document.getElementById("cart-recommendations-grid");
    if (!recGrid) return;
    const cartIds = new Set(loadCart().map((i) => i.id));
    const picks = window.Store.PRODUCTS.filter((p) => !cartIds.has(p.id))
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, 4);
    recGrid.innerHTML = picks.map((p) => window.Store.renderProductCard(p)).join("");
    window.Store.wishlist?.syncHeartButtons();
  }

  function openCheckoutModal() {
    const totals = getTotals();
    if (!totals.items.length) {
      window.Store.toast?.("Your cart is empty. Add items before checking out.", "info");
      return;
    }
    const modal = document.getElementById("checkout-modal");
    if (!modal) return;

    const user = JSON.parse(localStorage.getItem("amz_user") || "null");
    const loc = JSON.parse(localStorage.getItem("amz_location") || '{"city":"Seattle, WA","zip":"98101"}');

    const nameInput = document.getElementById("chk-fullname");
    const addrInput = document.getElementById("chk-address");
    const summaryEl = document.getElementById("chk-order-summary");

    if (nameInput && !nameInput.value) {
      nameInput.value = user?.name || "Alex Johnson";
    }
    if (addrInput && !addrInput.value) {
      addrInput.value = `742 Evergreen Terrace, ${loc.city} ${loc.zip}`;
    }
    if (summaryEl) {
      summaryEl.innerHTML = `
        <div class="summary-row"><span>Items (${totals.totalItems}):</span><span>${window.Store.formatPrice(totals.subtotal)}</span></div>
        ${totals.discountAmount > 0 ? `<div class="summary-row" style="color:var(--success-green);"><span>Promo Discount:</span><span>-${window.Store.formatPrice(totals.discountAmount)}</span></div>` : ""}
        <div class="summary-row"><span>Shipping:</span><span>${totals.shipping === 0 ? "FREE" : window.Store.formatPrice(totals.shipping)}</span></div>
        <div class="summary-row total"><span>Total Payable:</span><span>${window.Store.formatPrice(totals.total)}</span></div>
      `;
    }

    modal.classList.add("open");
  }

  function initCartPage() {
    const checkoutForm = document.getElementById("checkout-form");
    const checkoutModal = document.getElementById("checkout-modal");

    document.addEventListener("click", (e) => {
      const inc = e.target.closest("[data-cart-inc]");
      if (inc) {
        updateQuantity(Number(inc.getAttribute("data-cart-inc")), 1);
        return;
      }
      const dec = e.target.closest("[data-cart-dec]");
      if (dec) {
        updateQuantity(Number(dec.getAttribute("data-cart-dec")), -1);
        return;
      }
      const rem = e.target.closest("[data-cart-remove]");
      if (rem) {
        removeAt(Number(rem.getAttribute("data-cart-remove")));
        return;
      }
      const saveWish = e.target.closest("[data-cart-save-wishlist]");
      if (saveWish) {
        const idx = Number(saveWish.getAttribute("data-cart-save-wishlist"));
        const cart = loadCart();
        const entry = cart[idx];
        if (entry) {
          if (!window.Store.wishlist?.has(entry.id)) {
            window.Store.wishlist?.toggle(entry.id);
          }
          cart.splice(idx, 1);
          saveCart(cart);
        }
        return;
      }
      if (e.target.closest("#proceed-checkout-btn")) {
        openCheckoutModal();
        return;
      }
      if (e.target.closest("#remove-promo-btn")) {
        localStorage.removeItem(PROMO_KEY);
        renderCartPage();
        window.Store.toast?.("Promo code removed.", "info");
      }
    });

    document.addEventListener("submit", (e) => {
      if (e.target.id === "promo-code-form") {
        e.preventDefault();
        const code = (document.getElementById("promo-code-input")?.value || "").trim().toUpperCase();
        if (!code) return;
        if (PROMO_CODES[code]) {
          localStorage.setItem(PROMO_KEY, code);
          renderCartPage();
          window.Store.toast?.(`Applied promo ${PROMO_CODES[code].label}!`, "success");
        } else {
          window.Store.toast?.("Invalid promo code. Try SAVE10 or PRIME20.", "info");
        }
      }
    });

    checkoutForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const totals = getTotals();
      if (!totals.items.length) return;

      const fullName = document.getElementById("chk-fullname")?.value.trim() || "Customer";
      const address = document.getElementById("chk-address")?.value.trim() || "Default Address";
      const payment = document.getElementById("chk-payment")?.value || "Credit / Debit Card";

      const orderId = "AMZ-" + Math.floor(100000 + Math.random() * 900000);
      saveOrder({
        orderId,
        date: new Date().toISOString(),
        fullName,
        address,
        payment,
        total: totals.total,
        totalItems: totals.totalItems,
        items: totals.items.map((i) => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, image: i.image }))
      });

      localStorage.removeItem(PROMO_KEY);
      saveCart([]);
      checkoutModal?.classList.remove("open");

      const confirmBox = document.getElementById("order-confirmation-box");
      if (confirmBox) {
        confirmBox.innerHTML = `
          <div class="order-success-banner">
            <h2>&#10003; Order Placed Successfully! (${orderId})</h2>
            <p>Thank you, <strong>${window.Store.escapeHtml(fullName)}</strong>! Your order of <strong>${window.Store.formatPrice(totals.total)}</strong> will be delivered to <em>${window.Store.escapeHtml(address)}</em>.</p>
            <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm" data-open-orders>View Your Orders</button>
              <a href="products.html" class="btn btn-secondary btn-sm">Continue Shopping</a>
            </div>
          </div>
        `;
      }
      window.Store.toast?.(`Order ${orderId} confirmed!`, "success");
    });

    renderCartPage();

    // Auto-open checkout if navigated via "Buy Now"
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "true" && getTotals().items.length > 0) {
      openCheckoutModal();
    }
  }

  // Global delegated Add to Cart button listener on all pages
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add-to-cart]");
    if (!btn) return;
    e.preventDefault();
    const id = Number(btn.getAttribute("data-add-to-cart"));
    const qty = Number(btn.getAttribute("data-qty")) || 1;
    const variant = btn.getAttribute("data-variant") || null;
    add(id, qty, variant);
  });

  window.Store = window.Store || {};
  window.Store.cart = {
    add,
    updateQuantity,
    removeAt,
    getDetailedCart,
    getTotals,
    loadOrders,
    updateCartUI,
    initCartPage
  };
})();
