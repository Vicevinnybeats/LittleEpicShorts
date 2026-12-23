const dummy = new THREE.Object3D();
// items: [x, y, z, scale, -, rz, scaleY]; every instance is turned to the camera
const fillPool = (m, items, face) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]); dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); dummy.scale.set(it[3], it[6] ?? it[3], it[3]); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const cloudC = new THREE.Color();
function worldState(W, f, cam, L) {
  const t = f / 30, Q = cam.quaternion, R = raftAt(t); inkU.black.value = 0; inkU.inkFar.value = W.ink;
  cloudC.set(L.cloud || '#ffffff'); clouds.forEach((c) => { c.visible = !L.stars; c.material.color.copy(cloudC); }); stars.visible = !!L.stars; stars.position.copy(cam.position);
  seaU.t.value = t; seaU.rain.value = W.rain; seaU.deep.value.set(L.waterDeep); seaU.shal.value.set(L.waterShal);
  raft.matrix.set(1, 0, 0, 0, R.sx, 1, R.sz, R.y, 0, 0, 1, 0, 0, 0, 0, 1); raft.matrixWorldNeedsUpdate = true;
  // rain: streaks in a box around what the camera looks at (never closer than 0.9 m to the lens)
  const ra = [], n = Math.round(640 * W.rain), fw = new THREE.Vector3(0, 0, -1).applyQuaternion(Q), P0 = cam.position; for (let i = 0; i < n; i++) { const sp = 7 + 2 * hash(i + 5), y = 4.6 - ((t * sp + hash(i) * 5.4) % 5.4), x = (hash(i + 900) - 0.5) * 7.5, z = (hash(i + 1700) - 0.5) * 8; const d = (x - P0.x) * fw.x + (y - P0.y) * fw.y + (z - P0.z) * fw.z; if (d < 1.7 || y < R.y - 0.1) continue; ra.push([x, y, z, 0.0045 + 0.0014 * d, 0, 0.05, 0.16 + 0.14 * hash(i + 60)]); } fillPool(rainM, ra, Q);
  const sp = []; for (const e of W.splash) { const age = e[3] ?? 0; for (let i = 0; i < (e[5] || 6); i++) { const a = Math.PI * (0.12 + 0.76 * (i + 0.5) / (e[5] || 6)), v = (e[4] || 0.2) * (0.7 + 0.5 * hash(i + e[0] * 9)), r = new THREE.Vector3(Math.cos(a) * v * age * 1.5, Math.sin(a) * v * age * 1.9 - 0.32 * age * age, 0.02).applyQuaternion(Q); sp.push([e[0] + r.x, e[1] + r.y, e[2] + r.z, (e[6] || 0.015) * (1 - age * 0.75)]); } } fillPool(splM, sp, Q);
  fillPool(dropI, W.drops, Q); fillPool(dropM, W.drops, Q);
}

const WHITE_Z = new THREE.Color(1, 1, 1);
let f_ = 0;
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; const up = 0; c.mesh.position.set(a.x, a.y + up, a.z);   // the paths of MD and TR lie 3.5 cm above the grass
    const s = a.s || 1; c.mesh.scale.set(s * (a.sx ?? 1), s, s); 
    const yaw = a.yawAbs != null ? a.yawAbs : Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0);
    c.mesh.rotation.set(a.pitch || 0, yaw, a.roll || 0, 'YXZ');
    c.mat.color.set(a.tint || '#ffffff').lerp(WHITE_Z, a.tintMix ?? 0.45); c.mat.opacity = a.alpha ?? 1; c.mat.transparent = (a.alpha ?? 1) < 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.ground != null) { c.blob.visible = true; c.blob.position.set(a.x, a.ground + 0.02 + up, a.z); c.blob.scale.set(0.95 * s * (a.blobW || 1), 0.6 * s, 1); c.blob.rotation.x = -Math.PI / 2 - (a.slope || 0); }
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
  const S = shotAt(f), C0 = camAt(f), sides = S.split ? [0, 1] : [0], W_ = worldAt(f); moon.visible = false; let L0;
  for (const sd of sides) {   // split screen: two cameras in the same place at the same moment, each with its own light
    const C = sd ? camAt(f, 1) : C0, L = lightFor(S, f, sd), vx = S.split ? sd * W / 2 : 0, vw = S.split ? W / 2 : W; L0 ||= L; applyLight(L, f); const acts = actorsAt(f, T, sd);
    camera.aspect = vw / H; camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
    camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); worldState(W_, f, camera, L); f_ = f;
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
