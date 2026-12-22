const dummy = new THREE.Object3D();
// items: [x, y, z, scale, rx, rz, scaleY, ry]; face=quaternion turns each instance to the camera
const fillPool = (m, items, face = null) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]);
  if (face) { dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); } else dummy.rotation.set(it[4] || 0, it[7] || 0, it[5] || 0);
  const s = it[3]; dummy.scale.set(s, it[6] ?? s, s); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const UPV = new THREE.Vector3(0, 1, 0);
const V3 = (a) => new THREE.Vector3(...a);
const SETG = { mouth: mo, dark: mo, open: mo, sea: uw, sea2: uw, deep: dp, deepd: dp, surf: su, gold: me, room: ho, jungle: ju };
const tint = (c, k) => new THREE.Color(c).multiplyScalar(k);
let lampK = 0;
function worldState(W, f, cam) {
  const t = f / 30, tl = W.t, g_ = SETG[W.set], R3 = V3(W.right), CD = cam.getWorldDirection(new THREE.Vector3());
  for (const g of new Set(Object.values(SETG))) g.visible = g === g_;
  clouds.forEach((c) => (c.visible = W.set === 'surf' || W.set === 'gold'));
  poseWhale(W.whale, cam); inkU.black.value = W.black || 0; inkU.inkFar.value = W.set.startsWith('sea') || W.set.startsWith('deep') ? scene.fog.far : 1e5;
  seaU.t.value = t; surfM.material.uniforms.t.value = t; surfM.material.uniforms.fc.value.copy(scene.fog.color); surfM.material.uniforms.fr.value.set(scene.fog.near, scene.fog.far);
  weeds.forEach((w) => { w.rotation.z = 0.14 * Math.sin(t * 1.3 + w.userData.ph); w.rotation.y = 0.5 * Math.sin(w.userData.ph); });
  shafts.forEach((s) => { s.material.opacity = s.userData.o * (0.8 + 0.4 * Math.sin(t * 0.9 + s.userData.ph)); });
  boatS.position.y = 0.02 * Math.sin(t * 1.6); boatS.rotation.x = 0.012 * Math.sin(t * 1.3); boatU.position.y = SURF + 0.05 * Math.sin(t * 1.4);
  // the mouth set
  diveLamp.intensity = 0; beam.visible = false; watch.visible = !!W.watch; frameG.visible = !!W.frame;
  halo.visible = !!W.halo; if (W.halo) { halo.position.copy(V3(W.face)).addScaledVector(CD, 0.35); halo.position.y -= 0.15; halo.quaternion.copy(cam.quaternion); halo.scale.setScalar(W.halo); halo.material.opacity = 0.75 + 0.05 * Math.sin(t * 9); diveLamp.position.copy(V3(W.face)).addScaledVector(CD, -0.8); diveLamp.position.y += 0.3; diveLamp.intensity = 9; }
  if (W.mouth) { moO = Math.min(1.15, (W.open || 0) / 1.55); moH = W.tall || 1; poseMouth(W.sq, tl, W.amp); moBal.forEach((g) => { g.position.x = g.userData.s * (0.93 * W.sq); g.rotation.z = g.userData.s * -0.12; }); moTongue.position.y = -0.42 + 0.03 * Math.sin(tl * 2.2) + W.amp * 0.04 * Math.sin(tl * 5); const o = W.open || 0; lips[0].position.y = 1.0 + o * 1.05; lips[1].position.y = 1.0 - o * 1.0; lips.forEach((l) => l.scale.setScalar(1 + o * 0.5)); dayP.visible = o > 0; rays.forEach((r, i) => { r.visible = o > 0; r.material.opacity = 0.2 * (W.openGlow || 0) * (0.7 + 0.4 * Math.sin(t * 3 + i)); });
    const F = W.face; diveLamp.position.set(F[0] + 0.3, F[1] + 0.35, F[2] + 0.55); diveLamp.intensity = lampK * (W.lampK ?? 1); }
  if (W.torch) { const h = handAt(f, W.torch.who, W.torch.side), dir = R3.clone().multiplyScalar(W.torch.side * 0.42).add(UPV).normalize(); if (h) { const n = CD.clone().negate(), x = new THREE.Vector3().crossVectors(dir, n).normalize(), z = new THREE.Vector3().crossVectors(x, dir); beam.visible = true; beam.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, dir, z)); beam.position.copy(V3(h)).addScaledVector(dir, 0.12).addScaledVector(CD, 0.05); beam.scale.set(W.torch.len * 0.8, W.torch.len, 1); beam.material.opacity = W.torch.o; } }
  if (W.watch) { const w = W.watch; watch.position.copy(V3(w.p)); watch.quaternion.copy(cam.quaternion); watch.rotateZ(w.rz || 0); watch.scale.setScalar(w.s); drawWatch(w.sec); }
  if (W.frame) { const d = 0.6, k = Math.tan(cam.fov * Math.PI / 360) * d; frameG.position.copy(cam.position).addScaledVector(CD, d); frameG.quaternion.copy(cam.quaternion); frameG.scale.setScalar(k); }
  if (g_ === ju) ju.userData.bush.rotation.z = W.bush || 0;
  // breath: bubbles leave the regulator on both sides and rise beside the face, never across it
  const bub = []; if (W.breath) { const B = W.breath, per = 1.9 / B.rate, n0 = Math.floor(tl / per); for (let b = n0 - 2; b <= n0; b++) for (let i = 0; i < 11; i++) { const h = (((b * 31) % 9973 + 9973) % 9973) + i * 7, age = tl - b * per - 0.045 * i; if (age < 0 || age > 2.2) continue; const sd = i % 2 ? 1 : -1, r = (0.028 + 0.05 * hash(h)) * Math.min(1, age * 5) * (age > 1.8 ? (2.2 - age) / 0.4 : 1), x = sd * (0.17 + 0.2 * Math.min(1, age * 2.2) * (0.5 + hash(h + 1)) + 0.03 * Math.sin(age * 7 + h)), y = -0.14 + 0.05 * age + 0.42 * age * age * 0.6 + 0.22 * age, z = 0.1 + 0.12 * hash(h + 2); bub.push([B.p[0] + (R3.x * x + -CD.x * z) * B.s, B.p[1] + y * B.s, B.p[2] + (R3.z * x + -CD.z * z) * B.s, r * 2 * B.s, 0, 0]); } }
  // loose bubbles + motes in the water around the camera
  const mt = []; for (let i = 0; i < (W.motes || 0); i++) { const dz = 0.9 + hash(i) * 4, x = (hash(i + 90) - 0.5) * dz * 1.1, y = ((hash(i + 40) * 3 + tl * 0.05 * (1 + hash(i))) % 3 + 3) % 3 - 1.5; mt.push([cam.position.x + CD.x * dz + R3.x * x, cam.position.y + CD.y * dz + y, cam.position.z + CD.z * dz + R3.z * x, 0.006 + 0.012 * hash(i + 7), 0, 0]); }
  if (W.fizz) for (let i = 0; i < W.fizz.n; i++) { const e = W.fizz, h = i * 5 + 11, a = hash(h) * 6.283, k = e.k, r = e.r * (0.3 + hash(h + 1)) * (0.4 + k); bub.push([e.p[0] + Math.cos(a) * r, e.p[1] + (hash(h + 2) - 0.5) * e.r + k * 1.2 * hash(h + 3), e.p[2] + Math.sin(a) * r * 0.5, (0.05 + 0.11 * hash(h + 4)) * (1 - k * 0.6), 0, 0]); }
  fillPool(bubM, bub, cam.quaternion); fillPool(moteM, mt, cam.quaternion); moteM.material.color.set(W.mouth ? '#ffd0c0' : '#e8ffff');
  // fish: two tones, swim around a centre; none between the camera and the man
  fishM.forEach((m) => (m.count = 0)); if (W.school) { const S = W.school, F = V3(W.face), toF = F.clone().sub(cam.position), dF = toF.length(); toF.normalize(); const cnt = [0, 0], up = new THREE.Vector3(), q4 = new THREE.Matrix4();
    for (let i = 0; i < S.n; i++) { const a = hash(i) * 6.283 + t * S.sp * (0.7 + 0.5 * hash(i + 3)), y = (hash(i + 8) - 0.5) * 1.5, fl = (S.flee || 0), r = S.R * Math.sqrt(Math.max(0.1, 1 - y * y)) * (0.75 + 0.45 * hash(i + 21)) * (1 + 1.6 * fl), P_ = new THREE.Vector3(S.c[0] + Math.cos(a) * r, S.c[1] + y * S.R + 0.12 * Math.sin(t * 2 + i), S.c[2] + Math.sin(a) * r), rel = P_.clone().sub(cam.position), dd = rel.dot(toF), off = rel.addScaledVector(toF, -dd).length(); if (dd < dF + 0.25 && off < (S.hole || 0.5) * Math.max(0.3, dd / dF)) continue; if (dd < 0.9) continue;
      const k = i % 2, x = new THREE.Vector3(-Math.sin(a), 0.12 * Math.sin(t * 3 + i), Math.cos(a)).normalize(), z = new THREE.Vector3().crossVectors(x, UPV).normalize(); up.crossVectors(z, x); q4.makeBasis(x, up, z); dummy.position.copy(P_); dummy.quaternion.setFromRotationMatrix(q4); dummy.rotateY(0.25 * Math.sin(t * 12 + i * 2)); dummy.scale.setScalar(S.k * (0.8 + 0.5 * hash(i + 5))); dummy.updateMatrix(); fishM[k].setMatrixAt(cnt[k]++, dummy.matrix); }
    fishM.forEach((m, k) => { m.count = cnt[k]; m.instanceMatrix.needsUpdate = true; }); }
  // spray, foam, drips
  const dr = [], pf = [], FA = V3(W.face), tF = FA.clone().sub(cam.position), dF_ = tF.length(); tF.normalize(); const onFace = (x, y, z) => { const r = new THREE.Vector3(x, y, z).sub(cam.position), d = r.dot(tF); return d < dF_ + 0.1 && r.addScaledVector(tF, -d).length() < 0.34 * d / dF_; }; for (const e of W.spray || []) { if (e.k < 0 || e.k > 1) continue; for (let i = 0; i < e.n; i++) { const h = i * 3 + (e.seed || 0), a = hash(h) * 6.283, v = 0.35 + 0.9 * hash(h + 1), T_ = e.k * 1.15; const x = e.p[0] + Math.cos(a) * (e.r0 || 0) + (e.v[0] * v + Math.cos(a) * e.sp) * T_, y = e.p[1] + (e.v[1] * v + (hash(h + 2) - 0.3) * e.sp) * T_ - 4.6 * T_ * T_, z = e.p[2] + Math.sin(a) * (e.r0 || 0) * 0.6 + (e.v[2] * v + Math.sin(a) * e.sp) * T_; if (y < SU[1] - 0.1 || onFace(x, y, z)) continue; dr.push([x, y, z, e.s * (0.35 + hash(h + 4)) * (1 - 0.65 * e.k), 0, 0]); } }
  if (W.drip) for (let i = 0; i < 10; i++) { const u = (t * 1.4 + hash(i)) % 1; dr.push([W.drip[0] + (hash(i + 20) - 0.5) * 0.7, W.drip[1] - 0.25 - 0.7 * u, W.drip[2] + 0.12, 0.035, 0, 0]); }
  if (W.foam) { const e = W.foam; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283, r = e.r * (0.85 + 0.3 * hash(i + 3) + 0.05 * Math.sin(t * 3 + i)); pf.push([e.p[0] + Math.cos(a) * r, SU[1] + 0.02 + 0.05 * Math.sin(t * 2.6 + i), e.p[2] + Math.sin(a) * r * 0.8, e.r * (0.1 + 0.1 * hash(i + 9)), 0, 0]); } }
  if (W.pop) { const e = W.pop, F = -0.0; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = 0.3 + 0.55 * Math.sqrt(e.k); pf.push([e.p[0] + R3.x * Math.cos(a) * r, e.p[1] + Math.sin(a) * r * 0.75 + F, e.p[2] + R3.z * Math.cos(a) * r, 0.15 * (1 - e.k), 0, 0]); } }
  fillPool(dropM, dr, cam.quaternion); fillPool(puffM, pf, cam.quaternion);
  { let k = 0; for (const e of W.wind || []) { const v = V3(e.v).normalize(), side = new THREE.Vector3().crossVectors(v, CD).normalize(); for (let i = 0; i < e.n && k < 40; i++) { const o_ = (i / (e.n - 1) - 0.5) * 2, l = e.len * (0.6 + 0.7 * hash(i + 3)), th = 0.016; dummy.position.set(...e.p).addScaledVector(side, o_ * e.w).addScaledVector(v, -l / 2 - e.off); dummy.quaternion.setFromUnitVectors(UPV, v); dummy.scale.set(th, l, th); dummy.updateMatrix(); windM.setMatrixAt(k++, dummy.matrix); } } windM.count = k; windM.instanceMatrix.needsUpdate = true; }
  const lf = []; if (W.leaves && W.leaves.k < 1) { const e = W.leaves, k = e.k; for (let i = 0; i < 26; i++) { const a = hash(i + 9) * 6.283, v = 0.5 + hash(i + 5); lf.push([e.p[0] + Math.cos(a) * v * 0.9 * k, e.p[1] + (1.7 * k - 2.2 * k * k) * v, e.p[2] + Math.abs(Math.sin(a)) * v * 0.4 * k, 0.1 * (1 - 0.4 * k), k * 7 * v + i, k * 5 + i, undefined, i]); } } fillPool(leafM, lf);
  gulls.forEach((g, i) => { g.visible = !!W.gulls; if (!W.gulls) return; const c = W.gulls.c, a = t * 0.35 + i * 1.7; g.position.set(c[0] + Math.sin(a) * (2.4 + i * 0.8), c[1] + 0.5 * i + 0.25 * Math.sin(t * 1.7 + i), c[2] - i * 1.4 + Math.cos(a) * 1.5); g.rotation.set(0, a, 0.1); g.userData.w.forEach((w) => { w.rotation.x = w.userData.s * -(0.15 + 0.55 * Math.sin(t * 9 + i * 2)); }); });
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
  const S = shotAt(f), L = lightFor(S, f); lampK = L.lamp || 0; const C0 = camAt(f), sides = S.split ? [0, 1] : [0];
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
