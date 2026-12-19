// Shared episode frame for the Unbelievable Luck days built by builder C (Days 17, 20, 23, 26, 29). Same look and
// behaviour as ep14.js (the reference build): renderer + toon post, captions in 3-word chunks, word cards at the top,
// a lower third for the name, people whose hands REALLY touch (every reach() of a frame is remembered per person; when
// a hand cannot land, the person is moved by the miss and all of that frame's hands are solved again), the Zelva camera
// layer (zcam.js) and the light presets. An episode calls luckInit(), adds sets, props and people, writes its shots with
// ctx.shot(s, e, set, light, cast, cam, { zm }) and returns ctx.finish({ ... }).
// Shot times are VOICE times; scene time = voice + O.
import * as THREE from 'three';
THREE.ColorManagement.enabled = false;
import { PAL } from './draw.js';
import { SCENE_U } from './layer.js';
import { makePost } from './post.js';
import { makePerson } from './person.js';
import { LIGHT_U } from './toon.js';
import { makeSky2 } from './sets_ep2.js';
import { zelvaMove } from './zcam.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
export const expoOut = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
export const lerp = (a, b, s) => a + (b - a) * s;
export const lv = (a, b, s) => a.clone().lerp(b, s);
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const TENSE = { brow: 0.45, worry: 0.45, mouth: 'flat' };
export const CALM = { brow: -0.05, mouth: 'line' };
export const JOY = { brow: -0.25, mouth: 'open', mouthOpen: 0.5 };
export const SHOCK = { brow: -0.4, eyeOpen: 1.25, mouth: 'o', mouthOpen: 0.6, shock: 0.6 };
const DEF = { walk: 0, walkAmt: 0, yaw: 0, pitch: 0, roll: 0, lookX: 0, lookY: 0, eyeOpen: 1, blink: 0, brow: 0, worry: 0, mouth: 'line', mouthOpen: 0, sit: 0, knee: null, crossR: 0, crossL: 0, armR: 0, armL: 0, elbowR: 0, elbowL: 0, talk: 0, shock: 0, bodyYaw: 0, hunch: 0, noBrows: 0, hatOff: 0, handR: null, handL: null };

export async function luckInit(canvasEl, words, { W = 1080, H = 1920, O = 0.3, DURATION, toOld = (x) => x, toNew = (x) => x } = {}) {
  // toOld/toNew: optional voice time-map (new voice take -> the take the shots were timed on, and back); captions
  // always follow the new words, shots/cards/lower thirds are written in the old take's times.
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 9000);
  await document.fonts.load('900 100px Poppins'); await document.fonts.load('800 100px Poppins');
  const sky = makeSky2(); sky.scale.setScalar(4); scene.add(sky);
  const post = makePost(renderer, W, H);

  const PEOPLE = {};
  const K = {};
  const S = [];
  const WIDE = W > H; // 16:9 long-form: smaller subtitles low in the frame, cards and lower thirds scaled to the wide frame
  const ctx = { renderer, scene, camera, sky, post, PEOPLE, K, S, O, W, H, DURATION, WIDE, GROUND: () => 0 };

  // ---------- people ----------
  ctx.person = (name, preset, extra = {}) => {
    const p = makePerson(preset, extra); p.root.rotation.order = 'YXZ'; scene.add(p.root); PEOPLE[name] = p;
    const solve = p.reach.bind(p); p.touches = [];
    p.reach = (side, target, o = {}) => {
      const T = p.touches.filter((x) => x[0] !== side); T.push([side, target.clone()]); p.touches = T;
      let e = 0;
      for (let it = 0; it < 8; it++) {
        const d = V(0, 0, 0); let n = 0; e = 0;
        for (const [sd, tg] of T) { const m = solve(sd, tg, { quiet: true }); e = Math.max(e, m); if (m > 0.012) { d.add(tg.clone().sub(p.point('hand' + sd))); n++; } }
        if (!n) break;
        if (o.fixed) break; // the body must not move (seated / lying): keep the best solve
        if (o.noY ?? ctx.reachNoY) d.y = 0; // keep the feet on the ground: only slide, never sink into it (geo_check FOOT_SINK)
        p.root.position.addScaledVector(d, 1 / T.length); p.root.updateMatrixWorld(true);
      }
      if (e > 0.012 && !o.quiet) console.warn(`reach ${side} still misses by ${e.toFixed(3)} m t=${globalThis.__renderT}`);
      return e;
    };
    return p;
  };
  const bump = (t, c, w) => Math.max(0, 1 - Math.abs(t - c) / w);
  const blinkAt = (tv, seed) => { const q = (tv + seed * 1.37) % 3.3; return bump(q, 0.1, 0.08); };
  const place = (p, x, y, z, ry = 0) => { p.root.visible = true; p.root.position.set(x, y + ctx.GROUND(x, z), z); p.root.rotation.set(0, ry, 0); p.root.updateMatrixWorld(true); };
  const face = (p) => p.point('face');
  const fwdOf = (p) => { const a = p.root.rotation.y; return V(Math.sin(a), 0, Math.cos(a)); };
  const rightOf = (p) => { const a = p.root.rotation.y; return V(-Math.cos(a), 0, Math.sin(a)); };
  const front = (p, d, side = 0, up = 0) => face(p).add(fwdOf(p).multiplyScalar(d)).add(rightOf(p).multiplyScalar(side)).add(V(0, up, 0));
  const rel = (p, d, s = 0, h = 0) => p.point('chest').add(fwdOf(p).multiplyScalar(d)).add(rightOf(p).multiplyScalar(s)).add(V(0, h, 0));
  const walkTo = (p, A, B, u, speed = 9, s = {}) => { const pos = lv(A, B, u); const d = B.clone().sub(A); place(p, pos.x, pos.y || 0, pos.z, Math.atan2(d.x, d.z)); p.set({ walk: u * speed, walkAmt: 1, ...s }); };
  const stand = (p, x, z, ry, tv, seed, s = {}, y = 0) => { place(p, x, y, z, ry); p.set({ blink: blinkAt(tv, seed), ...CALM, ...s }); };
  const kneel = (p, x, z, ry, tv, seed, s = {}, y = 0) => { place(p, x, y - 0.25, z, ry); p.set({ sit: 0.55, knee: 1.05, hunch: 0.3, blink: blinkAt(tv, seed), ...CALM, ...s }); };
  const seatAt = (p, x, z, ry, seatY, tv, seed, s = {}) => { place(p, x, 0, z, ry); p.set({ sit: 1, blink: blinkAt(tv, seed), armR: 0.3, elbowR: 0.9, armL: 0.3, elbowL: 0.9, ...CALM, ...s }); p.sitOn(seatY); p.root.updateMatrixWorld(true); };
  Object.assign(ctx, { bump, blinkAt, place, face, fwdOf, rightOf, front, rel, walkTo, stand, kneel, seatAt });

  ctx.shot = (s, e, set, light, cast, cam, extra = {}) => S.push({ s, e, set, light, cast, cam, ...extra });

  // ---------- captions, word cards, lower thirds ----------
  ctx.finish = ({ SETS, PROPS = [], LIGHTS, CARDS = [], LOWER = [], before = null, after = null, reset = null }) => {
    const chunks = []; let cur = [];
    for (const w of words) { cur.push(w); if (cur.length === 3 || /[.,!?:]$/.test(w.w) || /\.\.\.$/.test(w.w)) { chunks.push(cur); cur = []; } }
    if (cur.length) chunks.push(cur);
    const capChunks = chunks.map((c, i) => ({ text: c.map((w) => w.w).join(' '), s: c[0].s + O, e: Math.min((chunks[i + 1] ? chunks[i + 1][0].s : c[c.length - 1].e + 0.6) + O, c[c.length - 1].e + O + 0.9) }));
    const cards = CARDS.map(([s, e, text]) => ({ s: toNew(s) + O, e: toNew(e) + O, text }));
    const lower = LOWER.map((l) => ({ ...l, s: toNew(l.s) + O, e: toNew(l.e) + O }));
    let capKey = '';
    function drawText(t) {
      const ch = capChunks.find((c) => t >= c.s && t < c.e);
      const cd = cards.find((c) => t >= c.s && t < c.e);
      const lo = lower.find((c) => t >= c.s && t < c.e);
      const pop2 = ch ? Math.min(1, (t - ch.s) / 0.12) : 1;
      const cpop = cd ? Math.min(1, (t - cd.s) / 0.16) : 1;
      const lpop = lo ? Math.min(1, (t - lo.s) / 0.3) : 1;
      const key = (ch ? ch.text + pop2.toFixed(2) : '') + '|' + (cd ? cd.text + cpop.toFixed(2) : '') + '|' + (lo ? lo.text + lpop.toFixed(2) : '');
      if (key === capKey) return;
      capKey = key;
      const g = post.capCanvas.getContext('2d');
      g.clearRect(0, 0, W, H);
      g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (ch) {
        const size = (WIDE ? 62 : 92) * (1.15 - 0.15 * pop2);
        g.font = `900 ${size}px Poppins`;
        const tx = ch.text.replace(/[.,:]$/, '');
        const k = Math.min(1, (WIDE ? 1500 : 980) / (g.measureText(tx).width + 20));
        g.save(); g.translate(W / 2, H * (WIDE ? 0.875 : 0.78)); g.scale(k, k);
        g.fillStyle = 'rgba(15,20,26,0.55)'; g.fillText(tx, 6, 9);
        g.lineWidth = 16; g.strokeStyle = PAL.ink; g.strokeText(tx, 0, 0);
        g.fillStyle = PAL.butter; g.fillText(tx, 0, 0);
        g.restore();
      }
      if (cd) {
        g.save(); g.translate(W / 2, H * (WIDE ? 0.15 : 0.17)); g.rotate(-0.035); const sc = (1.25 - 0.25 * expoOut(cpop)) * (WIDE ? 0.8 : 1); g.scale(sc, sc);
        g.font = '900 104px Poppins'; const w = g.measureText(cd.text).width;
        const k = Math.min(1, (WIDE ? 1500 : 900) / (w + 68)); g.scale(k, k);
        g.fillStyle = PAL.ink; g.fillRect(-w / 2 - 34, -72, w + 68, 144);
        g.fillStyle = '#d8a028'; g.fillRect(-w / 2 - 34, 56, w + 68, 16);
        g.fillStyle = PAL.cream; g.fillText(cd.text, 0, 4);
        g.restore();
      }
      if (lo) {
        const x = (WIDE ? 110 : 70) - (1 - expoOut(lpop)) * 400, y = H * (WIDE ? 0.66 : 0.635);
        g.textAlign = 'left'; g.font = '900 64px Poppins'; const w0 = g.measureText(lo.text).width; const kk = Math.min(1, 900 / (w0 + 48)); g.font = `900 ${Math.floor(64 * kk)}px Poppins`; const w = g.measureText(lo.text).width;
        g.fillStyle = PAL.ink; g.fillRect(x - 24, y - 52, w + 48, 104);
        g.fillStyle = '#d8a028'; g.fillRect(x - 24, y - 52, 12, 104);
        g.fillStyle = PAL.cream; g.fillText(lo.text, x, y + 2);
        g.font = '900 36px Poppins'; const w2 = g.measureText(lo.sub).width;
        g.fillStyle = PAL.butter; g.fillRect(x - 24, y + 52, w2 + 48, 56); g.fillStyle = PAL.ink; g.fillText(lo.sub, x, y + 82);
        g.textAlign = 'center';
      }
      post.capTex.needsUpdate = true;
    }

    const CUTS = S.slice(1).map((s) => toNew(s.s) + O);
    const tmp = new THREE.Vector3();
    const noise = (t, f, seed) => Math.sin(t * f * 6.283 + seed) * 0.6 + Math.sin(t * f * 2.71 * 6.283 + seed * 1.7) * 0.4;
    function applyLight(name) {
      const Lt = typeof name === 'object' ? name : LIGHTS[name]; // a shot may hand over a blended light object
      LIGHT_U.uKey.value.set(...Lt.key).normalize();
      LIGHT_U.uKeyColor.value.setRGB(...Lt.keyC); LIGHT_U.uShadeColor.value.setRGB(...Lt.shade); LIGHT_U.uRimColor.value.setRGB(...Lt.rim);
      SCENE_U.uFogColor.value.set(Lt.fog); SCENE_U.uFogDensity.value = Lt.dens; SCENE_U.uGlobalTint.value.setRGB(...(Lt.tint || [1, 1, 1]));
      sky.visible = !!Lt.sky;
      if (Lt.sky) { const u = sky.userData.u; u.uLow.value.set(Lt.sky[0]); u.uMid.value.set(Lt.sky[1]); u.uTop.value.set(Lt.sky[2]); u.uSun.value.set(...(Lt.sun || [0.3, 0.25, -1])).normalize(); u.uSunAmt.value = Lt.sun && Lt.sun[1] > 0 ? 1 : 0; }
      renderer.setClearColor(new THREE.Color(Lt.clear || Lt.fog));
      return Lt;
    }
    function renderAt(t) {
      const tv = toOld(t - O);
      globalThis.__renderT = t.toFixed(2);
      const si = Math.max(0, S.findIndex((s) => tv >= s.s && tv < s.e));
      const sh = S[si];
      const u = clamp01((tv - Math.max(sh.s, -O)) / (sh.e - Math.max(sh.s, -O)));
      Object.values(SETS).forEach((g) => { g.visible = false; }); SETS[sh.set].visible = true;
      Object.values(PEOPLE).forEach((p) => { p.root.visible = false; p.root.position.set(0, 0, 0); p.root.rotation.set(0, 0, 0); p.touches = []; p.set({ ...DEF, life: t, lifeAmt: 1, pant: 0 }); });
      PROPS.forEach((p) => { p.visible = false; });
      ctx.GROUND = () => 0;
      if (reset) reset(sh, tv, u);
      const Lt = applyLight(typeof sh.light === 'function' ? sh.light(tv, u) : sh.light);
      if (before) before(sh, tv, u, Lt);
      sh.cast(tv, u);
      let c = sh.cam(tv, u);
      if (globalThis.__dbgCam) { const d = globalThis.__dbgCam; c = { pos: V(...d.pos), look: V(...d.look), lens: d.lens || 24, focus: V(...d.look), fstop: 16 }; }
      camera.position.copy(c.pos);
      camera.up.set(0, 1, 0);
      if (Math.abs(c.look.clone().sub(c.pos).normalize().y) > 0.98) camera.up.set(0, 0, -1);
      camera.lookAt(c.look);
      const shk = 0.0015 + (c.shake || 0);
      camera.rotateX(noise(t, 0.7, 1) * shk); camera.rotateY(noise(t, 0.55, 2) * shk); camera.rotateZ((c.roll || 0) + noise(t, 0.4, 3) * shk * 0.6);
      const zk = sh.zm === 'still' || globalThis.__dbgCam ? 1 : zelvaMove(camera, sh, u, t, si, c.lens, c);
      const lens = c.lens * zk;
      camera.fov = (2 * Math.atan((WIDE ? 12 : 18) / lens) * 180) / Math.PI; camera.updateProjectionMatrix(); // wide: a 24 mm-high film gate
      camera.updateMatrixWorld();
      sky.position.copy(camera.position);
      if (after) after(sh, tv, u, t);
      const fd = typeof c.focus === 'number' ? c.focus : tmp.copy(c.focus).sub(camera.position).length();
      const du = post.dof.uniforms;
      du.uFocus.value = fd; du.uF.value = lens / 1000; du.uA.value = lens / 1000 / (c.fstop || 2.8); du.uSeed.value = (t * 37.1) % 100;
      const dir = new THREE.Vector2();
      CUTS.forEach((ct, i) => { const k = Math.exp(-(((t - ct) / 0.05) ** 2)); dir.x += k * (i % 2 ? 0.05 : -0.05); });
      const f = post.fin.uniforms;
      f.uZoom.value = c.zoomBlur || 0; f.uDir.value.copy(dir);
      f.uFlashWhite.value = c.flashWhite || 0; f.uFade.value = c.fade || 0; f.uFlash.value = 0; f.uSeed.value = (t * 91.7) % 100;
      SCENE_U.uFlash.value = 0;
      if (globalThis.__noDraw) return; // geometry checks only (geo_check.mjs): skip the pixels
      drawText(t);
      post.render(scene, camera);
    }
    return { renderAt, DURATION, W, H, shots: S.map((s) => [toNew(s.s) + O, toNew(s.e) + O]), dbg: { camera, scene, PEOPLE, PROPS, SETS, ground: () => ctx.GROUND, shotAt: (t) => { const tv = toOld(t - O); return Math.max(0, S.findIndex((x) => tv >= x.s && tv < x.e)); } } };
  };
  return ctx;
}

// small shared props
export function putm(parent, obj, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.set(sx, sy, sz); parent.add(obj); return obj; }
