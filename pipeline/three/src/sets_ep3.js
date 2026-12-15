// 3D toon sets for Day 3 (Violet Jessop: Olympic 1911, Titanic 1912, Britannic 1916). Owner rule: no empty
// backgrounds, every set dressed in depth. Generic 1910s liners drawn in code (no logos, no company flags).
// Reusable pieces (ocean, liner, warship, lifeboat, iceberg, gulls, star dome) are exported for later episodes.
// No faces in clouds or skies. No victims shown: only living, calm people.
import * as THREE from 'three';
import { rng, canvas } from './draw.js';
import { part, texFrom, layerMaterial, SCENE_U } from './layer.js';
import { tmesh, G, rbox, LIGHT_U } from './toon.js';
import { TEX, texPart } from './textures.js';
import { makeExtra } from './sets_ep2.js';
import { cloud3d } from './sets3d.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function put(parent, obj, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.set(sx, sy, sz); parent.add(obj); return obj;
}
const glow = (col, op = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op, depthWrite: op >= 1 });
export function txt(c, s, x, y, size, color = '#1a1720', font = '900 100px Poppins', align = 'center') {
  c.save(); c.translate(x, y); c.scale(size / 100, -size / 100);
  c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore();
}
function gable(w, wallH, h, d) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, wallH); s.lineTo(0, wallH + h); s.lineTo(-w / 2, wallH); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
const SKIN = '#f0c3a0';

// ---------- stylised ocean: swell in the vertex shader, painted wave strokes, fog to the horizon ----------
export function makeOcean(size = 6000, seg = 220) {
  const u = { uTime: { value: 0 }, uDeep: { value: new THREE.Color('#2a5d78') }, uShallow: { value: new THREE.Color('#4b8aa6') }, uHi: { value: new THREE.Color('#8cc3d6') }, uFoam: { value: new THREE.Color('#eef6f6') }, uAmp: { value: 1 }, uHoles: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 1, 0)) }, uHoleSize: { value: Array.from({ length: 8 }, () => new THREE.Vector2(0, 0)) }, uHoleN: { value: 0 }, ...SCENE_U };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: `uniform float uTime, uAmp; varying vec3 vW; varying float vDist;
      void main(){ vec4 w = modelMatrix * vec4(position,1.0);
        float t = uTime;
        w.y += uAmp * (0.35*sin(w.x*0.045 + t*0.8) + 0.28*sin(w.z*0.06 - t*0.65) + 0.1*sin((w.x+w.z)*0.21 + t*1.7));
        vW = w.xyz; vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uTime, uFlash; uniform vec3 uDeep, uShallow, uHi, uFoam, uFogColor, uGlobalTint; uniform float uFogDensity; uniform vec4 uHoles[8]; uniform vec2 uHoleSize[8]; uniform int uHoleN;
      varying vec3 vW; varying float vDist;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){
        vec2 p = vW.xz; float t = uTime;
        // floating boats: no water inside the hull, a thin foam ring where the hull meets the sea
        float ring = 0.0;
        for (int i = 0; i < 8; i++) { if (i >= uHoleN) break;
          vec2 d = p - uHoles[i].xy; vec2 l = vec2(d.x*uHoles[i].z - d.y*uHoles[i].w, d.x*uHoles[i].w + d.y*uHoles[i].z) / uHoleSize[i];
          float r = length(l); if (r < 1.0) discard; ring = max(ring, 1.0 - smoothstep(1.0, 1.22, r)); }
        float m = n(p*0.02 + t*0.02);
        vec3 col = mix(uDeep, uShallow, smoothstep(0.3, 0.8, m));
        // painted wave strokes at two scales (fade with distance so the horizon stays calm)
        float fadeN = 1.0 - smoothstep(30.0, 140.0, vDist), fadeF = 1.0 - smoothstep(200.0, 900.0, vDist);
        vec2 q = p*0.55 + vec2(t*0.25, t*0.1);
        float s1 = n(vec2(q.x*0.6, q.y*3.0) + n(q*0.4)*3.0);
        col = mix(col, uHi, smoothstep(0.78, 0.84, s1) * fadeN * 0.85);
        vec2 q2 = p*0.06 + vec2(t*0.03, 0.0);
        float s2 = n(vec2(q2.x*0.6, q2.y*3.0) + n(q2*0.5)*3.0);
        col = mix(col, uHi, smoothstep(0.8, 0.86, s2) * fadeF * 0.6);
        col = mix(col, uFoam, smoothstep(0.93, 0.97, s1) * fadeN * 0.8);
        col = mix(col, uFoam, ring * 0.85);
        col *= uGlobalTint;
        float f = 1.0 - exp(-pow(vDist * uFogDensity, 1.4));
        col = mix(col, uFogColor, clamp(f, 0.0, 1.0));
        col = mix(col, vec3(1.0,0.98,0.95), uFlash*0.8);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat); m.userData.u = u;
  m.userData.preset = (k) => {
    const P = { day: ['#2a5d78', '#4b8aa6', '#8cc3d6', '#eef6f6'], night: ['#08131f', '#0f2233', '#2a4a66', '#7f9fb6'], dawn: ['#3a4f6e', '#6a7f9a', '#e8b8a0', '#f6e6dc'],
      aegean: ['#1f6f8f', '#2f9ab0', '#8fd6dc', '#f2fbfa'] }[k];
    u.uDeep.value.set(P[0]); u.uShallow.value.set(P[1]); u.uHi.value.set(P[2]); u.uFoam.value.set(P[3]);
  };
  return m;
}
// Float a boat on an ocean: rides the swell with the gunwale well above water, and the ocean gets a hole (no water
// inside the open hull) plus a foam ring. Call oceanHoles(ocean, boats) once per frame after placing the boats.
export function floatBoat(b, x, z, ry, t, amp = 1) {
  b.visible = true; const y = seaY(x, z, t, amp);
  const pitch = (seaY(x + Math.sin(ry) * 3, z + Math.cos(ry) * 3, t, amp) - seaY(x - Math.sin(ry) * 3, z - Math.cos(ry) * 3, t, amp)) / 6;
  b.position.set(x, y + 0.08, z); b.rotation.set(-Math.atan(pitch) * 0.8 + Math.sin(t * 0.9 + x) * 0.02, ry, Math.sin(t * 1.1 + z) * 0.04); b.updateMatrixWorld(true);
}
export function oceanHoles(ocean, boats) {
  const u = ocean.userData.u; let n = 0;
  for (const b of boats) { if (!b.visible || n >= 8 || !b.userData.beam) continue; const p = b.getWorldPosition(new THREE.Vector3());
    const ry = b.rotation.y, sc = b.scale.x; u.uHoles.value[n].set(p.x, p.z, Math.cos(ry), Math.sin(ry)); u.uHoleSize.value[n].set(b.userData.beam * 0.5 * 0.7 * sc, b.userData.len * 0.5 * 0.7 * sc); n++; }
  u.uHoleN.value = n;
}
// height of the swell at (x, z) (same formula as the shader) so boats ride on it
export function seaY(x, z, t, amp = 1) { return amp * (0.35 * Math.sin(x * 0.045 + t * 0.8) + 0.28 * Math.sin(z * 0.06 - t * 0.65) + 0.1 * Math.sin((x + z) * 0.21 + t * 1.7)); }

// ---------- star dome (points) for night skies; never faces, just stars ----------
export function makeStars(n = 2200, r = 1400, seed = 5) {
  const R = rng(seed), pos = [], col = [];
  for (let i = 0; i < n; i++) { const a = R() * Math.PI * 2, y = 0.04 + Math.pow(R(), 0.7) * 0.96; const s = Math.sqrt(1 - y * y); pos.push(Math.cos(a) * s * r, y * r, Math.sin(a) * s * r); const b = 0.55 + R() * 0.45; col.push(b, b * (0.92 + R() * 0.08), b * (0.8 + R() * 0.2)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: false, vertexColors: true, depthWrite: false }));
  p.renderOrder = -9; return p;
}

// ---------- a 1910s four-funnel ocean liner, real size (about 270 m), bow toward -z, waterline y = 0 ----------
// opts: hull 'black' | 'white' (hospital ship: green band + red crosses), funnel colours, ol = outline scale.
// userData: setNight(b) lights the portholes, props[] (spin them), stern (pivot for raising the stern).
export function makeLiner({ L = 270, B = 28, hull = 'black', funnel = '#c9963f', top = '#1a1720', funnels = 4, ol = 6, fog = 0.6, hospital = false, seed = 1 } = {}) {
  const g = new THREE.Group(), R = rng(seed);
  const hullCol = hull === 'white' ? '#eeeae0' : '#1d1f24', sup = '#f2efe6';
  // plan-view outline (x across, z along); pointed bow at -z, rounded counter stern at +z
  const shape = new THREE.Shape();
  const half = B / 2, bz = -L / 2, sz = L / 2;
  shape.moveTo(0, bz);
  shape.bezierCurveTo(half * 0.55, bz + L * 0.05, half, bz + L * 0.14, half, bz + L * 0.24);
  shape.lineTo(half, sz - L * 0.12);
  shape.bezierCurveTo(half, sz - L * 0.03, half * 0.55, sz, 0, sz);
  shape.bezierCurveTo(-half * 0.55, sz, -half, sz - L * 0.03, -half, sz - L * 0.12);
  shape.lineTo(-half, bz + L * 0.24);
  shape.bezierCurveTo(-half, bz + L * 0.14, -half * 0.55, bz + L * 0.05, 0, bz);
  const slab = (y0, y1, col, scale = 1) => { const geo = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false, curveSegments: 18 }); geo.rotateX(Math.PI / 2); geo.translate(0, y1, 0); geo.scale(scale, 1, scale); return put(g, tmesh(geo, col, { outline: ol, fog }), 0, 0, 0); };
  slab(-11, 0.2, '#8a2f2a', 0.96);           // red below the waterline
  slab(0.2, 16, hullCol);                     // main hull
  if (hull === 'white') slab(7, 9, '#3f8a4f', 1.004); // hospital ship green band
  else slab(15.2, 16.0, '#d8b04a', 1.004);    // thin gold line under the deck edge
  // hull sides: porthole strips (canvas), lit at night
  const sideL = L * 0.62;
  const sides = [];
  for (const s of [-1, 1]) {
    const p = part(-sideL / 2, 0, sideL / 2, 16, 14, () => {}, { fog });
    p.rotation.y = s * Math.PI / 2; p.position.set(s * (half + 0.06), 8, 0.02 * L); g.add(p); sides.push(p);
  }
  const drawSide = (night) => (c) => {
    c.clearRect(-sideL / 2, 0, sideL, 16);
    for (const [y, gap] of [[4.2, 2.2], [7.2, 1.9], [10.4, 1.9], [13.2, 2.4]]) for (let x = -sideL / 2 + 3; x < sideL / 2 - 3; x += gap) { if (hull === 'white' && y > 6.5 && y < 9.6) continue; c.fillStyle = night && R() < 0.85 ? '#ffd88a' : hull === 'white' ? '#5a646a' : '#3a3d44'; c.beginPath(); c.arc(x, y, 0.28, 0, 7); c.fill(); }
    if (hospital) for (const x of [-sideL * 0.28, sideL * 0.28]) { c.fillStyle = '#c8322c'; c.fillRect(x - 4, 8 - 1.1, 8, 2.2); c.fillRect(x - 1.1, 8 - 4, 2.2, 8); }
  };
  const setNight = (b) => sides.forEach((p) => p.userData.redraw(drawSide(b)));
  setNight(false);
  // superstructure decks (white), stepped back from the ends
  const deck = (y, h, len, w, z, col = sup) => put(g, tmesh(rbox(w, h, len, 0.4), col, { outline: ol * 0.8, fog }), 0, y + h / 2, z);
  deck(16, 3, L * 0.62, B - 2, -L * 0.02);
  deck(19, 2.8, L * 0.5, B - 5, -L * 0.04);
  deck(21.8, 2.6, L * 0.36, B - 8, -L * 0.08);
  // window rows on the decks
  for (const s of [-1, 1]) for (const [y, w, len, z] of [[17.5, B - 2, L * 0.6, -L * 0.02], [20.4, B - 5, L * 0.48, -L * 0.04], [23.1, B - 8, L * 0.34, -L * 0.08]]) {
    const p = part(-len / 2, -0.5, len / 2, 0.5, 10, (c) => { for (let x = -len / 2 + 1; x < len / 2 - 1; x += 1.4) { c.fillStyle = '#3a4048'; c.fillRect(x, -0.35, 0.8, 0.7); } }, { fog });
    p.rotation.y = s * Math.PI / 2; p.position.set(s * (w / 2 + 0.05), y, z); g.add(p);
  }
  // bridge + wheelhouse at the front of the top deck
  put(g, tmesh(rbox(B - 4, 2.4, 6, 0.3), sup, { outline: ol * 0.8, fog }), 0, 25.6, -L * 0.24);
  put(g, tmesh(G.box(B + 2, 0.4, 3), sup, { outline: ol * 0.6, fog }), 0, 24.4, -L * 0.255);
  // lifeboats along the boat deck edges + davits
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) {
    const z = -L * 0.22 + i * (i < 4 ? 9 : 9) + (i >= 4 ? L * 0.22 : 0);
    put(g, tmesh(G.capsule(1.1, 6.5), '#f4efe6', { outline: ol * 0.5, fog }), s * (B / 2 - 3.5), 23.2, z, Math.PI / 2, 0, 0, 1, 1, 0.75);
    for (const dz of [-3.6, 3.6]) put(g, tmesh(G.cyl(0.18, 0.18, 4, 6), '#f2efe6', { outline: ol * 0.3, fog }), s * (B / 2 - 2.2), 23.5, z + dz, 0, 0, s * 0.35);
  }
  // funnels: elliptical, raked back, with a black top band + ventilators
  const fz = [-L * 0.17, -L * 0.06, L * 0.05, L * 0.16].slice(0, funnels);
  const fs = [];
  fz.forEach((z, i) => {
    const f = new THREE.Group(); f.position.set(0, 24, z); f.rotation.x = 0.08; g.add(f);
    put(f, tmesh(G.cyl(3.4, 3.6, 20, 28), funnel, { outline: ol, fog }), 0, 10, 0, 0, 0, 0, 0.8, 1, 1);
    put(f, tmesh(G.cyl(3.45, 3.45, 4.5, 28), top, { outline: ol * 0.6, fog }), 0, 18, 0, 0, 0, 0, 0.8, 1, 1);
    if (hospital) put(f, tmesh(G.box(0.2, 0.2, 0.2), funnel, { outline: 0 }), 0, 0, 0);
    put(g, tmesh(G.cyl(0.5, 0.5, 4, 10), sup, { outline: ol * 0.3, fog }), 5, 26, z + 6);
    put(g, tmesh(G.sphere(0.9, 12, 8), sup, { outline: ol * 0.3, fog }), 5, 28.2, z + 6.4, 0.6);
    fs.push(f);
  });
  // masts + rigging lines
  const mastF = put(g, tmesh(G.cyl(0.45, 0.6, 50, 10), '#b89060', { outline: ol * 0.4, fog }), 0, 35, -L * 0.36, 0.06);
  const mastA = put(g, tmesh(G.cyl(0.45, 0.6, 46, 10), '#b89060', { outline: ol * 0.4, fog }), 0, 33, L * 0.3, 0.06);
  const lp = [V(0, 2, -L / 2 + 2), V(0, 58, -L * 0.37), V(0, 58, -L * 0.37), V(0, 54, L * 0.29), V(0, 54, L * 0.29), V(0, 10, L / 2 - 4)];
  const lineG = new THREE.BufferGeometry().setFromPoints(lp); g.add(new THREE.LineSegments(lineG, new THREE.LineBasicMaterial({ color: '#2a2426' })));
  // forecastle + well deck details, cranes, stern rail
  put(g, tmesh(G.box(B - 6, 1.5, L * 0.1), sup, { outline: ol * 0.5, fog }), 0, 16.7, -L * 0.42);
  for (const z of [-L * 0.33, L * 0.33]) put(g, tmesh(G.cyl(0.3, 0.3, 9, 6), '#b89060', { outline: ol * 0.3, fog }), 3, 20, z, 0, 0, 0.6);
  // propellers + rudder at the stern (under water unless the stern lifts)
  const props = [];
  for (const [x, z, n, r] of [[-7, L / 2 - 16, 3, 3.6], [7, L / 2 - 16, 3, 3.6], [0, L / 2 - 6, 4, 2.6]]) {
    const pg = new THREE.Group(); pg.position.set(x, -12.6, z); g.add(pg);
    put(pg, tmesh(G.cyl(0.7, 0.5, 2.2, 12), '#b0874a', { outline: ol * 0.4, fog }), 0, 0, 0, Math.PI / 2);
    for (let k = 0; k < n; k++) { const b = new THREE.Group(); b.rotation.z = k * Math.PI * 2 / n; pg.add(b); put(b, tmesh(G.sphere(1, 16, 10), '#c9a05a', { outline: ol * 0.4, fog }), 0, r * 0.55, 0, 0.5, 0, 0, 0.5, r * 0.55, 0.12); }
    put(g, tmesh(G.cyl(0.4, 0.4, Math.abs(z - (L / 2 - 30)) + 4, 8), '#7a3a2a', { outline: ol * 0.3, fog }), x, -11.8, z - 6, Math.PI / 2);
    props.push(pg);
  }
  put(g, tmesh(G.box(0.8, 10, 6), '#8a2f2a', { outline: ol * 0.4, fog }), 0, -9, L / 2 - 2);
  g.userData = { setNight, props, funnels: fs, L, B, sides };
  return g;
}

// ---------- 1911 armoured cruiser (grey, ram bow, 2 funnels), about 110 m, bow toward -z ----------
export function makeWarship({ L = 110, B = 18, ol = 5, fog = 0.6 } = {}) {
  const g = new THREE.Group(), grey = '#8a9196', dark = '#5e656b';
  const s = new THREE.Shape(); const h = B / 2;
  s.moveTo(0, -L / 2); s.bezierCurveTo(h * 0.7, -L / 2 + 6, h, -L * 0.3, h, -L * 0.15); s.lineTo(h, L * 0.35); s.bezierCurveTo(h, L * 0.48, h * 0.4, L / 2, 0, L / 2); s.bezierCurveTo(-h * 0.4, L / 2, -h, L * 0.48, -h, L * 0.35); s.lineTo(-h, -L * 0.15); s.bezierCurveTo(-h, -L * 0.3, -h * 0.7, -L / 2 + 6, 0, -L / 2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 17, bevelEnabled: false, curveSegments: 14 }); geo.rotateX(Math.PI / 2); geo.translate(0, 8, 0);
  put(g, tmesh(geo, grey, { outline: ol, fog }), 0, 0, 0);
  // ram bow below the water line, pushed forward
  put(g, tmesh(G.cyl(0, 2.2, 9, 10), dark, { outline: ol * 0.6, fog }), 0, -2, -L / 2 - 2, -Math.PI / 2);
  put(g, tmesh(rbox(B - 6, 3, L * 0.4, 0.3), grey, { outline: ol * 0.8, fog }), 0, 9.5, -L * 0.02);
  put(g, tmesh(rbox(8, 3, 8, 0.3), grey, { outline: ol * 0.8, fog }), 0, 12.5, -L * 0.2);
  for (const z of [-L * 0.06, L * 0.08]) { put(g, tmesh(G.cyl(1.8, 2, 13, 18), grey, { outline: ol, fog }), 0, 16, z, 0.05); put(g, tmesh(G.cyl(1.85, 1.85, 2, 18), '#2a2426', { outline: ol * 0.5, fog }), 0, 22, z + 0.3, 0.05); }
  for (const z of [-L * 0.36, L * 0.36]) { const tr = new THREE.Group(); tr.position.set(0, 9.4, z); g.add(tr); put(tr, tmesh(G.cyl(2.6, 3, 2.4, 16), dark, { outline: ol * 0.6, fog }), 0, 0, 0); put(tr, tmesh(G.cyl(0.35, 0.35, 8, 8), dark, { outline: ol * 0.4, fog }), 0, 0.4, z < 0 ? -4 : 4, Math.PI / 2); }
  for (const s2 of [-1, 1]) for (let i = 0; i < 5; i++) put(g, tmesh(G.cyl(0.25, 0.25, 4, 6), dark, { outline: ol * 0.3, fog }), s2 * (h + 0.6), 6, -L * 0.2 + i * 10, Math.PI / 2, 0, 0, 1, 1, 1);
  put(g, tmesh(G.cyl(0.35, 0.45, 30, 8), '#7a6a50', { outline: ol * 0.4, fog }), 0, 22, -L * 0.24);
  put(g, tmesh(G.cyl(0.35, 0.45, 26, 8), '#7a6a50', { outline: ol * 0.4, fog }), 0, 20, L * 0.28);
  // bow damage (shown after the collision)
  const dent = put(g, tmesh(G.sphere(2.2, 10, 8), '#3a3a3e', { outline: ol * 0.4, fog }), 0, 4, -L / 2 + 2, 0, 0, 0, 1.2, 1.2, 0.7); dent.visible = false;
  g.userData = { dent, L };
  return g;
}

// ---------- iceberg: jagged faceted ice, white with pale blue facets ----------
// QA 2026-12-15 (additive): a real-size iceberg, the makeBerg approach of sets_ep15.js. makeIceberg above scales its
// lumps by 1 (size only moves them), so its pieces are pebble-size; Day 3 uses this one instead.
export function makeBigBerg(seed = 5, size = 30, ol = 4) {
  const g = new THREE.Group(), R = rng(seed);
  const lump = (sx, sy, sz, x, y, z, col) => {
    const geo = new THREE.IcosahedronGeometry(1, 1); const p = geo.attributes.position; const sd = R() * 100;
    const h = (x, y, z) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + sd) * 43758.5453; return v - Math.floor(v); };
    for (let k = 0; k < p.count; k++) { const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k); const f = 0.8 + h(+X.toFixed(3), +Y.toFixed(3), +Z.toFixed(3)) * 0.4; p.setXYZ(k, X * f, Y * f * (Y > 0 ? 1 : 0.6), Z * f); }
    geo.computeVertexNormals();
    put(g, tmesh(geo, col, { outline: ol, fog: 0.5, flat: 0 }), x, y, z, R() * 0.2, R() * 3, R() * 0.2, sx, sy, sz);
  };
  lump(size * 0.55, size, size * 0.45, 0, 0, 0, '#f4fafc');
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + R(); const r = size * (0.35 + R() * 0.3); const h = size * (0.25 + R() * 0.35); lump(h * 0.9, h, h * 0.8, Math.cos(a) * r, 0, Math.sin(a) * r * 0.7, i % 3 === 2 ? '#cfe6f0' : '#eef7fa'); }
  return g;
}

export function makeIceberg(seed = 3, size = 40, ol = 5) {
  const g = new THREE.Group(), R = rng(seed);
  for (let i = 0; i < 9; i++) {
    const geo = new THREE.IcosahedronGeometry(1, 1); const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (0.8 + R() * 0.4), p.getY(k) * (0.8 + R() * 0.4), p.getZ(k) * (0.8 + R() * 0.4));
    geo.computeVertexNormals();
    const s = size * (i === 0 ? 0.55 : 0.2 + R() * 0.3);
    put(g, tmesh(geo, i % 3 === 2 ? '#cfe6f0' : '#f4fafc', { outline: ol, fog: 0.5, flat: 0 }), (R() - 0.5) * size * 0.8, s * (i === 0 ? 0.6 : 0.3 + R() * 0.5), (R() - 0.5) * size * 0.6, R(), R() * 3, R(), 1, i === 0 ? 1.5 : 1 + R(), 1);
  }
  put(g, tmesh(G.cyl(size * 0.75, size * 0.9, size * 0.6, 10), '#9fd0dc', { outline: 0, fog: 0.5 }), 0, -size * 0.3, 0);
  return g;
}

// ---------- wooden lifeboat (about 9 m) with thwarts, oars, a lantern; rows of seated extras ----------
export function makeLifeboat({ len = 9, beam = 2.4, ol = 0.8, people = 6, seed = 4, lantern = true, coats = null } = {}) {
  const g = new THREE.Group(), R = rng(seed);
  const hullGeo = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  put(g, tmesh(hullGeo, '#f4efe6', { outline: ol, side: THREE.DoubleSide }), 0, 0.55, 0, 0, 0, 0, beam / 2, 0.9, len / 2);
  put(g, tmesh(G.torus(1, 0.05), '#9a6a3e', { outline: ol * 0.5 }), 0, 0.56, 0, Math.PI / 2, 0, 0, beam / 2, len / 2, 1);
  put(g, tmesh(G.box(beam * 0.7, 0.04, len * 0.8), '#8a5a3c', { outline: 0 }), 0, 0.05, 0);
  const seats = [];
  for (let i = 0; i < 5; i++) { const z = -len * 0.34 + i * len * 0.17; const w = beam * (0.9 - Math.abs(i - 2) * 0.1); put(g, tmesh(G.box(w, 0.06, 0.25), '#a8784a', { outline: ol * 0.4 }), 0, 0.38, z); seats.push(z); }
  const oars = [];
  for (const s of [-1, 1]) for (const z of [-len * 0.15, len * 0.12]) { const o = new THREE.Group(); o.position.set(s * beam * 0.45, 0.6, z); g.add(o); put(o, tmesh(G.cyl(0.03, 0.03, 3.4, 6), '#c9a273', { outline: ol * 0.3 }), s * 1.4, 0, 0, 0, 0, Math.PI / 2 + s * 0.25); put(o, tmesh(G.box(0.5, 0.03, 0.16), '#c9a273', { outline: ol * 0.3 }), s * 2.9, -0.35, 0, 0, 0, s * 0.25); oars.push(o); }
  let lamp = null;
  if (lantern) { lamp = new THREE.Group(); lamp.position.set(0, 0.5, len * 0.42); g.add(lamp); put(lamp, tmesh(G.cyl(0.02, 0.02, 1.2, 6), '#3a2a22', { outline: 0 }), 0, 0.6, 0); put(lamp, tmesh(G.box(0.16, 0.22, 0.16), '#2a2226', { outline: 0.3 }), 0, 1.25, 0); const bulb = new THREE.Mesh(G.sphere(0.07, 10, 8), glow('#ffd88a')); bulb.position.set(0, 1.25, 0); lamp.add(bulb); const halo = new THREE.Mesh(G.sphere(0.5, 12, 8), glow('#ffcf7a', 0.18)); halo.position.set(0, 1.25, 0); lamp.add(halo); }
  const ex = [];
  const C = coats || ['#5a4a6a', '#6b5a4a', '#3d5a45', '#7c5a48', '#56606b', '#8a6a3a', '#4a5a6e', '#6a3a4a'];
  for (let i = 0; i < people; i++) {
    const e = makeExtra(seed * 31 + i, { coat: C[i % C.length], hair: R() < 0.5 ? '#3a2219' : '#6a4a2a', hat: R() < 0.35 ? '#2a2a36' : null });
    const zi = 1 + (i % 3); const s = i % 2 ? 1 : -1;
    e.position.set(s * beam * 0.22, 0.1 + 0.36, seats[zi] + 0.15); e.rotation.y = (i % 4 === 0 ? Math.PI : 0) + (R() - 0.5) * 0.4; e.userData.sit(); e.scale.setScalar(0.95); g.add(e); ex.push(e);
  }
  g.userData = { oars, ex, lamp, seats, len, beam };
  g.userData.row = (t, amt = 1) => oars.forEach((o, i) => { o.rotation.x = Math.sin(t * 2.2) * 0.5 * amt; o.rotation.y = (i < 2 ? -1 : 1) * Math.sin(t * 2.2 + 1.2) * 0.25 * amt; });
  return g;
}

// ---------- gulls (simple V wings), flap + circle ----------
export function makeGulls(n = 8, seed = 7, ol = 0.5) {
  const g = new THREE.Group(), R = rng(seed), birds = [];
  for (let i = 0; i < n; i++) {
    const b = new THREE.Group(); g.add(b);
    put(b, tmesh(G.capsule(0.12, 0.35), '#f4f4f0', { outline: ol }), 0, 0, 0, Math.PI / 2);
    const w = []; for (const s of [-1, 1]) { const wg = new THREE.Group(); b.add(wg); put(wg, tmesh(G.box(0.7, 0.03, 0.22), '#e9e9e4', { outline: ol }), s * 0.38, 0, 0); put(wg, tmesh(G.box(0.25, 0.031, 0.2), '#3a3a40', { outline: 0 }), s * 0.66, 0.002, 0); w.push(wg); }
    b.userData = { w, ph: R() * 6, r: 6 + R() * 12, h: R() * 6, sp: 0.3 + R() * 0.3 }; birds.push(b);
  }
  g.userData.update = (t, c = V(0, 0, 0)) => birds.forEach((b) => { const a = t * b.userData.sp + b.userData.ph; b.position.set(c.x + Math.cos(a) * b.userData.r, c.y + b.userData.h + Math.sin(t * 0.7 + b.userData.ph) * 0.8, c.z + Math.sin(a) * b.userData.r); b.rotation.y = -a; const f = Math.sin(t * 7 + b.userData.ph) * 0.5; b.userData.w[0].rotation.z = f; b.userData.w[1].rotation.z = -f; });
  return g;
}

// ---------- Aegean islands: low rocky hills with scrub and a white chapel ----------
function island(seed, size, ol = 6) {
  const g = new THREE.Group(), R = rng(seed);
  for (let i = 0; i < 6; i++) put(g, tmesh(G.sphere(1, 14, 10), i % 2 ? '#b59a6a' : '#9c8a5e', { outline: ol, fog: 0.8 }), (R() - 0.5) * size, -size * 0.12, (R() - 0.5) * size * 0.5, 0, R() * 3, 0, size * (0.3 + R() * 0.3), size * (0.12 + R() * 0.16), size * (0.25 + R() * 0.2));
  for (let i = 0; i < 14; i++) put(g, tmesh(G.sphere(1, 8, 6), '#6f7a45', { outline: 0, fog: 0.8 }), (R() - 0.5) * size * 0.8, size * 0.02, (R() - 0.5) * size * 0.3, 0, 0, 0, size * 0.05, size * 0.03, size * 0.05);
  return g;
}

// ===================== THE OCEAN SET (all the ship shots at real scale) =====================
export function makeSeaSet() {
  const g = new THREE.Group();
  const ocean = makeOcean(); g.add(ocean);
  const stars = makeStars(); g.add(stars);
  const clouds = new THREE.Group(); g.add(clouds);
  for (let i = 0; i < 22; i++) { const c = cloud3d(4100 + i, { outline: 10, fog: 0.4, puffs: 7 }); const a = i * 0.9; const d = 900 + (i % 5) * 120; c.scale.setScalar(90 + (i % 4) * 40); c.position.set(Math.cos(a) * d, 160 + (i % 3) * 60, Math.sin(a) * d); clouds.add(c); }
  const liner = makeLiner({ hull: 'black' }); g.add(liner);
  const hospital = makeLiner({ hull: 'white', funnel: '#c9963f', top: '#c9963f', hospital: true, seed: 3 }); g.add(hospital);
  const warship = makeWarship(); g.add(warship);
  const rescue = makeLiner({ L: 165, B: 20, funnels: 1, funnel: '#c0482c', top: '#1a1720', seed: 9 }); g.add(rescue);
  const bergs = new THREE.Group(); g.add(bergs);
  const berg = makeIceberg(3, 40); bergs.add(berg);
  for (let i = 0; i < 7; i++) { const b = makeIceberg(10 + i, 12 + (i % 3) * 10, 4); const a = i * 0.8 + 0.4; b.position.set(Math.cos(a) * (500 + i * 90), 0, -Math.sin(a) * (500 + i * 90)); bergs.add(b); }
  const isles = new THREE.Group(); g.add(isles);
  for (let i = 0; i < 6; i++) { const s = island(200 + i, 220 + (i % 3) * 120); const a = -0.6 + i * 0.55; s.position.set(Math.sin(a) * (900 + (i % 2) * 400), 0, -Math.cos(a) * (900 + (i % 2) * 400)); isles.add(s); }
  // tugs + small boats around the ships in daylight
  const tugs = new THREE.Group(); g.add(tugs);
  for (let i = 0; i < 3; i++) { const t = makeLiner({ L: 30, B: 7, funnels: 1, funnel: '#1a1720', top: '#c0482c', ol: 2, seed: 20 + i }); t.scale.setScalar(1); tugs.add(t); }
  // the lifeboats (several, for night + dawn + Britannic)
  const boats = []; for (let i = 0; i < 6; i++) { const b = makeLifeboat({ people: i === 0 ? 5 : 7, seed: 40 + i, lantern: i < 3 }); g.add(b); boats.push(b); }
  const gulls = makeGulls(10); g.add(gulls);
  // collision splash / mine water column: white puffs
  const splash = new THREE.Group(); g.add(splash);
  for (let i = 0; i < 18; i++) { const m = tmesh(G.sphere(1, 14, 10), i % 4 ? '#f4fafc' : '#cfe6f0', { outline: 2, fog: 0.4 }); m.userData.o = V(Math.random() - 0.5, Math.random() * 1.4, Math.random() - 0.5); splash.add(m); }
  // the mine (a spiked ball on a chain) + a wake behind the moving ship
  const mine = new THREE.Group(); g.add(mine);
  put(mine, tmesh(G.sphere(1, 18, 14), '#2a2a2e', { outline: 1.2 }), 0, 0, 0);
  for (let i = 0; i < 10; i++) { const a = i * 2.4, b2 = Math.acos(1 - 2 * (i + 0.5) / 10); const d = V(Math.sin(b2) * Math.cos(a), Math.cos(b2), Math.sin(b2) * Math.sin(a)); const sp = put(mine, tmesh(G.cyl(0.08, 0.12, 0.5, 6), '#2a2a2e', { outline: 0.5 }), d.x * 1.1, d.y * 1.1, d.z * 1.1); sp.lookAt(d.clone().multiplyScalar(3)); sp.rotateX(Math.PI / 2); }
  const wake = new THREE.Group(); g.add(wake);
  for (let i = 0; i < 14; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glow('#eef6f6', 0.55)); w.rotation.x = -Math.PI / 2; w.position.set((i % 2 ? 1 : -1) * (6 + i * 1.6), 0.35, 140 + i * 18); w.scale.set(5 + i, 22, 1); w.rotation.z = (i % 2 ? 1 : -1) * 0.25; wake.add(w); }
  const hole = put(liner, tmesh(G.sphere(1, 12, 8), '#0c0c10', { outline: 1 }), 14.2, 6, 95, 0, 0, 0, 0.8, 4.5, 6); hole.visible = false;
  return { group: g, ocean, stars, clouds, liner, hospital, warship, rescue, berg, bergs, isles, tugs, boats, gulls, splash, mine, wake, hole };
}

// ===================== BOAT DECK (human scale): deckhouse wall, rail, lifeboat on davits, funnel base =====================
export function makeDeck() {
  const g = new THREE.Group();
  const floor = texPart('woodFloor', -12, -6, 12, 6, 50, { tone: 'teak', plank: 0.16, len: 4, caulk: '#2a2420' }, { fog: 0.6 }); floor.rotation.x = -Math.PI / 2; g.add(floor);
  // deckhouse wall on the inboard side (x < 0) with windows + doors
  const wall = part(-12, 0, 12, 3.2, 50, (c) => { c.fillStyle = '#f2efe6'; c.fillRect(-12, 0, 24, 3.2); c.fillStyle = '#d9d3c4'; for (let x = -12; x < 12; x += 0.6) c.fillRect(x, 0, 0.03, 3.2); for (let x = -11; x < 12; x += 3) { c.fillStyle = '#7a5a3a'; c.fillRect(x, 1.2, 1.4, 1.1); c.fillStyle = '#3d4650'; c.fillRect(x + 0.1, 1.3, 1.2, 0.9); c.fillStyle = 'rgba(255,220,150,0.7)'; c.fillRect(x + 0.15, 1.35, 0.5, 0.8); } c.fillStyle = '#7a5a3a'; c.fillRect(2.6, 0, 1.1, 2.2); c.fillStyle = '#5d3a27'; c.fillRect(2.7, 0.05, 0.9, 2.05); }, { fog: 0.6 });
  wall.rotation.y = Math.PI / 2; wall.position.set(-4.5, 1.6, 0); g.add(wall);
  put(g, tmesh(G.box(0.3, 0.3, 24), '#f2efe6', { outline: 1 }), -4.4, 3.3, 0);
  // rail on the sea side (x = +4) with posts
  for (let z = -12; z <= 12; z += 1.2) put(g, tmesh(G.cyl(0.03, 0.03, 1.1, 6), '#f2efe6', { outline: 0.4 }), 4, 0.55, z);
  for (const y of [0.45, 1.1]) put(g, tmesh(G.box(0.06, 0.06, 24), y > 1 ? '#9a6a3e' : '#f2efe6', { outline: 0.4 }), 4, y, 0);
  // lifeboats hanging in davits over the rail
  const davBoats = [];
  for (const z of [-7, 2.5, 12]) {
    for (const dz of [-3.6, 3.6]) { const d = new THREE.Group(); d.position.set(3.4, 0, z + dz); g.add(d); put(d, tmesh(G.cyl(0.08, 0.1, 3.2, 8), '#f2efe6', { outline: 0.5 }), 0, 1.6, 0); put(d, tmesh(G.torus(0.6, 0.08, Math.PI / 2), '#f2efe6', { outline: 0.5 }), 0.6, 3.2, 0, 0, 0, 0); }
    const b = makeLifeboat({ people: 0, seed: 60 + z, lantern: false }); b.position.set(5.2, 1.0, z); g.add(b); davBoats.push(b);
  }
  // funnel base, ventilators, benches, deck chairs, lamps, a life ring
  put(g, tmesh(G.cyl(3.2, 3.4, 12, 28), '#c9963f', { outline: 2 }), -9, 6, -4, 0, 0, 0, 0.8, 1, 1);
  for (const [x, z] of [[-2.5, -9], [-3, 7], [-1.6, 10.5]]) { put(g, tmesh(G.cyl(0.35, 0.35, 1.8, 14), '#f2efe6', { outline: 0.8 }), x, 0.9, z); put(g, tmesh(G.sphere(0.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#f2efe6', { outline: 0.8, side: THREE.DoubleSide }), x, 1.9, z + 0.2, -1.2); put(g, new THREE.Mesh(G.cyl(0.4, 0.4, 0.02, 14), glow('#2a2426')), x, 2.0, z + 0.55, -1.2 + Math.PI / 2); }
  for (const z of [-3.5, 5]) { put(g, tmesh(rbox(1.6, 0.08, 0.45, 0.02), '#9a6a3e', { outline: 0.5 }), -3.9, 0.45, z, 0, Math.PI / 2, 0); put(g, tmesh(rbox(1.6, 0.4, 0.06, 0.02), '#9a6a3e', { outline: 0.5 }), -4.2, 0.75, z, 0, Math.PI / 2, 0); }
  for (let i = 0; i < 3; i++) { const z = -1 + i * 0.9; put(g, tmesh(G.box(0.6, 0.06, 1.4), '#c9a273', { outline: 0.5 }), -2.8, 0.35, z, 0.25, 0.1, 0); put(g, tmesh(G.box(0.6, 0.06, 0.6), '#c9a273', { outline: 0.5 }), -2.8, 0.65, z - 0.75, -0.9, 0.1, 0); }
  const lamps = [];
  for (const z of [-10, -2, 6]) { put(g, tmesh(G.cyl(0.04, 0.04, 0.4, 6), '#2a2426', { outline: 0 }), -4.3, 2.75, z); const b = new THREE.Mesh(G.sphere(0.12, 10, 8), glow('#ffe0a0')); b.position.set(-4.2, 2.5, z); g.add(b); lamps.push(b); const h = new THREE.Mesh(G.sphere(0.6, 12, 8), glow('#ffd88a', 0.15)); h.position.copy(b.position); g.add(h); lamps.push(h); }
  put(g, tmesh(G.torus(0.35, 0.09), '#f4efe6', { outline: 0.5 }), -4.3, 1.5, 8.8, 0, Math.PI / 2, 0);
  for (let k = 0; k < 4; k++) put(g, tmesh(G.torus(0.35, 0.095, 0.5), '#c8322c', { outline: 0 }), -4.28, 1.5, 8.8, 0, Math.PI / 2, k * Math.PI / 2 + 0.6);
  // sea far below + the rescue lifeboats out on the water (dawn)
  const ocean = makeOcean(3000, 120); ocean.position.y = -18; g.add(ocean);
  const stars = makeStars(1400, 1300, 8); g.add(stars);
  const far = makeLiner({ L: 165, B: 20, funnels: 1, funnel: '#c0482c', ol: 3, seed: 11 }); far.position.set(400, -18, -300); far.rotation.y = 0.9; g.add(far);
  const seaBoats = []; for (let i = 0; i < 4; i++) { const b = makeLifeboat({ people: 6, seed: 80 + i, lantern: false }); b.position.set(40 + i * 25, -18, -30 - i * 30); b.rotation.y = 0.4 * i; g.add(b); seaBoats.push(b); }
  const extras = [];
  for (let i = 0; i < 6; i++) { const e = makeExtra(700 + i, { coat: ['#5a4a6a', '#6b5a4a', '#3d5a45', '#7c5a48', '#56606b', '#4a5a6e'][i], hair: i % 2 ? '#3a2219' : '#6a4a2a', hat: i % 3 === 0 ? '#2a2a36' : null }); g.add(e); extras.push(e); }
  const bundle = new THREE.Group(); g.add(bundle);
  put(bundle, tmesh(G.capsule(0.11, 0.22), '#f4efe6', { outline: 0.6 }), 0, 0, 0, 0, 0, Math.PI / 2);
  put(bundle, tmesh(G.sphere(0.075, 16, 12), SKIN, { outline: 0.5 }), 0.2, 0.04, 0.03);
  put(bundle, tmesh(G.sphere(0.085, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#f4efe6', { outline: 0.4 }), 0.21, 0.06, 0, 0, 0, -0.9);
  return { group: g, ocean, stars, far, seaBoats, davBoats, extras, lamps, bundle };
}

// ===================== SHIP CORRIDOR (first class, wood panels, carpet, doors, lamps) =====================
export function makeCorridor() {
  const g = new THREE.Group();
  const floor = texPart('rug', -1.2, -14, 1.2, 14, 40, { base: '#8c2f2b', border: '#d8b04a', ink: '#5a1f1c' }, { fog: 0.4 }); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.005; g.add(floor);
  const under = texPart('checkerTiles', -2, -14, 2, 14, 30, { a: '#efe8da', b: '#7a2e2e', size: 0.3 }, { fog: 0.4 }); under.rotation.x = -Math.PI / 2; g.add(under);
  for (const s of [-1, 1]) {
    const w = part(-14, 0, 14, 2.8, 60, (c) => { TEX.wall(c, -14, 0, 14, 2.8, { top: '#efe2c8', low: '#6e4630', rail: '#4a2e1f', dado: 1.0 }); for (let x = -13; x < 14; x += 3.2) { c.fillStyle = '#5d3a27'; c.fillRect(x, 0, 0.95, 2.15); c.fillStyle = '#7a5038'; c.fillRect(x + 0.07, 0.07, 0.81, 2.0); c.strokeStyle = '#4a2e1f'; c.lineWidth = 0.03; c.strokeRect(x + 0.15, 0.2, 0.65, 0.8); c.strokeRect(x + 0.15, 1.15, 0.65, 0.8); c.fillStyle = '#d8b04a'; c.beginPath(); c.arc(x + 0.8, 1.05, 0.04, 0, 7); c.fill(); txt(c, String(Math.abs(Math.round(x * 3 + (s > 0 ? 101 : 100))) ), x + 0.47, 1.95, 0.09, '#d8b04a'); } }, { fog: 0.4 });
    w.rotation.y = -s * Math.PI / 2; w.position.set(s * 1.2, 1.4, 0); g.add(w);
  }
  const ceil = part(-1.2, -14, 1.2, 14, 30, (c) => { c.fillStyle = '#f6f1e4'; c.fillRect(-1.2, -14, 2.4, 28); c.fillStyle = '#e0d6c0'; for (let y = -14; y < 14; y += 1.6) c.fillRect(-1.2, y, 2.4, 0.12); }, { fog: 0.4 }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 2.8; g.add(ceil);
  const lamps = [];
  for (let z = -12; z <= 12; z += 3.2) for (const s of [-1, 1]) { put(g, tmesh(G.box(0.06, 0.2, 0.12), '#d8b04a', { outline: 0.3 }), s * 1.17, 2.0, z + 1.6); const b = new THREE.Mesh(G.sphere(0.07, 10, 8), glow('#ffe6b0')); b.position.set(s * 1.08, 2.1, z + 1.6); g.add(b); lamps.push(b); }
  // porthole at the far end (real hole: the sea outside)
  const end = part(-1.2, 0, 1.2, 2.8, 120, (c) => { c.fillStyle = '#6e4630'; c.fillRect(-1.2, 0, 2.4, 2.8); c.fillStyle = '#efe2c8'; c.fillRect(-1.2, 1.0, 2.4, 1.8); c.fillStyle = '#b89060'; c.beginPath(); c.arc(0, 1.6, 0.36, 0, 7); c.fill(); c.clearRect(-0.25, 1.35, 0.5, 0.5); }, { fog: 0.3 });
  end.position.set(0, 1.4, -13.9); g.add(end);
  const sea = makeOcean(800, 40); sea.position.set(0, -2, -100); g.add(sea);
  // props: luggage trolley, tea trolley, flowers, a passenger + a steward walking
  const trolley = new THREE.Group(); trolley.position.set(0.7, 0, -3); g.add(trolley);
  put(trolley, tmesh(rbox(0.5, 0.05, 0.8, 0.02), '#7a5038', { outline: 0.4 }), 0, 0.75, 0);
  put(trolley, tmesh(rbox(0.5, 0.05, 0.8, 0.02), '#7a5038', { outline: 0.4 }), 0, 0.3, 0);
  for (const [x, z] of [[-0.22, -0.36], [0.22, -0.36], [-0.22, 0.36], [0.22, 0.36]]) put(trolley, tmesh(G.cyl(0.015, 0.015, 0.75, 6), '#d8b04a', { outline: 0 }), x, 0.4, z);
  put(trolley, tmesh(G.cyl(0.07, 0.09, 0.16, 14), '#f4efe6', { outline: 0.3 }), 0, 0.86, 0.1); put(trolley, tmesh(G.cyl(0.04, 0.05, 0.08, 12), '#f4efe6', { outline: 0.3 }), -0.12, 0.81, -0.2);
  const cases = new THREE.Group(); cases.position.set(-0.75, 0, 4); g.add(cases);
  put(cases, tmesh(rbox(0.6, 0.35, 0.4, 0.04), '#6e4630', { outline: 0.5 }), 0, 0.18, 0); put(cases, tmesh(rbox(0.5, 0.3, 0.35, 0.04), '#3a5a6a', { outline: 0.5 }), 0, 0.5, 0.02, 0, 0.3, 0); put(cases, tmesh(G.cyl(0.2, 0.2, 0.25, 14), '#c9a273', { outline: 0.4 }), 0, 0.78, 0);
  const vase = new THREE.Group(); vase.position.set(-1.0, 1.1, -7); g.add(vase);
  put(vase, tmesh(G.box(0.3, 0.05, 0.6), '#5d3a27', { outline: 0.4 }), 0, 0, 0); put(vase, tmesh(G.cyl(0.07, 0.05, 0.25, 12), '#2f4a7a', { outline: 0.3 }), 0, 0.15, 0);
  for (let i = 0; i < 6; i++) put(vase, tmesh(G.sphere(0.06, 8, 6), ['#d8452f', '#f5cf5a', '#f4efe6'][i % 3], { outline: 0.2 }), Math.cos(i) * 0.08, 0.33 + (i % 2) * 0.05, Math.sin(i) * 0.08);
  const extras = [];
  for (let i = 0; i < 4; i++) { const e = makeExtra(820 + i, { coat: ['#2a2a36', '#5a4a6a', '#f4efe6', '#3d5a45'][i], trousers: i === 2 ? '#1d2433' : '#2a2a36', hair: i % 2 ? '#3a2219' : '#6a5a4a', hat: i === 0 ? '#1a1720' : null }); g.add(e); extras.push(e); }
  const tray = new THREE.Group(); g.add(tray);
  put(tray, tmesh(G.cyl(0.2, 0.2, 0.02, 20), '#c0c4c8', { outline: 0.3 }), 0, 0, 0);
  put(tray, tmesh(G.cyl(0.05, 0.06, 0.12, 12), '#f4efe6', { outline: 0.2 }), 0.06, 0.07, 0); put(tray, tmesh(G.cyl(0.04, 0.035, 0.06, 10), '#f4efe6', { outline: 0.2 }), -0.08, 0.04, 0.05);
  return { group: g, lamps, extras, tray, sea };
}

// ===================== THE QUAY (Southampton-style dock, generic): cobbles, crowd, sheds, cranes, the hull wall =====================
export function makeDock() {
  const g = new THREE.Group(), R = rng(77);
  const ground = texPart('cobbles', -40, -60, 40, 60, 14, {}, { fog: 0.6 }); ground.rotation.x = -Math.PI / 2; g.add(ground);
  put(g, tmesh(G.box(1, 0.5, 120), '#8a8680', { outline: 1 }), 9.6, 0.25, 0);
  const sea = makeOcean(1200, 80); sea.position.set(0, -3, 0); sea.userData.u.uAmp.value = 0.2; g.add(sea);
  // the liner alongside (real size), its black side towering over the quay
  const ship = makeLiner({ ol: 4, fog: 0.5, seed: 12 }); ship.position.set(10 + 14.5, -3, -20); g.add(ship);
  // gangway from the quay up into the hull
  const gw = new THREE.Group(); gw.position.set(8, 0, 2); g.add(gw);
  put(gw, tmesh(G.box(1.6, 0.1, 9), '#9a6a3e', { outline: 0.8 }), 0, 2.2, 0, 0, Math.PI / 2, 0.45);
  for (const s of [-1, 1]) put(gw, tmesh(G.box(0.05, 0.05, 9), '#f2efe6', { outline: 0.3 }), 0, 3.1, s * 0.8, 0, Math.PI / 2, 0.45);
  // brick sheds, cranes, bunting, lamps, carts with trunks
  for (let i = 0; i < 4; i++) { const sh = new THREE.Group(); sh.position.set(-16, 0, -40 + i * 22); g.add(sh); put(sh, tmesh(gable(14, 7, 4, 18), '#a65a3f', { outline: 2 }), 0, 0, 0, 0, Math.PI / 2, 0); const w = texPart('brick', -9, 0, 9, 7, 16, {}, { fog: 0.6 }); w.rotation.y = Math.PI / 2; w.position.set(7.05, 3.5, 0); sh.add(w); const d = part(-2, 0, 2, 4, 20, (c) => { c.fillStyle = '#3a4a3a'; c.fillRect(-2, 0, 4, 4); c.strokeStyle = '#2a3a2a'; c.lineWidth = 0.1; for (let x = -2; x < 2; x += 0.5) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 4); c.stroke(); } }, { fog: 0.6 }); d.rotation.y = Math.PI / 2; d.position.set(7.1, 2, 0); sh.add(d); }
  for (let i = 0; i < 3; i++) { const cr = new THREE.Group(); cr.position.set(4, 0, -30 + i * 26); g.add(cr); put(cr, tmesh(G.box(0.8, 16, 0.8), '#5e3a2a', { outline: 1.2 }), 0, 8, 0); put(cr, tmesh(G.box(0.5, 0.5, 14), '#5e3a2a', { outline: 1 }), 0, 15.5, -3, 0.5, 0, 0); put(cr, tmesh(G.box(2.6, 2.4, 3), '#7a4a3a', { outline: 1 }), 0, 16, 0); }
  const flags = ['#d8452f', '#f5cf5a', '#2f6267', '#f4efe6', '#3a5a8a'];
  for (let i = 0; i < 40; i++) { const z = -45 + i * 2.3; put(g, tmesh(G.cyl(0.0, 0.35, 0.6, 3), flags[i % 5], { outline: 0.4 }), 1 + Math.sin(i * 0.5) * 0.2, 7.5 - Math.abs(((i % 10) - 5)) * 0.12, z, Math.PI, 0, 0); }
  const lp = []; for (let i = 0; i < 4; i++) lp.push(V(1, 7.8, -46 + i * 31)); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(1, 8, -46), V(1, 7.2, -30), V(1, 8, -15), V(1, 7.2, 0), V(1, 8, 15), V(1, 7.2, 30), V(1, 8, 46)]), new THREE.LineBasicMaterial({ color: '#2a2426' })));
  for (const z of [-46, -15, 15, 46]) put(g, tmesh(G.cyl(0.08, 0.1, 8, 8), '#2a2426', { outline: 0.5 }), 1, 4, z);
  for (let i = 0; i < 5; i++) { const ct = new THREE.Group(); ct.position.set(-4 + (i % 2) * 3, 0, -18 + i * 9); ct.rotation.y = R() * 0.6; g.add(ct); put(ct, tmesh(rbox(1.2, 0.15, 2.2, 0.03), '#7a5038', { outline: 0.6 }), 0, 0.55, 0); for (const z of [-0.8, 0.8]) put(ct, tmesh(G.cyl(0.32, 0.32, 0.1, 12), '#3a2a22', { outline: 0.4 }), 0.62, 0.32, z, 0, 0, Math.PI / 2); put(ct, tmesh(rbox(0.9, 0.5, 0.6, 0.05), ['#6e4630', '#3a5a6a', '#8a6a3a'][i % 3], { outline: 0.6 }), 0, 0.88, -0.4); put(ct, tmesh(rbox(0.8, 0.4, 0.5, 0.05), ['#3a5a6a', '#8a2f2a', '#6e4630'][i % 3], { outline: 0.6 }), 0, 0.85, 0.45); }
  // the crowd: rows of waving people (hats, coats), some kids
  const crowd = [];
  for (let i = 0; i < 46; i++) { const e = makeExtra(1000 + i, { hair: R() < 0.5 ? '#3a2219' : '#6a4a2a', hat: R() < 0.6 ? ['#2a2a36', '#6a4a3a', '#f4efe6', '#3a3a5a'][i % 4] : null }); const row = i % 4; e.position.set(-1.5 - row * 1.3 - R() * 0.6, 0, -30 + (i / 46) * 56 + (R() - 0.5)); e.rotation.y = Math.PI / 2 + (R() - 0.5) * 0.6; if (i % 7 === 3) e.scale.setScalar(0.7); g.add(e); crowd.push(e); }
  return { group: g, ship, crowd, sea };
}

// ===================== HOSPITAL WARD on the hospital ship (1916): rows of beds, nurses, portholes =====================
export function makeWard() {
  const g = new THREE.Group(), R = rng(88);
  const floor = texPart('woodFloor', -5, -12, 5, 12, 50, { tone: 'pine', plank: 0.14 }, { fog: 0.4 }); floor.rotation.x = -Math.PI / 2; g.add(floor);
  for (const s of [-1, 1]) {
    const w = part(-12, 0, 12, 3, 50, (c) => { c.fillStyle = '#f2efe6'; c.fillRect(-12, 0, 24, 3); c.fillStyle = '#dfe6e0'; c.fillRect(-12, 0, 24, 0.9); c.fillStyle = '#b8c2bc'; c.fillRect(-12, 0.88, 24, 0.04); for (let x = -10.5; x < 12; x += 3) { c.fillStyle = '#b89060'; c.beginPath(); c.arc(x, 1.95, 0.3, 0, 7); c.fill(); c.clearRect(x - 0.21, 1.74, 0.42, 0.42); } }, { fog: 0.4 });
    w.rotation.y = -s * Math.PI / 2; w.position.set(s * 4.6, 1.5, 0); g.add(w);
  }
  const ceil = part(-4.6, -12, 4.6, 12, 30, (c) => { c.fillStyle = '#f6f3ea'; c.fillRect(-4.6, -12, 9.2, 24); c.fillStyle = '#d9d3c4'; for (let y = -12; y < 12; y += 2) c.fillRect(-4.6, y, 9.2, 0.18); }, { fog: 0.4 }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3; g.add(ceil);
  const endW = part(-4.6, 0, 4.6, 3, 80, (c) => { c.fillStyle = '#f2efe6'; c.fillRect(-4.6, 0, 9.2, 3); c.fillStyle = '#c8322c'; c.fillRect(-0.6, 1.6, 1.2, 0.35); c.fillRect(-0.175, 1.2, 0.35, 1.15); c.fillStyle = '#dfe6e0'; c.fillRect(-4.6, 0, 9.2, 0.9); c.fillStyle = '#7a5038'; c.fillRect(2.6, 0, 1.1, 2.2); }, { fog: 0.4 }); endW.position.set(0, 1.5, -11.9); g.add(endW);
  const sea = makeOcean(900, 50); sea.position.set(0, -3, 0); g.add(sea);
  const beds = [];
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const b = new THREE.Group(); b.position.set(s * 3.4, 0, -10 + i * 3); b.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(b);
    put(b, tmesh(G.box(0.9, 0.18, 1.9), '#f4efe6', { outline: 0.6 }), 0, 0.55, 0); put(b, tmesh(G.box(0.92, 0.1, 1.3), '#7f8a8f', { outline: 0.5 }), 0, 0.68, 0.3); put(b, tmesh(G.capsule(0.12, 0.5), '#f4efe6', { outline: 0.4 }), 0, 0.72, -0.75, 0, 0, Math.PI / 2);
    for (const z of [-0.95, 0.95]) { put(b, tmesh(G.box(0.95, 0.05, 0.05), '#2a2a2e', { outline: 0 }), 0, z < 0 ? 1.0 : 0.85, z); for (const x of [-0.45, 0.45]) put(b, tmesh(G.cyl(0.025, 0.025, z < 0 ? 1.0 : 0.85, 6), '#2a2a2e', { outline: 0 }), x, (z < 0 ? 1.0 : 0.85) / 2, z); }
    put(b, tmesh(G.box(0.4, 0.5, 0.4), '#c9a273', { outline: 0.4 }), 0.7, 0.25, -0.8);
    put(b, tmesh(G.cyl(0.03, 0.04, 0.15, 8), '#3a6a4a', { outline: 0 }), 0.7, 0.57, -0.75);
    if (R() < 0.6) { const e = makeExtra(1300 + i * 2 + (s > 0 ? 1 : 0), { coat: '#e9e2d4', trousers: '#7f8a8f', hair: R() < 0.5 ? '#3a2219' : '#6a4a2a' }); e.position.set(0, 0.6, 0.1); e.userData.sit(); e.position.y += 0.05; e.rotation.y = 0; b.add(e); }
    beds.push(b);
  }
  const lamps = [];
  for (let z = -9; z <= 9; z += 4.5) { put(g, tmesh(G.cyl(0.02, 0.02, 0.5, 6), '#2a2426', { outline: 0 }), 0, 2.75, z); put(g, tmesh(G.cyl(0.1, 0.3, 0.2, 16), '#3a5a4a', { outline: 0.4 }), 0, 2.45, z); const b = new THREE.Mesh(G.sphere(0.09, 10, 8), glow('#fff2d0')); b.position.set(0, 2.35, z); g.add(b); lamps.push(b); }
  // table with bottles, a screen, a nurse at the far end
  const tb = new THREE.Group(); tb.position.set(0, 0, -6); g.add(tb);
  put(tb, tmesh(rbox(1.4, 0.06, 0.6, 0.02), '#c9a273', { outline: 0.5 }), 0, 0.8, 0); for (const [x, z] of [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]]) put(tb, tmesh(G.cyl(0.025, 0.025, 0.8, 6), '#8a5a3c', { outline: 0 }), x, 0.4, z);
  for (let i = 0; i < 5; i++) put(tb, tmesh(G.cyl(0.04, 0.05, 0.22, 10), ['#3a6a4a', '#7a4a2a', '#f4efe6', '#3a5a8a', '#7a4a2a'][i], { outline: 0.25 }), -0.5 + i * 0.22, 0.95, (i % 2) * 0.12);
  const nurses = [];
  for (let i = 0; i < 2; i++) { const e = makeExtra(1400 + i, { coat: '#7f97b0', trousers: '#7f97b0', hair: '#f4efe6', vest: '#f4efe6' }); e.position.set(i ? 1.6 : -2.2, 0, i ? -8 : 4); e.rotation.y = i ? 0.4 : -2.5; g.add(e); nurses.push(e); }
  return { group: g, lamps, nurses, beds, sea };
}

// ===================== THE PAMPAS (Argentina, 1880s-90s): grassland, ranch house, wind pump, sheep, ombu tree =====================
export function makePampas() {
  const g = new THREE.Group(), R = rng(99);
  const ground = texPart('grass', -60, -60, 60, 60, 12, { base: '#a8b46a', dark: '#8a9a52', light: '#c8cf88' }, { fog: 0.6 }); ground.rotation.x = -Math.PI / 2; g.add(ground);
  const far = new THREE.Mesh(new THREE.CircleGeometry(1400, 48), new THREE.MeshBasicMaterial({ color: '#b9c07c' })); far.rotation.x = -Math.PI / 2; far.position.y = -0.05; g.add(far);
  // ranch house: white walls, red tile roof, veranda posts, door + windows
  const h = new THREE.Group(); h.position.set(-6, 0, -8); g.add(h);
  put(h, tmesh(G.box(10, 3.2, 6), '#f2ede0', { outline: 1.5 }), 0, 1.6, 0);
  const roof = new THREE.Group(); roof.position.set(0, 3.2, 0); h.add(roof);
  for (const s of [-1, 1]) { const r2 = texPart('roofTiles', -5.4, 0, 5.4, 3.6, 30, { col: '#a84a32' }, { fog: 0.6 }); r2.rotation.x = -Math.PI / 2 + s * 0.42 * -1; r2.position.set(0, 0.75, s * 1.62); r2.rotation.order = 'YXZ'; r2.rotation.set(s > 0 ? -Math.PI / 2 + 0.42 : -Math.PI / 2 - 0.42, 0, 0); roof.add(r2); }
  put(roof, tmesh(prismGeo(10.6, 1.5, 6.4), '#a84a32', { outline: 1.2 }), 0, 0, 0);
  const fr = part(-5, 0, 5, 3.2, 60, (c) => { c.fillStyle = '#f2ede0'; c.fillRect(-5, 0, 10, 3.2); c.fillStyle = '#5d3a27'; c.fillRect(-0.6, 0, 1.2, 2.2); for (const x of [-3.2, 2.2]) { c.fillStyle = '#3a5a6a'; c.fillRect(x, 1.1, 1.0, 1.1); c.fillStyle = '#2f6a4a'; c.fillRect(x - 0.35, 1.05, 0.3, 1.2); c.fillRect(x + 1.05, 1.05, 0.3, 1.2); } }, { fog: 0.6 }); fr.position.set(0, 1.6, 3.02); h.add(fr);
  put(h, tmesh(G.box(10.4, 0.15, 2.4), '#8a5a3c', { outline: 1 }), 0, 2.9, 4.1); for (let x = -5; x <= 5; x += 2.5) put(h, tmesh(G.cyl(0.08, 0.08, 2.9, 8), '#6e4630', { outline: 0.6 }), x, 1.45, 5.2);
  put(h, tmesh(G.box(0.8, 1.6, 0.8), '#e6dccb', { outline: 0.8 }), 3, 4.4, -1);
  // wind pump (tower + wheel) and a water tank
  const wp = new THREE.Group(); wp.position.set(8, 0, -14); g.add(wp);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(wp, tmesh(G.cyl(0.06, 0.08, 10.4, 6), '#7a6a5a', { outline: 0.5 }), x * 0.5, 5, z * 0.5, z * 0.09, 0, -x * 0.09);
  const wheel = new THREE.Group(); wheel.position.set(0, 10.4, 0.6); wp.add(wheel);
  for (let i = 0; i < 14; i++) { const b = new THREE.Group(); b.rotation.z = i / 14 * Math.PI * 2; wheel.add(b); put(b, tmesh(G.box(0.25, 1.4, 0.03), '#c9c2b0', { outline: 0.3 }), 0, 0.95, 0, 0, 0.4, 0); }
  put(wheel, tmesh(G.torus(1.6, 0.04), '#7a6a5a', { outline: 0 }), 0, 0, 0); put(wp, tmesh(G.box(0.1, 0.9, 1.6), '#c9c2b0', { outline: 0.4 }), 0, 10.4, -1.2);
  put(wp, tmesh(G.cyl(2, 2, 1.4, 20), '#8a9196', { outline: 0.8 }), 3, 0.7, 1);
  // ombu tree (huge, round crown), fence, sheep
  const tree = new THREE.Group(); tree.position.set(-18, 0, -2); g.add(tree);
  put(tree, tmesh(G.cyl(1.0, 1.8, 4, 12), '#6e5a44', { outline: 1 }), 0, 2, 0);
  for (let i = 0; i < 7; i++) put(tree, tmesh(G.sphere(2.6 + R() * 1.4, 18, 12), i % 2 ? '#4f7a3e' : '#5e8a45', { outline: 1.4 }), (R() - 0.5) * 6, 5.5 + R() * 2, (R() - 0.5) * 5);
  for (let i = 0; i < 26; i++) { const x = -30 + i * 2.6; put(g, tmesh(G.cyl(0.06, 0.07, 1.2, 6), '#8a6a4a', { outline: 0.4 }), x, 0.6, 6 + Math.sin(i) * 0.2); }
  put(g, tmesh(G.box(68, 0.05, 0.05), '#8a6a4a', { outline: 0.2 }), 4, 0.9, 6); put(g, tmesh(G.box(68, 0.05, 0.05), '#8a6a4a', { outline: 0.2 }), 4, 0.5, 6);
  const sheep = [];
  for (let i = 0; i < 26; i++) { const s = new THREE.Group(); s.position.set(-20 + R() * 50, 0, 10 + R() * 40); s.rotation.y = R() * 6; g.add(s); put(s, tmesh(G.sphere(0.5, 14, 10), '#f2ede0', { outline: 0.6 }), 0, 0.65, 0, 0, 0, 0, 1.3, 0.85, 0.9); put(s, tmesh(G.sphere(0.2, 10, 8), '#2a2426', { outline: 0.4 }), 0.68, 0.75, 0, 0, 0, 0, 1.3, 1, 0.9); for (const [x, z] of [[-0.35, -0.2], [0.35, -0.2], [-0.35, 0.2], [0.35, 0.2]]) put(s, tmesh(G.cyl(0.05, 0.05, 0.4, 6), '#2a2426', { outline: 0 }), x, 0.2, z); sheep.push(s); }
  // tall pampas grass plumes in the foreground, distant low hills, a few far trees
  for (let i = 0; i < 40; i++) { const p = new THREE.Group(); p.position.set(-14 + R() * 28, 0, 7 + R() * 8); g.add(p); for (let k = 0; k < 4; k++) { put(p, tmesh(G.cyl(0.01, 0.02, 1.4, 4), '#9a9a5a', { outline: 0 }), (R() - 0.5) * 0.3, 0.7, (R() - 0.5) * 0.3, (R() - 0.5) * 0.3, 0, (R() - 0.5) * 0.3); put(p, tmesh(G.capsule(0.06, 0.35), '#efe6cc', { outline: 0.3 }), (R() - 0.5) * 0.3, 1.5, (R() - 0.5) * 0.3); } }
  for (let i = 0; i < 9; i++) put(g, tmesh(G.sphere(1, 16, 10), '#9aa486', { outline: 4, fog: 1 }), -300 + i * 80, -20, -520 - (i % 3) * 60, 0, 0, 0, 90, 40 + (i % 3) * 14, 50);
  for (let i = 0; i < 12; i++) { const t = new THREE.Group(); t.position.set(-120 + R() * 240, 0, -60 - R() * 120); g.add(t); put(t, tmesh(G.cyl(0.2, 0.3, 3, 6), '#6e5a44', { outline: 1 }), 0, 1.5, 0); put(t, tmesh(G.sphere(2, 12, 8), '#5e7a45', { outline: 1.5 }), 0, 4, 0); }
  const family = []; for (let i = 0; i < 3; i++) { const e = makeExtra(1500 + i, { coat: ['#5a4a3a', '#6a3a4a', '#e9e2d4'][i], hair: ['#3a2219', '#5a3424', '#5a3424'][i], hat: i === 0 ? '#6a5a4a' : null }); e.position.set(-7 + i * 1.1, 0, -3.5); if (i === 2) e.scale.setScalar(0.55); g.add(e); family.push(e); }
  const clouds = new THREE.Group(); g.add(clouds);
  for (let i = 0; i < 10; i++) { const c = cloud3d(5200 + i, { outline: 8, fog: 0.3 }); c.scale.setScalar(40 + (i % 3) * 20); c.position.set(-500 + i * 110, 120 + (i % 3) * 40, -700); clouds.add(c); }
  return { group: g, wheel, sheep, family };
}
function prismGeo(len, h, w) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const geo = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }); geo.translate(0, 0, -len / 2); geo.rotateY(Math.PI / 2); return geo; }

// ===================== MAP DESK: North Atlantic + Europe + Med + Argentina, three ship markers, route lines =====================
// map coordinates: lon -80..32, lat -42..62 projected onto the desk (x right, z down)
export const atl = ([lon, lat]) => V((lon + 24) * 0.026, 0.003, -(lat - 10) * 0.03);
const COAST = {
  na: [[-80, 25], [-80, 31], [-76, 35], [-74, 40.5], [-70, 41.5], [-66, 44.5], [-60, 46], [-53, 47], [-56, 52], [-60, 56], [-64, 60], [-70, 62], [-80, 62]],
  sa: [[-80, 10], [-72, 12], [-62, 10.5], [-52, 5], [-44, -2], [-35, -6], [-39, -14], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-62, -39], [-65, -42], [-80, -42]],
  eu: [[-9.5, 36.5], [-9, 43], [-1.5, 43.5], [-4.5, 48], [-1, 49.5], [2, 51], [4.5, 52.5], [8, 54], [9, 57.5], [11, 58], [12, 56], [18, 55], [24, 57.5], [24, 60], [32, 60], [32, 41], [26, 40.5], [24, 38], [22, 36.5], [21, 39], [19.5, 41.8], [16, 41], [18.5, 40], [16, 38], [15.5, 40], [12, 42], [10, 44.2], [7, 43.5], [3, 43], [3.2, 41.8], [0, 39], [-2, 36.8], [-5.5, 36]],
  af: [[-17, 14.5], [-17, 21], [-13, 27.5], [-10, 30], [-9.5, 32.5], [-6, 35.8], [3, 36.8], [10, 37], [11, 33.5], [20, 30.5], [25, 31.5], [32, 31.2], [32, 10], [-15, 10]],
  gb: [[-5.7, 50], [-1, 50.7], [1.4, 51.2], [1.7, 52.7], [0.2, 53.5], [-0.2, 54.5], [-1.6, 55.6], [-2.2, 57], [-1.8, 57.6], [-3.5, 58.6], [-5, 58.6], [-6, 57], [-5.5, 55.5], [-4.8, 54.8], [-3, 54], [-3, 53.4], [-4.6, 53.3], [-4.1, 52.3], [-5, 51.6], [-3.4, 51.4]],
  ie: [[-6, 52.2], [-6.2, 53.5], [-5.6, 54.6], [-7.3, 55.3], [-8.5, 54.5], [-10, 53.8], [-9.8, 52], [-8, 51.6]],
  is: [[-24, 64], [-22, 66.2], [-16, 66.4], [-13.5, 65], [-18, 63.4]], gr: [[-45, 60], [-42, 62], [-48, 62]],
  cr: [[23.5, 35.3], [26.3, 35.2], [24, 35.6]],
};
export const PLACES = { SOUTHAMPTON: [-1.4, 50.9], NEWYORK: [-74, 40.7], TITANIC: [-49.9, 41.7], BRITANNIC: [24.3, 37.7], ARGENTINA: [-62.3, -38.7], SOLENT: [-1.3, 50.75] };
export function makeMapDesk3() {
  const g = new THREE.Group();
  const top = texPart('woodFloor', -3, -2.4, 3, 2.4, 120, { tone: 'walnut', plank: 0.25, len: 2.4 }, { fog: 0 }); top.rotation.x = -Math.PI / 2; top.position.y = -0.002; g.add(top);
  const X0 = -1.45, X1 = 1.55, Z0 = -1.6, Z1 = 1.6; // map paper box (desk x, desk z)
  const map = part(X0, -Z1, X1, -Z0, 700, (c) => {
    TEX.paper(c, X0, -Z1, X1, -Z0, { base: '#e8d9b4', grid: 0 });
    c.fillStyle = '#bcd0cf'; c.fillRect(X0 + 0.04, -Z1 + 0.04, X1 - X0 - 0.08, Z1 - Z0 - 0.08);
    c.strokeStyle = 'rgba(90,110,120,0.35)'; c.lineWidth = 0.002;
    for (let lon = -80; lon <= 30; lon += 10) { const a = atl([lon, -42]), b = atl([lon, 62]); c.beginPath(); c.moveTo(a.x, -a.z); c.lineTo(b.x, -b.z); c.stroke(); }
    for (let lat = -40; lat <= 60; lat += 10) { const a = atl([-80, lat]), b = atl([32, lat]); c.beginPath(); c.moveTo(a.x, -a.z); c.lineTo(b.x, -b.z); c.stroke(); }
    c.save(); c.beginPath(); c.rect(X0 + 0.04, -Z1 + 0.04, X1 - X0 - 0.08, Z1 - Z0 - 0.08); c.clip();
    for (const k of Object.keys(COAST)) { c.beginPath(); COAST[k].forEach(([lo, la], i) => { const p = atl([lo, la]); i ? c.lineTo(p.x, -p.z) : c.moveTo(p.x, -p.z); }); c.closePath(); c.fillStyle = '#e8d9b4'; c.fill(); c.strokeStyle = '#6a5a44'; c.lineWidth = 0.006; c.stroke(); }
    c.restore();
    txt(c, 'ATLANTIC OCEAN', atl([-38, 30]).x, -atl([-38, 30]).z, 0.07, 'rgba(60,80,90,0.55)');
    for (const [n, p, dx] of [['SOUTHAMPTON', PLACES.SOUTHAMPTON, 0.02], ['NEW YORK', PLACES.NEWYORK, 0.02], ['ARGENTINA', [-64, -33], 0], ['AEGEAN SEA', [25, 36.3], -0.03]]) { const q = atl(p); txt(c, n, q.x + dx, -q.z + 0.045, 0.032, '#3a2a22', '900 100px Poppins', 'left'); }
    c.strokeStyle = '#6a5a44'; c.lineWidth = 0.012; c.strokeRect(X0 + 0.04, -Z1 + 0.04, X1 - X0 - 0.08, Z1 - Z0 - 0.08);
  }, { fog: 0 });
  map.rotation.x = -Math.PI / 2; map.position.set(0, 0, 0); g.add(map);
  // the routes as red tubes that draw on (k 0..1), three markers (X) + ship tokens
  const route = (pts, col = '#c8322c') => { const curve = new THREE.CatmullRomCurve3(pts.map((p) => atl(p).add(V(0, 0.006, 0)))); const geo = new THREE.TubeGeometry(curve, 120, 0.006, 6); const m = new THREE.Mesh(geo, glow(col)); geo.setDrawRange(0, 0); g.add(m); const n = geo.index.count; m.userData.k = (k) => geo.setDrawRange(0, Math.floor(n * Math.max(0, Math.min(1, k)) / 18) * 18); return m; };
  const rTit = route([PLACES.SOUTHAMPTON, [-6, 50], [-20, 47], [-35, 44], PLACES.TITANIC]);
  const rTitGhost = route([PLACES.TITANIC, [-62, 41], PLACES.NEWYORK], '#9a8a7a');
  const rBrit = route([PLACES.SOUTHAMPTON, [-9, 46], [-10, 38], [-6, 36], [5, 37.6], [15, 37.5], PLACES.BRITANNIC]);
  const rArg = route([PLACES.ARGENTINA, [-45, -20], [-30, 0], [-20, 25], [-12, 42], PLACES.SOUTHAMPTON], '#2f6a8a');
  const marks = {};
  for (const [k, p] of Object.entries({ OLYMPIC: PLACES.SOLENT, TITANIC: PLACES.TITANIC, BRITANNIC: PLACES.BRITANNIC })) {
    const m = new THREE.Group(); m.position.copy(atl(p)).add(V(0, 0.01, 0)); g.add(m);
    for (const a of [0.785, -0.785]) put(m, tmesh(G.box(0.12, 0.012, 0.022), '#c8322c', { outline: 0.3 }), 0, 0, 0, 0, a, 0);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.095, 32), glow('#c8322c')); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.002; m.add(ring);
    m.visible = false; marks[k] = m;
  }
  // three little ship models on the map (sister ships)
  const tokens = [];
  for (let i = 0; i < 3; i++) { const s = makeLiner({ hull: i === 2 ? 'white' : 'black', hospital: i === 2, ol: 0.15, fog: 0, seed: 30 + i }); s.scale.setScalar(0.0011); s.rotation.y = Math.PI / 2; g.add(s); tokens.push(s); }
  // props: brass compass, pocket watch, inkwell + pen, letters, a photo, books, lamp, magnifier, a lifebelt pin
  const comp = new THREE.Group(); comp.position.set(-2.0, 0, 0.7); g.add(comp); put(comp, tmesh(G.cyl(0.16, 0.17, 0.05, 28), '#b8903a', { outline: 0.4 }), 0, 0.025, 0); put(comp, tmesh(G.cyl(0.13, 0.13, 0.01, 28), '#f4efe6', { outline: 0 }), 0, 0.052, 0); put(comp, tmesh(G.box(0.02, 0.008, 0.2), '#c8322c', { outline: 0 }), 0, 0.06, 0, 0, 0.6, 0);
  const watch = new THREE.Group(); watch.position.set(1.95, 0, -0.9); g.add(watch); put(watch, tmesh(G.cyl(0.09, 0.09, 0.03, 24), '#d8b04a', { outline: 0.4 }), 0, 0.015, 0); put(watch, tmesh(G.cyl(0.075, 0.075, 0.005, 24), '#f4efe6', { outline: 0 }), 0, 0.032, 0); put(watch, tmesh(G.box(0.008, 0.004, 0.06), '#1a1720', { outline: 0 }), 0, 0.036, -0.02, 0, 0.5, 0); put(watch, tmesh(G.torus(0.03, 0.008), '#d8b04a', { outline: 0 }), 0, 0.015, -0.12, Math.PI / 2);
  put(g, tmesh(G.cyl(0.07, 0.09, 0.1, 16), '#1a2a3a', { outline: 0.4 }), 2.0, 0.05, 0.5); put(g, tmesh(G.cyl(0.006, 0.004, 0.32, 6), '#f4efe6', { outline: 0 }), 2.05, 0.2, 0.48, 0.3, 0, -0.4);
  for (let i = 0; i < 3; i++) { const l = part(-0.22, -0.15, 0.22, 0.15, 400, (c) => { TEX.paper(c, -0.22, -0.15, 0.22, 0.15, { base: '#f3ead6', ruled: 0.03, seed: 50 + i }); c.strokeStyle = '#2a3a5a'; c.lineWidth = 0.003; for (let y = 0.1; y > -0.12; y -= 0.03) { c.beginPath(); c.moveTo(-0.18, y); for (let x = -0.18; x < 0.16; x += 0.02) c.lineTo(x, y + Math.sin(x * 90 + y * 40) * 0.004); c.stroke(); } }, { fog: 0 }); l.rotation.set(-Math.PI / 2, 0, 0.3 - i * 0.25); l.position.set(-2.1 + i * 0.05, 0.004 + i * 0.002, -0.7 + i * 0.06); g.add(l); }
  const ph = part(-0.16, -0.2, 0.16, 0.2, 400, (c) => { c.fillStyle = '#f4efe6'; c.fillRect(-0.16, -0.2, 0.32, 0.4); c.fillStyle = '#8a7a64'; c.fillRect(-0.13, -0.12, 0.26, 0.29); c.fillStyle = '#5a4a3a'; c.beginPath(); c.ellipse(0, 0.04, 0.06, 0.08, 0, 0, 7); c.fill(); c.fillRect(-0.09, -0.12, 0.18, 0.1); }, { fog: 0 }); ph.rotation.set(-Math.PI / 2, 0, -0.2); ph.position.set(1.85, 0.004, 1.2); g.add(ph);
  const books = new THREE.Group(); books.position.set(-2.2, 0, 1.6); g.add(books); for (let i = 0; i < 3; i++) put(books, tmesh(rbox(0.5, 0.07, 0.36, 0.01), ['#7a2e2e', '#2e4a7a', '#2f6a4a'][i], { outline: 0.4 }), 0, 0.035 + i * 0.07, 0, 0, i * 0.15, 0);
  const lamp = new THREE.Group(); lamp.position.set(2.2, 0, -1.9); g.add(lamp); put(lamp, tmesh(G.cyl(0.14, 0.16, 0.04, 20), '#2a4a3a', { outline: 0.4 }), 0, 0.02, 0); put(lamp, tmesh(G.cyl(0.02, 0.02, 0.6, 8), '#b8903a', { outline: 0.2 }), 0, 0.32, 0); put(lamp, tmesh(G.cyl(0.08, 0.25, 0.2, 20), '#2a6a4a', { outline: 0.5 }), -0.05, 0.62, 0.05, 0.3);
  const mag = new THREE.Group(); mag.position.set(0.6, 0.01, 1.85); g.add(mag); put(mag, tmesh(G.torus(0.12, 0.015), '#2a2426', { outline: 0 }), 0, 0, 0, Math.PI / 2); put(mag, tmesh(G.cyl(0.02, 0.02, 0.25, 8), '#5d3a27', { outline: 0.2 }), 0, 0, 0.24, Math.PI / 2);
  return { group: g, map, rTit, rTitGhost, rBrit, rArg, marks, tokens };
}

// ===================== UNDER WATER: blue fog, light shafts, bubbles, the keel overhead, drifting bits =====================
export function makeUnder() {
  const g = new THREE.Group(), R = rng(66);
  // the surface seen from below (bright wavy sheet)
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 60, 60), new THREE.MeshBasicMaterial({ color: '#9fd6e0', side: THREE.DoubleSide })); surf.rotation.x = Math.PI / 2; surf.position.y = 6; g.add(surf);
  // the keel: a long dark hull bottom passing overhead
  const keel = new THREE.Group(); keel.position.set(0, 3.5, 0); g.add(keel);
  put(keel, tmesh(G.box(28, 6, 200), '#6a2a24', { outline: 3 }), 0, 3, 0); put(keel, tmesh(G.box(1.2, 1.2, 200), '#3a1a18', { outline: 1.5 }), 0, -0.4, 0);
  for (let z = -90; z < 90; z += 6) put(keel, tmesh(G.box(28.2, 0.1, 0.15), '#5a2420', { outline: 0 }), 0, 0.02, z);
  // light shafts
  const shafts = new THREE.Group(); g.add(shafts);
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.8, 26, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#cfeef4', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })); m.position.set(-24 + i * 3.6 + R() * 2, -6, -10 + R() * 14); m.rotation.z = 0.25; shafts.add(m); }
  const bubbles = new THREE.Group(); g.add(bubbles);
  for (let i = 0; i < 90; i++) { const b = new THREE.Mesh(G.sphere(0.03 + R() * 0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#e8f8fb', transparent: true, opacity: 0.8 })); b.userData.b = V((R() - 0.5) * 4, -R() * 8, (R() - 0.5) * 4); b.userData.v = 0.6 + R() * 1.2; b.userData.ph = R() * 6; bubbles.add(b); }
  const bits = new THREE.Group(); g.add(bits);
  for (let i = 0; i < 12; i++) put(bits, tmesh(G.box(0.6 + R(), 0.08, 0.2), '#9a6a3e', { outline: 0.4 }), (R() - 0.5) * 14, 3 + R() * 2.5, (R() - 0.5) * 14, R(), R() * 3, R());
  return { group: g, keel, bubbles, shafts, surf };
}
