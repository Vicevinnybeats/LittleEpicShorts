// cast colours: our own design, invented people. Plain clothes, no logos, no flags.
const mk = (o) => ({ boot: '#3a2c28', gear: false, ...o, glove: o.glove ?? o.skin });
export const CHX = {
  you: mk({ s: 1.0, young: 1, top: '#d8402e', yoke: '#a82a20', pants: '#34486a', boot: '#5a3a26', skin: '#f2b896', hairStyle: 'tuft', hair: '#5a3420', brow: '#46281a', hat: 'beanie', hatCol: '#2f7f86', glove: '#f0b84a', seed: 3 }),
  otto: mk({ s: 0.97, kind: 'overall', top: '#c8d2da', bib: '#2f66b0', pants: '#2f66b0', boot: '#3a2c28', skin: '#eeb090', hairStyle: 'thin', hair: '#f0f0ec', brow: '#e4e4e0', beard: '#f6f6f2', beardS: 1.05, moustache: '#ffffff', hat: 'peak', hatCol: '#3f78c4', seed: 5 }),
  girl: mk({ s: 0.62, hs: 1.3, kid: 1, fem: 1, kind: 'wool', top: '#4fa86a', trim: '#f6e8c8', pants: '#8a4a6a', boot: '#a83a2a', skin: '#f8c8ac', hairStyle: 'plait', hair: '#e8b44a', brow: '#b88a34', plaitL: 1, seed: 6 }),
  v1: mk({ s: 0.96, fem: 1, kind: 'wool', top: '#e0a030', trim: '#a8581c', pants: '#4a5a72', skin: '#c88a62', hairStyle: 'bun', hair: '#2c1c1a', brow: '#2c1c1a', seed: 11 }),
  v2: mk({ s: 1.04, kind: 'shirt', top: '#f0ece0', collar: '#ffffff', pants: '#5a4a3c', skin: '#eab090', hairStyle: 'thin', hair: '#8a5a34', brow: '#6a4020', moustache: '#8a5a34', seed: 12 }),
  v3: mk({ s: 1.0, kind: 'work', top: '#4f8a5a', collar: '#3a6a44', pants: '#4a4438', skin: '#8a5a3c', hairStyle: 'short', hair: '#1c1412', brow: '#1c1412', seed: 13 }),
  v4: mk({ s: 0.95, fem: 1, kind: 'wool', top: '#b85a8a', trim: '#f6dce8', pants: '#4a4a62', skin: '#f4c0a4', hairStyle: 'bob', hair: '#a8482a', brow: '#8a3a20', seed: 14 }),
  v5: mk({ s: 0.97, kind: 'wool', top: '#5a7ab0', trim: '#e8eef4', pants: '#4a4238', skin: '#ecb498', hairStyle: 'curls', hair: '#d8d4cc', brow: '#b8b4ac', glasses: true, seed: 15 }),
  kid1: mk({ s: 0.66, hs: 1.24, kid: 1, kind: 'stripe', top: '#f0f0ea', trim: '#d8603a', pants: '#4a5a8a', skin: '#b87a56', hairStyle: 'curls', hair: '#241612', brow: '#241612', seed: 16 }),
};
CHX.youB = { ...CHX.you, belt: 1 };                                  // with the climbing belt
CHX.ottoC = { ...CHX.otto, kind: 'work', top: '#6a7480', collar: '#525c68' };   // coat over the overalls (his cabin, the walk)
