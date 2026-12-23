"""script-chapters.md -> episodes/lf04-cablecar/kokoro.json (voice settings), chapters.json, cfg for voice.py. usage: mkvoice.py <out cfg.json>"""
import json, sys, os, re
D = os.path.dirname(os.path.realpath(__file__)); EP = D + '/../../../episodes/lf04-cablecar'
L, CH = [], []
for l in open(EP + '/script-chapters.md'):
    l = l.strip()
    if l.startswith('## '): CH.append({'line': len(L) + 1, 'title': l[3:]})
    elif l and l[0] != '#' and not l.startswith('Invented story'): L.append(l)
S = [l.strip() for l in open(EP + '/script.txt') if l.strip()]; assert L == S, 'script differs'
OTTO_CLEAN = next(i for i, l in enumerate(L) if 'tomato?' in l and l.startswith('OTTO'))
# gap after a line (s), by the start of the line; the rest: 0.40
G = {'And in ninety days': .75, "You don't know that yet": .55, 'Then the lights go out': .9, 'It says that for three': 1.5, "A blanket. A flash": .5, 'It stops in the air': .55, 'The ground is forty metres away': .75, 'Or stay, and freeze': .6, 'What would you do?': 1.2, 'You put one leg': .55, 'And then you see the pole': .6, 'This morning, you could': .7, 'The ground is coming up.': .85, 'So you pull your leg': 1.6,
 'No helicopter': .5, "It's ugly. But": .6, 'You burn the wooden': .5, 'The first soup is': .65, 'The toilet is': .75, 'And on the wall': .55, 'Day four. Thirty': .6, 'Day nine': .6, 'Day fifteen': .75, "You're not counting days": 1.6,
 "You're looking at nothing": .75, 'And then... something': .6, 'On. Off': .35, 'You grab the': .55, 'And it answers': .7, 'You shout. But': .6, 'It only needs power': .7, 'Hello? Is anybody': 1.25, 'OTTO: Took you long': .8, 'His name is Otto': .55, 'Are they coming for us': .7, 'He is quiet': 1.2, 'OTTO: Kid, I had a radio': 1.8,
 "And you tell him what's": .6, 'OTTO: What is it today': .35, 'Soup.': .4, 'OTTO: And yesterday': .5, 'OTTO: Fancy': 1.0, 'Day twenty-five. The': .55, 'Thirty metres. And your': .55, 'Today, you can go down': .6, 'It touches the snow': .7, "Down. Down. Down": .95, 'The snow is as soft': .7, 'So you pull up an empty': .6, "That night, you don't tell": .55, 'OTTO: You tried it': .55, 'Yes.': .5, 'OTTO: Good. I tried': 1.6,
 'Day forty-one': .7, 'Otto?': 1.2, 'Nothing.': .7, "Otto, it's soup": 1.1, 'You look out of the window. His': .7, 'Or maybe his cabin': .7, 'He never told you what': .6, 'Now you do ask': .7, "He's ninety metres": .5, 'The cable.': .8, 'Would you go?': 1.1, 'You hang the hook': .6, 'And you let go': 1.7,
 'You fly.': .5, 'Ten metres. Twenty': .5, 'Then... it stops': .8, 'The ice falls': .9, "And you're flying again": .45, 'You hit Otto': .8, "You open the hatch. It's": .6, "And in the corner": .8, 'You rub his': .6, 'One minute. Five': .9, 'And then he opens': .8, 'OTTO: Is that... tomato': 1.7,
 'He made it last': .65, "Why didn't you tell": .55, 'OTTO: You would have': .8, 'You both look at the hook': .75, 'He has tools': .7, 'He loses every game': .85, 'Day sixty. Fifteen': .6, 'You look down. And the last': .8, 'Day seventy. Eleven': .65, 'Day eighty. Seven': .8, 'And now Otto stops': .7, 'OTTO: Kid. What happens': 1.7,
 'You always thought': .6, "But the snow doesn't stop": .6, 'It goes over the floor': .7, "If you leave too late": .6, 'Go now, or wait?': 1.1, 'Day ninety. The snow': .8, 'Day ninety-two': .85, 'Day ninety-four': .7, 'OTTO: Air!': .4, "You push the hatch. It": .6, 'Otto takes the chimney': .7, 'One more time': .6, 'And then... a little bit': .8, 'You put your mouth': .75, "Four hours. And": 1.8,
 'You stand up': .6, 'For the first time': .7, 'OTTO: Follow the': .7, 'You walk over the forest': .65, 'At night you dig': .6, 'OTTO: Leave me': .45, 'No.': .45, "OTTO: I'm heavy": .45, "You're the only one": .9, 'On the sixth day': .6, 'This is it. This is': .65, 'Four hundred people lived': .85, 'You sit down. Day one': .8, 'OTTO: Kid. Why is it': .7, 'You smell it': .75, "It's a chimney": .7, 'You look up. There': .75, "They're not gone": .9, 'You hit the pipe': .9, 'And from very deep': .8, 'Then the snow opens': .7, '"Are you from the outside': .7, 'Behind her there are': .6, 'They thought nobody': .8, "Otto looks at the snow. It's": .8, 'But that night': .55, 'And somebody puts': .7, 'You look at Otto. Otto': .9, 'So tell me': 1.4}
SP = {'But this snow is never': 1.0, 'And in ninety days': .98, 'Then the lights go out': .98, "You're not counting days": 1.0, 'OTTO: Kid, I had a radio': None, 'And you let go': .95, "They're not gone": .98, 'You fly.': 1.0, 'Soup.': 1.0}
used = set(); lines = []
for i, l in enumerate(L):
    o = {}; ot = l.startswith('OTTO: '); g = [k for k in G if l.startswith(k)]
    if g: o['gap'] = G[max(g, key=len)]; used.add(max(g, key=len))
    q = [k for k in SP if l.startswith(k) and SP[k]]
    if q: o['speed'] = SP[q[0]]
    if i + 2 in [c['line'] for c in CH]: o['gap'] = max(o.get('gap', 0), 1.7)
    lines.append([('O' if i >= OTTO_CLEAN else 'o') if ot else 'n', l[6:] if ot else l, o])
print('unused gaps:', [k for k in G if k not in used])
FIX = json.load(open(EP + '/say.json')) if os.path.exists(EP + '/say.json') else {}
for l in lines:
    for a, b in FIX.items():
        if a in l[1]: l[2]['say'] = l[2].get('say', l[1]).replace(a, b)
cfg = {'narrator': 'am_michael', 'speed': 1.08, 'gap': .4, 'otto': 'bm_lewis', 'otto_speed': .98, 'lead': .12, 'lines': lines}
json.dump(cfg, open(sys.argv[1], 'w'), indent=1); json.dump(CH, open(EP + '/chapters.json', 'w'), indent=0); json.dump({k: v for k, v in cfg.items() if k != 'lines'} | {'intercom_until_line': OTTO_CLEAN, 'lines': {str(i + 1): l[2] for i, l in enumerate(lines) if l[2]}}, open(EP + '/kokoro.json', 'w'), indent=1); print(CH)
