// cast (our own design, not the real people's looks). boy: 1 = hair, clothes and skin follow the months (p.grow, p.torn, p.fade)
const B = (o) => ({ boy: 1, ...o });
const MANO = B({ skin: '#a8683e', top: '#d83a2c', pants: '#2c3a5e', hair: '#1c1414', hairF: 'crop', hw: 79, hh: 97, jaw: 3.9, bw: 1.35, nw: 25, aw: 1.06, nk: 1.12, seed: 1 });
const SIONE = B({ skin: '#b87848', top: '#f2b822', pants: '#6a4630', hair: '#2a1a14', hairF: 'wavy', hairB: 'wavy', band: '#f0e4c8', hw: 88, hh: 88, jaw: 2.4, bw: 0.95, nw: 27, mw: 1.18, aw: 1.02, seed: 2 });
const STEPHEN = B({ skin: '#a06640', top: '#f4f1e8', pants: '#5a6270', hair: '#241814', hairF: 'long', hairB: 'long', hw: 70, hh: 98, jaw: 2.5, bw: 0.85, nw: 21, ex: 30, aw: 0.86, nk: 0.86, seed: 3 });
const DAVID = B({ skin: '#ba7e50', top: '#3a9a48', pants: '#4a4038', hair: '#1e1614', hairF: 'fringe', hairB: 'shag', hw: 78, hh: 86, jaw: 2.5, bw: 0.8, nw: 20, eye: 1.16, sleeve: 0.98, loose: 1.2, hem: 34, aw: 0.88, nk: 0.85, seed: 4 });
const KOLO = B({ skin: '#945834', top: '#2e78d0', pants: '#b89a64', hair: '#1a1212', hairF: 'curls', hairB: 'afro', hw: 80, hh: 90, jaw: 2.7, bw: 1.05, nw: 28, mw: 1.08, seed: 5 });
const LUKE = B({ skin: '#8e5230', top: null, pants: '#f0782a', hair: '#181010', hairF: 'flat', hw: 86, hh: 91, jaw: 4.2, bw: 1.25, nw: 28, ey: -4, aw: 1.3, nk: 1.3, shortL: 0.8, seed: 6 });
const M = (o) => ({ long: 1, shoes: '#3a2a22', ...o });
export const CHX = {
  mano: MANO, sione: SIONE, stephen: STEPHEN, david: DAVID, kolo: KOLO, luke: LUKE,
  captain: M({ skin: '#e8a884', top: '#f6f4ee', pants: '#c8b48a', kind: 'button', hair: '#c89a50', brow: '#a87a3a', hairF: 'combed', hat: 'cap', hatCol: '#f4f4f0', stubble: 1, iris: '#3a78a0', nw: 22, age: 0.5, jaw: 3.4, shoes: '#e8e4da', aw: 1.08, seed: 11 }),
  crew: M({ skin: '#8a5636', top: '#4a8a94', pants: '#4a4a52', kind: 'tee', hair: '#1a1212', hairF: 'curls', nw: 27, seed: 12 }),
  cop1: M({ skin: '#9a6040', top: '#b8a070', pants: '#8a7448', hair: '#1a1212', hairF: 'short', hat: 'peaked', hatCol: '#a08a58', moustache: '#1a1212', nw: 28, jaw: 3.8, aw: 1.1, wide: 1.12, seed: 13 }),
  cop2: M({ skin: '#8a5434', top: '#b8a070', pants: '#8a7448', hair: '#1a1212', hairF: 'short', hat: 'peaked', hatCol: '#a08a58', nw: 26, seed: 14 }),
  fisher: M({ skin: '#8e5836', top: '#8fb0b8', pants: '#5a5044', shoes: null, hair: '#b8b0a8', brow: '#8a8078', hairF: 'short', hat: 'straw', hatCol: '#dcb86a', moustache: '#c8c0b8', age: 1, nw: 28, seed: 15 }),
  teacher: M({ skin: '#a87048', top: '#f4f1ea', pants: '#3a3a46', tie: '#4a3a6a', hair: '#2a1c18', hairF: 'combed', glasses: 1, nw: 23, age: 0.6, seed: 16 }),
  mum: { skin: '#a86c44', top: '#e0607a', dot: '#ffd0c8', kind: 'dress', skirt: '#e0607a', hair: '#1e1412', hairF: 'bun', shoes: '#8a5a3a', nw: 24, bw: 0.7, hw: 78, sleeve: 0.8, seed: 21 },
  dad: M({ skin: '#96603c', top: '#6fb4c8', pants: '#4a4038', hair: '#2a1e1a', hairF: 'short', moustache: '#2a1e1a', nw: 29, age: 0.7, aw: 1.15, wide: 1.15, seed: 22 }),
  gran: { skin: '#9a6644', top: '#8a6ac0', dot: '#d8c8f0', kind: 'dress', skirt: '#8a6ac0', hair: '#d8d2cc', brow: '#a8a098', hairF: 'bun', shoes: '#6a4a3a', age: 1, nw: 26, bw: 0.7, sleeve: 0.95, seed: 23 },
  girl: { skin: '#b87a50', top: '#f4a03a', dot: '#fff0c0', kind: 'dress', skirt: '#f4a03a', hair: '#1e1412', hairF: 'fringe', hairB: 'shag', grow: 0.9, nw: 19, bw: 0.7, eye: 1.2, hw: 78, hh: 84, sleeve: 0.6, shoes: null, seed: 24 },
  aunt: { skin: '#8e5636', top: '#3aa088', dot: '#c8f0dc', kind: 'dress', skirt: '#3aa088', hair: '#1a1212', hairF: 'curls50', shoes: '#6a4a3a', nw: 27, bw: 0.75, hw: 84, wide: 1.1, sleeve: 0.85, seed: 25 },
  uncle: M({ skin: '#8a5434', top: '#f4f1e8', pants: '#2e3038', hair: '#1a1212', hairF: 'bald', beard: '#241a18', nw: 28, age: 0.6, wide: 1.2, aw: 1.2, seed: 26 }),
  tvman: M({ skin: '#f0bc9c', top: '#3f5a8a', kind: 'sweater', pants: '#4a4038', longS: 1, hair: '#6a4024', hairF: 'combed', glasses: 1, nw: 22, seed: 31 }),
  boss: M({ skin: '#e8ac90', top: '#e8e4da', tie: '#b84a3a', pants: '#3a3a46', hair: '#8a8078', hairF: 'bald', brow: '#7a6a60', nw: 24, age: 0.8, wide: 1.2, stubble: 0, seed: 32 }),
  oldkolo: { skin: '#8e5636', top: '#2e78d0', pants: '#8a7a5a', long: 1, shoes: null, hair: '#c8c2bc', brow: '#a8a098', hairF: 'curls', hairB: 'afro', grow: 0.15, age: 1, nw: 29, mw: 1.08, hw: 82, hh: 90, jaw: 2.7, seed: 5 },
  oldmano: M({ skin: '#a06640', top: '#d83a2c', pants: '#3a3a46', hair: '#c8c2bc', brow: '#a8a098', hairF: 'short', age: 1, nw: 26, bw: 1.2, jaw: 3.9, hh: 97, seed: 1 }),
  writer: { skin: '#a06a44', top: '#5a3a7a', kind: 'tee', pants: '#2e2a3a', long: 1, shoes: '#2a2420', hair: '#1e1412', hairF: 'long', hairB: 'long', grow: 0.8, nw: 23, bw: 0.75, hw: 78, glasses: 1, seed: 33 },
  writer2: M({ skin: '#8a5434', top: '#2e6a6a', kind: 'tee', pants: '#3a3a46', hair: '#1a1212', hairF: 'curls50', nw: 28, seed: 34 }),
  // 1863: plain clothes in the brown colours of an old photograph
  v1: M({ skin: '#8a5a3a', top: '#d8c4a0', kind: 'tee', pants: '#7a5c3c', shoes: null, hair: '#2a1a12', hairF: 'curls', nw: 28, seed: 41 }),
  v2: { skin: '#946240', top: '#c8a878', kind: 'dress', dot: '#c8a878', skirt: '#a88458', shoes: null, hair: '#2a1a12', hairF: 'long', hairB: 'long', grow: 0.8, nw: 24, bw: 0.7, seed: 42 },
  v3: { skin: '#9a6844', top: '#dcc8a4', kind: 'dress', dot: '#dcc8a4', skirt: '#dcc8a4', shoes: null, hair: '#2a1a12', hairF: 'fringe', hairB: 'shag', grow: 0.6, nw: 19, eye: 1.2, hw: 78, hh: 84, seed: 43 },
  v4: M({ skin: '#7e5030', top: '#b89468', kind: 'tee', pants: '#6a4c30', shoes: null, hair: '#b8a898', brow: '#8a7a6a', hairF: 'short', beard: '#a89888', age: 1, nw: 28, seed: 44 }),
  sailor: M({ skin: '#6a5040', top: '#3a2e28', pants: '#2a221e', longS: 1, hair: '#1a1410', hairF: 'short', hat: 'cap', hatCol: '#2a221e', beard: '#1a1410', seed: 45 }),
  hen: { draw: 'hen', col: '#c8622a' }, henW: { draw: 'hen', col: '#f4ead4' }, cock: { draw: 'hen', col: '#8a2e1e' }, chick: { draw: 'chick' }, nest: { draw: 'nester', col: '#5a5664' }, nestW: { draw: 'nester', col: '#e8e4de' },
};
export const SCALE_OF = { mano: 1.1, sione: 1.03, stephen: 1.07, david: 0.9, kolo: 1.0, luke: 1.02, captain: 1.16, crew: 1.1, cop1: 1.14, cop2: 1.12, fisher: 1.08, teacher: 1.14, mum: 1.06, dad: 1.12, gran: 0.98, girl: 0.72, aunt: 1.05, uncle: 1.14, tvman: 1.13, boss: 1.1, oldkolo: 1.06, oldmano: 1.12, writer: 1.06, writer2: 1.1, v1: 1.1, v2: 1.04, v3: 0.72, v4: 1.06, sailor: 1.12, hen: 0.36, henW: 0.36, cock: 0.4, chick: 0.3, nest: 0.34, nestW: 0.34 };
export const WIDE = { mano: 1.12, sione: 1.06, stephen: 0.84, david: 0.86, kolo: 1.0, luke: 1.24, oldmano: 1.12, oldkolo: 1.08 };
