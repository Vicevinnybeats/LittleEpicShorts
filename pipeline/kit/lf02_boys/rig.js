// Skeleton of the drawn boys, shared by the drawer (bcast.js inside toon.js) and the shot plan (story.js, runs in node too):
// ropes, breath and props must end exactly in the hand / harness / mouth. Units = design units (DU metres at s = 1),
// origin on the ground under the body, y up is negative, x right on the picture (before flip).
export const DU = 0.002588;
export const BW = 74, BH = 212, UL = 122, LL = 117, UA = 104, FA = 100, NECK = 88;
const D = Math.PI / 180;
export const rot = (v, a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// two-bone IK: joint between a and b, bent to the side given by sign s
export const ik = (a, b, l1, l2, s) => { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-3; const m = (l1 + l2) * 0.995; if (d > m) { const k = m / d; b = [a[0] + dx * k, a[1] + dy * k]; dx *= k; dy *= k; d = m; }
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); return { j: [a[0] + dx * x / d - dy / d * h * s, a[1] + dy * x / d + dx / d * h * s], e: b }; };
// pose p: hip, tor (torso lean, deg, + = to the right), nk (how much the neck follows the torso), ht (head tilt), L/R hands,
// FL/FR feet (sole centre), kL/kR knee side (+-1 or a point), eL/eR elbow side (+-1 or a point)
export const joints = (p) => {
  const tor = p.tor || 0, hip = p.hip || [0, -246], tw = (p.tw ?? 1) * (p.wide ?? 1);
  const at = (x, y) => add(hip, rot([x * tw, y * (p.bs ?? 1)], tor));
  const shL = at(-(BW - 8), -(BH - 32)), shR = at(BW - 8, -(BH - 32)), neck = at(0, -(BH - 6));
  const head = add(neck, add(rot([0, -NECK + 6], tor * (p.nk ?? 0.55)), p.ho || [0, 0]));
  const hj = (s) => at(s * 30, -8);
  const limb = (a, b, l1, l2, k) => { if (Array.isArray(k)) return { j: k, e: b }; return ik(a, b, l1, l2, k); };
  const aL = limb(shL, p.L || at(-(BW + 18), -30), UA, FA, p.eL ?? 1), aR = limb(shR, p.R || at(BW + 18, -30), UA, FA, p.eR ?? -1);
  const lL = limb(hj(-1), p.FL || [-34, -14], UL, LL, p.kL ?? 1), lR = limb(hj(1), p.FR || [34, -14], UL, LL, p.kR ?? -1);
  return { hip, tor, at, shL, shR, neck, head, eL: aL.j, L: aL.e, eR: aR.j, R: aR.e, hL: hj(-1), hR: hj(1), kL: lL.j, FL: lL.e, kR: lR.j, FR: lR.e,
    harness: at(p.back ? 0 : (p.hx ?? 0), -14), mouth: add(head, rot([(p.turn || 0) * 20, 60], p.ht || 0)), backp: at(0, -120) }; };
// blend two poses (numbers and points)
export const mixPose = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const o = { ...(t < 0.5 ? a : b) };
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k]; if (typeof x === 'number' && typeof y === 'number') o[k] = x + (y - x) * t; else if (Array.isArray(x) && Array.isArray(y) && typeof x[0] === 'number') o[k] = mid(x, y, t); }
  // a hand/foot named only in one pose: blend from the other pose's resolved joint
  const ja = joints(a), jb = joints(b); for (const k of ['L', 'R', 'FL', 'FR']) if (!!a[k] !== !!b[k]) o[k] = mid(ja[k], jb[k], t);
  return o; };
const S = (x) => Math.sin(x);
// ---------- pose library: every pose is a function of time t (s) and a strength k; side views look to the right (flip for left) ----------
const M = Math.max, lp = (a, b, k) => a + (b - a) * k;
export const POSE = {
  stand: (t) => ({ hip: [0, -246], tor: 1.2 * S(t * 1.3), L: [-104, -262], R: [104, -262 + 3 * S(t * 2)] }),
  hips: (t) => ({ ...POSE.stand(t), L: [-70, -300], eL: [-140, -350], R: [70, -300], eR: [140, -350] }),
  cross: (t) => ({ ...POSE.stand(t), L: [40, -372], eL: [-104, -330], R: [-40, -350], eR: [104, -330], armsTop: 1, oL: 'f', oR: 'f' }),
  walk: (t, k = 1, sp = 1) => { const p = t * 1.7 * sp * Math.PI, s = S(p), c = Math.cos(p); return { hip: [0, -240 - 6 * Math.abs(c)], tor: 7 * k, turn: 0.6, tw: 0.86,
    FL: [-10 + 74 * s, -14 - 34 * M(0, c)], FR: [-10 - 74 * s, -14 - 34 * M(0, -c)], kL: -1, kR: -1, L: [-40 - 66 * s, -276], R: [50 + 66 * s, -276], eL: 1, eR: 1, legs: s > 0 ? 'L' : 'R' }; },
  run: (t, k = 1, sp = 1) => { const p = t * 2.9 * sp * Math.PI, s = S(p), c = Math.cos(p); return { hip: [0, -238 - 22 * Math.abs(c)], tor: 15 * k, turn: 0.6, tw: 0.86, nk: 0.3,
    FL: [-4 + 118 * s, -14 - 74 * M(0, c)], FR: [-4 - 118 * s, -14 - 74 * M(0, -c)], kL: -1, kR: -1, L: [10 - 104 * s, -330 - 26 * s], R: [30 + 104 * s, -330 + 26 * s], eL: [-36 - 60 * s, -300], eR: [20 + 50 * s, -286], legs: s > 0 ? 'L' : 'R' }; },
  runF: (t) => { const p = t * 9, s = S(p), c = Math.cos(p); return { hip: [4 * s, -244 - 14 * Math.abs(c)], tor: 3 * s, FL: [-34, -14 - 70 * M(0, s)], FR: [34, -14 - 70 * M(0, -s)], L: [-96, -300 - 60 * M(0, -s)], R: [96, -300 - 60 * M(0, s)], eL: [-130, -330], eR: [130, -330] }; },
  plod: (t, k = 1, sp = 0.6) => { const w = POSE.walk(t, 1, sp); return { ...w, hip: [0, w.hip[1] + 14], tor: 16 * k, nk: 0.9, ht: 6 }; },
  // on a thwart in the boat (feet on the floor boards 0.36 m lower)
  sit: (t) => ({ hip: [0, -136], tor: 2 * S(t * 1.2), FL: [-54, -12], FR: [54, -12], kL: [-60, -132], kR: [60, -132], L: [-56, -150], R: [56, -150], legsFront: 1 }),
  // the same seat, seen from the side: arms on the knees
  sitS: (t) => ({ hip: [-30, -136], tor: 8 + 2 * S(t * 1.2), turn: 0.5, tw: 0.9, FL: [70, -14], FR: [96, -10], kL: [60, -140], kR: [78, -134], L: [50, -168], R: [76, -158], legsFront: 1 }),
  // hands clamped on the rim in front of him
  grip: (t, k = 0.5) => ({ ...POSE.sit(t), tor: 5 * S(t * 3.1) * (0.4 + k), L: [-92, -196 + 3 * S(t * 7) * k], R: [92, -196 - 3 * S(t * 7) * k], eL: [-138, -262], eR: [138, -262] }),
  hugKnees: (t) => ({ hip: [0, -40], tor: 1.5 * S(t * 1.6), FL: [-46, 4], FR: [46, 4], kL: [-58, -130], kR: [58, -130], L: [34, -96], R: [-34, -88], eL: [-104, -130], eR: [104, -130], legsFront: 1, oL: 'f', oR: 'f' }),
  sitG: (t) => ({ hip: [0, -34], tor: 1.5 * S(t * 1.2), FL: [-78, 0], FR: [84, 2], kL: [-104, -76], kR: [108, -70], L: [-84, -92], R: [92, -84], legsFront: 1 }),
  // legs crossed on the ground, hands on the shins
  sitX: (t) => ({ hip: [0, -30], tor: 1.5 * S(t * 1.2), FL: [46, 2], FR: [-46, 0], kL: [-112, -34], kR: [112, -34], L: [-62, -56], R: [62, -56], legsFront: 1, oL: 'f', oR: 'f' }),
  // hurt leg (right one) stretched out to the right, both hands on the knee
  sitHurt: (t, k = 0) => ({ hip: [-70, -34], tor: -6 + 12 * k + 1.5 * S(t * 6), turn: 0.4, tw: 0.9, nk: 0.4, ht: 2, FL: [66, -6], kL: [6, -112], FR: [172, -8], kR: [56, -34], L: [36, -72], R: [78, -64], eL: [-6, -150], eR: [66, -160], legsFront: 1 }),
  // leaning back on the hands, the right leg straight
  recline: (t) => ({ hip: [-50, -34], tor: -24 + 1.5 * S(t * 1.2), turn: 0.35, tw: 0.9, nk: 0.35, ht: 3, FL: [92, -6], kL: [30, -116], FR: [196, -10], kR: [76, -30], L: [-190, -8], R: [-96, -4], eL: [-196, -110], eR: [-96, -110], legsFront: 1 }),
  kneel: (t) => ({ hip: [-10, -128], tor: 8 + 1.5 * S(t * 1.5), turn: 0.45, tw: 0.92, FL: [-118, -14], kL: [6, -16], FR: [-90, -10], kR: [40, -14], L: [70, -190], R: [96, -176] }),
  // kneeling, both hands work low in front (binding, planting, sorting)
  work: (t, k = 1, sp = 1) => { const s = S(t * 5 * sp) * k; return { ...POSE.kneel(t), tor: 24 + 2 * s, nk: 0.35, ht: 6, L: [96 + 12 * s, -74 - 10 * s], R: [132 - 12 * s, -70 + 10 * s], eL: [60, -160], eR: [120, -160] }; },
  // rubbing a stick up and down a groove
  rub: (t, k = 1, sp = 1) => { const s = S(t * 17 * sp) * k; return { ...POSE.kneel(t), tor: 26 + 3 * s, nk: 0.3, ht: 5, L: [98, -44], eL: [40, -120], R: [126 + 26 * s, -72 - 14 * s], eR: [108, -168], propR: 'stick', aR: -48 }; },
  // face down at the embers
  blow: (t, k = 1) => ({ ...POSE.kneel(t), hip: [-60, -118], tor: 62 + 2 * S(t * 2.2), nk: 0.22, ht: -2, ho: [4, 10], L: [58, -14], eL: [30, -90], R: [126, -20], eR: [96, -96] }),
  pray: (t) => ({ ...POSE.stand(t), tor: 0.8 * S(t), L: [-9, -392], eL: [-104, -330], R: [9, -392], eR: [104, -330], oL: 'f', oR: 'f', armsTop: 1, ht: 5, expr: 'pray' }),
  prayK: (t) => { const d = 118; return { ...POSE.pray(t), hip: [0, -246 + d], FL: [-40, -6], FR: [40, -6], kL: [-40, -10], kR: [40, -10], L: [-9, -392 + d], eL: [-104, -330 + d], R: [9, -392 + d], eR: [104, -330 + d] }; },
  praySit: (t) => ({ ...POSE.sit(t), L: [-9, -290], eL: [-104, -222], R: [9, -290], eR: [104, -222], oL: 'f', oR: 'f', armsTop: 1, ht: 6 }),
  // arms over the neighbours' shoulders
  huddle: (t, k = 1) => ({ ...POSE.stand(t), tor: 2.5 * S(t * 1.6), L: [-186, -372], eL: [-128, -428], R: [186, -372], eR: [128, -428] }),
  hug: (t) => ({ ...POSE.stand(t), turn: 0.4, tor: 5 + 1.5 * S(t * 2), nk: 0.6, L: [150, -400], eL: [56, -330], R: [160, -346], eR: [96, -300], oL: 'f', oR: 'f' }),
  // reach out of the boat with the shell, then throw the water over the side; ph 0..1
  bail: (t, sp = 1, o = 0) => { const p = ((t * 0.95 * sp + o) % 1 + 1) % 1, a = p < 0.45 ? 0 : p < 0.7 ? (p - 0.45) / 0.25 : 1 - (p - 0.7) / 0.3, k = a * a * (3 - 2 * a); return { ...POSE.sitS(t), hip: [-30, -136], tor: lp(44, -6, k), nk: 0.35, ht: lp(6, -4, k), L: [lp(74, 150, k), lp(-40, -372, k)], eL: [lp(30, 70, k), lp(-150, -250, k)], R: [lp(104, 176, k), lp(-36, -352, k)], eR: [lp(84, 130, k), lp(-140, -240, k)], propR: 'shell', aR: lp(0, 70, k), pour: k }; },
  scoop: (t, sp = 1, o = 0) => { const p = POSE.bail(t, sp, o); return { ...p, propR: undefined }; },
  // swimming to the right: arms go round one after the other, the body almost flat; origin = water line under the chest
  swim: (t, k = 1, sp = 1) => { const p = t * 4.6 * sp, a = (q) => { const c = Math.cos(q), s = S(q); return [150 + 118 * c, -58 - 104 * s]; }, L = a(-p), R = a(-p + Math.PI); return { hip: [-150, 8 + 8 * S(p)], tor: 82 - 4 * S(p), nk: 0.12, ho: [8, -8], ht: -4 + 5 * S(p), turn: 0.5, tw: 0.62, L, R, eL: 1, eR: -1, FL: [-380, 16 + 30 * S(p * 2)], kL: [-262, 14], FR: [-380, 16 - 30 * S(p * 2)], kR: [-262, 24], prone: 1, bareLegs: 1 }; },
  // swimming towards the camera: head and shoulders out of the water, one arm comes over at a time
  swimF: (t, k = 1, sp = 1) => { const p = t * 4.6 * sp, u = S(p), arm = (s, q) => { const up = M(0, q); return [s * (110 + 40 * (1 - up)), -30 - 300 * up]; }; return { hip: [0, 158], tor: 9 * u, nk: 0.4, ht: 7 * u, L: arm(-1, u), R: arm(1, -u), eL: [-150, -60 - 150 * M(0, u)], eR: [150, -60 - 150 * M(0, -u)], noLegs: 1, oL: 'f', oR: 'f' }; },
  tread: (t) => ({ hip: [0, 150 + 10 * S(t * 2.4)], tor: 3 * S(t * 2), L: [-168, -34 + 16 * S(t * 5)], R: [168, -34 - 16 * S(t * 5)], eL: [-120, -56], eR: [120, -56], noLegs: 1 }),
  // underwater: pulling forward with both arms, legs kick
  dive: (t, k = 1) => { const p = t * 3.4, q = 0.5 + 0.5 * S(p); return { hip: [-110, -40], tor: 74 + 5 * S(p), nk: 0.2, ho: [8, -4], ht: -6, turn: 0.5, tw: 0.66, L: [210 - 250 * q, -90 + 30 * S(p)], R: [226 - 230 * q, -40 - 60 * q], eL: [90, -130], eR: [110, 20], FL: [-330, -30 + 46 * S(p * 2.4)], kL: [-222, -44], FR: [-330, -30 - 46 * S(p * 2.4)], kR: [-222, -30], prone: 1 }; },
  // jump: k 0 crouch on the rim .. 1 flying
  leap: (t, k = 1) => ({ hip: [0, lp(-170, -262, k)], tor: lp(26, 18, k), nk: 0.3, turn: 0.5, tw: 0.86, FL: [lp(-20, -120, k), lp(-14, -60, k)], kL: lp(-1, 1, k) > 0 ? 1 : -1, FR: [lp(20, 60, k), lp(-14, -96, k)], kR: -1, L: [lp(-90, 120, k), lp(-230, -520, k)], R: [lp(-70, 170, k), lp(-220, -470, k)], eL: 1, eR: 1 }),
  fall: (t) => ({ hip: [0, -246], tor: 8 * S(t * 9), FL: [-96 + 24 * S(t * 13), -58], FR: [104, -40 + 26 * S(t * 12)], kL: 1, kR: -1, L: [-176, -500 + 34 * S(t * 15)], R: [182, -470 + 34 * S(t * 14 + 1)], eL: 1, eR: -1 }),
  // climbing, three-quarter view, face towards us; hands and feet work in turn
  climb: (t, k = 1, sp = 1) => { const p = t * 2.6 * sp, s = k ? S(p) : 0; return { hip: [6 * s, -258 - 8 * Math.abs(s)], tor: 3 * s, ht: -4, turn: 0.3, FL: [-74, -30 - 44 * M(0, s)], FR: [78, -36 - 44 * M(0, -s)], kL: 1, kR: -1, L: [-132, -560 - 46 * M(0, -s)], R: [138, -560 - 46 * M(0, s)], eL: 1, eR: -1, oL: 'b', oR: 'b' }; },
  // chin and forearms over the edge
  peek: (t, k = 1) => ({ hip: [0, lp(60, -70, k)], tor: 1.5 * S(t * 2), L: [-128, lp(-150, -240, k)], R: [128, lp(-150, -240, k)], eL: [-150, lp(-90, -170, k)], eR: [150, lp(-90, -170, k)], noLegs: 1, oL: 'f', oR: 'f' }),
  crawl: (t, k = 1, sp = 1) => { const p = t * 3.0 * sp, s = S(p), u = M(0, s), v = M(0, -s); return { hip: [-96, -64 - 12 * u], tor: 72 - 5 * u, nk: 0.16, ho: [16, 4], ht: 5 + 4 * s, turn: 0.45, tw: 0.62,
    L: [170 + 54 * u - 26 * v, -12 - 30 * M(0, Math.cos(p))], R: [150 + 54 * v - 26 * u, -10 - 30 * M(0, -Math.cos(p))], eL: 1, eR: 1, FL: [-236 + 52 * v, -16], kL: [-128 + 46 * v, -26], FR: [-250 + 52 * u, -14], kR: [-150 + 46 * u, -30], prone: 1 }; },
  lie: (t) => ({ hip: [40, -40], tor: -80, nk: 0.5, ho: [-10, 0], ht: -12 + 1.5 * S(t), turn: 0.2, tw: 0.66, FL: [250, -14], kL: [150, -74], FR: [284, -12], kR: [166, -36], L: [30, -78], R: [-20, -10], eL: [-40, -92], eR: [-70, -14], prone: 1 }),
  prop: (t) => ({ hip: [70, -36], tor: -40 + 1.5 * S(t * 1.4), nk: 0.45, ht: -2, turn: 0.1, tw: 0.8, FL: [240, -10], kL: [160, -96], FR: [300, -10], kR: [190, -38], L: [-120, -12], R: [70, -112], eL: [-110, -90], eR: [30, -120] }),
  shout: (t) => ({ hip: [0, -246], tor: 3 * S(t * 11), L: [-74, -470], R: [74, -470], eL: [-160, -390], eR: [160, -390], armsTop: 1 }),
  arms: (t) => ({ hip: [0, -246 - 10 * Math.abs(S(t * 7))], tor: 3 * S(t * 5), L: [-126, -640 + 12 * S(t * 8)], R: [126, -640 - 12 * S(t * 8)], eL: [-150, -520], eR: [150, -520] }),
  wave: (t) => ({ ...POSE.stand(t), R: [150 + 34 * S(t * 9), -610], eR: [150, -480] }),
  point: (t, y = -430) => ({ ...POSE.stand(t), turn: 0.4, R: [206, y], eR: [130, (y - 430) / 2 + 20], ptR: 1 }),
  // carrying a load in front (bundle in both hands) while walking
  carry: (t, sp = 1) => ({ ...POSE.walk(t, 0.6, sp), L: [58, -318], eL: [-34, -300], R: [84, -318], eR: [40, -280], oL: 'f', oR: 'f' }),
  // hand to the mouth (eat, drink) with the right hand; k = 1 at the mouth
  eat: (t, k = 1) => ({ ...POSE.stand(t), R: [lp(90, 26, k), lp(-330, -468, k)], eR: [130, -350], oR: 'f', headTop: 0, armsTop: 1, ht: -5 * k }),
  sip: (t, k = 1) => ({ ...POSE.stand(t), L: [-24, lp(-370, -462, k)], eL: [-120, -350], R: [24, lp(-370, -462, k)], eR: [120, -350], oL: 'f', oR: 'f', armsTop: 1, ht: -8 * k }),
  guitar: (t, k = 1) => ({ ...POSE.sitX(t), tor: 3 * S(t * 2.4), L: [-150, -150 + 3 * S(t * 3)], eL: [-128, -92], R: [36 + 14 * S(t * 9) * k, -92 + 10 * S(t * 9) * k], eR: [112, -110], oL: 'f', oR: 'f', guitar: 1 }),
  paddle: (t, sp = 1, o = 0) => { const p = (t * 1.1 * sp + o) * 6.2832, c = Math.cos(p), s = S(p); return { ...POSE.sitS(t), tor: 14 + 12 * c, L: [60 + 46 * c, -250 - 26 * s], eL: [20, -190], R: [96 + 64 * c, -150 - 34 * s], eR: [100, -210], propL: 'paddle', aL: 162 + 14 * c, oL: 'f' }; },
  dance: (t, o = 0) => { const s = S(t * 6.5 + o), c = Math.cos(t * 6.5 + o); return { hip: [16 * s, -240 - 12 * Math.abs(c)], tor: 6 * s, ht: -5 * s, L: [-150 - 10 * s, -470 + 60 * s], R: [150 - 10 * s, -470 - 60 * s], eL: [-150, -360], eR: [150, -360], FL: [-40, -14 - 34 * M(0, s)], FR: [40, -14 - 34 * M(0, -s)] }; },
  // nap on the thwart: chin on the chest
  nap: (t, o = 0) => ({ ...POSE.sit(t), tor: 5 * S(o * 3) + 1.4 * S(t * 1.5 + o), ht: 13 * (S(o * 5) > 0 ? 1 : -1), ho: [0, 14 + 3 * S(t * 1.5 + o)], L: [-30, -176], R: [30, -170], eL: [-104, -196], eR: [104, -196], oL: 'f', oR: 'f' }),
  steer: (t) => ({ ...POSE.sitS(t), L: [-10, -190], R: [92, -214 + 6 * S(t * 2)], eR: [70, -170] }),
};
