// Saves every texture preset of src/textures.js as a PNG in assets/textures/ (4 m x 4 m at 256 px/m = 1024 px)
// plus a contact sheet. usage: node pipeline/three/export_textures.mjs
import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = new URL('../../', import.meta.url).pathname;
const out = root + 'assets/textures/';
fs.mkdirSync(out, { recursive: true });
const port = 9500 + Math.floor(Math.random() * 300);
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${port}/pipeline/three/index.html?mod=lab`).catch(() => {});
const res = await page.evaluate(async () => {
  const fonts = new FontFace('Poppins', 'url(/assets/fonts/Poppins-Black.ttf)'); try { document.fonts.add(await fonts.load()); } catch (e) {}
  const { TEX, PRESETS } = await import('/pipeline/three/src/textures.js');
  const o = {};
  for (const [name, [fn, opts]] of Object.entries(PRESETS)) {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
    g.setTransform(256, 0, 0, -256, 0, 1024); TEX[fn](g, 0, 0, 4, 4, opts); o[name] = c.toDataURL('image/png');
  }
  return o;
});
for (const [n, d] of Object.entries(res)) fs.writeFileSync(out + n + '.png', Buffer.from(d.split(',')[1], 'base64'));
console.log('saved', Object.keys(res).length, 'textures to', out);
await browser.close(); srv.kill();
