const dummy = new THREE.Object3D();
// items: [x, y, z, scale, -, rz, scaleY]; every instance is turned to the camera
const fillPool = (m, items, face) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]); dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); dummy.scale.set(it[3], it[6] ?? it[3], it[3]); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
let eyeKey = '';
function worldState(W, f, cam) {
  const Q = cam.quaternion; clouds.forEach((c) => (c.visible = false)); inkU.black.value = W.black || 0; inkU.inkFar.value = 60;
  // which parts of the set are there: out = everything; in = camera at the door wall; back = camera at the back wall; hatch = camera in the attic
  const inside = W.mode !== 'out'; frontB.visible = doorG.visible = W.mode !== 'in'; backB.visible = W.mode !== 'back'; out.visible = W.mode !== 'in' && W.mode !== 'hatch'; cab.visible = !inside && W.set; porch.visible = !inside; room.visible = W.set; trim.visible = attic.visible = W.mode !== 'hatch'; MC.gl.color.set(W.win ? '#bfe0f6' : '#22305c'); winM.color.set(W.win ? '#ffcf7a' : '#141c3c');
  doorG.rotation.y = W.door * PI / 180; lid.position.set(W.lid * 0.95, HY + (W.lid > 0 ? 0.05 : 0) , HZ); lid.rotation.z = W.lidR || 0; lid.visible = W.mode !== 'hatch';
  stepsM.forEach((m) => { m.visible = m.userData.z > W.steps && !(W.mode === 'in'); }); ownM.forEach((m) => { m.visible = m.userData.z < W.own; });
  roomL.position.set(0, 2.3, -2.2); roomL.intensity = W.lamp;
  // falling snow in front of the camera, only outside
  const fl = []; if (W.snow) for (let i = 0; i < 230; i++) { const c = cam.position, S = 11, sp = 0.55 + 0.5 * hash(i + 2), x = ((hash(i) * S + f * 0.006 + 0.15 * Math.sin(f * 0.05 + i)) % S) - S / 2, z = hash(i * 3 + 1) * S - S / 2, y = 5 - ((hash(i * 7) * 5.4 + f * 0.022 * sp) % 5.4); if (Math.hypot(x, z) < 0.9 || (z + c.z < 1.8 && Math.abs(x + c.x) < 3.4)) continue; fl.push([x + c.x, y, z + c.z, 0.028 + 0.03 * hash(i + 5), 0, 0]); } fillPool(flakeM, fl, Q);
  const sm = []; if (!inside) for (let i = 0; i < 14; i++) { const k = ((f / 95 + i / 14) % 1); sm.push([1.7 + 0.8 * k + 0.12 * Math.sin(i * 2 + f * 0.03), 5.2 + 3 * k, -2.5, 0.5 + 1.3 * k, 0, 0]); } fillPool(smokeM, sm, Q);
  // steam: only the sixth cup
  const st = [], sc = CUPS[5]; if (inside && W.steam) for (let i = 0; i < 9; i++) { const k = ((f / 46 + i / 9) % 1); st.push([TB[0] + sc[0] + 0.035 * Math.sin(k * 7 + i * 0.7 + f * 0.02) * (0.4 + k), TY + 0.18 + 0.46 * k, TB[1] + sc[1], W.steam * (0.07 + 0.13 * k) * Math.sin(Math.PI * Math.min(1, k * 1.05)) * 1.3, 0, 0, W.steam * (0.12 + 0.18 * k) * Math.sin(Math.PI * Math.min(1, k * 1.05))]); } fillPool(steamM, st, Q);
  const du = []; if (W.dust != null) for (let i = 0; i < 60; i++) { const t = (f - W.dust) / 30 - hash(i + 9) * 0.7; if (t < 0 || t > 1.3) continue; const y = HY - 0.05 - 0.5 * t - 1.5 * t * t; if (y < 0.2) continue; const a = hash(i * 5) * 6.283, e = hash(i) < 0.6 ? 1 : 0.6; du.push([Math.cos(a) * HH_ * e + 0.05 * Math.sin(f * 0.2 + i), y, HZ + Math.sin(a) * HH_ * e, (0.012 + 0.022 * hash(i + 3)) * (W.fine ? 0.45 : 1), 0, 0]); } fillPool(dustM, du, Q);
  const e = W.eyes; eyeM.visible = !!e && e.open > 0.02; if (eyeM.visible) { const k = [e.open, e.look, e.up].join(); if (k !== eyeKey) { eyeKey = k; T.zeyes(eyeC.getContext('2d'), 512, 256, e.open, e.look, e.up); eyeT.needsUpdate = true; } eyeM.position.set(...e.p); eyeM.quaternion.copy(Q); eyeM.scale.set(e.s, e.s, 1); eyeM.material.color.setScalar(e.dim ?? 1); }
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
