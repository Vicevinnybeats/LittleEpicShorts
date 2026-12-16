// Canvas drawing helpers: palette, seeded random, wobbly ink lines, hatching.
// Everything is drawn in code (no image models), so the faces are the same in every shot.

// "Petrol & Tangerine" palette: one cool dark base, warm peach skin as the brightest thing,
// one orange and one yellow accent (the Zelva formula, our own colours).
export const PAL = {
  ink: '#1a1720',
  petrolDeep: '#0f262d',
  petrol: '#1d4249',
  petrolMid: '#2f6267',
  teal: '#5f9b98',
  skyTop: '#3f8197',
  skyMid: '#8cc4c4',
  skyLow: '#f4dcae',
  cream: '#f3e8d4',
  shirt: '#eee5d3',
  shirtShade: '#b9c3bd',
  skin: '#f2a98a',
  skinShade: '#d98068',
  skinLight: '#f9c4a4',
  blush: '#ec8a7c',
  hair: '#1d1a24',
  trousers: '#3a4752',
  trousersShade: '#28323b',
  leather: '#8a4b2b',
  leatherShade: '#5e3020',
  tangerine: '#e8743b',
  butter: '#f5cf5a',
  wood: '#5b3d31',
  woodLight: '#a06a49',
  woodSun: '#d39466',
  dirt: '#c19468',
  dirtShade: '#7d6b5f',
  tile: '#3c4a55',
  tileLight: '#6d7c84',
};

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round';
  return [c, g];
}

// Smooth closed/open shape through points, slightly jittered (hand-drawn feel).
export function shapePath(g, pts, closed = true, jitter = 0, r = Math.random) {
  const p = pts.map(([x, y]) => [x + (r() - 0.5) * jitter, y + (r() - 0.5) * jitter]);
  g.beginPath();
  if (!closed) {
    g.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++) {
      const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
      g.quadraticCurveTo(p[i][0], p[i][1], mx, my);
    }
    const l = p[p.length - 1]; g.lineTo(l[0], l[1]);
    return;
  }
  const n = p.length;
  const mid = (i) => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2];
  const m0 = mid(n - 1);
  g.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) { const m = mid(i); g.quadraticCurveTo(p[i][0], p[i][1], m[0], m[1]); }
  g.closePath();
}

export function fillInk(g, pts, fill, lw = 6, opts = {}) {
  const r = opts.r || Math.random;
  shapePath(g, pts, opts.closed !== false, opts.jitter || 0, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (lw > 0) { g.strokeStyle = opts.ink || PAL.ink; g.lineWidth = lw; g.stroke(); }
}

export function line(g, pts, lw = 5, color = PAL.ink, r = Math.random, jitter = 0) {
  shapePath(g, pts, false, jitter, r);
  g.strokeStyle = color; g.lineWidth = lw; g.stroke();
}

// Hatching inside the current clip: parallel slightly irregular strokes.
export function hatch(g, x0, y0, x1, y1, { angle = -0.9, gap = 14, lw = 2.5, color = PAL.ink, alpha = 0.35, r = Math.random } = {}) {
  g.save();
  g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = lw;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0);
  const dx = Math.cos(angle), dy = Math.sin(angle), nx = -dy, ny = dx;
  for (let s = -L / 2; s < L / 2; s += gap * (0.8 + r() * 0.4)) {
    const len = L * (0.25 + r() * 0.3);
    const ox = cx + nx * s + (r() - 0.5) * L * 0.3, oy = cy + ny * s + (r() - 0.5) * L * 0.3;
    g.beginPath();
    g.moveTo(ox - dx * len / 2, oy - dy * len / 2);
    g.lineTo(ox + dx * len / 2, oy + dy * len / 2);
    g.stroke();
  }
  g.restore();
}

// Soft radial blob (glow, blush, light spots).
export function blob(g, x, y, rx, ry, color, alpha = 1) {
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  gr.addColorStop(0, color); gr.addColorStop(1, color + '00');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
  g.restore();
}

// Paper grain baked into big textures.
export function grain(g, w, h, amount = 0.06, r = Math.random) {
  const img = g.getImageData(0, 0, w, h), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const n = (r() - 0.5) * 255 * amount * (globalThis.__GRAIN ?? 1);
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
}

export function ellipsePts(cx, cy, rx, ry, n = 16, rot = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return pts;
}
