// 3D toon person: big round head, expressive eyes with lids, brows, nose, mouth shapes, hair cap, ears,
// knees + elbows, walk / sit / gestures. One rig, dressed by options:
//  tsutomu (29, clean-shaven, white shirt, briefcase), bandaged tsutomu, boss (suit, glasses, moustache),
//  old tsutomu (93, white hair, glasses, cardigan).
import * as THREE from 'three';
import { tmesh as tmesh0, G, rbox } from './toon.js';
// every part of a person is a CHARACTER part: gets the ink-painted look when the ink style is on (toon.js setInk)
// skin gets lighter hatching (only the deep shadow, no cross-hatch) so faces stay clean, not stubbly
let SKINS = new Set();
let LIFE_N = 0; // creation order: a deterministic per-person phase for the life layer (same in every render process)
const tmesh = (geo, color, opts = {}) => tmesh0(geo, color, { hatch: SKINS.has(color) ? 0.3 : 1, ...opts, char: 1 });

const SKIN0 = '#f2a98a', SKIN_D0 = '#e08f72', INK = '#1a1720';

function piv(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
function put(parent, obj, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.set(sx, sy, sz); parent.add(obj); return obj;
}

// Zelva-style body parts (brain/zelva-characters.md): shaped limbs (lathe: rounded ends, taper, slight bulge),
// ink crease lines drawn as thin dark arcs/strokes on the clothes, real 5-finger hands with poses.
const geoCache = new Map();
function limbGeo(r0, r1, len, bulge = 0) { // r0 at the top (+y), r1 at the bottom, rounded caps; centred on 0
  const key = [r0, r1, len, bulge].join('_');
  if (geoCache.has(key)) return geoCache.get(key);
  const pts = [];
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(r1 * Math.sin(a), -len / 2 - r1 * Math.cos(a))); }
  for (let i = 1; i < 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(r1 + (r0 - r1) * t + bulge * Math.sin(Math.PI * t), -len / 2 + len * t)); }
  for (let i = 0; i <= 6; i++) { const a = Math.PI / 2 - (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(1e-4, r0 * Math.sin(a)), len / 2 + r0 * Math.cos(a))); }
  const g = new THREE.LatheGeometry(pts, 18);
  g.computeVertexNormals();
  geoCache.set(key, g);
  return g;
}
const INKL = '#231c22';
// a thin ink arc wrapped around the y axis of `parent` at height y: radius rx/rz (ellipse), arc length `arc` (rad),
// centred on direction c (0 = front +z, PI/2 = +x). Used for hems, cuffs and crease lines.
function inkArc(parent, rx, rz, y, arc, c = 0, tube = 0.0028, tilt = 0) {
  const g = new THREE.Group(); g.position.set(0, y, 0); g.rotation.set(tilt, 0, 0); parent.add(g);
  const r = new THREE.Group(); r.rotation.y = arc / 2 - (Math.PI / 2 - c); g.add(r);
  const m = tmesh(G.torus(1, tube / Math.max(rx, rz), arc), INKL, { outline: 0, flat: 1, hatch: 0 });
  m.rotation.x = Math.PI / 2; m.scale.set(rx, rz, (rx + rz) / 2); r.add(m);
  return g;
}
// a short straight ink stroke (crease) from a to b (local points of `parent`)
function inkLine(parent, a, b, w = 0.0028) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const m = tmesh(G.cyl(w, w * 0.6, L, 6), INKL, { outline: 0, flat: 1, hatch: 0 });
  m.position.copy(A).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  parent.add(m); return m;
}
// hand poses: per finger [base curl, tip curl] (index..pinky), thumb [fold across the palm, bend]
const HAND_POSES = {
  relax: { f: [[0.3, 0.35], [0.4, 0.4], [0.48, 0.45], [0.55, 0.5]], t: [0.35, 0.25] },
  open: { f: [[0.05, 0.05], [0.04, 0.04], [0.06, 0.05], [0.1, 0.06]], t: [0.0, 0.05], spread: 1 },
  flat: { f: [[0.02, 0.0], [0.02, 0.0], [0.02, 0.0], [0.03, 0.0]], t: [0.25, 0.0] },
  grip: { f: [[1.05, 1.0], [1.1, 1.05], [1.15, 1.1], [1.2, 1.1]], t: [0.85, 0.5] },
  fist: { f: [[1.55, 1.6], [1.6, 1.6], [1.6, 1.6], [1.6, 1.55]], t: [1.15, 0.7] },
  point: { f: [[0.02, 0.0], [1.6, 1.6], [1.6, 1.6], [1.6, 1.55]], t: [1.1, 0.6] },
};

export const PRESETS = {
  tsutomu: { shirt: '#eee5d3', trousers: '#3a4752', shoes: '#5e3020', hair: '#1d1a24', jacket: null, glasses: false, moustache: false, briefcase: true, watch: true, bandage: false, age: 0 },
  boss: { shirt: '#e9e2d4', trousers: '#4b4e5a', shoes: '#2a1f1c', hair: '#3a3436', jacket: '#56606b', tie: '#b8533a', glasses: true, moustache: true, briefcase: false, watch: false, bandage: false, age: 0.5 },
  // Day 2: Vesna (22, flight attendant, 1972): navy uniform jacket + skirt, scarf, hair in a low bun
  vesna: { shirt: '#f4efe6', trousers: '#26364f', shoes: '#1d1a24', hair: '#3a2219', jacket: '#26364f', scarf: '#d8452f', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0, female: true, skirt: true, bun: true, cap: true },
  vesnaHome: { shirt: '#e8743b', trousers: '#5a4a6a', shoes: '#4a2c22', hair: '#3a2219', jacket: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0, female: true, skirt: true, bun: false },
  vesnaHosp: { shirt: '#cfe0e6', trousers: '#cfe0e6', shoes: '#e9e2d4', hair: '#3a2219', jacket: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0, female: true, skirt: false, bun: false, gown: true },
  vesnaOld: { shirt: '#e9e2d4', trousers: '#3b4a5a', shoes: '#2a1f1c', hair: '#6a4a3a', jacket: '#7c5a48', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.3, female: true, skirt: true, bun: true },
  // Bruno Honke: villager, ex-medic: wool coat, flat cap, scarf, clean-shaven
  honke: { shirt: '#d9cdb5', trousers: '#4a3c30', shoes: '#2a1f1c', hair: '#7a6a5a', jacket: '#5e4a36', scarf: '#8a2f2a', flatcap: '#3e3a36', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.5 },
  clerk: { shirt: '#e9e2d4', trousers: '#4b4e5a', shoes: '#2a1f1c', hair: '#2a2426', jacket: '#6b5a4a', tie: '#2f6267', glasses: true, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.4 },
  // Day 3: Violet Jessop (stewardess 1911-12: black dress, white apron + cap; Britannic 1916: VAD nurse, grey-blue dress,
  // white apron with a red cross, white veil), ship's officer (navy, peaked cap, clean-shaven), passengers 1912
  violet: { shirt: '#22202a', trousers: '#22202a', shoes: '#1d1a24', hair: '#5a3424', jacket: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0, female: true, skirt: true, longSkirt: true, bun: true, apron: '#f4efe6', maid: true, collar: '#f4efe6' },
  violetCoat: { shirt: '#3e4a5e', trousers: '#3e4a5e', shoes: '#1d1a24', hair: '#5a3424', jacket: '#3e4a5e', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0, female: true, skirt: true, longSkirt: true, bun: true, hat: '#2a2a36' },
  violetNurse: { shirt: '#7f97b0', trousers: '#7f97b0', shoes: '#1d1a24', hair: '#5a3424', jacket: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0, female: true, skirt: true, longSkirt: true, bun: true, apron: '#f4efe6', redCross: true, veil: '#f4efe6', collar: '#f4efe6' },
  violetWet: { shirt: '#7f97b0', trousers: '#7f97b0', shoes: '#1d1a24', hair: '#4a2a1e', jacket: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0, female: true, skirt: true, longSkirt: true, bun: true, apron: '#dfe6e6', redCross: true, collar: '#f4efe6' },
  // Day 4: Roy Sullivan, Shenandoah park ranger (grey-green shirt, dark green trousers, campaign hat), young + older
  roy: { shirt: '#9aa385', trousers: '#3d4a36', shoes: '#3a2a1e', hair: '#4a3328', jacket: null, tie: '#3d4a36', ranger: '#8a6a44', glasses: false, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.15 },
  royOld: { shirt: '#9aa385', trousers: '#3d4a36', shoes: '#3a2a1e', hair: '#8a8478', jacket: null, tie: '#3d4a36', ranger: '#8a6a44', glasses: false, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.55 },
  royFish: { shirt: '#6a7a8a', trousers: '#4a4436', shoes: '#3a2a1e', hair: '#8a8478', jacket: '#5a6a4a', ranger: '#6a5a44', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.6 },
  officer: { shirt: '#f4efe6', trousers: '#1d2433', shoes: '#14121a', hair: '#4a3328', jacket: '#1d2433', tie: '#14121a', peaked: '#1d2433', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.3 },
  mother: { shirt: '#6a3a4a', trousers: '#6a3a4a', shoes: '#2a1f1c', hair: '#2a1a14', jacket: '#4a3a3a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.1, female: true, skirt: true, longSkirt: true, bun: false, shawl: '#9a7a5a' },
  harrison: { shirt: '#ecebe4', trousers: '#39404c', shoes: '#22201f', hair: '#141018', jacket: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.05, skin: '#8a5538', skinD: '#6e412a', diveHelmet: '#e8b83a' },
  harrisonWet: { shirt: '#c9cdc9', trousers: '#2c323c', shoes: '#22201f', hair: '#141018', jacket: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.05, skin: '#8a5538', skinD: '#6e412a', diveHelmet: '#e8b83a' },
  harrisonDiver: { shirt: '#1f262e', trousers: '#1f262e', shoes: '#14181c', hair: '#141018', jacket: '#1f262e', glasses: false, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.15, skin: '#8a5538', skinD: '#6e412a', diveHelmet: '#e8b83a', tank: true },
  // Day 14: Michael Packard, lobster diver (black wetsuit, hood, mask, regulator, one yellow cylinder, fins; no brands)
  packard: { shirt: '#22262c', trousers: '#22262c', shoes: '#22262c', hair: '#8a7a6a', jacket: '#22262c', glasses: false, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.55, tank: true, scuba: '#1a1d22', fins: '#2a2e34', tankC: '#e8c23a' },
  packardDry: { shirt: '#5a7a8a', trousers: '#3a4048', shoes: '#2a2420', hair: '#8a7a6a', jacket: null, glasses: false, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.55 },
  mate: { shirt: '#d8c8a0', trousers: '#c85a2a', shoes: '#2a2420', boots: true, hair: '#3a2a22', jacket: '#c85a2a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.25 },
  joughin: { shirt: '#f4f0e6', trousers: '#5a5c64', shoes: '#2a2220', hair: '#6a4a30', jacket: '#f4f0e6', toque: '#f6f2ea', glasses: false, moustache: true, briefcase: false, watch: false, bandage: false, age: 0.35 },
  joughinCoat: { shirt: '#f4f0e6', trousers: '#5a5c64', shoes: '#2a2220', hair: '#6a4a30', jacket: '#3a4050', glasses: false, moustache: true, briefcase: false, watch: false, bandage: false, age: 0.35 },
  baker: { shirt: '#f4f0e6', trousers: '#6a6458', shoes: '#2a2220', hair: '#3a2a22', jacket: '#f4f0e6', toque: '#f6f2ea', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.1 },
  cook: { shirt: '#f4f0e6', trousers: '#4a4a52', shoes: '#2a2220', hair: '#2a2426', jacket: '#ece6d6', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.2 },
  seaman: { shirt: '#e8e2d2', trousers: '#2a3040', shoes: '#1d1a1a', hair: '#4a3a2c', jacket: '#2a3040', flatcap: '#2a3040', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.3 },
  diver: { shirt: '#1f262e', trousers: '#1f262e', shoes: '#14181c', hair: '#3a2a22', jacket: '#1f262e', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.2, skin: '#e0a07e', skinD: '#c8866a', diveHelmet: '#e8b83a', tank: true },
  nick: { shirt: '#c9b89a', trousers: '#4e4c40', shoes: '#2a1f1c', hair: '#5a3a24', jacket: '#6a4528', fur: '#ebe0c6', flyer: '#5a3a22', harness: '#cbbb92', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0 },
  nickPOW: { shirt: '#c9b89a', trousers: '#4e4c40', shoes: '#2a1f1c', hair: '#5a3a24', jacket: '#6a4528', fur: '#ebe0c6', glasses: false, moustache: false, briefcase: false, watch: false, bandage: true, age: 0 },
  villager: { shirt: '#d9cdb5', trousers: '#3e3a36', shoes: '#2a1f1c', hair: '#6a5a4a', jacket: '#4a5a6a', scarf: '#9a3a2a', flatcap: '#3a3632', glasses: false, moustache: true, briefcase: false, watch: false, bandage: false, age: 0.6 },
  villager2: { shirt: '#d9cdb5', trousers: '#4a3c30', shoes: '#2a1f1c', hair: '#8a6a4a', jacket: '#6a4a3a', scarf: '#3a5a4a', flatcap: '#4a4038', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.2 },
  villagerW: { shirt: '#7a3a3a', trousers: '#5a3a3a', shoes: '#2a1f1c', hair: '#4a3020', jacket: '#5a4a5a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.4, female: true, skirt: true, longSkirt: true, bun: true, shawl: '#8a7a5a' },
  greyOfficer: { shirt: '#dcd8cc', trousers: '#5c625c', shoes: '#14121a', hair: '#4a3a2c', jacket: '#5c625c', tie: '#2a2a2a', peaked: '#5c625c', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.35 },
  greyOfficer2: { shirt: '#dcd8cc', trousers: '#5c625c', shoes: '#14121a', hair: '#2a2420', jacket: '#5c625c', tie: '#2a2a2a', peaked: '#5c625c', glasses: true, moustache: true, briefcase: false, watch: false, bandage: false, age: 0.55 },
  ann: { shirt: '#6f97b4', trousers: '#6f97b4', shoes: '#4a2c22', hair: '#4a2e20', jacket: null, collar: '#f4efe6', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.15, female: true, skirt: true, bun: false },
  annCoat: { shirt: '#6f97b4', trousers: '#6f97b4', shoes: '#4a2c22', hair: '#4a2e20', jacket: '#d8c8a8', collar: '#f4efe6', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.15, female: true, skirt: true, bun: false },
  landlady: { shirt: '#5a4a6a', trousers: '#4a3a52', shoes: '#2a1f1c', hair: '#9a948a', jacket: '#4a3a52', glasses: true, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.75, female: true, skirt: true, bun: true, hat: '#2a2a36' },
  airman: { shirt: '#c9d2dc', trousers: '#46587a', shoes: '#14121a', hair: '#4a3a2c', jacket: '#46587a', tie: '#1d2433', peaked: '#46587a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.25 },
  airman2: { shirt: '#c9d2dc', trousers: '#46587a', shoes: '#14121a', hair: '#2a2024', jacket: '#46587a', tie: '#1d2433', peaked: '#46587a', glasses: true, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.4 },
  cop: { shirt: '#c8ccd4', trousers: '#232c3e', shoes: '#14121a', hair: '#5a3a28', jacket: '#232c3e', tie: '#14121a', peaked: '#232c3e', glasses: false, moustache: true, briefcase: false, watch: false, bandage: false, age: 0.45 },
  reporter: { shirt: '#ecebe4', trousers: '#5a5248', shoes: '#2a1f1c', hair: '#3a2a22', jacket: '#9a8a64', tie: '#8a2f2a', fedora: '#4a3e32', glasses: false, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.3 },
  reporter2: { shirt: '#ecebe4', trousers: '#3a4048', shoes: '#2a1f1c', hair: '#6a5040', jacket: '#56606b', tie: '#2f6267', fedora: '#2a2a2e', glasses: true, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.45 },
  doctor: { shirt: '#ecebe4', trousers: '#4b4e5a', shoes: '#2a1f1c', hair: '#8a8478', jacket: '#f2f0ea', tie: '#3a4a6a', glasses: true, moustache: true, briefcase: false, watch: true, bandage: false, age: 0.65 },
  lawyer: { shirt: '#ecebe4', trousers: '#2e3036', shoes: '#14121a', hair: '#2a2426', jacket: '#2e3036', tie: '#6a2a3a', glasses: true, moustache: false, briefcase: true, watch: true, bandage: false, age: 0.45 },
  farmer: { shirt: '#c89a6a', trousers: '#3e5a7a', shoes: '#4a3424', hair: '#6a4a30', jacket: null, apron: '#3e5a7a', fedora: '#d8c08a', straw: true, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.35 },
  crew: { shirt: '#d9682a', trousers: '#d9682a', shoes: '#2a1f1c', hair: '#141018', jacket: '#d9682a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.2, skin: '#7a4a30', skinD: '#603a26' },
  old: { shirt: '#e8dfcf', trousers: '#5a5f66', shoes: '#3b2b24', hair: '#e9e6e0', jacket: '#7c5a48', glasses: true, moustache: false, briefcase: false, watch: false, bandage: false, age: 1 },
  // Day 8 (Laura Buxton balloon, 2001): two ten-year-old girls (kid: smaller body, bigger head), their parents, a UK farmer
  laura1: { shirt: '#f2c84a', trousers: '#4a6a9a', shoes: '#e8e4dc', hair: '#8a5a32', jacket: null, collar: '#f4efe6', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0, female: true, skirt: true, bun: false, kid: true },
  laura2: { shirt: '#c84a6a', trousers: '#3a4a6a', shoes: '#3a2a22', hair: '#c8a060', jacket: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0, female: true, skirt: false, bun: true, pony: true, kid: true },
  laura2Coat: { shirt: '#c84a6a', trousers: '#3a4a6a', shoes: '#3a2a22', hair: '#c8a060', jacket: '#4a8a8a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0, female: true, skirt: false, bun: true, pony: true, kid: true },
  mumB: { shirt: '#7a9ab8', trousers: '#3a4048', shoes: '#2a1f1c', hair: '#5a3a24', jacket: '#b8706a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.15, female: true, skirt: false, bun: false },
  dadB: { shirt: '#5a7a5a', trousers: '#4a5260', shoes: '#2a1f1c', hair: '#3a2a22', jacket: null, glasses: true, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.2 },
  mumW: { shirt: '#e8dcc4', trousers: '#5a4a6a', shoes: '#2a1f1c', hair: '#b88a50', jacket: '#6a8a6a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.15, female: true, skirt: true, bun: true },
  dadW: { shirt: '#d8d0c0', trousers: '#5a4a3a', shoes: '#2a1f1c', hair: '#6a4a30', jacket: '#8a5a3a', glasses: false, moustache: true, briefcase: false, watch: false, bandage: false, age: 0.25 },
  ukFarmer: { shirt: '#c8b89a', trousers: '#4a4a3a', shoes: '#2e3a2a', boots: true, hair: '#7a6a5a', jacket: '#4a5a3a', scarf: null, flatcap: '#6a5a44', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.5 },
  // Day 12: Chilean miners (plain work clothes, boots, plain hard hats with a cap lamp: no company logos)
  miner: { shirt: '#7a8a96', trousers: '#3e4048', shoes: '#3a2a1e', boots: true, hair: '#2a2426', jacket: null, hardhat: '#ece6d6', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.3, skin: '#c8906a', skinD: '#a8745a' },
  rescuer: { shirt: '#d9682a', trousers: '#d9682a', shoes: '#2a1f1c', boots: true, hair: '#2a2426', jacket: '#d9682a', hardhat: '#f2f0ea', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.35, skin: '#c8906a', skinD: '#a8745a' },
  // Day 18: BA 5390 crew, 1990 (plain uniforms: no wings, no badges, no airline marks)
  lancaster: { shirt: '#f2f0ea', trousers: '#1d2433', shoes: '#14121a', hair: '#3a2a22', jacket: null, tie: '#1d2433', glasses: false, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.35 },
  lancasterJacket: { shirt: '#f2f0ea', trousers: '#1d2433', shoes: '#14121a', hair: '#3a2a22', jacket: '#1d2433', tie: '#1d2433', peaked: '#1d2433', glasses: false, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.4 },
  atchison: { shirt: '#f2f0ea', trousers: '#1d2433', shoes: '#14121a', hair: '#8a6a4a', jacket: null, tie: '#1d2433', glasses: false, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.3 },
  ogden: { shirt: '#f2f0ea', trousers: '#262a36', shoes: '#14121a', hair: '#6a4a30', jacket: '#262a36', tie: '#8a2a3a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.3 },
  steward: { shirt: '#f2f0ea', trousers: '#262a36', shoes: '#14121a', hair: '#2a2220', jacket: '#262a36', tie: '#8a2a3a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.2 },
  mechanic: { shirt: '#3a4a6a', trousers: '#3a4a6a', shoes: '#2a1f1c', boots: true, hair: '#4a3a2c', jacket: '#3a4a6a', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.4 },
  // Day 21 (Saroo Brierley): Saroo as a small boy, his big brother Guddu, Saroo grown up, his mother, his Australian parents
  sarooKid: { shirt: '#e8b84a', trousers: '#5a4a3a', shoes: '#3a2a22', hair: '#1a1416', jacket: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0, kid: true, skin: '#c98e62', skinD: '#a8704a' },
  guddu: { shirt: '#6a8ab0', trousers: '#4a4038', shoes: '#3a2a22', hair: '#1a1416', jacket: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0, kid: true, skin: '#c08458', skinD: '#9e6a44' },
  saroo: { shirt: '#3e5e80', trousers: '#3a3a44', shoes: '#2a1f1c', hair: '#1a1416', jacket: null, collar: '#3e5e80', glasses: false, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.15, skin: '#c98e62', skinD: '#a8704a' },
  sarooJacket: { shirt: '#e8e2d4', trousers: '#3a3a44', shoes: '#2a1f1c', hair: '#1a1416', jacket: '#5a6a4a', glasses: false, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.15, skin: '#c98e62', skinD: '#a8704a' },
  kamla: { shirt: '#d8843a', trousers: '#c8642a', shoes: '#4a3424', hair: '#2a2024', jacket: null, glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.6, female: true, skirt: true, longSkirt: true, bun: true, shawl: '#b84a3a', skin: '#b47a50', skinD: '#94603c' },
  sue: { shirt: '#c87a6a', trousers: '#4a5468', shoes: '#2a1f1c', hair: '#b88a5a', jacket: '#e8dcc8', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.25, female: true, skirt: false, bun: false },
  john: { shirt: '#6a8aa8', trousers: '#4a4a40', shoes: '#2a1f1c', hair: '#6a5a4a', jacket: null, glasses: true, moustache: false, briefcase: false, watch: true, bandage: false, age: 0.3 },
};

export function makePerson(preset = 'tsutomu', extra = {}) {
  const o = { ...PRESETS[preset], ...extra };
  const SKIN = o.skin || SKIN0, SKIN_D = o.skinD || SKIN_D0; // per-person skin tone
  SKINS = new Set([SKIN, SKIN_D, '#ee9a88', '#d99a80']);
  const root = new THREE.Group();
  const body = piv(root, 0, 0, 0);
  const hips = piv(body, 0, 0.84, 0);

  // legs: hip -> knee -> foot. Zelva: wide straight trousers with a hem and a few creases, calves for bare legs,
  // simple rounded shoes on a flat dark sole (boots: a shaft)
  const legs = [];
  const bare = o.skirt && !o.longSkirt, legCol = o.longSkirt ? '#2a2226' : o.skirt ? SKIN_D : o.trousers;
  const soleCol = o.sole || '#1c1719';
  for (const s of [-1, 1]) {
    const hip = piv(hips, s * 0.09, 0, 0);
    const thigh = put(hip, tmesh(o.skirt ? limbGeo(0.06, 0.048, 0.3, 0.004) : limbGeo(0.08, 0.068, 0.3, 0.006), legCol), 0, -0.2, 0); // overlaps the shin: no gap ring at the knee
    const knee = piv(hip, 0, -0.4, 0);
    const shin = put(knee, tmesh(o.skirt ? limbGeo(0.048, 0.033, 0.29, 0.01) : limbGeo(0.068, 0.064, 0.29, 0.0), legCol), 0, -0.16, 0);
    if (!o.skirt) { // trouser creases: two at the front of the knee, bunching at the ankle, the hem
      inkArc(knee, 0.07, 0.07, 0.035, 0.9, s * 0.25, 0.0026, 0.25);
      inkArc(knee, 0.069, 0.069, -0.015, 0.6, -s * 0.2, 0.0024, -0.2);
      inkArc(knee, 0.067, 0.067, -0.27, 0.7, s * 0.3, 0.0024, 0.3);
      put(knee, tmesh(G.cyl(0.069, 0.071, 0.028, 18), o.trousers, { outline: 0.7 }), 0, -0.322, 0);
    }
    const foot = piv(knee, 0, -0.385, 0);
    if (o.boots) put(knee, tmesh(limbGeo(0.068, 0.064, 0.12), o.shoes, { outline: 0.8 }), 0, -0.3, 0.0);
    else if (!o.longSkirt && !bare) put(foot, tmesh(G.cyl(0.036, 0.04, 0.05, 12), o.trousers, { outline: 0.5 }), 0, 0.02, 0.0);
    put(foot, tmesh(G.sphere(0.062, 20, 14), o.shoes, { outline: 0.9 }), 0, 0.006, 0.05, 0, 0, 0, 0.92, 0.62, 1.62);
    put(foot, tmesh(rbox(0.108, 0.024, 0.235, 0.011), soleCol, { outline: 0.6 }), 0, -0.024, 0.05);
    if (!o.boots) inkArc(foot, 0.052, 0.09, 0.012, 1.3, 0, 0.0022, -0.15); // the toe-cap line
    if (o.fins) put(foot, tmesh(rbox(0.15, 0.014, 0.34, 0.03), o.fins, { outline: 0.6 }), 0, -0.02, 0.27, 0.05, 0, 0); // dive fins (plain, no brand)
    legs.push({ hip, knee, thigh, shin });
  }
  // torso
  const torso = piv(hips, 0, 0, 0);
  const shirtCol = o.jacket || o.shirt;
  put(torso, tmesh(G.capsule(0.165, 0.3), shirtCol, { outline: 1.2 }), 0, 0.3, 0, 0, 0, 0, 1.12, 1, 0.78);
  put(torso, tmesh(G.cyl(0.175, 0.17, 0.09), o.trousers, { outline: 0.8 }), 0, 0.03, 0, 0, 0, 0, 1.08, 1, 0.78);
  if (!o.female) {
    put(torso, tmesh(G.cyl(0.178, 0.178, 0.035), '#5e3020', { outline: 0.6 }), 0, 0.085, 0, 0, 0, 0, 1.08, 1, 0.8);
    put(torso, tmesh(G.box(0.04, 0.03, 0.02), '#f5cf5a', { outline: 0.5 }), 0, 0.085, 0.14);
  }
  // skirt: a short flared cone from the waist; it follows the hips (lies flat when seated)
  let skirt = null;
  if (o.skirt && !o.longSkirt) skirt = put(hips, tmesh(G.cyl(0.17, 0.235, 0.36, 28), o.trousers, { outline: 0.9 }), 0, -0.14, 0, 0, 0, 0, 1.05, 1, 0.85);
  if (o.longSkirt) { // ankle-length 1910s skirt (+ apron panel); the group swings forward when seated
    skirt = new THREE.Group(); skirt.position.set(0, -0.14, 0); hips.add(skirt);
    put(skirt, tmesh(G.cyl(0.17, 0.24, 0.46, 28), o.trousers, { outline: 0.9 }), 0, -0.09, 0, 0, 0, 0, 1.08, 1, 0.9);
    put(skirt, tmesh(G.sphere(0.245, 24, 12), o.trousers, { outline: 0.9 }), 0, -0.3, 0, 0, 0, 0, 1.06, 0.45, 0.9); // knee cap: hides knees at the fold
    const low = new THREE.Group(); low.position.set(0, -0.3, 0); skirt.add(low); skirt.userData.low = low;
    put(low, tmesh(G.cyl(0.24, 0.31, 0.46, 28), o.trousers, { outline: 0.9 }), 0, -0.21, 0, 0, 0, 0, 1.08, 1, 0.92);
    if (o.apron) { put(skirt, tmesh(G.box(0.3, 0.36, 0.02), o.apron, { outline: 0.6 }), 0, -0.07, 0.205, 0.1); put(low, tmesh(G.box(0.32, 0.36, 0.02), o.apron, { outline: 0.6 }), 0, -0.17, 0.27, 0.12); }
  }
  if (o.apron) { // bib apron on the chest
    put(torso, tmesh(G.box(0.2, 0.26, 0.02), o.apron, { outline: 0.6 }), 0, 0.3, 0.135, -0.05);
    put(torso, tmesh(G.cyl(0.178, 0.178, 0.04), o.apron, { outline: 0.5 }), 0, 0.12, 0, 0, 0, 0, 1.08, 1, 0.8);
    if (o.redCross) { put(torso, tmesh(G.box(0.08, 0.025, 0.01), '#c8322c', { outline: 0 }), 0, 0.33, 0.148, -0.05); put(torso, tmesh(G.box(0.025, 0.08, 0.01), '#c8322c', { outline: 0 }), 0, 0.33, 0.148, -0.05); }
  }
  if (o.shawl) put(torso, tmesh(G.sphere(0.2, 24, 16), o.shawl, { outline: 0.9 }), 0, 0.5, -0.01, 0, 0, 0, 1.15, 0.5, 0.85);
  if (o.gown) put(torso, tmesh(G.cyl(0.19, 0.2, 0.5, 24), o.shirt, { outline: 0.9 }), 0, 0.2, 0, 0, 0, 0, 1.05, 1, 0.8);
  if (o.jacket) { // shirt V + tie under the jacket
    put(torso, tmesh(G.box(0.09, 0.16, 0.02), o.shirt, { outline: 0.5 }), 0, 0.5, 0.125, -0.12);
    if (o.scarf) put(torso, tmesh(G.sphere(0.05, 16, 12), o.scarf, { outline: 0.5 }), 0.02, 0.53, 0.12, 0, 0, 0.5, 1.3, 0.7, 0.6);
    if (o.female) for (const y of [0.3, 0.4]) put(torso, tmesh(G.sphere(0.011, 10, 8), '#f5cf5a', { outline: 0 }), 0.03, y, 0.13);
    if (o.tie) put(torso, tmesh(G.box(0.035, 0.15, 0.015), o.tie, { outline: 0.5 }), 0, 0.47, 0.138, -0.12);
  } else { // buttons + pocket
    for (const y of [0.22, 0.32, 0.42]) put(torso, tmesh(G.sphere(0.008, 8, 6), INK, { outline: 0 }), 0.004, y, 0.128);
    put(torso, tmesh(G.box(0.07, 0.07, 0.01), o.shirt, { outline: 0.5 }), -0.075, 0.43, 0.122, -0.15);
  }
  // collar
  for (const s of [-1, 1]) put(torso, tmesh(G.box(0.07, 0.045, 0.012), o.collar || o.shirt, { outline: 0.6 }), s * 0.045, 0.565, 0.1, -0.5, 0, s * 0.5);
  // Zelva clothing lines: shirt placket + waist folds, jacket opening, lapels, hip pockets with flaps
  const zf = (x, y = 0.3) => 0.1287 * Math.sqrt(Math.max(0, 1 - (x / 0.185) ** 2)) * (y < 0.15 ? Math.sqrt(Math.max(0, 1 - ((0.15 - y) / 0.165) ** 2)) : 1) + 0.003;
  if (!o.gown && !o.apron && !o.harness) {
    if (o.jacket) {
      inkLine(torso, [0.0, 0.43, zf(0) + 0.002], [0.0, 0.1, zf(0, 0.1) + 0.002], 0.0026);
      for (const sx of [-1, 1]) {
        inkLine(torso, [sx * 0.05, 0.555, zf(0.05) + 0.004], [sx * 0.012, 0.42, zf(0.012) + 0.004], 0.0024);
        if (!o.female) { const px = sx * 0.1, py = 0.17; put(torso, tmesh(G.box(0.085, 0.022, 0.012), o.jacket, { outline: 0.55 }), px, py, zf(px, py) + 0.002, -0.1, sx * 0.45, 0); }
        inkLine(torso, [sx * 0.13, 0.36, zf(0.13) + 0.002], [sx * 0.11, 0.3, zf(0.11) + 0.002], 0.0022); // a crease at the side
      }
    } else if (!o.female) {
      inkLine(torso, [0.0, 0.5, zf(0) + 0.001], [0.0, 0.12, zf(0, 0.12) + 0.001], 0.0022);
      for (const sx of [-1, 1]) { inkLine(torso, [sx * 0.085, 0.115, zf(0.085, 0.115) + 0.002], [sx * 0.12, 0.2, zf(0.12, 0.2) + 0.002], 0.0024); inkLine(torso, [sx * 0.13, 0.12, zf(0.13, 0.12) + 0.002], [sx * 0.145, 0.17, zf(0.145, 0.17) + 0.002], 0.0022); }
    }
  }
  if (o.fur) put(torso, tmesh(G.torus(0.105, 0.05), o.fur, { outline: 0.8 }), 0, 0.57, 0.01, Math.PI / 2 + 0.25, 0, 0, 1.2, 1.0, 1);
  if (o.harness) { // parachute harness: two shoulder straps, a chest strap, a belly strap, the round quick-release box
    for (const sx of [-1, 1]) put(torso, tmesh(G.box(0.035, 0.42, 0.012), o.harness, { outline: 0.4 }), sx * 0.07, 0.33, 0.142, -0.05);
    put(torso, tmesh(G.box(0.25, 0.03, 0.012), o.harness, { outline: 0.4 }), 0, 0.4, 0.146, -0.05);
    put(torso, tmesh(G.box(0.36, 0.035, 0.012), o.harness, { outline: 0.4 }), 0, 0.14, 0.142);
    put(torso, tmesh(G.cyl(0.04, 0.04, 0.02, 18), '#b8bcc0', { outline: 0.4 }), 0, 0.2, 0.15, Math.PI / 2, 0, 0);
    for (const sx of [-1, 1]) put(torso, tmesh(G.box(0.03, 0.02, 0.015), '#b8bcc0', { outline: 0.3 }), sx * 0.07, 0.4, 0.152);
  }
  // neck
  put(torso, tmesh(G.cyl(0.05, 0.055, 0.12), SKIN_D, { outline: 0.6 }), 0, 0.6, 0);

  if (o.ranger) { // gold badge (left chest) + brown arrowhead patch on the left shoulder
    put(torso, tmesh(G.cyl(0.028, 0.028, 0.01, 5), '#e0b84a', { outline: 0.4 }), -0.075, 0.42, 0.13, Math.PI / 2 - 0.12, 0, 0);
    put(torso, tmesh(G.cyl(0.035, 0.05, 0.012, 3), '#6a4a2a', { outline: 0.4 }), 0.2, 0.46, 0.0, 0, 0, Math.PI / 2);
  }
  // arms: shoulder -> elbow -> hand. Zelva: tapered arms (thin wrist), short sleeves with a wide hem, long sleeves
  // with a cuff and a crease at the elbow; big hands (~0.47 head) with 4 fingers + a thumb, knuckle and nail lines.
  const arms = [];
  const nailCol = '#' + new THREE.Color(SKIN).lerp(new THREE.Color('#fff4ea'), 0.35).getHexString();
  for (const s of [-1, 1]) { // s = -1: his right (screen-left from the front)
    const sh = piv(torso, s * 0.215, 0.5, 0);
    put(sh, tmesh(G.sphere(0.074, 20, 14), shirtCol), 0, -0.02, 0, 0, 0, 0, 1, 1.1, 1);
    if (o.jacket) {
      put(sh, tmesh(limbGeo(0.063, 0.056, 0.2, 0.003), o.jacket), 0, -0.135, 0);
      inkArc(sh, 0.058, 0.058, -0.235, 1.1, 0, 0.0026, -0.25); inkArc(sh, 0.057, 0.057, -0.21, 0.7, 0.35, 0.0024, -0.3); // elbow creases
    } else {
      put(sh, tmesh(limbGeo(0.047, 0.041, 0.2, 0.004), SKIN), 0, -0.135, 0);
      put(sh, tmesh(G.cyl(0.07, 0.074, 0.12, 20), o.shirt), 0, -0.06, 0); // short sleeve, wide opening
      inkArc(sh, 0.074, 0.074, -0.1, 0.8, s * 0.9, 0.0024, 0.2); // a fold on the sleeve
    }
    const el = piv(sh, 0, -0.27, 0);
    if (o.jacket) {
      put(el, tmesh(limbGeo(0.055, 0.05, 0.17), o.jacket), 0, -0.1, 0);
      put(el, tmesh(G.cyl(0.054, 0.056, 0.035, 18), o.jacket, { outline: 0.7 }), 0, -0.2, 0); // cuff
      put(el, tmesh(limbGeo(0.033, 0.031, 0.05), SKIN, { outline: 0.6 }), 0, -0.235, 0);
    } else put(el, tmesh(limbGeo(0.042, 0.031, 0.2, 0.004), SKIN), 0, -0.125, 0);
    const hand = piv(el, 0, -0.27, 0);
    // palm (thickness along x, width along z): palm centre = the hand pivot, so reach() lands the palm on the target
    const hg = piv(hand, 0, 0, 0); hg.scale.setScalar(1.15); // Zelva hands are big (~0.55 head)
    put(hg, tmesh(rbox(0.036, 0.085, 0.078, 0.016), SKIN, { outline: 0.75 }), 0, -0.012, 0);
    inkLine(hg, [s * 0.019, -0.038, 0.03], [s * 0.019, -0.042, -0.03], 0.0018); // knuckle line on the back
    const fingers = [];
    const fz = [0.027, 0.009, -0.009, -0.026], fl = [0.038, 0.041, 0.039, 0.031];
    for (let f = 0; f < 4; f++) {
      const k1 = piv(hg, 0, -0.052, fz[f]);
      const r = f === 3 ? 0.0105 : 0.0122, l1 = fl[f], l2 = fl[f] * 0.82;
      put(k1, tmesh(G.capsule(r, l1 - r), SKIN, { outline: 0.5 }), 0, -l1 / 2, 0);
      const k2 = piv(k1, 0, -l1, 0);
      put(k2, tmesh(G.capsule(r * 0.94, l2 - r), SKIN, { outline: 0.5 }), 0, -l2 / 2, 0);
      put(k2, tmesh(G.sphere(0.0085, 10, 8), nailCol, { outline: 0.3 }), s * r * 0.85, -l2 + 0.012, 0, 0, 0, 0, 0.35, 1.0, 0.85); // nail on the back
      fingers.push({ k1, k2 });
    }
    // thumb: from the front-inner corner of the palm, pointing forward-down
    const t1 = piv(hg, -s * 0.012, -0.005, 0.036); t1.rotation.set(-0.75, 0, 0);
    put(t1, tmesh(G.capsule(0.0135, 0.022), SKIN, { outline: 0.5 }), 0, -0.022, 0);
    const t2 = piv(t1, 0, -0.042, 0);
    put(t2, tmesh(G.capsule(0.0125, 0.016), SKIN, { outline: 0.5 }), 0, -0.016, 0);
    put(t2, tmesh(G.sphere(0.008, 10, 8), nailCol, { outline: 0.3 }), s * 0.01, -0.022, 0.004, 0, 0, 0, 0.35, 1.0, 0.85);
    if (o.watch && s < 0) put(el, tmesh(G.torus(0.037, 0.01), '#5e3020', { outline: 0.5 }), 0, -0.215, 0, Math.PI / 2);
    if (o.bandage && s > 0) for (let i = 0; i < 3; i++) put(el, tmesh(G.torus(0.046, 0.016), '#f4efe6', { outline: 0.5 }), 0, -0.07 - i * 0.05, 0, Math.PI / 2 + (i - 1) * 0.15);
    arms.push({ sh, el, hand, fingers, t1, t2, s });
  }
  let briefcase = null;
  if (o.briefcase) {
    briefcase = new THREE.Group();
    put(briefcase, tmesh(rbox(0.36, 0.25, 0.09, 0.025), '#8a4b2b', { spec: 0.4 }), 0, -0.16, 0);
    put(briefcase, tmesh(G.torus(0.04, 0.009, Math.PI), '#5e3020', { outline: 0.5 }), 0, -0.03, 0);
    for (const x of [-0.1, 0.1]) put(briefcase, tmesh(G.box(0.03, 0.025, 0.02), '#f5cf5a', { outline: 0.4 }), x, -0.06, 0.047);
    arms[1].hand.add(briefcase);
  }

  // head
  let hatG = null, hairTop = null, lampBeam = null;
  const neck = piv(torso, 0, 0.62, 0);
  const head = piv(neck, 0, 0, 0);
  const H = piv(head, 0, 0.17, 0.0); // head centre
  put(H, tmesh(G.sphere(0.158, 40, 30), SKIN, { outline: 1.1 }), 0, 0, 0, 0, 0, 0, 1, 1.06, 0.96);
  // cheeks / jaw volume (smooth chin, no stubble)
  put(H, tmesh(G.sphere(0.12, 28, 20), SKIN, { outline: 0 }), 0, -0.06, 0.035, 0, 0, 0, 1.05, 0.8, 0.95);
  for (const s of [-1, 1]) put(H, tmesh(G.sphere(0.034, 16, 12), SKIN_D), s * 0.155, -0.005, -0.01, 0, 0, 0, 0.5, 1, 0.75);
  // nose (same colour family as the face)
  put(H, tmesh(G.sphere(0.024, 16, 12), SKIN_D, { outline: 0.6 }), 0, -0.035, 0.152, 0, 0, 0, 0.9, 0.85, 1.1);
  // blush
  for (const s of [-1, 1]) put(H, tmesh(G.sphere(0.03, 14, 10), '#ee9a88', { outline: 0 }), s * 0.085, -0.055, 0.108, 0, s * 0.5, 0, 1, 0.55, 0.3);

  // eyes: white ball, iris + pupil + highlight on a "look" pivot, upper + lower lids
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = piv(H, s * 0.058, 0.012, 0.124); e.rotation.y = s * 0.28;
    put(e, tmesh(G.sphere(0.034, 28, 20), '#fbf6ee', { outline: 0.8, flat: 1 }), 0, 0, 0, 0, 0, 0, 1, 1.05, 0.78);
    const look = piv(e, 0, 0, 0);
    // iris + pupil: caps that hug the eyeball (same squash), flat-lit so they stay clean
    const sq = piv(look, 0, 0, 0); sq.scale.set(1, 1.05, 0.78);
    const cap = (r, th, col) => put(sq, tmesh(new THREE.SphereGeometry(r, 28, 6, 0, Math.PI * 2, 0, th), col, { outline: 0, flat: 1 }), 0, 0, 0, Math.PI / 2);
    cap(0.0352, 0.56, '#5a3626'); cap(0.0358, 0.3, '#120e12');
    put(look, tmesh(G.sphere(0.0048, 10, 8), '#ffffff', { outline: 0, flat: 1 }), -0.007, 0.008, 0.0282);
    const upper = piv(e, 0, 0, 0), lower = piv(e, 0, 0, 0);
    const lidGeo = new THREE.SphereGeometry(0.038, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    put(upper, tmesh(lidGeo, SKIN, { outline: 0.7 }), 0, 0, 0, 0, 0, 0, 1, 1.05, 0.86);
    put(lower, tmesh(lidGeo, SKIN, { outline: 0.5 }), 0, 0, 0, Math.PI, 0, 0, 1, 1.05, 0.86);
    // brow
    const brow = piv(H, s * 0.06, 0.078, 0.13);
    put(brow, tmesh(G.capsule(0.0075, 0.042), o.age > 0.8 ? '#d9d4cc' : o.hair === '#e9e6e0' ? '#d9d4cc' : '#1d1a24', { outline: 0.4 }), 0, 0, 0, 0, 0, Math.PI / 2);
    eyes.push({ e, look, upper, lower, brow, s });
  }
  // mouth: three shapes, one shown at a time
  const mouth = piv(H, 0, -0.088, 0.15);
  const mLine = put(mouth, tmesh(G.torus(0.028, o.female ? 0.006 : 0.0045, Math.PI * 0.7), o.female ? '#b5434a' : INK, { outline: 0 }), 0, 0.012, 0, 0, 0, Math.PI * 1.15 + 0.0);
  const mO = put(mouth, tmesh(G.sphere(0.022, 18, 14), '#4a1f25', { outline: 0.5 }), 0, 0, 0, 0, 0, 0, 1, 1.2, 0.4);
  const mOpen = new THREE.Group(); mouth.add(mOpen);
  put(mOpen, tmesh(G.sphere(0.036, 20, 14), '#4a1f25', { outline: 0.6 }), 0, 0, 0, 0, 0, 0, 1.15, 0.8, 0.4);
  put(mOpen, tmesh(G.box(0.05, 0.012, 0.01), '#fbf4ea', { outline: 0 }), 0, 0.016, 0.01);
  put(mOpen, tmesh(G.sphere(0.02, 12, 8), '#c8605e', { outline: 0 }), 0, -0.018, 0.006, 0, 0, 0, 1, 0.5, 0.4);
  if (o.female) {
    for (const E of eyes) for (let i = 0; i < 3; i++) put(E.upper, tmesh(G.capsule(0.004, 0.012), INK, { outline: 0 }), E.s * (0.012 + i * 0.01), 0.03 - i * 0.004, 0.02, 0.3, 0, E.s * (0.6 + i * 0.35));
  }
  if (o.moustache) put(H, tmesh(G.capsule(0.009, 0.034), '#4a3c38', { outline: 0.3 }), 0, -0.062, 0.153, 0, 0, Math.PI / 2);
  if (o.glasses) for (const s of [-1, 1]) put(H, tmesh(G.torus(0.03, 0.0035), '#2a2426', { outline: 0 }), s * 0.058, 0.012, 0.15);

  // hair: cap over top/back + side-parted fringe tufts (old: thinner white hair)
  const capGeo = new THREE.SphereGeometry(0.168, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42);
  put(H, tmesh(capGeo, o.hair, { outline: 1.1 }), 0, 0.006, -0.008, -0.46, 0, 0, 1.0, 1.08, 1.0);
  put(H, tmesh(G.sphere(0.135, 28, 18), o.hair, { outline: 0.9 }), 0, -0.005, -0.06, 0, 0, 0, 1.08, 1.0, 0.9);
  if (o.female) {
    // side part + soft volume over the ears, then a low bun (uniform) or hair down to the shoulders
    put(H, tmesh(G.sphere(0.07, 24, 14), o.hair), 0.04, 0.125, 0.09, 0.5, 0, -0.4, 1.75, 0.45, 0.75);
    put(H, tmesh(G.sphere(0.05, 18, 12), o.hair), -0.075, 0.12, 0.085, 0.4, 0, 0.55, 1.2, 0.5, 0.7);
    for (const s2 of [-1, 1]) put(H, tmesh(G.sphere(0.06, 18, 14), o.hair, { outline: 0.7 }), s2 * 0.15, 0.02, -0.02, 0, 0, 0, 0.55, 1.15, 1.0);
    if (o.bun) put(H, tmesh(G.sphere(0.075, 20, 14), o.hair, { outline: 0.8 }), 0, -0.03, -0.17);
    else { put(H, tmesh(G.sphere(0.15, 24, 16), o.hair, { outline: 0.9 }), 0, -0.13, -0.06, 0, 0, 0, 1.12, 1.05, 0.7); }
    if (o.pony) { put(H, tmesh(G.sphere(0.03, 12, 8), '#c8322c', { outline: 0.4 }), 0, 0.0, -0.2); put(H, tmesh(G.capsule(0.05, 0.16), o.hair, { outline: 0.8 }), 0, -0.12, -0.22, 0.25, 0, 0); } // ponytail + red band
    if (o.maid) { put(H, tmesh(G.cyl(0.11, 0.12, 0.035, 24), '#f4efe6', { outline: 0.6 }), 0, 0.155, -0.02, -0.35, 0, 0); put(H, tmesh(G.box(0.2, 0.04, 0.02), '#f4efe6', { outline: 0.5 }), 0, 0.15, 0.06, -0.5, 0, 0); }
    if (o.veil) { put(H, tmesh(G.sphere(0.185, 28, 16), o.veil, { outline: 0.9 }), 0, 0.04, -0.04, 0, 0, 0, 1.02, 0.9, 1.0); put(H, tmesh(G.box(0.3, 0.32, 0.04), o.veil, { outline: 0.7 }), 0, -0.12, -0.13, 0.15, 0, 0); put(H, tmesh(G.box(0.3, 0.04, 0.02), o.veil, { outline: 0.5 }), 0, 0.12, 0.12, -0.6, 0, 0); }
    if (o.hat) { put(H, tmesh(G.cyl(0.24, 0.24, 0.02, 28), o.hat, { outline: 0.7 }), 0, 0.12, 0, -0.15, 0, 0); put(H, tmesh(G.cyl(0.12, 0.14, 0.09, 24), o.hat, { outline: 0.7 }), 0, 0.17, -0.01, -0.15, 0, 0); put(H, tmesh(G.torus(0.13, 0.012), '#8a2f3a', { outline: 0 }), 0, 0.15, -0.01, Math.PI / 2 - 0.15, 0, 0); }
    if (o.cap) { put(H, tmesh(G.cyl(0.085, 0.095, 0.06, 24), o.jacket, { outline: 0.6 }), 0.03, 0.165, 0.01, -0.25, 0, 0.18); put(H, tmesh(G.box(0.07, 0.012, 0.012), '#f5cf5a', { outline: 0 }), 0.035, 0.162, 0.1, -0.25, 0, 0.18); }
  } else if (o.flyer) { // leather flying helmet: close cap, ear flaps, chin strap, goggles up on the forehead
    put(H, tmesh(G.sphere(0.178, 30, 18), o.flyer, { outline: 1 }), 0, 0.045, -0.02, 0, 0, 0, 1.0, 0.85, 1.02);
    for (const s2 of [-1, 1]) { put(H, tmesh(G.sphere(0.07, 18, 14), o.flyer, { outline: 0.8 }), s2 * 0.152, -0.03, -0.0, 0, 0, 0, 0.5, 1.0, 0.95); put(H, tmesh(G.box(0.012, 0.14, 0.02), o.flyer, { outline: 0.4 }), s2 * 0.12, -0.12, 0.04, 0, 0, s2 * 0.35); }
    put(H, tmesh(G.torus(0.17, 0.016), '#3a2a1c', { outline: 0.4 }), 0, 0.11, 0.0, Math.PI / 2 - 0.35, 0, 0, 1.03, 1.03, 1);
    for (const s2 of [-1, 1]) { put(H, tmesh(G.torus(0.043, 0.014), '#8a8f94', { outline: 0.5 }), s2 * 0.055, 0.145, 0.135, -0.5, 0, 0); put(H, tmesh(G.cyl(0.036, 0.036, 0.01, 20), '#9ac0c8', { outline: 0 }), s2 * 0.055, 0.145, 0.136, Math.PI / 2 - 0.5, 0, 0); }
  } else if (o.peaked) { // officer's peaked cap + short hair at the sides
    put(H, tmesh(G.cyl(0.17, 0.155, 0.1, 28), o.peaked, { outline: 0.9 }), 0, 0.14, -0.01, -0.1, 0, 0, 1.05, 1, 1.05);
    put(H, tmesh(G.cyl(0.158, 0.158, 0.03, 28), '#14121a', { outline: 0.4 }), 0, 0.1, -0.005, -0.1, 0, 0, 1.05, 1, 1.05);
    put(H, tmesh(G.box(0.18, 0.015, 0.09), '#14121a', { outline: 0.5 }), 0, 0.095, 0.15, 0.3, 0, 0);
    put(H, tmesh(G.sphere(0.018, 10, 8), '#f5cf5a', { outline: 0 }), 0, 0.15, 0.16);
    for (const s2 of [-1, 1]) put(H, tmesh(G.sphere(0.04, 16, 12), o.hair, { outline: 0.6 }), s2 * 0.148, 0.04, -0.03, 0, 0, 0, 0.45, 0.8, 0.9);
  } else if (o.ranger) { // park ranger campaign hat (wide flat brim, pinched crown, leather band) + short hair
    hatG = new THREE.Group(); H.add(hatG); hatG.position.set(0, 0.085, -0.005); hatG.rotation.x = -0.06;
    put(hatG, tmesh(G.cyl(0.29, 0.29, 0.014, 36), o.ranger, { outline: 0.8 }), 0, 0.0, 0);
    put(hatG, tmesh(G.cyl(0.08, 0.2, 0.17, 4), o.ranger, { outline: 0.9 }), 0, 0.09, 0, 0, Math.PI / 4, 0);
    put(hatG, tmesh(G.cyl(0.198, 0.202, 0.03, 4), '#5e3a24', { outline: 0.3 }), 0, 0.02, 0, 0, Math.PI / 4, 0);
    for (const s2 of [-1, 1]) put(H, tmesh(G.sphere(0.042, 16, 12), o.hair, { outline: 0.6 }), s2 * 0.148, 0.03, -0.03, 0, 0, 0, 0.45, 0.85, 0.95);
    hairTop = put(H, tmesh(G.sphere(0.168, 28, 16), o.hair, { outline: 0.9 }), 0, 0.05, -0.02, 0, 0, 0, 1.0, 0.62, 1.0); // seen when the hat is off
  } else if (o.fedora) { // fedora (felt) or straw farm hat: brim + pinched crown + band, short hair at the sides
    hatG = new THREE.Group(); H.add(hatG); hatG.position.set(0, 0.1, -0.005); hatG.rotation.x = -0.08;
    put(hatG, tmesh(G.cyl(o.straw ? 0.3 : 0.25, o.straw ? 0.3 : 0.25, 0.014, 32), o.fedora, { outline: 0.8 }), 0, 0, 0);
    put(hatG, tmesh(G.cyl(0.14, 0.165, 0.13, 24), o.fedora, { outline: 0.9 }), 0, 0.07, 0, 0, 0, 0, 1, 1, 1.08);
    put(hatG, tmesh(G.cyl(0.168, 0.168, 0.03, 24), o.straw ? '#8a5a3a' : '#1d1a1a', { outline: 0.3 }), 0, 0.02, 0, 0, 0, 0, 1, 1, 1.08);
    put(hatG, tmesh(G.box(0.12, 0.03, 0.2), o.fedora, { outline: 0.4 }), 0, 0.135, 0, 0, 0, 0);
    for (const s2 of [-1, 1]) put(H, tmesh(G.sphere(0.042, 16, 12), o.hair, { outline: 0.6 }), s2 * 0.148, 0.03, -0.03, 0, 0, 0, 0.45, 0.85, 0.95);
    hairTop = put(H, tmesh(G.sphere(0.168, 28, 16), o.hair, { outline: 0.9 }), 0, 0.05, -0.02, 0, 0, 0, 1.0, 0.62, 1.0);
  } else if (o.hardhat) { // miner's hard hat (plain, no logo) with a cap lamp on the front; the beam is returned as `lamp`
    put(H, tmesh(new THREE.SphereGeometry(0.19, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), o.hardhat, { outline: 1 }), 0, 0.035, -0.01, -0.1, 0, 0, 1.0, 1.0, 1.08);
    put(H, tmesh(G.torus(0.19, 0.016), o.hardhat, { outline: 0.6 }), 0, 0.035, -0.01, Math.PI / 2 - 0.1, 0, 0, 1, 1.08, 1);
    put(H, tmesh(G.box(0.24, 0.014, 0.08), o.hardhat, { outline: 0.5 }), 0, 0.045, 0.2, 0.12, 0, 0);
    put(H, tmesh(G.box(0.05, 0.16, 0.012), o.hardhat, { outline: 0.4 }), 0, 0.2, 0.05, -0.75, 0, 0); // crest rib
    put(H, tmesh(G.cyl(0.034, 0.038, 0.05, 16), '#3a3a40', { outline: 0.4 }), 0, 0.13, 0.185, Math.PI / 2 - 0.35, 0, 0);
    put(H, new THREE.Mesh(G.cyl(0.028, 0.028, 0.012, 16), new THREE.MeshBasicMaterial({ color: '#fff6c8' })), 0, 0.122, 0.21, Math.PI / 2 - 0.35, 0, 0);
    { const cg = new THREE.ConeGeometry(0.55, 2.6, 20, 1, true); cg.translate(0, -1.3, 0); cg.rotateX(-Math.PI / 2);
      lampBeam = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      lampBeam.position.set(0, 0.122, 0.22); lampBeam.rotation.x = 0.3; lampBeam.visible = false; H.add(lampBeam); }
    for (const s2 of [-1, 1]) put(H, tmesh(G.sphere(0.04, 16, 12), o.hair, { outline: 0.6 }), s2 * 0.15, 0.0, -0.03, 0, 0, 0, 0.45, 0.8, 0.9);
  } else if (o.toque) { // a baker's / cook's white toque: a band and a soft puffed crown, short hair at the sides
    put(H, tmesh(G.cyl(0.165, 0.16, 0.09, 28), o.toque, { outline: 0.8 }), 0, 0.12, -0.01, -0.12, 0, 0, 1.02, 1, 1.04);
    put(H, tmesh(G.sphere(0.19, 26, 16), o.toque, { outline: 0.9 }), 0, 0.24, -0.03, -0.12, 0, 0, 1.0, 0.62, 1.0);
    for (let k = 0; k < 6; k++) put(H, tmesh(G.box(0.012, 0.1, 0.012), '#d8d2c4', { outline: 0 }), Math.sin(k * 1.05) * 0.165, 0.24, -0.03 + Math.cos(k * 1.05) * 0.165, -0.12, 0, 0);
    for (const s2 of [-1, 1]) put(H, tmesh(G.sphere(0.04, 16, 12), o.hair, { outline: 0.6 }), s2 * 0.148, 0.03, -0.03, 0, 0, 0, 0.45, 0.8, 0.9);
  } else if (o.flatcap) {
    put(H, tmesh(G.sphere(0.172, 28, 16), o.flatcap, { outline: 1 }), 0, 0.06, -0.005, 0, 0, 0, 1.02, 0.55, 1.05);
    put(H, tmesh(G.box(0.2, 0.02, 0.1), o.flatcap, { outline: 0.6 }), 0, 0.075, 0.15, 0.25, 0, 0);
    for (const s2 of [-1, 1]) put(H, tmesh(G.sphere(0.04, 16, 12), o.hair, { outline: 0.6 }), s2 * 0.148, 0.02, -0.03, 0, 0, 0, 0.45, 0.8, 0.9);
  } else if (o.age < 0.8) {
    // side-swept fringe: one long lock from the parting (his right) across the forehead + a small one
    put(H, tmesh(G.sphere(0.06, 24, 14), o.hair), 0.035, 0.13, 0.098, 0.5, 0, -0.32, 1.7, 0.42, 0.7);
    put(H, tmesh(G.sphere(0.04, 16, 12), o.hair), -0.085, 0.125, 0.085, 0.4, 0, 0.5, 1.1, 0.45, 0.7);
    for (const s of [-1, 1]) put(H, tmesh(G.sphere(0.04, 16, 12), o.hair, { outline: 0.6 }), s * 0.148, 0.055, -0.01, 0, 0, 0, 0.45, 0.9, 0.9);
  }
  if (o.bandage) {
    put(H, tmesh(G.torus(0.162, 0.018), '#f4efe6', { outline: 0.6 }), 0, 0.075, 0, Math.PI / 2 + 0.12, 0, 0, 1, 0.97, 1);
    put(H, tmesh(rbox(0.05, 0.045, 0.02, 0.008), '#f4efe6', { outline: 0.5 }), 0.105, -0.03, 0.115, 0, 0.6, 0);
  }

  const state = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0,
    mouth: 'line', mouthOpen: 0, sit: 0, knee: null, noBrows: 0, hatOff: 0, helmet: o.tank ? 1 : 0, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, ikR: 0, ikL: 0, handR: null, handL: null, talk: 0, hunch: o.age > 0.8 ? 0.15 : 0, shock: 0, bodyYaw: 0, life: null, lifeAmt: 1, pant: 0 };
  const lifeSeed = LIFE_N++;

  function apply() {
    const e = state, ph = e.walk * Math.PI * 2, a = e.walkAmt;
    // legs: walk swing + knee bend; sitting folds hips and knees 90 degrees
    legs.forEach((L, i) => {
      const sg = i ? 1 : -1, sw = Math.sin(ph) * sg;
      L.hip.rotation.x = -sw * (o.longSkirt ? 0.26 : 0.45) * a - e.sit * 1.5;
      if (o.longSkirt) { L.thigh.visible = e.sit < 0.4; L.shin.visible = e.sit < 0.4; }
      L.knee.rotation.x = Math.max(0, Math.sin(ph + (i ? Math.PI : 0) + 0.8)) * (o.longSkirt ? 0.45 : 0.7) * a + (e.knee ?? e.sit) * 1.5;
    });
    if (skirt && o.longSkirt) { skirt.rotation.x = -e.sit * 1.5 + Math.sin(ph) * 0.05 * a; skirt.position.set(0, -0.12 + e.sit * 0.05, e.sit * 0.03); skirt.userData.low.rotation.x = e.sit * 1.5 - Math.sin(ph + 0.6) * 0.08 * a; skirt.userData.low.position.set(0, -0.3 - e.sit * 0.08, -e.sit * 0.04); skirt.userData.low.scale.set(1, 1, 1 - e.sit * 0.25); }
    else if (skirt) { skirt.rotation.x = -e.sit * 1.2; skirt.position.set(0, -0.14 + e.sit * 0.05, e.sit * 0.12); skirt.scale.set(1.05, 1 - e.sit * 0.25, 0.85 + e.sit * 0.15); }
    body.position.y = Math.abs(Math.cos(ph)) * 0.03 * a - e.sit * 0.36;
    torso.rotation.x = e.hunch + a * 0.04;
    torso.rotation.y = e.bodyYaw;
    hips.rotation.z = Math.sin(ph) * 0.03 * a;
    // arms: walk swing, plus gesture rotations (armR/armL raise forward, elbows bend)
    arms.forEach((A, i) => {
      const sg = i ? 1 : -1, sw = Math.sin(ph) * sg;
      const raise = i ? e.armL : e.armR, elb = i ? e.elbowL : e.elbowR;
      A.sh.rotation.x = sw * 0.38 * a - raise;
      const crossIn = i ? e.crossL : e.crossR; // hands may only cross in front of the body (reach() solves without the cap)
      const cross = (i ? e.ikL : e.ikR) ? crossIn : Math.min(crossIn, 0.08 + Math.max(0, raise) * 0.7);
      A.sh.rotation.z = sg * (0.13 + e.shock * 0.35 + (o.longSkirt || o.skirt ? 0.03 : 0)) + (i ? -cross : cross);
      A.el.rotation.x = -0.15 - elb - a * 0.25 - e.sit * 0.6;
      // hand pose: given (handR/handL), else a grip when the arm reaches/holds (IK or briefcase), else relaxed
      const pn = (i ? e.handL : e.handR) || ((i ? e.ikL : e.ikR) || (i === 1 && briefcase) ? 'grip' : 'relax');
      const P = HAND_POSES[pn] || HAND_POSES.relax, s = A.s;
      A.fingers.forEach((F, f) => { F.k1.rotation.set((f - 1.5) * 0.1 * (P.spread || 0), 0, -s * P.f[f][0]); F.k2.rotation.z = -s * P.f[f][1]; });
      A.t1.rotation.set(-0.75 + P.t[0] * 0.25, 0, -s * P.t[0] * 0.95);
      A.t2.rotation.set(0, 0, -s * P.t[1]);
    });
    head.rotation.set(-e.pitch * 0.55, e.yaw * 0.6, e.roll);
    // life layer: nobody is ever a frozen statue. Breathing (chest + shoulders) and a slow head drift, driven by the
    // render time (state.life, set every frame by luck_base). lifeAmt scales it (0 = off), pant = faster, deeper breaths.
    if (e.life != null && e.lifeAmt) {
      const L = e.life, k = e.lifeAmt, ps = lifeSeed * 2.4, pr = 1 + (e.pant || 0) * 1.6;
      const br = Math.sin(L * 1.75 * pr + ps), bd = 1 + (e.pant || 0) * 1.5;
      torso.rotation.x += 0.022 * br * k * bd;
      arms.forEach((A, i) => { if (!(i ? e.ikL : e.ikR)) A.sh.rotation.z += (i ? 1 : -1) * 0.025 * br * k * bd; });
      head.rotation.x += (0.035 * Math.sin(L * 0.61 + ps * 1.3) + 0.018 * Math.sin(L * 1.37 + ps)) * k;
      head.rotation.y += (0.07 * Math.sin(L * 0.43 + ps * 0.7) + 0.03 * Math.sin(L * 1.11 + ps * 2.1)) * k;
      head.rotation.z += 0.025 * Math.sin(L * 0.53 + ps * 1.9) * k;
    }
    const open = Math.max(0.02, e.eyeOpen * (1 - e.blink));
    eyes.forEach((E) => {
      E.look.rotation.set(-e.lookY * 0.45, e.lookX * 0.55, 0);
      // upper lid rotates down to close; at open=1 it sits above the iris
      E.upper.rotation.x = 1.5 - 2.55 * Math.min(1.22, open);
      E.lower.rotation.x = 0.9 * Math.min(1, open) + 0.15;
      E.brow.visible = !e.noBrows;
      E.brow.position.y = 0.078 + e.brow * 0.018;
      E.brow.rotation.z = E.s * (-e.worry * 0.35 + e.brow * 0.05);
    });
    if (hatG) { hatG.visible = !e.hatOff; }
    if (helmG) helmG.visible = e.helmet > 0.5;
    mLine.visible = e.mouth === 'line' || e.mouth === 'flat'; mO.visible = e.mouth === 'o'; mOpen.visible = e.mouth === 'open';
    // 'flat': the mouth arc turned over and flattened (a set, worried mouth instead of the default smile)
    if (e.mouth === 'flat') { mLine.rotation.z = Math.PI * 0.15; mLine.position.y = -0.03; mLine.scale.set(1.1, 0.45, 1); } else { mLine.rotation.z = Math.PI * 1.15; mLine.position.y = 0.012; mLine.scale.set(1, 1, 1); }
    const talk = e.talk > 0 ? (0.5 + 0.5 * Math.sin(e.talk * 40)) : 0;
    mO.scale.set(1 + e.mouthOpen * 0.3, 1.2 + e.mouthOpen * 0.9, 0.4);
    mOpen.scale.set(1, 0.6 + e.mouthOpen * 0.8 + talk * 0.4, 1);
    if (e.talk > 0 && (e.mouth === 'line' || e.mouth === 'flat')) { mLine.visible = talk < 0.5; mOpen.visible = talk >= 0.5; mOpen.scale.y = 0.5 + talk * 0.4; }
  }
  // commercial diving helmet (yellow shell, dark faceplate, lamp) + back tank; shown with state.helmet
  let helmG = null, tankG = null;
  if (o.diveHelmet) {
    helmG = new THREE.Group(); H.add(helmG); helmG.position.set(0, 0.01, 0);
    { const P = Math.PI, w = 0.75, t0 = 0.95, t1 = 2.05; // shell with a front window (face shows through the visor)
      const pieces = [new THREE.SphereGeometry(0.235, 36, 26, P / 2 + w, 2 * P - 2 * w), new THREE.SphereGeometry(0.235, 12, 8, P / 2 - w, 2 * w, 0, t0), new THREE.SphereGeometry(0.235, 12, 8, P / 2 - w, 2 * w, t1, P - t1)];
      for (const pg of pieces) { const m = put(helmG, tmesh(pg, o.diveHelmet, { outline: 0 }), 0, 0.02, -0.01, 0, 0, 0, 1, 1.05, 1.02); m.userData.mesh.material.side = THREE.DoubleSide; } }
    put(helmG, tmesh(G.torus(0.17, 0.025), '#4a4f58', { outline: 0.4 }), 0, 0.0, 0.17, 0, 0, 0, 1, 0.95, 1);
    put(helmG, new THREE.Mesh(G.circle ? G.circle(0.17) : new THREE.CircleGeometry(0.17, 28), new THREE.MeshBasicMaterial({ color: '#bfe6f0', transparent: true, opacity: 0.16, depthWrite: false })), 0, 0.0, 0.2, 0, 0, 0, 1, 0.95, 1);
    put(helmG, tmesh(G.cyl(0.04, 0.05, 0.09, 16), '#2a2a30', { outline: 0.5 }), 0.13, 0.17, 0.06, 0.2, 0, -0.5);
    put(helmG, tmesh(G.sphere(0.035, 12, 10), '#fff6c8', { outline: 0 }), 0.15, 0.2, 0.1);
    put(helmG, tmesh(G.cyl(0.25, 0.24, 0.06, 30), '#4a4f58', { outline: 0.6 }), 0, -0.2, -0.01);
    helmG.visible = false;
  }
  if (o.tank) {
    tankG = new THREE.Group(); torso.add(tankG); tankG.position.set(0, 0.32, -0.2);
    if (o.scuba) put(tankG, tmesh(G.capsule(0.085, 0.34), o.tankC || '#e8c23a', { outline: 0.8 }), 0, -0.02, -0.02); // one scuba cylinder
    else { put(tankG, tmesh(G.capsule(0.075, 0.32), '#d8d6cf', { outline: 0.8 }), -0.06, 0, 0); put(tankG, tmesh(G.capsule(0.075, 0.32), '#d8d6cf', { outline: 0.8 }), 0.06, 0, 0); }
    put(tankG, tmesh(G.cyl(0.02, 0.02, 0.08, 10), '#3a3a40', { outline: 0.4 }), 0, 0.26, 0);
  }
  // scuba (Day 14): a neoprene hood (open face), a mask over the eyes (dark frame, clear glass), a regulator in the mouth
  // with its hose back to the cylinder; shown with state.scuba (mask + regulator) and state.hood
  let scubaG = null, hoodG = null;
  if (o.scuba) {
    const P = Math.PI, w = 0.95;
    hoodG = new THREE.Group(); H.add(hoodG);
    const hm = put(hoodG, tmesh(new THREE.SphereGeometry(0.176, 36, 24, P / 2 + w, 2 * P - 2 * w, 0, 2.3), o.scuba, { outline: 1.0 }), 0, 0.012, -0.006, 0, 0, 0, 1, 1.08, 1.02); hm.userData.mesh && (hm.userData.mesh.material.side = THREE.DoubleSide);
    put(hoodG, tmesh(G.cyl(0.13, 0.15, 0.12, 24), o.scuba, { outline: 0.6 }), 0, -0.19, -0.02);
    scubaG = new THREE.Group(); H.add(scubaG);
    put(scubaG, tmesh(G.torus(0.09, 0.016), '#2a2e34', { outline: 0.5 }), 0, 0.022, 0.15, 0, 0, 0, 1.25, 0.6, 1.2);
    put(scubaG, new THREE.Mesh(new THREE.CircleGeometry(0.09, 28), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0.2, depthWrite: false })), 0, 0.022, 0.168, 0, 0, 0, 1.25, 0.6, 1);
    put(scubaG, tmesh(G.box(0.03, 0.03, 0.03), '#2a2e34', { outline: 0.4 }), 0, -0.02, 0.17); // the nose pocket
    put(scubaG, tmesh(G.cyl(0.03, 0.035, 0.05, 16), '#2a2e34', { outline: 0.5 }), 0, -0.098, 0.172, P / 2, 0, 0);
    put(scubaG, tmesh(G.sphere(0.026, 14, 10), '#3a3e46', { outline: 0.4 }), 0.028, -0.106, 0.2);
    { const a = new THREE.Vector3(0.05, -0.11, 0.19), b = new THREE.Vector3(0.17, -0.2, -0.06); const d = b.clone().sub(a); const m = tmesh(G.cyl(0.012, 0.012, d.length(), 8), '#2a2e34', { outline: 0.3 }); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); scubaG.add(m); }
  }
  const scubaApply = () => { if (scubaG) scubaG.visible = state.scuba !== 0; if (hoodG) hoodG.visible = state.hood !== 0; };
  apply(); scubaApply();
  if (o.kid) { root.scale.setScalar(0.74); H.scale.setScalar(1.22); } // a ten-year-old: smaller body, bigger head

  return {
    root, state, head: H, briefcase, skirt, lamp: lampBeam, legs, hips, // legs/hips: for one-leg poses (LF1: Joe's broken leg)
    set(s) { for (const S of ['R', 'L']) if (('arm' + S in s || 'cross' + S in s || 'elbow' + S in s) && !('ik' + S in s)) state['ik' + S] = 0; Object.assign(state, s); apply(); scubaApply(); },
    point(name) {
      root.updateMatrixWorld(true);
      const v = new THREE.Vector3();
      if (name === 'eye') eyes[0].e.getWorldPosition(v);
      else if (name === 'eyeL') eyes[1].e.getWorldPosition(v);
      else if (name === 'eyes') { const a = new THREE.Vector3(); eyes[0].e.getWorldPosition(a); eyes[1].e.getWorldPosition(v); v.add(a).multiplyScalar(0.5); }
      else if (name === 'face') H.localToWorld(v.set(0, -0.01, 0.1));
      else if (name === 'head') H.getWorldPosition(v);
      else if (name === 'chest') torso.localToWorld(v.set(0, 0.35, 0.1));
      else if (name === 'handR') arms[0].hand.getWorldPosition(v);
      else if (name === 'handL') arms[1].hand.getWorldPosition(v);
      else if (name === 'seat') hips.localToWorld(v.set(0, -0.075, -0.02)); // underside of the seated thighs/bottom
      else if (name === 'feet') root.getWorldPosition(v);
      else if (name === 'waist') hips.localToWorld(v.set(0, 0.04, 0.11)); // the front of the belt (harness tie-in)
      else if (name === 'footR') legs[0].knee.localToWorld(v.set(0, -0.345, 0.06)); // top of the right shoe
      else if (name === 'footL') legs[1].knee.localToWorld(v.set(0, -0.345, 0.06));
      return v;
    },
    // a finger joint in world space (side 'R' | 'L', f 0 index .. 3 little, along = distance down the first segment):
    // returns { pos, quat } so a ring can sit on the ring finger (f = 2)
    finger(side, f = 2, along = 0.016) {
      root.updateMatrixWorld(true);
      const k1 = arms[side === 'R' ? 0 : 1].fingers[f].k1;
      return { pos: k1.localToWorld(new THREE.Vector3(0, -along, 0)), quat: k1.getWorldQuaternion(new THREE.Quaternion()) };
    },
    // IK: bend the arm so the hand (palm centre) lands ON a world point. side 'R' | 'L'. Solves armX, crossX, elbowX
    // by coordinate descent from the current pose (so a rough pose given first picks the elbow direction).
    // Returns the miss in metres; warns when the target is out of reach (> 3 cm) - move the person, not the hand.
    reach(side, target, { tol = 0.03, quiet = false } = {}) {
      const k = ['arm' + side, 'cross' + side, 'elbow' + side], lo = [-0.9, -1.3, 0], hi = [3.2, 1.5, 2.7];
      state['ik' + side] = 1;
      const get = () => k.map((x) => state[x]), put3 = (q) => k.forEach((x, j) => { state[x] = Math.min(hi[j], Math.max(lo[j], q[j])); });
      const err = (q) => { put3(q); apply(); return this.point('hand' + side).distanceTo(target); };
      // seeds: the given pose + a coarse grid; refine the 3 best with a pattern search (axis + diagonal steps)
      const seeds = [get()];
      for (const a of [-0.3, 0.6, 1.3, 2.0, 2.8]) for (const c of [-0.6, 0.2, 0.9]) for (const e of [0.2, 1.0, 1.9]) seeds.push([a, c, e]);
      const scored = seeds.map((q) => [err(q), q]).sort((x, y) => x[0] - y[0]).slice(0, 3);
      const dirs = [];
      for (let i = 0; i < 3; i++) { const d = [0, 0, 0]; d[i] = 1; dirs.push(d); }
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) for (const sj of [1, -1]) { const d = [0, 0, 0]; d[i] = 1; d[j] = sj; dirs.push(d); }
      let best = Infinity, bq = null;
      for (let [e0, q] of scored) {
        q = q.slice(); let step = 0.3;
        while (step > 0.001) {
          let moved = false;
          for (const d of dirs) for (const sg of [1, -1]) { const t = q.map((v, j) => v + d[j] * step * sg); const e = err(t); if (e < e0 - 1e-6) { e0 = e; q = t; moved = true; } }
          if (!moved) step *= 0.5;
        }
        if (e0 < best) { best = e0; bq = q; }
      }
      put3(bq); apply();
      if (best > tol && !quiet && (globalThis.__reachWarn = (globalThis.__reachWarn || 0) + 1) < 40) {
        const sh = new THREE.Vector3(); arms[side === 'R' ? 0 : 1].sh.getWorldPosition(sh);
        console.warn(`reach ${preset} ${side} misses by ${best.toFixed(3)} m (shoulder-target ${sh.distanceTo(target).toFixed(2)} m, arm 0.54 x scale) t=${globalThis.__renderT ?? '?'}`);
      }
      return best;
    },
    // sit ON a seat: call after set({ sit: 1 }); moves the root up/down so the bottom rests on a surface at world y
    sitOn(seatY) { const dy = seatY - this.point('seat').y; root.position.y += dy / (root.parent ? root.parent.getWorldScale(new THREE.Vector3()).y : 1); root.updateMatrixWorld(true); return dy; },
  };
}
