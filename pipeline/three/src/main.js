// Scene assembly + deterministic renderAt(t). Used live in a browser (index.html) and by record.mjs.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL, rng } from './draw.js';
import { part, SCENE_U } from './layer.js';
import { makeCharacter } from './character.js';
import { makeStreet, makeSky, cloud, makePlane, makeParachute, makeBird, makeDust } from './sets.js';
import { makePost } from './post.js';
import { drawClock } from './clock.js';
import { SHOTS, CUTS, DURATION, VOICE_OFFSET, CX, walkZ, act, light } from './shots.js';

const W = 1080, H = 1920;

export async function init(canvasEl, words) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(new THREE.Color(PAL.skyLow));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 2000);

  scene.add(makeSky());
  scene.add(makeStreet());

  // street clock outside a watch shop (shot A): hangs from a bracket on the left houses
  const clockPos = new THREE.Vector3(-1.25, 2.6, 2.0);
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.6, 0.035), new THREE.MeshBasicMaterial({ color: '#3a2a22' }));
  bracket.position.set(-1.25, 3.75, 1.99); scene.add(bracket);
  const clock = part(-0.36, -0.36, 0.36, 0.36, 1500, drawClock(50), { side: THREE.DoubleSide, fog: 0 });
  clock.position.copy(clockPos); scene.add(clock);
  let clockSec = -1;

  const char = makeCharacter();
  scene.add(char.root);

  // sky props for shot E: along his eyeline when he looks up
  const skyDir = new THREE.Vector3(0.12, 0.86, -0.5).normalize();
  const skyG = new THREE.Group(); scene.add(skyG);
  const plane = makePlane(); plane.scale.setScalar(26); skyG.add(plane);
  const chutes = [makeParachute(201), makeParachute(202)]; chutes.forEach((c) => { c.scale.setScalar(9); skyG.add(c); });
  const clouds = [];
  const cr = rng(400);
  for (let i = 0; i < 14; i++) {
    const c = cloud(410 + i, 1); const s = 40 + cr() * 60; c.scale.set(s * 1.6, s, 1);
    const a = cr() * Math.PI * 2, el = 0.35 + cr() * 0.9;
    c.position.set(Math.cos(a) * 260 * Math.cos(el), 120 + Math.sin(el) * 160, -60 + Math.sin(a) * 260 * Math.cos(el));
    clouds.push(c); scene.add(c);
  }
  // low clouds visible over the roofs
  for (let i = 0; i < 5; i++) { const c = cloud(430 + i, 1); c.scale.set(70, 40, 1); c.position.set(-80 + i * 40, 45 + (i % 2) * 12, -240); scene.add(c); }

  const birds = [0, 1, 2, 3, 4].map((i) => { const b = makeBird(500 + i); scene.add(b); return b; });
  const dust = makeDust(70, new THREE.Vector3(CX, 1.5, -3), new THREE.Vector3(2.5, 1.6, 3), 600);
  scene.add(dust);

  const post = makePost(renderer, W, H);

  // captions: 1-3 words, butter yellow, heavy rounded font, ~78% down, pop in
  await document.fonts.load('900 100px Poppins');
  const chunks = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length === 3 || /[.,!?]$/.test(w.w)) { chunks.push(cur); cur = []; }
  }
  if (cur.length) chunks.push(cur);
  const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + VOICE_OFFSET, e: (chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.5) + VOICE_OFFSET }));
  let capKey = '';
  function drawCaption(t) {
    const ch = capChunks.find((c) => t >= c.s && t < c.e);
    const pop = ch ? Math.min(1, (t - ch.s) / 0.12) : 1;
    const key = ch ? ch.text + pop.toFixed(2) : '';
    if (key === capKey) return;
    capKey = key;
    const g = post.capCanvas.getContext('2d');
    g.clearRect(0, 0, W, H);
    if (!ch) { post.capTex.needsUpdate = true; return; }
    const size = 92 * (1.15 - 0.15 * pop);
    g.font = `900 ${size}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const txt = ch.text.replace(/[.,]$/, '');
    const y = H * 0.78;
    g.lineJoin = 'round';
    g.fillStyle = 'rgba(15,20,26,0.55)'; g.fillText(txt, W / 2 + 6, y + 9);
    g.lineWidth = 16; g.strokeStyle = PAL.ink; g.strokeText(txt, W / 2, y);
    g.fillStyle = PAL.butter; g.fillText(txt, W / 2, y);
    post.capTex.needsUpdate = true;
  }

  const tmp = new THREE.Vector3();
  function noise(t, f, seed) { return Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4; }

  function renderAt(t) {
    // actors
    const z = walkZ(t);
    char.root.position.set(CX, 0, z);
    char.set(act(t));
    const sec = 50 + t; // second hand sweeps
    if (Math.floor(sec * 4) !== clockSec) { clockSec = Math.floor(sec * 4); clock.userData.redraw(drawClock(sec)); }
    const base = new THREE.Vector3(CX, 1.7, z);
    plane.position.copy(base).add(skyDir.clone().multiplyScalar(230)).add(new THREE.Vector3(-34 + t * 5, 26, 0));
    plane.lookAt(base); plane.rotateZ(0.5);
    chutes.forEach((c, i) => {
      c.position.copy(base).add(skyDir.clone().multiplyScalar(120)).add(new THREE.Vector3(i ? 6 : -4, (i ? -3 : 3) - t * 0.6, i ? 3 : 0));
      c.lookAt(base); c.rotateZ(Math.sin(t * 1.3 + i * 2) * 0.12);
    });
    birds.forEach((b, i) => {
      b.position.set(-14 + ((t * 5 + i * 2.2) % 30), 10 + i * 0.7 + Math.sin(t * 2 + i) * 0.3, -22 - i * 2);
      b.scale.set(1.4, 1.4 * (0.5 + 0.5 * Math.abs(Math.sin(t * 9 + i))), 1);
      b.lookAt(camera.position);
    });
    clouds.forEach((c) => c.lookAt(base));

    // camera
    const shot = SHOTS.find((s) => t >= s.start && t < s.end) || SHOTS[SHOTS.length - 1];
    const w = { char, clock: clockPos, skyDir };
    const c = shot.cam(t, w);
    camera.position.copy(c.pos);
    const sh = 0.0025 + (c.shake || 0);
    const look = c.look.clone();
    camera.lookAt(look);
    camera.rotateX(noise(t, 0.7, 1) * sh); camera.rotateY(noise(t, 0.55, 2) * sh); camera.rotateZ((c.roll || 0) + noise(t, 0.4, 3) * sh * 0.6);
    camera.fov = (2 * Math.atan(18 / c.lens) * 180) / Math.PI; camera.updateProjectionMatrix();
    dust.userData.update(t, camera);

    // focus distance
    const dist = (f) => (typeof f === 'number' ? f : tmp.copy(f).sub(camera.position).length());
    let fd;
    if (c.focusMix !== undefined) fd = 1 / ((1 - c.focusMix) / dist(c.focusA) + c.focusMix / dist(c.focusB));
    else fd = dist(c.focus);
    const u = post.dof.uniforms;
    u.uFocus.value = fd; u.uF.value = c.lens / 1000; u.uA.value = c.lens / 1000 / 2.8; u.uSeed.value = (t * 37.1) % 100;

    // motion blur: zoom blur from the shot + whip blur around every cut
    const L = light(t);
    let dir = new THREE.Vector2();
    for (const ct of CUTS) { const k = Math.exp(-(((t - ct) / 0.055) ** 2)); dir.x += k * 0.06; }
    const f = post.fin.uniforms;
    f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
    f.uFlashWhite.value = L.white; f.uFade.value = L.fade; f.uFlash.value = L.flash; f.uSeed.value = (t * 91.7) % 100;
    SCENE_U.uFlash.value = L.flash;
    drawCaption(t);
    post.render(scene, camera);
  }
  return { renderAt, DURATION, W, H };
}
