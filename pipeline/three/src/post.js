// Post: (1) real lens depth of field from the depth buffer (32 mm-style thin lens, f/2.8),
// (2) zoom/whip motion blur, chromatic fringe, grade, vignette, grain, flash, captions.
import * as THREE from 'three';

const QUAD_V = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const DOF_F = /* glsl */`
uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 uRes;
uniform float uNear, uFar, uFocus, uA, uF, uSensor, uMaxCoC, uSeed;
varying vec2 vUv;
float viewZ(float d){ float z = d * 2.0 - 1.0; return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
float coc(float dist){ return clamp(uA * uF * abs(dist - uFocus) / (dist * max(uFocus - uF, 1e-4)) / uSensor * uRes.y, 0.0, uMaxCoC); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
void main(){
  float dC = viewZ(texture2D(tDepth, vUv).x);
  float cC = coc(dC);
  vec3 acc = texture2D(tColor, vUv).rgb; float wsum = 1.0;
  float R = uMaxCoC;
  float rot = hash(gl_FragCoord.xy) * 6.2831;
  const int N = 56;
  for (int i = 0; i < N; i++){
    float fi = float(i) + 0.5;
    float r = R * sqrt(fi / float(N));
    float a = fi * 2.39996 + rot;
    vec2 off = vec2(cos(a), sin(a)) * r;
    vec2 uv = vUv + off / uRes;
    float dS = viewZ(texture2D(tDepth, uv).x);
    float cS = coc(dS);
    float reach = dS < dC ? cS : min(cS, cC);
    float w = clamp(reach - r + 1.0, 0.0, 1.0);
    acc += texture2D(tColor, uv).rgb * w; wsum += w;
  }
  gl_FragColor = vec4(acc / wsum, 1.0);
}`;

const FINAL_F = /* glsl */`
uniform sampler2D tColor; uniform sampler2D tCap; uniform vec2 uRes;
uniform float uExpo, uSat, uVig; uniform float uGrain; uniform float uZoom, uFlashWhite, uFade, uSeed, uFlash, uEdge; uniform vec2 uDir;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
vec3 samp(vec2 uv){
  vec2 d = uv - 0.5;
  float ca = 0.0018 * dot(d, d) * 4.0;
  return vec3(texture2D(tColor, uv + d * ca).r, texture2D(tColor, uv).g, texture2D(tColor, uv - d * ca).b);
}
void main(){
  vec3 col = vec3(0.0);
  const int M = 18;
  for (int i = 0; i < M; i++){
    float s = float(i) / float(M - 1) - 0.5;
    vec2 uv = vUv + uDir * s + (vUv - 0.5) * uZoom * s;
    col += samp(uv);
  }
  col /= float(M);
  // soft frame edges (Zelva: edges ~1/3 as sharp as the centre): blur grows outside a centre oval
  float eb = smoothstep(0.26, 0.62, length((vUv - 0.5) * vec2(1.0, 0.8))) * uEdge;
  if (eb > 0.01) {
    vec3 b = vec3(0.0); float rr = eb * 9.0;
    for (int k = 0; k < 10; k++) { float a = float(k) * 0.6283 + hash(vUv) * 0.6; b += texture2D(tColor, vUv + vec2(cos(a), sin(a)) * rr / uRes).rgb; }
    col = mix(col, b / 10.0, clamp(eb * 1.3, 0.0, 1.0));
  }
  // grade: cool petrol shadows, warm highlights, gentle S-curve
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, col * vec3(0.86, 1.0, 1.04) + vec3(0.0, 0.02, 0.03), (1.0 - smoothstep(0.0, 0.45, l)) * 0.6);
  col = mix(col, col * vec3(1.05, 1.0, 0.93), smoothstep(0.55, 1.0, l) * 0.6);
  col = col * col * (3.0 - 2.0 * col) * 0.35 + col * 0.65;
  col *= uExpo;
  col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, uSat);
  // vignette
  vec2 q = (vUv - 0.5) * vec2(1.0, 0.85);
  col *= mix(1.0, uVig, smoothstep(0.25, 0.75, length(q)));
  // the flash: light floods in from the left, then everything goes white
  col += vec3(1.0, 0.97, 0.9) * uFlash * 0.35 * smoothstep(0.9, 0.0, vUv.x);
  col = mix(col, vec3(1.0, 0.99, 0.97), uFlashWhite);
  // grain
  col += (hash(gl_FragCoord.xy) - 0.5) * uGrain;
  col *= 1.0 - uFade;
  vec4 cap = texture2D(tCap, vUv);
  col = mix(col, cap.rgb, cap.a);
  gl_FragColor = vec4(col, 1.0);
}`;

export function makePost(renderer, W, H) {
  const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.UnsignedByteType });
  rt.depthTexture = new THREE.DepthTexture(W, H);
  rt.depthTexture.type = THREE.UnsignedIntType;
  const rt2 = new THREE.WebGLRenderTarget(W, H, { type: THREE.UnsignedByteType });
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const scene = new THREE.Scene(); scene.add(quad);
  const dof = new THREE.ShaderMaterial({
    vertexShader: QUAD_V, fragmentShader: DOF_F, depthTest: false, depthWrite: false,
    uniforms: {
      tColor: { value: rt.texture }, tDepth: { value: rt.depthTexture }, uRes: { value: new THREE.Vector2(W, H) },
      uNear: { value: 0.02 }, uFar: { value: 2000 }, uFocus: { value: 2 }, uA: { value: 0.032 / 2.8 }, uF: { value: 0.032 },
      uSensor: { value: 0.036 }, uMaxCoC: { value: 34 }, uSeed: { value: 0 },
    },
  });
  const capCanvas = document.createElement('canvas'); capCanvas.width = W; capCanvas.height = H;
  const capTex = new THREE.CanvasTexture(capCanvas); capTex.colorSpace = THREE.NoColorSpace;
  const fin = new THREE.ShaderMaterial({
    vertexShader: QUAD_V, fragmentShader: FINAL_F, depthTest: false, depthWrite: false,
    uniforms: {
      tColor: { value: rt2.texture }, tCap: { value: capTex }, uRes: { value: new THREE.Vector2(W, H) },
      uZoom: { value: 0 }, uDir: { value: new THREE.Vector2() }, uFlashWhite: { value: 0 }, uFade: { value: 0 }, uSeed: { value: 0 }, uFlash: { value: 0 }, uEdge: { value: 1 }, uExpo: { value: 1 }, uSat: { value: 1 }, uVig: { value: 0.72 },
      uGrain: { value: 0.03 * (globalThis.__GRAIN ?? 1) },
    },
  });
  return {
    rt, dof, fin, capCanvas, capTex,
    render(scene3, camera) {
      dof.uniforms.uNear.value = camera.near; dof.uniforms.uFar.value = camera.far;
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene3, camera);
      quad.material = dof; renderer.setRenderTarget(rt2); renderer.render(scene, cam);
      quad.material = fin; renderer.setRenderTarget(null); renderer.render(scene, cam);
    },
  };
}
