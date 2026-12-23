// cast colours: our own design (only "slim, bearded" for Peter is in the sources). Plain clothes, no logos, no flags, no badges.
const mk = (o) => ({ boot: '#3a2c28', gear: false, ...o, glove: o.glove ?? o.skin });
export const CHX = {
  peter: mk({ s: 1.0, kind: 'work', top: '#2f6a45', collar: '#24543a', pants: '#4a4438', skin: '#eeb596', hairStyle: 'part', hair: '#3a261c', brow: '#2e1d16', beard: '#4a3022', beardS: 0.62, bag: 1, seed: 1 }),
  doris: mk({ s: 0.95, fem: 1, kind: 'coat', skirtL: 128, top: '#a8283e', collar: '#8a1e32', pants: '#c89a80', boot: '#4a2a24', skin: '#f4c0a4', hairStyle: 'bob', hair: '#2c1c1a', brow: '#2c1c1a', hat: 'scarf', hatCol: '#f0dcb0', hatDot: '#c8505a', seed: 2 }),
  frank: mk({ s: 0.9, kid: 0, young: 1, kind: 'wool', top: '#dca030', trim: '#a86a1c', pants: '#3c5a8a', skin: '#f2bc9a', hairStyle: 'fringe', hair: '#7a4a28', brow: '#5a3218', seed: 3 }),
  andi: mk({ s: 0.72, hs: 1.16, kid: 1, kind: 'stripe', top: '#f0f0ea', trim: '#3a7ac0', pants: '#5a4a3c', skin: '#f6c4a6', hairStyle: 'tuft', hair: '#6a4024', brow: '#6a4024', hat: 'bobble', hatCol: '#d84a3a', seed: 4 }),
  gunter: mk({ s: 1.02, kind: 'work', top: '#3f78b8', collar: '#2f5c92', pants: '#4a4f5c', skin: '#f2b898', hairStyle: 'curls', hair: '#d8a24e', brow: '#a8742c', tape: 1, seed: 5 }),
  petra: mk({ s: 0.94, fem: 1, kind: 'coat', skirtL: 124, top: '#ec7a2c', collar: '#c85e1c', pants: '#d8a88c', boot: '#5a3428', skin: '#f8c8ac', hairStyle: 'plait', hair: '#f0cc62', brow: '#b88a34', plaitL: 1, seed: 6 }),
  boy5: mk({ s: 0.57, hs: 1.3, kid: 1, kind: 'rain', skirtL: 78, top: '#f6d21e', collar: '#d8b010', button: '#fff6d0', pants: '#3f6a9a', boot: '#d8483a', skin: '#f8c8ac', hairStyle: 'tuft', hair: '#e0b050', brow: '#b88a34', hat: 'hood', hatCol: '#f6d21e', seed: 7 }),
  boy2: mk({ s: 0.42, hs: 1.45, kid: 1, kind: 'suit', top: '#f4f4f0', pants: '#f4f4f0', boot: '#8ab0d8', skin: '#fad0b4', hairStyle: null, hair: '#e8c06a', brow: '#c89a44', hat: 'hood', hatCol: '#f4f4f0', ears: 1, seed: 8 }),
  // the others
  hunter: mk({ s: 1.02, kind: 'coat', skirtL: 70, top: '#5a6a3a', collar: '#3e4a28', pants: '#5a4632', skin: '#dca080', hairStyle: 'tuft', hair: '#8a8078', brow: '#7a7068', moustache: '#8a8078', hat: 'felt', hatCol: '#4e5c34', feather: 1, seed: 9 }),
  cop1: mk({ s: 1.04, kind: 'work', top: '#3f7a4e', collar: '#2f5f3c', pants: '#b8a884', skin: '#f0b494', hairStyle: 'tuft', hair: '#4a3022', brow: '#4a3022', moustache: '#4a3022', hat: 'peak', hatCol: '#3f7a4e', seed: 10 }),
  cop2: mk({ s: 0.98, kind: 'work', top: '#3f7a4e', collar: '#2f5f3c', pants: '#b8a884', skin: '#f6c4a4', hairStyle: 'tuft', hair: '#c8923c', brow: '#a8742c', hat: 'peak', hatCol: '#3f7a4e', seed: 11 }),
  copE: mk({ s: 1.02, kind: 'work', top: '#8a929a', collar: '#6a727a', pants: '#5a626a', skin: '#e8b090', hairStyle: 'tuft', hair: '#4a3022', brow: '#4a3022', hat: 'peak', hatCol: '#8a929a', seed: 12 }),
  clerk: mk({ s: 0.96, fem: 1, kind: 'shirt', top: '#5a9a9a', collar: '#e8f0ec', pants: '#4a4a52', skin: '#f0b89c', hairStyle: 'bun', hair: '#8a4a2a', brow: '#6a3418', glasses: true, seed: 13 }),
  clerk2: mk({ s: 1.0, kind: 'shirt', lab: 0, top: '#c8b48a', tie: '#7a3a2e', pants: '#4a4a42', skin: '#e4ac8c', hairStyle: 'thin', hair: '#8a8278', brow: '#7a7268', glasses: true, seed: 14 }),
  clerk3: mk({ s: 0.96, fem: 1, kind: 'shirt', top: '#c87a9a', collar: '#f4e4ea', pants: '#4a4a52', skin: '#f4c0a4', hairStyle: 'curls50', hair: '#3a241c', brow: '#3a241c', seed: 15 }),
  grey1: mk({ s: 1.06, kind: 'coat', skirtL: 150, top: '#7a828c', collar: '#626a74', button: '#3a4048', pants: '#3a4048', boot: '#1e2026', skin: '#d8b8a4', hairStyle: 'tuft', hair: '#3a3a40', brow: '#2a2a30', hat: 'felt', hatCol: '#5a626c', band: '#2a2e36', seed: 16 }),
  grey2: mk({ s: 1.0, kind: 'coat', skirtL: 150, top: '#6a6e78', collar: '#54585f', button: '#2e3238', pants: '#34383f', boot: '#1e2026', skin: '#dcb49c', hairStyle: 'tuft', hair: '#6a5a4a', brow: '#4a3a30', hat: 'felt', hatCol: '#4a4e58', band: '#22262e', seed: 17 }),
  dbro: mk({ s: 0.98, kind: 'shirt', top: '#8a94a8', collar: '#a4aec0', pants: '#5a6478', skin: '#f0b89a', hairStyle: 'fringe', hair: '#2c1c1a', brow: '#2c1c1a', stubble: true, seed: 18 }),
  pbro: mk({ s: 1.0, kind: 'shirt', top: '#7a8a4a', collar: '#94a460', pants: '#4a4438', skin: '#eeb596', hairStyle: 'part', hair: '#3a261c', brow: '#2e1d16', moustache: '#3a261c', seed: 19 }),
  psis: mk({ s: 0.94, fem: 1, kind: 'wool', top: '#6a8ab8', trim: '#e8e0c8', pants: '#4a4a5a', skin: '#f2bc9e', hairStyle: 'bun', hair: '#3a261c', brow: '#2e1d16', seed: 20 }),
  phus: mk({ s: 1.02, kind: 'shirt', top: '#b87a4a', collar: '#d09a6a', pants: '#4a4238', skin: '#e8ac8c', hairStyle: 'short', hair: '#8a5a34', brow: '#6a4020', glasses: true, seed: 21 }),
  gOld: mk({ s: 1.02, kind: 'wool', top: '#4a78a8', trim: '#d8e4ee', pants: '#5a5a62', skin: '#ecb498', hairStyle: 'thin', hair: '#d8d4cc', brow: '#b8b4ac', glasses: true, stubble: false, seed: 5 }),
  asker: mk({ s: 0.94, fem: 1, kind: 'shirt', top: '#8a5a9a', collar: '#e8dcee', pants: '#3a3a46', skin: '#b87a56', hairStyle: 'curls50', hair: '#241612', brow: '#241612', seed: 22 }),
  pilot: mk({ s: 1.0, kind: 'wool', top: '#e8543a', trim: '#f6e8c8', pants: '#3f5f9a', skin: '#e8a882', hairStyle: 'short', hair: '#8a5a2a', brow: '#6a4020', seed: 23 }),
};
// clothes for home: same person, no coat and scarf
CHX.dorisH = { ...CHX.doris, kind: 'wool', top: '#a8283e', trim: '#f0c8a8', skirtL: 0, pants: '#5a4a5a', hat: null };
CHX.petraH = { ...CHX.petra, kind: 'wool', top: '#ec7a2c', trim: '#ffe0b0', skirtL: 0, pants: '#5a5a72' };
CHX.gunterC = { ...CHX.gunter, tape: 0 };
export const BABY = CHX.boy2;
