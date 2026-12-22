// ---------- world ----------
// Laura Buxton: a back garden in a brick terrace town (GA, origin), its rooftops, a hilltop with sheep (HL), a stylised map island (MA),
// a farm with the cottage next door (FM), two hallways with phones (HM). Set origins come from story.js.
// Plain paint only: NO logos, flags or lettering; the only readable text is the hand-written card on the balloon.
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
const brickTex = (base, mortar, seed) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = mortar; g.fillRect(0, 0, w, h); const r = P.rng(seed); const B = parseInt(base.slice(1), 16);
  for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? -16 : 0; x < w; x += 32) { const k = 0.86 + r() * 0.26; g.fillStyle = `rgb(${[16, 8, 0].map((s) => Math.min(255, Math.round(((B >> s) & 255) * k))).join(',')})`; g.fillRect(x + 1, y + 1, 30, 14); } });
const slateTex = (base) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = P.rng(5);
  for (let y = 0; y < h; y += 24) for (let x = (y / 24) % 2 ? -16 : 0; x < w; x += 32) { g.fillStyle = `rgba(20,24,50,${0.03 + r() * 0.16})`; g.fillRect(x + 1, y + 1, 30, 22); g.fillStyle = 'rgba(20,20,34,0.5)'; g.fillRect(x, y + 21, 32, 3); g.fillRect(x, y, 2, 24); } });
const thatchTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9b06a'; g.fillRect(0, 0, w, h); const r = P.rng(15); for (let i = 0; i < 900; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(120,80,40,0.35)' : 'rgba(255,230,170,0.4)'; g.lineWidth = 2; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 6 - 3, y + 22); g.stroke(); } });
const lawnTex = (a, b) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); const r = P.rng(9); for (let i = 0; i < 1500; i++) { g.strokeStyle = r() < 0.55 ? b : 'rgba(255,255,190,0.28)'; g.lineWidth = 2.4; const x = r() * w, y = r() * h, l = 6 + r() * 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 5 - 2.5, y - l); g.stroke(); } });
const paperTex = (base, stripe, dot, leaf) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = stripe; g.fillRect(x, 0, 20, h); }
  for (let y = 20; y < h; y += 64) for (let x = 42; x < w; x += 64) { g.fillStyle = dot; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + 6 * Math.cos(k * 1.256), y + 6 * Math.sin(k * 1.256), 4.6, 4.6, 0, 0, 7); g.fill(); } g.fillStyle = '#fff2b0'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); g.strokeStyle = leaf; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y + 8); g.quadraticCurveTo(x + 8, y + 22, x - 2, y + 34); g.stroke(); } });
const paintingTex = (seed, pal) => canvasTex(256, 192, (g, w, h) => { const r = P.rng(seed); g.fillStyle = pal[0]; g.fillRect(0, 0, w, h); g.fillStyle = pal[1]; g.beginPath(); g.moveTo(0, h * 0.6); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * 0.55 - 30 * Math.sin(x * 0.02 + seed) * r()); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = pal[2]; g.fillRect(0, h * 0.78, w, h * 0.22); g.fillStyle = pal[3]; g.beginPath(); g.arc(w * 0.75, h * 0.25, 18, 0, 7); g.fill(); });
const patchTex = (seed, n) => canvasTex(1024, 1024, (g, w, h) => { const r = P.rng(seed), C = ['#8cc850', '#a8d860', '#74b848', '#d8d060', '#96cc58', '#6aac44', '#e8d878', '#84c04c']; const s = w / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = C[Math.floor(r() * C.length)]; g.fillStyle = c; g.fillRect(i * s, j * s, s, s); if (r() < 0.45) { g.strokeStyle = 'rgba(60,90,30,0.28)'; g.lineWidth = s * 0.05; for (let k = 1; k < 8; k++) { g.beginPath(); if ((i + j) % 2) { g.moveTo(i * s, j * s + k * s / 8); g.lineTo(i * s + s, j * s + k * s / 8); } else { g.moveTo(i * s + k * s / 8, j * s); g.lineTo(i * s + k * s / 8, j * s + s); } g.stroke(); } } }
  g.strokeStyle = '#3f7a32'; g.lineWidth = s * 0.09; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } });

const MC = {
  white: col('#fffaf0'), trim: col('#fffdf6'), glass: lit('#a8d8f0'), curtain: col('#fff0d0'), stone: col('#d8ccb4'), coping: col('#e6dac4'), pot: col('#d8784a'),
  trunk: col('#8a5e40'), leafA: col('#6ab840'), leafB: col('#4f9e3a'), leafC: col('#8ccc4c'), pine: col('#4a9048'), bush: col('#5aa83e'), bushD: col('#46903a'),
  wood: col('#b07a48'), woodD: col('#7a5030'), woodL: col('#d8a468'), fence: col('#fffaf0'), brass: col('#e0b040'), black: col('#2a282c'), grey: col('#a0a4a8'), steel: col('#b8c4cc'), steelD: col('#8c9aa4'),
  red: col('#e2332e'), blue: col('#3a7ad8'), teal: col('#3aa89a'), pink: col('#f48ab0'), yellow: col('#ffd23e'), lilac: col('#a878d8'), orange: col('#f4883a'), cream: col('#fff0d4'), hay: col('#f0cc60'), barn: col('#c8483a'), tyre: col('#2c2c32'), stem: col('#4a9a3a'),
};
MC.brick = toon({ map: repTex(brickTex('#d0684a', '#e8c8a8', 3), 1, 1) }); MC.brickB = toon({ map: repTex(brickTex('#c25a44', '#e0bc9c', 6), 1, 1) }); MC.brickY = toon({ map: repTex(brickTex('#dc8a58', '#f0d4b0', 8), 1, 1) });
MC.slate = toon({ map: repTex(slateTex('#8088a8'), 3, 2) }); MC.slateB = toon({ map: repTex(slateTex('#9a7a80'), 3, 2) }); MC.thatch = toon({ map: repTex(thatchTex, 4, 2) });
MC.lawn = toon({ map: repTex(lawnTex('#8ccc4a', 'rgba(60,130,40,0.5)'), 500, 500) }); MC.meadow = toon({ map: repTex(lawnTex('#9ad04e', 'rgba(70,140,40,0.5)'), 400, 400) });
MC.shedW = toon({ map: repTex(P.tex(P.planks(41)), 1, 1), color: '#e8b078' }); MC.floor = toon({ map: repTex(P.tex(P.planks(12)), 3, 3), color: '#e0a870' });
MC.patch = toon({ map: repTex(patchTex(21, 8), 6, 6) }); MC.mapTop = toon({ map: repTex(patchTex(5, 9), 0.09, 0.09) });
MC.plaster = toon({ map: repTex(P.tex(P.plaster(18, 36)), 1, 1), color: '#ffffff' }); if (MC.plaster.emissive) MC.plaster.emissive.set('#6a5a3c');
const lampOn = lit('#fff1c4');
const stars = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: 1 })); stars.visible = false; scene.add(stars); ndHide.push(stars);
const moon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })); moon.userData.ndSkip = true; scene.add(moon);

// ---------- props used in many sets ----------
const treeAt = (items, x, z, h, seed) => { const r = P.rng(seed);
  items.trunk.push([cyl(0.12 * h / 6, 0.22 * h / 6, h * 0.55, 6), mtx(x, h * 0.27, z)]);
  for (let k = 0; k < 4; k++) { const a = r() * 6.28, d = r() * h * 0.18, s = h * (0.2 + r() * 0.12); const key = ['leafA', 'leafB', 'leafC'][Math.floor(r() * 3)];
    items[key].push([new THREE.IcosahedronGeometry(s, 0), mtx(x + Math.cos(a) * d, h * (0.62 + r() * 0.2), z + Math.sin(a) * d, r(), r(), 0, 1, 0.85, 1)]); } };
const pineAt = (items, x, z, h) => { items.trunk.push([cyl(0.1, 0.18, h * 0.3, 6), mtx(x, h * 0.15, z)]); for (let k = 0; k < 3; k++) items.pine.push([new THREE.ConeGeometry(h * (0.28 - k * 0.07), h * 0.42, 8), mtx(x, h * (0.35 + k * 0.2), z)]); };
const flushTrees = (items, parent) => { for (const k of Object.keys(items)) if (items[k].length) add(mergeGeos(items[k]), MC[k], 0, 0, 0, parent); };

const T0 = () => ({ trunk: [], leafA: [], leafB: [], leafC: [], pine: [] });
// flower borders: green mounds + coloured heads on stems + tall spikes
function flowers(parent, x0, x1, z0, z1, n, seed, tall = 0.5) { const r = P.rng(seed), S = { stem: [], bush: [], bushD: [] }, K = ['red', 'pink', 'yellow', 'white', 'lilac', 'orange', 'blue']; for (const k of K) S[k] = [];
  for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), h = 0.18 + r() * tall, k = K[Math.floor(r() * K.length)];
    if (i % 3 === 0) S[i % 2 ? 'bush' : 'bushD'].push([new THREE.IcosahedronGeometry(0.2 + r() * 0.14, 1), mtx(x, 0.1, z, r(), r(), 0, 1.2, 0.8, 1)]);
    S.stem.push([cyl(0.012, 0.014, h, 4), mtx(x, h / 2, z)]);
    if (r() < 0.3) for (let j = 0; j < 6; j++) S[k].push([new THREE.IcosahedronGeometry(0.05 - j * 0.005, 0), mtx(x + 0.02 * Math.sin(j * 2), h * 0.7 + j * 0.07, z + 0.02 * Math.cos(j * 2))]);
    else { for (let j = 0; j < 5; j++) S[k].push([new THREE.SphereGeometry(0.042, 6, 5), mtx(x + 0.052 * Math.cos(j * 1.257), h + 0.052 * Math.sin(j * 1.257), z)]); S.yellow.push([new THREE.SphereGeometry(0.03, 6, 5), mtx(x, h, z + 0.03)]); } }
  for (const k of Object.keys(S)) if (S[k].length) add(mergeGeos(S[k]), MC[k], 0, 0, 0, parent); }
// clipped hedge: a box core with leafy lumps
function hedge(parent, x, z, len, h, d, ry = 0, seed = 3) { const g = grp(parent, x, 0, z, ry), r = P.rng(seed), A = [], B = []; add(box(len, h * 0.92, d * 0.8), MC.bushD, 0, h * 0.46, 0, g);
  for (let i = 0; i < len * 60 * h; i++) { const top = r() < 0.4, s = 0.07 + r() * 0.07; (r() < 0.55 ? A : B).push([new THREE.IcosahedronGeometry(s, 0), mtx((r() - 0.5) * len, top ? h * (0.92 + r() * 0.05) : r() * h * 0.95, top ? (r() - 0.5) * d : (r() < 0.8 ? 1 : -1) * d * 0.42, r() * 3, r() * 3, 0)]); }
  add(mergeGeos(A), MC.bush, 0, 0, 0, g); add(mergeGeos(B), MC.leafC, 0, 0, 0, g); return g; }
function picket(parent, x0, x1, z, gap = null) { const F = []; for (let x = x0; x < x1; x += 0.2) { if (gap && Math.abs(x - gap) < 0.6) continue; F.push([box(0.09, 0.62, 0.03), mtx(x, 0.33, z)]); F.push([new THREE.ConeGeometry(0.064, 0.09, 4), mtx(x, 0.685, z, 0, 0.785, 0, 1, 1, 0.4)]); }
  const seg = gap ? [[x0, gap - 0.6], [gap + 0.6, x1]] : [[x0, x1]]; for (const [a, b] of seg) for (const y of [0.2, 0.5]) F.push([box(b - a, 0.06, 0.03), mtx((a + b) / 2, y, z - 0.03)]); add(mergeGeos(F), MC.fence, 0, 0, 0, parent); }
const windowAt = (g, x, y, z, w = 0.9, h = 1.15) => { add(box(w + 0.18, h + 0.18, 0.05), MC.trim, x, y, z, g); add(box(w, h, 0.05), MC.glass, x, y, z + 0.02, g, { cast: false }); add(box(0.05, h, 0.04), MC.trim, x, y, z + 0.045, g); add(box(w, 0.05, 0.04), MC.trim, x, y + 0.1, z + 0.045, g); add(box(w + 0.3, 0.09, 0.16), MC.coping, x, y - h / 2 - 0.1, z + 0.05, g); for (const s of [-1, 1]) add(box(0.17, h, 0.02), MC.curtain, x + s * (w / 2 - 0.09), y, z + 0.046, g, { cast: false }); };
// a row of brick terrace houses (backs), one long roof, chimney stacks with pots
function terrace(parent, x0, n, z, y, seed) { const r = P.rng(seed), W_ = 4.6, D = 6, H_ = 5, RH = 2.1, L = n * W_, th = Math.atan(RH / (D / 2)), sl = Math.hypot(RH, D / 2) + 0.35, g = grp(parent, x0, y, z);
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * W_, bm = [MC.brick, MC.brickB, MC.brickY][Math.floor(r() * 3)]; add(tbox(W_ - 0.02, H_ + 6, D, 1.6), bm, x, H_ / 2 - 3, 0, g);
    windowAt(g, x - 1.1, 3.8, D / 2 + 0.01); windowAt(g, x + 1.1, 3.8, D / 2 + 0.01); windowAt(g, x + 1.1, 1.4, D / 2 + 0.01, 1.1, 1.2); add(box(0.9, 2, 0.07), [MC.red, MC.blue, MC.teal, MC.yellow, MC.lilac][Math.floor(r() * 5)], x - 1.1, 1, D / 2 + 0.03, g);
    add(box(0.1, H_, 0.1), MC.black, x + W_ / 2 - 0.12, H_ / 2, D / 2 + 0.06, g);
    const ch = grp(g, x + W_ / 2, H_ + RH + 0.15, -0.35); add(tbox(0.7, 1.5, 0.95, 1.6), MC.brickB, 0, 0, 0, ch); add(box(0.86, 0.14, 1.1), MC.coping, 0, 0.76, 0, ch); for (const dz of [-0.27, 0.27]) for (const dx of [-0.17, 0.17]) add(cyl(0.09, 0.12, 0.42, 10), MC.pot, dx, 1.02, dz, ch); }
  for (const s of [-1, 1]) { const m = add(tbox(L + 0.4, 0.14, sl, 3), r() < 0.7 ? MC.slate : MC.slateB, L / 2, H_ + RH / 2, s * (D / 4 + 0.08), g); m.rotation.x = s * th; }
  const rc = add(cyl(0.12, 0.12, L + 0.4, 8), MC.pot, L / 2, H_ + RH + 0.1, 0, g); rc.rotation.z = Math.PI / 2; return g; }
const hills = (parent, list) => { for (const [x, z, R_, k, c] of list) add(new THREE.SphereGeometry(R_, 28, 14, 0, 6.3, 0, 1.5), col(c), x, -R_ * k * 0.45, z, parent, { cast: false }).scale.y = k; };

// ---------- GA: Laura 1's back garden, brick terraces behind (camera looks towards -z) ----------
const ga = grp(world, ...GA);
{ add(new THREE.PlaneGeometry(1400, 1400), MC.lawn, 0, 0, 0, ga, { cast: false }).rotation.x = -Math.PI / 2;
  add(tbox(15, 1.5, 0.24, 1.6), MC.brickY, 0, 0.75, -4.6, ga); add(box(15, 0.1, 0.34), MC.coping, 0, 1.54, -4.6, ga);
  for (const s of [-1, 1]) { const F = []; for (let i = 0; i < 44; i++) F.push([box(0.04, 1.35, 0.26), mtx(s * 6.2, 0.68, -4.4 + i * 0.28, 0, 0, 0.02 * Math.sin(i * 2))]); add(mergeGeos(F), MC.woodL, 0, 0, 0, ga); }
  flowers(ga, -6, 2.2, -4.3, -3.3, 90, 31, 0.6); flowers(ga, 5.2, 6, -3, 4, 40, 33); flowers(ga, -6, -5.3, -3.2, 4, 50, 35);
  for (let i = 0; i < 9; i++) add(cyl(0.27, 0.29, 0.04, 14), MC.stone, 1.5 + 0.18 * Math.sin(i * 1.3), 0.02, 3.2 - i * 0.75, ga, { cast: false });
  // shed
  const sh = grp(ga, 4, 0, -3.1, -0.25); add(tbox(2, 1.9, 1.6, 1), MC.shedW, 0, 0.95, 0, sh); for (const s of [-1, 1]) { const rf = add(box(1.3, 0.08, 1.9), MC.teal, s * 0.52, 2.12, 0, sh); rf.rotation.z = -s * 0.5; } add(box(0.75, 1.5, 0.05), MC.teal, -0.35, 0.78, 0.82, sh); windowAt(sh, 0.55, 1.2, 0.81, 0.5, 0.5);
  // washing line: posts, line, bright clothes
  for (const x of [-5, -0.9]) add(cyl(0.05, 0.06, 2.3, 8), MC.woodD, x, 1.15, -2.9, ga); { const ln = add(cyl(0.012, 0.012, 4.1, 4), MC.black, -2.95, 2.16, -2.9, ga); ln.rotation.z = Math.PI / 2; }
  const cl = []; ga.userData.wash = cl; [['red', 0.55, 0.62], ['white', 0.8, 1.0], ['blue', 0.5, 0.7], ['yellow', 0.6, 0.55], ['pink', 0.4, 0.75]].forEach(([k, w, h], i) => { const gg = new THREE.BoxGeometry(w, h, 0.02); gg.translate(0, -h / 2, 0); cl.push(add(gg, MC[k], -4.5 + i * 0.77, 2.15, -2.9, ga)); });
  const T_ = T0(); for (const [x, z, h] of [[-7.8, -6.5, 6], [6.6, -6.4, 5.4], [9, -2, 6], [-9.5, 0, 7]]) treeAt(T_, x, z, h, Math.round(x * 7 + z)); flushTrees(T_, ga);
  terrace(ga, -23, 10, -15, 0, 2); terrace(ga, -28, 12, -31, 2.4, 5); terrace(ga, -32, 14, -47, 5, 8); terrace(ga, -34, 15, -64, 8, 11);
  hills(ga, [[-90, -190, 90, 0.5, '#86c254'], [40, -220, 110, 0.5, '#78b64c'], [150, -190, 90, 0.5, '#94cc5c'], [-190, -210, 100, 0.5, '#7cb850']]);
  // toys on the lawn
  add(new THREE.SphereGeometry(0.17, 16, 12), MC.blue, -1.7, 0.17, -1.4, ga); add(cyl(0.14, 0.11, 0.24, 14), MC.red, 2.5, 0.12, -1.2, ga); }

// ---------- FM: the farm (hedge in front, barn left, yard with a dustbin) and the thatched cottage next door (right) ----------
const fm = grp(world, ...FM);
{ add(new THREE.PlaneGeometry(1400, 1400), MC.meadow, 0, 0, 0, fm, { cast: false }).rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(9, 9), col('#e2c08a'), -5.2, 0.012, -5.6, fm, { cast: false }).rotation.x = -Math.PI / 2;
  hedge(fm, -6, 0.3, 17, 0.98, 0.8, 0, 3); hedge(fm, 4.5, -2.6, 11, 0.8, 0.5, Math.PI / 2, 5);
  // barn
  const bn = grp(fm, -8.8, 0, -12, 0.12); add(tbox(8, 4.2, 6, 2), MC.barn, 0, 2.1, 0, bn); for (let i = -9; i <= 9; i++) add(box(0.05, 4.2, 0.04), col('#a03428'), i * 0.42, 2.1, 3.01, bn, { cast: false });
  const gb = new THREE.Shape(); gb.moveTo(-4, 0); gb.lineTo(4, 0); gb.lineTo(2.4, 1.7); gb.lineTo(0, 2.6); gb.lineTo(-2.4, 1.7); const gm = add(new THREE.ExtrudeGeometry(gb, { depth: 6, bevelEnabled: false }), MC.barn, 0, 4.2, -3, bn); void gm;
  for (const s of [-1, 1]) { const a = add(box(2.5, 0.14, 6.6), MC.slate, s * 3.3, 5.0, 0, bn); a.rotation.z = -s * 0.815; const b = add(box(2.7, 0.14, 6.6), MC.slate, s * 1.2, 6.4, 0, bn); b.rotation.z = -s * 0.36; }
  add(box(2.6, 2.9, 0.08), col('#8a2c22'), 0, 1.45, 3.03, bn); for (const s of [-1, 1]) { add(box(0.14, 3, 0.1), MC.white, s * 1.36, 1.5, 3.07, bn); const x = add(box(0.12, 3.8, 0.1), MC.white, 0, 1.45, 3.08, bn); x.rotation.z = s * 0.73; } add(box(2.86, 0.14, 0.1), MC.white, 0, 3, 3.07, bn); add(box(1.1, 0.9, 0.08), MC.hay, 0, 4.7, 3.03, bn); add(box(1.24, 0.12, 0.1), MC.white, 0, 5.2, 3.06, bn); add(box(1.24, 0.12, 0.1), MC.white, 0, 4.2, 3.06, bn);
  for (const [x, y, z] of [[-3.2, 0.55, -7.6], [-2, 0.55, -7.9], [-2.6, 1.6, -7.8]]) { const h = add(cyl(0.55, 0.55, 1.1, 18), MC.hay, x, y, z, fm); h.rotation.x = Math.PI / 2; }
  // little green tractor
  const tr = grp(fm, -1.2, 0, -10.5, 0.5); add(box(1.0, 0.7, 2.0), MC.stem, 0, 0.95, 0.7, tr); add(box(1.2, 0.9, 1.1), MC.stem, 0, 1.0, -0.7, tr); add(box(1.3, 0.1, 1.3), MC.yellow, 0, 2.3, -0.7, tr); for (const [a, b] of [[-0.55, -1.2], [0.55, -1.2], [-0.55, -0.2], [0.55, -0.2]]) add(box(0.07, 0.9, 0.07), MC.black, a, 1.85, b, tr); for (const s of [-1, 1]) { const w = add(cyl(0.75, 0.75, 0.4, 20), MC.tyre, s * 0.85, 0.75, -0.8, tr); w.rotation.z = Math.PI / 2; const w2 = add(cyl(0.42, 0.42, 0.3, 16), MC.tyre, s * 0.7, 0.42, 1.3, tr); w2.rotation.z = Math.PI / 2; const h = add(cyl(0.38, 0.38, 0.44, 14), MC.yellow, s * 0.86, 0.75, -0.8, tr); h.rotation.z = Math.PI / 2; add(cyl(0.12, 0.12, 0.05, 10), lampOn, s * 0.3, 1.05, 1.72, tr).rotation.x = Math.PI / 2; } add(cyl(0.05, 0.05, 0.8, 8), MC.black, 0.25, 1.65, 1.1, tr);
  // metal dustbin with a lid leaning on it
  const bi = grp(fm, ...BIN); add(cyl(0.3, 0.25, 0.7, 22), MC.steel, 0, 0.35, 0, bi); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; add(box(0.03, 0.62, 0.02), MC.steelD, Math.sin(a) * 0.278, 0.36, Math.cos(a) * 0.278, bi, { cast: false }).rotation.y = a; } add(new THREE.TorusGeometry(0.3, 0.025, 8, 26), MC.steel, 0, 0.7, 0, bi).rotation.x = Math.PI / 2; add(new THREE.CircleGeometry(0.28, 24), MC.black, 0, 0.69, 0, bi, { cast: false }).rotation.x = -Math.PI / 2;
  const ld = add(cyl(0.33, 0.33, 0.05, 24), MC.steel, -0.42, 0.33, 0.2, bi); ld.rotation.set(1.25, 0, 0.35);
  // the cottage next door: cream walls, thatch, blue door, roses; picket fence, path, borders
  const ct = grp(fm, 9.6, 0, -7); add(tbox(7.4, 2.7, 4.6, 2), MC.plaster, 0, 1.35, 0, ct); const tp = new THREE.Shape(); tp.moveTo(-2.9, 0); tp.quadraticCurveTo(-1.6, 1.4, 0, 2.7); tp.quadraticCurveTo(1.6, 1.4, 2.9, 0); tp.lineTo(-2.9, 0); const tg = new THREE.ExtrudeGeometry(tp, { depth: 8, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.2, bevelSegments: 2 }); tg.rotateY(Math.PI / 2); tg.translate(-4, 0, 0); add(tg, MC.thatch, 0, 2.6, 0, ct); const rd = add(cyl(0.24, 0.24, 8.3, 10), MC.woodL, 0, 5.4, 0, ct); rd.rotation.z = Math.PI / 2;
  add(tbox(0.8, 2.2, 0.8, 1.6), MC.brick, 2.6, 5.2, -0.6, ct); for (const s of [-1, 1]) add(cyl(0.1, 0.13, 0.4, 10), MC.pot, 2.6 + s * 0.18, 6.5, -0.6, ct);
  add(box(1, 1.95, 0.08), MC.blue, -0.3, 1, 2.33, ct); add(box(1.2, 0.12, 0.14), MC.trim, -0.3, 2.04, 2.34, ct); for (const s of [-1, 1]) add(box(0.1, 2, 0.12), MC.trim, -0.3 + s * 0.55, 1, 2.34, ct); add(new THREE.SphereGeometry(0.05, 8, 6), MC.brass, 0.05, 1, 2.42, ct); windowAt(ct, -2.3, 1.4, 2.31, 1.1, 1.0); windowAt(ct, 1.9, 1.4, 2.31, 1.1, 1.0);
  { const R_ = [], G_ = []; const r = P.rng(4); for (let i = 0; i < 70; i++) { const a = r() * Math.PI, x = -0.3 + Math.cos(a) * (0.95 + r() * 0.2), y = i % 3 ? 2.1 + Math.sin(a) * 0.45 * r() : r() * 2.2; (i % 2 ? R_ : G_).push([new THREE.IcosahedronGeometry(i % 2 ? 0.075 : 0.14, 0), mtx(i % 3 ? x : -0.3 + (r() < 0.5 ? -1 : 1) * 0.85, y, 2.42 + r() * 0.08)]); } add(mergeGeos(G_), MC.bush, 0, 0, 0, ct); add(mergeGeos(R_), MC.pink, 0, 0, 0, ct); }
  picket(fm, 4.9, 15, 3.3, 11.5); for (let i = 0; i < 8; i++) add(cyl(0.3, 0.32, 0.04, 14), MC.stone, 9.3 + 0.1 * Math.sin(i * 2), 0.02, -4.2 + i * 0.7, fm, { cast: false });
  flowers(fm, 5.4, 8.6, -4.5, -3.9, 50, 41, 0.7); flowers(fm, 10.1, 13.5, -4.5, -3.9, 50, 42, 0.7); flowers(fm, 5, 11, 2.7, 3.1, 60, 44, 0.3); flowers(fm, 4.85, 5.4, -3.8, 0, 40, 46, 0.6); flowers(fm, 13.2, 14, -3.8, 0.4, 40, 47, 0.6);
  // five-bar gate (years later)
  const gt = grp(fm, GATE[0], 0, GATE[2] + 0.32); for (const y of [0.2, 0.38, 0.56, 0.74, 0.92]) add(box(2.7, 0.08, 0.05), MC.woodL, 0, y, 0, gt); for (const x of [-1.32, 0, 1.32]) add(box(0.09, 0.86, 0.06), MC.woodL, x, 0.56, 0.01, gt); { const d = add(box(2.75, 0.08, 0.05), MC.woodL, 0, 0.56, 0.03, gt); d.rotation.z = 0.27; } for (const s of [-1, 1]) { add(box(0.2, 1.3, 0.2), MC.wood, s * 1.5, 0.65, 0, gt); } hedge(fm, GATE[0] - 4.1, GATE[2] + 0.32, 5, 1.0, 0.7, 0, 13); hedge(fm, GATE[0] + 4.1, GATE[2] + 0.32, 5, 1.0, 0.7, 0, 14); flowers(fm, GATE[0] - 3, GATE[0] + 3, GATE[2] + 0.6, GATE[2] + 1.3, 40, 51, 0.3);
  const T_ = T0(); for (const [x, z, h] of [[2.2, -9, 6.5], [15.5, -6, 7], [5, -13, 7], [-15, -6, 7], [-3, -17, 8], [19, -12, 7], [14, -15, 8], [GATE[0] - 5, -9, 7], [GATE[0] + 6, -8, 6]]) treeAt(T_, x, z, h, Math.round(x * 5 + z)); const r = P.rng(23);
  for (let i = 0; i < 60; i++) { const x = -120 + r() * 260, z = -28 - r() * 120; (r() < 0.75 ? treeAt : pineAt)(T_, x, z, 6 + r() * 5, i); } flushTrees(T_, fm);
  for (let i = 0; i < 6; i++) hedge(fm, -40 + i * 22, -24 - (i % 3) * 7, 20, 1.4, 1.2, 0.1 * (i % 3 - 1), 60 + i);
  hills(fm, [[-110, -210, 110, 0.42, '#86c254'], [20, -240, 130, 0.42, '#94cc5c'], [150, -210, 110, 0.42, '#78b64c'], [-230, -170, 90, 0.42, '#90c858'], [260, -180, 100, 0.42, '#84c050']]); }

// ---------- HL: a grassy hilltop with a dry-stone wall and sheep, patchwork fields far below ----------
const hl = grp(world, ...HL);
{ const R_ = 46; add(new THREE.SphereGeometry(R_, 60, 30, 0, 6.3, 0, 1.2), MC.meadow, 0, -R_, 0, hl, { cast: false }).material = toon({ map: repTex(lawnTex('#9ad04e', 'rgba(70,140,40,0.5)'), 160, 60) });
  add(new THREE.PlaneGeometry(1500, 1500), MC.patch, 0, -24, 0, hl, { cast: false }).rotation.x = -Math.PI / 2;
  { const S_ = [[], []], r = P.rng(71); for (let i = 0; i < 46; i++) for (let j = 0; j < 3; j++) { const x = -7 + i * 0.3 + (j % 2) * 0.12, z = -3.4 - 0.02 * x * x, y = -(x * x + z * z) / (2 * R_); S_[(i + j) % 2].push([new THREE.DodecahedronGeometry(0.17, 0), mtx(x, y + 0.1 + j * 0.2, z, r() * 3, r() * 3, 0, 1.1, 0.75, 1)]); } add(mergeGeos(S_[0]), MC.stone, 0, 0, 0, hl); add(mergeGeos(S_[1]), MC.grey, 0, 0, 0, hl); }
  const sheep = (x, z, ry, s = 1) => { const y = -(x * x + z * z) / (2 * R_), g = grp(hl, x, y, z, ry); g.scale.setScalar(s); const w = []; const r = P.rng(Math.round(x * 13 + z)); for (let i = 0; i < 16; i++) w.push([new THREE.IcosahedronGeometry(0.17 + r() * 0.05, 1), mtx((r() - 0.5) * 0.6, 0.5 + (r() - 0.5) * 0.26, (r() - 0.5) * 0.34)]); add(mergeGeos(w), MC.white, 0, 0, 0, g); const h = add(new THREE.SphereGeometry(0.13, 12, 10), MC.black, 0.46, 0.62, 0.05, g); h.scale.set(1.15, 1, 0.85); for (const k of [-1, 1]) { add(new THREE.SphereGeometry(0.035, 8, 6), MC.white, 0.55, 0.67, 0.05 + k * 0.07, g); add(box(0.05, 0.05, 0.15), MC.black, 0.42, 0.7, 0.05 + k * 0.15, g); } for (const [a, b] of [[-0.2, -0.12], [0.2, -0.12], [-0.2, 0.12], [0.2, 0.12]]) add(box(0.06, 0.36, 0.06), MC.black, a, 0.18, b, g); };
  sheep(-1.25, -1.0, 0.4); sheep(1.5, -1.6, 2.6); sheep(2.6, -0.4, 0.2, 0.9); sheep(-2.6, -2.2, 0.1, 0.9);
  const T_ = T0(), r = P.rng(77); for (let i = 0; i < 110; i++) { const a = r() * 6.283, d = 60 + r() * 220; const x = Math.sin(a) * d, z = -Math.abs(Math.cos(a) * d); const tmp = T0(); treeAt(tmp, x, z, 7 + r() * 5, i); for (const k in tmp) for (const it of tmp[k]) { it[1] = mtx(0, -24, 0).multiply(it[1]); T_[k].push(it); } } flushTrees(T_, hl);
  for (let i = 0; i < 14; i++) { const x = -70 + (i % 7) * 22 + r() * 6, z = -90 - Math.floor(i / 7) * 50; const g = grp(hl, x, -24, z, r()); add(tbox(6, 4, 5, 1.6), i % 2 ? MC.brick : MC.plaster, 0, 2, 0, g); const c = add(new THREE.ConeGeometry(4.8, 3, 4), MC.slateB, 0, 5.5, 0, g); c.rotation.y = 0.785; }
  const hh = grp(hl, 0, -24, 0); hills(hh, [[-150, -300, 120, 0.5, '#86c254'], [30, -340, 150, 0.5, '#94cc5c'], [210, -300, 130, 0.5, '#78b64c']]); }

// ---------- MA: a big stylised map: green island in a blue sea, toy hills, woods and villages, a dotted line of 140 miles ----------
const ma = grp(world, ...MA);
{ const seaT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4ab4e6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 5; g.lineCap = 'round'; const r = P.rng(3); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 12, x + 28, y); g.quadraticCurveTo(x + 42, y - 12, x + 56, y); g.stroke(); } });
  add(new THREE.PlaneGeometry(1200, 1200), toon({ map: repTex(seaT, 240, 240) }), 0, -0.35, 0, ma, { cast: false }).rotation.x = -Math.PI / 2; ma.children[ma.children.length - 1].userData.ndSkip = true;
  const LL = [[-5.7, 50.1], [-5.2, 50], [-4.1, 50.35], [-3.6, 50.2], [-3.4, 50.6], [-2.45, 50.55], [-1.9, 50.7], [-1.1, 50.75], [0.25, 50.75], [0.97, 50.9], [1.4, 51.15], [1.45, 51.4], [0.5, 51.45], [0.9, 51.6], [1.4, 51.95], [1.75, 52.5], [1.3, 52.95], [0.4, 52.95], [0.35, 53.15], [0.1, 53.6], [-0.1, 54.1], [-0.6, 54.5], [-1.2, 54.65], [-1.4, 55], [-2, 55.8], [-3, 56], [-2.6, 56.3], [-2.1, 57.1], [-2, 57.7], [-4, 57.6], [-3.1, 58.5], [-5, 58.6], [-5.4, 57.8], [-5.9, 56.4], [-5.6, 55.4], [-4.9, 55.7], [-4.9, 54.8], [-3.4, 54.9], [-3.6, 54.5], [-2.9, 54.1], [-3.1, 53.5], [-4.5, 53.35], [-4.6, 52.85], [-4.1, 52.85], [-4.1, 52.4], [-5.2, 51.9], [-4.2, 51.6], [-3.2, 51.4], [-2.7, 51.6], [-3, 51.3], [-4.1, 51.2], [-4.5, 51], [-4.55, 50.8]];
  const xy = LL.map(([lo, la]) => new THREE.Vector2((lo + 1.7) * 43 * 0.09, (la - 51.4) * 69 * 0.09)); const cv = new THREE.SplineCurve([...xy, xy[0]]), isl = new THREE.Shape(cv.getPoints(260));
  const ig = new THREE.ExtrudeGeometry(isl, { depth: 0.34, bevelEnabled: false }); ig.rotateX(-Math.PI / 2); ig.translate(0, -0.345, 0); add(ig, [MC.mapTop, col('#e8c884')], 0, 0, 0, ma);
  const bch = new THREE.ExtrudeGeometry(isl, { depth: 0.06, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.02, bevelSegments: 1 }); bch.rotateX(-Math.PI / 2); add(bch, col('#ffe6a8'), 0, -0.36, 0, ma);
  const T_ = T0(), r = P.rng(12), H_ = { brick: [], slate: [] }; const inI = (x, z) => { let c = false; const p = cv.getPoints(80); for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > -z) !== (p[j].y > -z) && x < (p[j].x - p[i].x) * (-z - p[i].y) / (p[j].y - p[i].y) + p[i].x) c = !c; return c; };
  const nearLine = (x, z) => { const k = Math.min(1, Math.max(0, z / ML1[2])); return Math.abs(x - ML1[0] * k) < 0.75 || Math.hypot(x - ML1[0], z - ML1[2]) < 1 || Math.hypot(x, z) < 1.1 || (z > 0 && Math.abs(x) < 1.4); };
  for (let i = 0; i < 420; i++) { const x = -14 + r() * 28, z = 5 - r() * 42; if (!inI(x, z) || !inI(x + 0.3, z) || nearLine(x, z)) continue; const u = r(); if (u < 0.5) treeAt(T_, x, z, 0.45 + r() * 0.35, i); else if (u < 0.72) pineAt(T_, x, z, 0.5 + r() * 0.4); else if (u < 0.88) { for (let k = 0; k < 4; k++) { const hx = x + (k % 2) * 0.3, hz = z + Math.floor(k / 2) * 0.28; H_.brick.push([box(0.2, 0.17, 0.17), mtx(hx, 0.085, hz)]); H_.slate.push([new THREE.ConeGeometry(0.17, 0.14, 4), mtx(hx, 0.24, hz, 0, 0.785, 0)]); } } else add(new THREE.SphereGeometry(0.5 + r() * 0.4, 14, 8, 0, 6.3, 0, 1.57), z < -14 ? col('#b89a78') : MC.leafC, x, -0.05, z, ma).scale.y = 0.7 + (z < -14 ? 0.7 : 0); }
  flushTrees(T_, ma); add(mergeGeos(H_.brick), MC.brick, 0, 0, 0, ma); add(mergeGeos(H_.slate), MC.red, 0, 0, 0, ma);
  const D_ = []; for (let i = 1; i < 24; i++) { const k = i / 24, x = ML1[0] * k + 0.35 * Math.sin(k * Math.PI), z = ML1[2] * k; D_.push([cyl(0.085, 0.085, 0.03, 14), mtx(x, 0.02, z)]); } add(mergeGeos(D_), MC.red, 0, 0, 0, ma);
  for (const [x, z, k] of [[0, 0, 'blue'], [ML1[0], ML1[2], 'yellow']]) { add(cyl(0.42, 0.42, 0.03, 30), MC.white, x, 0.015, z, ma); add(cyl(0.34, 0.34, 0.035, 30), MC[k], x, 0.018, z, ma); }
  // toy sailing boats
  for (const [x, z] of [[-3.6, 3.8], [5.2, 6], [9, -6]]) { const b = grp(ma, x, -0.3, z, 0.4); add(box(0.6, 0.14, 0.22), MC.red, 0, 0.07, 0, b); add(cyl(0.015, 0.015, 0.7, 6), MC.wood, 0, 0.45, 0, b); const s = new THREE.Shape(); s.moveTo(0.03, 0); s.lineTo(0.36, 0); s.lineTo(0.03, 0.55); add(new THREE.ShapeGeometry(s), toon({ color: '#ffffff', side: THREE.DoubleSide }), 0, 0.2, 0, b); } }

// ---------- HM: two hallways with corded phones (x -10 and +10) ----------
const hm = grp(world, ...HM);
function hall(x, paper, door, frameC, seed) { const h = grp(hm, x, 0, 0); add(box(6, 0.1, 5), MC.floor, 0, -0.05, 0, h, { cast: false }); add(box(6, 3, 0.1), toon({ map: repTex(paper, 5, 2.5) }), 0, 1.5, -1.6, h); add(box(6, 0.18, 0.06), MC.trim, 0, 0.09, -1.53, h); add(box(6, 0.07, 0.06), MC.trim, 0, 1.0, -1.53, h); add(box(6, 0.82, 0.03), MC.cream, 0, 0.55, -1.54, h);
  const s = Math.sign(-x); // furniture on the inner side, so it shows in the narrow half
  const tb = grp(h, s * 0.62, 0, -1.2); add(tbox(0.7, 0.05, 0.4, 1), MC.wood, 0, 0.8, 0, tb); for (const a of [-0.3, 0.3]) add(box(0.05, 0.8, 0.3), MC.woodD, a, 0.4, 0, tb); add(box(0.24, 0.1, 0.2), MC.cream, 0, 0.88, 0.02, tb); add(cyl(0.07, 0.07, 0.03, 16), MC.black, 0, 0.945, 0.03, tb); 
  add(cyl(0.09, 0.07, 0.2, 12), door, -s * 0.24, 0.93, 0, tb); { const G = []; for (let i = 0; i < 9; i++) G.push([new THREE.IcosahedronGeometry(0.055, 0), mtx(-s * 0.24 + 0.1 * Math.cos(i * 2.4), 1.12 + 0.05 * (i % 3), 0.08 * Math.sin(i * 2.4))]); add(mergeGeos(G), door, 0, 0, 0, tb); }
  const fr = grp(h, s * 0.5, 1.85, -1.53); add(box(0.62, 0.5, 0.05), frameC, 0, 0, 0, fr); add(new THREE.PlaneGeometry(0.5, 0.38), toon({ map: paintingTex(seed, ['#a8dcf4', '#8ccc58', '#6ab040', '#ffe070']) }), 0, 0, 0.03, fr, { cast: false }); const f2 = grp(h, -s * 0.62, 1.7, -1.53); add(box(0.4, 0.5, 0.05), frameC, 0, 0, 0, f2); add(new THREE.PlaneGeometry(0.3, 0.4), toon({ map: paintingTex(seed + 3, ['#ffd8b0', '#f0a878', '#c87850', '#fff4c0']) }), 0, 0, 0.03, f2, { cast: false }); 
  add(box(1.0, 2.1, 0.08), door, -s * 1.75, 1.05, -1.52, h); }
hall(-10, paperTex('#ffe9a8', '#ffdb80', '#f0705a', '#7ab050'), MC.teal, MC.wood, 3); hall(10, paperTex('#bfe4f4', '#a4d4ec', '#f48ab0', '#5aa060'), MC.pink, MC.white, 7);

// ---------- the balloon: glossy red skin, knot, string (rebuilt per frame), the hand-written card ----------
await (async () => { try { const ff = new FontFace('PatrickHand', 'url(patrick-hand.woff2)'); await ff.load(); document.fonts.add(ff); } catch (e) { console.log('ERR font ' + e.message); } })();
const balloon = new THREE.Group(); world.add(balloon);
const balSkin = new THREE.Group(); balloon.add(balSkin);
{ const g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y < 0 ? 1 - 0.24 * y * y : 1; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y * 1.18); } g.computeVertexNormals(); add(g, toon({ color: '#f0282a' }), 0, 0, 0, balSkin);
  add(new THREE.ConeGeometry(0.12, 0.16, 10), toon({ color: '#c81c22' }), 0, -1.23, 0, balSkin); }
const balGl = [add(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }), 0, 0, 0, world, { cast: false }), add(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }), 0, 0, 0, world, { cast: false })]; balGl.forEach((m) => { m.userData.ndSkip = true; m.renderOrder = 3; });
const wrink = []; for (let i = 0; i < 5; i++) { const t = add(new THREE.TorusGeometry(0.5 + 0.09 * i, 0.012, 6, 20, 1.1), toon({ color: '#a81a20' }), 0, 0, 0, balSkin, { cast: false }); t.position.set(-0.35 + i * 0.17, -0.55, 0.62 - 0.1 * Math.abs(i - 2)); t.rotation.set(-0.5, 0, 1.0 + i * 0.25); wrink.push(t); }
const STR = 26, strM = []; for (let i = 0; i < STR; i++) { const g = cyl(1, 1, 1, 6); strM.push(add(g, col('#fffdf4'), 0, 0, 0, world)); }
const cardTex = canvasTex(1200, 760, (g, w, h) => { g.fillStyle = '#fffaea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7cc0ea'; g.lineWidth = 4; for (let y = 210; y < h - 60; y += 130) { g.beginPath(); g.moveTo(60, y + 100); g.lineTo(w - 60, y + 100); g.stroke(); }
  g.strokeStyle = '#141012'; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, h - 22); g.fillStyle = '#c8beaa'; g.beginPath(); g.arc(w / 2, 78, 30, 0, 7); g.fill(); g.lineWidth = 8; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#2a4ab8'; g.save(); g.translate(w / 2, 300); g.rotate(-0.02); g.font = '172px PatrickHand'; g.fillText('Please return to', 0, 0); g.restore(); g.fillStyle = '#d8262a'; g.save(); g.translate(w / 2, 560); g.rotate(-0.03); g.font = '196px PatrickHand'; g.fillText('Laura Buxton', 0, 0); g.restore();
  const heart = (x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s); g.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.7, y - s * 1.2, x, y - s * 0.3); g.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.6, y - s * 0.2, x, y + s); g.fill(); }; heart(140, 660, 34, '#f0709a'); heart(1060, 655, 34, '#f0709a'); heart(120, 110, 26, '#f0709a'); heart(1080, 110, 26, '#f0709a'); g.strokeStyle = '#3a9a4a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(300, 668); for (let x = 300; x <= 900; x += 20) g.lineTo(x, 668 + 10 * Math.sin(x * 0.06)); g.stroke(); });
cardTex.minFilter = THREE.LinearMipmapLinearFilter;
const card3 = new THREE.Group(); world.add(card3); add(new THREE.BoxGeometry(1, 0.633, 0.012), [MC.cream, MC.cream, MC.cream, MC.cream, new THREE.MeshBasicMaterial({ map: cardTex }), MC.cream], 0, 0, 0, card3);
const thumbs = [-1, 1].map((s) => { const t = add(new THREE.SphereGeometry(1, 14, 10), toon({ color: '#f6c2a6' }), 0, 0, 0, world); t.userData.s = s; return t; });

// ---------- FX pools ----------
const mkPool = (n, geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, n); m.userData.ndSkip = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
const birdM = mkPool(20, (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, 0.1, 0, 0, 0, 0, 0, 0, 0, 0.5, 0.1, 0, 0, 0, 0, 0, -0.05, 0.05]), 3)); g.computeVertexNormals(); return g; })(), new THREE.MeshBasicMaterial({ color: '#3a3646', side: THREE.DoubleSide }));
const petalM = mkPool(60, new THREE.CircleGeometry(0.6, 7), new THREE.MeshBasicMaterial({ color: '#ffd0e0', side: THREE.DoubleSide }));
const leafM = mkPool(90, new THREE.PlaneGeometry(1, 0.6), new THREE.MeshBasicMaterial({ color: '#5aa83e', side: THREE.DoubleSide }));
const windM = mkPool(40, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false }));
const confM = ['#f0282a', '#ffd23e', '#3a7ad8', '#4aa858'].map((c) => mkPool(24, new THREE.PlaneGeometry(1, 0.55), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })));
