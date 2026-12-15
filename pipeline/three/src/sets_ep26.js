// 3D toon sets for Day 26 (Joan Ginther, Bishop, Texas: four Texas lottery prizes between 1993 and 2010, about $20.4
// million in all; two of the winning tickets came from the same little shop in her hometown; she never gave interviews
// and never explained). Owner rules: facts only, NEVER a hint of cheating; NO lottery brand or logo anywhere (the cards,
// the draw on TV, the shop are plain and made up: stars and coins, no game names), no flags, no faces in the sky, no big
// centre counters, dense sets, stylised people.
// Sets: Bishop's main street with the little shop (+ water tower, grain elevator, cotton fields, the farm fence where she
// grew up), the shop inside (counter, glass case of cards, card rolls on the back wall), her quiet house (porch, rocking
// chair, mailbox, the press at the gate), a 1993 living room (re-used from Day 23) with drawDraw26 on the TV, a plain
// newspaper, the scratch cards (drawCard26).
import * as THREE from 'three';
import { rng } from './draw.js';
import { part } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, txt } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const O = { outline: 0.7, fog: 0.4 };
const plane = (g, w, h, ppm, draw, x, y, z, ry = 0, opts = { fog: 0.3 }) => { const p = part(-w / 2, -h / 2, w / 2, h / 2, ppm, draw, opts); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); return p; };
const star = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); };

// ---------- the scratch card: 0.1 x 0.15 m, made-up design (stars and coins, no name, no brand) ----------
// k = how much of the silver is scratched off (0..1); style 0 teal (2006), 1 purple (2008), 2 gold + black (2010, the big one)
const CARD_C = [['#2a8a8a', '#e8c040', '#d8f0ec'], ['#6a3a8a', '#f2a830', '#ece0f2'], ['#1a1a22', '#f2c030', '#f6e6b0']];
export function drawCard26(c, k = 0, style = 0, lit = 0) {
  const [a, b, bg] = CARD_C[style];
  c.fillStyle = bg; c.fillRect(-0.05, -0.075, 0.1, 0.15);
  c.fillStyle = a; c.fillRect(-0.05, 0.03, 0.1, 0.045);
  for (let i = 0; i < 5; i++) star(c, -0.036 + i * 0.018, 0.052, 0.008 + (i % 2) * 0.003, b);
  c.strokeStyle = a; c.lineWidth = 0.003; c.strokeRect(-0.047, -0.072, 0.094, 0.144);
  // six spots: under the silver, three gold stars and three coins
  for (let i = 0; i < 6; i++) {
    const x = -0.027 + (i % 3) * 0.027, y = 0.008 - Math.floor(i / 3) * 0.03;
    if (i % 2 === 0 || i === 3) star(c, x, y, 0.011, lit ? '#ffd23a' : '#e8b830');
    else { c.fillStyle = '#c89a3a'; c.beginPath(); c.arc(x, y, 0.009, 0, 7); c.fill(); c.fillStyle = '#e8c870'; c.beginPath(); c.arc(x, y, 0.006, 0, 7); c.fill(); }
    // the silver: scratched off spot by spot (left to right, top row first), with a ragged edge
    const kk = Math.max(0, Math.min(1, k * 6 - i));
    if (kk < 1) {
      c.fillStyle = '#b8bcc4'; c.fillRect(x - 0.0125, y - 0.0125 + 0.025 * kk, 0.025, 0.025 * (1 - kk));
      c.fillStyle = '#9a9ea8'; for (let s = 0; s < 4; s++) c.fillRect(x - 0.011 + s * 0.006, y - 0.0125 + 0.025 * kk, 0.003, 0.025 * (1 - kk));
    }
  }
  c.fillStyle = a; c.fillRect(-0.05, -0.075, 0.1, 0.018);
  c.fillStyle = bg; for (let i = 0; i < 18; i++) c.fillRect(-0.042 + i * 0.0047, -0.07, 0.002, 0.008);
  if (lit) { c.strokeStyle = '#ffd23a'; c.lineWidth = 0.004; c.beginPath(); c.moveTo(-0.04, 0.008); c.lineTo(0.04, -0.022); c.stroke(); }
}
export function makeCard26(style = 0, ppm = 5200) {
  const g = new THREE.Group();
  const p = part(-0.05, -0.075, 0.05, 0.075, ppm, (c) => drawCard26(c, 0, style), { fog: 0.15 });
  g.add(p); put(g, tmesh(G.box(0.1, 0.15, 0.0015), CARD_C[style][2], { outline: 0.15 }), 0, 0, -0.001);
  let last = '';
  g.userData = { face: p, style, set: (k, lit = 0) => { const key = `${Math.round(k * 40)}_${lit}`; if (key !== last) { last = key; p.userData.redraw((c) => drawCard26(c, k, style, lit)); } } };
  return g;
}

// ---------- the 1993 draw on TV: a glass drum of balls, the drawn balls in a row (numbers only, no name) ----------
const BALLS = ['07', '14', '19', '23', '31', '42'];
export function drawDraw26(c, tv, n = 0) {
  const W = 0.62, H = 0.46;
  const gr = c.createLinearGradient(0, -H / 2, 0, H / 2); gr.addColorStop(0, '#1a2a5a'); gr.addColorStop(1, '#3a2a6a'); c.fillStyle = gr; c.fillRect(-W / 2, -H / 2, W, H);
  c.fillStyle = 'rgba(255,220,120,0.18)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-0.3 + i * 0.1, H / 2); c.lineTo(-0.25 + i * 0.1, -H / 2); c.lineTo(-0.22 + i * 0.1, -H / 2); c.closePath(); c.fill(); }
  // the drum
  c.fillStyle = 'rgba(200,230,255,0.22)'; c.beginPath(); c.arc(-0.12, 0.05, 0.13, 0, 7); c.fill(); c.strokeStyle = '#c8d8e8'; c.lineWidth = 0.006; c.stroke();
  for (let i = 0; i < 16; i++) { const a = i * 1.7 + tv * (2 + (i % 3)), r = 0.03 + (i * 0.37 % 1) * 0.08; c.fillStyle = ['#f2eee4', '#e8b830', '#d8452f', '#3a8ad8'][i % 4]; c.beginPath(); c.arc(-0.12 + Math.cos(a) * r, 0.05 + Math.sin(a * 1.3) * r, 0.016, 0, 7); c.fill(); }
  c.fillStyle = '#8a8e94'; c.fillRect(-0.15, -0.12, 0.06, 0.04); c.fillRect(-0.2, -0.15, 0.16, 0.03);
  // the drawn balls
  for (let i = 0; i < 6; i++) { const x = 0.06 + (i % 3) * 0.075, y = 0.08 - Math.floor(i / 3) * 0.09; c.fillStyle = i < n ? '#f2eee4' : 'rgba(255,255,255,0.12)'; c.beginPath(); c.arc(x, y, 0.03, 0, 7); c.fill(); if (i < n) txt(c, BALLS[i], x, y, 0.03, '#1a1720'); }
  c.fillStyle = `rgba(255,255,255,${0.04 + 0.03 * Math.sin(tv * 30)})`; for (let y = -H / 2; y < H / 2; y += 0.012) c.fillRect(-W / 2, y, W, 0.004);
}

// ---------- a plain local newspaper (made-up masthead), the headline, a drawing of the shop front ----------
export function drawPaper26(c) {
  c.fillStyle = '#f2eee2'; c.fillRect(-0.21, -0.28, 0.42, 0.56);
  txt(c, 'THE VALLEY NEWS', 0, 0.245, 0.034, '#1a1720', '900 100px serif');
  c.fillStyle = '#1a1720'; c.fillRect(-0.19, 0.222, 0.38, 0.003); c.fillRect(-0.19, 0.212, 0.38, 0.0015);
  txt(c, 'THE LUCKIEST', 0, 0.175, 0.05, '#1a1720'); txt(c, 'WOMAN ON EARTH?', 0, 0.12, 0.042, '#1a1720');
  // the picture: a little shop front on a sunny street (no faces)
  c.fillStyle = '#a8c8e0'; c.fillRect(-0.19, -0.07, 0.24, 0.16); c.fillStyle = '#c8a070'; c.fillRect(-0.18, -0.07, 0.22, 0.1); c.fillStyle = '#e8dcc0'; c.fillRect(-0.18, 0.02, 0.22, 0.02);
  c.fillStyle = '#5a7a9a'; c.fillRect(-0.16, -0.05, 0.07, 0.05); c.fillRect(-0.05, -0.05, 0.07, 0.05); c.fillStyle = '#6a4a30'; c.fillRect(-0.085, -0.07, 0.03, 0.07);
  c.fillStyle = '#7a7e84'; for (let i = 0; i < 18; i++) c.fillRect(0.07, 0.08 - i * 0.0085, 0.12 * (i % 5 === 4 ? 0.6 : 1), 0.003);
  for (let col2 = 0; col2 < 3; col2++) for (let i = 0; i < 20; i++) c.fillRect(-0.19 + col2 * 0.13, -0.095 - i * 0.0085, 0.115 * ((i + col2) % 6 === 5 ? 0.55 : 1), 0.003);
}
export function makePaper26() {
  const g = new THREE.Group();
  const p = part(-0.21, -0.28, 0.21, 0.28, 2400, (c) => drawPaper26(c), { fog: 0.15 }); g.add(p);
  put(g, tmesh(G.box(0.42, 0.56, 0.004), '#e8e4d6', { outline: 0.2 }), 0, 0, -0.003);
  return g;
}

// ===================== 1. Bishop, Texas: main street, the little shop, the town and the fields =====================
export const TOWN = { SHOP: V(0, 0, 0), SHOP_DOOR: V(1.3, 0, 0.1), WALK_Z: 1.1, FENCE_Z: 15.2, GIRL: V(-4, 0, 14.6) };
export function makeTown26() {
  const g = new THREE.Group(), R = rng(2601);
  // ground: dusty verge, the road, sidewalks, the fields beyond the fence (cotton rows)
  const ground = part(-80, -80, 80, 80, 6, (c) => { c.fillStyle = '#d8c49a'; c.fillRect(-80, -80, 160, 160); const r = rng(7); for (let i = 0; i < 900; i++) { c.fillStyle = ['rgba(170,150,100,0.35)', 'rgba(140,150,90,0.3)', 'rgba(220,200,160,0.4)'][i % 3]; c.beginPath(); c.ellipse(-80 + r() * 160, -80 + r() * 160, 0.6 + r() * 2, 0.3 + r(), r() * 3, 0, 7); c.fill(); } }, { fog: 0.6 });
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; g.add(ground);
  put(g, tmesh(G.box(120, 0.02, 8), '#5a585a', { outline: 0, fog: 0.6 }), 0, 0.0, 6);
  for (let x = -58; x < 60; x += 4) put(g, tmesh(G.box(2.0, 0.025, 0.14), '#e8c840', { outline: 0 }), x, 0.012, 6);
  put(g, tmesh(G.box(120, 0.16, 2.0), '#c8c0b0', { outline: 0.4, fog: 0.6 }), 0, 0.08, 1.0);
  put(g, tmesh(G.box(120, 0.16, 1.6), '#c8c0b0', { outline: 0.4, fog: 0.6 }), 0, 0.08, 10.8);
  // cotton fields south of the road: brown rows dotted white, a wire fence with wooden posts
  const rows = [], rc = []; for (let i = 0; i < 40; i++) rows.push(M4(0, 0.12, 17 + i * 1.3, 140, 0.24, 0.5)); g.add(tinst(G.box(1, 1, 1), '#7a6a4a', rows, null, { outline: 0, fog: 0.7 }));
  const bolls = []; for (let i = 0; i < 1400; i++) bolls.push(M4(-70 + R() * 140, 0.3 + R() * 0.12, 17 + Math.floor(R() * 40) * 1.3 + (R() - 0.5) * 0.3, 0.14, 0.12, 0.14)); g.add(tinst(G.sphere(1, 6, 5), '#f6f4ee', bolls, null, { outline: 0, fog: 0.7 }));
  const posts = []; for (let x = -60; x < 60; x += 2.5) posts.push(M4(x, 0.6, TOWN.FENCE_Z, 0.1, 1.2, 0.1)); g.add(tinst(G.box(1, 1, 1), '#7a5a3a', posts, null, { outline: 0.4, fog: 0.6 }));
  for (const y of [0.45, 0.8, 1.1]) for (const s2 of [-1, 1]) put(g, tmesh(G.box(58, 0.012, 0.012), '#5a5a5e', { outline: 0 }), TOWN.GIRL.x + s2 * 30.5, y, TOWN.FENCE_Z);
  put(g, tmesh(G.box(3.0, 0.1, 0.12), '#8a6a44', { outline: 0.4 }), TOWN.GIRL.x, 0.8, TOWN.FENCE_Z + 0.02); put(g, tmesh(G.box(3.0, 0.1, 0.12), '#8a6a44', { outline: 0.4 }), TOWN.GIRL.x, 0.4, TOWN.FENCE_Z + 0.02);
  // the storefronts on the north side (front face at z 0): one-storey brick and stucco with tall false fronts
  const fronts = [[-26, 6, 4.2, '#b8805a'], [-19.5, 6.5, 5.0, '#d8c8a0'], [-13, 6, 4.4, '#9a6a4a'], [-7, 5.5, 4.0, '#e0d4b8'], [7, 6, 4.6, '#c89a6a'], [13.5, 6.5, 4.0, '#a8b8b0'], [20, 6, 5.2, '#b86a4a'], [26.5, 6.5, 4.2, '#d8c8a0']];
  const sign = ['HARDWARE', 'CAFE', 'FEED & SEED', 'BARBER', 'DRUGS', 'BANK', 'AUTO PARTS', 'BOOTS'];
  fronts.forEach(([x, w, h, c0], i) => {
    put(g, tmesh(G.box(w - 0.1, h, 7), c0, O), x, h / 2, -3.5);
    put(g, tmesh(G.box(w - 0.1, 0.25, 0.3), '#6a5a4a', O), x, h + 0.1, -0.05);
    plane(g, w - 0.6, h - 1.0, 40, (cx) => { const W = w - 0.6, Hh = h - 1.0; cx.fillStyle = c0; cx.fillRect(-W / 2, -Hh / 2, W, Hh); cx.fillStyle = '#5a7a9a'; cx.fillRect(-W / 2 + 0.3, -Hh / 2 + 0.6, W * 0.38, 1.6); cx.fillRect(W / 2 - 0.3 - W * 0.38, -Hh / 2 + 0.6, W * 0.38, 1.6); cx.fillStyle = 'rgba(255,255,255,0.25)'; cx.fillRect(-W / 2 + 0.4, -Hh / 2 + 1.6, W * 0.15, 0.5); cx.fillStyle = '#5a3a28'; cx.fillRect(-0.45, -Hh / 2, 0.9, 2.2); cx.fillStyle = '#f2ead6'; cx.fillRect(-W / 2 + 0.3, Hh / 2 - 0.75, W - 0.6, 0.55); txt(cx, sign[i], 0, Hh / 2 - 0.47, 0.36, '#3a2a22'); }, x, (h - 1.0) / 2 + 0.05, 0.02, 0, { fog: 0.5 });
    const aw = part(-(w - 0.8) / 2, -0.4, (w - 0.8) / 2, 0.4, 30, (cx) => { for (let s = 0; s < 14; s++) { cx.fillStyle = s % 2 ? ['#2f7a5a', '#b8452f', '#3a5a8a', '#c89a2a'][i % 4] : '#f2eee4'; cx.fillRect(-(w - 0.8) / 2 + s * (w - 0.8) / 14, -0.4, (w - 0.8) / 14, 0.8); } }, { fog: 0.5 });
    aw.position.set(x, 2.7, 0.5); aw.rotation.x = -0.7; g.add(aw);
  });
  // THE little shop at x 0: plain grocery and gas, big windows full of goods, a bench, an ice chest, the gas pumps
  const shop = new THREE.Group(); g.add(shop);
  put(shop, tmesh(G.box(7.6, 4.0, 8), '#e8d4a8', O), 0, 2.0, -4.0);
  put(shop, tmesh(G.box(7.8, 0.3, 0.4), '#b8452f', O), 0, 4.1, -0.0);
  plane(shop, 7.0, 0.85, 90, (c) => { c.fillStyle = '#b8452f'; c.fillRect(-3.5, -0.42, 7, 0.85); txt(c, 'GROCERY  &  GAS', 0, 0, 0.5, '#f6eed8'); }, 0, 3.45, 0.03, 0, { fog: 0.4 });
  plane(shop, 6.8, 2.4, 70, (c) => { c.fillStyle = '#e8d4a8'; c.fillRect(-3.4, -1.2, 6.8, 2.4); c.fillStyle = '#8ab0c8'; c.fillRect(-3.2, -0.65, 3.6, 1.75); c.fillStyle = '#d8452f'; for (let i = 0; i < 7; i++) c.fillRect(-3.0 + i * 0.5, -0.55, 0.36, 0.35 + (i % 3) * 0.15); c.fillStyle = '#e8b830'; for (let i = 0; i < 7; i++) c.fillRect(-3.0 + i * 0.5, 0.05, 0.36, 0.3); c.fillStyle = '#f2eee4'; c.fillRect(-3.0, 0.55, 3.2, 0.4); txt(c, 'COLD DRINKS  •  ICE  •  BAIT', -1.4, 0.75, 0.2, '#2f6a5a'); }, -0.4, 1.25, 0.04, 0, { fog: 0.4 });
  put(shop, tmesh(G.box(1.0, 2.2, 0.08), '#2f5a4a', O), TOWN.SHOP_DOOR.x + 0.5, 1.1, 0.06); put(shop, new THREE.Mesh(G.box(0.7, 1.4, 0.02), glow('#d8ecf0', 0.7)), TOWN.SHOP_DOOR.x + 0.5, 1.35, 0.11);
  put(shop, tmesh(G.box(1.6, 0.06, 0.45), '#8a6a44', O), -2.4, 0.48, 0.6); for (const s of [-0.7, 0.7]) put(shop, tmesh(G.box(0.06, 0.48, 0.4), '#5a4030', { outline: 0.3 }), -2.4 + s, 0.24, 0.6);
  put(shop, tmesh(rbox(1.3, 0.9, 0.7, 0.06), '#f2f0ea', O), 3.0, 0.45, 0.6); plane(shop, 1.0, 0.36, 200, (c) => { c.fillStyle = '#3a8ad8'; c.fillRect(-0.5, -0.18, 1, 0.36); txt(c, 'ICE', 0, 0, 0.26, '#ffffff'); }, 3.0, 0.55, 0.96, 0, { fog: 0.3 });
  for (const x of [-1.5, 1.5]) { const pmp = new THREE.Group(); pmp.position.set(x, 0, 4.0); shop.add(pmp); put(pmp, tmesh(G.box(1.4, 0.2, 0.9), '#c8c0b0', O), 0, 0.1, 0); put(pmp, tmesh(rbox(0.6, 1.5, 0.4, 0.05), '#d8452f', O), 0, 0.95, 0); put(pmp, tmesh(G.box(0.4, 0.3, 0.02), '#f2eee4', { outline: 0.2 }), 0, 1.35, 0.21); put(pmp, tmesh(G.cyl(0.03, 0.03, 0.6, 6), '#2a2a2e', { outline: 0.2 }), 0.33, 0.8, 0.1, 0, 0, 0.3); }
  put(shop, tmesh(G.box(6.5, 0.15, 2.4), '#d8d4cc', O), 0, 4.2, 4.0); for (const x of [-3, 3]) put(shop, tmesh(G.cyl(0.08, 0.08, 4.1, 8), '#d8d4cc', { outline: 0.4 }), x, 2.05, 4.0);
  // behind the street: the water tower (plain), the grain elevator, a church steeple, trees, wires, pump jacks in the fields
  const wt = new THREE.Group(); wt.position.set(16, 0, -30); g.add(wt);
  for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(wt, tmesh(G.cyl(0.18, 0.18, 16, 8), '#a8b0b8', { outline: 0.5, fog: 0.7 }), dx, 8, dz);
  put(wt, tmesh(G.cyl(4.2, 4.2, 4.5, 24), '#c8d8e0', { outline: 1, fog: 0.7 }), 0, 18, 0); put(wt, tmesh(G.cyl(0.3, 4.4, 2.2, 24), '#b8c8d0', { outline: 1, fog: 0.7 }), 0, 21.3, 0);
  const el = new THREE.Group(); el.position.set(-24, 0, -32); g.add(el);
  for (let i = 0; i < 4; i++) put(el, tmesh(G.cyl(2.4, 2.4, 18, 20), '#d8dadc', { outline: 1, fog: 0.7 }), i * 4.9, 9, 0); put(el, tmesh(G.box(4, 24, 4), '#c8cacc', { outline: 1, fog: 0.7 }), -4.5, 12, 0); put(el, tmesh(G.box(5, 3, 5), '#c8cacc', { outline: 1, fog: 0.7 }), -4.5, 25, 0);
  const ch = new THREE.Group(); ch.position.set(-6, 0, -26); g.add(ch); put(ch, tmesh(G.box(6, 5, 10), '#f2eee4', { outline: 0.8, fog: 0.7 }), 0, 2.5, 0); put(ch, tmesh(G.box(2.2, 6, 2.2), '#f2eee4', { outline: 0.8, fog: 0.7 }), 0, 7, 4); put(ch, tmesh(G.cyl(0, 1.6, 5, 4), '#8a8e94', { outline: 0.8, fog: 0.7 }), 0, 12.5, 4, 0, Math.PI / 4, 0);
  const trees = []; for (let i = 0; i < 30; i++) { const x = -60 + R() * 120, z = -12 - R() * 30; trees.push([x, z, 2 + R() * 1.5]); }
  for (let i = 0; i < 10; i++) trees.push([-50 + i * 11 + R() * 4, 13 + R() * 0.8, 1.8 + R()]);
  const tk = [], tl = []; trees.forEach(([x, z, s]) => { tk.push(M4(x, s * 0.7, z, 0.25 * s, s * 1.4, 0.25 * s)); for (let k = 0; k < 4; k++) tl.push(M4(x + Math.cos(k * 1.6) * s * 0.7, s * (1.6 + (k % 2) * 0.3), z + Math.sin(k * 1.6) * s * 0.6, s * 1.1, s * 0.7, s * 1.0)); });
  g.add(tinst(G.cyl(1, 1, 1, 6), '#5a4030', tk, null, { outline: 0.4, fog: 0.7 })); g.add(tinst(G.sphere(1, 8, 6), '#6a8a4a', tl, null, { outline: 0.6, fog: 0.7 }));
  const poles = []; for (let x = -55; x < 60; x += 14) poles.push(M4(x, 4, 11.6, 0.18, 8, 0.18)); g.add(tinst(G.cyl(1, 1, 1, 6), '#6a5040', poles, null, { outline: 0.4, fog: 0.6 }));
  for (const y of [7.4, 7.8]) put(g, tmesh(G.box(120, 0.02, 0.02), '#2a2a2e', { outline: 0 }), 0, y, 11.6);
  const jacks = []; for (const [x, z] of [[24, 40], [-34, 52], [44, 62]]) { const j = new THREE.Group(); j.position.set(x, 0, z); g.add(j); put(j, tmesh(G.box(0.5, 3, 0.5), '#3a3a40', { outline: 0.6, fog: 0.7 }), 0, 1.5, 0); const beam = new THREE.Group(); beam.position.set(0, 3, 0); j.add(beam); put(beam, tmesh(G.box(5, 0.4, 0.4), '#d8a830', { outline: 0.6, fog: 0.7 }), 0, 0, 0); put(beam, tmesh(G.box(0.8, 1.4, 0.5), '#3a3a40', { outline: 0.6, fog: 0.7 }), 2.6, -0.4, 0); jacks.push(beam); }
  // pickups and a car parked on the street, people on the sidewalk (extras)
  const truck = (x, z, ry, body) => { const t = new THREE.Group(); t.position.set(x, 0, z); t.rotation.y = ry; g.add(t); put(t, tmesh(rbox(4.8, 0.8, 1.9, 0.2), body, { outline: 0.8, fog: 0.5 }), 0, 0.75, 0); put(t, tmesh(rbox(1.9, 0.75, 1.8, 0.2), body, { outline: 0.8, fog: 0.5 }), 0.6, 1.5, 0); put(t, tmesh(G.box(1.8, 0.5, 1.82), '#3a4a58', { outline: 0 }), 0.6, 1.55, 0); for (const [wx, wz] of [[-1.5, 0.9], [1.5, 0.9], [-1.5, -0.9], [1.5, -0.9]]) put(t, tmesh(G.cyl(0.4, 0.4, 0.26, 14), '#1d1d20', { outline: 0.4 }), wx, 0.4, wz, Math.PI / 2); return t; };
  truck(-9, 3.1, 0, '#c8c4bc'); truck(9.5, 3.1, Math.PI, '#7a2a2a'); truck(-18, 3.1, 0, '#3a5a7a'); truck(22, 8.8, Math.PI, '#d8c8a0'); truck(-30, 8.8, 0, '#4a6a4a');
  const folk = []; for (let i = 0; i < 9; i++) { const e = makeExtra(2610 + i, { coat: ['#5a6a7a', '#8a3a34', '#3a4a3a', '#c8a050', '#2a2e34', '#6a5a7a', '#e8e2d2', '#4a6a8a', '#a86a4a'][i], trousers: ['#2a3a5a', '#4a4a52', '#3a3a40'][i % 3], hair: ['#1a1416', '#4a3020', '#8a6a4a', '#2a2426', '#b8b0a0'][i % 5] }); e.position.set(-24 + i * 5.6 + R() * 2, 0.16, 0.6 + R() * 0.8); if (Math.abs(e.position.x) < 4.5) e.position.x += 8; e.rotation.y = R() < 0.5 ? Math.PI / 2 : -Math.PI / 2; g.add(e); folk.push(e); }
  // the press on main street (2010): a plain TV van with a dish, reporters with cameras on tripods
  const press = new THREE.Group(); press.visible = false; g.add(press);
  const van = new THREE.Group(); van.position.set(-5.5, 0, 7.6); press.add(van); put(van, tmesh(rbox(5.0, 2.2, 2.1, 0.2), '#f2f0ea', { outline: 0.8, fog: 0.5 }), 0, 1.4, 0); put(van, tmesh(G.box(5.02, 0.3, 2.12), '#3a6ab8', { outline: 0 }), 0, 1.0, 0); put(van, tmesh(G.box(1.2, 0.9, 2.12), '#3a4a58', { outline: 0 }), 2.0, 1.9, 0);
  for (const [wx, wz] of [[-1.6, 1], [1.6, 1], [-1.6, -1], [1.6, -1]]) put(van, tmesh(G.cyl(0.42, 0.42, 0.26, 14), '#1d1d20', { outline: 0.4 }), wx, 0.42, wz, Math.PI / 2);
  put(van, tmesh(G.cyl(0.06, 0.06, 3, 8), '#c8ccd0', { outline: 0.3 }), -1.5, 4.0, 0); put(van, tmesh(new THREE.SphereGeometry(0.6, 14, 8, 0, 7, 0, 1.2), '#e8e4dc', { outline: 0.4 }), -1.5, 5.5, 0, -1.2, 0, 0);
  const cams = []; for (let i = 0; i < 5; i++) { const e = makeExtra(2630 + i, { coat: ['#2a2e34', '#5a6a7a', '#8a5a3a', '#3a4a6a', '#6a3a3a'][i], trousers: '#2a2e34', hair: ['#1a1416', '#6a4a30', '#2a2426'][i % 3] }); e.position.set(-3.2 + i * 1.3, 0.16, 2.6 + (i % 2) * 0.5); e.rotation.y = Math.PI + (i - 2) * 0.12; press.add(e);
    const cam = new THREE.Group(); cam.position.set(e.position.x + 0.25, 0, e.position.z - 0.55); press.add(cam); for (let k = 0; k < 3; k++) put(cam, tmesh(G.cyl(0.015, 0.015, 1.5, 6), '#2a2a2e', { outline: 0.2 }), Math.cos(k * 2.1) * 0.18, 0.72, Math.sin(k * 2.1) * 0.18, Math.sin(k * 2.1) * 0.25, 0, -Math.cos(k * 2.1) * 0.25); put(cam, tmesh(rbox(0.22, 0.26, 0.48, 0.04), '#2a2a2e', { outline: 0.5 }), 0, 1.55, 0); put(cam, tmesh(G.cyl(0.08, 0.08, 0.2, 12), '#1a1a1e', { outline: 0.3 }), 0, 1.55, -0.32, Math.PI / 2, 0, 0); cams.push(cam); }
  g.userData = { jacks, folk, press, pump: (tv) => jacks.forEach((b, i) => { b.rotation.z = 0.25 * Math.sin(tv * 1.6 + i * 2); }) };
  return g;
}

// ===================== 2. inside the little shop: counter, glass case of cards, card rolls on the back wall =====================
export const SH = { CLERK: V(0.15, 0, -1.7), BUYER: V(0.05, 0, -0.3), COUNTER_Y: 1.0, COUNTER_Z: -1.0, CARD: V(0.05, 1.003, -0.78), CASE: V(-0.95, 1.0, -1.0), ROLLS: V(0.1, 1.55, -2.72), DOOR: V(1.8, 0, 2.9) };
export function makeStore26() {
  const g = new THREE.Group(), R = rng(2602);
  const floor = part(-4, -3.2, 4, 3.2, 60, (c) => { c.fillStyle = '#b88a5a'; c.fillRect(-4, -3.2, 8, 6.4); c.fillStyle = 'rgba(70,40,20,0.22)'; for (let x = -4; x < 4; x += 0.18) c.fillRect(x, -3.2, 0.012, 6.4); const r = rng(4); for (let i = 0; i < 80; i++) c.fillRect(-4 + r() * 8, -3.2 + r() * 6.4, 0.12, 0.008); }, { fog: 0.3 });
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wallC = (W) => (c) => { c.fillStyle = '#f0e2c0'; c.fillRect(-W / 2, -1.45, W, 2.9); c.fillStyle = '#7a5232'; c.fillRect(-W / 2, -1.45, W, 1.0); c.fillStyle = 'rgba(40,20,10,0.25)'; for (let x = -W / 2; x < W / 2; x += 0.22) c.fillRect(x, -1.45, 0.012, 1.0); c.fillStyle = '#5a3a22'; c.fillRect(-W / 2, -0.47, W, 0.04); };
  plane(g, 8, 2.9, 50, wallC(8), 0, 1.45, -3.0); plane(g, 6.4, 2.9, 50, wallC(6.4), -3.9, 1.45, 0, Math.PI / 2); plane(g, 6.4, 2.9, 50, wallC(6.4), 3.9, 1.45, 0, -Math.PI / 2);
  put(g, tmesh(G.box(8, 0.05, 6.4), '#ece2cc', { outline: 0, fog: 0.3 }), 0, 2.9, 0);
  for (let i = 0; i < 3; i++) { put(g, tmesh(G.box(1.4, 0.04, 0.3), '#f8f4e8', { outline: 0.3 }), -2 + i * 2, 2.85, 0.4); put(g, new THREE.Mesh(G.box(1.3, 0.02, 0.22), glow('#fff6dc')), -2 + i * 2, 2.82, 0.4); }
  const fan = new THREE.Group(); fan.position.set(0.5, 2.6, 1.2); g.add(fan); put(fan, tmesh(G.cyl(0.02, 0.02, 0.3, 6), '#5a3a22', { outline: 0.2 }), 0, 0.15, 0); put(fan, tmesh(G.cyl(0.1, 0.1, 0.1, 12), '#5a3a22', { outline: 0.3 }), 0, 0, 0); const blades = new THREE.Group(); fan.add(blades); for (let k = 0; k < 4; k++) put(blades, tmesh(G.box(0.7, 0.015, 0.14), '#8a6a44', { outline: 0.2 }), Math.cos(k * Math.PI / 2) * 0.4, -0.03, Math.sin(k * Math.PI / 2) * 0.4, 0, -k * Math.PI / 2, 0);
  // back wall: shelves of goods on the left and right, and in the middle the card rolls: a row of clear slots with strips of cards
  const goods = [], gc = []; for (let sh = 0; sh < 5; sh++) for (let i = 0; i < 28; i++) { const x = -3.6 + i * 0.26; if (Math.abs(x - SH.ROLLS.x) < 1.1 && sh >= 2) continue; const w = 0.12 + R() * 0.08, h = 0.14 + R() * 0.12; goods.push(M4(x, 0.32 + sh * 0.44 + h / 2, -2.8, w, h, 0.14)); gc.push(col(['#d8452f', '#e8b830', '#3a6a8a', '#f2eee4', '#4a8a5a', '#c87a4a', '#8a3a6a'][(i * 3 + sh) % 7])); }
  g.add(tinst(G.box(1, 1, 1), '#ffffff', goods, gc, { outline: 0.3, fog: 0.3 }));
  for (let sh = 0; sh < 6; sh++) put(g, tmesh(G.box(7.4, 0.03, 0.34), '#8a6a4a', { outline: 0.3 }), 0, 0.3 + sh * 0.44, -2.8);
  const rolls = new THREE.Group(); rolls.position.copy(SH.ROLLS); g.add(rolls);
  put(rolls, tmesh(G.box(2.0, 0.9, 0.22), '#3a3e44', O), 0, 0, -0.04);
  for (let i = 0; i < 10; i++) { const x = -0.88 + i * 0.196, st = i % 3; put(rolls, tmesh(G.box(0.17, 0.82, 0.03), '#d8e8f0', { outline: 0.2 }), x, 0, 0.08); const strip = part(-0.075, -0.36, 0.075, 0.36, 700, (c) => { const [a, b, bg] = CARD_C[st]; for (let k = 0; k < 4; k++) { const y = 0.27 - k * 0.18; c.fillStyle = bg; c.fillRect(-0.07, y - 0.085, 0.14, 0.17); c.fillStyle = a; c.fillRect(-0.07, y + 0.03, 0.14, 0.055); star(c, 0, y + 0.057, 0.02, b); c.fillStyle = '#b8bcc4'; c.fillRect(-0.05, y - 0.07, 0.1, 0.08); } }, { fog: 0.2 }); strip.position.set(x, 0, 0.1); rolls.add(strip); }
  // the counter: wood top, front panel, register, the glass case with cards fanned inside, a coffee pot, candy, a coin dish
  const ctr = new THREE.Group(); g.add(ctr);
  put(ctr, tmesh(G.box(3.6, 0.96, 0.7), '#9a6a40', O), 0, 0.48, SH.COUNTER_Z - 0.05);
  put(ctr, tmesh(G.box(3.7, 0.05, 0.8), '#e8dcc0', O), 0, SH.COUNTER_Y - 0.025, SH.COUNTER_Z - 0.05);
  for (let i = 0; i < 9; i++) put(ctr, tmesh(G.box(0.02, 0.8, 0.02), '#6a4428', { outline: 0 }), -1.6 + i * 0.4, 0.48, SH.COUNTER_Z + 0.31);
  put(ctr, tmesh(rbox(0.46, 0.26, 0.38, 0.03), '#3a3e44', O), 1.05, 1.13, -1.15); put(ctr, tmesh(G.box(0.32, 0.16, 0.02), '#7ab088', { outline: 0.2 }), 1.05, 1.35, -1.27, -0.4);
  const cs = new THREE.Group(); cs.position.copy(SH.CASE); ctr.add(cs);
  put(cs, tmesh(G.box(0.95, 0.05, 0.55), '#6a4428', O), 0, 0.025, 0); put(cs, new THREE.Mesh(G.box(0.93, 0.28, 0.53), glow('#dff2f8', 0.22)), 0, 0.19, 0); put(cs, tmesh(G.box(0.95, 0.02, 0.55), '#c8d8e0', { outline: 0.5 }), 0, 0.34, 0);
  for (let i = 0; i < 10; i++) { const cd = part(-0.05, -0.075, 0.05, 0.075, 1800, (c) => drawCard26(c, 0, i % 3), { fog: 0.2 }); cd.rotation.x = -Math.PI / 2 + 0.25; cd.position.set(-0.38 + (i % 5) * 0.19, 0.08, -0.12 + Math.floor(i / 5) * 0.22); cs.add(cd); }
  put(ctr, tmesh(G.cyl(0.08, 0.07, 0.2, 14), '#2a2a2e', { outline: 0.4 }), 1.55, 1.1, -1.2); put(ctr, tmesh(G.box(0.28, 0.06, 0.2), '#3a3a40', { outline: 0.3 }), 1.55, 1.03, -1.2);
  const jars = []; for (let i = 0; i < 4; i++) jars.push(M4(1.75 - i * 0.16, 1.1, -0.85, 0.06, 0.1, 0.06)); ctr.add(tinst(G.cyl(1, 1, 1, 12), '#f0d8e8', jars, null, { outline: 0.3, fog: 0.3 }));
  put(ctr, tmesh(G.cyl(0.07, 0.05, 0.025, 14), '#c8a070', { outline: 0.3 }), 0.62, 1.012, -1.05);
  // a drinks fridge on the right wall, a magazine and newspaper rack by the door, a window onto the street (painted)
  const fr = new THREE.Group(); fr.position.set(3.55, 0, -0.6); fr.rotation.y = -Math.PI / 2; g.add(fr);
  put(fr, tmesh(G.box(2.0, 2.2, 0.7), '#d8dce0', O), 0, 1.1, 0); for (const x of [-0.5, 0.5]) put(fr, new THREE.Mesh(G.box(0.9, 1.9, 0.02), glow('#bfe8f0', 0.55)), x, 1.15, 0.36);
  const cans = [], cc = []; for (let i = 0; i < 60; i++) { cans.push(M4(-0.85 + (i % 12) * 0.15, 0.4 + Math.floor(i / 12) * 0.36, 0.2, 0.05, 0.12, 0.05)); cc.push(col(['#d8452f', '#3a6a8a', '#e8b830', '#4a8a5a'][i % 4])); }
  fr.add(tinst(G.cyl(1, 1, 1, 10), '#ffffff', cans, cc, { outline: 0.2, fog: 0.3 }));
  const rack = new THREE.Group(); rack.position.set(-2.9, 0, 2.2); rack.rotation.y = 0.5; g.add(rack); put(rack, tmesh(G.box(0.9, 1.1, 0.35), '#6a4630', O), 0, 0.55, 0); for (let i = 0; i < 6; i++) put(rack, tmesh(G.box(0.24, 0.3, 0.01), ['#e8e4d6', '#d8452f', '#3a6a8a', '#e8b830'][i % 4], { outline: 0.1 }), -0.3 + (i % 3) * 0.3, 0.75 + Math.floor(i / 3) * 0.32, 0.19, -0.15);
  plane(g, 5.6, 2.1, 80, (c) => { c.fillStyle = '#b8d8ec'; c.fillRect(-2.8, -1.05, 5.6, 2.1); c.fillStyle = '#5a585a'; c.fillRect(-2.8, -1.05, 5.6, 0.45); c.fillStyle = '#d8c8a0'; c.fillRect(-2.8, -0.6, 5.6, 0.18); c.fillStyle = '#c8a070'; c.fillRect(-2.6, -0.42, 1.6, 0.9); c.fillStyle = '#9a6a4a'; c.fillRect(-0.6, -0.42, 1.8, 1.1); c.fillStyle = '#e0d4b8'; c.fillRect(1.5, -0.42, 1.3, 0.8); c.fillStyle = '#7a2a2a'; c.fillRect(-1.0, -0.95, 1.6, 0.4); c.fillStyle = '#3a4a58'; c.fillRect(-0.6, -0.7, 0.7, 0.15); c.fillStyle = '#c8d8e0'; c.fillRect(1.8, 0.4, 0.5, 0.6); }, -0.6, 1.3, 3.05, Math.PI, { fog: 0.1 });
  for (const x of [-3.4, -0.6, 2.2]) put(g, tmesh(G.box(0.1, 2.4, 0.12), '#2f5a4a', O), x, 1.2, 3.1);
  put(g, tmesh(G.box(7.8, 0.7, 0.14), '#2f5a4a', O), 0, 0.35, 3.1); put(g, tmesh(G.box(1.0, 2.3, 0.08), '#2f5a4a', O), SH.DOOR.x, 1.15, 3.1); put(g, new THREE.Mesh(G.box(0.7, 1.4, 0.02), glow('#d8ecf0', 0.7)), SH.DOOR.x, 1.4, 3.05);
  const bell = put(g, tmesh(G.cyl(0.02, 0.06, 0.08, 10), '#e8b830', { outline: 0.3 }), SH.DOOR.x, 2.35, 2.95);
  // another shopper by the fridge (extra)
  const shopper = makeExtra(2640, { coat: '#6a8a5a', trousers: '#2a3a5a', hair: '#4a3020' }); shopper.position.set(2.6, 0, 0.9); shopper.rotation.y = -Math.PI / 2; g.add(shopper);
  g.userData = { fan: (tv) => { blades.rotation.y = tv * 3; }, bell, rolls, shopper };
  return g;
}

// ===================== 3. her quiet house: porch, rocking chair, flowers, the mailbox, the press at the gate =====================
export const HS = { DOOR: V(0, 0.5, 0.0), PORCH_Y: 0.5, CHAIR: V(-1.9, 0.5, 1.0), MAILBOX: V(1.5, 0, 7.35), GATE: V(0, 0, 7.0), BED: V(2.6, 0, 4.2), STEP: V(0, 0, 2.5) };
export function makeHouse26() {
  const g = new THREE.Group(), R = rng(2603);
  const lawn = part(-40, -40, 40, 40, 8, (c) => { c.fillStyle = '#a8b070'; c.fillRect(-40, -40, 80, 80); const r = rng(5); for (let i = 0; i < 700; i++) { c.fillStyle = ['rgba(140,150,80,0.4)', 'rgba(190,180,120,0.35)', 'rgba(110,140,70,0.3)'][i % 3]; c.beginPath(); c.ellipse(-40 + r() * 80, -40 + r() * 80, 0.3 + r() * 1.2, 0.15 + r() * 0.5, r() * 3, 0, 7); c.fill(); } c.fillStyle = '#d8c8a8'; c.fillRect(-0.6, -7.2, 1.2, 4.8); }, { fog: 0.4 });
  lawn.rotation.x = -Math.PI / 2; g.add(lawn);
  put(g, tmesh(G.box(120, 0.02, 5), '#5a585a', { outline: 0, fog: 0.6 }), 0, 0.01, 11.5);
  // the house: white clapboard, blue shutters, a green roof, the porch with a rail and the rocking chair
  const hz = -3.2; put(g, tmesh(G.box(8, 3.0, 6), '#f2eee4', O), 0, 1.5 + 0.3, hz);
  plane(g, 7.9, 2.9, 40, (c) => { c.fillStyle = '#f2eee4'; c.fillRect(-3.95, -1.45, 7.9, 2.9); c.fillStyle = 'rgba(120,110,100,0.25)'; for (let y = -1.45; y < 1.45; y += 0.16) c.fillRect(-3.95, y, 7.9, 0.012); for (const x of [-2.6, 2.6]) { c.fillStyle = '#e8e4d8'; c.fillRect(x - 0.62, -0.5, 1.24, 1.3); c.fillStyle = '#7a9ab0'; c.fillRect(x - 0.5, -0.4, 1.0, 1.1); c.fillStyle = '#f2eee4'; c.fillRect(x - 0.02, -0.4, 0.04, 1.1); c.fillRect(x - 0.5, 0.13, 1.0, 0.04); c.fillStyle = '#3a5a8a'; c.fillRect(x - 0.95, -0.45, 0.3, 1.2); c.fillRect(x + 0.65, -0.45, 0.3, 1.2); } c.fillStyle = '#6a3a2a'; c.fillRect(-0.5, -1.45, 1.0, 2.2); c.fillStyle = '#e8b830'; c.beginPath(); c.arc(0.35, -0.4, 0.04, 0, 7); c.fill(); }, 0, 1.75, hz + 3.01, 0, { fog: 0.4 });
  const roof = new THREE.Group(); roof.position.set(0, 3.3, hz); g.add(roof);
  for (const s of [-1, 1]) put(roof, tmesh(G.box(8.8, 0.15, 3.9), '#4a6a5a', O), 0, 0.85, s * 1.55, s * 0.55, 0, 0);
  put(g, tmesh(G.box(1.4, 1.5, 0.8), '#a85a44', O), 2.6, 4.8, hz - 0.5);
  put(g, tmesh(G.box(8.2, HS.PORCH_Y, 2.4), '#c8b8a0', O), 0, HS.PORCH_Y / 2, 1.2);
  put(g, tmesh(G.box(8.4, 0.12, 2.8), '#4a6a5a', O), 0, 3.0, 1.3, -0.12, 0, 0);
  for (const x of [-3.9, -1.3, 1.3, 3.9]) put(g, tmesh(G.box(0.14, 2.5, 0.14), '#f2eee4', { outline: 0.5 }), x, 1.75, 2.3);
  for (const x of [-2.6, 2.6]) { put(g, tmesh(G.box(2.4, 0.07, 0.07), '#f2eee4', { outline: 0.4 }), x, HS.PORCH_Y + 0.85, 2.3); const bal = []; for (let i = 0; i < 12; i++) bal.push(M4(x - 1.1 + i * 0.2, HS.PORCH_Y + 0.42, 2.3, 0.035, 0.8, 0.035)); g.add(tinst(G.box(1, 1, 1), '#f2eee4', bal, null, { outline: 0.2, fog: 0.4 })); }
  for (let i = 0; i < 2; i++) put(g, tmesh(G.box(1.4, 0.2, 0.35), '#c8b8a0', { outline: 0.5 }), 0, 0.1 + i * 0.2, 2.75 - i * 0.3);
  const chair = new THREE.Group(); chair.position.copy(HS.CHAIR); chair.rotation.y = 0.35; g.add(chair);
  for (const s of [-1, 1]) put(chair, tmesh(G.torus(0.45, 0.025, Math.PI * 0.5), '#6a4428', { outline: 0.3 }), s * 0.24, 0.45, 0.0, 0, Math.PI / 2, Math.PI * 0.75);
  put(chair, tmesh(G.box(0.55, 0.05, 0.5), '#8a5a34', { outline: 0.4 }), 0, 0.45, 0); put(chair, tmesh(G.box(0.55, 0.7, 0.05), '#8a5a34', { outline: 0.4 }), 0, 0.8, -0.26, -0.15, 0, 0);
  for (const s of [-1, 1]) { put(chair, tmesh(G.box(0.05, 0.05, 0.5), '#6a4428', { outline: 0.3 }), s * 0.28, 0.66, 0); put(chair, tmesh(G.box(0.04, 0.45, 0.04), '#6a4428', { outline: 0.2 }), s * 0.26, 0.22, 0.18); put(chair, tmesh(G.box(0.04, 0.45, 0.04), '#6a4428', { outline: 0.2 }), s * 0.26, 0.22, -0.2); }
  put(chair, tmesh(G.box(0.5, 0.06, 0.44), '#c84a4a', { outline: 0.3 }), 0, 0.5, 0.02);
  put(g, tmesh(G.cyl(0.25, 0.25, 0.04, 14), '#6a4428', { outline: 0.4 }), -1.2, HS.PORCH_Y + 0.55, 1.1); put(g, tmesh(G.cyl(0.03, 0.03, 0.55, 6), '#6a4428', { outline: 0.2 }), -1.2, HS.PORCH_Y + 0.27, 1.1); put(g, tmesh(G.cyl(0.05, 0.04, 0.1, 12), '#f2eee4', { outline: 0.3 }), -1.15, HS.PORCH_Y + 0.62, 1.1);
  for (const x of [-3.3, 3.3]) { put(g, tmesh(G.cyl(0.18, 0.14, 0.3, 12), '#b85a3a', { outline: 0.4 }), x, HS.PORCH_Y + 0.15, 1.9); for (let k = 0; k < 5; k++) put(g, tmesh(G.sphere(0.12, 8, 6), ['#e8607a', '#f2c84a', '#4a8a4a'][k % 3], { outline: 0.3 }), x + Math.cos(k * 1.3) * 0.12, HS.PORCH_Y + 0.38 + (k % 2) * 0.08, 1.9 + Math.sin(k * 1.3) * 0.12); }
  const porchLight = put(g, new THREE.Mesh(G.sphere(0.09, 10, 8), glow('#fff0c0')), 0.85, 2.45, 0.08);
  const porchHalo = put(g, new THREE.Mesh(G.sphere(1.3, 14, 10), glow('#ffd890', 0.12, true)), 0.85, 2.3, 0.5);
  // flower beds along the path, the picket fence, the gate, the mailbox, a live oak, the neighbours, the fields behind
  const fl = [], fc = []; for (let i = 0; i < 90; i++) { const side = i % 2 ? 1 : -1, z = 3.2 + (i / 2 % 22) * 0.17; fl.push(M4(side * (1.0 + R() * 1.8), 0.18 + R() * 0.12, z, 0.12, 0.12, 0.12)); fc.push(col(['#e8607a', '#f2c84a', '#f2eee4', '#b86ad8', '#e87a3a'][i % 5])); }
  g.add(tinst(G.sphere(1, 8, 6), '#ffffff', fl, fc, { outline: 0.2, fog: 0.4 })); const lv2 = []; for (let i = 0; i < 40; i++) lv2.push(M4((i % 2 ? 1 : -1) * (1.0 + R() * 1.8), 0.1, 3.2 + R() * 3.8, 0.25, 0.12, 0.25)); g.add(tinst(G.sphere(1, 8, 6), '#4a7a4a', lv2, null, { outline: 0.3, fog: 0.4 }));
  const pk = []; for (let x = -12; x <= 12; x += 0.22) if (Math.abs(x) > 0.55) pk.push(M4(x, 0.5, HS.GATE.z, 0.08, 1.0, 0.03)); g.add(tinst(G.box(1, 1, 1), '#f2eee4', pk, null, { outline: 0.3, fog: 0.4 }));
  for (const y of [0.3, 0.75]) for (const s of [-1, 1]) put(g, tmesh(G.box(11.5, 0.06, 0.04), '#f2eee4', { outline: 0.3 }), s * 6.3, y, HS.GATE.z - 0.03);
  const gate = new THREE.Group(); gate.position.set(-0.55, 0, HS.GATE.z); g.add(gate); for (let i = 0; i < 5; i++) put(gate, tmesh(G.box(0.08, 0.95, 0.03), '#f2eee4', { outline: 0.3 }), 0.11 + i * 0.22, 0.48, 0); for (const y of [0.3, 0.75]) put(gate, tmesh(G.box(1.1, 0.06, 0.04), '#f2eee4', { outline: 0.3 }), 0.55, y, -0.03);
  const mb = new THREE.Group(); mb.position.copy(HS.MAILBOX); g.add(mb); put(mb, tmesh(G.box(0.08, 1.05, 0.08), '#6a4428', { outline: 0.3 }), 0, 0.52, 0); put(mb, tmesh(rbox(0.22, 0.22, 0.48, 0.1), '#3a5a8a', { outline: 0.5 }), 0, 1.15, 0); const flag = put(mb, tmesh(G.box(0.02, 0.22, 0.06), '#d8452f', { outline: 0.2 }), 0.12, 1.25, -0.1);
  const lid = new THREE.Group(); lid.position.set(0, 1.15, 0.24); mb.add(lid); put(lid, tmesh(G.box(0.22, 0.22, 0.02), '#2f4a70', { outline: 0.3 }), 0, 0, 0);
  const oak = new THREE.Group(); oak.position.set(5.5, 0, 3.5); g.add(oak); put(oak, tmesh(G.cyl(0.35, 0.5, 3.2, 10), '#5a4030', O), 0, 1.6, 0); for (let k = 0; k < 9; k++) put(oak, tmesh(G.sphere(1.5, 10, 8), '#5a7a3a', O), Math.cos(k * 0.7) * 2.0, 3.6 + (k % 3) * 0.6, Math.sin(k * 0.7) * 1.6, 0, 0, 0, 1.2, 0.8, 1.1);
  const swing = new THREE.Group(); swing.position.set(4.6, 0, 3.8); g.add(swing); for (const s of [-1, 1]) put(swing, tmesh(G.cyl(0.01, 0.01, 2.6, 4), '#c8b898', { outline: 0 }), s * 0.3, 2.0, 0); put(swing, tmesh(G.box(0.7, 0.05, 0.25), '#8a5a34', { outline: 0.3 }), 0, 0.7, 0);
  for (const [x, c0] of [[-16, '#e8dcc0'], [16, '#d8e0e8'], [-30, '#f2e8d0'], [30, '#e8d4c0']]) { put(g, tmesh(G.box(7, 3, 6), c0, { outline: 0.8, fog: 0.6 }), x, 1.5, -3); for (const s of [-1, 1]) put(g, tmesh(G.box(7.6, 0.14, 3.6), '#6a5a4a', { outline: 0.6, fog: 0.6 }), x, 3.7, -3 + s * 1.45, s * 0.55, 0, 0); }
  const tk = [], tl = []; for (let i = 0; i < 26; i++) { const x = -40 + R() * 80, z = -10 - R() * 22, s = 1.8 + R() * 1.4; tk.push(M4(x, s * 0.7, z, 0.25 * s, s * 1.4, 0.25 * s)); for (let k = 0; k < 3; k++) tl.push(M4(x + Math.cos(k * 2) * s * 0.6, s * 1.7, z + Math.sin(k * 2) * s * 0.5, s, s * 0.7, s)); }
  g.add(tinst(G.cyl(1, 1, 1, 6), '#5a4030', tk, null, { outline: 0.4, fog: 0.7 })); g.add(tinst(G.sphere(1, 8, 6), '#6a8a4a', tl, null, { outline: 0.6, fog: 0.7 }));
  const rows = []; for (let i = 0; i < 24; i++) rows.push(M4(0, 0.1, 16 + i * 1.4, 120, 0.2, 0.5)); g.add(tinst(G.box(1, 1, 1), '#8a7a50', rows, null, { outline: 0, fog: 0.7 }));
  const bolls = []; for (let i = 0; i < 700; i++) bolls.push(M4(-60 + R() * 120, 0.26, 16 + Math.floor(R() * 24) * 1.4, 0.13, 0.11, 0.13)); g.add(tinst(G.sphere(1, 6, 5), '#f6f4ee', bolls, null, { outline: 0, fog: 0.7 }));
  // the press at the gate (hidden unless press(true)): reporters with cameras on tripods and microphones, a plain van
  const press = new THREE.Group(); press.visible = false; g.add(press);
  const van = new THREE.Group(); van.position.set(-6.5, 0, 11.0); press.add(van); put(van, tmesh(rbox(5.0, 2.2, 2.1, 0.2), '#f2f0ea', { outline: 0.8, fog: 0.5 }), 0, 1.4, 0); put(van, tmesh(G.box(5.02, 0.3, 2.12), '#d8452f', { outline: 0 }), 0, 1.0, 0); put(van, tmesh(G.box(1.2, 0.9, 2.12), '#3a4a58', { outline: 0 }), 2.0, 1.9, 0);
  for (const [wx, wz] of [[-1.6, 1], [1.6, 1], [-1.6, -1], [1.6, -1]]) put(van, tmesh(G.cyl(0.42, 0.42, 0.26, 14), '#1d1d20', { outline: 0.4 }), wx, 0.42, wz, Math.PI / 2);
  put(van, tmesh(G.cyl(0.06, 0.06, 3, 8), '#c8ccd0', { outline: 0.3 }), -1.5, 4.0, 0); put(van, tmesh(new THREE.SphereGeometry(0.6, 14, 8, 0, 7, 0, 1.2), '#e8e4dc', { outline: 0.4 }), -1.5, 5.5, 0, -1.0, 0, 0);
  const reps = []; for (let i = 0; i < 6; i++) { const e = makeExtra(2650 + i, { coat: ['#2a2e34', '#5a6a7a', '#8a5a3a', '#3a4a6a', '#6a3a3a', '#c8a050'][i], trousers: '#2a2e34', hair: ['#1a1416', '#6a4a30', '#2a2426', '#b8a080'][i % 4] }); e.position.set(-3.4 + i * 1.25 + (i > 2 ? 1.5 : 0), 0, 8.1 + (i % 2) * 0.6); e.rotation.y = Math.PI + (i - 2.5) * 0.1; press.add(e); reps.push(e);
    if (i % 2 === 0) { const cam = new THREE.Group(); cam.position.set(e.position.x + 0.3, 0, e.position.z - 0.5); press.add(cam); for (let k = 0; k < 3; k++) put(cam, tmesh(G.cyl(0.015, 0.015, 1.5, 6), '#2a2a2e', { outline: 0.2 }), Math.cos(k * 2.1) * 0.18, 0.72, Math.sin(k * 2.1) * 0.18, Math.sin(k * 2.1) * 0.25, 0, -Math.cos(k * 2.1) * 0.25); put(cam, tmesh(rbox(0.22, 0.26, 0.48, 0.04), '#2a2a2e', { outline: 0.5 }), 0, 1.55, 0); put(cam, tmesh(G.cyl(0.08, 0.08, 0.2, 12), '#1a1a1e', { outline: 0.3 }), 0, 1.55, -0.32, Math.PI / 2, 0, 0); } }
  g.userData = { press, porchLight, porchHalo, lid, flag, swing, chair, setPress: (on) => { press.visible = on; }, light: (on) => { porchLight.visible = on; porchHalo.visible = on; } };
  return g;
}
