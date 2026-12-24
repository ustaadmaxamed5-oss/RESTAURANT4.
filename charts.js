/**
 * Lightweight HiDPI HTML5 Canvas Charts (Zero Dependencies)
 */
(function (global) {
  'use strict';

  function setupCanvas(canvas, heightPx) {
    if (!canvas) return null;
    const parent = canvas.parentElement;
    const widthPx = Math.max(260, (parent ? parent.clientWidth : 480) - 4);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = widthPx * dpr;
    canvas.height = heightPx * dpr;
    canvas.style.width = widthPx + 'px';
    canvas.style.height = heightPx + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: widthPx, h: heightPx };
  }

  function roundRectTop(ctx, x, y, w, h, r) {
    if (h <= 0) return;
    const radius = Math.min(r, w / 2, h);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }

  function drawRevenueExpenseChart(canvas, data, lang) {
    const setup = setupCanvas(canvas, 240);
    if (!setup) return;
    const { ctx, w, h } = setup;
    ctx.clearRect(0, 0, w, h);

    const pad = { top: 28, right: 16, bottom: 32, left: 52 };
    const chartW = w - pad.left - pad.right;
    const chartH = h - pad.top - pad.bottom;

    const maxVal = Math.max(
      ...data.map((d) => Math.max(d.revenue, d.expense)),
      1000
    );
    const niceMax = Math.ceil(maxVal / 1000) * 1000;

    // Horizontal Gridlines
    ctx.font = '11px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const val = (niceMax / ticks) * i;
      const y = pad.top + chartH - (val / niceMax) * chartH;
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();

      ctx.fillStyle = '#6B7280';
      ctx.fillText('$' + (val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val), pad.left - 8, y);
    }

    // Legend
    const revLabel = lang === 'so' ? 'Dakhliga' : 'Revenue';
    const expLabel = lang === 'so' ? 'Kharashka' : 'Expenses';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#D97706';
    ctx.fillRect(pad.left, 6, 10, 10);
    ctx.fillStyle = '#374151';
    ctx.fillText(revLabel, pad.left + 15, 11);

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(pad.left + 90, 6, 10, 10);
    ctx.fillStyle = '#374151';
    ctx.fillText(expLabel, pad.left + 105, 11);

    const groupW = chartW / data.length;
    const barW = Math.min(20, Math.max(10, groupW * 0.28));

    data.forEach((d, idx) => {
      const cx = pad.left + groupW * idx + groupW / 2;
      const revH = (d.revenue / niceMax) * chartH;
      const expH = (d.expense / niceMax) * chartH;

      // Revenue bar
      const gradRev = ctx.createLinearGradient(0, pad.top + chartH - revH, 0, pad.top + chartH);
      gradRev.addColorStop(0, '#F59E0B');
      gradRev.addColorStop(1, '#D97706');
      ctx.fillStyle = gradRev;
      roundRectTop(ctx, cx - barW - 2, pad.top + chartH - revH, barW, revH, 4);

      // Expense bar
      ctx.fillStyle = '#334155';
      roundRectTop(ctx, cx + 2, pad.top + chartH - expH, barW, expH, 4);

      // X-axis day label
      ctx.fillStyle = '#6B7280';
      ctx.textAlign = 'center';
      ctx.fillText(d.day, cx, h - 14);
    });
  }

  function drawChannelDonutChart(canvas, orders, lang) {
    const setup = setupCanvas(canvas, 240);
    if (!setup) return;
    const { ctx, w, h } = setup;
    ctx.clearRect(0, 0, w, h);

    // Baseline historical + live orders so chart reflects live orders immediately
    let delCount = 18;
    let qrCount = 14;
    let pickCount = 6;
    orders.forEach((o) => {
      if (o.type === 'delivery') delCount++;
      else if (o.type === 'dine-in') qrCount++;
      else pickCount++;
    });

    const total = delCount + qrCount + pickCount;
    const segments = [
      { label: lang === 'so' ? 'Gaarsiin (Delivery)' : 'Delivery', count: delCount, color: '#D97706' },
      { label: lang === 'so' ? 'Miiska QR (Dine-In)' : 'QR Dine-In', count: qrCount, color: '#10B981' },
      { label: lang === 'so' ? 'Qaadasho (Pickup)' : 'Pickup', count: pickCount, color: '#3B82F6' }
    ];

    const cx = Math.min(w * 0.36, 120);
    const cy = h / 2;
    const outerR = Math.min(cx - 14, h * 0.38);
    const innerR = outerR * 0.58;

    let startAngle = -Math.PI / 2;
    segments.forEach((seg) => {
      const sliceAngle = (seg.count / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, startAngle, startAngle + sliceAngle);
      ctx.arc(cx, cy, innerR, startAngle + sliceAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      startAngle += sliceAngle;
    });

    // Center text
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(String(total), cx, cy - 7);
    ctx.fillStyle = '#6B7280';
    ctx.font = '11px system-ui, -apple-system, sans-serif';
    ctx.fillText(lang === 'so' ? 'Dalab' : 'Orders', cx, cy + 12);

    // Right Legend
    const legX = cx + outerR + 24;
    let legY = cy - 42;
    ctx.textAlign = 'left';
    segments.forEach((seg) => {
      const pct = Math.round((seg.count / total) * 100);
      ctx.fillStyle = seg.color;
      ctx.beginPath();
      ctx.arc(legX, legY, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1F2937';
      ctx.font = '600 12px system-ui, -apple-system, sans-serif';
      ctx.fillText(seg.label, legX + 12, legY - 1);
      ctx.fillStyle = '#6B7280';
      ctx.font = '11px system-ui, -apple-system, sans-serif';
      ctx.fillText(`${seg.count} (${pct}%)`, legX + 12, legY + 14);
      legY += 38;
    });
  }

  function drawLiquidityBarChart(canvas, accounts, lang) {
    const setup = setupCanvas(canvas, 170);
    if (!setup) return;
    const { ctx, w, h } = setup;
    ctx.clearRect(0, 0, w, h);

    const cashAccs = accounts.filter((a) => ['1010', '1020', '1030'].includes(a.code));
    const total = Math.max(1, cashAccs.reduce((s, a) => s + a.balance, 0));
    const colors = { '1010': '#F59E0B', '1020': '#2563EB', '1030': '#10B981' };

    let y = 18;
    cashAccs.forEach((acc) => {
      const label = lang === 'so' ? acc.nameSo : acc.nameEn;
      const pct = Math.max(0, (acc.balance / total) * 100);
      ctx.fillStyle = '#1F2937';
      ctx.font = '600 12px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, 6, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#111827';
      ctx.fillText(`$${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })} (${pct.toFixed(1)}%)`, w - 6, y);

      const barY = y + 10;
      ctx.fillStyle = '#E5E7EB';
      ctx.fillRect(6, barY, w - 12, 12);

      ctx.fillStyle = colors[acc.code] || '#0EA5E9';
      ctx.fillRect(6, barY, Math.max(4, ((w - 12) * pct) / 100), 12);
      y += 48;
    });
  }

  global.KulmiyeCharts = {
    drawRevenueExpenseChart,
    drawChannelDonutChart,
    drawLiquidityBarChart
  };
})(window);
