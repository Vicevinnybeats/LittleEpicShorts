// 3D toon sets for Day 10 (Apollo 13, 11-17 Apr 1970: oxygen tank 2 explodes 200,000 miles out, the crew lives in the
// lunar module "lifeboat", the square-filter fix built from a plastic bag, cardboard and duct tape, the loop around the
// Moon, re-entry, splashdown in the Pacific). Owner rules: dense sets, no faces in the sky, no logos, no flags, no
// insignia, no mission patches, no names on screens: plain white/grey spacecraft (generic command + service module, a
// spidery gold-foil lander), generic consoles, a plain grey recovery ship without a hull number.
// Reusable later: full-sphere starfield, lit planets (Earth, Moon), command/service module + docked lander (blown panel,
// venting gas, debris), capsule with re-entry plasma, three striped parachutes, capsule cabin with couches, lander
// cabin (triangular windows, frost, the square-in-round filter fix), 1970 mission control room, engineers' workroom,
// generic moon rocket + launch tower, recovery ship deck with a helicopter.
import * as THREE from 'three';
import { rng, canvas } from './draw.js';
import { part, SCENE_U } from './layer.js';
import { tmesh, tinst, G, rbox } from './toon.js';
import { put } from './sets_ep3.js';
import { makeExtra } from './sets_ep2.js';
import { cloud3d } from './sets3d.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const glow = (col, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1 || add, opacity: op, depthWrite: !(op < 1 || add), blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
const M4 = (x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const col = (h) => new THREE.Color(h);
const SILVER = '#dcdad4', HULL = '#d2d2cc', DARKM = '#3a3c42', GOLD = '#c9a03a', GOLD2 = '#9a7426';

// ===================== STARS (full sphere; follow the camera) =====================
export function makeStarfield(n = 3200, r = 9000, seed = 13) {
  const R = rng(seed), g = new THREE.Group();
  for (const [cnt, size, b0] of [[n, 2.0, 0.45], [Math.floor(n / 8), 3.4, 0.8]]) {
    const pos = [], cc = [];
    for (let i = 0; i < cnt; i++) {
      const u = R() * 2 - 1, a = R() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      pos.push(Math.cos(a) * s * r, u * r, Math.sin(a) * s * r);
      const b = b0 + R() * (1 - b0); cc.push(b, b * (0.9 + R() * 0.1), b * (0.85 + R() * 0.15));
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, depthWrite: false, fog: false }));
    p.renderOrder = -9; g.add(p);
  }
  return g;
}

// ===================== PLANETS: painted equirect texture, lit by the sun direction (uniform), soft terminator =====================
function planetMat(tex, sun, atmo = 0) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, uSun: { value: sun }, uAtmo: { value: atmo }, uFlash: SCENE_U.uFlash },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.0); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 uSun; uniform float uAtmo, uFlash; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vec3 c = texture2D(map, vUv).rgb; float d = dot(normalize(vN), normalize(uSun));
        float lit = smoothstep(-0.08, 0.18, d) * 0.92 + 0.05; float band = step(0.55, d) * 0.06;
        vec3 col = c * (lit + band);
        float rim = pow(1.0 - max(dot(normalize(vN), vV), 0.0), 2.5);
        col += vec3(0.35, 0.6, 1.0) * rim * uAtmo * smoothstep(-0.2, 0.3, d);
        col = mix(col, vec3(1.0), uFlash * 0.5);
        gl_FragColor = vec4(col, 1.0); }`,
  });
}
function equirect(w, h, draw) { const [c, g] = canvas(w, h); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t; }
function blob(g, R, x, y, rad, n = 14) { g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, k = rad * (0.7 + R() * 0.5); const px = x + Math.cos(a) * k * 1.4, py = y + Math.sin(a) * k; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fill(); }
export function makeEarth(R = 640, sun = V(-0.6, 0.25, 0.75).normalize()) {
  const rr = rng(21);
  const tex = equirect(1024, 512, (g, w, h) => {
    g.fillStyle = '#1f4f8e'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2a64a6'; for (let i = 0; i < 30; i++) blob(g, rr, rr() * w, rr() * h, 20 + rr() * 50);
    // generic continents: clusters of blobs (green / tan), ice caps
    for (let k = 0; k < 6; k++) { const cx = rr() * w, cy = h * (0.25 + rr() * 0.5); for (let i = 0; i < 9; i++) { g.fillStyle = rr() < 0.6 ? '#4f8a4a' : '#b8a070'; blob(g, rr, cx + (rr() - 0.5) * 140, cy + (rr() - 0.5) * 90, 14 + rr() * 34); } }
    g.fillStyle = '#eef3f6'; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 30, w, 30);
    // cloud bands: soft white strokes
    g.strokeStyle = 'rgba(245,248,250,0.85)'; g.lineCap = 'round';
    for (let i = 0; i < 70; i++) { g.lineWidth = 4 + rr() * 9; const x = rr() * w, y = rr() * h; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 30, y - 10 * rr(), x + 70, y + 12 * rr(), x + 60 + rr() * 90, y + (rr() - 0.5) * 20); g.stroke(); }
  });
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), planetMat(tex, sun, 1.0)); g.add(m);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.035, 64, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    uniforms: { uSun: { value: sun } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.0); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uSun; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), vV)), 1.6); float l = smoothstep(-0.3, 0.4, dot(-normalize(vN), uSun)); gl_FragColor = vec4(vec3(0.35,0.6,1.0) * f * (0.25 + l * 0.9), 1.0); }` }));
  g.add(halo);
  g.userData = { sun, mesh: m };
  return g;
}
export function makeMoon(R = 300, sun = V(-0.6, 0.25, 0.75).normalize()) {
  const rr = rng(77);
  const tex = equirect(1024, 512, (g, w, h) => {
    g.fillStyle = '#a8a6a0'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8a8882'; for (let i = 0; i < 16; i++) blob(g, rr, rr() * w, h * (0.2 + rr() * 0.6), 30 + rr() * 60); // maria
    for (let i = 0; i < 260; i++) { const x = rr() * w, y = rr() * h, r = 2 + Math.pow(rr(), 3) * 22; g.fillStyle = '#7e7c77'; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); g.strokeStyle = '#c8c6c0'; g.lineWidth = Math.max(1, r * 0.2); g.beginPath(); g.arc(x + r * 0.15, y - r * 0.15, r, 3.6, 5.6); g.stroke(); }
  });
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), planetMat(tex, sun, 0)); g.add(m);
  g.userData = { sun, mesh: m };
  return g;
}

// ===================== COMMAND + SERVICE MODULE with the docked LANDER (metres) =====================
// Stack axis along z: CM apex at z 0 (pointing -z, into the lander's tunnel), CM base z 3.2, service module z 3.2..10.6,
// engine bell to z 13. Lander: top of its tunnel at z -0.3, its feet toward -z. Bay 4 (the oxygen tank bay) faces +x.
// userData: blow(k) (panel 0 on .. 1 gone, flying off), vent(tv, k) (oxygen spray), flash (glow sphere), lmGlow, cmWin,
// bayC (local point of the bay centre), panel, debris, LMC (local point: lander cabin windows)
export function makeStack({ ol = 1.0 } = {}) {
  const g = new THREE.Group(), o = { outline: ol, fog: 0, spec: 0.4 };
  // command module: cone + heat-shield lip + windows + docking probe
  put(g, tmesh(G.cyl(0.4, 1.95, 3.2, 40), SILVER, o), 0, 0, 1.6, -Math.PI / 2);
  put(g, tmesh(G.cyl(1.98, 1.98, 0.14, 40), '#8a8680', o), 0, 0, 3.22, Math.PI / 2);
  put(g, tmesh(G.cyl(0.32, 0.4, 0.3, 20), '#b8b6b0', o), 0, 0, -0.1, -Math.PI / 2);
  const cmWin = [];
  for (const a of [-0.9, 0.9, 2.4]) { const w = tmesh(rbox(0.32, 0.26, 0.06, 0.04), '#14161c', { outline: 0.5, fog: 0 }); const r = 1.2; w.position.set(Math.cos(a) * r, Math.sin(a) * r, 1.4); w.lookAt(V(Math.cos(a) * 5, Math.sin(a) * 5, 0.6)); g.add(w); cmWin.push(w); }
  // service module shell (bay sector 60-120 deg open: the panel is a separate piece)
  const SM = new THREE.Group(); SM.position.z = 3.3; SM.rotation.x = Math.PI / 2; g.add(SM); // local +y = world +z
  const shell = new THREE.CylinderGeometry(1.95, 1.95, 7.3, 48, 1, true, (120 * Math.PI) / 180, (300 * Math.PI) / 180); shell.translate(0, 3.65, 0);
  put(SM, tmesh(shell, HULL, { ...o, side: THREE.DoubleSide }), 0, 0, 0);
  put(SM, tmesh(G.cyl(1.95, 1.95, 0.08, 48), '#9a9a96', o), 0, 7.32, 0);
  // panel seams, radiator panels, RCS quads, engine bell, antenna boom with four dishes
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; if (Math.abs(a - Math.PI / 2) < 0.6) continue; put(SM, tmesh(G.box(0.04, 7.3, 0.04), '#8a8a86', { outline: 0, fog: 0 }), Math.sin(a) * 1.96, 3.65, Math.cos(a) * 1.96); }
  for (const a of [2.6, 3.5, 4.4, 5.3]) put(SM, tmesh(G.box(0.9, 2.2, 0.05), '#f0f0ec', { outline: 0.4, fog: 0 }), Math.sin(a) * 1.97, 4.8, Math.cos(a) * 1.97, 0, a, 0);
  for (const a of [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]) {
    const q = new THREE.Group(); q.position.set(Math.sin(a) * 2.0, 1.3, Math.cos(a) * 2.0); q.rotation.y = a; SM.add(q);
    put(q, tmesh(rbox(0.5, 0.5, 0.22, 0.04), '#c8c8c2', { outline: 0.5, fog: 0 }), 0, 0, 0.1);
    for (const [x, y] of [[0, 0.36], [0, -0.36], [0.36, 0], [-0.36, 0]]) put(q, tmesh(G.cyl(0.05, 0.09, 0.22, 10), DARKM, { outline: 0.4, fog: 0 }), x, y, 0.12, 0, 0, Math.atan2(y, x) - Math.PI / 2);
  }
  put(SM, tmesh(new THREE.CylinderGeometry(0.5, 1.05, 2.5, 32, 1, true), '#4a4a52', { ...o, side: THREE.DoubleSide }), 0, 8.6, 0);
  put(SM, tmesh(G.cyl(0.52, 0.52, 0.3, 24), '#2a2a30', o), 0, 7.45, 0);
  const boom = new THREE.Group(); boom.position.set(-1.6, 7.0, -0.8); SM.add(boom);
  put(boom, tmesh(G.cyl(0.06, 0.06, 2.2, 8), '#b8b8b2', { outline: 0.4, fog: 0 }), -0.8, 0.6, -0.4, 0, 0, 1.0);
  for (const [x, y] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) put(boom, tmesh(new THREE.SphereGeometry(0.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#e8e8e2', { outline: 0.5, fog: 0, side: THREE.DoubleSide }), -1.8 + x, 1.3 + y, -0.9, -Math.PI / 2, 0, 0, 1, 0.4, 1);
  // the bay: dark back wall, shelves, tanks (one of them scorched), pipes
  const bay = new THREE.Group(); SM.add(bay);
  put(bay, tmesh(G.box(0.08, 7.1, 1.9), '#2a2c32', { outline: 0.3, fog: 0 }), 0.75, 3.65, 0, 0, Math.PI / 2 - Math.PI / 2, 0);
  for (const y of [1.6, 3.9, 6.0]) put(bay, tmesh(G.box(1.2, 0.06, 1.9), '#55575e', { outline: 0.3, fog: 0 }), 1.3, y, 0);
  put(bay, tmesh(G.sphere(0.42, 20, 14), '#c8c4b8', { outline: 0.5, fog: 0 }), 1.35, 2.3, 0.45);
  put(bay, tmesh(G.sphere(0.42, 20, 14), '#3a3430', { outline: 0.5, fog: 0 }), 1.35, 2.3, -0.45);
  for (const z of [-0.5, 0.5]) put(bay, tmesh(G.cyl(0.32, 0.32, 1.4, 16), '#a8a49a', { outline: 0.5, fog: 0 }), 1.3, 4.8, z);
  for (const z of [-0.6, 0, 0.6]) put(bay, tmesh(G.cyl(0.25, 0.25, 0.9, 14), '#7a7870', { outline: 0.4, fog: 0 }), 1.3, 6.6, z);
  for (let i = 0; i < 5; i++) put(bay, tmesh(G.cyl(0.03, 0.03, 6.5, 6), '#c89a5a', { outline: 0, fog: 0 }), 0.95, 3.65, -0.8 + i * 0.4);
  // the panel (separate, the same sector) + a pivot so it can tumble away
  const panelP = new THREE.Group(); SM.add(panelP);
  const pg = new THREE.CylinderGeometry(1.96, 1.96, 7.3, 12, 1, true, (60 * Math.PI) / 180, (60 * Math.PI) / 180); pg.translate(-1.96 * Math.sin(Math.PI / 2), 0, 0);
  const panel = new THREE.Group(); panelP.add(panel); panelP.position.set(1.96, 3.65, 0);
  put(panel, tmesh(pg, HULL, { ...o, side: THREE.DoubleSide }), 0, 0, 0);
  put(panel, tmesh(G.box(0.04, 7.3, 0.04), '#8a8a86', { outline: 0, fog: 0 }), 0.02, 0, 0);
  const debris = []; const R = rng(9); for (let i = 0; i < 14; i++) { const d = tmesh(G.box(0.1 + R() * 0.3, 0.05, 0.1 + R() * 0.4), R() < 0.5 ? HULL : '#c89a5a', { outline: 0.4, fog: 0 }); d.userData.v = V(0.6 + R(), (R() - 0.5) * 1.2, (R() - 0.5) * 1.2).normalize(); d.userData.s = 3 + R() * 9; d.userData.w = V(R() * 6, R() * 6, R() * 6); g.add(d); debris.push(d); }
  const bayC = V(2.1, 0, 6.9); // world-ish local point (stack frame) at the bay mouth
  const flash = new THREE.Mesh(G.sphere(1, 24, 16), glow('#fff6e0', 0.9, true)); flash.position.copy(bayC); flash.visible = false; g.add(flash);
  // oxygen vent: white puffs from the bay mouth
  const vents = []; for (let i = 0; i < 48; i++) { const m = tmesh(G.sphere(1, 12, 8), i % 3 ? '#eef2f6' : '#d6e2ee', { outline: 0.25, fog: 0 }); const r1 = R(), r2 = R(), r3 = R(); m.userData = { ph: i / 48, d: V(1, (r1 - 0.5) * 0.9, (r2 - 0.5) * 1.6).normalize(), z: (r3 - 0.5) * 5 }; g.add(m); vents.push(m); }

  // ---- the lander (its local +y points at the CM: rotated so local y -> stack +z) ----
  const LM = new THREE.Group(); LM.rotation.x = Math.PI / 2; LM.position.z = -5.45; g.add(LM);
  // descent stage: octagonal gold-foil box, crinkles, black bands, four legs with pads
  put(LM, tmesh(G.cyl(2.1, 2.1, 1.7, 8), GOLD, { outline: ol, fog: 0, spec: 0.6 }), 0, 1.35, 0, 0, Math.PI / 8, 0);
  const cr = []; const r2 = rng(4); for (let i = 0; i < 60; i++) { const a = r2() * Math.PI * 2; cr.push(M4(Math.cos(a) * 1.98, 0.6 + r2() * 1.5, Math.sin(a) * 1.98, 0.3 + r2() * 0.4, 0.08 + r2() * 0.2, 0.05, -a + Math.PI / 2)); }
  LM.add(tinst(G.box(1, 1, 1), GOLD2, cr, null, { outline: 0, fog: 0 }));
  put(LM, tmesh(G.cyl(2.12, 2.12, 0.12, 8), '#2a2a2e', { outline: 0.4, fog: 0 }), 0, 2.2, 0, 0, Math.PI / 8, 0);
  put(LM, tmesh(G.cyl(0.5, 0.75, 0.6, 20), '#3a3a40', { outline: 0.5, fog: 0 }), 0, 0.3, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, cx = Math.cos(a), cz = Math.sin(a);
    const leg = new THREE.Group(); leg.position.set(cx * 1.9, 1.6, cz * 1.9); leg.rotation.y = -a; LM.add(leg);
    put(leg, tmesh(G.cyl(0.08, 0.08, 2.6, 8), GOLD, { outline: 0.5, fog: 0 }), 0.7, -1.05, 0, 0, 0, 0.55);
    put(leg, tmesh(G.cyl(0.04, 0.04, 2.0, 6), '#d8d8d0', { outline: 0.3, fog: 0 }), 0.3, -0.8, 0.35, 0.3, 0, 0.8);
    put(leg, tmesh(G.cyl(0.42, 0.3, 0.12, 16), '#c8c0a0', { outline: 0.5, fog: 0 }), 1.45, -2.2, 0);
  }
  // ascent stage: angular cabin (light grey facets + black panels), two triangular windows, hatch, tunnel, antennas
  const AS = new THREE.Group(); AS.position.y = 2.28; LM.add(AS);
  put(AS, tmesh(G.box(2.6, 1.9, 2.0), '#c4c4be', { outline: ol, fog: 0, spec: 0.4 }), 0, 1.0, 0.1);
  put(AS, tmesh(G.box(2.2, 1.2, 0.8), '#3a3a40', { outline: 0.7, fog: 0 }), 0, 0.75, -1.2);
  put(AS, tmesh(G.cyl(1.0, 1.0, 2.4, 6), '#d6d6d0', { outline: 0.8, fog: 0, spec: 0.4 }), 0, 1.3, 0.9, 0, 0, Math.PI / 2);
  put(AS, tmesh(G.box(1.4, 0.4, 0.6), '#2a2a2e', { outline: 0.5, fog: 0 }), 1.6, 0.6, -0.2);
  put(AS, tmesh(G.box(0.5, 1.0, 0.8), '#3a3a40', { outline: 0.5, fog: 0 }), -1.55, 1.1, 0.3);
  const triGeo = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.35, -0.25), new THREE.Vector2(0.35, -0.25), new THREE.Vector2(0.35, 0.3)]));
  const lmWin = []; for (const s of [-1, 1]) { const w = new THREE.Mesh(triGeo, Object.assign(glow('#14161c'), { side: THREE.DoubleSide })); w.position.set(s * 0.6, 1.45, 1.11 + 0.02); w.scale.set(-s, 1, 1); AS.add(w); lmWin.push(w); }
  put(AS, tmesh(G.box(1.8, 0.08, 0.1), '#2a2a2e', { outline: 0.4, fog: 0 }), 0, 1.15, 1.12);
  put(AS, tmesh(G.box(0.7, 0.7, 0.08), '#8a8a84', { outline: 0.5, fog: 0 }), 0, 0.55, 1.12);
  put(AS, tmesh(G.cyl(0.45, 0.45, 0.9, 20), '#b8b8b2', { outline: 0.6, fog: 0 }), 0, 2.4, 0.2);
  put(AS, tmesh(new THREE.SphereGeometry(0.45, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#e8e8e2', { outline: 0.4, fog: 0, side: THREE.DoubleSide }), -1.2, 2.2, -0.6, 0.6, 0, 0.3, 1, 0.35, 1);
  put(AS, tmesh(G.cyl(0.03, 0.03, 0.9, 6), '#d8d8d0', { outline: 0.3, fog: 0 }), -1.0, 2.0, -0.5, 0, 0, 0.4);
  for (const x of [-1.2, 1.2]) put(AS, tmesh(rbox(0.3, 0.3, 0.3, 0.03), '#c8c8c2', { outline: 0.4, fog: 0 }), x, 1.95, 1.0);
  const lmGlow = lmWin.map((w) => { const m = new THREE.Mesh(triGeo, Object.assign(glow('#f0c070'), { side: THREE.DoubleSide })); m.position.copy(w.position).add(V(0, 0, 0.005)); m.scale.copy(w.scale).multiplyScalar(0.8); m.visible = false; AS.add(m); return m; });
  // cabin window point on the lander (local -> stack frame), the hatch for the tunnel
  const LMC = V(0, -1.11 - 0.05, -5.8 + 2.28 + 1.45); // approx, recomputed by caller via localToWorld

  const blow = (k) => {
    panelP.visible = true; bay.visible = true;
    if (k <= 0) { panelP.position.set(1.96, 3.65, 0); panelP.rotation.set(0, 0, 0); debris.forEach((d) => { d.visible = false; }); return; }
    const s = Math.min(1, k);
    panelP.position.set(1.96 + s * 22, 3.65 + s * 4, s * 3); panelP.rotation.set(s * 2.4, s * 1.1, -s * 3.2);
    panelP.visible = k < 1.5;
    debris.forEach((d) => { d.visible = true; d.position.copy(bayC).addScaledVector(d.userData.v, d.userData.s * s); d.rotation.set(d.userData.w.x * s, d.userData.w.y * s, d.userData.w.z * s); });
  };
  const vent = (tv, k) => {
    vents.forEach((m) => {
      m.visible = k > 0.01; if (!m.visible) return;
      const ph = (tv * 0.35 + m.userData.ph) % 1, d = m.userData.d;
      m.position.set(bayC.x + d.x * ph * 18 * k, bayC.y + d.y * ph * 9 * k, bayC.z + m.userData.z * (0.3 + ph) + d.z * ph * 6);
      m.scale.setScalar((0.15 + ph * 1.0) * k * (1 - ph * 0.5));
    });
  };
  blow(0); vent(0, 0);
  g.userData = { blow, vent, flash, lmGlow, lmWin, cmWin, bayC, panel: panelP, debris, LM, AS, SM, LMC };
  return g;
}

// ===================== CAPSULE alone (re-entry + ocean): apex +y, heat shield at y 0 =====================
// userData: plasma(k, tv) (glow + streaks streaming toward +y), collar (flotation ring), chuteTop (local point for risers)
export function makeCapsule({ ol = 1.0 } = {}) {
  const g = new THREE.Group(), o = { outline: ol, fog: 0.3, spec: 0.35 };
  put(g, tmesh(G.cyl(0.4, 1.95, 3.2, 40), SILVER, o), 0, 1.7, 0);
  put(g, tmesh(new THREE.SphereGeometry(1.98, 40, 12, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.28), '#5a4030', o), 0, 0.95, 0, 0, 0, 0, 1, 0.55, 1);
  put(g, tmesh(G.cyl(1.98, 1.98, 0.2, 40), '#6a4a36', o), 0, 0.12, 0);
  put(g, tmesh(G.cyl(0.42, 0.42, 0.3, 20), '#b8b6b0', o), 0, 3.4, 0);
  for (const a of [0.4, 2.2, 4.0]) { const w = tmesh(rbox(0.3, 0.26, 0.06, 0.04), '#14161c', { outline: 0.5, fog: 0.3 }); w.position.set(Math.cos(a) * 1.25, 1.9, Math.sin(a) * 1.25); w.lookAt(V(Math.cos(a) * 5, 2.6, Math.sin(a) * 5)); g.add(w); }
  put(g, tmesh(rbox(0.7, 0.7, 0.08, 0.05), '#c8c6c0', { outline: 0.6, fog: 0.3 }), 0, 1.6, -1.2, 0.5, Math.PI, 0);
  // plasma: a bright cap under the shield + a long glowing wake
  const plasma = new THREE.Group(); g.add(plasma);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glow('#ffd890', 0.85, true)); cap.scale.set(1, 0.5, 1); plasma.add(cap);
  const cap2 = new THREE.Mesh(new THREE.SphereGeometry(3.4, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glow('#ff7a30', 0.5, true)); cap2.scale.set(1, 0.6, 1); plasma.add(cap2);
  const wake = new THREE.Mesh(new THREE.ConeGeometry(3.6, 26, 24, 1, true), glow('#ff6a20', 0.35, true)); wake.position.y = 13; plasma.add(wake);
  const streaks = []; const R = rng(5); for (let i = 0; i < 22; i++) { const s = new THREE.Mesh(G.cyl(0.06, 0.02, 6 + R() * 10, 5), glow(i % 2 ? '#ffd080' : '#ff8040', 0.8, true)); s.userData = { a: R() * 6.28, r: 1.4 + R() * 1.6, ph: R() }; plasma.add(s); streaks.push(s); }
  const plasmaAt = (k, tv) => { plasma.visible = k > 0.01; if (!plasma.visible) return; cap.scale.set(k, 0.5 * k, k); cap2.scale.set(k, 0.6 * k, k); wake.scale.set(k, 1, k); streaks.forEach((s) => { const ph = (tv * 2.5 + s.userData.ph) % 1; s.position.set(Math.cos(s.userData.a) * s.userData.r, 2 + ph * 16, Math.sin(s.userData.a) * s.userData.r); s.scale.setScalar(k); }); };
  plasmaAt(0, 0);
  // flotation collar (orange) shown in the ocean
  const collar = put(g, tmesh(G.torus(2.05, 0.28), '#e86a2a', { outline: 0.7, fog: 0.3 }), 0, 0.55, 0, Math.PI / 2); collar.visible = false;
  g.userData = { plasmaAt, collar, chuteTop: V(0, 3.6, 0) };
  return g;
}

// ===================== three main parachutes (orange / white gores) with risers to one point =====================
// group origin = riser confluence point (put it above the capsule apex). userData.open(k) 0 bundle .. 1 full
export function makeChutes({ ol = 0.8 } = {}) {
  const g = new THREE.Group(), cans = [];
  for (let c = 0; c < 3; c++) {
    const a = (c / 3) * Math.PI * 2 + 0.3, cp = new THREE.Group(); g.add(cp);
    cp.userData.dir = V(Math.cos(a) * 0.42, 1, Math.sin(a) * 0.42).normalize();
    const can = new THREE.Group(); cp.add(can);
    for (let i = 0; i < 12; i++) put(can, tmesh(new THREE.SphereGeometry(10, 4, 10, (i / 12) * Math.PI * 2, Math.PI / 6, 0, Math.PI * 0.42), i % 2 ? '#f2efe6' : '#e2642a', { outline: ol, fog: 0.3, side: THREE.DoubleSide }), 0, 0, 0);
    const lines = new THREE.Group(); cp.add(lines);
    for (let i = 0; i < 12; i++) { const l = new THREE.Mesh(G.cyl(0.03, 0.03, 1, 4), glow('#3a3a3a')); l.userData.i = i; lines.add(l); }
    cp.userData = { ...cp.userData, can, lines };
    cans.push(cp);
  }
  const tmpQ = new THREE.Quaternion();
  const open = (k) => {
    const L = 14 + 10 * k, R = 1.5 + 8.5 * k, sy = (0.6 + 0.4 * k) * R / 10 * 0.95;
    cans.forEach((cp) => {
      const d = cp.userData.dir, can = cp.userData.can; tmpQ.setFromUnitVectors(V(0, 1, 0), d);
      can.quaternion.copy(tmpQ); can.scale.set(R / 10, sy, R / 10);
      can.position.copy(d).multiplyScalar(L - 2.47 * sy); // rim of the canopy at distance L along the risers
      cp.userData.lines.children.forEach((l) => { const a = (l.userData.i / 12) * Math.PI * 2; const loc = V(Math.cos(a) * 9.69 * R / 10, 2.47 * sy, Math.sin(a) * 9.69 * R / 10).applyQuaternion(tmpQ).add(can.position); l.position.copy(loc).multiplyScalar(0.5); l.scale.set(1, loc.length(), 1); l.quaternion.setFromUnitVectors(V(0, 1, 0), loc.clone().normalize()); });
    });
  };
  open(1);
  g.userData = { open, cans };
  return g;
}

// ===================== CAPSULE CABIN (command module interior), floor y 0, crew face -z =====================
// Three couches (x -0.72 commander, 0 command module pilot, +0.72 lander pilot), seat top y 0.5, backs reclined; the main
// panel arcs in front, above the knees. userData: warn(on) caution lights, gauge(k) oxygen needle (1 full .. 0 empty),
// dim(k) panel lights, mic (hand mic on a cord), SEAT_Y, seatX[]
export const CM = { SEAT_Y: 0.5, X: [-0.72, 0, 0.72], PANEL: V(0, 1.95, -0.72), GRIP: (i, s) => V(CM.X[i] + s * 0.33, 0.87, -0.1) };
export function makeCMCabin() {
  const g = new THREE.Group(), o = { outline: 0.5, fog: 0.15 };
  const WALL = '#bdb8aa', PAN = '#5a5e64', PAN2 = '#474a50';
  // cone shell (inside), floor, aft bulkhead with lockers
  put(g, tmesh(new THREE.CylinderGeometry(0.9, 2.3, 3.0, 40, 1, false), WALL, { ...o, side: THREE.BackSide }), 0, 1.3, -0.1);
  put(g, tmesh(G.cyl(2.2, 2.2, 0.06, 40), '#8a867c', o), 0, -0.03, -0.1);
  const lk = []; for (let i = 0; i < 12; i++) lk.push(M4(-1.5 + (i % 6) * 0.6, 0.35 + Math.floor(i / 6) * 0.55, 1.35, 0.55, 0.5, 0.2));
  g.add(tinst(rbox(1, 1, 1, 0.08), '#a8a498', lk, null, { outline: 0.5, fog: 0.15 }));
  const hd = []; for (let i = 0; i < 12; i++) hd.push(M4(-1.5 + (i % 6) * 0.6, 0.35 + Math.floor(i / 6) * 0.55, 1.24, 0.14, 0.03, 0.03)); g.add(tinst(G.box(1, 1, 1), '#2a2a2e', hd, null, { outline: 0, fog: 0.15 }));
  // couches: seat pan, reclined back, head rest, struts
  const seatX = CM.X;
  for (const x of seatX) {
    const c = new THREE.Group(); c.position.set(x, 0, 0); g.add(c);
    put(c, tmesh(rbox(0.56, 0.1, 0.52, 0.04), '#d8d4c8', o), 0, CM.SEAT_Y - 0.05, 0);
    put(c, tmesh(rbox(0.56, 0.9, 0.1, 0.05), '#d8d4c8', o), 0, 0.92, 0.3, 0.42, 0, 0);
    put(c, tmesh(rbox(0.36, 0.22, 0.1, 0.04), '#c8c4b8', o), 0, 1.4, 0.5, 0.42, 0, 0);
    put(c, tmesh(rbox(0.5, 0.08, 0.4, 0.03), '#d8d4c8', o), 0, 0.36, -0.42, 0.7, 0, 0);
    for (const s of [-1, 1]) put(c, tmesh(G.cyl(0.025, 0.025, 0.5, 8), '#8a8a86', o), s * 0.22, 0.22, 0.05);
    for (const s of [-1, 1]) put(c, tmesh(G.box(0.03, 0.5, 0.05), '#2a3a5a', { outline: 0, fog: 0.15 }), s * 0.12, 0.9, 0.24, 0.42, 0, 0); // straps
    // armrests with hand controllers (a stalk + a T grip) on both sides of the couch
    for (const s of [-1, 1]) { put(c, tmesh(rbox(0.07, 0.05, 0.42, 0.02), '#c8c4b8', o), s * 0.33, 0.72, 0.04); put(c, tmesh(G.cyl(0.015, 0.015, 0.1, 8), '#2a2a2e', o), s * 0.33, 0.79, -0.1); put(c, tmesh(rbox(0.05, 0.09, 0.05, 0.015), '#1d1d22', o), s * 0.33, 0.86, -0.1); }
  }
  // main panel: three sections in an arc, sloped toward the crew
  const panel = new THREE.Group(); panel.position.copy(CM.PANEL); g.add(panel);
  const secs = [[-1.05, 0.55], [0, 0], [1.05, -0.55]];
  const secG = [], lamps = [], R = rng(41);
  for (const [x, ry] of secs) {
    const s = new THREE.Group(); s.position.set(x, 0, Math.abs(x) * 0.35); s.rotation.set(-1.0, ry, 0); panel.add(s); secG.push(s);
    put(s, tmesh(G.box(1.1, 0.8, 0.12), PAN, o), 0, 0, 0);
    put(s, tmesh(G.box(1.16, 0.06, 0.16), PAN2, o), 0, 0.42, 0);
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(G.box(0.07, 0.04, 0.02), glow(R() < 0.6 ? '#f0a830' : '#ff3a2a')); m.position.set(-0.42 + (i % 6) * 0.07 + (x > 0 ? 0.5 : 0), 0.25 + Math.floor(i / 6) * 0.06, 0.07); m.visible = false; s.add(m); lamps.push(m); }
    for (let i = 0; i < 12; i++) { const m = tmesh(G.box(0.06, 0.035, 0.015), '#6a6a60', { outline: 0, fog: 0.15 }); m.position.set(-0.42 + (i % 6) * 0.07 + (x > 0 ? 0.5 : 0), 0.25 + Math.floor(i / 6) * 0.06, 0.065); s.add(m); }
    // switches (instanced per section): little toggles with dark guards
    const mats = []; for (let i = 0; i < 40; i++) mats.push(M4(-0.48 + (i % 10) * 0.105 + (x > 0 ? 0 : 0), -0.32 + Math.floor(i / 10) * 0.075, 0.075, 0.02, 0.02, 0.05, 0, 0.5));
    s.add(tinst(G.box(1, 1, 1), '#d8dce0', mats, null, { outline: 0, fog: 0.15 }));
    const gm = []; for (let i = 0; i < 5; i++) gm.push(M4(-0.4 + i * 0.2, 0.1, 0.07, 0.07, 0.07, 0.02, 0, Math.PI / 2)); s.add(tinst(G.cyl(1, 1, 1, 16), '#1d2024', gm, null, { outline: 0.3, fog: 0.15 }));
  }
  // the oxygen gauge (centre section, big, canvas): needle k
  const gauge = part(-0.11, -0.11, 0.11, 0.11, 900, (c) => drawGauge(c, 1, 'o2'), { fog: 0, flash: 0 });
  panel.children[1].add(gauge); gauge.position.set(0.32, 0.02, 0.075);
  const gaugeAt = (k, kind = 'o2') => { const q = Math.round(k * 60) / 60; if (gauge.userData.k === q + kind) return; gauge.userData.k = q + kind; gauge.userData.redraw((c) => drawGauge(c, q, kind)); };
  // windows (side, small, square): black with stars
  const win = []; for (const s of [-1, 1]) { const w = part(-0.16, -0.16, 0.16, 0.16, 400, (c) => drawWindow(c, 0), { fog: 0, flash: 0 }); w.position.set(s * 1.25, 1.75, -0.5); w.rotation.y = -s * 1.0; w.rotation.x = -0.2; g.add(w); win.push(w); put(g, tmesh(G.torus(0.2, 0.035), '#6a6a66', o), s * 1.25, 1.75, -0.5, -0.2, -s * 1.0, 0, 1, 1, 0.5); }
  // hand mic on a coiled cord near the commander, hoses, cabin lamps
  const mic = put(g, tmesh(rbox(0.06, 0.1, 0.04, 0.015), '#1d1d22', { outline: 0.4, fog: 0.15 }), -0.35, 1.1, -0.5);
  for (const x of [-0.72, 0, 0.72]) { const h = tmesh(G.torus(0.18, 0.025, Math.PI), '#8a8a7c', { outline: 0.3, fog: 0.15 }); h.position.set(x + 0.2, 0.75, -0.1); h.rotation.set(0, Math.PI / 2, 0.4); g.add(h); }
  const lampM = []; for (const x of [-0.9, 0.9]) { const m = new THREE.Mesh(G.box(0.3, 0.04, 0.12), glow('#fff4d8')); m.position.set(x, 2.35, 0.3); g.add(m); lampM.push(m); }
  const warn = (on) => { lamps.forEach((m, i) => { m.visible = !!on; }); };
  g.userData = { warn, gaugeAt, mic, win, lampM, lamps, secs: secG, panel };
  return g;
}
// round gauge: 'o2' (needle from right = full to left = empty), 'co2' (needle rises into the red)
export function drawGauge(c, k, kind = 'o2') {
  c.fillStyle = '#16181c'; c.beginPath(); c.arc(0, 0, 0.105, 0, 6.3); c.fill();
  c.fillStyle = '#e8e6de'; c.beginPath(); c.arc(0, 0, 0.09, 0, 6.3); c.fill();
  const a0 = Math.PI * 1.2, a1 = -Math.PI * 0.2; // sweep from lower-left to lower-right
  if (kind === 'co2') { c.strokeStyle = '#d8282c'; c.lineWidth = 0.014; c.beginPath(); c.arc(0, 0, 0.075, a1 + 0.05, a1 + (a0 - a1) * 0.3); c.stroke(); c.strokeStyle = '#3a9a4a'; c.beginPath(); c.arc(0, 0, 0.075, a0 - (a0 - a1) * 0.4, a0 - 0.05, false); c.stroke(); }
  else { c.strokeStyle = '#d8282c'; c.lineWidth = 0.014; c.beginPath(); c.arc(0, 0, 0.075, a0 - (a0 - a1) * 0.2, a0 - 0.02); c.stroke(); }
  c.strokeStyle = '#1a1720'; c.lineWidth = 0.004; for (let i = 0; i <= 10; i++) { const a = a0 - (a0 - a1) * (i / 10); c.beginPath(); c.moveTo(Math.cos(a) * 0.065, Math.sin(a) * 0.065); c.lineTo(Math.cos(a) * 0.085, Math.sin(a) * 0.085); c.stroke(); }
  const v = kind === 'co2' ? k : k; const a = a0 - (a0 - a1) * v;
  c.strokeStyle = '#1a1720'; c.lineWidth = 0.007; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 0.08, Math.sin(a) * 0.08); c.stroke();
  c.fillStyle = '#1a1720'; c.beginPath(); c.arc(0, 0, 0.012, 0, 6.3); c.fill();
}
// a window: black space with stars; view 'earth' adds a small blue Earth, 'moon' a grey limb
export function drawWindow(c, view = 0, k = 1, side = 0) {
  const ex = side ? side * 0.17 : 0.03, ey = side ? 0.2 : 0.02;
  c.fillStyle = '#05070c'; c.fillRect(-0.5, -0.5, 1, 1);
  const R = rng(3); c.fillStyle = '#e8ecf4'; for (let i = 0; i < 60; i++) { c.globalAlpha = 0.4 + R() * 0.6; c.fillRect(-0.5 + R(), -0.5 + R(), 0.004, 0.004); }
  c.globalAlpha = 1;
  if (view === 'earth') { const r = (side ? 0.06 : 0.035) * k; c.fillStyle = '#2a64a6'; c.beginPath(); c.arc(ex, ey, r, 0, 6.3); c.fill(); c.fillStyle = '#eef3f6'; c.beginPath(); c.arc(ex + r * 0.3, ey + r * 0.2, r * 0.35, 0, 6.3); c.fill(); c.fillStyle = '#05070c'; c.beginPath(); c.arc(ex - r * 1.1, ey + r * 0.1, r, 0, 6.3); c.fill(); }
  if (view === 'moon') { c.fillStyle = '#a8a6a0'; c.beginPath(); c.arc(0.05, -0.55, 0.5, 0, 6.3); c.fill(); c.fillStyle = '#7e7c77'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(-0.2 + R() * 0.5, -0.12 - R() * 0.06, 0.006 + R() * 0.01, 0, 6.3); c.fill(); } }
}

// ===================== LANDER CABIN (interior), floor y 0, crew stand facing -z =====================
// Front wall at z -0.8 with two triangular windows (x -0.55 commander, +0.55 pilot), the centre panel between them,
// side panels, armrest bars (hand holds) at y 1.0, the engine cover hump behind (z 0.55), the tunnel hatch above
// (y 2.2, z 0.4). userData: frost(k), gaugeAt(k) CO2 gauge, winAt(view), fix (the bag-and-tape rig, on the back wall),
// socket (round canister socket on the left side panel), canister (loose square canister), lights(k)
export const LMC = { BAR_Y: 1.02, BARS: [V(-0.88, 1.02, -0.5), V(-0.22, 1.02, -0.55), V(0.22, 1.02, -0.55), V(0.88, 1.02, -0.5)], WIN: [V(-0.55, 1.62, -0.78), V(0.55, 1.62, -0.78)], GAUGE: V(0, 1.55, -0.76), SOCKET: V(-1.02, 1.05, 0.05), FIX: V(0.25, 1.0, 0.86), HATCH: V(0, 2.22, 0.35) };
export function makeLMCabin() {
  const g = new THREE.Group(), o = { outline: 0.5, fog: 0.12 };
  const WALL = '#8a8e8c', PAN = '#3e4246', PAN2 = '#2e3236';
  put(g, tmesh(G.box(2.4, 0.06, 2.0), '#5a5e5c', o), 0, -0.03, 0);
  put(g, tmesh(G.box(2.4, 0.08, 2.0), WALL, o), 0, 2.4, 0);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.08, 2.4, 2.0), WALL, o), s * 1.2, 1.2, 0);
  put(g, tmesh(G.box(2.4, 2.4, 0.08), WALL, o), 0, 1.2, 1.0);
  // front wall with two triangular windows (cut by building around them), window frames
  const front = new THREE.Group(); front.position.set(0, 0, -0.82); g.add(front);
  put(front, tmesh(G.box(2.4, 1.15, 0.08), PAN, o), 0, 0.575, 0);
  put(front, tmesh(G.box(2.4, 0.4, 0.08), WALL, o), 0, 2.2, 0);
  put(front, tmesh(G.box(0.5, 1.0, 0.08), PAN, o), 0, 1.65, 0);
  for (const s of [-1, 1]) put(front, tmesh(G.box(0.3, 1.0, 0.08), WALL, o), s * 1.05, 1.65, 0);
  const winM = [];
  for (const s of [-1, 1]) {
    const w = part(-0.32, -0.42, 0.32, 0.42, 380, (c) => drawWindow(c, 0), { fog: 0, flash: 0 }); w.position.set(s * 0.55, 1.62, -0.02); front.add(w); winM.push(w);
    // triangular window: a wall-coloured mask covers the lower inner half; frames on the three visible edges
    const ix = s * 0.23, ox = s * 0.87, y0 = 1.2, y1 = 2.04;
    const tri = new THREE.Shape([new THREE.Vector2(ix, y1), new THREE.Vector2(ix, y0), new THREE.Vector2(ox, y0)]);
    put(front, tmesh(new THREE.ShapeGeometry(tri), PAN, { outline: 0, fog: 0.12, side: THREE.DoubleSide }), 0, 0, 0.03);
    put(front, tmesh(G.box(0.68, 0.05, 0.06), '#2a2a2e', o), s * 0.55, y1, 0.04);
    put(front, tmesh(G.box(0.05, 0.9, 0.06), '#2a2a2e', o), ox, 1.62, 0.04);
    put(front, tmesh(G.box(0.05, 1.07, 0.06), '#2a2a2e', o), s * 0.55, 1.62, 0.04, 0, 0, s * 0.651);
  }
  // panels: centre console under the windows, side panels, lots of switches, a few screens (dark), lamps
  put(g, tmesh(G.box(0.6, 0.75, 0.45), PAN, o), 0, 0.5, -0.56, -0.2, 0, 0);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.4, 1.1, 1.2), PAN, o), s * 1.0, 0.95, 0.0, 0, 0, -s * 0.12);
  const R = rng(17), sw = [], cl = [];
  for (let i = 0; i < 90; i++) { const s = i < 45 ? -1 : 1, j = i % 45; sw.push(M4(s * 0.79, 0.65 + Math.floor(j / 9) * 0.12, -0.45 + (j % 9) * 0.1, 0.05, 0.02, 0.02, 0, 0, s * 0.3)); cl.push(col(R() < 0.12 ? '#e8b040' : '#d0d4d8')); }
  for (let i = 0; i < 32; i++) { sw.push(M4(-0.21 + (i % 8) * 0.06, 1.2 + Math.floor(i / 8) * 0.06, -0.77, 0.02, 0.02, 0.04)); cl.push(col('#d0d4d8')); }
  g.add(tinst(G.box(1, 1, 1), '#d0d4d8', sw, cl, { outline: 0, fog: 0.12 }));
  const lamps = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(G.box(0.05, 0.03, 0.02), glow(i % 3 ? '#f0a830' : '#7ac87a')); m.position.set(-0.24 + i * 0.065, 1.08, -0.76); g.add(m); lamps.push(m); }
  const gauge = part(-0.11, -0.11, 0.11, 0.11, 900, (c) => drawGauge(c, 0.1, 'co2'), { fog: 0, flash: 0 }); gauge.position.copy(LMC.GAUGE); gauge.position.z += 0.0; g.add(gauge);
  put(g, tmesh(G.torus(0.115, 0.012), '#1d1d22', { outline: 0, fog: 0.12 }), LMC.GAUGE.x, LMC.GAUGE.y, LMC.GAUGE.z + 0.005);
  const gaugeAt = (k) => { const q = Math.round(k * 60) / 60; if (gauge.userData.k === q) return; gauge.userData.k = q; gauge.userData.redraw((c) => drawGauge(c, q, 'co2')); };
  // armrests / hand bars under the windows
  const bars = []; for (const b of LMC.BARS) bars.push(put(g, tmesh(G.cyl(0.02, 0.02, 0.3, 8), '#c8c8c4', o), b.x, b.y, b.z, Math.PI / 2, 0, 0));
  for (const b of LMC.BARS) put(g, tmesh(G.cyl(0.015, 0.015, 0.25, 6), '#c8c8c4', o), b.x, b.y - 0.12, b.z - 0.12);
  // the engine cover hump behind, the hatch in the roof, hoses, stowage bags, a tether
  put(g, tmesh(G.cyl(0.45, 0.5, 0.5, 20), '#b8b4a8', o), 0, 0.25, 0.78);
  put(g, tmesh(G.cyl(0.42, 0.42, 0.06, 24), '#5a5e5c', o), LMC.HATCH.x, LMC.HATCH.y + 0.16, LMC.HATCH.z);
  put(g, tmesh(G.torus(0.42, 0.04), '#c8c8c4', o), LMC.HATCH.x, LMC.HATCH.y + 0.14, LMC.HATCH.z, Math.PI / 2);
  for (let i = 0; i < 3; i++) put(g, tmesh(rbox(0.35, 0.28, 0.25, 0.08), ['#e8e4d8', '#c8c0a8', '#d8d0bc'][i], o), -0.7 + i * 0.5, 2.15, 0.82);
  for (const s of [-1, 1]) { const curve = new THREE.CatmullRomCurve3([V(s * 1.12, 1.9, 0.75), V(s * 1.05, 2.2, 0.3), V(s * 0.7, 2.3, 0.0), V(s * 0.35, 2.28, -0.3)]); put(g, tmesh(new THREE.TubeGeometry(curve, 24, 0.035, 8), '#4a6a8a', { outline: 0.4, fog: 0.12 }), 0, 0, 0); }
  // round canister socket on the left side panel (the lander's own round filter fits here)
  const socket = new THREE.Group(); socket.position.copy(LMC.SOCKET); g.add(socket);
  put(socket, tmesh(G.cyl(0.13, 0.13, 0.16, 24), '#9a9a94', o), 0.06, 0, 0, 0, 0, Math.PI / 2);
  put(socket, tmesh(G.cyl(0.09, 0.09, 0.02, 24), '#121316', { outline: 0, fog: 0.12 }), 0.145, 0, 0, 0, 0, Math.PI / 2);
  put(socket, tmesh(G.torus(0.105, 0.015), '#c8c8c4', { outline: 0.3, fog: 0.12 }), 0.14, 0, 0, 0, Math.PI / 2, 0);
  // the loose square canister (from the capsule) and the improvised fix (bag, cardboard, tape, hose to the socket)
  const canister = makeSquareCanister(); g.add(canister); canister.visible = false;
  const fix = makeFix(); fix.position.copy(LMC.FIX); g.add(fix); fix.visible = false;
  const hose = new THREE.CatmullRomCurve3([V(LMC.FIX.x - 0.1, LMC.FIX.y + 0.05, LMC.FIX.z - 0.15), V(-0.3, 1.25, 0.6), V(-0.75, 1.15, 0.3), V(LMC.SOCKET.x + 0.16, LMC.SOCKET.y, LMC.SOCKET.z)]);
  const hoseM = put(g, tmesh(new THREE.TubeGeometry(hose, 40, 0.035, 10), '#3a5a7a', { outline: 0.4, fog: 0.12 }), 0, 0, 0); hoseM.visible = false;
  // frost: white specks on walls, windows and bars
  const fr = []; const R2 = rng(23); for (let i = 0; i < 220; i++) { const s = R2() < 0.5 ? -1 : 1, k = R2(); const a = 0.007 + R2() * 0.016, b = 0.006 + R2() * 0.014; if (k < 0.35) fr.push(M4(s * 1.155, 0.4 + R2() * 1.9, -0.9 + R2() * 1.8, 0.003, a, b)); else if (k < 0.7) fr.push(M4(-1.1 + R2() * 2.2, 1.2 + R2() * 1.1, -0.775, a, b, 0.003)); else fr.push(M4(-1.1 + R2() * 2.2, 2.355, -0.9 + R2() * 1.8, a, 0.003, b)); }
  const frost = tinst(G.sphere(1, 8, 6), '#f4f8fc', fr, null, { outline: 0, fog: 0.12 }); g.add(frost); frost.visible = false;
  const frostAt = (k) => { frost.visible = k > 0.05; };
  const lampsOn = (on) => { lamps.forEach((m, i) => { m.visible = on > i / 8; }); };
  const winAt = (view) => { if (winM[0].userData.view === view) return; winM.forEach((w, i) => { w.userData.view = view; w.userData.redraw((c) => drawWindow(c, view, 1, i ? 1 : -1)); }); };
  g.userData = { frostAt, gaugeAt, lampsOn, winAt, socket, canister, fix, hose: hoseM, winM };
  return g;
}
// the capsule's square lithium hydroxide canister: square box, dark grille on top, two handles (local origin = centre)
export function makeSquareCanister() {
  const g = new THREE.Group(), o = { outline: 0.4, fog: 0.12 };
  put(g, tmesh(rbox(0.22, 0.26, 0.22, 0.015), '#c8c6be', o), 0, 0, 0);
  put(g, tmesh(G.box(0.18, 0.02, 0.18), '#3a3c40', { outline: 0, fog: 0.12 }), 0, 0.13, 0);
  for (let i = 0; i < 5; i++) put(g, tmesh(G.box(0.18, 0.025, 0.012), '#8a8a84', { outline: 0, fog: 0.12 }), 0, 0.14, -0.07 + i * 0.035);
  for (const s of [-1, 1]) put(g, tmesh(G.torus(0.035, 0.008, Math.PI), '#2a2a2e', { outline: 0, fog: 0.12 }), s * 0.115, 0.06, 0, 0, Math.PI / 2, 0);
  g.userData.grip = [V(0.13, 0.06, 0), V(-0.13, 0.06, 0)];
  return g;
}
// the fix: square canister wrapped in a plastic bag, cardboard sides, grey duct tape bands, a hose stub (origin = canister)
export function makeFix() {
  const g = new THREE.Group(), o = { outline: 0.4, fog: 0.12 };
  const can = makeSquareCanister(); g.add(can);
  put(g, tmesh(rbox(0.3, 0.34, 0.3, 0.08), '#dfe8ee', { outline: 0.5, fog: 0.12 }), 0, 0.03, 0, 0, 0, 0, 1, 1, 1);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.012, 0.3, 0.24), '#b89466', o), s * 0.16, 0.02, 0);
  put(g, tmesh(G.box(0.26, 0.012, 0.24), '#b89466', o), 0, 0.2, 0);
  for (const y of [-0.08, 0.04, 0.15]) put(g, tmesh(G.box(0.335, 0.045, 0.335), '#8a8c90', { outline: 0.3, fog: 0.12 }), 0, y, 0);
  put(g, tmesh(G.box(0.05, 0.36, 0.336), '#8a8c90', { outline: 0.3, fog: 0.12 }), 0.06, 0.03, 0);
  put(g, tmesh(G.cyl(0.04, 0.04, 0.12, 12), '#3a5a7a', o), -0.1, 0.05, -0.18, Math.PI / 2, 0, 0);
  // wrinkles on the bag
  for (let i = 0; i < 6; i++) put(g, tmesh(G.box(0.12, 0.006, 0.01), '#b8c8d2', { outline: 0, fog: 0.12 }), -0.08 + (i % 3) * 0.08, -0.1 + Math.floor(i / 3) * 0.24, 0.152, 0, 0, 0.3 * (i % 2 ? 1 : -1));
  return g;
}
// a roll of duct tape (axis along local x)
export function makeTape() { const g = new THREE.Group(); put(g, tmesh(G.cyl(0.06, 0.06, 0.05, 24), '#8a8c90', { outline: 0.4, fog: 0.15 }), 0, 0, 0, 0, 0, Math.PI / 2); put(g, tmesh(G.cyl(0.035, 0.035, 0.052, 20), '#c8a878', { outline: 0, fog: 0.15 }), 0, 0, 0, 0, 0, Math.PI / 2); return g; }

// ===================== MISSION CONTROL (1970): tiers of consoles facing -z, big wall screens =====================
// Rows at z MC.ROWS (each tier raised MC.STEP), 5 stations per row; console desk top y DESK (+tier), chairs at z row+0.75.
// userData: wall(k) trajectory plot (k 0..1 progress), screens; the main screen shows a generic Earth-Moon loop (no text).
export const MC = { ROWS: [-5.5, -2.5, 0.5, 3.5], STEP: 0.32, STX: [-3.0, -1.5, 0, 1.5, 3.0], DESK: 0.78, SEAT_Y: 0.48 };
export function makeMissionControl() {
  const g = new THREE.Group(), o = { outline: 0.6, fog: 0.25 };
  put(g, tmesh(G.box(12, 0.1, 18), '#4a4e54', o), 0, -0.05, -1);
  put(g, tmesh(G.box(12, 0.1, 18), '#5a5e64', o), 0, 4.8, -1);
  for (const s of [-1, 1]) put(g, tmesh(G.box(0.2, 5, 18), '#6a6a64', o), s * 6, 2.4, -1);
  put(g, tmesh(G.box(12, 5, 0.2), '#2e3034', o), 0, 2.4, -10);
  put(g, tmesh(G.box(12, 5, 0.2), '#5a5a56', o), 0, 2.4, 7.5);
  // acoustic wall panels, ceiling light strips
  const ap = []; for (let i = 0; i < 24; i++) { const s = i < 12 ? -1 : 1, j = i % 12; ap.push(M4(s * 5.88, 1.2 + (j % 2) * 1.6, -8 + Math.floor(j / 2) * 2.6, 0.06, 1.4, 2.3)); } g.add(tinst(G.box(1, 1, 1), '#7a786e', ap, null, { outline: 0.4, fog: 0.25 }));
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(G.box(9, 0.04, 0.3), glow('#e8ecf0')); m.position.set(0, 4.74, -8 + i * 3.4); g.add(m); }
  // tiers (raised floors)
  MC.ROWS.forEach((z, i) => { if (i) put(g, tmesh(G.box(11.6, MC.STEP * i, 3.0), '#555a60', o), 0, (MC.STEP * i) / 2, z + 0.6); });
  // the big front screens: one trajectory plot, two generic graphs
  const wall = part(-2.0, -1.2, 2.0, 1.2, 260, (c) => drawTrajectory(c, 0.3), { fog: 0, flash: 0 }); wall.position.set(0, 2.6, -9.88); g.add(wall);
  const side = []; for (const s of [-1, 1]) { const w = part(-1.4, -0.9, 1.4, 0.9, 200, (c) => drawGraph(c, s), { fog: 0, flash: 0 }); w.position.set(s * 3.9, 2.6, -9.88); g.add(w); side.push(w); }
  for (const x of [-3.9, 0, 3.9]) put(g, tmesh(G.box(x ? 3.0 : 4.2, x ? 2.0 : 2.6, 0.08), '#1a1c20', { outline: 0.5, fog: 0.25 }), x, 2.6, -9.93);
  // consoles: desk + sloped top with two screens each (shared textures), switch strips, phones, ash trays, coffee cups
  const scrA = part(-0.24, -0.18, 0.24, 0.18, 300, (c) => drawConsole(c, 0), { fog: 0, flash: 0 });
  const scrB = part(-0.24, -0.18, 0.24, 0.18, 300, (c) => drawConsole(c, 1), { fog: 0, flash: 0 });
  const desks = [], tops = [], strips = [], cups = [];
  MC.ROWS.forEach((z, ri) => {
    const y0 = MC.STEP * ri;
    MC.STX.forEach((x, si) => {
      desks.push(M4(x, y0 + MC.DESK / 2, z, 1.45, MC.DESK, 0.8));
      tops.push(M4(x, y0 + MC.DESK + 0.3, z - 0.25, 1.45, 0.6, 0.35, 0, 0.35));
      const a = (si + ri) % 2 ? scrA : scrB;
      for (const dx of [-0.35, 0.35]) { const m = new THREE.Mesh(a.geometry, a.material); m.position.set(x + dx, y0 + MC.DESK + 0.33, z - 0.06); m.rotation.x = -0.35; g.add(m); }
      strips.push(M4(x, y0 + MC.DESK + 0.02, z + 0.1, 1.2, 0.03, 0.18));
      if ((si * 3 + ri) % 4 === 0) cups.push(M4(x + 0.5, y0 + MC.DESK + 0.05, z + 0.25, 0.04, 0.09, 0.04));
    });
  });
  g.add(tinst(G.box(1, 1, 1), '#7a8a84', desks, null, { outline: 0.6, fog: 0.25 }));
  g.add(tinst(G.box(1, 1, 1), '#5a6862', tops, null, { outline: 0.6, fog: 0.25 }));
  g.add(tinst(G.box(1, 1, 1), '#c8ccc8', strips, null, { outline: 0.3, fog: 0.25 }));
  g.add(tinst(G.cyl(1, 0.85, 1, 12), '#f4efe6', cups, null, { outline: 0.3, fog: 0.25 }));
  // chairs
  const ch = [], bk = [];
  MC.ROWS.forEach((z, ri) => MC.STX.forEach((x) => { for (const dx of [-0.35, 0.35]) { ch.push(M4(x + dx, MC.STEP * ri + MC.SEAT_Y - 0.04, z + 0.85, 0.46, 0.08, 0.44)); bk.push(M4(x + dx, MC.STEP * ri + MC.SEAT_Y + 0.35, z + 1.1, 0.46, 0.55, 0.07, 0, -0.1)); } }));
  g.add(tinst(rbox(1, 1, 1, 0.1), '#3a3e46', ch, null, { outline: 0.5, fog: 0.25 }));
  g.add(tinst(rbox(1, 1, 1, 0.1), '#3a3e46', bk, null, { outline: 0.5, fog: 0.25 }));
  // background controllers (simple figures, white shirts), seated at their consoles, some standing
  const extras = []; const R = rng(55); const hairs = ['#2a2426', '#4a3a2c', '#6a5a4a', '#1d1a24', '#8a8478'];
  MC.ROWS.forEach((z, ri) => MC.STX.forEach((x, si) => { for (const dx of [-0.35, 0.35]) { if (R() < 0.35) continue; const e = makeExtra(100 + ri * 10 + si * 2 + (dx > 0), { coat: R() < 0.8 ? '#eceae2' : '#c8d4dc', trousers: '#3a3e48', hair: hairs[Math.floor(R() * hairs.length)] }); e.position.set(x + dx, MC.STEP * ri, z + 0.78); e.rotation.y = Math.PI; e.userData.sit(); e.userData.home = e.position.clone(); g.add(e); e.userData.row = ri; e.userData.x = x + dx; extras.push(e); } }));
  g.userData = { wall, side, extras, wallAt: (k) => { const q = Math.round(k * 80) / 80; if (wall.userData.k === q) return; wall.userData.k = q; wall.userData.redraw((c) => drawTrajectory(c, q)); } };
  return g;
}
function drawTrajectory(c, k) {
  c.fillStyle = '#0c1a16'; c.fillRect(-2, -1.2, 4, 2.4);
  c.strokeStyle = '#1e3a30'; c.lineWidth = 0.01; for (let x = -2; x <= 2; x += 0.25) { c.beginPath(); c.moveTo(x, -1.2); c.lineTo(x, 1.2); c.stroke(); } for (let y = -1.2; y <= 1.2; y += 0.25) { c.beginPath(); c.moveTo(-2, y); c.lineTo(2, y); c.stroke(); }
  c.fillStyle = '#4a9ac8'; c.beginPath(); c.arc(-1.35, -0.1, 0.22, 0, 6.3); c.fill();
  c.fillStyle = '#b8b8b0'; c.beginPath(); c.arc(1.45, 0.05, 0.12, 0, 6.3); c.fill();
  // free-return loop: out along the top, around the Moon, back along the bottom (a figure 8)
  const P = (u) => { const a = u * Math.PI * 2; if (u < 0.5) { const s = u / 0.5; return [-1.1 + 2.75 * s, 0.35 * Math.sin(s * Math.PI) + (s > 0.85 ? 0.25 * Math.sin((s - 0.85) / 0.15 * Math.PI) : 0)]; } const s = (u - 0.5) / 0.5; return [1.65 - 2.75 * s, -0.35 * Math.sin(s * Math.PI) - (s < 0.15 ? 0.25 * Math.sin(s / 0.15 * Math.PI) : 0)]; };
  c.strokeStyle = '#3a8a5a'; c.lineWidth = 0.02; c.setLineDash([0.06, 0.05]); c.beginPath(); for (let i = 0; i <= 80; i++) { const [x, y] = P(i / 80); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]);
  c.strokeStyle = '#8af0b0'; c.lineWidth = 0.03; c.beginPath(); for (let i = 0; i <= 80 * k; i++) { const [x, y] = P(i / 80); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  const [bx, by] = P(k); c.fillStyle = '#e8fff0'; c.beginPath(); c.arc(bx, by, 0.05, 0, 6.3); c.fill();
}
function drawGraph(c, s) {
  c.fillStyle = '#0c1a16'; c.fillRect(-1.4, -0.9, 2.8, 1.8);
  c.strokeStyle = '#1e3a30'; c.lineWidth = 0.01; for (let x = -1.4; x <= 1.4; x += 0.2) { c.beginPath(); c.moveTo(x, -0.9); c.lineTo(x, 0.9); c.stroke(); }
  c.strokeStyle = s > 0 ? '#f0c060' : '#8af0b0'; c.lineWidth = 0.025; c.beginPath(); for (let i = 0; i <= 60; i++) { const x = -1.3 + i / 60 * 2.6, y = 0.4 * Math.sin(i * 0.25 * (s > 0 ? 1.3 : 1)) * Math.exp(-i / 70) - 0.1; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
}
function drawConsole(c, v) {
  c.fillStyle = '#0a1410'; c.fillRect(-0.24, -0.18, 0.48, 0.36);
  c.fillStyle = '#7af0a8'; const R = rng(v ? 8 : 9);
  for (let i = 0; i < 9; i++) { const w = 0.05 + R() * 0.25; c.globalAlpha = 0.5 + R() * 0.5; c.fillRect(-0.2, 0.13 - i * 0.034, w, 0.012); c.fillRect(0.08, 0.13 - i * 0.034, 0.03 + R() * 0.08, 0.012); }
  c.globalAlpha = 1;
}

// ===================== ENGINEERS' WORKROOM (on the ground): table with the parts, chalkboard, shelves =====================
// table top y 0.9 at origin (1.8 x 1.0). userData: parts { canister, socketBox, bag, card, tape, hose }, TOP
export const ENG = { TOP: 0.9 };
export function makeEngRoom() {
  const g = new THREE.Group(), o = { outline: 0.6, fog: 0.2 };
  put(g, tmesh(G.box(10, 0.1, 10), '#7a6e5e', o), 0, -0.05, 0);
  put(g, tmesh(G.box(10, 3.2, 0.2), '#c8c0aa', o), 0, 1.6, -3.2);
  put(g, tmesh(G.box(0.2, 3.2, 10), '#bcb49e', o), -4.0, 1.6, 0);
  put(g, tmesh(G.box(0.2, 3.2, 10), '#bcb49e', o), 4.0, 1.6, 0);
  put(g, tmesh(G.box(10, 0.1, 10), '#e0dcd0', o), 0, 3.2, 0);
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(G.box(1.6, 0.04, 0.3), glow('#fff8e8')); m.position.set(-2 + i * 2, 3.14, -0.5); g.add(m); }
  // table + legs
  put(g, tmesh(rbox(1.8, 0.06, 1.0, 0.02), '#8a6a4a', o), 0, ENG.TOP - 0.03, 0);
  for (const [x, z] of [[-0.82, -0.42], [0.82, -0.42], [-0.82, 0.42], [0.82, 0.42]]) put(g, tmesh(G.cyl(0.03, 0.03, ENG.TOP - 0.06, 8), '#5a4a3a', o), x, (ENG.TOP - 0.06) / 2, z);
  // chalkboard (sketches of a square inside a circle, arrows; no words)
  const cb = part(-1.4, -0.7, 1.4, 0.7, 260, (c) => { c.fillStyle = '#2a3a32'; c.fillRect(-1.4, -0.7, 2.8, 1.4); c.strokeStyle = '#e8ece4'; c.lineWidth = 0.02; c.strokeRect(-0.9, -0.2, 0.4, 0.4); c.beginPath(); c.arc(0.1, 0, 0.22, 0, 6.3); c.stroke(); c.beginPath(); c.moveTo(-0.45, 0); c.lineTo(-0.15, 0); c.lineTo(-0.2, 0.04); c.moveTo(-0.15, 0); c.lineTo(-0.2, -0.04); c.stroke(); c.beginPath(); c.moveTo(0.4, 0.3); c.bezierCurveTo(0.7, 0.4, 0.9, 0.1, 1.1, 0.25); c.stroke(); c.strokeRect(0.6, -0.5, 0.5, 0.3); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-1.2, 0.5 - i * 0.08); c.lineTo(-0.7 + (i % 2) * 0.2, 0.5 - i * 0.08); c.stroke(); } }, { fog: 0.2 });
  cb.position.set(0.4, 1.7, -3.08); g.add(cb); put(g, tmesh(G.box(2.9, 1.5, 0.05), '#6a4a32', o), 0.4, 1.7, -3.12);
  // shelves with boxes, filing cabinets, a desk lamp, coffee cups, a clock without numbers
  const sb = []; const R = rng(71); for (let i = 0; i < 30; i++) { sb.push(M4(-3.8, 0.4 + Math.floor(i / 10) * 0.7, -2.5 + (i % 10) * 0.5, 0.35, 0.25 + R() * 0.2, 0.4)); }
  g.add(tinst(G.box(1, 1, 1), '#a88a60', sb, sb.map(() => col(['#a88a60', '#8a9aa8', '#c8b890', '#6a7a6a'][Math.floor(R() * 4)])), { outline: 0.4, fog: 0.2 }));
  for (let i = 0; i < 3; i++) put(g, tmesh(G.box(0.3, 0.04, 5), '#6a5a48', o), -3.7, 0.25 + i * 0.7, 0);
  for (let i = 0; i < 3; i++) put(g, tmesh(rbox(0.55, 1.3, 0.6, 0.03), '#6a7a72', o), 3.6, 0.65, -2.2 + i * 0.62);
  for (let i = 0; i < 9; i++) put(g, tmesh(G.box(0.3, 0.03, 0.02), '#2a2a2e', { outline: 0, fog: 0.2 }), 3.29, 0.3 + (i % 3) * 0.4, -2.2 + Math.floor(i / 3) * 0.62);
  const clock = put(g, tmesh(G.cyl(0.22, 0.22, 0.05, 24), '#f4efe6', o), -1.8, 2.5, -3.08, Math.PI / 2); put(g, tmesh(G.box(0.02, 0.15, 0.02), '#1a1720', { outline: 0, fog: 0.2 }), -1.8, 2.55, -3.04);
  put(g, tmesh(G.cyl(0.04, 0.035, 0.1, 12), '#f4efe6', o), 0.75, ENG.TOP + 0.05, 0.35); put(g, tmesh(G.cyl(0.04, 0.035, 0.1, 12), '#e8d8c0', o), -0.7, ENG.TOP + 0.05, -0.38);
  const lamp = new THREE.Group(); lamp.position.set(-0.75, ENG.TOP, -0.35); g.add(lamp); put(lamp, tmesh(G.cyl(0.08, 0.08, 0.03, 12), '#2a2a2e', o), 0, 0.015, 0); put(lamp, tmesh(G.cyl(0.012, 0.012, 0.45, 6), '#2a2a2e', o), 0, 0.23, 0); put(lamp, tmesh(new THREE.CylinderGeometry(0.04, 0.12, 0.12, 12, 1, true), '#3a6a5a', { ...o, side: THREE.DoubleSide }), 0.08, 0.45, 0.05, 0.4, 0, -0.5);
  // the parts on the table
  const canister = makeSquareCanister(); canister.position.set(-0.3, ENG.TOP + 0.13, 0.05); g.add(canister);
  const socketBox = new THREE.Group(); socketBox.position.set(0.45, ENG.TOP + 0.12, -0.15); g.add(socketBox);
  put(socketBox, tmesh(rbox(0.3, 0.24, 0.3, 0.02), '#9a9a94', o), 0, 0, 0); put(socketBox, tmesh(G.cyl(0.09, 0.09, 0.02, 24), '#121316', { outline: 0, fog: 0.2 }), 0, 0.12, 0);
  const bag = put(g, tmesh(rbox(0.36, 0.02, 0.44, 0.01), '#dfe8ee', { outline: 0.4, fog: 0.2 }), 0.15, ENG.TOP + 0.01, 0.3, 0, 0.3, 0);
  const card = put(g, tmesh(G.box(0.4, 0.012, 0.3), '#b89466', o), -0.55, ENG.TOP + 0.006, 0.25, 0, -0.2, 0);
  const card2 = put(g, tmesh(G.box(0.3, 0.012, 0.22), '#a8845a', o), -0.5, ENG.TOP + 0.018, 0.22, 0, 0.3, 0);
  const tape = makeTape(); tape.position.set(0.1, ENG.TOP + 0.06, -0.3); g.add(tape);
  const hc = new THREE.CatmullRomCurve3([V(0.5, ENG.TOP + 0.03, 0.35), V(0.65, ENG.TOP + 0.04, 0.15), V(0.75, ENG.TOP + 0.03, 0.3), V(0.8, ENG.TOP + 0.03, 0.1)]);
  const hose = put(g, tmesh(new THREE.TubeGeometry(hc, 20, 0.025, 8), '#3a5a7a', o), 0, 0, 0);
  g.userData = { parts: { canister, socketBox, bag, card, card2, tape, hose } };
  return g;
}

// ===================== MOON ROCKET + LAUNCH TOWER (generic, plain white, no flags, no letters) =====================
// rocket base at y 0 (local), 110 m tall. userData.fire(k, tv): flame + smoke
export function makeRocket({ ol = 3 } = {}) {
  const g = new THREE.Group(), o = { outline: ol, fog: 0.5, spec: 0.3 };
  const W = '#f2f0ea', B = '#1d1d22';
  put(g, tmesh(G.cyl(5, 5, 42, 32), W, o), 0, 21, 0);
  for (const y of [6, 30]) put(g, tmesh(G.cyl(5.05, 5.05, 4, 32), B, { ...o, outline: 0 }), 0, y, 0);
  put(g, tmesh(G.cyl(5, 5, 2, 32), '#c8c8c2', o), 0, 43, 0);
  put(g, tmesh(G.cyl(3.3, 5, 6, 32), W, o), 0, 47, 0);
  put(g, tmesh(G.cyl(3.3, 3.3, 24, 32), W, o), 0, 62, 0);
  put(g, tmesh(G.cyl(3.31, 3.31, 3, 32), B, { ...o, outline: 0 }), 0, 54, 0);
  put(g, tmesh(G.cyl(3.3, 3.3, 14, 32), W, o), 0, 81, 0);
  put(g, tmesh(G.cyl(2.0, 3.3, 6, 32), '#c8c8c2', o), 0, 91, 0);
  put(g, tmesh(G.cyl(0.6, 2.0, 4, 32), SILVER, o), 0, 96, 0);
  put(g, tmesh(G.cyl(0.25, 0.25, 9, 8), '#c8c8c2', o), 0, 102.5, 0);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; put(g, tmesh(G.box(0.6, 9, 4), W, o), Math.cos(a) * 6.2, 4, Math.sin(a) * 6.2, 0, -a, 0); put(g, tmesh(G.cyl(1.2, 2.0, 4, 16), '#3a3a40', o), Math.cos(a) * 2.4, -2, Math.sin(a) * 2.4); }
  put(g, tmesh(G.cyl(1.2, 2.0, 4, 16), '#3a3a40', o), 0, -2, 0);
  const flame = new THREE.Group(); g.add(flame);
  const f1 = new THREE.Mesh(new THREE.ConeGeometry(5.5, 36, 24, 1, true), glow('#ffd870', 0.95, true)); f1.rotation.x = Math.PI; f1.position.y = -22; flame.add(f1);
  const f2 = new THREE.Mesh(new THREE.ConeGeometry(8, 60, 24, 1, true), glow('#ff8a30', 0.55, true)); f2.rotation.x = Math.PI; f2.position.y = -34; flame.add(f2);
  const core = new THREE.Mesh(G.sphere(5.5, 20, 12), glow('#fff4d0', 0.9, true)); core.position.y = -4; core.scale.set(1, 0.6, 1); flame.add(core);
  g.userData = { flame };
  return g;
}
export function makeLaunchPad() {
  const g = new THREE.Group(), o = { outline: 2.5, fog: 0.5 };
  put(g, tmesh(G.box(700, 2, 500), '#c8b890', o), 0, 0.3, 60);
  put(g, tmesh(G.box(60, 6, 60), '#a8a49a', o), 0, 3, 0);
  put(g, tmesh(G.box(22, 8, 22), '#6a6a66', o), 0, 4, 0);
  // the tower: four red-orange columns, cross braces, swing arms
  const T = new THREE.Group(); T.position.set(-20, 6, 0); g.add(T);
  const RED = '#b8482a';
  for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) put(T, tmesh(G.box(1.2, 120, 1.2), RED, o), x, 60, z);
  const br = []; for (let i = 0; i < 24; i++) { const y = 3 + i * 5; for (const [x, z, ry] of [[0, -4, 0], [0, 4, 0], [-4, 0, Math.PI / 2], [4, 0, Math.PI / 2]]) { br.push(M4(x, y, z, 9, 0.5, 0.5, ry)); br.push(M4(x, y + 2.5, z, 11, 0.4, 0.4, ry, 0, i % 2 ? 0.55 : -0.55)); } }
  T.add(tinst(G.box(1, 1, 1), RED, br, null, { outline: 1.2, fog: 0.5 }));
  for (const y of [40, 64, 88, 98]) put(T, tmesh(G.box(12, 1.4, 2), RED, o), 10, y, 0);
  put(T, tmesh(G.box(5, 3, 5), '#c8c4b8', o), 0, 121, 0);
  // service buildings, tanks, distant palms (sticks + tufts), the sea behind
  for (const [x, z, w, h] of [[90, -60, 30, 12], [-110, 40, 40, 10], [130, 90, 18, 16]]) put(g, tmesh(G.box(w, h, w * 0.6), '#d8d0c0', o), x, h / 2, z);
  for (const [x, z] of [[80, 60], [-90, -70]]) put(g, tmesh(G.sphere(9, 20, 14), '#e8e4dc', o), x, 9, z);
  const R = rng(12); for (let i = 0; i < 26; i++) { const x = (R() - 0.5) * 700, z = -200 - R() * 200; const h = 8 + R() * 6; put(g, tmesh(G.cyl(0.3, 0.4, h, 6), '#6a5a44', { outline: 1, fog: 0.6 }), x, h / 2, z, 0, 0, (R() - 0.5) * 0.2); put(g, tmesh(G.sphere(2.6, 10, 6), '#4a6a3a', { outline: 1, fog: 0.6 }), x, h, z, 0, 0, 0, 1.4, 0.5, 1.4); }
  // exhaust smoke: billows rolling out from the flame trench (smokeAt(k, tv): k 0 none .. 1 full)
  const smoke = []; const R2 = rng(33);
  for (let i = 0; i < 34; i++) { const c = cloud3d(4000 + i, { outline: 2, fog: 0.5, color: i % 3 ? '#ece8e0' : '#d4d0c8', puffs: 6 }); c.userData.p = { a: (i / 34) * Math.PI * 2 + R2() * 0.3, r: R2(), ph: R2() }; c.visible = false; g.add(c); smoke.push(c); }
  const smokeAt = (k, tv) => smoke.forEach((c) => { const p = c.userData.p; c.visible = k > 0.01; if (!c.visible) return; const grow = Math.min(1, k * (0.5 + p.r)); const rr = 12 + grow * (40 + p.r * 50); c.position.set(Math.cos(p.a) * rr, 2 + p.r * 10 * grow, Math.sin(p.a) * rr); const sc = (10 + 22 * grow + 2 * Math.sin(tv + p.ph * 6)) * (0.7 + p.r * 0.6); c.scale.set(sc, sc * 0.8, sc); c.rotation.y = p.a + tv * 0.05; });
  g.userData = { tower: T, smokeAt };
  return g;
}

// ===================== RECOVERY SHIP DECK (plain grey, no hull number) with a helicopter =====================
// deck y 0, the crew stand near the origin; island superstructure behind (z -18), railing at x +14
export function makeShipDeck() {
  const g = new THREE.Group(), o = { outline: 1, fog: 0.35 };
  const GREY = '#8a9196', DARK = '#5e656b';
  put(g, tmesh(G.box(30, 1, 120), GREY, o), 0, -0.5, -20);
  put(g, tmesh(G.box(30.2, 10, 120.2), DARK, o), 0, -6.2, -20);
  const isl = new THREE.Group(); isl.position.set(10, 0, -26); g.add(isl);
  put(isl, tmesh(G.box(6, 12, 22), GREY, o), 0, 6, 0); put(isl, tmesh(G.box(5, 4, 14), GREY, o), 0, 14, 2); put(isl, tmesh(G.box(5.2, 1.2, 14.2), '#2a3038', o), 0, 13, 2);
  put(isl, tmesh(G.cyl(0.3, 0.4, 14, 8), DARK, o), 0, 22, -4); put(isl, tmesh(G.box(3, 0.3, 0.3), DARK, o), 0, 26, -4);
  for (let i = 0; i < 10; i++) put(isl, tmesh(G.box(0.1, 0.8, 1.2), '#2a3038', { outline: 0, fog: 0.35 }), -3.05, 5 + (i % 2) * 4, -8 + Math.floor(i / 2) * 3.5);
  // railing posts + rails along the edge (x 14.8)
  const rp = []; for (let i = 0; i < 40; i++) rp.push(M4(14.8, 0.55, 30 - i * 3, 0.08, 1.1, 0.08)); g.add(tinst(G.box(1, 1, 1), '#c8ccd0', rp, null, { outline: 0.5, fog: 0.35 }));
  for (const y of [0.55, 1.05]) put(g, tmesh(G.box(0.05, 0.05, 120), '#c8ccd0', { outline: 0.3, fog: 0.35 }), 14.8, y, -20);
  // a plain sea-grey helicopter parked behind the crew
  const heli = new THREE.Group(); heli.position.set(-6, 0, -14); heli.rotation.y = 0.6; g.add(heli);
  put(heli, tmesh(G.capsule(1.6, 5), '#6a747c', o), 0, 2.4, 0, Math.PI / 2, 0, 0, 1, 1, 0.9);
  put(heli, tmesh(G.cyl(0.4, 0.6, 7, 10), '#6a747c', o), 0, 2.8, 5.5, Math.PI / 2 - 0.1, 0, 0);
  put(heli, tmesh(G.box(0.2, 2.2, 1.2), '#6a747c', o), 0, 3.6, 9);
  put(heli, tmesh(rbox(2.4, 1.2, 1.6, 0.4), '#1d2a34', o), 0, 2.9, -3.0);
  for (let i = 0; i < 5; i++) put(heli, tmesh(G.box(0.4, 0.08, 9), '#3a3e44', o), 0, 4.6, 0, 0, (i / 5) * Math.PI * 2, 0);
  put(heli, tmesh(G.cyl(0.3, 0.3, 0.8, 10), '#3a3e44', o), 0, 4.2, 0);
  for (const s of [-1, 1]) put(heli, tmesh(G.cyl(0.25, 0.25, 0.4, 10), '#1d1d22', o), s * 1.4, 0.4, -1.2, 0, 0, Math.PI / 2);
  // deck gear: bollards, coiled lines, crates, life rafts canisters
  for (let i = 0; i < 6; i++) put(g, tmesh(G.cyl(0.35, 0.4, 0.6, 12), DARK, o), 13.5, 0.3, 20 - i * 9);
  for (let i = 0; i < 4; i++) put(g, tmesh(G.torus(0.45, 0.12), '#c8b890', { outline: 0.5, fog: 0.35 }), 12.6, 0.12, 16 - i * 11, Math.PI / 2);
  for (let i = 0; i < 4; i++) put(g, tmesh(rbox(1.4, 1, 1, 0.08), '#6a7a5a', o), -12, 0.5, 8 - i * 1.6);
  // sailors (simple figures, light blue shirts, white caps)
  const sailors = []; const R = rng(91);
  for (let i = 0; i < 14; i++) { const e = makeExtra(300 + i, { coat: R() < 0.6 ? '#8aa6c8' : '#dcdcd4', trousers: '#2a3a5a', hair: '#2a2426', hat: '#f2f0ea' }); e.position.set(-9 + (i % 7) * 3.2 + R(), 0, 6 + Math.floor(i / 7) * 3.5 + R()); e.rotation.y = Math.PI + (R() - 0.5) * 0.8; g.add(e); sailors.push(e); }
  g.userData = { heli, sailors, isl };
  return g;
}
