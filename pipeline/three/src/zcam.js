// Zelva-style camera layer. v1 measured 2026-12-13 (optical flow, 3 study shorts); v2 2026-12-14 (5 study shorts, shot by
// shot, see brain/zelva-camera-v2.md). Apply AFTER camera.lookAt(): const zk = zelvaMove(camera, shot, u, t, i, lens, c)
// and multiply the lens by zk. Pass the shot's cam result c ({pos, look, focus}) as the 7th argument so the position moves
// (dolly / orbit / crane / slide) pivot around the real subject; without c (old episodes) only zm.dist can enable them.
// shot.zm: 'still' | { preset, push, pan, tilt, roll, hand, dolly, orbit, crane, slide, aim, dist, ease, dir, whip }
//   push  log lens factor over the shot (0.2 = 22 % closer, -0.2 = pull out); starts at the episode framing
//   pan/tilt  fraction of the frame swept (capped 0.15 / 0.12: owner "camera movements out of sight")
//   roll  degrees each side of centre (total sweep = 2 * roll)
//   dolly fraction of the subject distance travelled towards the subject by the end (negative = back away)
//   crane fraction of the subject distance travelled up by the end (negative = down), keeps aiming at the subject
//   orbit degrees around the subject (world up axis), centred on the episode framing
//   slide fraction of the subject distance trucked sideways, centred; aim 0..1 = how much the camera keeps aiming at the
//         subject while sliding (1 = always, 0 = pure truck)
//   ease  'out' (fast then slow, old default) | 'in' (accelerate: Zelva push-ins into faces) | 'inout' | 'linear'
//   dir   +1 / -1 sign for pan/roll/orbit/slide/whip (default from the shot index)
//   whip  'out' | 'in' | 'both': fast whip pan in the last / first ~0.2 s (transition between two shots)
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp01 = (u) => Math.min(1, Math.max(0, u));
export const easeZ = (u) => 1 - Math.pow(1 - clamp01(u), 2.2); // fast first, then slow
export const EASES = {
  out: easeZ,
  in: (u) => Math.pow(clamp01(u), 2.2),
  inout: (u) => { const x = clamp01(u); return x * x * (3 - 2 * x); },
  linear: clamp01,
};

// Camera grammar presets (magnitudes; the sign of pan/roll/orbit/slide comes from zm.dir or the shot index).
// Numbers from the v2 study: median push per shot 0.05-0.08 (log), crash zooms 0.5-1.2, pan 2-10 % of the frame,
// roll 0.2-1 deg, handheld 0.1-0.4 % of the frame per frame; 48 % of zooms accelerate into the cut, 28 % settle.
export const PRESETS = {
  pushFace:     { push: 0.2, dolly: 0.12, pan: 0.03, tilt: 0.02, roll: 1.0, ease: 'in' },          // reaction / emotion, ends CU
  crashFace:    { push: 0.6, dolly: 0.2, pan: 0, tilt: 0, roll: 0.5, ease: 'in', hand: 1.4 },       // shock word, <= 1.2 s, ends ECU
  pullReveal:   { push: -0.22, dolly: -0.3, crane: 0.12, pan: 0.02, tilt: 0.02, roll: 0.8, ease: 'out' }, // place, crowd, loneliness
  slideFaces:   { push: 0.05, slide: 0.45, aim: 0.5,  pan: 0, tilt: 0, roll: 0.4, ease: 'inout' },  // rows of people, lists
  orbitHero:    { push: 0.08, orbit: 28, crane: 0.06, pan: 0, tilt: 0, roll: 0.8, ease: 'inout' },  // decision, hero moment
  craneUp:      { push: -0.12, crane: 0.5, dolly: -0.1, pan: 0, tilt: 0, roll: 0.5, ease: 'out' },  // big picture, endings
  craneDown:    { push: 0.1, crane: -0.4, pan: 0, tilt: 0, roll: 0.5, ease: 'out' },                // arrive in a scene
  followFall:   { push: 0.06, crane: -0.6, pan: 0, tilt: 0, roll: 1.5, ease: 'in', hand: 1.6 },     // falls, dives, descents
  groundLookUp: { push: 0.12, crane: 0.08, pan: 0.02, tilt: 0.03, roll: 1.5, ease: 'out' },         // camera low: towers, heroes
  topDownSpin:  { push: 0.14, pan: 0, tilt: 0, roll: 15, ease: 'inout' },                          // top-down chaos / joy
  whipTo:       { push: 0.08, pan: 0.04, tilt: 0, roll: 0.6, whip: 'out', ease: 'in' },             // time / place jump
  rushAtLens:   { push: 0.8, dolly: 0.3, pan: 0, tilt: 0, roll: 1.2, ease: 'in', hand: 1.5 },       // things coming AT the camera
  drift:        { push: 0.04, pan: 0.03, tilt: 0.02, roll: 0.6, ease: 'linear' },                   // holds, cards, dialogue
};
// presets that count as a pull-out / push-in for the zoom mix rule (shot_rules.js zoomMix)
export const PULL_PRESETS = ['pullReveal', 'craneUp'];
export const PUSH_PRESETS = ['pushFace', 'crashFace', 'rushAtLens', 'groundLookUp', 'craneDown', 'whipTo', 'topDownSpin', 'orbitHero', 'followFall'];

export function zelvaDefaults(i) {
  const r = (k) => hash(i * 7.13 + k);
  const pull = r(1) < 0.22; // ~1 in 5 shots pulls out
  return { push: pull ? -(0.08 + r(2) * 0.1) : 0.1 + r(2) * 0.16, pan: (r(3) - 0.5) * 0.2, tilt: (r(4) - 0.5) * 0.16, roll: (r(5) < 0.5 ? -1 : 1) * (0.6 + r(6) * 2.2), hand: 1 };
}

// merge defaults <- preset <- explicit keys; presets carry magnitudes, signed here
export function zmResolve(shot, i) {
  const zm = shot.zm && typeof shot.zm === 'object' ? shot.zm : {};
  const base = zelvaDefaults(i);
  if (!zm.preset) return { ease: 'out', ...base, ...zm };
  const p = PRESETS[zm.preset];
  if (!p) { if (typeof console !== 'undefined') console.warn(`zcam: unknown preset ${zm.preset}`); return { ease: 'out', ...base, ...zm }; }
  const dir = zm.dir || (hash(i * 3.7 + 9) < 0.5 ? -1 : 1);
  const signed = { ...p };
  for (const k of ['pan', 'roll', 'orbit', 'slide']) if (signed[k]) signed[k] *= dir;
  return { hand: 1, aim: 1, ...signed, dir, ...zm };
}

const warned = new Set();
export function zelvaMove(camera, shot, u, t, i, lens, c) {
  if (shot.zm === 'still') return 1;
  const z = zmResolve(shot, i);
  // pan/tilt are fractions of the frame swept over the whole shot (0.1 = 10 %), NOT direction flags: pan: 1 swept a full
  // frame width and pushed the subject out of shot (owner: "camera movements out of sight"). Cap so the subject stays in.
  const cap = (v, m) => Math.max(-m, Math.min(m, v));
  z.pan = cap(z.pan || 0, 0.15); z.tilt = cap(z.tilt || 0, 0.12);
  const ease = EASES[z.ease] || easeZ;
  const e = ease(u);
  let push = z.push || 0;

  // position moves around the subject (pivot), keeping the subject where the episode framed it
  const dolly = cap(z.dolly || 0, 0.6), crane = cap(z.crane || 0, 0.8), orbit = cap(z.orbit || 0, 60), slide = cap(z.slide || 0, 0.8);
  if (dolly || crane || orbit || slide) {
    const pos = camera.position;
    const fwd = pos.clone().set(0, 0, -1).applyQuaternion(camera.quaternion);
    let D = z.dist, P = null;
    if (c && c.look) { P = c.look.clone(); D = D || P.distanceTo(pos); }
    else if (D) P = pos.clone().addScaledVector(fwd, D);
    if (!P || !(D > 0.05)) {
      // old call without the cam result: fold the dolly into the lens push and skip the rest (safe, no clipping)
      if (!warned.has(shot)) { warned.add(shot); if (typeof console !== 'undefined') console.warn(`zcam: preset ${z.preset || ''} needs zelvaMove(..., c) or zm.dist for dolly/orbit/crane/slide`); }
      push += dolly * 0.8;
    } else {
      const up = pos.clone().set(0, 1, 0);
      const right = fwd.clone().cross(up); if (right.lengthSq() < 1e-6) right.set(1, 0, 0); right.normalize();
      const off = pos.clone().sub(P);
      if (orbit) off.applyAxisAngle(up, (orbit * Math.PI / 180) * (e - 0.5));
      if (dolly) off.multiplyScalar(Math.max(0.25, 1 - dolly * e));
      const np = P.clone().add(off);
      if (crane) np.y += crane * D * e;
      const sl = slide ? slide * D * (e - 0.5) : 0;
      np.addScaledVector(right, sl);
      const aimP = P.clone().addScaledVector(right, sl * (1 - (z.aim ?? 1)));
      // rotate the camera by the change of view direction (keeps the episode's roll, shake and top-down up vector)
      const d0 = P.clone().sub(pos).normalize(), d1 = aimP.clone().sub(np).normalize();
      const q = camera.quaternion.clone().setFromUnitVectors(d0, d1);
      camera.quaternion.premultiply(q);
      pos.copy(np);
    }
  }

  const vfov = 2 * Math.atan(18 / lens), hfov = 2 * Math.atan(Math.tan(vfov / 2) * (1080 / 1920));
  camera.rotateY(-z.pan * hfov * (e - 0.5));
  camera.rotateX(z.tilt * vfov * (e - 0.5));
  camera.rotateZ(((z.roll || 0) * Math.PI / 180) * (e - 0.5) * 2);
  // whip pan transition: the last / first ~0.2 s of the shot (the frame blur on cuts in post.js does the rest)
  if (z.whip) {
    const dur = Math.max(0.3, (shot.e ?? 1) - (shot.s ?? 0)), w = Math.min(0.45, 0.2 / dur), sgn = z.dir || 1;
    if ((z.whip === 'out' || z.whip === 'both') && u > 1 - w) { const k = Math.pow((u - (1 - w)) / w, 2); camera.rotateY(-sgn * k * 0.9 * hfov); }
    if ((z.whip === 'in' || z.whip === 'both') && u < w) { const k = Math.pow(1 - u / w, 2); camera.rotateY(sgn * k * 0.9 * hfov); }
  }
  // handheld: slow sway + a little fast jitter
  const h = z.hand ?? 1;
  const n = (f, s) => Math.sin(t * f * 6.283 + s) * 0.6 + Math.sin(t * f * 2.37 * 6.283 + s * 1.7) * 0.4;
  camera.rotateX(h * (n(0.5, i) * 0.0045 + n(2.9, i + 3) * 0.0009));
  camera.rotateY(h * (n(0.4, i + 1) * 0.0045 + n(3.3, i + 5) * 0.0009));
  camera.rotateZ(h * n(0.3, i + 2) * 0.003);
  return Math.exp(push * e); // lens multiplier (push = zoom in over the shot)
}
