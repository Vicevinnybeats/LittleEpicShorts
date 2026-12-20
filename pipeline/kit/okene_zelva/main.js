import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt, SB, SH, GA, BA, FL } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
// Okene: open sea + tug (origin), coast (z -300), seabed wreck site (SB, 35 m down), support ship (SH),
// interiors high above the sea (galley GA, bathroom BA, flooded upside-down cabin FL).
const DECK = 0;
// set origins come from story.js (SB, SH, GA, BA, FL)
const world = new THREE.Group(); scene.add(world);
const col = (c) => toon({ color: c });
const lit = (c) => new THREE.MeshBasicMaterial({ color: c, fog: true });
const glow = (c, o = 0.12) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
const canvasTex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const checker = (a, b, n = 4, grout = '#8a9ca3') => canvasTex(256, 256, (g, w) => { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); } g.strokeStyle = grout; g.lineWidth = 4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } });
const repTex = (t, rx, ry) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const MC = {
  hull: col('#c8452f'), hullDark: col('#2f2a2e'), white: col('#f1efe8'), whiteDim: col('#d9d6cc'), yellow: col('#e8b53a'), black: col('#26262b'),
  steel: col('#8e969f'), steelD: col('#5a616b'), tyre: col('#232327'), orange: col('#ef7d2c'), blue: col('#3d6fb5'), green: col('#4f8a4a'), red: col('#b8282b'),
  cream: col('#efe6cf'), wood: col('#8a5f3c'), rock: col('#7d8784'), rock2: col('#69716f'), weed: col('#4f8a4a'), weed2: col('#6a9a3a'),
  palm: col('#3f7a3a'), palm2: col('#5a9a3e'), trunk: col('#7a5a3a'), land: col('#6f9a4a'), hill: col('#4f7a4c'), beach: col('#e8d39a'),
  navy: col('#2f4f7a'), shipDeck: col('#8a948c'), brass: col('#c9a24a'), rope: col('#d9b46a'), cont1: col('#3d6fb5'), cont2: col('#4f8a4a'), cont3: col('#d9822b'),
  panel: col('#dfe3dc'), panel2: col('#c7cfc9'), pipe: col('#9a5a3a'), fish1: col('#f2a33a'), fish2: col('#f2d24a'), fish3: col('#5aa0d8'),
};
MC.deck = toon({ map: repTex(P.tex(P.planks(21)), 1, 1), color: '#cdb894' });
MC.sand = toon({ map: repTex(P.tex(P.dirt(23)), 40, 40), color: '#f0dcaa' });
MC.tileB = toon({ map: repTex(checker('#e9f2f4', '#cfe2e8'), 3, 3) });
MC.floorG = toon({ map: repTex(checker('#b9c4c6', '#8f9ea2', 4, '#6d7c80'), 3, 2) });
MC.wallG = toon({ color: '#f0e6cf' });
const winLit = lit('#ffd27a'), winDark = lit('#1d2a38'), lampOn = lit('#fff1c4');

// ---------- water (displaced near the tug, flat ring further out; seen from below it is the bright surface) ----------
const WAVE = `uniform float t, amp; uniform vec2 c0;
  float wv(vec2 p){ float d = length(p - c0); float k = amp * (1. - smoothstep(95., 145., d));
    return k*( .55*sin(p.x*.21 + t*1.25) + .38*sin(p.y*.29 - t*1.0 + p.x*.08) + .16*sin((p.x+p.y)*.62 + t*2.2) ); }`;
const makeWaterU = (deep, shal) => ({ t: { value: 0 }, amp: { value: 0.3 }, c0: { value: new THREE.Vector2(0, 0) }, deep: { value: new THREE.Color(deep) }, shal: { value: new THREE.Color(shal) }, glint: { value: new THREE.Color('#e9f6ff') }, under: { value: new THREE.Color('#9fe0e8') } });
const waterU = makeWaterU('#2f6f8f', '#5fa8bf');
const makeWaterMat = (U, disp) => new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...U }, fog: true, side: THREE.DoubleSide,
  vertexShader: `#include <fog_pars_vertex>
    ${WAVE} varying vec3 vW; varying float vH;
    void main(){ vec4 w = modelMatrix*vec4(position,1.); float h = ${disp ? 'wv(w.xz)' : '0.'}; w.y += h; vH = h; vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t, amp; uniform vec3 deep, shal, glint, under; varying vec3 vW; varying float vH;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*.18 + vec2(t*.05, -t*.08);
      float n = noise(p)*.6 + noise(p*2.3+7.)*.4;
      vec3 c = mix(deep, shal, .25 + .45*n + .5*clamp(vH/(amp+.01),-1.,1.)*.5);
      float streak = smoothstep(.8, .84, noise(vW.xz*vec2(1.6,.35) + vec2(t*.2, -t*.4))) * smoothstep(.55,.75,noise(vW.xz*.05+3.));
      float foam = smoothstep(.8, 1.0, vH/(amp+.01)) * step(.5, amp) * smoothstep(.45,.7,noise(vW.xz*1.7 + t));
      c = mix(c, glint, max(streak*.35, foam*.7));
      if(!gl_FrontFacing) c = mix(under, glint, .25*noise(vW.xz*.4 + t*.3));
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
const makeWaterNd = (U, disp) => new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
  vertexShader: `${WAVE} varying float vD; void main(){ vec4 w = modelMatrix*vec4(position,1.); w.y += ${disp ? 'wv(w.xz)' : '0.'}; vec4 mv = viewMatrix*w; vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }` });
const waterMat = makeWaterMat(waterU, true), waterMatFlat = makeWaterMat(waterU, false);
const seaNear = new THREE.Mesh(new THREE.PlaneGeometry(300, 300, 260, 260), waterMat); seaNear.rotation.x = -Math.PI / 2; seaNear.userData.nd = makeWaterNd(waterU, true); seaNear.receiveShadow = false; scene.add(seaNear);
const seaFar = new THREE.Mesh(new THREE.RingGeometry(140, 4000, 96, 1), waterMatFlat); seaFar.rotation.x = -Math.PI / 2; seaFar.position.y = -0.01; seaFar.userData.nd = makeWaterNd(waterU, false); scene.add(seaFar);
// flooded-cabin water (own uniforms: dark, small ripples)
const poolU = makeWaterU('#0f2f3a', '#2b5f6a'); poolU.amp.value = 0.05; poolU.glint.value.set('#9fc7cf');
const poolMat = makeWaterMat(poolU, true);
const pool = new THREE.Mesh(new THREE.PlaneGeometry(14, 6, 120, 50), poolMat); pool.rotation.x = -Math.PI / 2; pool.userData.nd = makeWaterNd(poolU, true); pool.receiveShadow = false; scene.add(pool);
pool.position.set(FL[0] - 2, FL[1] + 1.35, FL[2]);

// ---------- shared builders ----------
const ext = (shape, h) => { const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 12 }); g.rotateX(-Math.PI / 2); return g; };
const plan = (s = 1) => { const p = new THREE.Shape(), B = 3 * s, L0 = -8.5 * s, L1 = 9.5 * s;
  p.moveTo(L0 + 0.8 * s, -B); p.lineTo(4 * s, -B); p.quadraticCurveTo(8.2 * s, -B * 0.82, L1, 0); p.quadraticCurveTo(8.2 * s, B * 0.82, 4 * s, B); p.lineTo(L0 + 0.8 * s, B); p.quadraticCurveTo(L0, B, L0, 0); p.quadraticCurveTo(L0, -B, L0 + 0.8 * s, -B); return p; };
const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
const ring = (R, r) => new THREE.TorusGeometry(R, r, 10, 28);
const signMat = (text, opts = {}) => {
  const { bg = '#f4efe2', fg = '#2b2430', w = 1024, h = 300, border = '#2b2430', font = 150 } = opts;
  const t = canvasTex(w, h, (g) => { g.fillStyle = border; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(18, 18, w - 36, h - 36);
    g.fillStyle = fg; g.font = `900 ${font}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 6); });
  return toon({ map: t, side: THREE.DoubleSide });
};
const sign = (text, w, h, opts, x, y, z, parent, ry = 0, rz = 0) => { const m = add(new THREE.PlaneGeometry(w, h), signMat(text, { h: Math.round(1024 * h / w), font: Math.round(1024 * h / w * 0.5), ...opts }), x, y, z, parent, { cast: false }); m.rotation.set(0, ry, rz); return m; };

function makeTug() {
  const g = new THREE.Group(); const parts = { wins: [], lights: [] };
  add(ext(plan(), 3.3), MC.hull, 0, -1.9, 0, g);
  add(ext(plan(1.01), 1.25), MC.hullDark, 0, -1.96, 0, g);
  add(ext(plan(1.012), 0.2), MC.white, 0, 0.85, 0, g, { cast: false });
  add(ext(plan(0.94), 0.06), MC.deck, 0, 1.4, 0, g, { cast: false });
  // bulwark rail around the deck
  for (let x = -7.6; x <= 5.2; x += 1.6) for (const s of [-1, 1]) add(cyl(0.05, 0.05, 0.9, 6), MC.white, x, 1.85, s * 2.75, g);
  for (const s of [-1, 1]) add(box(13, 0.08, 0.08), MC.white, -1.2, 2.3, s * 2.75, g);
  // tyre fenders along the hull
  for (let x = -6; x <= 5; x += 2.2) for (const s of [-1, 1]) { const t = add(ring(0.42, 0.17), MC.tyre, x, 0.45, s * 3.08, g); }
  // deckhouse + bridge
  add(tbox(6.2, 2.4, 4.4, 2), MC.white, 1.6, 2.6, 0, g);
  add(tbox(4.4, 1.9, 5.0, 2), MC.white, 2.6, 4.75, 0, g);
  add(box(4.9, 0.16, 5.6), MC.black, 2.6, 5.78, 0, g);
  for (const z of [-1.6, -0.55, 0.5, 1.55]) parts.wins.push(add(box(0.06, 0.7, 0.85), winLit, 4.83, 4.9, z, g, { cast: false }));
  for (const s of [-1, 1]) for (const x of [1.4, 2.6, 3.7]) parts.wins.push(add(box(0.8, 0.6, 0.06), winLit, x, 4.9, s * 2.53, g, { cast: false }));
  for (const s of [-1, 1]) for (const x of [0, 2.2]) parts.wins.push(add(box(0.7, 0.55, 0.06), winLit, x, 2.9, s * 2.23, g, { cast: false }));
  add(box(0.06, 1.8, 0.9), MC.steelD, 4.72, 2.3, 0.9, g, { cast: false });
  for (const s of [-1, 1]) { const r = add(ring(0.36, 0.09), MC.orange, 0.4, 2.8, s * 2.27, g); r.rotation.y = 0; }
  // mast, radar, nav lights
  add(cyl(0.09, 0.11, 3.6, 8), MC.white, 3.4, 7.6, 0, g); add(box(0.08, 0.08, 1.8), MC.white, 3.4, 8.4, 0, g);
  const radar = add(box(0.18, 0.12, 1.6), MC.black, 3.4, 9.5, 0, g);
  for (const [z, c] of [[-0.9, '#ff4a3a'], [0.9, '#4aff7a'], [0, '#fff6d0']]) parts.lights.push(add(new THREE.SphereGeometry(0.12, 10, 8), lit(c), 3.4, z ? 8.5 : 9.55, z, g, { cast: false }));
  // funnel
  add(cyl(0.7, 0.85, 2.6, 18), MC.yellow, -1.0, 5.0, 0, g); add(cyl(0.72, 0.72, 0.4, 18), MC.black, -1.0, 6.4, 0, g);
  // aft deck: winch drum, A-frame, bitts, container, coiled rope
  const drum = add(cyl(0.55, 0.55, 1.8, 16), MC.orange, -3.6, 2.0, 0, g); drum.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) add(box(0.3, 1.0, 0.3), MC.steelD, -3.6, 1.9, s * 1.05, g);
  for (const s of [-1, 1]) { const a = add(cyl(0.12, 0.14, 4.2, 10), MC.yellow, -7.4, 3.4, s * 2.1, g); a.rotation.x = s * 0.18; }
  add(cyl(0.12, 0.12, 4.5, 10), MC.yellow, -7.4, 5.45, 0, g).rotation.x = Math.PI / 2;
  for (const x of [-6, -5.2]) for (const s of [-1, 1]) add(cyl(0.16, 0.16, 0.5, 10), MC.black, x, 1.7, s * 2.2, g);
  add(tbox(2.0, 1.1, 1.4, 1), MC.blue, -5.4, 2.0, -1.3, g);
  add(ring(0.45, 0.13), MC.rope, -5.3, 1.55, 1.4, g).rotation.x = Math.PI / 2;
  parts.radar = radar;
  return { g, ...parts };
}

// ---------- surface tug at the origin ----------
const tug = makeTug(); world.add(tug.g);
// ---------- coast: beach, land, palms, hills (z ~ -300) ----------
{ const r = P.rng(77);
  add(box(1600, 2, 60), MC.land, 0, 0.6, -320, world, { cast: false });
  add(box(1600, 1.2, 14), MC.beach, 0, 0.2, -286, world, { cast: false });
  for (let i = 0; i < 70; i++) { const x = -700 + r() * 1400, z = -300 - r() * 40, h = 7 + r() * 6; const p = new THREE.Group(); p.position.set(x, 1.4, z); world.add(p);
    const tr = add(cyl(0.25, 0.4, h, 6), MC.trunk, 0, h / 2, 0, p); tr.rotation.z = (r() - 0.5) * 0.3;
    for (let k = 0; k < 7; k++) { const lg = new THREE.Group(); lg.position.set(0, h, 0); lg.rotation.y = k * 0.9; p.add(lg); const lf = add(box(4.2, 0.12, 1.1), k % 2 ? MC.palm : MC.palm2, 1.9, -0.7, 0, lg, { cast: false }); lf.rotation.z = -0.45; }
    add(new THREE.SphereGeometry(0.55, 8, 6), MC.trunk, 0, h, 0, p, { cast: false }); }
  for (let i = 0; i < 24; i++) { const h = add(new THREE.SphereGeometry(30 + r() * 30, 16, 8), i % 2 ? MC.hill : MC.land, -800 + i * 70, -10, -380 - r() * 60, world, { cast: false }); h.scale.y = 0.6; }
}

// ---------- seabed wreck site ----------
const wreck = makeTug(); world.add(wreck.g); wreck.wins.forEach((w) => (w.material = winDark)); wreck.lights.forEach((w) => (w.visible = false));
const sinker = makeTug(); world.add(sinker.g); sinker.wins.forEach((w) => (w.material = winDark)); sinker.lights.forEach((w) => (w.visible = false));
const seabed = new THREE.Group(); seabed.position.set(...SB); world.add(seabed);
add(new THREE.PlaneGeometry(700, 700), MC.sand, 0, 0, 0, seabed, { cast: false }).rotation.x = -Math.PI / 2;
const weeds = [];
{ const r = P.rng(55);
  for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = 9 + r() * 40, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 4 && Math.abs(x) < 14) continue;
    const s = 0.4 + r() * 1.6, m = add(new THREE.DodecahedronGeometry(s, 1), i % 2 ? MC.rock : MC.rock2, x, s * 0.3, z, seabed); m.scale.y = 0.55; }
  for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = 6 + r() * 30, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 3 && Math.abs(x) < 12) continue;
    const h = 0.8 + r() * 1.8, w = add(new THREE.ConeGeometry(0.12, h, 5), i % 2 ? MC.weed : MC.weed2, x, h / 2, z, seabed); w.userData.ph = r() * 6; w.userData.h = h; weeds.push(w); }
  for (let i = 0; i < 5; i++) add(tbox(0.9, 0.6, 0.6, 1), MC.wood, -10 + i * 4.5 + r(), 0.25, 5 + r() * 3, seabed).rotation.y = r() * 3;
}
// downline from the surface to the wreck (divers follow it)
const downline = add(cyl(0.04, 0.04, 34, 6), MC.rope, 6, 17, 4, seabed, { cast: false });
// light shafts from the surface
const shafts = [];
{ const r = P.rng(8); for (let i = 0; i < 9; i++) { const s = add(new THREE.PlaneGeometry(3 + r() * 4, 70), glow('#bff3ff', 0.07), -30 + i * 7 + r() * 3, 18, -12 + r() * 20, seabed, { cast: false }); s.rotation.set(0.0, r() * 3, 0.25 - r() * 0.5); s.userData.ndSkip = true; shafts.push(s); } }
// fish
const fish = [];
{ const r = P.rng(5); for (let i = 0; i < 18; i++) { const f = new THREE.Group(); const m = [MC.fish1, MC.fish2, MC.fish3][i % 3];
  const b = add(new THREE.SphereGeometry(0.25, 12, 8), m, 0, 0, 0, f); b.scale.set(1.6, 0.8, 0.5); const t = add(new THREE.ConeGeometry(0.18, 0.35, 4), m, -0.48, 0, 0, f); t.rotation.z = Math.PI / 2;
  f.userData = { a: r() * 6.28, R: 6 + r() * 14, y: 2 + r() * 8, sp: 0.2 + r() * 0.3, cx: -6 + r() * 12, cz: -4 + r() * 8 }; seabed.add(f); fish.push(f); } }

// ---------- support ship ----------
const ship = new THREE.Group(); ship.position.set(...SH); world.add(ship);
add(tbox(44, 6, 14, 2), MC.navy, 0, 1, 0, ship); add(box(44.2, 0.5, 14.2), MC.white, 0, 3.9, 0, ship, { cast: false });
add(box(42, 0.2, 13), MC.shipDeck, 0, 4.1, 0, ship, { cast: false });
add(tbox(10, 7, 12, 2), MC.white, 15, 7.6, 0, ship); add(tbox(7, 2.4, 11, 2), MC.white, 15.5, 12.3, 0, ship);
for (const z of [-4, -2, 0, 2, 4]) add(box(0.06, 1.0, 1.3), winDark, 10, 12.4, z, ship, { cast: false });
for (const z of [-4, -1.5, 1, 3.5]) add(box(0.06, 0.8, 1.1), winDark, 10, 8.6, z, ship, { cast: false });
sign('CREW ONLY', 2.2, 0.45, { bg: '#f2c230' }, 9.97, 6.6, -1.5, ship, -Math.PI / 2);
add(box(0.06, 2.1, 1.0), MC.steelD, 9.97, 5.2, -1.5, ship, { cast: false });
for (let x = -21; x <= 9; x += 1.8) for (const s of [-1, 1]) add(cyl(0.05, 0.05, 1.1, 6), MC.yellow, x, 4.75, s * 6.4, ship);
for (const s of [-1, 1]) add(box(30, 0.08, 0.08), MC.yellow, -6, 5.3, s * 6.4, ship);
// decompression chamber
const chamber = new THREE.Group(); chamber.position.set(-2, 5.55, 1.8); ship.add(chamber);
add(cyl(1.25, 1.25, 4.6, 28), MC.white, 0, 0, 0, chamber).rotation.z = Math.PI / 2;
for (const s of [-1, 1]) { const c = add(new THREE.SphereGeometry(1.25, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), MC.whiteDim, s * 2.3, 0, 0, chamber); c.rotation.z = -s * Math.PI / 2; c.scale.y = 0.4; }
for (const x of [-1.4, 1.4]) add(box(0.4, 1.0, 2.0), MC.steelD, x, -1.2, 0, chamber);
const port = add(ring(0.38, 0.09), MC.brass, 0.2, 0.25, 1.24, chamber); const portGlass = add(new THREE.CircleGeometry(0.36, 24), lit('#ffe7b0'), 0.2, 0.25, 1.23, chamber, { cast: false });
for (const x of [-1.6, 1.6]) for (const y of [-0.5, 0.5]) add(cyl(0.05, 0.05, 0.12, 6), MC.steelD, x, y, 1.26, chamber).rotation.x = Math.PI / 2;
sign('DECO CHAMBER', 2.2, 0.42, { bg: '#e9f2f4', fg: '#1f3a5a' }, -1.2, 0.85, 1.16, chamber, 0, 0);
// gauge panel next to it
const gp = new THREE.Group(); gp.position.set(2.6, 4.2, 3.8); ship.add(gp);
add(tbox(1.6, 1.9, 0.4, 1), MC.panel2, 0, 0.95, 0, gp);
const needles = [];
for (const [x, y] of [[-0.45, 1.5], [0.45, 1.5], [-0.45, 0.95], [0.45, 0.95]]) { add(cyl(0.2, 0.2, 0.06, 18), MC.white, x, y, 0.22, gp).rotation.x = Math.PI / 2; const n = add(box(0.03, 0.16, 0.02), MC.red, x, y + 0.06, 0.26, gp, { cast: false }); n.userData.base = [x, y]; needles.push(n); }
add(cyl(0.035, 0.035, 2.2, 6), MC.black, 1.4, 4.6, 2.8, ship).rotation.z = Math.PI / 2;
// crane + boom, containers, gas bottles, hose reels
add(cyl(0.6, 0.7, 6, 12), MC.yellow, -1, 7, -5.2, ship); const boom = add(box(14, 0.5, 0.5), MC.yellow, 4.5, 11.5, -5.2, ship); boom.rotation.z = 0.5;
add(cyl(0.02, 0.02, 7, 4), MC.black, 9.4, 11.2, -5.2, ship, { cast: false }); add(box(0.6, 0.4, 0.6), MC.red, 9.4, 7.6, -5.2, ship);
add(tbox(6, 2.6, 2.4, 2), MC.cont1, -9, 5.4, 4.2, ship); add(tbox(6, 2.6, 2.4, 2), MC.cont3, -9.6, 5.4, -3.8, ship); add(tbox(4, 2.6, 2.4, 2), MC.cont2, 4.5, 5.4, -4.6, ship);
sign('DIVE CONTROL', 2.6, 0.5, { bg: '#f4efe2' }, -9, 6.0, 5.42, ship);
for (let i = 0; i < 6; i++) add(cyl(0.22, 0.22, 1.5, 12), i % 2 ? MC.green : MC.black, 6 + (i % 3) * 0.5, 4.95, 3.9 + Math.floor(i / 3) * 0.5, ship);
for (let i = 0; i < 2; i++) { const h = add(ring(0.6, 0.16), MC.yellow, -15 + i * 1.6, 4.4, 1.0, ship); h.rotation.x = Math.PI / 2; }
sign('DIVE SCHOOL', 2.8, 0.55, { bg: '#2f7fb8', fg: '#ffffff', border: '#1b2430' }, -21.93, 6.2, 0, ship, Math.PI / 2);
add(tbox(0.3, 3.4, 4.0, 1), MC.white, -22.1, 5.6, 0, ship);

// ---------- interior rooms (open towards +z) ----------
const room = (o, w, d, h, wallMat, floorMat, ceilMat) => { const g = new THREE.Group(); g.position.set(...o); world.add(g);
  add(box(w, 0.12, d), floorMat, 0, -0.06, 0, g, { cast: false }); add(box(w, 0.12, d), ceilMat, 0, h + 0.06, 0, g, { cast: false });
  add(box(w, h, 0.12), wallMat, 0, h / 2, -d / 2, g); for (const s of [-1, 1]) add(box(0.12, h, d), wallMat, s * w / 2, h / 2, 0, g); return g; };
// galley
const galley = room(GA, 7, 5, 2.7, MC.wallG, MC.floorG, MC.whiteDim);
add(tbox(1.5, 0.9, 0.75, 1), MC.steel, -1.3, 0.45, -2.1, galley); add(box(1.5, 0.05, 0.75), MC.black, -1.3, 0.92, -2.1, galley);
const pot = add(cyl(0.26, 0.24, 0.4, 16), MC.steelD, -1.6, 1.15, -2.1, galley); add(cyl(0.22, 0.22, 0.1, 16), MC.red, -0.9, 1.0, -2.05, galley);
add(tbox(2.6, 0.9, 0.7, 1), MC.cream, 1.6, 0.45, -2.12, galley); add(box(2.7, 0.08, 0.78), MC.wood, 1.6, 0.94, -2.1, galley);
add(tbox(2.6, 0.7, 0.4, 1), MC.cream, 1.6, 2.0, -2.25, galley);
for (let i = 0; i < 5; i++) add(cyl(0.16, 0.16, 0.03, 16), MC.white, 0.8 + i * 0.36, 1.08, -2.3, galley).rotation.x = Math.PI / 2 - 0.25;
for (let i = 0; i < 4; i++) add(cyl(0.06, 0.05, 0.12, 10), [MC.red, MC.blue, MC.yellow, MC.green][i], 1.0 + i * 0.4, 1.04, -1.9, galley);
const pans = []; add(cyl(0.02, 0.02, 2.2, 6), MC.steelD, 1.7, 2.3, -1.7, galley).rotation.z = Math.PI / 2;
for (let i = 0; i < 4; i++) { const pg = new THREE.Group(); pg.position.set(0.9 + i * 0.55, 2.3, -1.7); galley.add(pg); add(cyl(0.01, 0.01, 0.35, 4), MC.black, 0, -0.17, 0, pg); const pn = add(cyl(0.16 + i * 0.02, 0.14, 0.06, 14), i % 2 ? MC.steelD : MC.pipe, 0, -0.42, 0, pg); pn.rotation.x = Math.PI / 2; pans.push(pg); }
add(ring(0.3, 0.06), MC.brass, 0.3, 1.75, -2.43, galley); const gPort = add(new THREE.CircleGeometry(0.29, 20), winDark, 0.3, 1.75, -2.42, galley, { cast: false });
{ const cal = toon({ map: canvasTex(400, 520, (g, w, h) => { g.fillStyle = '#2b2430'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf6ea'; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = '#c0392b'; g.fillRect(10, 10, w - 20, 150);
  g.fillStyle = '#fff'; g.font = '900 96px "Arial Black", Arial'; g.textAlign = 'center'; g.fillText('MAY', w / 2, 110); g.fillStyle = '#2b2430'; g.font = '900 70px "Arial Black", Arial'; g.fillText('2013', w / 2, 240);
  g.strokeStyle = '#9a8f80'; g.lineWidth = 3; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) g.strokeRect(30 + i * 57, 280 + j * 55, 57, 55); }) });
  add(new THREE.PlaneGeometry(0.5, 0.66), cal, 3.2, 1.35, -2.43, galley, { cast: false }); }
sign('GALLEY', 1.3, 0.32, { bg: '#2f7fb8', fg: '#fff' }, -3.43, 2.25, 0.4, galley, Math.PI / 2);
add(box(0.06, 2.0, 0.9), MC.wood, -3.43, 1.0, 0.4, galley, { cast: false });
const gLamp = new THREE.Group(); gLamp.position.set(0.3, 2.7, -0.6); galley.add(gLamp); add(cyl(0.01, 0.01, 0.4, 4), MC.black, 0, -0.2, 0, gLamp); add(cyl(0.08, 0.28, 0.2, 16), MC.yellow, 0, -0.45, 0, gLamp); add(new THREE.SphereGeometry(0.09, 10, 8), lampOn, 0, -0.55, 0, gLamp, { cast: false });
add(tbox(1.4, 0.06, 0.9, 1), MC.wood, 2.2, 0.76, 0.6, galley); add(cyl(0.05, 0.05, 0.74, 6), MC.steelD, 2.2, 0.37, 0.6, galley);
for (const s of [-1, 1]) add(cyl(0.2, 0.2, 0.5, 12), MC.red, 2.2 + s * 0.85, 0.25, 0.6, galley);
// bathroom
const bath = room(BA, 2.8, 2.8, 2.5, MC.tileB, MC.floorG, MC.whiteDim);
add(cyl(0.14, 0.2, 0.75, 12), MC.white, 0.3, 0.37, -1.2, bath); add(box(0.65, 0.16, 0.45), MC.white, 0.3, 0.82, -1.18, bath);
add(box(0.6, 0.75, 0.04), lit('#bfe3ef'), 0.3, 1.55, -1.37, bath, { cast: false }); add(box(0.68, 0.06, 0.06), MC.steel, 0.3, 1.96, -1.36, bath);
add(cyl(0.02, 0.02, 0.18, 6), MC.steel, 0.3, 0.98, -1.32, bath);
add(tbox(0.45, 0.42, 0.6, 1), MC.white, -0.95, 0.21, -1.0, bath); add(box(0.45, 0.5, 0.18), MC.white, -0.95, 0.65, -1.32, bath);
add(cyl(0.015, 0.015, 0.6, 6), MC.steel, 1.38, 1.2, -0.4, bath).rotation.x = Math.PI / 2; add(box(0.04, 0.5, 0.4), MC.blue, 1.37, 0.95, -0.4, bath);
add(ring(0.22, 0.05), MC.brass, -0.6, 1.7, -1.39, bath); add(new THREE.CircleGeometry(0.21, 20), winDark, -0.6, 1.7, -1.38, bath, { cast: false });
add(cyl(0.05, 0.05, 2.5, 8), MC.pipe, 1.25, 1.25, -1.25, bath);
const bBulb = new THREE.Group(); bBulb.position.set(0, 2.5, -0.3); bath.add(bBulb); add(cyl(0.008, 0.008, 0.5, 4), MC.black, 0, -0.25, 0, bBulb); add(new THREE.SphereGeometry(0.08, 10, 8), lampOn, 0, -0.55, 0, bBulb, { cast: false });
sign('NO SMOKING', 0.9, 0.22, { bg: '#fff', fg: '#c0392b' }, -1.38, 2.0, 0.3, bath, Math.PI / 2);

// flooded, upside-down corridor (x -8..0) + cabin (x 0..4). Old floor (planks) is now the ceiling at y=2.6.
const fl = new THREE.Group(); fl.position.set(...FL); world.add(fl);
const FLW = col('#d8d2c0'), FLS = col('#a7a497');
add(box(8, 0.12, 1.8), MC.deck, -4, 2.66, 0, fl, { cast: false }); add(box(8, 2.6, 0.12), FLW, -4, 1.3, -0.9, fl); add(box(8, 2.6, 0.12), FLW, -4, 1.3, 0.9, fl);
add(box(8, 0.12, 1.8), FLS, -4, -0.06, 0, fl, { cast: false });
add(box(4.4, 0.12, 4.4), MC.deck, 2.2, 2.66, 0, fl, { cast: false }); add(box(4.4, 2.6, 0.12), FLW, 2.2, 1.3, -2.2, fl); add(box(0.12, 2.6, 4.4), FLW, 4.4, 1.3, 0, fl);
add(box(4.4, 0.12, 4.4), FLS, 2.2, -0.06, 0, fl, { cast: false });
for (const z of [-2.2, -0.6]) add(box(0.12, 2.6, z === -2.2 ? 1.6 : 0.01), FLW, 0, 1.3, z / 1.5, fl);
add(box(0.12, 2.6, 1.4), FLW, 0, 1.3, -1.6, fl); add(box(0.12, 2.6, 1.4), FLW, 0, 1.3, 1.6, fl);
// cabin front wall with an open gap for the camera (z +2.2), keep low part
add(box(4.4, 0.9, 0.12), FLW, 2.2, 0.45, 2.2, fl);
// steel ribs + pipes now running along the floor-ceiling
for (let x = -7.5; x <= 4; x += 1.5) add(box(0.14, 0.18, 1.8), FLS, x, 2.5, 0, fl);
for (const z of [-0.6, 0.6]) add(cyl(0.06, 0.06, 12, 8), MC.pipe, -2, 2.38, z, fl).rotation.z = Math.PI / 2;
const cables = []; for (let i = 0; i < 5; i++) { const c = add(cyl(0.015, 0.015, 0.7 + (i % 3) * 0.3, 4), MC.black, -7.4 + i * 1.5, 2.3 - (i % 3) * 0.15, (i % 2 ? 0.5 : -0.4), fl); cables.push(c); }
// upside-down furniture: table and chair hang from the ceiling, bunk on the wall, door upside down
{ const tb = new THREE.Group(); tb.position.set(3.4, 2.6, -1.4); fl.add(tb); add(box(1.0, 0.06, 0.7), MC.wood, 0, -0.72, 0, tb); for (const [x, z] of [[-0.42, -0.28], [0.42, -0.28], [-0.42, 0.28], [0.42, 0.28]]) add(cyl(0.03, 0.03, 0.7, 6), MC.wood, x, -0.35, z, tb);
  const ch = new THREE.Group(); ch.position.set(2.4, 2.6, -1.7); ch.rotation.y = 0.4; fl.add(ch); add(box(0.45, 0.05, 0.45), MC.red, 0, -0.45, 0, ch); add(box(0.45, 0.5, 0.05), MC.red, 0, -0.75, -0.2, ch); for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) add(cyl(0.02, 0.02, 0.45, 6), MC.steelD, x, -0.22, z, ch);
  add(box(2.0, 0.25, 0.85), MC.navy, 3.2, 1.0, 1.6, fl); add(box(2.0, 0.12, 0.85), MC.white, 3.2, 0.82, 1.6, fl);
  const dr = add(box(0.06, 2.0, 0.85), MC.wood, 0.42, 1.6, -0.62, fl); dr.rotation.y = -0.9;
  sign('CABIN', 0.6, 0.18, { bg: '#f4efe2' }, 0.06, 1.0, 0.0, fl, Math.PI / 2, Math.PI);
  add(ring(0.25, 0.06), MC.brass, 4.33, 1.8, -0.8, fl).rotation.y = Math.PI / 2; add(new THREE.CircleGeometry(0.24, 18), winDark, 4.32, 1.8, -0.8, fl, { cast: false }).rotation.y = -Math.PI / 2;
  add(box(0.5, 0.06, 0.06), MC.steel, 2.0, 1.7, -2.12, fl); }
// floating debris on the water
const floaters = [];
{ const items = [[box(0.5, 0.3, 0.4), MC.wood, 3.8, -1.5], [box(0.6, 0.18, 0.4), MC.white, 1.0, -1.6], [cyl(0.06, 0.06, 0.32, 8), MC.green, 0.6, -1.1], [box(0.4, 0.16, 0.3), MC.orange, -2.5, 0.3], [box(0.3, 0.04, 0.4), MC.cream, 3.3, -0.9], [box(0.3, 0.04, 0.4), MC.cream, 0.5, -0.7]];
  items.forEach(([geo, m, x, z], i) => { const f = add(geo, m, x, 1.35, z, fl); f.userData = { x, z, ph: i * 1.3 }; floaters.push(f); }); }

// ---------- lights (lamp, torch) + FX pools ----------
const lamp = new THREE.PointLight('#ffd9a0', 0, 9, 1.6); scene.add(lamp);
const torch = new THREE.SpotLight('#fff3d0', 0, 22, 0.42, 0.55, 1.2); scene.add(torch); scene.add(torch.target);
const beam = new THREE.Mesh(new THREE.ConeGeometry(1.2, 6, 24, 1, true), glow('#fff3c8', 0.14)); beam.geometry.translate(0, -3, 0); beam.userData.ndSkip = true; scene.add(beam); beam.visible = false;
const mkPool = (n, geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, n); m.userData.ndSkip = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
const rainM = mkPool(900, new THREE.BoxGeometry(0.025, 1.3, 0.025), new THREE.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.45, depthWrite: false }));
const bubM = mkPool(400, new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#e6fbff', transparent: true, opacity: 0.75, depthWrite: false }));
const puffM = mkPool(80, new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false }));
const sprayM = mkPool(260, new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: '#eaf8ff', transparent: true, opacity: 0.8, depthWrite: false }));

// clouds: painted billboards far away (no fog, no ink)
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }
// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 }, seed: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, seed; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.; if (abs(c.r-.5)+abs(c.g-1.)+abs(c.b-.5) < .01) return 0.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    { float lz = clamp(dot(c, vec3(.299,.587,.114)), 0., 1.);
      c = mix(c, c*vec3(.74,.86,1.2), (1.-lz)*.55);          // cobalt shadows
      c = mix(c, c*vec3(1.12,.97,.84), smoothstep(.35,.95,lz)*.5); // peach light
      vec2 gp = floor(vUv*res/1.5); float n = hh(gp + seed*17.13) - .5; c += n*.05;   // film grain
      float sp = step(.9965, hh(gp*.37 + seed*3.1)); c = mix(c, c*.55, sp*.6); }   // riso speckle
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint); waterU.under.value.set(L.under || '#9fe0e8');
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}
const dummy = new THREE.Object3D();
const fillPool = (m, items) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]); dummy.rotation.set(it[4] || 0, 0, it[5] || 0); const s = it[3]; dummy.scale.set(s, it[6] ?? s, s); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
function worldState(W, f, cam) {
  const t = f / 30;
  waterU.t.value = t; waterU.amp.value = W.amp ?? 0.3; poolU.t.value = t; poolU.amp.value = W.poolAmp ?? 0.05;
  pool.position.y = FL[1] + (W.wl ?? 1.35);
  // surface tug
  const T0 = W.tug || {}; tug.g.position.set(T0.x ?? 0, T0.y ?? 0, T0.z ?? 0); tug.g.rotation.set(T0.roll ?? 0, T0.yaw ?? 0, T0.pitch ?? 0); tug.g.visible = T0.vis !== false;
  tug.wins.forEach((w) => (w.material = T0.lit === false ? winDark : winLit)); tug.lights.forEach((l) => (l.visible = T0.lit !== false));
  tug.radar.rotation.y = t * 2.5;
  // wreck (upside down, resting on the sand) and the sinking copy
  wreck.g.position.set(SB[0] + 1, SB[1] + 4.6, SB[2]); wreck.g.rotation.set(Math.PI - 0.08, 0.35, 0.04); wreck.g.visible = W.wreck !== false;
  const S0 = W.sinker; sinker.g.visible = !!S0; if (S0) { sinker.g.position.set(SB[0] + 1 + (S0.x || 0), S0.y, SB[2]); sinker.g.rotation.set(S0.roll, 0.35 * (S0.k ?? 1), S0.pitch || 0); }
  if (S0) wreck.g.visible = false;
  // seabed life
  weeds.forEach((w) => { w.rotation.z = 0.18 * Math.sin(t * 1.3 + w.userData.ph); w.rotation.x = 0.1 * Math.sin(t * 0.9 + w.userData.ph * 1.7); });
  fish.forEach((g) => { const u = g.userData, a = u.a + t * u.sp; g.position.set(u.cx + Math.cos(a) * u.R, u.y + 0.4 * Math.sin(a * 3), u.cz + Math.sin(a) * u.R * 0.6); g.rotation.y = -a - Math.PI / 2; g.children[1].rotation.y = 0.4 * Math.sin(t * 12 + u.a); });
  shafts.forEach((s, i) => { s.material.opacity = 0.05 + 0.03 * Math.sin(t * 0.7 + i * 1.9); });
  downline.visible = !!W.downline;
  // galley / bathroom sway
  const sw = W.swing ?? 0; pans.forEach((p, i) => { p.rotation.z = sw * 0.6 * Math.sin(t * 1.6 + i * 0.4); p.rotation.x = sw * 0.25 * Math.sin(t * 1.1 + i); });
  gLamp.rotation.z = sw * 0.5 * Math.sin(t * 1.6); bBulb.rotation.z = (W.bulbSwing ?? sw) * 0.7 * Math.sin(t * 2.0); bBulb.rotation.x = (W.bulbSwing ?? sw) * 0.3 * Math.sin(t * 1.3);
  gPort.material = W.portLit ? winLit : winDark;
  // flooded cabin bits
  floaters.forEach((m, i) => { const u = m.userData; m.position.set(u.x + 0.08 * Math.sin(t * 0.5 + u.ph), (W.wl ?? 1.35) + 0.04 + 0.025 * Math.sin(t * 1.4 + u.ph), u.z + 0.06 * Math.cos(t * 0.4 + u.ph)); m.rotation.y = u.ph + 0.2 * Math.sin(t * 0.3 + u.ph); });
  cables.forEach((c, i) => { c.rotation.z = 0.12 * Math.sin(t * 0.8 + i); });
  needles.forEach((n, i) => { n.rotation.z = -0.6 + 0.25 * Math.sin(t * 0.6 + i * 1.7) - (W.gauge ?? 0); });
  portGlass.material.color.set(W.chamberLit === false ? '#3a4a5a' : '#ffe7b0');
  // lights
  const Lp = W.lamp; lamp.intensity = Lp ? Lp.i : 0; if (Lp) { lamp.position.set(...Lp.pos); lamp.color.set(Lp.col || '#ffd9a0'); lamp.distance = Lp.d || 9; }
  const To = W.torch; torch.intensity = To ? To.i : 0; beam.visible = !!(To && To.beam);
  if (To) { torch.position.set(...To.pos); torch.target.position.set(...To.look); torch.target.updateMatrixWorld();
    const d = new THREE.Vector3(...To.look).sub(new THREE.Vector3(...To.pos)).normalize(); beam.position.set(...To.pos); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d); beam.scale.setScalar(To.beamS || 1); beam.material.opacity = To.beamO ?? 0.14; }
  clouds.forEach((c) => (c.visible = W.clouds !== false));
  // rain around the camera
  const rn = W.rain ? Math.round(900 * W.rain) : 0, rr = [];
  for (let i = 0; i < rn; i++) { const x = cam.position.x + (hash(i) - 0.5) * 40, z = cam.position.z + (hash(i + 500) - 0.5) * 40, H = 24, y = cam.position.y + 10 - ((t * 22 + hash(i + 900) * H) % H); rr.push([x, y, z, 1, 0.25, 0.12]); }
  fillPool(rainM, rr);
  // bubbles: emitters {p, n, r, rise, spread, h, seed}
  const bb = [];
  for (const e of W.bubbles || []) for (let i = 0; i < e.n; i++) { const s = (e.seed || 0) * 97 + i, H = e.h || 6, ph = (t * (e.rise || 1.2) + hash(s) * H) % H;
    bb.push([e.p[0] + (hash(s + 1) - 0.5) * e.spread + 0.08 * Math.sin(t * 3 + i), e.p[1] + ph, e.p[2] + (hash(s + 2) - 0.5) * e.spread, (e.r || 0.06) * (0.5 + hash(s + 3)) * (ph < 0.3 ? ph / 0.3 : 1)]); }
  fillPool(bubM, bb);
  // breath puffs {p, k}
  const pp = []; for (const e of W.puffs || []) for (let i = 0; i < 6; i++) { const u = (e.k + i * 0.08) % 1; pp.push([e.p[0] + 0.12 + u * 0.3, e.p[1] - 0.06 + u * 0.1, e.p[2] + 0.05 + u * 0.15, 0.012 + u * 0.035]); }
  fillPool(puffM, pp);
  // spray / splash bursts {p, k (0..1), n, r, up}
  const sp = []; for (const e of W.spray || []) for (let i = 0; i < (e.n || 40); i++) { const a = hash(i + 7) * 6.283, v = 0.4 + hash(i + 13), k = e.k;
    const dx = Math.cos(a) * v * (e.r || 3) * k, dz = Math.sin(a) * v * (e.r || 3) * k, dy = (e.up || 4) * v * k - 9.8 * 0.5 * (k * (e.T || 1)) ** 2 * 1.4;
    if (dy < -0.5) continue; sp.push([e.p[0] + dx, e.p[1] + Math.max(0, dy), e.p[2] + dz, (e.s || 0.18) * (1 - k * 0.6) * (0.6 + hash(i + 3))]); }
  fillPool(sprayM, sp);
}

const WHITE_Z = new THREE.Color(1, 1, 1);
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff').lerp(WHITE_Z, 0.45); c.mat.opacity = a.alpha ?? 1; c.mat.transparent = (a.alpha ?? 1) < 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.ground != null) { c.blob.visible = true; c.blob.position.set(a.x, a.ground + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f, camera);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = (C.flash || 0); inkU.vig.value = L.vig ?? 0.22; inkU.seed.value = (f * 7) % 101;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
