// Character lab: renders presets from several angles (t picks the view). For checking the 3D models.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { makePerson } from './person.js';
import { makePost } from './post.js';
import { LIGHT_U } from './toon.js';
import { makeSky } from './sets.js';

export async function init(canvasEl) {
  const W = 1080, H = 1920;
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(); scene.add(makeSky());
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ color: '#c19468' })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const people = [makePerson('tsutomu'), makePerson('tsutomu', { bandage: true, briefcase: false }), makePerson('boss'), makePerson('old')];
  people.forEach((p, i) => { p.root.position.x = (i - 1.5) * 0.9; scene.add(p.root); });
  const cam = new THREE.PerspectiveCamera(40, W / H, 0.02, 2000);
  const post = makePost(renderer, W, H);
  post.dof.uniforms.uMaxCoC.value = 0.001;
  const views = [
    () => { const p = people[0]; p.set({ lookX: 0, brow: 0, mouth: 'line', eyeOpen: 1, pitch: 0 }); const h = p.point('head'); cam.position.copy(h).add(new THREE.Vector3(0, 0, 0.75)); cam.lookAt(h); cam.fov = 34; },
    () => { const p = people[0]; p.set({ lookX: 0.3 }); const h = p.point('head'); cam.position.copy(h).add(new THREE.Vector3(-0.45, 0, 0.6)); cam.lookAt(h); cam.fov = 34; },
    () => { cam.position.set(0, 1.1, 4.6); cam.lookAt(0, 0.9, 0); cam.fov = 40; },
    () => { const p = people[0]; p.set({ lookX: 0.2, brow: 0.3 }); const h = p.point('head'); cam.position.copy(h).add(new THREE.Vector3(0.25, 0.02, 0.6)); cam.lookAt(h); cam.fov = 34; },
    () => { const p = people[0]; p.set({ pitch: 1, lookY: 1, mouth: 'o', mouthOpen: 0.5, eyeOpen: 1.2, brow: 0.8, worry: 0.4 }); const h = p.point('head'); cam.position.copy(h).add(new THREE.Vector3(-0.3, -0.2, 0.55)); cam.lookAt(h); cam.fov = 34; },
    () => { const p = people[0]; p.set({ walk: 0.25, walkAmt: 1, pitch: 0, lookY: 0, mouth: 'line', eyeOpen: 1 }); cam.position.set(p.root.position.x + 1.4, 1.0, 1.6); cam.lookAt(p.root.position.x, 0.9, 0); cam.fov = 40; },
    () => { const p = people[0]; p.set({ walk: 0, walkAmt: 0, eyeOpen: 0.45, mouth: 'open', mouthOpen: 0.7, worry: 1 }); const h = p.point('head'); cam.position.copy(h).add(new THREE.Vector3(0.05, 0.0, 0.42)); cam.lookAt(h); cam.fov = 30; },
    () => { const p = people[2]; const h = p.point('head'); cam.position.copy(h).add(new THREE.Vector3(-0.2, 0.0, 0.7)); cam.lookAt(h); cam.fov = 34; },
    () => { const p = people[3]; const h = p.point('head'); cam.position.copy(h).add(new THREE.Vector3(0.2, 0.0, 0.7)); cam.lookAt(h); cam.fov = 34; },
    () => { const p = people[1]; const h = p.point('head'); cam.position.copy(h).add(new THREE.Vector3(0.0, -0.3, 1.0)); cam.lookAt(h.clone().add(new THREE.Vector3(0,-0.4,0))); cam.fov = 40; },
  ];
  return {
    DURATION: views.length,
    renderAt(t) { views[Math.floor(t)](); cam.updateProjectionMatrix(); LIGHT_U.uFlashDir.value.set(-1, 0, 0); post.render(scene, cam); },
  };
}
