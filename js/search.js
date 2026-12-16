/* ==========================================================================
   SEARCH AUTOCOMPLETE & CATALOG FILTER/SORT CONTROLLER (js/search.js)
   Powers Header Search Suggestions + products.html filtering & sorting
   ========================================================================== */

(function () {
  "use strict";

  // =========================================================================
  // HEADER SEARCH BAR & LIVE AUTOCOMPLETE SUGGESTIONS
  // =========================================================================
  function initHeaderSearch() {
    const form = document.getElementById("header-search-form");
    const input = document.getElementById("header-search-input");
    const catSelect = document.getElementById("header-search-category");
    const dropdown = document.getElementById("search-suggestions");

    if (!form || !input || !dropdown) return;

    // Populate category dropdown dynamically
    if (catSelect && catSelect.options.length <= 1) {
      window.Store.CATEGORIES.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.name;
        opt.textContent = c.name;
        catSelect.appendChild(opt);
      });
    }

    // Pre-fill from URL if on products.html
    const params = new URLSearchParams(window.location.search);
    if (params.get("search")) input.value = params.get("search");
    if (params.get("category") && catSelect) catSelect.value = params.get("category");

    let activeIndex = -1;

    function renderSuggestions() {
      const q = input.value.trim().toLowerCase();
      const cat = catSelect ? catSelect.value : "All";

      if (!q) {
        dropdown.classList.remove("open");
        dropdown.innerHTML = "";
        return;
      }

      const matches = window.Store.PRODUCTS.filter((p) => {
        const catOk = cat === "All" || p.category === cat;
        const textOk =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q);
        return catOk && textOk;
      }).slice(0, 7);

      activeIndex = -1;

      if (matches.length === 0) {
        dropdown.innerHTML = `
          <div style="padding:14px;font-size:0.86rem;color:var(--text-secondary);">
            No matching suggestions for "<strong>${window.Store.escapeHtml(input.value)}</strong>". Press Enter to search all products.
          </div>
        `;
        dropdown.classList.add("open");
        return;
      }

      dropdown.innerHTML =
        matches
          .map(
            (p, idx) => `
          <div class="suggestion-item" data-sugg-idx="${idx}" data-product-id="${p.id}">
            <img src="${p.image}" alt="" class="suggestion-thumb" />
            <div class="suggestion-info">
              <div class="suggestion-title">${window.Store.escapeHtml(p.name)}</div>
              <div class="suggestion-meta">${window.Store.escapeHtml(p.brand)} &bull; ${window.Store.escapeHtml(p.category)}</div>
            </div>
            <div class="suggestion-price">${window.Store.formatPrice(p.price)}</div>
          </div>
        `
          )
          .join("") +
        `<div class="suggestion-footer" id="sugg-see-all">
          <span>See all results for "${window.Store.escapeHtml(input.value)}"</span>
          <span>&rarr;</span>
        </div>`;

      dropdown.classList.add("open");
    }

    input.addEventListener("input", renderSuggestions);
    input.addEventListener("focus", () => {
      if (input.value.trim()) renderSuggestions();
    });

    input.addEventListener("keydown", (e) => {
      const items = dropdown.querySelectorAll(".suggestion-item");
      if (!dropdown.classList.contains("open") || !items.length) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % items.length;
        items.forEach((el, i) => el.classList.toggle("active", i === activeIndex));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + items.length) % items.length;
        items.forEach((el, i) => el.classList.toggle("active", i === activeIndex));
      } else if (e.key === "Escape") {
        dropdown.classList.remove("open");
      } else if (e.key === "Enter" && activeIndex >= 0) {
        e.preventDefault();
        const pid = items[activeIndex].getAttribute("data-product-id");
        window.location.href = `product-details.html?id=${pid}`;
      }
    });

    dropdown.addEventListener("click", (e) => {
      const item = e.target.closest(".suggestion-item");
      if (item) {
        const pid = item.getAttribute("data-product-id");
        window.location.href = `product-details.html?id=${pid}`;
        return;
      }
      if (e.target.closest("#sugg-see-all")) {
        form.requestSubmit();
      }
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav-search-wrapper")) {
        dropdown.classList.remove("open");
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      dropdown.classList.remove("open");
      const q = input.value.trim();
      const cat = catSelect ? catSelect.value : "All";

      // If already on products.html, filter dynamically without full reload
      if (document.getElementById("catalog-products-grid")) {
        filterState.search = q;
        filterState.category = cat;
        applyCatalogFilters();
        return;
      }

      const url = new URL("products.html", window.location.href);
      if (q) url.searchParams.set("search", q);
      if (cat && cat !== "All") url.searchParams.set("category", cat);
      window.location.href = url.pathname.split("/").pop() + url.search;
    });
  }

  // =========================================================================
  // PRODUCTS CATALOG FILTERING & SORTING (products.html)
  // =========================================================================
  const filterState = {
    search: "",
    category: "All",
    brands: new Set(),
    minPrice: null,
    maxPrice: null,
    pricePreset: "all",
    minRating: 0,
    dealsOnly: false,
    primeOnly: false,
    sort: "popularity"
  };

  function readFiltersFromURL() {
    const params = new URLSearchParams(window.location.search);
    filterState.search = params.get("search") || "";
    filterState.category = params.get("category") || "All";
    filterState.sort = params.get("sort") || "popularity";
    filterState.dealsOnly = params.get("deal") === "true";
    filterState.primeOnly = params.get("prime") === "true";

    const brandParam = params.get("brand");
    filterState.brands.clear();
    if (brandParam) {
      filterState.brands.add(brandParam);
    }
  }

  function syncURLFromFilters() {
    const url = new URL(window.location.href);
    url.search = "";
    if (filterState.search) url.searchParams.set("search", filterState.search);
    if (filterState.category !== "All") url.searchParams.set("category", filterState.category);
    if (filterState.sort !== "popularity") url.searchParams.set("sort", filterState.sort);
    if (filterState.dealsOnly) url.searchParams.set("deal", "true");
    if (filterState.primeOnly) url.searchParams.set("prime", "true");
    window.history.replaceState({}, "", url.toString());
  }

  function renderFilterControls() {
    const catList = document.getElementById("filter-category-list");
    const brandList = document.getElementById("filter-brand-list");
    const sortSelect = document.getElementById("catalog-sort-select");

    if (sortSelect) sortSelect.value = filterState.sort;

    if (catList) {
      const counts = window.Store.PRODUCTS.reduce((acc, p) => {
        acc[p.category] = (acc[p.category] || 0) + 1;
        return acc;
      }, {});
      const cats = ["All", ...window.Store.CATEGORIES.map((c) => c.name)];
      catList.innerHTML = cats
        .map((cat) => {
          const count = cat === "All" ? window.Store.PRODUCTS.length : counts[cat] || 0;
          return `
            <label class="filter-option">
              <input type="radio" name="filter-category" value="${window.Store.escapeHtml(cat)}" ${filterState.category === cat ? "checked" : ""} />
              <span>${cat === "All" ? "All Categories" : window.Store.escapeHtml(cat)}</span>
              <span class="filter-option-count">${count}</span>
            </label>
          `;
        })
        .join("");
    }

    if (brandList) {
      const brandCounts = window.Store.PRODUCTS.reduce((acc, p) => {
        acc[p.brand] = (acc[p.brand] || 0) + 1;
        return acc;
      }, {});
      const brands = Object.keys(brandCounts).sort();
      brandList.innerHTML = brands
        .map(
          (brand) => `
          <label class="filter-option">
            <input type="checkbox" class="filter-brand-cb" value="${window.Store.escapeHtml(brand)}" ${filterState.brands.has(brand) ? "checked" : ""} />
            <span>${window.Store.escapeHtml(brand)}</span>
            <span class="filter-option-count">${brandCounts[brand]}</span>
          </label>
        `
        )
        .join("");
    }

    const dealsCb = document.getElementById("filter-deals-only");
    const primeCb = document.getElementById("filter-prime-only");
    if (dealsCb) dealsCb.checked = filterState.dealsOnly;
    if (primeCb) primeCb.checked = filterState.primeOnly;

    document.querySelectorAll('input[name="filter-rating"]').forEach((r) => {
      r.checked = Number(r.value) === filterState.minRating;
    });
    document.querySelectorAll('input[name="filter-price-preset"]').forEach((r) => {
      r.checked = r.value === filterState.pricePreset;
    });
  }

  function renderActiveChips() {
    const bar = document.getElementById("active-filters-bar");
    if (!bar) return;

    const chips = [];
    if (filterState.search) {
      chips.push(`<span class="filter-chip">Search: "${window.Store.escapeHtml(filterState.search)}" <button type="button" data-clear-chip="search">&times;</button></span>`);
    }
    if (filterState.category !== "All") {
      chips.push(`<span class="filter-chip">${window.Store.escapeHtml(filterState.category)} <button type="button" data-clear-chip="category">&times;</button></span>`);
    }
    filterState.brands.forEach((b) => {
      chips.push(`<span class="filter-chip">${window.Store.escapeHtml(b)} <button type="button" data-clear-brand="${window.Store.escapeHtml(b)}">&times;</button></span>`);
    });
    if (filterState.minPrice !== null || filterState.maxPrice !== null) {
      const minTxt = filterState.minPrice !== null ? `$${filterState.minPrice}` : "$0";
      const maxTxt = filterState.maxPrice !== null ? `$${filterState.maxPrice}` : "Any";
      chips.push(`<span class="filter-chip">Price: ${minTxt} – ${maxTxt} <button type="button" data-clear-chip="price">&times;</button></span>`);
    }
    if (filterState.minRating > 0) {
      chips.push(`<span class="filter-chip">${filterState.minRating}★ &amp; Up <button type="button" data-clear-chip="rating">&times;</button></span>`);
    }
    if (filterState.dealsOnly) {
      chips.push(`<span class="filter-chip">Today's Deals <button type="button" data-clear-chip="deals">&times;</button></span>`);
    }
    if (filterState.primeOnly) {
      chips.push(`<span class="filter-chip">Prime Eligible <button type="button" data-clear-chip="prime">&times;</button></span>`);
    }

    bar.innerHTML = chips.join("");
  }

  function applyCatalogFilters() {
    const grid = document.getElementById("catalog-products-grid");
    const summaryEl = document.getElementById("catalog-results-summary");
    const breadcrumbCat = document.getElementById("catalog-breadcrumb-current");
    if (!grid) return;

    const q = filterState.search.trim().toLowerCase();

    let results = window.Store.PRODUCTS.filter((p) => {
      if (filterState.category !== "All" && p.category !== filterState.category) return false;
      if (filterState.brands.size > 0 && !filterState.brands.has(p.brand)) return false;
      if (filterState.minPrice !== null && p.price < filterState.minPrice) return false;
      if (filterState.maxPrice !== null && p.price > filterState.maxPrice) return false;
      if (filterState.minRating > 0 && p.rating < filterState.minRating) return false;
      if (filterState.dealsOnly && window.Store.getDiscountPercent(p) < 15) return false;
      if (filterState.primeOnly && !p.prime) return false;

      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Sort
    results = [...results].sort((a, b) => {
      switch (filterState.sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "rating":
          return b.rating - a.rating || b.reviewsCount - a.reviewsCount;
        case "discount":
          return window.Store.getDiscountPercent(b) - window.Store.getDiscountPercent(a);
        case "popularity":
        default:
          return b.popularity - a.popularity;
      }
    });

    if (summaryEl) {
      const contextLabel = filterState.search
        ? `for <strong>"${window.Store.escapeHtml(filterState.search)}"</strong>`
        : filterState.category !== "All"
        ? `in <strong>${window.Store.escapeHtml(filterState.category)}</strong>`
        : filterState.dealsOnly
        ? `in <strong>Today's Deals</strong>`
        : "across <strong>All Departments</strong>";

      summaryEl.innerHTML = `Showing <strong>${results.length}</strong> of ${window.Store.PRODUCTS.length} results ${contextLabel}`;
    }

    if (breadcrumbCat) {
      breadcrumbCat.textContent = filterState.category !== "All" ? filterState.category : filterState.dealsOnly ? "Today's Deals" : "All Products";
    }

    renderActiveChips();
    syncURLFromFilters();

    if (results.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1;">
          <div class="empty-state-icon">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </div>
          <h2>No products match your filters</h2>
          <p>Try adjusting your search keywords, price range, or clearing active filters to see more products.</p>
          <button type="button" class="btn btn-primary" id="no-results-reset-btn">Reset All Filters</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = results.map((p) => window.Store.renderProductCard(p)).join("");
    window.Store.wishlist?.syncHeartButtons();
  }

  function resetAllFilters() {
    filterState.search = "";
    filterState.category = "All";
    filterState.brands.clear();
    filterState.minPrice = null;
    filterState.maxPrice = null;
    filterState.pricePreset = "all";
    filterState.minRating = 0;
    filterState.dealsOnly = false;
    filterState.primeOnly = false;
    filterState.sort = "popularity";

    const headerInput = document.getElementById("header-search-input");
    const headerCat = document.getElementById("header-search-category");
    if (headerInput) headerInput.value = "";
    if (headerCat) headerCat.value = "All";

    const minInput = document.getElementById("price-min-input");
    const maxInput = document.getElementById("price-max-input");
    if (minInput) minInput.value = "";
    if (maxInput) maxInput.value = "";

    renderFilterControls();
    applyCatalogFilters();
  }

  function initCatalogPage() {
    const grid = document.getElementById("catalog-products-grid");
    if (!grid) return;

    readFiltersFromURL();
    renderFilterControls();
    applyCatalogFilters();

    const sidebar = document.getElementById("filter-sidebar");
    const mobileFilterBtn = document.getElementById("mobile-filter-toggle");
    const closeFilterBtn = document.getElementById("close-filter-drawer");
    const backdrop = document.getElementById("drawer-backdrop");

    mobileFilterBtn?.addEventListener("click", () => {
      sidebar?.classList.add("open");
      backdrop?.classList.add("open");
    });

    closeFilterBtn?.addEventListener("click", () => {
      sidebar?.classList.remove("open");
      backdrop?.classList.remove("open");
    });

    document.getElementById("catalog-sort-select")?.addEventListener("change", (e) => {
      filterState.sort = e.target.value;
      applyCatalogFilters();
    });

    sidebar?.addEventListener("change", (e) => {
      if (e.target.name === "filter-category") {
        filterState.category = e.target.value;
        applyCatalogFilters();
      } else if (e.target.classList.contains("filter-brand-cb")) {
        if (e.target.checked) filterState.brands.add(e.target.value);
        else filterState.brands.delete(e.target.value);
        applyCatalogFilters();
      } else if (e.target.name === "filter-rating") {
        filterState.minRating = Number(e.target.value) || 0;
        applyCatalogFilters();
      } else if (e.target.name === "filter-price-preset") {
        filterState.pricePreset = e.target.value;
        const [minStr, maxStr] = e.target.value.split("-");
        filterState.minPrice = e.target.value === "all" ? null : Number(minStr);
        filterState.maxPrice = e.target.value === "all" || maxStr === "up" ? null : Number(maxStr);
        const minInput = document.getElementById("price-min-input");
        const maxInput = document.getElementById("price-max-input");
        if (minInput) minInput.value = filterState.minPrice ?? "";
        if (maxInput) maxInput.value = filterState.maxPrice ?? "";
        applyCatalogFilters();
      } else if (e.target.id === "filter-deals-only") {
        filterState.dealsOnly = e.target.checked;
        applyCatalogFilters();
      } else if (e.target.id === "filter-prime-only") {
        filterState.primeOnly = e.target.checked;
        applyCatalogFilters();
      }
    });

    document.getElementById("price-range-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const minVal = document.getElementById("price-min-input")?.value;
      const maxVal = document.getElementById("price-max-input")?.value;
      filterState.minPrice = minVal !== "" ? Number(minVal) : null;
      filterState.maxPrice = maxVal !== "" ? Number(maxVal) : null;
      filterState.pricePreset = "custom";
      document.querySelectorAll('input[name="filter-price-preset"]').forEach((r) => (r.checked = false));
      applyCatalogFilters();
    });

    document.getElementById("clear-all-filters-btn")?.addEventListener("click", resetAllFilters);

    document.addEventListener("click", (e) => {
      if (e.target.id === "no-results-reset-btn") {
        resetAllFilters();
        return;
      }
      const chipType = e.target.getAttribute("data-clear-chip");
      if (chipType) {
        if (chipType === "search") {
          filterState.search = "";
          const hi = document.getElementById("header-search-input");
          if (hi) hi.value = "";
        } else if (chipType === "category") {
          filterState.category = "All";
        } else if (chipType === "price") {
          filterState.minPrice = null;
          filterState.maxPrice = null;
          filterState.pricePreset = "all";
        } else if (chipType === "rating") {
          filterState.minRating = 0;
        } else if (chipType === "deals") {
          filterState.dealsOnly = false;
        } else if (chipType === "prime") {
          filterState.primeOnly = false;
        }
        renderFilterControls();
        applyCatalogFilters();
        return;
      }
      const brandChip = e.target.getAttribute("data-clear-brand");
      if (brandChip) {
        filterState.brands.delete(brandChip);
        renderFilterControls();
        applyCatalogFilters();
      }
    });
  }

  window.Store = window.Store || {};
  window.Store.search = {
    initHeaderSearch,
    initCatalogPage
  };
})();
