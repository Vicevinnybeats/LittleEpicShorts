// ---------- world ----------
// Alkemade: night sky + bomber at the origin (SKY), fuselage interior (FU), snowy pine forest + village + wreck (FO),
// interrogation room (IR), airfield at dusk (AF). Set origins come from story.js.
// Plain dark paint only: NO roundels, crosses, flags or any insignia on any aircraft or uniform.
const world = new THREE.Group(); scene.add(world);
const col = (c, o = {}) => toon({ color: c, ...o });
const lit = (c) => new THREE.MeshBasicMaterial({ color: c, fog: true });
const glow = (c, o = 0.12) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
const canvasTex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const repTex = (t, rx, ry) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const cyl = (r0, r1, h, n = 16) => new THREE.CylinderGeometry(r0, r1, h, n);
const waterU = { deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, glint: { value: new THREE.Color() } }; // template hook (no sea here)
const ndHide = []; // non-mesh things hidden during the normal-depth pass
const hashW = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

// merge many (geo, matrix) pairs into one geometry (one draw call, still inked)
const mergeGeos = (items) => {
  const pos = [], nor = [];
  for (const [g0, m] of items) { const g = (g0.index ? g0.toNonIndexed() : g0.clone()); g.applyMatrix4(m);
    pos.push(g.attributes.position.array); nor.push(g.attributes.normal.array); }
  const n = pos.reduce((a, p) => a + p.length, 0), P_ = new Float32Array(n), N_ = new Float32Array(n); let k = 0;
  pos.forEach((p, i) => { P_.set(p, k); N_.set(nor[i], k); k += p.length; });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P_, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N_, 3)); return out;
};
const mtx = (x, y, z, rx_ = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx_, ry, rz)), new THREE.Vector3(sx, sy, sz));

const MC = {
  paint: col('#2c302c'), paintD: col('#1a1c1b'), metal: col('#6a6e72'), metalD: col('#3f4246'), prop: col('#1b1b1d'), tyre: col('#1d1d20'),
  glass: new THREE.MeshToonMaterial({ gradientMap: grad, color: '#9fc4e0', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
  frame: col('#2a2d30'), gun: col('#18191b'), canvas: col('#c9b994'), canvasD: col('#8a7a5a'), yellowO: col('#b89a3a'),
  wood: col('#7a5434'), woodD: col('#5a3a24'), ammo: col('#4f5a3a'), floor: col('#4a4b48'), rib: col('#55595c'), skin: col('#7a8288'),
  trunk: col('#4a3424'), needle: col('#1f4a34'), needle2: col('#2c5c3e'), snowT: col('#e8eef8'), rock: col('#7d8590'), house: col('#c9b89a'), roof: col('#5a3a34'), roofSnow: col('#eef2f8'),
  char: col('#24201e'), charL: col('#3a3330'), ash: col('#6a6560'), burnt: col('#8a6a4a'),
  plaster: col('#cfc6ae'), panel: col('#6a5a46'), desk: col('#5a3e28'), deskTop: col('#6e4c30'), paper: col('#f2ead2'), black: col('#202022'), grey: col('#7f8584'),
  steel: col('#8e969f'), grass: col('#5d6a4a'), concrete: col('#9a9890'), hangar: col('#5f6660'), drum: col('#4a5a3a'), red: col('#9a3a2e'), white: col('#ece8dc'), orange: col('#d9822b'),
};
const winLit = lit('#ffcf72'), lampOn = lit('#fff1c4'), exhaust = lit('#ff9a4a');
MC.snow = toon({ map: repTex(canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#eef3fb'; g.fillRect(0, 0, w, h); const r = P.rng(31);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(150,175,215,0.22)' : 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 4, 1 + r() * 2, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(140,165,210,0.25)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 8, x + 60, y); g.stroke(); } }), 30, 30) });
MC.plank = toon({ map: repTex(P.tex(P.planks(41)), 1, 1), color: '#b89a7a' });
MC.wall = toon({ map: repTex(P.tex(P.plaster(42, 38)), 2, 1), color: '#d8ceb4' });

// ---------- stars + moon (follow the camera, never inked) ----------
const starGeo = new THREE.BufferGeometry(); { const n = 1400, a = new Float32Array(n * 3), cc = new Float32Array(n * 3); const r = P.rng(12);
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, th = r() * 6.283, s = Math.sqrt(1 - u * u); a.set([s * Math.cos(th) * 1000, u * 1000, s * Math.sin(th) * 1000], i * 3); const b = 0.55 + r() * 0.45; cc.set([b, b, b * (0.9 + r() * 0.2)], i * 3); }
  starGeo.setAttribute('position', new THREE.BufferAttribute(a, 3)); starGeo.setAttribute('color', new THREE.BufferAttribute(cc, 3)); }
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 3.2, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, opacity: 1, depthWrite: false }));
stars.renderOrder = -2; scene.add(stars); ndHide.push(stars);
const moonTex = canvasTex(512, 512, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, w * 0.18, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(230,236,255,0.55)'); gr.addColorStop(1, 'rgba(230,236,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.fillStyle = '#f4f2e6'; g.beginPath(); g.arc(w / 2, w / 2, w * 0.2, 0, 7); g.fill(); g.fillStyle = 'rgba(190,190,180,0.5)'; for (const [x, y, r] of [[-30, -20, 22], [25, 10, 16], [-5, 35, 12], [30, -32, 9]]) { g.beginPath(); g.arc(w / 2 + x, w / 2 + y, r, 0, 7); g.fill(); } });
const moon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, fog: false, depthWrite: false }));
moon.userData.ndSkip = true; moon.renderOrder = -1; scene.add(moon);

// ---------- the bomber (four engines, twin fins, glass turrets; plain dark paint, no markings) ----------
function makeBomber(onGround = false) {
  const g = new THREE.Group(), parts = { props: [], fires: [] };
  const fus = new THREE.Group(); g.add(fus);
  const body = add(cyl(1.05, 0.55, 15, 20), MC.paint, -2.5, 0, 0, fus); body.rotation.z = Math.PI / 2;          // tapers to the tail
  const front = add(cyl(1.0, 1.05, 4, 20), MC.paint, 7, 0, 0, fus); front.rotation.z = Math.PI / 2;
  add(new THREE.SphereGeometry(1.0, 20, 12), MC.paint, 9, 0, 0, fus).scale.set(1.4, 1, 1);
  add(box(16, 0.5, 1.4), MC.paintD, -1, -0.85, 0, fus);                                                        // dark belly / bomb bay
  // nose turret + bomb-aimer blister + cockpit canopy
  add(new THREE.SphereGeometry(0.62, 16, 10), MC.glass, 10.4, 0.1, 0, fus); add(new THREE.TorusGeometry(0.62, 0.05, 6, 20), MC.frame, 10.4, 0.1, 0, fus).rotation.y = Math.PI / 2;
  const can = add(new THREE.SphereGeometry(0.9, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), MC.glass, 6.8, 0.85, 0, fus); can.scale.set(1.7, 0.8, 0.85);
  for (const x of [5.9, 6.8, 7.7]) { const f = add(new THREE.TorusGeometry(0.75, 0.035, 5, 16, Math.PI), MC.frame, x, 0.85, 0, fus); f.rotation.y = Math.PI / 2; f.scale.y = 0.85; }
  // mid-upper turret
  add(new THREE.SphereGeometry(0.45, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), MC.glass, -3.2, 0.95, 0, fus); add(cyl(0.48, 0.48, 0.12, 14), MC.frame, -3.2, 0.95, 0, fus);
  for (const s of [-1, 1]) add(cyl(0.025, 0.025, 1.0, 5), MC.gun, -3.7, 1.25, s * 0.12, fus).rotation.z = Math.PI / 2;
  // wings with four engines
  const wing = new THREE.Shape(); wing.moveTo(0, -15.5); wing.lineTo(2.2, -15.5); wing.lineTo(4.4, -2); wing.lineTo(4.4, 2); wing.lineTo(2.2, 15.5); wing.lineTo(0, 15.5); wing.lineTo(-0.6, 2); wing.lineTo(-0.6, -2); wing.lineTo(0, -15.5);
  const wg = new THREE.ExtrudeGeometry(wing, { depth: 0.32, bevelEnabled: false }); wg.rotateX(Math.PI / 2); add(wg, MC.paint, 1.0, -0.2, 0, g);
  const engZ = [-9.4, -4.6, 4.6, 9.4];
  engZ.forEach((z, i) => { const e = new THREE.Group(); e.position.set(4.6, -0.25, z); g.add(e);
    add(cyl(0.55, 0.45, 3.0, 14), MC.paint, -0.6, 0, 0, e).rotation.z = Math.PI / 2;
    add(cyl(0.58, 0.55, 0.5, 14), MC.metalD, 1.0, 0, 0, e).rotation.z = Math.PI / 2;
    add(new THREE.SphereGeometry(0.22, 10, 8), MC.metal, 1.45, 0, 0, e).scale.set(1.6, 1, 1);
    const pr = new THREE.Group(); pr.position.set(1.5, 0, 0); e.add(pr); for (let k = 0; k < 3; k++) { const b = add(box(0.06, 1.8, 0.2), MC.prop, 0, 0, 0, pr); b.rotation.x = k * 2.094; b.geometry.translate(0, 0.9, 0); }
    const disc = add(new THREE.CircleGeometry(1.9, 28), glow('#c8d0dc', 0.06), 1.55, 0, 0, e, { cast: false }); disc.rotation.y = Math.PI / 2; disc.userData.ndSkip = true;
    for (const s of [-1, 1]) { const ex = add(box(0.5, 0.06, 0.08), exhaust, 0.2, -0.12, s * 0.5, e, { cast: false }); ex.userData.ndSkip = true; }
    parts.props.push(pr); parts['eng' + i] = e; });
  // tailplane + twin fins
  add(box(2.2, 0.18, 10.6), MC.paint, -9.6, 0.25, 0, g);
  for (const s of [-1, 1]) { const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(2.2, 0); fin.lineTo(1.8, 3.1); fin.lineTo(0.3, 3.1); fin.lineTo(0, 0);
    const fg = new THREE.ExtrudeGeometry(fin, { depth: 0.16, bevelEnabled: false }); add(fg, MC.paint, -10.7, -0.9, s * 5.3 - 0.08, g); }
  // rear (tail) turret: glass bubble with a frame and two guns pointing back
  const tur = new THREE.Group(); tur.position.set(-10.9, 0.12, 0); g.add(tur); parts.turret = tur;
  const bub = add(new THREE.SphereGeometry(0.8, 20, 14), MC.glass, 0, 0, 0, tur, { cast: false }); bub.userData.ndSkip = true; bub.renderOrder = 5;
  add(new THREE.TorusGeometry(0.8, 0.045, 6, 24), MC.frame, 0, 0, 0, tur).rotation.y = Math.PI / 2;
  const rh = add(new THREE.TorusGeometry(0.8, 0.045, 6, 24), MC.frame, 0, 0, 0, tur); rh.rotation.x = Math.PI / 2;
  tur.userData.bars = [rh, add(new THREE.TorusGeometry(0.8, 0.045, 6, 24), MC.frame, 0, 0, 0, tur)];   // hidden in close shots (never across his face)
  add(cyl(0.78, 0.7, 0.3, 18), MC.paint, 0, -0.66, 0, tur);
  for (const s of [-1, 1]) for (const y of [-0.12, 0.12]) { const gn = add(cyl(0.03, 0.035, 1.5, 6), MC.gun, -1.3, y, s * 0.32, tur); gn.rotation.z = Math.PI / 2; }
  // undercarriage when parked
  if (onGround) for (const z of [-4.6, 4.6]) { add(cyl(0.12, 0.12, 2.2, 8), MC.metalD, 4.2, -1.4, z, g); const w = add(new THREE.TorusGeometry(0.65, 0.3, 10, 18), MC.tyre, 4.2, -2.55, z, g); }
  if (onGround) { add(cyl(0.08, 0.08, 1.0, 8), MC.metalD, -9.8, -0.9, 0, g); add(new THREE.TorusGeometry(0.25, 0.12, 8, 14), MC.tyre, -9.8, -1.45, 0, g); }
  return { g, ...parts };
}
const bomber = makeBomber(); world.add(bomber.g);

// night fighter: a dark twin-engine silhouette (no markings)
const fighter = new THREE.Group(); world.add(fighter);
{ const fb = add(cyl(0.55, 0.25, 11, 14), MC.paintD, 0, 0, 0, fighter); fb.rotation.z = Math.PI / 2;
  add(new THREE.SphereGeometry(0.6, 12, 8), MC.paintD, 5.3, 0, 0, fighter).scale.set(1.3, 0.95, 1);
  add(new THREE.SphereGeometry(0.45, 12, 8), MC.glass, 4.3, 0.45, 0, fighter).scale.set(1.8, 0.7, 0.9);
  add(box(2.4, 0.22, 20), MC.paintD, 1.0, -0.1, 0, fighter);
  for (const s of [-1, 1]) { add(cyl(0.45, 0.35, 3.2, 12), MC.paintD, 1.8, -0.15, s * 3, fighter).rotation.z = Math.PI / 2; const d = add(new THREE.CircleGeometry(1.3, 20), glow('#9aa4b4', 0.05), 3.5, -0.15, s * 3, fighter, { cast: false }); d.rotation.y = Math.PI / 2; d.userData.ndSkip = true; }
  add(box(1.6, 0.15, 6), MC.paintD, -5.2, 0.2, 0, fighter); add(box(1.5, 2.0, 0.14), MC.paintD, -5.3, 1.0, 0, fighter); }
const muzzle = add(new THREE.SphereGeometry(0.5, 10, 8), glow('#ffe27a', 0.9), 6.4, 0, 0, fighter, { cast: false }); muzzle.userData.ndSkip = true;

// cloud deck below the bomber + painted cloud billboards scattered through the fall
const cloudTexes = []; for (let i = 0; i < 6; i++) { const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0; pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 3); cloudTexes.push(P.tex(c)); }
const fallClouds = [];
{ const r = P.rng(44); for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: cloudTexes[i % 6], transparent: true, opacity: 0.9, fog: true, depthWrite: false, color: '#8a96bc' }));
  const y = i < 45 ? -130 - r() * 40 : -20 - r() * 360; m.userData = { x0: -160 + r() * 320, y, z: -160 + r() * 320, s: (i < 45 ? 40 : 14) + r() * 30, ndSkip: true, sky: false }; m.userData.ndSkip = true; m.renderOrder = 0; world.add(m); fallClouds.push(m); } }
// land far below the flight (snowy fields, dark forests, a river): one painted plane
const landTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#9aa6c4'; g.fillRect(0, 0, w, h); const r = P.rng(9);
  for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.6 ? '#2a3a4a' : '#56667e'; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 60, 8 + r() * 40, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = '#2a3550'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, h * 0.6); for (let x = 0; x <= w; x += 32) g.lineTo(x, h * 0.6 + 60 * Math.sin(x * 0.012)); g.stroke();
  g.strokeStyle = 'rgba(70,80,110,0.5)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(r() * w, r() * h); g.lineTo(r() * w, r() * h); g.stroke(); } });
const land = add(new THREE.PlaneGeometry(6000, 6000), toon({ map: repTex(landTex, 6, 6) }), 0, -600, 0, world, { cast: false }); land.rotation.x = -Math.PI / 2;

// ---------- fuselage interior (FU): a tube open towards +z, looking at the rear; turret doors at x -6 ----------
const fu = new THREE.Group(); fu.position.set(...FU); world.add(fu);
{ const tube = add(new THREE.CylinderGeometry(1.35, 1.35, 13, 24, 1, true, Math.PI * 0.62, Math.PI * 1.76), MC.paint.clone(), -0.5, 1.1, 0, fu, { cast: false }); tube.rotation.z = Math.PI / 2; tube.material = col('#3c4238', { side: THREE.DoubleSide });
  add(box(13, 0.1, 1.2), MC.floor, -0.5, 0.0, 0, fu, { cast: false });
  for (let x = -6.5; x <= 5.5; x += 0.9) { const rb = add(new THREE.TorusGeometry(1.32, 0.05, 5, 20, Math.PI * 1.5), MC.rib, x, 1.1, 0, fu); rb.rotation.y = Math.PI / 2; rb.rotation.z = Math.PI * 0.75; }
  for (const y of [1.9, 0.5]) add(cyl(0.025, 0.025, 13, 5), MC.metal, -0.5, y, -1.2, fu).rotation.z = Math.PI / 2;
  // ammunition tracks to the turret, ammo boxes, oxygen bottles, first-aid box, fire extinguisher
  for (const y of [0.85, 1.0]) add(box(12, 0.06, 0.12), MC.metalD, -0.5, y, -1.05, fu);
  for (let i = 0; i < 4; i++) add(tbox(0.6, 0.4, 0.4, 1), MC.ammo, 2.5 + i * 0.7, 0.25, -0.8, fu);
  for (let i = 0; i < 3; i++) add(cyl(0.12, 0.12, 0.8, 10), MC.yellowO, -1.6 + i * 0.3, 1.6, -1.1, fu);
  add(tbox(0.4, 0.3, 0.2, 1), MC.white, 1.0, 1.7, -1.2, fu); add(box(0.1, 0.25, 0.02), MC.red, 1.0, 1.7, -1.09, fu);
  add(cyl(0.08, 0.08, 0.5, 8), MC.red, 3.8, 1.4, -1.15, fu);
  // rear spar step + turret doors at the tail end
  add(box(0.3, 0.6, 2.4), MC.metalD, -2.5, 0.3, 0, fu);
  for (const s of [-1, 1]) { const d = add(box(0.06, 1.2, 0.45), MC.metalD, -6.4, 1.0, s * 0.26, fu); d.rotation.y = s * 0.6; }
  add(new THREE.CircleGeometry(0.5, 20), lit('#0c1226'), -6.5, 1.0, 0, fu, { cast: false }).rotation.y = Math.PI / 2;
  // the parachute stowage rack on the wall with the pack in it (it burns)
  const rack = new THREE.Group(); rack.position.set(-3.6, 1.15, -1.0); fu.add(rack);
  add(box(0.7, 0.06, 0.5), MC.metal, 0, -0.32, 0.05, rack); add(box(0.7, 0.06, 0.5), MC.metal, 0, 0.32, 0.05, rack);
  for (const x of [-0.35, 0.35]) add(box(0.04, 0.7, 0.04), MC.metal, x, 0, 0.28, rack);
  fu.userData.pack = add(tbox(0.55, 0.5, 0.36, 0.5), MC.canvas, 0, 0, 0.06, rack);
  add(box(0.5, 0.05, 0.02), MC.canvasD, 0, 0.1, 0.25, rack); add(new THREE.TorusGeometry(0.06, 0.02, 6, 10), MC.metal, 0.15, -0.1, 0.26, rack);
  fu.userData.rack = rack;
  // small window
  for (const x of [0.6, 2.6]) add(new THREE.CircleGeometry(0.16, 14), lit('#141c38'), x, 1.6, -1.31, fu, { cast: false });
}

// ---------- snowy forest (FO): terrain, pines, rocks, a village far away, the wreck in a clearing ----------
const fo = new THREE.Group(); fo.position.set(...FO); world.add(fo);
{ const tg = new THREE.PlaneGeometry(500, 500, 200, 200); tg.rotateX(-Math.PI / 2); const pa = tg.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setY(i, terrainH(pa.getX(i), pa.getZ(i))); tg.computeVertexNormals();
  add(tg, MC.snow, 0, 0, 0, fo, { cast: false }); }
const pineAt = (x, z, h, items, sc = 1) => { const y = terrainH(x, z) - 0.3;
  items.trunk.push([cyl(0.12, 0.22, h * 0.4, 6), mtx(x, y + h * 0.2, z)]);
  const n = 4; for (let k = 0; k < n; k++) { const r = (1.9 - k * 0.38) * sc * h / 9, ch = h * 0.34, yy = y + h * 0.25 + k * h * 0.17;
    items.needle.push([new THREE.ConeGeometry(r, ch, 8), mtx(x, yy + ch / 2, z, 0, k * 0.7)]);
    items.snow.push([new THREE.ConeGeometry(r * 0.78, ch * 0.42, 8), mtx(x, yy + ch * 0.74, z, 0, k * 0.7 + 0.3)]); } };
const pines = { trunk: [], needle: [], snow: [] };
{ const r = P.rng(71);
  for (let i = 0; i < 360; i++) { const a = r() * 6.283, d = 7 + r() * 190, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (Math.hypot(x - WRL[0], z - WRL[2]) < 20) continue; if (x > -8 && x < 8 && z > 0 && z < 40) continue; // keep the camera lane open
    pineAt(x, z, 9 + r() * 9, pines, 0.9 + r() * 0.3); } }
add(mergeGeos(pines.trunk), MC.trunk, 0, 0, 0, fo); add(mergeGeos(pines.needle), MC.needle, 0, 0, 0, fo); add(mergeGeos(pines.snow), MC.snowT, 0, 0, 0, fo);
// hero pine next to the landing spot (its branches move when he falls through them)
const hero = new THREE.Group(); hero.position.set(-2.6, terrainH(-2.6, -1.8) - 0.3, -1.8); fo.add(hero);
add(cyl(0.18, 0.32, 13, 8), MC.trunk, 0, 6.5, 0, hero);
const heroBr = [];
for (let k = 0; k < 9; k++) { const br = new THREE.Group(); br.position.set(0, 3 + k * 1.15, 0); br.rotation.y = k * 1.9; hero.add(br);
  const L = 3.4 - k * 0.3; const nb = add(new THREE.ConeGeometry(0.5, L, 6), MC.needle2, L / 2, 0, 0, br); nb.rotation.z = -Math.PI / 2 - 0.25; nb.scale.set(1, 1, 0.45);
  const sb = add(new THREE.ConeGeometry(0.32, L * 0.9, 6), MC.snowT, L / 2, 0.24, 0, br); sb.rotation.z = -Math.PI / 2 - 0.25; sb.scale.set(1, 1, 0.3);
  br.userData = { ph: k * 1.3, ry: br.rotation.y }; heroBr.push(br); }
add(new THREE.ConeGeometry(0.8, 2.4, 8), MC.needle2, 0, 13.6, 0, hero);
// broken branches + rocks near the landing
const twigs = [];
{ const r = P.rng(5); for (let i = 0; i < 7; i++) { const x = -2 + r() * 4, z = -1 + r() * 3; const t = add(cyl(0.04, 0.07, 0.8 + r() * 0.8, 5), MC.trunk, x, terrainH(x, z) + 0.06, z, fo); t.rotation.set(Math.PI / 2, 0, r() * 3); twigs.push(t);
  const nb = add(new THREE.ConeGeometry(0.22, 0.7, 6), MC.needle2, x + 0.2, terrainH(x, z) + 0.1, z, fo); nb.rotation.set(Math.PI / 2, 0, r() * 3); twigs.push(nb); }
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = 6 + r() * 14, x = Math.cos(a) * d, z = Math.sin(a) * d; const s = 0.4 + r() * 0.9; const m = add(new THREE.DodecahedronGeometry(s, 0), MC.rock, x, terrainH(x, z) + s * 0.2, z, fo); m.scale.y = 0.6;
    add(new THREE.SphereGeometry(s * 0.9, 10, 6, 0, 6.3, 0, 1.2), MC.snowT, x, terrainH(x, z) + s * 0.35, z, fo).scale.y = 0.5; } }
// the deep snow hollow he lands in (rim of thrown snow)
const rimM = add(new THREE.TorusGeometry(1.6, 0.35, 8, 24), MC.snowT, 0, -0.15, 0, fo); rimM.rotation.x = Math.PI / 2; rimM.scale.set(1, 1, 0.6);
// village: houses with lit windows on the far slope (z +70..+110), a plain bell tower (no symbols)
const houses = new THREE.Group(); fo.add(houses); const vwin = [];
{ const r = P.rng(13); for (let i = 0; i < 9; i++) { const x = -40 + i * 10 + r() * 4, z = 85 + r() * 25, y = terrainH(x, z); const hgrp = new THREE.Group(); hgrp.position.set(x, y, z); hgrp.rotation.y = r() * 0.6 - 0.3; houses.add(hgrp);
  add(tbox(5, 3.2, 4, 2), MC.house, 0, 1.6, 0, hgrp); const rf = add(cyl(0.01, 3.3, 2.4, 4), MC.roof, 0, 4.4, 0, hgrp); rf.rotation.y = Math.PI / 4; rf.scale.set(1.15, 1, 0.9);
  add(cyl(0.01, 3.0, 0.5, 4), MC.roofSnow, 0, 5.3, 0, hgrp).rotation.y = Math.PI / 4;
  for (const dx of [-1.3, 1.3]) vwin.push(add(box(0.8, 0.9, 0.05), winLit, dx, 1.8, -2.03, hgrp, { cast: false }));
  add(box(0.4, 1.2, 0.4), MC.house, 1.5, 4.8, 0.6, hgrp); }
  const tw = new THREE.Group(); tw.position.set(8, terrainH(8, 118), 118); houses.add(tw); add(tbox(3, 12, 3, 2), MC.house, 0, 6, 0, tw); add(new THREE.ConeGeometry(2.4, 5, 4), MC.roof, 0, 14.5, 0, tw).rotation.y = Math.PI / 4;
  vwin.push(add(box(0.8, 1.2, 0.05), winLit, 0, 9, -1.53, tw, { cast: false })); }
// the wreck in the clearing: burned fuselage pieces, a wing, an engine, scorched snow, smoke
const wreck = new THREE.Group(); wreck.position.set(...WRL); fo.add(wreck);
{ const scorch = add(new THREE.CircleGeometry(9, 24), toon({ color: '#3a3532', transparent: true, opacity: 0.75 }), 0, 0.05, 0, wreck, { cast: false }); scorch.rotation.x = -Math.PI / 2; scorch.scale.set(1.3, 0.8, 1);
  const f1 = add(new THREE.CylinderGeometry(1.0, 1.0, 6, 16, 1, true, 0.4, 4.6), col('#28241f', { side: THREE.DoubleSide }), -2, 0.75, 0, wreck); f1.rotation.set(0.15, 0, Math.PI / 2 + 0.12);
  for (let x = -4.5; x <= 0.5; x += 0.9) { const rb = add(new THREE.TorusGeometry(1.0, 0.06, 5, 14, Math.PI * 1.2), MC.charL, x, 0.8, 0, wreck); rb.rotation.y = Math.PI / 2; rb.rotation.z = 0.3 + (x * 0.7) % 0.5; }
  const tail = add(cyl(0.7, 0.45, 4, 14), MC.char, 4, 0.7, 1.6, wreck); tail.rotation.set(0.2, 0.5, Math.PI / 2 - 0.25);
  const fin = add(box(1.8, 2.6, 0.14), MC.char, 6, 1.6, 2.6, wreck); fin.rotation.set(0.3, 0.4, -0.35);
  const wg = add(box(3.8, 0.25, 9), MC.charL, -3, 0.3, -6, wreck); wg.rotation.set(0.1, 0.4, 0.12);
  const en = add(cyl(0.5, 0.45, 2.4, 12), MC.char, -5, 0.6, -8.5, wreck); en.rotation.set(0.4, 0, Math.PI / 2 + 0.3);
  for (let k = 0; k < 3; k++) { const b = add(box(0.08, 1.7, 0.22), MC.prop, -6.3, 0.7, -8.8, wreck); b.rotation.x = k * 2.1 + 0.3; }
  const r = P.rng(19); for (let i = 0; i < 18; i++) { const m = add(box(0.3 + r() * 0.9, 0.05, 0.2 + r() * 0.6), i % 2 ? MC.char : MC.metalD, -7 + r() * 14, 0.1, -7 + r() * 13, wreck); m.rotation.set(r() * 0.5, r() * 3, r() * 0.5); }
  // the burned parachute: grey-brown cloth with holes and the unused harness straps
  const cloth = new THREE.PlaneGeometry(2.4, 1.6, 24, 16); { const pa = cloth.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.12 * Math.sin(pa.getX(i) * 4) * Math.cos(pa.getY(i) * 5)); cloth.computeVertexNormals(); }
  const clothTex = canvasTex(512, 340, (g, w, h) => { g.fillStyle = '#b8ae98'; g.fillRect(0, 0, w, h); const rr = P.rng(3);
    for (let i = 0; i < 26; i++) { const x = rr() * w, y = rr() * h, rad = 10 + rr() * 40; const gr = g.createRadialGradient(x, y, rad * 0.3, x, y, rad); gr.addColorStop(0, 'rgba(15,12,10,1)'); gr.addColorStop(0.55, 'rgba(40,30,20,0.95)'); gr.addColorStop(1, 'rgba(90,70,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(90,80,60,0.6)'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 44); g.lineTo(w, i * 44 + 10); g.stroke(); } });
  const chute = add(cloth, toon({ map: clothTex, side: THREE.DoubleSide }), 1.6, 0.25, 4.2, wreck, { cast: false }); chute.rotation.set(-Math.PI / 2 + 0.08, 0, 0.5);
  for (let i = 0; i < 3; i++) { const st = add(box(1.6, 0.03, 0.08), col('#c9b27a'), 1.0 + i * 0.25, 0.32, 5.2 + i * 0.2, wreck); st.rotation.y = 0.3 + i * 0.4; }
  add(new THREE.TorusGeometry(0.07, 0.025, 6, 10), MC.steel, 2.2, 0.34, 4.6, wreck).rotation.x = Math.PI / 2;
  wreck.userData.chute = chute; }

// ---------- interrogation room (IR, open towards +z): plaster walls, wood panels, desk, lamp, clock, barred window ----------
const room = new THREE.Group(); room.position.set(...IR); world.add(room);
{ const W_ = 7, D = 5.5, H_ = 3.2;
  add(box(W_, 0.12, D), MC.plank, 0, -0.06, 0, room, { cast: false }); add(box(W_, 0.12, D), MC.wall, 0, H_ + 0.06, 0, room, { cast: false });
  add(box(W_, H_, 0.12), MC.wall, 0, H_ / 2, -D / 2, room); for (const s of [-1, 1]) add(box(0.12, H_, D), MC.wall, s * W_ / 2, H_ / 2, 0, room);
  add(box(W_, 1.0, 0.06), MC.panel, 0, 0.5, -D / 2 + 0.08, room); for (const s of [-1, 1]) add(box(0.06, 1.0, D), MC.panel, s * (W_ / 2 - 0.08), 0.5, 0, room);
  for (let x = -3.2; x <= 3.2; x += 0.8) add(box(0.04, 1.0, 0.02), MC.woodD, x, 0.5, -D / 2 + 0.12, room);
  // barred window with the night outside
  add(box(1.6, 1.2, 0.04), lit('#1a2648'), 1.8, 2.0, -D / 2 + 0.07, room, { cast: false });
  add(box(1.75, 0.1, 0.12), MC.woodD, 1.8, 1.38, -D / 2 + 0.1, room); add(box(1.75, 0.1, 0.12), MC.woodD, 1.8, 2.62, -D / 2 + 0.1, room);
  for (let i = 0; i < 6; i++) add(cyl(0.02, 0.02, 1.2, 5), MC.black, 1.15 + i * 0.26, 2.0, -D / 2 + 0.12, room);
  add(new THREE.SphereGeometry(0.12, 10, 8), lit('#e8ecff'), 2.2, 2.35, -D / 2 + 0.06, room, { cast: false });
  // wall clock (hands tick)
  const clk = new THREE.Group(); clk.position.set(-1.4, 2.45, -D / 2 + 0.1); room.add(clk);
  add(cyl(0.34, 0.34, 0.08, 24), MC.woodD, 0, 0, 0, clk).rotation.x = Math.PI / 2; add(new THREE.CircleGeometry(0.29, 24), MC.white, 0, 0, 0.05, clk, { cast: false });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; add(box(0.02, 0.05, 0.01), MC.black, Math.sin(a) * 0.24, Math.cos(a) * 0.24, 0.06, clk, { cast: false }).rotation.z = -a; }
  const hh = add(box(0.03, 0.16, 0.01), MC.black, 0, 0, 0.07, clk, { cast: false }); hh.geometry.translate(0, 0.07, 0); const mh = add(box(0.02, 0.24, 0.01), MC.black, 0, 0, 0.075, clk, { cast: false }); mh.geometry.translate(0, 0.11, 0);
  const sh = add(box(0.008, 0.25, 0.01), MC.red, 0, 0, 0.08, clk, { cast: false }); sh.geometry.translate(0, 0.1, 0); room.userData.clock = [hh, mh, sh];
  // desk with papers, typewriter, desk lamp, ink pot; two chairs
  add(tbox(2.4, 0.08, 1.1, 1), MC.deskTop, 0, 0.8, -0.9, room); for (const [x, z] of [[-1.1, -1.35], [1.1, -1.35], [-1.1, -0.45], [1.1, -0.45]]) add(box(0.08, 0.8, 0.08), MC.desk, x, 0.4, z, room);
  add(tbox(0.7, 0.6, 0.9, 1), MC.desk, -0.75, 0.42, -0.9, room);
  for (let i = 0; i < 4; i++) { const p = add(box(0.32, 0.01, 0.44), MC.paper, -0.5 + i * 0.12, 0.85 + i * 0.005, -0.8 + (i % 2) * 0.05, room); p.rotation.y = 0.2 * (i - 1.5); }
  { // the certificate: plain paper, typed lines, a signature and a plain round ink stamp (no symbols)
    const tx = canvasTex(512, 690, (g, w, h) => { g.fillStyle = '#f4ecd2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a7a58'; g.lineWidth = 6; g.strokeRect(18, 18, w - 36, h - 36);
      g.fillStyle = '#2a2622'; g.fillRect(140, 70, 232, 18); g.fillRect(180, 104, 152, 10);
      for (let i = 0; i < 13; i++) { const y = 170 + i * 30, L = i % 4 === 3 ? 220 : 380 - (i * 37) % 60; g.fillStyle = '#4a443c'; for (let x = 66; x < 66 + L; ) { const ww = 14 + ((i * 7 + x) % 29); g.fillRect(x, y, ww, 7); x += ww + 9; } }
      g.strokeStyle = '#1e2a5a'; g.lineWidth = 5; g.beginPath(); g.moveTo(290, 600); g.bezierCurveTo(320, 560, 340, 630, 370, 585); g.bezierCurveTo(390, 560, 410, 610, 450, 590); g.stroke();
      g.strokeStyle = 'rgba(150,40,50,0.8)'; g.lineWidth = 7; g.beginPath(); g.arc(140, 590, 58, 0, 6.283); g.stroke(); g.beginPath(); g.arc(140, 590, 40, 0, 6.283); g.stroke(); });
    room.userData.cert = add(box(0.34, 0.012, 0.46), [MC.paper, MC.paper, new THREE.MeshToonMaterial({ map: tx, gradientMap: grad }), MC.paper, MC.paper, MC.paper], 0.35, 0.85, -0.65, room); }
  const tw = new THREE.Group(); tw.position.set(0.75, 0.84, -1.1); room.add(tw); add(box(0.5, 0.14, 0.4), MC.black, 0, 0.07, 0, tw); add(box(0.5, 0.06, 0.08), MC.grey, 0, 0.2, -0.12, tw); add(box(0.4, 0.18, 0.02), MC.paper, 0, 0.27, -0.14, tw);
  const lp = new THREE.Group(); lp.position.set(-0.85, 0.84, -1.2); room.add(lp); add(cyl(0.12, 0.14, 0.04, 14), MC.black, 0, 0.02, 0, lp); const arm = add(cyl(0.015, 0.015, 0.5, 6), MC.black, 0, 0.27, 0, lp); arm.rotation.z = 0.2;
  const shd = add(new THREE.ConeGeometry(0.16, 0.2, 16, 1, true), col('#2f4a3a', { side: THREE.DoubleSide }), 0.08, 0.52, 0.06, lp); shd.rotation.x = 0.5; add(new THREE.SphereGeometry(0.05, 8, 6), lampOn, 0.08, 0.46, 0.08, lp, { cast: false });
  add(cyl(0.04, 0.05, 0.07, 10), MC.black, -0.45, 0.88, -1.3, room);
  const chair = (x, z, ry) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; room.add(c); add(box(0.5, 0.05, 0.5), MC.desk, 0, 0.48, 0, c); add(box(0.5, 0.6, 0.05), MC.desk, 0, 0.8, -0.24, c); for (const [a, b] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) add(box(0.05, 0.48, 0.05), MC.desk, a, 0.24, b, c); };
  chair(0, -1.85, 0); chair(0.2, 0.4, Math.PI);
  // filing cabinet, coat stand with a grey coat, door, radiator, hanging bulb
  add(tbox(0.6, 1.4, 0.55, 1), MC.grey, -3.0, 0.7, -2.2, room); for (let i = 0; i < 3; i++) add(box(0.2, 0.04, 0.04), MC.black, -3.0, 0.35 + i * 0.42, -1.9, room);
  add(cyl(0.03, 0.03, 1.8, 6), MC.woodD, 3.0, 0.9, -1.6, room); add(cyl(0.2, 0.2, 0.04, 10), MC.woodD, 3.0, 0.02, -1.6, room); add(tbox(0.4, 0.9, 0.25, 1), MC.grey, 3.0, 1.2, -1.55, room);
  add(box(0.05, 2.2, 1.0), MC.woodD, -3.44, 1.1, 0.8, room); add(new THREE.SphereGeometry(0.04, 8, 6), MC.yellowO, -3.4, 1.05, 0.45, room);
  for (let i = 0; i < 8; i++) add(cyl(0.04, 0.04, 0.6, 6), MC.grey, -0.4 + i * 0.12, 0.45, -D / 2 + 0.2, room);
  const bulb = new THREE.Group(); bulb.position.set(0, H_, -0.6); room.add(bulb); add(cyl(0.008, 0.008, 0.6, 4), MC.black, 0, -0.3, 0, bulb); add(new THREE.ConeGeometry(0.22, 0.14, 16, 1, true), col('#3a3d3a', { side: THREE.DoubleSide }), 0, -0.62, 0, bulb); add(new THREE.SphereGeometry(0.06, 8, 6), lampOn, 0, -0.68, 0, bulb, { cast: false });
  room.userData.bulb = bulb; }

// ---------- airfield at dusk (AF): frosty grass, a parked bomber, hangar, windsock, fuel drums, ladder ----------
const af = new THREE.Group(); af.position.set(...AF); world.add(af);
{ add(new THREE.PlaneGeometry(1200, 1200), toon({ map: repTex(P.tex(P.grass(51)), 120, 120), color: '#a8b0a0' }), 0, 0, 0, af, { cast: false }).rotation.x = -Math.PI / 2;
  add(box(400, 0.04, 30), MC.concrete, 0, 0.02, -40, af, { cast: false });
  const pb = makeBomber(true); pb.g.position.set(0, 3.0, 0); pb.g.rotation.z = 0.0; af.add(pb.g); af.userData.bomber = pb;
  const hg = add(new THREE.CylinderGeometry(14, 14, 40, 24, 1, false, 0, Math.PI), MC.hangar, -20, 0, -70, af); hg.rotation.set(0, 0, Math.PI / 2); hg.rotation.x = Math.PI / 2; hg.rotation.z = 0;
  const hg2 = add(new THREE.CylinderGeometry(12, 12, 30, 24, 1, false, -Math.PI / 2, Math.PI), MC.hangar, 30, 0, -90, af); hg2.rotation.z = Math.PI / 2;
  add(cyl(0.08, 0.08, 7, 6), MC.white, 14, 3.5, -12, af); const sock = add(new THREE.ConeGeometry(0.5, 2.4, 10, 1, true), col('#e8742c', { side: THREE.DoubleSide }), 15.1, 6.7, -12, af); sock.rotation.z = Math.PI / 2 + 0.2; af.userData.sock = sock;
  for (let i = 0; i < 5; i++) add(cyl(0.35, 0.35, 0.9, 12), MC.drum, -14 + (i % 3) * 0.75, 0.45, 8 + Math.floor(i / 3) * 0.75, af);
  const lad = new THREE.Group(); lad.position.set(-6, 0, 1.3); lad.rotation.z = 0.25; af.add(lad); for (const s of [-1, 1]) add(box(0.06, 2.4, 0.06), MC.metal, 0, 1.2, s * 0.25, lad); for (let i = 0; i < 6; i++) add(box(0.04, 0.04, 0.5), MC.metal, 0, 0.3 + i * 0.38, 0, lad);
  for (const z of [-4.6, 4.6]) add(box(0.5, 0.35, 1.2), MC.wood, 5.2, 0.18, z, af);
  const r = P.rng(8); for (let i = 0; i < 12; i++) { const x = -200 + r() * 400, z = -160 - r() * 80; const t = new THREE.Group(); t.position.set(x, 0, z); af.add(t); add(cyl(0.3, 0.5, 5, 6), MC.trunk, 0, 2.5, 0, t); add(new THREE.SphereGeometry(4 + r() * 2, 10, 8), col('#2f3a34'), 0, 7, 0, t); } }

// ---------- question card (end): painted board, a big question mark, a falling figure and flames (no words) ----------
const qcard = new THREE.Group(); qcard.position.set(FO[0] - 3, terrainH(-3, 6) + 2.2, FO[2] + 6); world.add(qcard);
{ const qt = canvasTex(800, 1000, (g, w, h) => { g.fillStyle = '#f3e7c8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#141012'; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, h - 22);
    g.fillStyle = '#eec10c'; g.strokeStyle = '#141012'; g.lineWidth = 18; g.font = '900 520px Arial Black, Arial'; g.textAlign = 'center'; g.strokeText('?', w / 2, 560); g.fillText('?', w / 2, 560);
    // left: flames; right: a falling figure
    g.fillStyle = '#e8742c'; g.beginPath(); g.moveTo(150, 900); g.quadraticCurveTo(80, 760, 170, 650); g.quadraticCurveTo(170, 740, 210, 760); g.quadraticCurveTo(220, 680, 260, 640); g.quadraticCurveTo(330, 780, 270, 900); g.closePath(); g.fill(); g.lineWidth = 10; g.stroke();
    g.fillStyle = '#ffd34a'; g.beginPath(); g.moveTo(190, 890); g.quadraticCurveTo(160, 800, 205, 760); g.quadraticCurveTo(250, 820, 235, 890); g.closePath(); g.fill();
    g.strokeStyle = '#141012'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.arc(600, 700, 34, 0, 7); g.stroke(); g.beginPath(); g.moveTo(600, 735); g.lineTo(590, 830); g.moveTo(595, 760); g.lineTo(540, 700); g.moveTo(595, 760); g.lineTo(660, 710); g.moveTo(590, 830); g.lineTo(545, 890); g.moveTo(590, 830); g.lineTo(640, 885); g.stroke();
    g.lineWidth = 6; for (const dx of [-60, -30, 30, 60]) { g.beginPath(); g.moveTo(600 + dx, 600); g.lineTo(600 + dx * 1.2, 540); g.stroke(); } });
  add(box(1.8, 2.25, 0.08), MC.woodD, 0, 0, -0.05, qcard); add(new THREE.PlaneGeometry(1.6, 2.0), toon({ map: qt }), 0, 0, 0.0, qcard, { cast: false });
  for (const s of [-1, 1]) add(cyl(0.05, 0.05, 2.6, 6), MC.woodD, s * 0.75, -1.6, -0.1, qcard); }

// ---------- lights + FX pools ----------
const fireL = new THREE.PointLight('#ff8a3a', 0, 14, 1.6); scene.add(fireL);
const fireL2 = new THREE.PointLight('#ff6a2a', 0, 10, 1.6); scene.add(fireL2);
const lanL = [new THREE.PointLight('#ffc870', 0, 9, 1.5), new THREE.PointLight('#ffc870', 0, 9, 1.5)]; lanL.forEach((l) => scene.add(l));
const desk = new THREE.SpotLight('#ffd9a0', 0, 10, 0.9, 0.6, 1.2); scene.add(desk); scene.add(desk.target);
const torch = new THREE.SpotLight('#fff3d0', 0, 22, 0.42, 0.55, 1.2); scene.add(torch); scene.add(torch.target);
const flameTex = canvasTex(256, 384, (g, w, h) => { const blob = (cx, cy, rw, rh, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy - rh); g.bezierCurveTo(cx + rw * 0.6, cy - rh * 0.4, cx + rw, cy + rh * 0.3, cx, cy + rh * 0.55); g.bezierCurveTo(cx - rw, cy + rh * 0.3, cx - rw * 0.6, cy - rh * 0.4, cx, cy - rh); g.fill(); };
  g.lineWidth = 9; g.strokeStyle = '#3a1408'; g.beginPath(); g.moveTo(128, 20); g.bezierCurveTo(205, 150, 250, 250, 128, 360); g.bezierCurveTo(6, 250, 51, 150, 128, 20); g.stroke();
  blob(128, 200, 118, 180, '#e8521c'); blob(128, 240, 82, 128, '#ff9a2a'); blob(128, 275, 46, 76, '#ffe27a'); });
const mkPool = (n, geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, n); m.userData.ndSkip = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
const flameM = mkPool(160, new THREE.PlaneGeometry(1, 1.5), new THREE.MeshBasicMaterial({ map: flameTex, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
const emberM = mkPool(260, new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffb14a', transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
const smokeM = mkPool(160, new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#2a2426', transparent: true, opacity: 0.45, depthWrite: false }));
const snowM = mkPool(900, new THREE.SphereGeometry(1, 5, 4), new THREE.MeshBasicMaterial({ color: '#f4f8ff', transparent: true, opacity: 0.85, depthWrite: false }));
const puffM = mkPool(240, new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#f2f6ff', transparent: true, opacity: 0.8, depthWrite: false }));
const streakM = mkPool(160, new THREE.BoxGeometry(0.02, 1, 0.02), new THREE.MeshBasicMaterial({ color: '#dfe8ff', transparent: true, opacity: 0.35, depthWrite: false, fog: false }));
const tracerM = mkPool(40, new THREE.BoxGeometry(0.06, 0.06, 1), new THREE.MeshBasicMaterial({ color: '#ffd36a', transparent: true, opacity: 0.95, depthWrite: false, fog: false }));
