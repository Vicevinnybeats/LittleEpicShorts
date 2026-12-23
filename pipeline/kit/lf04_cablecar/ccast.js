// ===================== cable car: extra props and expressions (appended after bcast.js inside toon.js) =====================
Object.assign(ZF, { frozen: E_('closed', [-4, 6], 'flat'), oneeye: { e: ['closed', 'lid'], b: [[-3, 5], [-10, -6]], m: 'flat' }, shutw: E_('squint', [-9, 6], 'grit'), smell: E_('closed', [-9, -5], 'small'), taste: E_('closed', [-12, -3], 'smile'), puff: E_('closed', [-8, 3], 'o') });
const canD = (g, c = '#d8342a', dent = 0) => { zfill(g, [[-30, -40], [30, -40], [30, 40], [dent ? 12 : 30, 46], [-30, 40]], c, 5); BX(g, -30, -18, 30, 20, '#f8f0dc', 3.4); g.fillStyle = '#d8342a'; g.font = '23px PopX, sans-serif'; g.textAlign = 'center'; g.fillText('SOUP', 0, 10); ell(g, 0, -40, 30, 9, '#c8d0d8', 4); };
Object.assign(JPROP, {
  can: (g, q) => canD(g, '#d8342a', q.pv === -1),
  bowl: (g, q) => { const t = q.pt || 0; if (q.steam !== 0) for (let i = 0; i < 3; i++) { g.globalAlpha = 0.4; zline(g, qc([-22 + i * 22, -26], [-34 + i * 22 + 10 * Math.sin(t * 3 + i), -56], [-20 + i * 22 + 8 * Math.sin(t * 2.4 + i), -88], 8), 9, '#ffffff'); g.globalAlpha = 1; } zfill(g, [...qc([-56, -20], [-46, 38], [0, 38], 8), ...qc([0, 38], [46, 38], [56, -20], 8)], '#f0e4c8', 5); ell(g, 0, -20, 56, 13, '#e0482a', 4.6); ell(g, -14, -22, 16, 4, '#f28a5a', 0); },
  bucket: (g) => { zline(g, qc([-44, -20], [0, -86], [44, -20], 10), 7); zfill(g, [[-46, -22], [46, -22], [34, 52], [-34, 52]], '#8aa0b0', 5); ell(g, 0, -22, 46, 11, '#4a5a68', 4.4); },
  pan: (g) => { zline(g, [[0, 20], [0, -40]], 17); zline(g, [[0, 20], [0, -40]], 9, '#5a3a24'); ell(g, 0, -86, 50, 48, '#4a525e', 5.4); ell(g, 0, -86, 38, 36, '#2e343e', 3); },
  ropeCoil: (g) => { JPROP.rope(g); },
  wood: (g) => { BX(g, -11, -64, 11, 40, '#b87c44', 4.6); zline(g, [[-3, -50], [-3, 26]], 3, '#7a4c24'); },
  bootsp: (g, q) => { for (const x of [-30, 30]) { zfill(g, [[x - 20, -70], [x + 20, -70], [x + 20, 0], [x + 26, 26], [x - 26, 26], [x - 20, 0]], q.ice ? '#a8c8e6' : '#5a3a26', 5); BX(g, x - 28, 22, x + 28, 34, '#2c1c16', 3.4); zline(g, [[x - 10, -44], [x + 10, -40]], 3.4, '#e8d8b0'); zline(g, [[x - 10, -26], [x + 10, -22]], 3.4, '#e8d8b0'); if (q.ice) zfill(g, [[x - 20, 34], [x - 12, 60], [x - 6, 34]], '#dff0fc', 3); } },
  snowpot: (g) => { zfill(g, [...qc([-58, -30], [-40, -84], [0, -80], 8), ...qc([0, -80], [44, -84], [58, -30], 8)], '#ffffff', 5); zfill(g, [[-64, -32], [64, -32], [54, 40], [-54, 40]], '#5a6472', 5.4); zline(g, [[-64, -14], [-88, -14]], 12); zline(g, [[64, -14], [88, -14]], 12); },
  foam: (g) => { zfill(g, [...qc([-52, 20], [-66, -40], [-16, -46], 7), ...qc([-16, -46], [20, -70], [46, -38], 7), ...qc([46, -38], [70, 10], [36, 30], 7), ...qc([36, 30], [0, 44], [-52, 20], 7)], '#f2d878', 5); for (const [x, y] of [[-24, -10], [10, -26], [22, 8], [-4, 14]]) ell(g, x, y, 5, 4, '#c8a040', 0); },
  sackp: (g) => { zfill(g, [...qc([-56, 60], [-74, -30], [-24, -70], 8), [-14, -92], [16, -92], ...qc([24, -70], [74, -30], [56, 60], 8)], '#c49a62', 5.4); zline(g, [[-26, -70], [26, -70]], 8, '#8a5a34'); g.fillStyle = '#7a4a20'; g.font = '30px PopX, sans-serif'; g.textAlign = 'center'; g.fillText('6 KG', 0, 16); },
  sackE: (g) => { zfill(g, [...qc([-36, 90], [-50, 0], [-24, -60], 8), [24, -60], ...qc([24, -60], [50, 0], [36, 90], 8)], '#c49a62', 5.4); },
  battery: (g) => { BX(g, -14, -46, 14, 14, '#2e3440', 4.4); BX(g, -14, -46, 14, -24, '#f0a030', 3.6); BX(g, -6, -54, 6, -46, '#c8d0d8', 3); },
  wireb: (g, q) => { zline(g, qc([-60, 40], [-30, -10], [-12, -20], 8), 6, '#d8342a'); zline(g, qc([60, 40], [30, -10], [12, -20], 8), 6, '#2a2a30'); JPROP.battery(g); if (q.pv) { ell(g, 0, -56, 26, 26, 'rgba(255,230,120,0.6)', 0); } },
  hammer: (g) => { zline(g, [[0, 26], [0, -70]], 15); zline(g, [[0, 26], [0, -70]], 8, '#a8703c'); BX(g, -30, -92, 26, -64, '#7a848e', 4.6); },
  hookp: (g) => { g.lineCap = 'round'; for (const [w, c] of [[17, ZI], [9, '#d8dde2']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.arc(0, -46, 24, Math.PI * 0.75, Math.PI * 2.25); g.stroke(); g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 14); g.stroke(); } },
  cards: (g) => { const C = ['#f6f0e0', '#f6f0e0', '#f6f0e0', '#f6f0e0']; for (let i = 0; i < 4; i++) { g.save(); g.rotate(-0.5 + i * 0.32); BX(g, -21, -84, 21, -16, C[i], 3.8); BX(g, -21, -62, 21, -38, '#d8342a', 2.4); g.restore(); } },
  cardsB: (g) => { for (let i = 0; i < 4; i++) { g.save(); g.rotate(-0.5 + i * 0.32); BX(g, -21, -84, 21, -16, '#3f7ab0', 3.8); g.restore(); } },
  chocolate: (g) => { BX(g, -26, -56, 26, 12, '#5a2f1e', 4.4); for (const y of [-40, -22, -4]) zline(g, [[-26, y], [26, y]], 2.6, '#2e1810'); zline(g, [[0, -56], [0, 12]], 2.6, '#2e1810'); BX(g, -30, -14, 30, 34, '#e8b84a', 4.2); },
  spoon: (g) => { zline(g, [[0, 24], [0, -34]], 10); zline(g, [[0, 24], [0, -34]], 4.6, '#d8dde2'); ell(g, 0, -48, 12, 17, '#d8dde2', 4); },
  bread: (g) => { zfill(g, [...qc([-62, 10], [-70, -46], [0, -48], 10), ...qc([0, -48], [70, -46], [62, 10], 10)], '#d89a4a', 5); for (const x of [-30, 0, 30]) zline(g, [[x - 8, -34], [x + 6, -14]], 4, '#8a5420'); },
  pipep: (g, q) => { const l = q.pl || 300; BX(g, -11, -l, 11, 60, '#8a929c', 5); BX(g, -15, -l - 6, 15, -l + 14, '#b4bcc6', 4); },
  saw: (g) => { zfill(g, [[0, -14], [130, -30], [130, -18], [0, 18]], '#c8d0d8', 4); BX(g, -30, -20, 6, 24, '#a8703c', 4.4); },
  lantern: (g) => { g.globalAlpha = 0.35; ell(g, 0, 40, 74, 74, '#ffc850', 0); g.globalAlpha = 1; zline(g, qc([-20, 14], [0, -16], [20, 14], 8), 6); BX(g, -24, 14, 24, 72, '#ffe08a', 5); BX(g, -28, 8, 28, 18, '#4a525e', 4); BX(g, -28, 70, 28, 82, '#4a525e', 4); },
});
Object.assign(JFRONT, {
  blanket: (g, e) => { const c = e.c || '#4a7ab8', w = e.w || 110, h = e.h || 190; zfill(g, [...qc([-w * 0.72, -h], [0, -h - 26], [w * 0.72, -h], 10), ...qc([w * 0.72, -h], [w * 1.15, -h * 0.4], [w * 1.08, 20], 10), ...qc([w * 1.08, 20], [0, 38], [-w * 1.08, 20], 10), ...qc([-w * 1.08, 20], [-w * 1.15, -h * 0.4], [-w * 0.72, -h], 10)], c, 5.5); for (const x of [-0.5, 0, 0.5]) zline(g, qc([x * w * 0.8, -h + 16], [x * w * 1.2, -h * 0.4], [x * w * 1.4, 10], 8), 3.4, mulc(c, 0.65)); },
  crate: (g, e) => { const w = e.w || 120; BX(g, -w, 0, w, 90, '#a8703c', 5); BX(g, -w - 8, -14, w + 8, 6, '#c08a50', 5); zline(g, [[-w, 46], [w, 46]], 4, '#6a4424'); },
  cardsT: (g) => { for (const [x, r, c] of [[-60, -0.3, '#f6f0e0'], [-14, 0.2, '#f6f0e0'], [34, -0.1, '#3f7ab0'], [72, 0.3, '#f6f0e0']]) { g.save(); g.translate(x, -14); g.rotate(r); BX(g, -22, -8, 22, 6, c, 3.4); g.restore(); } },
  strap: (g, e) => { zline(g, [[0, 0], [e.tx || 0, e.ty || -400]], 15); zline(g, [[0, 0], [e.tx || 0, e.ty || -400]], 8, '#ff8a2a'); },
  splat: (g, e) => { const k = e.k ?? 1; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28, r = (60 + 70 * zrand(i * 3)) * k; ell(g, Math.cos(a) * r, Math.sin(a) * r * 0.8, 11 + 9 * zrand(i), 9 + 8 * zrand(i + 4), '#e0482a', 2.6); } ell(g, 0, 0, 46 * k, 40 * k, '#e0482a', 0); },
  paperN: (g, e) => { BX(g, -60, -44, 60, 34, '#f4eedc', 4.4); g.fillStyle = '#2a2a30'; g.font = '44px PopX, sans-serif'; g.textAlign = 'center'; g.fillText(e.text || '', 0, 12); },
});
