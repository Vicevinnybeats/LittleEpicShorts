const dummy = new THREE.Object3D();
// items: [x, y, z, scale, rx, rz, scaleY]; face=true turns each instance to the camera (flames)
const fillPool = (m, items, face = null) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]);
  if (face) { dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); } else dummy.rotation.set(it[4] || 0, it[7] || 0, it[5] || 0);
  const s = it[3]; dummy.scale.set(s, it[6] ?? s, s); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const V3 = (a) => new THREE.Vector3(...a);
function worldState(W, f, cam) {
  qcard.visible = !!W.qcard;   // the question board only in the ask shot
  const t = f / 30;
  // bomber
  const B = W.bomber || {}; bomber.g.position.set(B.x ?? 0, B.y ?? 0, B.z ?? 0); bomber.g.rotation.set(B.roll ?? 0, B.yaw ?? 0, B.pitch ?? 0); bomber.g.visible = B.vis !== false;
  bomber.props.forEach((p, i) => { p.rotation.x = t * 31 + i; });
  bomber.turret.rotation.y = B.turret ?? 0; bomber.turret.userData.bars.forEach((m) => { m.visible = B.bars !== false; });
  const pb = af.userData.bomber; pb.props.forEach((p, i) => { p.rotation.x = (W.afProps ?? 0) * t * 31 + i * 0.7; });
  af.userData.sock.rotation.y = 0.2 * Math.sin(t * 0.8);
  // fighter
  const Fg = W.fighter; fighter.visible = !!Fg; if (Fg) { fighter.position.set(...Fg.pos); fighter.rotation.set(Fg.roll || 0, Fg.yaw || 0, Fg.pitch || 0); muzzle.visible = !!Fg.flash; muzzle.scale.setScalar(0.6 + 0.8 * hash(f)); }
  // clouds of the fall: deck drifts back (the bomber flies on), fall clouds scroll up past the faller
  fallClouds.forEach((c, i) => { const u = c.userData; const dx = W.cloudDrift ? -((t * 14 + u.x0 + 160) % 320) + 160 : u.x0;
    c.position.set(dx, u.y, u.z); c.scale.setScalar(u.s); c.quaternion.copy(cam.quaternion); c.visible = W.fallClouds !== false; c.material.color.set(W.cloudCol || '#8a96bc'); });
  land.visible = W.land !== false;
  // forest bits
  heroBr.forEach((b, i) => { const s = W.branchShake ? W.branchShake * Math.exp(-((f - (W.branchF0 || 0)) / 30) * 2.2) * Math.sin(f * 0.9 + i) : 0; b.rotation.set(0, b.userData.ry, 0.05 * Math.sin(t * 0.7 + i) + s * (i > 2 ? 0.4 : 0.15)); });
  twigs.forEach((tw) => (tw.visible = W.twigs !== false)); rimM.visible = W.rim !== false;
  vwin.forEach((w) => (w.material = W.villageLit === false ? MC.house : winLit));
  // room clock ticks once a second
  const ck = room.userData.clock, sec = Math.floor(t + 23); ck[2].rotation.z = -sec / 60 * 6.283; ck[1].rotation.z = -(17 + t / 60) / 60 * 6.283; ck[0].rotation.z = -(2 + 17 / 60) / 12 * 6.283;
  room.userData.bulb.rotation.z = 0.04 * Math.sin(t * 1.1); room.userData.cert.visible = W.certOnDesk !== false;
  // fuselage pack burning
  fu.userData.pack.material = W.packBurn > 0.5 ? MC.char : MC.canvas;
  // lights
  const Fi = W.fire; fireL.intensity = Fi ? Fi.i * (0.8 + 0.25 * Math.sin(f * 1.3) * Math.sin(f * 0.37)) : 0; if (Fi) { fireL.position.set(...Fi.pos); fireL.distance = Fi.d || 14; }
  const F2 = W.fire2; fireL2.intensity = F2 ? F2.i * (0.8 + 0.25 * Math.sin(f * 1.7 + 1)) : 0; if (F2) fireL2.position.set(...F2.pos);
  lanL.forEach((l, i) => { const Ln = (W.lanterns || [])[i]; l.intensity = Ln ? (Ln.i ?? 3) * (0.92 + 0.08 * Math.sin(f * 1.1 + i)) : 0; if (Ln) l.position.set(...Ln.p); });
  const Dk = W.desk; desk.intensity = Dk ? Dk.i : 0; if (Dk) { desk.position.set(...Dk.pos); desk.target.position.set(...Dk.look); desk.target.updateMatrixWorld(); }
  const To = W.torch; torch.intensity = To ? To.i : 0; if (To) { torch.position.set(...To.pos); torch.target.position.set(...To.look); torch.target.updateMatrixWorld(); }
  clouds.forEach((c) => (c.visible = W.clouds === true));
  // flames {p, s, n, spread, h} -> camera-facing flame cards, embers rising, smoke
  const fl = [], em = [], sm = [];
  for (const [j, e] of (W.flames || []).entries()) for (let i = 0; i < (e.n || 6); i++) { const s0 = j * 53 + i, ph = (t * (e.rate || 1.6) + hash(s0)) % 1, sp = e.spread || 0.6;
    const life = Math.sin(Math.PI * ph); fl.push([e.p[0] + (hash(s0 + 1) - 0.5) * sp + (e.wind || 0) * ph, e.p[1] + ph * (e.h || 0.8) * (e.s || 1), e.p[2] + (hash(s0 + 2) - 0.5) * sp, (e.s || 1) * (0.45 + 0.6 * life) * (0.7 + 0.5 * hash(s0 + 3)), 0, 0.3 * Math.sin(t * 5 + i), (e.s || 1) * (0.5 + 0.7 * life)]);
    if (i % 2 === 0) { const u = (t * 0.7 + hash(s0 + 9)) % 1; em.push([e.p[0] + (hash(s0 + 4) - 0.5) * sp * 1.5 + 0.2 * Math.sin(t * 3 + i), e.p[1] + u * 2.2 * (e.s || 1), e.p[2] + (hash(s0 + 5) - 0.5) * sp * 1.5, 0.025 * (e.s || 1) * (1 - u)]); }
    if (e.smoke !== false && i % 2) { const u = (t * 0.35 + hash(s0 + 7)) % 1; sm.push([e.p[0] + (e.wind || 0) * u * 4 + (hash(s0 + 6) - 0.5) * sp, e.p[1] + 0.8 * (e.s || 1) + u * 4 * (e.s || 1), e.p[2] + (hash(s0 + 8) - 0.5) * sp, (e.s || 1) * (0.3 + u * 0.9)]); } }
  for (const e of W.smoke || []) for (let i = 0; i < (e.n || 10); i++) { const u = (t * (e.rate || 0.2) + hash(i + 31)) % 1; sm.push([e.p[0] + (e.wind || 0.6) * u * 5 + (hash(i + 3) - 0.5) * (e.spread || 1), e.p[1] + u * (e.h || 6), e.p[2] + (hash(i + 5) - 0.5) * (e.spread || 1), (e.s || 0.6) * (0.4 + u)]); }
  fillPool(flameM, fl, cam.quaternion); fillPool(emberM, em); fillPool(smokeM, sm);
  smokeM.material.color.set(W.smokeCol || '#2a2426'); smokeM.material.opacity = W.smokeO ?? 0.45;
  // snowfall around the camera
  const sn = W.snowfall ? Math.round(900 * W.snowfall) : 0, ss = [];
  for (let i = 0; i < sn; i++) { const H = 16, x = cam.position.x + (hash(i) - 0.5) * 30 + 0.4 * Math.sin(t + i), z = cam.position.z + (hash(i + 500) - 0.5) * 30, y = cam.position.y + 8 - ((t * 1.1 + hash(i + 900) * H) % H); ss.push([x, y, z, 0.018 + 0.02 * hash(i + 7)]); }
  fillPool(snowM, ss);
  // snow puffs {p, k (0..1), n, r, up}
  const pp = []; for (const e of W.puffs || []) for (let i = 0; i < (e.n || 40); i++) { const a = hash(i + 7) * 6.283, v = 0.4 + hash(i + 13), k = e.k;
    const dx = Math.cos(a) * v * (e.r || 2) * k, dz = Math.sin(a) * v * (e.r || 2) * k, dy = (e.up || 2) * v * k - 4.9 * (k * (e.T || 1)) ** 2;
    pp.push([e.p[0] + dx, e.p[1] + Math.max(0, dy), e.p[2] + dz, (e.s || 0.15) * (1 - k * 0.5) * (0.6 + hash(i + 3))]); }
  for (const e of W.breath || []) for (let i = 0; i < 6; i++) { const u = (e.k + i * 0.1) % 1; pp.push([e.p[0] + u * (e.dx ?? 0.3), e.p[1] + u * 0.12, e.p[2] + u * (e.dz ?? 0.2), 0.012 + u * 0.035]); }
  fillPool(puffM, pp); puffM.material.opacity = W.puffO ?? 0.8;
  // wind streaks rushing up past the falling man
  const st = []; if (W.streaks) { const c = W.streaks.c, n = W.streaks.n || 120; for (let i = 0; i < n; i++) { const H = 30, y = c[1] - 15 + ((t * (W.streaks.v || 40) + hash(i + 70) * H) % H);
    st.push([c[0] + (hash(i) - 0.5) * 18, y, c[2] + (hash(i + 40) - 0.5) * 18, 1, 0, 0, 1.5 + 3 * hash(i + 3)]); } }
  fillPool(streakM, st);
  // tracer rounds {a, b, k}
  const tr = []; for (const e of W.tracers || []) for (let i = 0; i < (e.n || 8); i++) { const u = ((e.k ?? t * 2) + i / (e.n || 8)) % 1, A = e.a, Bp = e.b; const p = [A[0] + (Bp[0] - A[0]) * u, A[1] + (Bp[1] - A[1]) * u, A[2] + (Bp[2] - A[2]) * u];
    dummy.position.set(...p); dummy.lookAt(...Bp); dummy.scale.set(1, 1, 2.2); dummy.updateMatrix(); tracerM.setMatrixAt(tr.length, dummy.matrix); tr.push(1); }
  tracerM.count = tr.length; tracerM.instanceMatrix.needsUpdate = true;
}

const WHITE_Z = new THREE.Color(1, 1, 1);
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(a.pitch || 0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0, 'YXZ');
    c.mat.color.set(a.tint || '#ffffff').lerp(WHITE_Z, a.tintMix ?? 0.45); c.mat.opacity = a.alpha ?? 1; c.mat.transparent = (a.alpha ?? 1) < 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.ground != null) { c.blob.visible = true; c.blob.position.set(a.x, a.ground + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const swapForNd = (on) => {
  ndHide.forEach((o) => { if (on) { o.userData.v0 = o.visible; o.visible = false; } else o.visible = o.userData.v0; });
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f, camera);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  stars.position.copy(camera.position); stars.visible = !!L.stars; stars.material.opacity = L.stars || 0; stars.rotation.set(0, 0, W_.starSpin || 0);
  { const az = rx(L.moonAz ?? L.az), el = rx(L.moonEl ?? L.el); moon.visible = !!L.moon; moon.position.set(camera.position.x + Math.cos(el) * Math.cos(az) * 900, camera.position.y + Math.sin(el) * 900, camera.position.z + Math.cos(el) * Math.sin(az) * 900);
    moon.scale.setScalar(L.moon || 1); moon.quaternion.copy(camera.quaternion); }
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = (C.flash || 0); inkU.vig.value = L.vig ?? 0.22; inkU.seed.value = (f * 7) % 101;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
