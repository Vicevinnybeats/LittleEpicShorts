// cast colours for the Zelva drawer (zrick). Shared by story.js and the sheet. Invented faces, not likenesses.
const R = { outfit: 'ranger', top: '#c0935a', tie: '#3c4a2c', pants: '#5a7340', shoes: '#7a4824', boots: true, skin: '#eeb08c', nose: '#de8668', blush: '#e07a60', freck: '#b06c4c', eyeS: 1.26, wide: true, hat: 'ranger', hatCol: '#a87840', bandCol: '#4a2c1a', hairStyle: 'roy', jaw: 'rgba(150,110,90,0.2)', seed: 7 };
const W = { eyeS: 1.15, wide: true };
export const CHX = {
  roy42: { ...R, hair: '#6a4022', brow: '#4e2e18' },                                                      // about 30
  roy55: { ...R, hair: '#7a5c46', brow: '#5e4634' },                                                     // the quiet years
  roy69: { ...R, hair: '#8a7a6c', brow: '#6e5e52', wrinkles: true },                                      // 57
  roy72: { ...R, hair: '#a49c96', brow: '#8a807a', wrinkles: true, stubble: true, stubbleC: 'rgba(120,118,122,0.6)' },   // 60
  roy77: { ...R, hair: '#d4d0cc', brow: '#aaa4a0', wrinkles: true, stubble: true, stubbleC: 'rgba(140,138,142,0.8)', jaw: 'rgba(160,156,160,0.4)' },   // 65
  w1: { ...W, outfit: 'jacket', top: '#e2553a', shirt: '#fff0d0', pants: '#4a5a7a', shoes: '#6a4a34', skin: '#c98a62', nose: '#b56c4c', blush: '#cc6a4e', freck: '#8a5038', hairStyle: 'short', hair: '#2a1c18', brow: '#241612', hat: 'beanie', hatCol: '#ffc928', seed: 14 },
  w2: { ...W, outfit: 'jumper', top: '#3a8ad0', knit: '#a8dcf4', pants: '#7a5a8a', shoes: '#6a4a3a', skin: '#f4bc9e', nose: '#e29480', blush: '#ec8272', freck: '#b87050', hairStyle: 'loose', behind: 'long', hair: '#a85a30', brow: '#7a3c20', lash: true, seed: 9 },
  w3: { kid: true, eyeS: 1.1, outfit: 'tee', top: '#7ac04a', stripe: '#fff', short: true, pants: '#4a5a8a', shoes: '#ffc928', skin: '#f0b494', nose: '#e2917a', blush: '#ec7e6a', freck: '#b87050', hairStyle: 'curly', hair: '#b06a34', brow: '#7a4422', seed: 8 },
  w4: { ...W, outfit: 'jacket', top: '#4a9a8a', shirt: '#ffe0a8', pants: '#8a6a4a', shoes: '#4a3a34', skin: '#8a5a3c', nose: '#74452c', blush: '#a0523c', freck: '#5a3420', hairStyle: 'bun', hair: '#e4e0dc', brow: '#b0aaa4', lash: true, seed: 21 },
};
