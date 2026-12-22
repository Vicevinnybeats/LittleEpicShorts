// cast colours for the Zelva drawer (zrick). Shared by story.js and the sheet. Caricatures, not likenesses.
const LT = { skin: '#f3bd9f', nose: '#e8957f', blush: '#ec8272', freck: '#c07850' };
export const CHX = {
  sully: { outfit: 'pshirt', top: '#fbfaf4', tie: '#1c2440', short: false, pants: '#23283a', shoes: '#1c1a1e', ...LT, freck: '#c89070', hairStyle: 'captain', hair: '#d4d8dc', brow: '#b4b8bc', moustache: '#dfe2e4', bigMo: true, seed: 3 },
  fo: { outfit: 'vneck', top: '#27345e', shirt: '#fbfaf4', tie: '#1c2440', pants: '#23283a', shoes: '#1c1a1e', skin: '#dfa27e', nose: '#cc8066', blush: '#d87560', freck: '#a06a4c', hairStyle: 'combed', hair: '#33221a', brow: '#2a1a14', seed: 8 },
  tower: { outfit: 'check', top: '#e8a23a', pants: '#4a5a7a', shoes: '#3a2a24', short: true, skin: '#8a5a40', nose: '#784a34', blush: '#a0523e', freck: '#5c3826', hairStyle: 'sides', hair: '#2a2220', brow: '#201816', glasses: true, seed: 6 },
  // passengers
  red: { outfit: 'jumper', top: '#2f9a72', knit: '#7ed0a8', pants: '#3a4670', shoes: '#5a3424', skin: '#f8cdb4', nose: '#ef9f8c', blush: '#f08a78', freck: '#d06a3a', hairStyle: 'curls50', hair: '#d8562a', brow: '#a63c1a', lash: true, seed: 21 },
  big: { outfit: 'check', top: '#d8453a', pants: '#46506a', shoes: '#4a3424', skin: '#eeb294', nose: '#dc8672', blush: '#e67866', freck: '#b06a4c', hairStyle: 'short', hair: '#6a4226', brow: '#4e2e1a', beard: '#7a4c2c', seed: 22 },
  gran: { outfit: 'jumper', top: '#9a68c8', knit: '#d4b4f0', pants: '#6a5a7a', shoes: '#4a3a4a', skin: '#f4c4aa', nose: '#e89a88', blush: '#f08c80', freck: '#c88468', hairStyle: 'fluffy', hair: '#f0eef2', brow: '#c8c4cc', glasses: true, lash: true, seed: 23 },
  biz: { outfit: 'suit', top: '#4a5468', shirt: '#f6f3ee', tie: '#d8a02a', pants: '#3a4254', shoes: '#241c1a', skin: '#7a4c34', nose: '#683c28', blush: '#944836', freck: '#4e2e1e', hairStyle: 'curly', hair: '#1c1614', brow: '#16110f', seed: 24 },
  girl: { outfit: 'coat', top: '#22a6b8', scarf: '#f4c22e', pants: '#4a3a5a', shoes: '#6a3a2a', skin: '#c98e66', nose: '#b87450', blush: '#cc6e54', freck: '#945c3c', hairStyle: 'longhair', behind: 'long', hair: '#241a22', brow: '#1c1418', lash: true, seed: 25 },
  kid: { kid: true, outfit: 'hoodie', top: '#ffb52e', print: '#ffffff', pants: '#3f78c8', shoes: '#e2433a', skin: '#f6c2a6', nose: '#ee9c86', blush: '#f08a78', freck: '#c07850', hairStyle: 'fringe', hair: '#c8903e', brow: '#8a5a24', seed: 26 },
  // New Yorkers
  nyer: { outfit: 'coat', top: '#7a5a3e', scarf: '#d8382e', pants: '#3e4a5e', shoes: '#2a211c', skin: '#e8a888', nose: '#d86a58', blush: '#e26454', freck: '#b06a50', hairStyle: 'short', hair: '#5a4a40', brow: '#4a3a30', stubble: true, hat: 'beanie', hatCol: '#3c7ac8', seed: 27 },
  sweep: { outfit: 'coat', top: '#e85a8a', scarf: '#fff0d0', pants: '#4a4a66', shoes: '#4a3024', skin: '#a86c48', nose: '#94583a', blush: '#b65844', freck: '#74462e', hairStyle: 'curls50', hair: '#241a18', brow: '#1a1210', lash: true, seed: 28 },
  skipper: { outfit: 'coat', top: '#f2c22a', pants: '#2e4a6a', shoes: '#2a2a30', skin: '#eab090', nose: '#d8806a', blush: '#e4705e', freck: '#b0684c', hairStyle: 'tufts2', hair: '#c8763a', brow: '#94501e', beard: '#c8763a', hat: 'beanie', hatCol: '#2a3a5a', seed: 29 },
};
// extra seats: the same faces in other colours (far rows only)
const v = (k, o) => ({ ...CHX[k], ...o });
Object.assign(CHX, { x1: v('red', { top: '#e07a3a', knit: '#f8c090', hairStyle: 'longhair', behind: 'long', hair: '#8a5630', brow: '#5a3418', skin: '#eebc9a', seed: 31 }), x2: v('biz', { top: '#7a4a3a', tie: '#3a8a6a', hairStyle: 'short', hair: '#2a2020', skin: '#c88c66', nose: '#b47252', blush: '#c86a50', seed: 32 }),
  x3: v('gran', { top: '#4a88c0', knit: '#a8d0f0', hairStyle: 'combed', hair: '#b8b4b0', brow: '#98948e', lash: false, seed: 33 }), x4: v('big', { top: '#4a9a5a', beard: null, hair: '#2a1e18', brow: '#201612', seed: 34 }), x5: v('girl', { top: '#d04a6a', scarf: '#f4ead0', hairStyle: 'fringe', behind: null, hair: '#e0b050', brow: '#a87828', skin: '#f4c4a8', nose: '#e89a84', seed: 35 }) });
