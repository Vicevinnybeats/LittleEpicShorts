import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b = await chromium.launch(); const dir = process.cwd();
const jobs = [['banner',2560,1440],['prof_pA',800,800],['prof_pB',800,800],['prof_pC',800,800]];
for (const [n,w,h] of jobs){ const p = await b.newPage({viewport:{width:w,height:h}}); await p.goto('file://'+dir+'/'+n+'.html'); await p.waitForTimeout(400); await p.evaluate(()=>document.fonts.ready); await p.screenshot({path:n+'.png'}); }
await b.close();
