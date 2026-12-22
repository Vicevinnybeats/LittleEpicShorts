"""Build the kit project web dir for lf01_joe. usage: python3 build.py [kit root]"""
import os, sys, shutil, subprocess
D = os.path.dirname(os.path.realpath(__file__)); K = sys.argv[1] if len(sys.argv) > 1 else '/home/user/kit/src/ricksclips-style'
PJ = os.path.join(K, 'projects/lf01joe'); W = os.path.join(PJ, 'web')
subprocess.run([sys.executable, os.path.join(K, 'tools/build_toon.py'), PJ], check=True, stdout=subprocess.DEVNULL)
rd = lambda p: open(p, encoding='utf-8').read()
toon = rd(os.path.join(W, 'toon.js')) + '\n' + rd(os.path.join(D, 'zel.js')) + '\n' + rd(os.path.join(D, 'jcast.js'))
open(os.path.join(W, 'toon.js'), 'w', encoding='utf-8').write(toon)
for f in ('rig.js', 'chx.js', 'geo.js', 'story.js', 'overlay.js', 'sheet.html', 'times.js'):
    if os.path.exists(os.path.join(D, f)): shutil.copy(os.path.join(D, f), W)
if os.path.exists(os.path.join(D, 'world.part.js')):
    t = rd(os.path.join(W, 'main_template.js')).split('\n'); head = '\n'.join(t[:89])
    i0 = next(i for i, l in enumerate(t) if l.startswith('// ---------- cards ----------')); i1 = next(i for i, l in enumerate(t) if l.startswith('function worldState(')); mid = '\n'.join(t[i0:i1])
    def sub(s, a, b): assert a in s, a; return s.replace(a, b)
    head = sub(head, "import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';", "import * as ST from './story.js';\nimport * as GEO from './geo.js';\nimport { drawOverlay } from './overlay.js';\nimport { DU, joints } from './rig.js';")
    head = sub(head, 'const W = 1080, H = 1920;', "const QS = new URLSearchParams(location.search), SCALE = +(QS.get('s') || 1);\nconst W = Math.round(1920 * SCALE / 2) * 2, H = Math.round(1080 * SCALE / 2) * 2;")
    head = sub(head, '0.08, 1500)', '0.1, 2600)')
    mid = sub(mid, 'flash: { value: 0 } };', 'flash: { value: 0 }, seed: { value: 0 }, night: { value: 0 } };')
    mid = sub(mid, 'uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;', 'uniform float px, sat, vig, flash, seed, night; uniform vec3 fogCol, lift, gain; varying vec2 vUv;\n  float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }')
    mid = sub(mid, 'dot(q*vec2(1.,.75), q*vec2(1.,.75))', 'dot(q*vec2(.85,1.), q*vec2(.85,1.))')
    mid = sub(mid, '    c = mix(c, vec3(1.), flash);', "    c = mix(c, vec3(1.), flash);\n    { float lz = clamp(dot(c, vec3(.299,.587,.114)), 0., 1.);\n      c = mix(c, c*vec3(.74,.86,1.2), (1.-lz)*.45);\n      c = mix(c, c*vec3(1.08,.98,.9), smoothstep(.35,.95,lz)*.4*(1.-night));\n      vec2 gp = floor(vUv*res/(1.5*max(1.,res.y/1080.))); float n = hh(gp + seed*17.13) - .5; c += n*.04;\n      float sp = step(.9968, hh(gp*.37 + seed*3.1)); c = mix(c, c*.6, sp*.5); }")
    for f in ('world.part.js', 'tail.part.js'): mid += '\n' + rd(os.path.join(D, f)) if f == 'tail.part.js' else ''
    open(os.path.join(W, 'main.js'), 'w', encoding='utf-8').write(head + '\n' + rd(os.path.join(D, 'world.part.js')) + '\n' + mid)
    h = rd(os.path.join(W, 'index.html')).replace('<style>', "<style>@font-face{font-family:'PopX';src:url(font.ttf)}").replace('<canvas id="c" width="1080" height="1920"></canvas>', '<canvas id="c"></canvas><canvas id="out"></canvas>'); open(os.path.join(W, 'index.html'), 'w').write(h)
print('built', W)
