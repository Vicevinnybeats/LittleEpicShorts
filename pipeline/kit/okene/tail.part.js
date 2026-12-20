const dummy = new THREE.Object3D();
const fillPool = (m, items) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]); dummy.rotation.set(it[4] || 0, 0, it[5] || 0); const s = it[3]; dummy.scale.set(s, it[6] ?? s, s); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
function worldState(W, f, cam) {
  const t = f / 30;
  waterU.t.value = t; waterU.amp.value = W.amp ?? 0.3; poolU.t.value = t; poolU.amp.value = W.poolAmp ?? 0.05;
  pool.position.y = FL[1] + (W.wl ?? 1.35);
  // surface tug
  const T0 = W.tug || {}; tug.g.position.set(T0.x ?? 0, T0.y ?? 0, T0.z ?? 0); tug.g.rotation.set(T0.roll ?? 0, T0.yaw ?? 0, T0.pitch ?? 0); tug.g.visible = T0.vis !== false;
  tug.wins.forEach((w) => (w.material = T0.lit === false ? winDark : winLit)); tug.lights.forEach((l) => (l.visible = T0.lit !== false));
  tug.radar.rotation.y = t * 2.5;
  // wreck (upside down, resting on the sand) and the sinking copy
  wreck.g.position.set(SB[0] + 1, SB[1] + 4.6, SB[2]); wreck.g.rotation.set(Math.PI - 0.08, 0.35, 0.04); wreck.g.visible = W.wreck !== false;
  const S0 = W.sinker; sinker.g.visible = !!S0; if (S0) { sinker.g.position.set(SB[0] + 1 + (S0.x || 0), S0.y, SB[2]); sinker.g.rotation.set(S0.roll, 0.35 * (S0.k ?? 1), S0.pitch || 0); }
  if (S0) wreck.g.visible = false;
  // seabed life
  weeds.forEach((w) => { w.rotation.z = 0.18 * Math.sin(t * 1.3 + w.userData.ph); w.rotation.x = 0.1 * Math.sin(t * 0.9 + w.userData.ph * 1.7); });
  fish.forEach((g) => { const u = g.userData, a = u.a + t * u.sp; g.position.set(u.cx + Math.cos(a) * u.R, u.y + 0.4 * Math.sin(a * 3), u.cz + Math.sin(a) * u.R * 0.6); g.rotation.y = -a - Math.PI / 2; g.children[1].rotation.y = 0.4 * Math.sin(t * 12 + u.a); });
  shafts.forEach((s, i) => { s.material.opacity = 0.05 + 0.03 * Math.sin(t * 0.7 + i * 1.9); });
  downline.visible = !!W.downline;
  // galley / bathroom sway
  const sw = W.swing ?? 0; pans.forEach((p, i) => { p.rotation.z = sw * 0.6 * Math.sin(t * 1.6 + i * 0.4); p.rotation.x = sw * 0.25 * Math.sin(t * 1.1 + i); });
  gLamp.rotation.z = sw * 0.5 * Math.sin(t * 1.6); bBulb.rotation.z = (W.bulbSwing ?? sw) * 0.7 * Math.sin(t * 2.0); bBulb.rotation.x = (W.bulbSwing ?? sw) * 0.3 * Math.sin(t * 1.3);
  gPort.material = W.portLit ? winLit : winDark;
  // flooded cabin bits
  floaters.forEach((m, i) => { const u = m.userData; m.position.set(u.x + 0.08 * Math.sin(t * 0.5 + u.ph), (W.wl ?? 1.35) + 0.04 + 0.025 * Math.sin(t * 1.4 + u.ph), u.z + 0.06 * Math.cos(t * 0.4 + u.ph)); m.rotation.y = u.ph + 0.2 * Math.sin(t * 0.3 + u.ph); });
  cables.forEach((c, i) => { c.rotation.z = 0.12 * Math.sin(t * 0.8 + i); });
  needles.forEach((n, i) => { n.rotation.z = -0.6 + 0.25 * Math.sin(t * 0.6 + i * 1.7) - (W.gauge ?? 0); });
  portGlass.material.color.set(W.chamberLit === false ? '#3a4a5a' : '#ffe7b0');
  // lights
  const Lp = W.lamp; lamp.intensity = Lp ? Lp.i : 0; if (Lp) { lamp.position.set(...Lp.pos); lamp.color.set(Lp.col || '#ffd9a0'); lamp.distance = Lp.d || 9; }
  const To = W.torch; torch.intensity = To ? To.i : 0; beam.visible = !!(To && To.beam);
  if (To) { torch.position.set(...To.pos); torch.target.position.set(...To.look); torch.target.updateMatrixWorld();
    const d = new THREE.Vector3(...To.look).sub(new THREE.Vector3(...To.pos)).normalize(); beam.position.set(...To.pos); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d); beam.scale.setScalar(To.beamS || 1); beam.material.opacity = To.beamO ?? 0.14; }
  clouds.forEach((c) => (c.visible = W.clouds !== false));
  // rain around the camera
  const rn = W.rain ? Math.round(900 * W.rain) : 0, rr = [];
  for (let i = 0; i < rn; i++) { const x = cam.position.x + (hash(i) - 0.5) * 40, z = cam.position.z + (hash(i + 500) - 0.5) * 40, H = 24, y = cam.position.y + 10 - ((t * 22 + hash(i + 900) * H) % H); rr.push([x, y, z, 1, 0.25, 0.12]); }
  fillPool(rainM, rr);
  // bubbles: emitters {p, n, r, rise, spread, h, seed}
  const bb = [];
  for (const e of W.bubbles || []) for (let i = 0; i < e.n; i++) { const s = (e.seed || 0) * 97 + i, H = e.h || 6, ph = (t * (e.rise || 1.2) + hash(s) * H) % H;
    bb.push([e.p[0] + (hash(s + 1) - 0.5) * e.spread + 0.08 * Math.sin(t * 3 + i), e.p[1] + ph, e.p[2] + (hash(s + 2) - 0.5) * e.spread, (e.r || 0.06) * (0.5 + hash(s + 3)) * (ph < 0.3 ? ph / 0.3 : 1)]); }
  fillPool(bubM, bb);
  // breath puffs {p, k}
  const pp = []; for (const e of W.puffs || []) for (let i = 0; i < 6; i++) { const u = (e.k + i * 0.08) % 1; pp.push([e.p[0] + 0.12 + u * 0.3, e.p[1] - 0.06 + u * 0.1, e.p[2] + 0.05 + u * 0.15, 0.012 + u * 0.035]); }
  fillPool(puffM, pp);
  // spray / splash bursts {p, k (0..1), n, r, up}
  const sp = []; for (const e of W.spray || []) for (let i = 0; i < (e.n || 40); i++) { const a = hash(i + 7) * 6.283, v = 0.4 + hash(i + 13), k = e.k;
    const dx = Math.cos(a) * v * (e.r || 3) * k, dz = Math.sin(a) * v * (e.r || 3) * k, dy = (e.up || 4) * v * k - 9.8 * 0.5 * (k * (e.T || 1)) ** 2 * 1.4;
    if (dy < -0.5) continue; sp.push([e.p[0] + dx, e.p[1] + Math.max(0, dy), e.p[2] + dz, (e.s || 0.18) * (1 - k * 0.6) * (0.6 + hash(i + 3))]); }
  fillPool(sprayM, sp);
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1; c.mat.transparent = (a.alpha ?? 1) < 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.ground != null) { c.blob.visible = true; c.blob.position.set(a.x, a.ground + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const swapForNd = (on) => {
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
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
