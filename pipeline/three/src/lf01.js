// LONG-FORM 1 (16:9, ~10 min): "His Partner Cut the Rope... and He Survived Anyway". Joe Simpson (25) and Simon Yates (21),
// Siula Grande, Cordillera Huayhuash, Peru, June 1985: the first ascent of the west face; on the way down Joe breaks his right
// leg; Simon lowers him with two ropes tied into one (about 300 ft), from a seat dug in the snow; in the storm and the dark Joe
// goes over an ice cliff and hangs in the air; Simon holds him for more than an hour, is pulled toward the edge and cuts the
// rope; Joe falls into a crevasse, lands on a snow bridge, cannot climb up, lowers himself DEEPER and finds a slope up to the
// light; for nearly four days he crawls and hops across the glacier and the moraine with no food and almost no water; at
// base camp Simon has told Richard Hawking that Joe is dead, they burn his clothes and get ready to leave; on the last night
// Joe shouts "Simon!" and they find him. Six operations, he climbed again, wrote the book; Joe always defended Simon.
// Facts: Shorts brain/lf01-joe-simpson-facts.md. Script: episodes/lf01-joe-simpson/script.txt (Fenrir, emotional).
// Owner rules: no gore (the broken leg is never shown: the fall, his face, the leg dragging), Simon is never a villain, no
// logos, no flags, no faces in ice or clouds, no film look or film title, IK hands, motion in every shot, text inside frame.
// TIMING: every shot starts on a script LINE (found by a piece of its text), so the shots follow whatever voice is rendered:
// the line's first word start (words.json) is the cut. Before the voice exists, render with an estimated words file.
import * as THREE from 'three';
import { luckInit, V, ease, lerp, lv, clamp01, TENSE, CALM, JOY, SHOCK } from './luck_base.js';
import { makeHosp20 } from './sets_ep20.js';
import { makeBlizzard } from './sets_ep27.js';
import { makeCamp, BC, makeFace, WF, makeSummit, SU, makeDescent, DS, makeCrevasse, CV, makeGlacier, GL, makeMoraine, MO, makeStudy, ST, makeAxe } from './sets_lf01.js';
import { tmesh, G, rbox } from './toon.js';
import { put } from './sets_ep3.js';

const W = 1920, H = 1080;
const L = (o) => ({ tint: [1, 1, 1], ...o });
const LIGHTS = {
  valley: L({ key: [0.6, 0.6, 0.4], keyC: [1, 0.95, 0.84], shade: [0.56, 0.6, 0.74], rim: [1, 0.9, 0.74], fog: '#dfe4e8', dens: 0.0007, sky: ['#eef2f2', '#8fb8dc', '#2f6aa8'], sun: [0.6, 0.45, -0.6] }),
  face: L({ key: [0.5, 0.7, 0.5], keyC: [1, 0.97, 0.92], shade: [0.56, 0.66, 0.84], rim: [1, 0.95, 0.88], fog: '#d8e4f0', dens: 0.0006, sky: ['#eaf2fa', '#6aa0d8', '#163a78'], sun: [0.5, 0.5, 0.6] }),
  faceDusk: L({ key: [-0.6, 0.3, 0.5], keyC: [1, 0.78, 0.6], shade: [0.42, 0.44, 0.64], rim: [1, 0.74, 0.55], fog: '#c8b8c4', dens: 0.0008, sky: ['#f4b890', '#9a8ab0', '#2e3a6a'], sun: [-0.6, 0.12, 0.6] }),
  dawn: L({ key: [0.7, 0.35, 0.45], keyC: [1, 0.86, 0.7], shade: [0.5, 0.56, 0.74], rim: [1, 0.84, 0.64], fog: '#d8d4e0', dens: 0.0006, sky: ['#f6d4b0', '#8eb2da', '#1e3e7a'], sun: [0.7, 0.18, -0.5] }),
  peak: L({ key: [0.45, 0.8, 0.35], keyC: [1, 0.97, 0.92], shade: [0.56, 0.64, 0.82], rim: [1, 0.95, 0.88], fog: '#d4e0ee', dens: 0.0005, sky: ['#e8f0f8', '#6aa0d8', '#163a78'], sun: [0.5, 0.5, -0.6] }),
  gather: L({ key: [0.4, 0.6, 0.5], keyC: [0.8, 0.8, 0.84], shade: [0.4, 0.44, 0.54], rim: [0.8, 0.84, 0.92], fog: '#8a94a2', dens: 0.004, sky: ['#a4acb8', '#646e7e', '#2e3644'], sun: [0, -1, 0] }),
  storm: L({ key: [0.3, 1, 0.2], keyC: [0.6, 0.66, 0.76], shade: [0.24, 0.27, 0.36], rim: [0.62, 0.72, 0.92], fog: '#4a5462', dens: 0.03, sky: ['#5a6472', '#3a4250', '#1a2028'], sun: [0, -1, 0] }),
  dusk: L({ key: [-0.5, 0.4, 0.6], keyC: [0.9, 0.72, 0.62], shade: [0.3, 0.32, 0.46], rim: [0.9, 0.7, 0.6], fog: '#5a5a6a', dens: 0.012, sky: ['#9a7a7a', '#4a4a62', '#1a1e30'], sun: [0, -1, 0] }),
  night: L({ key: [-0.3, 0.8, 0.4], keyC: [0.42, 0.48, 0.66], shade: [0.12, 0.15, 0.25], rim: [0.5, 0.62, 0.9], fog: '#141c2a', dens: 0.03, sky: ['#222c3c', '#141c2a', '#080c16'], sun: [0, -1, 0] }),
  crevNight: L({ key: [0.1, 1, 0.3], keyC: [0.5, 0.66, 0.86], shade: [0.1, 0.18, 0.32], rim: [0.5, 0.8, 1], fog: '#0e1a2c', dens: 0.045, tint: [0.9, 1, 1.1], clear: '#0a1220' }),
  crevDay: L({ key: [0.1, 1, -0.6], keyC: [0.7, 0.88, 1], shade: [0.24, 0.42, 0.6], rim: [0.7, 0.92, 1], fog: '#2a5a7a', dens: 0.03, tint: [0.92, 1, 1.06], clear: '#1a3a54' }),
  glacier: L({ key: [0.4, 0.85, 0.3], keyC: [1, 0.98, 0.94], shade: [0.6, 0.68, 0.84], rim: [1, 0.96, 0.9], fog: '#dce6f0', dens: 0.0012, sky: ['#eef4fa', '#8ab8e8', '#2a5aa0'], sun: [0.4, 0.6, -0.6] }),
  rocks: L({ key: [0.6, 0.6, 0.5], keyC: [1, 0.92, 0.8], shade: [0.5, 0.5, 0.62], rim: [1, 0.88, 0.7], fog: '#d4ccc4', dens: 0.0016, sky: ['#f0e6d8', '#a8bcd2', '#4a6a9a'], sun: [0.6, 0.35, 0.6] }),
  late: L({ key: [-0.6, 0.4, 0.5], keyC: [1, 0.82, 0.64], shade: [0.42, 0.44, 0.6], rim: [1, 0.8, 0.6], fog: '#c4b4b0', dens: 0.002, sky: ['#f0c49a', '#9a9ab8', '#3a4a78'], sun: [-0.6, 0.2, 0.5] }),
  campDusk: L({ key: [-0.5, 0.45, 0.6], keyC: [0.96, 0.76, 0.6], shade: [0.36, 0.36, 0.5], rim: [1, 0.76, 0.56], fog: '#8a7a80', dens: 0.004, sky: ['#d49a7a', '#6a6a8a', '#202a48'], sun: [-0.6, 0.08, 0.5] }),
  campNight: L({ key: [0.5, 0.6, 0.6], keyC: [0.5, 0.42, 0.4], shade: [0.1, 0.12, 0.2], rim: [0.45, 0.56, 0.86], fog: '#121a28', dens: 0.014, sky: ['#222c3c', '#141c2a', '#080c16'], sun: [0, -1, 0] }),
  moon: L({ key: [-0.3, 0.8, 0.4], keyC: [0.82, 0.88, 1.0], shade: [0.34, 0.38, 0.52], rim: [0.6, 0.74, 1.0], fog: '#2c3a54', dens: 0.004, sky: ['#3a4a66', '#222c40', '#0c1220'], sun: [0, -1, 0] }),
  sunset: L({ key: [-0.7, 0.3, 0.4], keyC: [1, 0.8, 0.56], shade: [0.46, 0.42, 0.6], rim: [1, 0.78, 0.5], fog: '#e4c4a4', dens: 0.0006, sky: ['#f8c890', '#d89a90', '#4a4a80'], sun: [-0.7, 0.1, 0.4] }),
  hosp: L({ key: [0.6, 0.8, -0.4], keyC: [1, 0.98, 0.92], shade: [0.62, 0.68, 0.72], rim: [1, 0.96, 0.88], fog: '#e2ecea', dens: 0.01, sky: ['#f2f4ee', '#b8d8ea', '#5a96cc'], sun: [0.6, 0.5, -0.7] }),
  study: L({ key: [0.3, 0.8, 0.6], keyC: [1, 0.92, 0.78], shade: [0.56, 0.52, 0.54], rim: [1, 0.9, 0.72], fog: '#e8dcc4', dens: 0.02, tint: [1.02, 1, 0.96], clear: '#e8dcc4' }),
};
const LIGHT_KEYS = Object.keys(LIGHTS);
// a light that changes during the shot (day -> night -> day): blend two presets
const mixL = (a, b, k) => { const A = LIGHTS[a], B = LIGHTS[b], m = (x, y) => (Array.isArray(x) ? x.map((v, i) => (typeof v === 'number' ? lerp(v, y[i], k) : k < 0.5 ? v : y[i])) : typeof x === 'number' ? lerp(x, y, k) : k < 0.5 ? x : y); const o = {}; for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) o[key] = A[key] !== undefined && B[key] !== undefined ? m(A[key], B[key]) : (k < 0.5 ? A[key] : B[key]); return o; };

export async function init(canvasEl, words) {
  // ---------- the script -> voice times: a shot key is the exact start of a sentence (or part of one) ----------
  const txt = await (await fetch('/episodes/lf01-joe-simpson/script.txt')).text();
  const TOK = txt.split(/\s+/).filter(Boolean);
  const wi = (k) => Math.min(words.length - 1, Math.round((k * words.length) / TOK.length));
  // key = the words the shot starts on; 'text@2' = the second place they occur. The span runs to the end of that sentence
  // (or of the key, if the key is longer), so frac 0.5 = half way through the sentence.
  const find = (key) => {
    const [k, n] = key.split('@'); const kt = k.split(/\s+/).filter(Boolean); let hit = 0;
    for (let i = 0; i + kt.length <= TOK.length; i++) {
      if (kt.every((w, j) => (j === kt.length - 1 ? TOK[i + j].startsWith(w) : TOK[i + j] === w)) && ++hit === (+n || 1)) {
        let e = i + kt.length - 1; while (e < TOK.length - 1 && !/[.!?]["']?$/.test(TOK[e])) e++;
        return [i, e];
      }
    }
    throw new Error('lf01: the script has no words: ' + key);
  };
  const at = (key, frac = 0) => { const [i, e] = find(key), s0 = words[wi(i)].s, e0 = words[wi(e)].e; return s0 + (e0 - s0) * frac; };
  const DURATION = words[words.length - 1].e + 3.2;

  const ctx = await luckInit(canvasEl, words, { W, H, DURATION });
  const { K, O, place, face, fwdOf, rightOf, front, rel, stand, kneel, blinkAt } = ctx;

  // ---------- sets ----------
  const camp = makeCamp(), wall = makeFace(), top = makeSummit(), desc = makeDescent(), crev = makeCrevasse(), glac = makeGlacier(), mor = makeMoraine(), study = makeStudy(), hosp = makeHosp20();
  const SETS = { camp, wall, top, desc, crev, glac, mor, study, hosp };
  Object.values(SETS).forEach((g) => ctx.scene.add(g));
  const BU = camp.userData, WU = wall.userData, TU = top.userData, CU = crev.userData, GU = glac.userData, MU = mor.userData, SU2 = study.userData, HU = hosp.userData;
  const snow = makeBlizzard(900); ctx.scene.add(snow);

  // ---------- props: the rope, the second rope (coils), the knife, Joe's axe, snow crumbs ----------
  const ROPE_C = '#d8452f', ROPE_C2 = '#3a7ab8';
  const ropeMat = (c) => tmesh(new THREE.BufferGeometry(), c, { outline: 0.25 });
  const mkRope = (c) => { const g = new THREE.Group(); g.userData.m = null; g.userData.c = c; return g; };
  const ropeA = mkRope(ROPE_C), ropeB = mkRope(ROPE_C);
  const setRope = (r, pts, rad = 0.016) => {
    r.visible = true; if (r.userData.m) { r.remove(r.userData.m); r.userData.m.children.forEach((c) => c.geometry && c.geometry.dispose()); }
    const curve = new THREE.CatmullRomCurve3(pts); const m = tmesh(new THREE.TubeGeometry(curve, Math.max(24, pts.length * 10), rad, 6, false), r.userData.c, { outline: 0.25 }); r.add(m); r.userData.m = m;
  };
  void ropeMat;
  const coils = new THREE.Group();
  for (const [x, c] of [[-0.35, ROPE_C], [0.35, ROPE_C2]]) for (let i = 0; i < 5; i++) put(coils, tmesh(G.torus(0.24 - i * 0.012, 0.022), c, { outline: 0.4 }), x, 0.025 + i * 0.035, 0, Math.PI / 2, 0, i * 0.4, 1, 1, 0.6);
  const knot = new THREE.Group(); put(knot, tmesh(G.torus(0.04, 0.02), ROPE_C, { outline: 0.4 }), -0.03, 0, 0, 0, 0.6, 0); put(knot, tmesh(G.torus(0.04, 0.02), ROPE_C2, { outline: 0.4 }), 0.03, 0, 0, 0, -0.6, 0);
  const knife = new THREE.Group(); put(knife, tmesh(rbox(0.024, 0.11, 0.02, 0.008), '#5a3a24', { outline: 0.5 }), 0, 0, 0); const blade = put(knife, tmesh(G.box(0.006, 0.08, 0.018), '#c8ccd4', { outline: 0.4 }), 0, 0.09, 0.002);
  const axeJ = makeAxe(), axeS = makeAxe();
  const crumbs = new THREE.Group(); const CR = []; for (let i = 0; i < 16; i++) { const m = tmesh(G.sphere(0.04 + (i % 4) * 0.02, 10, 8), '#f2f6fa', { outline: 0.5 }); crumbs.add(m); CR.push([m, (i * 0.37) % 1, ((i * 0.61) % 1) - 0.5]); }
  const boulder = tmesh(new THREE.DodecahedronGeometry(1), '#7a7068', { outline: 0.8 }); boulder.scale.set(0.95, 0.7, 0.85);
  const snowCave = new THREE.Group(); { put(snowCave, tmesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#e9eef6', { outline: 0.7 }), 0, 0, 0); const hole = tmesh(new THREE.SphereGeometry(1, 16, 10), '#141a2a', { outline: 0 }); hole.name = 'hole'; put(snowCave, hole, 0, 0.32, 0.93, -0.35, 0, 0); snowCave.scale.set(0.75, 0.6, 0.65); }
  const cord = tmesh(new THREE.TorusGeometry(0.07, 0.012, 6, 16), '#e0702a', { outline: 0.4 });
  const mule = new THREE.Group(); { const M = '#6e5646', D = '#3e3028', cap = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10);
    const body = tmesh(cap(0.27, 0.72), M, { outline: 0.8 }); body.rotation.x = Math.PI / 2; body.position.set(0, 0.98, 0); mule.add(body);
    const pad = tmesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), '#8a2e2a', { outline: 0.5 }); pad.position.set(0, 1.25, -0.05); mule.add(pad);
    const back = new THREE.Object3D(); back.position.set(0, 1.29, -0.05); mule.add(back);
    const neck = tmesh(cap(0.12, 0.36), M, { outline: 0.6 }); neck.position.set(0, 1.27, 0.55); neck.rotation.x = 0.75; mule.add(neck);
    const head = new THREE.Group(); head.position.set(0, 1.48, 0.72); mule.add(head);
    const hm = tmesh(cap(0.1, 0.3), M, { outline: 0.6 }); hm.rotation.x = 1.95; hm.position.set(0, -0.05, 0.12); head.add(hm);
    [-1, 1].forEach((sd) => { const e = tmesh(cap(0.035, 0.2), M, { outline: 0.4 }); e.position.set(sd * 0.07, 0.14, -0.02); e.rotation.z = -sd * 0.35; head.add(e); });
    const tail = tmesh(cap(0.03, 0.4), D, { outline: 0.3 }); tail.position.set(0, 0.88, -0.62); tail.rotation.x = -0.3; mule.add(tail);
    const legs = []; [[0.15, 0.42], [-0.15, 0.42], [0.15, -0.42], [-0.15, -0.42]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0.85, z); const l = tmesh(cap(0.055, 0.62), M, { outline: 0.5 }); l.position.y = -0.42; g.add(l); const h = tmesh(cap(0.06, 0.02), D, { outline: 0.4 }); h.position.y = -0.8; g.add(h); mule.add(g); legs.push(g); });
    mule.userData = { legs, head, back }; }
  const PROPS = [ropeA, ropeB, coils, knot, knife, axeJ, axeS, crumbs, boulder, snowCave, cord, mule];
  PROPS.forEach((p) => ctx.scene.add(p));

  // ---------- people ----------
  const joe = ctx.person('joe', 'mate', { shirt: '#d8c8a0', jacket: '#c8342a', trousers: '#3a4a6a', shoes: '#4a3a2a', boots: true, hair: '#8a6440', age: 0.1 });
  const simon = ctx.person('simon', 'mate', { shirt: '#d8d0c0', jacket: '#2f56a8', trousers: '#3a3a44', shoes: '#3a2a22', boots: true, hair: '#2a2024', age: 0.0 });
  const rich = ctx.person('rich', 'mate', { shirt: '#d8c8a0', jacket: '#5a7a4a', trousers: '#6a5a44', shoes: '#4a3424', boots: true, hair: '#a0703a', age: 0.1 });
  const joeH = ctx.person('joeH', 'mate', { shirt: '#a8c8d0', trousers: '#a8c8d0', jacket: null, shoes: '#e8e4da', boots: false, hair: '#8a6440', age: 0.1 }); // hospital gown
  const joeS = ctx.person('joeS', 'mate', { shirt: '#d8d0c0', trousers: '#4a4a52', jacket: '#7a5a3a', shoes: '#3a2a22', boots: false, hair: '#8a6440', age: 0.25 }); // at home, writing
  // climbing helmets (no logos): Joe white, Simon yellow; Richard's wool beanie
  const helm = (p, c) => { const h = new THREE.Group(); p.head.add(h); h.position.set(0, 0.17, -0.005); h.rotation.x = 0.14; put(h, tmesh(G.sphere(0.186, 28, 16, 0, Math.PI * 2, 0, 1.25), c, { outline: 1 }), 0, 0.025, 0, 0, 0, 0, 1.02, 1.0, 1.06); put(h, tmesh(G.torus(0.177, 0.01), '#2a2a30', { outline: 0.3 }), 0, 0.083, 0, Math.PI / 2, 0, 0, 1.02, 1.06, 1); for (const s of [-1, 1]) put(h, tmesh(G.box(0.01, 0.17, 0.01), '#2a2a30', { outline: 0.2 }), s * 0.168, 0.0, 0.01, 0, 0, s * 0.08); return h; };
  const HELM = { joe: helm(joe, '#f2efe8'), simon: helm(simon, '#e8b830') };
  { const h = new THREE.Group(); rich.head.add(h); h.position.set(0, 0.17, -0.005); h.rotation.x = 0.18; put(h, tmesh(G.sphere(0.178, 26, 14, 0, Math.PI * 2, 0, 1.3), '#8a3a3a', { outline: 1 }), 0, 0.0, 0, 0, 0, 0, 1.03, 1.05, 1.05); put(h, tmesh(G.torus(0.172, 0.03), '#8a3a3a', { outline: 0.6 }), 0, 0.047, 0, Math.PI / 2, 0, 0, 1.03, 1.06, 1); }
  // gloves: a dark glove on each hand (found in the rig by its wrist position)
  const findHand = (p, side) => { p.root.updateMatrixWorld(true); const w = p.point('hand' + side); let f = null; p.root.traverse((o) => { if (f || o === p.root) return; const v = new THREE.Vector3(); o.getWorldPosition(v); if (v.distanceTo(w) < 1e-5) f = o; }); return f; };
  const gloves = (p, c) => { const out = []; for (const side of ['R', 'L']) { const hnd = findHand(p, side); if (!hnd) continue; const m = new THREE.Group(); hnd.add(m); put(m, tmesh(rbox(0.1, 0.13, 0.075, 0.032), c, { outline: 0.6 }), 0, -0.055, 0.005); put(m, tmesh(G.cyl(0.056, 0.06, 0.07, 14), c, { outline: 0.5 }), 0, 0.02, 0); out.push(m); } return out; };
  const GLOVES = { joe: gloves(joe, '#2a2a30'), simon: gloves(simon, '#2a2a30') };
  // Joe's watch (the 20-minute game on the moraine): a strap round the left cuff + a pale face on top of the wrist
  const watch = new THREE.Group(); { const el = findHand(joe, 'L').parent; el.add(watch); watch.position.set(0, -0.185, 0); watch.scale.setScalar(1.5); put(watch, tmesh(G.torus(0.058, 0.011), '#1c1c22', { outline: 0.3 }), 0, 0, 0, Math.PI / 2, 0, 0); put(watch, tmesh(G.cyl(0.03, 0.03, 0.016, 18), '#e8e2d0', { outline: 0.6 }), 0, 0, 0.062, Math.PI / 2, 0, 0); put(watch, tmesh(G.box(0.004, 0.022, 0.004), '#1c1c22', { outline: 0 }), 0, 0.007, 0.071); watch.visible = false; }
  // big packs (the approach, the face, the summit)
  const packOn = (p, c) => { const k = new THREE.Group(); p.root.add(k); place(p, 0, 0, 0, 0); p.set({}); const cp = p.root.worldToLocal(p.point('chest')); k.position.set(0, cp.y - 0.15, cp.z - 0.3); put(k, tmesh(rbox(0.38, 0.62, 0.24, 0.07), c, { outline: 0.8 }), 0, 0, 0); put(k, tmesh(rbox(0.32, 0.12, 0.22, 0.04), '#2a2a30', { outline: 0.6 }), 0, 0.36, 0.0); put(k, tmesh(G.cyl(0.07, 0.07, 0.4, 12), '#e8e0cc', { outline: 0.5 }), 0, -0.34, 0.02, 0, 0, Math.PI / 2); return k; };
  const PACK = { joe: packOn(joe, '#3a4a6a'), simon: packOn(simon, '#5a3a3a') };
  const MOUNTAIN_SETS = ['wall', 'top', 'desc', 'crev', 'glac', 'mor'];

  // ---------- helpers ----------
  const camAt = (pos, look, lens = 30, fstop = 4, focus = null, extra = {}) => ({ pos, look, lens, focus: focus || look, fstop, ...extra });
  const camFace = (p, d, side = 0, up = 0, lens = 40, fstop = 2.8, lookUp = 0, extra = {}) => { const f = face(p); return { pos: front(p, d, side, up), look: f.clone().add(V(0, lookUp, 0)), lens, focus: f, fstop, ...extra }; };
  // two people: camera on the perpendicular of the line between their faces (never behind one of them)
  const twoShot = (a, b, d = 2.4, up = 0.3, sgn = 1, lens = 32, fstop = 3.5, extra = {}) => { const fa = face(a), fb = face(b), m = lv(fa, fb, 0.5), dir = fb.clone().sub(fa); dir.y = 0; dir.normalize(); const perp = V(-dir.z, 0, dir.x).multiplyScalar(sgn); return camAt(m.clone().addScaledVector(perp, d).add(V(0, up, 0)), m.clone().add(V(0, -0.12, 0)), lens, fstop, m, extra); };
  // Simon in his snow seat: face + waist in frame, from his front-right
  const seatCam = (extra = {}, d = 1.8, side = 0.8) => { const M = lv(K.sw, face(simon), 0.5); return camAt(M.clone().addScaledVector(fwdOf(simon), d).addScaledVector(rightOf(simon), side).add(V(0, 0.15, 0)), M, 32, 3.5, M, extra); };
  const gBC = BC.h, gWF = WF.h, gSU = SU.h, gDS = DS.h, gGL = GL.h, gMO = MO.h, flat = () => 0;
  const blow = (tv, k, dir = V(1, -0.15, 0.4)) => { K.snow = [tv, k, dir]; };
  const waist = (p) => p.point('waist');
  const hands = (p, R, Lf, o = {}) => { p.set({ handR: o.hR || 'grip', handL: o.hL || 'grip' }); if (R) p.reach('R', R, { fixed: o.fixed !== false, quiet: true }); if (Lf) p.reach('L', Lf, { fixed: o.fixed !== false, quiet: true }); };
  const brokenLeg = (p, hip = 0.25, knee = 0.08) => { K.legs = K.legs || []; K.legs.push([p, hip, knee]); }; // the right leg stays straight (applied last)
  // a rope that lies on the ground between two points (pts sampled, kept above the ground)
  const ropeOn = (A, B, gfn, n = 10, lift = 0.035) => { const pts = []; for (let i = 0; i <= n; i++) { const p = lv(A, B, i / n); if (i > 0 && i < n) p.y = Math.max(p.y - Math.sin((i / n) * Math.PI) * 0.15, gfn(p.x, p.z) + lift); pts.push(p); } return pts; };
  const walkG = (p, A, B, u, gfn, speed = 9, s = {}) => { ctx.GROUND = gfn; ctx.walkTo(p, A, B, u, speed, s); };
  const standG = (p, x, z, ry, tv, seed, gfn, s = {}) => { ctx.GROUND = gfn; stand(p, x, z, ry, tv, seed, s); };

  // Simon in the snow seat (facing down the slope, +z), the rope around his waist, both hands on it; slip = how far the
  // seat has been dragged toward the edge (m)
  const SEAT_Y = DS.h(0, 0) - 0.12;
  const inSeat = (tv, s = {}, slip = 0, lean = 0) => {
    // the strain: he leans back against the pull and the rope tugs him forward in jolts (never a frozen pose)
    const st = Math.sin(tv * 1.3), jolt = Math.pow(Math.max(0, Math.sin(tv * 0.85 + 1)), 8), pull = 0.06 * st - 0.08 * jolt;
    ctx.GROUND = () => 0; ctx.seatAt(simon, 0, -0.15 + slip + 0.03 * jolt, 0, SEAT_Y - slip * 0.75 + 0.06, tv, 3, { ...TENSE, worry: 0.5, knee: 0.55 + 0.1 * st, hunch: 0.2 + lean - 0.08 * st + 0.12 * jolt, pant: 0.7, yaw: 0.25 * Math.sin(tv * 0.5), ...s });
    simon.root.rotation.x = -0.15 + lean * 0.5 - 0.06 * st + 0.08 * jolt; simon.root.updateMatrixWorld(true);
    const w = waist(simon), f = fwdOf(simon);
    hands(simon, w.clone().addScaledVector(f, 0.3 + pull).add(V(-0.08, 0.02, 0)), w.clone().addScaledVector(f, 0.12 + pull * 0.6).add(V(0.16, -0.02, 0)));
    K.sw = w; K.sf = face(simon);
  };
  // Joe lowered on the slope: chest to the snow, facing up the slope (-z), the broken leg straight, hands on the rope above
  const onSlope = (p, x, z, tv, s = {}) => {
    ctx.GROUND = gDS; place(p, x, 0, z, Math.PI); p.set({ ...TENSE, worry: 0.7, brow: 0.5, knee: 0.35, blink: blinkAt(tv, 5), lookY: 0.35, ...s });
    p.root.rotation.set(0.95, Math.PI, 0.05 * Math.sin(tv * 2)); p.root.updateMatrixWorld(true);
    const c = p.point('chest'); p.root.position.y += gDS(c.x, c.z) + 0.24 - c.y; p.root.updateMatrixWorld(true);
    const w = waist(p), up = V(0, 0.75, -1).normalize();
    hands(p, w.clone().addScaledVector(up, 0.75).add(V(0.06, 0.12, 0)), w.clone().addScaledVector(up, 0.55).add(V(-0.06, 0.12, 0)));
    brokenLeg(p, 0.15, 0.05); K.jw = waist(p); K.jf = face(p);
  };
  // hanging in the air below the lip: the rope goes up from his waist; he turns slowly on it
  const hang = (tv, s = {}, y = 0, spin = 0.35, low = false) => { // low: hands at chest height (close-ups: never across the face)
    ctx.GROUND = () => 0; const P = DS.HANG.clone().add(V(0, y, 0)); place(joe, P.x, P.y, P.z, Math.PI + spin * Math.sin(tv * 0.6));
    const cl = Math.sin(tv * 1.6), sw = Math.sin(tv * 1.1);
    joe.set({ ...TENSE, worry: 0.8, brow: 0.5, knee: 0.4 + 0.25 * Math.max(0, cl), lookY: 0.6, blink: blinkAt(tv, 4), pant: 0.8, ...s });
    joe.root.rotation.z = 0.07 * sw; joe.root.rotation.x = 0.05 * Math.sin(tv * 0.9);
    joe.root.position.y -= waist(joe).y - P.y; joe.root.updateMatrixWorld(true);
    const w = waist(joe); const hy = low ? [0.3, 0.12] : [0.72, 0.42]; hands(joe, w.clone().add(V(0.02, hy[0] + 0.06 * cl, 0.0)), w.clone().add(V(-0.02, hy[1] - 0.06 * cl, 0.0)));
    brokenLeg(joe, -0.1, 0.05); K.jw = waist(joe); K.jf = face(joe);
  };
  const LIPP = V(0, DS.lipY + 0.08, DS.LIP + 0.9);
  // the rope from Simon's seat down the slope to the lip, then straight down to Joe (tight)
  const ropeHang = (k = 1) => { const A = K.sw.clone(), lip = LIPP.clone(); const pts = ropeOn(A, lip, gDS, 14, 0.04); pts.push(lv(lip, K.jw, 0.5), K.jw.clone()); setRope(ropeA, pts); };
  // crawling on the hands and the good knee (direction A -> B), the right leg dragging straight behind
  const crawl = (p, A, B, u, tv, gfn, s = {}, pitch = 1.2, rate = 1.6) => {
    ctx.GROUND = gfn; const pos = lv(A, B, u), d = B.clone().sub(A), ry = Math.atan2(d.x, d.z);
    place(p, pos.x, 0, pos.z, ry); p.set({ ...TENSE, worry: 0.85, brow: 0.5, sit: 0.9, knee: 1.0, hunch: 0.1, lookY: 0.55, blink: blinkAt(tv, 2), ...s });
    p.root.rotation.set(pitch, ry, 0.04 * Math.sin(tv * 3)); p.root.updateMatrixWorld(true);
    // the good (left) knee rests on the ground
    const kn = new THREE.Vector3(); p.legs[1].knee.getWorldPosition(kn); p.root.position.y += gfn(kn.x, kn.z) + 0.07 - kn.y; p.root.updateMatrixWorld(true);
    const c = p.point('chest'), f = fwdOf(p), r = rightOf(p), ph = tv * rate * 3.14;
    p.set({ handR: 'open', handL: 'open' });
    for (const [sd, sg, o] of [['R', 1, 0], ['L', -1, Math.PI]]) { const k = 0.5 + 0.5 * Math.sin(ph + o); const h = c.clone().addScaledVector(f, 0.12 + 0.22 * k).addScaledVector(r, sg * 0.2); h.y = gfn(h.x, h.z) + 0.05 + 0.07 * Math.max(0, Math.cos(ph + o)); p.reach(sd, h, { fixed: true, quiet: true }); }
    brokenLeg(p, -0.45, 0.02); K.jc = c; K.jf = face(p); K.jm = p.root.position.clone();
  };
  // sitting on the snow, the broken leg out straight, hands behind on the snow
  const sitSnow = (p, x, z, ry, tv, gfn, s = {}) => {
    ctx.GROUND = gfn; place(p, x, 0, z, ry); p.set({ ...TENSE, sit: 1, knee: 0.3, blink: blinkAt(tv, 3), ...s }); p.root.position.y = 0; p.root.updateMatrixWorld(true); p.sitOn(gfn(x, z) + 0.06);
    const c = p.point('chest'), f = fwdOf(p), r = rightOf(p);
    const hR = c.clone().addScaledVector(f, -0.25).addScaledVector(r, 0.28), hL = c.clone().addScaledVector(f, -0.25).addScaledVector(r, -0.28); hR.y = gfn(hR.x, hR.z) + 0.05; hL.y = gfn(hL.x, hL.z) + 0.05;
    hands(p, hR, hL, { hR: 'open', hL: 'open' }); brokenLeg(p, -1.45, 0.02); K.jf = face(p); K.jc = c;
  };
  // on the ice face (facing -z, up the face), leaning in; both axes in the ice above; swing 0..1 lifts the right axe
  const onFace = (p, x, z, tv, seed, s = {}, swing = 0, axes = [0, 1]) => {
    ctx.GROUND = gWF; place(p, x, 0, z, Math.PI); p.set({ ...TENSE, worry: 0.3, brow: 0.3, lookY: 0.5, blink: blinkAt(tv, seed), knee: 0.25, ...s });
    p.root.rotation.x = 0.28; p.root.updateMatrixWorld(true);
    const sh = p.point('chest'), aR = WU.axes[axes[0]], aL = WU.axes[axes[1]];
    const pin = (ax, dx, dz, lift) => { const zz = sh.z + dz, xx = sh.x + dx; ax.visible = true; ax.position.set(xx, WF.h(xx, zz) + 0.02 + lift, zz); ax.rotation.set(-0.55 - lift * 1.2, 0, 0); ax.updateMatrixWorld(true); return ax.localToWorld(ax.userData.grip.clone()); };
    const gR = pin(aR, -0.24, -0.62, 0.35 * Math.sin(Math.PI * swing)), gL = pin(aL, 0.24, -0.5, 0);
    hands(p, gR, gL, { fixed: false });
    K.c = p.point('chest');
  };
  const knifeIn = (p, open = 1) => { knife.visible = true; const h = p.point('handR'), f = fwdOf(p); knife.position.copy(h).addScaledVector(f, 0.03); knife.rotation.set(-1.0, p.root.rotation.y, 0.2); blade.visible = open > 0.5; knife.updateMatrixWorld(true); };
  const fallPose = (p, k, tv) => { p.set({ ...SHOCK, armR: 2.2 + 0.4 * Math.sin(tv * 9), armL: 1.9 + 0.4 * Math.sin(tv * 8 + 1), elbowR: 0.4, elbowL: 0.5, knee: 0.6, eyeOpen: 1.2 }); p.root.rotation.z = k * 0.6; p.root.updateMatrixWorld(true); };

  // ---------- the shot list (each shot starts on a script line; frac = how far into that line) ----------
  const SH = [];
  const sh = (key, set, light, cast, cam, zm = null, frac = 0) => SH.push({ key, frac, set, light, cast, cam, zm });

  // ===== 0. COLD OPEN: the storm, the seat, the rope, the knife ==================================================
  sh('A man sits in the snow', 'desc', 'storm', (tv) => { inSeat(tv, { lookY: -0.2 }); hang(tv); ropeHang(); blow(tv, 1); },
    (tv, u) => camAt(V(9, DS.h(0, 0) + 6, -6), K.sw.clone().add(V(0, 0, 3)), 26, 8, K.sw, { shake: 0.003 }), { preset: 'craneDown' });
  sh('Around his waist, a rope.', 'desc', 'storm', (tv) => { inSeat(tv, { worry: 0.7 }); hang(tv); ropeHang(); blow(tv, 1); },
    () => seatCam({ shake: 0.003 }), { preset: 'pushFace' });
  sh('On the other end of that rope', 'desc', 'storm', (tv, u) => { inSeat(tv); hang(tv); ropeHang(); blow(tv, 1); K.rp = lv(K.sw, LIPP, 0.15 + 0.8 * ease(u)); },
    () => camAt(K.rp.clone().add(V(1.4, 1.1, -1.2)), K.rp.clone().add(V(0, -0.3, 2.5)), 30, 5, K.rp, { shake: 0.003, zm: 'still' }), { preset: 'followFall' });
  sh('The rope is pulling him, inch by inch', 'desc', 'storm', (tv, u) => { inSeat(tv, { worry: 0.9, brow: 0.7 }, 0.12 * u, 0.15); hang(tv); ropeHang(); blow(tv, 1); crumbAt(tv, u); },
    () => camAt(V(1.6, SEAT_Y + 0.35, 1.6), V(0, SEAT_Y + 0.35, 0.3), 32, 3.2, V(0, SEAT_Y + 0.4, 0.2), { shake: 0.003 }), { preset: 'drift', push: 0.08 });
  sh('He has held on for more than an hour', 'desc', 'storm', (tv) => { inSeat(tv, { worry: 1, brow: 0.8, eyeOpen: 0.45, mouth: 'flat' }, 0.12, 0.15); hang(tv); ropeHang(); blow(tv, 1); },
    () => camFace(simon, 0.75, 0.2, 0.02, 50, 2.4, 0, { shake: 0.003 }), { preset: 'pushFace' });
  sh("He can't hold on much longer.", 'desc', 'storm', (tv) => { inSeat(tv, { worry: 1 }, 0.14 + 0.02 * Math.sin(tv * 6), 0.2); hang(tv); ropeHang(); blow(tv, 1); K.h = simon.point('handR'); },
    () => { const M = lv(K.h, K.sf, 0.55); return camAt(M.clone().add(V(1.4, 0.2, 1.6)), M, 32, 3.5, M, { shake: 0.004 }); }, { preset: 'drift', push: 0.1 });
  sh("In his pocket, there's a knife.", 'desc', 'storm', (tv, u) => { inSeat(tv, { worry: 0.9, lookY: -0.4 }, 0.15, 0.2); hang(tv); ropeHang(); blow(tv, 1); const w = waist(simon); simon.set({ handR: 'grip' }); simon.reach('R', w.clone().add(V(-0.2, 0.02 + 0.08 * ease(u), 0.12)), { fixed: true, quiet: true }); if (u > 0.5) knifeIn(simon, 0); K.h = simon.point('handR'); },
    () => { const M = lv(K.h, K.sf, 0.55); return camAt(M.clone().add(V(1.4, 0.2, 1.6)), M, 32, 3.5, M, { shake: 0.003 }); }, { preset: 'pushFace' });
  sh('If he holds on, they both fall.', 'desc', 'night', (tv) => { inSeat(tv, { worry: 1 }, 0.15, 0.2); hang(tv); ropeHang(); blow(tv, 0.8); },
    () => camAt(V(24, DS.lipY - 4, DS.LIP - 4), V(0, DS.lipY - 1, DS.LIP - 6), 24, 12, V(0, DS.lipY, DS.LIP), { shake: 0.002 }), { preset: 'pullReveal' });
  sh('If he cuts the rope...', 'desc', 'storm', (tv) => { inSeat(tv, { worry: 1, brow: 0.9, lookY: -0.3 }, 0.15, 0.2); hang(tv); ropeHang(); blow(tv, 1); knifeIn(simon, 1); },
    () => camFace(simon, 1.0, -0.35, -0.1, 45, 2.6, -0.1, { shake: 0.003 }), { preset: 'pushFace' });
  sh('This is the story of the man on the other end', 'desc', 'storm', (tv) => { hang(tv, { lookY: 0.8 }); K.sw = V(0, SEAT_Y + 0.4, 0); ropeHang(); blow(tv, 1); },
    (tv, u) => camAt(K.jw.clone().add(V(2.2, -0.4 + 1.2 * (1 - u), 1.6)), K.jf.clone(), 35, 3, K.jf, { shake: 0.003 }), { preset: 'craneDown' });
  sh('And of what happened after the rope was cut.', 'desc', 'storm', (tv) => { hang(tv, { lookY: 0.4, lookX: -0.3, eyeOpen: 1.1 }, 0, 0.35, true); K.sw = V(0, SEAT_Y + 0.4, 0); ropeHang(); blow(tv, 1); },
    () => camFace(joe, 0.9, 0.3, 0.1, 50, 2.4, 0, { shake: 0.003 }), { preset: 'drift', push: 0.12, whip: 'out' });

  // ===== 1. THE FACE NOBODY HAD CLIMBED ==========================================================================
  const approach = (tv, u, s = {}) => { const A = V(-3, 0, 26), B = V(-1, 0, 6); walkG(joe, A, B, u, gBC, 9, { ...JOY, mouthOpen: 0.2, ...s }); walkG(simon, A.clone().add(V(1.6, 0, 1.8)), B.clone().add(V(1.6, 0, 1.8)), u, gBC, 9, { ...CALM, ...s }); K.m = lv(joe.root.position, simon.root.position, 0.5); };
  sh('Peru. June, 1985.', 'camp', 'valley', (tv, u) => { approach(tv, 0.05 + 0.15 * u); },
    () => camAt(V(8, 2.2, 30), V(-40, 420, -1700), 30, 16, V(0, 2, 10)), { preset: 'craneDown', crane: 0.15 });
  sh('Two young British climbers walk into the Cordillera', 'camp', 'valley', (tv, u) => { approach(tv, 0.2 + 0.25 * u); },
    () => camAt(K.m.clone().add(V(5.5, 1.4, -4.5)), K.m.clone().add(V(0, 1.2, 0)), 30, 6, K.m), { preset: 'slideFaces', slide: 0.3 });
  sh('Joe Simpson is twenty-five.', 'camp', 'valley', (tv, u) => { approach(tv, 0.45 + 0.08 * u, { lookX: 0.3 }); },
    () => { const f = face(joe); return camAt(f.clone().add(fwdOf(joe).multiplyScalar(1.3)).add(V(0.35, 0, 0)), f, 45, 2.6, f); }, { preset: 'pushFace' });
  sh('Simon Yates is twenty-one.', 'camp', 'valley', (tv, u) => { approach(tv, 0.53 + 0.08 * u, { lookX: -0.3 }); },
    () => { const f = face(simon); return camAt(f.clone().add(fwdOf(simon).multiplyScalar(1.3)).add(V(-0.35, 0, 0)), f, 45, 2.6, f); }, { preset: 'pushFace' });
  sh('They want to do something nobody has ever done', 'camp', 'valley', (tv) => { standG(joe, -1, 4, Math.PI, tv, 2, gBC, { lookY: 0.5 }); standG(simon, 0.4, 4.6, Math.PI - 0.15, tv, 3, gBC, { lookY: 0.5 }); },
    () => camAt(V(2.6, 1.3, 6.6), V(-1.6, 2.4, 0), 32, 8, V(-0.3, 1.5, 4.3)), { preset: 'drift', push: 0.1 });
  sh('climb the west face of a mountain called Siula Grande', 'camp', 'valley', () => {},
    () => camAt(V(0, 3, 10), V(-40, 650, -1700), 90, 22, V(-40, 600, -1700)), { preset: 'craneUp', crane: 0.1, push: 0.12 });
  sh('More than six thousand three hundred metres high.', 'camp', 'valley', () => {},
    () => camAt(V(0, 1.2, 14), V(-40, 700, -1700), 40, 22, V(-40, 600, -1700)), { preset: 'groundLookUp' });
  sh('A wall of ice and snow that no one has ever climbed.', 'wall', 'face', () => {},
    (tv, u) => camAt(V(42, 8 + 6 * ease(u), 12), V(0, 26 + 6 * ease(u), -16), 26, 22, V(0, 25, -15)), { preset: 'drift' });
  sh('They set up a base camp in the valley below.', 'camp', 'valley', (tv, u) => { ctx.GROUND = gBC; kneel(simon, 1.7, 0.6, -2.2, tv, 3, { ...CALM, lookY: -0.5 }); hands(simon, V(1.55, BC.h(1.5, 1) + 0.15, 1.0 + 0.05 * Math.sin(tv * 6)), V(1.3, BC.h(1.3, 0.8) + 0.25, 0.8), { fixed: false }); walkG(joe, V(-5, 0, 6), V(-1.6, 0, 2.2), 0.3 + 0.6 * u, gBC, 9); },
    () => camAt(V(4.5, 2.2, 8), V(0, 0.6, 0), 30, 5, V(0, 0.8, 1)), { preset: 'slideFaces' });
  sh('And they leave someone behind', 'camp', 'valley', (tv) => { standG(rich, 1.6, 2.6, 0.3, tv, 4, gBC, { ...JOY, mouthOpen: 0.25 }); rich.set({ handR: 'open' }); rich.reach('R', rel(rich, 0.2, 0.32, 0.45)); rich.set({ handR: 'open' }); },
    () => camFace(rich, 1.8, 0.4, 0, 40, 3, -0.1), { preset: 'pushFace' });
  sh('Richard is not a climber.', 'camp', 'valley', (tv) => { ctx.GROUND = gBC; const R0 = BC.ROCK; ctx.seatAt(rich, R0.x, R0.z + 0.05, 0.4, BC.h(R0.x, R0.z) + 0.38, tv, 4, { ...JOY, mouthOpen: 0.2, lookY: 0.35 }); const c = rich.point('chest'); hands(rich, c.clone().addScaledVector(fwdOf(rich), 0.3).add(V(0, -0.15, 0)), c.clone().addScaledVector(fwdOf(rich), 0.3).add(V(0.05, -0.18, 0))); },
    () => camFace(rich, 2.2, -0.7, 0.2, 35, 4, 0), { preset: 'orbitHero' });
  sh('Joe and Simon tell him', 'camp', 'valley', (tv) => { standG(rich, 1.4, 2.8, -2.6, tv, 4, gBC, { ...CALM, lookX: 0.1 }); standG(joe, 0.4, 1.3, 0.5, tv, 2, gBC, { ...JOY, mouthOpen: 0.35, talk: tv }); standG(simon, 2.2, 1.4, -0.3, tv, 3, gBC, { ...JOY }); joe.set({ handR: 'open' }); joe.reach('R', rel(joe, 0.35, 0.1, 0.35)); joe.set({ handR: 'open' }); K.m = lv(joe.point('chest'), rich.point('chest'), 0.5); },
    () => camAt(K.m.clone().add(V(-2.6, 0.3, 2.4)), K.m, 32, 4, K.m), { preset: 'slideFaces' });
  sh('Then they walk up into the ice.', 'camp', 'late', (tv, u) => { walkG(joe, V(-1, 0, -2), V(-3, 0, -14), 0.1 + 0.6 * u, gBC, 9); walkG(simon, V(0.4, 0, -1), V(-1.6, 0, -13), 0.1 + 0.6 * u, gBC, 9); standG(rich, 1.6, 2.4, Math.PI + 0.2, tv, 4, gBC, { ...CALM }); rich.set({ handR: 'open' }); rich.reach('R', rel(rich, 0.15, 0.3, 0.5)); },
    () => camAt(V(3.2, 1.5, 5.6), V(-2, 1.2, -8), 30, 8, V(-1, 1, -4)), { preset: 'pullReveal' });
  const faceDuo = (tv, u, s = {}) => { onFace(joe, -0.8, -2 - 0.3 * u, tv, 2, s, (u * 3) % 1, [0, 1]); onFace(simon, 1.4, 0.6 - 0.2 * u, tv, 3, { lookY: 0.7 }, (u * 3 + 0.5) % 1, [2, 3]); K.m = lv(joe.point('chest'), simon.point('chest'), 0.5); };
  sh('The climb is brutal.', 'wall', 'face', (tv, u) => faceDuo(tv, u, { worry: 0.5, mouth: 'flat' }),
    () => { const c = joe.point('chest'); return camAt(c.clone().add(V(1.6, 0.4, 1.2)), c.clone().add(V(0, 0.3, -0.3)), 35, 3.5, c); }, { preset: 'pushFace' });
  sh('Steep ice, loose snow, freezing nights', 'wall', 'faceDusk', (tv, u) => faceDuo(tv, u),
    () => { const c = joe.point('chest'); return camAt(c.clone().add(V(2.4, 0.6, 1.8)), c.clone().add(V(0, 0.3, -0.3)), 30, 5, c); }, { preset: 'slideFaces', slide: 0.2 });
  sh("But they're good.", 'wall', 'dawn', (tv, u) => faceDuo(tv, u, { ...CALM, lookY: 0.6 }),
    () => { const c = simon.point('chest'); return camAt(c.clone().add(V(1.8, -0.4, 2.0)), c.clone().add(V(0, 0.7, -0.8)), 28, 6, c); }, { preset: 'craneUp', crane: 0.15 });
  sh("Until, finally, there's nothing left above them.", 'top', 'peak', (tv, u) => { walkG(joe, V(0.2, 0, 4.5), V(0, 0, 0.6), 0.2 + 0.8 * ease(u), gSU, 6, { ...TENSE, worry: 0.2, lookY: 0.3 }); joe.set({ walkAmt: 0.5, hunch: 0.25 }); },
    () => camAt(V(0.4, SU.h(0, -2.5) + 0.7, -2.5), joe.point('face'), 30, 3, joe.point('face')), { preset: 'groundLookUp' });
  sh("They're standing on the summit.", 'top', 'peak', (tv, u) => { standG(joe, -0.3, 0.4, 0.2, tv, 2, gSU, { ...JOY, mouthOpen: 0.6, lookY: 0.2 }); standG(simon, 0.5, 0.8, -0.5, tv, 3, gSU, { ...JOY, mouthOpen: 0.5 }); hands(joe, joe.point('chest').add(V(-0.1, 0.75, 0.1)), null, { fixed: false, hR: 'fist' }); hands(simon, null, simon.point('chest').add(V(0.15, 0.7, 0.05)), { fixed: false, hL: 'fist' }); K.m = lv(joe.point('chest'), simon.point('chest'), 0.5); },
    () => camAt(K.m.clone().add(V(4.5, 0.6, -3.5)), K.m.clone().add(V(0, 0.4, 0)), 26, 8, K.m), { preset: 'orbitHero' });
  sh('They did it.', 'top', 'peak', (tv) => { standG(joe, -0.3, 0.4, 0.6, tv, 2, gSU, { ...JOY, mouthOpen: 0.5 }); standG(simon, 0.45, 0.75, -2.3, tv, 3, gSU, { ...JOY, mouthOpen: 0.4 }); hands(joe, simon.point('chest').add(V(0.12, 0.12, -0.05)), null, { fixed: false, hR: 'open' }); hands(simon, joe.point('chest').add(V(-0.12, 0.12, 0.05)), null, { fixed: false, hR: 'open' }); K.m = lv(face(joe), face(simon), 0.5); },
    () => camAt(K.m.clone().add(V(-0.5, 0.15, 2.5)), K.m.clone().add(V(0, -0.15, 0)), 35, 3.5, K.m), { preset: 'pushFace' });
  sh('But on a mountain like this one', 'top', 'gather', (tv, u) => { TU.rise(0.25 + 0.3 * u); standG(joe, -0.3, 0.4, 2.4, tv, 2, gSU, { ...CALM, lookY: -0.2 }); standG(simon, 0.5, 0.8, 2.6, tv, 3, gSU, { ...CALM, lookY: -0.2 }); },
    () => camAt(V(-6, 3.5, -9), V(2, -6, 30), 24, 16, V(0, 0, 0)), { preset: 'pullReveal' });
  sh('Getting to the top was the easy part.', 'top', 'gather', (tv, u) => { TU.rise(0.55 + 0.2 * u); standG(joe, -0.3, 0.4, 2.8, tv, 2, gSU, { ...TENSE, worry: 0.4, lookY: -0.3 }); },
    () => camFace(joe, 1.2, 0.3, 0, 45, 2.8), { preset: 'pushFace' });

  // ===== 2. THE FALL ============================================================================================
  const downRidge = (tv, u, s = {}) => { TU.rise(0.8); walkG(simon, V(0.1, 0, 6), V(0.2, 0, 16), u, gSU, 7, { ...TENSE, worry: 0.4, ...s }); simon.set({ walkAmt: 0.6, hunch: 0.25 }); walkG(joe, V(-0.1, 0, 12), V(0, 0, 22), u, gSU, 7, { ...TENSE, worry: 0.5, ...s }); joe.set({ walkAmt: 0.6, hunch: 0.25 }); setRope(ropeA, ropeOn(waist(simon), waist(joe), gSU, 12)); K.m = lv(joe.root.position, simon.root.position, 0.5); blow(tv, 0.6, V(1, -0.1, 0.2)); };
  sh('Clouds roll in as they start down.', 'top', 'gather', (tv, u) => downRidge(tv, 0.05 + 0.2 * u),
    () => camAt(K.m.clone().add(V(-9, 4, -5)), K.m.clone().add(V(0, 0.5, 3)), 26, 10, K.m), { preset: 'slideFaces' });
  sh('They pick their way along the ridge', 'top', 'storm', (tv, u) => downRidge(tv, 0.25 + 0.25 * u),
    () => camAt(K.m.clone().add(V(4, 1.2, 9)), K.m.clone().add(V(0, 0.8, 0)), 30, 8, K.m, { shake: 0.003 }), { preset: 'pullReveal' });
  sh('Then Joe slips.', 'top', 'storm', (tv, u) => { downRidge(tv, 0.52); const k = ease(clamp01(u * 1.6)); joe.root.rotation.x = -0.35 * k; joe.root.position.y -= 0.25 * k; joe.set({ ...SHOCK, armR: 1.4 * k, armL: 1.6 * k }); joe.root.updateMatrixWorld(true); setRope(ropeA, ropeOn(waist(simon), waist(joe), gSU, 12)); K.f = joe.point('footR'); },
    () => { const c = joe.point('chest'); return camAt(c.clone().add(V(-2.4, 0.4, 1.3)), c.clone().add(V(0, -0.1, 0)), 32, 3.5, c, { shake: 0.006 }); }, { preset: 'crashFace' });
  sh('He falls, and lands hard.', 'top', 'storm', (tv, u) => {
    TU.rise(0.8); blow(tv, 0.6, V(1, -0.1, 0.2)); const k = ease(clamp01(u / 0.45));
    if (u < 0.45) { ctx.GROUND = gSU; const P = lv(V(0.1, 0, 17.4), V(-1.8, 0, 21), k); place(joe, P.x, 0, P.z, -0.4); joe.root.position.y += 0.9 * Math.sin(k * Math.PI) * 0.6; joe.root.rotation.set(-0.6 - 2.4 * k, -0.4, -0.8 * k); fallPose(joe, k, tv); joe.root.updateMatrixWorld(true); }
    else sitSnow(joe, -1.8, 21, 2.6, tv, gSU, { ...SHOCK, worry: 1, brow: 0.9, mouth: 'o', mouthOpen: 0.8, eyeOpen: 0.4 });
    K.jm = joe.point('chest');
  }, () => camAt(V(-5.0, SU.h(-3, 18) + 2.6, 17.0), V(-1.5, SU.h(-1.5, 20) + 0.5, 20.0), 30, 6, V(-1.5, SU.h(-1.5, 20), 20.5), { shake: 0.005 }), { preset: 'followFall' });
  sh('His leg is broken.', 'top', 'storm', (tv) => { TU.rise(0.8); blow(tv, 0.6, V(1, -0.1, 0.2)); sitSnow(joe, -1.8, 21, 2.6, tv, gSU, { ...TENSE, worry: 1, brow: 1, mouth: 'flat', eyeOpen: 0.3 }); },
    () => camFace(joe, 0.8, 0.25, 0.05, 50, 2.4, 0, { shake: 0.003 }), { preset: 'pushFace' });
  sh('The bone below his knee', 'top', 'storm', (tv, u) => { TU.rise(0.8); blow(tv, 0.6, V(1, -0.1, 0.2)); sitSnow(joe, -1.8, 21, 2.6, tv, gSU, { ...TENSE, worry: 1, brow: 1, mouth: 'flat', eyeOpen: 0.25 + 0.2 * Math.sin(tv * 2.3), lookY: -0.5, pant: 1 }); const r = rightOf(joe), kn = waist(joe).addScaledVector(fwdOf(joe), 0.42).addScaledVector(r, 0.1).add(V(0, -0.12, 0)), rock = 0.02 * Math.sin(tv * 2.6); hands(joe, kn.clone().addScaledVector(r, 0.07).add(V(0, 0.09 + rock, 0)), kn.clone().addScaledVector(r, -0.07).add(V(0, 0.11 - rock, 0)), { fixed: false, hR: 'open', hL: 'open' }); K.kn = kn; },
    () => camAt(K.kn.clone().addScaledVector(rightOf(joe), 1.7).addScaledVector(fwdOf(joe), 1.1).add(V(0, 0.15, 0)), K.kn.clone().lerp(joe.point('face'), 0.5), 30, 3.5, K.kn, { shake: 0.003 }), { preset: 'drift', push: 0.06 });
  sh('Think about where they are.', 'top', 'gather', (tv) => { TU.rise(0.6); sitSnow(joe, -1.8, 21, 2.6, tv, gSU, { ...TENSE, worry: 0.9 }); kneel(simon, -0.85, 19.85, -0.7, tv, 3, { ...TENSE, worry: 0.8 }); simon.root.position.y = SU.h(-0.85, 19.85) - 0.25; simon.root.updateMatrixWorld(true); },
    () => camAt(V(-40, 18, 60), V(-1.5, -4, 21), 24, 22, V(-1.5, 0, 21)), { preset: 'pullReveal' });
  sh('Just the two of them.', 'top', 'gather', (tv) => { TU.rise(0.6); sitSnow(joe, -1.8, 21, 2.6, tv, gSU, { ...TENSE, worry: 0.9, lookX: -0.3 }); ctx.GROUND = gSU; kneel(simon, -0.85, 19.85, -0.7, tv, 3, { ...TENSE, worry: 0.8, yaw: 0.2 * Math.sin(tv * 0.8) }); hands(simon, joe.point('chest').add(V(-0.12, 0.08 + 0.04 * Math.sin(tv * 2.4), -0.05)), null, { fixed: false, hR: 'open' }); K.m = lv(joe.point('chest'), simon.point('chest'), 0.5); },
    () => camFace(joe, 0.9, -2.3, 0.4, 30, 5), { preset: 'orbitHero' });
  sh("A climber who can't walk", 'top', 'storm', (tv) => { TU.rise(0.7); blow(tv, 0.5); ctx.GROUND = gSU; kneel(simon, -0.85, 19.85, -0.7, tv, 3, { ...TENSE, worry: 0.9, brow: 0.6, lookY: -0.3 }); sitSnow(joe, -1.8, 21, 2.6, tv, gSU, { ...TENSE }); },
    () => camFace(simon, 1.0, -0.3, 0, 45, 2.6), { preset: 'pushFace' });
  sh('Joe knows it.', 'top', 'storm', (tv, u) => { TU.rise(0.7); blow(tv, 0.5); sitSnow(joe, -1.8, 21, 2.6, tv, gSU, { ...TENSE, worry: 1, lookX: -0.4, lookY: 0.2 + 0.3 * ease(u), pitch: -0.45 * ease(u), hunch: 0.25 * ease(u) }); },
    () => camFace(joe, 0.9, 0.25, 0, 50, 2.4), { preset: 'drift', push: 0.08 });
  sh('Simon knows it.', 'top', 'storm', (tv, u) => { TU.rise(0.7); blow(tv, 0.5); ctx.GROUND = gSU; kneel(simon, -0.85, 19.85, -0.7, tv, 3, { ...TENSE, worry: 1, brow: 0.7, lookY: -0.2, yaw: 0.5 * ease(u), pitch: -0.3 * ease(u) }); },
    () => camFace(simon, 0.9, -0.25, 0, 50, 2.4), { preset: 'drift', push: 0.08 });
  sh('Simon could go down alone.', 'top', 'storm', (tv, u) => { TU.rise(0.75); blow(tv, 0.5); sitSnow(joe, -1.8, 21, 2.6, tv, gSU, { ...TENSE }); standG(simon, -0.9, 20.0, -0.2 - 0.4 * ease(u), tv, 3, gSU, { ...TENSE, worry: 0.8, lookY: -0.3 }); },
    () => camAt(V(-1.6, SU.h(-1.6, 26) + 1.4, 26.5), V(-1.0, SU.h(-1, 20) + 1.1, 20), 35, 4, V(-1.0, SU.h(-1, 20) + 1.1, 20)), { preset: 'pushFace', push: 0.1 });
  sh("But he doesn't.", 'top', 'storm', (tv, u) => { TU.rise(0.75); blow(tv, 0.4); sitSnow(joe, -1.8, 21, 2.6, tv, gSU, { ...TENSE, lookX: -0.4, lookY: 0.3 }); ctx.GROUND = gSU; kneel(simon, -0.85, 19.85, -0.7, tv, 3, { ...CALM, worry: 0.5, brow: 0.2, pitch: 0.15 * Math.sin(tv * 1.5) }); hands(simon, joe.point('chest').add(V(-0.05, 0.25 + 0.03 * Math.sin(tv * 3), -0.1)), null, { fixed: false, hR: 'open' }); K.m = lv(face(joe), face(simon), 0.5); },
    () => twoShot(joe, simon, 2.0, 0.4, -1, 35, 3), { preset: 'orbitHero' });

  // ===== 3. THE LOWERING ========================================================================================
  const jz = (d) => d * 0.8; // how far down the slope (z) after d metres of rope
  sh('Simon has an idea.', 'desc', 'gather', (tv) => { ctx.GROUND = gDS; kneel(simon, 0.6, -1.2, 0.3, tv, 3, { ...CALM, worry: 0.3, brow: -0.1, lookY: -0.4 }); coils.visible = true; coils.position.set(0.9, DS.h(0.9, -0.6), -0.6); coils.rotation.set(-0.6, 0, 0); },
    () => camFace(simon, 1.0, 0.3, 0, 45, 2.8), { preset: 'pushFace' });
  sh('They have two ropes', 'desc', 'gather', (tv) => { coils.visible = true; coils.position.set(0.9, DS.h(0.9, -0.6), -0.6); coils.rotation.set(-0.6, 0, 0); ctx.GROUND = gDS; kneel(simon, 0.6, -1.2, 0.3, tv, 3, { ...CALM, lookY: -0.6 }); hands(simon, V(0.68, DS.h(0.6, -0.6) + 0.1, -0.62), V(1.15, DS.h(1.2, -0.6) + 0.12, -0.6), { fixed: false }); },
    () => camAt(V(1.6, DS.h(1, -0.6) + 0.9, 0.6), V(0.9, DS.h(0.9, -0.6) + 0.1, -0.6), 40, 2.8, V(0.9, DS.h(0.9, -0.6), -0.6)), { preset: 'craneDown' });
  sh('He ties them together into one long rope', 'desc', 'gather', (tv, u) => { ctx.GROUND = gDS; kneel(simon, 0.6, -1.2, 0.3, tv, 3, { ...CALM, worry: 0.3, lookY: -0.5 }); const c = simon.point('chest').addScaledVector(fwdOf(simon), 0.35).add(V(0, -0.2, 0)); knot.visible = true; knot.position.copy(c); knot.rotation.set(0, simon.root.rotation.y, 0.3 * Math.sin(tv * 4)); const kw = tv * 4.5, tight = Math.pow(Math.max(0, Math.sin(tv * 1.2)), 6); hands(simon, c.clone().add(V(-0.07 - 0.09 * tight + 0.03 * Math.cos(kw), 0.01 + 0.035 * Math.sin(kw), 0.02 * Math.cos(kw))), c.clone().add(V(0.07 + 0.09 * tight - 0.03 * Math.cos(kw + 1.6), -0.01 + 0.035 * Math.sin(kw + 1.6), 0))); K.k = c; },
    () => { const M = lv(K.k, face(simon), 0.5); return camAt(M.clone().add(V(0.9, 0.25, 1.3)), M, 35, 3, M); }, { preset: 'drift', push: 0.1 });
  sh('Then he digs a seat into the snow', 'desc', 'gather', (tv, u) => { if (u < 0.55) { ctx.GROUND = gDS; kneel(simon, 0, -0.9, 0, tv, 3, { ...TENSE, worry: 0.3, lookY: -0.6, hunch: 0.5 }); const d = Math.sin(tv * 7); hands(simon, V(-0.1, DS.h(0, -0.3) + 0.08 + 0.12 * Math.max(0, d), -0.35 + 0.1 * d), V(0.15, DS.h(0, -0.3) + 0.1, -0.4), { fixed: false }); } else inSeat(tv, { worry: 0.3 }); },
    () => camAt(V(2.6, SEAT_Y + 1.1, 1.8), V(0, SEAT_Y + 0.4, -0.3), 35, 4, V(0, SEAT_Y + 0.4, -0.3)), { preset: 'slideFaces' });
  const lowering = (tv, d, s = {}, sim = {}) => { inSeat(tv, { worry: 0.4, ...sim }); onSlope(joe, 0.1, jz(d), tv, s); setRope(ropeA, ropeOn(K.sw.clone().add(V(0, 0, 0.05)), K.jw, gDS, Math.max(6, Math.round(d / 3)))); };
  sh('And he lowers Joe down the mountain.', 'desc', 'gather', (tv, u) => lowering(tv, 3 + 20 * u),
    () => camAt(V(16, DS.h(0, 10) + 6, 8), V(0, DS.h(0, 9) + 0.5, 9), 26, 10, V(0, DS.h(0, 8), 8)), { preset: 'drift', push: 0.05 });
  sh('Three hundred feet at a time.', 'desc', 'gather', (tv, u) => lowering(tv, 24 + 6 * u),
    () => camAt(V(-1.5, SEAT_Y + 7, -6), V(0, DS.h(0, 14), 16), 24, 14, V(0, DS.h(0, 10), 10)), { preset: 'craneUp' });
  sh('Joe slides down the slope', 'desc', 'gather', (tv, u) => lowering(tv, 12 + 8 * u, { worry: 1, mouth: 'flat', eyeOpen: 0.5 }),
    () => { const f = K.jf; return camAt(f.clone().add(V(0.9, 0.3, -1.0)), f, 45, 2.6, f, { zm: null }); }, { preset: 'drift', push: 0.1 });
  sh('Then he digs himself in, and Simon climbs down to him.', 'desc', 'gather', (tv, u) => { onSlope(joe, 0.1, jz(28), tv, { worry: 0.8 }); ctx.GROUND = gDS; const A = V(0.3, 0, 1), B = V(0.5, 0, jz(26)); const P = lv(A, B, 0.2 + 0.6 * u); place(simon, P.x, 0, P.z, Math.PI); simon.set({ ...TENSE, worry: 0.4, walk: u * 5, walkAmt: 0.5, hunch: 0.4, lookY: -0.4 }); simon.root.rotation.x = 0.35; simon.root.updateMatrixWorld(true); hands(simon, simon.point('chest').add(V(-0.3, -0.25, -0.35)), simon.point('chest').add(V(0.3, -0.3, -0.3)), { hR: 'open', hL: 'open' }); setRope(ropeA, ropeOn(waist(simon), K.jw, gDS, 10)); K.m = lv(simon.point('chest'), K.jw, 0.5); },
    () => camAt(K.m.clone().add(V(9, 3, 2)), K.m, 28, 8, K.m), { preset: 'slideFaces' });
  sh('And they do it again.', 'desc', 'dusk', (tv, u) => { inSeat(tv, { worry: 0.5 }); const w = K.sw; K.h = simon.point('handR'); onSlope(joe, 0.1, jz(6 + 10 * u), tv); setRope(ropeA, ropeOn(w, K.jw, gDS, 8)); },
    () => { const M = lv(K.h, K.sf, 0.55); return camAt(M.clone().add(V(1.4, 0.2, 1.6)), M, 32, 3.5, M); }, { preset: 'drift', push: 0.1 });
  sh('And again.', 'desc', 'dusk', (tv, u) => lowering(tv, 14 + 10 * u, { worry: 0.9 }),
    () => camAt(K.jw.clone().add(V(2, 0.6, 1.5)), K.jw.clone().add(V(0, 0.2, -0.5)), 32, 4, K.jw), { preset: 'drift', push: 0.08, dir: -1 });
  sh('And again.@2', 'desc', 'storm', (tv, u) => { lowering(tv, 18 + 10 * u, { worry: 0.9 }); blow(tv, 0.5); },
    () => camAt(V(-14, DS.h(0, 6) + 5, 6), V(0, DS.h(0, 10), 10), 24, 12, V(0, DS.h(0, 8), 8), { shake: 0.002 }), { preset: 'pullReveal' });
  sh('Every time, Simon has to trust a seat made of snow', 'desc', 'dusk', (tv, u) => { lowering(tv, 20, {}, { worry: 0.7 }); crumbAt(tv, u * 0.5); },
    () => camAt(V(-1.2, SEAT_Y + 0.25, 1.4), V(0, SEAT_Y + 0.15, -0.2), 35, 3, V(0, SEAT_Y + 0.2, 0)), { preset: 'drift', push: 0.08 });
  sh('Every time, Joe has to bite through the pain.', 'desc', 'dusk', (tv) => lowering(tv, 16, { worry: 1, brow: 1, eyeOpen: 0.25, mouth: 'flat' }),
    () => camAt(K.jf.clone().add(V(-0.6, 0.15, -0.7)), K.jf, 55, 2.2, K.jf), { preset: 'pushFace' });
  sh("It's working.", 'desc', 'dusk', (tv, u) => lowering(tv, 8 + 16 * u),
    () => camAt(V(26, DS.h(0, -10) + 10, -14), V(0, DS.h(0, 8), 8), 22, 16, V(0, DS.h(0, 8), 8)), { preset: 'pullReveal' });
  sh('But the weather is getting worse.', 'desc', 'storm', (tv, u) => { lowering(tv, 22, {}, { lookY: 0.3, lookX: 0.4 }); blow(tv, 0.4 + 0.6 * u); },
    () => camAt(V(1.4, SEAT_Y + 1.2, 2.2), V(-6, SEAT_Y + 4, -10), 28, 6, K.sf, { shake: 0.003 }), { preset: 'craneUp', crane: 0.2 });
  sh("And now they're lowering in a storm", 'desc', 'night', (tv, u) => { lowering(tv, 10 + 12 * u, { worry: 1 }); blow(tv, 1); },
    () => camAt(V(5, SEAT_Y + 2.5, -3), V(0, DS.h(0, 6), 8), 26, 8, K.sw, { shake: 0.004 }), { preset: 'drift', push: 0.06 });
  sh('Joe goes down again into the night.', 'desc', 'night', (tv, u) => { lowering(tv, 12 + 14 * u, { worry: 1 }); blow(tv, 1); },
    () => camAt(V(2.2, SEAT_Y + 1.3, 0.8), lv(face(simon), K.jw, 0.35), 30, 6, K.jw, { shake: 0.003 }), { preset: 'drift', push: 0.15 });
  sh('Then the rope goes tight.', 'desc', 'night', (tv, u) => { inSeat(tv, { ...SHOCK, shock: 0.3 }, 0.04 * ease(clamp01(u * 4)), 0.15 * ease(clamp01(u * 4))); hang(tv); ropeHang(); blow(tv, 1); K.rp = lv(K.sw, LIPP, 0.25); },
    () => camAt(K.sw.clone().add(V(1.5, 0.55, 1.7)), K.sw.clone().add(V(0, 0.2, 0.4)), 35, 3, K.sw, { shake: 0.006 }), { preset: 'crashFace' });
  sh('And stays tight.', 'desc', 'night', (tv) => { inSeat(tv, { ...TENSE, worry: 1, brow: 0.8, eyeOpen: 1.1, lookY: -0.3 }, 0.04, 0.15); hang(tv); ropeHang(); blow(tv, 1); },
    () => camFace(simon, 0.8, 0.2, 0, 50, 2.4, 0, { shake: 0.003 }), { preset: 'pushFace' });

  // ===== 4. THE KNIFE ===========================================================================================
  const knifeScene = (tv, slip = 0.1, s = {}, js = {}) => { inSeat(tv, { worry: 1, brow: 0.8, ...s }, slip, 0.2); hang(tv, js); ropeHang(); blow(tv, 1); };
  sh('Below Simon, the slope ends at an ice cliff.', 'desc', 'night', (tv) => knifeScene(tv),
    () => camAt(V(-8, DS.lipY - 6, DS.LIP + 10), V(0, DS.lipY - 1, DS.LIP), 24, 12, V(0, DS.lipY - 2, DS.LIP), { shake: 0.002 }), { preset: 'craneUp', crane: 0.25 });
  sh('Joe has gone over the edge.', 'desc', 'night', (tv) => knifeScene(tv),
    () => camAt(DS.HANG.clone().add(V(7, 2.2, 1.0)), lv(LIPP, DS.HANG, 0.6), 28, 8, DS.HANG, { shake: 0.003 }), { preset: 'followFall' });
  sh("He's hanging in the air", 'desc', 'night', (tv) => knifeScene(tv),
    () => camAt(DS.HANG.clone().add(V(2.5, 0.2, 5.5)), DS.HANG.clone().add(V(0, 0.6, 0)), 30, 8, DS.HANG, { shake: 0.002 }), { preset: 'orbitHero' });
  sh("He can't reach the ice.", 'desc', 'night', (tv, u) => { knifeScene(tv, 0.1, {}, { worry: 1 }); const w = waist(joe); joe.set({ handL: 'open' }); joe.reach('L', w.clone().add(V(0.1, 0.35, -0.55 - 0.1 * Math.sin(tv * 3))), { fixed: true, quiet: true }); },
    () => camAt(DS.HANG.clone().add(V(2.2, 0.6, 1.2)), DS.HANG.clone().add(V(0, 0.4, -0.6)), 35, 3, DS.HANG), { preset: 'drift', push: 0.1 });
  sh('He tries anyway, with loops of cord', 'desc', 'night', (tv, u) => { knifeScene(tv, 0.1, {}, { worry: 1, brow: 0.9, lookY: 0.7, pant: 1.2 }); const hd = joe.point('head'), cy = 0.5 + 0.5 * Math.sin(tv * 2.4); joe.set({ handR: 'fist', handL: 'fist' }); hands(joe, hd.clone().add(V(0.04, 0.22 + 0.16 * cy, 0.06)), hd.clone().add(V(-0.04, 0.22 + 0.16 * (1 - cy), 0.06)), { fixed: false, hR: 'fist', hL: 'fist' }); K.h = hd; },
    () => camFace(joe, 1.5, 0.6, -0.35, 35, 3, 0.25, { shake: 0.002 }), { preset: 'drift', push: 0.08 });
  sh('He drops one of the loops', 'desc', 'night', (tv, u) => { knifeScene(tv, 0.1, {}, { worry: 1, brow: 1, mouth: 'o', mouthOpen: 0.3 * ease(u), lookY: -0.8 }); const hd = joe.point('head'); hands(joe, hd.clone().add(V(0.04, 0.3, 0.06)), hd.clone().add(V(-0.1, -0.25 + 0.15 * (1 - ease(u * 3)), 0.28)), { fixed: false, hR: 'fist', hL: 'open' }); const hL = joe.point('handL'), k = Math.max(0, u - 0.25) / 0.75; cord.visible = true; cord.position.copy(hL).add(V(0.1 * k, -4.5 * k * k, 0.15 * k)); cord.rotation.set(tv * 3, tv * 2, 0); K.h = hd; },
    () => camFace(joe, 1.7, 0.9, -0.5, 30, 4, -0.45, { shake: 0.002 }), { preset: 'drift', push: 0.05 });
  sh('In the storm, the two of them', 'desc', 'storm', (tv) => knifeScene(tv, 0.1, {}, { ...SHOCK, mouth: 'open', mouthOpen: 0.8, lookY: 0.9 }),
    () => camAt(K.jf.clone().add(V(1.8, -1.4, 2.6)), K.jf.clone().add(V(0, -0.3, 0)), 30, 4, K.jf, { shake: 0.004 }), { preset: 'groundLookUp' });
  sh('Up above, Simon has no idea', 'desc', 'storm', (tv, u) => knifeScene(tv, 0.12 + 0.03 * u, { lookY: -0.3 }),
    () => camAt(V(-2.2, SEAT_Y + 1.0, 2.6), K.sw.clone().add(V(0, 0.3, 0)), 32, 4, K.sw, { shake: 0.004 }), { preset: 'slideFaces' });
  sh('And his snow seat is starting to crumble.', 'desc', 'storm', (tv, u) => { knifeScene(tv, 0.15 + 0.05 * u); crumbAt(tv, u); },
    () => seatCam({ shake: 0.004 }, 1.6, -0.9), { preset: 'drift', push: 0.1 });
  sh("He's being pulled down, slowly, toward the edge.", 'desc', 'storm', (tv, u) => { knifeScene(tv, 0.2 + 0.1 * u); crumbAt(tv, u); },
    () => camAt(V(3.5, SEAT_Y + 0.4, 3.2), V(0, SEAT_Y + 0.3, 0.2), 30, 4, V(0, SEAT_Y + 0.4, 0.2), { shake: 0.003 }), { preset: 'drift', push: 0.08 });
  sh('He holds on.', 'desc', 'storm', (tv) => knifeScene(tv, 0.3, { eyeOpen: 0.5, mouth: 'flat' }),
    () => camFace(simon, 0.7, -0.2, 0.02, 55, 2.2, 0, { shake: 0.003 }), { preset: 'pushFace' });
  sh('Ten minutes.', 'desc', 'night', (tv, u) => { knifeScene(tv, 0.3); blow(tv, 1.2); },
    (tv, u) => camAt(V(2.8 - 1.5 * u, SEAT_Y + 1.6, 3.2), K.sw.clone().add(V(0, 0.2, 0)), 30, 5, K.sw, { shake: 0.003 }), { preset: 'drift' });
  sh('More than an hour, in the freezing dark.', 'desc', 'night', (tv) => knifeScene(tv, 0.32),
    () => camAt(V(22, DS.lipY + 2, DS.LIP - 8), V(0, DS.lipY - 2, DS.LIP - 8), 24, 14, V(0, DS.lipY, DS.LIP - 6), { shake: 0.002 }), { preset: 'pullReveal' });
  sh('His hands are numb.', 'desc', 'storm', (tv, u) => { knifeScene(tv, 0.32 + 0.04 * Math.sin(tv * 5)); K.h = simon.point('handR'); },
    () => { const M = lv(K.h, K.sf, 0.55); return camAt(M.clone().add(V(1.4, 0.2, 1.6)), M, 32, 3.5, M, { shake: 0.005 }); }, { preset: 'drift', push: 0.1 });
  sh('If he goes over, they both die.', 'desc', 'night', (tv) => knifeScene(tv, 0.36),
    () => camAt(V(9, DS.lipY - 16, DS.LIP + 8), V(0, DS.lipY - 2, DS.LIP - 3), 24, 14, V(0, DS.lipY - 3, DS.LIP), { shake: 0.002 }), { preset: 'groundLookUp' });
  sh('Simon reaches for his knife.', 'desc', 'storm', (tv, u) => { knifeScene(tv, 0.36, { lookY: -0.4 }); const w = waist(simon); simon.set({ handR: 'grip' }); simon.reach('R', lv(w.clone().add(V(-0.2, 0.02, 0.1)), w.clone().addScaledVector(fwdOf(simon), 0.4).add(V(-0.05, 0.1, 0)), ease(u)), { fixed: true, quiet: true }); knifeIn(simon, u > 0.6 ? 1 : 0); K.h = simon.point('handR'); },
    () => { const M = lv(K.h, K.sf, 0.55); return camAt(M.clone().add(V(1.4, 0.2, 1.6)), M, 32, 3.5, M, { shake: 0.003 }); }, { preset: 'pushFace' });
  sh('And he cuts the rope.', 'desc', 'storm', (tv, u) => {
    inSeat(tv, { ...TENSE, worry: 1, brow: 1, eyeOpen: 0.35, mouth: 'flat' }, 0.36, 0.2); blow(tv, 1);
    const w = K.sw, f = fwdOf(simon), cut = w.clone().addScaledVector(f, 0.45).add(V(0, -0.02, 0)); simon.set({ handR: 'grip' }); simon.reach('R', cut.clone().add(V(-0.03, 0.05 - 0.08 * ease(clamp01(u * 2)), 0)), { fixed: true, quiet: true }); knifeIn(simon, 1);
    if (u < 0.5) { hang(tv); ropeHang(); } else { setRope(ropeA, [w.clone(), lv(w, cut, 0.5).add(V(0, -0.05, 0)), cut.clone().add(V(0, -0.12, 0.05))]); setRope(ropeB, ropeOn(cut.clone().add(V(0, -0.05, 0.2)), LIPP, gDS, 10)); }
    K.c = cut;
  }, () => seatCam({ shake: 0.006 }, 1.5, 0.7), { preset: 'crashFace' });
  sh('Joe falls into the dark.', 'desc', 'night', (tv, u) => { ctx.GROUND = () => 0; const P = DS.HANG.clone().add(V(0, -14 * u * u - 1.2 * u, 0)); place(joe, P.x, P.y, P.z, Math.PI); fallPose(joe, u, tv); setRope(ropeA, [joe.point('waist'), joe.point('waist').add(V(0.1, 0.8, 0)), joe.point('waist').add(V(-0.1, 1.8, 0.2))]); blow(tv, 0.8); K.jf = face(joe); },
    () => camAt(DS.HANG.clone().add(V(0.4, 2.5, 1.8)), K.jf, 30, 6, K.jf, { shake: 0.004 }), { preset: 'followFall' });

  // ===== 5. THE CREVASSE ========================================================================================
  const onLedge = (tv, s = {}) => { sitSnow(joe, 0.4, 0.6, 2.8, tv, () => 0, { ...TENSE, worry: 0.8, ...s }); };
  sh('Joe falls a long way.', 'crev', 'crevNight', (tv, u) => { ctx.GROUND = () => 0; const y = CV.ROOF - 1 - 15 * u * u; place(joe, 0.2, y, 0.6, 0.5 + u); fallPose(joe, u, tv); joe.root.rotation.x = 0.4 + u; joe.root.updateMatrixWorld(true); K.jf = face(joe); },
    () => camAt(V(1.2, CV.ROOF - 2, 6), K.jf, 26, 8, K.jf, { shake: 0.004 }), { preset: 'followFall' });
  sh('He crashes through snow', 'crev', 'crevNight', (tv, u) => { if (u < 0.3) { ctx.GROUND = () => 0; place(joe, 0.3, 2.5 * (1 - u / 0.3), 0.6, 1.2); fallPose(joe, 0.8, tv); } else onLedge(tv, { ...SHOCK, eyeOpen: 0.3 }); K.jf = face(joe); },
    (tv, u) => camAt(V(2.4, 1.2, 3.6), V(0.3, 0.3, 0.6), 30, 5, V(0.3, 0.4, 0.6), { shake: 0.002 + 0.01 * Math.max(0, 1 - Math.abs(u - 0.32) * 8), flashWhite: 0.35 * Math.max(0, 1 - Math.abs(u - 0.3) * 10) }), { preset: 'drift', push: 0.08 });
  sh("He's alive.", 'crev', 'crevNight', (tv, u) => onLedge(tv, { eyeOpen: 0.4 + 0.6 * ease(u), lookY: 0.4, mouth: 'open', mouthOpen: 0.2 }),
    () => camFace(joe, 0.8, -0.2, 0.05, 50, 2.4), { preset: 'pushFace' });
  sh("He's landed on a ledge of snow", 'crev', 'crevNight', (tv) => onLedge(tv, { lookX: 0.4 }),
    () => camAt(V(0, -6, 14), V(0, 0, 0), 22, 12, V(0, 0, 0.6)), { preset: 'pullReveal' });
  sh('Above him, far away, a small hole of night sky.', 'crev', 'crevNight', (tv) => onLedge(tv, { lookY: 1, eyeOpen: 1.1 }),
    () => camAt(V(0.9, 0.8, 1.4), CV.HOLE.clone().add(V(0, 1, 0)), 24, 10, CV.HOLE), { preset: 'craneUp', crane: 0.1 });
  sh('Below him, the ledge drops away into blackness.', 'crev', 'crevNight', (tv) => onLedge(tv, { lookY: -0.6, lookX: 0.3 }),
    () => camAt(V(1.4, 0.6, 2.6), V(0.4, -14, 4.8), 26, 8, V(0.4, -2, 3)), { preset: 'drift', push: 0.1 });
  sh('He tries to climb up.', 'crev', 'crevNight', (tv, u) => { ctx.GROUND = () => 0; const cy = (u * 2) % 1, up = cy < 0.7 ? ease(cy / 0.7) : 1 - ease((cy - 0.7) / 0.3); stand(joe, 0.6, 0.7, Math.PI / 2 + 0.2, tv, 2, { ...TENSE, worry: 1, brow: 0.8, lookY: 0.6 + 0.2 * up, knee: 0.15 + 0.6 * up, pant: 1, shock: cy > 0.72 ? 0.6 : 0 }, 0); joe.root.rotation.x = 0.1 + 0.15 * up; joe.root.position.y = 0.05 + 0.32 * up; joe.root.updateMatrixWorld(true); const wx = CV.w(0.7, 1.5) - 0.05; hands(joe, V(wx, 1.6 + 0.55 * up, 0.5), V(wx, 1.25 + 0.5 * up, 0.95), { fixed: false, hR: 'open', hL: 'open' }); brokenLeg(joe, -0.3, 0.05); },
    () => camAt(V(-1.6, 1.4, 2.6), V(1.2, 1.5, 0.7), 32, 4, V(0.6, 1.4, 0.7)), { preset: 'slideFaces' });
  sh('He shouts for Simon.', 'crev', 'crevNight', (tv) => onLedge(tv, { ...SHOCK, mouth: 'open', mouthOpen: 0.9, lookY: 1 }),
    () => camFace(joe, 1.2, 0.3, 0.8, 32, 3), { preset: 'crashFace' });
  sh('Nobody answers.', 'crev', 'crevNight', (tv) => onLedge(tv, { worry: 1, mouth: 'flat', lookY: 0.7 }),
    () => camAt(V(0, CV.ROOF - 1, 1.2), V(0.3, 0, 0.6), 24, 14, V(0.3, 0, 0.6)), { preset: 'pullReveal' });
  sh('So Joe makes the choice that saves his life.', 'crev', 'crevNight', (tv) => onLedge(tv, { ...CALM, worry: 0.5, brow: 0.3, lookY: -0.4 }),
    () => camFace(joe, 0.75, 0.25, 0, 55, 2.2), { preset: 'pushFace' });
  sh("If he can't go up, he'll go down.", 'crev', 'crevNight', (tv) => onLedge(tv, { ...TENSE, lookY: -0.8 }),
    () => camAt(face(joe).add(V(-0.3, 0.5, -0.6)), V(0.4, -16, 5), 28, 6, face(joe)), { preset: 'followFall' });
  const abseil = (tv, y, s = {}) => { ctx.GROUND = () => 0; place(joe, 0.3, y, 2.9, 0); joe.set({ ...TENSE, worry: 0.8, knee: 0.5, lookY: -0.5, blink: blinkAt(tv, 2), ...s }); joe.root.rotation.x = -0.25; joe.root.updateMatrixWorld(true); const top = V(0.3, 0.05, 2.0), w = waist(joe); hands(joe, w.clone().add(V(0.05, 0.4, -0.15)), w.clone().add(V(-0.1, -0.1, 0.15))); setRope(ropeA, [top, lv(top, w, 0.5).add(V(0, 0, 0.1)), w.clone(), w.clone().add(V(-0.05, -0.6, 0.15)), w.clone().add(V(-0.05, -1.6, 0.1))]); axeJ.visible = true; axeJ.position.copy(top).add(V(0, 0, -0.2)); axeJ.rotation.set(0.3, 0, 0); brokenLeg(joe, -0.2, 0.05); K.jf = face(joe); K.jw = w; };
  sh('He takes the rope, and lowers himself deeper', 'crev', 'crevNight', (tv, u) => abseil(tv, -1.2 - 6 * u),
    () => camAt(K.jw.clone().add(V(1.6, 0.8, 2.6)), K.jw, 30, 4, K.jw), { preset: 'craneDown' });
  sh('Into the dark.', 'crev', 'crevNight', (tv, u) => abseil(tv, -8 - 8 * u, { worry: 1, eyeOpen: 0.8 }),
    () => camAt(K.jf.clone().add(V(0.4, -0.9, 0.9)), K.jf, 40, 3, K.jf), { preset: 'drift', push: 0.1 });
  sh('And it does.', 'crev', 'crevNight', (tv, u) => { abseil(tv, CV.FLOOR + 0.05 + 1.2 * (1 - ease(clamp01(u * 1.5)))); K.f = joe.point('footL'); },
    () => camAt(V(2.6, CV.FLOOR + 1.0, 6.0), V(0.3, CV.FLOOR + 1.5, 2.9), 28, 5, V(0.3, CV.FLOOR + 1.0, 2.9)), { preset: 'drift', push: 0.1 });
  sh('He reaches the floor of snow below.', 'crev', 'crevNight', (tv, u) => { CU.light(0.4 * u); sitSnow(joe, 0.3, 2.6, Math.PI + 0.3 * ease(u), tv, () => CV.FLOOR, { ...TENSE, worry: 0.6, lookY: 0.1, lookX: -0.3 }); },
    () => camAt(V(1.4, CV.FLOOR + 1.6, 6), V(0, CV.FLOOR + 2, -30), 26, 8, V(0.3, CV.FLOOR + 0.8, 2.6)), { preset: 'drift', push: 0.08 });
  sh('A slope of snow.', 'crev', 'crevDay', (tv, u) => { CU.light(0.5 + 0.5 * ease(u)); sitSnow(joe, 0.3, 2.6, Math.PI, tv, () => CV.FLOOR, { ...JOY, mouthOpen: 0.4, eyeOpen: 1.15, lookY: 0.3 }); },
    () => camAt(V(-0.6, CV.FLOOR + 1.3, 4.6), V(0, CV.ROOF, -46), 24, 10, V(0, CV.FLOOR + 6, -36)), { preset: 'pushFace', push: 0.18 });
  sh('Hours later, dragging himself up that slope', 'crev', 'crevDay', (tv, u) => { CU.light(1); const z = lerp(-30, -44, u); crawl(joe, V(0, 0, -30), V(0, 0, -44.5), u, tv, (x, zz) => CV.slopeY(zz), { lookY: 0.7 }, 0.35); },
    () => camAt(K.jm.clone().add(V(1.6, -1.2, 3.2)), K.jm.clone().add(V(0, 1, -2)), 26, 6, K.jm), { preset: 'craneUp', crane: 0.3 });
  sh("He's out.", 'glac', 'glacier', (tv, u) => { crawl(joe, V(0, 0, -44), V(0, 0, -41), u, tv, gGL, { ...JOY, mouthOpen: 0.3, lookY: 0.6, eyeOpen: 0.6 }); },
    () => camAt(K.jm.clone().add(V(1.6, 0.7, 2.4)), K.jf, 35, 4, K.jf, { flashWhite: 0.15 }), { preset: 'pushFace' });
  sh('But base camp is miles away', 'glac', 'glacier', (tv, u) => { crawl(joe, V(0, 0, -41), V(0, 0, -39), u, tv, gGL); },
    () => camAt(V(-8, GL.h(0, -50) + 26, -60), V(0, 0, 120), 24, 22, K.jm), { preset: 'pullReveal' });
  sh("And he can't walk.", 'glac', 'glacier', (tv, u) => { crawl(joe, V(0, 0, -39), V(0.2, 0, -37), u, tv, gGL, { worry: 1 }); },
    () => camAt(K.jm.clone().add(V(-1.4, 0.3, -1.6)), K.jm.clone().add(V(0, 0.1, -0.4)), 35, 3, K.jm), { preset: 'drift', push: 0.08 });

  // ===== 6. THE CRAWL ===========================================================================================
  sh('That night, Simon digs a cave in the snow', 'desc', 'night', (tv, u) => { ctx.GROUND = gDS; kneel(simon, 0.2, -0.9, Math.PI, tv, 3, { ...TENSE, worry: 0.9, brow: 0.7, lookY: -0.3, pant: 1, hunch: 0.45 }); simon.root.updateMatrixWorld(true); const c = simon.point('chest'), f = fwdOf(simon), r = rightOf(simon), ph = tv * 4.2; const dig = (o, sd) => { const k = 0.5 + 0.5 * Math.sin(ph + o), h = c.clone().addScaledVector(f, 0.3 + 0.12 * k).addScaledVector(r, sd * 0.14); h.y = gDS(h.x, h.z) + 0.04 + 0.16 * (1 - k); return h; }; hands(simon, dig(0, 1), dig(Math.PI, -1), { fixed: false, hR: 'open', hL: 'open' }); { const cp = c.clone().addScaledVector(f, 1.25); cp.y = gDS(cp.x, cp.z) - 0.22; K.cave = cp; snowCave.visible = true; snowCave.position.copy(cp); snowCave.rotation.set(0, Math.atan2(-f.x, -f.z), 0); const hk = 0.3 + 0.25 * ease(u); snowCave.getObjectByName('hole').scale.set(hk, hk * 0.8, 0.12); } blow(tv, 1); K.m = simon.point('chest'); },
    () => camAt(K.m.clone().addScaledVector(fwdOf(simon), -1.3).addScaledVector(rightOf(simon), 1.5).add(V(0, 0.5, 0)), K.m.clone().lerp(K.cave, 0.55), 28, 4, K.m, { shake: 0.003 }), { preset: 'drift', push: 0.06 });
  sh('Frozen, exhausted, not knowing', 'desc', 'night', (tv, u) => { ctx.GROUND = () => 0; ctx.seatAt(simon, 0, -0.15, 0, SEAT_Y + 0.06, tv, 3, { ...TENSE, worry: 1, brow: 0.9, eyeOpen: 0.5, lookY: -0.4, hunch: 0.5, pant: 0.4, knee: 1.2 }); simon.root.rotation.x = -0.1; simon.root.updateMatrixWorld(true); const c = simon.point('chest'), f = fwdOf(simon), r = rightOf(simon); hands(simon, c.clone().addScaledVector(f, 0.14).addScaledVector(r, -0.13).add(V(0, -0.04, 0)), c.clone().addScaledVector(f, 0.14).addScaledVector(r, 0.13).add(V(0, -0.06, 0)), { fixed: false }); blow(tv, 1); },
    () => camFace(simon, 1.6, 0.4, -0.3, 38, 2.6, 0.05, { shake: 0.002 }), { preset: 'drift', push: 0.05 });
  sh('Simon had climbed down alone.', 'desc', 'dawn', (tv, u) => { ctx.GROUND = (x, z) => DS.lipY - DS.DROP; const A = V(-14, 0, DS.LIP + 3), B = V(-6, 0, DS.LIP + 6); ctx.walkTo(simon, A, B, 0.2 + 0.6 * u, 6, { ...TENSE, worry: 0.9, brow: 0.7, lookY: -0.2 }); simon.set({ walkAmt: 0.55, hunch: 0.35 }); const w = waist(simon); setRope(ropeA, [w, w.clone().add(V(0.05, -0.4, -0.15)), w.clone().add(V(0.1, -0.75, -0.3))]); K.m = simon.root.position.clone(); },
    () => camAt(K.m.clone().add(V(-6, 3.5, 9)), K.m.clone().add(V(0, 1, 0)), 26, 10, K.m), { preset: 'slideFaces' });
  sh('On the way, he passed the crevasse.', 'desc', 'dawn', (tv, u) => { const gy = DS.lipY - DS.DROP, z = DS.BRIDGE.z - 2.6; walkG(simon, V(-0.3, 0, z - 0.25), V(1.6, 0, z + 0.2), u, () => gy, 1.7, { ...TENSE, worry: 1, brow: 0.8, lookY: -0.7, pant: 0.5 }); K.m = simon.point('chest'); },
    () => camAt(V(3, DS.lipY - DS.DROP + 1.6, DS.BRIDGE.z + 3.5), V(0.4, DS.lipY - DS.DROP + 0.6, DS.BRIDGE.z - 1), 30, 6, K.m), { preset: 'orbitHero' });
  sh('Nobody could have survived that fall.', 'desc', 'dawn', (tv) => { const gy = DS.lipY - DS.DROP; ctx.GROUND = () => gy; stand(simon, 0.6, DS.BRIDGE.z - 2.6, 0.1, tv, 3, { ...TENSE, worry: 1, brow: 1, eyeOpen: 0.5, mouth: 'flat', lookY: -0.6 }); },
    () => camFace(simon, 0.8, 0.2, -0.05, 55, 2.2), { preset: 'pushFace' });
  sh('So he went on down, alone', 'glac', 'late', (tv, u) => { walkG(simon, V(-6, 0, 10), V(-4, 0, 40), 0.1 + 0.5 * u, gGL, 5, { ...TENSE, worry: 1, brow: 0.8, lookY: -0.3 }); simon.set({ walkAmt: 0.5, hunch: 0.4 }); K.m = simon.root.position.clone(); },
    () => camAt(K.m.clone().add(V(4, 2.4, -9)), K.m.clone().add(V(0, 0.9, 0)), 26, 10, K.m), { preset: 'pullReveal' });
  sh("Joe doesn't know any of that.", 'glac', 'glacier', (tv, u) => { sitSnow(joe, 0.2, -36, 0.1, tv, gGL, { ...TENSE, worry: 0.6, lookY: 0.1 }); },
    () => camAt(face(joe).add(V(0.55, 0.35, -1.3)), face(joe).add(V(-0.4, -0.3, 5)), 32, 4, face(joe)), { preset: 'pushFace' });
  sh('So he starts to crawl.', 'glac', 'glacier', (tv, u) => crawl(joe, V(0.2, 0, -36), V(0.3, 0, -33), u, tv, gGL),
    () => camAt(K.jm.clone().add(V(0.8, 0.25, 2.2)), K.jf, 30, 3, K.jf), { preset: 'drift', push: 0.08 });
  sh('Across the glacier, on his hands', 'glac', 'glacier', (tv, u) => crawl(joe, V(0.3, 0, -30), V(0.6, 0, -22), u, tv, gGL),
    () => camAt(K.jm.clone().add(V(3.2, 0.5, 0.4)), K.jm.clone().add(V(0, 0.3, 0)), 28, 5, K.jm, { zm: null }), { preset: 'slideFaces', slide: 0.3, aim: 1 });
  sh('The glacier is full of hidden crevasses.', 'glac', 'glacier', (tv, u) => crawl(joe, V(0.6, 0, -22), V(0.7, 0, -20), u, tv, gGL),
    () => camAt(V(-11, GL.h(0, -30) + 9, -38), V(0.6, GL.h(0, -21), -17), 24, 16, K.jm), { preset: 'pullReveal' });
  sh('So he follows the only guide he has', 'glac', 'glacier', (tv, u) => crawl(joe, V(0.75, 0, -19), V(0.8, 0, -16.5), u, tv, gGL, { lookY: 0.2 }),
    () => camAt(K.jm.clone().add(V(0.9, 0.35, 3.2)), K.jm.clone().add(V(0.1, 0.1, 0.8)), 30, 4, K.jm), { preset: 'drift', push: 0.08 });
  sh('Then fresh snow falls...', 'glac', (tv, u) => mixL('glacier', 'storm', ease(clamp01(u * 1.5))), (tv, u) => { GU.snowed(ease(clamp01(u * 1.3 - 0.1))); blow(tv, 0.4 + 0.8 * u, V(0.4, -0.5, 0.3)); crawl(joe, V(0.8, 0, -16.4), V(0.85, 0, -15.6), u, tv, gGL, { lookY: 0.8, worry: 1, brow: 0.8 }, 1.2, 0.5); },
    () => camAt(K.jm.clone().add(V(-1.4, 2.2, -1.6)), K.jm.clone().add(V(0.3, 0, 2.4)), 28, 6, K.jm.clone().add(V(0, 0, 1.6))), { preset: 'craneDown' });
  sh('When the glacier ends, it gets worse.', 'mor', 'rocks', (tv, u) => crawl(joe, V(0, 0, -10), V(0.2, 0, -8), u, tv, gMO),
    () => camAt(V(14, MO.h(0, -20) + 10, -26), V(0, MO.h(0, 20), 30), 22, 20, K.jm), { preset: 'pullReveal' });
  const hop = (tv, x, z, u, s = {}) => { ctx.GROUND = gMO; const b = Math.abs(Math.sin(tv * Math.PI * 1.5)); stand(joe, x, z + u * 1.2, 0.05, tv, 2, { ...TENSE, worry: 1, brow: 0.7, knee: 0.45 * (1 - b), hunch: 0.25 + 0.1 * (1 - b), pant: 1, ...s }); joe.root.position.y += 0.2 * b - 0.05 * (1 - b); joe.root.updateMatrixWorld(true); const c = joe.point('chest'), f = fwdOf(joe), r = rightOf(joe); const tip = c.clone().addScaledVector(f, 0.35).addScaledVector(r, 0.38); tip.y = gMO(tip.x, tip.z) + 0.66; axeJ.visible = true; axeJ.position.copy(tip); axeJ.rotation.set(Math.PI, joe.root.rotation.y, 0); axeJ.updateMatrixWorld(true); hands(joe, axeJ.localToWorld(V(0, 0.08, -0.04)), null, { fixed: false }); brokenLeg(joe, -0.5, 0.2); K.jm = joe.root.position.clone(); K.jm.y = gMO(K.jm.x, K.jm.z); /* ground under him: the camera must not ride the hop */ };
  sh('To keep going, he plays a game with his watch.', 'mor', 'rocks', (tv, u) => { sitSnow(joe, 0.2, -8.4, 0.1, tv, gMO, { ...TENSE, worry: 0.7, brow: 0.5, lookY: -0.55, lookX: 0.35, pitch: -0.3 }); watch.visible = true; { const c = joe.point('chest'), f = fwdOf(joe), r = rightOf(joe); joe.set({ handL: 'relax' }); joe.reach('L', c.clone().addScaledVector(f, 0.3).addScaledVector(r, -0.02).add(V(0, -0.02 + 0.02 * Math.sin(tv * 1.3), 0)), { fixed: false, quiet: true }); } K.jf = face(joe); K.h = joe.point('handL'); },
    () => { const M = lv(K.jf, K.h, 0.45); return camAt(M.clone().add(V(-0.9, 0.15, 1.5)), M, 35, 3, M); }, { preset: 'pushFace' });
  sh('He picks a rock up ahead', 'mor', 'rocks', (tv, u) => { boulder.visible = true; boulder.position.copy(V(0.45, MO.h(0.45, -3.2) + 0.3, -3.2)); crawl(joe, V(0.25, 0, -8), V(0.3, 0, -3.8), 0.03 * u, tv, gMO, { lookY: 0.7, lookX: 0.1 }, 1.25, 0.4); },
    () => camAt(K.jm.clone().add(V(-1.3, 1.2, -1.6)), V(0.45, MO.h(0.45, -3.2) + 0.3, -3.2), 32, 6, V(0.45, MO.h(0.45, -3.2) + 0.3, -3.2)), { preset: 'drift', push: 0.06 });
  sh('If he makes it, he picks the next one.', 'mor', 'rocks', (tv, u) => { boulder.visible = true; boulder.position.copy(V(0.45, MO.h(0.45, -3.2) + 0.3, -3.2)); crawl(joe, V(0.28, 0, -5.6), V(0.3, 0, -4.1), u, tv, gMO, { worry: 0.6, lookY: 0.5 }); if (u > 0.75) { joe.set({ handR: 'open' }); joe.reach('R', boulder.position.clone().add(V(-0.12, 0.28, -0.3)), { fixed: true, quiet: true }); } },
    () => camAt(K.jm.clone().add(V(2.3, 0.75, -1.1)), K.jm.clone().add(V(0, 0.3, 0.9)), 30, 5, K.jm), { preset: 'slideFaces', slide: 0.2 });
  sh("If he doesn't, he's furious with himself.", 'mor', 'rocks', (tv, u) => { crawl(joe, V(0.2, 0, -7), V(0.25, 0, -6), 0.1, tv, gMO, { worry: 0, brow: -0.8, mouth: 'flat', eyeOpen: 0.8, lookY: 0.3, pant: 1.2 }, 1.2, 0.2); const c = joe.point('chest'), f = fwdOf(joe), r = rightOf(joe), hit = c.clone().addScaledVector(f, 0.3).addScaledVector(r, 0.2); hit.y = gMO(hit.x, hit.z) + 0.06 + 0.2 * Math.abs(Math.sin(tv * 4.5)); joe.set({ handR: 'fist' }); joe.reach('R', hit, { fixed: true, quiet: true }); },
    () => camFace(joe, 1.9, 0.95, -0.6, 32, 3, 0, { shake: 0.004 }), { preset: 'drift', push: 0.08 });
  sh("And then there's a voice in his head.", 'mor', (tv, u) => mixL('rocks', 'dawn', 0.4 * ease(u)), (tv, u) => crawl(joe, V(0.2, 0, -6), V(0.25, 0, -5.5), 0.2, tv, gMO, { worry: 0.4, brow: 0.6, eyeOpen: 1.15, lookY: 0.6, lookX: -0.3 }, 1.25, 0.1),
    () => camFace(joe, 1.2, 0.35, -0.4, 45, 2.4), { preset: 'pushFace' });
  sh('It tells him what to do, and he does it.', 'mor', 'rocks', (tv, u) => crawl(joe, V(0.2, 0, -5.4), V(0.3, 0, -3.4), u, tv, gMO, { worry: 0.3, brow: 0.2, lookY: 0.5 }, 1.2, 2.0),
    () => camAt(K.jm.clone().add(V(1.6, 0.4, 2.0)), K.jm.clone().add(V(0, 0.25, 0.4)), 30, 4, K.jm), { preset: 'drift', push: 0.08 });
  sh('He crawls.', 'mor', 'rocks', (tv, u) => crawl(joe, V(0, 0, -6), V(0.1, 0, -4.8), u, tv, gMO),
    () => camAt(K.jm.clone().add(V(2.6, 0.9, 1.0)), K.jm.clone().add(V(0, 0.3, 0.3)), 30, 5, K.jm), { preset: 'drift', push: 0.08 });
  sh('He hops.', 'mor', 'rocks', (tv, u) => hop(tv, 0.1, -4.6, u),
    () => camAt(K.jm.clone().add(V(-2.2, 1.0, 2.0)), K.jm.clone().add(V(0, 0.9, 0)), 30, 4, K.jm), { preset: 'drift', push: 0.06 });
  sh('He falls.', 'mor', 'rocks', (tv, u) => { if (u < 0.25) hop(tv, 0.1, -3.2, u * 0.6, { ...SHOCK }); else sitSnow(joe, 0.2, -2.6, 0.3, tv, gMO, { ...TENSE, worry: 1, brow: 1, eyeOpen: 0.3 }); K.jm = joe.root.position.clone(); },
    () => camAt(V(1.8, MO.h(0, -3) + 1.0, -0.4), V(0.2, MO.h(0, -3) + 0.4, -2.8), 32, 4, V(0.2, MO.h(0, -3) + 0.5, -2.8), { shake: 0.004 }), { preset: 'crashFace' });
  sh('He gets up again.', 'mor', 'rocks', (tv, u) => hop(tv, 0.2, -2.2, u * 0.5, { ...TENSE, worry: 0.8, brow: 0.9, mouth: 'flat', lookY: 0.2 }),
    () => camAt(K.jm.clone().add(V(2.4, 0.8, 0.8)), K.jm.clone().add(V(0, 1.1, 0)), 30, 4, K.jm), { preset: 'groundLookUp' });
  sh('He has no food at all.', 'mor', 'rocks', (tv) => sitSnow(joe, 0.3, 0, 2.9, tv, gMO, { ...TENSE, worry: 1, brow: 0.9, eyeOpen: 0.5, mouth: 'flat' }),
    () => camFace(joe, 0.9, 0.3, 0, 50, 2.6), { preset: 'pushFace' });
  sh('Almost no water.', 'mor', 'rocks', (tv, u) => { ctx.GROUND = gMO; kneel(joe, 2.7, 2.2, Math.PI / 2, tv, 2, { ...TENSE, worry: 0.9, lookY: -0.7 }); const wx = 3 + 1.2 * Math.sin(2.4 * 0.2), wpt = V(wx, MO.h(wx, 2.4) + 0.05 + 0.12 * ease(clamp01(u * 2 - 0.6)), 2.4); hands(joe, wpt, wpt.clone().add(V(0.04, 0.01, 0.09)), { fixed: false, hR: 'open', hL: 'open' }); brokenLeg(joe, -1.0, 0.1); K.h = wpt; },
    () => { const M = lv(K.h, face(joe), 0.5); return camAt(M.clone().add(V(-1.3, 0.7, 1.5)), M, 32, 3.5, M); }, { preset: 'craneDown' });
  sh('One rock. Then the next.', 'mor', 'rocks', (tv, u) => crawl(joe, V(0.1, 0, 4), V(0.2, 0, 6), u, tv, gMO, {}, 1.2, 2.2),
    () => { const h = lv(joe.point('handR'), face(joe), 0.5); return camAt(h.clone().add(V(1.7, 0.6, 1.4)), h, 32, 3.5, h); }, { preset: 'drift', push: 0.1 });
  sh('Day turns to night, and back to day.', 'mor', (tv, u) => (u < 0.5 ? mixL('rocks', 'moon', ease(u * 2)) : mixL('moon', 'dawn', ease(u * 2 - 1))), (tv, u) => { MU.camp(Math.sin(Math.PI * u)); crawl(joe, V(0.2, 0, 7), V(0.4, 0, 16), u, tv, gMO); },
    () => camAt(V(9, MO.h(0, 6) + 6, 2), K.jm.clone().add(V(0, 0, 8)), 24, 14, K.jm, { zm: 'still' }), { preset: 'drift' });
  sh('His mind starts to slip.', 'mor', (tv, u) => mixL('dawn', 'rocks', ease(u)), (tv, u) => { sitSnow(joe, 0.4, 16.4, 2.9, tv, gMO, { ...TENSE, worry: 0.8, eyeOpen: 0.45, lookY: 0.2, lookX: 0.4 * Math.sin(tv * 0.7), pitch: -0.2 }); joe.root.rotation.z = 0.07 * Math.sin(tv * 0.9); joe.root.updateMatrixWorld(true); },
    (tv) => camFace(joe, 1.4, -0.4, 0.1, 40, 1.8, 0, { roll: 0.06 * Math.sin(tv * 0.6) }), { preset: 'drift', push: 0.05 });
  sh('A pop song gets stuck in his head', 'mor', 'rocks', (tv, u) => sitSnow(joe, 0.4, 16.4, 2.9, tv, gMO, { ...TENSE, worry: 1, brow: 0.9, eyeOpen: 0.25, mouth: 'flat', yaw: 0.32 * Math.sin(tv * 3.8), pitch: -0.15 }),
    () => camFace(joe, 1.6, 0.3, -0.35, 38, 2.4, 0.08), { preset: 'drift', push: 0.06 });
  sh('And he thinks:', 'mor', 'rocks', (tv, u) => crawl(joe, V(0.4, 0, 16.6), V(0.5, 0, 17.4), 0.2 * u, tv, gMO, { worry: 1, eyeOpen: 0.4 }, 1.5, 0.08),
    () => camAt(V(-7, MO.h(0, 17) + 8, 9), V(0.45, MO.h(0, 17), 17), 26, 14, V(0.45, MO.h(0, 17), 17)), { preset: 'pullReveal' });
  sh('Meanwhile, at base camp', 'camp', 'campDusk', (tv) => { ctx.GROUND = gBC; const R0 = BC.ROCK; ctx.seatAt(simon, R0.x, R0.z + 0.05, 0.6, BC.h(R0.x, R0.z) + 0.38, tv, 3, { ...TENSE, worry: 1, brow: 0.9, lookY: -0.4, mouth: 'flat' }); const c = simon.point('chest'); hands(simon, c.clone().addScaledVector(fwdOf(simon), 0.25).add(V(0.08, -0.2, 0)), c.clone().addScaledVector(fwdOf(simon), 0.25).add(V(-0.08, -0.22, 0))); standG(rich, -1.0, 3.6, -2.2, tv, 4, gBC, { ...SHOCK, shock: 0.2, mouth: 'o', mouthOpen: 0.4, worry: 0.8 }); rich.set({ handR: 'open' }); rich.reach('R', face(rich).addScaledVector(fwdOf(rich), 0.12).add(V(0, -0.1, 0))); K.m = lv(simon.point('chest'), rich.point('chest'), 0.5); },
    () => camAt(K.m.clone().add(V(-2.3, 0.7, 2.5)), K.m, 30, 4, K.m), { preset: 'slideFaces' });
  const mourn = (tv, s = {}) => { ctx.GROUND = gBC; const F = BC.FIRE; ctx.seatAt(simon, F.x - 0.9, F.z - 0.5, 2.0, BC.h(F.x, F.z) + 0.2, tv, 3, { ...TENSE, worry: 1, brow: 0.8, lookY: -0.4, hunch: 0.35, ...s }); ctx.seatAt(rich, F.x + 0.85, F.z - 0.55, -2.0, BC.h(F.x, F.z) + 0.2, tv, 4, { ...TENSE, worry: 0.9, brow: 0.7, lookY: -0.4, hunch: 0.35, ...s }); for (const p of [simon, rich]) { const c = p.point('chest'), f = fwdOf(p); hands(p, c.clone().addScaledVector(f, 0.28).add(V(0, -0.22, 0.04)), c.clone().addScaledVector(f, 0.28).add(V(0.02, -0.24, -0.04))); } K.m = lv(simon.point('chest'), rich.point('chest'), 0.5); };
  sh("They're in shock.", 'camp', 'campDusk', (tv) => mourn(tv),
    () => camAt(K.m.clone().add(V(0, 0.4, -3.6)), K.m, 30, 4, K.m), { preset: 'pushFace', push: 0.1 });
  sh("They burn Joe's clothes", 'camp', 'campNight', (tv, u) => { BU.fire(0.4 + 0.6 * ease(u), tv); BU.cloth.visible = u < 0.6; BU.lit(0.3); mourn(tv, { lookY: -0.2 }); },
    () => camAt(V(BC.FIRE.x + 0.4, BC.h(BC.FIRE.x, BC.FIRE.z) + 0.9, BC.FIRE.z + 2.4), V(BC.FIRE.x, BC.h(BC.FIRE.x, BC.FIRE.z) + 0.6, BC.FIRE.z - 0.3), 32, 4, V(BC.FIRE.x, 0.4, BC.FIRE.z)), { preset: 'craneDown' });
  sh('And they start to get ready to leave', 'camp', 'campNight', (tv, u) => { BU.fire(0.3, tv); BU.lit(1); ctx.GROUND = gBC; kneel(rich, 1.4, 1.6, -2.4, tv, 4, { ...TENSE, worry: 0.7, lookY: -0.6 }); hands(rich, V(1.72, BC.h(1.7, 1.2) + 0.48, 1.12 + 0.04 * Math.sin(tv * 4)), V(1.6, BC.h(1.6, 1.3) + 0.42, 1.32), { fixed: false }); K.m = rich.point('chest'); },
    () => camAt(K.m.clone().add(V(-1.6, 0.5, 1.8)), K.m, 35, 3, K.m), { preset: 'drift', push: 0.08 });
  sh('Joe is still out there, crawling toward them.', 'mor', 'moon', (tv, u) => { MU.camp(1); crawl(joe, V(0.2, 0, 18), V(0.4, 0, 22), u, tv, gMO, { lookY: 0.4 }); },
    () => camAt(K.jm.clone().add(V(-1.6, 1.4, -3.6)), MO.CAMP.clone(), 30, 8, K.jm), { preset: 'pullReveal' });
  sh('Nearly four days after the rope was cut.', 'mor', 'moon', (tv, u) => { MU.camp(1); crawl(joe, V(0.4, 0, 22), V(0.5, 0, 23.5), u, tv, gMO, { worry: 1, eyeOpen: 0.5 }); },
    () => camFace(joe, 1.6, 0.6, -0.5, 32, 4), { preset: 'pushFace' });
  sh("And they're packing up.", 'camp', 'campNight', (tv) => { BU.lit(1); BU.fire(0.2, tv); ctx.GROUND = gBC; kneel(simon, -1.4, 1.8, 2.2, tv, 3, { ...TENSE, worry: 0.8, lookY: -0.6 }); hands(simon, V(-1.62, BC.h(-1.6, 1.4) + 0.5, 1.42), V(-1.5, BC.h(-1.5, 1.4) + 0.44, 1.25 + 0.04 * Math.sin(tv * 5)), { fixed: false }); K.m = simon.point('chest'); },
    () => camAt(K.m.clone().add(V(2.4, 0.8, 2.6)), K.m, 32, 4, K.m), { preset: 'drift', push: 0.1 });

  // ===== 7. THE LAST NIGHT =======================================================================================
  const JP = V(5.5, 0, 11);
  sh("It's night. Joe is close to the camp now.", 'camp', 'campNight', (tv, u) => { BU.lit(1); crawl(joe, V(7, 0, 15), V(6, 0, 12.5), u, tv, gBC, { lookY: 0.4 }); },
    () => camAt(K.jm.clone().add(V(2.4, 1.3, 3.8)), V(0, 0.8, 0), 30, 8, K.jm), { preset: 'pushFace', push: 0.1 });
  sh("But he's too weak to go any farther.", 'camp', 'campNight', (tv, u) => { BU.lit(1); crawl(joe, V(6, 0, 12.5), JP, 0.2, tv, gBC, { worry: 1, eyeOpen: 0.4 }, 1.2 + 0.25 * ease(u), 0.2); },
    () => camAt(K.jm.clone().add(V(-3.0, 0.9, 1.2)), K.jm.clone().add(V(0, 0.25, 0)), 30, 4, K.jm), { preset: 'drift', push: 0.08 });
  sh('So he does the only thing he has left.', 'camp', 'campNight', (tv, u) => { BU.lit(1); crawl(joe, V(6, 0, 12.5), JP, 0.2, tv, gBC, { worry: 0.8, lookY: 0.8, pant: 1.2, mouthOpen: 0.35 * ease(clamp01(u * 1.5 - 0.5)) }, 1.45 - 0.4 * ease(u), 0.35); },
    () => camFace(joe, 1.6, -0.5, -0.5, 35, 3), { preset: 'pushFace' });
  sh('He shouts.', 'camp', 'campNight', (tv) => { BU.lit(1); crawl(joe, V(6, 0, 12.5), JP, 0.2, tv, gBC, { ...SHOCK, mouth: 'open', mouthOpen: 1, lookY: 0.9 }, 1.1, 0.1); },
    () => camFace(joe, 1.5, 0.5, -0.45, 35, 3), { preset: 'crashFace' });
  sh('"Simon!"', 'camp', 'campNight', (tv) => { BU.lit(1); crawl(joe, V(6, 0, 12.5), JP, 0.2, tv, gBC, { ...SHOCK, mouth: 'open', mouthOpen: 1.1, lookY: 0.9 }, 1.1, 0.1); },
    () => camAt(V(0.6, 1.4, 2.8), K.jm.clone().add(V(0, 0.4, 0)), 26, 10, K.jm), { preset: 'rushAtLens' });
  sh('In the tent, they hear a voice in the dark.', 'camp', 'campNight', (tv, u) => { BU.lit(1); ctx.GROUND = gBC; const T = BU.tent; const dp = T.localToWorld(V(0, 0, 1.25)); kneel(simon, dp.x, dp.z, 0.35, tv, 3, { ...SHOCK, shock: 0.3, lookX: 0.3, lookY: 0.1 }); simon.root.position.y -= 0.1; simon.root.updateMatrixWorld(true); K.m = face(simon); },
    () => camAt(K.m.clone().add(V(0.9, 0.2, 2.4)), K.m, 35, 3, K.m), { preset: 'pushFace' });
  sh('They go out into the night.', 'camp', 'campNight', (tv, u) => { BU.lit(1); crawl(joe, V(6, 0, 12.5), JP, 0.2, tv, gBC, { worry: 0.6, lookY: 0.7 }, 1.25, 0.1); if (u < 0.55) { walkG(simon, V(0.6, 0, 1.6), V(4.6, 0, 9.4), u / 0.55, gBC, 9, { ...SHOCK, shock: 0.2 }); walkG(rich, V(-0.2, 0, 2.2), V(3.6, 0, 9.4), u / 0.55 * 0.9, gBC, 9, { ...SHOCK, shock: 0.2 }); } else { ctx.GROUND = gBC; kneel(simon, 4.9, 10.2, 0.6, tv, 3, { ...JOY, mouthOpen: 0.5, worry: 0.6 }); hands(simon, joe.point('chest').add(V(-0.1, 0.12, -0.05)), joe.point('chest').add(V(0.08, 0.18, 0.05)), { fixed: false, hR: 'open', hL: 'open' }); standG(rich, 4.2, 10.6, 0.9, tv, 4, gBC, { ...SHOCK }); } K.m = lv(simon.root.position, joe.root.position, 0.6); },
    () => camAt(K.m.clone().add(V(4.5, 1.8, 3.2)), K.m.clone().add(V(0, 0.5, 0)), 26, 8, K.m), { preset: 'slideFaces' });
  const found = (tv, sj = {}, ss = {}) => { BU.lit(1); sitSnow(joe, 5.4, 10.9, -2.4, tv, gBC, { ...JOY, mouthOpen: 0.25, eyeOpen: 0.6, worry: 0.6, lookY: 0.2, ...sj }); ctx.GROUND = gBC; kneel(simon, 4.75, 10.35, 0.75, tv, 3, { ...JOY, mouthOpen: 0.45, worry: 0.7, ...ss }); hands(simon, joe.point('chest').add(V(-0.12, 0.14, -0.06)), joe.point('chest').add(V(0.1, 0.16, 0.06)), { fixed: false, hR: 'open', hL: 'open' }); standG(rich, 4.0, 11.4, 1.0, tv, 4, gBC, { ...JOY, mouthOpen: 0.4 }); K.m = lv(face(joe), face(simon), 0.5); };
  sh('Joe Simpson. Alive.', 'camp', 'campNight', (tv) => found(tv),
    () => camFace(joe, 1.3, 1.2, 0.1, 40, 2.8), { preset: 'pushFace' });
  sh('He has lost about a third of his body weight.', 'camp', 'campNight', (tv) => found(tv, { ...TENSE, worry: 0.9, eyeOpen: 0.45, mouthOpen: 0, pant: 1 }, { worry: 1, mouth: 'flat', mouthOpen: 0 }),
    () => camFace(joe, 1.1, 0.9, -0.05, 42, 2.6, 0.03), { preset: 'drift', push: 0.06 });
  sh('He made it back the night before', 'camp', 'campNight', (tv) => found(tv),
    () => camAt(K.m.clone().add(V(-4, 2.4, -6)), K.m, 26, 10, K.m), { preset: 'pullReveal' });
  sh('A few more hours', 'camp', 'dawn', (tv, u) => { BU.lit(0); ctx.GROUND = gBC; },
    () => camAt(V(4, 2.4, 9), V(0, 0.4, 0), 28, 10, V(0, 0.5, 0)), { preset: 'drift', push: 0.08 });
  sh('The friend Simon thought he had lost is alive.', 'camp', 'campNight', (tv) => found(tv, { ...JOY, mouthOpen: 0.3 }, { ...JOY, mouthOpen: 0.5, eyeOpen: 0.7 }),
    () => camAt(K.m.clone().add(V(1.2, 0.2, -1.4)), K.m, 40, 2.8, K.m), { preset: 'orbitHero' });
  sh("And even now, it isn't over.", 'camp', 'dawn', (tv, u) => { BU.lit(0); ctx.GROUND = gBC; const A = V(1.5, 0, 3), B = V(5.5, 0, 15), m = A.clone().lerp(B, 0.05 + 0.45 * u), d = B.clone().sub(A).normalize(), ry = Math.atan2(d.x, d.z), st = tv * 4.2; mule.visible = true; mule.position.set(m.x, gBC(m.x, m.z) + 0.03 * Math.abs(Math.sin(st)), m.z); mule.rotation.set(0, ry, 0); mule.userData.legs.forEach((g, i) => { g.rotation.x = 0.38 * Math.sin(st + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)); }); mule.userData.head.rotation.x = 0.06 * Math.sin(st * 2); mule.updateMatrixWorld(true); const back = mule.userData.back.getWorldPosition(V(0, 0, 0)); ctx.seatAt(joe, back.x, back.z, ry, back.y, tv, 2, { ...TENSE, worry: 0.7, lookY: -0.2, hunch: 0.35, pant: 0.6 }); joe.legs.forEach((g, i) => { g.hip.rotation.x = -0.75; g.hip.rotation.z = (i ? 1 : -1) * 0.42; g.knee.rotation.x = 0.7; }); joe.root.updateMatrixWorld(true); const nk = mule.userData.head.getWorldPosition(V(0, 0, 0)); hands(joe, nk.clone().lerp(back, 0.55).add(V(0.08, 0.1, 0)), nk.clone().lerp(back, 0.55).add(V(-0.08, 0.1, 0)), { fixed: false }); const lead = m.clone().addScaledVector(d, 1.7).add(V(0.5, 0, 0)); walkG(rich, lead.clone().addScaledVector(d, -0.3), lead, 0.5 + 0.5 * u, gBC, 4, { ...CALM, worry: 0.4 }); K.m = back; },
    () => camAt(K.m.clone().add(V(4.2, 0.4, 1.6)), K.m.clone().add(V(0, -0.35, 0.6)), 30, 8, K.m), { preset: 'slideFaces', slide: 0.25 });

  // ===== 8. AFTER ===============================================================================================
  sh('Joe needed six operations on his leg.', 'hosp', 'hosp', (tv) => { ctx.GROUND = () => 0; place(joeH, 0, 0, 0.88, 0); joeH.set({ blink: blinkAt(tv, 2), ...CALM, worry: 0.3 }); joeH.root.rotation.set(-Math.PI / 2 + 0.3, 0, 0); joeH.root.position.y = 0.82; joeH.root.updateMatrixWorld(true); HU.blanket.position.set(0, 0.86, 0.45); HU.blanket.scale.set(1.02, 1.6, 0.85); const c = joeH.point('chest'); hands(joeH, c.clone().add(V(-0.2, 0.03, 0.28)), c.clone().add(V(0.2, 0.03, 0.28)), { hR: 'open', hL: 'open' }); K.f = face(joeH); },
    () => camAt(K.f.clone().add(V(1.2, 0.5, 1.6)), K.f.clone().add(V(0, -0.1, 0.4)), 32, 4, K.f), { preset: 'slideFaces' });
  sh('The doctors told him he would never climb again.', 'hosp', 'hosp', (tv, u) => { ctx.GROUND = () => 0; place(joeH, 0, 0, 0.88, 0); joeH.set({ blink: blinkAt(tv, 2), ...TENSE, worry: 0.8, brow: 0.6, lookY: -0.4 - 0.2 * ease(u), lookX: 0.3 }); joeH.root.rotation.set(-Math.PI / 2 + 0.38, 0, 0); joeH.root.position.y = 0.82; joeH.root.updateMatrixWorld(true); HU.blanket.position.set(0, 0.86, 0.45); HU.blanket.scale.set(1.02, 1.6, 0.85); const c = joeH.point('chest'); hands(joeH, c.clone().add(V(-0.2, 0.03, 0.28)), c.clone().add(V(0.2, 0.03, 0.28)), { hR: 'relax', hL: 'relax' }); K.f = face(joeH); },
    () => camAt(K.f.clone().add(V(0.9, 0.35, 1.0)), K.f.clone().add(V(0, -0.08, 0.1)), 38, 2.6, K.f), { preset: 'pushFace' });
  sh('And then... he climbed again.', 'wall', 'face', (tv, u) => { onFace(joe, -0.4, -1.5 - 0.3 * u, tv, 2, { ...JOY, mouthOpen: 0.2, lookY: 0.6 }, (u * 2) % 1, [0, 1]); },
    () => { const c = joe.point('chest'); return camAt(c.clone().add(V(2.0, -0.3, -0.1)), c.clone().add(V(-0.2, 0.3, -0.3)), 30, 3.5, c); }, { preset: 'drift', push: 0.08 });
  sh('And he wrote a book', 'study', 'study', (tv) => { ctx.GROUND = () => 0; ctx.seatAt(joeS, ST.CHAIR.x, ST.CHAIR.z, Math.PI, 0.49, tv, 2, { ...CALM, lookY: -0.4 }); const k = Math.sin(tv * 9), k2 = Math.sin(tv * 11 + 1); const tw = SU2.tw.position; hands(joeS, V(tw.x - 0.08, tw.y + 0.14 + 0.02 * Math.max(0, k), tw.z + 0.1), V(tw.x + 0.08, tw.y + 0.14 + 0.02 * Math.max(0, k2), tw.z + 0.1), { hR: 'open', hL: 'open' }); K.f = face(joeS); },
    () => camAt(V(1.3, 1.3, 1.6), V(0, 0.95, 0.2), 32, 4, V(0, 1, 0.3)), { preset: 'slideFaces' });
  const proud = (tv, s = {}) => { ctx.GROUND = () => 0; ctx.seatAt(joeS, ST.CHAIR.x, ST.CHAIR.z, Math.PI, 0.49, tv, 2, { ...JOY, mouthOpen: 0.15, lookY: 0.1, ...s }); const tw = SU2.tw.position; hands(joeS, V(tw.x - 0.16, tw.y + 0.05, tw.z + 0.16), V(tw.x + 0.16, tw.y + 0.05, tw.z + 0.16), { hR: 'relax', hL: 'relax' }); K.f = face(joeS); };
  sh('The book won a top prize', 'study', 'study', (tv) => proud(tv),
    () => camAt(K.f.clone().add(V(0.4, 0.05, -1.3)), K.f.clone().add(V(0, -0.1, 0)), 40, 2.6, K.f), { preset: 'pushFace' });
  sh('The film won a BAFTA', 'study', 'study', (tv) => proud(tv, { mouthOpen: 0.35, lookX: -0.3 }),
    () => camAt(K.f.clone().add(V(1.0, 0.35, -1.5)), K.f.clone().add(V(0, -0.2, 0)), 32, 4, K.f), { preset: 'drift', push: 0.06 });
  sh('Back home, some people blamed Simon', 'camp', 'campDusk', (tv, u) => { ctx.GROUND = gBC; const R0 = BC.ROCK; ctx.seatAt(simon, R0.x, R0.z + 0.05, 0.9, BC.h(R0.x, R0.z) + 0.38, tv, 3, { ...TENSE, worry: 0.9, brow: 0.7, lookY: -0.5, hunch: 0.3 + 0.25 * ease(u), pitch: -0.5 * ease(u), yaw: 0.3 * Math.sin(tv * 0.7) }); const c = simon.point('chest'); hands(simon, c.clone().addScaledVector(fwdOf(simon), 0.25).add(V(0.08, -0.2, 0)), c.clone().addScaledVector(fwdOf(simon), 0.25).add(V(-0.08, -0.22, 0))); },
    () => camAt(V(BC.ROCK.x + 5, 1.6, BC.ROCK.z + 4), V(BC.ROCK.x, 0.9, BC.ROCK.z), 30, 6, V(BC.ROCK.x, 0.9, BC.ROCK.z)), { preset: 'pullReveal' });
  sh('But there was one person who always defended him.', 'camp', 'campDusk', (tv, u) => { ctx.GROUND = gBC; const R0 = BC.ROCK; ctx.seatAt(simon, R0.x, R0.z + 0.05, 0.9, BC.h(R0.x, R0.z) + 0.38, tv, 3, { ...CALM, worry: 0.6, lookY: lerp(-0.5, 0.2, ease(u)), lookX: 0.3 }); },
    () => camFace(simon, 1.0, 0.3, 0, 45, 2.6), { preset: 'pushFace' });
  sh('Joe.', 'top', 'sunset', (tv) => { standG(joe, -0.3, 0.4, -0.4, tv, 2, gSU, { ...CALM, brow: -0.15, mouth: 'line' }); },
    () => camFace(joe, 1.3, 0.35, 0.05, 45, 2.8), { preset: 'pushFace' });
  sh('He said Simon did exactly the right thing.', 'top', 'sunset', (tv) => { standG(joe, -0.35, 0.4, 0.1, tv, 2, gSU, { ...CALM, mouth: 'open', mouthOpen: 0.15, talk: tv, armL: 0.55 + 0.25 * Math.sin(tv * 1.7), elbowL: 0.7, crossL: -0.25, handL: 'open', yaw: 0.35 }); standG(simon, 0.45, 0.4, -0.1, tv, 3, gSU, { ...CALM, yaw: -0.4, pitch: 0.12 * Math.sin(tv * 2.2) }); K.m = lv(joe.point('chest'), simon.point('chest'), 0.5); },
    () => camAt(K.m.clone().add(V(0.4, 0.2, 3.4)), K.m.clone().add(V(0, 0.25, 0)), 32, 5, K.m), { preset: 'slideFaces' });
  sh('And by cutting it, Simon gave both of them a chance.', 'top', 'sunset', (tv) => { standG(joe, -0.35, 0.4, 0.1, tv, 2, gSU, { ...JOY, mouthOpen: 0.2 }); standG(simon, 0.45, 0.4, -0.1, tv, 3, gSU, { ...JOY, mouthOpen: 0.15 }); hands(joe, simon.point('chest').add(V(-0.12, 0.2, -0.05)), null, { fixed: false, hR: 'open' }); K.m = lv(face(joe), face(simon), 0.5); },
    () => camAt(K.m.clone().add(V(-0.5, -0.1, 1.8)), K.m, 45, 3, K.m), { preset: 'pushFace' });
  sh('In 2002, seventeen years later', 'camp', 'dawn', (tv, u) => { BU.lit(0); standG(joe, 1.0, 3.2, Math.PI, tv, 2, gBC, { ...CALM, lookY: 0.5 }); standG(simon, 1.85, 3.35, Math.PI - 0.1, tv, 3, gBC, { ...CALM, lookY: 0.5 }); K.m = lv(joe.point('head'), simon.point('head'), 0.5); },
    () => camAt(K.m.clone().add(V(0.6, 0.15, 3.2)), K.m.clone().add(V(-0.2, 0.9, -8)), 30, 8, K.m), { preset: 'drift', push: 0.06 });
  sh('For Joe, going back was hard.', 'camp', 'dawn', (tv, u) => { BU.lit(0); standG(joe, 1.0, 3.2, Math.PI + 0.25 * ease(u), tv, 2, gBC, { ...TENSE, worry: 0.8, brow: 0.6, lookY: 0.3 - 0.5 * ease(u), mouth: 'flat' }); standG(simon, 1.85, 3.35, Math.PI - 0.1, tv, 3, gBC, { ...CALM, lookY: 0.5 }); K.m = joe.point('face'); },
    () => camFace(joe, 1.4, 0.35, -0.15, 40, 2.6, 0.04), { preset: 'drift', push: 0.06 });
  sh('Two friends. One rope.', 'top', 'sunset', (tv) => { standG(joe, -0.35, 0.4, 0.1, tv, 2, gSU, { ...CALM }); standG(simon, 0.45, 0.4, -0.1, tv, 3, gSU, { ...CALM }); setRope(ropeA, ropeOn(waist(joe), waist(simon), gSU, 10)); K.m = lv(joe.point('chest'), simon.point('chest'), 0.5); },
    () => camAt(K.m.clone().add(V(-6, 0.4, 12)), K.m.clone().add(V(0, 0.6, 0)), 30, 12, K.m), { preset: 'craneUp' });
  sh('So, what would you have done?', 'desc', 'storm', (tv) => { inSeat(tv, { worry: 1, brow: 0.9, lookY: -0.3 }, 0.3, 0.2); hang(tv); ropeHang(); blow(tv, 1); knifeIn(simon, 1); },
    () => camAt(K.sw.clone().add(V(1.8, 0.6, 1.4)), K.sw.clone().add(V(0, 0.3, 0.4)), 35, 4, K.sw, { shake: 0.003 }), { preset: 'orbitHero' });
  sh('Tell me in the comments.', 'camp', 'dawn', () => {},
    () => camAt(V(0, 2.5, 16), V(-40, 520, -1700), 35, 22, V(-40, 500, -1700)), { preset: 'craneUp', crane: 0.1 });
  sh('And if you want more true stories', 'top', 'sunset', (tv) => { TU.rise(0); standG(joe, -0.35, 0.4, 2.6, tv, 2, gSU, { ...CALM }); standG(simon, 0.45, 0.4, 2.8, tv, 3, gSU, { ...CALM }); },
    (tv, u) => camAt(V(-3, 1.4, -5), V(1, -2, 20), 24, 16, V(0, 1, 0.4), { fade: Math.max(0, (u - 0.85) / 0.15) }), { preset: 'craneUp' });

  // snow crumbs sliding off the seat (k 0..1 = how much has broken off)
  function crumbAt(tv, k) { crumbs.visible = true; CR.forEach(([m, ph, dx]) => { const q = ((tv * 0.35 + ph) % 1); const z = 0.35 + q * 3; m.position.set(dx * 0.9, DS.h(dx, z) + 0.06, z); m.visible = q < 0.2 + 0.8 * k; }); }

  // ---------- resolve the shot times from the script lines ----------
  const SHOTS = SH.map((s) => ({ ...s, t: at(s.key, s.frac) - 0.12 })).sort((a, b) => a.t - b.t);
  SHOTS[0].t = -1;
  globalThis.__lfShots = SHOTS.map((s) => [s.key, +s.t.toFixed(2), s.set]); // QA: which line each shot starts on
  SHOTS.forEach((s, i) => { const e = i + 1 < SHOTS.length ? SHOTS[i + 1].t : DURATION; ctx.shot(s.t, e, s.set, s.light, s.cast, s.cam, s.zm ? { zm: s.zm } : {}); });

  // cards: places, numbers and turning points (true; spelled as the narrator says them)
  const C = (key, text, frac = 0, dur = 2.2) => [at(key, frac), at(key, frac) + dur, text];
  const CARDS = [
    C('Peru. June, 1985.', 'PERU · JUNE 1985', 0, 2.6),
    C('climb the west face of a mountain called Siula Grande', 'SIULA GRANDE', 0.45),
    C('More than six thousand three hundred metres high.', 'OVER 6,300 M', 0.1),
    C('Joe and Simon tell him', 'BACK IN ABOUT 5 DAYS', 0.4, 2.6),
    C('His leg is broken.', 'BROKEN LEG', 0, 1.8),
    C('They have two ropes', '2 ROPES × 150 FT', 0.3),
    C('He ties them together into one long rope', '300 FT', 0.6, 1.8),
    C('twenty minutes to reach it.', '20 MIN', 0, 2.2),
    C('Ten minutes.', '10 MIN', 0, 0.9), C('Thirty minutes.', '30 MIN', 0, 0.9), C('An hour.', '1 HOUR +', 0, 1.4),
    C('He has no food at all.', 'NO FOOD', 0.2, 1.8),
    C('Almost no water.', 'ALMOST NO WATER', 0, 1.8),
    C('Nearly four days after the rope was cut.', 'NEARLY 4 DAYS', 0, 2.2),
    C('Joe needed six operations on his leg.', '6 OPERATIONS', 0.3, 2.2),
    C('He has lost about a third of his body weight.', 'A THIRD OF HIS BODY WEIGHT', 0.35, 2.4),
    C('He rides a mule for two days', '2 DAYS BY MULE', 0.1, 2.2),
    C('The doctors told him he would never climb again.', 'NEVER CLIMB AGAIN', 0.45, 2.0),
    C('The book won a top prize', 'BOARDMAN TASKER PRIZE', 0.3, 2.4),
    C('The film won a BAFTA', 'BAFTA · BEST BRITISH FILM', 0.25, 2.6),
    C('In 2002, seventeen years later', '2002', 0, 2.0),
    C('So, what would you have done?', 'HOLD ON... OR CUT THE ROPE?', 0.5, 3.2),
  ];
  const LOWER = [
    { s: at('Joe Simpson is twenty-five.'), e: at('Joe Simpson is twenty-five.') + 2.6, text: 'JOE SIMPSON', sub: '25, CLIMBER' },
    { s: at('Simon Yates is twenty-one.'), e: at('Simon Yates is twenty-one.') + 2.6, text: 'SIMON YATES', sub: '21, CLIMBER' },
    { s: at('And they leave someone behind', 0.5), e: at('And they leave someone behind', 0.5) + 2.8, text: 'RICHARD HAWKING', sub: 'WAITING AT BASE CAMP' },
  ];

  const ALL_PEOPLE = [joe, simon, rich, joeH, joeS];
  return ctx.finish({
    SETS, PROPS, LIGHTS, CARDS, LOWER,
    reset: (shot) => {
      K.snow = null; K.legs = []; watch.visible = false; cord.visible = false; mule.visible = false; GU.snowed(0); TU.rise(0); BU.lit(0); BU.fire(0, 0); BU.cloth.visible = true; CU.light(0); MU.camp(0);
      WU.axes.forEach((a) => { a.visible = false; });
      const mtn = MOUNTAIN_SETS.includes(shot.set);
      HELM.joe.visible = mtn; HELM.simon.visible = mtn; [...GLOVES.joe, ...GLOVES.simon].forEach((g) => { g.visible = mtn; });
      PACK.joe.visible = ['wall', 'top'].includes(shot.set) || (shot.set === 'camp' && shot.light === 'valley'); PACK.simon.visible = PACK.joe.visible || shot.set === 'glac';
      void ALL_PEOPLE;
    },
    after: (shot, tv, u, t) => {
      for (const [p, hip, knee] of K.legs || []) { p.legs[0].hip.rotation.x = hip; p.legs[0].knee.rotation.x = knee; p.root.updateMatrixWorld(true); }
      const s = K.snow; snow.userData.update(t, ctx.camera, s ? s[1] : 0, s ? s[2] : undefined);
    },
  });
}
export const LIGHT_NAMES = LIGHT_KEYS;
