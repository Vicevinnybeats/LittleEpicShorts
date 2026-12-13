// Reusable texture library (all drawn in code, free, no image files needed at render time).
// Every painter fills the box [x0,x1]x[y0,y1] in METRES (y up), the same space layer.js part() draws in,
// so a 3 m wall at 90 px/m looks the same in every episode. Use:
//   texPart('woodFloor', -4, -4, 4, 4, 60, { tone: 'oak' })      -> a ready layer mesh (layer.js part)
//   TEX.brick(g, x0, y0, x1, y1, opts)                          -> paint inside your own part() draw
// PNG copies for previews / other tools: node pipeline/three/export_textures.mjs -> assets/textures/<name>.png
// Catalogue + options: brain/asset-index.md ("three.js texture library").
import { part } from './layer.js';

// small deterministic random so a texture looks the same every frame and every render
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const shade = (hex, k) => { // k<0 darker, k>0 lighter
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = (c) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
};
const TONES = {
  oak: ['#b98a5a', '#a87a4c', '#c79a68'], walnut: ['#6e4630', '#5d3a27', '#7d5238'], teak: ['#c9a273', '#b8915f', '#d4ae80'],
  pine: ['#d8b47e', '#caa36c', '#e2c18f'], grey: ['#9a9a94', '#8a8a84', '#a8a8a2'],
};

export const TEX = {
  // planks along x; tone: oak|walnut|teak|pine|grey; plank: width m; caulk: dark seam colour (ship decks)
  woodFloor(g, x0, y0, x1, y1, { tone = 'oak', plank = 0.18, len = 1.6, caulk = null, seed = 1 } = {}) {
    const r = rng(seed), T = TONES[tone] || TONES.oak;
    g.fillStyle = T[0]; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    let row = 0;
    for (let y = y0; y < y1; y += plank, row++) {
      for (let x = x0 - (row % 3) * len / 3; x < x1; x += len) {
        g.fillStyle = T[Math.floor(r() * 3)]; g.fillRect(x, y, len, plank);
        g.strokeStyle = shade(T[1], -0.12); g.lineWidth = 0.004;
        for (let k = 0; k < 3; k++) { const yy = y + plank * (0.2 + 0.6 * r()); g.beginPath(); g.moveTo(x + 0.05, yy); g.quadraticCurveTo(x + len / 2, yy + (r() - 0.5) * 0.03, x + len - 0.05, yy); g.stroke(); }
        g.fillStyle = caulk || shade(T[1], -0.3); g.fillRect(x, y, 0.012, plank);
      }
      g.fillStyle = caulk || shade(T[1], -0.3); g.fillRect(x0, y, x1 - x0, caulk ? 0.014 : 0.008);
    }
  },
  // floor tiles; a/b colours, size m, diagonal = diamond layout
  checkerTiles(g, x0, y0, x1, y1, { a = '#e9e2d0', b = '#2f3a44', size = 0.4, diagonal = false } = {}) {
    g.fillStyle = a; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
    if (diagonal) { g.translate((x0 + x1) / 2, (y0 + y1) / 2); g.rotate(Math.PI / 4); }
    const R = Math.max(x1 - x0, y1 - y0) * (diagonal ? 1.5 : 1);
    const ox = diagonal ? -R : x0, oy = diagonal ? -R : y0;
    g.fillStyle = b;
    for (let i = 0; i * size < R * (diagonal ? 2 : 1) + size; i++) for (let j = 0; j * size < R * (diagonal ? 2 : 1) + size; j++) if ((i + j) % 2) g.fillRect(ox + i * size, oy + j * size, size, size);
    g.restore();
  },
  // wall: plaster top + optional wainscot/dado panel band at the bottom (h m) + picture rail
  wall(g, x0, y0, x1, y1, { top = '#e8dcc4', low = '#7d8f86', dado = 1.0, rail = '#5e7069', panels = true, stripes = null, seed = 2 } = {}) {
    const r = rng(seed);
    g.fillStyle = top; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    if (stripes) { g.fillStyle = stripes; for (let x = x0; x < x1; x += 0.24) g.fillRect(x, y0 + dado, 0.1, y1 - y0 - dado); }
    for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(0,0,0,${0.015 + r() * 0.02})`; g.fillRect(x0 + r() * (x1 - x0), y0 + dado + r() * (y1 - y0 - dado), 0.05 + r() * 0.2, 0.02 + r() * 0.06); }
    if (dado > 0) {
      g.fillStyle = low; g.fillRect(x0, y0, x1 - x0, dado);
      if (panels) { g.strokeStyle = shade(low, -0.2); g.lineWidth = 0.02; for (let x = x0 + 0.1; x < x1 - 0.5; x += 0.7) g.strokeRect(x, y0 + 0.12, 0.56, dado - 0.26); }
      g.fillStyle = rail; g.fillRect(x0, y0 + dado - 0.02, x1 - x0, 0.05);
      g.fillStyle = shade(low, -0.35); g.fillRect(x0, y0, x1 - x0, 0.1);
    }
  },
  // wallpaper: small repeating motif (dots / diamonds / flowers) on a base colour
  wallpaper(g, x0, y0, x1, y1, { base = '#e9d9b8', ink = '#c9a77a', motif = 'flower', step = 0.22 } = {}) {
    g.fillStyle = base; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.fillStyle = ink;
    let row = 0;
    for (let y = y0; y < y1 + step; y += step, row++) for (let x = x0 + (row % 2) * step / 2; x < x1 + step; x += step) {
      if (motif === 'dots') { g.beginPath(); g.arc(x, y, step * 0.1, 0, 7); g.fill(); }
      else if (motif === 'diamond') { g.beginPath(); g.moveTo(x, y - step * 0.18); g.lineTo(x + step * 0.12, y); g.lineTo(x, y + step * 0.18); g.lineTo(x - step * 0.12, y); g.fill(); }
      else { for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.57) * step * 0.08, y + Math.sin(k * 1.57) * step * 0.08, step * 0.07, step * 0.045, k * 1.57, 0, 7); g.fill(); } }
    }
  },
  // brick wall; course height, mortar colour, colour jitter
  brick(g, x0, y0, x1, y1, { col = '#a65a3f', mortar = '#d9c8b0', h = 0.075, w = 0.22, seed = 3 } = {}) {
    const r = rng(seed); g.fillStyle = mortar; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    let row = 0;
    for (let y = y0; y < y1; y += h, row++) for (let x = x0 - (row % 2) * w / 2; x < x1; x += w) { g.fillStyle = shade(col, (r() - 0.5) * 0.3); g.fillRect(x + 0.008, y + 0.008, w - 0.016, h - 0.016); }
  },
  // stone / cobble street
  cobbles(g, x0, y0, x1, y1, { col = '#8d8a84', gap = '#5d5a55', s = 0.16, seed = 4 } = {}) {
    const r = rng(seed); g.fillStyle = gap; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let y = y0; y < y1; y += s) for (let x = x0 + (Math.round((y - y0) / s) % 2) * s / 2; x < x1; x += s) { g.fillStyle = shade(col, (r() - 0.5) * 0.35); g.beginPath(); g.ellipse(x + s / 2, y + s / 2, s * 0.44, s * 0.4, r(), 0, 7); g.fill(); }
  },
  // roof tiles / slates in rows (curved bottoms)
  roofTiles(g, x0, y0, x1, y1, { col = '#9b4a36', s = 0.18, seed = 5 } = {}) {
    const r = rng(seed); g.fillStyle = shade(col, -0.35); g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let y = y1; y > y0 - s; y -= s * 0.7) for (let x = x0 + ((Math.round((y1 - y) / (s * 0.7))) % 2) * s / 2 - s; x < x1 + s; x += s) { g.fillStyle = shade(col, (r() - 0.5) * 0.25); g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y); g.lineTo(x + s, y - s * 0.6); g.quadraticCurveTo(x + s / 2, y - s * 0.9, x, y - s * 0.6); g.fill(); }
  },
  // riveted steel plates (ship hulls, funnels, boilers); col = paint, rows of rivets
  hullPlates(g, x0, y0, x1, y1, { col = '#1d1f24', pw = 1.2, ph = 0.6, rivet = 0.012 } = {}) {
    g.fillStyle = col; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    let row = 0;
    for (let y = y0; y < y1; y += ph, row++) {
      g.fillStyle = shade(col.length === 7 ? col : '#1d1f24', 0.1); g.fillRect(x0, y, x1 - x0, 0.012);
      for (let x = x0 + (row % 2) * pw / 2; x < x1; x += pw) { g.fillRect(x, y, 0.012, ph); }
      g.fillStyle = shade(col.length === 7 ? col : '#1d1f24', 0.22);
      for (let x = x0; x < x1; x += 0.08) { g.beginPath(); g.arc(x, y + 0.03, rivet, 0, 7); g.fill(); }
    }
  },
  // sea seen from above or far: base colour, lighter wave dashes, foam flecks
  oceanTop(g, x0, y0, x1, y1, { base = '#2d5f7a', hi = '#4f87a3', foam = '#e8f2f4', night = false, seed = 6 } = {}) {
    const r = rng(seed); if (night) { base = '#0f2233'; hi = '#1f3d55'; foam = '#8fb0c4'; }
    g.fillStyle = base; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const A = (x1 - x0) * (y1 - y0);
    g.lineCap = 'round';
    for (let i = 0; i < A * 6; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), l = 0.15 + r() * 0.5; g.strokeStyle = r() < 0.12 ? foam : hi; g.lineWidth = 0.02 + r() * 0.03; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + 0.05, x + l, y); g.stroke(); }
  },
  // night sky with stars + faint milky band (use on a big backdrop part or sphere)
  starSky(g, x0, y0, x1, y1, { top = '#070b18', low = '#1b2a48', stars = 1, seed = 7 } = {}) {
    const r = rng(seed); const gr = g.createLinearGradient(0, y1, 0, y0); gr.addColorStop(0, top); gr.addColorStop(1, low);
    g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const n = (x1 - x0) * (y1 - y0) * 2.5 * stars;
    for (let i = 0; i < n; i++) { const big = r() < 0.06; g.fillStyle = `rgba(255,${240 + r() * 15 | 0},${210 + r() * 45 | 0},${0.5 + r() * 0.5})`; const s = big ? 0.03 : 0.012; g.fillRect(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), s, s); }
  },
  // snowy ground with soft blue shadows; grass = green fields with darker strokes
  snowGround(g, x0, y0, x1, y1, { seed = 8 } = {}) {
    const r = rng(seed); g.fillStyle = '#eef3f8'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let i = 0; i < (x1 - x0) * (y1 - y0) * 3; i++) { g.fillStyle = `rgba(150,175,205,${0.08 + r() * 0.1})`; g.beginPath(); g.ellipse(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 0.2 + r() * 0.5, 0.05 + r() * 0.1, 0, 0, 7); g.fill(); }
  },
  grass(g, x0, y0, x1, y1, { base = '#7da55a', dark = '#5e8a45', light = '#9bc06e', seed = 9 } = {}) {
    const r = rng(seed); g.fillStyle = base; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let i = 0; i < (x1 - x0) * (y1 - y0) * 60; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); g.strokeStyle = r() < 0.5 ? dark : light; g.lineWidth = 0.008; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 0.03, y + 0.04 + r() * 0.04); g.stroke(); }
  },
  // aged paper: parchment base, stains, optional grid / ruled lines
  paper(g, x0, y0, x1, y1, { base = '#efe2c4', grid = 0, ruled = 0, seed = 10 } = {}) {
    const r = rng(seed); g.fillStyle = base; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(150,110,60,${0.03 + r() * 0.04})`; g.beginPath(); g.ellipse(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 0.05 + r() * 0.3, 0.04 + r() * 0.2, r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(120,90,60,0.25)'; g.lineWidth = 0.003;
    if (grid) { for (let x = x0; x < x1; x += grid) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); } for (let y = y0; y < y1; y += grid) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } }
    if (ruled) { g.strokeStyle = 'rgba(70,90,140,0.3)'; for (let y = y1 - ruled * 2; y > y0; y -= ruled) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } }
  },
  // carpet / rug: border bands + medallion pattern
  rug(g, x0, y0, x1, y1, { base = '#8c2f2b', border = '#e0b85a', ink = '#2c3e57' } = {}) {
    const w = x1 - x0, h = y1 - y0, b = Math.min(w, h) * 0.08;
    g.fillStyle = border; g.fillRect(x0, y0, w, h); g.fillStyle = ink; g.fillRect(x0 + b * 0.4, y0 + b * 0.4, w - b * 0.8, h - b * 0.8);
    g.fillStyle = base; g.fillRect(x0 + b, y0 + b, w - 2 * b, h - 2 * b);
    g.fillStyle = border; g.beginPath(); g.ellipse((x0 + x1) / 2, (y0 + y1) / 2, w * 0.2, h * 0.2, 0, 0, 7); g.fill();
    g.fillStyle = ink; g.beginPath(); g.ellipse((x0 + x1) / 2, (y0 + y1) / 2, w * 0.12, h * 0.12, 0, 0, 7); g.fill();
    g.fillStyle = shade(base, 0.2); for (let k = 0; k < 4; k++) { const cx = k % 2 ? x1 - b * 2.2 : x0 + b * 2.2, cy = k > 1 ? y1 - b * 2.2 : y0 + b * 2.2; g.beginPath(); g.arc(cx, cy, b * 0.6, 0, 7); g.fill(); }
  },
  // curtain folds (vertical gradient stripes)
  curtain(g, x0, y0, x1, y1, { col = '#9b3b3b', fold = 0.14 } = {}) {
    for (let x = x0; x < x1; x += fold) { const gr = g.createLinearGradient(x, 0, x + fold, 0); gr.addColorStop(0, shade(col, -0.25)); gr.addColorStop(0.5, shade(col, 0.12)); gr.addColorStop(1, shade(col, -0.25)); g.fillStyle = gr; g.fillRect(x, y0, fold + 0.002, y1 - y0); }
  },
  // book spines for shelves: rows of coloured spines with bands
  bookSpines(g, x0, y0, x1, y1, { shelf = 0.35, seed = 11 } = {}) {
    const r = rng(seed), C = ['#7a2e2e', '#2e4a7a', '#2f6a4a', '#b0843a', '#5a3a6a', '#3a3a3a', '#9a5a2a', '#d8c8a0'];
    g.fillStyle = '#5d3a27'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let y = y0; y < y1 - 0.05; y += shelf) {
      for (let x = x0 + 0.02; x < x1 - 0.05;) { const w = 0.025 + r() * 0.035, h = shelf * (0.6 + r() * 0.3); g.fillStyle = C[Math.floor(r() * C.length)]; g.fillRect(x, y + 0.03, w, h); g.fillStyle = 'rgba(255,230,160,0.6)'; g.fillRect(x, y + 0.03 + h * 0.8, w, 0.008); x += w + 0.004; }
      g.fillStyle = '#4a2e1f'; g.fillRect(x0, y, x1 - x0, 0.03);
    }
  },
  // window with frame + panes; view = sky colour (or pass clear=true to punch a real hole for a 3D view)
  windowPanes(g, x0, y0, x1, y1, { frame = '#f2efe6', view = '#bcd6e4', cols = 2, rows = 3, bar = 0.04, clear = false } = {}) {
    g.fillStyle = frame; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const pw = (x1 - x0 - bar * (cols + 1)) / cols, ph = (y1 - y0 - bar * (rows + 1)) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = x0 + bar + i * (pw + bar), y = y0 + bar + j * (ph + bar); if (clear) g.clearRect(x, y, pw, ph); else { g.fillStyle = view; g.fillRect(x, y, pw, ph); g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(x, y + ph * 0.3); g.lineTo(x + pw * 0.3, y + ph); g.lineTo(x + pw * 0.45, y + ph); g.lineTo(x, y + ph * 0.1); g.fill(); } }
  },
  // simple poster / sign: colour block + big text (uses Poppins once loaded)
  sign(g, x0, y0, x1, y1, { bg = '#1f2a36', fg = '#f5cf5a', text = 'SIGN', size = 0.2, border = null } = {}) {
    g.fillStyle = bg; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    if (border) { g.strokeStyle = border; g.lineWidth = size * 0.12; g.strokeRect(x0 + size * 0.15, y0 + size * 0.15, x1 - x0 - size * 0.3, y1 - y0 - size * 0.3); }
    g.save(); g.translate((x0 + x1) / 2, (y0 + y1) / 2); g.scale(1, -1); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 ${size * 100}px Poppins`; g.scale(0.01, 0.01); g.fillText(text, 0, size * 4); g.restore();
  },
  // metal sheet / painted steel with scratches (machinery, lockers)
  metal(g, x0, y0, x1, y1, { col = '#7f8a8f', seed = 12 } = {}) {
    const r = rng(seed); g.fillStyle = col; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 0.003;
    for (let i = 0; i < (x1 - x0) * (y1 - y0) * 40; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 0.2, y + (r() - 0.5) * 0.05); g.stroke(); }
  },
};

// A ready-made layer mesh covered with one library texture.
export function texPart(name, x0, y0, x1, y1, ppm, opts = {}, partOpts = {}) {
  return part(x0, y0, x1, y1, ppm, (g) => TEX[name](g, x0, y0, x1, y1, opts), partOpts);
}
// Options used for the PNG previews (assets/textures). One entry per saved PNG.
export const PRESETS = {
  wood_oak: ['woodFloor', { tone: 'oak' }], wood_walnut: ['woodFloor', { tone: 'walnut' }], deck_teak: ['woodFloor', { tone: 'teak', plank: 0.14, len: 3, caulk: '#2a2420' }],
  wood_pine: ['woodFloor', { tone: 'pine' }], tiles_checker: ['checkerTiles', {}], tiles_diamond: ['checkerTiles', { a: '#efe8da', b: '#7a2e2e', diagonal: true, size: 0.3 }],
  wall_green_dado: ['wall', {}], wall_cream_striped: ['wall', { top: '#efe2c8', stripes: 'rgba(190,150,100,0.25)', low: '#6e4630', rail: '#4a2e1f' }],
  wallpaper_flower: ['wallpaper', {}], wallpaper_dots: ['wallpaper', { base: '#dfe6e0', ink: '#9fb7ac', motif: 'dots' }], wallpaper_diamond: ['wallpaper', { base: '#2f4a5a', ink: '#c9a77a', motif: 'diamond' }],
  brick_red: ['brick', {}], brick_yellow: ['brick', { col: '#c9a66b' }], cobbles: ['cobbles', {}], roof_tiles: ['roofTiles', {}], roof_slate: ['roofTiles', { col: '#4f5866' }],
  hull_black: ['hullPlates', { col: '#1d1f24' }], hull_white: ['hullPlates', { col: '#eeeae0' }], hull_grey: ['hullPlates', { col: '#7a8288' }],
  ocean_day: ['oceanTop', {}], ocean_night: ['oceanTop', { night: true }], stars: ['starSky', {}], snow: ['snowGround', {}], grass: ['grass', {}],
  paper: ['paper', {}], paper_grid: ['paper', { grid: 0.25 }], paper_ruled: ['paper', { base: '#f6f1e4', ruled: 0.12 }], rug: ['rug', {}],
  curtain_red: ['curtain', {}], curtain_green: ['curtain', { col: '#3e6b55' }], books: ['bookSpines', {}], window: ['windowPanes', {}], metal: ['metal', {}],
};
