// Number 2 "The sea": the lie of the land, shared by the world (main.js) and the shot plan (story.js, runs in node).
// One line inland: sea bed (z < 0), beach (0..14), road (14..30), stairs (30..39), hill path (39..53), hilltop (53..). +y up, sea towards -z.
export const PR = [[-420, -9], [-90, -3.2], [-40, -1.5], [0, 0], [12, 0.9], [15, 1.1], [30, 4.1], [39, 9.5], [53, 18], [70, 18.4], [95, 15], [150, 9]];
export const prof = (z) => { if (z <= PR[0][0]) return PR[0][1]; for (let i = 0; i < PR.length - 1; i++) if (z <= PR[i + 1][0]) { const [a, y0] = PR[i], [b, y1] = PR[i + 1]; return y0 + (y1 - y0) * (z - a) / (b - a); } return PR[PR.length - 1][1]; };
export const slope = (z) => Math.atan((prof(z + 0.3) - prof(z - 0.3)) / 0.6);
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// the hill gets lower to the left and right
export const groundY = (x, z) => { const y = prof(z); return z < 15 ? y : 1.1 + (y - 1.1) * (1 - 0.6 * sm(13, 60, Math.abs(x))); };
// where the water ends for a sea level
export const front = (lvl) => { for (let i = PR.length - 2; i >= 0; i--) if (PR[i][1] <= lvl && PR[i + 1][1] >= lvl && i < 8) { const [a, y0] = PR[i], [b, y1] = PR[i + 1]; return a + (b - a) * (lvl - y0) / (y1 - y0); } return 0; };
export const BOAT = { x: -2.3, z: -13.5, ry: 0.5, rz: 0.2, stand: [0.55, 1.12] };   // stranded boat; stand = along the hull, height of the fore deck
export const STEP = { z0: 30, n: 27, d: 1 / 3, r: 0.2 };
