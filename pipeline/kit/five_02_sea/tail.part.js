const dummy = new THREE.Object3D();
// items: [x, y, z, scale, -, rz, scaleY]; every instance is turned to the camera
const fillPool = (m, items, face) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]); dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); dummy.scale.set(it[3], it[6] ?? it[3], it[3]); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
function worldState(W, f, cam, L) {
  const t = f / 30, Q = cam.quaternion; inkU.black.value = 0; inkU.inkFar.value = W.ink;
  clouds.forEach((c) => { c.visible = true; });
  seaU.t.value = t; seaU.lvl.value = W.lvl; seaU.bore.value = W.bore; seaU.rush.value = W.rush ? 1 : 0; seaU.zf.value = front(W.lvl); seaU.deep.value.set(L.waterDeep); seaU.shal.value.set(L.waterShal);
  // boats lie on the sand until the water lifts them
  const bt = (g, x, z, ry, rz, i) => { const y = groundY(x, z), fl = W.lvl > y + 0.25 && z < front(W.lvl) - 1; g.position.set(x, fl ? W.lvl - 0.3 + 0.08 * Math.sin(t * 2 + i) : y - 0.08, z); g.rotation.set(fl ? 0.06 * Math.sin(t * 1.7 + i) : rz, ry, 0, 'YXZ'); };
  bt(boatA, W.boat ? W.boat[0] : BOAT.x, W.boat ? W.boat[1] : BOAT.z, W.boat ? W.boat[2] : BOAT.ry, BOAT.rz, 0); bt(boatB, 8.6, -21, 2.4, -0.25, 1); bt(boatC, -8.5, -30, -0.7, 0.22, 2);
  if (W.rush) { bt(boatB, -3.4, 9.5, 2.5, 0, 1); bt(boatC, 4.2, 5.0, -0.5, 0, 2); boatA.rotation.z = 0.13 + 0.05 * Math.sin(t * 2.2); }
  umbL.forEach((o, i) => { const F_ = W.rush; if (F_) { const [x, z] = GEO.UMB[i]; o.g.position.set(x + 0.15 * Math.sin(t * 1.4 + i), W.lvl - 1.35 + 0.1 * Math.sin(t * 2.3 + i * 2), z + 0.5 * (W.u || 0)); o.g.rotation.set(0.5 * Math.sin(i * 2.4), i, (i % 2 ? 1 : -1) * (0.55 + 0.1 * Math.sin(t * 1.9 + i))); } else { o.g.position.set(o.x, o.y, o.z); o.g.rotation.set(0, 0, o.rz); } });
  memWave.visible = !!W.mem; if (W.mem) { const u = W.u; memWave.position.set(-1.0 - 4.6 * u, -1.2 + 5.6 * (0.92 + 0.12 * u), -22 + 3 * u); memWave.scale.set(24 * (0.92 + 0.12 * u), 12 * (0.92 + 0.12 * u) , 1); memWave.rotation.z = -0.02 * Math.sin(t * 1.6); }
  bedG.visible = W.lvl < 0.3;
  for (const o of fishL) { const k = Math.max(0, Math.sin(t * (7 + 2 * H1(o.i)) + o.i * 1.9)) * (H1(o.i + 4) > 0.3 ? 1 : 0); o.g.position.y = prof(o.z) + 0.07 + 0.17 * k; o.g.rotation.set(0.3 * k, o.i * 1.3 + 0.35 * Math.sin(t * 5 + o.i), 0.45 * k * (o.i % 2 ? 1 : -1)); }
  const pu = []; for (const e of W.puffs) for (let i = 0; i < 5; i++) { const age = ((t * 2.6 + i / 5 + hash(e[3] + i)) % 1); pu.push([e[0] + (hash(i * 3 + e[3]) - 0.5) * 0.7, e[1] + 0.05 + 0.32 * age, e[2] - 0.35 - 0.9 * age, (0.03 + 0.06 * hash(i + e[3] * 7)) * Math.sin(Math.PI * Math.min(1, age + 0.12)) * 1.5]); } fillPool(puffM, pu, Q); puffM.material.color.set(W.dust);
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
