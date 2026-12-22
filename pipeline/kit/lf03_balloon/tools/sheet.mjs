// contact sheet of stills: node sheet.mjs <chapter | "from-to" shot numbers> <out.jpg> [cols=5] [positions=0.5]; renders one (or more) frames per shot and labels them
import { execFileSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; const D = path.dirname(fileURLToPath(import.meta.url)); const [,, sel, out, cols = '5', pos = '0.5'] = process.argv;
const ST = await import(path.join(D, '../story.js')); const list = ST.SHOTS.filter((s) => sel.includes('-') ? s.i >= +sel.split('-')[0] && s.i <= +sel.split('-')[1] : sel.includes(',') ? sel.split(',').map(Number).includes(s.i) : s.ch === +sel);
const it = []; for (const s of list) for (const p of pos.split(',')) { const n0 = Math.ceil(s.t0 * 24), n1 = Math.max(n0, Math.floor(s.t1 * 24) - 1); it.push({ f: Math.min(n1, Math.max(n0, Math.round((s.t0 + (s.t1 - s.t0) * +p) * 24))), n: `#${s.i} L${s.line} ${s.phrase || ''} ${s.t0.toFixed(1)} (${(s.t1 - s.t0).toFixed(1)}s)` }); }
const dir = fs.mkdtempSync('/tmp/claude-0/s/254337065712/scratchpad/lf03/st_'); execFileSync('node', [path.join(D, 'render.mjs'), dir, it.map((x) => x.f).join(','), '1', '0.9'], { stdio: 'inherit', env: { ...process.env, S: process.env.S || '0.3334' } }); fs.writeFileSync(path.join(dir, 'l.json'), JSON.stringify(it));
execFileSync('python3', ['-c', `
import json,sys
from PIL import Image,ImageDraw
d,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]); L=json.load(open(d+'/l.json')); im=[Image.open(d+'/f%05d.jpg'%x['f']) for x in L]; w,h=im[0].size; H=h+16; r=-(-len(L)//c); S=Image.new('RGB',(w*c,H*r)); g=ImageDraw.Draw(S)
for i,(m,x) in enumerate(zip(im,L)): S.paste(m,(i%c*w,i//c*H)); g.text((i%c*w+4,i//c*H+h+2),x['n'],fill='white')
S.save(o,quality=88)`, dir, out, cols]); fs.rmSync(dir, { recursive: true });
