"""Write web/main.js for the five04balloon project: kit template head + world.part.js + template clouds/cards/post + tail.part.js,
with the Zelva-kit grade (cobalt shadows, peach light, film grain, riso speckle) patched into the ink pass.
usage (inside projects/five04balloon): python3 assemble.py"""
t = open('web/main_template.js').read().split('\n')
imp = "import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';"
head = '\n'.join(t[:89])
assert imp in head
head = head.replace(imp, "import { SHOTS, TOTAL, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt, holeAt } from './story.js';\nimport * as GEO from './geo.js';")
head = head.replace("const W = 1080, H = 1920;", "const SCL = +(location.hash.match(/s([\\d.]+)/) || [0, 1])[1], W = Math.round(1080 * SCL), H = Math.round(1920 * SCL);   // #s0.4 = draft size").replace('W / H, 0.08, 1500','W / H, 0.08, 1800')
assert 'SCL' in head
clouds = '\n'.join(t[222:232]); mid = '\n'.join(t[246:336])
rep = [
 ("return e * (1. - smoothstep(140., 520., d)*.8);", "return e * (1. - smoothstep(140., 520., d)*.8) * (1. - smoothstep(inkFar*.45, inkFar*.85, d));"),
 ("flash: { value: 0 } };", "flash: { value: 0 }, seed: { value: 0 }, split: { value: 0 }, black: { value: 0 }, inkFar: { value: 1e5 } };"),
 ("uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;",
  "uniform float px, sat, vig, flash, seed, split, black, inkFar; uniform vec3 fogCol, lift, gain; varying vec2 vUv;\n  float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }"),
 ("    c = mix(c, vec3(1.), flash);",
  "    c = mix(c, vec3(1.), flash);\n    { float lz = clamp(dot(c, vec3(.299,.587,.114)), 0., 1.);\n      c = mix(c, c*vec3(.86,.92,1.12), (1.-lz)*.4);\n      c = mix(c, c*vec3(1.12,.97,.84), smoothstep(.35,.95,lz)*.3);\n      vec2 gp = floor(vUv*res/1.5); float n = hh(gp + seed*17.13) - .5; c += n*.03;\n      float sp = step(.9965, hh(gp*.37 + seed*3.1)); c = mix(c, c*.55, sp*.35);\n      if (split > .5) { float dx = abs(vUv.x-.5)*res.x; if (dx < 13.) c = vec3(.012,.01,.014); if (dx < 8.) c = vec3(1.,.97,.9); }\n      c *= 1. - black; }"),
]
# grazing ground far away: 1/depth is linear on a plane, so only a real jump (not the plane's own slope) is inked
rep.append(("      e = max(e, smoothstep(.006, .02, (ds - d)/d));",
  "      vec4 q4 = texture2D(nd, uv-o); float od = dot(q4.rgb,q4.rgb) < .01 ? d : q4.a;\n      e = max(e, smoothstep(.006, .02, (ds - d)/d) * smoothstep(.004, .012, 2. - d/ds - d/max(od, .01)));"))
# the peephole: hole = centre x, y, radius (in frame widths), bulge. Outside it: black glass with a brass ring
rep += [("uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv;", "uniforms: dofU, vertexShader: `varying vec2 vUv0; void main(){ vUv0=uv;"),
 ("near: { value: 1 } };", "near: { value: 1 }, hole: { value: new THREE.Vector4() } };"),
 ("uniform float focus, cinf, near; varying vec2 vUv;", "uniform float focus, cinf, near; uniform vec4 hole; varying vec2 vUv0;\n  #define vUv sUv\n  vec2 sUv;"),
 ("    float c0 = coc(vUv);", "    sUv = vUv0; float hr = 0.; vec3 rim = vec3(0.);\n    if (hole.z > 0.) { vec2 a = vec2(1., res.y/res.x), q = (vUv0 - hole.xy)*a; hr = length(q)/hole.z; float th = clamp(atan(q.y, q.x)*2. , -7., 7.);\n      if (hr > 1.) { rim = hr < 1.075 ? mix(vec3(.75,.42,.08), vec3(1.,.8,.35), .5+.5*sin(th+1.)) : mix(vec3(.10,.012,.01), vec3(.03,.005,.008), smoothstep(1.2, 4.5, hr)); if (hr < 1.012 || (hr > 1.065 && hr < 1.085)) rim = vec3(.01); gl_FragColor = linearToOutputTexel(vec4(rim, 1.)); return; }\n      sUv = hole.xy + q/a*mix(1. - hole.w, 1., hr*hr); }\n    float c0 = coc(vUv);"),
 ("gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return;", "float sh = hole.z > 0. ? 1. - .75*smoothstep(.62, 1., hr) : 1.; gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb*sh, 1.)); return;"),
]
# cards can ripple (rip = amount, phase): the ghost effect; the ink pass uses the same ripple
rep += [("this.t = new THREE.CanvasTexture(this.c);", "this.rip = { value: new THREE.Vector2() }; this.t = new THREE.CanvasTexture(this.c);"),
 ("fog: true });\n    this.mesh = new", "fog: true }); this.mat.onBeforeCompile = (s) => { s.uniforms.rip = this.rip; s.fragmentShader = 'uniform vec2 rip;\\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec2 ruv = vMapUv + rip.x*vec2(sin(vMapUv.y*46. - rip.y)*.03, sin(vMapUv.x*30. + rip.y)*.008); vec4 sampledDiffuseColor = texture2D( map, ruv ); diffuseColor *= sampledDiffuseColor;'); };\n    this.mesh = new"),
 ("cardNd(this.t)", "cardNd(this.t, this.rip)")]
nd0 = "const cardNd = (map) => new THREE.ShaderMaterial({\n  uniforms: { map: { value: map } },"
assert nd0 in head; head = head.replace(nd0, "const cardNd = (map, rip) => new THREE.ShaderMaterial({\n  uniforms: { map: { value: map }, rip },")
nd1 = "fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard;"
assert nd1 in head; head = head.replace(nd1, "fragmentShader: `uniform sampler2D map; uniform vec2 rip; varying vec2 vUv; varying float vD; void main(){ vec2 ruv = vUv + rip.x*vec2(sin(vUv.y*46. - rip.y)*.03, sin(vUv.x*30. + rip.y)*.008); if(texture2D(map,ruv).a<.5) discard;")
for a, b in rep:
    assert a in mid, a
    mid = mid.replace(a, b)
clouds = clouds.replace('pen.g.scale(1.4, 1.2)', 'pen.g.scale(0.95, 0.9)')   # the whole cloud stays inside its canvas
assert '0.95, 0.9' in clouds
open('web/main.js', 'w').write(head + '\n' + open('world.part.js').read() + '\n' + clouds + '\n' + mid + '\n' + open('tail.part.js').read())
print('wrote web/main.js')
