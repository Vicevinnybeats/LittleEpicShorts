"""Build the kit project web dir. usage: build.py            -> the film (project lf04cable, 1920x1080)
                                     build.py day05   -> the Short (project day05snow, 1080x1920): same engine, world and cast, own story/times/cfg from ../day05_snow"""
import os, sys, shutil, subprocess
D = os.path.dirname(os.path.realpath(__file__)); K = os.environ.get('K', '/home/user/kit/src/ricksclips-style'); SHORT = 'day05' in sys.argv[1:]; WW, HHH = (1080, 1920) if SHORT else (1920, 1080)
PJ = os.path.join(K, 'projects', 'day05snow' if SHORT else 'lf04cable')
if not os.path.exists(PJ): subprocess.run([sys.executable, 'tools/new_project.py', os.path.basename(PJ)], cwd=K, check=True, stdout=subprocess.DEVNULL)
W = os.path.join(PJ, 'web')
subprocess.run([sys.executable, os.path.join(K, 'tools/build_toon.py'), PJ], check=True, stdout=subprocess.DEVNULL)
shutil.copy('/home/user/ext/capfont/Poppins-ExtraBold.ttf', os.path.join(W, 'font.ttf'))
rd = lambda p: open(p, encoding='utf-8').read()
toon = rd(os.path.join(W, 'toon.js')) + '\n' + rd(os.path.join(D, 'zel.js')) + '\n' + rd(os.path.join(D, 'bcast.js')) + '\n' + rd(os.path.join(D, 'ccast.js'))
open(os.path.join(W, 'toon.js'), 'w', encoding='utf-8').write(toon)
for f in [x for x in sorted(os.listdir(D)) if x.endswith(('.js', '.html')) and not x.endswith('.part.js') and x not in ('zel.js', 'bcast.js', 'ccast.js')]:
    if os.path.exists(os.path.join(D, f)): shutil.copy(os.path.join(D, f), W)
if SHORT:
    for f in ('cfg.js', 'story.js', 'times.js'): shutil.copy(os.path.join(D, '../day05_snow', f), W)
if os.path.exists(os.path.join(D, 'world.part.js')):
    t = rd(os.path.join(W, 'main_template.js')).split('\n'); head = '\n'.join(t[:89])
    i0 = next(i for i, l in enumerate(t) if l.startswith('// ---------- cards ----------')); i1 = next(i for i, l in enumerate(t) if l.startswith('function worldState(')); mid = '\n'.join(t[i0:i1])
    def sub(s, a, b): assert a in s, a; return s.replace(a, b)
    head = sub(head, "import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';", "import * as ST from './story.js';\nimport * as GEO from './geo.js';\nimport { drawOverlay } from './overlay.js';\nimport { DU, joints } from './rig.js';\nawait document.fonts.load('80px PopX');")
    head = sub(head, 'const W = 1080, H = 1920;', "const QS = new URLSearchParams(location.search), SCALE = +(QS.get('s') || 1);\nconst W = Math.round(%d * SCALE / 2) * 2, H = Math.round(%d * SCALE / 2) * 2;" % (WW, HHH))
    head = sub(head, '0.08, 1500)', '0.1, 2900)')
    mid = sub(mid, 'flash: { value: 0 } };', 'flash: { value: 0 }, seed: { value: 0 }, night: { value: 0 } };')
    mid = sub(mid, 'uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;', 'uniform float px, sat, vig, flash, seed, night; uniform vec3 fogCol, lift, gain; varying vec2 vUv;\n  float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }')
    mid = sub(mid, 'dot(q*vec2(1.,.75), q*vec2(1.,.75))', 'dot(q*vec2(.85,1.), q*vec2(.85,1.))')
    mid = sub(mid, '    c = mix(c, vec3(1.), flash);', "    c = mix(c, vec3(1.), flash);\n    { float lz = clamp(dot(c, vec3(.299,.587,.114)), 0., 1.);\n      c = mix(c, c*vec3(.74,.86,1.2), (1.-lz)*.45);\n      c = mix(c, c*vec3(1.08,.98,.9), smoothstep(.35,.95,lz)*.4*(1.-night));\n      vec2 gp = floor(vUv*res/(1.5*max(1.,res.y/1080.))); float n = hh(gp + seed*17.13) - .5; c += n*.055*(.12+lz);\n      float sp = step(.9968, hh(gp*.37 + seed*3.1)); c = mix(c, c*.75, sp*.4); }")
    i0 = mid.index('    float e = 0.; float rr'); i1 = mid.index('    return e * (1. - smoothstep(140.')
    mid = mid[:i0] + '''    float e = 0.; float rr = r * clamp(7./d, .55, 1.25);
    for (int i=0;i<8;i++){ float a = float(i)*.785398 + (i>3 ? .39 : 0.); float k = i>3 ? .5 : 1.; vec2 o = vec2(cos(a), sin(a))*rr*k/res; float inv = 0.;
      for (int j=0;j<2;j++){ vec4 s = texture2D(nd, j==0 ? uv+o : uv-o); bool card = dot(s.rgb,s.rgb) < .01; if (card && s.a > 0.) { inv += 1./d; continue; } if (card) continue; inv += 1./s.a;
        if (abs(s.a-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, s.rgb*2.-1.)) * .9 * (1.-smoothstep(60.,220.,d))); }
      e = max(e, smoothstep(.007, .022, (2./d - inv)*d)); }   // zero on any flat surface, also at grazing angles
''' + mid[i1:]
    # inkFog = 1 (per shot, light option): the ink fades with the fog, so nothing is left as an outline only
    mid = sub(mid, 'night: { value: 0 } };', 'night: { value: 0 }, inkFog: { value: 0 }, fogR: { value: new THREE.Vector2(1, 2) } };')
    mid = sub(mid, 'uniform float px, sat, vig, flash, seed, night;', 'uniform float px, sat, vig, flash, seed, night, inkFog; uniform vec2 fogR;')
    mid = sub(mid, 'float e = edgeAt(vUv, px);', 'float e = edgeAt(vUv, px); if (inkFog > 0.) { float k = 1. - smoothstep(fogR.x, fogR.y, texture2D(nd, vUv).a); e *= mix(1., k*k, inkFog); }')
    for f in ('world.part.js', 'tail.part.js'): mid += '\n' + rd(os.path.join(D, f)) if f == 'tail.part.js' else ''
    open(os.path.join(W, 'main.js'), 'w', encoding='utf-8').write(head + '\n' + rd(os.path.join(D, 'world.part.js')) + '\n' + mid)
    h = rd(os.path.join(W, 'index.html')).replace('<style>', "<style>@font-face{font-family:'PopX';src:url(font.ttf)}").replace('<canvas id="c" width="1080" height="1920"></canvas>', '<canvas id="c"></canvas><canvas id="out"></canvas>'); open(os.path.join(W, 'index.html'), 'w').write(h)
print('built', W)
