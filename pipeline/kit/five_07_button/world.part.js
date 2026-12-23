// ---------- world ----------
// "The button": one round steel room (radius 3 m, 20 wall panels), five doors in the back wall that slide up, a clock, one red button on a stand.
// Walls are one-sided planes that look inward, so a camera may stand outside. No logos, no lettering (the small letters on the plate are only tiny bars).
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
// ---------- textures ----------
const PI = Math.PI, RR = 3, CEI = 3.5, SEGA = PI / 10, SW = 2 * RR * Math.tan(SEGA / 2) + 0.004, DW = 0.37, DH = 1.98;      // radius, ceiling, angle and width of a panel, half door, door height
const wallT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(20,30,70,0.8)'; g.fillRect(0, 0, 4, h); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(5, 0, 5, h); for (const y of [150, 330]) { g.fillStyle = 'rgba(20,30,70,0.55)'; g.fillRect(0, y, w, 4); } g.fillStyle = 'rgba(20,30,70,0.6)'; for (const y of [22, 135, 170, 312, 352]) for (const x of [26, 232]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } });
const floorT = canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#7d88a8'; g.fillRect(0, 0, w, w); g.translate(512, 512); const u = 512 / 3.4, ring = (r, lw, c) => { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, r * u, 0, 7); g.stroke(); };
  for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#7d88a8' : '#8792b2'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 3.2 * u, (i - 0.5) * PI / 10, (i + 0.5) * PI / 10); g.fill(); g.strokeStyle = '#4a5478'; g.lineWidth = 3; const a = (i + 0.5) * PI / 10; g.beginPath(); g.moveTo(Math.cos(a) * 0.95 * u, Math.sin(a) * 0.95 * u); g.lineTo(Math.cos(a) * 3.1 * u, Math.sin(a) * 3.1 * u); g.stroke(); }
  ring(1.95, 4, '#4a5478'); g.fillStyle = '#98a2c0'; g.beginPath(); g.arc(0, 0, 0.95 * u, 0, 7); g.fill(); ring(0.95, 5, '#2c3454'); ring(0.86, 12, '#d8453c'); });
const doorT = canvasTex(256, 640, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(24,30,60,0.7)'; g.lineWidth = 6; for (const [y, k] of [[24, 180], [230, 180], [436, 180]]) { g.strokeRect(26, y, w - 52, k); g.fillStyle = 'rgba(40,60,110,0.22)'; g.fillRect(26, y, w - 52, k); } g.fillStyle = 'rgba(24,30,60,0.7)'; for (const y of [12, 217, 423, 628]) for (const x of [14, 242]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
// what is behind every door: a warm morning, a green hill, a path
const dayT = canvasTex(384, 768, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h * 0.7); s.addColorStop(0, '#ffb95c'); s.addColorStop(0.6, '#ffe6a0'); s.addColorStop(1, '#fffbe6'); g.fillStyle = s; g.fillRect(0, 0, w, h); const r = g.createRadialGradient(w * 0.5, h * 0.36, 10, w * 0.5, h * 0.36, w * 0.62); r.addColorStop(0, '#ffffff'); r.addColorStop(0.25, 'rgba(255,255,240,0.9)'); r.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h);
  g.fillStyle = '#a8d070'; g.beginPath(); g.moveTo(0, h * 0.6); g.quadraticCurveTo(w * 0.4, h * 0.5, w, h * 0.62); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = '#7cbc54'; g.beginPath(); g.moveTo(0, h * 0.72); g.quadraticCurveTo(w * 0.6, h * 0.6, w, h * 0.7); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = '#fbeabc'; g.beginPath(); g.moveTo(w * 0.52, h * 0.655); g.quadraticCurveTo(w * 0.7, h * 0.78, w * 0.2, h); g.lineTo(w * 0.8, h); g.quadraticCurveTo(w * 0.86, h * 0.78, w * 0.56, h * 0.655); g.fill(); });
const softT = canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0.75)'); r.addColorStop(0.6, 'rgba(255,255,255,0.28)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const beamT = canvasTex(128, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(255,255,255,0.95)'); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; g.beginPath(); g.moveTo(w * 0.2, 0); g.lineTo(w * 0.8, 0); g.lineTo(w, h); g.lineTo(0, h); g.fill(); });
const plateT = canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#f7f1de'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a4050'; const r = rng(9); for (let i = 0; i < 9; i++) { let x = 22; while (x < 222) { const l = 7 + 15 * r(); g.fillRect(x, 22 + i * 18, Math.min(l, 232 - x), 6); x += l + 6; } } });
function rng(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const MC = { wall: toon({ map: wallT, color: '#a2b6e2' }), low: col('#4e6c94'), frame: col('#38466c'), door: toon({ map: doorT, color: '#d6deec' }), steel: col('#c6d0e0'), steelD: col('#59668a'), black: lit('#120e18'), cei: col('#5e7496'), lamp: lit('#fff6dc'), yel: col('#ffc93a'), day: lit('#ffffff', { map: dayT }) };
const stars = new THREE.Object3D(), moon = new THREE.Object3D(); scene.add(stars, moon);
const plane = (w, h, x, y, z, ry, p, m, rx_ = 0) => { const q = add(new THREE.PlaneGeometry(w, h), m, x, y, z, p, NC); q.rotation.set(rx_, ry, 0); q.userData.nd = ndFront; return q; };
// ---------- the room ----------
const room = grp(world), DOORS = [], DOTS = [1, 2, 5, 3, 4];            // DOTS = how many small lamps over each door (left to right); the middle door is the fifth
{ const c = add(new THREE.CircleGeometry(3.4, 60), toon({ map: floorT, color: '#ffffff' }), 0, 0, 0, room, NC); c.rotation.x = -PI / 2; const k = add(new THREE.CircleGeometry(3.4, 60), MC.cei, 0, CEI, 0, room, NC); k.rotation.x = PI / 2; k.userData.nd = ndFront; const o = add(new THREE.PlaneGeometry(60, 60), lit('#0c1022'), 0, -0.02, 0, room, NC); o.rotation.x = -PI / 2;
  const lp = add(new THREE.RingGeometry(0.75, 1.05, 60), MC.lamp, 0, CEI - 0.02, 0, room, NC); lp.rotation.x = PI / 2; lp.userData.nd = ndFront; }
for (let i = -9; i <= 10; i++) { const a = i * SEGA, g = grp(room, RR * Math.sin(a), 0, -RR * Math.cos(a), -a), H2 = SW / 2;
  if (Math.abs(i) > 2) { plane(SW, CEI, 0, CEI / 2, 0, 0, g, MC.wall); plane(SW, 0.8, 0, 0.4, 0.008, 0, g, MC.low); plane(SW, 0.05, 0, 0.82, 0.02, 0, g, MC.steel); continue; }
  const s = new THREE.Shape(); s.moveTo(-H2, 0); s.lineTo(-H2, CEI); s.lineTo(H2, CEI); s.lineTo(H2, 0); s.lineTo(DW, 0); s.lineTo(DW, DH); s.lineTo(-DW, DH); s.lineTo(-DW, 0); s.closePath(); const sg = new THREE.ShapeGeometry(s), uv = sg.attributes.uv, p = sg.attributes.position; for (let q = 0; q < uv.count; q++) uv.setXY(q, p.getX(q) / SW + 0.5, p.getY(q) / CEI); const m = add(sg, MC.wall, 0, 0, 0, g, NC); m.userData.nd = ndFront;
  for (const e of [-1, 1]) add(box(0.07, DH + 0.06, 0.16), MC.frame, e * (DW + 0.03), DH / 2, 0, g, NC); add(box(2 * DW + 0.13, 0.08, 0.16), MC.frame, 0, DH + 0.03, 0, g, NC); add(box(2 * DW, 0.03, 0.3), MC.steelD, 0, 0.012, -0.08, g, NC);
  const d = grp(g, 0, 0, -0.07); add(box(2 * DW + 0.02, DH, 0.05), MC.door, 0, DH / 2, 0, d, NC); add(cyl(0.05, 0.05, 0.05, 16), MC.steelD, 0, 1.02, 0.04, d, NC).rotation.x = PI / 2;
  const day = plane(1.5, 2.6, 0, 1.15, -0.55, 0, g, MC.day); 
  const n = DOTS[i + 2], lm = lit('#ffffff'); add(box(0.74, 0.17, 0.05), MC.black, 0, DH + 0.18, 0.05, g, NC); for (let q = 0; q < n; q++) add(new THREE.SphereGeometry(0.056, 14, 10), lm, (q - (n - 1) / 2) * 0.135, DH + 0.18, 0.09, g, NC);
  const add_ = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ffc86a', opacity: 0, ...o }), bm = add(new THREE.PlaneGeometry(1.3, 3.8), add_({ map: beamT }), 0, 0.02 + 0.002 * (i + 2), 1.91, g, NC); bm.rotation.x = -PI / 2; bm.userData.ndSkip = true; const gl = add(new THREE.PlaneGeometry(2.3, 3.6), add_({ map: softT }), 0, 1.05, 0.14, g, NC); gl.userData.ndSkip = true; gl.renderOrder = 1;
  DOORS.push({ d, lm, bm, gl, day }); }
// ---------- the clock ----------
const clkC = document.createElement('canvas'); clkC.width = 640; clkC.height = 300; const clkT = new THREE.CanvasTexture(clkC); clkT.colorSpace = THREE.SRGBColorSpace; clkT.anisotropy = 4;
{ const g = grp(room, 0, 2.83, -RR + 0.2); add(box(1.62, 0.8, 0.16), MC.frame, 0, 0, 0, g, NC); add(box(1.5, 0.7, 0.02), MC.black, 0, 0, 0.082, g, NC); const s = add(new THREE.PlaneGeometry(1.42, 0.665), lit('#ffffff', { map: clkT }), 0, 0, 0.1, g, NC); s.userData.nd = ndFront; for (const x of [-0.5, 0.5]) add(cyl(0.03, 0.03, 0.4, 10), MC.steelD, x, 0.55, 0, g, NC); }
// ---------- the button on its stand, with a small plate of tiny letters ----------
const stand = grp(room), BY = 0.64; add(cyl(0.34, 0.38, 0.07, 30), MC.steelD, 0, 0.035, 0, stand); add(cyl(0.17, 0.22, 0.52, 26), MC.steel, 0, 0.32, 0, stand); add(cyl(0.36, 0.3, 0.09, 36), MC.yel, 0, BY - 0.05, 0, stand); add(cyl(0.3, 0.3, 0.05, 36), MC.frame, 0, BY + 0.01, 0, stand);
const btnMat = toon({ color: '#ff2a26', emissive: '#ff1a10', emissiveIntensity: 0.4 }), btn = add(new THREE.SphereGeometry(0.255, 34, 18, 0, 2 * PI, 0, PI / 2), btnMat, 0, BY + 0.03, 0, stand);
const plate = grp(stand, 0, 0.36, 0.235, 0); plate.rotation.x = -0.12; add(box(0.34, 0.27, 0.02), MC.frame, 0, 0, 0, plate, NC); add(new THREE.PlaneGeometry(0.3, 0.235), lit('#ffffff', { map: plateT }), 0, 0, 0.013, plate, NC);
const halo = add(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ff3a20', fog: false }), 0, BY + 0.12, 0, room, NC); halo.userData.ndSkip = true; halo.renderOrder = 1;
// ---------- lights ----------
const roomL = new THREE.PointLight('#ffd9a0', 0, 9, 1.0); scene.add(roomL);
// ---------- FX pools ----------
const mkPool = (n, geo, mat, o = 0) => { const m = new THREE.InstancedMesh(geo, mat, n); m.userData.ndSkip = true; m.frustumCulled = false; m.count = 0; m.renderOrder = o; scene.add(m); return m; };
const moteM = mkPool(90, new THREE.CircleGeometry(0.5, 8), new THREE.MeshBasicMaterial({ color: '#fff0b8', fog: false, transparent: true, opacity: 0.8 }), 5);
