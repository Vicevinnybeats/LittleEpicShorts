// Day 11 (~80 s): "One man had only minutes to decide if the world would end. And he said no."
// 26 Sept 1983, just after midnight: in the early-warning command bunker near Moscow (Serpukhov-15) the satellite system
// reports one launch, then five. Duty officer Stanislav Petrov (44) judges it a false alarm (a real attack would be
// hundreds, the ground radar shows nothing) and reports it as one. Nothing comes: sunlight on high clouds had fooled the
// satellites. No reward; the story came out in 1998; later honours (World Citizen Award 2004, Dresden Peace Prize 2013);
// he said he was just in the right place at the right time. Owner rules: plain grey-green uniforms without insignia, no
// flags, no stars, no hammer-and-sickle, no logos, no explosions (only dim "what if" arcs on the wall map), no faces in
// the sky. Rigs: person.js. Sets: sets_ep11.js. Camera: Zelva layer (zcam.js presets). Shot times are VOICE times.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U } from './toon.js';
import { makeSky2 } from './sets_ep2.js';
import { makeStars } from './sets_ep3.js';
import { makeStarfield, makeEarth } from './sets_ep10.js';
import { zelvaMove } from './zcam.js';
import { makeBunker, makeOutside, makeSatellite, makeCloudSea, makeFlat, makeHall, makeAward, drawWarMap, drawBanner, drawDeskScreen, drawEmptyScope, drawOpScreen, drawStatus, BK, OUT, FL, HL, LAUNCH_PT } from './sets_ep11.js';

const W = 1080, H = 1920;
const O = 0.3;
export const DURATION = 80.4;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);

const SUN = V(-0.55, 0.3, 0.78).normalize();
const LIGHTS = {
  bunker: { key: [0.2, 0.9, 0.35], keyC: [0.92, 0.98, 0.9], shade: [0.46, 0.52, 0.5], rim: [0.85, 0.95, 0.9], fog: '#2a302c', dens: 0.012, tint: [1, 1, 1] },
  alarm: { key: [0.2, 0.9, 0.35], keyC: [1, 0.58, 0.5], shade: [0.42, 0.2, 0.22], rim: [1, 0.42, 0.32], fog: '#2a1210', dens: 0.014, tint: [1, 0.86, 0.84] },
  night: { key: [-0.4, 0.55, -0.6], keyC: [0.78, 0.85, 1.0], shade: [0.3, 0.34, 0.48], rim: [0.6, 0.7, 1], fog: '#1a2438', dens: 0.0012, tint: [1, 1, 1], sky: ['#26324e', '#121c34', '#060a18'] },
  dawn: { key: [0.6, 0.3, -0.7], keyC: [1, 0.84, 0.7], shade: [0.42, 0.42, 0.55], rim: [1, 0.8, 0.6], fog: '#8a8aa0', dens: 0.0012, tint: [1, 1, 1], sky: ['#f0b890', '#a0a8c0', '#4a5a80'], sun: [0.6, 0.08, -0.8] },
  orbit: { key: [SUN.x, SUN.y, SUN.z], keyC: [1, 0.98, 0.94], shade: [0.24, 0.27, 0.36], rim: [0.6, 0.8, 1], fog: '#02040a', dens: 0, tint: [1, 1, 1], clear: '#02040a' },
  clouds: { key: [0.1, 0.35, -1], keyC: [1, 0.88, 0.7], shade: [0.5, 0.52, 0.68], rim: [1, 0.9, 0.7], fog: '#e8c8a8', dens: 0.00012, tint: [1, 1, 1], sky: ['#ffc890', '#8aa8d8', '#2a4a90'], sun: [0.1, 0.1, -1] },
  home: { key: [-0.5, 0.8, 0.3], keyC: [1, 0.86, 0.66], shade: [0.46, 0.4, 0.42], rim: [1, 0.85, 0.6], fog: '#3a3028', dens: 0.01, tint: [1, 1, 1] },
  hall: { key: [0.1, 0.9, 0.4], keyC: [1, 0.9, 0.74], shade: [0.44, 0.36, 0.38], rim: [1, 0.86, 0.66], fog: '#2a2020', dens: 0.012, tint: [1, 1, 1] },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 16000);
  await document.fonts.load('900 100px Poppins'); await document.fonts.load('italic 600 100px Poppins'); await document.fonts.load('800 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(5); scene.add(sky);

  // ---------- sets ----------
  const bk = makeBunker(), out = makeOutside(), flat = makeFlat(), hall = makeHall(), cl = makeCloudSea();
  out.add(makeStars(2400, 1400, 31));
  const orb = new THREE.Group(); const earth = makeEarth(640, SUN); orb.add(earth); const stars = makeStarfield(3000, 9000, 23); orb.add(stars);
  const sat = makeSatellite(); sat.position.set(0, 300, 1020); sat.rotation.set(0.3, 0.5, 0.1); orb.add(sat);
  const eGlint = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: '#fff4d8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); orb.add(eGlint);
  [bk, out, flat, hall, cl, orb].forEach((g) => scene.add(g));
  const SETS = { bunker: [bk], out: [out], flat: [flat], hall: [hall], clouds: [cl], orbit: [orb] };
  const ALL = [bk, out, flat, hall, cl, orb];
  const BU = bk.userData, OU = out.userData;
  const ph = BU.phone, PU = ph.userData;
  const award = makeAward(); scene.add(award);

  // ---------- people ----------
  const pet = makePerson('greyOfficer', { peaked: null, hair: '#2a2420', age: 0.4, tie: '#2a2a2a' });
  const petOld = makePerson('old', { hair: '#c8c4bc', jacket: '#6a5a4a', shirt: '#d8d0c0', glasses: false, age: 0.85 });
  const opA = makePerson('greyOfficer', { peaked: null, hair: '#5a4030', age: 0.2, tie: '#2a2a2a', jacket: '#5a6458', trousers: '#4a5048' });
  const opB = makePerson('greyOfficer', { peaked: null, hair: '#1d1a24', age: 0.3, tie: '#2a2a2a', glasses: true, jacket: '#5a6458', trousers: '#4a5048' });
  const opC = makePerson('greyOfficer', { peaked: null, hair: '#7a6a58', age: 0.35, tie: '#2a2a2a', moustache: true, jacket: '#5a6458', trousers: '#4a5048' });
  const PEOPLE = { pet, petOld, opA, opB, opC };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, noBrows: 0, hatOff: 0, handR: null, handL: null };
  const place = (p, x, y, z, ry = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(0, ry, 0); };
  const blinkAt = (tv, seed) => { const q = (tv + seed * 1.37) % 3.3; return bump(q, 0.1, 0.08); };
  const front = (p, d, side = 0, up = 0) => { const a = p.root.rotation.y; return p.point('face').add(V(Math.sin(a) * d + Math.cos(a) * side, up, Math.cos(a) * d - Math.sin(a) * side)); };
  const face = (p) => p.point('face');
  const fwdOf = (p) => { const a = p.root.rotation.y; return V(Math.sin(a), 0, Math.cos(a)); };
  const rightOf = (p) => { const a = p.root.rotation.y; return V(-Math.cos(a), 0, Math.sin(a)); };
  const rel = (p, d, s = 0, h = 0) => p.point('chest').add(fwdOf(p).multiplyScalar(d)).add(rightOf(p).multiplyScalar(s)).add(V(0, h, 0));
  const walkTo = (p, A, B, u, speed = 9) => { const pos = lv(A, B, u); const d = B.clone().sub(A); place(p, pos.x, pos.y, pos.z, Math.atan2(d.x, d.z)); p.set({ walk: u * speed, walkAmt: 1 }); };
  const TENSE = { brow: 0.45, worry: 0.35, mouth: 'flat' };
  const CALM = { brow: -0.05, mouth: 'line' };

  // ---------- bunker state: alarm, map, banner, screens, beacons, clock ----------
  let AL = 0;
  const alarm = (tv, on) => { AL = on ? 1 : 0; BU.beacons.forEach((b) => b.userData.set(tv, on)); BU.lamps.forEach((m) => { m.material.color.set(on ? '#5a3a34' : '#e8f0e8'); }); banner(on && Math.sin(tv * 9) > -0.3); deskScr(on); opScr(on); };
  let mapKey = '';
  const map = (st) => { const s = { n: 0, ghost: 0, what: 0, alarm: AL, ...st }; const k = `${s.n}|${s.alarm}|${Math.round(s.ghost * 20)}|${Math.round(s.what * 20)}`; if (k === mapKey) return; mapKey = k; s.ghost = Math.round(s.ghost * 20) / 20; s.what = Math.round(s.what * 20) / 20; BU.map.userData.redraw((c) => drawWarMap(c, s)); };
  let banK = -1; const banner = (on) => { const k = on ? 1 : 0; if (k === banK) return; banK = k; BU.banner.userData.redraw((c) => drawBanner(c, k)); };
  let dsK = -1; const deskScr = (on) => { const k = on ? 1 : 0; if (k === dsK) return; dsK = k; BU.dscr.userData.redraw((c) => drawDeskScreen(c, k)); BU.sideB.forEach((b, i) => b.userData.redraw((c) => drawStatus(c, i ? 1 : -1, k))); };
  let osK = -1; const opScr = (on) => { const k = on ? 1 : 0; if (k === osK) return; osK = k; };
  let scK = -1; const scope = (a) => { const q = Math.round(((a % 6.283) + 6.283) % 6.283 * 12) / 12; if (q === scK) return; scK = q; BU.scope.userData.redraw((c) => drawEmptyScope(c, q)); };
  const clock = (h, m, s) => BU.clock.userData.setTime(h, m, s);
  const MAPP = (x, y) => V(BK.MAP.x + x, BK.MAP.y + y, BK.MAP.z + 0.02); // map canvas coords -> world

  // ---------- Petrov at the duty desk ----------
  const DY = BK.DESK_Y;
  const handset = PU.handset;
  const phoneRest = () => { PU.rest(); };
  const petSeat = (tv, s = {}, hands = 'desk') => {
    place(pet, BK.SEAT.x, BK.PLAT, BK.SEAT.z, Math.PI);
    pet.set({ sit: 1, blink: blinkAt(tv, 1), armR: 0.5, elbowR: 1.2, armL: 0.5, elbowL: 1.2, ...CALM, ...s }); pet.sitOn(BK.SEAT_Y);
    if (hands === 'desk' || hands === 'phoneR') pet.reach('R', V(0.22, DY + 0.02, 0.58));
    if (hands === 'desk') pet.reach('L', V(-0.25, DY + 0.02, 0.58));
    if (hands === 'log') { pet.reach('R', BK.LOG.clone().add(V(0.1, 0.05, 0.02))); pet.reach('L', BK.LOG.clone().add(V(-0.12, 0.04, 0.05))); }
  };
  // the handset: k 0 in the cradle .. 1 at his left ear; the left hand holds it; the cord follows
  const phoneLift = (k, rest = false) => {
    ph.updateMatrixWorld(true);
    const restW = ph.localToWorld(PU.REST.pos.clone());
    const ear = face(pet).add(rightOf(pet).multiplyScalar(-0.13)).add(V(0, -0.06, 0)).add(fwdOf(pet).multiplyScalar(-0.02));
    const target = lv(restW.clone().add(V(0, 0.03, 0)), ear, ease(k));
    pet.set({ handL: 'grip' }); pet.reach('L', target, { quiet: true });
    const hp = pet.point('handL');
    handset.position.copy(ph.worldToLocal(hp.clone()));
    handset.rotation.set(0, lerp(0, -0.25 + Math.PI / 2, ease(k)), lerp(0, 1.35, ease(k)));
    handset.updateMatrixWorld(true);
    PU.cord(handset.localToWorld(V(-0.12, -0.02, 0)));
  };

  // operators (row 2, named rigs) + the radar operator on the platform
  const OPS = [[opA, -0.5, 3], [opB, 0.5, 5]];
  const opsSeat = (tv, turn = 0, s = {}) => {
    OPS.forEach(([p, x, seed], i) => {
      const z = BK.ROWS[1] + 0.68; const look = Math.atan2(0 - x, 0.6 - z);
      place(p, x, 0, z, lerp(Math.PI, look + (i ? 2 * Math.PI : 0) - (i ? 0 : 0), 0) + (turn ? (i ? 1 : -1) * 0 : 0));
      p.root.rotation.y = turn ? lerp(Math.PI, (x < 0 ? Math.PI * 0.55 : Math.PI * 1.42), turn) : Math.PI;
      p.set({ sit: 1, blink: blinkAt(tv, seed), armR: 0.5, elbowR: 1.2, armL: 0.5, elbowL: 1.2, ...TENSE, yaw: turn ? (x < 0 ? -0.9 : 0.9) * turn : 0, lookY: turn ? 0.5 * turn : -0.2, ...s });
      p.sitOn(BK.OSEAT);
      if (!turn) { p.reach('R', V(x - 0.18, BK.ODESK + 0.02, BK.ROWS[1] + 0.46)); p.reach('L', V(x + 0.18, BK.ODESK + 0.02, BK.ROWS[1] + 0.46)); }
      else { p.reach(x < 0 ? 'L' : 'R', V(x + (x < 0 ? 0.3 : -0.3), BK.ODESK + 0.02, BK.ROWS[1] + 0.46)); }
    });
  };
  const extrasTurn = (k) => BU.extras.forEach((e, i) => { const s = e.position.x < 0 ? 1 : -1; e.rotation.y = Math.PI - s * 0.9 * k; e.userData.head.rotation.set(-0.35 * k, -s * 1.1 * k, 0); });
  const radarOp = (tv, s = {}) => { place(opC, BK.SCOPE_SEAT.x, BK.PLAT, BK.SCOPE_SEAT.z, Math.PI); opC.set({ sit: 1, blink: blinkAt(tv, 7), armR: 0.5, elbowR: 1.2, armL: 0.5, elbowL: 1.2, lookY: -0.2, ...TENSE, ...s }); opC.sitOn(BK.SEAT_Y); opC.reach('R', V(BK.SCOPE.x + 0.3, DY + 0.02, 0.64)); opC.reach('L', V(BK.SCOPE.x - 0.3, DY + 0.02, 0.64)); };
  // the whole bunker crew in place (named rigs + the radar operator)
  const crew = (tv, turn = 0) => { opsSeat(tv, turn); radarOp(tv); extrasTurn(turn); };
  // Petrov standing at the rail, both hands on it
  const petRail = (tv, s = {}) => { place(pet, 0, BK.PLAT, BK.RAIL_Z + 0.3, Math.PI); pet.set({ blink: blinkAt(tv, 1), armR: 0.6, elbowR: 0.6, armL: 0.6, elbowL: 0.6, ...TENSE, ...s }); pet.reach('R', V(0.26, BK.RAIL_Y + 0.03, BK.RAIL_Z)); pet.reach('L', V(-0.26, BK.RAIL_Y + 0.03, BK.RAIL_Z)); };

  // ---------- orbit ----------
  const satCam = (d, side, up) => { const p = sat.position.clone(); return p.add(V(side, up, d)); };
  // ---------- flat + hall ----------
  const oldSofa = (tv, s = {}) => { place(petOld, FL.SOFA.x - 0.35, 0, FL.SOFA.z + 0.1, 0); petOld.set({ sit: 1, blink: blinkAt(tv, 2), armR: 0.4, elbowR: 1.0, armL: 0.4, elbowL: 1.0, ...CALM, ...s }); petOld.sitOn(FL.SEAT_Y); const lap = (sd) => petOld.root.position.clone().setY(FL.SEAT_Y + 0.18).add(fwdOf(petOld).multiplyScalar(0.22)).add(rightOf(petOld).multiplyScalar(sd)); petOld.reach('R', lap(0.14)); petOld.reach('L', lap(-0.14)); };
  const oldWindow = (tv, s = {}) => { place(petOld, 2.08, 0, 0.0, Math.PI / 2); petOld.set({ blink: blinkAt(tv, 2), ...CALM, lookY: 0.05, ...s }); petOld.reach('R', V(2.33, FL.SILL_Y + 0.03, 0.25)); petOld.reach('L', V(2.33, FL.SILL_Y + 0.03, -0.25)); };
  const oldStage = (tv, s = {}) => { place(petOld, HL.SPOT.x, HL.STAGE, HL.SPOT.z, 0); petOld.set({ blink: blinkAt(tv, 2), ...CALM, brow: 0.1, armR: 0.8, elbowR: 1.4, armL: 0.8, elbowL: 1.4, ...s }); const a = rel(petOld, 0.3, 0, -0.08); award.visible = true; award.position.copy(a).add(V(0, -0.15, 0)); award.rotation.set(0, 0, 0); petOld.reach('R', a.clone().add(V(0.07, -0.02, 0))); petOld.reach('L', a.clone().add(V(-0.07, -0.02, 0))); };

  const post = makePost(renderer, W, H);

  // ---------- captions, word cards, lower thirds ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w) || /\.\.\.$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [10.02, 11.2, 'NEAR MOSCOW'], [11.23, 13.3, 'SEPTEMBER 1983'], [14.87, 16.2, 'JUST AFTER MIDNIGHT'], [27.69, 28.85, 'FIVE MISSILES'],
    [52.86, 54.25, 'FALSE ALARM'], [59.86, 61.9, 'SUNLIGHT ON CLOUDS'], [63.33, 64.33, 'THE TWIST'], [64.35, 65.83, 'NO MEDAL'],
    [67.11, 69.08, 'SECRET UNTIL 1998'], [69.1, 71.3, 'HONOURED IN 2004'],
  ].map(([s, e, text]) => ({ s: s + O, e: e + O, text }));
  const LOWER = [{ s: 6.38 + O, e: 8.15 + O, text: 'STANISLAV PETROV', sub: 'DUTY OFFICER' }];
  let capKey = '';
  function drawText(t) {
    const ch = capChunks.find((c) => t >= c.s && t < c.e);
    const cd = CARDS.find((c) => t >= c.s && t < c.e);
    const lo = LOWER.find((c) => t >= c.s && t < c.e);
    const pop2 = ch ? Math.min(1, (t - ch.s) / 0.12) : 1;
    const cpop = cd ? Math.min(1, (t - cd.s) / 0.16) : 1;
    const lpop = lo ? Math.min(1, (t - lo.s) / 0.3) : 1;
    const key = (ch ? ch.text + pop2.toFixed(2) : '') + '|' + (cd ? cd.text + cpop.toFixed(2) : '') + '|' + (lo ? lo.text + lpop.toFixed(2) : '');
    if (key === capKey) return;
    capKey = key;
    const g = post.capCanvas.getContext('2d');
    g.clearRect(0, 0, W, H);
    g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (ch) {
      const size = 92 * (1.15 - 0.15 * pop2);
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
      g.fillStyle = '#d8282c'; g.fillRect(-w / 2 - 34, 56, w + 68, 16);
      g.fillStyle = PAL.cream; g.fillText(cd.text, 0, 4);
      g.restore();
    }
    if (lo) {
      const x = 70 - (1 - expoOut(lpop)) * 400, y = H * 0.635;
      g.textAlign = 'left'; g.font = '900 64px Poppins'; const w0 = g.measureText(lo.text).width; const kk = Math.min(1, 900 / (w0 + 48)); g.font = `900 ${Math.floor(64 * kk)}px Poppins`; const w = g.measureText(lo.text).width;
      g.fillStyle = PAL.ink; g.fillRect(x - 24, y - 52, w + 48, 104);
      g.fillStyle = '#d8282c'; g.fillRect(x - 24, y - 52, 12, 104);
      g.fillStyle = PAL.cream; g.fillText(lo.text, x, y + 2);
      g.font = '900 36px Poppins'; const w2 = g.measureText(lo.sub).width;
      g.fillStyle = PAL.butter; g.fillRect(x - 24, y + 52, w2 + 48, 56); g.fillStyle = PAL.ink; g.fillText(lo.sub, x, y + 82);
      g.textAlign = 'center';
    }
    post.capTex.needsUpdate = true;
  }

  // ---------- shots ----------
  const S = [];
  const shot = (s, e, set, light, cast, cam, extra = {}) => S.push({ s, e, set, light, cast, cam, ...extra });
  let fade = 0, flashW = 0;

  // the alarm moment (hook + loop): Petrov's face lit red, the LAUNCH light flashing behind the beacons
  const hookCast = (tv) => { alarm(tv, true); map({ n: 5 }); clock(0, 15, 20 + tv); crew(tv); petSeat(tv, { ...TENSE, brow: 0.55, lookY: 0.12, lookX: -0.05 }); phoneRest(); };
  const hookCam = () => { const f = face(pet); return { pos: front(pet, 0.62, 0.2, 0.0), look: f.clone().add(V(0, -0.03, 0)), lens: 26, focus: f, fstop: 2.4 }; };
  // ===== HOOK "One man had only": his face, red, the beacons turning behind him
  shot(-1, 1.28, 'bunker', 'alarm', hookCast, (tv, u) => hookCam(), { zm: { preset: 'pushFace' } });
  // "minutes to decide": over his shoulder, the wall map with five launch marks, the LAUNCH light
  shot(1.28, 2.66, 'bunker', 'alarm', hookCast,
    (tv, u) => { const f = face(pet); return { pos: V(0.55, 2.35, 2.3), look: lv(f, MAPP(-1.5, 0.6), 0.55), lens: 22, focus: f, fstop: 6 }; }, { zm: { preset: 'craneDown', dist: 1.2 } });
  // "if the world would end.": the whole Earth from orbit, the satellite in front
  shot(2.66, 4.27, 'orbit', 'orbit', (tv, u) => { eGlint.material.opacity = 0; },
    (tv, u) => ({ pos: satCam(16, 6, 4), look: lv(sat.position, V(0, 0, 0), 0.25), lens: 22, focus: sat.position, fstop: 16 }), { zm: { preset: 'pullReveal' } });
  // "And he said no.": he lifts the handset, steady
  shot(4.27, 6.38, 'bunker', 'alarm', (tv, u) => { hookCast(tv); petSeat(tv, { ...TENSE, brow: 0.3, lookX: -0.1 }, 'phoneR'); phoneLift(clamp01((tv - 4.3) / 1.0)); },
    (tv, u) => { const f = face(pet); return { pos: f.clone().addScaledVector(rightOf(pet), 0.6).addScaledVector(fwdOf(pet), 0.75).add(V(0, 0.02, 0)), look: f.clone().addScaledVector(rightOf(pet), -0.04).add(V(0, -0.06, 0)), lens: 26, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace' } });

  // ===== "Stanislav Petrov.": at his desk before the alarm, writing the log
  const calmCast = (tv, s = {}, hands = 'log') => { alarm(tv, false); map({ n: 0 }); clock(0, 12, 30 + tv); crew(tv); petSeat(tv, { ...CALM, lookY: -0.35, ...s }, hands); phoneRest(); };
  shot(6.38, 8.18, 'bunker', 'bunker', (tv) => calmCast(tv),
    (tv, u) => { const f = face(pet); return { pos: front(pet, 0.95, -0.55, 0.12), look: f.clone().add(V(0, -0.18, 0)), lens: 24, focus: f, fstop: 3.2 }; }, { zm: { preset: 'orbitHero' } });
  // "An officer in a secret bunker": outside, the portal lamp in the forest at night, the masts
  const outNight = (tv) => { OU.dish.rotation.y = tv * 0.6; OU.topL.forEach(([m, h]) => { h.material.opacity = 0.15 + 0.15 * Math.sin(tv * 3); }); };
  shot(8.18, 10.02, 'out', 'night', outNight,
    (tv, u) => ({ pos: V(13, 6.5, 38), look: V(0, 3.2, 7), lens: 24, focus: V(0, 2, 9), fstop: 8 }), { zm: { preset: 'craneDown', dist: 6 } });
  // "near Moscow.": high and wide: the mound, the masts, the forest, the city glow on the horizon
  shot(10.02, 11.23, 'out', 'night', outNight,
    (tv, u) => ({ pos: V(-40, 34, 70), look: V(60, 4, -120), lens: 22, focus: V(0, 0, 0), fstop: 11 }), { zm: { preset: 'pullReveal' } });
  // "September 1983.": inside, wide from the back: the platform, two rows of operators, the map
  shot(11.23, 13.39, 'bunker', 'bunker', (tv) => calmCast(tv),
    (tv, u) => ({ pos: V(-5.2, 4.0, 5.6), look: V(-0.5, 1.8, -6), lens: 20, focus: V(0, 1.5, -2), fstop: 8 }), { zm: { preset: 'slideFaces' } });
  // "A tense year.": two operators at their screens, profile, screen light
  shot(13.39, 14.87, 'bunker', 'bunker', (tv) => calmCast(tv, {}, 'desk'),
    (tv, u) => { const f = face(opA); return { pos: V(-2.3, 1.5, -4.75), look: lv(f, face(opB), 0.3), lens: 24, focus: f, fstop: 3 }; }, { zm: { preset: 'drift' } });
  // "Just after midnight.": the wall clock, then the room
  shot(14.87, 16.23, 'bunker', 'bunker', (tv) => { calmCast(tv, {}, 'desk'); clock(0, 14, 40 + tv * 2); },
    (tv, u) => { const c = BK.CLOCK.clone(); return { pos: c.clone().add(V(1.0, -0.7, 2.8)), look: c.clone().add(V(0.3, -0.25, 0)), lens: 26, focus: c, fstop: 4 }; }, { zm: { preset: 'pullReveal' } });
  // "His job: watch the satellites": the satellite above the Earth
  shot(16.23, 18.03, 'orbit', 'orbit', (tv, u) => { eGlint.material.opacity = 0; },
    (tv, u) => ({ pos: satCam(9, -5, 3), look: sat.position.clone().add(V(0, -1, 0)), lens: 24, focus: sat.position, fstop: 11 }), { zm: { preset: 'orbitHero' } });
  // "for missiles coming from America.": over his shoulder, the satellite tracks on the wall map
  shot(18.03, 20.66, 'bunker', 'bunker', (tv) => calmCast(tv, { lookY: 0.1 }, 'desk'),
    (tv, u) => { const f = face(pet); return { pos: V(-0.7, 2.5, 2.5), look: lv(f, MAPP(-2.5, 0.3), 0.12), lens: 22, focus: MAPP(-2.5, 0.3), fstop: 6 }; }, { zm: { preset: 'pushFace' } });

  // ===== "Then... the alarm goes off.": a red beacon on the wall starts turning, the room goes red
  const ALARM_T = 21.5;
  shot(20.66, 22.8, 'bunker', (tv) => (tv >= ALARM_T ? 'alarm' : 'bunker'), (tv) => { const on = tv >= ALARM_T; alarm(tv, on); map({ n: on ? 1 : 0 }); clock(0, 15, 2 + tv); crew(tv); petSeat(tv, { ...CALM }, 'desk'); phoneRest(); },
    (tv, u) => { const b = BU.beacons[7].getWorldPosition(V(0, 0, 0)), f = face(pet); return { pos: V(-2.5, 2.3, -0.5), look: lv(f, b, 0.08), lens: 24, focus: f, fstop: 5, shake: tv > ALARM_T ? 0.004 : 0 }; }, { zm: { preset: 'crashFace' } });
  // "The screen flashes red.": the desk screen reads LAUNCH, his face above it
  shot(22.8, 24.72, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 1 }); petSeat(tv, { ...TENSE, lookY: -0.45, lookX: 0.05 }, 'desk'); },
    (tv, u) => { const s = V(0, DY + 0.3, -0.02), f = face(pet); return { pos: f.clone().add(V(0.55, 0.3, 0.3)), look: lv(s, f, 0.15), lens: 28, focus: s, fstop: 3 }; }, { zm: { preset: 'pullReveal' } });
  // "Launch.": the LAUNCH light over the map
  shot(24.72, 25.59, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 1 }); banner(true); },
    (tv, u) => ({ pos: V(0.4, 4.6, -7.6), look: BK.BANNER.clone(), lens: 24, focus: BK.BANNER, fstop: 4, shake: 0.004 }), { zm: { preset: 'crashFace' } });
  // "One missile.": one red mark on the west landmass, then the whole map
  shot(25.59, 26.61, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 1 }); },
    (tv, u) => { const m = MAPP(LAUNCH_PT[0], LAUNCH_PT[1]); return { pos: m.clone().add(V(1.0, -0.4, 3.2)), look: m, lens: 26, focus: m, fstop: 4 }; }, { zm: { preset: 'pullReveal' } });
  // "Then another.": two operators turn to the map, then to each other
  shot(26.61, 27.69, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 2 }); opsSeat(tv, 0, { lookY: 0.4, brow: 0.6, worry: 0.5, mouth: 'open', mouthOpen: 0.15 }); },
    (tv, u) => { const a = face(opA), b = face(opB); const m = lv(a, b, 0.5); return { pos: m.clone().add(V(0.1, 0.95, -1.5)), look: m.clone().add(V(0, -0.05, 0)), lens: 22, focus: m, fstop: 4 }; }, { zm: { preset: 'whipTo' } });
  // "Then five.": five marks
  shot(27.69, 28.87, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 5 }); },
    (tv, u) => { const m = MAPP(LAUNCH_PT[0], LAUNCH_PT[1] + 0.05); return { pos: m.clone().add(V(-0.6, 0.2, 2.6)), look: m, lens: 26, focus: m, fstop: 4, shake: 0.003 }; }, { zm: { preset: 'crashFace' } });
  // "The rules are simple.": his face, red, still
  shot(28.87, 30.35, 'bunker', 'alarm', (tv) => { hookCast(tv); petSeat(tv, { ...TENSE, brow: 0.5, lookX: 0.1, lookY: 0.1 }); },
    (tv, u) => { const f = face(pet); return { pos: front(pet, 0.8, -0.3, -0.06), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift' } });
  // "Pass the alarm up the chain.": the phone on the desk, his hand resting on it, the coiled cord
  shot(30.35, 32.21, 'bunker', 'alarm', (tv) => { hookCast(tv); petSeat(tv, { ...TENSE, lookY: -0.5, lookX: -0.2 }, 'phoneR'); phoneLift(0); },
    (tv, u) => { const p = BK.PHONE.clone().add(V(0, 0.12, 0)); return { pos: p.clone().add(V(-0.65, 0.42, 0.42)), look: lv(p, face(pet), 0.25), lens: 26, focus: p, fstop: 2.8 }; }, { zm: { preset: 'slideFaces' } });
  // "Fast.": the second hand of the wall clock
  shot(32.21, 33.17, 'bunker', 'alarm', (tv) => { hookCast(tv); clock(0, 16, (tv - 32) * 8); },
    (tv, u) => { const c = BK.CLOCK.clone(); return { pos: c.clone().add(V(0.2, -0.1, 1.5)), look: c, lens: 26, focus: c, fstop: 4, shake: 0.003 }; }, { zm: { preset: 'crashFace' } });
  // "If he does, the answer": the map fills with dim arcs (what if), wide
  shot(33.17, 34.95, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 5, what: clamp01((tv - 33.4) / 1.4) * 0.5 }); },
    (tv, u) => ({ pos: V(0.3, 3.0, -5.2), look: MAPP(0, 0.1), lens: 22, focus: MAPP(0, 0), fstop: 6 }), { zm: { preset: 'pullReveal' } });
  // "could be a real attack.": Petrov small before the glowing map, from the back of the room
  shot(34.95, 36.67, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 5, what: 0.5 + 0.3 * clamp01((tv - 35) / 1.5) }); },
    (tv, u) => { const f = face(pet); return { pos: V(1.4, 2.6, 4.2), look: lv(f, MAPP(0, 0), 0.35), lens: 22, focus: f, fstop: 6 }; }, { zm: { preset: 'craneUp', dist: 2 } });
  // "Thousands of missiles.": the arcs, close
  shot(36.67, 38.41, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 5, what: 1 }); },
    (tv, u) => { const m = MAPP(-1.2, 1.0); return { pos: m.clone().add(V(0.8, -0.5, 4.0)), look: m, lens: 22, focus: m, fstop: 5 }; }, { zm: { preset: 'pushFace' } });
  // "Everyone in the room": the operators turn in their chairs and look up at the platform
  shot(38.41, 39.89, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 5 }); crew(tv, 1); petRail(tv, { lookY: -0.3 }); },
    (tv, u) => { const a = face(opA), b = face(opB); return { pos: V(-1.2, 2.7, -1.5), look: lv(a, b, 0.4).add(V(0, 0.05, 0)), lens: 22, focus: a, fstop: 4 }; }, { zm: { preset: 'slideFaces' } });
  // "is looking at him.": low, from the operators, up at Petrov at the rail
  shot(39.89, 41.22, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 5 }); crew(tv, 1); petRail(tv, { lookY: -0.45 }); },
    (tv, u) => { const f = face(pet); return { pos: V(-0.6, 1.05, -2.5), look: f.clone().add(V(0, -0.3, 0)), lens: 22, focus: f, fstop: 3.5 }; }, { zm: { preset: 'groundLookUp' } });
  // "But something feels wrong.": his face, eyes narrowing
  shot(41.22, 43.07, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 5 }); crew(tv, 1); petRail(tv, { lookY: 0.15, eyeOpen: lerp(1, 0.72, clamp01((tv - 41.6) / 1)), brow: 0.65 }); },
    (tv, u) => { const f = face(pet); return { pos: front(pet, 0.75, 0.25, -0.05), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace' } });
  // "Why only five?": over his shoulder, the five marks
  shot(43.07, 44.84, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 5 }); crew(tv, 1); petRail(tv, { lookY: 0.1 }); },
    (tv, u) => { const f = face(pet); return { pos: f.clone().add(V(0.45, 0.3, 1.4)), look: lv(f, MAPP(LAUNCH_PT[0], LAUNCH_PT[1]), 0.35), lens: 24, focus: MAPP(LAUNCH_PT[0], LAUNCH_PT[1]), fstop: 5 }; }, { zm: { preset: 'drift' } });
  // "A real attack would send hundreds.": ghost marks fill the west landmass, then the five again
  shot(44.84, 47.14, 'bunker', 'alarm', (tv) => { hookCast(tv); map({ n: 5, ghost: bump(tv, 45.9, 1.2) }); },
    (tv, u) => { const m = MAPP(-3.6, 0.4); return { pos: m.clone().add(V(0.6, -0.3, 3.4)), look: m, lens: 24, focus: m, fstop: 4 }; }, { zm: { preset: 'pullReveal' } });
  // "And the ground radar shows...": outside, the big dish turning in the dark
  shot(47.14, 48.94, 'out', 'night', outNight,
    (tv, u) => { const r = OU.rd.position; return { pos: r.clone().add(V(-30, 4, 30)), look: r.clone().add(V(0, 11, 0)), lens: 24, focus: r, fstop: 8 }; }, { zm: { preset: 'groundLookUp' } });
  // "nothing.": the ground radar scope: an empty sweep, its operator watching
  shot(48.94, 50.09, 'bunker', 'alarm', (tv) => { hookCast(tv); scope(tv * 2.4); radarOp(tv, { lookY: -0.5, brow: 0.3 }); },
    (tv, u) => { const s = BK.SCOPE.clone(); return { pos: s.clone().add(V(-0.9, 0.35, 0.55)), look: lv(s, face(opC), 0.4), lens: 26, focus: s, fstop: 3 }; }, { zm: { preset: 'pushFace' } });
  // "He picks up the phone.": the hand closes on the handset and lifts it
  shot(50.09, 51.6, 'bunker', 'alarm', (tv) => { hookCast(tv); petSeat(tv, { ...TENSE, brow: 0.2, lookY: -0.3 }, 'phoneR'); phoneLift(clamp01((tv - 50.2) / 1.2)); },
    (tv, u) => { const p = BK.PHONE.clone().add(V(0, 0.15, 0)); return { pos: p.clone().add(V(-0.6, 0.3, 0.75)), look: lv(p, face(pet), 0.3), lens: 24, focus: p, fstop: 2.8 }; }, { zm: { preset: 'pullReveal' } });
  // "And he says: it's a": his face, the handset at his ear, speaking
  shot(51.6, 52.86, 'bunker', 'alarm', (tv) => { hookCast(tv); petSeat(tv, { ...TENSE, brow: 0.15, talk: tv, lookY: 0.05 }, 'phoneR'); phoneLift(1); },
    (tv, u) => { const f = face(pet); return { pos: f.clone().addScaledVector(fwdOf(pet), 0.75).addScaledVector(rightOf(pet), 0.3).add(V(0, -0.02, 0)), look: f.clone().addScaledVector(rightOf(pet), -0.04), lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace' } });
  // "false alarm.": wide from behind the operators: everyone looking at him on the phone
  shot(52.86, 54.27, 'bunker', 'alarm', (tv) => { hookCast(tv); crew(tv, 1); petSeat(tv, { ...TENSE, talk: tv < 53.6 ? tv : 0, brow: 0.1 }, 'phoneR'); phoneLift(1); },
    (tv, u) => { const f = face(pet); return { pos: V(-1.0, 2.5, -0.7), look: f.clone().add(V(-0.3, -0.3, 0)), lens: 22, focus: f, fstop: 5 }; }, { zm: { preset: 'craneUp', dist: 1.5 } });
  // "Then he waits.": the handset down, his hands on the desk, staring at the map
  shot(54.27, 55.87, 'bunker', 'alarm', (tv) => { hookCast(tv); petSeat(tv, { ...TENSE, lookY: 0.15, brow: 0.4 }, 'desk'); },
    (tv, u) => { const f = face(pet); return { pos: front(pet, 0.85, 0.4, 0.05), look: f.clone().add(V(0, -0.06, 0)), lens: 24, focus: f, fstop: 2.6 }; }, { zm: { preset: 'orbitHero' } });
  // "Minutes pass.": the clock hands run on
  shot(55.87, 56.99, 'bunker', 'alarm', (tv) => { hookCast(tv); const m = 18 + (tv - 55.87) * 16; clock(0, m, (m % 1) * 60); },
    (tv, u) => { const c = BK.CLOCK.clone(); return { pos: c.clone().add(V(0.8, -0.6, 2.4)), look: c.clone().add(V(0.2, -0.2, 0)), lens: 26, focus: c, fstop: 4 }; }, { zm: { preset: 'drift' } });
  // "Nothing hits.": outside, the quiet night, the forest, the far city still lit
  shot(56.99, 58.59, 'out', 'night', outNight,
    (tv, u) => ({ pos: V(30, 12, 60), look: V(0, 3, 0), lens: 22, focus: V(0, 2, 8), fstop: 11 }), { zm: { preset: 'pullReveal' } });
  // "He was right.": the alarm off, normal light; he breathes out
  shot(58.59, 59.86, 'bunker', 'bunker', (tv) => { calmCast(tv, { brow: -0.1, lookY: 0.05, eyeOpen: 0.85 + 0.15 * Math.sin(tv * 2), mouth: 'line' }, 'desk'); map({ n: 0 }); clock(0, 40, tv); },
    (tv, u) => { const f = face(pet); return { pos: front(pet, 0.7, -0.22, -0.02), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace' } });
  // "Sunlight on high clouds": the sea of clouds, the low sun, glints flaring on the tops
  shot(59.86, 61.24, 'clouds', 'clouds', (tv) => { cl.userData.glint(tv, 1); },
    (tv, u) => ({ pos: V(40, 150, 300), look: V(0, 30, -800), lens: 22, focus: V(0, 40, -700), fstop: 16 }), { zm: { preset: 'craneDown', dist: 60 } });
  // "had fooled the satellites.": the satellite over the Earth, a glint on the sunlit limb
  shot(61.24, 63.33, 'orbit', 'orbit', (tv) => { const p = V(-0.3, 0.55, 0.78).normalize().multiplyScalar(641); eGlint.position.copy(p); eGlint.scale.setScalar(22 + 8 * Math.sin(tv * 5)); eGlint.material.opacity = 0.75; },
    (tv, u) => ({ pos: satCam(7, 3, 3.5), look: lv(sat.position, V(-0.3, 0.55, 0.78).normalize().multiplyScalar(640), 0.2), lens: 22, focus: sat.position, fstop: 16 }), { zm: { preset: 'pullReveal' } });

  // ===== "And the twist?": morning in the bunker, he signs the log
  shot(63.33, 64.35, 'bunker', 'bunker', (tv) => { calmCast(tv, { lookY: -0.45, brow: 0.05 }); clock(8, 5, tv); },
    (tv, u) => { const f = face(pet); return { pos: front(pet, 1.0, 0.6, 0.25), look: f.clone().add(V(0, -0.25, 0)), lens: 22, focus: f, fstop: 3 }; }, { zm: { preset: 'whipTo' } });
  // "He got no medal.": his face, close
  shot(64.35, 65.85, 'bunker', 'bunker', (tv) => { calmCast(tv, { lookY: 0.05, brow: 0.15, worry: 0.2, mouth: 'flat' }, 'desk'); clock(8, 6, tv); },
    (tv, u) => { const f = face(pet); return { pos: front(pet, 0.72, 0.18, -0.03), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'crashFace' } });
  // "No reward.": dawn outside, he walks out of the bunker alone
  shot(65.85, 67.11, 'out', 'dawn', (tv, u) => { outNight(tv); walkTo(pet, V(0, 0, 10.2), V(0.3, 0, 13.4), u, 6); pet.set({ ...CALM, lookY: 0.1, blink: blinkAt(tv, 1) }); },
    (tv, u) => { const f = face(pet); return { pos: V(2.4, 1.8, 17.5), look: f.clone().add(V(0, -0.4, 0)), lens: 28, focus: f, fstop: 6 }; }, { zm: { preset: 'pullReveal' } });
  // "For years, nobody even knew.": years later, at home on the sofa, the TV on
  shot(67.11, 69.1, 'flat', 'home', (tv) => { oldSofa(tv, { lookX: 0.25, lookY: -0.05 }); },
    (tv, u) => { const f = face(petOld); return { pos: V(0.9, 1.35, 0.9), look: f.clone().add(V(0, -0.2, 0)), lens: 24, focus: f, fstop: 3 }; }, { zm: { preset: 'craneDown' } });
  // "When the world finally called him a hero,": on a small stage, the award in his hands, the guests applauding
  shot(69.1, 71.34, 'hall', 'hall', (tv) => { oldStage(tv, { brow: 0.1, mouth: 'line' }); hall.userData.clap(tv, true); },
    (tv, u) => { const f = face(petOld); return { pos: V(2.6, 1.7, 2.4), look: f.clone().add(V(0, -0.3, 0)), lens: 30, focus: f, fstop: 4 }; }, { zm: { preset: 'pullReveal' } });
  // "he said he was just in the right place": at home, close, a small smile
  shot(71.34, 73.2, 'flat', 'home', (tv) => { oldSofa(tv, { lookX: -0.05, mouth: 'line', brow: 0.1, talk: tv < 72.9 ? tv : 0 }); },
    (tv, u) => { const f = face(petOld); return { pos: front(petOld, 0.8, 0.22, 0.0), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pushFace' } });
  // "at the right time.": at the window, the lit blocks outside
  shot(73.2, 75.03, 'flat', 'home', (tv) => { oldWindow(tv); },
    (tv, u) => { const f = face(petOld); return { pos: V(0.2, 1.55, 1.6), look: f.clone().add(V(0.1, -0.2, 0)), lens: 22, focus: f, fstop: 4 }; }, { zm: { preset: 'craneUp', dist: 1.0 } });

  // ===== "Would you have trusted the machine?": back in the red bunker, the screen reads LAUNCH, he looks at us
  shot(75.03, 76.86, 'bunker', 'alarm', (tv) => { hookCast(tv); petSeat(tv, { ...TENSE, brow: 0.3, lookY: 0.02, lookX: 0.08 }); },
    (tv, u) => { const f = face(pet), s = V(0, DY + 0.3, -0.02); return { pos: V(0.3, 1.82, 0.2), look: lv(f, s, 0.1), lens: 24, focus: f, fstop: 3 }; }, { zm: { preset: 'pushFace' } });
  // "Tell me below.": wide from the back of the room, all red
  shot(76.86, 77.92, 'bunker', 'alarm', (tv) => { hookCast(tv); },
    (tv, u) => ({ pos: V(3.0, 3.4, 2.6), look: V(0.3, 1.8, -5), lens: 20, focus: V(0, 1.6, -1), fstop: 8 }), { zm: { preset: 'pullReveal' } });
  // "Because this is the true story of...": from over the shoulder back onto his face (loops to the start)
  const ENDK0 = DURATION - O - 1.6;
  shot(77.92, DURATION - O + 0.01, 'bunker', 'alarm', (tv) => { hookCast(tv); },
    (tv, u) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 1.6)); const f = face(pet); const a = { pos: front(pet, 1.0, -0.55, 0.12), look: f.clone().add(V(0, -0.1, 0)) }; return { pos: lv(a.pos, h.pos, w), look: lv(a.look, h.look, w), lens: lerp(24, 26, w), focus: f, fstop: 2.6 }; }, { zm: 'still' });

  const CUTS = S.slice(1).map((s) => s.s + O);
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }

  function applyLight(name) {
    const Lt = LIGHTS[name];
    LIGHT_U.uKey.value.set(...Lt.key).normalize();
    LIGHT_U.uKeyColor.value.setRGB(...Lt.keyC); LIGHT_U.uShadeColor.value.setRGB(...Lt.shade); LIGHT_U.uRimColor.value.setRGB(...Lt.rim);
    SCENE_U.uFogColor.value.set(Lt.fog); SCENE_U.uFogDensity.value = Lt.dens; SCENE_U.uGlobalTint.value.setRGB(...Lt.tint);
    sky.visible = !!Lt.sky;
    if (Lt.sky) { const u = sky.userData.u; u.uLow.value.set(Lt.sky[0]); u.uMid.value.set(Lt.sky[1]); u.uTop.value.set(Lt.sky[2]); u.uSun.value.set(...(Lt.sun || [0.3, 0.25, -1])).normalize(); u.uSunAmt.value = Lt.sun && Lt.sun[1] > 0 ? 1 : 0; }
    renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
  }

  function renderAt(t) {
    const tv = t - O;
    globalThis.__renderT = t.toFixed(2);
    const si = Math.max(0, S.findIndex((s) => tv >= s.s && tv < s.e));
    const sh = S[si];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    ALL.forEach((g) => { g.visible = false; }); SETS[sh.set].forEach((g) => { g.visible = true; });
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.set({ ...DEF }); });
    award.visible = false; extrasTurn(0); hall.userData.clap(tv, false);
    fade = 0; flashW = 0;
    applyLight(typeof sh.light === 'function' ? sh.light(tv) : sh.light);
    sh.cast(tv, u);

    let c = sh.cam(tv, u);
    if (globalThis.__dbgCam) { const d = globalThis.__dbgCam; c = { pos: V(...d.pos), look: V(...d.look), lens: d.lens || 24, focus: V(...d.look), fstop: 16 }; } // debug views (scratch checks only)
    camera.position.copy(c.pos);
    camera.up.set(0, 1, 0);
    if (Math.abs(c.look.clone().sub(c.pos).normalize().y) > 0.98) camera.up.set(0, 0, -1);
    camera.lookAt(c.look);
    const shk = 0.0015 + (c.shake || 0);
    camera.rotateX(noise(t, 0.7, 1) * shk); camera.rotateY(noise(t, 0.55, 2) * shk); camera.rotateZ((c.roll || 0) + noise(t, 0.4, 3) * shk * 0.6);
    const zk = sh.zm === 'still' || globalThis.__dbgCam ? 1 : zelvaMove(camera, sh, u, t, si, c.lens, c);
    const lens = c.lens * zk;
    camera.fov = (2 * Math.atan(18 / lens) * 180) / Math.PI; camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    stars.position.copy(camera.position);

    const dist = (f) => (typeof f === 'number' ? f : tmp.copy(f).sub(camera.position).length());
    const fd = dist(c.focus);
    const du = post.dof.uniforms;
    du.uFocus.value = fd; du.uF.value = lens / 1000; du.uA.value = lens / 1000 / (c.fstop || 2.8); du.uSeed.value = (t * 37.1) % 100;

    const dir = new THREE.Vector2();
    CUTS.forEach((ct, i) => { const k = Math.exp(-(((t - ct) / 0.05) ** 2)); dir.x += k * (i % 2 ? 0.05 : -0.05); });
    const f = post.fin.uniforms;
    f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
    f.uFlashWhite.value = flashW; f.uFade.value = fade; f.uFlash.value = 0; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = 0;
    drawText(t);
    post.render(scene, camera);
  }
  return { renderAt, DURATION, W, H, shots: S.map((s) => [s.s + O, s.e + O]), dbg: { camera, scene, PEOPLE } };
}
