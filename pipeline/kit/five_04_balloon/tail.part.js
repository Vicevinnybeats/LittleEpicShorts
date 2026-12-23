const dummy = new THREE.Object3D();
// items: [x, y, z, scale, -, rz, scaleY]; every instance is turned to the camera
const fillPool = (m, items, face) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]); dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); dummy.scale.set(it[3], it[6] ?? it[3], it[3]); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
// near clouds: the same painted cloud on a few planes that story.js moves
const nearC = [0, 1, 2, 3, 4, 5].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: clouds[i].material.map, transparent: true, fog: false, depthWrite: false })); m.userData.nd = cardNd(clouds[i].material.map, { value: new THREE.Vector2() }); m.renderOrder = 1; m.visible = false; scene.add(m); return m; });   // in the depth pass like a card, so nothing behind it is inked through it
function worldState(W, f, cam, L) {
  const t = f / 30, Q = cam.quaternion, G = GEO; inkU.black.value = 0; inkU.inkFar.value = W.ink;
  clouds.forEach((c) => { c.visible = true; });
  seaU.t.value = t; seaU.deep.value.set(L.waterDeep); seaU.shal.value.set(L.waterShal);
  // the rig
  rigG.position.set(...W.T.p); rigG.rotation.set(0, W.T.yaw || 0, W.T.rz || 0); setEnv(t, W.sag);
  flame.rotation.y = Math.atan2(cam.position.x - W.T.p[0], cam.position.z - W.T.p[2]) - (W.T.yaw || 0); { const k = W.fl * (0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 13.7) + 0.08 * Math.sin(t * 41)); flame.scale.set(0.34 * k, 0.42 * k, 1); }
  climb.forEach((c, i) => { const p = W.pull && W.pull.i === i ? W.pull.p : null, sw = 0.05 * Math.sin(t * 2.1 + i), mid = p || [c.x, (G.BAR + W.rl) / 2, 0], end = [mid[0] + sw, p ? p[1] - 0.45 : W.rl, mid[2]]; setLine(c.a, [c.x, G.BAR, 0], mid, 0.024); setLine(c.b, mid, p ? end : [c.x + sw * (p ? 1 : 0.6), W.rl, 0], 0.024); c.k.position.set(p ? end[0] : c.x + sw * 0.6, p ? end[1] : W.rl, end[2]); });
  // the basket: on the rig, hanging on one rope (tilt), or falling (B = height lost, spin)
  const B = W.basket; basketG.visible = true; const piv = [G.KNOT[0], G.KNOT[1], 0];
  if (!B.free) { const p = G.rigPt(W.T, piv); basketG.position.set(...p); basketG.rotation.set(0, W.T.yaw || 0, (W.T.rz || 0) + B.tilt); bIn.position.set(-piv[0], -piv[1], 0); }
  else { basketG.position.set(...B.p); basketG.rotation.set(B.r[0], B.r[1], B.r[2]); bIn.position.set(0, -0.6, 0); }
  // things in the air
  for (const k in items) items[k].visible = false; for (const o of W.items) { const g = items[o.k]; g.visible = true; g.position.set(...o.p); g.rotation.set(...o.r); g.scale.setScalar(o.s || 1.2); }
  speedL.forEach((g, i) => { g.visible = !!W.lines; if (!W.lines) return; const up = W.lines > 0, ph = (t * 2.3 + H1(i * 3)) % 1, s = i % 2 ? 1 : -1; g.position.set(s * (up ? 1.62 + 0.3 * H1(i + 5) : 2.6 + 1.2 * H1(i + 5)), W.T.p[1] + (up ? -0.7 + 3.2 * ph : 5 - 8 * ph), up ? 0.7 : -0.5); g.rotation.y = Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z); g.scale.set(up ? 0.8 : 1.4, (up ? 0.75 : 1.7) * Math.sin(Math.PI * ph) + 0.01, 1); });
  // splashes
  const dr = [], de = []; seaU.spl.value.forEach((v, i) => { const s = W.splash[i]; if (!s) { v.set(0, 0, -1, 0); return; } v.set(s.x, s.z, s.age, s.s); if (s.age < 1.3) for (let j = 0; j < 40; j++) { const a = hash(j + i * 50) * 6.283, sp = (0.5 + 1.5 * hash(j * 3 + i)) * s.s, vy = (2.6 + 4.4 * hash(j * 7 + i)) * Math.sqrt(s.s), y = vy * s.age - 4.9 * s.age * s.age; if (y < -0.1) continue; const r = (0.03 + 0.075 * hash(j * 11 + i)) * s.s * (1 - 0.45 * s.age), x = s.x + Math.cos(a) * sp * s.age, z = s.z + Math.sin(a) * sp * s.age; dr.push([x, y, z, r]); de.push([x, y, z - 0.02, r + 0.014]); } });
  fillPool(dropM, dr, Q); fillPool(dropE, de, Q);
  landG.visible = !!W.land; if (W.land) landG.position.set(W.land[0], 0, W.land[1]);
  nearC.forEach((m, i) => { const c = W.clouds[i]; m.visible = !!c; if (c) { m.position.set(c[0], c[1], c[2]); m.quaternion.copy(Q); m.scale.setScalar(c[3]); m.material.opacity = c[4] ?? 1; } });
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
    if (a.ground != null) { c.blob.visible = true; c.blob.position.set(a.x, a.ground + 0.02 + up, a.z); c.blob.scale.set(0.95 * s * (a.blobW || 1), 0.6 * s, 1);  }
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
