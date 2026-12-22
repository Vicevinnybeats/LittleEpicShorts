// cast colours for the Zelva drawer (zrick). Shared by story.js and the sheet. Invented faces, not likenesses.
const SK = { skin: '#f6c2a6', nose: '#ee9c86', blush: '#f08a78', freck: '#c07850' };
const L1 = { kid: true, outfit: 'sundress', top: '#ffd23e', print: '#fffbe8', skirt: '#ffd23e', collar: '#fffaf0', belt: '#f08a2e', short: true, pants: '#f6c2a6', socks: '#fffaf0', shoes: '#d8322e',
  ...SK, hairStyle: 'bunches', behind: 'bunches', hair: '#eab54e', brow: '#a8742a', ribbon: '#e2332e', cake: '#f8a8bc', seed: 1 };
const L2 = { kid: true, outfit: 'dungarees', top: '#fff6ea', stripe: '#e8564e', pants: '#3f78c8', short: true, shoes: '#3aa05a',
  skin: '#f2b698', nose: '#e08c78', blush: '#ec7e70', freck: '#b87050', hairStyle: 'bob', behind: 'bobback', hair: '#5a3222', brow: '#3e2016', band2: '#3a9ae0', cake: '#a8d0f8', seed: 4 };
export const CHX = {
  l1: L1, l2: L2,
  l1t: { ...L1, kid: false, teen: true, outfit: 'jumper', top: '#f2b632', knit: '#ffe08a', skirt: null, short: false, pants: '#4a6a9a', socks: null, shoes: '#f4efe4', hairStyle: 'loose', behind: 'long' },
  l2t: { ...L2, kid: false, teen: true, outfit: 'jacket', top: '#3f78c8', shirt: '#fff6ea', short: false, pants: '#3a3e50', shoes: '#8a4a30', hairStyle: 'fringe', behind: 'long' },
  farmer: { outfit: 'farm', top: '#c8584a', shirt: '#c8584a', vest: '#6a7a42', pants: '#7a6242', shoes: '#3a5a3a', skin: '#eda088', nose: '#dc7a68', blush: '#e06a58', freck: '#b06a50', hairStyle: 'tufts', hair: '#e2ded6', brow: '#cfcac0', moustache: '#e8e4dc', hat: 'flatcap', hatCol: '#8a7450', seed: 7 },
  mum1: { outfit: 'jumper', top: '#4aa88a', pants: '#5a5f7a', shoes: '#3a2a24', skin: '#f4bc9e', nose: '#e29480', blush: '#ec8272', freck: '#b87050', hairStyle: 'bun', hair: '#d8983e', brow: '#9a642a', lash: true, seed: 9 },
  mum2: { outfit: 'jumper', top: '#a8508a', pants: '#4a4a5a', shoes: '#3a2a24', skin: '#eeb092', nose: '#d88672', blush: '#e87a6c', freck: '#b06a4c', hairStyle: 'curls50', hair: '#5e3424', brow: '#3e2016', lash: true, seed: 12 },
  roofer: { outfit: 'tee', top: '#f08a3a', pants: '#5a6a8a', shoes: '#5a3a24', skin: '#e8a282', nose: '#d47c66', blush: '#e07060', freck: '#a86248', hairStyle: 'short', hair: '#4a2e1e', brow: '#3a2216', stubble: true, seed: 14 },
  walker: { outfit: 'jacket', top: '#d8463e', shirt: '#f4ead0', pants: '#6a6a52', shoes: '#5a3a24', skin: '#c98a66', nose: '#b46c50', blush: '#c86450', freck: '#8a5038', hairStyle: 'curly', hair: '#2a1a16', brow: '#241612', hat: 'beanie', hatCol: '#3a9a8a', lash: true, seed: 17 },
};
