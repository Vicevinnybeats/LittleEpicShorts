// Day 21 (~84 s): "He got lost on a train when he was five years old... and found his way home twenty-five years
// later, on a computer." Saroo Brierley (born Sheru Munshi Khan, Ganesh Talai, Khandwa). About 1986 he went on a train
// with his big brother Guddu, fell asleep at the station, woke up alone, got on a train to look for him and ended up in
// Calcutta, more than a thousand kilometres away, only remembering his town as "Ginestlay". He lived on the streets, was
// adopted by Sue and John Brierley of Hobart, Tasmania. As a man he searched a satellite map: hours on the train x the
// train speed = a circle around Calcutta; night after night along the railway lines; in 2011 a small station he
// remembered (Burhanpur), the line north to his town. February 2012: he went, showed his childhood photo, people led
// him to his mother after 25 years. The twist: she had never moved away, so he could find her.
// Owner rules: no app logos or UI (a plain laptop and a plain satellite map), no flags, no faces in the sky, the
// brother is never shown hurt (only at the start, alive, on the train), stylised likeness, hands touch, dense sets.
// Rigs: person.js ('sarooKid', 'guddu', 'saroo', 'sarooJacket', 'kamla', 'sue', 'john'). Sets: sets_ep21.js
// (+ sets_ep2 sky set and DC-9 for the flight). Camera: Zelva layer (zcam.js). Shot times are VOICE times.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G } from './toon.js';
import { makeSky2, makeSkySet, makeDC9 } from './sets_ep2.js';
import { cloud3d } from './sets3d.js';
import { zelvaMove } from './zcam.js';
import { makeStation21, makeTrain21, makeCarriage21, makeCity21, makeTasHouse21, makeRoom21, makeMap21, makeScreen21, makeTown21, extra21, ST, TH, RM, MP, HT } from './sets_ep21.js';

const W = 1080, H = 1920;
const O = 0.3;
export const DURATION = 84.5;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

const LIGHTS = {
  carDay: { key: [0.9, 0.6, 0.2], keyC: [1, 0.92, 0.76], shade: [0.5, 0.5, 0.58], rim: [1, 0.86, 0.64], fog: '#e8d8b8', dens: 0.012, tint: [1, 1, 1], sky: ['#f4e2c0', '#c8d8e0', '#7aa0c8'], sun: [0.9, 0.3, 0.1] },
  dusk: { key: [-0.6, 0.45, -0.5], keyC: [1, 0.78, 0.56], shade: [0.42, 0.4, 0.56], rim: [1, 0.72, 0.5], fog: '#c89a80', dens: 0.006, tint: [1, 1, 1], sky: ['#f0a870', '#a88aa0', '#4a5a8a'], sun: [-0.6, 0.12, -1] },
  duskLate: { key: [-0.6, 0.45, -0.5], keyC: [0.9, 0.74, 0.62], shade: [0.34, 0.34, 0.5], rim: [1, 0.7, 0.5], fog: '#7a6a7a', dens: 0.008, tint: [0.94, 0.94, 1.02], sky: ['#c87a60', '#6a5a7a', '#2a3456'], sun: [-0.6, 0.05, -1] },
  city: { key: [0.4, 0.8, 0.3], keyC: [1, 0.93, 0.8], shade: [0.52, 0.52, 0.6], rim: [1, 0.9, 0.72], fog: '#e0d4bc', dens: 0.006, tint: [1, 1, 1], sky: ['#f0e4c8', '#d0d4cc', '#9ab0c4'], sun: [0.4, 0.4, -1] },
  cityNight: { key: [0.3, 0.8, 0.4], keyC: [0.9, 0.78, 0.6], shade: [0.26, 0.28, 0.42], rim: [1, 0.76, 0.5], fog: '#3a3448', dens: 0.012, tint: [0.92, 0.92, 1.0], sky: ['#4a3a4a', '#2a2a44', '#141a30'], sun: [0.3, 0.1, -1] },
  tas: { key: [0.5, 0.8, 0.4], keyC: [1, 0.97, 0.9], shade: [0.54, 0.6, 0.72], rim: [1, 0.94, 0.84], fog: '#d8e6ee', dens: 0.0035, tint: [1, 1, 1], sky: ['#f2f4ee', '#b8d4e8', '#5a92cc'], sun: [0.5, 0.35, -1] },
  room: { key: [0.6, 0.7, 0.3], keyC: [1, 0.86, 0.66], shade: [0.3, 0.33, 0.46], rim: [0.6, 0.78, 1], fog: '#1a2030', dens: 0.02, tint: [1, 1, 1], clear: '#12161e' },
  map: { key: [0.3, 1, 0.2], keyC: [1, 0.98, 0.94], shade: [0.6, 0.62, 0.66], rim: [1, 1, 1], fog: '#9aae9a', dens: 0.0, tint: [1, 1, 1], clear: '#9aae9a' },
  sky: { key: [0.4, 0.8, -0.35], keyC: [1, 0.96, 0.88], shade: [0.56, 0.64, 0.8], rim: [1, 0.92, 0.78], fog: '#d4e4f0', dens: 0.0005, tint: [1, 1, 1], sky: ['#eef4f6', '#a6cbe6', '#4f8ccc'], sun: [0.4, 0.3, -1] },
  town: { key: [0.5, 0.8, 0.3], keyC: [1, 0.92, 0.78], shade: [0.54, 0.52, 0.6], rim: [1, 0.88, 0.7], fog: '#e8dcc0', dens: 0.006, tint: [1, 1, 1], sky: ['#f4e8cc', '#c8d8e0', '#7aa4cc'], sun: [0.5, 0.35, -1] },
  townEve: { key: [-0.7, 0.4, 0.3], keyC: [1, 0.8, 0.6], shade: [0.44, 0.42, 0.56], rim: [1, 0.74, 0.52], fog: '#d8b090', dens: 0.007, tint: [1, 1, 1], sky: ['#f0b880', '#c09aa0', '#5a6a9a'], sun: [-0.7, 0.12, 0.6] },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 12000);
  await document.fonts.load('900 100px Poppins'); await document.fonts.load('800 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(6); scene.add(sky);

  // ---------- sets ----------
  const station = makeStation21(); scene.add(station);
  const TR = makeTrain21(6); station.add(TR);
  const car = makeCarriage21(); scene.add(car.group);
  const city = makeCity21(); scene.add(city);
  const tas = makeTasHouse21(); scene.add(tas);
  const SCR = makeScreen21();
  const room = makeRoom21(SCR.tex); scene.add(room);
  const map = makeMap21(); scene.add(map);
  const MU = map.userData, RU = room.userData;
  const air = new THREE.Group(); scene.add(air);
  const skySet = makeSkySet(cloud3d); air.add(skySet.group);
  skySet.group.children.forEach((c) => { const m = c.userData && c.userData.mesh; if (m && m.geometry && m.geometry.parameters && m.geometry.parameters.radiusTop === 0) c.visible = false; });
  const jet = makeDC9({ ol: 2, fog: 0.3 }); air.add(jet);
  const town = makeTown21(); scene.add(town);
  const TU = town.userData;
  const SETS = { station, car: car.group, city, tas, room, map, air, town };
  // the childhood photo he shows in the street (a small print: the boy in a yellow shirt)
  const photoCv = document.createElement('canvas'); photoCv.width = 256; photoCv.height = 320; { const c = photoCv.getContext('2d'); c.fillStyle = '#f4efe4'; c.fillRect(0, 0, 256, 320); c.fillStyle = '#9ab8c8'; c.fillRect(16, 16, 224, 248); c.fillStyle = '#e8b84a'; c.beginPath(); c.ellipse(128, 250, 70, 60, 0, Math.PI, 0); c.fill(); c.fillStyle = '#c98e62'; c.beginPath(); c.arc(128, 150, 52, 0, 6.28); c.fill(); c.fillStyle = '#1a1416'; c.beginPath(); c.arc(128, 132, 54, Math.PI, 0); c.fill(); c.fillRect(74, 120, 108, 14); c.fillStyle = '#1a1416'; c.beginPath(); c.arc(110, 156, 6, 0, 6.28); c.arc(146, 156, 6, 0, 6.28); c.fill(); }
  const photoTex = new THREE.CanvasTexture(photoCv); photoTex.colorSpace = THREE.NoColorSpace;
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.125), new THREE.MeshBasicMaterial({ map: photoTex, side: THREE.DoubleSide, toneMapped: false })); scene.add(photo);
  const ball = tmesh(G.sphere(0.11, 14, 10), '#f2f0ea', { outline: 0.5 }); scene.add(ball);

  // ---------- people ----------
  const kid = makePerson('sarooKid'); kid.root.scale.setScalar(0.6);
  const teen = makePerson('sarooKid', { shirt: '#3a7ab0', trousers: '#4a4a52' }); teen.root.scale.setScalar(0.82);
  const gud = makePerson('guddu'); gud.root.scale.setScalar(0.8);
  const sar = makePerson('saroo');
  const sarJ = makePerson('sarooJacket');
  const kam = makePerson('kamla');
  const sue = makePerson('sue');
  const john = makePerson('john');
  const help = makePerson('villagerW', { skin: '#b47a50', skinD: '#94603c', shawl: '#3a8a6a', shirt: '#3a8a6a', trousers: '#2a6a5a' });
  const nb1 = makePerson('villager', { skin: '#a8704a', skinD: '#8a5a3a', jacket: null, scarf: null, flatcap: null, shirt: '#e8e2d4', trousers: '#8a7a6a', moustache: true, age: 0.5 });
  const nb2 = makePerson('villagerW', { skin: '#c08458', skinD: '#9e6a44', shawl: '#b83a6a', shirt: '#e8b83a', trousers: '#b83a6a' });
  const PEOPLE = { kid, teen, gud, sar, sarJ, kam, sue, john, help, nb1, nb2 };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  // hands REALLY touch (per-person reach wrapper: the person is moved by the miss and every hand of the frame re-solved)
  Object.values(PEOPLE).forEach((p) => {
    const solve = p.reach.bind(p); p.touches = [];
    p.reach = (side, target, o = {}) => {
      const T = p.touches.filter((x) => x[0] !== side); T.push([side, target.clone()]); p.touches = T;
      let e = 0;
      for (let it = 0; it < 8; it++) {
        const d = V(0, 0, 0); let n = 0; e = 0;
        for (const [sd, tg] of T) { const m = solve(sd, tg, { quiet: true }); e = Math.max(e, m); if (m > 0.012) { d.add(tg.clone().sub(p.point('hand' + sd))); n++; } }
        if (!n) break;
        if (p.pinned) break;
        p.root.position.addScaledVector(d, 1 / T.length); p.root.updateMatrixWorld(true);
      }
      if (e > 0.012 && !o.quiet) console.warn(`reach ${side} still misses by ${e.toFixed(3)} m t=${globalThis.__renderT}`);
      return e;
    };
  });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, handR: null, handL: null };
  const place = (p, x, y, z, ry = 0, rx = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, 0); p.root.updateMatrixWorld(true); };
  const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);
  const blinkAt = (tv, seed) => { const q = (tv + seed * 1.37) % 3.3; return bump(q, 0.1, 0.08); };
  const face = (p) => p.point('face');
  const fwdOf = (p) => { const a = p.root.rotation.y; return V(Math.sin(a), 0, Math.cos(a)); };
  const rightOf = (p) => { const a = p.root.rotation.y; return V(-Math.cos(a), 0, Math.sin(a)); };
  const front = (p, d, side = 0, up = 0) => face(p).add(fwdOf(p).multiplyScalar(d)).add(rightOf(p).multiplyScalar(side)).add(V(0, up, 0));
  const walkTo = (p, A, B, u, speed = 9) => { const pos = lv(A, B, u); const d = B.clone().sub(A); place(p, pos.x, pos.y, pos.z, Math.atan2(d.x, d.z)); p.set({ walk: u * speed, walkAmt: 1 }); };
  const TENSE = { brow: 0.45, worry: 0.45, mouth: 'flat' };
  const CALM = { brow: -0.05, mouth: 'line' };
  const SAD = { brow: 0.35, worry: 0.7, mouth: 'flat' };
  const JOY = { brow: -0.25, mouth: 'open', mouthOpen: 0.4 };
  const SMILE = { brow: -0.25, mouth: 'line' };
  const SHOCK = { brow: -0.4, eyeOpen: 1.25, mouth: 'o', mouthOpen: 0.6, shock: 0.6 };
  const stand = (p, x, y, z, ry, tv, seed, s = {}) => { place(p, x, y, z, ry); p.set({ blink: blinkAt(tv, seed), ...CALM, ...s }); };
  const seatAt = (p, x, y0, z, ry, seatY, tv, seed, s = {}) => { place(p, x, y0, z, ry); p.set({ sit: 1, blink: blinkAt(tv, seed), armR: 0.3, elbowR: 0.9, armL: 0.3, elbowL: 0.9, ...CALM, ...s }); p.sitOn(seatY); };
  const K = {};

  // ---- the station: the train sits at TZ (car i centre z = TZ - 21 i, doors on the platform side at x 1.51, dz +-8.9) ----
  const TZ = 26;
  const train = (z = TZ) => { TR.position.set(0, 0, z); TR.updateMatrixWorld(true); };
  const door = (i, z = TZ) => V(1.5, 0.95, z - i * 21 + 8.9);
  const BENCH = V(5.6, 1.31, -2); // the bench he falls asleep on (sitter faces the track, -x)
  // ---- the carriage: the window side is +x (the passing country), kid on the +x bench facing +z ----
  const carRun = (tv, v = 9) => { car.outside.position.z = ((tv * v) % 60) - 30; car.fans.forEach((f, i) => (f.rotation.y = tv * 9 + i)); };
  const kidAtWindow = (tv, s = {}) => { seatAt(kid, 0.95, 0, 0.6, 0, 0.5, tv, 1, { lookX: 0.9, lookY: 0.1, ...s }); kid.set({ handL: 'grip' }); kid.reach('L', V(1.38, 1.12, 0.85)); K.kf = face(kid); };
  // ---- the city street crowd (walkers loop along the pavements) ----
  const crowdRun = (tv) => city.userData.crowd.forEach((e, i) => { const z0 = -150 + ((i * 53.7) % 190); const z = ((z0 + e.userData.v * tv + 150) % 190 + 190) % 190 - 150; e.position.z = z; e.userData.walk(tv * 6 + e.userData.ph, 1); });
  // ---- the room: Saroo at the desk (chair faces the desk, -z) ----
  const atDesk = (p, tv, s = {}) => { seatAt(p, RM.CHAIR.x, 0, RM.CHAIR.z + 0.02, Math.PI, 0.49, tv, 4, { ...CALM, ...s }); p.set({ handR: 'relax', handL: 'relax' }); p.reach('R', V(0.07, 0.8, -1.2)); p.reach('L', V(-0.07, 0.8, -1.2)); K.sf = face(p); };
  const lidOpen = (k) => { RU.lid.rotation.x = lerp(-Math.PI / 2 + 0.02, -0.32, ease(k)); };
  // the screen view (map centre x, z, span in map units, circle 0..1, cursor)
  const screen = (cx, cz, span, circle = 0, cur = null) => SCR.draw(cx, cz, span, circle, cur);
  // ---- the map ----
  const RAIL = [MP.CITY, V(90, 0, 10), V(20, 0, 0), V(-60, 0, 10), V(-110, 0, 8), MP.STATION];
  const NORTH = [MP.STATION, V(-152, 0, -10), MP.TOWN];
  const along = (pts, k) => { const n = pts.length - 1, f = clamp01(k) * n, i = Math.min(n - 1, Math.floor(f)); return lv(pts[i], pts[i + 1], f - i); };
  // ---- the town: the blue door (world) ----
  const homeDoor = () => TU.home.userData.door.getWorldPosition(V(0, 0, 0)).setY(0);

  const post = makePost(renderer, W, H);

  // ---------- captions, word cards, lower thirds ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w) || /\.\.\.$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [12.1, 13.5, '1986'], [27.8, 29.3, 'CALCUTTA'], [29.5, 31.8, 'MORE THAN 1,000 KM'], [35.6, 37.1, '"GINESTLAY"'], [41.6, 43.4, 'TASMANIA, AUSTRALIA'],
    [65.0, 66.6, 'FEBRUARY 2012'], [72.4, 74.4, 'AFTER 25 YEARS'], [74.6, 75.6, 'THE TWIST'],
  ].map(([s, e, text]) => ({ s: s + O, e: e + O, text }));
  const LOWER = [
    { s: 7.7 + O, e: 9.2 + O, text: 'SAROO BRIERLEY', sub: 'LOST AT FIVE, 1986' },
    { s: 14.0 + O, e: 17.1 + O, text: 'GUDDU', sub: 'HIS BIG BROTHER' },
    { s: 75.6 + O, e: 77.3 + O, text: 'KAMLA', sub: 'HIS MOTHER' },
  ];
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
      g.fillStyle = '#d8a028'; g.fillRect(-w / 2 - 34, 56, w + 68, 16);
      g.fillStyle = PAL.cream; g.fillText(cd.text, 0, 4);
      g.restore();
    }
    if (lo) {
      const x = 70 - (1 - expoOut(lpop)) * 400, y = H * 0.635;
      g.textAlign = 'left'; g.font = '900 64px Poppins'; const w0 = g.measureText(lo.text).width; const kk = Math.min(1, 900 / (w0 + 48)); g.font = `900 ${Math.floor(64 * kk)}px Poppins`; const w = g.measureText(lo.text).width;
      g.fillStyle = PAL.ink; g.fillRect(x - 24, y - 52, w + 48, 104);
      g.fillStyle = '#d8a028'; g.fillRect(x - 24, y - 52, 12, 104);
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

  // ===== HOOK "He got lost on a train when he was five years old...": the small boy at the barred window of a moving
  // carriage, the country streaming past, his hand on the bars (seen from outside, through the bars)
  const hookCast = (tv) => { carRun(tv); kidAtWindow(tv, { ...TENSE, worry: 0.6, lookX: 0.7 }); };
  const hookCam = () => { const f = K.kf; return { pos: V(2.15, 1.1, 1.55), look: f.clone().add(V(0, -0.02, 0)), lens: 30, focus: f, fstop: 2.4, shake: 0.004 }; };
  shot(-1, 3.0, 'car', 'carDay', hookCast, () => hookCam(), { zm: { preset: 'pushFace', dolly: 0 } });
  // "and found his way home twenty-five years later, on a computer.": the grown man at night, the map on the laptop
  shot(3.0, 7.2, 'room', 'room', (tv, u) => { lidOpen(1); screen(MP.TOWN.x, MP.TOWN.z, lerp(60, 30, u), 0); RU.setClock(1, 20); atDesk(sar, tv, { lookY: -0.15, ...SMILE }); },
    () => { const f = K.sf; return { pos: V(0.42, 1.18, -1.72), look: lv(f, V(0, 0.95, -1.3), 0.35), lens: 20, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "Saroo Brierley.": he turns from the screen to us
  shot(7.2, 9.1, 'room', 'room', (tv, u) => { lidOpen(1); screen(MP.TOWN.x, MP.TOWN.z, 30, 0); RU.setClock(1, 21); atDesk(sar, tv, { lookX: lerp(0, -0.7, ease(u * 2)), lookY: 0.05, ...SMILE }); },
    () => { const f = K.sf; return { pos: f.clone().add(V(0.66, 0.04, -0.4)), look: f.clone().add(V(0.05, -0.06, 0)), lens: 24, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift' } });
  // "Born in a small town in India.": the lane, the small houses, the boy running down it
  shot(9.1, 11.6, 'town', 'town', (tv, u) => { walkTo(kid, V(0.6, 0, 10), V(0.2, 0, 3), u, 14); kid.set({ ...JOY }); K.kp = kid.root.position.clone(); },
    () => ({ pos: V(1.6, 1.3, 14.5), look: K.kp.clone().add(V(0, 0.6, 0)), lens: 24, focus: K.kp, fstop: 4 }), { zm: { preset: 'craneUp', crane: 0.35 } });
  // "Nineteen eighty-six.": the two brothers walk to the station, Guddu's hand on his shoulder
  shot(11.6, 13.5, 'town', 'town', (tv, u) => { walkTo(gud, V(-0.2, 0, -2 + u * 2.5), V(-0.2, 0, -6 + u * 2.5), 0.5, 0); gud.set({ walk: tv * 8, walkAmt: 1, ...SMILE, lookX: -0.3 }); walkTo(kid, V(0.35, 0, -1.8 + u * 2.5), V(0.35, 0, -5.8 + u * 2.5), 0.5, 0); kid.set({ walk: tv * 10, walkAmt: 1, ...JOY, lookX: 0.3 }); gud.set({ handL: 'relax' }); gud.reach('L', kid.point('head').add(V(0, -0.12, 0.02))); K.gp = lv(face(gud), face(kid), 0.5); },
    () => ({ pos: K.gp.clone().add(V(0.4, -0.1, -2.6)), look: K.gp, lens: 26, focus: K.gp, fstop: 3 }), { zm: { preset: 'drift', push: -0.06 } });
  // "He takes a train with his big brother, Guddu, to the next town.": side by side on the wooden bench, Guddu points out
  shot(13.5, 17.2, 'car', 'carDay', (tv) => { carRun(tv); seatAt(gud, 0.95, 0, -0.8, 0, 0.5, tv, 2, { ...SMILE, lookX: 0.6, talk: 0.4 }); gud.set({ handR: 'point' }); gud.reach('R', V(1.3, 1.25, -0.4)); seatAt(kid, 0.95, 0, -0.15, 0, 0.5, tv, 1, { ...JOY, lookX: 0.8 }); K.gf = face(gud); K.kf = face(kid); },
    () => { const m = lv(K.gf, K.kf, 0.5); return { pos: m.clone().add(V(-1.25, 0.12, 1.1)), look: m, lens: 22, focus: m, fstop: 2.6 }; }, { zm: { preset: 'slideFaces', slide: 0.12, dolly: 0 } });
  // "Saroo falls asleep at the station.": dusk on the platform, the lamps on, he sleeps on the bench
  const asleep = (tv) => { train(TZ); seatAt(kid, BENCH.x, ST.PLAT_Y, BENCH.z, -Math.PI / 2, BENCH.y, tv, 1, { eyeOpen: 0, hunch: 0.25, roll: 0.25, armR: 0.1, armL: 0.1, elbowR: 0.6, elbowL: 0.6 }); K.kf = face(kid); };
  shot(17.2, 20.0, 'station', 'dusk', asleep,
    () => ({ pos: V(3.1, 2.3, 1.8), look: K.kf.clone().add(V(0, -0.2, 0)), lens: 24, focus: K.kf, fstop: 3 }), { zm: { preset: 'drift', push: -0.08 } });
  // "When he wakes up...": his eyes open
  shot(20.0, 21.2, 'station', 'duskLate', (tv, u) => { train(TZ); seatAt(kid, BENCH.x, ST.PLAT_Y, BENCH.z, -Math.PI / 2, BENCH.y, tv, 1, { eyeOpen: clamp01(u * 2.2), lookX: lerp(0, 0.4, u), lookY: 0.1, ...TENSE }); K.kf = face(kid); },
    () => ({ pos: front(kid, 0.75, 0.25, 0.02), look: K.kf, lens: 26, focus: K.kf, fstop: 2.2 }), { zm: { preset: 'pushFace' } });
  // "his brother is gone.": high and wide: the empty platform, the small boy standing by the bench, the train waiting
  shot(21.2, 23.2, 'station', 'duskLate', (tv) => { train(TZ); stand(kid, BENCH.x - 0.6, ST.PLAT_Y, BENCH.z, -Math.PI / 2 + 0.4, tv, 1, { ...SAD, lookX: 0.4 }); K.kp = kid.root.position.clone(); },
    () => ({ pos: V(2.2, 7.5, 12), look: K.kp.clone().add(V(-0.5, 0.5, -3)), lens: 22, focus: K.kp, fstop: 5 }), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "He gets on a train to look for him.": he climbs into the open door of a carriage, hand on the rail
  shot(23.2, 25.2, 'station', 'duskLate', (tv, u) => { train(TZ); const d = door(2); stand(kid, d.x + 0.42 - 0.15 * ease(u), ST.PLAT_Y + 0.12 * ease(u), d.z + 0.1, -Math.PI / 2, tv, 1, { ...TENSE, lookY: 0.15 }); kid.set({ handR: 'grip' }); kid.reach('R', V(d.x + 0.02, 1.55, d.z + 0.42)); K.kp = face(kid); K.d = d; },
    () => ({ pos: K.d.clone().add(V(1.9, -0.05, 1.9)), look: K.kp.clone().add(V(-0.2, 0.1, 0)), lens: 22, focus: K.kp, fstop: 3 }), { zm: { preset: 'groundLookUp' } });
  // "And it takes him across India.": the train runs through the open country at dusk
  shot(25.2, 27.4, 'station', 'dusk', (tv, u) => { train(-60 - u * 24); K.tp = V(0, 2, -60 - u * 24 - 30); },
    () => ({ pos: K.tp.clone().add(V(34, 9, 26)), look: K.tp, lens: 28, focus: K.tp, fstop: 8 }), { zm: { preset: 'pullReveal' } });
  // "He ends up in Calcutta.": the huge busy street, the small boy in the middle of it
  shot(27.4, 29.3, 'city', 'city', (tv) => { crowdRun(tv); stand(kid, -4.0, 0, 14, Math.PI, tv, 1, { ...SHOCK, lookY: 0.35, lookX: 0.2 }); K.kp = kid.root.position.clone(); },
    () => ({ pos: V(-1.2, 1.4, 19), look: K.kp.clone().add(V(1.2, 3.2, -14)), lens: 20, focus: K.kp, fstop: 6 }), { zm: { preset: 'whipTo' } });
  // "More than a thousand kilometres from home.": the satellite map, from the big city out to his far town
  shot(29.3, 31.9, 'map', 'map', (tv, u) => { MU.ringArc(0.0001); MU.pin.visible = false; MU.trace.visible = false; K.mc = lv(MP.CITY, lv(MP.CITY, MP.TOWN, 0.5), ease(u)); },
    () => ({ pos: K.mc.clone().add(V(0, 120, 60)), look: K.mc, lens: 24, focus: 120, fstop: 16 }), { zm: { preset: 'pullReveal' } });
  // "He can't say the name of his town.": a woman bends to ask him; he can only shake his head
  shot(31.9, 34.2, 'city', 'city', (tv) => { crowdRun(tv); stand(kid, -4.0, 0, 14, Math.PI / 2, tv, 1, { ...SAD, lookX: 0.35 * Math.sin(tv * 6), lookY: 0.3 }); stand(help, -3.15, 0, 14.05, -Math.PI / 2, tv, 3, { ...TENSE, worry: 0.6, hunch: 0.45, lookY: -0.35, talk: 0.5 }); help.set({ handR: 'relax' }); help.reach('R', kid.point('chest').add(V(0.05, 0.12, -0.08))); K.kf = face(kid); K.hf = face(help); },
    () => { const m = lv(K.kf, K.hf, 0.5); return { pos: m.clone().add(V(0.05, -0.05, 1.75)), look: m.clone().add(V(0, -0.08, 0)), lens: 24, focus: m, fstop: 2.6 }; }, { zm: { preset: 'pushFace' } });
  // "He only remembers... Ginestlay.": close, he says the one word he has
  shot(34.2, 37.0, 'city', 'city', (tv) => { crowdRun(tv); stand(kid, -4.0, 0, 14, Math.PI / 2, tv, 1, { ...SAD, worry: 0.4, mouth: 'o', mouthOpen: 0.3 * Math.abs(Math.sin(tv * 7)) * (tv > 35.6 ? 1 : 0), lookY: 0.35 }); stand(help, -3.15, 0, 14.05, -Math.PI / 2, tv, 3, { ...CALM, hunch: 0.45, lookY: -0.35 }); K.kf = face(kid); },
    () => ({ pos: K.kf.clone().add(V(0.85, 0.1, -0.5)), look: K.kf, lens: 30, focus: K.kf, fstop: 2.2 }), { zm: { preset: 'drift', push: 0.05 } });
  // "He lives on the streets.": night, he sits on a step under an awning, people pass
  shot(37.0, 38.6, 'city', 'cityNight', (tv) => { crowdRun(tv); seatAt(kid, -5.15, 0, 22, Math.PI / 2, 0.38, tv, 1, { ...SAD, hunch: 0.3, armR: 0.2, armL: 0.2, elbowR: 1.4, elbowL: 1.4, lookY: -0.1 }); K.kf = face(kid); },
    () => ({ pos: K.kf.clone().add(V(1.5, 0.35, 1.4)), look: K.kf, lens: 24, focus: K.kf, fstop: 2.8 }), { zm: { preset: 'pullReveal' } });
  // "Then a family in Australia adopts him.": the green garden, Sue bends to him, John beside her
  shot(38.6, 41.3, 'tas', 'tas', (tv) => { stand(kid, -0.3, 0, 8.4, Math.PI, tv, 1, { ...CALM, lookY: 0.4 }); stand(sue, -0.3, 0, 7.75, 0, tv, 2, { ...SMILE, hunch: 0.4, lookY: -0.4 }); sue.set({ handR: 'relax', handL: 'relax' }); sue.reach('R', kid.point('chest').add(V(-0.12, 0.12, 0.03))); sue.reach('L', kid.point('chest').add(V(0.12, 0.12, 0.03))); stand(john, 0.5, 0, 7.4, -0.3, tv, 3, { ...SMILE, lookY: -0.3 }); K.m = lv(face(sue), face(kid), 0.5); },
    () => ({ pos: K.m.clone().add(V(1.9, 0.2, 1.4)), look: K.m, lens: 26, focus: K.m, fstop: 3 }), { zm: { preset: 'orbitHero', orbit: 14 } });
  // "Saroo grows up in Tasmania.": years later, a bigger boy kicks a ball on the lawn with his dad, the water behind
  shot(41.3, 43.4, 'tas', 'tas', (tv, u) => { stand(teen, -1.2, 0, 11, 0.7, tv, 1, { ...JOY, lookY: -0.1 }); teen.set({ walk: 1.2 + u * 2, walkAmt: 0.8 }); stand(john, 2.2, 0, 13.2, -2.4, tv, 3, { ...SMILE }); ball.visible = true; ball.position.copy(lv(V(-0.9, 0.11, 11.4), V(1.9, 0.11, 13.0), ease(u))); K.m = lv(teen.root.position, john.root.position, 0.5); },
    () => ({ pos: K.m.clone().add(V(-2.5, 2.2, 8.5)), look: K.m.clone().add(V(0, 0.8, 0)), lens: 24, focus: K.m, fstop: 5 }), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "But he never forgets.": night in his room, the boy on the bed looks at his drawing of a train line
  shot(43.4, 45.3, 'room', 'room', (tv) => { lidOpen(0); RU.setClock(9, 40); seatAt(teen, 1.4, 0, 0.9, Math.PI * 0.82, 0.5, tv, 1, { ...SAD, worry: 0.4, lookY: 0.35, lookX: -0.2 }); K.tf = face(teen); },
    () => ({ pos: K.tf.clone().add(V(-0.4, 0.05, -0.9)), look: K.tf, lens: 26, focus: K.tf, fstop: 2.4 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "As a man, he opens Google Earth.": years later, the man opens the laptop; the light on his face
  shot(45.3, 47.7, 'room', 'room', (tv, u) => { lidOpen(clamp01(u * 1.6)); screen(MP.CITY.x, MP.CITY.z, 400, 0); RU.setClock(11, 5); atDesk(sar, tv, { lookY: -0.2 }); sar.set({ handR: 'relax' }); sar.reach('R', RU.lid.localToWorld(V(0.05, 0.24, 0.02))); },
    () => { const f = K.sf; return { pos: f.clone().add(V(0.75, 0.15, -0.35)), look: lv(f, V(0, 0.9, -1.3), 0.5), lens: 22, focus: f, fstop: 2.6 }; }, { zm: { preset: 'drift', push: -0.08, dolly: 0 } });
  // "He guesses how long he was on that train...": over his shoulder: the screen, the big city, the cursor
  shot(47.7, 50.0, 'room', 'room', (tv, u) => { lidOpen(1); screen(MP.CITY.x, MP.CITY.z, lerp(160, 260, u), 0, V(MP.CITY.x - 40 * u, 0, MP.CITY.z + 5)); RU.setClock(11, 20); atDesk(sar, tv, { lookY: -0.25, ...TENSE, worry: 0.2 }); },
    () => ({ pos: V(-0.62, 1.42, -0.3), look: V(0, 0.92, -1.3), lens: 22, focus: V(0, 0.92, -1.3), fstop: 3.2 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "and draws a circle around Calcutta.": the map from high above, the red circle drawn around the city
  shot(50.0, 52.4, 'map', 'map', (tv, u) => { MU.ringArc(ease(clamp01(u * 1.2)), MP.R, 30); MU.pin.visible = false; MU.trace.visible = false; },
    () => ({ pos: V(MP.CITY.x - 30, 900, MP.CITY.z + 240), look: V(MP.CITY.x - 30, 0, MP.CITY.z), lens: 24, focus: 900, fstop: 16 }), { zm: { preset: 'craneUp', crane: 0.15 } });
  // "Night after night, he follows the railway lines.": low over the map, along a line out of the city, the yellow trace
  shot(52.4, 55.2, 'map', 'map', (tv, u) => { MU.ringArc(1); MU.pin.visible = false; MU.trace.visible = true; MU.setTrace(RAIL.slice(0, 5), clamp01(0.25 + u * 0.75)); K.mp = along(RAIL.slice(0, 5), 0.2 + u * 0.75); },
    () => ({ pos: K.mp.clone().add(V(14, 26, 34)), look: K.mp, lens: 24, focus: K.mp, fstop: 16 }), { zm: { preset: 'drift' } });
  // "Until three in the morning.": the clock, the cold mug, his tired face lit by the screen
  shot(55.2, 57.3, 'room', 'room', (tv, u) => { lidOpen(1); screen(-60, 10, 70, 0, V(-60 - 10 * u, 0, 10)); RU.setClock(3, 0); atDesk(sar, tv, { lookY: -0.2, eyeOpen: 0.6, ...CALM, hunch: 0.2 }); },
    () => ({ pos: V(1.2, 1.42, 0.05), look: lv(K.sf, V(0.6, 1.55, -1.7), 0.45), lens: 19, focus: K.sf, fstop: 3.6 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "Then one night...": close on his eyes, the screen light
  shot(57.3, 58.4, 'room', 'room', (tv) => { lidOpen(1); screen(MP.STATION.x + 4, MP.STATION.z, 26, 0); RU.setClock(3, 20); atDesk(sar, tv, { lookY: -0.2, ...CALM }); },
    () => { const f = K.sf; return { pos: f.clone().add(V(0.15, -0.02, -0.6)), look: f, lens: 30, focus: f, fstop: 2.2 }; }, { zm: { preset: 'drift', push: 0.04, dolly: 0 } });
  // "he sees it.": his eyes go wide
  shot(58.4, 59.4, 'room', 'room', (tv) => { lidOpen(1); screen(MP.STATION.x + 1, MP.STATION.z, 12, 0); RU.setClock(3, 20); atDesk(sar, tv, { ...SHOCK, lookY: -0.15 }); },
    () => { const f = K.sf; return { pos: f.clone().add(V(-0.1, 0.0, -0.45)), look: f, lens: 32, focus: f, fstop: 2.0 }; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "A small station he remembers.": low over the map at the small station: the platform, the water tank
  shot(59.4, 61.3, 'map', 'map', (tv) => { MU.ringArc(1); MU.pin.visible = false; MU.trace.visible = false; },
    () => ({ pos: MP.STATION.clone().add(V(9, 9, 16)), look: MP.STATION.clone().add(V(1, 0, 0)), lens: 24, focus: MP.STATION, fstop: 16 }), { zm: { preset: 'pullReveal' } });
  // "He follows the tracks north...": along the line north, the trace growing
  shot(61.3, 63.0, 'map', 'map', (tv, u) => { MU.ringArc(1); MU.pin.visible = false; MU.trace.visible = true; MU.setTrace(NORTH, clamp01(0.3 + u * 0.7)); K.mp = along(NORTH, u * 0.9); },
    () => ({ pos: K.mp.clone().add(V(8, 10, 12)), look: K.mp.clone().add(V(0, 0, -4)), lens: 24, focus: K.mp, fstop: 16 }), { zm: { preset: 'drift', push: 0.05 } });
  // "to his town.": the red pin drops on the town by the small lake
  shot(63.0, 64.6, 'map', 'map', (tv, u) => { MU.ringArc(1); MU.trace.visible = true; MU.setTrace(NORTH, 1); MU.pin.visible = true; MU.pin.scale.setScalar(1); MU.pin.position.set(MP.TOWN.x, 18 * (1 - expoOut(clamp01(u * 2))), MP.TOWN.z); },
    () => ({ pos: MP.TOWN.clone().add(V(10, 14, 18)), look: MP.TOWN.clone().add(V(0, 2, 0)), lens: 24, focus: MP.TOWN, fstop: 16 }), { zm: { preset: 'whipTo' } });
  // "February twenty-twelve.": a plane over the clouds
  shot(64.6, 66.5, 'air', 'sky', (tv) => { jet.position.set(0, 0, 0); jet.rotation.set(0, 0, 0); skySet.group.position.z = ((tv * 60) % 600) - 300; },
    () => ({ pos: V(-26, 6, 18), look: V(0, 0, -4), lens: 30, focus: V(0, 0, -4), fstop: 8 }), { zm: { preset: 'pullReveal' } });
  // "He flies to India,": the plane turns away over the clouds
  shot(66.5, 67.9, 'air', 'sky', (tv, u) => { jet.position.set(0, 0, 0); jet.rotation.set(0, 0, -0.12 * u); skySet.group.position.z = ((tv * 60) % 600) - 300; },
    () => ({ pos: V(30, 10, -10), look: V(0, 0, 0), lens: 28, focus: V(0, 0, 0), fstop: 8 }), { zm: { preset: 'orbitHero', orbit: 16 } });
  // "and shows his childhood photo in the street.": the lane; he holds out the photo; a neighbour leans in to look
  const showPhoto = (tv, s = {}) => { stand(sarJ, 0.7, 0, 1.6, -Math.PI / 2, tv, 4, { ...CALM, lookY: -0.15, ...s }); const p = front(sarJ, 0.38, -0.05, -0.32); photo.visible = true; photo.position.copy(p); photo.lookAt(p.clone().add(V(-1, 0.15, 0))); sarJ.set({ handR: 'grip' }); sarJ.reach('R', p.clone().add(V(0.01, -0.06, 0.03))); stand(nb1, -0.25, 0, 1.55, Math.PI / 2, tv, 5, { ...CALM, hunch: 0.25, lookY: -0.3, worry: 0.3 }); stand(nb2, -0.1, 0, 2.3, Math.PI / 2 + 0.6, tv, 6, { ...CALM, lookY: -0.2 }); K.ph = p; K.sf = face(sarJ); };
  shot(67.9, 70.1, 'town', 'town', (tv) => showPhoto(tv),
    () => ({ pos: K.ph.clone().add(V(0.3, 0.2, 1.2)), look: lv(K.ph, K.sf, 0.4), lens: 24, focus: K.ph, fstop: 2.6 }), { zm: { preset: 'pushFace' } });
  // "Soon, people lead him to his mother.": a neighbour walks him down the lane to the blue door
  shot(70.1, 72.2, 'town', 'town', (tv, u) => { const d = homeDoor(); const A = V(0.6, 0, 6), B = V(d.x - 1.6, 0, d.z + 1.2); walkTo(nb2, A.clone().add(V(-0.6, 0, -0.9)), B.clone().add(V(-0.3, 0, -0.9)), u, 9); nb2.set({ ...SMILE }); walkTo(sarJ, A, B, u, 9); sarJ.set({ ...TENSE, worry: 0.3 }); stand(kam, d.x - 0.55, HT.STEP_Y, d.z + 0.1, -Math.PI / 2, tv, 7, { ...CALM, lookX: 0.4 }); K.m = lv(sarJ.root.position, d, 0.5); },
    () => ({ pos: V(-1.6, 2.4, 8), look: K.m.clone().add(V(0, 1, -1)), lens: 24, focus: K.m, fstop: 5 }), { zm: { preset: 'craneUp', crane: 0.3 } });
  // "After twenty-five years.": mother and son hold each other at the door
  const hug = (tv) => { const d = homeDoor(); stand(kam, d.x - 0.5, HT.STEP_Y, d.z, -Math.PI / 2, tv, 7, { ...JOY, mouthOpen: 0.25, eyeOpen: 0.4, lookY: 0.25, worry: 0.3 }); stand(sarJ, d.x - 0.95, 0, d.z, Math.PI / 2, tv, 4, { ...JOY, mouthOpen: 0.2, eyeOpen: 0.3, lookY: -0.2 }); const sb = sarJ.point('chest').addScaledVector(fwdOf(sarJ), -0.12), kb = kam.point('chest').addScaledVector(fwdOf(kam), -0.1); kam.set({ handR: 'relax', handL: 'relax' }); kam.reach('R', sb.clone().addScaledVector(rightOf(sarJ), -0.13)); kam.reach('L', sb.clone().addScaledVector(rightOf(sarJ), 0.13)); sarJ.set({ handR: 'relax', handL: 'relax' }); sarJ.reach('R', kb.clone().addScaledVector(rightOf(kam), -0.12)); sarJ.reach('L', kb.clone().addScaledVector(rightOf(kam), 0.12).add(V(0, 0.08, 0))); K.m = lv(face(kam), face(sarJ), 0.5); };
  shot(72.2, 74.4, 'town', 'town', hug,
    () => ({ pos: K.m.clone().add(V(-0.3, 0.05, 1.5)), look: K.m, lens: 26, focus: K.m, fstop: 2.6 }), { zm: { preset: 'pushFace' } });
  // "And the twist?": the little house with the blue door, from the lane
  shot(74.4, 75.5, 'town', 'townEve', (tv) => { const d = homeDoor(); K.d = d; },
    () => ({ pos: K.d.clone().add(V(-4.6, 1.6, 2.4)), look: K.d.clone().add(V(0, 1.4, 0)), lens: 24, focus: K.d, fstop: 6 }), { zm: { preset: 'pullReveal' } });
  // "His mother had never moved away.": years before: she sits on her step at dusk, looking down the lane
  const waiting = (tv, s = {}) => { const d = homeDoor(); seatAt(kam, d.x - 0.75, 0, d.z + 0.6, -Math.PI / 2, HT.STEP_Y + 0.02, tv, 7, { ...SAD, worry: 0.5, lookX: -0.5, lookY: 0.05, armR: 0.25, armL: 0.25, elbowR: 1.2, elbowL: 1.2, ...s }); K.kf = face(kam); };
  shot(75.5, 77.3, 'town', 'townEve', (tv) => waiting(tv),
    () => ({ pos: K.kf.clone().add(V(-2.2, 0.4, -1.8)), look: K.kf.clone().add(V(0, -0.2, 0)), lens: 26, focus: K.kf, fstop: 3 }), { zm: { preset: 'drift' } });
  // "She stayed... so he could find her.": close on her face, a small hopeful smile
  shot(77.3, 79.6, 'town', 'townEve', (tv, u) => waiting(tv, u > 0.5 ? { ...SMILE, worry: 0.3, lookX: -0.6 } : {}),
    () => ({ pos: front(kam, 0.75, -0.35, 0.02), look: K.kf, lens: 28, focus: K.kf, fstop: 2.2 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Would you have kept looking?": the man at his desk, smiling at the map of his town
  shot(79.6, 81.0, 'room', 'room', (tv) => { lidOpen(1); screen(MP.TOWN.x, MP.TOWN.z, 24, 0); RU.setClock(3, 40); atDesk(sar, tv, { ...SMILE, lookX: -0.35, lookY: 0.05 }); },
    () => { const f = K.sf; return { pos: f.clone().add(V(-0.6, 0.0, -0.55)), look: f, lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift', push: -0.06, dolly: 0 } });
  // "Tell me below.": the whole map, the circle, the line home
  shot(81.0, 82.1, 'map', 'map', () => { MU.ringArc(1, MP.R, 30); MU.trace.visible = true; MU.setTrace(RAIL.concat(NORTH.slice(1)), 1); MU.pin.visible = true; MU.pin.position.set(MP.TOWN.x, 0, MP.TOWN.z); MU.pin.scale.setScalar(6); },
    () => ({ pos: V(MP.CITY.x - 60, 820, MP.CITY.z + 230), look: V(MP.CITY.x - 60, 0, MP.CITY.z), lens: 24, focus: 950, fstop: 16 }), { zm: { preset: 'pullReveal' } });
  // loop: back to the boy at the barred window (the hook framing)
  const ENDK0 = 82.1;
  shot(82.1, 84.2, 'car', 'carDay', hookCast,
    (tv) => { const h = hookCam(), w = ease(clamp01((tv - ENDK0) / 1.6)); const a = { pos: V(2.6, 1.3, 2.4) }; return { pos: lv(a.pos, h.pos, w), look: h.look, lens: lerp(24, 30, w), focus: K.kf, fstop: 2.4, shake: 0.004 }; }, { zm: 'still' });

  const CUTS = S.slice(1).map((s) => s.s + O);
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }

  function applyLight(name) {
    const Lt = LIGHTS[name];
    LIGHT_U.uKey.value.set(...Lt.key).normalize();
    LIGHT_U.uKeyColor.value.setRGB(...Lt.keyC); LIGHT_U.uShadeColor.value.setRGB(...Lt.shade); LIGHT_U.uRimColor.value.setRGB(...Lt.rim);
    SCENE_U.uFogColor.value.set(Lt.fog); SCENE_U.uFogDensity.value = Lt.dens; SCENE_U.uGlobalTint.value.setRGB(...Lt.tint);
    sky.visible = !!Lt.sky;
    if (Lt.sky) { const u = sky.userData.u; u.uLow.value.set(Lt.sky[0]); u.uMid.value.set(Lt.sky[1]); u.uTop.value.set(Lt.sky[2]); u.uSun.value.set(...(Lt.sun || [0.3, 0.25, -1])).normalize(); u.uSunAmt.value = 1; }
    renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
  }

  function renderAt(t) {
    const tv = t - O;
    globalThis.__renderT = t.toFixed(2);
    const si = Math.max(0, S.findIndex((s) => tv >= s.s && tv < s.e));
    const sh = S[si];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    Object.values(SETS).forEach((g) => { g.visible = false; }); SETS[sh.set].visible = true;
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.root.position.set(0, 0, 0); p.root.rotation.set(0, 0, 0); p.touches = []; p.set({ ...DEF }); });
    photo.visible = false; ball.visible = false;
    station.userData.lamps.forEach((l) => (l.visible = true));
    applyLight(typeof sh.light === 'function' ? sh.light(tv) : sh.light);
    sh.cast(tv, u);

    let c = sh.cam(tv, u);
    if (globalThis.__dbgCam) { const d = globalThis.__dbgCam; c = { pos: V(...d.pos), look: V(...d.look), lens: d.lens || 24, focus: V(...d.look), fstop: 16 }; }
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

    const dist = (f) => (typeof f === 'number' ? f : tmp.copy(f).sub(camera.position).length());
    const fd = dist(c.focus);
    const du = post.dof.uniforms;
    du.uFocus.value = fd; du.uF.value = lens / 1000; du.uA.value = lens / 1000 / (c.fstop || 2.8); du.uSeed.value = (t * 37.1) % 100;

    const dir = new THREE.Vector2();
    CUTS.forEach((ct, i) => { const k = Math.exp(-(((t - ct) / 0.05) ** 2)); dir.x += k * (i % 2 ? 0.05 : -0.05); });
    const f = post.fin.uniforms;
    f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
    f.uFlashWhite.value = 0; f.uFade.value = 0; f.uFlash.value = 0; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = 0;
    drawText(t);
    post.render(scene, camera);
  }
  return { renderAt, DURATION, W, H, shots: S.map((s) => [s.s + O, s.e + O]), dbg: { camera, scene, PEOPLE } };
}
