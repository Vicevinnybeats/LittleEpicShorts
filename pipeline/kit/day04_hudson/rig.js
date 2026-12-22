// Body measures + arm poses of the cards, shared by the drawer (zel.js, inside toon.js) and the shot plan (story.js, runs in node):
// the torch beam starts exactly in the hand. Units = Zelva design units (DU metres at s = 1), y up is negative.
export const DU = 0.002588;
export const dims = (o, pose) => { const [BW, LLg, BH] = o.kid ? [54, 138, 146] : o.teen ? [64, 214, 188] : [74, 246, 212];
  const LS = pose === 'seat' ? Math.round(LLg * 0.68) : LLg, bodyBot = pose === 'sit' ? 0 : -LS, bodyTop = bodyBot - BH; return { BW, LLg: LS, BH, bodyBot, bodyTop, hcy: bodyTop - 84, k: BH / 212, kx: BW / 74 }; };
export const armPose = (o, pose, s, p, D = dims(o, pose)) => { const { BW, bodyTop: T, hcy: H, k, kx } = D, sh = [s * (BW - 6), T + 28 * k];
  const A = {
    hang: [[BW + 22 * kx, T + 110 * k], [BW + 20 * kx, T + 188 * k]],
    hip: [[BW + 50 * kx, T + 100 * k], [BW - 4, T + 150 * k]],
    wave: [[BW + 56, T + 10], [BW + 74, T - 78]],
    up: [[BW + 58, T - 30], [BW + 66, T - 132]],
    reach: [[BW + 50, T - 10], [BW + 78, T - 92]],
    point: [[BW + 60 * kx, T + 40 * k], [BW + 120 * kx, T + 26 * k]],
    pointUp: [[BW + 56, T + 6], [BW + 96, T - 66]],
    hold: [[BW + 26 * kx, T + 120 * k], [BW - 30 * kx, T + 110 * k]],
    holdUp: [[BW + 44, T + 108 * k], [BW + 46, T + 34 * k]],
    side: [[BW + 36, T + 96 * k], [BW + 66, T + 86 * k]],
    chin: [[BW + 20, T + 100 * k], [22, H + 100]],
    ear: [[BW + 50, T + 70 * k], [92, H + 26]],
    cheeks: [[BW + 34, T + 80 * k], [66, H + 72]],
    cross: [[BW + 10, T + 100 * k], [-28 * kx, T + 90 * k]],
    shrug: [[BW + 26, T + 104 * k], [BW + 78, T + 60 * k]],
    lift: [[BW + 30, T + 60 * k], [BW - 6, T + 44 * k]],
    yoke: [[BW + 34 * kx, T + 92 * k], [70, T + 58 * k]],
    cover: [[BW + 46 * kx, H + 128], [50 * kx, H + 66]],
    shiver: [[BW + 14, T + 108 * k], [-14 * kx, T + 62 * k]],
    torch: [[BW + 30 * kx, T + 92 * k], [BW + 44 * kx, T + 40 * k]],
    sill: [[BW + 24 * kx, T + 70 * k], [BW - 8, T + 30 * k]],
    hug: [[BW + 24, T + 96 * k], [BW * 0.45, T + 84 * k]],
  };
  const g = A[p] || A.hang; return [sh, [s * g[0][0], g[0][1]], [s * g[1][0], g[1][1]]]; };
export const armMix = (o, pose, s, p, D) => { if (p && typeof p === 'object') { const a = armPose(o, pose, s, p.a, D), b = armPose(o, pose, s, p.b, D); return a.map((v, i) => [v[0] + (b[i][0] - v[0]) * p.t, v[1] + (b[i][1] - v[1]) * p.t]); } return armPose(o, pose, s, p, D); };
