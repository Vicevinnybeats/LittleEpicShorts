const dummy = new THREE.Object3D();
// items: [x, y, z, scale, rx, rz, scaleY, ry]; face=quaternion turns each instance to the camera
const fillPool = (m, items, face = null) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]);
  if (face) { dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); } else dummy.rotation.set(it[4] || 0, it[7] || 0, it[5] || 0);
  const s = it[3]; dummy.scale.set(s, it[6] ?? s, s); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const UPV = new THREE.Vector3(0, 1, 0);
const V3 = (a) => new THREE.Vector3(...a);
const SETG = { ca, la, tu, sp, sk, se, ro, cr };
const QT = (yaw, rz) => new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, rz));
let lampK = 0;
const setPort = (cp, kind) => { const u = cp.userData; u.h3.visible = kind === 'three'; u.h1.visible = kind === 'one'; };
function worldState(W, f, cam) {
  const t = f / 30, tl = W.t, G = SETG[W.set], R3 = V3(W.right), CD = cam.getWorldDirection(new THREE.Vector3()), CU3 = new THREE.Vector3().crossVectors(R3, CD).normalize(), F = V3(W.face), loc = (g, p) => p.map((v, i) => v - g.position.getComponent(i));
  // a point given in the picture: r = right, u = up, z = away from the camera, all from the face
  const at = (r, u, z, o = F) => o.clone().addScaledVector(R3, r).addScaledVector(CU3, u).addScaledVector(CD, z);
  for (const g of Object.values(SETG)) g.visible = g === G;
  clouds.forEach((c) => (c.visible = W.set === 'se' || W.id === 'chutes')); starP.visible = !!W.stars; starP.position.copy(cam.position); inkU.black.value = 0; inkU.inkFar.value = 1e5;
  // light on the face from the camera side
  lampP.position.copy(at(0.35, 0.55, -0.9)); lampP.intensity = lampK;
  // cabins
  if (G === ca) setLamps(ca, W.lamps, tl, W.warn); if (G === la) setLamps(la, W.lamps, tl, 0);
  alarmG.visible = !!W.alarmP; if (W.alarmP) { alarmG.position.set(...W.alarmP); alarmB.material.color.set(W.alarm ? '#ff2a1a' : '#7a2a28').multiplyScalar(W.alarm ? 0.75 + 0.5 * Math.sin(tl * 2 * Math.PI * 1.55) ** 2 : 1); }
  over.visible = !!W.over; if (W.over) { over.position.set(...at(0, 0.03, 0.1).toArray().map((v, i) => v - la.position.getComponent(i))); over.rotation.y = Math.atan2(W.right[2] * -1, W.right[0]); const k = 1.05 - W.lamps; togs.forEach((g) => { const o = k > g.h; g.l.rotation.x = o ? 2.4 : 0; g.lp.material.color.set(o ? '#2c303c' : '#7cf07a'); }); }
  bays.visible = !!W.bays; frostW.visible = W.frost > 0; frostW.material.opacity = 0.75 * (W.frost || 0);
  frostL.visible = W.lens > 0.01; if (W.lens > 0.01) { const d = 0.2, h = 2 * d * Math.tan(cam.fov * Math.PI / 360); frostL.position.copy(cam.position).addScaledVector(CD, d); frostL.quaternion.copy(cam.quaternion); const k = 1 + 0.35 * (1 - W.lens); frostL.scale.set(h * cam.aspect * k, h * k, 1); frostL.material.opacity = W.lens; }
  win.visible = !!W.win; if (W.win) { const p = W.win.p; win.position.set(...p); win.scale.setScalar(W.win.r); const o = G.position; win.lookAt(o.x + (p[0] - o.x) * 0.2, p[1] - 0.12, o.z + 0.5); drawWin(W.win, tl); }
  gauge.visible = !!W.gauge; if (W.gauge) { gauge.position.set(...W.gauge.p); gauge.quaternion.copy(cam.quaternion); gauge.scale.setScalar(W.gauge.s); drawGauge(W.gauge.v); }
  // space
  if (G === sp) { const s = W.ship; ship.visible = !!s; lem.visible = !!(W.lem || (s && s.lem)); wound.visible = !!(s && s.dmg);
    if (s) { const q_ = QT(s.yaw, s.rz); ship.position.set(...loc(sp, s.p)); ship.quaternion.copy(q_); setPort(shipCap, s.port); lem.quaternion.copy(q_).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2)); lem.position.copy(ship.position).add(new THREE.Vector3(4.15, 0, 0).applyQuaternion(q_)); }
    if (W.lem) { lem.position.set(...loc(sp, W.lem.p)); lem.quaternion.copy(QT(W.lem.yaw, W.lem.rz)); }
    earthM.visible = earthH.visible = !!W.earth; if (W.earth) { earthM.position.set(...loc(sp, W.earth.p)); earthM.scale.setScalar(W.earth.r); earthM.rotation.set(0.3, 1.2 + t * 0.03, 0); earthH.position.copy(earthM.position).addScaledVector(CD, W.earth.r * 0.2); earthH.quaternion.copy(cam.quaternion); earthH.scale.setScalar(W.earth.r * 256 / 60); }
    moonM.visible = !!W.moon; if (W.moon) { moonM.position.set(...loc(sp, W.moon.p)); moonM.scale.setScalar(W.moon.r); moonM.rotation.set(0.2, (W.moon.ry || 0) + t * 0.02, 0); } }
  bits.forEach((b, i) => { b.visible = !!W.bits; if (!W.bits) return; const e = W.bits, k = e.k, a = hash(i) * 6.283, v = 0.5 + 1.2 * hash(i + 9); b.position.set(...loc(sp, e.p)).add(new THREE.Vector3(e.v[0] * v * 2.2 * k + Math.cos(a) * (0.5 + 1.6 * k) * v, e.v[1] * v * 2 * k + Math.sin(a) * (0.4 + 1.6 * k) * v, e.v[2] * v * k * 1.6 + 0.3)); b.rotation.set(a + t * (1 + 2 * hash(i + 3)), a * 2 + t * 2.2 * (hash(i + 5) - 0.3), t * hash(i + 6)); });
  // re-entry and parachutes
  if (G === sk && W.cap) { capF.position.set(...loc(sk, W.cap.p)); capF.quaternion.copy(QT(W.cap.yaw, W.cap.rz)); setPort(capF, W.cap.port);
    fireM.forEach((m, i) => { m.visible = !!W.fire; m.position.copy(capF.position); m.quaternion.copy(capF.quaternion); m.scale.set(1 + 0.05 * Math.sin(f * 1.7 + i), 1 + 0.12 * Math.sin(f * 2.3 + i * 2), 1 + 0.05 * Math.cos(f * 1.9 + i)); }); shockM.visible = !!W.fire; shockM.position.copy(capF.position); shockM.quaternion.copy(capF.quaternion); shockM.scale.setScalar(1 + 0.02 * Math.sin(f * 2.1));
    const top = new THREE.Vector3(0, 2.85, 0).applyQuaternion(capF.quaternion).add(capF.position); chutes.forEach((c, i) => { c.visible = W.chute > 0.02; const a = [0.44, -0.44, 0][i] + 0.025 * Math.sin(t * 1.6 + i), b = [0.12, 0.12, -0.5][i], q_ = new THREE.Quaternion().setFromEuler(new THREE.Euler(b, 0, a)); c.quaternion.copy(q_); const k = Math.max(0.05, W.chute || 0); c.scale.set(k, 0.4 + 0.6 * k, k); c.position.copy(top).add(new THREE.Vector3(0, CHL * (0.4 + 0.6 * k), 0).applyQuaternion(q_)); }); }
  // sea
  if (G === se) { waterU.t.value = t; capS.position.set(...loc(se, W.cap.p)); capS.quaternion.copy(QT(W.cap.yaw, W.cap.rz)); setPort(capS, null); hel.position.set(5.5 - t % 60 * 0.0 - (W.splash || 0) * 0.03, 11.5 + 0.2 * Math.sin(t * 2), -24); hel.rotation.set(0, 2.7, 0.06); hel.userData.rt.rotation.y = f * 0.9; }
  // the engineers' table
  if (G === ro) { ro.userData.tb.visible = !!W.table; for (const k in things) { const e = W.things && W.things[k]; things[k].visible = !!e; if (e) { things[k].position.set(...loc(ro, e.p)); things[k].rotation.set(e.rx || 0, e.ry || 0, 0); } } }
  // weightless clutter: always drifting and turning; behind the head at the sides, or low in front of the chest
  FL.forEach((g, i) => { g.visible = i < (W.floats || 0); if (!g.visible) return; const lowF = i % 3 === 2, sd = i % 2 ? 1 : -1, h = hash(i + 2), k = W.burst != null ? 0.45 + 0.55 * Math.sqrt(W.burst) : 1, j = W.jit ? 0.012 * Math.sin(tl * 37 + i) : 0, w = 0.55 + 0.5 * hash(i + 40);
    const r = lowF ? sd * (0.12 + 0.085 * Math.floor(i / 6) + 0.03 * h) + 0.05 * Math.sin(tl * w + i) : sd * (0.34 + 0.3 * h) + 0.07 * Math.sin(tl * w + i), u = lowF ? -0.36 - 0.12 * hash(i + 7) + 0.045 * Math.sin(tl * w * 1.3 + i * 2) : -0.25 + 0.75 * hash(i + 13) + 0.07 * Math.sin(tl * w * 1.2 + i * 3), z = lowF ? -0.2 - 0.08 * h : 0.22 + 0.3 * hash(i + 21);
    if (lowF && W.noLow) { g.visible = false; return; }
    const P0 = at((r + j) * k, u * k, z); for (const a of [...(W.faces || []).map((p) => [V3(p), 0.42]), ...(W.gauge ? [[V3(W.gauge.p), 0.3]] : [])]) { const d1 = a[0].clone().sub(cam.position), z1 = d1.dot(CD), d2 = P0.clone().sub(cam.position), z2 = d2.dot(CD), dx = d2.dot(R3) / z2 - d1.dot(R3) / z1, dy = d2.dot(CU3) / z2 - d1.dot(CU3) / z1, l = Math.hypot(dx, dy) || 1e-3, m = a[1] / z1; if (l < m) P0.addScaledVector(CU3, (dy >= 0 ? 1 : -1) * (Math.sqrt(m * m - dx * dx) - Math.abs(dy)) * z2); }
    g.position.copy(P0); g.rotation.set(tl * (0.5 + 0.7 * h) + i + (W.burst || 0) * 3, tl * 0.6 * (hash(i + 5) - 0.3) + i * 2, tl * (0.4 + 0.8 * hash(i + 6)) * sd + (W.burst || 0) * 4); g.scale.setScalar(lowF ? 0.85 : 1.15); });
  // breath clouds: out of the mouth, to one side, growing and fading; never over the eyes
  const br = []; for (const b of W.breath || []) { const per = 1.5, n0 = Math.floor(tl / per + b.ph); for (let n = n0 - 1; n <= n0; n++) for (let i = 0; i < 4; i++) { const age = (tl / per + b.ph - n) * per - i * 0.09; if (age < 0 || age > 1.25) continue; const sd = n % 2 ? 1 : -1, o = V3(b.p), p = at(sd * (0.05 + 0.26 * Math.sqrt(age) + 0.02 * i), -0.13 - 0.03 * i + 0.09 * age * age, -0.14 - 0.02 * i, o), s = (0.05 + 0.13 * Math.sqrt(age)) * (age > 0.8 ? 1 - (age - 0.8) / 0.45 : 1) * (0.7 + 0.5 * hash(i + n * 3)) * b.k; br.push([p.x, p.y, p.z, s, 0, i + n]); } }
  fillPool(breaM, br, cam.quaternion);
  // green-grey bad air: slow banks behind the faces and thin wisps low in front
  const hz = []; if (W.haze > 0.02) for (let i = 0; i < 26; i++) { const fr = i % 4 === 0, a = hash(i) * 6.283 + tl * 0.25 * (i % 2 ? 1 : -1), p = at(Math.cos(a) * (0.3 + 0.35 * hash(i + 3)), (fr ? -0.42 : 0.05) + Math.sin(a * 1.3 + i) * (fr ? 0.1 : 0.42), fr ? -0.22 : 0.2 + 0.3 * hash(i + 8)); hz.push([p.x, p.y, p.z, (fr ? 0.5 : 0.75) * (0.7 + 0.5 * hash(i + 5)), 0, a]); } hazeM.material.opacity = 0.55 * (W.haze || 0); fillPool(hazeM, hz, cam.quaternion);
  // gas out of the wound
  const pf = [], tF = F.clone().sub(cam.position), dF = tF.length(); tF.normalize(); const onFace = (p, m) => { const r = p.clone().sub(cam.position), d = r.dot(tF); return d < dF + 0.2 && r.addScaledVector(tF, -d).length() < m * d / dF; };
  if (W.vent) { const e = W.vent, v = V3(e.v), s1 = new THREE.Vector3().crossVectors(v, UPV).normalize(), s2 = new THREE.Vector3().crossVectors(v, s1).normalize(), len = v.length(); for (let i = 0; i < e.n; i++) { const u = ((t * e.rate * (0.7 + 0.5 * hash(i + 4)) + hash(i)) % 1), a = hash(i + 11) * 6.283, w = (0.15 + u) * e.sp * (0.3 + hash(i + 17)), p = V3(e.p).addScaledVector(v, u).addScaledVector(s1, Math.cos(a) * w).addScaledVector(s2, Math.sin(a) * w), s = e.s * (0.35 + 1.25 * u) * (u > 0.7 ? 1 - (u - 0.7) / 0.3 : 1); if (e.keep && onFace(p, 0.62)) continue; pf.push([p.x, p.y, p.z, s, 0, a + u * 2, undefined, 0]); } void len; }
  if (W.splash != null) for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, r = 2.5 + 0.35 * hash(i) + 0.08 * Math.sin(t * 3 + i); pf.push([W.cap.p[0] + Math.cos(a) * r, 0.05 + 0.08 * Math.sin(t * 2.3 + i), W.cap.p[2] + Math.sin(a) * r, 0.45 + 0.35 * hash(i + 5), 0, i]); }
  fillPool(puffM, pf, cam.quaternion);
  const mt = []; for (let i = 0; i < (W.motes || 0); i++) { const dz = 1.5 + hash(i) * 7, p = cam.position.clone().addScaledVector(CD, dz).addScaledVector(R3, ((hash(i + 90) + t * 0.05) % 1 - 0.5) * dz).addScaledVector(CU3, (hash(i + 40) - 0.5) * dz * 1.2); mt.push([p.x, p.y, p.z, 0.02 + 0.03 * hash(i + 7), 0, 0]); } fillPool(moteM, mt, cam.quaternion);
  const dr = []; if (W.splash != null) for (let i = 0; i < 60; i++) { const u = (t * 0.9 + hash(i)) % 1, a = hash(i + 7) * 6.283, r = 2.5 + 0.7 * u * hash(i + 3); dr.push([W.cap.p[0] + Math.cos(a) * r, 0.1 + (1.7 * u - 1.9 * u * u) * (0.4 + hash(i + 9)), W.cap.p[2] + Math.sin(a) * r, 0.07 * (1 - 0.5 * u), 0, 0]); } fillPool(dropM, dr);
  { let k = 0; if (W.fire) { const up = new THREE.Vector3(0, 1, 0).applyQuaternion(capF.quaternion), sx = new THREE.Vector3(1, 0, 0).applyQuaternion(capF.quaternion), sz = new THREE.Vector3(0, 0, 1).applyQuaternion(capF.quaternion), o = capF.position.clone().add(sk.position); for (let i = 0; i < 46; i++) { const a = hash(i) * 6.283, r = 2.25 + 1.5 * hash(i + 3), u = (t * (1.6 + hash(i + 5)) + hash(i + 9)) % 1, l = 1.2 + 2 * hash(i + 6), th = 0.03 + 0.03 * hash(i + 8); dummy.position.copy(o).addScaledVector(up, -1.5 + 11 * u).addScaledVector(sx, Math.cos(a) * r).addScaledVector(sz, Math.sin(a) * r); if (onFace(dummy.position, 1.3)) continue; dummy.quaternion.setFromUnitVectors(UPV, up); dummy.scale.set(th, l, th); dummy.updateMatrix(); windM.setMatrixAt(k++, dummy.matrix); } } windM.count = k; windM.instanceMatrix.needsUpdate = true; }
}

const WHITE_Z = new THREE.Color(1, 1, 1);
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.filter((a) => !a.ghost).forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.ms || a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    const yaw = a.yawAbs != null ? a.yawAbs : Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0);
    c.mesh.rotation.set(a.pitch || 0, yaw, a.roll || 0, 'YXZ'); if (a.q) c.mesh.quaternion.set(...a.q);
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
  const S = shotAt(f), L = lightFor(S, f); lampK = L.lamp || 0; const C0 = camAt(f), sides = S.split ? [0, 1] : [0];
  applyLight(L, f); const W_ = worldAt(f), acts = actorsAt(f, T); stars.visible = moon.visible = false;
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
  inkU.px.value = 2.5; inkU.flash.value = (C0.flash || 0); inkU.vig.value = L.vig ?? 0.16; inkU.seed.value = (f * 7) % 101; inkU.split.value = S.split ? 1 : 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
