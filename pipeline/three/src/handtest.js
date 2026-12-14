// QA scene for the Zelva-style body parts: hand poses close up (t 0-5: relax, open, flat, grip, fist, point) and
// full bodies front/side (t 6, 7) for clothing lines, sleeves, trousers and shoes.
// node record.mjs <dir> --mod handtest --times 0.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { makePerson } from './person.js';
export const DURATION = 8;
const POSES = ['relax', 'open', 'flat', 'grip', 'fist', 'point'];
export async function init(canvasEl) {
  const W = 1080, H = 1920;
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor('#d8dde0');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.02, 100);
  const cast = ['tsutomu', 'harrison', 'nick', 'ann', 'laura1', 'ukFarmer'].map((n, i) => {
    const p = makePerson(n); p.root.position.set((i - 2.5) * 0.75, 0, 0); scene.add(p.root); return p;
  });
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 12), new THREE.MeshBasicMaterial({ color: '#c8a060' }));
  scene.add(stick);
  function renderAt(t) {
    const k = Math.floor(t);
    cast.forEach((p) => { p.root.rotation.y = 0.35; p.set({ armR: 0, armL: 0, elbowR: 0, elbowL: 0, crossR: 0, crossL: 0, handR: null, handL: null }); });
    stick.visible = false;
    if (k < 6) {
      const [a, b] = [cast[0], cast[1]];
      for (const p of [a, b]) p.set({ armR: 1.25, elbowR: 0.5, crossR: 0.1, handR: POSES[k], armL: 0.9, elbowL: 0.9, handL: POSES[k] });
      const h = a.point('handR');
      if (k === 3) { stick.visible = true; stick.position.copy(h); }
      camera.position.copy(h).add(new THREE.Vector3(0.12, 0.1, 0.62)); camera.lookAt(h);
    } else {
      cast.forEach((p, i) => p.set({ armR: 0.5, elbowR: 1.0, armL: 0.2, elbowL: 0.4, handR: i % 2 ? 'grip' : 'point' }));
      cast.forEach((p) => { p.root.rotation.y = k === 6 ? 0.35 : Math.PI / 2; });
      camera.position.set(0, 0.95, 11.5); camera.lookAt(0, 0.85, 0);
    }
    renderer.render(scene, camera);
  }
  return { renderAt, DURATION, W, H, shots: [[0, 8]] };
}
