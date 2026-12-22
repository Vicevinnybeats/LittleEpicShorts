// cast colours for the Zelva drawer (zrick). Shared by story.js and the sheet. Stylised caricatures, not likenesses.
const SK = { skin: '#f0b49a', nose: '#d98670', blush: '#e8806c', freck: '#a0583e' };
const ANN = { outfit: 'housedress', top: '#6f9ec0', print: '#f2e6c8', skirt: '#6f9ec0', collar: '#f6f1e6', belt: '#3e5f7e', pants: '#e2ab92', shoes: '#5a2e24',
  ...SK, hairStyle: 'curls50', hair: '#4a2a1c', brow: '#3a2014', seed: 1 };
export const CHX = {
  ann: ANN,
  annCoat: { ...ANN, outfit: 'ladycoat', top: '#8a3e48', skirt: '#6f9ec0', hat: 'ladyhat', hatCol: '#3e2430', feather: '#d9a43a' },
  land: { outfit: 'housedress', top: '#5a3a52', print: '#c9a0b8', skirt: '#5a3a52', collar: '#e8e0d0', belt: '#2e1e2a', pants: '#d8a890', shoes: '#1e1418',
    skin: '#e8a890', hairStyle: 'bun', hair: '#b8b2aa', brow: '#8a8680', glasses: true, hat: 'ladyhat', hatCol: '#2e1e2a', feather: '#8a3a4a', seed: 9 },
  doc: { outfit: 'lab', top: '#f4f6f8', shirt: '#8dbbe4', pants: '#4a4f5a', shoes: '#1e1714', skin: '#ecb49c', hairStyle: 'combed', hair: '#9a9590', brow: '#6a6560', moustache: '#8a8580', glasses: true, seed: 2 },
  sci: { outfit: 'lab', top: '#f4f6f8', shirt: '#d9c08a', pants: '#3a3f4a', shoes: '#1e1714', skin: '#d99a80', hairStyle: 'short', hair: '#2a1e18', brow: '#2a1e18', glasses: true, seed: 3 },
  cop1: { outfit: 'police', top: '#2c3a5a', pants: '#232c44', hat: 'policecap', shoes: '#141012', skin: '#e8a890', moustache: '#4a3022', seed: 4 },
  cop2: { outfit: 'police', top: '#2e3c5e', pants: '#232c44', hat: 'policecap', shoes: '#141012', skin: '#c98a6a', stubble: true, seed: 5 },
  rep1: { outfit: 'trench', top: '#b89a6a', shirt: '#f4f1ea', tie: '#7c2630', pants: '#4a4440', hat: 'fedora', hatCol: '#4a4440', band: '#1e1a1a', shoes: '#1e1714', skin: '#ecb49c', seed: 6 },
  rep2: { outfit: 'suit', top: '#5a5f6a', shirt: '#f4f1ea', tie: '#2e4a7a', pants: '#4a4f5a', hat: 'fedora', hatCol: '#7a6a52', band: '#3a2a1a', shoes: '#1e1714', skin: '#d99a80', seed: 7 },
  rep3: { outfit: 'suit', top: '#6a4a3a', shirt: '#f4f1ea', tie: '#c9a43a', pants: '#4a3a30', hat: 'fedora', hatCol: '#2e2a2e', band: '#8a2a2a', shoes: '#1e1714', skin: '#f0b49a', hairStyle: 'short', seed: 8 },
  off: { outfit: 'service', top: '#5d6f86', pants: '#4e5e74', hat: 'garrison', hatCol: '#5d6f86', shoes: '#141012', skin: '#ecb49c', hairStyle: 'short', hair: '#6a4a2a', brow: '#5a3a1a', seed: 10 },
  judge: { outfit: 'robe', pants: '#1c1a20', shoes: '#141012', skin: '#e8a890', hairStyle: 'short', hair: '#e0ddd8', brow: '#c8c4be', glasses: true, seed: 11 },
  farmer: { outfit: 'overalls', top: '#c8783a', pants: '#4f6f9a', hat: 'straw', shoes: '#3a2418', skin: '#c98a6a', stubble: true, brow: '#4a3022', seed: 12 },
  buyer: { outfit: 'suit', top: '#3e4a3e', shirt: '#f4f1ea', tie: '#8a2a2a', pants: '#333a33', hat: 'fedora', hatCol: '#2a2e2a', band: '#c9a43a', shoes: '#1e1714', skin: '#e8a890', moustache: '#2a1e18', seed: 13 },
  town1: { outfit: 'suit', top: '#6a6f62', shirt: '#e8e2d0', pants: '#4a4f44', hat: 'flatcap', hatCol: '#5a4a38', shoes: '#1e1714', skin: '#d99a80', seed: 14 },
  town2: { outfit: 'housedress', top: '#d9a43a', print: '#f6eed8', skirt: '#d9a43a', pants: '#e0aa90', shoes: '#4a2a1e', skin: '#f0b49a', hairStyle: 'curls50', hair: '#b8582e', brow: '#8a3a1e', seed: 15 },
  town3: { outfit: 'tee', top: '#c0392b', pants: '#4a5a7a', hat: 'cap', hatCol: '#3a6a9a', shoes: '#2a1d18', skin: '#f0b49a', seed: 16 },
  town4: { outfit: 'housedress', top: '#7a9a5a', print: '#e8f0d0', skirt: '#7a9a5a', apron: '#f4f1ea', pants: '#d8a48a', shoes: '#3a2418', skin: '#c98a6a', hairStyle: 'bun', hair: '#2a1e18', brow: '#2a1e18', seed: 17 },
  town5: { outfit: 'trench', top: '#8a7a62', shirt: '#e8e2d0', tie: '#3a4a2a', pants: '#3e3a34', hat: 'fedora', hatCol: '#6a5a42', shoes: '#1e1714', skin: '#e8a890', beard: '#8a7a6a', seed: 18 },
};
