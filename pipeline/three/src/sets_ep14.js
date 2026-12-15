// 3D toon sets for Day 14 (Michael Packard, commercial lobster diver from Cape Cod: on 11 June 2021, about 45 ft down
// off Provincetown, a feeding humpback whale scooped him into its mouth by accident; he kept breathing from his regulator
// for about 30-40 s in the dark until the whale surfaced, shook its head and spat him out; his crewmate pulled him into
// the boat and raced to shore; bruises, no broken bones; twenty years earlier he had survived a plane crash in the
// Costa Rican jungle). Owner rules: no gore, no teeth (humpbacks have baleen), the whale is never scary, no logos or
// names on the boat or the gear, no flags, no faces in the sky, stylised people, dense sets.
// Sets: the sea floor (sand, rocks, eelgrass, lobsters, fish, marine snow, light shafts, the surface seen from below),
// the inside of the mouth (baleen curtains, a soft pink floor, lit only by his dive light), the bay at the surface (the
// lobster boat, the far shore with a lighthouse), the harbour (pier, shingled houses, buoys, the family porch), the
// jungle (a small plane resting in the trees, 2001). Props: the humpback (jaw, gulp, fluke), the lobster boat.
import * as THREE from 'three';
import { rng } from './draw.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put, makeOcean } from './sets_ep3.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (c, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
function strut(parent, a, b, r, c, ol = 0.4) {
  const d = b.clone().sub(a), L = d.length(); const m = tmesh(G.cyl(r, r, L, 8), c, { outline: ol });
  m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); parent.add(m); return m;
}
function gableGeo(w, h, roofH, d) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(0, h + roofH); sh.lineTo(-w / 2, h); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
// top-view hull outline (bow toward +z), extruded up from y 0 to h
function hullGeo(L, B, h, bowK = 0.35) {
  const s = new THREE.Shape(), b = B / 2, l = L / 2;
  s.moveTo(-b, -l); s.lineTo(b, -l); s.lineTo(b, l - L * bowK); s.quadraticCurveTo(b * 0.95, l - 0.6, 0, l); s.quadraticCurveTo(-b * 0.95, l - 0.6, -b, l - L * bowK); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 14 });
  g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); return g; // shape y -> world +z (bow forward)
}

// ===================== THE HUMPBACK (about 12 m; origin mid-body, snout toward +z) =====================
// userData.jaw(k 0..1) opens the lower jaw; userData.gulp(k) balloons the throat pleats; userData.fluke(t) flaps.
export function makeWhale({ ol = 1.6 } = {}) {
  const g = new THREE.Group(), R = rng(141);
  const DARK = '#3a4250', PALE = '#dfe4e0', PINK = '#7a3a48';
  // body (lathe along z): tail at -6, shoulders at 0, mouth hinge at +2.2
  const prof = [[0.0, -6.3], [0.14, -6.0], [0.36, -5.0], [0.8, -3.5], [1.25, -2.0], [1.6, 0.0], [1.6, 1.4], [1.45, 2.3], [0.9, 2.9], [0.0, 3.0]].map(([r, y]) => new THREE.Vector2(r, y));
  const bg = new THREE.LatheGeometry(prof, 36); bg.rotateX(Math.PI / 2);
  put(g, tmesh(bg, DARK, { outline: ol }), 0, 0, 0, 0, 0, 0, 1, 0.92, 1);
  // pale belly band
  const belly = new THREE.LatheGeometry([[0.0, -4.0], [0.7, -3.4], [1.2, -1.6], [1.45, 0.0], [1.4, 1.6], [0.0, 2.2]].map(([r, y]) => new THREE.Vector2(r, y)), 30, Math.PI * 0.62, Math.PI * 0.76); belly.rotateX(Math.PI / 2);
  put(g, tmesh(belly, PALE, { outline: 0 }), 0, -0.06, 0, 0, 0, 0, 1.02, 0.95, 1);
  // upper head (rostrum): upper half-ellipsoid from the hinge to the snout, knobbly tubercles on top, pink palate below
  const head = new THREE.Group(); head.position.set(0, -0.15, 2.4); g.add(head);
  const hg = new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2);
  const hm = put(head, tmesh(hg, DARK, { outline: ol }), 0, 0, 0.6, 0, 0, 0, 1.3, 0.78, 3.6); hm.children[0].material.side = THREE.DoubleSide;
  put(head, new THREE.Mesh(new THREE.CircleGeometry(1, 36), glow('#4a1f2a')), 0, -0.01, 0.6, Math.PI / 2, 0, 0, 1.24, 3.5, 1);
  const tub = []; for (let i = 0; i < 26; i++) { const z = -1.5 + R() * 5.3, x = (R() - 0.5) * 1.3 * Math.sqrt(Math.max(0, 1 - ((z - 0.6) / 3.6) ** 2)); const yy = 0.78 * Math.sqrt(Math.max(0.01, 1 - (x / 1.3) ** 2 - ((z - 0.6) / 3.6) ** 2)); tub.push(M4(x, yy, z, 0.09, 0.07, 0.09)); }
  head.add(tinst(G.sphere(1, 10, 8), '#2e3440', tub, null, { outline: 0.5 }));
  // baleen plates hanging from the upper jaw edge (dark plates, pale fringe) - no teeth
  const bal = [], fr = [];
  for (const sd of [-1, 1]) for (let i = 0; i < 34; i++) { const z = -0.9 + i * 0.13; const k = Math.sqrt(Math.max(0, 1 - ((z - 0.6) / 3.6) ** 2)); const x = sd * 1.2 * k; if (k < 0.2) continue;
    bal.push(M4(x, -0.32 * k, z, 0.025, 0.62 * k, 0.11, sd * 0.1)); fr.push(M4(x - sd * 0.03, -0.66 * k, z, 0.03, 0.12 * k, 0.11, sd * 0.1)); }
  head.add(tinst(G.box(1, 1, 1), '#2a2420', bal, null, { outline: 0.3 })); head.add(tinst(G.box(1, 1, 1), '#a89a80', fr, null, { outline: 0 }));
  // eye (small, calm), behind the corner of the mouth
  for (const sd of [-1, 1]) { put(g, tmesh(G.sphere(0.11, 14, 10), '#14161a', { outline: 0.4 }), sd * 1.32, 0.05, 1.7); put(g, tmesh(G.sphere(0.03, 8, 6), '#e8ecec', { outline: 0 }), sd * 1.4, 0.09, 1.76); }
  // lower jaw on a hinge: lower half-ellipsoid with throat pleats; pink mouth floor + tongue on top
  const jaw = new THREE.Group(); jaw.position.set(0, -0.2, 1.9); g.add(jaw);
  const jg = new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  const jm = put(jaw, tmesh(jg, PALE, { outline: ol }), 0, 0, 1.1, 0, 0, 0, 1.32, 0.95, 3.7); jm.children[0].material.side = THREE.DoubleSide;
  put(jaw, new THREE.Mesh(new THREE.CircleGeometry(1, 36), glow('#5a2632')), 0, 0.0, 1.1, -Math.PI / 2, 0, 0, 1.28, 3.62, 1);
  put(jaw, tmesh(G.sphere(1, 24, 14), PINK, { outline: 0.4 }), 0, 0.0, 0.4, 0, 0, 0, 0.8, 0.28, 2.2);
  const pl = []; for (let a = -1.2; a <= 1.21; a += 0.2) for (let z = -2.2; z <= 4.2; z += 0.5) { const k = Math.sqrt(Math.max(0, 1 - (z / 3.7) ** 2)); if (k < 0.25) continue; pl.push(M4(1.33 * k * Math.sin(a), -0.96 * k * Math.cos(a), z + 1.1, 0.03, 0.03, 0.52, 0, 0, 0)); }
  jaw.add(tinst(G.box(1, 1, 1), '#9aa4a8', pl, null, { outline: 0 }));
  // the gulp: the pleated throat balloons under the jaw when it feeds
  const pouch = put(jaw, tmesh(G.sphere(1, 28, 18), '#c8d0cc', { outline: ol * 0.8 }), 0, -0.6, 0.6, 0, 0, 0, 1.2, 0.6, 2.6);
  // long pale pectoral fins with knobbly front edges
  const fins = [];
  for (const sd of [-1, 1]) { const f = new THREE.Group(); f.position.set(sd * 1.35, -0.55, 0.9); f.rotation.set(0.15, sd * 0.5, sd * -0.6); g.add(f);
    put(f, tmesh(G.capsule(0.28, 3.2), PALE, { outline: ol * 0.8 }), sd * 1.8, 0, 0, 0, 0, Math.PI / 2, 1, 1, 0.3);
    for (let i = 0; i < 6; i++) put(f, tmesh(G.sphere(0.09, 8, 6), PALE, { outline: 0.3 }), sd * (0.6 + i * 0.5), 0, 0.26);
    fins.push(f); }
  // small dorsal fin + the flukes (dark on top, pale underneath)
  put(g, tmesh(G.cone ? G.cone(0.35, 0.6) : new THREE.ConeGeometry(0.35, 0.6, 10), DARK, { outline: ol * 0.7 }), 0, 1.2, -2.6, -0.5, 0, 0, 0.4, 1, 1.4);
  const fl = new THREE.Group(); fl.position.set(0, 0, -6.0); g.add(fl);
  for (const sd of [-1, 1]) { put(fl, tmesh(G.sphere(1, 20, 12), DARK, { outline: ol * 0.8 }), sd * 1.3, 0.02, -0.4, 0, sd * -0.45, 0, 1.6, 0.1, 0.55); put(fl, tmesh(G.sphere(1, 20, 12), PALE, { outline: 0 }), sd * 1.3, -0.04, -0.4, 0, sd * -0.45, 0, 1.5, 0.06, 0.5); }
  g.userData = {
    head, jaw, pouch, fins, fl,
    jaw(k) { jaw.rotation.x = 0.95 * k; },
    gulp(k) { pouch.scale.set(1.2 + k * 0.5, 0.6 + k * 1.3, 2.6 + k * 0.6); pouch.position.y = -0.6 - k * 0.9; },
    fluke(t, amp = 0.25) { fl.rotation.x = Math.sin(t * 1.6) * amp; fins.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * (0.6 + Math.sin(t * 0.9) * 0.08); }); },
    MOUTH: V(0, -0.2, 3.4), // inside the mouth, local
  };
  return g;
}

// ===================== THE LOBSTER BOAT (about 11 m, white hull, open aft deck; no name, no logo) =====================
export const LB = { DECK_Y: 0.55, RAIL_Y: 1.25, LADDER: V(-1.75, 0, -3.6), HELM: V(0.6, 0.55, 1.6), AFT: V(0, 0.55, -2.8) };
export function makeLobsterBoat({ ol = 1.0 } = {}) {
  const g = new THREE.Group(), L = 11, B = 3.6;
  put(g, tmesh(hullGeo(L, B, 2.0), '#f2f0ea', { outline: ol }), 0, -0.8, 0);
  put(g, tmesh(hullGeo(L + 0.05, B + 0.05, 0.3), '#2f5a7a', { outline: 0 }), 0, -0.85, 0); // boot stripe
  put(g, tmesh(hullGeo(L - 0.5, B - 0.5, 0.12), '#c8bca0', { outline: 0.3 }), 0, LB.DECK_Y - 0.1, 0); // deck
  // gunwale cap
  for (const sd of [-1, 1]) put(g, tmesh(G.box(0.12, 0.08, L * 0.62), '#b88a5a', { outline: 0.4 }), sd * (B / 2 - 0.02), LB.RAIL_Y, -1.2);
  put(g, tmesh(G.box(B - 0.1, 0.08, 0.12), '#b88a5a', { outline: 0.4 }), 0, LB.RAIL_Y, -L / 2 + 0.06);
  // wheelhouse forward: white box, dark windows, a roof with a mast, radar dome, antennas
  const wh = new THREE.Group(); wh.position.set(0, LB.DECK_Y, 1.9); g.add(wh);
  put(wh, tmesh(rbox(2.6, 1.9, 2.6, 0.06), '#f4f2ec', { outline: ol }), 0, 0.95, 0);
  put(wh, tmesh(G.box(2.9, 0.1, 3.0), '#e8e4da', { outline: 0.6 }), 0, 1.95, -0.1);
  for (let i = 0; i < 3; i++) put(wh, tmesh(G.box(0.7, 0.55, 0.05), '#22303a', { outline: 0.2 }), -0.8 + i * 0.8, 1.35, 1.31);
  for (const sd of [-1, 1]) put(wh, tmesh(G.box(0.05, 0.55, 1.2), '#22303a', { outline: 0.2 }), sd * 1.31, 1.35, 0.3);
  put(wh, tmesh(G.cyl(0.04, 0.05, 1.6, 6), '#d8d4ca', { outline: 0.3 }), 0.6, 2.8, -0.4); put(wh, tmesh(G.cyl(0.32, 0.32, 0.2, 16), '#f4f2ec', { outline: 0.4 }), -0.5, 2.1, 0);
  put(wh, tmesh(G.box(1.2, 0.9, 0.05), '#22303a', { outline: 0.2 }), 0, 1.1, -1.31); // back door opening
  // aft deck: the trap hauler on a davit, stacked wire traps, a bait tub, coiled rope, buoys, the dive ladder, a tank rack
  put(g, tmesh(G.cyl(0.05, 0.05, 1.6, 8), '#c8ccd0', { outline: 0.3 }), 1.55, LB.DECK_Y + 0.8, 0.2);
  put(g, tmesh(G.cyl(0.18, 0.18, 0.14, 14), '#3a3e46', { outline: 0.4 }), 1.55, LB.DECK_Y + 1.5, 0.35, Math.PI / 2, 0, 0);
  const traps = []; for (let i = 0; i < 4; i++) traps.push(M4(-1.0 + (i % 2) * 0.05, LB.DECK_Y + 0.2 + Math.floor(i / 2) * 0.42 + (i % 2) * 0.0, -1.2 + (i % 2) * 0.0, 1.0, 0.4, 0.55, 0.05 * i));
  g.add(tinst(rbox(1, 1, 1, 0.08), '#e8c84a', traps.slice(0, 2), null, { outline: 0.5 })); g.add(tinst(rbox(1, 1, 1, 0.08), '#5a8a5a', traps.slice(2), null, { outline: 0.5 }));
  put(g, tmesh(G.cyl(0.25, 0.22, 0.4, 14), '#3a6a9a', { outline: 0.4 }), 0.9, LB.DECK_Y + 0.2, -3.6);
  put(g, tmesh(G.torus(0.25, 0.05), '#c8b88a', { outline: 0.3 }), 0.2, LB.DECK_Y + 0.05, -4.2, Math.PI / 2, 0, 0);
  for (let i = 0; i < 3; i++) put(g, tmesh(G.capsule(0.11, 0.25), ['#e8762c', '#f2f0ea', '#3a8a9a'][i], { outline: 0.4 }), 1.55, LB.DECK_Y + 0.25, -1.6 - i * 0.35, Math.PI / 2, 0, 0);
  for (const s of [-1, 1]) put(g, tmesh(G.cyl(0.025, 0.025, 1.9, 6), '#c8ccd0', { outline: 0.3 }), LB.LADDER.x + s * 0.2, 0.3, LB.LADDER.z, 0, 0, 0.12);
  for (let y = -0.5; y < 1.2; y += 0.32) put(g, tmesh(G.cyl(0.02, 0.02, 0.4, 6), '#c8ccd0', { outline: 0.2 }), LB.LADDER.x - 0.11 * (y - 0.3) - 0.02, y, LB.LADDER.z, 0, 0, Math.PI / 2);
  put(g, tmesh(G.capsule(0.09, 0.35), '#e8c23a', { outline: 0.5 }), -1.4, LB.DECK_Y + 0.45, -0.6); put(g, tmesh(G.capsule(0.09, 0.35), '#e8c23a', { outline: 0.5 }), -1.4, LB.DECK_Y + 0.45, -0.85);
  put(g, tmesh(G.box(0.5, 0.06, 0.4), '#2a2e34', { outline: 0.3 }), -0.6, LB.DECK_Y + 0.03, -2.2); // fins on the deck
  put(g, tmesh(G.cyl(0.03, 0.03, 1.4, 6), '#c8ccd0', { outline: 0.3 }), -1.6, LB.RAIL_Y + 0.7, 0.4); // a whip antenna
  g.userData.len = L; g.userData.beam = B; return g;
}

// ===================== THE SEA FLOOR (45 ft = about 14 m down) =====================
export const UW = { SURF: 14, h: (x, z) => 0.25 * Math.sin(x * 0.31) * Math.cos(z * 0.23) + 0.12 * Math.sin(x * 0.9 + z * 0.7) + Math.max(0, Math.hypot(x, z) - 30) * 0.05, ROCK: V(0.9, 0, -0.5), LOB: V(0.75, 0, -0.1) };
export function makeSeaFloor() {
  const g = new THREE.Group(), R = rng(147);
  const geo = new THREE.PlaneGeometry(240, 240, 140, 140); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, UW.h(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals(); put(g, tmesh(geo, '#c8b88a', { outline: 0 }), 0, 0, 0);
  const rip = []; for (let i = 0; i < 300; i++) { const x = (R() - 0.5) * 70, z = (R() - 0.5) * 70; rip.push(M4(x, UW.h(x, z) + 0.02, z, 0.9 + R() * 1.4, 0.03, 0.08, R() * 0.3)); }
  g.add(tinst(G.box(1, 1, 1), '#a8986c', rip, null, { outline: 0 }));
  // rocks (one big rock near the diver, where the lobsters hide)
  const rocks = [M4(UW.ROCK.x, UW.h(UW.ROCK.x, UW.ROCK.z) - 0.1, UW.ROCK.z, 0.8, 0.55, 0.7, 0.4)];
  for (let i = 0; i < 140; i++) { const x = (R() - 0.5) * 90, z = (R() - 0.5) * 90; if (Math.hypot(x, z) < 3.2) continue; const s = 0.25 + R() * 1.3; rocks.push(M4(x, UW.h(x, z), z, s, s * 0.6, s, R() * 6)); }
  g.add(tinst(G.sphere(1, 9, 7), '#6e6c62', rocks, null, { outline: 0.9 }));
  // eelgrass + kelp tufts (sway), sponges, a few starfish and shells
  const weed = [], wc = []; for (let i = 0; i < 520; i++) { const x = (R() - 0.5) * 80, z = (R() - 0.5) * 80; if (Math.hypot(x - 0.3, z + 0.2) < 1.6) continue; const h = 0.4 + R() * 1.6; weed.push([x, z, h, R() * 6]); wc.push(col(['#4a7a4a', '#5a8a3a', '#3a6a4a', '#7a8a3a'][i % 4])); }
  const weedM = tinst(G.capsule(1, 1), '#4a7a4a', weed.map(([x, z, h]) => M4(x, UW.h(x, z) + h / 2, z, 0.04, h * 0.5, 0.04)), wc, { outline: 0.3 }); g.add(weedM);
  const sp = [], sc = []; for (let i = 0; i < 80; i++) { const x = (R() - 0.5) * 60, z = (R() - 0.5) * 60; if (Math.hypot(x, z) < 2.5) continue; const s = 0.12 + R() * 0.3; sp.push(M4(x, UW.h(x, z) + s * 0.5, z, s, s * 1.3, s)); sc.push(col(['#d9682a', '#e8b83a', '#c8507a'][i % 3])); }
  g.add(tinst(G.cyl(0.6, 1, 1, 8), '#d9682a', sp, sc, { outline: 0.4 }));
  const star = []; for (let i = 0; i < 30; i++) { const x = (R() - 0.5) * 20, z = (R() - 0.5) * 20; star.push(M4(x, UW.h(x, z) + 0.02, z, 0.12, 0.02, 0.12, R() * 6)); }
  g.add(tinst(G.cyl(1, 1, 1, 5), '#e8762c', star, null, { outline: 0.3 }));
  // lobsters on the bottom (dark green-brown live lobsters, two claws, long feelers)
  const lobs = new THREE.Group(); g.add(lobs);
  const mkLob = () => { const l = new THREE.Group(); put(l, tmesh(G.capsule(0.05, 0.22), '#3a4a3a', { outline: 0.4 }), 0, 0.05, 0, Math.PI / 2, 0, 0); put(l, tmesh(G.cyl(0.05, 0.02, 0.18, 8), '#3a4a3a', { outline: 0.3 }), 0, 0.04, -0.22, Math.PI / 2, 0, 0);
    for (const sd of [-1, 1]) { put(l, tmesh(G.sphere(0.055, 10, 8), '#4a5a3a', { outline: 0.3 }), sd * 0.1, 0.05, 0.25, 0, 0, 0, 0.8, 0.6, 1.6); put(l, tmesh(G.cyl(0.004, 0.004, 0.35, 4), '#5a3a2a', { outline: 0 }), sd * 0.04, 0.08, 0.32, 1.2, sd * 0.4, 0); }
    return l; };
  const LOBS = [[UW.LOB.x, UW.LOB.z, 2.6], [1.4, -0.9, 3.4], [-0.6, -1.4, 0.4], [3.0, 1.2, 1.0], [-2.6, 0.8, 5.0]].map(([x, z, ry]) => { const l = mkLob(); l.position.set(x, UW.h(x, z), z); l.rotation.y = ry; lobs.add(l); return l; });
  // fish (two schools circling) + marine snow + light shafts + the surface seen from below
  const N = 160, fishGeo = new THREE.ConeGeometry(0.05, 0.22, 6); fishGeo.rotateX(Math.PI / 2);
  const fishM = new THREE.InstancedMesh(fishGeo, new THREE.MeshBasicMaterial({ color: '#c8dade', fog: true }), N); fishM.frustumCulled = false; g.add(fishM);
  const school = []; for (let i = 0; i < N; i++) school.push([R() * 6.28, 3 + R() * 4, 2.5 + R() * 6, (R() - 0.5) * 2.5, (R() - 0.5) * 2.5, i < 90 ? 0 : 1]);
  const snN = 900, snPos = new Float32Array(snN * 3), snB = []; for (let i = 0; i < snN; i++) snB.push([(R() - 0.5) * 40, R() * 16, (R() - 0.5) * 40, R()]);
  const snGeo = new THREE.BufferGeometry(); snGeo.setAttribute('position', new THREE.BufferAttribute(snPos, 3));
  const snow = new THREE.Points(snGeo, new THREE.PointsMaterial({ color: '#d8eef0', size: 0.045, transparent: true, opacity: 0.7, fog: true })); snow.frustumCulled = false; g.add(snow);
  const shafts = new THREE.Group(); g.add(shafts);
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 2.2, 18, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#e0f6f4', transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.set((R() - 0.5) * 40, 7, (R() - 0.5) * 40); m.rotation.set(0.15, 0, 0.12); shafts.add(m); }
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshBasicMaterial({ color: '#9adbe0', side: THREE.DoubleSide, fog: true })); surface.rotation.x = Math.PI / 2; surface.position.y = UW.SURF; g.add(surface);
  const dm = new THREE.Object3D();
  g.userData = {
    lobs: LOBS, surface, shafts,
    update(t, cam) {
      for (let i = 0; i < N; i++) { const [ph, r, y, cx, cz, grp] = school[i]; const sgn = grp ? -1 : 1; const a = ph + t * 0.22 * sgn; const ox = grp ? 9 : -8, oz = grp ? -9 : -6;
        dm.position.set(ox + cx + Math.cos(a) * r, y + Math.sin(t * 0.7 + ph) * 0.3, oz + cz + Math.sin(a) * r); dm.lookAt(ox + cx + Math.cos(a + 0.1 * sgn) * r, dm.position.y, oz + cz + Math.sin(a + 0.1 * sgn) * r); dm.updateMatrix(); fishM.setMatrixAt(i, dm.matrix); }
      fishM.instanceMatrix.needsUpdate = true;
      const c = cam || V(0, 0, 0);
      for (let i = 0; i < snN; i++) { const [x, y, z, s] = snB[i]; snPos[i * 3] = c.x + ((x + Math.sin(t * 0.3 + s * 6) * 0.4 + 60) % 40) - 20; snPos[i * 3 + 1] = ((y - t * 0.12 * (0.5 + s)) % 16 + 16) % 16; snPos[i * 3 + 2] = c.z + ((z + 60) % 40) - 20; }
      snGeo.attributes.position.needsUpdate = true;
    },
  };
  return g;
}

// ===================== INSIDE THE MOUTH (a soft dark cave: baleen curtains both sides, pink floor; human scale) =====================
// Origin at the floor centre; the open end (toward the light) is +z. userData.squeeze(k) pulls the walls in;
// userData.open(k) lets a slit of daylight in at the front.
export const MI = { DIVER: V(0, 0.35, 0), FRONT_Z: 2.6 };
export function makeMouthIn() {
  const g = new THREE.Group(), R = rng(151);
  const walls = new THREE.Group(); g.add(walls);
  // the roof (palate): a half tube, dark pink-black
  const roof = new THREE.CylinderGeometry(1.7, 1.7, 6.0, 30, 1, true, Math.PI / 2, Math.PI); roof.rotateX(Math.PI / 2);
  const rm = put(walls, tmesh(roof, '#5a2632', { outline: 0 }), 0, 0.2, 0, 0, 0, 0, 1, 0.9, 1); rm.children[0].material.side = THREE.DoubleSide;
  // ridges on the palate
  const rg = []; for (let z = -2.8; z < 2.8; z += 0.35) rg.push(M4(0, 1.72, z, 0.6, 0.06, 0.08));
  walls.add(tinst(G.box(1, 1, 1), '#6a2e3a', rg, null, { outline: 0 }));
  // baleen curtains (rows of plates with pale fringes) on both sides
  const bal = [], fr = []; for (const sd of [-1, 1]) for (let z = -2.9; z < 2.9; z += 0.11) { const j = R() * 0.08; bal.push(M4(sd * (1.45 + j), 0.95, z, 0.04, 1.4, 0.09, sd * 0.15)); fr.push(M4(sd * (1.38 + j), 0.22, z, 0.05, 0.25, 0.1, sd * 0.15)); }
  walls.add(tinst(G.box(1, 1, 1), '#2a2420', bal, null, { outline: 0.4 })); walls.add(tinst(G.box(1, 1, 1), '#9a8a70', fr, null, { outline: 0 }));
  // the floor: the soft tongue, bulging pink, with a groove
  const floor = put(g, tmesh(G.sphere(1, 30, 18), '#a8505e', { outline: 0.5 }), 0, -0.55, 0, 0, 0, 0, 1.6, 0.7, 3.2);
  put(g, tmesh(G.box(0.05, 0.02, 4.5), '#6a2a3a', { outline: 0 }), 0, 0.15, 0);
  // the back of the throat (dark) and the front opening
  put(g, new THREE.Mesh(new THREE.CircleGeometry(1.8, 28), glow('#120608')), 0, 0.6, -2.95);
  const slit = put(g, new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), glow('#c8f0f0')), 0, 0.85, 2.98, 0, Math.PI, 0);
  const front = put(g, new THREE.Mesh(new THREE.PlaneGeometry(4, 3), glow('#1a0a0e')), 0, 0.8, 3.0, 0, Math.PI, 0);
  // a few small fish caught in here with him
  const fish = []; for (let i = 0; i < 24; i++) fish.push(M4((R() - 0.5) * 2.2, 0.3 + R() * 1.2, (R() - 0.5) * 4, 0.04, 0.04, 0.16, R() * 6));
  g.add(tinst(new THREE.ConeGeometry(1, 1, 6).rotateX(Math.PI / 2), '#c8d4d8', fish, null, { outline: 0.3 }));
  g.userData = {
    walls, slit, front,
    squeeze(k) { walls.scale.set(1 - 0.28 * k, 1 - 0.18 * k, 1); floor.scale.set(1.6, 0.7 + 0.12 * k, 3.2); },
    open(k) { slit.visible = k > 0.01; slit.scale.set(1, Math.max(0.01, k), 1); front.visible = k < 0.99; },
  };
  return g;
}

// ===================== THE BAY (the surface: calm sunny sea, the far shore with dunes, houses and a lighthouse) =====================
function shore(parent, z, R, { scale = 1 } = {}) {
  put(parent, tmesh(G.box(3000, 6, 160), '#e2cf9e', { outline: 0, fog: 1 }), 0, -1.5, z - 60);
  const dunes = []; for (let i = 0; i < 60; i++) dunes.push(M4((R() - 0.5) * 1600, 0, z - 30 - R() * 60, 30 + R() * 60, 8 + R() * 14, 20 + R() * 20));
  parent.add(tinst(G.sphere(1, 12, 8), '#c8b880', dunes, null, { outline: 0, fog: 1 }));
  const scrub = []; for (let i = 0; i < 90; i++) scrub.push(M4((R() - 0.5) * 1400, 8 + R() * 6, z - 50 - R() * 50, 14 + R() * 18, 5 + R() * 5, 10 + R() * 8));
  parent.add(tinst(G.sphere(1, 10, 7), '#6a8a5a', scrub, null, { outline: 0, fog: 1 }));
  const hs = [], hc = []; for (let i = 0; i < 40; i++) { const x = -500 + R() * 1000; hs.push(M4(x, 12, z - 40 - R() * 40, 10 + R() * 8, 8, 8)); hc.push(col(['#d8d4ca', '#8a8478', '#f2eee4', '#a89a86'][i % 4])); }
  parent.add(tinst(G.box(1, 1, 1), '#d8d4ca', hs, hc, { outline: 0.6, fog: 1 }));
  // the lighthouse on the point (white tower, dark lantern)
  const lh = new THREE.Group(); lh.position.set(-320, 6, z - 20); lh.scale.setScalar(scale); parent.add(lh);
  put(lh, tmesh(G.cyl(4, 5.5, 34, 16), '#f4f2ec', { outline: 1.2, fog: 1 }), 0, 17, 0); put(lh, tmesh(G.cyl(4.5, 4.5, 4, 16), '#2a2e34', { outline: 0.8, fog: 1 }), 0, 36, 0); put(lh, tmesh(G.cone ? G.cone(5, 4) : new THREE.ConeGeometry(5, 4, 16), '#9a3328', { outline: 0.8, fog: 1 }), 0, 40, 0);
  put(lh, tmesh(rbox(10, 7, 8, 0.3), '#f4f2ec', { outline: 0.8, fog: 1 }), 9, 3.5, 0);
}
export function makeBay() {
  const g = new THREE.Group(), R = rng(153);
  const ocean = makeOcean(3000, 200); g.add(ocean);
  shore(g, -520, R, { scale: 1 });
  // a couple of other boats far off, gulls are left out (no clutter in the sky)
  for (let i = 0; i < 3; i++) { const b = makeLobsterBoat({ ol: 0.6 }); b.position.set(-160 + i * 140, 0.1, -220 - i * 60); b.rotation.y = 0.6 + i; b.scale.setScalar(1.4); g.add(b); }
  g.userData = { ocean };
  return g;
}

// ===================== THE HARBOUR (pier, shingled houses, buoys on a shack, the family porch) =====================
export const HB = { PIER_Y: 1.6, PIER_Z: 0, LAND_Z: -9, PORCH: V(-6, 1.2, -16.2), BOAT: V(11, 0, 3.2) };
export function makeHarbour() {
  const g = new THREE.Group(), R = rng(157);
  const ocean = makeOcean(2400, 160); g.add(ocean);
  // the land behind the pier: a sea wall and a strip of town
  put(g, tmesh(G.box(400, 2.6, 120), '#b8a888', { outline: 0.4 }), 0, -0.1, HB.LAND_Z - 60);
  put(g, tmesh(G.box(400, 0.4, 120), '#8a9a6a', { outline: 0 }), 0, 1.3, HB.LAND_Z - 62);
  put(g, tmesh(G.box(400, 0.06, 4), '#6a6a66', { outline: 0 }), 0, 1.52, HB.LAND_Z - 3); // the road
  // the pier: plank deck on pilings, a railing, a shack with lobster buoys, stacked traps, a bench
  const pier = new THREE.Group(); g.add(pier);
  put(pier, tmesh(G.box(34, 0.18, 3.2), '#a8865a', { outline: 0.6 }), 8, HB.PIER_Y, 0);
  const pl = []; for (let x = -8; x <= 24; x += 0.5) pl.push(M4(x, HB.PIER_Y + 0.095, 0, 0.02, 0.01, 3.2));
  pier.add(tinst(G.box(1, 1, 1), '#7a5a3a', pl, null, { outline: 0 }));
  const pil = []; for (let x = -8; x <= 24; x += 2.5) for (const z of [-1.5, 1.5]) pil.push(M4(x, HB.PIER_Y / 2 - 1, z, 0.16, HB.PIER_Y + 2, 0.16));
  pier.add(tinst(G.cyl(1, 1, 1, 8), '#6a4a34', pil, null, { outline: 0.5 }));
  for (let x = -8; x <= 24; x += 2.5) put(pier, tmesh(G.cyl(0.08, 0.08, 1.0, 8), '#6a4a34', { outline: 0.4 }), x, HB.PIER_Y + 0.5, -1.5);
  strut(pier, V(-8, HB.PIER_Y + 0.95, -1.5), V(24, HB.PIER_Y + 0.95, -1.5), 0.04, '#8a6a44', 0.3);
  const shack = new THREE.Group(); shack.position.set(-3, HB.PIER_Y, -0.2); g.add(shack);
  put(shack, tmesh(gableGeo(3, 2.4, 1.0, 2.6), '#8a8478', { outline: 0.9 }), 0, 0, 0);
  put(shack, tmesh(gableGeo(3.3, 0.01, 1.12, 2.9), '#3a3e46', { outline: 0.5 }), 0, 2.38, 0);
  put(shack, tmesh(G.box(0.8, 1.6, 0.05), '#3a5a6a', { outline: 0.3 }), 0.6, 0.8, 1.32);
  const bu = [], bc = []; for (let i = 0; i < 14; i++) { bu.push(M4(-1.1 + (i % 7) * 0.32, 0.9 + Math.floor(i / 7) * 0.55, 1.35, 0.1, 0.2, 0.1)); bc.push(col(['#e8762c', '#f2f0ea', '#3a8a9a', '#e8c84a', '#c83a3a'][i % 5])); }
  shack.add(tinst(G.capsule(1, 1), '#e8762c', bu, bc, { outline: 0.4 }));
  const tr = []; for (let i = 0; i < 9; i++) tr.push(M4(2.2 + (i % 3) * 1.05, HB.PIER_Y + 0.21 + Math.floor(i / 3) * 0.42, -1.0, 1.0, 0.4, 0.55, (i % 2) * 0.06));
  g.add(tinst(rbox(1, 1, 1, 0.08), '#e8c84a', tr, null, { outline: 0.5 }));
  // the town: shingled houses (grey cedar shingles, white trim), a church steeple-free skyline, trees
  const houses = [];
  for (let i = 0; i < 16; i++) { const x = -40 + i * 6 + R() * 1.5, z = HB.LAND_Z - 10 - R() * 14; if (Math.abs(x - HB.PORCH.x) < 5 && z > -22) continue; const h = new THREE.Group(); h.position.set(x, 1.5, z); h.rotation.y = (R() - 0.5) * 0.3; g.add(h);
    const w = 4 + R() * 2, hh = 3 + R() * 2.5; put(h, tmesh(gableGeo(w, hh, 1.8, 5), ['#8a8478', '#a09888', '#f2eee4', '#7a7468'][i % 4], { outline: 1 }), 0, 0, 0); put(h, tmesh(gableGeo(w + 0.4, 0.01, 2.0, 5.4), '#3a3e46', { outline: 0.6 }), 0, hh - 0.02, 0);
    for (let k = 0; k < 2; k++) put(h, tmesh(G.box(0.7, 0.9, 0.05), '#22303a', { outline: 0.3 }), -w / 4 + k * w / 2, hh * 0.55, 2.52); houses.push(h); }
  const trees = []; for (let i = 0; i < 40; i++) trees.push(M4(-60 + R() * 120, 3 + R() * 2, HB.LAND_Z - 22 - R() * 30, 2 + R() * 2, 3 + R() * 2, 2 + R() * 2));
  g.add(tinst(G.sphere(1, 12, 9), '#5a7a4a', trees, null, { outline: 0.8 }));
  // the family house with its porch (in front of the town row, near the pier)
  const fam = new THREE.Group(); fam.position.copy(HB.PORCH).add(V(0, 0, -2.6)); g.add(fam);
  put(fam, tmesh(gableGeo(6, 3.4, 2.0, 5), '#8a8478', { outline: 1 }), 0, 0.3, 0); put(fam, tmesh(gableGeo(6.4, 0.01, 2.2, 5.4), '#3a3e46', { outline: 0.6 }), 0, 3.68, 0);
  put(fam, tmesh(G.box(6.6, 0.15, 2.2), '#c8b898', { outline: 0.5 }), 0, 0.3, 3.5); // porch deck
  for (const x of [-3.1, 3.1]) put(fam, tmesh(G.cyl(0.08, 0.08, 2.6, 8), '#f2eee4', { outline: 0.4 }), x, 1.6, 4.5);
  put(fam, tmesh(G.box(6.8, 0.12, 2.6), '#3a3e46', { outline: 0.4 }), 0, 2.95, 3.4);
  put(fam, tmesh(G.box(1.0, 2.0, 0.05), '#3a5a6a', { outline: 0.3 }), 0.6, 1.35, 2.52); for (const x of [-1.8, 2.2]) put(fam, tmesh(G.box(0.9, 1.0, 0.05), '#f2e2a8', { outline: 0.3 }), x, 1.7, 2.52);
  const hyd = []; for (let i = 0; i < 10; i++) hyd.push(M4(-3 + i * 0.66, 0.6, 4.9, 0.35, 0.35, 0.35)); fam.add(tinst(G.sphere(1, 10, 8), '#7a9ad0', hyd, null, { outline: 0.4 }));
  // far shore with the lighthouse, across the bay
  shore(g, -700, R, { scale: 1.2 });
  // moored boats along the pier (the hero boat is placed by the episode)
  for (let i = 0; i < 2; i++) { const b = makeLobsterBoat({ ol: 0.8 }); b.position.set(-30 - i * 16, 0.1, 18 + i * 8); b.rotation.y = 1.2 + i * 0.5; g.add(b); }
  g.userData = { ocean, fam };
  return g;
}

// ===================== THE JUNGLE (Costa Rica, 2001: a small plane resting in the trees; nobody hurt on screen) =====================
export const JG = { PLANE: V(0, 0, 0), h: (x, z) => 0.4 * Math.sin(x * 0.2) * Math.cos(z * 0.17) + Math.max(0, Math.hypot(x, z) - 25) * 0.1 };
export function makeJungle() {
  const g = new THREE.Group(), R = rng(161);
  const geo = new THREE.PlaneGeometry(200, 200, 90, 90); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, JG.h(p.getX(i), p.getZ(i)));
  geo.computeVertexNormals(); put(g, tmesh(geo, '#4a6a34', { outline: 0 }), 0, 0, 0);
  // big broadleaf trees (buttress trunks, layered canopies), palms, ferns, vines
  const tr = [], cn = [], cc = [];
  for (let i = 0; i < 70; i++) { const a = R() * 6.28, r = 7 + R() * 40; const x = Math.cos(a) * r, z = Math.sin(a) * r - 2; const h = 9 + R() * 9; tr.push(M4(x, JG.h(x, z) + h / 2, z, 0.35 + R() * 0.3, h, 0.35 + R() * 0.3));
    for (let k = 0; k < 4; k++) { cn.push(M4(x + (R() - 0.5) * 4, JG.h(x, z) + h - 1 + R() * 2.5, z + (R() - 0.5) * 4, 2.5 + R() * 2, 1.4 + R(), 2.5 + R() * 2)); cc.push(col(['#2e5a2a', '#3a6a2e', '#4a7a34', '#25502a'][k])); } }
  g.add(tinst(G.cyl(1, 1.3, 1, 8), '#6a5a44', tr, null, { outline: 0.8 }));
  g.add(tinst(G.sphere(1, 12, 9), '#3a6a2e', cn, cc, { outline: 0.9 }));
  const palm = []; for (let i = 0; i < 40; i++) { const x = (R() - 0.5) * 40, z = (R() - 0.5) * 40; if (Math.hypot(x, z) < 4) continue; for (let k = 0; k < 6; k++) palm.push(M4(x, JG.h(x, z) + 0.5, z, 0.25, 1.6 + R(), 0.05, k * 1.05 + R(), 0.9, 0)); }
  g.add(tinst(G.sphere(1, 8, 6), '#4a8a3a', palm, null, { outline: 0.4 }));
  const fern = []; for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 50, z = (R() - 0.5) * 50; if (Math.hypot(x, z - 0.5) < 3) continue; fern.push(M4(x, JG.h(x, z) + 0.25, z, 0.6 + R() * 0.6, 0.35, 0.6 + R() * 0.6, R() * 6)); }
  g.add(tinst(G.sphere(1, 9, 6), '#5a9a3a', fern, null, { outline: 0.5 }));
  const vines = []; for (let i = 0; i < 40; i++) { const x = (R() - 0.5) * 30, z = (R() - 0.5) * 30 - 4; const h = 4 + R() * 6; vines.push(M4(x, 6 + R() * 6 - h / 2, z, 0.03, h, 0.03)); }
  g.add(tinst(G.cyl(1, 1, 1, 5), '#3a5a2a', vines, null, { outline: 0.2 }));
  // the small plane: white single-engine high-wing, resting nose-down in the bushes, the door open (no registration)
  const pl = new THREE.Group(); pl.position.set(JG.PLANE.x, JG.h(0, 0) + 0.9, JG.PLANE.z); pl.rotation.set(0.12, 0.6, -0.1); g.add(pl);
  put(pl, tmesh(G.capsule(0.65, 4.2), '#f2f0ea', { outline: 1 }), 0, 0, 0, Math.PI / 2, 0, 0, 1, 1, 0.9);
  put(pl, tmesh(G.box(0.06, 0.3, 4.6), '#2f5a7a', { outline: 0 }), 0.6, -0.05, 0); put(pl, tmesh(G.box(0.06, 0.3, 4.6), '#2f5a7a', { outline: 0 }), -0.6, -0.05, 0);
  put(pl, tmesh(G.box(9.5, 0.12, 1.3), '#f2f0ea', { outline: 0.9 }), 0, 0.75, 0.4, 0, 0, 0.06);
  for (const sd of [-1, 1]) strut(pl, V(sd * 0.55, -0.2, 0.4), V(sd * 2.6, 0.7, 0.4), 0.04, '#d8d4ca', 0.3);
  put(pl, tmesh(G.box(3.0, 0.08, 0.8), '#f2f0ea', { outline: 0.6 }), 0, 0.3, -2.9); put(pl, tmesh(G.box(0.08, 1.1, 0.9), '#f2f0ea', { outline: 0.6 }), 0, 0.85, -2.9);
  put(pl, tmesh(G.box(1.1, 0.5, 0.05), '#22303a', { outline: 0.3 }), 0, 0.45, 1.6, -0.6, 0, 0);
  const door = put(pl, tmesh(G.box(0.05, 0.9, 0.8), '#f2f0ea', { outline: 0.4 }), 0.95, 0.1, 0.6, 0, -1.2, 0);
  put(pl, tmesh(G.box(0.05, 0.75, 0.7), '#1a2228', { outline: 0 }), 0.66, 0.15, 0.5); // the open doorway
  const prop = new THREE.Group(); prop.position.set(0, -0.05, 2.75); pl.add(prop); put(prop, tmesh(G.box(1.6, 0.12, 0.05), '#2a2a2e', { outline: 0.3 }), 0, 0, 0, 0, 0, 0.5);
  put(pl, tmesh(G.cone ? G.cone(0.25, 0.3) : new THREE.ConeGeometry(0.25, 0.3, 12), '#2a2a2e', { outline: 0.3 }), 0, -0.05, 2.7, Math.PI / 2, 0, 0);
  const leaves = []; for (let i = 0; i < 30; i++) leaves.push(M4((R() - 0.5) * 5, 0.3 + R() * 0.6, (R() - 0.5) * 5, 0.6 + R() * 0.5, 0.4, 0.6 + R() * 0.5)); // bushes round the hull
  g.add(tinst(G.sphere(1, 9, 6), '#3a7a34', leaves, null, { outline: 0.5 }));
  g.userData = { plane: pl, door, DOOR: V(1.3, 0, 0.9) };
  return g;
}
