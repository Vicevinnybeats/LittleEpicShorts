"""Make a re-hook remake sound script (sfx_real_epNr.py) from a day's sfx_real_epN.py and its edit list.
usage: python3 pipeline/three/remap_sfx.py <N> <episodes/luck-0N-full/edl.json> "<shot>:<set>/<light>,..." [ranges "a-b,..."]
Every point time V(x) maps through the EDL (o2n); bed ends and any listed (a, b) range ends map with side 'end'; set beds and
cards inside cuts are dropped; each insert shot gets its set's beds and a whoosh at its cut; the music plan is remapped to
key 'Nr'. Read the result before running it: unusual time code (loops over np.arange, extra beds) may need a hand edit."""
import re, sys


def main(n, edl, iset, ranges=''):
    src = open(f'pipeline/three/sfx_real_ep{n}.py').read()
    s = src
    iset = {k: tuple(v.split('/')) for k, v in (p.split(':') for p in iset.split(','))}

    def rep(a, b, count=1):
        nonlocal s
        assert s.count(a) >= count, a
        s = s.replace(a, b)

    s = s.replace('"""Day', f'"""Day {n} RE-HOOK REMAKE sound (ep{n}r): sfx_real_ep{n}.py with every event mapped through {edl}\n'
                  '(cut lines dropped, beds + whooshes for the insert shots). Was: Day', 1)
    m = re.search(r"from music_plan import score.*\n", s)
    assert m, 'music_plan import'
    rep(m.group(0), m.group(0) + ('' if 'import music_plan  #' in s else 'import music_plan  # noqa: E402\n') +
        'sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))\nimport edl as EDLm  # noqa: E402\n'
        f"E = EDLm.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '{edl}'))\n")
    m = re.search(r"DUR, O = ([0-9.]+), 0.3\nV = lambda x: x \+ O\nSETS, CARDS = shots_from\((.*?), DUR, O\)", s)
    assert m, 'header'
    s = s.replace(m.group(0), f"""OLD_DUR, O = {m.group(1)}, 0.3
DUR = E['new_dur']
V = lambda x: EDLm.o2n(E, x + O)
Ve = lambda x: EDLm.o2n(E, x + O, 'end')
CUT = [(e['a'], e['b']) for e in E['edits'] if e['type'] == 'cut']
INS = [e for e in E['edits'] if e['type'] == 'ins']
incut = lambda x: any(a <= x + O < b for a, b in CUT)
ISET = {iset!r}
SETS, CARDS = shots_from({m.group(2)}, OLD_DUR, O)
SETS = [r for r in SETS if not incut(r[0])]
CARDS = [c for c in CARDS if not incut(c)]""")
    m = re.search(r"        m\.bed\(clip, V\((.*?)\), V\(e\), db=db, fade=0\.05, kind=f'bed:\{st\}/\{light\}'\)\n", s)
    assert m, 'bed loop'
    rep(m.group(0),
        f"        m.bed(clip, V({m.group(1)}), Ve(e), db=db, fade=0.05, kind=f'bed:{{st}}/{{light}}')\n"
        "for e in INS:\n    st, light = ISET[e['shot']]; a = EDLm.o2n(E, e['at'], 'end')\n"
        "    for clip, db in beds(" + ("e['at'] - O, " if 'def beds(s, st, light)' in s else '') + "st, light):\n"
        "        m.bed(clip, a, a + e['d'], db=db, fade=0.05, kind=f'bed:{st}/{light}')\n")
    m = re.search(r"cuts_and_cards\(m, .*?\)\n", s)
    assert m, 'cuts_and_cards'
    s = s.replace(m.group(0), m.group(0) + "from realsfx import WHOOSHES  # noqa: E402\n"
                  "for j, e in enumerate(INS):  # cut into each re-hook shot\n"
                  "    m.at(es(WHOOSHES[(j + 2) % len(WHOOSHES)], seed=j + 61), EDLm.o2n(E, e['at'], 'end') - 0.03, db=-15, align='peak', kind='cut')\n")
    for r in filter(None, ranges.split(',')):  # explicit (a, b) pairs whose end must use side 'end'
        a, b = r.split('-')
        rep(f'V({a}), V({b})', f'V({a}), Ve({b})')
    rep(f'score(m, {n})', f"""P = music_plan.PLAN[{n}]
music_plan.PLAN['{n}r'] = {{'pieces': [(q, oid, EDLm.o2n(E, a), DUR if b >= OLD_DUR - 1e-6 else EDLm.o2n(E, b, 'end'), st, kw) for q, oid, a, b, st, kw in P['pieces']],
                         'swell': (EDLm.o2n(E, P['swell'][0]), EDLm.o2n(E, P['swell'][1], 'end'), P['swell'][2])}}
score(m, '{n}r')""")
    out = f'pipeline/three/sfx_real_ep{n}r.py'
    open(out, 'w').write(s)
    print('wrote', out)


if __name__ == '__main__':
    main(*sys.argv[1:])
