/**
 * ERP Admin, Role-Based Access Control (RBAC), Login Gate & Marketing Module
 * Hierarchy: CEO at top -> Finance, Accounting, HRM, Marketing, Other Users (Staff)
 * Default shared password for all roles: 123 (editable by CEO in User Permissions)
 */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function fmt(n) {
    return global.KulmiyeStore.formatMoney(n);
  }

  // =========================================================================
  // 1. ERP LOGIN SCREEN
  // =========================================================================
  function renderLoginScreen(root) {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    const users = global.AppState.users || [];

    root.innerHTML = `
      <div style="min-height:calc(100vh - 42px); background:linear-gradient(135deg, #0F172A 0%, #1E293B 100%); display:flex; align-items:center; justify-content:center; padding:2rem 1rem;">
        <div style="width:min(920px, 100%); display:grid; grid-template-columns:repeat(auto-fit, minmax(310px, 1fr)); gap:1.5rem; align-items:stretch;">
          <div style="background:#FFFFFF; border-radius:18px; padding:2rem; box-shadow:0 24px 60px rgba(0,0,0,0.35);">
            <div style="display:flex; align-items:center; gap:0.65rem; margin-bottom:0.75rem;">
              <div style="width:40px;height:40px;border-radius:10px;background:#0F172A;color:#F59E0B;display:grid;place-items:center;font-weight:800;font-size:1.15rem;">🔐</div>
              <div>
                <strong style="font-size:1.15rem; display:block; color:#0F172A;">${t('loginTitle')}</strong>
                <span style="font-size:0.78rem; color:#64748B;">${t('brandName')}</span>
              </div>
            </div>
            <p style="font-size:0.86rem; color:#475569; margin:0 0 1.25rem;">${t('loginSub')}</p>

            <form id="erp-login-form" class="form-grid">
              <div>
                <label class="form-label">${t('usernameLabel')}</label>
                <select class="form-select" id="login-username" name="username">
                  ${users.filter((u) => u.active).map((u) => `
                    <option value="${esc(u.username)}">${esc(u.username.toUpperCase())} — ${esc(u.roleTitle)}</option>
                  `).join('')}
                </select>
              </div>
              <div>
                <label class="form-label">${t('passwordLabel')}</label>
                <input class="form-input" type="password" id="login-password" name="password" value="123" required placeholder="123" />
              </div>
              <div id="login-error-box" class="hidden" style="background:#FEF2F2; color:#B91C1C; border:1px solid #FCA5A5; border-radius:8px; padding:0.55rem 0.75rem; font-size:0.82rem; font-weight:600;"></div>
              <button type="submit" class="btn-primary-warm" style="justify-content:center; width:100%;">🔓 ${t('loginBtn')}</button>
              <button type="button" class="btn-erp" id="login-back-web" style="justify-content:center; width:100%;">🌐 ${t('backToWebsite')}</button>
            </form>
          </div>

          <div style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.14); border-radius:18px; padding:1.75rem; color:#F8FAFC; backdrop-filter:blur(12px);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
              <strong style="font-size:1rem; color:#FCD34D;">👑 ${lang === 'so' ? 'Kala Sarraynta & Doorka Isticmaaleyaasha' : 'Role Hierarchy & Access'}</strong>
              <span class="status-pill pill-amber">Pass: 123</span>
            </div>
            <div style="display:grid; gap:0.55rem;">
              ${users.filter((u) => u.active).map((u) => `
                <button type="button" class="quick-role-btn" data-quick-user="${esc(u.username)}" style="text-align:left; background:rgba(15,23,42,0.75); border:1px solid ${u.id === 'ceo' ? '#F59E0B' : 'rgba(255,255,255,0.14)'}; color:#F8FAFC; border-radius:10px; padding:0.65rem 0.85rem; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:0.5rem;">
                  <div>
                    <strong style="display:block; font-size:0.86rem; color:${u.id === 'ceo' ? '#FCD34D' : '#FFFFFF'};">
                      ${u.id === 'ceo' ? '👑 ' : ''}${esc(u.fullName)}
                    </strong>
                    <span style="font-size:0.73rem; color:#94A3B8;">
                      ${u.id === 'ceo' ? 'ALL MODULES (TOP)' : u.permissions.join(', ')}
                    </span>
                  </div>
                  <span class="status-pill ${u.id === 'ceo' ? 'pill-amber' : 'pill-slate'}" style="font-size:0.7rem;">
                    ${esc(u.username)} / ${esc(u.password)}
                  </span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('login-back-web')?.addEventListener('click', () => {
      global.KulmiyeApp.switchView('website');
    });

    document.querySelectorAll('[data-quick-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uname = btn.dataset.quickUser;
        const sel = document.getElementById('login-username');
        const pwd = document.getElementById('login-password');
        const uObj = (global.AppState.users || []).find((u) => u.username === uname);
        if (sel) sel.value = uname;
        if (pwd && uObj) pwd.value = uObj.password;
        const res = global.KulmiyeStore.loginUser(uname, pwd?.value || '123');
        if (res.ok) {
          global.KulmiyeApp.renderApp();
          global.KulmiyeApp.showToast(`Welcome, ${res.user.fullName}`);
        }
      });
    });

    document.getElementById('erp-login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const res = global.KulmiyeStore.loginUser(fd.get('username'), fd.get('password'));
      const errBox = document.getElementById('login-error-box');
      if (!res.ok) {
        if (errBox) {
          errBox.textContent = res.error === 'Incorrect password'
            ? (lang === 'so' ? 'Furaha sirta wuu khaldan yahay! (Default: 123)' : 'Incorrect password! (Default: 123)')
            : res.error;
          errBox.classList.remove('hidden');
        }
        return;
      }
      global.KulmiyeApp.renderApp();
      global.KulmiyeApp.showToast(`Signed in as ${res.user.fullName}`);
    });
  }

  // =========================================================================
  // 2. MARKETING & PROMO CAMPAIGNS MODULE
  // =========================================================================
  function renderMarketing() {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    const campaigns = global.AppState.campaigns || [];
    const totalBudget = campaigns.reduce((s, c) => s + c.budget, 0);
    const totalSpent = campaigns.reduce((s, c) => s + c.spent, 0);
    const totalConv = campaigns.reduce((s, c) => s + c.conversions, 0);

    return `
      <div class="erp-header">
        <h1>📣 ${t('mktTitle')}</h1>
        <div class="erp-actions">
          <button class="btn-erp btn-erp-accent" id="btn-new-campaign">+ ${lang === 'so' ? 'Olole & Promo Cusub' : 'New Campaign / Promo'}</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${lang === 'so' ? 'Ololayaasha Firfircoon' : 'Active Campaigns'}</div>
          <div class="kpi-value">${campaigns.filter((c) => c.active).length}</div>
          <div class="kpi-sub up">${campaigns.length} total campaigns</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${lang === 'so' ? 'Miisaaniyadda Suuqgeynta' : 'Marketing Budget / Spent'}</div>
          <div class="kpi-value">${fmt(totalSpent)} / ${fmt(totalBudget)}</div>
          <div class="kpi-sub up">${Math.round((totalSpent / Math.max(1, totalBudget)) * 100)}% utilized</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${lang === 'so' ? 'Dalabaadka Promo-ga' : 'Promo Redemptions'}</div>
          <div class="kpi-value">${totalConv}</div>
          <div class="kpi-sub up">Live synced with Website Checkout</div>
        </div>
      </div>

      <div class="erp-card">
        <div class="erp-card-header">
          <h3>🎟️ ${lang === 'so' ? 'Ololayaasha & Koodhadhka Qiimo-dhimista (Website Promos)' : 'Active Campaigns & Website Promo Codes'}</h3>
        </div>
        <div class="table-wrap">
          <table class="erp-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>${lang === 'so' ? 'Magaca Ololaha' : 'Campaign'}</th>
                <th>${lang === 'so' ? 'Kanaalka' : 'Channel'}</th>
                <th>Promo Code</th>
                <th class="text-right">${lang === 'so' ? 'Qiimo-dhimis' : 'Discount'}</th>
                <th class="text-right">${lang === 'so' ? 'Isticmaalka' : 'Uses'}</th>
                <th>${lang === 'so' ? 'Xaaladda' : 'Status'}</th>
                <th class="text-right">${lang === 'so' ? 'Tallaabo' : 'Toggle'}</th>
              </tr>
            </thead>
            <tbody>
              ${campaigns.map((c) => `
                <tr>
                  <td><strong>${c.id}</strong></td>
                  <td><strong>${esc(c.name)}</strong><div style="font-size:0.74rem;color:#64748B;">Budget: ${fmt(c.budget)} • Spent: ${fmt(c.spent)}</div></td>
                  <td>${esc(c.channel)}</td>
                  <td><span class="status-pill pill-blue font-mono">${esc(c.code)}</span></td>
                  <td class="text-right font-mono"><strong>${c.discountPct}% OFF</strong></td>
                  <td class="text-right font-mono">${c.conversions}</td>
                  <td><span class="status-pill ${c.active ? 'pill-green' : 'pill-slate'}">${c.active ? 'Active' : 'Paused'}</span></td>
                  <td class="text-right">
                    <button class="btn-erp btn-erp-sm" data-toggle-camp="${c.id}">
                      ${c.active ? (lang === 'so' ? 'Jooji' : 'Pause') : (lang === 'so' ? 'Fur' : 'Activate')}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function afterRenderMarketing() {
    document.querySelectorAll('[data-toggle-camp]').forEach((b) => {
      b.addEventListener('click', () => {
        const c = (global.AppState.campaigns || []).find((x) => x.id === b.dataset.toggleCamp);
        if (!c) return;
        c.active = !c.active;
        global.KulmiyeStore.saveState();
        global.KulmiyeDashboard.render();
        global.KulmiyeApp.showToast(`${c.code}: ${c.active ? 'Active' : 'Paused'}`);
      });
    });

    document.getElementById('btn-new-campaign')?.addEventListener('click', openCampaignModal);
  }

  function openCampaignModal() {
    const lang = global.AppState.lang;
    global.KulmiyeApp.openModal(lang === 'so' ? '+ Olole & Promo Cusub' : '+ New Marketing Campaign', `
      <form id="new-camp-form" class="form-grid">
        <div>
          <label class="form-label">${lang === 'so' ? 'Magaca Ololaha' : 'Campaign Name'}</label>
          <input class="form-input" name="name" required placeholder="Eid Family Special" />
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label">Channel</label>
            <input class="form-input" name="channel" required value="Instagram & WhatsApp" />
          </div>
          <div>
            <label class="form-label">Promo Code</label>
            <input class="form-input" name="code" required placeholder="EID20" style="text-transform:uppercase;" />
          </div>
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label">Discount (%)</label>
            <input class="form-input" type="number" min="1" max="50" name="discountPct" required value="12" />
          </div>
          <div>
            <label class="form-label">Budget ($)</label>
            <input class="form-input" type="number" min="50" name="budget" required value="400" />
          </div>
        </div>
        <button type="submit" class="btn-erp btn-erp-accent" style="justify-content:center;">Launch Campaign</button>
      </form>
    `);

    document.getElementById('new-camp-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const id = 'CMP-' + String((global.AppState.campaigns || []).length + 1).padStart(2, '0');
      global.AppState.campaigns.unshift({
        id,
        name: fd.get('name'),
        channel: fd.get('channel'),
        code: String(fd.get('code')).trim().toUpperCase(),
        discountPct: Number(fd.get('discountPct')),
        budget: Number(fd.get('budget')),
        spent: 0,
        conversions: 0,
        active: true
      });
      global.KulmiyeStore.saveState();
      global.KulmiyeApp.closeModal();
      global.KulmiyeDashboard.render();
      global.KulmiyeApp.showToast(`Campaign ${id} launched & live on Website Checkout!`);
    });
  }

  // =========================================================================
  // 3. USER ROLES & PERMISSIONS MATRIX (CEO TOP CONTROL)
  // =========================================================================
  function renderPermissions() {
    const { t } = global.KulmiyeI18n;
    const lang = global.AppState.lang;
    const users = global.AppState.users || [];
    const modules = global.ALL_ERP_MODULES || [];

    return `
      <div class="erp-header">
        <h1>🛡️ ${t('permTitle')}</h1>
        <div class="erp-actions">
          <button class="btn-erp" id="btn-reset-all-pw">🔑 ${lang === 'so' ? 'Dhammaan Password ka dhig 123' : 'Reset All Passwords to 123'}</button>
          <button class="btn-erp btn-erp-primary" id="btn-add-user">+ ${lang === 'so' ? 'Ku dar Isticmaale' : 'Add User Role'}</button>
        </div>
      </div>

      <div class="equation-banner ok">
        <span>👑 ${lang === 'so'
          ? 'CEO-ga ayaa ugu sarreeya (Top Authority) — wuxuuna maamulaa ogolaanshaha Finance, Accounting, HRM, Marketing, iyo Other Users.'
          : 'CEO sits at the top of the hierarchy — managing module permissions and passwords for Finance, Accounting, HRM, Marketing, and Other Users.'}</span>
        <span class="status-pill pill-amber">Shared Default Pass: 123</span>
      </div>

      <div class="erp-card">
        <div class="erp-card-header">
          <h3>📋 ${lang === 'so' ? 'Shaxda Ogolaanshaha Qayb Kasta (Module Permissions Matrix)' : 'Role-Based Module Permissions Matrix'}</h3>
        </div>
        <div class="table-wrap">
          <table class="erp-table">
            <thead>
              <tr>
                <th>${lang === 'so' ? 'Isticmaalaha & Doorka' : 'User / Role'}</th>
                <th>Pass</th>
                ${modules.map((m) => `<th style="text-align:center; font-size:0.68rem;">${esc(lang === 'so' ? m.labelSo : m.labelEn)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${users.map((u) => {
                const isCeo = u.id === 'ceo';
                return `
                  <tr style="${isCeo ? 'background:#FFFBEB;' : ''}">
                    <td>
                      <strong>${isCeo ? '👑 ' : ''}${esc(u.fullName)}</strong>
                      <div style="font-size:0.72rem; color:#64748B;">user: <code>${esc(u.username)}</code> • ${esc(u.tier)}</div>
                    </td>
                    <td>
                      <button class="btn-erp btn-erp-sm" data-change-pw="${esc(u.id)}" title="Change Password">
                        🔑 ${esc(u.password)}
                      </button>
                    </td>
                    ${modules.map((m) => {
                      const checked = isCeo || (u.permissions || []).includes(m.id);
                      return `
                        <td style="text-align:center;">
                          <input type="checkbox"
                            data-perm-user="${esc(u.id)}"
                            data-perm-mod="${esc(m.id)}"
                            ${checked ? 'checked' : ''}
                            ${isCeo ? 'disabled title="CEO always has full access"' : ''}
                            style="width:17px; height:17px; accent-color:#D97706; cursor:${isCeo ? 'not-allowed' : 'pointer'};" />
                        </td>
                      `;
                    }).join('')}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function afterRenderPermissions() {
    document.querySelectorAll('[data-perm-user]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const uid = chk.dataset.permUser;
        const mod = chk.dataset.permMod;
        const user = (global.AppState.users || []).find((u) => u.id === uid);
        if (!user || user.id === 'ceo') return;
        const perms = new Set(user.permissions || []);
        if (chk.checked) perms.add(mod);
        else perms.delete(mod);
        user.permissions = Array.from(perms);
        global.KulmiyeStore.saveState();
        global.KulmiyeApp.showToast(`Updated ${user.username} → ${mod}: ${chk.checked ? 'Allowed' : 'Blocked'}`);
      });
    });

    document.querySelectorAll('[data-change-pw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const user = (global.AppState.users || []).find((u) => u.id === btn.dataset.changePw);
        if (!user) return;
        global.KulmiyeApp.openModal(`🔑 Password: ${user.fullName}`, `
          <form id="pw-form" class="form-grid">
            <div>
              <label class="form-label">New Password for ${esc(user.username)}</label>
              <input class="form-input" name="password" value="${esc(user.password)}" required />
            </div>
            <button type="submit" class="btn-erp btn-erp-primary" style="justify-content:center;">Save Password</button>
          </form>
        `);
        document.getElementById('pw-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          user.password = new FormData(e.target).get('password');
          global.KulmiyeStore.saveState();
          global.KulmiyeApp.closeModal();
          global.KulmiyeDashboard.render();
          global.KulmiyeApp.showToast(`Password updated for ${user.username}`);
        });
      });
    });

    document.getElementById('btn-reset-all-pw')?.addEventListener('click', () => {
      (global.AppState.users || []).forEach((u) => { u.password = '123'; });
      global.KulmiyeStore.saveState();
      global.KulmiyeDashboard.render();
      global.KulmiyeApp.showToast('All user passwords reset to 123!');
    });

    document.getElementById('btn-add-user')?.addEventListener('click', openAddUserModal);
  }

  function openAddUserModal() {
    const lang = global.AppState.lang;
    const mods = global.ALL_ERP_MODULES.filter((m) => m.id !== 'permissions');
    global.KulmiyeApp.openModal(lang === 'so' ? '+ Ku dar Isticmaale Cusub' : '+ Add New ERP User', `
      <form id="add-user-form" class="form-grid">
        <div class="form-row-2">
          <div>
            <label class="form-label">Username</label>
            <input class="form-input" name="username" required placeholder="auditor" />
          </div>
          <div>
            <label class="form-label">Password</label>
            <input class="form-input" name="password" required value="123" />
          </div>
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label">Full Name</label>
            <input class="form-input" name="fullName" required placeholder="Aamina Xirsi" />
          </div>
          <div>
            <label class="form-label">Role Title</label>
            <input class="form-input" name="roleTitle" required placeholder="Supervisor" />
          </div>
        </div>
        <div>
          <label class="form-label">${lang === 'so' ? 'Ogolaanshaha Qaybaha' : 'Module Permissions'}</label>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.4rem; background:#F8FAFC; padding:0.75rem; border-radius:10px; border:1px solid #E2E8F0;">
            ${mods.map((m) => `
              <label style="display:flex; align-items:center; gap:0.4rem; font-size:0.82rem;">
                <input type="checkbox" name="perms" value="${m.id}" ${m.id === 'overview' || m.id === 'chatbot' ? 'checked' : ''} />
                <span>${esc(lang === 'so' ? m.labelSo : m.labelEn)}</span>
              </label>
            `).join('')}
          </div>
        </div>
        <button type="submit" class="btn-erp btn-erp-primary" style="justify-content:center;">Create User</button>
      </form>
    `);

    document.getElementById('add-user-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const uname = String(fd.get('username')).trim().toLowerCase();
      if ((global.AppState.users || []).some((u) => u.username.toLowerCase() === uname)) {
        global.KulmiyeApp.showToast('Username already exists!');
        return;
      }
      const perms = fd.getAll('perms');
      global.AppState.users.push({
        id: 'usr-' + Date.now().toString().slice(-4),
        username: uname,
        fullName: fd.get('fullName'),
        roleTitle: fd.get('roleTitle'),
        tier: 'Standard User',
        password: fd.get('password') || '123',
        active: true,
        permissions: perms.length ? perms : ['overview']
      });
      global.KulmiyeStore.saveState();
      global.KulmiyeApp.closeModal();
      global.KulmiyeDashboard.render();
      global.KulmiyeApp.showToast(`User ${uname} created!`);
    });
  }

  global.KulmiyeErpAdmin = {
    renderLoginScreen,
    renderMarketing,
    afterRenderMarketing,
    renderPermissions,
    afterRenderPermissions
  };
})(window);
