const dummy = new THREE.Object3D();
// items: [x, y, z, scale, rx, rz, scaleY, ry]; face=quaternion turns each instance to the camera
const fillPool = (m, items, face = null) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]);
  if (face) { dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); } else dummy.rotation.set(it[4] || 0, it[7] || 0, it[5] || 0);
  const s = it[3]; dummy.scale.set(s, it[6] ?? s, s); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const UPV = new THREE.Vector3(0, 1, 0);
const placeCar = (c, P_, f) => { c.visible = !!P_; if (!P_) return; c.position.set(P_[0], P_[1] ?? 0, P_[2]); c.rotation.set(0, P_[3] || 0, 0); for (const w of c.userData.wheels) w.rotation.y = (P_[4] || 0) * 2.7; };
function worldState(W, f, cam) {
  const t = f / 30;
  // the question board
  qcard.visible = !!W.qcard; if (W.qcard) { qcard.position.set(...W.qcard.p); qcard.scale.setScalar(W.qcard.s || 1); }
  // crash state: roof hole outside, ceiling hole + debris + dent inside
  roofHole.visible = !!W.roofHole;
  const cr = !!W.crashLR; lr.userData.patch.visible = !cr; lr.userData.patch2.visible = !cr; lr.userData.rag.visible = cr; lr.userData.rag2.visible = cr; debris.visible = !!W.debris;
  lr.userData.radio.userData.dent.visible = !!W.dent; lr.userData.radio.userData.dial.material = W.dialOff ? MC.woodD : dialOn;
  // quilt (half tube) over her legs
  const Q = lr.userData.quilt; Q.visible = !!W.quilt; if (W.quilt) { const q_ = W.quilt; Q.position.set(q_.p[0] - LR[0], q_.p[1] - LR[1], q_.p[2] - LR[2]); Q.scale.set(q_.len || 1.1, q_.h || 0.3, q_.w || 0.34); Q.rotation.set(q_.rx || 0, 0, q_.rz || 0); }
  // wall clock ticks
  { const ck = lr.userData.clock, sec = Math.floor(t + 11); ck[2].rotation.z = -sec / 60 * 6.283; ck[1].rotation.z = -(32 + t / 60) / 60 * 6.283; ck[0].rotation.z = -(3 + 32 / 60) / 12 * 6.283; }
  ct.userData.fan.rotation.y = t * 2.2;
  // cars
  placeCar(policeCar, W.police, f); placeCar(offCar, W.offCar, f); placeCar(passCar, W.passCar, f); placeCar(farmCar, W.farmCar, f);
  saleT.visible = !!W.saleT; if (W.saleT) saleT.position.set(...W.saleT);
  scaleP.visible = !!W.scaleP; if (W.scaleP) scaleP.position.set(...W.scaleP);
  cashB.visible = !!W.cashB; if (W.cashB) cashB.position.set(...W.cashB);
  bills.forEach((b, i) => { const B = W.bills; b.visible = !!B && i < B.n; if (b.visible) { b.position.set(B.p[0] + (i - 2) * 0.05 + 0.02 * Math.sin(i * 3), B.p[1] + i * 0.007, B.p[2] + 0.015 * Math.cos(i * 2)); b.rotation.y = 0.15 * Math.sin(i * 1.7); } });
  // the fireball: head + camera-facing glow + tail stretched back along the flight path
  const Fb = W.fb; fireball.visible = !!Fb;
  if (Fb) { fireball.position.set(...Fb.p); const v = new THREE.Vector3(...Fb.v).normalize();
    fbHead.scale.setScalar(Fb.s); fbGlow.scale.setScalar(Fb.s * 9 * (0.92 + 0.08 * Math.sin(f * 1.9))); fbGlow.quaternion.copy(cam.quaternion);
    fbTail.quaternion.setFromUnitVectors(UPV, v); fbTail.scale.set(Fb.s * 1.6, Fb.len, Fb.s * 1.6); }
  // meteorite
  rock.visible = !!W.rock; if (W.rock) { rock.position.set(...W.rock.p); rock.scale.setScalar(W.rock.s || 0.1); rock.rotation.set(W.rock.r || 0, (W.rock.r || 0) * 0.7, (W.rock.r || 0) * 0.3); }
  rockGlow.visible = !!W.rockGlow; if (W.rockGlow) { rockGlow.position.set(...W.rockGlow.p); rockGlow.scale.setScalar(W.rockGlow.s); rockGlow.quaternion.copy(cam.quaternion); }
  rocklet.visible = !!W.rocklet; if (W.rocklet) { rocklet.position.set(...W.rocklet.p); rocklet.scale.setScalar(W.rocklet.s || 0.05); }
  // light shaft through the hole
  shaft.visible = !!W.shaft; if (W.shaft) { shaft.position.set(...W.shaft.p); shaft.scale.set(1, W.shaft.h, 1); shaft.material.opacity = W.shaft.o ?? 1; }
  // lights
  const Fi = W.fire; fireL.intensity = Fi ? Fi.i : 0; if (Fi) { fireL.position.set(...Fi.pos); fireL.distance = Fi.d || 40; }
  const Lp = W.lamp; lampL.intensity = Lp ? Lp.i : 0; if (Lp) lampL.position.set(...Lp.pos);
  const Ws = W.win; winS.intensity = Ws ? Ws.i : 0; if (Ws) { winS.position.set(...Ws.pos); winS.target.position.set(...Ws.look); winS.target.updateMatrixWorld(); }
  clouds.forEach((c) => (c.visible = W.clouds !== false));
  // dust clouds {p, k (0..1), n, r, up, s}: spheres that expand, rise a little and fade
  const dd = []; for (const e of W.dust || []) for (let i = 0; i < (e.n || 40); i++) { const a = hash(i + 7 + (e.seed || 0)) * 6.283, v = 0.35 + hash(i + 13), k = e.k;
    const dx = Math.cos(a) * v * (e.r || 1) * (0.3 + k), dz = Math.sin(a) * v * (e.r || 1) * (0.3 + k), dy = (e.up ?? 0.4) * v * k + (hash(i + 21) - 0.3) * (e.r || 1) * 0.5;
    dd.push([e.p[0] + dx, Math.max(0.02, e.p[1] + dy), e.p[2] + dz, (e.s || 0.15) * (0.5 + k) * (0.6 + hash(i + 3))]); }
  fillPool(dustM, dd); dustM.material.opacity = W.dustO ?? 0.5;
  // floating dust motes in the room light
  const mo = []; for (let i = 0; i < (W.motes || 0); i++) { const c = W.moteC || [0, 1.5, 0]; mo.push([c[0] + (hash(i) - 0.5) * 3 + 0.1 * Math.sin(t * 0.7 + i), c[1] + (hash(i + 9) - 0.5) * 2 + 0.08 * Math.sin(t * 0.5 + i * 2), c[2] + (hash(i + 17) - 0.5) * 2.4, 0.008 + 0.01 * hash(i + 4)]); }
  fillPool(sparkM, mo); sparkM.material.color.set(W.moteCol || '#fff0c8');
  // plaster chips / falling bits {p, k, n, spread, fall}
  const ch = []; for (const e of W.chips || []) for (let i = 0; i < (e.n || 30); i++) { const k = e.k, v = 0.4 + hash(i + 5), a = hash(i + 9) * 6.283;
    ch.push([e.p[0] + Math.cos(a) * (e.spread || 0.6) * v * k, Math.max(0.03, e.p[1] - (e.fall || 2.4) * k * k * v + 0.4 * k * v), e.p[2] + Math.sin(a) * (e.spread || 0.6) * v * k, 0.03 + 0.04 * hash(i), k * 8 * v, k * 6 + i, 1, k * 5]); }
  fillPool(chipM, ch);
  // smoke {p, n, h, s, wind, rate}
  const sm = []; for (const e of W.smoke || []) for (let i = 0; i < (e.n || 10); i++) { const u = (t * (e.rate || 0.2) + hash(i + 31)) % 1; sm.push([e.p[0] + (e.wind || 0.6) * u * 3 + (hash(i + 3) - 0.5) * (e.spread || 1), e.p[1] + u * (e.h || 6), e.p[2] + (hash(i + 5) - 0.5) * (e.spread || 1), (e.s || 0.6) * (0.4 + u)]); }
  fillPool(smokeM, sm); smokeM.material.color.set(W.smokeCol || '#9a9088'); smokeM.material.opacity = W.smokeO ?? 0.4;
  // camera flashes [x, y, z, size]
  const fls = W.flashes || []; fillPool(flareM, fls.map((q_) => [q_[0], q_[1], q_[2], q_[3], 0, hash(f + q_[0]) * 3]), cam.quaternion);
  flashL.intensity = fls.length ? 6 * Math.max(...fls.map((q_) => q_[3])) : 0; if (fls.length) flashL.position.set(fls[0][0], fls[0][1], fls[0][2] + 0.5);
  // autumn leaves drifting around the camera
  const lv = []; for (let i = 0; i < (W.leaves || 0); i++) { const H = 9, x = cam.position.x + (hash(i) - 0.5) * 22 + 1.5 * Math.sin(t * 0.8 + i) + t * 0.8, z = cam.position.z + (hash(i + 500) - 0.5) * 22 - 6, y = cam.position.y + 5 - ((t * 0.7 + hash(i + 900) * H) % H);
    lv.push([x, Math.max(0.03, y), z, 0.05 + 0.03 * hash(i + 7), t * 2 + i, t * 3 + i * 2, 1, t + i]); }
  fillPool(leafM, lv);
  // birds: a small flock crossing the sky
  const bd = []; if (W.birds) { const B = W.birds; for (let i = 0; i < 9; i++) { const u = (t * 0.05 + i * 0.013) % 1; bd.push([B.p[0] + (u - 0.5) * 120 + (i % 3) * 2.5, B.p[1] + (i % 4) * 1.5 + 0.6 * Math.sin(t * 2 + i), B.p[2] + Math.floor(i / 3) * 2.5, 1.4, 0, 0.5 * Math.sin(t * 14 + i), 1 + 0.6 * Math.sin(t * 14 + i), 0]); } }
  fillPool(birdM, bd);
}

const WHITE_Z = new THREE.Color(1, 1, 1);
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    const yaw = a.yawAbs != null ? a.yawAbs : Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0);
    c.mesh.rotation.set(a.pitch || 0, yaw, a.roll || 0, 'YXZ');
    c.mat.color.set(a.tint || '#ffffff').lerp(WHITE_Z, a.tintMix ?? 0.45); c.mat.opacity = a.alpha ?? 1; c.mat.transparent = (a.alpha ?? 1) < 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.ground != null) { c.blob.visible = true; c.blob.position.set(a.x, a.ground + 0.02, a.z); c.blob.scale.set(0.95 * s * (a.blobW || 1), 0.6 * s, 1); }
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
  stars.position.copy(camera.position); stars.visible = false;
  moon.visible = false;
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
