"""zel.js (day07_roy) -> stdout with the hooks number 5 needs: laughing mouth 'joy', sitting legs, lips behind the mouth, tears, hidden arm. usage: patchzel.py zel.js"""
import sys
t = open(sys.argv[1]).read()
def r(a, b):
    global t
    assert a in t, a
    t = t.replace(a, b, 1)
r('    case "laugh": openM', '    case "joy": { const D = [...qc([mx - 27, my - 9], [mx, my - 3], [mx + 27, my - 9], 8), ...qc([mx + 27, my - 9], [mx + 22, my + 23], [mx, my + 23], 8), ...qc([mx, my + 23], [mx - 22, my + 23], [mx - 27, my - 9], 8)]; zfill(g, D, dark, 4); clip(g, D, () => { g.fillStyle = "#f5efe2"; g.fillRect(mx - 30, my - 14, 60, 15); ell(g, mx, my + 24, 15, 11, tongue, 0); }); zfill(g, D, null, 4); break; }\n    case "laugh": openM')
r('  for (const s of [-1, 1]) {\n    const ph = opts.walk', '  if (!opts.sit) for (const s of [-1, 1]) {\n    const ph = opts.walk')
r('  if (o.skirt) {', '  if (o.skirt && !opts.sit) {')
r('  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if ((front.has', '  if (opts.sit) ZSIT(g, o, Dm);\n  [[-1, L, propL], [1, R, propR]].forEach(([s, p, pr]) => { if ((front.has')
r('  const drawArm = (s, p0, prop) => {', "  const drawArm = (s, p0, prop) => { if (p0 === 'none') return;")
r('  zmouth(g, opts.talk', '  zlips(g, opts.talk ? (opts.talk > 0.5 ? "talkB" : "talkA") : F.m, mx, my + (o.moustache ? 3 : 0), opts); if (o.moustache && opts.lip) { for (const s of [-1, 1]) zfill(g, [...qc([mx + s * 2, my - 14], [mx + s * 22, my - 20], [mx + s * 34, my - 4]), ...qc([mx + s * 34, my - 4], [mx + s * 20, my - 6], [mx + s * 2, my - 6])], o.moustache, 2.8); }\n  zmouth(g, opts.talk')
r('  if (F.sweat)', '  if (opts.tears != null) ztears(g, cx, cy, opts.tears);\n  if (F.sweat || opts.sweat)')
r('(p.h ? (p.front ? "hug"', '(p.h ? (p.late ? "ear" : p.front ? "hug"')
i = t.index('    case "wobble":'); j = t.index('\n', i)   # a soft unhappy line: the old zigzag reads as sharp teeth on the pale lips
t = t[:i] + '    case "wobble": zline(g, [...qc([mx - 19, my + 5], [mx - 11, my - 4], [mx - 2, my], 8), ...qc([mx - 2, my], [mx + 8, my + 3], [mx + 19, my + 4], 8)], 4.4); break;' + t[j:]
sys.stdout.write(t)
