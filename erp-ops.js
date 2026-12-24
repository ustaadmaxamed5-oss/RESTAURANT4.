/**
 * ERP Operations Modules & Dashboard Router:
 * 5. HRM (Staff, Attendance Clock-In/Out, Shifts, Payroll Run)
 * 6. Supply Chain Management (Inventory, Suppliers, Purchase Orders & Receipt)
 * 7. Delivery Dispatch & Fleet Map
 * 8. QR Code Studio (Tables 1-12 + Custom QR Generator)
 * 9. Embedded Chatbot Console
 */
(function (global) {
  'use strict';

  let hrmSubTab = 'staff'; // 'staff' | 'shifts' | 'payroll'
  let scmSubTab = 'inventory'; // 'inventory' | 'suppliers' | 'pos'
  let customQrText = 'https://kulmiye.rest/menu?promo=WELCOME';

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function fmt(n) {
    return global.KulmiyeStore.formatMoney(n);
  }

  // =========================================================================
  // 5. HRM & PAYROLL
  // =========================================================================
  function renderHrm() {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    const emps = global.AppState.employees;
    const totalBase = emps.reduce((s, e) => s + e.salary, 0);
    const totalNet = emps.reduce((s, e) => s + (e.salary + e.overtimeHrs * 8 - e.deductions), 0);

    let subHtml = '';
    if (hrmSubTab === 'staff') {
      subHtml = `
        <div class="erp-card">
          <div class="table-wrap">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>${lang === 'so' ? 'Magaca Shaqaalaha' : 'Employee'}</th>
                  <th>${lang === 'so' ? 'Xilka & Qaybta' : 'Role & Dept'}</th>
                  <th>${lang === 'so' ? 'Taleefan' : 'Phone'}</th>
                  <th>${lang === 'so' ? 'Mushaharka' : 'Monthly Salary'}</th>
                  <th>${lang === 'so' ? 'Xaaladda' : 'Status'}</th>
                  <th class="text-right">${lang === 'so' ? 'Imaansho' : 'Clock'}</th>
                </tr>
              </thead>
              <tbody>
                ${emps.map((e) => `
                  <tr>
                    <td><strong>${e.id}</strong></td>
                    <td><strong>${esc(e.name)}</strong></td>
                    <td>${esc(e.role)}<div style="font-size:0.74rem;color:#64748B;">${e.dept}</div></td>
                    <td>${esc(e.phone)}</td>
                    <td class="font-mono"><strong>${fmt(e.salary)}</strong></td>
                    <td><span class="status-pill ${e.status === 'Off Duty' ? 'pill-slate' : e.status === 'On Delivery' ? 'pill-amber' : 'pill-green'}">${e.status}</span></td>
                    <td class="text-right">
                      <button class="btn-erp btn-erp-sm" data-toggle-emp="${e.id}">
                        ${e.status === 'Off Duty' ? (lang === 'so' ? 'Soo Gal' : 'Clock In') : (lang === 'so' ? 'Ka Bax' : 'Clock Out')}
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (hrmSubTab === 'shifts') {
      subHtml = `
        <div class="erp-card">
          <h3 style="margin-top:0;">📅 ${lang === 'so' ? 'Jadwalka Shaqada Toddobaadlaha' : 'Weekly Duty Roster'}</h3>
          <div class="table-wrap">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>${lang === 'so' ? 'Shaqaalaha' : 'Staff'}</th>
                  <th>${lang === 'so' ? 'Qaybta' : 'Dept'}</th>
                  <th>${lang === 'so' ? 'Shift-ka' : 'Assigned Shift'}</th>
                  <th>Overtime</th>
                  <th>${lang === 'so' ? 'Xaaladda Hadda' : 'Live Status'}</th>
                </tr>
              </thead>
              <tbody>
                ${emps.map((e) => `
                  <tr>
                    <td><strong>${esc(e.name)}</strong></td>
                    <td>${e.dept}</td>
                    <td><span class="status-pill pill-blue">${esc(e.shift)}</span></td>
                    <td>${e.overtimeHrs} hrs</td>
                    <td><span class="status-pill ${e.status === 'Off Duty' ? 'pill-slate' : 'pill-green'}">${e.status}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else {
      subHtml = `
        <div class="erp-card">
          <div class="erp-card-header">
            <h3>💵 ${lang === 'so' ? 'Xisaabinta Mushaharka (Payroll Worksheet)' : 'Monthly Payroll Calculation'}</h3>
            <button class="btn-erp btn-erp-success" id="btn-run-payroll">✓ ${t('runPayrollBtn')} (${fmt(totalNet)})</button>
          </div>
          <div class="table-wrap">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>${lang === 'so' ? 'Shaqaalaha' : 'Employee'}</th>
                  <th class="text-right">${lang === 'so' ? 'Mushaharka Aasaasiga' : 'Base Salary'}</th>
                  <th class="text-right">Overtime ($8/hr)</th>
                  <th class="text-right">${lang === 'so' ? 'Ka-jarka' : 'Deductions'}</th>
                  <th class="text-right">${lang === 'so' ? 'Lacagta Saafiga' : 'Net Pay'}</th>
                </tr>
              </thead>
              <tbody>
                ${emps.map((e) => {
                  const ot = e.overtimeHrs * 8;
                  const net = e.salary + ot - e.deductions;
                  return `
                    <tr>
                      <td><strong>${esc(e.name)}</strong><div style="font-size:0.74rem;color:#64748B;">${esc(e.role)}</div></td>
                      <td class="text-right font-mono">${fmt(e.salary)}</td>
                      <td class="text-right font-mono" style="color:#059669;">+${fmt(ot)}</td>
                      <td class="text-right font-mono" style="color:#DC2626;">-${fmt(e.deductions)}</td>
                      <td class="text-right font-mono"><strong>${fmt(net)}</strong></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="erp-card">
          <h3 style="margin-top:0;">${lang === 'so' ? 'Taariikhda Mushahar Bixinta' : 'Payroll Run History'}</h3>
          <div class="table-wrap">
            <table class="erp-table">
              <thead><tr><th>ID</th><th>Period</th><th>Staff</th><th>Date</th><th class="text-right">Total Paid</th></tr></thead>
              <tbody>
                ${global.AppState.payrollRuns.map((pr) => `
                  <tr>
                    <td><strong>${pr.id}</strong></td>
                    <td>${esc(pr.period)}</td>
                    <td>${pr.staffCount} employees</td>
                    <td>${pr.paidAt}</td>
                    <td class="text-right font-mono"><strong>${fmt(pr.totalPaid)}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    return `
      <div class="erp-header">
        <h1>${t('hrmTitle')}</h1>
        <div class="erp-actions">
          <button class="btn-erp btn-erp-primary" id="btn-add-emp">${t('addEmployeeBtn')}</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${lang === 'so' ? 'Wadarta Shaqaalaha' : 'Total Staff'}</div>
          <div class="kpi-value">${emps.length}</div>
          <div class="kpi-sub up">${emps.filter((e) => e.status !== 'Off Duty').length} active today</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${lang === 'so' ? 'Mushaharka Bisha' : 'Monthly Base Payroll'}</div>
          <div class="kpi-value">${fmt(totalBase)}</div>
          <div class="kpi-sub">Net w/ OT: ${fmt(totalNet)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${lang === 'so' ? 'Bixintii Ugu Dambeysay' : 'Last Payroll Run'}</div>
          <div class="kpi-value">${fmt(global.AppState.payrollRuns[0]?.totalPaid || 0)}</div>
          <div class="kpi-sub">${global.AppState.payrollRuns[0]?.period || '-'}</div>
        </div>
      </div>

      <div class="subtabs">
        <button class="subtab-btn ${hrmSubTab === 'staff' ? 'active' : ''}" data-hrm-tab="staff">${t('subTabStaff')}</button>
        <button class="subtab-btn ${hrmSubTab === 'shifts' ? 'active' : ''}" data-hrm-tab="shifts">${t('subTabShifts')}</button>
        <button class="subtab-btn ${hrmSubTab === 'payroll' ? 'active' : ''}" data-hrm-tab="payroll">${t('subTabPayroll')}</button>
      </div>

      ${subHtml}
    `;
  }

  function afterRenderHrm() {
    document.querySelectorAll('[data-hrm-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        hrmSubTab = b.dataset.hrmTab;
        renderDashboard();
      });
    });

    document.querySelectorAll('[data-toggle-emp]').forEach((b) => {
      b.addEventListener('click', () => {
        const emp = global.AppState.employees.find((e) => e.id === b.dataset.toggleEmp);
        if (!emp) return;
        emp.status = emp.status === 'Off Duty' ? 'Clocked In' : 'Off Duty';
        global.KulmiyeStore.saveState();
        renderDashboard();
        global.KulmiyeApp.showToast(`${emp.name}: ${emp.status}`);
      });
    });

    document.getElementById('btn-add-emp')?.addEventListener('click', openAddEmployeeModal);
    document.getElementById('btn-run-payroll')?.addEventListener('click', runPayrollAction);
  }

  function openAddEmployeeModal() {
    const lang = global.AppState.lang;
    global.KulmiyeApp.openModal(global.KulmiyeI18n.t('addEmployeeBtn'), `
      <form id="add-emp-form" class="form-grid">
        <div class="form-row-2">
          <div>
            <label class="form-label">${lang === 'so' ? 'Magaca' : 'Full Name'}</label>
            <input class="form-input" name="name" required placeholder="Abdiqani Farah" />
          </div>
          <div>
            <label class="form-label">${lang === 'so' ? 'Xilka' : 'Role'}</label>
            <input class="form-input" name="role" required placeholder="Line Cook / Waiter" />
          </div>
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label">${lang === 'so' ? 'Qaybta' : 'Department'}</label>
            <select class="form-select" name="dept">
              <option value="Kitchen">Kitchen</option>
              <option value="Service">Service</option>
              <option value="Delivery">Delivery</option>
              <option value="Finance">Finance</option>
              <option value="Supply Chain">Supply Chain</option>
            </select>
          </div>
          <div>
            <label class="form-label">${lang === 'so' ? 'Mushaharka ($)' : 'Salary ($)'}</label>
            <input class="form-input" type="number" min="100" name="salary" required value="900" />
          </div>
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label">Phone</label>
            <input class="form-input" name="phone" required placeholder="+252 61 ..." />
          </div>
          <div>
            <label class="form-label">Shift</label>
            <input class="form-input" name="shift" value="Morning (08:00-17:00)" />
          </div>
        </div>
        <button type="submit" class="btn-erp btn-erp-primary" style="justify-content:center;">Save Employee</button>
      </form>
    `);

    document.getElementById('add-emp-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const id = 'EMP-' + String(global.AppState.employees.length + 1).padStart(2, '0');
      global.AppState.employees.push({
        id,
        name: fd.get('name'),
        role: fd.get('role'),
        dept: fd.get('dept'),
        salary: Number(fd.get('salary')),
        phone: fd.get('phone'),
        status: 'Clocked In',
        shift: fd.get('shift'),
        overtimeHrs: 0,
        deductions: 0
      });
      global.KulmiyeStore.saveState();
      global.KulmiyeApp.closeModal();
      renderDashboard();
      global.KulmiyeApp.showToast(`Added ${fd.get('name')} (${id})`);
    });
  }

  function runPayrollAction() {
    const emps = global.AppState.employees;
    const totalNet = Number(emps.reduce((s, e) => s + (e.salary + e.overtimeHrs * 8 - e.deductions), 0).toFixed(2));
    const period = 'Dec 2026 Run #' + (global.AppState.payrollRuns.length + 1);
    const id = 'PAY-' + Date.now().toString().slice(-4);

    global.KulmiyeStore.postJournalEntry(id, `Payroll Run ${period} (${emps.length} staff)`, [
      { code: '5100', debit: totalNet, credit: 0 },
      { code: '1020', debit: 0, credit: totalNet }
    ]);

    global.AppState.payrollRuns.unshift({
      id,
      period,
      totalPaid: totalNet,
      staffCount: emps.length,
      paidAt: new Date().toISOString().slice(0, 10),
      account: '1020'
    });

    global.AppState.cashTransactions.unshift({
      id: 'CSH-' + (885 + global.AppState.cashTransactions.length),
      time: new Date().toTimeString().slice(0, 5),
      account: '1020',
      type: 'Out',
      desc: `Payroll Settlement ${id} (${emps.length} staff)`,
      amount: -totalNet,
      user: 'HR & Finance'
    });

    global.KulmiyeStore.saveState();
    renderDashboard();
    global.KulmiyeApp.showToast(`Payroll ${fmt(totalNet)} paid & posted to Accounting!`);
  }

  // =========================================================================
  // 6. SUPPLY CHAIN MANAGEMENT
  // =========================================================================
  function renderSupply() {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    const inv = global.AppState.inventory;
    const totalVal = inv.reduce((s, i) => s + i.qty * i.unitCost, 0);
    const lowItems = inv.filter((i) => i.qty <= i.reorderLevel);
    const totalAp = global.AppState.suppliers.reduce((s, sup) => s + sup.balanceOwed, 0);

    let subHtml = '';
    if (scmSubTab === 'inventory') {
      subHtml = `
        <div class="erp-card">
          <div class="table-wrap">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>${lang === 'so' ? 'Alaabta / Qalabka' : 'Ingredient / Item'}</th>
                  <th>${lang === 'so' ? 'Qaybta' : 'Category'}</th>
                  <th class="text-right">${lang === 'so' ? 'Kaydka Hadda' : 'On Hand'}</th>
                  <th class="text-right">${lang === 'so' ? 'Qiimaha Cutubka' : 'Unit Cost'}</th>
                  <th class="text-right">${lang === 'so' ? 'Qiimaha Guud' : 'Total Value'}</th>
                  <th>${lang === 'so' ? 'Xaaladda' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                ${inv.map((i) => {
                  const isLow = i.qty <= i.reorderLevel;
                  const val = i.qty * i.unitCost;
                  return `
                    <tr>
                      <td><strong>${i.id}</strong></td>
                      <td><strong>${esc(lang === 'so' ? i.nameSo : i.nameEn)}</strong></td>
                      <td>${esc(i.category)}</td>
                      <td class="text-right font-mono"><strong>${i.qty}</strong> ${i.unit} <span style="font-size:0.72rem;color:#64748B;">(min ${i.reorderLevel})</span></td>
                      <td class="text-right font-mono">${fmt(i.unitCost)}</td>
                      <td class="text-right font-mono"><strong>${fmt(val)}</strong></td>
                      <td>
                        <span class="status-pill ${isLow ? 'pill-red' : 'pill-green'}">
                          ${isLow ? (lang === 'so' ? 'Kayd Yar ⚠' : 'Low Stock ⚠') : 'OK ✓'}
                        </span>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (scmSubTab === 'suppliers') {
      subHtml = `
        <div class="erp-card">
          <div class="table-wrap">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>${lang === 'so' ? 'Alaab-qeybiyaha' : 'Supplier Name'}</th>
                  <th>${lang === 'so' ? 'Alaabta' : 'Specialty'}</th>
                  <th>${lang === 'so' ? 'Taleefan' : 'Contact'}</th>
                  <th>Lead Time</th>
                  <th class="text-right">${lang === 'so' ? 'Deynta Ku Maqan (AP)' : 'Payable Balance'}</th>
                  <th class="text-right">${lang === 'so' ? 'Bixin' : 'Action'}</th>
                </tr>
              </thead>
              <tbody>
                ${global.AppState.suppliers.map((sup) => `
                  <tr>
                    <td><strong>${sup.id}</strong></td>
                    <td><strong>${esc(sup.name)}</strong><div>★ ${sup.rating}</div></td>
                    <td>${esc(sup.category)}</td>
                    <td>${esc(sup.phone)}</td>
                    <td>${sup.leadDays} day(s)</td>
                    <td class="text-right font-mono"><strong>${fmt(sup.balanceOwed)}</strong></td>
                    <td class="text-right">
                      ${sup.balanceOwed > 0
                        ? `<button class="btn-erp btn-erp-sm btn-erp-primary" data-pay-sup="${sup.id}">${lang === 'so' ? 'Bixi $500' : 'Pay $500'}</button>`
                        : `<span class="status-pill pill-green">Settled</span>`}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else {
      subHtml = `
        <div class="erp-card">
          <div class="table-wrap">
            <table class="erp-table">
              <thead>
                <tr>
                  <th>PO #</th>
                  <th>${lang === 'so' ? 'Taariikh' : 'Date'}</th>
                  <th>${lang === 'so' ? 'Alaab-qeybiyaha' : 'Supplier'}</th>
                  <th>${lang === 'so' ? 'Alaabta' : 'Item'}</th>
                  <th class="text-right">${lang === 'so' ? 'Tirada' : 'Qty'}</th>
                  <th class="text-right">${lang === 'so' ? 'Wadarta' : 'Total'}</th>
                  <th>${lang === 'so' ? 'Xaaladda' : 'Status'}</th>
                  <th class="text-right">${lang === 'so' ? 'Tallaabo' : 'Action'}</th>
                </tr>
              </thead>
              <tbody>
                ${global.AppState.purchaseOrders.map((po) => {
                  const sup = global.AppState.suppliers.find((s) => s.id === po.supplierId);
                  const item = inv.find((i) => i.id === po.invId);
                  return `
                    <tr>
                      <td><strong>${po.id}</strong></td>
                      <td>${po.date}</td>
                      <td>${esc(sup ? sup.name : po.supplierId)}</td>
                      <td>${esc(item ? (lang === 'so' ? item.nameSo : item.nameEn) : po.invId)}</td>
                      <td class="text-right font-mono">${po.qty}</td>
                      <td class="text-right font-mono"><strong>${fmt(po.total)}</strong></td>
                      <td><span class="status-pill ${po.status === 'Received' ? 'pill-green' : 'pill-amber'}">${po.status}</span></td>
                      <td class="text-right">
                        ${po.status === 'Pending'
                          ? `<button class="btn-erp btn-erp-sm btn-erp-success" data-receive-po="${po.id}">${lang === 'so' ? 'Guddoon Alaabta ✓' : 'Receive Goods ✓'}</button>`
                          : '✓ Stocked'}
                      </td>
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
        <h1>${t('scmTitle')}</h1>
        <div class="erp-actions">
          <button class="btn-erp" id="btn-add-stock">${t('addStockBtn')}</button>
          <button class="btn-erp btn-erp-primary" id="btn-create-po">${t('createPoBtn')}</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${lang === 'so' ? 'Qiimaha Kaydka Guud' : 'Total Inventory Value'}</div>
          <div class="kpi-value">${fmt(totalVal)}</div>
          <div class="kpi-sub up">${inv.length} SKUs tracked</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${lang === 'so' ? 'Alaabta Kaydka Yaraatay' : 'Low Stock Items'}</div>
          <div class="kpi-value">${lowItems.length}</div>
          <div class="kpi-sub ${lowItems.length > 0 ? 'danger' : 'up'}">${lowItems.map((l) => l.id).join(', ') || 'None'}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${lang === 'so' ? 'Deynta Suppliers-ka (AP)' : 'Supplier Payables'}</div>
          <div class="kpi-value">${fmt(totalAp)}</div>
          <div class="kpi-sub">${global.AppState.suppliers.length} verified vendors</div>
        </div>
      </div>

      <div class="subtabs">
        <button class="subtab-btn ${scmSubTab === 'inventory' ? 'active' : ''}" data-scm-tab="inventory">${t('subTabInventory')}</button>
        <button class="subtab-btn ${scmSubTab === 'suppliers' ? 'active' : ''}" data-scm-tab="suppliers">${t('subTabSuppliers')}</button>
        <button class="subtab-btn ${scmSubTab === 'pos' ? 'active' : ''}" data-scm-tab="pos">${t('subTabPOs')} (${global.AppState.purchaseOrders.length})</button>
      </div>

      ${subHtml}
    `;
  }

  function afterRenderSupply() {
    document.querySelectorAll('[data-scm-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        scmSubTab = b.dataset.scmTab;
        renderDashboard();
      });
    });

    document.getElementById('btn-create-po')?.addEventListener('click', openCreatePoModal);
    document.getElementById('btn-add-stock')?.addEventListener('click', openAddStockModal);

    document.querySelectorAll('[data-receive-po]').forEach((b) => {
      b.addEventListener('click', () => receivePurchaseOrder(b.dataset.receivePo));
    });

    document.querySelectorAll('[data-pay-sup]').forEach((b) => {
      b.addEventListener('click', () => paySupplierPartial(b.dataset.paySup));
    });
  }

  function receivePurchaseOrder(poId) {
    const po = global.AppState.purchaseOrders.find((p) => p.id === poId);
    if (!po || po.status === 'Received') return;
    po.status = 'Received';

    const inv = global.AppState.inventory.find((i) => i.id === po.invId);
    if (inv) {
      inv.qty = Number((inv.qty + po.qty).toFixed(2));
    }

    const sup = global.AppState.suppliers.find((s) => s.id === po.supplierId);
    if (sup) {
      sup.balanceOwed = Number((sup.balanceOwed + po.total).toFixed(2));
    }

    global.KulmiyeStore.postJournalEntry(po.id, `Inventory Received ${po.id}`, [
      { code: '1200', debit: po.total, credit: 0 },
      { code: '2010', debit: 0, credit: po.total }
    ]);

    global.KulmiyeStore.saveState();
    renderDashboard();
    global.KulmiyeApp.showToast(`${po.id} received! Inventory & Balance Sheet updated.`);
  }

  function paySupplierPartial(supId) {
    const sup = global.AppState.suppliers.find((s) => s.id === supId);
    if (!sup || sup.balanceOwed <= 0) return;
    const payAmt = Math.min(500, sup.balanceOwed);
    sup.balanceOwed = Number((sup.balanceOwed - payAmt).toFixed(2));

    global.KulmiyeStore.postJournalEntry('AP-' + sup.id, `Supplier Payment to ${sup.name}`, [
      { code: '2010', debit: payAmt, credit: 0 },
      { code: '1020', debit: 0, credit: payAmt }
    ]);

    global.AppState.cashTransactions.unshift({
      id: 'CSH-' + (885 + global.AppState.cashTransactions.length),
      time: new Date().toTimeString().slice(0, 5),
      account: '1020',
      type: 'Out',
      desc: `Supplier Settlement: ${sup.name}`,
      amount: -payAmt,
      user: 'SCM Finance'
    });

    global.KulmiyeStore.saveState();
    renderDashboard();
    global.KulmiyeApp.showToast(`Paid ${fmt(payAmt)} to ${sup.name}`);
  }

  function openCreatePoModal() {
    const lang = global.AppState.lang;
    global.KulmiyeApp.openModal(global.KulmiyeI18n.t('createPoBtn'), `
      <form id="create-po-form" class="form-grid">
        <div>
          <label class="form-label">${lang === 'so' ? 'Alaab-qeybiyaha' : 'Supplier'}</label>
          <select class="form-select" name="supplierId">
            ${global.AppState.suppliers.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="form-label">${lang === 'so' ? 'Alaabta' : 'Ingredient / SKU'}</label>
          <select class="form-select" name="invId">
            ${global.AppState.inventory.map((i) => `<option value="${i.id}">${i.id} — ${esc(lang === 'so' ? i.nameSo : i.nameEn)} (${fmt(i.unitCost)}/${i.unit})</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="form-label">${lang === 'so' ? 'Tirada La Dalbanayo' : 'Order Quantity'}</label>
          <input class="form-input" type="number" min="1" name="qty" required value="30" />
        </div>
        <button type="submit" class="btn-erp btn-erp-primary" style="justify-content:center;">Create PO</button>
      </form>
    `);

    document.getElementById('create-po-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const inv = global.AppState.inventory.find((i) => i.id === fd.get('invId'));
      const qty = Number(fd.get('qty'));
      const unitCost = inv ? inv.unitCost : 10;
      const id = 'PO-' + (503 + global.AppState.purchaseOrders.length);
      global.AppState.purchaseOrders.unshift({
        id,
        date: new Date().toISOString().slice(0, 10),
        supplierId: fd.get('supplierId'),
        invId: fd.get('invId'),
        qty,
        unitCost,
        total: Number((qty * unitCost).toFixed(2)),
        status: 'Pending'
      });
      scmSubTab = 'pos';
      global.KulmiyeStore.saveState();
      global.KulmiyeApp.closeModal();
      renderDashboard();
      global.KulmiyeApp.showToast(`Created Purchase Order ${id}`);
    });
  }

  function openAddStockModal() {
    const lang = global.AppState.lang;
    global.KulmiyeApp.openModal(global.KulmiyeI18n.t('addStockBtn'), `
      <form id="add-stock-form" class="form-grid">
        <div class="form-row-2">
          <div>
            <label class="form-label">${lang === 'so' ? 'Magaca Alaabta' : 'Ingredient Name'}</label>
            <input class="form-input" name="name" required placeholder="Olive Oil / Saffron" />
          </div>
          <div>
            <label class="form-label">${lang === 'so' ? 'Qaybta' : 'Category'}</label>
            <input class="form-input" name="category" required value="Spices & Dry" />
          </div>
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label">Initial Qty</label>
            <input class="form-input" type="number" min="1" name="qty" required value="25" />
          </div>
          <div>
            <label class="form-label">Unit</label>
            <input class="form-input" name="unit" required value="bottles" />
          </div>
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label">Unit Cost ($)</label>
            <input class="form-input" type="number" step="0.01" min="0.5" name="unitCost" required value="12.00" />
          </div>
          <div>
            <label class="form-label">Reorder Level</label>
            <input class="form-input" type="number" min="1" name="reorderLevel" required value="10" />
          </div>
        </div>
        <button type="submit" class="btn-erp btn-erp-primary" style="justify-content:center;">Add SKU & Post Asset</button>
      </form>
    `);

    document.getElementById('add-stock-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const id = 'INV-' + String(global.AppState.inventory.length + 1).padStart(2, '0');
      const qty = Number(fd.get('qty'));
      const unitCost = Number(fd.get('unitCost'));
      const val = Number((qty * unitCost).toFixed(2));
      global.AppState.inventory.push({
        id,
        nameSo: fd.get('name'),
        nameEn: fd.get('name'),
        category: fd.get('category'),
        qty,
        unit: fd.get('unit'),
        reorderLevel: Number(fd.get('reorderLevel')),
        unitCost,
        supplierId: 'SUP-1'
      });
      global.KulmiyeStore.postJournalEntry(id, `New Inventory SKU ${fd.get('name')} on Credit`, [
        { code: '1200', debit: val, credit: 0 },
        { code: '2010', debit: 0, credit: val }
      ]);
      global.KulmiyeStore.saveState();
      global.KulmiyeApp.closeModal();
      renderDashboard();
      global.KulmiyeApp.showToast(`Added ${id} (${fmt(val)})`);
    });
  }

  // =========================================================================
  // 7. DELIVERY DISPATCH & FLEET
  // =========================================================================
  function renderDelivery() {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    const delOrders = global.AppState.orders.filter((o) => o.type === 'delivery');
    const activeTrips = delOrders.filter((o) => o.status !== 'Delivered');
    const readyRiders = global.AppState.riders.filter((r) => r.status === 'Available').length;

    return `
      <div class="erp-header">
        <h1>${t('delTitle')}</h1>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${t('delActiveTrips')}</div>
          <div class="kpi-value">${activeTrips.length}</div>
          <div class="kpi-sub warn">${delOrders.length} total deliveries</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('delFleetReady')}</div>
          <div class="kpi-value">${readyRiders} / ${global.AppState.riders.length}</div>
          <div class="kpi-sub up">GPS Active</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('delAvgTime')}</div>
          <div class="kpi-value">24 min</div>
          <div class="kpi-sub up">Target ≤ 30 min</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t('delOnTime')}</div>
          <div class="kpi-value">96.8%</div>
          <div class="kpi-sub up">+1.4% this week</div>
        </div>
      </div>

      <div class="erp-grid-2">
        <div class="erp-card">
          <div class="erp-card-header">
            <h3>🗺️ ${lang === 'so' ? 'Khariidadda Gaarsiinta & Darawallada (Live Zones)' : 'Live City Dispatch Map'}</h3>
          </div>
          <div class="delivery-map">
            <div class="map-road-h" style="top:34%;"></div>
            <div class="map-road-h" style="top:64%;"></div>
            <div class="map-road-v" style="left:36%;"></div>
            <div class="map-road-v" style="left:68%;"></div>

            <div class="map-pin" style="left:50%; top:50%;">
              <div class="map-dot-hub"></div>
              <span class="map-label" style="border-color:#F59E0B; color:#FCD34D;">🏠 Kulmiye Kitchen (KM4)</span>
            </div>

            ${global.DELIVERY_ZONES.map((z) => `
              <div class="map-pin" style="left:${z.x}%; top:${z.y}%;">
                <div class="map-dot-zone"></div>
                <span class="map-label">${esc(lang === 'so' ? z.nameSo : z.nameEn)} ($${z.fee.toFixed(2)})</span>
              </div>
            `).join('')}

            ${global.AppState.riders.map((r) => `
              <div class="map-pin" style="left:${r.x}%; top:${r.y}%;">
                <div class="map-dot-rider"></div>
                <span class="map-label" style="color:#6EE7B7;">🛵 ${esc(r.name.split(' ')[0])} (${r.status})</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="erp-card">
          <div class="erp-card-header">
            <h3>🛵 ${lang === 'so' ? 'Kooxda Darawallada (Delivery Fleet)' : 'Delivery Fleet'}</h3>
          </div>
          <div style="display:grid; gap:0.75rem;">
            ${global.AppState.riders.map((r) => `
              <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:10px; padding:0.8rem; display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                <div>
                  <strong>${esc(r.name)}</strong>
                  <div style="font-size:0.76rem; color:#64748B;">${esc(r.vehicle)} • ${r.zone}</div>
                  <div style="font-size:0.75rem; color:#475569;">${r.completedToday} trips today • ★ ${r.rating}</div>
                </div>
                <span class="status-pill ${r.status === 'Available' ? 'pill-green' : 'pill-amber'}">${r.status}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="erp-card">
        <div class="erp-card-header">
          <h3>📦 ${lang === 'so' ? 'Dalabaadka Gaarsiinta (Dispatch Queue)' : 'Delivery Orders Queue'}</h3>
        </div>
        <div class="table-wrap">
          <table class="erp-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>${lang === 'so' ? 'Macmiilka & Cinwaanka' : 'Customer & Address'}</th>
                <th>${lang === 'so' ? 'Darawalka' : 'Assigned Rider'}</th>
                <th>${lang === 'so' ? 'Wadarta' : 'Total'}</th>
                <th>${lang === 'so' ? 'Heerka' : 'Status'}</th>
                <th class="text-right">${lang === 'so' ? 'Tallaabo' : 'Dispatch'}</th>
              </tr>
            </thead>
            <tbody>
              ${delOrders.map((o) => `
                <tr>
                  <td><strong>${o.id}</strong></td>
                  <td><strong>${esc(o.customerName)}</strong> (${esc(o.customerPhone)})<div style="font-size:0.75rem;color:#64748B;">📍 ${esc(o.address)}</div></td>
                  <td>
                    <select class="form-select" style="padding:0.35rem; font-size:0.8rem;" data-assign-rider="${o.id}">
                      ${global.AppState.riders.map((r) => `<option value="${r.id}" ${o.riderId === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}
                    </select>
                  </td>
                  <td class="font-mono"><strong>${fmt(o.total)}</strong></td>
                  <td><span class="status-pill ${o.status === 'Delivered' ? 'pill-green' : 'pill-amber'}">${o.status}</span></td>
                  <td class="text-right">
                    ${o.status !== 'Delivered'
                      ? `<button class="btn-erp btn-erp-sm btn-erp-primary" data-del-advance="${o.id}">Next Stage →</button>`
                      : '✓ Completed'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function afterRenderDelivery() {
    document.querySelectorAll('[data-assign-rider]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const ord = global.AppState.orders.find((o) => o.id === sel.dataset.assignRider);
        if (ord) {
          ord.riderId = sel.value;
          global.KulmiyeStore.saveState();
          global.KulmiyeApp.showToast(`Rider assigned to ${ord.id}`);
        }
      });
    });

    document.querySelectorAll('[data-del-advance]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ord = global.AppState.orders.find((o) => o.id === btn.dataset.delAdvance);
        if (!ord) return;
        const flow = ['Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered'];
        const i = flow.indexOf(ord.status);
        if (i < flow.length - 1) {
          ord.status = flow[i + 1];
          if (ord.status === 'Out for Delivery' && ord.riderId) {
            const r = global.AppState.riders.find((rd) => rd.id === ord.riderId);
            if (r) r.status = 'On Trip';
          }
          if (ord.status === 'Delivered' && ord.riderId) {
            const r = global.AppState.riders.find((rd) => rd.id === ord.riderId);
            if (r) { r.status = 'Available'; r.completedToday++; }
          }
          global.KulmiyeStore.saveState();
          renderDashboard();
          global.KulmiyeApp.showToast(`${ord.id} → ${ord.status}`);
        }
      });
    });
  }

  // =========================================================================
  // 8. QR CODE STUDIO
  // =========================================================================
  function renderQrStudio() {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    return `
      <div class="erp-header">
        <h1>${t('qrStudioTitle')}</h1>
        <div class="erp-actions no-print">
          <button class="btn-erp btn-erp-primary" onclick="window.print()">🖨️ ${t('qrPrintAll')}</button>
        </div>
      </div>

      <div class="erp-card no-print">
        <div class="erp-card-header">
          <h3>✨ ${t('qrCustomTitle')}</h3>
        </div>
        <div class="erp-grid-2" style="align-items:center; margin-bottom:0;">
          <div class="form-grid">
            <div>
              <label class="form-label">${lang === 'so' ? 'Xogta QR-ka (URL, EVC USSD, ama Lambarka Dalabka)' : 'QR Payload (Menu Link, Payment USSD, or Custom Text)'}</label>
              <input class="form-input" id="custom-qr-input" value="${esc(customQrText)}" />
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
              <button class="btn-erp btn-erp-accent" id="btn-gen-custom-qr">${lang === 'so' ? 'Samee QR' : 'Generate QR'}</button>
              <button class="btn-erp" data-qr-preset="*712*615550199*25#">📱 EVC Plus Payment QR</button>
              <button class="btn-erp" data-qr-preset="https://kulmiye.rest/menu">🍽️ Full Menu QR</button>
              <button class="btn-erp" id="btn-dl-custom-qr">⬇ Download PNG</button>
            </div>
          </div>
          <div style="text-align:center;">
            <div style="display:inline-block; padding:12px; background:#F8FAFC; border:1px solid #E2E8F0; border-radius:14px;">
              <canvas id="custom-qr-canvas"></canvas>
            </div>
          </div>
        </div>
      </div>

      <div class="qr-grid">
        ${Array.from({ length: 12 }, (_, idx) => idx + 1).map((num) => `
          <div class="qr-tent-card">
            <strong style="font-size:1rem; color:#0F172A;">${t('brandName')}</strong>
            <span class="status-pill pill-amber">${t('tableWord')} #${num}</span>
            <canvas id="studio-qr-${num}"></canvas>
            <div style="font-size:0.72rem; color:#64748B;">Scan to Order & Pay</div>
            <div class="no-print" style="display:flex; gap:0.4rem;">
              <button class="btn-erp btn-erp-sm btn-erp-primary" data-test-table-qr="${num}">${lang === 'so' ? 'Tijaabi' : 'Test Scan'}</button>
              <button class="btn-erp btn-erp-sm" data-dl-table-qr="${num}">PNG</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function afterRenderQrStudio() {
    const customCanvas = document.getElementById('custom-qr-canvas');
    if (customCanvas && global.KulmiyeQR) {
      global.KulmiyeQR.renderToCanvas(customCanvas, customQrText, { size: 165 });
    }

    for (let i = 1; i <= 12; i++) {
      const c = document.getElementById(`studio-qr-${i}`);
      if (c && global.KulmiyeQR) {
        global.KulmiyeQR.renderToCanvas(c, `https://kulmiye.rest/qr?table=${i}&branch=KM4`, { size: 130 });
      }
    }

    document.getElementById('btn-gen-custom-qr')?.addEventListener('click', () => {
      const inp = document.getElementById('custom-qr-input');
      customQrText = inp?.value || 'https://kulmiye.rest';
      if (customCanvas) global.KulmiyeQR.renderToCanvas(customCanvas, customQrText, { size: 165 });
    });

    document.querySelectorAll('[data-qr-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        customQrText = b.dataset.qrPreset;
        const inp = document.getElementById('custom-qr-input');
        if (inp) inp.value = customQrText;
        if (customCanvas) global.KulmiyeQR.renderToCanvas(customCanvas, customQrText, { size: 165 });
      });
    });

    document.getElementById('btn-dl-custom-qr')?.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = global.KulmiyeQR.toDataURL(customQrText, { size: 420 });
      a.download = 'kulmiye-custom-qr.png';
      a.click();
    });

    document.querySelectorAll('[data-test-table-qr]').forEach((b) => {
      b.addEventListener('click', () => {
        global.AppState.activeTableQr = Number(b.dataset.testTableQr);
        global.KulmiyeStore.saveState();
        global.KulmiyeApp.switchView('website');
        global.KulmiyeApp.showToast(`Opened Table #${b.dataset.testTableQr} QR Menu!`);
      });
    });

    document.querySelectorAll('[data-dl-table-qr]').forEach((b) => {
      b.addEventListener('click', () => {
        const num = b.dataset.dlTableQr;
        const a = document.createElement('a');
        a.href = global.KulmiyeQR.toDataURL(`https://kulmiye.rest/qr?table=${num}&branch=KM4`, { size: 420 });
        a.download = `kulmiye-table-${num}.png`;
        a.click();
      });
    });
  }

  // =========================================================================
  // 9. EMBEDDED AI CHATBOT CONSOLE
  // =========================================================================
  function renderChatbotConsole() {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    return `
      <div class="erp-header">
        <h1>🤖 ${t('tabChatbot')}</h1>
      </div>
      <div class="erp-card" style="padding:0; overflow:hidden;">
        <div class="chat-header">
          <div>
            <strong>${t('chatTitle')} (ERP Analyst + Customer Mode)</strong>
            <div style="font-size:0.75rem; color:#94A3B8;">${t('chatOnline')}</div>
          </div>
          <span class="status-pill pill-green">Live Data Connected</span>
        </div>
        <div id="erp-chat-messages" class="chat-messages" style="height:370px;"></div>
        <div class="chat-quick-prompts" id="erp-chat-prompts">
          <button class="chat-chip" data-q="${lang === 'so' ? 'Waa imisa dakhliga iyo faa’iidada?' : 'Show revenue and profit summary'}">💰 Revenue & Profit</button>
          <button class="chat-chip" data-q="${lang === 'so' ? 'Ii sheeg balance sheet-ka' : 'Show balance sheet summary'}">⚖️ Balance Sheet</button>
          <button class="chat-chip" data-q="${lang === 'so' ? 'Maxaa kaydka ka yaraaday?' : 'Which stock items are low?'}">📦 Low Stock</button>
          <button class="chat-chip" data-q="${lang === 'so' ? 'Lacagta cash-ka ah imisa ayay maraysaa?' : 'What is our cash & EVC balance?'}">💵 Cash & EVC+</button>
          <button class="chat-chip" data-q="${lang === 'so' ? 'La soco dalabka ORD-1042' : 'Track ORD-1042'}">🛵 Track ORD-1042</button>
        </div>
        <form id="erp-chat-form" class="chat-input-bar">
          <input type="text" id="erp-chat-input" placeholder="${t('chatPlaceholder')}" />
          <button type="submit">${lang === 'so' ? 'Dir' : 'Send'}</button>
        </form>
      </div>
    `;
  }

  function afterRenderChatbotConsole() {
    if (global.KulmiyeChatbot) {
      global.KulmiyeChatbot.bindConsole();
    }
  }

  // =========================================================================
  // DASHBOARD SHELL & ROUTER (WITH RBAC PERMISSIONS)
  // =========================================================================
  function setTab(tab) {
    if (!global.KulmiyeStore.hasPermission(tab)) {
      const lang = global.AppState.lang;
      global.KulmiyeApp.showToast(
        lang === 'so' ? 'Ogolaansho uma lihid qaybtan!' : 'Access denied for this module!'
      );
      return;
    }
    global.AppState.activeDashTab = tab;
    global.KulmiyeStore.saveState();
    renderDashboard();
  }

  function renderIfVisible() {
    if (global.AppState.activeView === 'dashboard') {
      renderDashboard();
    }
  }

  function renderAccessDenied(tab) {
    const { t } = global.KulmiyeI18n;
    return `
      <div class="erp-card" style="text-align:center; padding:3rem 1.5rem;">
        <div style="font-size:2.6rem; margin-bottom:0.5rem;">🔒</div>
        <h2 style="margin:0 0 0.5rem;">${t('accessDeniedTitle')} (${esc(tab)})</h2>
        <p style="color:#64748B; max-width:460px; margin:0 auto 1.25rem;">${t('accessDeniedSub')}</p>
        <button class="btn-erp btn-erp-primary" id="btn-denied-logout">${t('logoutBtn')}</button>
      </div>
    `;
  }

  function renderDashboard() {
    const root = document.getElementById('view-dashboard');
    if (!root) return;

    const currentUser = global.KulmiyeStore.getCurrentUser();
    if (!currentUser) {
      global.KulmiyeErpAdmin.renderLoginScreen(root);
      return;
    }

    const { t } = global.KulmiyeI18n;
    const permitted = global.KulmiyeStore.getPermittedTabs(currentUser);
    let tab = global.AppState.activeDashTab || permitted[0] || 'overview';
    if (!global.KulmiyeStore.hasPermission(tab) && permitted.length > 0) {
      tab = permitted[0];
      global.AppState.activeDashTab = tab;
    }

    const lowCount = global.AppState.inventory.filter((i) => i.qty <= i.reorderLevel).length;
    const activeOrderCount = global.AppState.orders.filter((o) => o.status !== 'Delivered').length;

    const allNavItems = [
      ['overview', '📊', t('tabOverview'), activeOrderCount > 0 ? activeOrderCount : null],
      ['accounting', '⚖️', t('tabAccounting'), null],
      ['finance', '💹', t('tabFinance'), null],
      ['cash', '💵', t('tabCash'), null],
      ['hrm', '👥', t('tabHrm'), null],
      ['marketing', '📣', t('tabMarketing'), null],
      ['supply', '📦', t('tabSupply'), lowCount > 0 ? lowCount : null],
      ['delivery', '🛵', t('tabDelivery'), null],
      ['qr', '📱', t('tabQr'), null],
      ['chatbot', '🤖', t('tabChatbot'), null],
      ['permissions', '🛡️', t('tabPermissions'), null]
    ];

    const navItems = allNavItems.filter(([id]) => global.KulmiyeStore.hasPermission(id));
    const allowed = global.KulmiyeStore.hasPermission(tab);

    let contentHtml = '';
    if (!allowed) contentHtml = renderAccessDenied(tab);
    else if (tab === 'overview') contentHtml = global.KulmiyeErpFinance.renderOverview();
    else if (tab === 'accounting') contentHtml = global.KulmiyeErpFinance.renderAccounting();
    else if (tab === 'finance') contentHtml = global.KulmiyeErpFinance.renderFinance();
    else if (tab === 'cash') contentHtml = global.KulmiyeErpFinance.renderCash();
    else if (tab === 'hrm') contentHtml = renderHrm();
    else if (tab === 'marketing') contentHtml = global.KulmiyeErpAdmin.renderMarketing();
    else if (tab === 'supply') contentHtml = renderSupply();
    else if (tab === 'delivery') contentHtml = renderDelivery();
    else if (tab === 'qr') contentHtml = renderQrStudio();
    else if (tab === 'chatbot') contentHtml = renderChatbotConsole();
    else if (tab === 'permissions') contentHtml = global.KulmiyeErpAdmin.renderPermissions();

    root.innerHTML = `
      <div class="erp-shell">
        <aside class="erp-sidebar">
          <div class="erp-brand">
            <strong>${t('brandName')}</strong>
            <span>${t('erpBrandSub')}</span>
            <div style="margin-top:0.65rem; padding:0.5rem 0.65rem; background:rgba(255,255,255,0.07); border-radius:10px; border:1px solid rgba(255,255,255,0.1);">
              <div style="font-size:0.8rem; font-weight:700; color:#FCD34D;">
                ${currentUser.id === 'ceo' ? '👑 ' : '👤 '}${esc(currentUser.fullName)}
              </div>
              <div style="font-size:0.7rem; color:#94A3B8;">${esc(currentUser.roleTitle)}</div>
            </div>
          </div>
          ${navItems.map(([id, icon, label, badge]) => `
            <button class="erp-nav-btn ${tab === id ? 'active' : ''}" data-dash-nav="${id}">
              <span>${icon}</span>
              <span>${label}</span>
              ${badge ? `<span class="erp-nav-badge">${badge}</span>` : ''}
            </button>
          `).join('')}
          <div style="margin-top:auto; padding-top:1rem; border-top:1px solid rgba(255,255,255,0.08); display:grid; gap:0.35rem;">
            <button class="erp-nav-btn" id="sidebar-logout" style="color:#FCA5A5;">🔑 ${t('logoutBtn')}</button>
            <button class="erp-nav-btn" id="sidebar-to-website">🌐 ${t('backToWebsite')}</button>
          </div>
        </aside>
        <main class="erp-main">
          ${contentHtml}
        </main>
      </div>
    `;

    document.querySelectorAll('[data-dash-nav]').forEach((btn) => {
      btn.addEventListener('click', () => setTab(btn.dataset.dashNav));
    });
    document.getElementById('sidebar-to-website')?.addEventListener('click', () => {
      global.KulmiyeApp.switchView('website');
    });
    document.getElementById('sidebar-logout')?.addEventListener('click', () => {
      global.KulmiyeStore.logoutUser();
      global.KulmiyeApp.renderApp();
    });
    document.getElementById('btn-denied-logout')?.addEventListener('click', () => {
      global.KulmiyeStore.logoutUser();
      global.KulmiyeApp.renderApp();
    });

    if (!allowed) return;
    if (tab === 'overview') global.KulmiyeErpFinance.afterRenderOverview();
    else if (tab === 'accounting') global.KulmiyeErpFinance.afterRenderAccounting();
    else if (tab === 'finance') global.KulmiyeErpFinance.afterRenderFinance();
    else if (tab === 'cash') global.KulmiyeErpFinance.afterRenderCash();
    else if (tab === 'hrm') afterRenderHrm();
    else if (tab === 'marketing') global.KulmiyeErpAdmin.afterRenderMarketing();
    else if (tab === 'supply') afterRenderSupply();
    else if (tab === 'delivery') afterRenderDelivery();
    else if (tab === 'qr') afterRenderQrStudio();
    else if (tab === 'chatbot') afterRenderChatbotConsole();
    else if (tab === 'permissions') global.KulmiyeErpAdmin.afterRenderPermissions();
  }

  global.KulmiyeDashboard = {
    setTab,
    render: renderDashboard,
    renderIfVisible
  };
})(window);
