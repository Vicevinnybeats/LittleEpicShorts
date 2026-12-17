// Day 8 RE-HOOK REMAKE (ep8r, scorecard): ep8.js + edit list (cut the setup line, true re-hooks with their own
// shots) + look v2. Old shot times stay; renderAt maps the new timeline onto them (ep8r_edl.js).
// Day 8 (~82 s): "A girl let a balloon fly away... and it landed with another girl. With the same name."
// Laura Buxton, nearly 10, Staffordshire, 2001: a red balloon with a card ("Please return to Laura Buxton"), the
// wind carries it 140 miles south into a hedge on a farm in Wiltshire; the farmer nearly bins it, reads the card and
// takes it to the girl next door, also Laura Buxton (10). Same pets: black Labrador, grey rabbit, guinea pig. They
// became good friends. No real address (scribble), no logos, no flags. Rigs: person.js. Sets: sets_ep8.js.
// Camera: Zelva layer (zcam.js). Shot times are VOICE times (scene time = voice + O).
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G } from './toon.js';
import { makeSky2 } from './sets_ep2.js';
import { zelvaMove } from './zcam.js';
import { makeGarden, makeWilts, makeCountry, makeMapTable, makeBalloon, makePopped, makeCard, makeDog, makeRabbit, makeGuineaPig, makeHatch, GARDEN, WILTS, MAPPT } from './sets_ep8.js';

const W = 1080, H = 1920;
const O = 0.3;
import { EDL, n2o, o2n, NEW_DUR } from './ep8r_edl.js';
const DURATION = 82.1; // old timeline
export { NEW_DUR as DURATION };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);

const DAYSKY = ['#f4e4c0', '#9ccbe8', '#4a86c8'];
const LIGHTS = {
  day: { key: [0.5, 0.8, 0.45], keyC: [1, 0.95, 0.84], shade: [0.52, 0.55, 0.68], rim: [1, 0.95, 0.85], fog: '#cfe0ec', dens: 0.0022, tint: [1, 1, 1], sky: DAYSKY, sun: [0.45, 0.5, 0.6] },
  air: { key: [0.5, 0.8, 0.35], keyC: [1, 0.96, 0.88], shade: [0.5, 0.55, 0.7], rim: [1, 0.92, 0.8], fog: '#b8d4ea', dens: 0.0007, tint: [1, 1, 1], sky: ['#c8e0f0', '#6aa4d8', '#2a5aa0'], sun: [0.4, 0.4, 0.6] },
  wilts: { key: [0.55, 0.75, 0.5], keyC: [1, 0.95, 0.86], shade: [0.52, 0.56, 0.68], rim: [1, 0.95, 0.86], fog: '#d4e4ec', dens: 0.0018, tint: [1, 1, 1], sky: ['#f2e8cc', '#a8d4ec', '#5a92cc'], sun: [-0.5, 0.45, 0.6] },
  map: { key: [0.4, 0.85, 0.5], keyC: [1, 0.9, 0.76], shade: [0.5, 0.46, 0.5], rim: [1, 0.88, 0.7], fog: '#3a3028', dens: 0.02, tint: [1, 1, 1], clear: '#3a3028' },
  gold: { key: [-0.6, 0.5, -0.5], keyC: [1, 0.84, 0.64], shade: [0.58, 0.52, 0.64], rim: [1, 0.78, 0.5], fog: '#f0c890', dens: 0.002, tint: [1, 0.97, 0.92], sky: ['#f8c890', '#e8a878', '#6a7ab8'], sun: [-0.7, 0.18, 0.5] },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 9000);
  await document.fonts.load('900 100px Poppins'); await document.fonts.load('italic 600 100px Poppins'); await document.fonts.load('800 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(2.6); scene.add(sky);

  // ---------- sets ----------
  const garden = makeGarden(), wilts = makeWilts(), country = makeCountry(), mapT = makeMapTable();
  [garden, wilts, country, mapT].forEach((g) => scene.add(g));
  const SETS = { garden: [garden], wilts: [wilts], country: [country], map: [mapT] };
  const ALL = [garden, wilts, country, mapT];
  const GU = garden.userData, WU = wilts.userData, MU = mapT.userData;
  // props that move between sets
  const bl = makeBalloon(); scene.add(bl);
  const pop = makePopped(); scene.add(pop);
  const card = makeCard(4200); scene.add(card);
  const pen = new THREE.Group(); pen.add(tmesh(G.cyl(0.007, 0.007, 0.14, 8), '#2a3a8a', { outline: 0.3 })); const penTip = tmesh(G.cyl(0.0, 0.007, 0.02, 8), '#1a1720', { outline: 0 }); penTip.position.y = -0.08; pen.add(penTip); scene.add(pen);
  const dog1 = makeDog('#26222a', '#c8322c'), dog2 = makeDog('#2a2628', '#2a6ac8');
  const rab1 = makeRabbit('#9a98a0'), rab2 = makeRabbit('#8a8a94');
  const gp1 = makeGuineaPig('#c88a4a', '#f4efe6', 3), gp2 = makeGuineaPig('#6a4a34', '#f4efe6', 7);
  const PETS = [dog1, dog2, rab1, rab2, gp1, gp2]; PETS.forEach((p) => scene.add(p));
  const car = makeHatch('#3a6aa8'); scene.add(car);
  const sparkle = new THREE.Mesh(G.sphere(0.2, 14, 10), new THREE.MeshBasicMaterial({ color: '#fff2c8', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); scene.add(sparkle);

  // ---------- people ----------
  const L1 = makePerson('laura1'), L2 = makePerson('laura2'), mB = makePerson('mumB'), dB = makePerson('dadB'), mW = makePerson('mumW'), dW = makePerson('dadW'), fm = makePerson('ukFarmer');
  const PEOPLE = { L1, L2, mB, dB, mW, dW, fm };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, noBrows: 0, hatOff: 0 };
  const place = (p, x, y, z, ry = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(0, ry, 0); };
  const blinkAt = (tv, seed) => { const ph = (tv + seed * 1.37) % 3.3; return bump(ph, 0.1, 0.08); };
  const front = (p, d, side = 0, up = 0) => { const a = p.root.rotation.y; return p.point('face').add(V(Math.sin(a) * d + Math.cos(a) * side, up, Math.cos(a) * d - Math.sin(a) * side)); };
  const face = (p) => p.point('face');
  const HOLD = { armR: 0.75, armL: 0.75, elbowR: 1.45, elbowL: 1.45, crossR: 0.42, crossL: 0.42 };
  const SMILE = { mouth: 'line', brow: 0.25 };
  const LAUGH = { mouth: 'open', mouthOpen: 0.5, brow: 0.5, eyeOpen: 0.75 };
  const walkTo = (p, A, B, u, speed = 9) => { const pos = lv(A, B, u); const d = B.clone().sub(A); place(p, pos.x, pos.y, pos.z, Math.atan2(d.x, d.z)); p.set({ walk: u * speed, walkAmt: 1 }); };
  // ---------- contact (HANDS_TOUCH): hands land ON what they hold, solved with person.reach ----------
  const fwdOf = (p) => { const a = p.root.rotation.y; return V(Math.sin(a), 0, Math.cos(a)); };
  const rightOf = (p) => { const a = p.root.rotation.y; return V(-Math.cos(a), 0, Math.sin(a)); };
  // body-relative point: from the chest, d forward, s to the person's right, h up (scaled with the person)
  const rel = (p, d, s = 0, h = 0) => { const k = p.root.scale.x; return p.point('chest').add(fwdOf(p).multiplyScalar(d * k)).add(rightOf(p).multiplyScalar(s * k)).add(V(0, h * k, 0)); };
  // a flat prop / pet held in both hands in front of the chest: the two palms land on its side edges
  const hold2 = (o, p, { d = 0.24, h = -0.12, s = 0, tilt = 0, yaw = 0, sc = 1, half = 0.08, lift = 0, inset = 0.012 } = {}) => {
    const c = rel(p, d, s, h), r = rightOf(p), e = half * sc - inset;
    o.visible = true; o.position.copy(c); o.rotation.set(tilt, p.root.rotation.y + yaw, 0, 'YXZ'); o.scale.setScalar(sc);
    p.reach('R', c.clone().addScaledVector(r, e).add(V(0, lift * sc, 0)));
    p.reach('L', c.clone().addScaledVector(r, -e).add(V(0, lift * sc, 0)));
    return c;
  };
  // blend a hand from its posed spot to a target (w 0..1) and solve the arm there
  const reachW = (p, side, target, w = 1) => { const h0 = p.point('hand' + side); p.reach(side, h0.lerp(target, w)); };

  // ---------- balloon paths ----------
  const REL = GARDEN.RELEASE;
  const RELD = V(0, 0, 0); // set at init: where the held balloon is at the release pose (no jump when she lets go)
  const relPos = (k) => V(REL.x + 0.25 + 0.45 * k, 1.75 + 1.5 * k + 0.32 * k * k, REL.z + 0.2 + 0.85 * k).add(RELD); // k s after she lets go
  const balloon = (pos, tv, amp = 1, sq = 0) => { bl.visible = true; bl.position.copy(pos); bl.scale.setScalar(1); bl.userData.sway(tv, amp); bl.userData.squash(sq); bl.rotation.y = 0.3 * Math.sin(tv * 0.4); };
  // the ribbon point i (0 knot .. 16 end) in world space, and a move of the balloon so that point sits in the palm
  const ribPt = (i) => { bl.updateMatrixWorld(true); const rl = bl.userData.rib.children[0]; const pa = rl.geometry.attributes.position; return rl.localToWorld(V(pa.getX(i), pa.getY(i), pa.getZ(i))); };
  const tieTo = (hp, i = 15) => { bl.position.add(hp.clone().sub(ribPt(i))); bl.updateMatrixWorld(true); };
  const heldBalloon = (p, tv, up = 1.0, amp = 0.4) => { const hp = p.point('handR'); balloon(hp.clone().add(V(0, up + 0.215, 0)), tv, amp); tieTo(hp, 15); };

  // ---------- pets helpers ----------
  const pet = (o, x, y, z, ry, tv, args) => { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.userData.anim(tv, args); };

  const post = makePost(renderer, W, H);
  // LOOK v2 (owner 17 Dec): brighter, richer colour, soft vignette, stronger rim + soft highlight spots
  post.fin.uniforms.uExpo.value = 1.07; post.fin.uniforms.uSat.value = 1.15; post.fin.uniforms.uVig.value = 0.84;
  LIGHT_U.uRimAmt.value = 0.34; LIGHT_U.uGloss.value = 0.16;

  // ---------- captions, word cards, lower thirds ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [3.82, 5.0, 'ANOTHER GIRL'], [5.36, 6.9, 'SAME NAME'], [12.16, 13.4, '2001'], [17.2, 19.2, 'PLEASE RETURN'],
    [21.78, 22.7, 'A RED BALLOON'], [29.66, 30.4, 'SOUTH'], [30.46, 32.5, '140 MILES'], [36.08, 37.2, 'WILTSHIRE'], [38.83, 39.8, 'POPPED'],
    [39.99, 40.85, 'RUBBISH'], [41.52, 42.8, 'THE BIN'], [47.84, 49.2, 'NEXT DOOR'], [55.44, 56.85, 'NO WAY'], [60.06, 61.9, 'BLACK LABRADOR'],
    [61.98, 63.6, 'GREY RABBIT'], [63.64, 65.45, 'GUINEA PIG'], [69.7, 70.75, 'THE TWIST'], [74.44, 76.4, 'GOOD FRIENDS'], [76.79, 78.4, 'LUCK OR FATE?'],
  ].map(([s, e, text]) => ({ s: o2n(s + O, 'start'), e: o2n(e + O, 'end'), text })).filter((c) => c.e - c.s > 0.3);
  const LOWER = [{ s: 15.45 + O, e: 17.15 + O, text: "LAURA BUXTON", sub: "NEARLY 10, STAFFORDSHIRE" }, { s: 53.7 + O, e: 55.05 + O, text: "LAURA BUXTON", sub: "WILTSHIRE, ENGLAND" }].map((l) => ({ ...l, s: o2n(l.s, 'start'), e: o2n(l.e, 'end') }));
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
      g.textAlign = 'left'; g.font = '900 64px Poppins'; const w = g.measureText(lo.text).width;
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

  // ===== HOOK "A girl let a balloon": the red balloon rises over the rooftops, card swinging (continues the last shot)
  const L1rel = (tv, armUp = 1, s = {}) => { place(L1, REL.x, 0, REL.z, 0.25); L1.set({ armR: 2.7 * armUp, elbowR: 0.15, crossR: 0.1, lookY: 0.8, lookX: 0.15, blink: blinkAt(tv, 1), ...SMILE, ...s }); };
  const LOOPK = (tv) => 1.6 + (tv + 0.3); // seconds since release at the start (the end shot lets go 1.6 s before the cut)
  const hookCam = (k) => { const b = relPos(k); return { pos: b.clone().add(V(0.9, 1.3, 2.4)), look: lv(b, V(REL.x, 0.9, REL.z), 0.4), lens: 20, focus: b, fstop: 4 }; };
  shot(-1, 1.68, 'garden', 'day', (tv, u) => { L1rel(tv, 0.6, { lookY: 0.9 }); const k = LOOPK(tv); balloon(relPos(k), tv, 1); },
    (tv, u) => hookCam(LOOPK(tv)), { zm: { preset: 'pushFace', dolly: 0, push: 0.12 } });
  // "fly away...": wide from behind her: tiny red dot over the roofs
  shot(1.68, 2.66, 'garden', 'day', (tv, u) => { L1rel(tv, 0.5, { lookY: 1 }); balloon(relPos(LOOPK(tv)), tv, 1); },
    (tv, u) => { const b = relPos(LOOPK(tv)); return { pos: b.clone().add(V(lerp(-1.5, -1.7, ease(u)), lerp(1.0, 1.3, ease(u)), lerp(-2.7, -3.0, ease(u)))), look: lv(b, V(REL.x, 0.5, REL.z), 0.22), lens: 24, focus: b, fstop: 6 }; }, { zm: { preset: 'pullReveal' } });
  // "and it landed with another girl.": Wiltshire, Laura 2 at her door turns the popped balloon over in her hands
  const L2door = (tv, s = {}) => { place(L2, -1.4, 0, -3.2, 0.15); L2.set({ ...HOLD, blink: blinkAt(tv, 2), ...s }); };
  shot(2.66, 5.06, 'wilts', 'wilts', (tv, u) => { WU.door.rotation.y = 1.3; L2door(tv, { lookY: -0.5 + 0.7 * ease(clamp01((tv - 3.9) / 0.6)), brow: 0.6 * clamp01((tv - 3.9) / 0.4), mouth: tv > 4.0 ? 'o' : 'line', mouthOpen: 0.3 });
      hold2(pop, L2, { d: 0.26, h: -0.2, tilt: -0.3, half: 0.06 }); },
    (tv, u) => { const f = face(L2); return { pos: front(L2, lerp(1.6, 1.25, ease(u)), 0.45, -0.25), look: f.clone().add(V(0, -0.22, 0)), lens: 24, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "With the same name.": the card in her fingers, LAURA BUXTON (wide enough that her face clears the SAME NAME title)
  shot(5.06, 6.96, 'wilts', 'wilts', (tv, u) => { WU.door.rotation.y = 1.3; L2door(tv, { lookY: -0.6, brow: 0.7, mouth: 'o', mouthOpen: 0.3 }); hold2(card, L2, { d: 0.27, h: -0.1, tilt: -0.15, sc: 1.4 }); },
    (tv, u) => { const c = card.position.clone(); const a = L2.root.rotation.y; return { pos: c.clone().add(V(Math.sin(a) * lerp(1.05, 0.9, ease(u)), 0.12, Math.cos(a) * lerp(1.05, 0.9, ease(u)))), look: c.clone().add(V(0, 0.16, 0)), lens: 30, focus: c, fstop: 2.2 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "Laura Buxton.": Staffordshire, Laura 1 in her garden with the red balloon on a string
  const L1hold = (tv, x, z, ry, s = {}) => { place(L1, x, 0, z, ry); L1.set({ armR: 1.2, elbowR: 0.5, crossR: 0.05, blink: blinkAt(tv, 1), ...SMILE, ...s }); heldBalloon(L1, tv, 1.0); };
  shot(6.96, 8.32, 'garden', 'day', (tv, u) => { L1hold(tv, 0.2, 2.2, 0.35, { lookX: -0.1 }); pet(dog1, 1.0, 0, 2.9, 0.2, tv, { sit: 1, pant: 1, tilt: 0.3 }); },
    (tv, u) => { const f = face(L1); return { pos: front(L1, lerp(1.3, 1.05, ease(u)), -0.3, -0.12), look: f.clone().add(V(0, -0.1, 0)), lens: 24, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pullReveal' } });
  // "Nearly ten years old.": low angle, she looks up at the balloon and laughs
  shot(8.32, 9.96, 'garden', 'day', (tv, u) => { L1hold(tv, 0.2, 2.2, 0.35, { lookY: 0.9, ...LAUGH }); pet(dog1, 1.0, 0, 2.9, 0.2, tv, { sit: 1, pant: 1, lookY: 0.6 }); },
    (tv, u) => { const f = face(L1); return { pos: front(L1, 1.6, -0.55, -0.75), look: f.clone().add(V(0, 0.45, 0)), lens: 20, focus: f, fstop: 3.2 }; }, { zm: { preset: 'groundLookUp', crane: 0 } });
  // "From Staffordshire, in England.": crane up over the terraces, the bottle kilns, the church
  shot(9.96, 12.1, 'garden', 'day', (tv, u) => { L1hold(tv, 0.2, 2.2, 0.35); pet(dog1, 1.0, 0, 2.9, 0.2, tv, { sit: 1 }); },
    (tv, u) => ({ pos: lv(V(6, 6, 16), V(-10, 34, 58), ease(u)), look: lv(V(0, 2, 0), V(0, 0, -10), ease(u)), lens: 22, focus: V(0, 2, 0), fstop: 8 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "2001.": the back of the house, she runs out of the patio door with the balloon
  shot(12.1, 13.48, 'garden', 'day', (tv, u) => { walkTo(L1, V(-1.6, 0, -3.6), V(-0.6, 0, -1.2), u, 10); L1.set({ ...SMILE, armR: 1.2, elbowR: 0.5 }); heldBalloon(L1, tv, 1.0); pet(dog1, lerp(-2.4, -1.4, u), 0, lerp(-2.6, -0.6, u), 0.4, tv, { walk: 1 }); },
    (tv, u) => ({ pos: lv(V(1.6, 1.3, 4.2), V(1.4, 1.35, 3.6), ease(u)), look: V(-1.2, 1.7, -3.8), lens: 22, focus: face(L1), fstop: 4 }), { zm: { preset: 'drift' } });
  // "A sunny day in the garden.": high corner, she crosses the lawn with the dog, washing turning, swing
  shot(13.48, 15.4, 'garden', 'day', (tv, u) => { walkTo(L1, V(-0.4, 0, 0.0), V(1.4, 0, -0.8), u, 8); L1.set({ ...SMILE, armR: 1.2, elbowR: 0.5 }); heldBalloon(L1, tv, 1.0); pet(dog1, lerp(-1.2, 0.6, u), 0, lerp(0.8, 0.0, u), 1.2, tv, { walk: 1 }); GU.seat.rotation.x = 0.25 * Math.sin(tv * 2.2); },
    (tv, u) => ({ pos: lv(V(1.5, 5.0, 11.0), V(1.2, 3.8, 10.0), ease(u)), look: V(0.4, 0.8, 0), lens: 22, focus: V(0.4, 1, 0), fstop: 6 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "She writes on a little card:": at the garden table, pen in hand, tongue-out concentration
  const TB = GARDEN.TABLE, CARD_T = V(TB.x, 0.748, TB.z + 0.42), SEAT_Y = 0.47, CS = 1.6; // CS: the card on the table is drawn big enough to read around her hands; near chair: table-local (0, 0.74), faces -z
  const L1table = (tv, s = {}) => { place(L1, TB.x - 0.08, 0, TB.z + 0.72, Math.PI); L1.set({ sit: 1, armR: 0.95, elbowR: 0.95, crossR: 0.25, armL: 0.7, elbowL: 1.2, crossL: 0.35, lookY: -0.8, pitch: 0.25, blink: blinkAt(tv, 4), ...s }); L1.sitOn(SEAT_Y);
    L1.reach('L', CARD_T.clone().add(V(-0.085 * CS, 0.016, 0.04 * CS))); }; // left fingers pin the card's lower-left corner
  const writeCard = (tv, k, onTable = true) => { card.visible = true; card.position.copy(CARD_T); card.rotation.set(-Math.PI / 2, 0, 0, 'YXZ'); card.scale.setScalar(CS); card.userData.write(k); };
  const penAt = (k, tv) => { // pen tip follows the writing
    const line = k < 0.3 ? 0 : k < 0.62 ? 1 : 2; const f = line === 0 ? k / 0.3 : line === 1 ? (k - 0.3) / 0.32 : (k - 0.62) / 0.38;
    const lx = -0.07 + f * (line === 1 ? 0.13 : 0.11), ly = [0.03, 0.009, -0.02][line];
    const tip = CARD_T.clone().add(V(lx * CS, 0.003, -ly * CS)).add(V(0.004 * Math.sin(tv * 40), 0, 0.003 * Math.sin(tv * 33)));
    pen.visible = true; pen.rotation.set(0.35, 0, -0.3); pen.updateMatrixWorld(true); const ax = V(0, 1, 0).applyQuaternion(pen.quaternion);
    pen.position.copy(tip).addScaledVector(ax, 0.09); // the tip (local y -0.09) touches the card
    L1.reach('R', pen.position.clone().addScaledVector(ax, 0.02)); // the right hand grips the barrel
  };
  shot(15.4, 17.2, 'garden', 'day', (tv, u) => { L1table(tv, { mouth: 'line' }); writeCard(tv, 0.12 * u); penAt(0.12 * u, tv); const knot = V(TB.x - 0.5, 0.745, TB.z - 0.2); balloon(knot.clone().add(V(0, 1.3, 0)), tv, 0.3); tieTo(knot, 16); },
    (tv, u) => { const f = face(L1); return { pos: lv(V(TB.x - 1.05, 1.25, TB.z - 0.35), V(TB.x - 0.9, 1.2, TB.z - 0.25), ease(u)), look: f.clone().add(V(0.1, -0.2, 0)), lens: 24, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "Please return to Laura Buxton.": insert, the words appear as she writes
  shot(17.2, 19.28, 'garden', 'day', (tv, u) => { L1table(tv); const k = lerp(0.0, 0.62, clamp01((tv - 17.1) / 2.0)); writeCard(tv, k); penAt(k, tv); },
    (tv, u) => ({ pos: CARD_T.clone().add(V(0.02, lerp(0.86, 0.8, ease(u)), lerp(0.1, 0.09, ease(u)))), look: CARD_T.clone().add(V(0, 0, -0.012)), lens: 50, focus: CARD_T, fstop: 2.8 }), { zm: { preset: 'drift' } });
  // "With her address.": the address goes on as a scribble, tilted closer
  shot(19.28, 20.76, 'garden', 'day', (tv, u) => { L1table(tv); const k = lerp(0.62, 1, clamp01((tv - 19.3) / 1.2)); writeCard(tv, k); penAt(Math.min(k, 0.999), tv); },
    (tv, u) => ({ pos: CARD_T.clone().add(V(-0.05, 0.8, 0.1)), look: CARD_T.clone().add(V(0.0, 0, -0.012)), lens: 52, focus: CARD_T, fstop: 2.4 }), { zm: { preset: 'drift', dir: -1 } });
  // "She ties it to a red balloon...": she holds the balloon string, the card on the end, proud smile
  shot(20.76, 22.7, 'garden', 'day', (tv, u) => { place(L1, 0.8, 0, -0.4, Math.PI + 0.3); L1.set({ ...HOLD, lookY: 0.5, ...SMILE, blink: blinkAt(tv, 2) }); L1.reach('R', rel(L1, 0.24, 0.06, -0.08)); heldBalloon(L1, tv, 0.9, 0.3);
      L1.reach('L', ribPt(13 + Math.round(1.2 * Math.sin(tv * 7) * (1 - ease(clamp01((tv - 21.9) / 0.4)))))); },
    (tv, u) => { const f = face(L1); return { pos: front(L1, lerp(2.3, 2.0, ease(u)), 0.6, -0.1), look: f.clone().add(V(0, 0.55, 0)), lens: 20, focus: f, fstop: 3 }; }, { zm: { preset: 'groundLookUp', crane: 0 } });
  // "and lets it go.": low angle, her hand opens, the balloon climbs past the lens
  const LET = 23.18;
  shot(22.7, 24.14, 'garden', 'day', (tv, u) => { const k = tv - LET; L1rel(tv, 1, { lookY: k > 0 ? 0.9 : 0.5, ...(k > 0.2 ? LAUGH : SMILE) }); if (k < 0) heldBalloon(L1, tv); else balloon(relPos(k), tv, 1); },
    (tv, u) => { const f = face(L1); return { pos: f.clone().add(V(0.9, -0.75, 1.15)), look: lv(f.clone().add(V(0, 0.4, 0)), relPos(Math.min(0.45, Math.max(0, tv - LET))), 0.4), lens: 20, focus: f, fstop: 3.5 }; }, { zm: { preset: 'craneUp', crane: 0.12 } });
  // ===== "Up over the roofs.": up beside the balloon, rows of roofs and chimneys below
  const roofB = (u) => V(lerp(1.5, 3.0, u), lerp(16, 22, u), lerp(10, 15, u));
  shot(24.14, 25.62, 'garden', 'day', (tv, u) => { balloon(roofB(u), tv, 1); },
    (tv, u) => { const b = roofB(u); return { pos: b.clone().add(V(-1.6, 0.9, -2.2)), look: lv(b, V(14, 0, 46), 0.33), lens: 20, focus: b, fstop: 5.6 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "Over the fields.": the country from the air, patchwork, hedgerows
  const airB = (y0, y1, z0, z1, u) => V(0, lerp(y0, y1, u), lerp(z0, z1, u));
  shot(25.62, 27.02, 'country', 'air', (tv, u) => { balloon(airB(110, 125, -300, -280, u), tv, 1); },
    (tv, u) => { const b = airB(110, 125, -300, -280, u); return { pos: b.clone().add(V(-2.2, 1.0, -3.2)), look: lv(b, V(30, 0, b.z + 160), 0.1), lens: 20, focus: b, fstop: 5.6 }; }, { zm: { preset: 'drift' } });
  // "Higher and higher.": from above, the balloon is a red dot over the fields, clouds slide by
  shot(27.02, 28.32, 'country', 'air', (tv, u) => { balloon(airB(260, 320, -150, -120, u), tv, 1); },
    (tv, u) => { const b = airB(260, 320, -150, -120, u); return { pos: b.clone().add(V(lerp(2, 2.6, u), lerp(6, 10, u), -3.5)), look: b.clone().add(V(0, -14, 9)), lens: 24, focus: b, fstop: 8 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "The wind carries it south.": the map, the dashed red route grows south from Staffordshire
  const mapK = (k, pins) => { MU.map.userData.set(k, pins); const A = MU.mapAt(MAPPT.STAFFS), B = MU.mapAt(MAPPT.WILTS); const p = lv(A, B, k); p.x += 0.025 * Math.sin(k * Math.PI * 2); MU.balloonPin.visible = true; MU.balloonPin.position.copy(p).add(V(0, 0.004, 0)); };
  const MC = V(0, 0.83, 0.08);
  shot(28.32, 30.46, 'map', 'map', (tv, u) => { mapK(0.6 * clamp01((tv - 28.4) / 2.0), 1); },
    (tv, u) => ({ pos: lv(V(0.05, 1.75, 0.62), V(0.03, 1.6, 0.55), ease(u)), look: MC.clone().add(V(0, 0, -0.02)), lens: 24, focus: MC, fstop: 4 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "A hundred and forty miles.": the route reaches Wiltshire, pull back over the desk
  shot(30.46, 32.58, 'map', 'map', (tv, u) => { mapK(lerp(0.6, 1, clamp01((tv - 30.4) / 1.2)), 2); },
    (tv, u) => ({ pos: lv(V(0.2, 1.3, 0.85), V(0.4, 1.7, 1.45), ease(u)), look: MC, lens: 26, focus: MC, fstop: 5 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "Then...": high in the sky by a cloud, the balloon softens and hangs still
  const TH = V(10, 330, 400);
  shot(32.58, 33.42, 'country', 'air', (tv, u) => { balloon(TH.clone().add(V(0, -0.3 * u, 0)), tv, 0.4, 0.2 + 0.1 * u); },
    (tv, u) => ({ pos: TH.clone().add(V(1.4, 0.25, 2.1)), look: TH.clone().add(V(0, -0.25, 0)), lens: 26, focus: TH, fstop: 4 }), { zm: 'still' });
  // "it comes down.": falling past the lens toward the fields
  shot(33.42, 34.5, 'country', 'air', (tv, u) => { balloon(V(0, lerp(70, 40, u), 820), tv, 1.4, 0.4); },
    (tv, u) => { const b = V(0, lerp(70, 40, u), 820); return { pos: b.clone().add(V(0.9, 2.2, -1.6)), look: b.clone().add(V(0, -9, 4)), lens: 22, focus: b, fstop: 6 }; }, { zm: { preset: 'followFall', crane: 0 } });
  // "Into a hedge,": Wiltshire lane, the balloon drops into the hedgerow and goes soft
  const HIT = 35.05, HH = WILTS.HEDGE_HIT;
  shot(34.5, 35.38, 'wilts', 'wilts', (tv, u) => { const k = clamp01((tv - 34.5) / (HIT - 34.5)); if (tv < HIT + 0.2) balloon(lv(HH.clone().add(V(-0.7, 2.3, -1.0)), HH.clone().add(V(-0.1, 0.25, 0)), ease(k)), tv, 1.2, clamp01((tv - HIT) / 0.2)); else { pop.visible = true; pop.position.copy(HH); pop.rotation.set(0.2, 1.2, -0.3); } },
    (tv, u) => ({ pos: HH.clone().add(V(-2.4, -0.2, 2.6)), look: HH.clone().add(V(0, 0.4, 0)), lens: 24, focus: HH, fstop: 3, shake: tv > HIT && tv < HIT + 0.2 ? 0.01 : 0 }), { zm: { preset: 'crashFace', dolly: 0 } });
  // "on a farm in Wiltshire.": crane over the lane: cottage, hedgerows, farmhouse, barn, sheep, the downs
  const popInHedge = () => { pop.visible = true; pop.position.copy(HH); pop.rotation.set(0.2, 1.2, -0.3); pop.scale.setScalar(1); };
  shot(35.38, 37.26, 'wilts', 'wilts', (tv, u) => { popInHedge(); },
    (tv, u) => ({ pos: lv(V(4, 9, 26), V(-2, 16, 36), ease(u)), look: V(14, 0, -4), lens: 22, focus: V(12, 2, 0), fstop: 8 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "A farmer finds it.": he walks the lane, stops, bends to the hedge
  const FMA = V(10.6, 0, 2.2), FMB = V(10.78, 0, 7.12);
  shot(37.26, 38.68, 'wilts', 'wilts', (tv, u) => { popInHedge(); const k = clamp01(u / 0.62); walkTo(fm, FMA, FMB, ease(k), 8); if (k >= 1) { const w = ease(clamp01((u - 0.62) / 0.25)); place(fm, FMB.x, 0, FMB.z, lerp(0.05, Math.PI / 2, w)); fm.set({ walk: 0, walkAmt: 0, hunch: 0.25 * w, armR: 0.4, elbowR: 0.5, lookY: 0.2, lookX: 0.3 * w, brow: 0.3 }); reachW(fm, 'R', HH.clone().add(V(-0.04, 0.0, 0)), ease(clamp01((u - 0.72) / 0.22))); } else fm.set({ lookX: 0.3, blink: blinkAt(tv, 5) }); },
    (tv, u) => { const f = face(fm); return { pos: V(9.4, 1.35, 9.6), look: lv(f, HH, 0.35).add(V(0, -0.2, 0)), lens: 24, focus: f, fstop: 3.5 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "A popped balloon.": he holds the limp red rubber up, card dangling
  const fmLane = (tv, s = {}) => { place(fm, FMB.x, 0, FMB.z, -0.6); fm.set({ armR: 1.2, elbowR: 1.1, crossR: 0.3, lookY: 0.1, blink: blinkAt(tv, 5), ...s }); };
  const popInHand = (p, side = 'R', yaw = 0.4) => { const hp = p.point('hand' + side); pop.visible = true; pop.scale.setScalar(1.3); pop.rotation.set(0.1, p.root.rotation.y + yaw, 0.2); pop.position.set(0, 0, 0); pop.updateMatrixWorld(true); const off = pop.localToWorld(V(0.06, 0, 0.02)); pop.position.copy(hp).sub(off); }; // offset first: localToWorld re-reads position
  shot(38.68, 39.84, 'wilts', 'wilts', (tv, u) => { fmLane(tv, { lookX: 0.25, brow: -0.2 }); fm.reach('R', rel(fm, 0.26, 0.16, -0.02)); popInHand(fm); },
    (tv, u) => { const f = face(fm); const p = pop.position.clone(); return { pos: front(fm, lerp(1.3, 1.1, ease(u)), 0.15, -0.15), look: lv(f, p, 0.4), lens: 26, focus: p, fstop: 2.8 }; }, { zm: { preset: 'drift' } });
  // "Just rubbish.": deadpan face, a shrug
  shot(39.84, 40.88, 'wilts', 'wilts', (tv, u) => { fmLane(tv, { armL: 0.6, elbowL: 1.2, crossL: -0.3, brow: -0.35, worry: 0.2, mouth: 'line', lookX: 0.1 }); fm.reach('R', rel(fm, 0.26, 0.2, -0.26)); popInHand(fm); },
    (tv, u) => { const f = face(fm); return { pos: front(fm, lerp(1.1, 0.95, ease(u)), -0.25, -0.05), look: f.clone().add(V(0, -0.08, 0)), lens: 28, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "He's about to throw it in the bin...": at the farm gate, lid up, his hand over the bin
  const BN = WILTS.BIN;
  const FB = V(BN.x - 0.6, 0, BN.z - 0.12), OVER_BIN = V(BN.x - 0.1, 1.22, BN.z + 0.05); // the bin is 0.72 deep along x (front face at BN.x - 0.36)
  const fmBin = (tv, s = {}, hand = OVER_BIN) => { place(fm, FB.x, 0, FB.z, Math.PI / 2); fm.set({ armR: 1.25, elbowR: 0.15, crossR: 0.0, lookY: -0.45, blink: blinkAt(tv, 5), ...s }); if (hand) fm.reach('R', hand); };
  shot(40.88, 42.84, 'wilts', 'wilts', (tv, u) => { WU.bin.userData.lid.rotation.x = -1.8; fmBin(tv, { brow: -0.2 }); popInHand(fm); },
    (tv, u) => { const f = face(fm); return { pos: lv(V(BN.x + 1.2, 1.05, BN.z + 1.9), V(BN.x + 1.0, 1.1, BN.z + 1.6), ease(u)), look: lv(f, BN.clone().add(V(0, 1.0, 0)), 0.45), lens: 22, focus: f, fstop: 3.2 }; }, { zm: { preset: 'orbitHero' } });
  // "Then he reads the card.": he stops, lifts the card to his eyes
  shot(42.84, 44.0, 'wilts', 'wilts', (tv, u) => { WU.bin.userData.lid.rotation.x = -1.8; fmBin(tv, { lookY: lerp(-0.45, -0.15, ease(u)), brow: 0.2 }, null); fm.reach('R', lv(OVER_BIN, rel(fm, 0.36, 0.08, 0.02), ease(u))); popInHand(fm); },
    (tv, u) => { const f = face(fm); return { pos: front(fm, 0.85, 1.1, -0.1), look: lv(f, pop.position, 0.4), lens: 26, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // over his shoulder: the card, LAURA BUXTON
  shot(44.0, 45.18, 'wilts', 'wilts', (tv, u) => { fmBin(tv, { lookY: -0.15, brow: 0.4 }, null); hold2(card, fm, { d: 0.36, h: 0.14, yaw: Math.PI, tilt: 0.1, sc: 1.3 }); card.userData.write(1); },
    (tv, u) => { const c = card.position.clone(); return { pos: c.clone().add(V(lerp(-0.42, -0.34, ease(u)), 0.14, 0.3)), look: c, lens: 30, focus: c, fstop: 2.2 }; }, { zm: { preset: 'drift' } });
  // "Laura Buxton?": his eyebrows go up
  shot(45.18, 46.1, 'wilts', 'wilts', (tv, u) => { fmBin(tv, { lookY: -0.1, brow: 1.0, mouth: 'o', mouthOpen: 0.35, eyeOpen: 1.25 }, null); fm.reach('R', rel(fm, 0.36, 0.08, 0.02)); popInHand(fm); },
    (tv, u) => { const f = face(fm); return { pos: front(fm, lerp(0.95, 0.8, ease(u)), 0.2, 0.0), look: f, lens: 28, focus: f, fstop: 2.2 }; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "He knows a Laura Buxton.": he turns and looks across the lane at the thatched cottage
  shot(46.1, 47.84, 'wilts', 'wilts', (tv, u) => { place(fm, FB.x, 0, FB.z, lerp(Math.PI / 2, -Math.PI / 2 + 0.9, ease(clamp01(u * 1.5)))); fm.set({ armR: 1.0, elbowR: 1.15, crossR: 0.2, brow: 0.5, ...SMILE, blink: blinkAt(tv, 5) }); fm.reach('R', rel(fm, 0.3, 0.14, -0.1)); popInHand(fm); },
    (tv, u) => { const f = face(fm); const d = V(-1, 1.6, -6).sub(f).normalize(); const sd = V(-d.z, 0, d.x).normalize(); return { pos: f.clone().add(d.clone().multiplyScalar(-lerp(1.2, 1.0, ease(u)))).add(sd.multiplyScalar(0.45)).add(V(0, 0.12, 0)), look: f.clone().add(d.clone().multiplyScalar(2.5)), lens: 22, focus: f, fstop: 5 }; }, { zm: { preset: 'whipTo' } });
  // "The girl next door.": over the hedge, Laura 2 at the rabbit hutch, rabbit on the lawn
  const L2hutch = (tv, s = {}) => { place(L2, -2.9, 0, 3.0, Math.PI / 2 - 0.2); L2.set({ ...HOLD, lookY: -0.6, ...SMILE, blink: blinkAt(tv, 2), ...s }); rab2.userData.anim(tv, { hop: 0 }); hold2(rab2, L2, { d: 0.26, h: -0.3, half: 0.1, lift: 0.1, yaw: 0.5, inset: 0.0 }); };
  shot(47.84, 49.28, 'wilts', 'wilts', (tv, u) => { L2hutch(tv); pet(dog2, -1.2, 0, 1.4, -0.5, tv, { sit: 1 }); },
    (tv, u) => { const f = face(L2); return { pos: lv(V(8.2, 2.5, 5.8), V(8.0, 2.4, 5.4), ease(u)), look: f.clone().add(V(0, -0.15, 0)), lens: 34, focus: f, fstop: 3.2 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // ===== "So he takes it to her house.": through the garden gate, up the stepping stones
  const gatePt = (a, r = 0.62, y = 1.08) => V(6.5 + r * Math.sin(a), y, 2.2 + r * Math.cos(a)); // a point on the gate (hinge at z 2.2)
  shot(49.28, 51.4, 'wilts', 'wilts', (tv, u) => { const a = -1.45 * ease(clamp01(u / 0.34)); WU.gate.rotation.y = a; walkTo(fm, V(6.9, 0, 3.0), V(1.4, 0, 1.6), u, 9); fm.set({ armR: 0.5, elbowR: 0.6, crossR: 0.1, armL: 0.4, elbowL: 1.3, crossL: 0.2, ...SMILE });
      const w = 1 - ease(clamp01((u - 0.12) / 0.08)); if (w > 0) reachW(fm, 'R', gatePt(a), w); fm.reach('L', rel(fm, 0.2, -0.2, -0.28)); popInHand(fm, 'L', -0.4); },
    (tv, u) => { const f = face(fm); return { pos: lv(V(3.4, 1.6, 5.8), V(1.5, 1.6, 6.6), ease(u)), look: lv(f, V(-1.4, 1.6, -4), 0.15), lens: 22, focus: f, fstop: 4 }; }, { zm: { preset: 'pullReveal' } });
  // "She's ten years old.": the door opens, Laura 2 looks up at him
  const fmDoor = (tv) => { place(fm, -1.0, 0, -1.6, Math.PI + 0.25); fm.set({ armR: 1.1, elbowR: 0.9, crossR: 0.2, lookY: -0.4, ...SMILE }); };
  shot(51.4, 52.74, 'wilts', 'wilts', (tv, u) => { WU.door.rotation.y = lerp(1.0, 1.3, ease(clamp01(u * 2))); fmDoor(tv); fm.reach('R', rel(fm, 0.3, 0.12, -0.2)); popInHand(fm); place(L2, -1.2, 0, -3.92, 0.1); L2.set({ lookY: 0.45, lookX: 0.15, brow: 0.4, blink: blinkAt(tv, 2), mouth: 'o', mouthOpen: 0.2 }); L2.reach('L', V(-0.87, 0.8, -3.9)); },
    (tv, u) => { const f = face(L2); return { pos: front(L2, lerp(1.45, 1.2, ease(u)), -0.45, -0.05), look: f.clone().add(V(0, -0.15, 0)), lens: 24, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "And her name...": slow push, the card in her hands
  shot(52.74, 53.7, 'wilts', 'wilts', (tv, u) => { WU.door.rotation.y = 1.3; L2door(tv, { lookY: -0.3, brow: 0.3 }); hold2(card, L2, { d: 0.27, h: -0.14, tilt: -0.2, sc: 1.4 }); card.userData.write(1); },
    (tv, u) => { const f = face(L2); return { pos: front(L2, lerp(1.0, 0.8, ease(u)), 0.15, -0.12), look: f.clone().add(V(0, -0.12, 0)), lens: 26, focus: f, fstop: 2.2 }; }, { zm: { preset: 'crashFace', dolly: 0 } });
  // "is Laura Buxton.": she lifts the card beside her beaming face, sparkle
  shot(53.7, 55.1, 'wilts', 'wilts', (tv, u) => { WU.door.rotation.y = 1.3; L2door(tv, { armR: 1.45, elbowR: 1.75, crossR: 0.5, armL: 0.6, elbowL: 1.4, ...LAUGH }); const hp = rel(L2, 0.2, 0.36, 0.22); L2.reach('R', hp); card.visible = true; card.rotation.set(0, L2.root.rotation.y, 0, 'YXZ'); card.scale.setScalar(1.6); card.position.copy(L2.point('handR')).addScaledVector(rightOf(L2), -(0.08 * 1.6 - 0.012)); card.userData.write(1);
      sparkle.visible = true; sparkle.position.copy(card.position); sparkle.material.opacity = 0.35 * bump(tv, 54.0, 0.45); },
    (tv, u) => { const f = face(L2); return { pos: front(L2, lerp(0.95, 1.1, ease(u)), -0.1, -0.05), look: lv(f, card.position, 0.3), lens: 26, focus: f, fstop: 2.6 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "The two families can't believe it.": her mum and dad stare at the card, mouths open
  shot(55.1, 56.88, 'wilts', 'wilts', (tv, u) => { WU.door.rotation.y = 1.3; place(mW, -1.9, 0, -2.6, 0.3); mW.set({ ...HOLD, mouth: 'o', mouthOpen: 0.45, brow: 0.9, eyeOpen: 1.25, lookY: -0.4, blink: blinkAt(tv, 3) }); place(dW, -0.6, 0, -2.4, -0.4); dW.set({ armR: 0.4, elbowR: 2.2, crossR: 0.6, mouth: 'o', mouthOpen: 0.5, brow: 1, eyeOpen: 1.3, lookY: -0.3 }); dW.reach('R', dW.point('face').addScaledVector(fwdOf(dW), 0.05).add(V(0, -0.05, 0))); hold2(card, mW, { d: 0.3, h: -0.06, tilt: -0.3, sc: 1.4 }); place(L2, -1.3, 0, -1.6, 0.15); L2.set({ ...LAUGH, lookY: 0.4 }); },
    (tv, u) => ({ pos: lv(V(-1.0, 1.45, 0.8), V(-1.1, 1.5, 0.3), ease(u)), look: V(-1.2, 1.4, -2.5), lens: 22, focus: face(mW), fstop: 3.5 }), { zm: { preset: 'drift' } });
  // ===== "So the girls meet.": a car in the lane, Laura 1 walks through the gate, Laura 2 waits on the lawn
  const carLane = () => { car.visible = true; car.position.set(9.75, 0, -1.5); car.rotation.set(0, -Math.PI / 2, 0); };
  shot(56.88, 58.26, 'wilts', 'wilts', (tv, u) => { carLane(); WU.gate.rotation.y = 1.4; walkTo(L1, V(4.2, 0, 3.0), V(1.3, 0, 3.0), ease(u), 8); L1.set({ ...SMILE }); place(L2, 0.4, 0, 3.0, Math.PI / 2); L2.set({ ...SMILE, armL: 0.3, blink: blinkAt(tv, 2) }); place(mB, 7.6, 0, 2.6, -Math.PI / 2); mB.set({ ...SMILE }); place(dB, 8.2, 0, 3.6, -Math.PI / 2 - 0.3); dB.set({ ...SMILE }); place(mW, -1.6, 0, -1.2, 0.6); mW.set({ ...SMILE }); },
    (tv, u) => ({ pos: lv(V(1.1, 1.05, 8.4), V(1.2, 1.0, 7.6), ease(u)), look: V(1.3, 0.9, 3.0), lens: 20, focus: V(1.0, 1.0, 3.0), fstop: 3.5 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "And it gets stranger.": side by side, facing us, an eerie slow push + roll
  const twins = (tv, sL = {}, sR = {}) => { place(L1, 0.42, 0, 4.0, -0.08); L1.set({ blink: blinkAt(tv, 1), ...SMILE, ...sL }); place(L2, -0.42, 0, 4.0, 0.08); L2.set({ blink: blinkAt(tv, 2.4), ...SMILE, ...sR }); };
  const TW = V(0, 1.0, 4.0);
  const DG = [V(0.95, 0, 4.06), V(-0.95, 0, 4.06)]; // the two Labs sit at the girls' outer sides
  const dogsSit = (tv) => { pet(dog1, DG[0].x, 0, DG[0].z, 0.15, tv, { sit: 1 }); pet(dog2, DG[1].x, 0, DG[1].z, -0.15, tv, { sit: 1 }); };
  const headTop = (d) => { d.updateMatrixWorld(true); return d.userData.head.localToWorld(V(0, 0.1, -0.01)); };
  const stroke = (tv, w = 1) => { reachW(L1, 'L', headTop(dog1).add(V(0, 0, 0.03 * Math.sin(tv * 5))), w); reachW(L2, 'R', headTop(dog2).add(V(0, 0, 0.03 * Math.sin(tv * 5 + 1))), w); };
  shot(58.26, 60.06, 'wilts', 'wilts', (tv, u) => { twins(tv, { mouth: 'line', lookX: -0.3 }, { mouth: 'line', lookX: 0.3 }); },
    (tv, u) => ({ pos: lv(V(0, 1.05, 6.7), V(0, 1.0, 6.2), ease(u)), look: TW.clone().add(V(0, 0.05, 0)), lens: 24, focus: TW, fstop: 2.8 }), { zm: { preset: 'slideFaces', slide: 0.25, aim: 0.8 } });
  // "Both have a black Labrador.": two black Labs bound in and sit, one by each girl
  shot(60.06, 61.98, 'wilts', 'wilts', (tv, u) => { twins(tv, { lookY: -0.5, lookX: 0.3, ...LAUGH }, { lookY: -0.5, lookX: -0.3, ...LAUGH }); const k = ease(clamp01(u / 0.45)); pet(dog1, lerp(3.0, DG[0].x, k), 0, lerp(6.5, DG[0].z, k), lerp(-2.2, 0.15, k), tv, { walk: 1 - k, sit: k, pant: 1 }); pet(dog2, lerp(-3.0, DG[1].x, k), 0, lerp(6.6, DG[1].z, k), lerp(2.2, -0.15, k), tv, { walk: 1 - k, sit: k, pant: 1, tilt: -0.3 }); stroke(tv, ease(clamp01((u - 0.5) / 0.25))); },
    (tv, u) => ({ pos: lv(V(0, 0.85, 8.4), V(0, 0.8, 7.8), ease(u)), look: V(0, 0.75, 4.2), lens: 20, focus: V(0, 0.7, 4.3), fstop: 4 }), { zm: { preset: 'pullReveal' } });
  // "Both have a grey rabbit.": low on the grass, two grey rabbits, the girls blurred behind
  shot(61.98, 63.64, 'wilts', 'wilts', (tv, u) => { twins(tv, { lookY: -0.8, ...SMILE }, { lookY: -0.8, ...SMILE }); pet(rab1, 0.28, 0.03, 5.15, -0.35, tv, { hop: 0.3 * (1 - u) }); pet(rab2, -0.28, 0.03, 5.2, 0.35, tv + 0.7, { hop: 0.3 * u }); dogsSit(tv); stroke(tv); },
    (tv, u) => ({ pos: lv(V(0.05, 0.32, 6.8), V(0, 0.3, 6.5), ease(u)), look: V(0, 0.4, 4.6), lens: 22, focus: V(0, 0.15, 5.0), fstop: 2.4 }), { zm: { preset: 'pushFace', dolly: 0 } });
  // "Both have a guinea pig.": each girl holds one up
  shot(63.64, 65.5, 'wilts', 'wilts', (tv, u) => { twins(tv, { ...HOLD, lookY: -0.4, ...LAUGH }, { ...HOLD, lookY: -0.4, ...LAUGH }); [[gp1, L1], [gp2, L2]].forEach(([g, p]) => { g.userData.anim(tv); hold2(g, p, { d: 0.27, h: -0.16, half: 0.085, lift: 0.07, yaw: 0.15 * Math.sin(tv), inset: 0.0 }); }); dogsSit(tv); },
    (tv, u) => ({ pos: lv(V(0.1, 1.0, 6.4), V(0.05, 0.98, 6.0), ease(u)), look: V(0, 0.9, 4.0), lens: 22, focus: V(0, 0.9, 4.1), fstop: 2.8 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "Same name.": slide across the two faces
  shot(65.5, 66.46, 'wilts', 'wilts', (tv, u) => { twins(tv, { lookX: -0.4, ...LAUGH }, { lookX: 0.4, ...LAUGH }); },
    (tv, u) => ({ pos: V(lerp(0.2, -0.2, ease(u)), 1.12, 6.1), look: V(lerp(0.08, -0.08, ease(u)), 1.1, 4.0), lens: 26, focus: V(0, 1.1, 4.1), fstop: 2.6 }), { zm: { preset: 'drift' } });
  // "Same pets.": wide, the whole gang on the lawn
  shot(66.46, 67.6, 'wilts', 'wilts', (tv, u) => { twins(tv, { ...LAUGH }, { ...LAUGH }); dogsSit(tv); stroke(tv); pet(rab1, 0.5, 0.03, 5.0, -0.3, tv); pet(rab2, -0.5, 0.03, 5.0, 0.3, tv + 1); [[gp1, 0.25], [gp2, -0.25]].forEach(([g, x]) => { g.visible = true; g.position.set(x, 0.03, 5.4); g.rotation.set(0, -x, 0); g.userData.anim(tv); }); },
    (tv, u) => ({ pos: lv(V(0, 1.4, 7.2), V(0.4, 2.3, 8.6), ease(u)), look: V(0, 0.6, 4.4), lens: 22, focus: V(0, 0.7, 4.5), fstop: 5 }), { zm: { preset: 'craneUp' } });
  // "A hundred and forty miles apart.": the map, both pins, the dashed route between them
  shot(67.6, 69.7, 'map', 'map', (tv, u) => { mapK(1, 2); MU.balloonPin.visible = false; },
    (tv, u) => ({ pos: lv(V(-0.3, 1.25, 0.55), V(-0.15, 1.55, 0.9), ease(u)), look: MC.clone().add(V(0, 0, 0.02)), lens: 26, focus: MC, fstop: 4 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // ===== "And the twist?": the bin lid slams shut
  const SLAM = 70.2;
  const lidHandle = () => { const l = WU.bin.userData.lid; l.updateMatrixWorld(true); return l.localToWorld(V(0, 0.06, 0.8)); };
  shot(69.7, 70.8, 'wilts', 'wilts', (tv, u) => { const k = clamp01((tv - 69.92) / (SLAM - 69.92)); const lid = WU.bin.userData.lid; lid.rotation.x = -0.8 * (1 - k * k) + (tv > SLAM ? -0.08 * Math.max(0, Math.sin((tv - SLAM) * 30)) * Math.exp(-(tv - SLAM) * 6) : 0);
      place(fm, BN.x - 0.5, 0, BN.z - 0.22, Math.PI / 2); fm.set({ armR: 1.6, elbowR: 0.4, hunch: 0.15 * k, lookY: -0.3 - 0.3 * k, brow: -0.3, mouth: 'line' }); reachW(fm, 'R', lidHandle().add(V(0, 0.035, 0)), ease(clamp01((tv - 69.72) / 0.18))); }, // the hand comes onto the open lid, then slams it
    (tv, u) => ({ pos: BN.clone().add(V(-1.45, 1.35, 1.3)), look: BN.clone().add(V(-0.22, 1.12, 0)), lens: 24, focus: BN.clone().add(V(0, 1, 0)), fstop: 3, shake: tv > SLAM && tv < SLAM + 0.25 ? 0.02 : 0 }), { zm: { preset: 'drift' } });
  // "That balloon almost ended up in the bin.": slow motion, his hand over the open bin, the card hanging over the dark
  shot(70.8, 73.38, 'wilts', 'wilts', (tv, u) => { WU.bin.userData.lid.rotation.x = -1.8; fmBin(tv, { brow: -0.2, blink: 0 }); popInHand(fm); },
    (tv, u) => { const p = pop.position.clone(); return { pos: lv(BN.clone().add(V(-0.2, 1.15, 1.7)), BN.clone().add(V(-0.25, 1.1, 1.45)), ease(u)), look: lv(p, face(fm), 0.45), lens: 24, focus: p, fstop: 3.2 }; }, { zm: { preset: 'drift' } });
  // ===== "Instead...": golden hour in the garden, the two girls with the dogs and the swing of the evening
  const best = (tv, sL = {}, sR = {}) => { place(L1, 0.27, 0, 8.6, Math.PI - 0.35); L1.set({ blink: blinkAt(tv, 1), ...LAUGH, lookX: 0.4, ...sL }); place(L2, -0.27, 0, 8.6, Math.PI + 0.35); L2.set({ blink: blinkAt(tv, 2), ...LAUGH, lookX: -0.4, ...sR }); pet(dog1, 1.1, 0, 8.2, Math.PI - 0.2, tv, { sit: 1, pant: 1 }); pet(dog2, -1.1, 0, 8.2, Math.PI + 0.2, tv, { sit: 1, pant: 1, tilt: 0.3 }); pet(rab1, 1.0, 0.03, 8.0, Math.PI - 0.4, tv, { hop: 0.2 }); };
  shot(73.38, 74.8, 'wilts', 'gold', (tv, u) => { best(tv); },
    (tv, u) => ({ pos: lv(V(1.25, 1.75, 5.3), V(0.85, 1.45, 6.1), ease(u)), look: V(0, 0.82, 8.5), lens: 24, focus: V(0, 1, 8.6), fstop: 4 }), { zm: { preset: 'pullReveal' } });
  // "the two Lauras became good friends.": close, two laughing faces, warm backlight
  shot(74.8, 76.46, 'wilts', 'gold', (tv, u) => { best(tv); },
    (tv, u) => ({ pos: lv(V(0.2, 1.15, 6.8), V(0.1, 1.12, 7.1), ease(u)), look: V(0, 1.1, 8.6), lens: 24, focus: V(0, 1.1, 8.5), fstop: 2.4 }), { zm: { preset: 'pushFace', dolly: 0, push: 0.08 } });
  // "Would you call it luck, or fate?": they look at us, the card held between them
  shot(76.46, 78.46, 'wilts', 'gold', (tv, u) => { best(tv, { lookX: 0, ...SMILE, armL: 0.8, elbowL: 1.3, crossL: 0.4 }, { lookX: 0, ...SMILE, armR: 0.8, elbowR: 1.3, crossR: 0.4 }); const m = L1.point('chest').lerp(L2.point('chest'), 0.5).add(V(0, -0.12, -0.2)); card.visible = true; card.position.copy(m); card.rotation.set(-0.15, Math.PI, 0, 'YXZ'); card.scale.setScalar(2.2); card.userData.write(1);
      const e = 0.08 * 2.2 - 0.014; L1.reach('L', m.clone().add(V(e, 0, 0))); L2.reach('R', m.clone().add(V(-e, 0, 0))); },
    (tv, u) => ({ pos: lv(V(0, 1.05, 6.6), V(0, 1.03, 7.0), ease(u)), look: V(0, 1.0, 8.6), lens: 24, focus: V(0, 1.05, 8.5), fstop: 2.8 }), { zm: { preset: 'orbitHero' } });
  // "Tell me below.": both wave
  shot(78.46, 79.6, 'wilts', 'gold', (tv, u) => { best(tv, { lookX: 0, armR: 2.5, elbowR: 0.4 + 0.35 * Math.sin(tv * 10), crossR: -0.2 }, { lookX: 0, armL: 2.5, elbowL: 0.4 + 0.35 * Math.sin(tv * 10 + 1), crossL: -0.2 }); },
    (tv, u) => ({ pos: lv(V(0, 1.08, 7.05), V(0, 1.15, 6.55), ease(u)), look: V(0, 1.05, 8.6), lens: 24, focus: V(0, 1.05, 8.5), fstop: 2.8 }), { zm: { preset: 'craneUp' } });
  // "Because this is the true story of...": back in Staffordshire, Laura lets the balloon go (loops to the start)
  const ENDREL = DURATION - O - 1.6; // she lets go 1.6 s before the end, matching LOOPK at the start
  shot(79.6, DURATION - O + 0.01, 'garden', 'day', (tv, u) => { const k = tv - ENDREL; L1rel(tv, 1, { lookY: 0.9, ...(k > 0 ? LAUGH : SMILE) }); if (k < 0) heldBalloon(L1, tv); else balloon(relPos(k), tv, 1); },
    (tv, u) => { const f = face(L1); const k = Math.max(0, tv - ENDREL); const h = hookCam(k), w = ease(clamp01(k / 1.6)); return { pos: lv(f.clone().add(V(0.5, 0.1, 1.5)), h.pos, w), look: lv(f.clone().add(V(0, 0.5, 0)), h.look, w), lens: 20, focus: k > 0.5 ? h.focus : f, fstop: 4 }; }, { zm: 'still' });

  // the release point: the balloon flies on from where it was held (no jump at the let-go)
  { L1rel(0); heldBalloon(L1, 0); const b0 = bl.position.clone(); RELD.set(0, 0, 0); RELD.copy(b0.sub(relPos(0))); }
  // ---- RE-HOOK inserts (virtual times 300+, mapped from the new timeline by n2o) ----
  const [IA, IB, IC, ID] = ['A', 'B', 'C', 'D'].map((k) => EDL.find((e) => e.shot === k));
  // A "But the name on that balloon is only the first coincidence.": the red balloon over the roofs, the camera pulls far back
  shot(IA.vs, IA.vs + IA.d, 'garden', 'day', (tv, u) => { balloon(roofB(0.3 + 0.5 * u), tv, 1); },
    (tv, u) => { const b = roofB(0.3 + 0.5 * u); const k = ease(u); return { pos: b.clone().add(V(lerp(-1.6, -5, k), lerp(0.9, 3.5, k), lerp(-2.2, -9, k))), look: lv(b, V(14, 0, 46), 0.2), lens: 22, focus: b, fstop: 5.6 }; }, { zm: { preset: 'drift' } });

  const CUTS = S.slice(1).filter((s) => s.s < 200).map((s) => o2n(s.s + O, 'start')).concat(EDL.filter((e) => e.type === 'ins').map((e) => o2n(e.at, 'end')));
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }

  function applyLight(name) {
    const Lt = LIGHTS[name];
    LIGHT_U.uKey.value.set(...Lt.key).normalize();
    LIGHT_U.uKeyColor.value.setRGB(...Lt.keyC); LIGHT_U.uShadeColor.value.setRGB(...Lt.shade); LIGHT_U.uRimColor.value.setRGB(...Lt.rim); LIGHT_U.uShadeColor.value.lerp(new THREE.Color(1, 0.98, 0.95), 0.14); LIGHT_U.uKeyColor.value.multiplyScalar(1.04);
    SCENE_U.uFogColor.value.set(Lt.fog); SCENE_U.uFogDensity.value = Lt.dens; SCENE_U.uGlobalTint.value.setRGB(...Lt.tint);
    sky.visible = !!Lt.sky;
    if (Lt.sky) { const u = sky.userData.u; u.uLow.value.set(Lt.sky[0]); u.uMid.value.set(Lt.sky[1]); u.uTop.value.set(Lt.sky[2]); u.uSun.value.set(...(Lt.sun || [0.3, 0.25, -1])).normalize(); u.uSunAmt.value = Lt.sun && Lt.sun[1] > 0 ? 1 : 0; }
    renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
  }

  function renderAt(tNew) {
    const t = n2o(tNew);
    const tv = t - O;
    const si = Math.max(0, S.findIndex((s) => tv >= s.s && tv < s.e));
    const sh = S[si];
    const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
    ALL.forEach((g) => { g.visible = false; }); SETS[sh.set].forEach((g) => { g.visible = true; });
    Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.set({ ...DEF }); });
    // resets
    bl.visible = false; pop.visible = false; pop.scale.setScalar(1); card.visible = false; card.scale.setScalar(1); pen.visible = false; car.visible = false; sparkle.visible = false;
    PETS.forEach((p) => { p.visible = false; });
    WU.bin.userData.lid.rotation.x = 0; WU.door.rotation.y = 0; WU.gate.rotation.y = 0; GU.seat.rotation.x = 0; MU.balloonPin.visible = false;
    fade = 0; flashW = 0;
    applyLight(sh.light);
    sh.cast(tv, u);

    const c = sh.cam(tv, u);
    camera.position.copy(c.pos);
    camera.up.set(0, 1, 0);
    if (Math.abs(c.look.clone().sub(c.pos).normalize().y) > 0.98) camera.up.set(0, 0, -1);
    camera.lookAt(c.look);
    const shk = 0.0015 + (c.shake || 0);
    camera.rotateX(noise(t, 0.7, 1) * shk); camera.rotateY(noise(t, 0.55, 2) * shk); camera.rotateZ((c.roll || 0) + noise(t, 0.4, 3) * shk * 0.6);
    const zk = sh.zm === 'still' ? 1 : zelvaMove(camera, sh, u, t, si, c.lens, c);
    const lens = c.lens * zk;
    camera.fov = (2 * Math.atan(18 / lens) * 180) / Math.PI; camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    sky.position.copy(camera.position);

    const dist = (f) => (typeof f === 'number' ? f : tmp.copy(f).sub(camera.position).length());
    const fd = dist(c.focus);
    const du = post.dof.uniforms;
    du.uFocus.value = fd; du.uF.value = lens / 1000; du.uA.value = lens / 1000 / (c.fstop || 2.8); du.uSeed.value = (t * 37.1) % 100;

    const dir = new THREE.Vector2();
    CUTS.forEach((ct, i) => { const k = Math.exp(-(((tNew - ct) / 0.05) ** 2)); dir.x += k * (i % 2 ? 0.05 : -0.05); });
    const f = post.fin.uniforms;
    f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
    f.uFlashWhite.value = flashW; f.uFade.value = fade; f.uFlash.value = 0; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = 0;
    drawText(tNew);
    post.render(scene, camera);
  }
  return { renderAt, DURATION: NEW_DUR, W, H, shots: S.map((s) => { if (s.s >= 200) { const e = EDL.find((x) => x.vs === s.s); const a = o2n(e.at, 'end'); return [a, a + e.d]; } return [o2n(s.s + O, 'start'), o2n(s.e + O, 'end')]; }), dbg: { camera, scene, PEOPLE, pop, card } };
}
