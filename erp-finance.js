/**
 * ERP Financial Modules:
 * 1. Executive Dashboard Overview & Live POS/Kitchen Queue
 * 2. Accounting & Balance Sheet (Assets = Liabilities + Equity, P&L, General Journal)
 * 3. Finance (Margins, Budgets vs Actuals, Expense Posting)
 * 4. Cash Management (Cash Till, Bank, EVC+, Shift Reconciliation, Transfers)
 */
(function (global) {
  'use strict';

  let accSubTab = 'bs'; // 'bs' | 'pl' | 'journal'

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function fmt(n) {
    return global.KulmiyeStore.formatMoney(n);
  }

  // =========================================================================
  // 1. OVERVIEW DASHBOARD
  // =========================================================================
  function renderOverview() {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    const summary = global.KulmiyeStore.computeAccountingSummary();

    const totalCash = ['1010', '1020', '1030']
      .map((c) => global.KulmiyeStore.getAccount(c)?.balance || 0)
      .reduce((a, b) => a + b, 0);

    const activeOrders = global.AppState.orders.filter((o) => o.status !== 'Delivered');
    const todayOrdersSum = global.AppState.orders.reduce((s, o) => s + o.total, 0);
    const staffActive = global.AppState.employees.filter((e) => e.status !== 'Off Duty').length;
    const lowStock = global.AppState.inventory.filter((i) => i.qty <= i.reorderLevel);

    return `
      <div class="erp-header">
        <h1>${t('tabOverview')}</h1>
        <div class="erp-actions">
          ${global.KulmiyeStore.hasPermission('accounting') ? `<button class="btn-erp" onclick="window.KulmiyeDashboard.setTab('accounting')">⚖️ ${t('subTabBalanceSheet')}</button>` : ''}
          ${global.KulmiyeStore.hasPermission('permissions') ? `<button class="btn-erp btn-erp-primary" onclick="window.KulmiyeDashboard.setTab('permissions')">🛡️ ${t('tabPermissions')}</button>` : ''}
          <button class="btn-erp btn-erp-accent" onclick="window.KulmiyeApp.switchView('website')">🌐 ${t('backToWebsite')}</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${t('kpiTodayRev')}</div>
          <div class="kpi-value">${fmt(summary.totalRevenue)}</div>
          <div class="kpi-sub up">+${fmt(todayOrdersSum)} ${lang === 'so' ? 'dalabaadka firfircoon' : 'from live orders'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('kpiNetProfit')}</div>
          <div class="kpi-value">${fmt(summary.netIncome)}</div>
          <div class="kpi-sub up">${((summary.netIncome / Math.max(1, summary.totalRevenue)) * 100).toFixed(1)}% ${lang === 'so' ? 'faa’iido saafi ah' : 'net margin'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('kpiTotalCash')}</div>
          <div class="kpi-value">${fmt(totalCash)}</div>
          <div class="kpi-sub">${lang === 'so' ? 'Till + Bank + EVC+' : 'Till + Bank + EVC+'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('kpiActiveOrders')}</div>
          <div class="kpi-value">${activeOrders.length}</div>
          <div class="kpi-sub warn">${global.AppState.orders.length} ${lang === 'so' ? 'wadarta maanta' : 'total today'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('kpiStaffShift')}</div>
          <div class="kpi-value">${staffActive} / ${global.AppState.employees.length}</div>
          <div class="kpi-sub up">${lang === 'so' ? 'Shaqada ku jira' : 'Active on floor'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('kpiLowStock')}</div>
          <div class="kpi-value">${lowStock.length}</div>
          <div class="kpi-sub ${lowStock.length > 0 ? 'danger' : 'up'}">
            ${lowStock.length > 0 ? (lang === 'so' ? 'Degdeg u dalbo' : 'Reorder needed') : 'All stocked'}
          </div>
        </div>
      </div>

      <div class="erp-grid-2">
        <div class="erp-card">
          <div class="erp-card-header">
            <h3>${t('chartRevExpTitle')}</h3>
          </div>
          <div style="width:100%;"><canvas id="chart-rev-exp"></canvas></div>
        </div>
        <div class="erp-card">
          <div class="erp-card-header">
            <h3>${t('chartChannelsTitle')}</h3>
          </div>
          <div style="width:100%;"><canvas id="chart-channels"></canvas></div>
        </div>
      </div>

      <div class="erp-grid-2">
        <div class="erp-card">
          <div class="erp-card-header">
            <h3>🍳 ${t('liveOrdersTitle')}</h3>
          </div>
          <div class="table-wrap">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>${lang === 'so' ? 'Macmiilka' : 'Customer'}</th>
                  <th>${lang === 'so' ? 'Nooca' : 'Type'}</th>
                  <th>${lang === 'so' ? 'Wadarta' : 'Total'}</th>
                  <th>${lang === 'so' ? 'Heerka' : 'Status'}</th>
                  <th class="text-right">${lang === 'so' ? 'Tallaabo' : 'Action'}</th>
                </tr>
              </thead>
              <tbody>
                ${global.AppState.orders.map((o) => `
                  <tr>
                    <td><strong>${o.id}</strong><div style="font-size:0.72rem;color:#64748B;">${o.createdAt}</div></td>
                    <td>${esc(o.customerName)}<div style="font-size:0.72rem;color:#64748B;">${o.items.length} items • ${o.paymentMethod}</div></td>
                    <td><span class="status-pill ${o.type === 'delivery' ? 'pill-amber' : o.type === 'dine-in' ? 'pill-green' : 'pill-blue'}">${o.type === 'dine-in' ? 'QR #' + o.tableNo : o.type}</span></td>
                    <td class="font-mono"><strong>${fmt(o.total)}</strong></td>
                    <td><span class="status-pill ${statusPillClass(o.status)}">${o.status}</span></td>
                    <td class="text-right">
                      ${o.status !== 'Delivered'
                        ? `<button class="btn-erp btn-erp-sm btn-erp-primary" data-advance-order="${o.id}">${lang === 'so' ? 'Gudbi →' : 'Advance →'}</button>`
                        : `<button class="btn-erp btn-erp-sm" data-view-receipt="${o.id}">QR</button>`}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="erp-card">
          <div class="erp-card-header">
            <h3>🔥 ${t('topDishesTitle')}</h3>
          </div>
          <div style="display:grid; gap:0.75rem;">
            ${global.AppState.menu.slice(0, 5).map((d) => {
              const name = lang === 'so' ? d.nameSo : d.nameEn;
              const cogs = global.KulmiyeStore.calculateDishCogs(d);
              const margin = ((d.price - cogs) / d.price) * 100;
              return `
                <div style="display:flex; align-items:center; gap:0.75rem; padding-bottom:0.65rem; border-bottom:1px solid #F1F5F9;">
                  <img src="${d.image}" alt="${esc(name)}" style="width:50px;height:50px;border-radius:10px;object-fit:cover;" />
                  <div style="flex:1; min-width:0;">
                    <strong style="display:block; font-size:0.87rem;">${esc(name)}</strong>
                    <span style="font-size:0.75rem; color:#64748B;">COGS: ${fmt(cogs)} • Margin: ${margin.toFixed(0)}%</span>
                  </div>
                  <strong class="font-mono" style="color:#D97706;">${fmt(d.price)}</strong>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function statusPillClass(st) {
    if (st === 'Delivered') return 'pill-green';
    if (st === 'Out for Delivery' || st === 'Ready') return 'pill-blue';
    if (st === 'Preparing') return 'pill-amber';
    return 'pill-slate';
  }

  function afterRenderOverview() {
    const lang = global.AppState.lang;
    const c1 = document.getElementById('chart-rev-exp');
    const c2 = document.getElementById('chart-channels');
    if (c1 && global.KulmiyeCharts) {
      global.KulmiyeCharts.drawRevenueExpenseChart(c1, global.AppState.weeklyChartData, lang);
    }
    if (c2 && global.KulmiyeCharts) {
      global.KulmiyeCharts.drawChannelDonutChart(c2, global.AppState.orders, lang);
    }

    document.querySelectorAll('[data-advance-order]').forEach((btn) => {
      btn.addEventListener('click', () => {
        advanceOrderStatus(btn.dataset.advanceOrder);
      });
    });

    document.querySelectorAll('[data-view-receipt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ord = global.AppState.orders.find((o) => o.id === btn.dataset.viewReceipt);
        if (ord && global.KulmiyeWebsite) global.KulmiyeWebsite.showOrderReceiptModal(ord);
      });
    });
  }

  function advanceOrderStatus(orderId) {
    const order = global.AppState.orders.find((o) => o.id === orderId);
    if (!order) return;
    const flow = order.type === 'delivery'
      ? ['Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered']
      : ['Confirmed', 'Preparing', 'Ready', 'Delivered'];
    const idx = flow.indexOf(order.status);
    if (idx < flow.length - 1) {
      order.status = flow[idx + 1];
      if (order.status === 'Delivered' && order.riderId) {
        const rider = global.AppState.riders.find((r) => r.id === order.riderId);
        if (rider) {
          rider.completedToday += 1;
          rider.status = 'Available';
        }
      }
      global.KulmiyeStore.saveState();
      global.KulmiyeDashboard.render();
      global.KulmiyeApp.showToast(`${order.id} → ${order.status}`);
    }
  }

  // =========================================================================
  // 2. ACCOUNTING & BALANCE SHEET
  // =========================================================================
  function renderAccounting() {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    const s = global.KulmiyeStore.computeAccountingSummary();

    const currentAssets = s.assets.filter((a) => a.subtype === 'Current');
    const fixedAssets = s.assets.filter((a) => a.subtype === 'Fixed');

    let bodyHtml = '';
    if (accSubTab === 'bs') {
      bodyHtml = `
        <div class="bs-sheet">
          <div class="bs-box">
            <h4>${t('assetsTitle')}</h4>
            <div class="bs-group-title">${t('currentAssets')}</div>
            ${currentAssets.map((a) => `
              <div class="bs-row">
                <span>${a.code} — ${esc(lang === 'so' ? a.nameSo : a.nameEn)}</span>
                <strong class="font-mono">${fmt(a.balance)}</strong>
              </div>
            `).join('')}

            <div class="bs-group-title">${t('fixedAssets')}</div>
            ${fixedAssets.map((a) => `
              <div class="bs-row">
                <span>${a.code} — ${esc(lang === 'so' ? a.nameSo : a.nameEn)}</span>
                <strong class="font-mono">${fmt(a.balance)}</strong>
              </div>
            `).join('')}

            <div class="bs-total-row">
              <span>${t('totalAssets')}</span>
              <span class="font-mono">${fmt(s.totalAssets)}</span>
            </div>
          </div>

          <div class="bs-box">
            <h4>${t('liabilitiesTitle')} & ${t('equityTitle')}</h4>
            <div class="bs-group-title">${t('liabilitiesTitle')}</div>
            ${s.liabilities.map((a) => `
              <div class="bs-row">
                <span>${a.code} — ${esc(lang === 'so' ? a.nameSo : a.nameEn)}</span>
                <strong class="font-mono">${fmt(a.balance)}</strong>
              </div>
            `).join('')}
            <div class="bs-row" style="font-weight:700; color:#0F172A; border-top:1px solid #CBD5E1; margin-top:4px; padding-top:6px;">
              <span>${lang === 'so' ? 'Wadarta Deymaha' : 'Total Liabilities'}</span>
              <span class="font-mono">${fmt(s.totalLiabilities)}</span>
            </div>

            <div class="bs-group-title" style="margin-top:1.1rem;">${t('equityTitle')}</div>
            ${s.equityAccounts.map((a) => `
              <div class="bs-row">
                <span>${a.code} — ${esc(lang === 'so' ? a.nameSo : a.nameEn)}</span>
                <strong class="font-mono">${fmt(a.balance)}</strong>
              </div>
            `).join('')}
            <div class="bs-row">
              <span>${lang === 'so' ? 'Faa’iidada Xilligan (Net Income)' : 'Current Period Net Income'}</span>
              <strong class="font-mono" style="color:${s.netIncome >= 0 ? '#059669' : '#DC2626'};">${fmt(s.netIncome)}</strong>
            </div>

            <div class="bs-total-row">
              <span>${t('totalLiabEq')}</span>
              <span class="font-mono">${fmt(s.totalLiabilities + s.totalEquity)}</span>
            </div>
          </div>
        </div>
      `;
    } else if (accSubTab === 'pl') {
      const cogs = global.KulmiyeStore.getAccount('5010')?.balance || 0;
      const grossProfit = s.totalRevenue - cogs;
      bodyHtml = `
        <div class="erp-card">
          <h3 style="margin-top:0;">${t('subTabIncomeStmt')}</h3>
          <div class="bs-group-title">${lang === 'so' ? 'Dakhliga (Revenues)' : 'Revenues'}</div>
          ${s.revenues.map((r) => `
            <div class="bs-row"><span>${r.code} — ${esc(lang === 'so' ? r.nameSo : r.nameEn)}</span><strong class="font-mono">${fmt(r.balance)}</strong></div>
          `).join('')}
          <div class="bs-row" style="font-weight:700;"><span>${lang === 'so' ? 'Wadarta Dakhliga' : 'Total Revenue'}</span><span class="font-mono">${fmt(s.totalRevenue)}</span></div>

          <div class="bs-group-title">${lang === 'so' ? 'Qiimaha Alaabta (COGS)' : 'Cost of Goods Sold'}</div>
          <div class="bs-row"><span>5010 — ${lang === 'so' ? 'Qiimaha Alaabta Cuntada' : 'Food & Beverage COGS'}</span><strong class="font-mono">${fmt(cogs)}</strong></div>
          <div class="bs-row" style="font-weight:700; color:#059669;"><span>${lang === 'so' ? 'Faa’iidada Guud (Gross Profit)' : 'Gross Profit'}</span><span class="font-mono">${fmt(grossProfit)}</span></div>

          <div class="bs-group-title">${lang === 'so' ? 'Kharashaadka Hawlgalka (Operating Expenses)' : 'Operating Expenses'}</div>
          ${s.expenses.filter((e) => e.code !== '5010').map((e) => `
            <div class="bs-row"><span>${e.code} — ${esc(lang === 'so' ? e.nameSo : e.nameEn)}</span><strong class="font-mono">${fmt(e.balance)}</strong></div>
          `).join('')}

          <div class="bs-total-row">
            <span>${lang === 'so' ? 'Faa’iidada Saafiga ah (Net Income)' : 'Net Operating Income'}</span>
            <span class="font-mono">${fmt(s.netIncome)}</span>
          </div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="erp-card">
          <div class="table-wrap">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>${lang === 'so' ? 'Taariikh' : 'Date'}</th>
                  <th>Ref</th>
                  <th>${lang === 'so' ? 'Faahfaahin' : 'Memo & Lines'}</th>
                  <th class="text-right">Debit</th>
                  <th class="text-right">Credit</th>
                </tr>
              </thead>
              <tbody>
                ${global.AppState.journalEntries.map((je) => {
                  const totalDeb = je.lines.reduce((sum, l) => sum + l.debit, 0);
                  const totalCred = je.lines.reduce((sum, l) => sum + l.credit, 0);
                  const linesDesc = je.lines.map((l) => {
                    const a = global.KulmiyeStore.getAccount(l.code);
                    const label = a ? (lang === 'so' ? a.nameSo : a.nameEn) : l.code;
                    return `<div style="font-size:0.76rem; color:#475569;">${l.code} ${esc(label)}: ${l.debit > 0 ? 'Dr ' + fmt(l.debit) : 'Cr ' + fmt(l.credit)}</div>`;
                  }).join('');
                  return `
                    <tr>
                      <td><strong>${je.id}</strong></td>
                      <td>${je.date}</td>
                      <td><span class="status-pill pill-slate">${esc(je.ref)}</span></td>
                      <td><strong>${esc(je.memo)}</strong>${linesDesc}</td>
                      <td class="text-right font-mono">${fmt(totalDeb)}</td>
                      <td class="text-right font-mono">${fmt(totalCred)}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    return `
      <div class="erp-header">
        <h1>${t('accTitle')}</h1>
        <div class="erp-actions no-print">
          <button class="btn-erp btn-erp-primary" id="btn-new-journal">${t('addJournalEntry')}</button>
          <button class="btn-erp" onclick="window.print()">🖨️ ${t('printReport')}</button>
        </div>
      </div>

      <div class="equation-banner ${s.isBalanced ? 'ok' : 'err'}">
        <span>⚖️ ${s.isBalanced ? t('accBalanced') : t('accUnbalanced')}</span>
        <span class="font-mono">${fmt(s.totalAssets)} = ${fmt(s.totalLiabilities)} + ${fmt(s.totalEquity)}</span>
      </div>

      <div class="subtabs no-print">
        <button class="subtab-btn ${accSubTab === 'bs' ? 'active' : ''}" data-acc-tab="bs">${t('subTabBalanceSheet')}</button>
        <button class="subtab-btn ${accSubTab === 'pl' ? 'active' : ''}" data-acc-tab="pl">${t('subTabIncomeStmt')}</button>
        <button class="subtab-btn ${accSubTab === 'journal' ? 'active' : ''}" data-acc-tab="journal">${t('subTabJournal')} (${global.AppState.journalEntries.length})</button>
      </div>

      ${bodyHtml}
    `;
  }

  function afterRenderAccounting() {
    document.querySelectorAll('[data-acc-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        accSubTab = b.dataset.accTab;
        global.KulmiyeDashboard.render();
      });
    });

    document.getElementById('btn-new-journal')?.addEventListener('click', openJournalModal);
  }

  function openJournalModal() {
    const lang = global.AppState.lang;
    const accOpts = global.AppState.accounts.map((a) =>
      `<option value="${a.code}">${a.code} — ${esc(lang === 'so' ? a.nameSo : a.nameEn)}</option>`
    ).join('');

    global.KulmiyeApp.openModal(global.KulmiyeI18n.t('addJournalEntry'), `
      <form id="journal-form" class="form-grid">
        <div class="form-row-2">
          <div>
            <label class="form-label">${lang === 'so' ? 'Debit Account (Lagu kordhiyo)' : 'Debit Account'}</label>
            <select class="form-select" name="debitCode">${accOpts}</select>
          </div>
          <div>
            <label class="form-label">${lang === 'so' ? 'Credit Account (Laga jaro)' : 'Credit Account'}</label>
            <select class="form-select" name="creditCode">${accOpts}</select>
          </div>
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label">${lang === 'so' ? 'Lacagta ($)' : 'Amount ($)'}</label>
            <input class="form-input" type="number" step="0.01" min="1" name="amount" required placeholder="500.00" />
          </div>
          <div>
            <label class="form-label">Reference</label>
            <input class="form-input" name="ref" required placeholder="ADJ-01" />
          </div>
        </div>
        <div>
          <label class="form-label">${lang === 'so' ? 'Faahfaahin (Memo)' : 'Memo'}</label>
          <input class="form-input" name="memo" required placeholder="Equipment purchase / Adjustment" />
        </div>
        <button type="submit" class="btn-erp btn-erp-primary" style="justify-content:center;">Post Double-Entry</button>
      </form>
    `);

    document.getElementById('journal-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const dCode = fd.get('debitCode');
      const cCode = fd.get('creditCode');
      const amt = Number(fd.get('amount'));
      if (dCode === cCode) {
        global.KulmiyeApp.showToast('Debit and Credit accounts must be different.');
        return;
      }
      global.KulmiyeStore.postJournalEntry(fd.get('ref'), fd.get('memo'), [
        { code: dCode, debit: amt, credit: 0 },
        { code: cCode, debit: 0, credit: amt }
      ]);
      global.KulmiyeApp.closeModal();
      global.KulmiyeDashboard.render();
      global.KulmiyeApp.showToast('Journal Entry Posted — Balance Sheet Updated!');
    });
  }

  // =========================================================================
  // 3. FINANCE MANAGEMENT
  // =========================================================================
  function renderFinance() {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    const s = global.KulmiyeStore.computeAccountingSummary();
    const cogs = global.KulmiyeStore.getAccount('5010')?.balance || 0;
    const labor = global.KulmiyeStore.getAccount('5100')?.balance || 0;

    const rev = Math.max(1, s.totalRevenue);
    const grossMargin = ((rev - cogs) / rev) * 100;
    const netMargin = (s.netIncome / rev) * 100;
    const foodPct = (cogs / rev) * 100;
    const laborPct = (labor / rev) * 100;

    return `
      <div class="erp-header">
        <h1>${t('finTitle')}</h1>
        <div class="erp-actions">
          <button class="btn-erp btn-erp-accent" id="btn-record-expense">${t('addExpenseBtn')}</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${t('grossMargin')}</div>
          <div class="kpi-value">${grossMargin.toFixed(1)}%</div>
          <div class="kpi-sub up">${fmt(rev - cogs)} Gross Profit</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('netMargin')}</div>
          <div class="kpi-value">${netMargin.toFixed(1)}%</div>
          <div class="kpi-sub up">${fmt(s.netIncome)} Net Income</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('foodCostPct')}</div>
          <div class="kpi-value">${foodPct.toFixed(1)}%</div>
          <div class="kpi-sub ${foodPct > 38 ? 'warn' : 'up'}">Target ≤ 36%</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('laborCostPct')}</div>
          <div class="kpi-value">${laborPct.toFixed(1)}%</div>
          <div class="kpi-sub up">Target ≤ 28%</div>
        </div>
      </div>

      <div class="erp-card">
        <div class="erp-card-header">
          <h3>📊 ${t('budgetVsActual')}</h3>
        </div>
        <div style="display:grid; gap:1rem;">
          ${global.AppState.budgets.map((b) => {
            const acc = global.KulmiyeStore.getAccount(b.accountCode);
            const actual = acc ? acc.balance : 0;
            const pct = Math.min(100, (actual / b.monthlyLimit) * 100);
            const color = pct > 95 ? '#EF4444' : pct > 80 ? '#F59E0B' : '#10B981';
            return `
              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.88rem;">
                  <strong>${esc(lang === 'so' ? b.nameSo : b.nameEn)}</strong>
                  <span class="font-mono">${fmt(actual)} / ${fmt(b.monthlyLimit)} (${pct.toFixed(0)}%)</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${pct}%; background:${color};"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function afterRenderFinance() {
    document.getElementById('btn-record-expense')?.addEventListener('click', openExpenseModal);
  }

  function openExpenseModal() {
    const lang = global.AppState.lang;
    const expAccs = global.AppState.accounts.filter((a) => a.type === 'Expense');
    global.KulmiyeApp.openModal(global.KulmiyeI18n.t('addExpenseBtn'), `
      <form id="expense-form" class="form-grid">
        <div>
          <label class="form-label">${lang === 'so' ? 'Qaybta Kharashka' : 'Expense Category'}</label>
          <select class="form-select" name="expCode">
            ${expAccs.map((a) => `<option value="${a.code}">${a.code} — ${esc(lang === 'so' ? a.nameSo : a.nameEn)}</option>`).join('')}
          </select>
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label">${lang === 'so' ? 'Laga bixiyay' : 'Paid From'}</label>
            <select class="form-select" name="payCode">
              <option value="1010">Cash Till (1010)</option>
              <option value="1020">Bank Account (1020)</option>
              <option value="1030">EVC Plus (1030)</option>
            </select>
          </div>
          <div>
            <label class="form-label">${lang === 'so' ? 'Qiimaha ($)' : 'Amount ($)'}</label>
            <input class="form-input" type="number" step="0.01" min="1" name="amount" required placeholder="120.00" />
          </div>
        </div>
        <div>
          <label class="form-label">${lang === 'so' ? 'Faahfaahin' : 'Description'}</label>
          <input class="form-input" name="memo" required placeholder="Electricity bill / Packaging boxes" />
        </div>
        <button type="submit" class="btn-erp btn-erp-accent" style="justify-content:center;">Record Expense</button>
      </form>
    `);

    document.getElementById('expense-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const amt = Number(fd.get('amount'));
      const payCode = fd.get('payCode');
      const memo = fd.get('memo');
      global.KulmiyeStore.postJournalEntry('EXP-' + Date.now().toString().slice(-4), memo, [
        { code: fd.get('expCode'), debit: amt, credit: 0 },
        { code: payCode, debit: 0, credit: amt }
      ]);
      global.AppState.cashTransactions.unshift({
        id: 'CSH-' + (885 + global.AppState.cashTransactions.length),
        time: new Date().toTimeString().slice(0, 5),
        account: payCode,
        type: 'Out',
        desc: memo,
        amount: -amt,
        user: 'Finance Officer'
      });
      if (payCode === '1010') {
        global.AppState.cashShift.cashOutManual = Number((global.AppState.cashShift.cashOutManual + amt).toFixed(2));
      }
      global.KulmiyeStore.saveState();
      global.KulmiyeApp.closeModal();
      global.KulmiyeDashboard.render();
      global.KulmiyeApp.showToast('Expense posted to Finance, Cash & Balance Sheet!');
    });
  }

  // =========================================================================
  // 4. CASH MANAGEMENT
  // =========================================================================
  function renderCash() {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    const till = global.KulmiyeStore.getAccount('1010')?.balance || 0;
    const bank = global.KulmiyeStore.getAccount('1020')?.balance || 0;
    const evc = global.KulmiyeStore.getAccount('1030')?.balance || 0;
    const sh = global.AppState.cashShift;
    const expectedDrawer = sh.openingFloat + sh.cashSalesToday + sh.cashInManual - sh.cashOutManual;

    return `
      <div class="erp-header">
        <h1>${t('cashTitle')}</h1>
        <div class="erp-actions">
          <button class="btn-erp btn-erp-primary" id="btn-cash-move">${t('cashMoveBtn')}</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${t('cashDrawerLabel')}</div>
          <div class="kpi-value">${fmt(till)}</div>
          <div class="kpi-sub">GL Code 1010</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('bankAccLabel')}</div>
          <div class="kpi-value">${fmt(bank)}</div>
          <div class="kpi-sub up">GL Code 1020</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('mobileMoneyLabel')}</div>
          <div class="kpi-value">${fmt(evc)}</div>
          <div class="kpi-sub up">GL Code 1030</div>
        </div>
      </div>

      <div class="erp-grid-equal">
        <div class="erp-card">
          <div class="erp-card-header">
            <h3>🧮 ${t('shiftReconTitle')}</h3>
            <span class="status-pill ${sh.status === 'Open' ? 'pill-green' : 'pill-slate'}">${sh.shiftId} • ${sh.status}</span>
          </div>
          <div style="display:grid; gap:0.45rem; font-size:0.88rem; margin-bottom:1rem;">
            <div class="bs-row"><span>${lang === 'so' ? 'Qasnajiga' : 'Cashier'}</span><strong>${esc(sh.cashier)} (${sh.openedAt})</strong></div>
            <div class="bs-row"><span>${lang === 'so' ? 'Lacagta Furitaanka (Opening Float)' : 'Opening Float'}</span><strong class="font-mono">${fmt(sh.openingFloat)}</strong></div>
            <div class="bs-row"><span>${lang === 'so' ? 'Iibka Lacagta Caddaan (Cash Sales)' : 'Cash Sales Today'}</span><strong class="font-mono" style="color:#059669;">+${fmt(sh.cashSalesToday)}</strong></div>
            <div class="bs-row"><span>${lang === 'so' ? 'Lacag Soo Gashay (Cash In)' : 'Manual Cash In'}</span><strong class="font-mono">+${fmt(sh.cashInManual)}</strong></div>
            <div class="bs-row"><span>${lang === 'so' ? 'Lacag Baxday (Petty Cash Out)' : 'Cash Payouts'}</span><strong class="font-mono" style="color:#DC2626;">-${fmt(sh.cashOutManual)}</strong></div>
            <div class="bs-total-row">
              <span>${lang === 'so' ? 'Lacagta La Filayo (Expected Drawer)' : 'Expected Shift Cash'}</span>
              <span class="font-mono" id="expected-drawer-val" data-val="${expectedDrawer}">${fmt(expectedDrawer)}</span>
            </div>
          </div>
          <div class="form-row-2" style="align-items:end;">
            <div>
              <label class="form-label">${lang === 'so' ? 'Tirinta Dhabta ah ($)' : 'Actual Counted Cash ($)'}</label>
              <input class="form-input" type="number" step="0.01" id="counted-cash-input" value="${expectedDrawer.toFixed(2)}" />
            </div>
            <button class="btn-erp btn-erp-success" id="btn-close-shift" style="height:40px; justify-content:center;">${t('closeShiftBtn')}</button>
          </div>
          <div id="shift-variance-msg" style="margin-top:0.65rem; font-size:0.84rem; font-weight:700; color:#059669;">
            Variance: $0.00 (Matched ✓)
          </div>
        </div>

        <div class="erp-card">
          <div class="erp-card-header">
            <h3>💧 ${lang === 'so' ? 'Qaybsiga Lacagta (Liquidity Split)' : 'Treasury Liquidity Distribution'}</h3>
          </div>
          <canvas id="chart-liquidity"></canvas>
        </div>
      </div>

      <div class="erp-card">
        <div class="erp-card-header">
          <h3>📜 ${lang === 'so' ? 'Dhaqdhaqaaqa Lacagta (Cash Ledger)' : 'Recent Cash & Treasury Movements'}</h3>
        </div>
        <div class="table-wrap">
          <table class="erp-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>${lang === 'so' ? 'Waqtiga' : 'Time'}</th>
                <th>${lang === 'so' ? 'Koontada' : 'Account'}</th>
                <th>${lang === 'so' ? 'Nooca' : 'Type'}</th>
                <th>${lang === 'so' ? 'Faahfaahin' : 'Description'}</th>
                <th>User</th>
                <th class="text-right">${lang === 'so' ? 'Lacagta' : 'Amount'}</th>
              </tr>
            </thead>
            <tbody>
              ${global.AppState.cashTransactions.map((ct) => `
                <tr>
                  <td><strong>${ct.id}</strong></td>
                  <td>${ct.time}</td>
                  <td><span class="status-pill pill-slate">${ct.account}</span></td>
                  <td><span class="status-pill ${ct.type === 'Out' ? 'pill-red' : ct.type === 'Transfer' ? 'pill-blue' : 'pill-green'}">${ct.type}</span></td>
                  <td>${esc(ct.desc)}</td>
                  <td>${esc(ct.user)}</td>
                  <td class="text-right font-mono" style="color:${ct.amount < 0 ? '#DC2626' : '#059669'}; font-weight:700;">
                    ${ct.amount >= 0 ? '+' : ''}${fmt(ct.amount)}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function afterRenderCash() {
    const c = document.getElementById('chart-liquidity');
    if (c && global.KulmiyeCharts) {
      global.KulmiyeCharts.drawLiquidityBarChart(c, global.AppState.accounts, global.AppState.lang);
    }

    const countedInp = document.getElementById('counted-cash-input');
    const expEl = document.getElementById('expected-drawer-val');
    const varEl = document.getElementById('shift-variance-msg');
    if (countedInp && expEl && varEl) {
      countedInp.addEventListener('input', () => {
        const exp = Number(expEl.dataset.val || 0);
        const act = Number(countedInp.value || 0);
        const diff = act - exp;
        varEl.style.color = Math.abs(diff) < 0.01 ? '#059669' : diff > 0 ? '#2563EB' : '#DC2626';
        varEl.textContent = `Variance: ${fmt(diff)} ${Math.abs(diff) < 0.01 ? '(Matched ✓)' : diff > 0 ? '(Cash Over)' : '(Cash Short)'}`;
      });
    }

    document.getElementById('btn-close-shift')?.addEventListener('click', () => {
      global.AppState.cashShift.status = 'Reconciled';
      global.KulmiyeStore.saveState();
      global.KulmiyeDashboard.render();
      global.KulmiyeApp.showToast('Cash Register Shift Reconciled & Locked!');
    });

    document.getElementById('btn-cash-move')?.addEventListener('click', openCashMoveModal);
  }

  function openCashMoveModal() {
    const lang = global.AppState.lang;
    global.KulmiyeApp.openModal(global.KulmiyeI18n.t('cashMoveBtn'), `
      <form id="cash-move-form" class="form-grid">
        <div class="form-row-2">
          <div>
            <label class="form-label">${lang === 'so' ? 'Laga Wareejiyay' : 'From Account'}</label>
            <select class="form-select" name="fromCode">
              <option value="1010">Cash Till (1010)</option>
              <option value="1030">EVC Plus (1030)</option>
              <option value="1020">Bank Account (1020)</option>
            </select>
          </div>
          <div>
            <label class="form-label">${lang === 'so' ? 'Loo Wareejiyay' : 'To Account'}</label>
            <select class="form-select" name="toCode">
              <option value="1020">Bank Account (1020)</option>
              <option value="1010">Cash Till (1010)</option>
              <option value="1030">EVC Plus (1030)</option>
            </select>
          </div>
        </div>
        <div>
          <label class="form-label">${lang === 'so' ? 'Qiimaha ($)' : 'Amount ($)'}</label>
          <input class="form-input" type="number" step="0.01" min="1" name="amount" required placeholder="500.00" />
        </div>
        <div>
          <label class="form-label">${lang === 'so' ? 'Sababta Wareejinta' : 'Memo'}</label>
          <input class="form-input" name="memo" required placeholder="Cash deposit to Salaam Bank" />
        </div>
        <button type="submit" class="btn-erp btn-erp-primary" style="justify-content:center;">Execute Treasury Transfer</button>
      </form>
    `);

    document.getElementById('cash-move-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const fromCode = fd.get('fromCode');
      const toCode = fd.get('toCode');
      const amt = Number(fd.get('amount'));
      if (fromCode === toCode) {
        global.KulmiyeApp.showToast('Select two different accounts for transfer.');
        return;
      }
      global.KulmiyeStore.postJournalEntry('TRF-' + Date.now().toString().slice(-4), fd.get('memo'), [
        { code: toCode, debit: amt, credit: 0 },
        { code: fromCode, debit: 0, credit: amt }
      ]);
      global.AppState.cashTransactions.unshift({
        id: 'CSH-' + (885 + global.AppState.cashTransactions.length),
        time: new Date().toTimeString().slice(0, 5),
        account: toCode,
        type: 'Transfer',
        desc: `${fromCode} → ${toCode}: ${fd.get('memo')}`,
        amount: amt,
        user: 'Treasury Manager'
      });
      global.KulmiyeStore.saveState();
      global.KulmiyeApp.closeModal();
      global.KulmiyeDashboard.render();
      global.KulmiyeApp.showToast('Treasury transfer completed!');
    });
  }

  global.KulmiyeErpFinance = {
    renderOverview,
    afterRenderOverview,
    renderAccounting,
    afterRenderAccounting,
    renderFinance,
    afterRenderFinance,
    renderCash,
    afterRenderCash
  };
})(window);
