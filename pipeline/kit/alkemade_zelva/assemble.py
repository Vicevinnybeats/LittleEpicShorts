"""Write web/main.js for the alkemade project: kit template head + world.part.js + template clouds/cards/post + tail.part.js,
with the Zelva-kit grade (cobalt shadows, peach light, film grain, riso speckle) patched into the ink pass.
usage (inside projects/alkemade): python3 assemble.py"""
t = open('web/main_template.js').read().split('\n')
imp = "import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';"
head = '\n'.join(t[:89])
assert imp in head
head = head.replace(imp, "import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt, FU, FO, IR, AF, terrainH, WRL } from './story.js';")
clouds = '\n'.join(t[222:232]); mid = '\n'.join(t[246:336])
rep = [
 ("flash: { value: 0 } };", "flash: { value: 0 }, seed: { value: 0 } };"),
 ("uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;",
  "uniform float px, sat, vig, flash, seed; uniform vec3 fogCol, lift, gain; varying vec2 vUv;\n  float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }"),
 ("    c = mix(c, vec3(1.), flash);",
  "    c = mix(c, vec3(1.), flash);\n    { float lz = clamp(dot(c, vec3(.299,.587,.114)), 0., 1.);\n      c = mix(c, c*vec3(.74,.86,1.2), (1.-lz)*.55);\n      c = mix(c, c*vec3(1.12,.97,.84), smoothstep(.35,.95,lz)*.5);\n      vec2 gp = floor(vUv*res/1.5); float n = hh(gp + seed*17.13) - .5; c += n*.05;\n      float sp = step(.9965, hh(gp*.37 + seed*3.1)); c = mix(c, c*.55, sp*.6); }"),
]
for a, b in rep:
    assert a in mid, a
    mid = mid.replace(a, b)
open('web/main.js', 'w').write(head + '\n' + open('world.part.js').read() + '\n' + clouds + '\n' + mid + '\n' + open('tail.part.js').read())
print('wrote web/main.js')
