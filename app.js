/**
 * Main Application Bootstrapper & Global Router
 */
(function (global) {
  'use strict';

  function showToast(msg) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = msg;
    stack.appendChild(item);
    setTimeout(() => item.remove(), 3200);
  }

  function openModal(title, htmlContent) {
    const backdrop = document.getElementById('app-modal-backdrop');
    const titleEl = document.getElementById('app-modal-title');
    const bodyEl = document.getElementById('app-modal-body');
    if (!backdrop || !bodyEl) return;
    if (titleEl) titleEl.textContent = title;
    bodyEl.innerHTML = htmlContent;
    backdrop.classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('app-modal-backdrop')?.classList.add('hidden');
  }

  function switchView(view) {
    global.AppState.activeView = view;
    global.KulmiyeStore.saveState();
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateTopBar() {
    const { t } = global.KulmiyeI18n;
    const btnWeb = document.getElementById('switch-to-website');
    const btnDash = document.getElementById('switch-to-dashboard');
    const btnLang = document.getElementById('btn-toggle-lang');
    const btnReset = document.getElementById('btn-reset-demo');
    const chatFabLabel = document.getElementById('chat-fab-label');

    if (btnWeb) {
      btnWeb.textContent = '🌐 ' + t('navWebsite');
      btnWeb.classList.toggle('active', global.AppState.activeView === 'website');
    }
    if (btnDash) {
      const cu = global.KulmiyeStore.getCurrentUser();
      btnDash.textContent = '📊 ' + t('navDashboard') + (cu ? ' • ' + cu.username.toUpperCase() : '');
      btnDash.classList.toggle('active', global.AppState.activeView === 'dashboard');
    }
    if (btnLang) {
      btnLang.textContent = global.AppState.lang === 'so' ? '🌍 English (EN)' : '🌍 Soomaali (SO)';
    }
    if (btnReset) {
      btnReset.textContent = global.AppState.lang === 'so' ? '↺ Dib u celi' : '↺ Reset';
    }
    if (chatFabLabel) {
      chatFabLabel.textContent = global.AppState.lang === 'so' ? 'Caawiyaha AI' : 'AI Assistant';
    }
  }

  function renderApp() {
    updateTopBar();
    const webEl = document.getElementById('view-website');
    const dashEl = document.getElementById('view-dashboard');
    if (global.AppState.activeView === 'dashboard') {
      webEl?.classList.add('hidden');
      dashEl?.classList.remove('hidden');
      global.KulmiyeDashboard.render();
    } else {
      dashEl?.classList.add('hidden');
      webEl?.classList.remove('hidden');
      global.KulmiyeWebsite.renderWebsite();
    }
    if (global.KulmiyeChatbot) {
      global.KulmiyeChatbot.renderQuickPrompts();
    }
  }

  function init() {
    // Support ?table=N deep link for QR scans
    const params = new URLSearchParams(window.location.search);
    const tbl = params.get('table');
    if (tbl && !isNaN(Number(tbl))) {
      global.AppState.activeTableQr = Number(tbl);
      global.AppState.activeView = 'website';
    }

    document.getElementById('switch-to-website')?.addEventListener('click', () => switchView('website'));
    document.getElementById('switch-to-dashboard')?.addEventListener('click', () => switchView('dashboard'));

    document.getElementById('btn-toggle-lang')?.addEventListener('click', () => {
      global.AppState.lang = global.AppState.lang === 'so' ? 'en' : 'so';
      global.KulmiyeStore.saveState();
      renderApp();
    });

    document.getElementById('btn-reset-demo')?.addEventListener('click', () => {
      global.KulmiyeStore.resetDemoState();
      renderApp();
      showToast(global.AppState.lang === 'so' ? 'Xogta nidaamka waa la cusboonaysiiyay!' : 'Demo data restored to defaults!');
    });

    document.getElementById('cart-close-btn')?.addEventListener('click', global.KulmiyeWebsite.closeCartDrawer);
    document.getElementById('cart-drawer-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'cart-drawer-backdrop') global.KulmiyeWebsite.closeCartDrawer();
    });

    document.getElementById('app-modal-close')?.addEventListener('click', closeModal);
    document.getElementById('app-modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'app-modal-backdrop') closeModal();
    });

    global.KulmiyeChatbot.initWidget();
    renderApp();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (global.AppState.activeView === 'dashboard') {
          global.KulmiyeDashboard.render();
        }
      }, 180);
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  global.KulmiyeApp = {
    switchView,
    renderApp,
    showToast,
    openModal,
    closeModal
  };
})(window);
