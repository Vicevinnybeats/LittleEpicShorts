// Day 2 RE-HOOK v2 (ep2r2, 17 Dec, 4-step scorecard): ep2r + cut the name/date setup and the Copenhagen/Denmark lines,
// add a head-fake insert C after the food cart, name card moved onto the mix-up line.
// Was ep2r: ep2.js + an edit list (cut one flat line, three true re-hook lines with their own shots).
// Old shot times stay as they were; renderAt maps the new timeline onto them (edl.js). Day 2 (~102 s): "She fell ten kilometres. No parachute. And she lived." Vesna Vulovic, JAT 367, 26 Jan 1972.
// 3D toon characters (person.js), dressed 3D sets (sets_ep2.js). Shot times are VOICE times; scene time = voice + O.
// No-gore rule: the other people on board are only seen before the bomb, alive and calm; after it, no one but Vesna.
import * as THREE from 'three';
import { zelvaMove } from './zcam.js';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G } from './toon.js';
import { cloud3d } from './sets3d.js';
import { makeSky2, makeSnow, makeDC9, makeRoom, makeCrewRoom, makeHarbour, makeApron, makeCabin, makeHold, makeHill, makeHospital, makeMapDesk, makeSkySet } from './sets_ep2.js';

const W = 1080, H = 1920;
const O = 0.3;
import { EDL, n2o, o2n, NEW_DUR } from './ep2r2_edl.js';
const DURATION = 102.4; // old timeline (used by the loop ending)
export { NEW_DUR as DURATION };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);

// light presets: key direction, colours, fog, tint, clear colour, sky colours [low, mid, top] (null = no sky)
const LIGHTS = {
  room: { key: [0.6, 0.55, 0.45], keyC: [1, 0.93, 0.82], shade: [0.62, 0.6, 0.72], rim: [1, 0.85, 0.6], fog: '#e9dcc4', dens: 0.012, tint: [1, 1, 1], sky: ['#f6e7c8', '#c9dde3', '#8fb3c6'] },
  crew: { key: [0.5, 0.7, 0.5], keyC: [1, 0.95, 0.86], shade: [0.6, 0.66, 0.74], rim: [1, 0.86, 0.66], fog: '#dfe3d6', dens: 0.012, tint: [1, 1, 1], sky: ['#eef0ea', '#d4e1e4', '#a8c3cf'] },
  harbour: { key: [-0.5, 0.45, 0.6], keyC: [1, 0.84, 0.64], shade: [0.48, 0.52, 0.7], rim: [1, 0.72, 0.5], fog: '#e8c9a8', dens: 0.012, tint: [1, 0.97, 0.94], sky: ['#f3c99a', '#c9b8c8', '#6f86a8'] },
  apron: { key: [0.45, 0.55, 0.6], keyC: [1, 0.95, 0.88], shade: [0.6, 0.66, 0.78], rim: [1, 0.9, 0.75], fog: '#e3e7ea', dens: 0.006, tint: [1, 1, 1], sky: ['#eef1f2', '#c7d6df', '#8fa9bb'] },
  cabin: { key: [0.3, 0.8, 0.4], keyC: [1, 0.97, 0.9], shade: [0.66, 0.68, 0.76], rim: [1, 0.9, 0.75], fog: '#e9e2d4', dens: 0.02, tint: [1, 1, 1], clear: '#e9e2d4' },
  alarm: { key: [0.2, 0.8, 0.5], keyC: [1, 0.62, 0.55], shade: [0.42, 0.3, 0.4], rim: [1, 0.35, 0.3], fog: '#5a2a2e', dens: 0.06, tint: [1, 0.88, 0.86], clear: '#3a2226' },
  sky: { key: [0.4, 0.6, -0.6], keyC: [1, 0.97, 0.9], shade: [0.6, 0.68, 0.82], rim: [1, 0.92, 0.8], fog: '#dfe9f1', dens: 0.0011, tint: [1, 1, 1], sky: ['#eef3f6', '#8fb8d8', '#2f5f8f'], sun: [0.35, 0.35, -1] },
  hold: { key: [0.1, 0.9, 0.3], keyC: [1, 0.82, 0.6], shade: [0.2, 0.22, 0.3], rim: [1, 0.7, 0.4], fog: '#14161c', dens: 0.18, tint: [1, 1, 1], clear: '#14161c' },
  hill: { key: [0.5, 0.45, 0.6], keyC: [1, 0.96, 0.9], shade: [0.58, 0.66, 0.82], rim: [0.9, 0.95, 1], fog: '#dfe6ee', dens: 0.008, tint: [1, 1, 1], sky: ['#eef2f6', '#c9d6e2', '#8fa6bf'] },
  dusk: { key: [-0.6, 0.3, -0.5], keyC: [1, 0.78, 0.6], shade: [0.42, 0.46, 0.66], rim: [1, 0.7, 0.55], fog: '#c9b8c8', dens: 0.01, tint: [0.96, 0.94, 1], sky: ['#f0c09a', '#b6a8c4', '#4f5f88'], sun: [-0.6, 0.08, -1] },
  hosp: { key: [0.55, 0.65, 0.45], keyC: [1, 0.97, 0.92], shade: [0.62, 0.7, 0.74], rim: [1, 0.92, 0.8], fog: '#dfeae2', dens: 0.012, tint: [1, 1, 1], sky: ['#eef2f4', '#d6e2e8', '#b4c8d6'] },
  desk: { key: [-0.5, 0.75, 0.4], keyC: [1, 0.95, 0.85], shade: [0.6, 0.64, 0.74], rim: [1, 0.85, 0.65], fog: '#3a2a22', dens: 0.0, tint: [1, 1, 1], clear: '#3a2a22' },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 4000);
  await document.fonts.load('900 100px Poppins');
  const sky = makeSky2(); scene.add(sky);

  // ---------- sets ----------
  const room = makeRoom(); scene.add(room.group);
  const crew = makeCrewRoom(); scene.add(crew.group);
  const harb = makeHarbour(); scene.add(harb.group);
  const apron = makeApron(); scene.add(apron.group);
  const cabin = makeCabin(makePerson); scene.add(cabin.group);
  const hold = makeHold(); scene.add(hold.group);
  const hill = makeHill(); scene.add(hill.group);
  const hosp = makeHospital(); scene.add(hosp.group);
  const desk = makeMapDesk(); scene.add(desk.group);
  const skyS = makeSkySet(cloud3d); scene.add(skyS.group);
  const jet = makeDC9({ ol: 4, fog: 0.15, broken: true }); skyS.group.add(jet);
  const SETS = { room: room.group, crew: crew.group, harbour: harb.group, apron: apron.group, cabin: cabin.group, hold: hold.group, hill: hill.group, hosp: hosp.group, desk: desk.group, sky: skyS.group };
  // snow (apron, harbour, hill, hospital window town is static)
  const snowA = makeSnow(260, V(0, 4, 0), V(30, 10, 30), 31, 0.06); apron.group.add(snowA);
  const snowH = makeSnow(260, V(0, 4, 4), V(26, 9, 18), 32, 0.05); harb.group.add(snowH);
  const snowK = makeSnow(320, V(0, 0, 0), V(30, 14, 30), 33, 0.07); hill.group.add(snowK);
  // explosion smoke + debris (sky), cloud wisps that rush past while falling
  const smoke = new THREE.Group(); skyS.group.add(smoke);
  for (let i = 0; i < 26; i++) { const m = tmesh(G.sphere(1, 16, 12), i % 4 === 0 ? '#ffd58a' : i % 3 ? '#6a6670' : '#8a8690', { outline: 3, fog: 0.2 }); m.userData.o = V(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5).normalize(); m.userData.s = 1.5 + Math.random() * 2.5; smoke.add(m); }
  const debris = new THREE.Group(); skyS.group.add(debris);
  for (let i = 0; i < 18; i++) { const m = tmesh(G.box(0.4 + Math.random(), 0.1, 0.3 + Math.random() * 0.6), i % 2 ? '#f1ede4' : '#a9b3b8', { outline: 2, fog: 0.2 }); m.userData.o = V(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(); m.userData.sp = 3 + Math.random() * 6; debris.add(m); }
  const wisps = new THREE.Group(); skyS.group.add(wisps);
  for (let i = 0; i < 16; i++) { const c = cloud3d(1700 + i, { outline: 12, fog: 0.3, puffs: 6 }); c.scale.setScalar(14 + (i % 4) * 5); const a = i * 2.4; c.userData.o = V(Math.cos(a) * (110 + (i % 3) * 30), -i * 26, Math.sin(a) * (110 + (i % 3) * 30)); wisps.add(c); }

  // ---------- people ----------
  const ves = makePerson('vesna');
  const vesH = makePerson('vesnaHome');
  const vesB = makePerson('vesnaHosp');
  const honke = makePerson('honke');
  const clerk = makePerson('clerk');
  const PEOPLE = { ves, vesH, vesB, honke, clerk };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0 };
  const place = (p, x, y, z, ry = 0, rx = 0, rz = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, rz); };
  const off = (p, x, y, z) => V(x, y, z).applyQuaternion(p.root.quaternion);
  const blinkAt = (tv, seed) => { const ph = (tv + seed * 1.37) % 3.3; return bump(ph, 0.1, 0.08); };
  const face = (p) => p.point('face'), eye = (p) => p.point('eye'), head = (p) => p.point('head');

  const post = makePost(renderer, W, H);
  // LOOK v2 (owner 17 Dec: brighter light, better colours, lighter spots): brighter, richer, softer vignette, stronger rim + soft highlights
  post.fin.uniforms.uExpo.value = 1.07; post.fin.uniforms.uSat.value = 1.15; post.fin.uniforms.uVig.value = 0.84;
  LIGHT_U.uRimAmt.value = 0.34; LIGHT_U.uGloss.value = 0.16;

  // ---------- captions + title cards ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [0.1, 1.85, '10 KM'], [2.4, 3.9, 'NO PARACHUTE'], [9.6, 11.7, 'JANUARY 1972'], [21.3, 22.4, 'ANOTHER VESNA'], [23.1, 25.0, 'FLIGHT 367'],
    [26.2, 27.3, 'COPENHAGEN'], [28.9, 30.0, 'DENMARK'], [30.2, 32.35, '26 JAN 1972'], [33.8, 35.6, '28 ON BOARD'], [36.4, 37.65, 'CZECHOSLOVAKIA'],
    [37.9, 39.7, '10 KM UP'], [60.6, 62.3, 'BRUNO HONKE'], [67.1, 71.2, '1 OF 28'], [76.6, 78.5, 'PARALYSED'], [80.1, 81.7, 'SHE WALKS'],
    [83.6, 84.9, 'SAME AIRLINE'], [85.2, 88.9, 'A LATER CLAIM'], [91.0, 93.9, '10,160 M'], [95.2, 96.4, 'LUCK?'], [96.5, 98.0, 'MIRACLE?'],
  ].map(([s, e, text]) => ({ s: o2n(s + O, 'start'), e: o2n(e + O, 'end'), text })).filter((c) => c.e - c.s > 0.3);
  const LOWER = [{ s: 18.95 + O, e: 20.95 + O, text: 'VESNA VULOVIĆ, 22', sub: 'FLIGHT ATTENDANT, JAT' }, { s: 62.4 + O, e: 64.0 + O, text: 'BRUNO HONKE', sub: 'VILLAGER, FORMER WAR MEDIC' }].map((l) => ({ ...l, s: o2n(l.s, 'start'), e: o2n(l.e, 'end') }));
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
      const y = H * 0.78;
      g.fillStyle = 'rgba(15,20,26,0.55)'; g.fillText(tx, W / 2 + 6, y + 9);
      g.lineWidth = 16; g.strokeStyle = PAL.ink; g.strokeText(tx, W / 2, y);
      g.fillStyle = PAL.butter; g.fillText(tx, W / 2, y);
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

  // ---------- helpers for recurring staging ----------
  // the jet in the sky set: whole until the bomb, then the tail drifts away from the front and falls
  const BOOM = 41.1, SPLIT = 42.6;
  function jetAt(tv) {
    jet.visible = true; jet.userData.setBroken(tv > SPLIT - 0.3); jet.position.set(0, 0, 0); jet.rotation.set(0, 0, 0);
    const F = jet.userData.front, T = jet.userData.tail;
    F.position.set(0, 0, 0); F.rotation.set(0, 0, 0); T.position.set(0, 0, 0); T.rotation.set(0, 0, 0);
    const fly = (tv - 30) * 230; // cruising forward (nose -z)
    jet.position.z = -fly * 0.02;
    if (tv > SPLIT - 0.3) {
      const k = Math.max(0, tv - (SPLIT - 0.3));
      F.position.set(-k * 1.2, -k * k * 1.2, -k * 5); F.rotation.set(-k * 0.08, 0, k * 0.05);
      T.position.set(k * 0.8, -k * k * 1.6, k * 1.0); T.rotation.set(k * 0.25, k * 0.05, -k * 0.12);
    }
  }
  const tailWorld = () => { jet.updateMatrixWorld(true); return jet.userData.tail.localToWorld(V(0, 0, 9)); };
  // Vesna lying in the hospital bed (face up, head on the pillow)
  const lieBed = (p, tv) => { place(p, -0.6, 0.72, 0.62, 0, -Math.PI / 2); p.set({ eyeOpen: 0, armR: 0, armL: 0, blink: 0 }); hosp.blanket.position.set(0, 0.82, 0.5); hosp.blanket.scale.set(1, 2.6, 1); }; // QA 2026-12-15: the blanket is a duvet block from the mattress (0.69) to over her toes (0.95), so nothing shows under it (was a thin slab at 0.95: floating, hands and feet poking out under it)
  // seated Vesna (crew desk)
  const deskSit = (tv) => { place(ves, 1.6, 0.02, 0.18, Math.PI + 0.2); ves.set({ sit: 1, armR: 1.0, elbowR: 0.6, armL: 1.0, elbowL: 0.6, blink: blinkAt(tv, 3), eyeOpen: 0.95 }); };
  const hillY = (x, z) => hill.slope(x, z);
  const WRECK = V(0.5, 0, -3.5); // tail resting point on the hill
  function wreckRest() { const g = hill.wreckG; g.visible = true; g.position.set(WRECK.x, hillY(WRECK.x, WRECK.z) + 1.0, WRECK.z); g.rotation.set(-0.38, 0.65, 0.22); }
  const VPOS = V(3.2, 0, 2.2); // where Vesna lies in the snow (beside the tail)
  const lieSnow = () => { const y = hillY(VPOS.x, VPOS.z); place(vesB, VPOS.x, y + 0.32, VPOS.z, -0.5, -Math.PI / 2 + 0.38); vesB.set({ eyeOpen: 0.05, armR: 0.2, armL: 0.2 }); hill.coat.visible = true; hill.coat.position.copy(vesB.root.position).add(off(vesB, 0, 0.7, 0.0)); hill.coat.rotation.set(0.25 - 0.0, -0.5, 0); hill.coat.rotation.order = 'YXZ'; };

  // ---------- shots ----------
  const S = [];
  const shot = (s, e, set, light, cast, cam, extra = {}) => S.push({ s, e, set, light, cast, cam, ...extra });

  // 0 HOOK "She fell ten kilometres.": the tail section tumbles down through the clouds, camera falls with it
  const fallCam = (tv, k0, rad, lens) => { const tw = tailWorld(); const a = tv * 0.5; return { pos: tw.clone().add(V(Math.sin(a) * rad, 9 + rad * 0.3, Math.cos(a) * rad)), look: tw, lens, focus: tw, shake: 0.01 }; };
  const fallTail = (tv, depth) => { jetAt(SPLIT + 3); jet.userData.front.visible = false; depth = 0; jet.position.set(0, -depth, 0); jet.rotation.set(Math.sin(tv * 0.7) * 0.4, tv * 0.6, 0.6 + Math.sin(tv) * 0.2); wisps.visible = true; wisps.children.forEach((c) => { const y = ((c.userData.o.y + tv * 70) % 420 + 420) % 420 - 230; c.position.set(c.userData.o.x, y, c.userData.o.z); }); };
  shot(-1, 1.9, 'sky', 'sky', (tv, u) => fallTail(tv, 30 + tv * 22), (tv, u) => { const c = fallCam(tv, 0, lerp(26, 40, u), 28); c.zoomBlur = 0.05 * (1 - u); return c; });
  // 1 "No parachute.": below the tail looking up as it falls toward us, clouds whip past
  shot(1.9, 3.9, 'sky', 'sky', (tv, u) => fallTail(tv, 100 + tv * 22), (tv, u) => { const tw = tailWorld(); return { pos: tw.clone().add(V(lerp(10, 6, u), lerp(-42, -30, ease(u)), 14)), look: tw, lens: 30, focus: tw, roll: lerp(0.15, -0.1, u), shake: 0.012 }; });
  // 2 "And she lived.": hospital, her eyes open, a small smile; push in
  shot(3.9, 5.6, 'hosp', 'hosp', (tv, u) => { lieBed(vesB, tv); vesB.set({ eyeOpen: ease((tv - 4.1) / 0.5) * 0.8, brow: 0.2, lookY: 0.1 }); }, (tv, u) => { const f = face(vesB); return { pos: f.clone().add(V(lerp(0.5, 0.25, u), lerp(0.75, 0.5, ease(u)), lerp(0.55, 0.3, u))), look: f, lens: 38, focus: f }; });
  // 3 "And she wasn't even supposed to be": the roster board, push in on the two VESNA cards
  shot(5.6, 7.7, 'crew', 'crew', (tv, u) => { crew.setSwap(false); place(clerk, 0.9, 0, -2.2, Math.PI - 0.3); clerk.set({ armR: 1.3, elbowR: 0.4, lookY: 0.3, yaw: -0.4 }); },
    (tv, u) => { const b = crew.board.position.clone().add(V(0.6, 0.3, 0)); return { pos: b.clone().add(V(lerp(-0.6, 0.1, u), lerp(-0.4, -0.1, u), lerp(3.2, 1.5, ease(u)))), look: b, lens: 36, focus: b }; });
  // 4 "on that plane.": the DC-9 on the snowy apron, low and wide
  shot(7.7, 9.5, 'apron', 'apron', (tv, u) => { apron.sign.visible = true; }, (tv, u) => ({ pos: V(lerp(-24, -20, u), lerp(1.2, 2.0, u), lerp(-6, 0, u)), look: V(0, 3, -4), lens: 26, focus: V(-1, 3, -6) }));
  // 5 "January 1972.": Belgrade rooftops through her window, pull back into her room
  shot(9.5, 11.8, 'room', 'room', (tv, u) => { place(vesH, 0.6, 0, -0.9, Math.PI + 0.2); vesH.set({ lookX: 0.2 }); }, (tv, u) => { const w = V(1.3, 1.6, -2.2); return { pos: lv(V(1.3, 1.65, -1.3), V(0.6, 1.6, 1.9), ease(u)), look: lv(V(1.3, 1.2, -6), w.clone().add(V(-0.4, -0.1, 0)), ease(u)), lens: lerp(40, 30, u), focusMix: ease(u), focusA: 8, focusB: 2.5 }; });
  // 6 "Vesna Vulovic, 22.": portrait in uniform by the window, she puts on her cap, smiles
  shot(11.8, 14.1, 'room', 'room', (tv, u) => { place(ves, 0.9, 0, -1.0, 0.25); ves.set({ lookY: 0.15, pitch: -0.08, eyeOpen: 1.15, brow: 0.25, lookX: -0.08, armL: lerp(1.9, 0.2, ease((u - 0.1) / 0.4)), elbowL: lerp(1.6, 0.3, ease((u - 0.1) / 0.4)), crossL: 0.3 * (1 - ease((u - 0.1) / 0.4)), blink: bump(tv, 13.2, 0.08) }); },
    (tv, u) => { const f = face(ves); return { pos: f.clone().add(V(lerp(0.55, 0.15, ease(u)), lerp(-0.18, 0.0, u), lerp(2.0, 0.95, ease(u)))), look: f.clone().add(V(0, -0.08, 0)), lens: 40, focus: f }; });
  // 7 "A flight attendant from Belgrade.": she walks across the apron toward us, the plane behind, tracking back
  shot(14.1, 16.3, 'apron', 'apron', (tv, u) => { apron.sign.visible = false; const z = lerp(4, 7.5, u); place(ves, -5, 0, z, 0.15); ves.set({ walk: z / 1.2, walkAmt: 1, eyeOpen: 1, brow: 0.2, lookX: 0.1 }); },
    (tv, u) => { const f = face(ves); return { pos: f.clone().add(V(lerp(-0.9, 0.3, u), lerp(-0.6, -0.4, u), 2.6)), look: f.clone().add(V(0, -0.45, 0)), lens: 30, focus: f, roll: lerp(0.04, -0.03, u) }; });
  // 8 "She dreams of seeing the world.": the globe spins on her desk, rack to her looking at the map poster
  shot(16.3, 18.8, 'room', 'room', (tv, u) => { room.globe.userData.ball.rotation.y = tv * 1.2; place(vesH, 1.6, 0, 0.1, Math.PI + 0.6); vesH.set({ sit: 1, yaw: -0.7, lookX: -0.6, lookY: 0.25, pitch: -0.1, eyeOpen: 1, brow: 0.3, armR: 1.0, elbowR: 0.7, blink: blinkAt(tv, 1) }); },
    (tv, u) => { const gpos = room.globe.position.clone(); const f = face(vesH); return { pos: gpos.clone().add(V(lerp(0.3, 0.15, u), lerp(0.22, 0.28, u), lerp(-0.5, -0.4, u))), look: lv(gpos, f, ease((u - 0.35) / 0.4)), lens: 40, focusMix: ease((u - 0.4) / 0.35), focusA: gpos, focusB: f, fstop: 4 }; });
  // 9 "That week, the airline": the crew office, the clerk walks to the roster
  shot(18.8, 20.6, 'crew', 'crew', (tv, u) => { crew.setSwap(false); const x = lerp(2.0, 0.9, ease(u)); place(clerk, x, 0, -2.0, -Math.PI / 2 - 0.5 * ease(u)); clerk.set({ walk: x * 1.2, walkAmt: 1 - ease((u - 0.8) / 0.2) }); },
    (tv, u) => ({ pos: lv(V(2.6, 1.7, 2.8), V(1.6, 1.6, 2.0), ease(u)), look: V(-0.2, 1.5, -2.6), lens: 28, focus: V(0.5, 1.5, -2.2) }));
  // 10 "mixes her up with another Vesna.": the two VESNA cards, rack between them
  shot(20.6, 22.4, 'crew', 'crew', (tv, u) => { crew.setSwap(false); place(clerk, 0.9, 0, -2.2, Math.PI - 0.3); clerk.set({ armR: 1.3, elbowR: 0.4, lookY: 0.3, yaw: -0.4, brow: 0.3 }); },
    (tv, u) => { const b = crew.board.position; const a = b.clone().add(V(0.57, 0.36, 0)), c = b.clone().add(V(0.99, 0.09, 0)); return { pos: lv(a, c, ease(u)).add(V(lerp(-0.35, 0.25, u), -0.1, 1.3)), look: lv(a, c, ease(u)), lens: 36, focus: lv(a, c, ease(u)), fstop: 5.6 }; });
  // 11 "So she gets the other Vesna's flight.": the cards swap rows (hers lands on JU 367)
  shot(22.4, 25.0, 'crew', 'crew', (tv, u) => { crew.setSwap(tv > 23.4); place(clerk, 0.9, 0, -2.2, Math.PI - 0.3); clerk.set({ armR: 1.5 + bump(tv, 23.3, 0.4) * 0.3, elbowR: 0.3, lookY: 0.35, yaw: -0.4 }); },
    (tv, u) => { const b = crew.board.position.clone().add(V(0.4, 0.25, 0)); return { pos: b.clone().add(V(lerp(-0.6, -0.3, u), lerp(0.1, 0.0, u), lerp(2.2, 1.7, ease(u)))), look: b, lens: 34, focus: b, fstop: 4, zoomBlur: bump(tv, 23.4, 0.2) * 0.06 }; });
  // 12 "The route goes through Copenhagen.": map, the red route from Stockholm reaches Copenhagen
  shot(25.0, 27.2, 'desk', 'desk', (tv, u) => { desk.travel(desk.kAt('COPENHAGEN') * ease(clamp01((u - 0.05) / 0.7))); desk.X.visible = false; desk.news.visible = false; desk.book.visible = false; },
    (tv, u) => { const m = desk.marker.position.clone().lerp(desk.pts[0], 0.4); return { pos: m.clone().add(V(lerp(0.4, 0.1, u), lerp(2.6, 2.0, ease(u)), lerp(1.9, 1.4, u))), look: m, lens: 32, focus: m, roll: lerp(0.06, -0.02, u) }; });
  const HX = 3; // harbour: Vesna stands between the lamp posts (x = 0 and 6 on the quay), not in front of one
  // 13 "She's thrilled.": Copenhagen harbour in the snow, she laughs, looks up at the lights
  shot(27.2, 28.3, 'harbour', 'harbour', (tv, u) => { place(ves, HX, 0.05, 5.0, Math.PI * 0.5 + 0.4); ves.set({ eyeOpen: 1.1, brow: 0.6, mouth: 'open', mouthOpen: 0.5, lookY: 0.4, pitch: -0.25, armR: 0.4, armL: 0.4, elbowR: 0.6, elbowL: 0.6 }); },
    (tv, u) => { const f = face(ves); return { pos: f.clone().add(off(ves, lerp(-0.3, -0.15, u), -0.25, lerp(1.2, 0.95, u))), look: f, lens: 36, focus: f }; });
  // 14 "She's never seen Denmark.": wide crane over the canal, she is small on the quay
  shot(28.3, 30.0, 'harbour', 'harbour', (tv, u) => { place(ves, HX, 0.05, 5.0, Math.PI * 0.5 + 0.4); ves.set({ lookY: 0.2, pitch: -0.1, yaw: -0.3 }); },
    (tv, u) => ({ pos: lv(V(HX - 6, 2.2, 1.0), V(HX - 9, 7, -2.5), ease(u)), look: lv(V(HX, 1.5, 5), V(HX + 4, 3, -6), ease(u)), lens: 26, focus: V(HX, 1.5, 5) }));
  // 15 "January twenty-sixth.": the DC-9 at Copenhagen, low dolly under the nose
  shot(30.0, 32.35, 'apron', 'apron', (tv, u) => { apron.sign.visible = true; apron.crew.forEach((c, i) => c.userData.walk(tv * 5 + i, 0.6)); },
    (tv, u) => ({ pos: V(lerp(-10, -7, u), lerp(1.0, 1.6, u), lerp(-22, -14, ease(u))), look: V(-2, 3, lerp(-8, -2, u)), lens: 24, focus: V(-3, 3, -14) }));
  // 16 "The flight home.": she stands at the top of the stairs by the door, smiles, waves
  shot(32.35, 33.6, 'apron', 'apron', (tv, u) => { apron.sign.visible = true; const d = apron.doorW; place(ves, d.x - 0.6, 2.4, d.z + 0.1, -Math.PI / 2 - 0.35 + 0.4); ves.set({ armL: 2.6, elbowL: 0.5 + Math.sin(tv * 9) * 0.25, crossL: -0.2, eyeOpen: 1, brow: 0.35, lookX: 0.1, blink: blinkAt(tv, 2) }); },
    (tv, u) => { const f = face(ves); return { pos: f.clone().add(V(lerp(-3.6, -3.0, u), lerp(-1.6, -1.2, u), lerp(1.4, 1.0, u))), look: f.clone().add(V(0, -0.2, 0)), lens: 34, focus: f }; });
  // 17 "Twenty-eight people on board.": the cabin, track back down the aisle as she walks toward us
  shot(33.6, 35.6, 'cabin', 'cabin', (tv, u) => { const z = lerp(-9.5, -6.0, u); place(ves, 0, 0, z, 0); ves.set({ walk: z / 1.1, walkAmt: 1, eyeOpen: 1, brow: 0.25, lookX: 0.25 * Math.sin(tv * 2), blink: blinkAt(tv, 4) }); },
    (tv, u) => { const f = face(ves); return { pos: f.clone().add(V(0.05, 0.05, lerp(2.6, 2.2, u))), look: f.clone().add(V(0, -0.3, 0)), lens: 26, focus: f }; });
  // 18 "High over Czechoslovakia,": the jet cruises over the sea of clouds, slow orbit
  shot(35.6, 37.6, 'sky', 'sky', (tv, u) => jetAt(tv), (tv, u) => { const j = jet.position.clone(); const a = lerp(-0.9, -0.5, u); return { pos: j.clone().add(V(Math.sin(a) * 52, lerp(10, 14, u), Math.cos(a) * 52)), look: j.clone().add(V(0, -2, 0)), lens: 32, focus: j }; });
  // 19 "about ten kilometres up...": pull far back and up: a tiny plane above an endless cloud floor
  shot(37.6, 39.76, 'sky', 'sky', (tv, u) => jetAt(tv), (tv, u) => { const j = jet.position.clone(); return { pos: j.clone().add(V(lerp(-60, -160, ease(u)), lerp(14, 90, ease(u)), lerp(40, 160, ease(u)))), look: j.clone().add(V(0, lerp(-6, -60, ease(u)), 0)), lens: 30, focus: j }; });
  // 20 "a bomb hidden in the luggage": the dark hold, push in to the briefcase among the suitcases
  shot(39.76, BOOM, 'hold', 'hold', () => {}, (tv, u) => { const b = hold.briefcase.position; return { pos: b.clone().add(V(lerp(0.4, 0.15, u), lerp(0.4, 0.15, u), lerp(1.6, 0.8, ease(u)))), look: b, lens: 34, focus: b, shake: 0.004 }; });
  // 21 "explodes.": outside, the white flash, smoke bursts from the middle of the jet, the camera is shoved
  shot(BOOM, SPLIT, 'sky', 'sky', (tv, u) => { jetAt(tv); smoke.visible = true; const k = expoOut(clamp01((tv - BOOM) / 0.8)); const c = jet.userData.front.localToWorld(V(0, 0, 6)); smoke.children.forEach((m) => { m.position.copy(c).add(m.userData.o.clone().multiplyScalar(k * 6)); m.scale.setScalar(m.userData.s * (0.2 + k)); }); },
    (tv, u) => { const j = jet.position.clone().add(V(0, 0, 4)); return { pos: j.clone().add(V(34, lerp(6, 8, u), lerp(26, 30, u))), look: j, lens: 34, focus: j, shake: 0.05 * (1 - u) + 0.01 }; }, { flashRamp: [BOOM, BOOM + 0.08, 0.9], flashOut: [BOOM + 0.15, BOOM + 1.0] });
  // 22 "The plane breaks apart in the sky.": front and tail drift apart, debris tumbles
  shot(SPLIT, 45.6, 'sky', 'sky', (tv, u) => { jetAt(tv); smoke.visible = true; const c = jet.position.clone().add(V(0, -1, 6)); smoke.children.forEach((m, i) => { m.position.copy(c).add(m.userData.o.clone().multiplyScalar(6 + (tv - BOOM) * 3)).add(V(0, (tv - BOOM) * 1.5, (tv - BOOM) * 4)); m.scale.setScalar(m.userData.s * 1.6); });
      debris.visible = true; debris.children.forEach((m) => { const k = tv - BOOM; m.position.copy(c).add(m.userData.o.clone().multiplyScalar(k * m.userData.sp)).add(V(0, -k * k * 2, 0)); m.rotation.set(k * 3 * m.userData.o.x, k * 2, k * 4 * m.userData.o.z); }); },
    (tv, u) => { const j = jet.position.clone().add(V(0, -2, 4)); return { pos: j.clone().add(V(lerp(70, 80, u), lerp(14, 8, u), lerp(20, 34, u))), look: j.add(V(0, -u * 6, 0)), lens: 30, focus: 45, shake: 0.015 }; });
  // 23 "Vesna is in the back of the plane.": the rear galley in red emergency light, she braces, the cabin tilts
  shot(45.6, 47.6, 'cabin', 'alarm', (tv, u) => { cabin.pax.forEach((p) => (p.visible = false)); cabin.alarm.visible = true; place(ves, 0, 0, -12.2, Math.PI); ves.set({ eyeOpen: 1.15, brow: 0.9, worry: 1, mouth: 'o', mouthOpen: 0.5, armR: 1.2, armL: 1.2, crossR: -0.5, crossL: -0.5, elbowR: 0.4, elbowL: 0.4, shock: 0.6 }); },
    (tv, u) => { const f = face(ves); return { pos: f.clone().add(V(lerp(0.6, 0.35, u), lerp(0.1, 0.0, u), lerp(-1.7, -1.2, u))), look: f.clone().add(V(0, -0.15, 0)), lens: 30, focus: f, roll: lerp(0.0, 0.4, ease(u)), shake: 0.025 }; });
  // 24 "Pinned inside by a food cart.": on the floor, the cart pressed against her, eyes shut; the world turns
  shot(47.6, 50.0, 'cabin', 'alarm', (tv, u) => { cabin.pax.forEach((p) => (p.visible = false)); cabin.alarm.visible = true; place(ves, 0.35, -0.38, -14.2, 0); ves.set({ sit: 1, knee: 0.9, eyeOpen: 0.05, worry: 1, brow: 0.2, armR: 1.3, elbowR: 0.6, armL: 1.3, elbowL: 0.6, hunch: 0.2 }); cabin.cart.position.set(0.35, 0, -0.35); cabin.cart.rotation.y = 0.15; },
    (tv, u) => { const f = face(ves); return { pos: f.clone().add(V(lerp(-1.1, -0.9, u), lerp(0.35, 0.25, u), lerp(0.35, 0.5, u))), look: f.clone().add(V(0.15, -0.2, 0.2)), lens: 30, focus: f, roll: lerp(0.3, 0.7, u), shake: 0.02 }; });
  // 25 "And that piece of the plane... falls.": above it, looking down: the tail drops away into the clouds
  shot(50.0, 53.1, 'sky', 'sky', (tv, u) => fallTail(tv, (tv - 50) * 40), (tv, u) => { const tw = tailWorld(); return { pos: tw.clone().add(V(14, lerp(30, 44, u), 12)), look: tw, lens: lerp(34, 46, u), focus: tw, roll: lerp(-0.1, 0.1, u), zoomBlur: 0.03 }; });
  // 26 "It hits a snowy, wooded mountainside.": the hillside; the tail comes in, hits the trees, snow bursts
  const HIT = 54.0;
  shot(53.1, 56.0, 'hill', 'hill', (tv, u) => {
    const k = clamp01((tv - 53.1) / (HIT - 53.1)); wreckRest(); const g = hill.wreckG; const rest = g.position.clone();
    g.position.copy(rest).add(V(-30 * (1 - k), 60 * (1 - k) * (1 - k) + 0, -20 * (1 - k))); g.rotation.x += (1 - k) * 1.2;
    const b = clamp01((tv - HIT) / 1.6); hill.snowPuffs.forEach((m) => { m.visible = tv > HIT; m.position.copy(rest).add(m.userData.o.clone().multiplyScalar(2 + b * 7)).add(V(0, b * 2 - b * b * 2.5, 0)); m.scale.setScalar(m.userData.s * (0.6 + b * 1.4) * (1 - b * 0.4)); });
    hill.near.forEach((t, i) => { t.rotation.z = Math.sin((tv - HIT) * 9 + i) * 0.12 * Math.exp(-Math.max(0, tv - HIT) * 1.5) * (tv > HIT ? 1 : 0); });
  }, (tv, u) => { const w = V(WRECK.x, hillY(WRECK.x, WRECK.z) + 2, WRECK.z); return { pos: w.clone().add(V(lerp(16, 13, u), lerp(9, 7, u), lerp(18, 15, u))), look: w.clone().add(V(-4 * (1 - ease(u * 1.3)), 6 * (1 - ease(u * 1.3)), 0)), lens: 26, focus: w, shake: bump(tv, HIT + 0.1, 0.5) * 0.07 + 0.004 }; });
  // 27 "The trees and the deep snow soften the crash.": quiet: branches still trembling, snow sifting down, slow push
  shot(56.0, 59.1, 'hill', 'hill', (tv, u) => { wreckRest(); hill.near.forEach((t, i) => (t.rotation.z = Math.sin((tv - HIT) * 9 + i) * 0.12 * Math.exp(-(tv - HIT) * 1.5))); },
    (tv, u) => { const w = V(WRECK.x, hillY(WRECK.x, WRECK.z) + 1.5, WRECK.z); return { pos: w.clone().add(V(lerp(-10, -7, u), lerp(1.5, 1.2, u), lerp(12, 9, ease(u)))), look: w, lens: 32, focus: w }; });
  // 28 "A villager, Bruno Honke, finds her.": he trudges up through the snow, the village behind him
  shot(59.1, 62.3, 'hill', 'hill', (tv, u) => { wreckRest(); lieSnow(); const z = lerp(12, 4.6, u), x = lerp(6, 4.2, u); place(honke, x, hillY(x, z), z, Math.PI + 0.2); honke.set({ walk: z / 1.0, walkAmt: 1, hunch: 0.15, eyeOpen: 1, brow: 0.6, worry: 0.6, lookY: -0.1 }); },
    (tv, u) => { const f = face(honke); return { pos: f.clone().add(V(lerp(1.6, 0.9, u), lerp(0.4, 0.2, u), lerp(-2.4, -1.9, u))), look: f.clone().add(V(0, -0.3, 0)), lens: 28, focus: f }; });
  // 29 "He was a medic in the war.": he kneels, opens his old leather bag
  const kneel = (tv) => { const p = VPOS.clone().add(V(-1.0, 0, 0.1)); place(honke, p.x, hillY(p.x, p.z) - 0.25, p.z, 1.35); honke.set({ sit: 0.55, knee: 1.05, hunch: 0.35, eyeOpen: 0.9, brow: 0.5, worry: 0.7, mouth: 'o', mouthOpen: -0.6, lookY: -0.6, pitch: 0.4, armR: 0.9, elbowR: 0.6, armL: 0.8, elbowL: 0.7 }); hill.bag.visible = true; hill.bag.position.copy(p).add(V(-0.3, hillY(p.x, p.z) + 0.1 - p.y, 0.5)); };
  shot(62.3, 63.95, 'hill', 'hill', (tv, u) => { wreckRest(); lieSnow(); kneel(tv); }, (tv, u) => { const f = face(honke); return { pos: f.clone().add(off(honke, lerp(0.5, 0.3, u), lerp(-0.15, -0.05, u), lerp(1.1, 0.85, ease(u)))), look: f.clone().add(V(0, -0.1, 0)), lens: 38, focus: f }; });
  // 30 "He keeps her alive until help comes.": over his shoulder to her, wrapped in his coat; the blue light comes up the path
  shot(63.95, 66.6, 'hill', 'hill', (tv, u) => { wreckRest(); lieSnow(); kneel(tv); vesB.set({ eyeOpen: 0.08 + bump(tv, 65.4, 0.5) * 0.25 }); hill.amb.visible = true; const az = lerp(40, 28, u); hill.amb.position.set(-6, hillY(-6, az), az); hill.amb.rotation.y = 0.2; hill.amb.userData.light.forEach((m) => (m.visible = Math.sin(tv * 14) > 0)); },
    (tv, u) => { const f = face(vesB), h = face(honke); const m = lv(f, h, 0.45); return { pos: m.clone().add(V(lerp(1.9, 1.6, u), lerp(1.1, 0.9, u), lerp(-1.0, -0.7, u))), look: m.clone().add(V(0, -0.1, 0)), lens: 30, focusMix: ease((u - 0.55) / 0.4) * 0.6, focusA: f, focusB: 20 }; });
  // 31 "Of twenty-eight people, she is the only one who survives.": dusk, very wide and still, snow falling over the forest
  shot(66.6, 71.2, 'hill', 'dusk', (tv, u) => { wreckRest(); hill.amb.visible = true; hill.amb.position.set(-2, hillY(-2, 8), 8); hill.amb.userData.light.forEach((m) => (m.visible = Math.sin(tv * 14) > 0)); },
    (tv, u) => ({ pos: V(lerp(30, 24, u), lerp(14, 11, u), lerp(40, 34, u)), look: V(0, hillY(0, -4) + 2, -4), lens: 28, focus: V(0, hillY(0, -4), -4) }));
  // 32 "Days later, she wakes from a coma.": hospital, flowers in the foreground, her eyes slowly open
  shot(71.2, 73.5, 'hosp', 'hosp', (tv, u) => { lieBed(vesB, tv); vesB.set({ eyeOpen: ease((tv - 72.3) / 0.8) * 0.7, brow: 0.1 }); },
    (tv, u) => { const f = face(vesB); const fl = V(0.22, 0.95, -1.35); return { pos: V(lerp(0.75, 0.55, u), lerp(1.25, 1.2, u), lerp(-1.75, -1.6, u)), look: f, lens: 40, focusMix: ease((u - 0.1) / 0.5), focusA: fl, focusB: f }; });
  // 33 "She remembers nothing of the fall.": she turns her head to the window; slow orbit
  shot(73.5, 76.1, 'hosp', 'hosp', (tv, u) => { lieBed(vesB, tv); vesB.set({ eyeOpen: 0.75, worry: 0.5, brow: 0.3, yaw: -0.6 * ease(u), lookX: -0.6 * ease(u), blink: blinkAt(tv, 5) }); },
    (tv, u) => { const f = face(vesB); const a = lerp(0.3, -0.2, u); return { pos: f.clone().add(V(Math.sin(a) * 0.9, 0.55, Math.cos(a) * 0.5)), look: f, lens: 36, focus: f }; });
  // 34 "She's paralysed from the waist down.": tilt from her still legs under the blanket up to her face
  shot(76.1, 78.5, 'hosp', 'hosp', (tv, u) => { lieBed(vesB, tv); vesB.set({ eyeOpen: 0.7, worry: 0.9, brow: 0.2, pitch: 0.3, lookY: 0.5, blink: blinkAt(tv, 6) }); },
    (tv, u) => { const f = face(vesB); const legs = V(-0.6, 0.9, 0.2); return { pos: V(lerp(0.7, 0.45, u), lerp(1.3, 1.5, u), lerp(1.4, 0.3, ease(u))), look: lv(legs, f, ease(u)), lens: 34, focus: lv(legs, f, ease(u)) }; });
  // 35 "But she fights.": at the parallel bars, she pulls herself up, jaw set
  const bars = hosp.bars.position;
  shot(78.5, 79.9, 'hosp', 'hosp', (tv, u) => { const s = ease(u / 0.8); place(vesB, bars.x, 0, bars.z - 0.9, 0); vesB.set({ sit: (1 - s) * 0.5, knee: (1 - s) * 0.6, armR: 0.5, armL: 0.5, crossR: -0.35, crossL: -0.35, elbowR: 0.2, elbowL: 0.2, brow: -0.2, worry: 0.6, eyeOpen: 0.9, mouth: 'line', hunch: 0.2 * (1 - s) }); },
    (tv, u) => { const f = face(vesB); return { pos: f.clone().add(V(lerp(0.4, 0.2, u), lerp(-0.25, 0, u), lerp(1.0, 0.8, u))), look: f.clone().add(V(0, -0.05, 0)), lens: 36, focus: f }; });
  // 36 "And she walks again.": step by step down the bars toward us, the nurse claps behind
  shot(79.9, 81.7, 'hosp', 'hosp', (tv, u) => { const z = lerp(bars.z - 0.9, bars.z + 0.2, u); place(vesB, bars.x, 0, z, 0); vesB.set({ walk: z / 0.8, walkAmt: 0.6, armR: 0.5, armL: 0.5, crossR: -0.35, crossL: -0.35, elbowR: 0.2, elbowL: 0.2, eyeOpen: 1, brow: 0.5, mouth: 'open', mouthOpen: 0.3 });
      hosp.nurse.position.set(bars.x + 1.6, 0, bars.z + 1.2); hosp.nurse.rotation.y = -2.2; hosp.nurse.userData.arms.forEach((a, i) => { a.rotation.x = -1.2; a.rotation.z = (i ? -1 : 1) * (0.3 + Math.abs(Math.sin(tv * 12)) * 0.3); }); },
    (tv, u) => { const f = face(vesB); return { pos: f.clone().add(V(0.9, -0.3, lerp(2.0, 1.6, u))), look: f.clone().add(V(0, -0.35, 0)), lens: 28, focus: f }; });
  // 37 "Then she goes back to work. For the same airline.": the crew office, she in uniform at a desk, smiling
  shot(81.7, 84.9, 'crew', 'crew', (tv, u) => { crew.setSwap(false); deskSit(tv); ves.set({ lookX: 0.15, brow: 0.3 }); place(clerk, 0.2, 0, 1.2, 0.6); clerk.set({ armR: 0.6 + Math.sin(tv * 7) * 0.2, elbowR: 1.2, talk: tv }); },
    (tv, u) => { const f = face(ves); return { pos: f.clone().add(V(lerp(-1.4, -0.7, ease(u)), lerp(0.2, 0.05, u), lerp(-1.9, -1.2, ease(u)))), look: f.clone().add(V(0, -0.15, 0)), lens: 32, focus: f }; });
  // 38 "Some reporters later claimed the plane broke up much lower.": the newspaper on the map desk, push in
  shot(84.9, 88.9, 'desk', 'desk', (tv, u) => { desk.travel(1); desk.X.visible = true; desk.news.visible = true; desk.book.visible = false; desk.ring.scale.setScalar(1 + 0.3 * Math.sin(tv * 3)); },
    (tv, u) => { const n = desk.news.position.clone(); return { pos: n.clone().add(V(lerp(0.5, 0.15, u), lerp(1.4, 0.85, ease(u)), lerp(1.1, 0.55, u))), look: n.clone().add(V(0, 0, -0.05)), lens: 34, focus: n, fstop: 5.6 }; });
  // 39 "But Guinness still lists it:": the record book opens on the desk
  shot(88.9, 90.8, 'desk', 'desk', (tv, u) => { desk.travel(1); desk.X.visible = true; desk.news.visible = true; desk.book.visible = true; desk.book.userData.open(ease(clamp01((u - 0.1) / 0.7))); },
    (tv, u) => { const b = desk.book.position.clone(); return { pos: b.clone().add(V(lerp(0.3, 0.2, u), lerp(1.3, 1.1, u), lerp(1.0, 0.75, u))), look: b, lens: 34, focus: b, fstop: 5.6 }; });
  // 40 "the highest fall ever survived without a parachute.": crane down onto the page
  shot(90.8, 93.9, 'desk', 'desk', (tv, u) => { desk.travel(1); desk.news.visible = true; desk.book.visible = true; desk.book.userData.open(1); },
    (tv, u) => { const p = desk.book.position.clone().add(V(0.31, 0, 0.02)); return { pos: p.clone().add(V(lerp(0.15, 0.02, u), lerp(1.0, 0.62, ease(u)), lerp(0.55, 0.18, ease(u)))), look: p, lens: 36, focus: p, fstop: 8 }; });
  // 41 "So... luck?": at the harbour, happy, the lights behind her
  shot(93.9, 96.3, 'harbour', 'harbour', (tv, u) => { place(ves, HX, 0.05, 5.0, Math.PI * 0.5 + 0.4); ves.set({ eyeOpen: 1, brow: 0.35, lookX: 0.1, blink: blinkAt(tv, 7) }); },
    (tv, u) => { const f = face(ves); return { pos: f.clone().add(off(ves, lerp(0.35, 0.15, u), -0.1, lerp(1.3, 0.95, ease(u)))), look: f, lens: 38, focus: f }; });
  // 42 "Or a miracle?": the tail resting in the snowy trees, warm light breaks through
  shot(96.3, 98.0, 'hill', 'dusk', (tv, u) => { wreckRest(); }, (tv, u) => { const w = V(WRECK.x, hillY(WRECK.x, WRECK.z) + 2, WRECK.z); return { pos: w.clone().add(V(lerp(-14, -11, u), lerp(2, 3, u), lerp(10, 8, u))), look: w, lens: 30, focus: w }; });
  // 43 "Tell me below.": in uniform at her desk, she looks into the lens and smiles
  shot(98.0, 99.5, 'crew', 'crew', (tv, u) => { deskSit(tv); ves.set({ yaw: 0.15, lookX: 0, brow: 0.4, pitch: -0.05 + bump(u, 0.6, 0.3) * 0.1 }); },
    (tv, u) => { const f = face(ves); return { pos: f.clone().add(off(ves, 0.05, 0.0, lerp(1.0, 0.7, ease(u)))), look: f, lens: 42, focus: f }; });
  // 44 "Because this is the true story of...": dive into the clouds toward the falling tail (loops to frame 0)
  shot(99.5, 120, 'sky', 'sky', (tv, u) => fallTail(tv - 100.8, 30 + (tv - 100.8) * 22), (tv, u) => {
    const k = ease(clamp01((tv - 99.5) / (DURATION - O - 99.5)));
    const near = fallCam(tv - 100.8, 0, 26, 28);
    const tw = tailWorld();
    return { pos: lv(tw.clone().add(V(-60, 120, 80)), near.pos, k), look: tw, lens: lerp(40, 28, k), focus: tw, zoomBlur: k * 0.08, shake: 0.008 };
  });

  // ---- RE-HOOK inserts (virtual times 300+, mapped from the new timeline by n2o) ----
  const IA = EDL.find((e) => e.shot === 'A'), IB = EDL.find((e) => e.shot === 'B'), ID = EDL.find((e) => e.shot === 'D'), IC = EDL.find((e) => e.shot === 'C');
  // A "A tiny mix-up. And it puts her on a plane that will never land.": the DC-9 waits on the snowy apron, slow low push
  shot(IA.vs, IA.vs + IA.d, 'apron', 'apron', (tv, u) => { apron.sign.visible = true; },
    (tv, u) => ({ pos: V(lerp(-15, -12, ease(u)), lerp(1.3, 1.6, u), lerp(-34, -28, ease(u))), look: V(-1, 3.6, -8), lens: 30, focus: V(-2, 3, -16) }));
  // B "Only one of them will survive.": down the aisle past the seated passengers, Vesna smiles at the far end
  shot(IB.vs, IB.vs + IB.d, 'cabin', 'cabin', (tv, u) => { place(ves, 0, 0, -8.6, 0); ves.set({ eyeOpen: 1, brow: 0.25, lookX: 0.1, blink: blinkAt(tv, 3) }); },
    (tv, u) => { const f = face(ves); return { pos: V(0.25, lerp(1.6, 1.5, u), lerp(-3.4, -4.6, ease(u))), look: f.clone().add(V(0, -0.25, 0)), lens: 30, focus: f }; });
  // C "It sounds like a trap. But investigators think that cart is what saved her.": same red galley, pinned by the cart;
  //   the camera pulls back and levels out so the cart holding her in place reads clearly (zoom out, not in)
  shot(IC.vs, IC.vs + IC.d, 'cabin', 'alarm', (tv, u) => { cabin.pax.forEach((p) => (p.visible = false)); cabin.alarm.visible = true; place(ves, 0.35, -0.38, -14.2, 0); ves.set({ sit: 1, knee: 0.9, eyeOpen: 0.25, worry: 0.8, brow: 0.3, armR: 1.3, elbowR: 0.6, armL: 1.3, elbowL: 0.6, hunch: 0.2, blink: blinkAt(tv, 5) }); cabin.cart.position.set(0.35, 0, -0.35); cabin.cart.rotation.y = 0.15; },
    (tv, u) => { const f = face(ves); return { pos: f.clone().add(V(lerp(-0.25, -0.35, u), lerp(1.25, 1.45, ease(u)), lerp(0.55, 0.75, u))), look: f.clone().add(V(0.1, -0.35, 0.15)), lens: 30, focus: f, roll: lerp(0.15, 0.0, ease(u)), shake: 0.008 }; });
  // D "And the hardest part... is still ahead.": she lies still, eyes open to the ceiling; the camera rises away from her
  shot(ID.vs, ID.vs + ID.d, 'hosp', 'hosp', (tv, u) => { lieBed(vesB, tv); vesB.set({ eyeOpen: 0.7, worry: 0.8, brow: 0.25, mouth: 'flat', lookY: 0.3, blink: blinkAt(tv, 7) }); },
    (tv, u) => { const f = face(vesB); return { pos: f.clone().add(V(lerp(0.35, 0.5, u), lerp(1.0, 1.5, ease(u)), lerp(0.45, 0.7, u))), look: f, lens: 36, focus: f }; });

  // Zelva camera grammar, one preset per shot in shot order (brain/zelva-camera-v2.md).
  // Sky / hill shots sit far from their subject, so dolly / crane are kept small there (they scale with the distance).
  const CAM = [
    { zm: { preset: 'followFall', dolly: 0, crane: -0.2 } },            // 0 hook: tail tumbles, fall with it
    { zm: { preset: 'groundLookUp', crane: 0 } },                       // 1 "no parachute", below the tail
    { zm: { preset: 'drift' } },                                        // 2 hospital, eyes open
    { zm: { preset: 'drift', roll: 0.4 } },                             // 3 roster board
    { zm: { preset: 'craneUp', dolly: 0, crane: 0.12 } },               // 4 DC-9 on the apron, context
    { zm: { preset: 'pullReveal', dolly: 0, crane: 0, push: -0.12 } },  // 5 "January 1972", back into the room
    { zm: { preset: 'pushFace', dolly: 0.05 } },                        // 6 portrait, cap on
    { zm: { preset: 'drift' } },                                        // 7 walks toward us
    { zm: { preset: 'drift', roll: 1.0 } },                             // 8 globe, rack to her
    { zm: { preset: 'pullReveal', dolly: -0.1, crane: 0 } },            // 9 crew office
    { zm: { preset: 'slideFaces', slide: 0.15, aim: 1 } },              // 10 two VESNA cards
    { zm: { preset: 'pushFace', dolly: 0 } },                           // 11 the cards swap
    { zm: { preset: 'topDownSpin', roll: 8 } },                         // 12 map to Copenhagen
    { zm: { preset: 'pushFace', dolly: 0.05 } },                        // 13 "she's thrilled"
    { zm: { preset: 'craneUp', dolly: 0, crane: 0.1 } },                // 14 over the canal, she is small
    { zm: { preset: 'groundLookUp' } },                                 // 15 "January 26th", under the nose
    { zm: { preset: 'pullReveal', dolly: -0.1, crane: 0.04 } },         // 16 top of the stairs, waves
    { zm: { preset: 'drift' } },                                        // 17 cabin, walks toward us
    { zm: { preset: 'orbitHero', orbit: 14, crane: 0 } },               // 18 jet over the clouds
    { zm: { preset: 'pullReveal', dolly: 0, crane: 0, push: -0.15 } },  // 19 "ten kilometres up"
    { zm: { preset: 'drift', roll: 0.4 } },                             // 20 bomb in the hold
    { zm: { preset: 'crashFace', dolly: 0.08 } },                       // 21 "explodes"
    { zm: { preset: 'pullReveal', dolly: -0.1, crane: 0.04 } },         // 22 the plane breaks apart
    { zm: { preset: 'pushFace', dolly: 0.04 } },                        // 23 rear galley, red light
    { zm: { preset: 'drift', roll: 1.2 } },                             // 24 pinned by the cart
    { zm: { preset: 'followFall', dolly: 0, crane: -0.12 } },           // 25 above the tail, falling
    { zm: { preset: 'rushAtLens', push: 0.3, dolly: 0 } },              // 26 it hits the mountain
    { zm: { preset: 'pullReveal', dolly: -0.12, crane: 0.04 } },        // 27 quiet aftermath
    { zm: { preset: 'drift' } },                                        // 28 Bruno Honke trudges up
    { zm: { preset: 'drift', roll: 0.4 } },                             // 29 kneels, opens his bag
    { zm: { preset: 'slideFaces', slide: 0.12, aim: 1 } },              // 30 over his shoulder, ambulance
    { zm: { preset: 'craneUp', dolly: -0.04, crane: 0.1 } },            // 31 "the only one who survives"
    { zm: { preset: 'pushFace', dolly: 0.04 } },                        // 32 wakes from the coma
    { zm: { preset: 'pullReveal', dolly: -0.1, crane: 0.04 } },         // 33 "remembers nothing"
    { zm: { preset: 'drift' } },                                        // 34 paralysed, legs to face
    { zm: { preset: 'groundLookUp' } },                                 // 35 "but she fights"
    { zm: { preset: 'orbitHero', orbit: 14, crane: 0 } },               // 36 walks again
    { zm: { preset: 'pullReveal', dolly: -0.12 } },                     // 37 back to work
    { zm: { preset: 'drift' } },                                        // 38 newspaper claims
    { zm: { preset: 'drift', roll: 0.3 } },                             // 39 the Guinness book
    { zm: { preset: 'craneDown', crane: -0.15 } },                      // 40 onto the page
    { zm: { preset: 'pullReveal', dolly: -0.15 } },                     // 41 "so... luck?"
    { zm: { preset: 'groundLookUp', crane: 0.04 } },                    // 42 "or a miracle?"
    { zm: { preset: 'drift' } },                                        // 43 "tell me below"
    { zm: { preset: 'followFall', dolly: 0, crane: 0, push: 0.1 } },    // 44 loop: dive back into the clouds
    { zm: { preset: 'drift' } },                                        // A the plane that will never land
    { zm: { preset: 'drift' } },                                        // B only one of them
    { zm: { preset: 'drift' } },                                        // D the hardest part
    { zm: { preset: 'drift' } },                                        // C the cart saved her
  ];
  if (CAM.length !== S.length) console.warn(`ep2 CAM table ${CAM.length} != shots ${S.length}`);
  S.forEach((sh, i) => Object.assign(sh, CAM[i] || {}));

  const CUTS = S.slice(1).filter((s) => s.s < 200).map((s) => o2n(s.s + O, 'start')).concat(EDL.filter((e) => e.type === 'ins').map((e) => o2n(e.at, 'end')));
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }

  function applyLight(name, sh) {
    const L = LIGHTS[name];
    LIGHT_U.uKey.value.set(...L.key).normalize();
    LIGHT_U.uKeyColor.value.setRGB(...L.keyC); LIGHT_U.uShadeColor.value.setRGB(...L.shade); LIGHT_U.uRimColor.value.setRGB(...L.rim); LIGHT_U.uShadeColor.value.lerp(new THREE.Color(1, 0.98, 0.95), 0.14); LIGHT_U.uKeyColor.value.multiplyScalar(1.04);
    SCENE_U.uFogColor.value.set(L.fog); SCENE_U.uFogDensity.value = L.dens; SCENE_U.uGlobalTint.value.setRGB(...L.tint);
    sky.visible = !!L.sky;
    if (L.sky) { const u = sky.userData.u; u.uLow.value.set(L.sky[0]); u.uMid.value.set(L.sky[1]); u.uTop.value.set(L.sky[2]); u.uSun.value.set(...(L.sun || [0.3, 0.25, -1])).normalize(); }
    renderer.setClearColor(new THREE.Color(L.clear || L.fog));
  }

  function renderAt(tNew) {
    const t = n2o(tNew);
    const tv = t - O;
    const sh = S.find((s) => tv >= s.s && tv < s.e) || S[S.length - 1];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    for (const k in SETS) SETS[k].visible = k === sh.set;
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.set({ ...DEF }); });
    // per-frame resets of props
    smoke.visible = false; debris.visible = false; wisps.visible = false; jet.userData.front.visible = true; jet.visible = false;
    hill.snowPuffs.forEach((m) => (m.visible = false)); hill.amb.visible = false; hill.coat.visible = false; hill.bag.visible = false; hill.wreckG.visible = false;
    hill.near.forEach((t2) => (t2.rotation.z = 0));
    cabin.pax.forEach((p) => (p.visible = true)); cabin.alarm.visible = false; cabin.cart.position.set(0, 0, -0.5); cabin.cart.rotation.y = 0;
    hosp.blanket.position.set(0, 0.74, 0.3); hosp.blanket.scale.set(1, 1, 1); hosp.nurse.position.set(1.9, 0, 1.4); hosp.nurse.rotation.y = -2.4; hosp.nurse.userData.arms.forEach((a, i) => { a.rotation.set(0, 0, (i ? -1 : 1) * 0.1); });
    apron.sign.visible = true;
    applyLight(sh.light, sh);
    sh.cast(tv, u);

    // living background: smoke from chimneys, people walking on the quay, crew working, snow
    room.smoke.forEach((s, i) => { const k = ((tv * 0.25 + i / 10) % 1); s.position.set(-4 + (i % 3) * 9 + k * 2, 9 + k * 6, -12 - (i % 3) * 4); s.scale.setScalar(0.5 + k * 1.4); });
    hill.smoke.forEach((s) => { const k = ((tv * 0.2 + s.userData.k / 4) % 1); s.position.copy(s.userData.base).add(V(k * 2, k * 6, 0)); s.scale.setScalar(0.5 + k * 1.5); });
    if (sh.set === 'harbour') harb.people.forEach((p, i) => { p.position.x = p.userData.x0 + ((tv * 1.1 * p.userData.dir + 60) % 8) - 4; if (p.userData.z0 === undefined) p.userData.z0 = p.position.z; const nr = clamp01(1 - Math.abs(p.position.x - HX - 0.8) / 3); p.position.z = lerp(p.userData.z0, 6.7, nr * nr * (3 - 2 * nr)); p.userData.walk(tv * 6 + i, 1); }); // walkers step round Vesna and the close camera
    if (sh.set === 'apron') apron.crew.forEach((c, i) => c.userData.walk(tv * 5 + i, 0.5));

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
    snowA.userData.update(t, camera); snowH.userData.update(t, camera); snowK.userData.update(t, camera);

    const right = V(1, 0, 0).applyQuaternion(camera.quaternion), back = V(0, 0, 1).applyQuaternion(camera.quaternion);
    LIGHT_U.uFlashDir.value.copy(right.multiplyScalar(-1).add(back.multiplyScalar(0.35))).normalize();
    let flash = 0, white = 0;
    if (sh.flashRamp) { const [a, b, m] = sh.flashRamp; flash = m * ease((tv - a) / (b - a)); }
    if (sh.flashOut) { const [a, b] = sh.flashOut; flash *= 1 - ease((tv - a) / (b - a)); }
    white = bump(tv, BOOM + 0.05, 0.25) * 0.85;
    // alarm light pulses in the galley
    if (sh.light === 'alarm') { const p = 0.5 + 0.5 * Math.sin(tv * 10); SCENE_U.uGlobalTint.value.setRGB(1, 0.75 + 0.2 * p, 0.75 + 0.2 * p); }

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
    f.uFlashWhite.value = white; f.uFade.value = 0; f.uFlash.value = flash; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = flash;
    drawText(tNew);
    post.render(scene, camera);
  }
  return { renderAt, DURATION: NEW_DUR, W, H, shots: S.map((s) => { if (s.s >= 200) { const e = EDL.find((x) => x.vs === s.s); const a = o2n(e.at, 'end'); return [a, a + e.d]; } return [o2n(s.s + O, 'start'), o2n(s.e + O, 'end')]; }), dbg: { camera, scene, ves, jet, hill, desk, vesB, hosp } };
}
