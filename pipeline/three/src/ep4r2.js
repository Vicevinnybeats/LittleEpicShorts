// Day 4 v3 (ep4r2, 18 Dec): the ep4r picture on the new one-take voice (episodes/luck-04-v3). ep4r2_map.js warps the
// v2 timeline onto the new voice with word anchors; everything else is ep4r.js unchanged.
// Day 4 (~85 s): "He was struck by lightning. Seven times." Roy Sullivan, Shenandoah park ranger, 1942-1977.
// 3D toon characters (person.js), dressed sets (sets_ep4.js). Burns are shown only as smoke wisps, no injuries.
// Camera: Zelva layer (zcam.js) on every shot. Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G } from './toon.js';
import { makeSky2 } from './sets_ep2.js';
import { zelvaMove } from './zcam.js';
import { cloud3d } from './sets3d.js';
import { makeRidges, makeBolt, makeRain, makeStormClouds, makeChaseCloud, makeFlames, makeSmoke, makeTruck, burnedHat,
  makeSummit, makeRoad, makeYard, makeStation, makeCamp, makeLake, makeMuseum, Hs, Hr, Hy, Hc, Hl, roadX, roadY } from './sets_ep4.js';

const W = 1080, H = 1920;
const O = 0.3;
import { EDL, n2o, o2n, o2n0, NEW_DUR, WARP } from './ep4r2_map.js';
const DURATION = 85.7; // old timeline
export { NEW_DUR as DURATION };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);

// light presets (key dir, colours, fog, tint, sky [low, mid, top], sun; storm = clouds + rain)
const STORM_SKY = ['#6c7482', '#4c5462', '#2c323c'];
const LIGHTS = {
  day: { key: [0.5, 0.65, 0.4], keyC: [1, 0.96, 0.88], shade: [0.56, 0.64, 0.8], rim: [1, 0.9, 0.75], fog: '#c4d4e2', dens: 0.0011, tint: [1, 1, 1], sky: ['#e6eef2', '#a6c6de', '#4f86b0'], sun: [0.5, 0.45, -0.7] },
  gather: { key: [0.4, 0.6, 0.5], keyC: [0.9, 0.88, 0.84], shade: [0.44, 0.5, 0.62], rim: [0.9, 0.9, 0.95], fog: '#8a96a4', dens: 0.0013, tint: [1, 1, 1], sky: ['#b8c0c8', '#7a8696', '#4a5462'], sun: [0, -1, 0], storm: 0.6 },
  storm: { key: [-0.3, 0.7, 0.5], keyC: [0.8, 0.84, 0.92], shade: [0.42, 0.46, 0.58], rim: [0.7, 0.8, 1], fog: '#4e5866', dens: 0.0016, tint: [1, 1, 1], sky: STORM_SKY, sun: [0, -1, 0], storm: 1, rain: 1 },
  stormDry: { key: [-0.3, 0.7, 0.5], keyC: [0.82, 0.86, 0.94], shade: [0.44, 0.48, 0.6], rim: [0.7, 0.8, 1], fog: '#56606e', dens: 0.0014, tint: [1, 1, 1], sky: STORM_SKY, sun: [0, -1, 0], storm: 1 },
  golden: { key: [-0.6, 0.35, 0.55], keyC: [1, 0.84, 0.62], shade: [0.5, 0.48, 0.66], rim: [1, 0.75, 0.5], fog: '#e2c2a6', dens: 0.0012, tint: [1, 1, 1], sky: ['#f6c49a', '#d6a8a6', '#6a7aa6'], sun: [-0.6, 0.1, 0.6] },
  lake: { key: [0.3, 0.7, 0.5], keyC: [0.86, 0.88, 0.9], shade: [0.42, 0.5, 0.6], rim: [0.9, 0.9, 1], fog: '#8e9aa6', dens: 0.0013, tint: [1, 1, 1], sky: ['#c0c8d0', '#8a96a6', '#56626e'], sun: [0, -1, 0], storm: 0.5 },
  inside: { key: [0.3, 0.8, 0.6], keyC: [1, 0.9, 0.74], shade: [0.58, 0.52, 0.58], rim: [0.7, 0.8, 1], fog: '#2a2026', dens: 0.03, tint: [1, 1, 1], clear: '#2a1e18' },
  museum: { key: [0.2, 0.9, 0.5], keyC: [1, 0.94, 0.82], shade: [0.42, 0.46, 0.58], rim: [1, 0.86, 0.66], fog: '#1e2a34', dens: 0.02, tint: [1, 1, 1], clear: '#1e2a34' },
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
  const summit = makeSummit(), road = makeRoad(), yard = makeYard(), station = makeStation(), camp = makeCamp(), lake = makeLake(), museum = makeMuseum();
  const SETS = { summit: summit.group, road: road.group, yard: yard.group, station: station.group, camp: camp.group, lake: lake.group, museum: museum.group };
  Object.values(SETS).forEach((g) => scene.add(g));
  const HF = { summit: Hs, road: Hr, yard: Hy, camp: Hc, lake: Hl };
  lake.water.userData.preset();
  const ridges = makeRidges(); scene.add(ridges);
  const storm = makeStormClouds(); scene.add(storm);
  const fairClouds = new THREE.Group(); scene.add(fairClouds);
  { for (let i = 0; i < 12; i++) { const c = cloud3d(5600 + i, { outline: 8, fog: 0.3 }); c.scale.setScalar(50 + (i % 3) * 25); const a = i / 12 * Math.PI * 2; c.position.set(Math.cos(a) * 700, 160 + (i % 3) * 50, Math.sin(a) * 700); fairClouds.add(c); } }
  const chase = makeChaseCloud(); scene.add(chase);
  const bolts = Array.from({ length: 7 }, () => { const b = makeBolt(); scene.add(b); return b; });
  const rain = makeRain(); scene.add(rain);
  const flames = makeFlames(); scene.add(flames);
  const smoke = makeSmoke(); scene.add(smoke);
  const smoke2 = makeSmoke(8, 21); scene.add(smoke2);
  const truck = makeTruck(); scene.add(truck);
  const hatFly = burnedHat('#8a6a44', 3); scene.add(hatFly);
  const rod = new THREE.Group(); scene.add(rod);
  rod.add(tmesh(G.cyl(0.008, 0.018, 2.4, 6).translate(0, 1.2, 0), '#3a2a22', { outline: 0.3 }));
  const lineGeo = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, -1, 0)]); const fishLine = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: '#e8e8e8' })); scene.add(fishLine);
  const hole = new THREE.Group(); scene.add(hole);
  hole.add(new THREE.Mesh(G.cyl(0.035, 0.035, 0.012, 14), new THREE.MeshBasicMaterial({ color: '#1a1210' })));
  hole.add(new THREE.Mesh(G.torus(0.04, 0.008).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff8a3a' })));

  // ---------- people ----------
  const royY = makePerson('roy'), roy = makePerson('royOld'), royF = makePerson('royFish');
  const PEOPLE = { royY, roy, royF };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, noBrows: 0, hatOff: 0 };
  const place = (p, x, y, z, ry = 0, rx = 0, rz = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, rz); };
  const on = (p, Hf, x, z, ry = 0) => place(p, x, Hf(x, z), z, ry);
  const blinkAt = (tv, seed) => { const ph = (tv + seed * 1.37) % 3.3; return bump(ph, 0.1, 0.08); };
  const front = (p, d, side = 0, up = 0) => { const a = p.root.rotation.y; return p.point('face').add(V(Math.sin(a) * d + Math.cos(a) * side, up, Math.cos(a) * d - Math.sin(a) * side)); };
  const rel = (p, f, side = 0, up = 0) => { const a = p.root.rotation.y; return p.root.position.clone().add(V(Math.sin(a) * f + Math.cos(a) * side, up, Math.cos(a) * f - Math.sin(a) * side)); };
  const face = (p) => p.point('face'), head = (p) => p.point('head'), chest = (p) => p.point('chest');
  const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

  // ---------- strikes: bolt + white flash (one main flash and one re-strike, then a smooth decay) ----------
  let flashK = 0;
  const env = (d) => (d < 0 ? 0 : d < 0.07 ? 1 : d < 0.14 ? 0.3 : d < 0.2 ? 0.85 : 0.85 * Math.exp(-(d - 0.2) * 5));
  const strike = (bi, tv, ts, a, b, seed, w = 0.3, fw = 1, len = 0.55, hold = 0) => {
    const d = tv - ts, bolt = bolts[bi];
    const k = d < 0 ? 0 : d < len ? env(d) : hold;
    if (k > 0.02) bolt.userData.strike(a, b, seed + (d > 0.14 && d < len ? 1 : 0), w, Math.max(k, hold)); else bolt.userData.off();
    flashK = Math.max(flashK, env(d) * fw);
    return d;
  };
  const sky0 = (p, dx = 30, dz = -20) => p.clone().add(V(dx, 260, dz));
  const footR = (p) => p.point('footR');

  const post = makePost(renderer, W, H);
  // LOOK v2 (owner 17 Dec): brighter, richer colour, soft vignette, stronger rim + soft highlight spots
  post.fin.uniforms.uExpo.value = 1.07; post.fin.uniforms.uSat.value = 1.15; post.fin.uniforms.uVig.value = 0.84;
  LIGHT_U.uRimAmt.value = 0.34; LIGHT_U.uGloss.value = 0.16;

  // ---------- captions, title cards, strike counter ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [2.1, 3.3, '7 STRIKES'], [3.7, 6.3, 'SURVIVED ALL 7'], [11.5, 12.5, '1942'], [12.9, 14.7, 'FIRE LOOKOUT'],
    [18.1, 19.8, 'HOLE IN HIS SHOE'], [21.2, 22.6, '1969'], [25.8, 27.0, 'NO EYEBROWS'], [28.4, 30.2, '1970'], [33.95, 35.0, '1972'],
    [37.3, 38.3, 'HAIR ON FIRE'], [39.95, 41.2, '1973'], [44.7, 47.4, 'IT FOLLOWED HIM'], [49.7, 50.8, 'AGAIN!'], [52.65, 53.8, '1976'],
    [58.25, 59.6, '1977'], [64.2, 65.7, '7 STRIKES'], [68.4, 70.6, 'WORLD RECORD'], [72.8, 75.5, '2 BURNED HATS'], [77.8, 79.8, 'UNLUCKIEST?'], [80.1, 81.6, 'LUCKIEST?'],
  ].map(([s, e, text]) => ({ s: o2n(s + O, 'start'), e: o2n(e + O, 'end'), text })).filter((c) => c.e - c.s > 0.3);
  const LOWER = [{ s: 14.85 + O, e: 16.3 + O, text: 'ROY SULLIVAN', sub: 'PARK RANGER, SHENANDOAH' }].map((l) => ({ ...l, s: o2n(l.s, 'start'), e: o2n(l.e, 'end') }));
  const STRIKES = [17.1, 24.6, 30.9, 36.95, 49.0, 55.6, 61.35];
  let capKey = '';
  function bolt2d(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(8, -50); g.lineTo(-22, 6); g.lineTo(-2, 6); g.lineTo(-12, 50); g.lineTo(22, -8); g.lineTo(2, -8); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = PAL.ink; g.stroke(); g.restore(); }
  function drawText(t) {
    const tv = t - O;
    const ch = capChunks.find((c) => t >= c.s && t < c.e);
    const cd = CARDS.find((c) => t >= c.s && t < c.e);
    const lo = LOWER.find((c) => t >= c.s && t < c.e);
    const tally = tv > 17.1 && tv < 64.1 ? STRIKES.filter((s) => tv >= s).length : 0;
    const tallyAge = tally ? tv - STRIKES[tally - 1] : 9; // seconds since the newest mark
    const pop = ch ? Math.min(1, (t - ch.s) / 0.12) : 1;
    const cpop = cd ? Math.min(1, (t - cd.s) / 0.16) : 1;
    const lpop = lo ? Math.min(1, (t - lo.s) / 0.3) : 1;
    const key = (ch ? ch.text + pop.toFixed(2) : '') + '|' + (cd ? cd.text + cpop.toFixed(2) : '') + '|' + (lo ? lo.text + lpop.toFixed(2) : '') + '|' + tally + (tallyAge < 1 ? tallyAge.toFixed(2) : '');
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
      g.textAlign = 'center';
    }
    if (tally) { // hand-drawn tally marks (4 strokes + a slash for 5, then 6 and 7), each one scratched on as the bolt hits
      const draw = clamp01(tallyAge / 0.2), glow = clamp01(1 - (tallyAge - 0.25) / 0.6), pump = tallyAge < 0.35 ? 1 + 0.18 * Math.sin(clamp01(tallyAge / 0.35) * Math.PI) : 1;
      g.save(); g.translate(W - 390, H * 0.285); g.rotate(-0.06); g.scale(1.35 * pump, 1.35 * pump); g.lineCap = 'round';
      const mark = (i) => { // returns [x0,y0,x1,y1] of mark i (0-based)
        const wob = [3, -4, 5, -2, 0, 4, -3][i];
        if (i === 4) return [-26, 48, 4 * 34 - 8, -42];
        const x = (i < 4 ? i : i - 5) * 34 + (i > 4 ? 190 : 0);
        return [x + wob, -62, x - wob * 0.6 + 6, 62];
      };
      for (let i = 0; i < tally; i++) {
        let [x0, y0, x1, y1] = mark(i); const isNew = i === tally - 1;
        if (isNew) { x1 = x0 + (x1 - x0) * draw; y1 = y0 + (y1 - y0) * draw; }
        const mx = (x0 + x1) / 2 + 4, my = (y0 + y1) / 2;
        const path = () => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x1, y1); };
        path(); g.lineWidth = 26; g.strokeStyle = PAL.ink; g.stroke();
        path(); g.lineWidth = 13; g.strokeStyle = isNew && glow > 0 ? PAL.butter : PAL.cream; g.stroke();
        if (isNew && tallyAge < 0.45) { // spark where the stroke is being scratched
          const k = 1 - tallyAge / 0.45; g.strokeStyle = PAL.butter; g.lineWidth = 7;
          for (let r = 0; r < 7; r++) { const an = r * 0.9 + i; const r0 = 18 + 30 * (1 - k), r1 = r0 + 26 * k; g.beginPath(); g.moveTo(x1 + Math.cos(an) * r0, y1 + Math.sin(an) * r0); g.lineTo(x1 + Math.cos(an) * r1, y1 + Math.sin(an) * r1); g.stroke(); }
        }
      }
      g.restore();
    }
    post.capTex.needsUpdate = true;
  }

  // ---------- staging helpers ----------
  const TW = V(0, Hs(0, 0), 0); const CAB = TW.clone().add(V(0, summit.cabY + 1.6, 0)); const ROOF = TW.clone().add(V(0, summit.cabY + 4.4, 0));
  const truckAt = (z, speed = 0, tv = 0, stopped = false) => { // on the road at z, heading -z
    truck.visible = true; const x = roadX(z), y = roadY(z); const dx = roadX(z - 1) - x; truck.position.set(x, y, z); truck.rotation.set(0, Math.atan2(dx, -1), 0);
    truck.userData.roll(stopped ? 0 : -z); truck.userData.body.position.y = stopped ? 0 : Math.sin(tv * 13) * 0.012; return truck;
  };
  const inTruck = (p) => { const w = truck.localToWorld(truck.userData.seat.clone()); place(p, w.x, w.y, w.z, truck.rotation.y); p.set({ sit: 1, armR: 0.8, elbowR: 0.9, crossR: 0.35, armL: 0.8, elbowL: 0.9, crossL: 0.35 });
    // seat ON the bench and both hands ON the steering-wheel rim (9 and 3 o'clock); shots that pose the arms override this
    truck.updateMatrixWorld(true); p.sitOn(truck.userData.body.localToWorld(V(-0.42, 1.29, -0.3)).y);
    const wh = truck.userData.wheel; p.reach('R', wh.localToWorld(V(-0.19, 0, 0))); p.reach('L', wh.localToWorld(V(0.19, 0, 0))); };
  const holdHead = (p, k = 1) => p.set({ armR: 2.7 * k, elbowR: 1.9 * k, crossR: 0.35 * k, armL: 2.7 * k, elbowL: 1.9 * k, crossL: 0.35 * k });
  const flamesOn = (p, tv, k) => { flames.position.copy(head(p)).add(V(0, 0.13, 0)); flames.userData.update(tv, k); };
  const smokeAt = (s, pos, tv, k, rise = 0.5) => { s.position.copy(pos); s.userData.update(tv, k, rise); };

  const S = [];
  const shot = (s, e, set, light, cast, cam, extra = {}) => S.push({ s, e, set, light, cast, cam, ...extra });

  // ===== 0 HOOK "He was struck by lightning.": storm on the summit, Roy looks up, the bolt hits his hat
  const RX = 7.5, RZ = 6.5; // hook spot on the trail below the tower
  const hook = (tv, ts = 1.0) => {
    on(roy, Hs, RX, RZ, Math.atan2(RX, RZ) + 0.25);
    const d = tv - ts;
    roy.set({ lookY: d < 0 ? 0.55 : 0.1, lookX: -0.1, pitch: d < 0 ? 0.35 : 0, worry: d < 0 ? 0.6 : 0.2, eyeOpen: d < 0 ? 1.1 : 1.3, mouth: d < 0 ? 'line' : 'o', mouthOpen: 0.5, shock: d > 0 ? Math.min(1, d * 6) * 0.8 : 0, blink: blinkAt(tv, 1) });
    if (d > -0.05) { const hb = head(roy).clone().sub(front(roy, 1, 0, 0)).setY(0).normalize(); strike(0, tv, ts, head(roy).add(hb.multiplyScalar(90)).add(V(-20, 260, 0)), head(roy).add(V(0, 0.26, 0)), 11, 0.1); bolts[0].userData.off(); /* close-up: flash + smoke only, a bolt this near the lens reads as a white slab */ smokeAt(smoke, head(roy).add(V(0, 0.32, 0)), tv, clamp01(d * 3)); }
  };
  shot(-1, 2.04, 'summit', 'storm', (tv, u) => hook(tv),
    (tv, u) => { const f = face(roy); return { pos: lv(front(roy, 1.4, -0.35, -0.45), front(roy, 1.1, -0.3, -0.4), ease(u)), look: f.clone().add(V(0, 0.25, 0)), lens: 26, focus: f, fstop: 2.8, shake: tv > 1.0 && tv < 1.5 ? 0.02 : 0 }; });
  // 1 "Seven times.": wide on the summit, bolts land on the ridges around
  shot(2.04, 3.36, 'summit', 'storm', (tv, u) => { hook(tv, -5); strike(1, tv, 2.2, V(-140, 300, -240), V(-120, Hs(-120, -200) + 2, -200), 21, 1.6, 0.35, 0.8, 0.0); strike(2, tv, 2.75, V(160, 300, -180), V(130, Hs(130, -150), -150), 22, 1.6, 0.35); },
    (tv, u) => ({ pos: V(lerp(42, 36, u), lerp(16, 14, u), lerp(70, 62, u)), look: V(0, 10, -40), lens: 24, focus: TW, fstop: 8 }));
  // 2 "And he survived every single one.": Roy grins and straightens his hat, smoke curling off it
  shot(3.36, 6.45, 'summit', 'stormDry', (tv, u) => { on(roy, Hs, RX, RZ, Math.atan2(RX, RZ) + 0.25); roy.set({ mouth: 'open', mouthOpen: 0.2, brow: 0.4, lookX: 0.05, lookY: 0.05, eyeOpen: 1.05, blink: blinkAt(tv, 2), armR: lerp(0, 2.5, bump(tv, 5.2, 0.9)), elbowR: lerp(0, 1.7, bump(tv, 5.2, 0.9)), crossR: 0.2 * bump(tv, 5.2, 0.9) }); smokeAt(smoke, head(roy).add(V(0, 0.3, 0)), tv, 1 - u * 0.7); },
    (tv, u) => { const f = face(roy); return { pos: front(roy, lerp(2.2, 1.6, ease(u)), lerp(0.7, 0.4, u), 0.0), look: f.clone().add(V(0, -0.15, 0)), lens: 32, focus: f, fstop: 2.4 }; });

  // ===== "Roy Sullivan. A park ranger in the Blue Ridge Mountains of Virginia."
  const OV = V(12.6, 0, -3.6); OV.y = Hs(OV.x, OV.z);
  shot(6.45, 8.4, 'summit', 'day', (tv, u) => { on(roy, Hs, OV.x, OV.z, yawTo(OV, V(0, 0, 0)) + 0.35); roy.set({ mouth: 'line', brow: 0.2, lookX: 0.15, lookY: 0.05, eyeOpen: 1.05, blink: blinkAt(tv, 3), armL: 0.0 }); },
    (tv, u) => { const f = face(roy); return { pos: front(roy, lerp(2.8, 2.2, ease(u)), 0.5, -0.25), look: f.clone().add(V(0, -0.3, 0)), lens: 30, focus: f, fstop: 2.2 }; });
  shot(8.4, 11.45, 'summit', 'day', (tv, u) => { on(roy, Hs, OV.x, OV.z, yawTo(OV, V(0, 0, 0)) + Math.PI); },
    (tv, u) => { const k = ease(u); return { pos: V(lerp(-150, -110, k), lerp(38, 30, k), lerp(130, 100, k)), look: lv(V(0, 6, 0), V(40, 0, -60), k), lens: 22, focus: TW, fstop: 11 }; });

  // ===== 1942: the lookout tower in a storm; "He runs." the bolt hits his leg, a hole burns in his shoe
  shot(11.45, 12.5, 'summit', 'gather', (tv, u) => { },
    (tv, u) => ({ pos: TW.clone().add(V(lerp(9, 8, u), 1.2, lerp(10, 9, u))), look: CAB.clone().add(V(0, 2, 0)), lens: 18, focus: CAB, fstop: 8 }));
  shot(12.5, 14.8, 'summit', 'storm', (tv, u) => { const d = strike(0, tv, 13.55, sky0(ROOF, 60, -80), ROOF, 31, 0.5); smokeAt(smoke, ROOF.clone().add(V(0, -0.2, 0)), tv, d > 0 ? 1 : 0, 2.5); },
    (tv, u) => ({ pos: TW.clone().add(V(lerp(30, 26, u), lerp(4, 6, u), lerp(34, 30, u))), look: CAB.clone().add(V(0, 1, 0)), lens: 30, focus: CAB, fstop: 8, shake: tv > 13.5 && tv < 14 ? 0.015 : 0 }));
  const runPath = (k) => { const a = 0.55 + k * 0.5, r = 4 + k * 16; return V(Math.cos(a) * r, 0, Math.sin(a) * r); };
  const runAt = (p, tv, k) => { const q = runPath(k), q2 = runPath(Math.min(1, k + 0.02)); on(p, Hs, q.x, q.z, yawTo(q, q2)); p.set({ walk: tv * 2.6, walkAmt: 1.35, pitch: -0.1, worry: 0.7, eyeOpen: 1.1, mouth: 'o', mouthOpen: 0.3, hunch: 0.15 }); };
  shot(14.8, 16.35, 'summit', 'storm', (tv, u) => runAt(royY, tv, lerp(0.0, 0.18, u)),
    (tv, u) => { const f = face(royY); return { pos: front(royY, 2.4, 0.3, -0.6), look: f.clone().add(V(0, -0.35, 0)), lens: 24, focus: f, fstop: 2.8 }; });
  shot(16.35, 17.95, 'summit', 'storm', (tv, u) => { const k = lerp(0.18, 0.3, Math.min(u, 0.55) / 0.55); runAt(royY, tv, k); const d = tv - 17.1; if (d > 0) royY.set({ walkAmt: Math.max(0, 1.35 - d * 4), shock: Math.min(1, d * 5), eyeOpen: 1.4, hunch: 0 }); strike(0, tv, 17.1, sky0(royY.root.position, 50, -60), footR(royY).add(V(0, 0.45, 0)), 41, 0.16); smokeAt(smoke, footR(royY), tv, clamp01(d * 3), 0.6); },
    (tv, u) => { const c = chest(royY); return { pos: rel(royY, 0.8, 5.2, 1.3), look: c.clone().add(V(0, 0.3, 0)), lens: 26, focus: c, fstop: 4, shake: tv > 17.1 && tv < 17.6 ? 0.02 : 0 }; });
  // close on the shoe: a smoking hole (no injury shown)
  const shoeSpot = () => { runAt(royY, 0, 0.3); royY.set({ walk: 0, walkAmt: 0, sit: 0.0, shock: 0.2, lookY: -0.6, pitch: -0.5, worry: 0.5, eyeOpen: 1.2 }); const f = footR(royY); hole.visible = true; hole.position.copy(f).add(V(0, 0.004, 0)); hole.rotation.set(0, royY.root.rotation.y, 0); return f; };
  shot(17.95, 19.9, 'summit', 'storm', (tv, u) => { const f = shoeSpot(); smokeAt(smoke, f.clone().add(V(0, 0.02, 0)), tv, 1, 0.7); },
    (tv, u) => { const f = footR(royY); return { pos: rel(royY, lerp(1.25, 1.0, ease(u)), -0.55, 0.55), look: f.clone().add(V(0, 0.12, 0)), lens: 34, focus: f, fstop: 2.4 }; });
  shot(19.9, 21.2, 'summit', 'storm', (tv, u) => { shoeSpot(); royY.set({ lookY: -0.2, pitch: -0.1, mouth: 'o', mouthOpen: 0.3, blink: blinkAt(tv, 4) }); smokeAt(smoke, footR(royY).add(V(0, 0.02, 0)), tv, 0.7, 0.7); },
    (tv, u) => { const f = face(royY); return { pos: front(royY, lerp(1.3, 1.9, ease(u)), -0.4, -0.15), look: f.clone().add(V(0, -0.25, 0)), lens: 30, focus: f, fstop: 2.4 }; });

  // ===== 1969: driving the truck; a bolt knocks him out and burns off his eyebrows
  const TZ69 = (tv) => 60 - (tv - 21.2) * 9;
  shot(21.2, 22.65, 'road', 'storm', (tv, u) => { truckAt(TZ69(tv), 9, tv); inTruck(roy); },
    (tv, u) => { const p = truck.position; const cz = p.z - lerp(30, 24, u); return { pos: V(roadX(cz) - 2, roadY(cz) + lerp(10, 8, u), cz), look: p.clone().add(V(0, 1, 0)), lens: 26, focus: p, fstop: 6 }; });
  const cabCam = (side, fwd, up) => truck.localToWorld(V(side, up, fwd));
  shot(22.65, 24.3, 'road', 'storm', (tv, u) => { truckAt(TZ69(tv), 9, tv); inTruck(roy); roy.set({ lookX: 0, lookY: 0.05, brow: 0.1, mouth: 'line', blink: blinkAt(tv, 5), yaw: 0 }); },
    (tv, u) => { const f = face(roy); return { pos: cabCam(-1.75, lerp(0.75, 0.6, u), 2.0), look: f, lens: 30, focus: f, fstop: 2.4 }; });
  shot(24.3, 25.45, 'road', 'storm', (tv, u) => { truckAt(TZ69(tv), 9, tv); inTruck(roy); strike(0, tv, 24.6, truck.position.clone().add(V(-60, 280, -40)), truck.position.clone().add(V(0, 2.5, 0)), 51, 0.35); },
    (tv, u) => { const p = truck.position; return { pos: V(roadX(p.z - 18) + 9, roadY(p.z - 18) + 2.2, p.z - 18), look: p.clone().add(V(0, 1.6, 0)), lens: 24, focus: p, fstop: 5, shake: tv > 24.6 && tv < 25.1 ? 0.02 : 0 }; });
  const knockedOut = (tv, wake = 0) => { truckAt(TZ69(25.4) - (tv - 25.4) * 0.6, 0, tv, true); inTruck(roy); roy.set({ noBrows: 1, hatOff: 1, eyeOpen: lerp(0.0, 1.2, wake), roll: lerp(0.3, 0, wake), pitch: lerp(0.15, 0, wake), mouth: wake > 0.5 ? 'o' : 'line', mouthOpen: 0.3, armR: lerp(0.3, 2.3, wake), elbowR: lerp(0.2, 2.0, wake), crossR: lerp(0, 0.4, wake), armL: 0.3, elbowL: 0.2, worry: wake * 0.7, lookY: wake * 0.4 }); };
  shot(25.45, 27.1, 'road', 'stormDry', (tv, u) => { knockedOut(tv, 0); smokeAt(smoke, face(roy).add(V(0, 0.1, 0.05)), tv, 0.8, 0.35); },
    (tv, u) => { const f = face(roy); return { pos: cabCam(-0.3, lerp(1.75, 1.6, u), 2.12), look: f.clone().add(V(0, 0.02, 0)), lens: 34, focus: f, fstop: 2.0 }; });
  shot(27.1, 28.3, 'road', 'stormDry', (tv, u) => { knockedOut(tv, ease(u * 1.6)); roy.set({ blink: bump(u, 0.5, 0.1) }); smokeAt(smoke, face(roy).add(V(0, 0.1, 0.05)), tv, 0.4, 0.35); },
    (tv, u) => { const f = face(roy); return { pos: cabCam(-0.5, 1.7, 2.12), look: f.clone().add(V(0, -0.05, 0)), lens: 30, focus: f, fstop: 2.2 }; });

  // ===== 1970: his front yard; the bolt hits the pole, jumps to his left shoulder
  const YP = (k) => V(lerp(-0.2, 1.6, k), 0, lerp(-2, 4.5, k));
  const yardWalk = (tv, k) => { const q = YP(k), q2 = YP(k + 0.02); on(roy, Hy, q.x, q.z, yawTo(q, q2)); roy.set({ walk: tv * 1.4, walkAmt: 0.9, blink: blinkAt(tv, 6), lookY: 0.1 }); };
  shot(28.3, 30.8, 'yard', 'stormDry', (tv, u) => yardWalk(tv, lerp(0, 0.75, u)),
    (tv, u) => { const c = chest(roy); return { pos: V(lerp(6, 5, u), 2.4, lerp(16, 14, u)), look: lv(V(0, 3, -12), c, ease(u * 1.2)), lens: 24, focus: c, fstop: 5 }; });
  const POLE = V(-5.6, 7.2, 8.25);
  shot(30.8, 32.4, 'yard', 'storm', (tv, u) => { yardWalk(30.8, 0.75); const d = tv - 30.9; roy.set({ walkAmt: 0, shock: clamp01(d * 6), eyeOpen: d > 0 ? 1.4 : 1, mouth: d > 0 ? 'o' : 'line', mouthOpen: 0.5, bodyYaw: d > 0 ? -0.2 : 0, yaw: d > 0.3 ? 0.5 : 0, lookX: d > 0.3 ? 0.6 : 0 });
      const sh = rel(roy, 0.0, 0.22, 1.45); strike(0, tv, 30.9, POLE.clone().add(V(-40, 270, -10)), POLE, 61, 0.35); strike(1, tv, 31.02, POLE, sh, 62, 0.12, 0.7); smokeAt(smoke, sh, tv, clamp01((d - 0.1) * 3), 0.45); },
    (tv, u) => { const c = chest(roy); return { pos: rel(roy, 3.6, -1.6, 1.3), look: c.clone().lerp(POLE, 0.12), lens: 22, focus: c, fstop: 4, shake: tv > 30.9 && tv < 31.4 ? 0.02 : 0 }; });
  shot(32.4, 33.95, 'yard', 'storm', (tv, u) => { yardWalk(30.8, 0.75); roy.set({ walkAmt: 0, shock: 0.5, worry: 0.8, brow: 0.3, mouth: 'o', mouthOpen: 0.2, lookX: 0.4, yaw: 0.4, blink: blinkAt(tv, 7) }); smokeAt(smoke, rel(roy, 0.0, 0.22, 1.45), tv, 0.6, 0.4); },
    (tv, u) => { const f = face(roy); return { pos: front(roy, lerp(1.6, 1.2, ease(u)), 0.5, -0.2), look: f.clone().add(V(0, -0.2, 0)), lens: 30, focus: f, fstop: 2.4 }; });

  // ===== 1972: inside the ranger station; his hair catches fire
  const cabin = road.cabin;
  shot(33.95, 35.05, 'road', 'storm', (tv, u) => { },
    (tv, u) => { const c = cabin.localToWorld(V(0, 1.6, 2.5)); return { pos: cabin.localToWorld(V(lerp(-6, -4.5, u), 1.4, 13)), look: c, lens: 26, focus: c, fstop: 5 }; });
  const atDesk = (tv) => { place(roy, 0.3, 0.0, -1.62, Math.PI); roy.set({ sit: 1, hatOff: 1, armR: 1.1, elbowR: 0.9, crossR: 0.3, armL: 0.9, elbowL: 1.3, crossL: 0.2, lookY: -0.1, blink: blinkAt(tv, 8) }); };
  shot(35.05, 36.85, 'station', 'inside', (tv, u) => { atDesk(tv); roy.set({ talk: tv, mouth: 'open', mouthOpen: 0.1 }); },
    (tv, u) => { const f = face(roy); return { pos: front(roy, lerp(1.5, 1.2, u), 0.65, 0.1), look: f.clone().add(V(0, -0.2, 0)), lens: 26, focus: f, fstop: 2.4 }; });
  shot(36.85, 38.3, 'station', 'inside', (tv, u) => { const d = tv - 36.95; atDesk(tv); flashK = Math.max(flashK, env(d) * 0.8); station.lightWin.material.opacity = env(d);
      roy.set({ sit: Math.max(0, 1 - clamp01((d - 0.1) * 4)), shock: clamp01(d * 5), eyeOpen: 1.4, mouth: 'o', mouthOpen: 0.7, lookY: 0.3, worry: 0.7, armR: d > 0.2 ? 0.4 : 1.1, armL: d > 0.2 ? 0.4 : 0.9 }); roy.root.position.z = -1.62 + clamp01((d - 0.1) * 4) * 0.25; flamesOn(roy, tv, clamp01((d - 0.05) * 4)); },
    (tv, u) => { const f = face(roy); return { pos: front(roy, lerp(1.3, 1.15, u), -0.55, 0.15), look: f.clone().add(V(0, 0.05, 0)), lens: 28, focus: f, fstop: 2.4, shake: tv > 36.95 && tv < 37.5 ? 0.02 : 0 }; });
  shot(38.3, 39.95, 'station', 'inside', (tv, u) => { atDesk(tv); place(roy, 0.3, 0, -1.37, Math.PI); roy.set({ sit: 0, worry: 0.6, eyeOpen: 1.2, mouth: 'o', mouthOpen: 0.4, blink: blinkAt(tv, 9) }); holdHead(roy, 1); flamesOn(roy, tv, Math.max(0, 0.7 - u * 1.2)); smokeAt(smoke, head(roy).add(V(0, 0.15, 0)), tv, 1, 0.5); },
    (tv, u) => { const f = face(roy); return { pos: front(roy, lerp(1.1, 1.4, u), 0.5, 0.05), look: f.clone().add(V(0, -0.1, 0)), lens: 30, focus: f, fstop: 2.4 }; });

  // ===== 1973: a storm cloud; he drives away fast; the cloud follows; he steps out; hair on fire again
  const TZ73 = (tv) => 120 - (tv - 39.95) * 7.5 - Math.max(0, tv - 43.1) * 8;
  const chaseAt = (tv) => { chase.visible = true; const tz = truck.position.z; chase.position.set(roadX(tz - 30) + 18, 58, tz - 20 + Math.sin(tv * 0.6) * 3); };
  shot(39.95, 41.3, 'road', 'gather', (tv, u) => { truckAt(TZ73(tv), 7, tv); inTruck(roy); chaseAt(tv); },
    (tv, u) => { const p = truck.position; const cz = p.z - 30; return { pos: V(roadX(cz) + 1.5, roadY(cz) + 6, cz), look: lv(p.clone().add(V(0, 2, 0)), chase.position, 0.1), lens: 22, focus: p, fstop: 6 }; });
  shot(41.3, 43.1, 'road', 'gather', (tv, u) => { truckAt(TZ73(tv), 7, tv); inTruck(roy); chaseAt(tv); roy.set({ lookX: 0.2, lookY: 0.55, pitch: 0.25, yaw: -0.2, worry: 0.8, brow: 0.2, eyeOpen: 1.2, blink: blinkAt(tv, 10) }); },
    (tv, u) => { const f = face(roy); return { pos: cabCam(-2.3, 0.75, 2.1), look: f.clone().add(V(0, 0.05, 0.25)), lens: 30, focus: f, fstop: 2.4 }; });
  shot(43.1, 44.6, 'road', 'gather', (tv, u) => { truckAt(TZ73(tv), 15, tv); inTruck(roy); chaseAt(tv); roy.set({ worry: 0.8, eyeOpen: 1.2 }); },
    (tv, u) => { const p = truck.position; const cz = TZ73(43.1) - 26; return { pos: V(roadX(cz) + 3.8, roadY(cz) + 0.7, cz), look: p.clone().add(V(0, 1.2, 0)), lens: 30, focus: p, fstop: 4, zoomBlur: 0.25 }; });
  shot(44.6, 47.5, 'road', 'gather', (tv, u) => { truckAt(TZ73(tv), 15, tv); inTruck(roy); chaseAt(tv); chase.position.y = 52 + Math.sin(tv * 0.8) * 2; },
    (tv, u) => { const p = truck.position; return { pos: p.clone().add(V(lerp(30, 26, u), 22, lerp(30, 20, u))), look: lv(p.clone().add(V(0, 6, 0)), chase.position, 0.62), lens: 20, focus: p, fstop: 8 }; });
  const TZS = TZ73(47.5);
  const stepOut = (tv, k) => { truckAt(TZS, 0, tv, true); chaseAt(47.5); chase.position.set(truck.position.x + 10, 40, truck.position.z - 8); const door = truck.localToWorld(V(-1.9 - k * 0.6, 0, 0.1)); on(roy, Hr, door.x, door.z, truck.rotation.y - Math.PI / 2 + 0.4); roy.set({ walk: tv * 1.3, walkAmt: 0.5 * (1 - k), lookY: 0.5, pitch: 0.25, worry: 0.7, blink: blinkAt(tv, 11) }); };
  shot(47.5, 48.95, 'road', 'stormDry', (tv, u) => stepOut(tv, ease(u)),
    (tv, u) => { const f = face(roy); return { pos: front(roy, 2.2, -0.8, -0.9), look: f.clone().add(V(0, 0.4, 0)), lens: 22, focus: f, fstop: 3.2 }; });
  shot(48.95, 50.85, 'road', 'storm', (tv, u) => { stepOut(tv, 1); const d = tv - 49.0; roy.set({ hatOff: d > 0 ? 1 : 0, shock: clamp01(d * 6), eyeOpen: 1.4, mouth: 'o', mouthOpen: 0.7, lookY: 0.2, pitch: 0.1 }); strike(0, tv, 49.0, chase.position.clone().add(V(0, -10, 0)), head(roy).add(V(0, 0.2, 0)), 71, 0.14); flamesOn(roy, tv, clamp01((d - 0.05) * 4));
      hatFly.visible = d > 0; const hd = head(roy); hatFly.position.copy(hd).add(V(Math.max(0, d) * 0.9, 0.2 + Math.max(0, d) * 2.6 - d * d * 2.2, Math.max(0, d) * 0.4)); hatFly.rotation.set(d * 3, d * 5, d * 2); },
    (tv, u) => { const f = face(roy); return { pos: front(roy, lerp(2.4, 2.0, ease(u)), 0.6, -0.3), look: f.clone().add(V(0, 0.2, 0)), lens: 24, focus: f, fstop: 2.8, shake: tv > 49.0 && tv < 49.5 ? 0.02 : 0 }; });
  shot(50.85, 52.65, 'road', 'storm', (tv, u) => { stepOut(tv, 1); roy.set({ hatOff: 1, worry: 0.7, mouth: 'o', mouthOpen: 0.3, eyeOpen: 1.1, blink: blinkAt(tv, 12) }); holdHead(roy, 1); flamesOn(roy, tv, Math.max(0, 0.5 - u)); smokeAt(smoke, head(roy).add(V(0, 0.15, 0)), tv, 1, 0.5); },
    (tv, u) => { const f = face(roy); return { pos: front(roy, lerp(1.4, 1.8, u), -0.5, -0.1), look: f, lens: 30, focus: f, fstop: 2.4 }; });

  // ===== 1976: a trail at a campground; his ankle
  const CP = (k) => { const i = lerp(4, 16, k), z = 30 - i * 2, x = 3 * Math.sin(i * 0.2); return V(x, 0, z); };
  const campWalk = (tv, k, amt = 0.9) => { const q = CP(k), q2 = CP(k + 0.02); on(roy, Hc, q.x, q.z, yawTo(q, q2)); roy.set({ walk: tv * 1.4, walkAmt: amt, blink: blinkAt(tv, 13), lookY: 0.05 }); camp.campers.forEach((e, i) => e.userData.walk(tv * 2 + i, 0)); };
  shot(52.65, 53.85, 'camp', 'stormDry', (tv, u) => campWalk(tv, lerp(0, 0.1, u)),
    (tv, u) => ({ pos: V(lerp(-22, -18, u), lerp(14, 11, u), lerp(28, 22, u)), look: V(0, 1, -2), lens: 22, focus: V(0, 1, 4), fstop: 6 }));
  shot(53.85, 55.5, 'camp', 'storm', (tv, u) => campWalk(tv, lerp(0.1, 0.3, u)),
    (tv, u) => { const c = chest(roy); return { pos: front(roy, 3.4, 1.2, -0.4), look: c, lens: 26, focus: c, fstop: 3.2 }; });
  shot(55.5, 56.7, 'camp', 'storm', (tv, u) => { campWalk(55.5, 0.3, 0); const d = tv - 55.6; roy.set({ shock: clamp01(d * 6), eyeOpen: 1.4, mouth: 'o', mouthOpen: 0.6, knee: d > 0.15 ? 0.9 : null, worry: 0.7 }); if (d > 0.15) roy.root.position.y += Math.abs(Math.sin(d * 9)) * 0.12;
      const an = rel(roy, 0.05, 0.09, 0.12); strike(0, tv, 55.6, sky0(roy.root.position, -50, -70), an, 81, 0.15); smokeAt(smoke, an, tv, clamp01(d * 3), 0.5); },
    (tv, u) => { const c = chest(roy); return { pos: rel(roy, 2.6, -2.2, 0.9), look: c.clone().add(V(0, -0.4, 0)), lens: 24, focus: c, fstop: 3.2, shake: tv > 55.6 && tv < 56.1 ? 0.02 : 0 }; });
  shot(56.7, 58.25, 'camp', 'storm', (tv, u) => { campWalk(tv, lerp(0.3, 0.36, u), 0.5); roy.set({ knee: 0.4, worry: 0.6, brow: 0.2, mouth: 'line', hunch: 0.15 }); smokeAt(smoke, rel(roy, 0.05, 0.09, 0.12), tv, 0.6, 0.4); },
    (tv, u) => { const f = face(roy); return { pos: front(roy, lerp(1.8, 2.4, u), 0.4, -0.3), look: f.clone().add(V(0, -0.3, 0)), lens: 28, focus: f, fstop: 2.6 }; });

  // ===== 1977: fishing at a mountain lake; burns on chest and stomach
  const LK = V(0.2, 0, 2.4);
  const fisher = (tv, cast = 0) => { on(royF, Hl, LK.x, LK.z, Math.PI - 0.15); royF.set({ armR: 1.0 + cast, elbowR: 0.4, crossR: 0.25, armL: 0.8, elbowL: 0.7, crossL: 0.4, lookY: 0.05, blink: blinkAt(tv, 14) });
    const h = royF.point('handR'); rod.visible = true; rod.position.copy(h); rod.rotation.set(0.95 - cast * 0.7, royF.root.rotation.y, 0, 'YXZ');
    const tip = V(0, 2.4, 0).applyEuler(rod.rotation).add(h); fishLine.visible = true; const fy = royF.root.rotation.y; lineGeo.setFromPoints([tip, V(tip.x + Math.sin(fy) * 2.5, -0.12, tip.z + Math.cos(fy) * 2.5)]); lake.fishers.forEach((e, i) => e.userData.walk(tv + i, 0)); };
  shot(58.25, 59.7, 'lake', 'lake', (tv, u) => fisher(tv),
    (tv, u) => ({ pos: V(lerp(-7, -5, u), lerp(9, 8, u), lerp(18, 15, u)), look: V(0, 0, -22), lens: 22, focus: V(0, 1, 1), fstop: 6 }));
  shot(59.7, 61.25, 'lake', 'lake', (tv, u) => fisher(tv, Math.sin(clamp01(u * 1.4) * Math.PI) * 0.6),
    (tv, u) => { const f = face(royF); const c = chest(royF); return { pos: rel(royF, 1.0, -3.3, 1.4), look: c.clone().add(V(0, 0.3, 0)).add(V(Math.sin(royF.root.rotation.y), 0, Math.cos(royF.root.rotation.y)).multiplyScalar(0.35)), lens: 26, focus: c, fstop: 2.8 }; });
  shot(61.25, 62.85, 'lake', 'storm', (tv, u) => { const d = tv - 61.35; fisher(tv); royF.set({ sit: clamp01((d - 0.2) * 3), shock: clamp01(d * 6), eyeOpen: 1.4, mouth: 'o', mouthOpen: 0.7, worry: 0.6 }); { const sk = clamp01((d - 0.2) * 3); royF.set({ knee: lerp(1.2, 0.35, sk) }); const y0 = royF.point('seat').y; royF.sitOn(lerp(y0, Hl(royF.root.position.x, royF.root.position.z) + 0.03, sk)); } // knocked down: bottom ON the bank, legs forward
      const c = chest(royF); strike(0, tv, 61.35, sky0(c, -30, -90), c, 91, 0.15); smokeAt(smoke, c.clone().add(V(0, 0, 0.1)), tv, clamp01(d * 3), 0.55); smokeAt(smoke2, c.clone().add(V(0, -0.25, 0.12)), tv + 1, clamp01(d * 3), 0.45); },
    (tv, u) => { const c = chest(royF); return { pos: rel(royF, 3.0, 2.0, 1.6), look: c, lens: 24, focus: c, fstop: 3.2, shake: tv > 61.35 && tv < 61.85 ? 0.02 : 0 }; });
  shot(62.85, 64.1, 'lake', 'storm', (tv, u) => { fisher(tv); rod.visible = false; fishLine.visible = false; royF.set({ sit: 1, armR: 0.3, elbowR: 0.6, armL: 0.3, elbowL: 0.6, worry: 0.5, eyeOpen: 1.1, mouth: 'o', mouthOpen: 0.2, blink: blinkAt(tv, 15) }); royF.set({ knee: 0.35 }); royF.sitOn(Hl(royF.root.position.x, royF.root.position.z) + 0.03); const c = chest(royF); smokeAt(smoke, c.clone().add(V(0, 0, 0.1)), tv, 0.6, 0.5); },
    (tv, u) => { const f = face(royF); return { pos: front(royF, lerp(1.4, 1.9, u), 0.5, 0.45), look: f.clone().add(V(0, -0.3, 0)), lens: 30, focus: f, fstop: 2.4 }; });

  // ===== "Seven strikes. Seven times he walked away."
  shot(64.1, 65.75, 'summit', 'stormDry', (tv, u) => { on(roy, Hs, OV.x, OV.z, yawTo(OV, V(0, 0, 0)) + Math.PI); roy.set({ lookY: 0.3 });
      const a0 = Math.atan2(OV.z, OV.x); for (let i = 0; i < 7; i++) { const a = a0 + (i - 3) * 0.13, r = 230 + (i % 3) * 80; const e = V(Math.cos(a) * r, -10, Math.sin(a) * r); e.y = Hs(e.x, e.z) - 2; strike(i, tv, 64.15 + i * 0.2, e.clone().add(V(20, 320, -30)), e, 100 + i, 1.4, 0.12, 0.3, 0.6); } },
    (tv, u) => { const c = chest(roy); return { pos: rel(roy, -5, 0.7, 2.4), look: rel(roy, 40, -1, 6), lens: 20, focus: 60, fstop: 8 }; });
  const WK = (k) => { const a = -0.2 + k * 0.15, r = 9 + k * 7; return V(Math.cos(a) * r, 0, Math.sin(a) * r); };
  shot(65.75, 68.3, 'summit', 'golden', (tv, u) => { const q = WK(u * 0.8), q2 = WK(u * 0.8 + 0.02); on(roy, Hs, q.x, q.z, yawTo(q, q2)); roy.set({ walk: tv * 1.3, walkAmt: 0.9 }); },
    (tv, u) => { const c = chest(roy); return { pos: rel(roy, -4.6, 0.8, 0.6), look: c.clone().add(V(0, 0.4, 0)), lens: 26, focus: c, fstop: 3.2 }; });

  // ===== the record: a museum hall, the certificate, two burned hats in glass cases
  const CERT = V(0, 2.4, -5.98);
  shot(68.3, 70.4, 'museum', 'museum', (tv, u) => museum.visitors.forEach((e, i) => e.userData.walk(tv * 1.6 + i, i === 4 ? 0.6 : 0)),
    (tv, u) => ({ pos: V(lerp(2.2, 1.2, ease(u)), 1.8, lerp(6.5, 4.5, ease(u))), look: V(0, 2.0, -6), lens: 24, focus: CERT, fstop: 4 }));
  shot(70.4, 72.65, 'museum', 'museum', (tv, u) => { },
    (tv, u) => ({ pos: V(lerp(-0.5, 0.3, u), 2.4, lerp(-2.6, -3.0, u)), look: CERT.clone().add(V(0, -0.05, 0)), lens: 30, focus: CERT, fstop: 4 }));
  const hatP = (i) => museum.cases[i].localToWorld(V(0, 1.3, 0));
  shot(72.65, 74.6, 'museum', 'museum', (tv, u) => { museum.hats[0].rotation.y = 0.6 + tv * 0.1; },
    (tv, u) => { const h = hatP(0); return { pos: h.clone().add(V(lerp(-0.35, 0.35, u), 0.75, 1.05)), look: h.clone().add(V(0, -0.05, 0)), lens: 34, focus: h, fstop: 2.8 }; });
  shot(74.6, 76.5, 'museum', 'museum', (tv, u) => { museum.hats[1].rotation.y = -0.5 + tv * 0.1; museum.visitors.forEach((e, i) => e.userData.walk(tv * 1.6 + i, 0)); },
    (tv, u) => { const a = hatP(0), b = hatP(1), m = a.clone().lerp(b, 0.5); return { pos: m.clone().add(V(lerp(1.4, 0.8, u), 0.6, 2.8)), look: m.clone().add(V(0, -0.15, 0)), lens: 28, focus: b, fstop: 3.2 }; });

  // ===== "So... the unluckiest man alive? Or the luckiest? Tell me below."
  shot(76.5, 79.9, 'summit', 'storm', (tv, u) => { on(roy, Hs, RX, RZ, Math.atan2(RX, RZ) + 0.25); roy.set({ lookY: 0.6, pitch: 0.4, worry: 0.8, brow: 0.1, mouth: 'o', mouthOpen: 0.2, eyeOpen: 1.1, blink: blinkAt(tv, 16) }); },
    (tv, u) => { const f = face(roy); return { pos: front(roy, lerp(2.6, 1.7, ease(u)), -0.6, -0.6), look: f.clone().add(V(0, 0.3, 0)), lens: 26, focus: f, fstop: 2.6 }; });
  shot(79.9, 81.7, 'summit', 'golden', (tv, u) => { on(roy, Hs, RX, RZ, Math.atan2(RX, RZ) + 0.25); const k = bump(u, 0.55, 0.45); roy.set({ mouth: 'open', mouthOpen: 0.35, brow: 0.5, eyeOpen: 1.05, lookY: 0.05, blink: blinkAt(tv, 17), armR: 2.5 * k, elbowR: 1.7 * k, crossR: 0.25 * k }); },
    (tv, u) => { const f = face(roy); return { pos: front(roy, lerp(1.8, 1.5, ease(u)), 0.5, -0.1), look: f.clone().add(V(0, -0.1, 0)), lens: 30, focus: f, fstop: 2.4 }; });
  shot(81.7, 83.3, 'summit', 'golden', (tv, u) => { on(roy, Hs, RX, RZ, Math.atan2(RX, RZ) + 0.25); const k = ease(u * 3); roy.set({ mouth: 'open', mouthOpen: 0.3, brow: 0.4, eyeOpen: 1.1, blink: blinkAt(tv, 18), armR: 1.45 * k, elbowR: 0.1, crossR: 0.15 * k, talk: tv }); },
    (tv, u) => { const f = face(roy); return { pos: front(roy, 2.0, 0.2, -0.25), look: f.clone().add(V(0, -0.25, 0)), lens: 28, focus: f, fstop: 2.6 }; });
  // "Because this is the true story of...": back to the stormy summit, push in (loops to frame 0)
  shot(83.3, 120, 'summit', 'storm', (tv, u) => hook(tv, 999),
    (tv, u) => { const f = face(roy); const k = ease(clamp01((tv - 83.3) / 2.2)); return { pos: lv(front(roy, 2.6, -0.6, -0.6), front(roy, 1.4, -0.35, -0.45), k), look: f.clone().add(V(0, 0.25, 0)), lens: lerp(24, 26, k), focus: f, fstop: 2.8 }; });

  // ---- RE-HOOK inserts (virtual times 300+, mapped from the new timeline by n2o) ----
  const IA = EDL.find((e) => e.shot === 'A'), IB = EDL.find((e) => e.shot === 'B'), ID = EDL.find((e) => e.shot === 'D');
  // A "Most people are never hit even once. For him, it goes on for thirty-five years.": Roy small on the summit, bolts on
  //   the far ridges, the camera pulls back and up (zoom out)
  shot(IA.vs, IA.vs + IA.d, 'summit', 'storm', (tv, u) => { on(roy, Hs, OV.x, OV.z, yawTo(OV, V(0, 0, 0)) + 0.35); roy.set({ lookY: 0.45, pitch: 0.25, worry: 0.5, eyeOpen: 1.1, blink: blinkAt(tv, 4) });
      const t0 = IA.vs; strike(1, tv, t0 + 1.0, V(-140, 300, -240), V(-120, Hs(-120, -200) + 2, -200), 21, 1.6, 0.35, 0.8, 0.0); strike(2, tv, t0 + 3.2, V(160, 300, -180), V(130, Hs(130, -150), -150), 22, 1.6, 0.35); },
    (tv, u) => { const f = face(roy); const k = ease(u); return { pos: f.clone().add(V(lerp(6, 16, k), lerp(2, 7, k), lerp(9, 22, k))), look: lv(f, V(0, 10, -60), k * 0.5), lens: 24, focus: f, fstop: 5 }; });
  // B "But the strangest strike is still coming.": the empty mountain road, the dark storm cloud gathers over the truck
  shot(IB.vs, IB.vs + IB.d, 'road', 'gather', (tv, u) => { truckAt(TZ73(39.95), 0, tv); inTruck(roy); chaseAt(tv); },
    (tv, u) => { const p = truck.position; const cz = p.z + lerp(13, 17, ease(u)); return { pos: V(roadX(cz) - 2.5, roadY(cz) + lerp(2.5, 4.5, ease(u)), cz), look: lv(p.clone().add(V(0, 1.5, 0)), chase.position, lerp(0.2, 0.4, ease(u))), lens: 24, focus: p, fstop: 5 }; });
  // D "Six strikes. Surely that's enough. It isn't.": a calm mountain lake, Roy fishing, the camera drifts back from him
  shot(ID.vs, ID.vs + ID.d, 'lake', 'lake', (tv, u) => fisher(tv),
    (tv, u) => ({ pos: V(lerp(-4, -5.5, u), lerp(5, 6.2, u), lerp(10, 13.5, ease(u))), look: V(0.2, 1.2, 0), lens: 26, focus: V(0.2, 1, 2.4), fstop: 4 }));

  // Zelva camera grammar, one preset per shot in shot order (brain/zelva-camera-v2.md).
  // Cab shots keep dolly 0 (the camera would go through the windscreen); far wides keep dolly / crane 0.
  const CAM = [
    { zm: { preset: 'groundLookUp', crane: 0 } },                  // 0 hook: the bolt hits his hat
    { zm: { preset: 'pullReveal', dolly: 0, crane: 0, push: -0.12 } }, // 1 "Seven times", bolts on the ridges
    { zm: { preset: 'drift', roll: 0.4 } },                        // 2 survived, grins, straightens his hat
    { zm: { preset: 'drift' } },                                   // 3 "Roy Sullivan"
    { zm: { preset: 'craneUp', dolly: 0, crane: 0, push: -0.12 } }, // 4 Blue Ridge Mountains, wide (far subject)
    { zm: { preset: 'groundLookUp', crane: 0 } },                  // 5 1942, the lookout tower in the storm
    { zm: { preset: 'crashFace', dolly: 0 } },                     // 6 the bolt hits the tower
    { zm: { preset: 'drift', roll: 1.2 } },                        // 7 "He runs"
    { zm: { preset: 'topDownSpin', roll: 6 } },                    // 8 the bolt hits his leg, from above
    { zm: { preset: 'drift', roll: 0.3 } },                        // 9 the smoking hole in the shoe
    { zm: { preset: 'pullReveal', dolly: -0.1, crane: 0 } },       // 10 he looks down at the shoe
    { zm: { preset: 'whipTo' } },                                  // 11 1969, the truck on the road (time jump)
    { zm: { preset: 'drift' } },                                   // 12 in the cab
    { zm: { preset: 'crashFace', dolly: 0 } },                     // 13 the bolt hits the truck
    { zm: { preset: 'pushFace', dolly: 0 } },                      // 14 knocked out, eyebrows smoking (cab: no dolly)
    { zm: { preset: 'pullReveal', dolly: 0, crane: 0, push: -0.1 } }, // 15 he comes round
    { zm: { preset: 'whipTo' } },                                  // 16 1970, the front yard (time jump)
    { zm: { preset: 'rushAtLens', push: 0.3, dolly: 0 } },         // 17 the bolt jumps from the pole to his shoulder
    { zm: { preset: 'pullReveal', dolly: -0.1, crane: 0.03 } },    // 18 after the hit
    { zm: { preset: 'craneDown', crane: -0.1 } },                  // 19 1972, the ranger station
    { zm: { preset: 'drift' } },                                   // 20 at the desk
    { zm: { preset: 'crashFace', dolly: 0 } },                     // 21 his hair catches fire
    { zm: { preset: 'pullReveal', dolly: -0.08, crane: 0 } },      // 22 up from the desk
    { zm: { preset: 'craneUp', dolly: 0, crane: 0.08 } },          // 23 1973, the storm cloud over the truck
    { zm: { preset: 'drift', roll: 0.6 } },                        // 24 in the cab, looking up (cab: no dolly)
    { zm: { preset: 'rushAtLens', push: 0.25, dolly: 0 } },        // 25 drives away fast
    { zm: { preset: 'pullReveal', dolly: 0, crane: 0, push: -0.12 } }, // 26 the cloud follows
    { zm: { preset: 'groundLookUp', crane: 0 } },                  // 27 he steps out
    { zm: { preset: 'crashFace', dolly: 0 } },                     // 28 hair on fire again
    { zm: { preset: 'drift' } },                                   // 29 after the hit
    { zm: { preset: 'slideFaces', slide: 0.1, aim: 1 } },          // 30 1976, the campground
    { zm: { preset: 'drift', pan: 0.03 } },                        // 31 along the trail
    { zm: { preset: 'crashFace', dolly: 0 } },                     // 32 his ankle
    { zm: { preset: 'pullReveal', dolly: -0.1, crane: 0.03 } },    // 33 limps on
    { zm: { preset: 'craneDown', crane: -0.06 } },                 // 34 1977, the mountain lake
    { zm: { preset: 'drift' } },                                   // 35 fishing
    { zm: { preset: 'rushAtLens', push: 0.3, dolly: 0 } },         // 36 the bolt hits his chest
    { zm: { preset: 'pullReveal', dolly: -0.08 } },                // 37 sitting, burned shirt
    { zm: { preset: 'craneUp', dolly: 0, crane: 0, push: -0.12 } }, // 38 "Seven strikes"
    { zm: { preset: 'orbitHero', orbit: 16, crane: 0 } },          // 39 "walked away", golden light
    { zm: { preset: 'pullReveal', dolly: -0.08, crane: 0.03 } },   // 40 the museum hall
    { zm: { preset: 'drift', roll: 0.4 } },                        // 41 the certificate
    { zm: { preset: 'slideFaces', slide: 0.15, aim: 1 } },         // 42 hat in the glass case
    { zm: { preset: 'pullReveal', dolly: -0.1 } },                 // 43 two burned hats
    { zm: { preset: 'groundLookUp', crane: 0 } },                  // 44 "the unluckiest man alive?"
    { zm: { preset: 'pushFace', dolly: 0.05 } },                   // 45 "Or the luckiest?"
    { zm: { preset: 'drift' } },                                   // 46 "Tell me below"
    { zm: { preset: 'pushFace', dolly: 0, push: 0.12 } },          // 47 loop: push in on the summit
    { zm: { preset: 'drift' } },                                   // A 35 years (camera already pulls back)
    { zm: { preset: 'drift' } },                                   // B the strangest strike
    { zm: { preset: 'drift' } },                                   // D it isn't
  ];
  if (CAM.length !== S.length) console.warn(`ep4 CAM table ${CAM.length} != shots ${S.length}`);
  S.forEach((sh, i) => Object.assign(sh, CAM[i] || {}));

  const CUTS = S.slice(1).filter((s) => s.s < 200).map((s) => o2n(s.s + O, 'start')).concat(EDL.filter((e) => e.type === 'ins').map((e) => o2n(e.at, 'end')));
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }

  let curLight = null;
  function applyLight(name) {
    const Lt = LIGHTS[name]; curLight = Lt;
    LIGHT_U.uKey.value.set(...Lt.key).normalize();
    LIGHT_U.uKeyColor.value.setRGB(...Lt.keyC); LIGHT_U.uShadeColor.value.setRGB(...Lt.shade); LIGHT_U.uRimColor.value.setRGB(...Lt.rim); LIGHT_U.uShadeColor.value.lerp(new THREE.Color(1, 0.98, 0.95), 0.14); LIGHT_U.uKeyColor.value.multiplyScalar(1.04);
    SCENE_U.uFogColor.value.set(Lt.fog); SCENE_U.uFogDensity.value = Lt.dens; SCENE_U.uGlobalTint.value.setRGB(...Lt.tint);
    sky.visible = !!Lt.sky; ridges.visible = !!Lt.sky;
    if (Lt.sky) { const u = sky.userData.u; u.uLow.value.set(Lt.sky[0]); u.uMid.value.set(Lt.sky[1]); u.uTop.value.set(Lt.sky[2]); u.uSun.value.set(...(Lt.sun || [0.3, 0.25, -1])).normalize(); u.uSunAmt.value = Lt.sun && Lt.sun[1] > 0 ? 1 : 0; }
    storm.visible = !!Lt.storm; fairClouds.visible = !!Lt.sky && !Lt.storm;
    renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
  }

  function renderAt(tNew) {
    const t = n2o(tNew);
    const tv = t - O;
    const si = Math.max(0, S.findIndex((s) => tv >= s.s && tv < s.e));
    const sh = S[si];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    for (const k in SETS) SETS[k].visible = k === sh.set;
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.set({ ...DEF }); });
    bolts.forEach((b) => b.userData.off()); flashK = 0;
    flames.visible = false; smoke.visible = false; smoke2.visible = false; truck.visible = false; chase.visible = false; hatFly.visible = false; rod.visible = false; fishLine.visible = false; hole.visible = false;
    station.lightWin.material.opacity = 0;
    applyLight(sh.light);
    sh.cast(tv, u);
    lake.water.userData.u.uTime.value = t;

    // camera + Zelva layer (push-in, diagonal pan/tilt, slow roll, handheld)
    const c = sh.cam(tv, u);
    camera.position.copy(c.pos);
    camera.lookAt(c.look);
    const shk = 0.0015 + (c.shake || 0);
    camera.rotateX(noise(t, 0.7, 1) * shk); camera.rotateY(noise(t, 0.55, 2) * shk); camera.rotateZ((c.roll || 0) + noise(t, 0.4, 3) * shk * 0.6);
    const zk = zelvaMove(camera, sh, u, t, si, c.lens, c);
    const lens = c.lens * zk;
    camera.fov = (2 * Math.atan(18 / lens) * 180) / Math.PI; camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    const rainAmt = curLight.rain && sh.set !== 'station' && sh.set !== 'museum' ? curLight.rain : 0;
    rain.userData.update(t, camera.position, rainAmt);
    if (sh.set === 'station') { rain.visible = false; }

    const right = V(1, 0, 0).applyQuaternion(camera.quaternion), back = V(0, 0, 1).applyQuaternion(camera.quaternion);
    LIGHT_U.uFlashDir.value.copy(right.multiplyScalar(-1).add(back.multiplyScalar(0.35))).normalize();
    const flash = Math.min(0.6, flashK * 0.62);

    const dist = (f) => (typeof f === 'number' ? f : tmp.copy(f).sub(camera.position).length());
    const fd = dist(c.focus);
    const du = post.dof.uniforms;
    du.uFocus.value = fd; du.uF.value = lens / 1000; du.uA.value = lens / 1000 / (c.fstop || 2.8); du.uSeed.value = (t * 37.1) % 100;

    const dir = new THREE.Vector2();
    CUTS.forEach((ct, i) => { const k = Math.exp(-(((tNew - ct) / 0.05) ** 2)); dir.x += k * (i % 2 ? 0.05 : -0.05); });
    const f = post.fin.uniforms;
    f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
    f.uFlashWhite.value = 0; f.uFade.value = 0; f.uFlash.value = flash; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = flash * 0.55;
    drawText(tNew);
    post.render(scene, camera);
  }
  return { renderAt, DURATION: NEW_DUR, W, H, shots: S.map((s) => { if (s.s >= 200) { const e = EDL.find((x) => x.vs === s.s); const a = o2n(e.at, 'end'); return [a, WARP(o2n0(e.at, 'end') + e.d)]; } return [o2n(s.s + O, 'start'), o2n(s.e + O, 'end')]; }), dbg: { camera, scene, roy, royY, royF, truck, summit, road, yard, station, camp, lake, museum } };
}
