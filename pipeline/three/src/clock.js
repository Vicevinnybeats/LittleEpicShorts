// Street clock outside a watch shop: reads 8:15, second hand sweeps. Radius 0.34 m.
import { PAL, rng, fillInk, line, blob, ellipsePts } from './draw.js';

export function drawClock(sec, H = 8, M = 15) {
  return (g) => {
    const r = rng(43);
    fillInk(g, ellipsePts(0, 0, 0.345, 0.345, 40), '#7a5a3a', 0.02, { r });
    fillInk(g, ellipsePts(0, 0, 0.3, 0.3, 40), PAL.cream, 0.012, { r });
    blob(g, -0.1, 0.12, 0.22, 0.18, '#ffffff', 0.45);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, big = i % 5 === 0;
      const r0 = big ? 0.235 : 0.265;
      line(g, [[Math.sin(a) * r0, Math.cos(a) * r0], [Math.sin(a) * 0.285, Math.cos(a) * 0.285]], big ? 0.016 : 0.006, PAL.ink, r);
    }
    const hand = (ang, len, w, c) => fillInk(g, [[Math.sin(ang + 1.57) * w, Math.cos(ang + 1.57) * w], [Math.sin(ang) * len, Math.cos(ang) * len], [Math.sin(ang - 1.57) * w, Math.cos(ang - 1.57) * w], [-Math.sin(ang) * 0.04, -Math.cos(ang) * 0.04]], c, 0.006, { r });
    hand(((H + M / 60 + sec / 3600) / 12) * Math.PI * 2, 0.15, 0.016, PAL.ink);
    hand(((M + sec / 60) / 60) * Math.PI * 2, 0.24, 0.011, PAL.ink);
    line(g, [[-Math.sin((sec / 60) * Math.PI * 2) * 0.06, -Math.cos((sec / 60) * Math.PI * 2) * 0.06], [Math.sin((sec / 60) * Math.PI * 2) * 0.27, Math.cos((sec / 60) * Math.PI * 2) * 0.27]], 0.006, PAL.tangerine, r);
    g.fillStyle = PAL.tangerine; g.beginPath(); g.arc(0, 0, 0.018, 0, 7); g.fill();
  };
}
