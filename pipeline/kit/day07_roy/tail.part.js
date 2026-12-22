const dummy = new THREE.Object3D();
// items: [x, y, z, scale, rx, rz, scaleY, ry]; face=quaternion turns each instance to the camera
const fillPool = (m, items, face = null) => { let k = 0; for (const it of items) { if (k >= m.instanceMatrix.count) break; dummy.position.set(it[0], it[1], it[2]);
  if (face) { dummy.quaternion.copy(face); dummy.rotateZ(it[5] || 0); } else dummy.rotation.set(it[4] || 0, it[7] || 0, it[5] || 0);
  const s = it[3]; dummy.scale.set(s, it[6] ?? s, s); dummy.updateMatrix(); m.setMatrixAt(k++, dummy.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; };
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const UPV = new THREE.Vector3(0, 1, 0);
const V3 = (a) => new THREE.Vector3(...a);
const SETG = { MD: md, TW: tw, SE: se, RD: rd, YD: yd, ST: st, TR: tr, LK: lk, PD: pd };
let lampK = 0;
const wrap = (x, L) => ((x % L) + L) % L;
const M_ = { easeOut: (k) => 1 - (1 - k) ** 3, back: (k, s = 1.7) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2 };
const silP = add(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffe95a', fog: false, side: THREE.DoubleSide }), 0, 0, 0, scene, { cast: false }); silP.visible = false;
const fishG = add(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05, fog: false, side: THREE.DoubleSide, map: canvasTex(400, 400, (g) => { g.translate(200, 200); g.scale(1.65, 1.65); T.zfish(g, 1); }) }), 0, 0, 0, world, { cast: false }); fishG.userData.ndSkip = true; fishG.renderOrder = 6;
function worldState(W, f, cam) {
  const t = f / 30, tl = W.t, CD = cam.getWorldDirection(new THREE.Vector3()), FA = V3(W.face), Q = cam.quaternion, camR = new THREE.Vector3(1, 0, 0).applyQuaternion(Q), camU = new THREE.Vector3(0, 1, 0).applyQuaternion(Q);
  for (const k in SETG) SETG[k].visible = k === W.set;
  clouds.forEach((c) => (c.visible = !!W.clouds)); waterU.t.value = t;
  inkU.black.value = 0; inkU.inkFar.value = W.set === 'MD' && W.rain ? 170 : 420;
  if (W.season) { const s = W.season; seM.ground.color.set(s.ground); seM.far.color.set(s.far); se.userData.crown.visible = !!s.crown; if (s.crown) seM.crown.color.set(s.crown); se.userData.snow.visible = !!s.snow; }
  // the road
  if (W.set === 'RD') { const D = W.drive || 0; rdS.position.z = -wrap(D, rdS.userData.L); truck.position.set(0, W.bob || 0, 0); truck.rotation.set(0, 0, W.parked ? 0 : 0.012 * Math.sin(f * 0.7)); truck.userData.wh.forEach((w) => { w.rotation.x = W.parked ? 0 : D / 0.42; }); }
  if (W.set === 'TR') trS.position.z = -wrap(W.walkZ || 0, trS.userData.L);
  tw.userData.sw.rotation.z = W.sway || 0;
  if (W.set === 'LK') { boat.position.y = W.boatY; boat.rotation.x = W.boatR; }
  mirror.visible = !!W.mirror; if (W.mirror) { mirror.position.copy(V3(W.mirror.p)); mirror.quaternion.copy(Q); mirror.scale.setScalar(W.mirror.s); drawMirror(W.mirror.k, t); }
  lampL.intensity = 0; if (W.set === 'ST') { lampL.position.set(ST[0] + 0.6, 2.6, ST[2] + 1.6); lampL.intensity = lampK * (W.lampFlick ?? 1); }
  boomL.intensity = 0; if (W.boom) { boomL.position.copy(V3(W.boom.p)).addScaledVector(CD, -0.7); boomL.intensity = W.boom.i; }
  // the cloud: puffs breathe, the whole bundle squashes and leans
  cloudG.visible = !!W.cloud; if (W.cloud) { const c = W.cloud; cloudG.position.set(...c.p); cloudG.rotation.set(0, Math.atan2(cam.position.x - c.p[0], cam.position.z - c.p[2]), 0); cloudG.scale.setScalar(c.s); cloudB.rotation.z = c.lean || 0; const q = c.sq || 0; cloudB.scale.set(1 + q * 0.7, 1 - q, 1 + q * 0.4); cloudB.userData.p.forEach((m) => { const b = m.userData.b; m.scale.setScalar(1 + 0.05 * Math.sin(tl * 3.1 + m.userData.i * 1.7)); m.position.set(b[0], b[1] + 0.02 * Math.sin(tl * 2.3 + m.userData.i * 2.1), b[2]); }); }
  // bolts: a picture stretched from the cloud to its target, turned to the camera around its own axis
  boltM.forEach((m) => (m.visible = false)); for (const b of W.bolts) { const m = boltM[b.seed % 3], A = V3(b.a), dir = V3(b.b).sub(A), L = dir.length(); dir.normalize(); const up = dir.clone().negate(), toC = cam.position.clone().sub(A).normalize(), x = new THREE.Vector3().crossVectors(up, toC).normalize(), z = new THREE.Vector3().crossVectors(x, up); m.visible = true; m.position.copy(A).addScaledVector(CD, -0.12); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, z)); m.scale.set(b.w * Math.min(1.6, Math.max(0.7, L * 0.8)), L, 1); }
  rays.forEach((r) => { r.visible = !!W.rays; if (W.rays) { r.position.copy(V3(W.rays.p)); r.quaternion.copy(Q); r.rotateZ(r.userData.a * 1.9 + 0.12 * Math.sin(t * 0.7)); r.scale.set(W.rays.s * 1.3, W.rays.s * 1.5, 1); r.material.opacity = W.rays.o; } }); sunD.visible = false;
  // rain: around him, never a thick sheet; and outside the window
  const rn = [], dFc = FA.clone().sub(cam.position).dot(CD); if (W.rain) for (let i = 0; i < W.rain; i++) { const dz = 0.7 + hash(i) * 5, sp = 5.5 + 2 * hash(i + 5), y = wrap(hash(i + 40) * 5 - tl * sp, 5) - 2.5, x = (hash(i + 90) - 0.5) * dz * 1.3 + 0.12 * y; if (dz < dFc + 0.15 && Math.abs(x) < 0.42 * dz / dFc) continue; rn.push([cam.position.x + CD.x * dz + camR.x * x, cam.position.y + CD.y * dz + y, cam.position.z + CD.z * dz + camR.z * x, 0.007 + 0.002 * dz, 0, -0.12, 0.26]); }
  if (W.drizzle && W.cloud) { const c = W.cloud; for (let i = 0; i < 16; i++) { const k = wrap(hash(i) + t * 1.7, 1), x = (hash(i + 9) - 0.5) * 1.3 * c.s; rn.push([c.p[0] + camR.x * x, c.p[1] - (0.32 + 1.0 * k) * c.s, c.p[2] + camR.z * x - 0.05, 0.02 * c.s * (1 - k * 0.6), 0, 0, 0.17 * c.s]); } }
  if (W.rainOut) for (let i = 0; i < 60; i++) { const y = wrap(hash(i + 40) * 2 - t * 6, 2); rn.push([ST[0] + 0.6 + hash(i) * 1.9, 0.9 + y, ST[2] - 2.0 - hash(i + 7) * 1.6, 0.012, 0, -0.1, 0.22]); }
  { let k = 0; for (const it of rn) { if (k >= 420) break; dummy.position.set(it[0], it[1], it[2]); dummy.quaternion.copy(Q); dummy.rotateZ(it[5]); dummy.scale.set(it[3], it[6], 1); dummy.updateMatrix(); rainM.setMatrixAt(k++, dummy.matrix); } rainM.count = k; rainM.instanceMatrix.needsUpdate = true; rainM.material.color.set(W.set === 'MD' || W.set === 'ST' ? '#cfe0ff' : '#5a8ad0'); }
  // smoke: round outlined puffs that leave a point, grow and thin out
  const sm = [], dk = []; for (const e of W.smoke) { const n1 = Math.floor((f - e.t0) / 30 * e.rate); for (let i = Math.max(0, n1 - 14); i <= n1; i++) { const age = (f - e.t0) / 30 - i / e.rate; if (age < 0 || age > 1.25) continue; const k = age / 1.25, sd = (e.side || 0.1) * (hash(i * 3) - 0.35 + (e.bias || 0)), x = sd * k * 2 + 0.05 * Math.sin(k * 7 + i), r = e.r * (0.5 + 1.5 * Math.sqrt(k)) * (k > 0.72 ? (1 - k) / 0.28 : 1) * (0.75 + 0.5 * hash(i + 11)); (e.dark ? dk : sm).push([e.p[0] + camR.x * x, e.p[1] + e.up * k * 1.25, e.p[2] + camR.z * x - (e.back || 0) * k, r * 2, 0, 0]); } }
  const dr = []; for (const e of W.spray) { if (e.k < 0 || e.k > 1) continue; for (let i = 0; i < e.n; i++) { const h = i * 5 + e.seed * 7, a = hash(h) * 6.283, v = 0.55 + 0.6 * hash(h + 1);
      if (e.kind === 'puff') { const r = e.r * M_.easeOut(e.k) * v; sm.push([e.p[0] + camR.x * Math.cos(a) * r, e.p[1] + Math.sin(a) * r * 0.7 + e.up * e.k, e.p[2] + camR.z * Math.cos(a) * r, e.s * (1 - 0.75 * e.k) * (0.8 + 0.4 * hash(h + 2)), 0, 0]); }
      else { const y = e.p[1] + e.up * v * e.k * 1.6 - 4.2 * e.k * e.k; if (y < e.p[1] - 0.15) continue; dr.push([e.p[0] + Math.cos(a) * e.r * v * (0.55 + 0.6 * e.k), y, e.p[2] + Math.sin(a) * 0.5 * e.k, e.s * (1 - 0.5 * e.k), 0, 0]); } } }
  if (W.pour) { const tip = W.pour === 'canTip', o = handOfs(f, 1, tip ? -46 : 98, tip ? 70 : 16), sg = tip ? -1 : 1, N = tip ? 18 : 30; for (let i = 0; i < N; i++) { const k = wrap(t * 2.2 + i / N, 1), T_ = k * (tip ? 0.17 : 0.62), vx = sg * (tip ? 0.25 : 0.75) * (0.8 + 0.5 * hash(i)), x = vx * T_ + (hash(i + 3) - 0.5) * 0.05; dr.push([o[0] + camR.x * x, o[1] - 0.2 * T_ - 4.2 * T_ * T_, o[2] + camR.z * x + 0.05, 0.034 + 0.014 * hash(i + 5), 0, 0]); } }
  fillPool(smokeM, sm, Q); fillPool(steamM, dk, Q); fillPool(dropM, dr, Q);
  const sp = []; for (const e of W.sparks) { if (e.k < 0 || e.k >= 1) continue; for (let i = 0; i < e.n; i++) { const a = i / e.n * 6.283 + hash(i) * 0.4, r = e.r * (0.35 + 0.75 * M_.easeOut(e.k)) * (0.7 + 0.5 * hash(i + 4)); sp.push([e.p[0] + camR.x * Math.cos(a) * r, e.p[1] + Math.sin(a) * r, e.p[2] + camR.z * Math.cos(a) * r, 0.13 * (1 - e.k) * (0.6 + 0.7 * hash(i + 8)), 0, a + f * 0.2]); } } fillPool(sparkM, sp, Q);
  // falling things: leaves, petals, snow, confetti (never between the camera and his face)
  const dF0 = FA.clone().sub(cam.position).dot(CD), air = (n, h, v, sw) => Array.from({ length: n }, (_, i) => { const y = wrap(hash(i + 3) * h - tl * v * (0.7 + 0.6 * hash(i)), h) - 0.2, a = hash(i + 11) * 6.283, r = 0.9 + 2.6 * hash(i + 17); return [FA.x + Math.cos(a) * r + sw * Math.sin(tl * 1.6 + i), FA.y - 1.1 + y, FA.z + Math.sin(a) * r * 1.2 - 0.6, i]; }).filter(([x, y, z]) => new THREE.Vector3(x, y, z).sub(cam.position).dot(CD) > dF0 - 0.2);
  leafFM.forEach((m) => (m.count = 0)); petalM.count = 0; confM.forEach((m) => (m.count = 0));
  if (W.part === 'leaf') { const L = air(54, 3.6, 0.6, 0.18); leafFM.forEach((m, j) => fillPool(m, L.filter((q) => q[3] % 3 === j).map(([x, y, z, i]) => [x, y, z, 0.1, t * 2 + i, t * 1.4 + i * 2, 0.1, i + t]))); }
  if (W.part === 'petal' || W.part === 'snow') { const L = air(64, 3.6, W.part === 'snow' ? 0.8 : 0.5, 0.14); petalM.material.color.set(W.part === 'snow' ? '#ffffff' : '#ff9ec8'); fillPool(petalM, L.map(([x, y, z, i]) => [x, y, z, W.part === 'snow' ? 0.06 : 0.07, 0, i]), Q); }
  if (W.conf != null) confM.forEach((m, j) => fillPool(m, Array.from({ length: 34 }, (_, i) => { const h = i * 4 + j, s = i % 2 ? 1 : -1, tt = W.conf - 0.3 * hash(h + 5); if (tt < 0) return null; const vx = -s * (0.4 + 1.9 * hash(h)), vy = 4.6 + 2.6 * hash(h + 1), x = s * 1.9 + vx * Math.min(tt, 1.6), y = tt < 0.8 ? vy * tt - 2.9 * tt * tt : vy * 0.8 - 1.856 - 0.8 * (tt - 0.8); return [PD[0] + x + 0.12 * Math.sin(t * 4 + h), y + 0.4, PD[2] - 0.5 - 1.3 * hash(h + 3), 0.1, t * 5 + h, t * 3 + h * 2, 0.1, h]; }).filter((v) => v && v[1] > 0.05)));
  // speed lines + birds
  { let k = 0; for (let i = 0; i < (W.wind || 0); i++) { const s = i % 2 ? 1 : -1, z = 3.4 - wrap(hash(i) * 12 + t * 26, 12); dummy.position.set(RD[0] + s * (1.7 + 1.1 * hash(i + 6)), 0.6 + 2.1 * hash(i + 12), RD[2] + z); dummy.rotation.set(0, 0, 0); dummy.scale.set(0.022, 0.022, 1.4 + hash(i + 3)); dummy.updateMatrix(); windM.setMatrixAt(k++, dummy.matrix); } windM.count = k; windM.instanceMatrix.needsUpdate = true; }
  { const bd = []; for (let i = 0; i < (W.birds || 0); i++) { const a = t * 0.25 + i * 1.3, dz = 16 + i * 2, p = cam.position.clone().addScaledVector(CD, dz).addScaledVector(camR, Math.sin(a) * 0.19 * dz).addScaledVector(camU, dz * (0.24 + 0.025 * (i % 3))); bd.push([p.x, p.y, p.z, 0.8, 0, 0, 0.8 * Math.sin(t * 9 + i * 2)]); } fillPool(birdM, bd, Q); }
  // the fish on the line, or the red float
  fishG.visible = bobber.visible = lineM.visible = ring1.visible = false;
  if (W.boatY != null) { const tip = V3(handOfs(f, 1, T.ROD[0], T.ROD[1])); let end; if (W.fish && W.fish.d >= 0) { const d = W.fish.d, k = M_.back(Math.min(1, d / 9), 1.4); end = tip.clone(); end.y -= THREE.MathUtils.lerp(1.0, 0.32, k); end.addScaledVector(camR, 0.06 * Math.sin(d * 0.3) * Math.exp(-d / 30)); fishG.visible = true; fishG.position.copy(end); fishG.quaternion.copy(Q); fishG.rotateZ(0.25 * Math.sin(d * 0.3)); } else { end = new THREE.Vector3(tip.x + 0.15, LK[1] + 0.05 + 0.035 * Math.sin(t * 4), tip.z + 0.5); bobber.visible = ring1.visible = true; bobber.position.copy(end); const k = wrap(t * 0.8, 1); ring1.position.set(end.x, LK[1] + 0.07, end.z); ring1.scale.setScalar(0.1 + 0.45 * k); ring1.material.opacity = 0.7 * (1 - k); }
    lineM.visible = true; const v = end.clone().sub(tip), L = v.length(); lineM.position.copy(tip).addScaledVector(v, 0.5); lineM.quaternion.setFromUnitVectors(UPV, v.normalize()); lineM.scale.set(0.007, L, 0.007); }
  // X-ray frames: the world goes flat yellow, only the skeleton stays
  silP.visible = !!W.sil; if (W.sil) { const dF = dF0 + 0.7, h = 2 * Math.tan(cam.fov * Math.PI / 360) * dF * 1.3; silP.position.copy(cam.position).addScaledVector(CD, dF); silP.quaternion.copy(Q); silP.scale.set(h, h, 1); cloudG.visible = false; boltM.forEach((m) => (m.visible = false)); [smokeM, steamM, sparkM].forEach((m) => (m.count = 0)); }
}

const WHITE_Z = new THREE.Color(1, 1, 1);
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; const up = SETG.MD.visible || SETG.TR.visible ? 0.036 : 0; c.mesh.position.set(a.x, a.y + up, a.z);   // the paths of MD and TR lie 3.5 cm above the grass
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
