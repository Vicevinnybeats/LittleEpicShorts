// Cut-out layers: a plane with a canvas texture, drawn in metres, and one shared shader
// (fog, per-object light tint, side flash) so every layer reacts to the same scene light.
import * as THREE from 'three';
import { canvas } from './draw.js';

export const SCENE_U = {
  uFlash: { value: 0 },          // 0..1 white flash from screen-left
  uRes: { value: new THREE.Vector2(1080, 1920) },
  uFogColor: { value: new THREE.Color('#f1d9ae') },
  uFogDensity: { value: 0.012 },
  uGlobalTint: { value: new THREE.Color(1, 1, 1) },
};

const VERT = /* glsl */`
varying vec2 vUv; varying float vDist;
void main(){
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = /* glsl */`
uniform sampler2D map; uniform vec3 uTint; uniform float uFogAmt; uniform float uFlashAmt;
uniform float uFlash; uniform vec2 uRes; uniform vec3 uFogColor; uniform float uFogDensity; uniform vec3 uGlobalTint;
uniform float uOpacity;
varying vec2 vUv; varying float vDist;
void main(){
  vec4 c = texture2D(map, vUv);
  float a = smoothstep(0.3, 0.7, c.a) * uOpacity;
  if (a < 0.02) discard;
  vec3 col = c.rgb * uTint * uGlobalTint;
  float f = 1.0 - exp(-pow(vDist * uFogDensity, 1.4));
  col = mix(col, uFogColor, clamp(f * uFogAmt, 0.0, 1.0));
  // the flash comes from screen-left: left side burns white, right side keeps a hard shadow
  float side = smoothstep(0.95, 0.15, gl_FragCoord.x / uRes.x);
  float fl = uFlash * uFlashAmt;
  col = mix(col, vec3(1.0, 0.98, 0.95), clamp(fl * (0.25 + 0.85 * side), 0.0, 1.0));
  col *= mix(1.0, 0.45, fl * (1.0 - side) * 0.7);
  gl_FragColor = vec4(col, a);
}`;

export function layerMaterial(tex, { tint = [1, 1, 1], fog = 1, flash = 1, side = THREE.FrontSide, opacity = 1 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: tex },
      uTint: { value: new THREE.Color(...tint) },
      uFogAmt: { value: fog },
      uFlashAmt: { value: flash },
      uOpacity: { value: opacity },
      ...SCENE_U,
    },
    vertexShader: VERT, fragmentShader: FRAG,
    side, transparent: false, alphaToCoverage: true,
  });
}

export function texFrom(c, repeat) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

// A layer covering the box [x0,x1]x[y0,y1] (metres, in its parent's space). draw(g) works in those same
// metre coordinates (y up). Returns the mesh; mesh.userData.redraw(fn) repaints it.
export function part(x0, y0, x1, y1, ppm, draw, opts = {}) {
  const w = x1 - x0, h = y1 - y0;
  const cw = Math.min(2048, Math.ceil(w * ppm)), ch = Math.min(2048, Math.ceil(h * ppm));
  const [c, g] = canvas(cw, ch);
  const paint = (fn) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cw, ch);
    g.setTransform(cw / w, 0, 0, -ch / h, -x0 * cw / w, y1 * ch / h);
    fn(g);
  };
  paint(draw);
  const tex = texFrom(c);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), layerMaterial(tex, opts));
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, opts.z || 0);
  if (opts.back) mesh.rotation.y = Math.PI;
  mesh.userData.redraw = (fn) => { paint(fn); tex.needsUpdate = true; };
  return mesh;
}
