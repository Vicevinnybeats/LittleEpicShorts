// Day 6 RE-HOOK REMAKE (ep6r, 17 Dec): ep6.js + edit list (cut the name/role setup line, 2 true re-hooks with their own
// shots) + look v2. Old shot times stay; renderAt maps the new timeline onto them (ep6r_edl.js).
// Day 6 (~88 s): "He jumped out of a burning plane." Nicholas Alkemade, RAF tail gunner, 21, March 1944: the bomber
// is hit by a night fighter and burns, his parachute burns, he falls backwards out of the rear turret, about
// 18,000 ft, pine trees + deep snow break the fall; villagers find him, the officers don't believe him until the
// burned parachute is found in the wreck; they give him a certificate. No victims shown, no insignia anywhere.
// 3D toon rigs (person.js), sets (sets_ep6.js). Camera: Zelva layer (zcam.js). Shot times are VOICE times.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U, tmesh, G } from './toon.js';
import { makeSky2 } from './sets_ep2.js';
import { zelvaMove } from './zcam.js';
import { makeBomber, makeFighter, makeNightSky, makeTurretIn, makeSnowForest, Hf, makeLantern, makeOffice, makeWreck, makeCertificate } from './sets_ep6.js';

const W = 1080, H = 1920;
const O = 0.3;
import { EDL, n2o, o2n, NEW_DUR } from './ep6r_edl.js';
const DURATION = 87.7; // old timeline
export { NEW_DUR as DURATION };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const lerp = (a, b, s) => a + (b - a) * s;
const lv = (a, b, s) => a.clone().lerp(b, s);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);

const NSKY = ['#2c3c5e', '#162038', '#080c18'];
const LIGHTS = {
  night: { key: [-0.5, 0.7, -0.4], keyC: [0.62, 0.7, 0.92], shade: [0.26, 0.3, 0.46], rim: [0.6, 0.75, 1], fog: '#1a2440', dens: 0.0005, tint: [1, 1, 1], sky: NSKY, sun: [0, -1, 0], stars: 1 },
  nightFire: { key: [0.4, 0.3, -0.6], keyC: [1, 0.66, 0.42], shade: [0.3, 0.26, 0.42], rim: [1, 0.6, 0.35], fog: '#1a2440', dens: 0.0005, tint: [1, 1, 1], sky: NSKY, sun: [0, -1, 0], stars: 1 },
  turret: { key: [0.2, 0.6, 1], keyC: [0.58, 0.66, 0.86], shade: [0.22, 0.24, 0.36], rim: [0.6, 0.75, 1], fog: '#121a30', dens: 0.004, tint: [1, 1, 1], sky: NSKY, sun: [0, -1, 0], stars: 1 },
  turretFire: { key: [-0.2, 0.3, -1], keyC: [1, 0.64, 0.38], shade: [0.3, 0.24, 0.3], rim: [0.6, 0.75, 1], fog: '#1a1a2a', dens: 0.004, tint: [1, 1, 1], sky: NSKY, sun: [0, -1, 0], stars: 1 },
  fall: { key: [-0.5, 0.6, 0.5], keyC: [0.66, 0.74, 0.96], shade: [0.26, 0.3, 0.46], rim: [0.7, 0.8, 1], fog: '#1a2440', dens: 0.0004, tint: [1, 1, 1], sky: NSKY, sun: [0, -1, 0], stars: 1 },
  forestNight: { key: [-0.5, 0.7, -0.4], keyC: [0.7, 0.8, 1], shade: [0.38, 0.44, 0.62], rim: [0.7, 0.8, 1], fog: '#2a3858', dens: 0.0025, tint: [1, 1, 1], sky: NSKY, sun: [0, -1, 0], stars: 1 },
  dawn: { key: [0.6, 0.35, -0.6], keyC: [1, 0.84, 0.72], shade: [0.5, 0.55, 0.74], rim: [1, 0.8, 0.7], fog: '#b4c0d8', dens: 0.004, tint: [1, 1, 1], sky: ['#f2c8b0', '#a6b6d8', '#56689a'], sun: [0.6, 0.1, -0.6] },
  office: { key: [0.5, 0.8, 0.4], keyC: [1, 0.92, 0.78], shade: [0.46, 0.46, 0.52], rim: [1, 0.9, 0.75], fog: '#2a2a26', dens: 0.02, tint: [1, 1, 1], clear: '#2a2a26' },
  snowDay: { key: [0.3, 1, 0.4], keyC: [0.96, 0.97, 1], shade: [0.6, 0.64, 0.78], rim: [1, 1, 1], fog: '#c4ccda', dens: 0.004, tint: [1, 1, 1], sky: ['#e8ecf2', '#bcc6d8', '#8896b0'], sun: [0.3, 0.6, -0.7] },
};

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 9000);
  await document.fonts.load('900 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(2.6); scene.add(sky);

  // ---------- sets ----------
  const nsky = makeNightSky(); scene.add(nsky);
  const bomber = makeBomber(), fighter = makeFighter();
  const others = [0, 1, 2].map(() => makeBomber({ ol: 2 }));
  const air = new THREE.Group(); air.add(bomber, fighter, ...others); scene.add(air);
  const tin = makeTurretIn(), forest = makeSnowForest(), office = makeOffice(), wreck = makeWreck(), cert = makeCertificate();
  scene.add(tin); scene.add(forest); scene.add(office); scene.add(wreck); scene.add(cert);
  const SETS = { sky: [air, nsky], turret: [tin, nsky], fall: [nsky, air], forest: [forest], office: [office], wreck: [wreck] };
  const ALL = [air, nsky, tin, forest, office, wreck];
  const lanterns = [0, 1, 2].map(() => { const l = makeLantern(); scene.add(l); return l; });
  const whistle = tmesh(G.cyl(0.012, 0.016, 0.07, 10), '#c8ccd0', { outline: 0.3 }); scene.add(whistle);
  // snow puffs (the landing) + falling snow off the branches
  const puff = new THREE.Group(); scene.add(puff);
  for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(G.sphere(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#f4f8fc', transparent: true, opacity: 0.8, depthWrite: false })); m.userData.d = V(Math.cos(i * 2.4) * (0.5 + (i % 5) * 0.2), 0.6 + (i % 3) * 0.4, Math.sin(i * 2.4) * (0.5 + (i % 5) * 0.2)); puff.add(m); }
  const doPuff = (c, k, s = 1) => { puff.visible = k > 0 && k < 1; puff.position.copy(c); puff.children.forEach((m) => { m.position.copy(m.userData.d).multiplyScalar(expoOut(k) * 1.6 * s); m.position.y *= 0.8; m.scale.setScalar((0.25 + 0.4 * k) * s); m.material.opacity = 0.85 * (1 - k); }); };
  // speed streaks while falling (thin lines rushing up past him)
  const streaks = new THREE.Group(); scene.add(streaks);
  for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(G.cyl(0.015, 0.015, 3, 4), new THREE.MeshBasicMaterial({ color: '#c8d4f0', transparent: true, opacity: 0.35, depthWrite: false, fog: false })); m.userData.p = V((Math.sin(i * 12.9) * 0.5) * 9, (i / 40) * 30, Math.cos(i * 7.3) * 0.5 * 9); streaks.add(m); }

  // ---------- people ----------
  const nk = makePerson('nick'), np = makePerson('nickPOW');
  const o1 = makePerson('greyOfficer'), o2 = makePerson('greyOfficer2');
  const v1 = makePerson('villager'), v2 = makePerson('villager2'), v3 = makePerson('villagerW');
  const PEOPLE = { nk, np, o1, o2, v1, v2, v3 };
  Object.values(PEOPLE).forEach((p) => { p.root.rotation.order = 'YXZ'; scene.add(p.root); });
  const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, noBrows: 0, hatOff: 0 };
  const place = (p, x, y, z, ry = 0, rx = 0, rz = 0) => { p.root.visible = true; p.root.position.set(x, y, z); p.root.rotation.set(rx, ry, rz); };
  // place a person so that his chest sits at C (for tumbling / lying), whatever the rotation
  const placeC = (p, C, rx, ry, rz = 0) => { p.root.visible = true; p.root.rotation.set(rx, ry, rz); p.root.updateMatrixWorld(true); const off = V(0, 1.1, 0).applyEuler(p.root.rotation); p.root.position.copy(C).sub(off); };
  const blinkAt = (tv, seed) => { const ph = (tv + seed * 1.37) % 3.3; return bump(ph, 0.1, 0.08); };
  const front = (p, d, side = 0, up = 0) => { const a = p.root.rotation.y; return p.point('face').add(V(Math.sin(a) * d + Math.cos(a) * side, up, Math.cos(a) * d - Math.sin(a) * side)); };
  const face = (p) => p.point('face'), head = (p) => p.point('head'), chest = (p) => p.point('chest');
  const FALLPOSE = { armR: 2.2, armL: 2.2, elbowR: 0.5, elbowL: 0.5, crossR: -0.3, crossL: -0.3, mouth: 'open', mouthOpen: 0.5, eyeOpen: 1.3, brow: 0.8 };
  const flail = (tv) => ({ armR: 1.9 + 0.4 * Math.sin(tv * 7), armL: 2.1 + 0.4 * Math.sin(tv * 6 + 1), elbowR: 0.6 + 0.3 * Math.sin(tv * 5), elbowL: 0.5 + 0.3 * Math.sin(tv * 6.5), walk: tv * 0.9, walkAmt: 0.6 });
  // turret seat pose (life-size turret set): sitting, hands on the grips
  const seat = (p, s = {}) => { place(p, 0, 0, -0.12, 0); p.set({ sit: 1, armR: 1.15, armL: 1.15, elbowR: 0.7, elbowL: 0.7, crossR: 0.25, crossL: 0.25, ...s }); };
  // the plane's frame: the bomber sits at the origin, the world streams past (wisps + cloud deck scroll)
  const fly = (t, speed = 70) => { nsky.userData.wisps.position.z = ((t * speed) % 900) - 450; nsky.userData.deck.position.z = ((t * speed * 0.15) % 400) - 200; bomber.userData.spin(t); fighter.userData.spin(t); others.forEach((b) => b.userData.spin(t)); };
  const TUR = V(0, 0.45, 10.55); // rear turret position on the bomber
  const LAND = V(0.6, Hf(0.6, -0.5) + 0.45, -0.5); // the dent in the snow mound
  const OFF = { o1: [0, 0, -1.1, 0], nick: [0, 0, 1.2, Math.PI] };

  const post = makePost(renderer, W, H);
  // LOOK v2 (owner 17 Dec): brighter, richer colour, soft vignette, stronger rim + soft highlight spots
  post.fin.uniforms.uExpo.value = 1.07; post.fin.uniforms.uSat.value = 1.15; post.fin.uniforms.uVig.value = 0.84;
  LIGHT_U.uRimAmt.value = 0.34; LIGHT_U.uGloss.value = 0.16;

  // ---------- captions, title cards ----------
  const chunks = []; let cur = [];
  for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w)) { chunks.push(cur); cur = []; } }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
  const CARDS = [
    [1.9, 2.9, '3 MILES UP'], [3.11, 4.6, 'NO PARACHUTE'], [4.78, 6.1, 'HE LIVED'], [11.76, 13.4, 'MARCH 1944'],
    [16.84, 18.1, 'NIGHT FIGHTER!'], [18.26, 20.4, 'ON FIRE'], [22.54, 24.2, 'IN FLAMES'], [24.61, 26.6, 'BURN OR JUMP?'], [33.26, 34.5, '18,000 FEET'],
    [34.66, 36.5, '100+ MPH'], [43.24, 44.8, 'A PINE FOREST'], [47.6, 49.9, 'DEEP SNOW'], [51.62, 52.6, "HE'S ALIVE!"], [52.76, 54.2, 'NO BROKEN BONES'],
    [58.7, 60.0, 'HIS WHISTLE'], [65.06, 66.2, 'NO PARACHUTE?'], [66.3, 67.6, 'IMPOSSIBLE'], [68.0, 69.4, 'THE WRECK'], [72.48, 73.7, 'BURNED'],
    [73.82, 75.7, 'IT WAS TRUE'], [76.0, 77.6, 'THE TWIST'], [78.73, 81.4, 'A CERTIFICATE'], [81.72, 83.9, 'WOULD YOU JUMP?'],
  ].map(([s, e, text]) => ({ s: o2n(s + O, 'start'), e: o2n(e + O, 'end'), text })).filter((c) => c.e - c.s > 0.3);
  const LOWER = [{ s: 20.9 + O, e: 22.35 + O, text: 'NICHOLAS ALKEMADE', sub: 'TAIL GUNNER, BOMBER, AGE 21' }].map((l) => ({ ...l, s: o2n(l.s, 'start'), e: o2n(l.e, 'end') }));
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
      g.textAlign = 'center';
    }
    post.capTex.needsUpdate = true;
  }

  // ---------- shots ----------
  const S = [];
  const shot = (s, e, set, light, cast, cam, extra = {}) => S.push({ s, e, set, light, cast, cam, ...extra });
  let fireK = 0, fade = 0, flashW = 0;

  // ===== HOOK "He jumped out of a burning plane.": he tumbles backwards out of the turret; the burning bomber above
  const exitAt = (tau) => TUR.clone().add(V(-1.2 - 2.2 * tau, -3.0 * tau * tau - 0.6 * tau, 6 * tau * tau + 0.5 * tau));
  const hook = (tv, tau) => { fly(tv); fireK = 1; bomber.userData.turret.rotation.y = Math.PI / 2; bomber.userData.doors.userData.open(1);
    placeC(nk, exitAt(tau), -0.4 - tau * 1.6, Math.PI / 2, 0.3 + tau * 0.6); nk.set({ ...FALLPOSE, ...flail(tv) }); };
  const hookCam = (tau, k) => { const c = exitAt(tau); return { pos: c.clone().add(V(lerp(-1.1, -0.9, k), lerp(-0.35, -0.25, k), lerp(2.4, 2.0, k))), look: lv(c, V(-2.5, 0.5, -3), 0.25), lens: 20, focus: c, fstop: 4 }; };
  shot(-1, 1.9, 'sky', 'nightFire', (tv, u) => hook(tv, 0.15 + 0.5 * u), (tv, u) => hookCam(0.15 + 0.5 * u, ease(u)), { zm: { preset: 'pushFace', dolly: 0, push: 0.1 } });
  // "Three miles up.": a tiny figure below the burning plane, the cloud deck far below
  shot(1.9, 3.05, 'fall', 'nightFire', (tv, u) => { fly(tv, 20); fireK = 1; bomber.position.set(0, 60, -40); bomber.rotation.set(0.12, 0, 0.25); placeC(nk, V(0, 0, 0), -1.2 + tv, Math.PI / 2, 0.5); nk.set({ ...FALLPOSE, ...flail(tv) }); },
    (tv, u) => ({ pos: lv(V(3.5, -7, 7), V(3.1, -6.4, 6.3), u), look: V(-0.3, 7.9, -5.4), lens: 24, focus: V(0, 0, 0), fstop: 8 }), { zm: { preset: 'pullReveal' } });
  // "With no parachute.": close, falling face-up, just the harness, no pack
  shot(3.05, 4.6, 'fall', 'fall', (tv, u) => { fly(tv, 20); bomber.visible = false; placeC(nk, V(0, 0, 0), -1.35, 0.3, Math.sin(tv * 1.3) * 0.3); nk.set({ ...FALLPOSE, ...flail(tv) }); streaks.visible = true; },
    (tv, u) => { const c = chest(nk); return { pos: c.clone().add(V(0.4, lerp(2.6, 2.2, ease(u)), 0.9)), look: c, lens: 22, focus: c, fstop: 3 }; }, { zm: { preset: 'crashFace' } });
  // "And he lived.": morning, sitting up in the snow, a small amazed smile
  shot(4.6, 6.2, 'forest', 'dawn', (tv, u) => { place(nk, 0.9, Hf(0.9, 2.6) - 0.22, 2.6, 0.5); nk.set({ sit: 1, knee: 0.3, mouth: 'open', mouthOpen: 0.15, brow: 0.5, lookY: 0.25, eyeOpen: 1.1, armR: 0.4, armL: 0.4, elbowR: 0.3, blink: blinkAt(tv, 1) }); },
    (tv, u) => { const f = face(nk); return { pos: front(nk, lerp(2.2, 1.7, ease(u)), 0.5, -0.1), look: f.clone().add(V(0, -0.45, 0)), lens: 28, focus: f, fstop: 2.6 }; }, { zm: { preset: 'groundLookUp' } });

  // ===== "Nicholas Alkemade.": in his rear turret, looking out over the guns
  shot(6.2, 7.55, 'turret', 'turret', (tv, u) => { fly(tv); seat(nk, { lookX: Math.sin(tv * 0.8) * 0.4, brow: 0.2, blink: blinkAt(tv, 2) }); },
    (tv, u) => { const f = face(nk); return { pos: f.clone().add(V(lerp(0.32, 0.22, ease(u)), 0.06, lerp(0.85, 0.8, ease(u)))), look: f.clone().add(V(0, -0.05, 0)), lens: 26, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift' } }); // QA 2026-12-15: camera inside the perspex dome (was outside: a dome frame rib covered his face on the name card)
  // "A tail gunner in a British bomber.": the bomber passes the moon, the camera slides to the tail turret
  shot(7.55, 9.5, 'sky', 'night', (tv, u) => { fly(tv); },
    (tv, u) => ({ pos: lv(V(-18, 4, -4), V(-9, 2, 18), ease(u)), look: lv(V(0, 0, -2), TUR, ease(u)), lens: 22, focus: lv(V(0, 0, 0), TUR, ease(u)), fstop: 5.6 }), { zm: { preset: 'pullReveal' } });
  // "Twenty-one years old.": close on his young face, goggles up
  shot(9.5, 11.6, 'turret', 'turret', (tv, u) => { fly(tv); seat(nk, { lookY: 0.1, lookX: -0.2, mouth: 'line', brow: 0.1, blink: blinkAt(tv, 3), yaw: 0.25 }); },
    (tv, u) => { const f = face(nk); return { pos: f.clone().add(V(-0.35, 0.02, lerp(0.95, 0.75, ease(u)))), look: f, lens: 30, focus: f, fstop: 2.2 }; }, { zm: { preset: 'pushFace' } });
  // ===== "March 1944.": a stream of bombers over the moonlit cloud deck
  shot(11.6, 13.4, 'sky', 'night', (tv, u) => { fly(tv); others.forEach((b, i) => { b.visible = true; b.position.set(-60 + i * 70, 10 - i * 14, -80 - i * 90); }); },
    (tv, u) => ({ pos: lv(V(30, 18, 60), V(26, 15, 50), ease(u)), look: V(-10, -9, -60), lens: 24, focus: V(0, 0, 0), fstop: 8 }), { zm: { preset: 'drift' } });
  // "Night.": the bomber crosses the moon
  shot(13.4, 14.0, 'sky', 'night', (tv, u) => { fly(tv); },
    (tv, u) => ({ pos: V(40, -30, 60), look: V(-10, 18, -20), lens: 26, focus: V(0, 0, 0), fstop: 8 }), { zm: { preset: 'drift', dir: -1 } });
  // "Flying home over Germany.": top-down, the bomber over the clouds
  shot(14.0, 16.6, 'sky', 'night', (tv, u) => { fly(tv); others.forEach((b, i) => { b.visible = true; b.position.set(-50 + i * 95, -6 - i * 9, -120 - i * 70); }); },
    (tv, u) => ({ pos: lv(V(8, 70, 40), V(6, 62, 30), ease(u)), look: V(0, 0, -6), lens: 24, focus: V(0, 0, 0), fstop: 8 }), { zm: { preset: 'topDownSpin' } });
  // ===== "A night fighter attacks.": the fighter climbs in from below and behind, tracers
  const fpath = (k) => lv(V(-30, -26, 120), V(12, -4, 18), k);
  shot(16.6, 18.15, 'sky', 'night', (tv, u) => { fly(tv); const k = ease(u); fighter.visible = true; fighter.position.copy(fpath(k)); fighter.rotation.set(0.25, -0.4, 0.5);
    nsky.userData.tracers.forEach((m, i) => { const ph = ((tv * 3 + i / 12) % 1); if (u < 0.45 || i > 11) return; m.visible = true; const a = fighter.position.clone(), b = V(4.6 + (i % 3), -0.3, -3 + (i % 4)); m.position.copy(lv(a, b, ph)); m.lookAt(b); m.rotateX(Math.PI / 2); }); },
    (tv, u) => { const fp = fpath(ease(u)); return { pos: fp.clone().add(V(-5, 1.5, 16)), look: lv(fp, V(0, 0, 0), 0.55), lens: 22, focus: fp, fstop: 6 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // "The plane catches fire.": the right inner engine bursts into flames
  shot(18.15, 20.6, 'sky', 'nightFire', (tv, u) => { fly(tv); fireK = ease(clamp01(u * 2)); flashW = 0.35 * bump(u, 0.05, 0.08); },
    (tv, u) => ({ pos: lv(V(14, 4, 6), V(12, 3.5, 4.5), ease(u)), look: V(4.6, 0, -3), lens: 22, focus: V(4.6, 0, -3), fstop: 4, shake: 0.006 }), { zm: { preset: 'pullReveal' } });
  // ===== "He reaches for his parachute...": he spins round on the seat, opens the doors, reaches back
  shot(20.6, 22.4, 'turret', 'turretFire', (tv, u) => { fly(tv); fireK = 1; tin.userData.doors.userData.open(1); place(nk, 0, 0, -0.12, Math.PI * ease(clamp01(u * 1.5))); nk.set({ sit: 1, armR: 1.6 * ease(clamp01(u * 1.5 - 0.4)), elbowR: 0.2, lookY: 0.1, brow: 0.7, worry: 0.6, mouth: 'open', mouthOpen: 0.3, eyeOpen: 1.2 }); },
    (tv, u) => { const f = face(nk); return { pos: V(0.45, 1.3, -1.35), look: f.clone().add(V(0, -0.1, 0)), lens: 20, focus: f, fstop: 2.8, shake: 0.004 }; }, { zm: { preset: 'drift', pan: 0 } });
  // "but it's in flames.": over his shoulder: the pack on the rack is burning
  shot(22.4, 24.3, 'turret', 'turretFire', (tv, u) => { fly(tv); fireK = 1; tin.userData.doors.userData.open(1); place(nk, 0, 0, -0.12, Math.PI); nk.set({ sit: 1, armR: 1.4, elbowR: 0.2, shock: 0.7, brow: 0.9, eyeOpen: 1.4, mouth: 'o', mouthOpen: 0.6 }); },
    (tv, u) => ({ pos: lv(V(0.35, 1.35, 0.55), V(0.25, 1.3, 0.3), ease(u)), look: V(-0.6, 0.95, -1.6), lens: 22, focus: V(-0.62, 0.95, -1.6), fstop: 2.8, shake: 0.005 }), { zm: { preset: 'drift' } });
  // "Burn...": his face lit orange
  shot(24.3, 25.1, 'turret', 'turretFire', (tv, u) => { fly(tv); fireK = 1; tin.userData.doors.userData.open(1); place(nk, 0, 0, -0.12, Math.PI * 0.85); nk.set({ sit: 1, worry: 1, brow: 0.6, eyeOpen: 1.2, mouth: 'o', mouthOpen: 0.2, lookX: 0.4 }); },
    (tv, u) => { const f = face(nk); return { pos: front(nk, 0.75, 0.15, 0.02), look: f, lens: 32, focus: f, fstop: 2.0, shake: 0.004 }; }, { zm: { preset: 'pushFace' } });
  // "or jump.": he looks out through the perspex, down into the dark
  shot(25.1, 26.5, 'turret', 'turretFire', (tv, u) => { fly(tv); fireK = 1; tin.userData.doors.userData.open(1); place(nk, 0, 0, -0.12, 0.2); nk.set({ sit: 1, pitch: 0.45, lookY: -0.6, worry: 0.8, eyeOpen: 1.3, armR: 0.8, elbowR: 0.6 }); },
    (tv, u) => { const f = face(nk); return { pos: f.clone().add(V(0, 0.28, 0.12)), look: lv(f.clone().add(V(0.3, -1.4, 4)), f.clone().add(V(0.5, -3, 3.5)), ease(u)), lens: 18, focus: f.clone().add(V(0.4, -1, 2)), fstop: 3.5 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "He chooses to jump.": determined, he nods
  shot(26.5, 28.6, 'turret', 'turretFire', (tv, u) => { fly(tv); fireK = 1; tin.userData.doors.userData.open(1); place(nk, 0, 0, -0.12, 0.2); nk.set({ sit: 1, pitch: 0.12 * Math.sin(clamp01(u * 2) * Math.PI), brow: -0.2, worry: 0.3, mouth: 'line', eyeOpen: 1.0 }); },
    (tv, u) => { const f = face(nk); return { pos: front(nk, lerp(0.95, 0.7, ease(u)), -0.2, 0.0), look: f, lens: 30, focus: f, fstop: 2.0 }; }, { zm: { preset: 'groundLookUp' } });
  // ===== "He falls backwards out of his gun turret, into the dark.": outside, the turret turned sideways, he tips out
  shot(28.6, 32.8, 'sky', 'nightFire', (tv, u) => { const tau = clamp01((tv - 29.3) / 3.0); fly(tv); fireK = 1; bomber.userData.turret.rotation.y = Math.PI / 2 * ease(clamp01(u * 4)); bomber.userData.doors.userData.open(1);
      placeC(nk, tau > 0 ? exitAt(tau * 1.1) : TUR.clone().add(V(-0.7, 0.1, 0)), -0.2 - tau * 1.8, Math.PI / 2, tau * 0.8); nk.set({ ...FALLPOSE, ...(tau > 0 ? flail(tv) : { armR: 0.8, armL: 0.8, elbowR: 1, elbowL: 1 }) }); },
    (tv, u) => { const c = chest(nk); return { pos: lv(TUR.clone().add(V(-4.5, 0.8, 3.5)), TUR.clone().add(V(-7.5, -2.6, 8)), ease(u)), look: lv(TUR, c, lerp(0.55, 0.9, ease(u))), lens: 20, focus: c, fstop: 5 }; }, { zm: { preset: 'followFall', crane: -0.3 } });
  // ===== "Eighteen thousand feet.": straight down past him, the cloud deck far below
  shot(32.8, 34.5, 'fall', 'fall', (tv, u) => { fly(tv, 10); bomber.visible = false; placeC(nk, V(0, 0, 0), -Math.PI / 2 - 0.3, tv * 0.4, 0.2); nk.set({ ...FALLPOSE, ...flail(tv) }); },
    (tv, u) => ({ pos: V(1.2, lerp(5.6, 4.6, ease(u)), 1.0), look: V(0, -300, 0), lens: 18, focus: V(0, 0, 0), fstop: 6, roll: tv * 0.3 }), { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "Over a hundred miles an hour.": side follow, streaks rushing up
  shot(34.5, 36.6, 'fall', 'fall', (tv, u) => { fly(tv, 10); bomber.visible = false; placeC(nk, V(0, 0, 0), -1.4, 0.4, 0.3 * Math.sin(tv * 2)); nk.set({ ...FALLPOSE, ...flail(tv), eyeOpen: 0.6, worry: 1 }); streaks.visible = true; },
    (tv, u) => { const c = chest(nk); return { pos: c.clone().add(V(-2.4, 0.5, 1.6)), look: c, lens: 22, focus: c, fstop: 3, shake: 0.012 }; }, { zm: { preset: 'drift', hand: 1.5 } });
  // "Cold wind.": close, squinting
  shot(36.6, 37.9, 'fall', 'fall', (tv, u) => { fly(tv, 10); bomber.visible = false; placeC(nk, V(0, 0, 0), -1.3, 0, 0.2); nk.set({ ...FALLPOSE, eyeOpen: 0.35, worry: 1, mouth: 'o', mouthOpen: 0.25, brow: -0.3, roll: Math.sin(tv * 30) * 0.03 }); streaks.visible = true; },
    (tv, u) => { const f = face(nk); return { pos: f.clone().add(V(0.25, 0.85, 0.2)), look: f, lens: 30, focus: f, fstop: 2.2, shake: 0.015 }; }, { zm: { preset: 'pushFace' } });
  // "Stars spinning.": his view, the sky turns
  shot(37.9, 38.9, 'fall', 'fall', (tv, u) => { fly(tv, 10); bomber.visible = false; },
    (tv, u) => ({ pos: V(0, 0, 0), look: V(-4.5, 5.2, -11), lens: 20, focus: 200, fstop: 8, roll: tv * 2.2 }), { zm: 'still' });
  // "And then... he blacks out.": eyes close, the frame goes dark
  shot(38.9, 41.9, 'fall', 'fall', (tv, u) => { fly(tv, 10); bomber.visible = false; placeC(nk, V(0, 0, 0), -1.4, 0.2, 0.2); nk.set({ armR: 2.0, armL: 2.0, elbowR: 0.4, elbowL: 0.4, eyeOpen: lerp(1, 0.02, ease(clamp01((tv - 39.6) / 0.8))), mouth: 'o', mouthOpen: 0.1, worry: 0.3 }); fade = 0.85 * ease(clamp01((tv - 40.4) / 1.4)); },
    (tv, u) => { const f = face(nk); return { pos: f.clone().add(V(0.15, lerp(1.1, 0.8, ease(u)), 0.3)), look: f, lens: 30, focus: f, fstop: 2.2 }; }, { zm: { preset: 'drift' } });
  // ===== "Below him, a forest.": high above the moonlit snowy forest, a tiny figure dropping
  const fy = (tv) => lerp(160, 40, clamp01((tv - 41.9) / 3.0));
  shot(41.9, 43.9, 'forest', 'forestNight', (tv, u) => { placeC(nk, V(-2.0, fy(tv), 1.2), -1.3, 0.6, 0.2); nk.set({ armR: 2.0, armL: 2.0, elbowR: 0.4, elbowL: 0.4, eyeOpen: 0.02 }); },
    (tv, u) => { const c = V(-2.0, fy(tv), 1.2); return { pos: c.clone().add(V(-5, 3.5, 7)), look: c.clone().add(V(6, -40, -30)), lens: 20, focus: c, fstop: 6 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "Tall pine trees.": low in the clearing looking up at the tall pines and the stars
  shot(43.9, 44.82, 'forest', 'forestNight', (tv, u) => { placeC(nk, V(-2.6, Hf(-3, 1.5) + lerp(48, 40, u), 1.4), -1.3, 0.6, 0.2); nk.set({ armR: 2.0, armL: 2.0, elbowR: 0.4, elbowL: 0.4, eyeOpen: 0.02 }); },
    (tv, u) => { const c = V(-2.6, Hf(-3, 1.5) + lerp(48, 40, u), 1.4); return { pos: c.clone().add(V(2.4, 3.2, 3.4)), look: lv(c, V(-3, Hf(-3, 1.5) + 14, 1.5), 0.2), lens: 20, focus: c, fstop: 6 }; }, { zm: { preset: 'groundLookUp' } });
  // "The branches slow him down...": he crashes down through the tiers of the big pine, snow bursting
  shot(44.82, 47.0, 'forest', 'forestNight', (tv, u) => { const y = lerp(26, 6, u); const hp = forest.userData.hero.position; const ox = lerp(2.0, 3.4, ease(u)); placeC(nk, V(hp.x + ox, Hf(hp.x, hp.z) + y, hp.z + ox * 0.4), -1.0 + Math.sin(tv * 5) * 0.3, 0.6, 0.4 * Math.sin(tv * 3)); nk.set({ armR: 1.8, armL: 2.2, elbowR: 0.8, elbowL: 0.4, eyeOpen: 0.02, walk: tv, walkAmt: 0.3 });
      forest.userData.tiers.forEach((t, i) => { const ty = 5 + i * 2.2; const k = clamp01(1 - Math.abs(y - ty - 1) / 2.2); t.rotation.z = -0.35 * k; }); doPuff(V(hp.x + ox, Hf(hp.x, hp.z) + y + 1, hp.z + ox * 0.4), (u * 4) % 1, 0.8); },
    (tv, u) => { const hp = forest.userData.hero.position; const ox = lerp(2.0, 3.4, ease(u)); const c = V(hp.x + ox, Hf(hp.x, hp.z) + lerp(26, 6, u), hp.z + ox * 0.4); const p = c.clone().add(V(2.4, 1.0, 0.95)); p.y = Math.max(p.y, Hf(hp.x, hp.z) + 9.5); return { pos: p, look: c, lens: 24, focus: c, fstop: 4, shake: 0.008 }; }, { zm: { preset: 'drift', pan: 0 } });
  // "and he drops into deep, soft snow.": poof
  shot(47.0, 49.9, 'forest', 'forestNight', (tv, u) => { const k = clamp01((tv - 47.55) / 0.35); placeC(nk, lv(LAND.clone().add(V(0, 4, 0.5)), LAND.clone().add(V(0, 0.15, 0)), k), lerp(-1.1, -Math.PI / 2, k), 0.3, 0); nk.set({ armR: 1.6, armL: 1.8, elbowR: 0.5, elbowL: 0.6, eyeOpen: 0.02, knee: 0.3 }); forest.userData.dent.visible = k >= 1; doPuff(LAND, clamp01((tv - 47.85) / 1.3), 0.7); },
    (tv, u) => ({ pos: LAND.clone().add(V(lerp(4.2, 3.6, ease(u)), 1.0, 3.4)), look: LAND.clone().add(V(0, 0.6, 0)), lens: 24, focus: LAND, fstop: 3.5, shake: tv > 47.85 && tv < 48.2 ? 0.02 : 0 }), { zm: { preset: 'pullReveal' } });
  // ===== "He opens his eyes.": lying in the dent, close, eyes open, snow falling
  const lie = (s = {}) => { forest.userData.dent.visible = true; placeC(nk, LAND.clone().add(V(0, 0.12, 0)), -Math.PI / 2 + 0.08, 0.3, 0); nk.set({ armR: 0.9, armL: 1.2, elbowR: 0.3, elbowL: 0.5, ...s }); };
  shot(49.9, 51.5, 'forest', 'forestNight', (tv, u) => lie({ eyeOpen: ease(clamp01((tv - 50.5) / 0.6)) * 1.1, lookY: 0.2, worry: 0.3 }),
    (tv, u) => { const f = face(nk); return { pos: f.clone().add(V(0.2, lerp(1.0, 0.8, ease(u)), 0.35)), look: f, lens: 30, focus: f, fstop: 2.2 }; }, { zm: { preset: 'pushFace' } });
  // "He's alive.": a breath of a smile
  shot(51.5, 52.6, 'forest', 'forestNight', (tv, u) => lie({ eyeOpen: 1.2, mouth: 'open', mouthOpen: 0.2, brow: 0.6, lookY: 0.4 }),
    (tv, u) => { const f = face(nk); return { pos: f.clone().add(V(-0.3, 0.75, 0.25)), look: f, lens: 30, focus: f, fstop: 2.2 }; }, { zm: { preset: 'orbitHero' } });
  // "Not one broken bone.": he sits up and flexes his arms
  const SITP = V(0.9, Hf(0.9, 2.6) - 0.22, 2.6); const sitUp = (tv, s = {}) => { forest.userData.dent.visible = true; place(nk, SITP.x, SITP.y, SITP.z, 0.3); nk.set({ sit: 1, knee: 0.3, blink: blinkAt(tv, 5), ...s }); };
  shot(52.6, 54.1, 'forest', 'forestNight', (tv, u) => sitUp(tv, { armR: 1.4 + 0.5 * Math.sin(tv * 5), armL: 1.4 + 0.5 * Math.sin(tv * 5 + 1), elbowR: 1.2, elbowL: 1.2, lookX: 0.4 * Math.sin(tv * 3), brow: 0.6, mouth: 'open', mouthOpen: 0.2 }),
    (tv, u) => { const f = face(nk); return { pos: front(nk, lerp(2.4, 2.0, ease(u)), 0.6, 0.0), look: f.clone().add(V(0, -0.3, 0)), lens: 26, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pullReveal' } });
  // "Just a twisted knee, cuts and burns.": holding his knee, wincing; smoke wisps off his sleeve
  shot(54.1, 57.5, 'forest', 'forestNight', (tv, u) => sitUp(tv, { knee: 0.9, hunch: 0.3, armR: 0.9, armL: 0.9, elbowR: 1.0, elbowL: 1.0, crossR: 0.3, crossL: 0.3, worry: 1, eyeOpen: 0.5, mouth: 'line', pitch: 0.2 }),
    (tv, u) => { const f = face(nk); return { pos: front(nk, lerp(1.8, 1.5, ease(u)), -0.5, -0.2), look: f.clone().add(V(0, -0.35, 0)), lens: 26, focus: f, fstop: 2.6 }; }, { zm: { preset: 'drift' } });
  // ===== "He can't walk.": he tries to stand and sinks back
  shot(57.5, 58.6, 'forest', 'forestNight', (tv, u) => { const k = bump(u, 0.45, 0.45); place(nk, SITP.x, SITP.y + 0.25 * k, SITP.z, 0.3); nk.set({ sit: 1 - 0.4 * k, knee: 0.6, worry: 1, eyeOpen: 0.6, armR: 0.6, armL: 0.6, elbowR: 0.4 }); },
    (tv, u) => { const c = chest(nk); return { pos: front(nk, 3.0, 1.0, -0.4), look: c, lens: 24, focus: c, fstop: 3.5 }; }, { zm: { preset: 'drift', dir: -1 } });
  // "So he blows his whistle...": close, the whistle at his lips
  shot(58.6, 60.0, 'forest', 'forestNight', (tv, u) => { sitUp(tv, { armR: 2.1, elbowR: 2.3, crossR: 0.55, mouth: 'o', mouthOpen: 0.3, eyeOpen: 0.9, brow: 0.4 }); whistle.visible = true; whistle.position.copy(front(nk, 0.06, -0.02, -0.06)); whistle.rotation.set(Math.PI / 2, 0.3, 0); },
    (tv, u) => { const f = face(nk); return { pos: front(nk, lerp(0.9, 0.7, ease(u)), 0.3, 0.02), look: f.clone().add(V(0, -0.05, 0)), lens: 30, focus: f, fstop: 2.0 }; }, { zm: { preset: 'pushFace' } });
  // "and people from a nearby village find him.": dawn, lanterns through the trees
  shot(60.0, 62.6, 'forest', 'dawn', (tv, u) => { sitUp(tv, { armR: 2.4, elbowR: 0.4, mouth: 'open', mouthOpen: 0.3, brow: 0.6, lookY: 0.1 }); nk.root.rotation.y = 2.4;
      [[v1, -6, -9], [v2, -9, -6], [v3, -4, -11.5]].forEach(([p, x, z], i) => { const k = ease(u); place(p, LAND.x + x * (1 - 0.7 * k), Hf(LAND.x + x * (1 - 0.7 * k), LAND.z + z * (1 - 0.7 * k)), LAND.z + z * (1 - 0.7 * k), 0.6 + i * 0.1); p.set({ walk: tv * 1.4 + i * 0.3, walkAmt: 0.5, armR: 1.1, elbowR: 0.4, mouth: 'open', mouthOpen: 0.2, brow: 0.5 }); lanterns[i].visible = true; lanterns[i].position.copy(p.point('handR')).add(V(0, -0.18, 0)); }); },
    (tv, u) => ({ pos: LAND.clone().add(V(lerp(5.5, 4.8, ease(u)), 1.6, 3.5)), look: LAND.clone().add(V(-4, 0.9, -6)), lens: 22, focus: LAND.clone().add(V(-3, 1, -4)), fstop: 4 }), { zm: { preset: 'pullReveal' } });
  // ===== "But the officers don't believe a word.": office, the officer leans back, arms crossed
  const interview = (tv, s1 = {}, s2 = {}, sN = {}) => { place(o1, 0, 0, -1.1, 0); o1.set({ sit: 1, blink: blinkAt(tv, 7), ...s1 }); place(np, 0, 0, 1.2, Math.PI); np.set({ sit: 1, blink: blinkAt(tv, 8), ...sN }); if (s2) { place(o2, 1.6, 0, -1.6, -0.5); o2.set({ crossR: 0.9, crossL: 0.9, armR: 0.7, armL: 0.7, elbowR: 2.0, elbowL: 2.0, ...s2 }); } };
  shot(62.6, 64.9, 'office', 'office', (tv, u) => interview(tv, { crossR: 0.9, crossL: 0.9, armR: 0.7, armL: 0.7, elbowR: 2.0, elbowL: 2.0, brow: -0.5, mouth: 'line', pitch: -0.1 }, { brow: -0.4 }, { brow: 0.5, mouth: 'open', mouthOpen: 0.3, talk: tv }),
    (tv, u) => { const f = face(o1); return { pos: lv(V(-1.4, 1.5, 2.4), V(-1.1, 1.45, 2.0), ease(u)), look: f.clone().add(V(0, -0.2, 0)), lens: 24, focus: f, fstop: 3 }; }, { zm: { preset: 'drift' } });
  // "No parachute?": the officer leans in, eyebrow up
  shot(64.9, 66.1, 'office', 'office', (tv, u) => interview(tv, { pitch: 0.15, brow: 0.9, worry: -0.3, mouth: 'open', mouthOpen: 0.3, talk: tv, armR: 0.9, elbowR: 1.2, crossR: 0.3 }, null),
    (tv, u) => { const f = face(o1); return { pos: front(o1, lerp(1.0, 0.8, ease(u)), 0.25, 0.0), look: f, lens: 30, focus: f, fstop: 2.2 }; }, { zm: { preset: 'crashFace' } });
  // "Impossible.": the second officer shakes his head with a laugh
  shot(66.1, 67.6, 'office', 'office', (tv, u) => interview(tv, { brow: -0.3 }, { yaw: 0.3 * Math.sin(tv * 9), mouth: 'open', mouthOpen: 0.5, brow: 0.6, eyeOpen: 0.5 }),
    (tv, u) => { const f = face(o2); return { pos: front(o2, lerp(1.2, 1.0, ease(u)), -0.3, 0.0), look: f, lens: 30, focus: f, fstop: 2.2 }; }, { zm: { preset: 'whipTo' } });
  // ===== "So they check the wreck of his plane.": the wreck in the snow, smoke, the officers walking in
  shot(67.6, 69.4, 'wreck', 'snowDay', (tv, u) => { [[o1, -8, 10], [o2, -9.5, 11.5]].forEach(([p, x, z], i) => { const k = ease(u); place(p, x + 6 * k, 0, z - 6 * k, Math.PI * 0.8); p.set({ walk: tv * 1.6 + i * 0.4, walkAmt: 0.6, lookX: 0.2 }); }); },
    (tv, u) => ({ pos: lv(V(-14, 3.2, 18), V(-12.5, 2.8, 15.5), ease(u)), look: V(0, 1.5, 0), lens: 22, focus: V(-4, 1, 6), fstop: 5.6 }), { zm: { preset: 'pullReveal' } });
  // "And there it is.": push in on a black lump in the snow
  shot(69.4, 70.5, 'wreck', 'snowDay', (tv, u) => { place(o1, 1.2, 0, 2.6, 2.4); o1.set({ hunch: 0.5, pitch: 0.5, armR: 1.2, elbowR: 0.2, crossR: 0.2, lookY: -0.6 }); },
    (tv, u) => { const p = wreck.userData.packPos; return { pos: lv(p.clone().add(V(2.4, 1.6, 2.4)), p.clone().add(V(1.4, 1.0, 1.4)), ease(u)), look: p, lens: 24, focus: p, fstop: 3 }; }, { zm: { preset: 'pushFace' } });
  // "What's left of his parachute.": close on the burned pack, the ripcord handle still stowed
  shot(70.5, 72.3, 'wreck', 'snowDay', (tv, u) => { },
    (tv, u) => { const p = wreck.userData.packPos; return { pos: p.clone().add(V(lerp(0.75, 0.6, ease(u)), 0.45, 0.55)), look: p.clone().add(V(0, 0.05, 0)), lens: 30, focus: p, fstop: 2.4 }; }, { zm: { preset: 'drift' } });
  // "Burned.": the officer lifts it up
  shot(72.3, 73.6, 'wreck', 'snowDay', (tv, u) => { place(o1, 1.6, 0, 2.4, 2.6); o1.set({ armR: lerp(1.0, 1.6, ease(u)), elbowR: 0.9, crossR: 0.2, lookX: -0.2, lookY: -0.1, brow: 0.7, mouth: 'o', mouthOpen: 0.4 }); const hp = o1.point('handR'); wreck.userData.pack.position.copy(hp).add(V(0, -0.08, 0.05)); },
    (tv, u) => { const f = face(o1); return { pos: front(o1, lerp(2.0, 1.6, ease(u)), 0.5, -0.2), look: lv(f, o1.point('handR'), 0.5), lens: 26, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // ===== "Every word was true.": back in the office, the officer nods; Nick smiles
  shot(73.6, 75.8, 'office', 'office', (tv, u) => interview(tv, { pitch: 0.1 * Math.sin(tv * 6) * bump(u, 0.3, 0.3), brow: 0.5, mouth: 'line' }, { brow: 0.4 }, { mouth: 'open', mouthOpen: 0.25, brow: 0.6 }),
    (tv, u) => { const f = face(np); return { pos: front(np, lerp(1.3, 1.0, ease(u)), 0.35, -0.05), look: f, lens: 28, focus: f, fstop: 2.4 }; }, { zm: { preset: 'pullReveal', dolly: 0, crane: 0 } });
  // "And the twist?": the officer pulls a paper toward him, pen in hand
  shot(75.8, 77.5, 'office', 'office', (tv, u) => { interview(tv, { pitch: 0.35, armR: 1.0, elbowR: 1.3, crossR: 0.35, lookY: -0.6 }, null, {}); cert.visible = true; cert.position.set(0, 0.84, 0.05); cert.rotation.set(-Math.PI / 2, 0, Math.PI); cert.scale.setScalar(0.5); cert.userData.stamp(0); },
    (tv, u) => ({ pos: lv(V(1.3, 1.9, -1.9), V(1.0, 1.75, -1.6), ease(u)), look: V(0, 0.84, 0.0), lens: 24, focus: V(0, 0.84, 0), fstop: 3 }), { zm: { preset: 'drift' } });
  // "The Germans gave him a certificate...": top-down, the stamp lands
  shot(77.5, 79.5, 'office', 'office', (tv, u) => { interview(tv, {}, null, {}); cert.visible = true; cert.position.set(0, 0.84, 0.05); cert.rotation.set(-Math.PI / 2, 0, 0); cert.scale.setScalar(0.5); cert.userData.stamp(ease(clamp01((tv - 78.4) / 0.15))); flashW = 0.15 * bump(tv, 78.55, 0.1); },
    (tv, u) => ({ pos: V(0.02, lerp(1.75, 1.6, ease(u)), 0.12), look: V(0, 0.84, 0.05), lens: 30, focus: V(0, 0.84, 0.05), fstop: 4, shake: tv > 78.55 && tv < 78.8 ? 0.012 : 0 }), { zm: { preset: 'topDownSpin' } });
  // "...saying it really happened.": he holds it up, grinning
  shot(79.5, 81.5, 'office', 'office', (tv, u) => { place(np, 0, 0, 1.2, Math.PI); np.set({ sit: 1, armR: 0.75, armL: 0.75, elbowR: 1.5, elbowL: 1.5, crossR: 0.4, crossL: 0.4, mouth: 'open', mouthOpen: 0.4, brow: 0.8, eyeOpen: 1.1, blink: blinkAt(tv, 9) }); place(o1, 0, 0, -1.1, 0); o1.set({ sit: 1, brow: 0.3 });
      cert.visible = true; cert.userData.stamp(1); cert.scale.setScalar(0.3); cert.position.copy(np.point('handR').lerp(np.point('handL'), 0.5)).add(V(0, -0.16, -0.12)); cert.rotation.set(0.25, Math.PI, 0); o1.root.visible = false; },
    (tv, u) => { const f = face(np); return { pos: V(f.x, f.y + 0.08, lerp(-1.0, -0.8, ease(u))), look: f.clone().add(V(0, -0.24, 0)), lens: 28, focus: f, fstop: 3 }; }, { zm: { preset: 'pushFace', dolly: 0 } });
  // ===== "Would you have jumped? Tell me below.": dawn forest, he looks up at the sky
  shot(81.5, 84.3, 'forest', 'dawn', (tv, u) => { sitUp(tv, { lookY: 0.6, pitch: 0.3, mouth: 'open', mouthOpen: 0.15, brow: 0.5 }); nk.root.rotation.y = 0.6; },
    (tv, u) => { const f = face(nk); return { pos: front(nk, lerp(2.4, 1.9, ease(u)), -0.7, -0.2), look: f.clone().add(V(0, -0.35, 0)), lens: 24, focus: f, fstop: 2.8 }; }, { zm: { preset: 'pullReveal' } });
  // "Because this is the true story of...": back out of the burning plane (loops to frame 0)
  shot(84.3, 120, 'sky', 'nightFire', (tv) => hook(tv, 0.15 * clamp01((tv - 84.3) / 3.1)), (tv) => hookCam(0.15 * clamp01((tv - 84.3) / 3.1), 0), { zm: 'still' });

  // ---- RE-HOOK inserts (virtual times 300+, mapped from the new timeline by n2o) ----
  const IA = EDL.find((e) => e.shot === 'A'), IB = EDL.find((e) => e.shot === 'B');
  // A "A fall like that should kill anyone. Wait till you see what saves him.": the tiny falling figure, the camera pulls far back
  shot(IA.vs, IA.vs + IA.d, 'fall', 'fall', (tv, u) => { fly(tv, 10); bomber.visible = false; placeC(nk, V(0, 0, 0), -1.3, 0.3, 0.3 * Math.sin(tv * 1.5)); nk.set({ ...FALLPOSE, ...flail(tv) }); streaks.visible = true; },
    (tv, u) => { const c = chest(nk); const k = ease(u); return { pos: c.clone().add(V(lerp(2.0, 7, k), lerp(1.8, 11, k), lerp(3.0, 13, k))), look: c.clone().add(V(0, -lerp(0.3, 3, k), 0)), lens: 24, focus: c, fstop: 5 }; }, { zm: { preset: 'drift' } });
  // B "How do you prove a fall nobody should survive?": across the table, slow push in on him, the officers waiting
  shot(IB.vs, IB.vs + IB.d, 'office', 'office', (tv, u) => interview(tv, { crossR: 0.9, crossL: 0.9, armR: 0.7, armL: 0.7, elbowR: 2.0, elbowL: 2.0, brow: -0.5, mouth: 'line' }, { brow: -0.4 }, { worry: 0.7, brow: 0.6, lookY: -0.15, mouth: 'line', eyeOpen: 1.0 }),
    (tv, u) => { const f = face(np); return { pos: front(np, lerp(1.6, 1.15, ease(u)), 0.35, 0.05), look: f.clone().add(V(0, -0.05, 0)), lens: 28, focus: f, fstop: 2.4 }; }, { zm: { preset: 'drift' } });

  const CUTS = S.slice(1).filter((s) => s.s < 200).map((s) => o2n(s.s + O, 'start')).concat(EDL.filter((e) => e.type === 'ins').map((e) => o2n(e.at, 'end')));
  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }

  let curLight = null;
  function applyLight(name) {
    const Lt = LIGHTS[name]; curLight = Lt;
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
    bomber.visible = true; bomber.position.set(0, 0, 0); bomber.rotation.set(0, 0, 0); bomber.userData.turret.rotation.y = 0; bomber.userData.doors.userData.open(0);
    fighter.visible = false; others.forEach((b) => { b.visible = false; });
    nsky.userData.tracers.forEach((m) => { m.visible = false; });
    tin.userData.doors.userData.open(0); forest.userData.tiers.forEach((t) => { t.rotation.z = 0; }); forest.userData.dent.visible = false;
    lanterns.forEach((l) => { l.visible = false; }); whistle.visible = false; puff.visible = false; streaks.visible = false; cert.visible = false;
    wreck.userData.pack.position.copy(wreck.userData.packPos);
    fireK = 0; fade = 0; flashW = 0;
    applyLight(sh.light);
    sh.cast(tv, u);
    bomber.userData.fire.update(t, fireK); tin.userData.fire.update(t, sh.set === 'turret' ? fireK : 0);
    wreck.userData.update(t);
    nsky.visible = nsky.visible || (sh.set === 'forest' && !!curLight.stars);
    if (streaks.visible) { const c = chest(nk); streaks.position.copy(c); streaks.children.forEach((m) => { const y = ((m.userData.p.y + t * 45) % 30) - 15; m.position.set(m.userData.p.x, y, m.userData.p.z); }); }

    // camera + Zelva layer (push-in, diagonal pan/tilt, slow roll, handheld)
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
    nsky.position.set(camera.position.x, sh.set === 'forest' ? 0 : 0, camera.position.z * 0);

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
  return { renderAt, DURATION: NEW_DUR, W, H, shots: S.map((s) => { if (s.s >= 200) { const e = EDL.find((x) => x.vs === s.s); const a = o2n(e.at, 'end'); return [a, a + e.d]; } return [o2n(s.s + O, 'start'), o2n(s.e + O, 'end')]; }), dbg: { camera, scene } };
}
