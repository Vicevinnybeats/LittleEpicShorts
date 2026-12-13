// 3D toon shading: 3 light bands with a cool petrol shadow, warm rim light, ink outline (inverted hull),
// fog, and the side flash. One key light per scene (uKey), set by the shot.
import * as THREE from 'three';
import { SCENE_U } from './layer.js';

export const LIGHT_U = {
  uKey: { value: new THREE.Vector3(-0.5, 0.7, 0.55).normalize() },   // direction TO the key light (world)
  uKeyColor: { value: new THREE.Color(1.0, 0.95, 0.86) },
  uShadeColor: { value: new THREE.Color(0.55, 0.68, 0.78) },          // multiplier in shadow
  uRimColor: { value: new THREE.Color(1.0, 0.82, 0.6) },
  uFlashDir: { value: new THREE.Vector3(-1, 0, 0) },                   // direction TO the flash (world)
  uOutlineW: { value: 0.0045 },
};

const VERT = /* glsl */`
varying vec3 vN; varying vec3 vW; varying float vDist; varying vec3 vIC;
void main(){
  vec4 lp = vec4(position, 1.0); vec3 ln = normal; vIC = vec3(1.0);
#ifdef USE_INSTANCING
  lp = instanceMatrix * lp; ln = mat3(instanceMatrix) * ln;
#endif
#ifdef USE_INSTANCING_COLOR
  vIC = instanceColor;
#endif
  vec4 w = modelMatrix * lp;
  vW = w.xyz; vN = normalize(mat3(modelMatrix) * ln);
  vec4 mv = viewMatrix * w; vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = /* glsl */`
uniform vec3 uColor; uniform float uSpec; uniform float uFogAmt; uniform float uFlat;
uniform vec3 uKey, uKeyColor, uShadeColor, uRimColor, uFlashDir;
uniform float uFlash; uniform vec3 uFogColor; uniform float uFogDensity; uniform vec3 uGlobalTint;
varying vec3 vN; varying vec3 vW; varying float vDist; varying vec3 vIC;
void main(){
  vec3 n = normalize(vN);
  vec3 v = normalize(cameraPosition - vW);
  if (!gl_FrontFacing) n = -n;
  float d = dot(n, uKey);
  float band = uFlat > 0.5 ? 1.0 : d > 0.45 ? 1.0 : d > 0.05 ? 0.78 : 0.0;
  vec3 lit = mix(uShadeColor, uKeyColor, band);
  vec3 col = uColor * vIC * lit;
  float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0) * step(0.1, d + 0.4);
  col += uRimColor * smoothstep(0.35, 0.5, rim) * 0.22 * (1.0 - uFlat);
  vec3 h = normalize(uKey + v);
  col += vec3(1.0) * uSpec * step(0.93, dot(n, h));
  // flash from screen-left: lit side burns white, the far side falls into hard shadow
  float fd = dot(n, uFlashDir);
  float fl = uFlash;
  col = mix(col, vec3(1.0, 0.98, 0.95), clamp(fl * smoothstep(-0.1, 0.25, fd) * 1.1, 0.0, 1.0));
  col *= mix(1.0, 0.42, fl * (1.0 - smoothstep(-0.2, 0.15, fd)));
  col *= uGlobalTint;
  float f = 1.0 - exp(-pow(vDist * uFogDensity, 1.4));
  col = mix(col, uFogColor, clamp(f * uFogAmt, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}`;

const OUT_VERT = /* glsl */`
uniform float uOutlineW; uniform float uScale;
varying float vDist;
void main(){
  vec4 lp = vec4(position, 1.0); vec3 ln = normal;
#ifdef USE_INSTANCING
  lp = instanceMatrix * lp; ln = mat3(instanceMatrix) * ln;
#endif
  vec4 w = modelMatrix * lp;
  vec3 n = normalize(mat3(modelMatrix) * ln);
  vec4 mv0 = viewMatrix * w;
  float k = clamp(-mv0.z * 0.6, 0.25, 6.0); // thinner up close, thicker far away (constant-ish on screen)
  w.xyz += n * uOutlineW * uScale * k;
  vec4 mv = viewMatrix * w; vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const OUT_FRAG = /* glsl */`
uniform vec3 uInk; uniform float uFlash; uniform vec3 uFogColor; uniform float uFogDensity; uniform float uFogAmt;
varying float vDist;
void main(){
  vec3 c = mix(uInk, vec3(0.85, 0.82, 0.8), uFlash * 0.6);
  float f = 1.0 - exp(-pow(vDist * uFogDensity, 1.4));
  gl_FragColor = vec4(mix(c, uFogColor, clamp(f * uFogAmt, 0.0, 1.0)), 1.0);
}`;

const cache = new Map();
export function toon(color, { spec = 0, fog = 1, side = THREE.FrontSide, flat = 0 } = {}) {
  const key = color + '_' + spec + '_' + fog + '_' + side + '_' + flat;
  if (cache.has(key)) return cache.get(key);
  const m = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uSpec: { value: spec }, uFogAmt: { value: fog }, uFlat: { value: flat }, ...SCENE_U, ...LIGHT_U },
    vertexShader: VERT, fragmentShader: FRAG, side,
  });
  cache.set(key, m);
  return m;
}

const inkCache = new Map();
export function inkMat(scale = 1, fog = 1) {
  const key = scale + '_' + fog;
  if (inkCache.has(key)) return inkCache.get(key);
  const m = new THREE.ShaderMaterial({
    uniforms: { uInk: { value: new THREE.Color('#1a1720') }, uScale: { value: scale }, uFogAmt: { value: fog }, ...SCENE_U, ...LIGHT_U },
    vertexShader: OUT_VERT, fragmentShader: OUT_FRAG, side: THREE.BackSide,
  });
  inkCache.set(key, m);
  return m;
}

// mesh + its outline hull
export function tmesh(geo, color, opts = {}) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, toon(color, opts));
  g.add(m);
  if (opts.outline !== 0) g.add(new THREE.Mesh(geo, inkMat(opts.outline ?? 1, opts.fog ?? 1)));
  g.userData.mesh = m;
  return g;
}

export const G = {
  sphere: (r, ws = 32, hs = 24) => new THREE.SphereGeometry(r, ws, hs),
  capsule: (r, len) => new THREE.CapsuleGeometry(r, len, 8, 20),
  box: (w, h, d) => new THREE.BoxGeometry(w, h, d),
  cyl: (r0, r1, h, s = 24) => new THREE.CylinderGeometry(r0, r1, h, s),
  torus: (r, t, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 12, 32, arc),
};

// rounded box (for briefcases, desks, trains): box with bevel via subdivided + normalised corners
export function rbox(w, h, d, r = 0.02) {
  const geo = new THREE.BoxGeometry(w, h, d, 6, 6, 6);
  const p = geo.attributes.position, v = new THREE.Vector3();
  const hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const c = new THREE.Vector3(Math.max(-hw, Math.min(hw, v.x)), Math.max(-hh, Math.min(hh, v.y)), Math.max(-hd, Math.min(hd, v.z)));
    const dlt = v.clone().sub(c);
    if (dlt.length() > 1e-6) v.copy(c.add(dlt.normalize().multiplyScalar(r)));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

// instanced toon mesh + outline: mats = array of Matrix4, cols = optional array of THREE.Color (tints uColor)
export function tinst(geo, color, mats, cols = null, opts = {}) {
  const g = new THREE.Group();
  const mk = (mat) => { const m = new THREE.InstancedMesh(geo, mat, mats.length); mats.forEach((x, i) => m.setMatrixAt(i, x)); if (cols && mat !== undefined) cols.forEach((c, i) => m.setColorAt(i, c)); m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); return m; };
  const body = mk(toon(color, opts)); g.add(body);
  if (opts.outline !== 0) { const o = new THREE.InstancedMesh(geo, inkMat(opts.outline ?? 1, opts.fog ?? 1), mats.length); mats.forEach((x, i) => o.setMatrixAt(i, x)); o.computeBoundingSphere(); g.add(o); }
  g.userData.mesh = body; return g;
}
