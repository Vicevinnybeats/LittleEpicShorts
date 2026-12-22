// one colour world per chapter. deep / shal / crest / foamC colour the sea; amp = wave height (m), foam = foam on open water, rain, stars
const day = { az: 40, el: 46, sky: '#dcecff', ground: '#a8a890', hemi: 1.5, sun: '#fff0d0', sunI: 1.9, fog: '#cfe8f6', fogNear: 120, fogFar: 1500, skyTop: '#2f86dc', skyHor: '#d2f0ff', sat: 1.12, vig: 0.24, shadowExt: 14, tint: '#ffffff', deep: '#1577a8', shal: '#24a0c8', crest: '#6fd0e0', foamC: '#f8feff', foam: 0.42, glintK: 0.35, amp: 0.35, clouds: 1, cloudC: '#ffffff' };
const night = { az: 215, el: 44, sky: '#6684cc', ground: '#2c3c68', hemi: 1.25, sun: '#b4d0ff', sunI: 1.3, fog: '#16244c', fogNear: 14, fogFar: 260, skyTop: '#070d24', skyHor: '#1d2f60', sat: 1.1, vig: 0.34, shadowExt: 14, tint: '#ccd8f2', night: 1, deep: '#10245a', shal: '#1d4280', crest: '#4a7cb8', foamC: '#c4dcf6', foam: 0.5, glintK: 0.5, amp: 0.7, clouds: 0 };
export const LIGHT = {
  day, night,
  // 1: black night, moon behind clouds
  black: { ...night, fogNear: 60, fogFar: 1300, fog: '#22386e', skyTop: '#060c22', skyHor: '#345090', amp: 0.8, foam: 0.6, wind: 0.6, moon: [-420, 330, -760, 90], stars: 0.5, clouds: 1.1, cloudC: '#1a2850' },
  blackCU: { ...night, fogNear: 40, fogFar: 700, fog: '#1c2f60', skyTop: '#070e26', skyHor: '#2c4684', amp: 0.8, foam: 0.6, moon: [-420, 330, -760, 90], stars: 0.5, clouds: 1.1, cloudC: '#18254c' },
  shoreN: { ...night, sky: '#7c9ae0', ground: '#3c4c7c', hemi: 1.75, sunI: 1.7, az: 150, el: 34, fogNear: 60, fogFar: 1100, fog: '#22386e', skyTop: '#070e26', skyHor: '#3a589c', foam: 0.6, amp: 0.38, moon: [60, 190, 900, 90], stars: 0.6, clouds: 1.1, cloudC: '#1c2c58', glintK: 0.8 },
  flash: { ...day, sat: 1.2 },
  // 2: school gold, then blue evening
  school: { ...day, az: 35, el: 40, sky: '#ffeccc', ground: '#c8a070', hemi: 1.45, sun: '#ffe0a0', sunI: 1.9, fog: '#ffeccc', skyTop: '#4aa0e4', skyHor: '#fff0cc', sat: 1.14, tint: '#fff8ec', deep: '#1a86a8', shal: '#34b0c0', crest: '#8ce0dc' },
  dusk: { ...night, night: 0.5, sky: '#a890d0', ground: '#5a5080', hemi: 1.3, sun: '#ffb890', sunI: 1.1, az: 60, el: 14, fog: '#6a5a90', fogNear: 30, fogFar: 700, skyTop: '#232c68', skyHor: '#ff9a70', sat: 1.14, tint: '#f0d8dc', deep: '#28386e', shal: '#4a5a98', crest: '#d89aa0', foamC: '#ffdcd0', foam: 0.25, amp: 0.3, stars: 0.3 },
  calmN: { ...night, amp: 0.28, foam: 0.12, stars: 0.95, moon: [320, 300, -780, 84], fogNear: 60, fogFar: 900, sunI: 1.45 },
  gather: { ...night, amp: 0.4, foam: 0.3, stars: 0.2, fogNear: 30, fogFar: 420, skyTop: '#04081a', skyHor: '#16244c', cloudsN: 1 },
  // 3: storm, then glare
  storm: { ...night, night: 0.7, sky: '#6e86a8', ground: '#2c3a4c', hemi: 1.15, sun: '#c0d4e8', sunI: 0.95, az: 60, el: 60, fog: '#2c3c50', fogNear: 9, fogFar: 120, skyTop: '#141e2e', skyHor: '#3c5066', sat: 0.98, tint: '#d2dce8', deep: '#16303e', shal: '#2a5262', crest: '#5e8a98', foamC: '#dce8ee', foam: 0.95, amp: 1.55, rain: 0.9, wind: 1, glintK: 0.12, handheld: 0.006, spray: 0.7 },
  glare: { ...day, az: 25, el: 70, hemi: 1.65, sunI: 2.0, sun: '#fffbe8', sky: '#eef6ff', skyTop: '#62b4ea', skyHor: '#f8fcf4', fog: '#eef8f6', fogNear: 90, fogFar: 1100, sat: 1.0, vig: 0.18, deep: '#3a9cc0', shal: '#62bcd2', crest: '#c0eaf0', foam: 0.05, amp: 0.14, glintK: 0.7, clouds: 0.25, tint: '#fffdf4' },
  burn: { ...day, az: 30, el: 62, sky: '#fff0d8', skyTop: '#8cbcd8', skyHor: '#fff2d0', fog: '#fff0d4', fogNear: 60, fogFar: 900, hemi: 1.5, sun: '#fff0c0', sunI: 2.1, sat: 1.0, vig: 0.24, deep: '#4a98a8', shal: '#74b8bc', crest: '#e0ecd8', foam: 0.04, amp: 0.12, glintK: 0.85, clouds: 0, tint: '#fff4dc' },
  drizzle: { ...day, az: 60, el: 60, sky: '#c4d0dc', ground: '#8a94a0', hemi: 1.5, sun: '#dce4ec', sunI: 0.8, fog: '#aebcc8', fogNear: 14, fogFar: 220, skyTop: '#8698a8', skyHor: '#c0ccd4', sat: 0.98, vig: 0.28, tint: '#eaf0f4', deep: '#3e6a7c', shal: '#58889a', crest: '#94b8c0', foam: 0.25, amp: 0.3, rain: 0.55, wind: 0.15, clouds: 0, glintK: 0.1 },
  dawn: { ...day, az: 70, el: 11, sky: '#d0c4e8', ground: '#8a7c94', hemi: 1.9, sun: '#ffc898', sunI: 1.7, fog: '#f0ccc0', fogNear: 60, fogFar: 800, skyTop: '#6a8ed0', skyHor: '#ffd4ac', sat: 1.08, vig: 0.28, tint: '#fff0e2', deep: '#3a6a94', shal: '#6a94b0', crest: '#ffd0b0', foamC: '#fff2e8', foam: 0.4, amp: 0.35 },
  // 4: grey cliffs, and the brown pictures of 1863
  grey: { ...day, az: 55, el: 56, sky: '#ccd8e2', ground: '#8c9098', hemi: 1.5, sun: '#eef0ee', sunI: 1.05, fog: '#bccad4', fogNear: 40, fogFar: 520, skyTop: '#8ea6b8', skyHor: '#d2dce0', sat: 1.0, vig: 0.28, tint: '#f2f5f8', deep: '#2f6478', shal: '#4c8494', crest: '#94bcc2', foam: 0.6, amp: 0.5, wind: 0.4, clouds: 0.8, cloudC: '#e4eaee', glintK: 0.12 },
  greyS: { ...day, az: 25, el: 42, sky: '#e6eef6', ground: '#b4b8c4', hemi: 2.9, sun: '#fff6e6', sunI: 2.3, fog: '#bccad4', fogNear: 40, fogFar: 520, skyTop: '#8ea6b8', skyHor: '#d2dce0', sat: 1.0, vig: 0.26, tint: '#f6f8fa', deep: '#2f6478', shal: '#4c8494', crest: '#94bcc2', foam: 0.6, amp: 0.38, wind: 0.4, clouds: 0.8, cloudC: '#e4eaee', glintK: 0.15 },
  greyEve: { ...night, night: 0.5, sky: '#8ea0c8', ground: '#4c5470', hemi: 1.25, sunI: 0.9, fog: '#46587c', fogNear: 20, fogFar: 300, skyTop: '#2a3a60', skyHor: '#7c8cb0', tint: '#dce2f0', deep: '#24405e', shal: '#3a5e80', crest: '#7ca0ba', foam: 0.55, amp: 0.5 },
  old: { ...day, az: 50, el: 34, sky: '#f0d8b0', ground: '#9a7850', hemi: 1.35, sun: '#ffe4b0', sunI: 1.5, fog: '#e4c898', fogNear: 30, fogFar: 330, skyTop: '#c8a470', skyHor: '#f0dcb0', sat: 0.32, vig: 0.42, tint: '#f0dcb8', deep: '#8a6c48', shal: '#a88a60', crest: '#d8bc8c', foamC: '#f4e4c0', foam: 0.3, amp: 0.3, clouds: 0.6, cloudC: '#f4e4c4', sepia: 1, glintK: 0.1 },
  // 5: lush green
  climb: { ...day, az: 35, el: 50, sky: '#e4f2ff', skyTop: '#3a92e0', skyHor: '#d8f2ff', deep: '#0f6f9c', shal: '#1f98bc', foam: 0.45, amp: 0.5 },
  green: { ...day, az: 30, el: 52, sky: '#f0ffe4', ground: '#8ab060', hemi: 1.45, sun: '#fff4c4', sunI: 1.95, fog: '#d8f0dc', fogNear: 50, fogFar: 520, skyTop: '#3a9ae4', skyHor: '#e4f8ec', sat: 1.2, vig: 0.22, tint: '#fffef2', shadowExt: 18 },
  greenRain: { ...day, az: 60, el: 60, sky: '#c8dccc', ground: '#6a8a60', hemi: 1.45, sun: '#e4ece0', sunI: 0.8, fog: '#a8c0b4', fogNear: 14, fogFar: 180, skyTop: '#8aa4a8', skyHor: '#c0d0c8', sat: 1.02, tint: '#eaf2ec', rain: 0.5, wind: 0.12, clouds: 0 },
  greenEve: { ...day, az: 65, el: 12, sky: '#f0c8a8', ground: '#7a6a50', hemi: 2.1, sun: '#ffb060', sunI: 1.9, fog: '#f0c090', fogNear: 40, fogFar: 420, skyTop: '#5a78bc', skyHor: '#ffcc88', sat: 1.16, vig: 0.3, tint: '#ffe8cc' },
  fireN: { ...night, sky: '#5470b0', ground: '#2a3450', hemi: 0.95, sunI: 0.8, fog: '#14203c', fogNear: 14, fogFar: 170, skyTop: '#070d22', skyHor: '#1a2c58', stars: 1, tint: '#c4ccec', shadowExt: 10, moon: [260, 420, -700, 60] },
  // 6: red evening
  red: { ...day, az: 65, el: 13, sky: '#f0a890', ground: '#8a5a58', hemi: 2.0, sun: '#ff9450', sunI: 1.95, fog: '#f0a080', fogNear: 50, fogFar: 720, skyTop: '#7a4a90', skyHor: '#ff8a50', sat: 1.16, vig: 0.32, tint: '#ffe0cc', deep: '#5a3c70', shal: '#96587a', crest: '#ffa87c', foamC: '#ffe0cc', foam: 0.4, amp: 0.45, cloudC: '#ffb088' },
  redCamp: { ...day, az: 65, el: 16, sky: '#f0b898', ground: '#7a5c4c', hemi: 1.9, sun: '#ffa058', sunI: 1.8, fog: '#e8a884', fogNear: 30, fogFar: 320, skyTop: '#80589a', skyHor: '#ffa468', sat: 1.14, vig: 0.32, tint: '#ffe4d0' },
  // 7: raft turquoise
  turq: { ...day, az: 35, el: 48, skyTop: '#2a94dc', skyHor: '#ccf4f4', fog: '#ccf0f0', deep: '#0a9aa8', shal: '#1cc4c0', crest: '#98f0e0', foam: 0.45, amp: 0.42, sat: 1.18, glintK: 0.45 },
  turqDark: { ...day, az: 60, el: 40, sky: '#b8d0d4', ground: '#64808a', hemi: 1.4, sun: '#e8f0e4', sunI: 1.1, skyTop: '#5a8898', skyHor: '#b0ccce', fog: '#98b8bc', fogNear: 40, fogFar: 480, deep: '#0c6e7c', shal: '#1e96a0', crest: '#84ccc8', foam: 0.75, amp: 0.85, sat: 1.08, tint: '#ecf4f2', clouds: 0.8, cloudC: '#c0d0d4', glintK: 0.15, wind: 0.6 },
  // 8: seasons
  winter: { ...day, az: 60, el: 30, sky: '#c8d4e4', ground: '#808a90', hemi: 1.45, sun: '#e8ecf4', sunI: 1.0, skyTop: '#7a96b4', skyHor: '#ccd8e2', fog: '#b4c4d0', fogNear: 60, fogFar: 700, sat: 0.96, tint: '#eef2fa', deep: '#2f5a74', shal: '#4a7a92', crest: '#94b4c4', foam: 0.6, amp: 0.7, wind: 0.5, cloudC: '#dce4ea', glintK: 0.1 },
  summer: { ...day, az: 40, el: 60, skyTop: '#1f86e4', sat: 1.2, sunI: 2.05 },
  gold: { ...day, az: 65, el: 14, sky: '#ffd8b0', ground: '#9a7a58', hemi: 1.25, sun: '#ffb868', sunI: 1.9, fog: '#ffd0a0', fogNear: 70, fogFar: 1000, skyTop: '#5a8ad0', skyHor: '#ffd49a', sat: 1.14, vig: 0.28, tint: '#ffeed8', deep: '#2f6a94', shal: '#5a94ac', crest: '#ffd09a', foamC: '#fff0dc', foam: 0.3, amp: 0.35, cloudC: '#ffe0c0' },
  // 9: bright rescue day
  rescue: { ...day, az: 30, el: 50, skyTop: '#1f8aec', skyHor: '#dcf6ff', deep: '#0c78b8', shal: '#1ea4d8', crest: '#8ce4f0', foam: 0.45, amp: 0.4, sat: 1.18, sunI: 2.0 },
  // 10: rooms and the warm home beach
  cell: { ...day, az: 50, el: 50, sky: '#e8ece0', ground: '#8a8478', hemi: 1.35, sun: '#fff0d0', sunI: 1.3, fog: '#c0c8c0', sat: 1.04, vig: 0.3, shadowExt: 8, tint: '#f8f8f0' },
  room: { ...day, az: 60, el: 52, sky: '#fff0dc', ground: '#a07850', hemi: 1.5, sun: '#ffe0b0', sunI: 1.4, fog: '#e8c8a0', sat: 1.1, vig: 0.28, shadowExt: 8, tint: '#fff6ea' },
  home: { ...day, az: 40, el: 32, sky: '#ffeccc', ground: '#c8a878', hemi: 1.45, sun: '#ffd890', sunI: 1.95, fog: '#ffeac8', skyTop: '#48a0e4', skyHor: '#ffeecc', sat: 1.18, vig: 0.24, tint: '#fff8ea', deep: '#1590b0', shal: '#30bcc8', crest: '#a4ece4', shadowExt: 16 },
};
