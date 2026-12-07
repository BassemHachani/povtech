// Data-journalism blocks for article bodies, rendered at build time as static SVG (no JS).
//   ```chart  {JSON}  ```  → <figure class="dchart"> with an SVG chart
//   ```stats  [JSON]  ```  → a row of key-figure tiles
// Chart JSON: { type: "line"|"bar"|"hbar"|"stack", title, subtitle, unit, labels: [...],
//   series: [{ name, values: [...], color }], source, note, every (label step for line), max }
const LOCALE = { fr: 'fr-FR', en: 'en-US', ar: 'fr-FR', tr: 'tr-TR' };
const PALETTE = ['#4c8dff', '#55e3eb', '#d8ff48', '#ff5a5f', '#a78bfa', '#ffb547'];
const INK = '#0B132B', MUTED = '#6b7a8c', GRID = '#e3e8f0';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function fmt(lang, v, unit = '') {
  if (v == null) return '';
  const n = new Intl.NumberFormat(LOCALE[lang] || 'fr-FR', { maximumFractionDigits: v % 1 ? 1 : 0 }).format(v);
  return unit ? `${n}${unit.startsWith('%') ? '' : ' '}${unit}` : n;
}
function niceMax(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v || 1)));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}
const colorOf = (s, i) => s.color || PALETTE[i % PALETTE.length];

function legend(series) {
  if (series.length < 2) return '';
  return `<div class="dchart-legend">${series.map((s, i) => `<span><i style="background:${colorOf(s, i)}"></i>${esc(s.name)}</span>`).join('')}</div>`;
}

function gridY(max, x0, x1, top, h, lang, unit, ticks = 4) {
  let g = '';
  for (let i = 0; i <= ticks; i++) {
    const v = (max / ticks) * i, y = top + h - (h * i) / ticks;
    g += `<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${GRID}" stroke-width="1"/>`
      + `<text x="${x0 - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="${MUTED}">${esc(fmt(lang, v, i === ticks ? unit : ''))}</text>`;
  }
  return g;
}

function line(c, lang) {
  const W = 640, H = 300, L = 74, R = 20, T = 20, B = 40, w = W - L - R, h = H - T - B;
  const n = c.labels.length, all = c.series.flatMap(s => s.values).filter(v => v != null);
  const max = c.max || niceMax(Math.max(...all));
  const X = i => L + (n === 1 ? w / 2 : (w * i) / (n - 1)), Y = v => T + h - (h * v) / max;
  let out = gridY(max, L, W - R, T, h, lang, c.unit);
  const step = c.every || Math.ceil(n / 7);
  c.labels.forEach((lab, i) => { if (i % step === 0 || i === n - 1) out += `<text x="${X(i)}" y="${H - 14}" text-anchor="middle" font-size="11" fill="${MUTED}">${esc(lab)}</text>`; });
  c.series.forEach((s, si) => {
    const col = colorOf(s, si), pts = s.values.map((v, i) => (v == null ? null : [X(i), Y(v), v, i])).filter(Boolean);
    const area = `M${pts[0][0]},${T + h} ` + pts.map(p => `L${p[0]},${p[1]}`).join(' ') + ` L${pts.at(-1)[0]},${T + h} Z`;
    if (c.series.length === 1) out += `<path d="${area}" fill="${col}" opacity=".12"/>`;
    for (let k = 1; k < pts.length; k++) {
      const gap = pts[k][3] - pts[k - 1][3] > 1;
      out += `<line x1="${pts[k - 1][0]}" y1="${pts[k - 1][1]}" x2="${pts[k][0]}" y2="${pts[k][1]}" stroke="${col}" stroke-width="3" stroke-linecap="round"${gap ? ' stroke-dasharray="5 6"' : ''}/>`;
    }
    pts.forEach((p, k) => {
      out += `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#fff" stroke="${col}" stroke-width="2.5"><title>${esc(c.labels[p[3]])} : ${esc(fmt(lang, p[2], c.unit))}</title></circle>`;
      if (k === pts.length - 1 || k === 0 || (c.mark || []).includes(p[3]))
        out += `<text x="${p[0]}" y="${p[1] - 12}" text-anchor="${k === pts.length - 1 ? 'end' : k === 0 ? 'start' : 'middle'}" font-size="12" font-weight="700" fill="${INK}">${esc(fmt(lang, p[2]))}</text>`;
    });
  });
  return [W, H, out];
}

function bar(c, lang, stacked = false) {
  const W = 640, H = 300, L = 74, R = 20, T = 24, B = 40, w = W - L - R, h = H - T - B;
  const n = c.labels.length, k = c.series.length;
  const totals = c.labels.map((_, i) => c.series.reduce((a, s) => a + (s.values[i] || 0), 0));
  const max = c.max || niceMax(stacked ? Math.max(...totals) : Math.max(...c.series.flatMap(s => s.values)));
  const band = w / n, gw = band * 0.66, bw = stacked ? gw * 0.7 : gw / k;
  let out = gridY(max, L, W - R, T, h, lang, c.unit);
  c.labels.forEach((lab, i) => {
    const cx = L + band * i + band / 2;
    out += `<text x="${cx}" y="${H - 14}" text-anchor="middle" font-size="12" fill="${INK}" font-weight="600">${esc(lab)}</text>`;
    let acc = 0;
    c.series.forEach((s, si) => {
      const v = s.values[i]; if (v == null) return;
      const bh = (h * v) / max, col = colorOf(s, si);
      const x = stacked ? cx - bw / 2 : cx - gw / 2 + si * bw + 2, y = T + h - bh - (stacked ? (h * acc) / max : 0);
      out += `<rect x="${x}" y="${y}" width="${bw - (stacked ? 0 : 4)}" height="${Math.max(bh, 1)}" rx="4" fill="${col}"><title>${esc(s.name)} · ${esc(lab)} : ${esc(fmt(lang, v, c.unit))}</title></rect>`;
      if (stacked) { if (bh > 18) out += `<text x="${cx}" y="${y + bh / 2 + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="${INK}">${esc(fmt(lang, v))}</text>`; acc += v; }
      else out += `<text x="${x + (bw - 4) / 2}" y="${y - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="${INK}">${esc(fmt(lang, v))}</text>`;
    });
    if (stacked) out += `<text x="${cx}" y="${T + h - (h * totals[i]) / max - 6}" text-anchor="middle" font-size="12" font-weight="800" fill="${INK}">${esc(fmt(lang, totals[i], c.unit))}</text>`;
  });
  return [W, H, out];
}

function hbar(c, lang) {
  const rowH = 34, k = c.series.length, gh = rowH * k + 14;
  const W = 640, L = 170, R = 70, T = 8, w = W - L - R, H = T + gh * c.labels.length + 6;
  const max = c.max || niceMax(Math.max(...c.series.flatMap(s => s.values)));
  let out = '';
  c.labels.forEach((lab, i) => {
    const y0 = T + gh * i;
    out += `<text x="${L - 12}" y="${y0 + (rowH * k) / 2 + 4}" text-anchor="end" font-size="13" font-weight="600" fill="${INK}">${esc(lab)}</text>`;
    c.series.forEach((s, si) => {
      const v = s.values[i]; if (v == null) return;
      const bw = (w * v) / max, y = y0 + si * rowH, col = colorOf(s, si);
      out += `<rect x="${L}" y="${y + 4}" width="${w}" height="${rowH - 10}" rx="6" fill="${GRID}" opacity=".55"/>`
        + `<rect x="${L}" y="${y + 4}" width="${Math.max(bw, 2)}" height="${rowH - 10}" rx="6" fill="${col}"><title>${esc(s.name)} · ${esc(lab)} : ${esc(fmt(lang, v, c.unit))}</title></rect>`
        + `<text x="${L + bw + 8}" y="${y + rowH / 2 + 4}" font-size="12" font-weight="800" fill="${INK}">${esc(fmt(lang, v, c.unit))}</text>`;
    });
  });
  return [W, H, out];
}

function chart(c, lang) {
  const [W, H, inner] = c.type === 'line' ? line(c, lang) : c.type === 'hbar' ? hbar(c, lang) : bar(c, lang, c.type === 'stack');
  const label = [c.title, c.subtitle].filter(Boolean).join(' — ');
  return `<figure class="dchart">`
    + (c.title ? `<figcaption class="dchart-title">${esc(c.title)}${c.subtitle ? `<span>${esc(c.subtitle)}</span>` : ''}</figcaption>` : '')
    + legend(c.series)
    + `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}" font-family="Inter, 'IBM Plex Sans Arabic', sans-serif" style="direction:ltr">${inner}</svg>`
    + (c.note ? `<p class="dchart-note">${esc(c.note)}</p>` : '')
    + (c.source ? `<p class="dchart-source">${esc(c.source)}</p>` : '')
    + `</figure>`;
}

function stats(list) {
  return `<div class="dstats">${list.map(s => `<div class="dstat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span>${s.note ? `<small>${esc(s.note)}</small>` : ''}</div>`).join('')}</div>`;
}

export function renderDataBlocks(src, lang = 'fr') {
  return String(src).replace(/```(chart|stats)\s*\n([\s\S]*?)\n```/g, (m, kind, json) => {
    try {
      const data = JSON.parse(json);
      return '\n\n' + (kind === 'chart' ? chart(data, lang) : stats(data)) + '\n\n';
    } catch (e) {
      console.warn(`Bloc ${kind} illisible : ${e.message}`);
      return '';
    }
  });
}
