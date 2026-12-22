const dummy = new THREE.Object3D();
// items: [x, y, z, scale, rx, rz, scaleY, ry]; face=quaternion turns each instance to the camera
const fillPool = (m, items, face = null) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]);
  if (face) { dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); } else dummy.rotation.set(it[4] || 0, it[7] || 0, it[5] || 0);
  const s = it[3]; dummy.scale.set(s, it[6] ?? s, s); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const UPV = new THREE.Vector3(0, 1, 0);
const V3 = (a) => new THREE.Vector3(...a);
function worldState(W, f, cam) {
  const t = f / 30;
  ga.userData.wash.forEach((m, i) => { m.rotation.x = 0.16 * Math.sin(t * 2.6 + i) + (W.gust || 0) * 0.9; });
  // balloon {p, r, sq (squash), rx, rz, limp}; string = points; card = {p, ry, rx, rz, s, thumbs}
  const B = W.balloon; balloon.visible = !!B; balGl.forEach((m) => (m.visible = !!B));
  if (B) { balloon.position.set(...B.p); balloon.rotation.set(B.rx || 0, B.ry || 0, B.rz || 0); const r = B.r, q_ = B.sq || 0; balSkin.scale.set(r * (1 + q_ * 0.6), r * (1 - q_), r * (1 + q_ * 0.6)); wrink.forEach((w) => (w.visible = !!B.limp));
    // window glints, always towards the camera's upper left
    const P_ = V3(B.p), toC = cam.position.clone().sub(P_).normalize(), rt = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    [[-0.42, 0.5, 0.15, 0.24, 0.5], [-0.6, 0.12, 0.06, 0.09, 0.3]].forEach(([x, y, w, h, rz], i) => { const m = balGl[i]; m.position.copy(P_).addScaledVector(toC, r * 0.86).addScaledVector(rt, x * r).addScaledVector(up, y * r); m.quaternion.copy(cam.quaternion); m.rotateZ(-rz); m.scale.set(w * r * (B.limp ? 0.7 : 1), h * r * (B.limp ? 0.7 : 1), 1); }); }
  const S_ = W.string; strM.forEach((m) => (m.visible = false));
  if (S_ && S_.length > 1) { const cv = new THREE.CatmullRomCurve3(S_.map(V3)), pt = cv.getPoints(STR); for (let i = 0; i < STR; i++) { const a = pt[i], b_ = pt[i + 1], d = b_.clone().sub(a), l = d.length(); if (l < 1e-4) continue; const m = strM[i]; m.visible = true; m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UPV, d.normalize()); m.scale.set(W.strR || 0.0055, l * 1.08, W.strR || 0.0055); } }
  const C_ = W.card; card3.visible = !!C_; thumbs.forEach((m) => (m.visible = !!(C_ && C_.thumbs)));
  if (C_) { card3.position.set(...C_.p); if (C_.face) card3.quaternion.copy(cam.quaternion); else card3.quaternion.identity(); card3.rotateY(C_.ry || 0); card3.rotateX(C_.rx || 0); card3.rotateZ(C_.rz || 0); card3.scale.setScalar(C_.s); card3.updateMatrixWorld();
    if (C_.thumbs) thumbs.forEach((m) => { const s = m.userData.s; m.material.color.set(C_.thumbs); m.position.copy(new THREE.Vector3(s * 0.5, -0.2, 0.02).applyMatrix4(card3.matrixWorld)); m.quaternion.copy(card3.quaternion); m.rotateZ(s * 1.1); m.scale.set(0.042 * C_.s, 0.075 * C_.s, 0.04 * C_.s); }); }
  // petals drifting around the camera
  const lv = []; for (let i = 0; i < (W.petals || 0); i++) { const H = 5, x = cam.position.x + (hash(i) - 0.5) * 9 + 0.8 * Math.sin(t * 0.8 + i) + ((t * (0.5 + (W.gust || 0) * 3)) % 9) - 4, z = cam.position.z - 2.4 - hash(i + 500) * 7, y = cam.position.y + 2.6 - ((t * 0.5 + hash(i + 900) * H) % H);
    lv.push([x, Math.max(0.03, y), z, 0.035 + 0.02 * hash(i + 7), t * 2 + i, t * 3 + i * 2, undefined, t + i]); }
  fillPool(petalM, lv);
  // leaves bursting out of the hedge {p, k, n}
  const lf = []; for (const e of W.burst || []) for (let i = 0; i < e.n; i++) { const k = e.k, a = hash(i + 9) * 6.283, v = 0.5 + hash(i + 5); lf.push([e.p[0] + Math.cos(a) * v * 0.8 * k, e.p[1] + (1.6 * k - 2.0 * k * k) * v, e.p[2] + Math.abs(Math.sin(a)) * v * 0.6 * k + 0.1, 0.07 * (1 - 0.4 * k), k * 7 * v + i, k * 5 + i, undefined, i]); }
  fillPool(leafM, lf);
  // speed lines behind the balloon {p, v, n, len}
  const wn = []; windM.count = 0; { let k = 0; for (const e of W.wind || []) { const v = V3(e.v).normalize(), side = new THREE.Vector3().crossVectors(v, cam.getWorldDirection(new THREE.Vector3())).normalize(); for (let i = 0; i < e.n && k < 40; i++) { const o_ = (i / (e.n - 1) - 0.5) * 2, l = e.len * (0.6 + 0.7 * hash(i + 3)); dummy.position.set(...e.p).addScaledVector(side, o_ * (e.w || 0.2)).addScaledVector(v, -l / 2 - (e.off ?? 0.42)); dummy.quaternion.setFromUnitVectors(UPV, v); const th = e.th || 0.012; dummy.scale.set(th, l, th); dummy.updateMatrix(); windM.setMatrixAt(k++, dummy.matrix); } } windM.count = k; windM.instanceMatrix.needsUpdate = true; } void wn;
  // confetti {p, k}
  confM.forEach((m, c) => { const it = []; const e = W.confetti; if (e) for (let i = 0; i < 24; i++) { const h = i * 4 + c, a = hash(h) * 6.283, v = 0.5 + hash(h + 40), k = e.k; it.push([e.p[0] + Math.cos(a) * v * 1.1 * Math.sqrt(k), e.p[1] + (2.2 * k - 1.9 * k * k) * v, e.p[2] + Math.sin(a) * 0.5 * v * k, 0.035, k * 9 * v + i, k * 7 + i, undefined, i]); } fillPool(m, it); });
  const bd = []; if (W.birds) { const B_ = W.birds; for (let i = 0; i < 7; i++) { const u = (t * 0.06 + i * 0.013) % 1; bd.push([B_[0] + (u - 0.5) * 60 + (i % 3) * 2.5, B_[1] + (i % 4) * 1.2 + 0.6 * Math.sin(t * 2 + i), B_[2] + Math.floor(i / 3) * 2.5, 1.0, 0, 0.5 * Math.sin(t * 14 + i), 1 + 0.6 * Math.sin(t * 14 + i), 0]); } }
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

const vpSet = (rt, x, w) => { rt.viewport.set(x, 0, w, H); rt.scissor.set(x, 0, w, H); rt.scissorTest = w !== W; };
window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C0 = camAt(f), sides = S.split ? [0, 1] : [0];
  applyLight(L, f); const W_ = worldAt(f), acts = actorsAt(f, T); stars.visible = moon.visible = false;
  for (const sd of sides) {   // split screen: the left and the right half are two cameras in two sets
    const C = sd ? camAt(f, 1) : C0, vx = S.split ? sd * W / 2 : 0, vw = S.split ? W / 2 : W;
    camera.aspect = vw / H; camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
    camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); worldState(W_, f, camera);
    placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look))); drawActors(acts, camera);
    sky.position.copy(camera.position); clouds.forEach((c, i) => { if (!c.userData.p0) c.userData.p0 = c.position.clone(); c.position.copy(c.userData.p0).add(camera.position); c.quaternion.copy(camera.quaternion); });
    vpSet(rtColor, vx, vw); vpSet(rtNd, vx, vw);
    renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
    const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
    swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
    scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  }
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = (C0.flash || 0); inkU.vig.value = L.vig ?? 0.16; inkU.seed.value = (f * 7) % 101; inkU.split.value = S.split ? 1 : 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
