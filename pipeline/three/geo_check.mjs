// Automatic geometry QA for a luck_base episode (no pixels drawn, so it is fast). Ideas ported from
// WinkLore/cartoon-shorts-kit (MIT, checkers/contacts.ts + camera_check.ts) and nocodehack/animation-engine (Apache-2.0,
// foot-slip and camera-jerk checks), rewritten for our three.js people.
// usage: node geo_check.mjs --mod ep4a --words /build/three/ep4a/words.json [--step 0.1] [--from a --to b] [--out report.txt]
// Flags, per sample time:
//   CAM_IN_BODY    camera inside / grazing a person (head sphere or torso capsule)        -> a frame filled by a body
//   CAM_IN_SET     camera inside a closed set mesh (terrain, mountain, wall): first hit faces away from the camera
//   CAM_CLOSE      camera within 20 cm of a body: the frame is filled by a back, a shoulder, hair
//   VIEW_BLOCKED   more than 30% of the frame covered by a body closer than 45 cm
//   CAM_UNDER      camera below the shot's ground height
//   BODY_OVERLAP   two people inside each other (heads, head-torso, torso-torso)
//   PROP_IN_BODY   a long prop (ski, pole, rope, shovel...) passing through a torso or a head
//   HAND_IN_HEAD   a hand centre inside a head
//   FOOT_SINK      a foot more than 6 cm under the ground
//   FOOT_SLIDE     a planted foot (within 4 cm of the ground) moving faster than 0.35 m/s sideways
//   CAM_JERK       the camera jumps > 0.6 m (or turns > 25 deg) between two samples inside one shot
import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const mod = opt('--mod', 'main'), words = opt('--words', '/build/three/voice/words.json');
const step = +opt('--step', 0.1), from = +opt('--from', 0), to = +opt('--to', 1e9), outF = opt('--out', null);

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const port = 8765 + Math.floor(Math.random() * 200);
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 270, height: 480 } });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://127.0.0.1:${port}/pipeline/three/index.html?record&mod=${mod}&words=${encodeURIComponent(words)}`);
await page.waitForFunction('window.ready === true', null, { timeout: 180000 });

await page.evaluate(async () => {
  const THREE = await import('three');
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const D = app.dbg, cam = D.camera;
  const segDist = (p, a, b) => { const ab = b.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq()))); return p.distanceTo(a.clone().addScaledVector(ab, t)); };
  const segSeg = (a, b, c, d) => { let m = 1e9; for (let i = 0; i <= 12; i++) { const p = a.clone().lerp(b, i / 12); m = Math.min(m, segDist(p, c, d)); } return m; };
  const visible = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
  const ray = new THREE.Raycaster();
  const body = (p) => { const s = p.root.scale.x || 1, hips = p.point('seat'), chest = p.point('chest'); const up = chest.clone().sub(hips); return { lying: Math.abs(up.y) < 0.6 * up.length(), kneeling: (p.state.knee || 0) > 0.8, head: p.point('head'), hr: 0.17 * s, chest, hips: hips.clone().add(V(0, 0.08 * s, 0)), tr: 0.15 * s, hands: [p.point('handR'), p.point('handL')], feet: [p.point('footR'), p.point('footL')] }; };
  // a prop's long axis in world space: the longest side of its box in its own frame (skis, poles, ropes, shovels)
  const propSegs = () => {
    const out = [];
    for (const pr of D.PROPS || []) {
      if (!visible(pr)) continue;
      pr.traverse((m) => {
        if (!m.isMesh || !m.geometry || !visible(m) || (m.material && m.material.side === THREE.BackSide)) return;
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        const bb = m.geometry.boundingBox, sz = bb.getSize(V()), c = bb.getCenter(V());
        const ax = sz.x >= sz.y && sz.x >= sz.z ? 'x' : sz.y >= sz.z ? 'y' : 'z';
        const len = sz[ax], thick = Math.max(...['x', 'y', 'z'].filter((k) => k !== ax).map((k) => sz[k]));
        if (len < 0.5 || thick > len * 0.35) return; // only long thin parts
        m.updateMatrixWorld(true);
        const a = c.clone(), b = c.clone(); a[ax] -= len / 2; b[ax] += len / 2;
        const ws = m.getWorldScale(V()), r = thick / 2 * Math.min(ws.x, ws.y, ws.z);
        out.push({ name: pr.name || m.name || 'prop', a: m.localToWorld(a), b: m.localToWorld(b), r });
      });
    }
    return out;
  };
  const setMeshes = () => { const L = []; Object.values(D.SETS).forEach((g) => { if (!g.visible) return; g.traverse((m) => { if (m.isMesh && visible(m) && m.material && m.material.side === THREE.FrontSide && !m.material.transparent) L.push(m); }); }); return L; };
  let prev = null;
  window.__geo = (t) => {
    globalThis.__noDraw = true; app.renderAt(t);
    const issues = [], c = cam.position.clone(), si = D.shotAt(t);
    const P = Object.entries(D.PEOPLE).filter(([, p]) => p.root.visible).map(([n, p]) => [n, p, body(p)]);
    const vis = Object.values(D.SETS).find((x) => x.visible);
    const g = vis && vis.userData.noGround ? () => NaN : D.ground(); // e.g. under water: no ground to test
    // camera vs bodies
    for (const [n, , b] of P) {
      const dh = c.distanceTo(b.head) - b.hr, dt = segDist(c, b.chest, b.hips) - b.tr;
      if (dh < 0.05 || dt < 0.04) issues.push(['CAM_IN_BODY', `${n} ${Math.min(dh, dt).toFixed(2)}m`]);
      else if (dh < 0.2 || dt < 0.2) issues.push(['CAM_CLOSE', `${n} ${Math.min(dh, dt).toFixed(2)}m`]);
    }
    // a body right in front of the lens covering the frame (a back, a shoulder, hair): rays through a 5x9 grid
    { const PM = []; P.forEach(([, p]) => p.root.traverse((m) => { if (m.isMesh && visible(m) && m.material && m.material.side !== THREE.BackSide) PM.push(m); }));
      let hit = 0, n = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) { n++; ray.setFromCamera(new THREE.Vector2(-0.8 + i * 0.4, -0.8 + j * 0.2), cam); ray.far = 0.45; if (ray.intersectObjects(PM, false).length) hit++; }
      if (hit / n > 0.3) issues.push(['VIEW_BLOCKED', `${Math.round((100 * hit) / n)}% of the frame within 0.45m`]); }
    // camera inside a set mesh: cast 6 rays; a first hit whose face looks away from the camera = inside a closed mesh
    const M = setMeshes(); let inside = 0;
    for (const d of [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)]) {
      ray.set(c, d); ray.far = 400; const h = ray.intersectObjects(M, false)[0];
      if (h && h.face) { const nW = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (nW.dot(d) > 0.05) inside++; }
    }
    if (inside >= 3) issues.push(['CAM_IN_SET', `${inside}/6 rays hit back faces`]);
    const gy = g(c.x, c.z); if (Number.isFinite(gy) && c.y < gy + 0.03) issues.push(['CAM_UNDER', `${(c.y - gy).toFixed(2)}m`]);
    // people vs people
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const [na, , A] = P[i], [nb, , B] = P[j];
      const hh = A.head.distanceTo(B.head) - A.hr - B.hr, ht = Math.min(segDist(A.head, B.chest, B.hips) - A.hr - B.tr, segDist(B.head, A.chest, A.hips) - B.hr - A.tr), tt = segSeg(A.chest, A.hips, B.chest, B.hips) - A.tr - B.tr;
      const m = Math.min(hh, ht, tt); if (m < -0.07) issues.push(['BODY_OVERLAP', `${na}+${nb} ${m.toFixed(2)}m`]);
    }
    // props through torsos / heads
    for (const s of propSegs()) for (const [n, , b] of P) {
      const dt = segSeg(s.a, s.b, b.chest, b.hips) - b.tr - s.r, dh = segDist(b.head, s.a, s.b) - b.hr - s.r;
      if (dt < -0.03 || dh < -0.03) issues.push(['PROP_IN_BODY', `${s.name} in ${n} ${(dt < dh ? 'torso' : 'head')} ${Math.min(dt, dh).toFixed(2)}m`]);
    }
    // hands inside heads
    for (const [na, , A] of P) for (const [nb, , B] of P) for (const h of A.hands) { const d = h.distanceTo(B.head) - B.hr; if (d < -0.05) issues.push(['HAND_IN_HEAD', `${na} hand in ${nb} head ${d.toFixed(2)}m`]); }
    // feet: sinking, sliding while planted
    const feet = {};
    for (const [n, p, b] of P) { if (b.lying || b.kneeling) continue; b.feet.forEach((f, k) => { const gf = g(f.x, f.z); const sole = f.y - 0.09; /* footR/L = top of the shoe, ~9 cm over the sole */ feet[n + k] = [f.clone(), sole - gf]; if (Number.isFinite(gf) && sole - gf < -0.06) issues.push(['FOOT_SINK', `${n} ${(sole - gf).toFixed(2)}m`]); }); }
    if (prev && prev.si === si && t - prev.t < 0.2) {
      const dt = t - prev.t;
      for (const k in feet) { const q = prev.feet[k]; if (!q) continue; const [f, h] = feet[k]; if (h < 0.04 && q[1] < 0.04) { const v = Math.hypot(f.x - q[0].x, f.z - q[0].z) / dt; if (v > 0.35) issues.push(['FOOT_SLIDE', `${k.slice(0, -1)} ${v.toFixed(2)}m/s`]); } }
      const jump = c.distanceTo(prev.c), turn = (prev.q.angleTo(cam.quaternion) * 180) / Math.PI;
      if (jump > 0.6 * (dt / 0.1) || turn > 25 * (dt / 0.1)) issues.push(['CAM_JERK', `${jump.toFixed(2)}m ${turn.toFixed(0)}deg`]);
    }
    prev = { t, si, c, q: cam.quaternion.clone(), feet };
    return { si, issues };
  };
});

const dur = await page.evaluate('app.DURATION');
const lines = [];
const counts = {};
for (let t = Math.max(0, from); t < Math.min(dur, to); t += step) {
  const r = await page.evaluate((x) => window.__geo(x), +t.toFixed(3));
  for (const [k, m] of r.issues) { counts[k] = (counts[k] || 0) + 1; lines.push(`${t.toFixed(2)}\tshot ${r.si}\t${k}\t${m}`); }
}
await browser.close(); srv.kill();
const sum = Object.entries(counts).map(([k, n]) => `${k}: ${n}`).join(', ') || 'no issues';
const txt = `geo_check ${mod} step ${step}s -> ${sum}\n` + lines.join('\n') + '\n';
if (outF) fs.writeFileSync(outF, txt);
console.log(txt.length > 6000 ? txt.slice(0, 6000) + `\n... (${lines.length} lines, full list in ${outF})` : txt);
