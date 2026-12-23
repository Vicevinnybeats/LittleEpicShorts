// contact sheet of stills: node sheet.mjs <day05|film> <chapter | from-to | a,b,c | all> <out.jpg> [cols=5] [positions=0.5]; env S = scale
import { execFileSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; const D = path.dirname(fileURLToPath(import.meta.url)); const [,, pj, sel, out, cols = '5', pos = '0.5'] = process.argv; const web = `/home/user/kit/src/ricksclips-style/projects/${pj === 'day05' ? 'day05snow' : 'lf04cable'}/web`;
const ST = await import(web + '/story.js'), F = ST.FPS || 24; const list = ST.SHOTS.filter((s) => sel === 'all' ? 1 : sel.includes('-') ? s.i >= +sel.split('-')[0] && s.i <= +sel.split('-')[1] : sel.includes(',') ? sel.split(',').map(Number).includes(s.i) : s.ch === +sel);
const it = []; for (const s of list) for (const p of pos.split(',')) { const n0 = Math.ceil(s.t0 * F), n1 = Math.max(n0, Math.floor(s.t1 * F) - 1); it.push({ f: Math.min(n1, Math.max(n0, Math.round((s.t0 + (s.t1 - s.t0) * +p) * F))), n: `#${s.i} L${s.line} ${s.phrase || ''} ${s.t0.toFixed(1)} (${(s.t1 - s.t0).toFixed(1)}s)` }); }
const dir = fs.mkdtempSync('/tmp/claude-0/s/254337065712/scratchpad/lf04/st_'); execFileSync('node', [path.join(D, 'render.mjs'), dir, it.map((x) => x.f).join(','), '1', '0.9'], { stdio: 'inherit', env: { ...process.env, WEB: web, S: process.env.S || '0.3334' } }); fs.writeFileSync(path.join(dir, 'l.json'), JSON.stringify(it));
execFileSync('python3', ['-c', `
import json,sys
from PIL import Image,ImageDraw
d,o,c=sys.argv[1],sys.argv[2],int(sys.argv[3]); L=json.load(open(d+'/l.json')); im=[Image.open(d+'/f%05d.jpg'%x['f']) for x in L]; w,h=im[0].size; H=h+16; r=-(-len(L)//c); S=Image.new('RGB',(w*c,H*r)); g=ImageDraw.Draw(S)
for i,(m,x) in enumerate(zip(im,L)): S.paste(m,(i%c*w,i//c*H)); g.text((i%c*w+4,i//c*H+h+2),x['n'],fill='white')
S.save(o,quality=88)`, dir, out, cols]); fs.rmSync(dir, { recursive: true });
