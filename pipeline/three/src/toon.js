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
  uRimAmt: { value: 0.22 }, uGloss: { value: 0.0 },                     // look v2 knobs (defaults = old look)
  uOutlineW: { value: 0.0045 },
};

// INK STYLE (owner 2026-12-14: "i prefer ink painted characters"): characters (person.js, opts.char) get brush-ink
// outlines with varying width (thicker on the shadow side, a little wobble), ink hatching in the shadows (screen-space
// lines anchored to each part so they travel with it), a paper wash and riso grain. Sets keep the toon look with a
// lighter outline. One global switch: setInk('off' | 'A' | 'B' | 'C'), URL ?ink=..., default INK_DEFAULT.
export const INK_U = {
  uInkOn: { value: 0 }, uHatch: { value: 0 }, uCross: { value: 0 }, uHatchSp: { value: 7 }, uHatchW: { value: 1.6 },
  uWash: { value: 0 }, uEdgeDark: { value: 0 }, uGrain: { value: 0 }, uLift: { value: 0 }, uSoftBand: { value: 0 },
  uCharOut: { value: 1 }, uSetOut: { value: 1 }, uWobble: { value: 0 }, uShadowThick: { value: 0 },
  uInkCol: { value: new THREE.Color('#2a1c1a') },
};
export const INK_PRESETS = {
  off: { uInkOn: 0, uHatch: 0, uCross: 0, uWash: 0, uEdgeDark: 0, uGrain: 0, uLift: 0, uSoftBand: 0, uCharOut: 1, uSetOut: 1, uWobble: 0, uShadowThick: 0 },
  // A subtle: heavier brush outline, single light hatching only in the deep shadow, a touch of wash
  A: { uInkOn: 1, uHatch: 0.6, uCross: 0, uHatchSp: 7, uHatchW: 1.3, uWash: 0.35, uEdgeDark: 0.15, uGrain: 0.025, uLift: 0.25, uSoftBand: 0, uCharOut: 1.45, uSetOut: 1, uWobble: 0.25, uShadowThick: 0.5 },
  // B strong, Zelva-like: thick warm brush contour, light paper fills, hatching carries the shadow, cross-hatch in the core
  B: { uInkOn: 1, uHatch: 1, uCross: 1, uHatchSp: 10, uHatchW: 2.6, uWash: 0.7, uEdgeDark: 0.3, uGrain: 0.06, uLift: 0.7, uSoftBand: 0, uCharOut: 2.6, uSetOut: 0.85, uWobble: 0.3, uShadowThick: 0.7 },
  // C painterly wash: watercolour fills with pigment pooling at the edges, soft bands, sparse hatching, brushy outline
  C: { uInkOn: 1, uHatch: 0.5, uCross: 0, uHatchSp: 11, uHatchW: 2.2, uWash: 1.6, uEdgeDark: 1.3, uGrain: 0.05, uLift: 0.45, uSoftBand: 1, uCharOut: 2.0, uSetOut: 0.9, uWobble: 0.35, uShadowThick: 0.8 },
};
export const INK_DEFAULT = 'B';
export function setInk(name) {
  const p = INK_PRESETS[name] || INK_PRESETS.off;
  for (const k in p) INK_U[k].value = k === 'uGrain' ? p[k] * (globalThis.__GRAIN ?? 1) : p[k];
  INK_U.__name = name;
  return name;
}
setInk((typeof globalThis !== 'undefined' && globalThis.__INK) || INK_DEFAULT);

const NOISE = /* glsl */`
float ihash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(ihash(i), ihash(i + vec2(1, 0)), f.x), mix(ihash(i + vec2(0, 1)), ihash(i + vec2(1, 1)), f.x), f.y); }
float vnoise3(vec3 p){ return mix(vnoise(p.xy + floor(p.z) * 17.0), vnoise(p.xy + floor(p.z + 1.0) * 17.0), smoothstep(0.0, 1.0, fract(p.z))); }
`;

const VERT = /* glsl */`
varying vec3 vN; varying vec3 vW; varying float vDist; varying vec3 vIC; varying vec4 vClip; varying vec4 vClipO;
void main(){
  vec4 lp = vec4(position, 1.0); vec3 ln = normal; vIC = vec3(1.0); vec4 lo = vec4(0.0, 0.0, 0.0, 1.0);
#ifdef USE_INSTANCING
  lp = instanceMatrix * lp; ln = mat3(instanceMatrix) * ln; lo = instanceMatrix * lo;
#endif
#ifdef USE_INSTANCING_COLOR
  vIC = instanceColor;
#endif
  vec4 w = modelMatrix * lp;
  vW = w.xyz; vN = normalize(mat3(modelMatrix) * ln);
  vec4 mv = viewMatrix * w; vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
  vClip = gl_Position; vClipO = projectionMatrix * viewMatrix * modelMatrix * lo;
}`;

const FRAG = /* glsl */`
uniform float uHatchMul; uniform float uChar, uInkOn, uHatch, uCross, uHatchSp, uHatchW, uWash, uEdgeDark, uGrain, uLift, uSoftBand; uniform vec3 uInkCol;
varying vec4 vClip; varying vec4 vClipO;
${NOISE}
// one family of brush hatch lines: p in px, dir unit, sp spacing px, w width px; lines break and swell like a pen
float hatchL(vec2 p, vec2 dir, float sp, float w, float seed){
  float s = dot(p, dir) / sp; float li = floor(s);
  float along = dot(p, vec2(-dir.y, dir.x));
  float wv = w * (0.6 + 0.8 * vnoise(vec2(along * 0.018, li * 1.7 + seed)));
  float d = abs(fract(s) - 0.5) * sp;
  float c = 1.0 - smoothstep(wv * 0.5 - 0.6, wv * 0.5 + 0.6, d);
  return c * smoothstep(0.1, 0.22, vnoise(vec2(along * 0.012 + seed, li * 3.1)));
}
uniform vec3 uColor; uniform float uSpec; uniform float uFogAmt; uniform float uFlat;
uniform vec3 uKey, uKeyColor, uShadeColor, uRimColor, uFlashDir;
uniform float uRimAmt, uGloss;
uniform float uFlash; uniform vec3 uFogColor; uniform float uFogDensity; uniform vec3 uGlobalTint;
varying vec3 vN; varying vec3 vW; varying float vDist; varying vec3 vIC;
void main(){
  vec3 n = normalize(vN);
  vec3 v = normalize(cameraPosition - vW);
  if (!gl_FrontFacing) n = -n;
  float d = dot(n, uKey);
  float band = uFlat > 0.5 ? 1.0 : d > 0.45 ? 1.0 : d > 0.05 ? 0.78 : 0.0;
  float ink = uInkOn * uChar * (1.0 - step(0.5, uFlat));
  vec2 px = (vClip.xy / vClip.w - vClipO.xy / vClipO.w) * vec2(540.0, 960.0); // px from the part's origin
  if (ink > 0.5) {
    // painted fills: two flat tones (or a soft wash band), shadow lifted so the hatching carries it
    float b2 = mix(step(0.05, d), smoothstep(-0.15, 0.3, d), uSoftBand);
    band = uFlat > 0.5 ? 1.0 : b2;
  }
  vec3 shade = mix(uShadeColor, vec3(0.97, 0.93, 0.9), ink * uLift);
  vec3 lit = mix(shade, uKeyColor, band);
  vec3 col = uColor * vIC * lit;
  float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0) * step(0.1, d + 0.4);
  col += uRimColor * smoothstep(0.35, 0.5, rim) * uRimAmt * (1.0 - uFlat) * (1.0 - ink * 0.6);
  if (ink > 0.5) {
    // wash: slow pigment variation + pooling at the edges, then hatching in the shadow, riso grain
    float wn = vnoise(px / 46.0 + uColor.rg * 13.0) * 0.6 + vnoise(px / 13.0) * 0.4;
    float skin = 1.0 - step(0.9, uHatchMul);                  // skin parts (person.js): cleaner wash + hatching
    col *= 1.0 + (wn - 0.5) * 0.22 * uWash * (1.0 - 0.6 * skin);
    float edge = 1.0 - max(dot(n, v), 0.0);
    col *= 1.0 - uEdgeDark * 0.3 * smoothstep(0.45, 0.95, edge) * (0.7 + 0.6 * wn);
    float sh = 1.0 - smoothstep(-0.1, 0.42, d);             // 0 lit .. 1 deep shadow
    // skin: hatch only along the light/shadow turn (a face fully in shadow stays a clean flat tone)
    sh = mix(sh, 0.75 * smoothstep(0.1, 0.45, sh) * (1.0 - smoothstep(0.75, 1.0, sh)), skin);
    vec2 d1 = normalize(vec2(1.0, 1.25)), d2 = normalize(vec2(-1.0, 1.1));
    float h1 = hatchL(px, d1, uHatchSp, uHatchW * mix(0.7, 1.35, sh), 0.0) * smoothstep(0.12, 0.5, sh);
    float h2 = hatchL(px, d2, uHatchSp * 1.15, uHatchW * 0.9, 7.0) * smoothstep(0.6, 0.95, sh) * uCross * step(0.9, uHatchMul);
    float h = clamp(max(h1, h2) * uHatch, 0.0, 1.0) * (1.0 - 0.45 * skin);
    vec3 hc = mix(uInkCol, uColor * 0.3, 0.35);
    col = mix(col, hc, h * 0.85);
    col *= 1.0 + (ihash(floor(gl_FragCoord.xy / 1.5)) - 0.5) * uGrain * 2.0;
  }
  vec3 h = normalize(uKey + v);
  col += vec3(1.0) * uSpec * step(0.93, dot(n, h));
  col += uKeyColor * uGloss * smoothstep(0.82, 0.97, dot(n, h)) * (1.0 - uFlat) * step(0.05, d);  // soft light spots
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
uniform float uOutlineW; uniform float uScale; uniform float uChar; uniform vec3 uKey;
uniform float uCharOut, uSetOut, uWobble, uShadowThick, uInkOn;
varying float vDist;
${NOISE}
void main(){
  vec4 lp = vec4(position, 1.0); vec3 ln = normal;
#ifdef USE_INSTANCING
  lp = instanceMatrix * lp; ln = mat3(instanceMatrix) * ln;
#endif
  vec4 w = modelMatrix * lp;
  vec3 n = normalize(mat3(modelMatrix) * ln);
  vec4 mv0 = viewMatrix * w;
  float k = clamp(-mv0.z * 0.6, 0.25, 6.0); // thinner up close, thicker far away (constant-ish on screen)
  // ink brush: characters thicker than sets, width wobbles along the stroke and swells on the shadow side
  float fac = mix(uSetOut, uCharOut, uChar);
  float wob = uInkOn * uChar * uWobble;
  fac *= 1.0 + wob * (vnoise3(position * 14.0 + 3.1) - 0.5) * 2.0;
  fac *= 1.0 + uInkOn * uChar * uShadowThick * smoothstep(0.25, -0.45, dot(n, uKey));
  w.xyz += n * uOutlineW * uScale * k * fac;
  vec4 mv = viewMatrix * w; vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const OUT_FRAG = /* glsl */`
uniform vec3 uInk; uniform float uFlash; uniform vec3 uFogColor; uniform float uFogDensity; uniform float uFogAmt;
uniform float uChar, uInkOn; uniform vec3 uInkCol;
varying float vDist;
void main(){
  vec3 c = mix(uInk, vec3(0.85, 0.82, 0.8), uFlash * 0.6);
  c = mix(c, mix(uInkCol, vec3(0.85, 0.82, 0.8), uFlash * 0.6), uInkOn * uChar);
  float f = 1.0 - exp(-pow(vDist * uFogDensity, 1.4));
  gl_FragColor = vec4(mix(c, uFogColor, clamp(f * uFogAmt, 0.0, 1.0)), 1.0);
}`;

const cache = new Map();
export function toon(color, { spec = 0, fog = 1, side = THREE.FrontSide, flat = 0, char = 0, hatch = 1 } = {}) {
  const key = color + '_' + spec + '_' + fog + '_' + side + '_' + flat + '_' + char + '_' + hatch;
  if (cache.has(key)) return cache.get(key);
  const m = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uSpec: { value: spec }, uFogAmt: { value: fog }, uFlat: { value: flat }, uChar: { value: char }, uHatchMul: { value: hatch }, ...SCENE_U, ...LIGHT_U, ...INK_U },
    vertexShader: VERT, fragmentShader: FRAG, side,
  });
  cache.set(key, m);
  return m;
}

const inkCache = new Map();
export function inkMat(scale = 1, fog = 1, char = 0) {
  const key = scale + '_' + fog + '_' + char;
  if (inkCache.has(key)) return inkCache.get(key);
  const m = new THREE.ShaderMaterial({
    uniforms: { uInk: { value: new THREE.Color('#1a1720') }, uScale: { value: scale }, uFogAmt: { value: fog }, uChar: { value: char }, ...SCENE_U, ...LIGHT_U, ...INK_U },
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
  if (opts.outline !== 0) g.add(new THREE.Mesh(geo, inkMat(opts.outline ?? 1, opts.fog ?? 1, opts.char ?? 0)));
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
