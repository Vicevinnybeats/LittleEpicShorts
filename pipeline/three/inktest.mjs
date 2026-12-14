// Style test: render the same still times in several ink styles, one page load per episode.
// usage: node pipeline/three/inktest.mjs <out_dir> "<mod>:<t1>,<t2>;<mod>:<t>..." [--styles off,A,B,C]
// words are read from /build/three/<mod>/words.json. Output: <out_dir>/<mod>_<t>_<style>.jpg
import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [out, spec] = process.argv.slice(2);
const opt = (k, d) => { const a = process.argv, i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const styles = opt('--styles', 'off,A,B,C').split(',');
fs.mkdirSync(out, { recursive: true });
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const port = 8765 + Math.floor(Math.random() * 200);
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const part of spec.split(';')) {
  const [mod, ts] = part.split(':');
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('[page]', m.text().slice(0, 300)); });
  const wp = fs.existsSync(path.join(root, `build/three/${mod}/words.json`)) ? `/build/three/${mod}/words.json` : '/build/three/voice/words.json';
  await page.goto(`http://127.0.0.1:${port}/pipeline/three/index.html?record&mod=${mod}&words=${encodeURIComponent(wp)}`);
  await page.waitForFunction('window.ready === true', null, { timeout: 180000 });
  for (const t of ts.split(',').map(Number)) for (const st of styles) {
    const t0 = Date.now();
    const data = await page.evaluate(([t, st]) => { window.setInk(st); app.renderAt(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, [t, st]);
    fs.writeFileSync(path.join(out, `${mod}_${t.toFixed(2)}_${st}.jpg`), Buffer.from(data.split(',')[1], 'base64'));
    console.log(mod, t, st, ((Date.now() - t0) / 1000).toFixed(2), 's');
  }
  await page.close();
}
await browser.close(); srv.kill();
