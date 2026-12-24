/**
 * Bilingual AI Restaurant & ERP Chatbot (Somali + English)
 * Connected to live AppState for Menu, Orders, Delivery, Accounting, Cash, HRM & Inventory.
 */
(function (global) {
  'use strict';

  const history = [
    {
      role: 'bot',
      textSo: 'Salaam! Waxaan ahay Caawiyaha AI ee Kulmiye. Waxaad i weydiin kartaa:\n• Liiska cuntada & qiimaha\n• La socodka gaarsiinta (tusaale: ORD-1042)\n• Warbixinta Balance Sheet, Cash, HRM & Kaydka (ERP)!',
      textEn: 'Hello! I am Kulmiye AI Assistant. Ask me about:\n• Signature dishes & prices\n• Live order tracking (e.g., ORD-1042)\n• Balance Sheet, Cash, HRM & Inventory reports!'
    }
  ];

  function fmt(n) {
    return global.KulmiyeStore.formatMoney(n);
  }

  function detectSomali(q) {
    return /\b(salaam|asc|cunto|qiimo|lacag|dakhli|kayd|shaqaale|mushahar|gaarsiin|dalab|miis|hanti|deyn|wacan|maxaa|imisa|sheeg|soco)\b/i.test(q);
  }

  function generateReply(query) {
    const q = String(query || '').trim();
    const low = q.toLowerCase();
    const hasEn = /\b(show|what|track|add|balance|cash|stock|staff|menu|order|hello|hi|revenue|profit|inventory|payroll)\b/i.test(low);
    const isSo = detectSomali(low) ? true : hasEn ? false : (global.AppState.lang === 'so');

    // 1. Order Tracking by ID (e.g., ORD-1042)
    const ordMatch = q.match(/ORD-\d+/i);
    if (ordMatch) {
      const ordId = ordMatch[0].toUpperCase();
      const ord = global.AppState.orders.find((o) => o.id.toUpperCase() === ordId);
      if (ord) {
        const rider = ord.riderId ? global.AppState.riders.find((r) => r.id === ord.riderId) : null;
        return isSo
          ? `📦 Dalabka ${ord.id} (${ord.customerName}):\n• Heerka: ${ord.status}\n• Wadarta: ${fmt(ord.total)} (${ord.paymentMethod})\n• Cinwaanka: ${ord.address}${rider ? `\n• Darawalka: ${rider.name} (${rider.phone})` : ''}`
          : `📦 Order ${ord.id} (${ord.customerName}):\n• Status: ${ord.status}\n• Total: ${fmt(ord.total)} (${ord.paymentMethod})\n• Address: ${ord.address}${rider ? `\n• Rider: ${rider.name} (${rider.phone})` : ''}`;
      }
      return isSo ? `Dalabka ${ordId} lama helin.` : `Order ${ordId} was not found.`;
    }

    const denyMsg = (mod) => (isSo
      ? `🔒 Ogolaansho La’aan: Warbixinta "${mod}" waxaa arki kara oo keliya isticmaalaha leh ogolaanshaha qaybtaas (tusaale: CEO, Finance, HRM). Fadlan ka gal Maamulka (ERP).`
      : `🔒 Access Restricted: Viewing "${mod}" requires a logged-in role with permission (e.g., CEO or department head). Sign in via Management ERP.`);

    // 2. Balance Sheet / Accounting
    if (/balance\s*sheet|hanti|deyn|liabilit|equity|asset|xisaab/i.test(low)) {
      if (!global.KulmiyeStore.hasPermission('accounting')) return denyMsg('Accounting');
      const s = global.KulmiyeStore.computeAccountingSummary();
      return isSo
        ? `⚖️ Warbixinta Balance Sheet-ka:\n• Wadarta Hantida (Assets): ${fmt(s.totalAssets)}\n• Wadarta Deymaha (Liabilities): ${fmt(s.totalLiabilities)}\n• Raasamaalka + Faa’iidada (Equity): ${fmt(s.totalEquity)}\n• Xaaladda: ${s.isBalanced ? 'DHEELITIRAN ✓' : 'MA DHEELITIRNA'}`
        : `⚖️ Live Balance Sheet Summary:\n• Total Assets: ${fmt(s.totalAssets)}\n• Total Liabilities: ${fmt(s.totalLiabilities)}\n• Total Equity: ${fmt(s.totalEquity)}\n• Status: ${s.isBalanced ? 'BALANCED ✓' : 'UNBALANCED'}`;
    }

    // 3. Revenue & Finance
    if (/revenue|profit|finance|dakhli|faa.?iido|maaliyad|margin|expense/i.test(low)) {
      if (!global.KulmiyeStore.hasPermission('finance')) return denyMsg('Finance');
      const s = global.KulmiyeStore.computeAccountingSummary();
      const margin = ((s.netIncome / Math.max(1, s.totalRevenue)) * 100).toFixed(1);
      return isSo
        ? `💹 Warbixinta Maaliyadda (Finance):\n• Dakhliga Guud: ${fmt(s.totalRevenue)}\n• Kharashka Guud: ${fmt(s.totalExpenses)}\n• Faa’iidada Saafiga ah: ${fmt(s.netIncome)} (${margin}%)`
        : `💹 Live Finance Summary:\n• Total Revenue: ${fmt(s.totalRevenue)}\n• Total Expenses: ${fmt(s.totalExpenses)}\n• Net Income: ${fmt(s.netIncome)} (${margin}% margin)`;
    }

    // 4. Cash Management
    if (/cash|evc|bank|lacag|till|qasnaji|shift/i.test(low)) {
      if (!global.KulmiyeStore.hasPermission('cash')) return denyMsg('Cash Management');
      const till = global.KulmiyeStore.getAccount('1010')?.balance || 0;
      const bank = global.KulmiyeStore.getAccount('1020')?.balance || 0;
      const evc = global.KulmiyeStore.getAccount('1030')?.balance || 0;
      const total = till + bank + evc;
      return isSo
        ? `💵 Xaaladda Lacagta (Cash Management):\n• Sanduuqa (Till): ${fmt(till)}\n• Bangiga: ${fmt(bank)}\n• EVC Plus: ${fmt(evc)}\n• Wadarta Lacagta Diyaarka ah: ${fmt(total)}`
        : `💵 Cash & Treasury Balances:\n• Cash Register (Till): ${fmt(till)}\n• Bank Account: ${fmt(bank)}\n• EVC Plus Wallet: ${fmt(evc)}\n• Total Liquid Cash: ${fmt(total)}`;
    }

    // 5. Supply Chain / Inventory
    if (/stock|inventory|supply|kayd|sahay|yaraatay|alaab/i.test(low)) {
      if (!global.KulmiyeStore.hasPermission('supply')) return denyMsg('Supply Chain');
      const inv = global.AppState.inventory;
      const lowItems = inv.filter((i) => i.qty <= i.reorderLevel);
      const val = inv.reduce((s, i) => s + i.qty * i.unitCost, 0);
      const lowList = lowItems.map((i) => `• ${isSo ? i.nameSo : i.nameEn}: ${i.qty} ${i.unit} (min ${i.reorderLevel})`).join('\n');
      return isSo
        ? `📦 Warbixinta Kaydka (Supply Chain):\n• Qiimaha Kaydka Guud: ${fmt(val)}\n• Alaabta Yaraatay (${lowItems.length}):\n${lowList || '• Dhammaan alaabtu way buuxdaa ✓'}`
        : `📦 Supply Chain Inventory:\n• Total Stock Valuation: ${fmt(val)}\n• Low Stock Alerts (${lowItems.length}):\n${lowList || '• All items well stocked ✓'}`;
    }

    // 6. HRM / Staff / Payroll
    if (/hrm|staff|employee|payroll|shaqaale|mushahar/i.test(low)) {
      if (!global.KulmiyeStore.hasPermission('hrm')) return denyMsg('HRM');
      const emps = global.AppState.employees;
      const active = emps.filter((e) => e.status !== 'Off Duty').length;
      const payroll = emps.reduce((s, e) => s + e.salary + e.overtimeHrs * 8 - e.deductions, 0);
      return isSo
        ? `👥 Warbixinta Shaqaalaha (HRM):\n• Wadarta Shaqaalaha: ${emps.length}\n• Shaqada Ku Jira Hadda: ${active}\n• Mushaharka Bisha (Net): ${fmt(payroll)}`
        : `👥 HRM & Payroll Summary:\n• Total Staff: ${emps.length}\n• Currently Clocked In / Active: ${active}\n• Estimated Monthly Net Payroll: ${fmt(payroll)}`;
    }

    // 7. Delivery Zones & Active Trips
    if (/deliver|gaarsiin|rider|darawal|track|soco/i.test(low)) {
      const active = global.AppState.orders.filter((o) => o.type === 'delivery' && o.status !== 'Delivered');
      const zones = global.DELIVERY_ZONES.map((z) => `${isSo ? z.nameSo : z.nameEn} ($${z.fee.toFixed(2)}, ${z.eta})`).join(', ');
      return isSo
        ? `🛵 Gaarsiinta (Delivery):\n• Dalabaadka gaarsiinta ee socda: ${active.length}\n• Aagagga: ${zones}\n• Si aad mid ula socoto qor lambarkiisa (tusaale: ORD-1042).`
        : `🛵 Delivery Overview:\n• Active deliveries in progress: ${active.length}\n• Coverage Zones: ${zones}\n• Reply with an Order ID (e.g., ORD-1042) to track it.`;
    }

    // 8. QR Code Menu
    if (/qr|miis|table|scan/i.test(low)) {
      return isSo
        ? `📱 Dalabka QR Code:\nMiis kasta (1–12) wuxuu leeyahay QR Code u gaar ah. Tag qaybta "Dalabka QR" ee website-ka ama "QR Code Studio" ee Dashboard-ka si aad u tijaabiso ama u daabacdo!`
        : `📱 QR Table Ordering:\nEvery table (1–12) has a live scannable QR code. Visit the "QR Order" section on the website or "QR Code Studio" in the ERP dashboard to simulate scanning or print table tents!`;
    }

    // 9. Menu / Specific Dish / Quick Add
    const matchedDish = global.AppState.menu.find((d) =>
      low.includes('bariis') && d.id === 'dish-1' ||
      low.includes('kalluun') && d.id === 'dish-2' ||
      low.includes('salmon') && d.id === 'dish-2' ||
      low.includes('steak') && d.id === 'dish-3' ||
      low.includes('shawarma') && d.id === 'dish-4' ||
      low.includes('burger') && d.id === 'dish-5' ||
      low.includes('mango') && d.id === 'dish-6' ||
      low.includes('shaah') && d.id === 'dish-7' ||
      low.includes('kunafa') && d.id === 'dish-8' ||
      low.includes('chocolate') && d.id === 'dish-9'
    );
    if (matchedDish) {
      const name = isSo ? matchedDish.nameSo : matchedDish.nameEn;
      const desc = isSo ? matchedDish.descSo : matchedDish.descEn;
      if (/add|order|dalbo|ku dar/i.test(low) && global.KulmiyeWebsite) {
        global.KulmiyeWebsite.addToCart(matchedDish.id);
        return isSo
          ? `✅ Waxaan gaarigaaga ku daray **${name}** (${fmt(matchedDish.price)}). Fur gaariga si aad u dhammaystirto dalabka!`
          : `✅ Added **${name}** (${fmt(matchedDish.price)}) to your cart. Open Cart to checkout!`;
      }
      return isSo
        ? `🍽️ ${name} — ${fmt(matchedDish.price)} (${matchedDish.prepMin} daqiiqo)\n${desc}\nQor "ku dar ${name.split(' ')[0]}" haddii aad rabto inaan gaariga kuugu daro!`
        : `🍽️ ${name} — ${fmt(matchedDish.price)} (${matchedDish.prepMin} min)\n${desc}\nType "add ${name.split(' ')[0]}" to put it in your cart!`;
    }

    if (/menu|cunto|qiimo|price|dish|eat/i.test(low)) {
      const top = global.AppState.menu.slice(0, 5)
        .map((d) => `• ${isSo ? d.nameSo : d.nameEn}: ${fmt(d.price)}`)
        .join('\n');
      return isSo
        ? `🍽️ Cuntooyinka ugu caansan maanta:\n${top}\nWaxaad na weydiin kartaa cunto gaar ah (tusaale: "Bariis", "Steak", "Shaah").`
        : `🍽️ Popular Dishes Today:\n${top}\nAsk about any dish (e.g., "Bariis", "Steak", "Shaah") or type "add steak"!`;
    }

    // Greeting / Fallback
    if (/salaam|asc|hello|hi|hey/i.test(low)) {
      return isSo
        ? 'Wa calaykum salaam! Soo dhowow Kulmiye Culinary & Grill. Sideen kuu caawiyaa maanta? (Cunto, Gaarsiin, QR, ama Warbixinta ERP)'
        : 'Welcome to Kulmiye Culinary & Grill! How can I assist you today? Ask about our menu, delivery tracking, QR ordering, or ERP financials.';
    }

    return isSo
      ? 'Waan fahmay! Waxaad i weydiin kartaa: "Bariis", "Track ORD-1042", "Balance Sheet", "Cash", "Low Stock", ama "HRM".'
      : 'Got it! Try asking: "Menu", "Track ORD-1042", "Balance Sheet", "Cash", "Low Stock", or "HRM".';
  }

  function renderMessagesInto(containerId) {
    const box = document.getElementById(containerId);
    if (!box) return;
    const lang = global.AppState.lang;
    box.innerHTML = history.map((m) => {
      const text = m.role === 'user' ? m.text : (lang === 'so' ? (m.textSo || m.text) : (m.textEn || m.text));
      return `<div class="chat-msg ${m.role}">${escapeHtml(text)}</div>`;
    }).join('');
    box.scrollTop = box.scrollHeight;
  }

  function sendUserQuery(text) {
    const q = String(text || '').trim();
    if (!q) return;
    history.push({ role: 'user', text: q });
    const reply = generateReply(q);
    history.push({ role: 'bot', text: reply, textSo: reply, textEn: reply });
    renderMessagesInto('floating-chat-messages');
    renderMessagesInto('erp-chat-messages');
  }

  function initWidget() {
    const fab = document.getElementById('chat-fab');
    const widget = document.getElementById('chat-widget');
    const closeBtn = document.getElementById('chat-close-btn');
    const form = document.getElementById('floating-chat-form');
    const inp = document.getElementById('floating-chat-input');

    fab?.addEventListener('click', () => {
      widget?.classList.toggle('hidden');
      renderMessagesInto('floating-chat-messages');
      renderQuickPrompts();
    });

    closeBtn?.addEventListener('click', () => {
      widget?.classList.add('hidden');
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      sendUserQuery(inp?.value);
      if (inp) inp.value = '';
    });

    renderMessagesInto('floating-chat-messages');
    renderQuickPrompts();
  }

  function renderQuickPrompts() {
    const lang = global.AppState.lang;
    const bar = document.getElementById('floating-chat-prompts');
    const title = document.getElementById('floating-chat-title');
    const sub = document.getElementById('floating-chat-sub');
    const inp = document.getElementById('floating-chat-input');
    if (title) title.textContent = global.KulmiyeI18n.t('chatTitle');
    if (sub) sub.textContent = global.KulmiyeI18n.t('chatOnline');
    if (inp) inp.placeholder = global.KulmiyeI18n.t('chatPlaceholder');
    if (!bar) return;

    const prompts = lang === 'so'
      ? ['Liiska cuntada', 'Track ORD-1042', 'Balance Sheet', 'Lacagta Cash', 'Kaydka yaraaday']
      : ['Show Menu', 'Track ORD-1042', 'Balance Sheet', 'Cash Balance', 'Low Stock'];

    bar.innerHTML = prompts.map((p) => `<button type="button" class="chat-chip">${p}</button>`).join('');
    bar.querySelectorAll('.chat-chip').forEach((btn) => {
      btn.addEventListener('click', () => sendUserQuery(btn.textContent));
    });
  }

  function bindConsole() {
    renderMessagesInto('erp-chat-messages');
    document.querySelectorAll('#erp-chat-prompts .chat-chip').forEach((btn) => {
      btn.addEventListener('click', () => sendUserQuery(btn.dataset.q));
    });
    document.getElementById('erp-chat-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('erp-chat-input');
      sendUserQuery(inp?.value);
      if (inp) inp.value = '';
    });
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  global.KulmiyeChatbot = {
    initWidget,
    bindConsole,
    renderQuickPrompts,
    sendUserQuery
  };
})(window);
