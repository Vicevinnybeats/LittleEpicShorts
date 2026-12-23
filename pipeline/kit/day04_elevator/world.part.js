// ---------- world ----------
// "The elevator": one car (z 0 .. -2.3, mirror on the back wall) and one hallway in front of it (+z). The mirror is a real mirrored copy of the whole set;
// story.js puts the mirrored riders in it and leaves the hero out. Walls are one-sided, so a camera may stand behind them. No logos or lettering.
const world = new THREE.Group(); scene.add(world);
const col = (c, o = {}) => toon({ color: c, ...o });
const lit = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o });
const canvasTex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const repTex = (t, a, b) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); return t; };
const cyl = (r0, r1, h, n = 20) => new THREE.CylinderGeometry(r0, r1, h, n);
const grp = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const waterU = { deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, glint: { value: new THREE.Color() } };
const NC = { cast: false }, ndHide = [];
const ndFront = ndMat.clone(); ndFront.side = THREE.FrontSide;
const panT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(20,90,110,0.16)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 8, h); g.fillStyle = 'rgba(255,255,255,0.8)'; for (let x = 10; x < w; x += 64) g.fillRect(x, 0, 6, h); });
const checkT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fbeed2'; g.fillRect(0, 0, w, h); g.fillStyle = '#3f8f9a'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); });
const wallT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(120,70,30,0.10)'; g.fillRect(x, 0, 30, h); } });
const carpT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b8465a'; g.fillRect(0, 0, w, h); for (const y of [64, 192]) { g.fillStyle = '#93304a'; g.beginPath(); g.moveTo(128, y - 54); g.lineTo(200, y); g.lineTo(128, y + 54); g.lineTo(56, y); g.fill(); g.fillStyle = '#e8909a'; g.beginPath(); g.moveTo(128, y - 20); g.lineTo(156, y); g.lineTo(128, y + 20); g.lineTo(100, y); g.fill(); } });
const doorT = canvasTex(256, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#c2ccd6'); q.addColorStop(.45, '#eef3f7'); q.addColorStop(1, '#b2bdc9'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.moveTo(60, 0); g.lineTo(120, 0); g.lineTo(40, h); g.lineTo(-20, h); g.fill(); });
const MC = { steel: col('#c8d2dc'), steelD: col('#8694a4'), black: col('#2e2c3a'), brass: col('#f0c040'), white: col('#fffaf0'), woodD: col('#84542e'), leaf: col('#4f9e3a'), pot: col('#e0763a'), wall: toon({ map: repTex(panT, 4, 1), color: '#9fe0dc' }), low: col('#3f8f9a'), floor: toon({ map: repTex(checkT, 3, 3) }), ceil: col('#e8f4f2'), hall: toon({ map: repTex(wallT, 3, 1), color: '#ffd9a0' }), hallL: col('#c87850'), hallF: toon({ map: repTex(carpT, 2, 5) }), hallC: col('#fff0dc'), door: toon({ map: doorT }), frame: col('#6a7686') };
const stars = new THREE.Object3D(), moon = new THREE.Object3D(); scene.add(stars, moon);
const PORTW = 0.95, MZ = -2.3; const PH = 2.15, CX = 1.2, CH_ = 2.9;
const scrC = document.createElement('canvas'); scrC.width = 640; scrC.height = 280; const scrT = new THREE.CanvasTexture(scrC); scrT.colorSpace = THREE.SRGBColorSpace; scrT.anotropy = 4; const scrM = new THREE.MeshBasicMaterial({ map: scrT, fog: false });
const btnOff = [0, 1, 2].map(() => 0), btnM = Array.from({ length: 8 }, () => new THREE.MeshBasicMaterial({ color: '#8a929c', fog: false }));
const SETS = [];
const wallP = (w, h, x, y, z, ry, p, m) => { const q = add(new THREE.PlaneGeometry(w, h), m, x, y, z, p, NC); q.rotation.y = ry; q.userData.nd = ndFront; return q; };
for (const real of [true, false]) {
  const root = grp(world); if (!real) { root.position.z = 2 * MZ; root.scale.z = -1; } const S = { root }; SETS.push(S);
  const car = S.car = grp(root), front = S.front = grp(root), hall = S.hall = grp(front), back = S.back = grp(root);
  // ---- the car ----
  const D = -MZ; add(box(2 * CX, 0.1, D), MC.floor, 0, -0.05, MZ / 2, car, NC); { const c = add(new THREE.PlaneGeometry(2 * CX, D), MC.ceil, 0, CH_, MZ / 2, car, NC); c.rotation.x = Math.PI / 2; c.userData.nd = ndFront; }
  for (const x of [-0.6, 0.6]) { const l = add(new THREE.PlaneGeometry(0.7, 1.5), lit('#fffbe6'), x, CH_ - 0.02, MZ / 2, car, NC); l.rotation.x = Math.PI / 2; l.userData.nd = ndFront; }
  for (const s of [-1, 1]) { wallP(D, CH_, s * CX, CH_ / 2, MZ / 2, -s * Math.PI / 2, car, MC.wall); wallP(D, 0.8, s * (CX - 0.01), 0.4, MZ / 2, -s * Math.PI / 2, car, MC.low); wallP(D, 0.05, s * (CX - 0.015), 0.82, MZ / 2, -s * Math.PI / 2, car, MC.brass); }
  // rail on the right wall, button panel on the left wall near the door
  { const r = add(cyl(0.03, 0.03, D - 0.3, 10), MC.brass, CX - 0.09, 1.0, MZ / 2, S.rail = grp(car), NC); r.rotation.x = Math.PI / 2; }
  const pn = S.panel = grp(car, -CX + 0.02, 1.32, -0.42, Math.PI / 2); add(box(0.4, 0.86, 0.03), MC.steel, 0, 0, 0, pn, NC); for (let i = 0; i < 8; i++) { const x = i % 2 ? 0.095 : -0.095, y = 0.29 - Math.floor(i / 2) * 0.19; const a = add(cyl(0.078, 0.078, 0.03, 24), MC.black, x, y, 0.02, pn, NC); a.rotation.x = Math.PI / 2; const b = add(cyl(0.06, 0.06, 0.05, 24), btnM[i], x, y, 0.03, pn, NC); b.rotation.x = Math.PI / 2; }
  // ---- back wall with the mirror hole (x +-0.95, y 0.75 .. 2.3) ----
  if (real) { const mw = 0.95, a = 0.75, b = 2.3; for (const s of [-1, 1]) wallP(CX - mw, CH_, s * (CX + mw) / 2, CH_ / 2, MZ, 0, back, col('#9fe0dc')); wallP(2 * mw, a, 0, a / 2, MZ, 0, back, MC.low); wallP(2 * mw, CH_ - b, 0, (CH_ + b) / 2, MZ, 0, back, col('#9fe0dc'));
    for (const s of [-1, 1]) { add(box(0.06, b - a + 0.06, 0.05), MC.brass, s * mw, (a + b) / 2, MZ + 0.02, back, NC); add(box(2 * mw + 0.06, 0.06, 0.05), MC.brass, 0, s > 0 ? b : a, MZ + 0.02, back, NC); wallP(CX - mw, 0.8, s * (CX + mw) / 2, 0.4, MZ + 0.005, 0, back, MC.low); }
    const gl = add(new THREE.PlaneGeometry(2 * mw, b - a), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: canvasTex(256, 208, (g, w, h) => { g.fillStyle = 'rgba(150,205,235,0.26)'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.34)'; for (const [x, k] of [[26, 26], [66, 9], [190, 16]]) { g.beginPath(); g.moveTo(x + 40, 0); g.lineTo(x + 40 + k, 0); g.lineTo(x - 30 + k, h); g.lineTo(x - 30, h); g.fill(); } }) }), 0, (a + b) / 2, MZ + 0.004, back, NC); gl.userData.ndSkip = true; gl.renderOrder = 2; }
  // ---- front wall: inside and outside face, door frame, two sliding doors, a screen on both sides ----
  for (const s of [-1, 1]) { wallP(CX - PORTW, CH_, s * (CX + PORTW) / 2, CH_ / 2, -0.08, Math.PI, front, col('#9fe0dc')); wallP(CX - PORTW, 0.8, s * (CX + PORTW) / 2, 0.4, -0.085, Math.PI, front, MC.low); wallP(1.45, 3.3, s * (PORTW + 0.725), 1.65, 0.12, 0, hall, MC.hall); wallP(1.45, 0.9, s * (PORTW + 0.725), 0.45, 0.125, 0, hall, MC.hallL); add(box(1.45, 0.06, 0.04), MC.woodD, s * (PORTW + 0.77), 0.92, 0.13, hall, NC); add(box(0.11, PH, 0.26), MC.frame, s * (PORTW + 0.02), PH / 2, 0.03, front, NC); }
  wallP(2 * PORTW, CH_ - PH, 0, (CH_ + PH) / 2, -0.08, Math.PI, front, col('#9fe0dc')); wallP(2 * PORTW, 3.3 - PH, 0, (3.3 + PH) / 2, 0.12, 0, hall, MC.hall); add(box(2 * PORTW + 0.15, 0.1, 0.26), MC.frame, 0, PH, 0.03, front, NC);
  S.doors = [-1, 1].map((s) => { const g = grp(front, 0, 0, 0.02); add(box(PORTW, PH, 0.05), MC.door, 0, PH / 2, 0, g, NC); add(box(0.03, PH, 0.06), MC.steelD, -s * (PORTW / 2 - 0.015), PH / 2, 0, g, NC); return g; });
  for (const [z, ry, p] of [[0.17, 0, hall], [-0.13, Math.PI, front]]) { const g = grp(p, 0, 2.52, z, ry); add(box(1.5, 0.7, 0.08), MC.frame, 0, 0, -0.02, g, NC); add(box(1.42, 0.62, 0.02), MC.black, 0, 0, 0.022, g, NC); const q = add(new THREE.PlaneGeometry(1.34, 0.586), scrM, 0, 0, 0.036, g, NC); q.userData.nd = ndFront; }
  // ---- the hallway ----
  { const L = 9; add(box(4.8, 0.1, L), MC.hallF, 0, -0.05, 0.02 + L / 2, hall, NC); const c = add(new THREE.PlaneGeometry(4.8, L), MC.hallC, 0, 3.3, L / 2, hall, NC); c.rotation.x = Math.PI / 2; c.userData.nd = ndFront; add(box(2 * PORTW, 0.02, 0.26), MC.steelD, 0, 0.0, 0.03, front, NC);
    for (const s of [-1, 1]) { wallP(L, 3.3, s * 2.4, 1.65, L / 2, -s * Math.PI / 2, hall, MC.hall); wallP(L, 0.9, s * 2.39, 0.45, L / 2, -s * Math.PI / 2, hall, MC.hallL); add(cyl(0.2, 0.15, 0.36, 18), MC.pot, s * 1.5, 0.18, 0.45, hall, NC); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, l = add(new THREE.SphereGeometry(0.16, 10, 8), MC.leaf, s * 1.5 + Math.cos(a) * 0.14, 0.66 + 0.16 * (i % 3), 0.45 + Math.sin(a) * 0.12, hall, NC); l.scale.set(0.6, 1.7, 0.6); l.rotation.z = -Math.cos(a) * 0.5; } }
    wallP(4.8, 3.3, 0, 1.65, L, Math.PI, hall, MC.hall); wallP(4.8, 0.9, 0, 0.45, L - 0.01, Math.PI, hall, MC.hallL); wallP(1.5, 1.7, 0, 1.75, L - 0.02, Math.PI, hall, lit('#ffffff')); wallP(1.34, 1.54, 0, 1.75, L - 0.03, Math.PI, hall, lit('#bfe6ff')); for (let i = 0; i < 3; i++) { const l = add(new THREE.PlaneGeometry(1.3, 0.5), lit('#fff8dc'), 0, 3.28, 1.6 + i * 2.6, hall, NC); l.rotation.x = Math.PI / 2; l.userData.nd = ndFront; } }
}
// ---------- lights ----------
const carL = new THREE.PointLight('#fff4d8', 0, 6, 1.0), hallL = new THREE.PointLight('#ffe6b8', 0, 9, 1.1); scene.add(carL, hallL);
// ---------- FX pools ----------
const mkPool = (n, geo, mat, o = 0) => { const m = new THREE.InstancedMesh(geo, mat, n); m.userData.ndSkip = true; m.frustumCulled = false; m.count = 0; m.renderOrder = o; scene.add(m); return m; };
const sparkM = mkPool(120, (() => { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, q = i % 2 ? 0.14 : 0.5; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return new THREE.ShapeGeometry(s); })(), new THREE.MeshBasicMaterial({ color: '#e8fbff', side: THREE.DoubleSide, fog: false }), 7);
const ringM = [0, 1, 2, 3].map(() => { const m = add(new THREE.RingGeometry(0.94, 1, 56), new THREE.MeshBasicMaterial({ color: '#d8f6ff', transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, fog: false }), 0, 0, 0, scene, NC); m.userData.ndSkip = true; m.renderOrder = 6; m.visible = false; return m; });
// ---------- the 2D layer in front of the lens (the four suspects), painted per frame ----------
const hudC = document.createElement('canvas'); hudC.width = 1080; hudC.height = 1920; const hudT = new THREE.CanvasTexture(hudC); hudT.colorSpace = THREE.SRGBColorSpace;
const hudP = add(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: hudT, transparent: true, depthTest: false, depthWrite: false, fog: false }), 0, 0, 0, scene, NC); hudP.renderOrder = 50; hudP.frustumCulled = false; hudP.visible = false;
hudP.userData.nd = new THREE.ShaderMaterial({ depthTest: false, vertexShader: `void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `void main(){ gl_FragColor = vec4(0., 0., 0., .12); }` });
