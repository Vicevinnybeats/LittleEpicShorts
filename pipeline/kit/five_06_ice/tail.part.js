const dummy = new THREE.Object3D();
// items: [x, y, z, scale, -, rz, scaleY]; every instance is turned to the camera
const fillPool = (m, items, face) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]); dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); dummy.scale.set(it[3], it[6] ?? it[3], it[3]); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
function worldState(W, f, cam, L) {
  const t = f / 30, Q = cam.quaternion; inkU.black.value = 0; inkU.inkFar.value = W.ink; const slope = GEO.slope;
  clouds.forEach((c) => { c.visible = true; });
  waterM.material.color.set(L.waterDeep); glintM.material.color.set(L.waterShal);
  // the plates: W.rev = how far (m) the white cracks have run, W.gap = open water between plates near the middle, W.brk = the line behind which everything breaks up
  for (const { g, rim, m, open, top, P: p } of plates) { const h1 = H1(p.j * 13 + p.q), h2 = H1(p.j * 7 + p.q * 3 + 50), b = W.brk == null ? 0 : Math.min(1, Math.max(0, (p.c[1] - p.s * 0.9 - W.brk) / 2.6)), gap = W.gap * (0.6 + 0.8 * h1) * Math.min(1, Math.max(0, (W.gr - p.r) / 2)) * (p.j < 3 ? 0 : p.j === 3 ? 0.7 : 1) + 0.3 * b * (0.6 + 0.8 * h2);
    rim.visible = p.r < W.rev; const k = gap < 0.012 ? 1.01 : Math.max(0.55, 1 - gap / p.s); g.scale.set(k, 1, k); const shut = gap < 0.012, wob = shut ? 0 : W.bob || 0, flat = shut && (p.j < 2 || W.gap < 0.1) && !b; m.geometry = flat ? top : open; m.material = flat ? M_SHUT : M_OPEN;
    g.position.set(p.c[0] + 0.25 * b * (h1 - 0.5), -0.1 * b * h2 + b * 0.05 * Math.sin(t * 3 + h1 * 9) + wob * 0.012 * Math.sin(t * 2.2 + h2 * 9), p.c[1] + 0.2 * b * (h2 - 0.3)); g.rotation.set(0.34 * b * (h1 - 0.5) + 0.05 * b * Math.sin(t * 2.6 + h2 * 7), 0.3 * b * (h2 - 0.5), 0.34 * b * (h2 - 0.5) + 0.05 * b * Math.sin(t * 2.1 + h1 * 7)); }
  under.visible = W.rev > 2.5 && (W.brk == null || W.brk > 16.6);
  // tractor
  trac.visible = !!W.trac; if (W.trac) { const z = W.trac.z, y = floorY(0, z); trac.position.set(W.trac.x || 0, y + 0.012 * Math.sin(t * 40), z); trac.rotation.set(slope(z), 0, 0); wheels.forEach(([g, r]) => { g.rotation.x = z / r; }); }
  const tz = W.trac ? W.trac.z : 0, ty = W.trac ? trac.position.y : 0, sm_ = []; if (W.trac && !W.parked) for (let i = 0; i < 14; i++) { const a = (t * 0.9 + i / 14) % 1; sm_.push([0.24 + 0.35 * a * Math.sin(i * 3 + t), ty + 2.2 + 1.5 * a, tz + 1.2 - 0.5 * a, (0.22 + 0.75 * a) * Math.min(1, (1 - a) * 2.5)]); } fillPool(smokeM, sm_, Q);
  fillPool(beamM, W.trac ? [-1, 1].map((s) => [s * 0.45, ty + 1.26, tz + 1.78, 0.62]) : W.lamps || [], Q);
  ropes.forEach((r, i) => { const p = W.ropes[i]; r.m.visible = !!p; if (p) r.set(p, 0.026); });
  // snow in the air, dust of snow, breath
  const fl = []; for (let i = 0; i < 200; i++) { const d = 3.2 + 12 * hash(i + 3), sx = (hash(i + 11) - 0.5) * d * 1.1, fall = ((hash(i + 21) - t * (0.10 + 0.06 * hash(i + 5)) * 4 / d) % 1 + 1) % 1, sy = (fall - 0.5) * d * 1.5; const v = new THREE.Vector3(sx + 0.15 * Math.sin(t * 1.3 + i), sy, -d).applyQuaternion(Q).add(cam.position); if (v.y > 0.02) fl.push([v.x, v.y, v.z, 0.010 + 0.012 * hash(i + 31)]); } fillPool(flakeM, fl, Q);
  const pu = []; for (const e of W.puffs) for (let i = 0; i < 6; i++) { const age = ((t * 2.4 + i / 6 + hash(e[3] + i)) % 1), k = e[4] || 1; pu.push([e[0] + (hash(i * 3 + e[3]) - 0.5) * 0.8 * k, e[1] + 0.05 + 0.34 * age * k, e[2] + (hash(i * 5 + e[3]) - 0.5) * 0.5 * k, (0.035 + 0.06 * hash(i + e[3] * 7)) * Math.sin(Math.PI * Math.min(1, age + 0.12)) * 1.5 * k]); } fillPool(puffM, pu, Q);
  const br = []; for (const [x, y, z, sd] of W.breath) { const a = ((t * 0.42 + hash(sd)) % 1); if (a < 0.5) { const e = a / 0.5, v = new THREE.Vector3(0.20 + 0.24 * e, -0.08 + 0.07 * e, 0.12).applyQuaternion(Q); br.push([x + v.x, y + v.y, z + v.z, (0.14 + 0.34 * e) * Math.sin(Math.PI * Math.min(1, e + 0.15)) * 0.75]); } } fillPool(breathM, br, Q);
}

const WHITE_Z = new THREE.Color(1, 1, 1);
let f_ = 0;
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; const up = 0; c.mesh.position.set(a.x, a.y + up, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.sx ?? 1), s, s); 
    const yaw = a.yawAbs != null ? a.yawAbs : Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0);
    c.mesh.rotation.set(a.pitch || 0, yaw, a.roll || 0, 'YXZ');
    c.mat.color.set(a.tint || '#ffffff').lerp(WHITE_Z, a.tintMix ?? 0.45); c.mat.opacity = a.alpha ?? 1; c.mat.transparent = (a.alpha ?? 1) < 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.ground != null) { c.blob.visible = true; c.blob.position.set(a.x, a.ground + 0.02 + up, a.z); c.blob.scale.set(0.95 * s * (a.blobW || 1), 0.6 * s * (a.blobD || 1), 1); c.blob.rotation.x = -Math.PI / 2 - (a.slope || 0); }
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
