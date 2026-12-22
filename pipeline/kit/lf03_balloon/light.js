// one colour world per chapter; tint = light on the drawn people, lights in the shot come on top of it
const day = { az: 50, el: 40, sky: '#e4ecfa', ground: '#a8a890', hemi: 1.5, sun: '#fff0d4', sunI: 1.8, fog: '#d4e2ee', fogNear: 50, fogFar: 500, skyTop: '#5a9ad8', skyHor: '#e4f0fa', sat: 1.1, vig: 0.24, shadowExt: 15, tint: '#ffffff' };
const night = { az: 215, el: 46, sky: '#5a74ba', ground: '#22305a', hemi: 0.85, sun: '#a4c0ff', sunI: 0.95, fog: '#101a3a', fogNear: 12, fogFar: 120, skyTop: '#050a1c', skyHor: '#1a2a5a', sat: 1.08, vig: 0.36, shadowExt: 14, tint: '#93a4d2', night: 1, stars: 0.95, moon: [-420, 420, -760, 90] };
const room = { ...day, az: 65, el: 50, sky: '#ffeed4', ground: '#b08a60', hemi: 1.05, sun: '#ffdca4', sunI: 1.15, fog: '#5a3a24', fogNear: 60, fogFar: 300, sat: 1.1, vig: 0.4, shadowExt: 8, tint: '#ffe6c4', stars: 0 };
export const LIGHT = {
  // 1 + 8: high in the black sky. burn = burner on; dark = flame out, thin moonlight
  burn: { ...night, sky: '#4a5a9a', ground: '#141c3c', hemi: 0.62, sunI: 0.5, fogNear: 300, fogFar: 2200, skyTop: '#020309', skyHor: '#0a1230', tint: '#6d7cae', vig: 0.42 },
  dark: { ...night, sky: '#5872b4', ground: '#1a2446', hemi: 0.72, sunI: 0.85, az: 120, el: 40, fogNear: 300, fogFar: 2200, skyTop: '#010207', skyHor: '#091028', tint: '#8496c8', vig: 0.46, sat: 0.95 },
  climb: { ...night, sky: '#4a64a8', ground: '#141c3c', hemi: 0.7, sunI: 0.6, fogNear: 300, fogFar: 2200, skyTop: '#040a20', skyHor: '#1c3468', tint: '#7888bc', vig: 0.4 },
  // 2: pale dawn at the border, clear morning in the town
  dawn: { ...day, az: 30, el: 13, sky: '#c8d4ea', ground: '#8a8a8a', hemi: 1.3, sun: '#ffd8ae', sunI: 1.2, fog: '#cdd6e0', fogNear: 22, fogFar: 170, skyTop: '#7a9cc8', skyHor: '#ffe6cc', sat: 0.94, tint: '#f4f0f2' },
  town: { ...day, az: 55, el: 42, sun: '#fff0d0', skyTop: '#74aee0', skyHor: '#f4f2e6', fog: '#e4e8e4', fogNear: 40, fogFar: 300, tint: '#fffaf2' },
  busy: { ...day, az: 60, el: 46, sun: '#ffeac0', sunI: 2.0, skyTop: '#3f9ae0', skyHor: '#d8f0fa', fog: '#d8ecf4', fogNear: 50, fogFar: 300, sat: 1.18, tint: '#fffcf4' },
  model: { ...room, tint: '#fff0da', hemi: 1.15 },
  // 3: warm brown rooms, blue-green forest night, bright Leipzig
  attic: { ...room }, cellar: { ...room, sky: '#d8c0a0', hemi: 0.8, sunI: 0.75, tint: '#e8c8a0', vig: 0.46 },
  shop: { ...day, az: 65, el: 52, sky: '#fff6ea', ground: '#c8b498', hemi: 1.45, sun: '#fff0d0', sunI: 1.2, fog: '#f0e4d0', fogNear: 60, fogFar: 300, tint: '#fffaf0', shadowExt: 9 },
  wood: { ...night, sky: '#4f7fa8', ground: '#1c3a44', hemi: 0.95, sunI: 1.05, fog: '#102a3a', fogNear: 12, fogFar: 80, skyTop: '#061224', skyHor: '#1d4458', tint: '#9ab4d0' },
  // 4: July night, then grey cloud, then the wood
  july: { ...night, sky: '#5a6cc0', ground: '#28305a', hemi: 0.85, fog: '#1a2250', skyTop: '#0a1034', skyHor: '#3a3f86', tint: '#a0a8dc' },
  julyHigh: { ...night, sky: '#5a6cc0', ground: '#1a2248', hemi: 0.75, sunI: 0.7, fogNear: 300, fogFar: 2200, skyTop: '#080e30', skyHor: '#343a80', tint: '#8c96cc' },
  cloud: { ...night, sky: '#aab4c4', ground: '#6a7484', hemi: 1.15, sun: '#c8d0dc', sunI: 0.4, fog: '#8a94a4', fogNear: 3, fogFar: 26, skyTop: '#7a8494', skyHor: '#8a94a4', sat: 0.72, tint: '#c4ccd8', stars: 0, moon: null, night: 0.5, mist: 1, mistC: '#c8d0dc', vig: 0.3 },
  woodDeep: { ...night, sky: '#47689a', ground: '#1a2c40', hemi: 0.85, sunI: 0.9, fog: '#0e1c30', fogNear: 9, fogFar: 60, skyTop: '#050c1c', skyHor: '#16304c', tint: '#94a8cc' },
  // 5: August forest, grey office, yellow kitchen
  august: { ...day, az: 40, el: 44, sky: '#f0f4d8', ground: '#8a8a50', hemi: 1.35, sun: '#ffeaa8', sunI: 2.0, fog: '#cddca8', fogNear: 14, fogFar: 90, skyTop: '#8ac8e8', skyHor: '#eef4cc', tint: '#fffbe8' },
  office: { ...room, sky: '#c8d4dc', ground: '#6a727a', hemi: 0.95, sun: '#dce8f0', sunI: 0.9, tint: '#d4dee6', sat: 0.78, vig: 0.46 },
  kitchen: { ...room, sky: '#fff2c8', ground: '#c8a060', hemi: 1.2, sun: '#ffe08a', tint: '#fff0cc' }, evening: { ...room, hemi: 0.82, sunI: 0.8, tint: '#f2cc9a', vig: 0.46 },
  // 7: launch night
  launch: { ...night, sky: '#4a6ab4', ground: '#1c2a50', hemi: 0.8, sunI: 0.85, fog: '#0c1734', fogNear: 14, fogFar: 110, skyTop: '#04091c', skyHor: '#162a5c', tint: '#8c9ed0' },
  // 9: small hours in Bavaria, dark teal
  field: { ...night, sky: '#4f8a9a', ground: '#1a3a40', hemi: 0.85, sun: '#a8d8e0', sunI: 0.85, fog: '#0e2830', fogNear: 14, fogFar: 130, skyTop: '#041018', skyHor: '#1c4a54', tint: '#8fb0bc', sat: 1.0 },
  fieldSoft: { ...night, sky: '#6aa0a8', ground: '#24484a', hemi: 1.0, sun: '#c0e4e4', sunI: 0.9, fog: '#1c3c44', fogNear: 14, fogFar: 150, skyTop: '#0a2430', skyHor: '#5a8a88', tint: '#a4c4c8' },
  // 10: sepia doors, white museum, old man's room
  sepia: { ...day, az: 60, el: 28, sky: '#d8ccc0', ground: '#8a7a6a', hemi: 1.15, sun: '#f0d8b8', sunI: 0.9, fog: '#c8bcac', fogNear: 20, fogFar: 160, skyTop: '#a89c90', skyHor: '#dcd0c0', sat: 0.62, tint: '#efe4d6', vig: 0.4 },
  museum: { ...day, az: 60, el: 60, sky: '#ffffff', ground: '#c0c4c8', hemi: 1.35, sun: '#ffffff', sunI: 0.9, fog: '#eef0f2', fogNear: 60, fogFar: 300, tint: '#ffffff', shadowExt: 9, sat: 1.1 },
  oldroom: { ...room, sky: '#fff0d8', hemi: 1.25, sun: '#ffd8a0', tint: '#fff2de' },
};
