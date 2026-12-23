const dummy = new THREE.Object3D();
// items: [x, y, z, scale, -, rz, scaleY]; every instance is turned to the camera
const fillPool = (m, items, face) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]); dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); dummy.scale.set(it[3], it[6] ?? it[3], it[3]); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
let lampK = 0, hudKey = '';
// where the fire sits: [x, y, z, width, height, level at which it starts]
const FIRE = [[0.88, 1.08, -2.95, 0.5, 0.75, 0.05], [0.6, 1.0, -2.8, 0.42, 0.7, 0.2], [1.2, 1.0, -2.8, 0.42, 0.8, 0.25], [0.2, 0.95, -2.9, 0.42, 0.7, 0.35], [1.7, 0.98, -2.8, 0.5, 0.9, 0.35], [-0.2, 0.97, -2.9, 0.45, 0.8, 0.45], [0.9, 1.5, -3.15, 0.7, 0.9, 0.4], [-0.1, 1.5, -3.2, 0.4, 0.95, 0.5], [-0.72, 0.97, -2.9, 0.5, 0.85, 0.55], [-1.36, 1.35, -3.2, 0.42, 1.0, 0.55], [-1.2, 0.97, -2.9, 0.5, 0.8, 0.65], [1.75, 1.5, -3.15, 0.6, 1.0, 0.6], [0.5, 0.0, -2.5, 0.55, 0.8, 0.7], [1.35, 0.0, -2.4, 0.6, 0.95, 0.7], [-0.6, 0.0, -2.45, 0.5, 0.75, 0.8], [1.95, 0.0, -1.9, 0.6, 1.0, 0.85], [-1.45, 0.78, -1.2, 0.5, 0.7, 0.85], [-1.95, 0.0, -2.0, 0.55, 0.9, 0.9]];
function worldState(W, f, cam, side) {
  const Q = cam.quaternion, CD = cam.getWorldDirection(new THREE.Vector3()), camR = new THREE.Vector3(1, 0, 0).applyQuaternion(Q), ff = W.ff;
  cutG.visible = !W.cut; HALLC.forEach(([m, a, b]) => m.color.copy(W.cut ? b : a)); clouds.forEach((c) => (c.visible = false)); inkU.black.value = 0; inkU.inkFar.value = 60;
  doorG.rotation.y = -(W.door || 0); doorG.position.z = HZ + 0.02 * (W.jolt || 0); doorG.rotation.x = 0.014 * (W.jolt || 0);
  const mn = W.clock || 539; hM.rotation.z = -(mn % 60) / 60 * 6.283; hH.rotation.z = -mn / 720 * 6.283;
  const fl = W.fire || 0, fk = 0.85 + 0.15 * Math.sin(ff * 0.9) * Math.sin(ff * 0.37);
  fireL.position.set(0.5, 1.7, -1.9); fireL.intensity = 9 * fl * fk; lampL.position.set(-1.7, 1.6, 2.4); lampL.intensity = lampK; hallL.position.set(0, 2.2, W.hallZ || 5); hallL.intensity = (W.hallI ?? 2) * (W.flick ?? 1); hallLamp.color.set(W.lampC || '#fff0c8').multiplyScalar(0.35 + 0.65 * (W.flick ?? 1));
  glowP.visible = fl > 0.03; glowP.position.set(0.5, 1.5, -2.6); glowP.quaternion.copy(Q); glowP.scale.setScalar(2.2 + 3.4 * fl); glowP.material.opacity = 0.65 * Math.min(1, fl * 1.4) * fk;
  const F4 = [[], [], [], []]; if (fl > 0) FIRE.forEach(([x, y, z, w, h, l0], i) => { const k = Math.min(1, Math.max(0, (fl - l0) / 0.16)); if (k <= 0) return; const s = 0.9 + 0.1 * Math.sin(ff * 0.6 + i * 1.7) + (W.fireUp || 0); F4[(i + Math.floor(ff / 3 + i * 0.7)) % 4].push([x, y, z, w * (0.5 + 0.5 * k) * 1.25, 0, 0.05 * Math.sin(ff * 0.3 + i), h * k * s * 1.55]); }); flameM.forEach((m, i) => fillPool(m, F4[i], Q));
  // smoke: round outlined puffs that leave a point, grow and thin out. dark = near-black
  const sm = [], dk = []; for (const e of W.smoke) { const L = e.life || 1.25, t1 = (ff - e.t0) / 30, RT = e.rate * 1.7, n1 = Math.floor(t1 * RT); for (let i = Math.max(0, n1 - Math.ceil(L * RT) - 1); i <= n1; i++) { const age = t1 - i / RT; if (age < 0 || age > L) continue; const k = age / L, sd = (e.side || 0.1) * (hash(i * 3 + (e.seed || 0)) - 0.5 + (e.bias || 0)), x = sd * k * 2 + 0.04 * Math.sin(k * 7 + i) + (e.w || 0) * (hash(i * 7 + 2) - 0.5), r = e.r * (0.5 + 1.5 * Math.sqrt(k)) * (k > 0.72 ? (1 - k) / 0.28 : 1) * (0.75 + 0.5 * hash(i + 11)); (e.dark ? dk : sm).push([e.p[0] + camR.x * x, Math.min(e.p[1] + e.up * k * 1.25, 2.6), e.p[2] + camR.z * x + (e.fwd || 0) * k + 0.004 * (i % 9), r * 2.1, 0, (hash(i + 5) - 0.5) * 1.6]); } }
  // the smoke layer that crawls along the ceiling when the kitchen burns
  if (fl > 0.25) for (let i = 0; i < 70 * Math.min(1, fl); i++) { const u = (hash(i) + ff * 0.0035 * (0.7 + hash(i + 3))) % 1, z = -3.1 + u * 5.2 * fl; dk.push([-2 + 4 * hash(i * 3 + 1), 2.62 - 0.32 * hash(i + 9) * fl, z, (0.34 + 0.4 * hash(i + 5)) * Math.min(1, 4 * u, 4 * (1 - u)), 0, 0]); }
  const cz = (a) => (a[0] - cam.position.x) * CD.x + (a[1] - cam.position.y) * CD.y + (a[2] - cam.position.z) * CD.z; for (const A of [sm, dk]) A.sort((a, b) => cz(b) - cz(a)); fillPool(smInkM, [...sm, ...dk].filter((a) => cz(a) > 0.45).map((a) => [a[0] + CD.x * 0.1, a[1] + CD.y * 0.1, a[2] + CD.z * 0.1, a[3] * 1.04 + 0.011 * cz(a), 0, a[5]]), Q); fillPool(smokeM, sm.filter((a) => cz(a) > 0.45), Q); fillPool(steamM, dk.filter((a) => cz(a) > 0.45), Q);
  const em = []; if (fl > 0.2) for (let i = 0; i < 46 * fl; i++) { const u = (hash(i + 50) + ff * 0.012 * (0.6 + hash(i))) % 1; em.push([-1.4 + 3.2 * hash(i * 5) + 0.15 * Math.sin(ff * 0.1 + i), 0.9 + 1.7 * u, -2.8 + 2.6 * hash(i * 7) * u, 0.03 * (1 - u) + 0.012, 0, 0]); } fillPool(emberM, em.filter((a) => cz(a) > 0.45), Q);
  const sp = []; for (const e of W.sparks) { if (e.k < 0 || e.k >= 1) continue; for (let i = 0; i < e.n; i++) { const a = i / e.n * 6.283 + hash(i) * 0.4, r = e.r * (0.35 + 0.75 * (1 - (1 - e.k) ** 3)) * (0.7 + 0.5 * hash(i + 4)); sp.push([e.p[0] + camR.x * Math.cos(a) * r, e.p[1] + Math.sin(a) * r, e.p[2] + camR.z * Math.cos(a) * r, 0.13 * (1 - e.k) * (0.6 + 0.7 * hash(i + 8)), 0, a + f * 0.2]); } } fillPool(sparkM, sp, Q);
  // the 2D layer: exactly the size of the view, just in front of the lens; in a split screen each side shows its own half of the picture
  hudP.visible = !!W.hud; if (W.hud) { if (hudKey !== f) { hudKey = f; const g = hudC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); W.hud(g, T); hudT.needsUpdate = true; } const D = 0.12, h = 2 * Math.tan(cam.fov * Math.PI / 360) * D; hudP.position.copy(cam.position).addScaledVector(CD, D); hudP.quaternion.copy(Q); hudP.scale.set(h * cam.aspect, h, 1); hudT.repeat.set(W.split ? 0.5 : 1, 1); hudT.offset.set(side ? 0.5 : 0, 0); }
}

const WHITE_Z = new THREE.Color(1, 1, 1);
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; const up = 0; c.mesh.position.set(a.x, a.y + up, a.z);   // the paths of MD and TR lie 3.5 cm above the grass
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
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
    const C = sd ? camAt(f, 1) : C0, L = lightFor(S, f, sd), vx = S.split ? sd * W / 2 : 0, vw = S.split ? W / 2 : W; L0 ||= L; lampK = L.lamp || 0; applyLight(L, f); const acts = actorsAt(f, T, sd);
    camera.aspect = vw / H; camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
    camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); worldState(W_, f, camera, sd);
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
