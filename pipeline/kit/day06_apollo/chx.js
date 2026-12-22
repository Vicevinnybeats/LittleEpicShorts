// cast colours for the Zelva drawer (zrick). Shared by story.js and the sheet. Invented faces, not likenesses.
const SUIT = { outfit: 'suitw', top: '#f2f5f8', pants: '#e6ebf1', shoes: '#8b97a8', wide: true, eyeS: 1.22 };
export const CHX = {
  cmd: { ...SUIT, acc: '#ff6a1f', armBand: '#ff6a1f', skin: '#eeb08c', nose: '#de8a68', blush: '#e47460', freck: '#b06a48', hairStyle: 'captain', hair: '#7a4626', brow: '#52301c', jaw: 'rgba(150,110,90,0.28)', headS: [1, 1], seed: 5 },
  fred: { ...SUIT, acc: '#18b09a', armBand: '#18b09a', skin: '#f8c6ac', nose: '#ee9a86', blush: '#f07c6c', freck: '#c0683c', hairStyle: 'curly', hair: '#d8662a', brow: '#a04a1c', headS: [1.12, 0.92], eyeS: 1.18, seed: 9 },
  jack: { ...SUIT, acc: '#ffc21a', armBand: '#ffc21a', skin: '#b97a52', nose: '#9c5c3c', blush: '#b85c42', freck: '#7a4630', hairStyle: 'flat', hair: '#221a20', brow: '#1a1418', headS: [0.9, 1.08], seed: 14 },
  chief: { outfit: 'pshirt', top: '#fdf6e4', tie: '#c8452a', short: true, pants: '#6a5a48', shoes: '#4a3426', skin: '#eeb494', nose: '#d98a6c', blush: '#e07a62', freck: '#b87858', eyeS: 1.12, wide: true, wrinkles: true, hairStyle: 'sides', hair: '#d8d4cc', brow: '#a8a49c', glasses: '#3a3a44', seed: 3 },
  eng2: { outfit: 'pshirt', top: '#f2c04a', tie: '#7a3a22', short: true, pants: '#5a4632', shoes: '#3a2a20', skin: '#8a5638', nose: '#74432a', blush: '#94482e', freck: '#5a3422', eyeS: 1.12, wide: true, hairStyle: 'afro', hair: '#231818', brow: '#1a1212', glasses: '#c89a4a', seed: 8 },
  eng3: { outfit: 'pshirt', top: '#9ccfc4', stripeC: '#6fae9f', tie: '#d8782a', short: true, pants: '#7a5a3a', shoes: '#4a3426', skin: '#f6c4a6', nose: '#e69a80', blush: '#ee8670', freck: '#c07850', eyeS: 1.12, wide: true, hairStyle: 'sidep', hair: '#a8622c', brow: '#70401c', moustache: '#a8622c', glasses: '#5a3a28', headS: [1.05, 0.98], seed: 12 },
};
CHX.eng4 = { ...CHX.eng3, top: '#e8e0f0', stripeC: '#b8a8d0', tie: '#5a4a8a', hair: '#3a2a22', brow: '#2a1c16', moustache: null, glasses: null, seed: 21 };
CHX.eng5 = { ...CHX.eng2, top: '#f0e8d8', tie: '#2f7a6a', skin: '#c98e64', nose: '#b0704c', hairStyle: 'combed', hair: '#2a2024', glasses: '#3a3a44', seed: 27 };
