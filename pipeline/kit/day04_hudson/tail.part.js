const dummy = new THREE.Object3D();
// items: [x, y, z, scale, rx, rz, scaleY, ry]; face=quaternion turns each instance to the camera
const fillPool = (m, items, face = null) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]);
  if (face) { dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); } else dummy.rotation.set(it[4] || 0, it[7] || 0, it[5] || 0);
  const s = it[3]; dummy.scale.set(s, it[6] ?? s, s); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const UPV = new THREE.Vector3(0, 1, 0), V3 = (a) => new THREE.Vector3(...a), SETS = { ck, cb, tw, rf, pr };
const place = (g, o) => { g.visible = !!o; if (!o) return; g.position.set(...o.p); g.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); g.scale.setScalar(o.s ?? 1); };
function worldState(W, f, cam) {
  const t = f / 30;
  for (const k in SETS) SETS[k].visible = W.set === k;
  place(city, W.city); cityL.visible = !W.noLeft; riverTex.offset.y = (W.flow || 0) * t; riverTex.offset.x = 0.01 * Math.sin(t * 1.3);
  place(ex, W.plane); if (W.plane) { fans.forEach((F, i) => { F.f.rotation.z = (i ? -1 : 1) * (W.fan ?? 0); F.gl.visible = (W.live ?? 0) > 0.02; F.gl.material.opacity = 0.6 * (W.live ?? 0); }); ex.userData.door.visible = !W.door; }
  ferries.forEach((g, i) => place(g, (W.ferries || [])[i]));
  // cockpit warning lamps
  ckLamp.forEach((m, i) => { const a = W.alarm || 0; if (i > 3) m.parent.visible = !W.noSill; if (i % 2) { m.visible = a > 0.3; m.material.opacity = (m.userData.face ? 0.22 : 0.42) * a; if (m.userData.face) m.quaternion.copy(cam.quaternion); } else m.material.color.set(a > 0.3 ? '#ff3a24' : '#6a1c18'); });
  // cabin water
  const fl = W.set === 'cb' && W.flood != null; flood.visible = floatT.visible = fl; if (fl) { flood.position.y = W.flood + 0.012 * Math.sin(t * 2.4); floodTex.offset.set(0.04 * Math.sin(t * 1.1), 0.06 * t); if (W.junk) { floatT.position.set(W.junk[0], W.flood + 0.05 + 0.03 * Math.sin(t * 2.6), W.junk[1]); floatT.rotation.set(0.08 * Math.sin(t * 2.1), t * 0.25, 0.16 * Math.sin(t * 1.7)); } else floatT.visible = false; }
  bulk.visible = !!W.bulk;
  ripM.forEach((m, i) => { m.visible = !!W.ripple; if (W.ripple) { const k = (t * 0.9 + i / 3) % 1; m.position.set(W.ripple[0], W.ripple[1] + 0.02 + i * 0.002, W.ripple[2]); m.scale.setScalar(0.3 + 0.75 * k); m.material.opacity = 0.85 * (1 - k); } });
  tw.userData.sweep.rotation.z = -t * 2.4;
  place(clk, W.clock); if (W.clock) { drawClock(W.clock.n, W.clock.on !== false); if (W.clock.face) clk.quaternion.copy(cam.quaternion); if (W.clock.tilt) clk.rotateZ(W.clock.tilt); clk.userData.rods.forEach((r_) => (r_.visible = !!W.clock.rods)); }
  place(field, W.field); place(eng2, W.eng);
  geese.forEach((g, i) => { const o = (W.geese || [])[i]; place(g, o); if (o) g.userData.w.forEach((w, j) => { w.rotation.z = (j ? 1 : -1) * 0.75 * Math.sin(o.fl); }); });
  const B = W.beam; beam.visible = spot.visible = !!B; if (B) { const a = V3(B.a), d = V3(B.b).sub(a), l = d.length(); beam.position.copy(a); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()); beam.scale.set(B.r, l, B.r); spot.position.copy(V3(B.b)); spot.quaternion.copy(cam.quaternion); spot.scale.setScalar(B.r * 1.05); spot.visible = !B.noSpot; }
  // puffs {p, v (per s), n, life, r0, r1, spread, rate offset, g (gravity), t0 (start time: puffs born before it are not drawn), pool}
  const pools = { smoke: [], light: [], foam: [], drop: [], breath: [], feather: [], featherD: [], spark: [], soft: [], softW: [] };
  for (const e of W.puffs || []) for (let i = 0; i < e.n; i++) { const L = e.life, ph = e.once ? t - e.t0 - (e.stag || 0) * hash(i + 3) : ((t / L + i / e.n + 0.37 * hash(i)) % 1 + 1) % 1 * L; if (ph < 0 || ph > L) continue; if (!e.once && e.t0 != null && t - ph < e.t0) continue; if (e.t1 != null && t - ph > e.t1) continue;
    const cyc = e.once ? 0 : Math.floor(t / L + i / e.n + 0.37 * hash(i)), h = (k) => hash(i * 7 + k + cyc * 31 + (e.seed || 0)) - 0.5, u = ph / L, sp = e.spread, r_ = (e.r0 + (e.r1 - e.r0) * Math.sqrt(u)) * (0.7 + 0.7 * hash(i + 20)) * (e.shrink ? 1 - 0.9 * u * u * u : 1);
    const j0 = e.jit || [0, 0, 0], x = e.p[0] + j0[0] * h(1) * 2 + (e.v[0] + sp[0] * h(4) * 2) * ph, y = e.p[1] + j0[1] * h(2) * 2 + (e.v[1] + sp[1] * h(5) * 2) * ph - 0.5 * (e.g || 0) * ph * ph, z = e.p[2] + j0[2] * h(3) * 2 + (e.v[2] + sp[2] * h(6) * 2) * ph; if (e.floor != null && y < e.floor) continue;
    pools[e.pool || 'smoke'].push([x, y, z, r_, t * 2 * h(7) + i, i + (e.spin || 0) * ph * h(8) * 2, undefined, i * 2 + (e.spin || 0) * ph, (e.al ?? 1) * Math.min(1, u / 0.12) * Math.pow(1 - u, 1.1)]); }
  for (const [k, m] of [['soft', softM], ['softW', softW]]) { pools[k].slice(0, softN).forEach((it, i) => (m.userData.aA.array[i] = it[8])); m.userData.aA.needsUpdate = true; fillPool(m, pools[k], cam.quaternion); }
  fillPool(smokeM, pools.smoke); fillPool(smokeL, pools.light); fillPool(foamM, pools.foam); fillPool(dropM, pools.drop); fillPool(breathM, pools.breath); fillPool(featherM, pools.feather); fillPool(featherD, pools.featherD); fillPool(sparkM, pools.spark);
  // speed lines {p, v, n, len, w, th}: streaks along v around p
  { let k = 0; for (const e of W.wind || []) { const v = V3(e.v).normalize(), s1 = new THREE.Vector3().crossVectors(v, UPV).normalize(), s2 = new THREE.Vector3().crossVectors(s1, v); for (let i = 0; i < e.n && k < 60; i++) { const a = hash(i + 3) * 6.283, d = e.w[0] + (e.w[1] - e.w[0]) * hash(i + 60), u = (t * e.sp + hash(i + 90)) % 1; dummy.position.set(...e.p).addScaledVector(s1, Math.cos(a) * d).addScaledVector(s2, Math.sin(a) * d).addScaledVector(v, (u - 0.5) * e.run); dummy.quaternion.setFromUnitVectors(UPV, v); const th = e.th || 0.015; dummy.scale.set(th, e.len * (0.5 + hash(i)), th); dummy.updateMatrix(); windM.setMatrixAt(k++, dummy.matrix); } } windM.count = k; windM.instanceMatrix.needsUpdate = true; }
  const sn = []; for (let i = 0; i < (W.snow || 0); i++) { const H = 5, x = cam.position.x + (hash(i) - 0.5) * 9 + 0.6 * Math.sin(t + i), z = cam.position.z - 1.6 - hash(i + 500) * 8, y = cam.position.y + 2.6 - ((t * 0.7 + hash(i + 900) * H) % H); sn.push([x, y, z, 0.018 + 0.016 * hash(i + 7)]); } fillPool(snowM, sn, cam.quaternion);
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
  const S = shotAt(f), L = lightFor(S, f), C0 = camAt(f), sides = S.split ? [0, 1] : [0];
  applyLight(L, f); if (C0.tintLo) inkU.gain.value.set(C0.tintLo); const W_ = worldAt(f), acts = actorsAt(f, T); stars.visible = moon.visible = false;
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
  inkU.px.value = 2.5 * SCL; inkU.flash.value = (C0.flash || 0); inkU.vig.value = L.vig ?? 0.16; inkU.seed.value = (f * 7) % 101; inkU.split.value = S.split ? 1 : 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
