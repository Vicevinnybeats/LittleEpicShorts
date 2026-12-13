// Day 1 look test (13 s). Every shot is one continuous camera move; no frame is still.
// Moves from the owner's list: macro rack focus, pull back while he walks, circle back->face,
// ground level look up + rise along his eyeline, sky push, crash zoom into the eye, dolly zoom on the flash.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Hermite spline through timed keys (velocity never drops to zero between keys).
export function track(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[keys.length - 1][0]) return keys[keys.length - 1][1];
  let i = 0; while (keys[i + 1][0] < t) i++;
  const [t0, p0] = keys[i], [t1, p1] = keys[i + 1];
  const tan = (j) => {
    const a = keys[Math.max(0, j - 1)], b = keys[Math.min(keys.length - 1, j + 1)];
    return (x) => (b[1][x] - a[1][x]) / (b[0] - a[0]);
  };
  const m0 = tan(i), m1 = tan(i + 1), h = t1 - t0, s = (t - t0) / h;
  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1, h10 = s ** 3 - 2 * s ** 2 + s, h01 = -2 * s ** 3 + 3 * s ** 2, h11 = s ** 3 - s ** 2;
  return p0.map((_, x) => h00 * p0[x] + h10 * h * m0(x) + h01 * p1[x] + h11 * h * m1(x));
}
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const expoOut = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
const lerp = (a, b, s) => a + (b - a) * s;

export const DURATION = 13.0;
export const VOICE_OFFSET = 0.4;
export const CX = 0.4; // his lane on the street

// where he is: walks toward the camera (+z), slows on "plane" and stops
export function walkZ(t) {
  const v = 1.15, tStop0 = 2.75, tStop1 = 3.35;
  if (t < tStop0) return -6.6 + v * t;
  const s = Math.min(t, tStop1) - tStop0, d = tStop1 - tStop0;
  return -6.6 + v * tStop0 + v * (s - s * s / (2 * d));
}

export const CUTS = [1.75, 3.4, 4.9, 6.1, 7.4, 8.6];

// each shot returns { pos, look, lens, focus (world point or distance), roll, zoomBlur, dirBlur:[x,y] }
export const SHOTS = [
  { // A: macro on the street clock (8:15), slide right + pull back, focus racks to him walking far behind
    start: 0, end: 1.75,
    cam(t, w) {
      const p = track(t, [[0, [-1.27, 2.66, 2.95]], [0.9, [-0.85, 2.35, 3.35]], [1.75, [-0.1, 1.95, 4.0]]]);
      const s = ease((t - 0.35) / 1.0);
      const look = w.clock.clone().lerp(w.char.point('face'), s);
      return { pos: V(...p), look, lens: lerp(42, 34, t / 1.75), focus: s < 0.5 ? w.clock : w.char.point('face'), focusMix: ease((t - 0.45) / 0.7), focusA: w.clock, focusB: w.char.point('face') };
    },
  },
  { // B: pull back in front of him as he walks; he stops and listens on "plane"
    start: 1.75, end: 3.4,
    cam(t, w) {
      const z = walkZ(t), f = w.char.point('face');
      const p = track(t, [[1.75, [CX + 0.55, 1.25, z + 2.4]], [2.6, [CX + 0.25, 1.4, z + 2.25]], [3.4, [CX - 0.2, 1.62, z + 1.75]]]);
      return { pos: V(...p), look: f.clone().add(V(0, -0.12, 0)), lens: 32, focus: w.char.point('eyes') };
    },
  },
  { // C: circle from behind his shoulder round to his face as he looks up
    start: 3.4, end: 4.9,
    cam(t, w) {
      const c = V(CX, 1.62, walkZ(t));
      const a = track(t, [[3.4, [Math.PI * 1.12]], [4.15, [Math.PI * 0.62]], [4.9, [Math.PI * 0.12]]])[0];
      const rad = lerp(1.25, 0.95, (t - 3.4) / 1.5);
      const pos = V(c.x + Math.sin(a) * rad, lerp(1.78, 1.45, (t - 3.4) / 1.5), c.z + Math.cos(a) * rad);
      const look = c.clone().add(V(0, lerp(0.25, 0.05, (t - 3.4) / 1.5), 0));
      return { pos, look, lens: 32, focus: w.char.point('eyes') };
    },
  },
  { // D: ground level looking up at him, then rise along his eyeline into the sky
    start: 4.9, end: 6.1,
    cam(t, w) {
      const z = walkZ(t), f = w.char.point('face');
      const p = track(t, [[4.9, [CX + 0.3, 0.3, z + 0.95]], [5.5, [CX + 0.15, 1.1, z + 0.65]], [6.1, [CX + 0.05, 2.3, z + 0.25]]]);
      const s = ease((t - 5.5) / 0.6);
      const sky = V(CX + 20, 120, z - 60);
      const look = f.clone().lerp(sky, s);
      return { pos: V(...p), look, lens: 30, focusMix: ease((t - 5.6) / 0.45), focusA: f, focusB: 200 };
    },
  },
  { // E: the sky. Focus starts wrong (everything soft), racks to the parachutes, slow push + roll
    start: 6.1, end: 7.4,
    cam(t, w) {
      const z = walkZ(t), base = V(CX, 1.7, z);
      const s = (t - 6.1) / 1.3;
      const look = base.clone().add(w.skyDir.clone().multiplyScalar(150)).add(V(lerp(-6, 4, s), lerp(-4, 3, s), 0));
      return { pos: base.clone().add(V(0, s * 0.4, 0)), look, lens: lerp(34, 58, ease(s)), roll: lerp(-0.06, 0.05, s), focusMix: ease(s / 0.55), focusA: 3, focusB: 130, zoomBlur: 0.02 };
    },
  },
  { // F: crash zoom into his eye (fast lens + dolly), the parachutes reflected in it
    start: 7.4, end: 8.6,
    cam(t, w) {
      const e = w.char.point('eye'), s = (t - 7.4) / 1.2, k = expoOut(s / 0.35);
      const pos = e.clone().add(V(lerp(0.15, 0.03, k), lerp(-0.25, -0.02, k), lerp(1.6, 0.42, k) - s * 0.04));
      return { pos, look: e.clone().add(V(0, 0.005, 0)), lens: lerp(32, 95, k), focus: e, zoomBlur: (1 - k) * 0.22 * (s < 0.36 ? 1 : 0) };
    },
  },
  { // G: the flash from the left: face burns white on one side, dolly zoom + shake, then white-out
    start: 8.6, end: DURATION,
    cam(t, w) {
      const f = w.char.point('face'), s = (t - 8.6) / 4.4;
      const lens = lerp(60, 28, ease(s * 1.4));
      const dist = 0.62 * lens / 60; // keep the face the same size while the background stretches
      const ang = lerp(-0.35, -0.55, s);
      const pos = f.clone().add(V(Math.sin(ang) * dist, 0.02, Math.cos(ang) * dist));
      return { pos, look: f.clone().add(V(0.01, 0.01, 0)), lens, focus: w.char.point('eye'), shake: Math.max(0, 1 - (t - 8.6) / 1.4) * 0.018, zoomBlur: 0.03 * Math.max(0, 1 - (t - 8.6) / 0.6) };
    },
  },
];

// what the character does at time t
export function act(t) {
  const st = {};
  st.walk = t * 0.9;
  st.walkAmt = t < 2.75 ? 1 : Math.max(0, 1 - (t - 2.75) / 0.6);
  const v = (sec) => sec + VOICE_OFFSET;
  // listen on "plane": head turns a little, eyes go up-right
  const listen = ease((t - v(2.25)) / 0.4);
  const up = ease((t - v(3.55)) / 0.5); // "He looks up"
  st.yaw = lerp(0, 0.35, listen) * (1 - up * 0.7);
  st.pitch = up * 1.0;
  st.lookX = lerp(0, 0.5, listen) * (1 - up);
  st.lookY = Math.max(lerp(0, 0.4, listen), up);
  st.brow = lerp(0, 0.6, listen) + up * 0.5;
  st.worry = up * 0.4;
  st.mouth = t > v(4.3) ? 'o' : 'line';
  st.mouthOpen = t > v(4.3) ? Math.min(1, (t - v(4.3)) / 0.4) * 0.5 : 0;
  st.eyeOpen = 1 + up * 0.18;
  st.blink = Math.max(0, 1 - Math.abs(t - 1.1) / 0.07) + Math.max(0, 1 - Math.abs(t - 3.05) / 0.07);
  st.reflect = t > 7.2 && t < 8.75;
  st.shock = t > v(5.0);
  st.glow = 0;
  if (t > 8.6) { // the flash: squint against the light, mouth opens
    const k = ease((t - 8.6) / 0.35);
    st.eyeOpen = lerp(1.18, 0.45, k); st.glow = k * 0.55; st.mouth = 'open'; st.mouthOpen = k * 0.7; st.brow = 0.3; st.worry = 1;
    st.pitch = lerp(1.0, 0.15, ease((t - 8.6) / 0.5)); st.lookY = 0; st.yaw = lerp(0.1, -0.25, k);
  }
  return st;
}

// scene-wide light: the flash and the white-out
export function light(t) {
  const fl = ease((t - 8.55) / 0.22) * (1 - 0.35 * ease((t - 8.9) / 0.6));
  return {
    flash: fl,
    white: ease((t - 10.6) / 0.8) * (1 - ease((t - 12.2) / 0.8)),
    fade: ease((t - 12.3) / 0.6),
  };
}
