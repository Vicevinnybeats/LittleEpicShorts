// Render the three.js short frame by frame in the local headless Chromium (no server, no GPU needed).
// usage: node record.mjs <out_dir> [--fps 30] [--times 0.5,2,4] [--words /build/three/voice/words.json]
import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const out = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const fps = +opt('--fps', 30);
const times = opt('--times', null);
const words = opt('--words', '/build/three/voice/words.json');
const mod = opt('--mod', 'main');
const ink = opt('--ink', ''); // ink style: off | A | B | C (default: toon.js INK_DEFAULT)
const grainMul = opt('--grain', ''); // grain multiplier: 1 = normal, 0.5 = cleaner (survives Instagram compression better)
const jpgQ = +opt('--q', 0.98); // frame JPEG quality (was 0.93; higher keeps ink lines crisp)
fs.mkdirSync(out, { recursive: true });

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const port = 8765 + Math.floor(Math.random() * 200);
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text().slice(0, 300)); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://127.0.0.1:${port}/pipeline/three/index.html?record&mod=${mod}&words=${encodeURIComponent(words)}${ink ? '&ink=' + ink : ''}${grainMul ? '&grain=' + grainMul : ''}`);
await page.waitForFunction('window.ready === true', null, { timeout: 120000 });
const dur = await page.evaluate('app.DURATION');
const from = +opt('--from', 0), to = +opt('--to', 1e9);
const all = Array.from({ length: Math.round(dur * fps) }, (_, i) => i / fps);
const idx = all.map((_, i) => i).filter((i) => all[i] >= from && all[i] < to);
const shotsAt = opt('--shots', null); // --shots 0.5: one still in the middle of every shot (contact-sheet QA)
const list = shotsAt !== null ? (await page.evaluate('app.shots')).map(([s, e]) => +(Math.max(0, s) + (e - Math.max(0, s)) * +shotsAt).toFixed(2)) : times ? times.split(',').map(Number) : idx.map((i) => all[i]);
const t0 = Date.now();
for (let i = 0; i < list.length; i++) {
  const data = await page.evaluate(([t, q]) => { app.renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', q); }, [list[i], jpgQ]);
  fs.writeFileSync(path.join(out, times || shotsAt !== null ? `t${String(i).padStart(3, '0')}_${list[i].toFixed(2)}.jpg` : `f${String(idx[i]).padStart(5, '0')}.jpg`), Buffer.from(data.split(',')[1], 'base64'));
  if (i % 30 === 0) console.log(`frame ${i}/${list.length} ${((Date.now() - t0) / 1000 / (i + 1)).toFixed(2)} s/frame`);
}
await browser.close(); srv.kill();
console.log('done', list.length, 'frames in', ((Date.now() - t0) / 1000).toFixed(0), 's');
