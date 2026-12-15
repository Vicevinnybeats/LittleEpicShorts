// Day 17 (~71 s): "He won twenty-four million dollars... and forgot about it for a whole year." Jimmie Smith, a retired
// security guard from East Orange, New Jersey, played the same numbers for more than twenty years. In May 2016 he bought a
// ticket in New York, slipped it into his shirt pocket and forgot it; the shirt went into the closet. Almost a year later
// a TV news report said the $24 million winning ticket from last May was still unclaimed and time was almost up. He went
// to the closet, found a little stack of unchecked tickets in the old shirt's pocket, and every number matched; two days
// before the deadline he claimed the jackpot. The twist: he only checked because of one news report.
// Owner rules: stylised likeness, hands touch, no lottery brand or logo anywhere (plain made-up terminal, slips, office),
// no flags, no faces in the sky, no big centre counters, dense sets, the winner is the hero. Sets: sets_ep17.js.
// Frame: luck_base.js (same look as ep14.js). Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_base.js';
import { makeHome17, makeShop17, makeStreet17, makeNJ, makeClaims, makeTicket, makeShirt, drawNews, drawSlip, drawClock, drawCheck, HM, SHOP, OF, OLD_SHIRT } from './sets_ep17.js';
import { tmesh, G } from './toon.js';
import { part } from './layer.js';

export const DURATION = 71.4;
const SKY_DAY = ['#eaf2f6', '#a0cce8', '#3f80bc'];
const DAY = { key: [0.5, 0.75, 0.4], keyC: [1, 0.97, 0.9], shade: [0.58, 0.64, 0.78], rim: [1, 0.92, 0.8], fog: '#d6e2ea', dens: 0.006, tint: [1, 1, 1], sky: SKY_DAY, sun: [0.5, 0.5, -0.7] };
const LIGHTS = {
  evening: { key: [0.6, 0.7, 0.5], keyC: [1, 0.86, 0.66], shade: [0.46, 0.4, 0.48], rim: [1, 0.82, 0.62], fog: '#3a2e2a', dens: 0.018, tint: [1, 1, 1], clear: '#3a2e2a' },
  tv: { key: [0.3, 0.5, -0.8], keyC: [0.72, 0.86, 1.0], shade: [0.24, 0.26, 0.38], rim: [0.6, 0.8, 1], fog: '#161c2c', dens: 0.025, tint: [1, 1, 1], clear: '#161c2c' },
  closet: { key: [0.9, 0.6, 0.25], keyC: [1, 0.9, 0.7], shade: [0.3, 0.25, 0.3], rim: [1, 0.85, 0.6], fog: '#221a1c', dens: 0.03, tint: [1, 1, 1], clear: '#221a1c' },
  closetDim: { key: [0.9, 0.5, 0.2], keyC: [0.55, 0.52, 0.6], shade: [0.16, 0.15, 0.22], rim: [0.6, 0.6, 0.8], fog: '#0e0c12', dens: 0.05, tint: [1, 1, 1], clear: '#0e0c12' },
  memory: { key: [0.3, 0.5, -0.8], keyC: [1, 0.88, 0.7], shade: [0.42, 0.36, 0.42], rim: [1, 0.8, 0.6], fog: '#3a2c28', dens: 0.02, tint: [1.06, 0.98, 0.88], clear: '#3a2c28' },
  shop: { key: [0.3, 0.9, 0.4], keyC: [1, 0.98, 0.92], shade: [0.6, 0.62, 0.66], rim: [1, 0.95, 0.85], fog: '#d8d4c8', dens: 0.01, tint: [1, 1, 1], clear: '#d8d4c8' },
  street: DAY,
  summer: { ...DAY, dens: 0.004 },
  autumn: { ...DAY, keyC: [1, 0.88, 0.7], shade: [0.56, 0.5, 0.6], rim: [1, 0.8, 0.6], fog: '#e8d0b0', dens: 0.006, sky: ['#f4dcc0', '#d8b8a0', '#7a8ab0'], sun: [-0.6, 0.3, -0.6] },
  winter: { ...DAY, keyC: [0.92, 0.95, 1], shade: [0.6, 0.66, 0.8], rim: [0.9, 0.95, 1], fog: '#dfe6ee', dens: 0.012, sky: ['#e8eef2', '#c0ccd8', '#8a9ab0'], sun: [0.3, 0.3, -0.8] },
  spring: { ...DAY, keyC: [1, 0.98, 0.92], fog: '#e2ecee', sky: ['#f2f6f2', '#b0d8ec', '#5a96cc'] },
  office: { key: [0.3, 0.9, 0.4], keyC: [1, 1, 0.97], shade: [0.62, 0.66, 0.72], rim: [0.9, 0.95, 1], fog: '#dfe6e8', dens: 0.012, tint: [1, 1, 1], clear: '#dfe6e8' },
  officeNight: { key: [0.3, 0.9, 0.4], keyC: [0.55, 0.62, 0.82], shade: [0.16, 0.19, 0.3], rim: [0.5, 0.6, 0.9], fog: '#10141e', dens: 0.035, tint: [1, 1, 1], clear: '#10141e' },
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { scene, camera, K, O, place, face, fwdOf, rightOf, front, rel, walkTo, stand, seatAt } = ctx;
  const shot = ctx.shot;

  // ---------- sets ----------
  const home = makeHome17(), shop = makeShop17(), street = makeStreet17(), nj = makeNJ(), claims = makeClaims();
  const SETS = { home, shop, street, nj, claims };
  Object.values(SETS).forEach((g) => scene.add(g));
  const HU = home.userData, SU = shop.userData, NU = nj.userData, CU = claims.userData;
  const PENCIL0 = SU.pencil.position.clone(), PENROT0 = SU.pencil.rotation.clone();

  // ---------- props: the winning ticket, the little stack from the pocket, the old shirt held up, a newspaper ----------
  const tk = makeTicket(); scene.add(tk);
  const pile = new THREE.Group(); scene.add(pile);
  const pileTop = makeTicket(); pile.add(pileTop);
  for (let i = 0; i < 4; i++) { const b = tmesh(G.box(0.1, 0.15, 0.002), ['#ece6d6', '#f2ecd8', '#e6dcc4', '#f6f2e6'][i], { outline: 0.15 }); b.position.set((i - 1.5) * 0.008, -0.004 * i, -0.003 * (i + 1)); b.rotation.z = (i - 1.5) * 0.08; pile.add(b); }
  const held = makeShirt(OLD_SHIRT, { tickets: false }); scene.add(held);
  const paper = part(-0.22, -0.16, 0.22, 0.16, 500, (c) => { c.fillStyle = '#ece6d6'; c.fillRect(-0.22, -0.16, 0.44, 0.32); c.fillStyle = '#3a3430'; c.fillRect(-0.2, 0.1, 0.4, 0.035); for (let i = 0; i < 18; i++) c.fillRect(-0.2 + (i % 3) * 0.135, 0.07 - Math.floor(i / 3) * 0.035, 0.12, 0.012); c.fillStyle = '#8a8478'; c.fillRect(0.07, -0.13, 0.13, 0.1); }, { fog: 0.3 });
  const news = new THREE.Group(); news.add(paper); scene.add(news);
  const PROPS = [tk, pile, held, news];

  // ---------- people (stylised: an older Black man with grey hair, a moustache and glasses; plain clothes) ----------
  const SK = '#7a4a30', SKD = '#603a26', GREY = '#a8a296';
  const base = { hair: GREY, moustache: true, glasses: true, skin: SK, skinD: SKD, age: 0.7, trousers: '#4a4a52', shoes: '#2a1f1c', jacket: null, tie: null };
  const jim = ctx.person('jim', 'old', { ...base, shirt: OLD_SHIRT, flatcap: '#4a4038' });       // 2016, out, the old shirt
  const jimH = ctx.person('jimH', 'old', { ...base, shirt: '#ecebe4' });                          // 2016, home
  const jimC = ctx.person('jimC', 'old', { ...base, shirt: '#9ab0c8', jacket: '#7a5a44' });       // 2017, home, cardigan
  const jimJ = ctx.person('jimJ', 'old', { ...base, shirt: '#e8e2d2', jacket: '#3a4a5a', flatcap: '#4a4038' }); // 2017, out
  const clerk = ctx.person('clerk', 'cook', { jacket: '#3a6a5a', shirt: '#e8e2d2', hair: '#1a1416', skin: '#c8956a', skinD: '#a8784e', age: 0.3, glasses: false, moustache: true });
  const lady = ctx.person('lady', 'ann', { shirt: '#5a7a9a', jacket: '#3a4a5a', hair: '#2a1a14', skin: '#d8a888', skinD: '#c08a6a', age: 0.35 });

  // ---------- helpers ----------
  const redraw = (mesh, key, fn) => { if (mesh.userData.k !== key) { mesh.userData.k = key; mesh.userData.redraw(fn); } };
  const tv = (mode, lit = 0) => redraw(HU.screen, `${mode}|${lit}`, (c) => drawNews(c, mode, lit));
  const tkLit = (k) => { if (tk.userData.k !== k) { tk.userData.k = k; tk.userData.lit(k); } };
  const pocketTop = () => { HU.shirt.updateMatrixWorld(true); return HU.shirt.userData.pocket.localToWorld(V(0, 0.05, 0.02)); };
  const hookOf = (s) => { s.updateMatrixWorld(true); return s.localToWorld(V(0, 0.05, 0.0)); };
  const holdTk = (p, side, k = 0) => { tk.visible = true; tk.position.copy(p.point('hand' + side)).add(V(0, 0.07, 0)); K.tkOn = 1; tkLit(k); };
  const holdPile = (p, side, up = 0.05) => { pile.visible = true; pile.position.copy(p.point('hand' + side)).add(V(0, up, 0)); K.pileOn = 1; };
  const atCloset = (p, tv0, s = {}, dz = 0) => { stand(p, HM.STAND.x, HM.STAND.z + dz, -Math.PI / 2, tv0, 2, s); };
  const inChair = (p, tv0, s = {}) => {
    seatAt(p, HM.CHAIR.x, HM.CHAIR.z + 0.05, Math.PI, HM.SEAT_Y, tv0, 3, s);
    const ar = (sx) => V(HM.CHAIR.x + sx * 0.4, 0.72, HM.CHAIR.z - 0.05);
    p.set({ handR: 'relax', handL: 'relax' }); p.reach('R', ar(1), { fixed: true }); p.reach('L', ar(-1), { fixed: true });
  };
  const SEASON = (s) => NU.season(s);
  const stepY = (z) => (z < 2.2 ? 0.62 : z > 2.9 ? 0 : lerp(0.62, 0.0, (z - 2.2) / 0.7));
  const camFace = (p, d, side = 0, up = 0, lens = 26, fstop = 2.8, lookUp = 0) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop }; };

  // ===== HOOK "He won twenty-four million dollars...": at the closet, his fingers pull the little stack from the old shirt
  const hookCast = (tv0, u = 0.5) => {
    home.visible = true; HU.closetLight.material.opacity = 0.35;
    atCloset(jimC, tv0, { ...SHOCK, shock: 0.4, lookX: 0.0, lookY: -0.2 });
    const pt = pocketTop(); const out = pt.clone().add(V(0.12 + 0.1 * u, 0.06 + 0.04 * u, 0));
    HU.shirt.userData.stack.visible = false;
    jimC.set({ handR: 'grip', handL: 'grip' }); jimC.reach('R', out); jimC.reach('L', HU.shirt.userData.body.localToWorld(V(-0.18, -0.5, 0.06)));
    holdPile(jimC, 'R', 0.06); K.face = face(jimC); K.pt = out;
  };
  const hookCam = () => { const f = K.face, p = K.pt; return { pos: f.clone().add(V(0.2, 0.0, 1.05)), look: lv(f, p, 0.55), lens: 22, focus: p, fstop: 3 }; };
  shot(-1, 1.2, 'home', 'closet', (tv0, u) => hookCast(tv0, u), () => hookCam(), { zm: { preset: 'crashFace', dolly: 0 } });
  // "...dollars": he turns to the room, the stack up in front of his face
  shot(1.2, 2.38, 'home', 'closet', (tv0) => { HU.closetLight.material.opacity = 0.3; HU.shirt.userData.stack.visible = false; stand(jimC, -2.35, 0.15, Math.PI / 2 - 0.35, tv0, 2, { ...SHOCK, lookY: -0.1 }); jimC.set({ handR: 'grip', handL: 'open' }); const p = rel(jimC, 0.3, 0.04, 0.12); jimC.reach('R', p); jimC.reach('L', p.clone().addScaledVector(rightOf(jimC), -0.12).add(V(0, -0.06, 0))); holdPile(jimC, 'R', 0.06); },
    () => camFace(jimC, 0.95, 0.12, -0.05, 26, 2.6, -0.08), { zm: { preset: 'pushFace', dolly: 0 } });
  // "and forgot about it for a whole year.": the empty room, the closet door slides shut on the shirt
  shot(2.38, 4.34, 'home', 'evening', (tv0, u) => { HU.door.position.z = lerp(HM.DOOR_OPEN, HM.DOOR_SHUT, ease(u * 1.3)); },
    () => ({ pos: V(0.2, 1.55, 1.9), look: V(-2.8, 1.25, -0.3), lens: 22, focus: V(-2.9, 1.3, 0), fstop: 8 }), { zm: { preset: 'pullReveal', dolly: -0.1 } });

  // ===== 2016, New Jersey: "Jimmie Smith.": out of his front door onto the porch, summer
  shot(4.34, 6.1, 'nj', 'summer', (tv0, u) => { walkTo(jim, V(0.1, 0.62, 0.55), V(0.2, 0.62, 1.7), u, 5, { ...JOY, mouthOpen: 0.15, lookY: 0.05 }); jim.root.position.y = 0.62; },
    () => { const f = face(jim); return { pos: f.clone().add(V(1.4, -0.35, 3.2)), look: f.clone().add(V(0, -0.15, 0)), lens: 30, focus: f, fstop: 3.5 }; }, { zm: { preset: 'pushFace' } });
  // "A retired security guard from New Jersey.": down the steps and the path to the street, the row of wooden houses
  shot(6.1, 8.5, 'nj', 'summer', (tv0, u) => { walkTo(jim, V(0.25, 0, 1.9), V(0.35, 0, 4.6), u, 7, { ...CALM, lookY: 0.05 }); jim.root.position.y = stepY(jim.root.position.z); },
    () => ({ pos: V(-5.5, 1.5, 10), look: V(0.2, 1.6, 2.5), lens: 24, focus: V(0.3, 1.4, 3.5), fstop: 8 }), { zm: { preset: 'craneUp', crane: 0.3 } });

  // ===== the corner shop: "For more than twenty years,": filling in his slip at the counter, same numbers as always
  const atCounter = (tv0, s = {}) => {
    stand(jim, SHOP.SLIP.x - 0.13, -0.42, Math.PI, tv0, 4, { ...CALM, lookY: -0.5, ...s });
    jim.set({ handR: 'grip', handL: 'flat' });
    stand(clerk, -0.7, SHOP.CLERK.z + 0.05, 0.35, tv0, 5, { ...CALM, lookY: -0.2 });
  };
  const penAt = (pick, p) => { // put the pencil tip on a box of the slip and his right hand on the pencil
    const i = pick, x = -0.05 + (i % 8) * 0.0143, y = 0.055 - Math.floor(i / 8) * 0.02;
    const tip = SHOP.SLIP.clone().add(V(x, 0.006, -y));
    SU.pencil.rotation.set(0.9, 0.3, 0); SU.pencil.position.copy(tip).add(V(0.02, 0.07, 0.04));
    p.reach('R', SU.pencil.position.clone().add(V(0.005, 0.02, 0.01))); return tip;
  };
  const PICKS = [4, 11, 12, 21, 24, 34];
  shot(8.5, 10.5, 'shop', 'shop', (tv0, u) => { atCounter(tv0); const k = Math.floor(lerp(0, 3.9, u)); redraw(SU.slipP, 'm' + k, (c) => drawSlip(c, k)); penAt(PICKS[Math.min(5, k)], jim); jim.reach('L', SHOP.SLIP.clone().add(V(-0.3, 0.01, 0.1))); },
    () => ({ pos: V(0.75, 1.72, -1.55), look: V(-0.2, 1.25, -0.55), lens: 24, focus: SHOP.SLIP, fstop: 3.5 }), { zm: { preset: 'slideFaces', slide: 0.3 } });
  // "he plays the same numbers. Every single week.": top-down on the slip, the six boxes filled one by one
  shot(10.5, 12.9, 'shop', 'shop', (tv0, u) => { atCounter(tv0); const k = Math.min(6, 3 + Math.floor(u * 3.6)); redraw(SU.slipP, 'm' + k, (c) => drawSlip(c, k)); penAt(PICKS[Math.min(5, k)], jim); jim.reach('L', SHOP.SLIP.clone().add(V(-0.3, 0.01, 0.1))); },
    () => ({ pos: SHOP.SLIP.clone().add(V(0.04, 0.6, -0.24)), look: SHOP.SLIP.clone().add(V(0, 0, 0.05)), lens: 26, focus: SHOP.SLIP, fstop: 4 }), { zm: { preset: 'topDownSpin', roll: 10, dolly: 0 } });
  // ===== "May 2016.": a New York street, he walks to the corner shop
  shot(12.9, 14.5, 'street', 'street', (tv0, u) => { walkTo(jim, V(-5.5, 0.18, 1.7), V(-1.2, 0.18, 1.5), u, 7, { ...CALM }); },
    () => ({ pos: V(3.0, 1.5, 8.2), look: V(-2.2, 1.9, 0.8), lens: 22, focus: V(-3, 1.4, 1.6), fstop: 8 }), { zm: { preset: 'pullReveal' } });
  // "He buys a ticket in New York...": the clerk hands it over the counter (both hands on the ticket)
  shot(14.5, 16.38, 'shop', 'shop', (tv0, u) => {
    stand(jim, 0.05, -0.52, Math.PI, tv0, 4, { ...JOY, mouthOpen: 0.1, lookY: -0.15 }); stand(clerk, 0.05, -1.62, 0, tv0, 5, { ...JOY, mouthOpen: 0.2, lookY: -0.1 });
    const P = V(0.05, 1.18, -1.1);
    clerk.set({ handR: 'grip' }); clerk.reach('R', P.clone().add(V(-0.045, -0.06, -0.01)));
    jim.set({ handR: 'grip' }); jim.reach('R', P.clone().add(V(0.045, -0.06, 0.01)));
    tk.visible = true; tk.position.copy(P); K.tkOn = 1; tkLit(0);
  }, () => ({ pos: V(1.9, 1.55, -0.85), look: V(0.0, 1.35, -1.08), lens: 24, focus: V(0.05, 1.2, -1.1), fstop: 3 }), { zm: { preset: 'slideFaces', slide: 0.35 } });
  // "slips it into his shirt pocket...": the ticket goes down into the left chest pocket
  shot(16.38, 17.7, 'shop', 'shop', (tv0, u) => {
    stand(jim, -0.1, -0.15, 0.15, tv0, 4, { ...CALM, lookY: -0.6 });
    const pk = rel(jim, 0.04, -0.09, -0.04); const tp = pk.clone().add(V(0, 0.1 - 0.08 * ease(u), 0));
    jim.set({ handR: 'grip' }); jim.reach('R', tp.clone().add(V(0, -0.02, 0.0))); tk.visible = true; tk.position.copy(tp).add(V(0, 0.05, 0.01)); K.tkOn = 1; tkLit(0);
  }, () => { const c = rel(jim, 0, -0.04, 0.0); return { pos: c.clone().addScaledVector(fwdOf(jim), 0.75).add(V(0, 0.08, 0)), look: c.clone().add(V(0, 0.05, 0)), lens: 30, focus: c, fstop: 2.4 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "and forgets it.": out of the shop into the sunny street
  shot(17.7, 19.16, 'street', 'street', (tv0, u) => { walkTo(jim, V(1.6, 0.18, 0.7), V(4.6, 0.18, 1.9), u, 6, { ...JOY, mouthOpen: 0.1 }); },
    () => ({ pos: V(-1.6, 1.6, 6.2), look: V(3.2, 1.5, 1.2), lens: 26, focus: V(3.2, 1.4, 1.3), fstop: 6 }), { zm: { preset: 'pullReveal' } });

  // ===== "The shirt goes into the closet.": at home he hangs the old shirt on the rail
  shot(19.16, 21.06, 'home', 'evening', (tv0, u) => {
    const k = ease(clamp01(u * 1.4)); HU.shirt.position.set(lerp(-2.75, -3.25, k), HM.SHIRT.y + 0.04 + 0.04 * (1 - k), HM.SHIRT.z);
    atCloset(jimH, tv0, { ...CALM, lookY: 0.15 }, 0.12); jimH.set({ handR: 'grip', handL: 'grip' });
    jimH.reach('R', hookOf(HU.shirt).add(V(0.02, 0.01, 0))); jimH.reach('L', HU.shirt.userData.body.localToWorld(V(0.2, -0.05, 0.05)));
  }, () => ({ pos: V(-1.3, 1.65, 1.5), look: V(-3.0, 1.55, -0.1), lens: 26, focus: V(-3.0, 1.6, 0), fstop: 4 }), { zm: { preset: 'orbitHero', orbit: 14, dolly: 0 } });
  // "Life goes on.": the armchair, the paper, the lamp
  shot(21.06, 22.32, 'home', 'evening', (tv0) => {
    seatAt(jimH, HM.CHAIR.x, HM.CHAIR.z + 0.05, Math.PI, HM.SEAT_Y, tv0, 3, { ...CALM, lookY: -0.35 });
    const pc = rel(jimH, 0.27, 0, -0.12); news.visible = true; news.position.copy(pc); news.rotation.set(-0.55, Math.PI, 0); news.scale.setScalar(0.75);
    jimH.set({ handR: 'grip', handL: 'grip' }); jimH.reach('R', pc.clone().add(V(0.12, -0.07, 0.02)), { fixed: true }); jimH.reach('L', pc.clone().add(V(-0.12, -0.07, 0.02)), { fixed: true });
  }, () => ({ pos: V(0.5, 1.45, -0.9), look: V(1.5, 1.0, 0.55), lens: 24, focus: V(1.5, 1.1, 0.6), fstop: 4 }), { zm: { preset: 'drift', push: -0.08 } });

  // ===== "Somewhere, a jackpot is waiting.": the claims office at night, the screen with the numbers
  shot(22.32, 24.6, 'claims', 'officeNight', () => { redraw(CU.screen, 'c0', (c) => drawCheck(c, 0)); },
    () => ({ pos: V(1.6, 2.2, 1.4), look: OF.SCREEN.clone(), lens: 24, focus: OF.SCREEN, fstop: 4 }), { zm: { preset: 'craneDown', crane: -0.3 } });
  // "Twenty-four million dollars.": in the dark closet, the stack still in the pocket
  shot(24.6, 26.26, 'home', 'closetDim', () => { HU.closetLight.material.opacity = 0.12; },
    () => { const p = pocketTop(); return { pos: p.clone().add(V(0.75, 0.08, 0.3)), look: p.clone().add(V(0, -0.03, 0)), lens: 30, focus: p, fstop: 2.4 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "And nobody comes to claim it.": the clerk at the window, the empty chairs
  shot(26.26, 28.34, 'claims', 'office', (tv0) => {
    redraw(CU.screen, 'c0', (c) => drawCheck(c, 0));
    stand(lady, 0, OF.CLERK.z + 0.15, 0, tv0, 7, { ...CALM, lookX: 0.3, lookY: -0.05 }); lady.set({ handR: 'flat', handL: 'flat' });
    lady.reach('R', V(-0.22, OF.DESK_Y + 0.03, OF.WIN_Z - 0.2)); lady.reach('L', V(0.22, OF.DESK_Y + 0.03, OF.WIN_Z - 0.2));
  }, () => { const f = face(lady); return { pos: V(1.5, 1.45, 1.9), look: f.clone().add(V(0.3, -0.2, 0.6)), lens: 26, focus: f, fstop: 4 }; }, { zm: { preset: 'orbitHero', orbit: 16 } });

  // ===== "Days pass.": autumn on his street
  shot(28.34, 29.6, 'nj', 'autumn', () => { SEASON('autumn'); },
    () => ({ pos: V(5.5, 2.3, 10.5), look: V(0, 2.6, 0), lens: 24, focus: V(0, 2, 0), fstop: 10 }), { zm: { preset: 'pullReveal', dolly: -0.12 } });
  // "Then months. Almost a year later,": snow, then spring
  shot(29.6, 31.5, 'nj', (tv0, u) => (u < 0.5 ? 'winter' : 'spring'), (tv0, u) => { SEASON(u < 0.5 ? 'winter' : 'spring'); NU.flakes.children.forEach((f, i) => { const p = f.userData.p; f.position.set(p.x, ((p.y - tv0 * 0.8) % 9 + 9) % 9, p.z); }); },
    () => ({ pos: V(-5.5, 1.7, 12), look: V(0, 3.0, 0), lens: 24, focus: V(0, 2, 0), fstop: 10 }), { zm: { preset: 'craneUp', crane: 0.25 } });

  // ===== May 2017. "Jimmie is watching the news.": the armchair, the TV light on his face
  const watch = (tv0, s = {}, mode = 0, lit = 0) => { tv(mode, lit); HU.tvGlow.material.opacity = 0.22; inChair(jimC, tv0, { ...CALM, lookY: -0.05, ...s }); };
  shot(31.5, 33.16, 'home', 'tv', (tv0) => { watch(tv0); },
    () => camFace(jimC, 1.3, -0.35, -0.1, 28, 2.6), { zm: { preset: 'pushFace', dolly: 0 } });
  // "The reporter says a winning ticket from last May": over his shoulder to the TV news
  shot(33.16, 35.0, 'home', 'tv', (tv0) => { watch(tv0, { lookY: 0.0 }); },
    () => ({ pos: V(1.15, 1.72, 2.0), look: V(1.62, 0.95, -2.6), lens: 26, focus: V(1.7, 0.9, -2.65), fstop: 4 }), { zm: { preset: 'drift' } });
  // "is still out there.": the TV close, the winning numbers
  shot(35.0, 36.54, 'home', 'tv', (tv0) => { watch(tv0, {}, 1); },
    () => ({ pos: V(1.85, 0.98, -1.35), look: V(1.7, 0.9, -2.62), lens: 26, focus: V(1.7, 0.9, -2.62), fstop: 5 }), { zm: { preset: 'drift', push: -0.08 } });
  // "And time is almost up.": the wall clock and the red banner on the news
  shot(36.54, 38.24, 'home', 'tv', (tv0) => { watch(tv0, {}, 2); redraw(HU.clock, 'k' + Math.floor(tv0 * 15), (c) => drawClock(c, 0.42 + tv0 * 0.002)); },
    () => ({ pos: V(2.75, 1.85, -0.5), look: V(3.45, 1.95, -0.8), lens: 26, focus: V(3.45, 1.95, -0.8), fstop: 3 }), { zm: { preset: 'craneDown', dolly: 0 } });
  // "Jimmie stops.": his face, frozen
  shot(38.24, 39.6, 'home', 'tv', (tv0) => { watch(tv0, { ...SHOCK, shock: 0.25, lookY: 0.0 }, 2); },
    () => camFace(jimC, 0.75, -0.1, 0, 30, 2.2), { zm: { preset: 'crashFace', dolly: 0 } });
  // "Wait... last May?": he turns to look at the closet across the room
  shot(39.6, 41.18, 'home', 'tv', (tv0, u) => { watch(tv0, { ...TENSE, lookX: -0.8 * ease(u * 2), lookY: 0.05 }, 2); jimC.set({ yaw: -0.5 * ease(u * 2) }); },
    () => ({ pos: V(2.7, 1.65, 2.5), look: V(-1.2, 1.15, -0.3), lens: 22, focus: V(1.5, 1.1, 0.6), fstop: 6 }), { zm: { preset: 'pullReveal', dolly: -0.1 } });
  // "He goes to the closet.": across the room, the door slides open
  shot(41.18, 42.45, 'home', 'tv', (tv0, u) => { tv(2); HU.tvGlow.material.opacity = 0.2; walkTo(jimC, V(0.9, 0, 0.5), V(HM.STAND.x + 0.35, 0, HM.STAND.z), u, 6, { ...TENSE, lookY: 0.05 }); },
    () => { const f = face(jimC); return { pos: f.clone().add(V(1.6, 0.1, 2.0)), look: f.clone().add(V(-0.6, -0.1, -0.3)), lens: 24, focus: f, fstop: 4 }; }, { zm: { preset: 'orbitHero', orbit: 14 } });
  // "The old shirt.": the closet light on, the mustard shirt, his hand on the door
  shot(42.45, 43.54, 'home', 'closet', (tv0) => { HU.closetLight.material.opacity = 0.3; atCloset(jimC, tv0, { ...TENSE, lookY: 0.1, lookX: 0.2 }); jimC.set({ handL: 'flat' }); jimC.reach('L', V(-2.83, 1.2, -0.62)); },
    () => { const p = pocketTop(); return { pos: p.clone().add(V(1.25, 0.0, 0.55)), look: p.clone().add(V(0.25, -0.1, 0.0)), lens: 26, focus: p, fstop: 3 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "The front pocket.": two fingers into the pocket
  shot(43.54, 44.55, 'home', 'closet', (tv0) => { HU.closetLight.material.opacity = 0.3; atCloset(jimC, tv0, { ...TENSE, lookY: -0.2 }); jimC.set({ handR: 'grip' }); jimC.reach('R', pocketTop().add(V(0.0, -0.02, 0.0))); },
    () => { const p = pocketTop(); return { pos: p.clone().add(V(0.55, 0.12, 0.35)), look: p.clone().add(V(0, -0.02, 0)), lens: 30, focus: p, fstop: 2.4 }; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "A little stack of tickets he never checked.": the stack in his open palm, from above
  shot(44.55, 46.62, 'home', 'closet', (tv0) => {
    HU.closetLight.material.opacity = 0.3; HU.shirt.userData.stack.visible = false;
    atCloset(jimC, tv0, { ...SHOCK, shock: 0.2, lookY: -0.6 }); jimC.set({ handR: 'open' }); const p = rel(jimC, 0.32, 0.05, -0.15); jimC.reach('R', p); holdPile(jimC, 'R', 0.02); K.pileFlat = 1; K.palm = jimC.point('handR');
  }, () => ({ pos: K.palm.clone().add(V(0.02, 0.6, 0.02)), look: K.palm.clone(), lens: 28, focus: K.palm, fstop: 3 }), { zm: { preset: 'topDownSpin', roll: 12, push: -0.1, dolly: 0 } });
  // "He reads the numbers. Once.": one ticket up in front of his glasses
  const reading = (tv0, s = {}, near = 0.3) => {
    HU.closetLight.material.opacity = 0.3; HU.shirt.userData.stack.visible = false;
    stand(jimC, -2.2, 0.2, Math.PI / 2 - 0.5, tv0, 2, { ...TENSE, lookY: -0.05, ...s }); jimC.set({ handR: 'grip', handL: 'grip' });
    const p = front(jimC, near, 0.0, -0.12); jimC.reach('R', p.clone().addScaledVector(rightOf(jimC), 0.05).add(V(0, -0.07, 0))); jimC.reach('L', p.clone().addScaledVector(rightOf(jimC), -0.05).add(V(0, -0.07, 0)));
    tk.visible = true; tk.position.copy(p); K.tkOn = 1; tkLit(0);
  };
  shot(46.62, 48.9, 'home', 'closet', (tv0) => { reading(tv0); },
    () => camFace(jimC, 1.2, -0.35, 0.0, 26, 3.2, -0.08), { zm: { preset: 'pullReveal', dolly: -0.08 } });
  // "Twice.": closer, over the ticket
  shot(48.9, 50.12, 'home', 'closet', (tv0) => { reading(tv0, { brow: 0.6 }, 0.26); },
    () => camFace(jimC, 0.7, 0.18, 0.0, 30, 2.4, -0.06), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Every single number matches.": the ticket held up next to the TV, the numbers light up one by one on both
  shot(50.12, 52.36, 'home', 'tv', (tv0, u) => {
    const k = Math.min(6, Math.floor(u * 7.5)); tv(1, k); HU.tvGlow.material.opacity = 0.22;
    stand(jimC, 2.95, -2.2, -Math.PI / 2 - 0.35, tv0, 2, { ...SHOCK, shock: 0.15 * k / 6, lookX: 0.5, lookY: -0.2 }); jimC.set({ handR: 'grip' });
    const P = V(2.4, 0.95, -2.5); jimC.reach('R', P.clone().add(V(0, -0.07, 0.0))); tk.visible = true; tk.position.copy(P); K.tkOn = 1; tkLit(k);
  }, () => ({ pos: V(2.0, 1.02, -1.2), look: V(2.28, 0.93, -2.55), lens: 20, focus: V(2.05, 0.92, -2.6), fstop: 5 }), { zm: { preset: 'rushAtLens', dolly: 0 } });

  // ===== "Two days before the deadline,": into the claims office
  shot(52.36, 53.86, 'claims', 'office', (tv0, u) => { redraw(CU.screen, 'c0', (c) => drawCheck(c, 0)); stand(lady, 0, OF.CLERK.z + 0.15, 0, tv0, 7, { ...CALM, lookX: 0.4 }); walkTo(jimJ, V(3.0, 0, 3.6), V(2.6, 0, 2.3), u, 5, { ...TENSE }); },
    () => ({ pos: V(-1.6, 1.8, -0.3), look: V(2.5, 1.35, 2.8), lens: 24, focus: V(2.8, 1.3, 3.0), fstop: 6 }), { zm: { preset: 'pullReveal' } });
  // "he walks into the lottery office...": past the chairs to the window
  shot(53.86, 55.26, 'claims', 'office', (tv0, u) => { redraw(CU.screen, 'c0', (c) => drawCheck(c, 0)); stand(lady, 0, OF.CLERK.z + 0.15, 0, tv0, 7, { ...JOY, mouthOpen: 0.1 }); walkTo(jimJ, V(2.2, 0, 1.6), V(0.1, 0, -0.35), u, 6, { ...TENSE, lookY: 0.05 }); },
    () => { const f = face(jimJ); return { pos: f.clone().add(V(-1.2, 0.5, 1.9)), look: f.clone().add(V(-0.2, -0.2, -0.5)), lens: 24, focus: f, fstop: 4 }; }, { zm: { preset: 'craneDown', crane: -0.2 } });
  // "and claims his twenty-four million dollars.": the ticket across the window, both hands on it, the screen says WINNER
  shot(55.26, 57.92, 'claims', 'office', (tv0, u) => {
    redraw(CU.screen, 'c' + Math.min(6, Math.floor(u * 9)), (c) => drawCheck(c, Math.min(1, u * 1.4)));
    stand(jimJ, 0.0, -0.5, Math.PI, tv0, 4, { ...JOY, mouthOpen: 0.25 + 0.25 * u }); stand(lady, 0.0, OF.CLERK.z + 0.15, 0, tv0, 7, { ...JOY, mouthOpen: 0.3 });
    const P = V(0.0, 1.15, -1.18); jimJ.set({ handR: 'grip' }); lady.set({ handR: 'grip' });
    jimJ.reach('R', P.clone().add(V(0.04, -0.06, 0.012))); lady.reach('R', P.clone().add(V(-0.04, -0.06, -0.012)));
    tk.visible = true; tk.position.copy(P); K.tkOn = 1; tkLit(6);
  }, () => ({ pos: V(1.9, 1.5, -0.95), look: V(-0.05, 1.32, -1.2), lens: 24, focus: V(0, 1.2, -1.18), fstop: 3.2 }), { zm: { preset: 'slideFaces', slide: 0.3 } });
  // "And the twist?": his face, laughing
  shot(57.92, 58.5, 'claims', 'office', (tv0) => { redraw(CU.screen, 'c6', (c) => drawCheck(c, 1)); stand(jimJ, 0.0, -0.5, Math.PI - 0.5, tv0, 4, { ...JOY, mouthOpen: 0.55 }); },
    () => camFace(jimJ, 0.85, 0.1, 0.0, 28, 2.4), { zm: { preset: 'crashFace', dolly: 0 } });
  // "He only checked that shirt because": back home, the night of the news (memory light)
  shot(58.5, 60.2, 'home', 'memory', (tv0) => { watch(tv0, { ...TENSE, lookY: 0.0 }, 0); },
    () => ({ pos: V(0.5, 1.9, 0.2), look: V(1.5, 1.05, 0.55), lens: 26, focus: V(1.55, 1.1, 0.7), fstop: 4 }), { zm: { preset: 'craneDown', crane: -0.25 } });
  // "of one news report.": from the screen back to the whole room
  shot(60.2, 62.38, 'home', 'memory', (tv0) => { watch(tv0, { ...TENSE }, 0); },
    () => ({ pos: V(1.75, 1.05, -1.6), look: V(1.65, 1.0, 0.7), lens: 22, focus: V(1.6, 1.1, 0.7), fstop: 6 }), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // "Without it, the money": the shirt alone in the dark closet, the stack in the pocket
  shot(62.38, 63.6, 'home', 'closetDim', () => { HU.closetLight.material.opacity = 0.1; },
    () => { const p = pocketTop(); return { pos: p.clone().add(V(1.1, 0.25, 0.6)), look: p.clone().add(V(0, -0.15, 0)), lens: 26, focus: p, fstop: 3 }; }, { zm: { preset: 'orbitHero', orbit: 12, dolly: 0 } });
  // "would still be hanging in his closet.": the door slides shut on it
  shot(63.6, 65.4, 'home', 'closetDim', (tv0, u) => { HU.door.position.z = lerp(HM.DOOR_OPEN, HM.DOOR_SHUT, ease(u * 1.2)); HU.closetLight.material.opacity = 0.1 * (1 - u); },
    () => ({ pos: V(-0.6, 1.5, 1.9), look: V(-2.9, 1.3, -0.1), lens: 24, focus: V(-2.9, 1.3, 0), fstop: 5 }), { zm: { preset: 'pullReveal', dolly: -0.12 } });

  // ===== "When did you last check your old pockets?": spring, in front of his house, the old shirt held up, grinning
  const proud = (tv0, s = {}) => {
    SEASON('spring'); stand(jimJ, 0.4, 4.4, 0.15, tv0, 4, { ...JOY, mouthOpen: 0.35, lookY: 0.05, ...s });
    held.visible = true; const h = rel(jimJ, 0.38, 0.0, 0.18); held.position.copy(h); held.rotation.set(0, jimJ.root.rotation.y, 0); // QA: hook below the chin (at 0.32 it sat over his mouth)
    jimJ.set({ handR: 'grip', handL: 'grip' }); held.updateMatrixWorld(true);
    jimJ.reach('R', held.localToWorld(V(-0.19, -0.1, 0.02))); jimJ.reach('L', held.localToWorld(V(0.19, -0.1, 0.02)));
  };
  shot(65.4, 67.4, 'nj', 'spring', (tv0) => { proud(tv0); },
    () => camFace(jimJ, 2.3, 0.3, -0.35, 26, 3.2, -0.25), { zm: { preset: 'pushFace' } });
  // "Tell me below.": he looks into the lens
  shot(67.4, 68.58, 'nj', 'spring', (tv0) => { proud(tv0, { mouthOpen: 0.5, lookY: 0.1 }); },
    () => camFace(jimJ, 1.4, 0.0, -0.1, 26, 3, -0.15), { zm: { preset: 'craneUp', crane: 0.15, dolly: 0 } });
  // "Because this is the true story of...": back at the closet, blending into the hook framing (loop)
  const ENDK0 = 68.58;
  shot(68.58, DURATION - O + 0.01, 'home', 'closet', (tv0) => hookCast(tv0, 0.0),
    (tv0) => { const h = hookCam(), w = ease(clamp01((tv0 - ENDK0) / 1.6)); const a = { pos: V(0.6, 1.7, 2.2), look: V(-2.9, 1.4, -0.2) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(22, 22, w), focus: K.pt, fstop: 3 }; }, { zm: 'still' });

  const CARDS = [[8.6, 10.4, '20+ YEARS'], [12.95, 14.4, 'NEW YORK CITY'], [24.6, 26.2, 'UNCLAIMED'], [29.9, 31.45, 'MAY 2017'], [52.4, 53.8, '2 DAYS LEFT'], [55.6, 57.85, 'JACKPOT CLAIMED'], [57.92, 58.5, 'THE TWIST']];
  const LOWER = [{ s: 4.7, e: 8.4, text: 'JIMMIE SMITH', sub: 'EAST ORANGE, NEW JERSEY' }];

  return ctx.finish({
    SETS, PROPS, LIGHTS, CARDS, LOWER,
    reset: () => {
      HU.door.position.z = HM.DOOR_OPEN; HU.shirt.position.set(HM.SHIRT.x, HM.SHIRT.y + 0.04, HM.SHIRT.z); HU.shirt.userData.stack.visible = true;
      HU.closetLight.material.opacity = 0; HU.tvGlow.material.opacity = 0; SEASON('summer');
      SU.pencil.position.copy(PENCIL0); SU.pencil.rotation.copy(PENROT0); redraw(SU.slipP, 'm0', (c) => drawSlip(c, 0));
      K.tkOn = 0; K.pileOn = 0; K.pileFlat = 0; tv(0);
    },
    after: () => {
      const cp = camera.position;
      for (const [o, on] of [[tk, K.tkOn], [pile, K.pileOn]]) if (on && o.visible) { o.lookAt(cp); const d = cp.clone().sub(o.position).normalize(); o.position.addScaledVector(d, 0.02); }
      if (K.pileFlat && pile.visible) { pile.rotation.set(-Math.PI / 2, 0, 0.4); }
    },
  });
}
