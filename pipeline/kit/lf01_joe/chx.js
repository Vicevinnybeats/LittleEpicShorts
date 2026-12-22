// cast colours (stylised, not likenesses; plain clothes, no logos, no flags)
const JOE = { top: '#e8452c', yoke: '#a82a1e', pants: '#3a3f55', gaiter: '#d98a2a', pack: '#7a4a9a', hat: 'helmet', hatCol: '#ff9a26', skin: '#f0b08e', hairStyle: 'curls', hair: '#8a3f1c', brow: '#6a2e14', stubble: true, glove: '#4a2a22', seed: 1 };
const SIMON = { top: '#21a3b8', yoke: '#12667e', pants: '#23314f', gaiter: '#2f5fae', pack: '#2f7a4a', hat: 'helmet', hatCol: '#f4f6f4', skin: '#f6c4a4', hairStyle: 'blond', hair: '#f0c95e', brow: '#b88a30', glove: '#20283a', seed: 4 };
const RICH = { kind: 'wool', top: '#7c9a3e', trim: '#efe3b4', pants: '#6a5238', boot: '#4a3020', hat: 'beanie', hatCol: '#8e3a5a', skin: '#dba07c', hairStyle: 'dark', hair: '#2a1a12', brow: '#2a1a12', beard: '#3a241a', glasses: true, glove: '#dba07c', seed: 7 };
const plain = (o) => ({ boot: '#2a2420', ...o, glove: o.skin });
export const CHX = {
  joe: JOE, simon: SIMON, rich: RICH,
  joeBare: { ...JOE, hat: null, pack: null }, simonBare: { ...SIMON, hat: null, pack: null, glove: '#20283a' },
  joeWorn: { ...JOE, hat: null, pack: null, top: '#c8452f', dirt: 1, worn: 0.9 },
  joeHome: plain({ kind: 'wool', top: '#c8503a', trim: '#f2dcb0', pants: '#4a5270', skin: JOE.skin, hairStyle: 'curls', hair: JOE.hair, brow: JOE.brow, stubble: true, seed: 1 }),
  joeBed: plain({ kind: 'shirt', top: '#a9d3e6', collar: '#cfe8f4', pants: '#a9d3e6', skin: JOE.skin, hairStyle: 'curls', hair: JOE.hair, brow: JOE.brow, stubble: true, seed: 1 }),
  simonHome: plain({ kind: 'shirt', top: '#2f8fa6', collar: '#58b4c8', pants: '#2c3650', skin: SIMON.skin, hairStyle: 'blond', hair: SIMON.hair, brow: SIMON.brow, seed: 4 }),
  doc: plain({ kind: 'shirt', lab: true, top: '#8dbbe4', tie: '#7a2a3a', sleeve: '#f4f6f8', pants: '#4a4f5a', skin: '#c98e6a', hairStyle: 'combed', hair: '#8a8a90', brow: '#6a6560', glasses: true, seed: 3 }),
  c1: plain({ kind: 'shirt', top: '#8a5a3a', tie: '#2e4a3a', pants: '#3a3530', skin: '#ecb49c', hairStyle: 'combed', hair: '#4a3022', moustache: '#4a3022', seed: 5 }),
  c2: plain({ kind: 'wool', top: '#6a4a8a', trim: '#d9c0e8', pants: '#2e2a3a', skin: '#d99a80', hairStyle: 'curls50', hair: '#2a1a16', seed: 6 }),
  c3: plain({ kind: 'shirt', top: '#b8923a', pants: '#4a3a2a', skin: '#e8a890', hairStyle: 'short', hair: '#8a8680', brow: '#7a7670', glasses: true, seed: 8 }),
  c4: plain({ kind: 'wool', top: '#8a2f3a', trim: '#e8c8a0', pants: '#2a2e3a', skin: '#a86a4a', hairStyle: 'short', hair: '#1a1210', beard: '#241812', seed: 9 }),
  c5: plain({ kind: 'shirt', top: '#5a6a72', tie: '#a83a2a', pants: '#2e3238', skin: '#f0b49a', hairStyle: 'bun', hair: '#b8582e', brow: '#8a3a1e', seed: 10 }),
};
