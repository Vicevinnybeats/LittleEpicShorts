// Day 3 (v5: v4 + boat fixes: nobody sits inside another passenger, the jump goes over the side; owner 18 Dec)
// Day 3 RE-HOOK REMAKE (ep3r): ep3.js + an edit list (cut one flat line, three true re-hook lines with their own shots).
// Old shot times stay as they were; renderAt maps the new timeline onto them (ep3r_edl.js). Day 3 (~84 s): "She was on the Titanic. And she survived." Violet Jessop: Olympic-Hawke 1911, Titanic 1912,
// Britannic 1916. 3D toon characters (person.js), dressed 3D sets (sets_ep3.js, textures.js).
// No-victims rule: only living, calm people are shown; ships are seen from afar when they sink.
// Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
import { zelvaMove } from './zcam.js';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U } from './toon.js';
import { makeSky2 } from './sets_ep2.js';
import { makeSeaSet, makeBigBerg, makeDeck, makeCorridor, makeDock, makeWard, makePampas, makeMapDesk3, makeUnder, seaY, atl, PLACES, floatBoat, oceanHoles } from './sets_ep3.js';

const W = 1080, H = 1920;
const O = 0.3;
import { EDL, n2o, o2n, NEW_DUR } from './ep3r4_edl.js';
const DURATION = 84.6; // old timeline
export { NEW_DUR as DURATION };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);

// light presets (key dir, colours, fog, tint, sky [low, mid, top], sun, ocean preset)
const LIGHTS = {
  day: { key: [0.5, 0.6, 0.4], keyC: [1, 0.96, 0.88], shade: [0.58, 0.66, 0.8], rim: [1, 0.9, 0.75], fog: '#dbe7ee', dens: 0.0009, tint: [1, 1, 1], sky: ['#eef3f4', '#a9cbe0', '#4f86b0'], sun: [0.5, 0.45, -0.7], sea: 'day' },
  night: { key: [-0.4, 0.7, -0.3], keyC: [0.62, 0.7, 0.9], shade: [0.2, 0.26, 0.4], rim: [0.6, 0.75, 1], fog: '#0b1424', dens: 0.0016, tint: [1, 1, 1], sky: ['#1a2a46', '#0c1528', '#04070f'], sun: [0, -1, 0], sea: 'night', stars: true },
  nightBoat: { key: [0.3, 0.6, 0.6], keyC: [1, 0.78, 0.5], shade: [0.22, 0.28, 0.44], rim: [0.6, 0.75, 1], fog: '#0b1424', dens: 0.0016, tint: [1, 1, 1], sky: ['#1a2a46', '#0c1528', '#04070f'], sun: [0, -1, 0], sea: 'night', stars: true },
  dawn: { key: [-0.6, 0.35, -0.6], keyC: [1, 0.8, 0.64], shade: [0.46, 0.5, 0.7], rim: [1, 0.72, 0.55], fog: '#e2c7bc', dens: 0.0011, tint: [1, 0.98, 0.96], sky: ['#f6c9a6', '#c4b6c8', '#5f6f98'], sun: [-0.6, 0.06, -1], sea: 'dawn' },
  aegean: { key: [0.4, 0.7, 0.3], keyC: [1, 0.95, 0.84], shade: [0.55, 0.65, 0.8], rim: [1, 0.9, 0.7], fog: '#e6eef0', dens: 0.0006, tint: [1, 1, 1], sky: ['#f4f2e8', '#9fd0e6', '#2f78b0'], sun: [0.4, 0.5, -0.8], sea: 'aegean' },
  under: { key: [0.1, 1, 0.2], keyC: [0.75, 0.95, 1], shade: [0.2, 0.36, 0.48], rim: [0.6, 0.9, 1], fog: '#1f5a70', dens: 0.06, tint: [0.85, 1, 1.05], clear: '#1f5a70' },
  inside: { key: [0.4, 0.8, 0.4], keyC: [1, 0.9, 0.74], shade: [0.55, 0.5, 0.56], rim: [1, 0.82, 0.6], fog: '#5a4030', dens: 0.03, tint: [1, 1, 1], clear: '#3a2a22' },
  ward: { key: [0.5, 0.75, 0.4], keyC: [1, 0.98, 0.94], shade: [0.62, 0.7, 0.74], rim: [1, 0.92, 0.8], fog: '#e6ece6', dens: 0.02, tint: [1, 1, 1], sky: ['#eef3f4', '#a9cbe0', '#4f86b0'], sea: 'aegean' },
  quay: { key: [-0.5, 0.6, 0.5], keyC: [1, 0.95, 0.86], shade: [0.55, 0.6, 0.74], rim: [1, 0.86, 0.66], fog: '#dfe3e0', dens: 0.003, tint: [1, 1, 1], sky: ['#eceee8', '#b9cdd8', '#6f94b4'], sun: [-0.5, 0.5, 0.6], sea: 'day' },
  pampas: { key: [0.6, 0.55, 0.45], keyC: [1, 0.92, 0.78], shade: [0.6, 0.6, 0.74], rim: [1, 0.85, 0.6], fog: '#f0dfc0', dens: 0.002, tint: [1, 1, 1], sky: ['#f8e6c4', '#b8d4e0', '#5f90bc'], sun: [0.6, 0.3, -0.8] },
  desk: { key: [-0.5, 0.75, 0.4], keyC: [1, 0.94, 0.82], shade: [0.6, 0.6, 0.72], rim: [1, 0.85, 0.65], fog: '#3a2a22', dens: 0.0, tint: [1, 1, 1], clear: '#2a1e18' },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.03, 5000);
  await document.fonts.load('900 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(2.6); scene.add(sky);

  // ---------- sets ----------
  const sea = makeSeaSet(); scene.add(sea.group);
  // QA 2026-12-15: real-size icebergs (makeIceberg's lumps were pebble-size): same places, makeBigBerg shapes
  { const old = sea.bergs.children.slice(); old.forEach((o) => sea.bergs.remove(o)); sea.berg = makeBigBerg(3, 24); sea.bergs.add(sea.berg);
    old.slice(1).forEach((o, i) => { const b = makeBigBerg(10 + i, 12 + (i % 3) * 10, 4); b.position.copy(o.position); sea.bergs.add(b); }); }
  const deck = makeDeck(); scene.add(deck.group);
  const corr = makeCorridor(); scene.add(corr.group);
  const dock = makeDock(); scene.add(dock.group);
  const ward = makeWard(); scene.add(ward.group);
  const pampas = makePampas(); scene.add(pampas.group);
  const desk = makeMapDesk3(); scene.add(desk.group);
  const under = makeUnder(); scene.add(under.group);
  const SETS = { sea: sea.group, deck: deck.group, corr: corr.group, dock: dock.group, ward: ward.group, pampas: pampas.group, desk: desk.group, under: under.group };
  const OCEANS = [sea.ocean, deck.ocean, corr.sea, dock.sea, ward.sea];

  // ---------- people ----------
  const vio = makePerson('violet');
  const vioC = makePerson('violetCoat');
  const vioN = makePerson('violetNurse');
  const vioW = makePerson('violetWet');
  const off = makePerson('officer');
  const mom = makePerson('mother');
  const sav1 = makePerson('seaman'), sav2 = makePerson('mate'); // v3: the two sailors who haul her out (real hands, IK)
  const PEOPLE = { vio, vioC, vioN, vioW, off, mom, sav1, sav2 };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0 };
  const place = (p, x, y, z, ry = 0, rx = 0, rz = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, rz); };
  const blinkAt = (tv, seed) => { const ph = (tv + seed * 1.37) % 3.3; return bump(ph, 0.1, 0.08); };
  const front = (p, d, side = 0, up = 0) => { const a = p.root.rotation.y; return p.point('face').add(V(Math.sin(a) * d + Math.cos(a) * side, up, Math.cos(a) * d - Math.sin(a) * side)); };
  const face = (p) => p.point('face'), head = (p) => p.point('head'), chest = (p) => p.point('chest');
  // hold the baby bundle in both arms at the chest
  // v3 (owner 17 Dec: hands must really hold things): both hands ON the bundle (IK), under its body and its head
  const handsOn = (p, c, half = 0.12, dy = -0.09) => { const r = V(-1, 0, 0).applyQuaternion(p.root.quaternion); p.reach('R', c.clone().addScaledVector(r, half).add(V(0, dy, 0)), { quiet: true }); p.reach('L', c.clone().addScaledVector(r, -half).add(V(0, dy, 0)), { quiet: true }); };
  const holdBaby = (p, b, tv = 0) => { p.set({ armR: 0.55, elbowR: 1.2, armL: 0.55, elbowL: 1.2, crossR: 0.55, crossL: 0.55, handR: 'relax', handL: 'relax' }); const c = p.point('chest'); const fwd = V(0, -0.16 + Math.sin(tv * 3.1) * 0.012, 0.22).applyQuaternion(p.root.quaternion); b.visible = true; b.position.copy(c).add(fwd); b.rotation.set(0, p.root.rotation.y, 0.15 + Math.sin(tv * 3.1) * 0.06); b.updateMatrixWorld(true); p.reach('R', b.localToWorld(V(-0.13, -0.11, 0.01)), { quiet: true }); p.reach('L', b.localToWorld(V(0.15, -0.09, 0)), { quiet: true }); };

  const post = makePost(renderer, W, H);
  // LOOK v2 (owner 17 Dec): brighter, richer colour, soft vignette, stronger rim + soft highlight spots
  post.fin.uniforms.uExpo.value = 1.07; post.fin.uniforms.uSat.value = 1.15; post.fin.uniforms.uVig.value = 0.84;
  LIGHT_U.uRimAmt.value = 0.34; LIGHT_U.uGloss.value = 0.16;

  // ---------- captions + title cards ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [0.75, 1.65, 'TITANIC'], [4.2, 5.6, 'NOT THE ONLY ONE'], [7.6, 10.2, 'ARGENTINA, 1887'], [14.1, 15.5, '1911'], [16.0, 18.7, 'OLYMPIC'],
    [20.4, 21.7, 'HMS HAWKE'], [23.6, 25.3, 'STILL AFLOAT'], [27.2, 28.9, 'APRIL 1912'], [32.1, 33.3, 'TITANIC'], [33.4, 34.6, '4 NIGHTS LATER'],
    [43.6, 45.4, 'CARPATHIA'], [49.3, 50.8, 'WORLD WAR I'], [53.1, 55.5, 'BRITANNIC'], [55.6, 57.1, 'NOVEMBER 1916'], [58.9, 61.3, 'UNDER AN HOUR'],
    [70.8, 71.9, '3 SISTER SHIPS'], [71.9, 73.0, '3 DISASTERS'], [76.3, 78.5, 'MISS UNSINKABLE'], [79.1, 79.7, 'LUCK?'], [79.8, 80.8, 'MIRACLE?'],
  ].map(([s, e, text]) => ({ s: o2n(s + O, 'start'), e: o2n(e + O, 'end'), text })).filter((c) => c.e - c.s > 0.3);
  const LOWER = [{ s: 25.35 + O, e: 27.1 + O, text: 'VIOLET JESSOP', sub: 'STEWARDESS, LATER A WAR NURSE' }].map((l) => ({ ...l, s: o2n(l.s, 'start'), e: o2n(l.e, 'end') }));
  let capKey = '';
  function drawText(t) {
    const ch = capChunks.find((c) => t >= c.s && t < c.e);
    const cd = CARDS.find((c) => t >= c.s && t < c.e);
    const lo = LOWER.find((c) => t >= c.s && t < c.e);
    const pop = ch ? Math.min(1, (t - ch.s) / 0.12) : 1;
    const cpop = cd ? Math.min(1, (t - cd.s) / 0.16) : 1;
    const lpop = lo ? Math.min(1, (t - lo.s) / 0.3) : 1;
    const key = (ch ? ch.text + pop.toFixed(2) : '') + '|' + (cd ? cd.text + cpop.toFixed(2) : '') + '|' + (lo ? lo.text + lpop.toFixed(2) : '');
    if (key === capKey) return;
    capKey = key;
    const g = post.capCanvas.getContext('2d');
    g.clearRect(0, 0, W, H);
    g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (ch) {
      const size = 92 * (1.15 - 0.15 * pop);
      g.font = `900 ${size}px Poppins`;
      const tx = ch.text.replace(/[.,:]$/, '');
      const k = Math.min(1, 980 / (g.measureText(tx).width + 20));
      g.save(); g.translate(W / 2, H * 0.78); g.scale(k, k);
      g.fillStyle = 'rgba(15,20,26,0.55)'; g.fillText(tx, 6, 9);
      g.lineWidth = 16; g.strokeStyle = PAL.ink; g.strokeText(tx, 0, 0);
      g.fillStyle = PAL.butter; g.fillText(tx, 0, 0);
      g.restore();
    }
    if (cd) {
      g.save(); g.translate(W / 2, H * 0.17); g.rotate(-0.035); const sc = 1.25 - 0.25 * expoOut(cpop); g.scale(sc, sc);
      g.font = '900 104px Poppins'; const w = g.measureText(cd.text).width;
      const k = Math.min(1, 900 / (w + 68)); g.scale(k, k);
      g.fillStyle = PAL.ink; g.fillRect(-w / 2 - 34, -72, w + 68, 144);
      g.fillStyle = PAL.tangerine; g.fillRect(-w / 2 - 34, 56, w + 68, 16);
      g.fillStyle = PAL.cream; g.fillText(cd.text, 0, 4);
      g.restore();
    }
    if (lo) {
      const x = 70 - (1 - expoOut(lpop)) * 400, y = H * 0.635;
      g.textAlign = 'left'; g.font = '900 64px Poppins'; const w = g.measureText(lo.text).width;
      g.fillStyle = PAL.ink; g.fillRect(x - 24, y - 52, w + 48, 104);
      g.fillStyle = PAL.tangerine; g.fillRect(x - 24, y - 52, 12, 104);
      g.fillStyle = PAL.cream; g.fillText(lo.text, x, y + 2);
      g.font = '900 36px Poppins'; const w2 = g.measureText(lo.sub).width;
      g.fillStyle = PAL.butter; g.fillRect(x - 24, y + 52, w2 + 48, 56); g.fillStyle = PAL.ink; g.fillText(lo.sub, x, y + 82);
    }
    post.capTex.needsUpdate = true;
  }

  // ---------- staging helpers ----------
  const L = sea.liner, HS = sea.hospital, WS = sea.warship, RS = sea.rescue;
  let nightState = null;
  const setNight = (b) => { if (nightState !== b) { L.userData.setNight(b); nightState = b; } };
  // ship sailing along -z at speed sp (m/s) from z0
  const sail = (ship, x, z0, sp, tv, ry = 0) => { ship.visible = true; ship.position.set(x, 0, z0 - sp * tv); ship.rotation.set(0, ry, 0); };
  const props = (ship, tv, sp = 6) => ship.userData.props.forEach((p, i) => (p.rotation.z = tv * sp * (i % 2 ? 1 : -1)));
  // lifeboat on the swell at (x, z), heading ry
  const boatAt = (b, x, z, ry, tv) => floatBoat(b, x, z, ry, tv);
  // a person sitting on thwart i of boat b (side s), facing the stern (+z local) or bow
  const inBoat = (p, b, seat, side, faceBow, extraY = 0) => { const loc = V(side * 0.42, 0.38 - 0.48 + extraY, b.userData.seats[seat] + 0.1); const w = b.localToWorld(loc); p.root.visible = true; p.root.position.copy(w); p.root.rotation.set(b.rotation.x, b.rotation.y + (faceBow ? Math.PI : 0), b.rotation.z); p.set({ sit: 1 }); };
  // v5: hide boat extras that would overlap a main person (world distance on the water plane), undone in renderAt
  const clearAround = (b, p, r = 0.75, side = 0) => { b.updateMatrixWorld(true); const c = p.root.position; b.userData.ex.forEach((e) => { const w = e.getWorldPosition(new THREE.Vector3()); if (Math.hypot(w.x - c.x, w.z - c.z) < r || (side && Math.sign(e.position.x) === side && Math.abs(e.position.z - 0.1) < 1.7)) e.visible = false; }); b.userData.hid2 = true; };
  const hideSea = () => { [L, HS, WS, RS, sea.berg, sea.bergs, sea.isles, sea.tugs, sea.mine, sea.splash, sea.wake, sea.hole, sea.gulls].forEach((o) => (o.visible = false)); sea.boats.forEach((b) => (b.visible = false)); };

  const S = [];
  const shot = (s, e, set, light, cast, cam, extra = {}) => S.push({ s, e, set, light, cast, cam, ...extra });

  // ===== 0 HOOK "She was on the Titanic.": close on Violet in the lifeboat at night, pull back to the far lit ship
  const NB = V(0, 0, 0); // night lifeboat position
  const nightBoat = (tv, withBaby = false) => {
    const b = sea.boats[0]; boatAt(b, NB.x, NB.z, 0.4, tv); b.userData.lamp.position.x = 0.95; b.userData.row(tv, 0.6);
    for (let i = 1; i < 3; i++) boatAt(sea.boats[i], NB.x + 26 * i - 10, NB.z - 30 - i * 22, 0.2 * i, tv);
    // the liner far away, bow down a little, every light on (no people visible at this distance)
    setNight(true); L.visible = true; L.position.set(-260, -4, -620); L.rotation.set(0.05, 1.1, 0.02);
    inBoat(vioC, b, 4, 0, false); vioC.set({ sit: 1, lookX: -0.2, lookY: 0.1, yaw: -0.3, worry: 0.6, brow: 0.2, eyeOpen: 1.05, blink: blinkAt(tv, 2) });
    if (withBaby) holdBaby(vioC, deck.bundle, tv);
    return b;
  };
  shot(-1, 2.75, 'sea', 'nightBoat', (tv, u) => { nightBoat(tv); deck.bundle.visible = false; },
    (tv, u) => { const f = face(vioC); const k = ease(u); const shipC = L.position.clone().add(V(0, 20, 0)); return { pos: lv(front(vioC, 0.6, 0.12, 0.02), front(vioC, 3.0, 0.5, 0.45), k), look: lv(f, f.clone().lerp(shipC, 0.012), k), lens: lerp(38, 30, k), focusMix: ease((u - 0.45) / 0.4), focusA: f, focusB: shipC, fstop: 2.8 }; });
  // 1 "And she survived. But that wasn't even the only disaster.": dawn, the rescue ship arrives; then the map with three ships
  shot(2.75, 4.2, 'sea', 'dawn', (tv, u) => { sail(RS, 60, -420, 3, tv - 2.75, 0.3); RS.position.z = -420 + (tv - 2.75) * 8; for (let i = 0; i < 4; i++) { boatAt(sea.boats[i], -30 + i * 30, -60 - i * 25, 0.6, tv); sea.boats[i].userData.row(tv + i, 1); } sea.bergs.visible = true; sea.berg.visible = false; },
    (tv, u) => ({ pos: V(lerp(-50, -40, u), 5, lerp(40, 30, u)), look: V(40, 8, -380), lens: 32, focus: V(40, 8, -380) }));
  shot(4.2, 5.85, 'desk', 'desk', (tv, u) => { desk.rTit.userData.k(1); desk.rBrit.userData.k(1); desk.rArg.userData.k(0); desk.rTitGhost.userData.k(0); const k = ease(u * 1.6); ['OLYMPIC', 'TITANIC', 'BRITANNIC'].forEach((n, i) => { desk.marks[n].visible = u > 0.15 + i * 0.18; desk.marks[n].scale.setScalar(expoOut((u - 0.15 - i * 0.18) * 5)); }); tokensAt(); },
    (tv, u) => { const c = V(-0.1, 0, -0.5); return { pos: c.clone().add(V(lerp(0.3, 0.0, u), lerp(2.6, 2.2, ease(u)), lerp(1.6, 1.2, u))), look: c, lens: 30, focus: c, roll: lerp(0.05, -0.03, u), fstop: 5.6 }; });
  const tokensAt = () => { [[-1.4, 50.75], [-49.9, 41.7], [24.3, 37.7]].forEach((p, i) => { const q = atl(p); desk.tokens[i].visible = true; desk.tokens[i].position.set(q.x + 0.06, 0.004, q.z + 0.12); }); };
  // 2 "Violet Jessop.": portrait on a sunny deck, lower third
  shot(5.85, 7.3, 'deck', 'day', (tv, u) => { place(vio, 1.2, 0, 1.0, -Math.PI / 2 - 0.5); vio.set({ yaw: 0.35, lookX: 0.3, lookY: 0.05, eyeOpen: 1.1, brow: 0.2, mouth: 'line', blink: blinkAt(tv, 1) }); deckPeople(tv, 'day'); },
    (tv, u) => { const f = face(vio); return { pos: front(vio, lerp(1.0, 0.85, u), lerp(0.35, 0.2, u), 0.02), look: f.clone().add(V(0, -0.05, 0)), lens: 50, focus: f, fstop: 2.4 }; });
  // 3 "Born in Argentina, to Irish parents.": the pampas ranch, a family by the house, sheep, wind pump
  shot(7.3, 10.35, 'pampas', 'pampas', (tv, u) => { pampas.wheel.rotation.z = tv * 2.2; pampas.family.forEach((e, i) => { e.userData.arms[i ? 0 : 1].rotation.x = -0.3 - Math.sin(tv * 3 + i) * 0.1; }); },
    (tv, u) => ({ pos: V(lerp(6, 2, ease(u)), lerp(2.2, 1.6, u), lerp(14, 10, ease(u))), look: V(-5, 2.2, -6), lens: 30, focus: V(-6, 1.5, -4), fstop: 4 }));
  // 4 "She works as a stewardess on giant ocean liners.": the corridor, Violet carries a tray past passengers
  shot(10.35, 14.1, 'corr', 'inside', (tv, u) => { const z = lerp(4, -0.5, u); place(vio, -0.2, 0, z, Math.PI); vio.set({ walk: z * 2.1, walkAmt: 1, armR: 0.75, elbowR: 1.45, armL: 0.75, elbowL: 1.45, lookX: 0.1, eyeOpen: 1.05, mouth: 'line', blink: blinkAt(tv, 4) }); const hr = vio.point('handR'), hl = vio.point('handL'); corr.tray.visible = true; corr.tray.position.copy(hr).lerp(hl, 0.5).add(V(0, 0.04, -0.05)); corrPeople(tv); },
    (tv, u) => { const f = face(vio); return { pos: V(lerp(0.55, 0.45, u), 1.55, f.z - lerp(2.3, 1.6, ease(u))), look: f.clone().add(V(0, -0.15, 0)), lens: 32, focus: f, fstop: 2.8 }; });
  // 5 "1911.": the Olympic sails out, low on the water, the hull slides past
  shot(14.1, 15.5, 'sea', 'day', (tv, u) => { sail(L, 0, 40, 9, tv - 14.1); props(L, tv); setNight(false); sea.wake.visible = true; sea.wake.position.copy(L.position); sea.gulls.visible = true; tugsAt(tv); },
    (tv, u) => { const p = L.position; return { pos: p.clone().add(V(lerp(70, 62, u), 4, lerp(-40, 10, u))), look: p.clone().add(V(0, 22, -20)), lens: 24, focus: p.clone().add(V(14, 10, 0)), fstop: 8 }; });
  const tugsAt = (tv) => { sea.tugs.visible = true; sea.tugs.children.forEach((t, i) => { t.visible = true; t.position.set(L.position.x + (i - 1) * 40 + 30, 0, L.position.z - 120 + i * 90); t.rotation.y = 0.1 * i; }); };
  // 6 "She's on the Olympic, the biggest ship in the world.": high orbit over the liner + wake + gulls
  shot(15.5, 18.75, 'sea', 'day', (tv, u) => { sail(L, 0, 40, 9, tv - 14.1); props(L, tv); setNight(false); sea.wake.visible = true; sea.wake.position.copy(L.position); sea.gulls.visible = true; },
    (tv, u) => { const p = L.position; const a = lerp(0.6, 1.4, ease(u)); return { pos: p.clone().add(V(Math.cos(a) * 260, lerp(120, 70, u), Math.sin(a) * 260)), look: p.clone().add(V(0, 10, 0)), lens: 32, focus: p, fstop: 11 }; });
  // 7 "It collides with a warship,": the grey cruiser closes in on the liner's side (low over the water)
  const HAWK = (tv) => { const k = clamp01((tv - 18.75) / 2.1); WS.visible = true; WS.position.set(lerp(170, 30, k), 0, lerp(150, 100, k)); WS.rotation.set(0, Math.PI / 2 - 0.55, 0); };
  shot(18.75, 20.4, 'sea', 'day', (tv, u) => { L.visible = true; L.position.set(0, 0, 0); L.rotation.set(0, 0, 0); setNight(false); props(L, tv); HAWK(tv); sea.gulls.visible = true; },
    (tv, u) => ({ pos: V(lerp(150, 140, u), 3.5, lerp(10, 30, u)), look: lv(V(80, 10, 120), WS.position.clone().add(V(0, 8, 0)), 0.6), lens: 30, focus: WS.position, fstop: 8, shake: 0.003 }));
  // 8 "HMS Hawke.": the bow hits the stern quarter, splash + shake
  shot(20.4, 21.75, 'sea', 'day', (tv, u) => { L.visible = true; L.position.set(0, 0, 0); L.rotation.set(0, 0, Math.sin(tv * 8) * 0.004 * bump(tv, 20.85, 0.8)); setNight(false); const k = clamp01((tv - 20.4) / 0.5); WS.visible = true; WS.position.set(lerp(70, 38, ease(k)), 0, 100); WS.rotation.set(0, Math.PI / 2 - 0.55, 0); WS.userData.dent.visible = tv > 20.85; sea.splash.visible = tv > 20.85; const b = clamp01((tv - 20.85) / 1.0); sea.splash.children.forEach((m) => { m.position.set(16, 0, 100).add(m.userData.o.clone().multiplyScalar(4 + b * 14)).add(V(0, b * 6 - b * b * 6, 0)); m.scale.setScalar(2 + b * 4); }); },
    (tv, u) => ({ pos: V(lerp(75, 70, u), 9, lerp(150, 146, u)), look: V(22, 8, 100), lens: 26, focus: V(25, 8, 100), shake: bump(tv, 20.9, 0.5) * 0.06 + 0.004, zoomBlur: bump(tv, 20.85, 0.2) * 0.05 }));
  // 9 "A huge hole in the side.": close on the torn hull plates (dark gash), water slapping
  shot(21.75, 23.55, 'sea', 'day', (tv, u) => { L.visible = true; L.position.set(0, 0, 0); L.rotation.set(0, 0, 0); setNight(false); sea.hole.visible = true; WS.visible = true; WS.position.set(70, 0, 130); WS.rotation.set(0, Math.PI / 2 - 0.9, 0); WS.userData.dent.visible = true; },
    (tv, u) => ({ pos: V(lerp(36, 32, ease(u)), lerp(4, 6, u), lerp(112, 104, ease(u))), look: V(14, 6, 95), lens: 30, focus: V(14.2, 6, 95), fstop: 4 }));
  // 10 "But the Olympic stays afloat.": wide, the liner upright, tugs come alongside
  shot(23.55, 25.3, 'sea', 'day', (tv, u) => { L.visible = true; L.position.set(0, 0, 0); L.rotation.set(0, 0, 0); setNight(false); sea.hole.visible = true; tugsAt(tv); sea.gulls.visible = true; WS.visible = true; WS.position.set(240, 0, 260); WS.rotation.set(0, 0.4, 0); WS.userData.dent.visible = true; },
    (tv, u) => ({ pos: V(lerp(260, 230, u), lerp(60, 50, u), lerp(-160, -120, u)), look: V(0, 10, 20), lens: 30, focus: V(0, 10, 0), fstop: 11 }));
  // 11 "And Violet isn't hurt.": the corridor, she steadies herself on the wall, then breathes out and smiles
  shot(25.3, 27.2, 'corr', 'inside', (tv, u) => { place(vio, 0.55, 0, 1.5, -0.4); const k = ease((u - 0.35) / 0.4); vio.set({ armR: lerp(1.0, 0.2, k), elbowR: lerp(0.4, 0.1, k), crossR: -0.6 * (1 - k), lookX: lerp(0.4, 0, k), eyeOpen: lerp(1.25, 1.0, k), brow: lerp(0.6, 0.15, k), worry: lerp(0.5, 0, k), mouth: k > 0.6 ? 'line' : 'o', mouthOpen: 0.2, blink: blinkAt(tv, 2) }); corrPeople(tv); corr.tray.visible = false; },
    (tv, u) => { const f = face(vio); return { pos: front(vio, lerp(1.25, 1.0, u), lerp(0.4, 0.3, u), 0.02), look: f, lens: 42, focus: f, fstop: 2.4, shake: bump(tv, 25.4, 0.5) * 0.03 }; });
  // 12 "April 1912.": the quay, flags and crowd, the new liner's black hull towering
  shot(27.2, 28.9, 'dock', 'quay', (tv, u) => { crowdWave(tv); },
    (tv, u) => ({ pos: V(lerp(-6, -4, u), lerp(1.8, 2.6, u), lerp(24, 18, ease(u))), look: V(12, lerp(8, 18, ease(u)), -10), lens: 24, focus: V(0, 2, 4), fstop: 5.6 }));
  const crowdWave = (tv) => dock.crowd.forEach((e, i) => { e.userData.arms[i % 2].rotation.x = -2.4 - Math.sin(tv * 6 + i) * 0.4; e.userData.arms[i % 2].rotation.z = (i % 2 ? -1 : 1) * 0.3; });
  // 13 "She joins the Olympic's brand-new sister ship.": Violet walks along the quay with her case, the hull towering behind
  shot(28.9, 32.1, 'dock', 'quay', (tv, u) => { crowdWave(tv); const z = lerp(-5, -1.5, u); place(vioC, 6.2, 0, z, 0.15); vioC.set({ walk: z * 2.4, walkAmt: 1, lookX: 0.5, lookY: 0.25, yaw: 0.3, eyeOpen: 1.1, brow: 0.3, blink: blinkAt(tv, 5) }); },
    (tv, u) => { const f = face(vioC); return { pos: front(vioC, lerp(3.2, 2.6, u), -1.1, 0.1), look: f.clone().add(V(0.9, 0.9, -2)), lens: 26, focus: f, fstop: 3.2 }; });
  // 14 "The Titanic.": crane up the towering hull to the four funnels
  shot(32.1, 33.35, 'dock', 'quay', (tv, u) => { crowdWave(tv); },
    (tv, u) => ({ pos: V(lerp(-2, 0, u), lerp(2, 6, ease(u)), lerp(16, 12, u)), look: V(20, lerp(12, 40, ease(u)), lerp(-10, -30, u)), lens: 22, focus: V(20, 20, -20), fstop: 8 }));
  // 15 "Four nights later...": night, the liner under the stars, lights on, calm sea
  shot(33.35, 34.65, 'sea', 'night', (tv, u) => { sail(L, 0, 40, 10, tv - 33.35); setNight(true); props(L, tv); sea.wake.visible = true; sea.wake.position.copy(L.position); },
    (tv, u) => { const p = L.position; return { pos: p.clone().add(V(lerp(220, 200, u), 30, lerp(-230, -190, u))), look: p.clone().add(V(0, 15, -20)), lens: 30, focus: p, fstop: 11 }; });
  // 16 "it hits an iceberg.": the iceberg looms at the bow, scrape + ice chunks + shake
  shot(34.65, 36.45, 'sea', 'night', (tv, u) => { sail(L, 0, 40, 10, tv - 33.35); setNight(true); props(L, tv); sea.bergs.visible = true; sea.berg.visible = true; sea.berg.position.set(29, 0, L.position.z - 104 + 14 * u); /* QA: bergs group shown (it was hidden, so only the ice-chunk splash showed); berg at the bow beside the splash, x 28 -> 29, z -90+30u -> -104+14u */ sea.berg.rotation.y = 0.6; sea.splash.visible = tv > 35.2; const b = clamp01((tv - 35.2) / 1.2); sea.splash.children.forEach((m) => { m.position.copy(L.position).add(V(16, 0, -100)).add(m.userData.o.clone().multiplyScalar(3 + b * 8)).add(V(0, b * 4 - b * b * 4, 0)); m.scale.setScalar(0.35 + b * 0.6); }); }, /* QA: smaller ice chunks (they read as a pile of balls) */
    (tv, u) => { const p = L.position; return { pos: p.clone().add(V(lerp(60, 50, u), lerp(6, 9, u), -180)), look: p.clone().add(V(14, 14, -100)), lens: 28, focus: p.clone().add(V(20, 10, -100)), fstop: 5.6, shake: bump(tv, 35.3, 0.6) * 0.05 + 0.004 }; });
  // 17 "Violet is ordered into a lifeboat.": boat deck at night, an officer points, she steps toward the boat
  shot(36.45, 38.55, 'deck', 'night', (tv, u) => { place(off, 2.5, 0, 0.6, -Math.PI / 2 - 0.4); off.set({ armR: 1.6, elbowR: 0.1, crossR: -0.5, mouth: 'open', talk: tv, lookX: 0.3, brow: 0.4 }); const k = ease(u); place(vioC, lerp(0.3, 1.5, k), 0, lerp(-0.6, -0.1, k), Math.PI / 2 + 0.4); vioC.set({ walk: tv * 5, walkAmt: 0.7 * (1 - k * 0.6), lookX: -0.2, lookY: 0.1, eyeOpen: 1.15, worry: 0.6, brow: 0.3, blink: blinkAt(tv, 1) }); deckPeople(tv, 'night'); },
    (tv, u) => { const m = face(vioC).clone().lerp(face(off), 0.45); return { pos: m.clone().add(V(lerp(0.6, 0.3, u), lerp(0.3, 0.2, u), lerp(3.4, 2.9, u))), look: m, lens: 30, focus: face(vioC), fstop: 2.8 }; });
  // 18 "She later wrote that an officer put a baby in her arms.": the officer hands her a bundle in the boat
  shot(38.55, 42.15, 'deck', 'night', (tv, u) => { const b = deck.davBoats[1]; b.updateMatrixWorld(true); inBoat(vioC, b, 2, -1, false); vioC.root.rotation.y += Math.PI / 2 - 0.3; vioC.set({ sit: 1, lookX: 0.3, lookY: 0.25, eyeOpen: 1.1, brow: 0.3, worry: 0.3, blink: blinkAt(tv, 3) }); place(off, 4.0, 0, 3.0, -Math.PI / 2 - 0.3 + Math.PI); off.set({ armR: lerp(1.2, 0.9, ease((u - 0.5) / 0.3)), elbowR: 0.6, armL: lerp(1.2, 0.9, ease((u - 0.5) / 0.3)), elbowL: 0.6, crossR: 0.3, crossL: 0.3, lookX: -0.2, lookY: -0.2 }); const k = ease((u - 0.45) / 0.3); if (k < 1) { deck.bundle.visible = true; const a = off.point('handR').lerp(off.point('handL'), 0.5); deck.bundle.position.copy(a.lerp(vioC.point('chest').add(V(0.12, -0.1, 0.1)), k)); if (k > 0.35) handsOn(vioC, deck.bundle.position, 0.13, -0.08); } else holdBaby(vioC, deck.bundle, tv); if (k > 0.6) vioC.set({ lookY: -0.3, pitch: 0.2, brow: 0.2 }); deckPeople(tv, 'night'); },
    (tv, u) => { const f = face(vioC); return { pos: front(vioC, lerp(1.5, 1.2, u), lerp(-0.6, -0.4, u), 0.25), look: f.clone().add(V(0, -0.2, 0)), lens: 34, focus: f, fstop: 2.4 }; });
  // 19 "At dawn, the rescue ship Carpathia picks them up.": dawn, lifeboats row to the one-funnel ship among icebergs
  shot(42.15, 45.45, 'sea', 'dawn', (tv, u) => { RS.visible = true; RS.position.set(40, 0, -260); RS.rotation.set(0, 1.25, 0); sea.bergs.visible = true; sea.berg.visible = false; for (let i = 0; i < 5; i++) { boatAt(sea.boats[i], -40 + i * 22 + (tv - 42) * 0.66, -80 - i * 30 - (tv - 42) * 1.46, -0.42, tv); /* v5 (owner: boats went sideways): bow (-z local) points at the Carpathia and the boat rows bow-first along its own axis */ sea.boats[i].userData.row(tv + i, 1); } inBoat(vioC, sea.boats[0], 4, 0, false); holdBaby(vioC, deck.bundle, tv); vioC.set({ lookX: -0.3, lookY: 0.25, yaw: -0.4, eyeOpen: 1.1, brow: 0.2 }); deck.group.visible = true; deck.group.children.forEach((c) => (c.visible = c === deck.bundle)); },
    (tv, u) => { const b = sea.boats[0].position; return { pos: b.clone().add(V(lerp(-6, -9, u), lerp(2.5, 4, u), lerp(10, 12, u))), look: lv(b.clone().add(V(0, 1.2, 0)), RS.position.clone().add(V(0, 10, 0)), lerp(0.2, 0.5, ease(u))), lens: 30, focus: b, fstop: 5.6 }; });
  // 20 "And a woman grabs the baby...": rescue-ship deck at dawn, a woman rushes in and takes the bundle
  shot(45.45, 47.35, 'deck', 'dawn', (tv, u) => { place(vioC, 0.8, 0, 0, Math.PI / 2); const k = ease((u - 0.35) / 0.3); place(mom, lerp(-1.5, 1.4, ease(u * 1.5)), 0, lerp(0.8, 0.2, u), -Math.PI / 2 + 0.3); mom.set({ walk: tv * 9, walkAmt: 1 - ease(u * 1.5), armR: 1.2, elbowR: 0.6, armL: 1.2, elbowL: 0.6, eyeOpen: 1.2, worry: 0.8, brow: 0.5, mouth: 'line' }); if (k < 0.5) { holdBaby(vioC, deck.bundle, tv); if (k > 0.15) handsOn(mom, deck.bundle.position, 0.12, 0.02); } else { vioC.set({ armR: 0.9, elbowR: 0.6, armL: 0.9, elbowL: 0.6 }); holdBaby(mom, deck.bundle, tv); } vioC.set({ eyeOpen: lerp(1.0, 1.3, k), brow: lerp(0.1, 0.7, k), mouth: k > 0.5 ? 'o' : 'line', mouthOpen: 0.3, lookX: -0.4, blink: blinkAt(tv, 2) }); deckPeople(tv, 'dawn'); },
    (tv, u) => { const m = face(vioC).clone().lerp(face(mom), 0.5); return { pos: m.clone().add(V(lerp(0.2, 0.0, u), 0.2, lerp(3.0, 2.6, u))), look: m, lens: 32, focus: m, fstop: 2.8, zoomBlur: bump(tv, 46.2, 0.2) * 0.03 }; });
  // 21 "and runs off, without a word.": the woman runs away down the deck; Violet stares, arms empty
  shot(47.35, 49.3, 'deck', 'dawn', (tv, u) => { place(vioC, 0.8, 0, 0, Math.PI / 2 + 0.6); vioC.set({ armR: 0.6, elbowR: 0.5, armL: 0.6, elbowL: 0.5, eyeOpen: 1.25, brow: 0.6, worry: 0.6, mouth: 'o', mouthOpen: 0.1, lookX: 0.3, yaw: 0.4, blink: blinkAt(tv, 4) }); const z = lerp(-1, -11, u); place(mom, lerp(1.0, 0.2, u), 0, z, Math.PI); mom.set({ walk: tv * 11, walkAmt: 1.2 }); holdBaby(mom, deck.bundle, tv); deckPeople(tv, 'dawn'); },
    (tv, u) => { const f = face(vioC); return { pos: f.clone().add(V(-0.35, 0.05, 0.75)), look: lv(f, face(mom), 0.35), lens: 36, focusMix: ease((u - 0.1) / 0.5), focusA: f, focusB: face(mom), fstop: 2.0 }; });
  // 22 "Then, World War One.": the map; the route south to the Aegean draws on
  shot(49.3, 50.85, 'desk', 'desk', (tv, u) => { desk.rTit.userData.k(1); desk.rArg.userData.k(0); desk.rTitGhost.userData.k(0); desk.rBrit.userData.k(ease(u)); desk.marks.TITANIC.visible = true; desk.marks.OLYMPIC.visible = true; desk.marks.BRITANNIC.visible = false; tokensAt(); },
    (tv, u) => { const c = atl([10, 42]); return { pos: c.clone().add(V(lerp(-0.4, 0.1, u), lerp(1.6, 1.3, u), lerp(1.2, 0.9, u))), look: c, lens: 30, focus: c, fstop: 4 }; });
  // 23 "Violet joins the third sister ship, the Britannic.": Violet as a nurse on the white ship's deck, Aegean islands
  shot(50.85, 53.85, 'deck', 'aegean', (tv, u) => { place(vioN, 1.6, 0, lerp(1.5, 0.3, u), Math.PI); const st = ease((u - 0.6) / 0.3); vioN.set({ walk: tv * 5, walkAmt: 1 - st, yaw: lerp(0, 0.5, st) + Math.sin(tv * 1.3) * 0.12 * st, lookX: lerp(0.4, -0.1, st), lookY: 0.1 * st, eyeOpen: 1.05, brow: 0.2 + 0.2 * st, blink: blinkAt(tv, 2) }); if (st > 0.05) { const c = vioN.point('chest').add(V(0, -0.38, 0.16 + 0.04 * st).applyQuaternion(vioN.root.quaternion)); handsOn(vioN, c, 0.035 * (2 - st), 0); } deckPeople(tv, 'aegean'); },
    (tv, u) => { const f = face(vioN); return { pos: f.clone().add(V(lerp(1.15, 1.0, u), lerp(-0.2, 0.0, u), lerp(-2.4, -1.6, ease(u)))), look: f.clone().add(V(0.3, -0.2, 0)), lens: 30, focus: f, fstop: 3.2 }; });
  // 24 "Now a hospital ship.": the ward, rows of beds, nurses
  shot(53.85, 55.55, 'ward', 'ward', (tv, u) => { place(vioN, -0.5, 0, lerp(2, 0.5, u), Math.PI); vioN.set({ walk: tv * 5, walkAmt: 1, lookX: -0.4, eyeOpen: 1.0 }); ward.nurses.forEach((n, i) => n.userData.walk(tv * 4 + i, 0.3)); },
    (tv, u) => ({ pos: V(lerp(1.2, 0.8, u), 1.7, lerp(9, 7, ease(u))), look: V(-0.2, 1.1, -4), lens: 24, focus: face(vioN), fstop: 4 }));
  // 25 "November 1916.": the white hospital ship steams through the Aegean islands
  shot(55.55, 57.15, 'sea', 'aegean', (tv, u) => { sail(HS, 0, 200, 9, tv - 55.55); props(HS, tv); sea.isles.visible = true; sea.wake.visible = true; sea.wake.position.copy(HS.position); sea.gulls.visible = true; },
    (tv, u) => { const p = HS.position; return { pos: p.clone().add(V(lerp(-170, -150, u), lerp(30, 24, u), lerp(-160, -120, u))), look: p.clone().add(V(0, 12, 0)), lens: 30, focus: p, fstop: 11 }; });
  // 26 "The Britannic hits a mine.": the mine under the bow, then a white water column + flash
  const MINE = 58.0;
  shot(57.15, 58.95, 'sea', 'aegean', (tv, u) => { sail(HS, 0, 200, 9, tv - 55.55); props(HS, tv); sea.isles.visible = true; const bowP = HS.position.clone().add(V(10, -2, -110)); sea.mine.visible = tv < MINE; sea.mine.position.copy(bowP).add(V(4, Math.sin(tv * 2) * 0.2, 0)); sea.splash.visible = tv > MINE; const b = clamp01((tv - MINE) / 1.0); sea.splash.children.forEach((m) => { m.position.copy(bowP).add(V(4, 0, 0)).add(m.userData.o.clone().multiplyScalar(3 + b * 10)).add(V(0, b * 18 - b * b * 12, 0)); m.scale.setScalar(2 + b * 5); }); },
    (tv, u) => { const p = HS.position.clone().add(V(14, 6, -110)); return { pos: p.clone().add(V(lerp(36, 46, u), lerp(2, 6, u), lerp(30, 40, u))), look: p, lens: 28, focus: p, fstop: 5.6, shake: bump(tv, MINE + 0.1, 0.6) * 0.07 + 0.003, zoomBlur: bump(tv, MINE, 0.25) * 0.06 }; }, { flashRamp: [MINE - 0.05, MINE + 0.05, 0.6], flashOut: [MINE + 0.1, MINE + 0.6] });
  // 27 "It sinks in under an hour.": wide, the ship lists and dips her bow, boats pull away (nobody in the water)
  const sinkPose = (k) => { HS.visible = true; HS.position.set(0, -k * 8, 60); HS.rotation.set(-k * 0.08, 0.3, k * 0.12); };
  shot(58.95, 61.4, 'sea', 'aegean', (tv, u) => { sinkPose(lerp(0.3, 0.6, u)); props(HS, tv, 3); sea.isles.visible = true; for (let i = 1; i < 5; i++) { boatAt(sea.boats[i], 30 + i * 12, -10 + i * 20, 1.2, tv); sea.boats[i].userData.row(tv + i, 1); } },
    (tv, u) => ({ pos: V(lerp(260, 240, u), lerp(40, 34, u), lerp(-120, -100, u)), look: V(0, 5, 40), lens: 30, focus: V(0, 5, 60), fstop: 11 }));
  // 28 "Violet's lifeboat drifts toward the giant propellers.": stern raised, props turning above water, her boat drifting in
  const sternPose = () => { HS.visible = true; HS.position.set(0, -10, 0); HS.rotation.set(-0.25, 0, 0.04); HS.updateMatrixWorld(true); };
  const propW = () => HS.userData.props[0].getWorldPosition(new THREE.Vector3());
  shot(61.4, 64.25, 'sea', 'aegean', (tv, u) => { sternPose(); props(HS, tv, 4); const pw = propW(); const b = sea.boats[0]; boatAt(b, pw.x + lerp(-12.1, -7, u), pw.z + lerp(31.8, 16, u), Math.PI * 0.9, tv); /* v5: drifts along its heading */ inBoat(vioN, b, 2, 1, true); clearAround(b, vioN); vioN.set({ sit: 1, lookY: 0.5, lookX: 0.2, pitch: -0.25, eyeOpen: 1.3, worry: 0.9, brow: 0.6, mouth: 'o', mouthOpen: 0.3, blink: blinkAt(tv, 2) }); },
    (tv, u) => { const f = face(vioN), pw = propW(); return { pos: f.clone().add(V(lerp(-5, -9, u), lerp(1.5, 3, u), lerp(6, 10, u))), look: lv(f, pw, lerp(0.35, 0.6, ease(u))), lens: 28, focusMix: ease(u * 1.5), focusA: f, focusB: pw, fstop: 4, shake: 0.006 }; });
  // 29 "She jumps into the sea.": she leaps from the boat, splash
  shot(64.25, 65.75, 'sea', 'aegean', (tv, u) => { sternPose(); props(HS, tv, 4); const pw = propW(); const b = sea.boats[0]; boatAt(b, pw.x - 7, pw.z + 16, Math.PI * 0.9, tv); b.updateMatrixWorld(true);
    /* v5 (owner: "when she jumps off it's bugging"): she stands up from her seat, steps onto the near gunwale (+x side, toward camera) and dives out over the side. All in boat-local space so she never passes through the hull. */
    const st = ease(clamp01((tv - 64.3) / 0.45)), k = clamp01((tv - 64.75) / 0.6), kk = ease(k);
    const seat = V(0.42, -0.1, 0.1), rail = V(1.05, 0.5, 0.15), out = V(2.9, -0.7, 0.3);
    const loc = k > 0 ? rail.clone().lerp(out, kk).add(V(0, Math.sin(k * Math.PI) * 0.75, 0)) : seat.clone().lerp(rail, st);
    const w = b.localToWorld(loc); place(vioN, w.x, w.y, w.z, b.rotation.y + Math.PI / 2, k > 0 ? kk * 1.4 : st * 0.15);
    vioN.set({ sit: k > 0 ? 0 : 1 - st, knee: k > 0 ? 0.2 * (1 - k) : 0.6 * Math.sin(st * Math.PI), hunch: k > 0 ? 0 : 0.4 * st, armR: k > 0 ? lerp(0.9, 2.7, kk) : 0.9 * st, armL: k > 0 ? lerp(0.9, 2.7, kk) : 0.9 * st, elbowR: 0.2, elbowL: 0.2, eyeOpen: k > 0 ? 0.5 : 1.2, worry: 1, brow: 0.6, mouth: k > 0 ? 'line' : 'o', mouthOpen: 0.25 });
    vioN.root.visible = k < 0.97; clearAround(b, vioN, 0.6, 1);
    b.userData.ex.forEach((e, i) => { if (e.userData.ry0 === undefined) e.userData.ry0 = e.rotation.y; if (e.visible) e.rotation.y = Math.atan2(w.x - e.getWorldPosition(new THREE.Vector3()).x, w.z - e.getWorldPosition(new THREE.Vector3()).z) - b.rotation.y; });
    const p1 = b.localToWorld(out.clone().setY(0.1)); sea.splash.visible = k > 0.85; const s = clamp01((tv - 65.2) / 0.55); sea.splash.children.forEach((m) => { m.position.copy(p1).add(m.userData.o.clone().multiplyScalar(0.3 + s * 1.2)).add(V(0, s * 1.4 - s * s * 1.2, 0)); m.scale.setScalar(0.2 + s * 0.5); }); },
    (tv, u) => { const b = sea.boats[0].position; return { pos: b.clone().add(V(-3, 2.2, 7)), look: b.clone().add(V(-2, 0.8, 0)), lens: 28, focus: b.clone().add(V(-2, 0.5, 0)), fstop: 4 }; });
  // 30 "She's pulled under.": under water, she sinks, bubbles stream up
  shot(65.75, 66.65, 'under', 'under', (tv, u) => { const y = lerp(1.5, -0.5, ease(u)); place(vioW, 0, y, 0, 0.3, 0.2, 0.3 + u * 0.4); vioW.set({ armR: 2.2, armL: 1.8, elbowR: 0.4, eyeOpen: 0.2, worry: 1, mouth: 'line' }); bubblesAt(tv, V(0, y + 1.6, 0)); under.keel.position.set(0, 3.5, lerp(10, 6, u)); },
    (tv, u) => ({ pos: V(1.6, lerp(1.6, 0.6, u), 2.6), look: V(0, lerp(1.6, 0.6, u), 0), lens: 28, focus: V(0, lerp(2.4, 1.2, u), 0), fstop: 2.8, roll: 0.1 }));
  // 31 "And hits her head on the keel.": the hull bottom passes overhead, a knock + white flash
  const KNOCK = 67.3;
  shot(66.65, 68.6, 'under', 'under', (tv, u) => { const y = lerp(0.2, 0.95, ease(clamp01((tv - 66.65) / (KNOCK - 66.65)))); place(vioW, 0, y - (tv > KNOCK ? (tv - KNOCK) * 0.8 : 0), 0, 0.2, -0.3, 0.2); vioW.set({ armR: 2.6, armL: 2.3, eyeOpen: tv > KNOCK ? 0.05 : 0.6, worry: 1 }); bubblesAt(tv, V(0, y + 1.6, 0)); under.keel.position.set(0, 3.5, (tv - 66.65) * -3); },
    (tv, u) => ({ pos: V(2.8, 1.2, 3.0), look: V(0, 1.9, 0), lens: 26, focus: V(0, 2.2, 0), fstop: 2.8, shake: bump(tv, KNOCK + 0.05, 0.4) * 0.08 + 0.004 }), { flashRamp: [KNOCK - 0.03, KNOCK + 0.05, 0.7], flashOut: [KNOCK + 0.1, KNOCK + 0.7] });
  const bubblesAt = (tv, c) => under.bubbles.children.forEach((b) => { const y = ((b.userData.b.y + tv * b.userData.v) % 8 + 8) % 8 - 4; b.position.set(c.x + b.userData.b.x * 0.4 + Math.sin(tv * 3 + b.userData.ph) * 0.05, c.y + y, c.z + b.userData.b.z * 0.4); });
  // 32 "But another lifeboat pulls her out.": surface, two sailors haul her over the side
  shot(68.6, 70.8, 'sea', 'aegean', (tv, u) => { const b = sea.boats[1]; boatAt(b, 0, 0, 0.5, tv); b.userData.row(tv, 0.1); b.updateMatrixWorld(true); const k = ease((u - 0.15) / 0.7);
    /* v3 (owner: hands must really hold): she is in the water at the side, two sailors stand in the boat, lean over the gunwale and grip her wrists (IK both ways), then haul her up over the side */
    const want = b.localToWorld(V(lerp(-1.42, -1.22, k), lerp(0.1, 0.42, k), 0.2)); place(vioW, want.x, want.y, want.z, b.rotation.y + Math.PI / 2, lerp(0.15, 0.85, k));
    vioW.set({ armR: 2.5, armL: 2.5, crossR: -0.1, crossL: -0.1, elbowR: 0.25, elbowL: 0.25, eyeOpen: lerp(0.2, 0.9, k), worry: lerp(0.8, 0.4, k), mouth: 'open', mouthOpen: lerp(0.3, 0.15, k), handR: 'grip', handL: 'grip' });
    const dc = want.clone().sub(vioW.point('chest')); vioW.root.position.add(dc); vioW.root.updateMatrixWorld(true);
    b.userData.ex.slice().sort((p, q) => Math.abs(p.position.z - 0.2) - Math.abs(q.position.z - 0.2)).slice(0, 2).forEach((e) => (e.visible = false)); b.userData.hid2 = true;
    const S2 = [sav1, sav2]; S2.forEach((p, i) => { const pull = Math.max(0, Math.sin(tv * 5 + i * 0.7)) * (1 - k); const at = b.localToWorld(V(-0.8 + 0.12 * k, 0.05, 0.2 + (i ? 0.3 : -0.3))); place(p, at.x, at.y, at.z, b.rotation.y - Math.PI / 2); p.set({ hunch: lerp(0.95, 0.4, k) + pull * 0.1, knee: 0.35, brow: 0.4, worry: 0.5, mouth: 'line', lookY: -0.4, blink: blinkAt(tv, 2 + i), armR: 1.6, armL: 1.6, elbowR: 0.3, elbowL: 0.3, handR: 'grip', handL: 'grip' }); });
    for (let it = 0; it < 2; it++) { const w = [vioW.point('handR'), vioW.point('handL')]; sav1.reach('L', w[0], { quiet: true }); sav1.reach('R', w[0].clone().add(V(0, -0.07, 0)), { quiet: true }); sav2.reach('R', w[1], { quiet: true }); sav2.reach('L', w[1].clone().add(V(0, -0.07, 0)), { quiet: true });
      vioW.reach('R', sav1.point('handL').lerp(sav1.point('handR'), 0.5), { quiet: it === 0 }); vioW.reach('L', sav2.point('handR').lerp(sav2.point('handL'), 0.5), { quiet: it === 0 }); }
    sternPose(); HS.position.set(-200, -40, -300); },
    (tv, u) => { const b = sea.boats[1].position; return { pos: b.clone().add(V(lerp(-4.5, -3.8, u), lerp(1.8, 2.2, u), lerp(3.4, 2.8, u))), look: b.clone().add(V(-1.0, 0.6, 0)), lens: 30, focus: b.clone().add(V(-1.2, 0.5, 0)), fstop: 3.2 }; });
  // 33 "Three sister ships.": the three liners side by side at sea (sunlight), slow fly-by
  shot(70.8, 71.9, 'sea', 'day', (tv, u) => { setNight(false); [[L, -90], [HS, 90]].forEach(([s, x]) => { s.visible = true; s.position.set(x, 0, -(tv - 70) * 8); s.rotation.set(0, 0, 0); }); sea.wake.visible = true; sea.wake.position.copy(L.position); sea.gulls.visible = true; RS.visible = false; },
    (tv, u) => ({ pos: V(lerp(-30, 30, u), 70, 320 - (tv - 70) * 8), look: V(0, 10, -(tv - 70) * 8), lens: 28, focus: V(0, 10, 0), fstop: 11 }));
  // 34 "Three disasters.": the map with all three red crosses
  shot(71.9, 73.05, 'desk', 'desk', (tv, u) => { desk.rTit.userData.k(1); desk.rBrit.userData.k(1); desk.rArg.userData.k(0); desk.rTitGhost.userData.k(0); ['OLYMPIC', 'TITANIC', 'BRITANNIC'].forEach((n) => { desk.marks[n].visible = true; desk.marks[n].scale.setScalar(1 + bump(u, ['OLYMPIC', 'TITANIC', 'BRITANNIC'].indexOf(n) * 0.3 + 0.15, 0.15) * 0.4); }); tokensAt(); },
    (tv, u) => { const c = atl([-15, 44]); return { pos: c.clone().add(V(lerp(0.2, -0.1, u), lerp(2.3, 2.6, u), lerp(1.3, 1.5, u))), look: c, lens: 28, focus: c, fstop: 5.6, roll: lerp(-0.04, 0.03, u) }; });
  // 35 "She survived them all.": Violet (stewardess) on a bright deck, smiles to the sea
  shot(73.05, 74.45, 'deck', 'day', (tv, u) => { place(vio, 2.6, 0, 0.5, Math.PI / 2 - 0.3); const tk = ease(u / 0.7); vio.set({ yaw: lerp(-0.5, -0.2, tk), lookX: lerp(-0.6, -0.05, tk), pitch: Math.sin(tv * 4) * 0.04, eyeOpen: 1.0, brow: lerp(0.25, 0.5, tk), mouth: 'open', mouthOpen: lerp(0.05, 0.25, tk), blink: blinkAt(tv, 1) }); deckPeople(tv, 'day'); },
    (tv, u) => { const f = face(vio); return { pos: front(vio, lerp(1.0, 0.85, u), lerp(-0.35, -0.25, u), 0.0), look: f, lens: 46, focus: f, fstop: 2.2 }; });
  // 36 "And she went right back to sea.": she walks the deck toward us, gulls overhead, the funnel behind
  shot(74.45, 76.3, 'deck', 'day', (tv, u) => { const z = lerp(-5, -1.6, u); place(vio, 1.2, 0, z, 0); const wv = ease((u - 0.55) / 0.25); vio.set({ walk: z * 2.3, walkAmt: 1, lookX: lerp(0.3, 0, wv), eyeOpen: 1.05, mouth: wv > 0.3 ? 'open' : 'line', mouthOpen: 0.15 * wv, brow: 0.3 * wv, blink: blinkAt(tv, 2) }); if (wv > 0) vio.set({ armR: lerp(0, 2.5, wv), elbowR: 0.5 + Math.sin(tv * 9) * 0.25 * wv, crossR: -0.25 * wv }); deckPeople(tv, 'day'); },
    (tv, u) => { const f = face(vio); return { pos: f.clone().add(V(lerp(0.6, 0.9, u), lerp(-0.6, -0.4, u), 2.6)), look: f.clone().add(V(0, 0.6, -2)), lens: 26, focus: f, fstop: 4 }; });
  // 37 "People called her Miss Unsinkable.": low hero angle, the ship's bow behind her
  shot(76.3, 78.55, 'deck', 'day', (tv, u) => { place(vio, 2.2, 0, 0, Math.PI / 2 + 2.4); const hk = ease(u / 0.35), up = Math.sin(clamp01(u) * Math.PI); vio.set({ yaw: 0.2 - 0.25 * up, lookX: 0.2, lookY: 0.15 + 0.25 * up, hunch: -0.08 * hk, eyeOpen: 1.05, brow: 0.3 + 0.2 * up, mouth: 'line', blink: blinkAt(tv, 3) }); if (hk > 0) { vio.set({ armR: 0.1, crossR: -0.6, elbowR: 1.6, armL: 0.1, crossL: -0.6, elbowL: 1.6 }); const sp = vio.point('seat'), r = V(-1, 0, 0).applyQuaternion(vio.root.quaternion), f = V(0, 0, 1).applyQuaternion(vio.root.quaternion); const hip = (sg) => sp.clone().add(V(0, 0.2, 0)).addScaledVector(r, sg * 0.23).addScaledVector(f, -0.01); vio.reach('R', vio.point('handR').lerp(hip(1), 0.55 * hk), { quiet: true }); vio.reach('L', vio.point('handL').lerp(hip(-1), 0.55 * hk), { quiet: true }); } deckPeople(tv, 'day'); },
    (tv, u) => { const f = face(vio); const a = vio.root.rotation.y + lerp(-0.6, -0.2, ease(u)); return { pos: f.clone().add(V(Math.sin(a) * 1.6, -0.9, Math.cos(a) * 1.6)), look: f.clone().add(V(0, -0.1, 0)), lens: 28, focus: f, fstop: 3.2 }; });
  // 38 "So... luck?": the night lifeboat again (lantern), slow push
  shot(78.55, 79.7, 'sea', 'nightBoat', (tv, u) => { nightBoat(tv); deck.bundle.visible = false; },
    (tv, u) => { const b = sea.boats[0].position; return { pos: b.clone().add(V(lerp(5, 4, u), 2.2, lerp(6, 5, u))), look: b.clone().add(V(0, 0.8, 0)), lens: 32, focus: b, fstop: 4 }; });
  // 39 "Or a miracle?": the giant propellers above her boat
  shot(79.7, 80.85, 'sea', 'aegean', (tv, u) => { sternPose(); props(HS, tv, 4); const pw = propW(); boatAt(sea.boats[0], pw.x - 8, pw.z + 18, Math.PI * 0.9, tv); },
    (tv, u) => { const pw = propW(); return { pos: pw.clone().add(V(lerp(-34, -30, u), lerp(-7, -6, u), lerp(22, 18, u))), look: pw, lens: 30, focus: pw, fstop: 8 }; });
  // 40 "Tell me below.": Violet looks into the camera (deck, warm light)
  shot(80.85, 82.0, 'deck', 'day', (tv, u) => { place(vio, 1.8, 0, 0.2, Math.PI / 2 + 0.2); const lk = ease(u); vio.set({ yaw: lerp(-0.4, -0.25, lk), pitch: -0.08 * lk, hunch: 0.08 * lk, lookX: 0.0, eyeOpen: 1.05, brow: lerp(0.4, 0.75, lk), mouth: 'open', mouthOpen: lerp(0.05, 0.2, lk), blink: blinkAt(tv, 4) }); deckPeople(tv, 'day'); },
    (tv, u) => { const f = face(vio); const fw = V(0, 0, 1).applyAxisAngle(V(0, 1, 0), vio.root.rotation.y - 0.4 * 0.6); return { pos: f.clone().add(fw.multiplyScalar(lerp(0.9, 0.7, u))).add(V(0, 0.02, 0)), look: f, lens: 48, focus: f, fstop: 2.2 }; });
  // 41 "Because this is the true story of...": back to the night lifeboat, push into her face (loops to frame 0)
  shot(82.0, 120, 'sea', 'nightBoat', (tv, u) => { nightBoat(tv); deck.bundle.visible = false; },
    (tv, u) => { const f = face(vioC); const k = ease(clamp01((tv - 82.0) / 2.5)); const shipC = L.position.clone().add(V(0, 20, 0)); return { pos: lv(front(vioC, 3.0, 0.5, 0.45), front(vioC, 0.6, 0.12, 0.02), k), look: lv(f.clone().lerp(shipC, 0.012), f, k), lens: lerp(30, 38, k), focus: f, fstop: 2.8 }; });

  // ---- RE-HOOK inserts (virtual times 300+, mapped from the new timeline by n2o) ----
  const IA = EDL.find((e) => e.shot === 'A'), IB = EDL.find((e) => e.shot === 'B'), ID = EDL.find((e) => e.shot === 'D');
  // A "But that was the lucky ship.": the Olympic steams on, wide and calm (she sailed until 1935)
  shot(IA.vs, IA.vs + IA.d, 'sea', 'day', (tv, u) => { sail(L, 0, 40, 9, tv - IA.vs); props(L, tv); setNight(false); sea.wake.visible = true; sea.wake.position.copy(L.position); sea.gulls.visible = true; },
    (tv, u) => { const p = L.position; return { pos: p.clone().add(V(lerp(-170, -150, u), lerp(30, 24, u), lerp(-160, -120, ease(u)))), look: p.clone().add(V(0, 12, 0)), lens: 30, focus: p, fstop: 11 }; });
  // B "But the sea isn't done with her.": dawn, Violet alone at the rail, arms empty, looking out to sea
  shot(IB.vs, IB.vs + IB.d, 'deck', 'dawn', (tv, u) => { place(vioC, 0.8, 0, 0, Math.PI / 2 + 0.6); vioC.set({ armR: 0.25, elbowR: 0.3, armL: 0.25, elbowL: 0.3, eyeOpen: 1.0, brow: 0.35, worry: 0.7, mouth: 'flat', lookX: 0.35, yaw: 0.45, blink: blinkAt(tv, 5) }); deckPeople(tv, 'dawn'); },
    (tv, u) => { const f = face(vioC); return { pos: front(vioC, lerp(1.5, 1.1, ease(u)), -0.45, 0.06), look: f.clone().add(V(0, -0.05, 0)), lens: 34, focus: f, fstop: 2.4 }; });
  // D "And this time... even the lifeboat isn't safe.": the stern lifts, the propellers turn, empty boats drift in
  shot(ID.vs, ID.vs + ID.d, 'sea', 'aegean', (tv, u) => { sternPose(); props(HS, tv, 4); const pw = propW(); [[-34, 36], [-16, 20]].forEach(([dx, dz], i) => boatAt(sea.boats[i + 1], pw.x + dx + Math.sin(Math.PI * 0.9 + i * 0.3) * 6.4 * u, pw.z + dz + Math.cos(Math.PI * 0.9 + i * 0.3) * 6.4 * u, Math.PI * 0.9 + i * 0.3, tv) /* v5: along the heading */); },
    (tv, u) => { const pw = propW(); return { pos: pw.clone().add(V(lerp(-62, -52, u), lerp(9, 5, u), lerp(60, 50, ease(u)))), look: pw.clone().add(V(-6, -4, 12)), lens: 30, focus: pw, fstop: 8, shake: 0.004 }; });

  // background life on the deck sets (passengers, crew), per light preset
  function deckPeople(tv, mode) {
    const ex = deck.extras;
    ex.forEach((e, i) => { e.visible = true; e.position.set(-2.5 + (i % 3) * 0.9, 0, -9 + i * 2.6 + Math.sin(tv * 0.4 + i) * 0.4); e.rotation.y = (i % 2 ? 0.6 : -2.4); e.userData.walk(tv * 3 + i, i % 2 ? 0.4 : 0); });
    deck.seaBoats.forEach((b) => (b.visible = mode === 'dawn'));
    deck.far.visible = mode === 'dawn';
    deck.stars.visible = mode === 'night';
    deck.lamps.forEach((l) => (l.visible = mode === 'night' || mode === 'dawn'));
  }
  function corrPeople(tv) {
    corr.extras.forEach((e, i) => { const z = ((tv * (i % 2 ? 0.9 : -0.8) + i * 6) % 20 + 20) % 20 - 10; e.position.set(i % 2 ? 0.55 : -0.55, 0, z - 6); e.rotation.y = i % 2 ? 0 : Math.PI; e.userData.walk(tv * 5 + i, 1); });
  }

  // Zelva camera grammar, one preset per shot in shot order (brain/zelva-camera-v2.md).
  // Sea shots look at ships 100-400 m away, so dolly / crane are 0 there (they scale with the distance).
  const CAM = [
    { zm: { preset: 'pullReveal', dolly: -0.1, crane: 0.03 } },    // 0 hook: close in the lifeboat, back to the far ship
    { zm: { preset: 'drift' } },                                   // 1 dawn, the rescue ship arrives (far subject)
    { zm: { preset: 'topDownSpin', roll: 6 } },                    // 2 map, three ships
    { zm: { preset: 'pushFace', dolly: 0.05 } },                   // 3 "Violet Jessop" portrait
    { zm: { preset: 'craneUp', dolly: 0, crane: 0.08 } },          // 4 the pampas ranch
    { zm: { preset: 'drift' } },                                   // 5 corridor, tray
    { zm: { preset: 'slideFaces', slide: 0.1, aim: 1 } },          // 6 "1911", the hull slides past
    { zm: { preset: 'orbitHero', orbit: 12, crane: 0 } },          // 7 biggest ship in the world
    { zm: { preset: 'drift', roll: 0.5 } },                        // 8 the warship closes in
    { zm: { preset: 'crashFace', dolly: 0 } },                     // 9 "HMS Hawke"
    { zm: { preset: 'pushFace', dolly: 0.05 } },                   // 10 the hole in the side
    { zm: { preset: 'pullReveal', dolly: 0, crane: 0, push: -0.15 } }, // 11 "stays afloat", wide
    { zm: { preset: 'pushFace', dolly: 0 } },                      // 12 Violet isn't hurt
    { zm: { preset: 'pullReveal', dolly: -0.1, crane: 0.04 } },    // 13 "April 1912", the quay
    { zm: { preset: 'drift' } },                                   // 14 walks along the quay
    { zm: { preset: 'craneUp', dolly: 0, crane: 0.1 } },           // 15 "The Titanic", up the hull
    { zm: { preset: 'drift' } },                                   // 16 "four nights later" (far subject)
    { zm: { preset: 'crashFace', dolly: 0, push: 0.4 } },          // 17 "hits an iceberg"
    { zm: { preset: 'drift', roll: 0.4 } },                        // 18 ordered into a lifeboat
    { zm: { preset: 'pushFace', dolly: 0.04 } },                   // 19 the baby in her arms
    { zm: { preset: 'pullReveal', dolly: -0.08, crane: 0.04 } },   // 20 dawn, the Carpathia
    { zm: { preset: 'pushFace', dolly: 0 } },                      // 21 a woman grabs the baby
    { zm: { preset: 'pullReveal', dolly: -0.12, crane: 0.03 } },   // 22 runs off, arms empty
    { zm: { preset: 'whipTo' } },                                  // 23 "World War One", map (time jump)
    { zm: { preset: 'drift' } },                                   // 24 Britannic, nurse on deck
    { zm: { preset: 'slideFaces', slide: 0.12, aim: 0.8 } },       // 25 the ward, rows of beds
    { zm: { preset: 'orbitHero', orbit: 10, crane: 0, dolly: 0 } }, // 26 "November 1916" (far subject)
    { zm: { preset: 'crashFace', dolly: 0 } },                     // 27 "hits a mine"
    { zm: { preset: 'craneUp', dolly: 0, crane: 0, push: -0.15 } }, // 28 sinks in under an hour, wide
    { zm: { preset: 'groundLookUp', crane: 0 } },                  // 29 the giant propellers above her boat
    { zm: { preset: 'followFall', dolly: 0, crane: -0.1 } },       // 30 she jumps
    { zm: { preset: 'drift', roll: 1.2 } },                        // 31 pulled under
    { zm: { preset: 'crashFace', dolly: 0, push: 0.35 } },         // 32 hits her head on the keel
    { zm: { preset: 'pullReveal', dolly: -0.1, crane: 0.04 } },    // 33 pulled out
    { zm: { preset: 'drift' } },                                   // 34 three sister ships, fly-by (far subject)
    { zm: { preset: 'pullReveal', dolly: -0.15, crane: 0 } },      // 35 "three disasters", map
    { zm: { preset: 'pushFace', dolly: 0.04 } },                   // 36 she survived them all
    { zm: { preset: 'drift' } },                                   // 37 back to sea, walks toward us
    { zm: { preset: 'groundLookUp', crane: 0.04 } },               // 38 "Miss Unsinkable", low hero
    { zm: { preset: 'pullReveal', dolly: -0.1 } },                 // 39 "So... luck?"
    { zm: { preset: 'craneUp', dolly: 0, crane: 0.06 } },          // 40 "Or a miracle?", propellers
    { zm: { preset: 'pushFace', dolly: 0 } },                      // 41 "Tell me below"
    { zm: { preset: 'pushFace', dolly: 0, push: 0.1 } },           // 42 loop: push into her face
  ];
  CAM.push({ zm: { preset: 'drift' } }, { zm: { preset: 'drift' } }, { zm: { preset: 'drift' } }); // A, B, D re-hook shots
  if (CAM.length !== S.length) console.warn(`ep3 CAM table ${CAM.length} != shots ${S.length}`);
  S.forEach((sh, i) => Object.assign(sh, CAM[i] || {}));

  const CUTS = S.slice(1).filter((s) => s.s < 200).map((s) => o2n(s.s + O, 'start')).concat(EDL.filter((e) => e.type === 'ins').map((e) => o2n(e.at, 'end')));
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }

  function applyLight(name) {
    const Lt = LIGHTS[name];
    LIGHT_U.uKey.value.set(...Lt.key).normalize();
    LIGHT_U.uKeyColor.value.setRGB(...Lt.keyC); LIGHT_U.uShadeColor.value.setRGB(...Lt.shade); LIGHT_U.uRimColor.value.setRGB(...Lt.rim); LIGHT_U.uShadeColor.value.lerp(new THREE.Color(1, 0.98, 0.95), 0.14); LIGHT_U.uKeyColor.value.multiplyScalar(1.04);
    SCENE_U.uFogColor.value.set(Lt.fog); SCENE_U.uFogDensity.value = Lt.dens; SCENE_U.uGlobalTint.value.setRGB(...Lt.tint);
    sky.visible = !!Lt.sky;
    if (Lt.sky) { const u = sky.userData.u; u.uLow.value.set(Lt.sky[0]); u.uMid.value.set(Lt.sky[1]); u.uTop.value.set(Lt.sky[2]); u.uSun.value.set(...(Lt.sun || [0.3, 0.25, -1])).normalize(); u.uSunAmt.value = Lt.stars ? 0 : 1; }
    if (Lt.sea) OCEANS.forEach((o) => o.userData.preset(Lt.sea));
    sea.stars.visible = !!Lt.stars; sea.clouds.visible = !Lt.stars;
    renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
  }

  function renderAt(tNew) {
    const t = n2o(tNew);
    const tv = t - O;
    const sh = S.find((s) => tv >= s.s && tv < s.e) || S[S.length - 1];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    for (const k in SETS) SETS[k].visible = k === sh.set;
    deck.group.children.forEach((c) => (c.visible = true));
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.set({ ...DEF }); });
    hideSea(); deck.bundle.visible = false; corr.tray.visible = false;
    sea.boats.forEach((b) => { if (b.userData.hid2) b.userData.ex.forEach((e) => { e.visible = true; if (e.userData.ry0 !== undefined) e.rotation.y = e.userData.ry0; }); b.userData.hid2 = false; }); // v3: undo the pull-out shot's hidden extras
    WS.userData.dent.visible = false;
    desk.tokens.forEach((s) => (s.visible = false)); Object.values(desk.marks).forEach((m) => { m.visible = false; m.scale.setScalar(1); });
    deck.extras.forEach((e) => (e.visible = false));
    applyLight(sh.light);
    sh.cast(tv, u);
    // living water: every ocean follows its time
    OCEANS.forEach((o) => (o.userData.u.uTime.value = t));
    oceanHoles(sea.ocean, sea.boats);
    pampas.sheep.forEach((s, i) => (s.rotation.y += 0));

    // camera
    const c = sh.cam(tv, u);
    camera.position.copy(c.pos);
    camera.lookAt(c.look);
    const shk = 0.0025 + (c.shake || 0);
    camera.rotateX(noise(t, 0.7, 1) * shk); camera.rotateY(noise(t, 0.55, 2) * shk); camera.rotateZ((c.roll || 0) + noise(t, 0.4, 3) * shk * 0.6);
    // Zelva camera grammar (zcam.js presets): dolly / orbit / crane / slide pivot around c.look
    const si = Math.max(0, S.indexOf(sh));
    const zk = zelvaMove(camera, sh, u, t, si, c.lens, c);
    const lens = c.lens * zk;
    camera.fov = (2 * Math.atan(18 / lens) * 180) / Math.PI; camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    sea.stars.position.copy(camera.position); deck.stars.position.copy(camera.position);
    // keep the big ocean under the camera (snapped to its grid so the swell does not swim)
    const step = 6000 / 220; sea.ocean.position.set(Math.round(camera.position.x / step) * step, 0, Math.round(camera.position.z / step) * step);
    if (sea.gulls.visible) sea.gulls.userData.update(t, (sh.set === 'sea' && L.visible ? L.position.clone().add(V(0, 40, -40)) : V(0, 30, 0)));

    const right = V(1, 0, 0).applyQuaternion(camera.quaternion), back = V(0, 0, 1).applyQuaternion(camera.quaternion);
    LIGHT_U.uFlashDir.value.copy(right.multiplyScalar(-1).add(back.multiplyScalar(0.35))).normalize();
    let flash = 0;
    if (sh.flashRamp) { const [a, b, m] = sh.flashRamp; flash = m * ease((tv - a) / (b - a)); }
    if (sh.flashOut) { const [a, b] = sh.flashOut; flash *= 1 - ease((tv - a) / (b - a)); }

    const dist = (f) => (typeof f === 'number' ? f : tmp.copy(f).sub(camera.position).length());
    let fd;
    if (c.focusMix !== undefined) fd = 1 / ((1 - c.focusMix) / dist(c.focusA) + c.focusMix / dist(c.focusB));
    else fd = dist(c.focus);
    const du = post.dof.uniforms;
    du.uFocus.value = fd; du.uF.value = lens / 1000; du.uA.value = lens / 1000 / (c.fstop || 2.8); du.uSeed.value = (t * 37.1) % 100;

    const dir = new THREE.Vector2();
    CUTS.forEach((ct, i) => { const k = Math.exp(-(((tNew - ct) / 0.05) ** 2)); dir.x += k * (i % 2 ? 0.05 : -0.05); });
    const f = post.fin.uniforms;
    f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
    f.uFlashWhite.value = 0; f.uFade.value = 0; f.uFlash.value = flash; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = flash;
    drawText(tNew);
    post.render(scene, camera);
  }
  return { renderAt, DURATION: NEW_DUR, W, H, shots: S.map((s) => { if (s.s >= 200) { const e = EDL.find((x) => x.vs === s.s); const a = o2n(e.at, 'end'); return [a, a + e.d]; } return [o2n(s.s + O, 'start'), o2n(s.e + O, 'end')]; }), dbg: { camera, scene, sea, deck, corr, dock, ward, pampas, desk, under, vio, vioC, vioN, vioW, off, mom } };
}
