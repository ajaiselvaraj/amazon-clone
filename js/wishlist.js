/* ==========================================================================
   WISHLIST MANAGEMENT & PAGE CONTROLLER (js/wishlist.js)
   LocalStorage persistence ("amz_wishlist") + heart button synchronization
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "amz_wishlist";

  function loadWishlist() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveWishlist(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    updateWishlistUI();
  }

  function has(productId) {
    const id = Number(productId);
    return loadWishlist().some((item) => item.id === id);
  }

  function toggle(productId) {
    const id = Number(productId);
    const product = window.Store.getProductById(id);
    if (!product) return false;

    const list = loadWishlist();
    const index = list.findIndex((item) => item.id === id);
    let added = false;

    if (index >= 0) {
      list.splice(index, 1);
      window.Store.toast?.(`Removed "${product.name}" from Wishlist.`, "info");
    } else {
      list.unshift({ id, addedAt: new Date().toISOString() });
      added = true;
      window.Store.toast?.(`Saved "${product.name}" to your Wishlist!`, "success", {
        label: "View Wishlist",
        href: "wishlist.html"
      });
    }

    saveWishlist(list);
    return added;
  }

  function remove(productId) {
    const id = Number(productId);
    const list = loadWishlist().filter((item) => item.id !== id);
    saveWishlist(list);
  }

  function clearAll() {
    saveWishlist([]);
    window.Store.toast?.("Wishlist cleared.", "info");
  }

  function getItems() {
    return loadWishlist()
      .map((entry) => {
        const product = window.Store.getProductById(entry.id);
        return product ? { ...product, addedAt: entry.addedAt } : null;
      })
      .filter(Boolean);
  }

  function syncHeartButtons() {
    document.querySelectorAll("[data-wishlist-toggle]").forEach((btn) => {
      const id = Number(btn.getAttribute("data-wishlist-toggle"));
      const active = has(id);
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.setAttribute("aria-label", active ? "Remove from Wishlist" : "Add to Wishlist");
      btn.setAttribute("title", active ? "Remove from Wishlist" : "Add to Wishlist");
      const svg = btn.querySelector("svg");
      if (svg) {
        svg.setAttribute("fill", active ? "currentColor" : "none");
      }
      if (btn.dataset.wishlistTextBtn === "true") {
        btn.textContent = active ? "Saved in Wishlist" : "Add to Wishlist";
      }
    });
  }

  function updateWishlistUI() {
    const count = loadWishlist().length;
    document.querySelectorAll("[data-wishlist-count]").forEach((badge) => {
      badge.textContent = count;
      badge.style.display = count > 0 ? "inline-flex" : "none";
    });
    syncHeartButtons();
    if (document.getElementById("wishlist-page-root")) {
      renderWishlistPage();
    }
  }

  function renderWishlistPage() {
    const root = document.getElementById("wishlist-page-root");
    if (!root) return;

    const items = getItems();
    const countEl = document.getElementById("wishlist-total-label");
    const moveAllBtn = document.getElementById("wishlist-move-all-btn");
    const clearBtn = document.getElementById("wishlist-clear-btn");

    if (countEl) {
      countEl.textContent = `${items.length} ${items.length === 1 ? "item" : "items"} saved`;
    }
    if (moveAllBtn) moveAllBtn.disabled = items.length === 0;
    if (clearBtn) clearBtn.disabled = items.length === 0;

    if (items.length === 0) {
      root.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </div>
          <h2>Your Wishlist is empty</h2>
          <p>Save items you love for later. Click the heart icon on any product to add it to your Wishlist.</p>
          <a href="products.html" class="btn btn-primary btn-lg">Explore Products</a>
        </div>
      `;
      return;
    }

    root.innerHTML = `
      <div class="wishlist-grid">
        ${items
          .map((product) => {
            const discount = window.Store.getDiscountPercent(product);
            const savedDate = product.addedAt
              ? new Date(product.addedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
              : "Recently";
            return `
              <article class="product-card">
                <a href="product-details.html?id=${product.id}" class="product-img-link">
                  <img src="${product.image}" alt="${window.Store.escapeHtml(product.name)}" />
                </a>
                <div class="product-brand">${window.Store.escapeHtml(product.brand)}</div>
                <a href="product-details.html?id=${product.id}" class="product-title">${window.Store.escapeHtml(product.name)}</a>
                <div class="rating-row">
                  <span class="stars">${window.Store.renderStars(product.rating)}</span>
                  <span class="review-count">(${product.reviewsCount.toLocaleString()})</span>
                </div>
                <div class="price-row">
                  <span class="price-current">${window.Store.formatPrice(product.price)}</span>
                  ${discount > 0 ? `<span class="price-original">${window.Store.formatPrice(product.originalPrice)}</span><span class="price-discount">(${discount}% off)</span>` : ""}
                </div>
                <div class="wishlist-card-meta">Added ${savedDate} &bull; <span style="color:var(--success-green);font-weight:600;">In Stock</span></div>
                <div class="product-card-actions" style="flex-direction:column;">
                  <button type="button" class="btn btn-primary btn-sm btn-block" data-move-to-cart="${product.id}">
                    Move to Cart
                  </button>
                  <button type="button" class="btn btn-secondary btn-sm btn-block" data-remove-wishlist="${product.id}">
                    Remove
                  </button>
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function initWishlistPage() {
    const moveAllBtn = document.getElementById("wishlist-move-all-btn");
    const clearBtn = document.getElementById("wishlist-clear-btn");

    moveAllBtn?.addEventListener("click", () => {
      const items = getItems();
      if (!items.length) return;
      items.forEach((item) => window.Store.cart?.add(item.id, 1, item.variants?.[0], { silent: true }));
      saveWishlist([]);
      window.Store.toast?.(`Moved ${items.length} items to your Shopping Cart!`, "success", {
        label: "Go to Cart",
        href: "cart.html"
      });
    });

    clearBtn?.addEventListener("click", () => {
      clearAll();
    });

    document.addEventListener("click", (e) => {
      const moveBtn = e.target.closest("[data-move-to-cart]");
      if (moveBtn) {
        const id = Number(moveBtn.getAttribute("data-move-to-cart"));
        const prod = window.Store.getProductById(id);
        window.Store.cart?.add(id, 1, prod?.variants?.[0]);
        remove(id);
        return;
      }
      const remBtn = e.target.closest("[data-remove-wishlist]");
      if (remBtn) {
        const id = Number(remBtn.getAttribute("data-remove-wishlist"));
        const prod = window.Store.getProductById(id);
        remove(id);
        window.Store.toast?.(`Removed "${prod?.name || "Item"}" from Wishlist.`, "info");
      }
    });

    renderWishlistPage();
  }

  // Global delegated click listener for heart toggles on any page
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-wishlist-toggle]");
    if (!btn) return;
    e.preventDefault();
    const id = Number(btn.getAttribute("data-wishlist-toggle"));
    toggle(id);
  });

  window.Store = window.Store || {};
  window.Store.wishlist = {
    has,
    toggle,
    remove,
    clearAll,
    getItems,
    updateWishlistUI,
    syncHeartButtons,
    initWishlistPage
  };
})();
