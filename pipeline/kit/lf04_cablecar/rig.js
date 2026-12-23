// Skeleton of the drawn climbers, shared by the drawer (jcast.js inside toon.js) and the shot plan (story.js, runs in node too):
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
  const tor = p.tor || 0, hip = p.hip || [0, -246], tw = p.tw ?? 1;
  const at = (x, y) => add(hip, rot([x * tw, y * (p.bs ?? 1)], tor));
  const shL = at(-(BW - 8), -(BH - 32)), shR = at(BW - 8, -(BH - 32)), neck = at(0, -(BH - 6));
  const head = add(neck, add(rot([0, -NECK + 6], tor * (p.nk ?? 0.55)), p.ho || [0, 0]));
  const hj = (s) => at(s * 30, -8);
  const limb = (a, b, l1, l2, k) => { if (Array.isArray(k)) return { j: k, e: b }; return ik(a, b, l1, l2, k); };
  const aL = limb(shL, p.L || at(-(BW + 18), -30), UA, FA, p.eL ?? 1), aR = limb(shR, p.R || at(BW + 18, -30), UA, FA, p.eR ?? -1);
  const lL = limb(hj(-1), p.FL || [-34, -14], UL, LL, p.kL ?? 1), lR = limb(hj(1), p.FR || [34, -14], UL, LL, p.kR ?? -1);
  return { hip, tor, at, shL, shR, neck, head, eL: aL.j, L: aL.e, eR: aR.j, R: aR.e, hL: hj(-1), hR: hj(1), kL: lL.j, FL: lL.e, kR: lR.j, FR: lR.e,
    baby: p.held && p.held[0] ? add([p.held[0].x, p.held[0].y], [0, -(534 + ((p.held[0].hs || 1.45) - 1) * 70) * p.held[0].s]) : head, harness: at(p.back ? 0 : (p.hx ?? 0), -14), mouth: add(head, rot([(p.turn || 0) * 20, 60], p.ht || 0)), backp: at(0, -120) }; };
// blend two poses (numbers and points)
export const mixPose = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const o = { ...(t < 0.5 ? a : b) };
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k]; if (typeof x === 'number' && typeof y === 'number') o[k] = x + (y - x) * t; else if (Array.isArray(x) && Array.isArray(y) && typeof x[0] === 'number') o[k] = mid(x, y, t); }
  // a hand/foot named only in one pose: blend from the other pose's resolved joint
  const ja = joints(a), jb = joints(b); for (const k of ['L', 'R', 'FL', 'FR']) if (!!a[k] !== !!b[k]) o[k] = mid(ja[k], jb[k], t);
  return o; };
const S = (x) => Math.sin(x), C = (x) => Math.cos(x);
// ---------- pose library: every pose is a function of time t (s) and a strength k ----------
export const POSE = {
  stand: (t) => ({ hip: [0, -246], tor: 1.2 * S(t * 1.3), L: [-104, -262], R: [104, -262 + 3 * S(t * 2)] }),
  hips: (t) => ({ ...POSE.stand(t), L: [-70, -300], eL: [-140, -350], R: [70, -300], eR: [140, -350] }),
  // side-on walk to the right (flip for left); ph = step phase
  walk: (t, k = 1, sp = 1) => { const p = t * 1.7 * sp * Math.PI, s = S(p), c = Math.cos(p); return { hip: [0, -240 - 6 * Math.abs(c)], tor: 7 * k, turn: 0.6, tw: 0.86,
    FL: [-10 + 74 * s, -14 - 34 * Math.max(0, c)], FR: [-10 - 74 * s, -14 - 34 * Math.max(0, -c)], kL: -1, kR: -1, L: [-40 - 66 * s, -276], R: [50 + 66 * s, -276], eL: 1, eR: 1, legs: s > 0 ? 'L' : 'R' }; },
  plod: (t, k = 1, sp = 0.6) => { const w = POSE.walk(t, 1, sp); return { ...w, hip: [0, w.hip[1] + 14], tor: 16 * k, nk: 0.9, ht: 6 }; },
  // seated in the snow seat, side view, downhill is to the right: heels braced, leaning back against the rope
  seat: (t, k = 0) => ({ hip: [-60, -34 + 2 * S(t * 9) * k], tor: -16 + 26 * k + 2 * S(t * 7) * (0.4 + k), turn: 0.55, tw: 0.9, nk: 0.3, ht: -3 + 6 * k,
    FL: [142 + 10 * k, 22], FR: [172 + 10 * k, 30], kL: [58, -92 + 14 * k], kR: [84, -86 + 14 * k], L: [66 + 24 * k, -118], R: [112 + 24 * k, -104], eL: 1, eR: -1, hx: 20, legsFront: 1, ropeIn: 1 }),
  // seated, front view (camera downhill): boots and knees towards the camera
  seatF: (t, k = 0) => ({ hip: [0, -40], tor: 3 * S(t * 5) * (0.3 + k), FL: [-92, 26], FR: [92, 26], kL: [-104, -82], kR: [104, -82], L: [-20, -96 - 8 * k], R: [20, -72 - 8 * k], eL: [-108, -120], eR: [108, -116], legsFront: 1, sole: 1, ropeIn: 1 }),
  sit: (t) => ({ hip: [0, -110], tor: 1.5 * S(t * 1.2), FL: [-54, -12], FR: [54, -12], kL: [-60, -112], kR: [60, -112], L: [-52, -128], R: [52, -128], legsFront: 1 }),
  sitG: (t) => ({ hip: [0, -34], tor: 1.5 * S(t * 1.2), FL: [-70, 6], FR: [84, 8], kL: [-98, -84], kR: [104, -70], L: [-84, -92], R: [92, -84], legsFront: 1, sole: 1 }),
  // sitting on the ground, side view, the right (hurt) leg stretched out, both hands on the knee
  sitHurt: (t, k = 0) => ({ hip: [-70, -34], tor: 14 + 10 * k + 1.5 * S(t * 6), turn: 0.5, tw: 0.9, nk: 0.4, ht: 4, FL: [70, -6], kL: [10, -118], FR: [172, -8], kR: [58, -52], L: [44, -72], R: [84, -74], eL: [-6, -150], eR: [70, -160], legsFront: 1 }),
  kneel: (t) => ({ hip: [-10, -128], tor: 6 + 1.5 * S(t * 1.5), turn: 0.4, tw: 0.92, FL: [-118, -14], kL: [6, -16], FR: [-90, -10], kR: [40, -14], L: [70, -190], R: [96, -176], legsFront: 0 }),
  // hanging from the harness: leaning back, legs dangling
  hang: (t, k = 0) => ({ hip: [0, -246], tor: -25 + 4 * S(t * 0.9), nk: 0.75, ht: -4 + 5 * S(t * 0.7), turn: 0.25, FL: [-30 + 14 * S(t * 1.1), -44], FR: [44 + 10 * S(t * 1.1 + 1), -24], kL: 1, kR: -1, L: [14, -452 + 8 * S(t * 2)], R: [16, -352], eL: [-70, -392], eR: [84, -330], ropeIn: 2 }),
  // climbing the rope with a loop: arm k = 0..1 reach
  haul: (t, k = 0) => ({ hip: [0, -250 - 14 * k], tor: -20, nk: 0.7, ht: 4, turn: 0.35, up: 1, FL: [-40, -60 - 60 * k], FR: [44, -20], kL: 1, kR: -1, L: [12, -560 + 110 * k], R: [16, -380], eL: [-40, -470 + 40 * k], eR: [96, -350], ropeIn: 2 }),
  // forearm crawl to the right, side view: the left leg pushes, the right leg drags straight behind
  crawl: (t, k = 1, sp = 1) => { const p = t * 3.0 * sp, s = S(p), u = Math.max(0, s), v = Math.max(0, -s); return { hip: [-96, -64 - 12 * u], tor: 72 - 5 * u, nk: 0.16, ho: [16, 4], ht: 5 + 4 * s, turn: 0.45, tw: 0.62,
    L: [170 + 54 * u - 26 * v, -12 - 30 * Math.max(0, Math.cos(p))], R: [150 + 54 * v - 26 * u, -10 - 30 * Math.max(0, -Math.cos(p))], eL: 1, eR: 1,
    FL: [-236 + 52 * v, -16], kL: [-128 + 46 * v, -26], FR: [-330, -14], kR: [-214, -30], legsFront: 0, prone: 1 }; },
  // crawl towards the camera: low head, forearms working left and right
  crawlF: (t, k = 1, sp = 1) => { const p = t * 3.0 * sp, s = S(p); return { hip: [8 * s, -30], tor: 5 * s, bs: 0.52, nk: 0.5, ht: 5 * s, ho: [0, 20], L: [-104, -8 - 34 * Math.max(0, s)], R: [104, -8 - 34 * Math.max(0, -s)], eL: [-128, -70], eR: [128, -70], FL: [-40, -40], FR: [40, -40], noLegs: 1 }; },
  // on his back / side, head to the left
  lie: (t) => ({ hip: [40, -40], tor: -80, nk: 0.5, ho: [-10, 0], ht: -12 + 1.5 * S(t), turn: 0.2, tw: 0.66, FL: [250, -14], kL: [150, -74], FR: [284, -12], kR: [166, -36], L: [30, -78], R: [-20, -10], eL: [-40, -92], eR: [-70, -14], legsFront: 0, prone: 1 }),
  // propped on one arm on the ground, looking up/around, head to the left
  prop: (t) => ({ hip: [70, -36], tor: -40 + 1.5 * S(t * 1.4), nk: 0.45, ht: -2, turn: 0.1, tw: 0.8, FL: [240, -10], kL: [160, -96], FR: [300, -10], kR: [190, -38], L: [-120, -12], R: [70, -112], eL: [-110, -90], eR: [30, -120], legsFront: 0 }),
  // hop on the left leg, the right one held up behind, one hand on the axe / wall
  hop: (t, k = 0) => ({ hip: [0, -236 - 40 * k], tor: 14 - 8 * k, turn: 0.4, tw: 0.9, FL: [-6, -14 - 58 * k], kL: -1, FR: [-74, -96 - 30 * k], kR: [36, -122 - 40 * k], L: [-92, -300 - 50 * k], R: [112, -262 - 20 * k], legs: 'L' }),
  // tumbling / falling with everything spread
  fall: (t) => ({ hip: [0, -246], tor: 8 * S(t * 9), FL: [-96 + 24 * S(t * 13), -58], FR: [104, -40 + 26 * S(t * 12)], kL: 1, kR: -1, L: [-176, -500 + 34 * S(t * 15)], R: [182, -470 + 34 * S(t * 14 + 1)], eL: 1, eR: -1 }),
  // back to the camera, both axes in the ice; a = phase (arms and legs alternate)
  climb: (t, k = 1, sp = 1) => { const p = t * 2.6 * sp, s = k ? S(p) : 0; return { hip: [6 * s, -262 - 8 * Math.abs(s)], tor: 3 * s, back: 1, ht: -4, turn: 0.35, FL: [-70, -30 - 34 * Math.max(0, s)], FR: [70, -30 - 34 * Math.max(0, -s)], kL: 1, kR: -1, L: [-138, -560 - 46 * Math.max(0, -s)], R: [142, -560 - 46 * Math.max(0, s)], eL: 1, eR: -1 }; },
  // both hands at the mouth, shouting
  shout: (t) => ({ hip: [0, -246], tor: 3 * S(t * 11), L: [-74, -470], R: [74, -470], eL: [-160, -390], eR: [160, -390], armsTop: 1 }),
  arms: (t) => ({ hip: [0, -246 - 10 * Math.abs(S(t * 7))], tor: 3 * S(t * 5), L: [-126, -640 + 12 * S(t * 8)], R: [126, -640 - 12 * S(t * 8)], eL: [-150, -520], eR: [150, -520] }),
  // ---- the balloon film ----
  // arms round himself, shivering
  huddle: (t, k = 1) => ({ hip: [0, -246], tor: 2 * S(t * 1.1) + 0.8 * k * S(t * 31), L: [58, -384], R: [-58, -366], eL: [-98, -336], eR: [98, -330], ht: 2 * S(t * 1.3), ho: [0, 10], armsTop: 1 }),
  // a child on the arm: her right arm under it, the other hand on its back
  carry: (t) => ({ hip: [0, -246], tor: -3 + 1.5 * S(t * 1.1), R: [44, -262], eR: [142, -300], L: [18, -330], eL: [-108, -318], ht: 5 + 2 * S(t * 0.9), oL: 'f', oR: 'f' }),
  // one hand holds the washing line / post beside her
  line: (t, k = 0) => ({ hip: [0, -246], tor: 2 * S(t * 0.9), L: [-112, -250], eL: [-120, -345], R: [104, -262] }),
  // hand on the burner tap over the head
  tap: (t, k = 0) => ({ hip: [0, -246], tor: 2 * S(t), R: [98, -636 + 8 * k], eR: [122, -520], L: [-96, -280], oR: 'b' }),
  // small match flame between both hands, up at the burner or in front of the chest
  match: (t, k = 0) => ({ hip: [0, -246], tor: 1.5 * S(t * 1.2), L: [-34, -368 + 3 * S(t * 5)], eL: [-120, -330], R: [34, -372 + 3 * S(t * 6)], eR: [120, -330], ht: 5, oL: 'f', oR: 'f' }),
  matchUp: (t) => ({ hip: [0, -246], tor: 2 * S(t * 1.2), R: [92, -600 + 4 * S(t * 6)], eR: [150, -500], L: [-90, -300], ht: -6, up: 1, oR: 'f' }),
  crouch: (t) => ({ hip: [0, -96 + 2 * S(t * 1.4)], tor: 1.5 * S(t), FL: [-46, -12], FR: [46, -12], kL: [-92, -118], kR: [92, -118], L: [-70, -140], R: [70, -140], eL: [-120, -210], eR: [120, -210], legsFront: 1 }),
  crouchHug: (t) => ({ ...POSE.crouch(t), L: [-22, -170], R: [26, -160], eL: [-116, -190], eR: [116, -190] }),
  // behind a table (table top at y = -285): sewing, both hands lead the cloth
  sew: (t, k = 1) => ({ hip: [0, -180 - 2 * k * Math.abs(S(t * 9))], tor: 4, nk: 1, ht: 7, noLegs: 1, L: [-64 + 12 * S(t * 2.1) * k, -296], R: [34 + 12 * S(t * 2.1 + 0.6) * k, -290], eL: [-132, -300], eR: [104, -262], oL: 'f', oR: 'f' }),
  table: (t) => ({ hip: [0, -180], tor: 1.5 * S(t * 1.1), noLegs: 1, L: [-84, -294], R: [84, -294], eL: [-132, -320], eR: [132, -320], oL: 'f', oR: 'f' }),
  tableR: (t, k = 0) => ({ ...POSE.table(t), R: [56, -368], eR: [128, -300] }),
  tableStand: (t) => ({ hip: [0, -246], tor: 3 + 1.5 * S(t * 1.1), L: [-104, -294], R: [104, -294], eL: [-140, -350], eR: [140, -350], oL: 'f', oR: 'f' }),
  // both hands hold something in front of the chest
  hold2: (t) => ({ hip: [0, -246], tor: 1.5 * S(t * 1.2), L: [-58, -330], R: [58, -330], eL: [-126, -330], eR: [126, -330], oL: 'f', oR: 'f' }),
  hold2t: (t) => ({ ...POSE.hold2(t), hip: [0, -180], noLegs: 1, L: [-62, -302], R: [62, -302], eL: [-130, -290], eR: [130, -290] }),
  walkCarry: (t, k = 1, sp = 1) => ({ ...POSE.walk(t, k, sp), tor: -4, L: [72, -318], R: [96, -300], eL: [-10, -300], eR: [40, -286], oL: 'f', oR: 'f' }),
  run: (t, k = 1) => ({ ...POSE.walk(t, 2, 1.9) }),
  // feet braced, hands forward: pushes / pulls something at the right
  push: (t, k = 0) => ({ hip: [-20, -222], tor: 24 + 3 * S(t * 7), nk: 0.6, turn: 0.55, tw: 0.86, FL: [-96, -14], FR: [46, -14], kL: 1, kR: -1, L: [128, -372], R: [146, -346], eL: [40, -330], eR: [80, -290], oL: 'f', oR: 'f' }),
  pull: (t, k = 0) => ({ hip: [-40, -206], tor: -20 + 5 * S(t * 6), nk: 0.4, turn: 0.55, tw: 0.86, FL: [30, -14], FR: [74, -14], kL: -1, kR: -1, L: [64, -330], R: [98, -316], eL: [-6, -330], eR: [36, -290], oL: 'f', oR: 'f' }),
  cutLow: (t, k = 0) => ({ hip: [-10, -150], tor: 26, nk: 0.5, turn: 0.5, tw: 0.9, FL: [-100, -14], kL: [-60, -90], FR: [44, -14], kR: [66, -120], L: [100, -190], R: [84 + 10 * S(t * 12) * k, -150], eL: [60, -260], eR: [30, -180], oL: 'f', oR: 'f' }),
  // on a moped, side view to the right
moped: (t) => ({ hip: [-40, -222], tor: 10 + 1.5 * S(t * 13), turn: 0.6, tw: 0.86, FL: [30, -20], FR: [14, -14], kL: [66, -140], kR: [54, -134], L: [132, -272], R: [138, -262], eL: [36, -300], eR: [50, -280], oL: 'f', oR: 'f' }),
  wheel: (t) => ({ hip: [0, -180], tor: 2 * S(t * 2), noLegs: 1, L: [-66, -330 + 4 * S(t * 3)], R: [66, -330 - 4 * S(t * 3)], eL: [-128, -290], eR: [128, -290], oL: 'f', oR: 'f' }),
  point: (t, k = 1) => ({ hip: [0, -246], tor: 2 * S(t), R: [170, -470], eR: [130, -400], L: [-100, -262] }),
  upArm: (t, k = 0) => ({ hip: [0, -246], tor: 2 * S(t), R: [110, -600 + 6 * S(t * 5)], eR: [140, -490], L: [-100, -270] }),
  chin: (t) => ({ hip: [0, -246], tor: 1.2 * S(t), R: [34, -462], eR: [104, -340], L: [40, -330], eL: [-100, -330], oR: 'f', oL: 'f', armsTop: 0 }),
  shrug: (t) => ({ hip: [0, -246], tor: 2 * S(t * 2), L: [-160, -372], eL: [-120, -300], R: [160, -372], eR: [120, -300] }),
  handsUp: (t) => ({ hip: [0, -246], tor: 2 * S(t * 2), L: [-140, -560], eL: [-140, -440], R: [140, -560], eR: [140, -440] }),
  hugKid: (t) => ({ hip: [0, -246], tor: 3 + 1.5 * S(t * 1.2), L: [-40, -270], R: [60, -290], eL: [-120, -320], eR: [126, -320], oL: 'f', oR: 'f' }),
  back: (t) => ({ hip: [0, -246], tor: 1.2 * S(t * 1.2), L: [-104, -262], R: [104, -262], back: 1, rear: 1 }),
  backWalk: (t, k = 1) => { const p = t * 5, s = S(p); return { hip: [3 * s, -243 - 5 * Math.abs(C(p))], tor: 2 * s, L: [-100, -270 - 16 * s], R: [100, -270 + 16 * s], FL: [-32, -14 - 34 * Math.max(0, s)], FR: [32, -14 - 34 * Math.max(0, -s)], back: 1, rear: 1 }; },
  walkF: (t, k = 1, sp = 1) => { const p = t * 5 * sp, s = S(p); return { hip: [3 * s, -243 - 5 * Math.abs(C(p))], tor: 2 * s, L: [-100, -270 - 16 * s], R: [100, -270 + 16 * s], FL: [-32, -14 - 34 * Math.max(0, s)], FR: [32, -14 - 34 * Math.max(0, -s)] }; },
  // ---- the cable car ----
  // on the edge of the door, front view: both legs hang over it. leg k = 1: only the right one is out, 0: both
edge: (t, k = 0) => ({ hip: [0, -206], tor: 1.5 * S(t * 1.2), FL: k ? [-104, -176] : [-48 + 6 * S(t * 1.4), -4], kL: k ? [-116, -284] : [-54, -150], FR: [50 + 8 * S(t * 1.6 + 1), -2], kR: [58, -148], L: [-112, -210], R: [112, -210], eL: [-140, -300], eR: [140, -300], legsFront: 1 }),   // origin 180 units under the floor: stand it at G.CF - EDGE
  // holds on to the door frame, looks down
  lean: (t, k = 1) => ({ hip: [0, -240], tor: 10 * k + 1.5 * S(t * 1.4), nk: 0.9, ht: 6 * k, L: [-150, -420], eL: [-130, -330], R: [104, -262] }),
  bench: (t) => ({ hip: [0, -200], tor: 1.5 * S(t * 1.2), FL: [-52, -12], FR: [52, -12], kL: [-58, -190], kR: [58, -190], L: [-50, -214], R: [50, -214], eL: [-112, -290], eR: [112, -290], legsFront: 1, oL: 'f', oR: 'f' }),
  benchHold: (t) => ({ ...POSE.bench(t), L: [-44, -300], R: [44, -300], eL: [-118, -290], eR: [118, -290] }),
  benchHug: (t, k = 1) => ({ ...POSE.bench(t), tor: 2 * S(t * 1.1) + 0.8 * k * S(t * 31), L: [58, -338], R: [-58, -320], eL: [-98, -290], eR: [98, -284], ho: [0, 10], armsTop: 1 }),
  // hanging under the cable on the belt: one strap up to the hook, hands on it
  zip: (t, k = 1) => ({ hip: [0, -246], tor: -16 * k + 3 * S(t * 3), nk: 0.7, ht: 4, turn: 0.45, FL: [58 + 16 * S(t * 5) * k, -70], FR: [104 + 14 * S(t * 5.6 + 1) * k, -92], kL: -1, kR: -1, L: [22, -668], R: [48, -600], eL: [-60, -560], eR: [104, -520], oL: 'b', oR: 'b' }),
  zipS: (t) => ({ hip: [0, -246], tor: -7 + 4 * S(t * 1.1), nk: 0.7, turn: 0.35, FL: [-22 + 12 * S(t * 1.3), -30], FR: [40 + 10 * S(t * 1.5 + 1), -44], kL: 1, kR: -1, L: [18, -668], R: [110, -300], eL: [-70, -550], eR: [130, -380], oL: 'b' }),
  // slumped in the corner, legs stretched out to the camera
  slump: (t, k = 1) => ({ hip: [0, -36], tor: -7 + 0.5 * S(t * 1.1), nk: 1, ht: -15 * k, ho: [-8 * k, 14 * k], FL: [-66, 12], FR: [70, 14], kL: [-78, -60], kR: [84, -52], L: [-90, -26], R: [92, -24], eL: [-118, -110], eR: [118, -110], legsFront: 1, sole: 1 }),
  kneelF: (t) => ({ hip: [0, -120], tor: 4 + 1.5 * S(t * 1.5), FL: [-60, -6], FR: [60, -6], kL: [-70, -22], kR: [70, -22], L: [-60, -150], R: [60, -150], eL: [-120, -210], eR: [120, -210], legsFront: 1 }),
  // both arms over the head, pushing
  pushUp: (t, k = 0) => ({ hip: [0, -232 + 10 * S(t * 8) * k], tor: 2 * S(t * 9) * k, ht: -5, L: [-72, -648 - 8 * k * S(t * 8)], eL: [-138, -520], R: [72, -648 - 8 * k * S(t * 8)], eR: [138, -520], FL: [-60, -14], FR: [60, -14], kL: 1, kR: -1 }),
  // digging straight up in the shaft
  dig: (t, k = 1) => { const q = S(t * 7); return { hip: [0, -240], tor: 4 * q, ht: -6, R: [84 - 40 * Math.max(0, q), -640 + 70 * Math.max(0, -q)], eR: [140, -500], L: [-90 + 30 * Math.max(0, -q), -600 - 40 * Math.max(0, q)], eL: [-142, -480], FL: [-70, -40], FR: [64, -14], kL: 1, kR: -1 }; },
  // pulls the sled over the shoulder, side view to the right
  sledPull: (t, k = 1, sp = 0.62) => { const w = POSE.walk(t, 1, sp); return { ...w, hip: [0, w.hip[1] + 12], tor: 22, nk: 0.6, ht: 4, L: [34, -400], R: [58, -376], eL: [-30, -330], eR: [96, -300], oL: 'f', oR: 'f' }; },
  // sits on the snow / on the sled
  sitS: (t) => ({ hip: [0, -40], tor: 2 + 1.5 * S(t * 1.2), FL: [-74, 2], FR: [80, 4], kL: [-92, -92], kR: [96, -86], L: [-56, -150], R: [56, -150], eL: [-116, -150], eR: [116, -150], legsFront: 1, sole: 1, oL: 'f', oR: 'f' }),
};
