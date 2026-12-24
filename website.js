/**
 * Public Customer Website Controller
 * Renders Menu (real food photos), QR Table Menu, Cart & Checkout, Delivery Tracker, Reservations.
 */
(function (global) {
  'use strict';

  let selectedCategory = 'all';
  let searchQuery = '';
  let showcaseTableNo = 4;
  let trackedOrderId = 'ORD-1042';

  function renderWebsite() {
    const root = document.getElementById('view-website');
    if (!root) return;
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    const cartCount = global.AppState.cart.reduce((s, i) => s + i.qty, 0);

    root.innerHTML = `
      <header class="web-header">
        <div class="web-nav-inner">
          <a href="#hero" class="web-logo">
            <div class="web-logo-icon">K</div>
            <div class="web-logo-text">
              <strong>${t('brandName')}</strong>
              <span>${t('brandTag')}</span>
            </div>
          </a>
          <nav class="web-links">
            <a href="#sec-menu">${t('navMenu')}</a>
            <a href="#sec-qr">${t('navQrMenu')}</a>
            <a href="#sec-track">${t('navTrack')}</a>
            <a href="#sec-reserve">${t('navReserve')}</a>
          </nav>
          <div style="display:flex; align-items:center; gap:0.6rem;">
            <button class="cart-trigger-btn" id="btn-open-cart">
              <span>🛒 ${t('openCart')}</span>
              <span class="cart-badge">${cartCount}</span>
            </button>
          </div>
        </div>
        ${global.AppState.activeTableQr ? `
          <div class="qr-active-banner">
            <span>📱 ${t('qrActiveBanner')}${global.AppState.activeTableQr}</span>
            <button id="btn-clear-table-qr">${t('clearTableMode')}</button>
          </div>
        ` : ''}
      </header>

      <section id="hero" class="hero-section">
        <img src="assets/images/hero-restaurant.jpg" alt="${t('brandName')}" class="hero-bg-img" />
        <div class="hero-overlay"></div>
        <div class="hero-content">
          <div>
            <span class="hero-badge">${t('heroBadge')}</span>
            <h1 class="hero-title">${t('heroTitle')}</h1>
            <p class="hero-subtitle">${t('heroSubtitle')}</p>
            <div class="hero-cta-group">
              <a href="#sec-menu" class="btn-primary-warm">🍽️ ${t('btnOrderNow')}</a>
              <a href="#sec-qr" class="btn-outline-light">📱 ${t('btnQrOrder')}</a>
              <button class="btn-outline-light" id="hero-open-erp">📊 ${t('btnOpenErp')}</button>
            </div>
          </div>
          <div class="hero-stats-card">
            <div class="hero-stat-row">
              <span>${t('statsDishes')}</span>
              <strong>${global.AppState.menu.length}+</strong>
            </div>
            <div class="hero-stat-row">
              <span>${t('statsDelivery')}</span>
              <strong>25 min</strong>
            </div>
            <div class="hero-stat-row">
              <span>${t('statsRating')}</span>
              <strong>4.9 ★</strong>
            </div>
          </div>
        </div>
      </section>

      <section id="sec-menu" class="web-section">
        <div class="section-header">
          <h2>${t('menuHeading')}</h2>
          <p>${t('menuSub')}</p>
        </div>

        <div class="menu-controls">
          <div class="cat-pills" id="menu-cat-pills">
            ${[
              ['all', t('catAll')],
              ['somali', t('catSomali')],
              ['grill', t('catGrill')],
              ['fast', t('catFast')],
              ['drinks', t('catDrinks')],
              ['dessert', t('catDessert')]
            ].map(([id, label]) => `
              <button class="cat-pill ${selectedCategory === id ? 'active' : ''}" data-cat="${id}">${label}</button>
            `).join('')}
          </div>
          <div class="menu-search-box">
            <input type="text" id="menu-search-input" value="${escapeHtml(searchQuery)}" placeholder="${t('searchDish')}" />
          </div>
        </div>

        <div class="dish-grid" id="dish-grid">
          ${renderDishCards(lang)}
        </div>
      </section>

      <section id="sec-qr" class="warm-band">
        <div class="web-section">
          <div class="section-header">
            <h2>${t('qrSectionTitle')}</h2>
            <p>${t('qrSectionSub')}</p>
          </div>
          <div class="qr-showcase-grid">
            <div>
              <strong style="display:block; margin-bottom:0.4rem;">${t('selectTable')}</strong>
              <div class="table-selector-grid" id="web-table-chips">
                ${Array.from({ length: 12 }, (_, idx) => idx + 1).map((num) => `
                  <button class="table-chip ${showcaseTableNo === num ? 'active' : ''}" data-table="${num}">
                    ${t('tableWord')} #${num}
                  </button>
                `).join('')}
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:0.75rem;">
                <button class="btn-primary-warm" id="btn-simulate-scan">📱 ${t('simulateScan')} (${t('tableWord')} #${showcaseTableNo})</button>
                <button class="btn-erp" id="btn-download-web-qr">⬇ ${t('downloadQr')}</button>
              </div>
            </div>
            <div class="qr-preview-card">
              <div class="qr-canvas-frame">
                <canvas id="web-table-qr-canvas"></canvas>
              </div>
              <strong style="font-size:1.05rem;">${t('brandName')} • ${t('tableWord')} #${showcaseTableNo}</strong>
              <span style="font-size:0.8rem; color:#64748B;" id="web-qr-url-label"></span>
            </div>
          </div>
        </div>
      </section>

      <section class="web-section">
        <div class="split-cards-2">
          <div id="sec-track" class="web-panel">
            <h3>🛵 ${t('trackTitle')}</h3>
            <p style="color:#64748B; font-size:0.9rem; margin:0;">${t('trackSub')}</p>
            <div class="tracker-search">
              <input type="text" id="track-order-input" value="${escapeHtml(trackedOrderId)}" placeholder="${t('trackPlaceholder')}" />
              <button class="btn-primary-warm" id="btn-track-order">${t('trackBtn')}</button>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:0.4rem; margin-bottom:0.8rem;">
              ${global.AppState.orders.slice(0, 4).map((o) => `
                <button class="chat-chip track-quick-btn" data-order="${o.id}">${o.id} (${o.status})</button>
              `).join('')}
            </div>
            <div id="tracker-result-box">
              ${renderTrackerResult(trackedOrderId, lang)}
            </div>
          </div>

          <div id="sec-reserve" class="web-panel">
            <h3>🥂 ${t('reserveTitle')}</h3>
            <p style="color:#64748B; font-size:0.9rem; margin:0 0 1rem;">${t('reserveSub')}</p>
            <form id="reservation-form" class="form-grid">
              <div class="form-row-2">
                <div>
                  <label class="form-label">${t('customerName')}</label>
                  <input class="form-input" name="name" required placeholder="Axmed Cali" />
                </div>
                <div>
                  <label class="form-label">${t('customerPhone')}</label>
                  <input class="form-input" name="phone" required placeholder="+252 61 ..." />
                </div>
              </div>
              <div class="form-row-2">
                <div>
                  <label class="form-label">${lang === 'so' ? 'Taariikhda' : 'Date'}</label>
                  <input class="form-input" type="date" name="date" required value="2026-12-18" />
                </div>
                <div>
                  <label class="form-label">${lang === 'so' ? 'Waqtiga' : 'Time'}</label>
                  <input class="form-input" type="time" name="time" required value="19:30" />
                </div>
              </div>
              <div class="form-row-2">
                <div>
                  <label class="form-label">${lang === 'so' ? 'Tirada Martida' : 'Guests'}</label>
                  <input class="form-input" type="number" name="guests" min="1" max="20" value="4" required />
                </div>
                <div>
                  <label class="form-label">${lang === 'so' ? 'Miiska La Doorbiday' : 'Preferred Table'}</label>
                  <select class="form-select" name="tableNo">
                    ${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${t('tableWord')} #${i + 1}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div>
                <label class="form-label">${lang === 'so' ? 'Fariin Gaar ah' : 'Special Request'}</label>
                <input class="form-input" name="notes" placeholder="${lang === 'so' ? 'Tusaale: Kuraasta daaqadda' : 'e.g. Window table, birthday'}" />
              </div>
              <button type="submit" class="btn-primary-warm" style="justify-content:center;">${t('reserveBtn')}</button>
            </form>
          </div>
        </div>
      </section>

      <footer class="web-footer">
        <div class="web-footer-inner">
          <div>
            <strong style="color:#FBBF24; font-family:var(--font-serif); font-size:1.15rem;">${t('brandName')}</strong>
            <div style="font-size:0.85rem; margin-top:0.25rem;">Maka Al-Mukarama Road, KM4 • +252 61 555 0199 • Open 07:00 – 23:30</div>
          </div>
          <div style="display:flex; gap:0.75rem;">
            <button class="btn-outline-light" id="footer-open-erp">📊 ${t('btnOpenErp')}</button>
          </div>
        </div>
      </footer>
    `;

    bindWebsiteEvents();
    drawShowcaseQr();
  }

  function renderDishCards(lang) {
    const { t } = global.KulmiyeI18n;
    const q = searchQuery.trim().toLowerCase();
    const filtered = global.AppState.menu.filter((d) => {
      const catOk = selectedCategory === 'all' || d.category === selectedCategory;
      const text = (d.nameSo + ' ' + d.nameEn + ' ' + d.descSo + ' ' + d.descEn).toLowerCase();
      const searchOk = !q || text.includes(q);
      return catOk && searchOk;
    });

    if (filtered.length === 0) {
      return `<div style="grid-column:1/-1; text-align:center; padding:2rem; color:#64748B;">
        ${lang === 'so' ? 'Cunto la mid ah raadintaada lama helin.' : 'No dishes match your search.'}
      </div>`;
    }

    return filtered.map((d) => {
      const avail = global.KulmiyeStore.getDishMaxAvailable(d);
      const name = lang === 'so' ? d.nameSo : d.nameEn;
      const desc = lang === 'so' ? d.descSo : d.descEn;
      const badge = lang === 'so' ? d.badgeSo : d.badgeEn;
      const stockText = avail <= 0
        ? `<span class="kpi-sub danger">${t('outOfStock')}</span>`
        : avail <= 12
          ? `<span class="stock-low">● ${avail} ${lang === 'so' ? 'haray' : 'left'}</span>`
          : `<span class="stock-ok">● ${lang === 'so' ? 'Diyaar' : 'In Stock'}</span>`;

      return `
        <article class="dish-card">
          <div class="dish-img-wrap">
            <img src="${d.image}" alt="${escapeHtml(name)}" loading="lazy" />
            <span class="dish-badge">${escapeHtml(badge)}</span>
            <span class="dish-rating">★ ${d.rating.toFixed(1)}</span>
          </div>
          <div class="dish-body">
            <div class="dish-top-row">
              <h3 class="dish-title">${escapeHtml(name)}</h3>
              <span class="dish-price">${global.KulmiyeStore.formatMoney(d.price)}</span>
            </div>
            <p class="dish-desc">${escapeHtml(desc)}</p>
            <div class="dish-meta">
              <span>⏱ ${d.prepMin} ${t('prepMin')} • ${d.calories}</span>
              ${stockText}
            </div>
            <button class="btn-add-dish" data-add-dish="${d.id}" ${avail <= 0 ? 'disabled' : ''}>
              ${avail <= 0 ? t('outOfStock') : '+ ' + t('addToCart')}
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderTrackerResult(orderId, lang) {
    const order = global.AppState.orders.find(
      (o) => o.id.toUpperCase() === String(orderId || '').trim().toUpperCase()
    );
    if (!order) {
      return `<div style="padding:1rem; background:#F8FAFC; border-radius:10px; color:#64748B; font-size:0.86rem;">
        ${lang === 'so' ? 'Lambarka dalabka lama helin. Tijaabi ORD-1042.' : 'Order ID not found. Try ORD-1042.'}
      </div>`;
    }

    const stages = ['Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];
    const stageLabels = lang === 'so'
      ? ['La Xaqiijiyay', 'La Diyaarinayaa', 'Waddada Ku Jira', 'La Gaarsiiyay']
      : ['Confirmed', 'Preparing', 'On The Way', 'Delivered'];

    let currentIdx = stages.indexOf(order.status);
    if (order.status === 'Ready') currentIdx = 1;
    if (currentIdx === -1) currentIdx = 0;

    const rider = order.riderId ? global.AppState.riders.find((r) => r.id === order.riderId) : null;
    const zone = order.zoneId ? global.DELIVERY_ZONES.find((z) => z.id === order.zoneId) : null;

    return `
      <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:12px; padding:1rem;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
          <strong>${order.id} — ${escapeHtml(order.customerName)}</strong>
          <span class="status-pill pill-amber">${order.status}</span>
        </div>
        <div class="tracker-steps">
          ${stages.map((st, idx) => `
            <div class="track-step ${idx < currentIdx ? 'done' : idx === currentIdx ? 'current' : ''}">
              ${idx <= currentIdx ? '✓ ' : ''}${stageLabels[idx]}
            </div>
          `).join('')}
        </div>
        <div style="font-size:0.84rem; color:#475569; display:grid; gap:0.25rem;">
          <div>📍 ${escapeHtml(order.address)} ${zone ? `(${zone.eta})` : ''}</div>
          ${rider ? `<div>🛵 ${lang === 'so' ? 'Darawalka' : 'Rider'}: <strong>${escapeHtml(rider.name)}</strong> (${rider.vehicle}) • ${rider.phone}</div>` : ''}
          <div>💳 ${order.paymentMethod} • <strong>${global.KulmiyeStore.formatMoney(order.total)}</strong></div>
        </div>
      </div>
    `;
  }

  function drawShowcaseQr() {
    const canvas = document.getElementById('web-table-qr-canvas');
    const urlLabel = document.getElementById('web-qr-url-label');
    if (!canvas || !global.KulmiyeQR) return;
    const payload = `https://kulmiye.rest/qr?table=${showcaseTableNo}&branch=KM4`;
    global.KulmiyeQR.renderToCanvas(canvas, payload, { size: 176, fg: '#1A120E', bg: '#FFFFFF' });
    if (urlLabel) urlLabel.textContent = payload;
  }

  function bindWebsiteEvents() {
    document.getElementById('btn-open-cart')?.addEventListener('click', openCartDrawer);
    document.getElementById('hero-open-erp')?.addEventListener('click', () => global.KulmiyeApp.switchView('dashboard'));
    document.getElementById('footer-open-erp')?.addEventListener('click', () => global.KulmiyeApp.switchView('dashboard'));

    document.getElementById('btn-clear-table-qr')?.addEventListener('click', () => {
      global.AppState.activeTableQr = null;
      global.KulmiyeStore.saveState();
      renderWebsite();
    });

    document.querySelectorAll('#menu-cat-pills .cat-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCategory = btn.dataset.cat;
        renderWebsite();
      });
    });

    const searchInp = document.getElementById('menu-search-input');
    if (searchInp) {
      searchInp.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        const grid = document.getElementById('dish-grid');
        if (grid) {
          grid.innerHTML = renderDishCards(global.AppState.lang);
          bindAddDishButtons();
        }
      });
    }

    bindAddDishButtons();

    document.querySelectorAll('#web-table-chips .table-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        showcaseTableNo = Number(chip.dataset.table);
        renderWebsite();
      });
    });

    document.getElementById('btn-simulate-scan')?.addEventListener('click', () => {
      global.AppState.activeTableQr = showcaseTableNo;
      global.KulmiyeStore.saveState();
      renderWebsite();
      global.KulmiyeApp.showToast(
        global.AppState.lang === 'so'
          ? `Waxaad ku xiran tahay Miiska #${showcaseTableNo} (QR Mode)`
          : `QR Menu active for Table #${showcaseTableNo}`
      );
      document.getElementById('sec-menu')?.scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('btn-download-web-qr')?.addEventListener('click', () => {
      const payload = `https://kulmiye.rest/qr?table=${showcaseTableNo}&branch=KM4`;
      const url = global.KulmiyeQR.toDataURL(payload, { size: 420 });
      const a = document.createElement('a');
      a.href = url;
      a.download = `kulmiye-table-${showcaseTableNo}-qr.png`;
      a.click();
    });

    document.getElementById('btn-track-order')?.addEventListener('click', () => {
      const inp = document.getElementById('track-order-input');
      trackedOrderId = inp ? inp.value : 'ORD-1042';
      const box = document.getElementById('tracker-result-box');
      if (box) box.innerHTML = renderTrackerResult(trackedOrderId, global.AppState.lang);
    });

    document.querySelectorAll('.track-quick-btn').forEach((b) => {
      b.addEventListener('click', () => {
        trackedOrderId = b.dataset.order;
        const inp = document.getElementById('track-order-input');
        if (inp) inp.value = trackedOrderId;
        const box = document.getElementById('tracker-result-box');
        if (box) box.innerHTML = renderTrackerResult(trackedOrderId, global.AppState.lang);
      });
    });

    document.getElementById('reservation-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = {
        id: 'RES-' + (23 + global.AppState.reservations.length),
        name: fd.get('name'),
        phone: fd.get('phone'),
        date: fd.get('date'),
        time: fd.get('time'),
        guests: Number(fd.get('guests')),
        tableNo: Number(fd.get('tableNo')),
        notes: fd.get('notes') || ''
      };
      global.AppState.reservations.unshift(res);
      global.KulmiyeStore.saveState();
      e.target.reset();
      global.KulmiyeApp.showToast(
        global.AppState.lang === 'so'
          ? `Ballanta ${res.id} ee Miiska #${res.tableNo} waa la xaqiijiyay!`
          : `Reservation ${res.id} for Table #${res.tableNo} confirmed!`
      );
    });
  }

  function bindAddDishButtons() {
    document.querySelectorAll('[data-add-dish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        addToCart(btn.dataset.addDish);
      });
    });
  }

  function addToCart(dishId) {
    const dish = global.AppState.menu.find((m) => m.id === dishId);
    if (!dish) return;
    const avail = global.KulmiyeStore.getDishMaxAvailable(dish);
    const existing = global.AppState.cart.find((c) => c.dishId === dishId);
    const nextQty = (existing ? existing.qty : 0) + 1;
    if (nextQty > avail) {
      global.KulmiyeApp.showToast(
        global.AppState.lang === 'so' ? 'Kaydka cuntadan wuu xaddidan yahay!' : 'Ingredient stock limit reached!'
      );
      return;
    }
    if (existing) existing.qty = nextQty;
    else global.AppState.cart.push({ dishId, qty: 1 });
    global.KulmiyeStore.saveState();
    renderWebsite();
    const dName = global.AppState.lang === 'so' ? dish.nameSo : dish.nameEn;
    global.KulmiyeApp.showToast(`+1 ${dName}`);
  }

  // --- Cart Drawer & Checkout ---
  function openCartDrawer() {
    const backdrop = document.getElementById('cart-drawer-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('hidden');
    renderCartDrawerBody();
  }

  function closeCartDrawer() {
    document.getElementById('cart-drawer-backdrop')?.classList.add('hidden');
  }

  function renderCartDrawerBody() {
    const body = document.getElementById('cart-drawer-body');
    const titleEl = document.getElementById('cart-drawer-title');
    if (!body) return;
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    if (titleEl) titleEl.textContent = t('cartTitle');

    const cart = global.AppState.cart;
    if (cart.length === 0) {
      body.innerHTML = `<div style="text-align:center; padding:3rem 1rem; color:#64748B;">
        <div style="font-size:2.5rem; margin-bottom:0.5rem;">🍽️</div>
        <p>${t('cartEmpty')}</p>
      </div>`;
      return;
    }

    const defaultMode = global.AppState.activeTableQr ? 'dine-in' : 'delivery';
    const currentMode = document.getElementById('checkout-mode')?.value || defaultMode;
    const currentZone = document.getElementById('checkout-zone')?.value || 'hodan';

    let subtotal = 0;
    const itemsHtml = cart.map((ci) => {
      const dish = global.AppState.menu.find((m) => m.id === ci.dishId);
      if (!dish) return '';
      subtotal += dish.price * ci.qty;
      const dName = lang === 'so' ? dish.nameSo : dish.nameEn;
      return `
        <div class="cart-item-row">
          <img src="${dish.image}" alt="${escapeHtml(dName)}" />
          <div style="flex:1; min-width:0;">
            <strong style="display:block; font-size:0.88rem;">${escapeHtml(dName)}</strong>
            <span style="font-size:0.8rem; color:#D97706; font-weight:700;">${global.KulmiyeStore.formatMoney(dish.price * ci.qty)}</span>
          </div>
          <div class="qty-ctrl">
            <button type="button" data-cart-dec="${ci.dishId}">-</button>
            <span style="font-weight:700; font-size:0.85rem; min-width:18px; text-align:center;">${ci.qty}</span>
            <button type="button" data-cart-inc="${ci.dishId}">+</button>
          </div>
        </div>
      `;
    }).join('');

    const zoneObj = global.DELIVERY_ZONES.find((z) => z.id === currentZone) || global.DELIVERY_ZONES[0];
    const deliveryFee = currentMode === 'delivery' ? zoneObj.fee : 0;
    const activePromo = global.AppState.appliedPromo ? global.KulmiyeStore.validatePromo(global.AppState.appliedPromo) : null;
    const discountAmt = activePromo ? Number(((subtotal * activePromo.discountPct) / 100).toFixed(2)) : 0;
    const netSubtotal = Math.max(0, subtotal - discountAmt);
    const tax = Number((netSubtotal * 0.05).toFixed(2));
    const grandTotal = netSubtotal + deliveryFee + tax;

    body.innerHTML = `
      <div style="margin-bottom:1.1rem;">${itemsHtml}</div>

      <form id="checkout-form" class="form-grid">
        <div>
          <label class="form-label">${t('orderType')}</label>
          <select class="form-select" id="checkout-mode" name="type">
            <option value="delivery" ${currentMode === 'delivery' ? 'selected' : ''}>🛵 ${t('typeDelivery')}</option>
            <option value="dine-in" ${currentMode === 'dine-in' ? 'selected' : ''}>📱 ${t('typeDineIn')}</option>
            <option value="pickup" ${currentMode === 'pickup' ? 'selected' : ''}>🛍️ ${t('typePickup')}</option>
          </select>
        </div>

        <div id="checkout-delivery-fields" class="${currentMode === 'delivery' ? '' : 'hidden'} form-grid">
          <div>
            <label class="form-label">${t('deliveryZone')}</label>
            <select class="form-select" id="checkout-zone" name="zoneId">
              ${global.DELIVERY_ZONES.map((z) => `
                <option value="${z.id}" ${currentZone === z.id ? 'selected' : ''}>
                  ${lang === 'so' ? z.nameSo : z.nameEn} (+$${z.fee.toFixed(2)} • ${z.eta})
                </option>
              `).join('')}
            </select>
          </div>
          <div>
            <label class="form-label">${t('deliveryAddress')}</label>
            <input class="form-input" name="address" ${currentMode === 'delivery' ? 'required' : ''} placeholder="KM4, Wadada Maka Al-Mukarama..." />
          </div>
        </div>

        <div id="checkout-table-fields" class="${currentMode === 'dine-in' ? '' : 'hidden'}">
          <label class="form-label">${t('tableWord')} #</label>
          <select class="form-select" name="tableNo">
            ${Array.from({ length: 12 }, (_, i) => i + 1).map((n) => `
              <option value="${n}" ${(global.AppState.activeTableQr || 4) === n ? 'selected' : ''}>${t('tableWord')} #${n}</option>
            `).join('')}
          </select>
        </div>

        <div class="form-row-2">
          <div>
            <label class="form-label">${t('customerName')}</label>
            <input class="form-input" name="customerName" required value="${global.AppState.activeTableQr ? 'Miiska #' + global.AppState.activeTableQr : ''}" placeholder="Cabdiraxmaan Xasan" />
          </div>
          <div>
            <label class="form-label">${t('customerPhone')}</label>
            <input class="form-input" name="customerPhone" required placeholder="+252 61 ..." />
          </div>
        </div>

        <div>
          <label class="form-label">${t('paymentMethod')}</label>
          <select class="form-select" name="paymentMethod">
            <option value="EVC Plus">📱 EVC Plus / Mobile Money</option>
            <option value="Cash on Delivery">💵 ${lang === 'so' ? 'Lacag Caddaan ah (Cash)' : 'Cash on Delivery / Cash'}</option>
            <option value="Card / Bank">💳 Card / Bank Transfer</option>
          </select>
        </div>

        <div>
          <label class="form-label">${t('promoCodeLabel')}</label>
          <div style="display:flex; gap:0.45rem;">
            <input class="form-input" id="checkout-promo-input" name="promoCode" value="${escapeHtml(activePromo ? activePromo.code : '')}" placeholder="KULMIYE10" style="text-transform:uppercase;" />
            <button type="button" class="btn-erp" id="btn-apply-promo">${t('applyPromoBtn')}</button>
          </div>
        </div>

        <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:12px; padding:0.9rem; font-size:0.88rem; display:grid; gap:0.35rem;">
          <div style="display:flex; justify-content:space-between;"><span>${t('subtotal')}</span><strong>${global.KulmiyeStore.formatMoney(subtotal)}</strong></div>
          ${discountAmt > 0 ? `<div style="display:flex; justify-content:space-between; color:#059669;"><span>${t('discountLabel')} (${activePromo.code} -${activePromo.discountPct}%)</span><strong>-${global.KulmiyeStore.formatMoney(discountAmt)}</strong></div>` : ''}
          <div style="display:flex; justify-content:space-between;"><span>${t('deliveryFee')}</span><strong id="co-del-fee">${global.KulmiyeStore.formatMoney(deliveryFee)}</strong></div>
          <div style="display:flex; justify-content:space-between;"><span>${t('taxLabel')}</span><strong>${global.KulmiyeStore.formatMoney(tax)}</strong></div>
          <div style="display:flex; justify-content:space-between; border-top:1px solid #CBD5E1; padding-top:0.4rem; font-size:1rem;">
            <strong>${t('grandTotal')}</strong>
            <strong style="color:#D97706;" id="co-grand-total">${global.KulmiyeStore.formatMoney(grandTotal)}</strong>
          </div>
        </div>

        <button type="submit" class="btn-primary-warm" style="justify-content:center; width:100%;">✓ ${t('placeOrderBtn')}</button>
      </form>
    `;

    body.querySelectorAll('[data-cart-inc]').forEach((b) => {
      b.addEventListener('click', () => {
        addToCart(b.dataset.cartInc);
        renderCartDrawerBody();
      });
    });

    body.querySelectorAll('[data-cart-dec]').forEach((b) => {
      b.addEventListener('click', () => {
        const item = global.AppState.cart.find((c) => c.dishId === b.dataset.cartDec);
        if (!item) return;
        item.qty -= 1;
        if (item.qty <= 0) {
          global.AppState.cart = global.AppState.cart.filter((c) => c.dishId !== b.dataset.cartDec);
        }
        global.KulmiyeStore.saveState();
        renderWebsite();
        renderCartDrawerBody();
      });
    });

    const modeSelect = document.getElementById('checkout-mode');
    const zoneSelect = document.getElementById('checkout-zone');
    const updateTotals = () => {
      const m = modeSelect.value;
      document.getElementById('checkout-delivery-fields').classList.toggle('hidden', m !== 'delivery');
      document.getElementById('checkout-table-fields').classList.toggle('hidden', m !== 'dine-in');
      const addrInput = body.querySelector('input[name="address"]');
      if (addrInput) addrInput.required = (m === 'delivery');

      const z = global.DELIVERY_ZONES.find((dz) => dz.id === (zoneSelect?.value || 'hodan')) || global.DELIVERY_ZONES[0];
      const df = m === 'delivery' ? z.fee : 0;
      document.getElementById('co-del-fee').textContent = global.KulmiyeStore.formatMoney(df);
      document.getElementById('co-grand-total').textContent = global.KulmiyeStore.formatMoney(netSubtotal + df + tax);
    };
    modeSelect?.addEventListener('change', updateTotals);
    zoneSelect?.addEventListener('change', updateTotals);

    document.getElementById('btn-apply-promo')?.addEventListener('click', () => {
      const code = document.getElementById('checkout-promo-input')?.value || '';
      const valid = global.KulmiyeStore.validatePromo(code);
      if (!valid) {
        global.AppState.appliedPromo = null;
        global.KulmiyeStore.saveState();
        renderCartDrawerBody();
        global.KulmiyeApp.showToast(lang === 'so' ? 'Promo code ma shaqeynayo!' : 'Invalid or paused promo code!');
        return;
      }
      global.AppState.appliedPromo = valid.code;
      global.KulmiyeStore.saveState();
      renderCartDrawerBody();
      global.KulmiyeApp.showToast(`Promo ${valid.code} (-${valid.discountPct}%) applied!`);
    });

    document.getElementById('checkout-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const order = global.KulmiyeStore.placeCustomerOrder({
        customerName: fd.get('customerName'),
        customerPhone: fd.get('customerPhone'),
        type: fd.get('type'),
        tableNo: fd.get('tableNo'),
        zoneId: fd.get('zoneId'),
        address: fd.get('address'),
        paymentMethod: fd.get('paymentMethod'),
        promoCode: global.AppState.appliedPromo || fd.get('promoCode'),
        cartItems: [...global.AppState.cart]
      });
      trackedOrderId = order.id;
      closeCartDrawer();
      renderWebsite();
      if (global.KulmiyeDashboard) global.KulmiyeDashboard.renderIfVisible();
      showOrderReceiptModal(order);
    });
  }

  function showOrderReceiptModal(order) {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    const html = `
      <div style="text-align:center;">
        <div style="font-size:2.4rem;">✅</div>
        <h3 style="margin:0.25rem 0;">${t('orderSuccessTitle')}</h3>
        <p style="color:#64748B; font-size:0.88rem; margin:0 0 1rem;">
          ${lang === 'so'
            ? `Dalabkaaga <strong>${order.id}</strong> waxaa loo diray jikada & nidaamka xisaabaadka.`
            : `Order <strong>${order.id}</strong> is now live in the kitchen & ERP ledger.`}
        </p>
        <div style="display:inline-block; background:#F8FAFC; padding:12px; border-radius:14px; border:1px solid #E2E8F0; margin-bottom:1rem;">
          <canvas id="receipt-qr-canvas"></canvas>
          <div style="font-size:0.74rem; color:#64748B; margin-top:4px;">${order.id} • ${global.KulmiyeStore.formatMoney(order.total)}</div>
        </div>
        <div style="text-align:left; background:#F8FAFC; padding:0.85rem; border-radius:10px; font-size:0.85rem; margin-bottom:1rem;">
          ${order.items.map((it) => `<div style="display:flex; justify-content:space-between;"><span>${it.qty}x ${escapeHtml(it.name)}</span><strong>${global.KulmiyeStore.formatMoney(it.qty * it.price)}</strong></div>`).join('')}
          <div style="border-top:1px solid #CBD5E1; margin-top:0.5rem; padding-top:0.4rem; display:flex; justify-content:space-between; font-weight:800;">
            <span>${t('grandTotal')}</span><span>${global.KulmiyeStore.formatMoney(order.total)}</span>
          </div>
        </div>
        <button class="btn-primary-warm" style="width:100%; justify-content:center;" onclick="window.KulmiyeApp.closeModal()">OK</button>
      </div>
    `;
    global.KulmiyeApp.openModal(order.id + ' Receipt', html);
    const c = document.getElementById('receipt-qr-canvas');
    if (c && global.KulmiyeQR) {
      global.KulmiyeQR.renderToCanvas(c, `KULMIYE|${order.id}|${order.total.toFixed(2)}|${order.paymentMethod}`, { size: 150 });
    }
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  global.KulmiyeWebsite = {
    renderWebsite,
    addToCart,
    openCartDrawer,
    closeCartDrawer,
    showOrderReceiptModal
  };
})(window);
