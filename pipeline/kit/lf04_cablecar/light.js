// light worlds. tint = light on the drawn people; lamps in the shot come on top. fog distances in metres.
const day = { az: 55, el: 42, sky: '#e6eefc', ground: '#a8b4c8', hemi: 1.55, sun: '#fff2dc', sunI: 1.5, fog: '#c4d2e4', fogNear: 26, fogFar: 170, skyTop: '#8fa9c8', skyHor: '#cfdcea', sat: 1.12, vig: 0.24, shadowExt: 15, tint: '#ffffff', snow: 0.75, wind: 0.35, stars: 0, br: true };
const inn = { ...day, shadowExt: 6, az: 60, el: 38 };
export const LIGHT = {
  // outside
  storm: { ...day, fogNear: 60, fogFar: 380 }, stormL: { ...day, fogNear: 60, fogFar: 380, wind: -0.35 }, stormG: { ...day, sky: '#c4d0e2', hemi: 1.3, sunI: 0.9, fog: '#9fb0c8', fogNear: 14, fogFar: 95, skyTop: '#7488a6', skyHor: '#a8b8ce', tint: '#e6ecf8', wind: 0.75, snow: 1 },
  clear: { ...day, skyTop: '#5f9ad6', skyHor: '#dcebf8', fog: '#d0e0f0', fogNear: 100, fogFar: 620, snow: 0.35, wind: 0.12, sunI: 1.9, sat: 1.18 },          // the morning it started
  tele: { ...day, fogNear: 105, fogFar: 520, wind: 0.2 },
  gold: { ...day, sky: '#ffe6cc', ground: '#a898b8', sun: '#ffc27a', sunI: 1.9, az: 25, el: 16, fog: '#f0cba8', fogNear: 34, fogFar: 230, skyTop: '#7f9ac8', skyHor: '#ffd8a8', tint: '#ffeedd', snow: 0.5, wind: 0.15 },
  night: { ...day, az: 215, el: 48, sky: '#6b86cc', ground: '#2c3d70', hemi: 1.02, sun: '#a8c2ff', sunI: 0.95, fog: '#1c2c58', fogNear: 14, fogFar: 130, skyTop: '#0a1430', skyHor: '#28407a', sat: 1.12, vig: 0.34, tint: '#a6b6e6', night: 1, wind: 0.3 },
  nightD: { ...day, az: 215, el: 48, sky: '#4a62a4', ground: '#1c2a54', hemi: 0.9, sun: '#90aaf0', sunI: 0.6, fog: '#0e1838', fogNear: 10, fogFar: 150, skyTop: '#060c20', skyHor: '#162650', sat: 1.12, vig: 0.4, tint: '#8c9cd2', night: 1, wind: 0.25 },
  // inside
  inDay: { ...inn, fogNear: 14, fogFar: 90 }, inFlat: { ...inn, sky: '#cfdaec', hemi: 1.35, sunI: 0.9, tint: '#e8eef8', fogNear: 10, fogFar: 70, fog: '#b4c4da', skyTop: '#9fb2cc', skyHor: '#b4c4da' },
  inCold: { ...inn, sky: '#a4bcec', ground: '#4a5a8c', hemi: 1.25, sun: '#b0c8ff', sunI: 0.7, fog: '#5a74a8', fogNear: 10, fogFar: 80, skyTop: '#4a64a0', skyHor: '#6a84b8', tint: '#c8d6f6', sat: 1.1, night: 0.6, vig: 0.34 },
  inWarm: { ...inn, sky: '#ffe2bc', ground: '#a07a5a', hemi: 1.02, sun: '#ffd8a4', sunI: 0.85, tint: '#f6dcc0', fog: '#b4c4da', fogNear: 10, fogFar: 80, skyTop: '#9fb2cc', skyHor: '#b4c4da', sat: 1.14 },
  inNight: { ...inn, sky: '#7a84c4', ground: '#3c3a60', hemi: 0.9, sun: '#a8b8f0', sunI: 0.5, tint: '#a8aadc', fog: '#131e42', fogNear: 8, fogFar: 80, skyTop: '#0a1430', skyHor: '#1a2a58', night: 0.8, sat: 1.12, vig: 0.38 },
  inBlack: { ...inn, sky: '#6a74b0', ground: '#30305a', hemi: 0.86, sun: '#98a8e0', sunI: 0.35, tint: '#a09fd0', fog: '#10162e', fogNear: 8, fogFar: 60, skyTop: '#0a1024', skyHor: '#10162e', night: 0.8, sat: 1.12, vig: 0.4, snow: 0 },
  // cross-section under the snow
  cut: { ...day, sky: '#b8c8f0', ground: '#6a7ab0', hemi: 1.2, sunI: 0.8, tint: '#ccd6f6', fogNear: 40, fogFar: 260, snow: 0 }, cutD: { ...day, sky: '#8c9cdc', ground: '#4a5490', hemi: 1.0, sunI: 0.45, tint: '#b0b8e6', fogNear: 40, fogFar: 260, snow: 0, night: 0.5, skyTop: '#5a74a8', skyHor: '#8ca4d0' },
  // the white road
  white: { ...day, fogNear: 30, fogFar: 230, fog: '#d4e0ee', skyTop: '#a4bbd6', skyHor: '#dce7f2', snow: 0.6, wind: 0.4 }, whiteG: { ...day, sky: '#ffe8d4', sun: '#ffc890', sunI: 1.7, az: 20, el: 15, fog: '#ecd0c0', fogNear: 30, fogFar: 230, skyTop: '#8fa4d0', skyHor: '#ffdcb8', tint: '#fff0e2', snow: 0.5, wind: 0.2 },
  whiteN: { ...day, az: 215, el: 40, sky: '#6b86cc', ground: '#2c3d70', hemi: 1.0, sun: '#a8c2ff', sunI: 0.9, fog: '#1c2c58', fogNear: 14, fogFar: 130, skyTop: '#0a1430', skyHor: '#28407a', tint: '#a6b6e6', night: 1, vig: 0.36, wind: 0.2, sat: 1.1 },
  dusk: { ...day, sky: '#c4c8f0', ground: '#7a80b0', hemi: 1.25, sun: '#ffb890', sunI: 1.0, az: 15, el: 12, fog: '#a8aed0', fogNear: 24, fogFar: 200, skyTop: '#5a6cac', skyHor: '#f0c8b8', tint: '#e8e0f4', snow: 0.5, wind: 0.12, sat: 1.12 },
  under: { ...day, sky: '#ffe8c4', ground: '#b08a68', hemi: 1.12, sun: '#ffdca4', sunI: 0.7, az: 70, el: 62, fog: '#d8b890', fogNear: 14, fogFar: 60, tint: '#ffeeda', snow: 0, br: false, shadowExt: 9, sat: 1.14 },
};
