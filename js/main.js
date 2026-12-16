/* ==========================================================================
   MAIN APPLICATION SHELL & PAGE CONTROLLERS (js/main.js)
   Shared Header/Drawer/Modals/Toasts + Home Slider + Product Details Page
   ========================================================================== */

(function () {
  "use strict";

  const LOC_KEY = "amz_location";
  const USER_KEY = "amz_user";
  const LANG_KEY = "amz_lang";
  const PRIME_KEY = "amz_prime";
  const RECENT_KEY = "amz_recent";

  // =========================================================================
  // TOAST NOTIFICATIONS
  // =========================================================================
  function ensureToastContainer() {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    return container;
  }

  function toast(message, type = "info", action = null) {
    const container = ensureToastContainer();
    const el = document.createElement("div");
    el.className = `toast toast-${type}`;

    const textSpan = document.createElement("span");
    textSpan.textContent = message;
    el.appendChild(textSpan);

    if (action && action.href) {
      const link = document.createElement("a");
      link.href = action.href;
      link.className = "toast-action";
      link.textContent = action.label;
      el.appendChild(link);
    }

    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "opacity 0.2s, transform 0.2s";
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  window.Store = window.Store || {};
  window.Store.toast = toast;

  // =========================================================================
  // GLOBAL DRAWER & MODALS INJECTION (DRY across all 5 HTML pages)
  // =========================================================================
  function injectGlobalOverlays() {
    if (document.getElementById("global-overlays-root")) return;

    const wrapper = document.createElement("div");
    wrapper.id = "global-overlays-root";
    wrapper.innerHTML = `
      <!-- Backdrop for Slide-Out Drawers -->
      <div class="drawer-backdrop" id="drawer-backdrop"></div>

      <!-- Amazon-style All Categories Slide-Out Drawer -->
      <aside class="nav-drawer" id="nav-drawer" aria-label="All Departments Navigation">
        <div class="drawer-header">
          <div class="drawer-user-info">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
            </svg>
            <span id="drawer-greeting">Hello, Sign in</span>
          </div>
          <button type="button" class="drawer-close-btn" id="drawer-close-btn" aria-label="Close menu">&times;</button>
        </div>
        <div class="drawer-body">
          <div class="drawer-section">
            <div class="drawer-section-title">Trending</div>
            <a href="products.html?sort=popularity" class="drawer-link">Best Sellers <span>&rsaquo;</span></a>
            <a href="products.html?deal=true" class="drawer-link">Today's Deals <span>&rsaquo;</span></a>
            <a href="products.html?prime=true" class="drawer-link">Prime Eligible Picks <span>&rsaquo;</span></a>
          </div>
          <div class="drawer-section">
            <div class="drawer-section-title">Shop by Department</div>
            ${window.Store.CATEGORIES.map(
              (c) => `<a href="products.html?category=${encodeURIComponent(c.name)}" class="drawer-link">${window.Store.escapeHtml(c.name)} <span>&rsaquo;</span></a>`
            ).join("")}
          </div>
          <div class="drawer-section">
            <div class="drawer-section-title">Your Account &amp; Help</div>
            <button type="button" class="drawer-link" data-open-account>Your Account / Sign In <span>&rsaquo;</span></button>
            <button type="button" class="drawer-link" data-open-orders>Returns &amp; Orders <span>&rsaquo;</span></button>
            <a href="wishlist.html" class="drawer-link">Your Wishlist <span>&rsaquo;</span></a>
            <a href="cart.html" class="drawer-link">Shopping Cart <span>&rsaquo;</span></a>
            <button type="button" class="drawer-link" data-open-prime>Prime Membership <span>&rsaquo;</span></button>
            <button type="button" class="drawer-link" data-open-service>Customer Service <span>&rsaquo;</span></button>
          </div>
        </div>
      </aside>

      <!-- Delivery Location Modal -->
      <div class="modal-backdrop" id="location-modal" role="dialog" aria-modal="true" aria-labelledby="loc-modal-title">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title" id="loc-modal-title">Choose your delivery location</h3>
            <button type="button" class="modal-close-btn" data-close-modal>&times;</button>
          </div>
          <div class="modal-body">
            <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:12px;">
              Delivery options and speeds may vary for different locations.
            </p>
            <div class="preset-grid">
              <button type="button" class="preset-btn" data-loc-preset="Seattle, WA|98101"><strong>Seattle, WA</strong><br/>ZIP 98101</button>
              <button type="button" class="preset-btn" data-loc-preset="New York, NY|10001"><strong>New York, NY</strong><br/>ZIP 10001</button>
              <button type="button" class="preset-btn" data-loc-preset="Austin, TX|78701"><strong>Austin, TX</strong><br/>ZIP 78701</button>
              <button type="button" class="preset-btn" data-loc-preset="San Jose, CA|95113"><strong>San Jose, CA</strong><br/>ZIP 95113</button>
            </div>
            <form id="location-custom-form">
              <div class="form-group">
                <label for="custom-city-input" class="form-label">Or enter City &amp; ZIP code</label>
                <div style="display:flex;gap:8px;">
                  <input type="text" id="custom-city-input" class="form-control" placeholder="City, State (e.g. Chicago, IL)" required />
                  <input type="text" id="custom-zip-input" class="form-control" style="max-width:110px;" placeholder="ZIP" required />
                </div>
              </div>
              <button type="submit" class="btn btn-primary btn-block">Apply Delivery Location</button>
            </form>
          </div>
        </div>
      </div>

      <!-- Account Sign-In Modal -->
      <div class="modal-backdrop" id="account-modal" role="dialog" aria-modal="true" aria-labelledby="acc-modal-title">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title" id="acc-modal-title">Account &amp; Sign In</h3>
            <button type="button" class="modal-close-btn" data-close-modal>&times;</button>
          </div>
          <div class="modal-body" id="account-modal-body"></div>
        </div>
      </div>

      <!-- Returns & Orders Modal -->
      <div class="modal-backdrop" id="orders-modal" role="dialog" aria-modal="true" aria-labelledby="ord-modal-title">
        <div class="modal-dialog modal-lg">
          <div class="modal-header">
            <h3 class="modal-title" id="ord-modal-title">Your Orders &amp; Returns</h3>
            <button type="button" class="modal-close-btn" data-close-modal>&times;</button>
          </div>
          <div class="modal-body" id="orders-modal-body"></div>
        </div>
      </div>

      <!-- Prime Membership Modal -->
      <div class="modal-backdrop" id="prime-modal" role="dialog" aria-modal="true" aria-labelledby="prime-modal-title">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title" id="prime-modal-title">Amazon Prime Membership</h3>
            <button type="button" class="modal-close-btn" data-close-modal>&times;</button>
          </div>
          <div class="modal-body" id="prime-modal-body"></div>
        </div>
      </div>

      <!-- Customer Service Modal -->
      <div class="modal-backdrop" id="service-modal" role="dialog" aria-modal="true" aria-labelledby="srv-modal-title">
        <div class="modal-dialog modal-lg">
          <div class="modal-header">
            <h3 class="modal-title" id="srv-modal-title">Customer Service &amp; Help Center</h3>
            <button type="button" class="modal-close-btn" data-close-modal>&times;</button>
          </div>
          <div class="modal-body">
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:18px;">
              <div style="border:1px solid var(--border-light);border-radius:6px;padding:12px;">
                <h4 style="margin-bottom:4px;">Track or Return Orders</h4>
                <p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:8px;">Check order status or start a 30-day hassle-free return.</p>
                <button type="button" class="btn btn-secondary btn-sm" data-open-orders>View Orders</button>
              </div>
              <div style="border:1px solid var(--border-light);border-radius:6px;padding:12px;">
                <h4 style="margin-bottom:4px;">Prime &amp; Delivery</h4>
                <p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:8px;">Manage free next-day delivery and Prime benefits.</p>
                <button type="button" class="btn btn-secondary btn-sm" data-open-prime>Manage Prime</button>
              </div>
            </div>
            <h4 style="margin-bottom:8px;">Send us a Message</h4>
            <form id="support-contact-form">
              <div class="form-group">
                <label class="form-label" for="srv-topic">Topic</label>
                <select id="srv-topic" class="form-control">
                  <option>Order Delivery Question</option>
                  <option>Return or Refund Request</option>
                  <option>Payment &amp; Promo Codes</option>
                  <option>Product Warranty Support</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="srv-msg">How can we help?</label>
                <textarea id="srv-msg" class="form-control" rows="3" placeholder="Describe your question..." required></textarea>
              </div>
              <button type="submit" class="btn btn-primary">Submit Support Request</button>
            </form>
          </div>
        </div>
      </div>

      <!-- General Info / Footer Policy Modal -->
      <div class="modal-backdrop" id="info-modal" role="dialog" aria-modal="true" aria-labelledby="info-modal-title">
        <div class="modal-dialog modal-lg">
          <div class="modal-header">
            <h3 class="modal-title" id="info-modal-title">Information</h3>
            <button type="button" class="modal-close-btn" data-close-modal>&times;</button>
          </div>
          <div class="modal-body" id="info-modal-body"></div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper);
  }

  // =========================================================================
  // SHARED HEADER, DRAWER & MODAL CONTROLLERS
  // =========================================================================
  function syncLocationUI() {
    const loc = JSON.parse(localStorage.getItem(LOC_KEY) || '{"city":"Seattle, WA","zip":"98101"}');
    document.querySelectorAll("[data-location-display]").forEach((el) => {
      el.textContent = `${loc.city.split(",")[0]} ${loc.zip}`;
    });
  }

  function syncUserUI() {
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    document.querySelectorAll("[data-user-greeting]").forEach((el) => {
      el.textContent = user ? `Hello, ${user.name.split(" ")[0]}` : "Hello, sign in";
    });
    const drawerGreeting = document.getElementById("drawer-greeting");
    if (drawerGreeting) {
      drawerGreeting.textContent = user ? `Hello, ${user.name}` : "Hello, Sign in";
    }
  }

  function syncLangUI() {
    const lang = localStorage.getItem(LANG_KEY) || "EN";
    document.querySelectorAll("[data-lang-label]").forEach((el) => {
      el.textContent = lang;
    });
    document.querySelectorAll(".lang-option").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
    });
  }

  function syncPrimeUI() {
    const isPrime = localStorage.getItem(PRIME_KEY) === "true";
    document.querySelectorAll(".subnav-prime-btn").forEach((btn) => {
      btn.classList.toggle("prime-active", isPrime);
      const txt = btn.querySelector("[data-prime-label]");
      if (txt) txt.textContent = isPrime ? "Prime Active" : "Try Prime";
    });
  }

  function renderAccountModal() {
    const body = document.getElementById("account-modal-body");
    if (!body) return;
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");

    if (user) {
      body.innerHTML = `
        <div style="padding:14px;background:#f7f8f8;border-radius:8px;margin-bottom:16px;">
          <div style="font-size:1.05rem;font-weight:700;">Signed in as ${window.Store.escapeHtml(user.name)}</div>
          <div style="font-size:0.86rem;color:var(--text-secondary);">${window.Store.escapeHtml(user.email)}</div>
        </div>
        <div style="display:grid;gap:10px;margin-bottom:16px;">
          <a href="wishlist.html" class="btn btn-secondary btn-block">Your Wishlist</a>
          <a href="cart.html" class="btn btn-secondary btn-block">Shopping Cart</a>
          <button type="button" class="btn btn-secondary btn-block" data-open-orders>Your Orders</button>
        </div>
        <button type="button" class="btn btn-outline-dark btn-block" id="sign-out-btn">Sign Out</button>
      `;
    } else {
      body.innerHTML = `
        <form id="sign-in-form">
          <div class="form-group">
            <label class="form-label" for="signin-name">Full Name</label>
            <input type="text" id="signin-name" class="form-control" placeholder="e.g. Alex Johnson" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="signin-email">Email Address</label>
            <input type="email" id="signin-email" class="form-control" placeholder="alex@example.com" required />
          </div>
          <button type="submit" class="btn btn-primary btn-block">Sign In to Account</button>
        </form>
        <p style="font-size:0.78rem;color:var(--text-secondary);margin-top:12px;">
          Demo sign-in saves your profile locally in your browser for personalized greetings and fast checkout.
        </p>
      `;
    }
  }

  function renderOrdersModal() {
    const body = document.getElementById("orders-modal-body");
    if (!body) return;
    const orders = window.Store.cart?.loadOrders() || [];

    if (!orders.length) {
      body.innerHTML = `
        <div class="empty-state" style="box-shadow:none;padding:24px 10px;">
          <h3>No orders placed yet</h3>
          <p>When you place an order from your Shopping Cart, it will appear here with tracking details.</p>
          <a href="products.html" class="btn btn-primary">Start Shopping</a>
        </div>
      `;
      return;
    }

    body.innerHTML = orders
      .map(
        (ord) => `
      <div style="border:1px solid var(--border-light);border-radius:8px;margin-bottom:14px;overflow:hidden;">
        <div style="background:#f0f2f2;padding:10px 14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:0.82rem;">
          <div><strong>Order #${window.Store.escapeHtml(ord.orderId)}</strong> &bull; ${new Date(ord.date).toLocaleDateString()}</div>
          <div>Total: <strong>${window.Store.formatPrice(ord.total)}</strong> (${ord.totalItems} items)</div>
        </div>
        <div style="padding:12px 14px;">
          <div style="font-size:0.82rem;color:var(--success-green);font-weight:700;margin-bottom:8px;">Confirmed &bull; Preparing for shipment to ${window.Store.escapeHtml(ord.address)}</div>
          ${ord.items
            .map(
              (item) => `
            <div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--border-subtle);">
              <img src="${item.image}" alt="" style="width:42px;height:42px;object-fit:contain;" />
              <div style="flex:1;font-size:0.85rem;">
                <a href="product-details.html?id=${item.id}">${window.Store.escapeHtml(item.name)}</a>
                <div style="color:var(--text-secondary);font-size:0.78rem;">Qty: ${item.quantity} &times; ${window.Store.formatPrice(item.price)}</div>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `
      )
      .join("");
  }

  function renderPrimeModal() {
    const body = document.getElementById("prime-modal-body");
    if (!body) return;
    const isPrime = localStorage.getItem(PRIME_KEY) === "true";

    body.innerHTML = `
      <div style="text-align:center;padding:8px 0 14px;">
        <img src="assets/icons/prime.svg" alt="Prime" style="height:32px;margin:0 auto 10px;" />
        <h4 style="font-size:1.15rem;margin-bottom:8px;">${isPrime ? "Your Prime Membership is Active!" : "Enjoy Fast, FREE Next-Day Delivery"}</h4>
        <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:16px;">
          Prime members get unlimited FREE shipping with no minimum order, priority lightning deals, and promo savings (try <strong>PRIME20</strong> at checkout).
        </p>
        <button type="button" id="toggle-prime-btn" class="btn ${isPrime ? "btn-secondary" : "btn-primary"} btn-lg btn-block">
          ${isPrime ? "Deactivate Prime Demo" : "Activate Free 30-Day Prime Trial"}
        </button>
      </div>
    `;
  }

  const INFO_MODAL_CONTENT = {
    about: {
      title: "About Amazon Clone Store",
      html: `<p style="margin-bottom:10px;">Built with modern web standards (HTML5, CSS3, and Vanilla JavaScript), this storefront delivers a seamless online shopping experience across electronics, mobiles, fashion, home essentials, books, beauty, sports, and gaming.</p><p>Enjoy instant search suggestions, multi-criteria filtering, persistent cart &amp; wishlist storage, and responsive design on every device.</p>`
    },
    careers: {
      title: "Careers at Our Storefront",
      html: `<p style="margin-bottom:10px;">We're passionate about customer obsession, operational excellence, and accessible web engineering.</p><ul style="list-style:disc;padding-left:20px;"><li>Frontend UI/UX Engineers</li><li>Supply Chain &amp; Fulfillment Specialists</li><li>Customer Experience Advocates</li></ul>`
    },
    privacy: {
      title: "Privacy Notice",
      html: `<p style="margin-bottom:10px;">Your privacy matters. This client-side storefront stores your shopping cart, wishlist, delivery ZIP preference, and demo order history strictly inside your browser's <code>localStorage</code>.</p><p>No personal data is transmitted to external servers.</p>`
    },
    terms: {
      title: "Conditions of Use",
      html: `<p style="margin-bottom:10px;">By using this e-commerce storefront, you agree that product listings, prices, promotions (<code>SAVE10</code>, <code>PRIME20</code>), and simulated checkout flows are provided for interactive shopping demonstration.</p>`
    }
  };

  function initSharedShell() {
    injectGlobalOverlays();

    const drawer = document.getElementById("nav-drawer");
    const backdrop = document.getElementById("drawer-backdrop");

    function closeAllDrawers() {
      drawer?.classList.remove("open");
      document.getElementById("filter-sidebar")?.classList.remove("open");
      backdrop?.classList.remove("open");
    }

    function openNavDrawer() {
      drawer?.classList.add("open");
      backdrop?.classList.add("open");
    }

    document.querySelectorAll("[data-open-drawer]").forEach((btn) => {
      btn.addEventListener("click", openNavDrawer);
    });
    document.getElementById("drawer-close-btn")?.addEventListener("click", closeAllDrawers);
    backdrop?.addEventListener("click", closeAllDrawers);

    // Language dropdown
    const langBtn = document.getElementById("nav-lang-btn");
    const langDropdown = document.getElementById("lang-dropdown");
    langBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      langDropdown?.classList.toggle("open");
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav-lang-wrap")) {
        langDropdown?.classList.remove("open");
      }
    });
    document.addEventListener("click", (e) => {
      const opt = e.target.closest(".lang-option");
      if (!opt) return;
      const lang = opt.getAttribute("data-lang");
      localStorage.setItem(LANG_KEY, lang);
      syncLangUI();
      langDropdown?.classList.remove("open");
      toast(`Language & region updated to ${lang}.`, "info");
    });

    // Global Modal triggers
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-modal]")) {
        document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
        return;
      }
      if (e.target.classList.contains("modal-backdrop")) {
        e.target.classList.remove("open");
        return;
      }
      if (e.target.closest("[data-open-location]")) {
        closeAllDrawers();
        document.getElementById("location-modal")?.classList.add("open");
        return;
      }
      if (e.target.closest("[data-open-account]")) {
        closeAllDrawers();
        renderAccountModal();
        document.getElementById("account-modal")?.classList.add("open");
        return;
      }
      if (e.target.closest("[data-open-orders]")) {
        closeAllDrawers();
        document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
        renderOrdersModal();
        document.getElementById("orders-modal")?.classList.add("open");
        return;
      }
      if (e.target.closest("[data-open-prime]")) {
        closeAllDrawers();
        renderPrimeModal();
        document.getElementById("prime-modal")?.classList.add("open");
        return;
      }
      if (e.target.closest("[data-open-service]")) {
        closeAllDrawers();
        document.getElementById("service-modal")?.classList.add("open");
        return;
      }
      const infoBtn = e.target.closest("[data-open-info]");
      if (infoBtn) {
        const key = infoBtn.getAttribute("data-open-info");
        const content = INFO_MODAL_CONTENT[key];
        if (content) {
          document.getElementById("info-modal-title").textContent = content.title;
          document.getElementById("info-modal-body").innerHTML = content.html;
          document.getElementById("info-modal")?.classList.add("open");
        }
        return;
      }

      // Location Preset
      const preset = e.target.closest("[data-loc-preset]");
      if (preset) {
        const [city, zip] = preset.getAttribute("data-loc-preset").split("|");
        localStorage.setItem(LOC_KEY, JSON.stringify({ city, zip }));
        syncLocationUI();
        document.getElementById("location-modal")?.classList.remove("open");
        toast(`Delivering to ${city} ${zip}`, "success");
        return;
      }

      // Sign out
      if (e.target.id === "sign-out-btn") {
        localStorage.removeItem(USER_KEY);
        syncUserUI();
        renderAccountModal();
        toast("Signed out successfully.", "info");
        return;
      }

      // Toggle Prime
      if (e.target.id === "toggle-prime-btn") {
        const next = localStorage.getItem(PRIME_KEY) !== "true";
        localStorage.setItem(PRIME_KEY, String(next));
        syncPrimeUI();
        renderPrimeModal();
        window.Store.cart?.updateCartUI();
        toast(next ? "Prime Membership activated! Enjoy Free Next-Day Delivery." : "Prime Membership deactivated.", "success");
      }
    });

    // Forms inside modals
    document.addEventListener("submit", (e) => {
      if (e.target.id === "location-custom-form") {
        e.preventDefault();
        const city = document.getElementById("custom-city-input")?.value.trim();
        const zip = document.getElementById("custom-zip-input")?.value.trim();
        if (!city || !zip) return;
        localStorage.setItem(LOC_KEY, JSON.stringify({ city, zip }));
        syncLocationUI();
        document.getElementById("location-modal")?.classList.remove("open");
        toast(`Delivering to ${city} ${zip}`, "success");
      } else if (e.target.id === "sign-in-form") {
        e.preventDefault();
        const name = document.getElementById("signin-name")?.value.trim();
        const email = document.getElementById("signin-email")?.value.trim();
        if (!name || !email) return;
        localStorage.setItem(USER_KEY, JSON.stringify({ name, email }));
        syncUserUI();
        document.getElementById("account-modal")?.classList.remove("open");
        toast(`Welcome back, ${name}!`, "success");
      } else if (e.target.id === "support-contact-form") {
        e.preventDefault();
        const msgEl = document.getElementById("srv-msg");
        if (msgEl) msgEl.value = "";
        document.getElementById("service-modal")?.classList.remove("open");
        toast("Support ticket received! Our team will reply shortly.", "success");
      }
    });

    // Footer Back to Top
    document.getElementById("back-to-top-btn")?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Escape key closes modals & drawers
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllDrawers();
        document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
      }
    });

    syncLocationUI();
    syncUserUI();
    syncLangUI();
    syncPrimeUI();
    window.Store.search?.initHeaderSearch();
    window.Store.cart?.updateCartUI();
    window.Store.wishlist?.updateWishlistUI();
  }

  // =========================================================================
  // HOME PAGE CONTROLLER (index.html)
  // =========================================================================
  function initHomePage() {
    const heroTrack = document.getElementById("hero-track");
    if (!heroTrack) return;

    // 1. Hero Slider
    const slides = heroTrack.querySelectorAll(".hero-slide");
    const dots = document.querySelectorAll(".hero-dot");
    const prevBtn = document.getElementById("hero-prev-btn");
    const nextBtn = document.getElementById("hero-next-btn");
    const heroSection = document.getElementById("hero-section");
    let currentSlide = 0;
    let timer = null;

    function goToSlide(idx) {
      currentSlide = (idx + slides.length) % slides.length;
      heroTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
      dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === currentSlide);
        dot.setAttribute("aria-selected", i === currentSlide ? "true" : "false");
      });
    }

    function startAutoPlay() {
      stopAutoPlay();
      timer = setInterval(() => goToSlide(currentSlide + 1), 5000);
    }

    function stopAutoPlay() {
      if (timer) clearInterval(timer);
    }

    prevBtn?.addEventListener("click", () => {
      goToSlide(currentSlide - 1);
      startAutoPlay();
    });

    nextBtn?.addEventListener("click", () => {
      goToSlide(currentSlide + 1);
      startAutoPlay();
    });

    dots.forEach((dot, idx) => {
      dot.addEventListener("click", () => {
        goToSlide(idx);
        startAutoPlay();
      });
    });

    heroSection?.addEventListener("mouseenter", stopAutoPlay);
    heroSection?.addEventListener("mouseleave", startAutoPlay);
    startAutoPlay();

    // 2. Render 8 Category Cards
    const catGrid = document.getElementById("home-category-grid");
    if (catGrid) {
      const counts = window.Store.PRODUCTS.reduce((acc, p) => {
        acc[p.category] = (acc[p.category] || 0) + 1;
        return acc;
      }, {});
      catGrid.innerHTML = window.Store.CATEGORIES.map(
        (cat) => `
        <a href="products.html?category=${encodeURIComponent(cat.name)}" class="category-card">
          <div>
            <h2 class="category-card-title">${window.Store.escapeHtml(cat.name)}</h2>
            <div class="category-card-img-wrap">
              <img src="${cat.image}" alt="${window.Store.escapeHtml(cat.name)}" loading="lazy" />
            </div>
          </div>
          <div class="category-card-footer">
            <span class="section-link">Shop now &rarr;</span>
            <span class="category-count">${counts[cat.name] || 0} items</span>
          </div>
        </a>
      `
      ).join("");
    }

    // 3. Today's Deals Grid (highest discount products)
    const dealsGrid = document.getElementById("home-deals-grid");
    if (dealsGrid) {
      const deals = [...window.Store.PRODUCTS]
        .sort((a, b) => window.Store.getDiscountPercent(b) - window.Store.getDiscountPercent(a))
        .slice(0, 4);
      dealsGrid.innerHTML = deals.map((p) => window.Store.renderProductCard(p)).join("");
    }

    // 4. Best Sellers Grid (8 items)
    const bestGrid = document.getElementById("home-bestsellers-grid");
    if (bestGrid) {
      const best = [...window.Store.PRODUCTS]
        .sort((a, b) => b.popularity - a.popularity)
        .slice(0, 8);
      bestGrid.innerHTML = best.map((p) => window.Store.renderProductCard(p)).join("");
    }

    // 5. Recently Viewed / Recommended Picks
    const recentGrid = document.getElementById("home-recent-grid");
    if (recentGrid) {
      const recentIds = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      let picks = recentIds.map((id) => window.Store.getProductById(id)).filter(Boolean);
      if (picks.length < 4) {
        const used = new Set(picks.map((p) => p.id));
        const extra = window.Store.PRODUCTS.filter((p) => !used.has(p.id) && p.rating >= 4.7).slice(0, 4 - picks.length);
        picks = picks.concat(extra);
      }
      recentGrid.innerHTML = picks.slice(0, 4).map((p) => window.Store.renderProductCard(p)).join("");
    }

    window.Store.wishlist?.syncHeartButtons();
  }

  // =========================================================================
  // PRODUCT DETAILS PAGE CONTROLLER (product-details.html)
  // =========================================================================
  function initProductDetailsPage() {
    const root = document.getElementById("pdp-root");
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const pid = Number(params.get("id")) || 1;
    const product = window.Store.getProductById(pid);

    if (!product) {
      root.innerHTML = `
        <div class="empty-state">
          <h2>Product Not Found</h2>
          <p>The product you are looking for is unavailable or may have been moved.</p>
          <a href="products.html" class="btn btn-primary btn-lg">Browse All Products</a>
        </div>
      `;
      return;
    }

    document.title = `${product.name} | Amazon Clone`;

    // Track recently viewed
    try {
      const recent = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").filter((id) => id !== product.id);
      recent.unshift(product.id);
      localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, 8)));
    } catch {
      // ignore storage errors
    }

    // Breadcrumb
    const bcCat = document.getElementById("pdp-bc-cat");
    const bcTitle = document.getElementById("pdp-bc-title");
    if (bcCat) {
      bcCat.textContent = product.category;
      bcCat.href = `products.html?category=${encodeURIComponent(product.category)}`;
    }
    if (bcTitle) bcTitle.textContent = product.name;

    const discount = window.Store.getDiscountPercent(product);
    const isWishlisted = window.Store.wishlist?.has(product.id);
    const loc = JSON.parse(localStorage.getItem(LOC_KEY) || '{"city":"Seattle, WA","zip":"98101"}');
    let selectedVariant = product.variants?.[0] || "Standard";
    let qty = 1;

    const galleryThumbs = [
      { src: product.image, label: "Front View" },
      { src: product.image, label: "Detail View" },
      { src: product.image, label: "Packaging" }
    ];

    root.innerHTML = `
      <div class="pdp-shell">
        <div class="pdp-grid">
          <!-- Gallery -->
          <div class="pdp-gallery">
            <div class="pdp-main-img-box">
              <button
                type="button"
                class="wishlist-icon-btn pdp-wishlist-fab ${isWishlisted ? "active" : ""}"
                data-wishlist-toggle="${product.id}"
                aria-label="Toggle Wishlist"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="${isWishlisted ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
              </button>
              <img id="pdp-main-img" src="${product.image}" alt="${window.Store.escapeHtml(product.name)}" />
            </div>
            <div class="pdp-thumbs">
              ${galleryThumbs
                .map(
                  (t, idx) => `
                <button type="button" class="pdp-thumb-btn ${idx === 0 ? "active" : ""}" data-thumb-idx="${idx}" aria-label="${t.label}">
                  <img src="${t.src}" alt="${t.label}" style="${idx === 1 ? "transform:scale(1.12);" : idx === 2 ? "filter:contrast(1.06);" : ""}" />
                </button>
              `
                )
                .join("")}
            </div>
          </div>

          <!-- Center Info -->
          <div>
            <a href="products.html?brand=${encodeURIComponent(product.brand)}" class="pdp-brand-link">Visit the ${window.Store.escapeHtml(product.brand)} Store</a>
            <h1 class="pdp-title">${window.Store.escapeHtml(product.name)}</h1>

            <div class="pdp-rating-bar">
              <span class="rating-score">${product.rating.toFixed(1)}</span>
              <span class="stars">${window.Store.renderStars(product.rating)}</span>
              <a href="#pdp-reviews-section" class="review-count">${product.reviewsCount.toLocaleString()} ratings</a>
              ${product.badge ? `<span class="badge-bestseller">${window.Store.escapeHtml(product.badge)}</span>` : ""}
            </div>

            <div class="pdp-price-box">
              <div class="pdp-price-main">
                ${discount > 0 ? `<span class="pdp-discount-big">-${discount}%</span>` : ""}
                <span class="pdp-price-big">${window.Store.formatPrice(product.price)}</span>
              </div>
              ${product.originalPrice > product.price ? `<div class="pdp-mrp">List Price: <span style="text-decoration:line-through;">${window.Store.formatPrice(product.originalPrice)}</span> &bull; You Save: <strong style="color:var(--deal-red);">${window.Store.formatPrice(product.originalPrice - product.price)}</strong></div>` : ""}
              <div style="font-size:0.82rem;color:var(--text-secondary);margin-top:4px;">Inclusive of all taxes &bull; FREE Returns</div>
            </div>

            ${
              product.variants?.length
                ? `
              <div class="pdp-variants">
                <div class="pdp-variants-label">Option: <strong id="pdp-selected-variant">${window.Store.escapeHtml(selectedVariant)}</strong></div>
                <div class="variant-pills">
                  ${product.variants
                    .map(
                      (v, i) => `
                    <button type="button" class="variant-pill ${i === 0 ? "active" : ""}" data-variant-choice="${window.Store.escapeHtml(v)}">${window.Store.escapeHtml(v)}</button>
                  `
                    )
                    .join("")}
                </div>
              </div>
            `
                : ""
            }

            <div class="pdp-offers-box">
              <div class="pdp-offers-title">Available Offers</div>
              <div class="offers-grid">
                <div class="offer-card">
                  <h4>Bank Offer</h4>
                  <p>10% instant discount up to $50 on Prime Rewards Visa Card.</p>
                </div>
                <div class="offer-card">
                  <h4>Promo Code</h4>
                  <p>Use code <strong>SAVE10</strong> at cart for extra 10% savings.</p>
                </div>
                <div class="offer-card">
                  <h4>No-Cost EMI</h4>
                  <p>From ${window.Store.formatPrice(product.price / 6)}/mo for 6 months.</p>
                </div>
              </div>
            </div>

            <div class="pdp-description">
              <h3>About this item</h3>
              <p>${window.Store.escapeHtml(product.description)}</p>
              <ul class="pdp-bullets">
                ${product.bullets.map((b) => `<li>${window.Store.escapeHtml(b)}</li>`).join("")}
              </ul>

              <h3>Technical Specifications</h3>
              <table class="pdp-specs-table">
                <tbody>
                  ${Object.entries(product.specs)
                    .map(([k, v]) => `<tr><th>${window.Store.escapeHtml(k)}</th><td>${window.Store.escapeHtml(v)}</td></tr>`)
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Buy Box -->
          <aside class="pdp-buy-box" aria-label="Purchase options">
            <div class="buy-box-price">${window.Store.formatPrice(product.price)}</div>
            <div class="buy-box-delivery">
              ${product.prime ? `<span class="prime-badge"><span class="prime-check">&#10003;</span>prime</span> ` : ""}
              FREE delivery <strong>${window.Store.getDeliveryDateText(product.deliveryDays)}</strong>
              <div style="margin-top:4px;color:var(--link-teal);">Deliver to ${window.Store.escapeHtml(loc.city)} ${window.Store.escapeHtml(loc.zip)}</div>
            </div>

            <div class="stock-status">In Stock (${product.stock} left)</div>

            <div class="qty-selector-row">
              <span>Quantity:</span>
              <div class="qty-stepper">
                <button type="button" id="pdp-qty-dec" aria-label="Decrease quantity">&minus;</button>
                <span id="pdp-qty-val">1</span>
                <button type="button" id="pdp-qty-inc" aria-label="Increase quantity">+</button>
              </div>
            </div>

            <div class="buy-box-buttons">
              <button type="button" id="pdp-add-cart-btn" class="btn btn-primary btn-lg btn-block">Add to Cart</button>
              <button type="button" id="pdp-buy-now-btn" class="btn btn-orange btn-lg btn-block">Buy Now</button>
              <button
                type="button"
                class="btn btn-secondary btn-block"
                data-wishlist-toggle="${product.id}"
                data-wishlist-text-btn="true"
              >${isWishlisted ? "Saved in Wishlist" : "Add to Wishlist"}</button>
            </div>

            <div class="buy-box-meta">
              <div>Ships from: <strong>Amazon Fulfillment</strong></div>
              <div>Sold by: <strong>${window.Store.escapeHtml(product.brand)} Official</strong></div>
              <div>Returns: <strong>30-day refund / replacement</strong></div>
              <div>Payment: <strong>Secure encrypted transaction</strong></div>
            </div>
          </aside>
        </div>
      </div>

      <!-- Reviews Section -->
      <section class="pdp-reviews-section" id="pdp-reviews-section">
        <h2 class="section-title" style="margin-bottom:18px;">Customer Reviews &amp; Ratings</h2>
        <div class="reviews-layout">
          <div>
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
              <span class="stars" style="font-size:1.3rem;">${window.Store.renderStars(product.rating)}</span>
              <strong style="font-size:1.15rem;">${product.rating.toFixed(1)} out of 5</strong>
            </div>
            <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:14px;">${product.reviewsCount.toLocaleString()} global ratings</p>
            ${[
              [5, 76],
              [4, 15],
              [3, 5],
              [2, 2],
              [1, 2]
            ]
              .map(
                ([star, pct]) => `
              <div class="rating-bar-row">
                <span style="min-width:44px;">${star} star</span>
                <div class="rating-bar-track"><div class="rating-bar-fill" style="width:${pct}%"></div></div>
                <span style="min-width:34px;text-align:right;">${pct}%</span>
              </div>
            `
              )
              .join("")}
          </div>

          <div>
            <div id="pdp-reviews-list"></div>
            <div class="review-form-card">
              <h3 style="font-size:1rem;margin-bottom:10px;">Write a customer review</h3>
              <form id="pdp-review-form">
                <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
                  <input type="text" id="rev-author" class="form-control" style="flex:1;min-width:160px;" placeholder="Your name" required />
                  <select id="rev-rating" class="form-control" style="width:140px;">
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </div>
                <div class="form-group">
                  <input type="text" id="rev-title" class="form-control" placeholder="Review headline (e.g. Exceeded expectations!)" required />
                </div>
                <div class="form-group">
                  <textarea id="rev-body" class="form-control" rows="2" placeholder="Share your experience with this product..." required></textarea>
                </div>
                <button type="submit" class="btn btn-primary btn-sm">Submit Review</button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <!-- Related Products -->
      <section class="section-card">
        <div class="section-header">
          <h2 class="section-title">Related Products in ${window.Store.escapeHtml(product.category)}</h2>
          <a href="products.html?category=${encodeURIComponent(product.category)}" class="section-link">See all &rarr;</a>
        </div>
        <div class="product-grid" id="pdp-related-grid"></div>
      </section>
    `;

    // Gallery thumbnails
    const mainImg = document.getElementById("pdp-main-img");
    root.querySelectorAll(".pdp-thumb-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        root.querySelectorAll(".pdp-thumb-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const idx = Number(btn.getAttribute("data-thumb-idx"));
        if (mainImg) {
          mainImg.style.transform = idx === 1 ? "scale(1.08)" : "scale(1)";
          mainImg.style.filter = idx === 2 ? "contrast(1.06)" : "none";
        }
      });
    });

    // Variant selector
    root.querySelectorAll("[data-variant-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        root.querySelectorAll("[data-variant-choice]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        selectedVariant = btn.getAttribute("data-variant-choice");
        const label = document.getElementById("pdp-selected-variant");
        if (label) label.textContent = selectedVariant;
      });
    });

    // Quantity stepper
    const qtyEl = document.getElementById("pdp-qty-val");
    document.getElementById("pdp-qty-dec")?.addEventListener("click", () => {
      qty = Math.max(1, qty - 1);
      if (qtyEl) qtyEl.textContent = qty;
    });
    document.getElementById("pdp-qty-inc")?.addEventListener("click", () => {
      qty = Math.min(product.stock, qty + 1);
      if (qtyEl) qtyEl.textContent = qty;
    });

    // Add to Cart & Buy Now
    document.getElementById("pdp-add-cart-btn")?.addEventListener("click", () => {
      window.Store.cart?.add(product.id, qty, selectedVariant);
    });
    document.getElementById("pdp-buy-now-btn")?.addEventListener("click", () => {
      window.Store.cart?.add(product.id, qty, selectedVariant, { silent: true });
      window.location.href = "cart.html?checkout=true";
    });

    // Reviews rendering & submission
    const reviewStorageKey = `amz_reviews_${product.id}`;
    const defaultReviews = [
      {
        author: "Sarah M.",
        rating: 5,
        title: "Outstanding quality and fast delivery",
        body: `I've been using the ${product.name} for three weeks now and it performs exactly as advertised. Build quality feels premium.`,
        date: "Verified Purchase"
      },
      {
        author: "David R.",
        rating: 4,
        title: "Great value for the price",
        body: "Arrived next day in great packaging. Works smoothly right out of the box and beats competing brands at this price point.",
        date: "Verified Purchase"
      }
    ];

    function renderReviews() {
      const listEl = document.getElementById("pdp-reviews-list");
      if (!listEl) return;
      let userReviews = [];
      try {
        userReviews = JSON.parse(localStorage.getItem(reviewStorageKey) || "[]");
      } catch {
        userReviews = [];
      }
      const allReviews = [...userReviews, ...defaultReviews];
      listEl.innerHTML = allReviews
        .map(
          (r) => `
        <article class="review-card">
          <div class="review-author">${window.Store.escapeHtml(r.author)} <span class="review-verified">${window.Store.escapeHtml(r.date)}</span></div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
            <span class="stars">${window.Store.renderStars(Number(r.rating))}</span>
            <strong>${window.Store.escapeHtml(r.title)}</strong>
          </div>
          <p style="font-size:0.88rem;color:var(--text-primary);">${window.Store.escapeHtml(r.body)}</p>
        </article>
      `
        )
        .join("");
    }

    document.getElementById("pdp-review-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const author = document.getElementById("rev-author")?.value.trim();
      const rating = Number(document.getElementById("rev-rating")?.value) || 5;
      const title = document.getElementById("rev-title")?.value.trim();
      const body = document.getElementById("rev-body")?.value.trim();
      if (!author || !title || !body) return;

      const existing = JSON.parse(localStorage.getItem(reviewStorageKey) || "[]");
      existing.unshift({ author, rating, title, body, date: "Just now • Verified Customer" });
      localStorage.setItem(reviewStorageKey, JSON.stringify(existing));
      e.target.reset();
      renderReviews();
      toast("Thank you! Your review has been posted.", "success");
    });

    renderReviews();

    // Related products
    const relGrid = document.getElementById("pdp-related-grid");
    if (relGrid) {
      let related = window.Store.PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id);
      if (related.length < 4) {
        const extra = window.Store.PRODUCTS.filter((p) => p.id !== product.id && !related.includes(p)).slice(0, 4 - related.length);
        related = related.concat(extra);
      }
      relGrid.innerHTML = related.slice(0, 4).map((p) => window.Store.renderProductCard(p)).join("");
    }

    window.Store.wishlist?.syncHeartButtons();
  }

  // =========================================================================
  // BOOTSTRAP ON DOM READY
  // =========================================================================
  document.addEventListener("DOMContentLoaded", () => {
    initSharedShell();
    initHomePage();
    initProductDetailsPage();
    window.Store.search?.initCatalogPage();
    if (document.getElementById("cart-page-root")) {
      window.Store.cart?.initCartPage();
    }
    if (document.getElementById("wishlist-page-root")) {
      window.Store.wishlist?.initWishlistPage();
    }
  });
})();
