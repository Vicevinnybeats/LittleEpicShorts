const dummy = new THREE.Object3D();
// items: [x, y, z, scale, -, rz, scaleY]; every instance is turned to the camera
const fillPool = (m, items, face) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]); dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); dummy.scale.set(it[3], it[6] ?? it[3], it[3]); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const busMat = (B) => new THREE.Matrix4().makeTranslation(B.px + B.dx, B.py + B.dy, 0).multiply(new THREE.Matrix4().makeRotationZ(-B.th * Math.PI / 180)).multiply(new THREE.Matrix4().makeTranslation(-B.px, -B.py, 0));
const busQ = new THREE.Quaternion(), flatQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
function worldState(W, f, cam) {
  const Q = cam.quaternion, B = W.bus; clouds.forEach((c) => { c.visible = true; c.quaternion.copy(Q); }); inkU.black.value = 0; inkU.inkFar.value = 170;
  bus.visible = B.on !== false; bus.matrix.copy(busMat(B)); bus.updateMatrixWorld(true); busQ.setFromRotationMatrix(bus.matrix);
  nearW.visible = W.mode !== 'cut'; farW.visible = true; wheels.forEach((w, i) => (w.rotation.z = -(i < 2 ? W.spinB : W.spinF)));
  glassB.visible = W.glass < 2; crackM.visible = W.glass === 1; teeth.visible = W.glass >= 2;
  strapsG.forEach((g, i) => (g.rotation.z = B.th * Math.PI / 180 + 0.09 * Math.sin(f * 0.16 + i * 0.5)));   // straps hang straight down
  const sh = []; for (const e of W.shards) for (let i = 0; i < e.n; i++) { const t = e.t - 0.01 * i % 0.05; if (t <= 0 || t > 1.1) continue; const a = H1(i * 3 + 1) * 6.283, v = 1.2 + 2.6 * H1(i + 4); sh.push([e.p[0] - v * t * 1.0, e.p[1] + Math.sin(a) * v * 0.55 * t - 4.6 * t * t, e.p[2] + Math.cos(a) * v * 0.6 * t, 0.04 + 0.08 * H1(i + 8), 0, a + f * 0.3]); } fillPool(shardM, sh.filter((s) => s[1] > 0.03), Q);
  const pf = []; for (const e of W.puffs) for (let i = 0; i < e.n; i++) { const u = e.k; if (u <= 0 || u >= 1) continue; const a = H1(i * 5 + (e.seed || 0)) * 6.283, r = e.r * (1 - (1 - u) ** 2) * (0.4 + 0.7 * H1(i + 14)); pf.push([e.p[0] + Math.cos(a) * r, e.p[1] + (0.2 + 0.8 * H1(i + 3)) * r * 0.55, e.p[2] + Math.sin(a) * r, (e.s || 0.6) * (0.4 + 0.7 * H1(i + 9)) * Math.sin(Math.PI * Math.min(1, 0.12 + u)) , 0, 0]); } fillPool(puffM, pf, Q);
  const pb = []; for (const e of W.pebs) for (let i = 0; i < e.n; i++) { const t = e.t - 0.09 * i; if (t <= 0) continue; const y = e.p[1] - 4.9 * t * t; if (y < -40) continue; pb.push([e.p[0] + (0.25 + 0.5 * H1(i + 1)) * t, y, e.p[2] + (H1(i + 31) - 0.5) * 2.4, 0.05 + 0.1 * H1(i + 21), 0, i + t * 5]); } fillPool(pebM, pb, Q);
  arrows.forEach((m, i) => { const e = W.arrows[i]; m.visible = !!e; if (!e) return; m.position.set(...e.p); m.quaternion.copy(Q); m.rotateZ(e.rz || 0); m.scale.setScalar(e.s); });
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
    if (a.ground != null) { c.blob.visible = true; c.blob.position.set(a.x, a.ground + 0.03 + up, a.z); c.blob.quaternion.copy(flatQ); if (a.in) c.blob.quaternion.premultiply(busQ); c.blob.scale.set(0.95 * s * (a.blobW || 1), 0.6 * s, 1); }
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
