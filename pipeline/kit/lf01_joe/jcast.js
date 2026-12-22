// ===================== The climbers (appended after zel.js inside toon.js; rig.js is imported at the top by build.py) =====================
// Drawn in the Zelva-kit style (ink line, flat fill, one hard shadow tone) on a free skeleton: see rig.js. No logos, no flags, no likenesses.
const E_ = (e, b, m, x = {}) => ({ e: [].concat(e, e).slice(0, 2), b: Array.isArray(b[0]) ? b : [b, b], m, ...x });
Object.assign(ZF, {
  strain: E_('squint', [13, -4], 'grit', { sweat: true }), pain: E_('squint', [-9, 6], 'grit'), agony: E_('squint', [-10, 7], 'yell'),
  scream: E_('ring', [-12, 2], 'yell'), roar: E_('squint', [12, -6], 'yell'), fear: E_('ring', [-12, 4], 'wobble'), dread: E_('ring', [-10, 5], 'small'),
  sad: E_('open', [-9, 6], 'frown'), grief: E_('closed', [-9, 7], 'frown'), tired: E_('lid', [-5, 5], 'gasp'), hope: E_('open', [-11, -4], 'gasp'), hopesmile: E_('open', [-11, -3], 'smile'),
  will: E_('open', [10, -4], 'flat'), willgrit: E_('open', [12, -4], 'grit'), daze: { e: ['lid', 'open'], b: [[-3, 3], [-9, -4]], m: 'gasp' }, listen: E_('open', [-7, -9], 'small'), wince: { e: ['squint', 'lid'], b: [[10, 0], [6, 0]], m: 'side' },
  cold: E_('lid', [-7, 5], 'chatter'), joy: E_('happy', [-10, -4], 'laugh'), relief: E_('closed', [-10, 2], 'smile'), stare: E_('ring', [-6, -4], 'small'), talk: E_('open', [-4, -3], 'talkA'),
});
const zeye0 = zeye;
const jeye = (g, k, x, y, s, look, up, o) => { if (k === 'squint') { zline(g, [[x - s * 17, y - 9], [x + s * 13, y], [x - s * 17, y + 9]].map(([a, b]) => [2 * x - a, b]), 5); return; } g.save(); g.translate(x, y); g.scale(k === 'ring' ? 1.12 : 1.22, k === 'ring' ? 1.12 : 1.42); zeye0(g, k, 0, 0, s, look, up, o); g.restore(); };
const jmouth = (g, k, mx, my, o) => { const dark = '#3a1418';
  if (k === 'grit' || k === 'chatter') { const rx = k === 'grit' ? 25 : 19, ry = k === 'grit' ? 10 : 7, p = sup(mx, my, rx, ry, 3, 3, 36); zfill(g, p, '#f5efe2', 4); clip(g, p, () => { zline(g, [[mx - rx, my], [mx + rx, my]], 2.4); for (let i = -2; i <= 2; i++) zline(g, [[mx + i * 9, my - ry], [mx + i * 9, my + ry]], 2.2); }); zfill(g, p, null, 4); return; }
  if (k === 'yell') { const p = sup(mx, my + 7, 29, 27, 2.3, 2.1, 40); zfill(g, p, dark, 4.5); clip(g, p, () => { g.fillStyle = '#f5efe2'; g.fillRect(mx - 30, my - 22, 60, 13); ell(g, mx, my + 32, 18, 13, '#c9575c', 0); }); zfill(g, p, null, 4.5); return; }
  if (k === 'gasp') { const p = sup(mx, my + 2, 12, 8, 2.2, 2.2, 30); zfill(g, p, dark, 4); return; }
  zmouth(g, k, mx, my, o); };
const jface = (g, cx, cy, expr, look, o, q) => { const F = ZF[expr] ?? ZF.neutral, ey = cy - 8, ex = 31, tx = (q.turn || 0) * 20, wx = o.worn || 0; const X = cx + tx;
  for (const s of [-1, 1]) { g.globalAlpha = 0.5; ell(g, X + s * 43, cy + 26, 14, 11, o.blush, 0); g.globalAlpha = 1; }
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; ell(g, X + s * (30 + 22 * zrand(i * 3 + 1)), cy + 14 + 20 * zrand(i + (o.seed || 0)), 1.9, 1.9, o.freck, 0); }
  if (wx > 0) { g.globalAlpha = 0.5 * wx; for (const s of [-1, 1]) { ell(g, X + s * ex, ey + 13, 20, 9, '#7a4a62', 0); zfill(g, [...qc([X + s * 66, cy + 12], [X + s * 42, cy + 30], [X + s * 50, cy + 62], 8), ...qc([X + s * 50, cy + 62], [X + s * 66, cy + 44], [X + s * 66, cy + 12], 8)], '#8a5a5a', 0); } g.globalAlpha = 1; }
  if (o.stubble || wx > 0.3) for (let i = 0; i < (wx > 0.3 ? 120 : 46); i++) { const a = Math.PI * (0.06 + 0.88 * zrand(i * 7.3)), r = 46 + 32 * zrand(i * 1.7); ztick(g, X * 0.6 + cx * 0.4 + Math.cos(a) * r * 0.95, cy + 28 + Math.sin(a) * r * 0.66, Math.PI * 0.5 + 0.3 * (zrand(i) - 0.5), wx > 0.3 ? 7 : 4, 2.2, wx > 0.3 ? 'rgba(70,34,20,0.75)' : 'rgba(40,20,14,0.5)'); }
  [-1, 1].forEach((s, i) => { let k = F.e[i]; if (q.blink && !['happy', 'closed', 'squint'].includes(k)) k = 'closed';
    jeye(g, k, X + s * ex, ey, s, look, F.up || q.up, o); const [di, dout] = F.b[i], by = ey - 31, a = [X + s * 11, by + di], b = [X + s * 47, by + dout + 2];
    P(g, [...qc(a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 8], b, 8), ...qc(b, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) + 1], [a[0], a[1] + 10], 8)]); fillLine(g, o.brow, 2, ZI);
    if (o.frost > 0.25) { g.globalAlpha = 0.9; for (let j = 0; j < 4; j++) ell(g, X + s * (16 + j * 9), by - 3 + 3 * zrand(j + i), 3.4, 2.6, '#f4f9ff', 0); g.globalAlpha = 1; } });
  const N = X + (q.turn || 0) * 7;
  zfill(g, [[N - 4, ey - 4], ...qc([N - 4, ey - 4], [N - 14, cy + 14], [N - 20, cy + 30], 8), ...qc([N - 20, cy + 30], [N + 2, cy + 46], [N + 22, cy + 32], 8), ...qc([N + 22, cy + 32], [N + 12, cy + 12], [N + 6, ey - 4], 8)], o.nose, 3.8);
  zline(g, qc([N - 10, cy + 34], [N - 3, cy + 39], [N + 4, cy + 36]), 2.6); for (const s of [-1, 1]) zline(g, qc([X + s * 28, cy + 30], [X + s * 34, cy + 46], [X + s * 30, cy + 58]), 2.6);
  const mx = X + look * 3, my = cy + 62;
  if (o.moustache) for (const s of [-1, 1]) zfill(g, [...qc([mx + s * 2, my - 14], [mx + s * 22, my - 20], [mx + s * 34, my - 4]), ...qc([mx + s * 34, my - 4], [mx + s * 20, my - 6], [mx + s * 2, my - 6])], o.moustache, 2.8);
  jmouth(g, q.talk ? (q.talk > 0.5 ? 'talkB' : 'talkA') : (q.mouth || F.m), mx, my, o);
  if (F.sweat && !(o.frost > 0.2)) { P(g, [[cx - 66, cy - 52], [cx - 75, cy - 34], [cx - 66, cy - 25], [cx - 57, cy - 34]]); fillLine(g, '#dff3fb', 3, ZI); }
  if (q.tear) for (const s of [-1, 1]) { P(g, [[X + s * 40, cy + 6], [X + s * 34, cy + 24 + 10 * q.tear], [X + s * 41, cy + 32 + 10 * q.tear], [X + s * 48, cy + 24 + 10 * q.tear]]); fillLine(g, '#cfeefc', 2.6, ZI); } };

const JHAIR = {
  // Joe: ginger-brown curls that stick out under the helmet
  curls: (g, cx, cy, o, hat) => { const c = o.hair; if (!hat) { zfill(g, [...qc([cx - 86, cy - 8], [cx - 96, cy - 112], [cx, cy - 108], 14), ...qc([cx, cy - 108], [cx + 96, cy - 112], [cx + 86, cy - 8], 14), ...qc([cx + 86, cy - 8], [cx + 62, cy - 52], [cx, cy - 58], 10), ...qc([cx, cy - 58], [cx - 62, cy - 52], [cx - 86, cy - 8], 10)], c, 0);
      for (let i = 0; i <= 13; i++) { const a = Math.PI * (1.02 + 0.96 * i / 13), r = 88 + 6 * zrand(i); ell(g, cx + Math.cos(a) * r, cy - 14 + Math.sin(a) * r, 18, 16, c, 3.6); } for (let i = 0; i < 9; i++) ell(g, cx - 56 + i * 14, cy - 66 - 8 * zrand(i), 13, 12, c, i % 2 ? 3 : 0); }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) ell(g, cx + s * (84 - k * 2), cy - 32 + k * 17, 14, 13, c, 3.6); if (hat) for (let i = 0; i < 6; i++) ell(g, cx - 40 + i * 16, cy - 50 - 3 * zrand(i), 12, 9, c, 3.2); },
  // Simon: straight blond hair, side-swept fringe
  blond: (g, cx, cy, o, hat) => { const c = o.hair; if (!hat) { zfill(g, [...qc([cx - 88, cy + 6], [cx - 100, cy - 116], [cx + 6, cy - 110], 14), ...qc([cx + 6, cy - 110], [cx + 100, cy - 108], [cx + 88, cy + 6], 14), ...qc([cx + 88, cy + 6], [cx + 78, cy - 44], [cx + 52, cy - 62], 8), ...qc([cx + 52, cy - 62], [cx - 10, cy - 38], [cx - 66, cy - 46], 10), ...qc([cx - 66, cy - 46], [cx - 80, cy - 30], [cx - 88, cy + 6], 8)], c);
      for (let i = 0; i < 6; i++) zline(g, qc([cx + 40 - i * 18, cy - 96], [cx + 10 - i * 18, cy - 80], [cx - 6 - i * 12, cy - 52]), 2.6, mulc(c, 0.72)); }
    else { for (const s of [-1, 1]) zfill(g, [[cx + s * 72, cy - 52], [cx + s * 94, cy - 44], [cx + s * 92, cy + 22], [cx + s * 82, cy + 6], [cx + s * 78, cy + 26], [cx + s * 74, cy - 20]], c, 4); zfill(g, [[cx - 58, cy - 56], [cx + 56, cy - 56], [cx + 30, cy - 40], [cx + 8, cy - 48], [cx - 18, cy - 38], [cx - 36, cy - 47], [cx - 58, cy - 34]], c, 3.4); } },
  dark: (g, cx, cy, o, hat) => { if (hat) { for (const s of [-1, 1]) zfill(g, [[cx + s * 72, cy - 50], [cx + s * 90, cy - 44], [cx + s * 88, cy + 8], [cx + s * 76, cy - 6]], o.hair, 4); } else ZHAIR.combed(g, cx, cy, o); },
};
const JHAT = {
  helmet: (g, cx, cy, o) => { const c = o.hatCol, d = [[cx - 92, cy - 42], ...qc([cx - 92, cy - 42], [cx - 104, cy - 138], [cx, cy - 138], 14), ...qc([cx, cy - 138], [cx + 104, cy - 138], [cx + 92, cy - 42], 14), ...qc([cx + 92, cy - 42], [cx, cy - 66], [cx - 92, cy - 42], 14)];
    zfill(g, d, c, 0); clip(g, d, () => { g.fillStyle = zshade(c); P(g, [[cx + 34, cy - 150], [cx + 120, cy - 150], [cx + 120, cy - 20], [cx + 46, cy - 20], [cx + 58, cy - 90]]); g.fill(); zline(g, qc([cx - 62, cy - 84], [cx - 50, cy - 120], [cx - 8, cy - 124]), 7, 'rgba(255,255,255,0.75)'); for (const k of [-30, 0, 30]) zline(g, [[cx + k, cy - 116], [cx + k * 1.15, cy - 92]], 6, mulc(c, 0.55)); });
    zfill(g, d, null, ZINKW + 0.5); zline(g, qc([cx - 92, cy - 48], [cx, cy - 72], [cx + 92, cy - 48], 14), 3, mulc(c, 0.55)); },
  beanie: (g, cx, cy, o) => { const c = o.hatCol, d = [[cx - 88, cy - 46], ...qc([cx - 88, cy - 46], [cx - 98, cy - 142], [cx, cy - 142], 14), ...qc([cx, cy - 142], [cx + 98, cy - 142], [cx + 88, cy - 46], 14)]; zfill(g, d, c); ell(g, cx, cy - 142, 20, 18, mulc(c, 1.3), 4.5);
    const b = [...qc([cx - 94, cy - 44], [cx, cy - 66], [cx + 94, cy - 44], 14), ...qc([cx + 98, cy - 74], [cx, cy - 98], [cx - 98, cy - 74], 14)]; zfill(g, b, mulc(c, 0.78)); for (let i = -4; i <= 4; i++) zline(g, [[cx + i * 19, cy - 58 - 6 + Math.abs(i) * 2], [cx + i * 20, cy - 82 + Math.abs(i) * 2]], 2.6); },
};
// things in the hand, drawn at the origin, "up" = away from the hand
const JPROP = {
  axe: (g) => { zline(g, [[0, 34], [0, -86]], 13); zline(g, [[0, 34], [0, -86]], 7, '#3e8ec2'); zfill(g, [[-6, -84], [6, -84], [10, -96], [54, -84], [70, -66], [40, -78], [8, -80]], '#c8d0d8', 4); zfill(g, [[-6, -96], [-34, -98], [-38, -80], [-6, -84]], '#c8d0d8', 4); zfill(g, [[-5, 34], [5, 34], [0, 52]], '#c8d0d8', 3); },
  knife: (g) => { zfill(g, [[-9, 14], [9, 14], [9, -26], [-9, -26]], '#c23a2a', 4.5); zfill(g, [[-9, -26], [9, -26], [9, -66], ...qc([9, -66], [6, -88], [-9, -96], 6)], '#e8eef4', 4.5); zline(g, [[-3, -32], [-3, -80]], 3, '#9ab0c4'); },
  coil: (g) => { for (let i = 0; i < 4; i++) { ell(g, 4 + i * 5, 32 - i * 3, 34, 48, null, 11); g.lineWidth = 6; g.strokeStyle = i % 2 ? '#ffd23f' : '#ffe27a'; g.beginPath(); g.ellipse(4 + i * 5, 32 - i * 3, 34, 48, 0, 0, 7); g.stroke(); } },
  coil2: (g) => { for (let i = 0; i < 4; i++) { ell(g, 4 + i * 5, 32 - i * 3, 34, 48, null, 11); g.lineWidth = 6; g.strokeStyle = i % 2 ? '#ff7ac0' : '#ff9ad2'; g.beginPath(); g.ellipse(4 + i * 5, 32 - i * 3, 34, 48, 0, 0, 7); g.stroke(); } },
  loop: (g) => { ell(g, 0, -34, 20, 32, null, 9); g.lineWidth = 5; g.strokeStyle = '#ff5fae'; g.beginPath(); g.ellipse(0, -34, 20, 32, 0, 0, 7); g.stroke(); },
  mug: (g) => { zfill(g, [[-16, -26], [16, -26], [14, 12], [-14, 12]], '#e8e4da', 4.5); zline(g, qc([16, -18], [32, -10], [15, 4]), 5); },
  ropeend: (g) => { zline(g, qc([0, 70], [-14, 30], [0, 0]), 14); zline(g, qc([0, 70], [-14, 30], [0, 0]), 8, '#ffd23f'); zline(g, [[0, 0], [0, -30]], 14); zline(g, [[0, 0], [0, -30]], 8, '#ffd23f'); for (const k of [-3, -1, 1, 3]) zline(g, [[0, -30], [k * 6, -58 + Math.abs(k) * 4]], 4.6, ZI); for (const k of [-3, -1, 1, 3]) zline(g, [[0, -30], [k * 6, -58 + Math.abs(k) * 4]], 2.4, '#fff0b0'); },
  clothes: (g) => { zfill(g, [...qc([-52, 14], [-60, -36], [-8, -40]), ...qc([-8, -40], [54, -42], [52, 14]), ...qc([52, 14], [0, 34], [-52, 14])], '#7a3a2e', 4.5); zfill(g, [[-30, -34], [20, -38], [30, 4], [-24, 10]], '#c98a4a', 4); zline(g, qc([-40, -4], [0, 10], [44, -6]), 3); },
  mic: (g) => { zline(g, [[0, 18], [0, -26]], 13); zline(g, [[0, 18], [0, -26]], 7, '#3a3e46'); ell(g, 0, -38, 14, 16, '#8a929c', 4.5); },
  pad: (g) => { zfill(g, [[-24, -34], [24, -34], [24, 26], [-24, 26]], '#f4efe0', 4); for (let i = 0; i < 4; i++) zline(g, [[-15, -20 + i * 11], [15, -20 + i * 11]], 2.2, '#8a8a9a'); },
  crutch: (g) => { zline(g, [[0, 190], [0, -20]], 13); zline(g, [[0, 190], [0, -20]], 7, '#b8895a'); zline(g, [[-26, -22], [26, -22]], 17); zline(g, [[-26, -22], [26, -22]], 10, '#8a5a34'); },
  bottle: (g) => { zfill(g, [[-13, 18], [13, 18], [13, -30], [6, -40], [-6, -40], [-13, -30]], '#5a9ac8', 4.5); zfill(g, [[-7, -40], [7, -40], [7, -52], [-7, -52]], '#2a3038', 4); },
  phone: (g) => {}, 
};
// jacket on the torso (local coords: x -BW..BW, y -BH..0)
const jacket = (g, o) => { const c = o.top, W_ = JW, H_ = JH; g.fillStyle = c; g.fillRect(-W_ - 30, -H_ - 30, 2 * W_ + 60, H_ + 60);
  if (o.kind === 'wool' || o.kind === 'shirt') { if (o.kind === 'wool') { for (let y = -H_ + 58; y < 0; y += 34) { zline(g, Array.from({ length: 15 }, (_, i) => [-84 + i * 12, y + (i % 2 ? 7 : -7)]), 4, o.trim || mulc(c, 0.7)); } zfill(g, qc([-34, -H_ - 8], [0, -H_ + 26], [34, -H_ - 8]).concat(qc([26, -H_ - 16], [0, -H_ + 6], [-26, -H_ - 16])), mulc(c, 0.8), 3.5); }
    else { for (const s of [-1, 1]) { P(g, [[0, -H_ + 4], [s * 42, -H_ - 10], [s * 34, -H_ + 32]]); fillLine(g, o.collar || mulc(c, 1.2), 3.5); } zline(g, [[0, -H_ + 8], [0, 0]], 2.6, mulc(c, 0.6)); for (const k of [44, 86, 128, 170]) ell(g, 5, -H_ + k, 4.5, 4.5, '#f6f1e6', 2.2); if (o.tie) { P(g, [[-7, -H_ + 6], [7, -H_ + 6], [12, -H_ + 96], [0, -H_ + 110], [-12, -H_ + 96]]); fillLine(g, o.tie, 3); } if (o.lab) for (const s of [-1, 1]) { P(g, [[s * 20, -H_ - 12], [s * 90, -H_ - 12], [s * 90, 20], [s * 26, 20]]); fillLine(g, '#f4f6f8', 3.6); } } return; }
  g.fillStyle = o.yoke || mulc(c, 0.7); g.fillRect(-W_ - 30, -H_ - 30, 2 * W_ + 60, 74); zline(g, [[-W_ - 20, -H_ + 44], [W_ + 20, -H_ + 44]], 3.6);
  for (let y = -H_ + 82; y < -40; y += 38) zline(g, qc([-W_ - 10, y - 3], [0, y + 7], [W_ + 10, y - 3], 12), 3.2, mulc(c, 0.58));
  zline(g, [[0, -H_ + 10], [0, -30]], 5, ZI); zline(g, [[0, -H_ + 10], [0, -30]], 2, '#e8e4da');
  zfill(g, [...qc([-40, -H_ - 10], [0, -H_ + 34], [40, -H_ - 10]), [34, -H_ - 24], [-34, -H_ - 24]], mulc(c, 0.86), 4); };
const JW = 74, JH = 212;
export const drawMan = (g, o, p, J) => {
  const skin0 = o.skin ?? '#f0b49a', cold = p.frost || 0, skin = cold > 0 ? mixc(skin0, '#c4cfe4', Math.min(0.4, cold * 0.4)) : skin0, skinSh = zshade(skin);
  const fo = { skin, skinSh, nose: cold > 0.2 ? '#d9707a' : (o.nose ?? mixc(skin, '#c0404a', 0.35)), blush: o.blush ?? mixc(skin, '#e0504e', 0.55), freck: o.freck ?? mixc(skin, '#3a1a18', 0.5), brow: o.brow ?? o.hair, stubble: o.stubble, moustache: o.moustache, seed: o.seed || 0, frost: cold, worn: p.worn ?? o.worn };
  const top = o.top, pants = o.pants, boot = o.boot ?? '#3a3f4c', glove = p.bare ? skin : (o.glove ?? '#2a3140'), bs = p.bs ?? 1, tw = p.tw ?? 1;
  const seg = (a, k, b, w) => { const m = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; return [a, m(a, k, 0.55), ...qc(m(a, k, 0.62), k, m(k, b, 0.38), 8), m(k, b, 0.5), b]; };
  const limb = (pts, w, c) => { zline(g, pts, w, ZI); zline(g, pts, w - 11, c); };
  const tip = (path) => { const a = path[path.length - 2], b = path[path.length - 1]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const leg = (s) => { const h = s < 0 ? J.hL : J.hR, k = s < 0 ? J.kL : J.kR, f = s < 0 ? J.FL : J.FR, path = seg(h, k, f), c = s > 0 ? zshade(pants) : pants; limb(path, 48, c);
    if (o.gear !== false && o.pack !== undefined) { const gp = path.slice(-3); zline(g, [[k[0] + (f[0] - k[0]) * 0.5, k[1] + (f[1] - k[1]) * 0.5], f], 50, ZI); zline(g, [[k[0] + (f[0] - k[0]) * 0.52, k[1] + (f[1] - k[1]) * 0.52], f], 39, s > 0 ? zshade(o.gaiter) : o.gaiter); }
    if (p.sole) { ell(g, f[0], f[1] - 10, 34, 42, boot, 5.5); ell(g, f[0], f[1] - 10, 22, 30, mulc(boot, 0.65), 3); if (o.pack !== undefined) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; zline(g, [[f[0] + Math.cos(a) * 26, f[1] - 10 + Math.sin(a) * 34], [f[0] + Math.cos(a) * 38, f[1] - 10 + Math.sin(a) * 47]], 5, '#c8d0d8'); } return; }
    const ad = Math.atan2(f[1] - k[1], f[0] - k[0]), rel = p.footA != null ? p.footA : (p.prone || p.legsFront && Math.abs(f[0] - k[0]) > 40) ? ad - Math.PI / 2 : 0, dir = p.back ? 0 : (p.turn || 0) > 0.25 || p.prone ? 1 : s;
    g.save(); g.translate(f[0], f[1]); g.rotate(p.back ? 0 : Math.max(-1.75, Math.min(1.75, rel)) * 0.8); if (p.back) { zfill(g, sup(0, 2, 25, 17, 2.6, 3), boot, 5); } else { zfill(g, sup(dir * 15, 2, 33, 16, 2.2, 3.4), boot, 5); zline(g, [[dir * 15 - 30, 12], [dir * 15 + 30, 12]], 5, mulc(boot, 0.5)); }
    if (o.pack !== undefined) for (const x of p.back ? [-14, 0, 14] : [-10, 6, 22, 38]) zfill(g, [[dir * x - 5, 15], [dir * x + 5, 15], [dir * x, 29]], '#c8d0d8', 2.6); g.restore(); };
  const sleeveC = o.sleeve || top;
  const arm = (s) => { const a = s < 0 ? J.shL : J.shR, k = s < 0 ? J.eL : J.eR, h = s < 0 ? J.L : J.R, path = seg(a, k, h); limb(path, 37, s > 0 ? zshade(sleeveC) : sleeveC); if (o.pack !== undefined) { const e = tip(path), m = [h[0] - Math.cos(e) * 22, h[1] - Math.sin(e) * 22]; zline(g, [m, [m[0] + Math.cos(e) * 6, m[1] + Math.sin(e) * 6]], 40, ZI); zline(g, [m, [m[0] + Math.cos(e) * 6, m[1] + Math.sin(e) * 6]], 31, mulc(top, 0.6)); } return path; };
  const hand = (s, path) => { const h = s < 0 ? J.L : J.R, pr = s < 0 ? p.propL : p.propR, an = (s < 0 ? p.aL : p.aR) || 0, e = tip(path); if (s < 0 && o.watch !== false && p.watch) { const w = [h[0] - Math.cos(e) * 26, h[1] - Math.sin(e) * 26]; g.save(); g.translate(...w); g.rotate(e); zfill(g, [[-9, -21], [9, -21], [9, 21], [-9, 21]], '#2a2a30', 3.6); ell(g, 0, 0, 19, 19, '#f4f1e6', 4.5); g.rotate(-e); zline(g, [[0, 0], [0, -12]], 3.4); zline(g, [[0, 0], [9, 4]], 3.4); g.restore(); }
    const dp = () => { if (pr && JPROP[pr]) { g.save(); g.translate(h[0], h[1]); g.rotate(an * D2R); if ((s < 0 ? p.fL : p.fR)) g.scale(-1, 1); JPROP[pr](g); g.restore(); } };
    if (pr !== 'clothes') dp(); g.save(); g.translate(h[0] + Math.cos(e) * 6, h[1] + Math.sin(e) * 6); g.rotate(e); zfill(g, sup(2, 0, 21, 18, 2.3, 2.3, 30), glove, 4.5); zfill(g, sup(2, -s * 15 * (Math.cos(e) < 0 ? -1 : 1), 11, 8, 2.2, 2.2, 20), glove, 4); g.restore(); if (pr === 'clothes') dp(); };
  const packC = o.pack;
  const packBehind = () => { if (!packC || p.nopack || p.back) return; g.save(); g.translate(...J.hip); g.rotate(J.tor * D2R); g.scale(1, bs); const off = -(p.turn || 0) * 46; zfill(g, sup(off, -128, 86 * (0.7 + 0.3 * tw), 100, 3, 3, 50), packC); zline(g, qc([off - 78, -170], [off, -190], [off + 78, -170], 10), 4, mulc(packC, 0.6)); g.restore(); };
  const torso = () => { g.save(); g.translate(...J.hip); g.rotate(J.tor * D2R); g.scale(tw, bs); const T0 = -JH, t = [...qc([-JW + 4, T0 + 6], [0, T0 - 14], [JW - 4, T0 + 6], 12), ...qc([JW - 4, T0 + 6], [JW + 14, T0 + 40], [JW - 6, 6], 10), ...qc([JW - 6, 6], [0, 18], [-JW + 6, 6], 10), ...qc([-JW + 6, 6], [-JW - 14, T0 + 40], [-JW + 4, T0 + 6], 10)];
    g.save(); P(g, t); g.clip(); jacket(g, o); g.fillStyle = 'rgba(28,44,120,0.30)'; P(g, [[JW * 0.3, T0 - 30], [JW + 40, T0 - 30], [JW + 40, 40], [JW * 0.44, 40], [JW * 0.18, T0 * 0.5]]); g.fill();
    if (cold > 0) { g.fillStyle = 'rgba(244,249,255,0.92)'; for (let i = 0; i < 26 * cold; i++) { g.beginPath(); g.ellipse(-JW + 150 * zrand(i * 2.3), T0 + 190 * zrand(i * 5.1) ** 1.6, 4 + 6 * zrand(i), 3 + 4 * zrand(i + 9), 0, 0, 7); g.fill(); } }
    if (o.dirt) { g.fillStyle = 'rgba(90,70,56,0.5)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(-JW + 150 * zrand(i * 3.3), T0 + 200 * zrand(i * 7.1), 8 + 9 * zrand(i), 5 + 6 * zrand(i + 4), zrand(i) * 3, 0, 7); g.fill(); } }
    if (p.back && packC && !p.nopack) { const b = sup(0, T0 * 0.54, 60, 92, 3.2, 3, 50); zfill(g, b, packC); zfill(g, sup(0, T0 * 0.86, 62, 30, 2.6, 2.6, 40), mulc(packC, 1.18)); zfill(g, sup(0, T0 * 0.36, 40, 34, 3, 3, 40), mulc(packC, 0.82), 4); zline(g, [[-30, T0 * 0.9], [-30, T0 * 0.18]], 4, mulc(packC, 0.5)); zline(g, [[30, T0 * 0.9], [30, T0 * 0.18]], 4, mulc(packC, 0.5)); }
    if (packC && !p.nopack && !p.back) for (const s of [-1, 1]) { zline(g, qc([s * 46, T0 - 6], [s * 54, T0 + 60], [s * 66, T0 + 120]), 17); zline(g, qc([s * 46, T0 - 6], [s * 54, T0 + 60], [s * 66, T0 + 120]), 10, packC); }
    if (o.harness !== false && packC !== undefined) { zfill(g, [[-JW - 20, -36], [JW + 20, -36], [JW + 20, -10], [-JW - 20, -10]], '#30364a', 4); for (const s of [-1, 1]) ell(g, s * 48, -10, 9, 12, null, 4); if (!p.back) ell(g, p.hx ?? 0, -22, 11, 11, '#d8dde2', 4.5); }
    g.restore(); P(g, t); g.scale(1 / tw, 1 / bs); fillLine(g, null, ZINKW + 0.5, ZI); g.restore(); };
  const head = () => { const [cx, cy] = J.head; g.save(); // neck
    const n = J.neck; g.lineCap = 'round'; zline(g, [[n[0], n[1] + 6], [n[0] + (cx - n[0]) * 0.55, n[1] + (cy - n[1]) * 0.55]], 56, ZI); zline(g, [[n[0], n[1] + 6], [n[0] + (cx - n[0]) * 0.55, n[1] + (cy - n[1]) * 0.55]], 45, skinSh);
    g.translate(cx, cy); g.rotate((p.ht || 0) * D2R); if (p.hs) g.scale(p.hs, p.hs); const tn = p.turn || 0;
    const ear = (s) => { ell(g, s * 80, 8, 14, 20, skin, 4.2); zline(g, qc([s * 76, -2], [s * 86, 8], [s * 78, 18]), 2.4); }; if (tn < 0.4) ear(1); if (tn > -0.4) ear(-1);
    const hp = sup(0, 0, 80, 94, 2.1, 3.1, 80); zfill(g, hp, skin, 0); clip(g, hp, () => { ell(g, 92, 16, 50, 120, skinSh, 0); ell(g, 0, 104, 70, 14, skinSh, 0); }); zfill(g, hp, null, ZINKW + 0.5);
    const hat = o.hat && !p.nohat; if (JHAIR[o.hairStyle]) JHAIR[o.hairStyle](g, 0, 0, o, hat); else if (o.hairStyle && ZHAIR[o.hairStyle] && !hat) ZHAIR[o.hairStyle](g, 0, 0, o);
    if (hat) JHAT[o.hat](g, 0, 0, o); if (hat && o.hat === 'helmet') for (const s of [-1, 1]) zline(g, qc([s * 84, -40], [s * 82, 40], [s * 34, 90]), 5, '#30364a');
    if (p.rear) { clip(g, hp, () => { g.fillStyle = o.hair || '#4a3020'; g.beginPath(); g.moveTo(-90, -100); g.lineTo(90, -100); g.lineTo(86, 40); for (let i = 0; i <= 8; i++) g.lineTo(80 - i * 20, 46 + (i % 2) * 16); g.lineTo(-90, 40); g.fill(); g.strokeStyle = ZI; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-55 + i * 22, -10); g.lineTo(-58 + i * 23, 34); g.stroke(); } }); zfill(g, hp, null, ZINKW + 0.5); if (hat) JHAT[o.hat](g, 0, 0, o); } else jface(g, 0, 0, p.expr || 'neutral', p.look || 0, fo, p);
    if (o.glasses && !p.rear) { const X = tn * 20; for (const s of [-1, 1]) ell(g, X + s * 31, -8, 27, 23, 'rgba(220,235,245,0.18)', 4.6); zline(g, qc([X - 6, -12], [X, -17], [X + 6, -12]), 4.4); }
    if (o.beard && !p.rear) { const X = tn * 14, t0 = 44, c = o.beard; zfill(g, [...qc([-76, t0 - 22], [-84, t0 + 64], [X, t0 + 80]), ...qc([X, t0 + 80], [84, t0 + 64], [76, t0 - 22]), ...qc([76, t0 - 22], [X + 40, t0 - 2], [X + 24, t0 + 2]), ...qc([X + 24, t0 + 2], [X, t0 - 6], [X - 24, t0 + 2]), ...qc([X - 24, t0 + 2], [X - 40, t0 - 2], [-76, t0 - 22])], c, 4.5); for (let i = 0; i < 20; i++) ztick(g, -58 + 116 * zrand(i * 2.7), t0 + 34 + 34 * zrand(i * 4.1), Math.PI * 0.5, 9, 2.2, mixc(c, '#000000', 0.4)); jmouth(g, p.talk ? (p.talk > 0.5 ? 'talkB' : 'talkA') : (p.mouth || (ZF[p.expr] ?? ZF.neutral).m), X + (p.look || 0) * 3, 62, fo); }
    if (cold > 0.1 && hat) { for (let i = 0; i < 9 * cold + 3; i++) ell(g, -74 + 148 * zrand(i * 3.7), -74 - 58 * Math.sin(Math.PI * zrand(i * 3.7)) * (0.7 + 0.3 * zrand(i)), 11 + 8 * zrand(i * 2), 7 + 4 * zrand(i), '#f4f9ff', i < 3 ? 2.4 : 0); }
    if (cold > 0.3 && !hat && o.hairStyle) for (let i = 0; i < 14; i++) ell(g, -70 + 140 * zrand(i * 3.7), -78 - 22 * zrand(i * 2.9), 7, 5, '#f4f9ff', 0);
    if (o.dirt) { g.globalAlpha = 0.45; ell(g, 44, 34, 15, 7, '#7a5a48', 0, 0.5); ell(g, -48, -34, 13, 6, '#7a5a48', 0, -0.4); g.globalAlpha = 1; } g.restore(); };
  const ropeC = '#ffd23f', ropeIn = () => { if (!p.ropeIn) return; const a = J.harness, L = J.L, R = J.R, pts = p.ropeIn === 2 ? [a, ...qc(a, [(a[0] + R[0]) / 2 + 22, (a[1] + R[1]) / 2], R, 6), L] : p.ropeIn === 3 ? [a, R] : [a, ...qc(a, [(a[0] + L[0]) / 2, Math.max(a[1], L[1]) + 8], L, 6), R]; zline(g, pts, 15, ZI); zline(g, pts, 8.5, ropeC); };
  const inBody = (h) => { const q_ = [h[0] - J.hip[0], h[1] - J.hip[1]], c = Math.cos(-J.tor * D2R), s = Math.sin(-J.tor * D2R), x = q_[0] * c - q_[1] * s, y = q_[0] * s + q_[1] * c; return Math.abs(x) < 78 && y > -300 && y < 30; };
  const front = (s) => { const v = s < 0 ? p.oL : p.oR; if (v) return v === 'f'; if (p.back) return false; if (p.ropeIn || p.armsTop) return true; if ((p.turn || 0) > 0.3 || p.prone) return s > 0 || inBody(s < 0 ? J.L : J.R); return inBody(s < 0 ? J.L : J.R) || !!(s < 0 ? p.propL : p.propR); };
  // ---- order ----
  packBehind(); const paths = {};
  if (o.skirt) {} 
  for (const s of [-1, 1]) if (!front(s)) { paths[s] = arm(s); hand(s, paths[s]); }
  const legs = () => { if (p.noLegs) return; for (const s of p.legs === 'L' ? [1, -1] : p.legs === 'R' ? [-1, 1] : p.turn > 0.3 ? [-1, 1] : [-1, 1]) leg(s); };
  if (!p.legsFront) legs(); if (p.prone) { torso(); } else torso(); if (p.legsFront) legs();
  const headLast = !p.armsTop; if (p.armsTop || !p.headTop) head();
  const fr = [-1, 1].filter(front); for (const s of fr) paths[s] = arm(s); ropeIn(); for (const s of fr) hand(s, paths[s]);
  if (!p.armsTop && p.headTop) head();
};
