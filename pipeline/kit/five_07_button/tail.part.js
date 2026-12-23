const dummy = new THREE.Object3D();
// items: [x, y, z, scale, -, rz, scaleY]; every instance is turned to the camera
const fillPool = (m, items, face) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]); dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); dummy.scale.set(it[3], it[6] ?? it[3], it[3]); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
let clkKey = '';
const GRN = new THREE.Color('#6dff8a'), REDC = new THREE.Color('#ff3b2e'), AMB = new THREE.Color('#ffb347');
function worldState(W, f, cam) {
  const Q = cam.quaternion; clouds.forEach((c) => (c.visible = false)); inkU.black.value = 0; inkU.inkFar.value = 60;
  DOORS.forEach((D, i) => { const k = W.open[i]; D.d.position.y = k * (DH - 0.04); D.d.visible = k < 0.995; D.day.visible = k > 0.001; D.lm.color.copy(W.lamp[i] === 'g' ? GRN : W.lamp[i] === 'r' ? REDC : AMB); D.bm.material.opacity = 0.62 * k; const ls = W.lamp[i]; D.gl.material.color.set(k > 0 || ls === 'a' ? '#ffc86a' : ls === 'g' ? '#30ff70' : '#ff3020'); D.gl.material.opacity = Math.max(0.18 * k, k > 0 || ls === 'a' ? 0 : W.lglow); });
  btn.scale.y = W.btn * 0.66; btnMat.emissiveIntensity = W.glow; halo.material.opacity = 0.75 * W.glow; halo.scale.setScalar(1.25); halo.quaternion.copy(Q); stand.visible = halo.visible = W.stand; halo.visible = W.stand && W.glow > 0.02;
  const k = [W.n, W.ccol, W.cg, W.bars].join(); if (k !== clkKey) { clkKey = k; T.zclock(clkC.getContext('2d'), 640, 300, W.n, W.ccol, W.cg, W.bars); clkT.needsUpdate = true; }
  roomL.position.set(...W.lp); roomL.color.set(W.lc); roomL.intensity = W.li;
  const mo = []; if (W.motes) for (let i = 0; i < 80; i++) { const x = (hash(i) - 0.5) * 4 + 0.15 * Math.sin(f * 0.02 + i), z = -2.6 + 4.4 * hash(i * 3 + 1), y = ((hash(i * 7) * 2.6 + f * 0.0035 * (0.5 + hash(i + 4))) % 2.6) + 0.1; if (Math.hypot(x - cam.position.x, z - cam.position.z) < 1.3) continue; mo.push([x, y, z, (0.012 + 0.016 * hash(i + 5)) * W.motes, 0, 0]); } fillPool(moteM, mo, Q);
}

const WHITE_Z = new THREE.Color(1, 1, 1);
let f_ = 0;
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; const up = 0; c.mesh.position.set(a.x, a.y, a.z);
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
