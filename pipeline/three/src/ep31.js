// Day 31 (~83 s): the recap. "Thirty days. Thirty true stories. So who was the luckiest of them all?" A roll call of
// all 30 heroes of Unbelievable Luck, each on a numbered plinth in one long warm hall (a museum of luck), each with one
// object from their story; then "So who was the luckiest? Pick a number... and tell me below." and the twist: the far
// end of the hall has six more plinths with a "?" plate: season two is coming.
// No new facts (brain/ep31-recap-facts.md maps every line to its day's facts file). Rules: no logos, no flags or
// insignia, no airline names, no dead, no gore, stylised people, the number plates are small (no big centre counter).
// Frame: luck_b.js. Set: sets_ep31.js (+ small models from Days 19/22/25/28). Shot times are VOICE times.
// The 30 hero shots are written out by a generator (one literal shot() line each) so shot_rules can read them.
import * as THREE from 'three';
import { tmesh, G } from './toon.js';
import { put } from './sets_ep3.js';
import { luckInit, V, lv, TENSE, CALM, JOY } from './luck_b.js';
import { makeHall31, HL, PROPS31 as P } from './sets_ep31.js';
import { makeRaft19 } from './sets_ep19.js';
import { makeCaird } from './sets_ep22.js';
import { makePanga } from './sets_ep25.js';
import { makeLifeRaft } from './sets_ep28.js';

export const DURATION = 82.8;
const L = (o) => ({ tint: [1, 1, 1], sea: 'day', amp: 0.3, ...o });
const LIGHTS = {
  hall: L({ key: [0.25, 1, 0.55], keyC: [1, 0.94, 0.84], shade: [0.58, 0.52, 0.5], rim: [1, 0.9, 0.75], fog: '#6a5040', dens: 0.012, sky: ['#d8b88a', '#c8a878', '#8a6a4a'], sun: [0.2, 0.9, 0.5], tint: [1.03, 1.0, 0.95] }),
  dusk: L({ key: [-0.3, 0.8, 0.6], keyC: [1, 0.86, 0.7], shade: [0.5, 0.44, 0.48], rim: [1, 0.8, 0.6], fog: '#4a3a34', dens: 0.016, sky: ['#c8a070', '#8a6a4a', '#4a3a2a'], sun: [-0.3, 0.8, 0.6] }),
};

export async function init(canvasEl, words) {
  const ctx = await luckInit(canvasEl, words, { DURATION });
  const { scene, K, face, fwdOf, rightOf, front, rel, stand, seatAt, blinkAt } = ctx;
  const hall = makeHall31(); scene.add(hall);
  const SETS = { hall };

  // ---------- where things stand on plinth i (local: dx to the hero's right, dz to the front) ----------
  const fw = (ry) => V(Math.sin(ry), 0, Math.cos(ry)), rt = (ry) => V(-Math.cos(ry), 0, Math.sin(ry));
  const at = (i, dx = 0, dz = 0, y = 0) => HL.P(i).add(rt(HL.RY(i)).multiplyScalar(dx)).add(fw(HL.RY(i)).multiplyScalar(dz)).add(V(0, y, 0));
  const prop = (i, obj, dx, dz, y = 0, ry = 0, s = 1) => { const p = at(i, dx, dz, y); obj.position.copy(p); obj.rotation.y = HL.RY(i) + ry; obj.scale.multiplyScalar(s); hall.add(obj); return obj; };
  // ---------- the heroes (stylised; one object each) ----------
  const H = [];
  const hero = (i, name, preset, opts = {}, pose = {}) => { const p = ctx.person(name, preset, opts); H[i] = { p, dx: pose.dx ?? 0.2, dz: pose.dz ?? -0.1, s: pose.s || CALM, seat: pose.seat, extra: pose.extra || [] }; return p; };
  const noBag = { briefcase: false, watch: false };
  hero(0, 'yamaguchi', 'tsutomu', { bandage: true }, { s: { ...CALM, brow: 0.1 } });
  prop(1, P.stand(0.55), -0.35, 0.15); prop(1, P.plane(), -0.35, 0.15, 0.6, 0.6, 0.8);
  hero(1, 'vesna', 'vesna', {}, { s: JOY });
  prop(2, P.buoy(), -0.42, 0.0, 0.3, 0.4);
  hero(2, 'violet', 'violet', {}, { s: CALM });
  prop(3, P.bolt(), -0.3, 0.05, 2.45, 0, 0.9);
  hero(3, 'roy', 'roy', {}, { s: { ...JOY, mouthOpen: 0.3 } });
  prop(4, P.pot(), -0.4, 0.15);
  hero(4, 'okene', 'harrison', {}, { s: CALM });
  prop(5, P.tree(true, 1.5), -0.38, -0.25);
  hero(5, 'alkemade', 'nick', {}, { s: JOY });
  const sofa = prop(6, P.sofa(), 0, 0.0); prop(6, P.rock(0.11), 0.24, 0.02, P.SOFA_SEAT + 0.1);
  hero(6, 'hodges', 'ann', {}, { s: { ...CALM, brow: 0.2 }, seat: { dx: -0.24, dz: 0.05, y: P.SOFA_SEAT } });
  const balloon = prop(7, P.balloon(), 0.05, 0.1, 0);
  hero(7, 'laura1', 'laura1', {}, { dx: 0.25, dz: 0.0, s: JOY });
  const laura2 = ctx.person('laura2', 'laura2', {});
  prop(8, P.river(), -0.25, 0.25); prop(8, P.plane(true), -0.25, 0.25, 0.08, 0.4, 0.7);
  hero(8, 'pilot1549', 'airman', {}, { dx: 0.3, s: CALM });
  prop(9, P.capsule(), -0.35, 0.15);
  hero(9, 'astronaut', 'mechanic', { shirt: '#f2f2ee', trousers: '#f2f2ee', jacket: '#f2f2ee', shoes: '#d8d8d4' }, { s: JOY });
  prop(10, P.console(), -0.32, 0.18);
  hero(10, 'petrov', 'greyOfficer', {}, { s: { ...TENSE, brow: 0.2 } });
  prop(11, P.rescueCap(), -0.4, -0.1);
  hero(11, 'miner', 'miner', {}, { s: JOY });
  const carrot = prop(12, P.carrot(), 0, 0, 0);
  hero(12, 'pahlsson', 'ann', { shirt: '#5a8a6a', trousers: '#3a4a5a', hair: '#c8a060', age: 0.45 }, { s: JOY });
  prop(13, P.fluke(), -0.3, -0.35, 0, 0.3, 1.1);
  hero(13, 'packard', 'packard', {}, { dx: 0.25, s: JOY });
  prop(14, P.berg(), -0.35, 0.15);
  hero(14, 'joughin', 'joughin', {}, { s: CALM });
  prop(15, P.plant(), -0.38, -0.05);
  hero(15, 'koepcke', 'vesnaHome', { shirt: '#f2f0ea', trousers: '#6a8a5a', hair: '#c8a060', bun: false }, { s: CALM });
  const ticket = prop(16, P.ticket(0.36, 0.18, 1), 0, 0, 0);
  hero(16, 'jimmie', 'old', { jacket: '#5a6a7a' }, { s: JOY });
  prop(17, P.window(), -0.05, -0.45, 1.35, 0, 1.2);
  hero(17, 'captain5390', 'lancaster', {}, { s: CALM });
  const raft = makeRaft19(); prop(18, raft, -0.25, 0.25, 0.02, 0.3, 0.24);
  hero(18, 'poonlim', 'steward', { skin: '#c89a6a', skinD: '#a87a4a', hair: '#141018' }, { dx: 0.3, dz: -0.3, s: CALM });
  prop(19, P.parachute('#3a8ac8', '#f4ecd8'), 0, -0.05, 2.55, 0, 0.9);
  hero(19, 'murray', 'vesnaHome', { shirt: '#3a6ab0', trousers: '#3a6ab0', skirt: false, hair: '#c8a060' }, { dx: 0, s: JOY });
  prop(20, P.stand(0.5), -0.35, 0.15); prop(20, P.laptop(), -0.35, 0.15, 0.52, 0.5);
  hero(20, 'saroo', 'harrison', { shirt: '#5a7a9a', skin: '#8a5a3a', skinD: '#6a4228' }, { s: JOY });
  const caird = makeCaird(); prop(21, caird, -0.3, 0.1, 0.02, 0.2, 0.1);
  hero(21, 'shackleton', 'seaman', { jacket: '#2a2a2e', fur: '#ddd4c0', flatcap: null }, { s: CALM });
  prop(22, P.well(), -0.3, 0.1);
  hero(22, 'jessica', 'laura1', { shirt: '#f4d0e0', trousers: '#f4d0e0', hair: '#d8b070', skirt: false }, { dx: 0.25, s: JOY });
  prop(23, P.bush(), -0.32, 0.05);
  hero(23, 'holmes', 'crew', { shirt: '#2a3a5a', trousers: '#2a3a5a', jacket: '#2a3a5a', skin: '#e0b090', skinD: '#c09070', hair: '#5a3a24' }, { s: JOY });
  const panga = makePanga({ seed: 311 }); prop(24, panga, -0.32, 0.1, 0.02, 0.2, 0.12);
  const alv = hero(24, 'alvarenga', 'cook', { shirt: '#e8dcc0', trousers: '#3e5a7a', hair: '#1a1416', skin: '#a87050', skinD: '#8a5a3c' }, { dx: 0.28, s: CALM });
  put(alv.head, tmesh(G.sphere(1, 16, 12), '#1a1416', { outline: 0.3 }), 0, -0.12, 0.07, 0, 0, 0, 0.115, 0.08, 0.09);
  const fan = [0, 1, 2, 3].map((k) => prop(25, P.ticket(0.22, 0.11, k), 0, 0, 0));
  hero(25, 'ginther', 'vesnaOld', { jacket: '#6a4a6a' }, { s: JOY });
  prop(26, P.peak(), -0.36, -0.15);
  hero(26, 'weathers', 'crew', { shirt: '#c83a2a', trousers: '#2a2a3a', jacket: '#c83a2a', skin: '#e0b090', skinD: '#c09070', hair: '#8a6a4a' }, { s: CALM });
  const lraft = makeLifeRaft(); prop(27, lraft, -0.3, 0.2, 0.02, 0, 0.32);
  const cal = hero(27, 'callahan', 'tsutomu', { shirt: '#4a6a8a', trousers: '#8a7a5a', shoes: '#c8a888', hair: '#6a4a30', moustache: true, ...noBag }, { dx: 0.28, s: JOY });
  put(cal.head, tmesh(G.sphere(1, 16, 12), '#5a3e28', { outline: 0.3 }), 0, -0.11, 0.07, 0, 0, 0, 0.11, 0.075, 0.085);
  prop(28, P.platform(), -0.05, -0.4);
  hero(28, 'moreno', 'mechanic', { shirt: '#4a6a8a', trousers: '#3a4a5a', jacket: null, hardhat: '#f2f0ea' }, { s: CALM });
  prop(29, P.cave(), 0, -0.25, 0.0);
  const ball = prop(29, P.ball(), 0.38, 0.35, 0.09);
  hero(29, 'boy1', 'tsutomu', { kid: true, shirt: '#c83a2a', trousers: '#1a1a22', hair: '#141018', skin: '#b88058', skinD: '#986040', ...noBag }, { dx: 0.22, dz: 0.05, s: JOY });
  const boy2 = ctx.person('boy2', 'tsutomu', { kid: true, shirt: '#c83a2a', trousers: '#1a1a22', hair: '#141018', skin: '#a87050', skinD: '#8a5a3c', ...noBag });
  H[22].p.root.scale.setScalar(0.5);

  // ---------- pose everyone (people are reset each frame) ----------
  const handPt = (p, side, d = 0.32, h = 0.02) => rel(p, d, side === 'R' ? 0.22 : -0.22, h);
  const all = (tv) => {
    for (let i = 0; i < HL.N; i++) {
      const h = H[i], ry = HL.RY(i);
      if (h.seat) { const q = at(i, h.seat.dx, h.seat.dz); seatAt(h.p, q.x, q.z, ry, HL.TOP + h.seat.y, tv, i + 1, h.s); continue; }
      const q = at(i, h.dx, h.dz); stand(h.p, q.x, q.z, ry, tv, i + 1, h.s, HL.TOP);
    }
    // the two Lauras, the balloon on Laura 1's string
    { const q = at(7, -0.3, 0.05); stand(laura2, q.x, q.z, HL.RY(7) - 0.2, tv, 40, JOY, HL.TOP); const p = H[7].p; p.root.updateMatrixWorld(true); const hd = handPt(p, 'L', 0.22, 0.25); balloon.position.copy(hd).add(V(0, 1.13 + 0.03 * Math.sin(tv * 1.3), 0)); p.set({ handL: 'grip' }); p.reach('L', hd); }
    // the carrot with the ring, the ticket, the four tickets: held up in the right hand
    for (const [i, obj, d, hgt] of [[12, carrot, 0.3, 0.18], [16, ticket, 0.32, 0.2]]) { const p = H[i].p; p.root.updateMatrixWorld(true); const hd = handPt(p, 'R', d, hgt); obj.position.copy(hd).add(V(0, obj === carrot ? 0.12 : 0.08, 0)); obj.rotation.set(0, HL.RY(i), obj === carrot ? 0.25 : 0); p.set({ handR: 'grip' }); p.reach('R', hd); }
    { const p = H[25].p; p.root.updateMatrixWorld(true); const hd = handPt(p, 'R', 0.3, 0.2); fan.forEach((t, k) => { t.position.copy(hd).add(V(0, 0.07, 0)).addScaledVector(rightOf(p), 0.04 * (k - 1.5)); t.rotation.set(0, HL.RY(25), 0.25 * (k - 1.5)); }); p.set({ handR: 'grip' }); p.reach('R', hd); }
    // the second cave boy
    { const q = at(29, -0.25, 0.15); stand(boy2, q.x, q.z, HL.RY(29) + 0.25, tv, 41, JOY, HL.TOP); }
  };
  const cast = (tv, i) => { all(tv); K.h = H[i].p; K.face = face(K.h); };
  const camH = (i, d, side = 0, up = 0, lens = 26, fstop = 3) => { const p = H[i].p, f = face(p), k = Math.max(0.55, p.root.scale.x); d *= k; side *= k; up *= k; return { pos: front(p, d, side, up), look: f.clone().add(V(0, -0.1, 0)), lens, focus: f, fstop }; };
  const aisle = (z, y, lz, ly = 1.2, lens = 24, fstop = 6) => ({ pos: V(0, y, z), look: V(0, ly, lz), lens, focus: V(0, ly, lz), fstop });

  // ---------- shots ----------
  const { shot } = ctx;
  // ===== HOOK "Thirty days.": the doorway, the long hall of plinths
  shot(-1, 1.34, 'hall', 'hall', (tv) => all(tv), () => aisle(5.2, 1.6, -20, 1.0), { zm: { preset: 'drift' } });
  // "Thirty true stories.": up to the ceiling, all the plinths in two rows
  shot(1.34, 3.04, 'hall', 'hall', (tv) => all(tv), () => ({ ...aisle(1.7, 4.2, -24, 0.2, 22, 8), pos: V(0.9, 4.2, 1.7) }), { zm: { preset: 'craneUp', dist: 0.6 } });
  // "So who was the luckiest of them all?": low along the plinths, the number plates passing
  shot(3.04, 5.56, 'hall', 'hall', (tv) => all(tv), () => ({ pos: V(-0.6, 0.35, 3.2), look: V(-1.2, 0.5, -6), lens: 24, focus: HL.P(2), fstop: 5 }), { zm: { preset: 'pullReveal', dolly: -0.2 } });
  // Day 1: tsutomu yamaguchi
  shot(5.56, 8.36, 'hall', 'hall', (tv) => cast(tv, 0), () => camH(0, 1.7, 0.35, 0.1, 28, 2.6), { zm: { preset: 'pushFace' } });
  // Day 2: vesna vulovic
  shot(8.36, 10.92, 'hall', 'hall', (tv) => cast(tv, 1), () => camH(1, 2.1, -0.55, 0.05, 26, 3), { zm: { preset: 'slideFaces' } });
  // Day 3: violet jessop
  shot(10.92, 14.76, 'hall', 'hall', (tv) => cast(tv, 2), () => camH(2, 2.3, 0.45, 0.3, 24, 3.5), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // Day 4: roy sullivan
  shot(14.76, 17.42, 'hall', 'hall', (tv) => cast(tv, 3), () => camH(3, 1.9, 0.25, 0.15, 26, 3), { zm: { preset: 'orbitHero', orbit: 18 } });
  // Day 5: harrison okene
  shot(17.42, 19.76, 'hall', 'hall', (tv) => cast(tv, 4), () => camH(4, 2.5, -0.5, 0.4, 24, 4), { zm: { preset: 'drift' } });
  // Day 6: nicholas alkemade
  shot(19.76, 22.20, 'hall', 'hall', (tv) => cast(tv, 5), () => camH(5, 2.0, 0.3, 0.15, 24, 3.5), { zm: { preset: 'craneUp', dist: 1.5 } });
  // Day 7: ann hodges
  shot(22.20, 25.10, 'hall', 'hall', (tv) => cast(tv, 6), () => camH(6, 1.7, 0.35, 0.1, 28, 2.6), { zm: { preset: 'pushFace' } });
  // Day 8: laura and laura
  shot(25.10, 27.24, 'hall', 'hall', (tv) => cast(tv, 7), () => camH(7, 2.1, -0.55, 0.05, 26, 3), { zm: { preset: 'slideFaces' } });
  // Day 9: flight 1549
  shot(27.24, 29.96, 'hall', 'hall', (tv) => cast(tv, 8), () => camH(8, 2.3, 0.45, 0.3, 24, 3.5), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // Day 10: apollo 13
  shot(29.96, 32.54, 'hall', 'hall', (tv) => cast(tv, 9), () => camH(9, 1.9, 0.25, 0.15, 26, 3), { zm: { preset: 'orbitHero', orbit: 18 } });
  // Day 11: stanislav petrov
  shot(32.54, 35.06, 'hall', 'hall', (tv) => cast(tv, 10), () => camH(10, 2.5, -0.5, 0.4, 24, 4), { zm: { preset: 'drift' } });
  // Day 12: the 33 miners
  shot(35.06, 37.12, 'hall', 'hall', (tv) => cast(tv, 11), () => camH(11, 2.0, 0.3, 0.15, 24, 3.5), { zm: { preset: 'craneUp', dist: 1.5 } });
  // Day 13: lena pahlsson
  shot(37.12, 38.72, 'hall', 'hall', (tv) => cast(tv, 12), () => camH(12, 1.7, 0.35, 0.1, 28, 2.6), { zm: { preset: 'pushFace' } });
  // Day 14: michael packard
  shot(38.72, 40.50, 'hall', 'hall', (tv) => cast(tv, 13), () => camH(13, 2.1, -0.55, 0.05, 26, 3), { zm: { preset: 'slideFaces' } });
  // Day 15: charles joughin
  shot(40.50, 42.44, 'hall', 'hall', (tv) => cast(tv, 14), () => camH(14, 2.3, 0.45, 0.3, 24, 3.5), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // Day 16: juliane koepcke
  shot(42.44, 44.54, 'hall', 'hall', (tv) => cast(tv, 15), () => camH(15, 1.9, 0.25, 0.15, 26, 3), { zm: { preset: 'orbitHero', orbit: 18 } });
  // Day 17: jimmie smith
  shot(44.54, 46.66, 'hall', 'hall', (tv) => cast(tv, 16), () => camH(16, 2.5, -0.5, 0.4, 24, 4), { zm: { preset: 'drift' } });
  // Day 18: flight 5390
  shot(46.66, 48.86, 'hall', 'hall', (tv) => cast(tv, 17), () => camH(17, 2.0, 0.3, 0.15, 24, 3.5), { zm: { preset: 'craneUp', dist: 1.5 } });
  // Day 19: poon lim
  shot(48.86, 51.28, 'hall', 'hall', (tv) => cast(tv, 18), () => camH(18, 1.7, 0.35, 0.1, 28, 2.6), { zm: { preset: 'pushFace' } });
  // Day 20: joan murray
  shot(51.28, 54.22, 'hall', 'hall', (tv) => cast(tv, 19), () => camH(19, 2.1, -0.55, 0.05, 26, 3), { zm: { preset: 'slideFaces' } });
  // Day 21: saroo brierley
  shot(54.22, 57.00, 'hall', 'hall', (tv) => cast(tv, 20), () => camH(20, 2.3, 0.45, 0.3, 24, 3.5), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // Day 22: shackleton's crew
  shot(57.00, 58.54, 'hall', 'hall', (tv) => cast(tv, 21), () => camH(21, 1.9, 0.25, 0.15, 26, 3), { zm: { preset: 'orbitHero', orbit: 18 } });
  // Day 23: jessica mcclure
  shot(58.54, 59.76, 'hall', 'hall', (tv) => cast(tv, 22), () => camH(22, 2.5, -0.5, 0.4, 24, 4), { zm: { preset: 'drift' } });
  // Day 24: michael holmes
  shot(59.76, 61.24, 'hall', 'hall', (tv) => cast(tv, 23), () => camH(23, 2.0, 0.3, 0.15, 24, 3.5), { zm: { preset: 'craneUp', dist: 1.5 } });
  // Day 25: jose salvador alvarenga
  shot(61.24, 63.54, 'hall', 'hall', (tv) => cast(tv, 24), () => camH(24, 1.7, 0.35, 0.1, 28, 2.6), { zm: { preset: 'pushFace' } });
  // Day 26: joan ginther
  shot(63.54, 65.08, 'hall', 'hall', (tv) => cast(tv, 25), () => camH(25, 2.1, -0.55, 0.05, 26, 3), { zm: { preset: 'slideFaces' } });
  // Day 27: beck weathers
  shot(65.08, 67.46, 'hall', 'hall', (tv) => cast(tv, 26), () => camH(26, 2.3, 0.45, 0.3, 24, 3.5), { zm: { preset: 'pullReveal', dolly: -0.15 } });
  // Day 28: steven callahan
  shot(67.46, 69.46, 'hall', 'hall', (tv) => cast(tv, 27), () => camH(27, 1.9, 0.25, 0.15, 26, 3), { zm: { preset: 'orbitHero', orbit: 18 } });
  // Day 29: alcides moreno
  shot(69.46, 71.40, 'hall', 'hall', (tv) => cast(tv, 28), () => camH(28, 2.5, -0.5, 0.4, 24, 4), { zm: { preset: 'drift' } });
  // Day 30: the thai cave boys
  shot(71.40, 73.74, 'hall', 'hall', (tv) => cast(tv, 29), () => camH(29, 2.0, 0.3, 0.15, 24, 3.5), { zm: { preset: 'craneUp', dist: 1.5 } });
  // ===== "So who was the luckiest?": high over the hall, all thirty at once
  shot(73.74, 75.38, 'hall', 'hall', (tv) => all(tv), () => ({ ...aisle(-40, 2.9, -44, 0.6, 20, 10), pos: V(1.6, 2.9, -27.5) }), { zm: { preset: 'pullReveal', dolly: -0.15, crane: 0 } });
  // "Pick a number... and tell me below.": low by the plates of the last ones
  shot(75.38, 76.98, 'hall', 'hall', (tv) => all(tv), () => ({ pos: V(0.3, 0.9, HL.Z(26) + 1), look: V(1.3, 1.0, HL.Z(29)), lens: 22, focus: HL.P(28), fstop: 4 }), { zm: { preset: 'slideFaces', slide: 0.12 } });
  // "And the twist?": whip down the hall to its far end
  shot(76.98, 78.64, 'hall', 'dusk', (tv) => all(tv), () => aisle(HL.Z(29), 1.4, HL.Z(35), 0.8, 24, 5), { zm: { preset: 'whipTo' } });
  // "There are many more true stories like these.": the six empty plinths with their "?" plates
  shot(78.64, 81.12, 'hall', 'dusk', (tv) => all(tv), () => ({ pos: V(0.2, 0.9, HL.Z(30) + 0.8), look: V(-1.0, 0.45, HL.Z(33)), lens: 24, focus: HL.P(31), fstop: 4 }), { zm: { preset: 'drift' } });
  // "Season two is coming.": up and back, the whole hall, the window light
  shot(81.12, 82.8, 'hall', 'dusk', (tv) => all(tv), () => ({ ...aisle(HL.Z(28), 3.0, HL.Z(35) - 4, 1.8, 22, 8), pos: V(1.2, 3.0, HL.Z(28)) }), { zm: { preset: 'craneUp', dist: 1 } });

  const CARDS = [[1.34, 3.04, '30 TRUE STORIES'], [81.12, 82.8, 'SEASON 2']];
  const LOWER = [
    { s: 5.56, e: 8.31, text: "TSUTOMU YAMAGUCHI", sub: 'DAY 1' },
    { s: 8.36, e: 10.87, text: "VESNA VULOVIC", sub: 'DAY 2' },
    { s: 10.92, e: 14.71, text: "VIOLET JESSOP", sub: 'DAY 3' },
    { s: 14.76, e: 17.37, text: "ROY SULLIVAN", sub: 'DAY 4' },
    { s: 17.42, e: 19.71, text: "HARRISON OKENE", sub: 'DAY 5' },
    { s: 19.76, e: 22.15, text: "NICHOLAS ALKEMADE", sub: 'DAY 6' },
    { s: 22.20, e: 25.05, text: "ANN HODGES", sub: 'DAY 7' },
    { s: 25.10, e: 27.19, text: "LAURA AND LAURA", sub: 'DAY 8' },
    { s: 27.24, e: 29.91, text: "FLIGHT 1549", sub: 'DAY 9' },
    { s: 29.96, e: 32.49, text: "APOLLO 13", sub: 'DAY 10' },
    { s: 32.54, e: 35.01, text: "STANISLAV PETROV", sub: 'DAY 11' },
    { s: 35.06, e: 37.07, text: "THE 33 MINERS", sub: 'DAY 12' },
    { s: 37.12, e: 38.67, text: "LENA PAHLSSON", sub: 'DAY 13' },
    { s: 38.72, e: 40.45, text: "MICHAEL PACKARD", sub: 'DAY 14' },
    { s: 40.50, e: 42.39, text: "CHARLES JOUGHIN", sub: 'DAY 15' },
    { s: 42.44, e: 44.49, text: "JULIANE KOEPCKE", sub: 'DAY 16' },
    { s: 44.54, e: 46.61, text: "JIMMIE SMITH", sub: 'DAY 17' },
    { s: 46.66, e: 48.81, text: "FLIGHT 5390", sub: 'DAY 18' },
    { s: 48.86, e: 51.23, text: "POON LIM", sub: 'DAY 19' },
    { s: 51.28, e: 54.17, text: "JOAN MURRAY", sub: 'DAY 20' },
    { s: 54.22, e: 56.95, text: "SAROO BRIERLEY", sub: 'DAY 21' },
    { s: 57.00, e: 58.49, text: "SHACKLETON'S CREW", sub: 'DAY 22' },
    { s: 58.54, e: 59.71, text: "JESSICA MCCLURE", sub: 'DAY 23' },
    { s: 59.76, e: 61.19, text: "MICHAEL HOLMES", sub: 'DAY 24' },
    { s: 61.24, e: 63.49, text: "JOSE SALVADOR ALVARENGA", sub: 'DAY 25' },
    { s: 63.54, e: 65.03, text: "JOAN GINTHER", sub: 'DAY 26' },
    { s: 65.08, e: 67.41, text: "BECK WEATHERS", sub: 'DAY 27' },
    { s: 67.46, e: 69.41, text: "STEVEN CALLAHAN", sub: 'DAY 28' },
    { s: 69.46, e: 71.35, text: "ALCIDES MORENO", sub: 'DAY 29' },
    { s: 71.40, e: 73.69, text: "THE THAI CAVE BOYS", sub: 'DAY 30' }
  ];
  return ctx.finish({ SETS, PROPS: [], LIGHTS, CARDS, LOWER });
}
