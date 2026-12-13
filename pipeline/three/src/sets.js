// Toon sets: a 1945 wooden street (houses, eaves, poles, wires), ground, hills, sky dome, clouds,
// the plane, two small parachutes, birds and dust. All drawn in code.
import * as THREE from 'three';
import { PAL, rng, canvas, fillInk, line, hatch, blob, ellipsePts, grain } from './draw.js';
import { part, layerMaterial, texFrom, SCENE_U } from './layer.js';

const SUN_TINT = [1.1, 0.98, 0.86], SHADE_TINT = [0.52, 0.66, 0.72];

function facadeTex(seed, w, h) {
  const ppm = 90, W = Math.round(w * ppm), H = Math.round(h * ppm);
  const [c, g] = canvas(W, H), r = rng(seed);
  g.setTransform(ppm, 0, 0, -ppm, 0, H); // metres, y up, origin bottom-left
  g.fillStyle = PAL.wood; g.fillRect(0, 0, w, h);
  // vertical planks
  for (let x = 0; x < w; x += 0.18 + r() * 0.05) line(g, [[x, 0], [x + (r() - 0.5) * 0.02, h]], 0.012, '#3e2a22', r);
  // plaster upper storey
  g.fillStyle = PAL.cream; g.fillRect(0.15, 3.3, w - 0.3, h - 3.6);
  g.save(); g.beginPath(); g.rect(0.15, 3.3, w - 0.3, h - 3.6); g.clip();
  hatch(g, w * 0.5, 3.3, w, h, { angle: -0.9, gap: 0.08, lw: 0.012, alpha: 0.18, r });
  g.restore();
  // lattice window upstairs (mushiko style)
  const ww = Math.min(2.4, w * 0.55), wx = (w - ww) / 2;
  g.fillStyle = '#2c3438'; g.fillRect(wx, 3.7, ww, 1.1);
  for (let x = wx; x <= wx + ww + 0.01; x += 0.12) { g.fillStyle = '#5b3d31'; g.fillRect(x - 0.025, 3.7, 0.05, 1.1); }
  fillInk(g, [[wx, 3.7], [wx + ww, 3.7], [wx + ww, 4.8], [wx, 4.8]], null, 0.04, { r });
  // ground floor: koshi lattice front + doorway with a noren curtain
  const dw = 1.3, dx = 0.4 + r() * (w - dw - 0.8);
  g.fillStyle = '#1b1416'; g.fillRect(dx, 0, dw, 2.1);
  const noren = [PAL.tangerine, PAL.petrolMid, PAL.cream, '#b8533a'][Math.floor(r() * 4)];
  for (let i = 0; i < 3; i++) {
    const x = dx + 0.03 + i * (dw - 0.06) / 3;
    fillInk(g, [[x, 2.1], [x + (dw - 0.06) / 3 - 0.02, 2.1], [x + (dw - 0.06) / 3 - 0.02, 1.25], [x, 1.25]], noren, 0.03, { r });
  }
  g.fillStyle = noren === PAL.cream ? PAL.tangerine : PAL.cream;
  g.beginPath(); g.arc(dx + dw / 2, 1.7, 0.16, 0, 7); g.fill();
  for (let x = 0.2; x < w - 0.2; x += 0.09) {
    if (x > dx - 0.1 && x < dx + dw + 0.1) continue;
    g.fillStyle = '#6e4a3a'; g.fillRect(x, 0.3, 0.035, 1.8);
  }
  line(g, [[0, 2.15], [w, 2.15]], 0.06, PAL.ink, r);
  line(g, [[0, 0.3], [w, 0.3]], 0.04, PAL.ink, r);
  // ink border + grain
  fillInk(g, [[0.02, 0.02], [w - 0.02, 0.02], [w - 0.02, h - 0.02], [0.02, h - 0.02]], null, 0.05, { r });
  g.setTransform(1, 0, 0, 1, 0, 0); grain(g, W, H, 0.07, r);
  return texFrom(c);
}

function tileTex(seed) {
  const [c, g] = canvas(512, 512), r = rng(seed);
  g.fillStyle = PAL.tile; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    g.fillStyle = PAL.tileLight; g.fillRect(0, y, 512, 6);
    for (let x = (y / 32) % 2 ? 16 : 0; x < 512; x += 32) { g.strokeStyle = PAL.ink; g.lineWidth = 3; g.beginPath(); g.arc(x, y + 32, 16, Math.PI, 0); g.stroke(); }
  }
  grain(g, 512, 512, 0.08, r);
  return texFrom(c, [1, 1]);
}

function groundTex() {
  const [c, g] = canvas(1024, 2048), r = rng(5);
  g.fillStyle = PAL.dirt; g.fillRect(0, 0, 1024, 2048);
  for (let i = 0; i < 2600; i++) {
    const x = r() * 1024, y = r() * 2048, s = 2 + r() * 6;
    g.fillStyle = r() < 0.5 ? '#a77d58' : '#d3a77a'; g.globalAlpha = 0.6;
    g.beginPath(); g.ellipse(x, y, s, s * 0.6, r() * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 0.35; g.strokeStyle = '#8c6a4c'; g.lineWidth = 10;
  for (const x of [380, 640]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8, 2048); g.stroke(); }
  g.globalAlpha = 1;
  // stone gutters on both sides
  for (const x of [0, 1024 - 70]) { g.fillStyle = '#6f6a63'; g.fillRect(x, 0, 70, 2048); for (let y = 0; y < 2048; y += 50) { g.strokeStyle = PAL.ink; g.lineWidth = 3; g.strokeRect(x, y, 70, 50); } }
  grain(g, 1024, 2048, 0.08, r);
  return texFrom(c, [1, 4]);
}

function box(w, h, d, mats) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); }

export function makeStreet() {
  const street = new THREE.Group();
  const flat = (col, tint) => {
    const [c, g] = canvas(4, 4); g.fillStyle = col; g.fillRect(0, 0, 4, 4);
    return layerMaterial(texFrom(c), { tint });
  };
  // ground
  const gnd = new THREE.Mesh(new THREE.PlaneGeometry(9, 140), layerMaterial(groundTex()));
  gnd.rotation.x = -Math.PI / 2; gnd.position.set(0, 0, -55); street.add(gnd);
  // a long shadow band from the left houses (sun low from the right, ahead)
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 140), layerMaterial((() => { const [c, g] = canvas(64, 4); const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, '#1d4249ee'); gr.addColorStop(0.8, '#1d4249aa'); gr.addColorStop(1, '#1d424900'); g.fillStyle = gr; g.fillRect(0, 0, 64, 4); return texFrom(c); })(), { opacity: 0.55 }));
  sh.rotation.x = -Math.PI / 2; sh.position.set(-3.3, 0.01, -55); street.add(sh);

  const tiles = tileTex(9);
  let seed = 100;
  for (const side of [-1, 1]) {
    let z = 8;
    while (z > -110) {
      const w = 4.2 + rng(seed)() * 2.4, h = 5.6 + rng(seed + 1)() * 1.0, d = 6;
      const tint = side > 0 ? SUN_TINT : SHADE_TINT; // right side faces the low sun
      const fac = layerMaterial(facadeTex(seed++, w, h), { tint });
      const wall = flat(PAL.wood, [tint[0] * 0.8, tint[1] * 0.8, tint[2] * 0.8]);
      const mats = [wall, wall, wall, wall, wall, wall];
      mats[side > 0 ? 1 : 0] = fac; // the face that looks at the street
      const b = box(d, h, w, mats);
      // BoxGeometry face 0 = +x, 1 = -x; we rotate so the facade length runs along z
      b.position.set(side * (3.4 + d / 2), h / 2, z - w / 2);
      // facade texture is drawn across w: box depth axis (z) carries w after this layout
      street.add(b);
      // roof: tiled slope leaning toward the street + a lower eave between floors
      const roof = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.2, 2.6), layerMaterial(tiles, { tint, side: THREE.DoubleSide }));
      roof.rotation.order = 'YXZ'; roof.rotation.y = side * Math.PI / 2; roof.rotation.x = -0.95;
      roof.position.set(side * 3.55, h + 0.45, z - w / 2); street.add(roof);
      const eave = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.9), layerMaterial(tiles, { tint, side: THREE.DoubleSide }));
      eave.rotation.order = 'YXZ'; eave.rotation.y = side * Math.PI / 2; eave.rotation.x = -1.1;
      eave.position.set(side * 3.15, 3.2, z - w / 2); street.add(eave);
      z -= w + 0.05;
    }
  }
  // telegraph poles + sagging wires (right side)
  const poleMat = flat('#2a2226', [1, 1, 1]);
  const wireMat = poleMat;
  const poles = [];
  for (let z = 4; z > -100; z -= 13) {
    const p = box(0.18, 8.5, 0.18, poleMat); p.position.set(2.7, 4.25, z); street.add(p);
    const arm = box(1.4, 0.1, 0.1, poleMat); arm.position.set(2.7, 7.9, z); street.add(arm);
    poles.push(z);
  }
  for (let i = 0; i < poles.length - 1; i++) {
    for (const dx of [-0.6, 0, 0.6]) {
      const a = new THREE.Vector3(2.7 + dx, 7.95, poles[i]), b = new THREE.Vector3(2.7 + dx, 7.95, poles[i + 1]);
      const m = a.clone().lerp(b, 0.5); m.y -= 0.5;
      const curve = new THREE.QuadraticBezierCurve3(a, m, b);
      street.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.014, 4), wireMat));
    }
  }
  // distant hills (layered silhouettes) at the end of the street
  for (const [i, z, col] of [[0, -150, '#5d8f93'], [1, -200, '#7fb1b0'], [2, -260, '#a9cbc2']]) {
    const hill = part(-120, 0, 120, 40, 8, (g) => {
      const r = rng(300 + i); const pts = [[-120, 0]];
      for (let x = -120; x <= 120; x += 12) pts.push([x, 10 + r() * 14 + Math.sin(x * 0.03 + i) * 6]);
      pts.push([120, 0]); fillInk(g, pts, col, 0.6, { r });
    }, { fog: 0.4 });
    hill.position.set(0, -2, z); street.add(hill);
  }
  return street;
}

export function makeSky() {
  const geo = new THREE.SphereGeometry(900, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uFlash: SCENE_U.uFlash, uSun: { value: new THREE.Vector3(0.25, 0.12, -1).normalize() } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }`,
    fragmentShader: `uniform float uFlash; uniform vec3 uSun; varying vec3 vDir;
      void main(){
        float y = vDir.y;
        vec3 low = vec3(0.957,0.863,0.682), mid = vec3(0.55,0.77,0.77), top = vec3(0.25,0.51,0.59);
        vec3 c = mix(low, mid, smoothstep(-0.02, 0.25, y));
        c = mix(c, top, smoothstep(0.25, 0.95, y));
        float s = max(dot(vDir, uSun), 0.0);
        c += vec3(1.0,0.85,0.6) * (pow(s, 60.0) * 0.9 + pow(s, 6.0) * 0.18);
        c = mix(c, vec3(1.0,0.99,0.96), uFlash);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  return new THREE.Mesh(geo, mat);
}

export function cloud(seed, size) {
  return part(-0.62, -0.3, 0.62, 0.34, 900, (g) => {
    const r = rng(seed);
    const puffs = [];
    for (let i = 0; i < 7; i++) puffs.push([-0.36 + i * 0.12 + (r() - 0.5) * 0.04, -0.05 + r() * 0.12, 0.09 + r() * 0.08]);
    // NOTE: plain puffs only. No faces, no eyes, nothing in the sky but cloud.
    for (const [x, y, rad] of puffs) fillInk(g, ellipsePts(x, y, rad, rad * 0.85, 18), PAL.cream, 0.012, { r });
    g.fillStyle = PAL.cream; g.fillRect(-0.42, -0.16, 0.84, 0.12);
    for (const [x, y, rad] of puffs) { g.fillStyle = PAL.cream; g.beginPath(); g.ellipse(x, y, rad * 0.88, rad * 0.75, 0, 0, 7); g.fill(); }
    g.fillStyle = '#b9d3cf'; g.globalAlpha = 0.8; g.fillRect(-0.42, -0.2, 0.84, 0.1); g.globalAlpha = 1;
    line(g, [[-0.43, -0.2], [0.43, -0.2]], 0.012, PAL.ink, r);
  }, { fog: 0, side: THREE.DoubleSide });
}

export function makePlane() {
  return part(-0.6, -0.3, 0.6, 0.3, 1200, (g) => {
    const r = rng(77);
    // B-29-like silhouette from below: long thin wings, 4 engines, tail
    fillInk(g, [[-0.55, 0.02], [0.55, 0.02], [0.5, -0.04], [-0.5, -0.04]], '#b8c4c8', 0.01, { r });
    fillInk(g, [[-0.05, 0.25], [0.05, 0.25], [0.04, -0.25], [-0.04, -0.25]], '#c9d3d6', 0.01, { r });
    fillInk(g, [[-0.16, -0.2], [0.16, -0.2], [0.14, -0.24], [-0.14, -0.24]], '#b8c4c8', 0.01, { r });
    for (const x of [-0.36, -0.18, 0.18, 0.36]) fillInk(g, ellipsePts(x, 0.03, 0.025, 0.05, 10), '#8fa0a6', 0.008, { r });
  }, { fog: 0.15, side: THREE.DoubleSide });
}

export function makeParachute(seed) {
  return part(-0.6, -1.0, 0.6, 0.5, 600, (g) => {
    const r = rng(seed);
    const cap = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; cap.push([Math.cos(a) * 0.55, Math.sin(a) * 0.38]); }
    for (let i = 0; i < 6; i++) cap.push([0.55 - i * 0.22, (i % 2 ? -0.02 : 0.03)]);
    fillInk(g, cap, PAL.cream, 0.025, { r });
    for (const x of [-0.27, 0, 0.27]) line(g, [[x, 0.36 - Math.abs(x) * 0.5], [x * 0.95, 0.02]], 0.012, PAL.ink, r);
    for (const x of [-0.52, -0.2, 0.2, 0.52]) line(g, [[x, 0.01], [0, -0.7]], 0.008, PAL.ink, r);
    fillInk(g, [[-0.06, -0.68], [0.06, -0.68], [0.06, -0.92], [-0.06, -0.92]], '#8fa0a6', 0.015, { r });
  }, { fog: 0.1, side: THREE.DoubleSide });
}

export function makeBird(seed) {
  const m = part(-0.4, -0.2, 0.4, 0.2, 200, (g) => line(g, [[-0.35, 0.1], [0, -0.05], [0.35, 0.1]], 0.06, '#1d2a30', rng(seed)), { side: THREE.DoubleSide, fog: 0.6 });
  return m;
}

// floating dust specks: big soft dots that turn into bokeh when out of focus
export function makeDust(n, center, spread, seed) {
  const g = new THREE.Group(), r = rng(seed);
  const [c, cg] = canvas(64, 64); blob(cg, 32, 32, 30, 30, '#fff3dc', 1);
  const tex = texFrom(c);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.012), layerMaterial(tex, { fog: 0, opacity: 0.9 }));
    m.position.set(center.x + (r() - 0.5) * spread.x, center.y + (r() - 0.5) * spread.y, center.z + (r() - 0.5) * spread.z);
    m.userData.base = m.position.clone(); m.userData.ph = r() * 10;
    g.add(m);
  }
  g.userData.update = (t, cam) => g.children.forEach((m) => {
    m.position.copy(m.userData.base); m.position.y += Math.sin(t * 0.6 + m.userData.ph) * 0.05; m.position.x += Math.cos(t * 0.4 + m.userData.ph) * 0.05;
    m.quaternion.copy(cam.quaternion);
  });
  return g;
}
