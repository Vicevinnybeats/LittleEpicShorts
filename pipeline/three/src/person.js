// 3D toon person: big round head, expressive eyes with lids, brows, nose, mouth shapes, hair cap, ears,
// knees + elbows, walk / sit / gestures. One rig, dressed by options:
//  tsutomu (29, clean-shaven, white shirt, briefcase), bandaged tsutomu, boss (suit, glasses, moustache),
//  old tsutomu (93, white hair, glasses, cardigan).
import * as THREE from 'three';
import { tmesh as tmesh0, G, rbox } from './toon.js';
// every part of a person is a CHARACTER part: gets the ink-painted look when the ink style is on (toon.js setInk)
// skin gets lighter hatching (only the deep shadow, no cross-hatch) so faces stay clean, not stubbly
let SKINS = new Set();
const tmesh = (geo, color, opts = {}) => tmesh0(geo, color, { hatch: SKINS.has(color) ? 0.3 : 1, ...opts, char: 1 });

const SKIN0 = '#f2a98a', SKIN_D0 = '#e08f72', INK = '#1a1720';

function piv(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
function put(parent, obj, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.set(sx, sy, sz); parent.add(obj); return obj;
}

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
  ukFarmer: { shirt: '#c8b89a', trousers: '#4a4a3a', shoes: '#2e3a2a', hair: '#7a6a5a', jacket: '#4a5a3a', scarf: null, flatcap: '#6a5a44', glasses: false, moustache: false, briefcase: false, watch: false, bandage: false, age: 0.5 },
};

export function makePerson(preset = 'tsutomu', extra = {}) {
  const o = { ...PRESETS[preset], ...extra };
  const SKIN = o.skin || SKIN0, SKIN_D = o.skinD || SKIN_D0; // per-person skin tone
  SKINS = new Set([SKIN, SKIN_D, '#ee9a88', '#d99a80']);
  const root = new THREE.Group();
  const body = piv(root, 0, 0, 0);
  const hips = piv(body, 0, 0.84, 0);

  // legs: hip -> knee -> foot
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = piv(hips, s * 0.09, 0, 0);
    const legCol = o.longSkirt ? '#2a2226' : o.skirt ? '#d99a80' : o.trousers;
    const thigh = put(hip, tmesh(G.capsule(o.skirt ? 0.058 : 0.068, 0.26), legCol), 0, -0.19, 0);
    const knee = piv(hip, 0, -0.4, 0);
    const shin = put(knee, tmesh(G.capsule(o.skirt ? 0.05 : 0.06, 0.26), legCol), 0, -0.17, 0);
    put(knee, tmesh(G.sphere(0.07, 20, 14), o.shoes), 0, -0.38, 0.045, 0, 0, 0, 0.85, 0.55, 1.45);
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
  // arms: shoulder -> elbow -> hand
  const arms = [];
  for (const s of [-1, 1]) { // s = -1: his right (screen-left from the front)
    const sh = piv(torso, s * 0.215, 0.5, 0);
    put(sh, tmesh(G.sphere(0.072, 20, 14), shirtCol), 0, -0.02, 0, 0, 0, 0, 1, 1.1, 1);
    put(sh, tmesh(G.capsule(o.jacket ? 0.058 : 0.047, 0.18), o.jacket ? o.jacket : SKIN), 0, -0.14, 0);
    if (!o.jacket) put(sh, tmesh(G.cyl(0.066, 0.07, 0.1), o.shirt), 0, -0.06, 0);
    const el = piv(sh, 0, -0.27, 0);
    put(el, tmesh(G.capsule(o.jacket ? 0.052 : 0.043, 0.18), o.jacket ? o.jacket : SKIN), 0, -0.12, 0);
    if (o.jacket) put(el, tmesh(G.cyl(0.03, 0.04, 0.05), SKIN), 0, -0.235, 0);
    const hand = piv(el, 0, -0.27, 0);
    put(hand, tmesh(G.sphere(0.05, 18, 14), SKIN), 0, -0.01, 0, 0, 0, 0, 0.8, 1.05, 0.7);
    put(hand, tmesh(G.capsule(0.018, 0.03), SKIN), -s * 0.04, 0.01, 0.015, 0, 0, s * 0.6);
    if (o.watch && s < 0) put(el, tmesh(G.torus(0.045, 0.011), '#5e3020', { outline: 0.5 }), 0, -0.2, 0, Math.PI / 2);
    if (o.bandage && s > 0) for (let i = 0; i < 3; i++) put(el, tmesh(G.torus(0.046, 0.016), '#f4efe6', { outline: 0.5 }), 0, -0.07 - i * 0.05, 0, Math.PI / 2 + (i - 1) * 0.15);
    arms.push({ sh, el, hand });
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
  let hatG = null, hairTop = null;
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
    mouth: 'line', mouthOpen: 0, sit: 0, knee: null, noBrows: 0, hatOff: 0, helmet: o.tank ? 1 : 0, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, ikR: 0, ikL: 0, talk: 0, hunch: o.age > 0.8 ? 0.15 : 0, shock: 0, bodyYaw: 0 };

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
    });
    head.rotation.set(-e.pitch * 0.55, e.yaw * 0.6, e.roll);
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
    mLine.visible = e.mouth === 'line'; mO.visible = e.mouth === 'o'; mOpen.visible = e.mouth === 'open';
    const talk = e.talk > 0 ? (0.5 + 0.5 * Math.sin(e.talk * 40)) : 0;
    mO.scale.set(1 + e.mouthOpen * 0.3, 1.2 + e.mouthOpen * 0.9, 0.4);
    mOpen.scale.set(1, 0.6 + e.mouthOpen * 0.8 + talk * 0.4, 1);
    if (e.talk > 0 && e.mouth === 'line') { mLine.visible = talk < 0.5; mOpen.visible = talk >= 0.5; mOpen.scale.y = 0.5 + talk * 0.4; }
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
    put(tankG, tmesh(G.capsule(0.075, 0.32), '#d8d6cf', { outline: 0.8 }), -0.06, 0, 0);
    put(tankG, tmesh(G.capsule(0.075, 0.32), '#d8d6cf', { outline: 0.8 }), 0.06, 0, 0);
    put(tankG, tmesh(G.cyl(0.02, 0.02, 0.08, 10), '#3a3a40', { outline: 0.4 }), 0, 0.26, 0);
  }
  apply();
  if (o.kid) { root.scale.setScalar(0.74); H.scale.setScalar(1.22); } // a ten-year-old: smaller body, bigger head

  return {
    root, state, head: H, briefcase, skirt,
    set(s) { for (const S of ['R', 'L']) if (('arm' + S in s || 'cross' + S in s || 'elbow' + S in s) && !('ik' + S in s)) state['ik' + S] = 0; Object.assign(state, s); apply(); },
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
      else if (name === 'footR') legs[0].knee.localToWorld(v.set(0, -0.345, 0.06)); // top of the right shoe
      else if (name === 'footL') legs[1].knee.localToWorld(v.set(0, -0.345, 0.06));
      return v;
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
