// cast colours for the Zelva drawer (zrick). Shared by story.js and the sheet. Invented faces, not likenesses.
const MK = { skin: '#e9ab8b', nose: '#db8468', blush: '#dc6c56', freck: '#a86248', stubbleC: 'rgba(120,118,122,0.85)', stubble: true, jaw: 'rgba(150,146,150,0.42)', wrinkles: true, eyeS: 1.24, wide: true, seed: 5 };
const M = { ...MK, outfit: 'wetsuit', top: '#2c313d', pants: '#2c313d', acc: '#ff7a1a', shoes: '#ff7a1a', hairStyle: 'salt', hair: '#b4b2b4', brow: '#8c8a8e', behind: 'tank', fins: true, gloves: '#3a4050' };
const S1 = { kid: true, eyeS: 1.1, skin: '#f0b494', nose: '#e2917a', blush: '#ec7e6a', freck: '#b87050' };
export const CHX = {
  mike: M,
  mikeb: { ...M, behind: null, fins: false, shoes: '#3a4050' },                                                       // on deck, no tank / fins
  mikeh: { ...MK, outfit: 'gown', top: '#a8dce4', pants: '#a8dce4', short: true, shoes: '#fff', hairStyle: 'salt', hair: '#b4b2b4', brow: '#8c8a8e' },
  mikes: { ...MK, outfit: 'jumper', top: '#e8793a', knit: '#ffb070', pants: '#4a5a7a', shoes: '#6a4a34', hairStyle: 'salt', hair: '#b4b2b4', brow: '#8c8a8e' },
  mikey: { ...MK, stubbleC: 'rgba(60,40,30,0.7)', jaw: 'rgba(90,60,50,0.25)', wrinkles: false, outfit: 'safari', top: '#f0c878', pants: '#6a7a4a', short: true, shoes: '#6a4a34', hairStyle: 'salt', hair: '#6a4630', brow: '#4a3020' },   // twenty years younger
  crew: { outfit: 'oilskin', top: '#2fa8a0', bib: '#ffc928', pants: '#ffc928', shoes: '#3a4a3a', skin: '#c98a62', nose: '#b56c4c', blush: '#cc6a4e', freck: '#8a5038', eyeS: 1.15, wide: true, hairStyle: 'short', hair: '#2a1c18', brow: '#241612', hat: 'beanie', hatCol: '#e2453a', seed: 14 },
  wife: { outfit: 'jumper', top: '#d85a8a', knit: '#f4a0c0', pants: '#5a6a9a', shoes: '#6a4a3a', skin: '#f4bc9e', nose: '#e29480', blush: '#ec8272', freck: '#b87050', eyeS: 1.15, hairStyle: 'loose', behind: 'long', hair: '#a85a30', brow: '#7a3c20', lash: true, seed: 9 },
  son1: { ...S1, outfit: 'tee', top: '#4ab0e0', stripe: '#fff', short: true, pants: '#5a6a4a', shoes: '#e2453a', hairStyle: 'short', hair: '#8a5030', brow: '#5e3420', seed: 3 },
  son2: { ...S1, outfit: 'tee', top: '#7ac04a', stripe: '#fff', short: true, pants: '#4a5a8a', shoes: '#ffc928', hairStyle: 'curly', hair: '#b06a34', brow: '#7a4422', seed: 8 },
};
