// Body measures + arm poses of the cards, shared by the drawer (zel.js, inside toon.js) and the shot plan (story.js, runs in node):
// the balloon's string must end exactly in the hand. Units = Zelva design units (DU metres at s = 1), y up is negative.
export const DU = 0.002588;
export const dims = (o, pose) => { const [BW, LLg, BH] = o.kid ? [54, 138, 146] : o.teen ? [64, 214, 188] : [74, 246, 212];
  const bodyBot = pose === 'sit' ? 0 : -LLg, bodyTop = bodyBot - BH; return { BW, LLg, BH, bodyBot, bodyTop, hcy: bodyTop - 84, k: BH / 212, kx: BW / 74 }; };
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
    wall: [[BW + 34, T + 74 * k], [BW + 98, T + 20 * k]],
    torch: [[BW + 34, T + 104 * k], [BW + 40, T + 50 * k]],
    thumbUp: [[BW + 44, T + 104 * k], [BW + 22, T + 30 * k]],
    float: [[BW + 58, T + 50 * k], [BW + 104, T + 92 * k]],
    up2: [[BW + 34, T - 30], [BW + 20, T - 140]],
    wheel: [[BW + 14, T + 118], [74, T + 104]],
    shade: [[BW + 52, T + 34], [66, H - 44]],
    brow: [[BW + 40, T + 62], [58, H - 26]],
    pat: [[BW + 58, T - 26], [60, H - 104]],
    offer: [[BW + 34, T + 92], [70, T + 58]],
    door: [[BW + 30, T + 86 * k], [BW + 66, T + 128 * k]],
    hug: [[BW + 24, T + 96 * k], [BW * 0.45, T + 84 * k]],
  };
  const g = A[p] || A.hang; return [sh, [s * g[0][0], g[0][1]], [s * g[1][0], g[1][1]]]; };
export const armMix = (o, pose, s, p, D = dims(o, pose)) => { if (p && p.h) return [[s * (D.BW - 6), D.bodyTop + 28 * D.k], [s * p.k[0], D.bodyTop + p.k[1]], [s * p.h[0], D.bodyTop + p.h[1]]]; if (p && typeof p === 'object') { const a = armPose(o, pose, s, p.a, D), b = armPose(o, pose, s, p.b, D); return a.map((v, i) => [v[0] + (b[i][0] - v[0]) * p.t, v[1] + (b[i][1] - v[1]) * p.t]); } return armPose(o, pose, s, p, D); };
