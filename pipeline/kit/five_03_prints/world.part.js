// ---------- world ----------
// "Whose footprints": one log cabin (inside z 0 .. -5.4, door at z 0), a porch, snow, and a forest at z > 10.7 where the ground is bare. Inner walls are one-sided planes,
// so a camera may stand behind them. STEPS (the prints) and CUPS come from story.js. No logos or lettering.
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
const rng = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const logT = canvasTex(256, 512, (g, w, h) => { const n = 8, q = h / n; for (let i = 0; i < n; i++) { g.fillStyle = '#ffffff'; g.fillRect(0, i * q, w, q); g.fillStyle = 'rgba(60,20,40,0.30)'; g.fillRect(0, i * q + q * 0.62, w, q * 0.38); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(0, i * q + 6, w, 7); g.fillStyle = 'rgba(24,10,16,0.92)'; g.fillRect(0, i * q - 2, w, 5); g.strokeStyle = 'rgba(60,20,40,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(20 + (i * 71) % 120, i * q + q * 0.45); g.lineTo(90 + (i * 71) % 120, i * q + q * 0.45); g.stroke(); } });
const plkT = canvasTex(512, 512, (g, w, h) => { const n = 6, q = w / n; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#f0e4dc'; g.fillRect(i * q, 0, q, h); g.fillStyle = 'rgba(40,14,24,0.75)'; g.fillRect(i * q, 0, 4, h); g.strokeStyle = 'rgba(70,30,40,0.28)'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { const x = i * q + 22 + k * 20, y = (i * 137 + k * 190) % 420; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 70); g.stroke(); } } });
const snowT = canvasTex(1024, 1024, (g, w, h) => { const r = rng(7); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const x = r() * w, y = r() * h, l = 50 + 100 * r(); g.strokeStyle = `rgba(110,150,210,${0.2 + 0.22 * r()})`; g.lineWidth = 3 + 4 * r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - 16, x + l, y + 4); g.stroke(); } for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(140,175,225,0.4)'; g.beginPath(); g.arc(r() * w, r() * h, 2 + 3 * r(), 0, 7); g.fill(); } });
const needT = canvasTex(1024, 1024, (g, w, h) => { const r = rng(11); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, a = r() * 6.3, l = 14 + 22 * r(); g.strokeStyle = ['rgba(50,24,20,0.55)', 'rgba(255,214,150,0.5)', 'rgba(60,90,50,0.45)'][i % 3]; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
// one deep boot print, heel at the bottom of the picture, toe at the top: a broad ribbed sole, an arch, a separate heel
const bootT = canvasTex(256, 512, (g, w, h) => {
  const sole = () => { g.beginPath(); g.moveTo(70, 300); g.bezierCurveTo(30, 210, 34, 60, 120, 34); g.bezierCurveTo(206, 22, 236, 150, 196, 300); g.closePath(); }, heel = () => { g.beginPath(); g.moveTo(74, 350); g.lineTo(188, 350); g.bezierCurveTo(200, 440, 176, 484, 131, 484); g.bezierCurveTo(86, 484, 62, 440, 74, 350); g.closePath(); };
  g.lineJoin = 'round'; for (const p of [sole, heel]) { p(); g.lineWidth = 34; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke(); } for (const p of [sole, heel]) { p(); g.lineWidth = 14; g.strokeStyle = '#101428'; g.stroke(); g.fillStyle = '#2a4076'; g.fill(); g.save(); p(); g.clip(); g.fillStyle = '#141f48'; g.fillRect(0, 0, 110, h); g.strokeStyle = '#6486c4'; g.lineWidth = 9; for (let y = 74; y < 480; y += 38) { g.beginPath(); g.moveTo(20, y + 12); g.lineTo(130, y - 6); g.lineTo(240, y + 12); g.stroke(); } g.restore(); } });
const MC = { log: toon({ map: repTex(logT, 1, 1), color: '#b06a3c' }), plk: toon({ map: repTex(plkT, 2, 1), color: '#c08a62' }), flo: toon({ map: repTex(plkT, 3, 1), color: '#94604a' }), cei: toon({ map: repTex(plkT, 3, 1), color: '#a87450' }), wood: col('#a8683a'), woodD: col('#6e4028'), woodL: col('#d8a068'), snow: col('#f4f9ff'), gl: lit('#bfe0f6'), slat: lit('#4a2a22'), ice: col('#cfe6fa'), sheet: col('#fff4e2'), black: lit('#08060c'), dark: lit('#0f0b16'), iron: col('#3c4254'), fire: lit('#ff9a34'), lamp: lit('#ffd98a') };
const stars = new THREE.Object3D(), moon = new THREE.Object3D(); scene.add(stars, moon);
const plane = (w, h, x, y, z, ry, p, m, rx_ = 0) => { const q = add(new THREE.PlaneGeometry(w, h), m, x, y, z, p, NC); q.rotation.set(rx_, ry, 0); q.userData.nd = ndFront; return q; };
const uvm = (mat, a, b) => { const m = mat.clone(); m.map = mat.map.clone(); m.map.repeat.set(a, b); m.map.needsUpdate = true; return m; };
const PI = Math.PI, HX = 2.5, DEEP = 5.4, HY = 2.75, DW = 0.75, DH = 2.15, HZ = -2.4, HH_ = 0.5;       // half width, depth, ceiling, half door, door height, hatch centre, half hatch
const LUMP = new THREE.SphereGeometry(1, 20, 12);
// ---------- outside ----------
const out = grp(world);
{ const g = add(new THREE.PlaneGeometry(160, 160), uvm(toon({ map: repTex(snowT, 1, 1), color: '#eef5ff' }), 34, 34), 0, 0, 0, out, NC); g.rotation.x = -PI / 2; }
const LANE = (x, z) => Math.abs(x) < 2.4 && z > 0 && z < 17;
{ const r = rng(23); for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 34, z = -14 + r() * 26; if (LANE(x, z) || (Math.abs(x) < 4 && z < 0.6)) continue; const s = 0.5 + 1.2 * r(); const m = add(LUMP, MC.snow, x, -0.05 * s, z, out, NC); m.scale.set(s, 0.2 * s, s * 0.7); } }
// bare ground under the trees: a wavy edge; the snow stops here, so the prints stop here too
const EDGE = 10.75; { const s = new THREE.Shape(), e = (x) => EDGE + 0.16 * Math.sin(x * 1.9) + 0.1 * Math.sin(x * 4.3 + 1) + 0.02 * x * x * 0.3; s.moveTo(-26, -(e(-10) + 0)); for (let x = -10; x <= 10; x += 0.2) s.lineTo(x, -e(x)); s.lineTo(26, -e(10)); s.lineTo(26, -60); s.lineTo(-26, -60); const g = new THREE.ShapeGeometry(s), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 2.6, p.getY(i) / 2.6); const m = add(g, toon({ map: repTex(needT, 1, 1), color: '#8a6a50' }), 0, 0.012, 0, out, NC); m.rotation.x = -PI / 2;
  for (let x = -7; x <= 7; x += 0.34) { const l = add(LUMP, MC.snow, x, 0.0, e(x) - 0.05, out, NC); l.scale.set(0.27, 0.045 + 0.02 * Math.sin(x * 7), 0.13); } }
const TR1 = col('#5a3c34'), GA = col('#2c6a5c'), GB = col('#38806a');
const pine = (x, z, h, low, k) => { const g = grp(out, x, 0, z, k * 1.7), rw = 0.055 * h; add(cyl(rw * 0.5, rw, h * 0.75, 10), TR1, 0, h * 0.375, 0, g); const n = 4, b0 = low; for (let i = 0; i < n; i++) { const u = i / n, y = b0 + (h - b0) * u, hh = (h - b0) * 0.42, rr = h * 0.25 * (1 - u * 0.72); add(new THREE.ConeGeometry(rr, hh, 11), i % 2 ? GA : GB, 0, y + hh / 2, 0, g); add(new THREE.ConeGeometry(rr * 0.74, hh * 0.72, 11), MC.snow, 0, y + hh * 0.655, 0, g, NC); } };
{ const r = rng(5), near = [[-2.7, 12.2, 7.4], [2.9, 12.0, 8], [-1.7, 16.5, 8.4], [2.2, 17.5, 8], [-4.8, 13.4, 8], [5.1, 14, 7.6], [0.5, 20.5, 9], [-3.4, 20, 8], [3.9, 21.5, 8.4], [-6.6, 16.5, 8], [6.8, 18, 8.8], [-1.4, 25, 9], [1.8, 26, 9], [-5, 25, 9], [5.2, 27, 9], [-8.6, 21, 9], [8.8, 24, 9]]; near.forEach(([x, z, h], i) => pine(x, z, h, 2.5 + 0.25 * (i % 3), i));
  for (let i = 0; i < 30; i++) { const a = i / 30, sd = i % 2 ? 1 : -1; pine(sd * (4.6 + 9 * r()), -9 + 16 * r(), 4.4 + 3 * r(), 0.5, i); if (i < 14) pine((i - 6.5) * 2.1 + r(), -11 - 5 * r(), 7 + 3 * r(), 0.6, i); void a; } }
// ---------- the cabin from outside: gable to the front, an attic with a small dark window ----------
const cab = grp(out), porch = grp(out), winM = lit('#ffcf7a'); const WX = 2.85, WY = 2.95, PK = 5.15;
{ const lm = uvm(MC.log, 1, 1), gs = new THREE.Shape(); gs.moveTo(-WX, 0); gs.lineTo(WX, 0); gs.lineTo(WX, WY); gs.lineTo(0, PK); gs.lineTo(-WX, WY); gs.closePath(); const hole = new THREE.Path(); hole.moveTo(-DW, 0.12); hole.lineTo(-DW, DH); hole.lineTo(DW, DH); hole.lineTo(DW, 0.12); hole.closePath(); gs.holes.push(hole); const g = new THREE.ShapeGeometry(gs), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.4, p.getY(i) / 2.3); const f = add(g, lm, 0, 0, 0.12, cab, NC); f.userData.nd = ndFront;
  for (const s of [-1, 1]) { plane(DEEP + 0.4, WY, s * WX, WY / 2, -DEEP / 2, s * PI / 2, cab, uvm(MC.log, 3, 1.3)); for (let i = 0; i < 8; i++) { const l = add(cyl(0.15, 0.15, 0.34, 14), MC.woodL, s * WX, 0.18 + i * 0.36, 0.1, cab); l.rotation.x = PI / 2; } }
  const L = Math.hypot(WX + 0.55, (PK - WY) * (WX + 0.55) / WX), ang = Math.atan2(PK - WY, WX); for (const s of [-1, 1]) { const g2 = grp(cab, s * (WX + 0.55) / 2, PK - L / 2 * Math.sin(ang) + 0.08, -DEEP / 2 + 0.5); g2.rotation.z = -s * ang; add(box(L, 0.14, DEEP + 1.9), MC.woodD, 0, 0, 0, g2, NC); const sn = add(box(L + 0.1, 0.3, DEEP + 2.0), MC.snow, 0, 0.2, 0, g2, NC); void sn; for (let i = 0; i < 6; i++) { const l = add(LUMP, MC.snow, (i - 2.5) * L / 6, 0.08, (DEEP + 1.95) / 2, g2, NC); l.scale.set(0.34, 0.2, 0.14); } for (let i = 0; i < 7; i++) { const c = add(new THREE.ConeGeometry(0.045, 0.24 + 0.16 * ((i * 5) % 3), 8), MC.ice, (i - 3) * L / 7.4, -0.2, (DEEP + 1.8) / 2, g2, NC); c.rotation.z = PI + s * ang; } }
  // attic window
  add(box(0.92, 0.78, 0.08), MC.woodL, 0, 3.6, 0.15, cab, NC); add(box(0.74, 0.6, 0.02), MC.black, 0, 3.6, 0.2, cab, NC); add(box(1.0, 0.1, 0.2), MC.snow, 0, 3.24, 0.2, cab, NC);
  // two windows beside the door, porch, lamp, firewood
  for (const s of [-1, 1]) { add(box(0.9, 1.0, 0.08), MC.woodL, s * 1.75, 1.6, 0.15, cab, NC); add(box(0.72, 0.82, 0.02), winM, s * 1.75, 1.6, 0.2, cab, NC); add(box(0.05, 0.82, 0.03), MC.woodL, s * 1.75, 1.6, 0.21, cab, NC); add(box(0.72, 0.05, 0.03), MC.woodL, s * 1.75, 1.6, 0.21, cab, NC); add(box(1.0, 0.12, 0.24), MC.snow, s * 1.75, 1.13, 0.2, cab, NC); }
  add(box(3.4, 0.12, 1.5), uvm(MC.flo, 3, 1), 0, 0.06, 0.86, porch, NC); for (const s of [-1, 1]) { const m = add(LUMP, MC.snow, s * 2.2, 0, 1.0, cab, NC); m.scale.set(0.8, 0.4, 0.75); }
  add(box(0.05, 0.05, 0.2), MC.iron, 1.0, 2.42, 0.2, cab, NC); add(cyl(0.09, 0.09, 0.22, 12), MC.lamp, 1.0, 2.26, 0.32, cab, NC); add(new THREE.ConeGeometry(0.14, 0.12, 12), MC.iron, 1.0, 2.43, 0.32, cab, NC);
}
// ---------- the prints: heel towards the cabin, toes towards the trees ----------
const decal = (c, o = 1) => new THREE.MeshBasicMaterial({ map: bootT, transparent: true, opacity: o, color: c, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: true });
const stepsM = STEPS.map(([x, z, s]) => { const m = add(new THREE.PlaneGeometry(0.33, 0.66), decal('#ffffff'), x, 0.02, z, out, NC); m.rotation.set(-PI / 2, 0, PI + s * 0.12); m.scale.x = s; m.material.side = THREE.DoubleSide; m.userData.ndSkip = true; m.renderOrder = 1; m.userData.z = z; return m; });
const ownM = Array.from({ length: 17 }, (_, i) => { const s = i % 2 ? 1 : -1, z = 1.9 + i * 0.52, m = add(new THREE.PlaneGeometry(0.15, 0.31), decal('#c8dcf6', 0.75), 0.78 + s * 0.1, 0.018, z, out, NC); m.rotation.set(-PI / 2, 0, PI); m.userData.ndSkip = true; m.renderOrder = 1; m.userData.z = z; return m; });
// ---------- the room (z 0 .. -5.4). Inner walls are one-sided: a camera may stand behind them ----------
const room = grp(world), trim = grp(room), backB = grp(room), frontB = grp(room);
{ plane(2 * HX, DEEP, 0, 0.115, -DEEP / 2, 0, room, uvm(MC.flo, 3, 1), -PI / 2); for (const s of [-1, 1]) plane(DEEP, HY, s * HX, HY / 2, -DEEP / 2, -s * PI / 2, room, uvm(MC.plk, 2.6, 1)); plane(2 * HX, HY, 0, HY / 2, -DEEP, 0, backB, uvm(MC.plk, 2.4, 1));
  for (const s of [-1, 1]) plane(HX - DW, HY, s * (HX + DW) / 2, HY / 2, -0.02, PI, frontB, uvm(MC.plk, 0.9, 1)); plane(2 * DW, HY - DH, 0, (HY + DH) / 2, -0.02, PI, frontB, uvm(MC.plk, 0.7, 0.2));
  for (const s of [-1, 1]) add(box(0.12, DH, 0.24), MC.woodD, s * (DW + 0.05), DH / 2, 0.05, frontB, NC); add(box(2 * DW + 0.22, 0.12, 0.24), MC.woodD, 0, DH + 0.05, 0.05, frontB, NC);
  // ceiling around the hatch
  const cm = (a, b) => uvm(MC.cei, a, b), c = (w, d, x, z) => plane(w, d, x, HY, z, 0, room, cm(w / 1.7, 1), PI / 2); c(2 * HX, -(HZ + HH_), 0, (HZ + HH_) / 2); c(2 * HX, DEEP + HZ - HH_, 0, (-DEEP + HZ - HH_) / 2); for (const s of [-1, 1]) c(HX - HH_, 2 * HH_, s * (HX + HH_) / 2, HZ);
  for (const s of [-1, 1]) { add(box(0.1, 0.07, 2 * HH_ + 0.2), MC.woodD, s * (HH_ + 0.05), HY - 0.03, HZ, trim, NC); add(box(2 * HH_ + 0.2, 0.07, 0.1), MC.woodD, 0, HY - 0.03, HZ + s * (HH_ + 0.05), trim, NC); }
  for (const z of [-0.7, -4.2]) add(box(2 * HX, 0.16, 0.18), MC.woodD, 0, HY - 0.08, z, trim, NC); }
const attic = grp(room); { const h = 0.9, m = MC.dark; for (const s of [-1, 1]) { plane(2 * HH_, h, s * HH_, HY + h / 2, HZ, -s * PI / 2, attic, m); plane(2 * HH_, h, 0, HY + h / 2, HZ + s * HH_, s > 0 ? PI : 0, attic, m); } plane(1.0, 1.0, 0, HY + h, HZ, 0, attic, MC.black, PI / 2); }
const lid = grp(room, 0, HY - 0.0, HZ); add(box(2 * HH_ - 0.02, 0.05, 2 * HH_ - 0.02), uvm(MC.flo, 1, 1), 0, 0, 0, lid, NC); { const r = add(new THREE.TorusGeometry(0.06, 0.014, 8, 20), MC.iron, 0, -0.08, 0.32, lid, NC); void r; }
// window and one bed at the back wall
{ add(box(1.3, 1.1, 0.06), MC.woodL, 0, 1.75, -DEEP + 0.03, backB, NC); add(box(1.12, 0.92, 0.02), MC.gl, 0, 1.75, -DEEP + 0.065, backB, NC); add(box(0.06, 0.92, 0.03), MC.woodL, 0, 1.75, -DEEP + 0.08, backB, NC); add(box(1.12, 0.06, 0.03), MC.woodL, 0, 1.75, -DEEP + 0.08, backB, NC); for (const s of [-1, 1]) add(box(0.3, 1.25, 0.05), col('#d05048'), s * 0.72, 1.72, -DEEP + 0.1, backB, NC); }
const BLK = ['#e0704a', '#4a8ac8', '#58a878', '#d8b048', '#8a68c0'];
const bed = (p, x, z, y, rot, c, legs) => { const g = grp(p, x, y, z, rot); add(box(1.95, 0.1, 0.9), MC.woodD, 0, 0, 0, g, NC); add(box(1.88, 0.16, 0.84), MC.sheet, 0, 0.12, 0, g, NC); add(box(1.3, 0.2, 0.9), col(c), 0.28, 0.14, 0, g, NC); const q = add(LUMP, MC.sheet, -0.7, 0.26, 0, g, NC); q.scale.set(0.22, 0.1, 0.32); if (legs) for (const a of [-1, 1]) for (const b of [-1, 1]) add(box(0.09, legs, 0.09), MC.wood, a * 0.95, -y + legs / 2, b * 0.42, g, NC); };
const bunks = grp(room); for (const s of [-1, 1]) { bed(bunks, s * 1.98, -3.4, 0.52, PI / 2, BLK[s > 0 ? 0 : 1], 1.95); bed(bunks, s * 1.98, -3.4, 1.5, PI / 2, BLK[s > 0 ? 2 : 3]); }
for (let i = 0; i < 8; i++) add(box(0.9, 0.03, 0.13), MC.slat, -1.98, 0.455, -4.2 + i * 0.24, bunks, NC);
bed(backB, 0, -4.9, 0.5, 0, BLK[4], 0.8);
// a small iron stove in the front right corner
{ const g = grp(room, 2.0, 0.12, -1.35); add(cyl(0.3, 0.3, 0.75, 18), MC.iron, 0, 0.42, 0, g); add(cyl(0.34, 0.34, 0.06, 18), MC.iron, 0, 0.82, 0, g); add(cyl(0.07, 0.07, 1.9, 12), MC.iron, 0, 1.75, 0, g); add(box(0.04, 0.24, 0.3), MC.fire, -0.29, 0.42, 0, g, NC); }
// the door: hinge at x = +DW, opens into the room
const doorG = grp(room, DW, 0.12, -0.02); add(box(2 * DW, DH - 0.14, 0.07), uvm(toon({ map: repTex(plkT, 1, 1), color: '#c8844a' }), 0.8, 1), -DW, (DH - 0.14) / 2, 0, doorG, NC); for (const y of [0.45, 1.6]) add(box(2 * DW - 0.1, 0.13, 0.1), MC.woodD, -DW, y, 0, doorG, NC); for (const s of [-1, 1]) add(LUMP, MC.iron, -2 * DW + 0.14, 1.0, s * 0.08, doorG, NC).scale.setScalar(0.05);
// ---------- the table and the SIX cups: one in the colour of each person, and one more ----------
const TB = [0, -3.0], TY = 0.9; { const g = grp(room, TB[0], 0, TB[1]); add(box(1.75, 0.07, 0.86), uvm(toon({ map: repTex(plkT, 1, 1), color: '#e0a868' }), 1, 1), 0, TY - 0.035, 0, g, NC); add(box(1.6, 0.1, 0.72), MC.woodD, 0, TY - 0.12, 0, g, NC); for (const a of [-1, 1]) for (const b of [-1, 1]) add(box(0.09, TY - 0.14, 0.09), MC.wood, a * 0.74, (TY - 0.14) / 2 + 0.06, b * 0.33, g, NC); }
const cupM = CUPS.map(([x, z, c]) => { const g = grp(room, TB[0] + x, TY, TB[1] + z, 0.3 + x * 0.6), m = col(c); add(cyl(0.085, 0.07, 0.17, 20), m, 0, 0.085, 0, g); add(cyl(0.072, 0.072, 0.01, 20), col('#5a2c1c'), 0, 0.169, 0, g, NC); const h = add(new THREE.TorusGeometry(0.05, 0.016, 8, 18), m, 0.1, 0.09, 0, g, NC); void h; add(cyl(0.0865, 0.0845, 0.025, 20), MC.sheet, 0, 0.13, 0, g, NC); return g; });
// ---------- lights ----------
const roomL = new THREE.PointLight('#ffd9a0', 0, 9, 1.0); scene.add(roomL);
// ---------- FX pools ----------
const mkPool = (n, geo, mat, o = 0) => { const m = new THREE.InstancedMesh(geo, mat, n); m.userData.ndSkip = true; m.frustumCulled = false; m.count = 0; m.renderOrder = o; scene.add(m); return m; };
const flakeM = mkPool(260, new THREE.CircleGeometry(0.5, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), 5);
const dustM = mkPool(120, new THREE.CircleGeometry(0.5, 7), new THREE.MeshBasicMaterial({ color: '#e8c89a', fog: false }), 6);
const softT = canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0.75)'); r.addColorStop(0.6, 'rgba(255,255,255,0.28)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const steamM = mkPool(60, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softT, transparent: true, opacity: 0.55, depthWrite: false, fog: false }), 4), smokeM = mkPool(30, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: softT, transparent: true, opacity: 0.6, depthWrite: false, fog: true }), 0);
// ---------- the two eyes ----------
const eyeC = document.createElement('canvas'); eyeC.width = 512; eyeC.height = 256; const eyeT = new THREE.CanvasTexture(eyeC); eyeT.colorSpace = THREE.SRGBColorSpace;
const eyeM = add(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: eyeT, transparent: true, depthWrite: false, fog: false }), 0, 0, 0, scene, NC); eyeM.userData.ndSkip = true; eyeM.renderOrder = 8; eyeM.visible = false;
