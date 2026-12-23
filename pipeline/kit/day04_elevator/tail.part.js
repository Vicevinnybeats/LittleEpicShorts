const dummy = new THREE.Object3D();
// items: [x, y, z, scale, -, rz, scaleY]; every instance is turned to the camera
const fillPool = (m, items, face) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]); dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); dummy.scale.set(it[3], it[6] ?? it[3], it[3]); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
let hudKey = '', scrKey = '';
function worldState(W, f, cam) {
  const Q = cam.quaternion, CD = cam.getWorldDirection(new THREE.Vector3()), camR = new THREE.Vector3(1, 0, 0).applyQuaternion(Q); clouds.forEach((c) => (c.visible = false)); inkU.black.value = 0; inkU.inkFar.value = 60;
  // which parts of the set are there: cameras may stand in front of, behind or beside the car
  SETS[0].front.visible = W.mode !== 'in'; SETS[0].back.visible = W.mode !== 'back'; SETS[1].root.visible = W.mode === 'in' || W.mode === 'hall'; SETS[0].rail.visible = W.mode !== 'side';
  MC.hall.color.set(W.hallC[0]); MC.hallL.color.set(W.hallC[1]);
  for (const S of SETS) S.doors.forEach((d, i) => { d.position.x = (i ? 1 : -1) * (PORTW / 2 + W.door * (PORTW + 0.06)); });
  btnM.forEach((m, i) => m.color.set(W.lit.includes(i) ? '#ffd23e' : W.dark === i ? '#59616c' : '#8a929c'));
  const s = W.scr, k = [s.n, s.prev, s.k, s.glow, s.col].join(); if (k !== scrKey) { scrKey = k; T.zscreen(scrC.getContext('2d'), 640, 280, s.n, s.prev, s.k, s.glow, s.col); scrT.needsUpdate = true; }
  carL.position.set(0, 2.55, -1.0); carL.intensity = 1.6 * W.lamp; hallL.position.set(0, 2.9, 2.4); hallL.intensity = 2.4;
  const sp = []; for (const e of W.sparks) for (let i = 0; i < e.n; i++) { const u = e.k; if (u <= 0 || u >= 1) continue; const a = hash(i * 3 + e.seed) * 6.283, r = e.r * (0.25 + 0.9 * (1 - (1 - u) ** 2)) * (0.5 + 0.7 * hash(i + 4)); sp.push([e.p[0] + camR.x * Math.cos(a) * r * 0.7, e.p[1] + Math.sin(a) * r * 1.3, e.p[2] + camR.z * Math.cos(a) * r * 0.7, 0.13 * Math.sin(Math.PI * u) * (0.5 + 0.8 * hash(i + 8)), 0, a + f * 0.06]); } fillPool(sparkM, sp, Q);
  ringM.forEach((m, i) => { const e = W.rings[i]; m.visible = !!e && e.k > 0 && e.k < 1; if (!m.visible) return; m.position.set(...e.p); m.quaternion.copy(Q); const r = 0.12 + e.r * (1 - (1 - e.k) ** 2); m.scale.set(r * 0.75, r * 1.25, 1); m.material.opacity = 0.9 * (1 - e.k); });
  hudP.visible = !!W.hud; if (W.hud) { if (hudKey !== f) { hudKey = f; const g = hudC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); W.hud(g, T); hudT.needsUpdate = true; } const D = 0.12, h = 2 * Math.tan(cam.fov * Math.PI / 360) * D; hudP.position.copy(cam.position).addScaledVector(CD, D); hudP.quaternion.copy(Q); hudP.scale.set(h * cam.aspect, h, 1); }
}

const WHITE_Z = new THREE.Color(1, 1, 1);
let f_ = 0;
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; const up = 0; c.mesh.position.set(a.x, a.y + up, a.z);   // the paths of MD and TR lie 3.5 cm above the grass
    const s = a.s || 1; c.mesh.scale.set(s * (a.sx ?? 1), s, s); c.rip.value.set(a.rip || 0, f_ * 0.45);
    const yaw = a.yawAbs != null ? a.yawAbs : Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0);
    c.mesh.rotation.set(a.pitch || 0, yaw, a.roll || 0, 'YXZ');
    c.mat.color.set(a.tint || '#ffffff').lerp(WHITE_Z, a.tintMix ?? 0.45); if (a.glow) { c.mat.color.r *= 1 - 0.22 * a.glow; c.mat.color.g *= 1 + 0.22 * a.glow; c.mat.color.b *= 1 + 0.75 * a.glow; } c.mat.opacity = a.alpha ?? 1; c.mat.transparent = (a.alpha ?? 1) < 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.ground != null) { c.blob.visible = true; c.blob.position.set(a.x, a.ground + 0.02 + up, a.z); c.blob.scale.set(0.95 * s * (a.blobW || 1), 0.6 * s, 1); }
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
  const S = shotAt(f), C0 = camAt(f), sides = S.split ? [0, 1] : [0], W_ = worldAt(f); stars.visible = moon.visible = false; let L0;
  for (const sd of sides) {   // split screen: two cameras in the same place at the same moment, each with its own light
    const C = sd ? camAt(f, 1) : C0, L = lightFor(S, f, sd), vx = S.split ? sd * W / 2 : 0, vw = S.split ? W / 2 : W; L0 ||= L; applyLight(L, f); const acts = actorsAt(f, T, sd);
    camera.aspect = vw / H; camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
    camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); worldState(W_, f, camera); f_ = f;
    placeSun(L, new THREE.Vector3(...C.look)); drawActors(acts, camera); sky.position.copy(camera.position);
    vpSet(rtColor, vx, vw); vpSet(rtNd, vx, vw);
    renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
    const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
    swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
    scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  }
  const D = dofAt(f), h = holeAt(f);
  inkU.px.value = 2.5 * SCL; inkU.flash.value = (C0.flash || 0); inkU.vig.value = L0.vig ?? 0.16; inkU.seed.value = (f * 7) % 101; inkU.split.value = S.split ? 1 : 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1; dofU.hole.value.set(...(h || [0.5, 0.5, 0, 0]));
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
