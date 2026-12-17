"""Make a re-hook remake scene (src/epNr.js) from src/epN.js: EDL time mapping, look v2, moved name card, insert shots.
usage: python3 pipeline/three/remake_scene.py <N> <spec.json>
spec: {"lower": [s, e, "NAME", "SUB"] (voice times, old timeline; put it on a shot where the person is seen),
       "drop_cards": ["'21 YEARS OLD'", ...] (card labels to remove, matched with their quotes),
       "inserts": "<js: insert shot() calls; IA/IB/IC/ID are the EDL insert entries for shots A-D>",
       "replace": [[old, new], ...] (optional exact edits to epN.js, e.g. moving a shot boundary)}
The scene file must follow the usual layout (export const DURATION, makePost, LOWER on one line, CUTS, applyLight,
renderAt(t), drawText(t), return { renderAt, DURATION, ... shots: S.map(...) }). Check stills before rendering."""
import json, re, sys


def main(n, spec):
    sp = json.load(open(spec))
    s = open(f'pipeline/three/src/ep{n}.js').read()

    def rep(a, b):
        nonlocal s
        assert s.count(a) == 1, (a, s.count(a))
        s = s.replace(a, b)

    for a, b in sp.get('replace', []):
        rep(a, b)
    s = (f"// Day {n} RE-HOOK REMAKE (ep{n}r, scorecard): ep{n}.js + edit list (cut the setup line, true re-hooks with their own\n"
         f"// shots) + look v2. Old shot times stay; renderAt maps the new timeline onto them (ep{n}r_edl.js).\n") + s
    m = re.search(r"export const DURATION = ([0-9.]+);", s)
    rep(m.group(0), f"import {{ EDL, n2o, o2n, NEW_DUR }} from './ep{n}r_edl.js';\nconst DURATION = {m.group(1)}; // old timeline\nexport {{ NEW_DUR as DURATION }};")
    m = re.search(r"  const post = makePost\(renderer, W, H\);\n", s)
    rep(m.group(0), m.group(0) + "  // LOOK v2 (owner 17 Dec): brighter, richer colour, soft vignette, stronger rim + soft highlight spots\n"
        "  post.fin.uniforms.uExpo.value = 1.07; post.fin.uniforms.uSat.value = 1.15; post.fin.uniforms.uVig.value = 0.84;\n"
        "  LIGHT_U.uRimAmt.value = 0.34; LIGHT_U.uGloss.value = 0.16;\n")
    for c in sp.get('drop_cards', []):
        m = re.search(r"\[[0-9.]+, [0-9.]+, " + re.escape(c) + r"\],? ?", s)
        assert m, c
        rep(m.group(0), '')
    rep("  ].map(([s, e, text]) => ({ s: s + O, e: e + O, text }));",
        "  ].map(([s, e, text]) => ({ s: o2n(s + O, 'start'), e: o2n(e + O, 'end'), text })).filter((c) => c.e - c.s > 0.3);")
    m = re.search(r"  const LOWER = \[.*\];\n", s)
    lows = sp['lower'] if isinstance(sp['lower'][0], list) else [sp['lower']]  # one or more name cards
    items = ', '.join(f"{{ s: {a} + O, e: {b} + O, text: {json.dumps(name)}, sub: {json.dumps(sub)} }}" for a, b, name, sub in lows)
    rep(m.group(0), f"  const LOWER = [{items}].map((l) => ({{ ...l, s: o2n(l.s, 'start'), e: o2n(l.e, 'end') }}));\n")
    m = re.search(r"  const CUTS = S\.slice\(1\)\.map\(\(s\) => s\.s \+ O\);", s)
    rep(m.group(0), "  // ---- RE-HOOK inserts (virtual times 300+, mapped from the new timeline by n2o) ----\n"
        "  const [IA, IB, IC, ID] = ['A', 'B', 'C', 'D'].map((k) => EDL.find((e) => e.shot === k));\n"
        + sp['inserts'].rstrip() + "\n\n"
        "  const CUTS = S.slice(1).filter((s) => s.s < 200).map((s) => o2n(s.s + O, 'start')).concat(EDL.filter((e) => e.type === 'ins').map((e) => o2n(e.at, 'end')));")
    rep("LIGHT_U.uRimColor.value.setRGB(...Lt.rim);", "LIGHT_U.uRimColor.value.setRGB(...Lt.rim); LIGHT_U.uShadeColor.value.lerp(new THREE.Color(1, 0.98, 0.95), 0.14); LIGHT_U.uKeyColor.value.multiplyScalar(1.04);")
    rep("  function renderAt(t) {\n", "  function renderAt(tNew) {\n    const t = n2o(tNew);\n")
    rep("CUTS.forEach((ct, i) => { const k = Math.exp(-(((t - ct)", "CUTS.forEach((ct, i) => { const k = Math.exp(-(((tNew - ct)")
    rep("    drawText(t);", "    drawText(tNew);")
    rep("return { renderAt, DURATION, W, H, shots: S.map((s) => [s.s + O, s.e + O]),",
        "return { renderAt, DURATION: NEW_DUR, W, H, shots: S.map((s) => { if (s.s >= 200) { const e = EDL.find((x) => x.vs === s.s); const a = o2n(e.at, 'end'); return [a, a + e.d]; } return [o2n(s.s + O, 'start'), o2n(s.e + O, 'end')]; }),")
    if 'const CAM = [' in s:
        print('NOTE: this scene has a CAM table: add one { zm: ... } entry per insert at its end, in shot order')
    open(f'pipeline/three/src/ep{n}r.js', 'w').write(s)
    print(f'wrote pipeline/three/src/ep{n}r.js')


if __name__ == '__main__':
    main(*sys.argv[1:3])
