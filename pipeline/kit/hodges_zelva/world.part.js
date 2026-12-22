// ---------- world ----------
// Hodges: small Alabama town on a November afternoon (TOWN, origin) with Ann's white wooden house, her living room (LR),
// a doctor's office that also serves as the lab (DR), a small courtroom (CT), the museum hall (MU) and a country road (CR).
// Set origins come from story.js. Plain paint only: NO logos, brand names, insignia or flags; the only text is the two number props ("8.5 lb", "$500").
const world = new THREE.Group(); scene.add(world);
const col = (c, o = {}) => toon({ color: c, ...o });
const lit = (c) => new THREE.MeshBasicMaterial({ color: c, fog: true });
const glow = (c, o = 0.12) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
const canvasTex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const repTex = (t, rx_, ry) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx_, ry); return t; };
const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
const waterU = { deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, glint: { value: new THREE.Color() } }; // template hook (no sea here)
const ndHide = [];
const hashW = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const mergeGeos = (items) => {
  const pos = [], nor = [];
  for (const [g0, m] of items) { const g = (g0.index ? g0.toNonIndexed() : g0.clone()); g.applyMatrix4(m); pos.push(g.attributes.position.array); nor.push(g.attributes.normal.array); }
  const n = pos.reduce((a, p) => a + p.length, 0), P_ = new Float32Array(n), N_ = new Float32Array(n); let k = 0;
  pos.forEach((p, i) => { P_.set(p, k); N_.set(nor[i], k); k += p.length; });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P_, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N_, 3)); return out;
};
const mtx = (x, y, z, rx_ = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx_, ry, rz)), new THREE.Vector3(sx, sy, sz));
const grp = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };

// ---------- painted textures ----------
const sidingTex = (base, line_) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = P.rng(3);
  for (let y = 0; y < h; y += 32) { g.fillStyle = line_; g.fillRect(0, y, w, 4); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, y + 4, w, 3); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(90,80,70,0.08)'; g.fillRect(r() * w, r() * h, 20 + r() * 40, 2); } });
const shingleTex = (base) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = P.rng(5);
  for (let y = 0; y < h; y += 24) for (let x = (y / 24) % 2 ? -16 : 0; x < w; x += 32) { g.fillStyle = `rgba(0,0,0,${0.06 + r() * 0.14})`; g.fillRect(x + 1, y + 1, 30, 22); g.fillStyle = 'rgba(20,12,10,0.6)'; g.fillRect(x, y + 21, 32, 3); g.fillRect(x, y, 2, 24); } });
const wallpaperTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e9d9b4'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 64) { g.fillStyle = '#dcc79a'; g.fillRect(x, 0, 22, h); g.fillStyle = '#c9a86e'; g.fillRect(x + 22, 0, 3, h); }
  for (let y = 16; y < h; y += 64) for (let x = 43; x < w; x += 64) { g.fillStyle = '#b8584a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + 6 * Math.cos(k * 1.256), y + 6 * Math.sin(k * 1.256), 4, 4, 0, 0, 7); g.fill(); } g.fillStyle = '#e8c86a'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); g.strokeStyle = '#6a8a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 8); g.quadraticCurveTo(x + 8, y + 22, x - 2, y + 34); g.stroke(); } });
const rugTex = canvasTex(512, 512, (g, w, h) => { const C = ['#8a3a2e', '#d9a45a', '#3e5a7a', '#c96a3a', '#efe0c0', '#6a2a24']; for (let i = 0; i < 12; i++) { g.fillStyle = C[i % C.length]; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - i * 20, h / 2 - i * 20, 0, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(30,20,20,0.35)'; g.lineWidth = 2; for (let i = 0; i < 24; i++) { g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - i * 10, h / 2 - i * 10, 0, 0, 7); g.stroke(); } });
const quiltTex = canvasTex(512, 512, (g, w, h) => { const C = ['#c0503a', '#e8c86a', '#5a7aa0', '#f2e6c8', '#7a9a5a', '#d98a8a', '#8a5a7a']; const r = P.rng(8);
  for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { g.fillStyle = C[Math.floor(r() * C.length)]; g.fillRect(x, y, 64, 64); if (r() < 0.5) { g.fillStyle = C[Math.floor(r() * C.length)]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 64, y + 64); g.lineTo(x, y + 64); g.fill(); } }
  g.strokeStyle = 'rgba(40,24,20,0.6)'; g.lineWidth = 3; for (let i = 0; i <= w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  g.setLineDash([6, 6]); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.5; for (let i = 8; i <= w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); } });
const grilleTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9a87a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,50,30,0.35)'; g.lineWidth = 2; for (let i = 0; i < w; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); }
  g.strokeStyle = '#5a3820'; g.lineWidth = 14; for (const x of [64, 128, 192]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } });
const tileTex = (a, b) => canvasTex(256, 256, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * 32, y * 32, 32, 32); } g.strokeStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } });
const paintingTex = (seed, pal) => canvasTex(256, 192, (g, w, h) => { const r = P.rng(seed); g.fillStyle = pal[0]; g.fillRect(0, 0, w, h); g.fillStyle = pal[1]; g.beginPath(); g.moveTo(0, h * 0.6); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * 0.55 - 30 * Math.sin(x * 0.02 + seed) * r()); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = pal[2]; g.fillRect(0, h * 0.78, w, h * 0.22); g.fillStyle = pal[3]; g.beginPath(); g.arc(w * 0.75, h * 0.25, 18, 0, 7); g.fill(); g.fillStyle = pal[4]; for (let i = 0; i < 3; i++) { const x = 30 + r() * (w - 60); g.fillRect(x, h * 0.45, 6, 40); g.beginPath(); g.arc(x + 3, h * 0.45, 20, 0, 7); g.fill(); } });
const roadTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4e4c4a'; g.fillRect(0, 0, w, h); const r = P.rng(4); for (let i = 0; i < 1600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(30,30,30,0.3)' : 'rgba(140,135,125,0.25)'; g.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3); }
  g.strokeStyle = 'rgba(25,25,25,0.4)'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(r() * w, r() * h); g.quadraticCurveTo(r() * w, r() * h, r() * w, r() * h); g.stroke(); } });
const dirtTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#a88660'; g.fillRect(0, 0, w, h); const r = P.rng(6); for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,60,40,0.25)' : 'rgba(220,190,150,0.25)'; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3, 0, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(90,60,40,0.35)'; g.lineWidth = 6; for (const y of [150, 360]) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + 6 * Math.sin(x * 0.05)); g.stroke(); } });
const fieldTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#9a8a5a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = y % 32 ? '#7a6a44' : '#b0a06a'; g.fillRect(0, y, w, 8); } const r = P.rng(2); for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(240,236,224,0.7)'; g.beginPath(); g.arc(r() * w, Math.floor(r() * 32) * 16 + 4, 2 + r() * 2, 0, 7); g.fill(); } });

const MC = {
  white: col('#f4efe4'), trim: col('#f8f6f0'), shutter: col('#3e6a52'), door: col('#8a3a2e'), doorB: col('#3e5a7a'), brick: col('#9a4a38'),
  porch: col('#c8b8a0'), step: col('#b8b0a4'), glass: lit('#9fc6de'), glassD: lit('#5a7a94'), curtain: col('#f2e2c0'),
  trunk: col('#5a4030'), leafA: col('#c8783a'), leafB: col('#a8502e'), leafC: col('#8a9a3e'), pine: col('#3e6a46'), bush: col('#5f7a42'),
  concrete: col('#c8c2b6'), curb: col('#a8a29a'), pole: col('#6a5240'), wire: col('#2a2624'), fence: col('#f4f1ea'), mail: col('#4a5a6a'),
  wood: col('#7a5434'), woodD: col('#4e3420'), woodL: col('#a8784a'), fabric: col('#5f7a5a'), fabricD: col('#4a6246'), brass: col('#c9a43a'),
  black: col('#202022'), grey: col('#8a8c8a'), paper: col('#f2ead2'), red: col('#a83a2e'), cream: col('#ece4d0'), green: col('#4e6a52'),
  plaster: col('#e6dcc4'), plasterB: col('#cfc2a4'), lath: col('#9a7a52'), rock: col('#252224'), rockL: col('#3a3638'), velvet: col('#8a2a32'),
  chrome: col('#d8dde2'), tyre: col('#1d1d20'), hay: col('#d9b85a'), barn: col('#9a3a2e'), mint: col('#cfe4d6'), steel: col('#9aa2aa'),
};
MC.siding = toon({ map: repTex(sidingTex('#f4f0e6', '#b8b0a0'), 2, 2) });
MC.sidingY = toon({ map: repTex(sidingTex('#f0dca0', '#b89a5a'), 2, 2) });
MC.sidingB = toon({ map: repTex(sidingTex('#b8cde0', '#7a90a8'), 2, 2) });
MC.sidingG = toon({ map: repTex(sidingTex('#c8dcc0', '#8aa080'), 2, 2) });
MC.sidingP = toon({ map: repTex(sidingTex('#ecc8c0', '#b08a80'), 2, 2) });
MC.shingle = toon({ map: repTex(shingleTex('#6a4a40'), 4, 3) });
MC.shingleG = toon({ map: repTex(shingleTex('#5a6a6a'), 4, 3) });
MC.grass = toon({ map: repTex(P.tex(P.grass(51)), 200, 200), color: '#b8b48a' });
MC.road = toon({ map: repTex(roadTex, 60, 2) });
MC.wallpaper = toon({ map: repTex(wallpaperTex, 4, 2) });
MC.plank = toon({ map: repTex(P.tex(P.planks(41)), 2, 2), color: '#c09a72' });
MC.rug = toon({ map: rugTex });
MC.quilt = toon({ map: quiltTex, side: THREE.DoubleSide });
MC.grille = toon({ map: grilleTex });
MC.tileW = toon({ map: repTex(tileTex('#e8e4da', '#9ab0a8'), 4, 4) });
MC.tileM = toon({ map: repTex(tileTex('#ece6da', '#c8b8a0'), 6, 6) });
MC.wallMint = toon({ map: repTex(P.tex(P.plaster(42, 120)), 2, 1), color: '#cfe0d4' });
MC.wallPanel = toon({ map: repTex(P.tex(P.planks(12)), 3, 1), color: '#8a5a38' });
MC.marble = toon({ map: repTex(P.tex(P.marble(10)), 3, 3) });
MC.wallMu = toon({ map: repTex(P.tex(P.plaster(18, 36)), 3, 1), color: '#e8dcc0' });
MC.dirt = toon({ map: repTex(dirtTex, 40, 2) });
MC.field = toon({ map: repTex(fieldTex, 20, 20) });
const winLit = lit('#ffd98a'), lampOn = lit('#fff1c4'), dialOn = lit('#ffb84a');

// ---------- sun-lit sky dressing: stars hidden, a pale day moon only if asked ----------
const stars = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 1 })); stars.visible = false; scene.add(stars); ndHide.push(stars);
const moon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })); moon.userData.ndSkip = true; scene.add(moon);

// ---------- props used in many sets ----------
const treeAt = (items, x, z, h, seed) => { const r = P.rng(seed);
  items.trunk.push([cyl(0.12 * h / 6, 0.22 * h / 6, h * 0.55, 6), mtx(x, h * 0.27, z)]);
  for (let k = 0; k < 4; k++) { const a = r() * 6.28, d = r() * h * 0.18, s = h * (0.2 + r() * 0.12); const key = ['leafA', 'leafB', 'leafC'][Math.floor(r() * 3)];
    items[key].push([new THREE.IcosahedronGeometry(s, 0), mtx(x + Math.cos(a) * d, h * (0.62 + r() * 0.2), z + Math.sin(a) * d, r(), r(), 0, 1, 0.85, 1)]); } };
const pineAt = (items, x, z, h) => { items.trunk.push([cyl(0.1, 0.18, h * 0.3, 6), mtx(x, h * 0.15, z)]); for (let k = 0; k < 3; k++) items.pine.push([new THREE.ConeGeometry(h * (0.28 - k * 0.07), h * 0.42, 8), mtx(x, h * (0.35 + k * 0.2), z)]); };
const flushTrees = (items, parent) => { for (const k of Object.keys(items)) if (items[k].length) add(mergeGeos(items[k]), MC[k], 0, 0, 0, parent); };
const carGlass = new THREE.MeshBasicMaterial({ color: '#7a9ab4', transparent: true, opacity: 0.3, depthWrite: false });
function makeCar(parent, x, z, ry, body, opts = {}) {   // a rounded 1950s sedan, plain paint, no badges, no plates text
  const c = grp(parent, x, 0, z, ry), M_ = col(body), top = opts.top ? col(opts.top) : M_;
  const prof = new THREE.Shape(); prof.moveTo(-2.5, 0.35); prof.lineTo(2.45, 0.35); prof.quadraticCurveTo(2.65, 0.4, 2.6, 0.75); prof.lineTo(2.4, 0.95); prof.lineTo(1.0, 1.0); prof.lineTo(-1.7, 1.0); prof.quadraticCurveTo(-2.55, 0.95, -2.6, 0.7); prof.lineTo(-2.5, 0.35);
  const bg = new THREE.ExtrudeGeometry(prof, { depth: 1.9, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 }); bg.translate(0, 0, -0.95); add(bg, M_, 0, 0, 0, c);
  const cab = new THREE.Shape(); cab.moveTo(-1.5, 0); cab.lineTo(0.95, 0); cab.quadraticCurveTo(0.6, 0.6, 0.2, 0.62); cab.lineTo(-1.0, 0.62); cab.quadraticCurveTo(-1.45, 0.55, -1.5, 0);
  // hollow cabin: roof slab + pillars, so whoever drives can be seen through the side glass
  if (!opts.open) { add(box(1.45, 0.08, 1.82), top, -0.4, 1.6, 0, c); for (const s of [-1, 1]) { add(box(0.07, 0.62, 0.07), top, 0.72, 1.3, s * 0.9, c).rotation.z = 0.75; add(box(0.07, 0.62, 0.07), top, -1.32, 1.3, s * 0.9, c).rotation.z = -0.8; add(box(0.07, 0.55, 0.07), top, -0.3, 1.3, s * 0.9, c); }
  for (const s of [-1, 1]) { add(box(2.1, 0.42, 0.02), carGlass, -0.3, 1.3, s * 0.93, c, { cast: false }).userData.ndSkip = true; }
  add(box(0.02, 0.45, 1.5), MC.glassD, 0.78, 1.28, 0, c, { cast: false }).rotation.z = 0.75; add(box(0.02, 0.45, 1.5), MC.glassD, -1.4, 1.28, 0, c, { cast: false }).rotation.z = -0.8; }
  else { add(box(0.02, 0.3, 1.5), MC.glassD, 0.95, 1.15, 0, c, { cast: false }).rotation.z = 0.6; add(box(1.6, 0.12, 1.6), col('#8a5a3a'), -0.6, 1.02, 0, c); }   // open top (convertible): windscreen + seat back
  for (const [wx, wz] of [[1.6, 0.9], [-1.6, 0.9], [1.6, -0.9], [-1.6, -0.9]]) { const w = add(cyl(0.36, 0.36, 0.26, 16), MC.tyre, wx, 0.36, wz * 1.02, c); w.rotation.x = Math.PI / 2; add(cyl(0.18, 0.18, 0.28, 12), MC.chrome, wx, 0.36, wz * 1.03, c).rotation.x = Math.PI / 2; }
  for (const s of [-1, 1]) { add(box(0.12, 0.14, 2.1), MC.chrome, s * 2.68, 0.42, 0, c); add(cyl(0.11, 0.11, 0.06, 12), lampOn, s > 0 ? 2.69 : -2.69, 0.75, 0.7, c, { cast: false }).rotation.z = Math.PI / 2; add(cyl(0.11, 0.11, 0.06, 12), s > 0 ? lampOn : MC.red, s > 0 ? 2.69 : -2.69, 0.75, -0.7, c, { cast: false }).rotation.z = Math.PI / 2; }
  add(box(0.04, 0.3, 1.2), MC.chrome, 2.7, 0.62, 0, c);   // grille bars
  if (opts.light) { add(cyl(0.12, 0.14, 0.2, 10), lit('#ff3a2a'), -0.3, 1.72, 0, c); }
  c.userData.wheels = c.children.filter((m) => m.geometry && m.geometry.type === 'CylinderGeometry' && m.material === MC.tyre);
  return c;
}
const rockGeo = (() => { const g = new THREE.IcosahedronGeometry(1, 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const k = 1 + 0.18 * Math.sin(v.x * 4.1 + v.y * 2.3) + 0.12 * Math.cos(v.z * 5.3 - v.x * 1.7); p.setXYZ(i, v.x * k * 1.15, v.y * k * 0.85, v.z * k); } g.computeVertexNormals(); return g; })();

// ---------- TOWN (origin): Ann's white wooden house, street, neighbours, trees, poles, water tower ----------
const town = grp(world, ...TOWN);
add(new THREE.PlaneGeometry(2000, 2000), MC.grass, 0, 0, 0, town, { cast: false }).rotation.x = -Math.PI / 2;
add(box(400, 0.04, 7), MC.road, 0, 0.02, 12, town, { cast: false });
for (const z of [7.6, 16.4]) { add(box(400, 0.06, 1.6), MC.concrete, 0, 0.04, z, town, { cast: false }); add(box(400, 0.14, 0.18), MC.curb, 0, 0.07, z + (z < 12 ? 0.85 : -0.85), town); }
add(box(1.2, 0.05, 4), MC.concrete, 0.6, 0.03, 5, town, { cast: false });   // front path
function makeHouse(parent, x, z, ry, mat, roofM, opts = {}) {
  const h = grp(parent, x, 0, z, ry), W_ = opts.w || 9, D = opts.d || 7, HW = 3, RH = 2.2, th = Math.atan(RH / (D / 2)), sl = Math.hypot(RH, D / 2) + 0.5;
  add(tbox(W_, HW, D, 2), mat, 0, HW / 2, 0, h);
  add(box(W_ + 0.3, 0.4, D + 0.3), MC.brick, 0, 0.2, 0, h);
  const gab = new THREE.Shape(); gab.moveTo(-D / 2, 0); gab.lineTo(D / 2, 0); gab.lineTo(0, RH); gab.lineTo(-D / 2, 0);
  for (const s of [-1, 1]) { const gg = new THREE.ExtrudeGeometry(gab, { depth: 0.1, bevelEnabled: false }); const m = add(gg, mat, s * W_ / 2 - (s > 0 ? 0.1 : 0), HW, 0, h); m.rotation.y = Math.PI / 2 * (s > 0 ? 1 : 1); m.position.x = s * W_ / 2 + (s > 0 ? 0 : 0.1) - 0.05; }
  const front = add(box(W_ + 0.8, 0.16, sl), roofM, 0, HW + RH / 2 + 0.05, D / 4 + 0.12, h); front.rotation.x = th;
  const back = add(box(W_ + 0.8, 0.16, sl), roofM, 0, HW + RH / 2 + 0.05, -D / 4 - 0.12, h); back.rotation.x = -th;
  add(box(W_ + 0.85, 0.14, 0.2), MC.trim, 0, HW + RH + 0.1, 0, h);
  add(tbox(0.7, 2.0, 0.7, 1), MC.brick, -W_ / 2 + 1.6, HW + RH, -0.8, h);
  // windows with shutters and curtains, front door
  for (const wx of opts.wins || [-2.8, 2.8]) { add(box(1.2, 1.4, 0.06), MC.glass, wx, 1.7, D / 2 + 0.02, h, { cast: false }); add(box(1.36, 1.56, 0.05), MC.trim, wx, 1.7, D / 2 + 0.005, h);
    add(box(1.16, 0.06, 0.04), MC.trim, wx, 1.7, D / 2 + 0.06, h); add(box(0.06, 1.36, 0.04), MC.trim, wx, 1.7, D / 2 + 0.06, h);
    for (const s of [-1, 1]) { add(box(0.4, 1.5, 0.06), MC.shutter, wx + s * 0.9, 1.7, D / 2 + 0.03, h); add(box(0.3, 1.2, 0.02), MC.curtain, wx + s * 0.42, 1.75, D / 2 - 0.02, h, { cast: false }); } }
  add(box(1.0, 2.1, 0.08), opts.door || MC.door, 0.6, 1.05 + 0.2, D / 2 + 0.03, h); add(new THREE.SphereGeometry(0.05, 8, 6), MC.brass, 0.95, 1.25, D / 2 + 0.1, h);
  if (opts.porch) { add(box(W_ * 0.7, 0.3, 1.8), MC.porch, 0.6, 0.15, D / 2 + 0.9, h); for (let i = 0; i < 2; i++) add(box(1.4, 0.15, 0.3), MC.step, 0.6, 0.075 + i * 0.15 - 0.075, D / 2 + 1.95 - i * 0.3 + 0.3, h);
    add(box(W_ * 0.7 + 0.2, 0.14, 2.0), roofM, 0.6, 2.75, D / 2 + 0.95, h).rotation.x = 0.12;
    for (const px of [-2.2, 3.4]) add(box(0.14, 2.45, 0.14), MC.trim, px + 0.6 - 0.6, 1.5, D / 2 + 1.7, h);
    for (let i = 0; i < 11; i++) add(box(0.05, 0.6, 0.05), MC.trim, -2.2 + i * 0.22, 0.6, D / 2 + 1.72, h); add(box(2.4, 0.06, 0.08), MC.trim, -1.1, 0.92, D / 2 + 1.72, h);
    add(box(0.5, 0.45, 0.5), MC.wood, 2.8, 0.52, D / 2 + 0.6, h); add(cyl(0.18, 0.14, 0.3, 10), col('#b85a3a'), 2.8, 0.9, D / 2 + 0.6, h); add(new THREE.IcosahedronGeometry(0.28, 0), MC.leafC, 2.8, 1.2, D / 2 + 0.6, h); }
  h.userData.front = front; return h;
}
const annH = makeHouse(town, 0, 0, 0, MC.siding, MC.shingle, { porch: true });
// the hole in the front roof slope (shown from the crash on): a dark ragged opening + broken shingles
const roofHole = new THREE.Group(); annH.userData.front.add(roofHole); roofHole.position.set(-1.4, 0.09, -0.6);
{ const hs = new THREE.Shape(); for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.283, r = 0.55 * (1 + 0.25 * Math.sin(i * 2.3)); (i ? hs.lineTo : hs.moveTo).call(hs, Math.cos(a) * r, Math.sin(a) * r * 0.8); }
  const hm = add(new THREE.ShapeGeometry(hs), lit('#120c0a'), 0, 0, 0, roofHole, { cast: false }); hm.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; const s = add(box(0.3, 0.04, 0.14), MC.lath, Math.cos(a) * 0.62, 0.04, Math.sin(a) * 0.5, roofHole); s.rotation.set(0.3 * hashW(i), a, 0.5 * (hashW(i + 3) - 0.5)); } }
roofHole.visible = false;
// neighbours, both sides of the street, with lit-less windows (afternoon)
const nb = [[-15, 0, 0, MC.sidingY, MC.shingleG], [15, 0, 0, MC.sidingB, MC.shingle], [-30, 0, 0, MC.sidingP, MC.shingle], [30, 0, 0, MC.sidingG, MC.shingleG], [-45, 0, 0, MC.siding, MC.shingleG], [45, 0, 0, MC.sidingY, MC.shingle],
  [-22, 24, Math.PI, MC.sidingG, MC.shingle], [-7, 24, Math.PI, MC.sidingP, MC.shingleG], [8, 24, Math.PI, MC.siding, MC.shingle], [23, 24, Math.PI, MC.sidingB, MC.shingleG], [38, 24, Math.PI, MC.sidingY, MC.shingle], [-37, 24, Math.PI, MC.sidingB, MC.shingle]];
for (const [x, z, ry, m, rm] of nb) makeHouse(town, x, z, ry, m, rm, { porch: Math.abs(x) < 20, door: hashW(x) < 0.5 ? MC.doorB : MC.door });
{ const T_ = { trunk: [], leafA: [], leafB: [], leafC: [], pine: [] }; const r = P.rng(21);
  for (const [x, z, h] of [[-6.5, 4.5, 7], [7.5, -1, 8], [-8, -6, 9], [11, 5.5, 6], [-21, 5, 7], [21, 4, 8], [-36, 5, 7], [36, -5, 9], [3, 19.5, 6], [-14, 19, 7], [17, 19, 8], [31, 19.5, 6]]) treeAt(T_, x, z, h, Math.round(x * 7 + z));
  for (let i = 0; i < 70; i++) { const x = -200 + r() * 400, z = -30 - r() * 120; if (r() < 0.5) treeAt(T_, x, z, 8 + r() * 8, i); else pineAt(T_, x, z, 10 + r() * 10); }
  for (let i = 0; i < 50; i++) { const x = -200 + r() * 400, z = 40 + r() * 120; if (r() < 0.5) treeAt(T_, x, z, 8 + r() * 8, i + 100); else pineAt(T_, x, z, 10 + r() * 10); }
  flushTrees(T_, town); }
// bushes by the houses
{ const B = []; for (const hx of [0, -15, 15, -30, 30]) for (const dx of [-3.8, -2, 2.5, 4]) B.push([new THREE.IcosahedronGeometry(0.55, 0), mtx(hx + dx, 0.4, 3.9, 0, dx, 0, 1, 0.75, 1)]); add(mergeGeos(B), MC.bush, 0, 0, 0, town); }
// picket fence along the front yards, with a gate gap at the path
{ const F = []; for (let x = -52; x < 52; x += 0.32) { if (Math.abs(x - 0.6) < 0.8 || Math.abs(x + 14.4) < 0.8 || Math.abs(x - 15.6) < 0.8) continue; F.push([box(0.08, 0.8, 0.04), mtx(x, 0.4, 6.7)]); }
  F.push([box(104, 0.08, 0.04), mtx(0, 0.55, 6.72)]); F.push([box(104, 0.08, 0.04), mtx(0, 0.25, 6.72)]); add(mergeGeos(F), MC.fence, 0, 0, 0, town); }
// mailbox (no name), power poles and wires, a street lamp
{ const mb = grp(town, 3.7, 0, 7.0); add(box(0.08, 1.1, 0.08), MC.wood, 0, 0.55, 0, mb); add(box(0.25, 0.25, 0.45), MC.mail, 0, 1.2, 0, mb); add(box(0.03, 0.18, 0.06), MC.red, 0.14, 1.32, 0.1, mb);
  for (let x = -60; x <= 60; x += 20) { const p = grp(town, x + 5, 0, 8.3); add(cyl(0.12, 0.16, 9, 8), MC.pole, 0, 4.5, 0, p); add(box(0.12, 0.12, 2.2), MC.pole, 0, 8.4, 0, p); for (const s of [-0.9, 0.9]) add(cyl(0.05, 0.05, 0.18, 6), MC.cream, 0, 8.55, s, p); }
  for (const s of [-0.9, 0.9]) { const w = add(cyl(0.015, 0.015, 120, 4), MC.wire, 0, 8.6, 8.3 + s, town, { cast: false }); w.rotation.z = Math.PI / 2; } }
// water tower (plain tank, no letters) and a church-less skyline: grain elevator far away
{ const wt = grp(town, -70, 0, -90); for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) add(cyl(0.2, 0.25, 22, 6), MC.grey, a, 11, b, wt); add(cyl(6, 6, 6, 20), col('#b8c2c8'), 0, 25, 0, wt); add(new THREE.ConeGeometry(6.4, 2.5, 20), col('#9aa4aa'), 0, 29.2, 0, wt);
  const ge = grp(town, 90, 0, -140); add(tbox(14, 30, 10, 4), col('#c8beae'), 0, 15, 0, ge); for (let i = 0; i < 4; i++) add(cyl(3, 3, 26, 16), col('#d8d0c0'), -9 + i * 6, 13, 8, ge);
  // far hills
  const r = P.rng(7); for (let i = 0; i < 14; i++) { const a = -2.6 + i * 0.4 + r() * 0.2, d = 420 + r() * 160; add(new THREE.SphereGeometry(90 + r() * 70, 14, 8, 0, 6.3, 0, 1.4), col(i % 2 ? '#7a8a62' : '#6a7a5a'), Math.sin(a) * d, -40, -Math.cos(a) * d, town, { cast: false }).scale.y = 0.45; } }
// parked cars along the street (plain), the police car and the official car arrive later
const parked = [makeCar(town, 12, 9.6, 0, '#6a9a8a', { top: '#f0ece0' }), makeCar(town, 22, 14.6, Math.PI, '#c0503a', { top: '#f0e6d0' }), makeCar(town, -27, 14.6, Math.PI, '#e8c86a')];
const policeCar = makeCar(town, -6, 9.6, 0.05, '#1a1a1e', { top: '#f2f0ea', light: true });
const offCar = makeCar(town, 7.5, 9.7, -0.04, '#4a5a4a');
const passCar = makeCar(town, -40, 13.8, Math.PI, '#d98a6a', { top: '#f4eee0' });
// the question board (end): plain board with a big question mark and a black rock (no words)
const qcard = grp(town, -2.8, 1.75, 5.6);
{ const qt = canvasTex(800, 1000, (g, w, h) => { g.fillStyle = '#f3e7c8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#141012'; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, h - 22);
    g.fillStyle = '#eec10c'; g.lineWidth = 18; g.font = '900 520px Arial Black, Arial'; g.textAlign = 'center'; g.strokeText('?', w / 2, 560); g.fillText('?', w / 2, 560);
    g.fillStyle = '#2a2628'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = 120 * (1 + 0.15 * Math.sin(i * 2.7)); g.lineTo(w / 2 + Math.cos(a) * r * 1.2, 800 + Math.sin(a) * r * 0.8); } g.closePath(); g.fill(); g.lineWidth = 12; g.stroke();
    g.fillStyle = '#151214'; for (const [dx, dy] of [[30, 20], [-50, 30], [60, -40]]) { g.beginPath(); g.arc(w / 2 + dx, 800 + dy, 14, 0, 7); g.fill(); } });
  add(box(1.8, 2.25, 0.08), MC.woodD, 0, 0, -0.05, qcard); add(new THREE.PlaneGeometry(1.6, 2.0), toon({ map: qt }), 0, 0, 0.0, qcard, { cast: false });
  for (const s of [-1, 1]) add(cyl(0.05, 0.05, 2.6, 6), MC.woodD, s * 0.75, -0.6, -0.1, qcard); }

// ---------- the fireball: bright head, glow, a long tapered tail (additive), placed per frame ----------
const fireball = new THREE.Group(); world.add(fireball);
const fbHead = add(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false }), 0, 0, 0, fireball, { cast: false }); fbHead.userData.ndSkip = true;
const glowTex = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.25, 'rgba(255,200,90,0.8)'); gr.addColorStop(0.6, 'rgba(255,120,40,0.25)'); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
const fbGlow = add(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), 0, 0, 0, fireball, { cast: false }); fbGlow.userData.ndSkip = true;
const tailTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(1, 'rgba(255,90,30,0)'); gr.addColorStop(0.4, 'rgba(255,150,60,0.55)'); gr.addColorStop(0.08, 'rgba(255,230,160,0.95)'); gr.addColorStop(0, 'rgba(255,255,230,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const tailGeo = cyl(1, 0.02, 1, 16, 1); tailGeo.translate(0, -0.5, 0);
const fbTail = add(tailGeo, new THREE.MeshBasicMaterial({ map: tailTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }), 0, 0, 0, fireball, { cast: false }); fbTail.userData.ndSkip = true;
fireball.visible = false;

// ---------- LR: Ann's living room (open towards +z). Couch on the back wall, big console radio left, hole above ---------
const lr = grp(world, ...LR);
const HOLE = [-1.15, -1.75]; // x, z of the hole in the ceiling (above the radio's right edge)
{ const W_ = 6.6, D = 5.2, H_ = 2.8;
  add(box(W_, 0.12, D), MC.plank, 0, -0.06, 0, lr, { cast: false });
  add(box(W_, H_, 0.12), MC.wallpaper, 0, H_ / 2, -D / 2, lr); for (const s of [-1, 1]) add(box(0.12, H_, D), MC.wallpaper, s * W_ / 2, H_ / 2, 0, lr);
  for (const [w, s] of [[W_, 0]]) { add(box(w, 0.14, 0.05), MC.woodD, 0, 0.07, -D / 2 + 0.08, lr); add(box(w, 0.08, 0.05), MC.trim, 0, H_ - 0.05, -D / 2 + 0.08, lr); }
  for (const s of [-1, 1]) add(box(0.05, 0.14, D), MC.woodD, s * (W_ / 2 - 0.08), 0.07, 0, lr);
  // ceiling: four slabs around the hole + a patch that covers it before the crash
  const hx = HOLE[0], hz = HOLE[1], hr = 0.5;
  const ceil = (x0, x1, z0, z1) => add(box(x1 - x0, 0.1, z1 - z0), MC.plaster, (x0 + x1) / 2, H_ + 0.05, (z0 + z1) / 2, lr, { cast: false });
  ceil(-W_ / 2, hx - hr, -D / 2, D / 2); ceil(hx + hr, W_ / 2, -D / 2, D / 2); ceil(hx - hr, hx + hr, -D / 2, hz - hr); ceil(hx - hr, hx + hr, hz + hr, D / 2);
  lr.userData.patch = add(box(2 * hr, 0.1, 2 * hr), MC.plaster, hx, H_ + 0.05, hz, lr, { cast: false });
  // ragged plaster + lath edge of the hole
  const rag = grp(lr, hx, H_, hz); lr.userData.rag = rag;
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; const m = add(box(0.26, 0.05, 0.12), i % 3 ? MC.plasterB : MC.lath, Math.cos(a) * 0.46, -0.02 - 0.06 * hashW(i), Math.sin(a) * 0.46, rag); m.rotation.set(0.4 * (hashW(i) - 0.5), -a, 0.6 * (hashW(i + 5) - 0.5)); }
  // attic + roof deck with the same hole (for the top-down look) and grass around
  for (let x = -3; x <= 3; x += 0.6) if (Math.abs(x - hx) > 0.56) add(box(0.06, 0.2, D), MC.lath, x, H_ + 0.2, 0, lr);
  const RY = 3.6; const deck = (x0, x1, z0, z1) => add(box(x1 - x0, 0.16, z1 - z0), MC.shingle, (x0 + x1) / 2, RY, (z0 + z1) / 2, lr, { cast: false });
  deck(-W_ / 2 - 0.5, hx - hr, -D / 2 - 0.5, D / 2 + 0.3); deck(hx + hr, W_ / 2 + 0.5, -D / 2 - 0.5, D / 2 + 0.3); deck(hx - hr, hx + hr, -D / 2 - 0.5, hz - hr); deck(hx - hr, hx + hr, hz + hr, D / 2 + 0.3);
  lr.userData.patch2 = add(box(2 * hr, 0.16, 2 * hr), MC.shingle, hx, RY, hz, lr, { cast: false });
  const rag2 = grp(lr, hx, RY + 0.08, hz); lr.userData.rag2 = rag2; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; const m = add(box(0.3, 0.05, 0.14), MC.lath, Math.cos(a) * 0.5, 0.02, Math.sin(a) * 0.5, rag2); m.rotation.set(0.5 * (hashW(i) - 0.5), -a, 0.5 * (hashW(i + 2) - 0.5)); }
  add(new THREE.PlaneGeometry(80, 80), MC.grass, 0, -0.1, 0, lr, { cast: false }).rotation.x = -Math.PI / 2;
  { const T_ = { trunk: [], leafA: [], leafB: [], leafC: [], pine: [] }; for (const [x, z, h] of [[-7, -4, 8], [6.5, -5, 9], [-8, 4, 7], [8, 3, 7]]) treeAt(T_, x, z, h, x * 3 + z); flushTrees(T_, lr); }
  // window on the left wall, curtains, afternoon outside (painted)
  const outTex = canvasTex(512, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ab8e0'); gr.addColorStop(0.6, '#cfe0ec'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#8a9a5a'; g.fillRect(0, h * 0.7, w, h * 0.3);
    g.fillStyle = '#c8783a'; g.beginPath(); g.arc(w * 0.3, h * 0.45, 80, 0, 7); g.fill(); g.fillStyle = '#a8502e'; g.beginPath(); g.arc(w * 0.42, h * 0.5, 60, 0, 7); g.fill(); g.fillStyle = '#5a4030'; g.fillRect(w * 0.33, h * 0.55, 18, 120); g.fillStyle = '#f4efe4'; g.fillRect(w * 0.65, h * 0.35, 200, 140); g.fillStyle = '#6a4a40'; g.beginPath(); g.moveTo(w * 0.62, h * 0.36); g.lineTo(w * 0.84, h * 0.12); g.lineTo(w * 1.05, h * 0.36); g.fill(); });
  const win = grp(lr, -W_ / 2 + 0.07, 1.6, 0.2); win.rotation.y = Math.PI / 2;
  add(new THREE.PlaneGeometry(1.4, 1.3), new THREE.MeshBasicMaterial({ map: outTex, fog: false }), 0, 0, 0.0, win, { cast: false });
  add(box(1.55, 0.1, 0.1), MC.trim, 0, 0.7, 0.04, win); add(box(1.55, 0.12, 0.16), MC.trim, 0, -0.7, 0.06, win); for (const s of [-1, 1]) add(box(0.08, 1.4, 0.1), MC.trim, s * 0.74, 0, 0.04, win); add(box(0.05, 1.3, 0.05), MC.trim, 0, 0, 0.05, win);
  for (const s of [-1, 1]) { const ct = add(box(0.5, 1.9, 0.05), MC.curtain, s * 0.95, -0.1, 0.12, win); ct.scale.x = 1; } add(box(2.4, 0.05, 0.05), MC.brass, 0, 0.92, 0.14, win);
  // couch with arms and cushions
  const couch = grp(lr, 0.25, 0, -1.85);
  add(tbox(2.6, 0.32, 0.85, 1), MC.fabric, 0, 0.28, 0, couch); add(tbox(2.6, 0.62, 0.22, 1), MC.fabric, 0, 0.72, -0.35, couch);
  for (const s of [-1, 1]) { add(tbox(0.22, 0.58, 0.85, 1), MC.fabricD, s * 1.36, 0.42, 0, couch); add(cyl(0.13, 0.13, 0.85, 12), MC.fabricD, s * 1.36, 0.72, 0, couch).rotation.x = Math.PI / 2; }
  for (const x of [-0.65, 0.65]) add(tbox(1.25, 0.12, 0.75, 1), MC.fabricD, x, 0.5, 0.04, couch);
  for (const y of [0.04]) for (const x of [-1.2, 1.2]) add(cyl(0.04, 0.03, 0.12, 6), MC.woodD, x, y + 0.02, 0.35, couch);
  add(new THREE.SphereGeometry(0.22, 12, 8), col('#e8c86a'), 1.28, 0.62, 0.05, couch).scale.set(0.9, 0.55, 0.6);   // pillow under her head
  // quilt over her (shaped per frame in story via W.quilt)
  const qg = new THREE.CylinderGeometry(1, 1, 1, 20, 1, false, 0, Math.PI); qg.rotateZ(Math.PI / 2); // half tube along x, open side down
  const quilt = add(qg, MC.quilt, 0, 0, 0, lr); lr.userData.quilt = quilt; quilt.visible = false;
  // the big wooden console radio (left of the couch): speaker cloth, glowing dial, knobs; dent after the hit
  const radio = grp(lr, -1.75, 0, -2.0); lr.userData.radio = radio;
  add(tbox(1.0, 1.05, 0.5, 1), MC.wood, 0, 0.6, 0, radio); add(box(1.06, 0.06, 0.56), MC.woodD, 0, 1.14, 0, radio); for (const s of [-1, 1]) add(box(0.06, 0.08, 0.06), MC.woodD, s * 0.42, 0.04, 0.2, radio);
  add(box(0.7, 0.5, 0.02), MC.grille, 0, 0.45, 0.26, radio, { cast: false }); add(box(0.78, 0.04, 0.03), MC.woodD, 0, 0.73, 0.26, radio);
  const dial = add(cyl(0.12, 0.12, 0.02, 24), dialOn, -0.12, 0.88, 0.26, radio, { cast: false }); dial.rotation.x = Math.PI / 2; radio.userData.dial = dial;
  add(cyl(0.13, 0.13, 0.01, 24), MC.brass, -0.12, 0.88, 0.255, radio).rotation.x = Math.PI / 2;
  for (const x of [0.15, 0.3]) add(cyl(0.04, 0.04, 0.05, 10), MC.woodD, x, 0.88, 0.27, radio).rotation.x = Math.PI / 2;
  const dent = add(new THREE.CircleGeometry(0.12, 12), lit('#2a1810'), 0.3, 1.175, 0.05, radio, { cast: false }); dent.rotation.x = -Math.PI / 2; dent.scale.set(1.3, 0.8, 1); radio.userData.dent = dent; dent.visible = false;
  add(cyl(0.06, 0.08, 0.2, 10), col('#3e6a8a'), -0.3, 1.27, 0.05, radio); add(new THREE.SphereGeometry(0.1, 8, 6), MC.leafB, -0.3, 1.43, 0.05, radio);   // vase with dried flowers
  // side table + lamp (warm practical) right of the couch
  const st = grp(lr, 1.95, 0, -1.9); add(box(0.5, 0.05, 0.5), MC.woodL, 0, 0.6, 0, st); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) add(box(0.04, 0.6, 0.04), MC.woodD, a, 0.3, b, st);
  add(cyl(0.08, 0.12, 0.35, 12), col('#c8a87a'), 0, 0.8, 0, st); add(new THREE.ConeGeometry(0.28, 0.3, 16, 1, true), col('#f2e2c0', { side: THREE.DoubleSide }), 0, 1.12, 0, st); add(new THREE.SphereGeometry(0.06, 8, 6), lampOn, 0, 1.05, 0, st, { cast: false });
  // coffee table with magazines (blank) and a cup; rug
  const ctb = grp(lr, 0.3, 0, -0.55); add(tbox(1.1, 0.05, 0.55, 1), MC.woodL, 0, 0.42, 0, ctb); for (const [a, b] of [[-0.48, -0.22], [0.48, -0.22], [-0.48, 0.22], [0.48, 0.22]]) add(box(0.04, 0.42, 0.04), MC.woodD, a, 0.21, b, ctb);
  add(box(0.3, 0.02, 0.4), col('#d9a45a'), -0.25, 0.46, 0, ctb).rotation.y = 0.2; add(box(0.3, 0.02, 0.4), col('#7aa0c0'), -0.2, 0.475, 0.03, ctb).rotation.y = -0.1; add(cyl(0.05, 0.04, 0.08, 12), MC.cream, 0.3, 0.49, 0.05, ctb);
  const rug = add(new THREE.CircleGeometry(1, 40), MC.rug, 0.3, 0.012, -0.6, lr, { cast: false }); rug.rotation.x = -Math.PI / 2; rug.scale.set(2.0, 1.25, 1);
  // framed pictures above the couch, wall clock, a door on the right, an armchair, a floor lamp
  const frame = (x, y, z, w, h, tex, ry = 0) => { const f = grp(lr, x, y, z, ry); add(box(w + 0.12, h + 0.12, 0.04), MC.woodD, 0, 0, 0, f); add(new THREE.PlaneGeometry(w, h), toon({ map: tex }), 0, 0, 0.025, f, { cast: false }); };
  frame(-0.35, 1.85, -D / 2 + 0.08, 0.7, 0.5, paintingTex(3, ['#a8c8e0', '#7a9a5a', '#5a7a42', '#f2d06a', '#3e5a32']));
  frame(0.75, 1.9, -D / 2 + 0.08, 0.45, 0.6, paintingTex(7, ['#f0c8a0', '#c8783a', '#8a5a3a', '#fff0c8', '#4a3a2a']));
  frame(W_ / 2 - 0.08, 1.7, -0.6, 0.6, 0.45, paintingTex(11, ['#c8d8e8', '#8aa0b8', '#5a6a7a', '#ffffff', '#3a4a5a']), -Math.PI / 2);
  const clk = grp(lr, 2.05, 2.25, -D / 2 + 0.08); add(cyl(0.2, 0.2, 0.06, 24), MC.woodD, 0, 0, 0, clk).rotation.x = Math.PI / 2; add(new THREE.CircleGeometry(0.17, 24), MC.cream, 0, 0, 0.04, clk, { cast: false });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; add(box(0.015, 0.035, 0.01), MC.black, Math.sin(a) * 0.14, Math.cos(a) * 0.14, 0.045, clk, { cast: false }).rotation.z = -a; }
  const hh = add(box(0.02, 0.1, 0.01), MC.black, 0, 0, 0.05, clk, { cast: false }); hh.geometry.translate(0, 0.045, 0); const mh = add(box(0.014, 0.15, 0.01), MC.black, 0, 0, 0.055, clk, { cast: false }); mh.geometry.translate(0, 0.07, 0);
  const sh = add(box(0.006, 0.15, 0.01), MC.red, 0, 0, 0.06, clk, { cast: false }); sh.geometry.translate(0, 0.06, 0); lr.userData.clock = [hh, mh, sh];
  add(box(0.06, 2.1, 0.95), MC.door, W_ / 2 - 0.08, 1.05, 1.2, lr); add(new THREE.SphereGeometry(0.04, 8, 6), MC.brass, W_ / 2 - 0.14, 1.0, 0.85, lr);
  const ac = grp(lr, 2.3, 0, 0.2, -0.7); add(tbox(0.8, 0.4, 0.8, 1), col('#b8583a'), 0, 0.3, 0, ac); add(tbox(0.8, 0.6, 0.2, 1), col('#a84a30'), 0, 0.7, -0.35, ac); for (const s of [-1, 1]) add(tbox(0.16, 0.3, 0.8, 1), col('#a84a30'), s * 0.4, 0.55, 0, ac);
  const fl = grp(lr, -2.7, 0, -1.9); add(cyl(0.15, 0.18, 0.04, 12), MC.brass, 0, 0.02, 0, fl); add(cyl(0.02, 0.02, 1.5, 6), MC.brass, 0, 0.77, 0, fl); add(new THREE.ConeGeometry(0.25, 0.28, 14, 1, true), col('#f2e2c0', { side: THREE.DoubleSide }), 0, 1.6, 0, fl);
  // ceiling light fixture
  add(new THREE.SphereGeometry(0.18, 12, 8, 0, 6.3, 0, 1.6), col('#f2ead2'), 1.0, H_ - 0.02, -0.3, lr, { cast: false });
}
// debris (shown after the crash): plaster lumps, lath splinters, a dust layer on the rug
const debris = grp(lr, 0, 0, 0);
{ const r = P.rng(33); for (let i = 0; i < 26; i++) { const x = HOLE[0] + (r() - 0.3) * 2.2, z = HOLE[1] + 0.3 + r() * 1.5; const s = 0.04 + r() * 0.08; const m = add(i % 4 ? new THREE.DodecahedronGeometry(s, 0) : box(0.3, 0.02, 0.05), i % 4 ? MC.plaster : MC.lath, x, s * 0.5, z, debris); m.rotation.set(r() * 3, r() * 3, r() * 3); }
  const dl = add(new THREE.CircleGeometry(1, 24), toon({ color: '#ddd4c0', transparent: true, opacity: 0.55 }), HOLE[0] + 0.5, 0.02, HOLE[1] + 0.9, debris, { cast: false }); dl.rotation.x = -Math.PI / 2; dl.scale.set(1.6, 1.0, 1); }
debris.visible = false;
// the meteorite (one mesh, moved by the story; it is in the room, on the doctor's/lab tray, in the museum case)
const rock = add(rockGeo, MC.rock, 0, 0, 0, world); rock.scale.setScalar(0.1); rock.visible = false;
const rockGlow = add(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0.8 }), 0, 0, 0, world, { cast: false }); rockGlow.userData.ndSkip = true; rockGlow.visible = false;
const rocklet = add(rockGeo, MC.rock, 0, 0, 0, world); rocklet.scale.setScalar(0.05); rocklet.visible = false;

// ---------- DR: doctor's office / lab (open towards +z) ----------
const dr = grp(world, ...DR);
{ const W_ = 6.4, D = 5.2, H_ = 2.9;
  add(box(W_, 0.12, D), MC.tileW, 0, -0.06, 0, dr, { cast: false }); add(box(W_, 0.1, D), MC.plaster, 0, H_ + 0.05, 0, dr, { cast: false });
  add(box(W_, H_, 0.12), MC.wallMint, 0, H_ / 2, -D / 2, dr); for (const s of [-1, 1]) add(box(0.12, H_, D), MC.wallMint, s * W_ / 2, H_ / 2, 0, dr);
  add(box(W_, 0.9, 0.04), col('#9ab8a8'), 0, 0.45, -D / 2 + 0.08, dr); for (const s of [-1, 1]) add(box(0.04, 0.9, D), col('#9ab8a8'), s * (W_ / 2 - 0.08), 0.45, 0, dr);
  // exam table with a sheet, step stool
  const et = grp(dr, -1.0, 0, -1.6); add(tbox(1.9, 0.12, 0.7, 1), col('#6a4a3a'), 0, 0.8, 0, et); add(tbox(1.9, 0.06, 0.72, 1), MC.cream, 0, 0.88, 0, et); add(tbox(1.7, 0.75, 0.6, 1), MC.steel, 0, 0.38, 0, et);
  add(box(0.5, 0.12, 0.6), MC.cream, -0.7, 0.98, 0, et).rotation.z = 0.25; add(box(0.4, 0.22, 0.35), MC.steel, 1.15, 0.11, 0.2, dr === 0 ? et : et);
  // x-ray light box on the back wall (glowing): a hip bone drawn in light lines
  const xt = canvasTex(256, 320, (g, w, h) => { g.fillStyle = '#1e2c38'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8ecf6'; g.lineWidth = 10; g.beginPath(); g.ellipse(w * 0.5, h * 0.35, 70, 50, 0, 0, 7); g.stroke(); g.lineWidth = 14; g.beginPath(); g.moveTo(w * 0.62, h * 0.46); g.lineTo(w * 0.7, h * 0.95); g.stroke(); g.beginPath(); g.arc(w * 0.6, h * 0.44, 20, 0, 7); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.5, h * 0.1); g.lineTo(w * 0.5, h * 0.25); g.stroke(); });
  const xb = grp(dr, 0.6, 1.75, -D / 2 + 0.1); add(box(0.9, 1.05, 0.08), MC.steel, 0, 0, 0, xb); add(new THREE.PlaneGeometry(0.7, 0.88), new THREE.MeshBasicMaterial({ map: xt }), 0, 0, 0.045, xb, { cast: false });
  // glass cabinet with bottles, desk with lamp + papers + microscope, sink, window with blinds, doctor's scale, chair
  const cb = grp(dr, -2.7, 0, -2.25); add(tbox(1.0, 1.9, 0.45, 1), col('#e8ece8'), 0, 0.95, 0, cb); add(box(0.86, 1.1, 0.02), lit('#c8dce4'), 0, 1.3, 0.23, cb, { cast: false });
  for (let i = 0; i < 8; i++) add(cyl(0.05, 0.05, 0.18, 8), col(['#8a5a2a', '#3e6a8a', '#c8a85a', '#6a8a5a'][i % 4]), -0.3 + (i % 4) * 0.2, 1.05 + Math.floor(i / 4) * 0.45, 0.05, cb);
  const dk = grp(dr, 1.9, 0, -1.7); add(tbox(1.6, 0.06, 0.8, 1), MC.woodL, 0, 0.78, 0, dk); add(tbox(0.5, 0.75, 0.75, 1), MC.wood, 0.5, 0.38, 0, dk); for (const [a, b] of [[-0.75, -0.35], [-0.75, 0.35]]) add(box(0.05, 0.78, 0.05), MC.woodD, a, 0.39, b, dk);
  for (let i = 0; i < 3; i++) add(box(0.3, 0.01, 0.4), MC.paper, -0.4 + i * 0.1, 0.82 + i * 0.004, 0.05, dk).rotation.y = 0.2 * (i - 1);
  const mic = grp(dk, -0.6, 0.81, -0.2); add(box(0.2, 0.04, 0.25), MC.black, 0, 0.02, 0, mic); add(box(0.04, 0.35, 0.06), MC.black, 0, 0.2, -0.08, mic); add(cyl(0.035, 0.03, 0.3, 10), MC.black, 0, 0.32, 0.02, mic).rotation.x = 0.4; add(box(0.14, 0.02, 0.14), MC.steel, 0, 0.12, 0.03, mic);
  const lp = grp(dk, -0.3, 0.81, -0.32); add(cyl(0.1, 0.12, 0.04, 12), MC.green, 0, 0.02, 0, lp); add(cyl(0.015, 0.015, 0.45, 6), MC.brass, 0, 0.24, 0, lp); add(cyl(0.12, 0.16, 0.1, 14), MC.green, 0.05, 0.47, 0.05, lp).rotation.x = 0.5; add(new THREE.SphereGeometry(0.04, 8, 6), lampOn, 0.05, 0.43, 0.08, lp, { cast: false });
  dr.userData.tray = [DR[0] + 1.75, DR[1] + 0.86, DR[2] - 1.55];   // where the rock sits in the lab shots
  add(box(0.5, 0.02, 0.35), MC.steel, 1.75 - 1.9 + 0, 0.825, 0.15, dk);
  const sk = grp(dr, 2.9, 0, 0.6, -Math.PI / 2); add(tbox(0.6, 0.85, 0.45, 1), MC.cream, 0, 0.43, 0, sk); add(box(0.5, 0.1, 0.35), MC.steel, 0, 0.88, 0, sk); add(cyl(0.02, 0.02, 0.3, 6), MC.chrome, 0, 1.0, -0.15, sk);
  const wn = grp(dr, -W_ / 2 + 0.07, 1.65, 0.5, Math.PI / 2); add(new THREE.PlaneGeometry(1.3, 1.2), lit('#cfe4f2'), 0, 0, 0, wn, { cast: false }); for (let i = 0; i < 12; i++) add(box(1.3, 0.04, 0.05), col('#f2efe4'), 0, -0.55 + i * 0.1, 0.06, wn, { cast: false }).rotation.x = 0.6; for (const s of [-1, 1]) add(box(0.08, 1.3, 0.1), MC.trim, s * 0.68, 0, 0.04, wn);
  const sc = grp(dr, -2.6, 0, 0.9); add(box(0.5, 0.08, 0.4), MC.black, 0, 0.04, 0, sc); add(box(0.08, 1.5, 0.08), MC.steel, 0, 0.8, -0.15, sc); add(box(0.5, 0.04, 0.06), MC.steel, 0.1, 1.45, -0.15, sc);
  const ch = grp(dr, 1.6, 0, -0.9, Math.PI); add(box(0.45, 0.05, 0.45), MC.wood, 0, 0.46, 0, ch); add(box(0.45, 0.5, 0.05), MC.wood, 0, 0.72, -0.2, ch); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) add(box(0.04, 0.46, 0.04), MC.woodD, a, 0.23, b, ch);
  add(cyl(0.25, 0.25, 0.04, 16), MC.cream, 0, H_ - 0.03, -0.6, dr, { cast: false }); }

// ---------- CT: small courtroom (open towards +z): bench, judge's seat, two tables, rail, benches, tall windows, fan ----------
const ct = grp(world, ...CT);
{ const W_ = 9, D = 8, H_ = 4.2;
  add(box(W_, 0.12, D), MC.plank, 0, -0.06, 0, ct, { cast: false }); add(box(W_, 0.1, D), MC.plaster, 0, H_ + 0.05, 0, ct, { cast: false });
  add(box(W_, H_, 0.12), MC.wallMu, 0, H_ / 2, -D / 2, ct); for (const s of [-1, 1]) add(box(0.12, H_, D), MC.wallMu, s * W_ / 2, H_ / 2, 0, ct);
  add(box(W_, 1.3, 0.05), MC.wallPanel, 0, 0.65, -D / 2 + 0.08, ct); for (const s of [-1, 1]) add(box(0.05, 1.3, D), MC.wallPanel, s * (W_ / 2 - 0.08), 0.65, 0, ct);
  // raised bench
  const bn = grp(ct, 0, 0, -2.8); add(tbox(4.4, 0.4, 2.0, 1), MC.woodD, 0, 0.2, 0.2, bn); add(tbox(3.4, 1.25, 0.6, 1), MC.wallPanel, 0, 1.0, 0.55, bn); add(box(3.6, 0.08, 0.8), MC.woodD, 0, 1.66, 0.5, bn);
  for (let i = -2; i <= 2; i++) add(box(0.5, 0.9, 0.02), MC.woodD, i * 0.65, 0.95, 0.86, bn);
  add(tbox(0.8, 1.6, 0.2, 1), col('#5a2a2a'), 0, 1.2, -0.45, bn); add(box(0.7, 0.1, 0.6), col('#5a2a2a'), 0, 0.85, -0.15, bn);
  const gv = grp(bn, 0.9, 1.7, 0.45); add(cyl(0.12, 0.12, 0.05, 16), MC.woodD, 0, 0.0, 0, gv); ct.userData.gavel = add(cyl(0.05, 0.05, 0.18, 10), MC.wood, 0, 0.12, 0, gv); ct.userData.gavel.rotation.z = Math.PI / 2;
  add(box(0.35, 0.02, 0.45), MC.paper, -0.6, 1.71, 0.45, bn); add(cyl(0.03, 0.03, 0.2, 6), MC.black, -1.1, 1.8, 0.4, bn);
  // two tables + chairs, railing, public benches
  for (const s of [-1, 1]) { const tb = grp(ct, s * 1.9, 0, 0.0); add(tbox(1.8, 0.06, 0.8, 1), MC.woodL, 0, 0.76, 0, tb); for (const [a, b] of [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]]) add(box(0.06, 0.76, 0.06), MC.woodD, a, 0.38, b, tb);
    for (let i = 0; i < 3; i++) add(box(0.3, 0.01, 0.4), MC.paper, -0.5 + i * 0.4, 0.8, 0, tb).rotation.y = 0.15 * i; }
  add(box(W_ - 0.4, 0.08, 0.08), MC.woodD, 0, 0.95, 1.4, ct); for (let x = -4.2; x <= 4.2; x += 0.3) if (Math.abs(x) > 0.5) add(box(0.05, 0.9, 0.05), MC.woodL, x, 0.47, 1.4, ct);
  for (let r = 0; r < 2; r++) for (const s of [-1, 1]) { add(tbox(3.2, 0.08, 0.45, 1), MC.wood, s * 2.3, 0.45, 2.3 + r * 1.1, ct); add(tbox(3.2, 0.5, 0.06, 1), MC.wood, s * 2.3, 0.75, 2.5 + r * 1.1, ct); }
  for (const x of [-3, 3]) { add(new THREE.PlaneGeometry(1.2, 2.4), lit('#e8f0f8'), x, 2.4, -D / 2 + 0.07, ct, { cast: false }); add(box(1.35, 0.1, 0.12), MC.trim, x, 1.17, -D / 2 + 0.1, ct); for (let i = 0; i < 3; i++) add(box(1.2, 0.04, 0.04), MC.trim, x, 1.6 + i * 0.6, -D / 2 + 0.1, ct, { cast: false }); add(box(0.04, 2.4, 0.04), MC.trim, x, 2.4, -D / 2 + 0.1, ct, { cast: false }); }
  const clk = grp(ct, 0, 3.4, -D / 2 + 0.1); add(cyl(0.3, 0.3, 0.07, 24), MC.woodD, 0, 0, 0, clk).rotation.x = Math.PI / 2; add(new THREE.CircleGeometry(0.25, 24), MC.cream, 0, 0, 0.045, clk, { cast: false });
  const fan = grp(ct, 0, H_ - 0.5, 0.5); add(cyl(0.02, 0.02, 0.5, 6), MC.black, 0, 0.25, 0, fan); const bl = grp(fan, 0, 0, 0); for (let k = 0; k < 4; k++) { const b = add(box(1.1, 0.02, 0.16), MC.woodD, 0.6, 0, 0, bl); b.geometry.translate(0, 0, 0); b.position.set(Math.cos(k * 1.57) * 0.55, 0, Math.sin(k * 1.57) * 0.55); b.rotation.y = -k * 1.57; } ct.userData.fan = bl;
  for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(0.14, 10, 8), lampOn, -3 + i * 1.2, H_ - 0.2, -1 + (i % 2) * 2, ct, { cast: false }); }

// ---------- MU: museum hall (open towards +z): marble, columns, the rock's display case, mineral cases, fossil, rope ----------
const mu = grp(world, ...MU);
{ const W_ = 12, D = 10, H_ = 5.5;
  add(box(W_, 0.12, D), MC.marble, 0, -0.06, 0, mu, { cast: false }); add(box(W_, 0.1, D), MC.plaster, 0, H_ + 0.05, 0, mu, { cast: false });
  add(box(W_, H_, 0.12), MC.wallMu, 0, H_ / 2, -D / 2, mu); for (const s of [-1, 1]) add(box(0.12, H_, D), MC.wallMu, s * W_ / 2, H_ / 2, 0, mu);
  add(box(W_, 0.3, 0.06), MC.woodD, 0, 0.15, -D / 2 + 0.08, mu); add(box(W_, 0.2, 0.2), MC.trim, 0, H_ - 0.1, -D / 2 + 0.1, mu);
  for (const x of [-4.5, -1.6, 1.6, 4.5]) { add(cyl(0.32, 0.36, H_, 18), col('#efe8d8'), x, H_ / 2, -3.6, mu); add(box(0.9, 0.25, 0.9), col('#e0d8c6'), x, 0.12, -3.6, mu); add(box(0.9, 0.25, 0.9), col('#e0d8c6'), x, H_ - 0.12, -3.6, mu); }
  // the rock's case: plinth, velvet pad, glass box, a blank brass plaque, a spotlight above
  const cs = grp(mu, 0, 0, -0.5); add(tbox(1.1, 1.0, 1.1, 1), MC.woodD, 0, 0.5, 0, cs); add(box(1.15, 0.06, 1.15), MC.wood, 0, 1.02, 0, cs); add(box(0.6, 0.05, 0.6), MC.velvet, 0, 1.07, 0, cs);
  add(box(1.0, 0.75, 1.0), new THREE.MeshToonMaterial({ gradientMap: grad, color: '#cfe6f0', transparent: true, opacity: 0.22, depthWrite: false }), 0, 1.43, 0, cs, { cast: false }).userData.ndSkip = true;
  for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) add(box(0.03, 0.75, 0.03), MC.brass, a, 1.43, b, cs); for (const [a, b, w_, d_] of [[0, -0.5, 1.03, 0.03], [0, 0.5, 1.03, 0.03], [-0.5, 0, 0.03, 1.03], [0.5, 0, 0.03, 1.03]]) add(box(w_, 0.03, d_), MC.brass, a, 1.81, b, cs);
  add(box(0.3, 0.12, 0.02), MC.brass, 0, 0.75, 0.56, cs).rotation.x = -0.2;
  mu.userData.pad = [MU[0], MU[1] + 1.18, MU[2] - 0.5];
  add(cyl(0.12, 0.2, 0.3, 14), MC.black, 0, H_ - 0.3, -0.5, mu);
  // mineral cases along the walls, a fossil (ammonite) on the wall, a painting, rope barrier
  for (const s of [-1, 1]) for (const z of [-2.5, 0.5]) { const c = grp(mu, s * 5.2, 0, z); add(tbox(0.9, 0.9, 1.6, 1), MC.woodD, 0, 0.45, 0, c); add(box(0.8, 0.5, 1.5), lit('#dbe8ee'), 0, 1.16, 0, c, { cast: false });
    for (let i = 0; i < 4; i++) add(new THREE.OctahedronGeometry(0.1, 0), col(['#8a5ab8', '#5ab8a8', '#d8b84a', '#c8584a'][i]), 0, 1.0, -0.55 + i * 0.36, c); }
  const fos = grp(mu, -3, 2.8, -D / 2 + 0.1); add(cyl(0.6, 0.6, 0.12, 24), col('#c8b89a'), 0, 0, 0, fos).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) add(new THREE.TorusGeometry(0.15 + i * 0.12, 0.03, 6, 24), col('#8a7a5a'), 0.05 * i, 0, 0.07, fos);
  const pt = grp(mu, 3, 2.8, -D / 2 + 0.1); add(box(1.6, 1.1, 0.05), MC.brass, 0, 0, 0, pt); add(new THREE.PlaneGeometry(1.4, 0.9), toon({ map: paintingTex(19, ['#1a2448', '#3a4a7a', '#2a2a3a', '#fff6d8', '#e8742c']) }), 0, 0, 0.03, pt, { cast: false });
  for (const x of [-1.2, 1.2]) { add(cyl(0.04, 0.04, 0.9, 8), MC.brass, x, 0.45, 0.6, mu); add(new THREE.SphereGeometry(0.07, 8, 6), MC.brass, x, 0.92, 0.6, mu); } add(new THREE.TorusGeometry(1.2, 0.03, 6, 24, Math.PI), MC.velvet, 0, 0.88, 0.6, mu).rotation.z = Math.PI;
  for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(0.16, 10, 8), lampOn, -4 + i * 1.6, H_ - 0.15, -1.5 + (i % 2) * 2.5, mu, { cast: false }); }

// ---------- CR: country road in the fields, a barn, fences, haystacks ----------
const cr = grp(world, ...CR);
{ add(new THREE.PlaneGeometry(1600, 1600), MC.field, 0, 0, 0, cr, { cast: false }).rotation.x = -Math.PI / 2;
  add(box(800, 0.04, 5), MC.dirt, 0, 0.02, 0, cr, { cast: false });
  { const F = []; for (let x = -120; x < 120; x += 3) for (const z of [-3.2, 3.2]) { F.push([box(0.12, 1.1, 0.12), mtx(x, 0.55, z, 0, 0, 0.05 * Math.sin(x))]); } for (const z of [-3.2, 3.2]) for (const y of [0.5, 0.9]) F.push([box(240, 0.05, 0.04), mtx(0, y, z)]); add(mergeGeos(F), MC.wood, 0, 0, 0, cr); }
  const bn = grp(cr, -14, 0, -18, 0.3); add(tbox(8, 5, 6, 2), MC.barn, 0, 2.5, 0, bn); add(new THREE.ConeGeometry(5.6, 3, 4), col('#5a5a5a'), 0, 6.5, 0, bn).rotation.y = Math.PI / 4; add(box(2.4, 3.2, 0.1), col('#6a2a22'), 0, 1.6, 3.02, bn); for (const s of [-1, 1]) add(box(0.12, 3.4, 0.14), MC.white, s * 1.2, 1.7, 3.06, bn); add(box(2.6, 0.14, 0.14), MC.white, 0, 3.3, 3.06, bn);
  const r = P.rng(17); for (let i = 0; i < 8; i++) { const x = -30 + r() * 60, z = (r() < 0.5 ? -1 : 1) * (8 + r() * 20); add(cyl(0.9, 0.9, 1.2, 16), MC.hay, x, 0.6, z, cr).rotation.z = Math.PI / 2; }
  const T_ = { trunk: [], leafA: [], leafB: [], leafC: [], pine: [] }; for (let i = 0; i < 40; i++) { const x = -150 + r() * 300, z = (r() < 0.5 ? -1 : 1) * (25 + r() * 80); if (r() < 0.6) treeAt(T_, x, z, 7 + r() * 7, i + 300); else pineAt(T_, x, z, 9 + r() * 8); } flushTrees(T_, cr);
  for (let i = 0; i < 10; i++) { const a = -1.4 + i * 0.3, d = 420; add(new THREE.SphereGeometry(110, 14, 8, 0, 6.3, 0, 1.4), col(i % 2 ? '#8a8a62' : '#7a7a5a'), Math.sin(a) * d, -50, -Math.cos(a) * d, cr, { cast: false }).scale.y = 0.4; }
  // the furrow where he finds it: a little crater in the dirt at the field edge
  const cr0 = add(new THREE.TorusGeometry(0.22, 0.07, 6, 14), col('#7a5a3a'), 1.2, 0.04, -2.2, cr); cr0.rotation.x = Math.PI / 2; }
const farmCar = makeCar(world, CR[0], CR[2], 0, '#3ea0b8', { top: '#f4f0e6', open: true });

// ---------- lights + FX pools ----------
const fireL = new THREE.PointLight('#ffb060', 0, 40, 1.4); scene.add(fireL);
const lampL = new THREE.PointLight('#ffc880', 0, 7, 1.5); scene.add(lampL);
const flashL = new THREE.PointLight('#f4f8ff', 0, 14, 1.4); scene.add(flashL);
const winS = new THREE.SpotLight('#ffe0a8', 0, 14, 0.5, 0.6, 1.0); winS.castShadow = true; winS.shadow.mapSize.set(1024, 1024); scene.add(winS); scene.add(winS.target);
const flareTex = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(240,248,255,0.85)'); gr.addColorStop(1, 'rgba(200,220,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { const a = i * 0.785; g.beginPath(); g.moveTo(w / 2 - Math.cos(a) * w / 2, w / 2 - Math.sin(a) * w / 2); g.lineTo(w / 2 + Math.cos(a) * w / 2, w / 2 + Math.sin(a) * w / 2); g.stroke(); } });
const mkPool = (n, geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, n); m.userData.ndSkip = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
const dustM = mkPool(260, new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#d6cab2', transparent: true, opacity: 0.55, depthWrite: false }));
const chipM = mkPool(160, new THREE.BoxGeometry(1, 0.3, 0.6), new THREE.MeshBasicMaterial({ color: '#d8cdb4', transparent: true, opacity: 0.95 }));
const smokeM = mkPool(140, new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#c8c0b8', transparent: true, opacity: 0.4, depthWrite: false }));
const flareM = mkPool(12, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: flareTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
const sparkM = mkPool(60, new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffd36a', transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
const birdM = mkPool(20, (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, 0.1, 0, 0, 0, 0, 0, 0, 0, 0.5, 0.1, 0, 0, 0, 0, 0, -0.05, 0.05]), 3)); g.computeVertexNormals(); return g; })(), new THREE.MeshBasicMaterial({ color: '#2a2426', side: THREE.DoubleSide }));

const leafM = mkPool(160, new THREE.PlaneGeometry(1, 0.7), new THREE.MeshBasicMaterial({ color: '#c8783a', side: THREE.DoubleSide }));
// light shaft through the ceiling hole (additive cone), shown after the crash
const shaftTex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,240,200,0.55)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const shaftG = new THREE.CylinderGeometry(0.42, 0.75, 1, 20, 1, true); shaftG.translate(0, -0.5, 0);
const shaft = add(shaftG, new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }), 0, 0, 0, world, { cast: false }); shaft.userData.ndSkip = true; shaft.visible = false;
// bills on the courtroom table (counted one by one), plain green paper, no print
const bills = []; for (let i = 0; i < 5; i++) { const b = add(box(0.16, 0.006, 0.07), col('#8ab890'), 0, 0, 0, world, { cast: false }); b.visible = false; add(box(0.1, 0.007, 0.04), col('#6a9a72'), 0, 0, 0, b, { cast: false }); bills.push(b); }
// a little table on the sidewalk (nobody wants to buy the rock)
const saleT = grp(world, 0, 0, 0); add(box(0.7, 0.04, 0.5), MC.woodL, 0, 0.72, 0, saleT); for (const [a, b] of [[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]]) add(box(0.04, 0.72, 0.04), MC.woodD, a, 0.36, b, saleT);
add(box(0.72, 0.02, 0.52), col('#e8dcc4'), 0, 0.75, 0, saleT, { cast: false }); saleT.visible = false;
// v3 numbers as in-world props (the only printed text in the film): a kitchen scale reading "8.5 lb", a banded "$500" brick of bills
const labelTex = (txt, bg, fg, px) => canvasTex(720, 260, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = '#141012'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = fg; g.font = `900 ${px}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 6); });
const scaleP = grp(world, 0, 0, 0); scaleP.visible = false;
add(box(0.44, 0.17, 0.38), col('#e4ddce'), 0, 0.085, 0, scaleP); add(cyl(0.21, 0.21, 0.03, 28), col('#b8bcc0'), 0, 0.185, 0, scaleP); add(cyl(0.03, 0.03, 0.02, 8), col('#8a8e92'), 0, 0.172, 0, scaleP);
add(new THREE.PlaneGeometry(0.38, 0.137), toon({ map: labelTex('8.5 lb', '#fff6dc', '#141012', 200) }), 0, 0.085, 0.191, scaleP, { cast: false });
const cashB = grp(world, 0, 0, 0); cashB.visible = false;
add(box(0.36, 0.09, 0.17), col('#8ab890'), 0, 0.045, 0, cashB); add(box(0.3, 0.075, 0.172), col('#6a9a72'), 0, 0.045, 0, cashB, { cast: false });
add(new THREE.PlaneGeometry(0.3, 0.108), toon({ map: labelTex('$500', '#f4ead0', '#1e5a2a', 210) }), 0, 0.054, 0.0875, cashB, { cast: false });
