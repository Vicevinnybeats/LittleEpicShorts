// Day 6 - Apollo 13 (true story, April 1970), ~63 s. Zelva-kit look on the Ricks Clips engine. 30 fps.
// Every shot keys on the start of a phrase in the voice (times.js). Hard cuts, camera = HOLD -> ONE FAST MOVE -> HOLD, a person centred in every shot.
import { M, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from './motion.js';
import { TM, EV, VDUR } from './times.js';
import { CHX } from './chx.js';
import { DU, dims } from './rig.js';
export const FPS = 30, TOTAL = Math.round(VDUR * 30);
export const CA = [0, 0, 0], LA = [3000, 0, 0], TU = [-3000, 0, 0], SP = [0, 0, 6000], SK = [6000, 0, 3000], SE = [-6000, 0, 3000], RO = [3000, 0, -3000], CR = [-3000, 0, -3000];
const off = (O) => (x, y, z) => [O[0] + x, O[1] + y, O[2] + z];
const ca = off(CA), la = off(LA), tu = off(TU), sp = off(SP), sk = off(SK), se = off(SE), ro = off(RO), cr = off(CR);
const F = (t) => Math.round(t * 30), T = (k) => F(EV[k]), addv = (a, b) => a.map((v, i) => v + b[i]), RD = Math.PI / 180;
const qax = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qrot = (k, v) => { const p = qmul(qmul(k, [...v, 0]), [-k[0], -k[1], -k[2], k[3]]); return [p[0], p[1], p[2]]; };

// shot list: id, light, size, camera cell, main person(s)
const PLAN = [
  ['hook', 'alarm', 'CU', 'frame 0: the commander\'s face in the shaking cabin, red light, loose things floating; hold -> fast push-in on "ship" 0.4 s', 'cmd'],
  ['blown', 'space', 'WS', 'outside: the side is blown open, gas streams out, three faces in the window; fast pull-out 0.45 s -> hold', 'cmd'],
  ['ago', 'calm', 'MS', 'white quiet cabin, three men drift, one upside down, a sandwich flies; hold -> push-in on "fine" 0.4 s', 'cmd'],
  ['way', 'space', 'WS', 'the whole ship flies to the Moon, blue Earth behind; hold -> fast push to the window on "land" 0.5 s', 'cmd'],
  ['bang', 'calm', 'CU', 'Jack flips a switch ... BANG: the cabin jumps, red light; fast push-in 0.3 s', 'jack'],
  ['oxy', 'space', 'CU', 'through the window from outside: his eyes follow the gas; hold -> fast push-in on "leaking" 0.4 s', 'cmd'],
  ['power', 'dim', 'MCU', 'Fred watches the lamps go out one by one; hold -> fast pull-back on "dying" 0.4 s', 'fred'],
  ['away', 'dimb', 'CU', 'Earth, a blue marble in the window behind his face; hold -> fast arc + pull-back on "200,000" 0.5 s', 'cmd'],
  ['climb', 'tunnel', 'MS', 'the three climb out of the round tunnel; hold -> push-in on "still works" 0.45 s', 'cmd'],
  ['lander', 'space', 'WS', 'the spidery little lander, two faces in its windows; hold -> fast push-in 0.45 s', ['cmd', 'fred']],
  ['problem', 'lem', 'CU', 'he looks left, right, thinks; hold -> push-in 0.35 s', 'cmd'],
  ['two', 'lem', 'MS', 'two padded places, two men, comfy; hold -> push-in on "two days" 0.4 s', ['cmd', 'fred']],
  ['three', 'lem', 'MS', 'the third face pops up in between; fast push-in on "three" 0.35 s, hold', 'jack'],
  ['switch', 'lemoff', 'MCU', 'his hand runs over the switches, the lamps die, white turns blue; hold -> fast arc on "everything" 0.45 s', 'cmd'],
  ['cold', 'cold', 'MS', 'huddled, shivering, breath clouds, frost grows; hold -> fast push-in on "freezing" 0.45 s', 'cmd'],
  ['worse', 'cold', 'CU', 'he sees something beside us; hold -> fast push to the eyes on "worse" 0.35 s', 'cmd'],
  ['poison', 'haze', 'MCU', 'the CO2 gauge climbs beside his tired face, green-grey haze; hold -> fast push-in on "poisoning" 0.4 s', 'cmd'],
  ['filt', 'cold', 'MCU', 'Fred proudly holds up a fresh filter; hold -> push-in on "fix" 0.4 s', 'fred'],
  ['square', 'cold', 'CU', 'the square box comes down on the round hole: bonk; hold -> push-in on "square" 0.35 s', 'cmd'],
  ['round', 'cold', 'MCU', 'he turns the box, bonk again, looks at us; hold -> fast push-in on "round" 0.4 s', 'cmd'],
  ['earth', 'warm', 'WS', 'warm 1970 room, the chief hurries in with a box; hold -> fast push-in on "engineers" 0.45 s', 'chief'],
  ['only', 'warm', 'high', 'high shot: he empties the box on the table; hold -> fast crane-down push on "crew" 0.45 s', 'chief'],
  ['bag', 'warm', 'MCU', 'the bag; hold', 'chief'],
  ['card', 'warm', 'MCU', 'the cardboard; hold', 'eng2'],
  ['hose', 'warm', 'CU', 'the hose; hold', 'eng3'],
  ['build', 'warm', 'MS', 'tape goes on, three heads over it; hold -> push-in on "build" 0.3 s', 'chief'],
  ['copy', 'cold', 'MS', 'match cut: the same thing in the same hands in the cold lander; hold', 'cmd'],
  ['works', 'relief', 'MS', 'the gauge drops, the haze clears, joy; fast pull-back on "works" 0.4 s', 'cmd'],
  ['moon', 'moonl', 'MS', 'low angle: the huge grey Moon fills the window over their heads; hold -> fast crane-up arc on "around" 0.45 s', 'cmd'],
  ['fall', 'fire', 'WS', 'the capsule in a ball of fire, faces in the window; hold -> fast push-in on "back" 0.45 s', 'cmd'],
  ['radio', 'glow', 'CU', 'inside: orange glow, everything shakes; hold -> fast push-in on "silent" 0.35 s', 'cmd'],
  ['waits', 'control', 'MS', 'the control room: nobody moves; long hold, slow settle', 'chief'],
  ['chutes', 'sky', 'CU-WS', 'he looks up -> fast pull-out on "parachutes" 0.5 s: three orange chutes', 'cmd'],
  ['all', 'sea', 'MS', 'one, two, three heads out of the hatch; hold -> fast push-in on "Alive" 0.4 s', 'cmd'],
  ['nobody', 'space', 'WS-CU', 'the tiny ship far beyond the Moon, Earth a dot -> fast push all the way to his face in the window on "home" 0.6 s, hold', 'cmd'],
  ['tape', 'calm', 'MCU', 'he holds the roll of tape out to us; hold -> fast push-in on "roll" 0.4 s', 'cmd'],
  ['end', 'alarm', 'CU', 'the red light is back; fast move onto the hook\'s first framing, hold: loop', 'cmd'],
];
export const SHOTS = PLAN.map(([id, light, size, move], i, A) => ({ id, light, size, move, a: i ? F(TM[id]) : 0, b: i + 1 < A.length ? F(TM[A[i + 1][0]]) - 1 : TOTAL - 1 }));
export const shotAt = (f) => SHOTS.find((S) => f >= S.a && f <= S.b) || SHOTS[SHOTS.length - 1];
const SA = Object.fromEntries(SHOTS.map((S) => [S.id, S])), U = (S, f) => clamp((f - S.a) / Math.max(1, S.b - S.a));
const loopT = (f) => (shotAt(f).id === 'end' ? (f - TOTAL) / 30 : f / 30);
const mix = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map((s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, '0')).join(''); };
const mixL = (A, B, t) => { const o = { ...A }; for (const k in B) o[k] = typeof B[k] === 'number' ? lerp(A[k] ?? B[k], B[k], t) : typeof B[k] === 'string' && B[k][0] === '#' ? mix(A[k] || B[k], B[k], t) : B[k]; return o; };

// ---------- lights ----------
const base = { az: 62, el: 46, sky: '#ffffff', ground: '#b4c0d0', hemi: 1.9, sun: '#fff6e4', sunI: 1.0, fog: '#8090a8', fogNear: 200, fogFar: 2000, skyTop: '#05060f', skyHor: '#0a0c1c', sat: 1.12, vig: 0.2, shadowExt: 4, tint: '#ffffff', tm: 0.2, lamp: 0, lampC: '#ffe9c0', waterDeep: '#1a86c4', waterShal: '#4cc4e4', glint: '#f2fdff' };
export const LIGHTS = {
  calm: { ...base },
  alarm0: { ...base, sky: '#ff9c8c', ground: '#5c1a30', hemi: 0.95, sun: '#ff7a64', sunI: 0.35, tint: '#ffc4b4', tm: 0.1, vig: 0.42, lamp: 1.2, lampC: '#ff8a70' },
  alarm1: { ...base, sky: '#ff7a68', ground: '#8a1a2c', hemi: 1.7, sun: '#ff5a48', sunI: 0.9, tint: '#ff9a86', tm: 0.05, vig: 0.42, lamp: 5, lampC: '#ff4a38' },
  dim: { ...base, sky: '#a8b4e0', ground: '#4a3a5c', hemi: 1.0, sun: '#ff9a80', sunI: 0.5, tint: '#e2dcf6', tm: 0.2, vig: 0.4, lamp: 2, lampC: '#ffb090' },
  dimb: { ...base, sky: '#8ea2e0', ground: '#30305c', hemi: 0.95, sun: '#a8c8ff', sunI: 0.5, tint: '#dbe2ff', tm: 0.2, vig: 0.42, lamp: 2.2, lampC: '#a8d0ff' },
  tunnel: { ...base, sky: '#eef2ff', ground: '#8a92b0', hemi: 1.55, sunI: 0.8, vig: 0.28 },
  lem: { ...base, sky: '#fff8ea', ground: '#b8a888', hemi: 1.75, sunI: 0.9 },
  cold: { ...base, sky: '#8fc0ff', ground: '#2c4688', hemi: 1.25, sun: '#cfe8ff', sunI: 0.5, tint: '#bcdcff', tm: 0.12, vig: 0.4, lamp: 2.4, lampC: '#a8dcff' },
  haze: { ...base, sky: '#a8bc98', ground: '#3c4c44', hemi: 1.2, sun: '#d8e4b8', sunI: 0.4, tint: '#d0dcb4', tm: 0.12, vig: 0.42, lamp: 2.2, lampC: '#d0e4a8' },
  relief: { ...base, sky: '#e4f0ff', ground: '#8494b8', hemi: 1.6, sun: '#fff0cc', sunI: 0.9, tint: '#fff8ec', tm: 0.3, vig: 0.24, lamp: 1.6 },
  moonl: { ...base, sky: '#d4dcec', ground: '#6a7490', hemi: 1.35, sun: '#f4f6ff', sunI: 0.9, tint: '#e8eeff', tm: 0.25, vig: 0.26, lamp: 1.5, lampC: '#f0f4ff' },
  glow: { ...base, sky: '#ffb060', ground: '#a0301c', hemi: 1.45, sun: '#ffb050', sunI: 1.0, tint: '#ffc48c', tm: 0.08, vig: 0.34, lamp: 5, lampC: '#ff9a40' },
  space: { ...base, az: 52, el: 34, sky: '#c4d2f4', ground: '#5a6694', hemi: 1.35, sun: '#ffffff', sunI: 1.9, shadowExt: 9, vig: 0.24, tint: '#ffffff' },
  fire: { ...base, az: 60, el: -10, sky: '#ffb878', ground: '#ff7a3a', hemi: 1.5, sun: '#ffd070', sunI: 1.5, skyTop: '#2a1450', skyHor: '#ff7a48', shadowExt: 9, tint: '#ffd8a8', vig: 0.24 },
  sky: { ...base, az: 60, el: 52, sky: '#eaf8ff', ground: '#a8d0e8', hemi: 1.85, sunI: 1.6, skyTop: '#2f96ec', skyHor: '#d4f2ff', shadowExt: 9, clouds: 1, vig: 0.12 },
  sea: { ...base, az: 60, el: 52, sky: '#eaf8ff', ground: '#8cd0e4', hemi: 1.85, sunI: 1.7, skyTop: '#2f96ec', skyHor: '#d8f6ff', fog: '#cdeefa', fogNear: 120, fogFar: 700, shadowExt: 8, clouds: 1, vig: 0.12 },
  warm: { ...base, az: 70, el: 50, sky: '#fff0d4', ground: '#d09058', hemi: 1.75, sun: '#ffd89a', sunI: 1.2, tint: '#fff4e2', tm: 0.3, vig: 0.24, shadowExt: 5 },
  control: { ...base, az: 70, el: 54, sky: '#ffe8c4', ground: '#8a6248', hemi: 1.3, sun: '#ffd8a0', sunI: 0.75, tint: '#fff0da', tm: 0.2, vig: 0.36, shadowExt: 6 } };
export const lightFor = (S, f = S.a) => { const t = loopT(f), al = (a) => mixL(LIGHTS.alarm0, LIGHTS.alarm1, a), pulse = 0.5 - 0.5 * Math.cos(t * 2 * Math.PI * 1.55 + 1.2);
  if (S.id === 'hook' || S.id === 'end') return al(pulse);
  if (S.id === 'bang') return f < T('bangw') ? { ...LIGHTS.calm } : al(0.5 - 0.5 * Math.cos((f - T('bangw')) * 0.33 + 2.6));
  if (S.id === 'switch') return mixL(LIGHTS.lem, LIGHTS.cold, M.smooth(ramp(f, T('almost') - 2, T('offw') + 3)));
  if (S.id === 'works') return mixL(LIGHTS.haze, LIGHTS.relief, M.smooth(ramp(f, T('itw'), T('worksw') + 10)));
  if (S.id === 'radio') { const k = 0.12 * Math.sin(f * 1.9); return { ...LIGHTS.glow, hemi: 1.45 + k, lamp: 5 + 8 * k }; }
  return { ...LIGHTS[S.light] }; };

// ---------- geometry of people ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const orb = (P, az, el, d) => [P[0] + d * Math.cos(el * RD) * Math.sin(az * RD), P[1] + d * Math.sin(el * RD), P[2] + d * Math.cos(el * RD) * Math.cos(az * RD)];
export const burst = (f, t0, df, tEnd, cr = 0.2) => { const x = f / 30 - t0; if (x <= 0) return 0; if (x < df) return (1 - cr) * M.smooth(x / df); return 1 - cr + cr * clamp((x - df) / Math.max(0.1, tEnd - t0 - df)); };
export const MAIN = Object.fromEntries(PLAN.map((p) => [p[0], p[4]])), SIZE_OF = Object.fromEntries(PLAN.map((p) => [p[0], p[2]])), MOVE_OF = Object.fromEntries(PLAN.map((p) => [p[0], p[3]]));
export const mainOf = (f) => (shotAt(f).id === 'three' && f < T('threem') ? ['cmd', 'fred'] : MAIN[shotAt(f).id]);
export const HEAD_TOP = 160 * DU, CHIN = 70 * DU;
const FH = (who, pose) => -(dims(CHX[who], pose).hcy + 30) * DU;
export const faceOf = (a) => a.face;
const ENG = 1.12;                                                    // the engineers stand a little taller behind the table

// ---------- ships: transform + window. port = the painted window card (three / one / lm) ----------
const CU_ = 0.00225;                                                 // metres per canvas unit of a card at mesh scale 1
export const shipAt = (f) => { const S = shotAt(f), t = f / 30, u = U(S, f), dr = (a, s) => a * Math.sin(t * s);
  switch (S.id) {
    case 'blown': return { p: sp(0, 0, 0), yaw: -0.3 + dr(0.02, 2.1), rz: 0.98 + 0.1 * u + dr(0.012, 9), dmg: 1, port: 'three', lem: 1 };
    case 'way': return { p: sp(lerp(-0.7, 0.7, u), dr(0.05, 1.3), 0), yaw: -0.42, rz: 0.34, dmg: 0, port: 'three', lem: 1 };
    case 'oxy': return { p: sp(0, 0, 0), yaw: -0.4, rz: 0.1 + 0.05 * u, dmg: 1, port: 'one', lem: 1 };
    case 'nobody': return { p: sp(0, 0, 0), yaw: -0.4 + 0.04 * u, rz: 0.12, dmg: 1, port: 'one', lem: 1 };
  } return null; };
export const capAt = (f) => { const S = shotAt(f), t = f / 30, u = U(S, f);
  if (S.id === 'fall') return { set: 'sk', p: sk(0.03 * Math.sin(f * 2.1), 0.03 * Math.sin(f * 1.7), 0), yaw: -0.12, rz: -0.36 + 0.02 * Math.sin(f * 0.9), port: 'three' };
  if (S.id === 'chutes') return { set: 'sk', p: sk(0, -0.8 * u, 0), yaw: 0.08 * Math.sin(t * 1.2), rz: 0.05 * Math.sin(t * 1.9), port: 'three' };
  if (S.id === 'all') return { set: 'se', p: se(0, -0.5 + 0.06 * Math.sin(t * 1.9), 0), yaw: 0, rz: 0.03 * Math.sin(t * 1.5), port: null };
  return null; };
export const lemAt = (f) => { const S = shotAt(f), t = f / 30; return S.id === 'lander' ? { p: sp(0, 0.05 * Math.sin(t * 1.4), 0), yaw: 0.16 + 0.03 * Math.sin(t * 0.9), rz: -0.07 + 0.02 * Math.sin(t * 1.3) } : null; };
const MS = { three: 1.4, one: 1.1, lm: 1.85 };
const portAt = (f) => { const s = shipAt(f), c = capAt(f), l = lemAt(f);
  if (s) { const Q = qmul(qax(0, 1, 0, s.yaw), qax(0, 0, 1, s.rz)), q_ = qmul(Q, qax(0, 1, 0, 0.4)), r = 1.95 - 0.424 * 1.22; return { kind: s.port, q: q_, ms: MS[s.port], c: addv(s.p, addv(qrot(Q, [1.22, 0, r]), qrot(q_, [0, 0, 0.1]))), rz: s.rz }; }
  if (c && c.port) { const Q = qmul(qax(0, 1, 0, c.yaw), qax(0, 0, 1, c.rz)), q_ = qmul(Q, qax(1, 0, 0, -0.4)), r = 1.95 - 0.424 * 1.22; return { kind: c.port, q: q_, ms: MS[c.port], c: addv(c.p, addv(qrot(Q, [0, 1.22, r]), qrot(q_, [0, 0, 0.1]))), rz: c.rz }; }
  if (l) { const Q = qmul(qax(0, 1, 0, l.yaw), qax(0, 0, 1, l.rz)); return { kind: 'lm', q: Q, ms: MS.lm, c: addv(l.p, qrot(Q, [0, 0.12, 1.06])), rz: l.rz }; }
  return null; };
// heads inside a window: [who, x, y, scale]
const HEADS = { three: [['fred', 142, 528, 0.86], ['jack', 458, 530, 0.84], ['cmd', 300, 512, 0.96]], one: [['cmd', 300, 512, 1.62]], lm: [['cmd', 172, 500, 0.92], ['fred', 428, 496, 0.92]] };
const portFace = (P, h) => addv(P.c, qrot(P.q, [(h[1] - 300) * CU_ * P.ms, -(h[2] + 30 * h[3] - 500) * CU_ * P.ms, 0]));

// ---------- faces of every person in a shot (independent of the camera) ----------
const F0 = [0, 1.22, 0];
const facesAt = (f) => { const S = shotAt(f), t = f / 30, lt = loopT(f), u = U(S, f), P = portAt(f);
  if (P) return Object.fromEntries(HEADS[P.kind].map((h) => [h[0], portFace(P, h)]));
  const fl = (k, a = 1) => [a * 0.012 * Math.sin(lt * 1.7 + k * 2), a * 0.016 * Math.sin(lt * 2.2 + k), 0], C = (o, x, y, z, k = 0, a = 1) => addv(o(x, y, z), fl(k, a)), eng = (o, x, z, k = 0, y = 0, s = ENG) => o(x, y + FH('chief') * s + 0.003 * Math.sin(t * 2 + k), z);
  const pop = (a, n = 9, s = 1.6) => M.back(ramp(f, a, a + n), s);
  switch (S.id) {
    case 'hook': case 'end': return { cmd: C(ca, ...F0, 0, 0.5), fred: C(ca, -0.47, 1.3, -0.62, 1), jack: C(ca, 0.47, 1.36, -0.72, 2) };
    case 'ago': return { cmd: C(ca, 0, 1.2, 0.05, 0, 2), fred: C(ca, -0.46, 1.62, -0.42, 1, 2.4), jack: C(ca, 0.6, 1.0, -0.4, 2, 2.4) };
    case 'bang': return { jack: C(ca, 0, 1.22, -0.1, 0, 0.6) };
    case 'power': return { fred: C(ca, 0, 1.3, -0.62, 1, 0.8) };
    case 'away': return { cmd: C(ca, 0, 1.22, 0, 0, 0.8) };
    case 'climb': { const k = M.smooth(ramp(f, S.a - 6, S.a + 22)); return { cmd: C(tu, 0, lerp(1.02, 1.24, k), lerp(0.08, 0.5, k), 0), fred: C(tu, -0.34, 1.22, lerp(-1.5, -0.35, M.smooth(ramp(f, S.a, S.a + 40))), 1), jack: C(tu, 0.32, 1.48, lerp(-2.3, -0.85, M.smooth(ramp(f, S.a + 6, S.a + 52))), 2) }; }
    case 'problem': return { cmd: C(la, 0, 1.22, 0, 0, 0.7) };
    case 'two': return { cmd: C(la, -0.37, 1.22, -0.36, 0, 0.6), fred: C(la, 0.37, 1.2, -0.36, 1, 0.6) };
    case 'three': { const k = pop(T('threem') - 3, 10, 1.5), o = 0.1 * k + 0.012 * Math.sin(f * 0.8) * clamp(k); return { cmd: C(la, -0.37 - o, 1.24, -0.36, 0, 0.6), fred: C(la, 0.37 + o, 1.22, -0.36, 1, 0.6), jack: la(0, lerp(0.72, 1.16, k), -0.2) }; }
    case 'switch': return { cmd: C(la, 0, 1.22, -0.25, 0, 0.7) };
    case 'cold': { const sh = 0.004 * Math.sin(f * 2.6); return { cmd: C(la, sh, 1.26, -0.05, 0, 0.6), fred: C(la, -0.4 - sh, 1.12, -0.2, 1, 0.6), jack: C(la, 0.4 + sh, 1.18, -0.26, 2, 0.6) }; }
    case 'worse': return { cmd: C(la, 0, 1.22, 0, 0, 0.7) };
    case 'poison': return { cmd: C(la, 0, 1.22, -0.1, 0, 0.7) };
    case 'filt': return { fred: C(la, 0, lerp(1.0, 1.22, pop(S.a - 2, 10, 1.3)), -0.1, 1, 0.7), jack: C(la, 0.5, 1.4, -0.75, 2, 1) };
    case 'square': case 'round': return { cmd: C(la, 0, 1.3, 0, 0, 0.4), fred: C(la, -0.52, 1.42, -0.62, 1, 1) };
    case 'copy': case 'works': return { cmd: C(la, 0, 1.24, 0, 0, 0.6), fred: C(la, -0.45, 1.32, -0.42, 1, 0.8), jack: C(la, 0.45, 1.38, -0.5, 2, 0.8) };
    case 'moon': return { cmd: C(ca, 0, 1.0, 0.1, 0, 0.7), fred: C(ca, -0.45, 0.94, -0.1, 1, 0.8), jack: C(ca, 0.45, 1.0, -0.14, 2, 0.8) };
    case 'radio': return { cmd: C(ca, 0.006 * Math.sin(f * 2.3), 1.22 + 0.006 * Math.sin(f * 2.9), 0, 0, 0.2), fred: C(ca, -0.47 + 0.008 * Math.sin(f * 2.1), 1.2, -0.45, 1, 0.3), jack: C(ca, 0.47 + 0.008 * Math.sin(f * 2.7), 1.26, -0.5, 2, 0.3) };
    case 'tape': return { cmd: C(ca, 0, 1.22, 0, 0, 0.8), jack: C(ca, 0.6, 1.5, -0.95, 2, 1.6), fred: C(ca, -0.62, 1.05, -0.9, 1, 1.6) };
    case 'earth': { const k = M.smooth(ramp(f, S.a - 5, S.a + 14)), h = 0.03 * Math.abs(Math.sin(f * 0.5)) * (1 - k); return { chief: addv(eng(ro, lerp(-0.18, 0, k), lerp(-0.95, -0.42, k)), [0, h, 0]), eng2: eng(ro, -0.8, -1.25, 1), eng3: eng(ro, 0.8, -1.35, 2) }; }
    case 'only': case 'build': return { chief: eng(ro, 0, -0.42), eng2: eng(ro, S.id === 'only' ? -0.68 : -0.56, S.id === 'only' ? -0.66 : -0.66, 1), eng3: eng(ro, S.id === 'only' ? 0.68 : 0.56, S.id === 'only' ? -0.7 : -0.72, 2) };
    case 'bag': return { chief: eng(ro, 0, -0.42) };
    case 'card': return { eng2: eng(ro, 0.1, -0.5, 1), chief: eng(ro, -0.62, -1.2, 0) };
    case 'hose': return { eng3: eng(ro, -0.1, -0.45, 2), eng2: eng(ro, 0.62, -1.2, 1) };
    case 'waits': return { chief: eng(cr, 0, 0.2), eng2: eng(cr, -0.72, -0.05, 1), eng3: eng(cr, 0.72, -0.1, 2), eng4: eng(cr, -0.64, -2.3, 3, 0.42), eng5: eng(cr, 0.64, -2.3, 4, 0.42) };
    case 'all': { const c = capAt(f), y = 2.78, p = (x, z, a, s) => { const k = pop(a, 10, 1.7); return addv(c.p, [x - Math.sin(c.rz) * y, y + lerp(-0.55, 0.4, k), z]); }; return { cmd: p(0, 0.16, S.a - 7), fred: p(-0.43, 0.02, T('threew') - 2), jack: p(0.43, -0.02, T('themw') - 5) }; }
  } return {}; };

// ---------- cameras: [az, el, d, fov, fx, face y (0..1 of the height)] around the face (or the pair's midpoint) ----------
const HOOK_A = [-7, -4, 1.36, 56, 0, 0.42];
const CAM = {
  hook: { A: HOOK_A, B: [4, -1, 0.92, 56, 0, 0.43], t: EV.ship - 0.05, df: 0.42, dr: 0.12 },
  blown: { A: [-2, 4, 3.4, 50, 0, 0.45], B: [-8, 2, 11, 50, 0.07, 0.38], t: TM.blown + 0.05, df: 0.42, dr: 0.03, cr: 0.12 },
  ago: { A: [-10, 2, 3.0, 48, 0, 0.44], B: [4, 0, 2.05, 48, 0, 0.44], t: EV.fine - 0.12, df: 0.45, dr: 0.12 },
  way: { A: [2, -3, 13, 46, -0.02, 0.52], B: [6, 0, 4.6, 46, 0, 0.45], t: EV.landw - 0.05, df: 0.5, dr: 0.08, cr: 0.1 },
  bang: { A: [9, -3, 1.75, 50, 0, 0.44], B: [-3, 0, 1.12, 50, 0, 0.44], t: EV.bangw - 0.02, df: 0.28 },
  oxy: { A: [-20, 5, 3.1, 48, 0, 0.44], B: [-6, 1, 1.85, 48, 0, 0.44], t: EV.leaking - 0.05, df: 0.42, dr: 0.1 },
  power: { A: [14, -8, 1.3, 50, 0, 0.47], B: [4, -10, 2.15, 52, 0, 0.5], t: EV.dying - 0.15, df: 0.42, dr: 0.06 },
  away: { A: [4, -3, 1.5, 48, -0.08, 0.46], B: [-7, -1, 2.65, 48, -0.1, 0.48], t: EV.two00 - 0.05, df: 0.5, dr: 0.08 },
  climb: { A: [10, 4, 3.2, 50, 0, 0.42], B: [-4, 0, 1.9, 50, 0, 0.43], t: EV.works0 - 0.5, df: 0.48, dr: 0.12, at: 1 },
  lander: { A: [-16, -5, 13, 46, 0, 0.44], B: [6, 0, 5.4, 46, 0, 0.45], t: EV.landerw - 0.25, df: 0.45, dr: 0.06 },
  problem: { A: [-8, -2, 1.85, 48, 0, 0.44], B: [3, 0, 1.2, 48, 0, 0.44], t: EV.probw - 0.02, df: 0.36 },
  two: { A: [8, 3, 3.9, 48, 0, 0.42], B: [0, 1, 2.75, 48, 0, 0.43], t: EV.twod - 0.1, df: 0.42, dr: 0.06 },
  three: { A: [0, 1, 2.85, 48, 0, 0.44], B: [-3, 0, 2.4, 48, 0, 0.44], t: EV.threem + 0.04, df: 0.36, dr: 0.02, P: la(0, 1.16, -0.2) },
  switch: { A: [16, -9, 2.0, 48, 0, 0.46], B: [-10, -4, 1.6, 48, 0, 0.45], t: EV.everyt - 0.02, df: 0.45, dr: 0.08 },
  cold: { A: [-8, 3, 3.1, 48, 0, 0.42], B: [2, 0, 1.95, 48, 0, 0.43], t: EV.freezing - 0.08, df: 0.45, dr: 0.08 },
  worse: { A: [10, -3, 1.6, 48, 0, 0.44], B: [2, 0, 0.92, 48, 0, 0.45], t: EV.worsew - 0.12, df: 0.36, dr: 0.1 },
  poison: { A: [-6, 0, 2.2, 46, -0.11, 0.44], B: [2, 0, 1.62, 46, -0.1, 0.45], t: EV.poisonw - 0.05, df: 0.42, dr: 0.08 },
  filt: { A: [10, -4, 2.1, 46, 0, 0.36], B: [0, 0, 1.6, 46, 0, 0.375], t: EV.fix - 0.1, df: 0.4, dr: 0.08 },
  square: { A: [-6, 8, 1.85, 46, 0, 0.31], B: [0, 6, 1.72, 46, 0, 0.33], t: EV.squarew - 0.05, df: 0.36 },
  round: { A: [11, 13, 1.92, 46, 0, 0.32], B: [2, 9, 1.68, 46, 0, 0.31], t: EV.roundw - 0.1, df: 0.42, dr: 0.06 },
  earth: { A: [-12, 4, 5.0, 46, 0, 0.42], B: [2, 1, 2.9, 46, 0, 0.4], t: EV.engs - 0.02, df: 0.46, dr: 0.06, at: 1 },
  only: { A: [4, 50, 3.5, 48, 0, 0.27], B: [-4, 40, 2.6, 48, 0, 0.26], t: EV.board - 0.42, df: 0.45, dr: 0.06 },
  bag: { A: [6, 0, 1.75, 46, 0, 0.36], B: [5, 0, 1.7, 46, 0, 0.36], t: TM.bag, df: 0.9, cr: 0 },
  card: { A: [-8, -3, 1.85, 46, 0, 0.36], B: [-7, -3, 1.8, 46, 0, 0.36], t: TM.card, df: 0.8, cr: 0 },
  hose: { A: [9, 2, 1.6, 46, 0, 0.36], B: [8, 2, 1.56, 46, 0, 0.36], t: TM.hose, df: 0.6, cr: 0 },
  build: { A: [0, 3, 2.7, 46, 0, 0.35], B: [0, 2, 2.05, 46, 0, 0.33], t: EV.buildw - 0.12, df: 0.35, dr: 0.05 },
  copy: { A: [0, 2, 2.05, 46, 0, 0.33], B: [0, 2, 1.98, 46, 0, 0.33], t: TM.copy, df: 0.01, cr: 0 },
  works: { A: [-6, 0, 1.85, 46, -0.06, 0.45], B: [2, 0, 2.5, 46, -0.04, 0.45], t: EV.worksw - 0.08, df: 0.42, dr: 0.05 },
  moon: { A: [-8, -16, 2.9, 52, 0, 0.56], B: [8, -8, 2.35, 52, 0, 0.55], t: EV.around - 0.02, df: 0.46, dr: 0.08 },
  fall: { A: [-8, 6, 13, 48, 0, 0.5], B: [4, 0, 5.6, 48, 0, 0.46], t: EV.back - 0.06, df: 0.45, dr: 0.06 },
  radio: { A: [-6, -3, 1.6, 50, 0, 0.44], B: [2, 0, 1.0, 50, 0, 0.44], t: EV.silent - 0.05, df: 0.36, dr: 0.06 },
  waits: { A: [0, 3, 3.5, 44, 0, 0.42], B: [0, 3, 3.5, 44, 0, 0.42], t: TM.waits, df: 0.01, cr: 0 },
  chutes: { A: [4, 8, 3.4, 48, 0, 0.5], B: [-6, -4, 15.5, 54, 0, 0.588], t: EV.chutew - 0.06, df: 0.5, dr: 0.03, cr: 0.06 },
  all: { A: [-12, 14, 8, 46, 0, 0.38], B: [3, 11, 4.9, 46, 0, 0.38], t: EV.alive - 0.05, df: 0.42, dr: 0.08, at: 1 },
  nobody: { A: [2, 7, 30, 46, 0, 0.45], B: [-2, 0, 2.4, 46, 0, 0.44], t: EV.farther + 0.12, df: 0.62, dr: 0.03, cr: 0.06 },
  tape: { A: [-8, -2, 2.35, 48, 0, 0.37], B: [1, 0, 1.6, 48, 0, 0.37], t: EV.roll - 0.08, df: 0.42, dr: 0.1 },
  end: { A: [12, 3, 2.0, 56, 0, 0.42], B: HOOK_A, t: TM.end + 0.12, df: 0.5, cr: 0 },
};
export const mainFaces = (f) => { const A = facesAt(f), S = shotAt(f); return [].concat(MAIN[S.id]).map((w) => A[w]); };
const manS = (S, f = S.a) => { const P = portAt(f); return P ? HEADS[P.kind].at(-1)[3] * P.ms * 0.8694 : S.light === 'warm' || S.light === 'control' ? ENG : S.id === 'all' ? 0.95 : 1; };
const aim = (c, P, s, half, fx, fy, asp) => {
  const th = Math.tan(c.fov / 2 * RD); let v = addv(c.pos, P.map((x) => -x)), d = Math.hypot(...v);
  const dmin = Math.max((HEAD_TOP * s) / ((fy - 0.02) * 2 * th), (112 * DU * s) / (0.86 * th * asp), half ? (half + 118 * DU * s) / (0.96 * th * asp) : 0);
  if (d < dmin) { v = v.map((x) => x * dmin / d); d = dmin; }
  const pos = addv(P, v), rn = Math.hypot(v[0], v[2]) || 1, sx = -fx * 2 * d * th * asp, up = Math.cos(Math.asin(clamp(v[1] / d, -1, 1)));
  return { ...c, pos, look: [P[0] + v[2] / rn * sx, P[1] - d * (1 - 2 * fy) * th / up, P[2] - v[0] / rn * sx] }; };
// a slow push during a hold (fraction of the distance per second, before / after the fast move): only where the hold is long
const CREEP = { away: [0, 0.18], nobody: [0.12, 0.18], two: [0.15, 0], three: [0, 0.16], copy: [0, 0.13], waits: [0, 0.13], only: [0, 0.12], climb: [0, 0.12], tape: [0.12, 0], lander: [0, 0.1] };
let KK = null; const KICKS = () => [{ f: SA.blown.a, a: 0.07 }, { f: T('bangw'), a: 0.09 }, { f: T('threem'), a: 0.03 }, { f: T('squarew') + 1, a: 0.025 }, { f: T('roundw') - 5, a: 0.025 }, { f: T('chutew'), a: 0.03 }];
export const camAt = (f) => {
  const S = shotAt(f), c = CAM[S.id], dr = 0.55 * (c.dr ?? 0.16), k = dr * M.smooth(clamp((f - S.a) / Math.max(1, F(c.t) - S.a))) + (1 - dr) * burst(f, c.t, c.df, (S.b + 1) / 30, 0.55 * (c.cr ?? 0.2)), p = c.A.map((v, i) => (i === 2 ? v * (c.B[i] / v) ** k : lerp(v, c.B[i], k)));   // distance eases in log space: an even zoom
  const CR_ = CREEP[S.id]; if (CR_) { const pre = Math.max(0, Math.min(f / 30, c.t) - S.a / 30), post = Math.max(0, f / 30 - c.t - c.df); p[2] *= Math.exp(-(CR_[0] * pre + CR_[1] * post)); }
  const m0 = mainFaces(c.at ? S.b : S.a); let P = c.P || (m0.length > 1 ? lerp3(m0[0], m0[1], 0.5) : m0[0]); if (S.id === 'end' || S.id === 'hook') P = ca(...F0);
  if (['blown', 'way', 'oxy', 'nobody', 'fall', 'chutes', 'lander'].includes(S.id)) { const n = mainFaces(clamp(f, S.a, S.b)); P = n.length > 1 ? lerp3(n[0], n[1], 0.5) : n[0]; if (S.id === 'fall') P = mainFaces(S.a)[0]; }
  const o = aim({ pos: orb(P, p[0], p[1], p[2]), fov: p[3] }, P, manS(S), S.id === 'two' ? 0.37 : 0, p[4], p[5], 1080 / 1920); o.roll = 0; o.flash = 0;
  if (S.id === 'blown') { const d = f - S.a; if (d < 5) o.flash = 0.7 * (1 - d / 5); } if (S.id === 'bang') { const d = f - T('bangw'); if (d >= 0 && d < 4) o.flash = 0.6 * (1 - d / 4); }
  // the shaking cabin: a small roll + shift, stronger for a few frames, never a drift
  if (S.id === 'hook' || S.id === 'end' || S.id === 'radio') { const lt = loopT(f), e = S.id === 'radio' ? 0.9 : 0.55 + 0.45 * Math.sin(lt * 2 * Math.PI * 1.55) ** 2; o.roll += e * 0.55 * Math.sin(lt * 41); o.look = addv(o.look, [e * 0.0022 * Math.sin(lt * 53), e * 0.003 * Math.sin(lt * 47 + 1), 0]); }
  if (S.id === 'moon') o.roll += -5 * (1 - k);
  if (S.id === 'fall') o.roll += 4;
  for (const kk of (KK || (KK = KICKS()))) { const d = f - kk.f; if (d >= 0 && d < 7 && shotAt(kk.f) === S) { const s = (d % 2 ? -1 : 1) * kk.a * (1 - d / 7), D = dist(o.pos, o.look); o.look = addv(o.look, [s * D * 0.2, s * D * 0.3, 0]); o.roll += s * 20; } }
  return o; };
export const whipFrames = () => [];
export const CUTS = SHOTS.map((S) => ({ id: S.id, a: S.a, b: S.b }));
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f), d = dist(C.pos, mainFaces(f)[0]); const k = { blown: 0, way: 0, lander: 0, nobody: 0, fall: 0, chutes: 0, oxy: 0, all: 0.6, waits: 1.2, earth: 1, only: 0, climb: 1, two: 1, three: 1, moon: 0.4, away: 0.8, power: 1, build: 1.2, cold: 1 }; return { focus: d, cinf: k[S.id] ?? 2, near: 0.2 }; };

// ---------- what the world does ----------
export const worldAt = (f) => { const S = shotAt(f), t = f / 30, lt = loopT(f), u = U(S, f), C = camAt(f), yawC = Math.atan2(C.pos[0] - C.look[0], C.pos[2] - C.look[2]), right = [Math.cos(yawC), 0, -Math.sin(yawC)], fwd = [-Math.sin(yawC), 0, -Math.cos(yawC)];
  const rel = (P, r, y, z) => [P[0] + right[0] * r + fwd[0] * z, P[1] + y, P[2] + right[2] * r + fwd[2] * z], A = facesAt(f), FC = mainFaces(f)[0];
  const SETS = { hook: 'ca', ago: 'ca', bang: 'ca', power: 'ca', away: 'ca', moon: 'ca', radio: 'ca', tape: 'ca', end: 'ca', climb: 'tu', problem: 'la', two: 'la', three: 'la', switch: 'la', cold: 'la', worse: 'la', poison: 'la', filt: 'la', square: 'la', round: 'la', copy: 'la', works: 'la', blown: 'sp', way: 'sp', oxy: 'sp', lander: 'sp', nobody: 'sp', fall: 'sk', chutes: 'sk', all: 'se', waits: 'cr' };
  const W = { set: SETS[S.id] || 'ro', id: S.id, t: lt, face: FC, right, fwd, lamps: 1, warn: 0, floats: 0, breath: [], puffs: [], haze: 0, frost: 0, lens: 0, ship: shipAt(f), cap: capAt(f), lem: lemAt(f), motes: 0, wind: [], bits: null };
  if (S.id === 'hook' || S.id === 'end') { W.floats = 12; W.warn = 1; W.alarm = 1; W.lamps = 0.9; W.jit = 1; W.win = { p: ca(0.66, 2.02, -1.5), r: 0.3, mode: 'gas' }; W.alarmP = [-0.62, 2.35, -1.3]; }
  if (S.id === 'ago') { W.floats = 11; W.win = { p: ca(0.55, 2.1, -1.5), r: 0.42, mode: 'earth', ex: 0.45, ey: 0.55, er: 0.26 }; }
  if (S.id === 'bang') { const z = f >= T('bangw'); W.floats = z ? 12 : 5; W.warn = z; W.alarm = z; W.burst = z ? ramp(f, T('bangw'), T('bangw') + 12) : 0; W.lamps = 1; W.alarmP = [-0.6, 2.2, -1.35]; }
  if (S.id === 'power') { W.lamps = lerp(1, 0.04, M.smooth(ramp(f, S.a + 6, T('dying') + 10))); W.floats = 6; }
  if (S.id === 'away') { W.lamps = 0.05; W.floats = 6; W.win = { p: ca(0.62, 1.72, -1.45), r: 0.36, mode: 'earth', ex: 0.52, ey: 0.46, er: 0.105, drift: 2 }; }
  if (S.id === 'climb') W.floats = 7;
  if (['problem', 'two', 'three'].includes(S.id)) { W.floats = S.id === 'problem' ? 7 : 5; W.bays = S.id !== 'problem'; }
  if (S.id === 'switch') { W.lamps = lerp(1, 0.03, M.smooth(ramp(f, T('switchw'), T('offw') + 2))); W.floats = 6; W.over = 1; }
  const cold = ['cold', 'worse', 'poison', 'filt', 'square', 'round', 'copy', 'works'].includes(S.id);
  if (cold) { W.lamps = 0.05; W.floats = S.id === 'square' || S.id === 'round' ? 5 : 8; W.frost = S.id === 'cold' ? lerp(0.25, 1, M.smooth(ramp(f, S.a, T('freezing') + 14))) : S.id === 'works' ? 0.55 : 0.9; W.lens = S.id === 'cold' ? lerp(0, 0.6, M.smooth(ramp(f, T('freezing') - 6, S.b))) : { worse: 0.6, poison: 0.35, filt: 0.35, square: 0.25, round: 0.25, copy: 0.4, works: 0 }[S.id];
    for (const w of Object.keys(A)) W.breath.push({ p: A[w], s: 1, ph: w.length * 0.37 + (w === 'jack' ? 0.5 : 0), k: S.id === 'works' ? 0.5 : 1 }); }
  if (S.id === 'poison') { W.haze = lerp(0.35, 1, M.smooth(ramp(f, S.a, T('poisonw') + 12))); W.gauge = { p: rel(FC, 0.33, 0.1 + 0.006 * Math.sin(t * 3), -0.12), s: 0.16, v: lerp(0.3, 0.93, M.smooth(ramp(f, S.a + 4, T('poisonw') + 12))) + 0.012 * Math.sin(f * 1.3) }; }
  if (S.id === 'works') { const k = M.smooth(ramp(f, T('itw') + 1, T('worksw') + 11)); W.haze = 0.85 * (1 - k); W.gauge = { p: rel(FC, 0.3, 0.5 + 0.006 * Math.sin(t * 3), 0.08), s: 0.16, v: lerp(0.92, 0.1, k) + 0.02 * Math.sin(f * 0.9) * (1 - u) }; W.lamps = lerp(0.05, 0.6, k); }
  if (S.id === 'copy') W.haze = 0.25;
  if (S.id === 'moon') { W.lamps = 0.3; W.floats = 5; W.win = { p: ca(0, 1.98, -1.35), r: 0.88, mode: 'moon', ex: lerp(0.44, 0.56, u), ey: 0.6, er: 0.56, drift: 10 }; }
  if (S.id === 'radio') { W.lamps = 0.25; W.warn = 1; W.win = { p: ca(0.05, 2.0, -1.4), r: 0.62, mode: 'glow' }; }
  if (S.id === 'tape') { W.floats = 9; W.lamps = 1; W.win = { p: ca(-0.62, 2.0, -1.5), r: 0.4, mode: 'earth', ex: 0.5, ey: 0.5, er: 0.36 }; }
  if (W.set === 'sp') { W.stars = 1; const s = W.ship;
    if (S.id === 'blown') { W.earth = { p: sp(-150, 70, -340), r: 13 }; }
    if (S.id === 'oxy') W.earth = { p: sp(70, 60, -300), r: 11 };
    if (S.id === 'way') { W.earth = { p: sp(-62, -66, -220), r: 15 }; W.moon = { p: sp(62, 104, -300), r: 46, ry: 0.4 }; }
    if (S.id === 'lander') { W.moon = { p: sp(-70, 120, -320), r: 42, ry: 1 }; W.earth = { p: sp(80, -20, -330), r: 7 }; }
    if (S.id === 'nobody') { W.moon = { p: sp(-26, 34, -110), r: 30, ry: 2 }; W.earth = { p: sp(30, 30, -230), r: 3.4 }; }
    if (s && s.dmg) { const Q = qmul(qax(0, 1, 0, s.yaw), qax(0, 0, 1, s.rz)), o = (v) => addv(s.p, qrot(Q, v)), d = (v) => qrot(Q, v); if (S.id === 'blown') { W.vent = { p: o([-1.85, 0, 1.9]), v: d([-2.2, 0.6, 3.0]), n: 46, sp: 1.5, s: 1, rate: 1.1 }; W.bits = { p: o([-1.85, 0, 2.0]), v: d([-0.6, 0.2, 1.4]), k: (f - S.a) / 30 + 0.12 }; } if (S.id === 'oxy') W.vent = { p: o([-1.2, -0.95, 2.0]), v: d([4.4, 0.2, 0.5]), n: 34, sp: 0.4, s: 0.42, rate: 1.0, keep: 1 }; if (S.id === 'nobody') W.vent = null; } W.motes = S.id === 'nobody' || S.id === 'way' ? 0 : 30; }
  if (S.id === 'fall') { W.fire = 1; W.earthRim = 1; }
  if (S.id === 'chutes') { W.chute = M.back(ramp(f, S.a + 1, S.a + 12), 1.5); }
  if (S.id === 'all') { W.heli = 1; W.splash = f - S.a; }
  if (W.set === 'ro') { const it = ['bag', 'card', 'hose', 'tape'], at = { bag: [-0.4, 0.2], card: [0.38, 0.14], hose: [-0.24, 0.58], tape: [0.3, 0.52] }; W.things = {}; if (S.id === 'only') it.forEach((k, i) => { const f0 = T('grab') + 2 + i * 6, a = ramp(f, f0, f0 + 9), b = f - f0 - 9, y = lerp(0.62, 0, a * a) + (b > 0 && b < 8 ? 0.09 * Math.sin(b / 8 * Math.PI) : 0); if (a > 0) W.things[k] = { p: ro(lerp(0, at[k][0], a), 0.74 + y, lerp(0.05, at[k][1], a)), ry: 2.4 * (1 - a) + i, rx: 2 * (1 - a) }; }); if (S.id === 'build') { W.things.card = { p: ro(0.75, 0.74, 0.5), ry: 0.4, rx: 0 }; W.things.hose = { p: ro(-0.72, 0.74, 0.55), ry: 1, rx: 0 }; } W.table = !['bag', 'card', 'hose'].includes(S.id); }
  W.faces = Object.entries(A).filter(([k]) => ![].concat(MAIN[S.id]).includes(k)).map(([, p]) => p); W.noLow = ['filt', 'square', 'round', 'copy', 'works', 'tape'].includes(S.id);
  return W; };

// ---------- actors ----------
const SC = 1.15;
const card = (T_, who, opts, a) => ({ who, opts, key: who + JSON.stringify(opts), draw: (p) => { const g = p.g; g.save(); g.translate(300, 975); g.scale(SC, SC); T_.zrick(g, CHX[who], opts); g.restore(); }, ...a });
const opt = (f, seed, o = {}) => { const I = idle(f, seed); return { ...o, blink: o.blink ?? blinkAt(f, seed), headTilt: q(I.headTilt * 0.6 + (o.headTilt || 0), 1) }; };
// a rolled card turns around the face, so the head never leaves its place
const place = (C, who, opts, face, { s = 1, roll = 0, flip = false } = {}) => { const h = FH(who, opts.pose) * s, yaw = Math.atan2(C.pos[0] - face[0], C.pos[2] - face[2]), r = [Math.cos(yaw), 0, -Math.sin(yaw)], sx = -h * Math.sin(roll), cy = h * Math.cos(roll); return { face, x: face[0] - r[0] * sx, y: face[1] - cy, z: face[2] - r[2] * sx, yawAbs: yaw, roll, s, flip }; };
// both hands on a held thing: x, y from the shoulder line, in card units
const H = (x, y) => ({ k: [Math.max(x + 34, 108), y - 14], h: [x, y], front: 1 }), hold = (x, y) => ({ L: H(x, y), R: H(x, y), frontHandX: x, frontHandY: y });
export const actorsAt = (f, T_) => { const S = shotAt(f), C = camAt(f), A = facesAt(f), out = [], L_ = lightFor(S, f), t = f / 30, lt = loopT(f), u = U(S, f), ms = manS(S), P = portAt(f);
  const st = (who, seed, o, x = {}, e = {}) => { const op = opt(f, seed, o), a = card(T_, who, op, { ...place(C, who, op, A[who], x), tint: L_.tint, tintMix: L_.tm ?? 0.2, ground: null, shadow: true, ...e }); out.push(a); return a; };
  const hit = (k, a = 0.05) => { const d = f - T(k); return d >= 0 && d < 6 ? q(a * (1 - d / 6) * (d % 2 ? -1 : 1), 3) : 0; };
  const kick = q(0.5 * Math.sin(lt * 2.6), 1), sway = (k = 0, a = 0.045) => a * Math.sin(lt * 1.3 + k * 2.1), fl = (k = 0.5, p = 0) => ({ a: 'float', b: 'hang', t: q(k + 0.2 * Math.sin(lt * 1.9 + p), 1) }), shiv = q(0.014 * Math.sin(f * 2.4), 3), alarmJ = q(0.012 * Math.sin(lt * 31), 3);
  if (P) { // everybody sits behind painted glass
    const ex = { blown: ['shock', 'shock', 'shock'], way: ['grin', 'smile', 'smile'], lander: ['smile', 'grin'], oxy: [f >= T('leaking') ? 'nervous' : 'shock'], fall: ['strain', 'nervous', 'strain'], chutes: f >= T('chutew') - 2 ? ['laugh', 'laugh', 'cheer'] : ['nervous', 'nervous', 'hope'], nobody: ['hope'] }[S.id], jig = S.id === 'fall' ? [3 * Math.sin(f * 2.2), 3 * Math.sin(f * 1.8)] : S.id === 'blown' ? [2 * Math.sin(f * 1.9), 2 * Math.sin(f * 1.5)] : [0, 2 * Math.sin(t * 2)];
    const hs = HEADS[P.kind], pose = (w, i) => { const e = ex[i], up = S.id === 'chutes' && f < T('chutew'), o = { expr: e, L: 'hang', R: S.id === 'nobody' ? { k: [120, 60], h: [112, -40], front: 1 } : 'hang', dry: 1, look: q(S.id === 'oxy' ? lerp(-1.3, 1.3, M.smooth(ramp((f - S.a) % 30, 0, 26))) : S.id === 'blown' ? -0.9 : S.id === 'nobody' ? 0.5 : S.id === 'way' ? 0.6 : 0.4 * Math.sin(t * 1.4 + i), 1), up, blink: ['shock', 'nervous'].includes(e) ? 0 : blinkAt(f, 3 + i * 4), headTilt: q(3 * Math.sin(t * 1.7 + i * 2), 1) }; return o; };
    const L = hs.map((h, i) => { const w = h[0], o = pose(w, S.id === 'lander' ? i : w === 'cmd' ? hs.length - 1 : i); return [w, o, q(h[1] + jig[0], 1), q(h[2] + jig[1], 1), h[3], q(S.id === 'blown' || S.id === 'way' ? P.rz * 0.7 : S.id === 'fall' ? P.rz * 0.5 : 0, 2)]; });
    const WI = { blown: { lamp: `rgba(255,70,50,${q(0.55 + 0.4 * Math.sin(f * 0.33), 1)})`, bg: '#4a1a2c' }, way: { lamp: 'rgba(255,236,180,0.95)', bg: '#5a6a90' }, lander: { lamp: 'rgba(255,230,160,0.95)', bg: '#5a5a70' }, oxy: { lamp: `rgba(255,90,60,${q(0.45 + 0.3 * Math.sin(f * 0.33), 1)})`, bg: '#3c2038' }, fall: { lamp: 'rgba(255,170,70,0.95)', bg: '#7a2c20', wash: 'rgba(255,140,40,0.16)' }, chutes: { lamp: 'rgba(255,240,200,0.9)', bg: '#6a7a98' }, nobody: { lamp: 'rgba(150,200,255,0.75)', bg: '#22305c', ice: 1 } }[S.id];
    const c0 = addv(P.c, qrot(P.q, [0, -1.06875 * P.ms, 0])); let first = true;
    for (const h of [...hs].reverse()) { const a = { who: h[0], face: portFace(P, h), s: h[3] * P.ms * 0.8694, ghost: !first }; if (first) Object.assign(a, { ms: P.ms, q: P.q, x: c0[0], y: c0[1], z: c0[2], tint: '#ffffff', tintMix: 0.2, ground: null, shadow: false, order: 3, key: 'port' + S.id + JSON.stringify([L, WI]), draw: (p) => { T_.zport(p.g, P.kind, L.map((l) => [CHX[l[0]], ...l.slice(1)]), WI); } }); out.push(a); first = false; }
    return out; }
  switch (S.id) {
    case 'hook': case 'end': { const z = S.id === 'hook' && f >= T('ship') - 2; st('jack', 14, { expr: 'nervous', L: fl(0.2, 1), R: 'up', look: -0.6, blink: 0, squash: alarmJ, tuck: 0.4 }, { roll: 0.12 + sway(2) }); st('fred', 9, { expr: 'shock', L: 'cheeks', R: 'cheeks', look: 0.6, blink: 0, squash: alarmJ, tuck: 0.4 }, { roll: -0.14 + sway(1) }); st('cmd', 5, { expr: z ? 'nervous' : 'shock', dry: 1, L: fl(0.7), R: fl(0.6, 2), look: q(z ? 0.7 * Math.sin((f - T('ship')) * 0.3) : 0, 1), blink: 0, headTilt: q(2 * Math.sin(lt * 9), 1), squash: alarmJ, tuck: 0.4, kick }, { roll: 0.03 * Math.sin(lt * 5.2) }); break; }
    case 'ago': st('fred', 9, { expr: 'laugh', L: 'up', R: 'float', tuck: 0.7, kick }, { roll: 2.5 + 0.35 * u + sway(1) }); st('jack', 14, { expr: 'smile', L: fl(0.4), R: 'holdUp', propR: 'food', tuck: 0.5, look: -0.6 }, { roll: -0.22 + sway(2) }); st('cmd', 5, { expr: f >= T('fine') - 4 ? 'beam' : 'smile', L: fl(0.6), R: f >= T('fine') - 4 ? 'thumbUp' : fl(0.4, 2), tuck: 0.4, kick, headTilt: 3 }, { roll: 0.05 + sway(0) }); break;
    case 'bang': { const z = f >= T('bangw'), k = q(M.smooth(ramp(f, S.a - 3, T('bangw') - 1)), 1); st('jack', 14, { expr: z ? 'shock' : 'smirk', L: z ? 'up' : fl(0.3), R: z ? 'up' : { k: [128, 20], h: [lerp(92, 118, k), lerp(20, -70, k)] }, look: z ? 0 : 1.2, blink: 0, squash: hit('bangw', 0.12), tuck: 0.4, squish: z ? hit('bangw', 0.08) : 0 }, { roll: z ? 0.16 * Math.sin((f - T('bangw')) * 0.8) * (1 - ramp(f, T('bangw'), S.b + 10)) : 0.03 }); break; }
    case 'power': { const z = f >= T('dying') - 3; st('fred', 9, { expr: z ? 'nervous' : 'shock', dry: 1, L: z ? 'cheeks' : fl(0.4), R: z ? 'cheeks' : 'wall', look: q(z ? 0 : 1.2 * Math.cos((f - S.a) * 0.2), 1), up: !z, blink: 0, tuck: 0.4 }, { roll: sway(1, 0.03) }); break; }
    case 'away': { const z = f >= T('two00') - 2; st('cmd', 5, { expr: z ? 'hope' : 'think', L: fl(0.5), R: fl(0.4, 2), look: z ? (f > T('awayw') - 4 ? 0 : 1.4) : 0, blink: z ? 0 : undefined, tuck: 0.4, headTilt: z ? 5 : 0 }, { roll: sway(0, 0.03) }); break; }
    case 'climb': { const r = q(0.5 + 0.5 * Math.sin((f - S.a) * 0.28), 1); st('jack', 14, { expr: 'nervous', dry: 1, L: 'up', R: 'reach', blink: 0 }, { roll: 0.2, s: 0.94 }); st('fred', 9, { expr: 'strain', L: 'reach', R: 'up' }, { roll: -0.16, s: 0.96 }); st('cmd', 5, { expr: f >= T('works0') - 6 ? 'grin' : 'strain', L: { a: 'up', b: 'wall', t: r }, R: { a: 'wall', b: 'up', t: r }, kick: q(0.8 * Math.sin(f * 0.28), 1), tuck: 0.3, blink: 0 }, { roll: 0.05 * Math.sin((f - S.a) * 0.28) }); break; }
    case 'problem': { const z = f >= T('probw') - 1; st('cmd', 5, { expr: z ? 'nervous' : 'think', dry: 1, L: fl(0.3), R: 'chin', look: q(z ? 0 : 1.3 * Math.sin((f - S.a) * 0.24), 1), blink: z ? 0 : undefined, tuck: 0.4 }, { roll: sway(0, 0.03) }); break; }
    case 'two': { const z = f >= T('twod') - 4; st('cmd', 5, { expr: z ? 'beam' : 'smile', L: 'hold', R: z ? 'thumbUp' : 'hold', look: z ? 0.8 : 0 }, { roll: 0 }); st('fred', 9, { expr: z ? 'grin' : 'smugsmile', L: z ? 'thumbUp' : 'cross', R: z ? 'hold' : 'cross', look: z ? -0.8 : 0 }, { roll: 0 }); break; }
    case 'three': { const z = f >= T('threem') - 2, w = f >= T('four') - 2; st('cmd', 5, { expr: w ? 'tired' : z ? 'strain' : 'smile', L: 'hold', R: 'hang', look: z ? 1.2 : 0, headTilt: z ? -13 : 0, squish: z ? 0.07 : 0 }, { roll: z ? 0.1 : 0 }); st('fred', 9, { expr: w ? 'stern' : z ? 'strain' : 'smugsmile', L: 'hang', R: 'hold', look: z ? -1.2 : 0, headTilt: z ? 13 : 0, squish: z ? 0.07 : 0 }, { roll: z ? -0.1 : 0 }); if (f >= T('threem') - 5) st('jack', 14, { expr: w ? 'smile' : 'grin', L: 'hug', R: 'hug', look: q(w ? 1.1 * Math.sin((f - T('four')) * 0.22) : 0, 1), blink: 0, squish: q(0.12 + hit('threem', 0.06), 3), squash: hit('threem', 0.05) }, {}); break; }
    case 'switch': { const n = (f - S.a) * 0.55, x = lerp(-10, 118, 0.5 + 0.5 * Math.sin(n * 0.42)); st('cmd', 5, { expr: f >= T('offw') ? 'cold' : 'think', L: { k: [140, 16], h: [128, q(-60 - 34 * Math.sin(n), 0)], front: 1 }, R: { k: [140, 16], h: [128, q(-60 - 34 * Math.cos(n * 1.1), 0)], front: 1 }, look: q(1.2 * Math.sin(n * 0.42), 1), up: 1, tuck: 0.4 }, { roll: sway(0, 0.03) }); break; }
    case 'cold': for (const [w, sd, r] of [['jack', 14, 0.1], ['fred', 9, -0.12], ['cmd', 5, 0]]) st(w, sd, { expr: 'cold', L: 'hug', R: 'hug', frost: f >= T('freezing') ? 1 : 0.6, look: q(0.6 * Math.sin(t * 2 + sd), 1), squash: shiv, headTilt: r * 60, tuck: 0.4, blink: f % 40 < 3 ? 1 : 0 }, { roll: r + 0.01 * Math.sin(f * 2.2 + sd) }); break;
    case 'worse': { const z = f >= T('worsew') - 3; st('cmd', 5, { expr: z ? 'hope' : 'cold', frost: 1, L: 'hug', R: 'hug', look: z ? 1.3 : 0, squash: shiv, blink: 0, tuck: 0.4, headTilt: z ? 4 : 0 }, { roll: 0.01 * Math.sin(f * 2.2) }); break; }
    case 'poison': { const z = f >= T('poisonw') - 2; st('cmd', 5, { expr: 'tired', bags: 1, frost: 1, L: z ? 'cheeks' : 'hug', R: 'hug', look: z ? 0.2 : 1.3, headTilt: q(z ? -8 + 3 * Math.sin(f * 0.16) : 3, 1), tuck: 0.4 }, { roll: -0.03 + sway(0, 0.03) }); break; }
    case 'filt': { const z = f >= T('fix') - 3; st('jack', 14, { expr: z ? 'grin' : 'tired', L: fl(0.3), R: fl(0.4), look: -1, frost: 1, tuck: 0.4 }, { roll: 0.12 + sway(2) }); st('fred', 9, { expr: z ? 'laugh' : 'smile', frost: 1, front: 'filter', ...hold(80, 104), look: z ? 0 : q(0.4, 1), fr: 0, tuck: 0.4, squash: hit('fix', 0.04), headTilt: z ? 6 : -3 }, { roll: sway(1, 0.03) }); break; }
    case 'square': case 'round': { const b = S.id === 'square' ? T('squarew') + 1 : T('roundw') - 5, hd = (dy) => hold(92, 90 + dy); let y, r = 0, e = 'think', lk = 0, bonk = 0;
      if (S.id === 'square') { const k = ramp(f, b - 5, b); y = lerp(-6, 32, k * k); if (f > b) { const d = f - b; y = 32 - 26 * Math.sin(clamp(d / 9) * Math.PI) * 0.6; bonk = d < 7 ? q(1 - d / 7, 1) : 0; } e = f >= b ? 'nervous' : 'grin'; }
      else { const a = T('holes') - 4; r = f < a + 9 ? 0.5 * Math.sin(ramp(f, S.a, a + 9) * Math.PI * 2) : 0; const k = ramp(f, b - 5, b); y = lerp(-4, 32, k * k); if (f > b) { const d = f - b; y = 32 - 14 * Math.sin(clamp(d / 8) * Math.PI); bonk = d < 8 ? q(1 - d / 8, 1) : 0; } e = f >= b + 6 ? 'stern' : 'think'; lk = f >= b + 6 ? 0 : 0; }
      const down = f < b + 5; st('fred', 9, { expr: f >= b ? 'nervous' : 'think', dry: 1, frost: 1, L: fl(0.4), R: S.id === 'round' ? 'chin' : fl(0.3), look: 1.2, tuck: 0.4 }, { roll: -0.1 + sway(1) }); const ho = hd(q(y, 0)); st('cmd', 5, { expr: e, dry: 1, frost: 1, front: 'fit', ...ho, frontHandY: 90 + q(y, 0), fy: q(y, 0), fr: q(r * 0.7, 2), bonk, look: lk, headTilt: S.id === 'round' && !down ? 7 : 0, blink: f >= b ? 0 : undefined, squash: f >= b && f < b + 5 ? q(0.03 * (f % 2 ? 1 : -1), 3) : 0 }, { roll: 0 }); break; }
    case 'copy': case 'works': { const z = S.id === 'works' && f >= T('worksw') - 3, w = S.id === 'works' && !z; for (const [k, sd, r, lk] of [['fred', 9, -0.08, 1.1], ['jack', 14, 0.08, -1.1]]) st(k, sd, { expr: z ? 'laugh' : w ? 'hope' : 'think', frost: z ? 0.4 : 1, L: z ? 'up' : fl(0.3), R: z ? 'up' : fl(0.4), look: z ? 0 : lk, tuck: 0.4, squash: z ? hit('worksw', 0.05) : 0 }, { roll: r + (z ? 0.08 * Math.sin((f - T('worksw')) * 0.5) : 0) }); st('cmd', 5, { expr: z ? 'cheer' : w ? 'hope' : 'think', frost: z ? 0.4 : 1, front: 'adapter', ...hold(86, 128), tk: q(S.id === 'copy' ? lerp(0.35, 1, M.smooth(ramp(f, S.a + 4, S.b - 6))) : 1, 2), look: z ? 0 : w ? 1.3 : 0, blink: w || z ? 0 : undefined, tuck: 0.4, squash: z ? hit('worksw', 0.05) : 0 }, { roll: sway(0, 0.02) }); break; }
    case 'moon': { const z = f >= T('around'); for (const [k, sd, r] of [['fred', 9, -0.06], ['jack', 14, 0.06], ['cmd', 5, 0]]) st(k, sd, { expr: z ? (k === 'cmd' ? 'smile' : 'cheer') : 'hope', L: fl(0.4, sd), R: fl(0.5, sd + 1), look: k === 'fred' ? 0.7 : k === 'jack' ? -0.7 : 0, up: k !== 'cmd' || !z, tuck: 0.4, blink: 0 }, { roll: r + sway(sd, 0.03) }); break; }
    case 'radio': for (const [k, sd, r] of [['jack', 14, 0.05], ['fred', 9, -0.05], ['cmd', 5, 0]]) st(k, sd, { expr: k === 'cmd' ? (f >= T('silent') - 2 ? 'nervous' : 'strain') : k === 'fred' ? 'strain' : 'nervous', dry: k !== 'cmd', L: 'hug', R: 'hug', look: 0, blink: k === 'cmd' ? 0 : undefined, squash: q(0.018 * Math.sin(f * 2.5 + sd), 3), headTilt: q(2.5 * Math.sin(f * 1.7 + sd), 1) }, { roll: r + 0.02 * Math.sin(f * 1.9 + sd) }); break;
    case 'tape': { const k = q(M.smooth(ramp(f, S.a + 4, S.a + 18)), 2), k2 = q(M.back(ramp(f, T('roll') - 4, T('roll') + 8), 1.2), 2), tx = lerp(0, 0, k); st('jack', 14, { expr: 'smile', L: fl(0.4), R: fl(0.3), tuck: 0.6, kick }, { roll: 0.35 + sway(2) }); st('fred', 9, { expr: 'smile', L: fl(0.2), R: 'wave', tuck: 0.6 }, { roll: -0.3 + sway(1) }); st('cmd', 5, { expr: f >= T('roll') ? 'smirk' : 'smile', front: 'tape', ...hold(q(60 + 28 * k + 14 * k2, 0), q(150 - 40 * k, 0)), ts: q(1.0 + 0.45 * k + 0.25 * k2, 2), fy: q(46 - 40 * k, 0), fx: tx, fr: q(0.12 * Math.sin(t * 1.6), 2), look: 0, tuck: 0.4, headTilt: f >= T('roll') ? 6 : 0 }, { roll: sway(0, 0.025) }); break; }
    case 'earth': { const z = f < S.a + 14; st('eng3', 12, { expr: 'shock', L: 'hang', R: 'holdUp', propR: 'clip', look: -0.8 }, { s: ENG }); st('eng2', 8, { expr: 'think', L: 'chin', R: 'hang', look: 0.8 }, { s: ENG }); st('chief', 3, { expr: 'stern', walk: z ? q((f - S.a) * 0.09, 2) : undefined, front: 'crate', ...hold(106, 130), look: 0, squash: 0 }, { s: ENG }); break; }
    case 'only': { const a = T('grab') - 3, k = q(M.smooth(ramp(f, a, a + 8)), 2), dn = f >= T('board') - 6; st('eng2', 8, { expr: dn ? 'smile' : 'hope', L: 'hang', R: dn ? 'chin' : 'hang', look: 0.9, dry: 1 }, { s: ENG }); st('eng3', 12, { expr: dn ? 'think' : 'shock', L: 'hang', R: 'hang', look: -0.9 }, { s: ENG }); st('chief', 3, { expr: k < 0.5 ? 'stern' : 'think', front: 'crate', ...hold(106, 100), fy: -34, fr: q(k * Math.PI + (k >= 1 && f < a + 34 ? 0.12 * Math.sin(f * 1.6) : 0), 2), empty: k > 0.35 ? 1 : 0, look: 0 }, { s: ENG }); break; }
    case 'bag': st('chief', 3, { expr: 'think', front: 'bag', ...hold(70, 30), sw: q(Math.sin((f - S.a) * 0.35) * (1 - u * 0.6), 1), look: 0, squash: f < S.a + 5 ? q(0.03 * (1 - (f - S.a) / 5), 3) : 0 }, { s: ENG }); break;
    case 'card': st('chief', 3, { expr: 'stern', L: 'hang', R: 'hang', look: 1 }, { s: ENG }); st('eng2', 8, { expr: 'grin', front: 'board', ...hold(116, 116), fr: q(0.05 * Math.sin((f - S.a) * 0.4), 2), look: 0, squash: f < S.a + 5 ? q(0.04 * (1 - (f - S.a) / 5), 3) : 0 }, { s: ENG }); break;
    case 'hose': st('eng2', 8, { expr: 'grin', L: 'hang', R: 'hang', look: -1 }, { s: ENG }); st('eng3', 12, { expr: 'nervous', dry: 1, front: 'hose', ...hold(108, 200), sw: q(0.6 * Math.sin((f - S.a) * 0.5), 1), look: 0, blink: 0, squash: f < S.a + 5 ? q(0.04 * (1 - (f - S.a) / 5), 3) : 0 }, { s: ENG }); break;
    case 'build': { const z = f >= T('buildw') - 2; st('eng2', 8, { expr: z ? 'grin' : 'think', L: 'hang', R: 'hang', look: 1.2 }, { s: ENG }); st('eng3', 12, { expr: z ? 'cheer' : 'think', L: 'hang', R: 'hang', look: -1.2 }, { s: ENG }); st('chief', 3, { expr: z ? 'smile' : 'stern', front: 'adapter', ...hold(86, 128), tk: q(lerp(0.05, 1, M.smooth(ramp(f, S.a, T('buildw') + 6))), 2), look: 0, squash: hit('buildw', 0.03) }, { s: ENG }); break; }
    case 'waits': for (const [w, sd, e, r, l] of [['eng4', 21, 'nervous', 'cross', 'cross'], ['eng5', 27, 'hope', 'chin', 'hang'], ['eng2', 8, 'hope', 'cheeks', 'cheeks'], ['eng3', 12, 'nervous', 'chin', 'hang'], ['chief', 3, 'hope', 'hold', 'hold']]) st(w, sd, { expr: e, dry: w !== 'eng3', headset: 1, L: l, R: r, up: w !== 'chief', look: w === 'chief' ? q(-0.5 + ramp(f, S.a + 12, S.a + 40), 1) : 0, blink: w === 'chief' ? (f === T('waitsw') + 6 || f === T('waitsw') + 7 ? 1 : 0) : 0 }, { s: ENG }); break;
    case 'all': { const z = f >= T('alive') - 3; for (const [w, sd, a, r] of [['jack', 14, T('themw') - 5, 0.05], ['fred', 9, T('threew') - 2, -0.05], ['cmd', 5, S.a - 7, 0]]) if (f >= a) st(w, sd, { expr: z ? (w === 'cmd' ? 'laugh' : 'cheer') : f < a + 8 ? 'shock' : 'grin', L: z && w === 'fred' ? 'up' : 'hang', R: z && w === 'jack' ? 'up' : 'hang', look: 0, tuck: 1, squash: z ? hit('alive', 0.05) : 0 }, { s: 0.95, roll: r + capAt(f).rz + (z ? 0.05 * Math.sin(f * 0.4 + sd) : 0) }); break; }
  }
  return out; };
export const fxAt = () => [];
