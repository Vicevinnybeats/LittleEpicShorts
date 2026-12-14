// Zelva-style camera layer (measured 2026-12-13 on 3 Zelva study shorts with optical flow, see brain/zelva-camera.md).
// Zelva: every shot moves on screen: median push ~8-20 % per shot (some 70-180 %), diagonal pan/tilt 5-20 % of the frame,
// slow roll 1-6 deg, fast-then-slow easing, light handheld wobble (0.1-0.5 % of the frame per frame).
// Ours before this: 2 % push, ~1 % pan, almost no wobble. Apply AFTER camera.lookAt(): zelvaMove(camera, shot, u, t, i)
// and multiply the lens by the returned factor. shot.zm overrides: { push, pan, tilt, roll, hand } or zm: 'still'.
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const easeZ = (u) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 2.2); // fast first, then slow
export function zelvaDefaults(i) {
  const r = (k) => hash(i * 7.13 + k);
  const pull = r(1) < 0.22; // ~1 in 5 shots pulls out
  return { push: pull ? -(0.08 + r(2) * 0.1) : 0.1 + r(2) * 0.16, pan: (r(3) - 0.5) * 0.2, tilt: (r(4) - 0.5) * 0.16, roll: (r(5) < 0.5 ? -1 : 1) * (0.6 + r(6) * 2.2), hand: 1 };
}
export function zelvaMove(camera, shot, u, t, i, lens) {
  if (shot.zm === 'still') return 1;
  const z = { ...zelvaDefaults(i), ...(shot.zm || {}) };
  // pan/tilt are fractions of the frame swept over the whole shot (0.1 = 10 %), NOT direction flags: pan: 1 swept a full
  // frame width and pushed the subject out of shot (owner: "camera movements out of sight"). Cap so the subject stays in.
  const cap = (v, m) => Math.max(-m, Math.min(m, v));
  z.pan = cap(z.pan, 0.15); z.tilt = cap(z.tilt, 0.12);
  const e = easeZ(u);
  const vfov = 2 * Math.atan(18 / lens), hfov = 2 * Math.atan(Math.tan(vfov / 2) * (1080 / 1920));
  camera.rotateY(-z.pan * hfov * (e - 0.5));
  camera.rotateX(z.tilt * vfov * (e - 0.5));
  camera.rotateZ((z.roll * Math.PI / 180) * (e - 0.5) * 2);
  // handheld: slow sway + a little fast jitter
  const h = z.hand;
  const n = (f, s) => Math.sin(t * f * 6.283 + s) * 0.6 + Math.sin(t * f * 2.37 * 6.283 + s * 1.7) * 0.4;
  camera.rotateX(h * (n(0.5, i) * 0.0045 + n(2.9, i + 3) * 0.0009));
  camera.rotateY(h * (n(0.4, i + 1) * 0.0045 + n(3.3, i + 5) * 0.0009));
  camera.rotateZ(h * n(0.3, i + 2) * 0.003);
  return Math.exp(z.push * e); // lens multiplier (push = zoom in over the shot)
}
