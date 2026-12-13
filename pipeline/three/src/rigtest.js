// QA scene: every person preset in 4 poses (walk, sit, hold in front, stand) from the front-3/4 and the side.
// Use before each video: node record.mjs <dir> --mod rigtest --times 0.5,1.5,...,7.5  -> check that no leg, foot or
// hand pokes through skirts, coats or the body. Poses: t 0-2 walk, 2-4 sit, 4-6 hold, 6-8 stand; odd seconds = side view.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { makePerson, PRESETS } from './person.js';
export const DURATION = 8;
export async function init(canvasEl) {
  const W = 1080, H = 1920;
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor('#d8dde0');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 100);
  const names = Object.keys(PRESETS);
  const people = names.map((n, i) => { const p = makePerson(n); p.root.position.set((i % 4 - 1.5) * 1.05, -Math.floor(i / 4) * 2.05, 0); scene.add(p.root); return p; });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.4), new THREE.MeshBasicMaterial({ color: '#8a6a4a' }));
  const seats = people.map((p) => { const s = seat.clone(); s.position.copy(p.root.position).add(new THREE.Vector3(0, 0.225, -0.12)); scene.add(s); return s; });
  function renderAt(t) {
    const pose = Math.floor(t / 2) % 4, side = Math.floor(t) % 2;
    people.forEach((p, i) => {
      p.set({ walk: 0, walkAmt: 0, sit: 0, knee: null, armR: 0, armL: 0, elbowR: 0, elbowL: 0, crossR: 0, crossL: 0 });
      if (pose === 0) p.set({ walk: 0.25 + i * 0.13, walkAmt: 1 });
      if (pose === 1) p.set({ sit: 1 });
      if (pose === 2) p.set({ armR: 0.55, elbowR: 1.2, armL: 0.55, elbowL: 1.2, crossR: 0.55, crossL: 0.55 });
      seats[i].visible = pose === 1;
    });
    people.forEach((p, i) => { p.root.rotation.y = side ? Math.PI / 2 : 0.35; seats[i].position.set(p.root.position.x - (side ? 0.12 : 0.04), p.root.position.y + 0.225, side ? 0 : -0.11); });
    const rows = Math.ceil(names.length / 4);
    const c = new THREE.Vector3(0, -(rows - 1) * 1.02 + 0.8, 0);
    camera.position.set(0, c.y + 0.4, 14.5); camera.lookAt(c);
    renderer.render(scene, camera);
  }
  return { renderAt, DURATION, W, H, shots: [[0, 8]] };
}
