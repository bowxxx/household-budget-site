// KasRumah — charts.js: small canvas charts, drawn by hand, no libraries.
// Bar chart for monthly income vs spending; donut chart for spending by category.
import { formatIDR } from './store.js';

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const widthCss = canvas.clientWidth || 640;
  canvas.width = Math.round(widthCss * dpr);
  canvas.height = Math.round(heightCss * dpr);
  canvas.style.height = heightCss + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, width: widthCss, height: heightCss };
}

function shortIDR(n) {
  if (n >= 1000000) return 'Rp' + (n / 1000000).toFixed(1).replace('.', ',') + ' jt';
  if (n >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
  return formatIDR(n);
}

export function drawMonthlyBars(canvas, history) {
  const { ctx, width, height } = setupCanvas(canvas, 260);
  const pad = { l: 52, r: 12, t: 18, b: 30 };
  const plotW = width - pad.l - pad.r;
  const plotH = height - pad.t - pad.b;
  const max = Math.max(...history.flatMap((h) => [h.income, h.spending])) * 1.1;
  const n = history.length;
  const groupW = plotW / n;
  const barW = Math.min(26, (groupW - 18) / 2);

  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#5d6f66';
  ctx.strokeStyle = '#dfe7e1';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (plotH * i) / 4;
    const val = max * (1 - i / 4);
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(width - pad.r, y); ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(shortIDR(val), pad.l - 6, y + 4);
  }
  history.forEach((h, i) => {
    const cx = pad.l + groupW * i + groupW / 2;
    const ih = (h.income / max) * plotH;
    const sh = (h.spending / max) * plotH;
    ctx.fillStyle = '#0e7a4d';
    ctx.fillRect(cx - barW - 2, pad.t + plotH - ih, barW, ih);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(cx + 2, pad.t + plotH - sh, barW, sh);
    ctx.fillStyle = '#1c2b24';
    ctx.textAlign = 'center';
    ctx.fillText(h.label, cx, height - 10);
  });
}

export function drawCategoryDonut(canvas, entries) {
  // entries: [{ label, value, color }] — largest first.
  const { ctx, width, height } = setupCanvas(canvas, 240);
  const cx = width < 560 ? width / 2 : 120;
  const cy = height / 2;
  const r = Math.min(96, height / 2 - 14);
  const total = entries.reduce((a, e) => a + e.value, 0) || 1;
  let angle = -Math.PI / 2;
  for (const e of entries) {
    const sweep = (e.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = e.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = '#1c2b24';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Total', cx, cy - 8);
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(shortIDR(total), cx, cy + 12);

  if (width >= 560) {
    // Legend at the right of the donut.
    ctx.textAlign = 'left';
    ctx.font = '12px system-ui, sans-serif';
    let y = 28;
    for (const e of entries.slice(0, 8)) {
      ctx.fillStyle = e.color;
      ctx.fillRect(240, y - 9, 11, 11);
      ctx.fillStyle = '#1c2b24';
      const pct = Math.round((e.value / total) * 100);
      ctx.fillText(e.label + ' — ' + pct + '%', 258, y);
      y += 22;
    }
  }
}
