#!/usr/bin/env python3
"""QA of one finished ink video: technical checks + picture contact sheets (shot start/mid/end + every 1.5 s).
usage: python3 pipeline/three/qa_day.py N [--no-sheets]
out: build/three/epNqa/{report.txt, mid_*.jpg (one big frame per shot), se_*.jpg (start/mid/end + 1.5 s, small)}
Times on the sheets are VIDEO time (= voice time + 0.3)."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont

N = int(sys.argv[1]); NN = f'{N:02d}'
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
MP4 = f'build/share/luck-{NN}-day{N}-ink.mp4'
WORDS = {1: 'build/three/full/words.json'}.get(N, f'build/three/ep{N}/words.json')
A = f'build/three/ep{N}/audio_real'
OUT = f'build/three/ep{N}qa'; os.makedirs(OUT, exist_ok=True)
O = 0.3
rep = []
def say(*a):
    s = ' '.join(str(x) for x in a); print(s); rep.append(s)
def run(cmd):
    return subprocess.run(cmd, shell=True, capture_output=True, text=True)

# ---- technical
pr = json.loads(run(f'ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,nb_frames:format=duration -of json {MP4}').stdout)
v = [s for s in pr['streams'] if s['codec_type'] == 'video'][0]
dur = float(pr['format']['duration'])
words = json.load(open(WORDS)); last = words[-1]['e'] + O
say(f'Day {N}: {v["width"]}x{v["height"]} {v["r_frame_rate"]} {dur:.2f} s; last word ends {last:.2f} s (tail {dur - last:.2f} s)')
if (v['width'], v['height']) != (1080, 1920) or v['r_frame_rate'] != '30/1': say('FAULT format')
if dur - last > 3.0: say('NOTE long tail after the last word')
eb = run(f'ffmpeg -hide_banner -i {MP4} -af ebur128=peak=true -f null - 2>&1').stdout + run(f'ffmpeg -hide_banner -i {MP4} -af ebur128=peak=true -f null -').stderr
I = re.findall(r'I:\s+(-?[\d.]+) LUFS', eb); TP = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', eb)
say(f'loudness I {I[-1] if I else "?"} LUFS, true peak {TP[-1] if TP else "?"} dBTP')
if I and abs(float(I[-1]) + 14) > 1: say('FAULT loudness off -14')
if TP and float(TP[-1]) > -1.0: say('FAULT true peak above -1 dBTP')
bd = run(f'ffmpeg -hide_banner -i {MP4} -vf blackdetect=d=0.25:pix_th=0.06,freezedetect=n=0.002:d=1.2 -an -f null -').stderr
blacks = re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', bd)
fr = re.findall(r'freeze_start: ([\d.]+)', bd); fe = re.findall(r'freeze_end: ([\d.]+)', bd)
say('black runs:', [(round(float(a), 2), round(float(b), 2)) for a, b in blacks] or 'none')
say('frozen runs >1.2 s:', [(round(float(a), 2), round(float(b), 2)) for a, b in zip(fr, fe + [str(dur)] * len(fr))] or 'none')
ys = [float(x) for x in re.findall(r'YAVG=([\d.]+)', run(f'ffmpeg -v error -i {MP4} -vf signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=- -f null -').stdout)]
sp = [round(i / 30, 2) for i in range(1, len(ys) - 1) if abs(ys[i] - ys[i-1]) > 12 and abs(ys[i] - ys[i+1]) > 12 and abs(ys[i-1] - ys[i+1]) < 6]
say('flicker spikes:', sp or 'none')
# stems
def rd(p):
    d, sr = sf.read(p, always_2d=True, dtype='float32'); return d.mean(1), sr
try:
    vo, sr = rd(f'{A}/v_n.wav'); fx, _ = rd(f'{A}/fx_n.wav'); mu, _ = rd(f'{A}/music.wav')
    n = min(len(vo), len(fx), len(mu)); vo, fx, mu = vo[:n], fx[:n], mu[:n]
    db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
    # silence gaps in the voice (stem time = video time)
    w = int(0.05 * sr); env = np.array([db(vo[i:i + w]) for i in range(0, n - w, w)])
    act = env > -45; gaps = []; s = None
    first = np.argmax(act); lastv = len(act) - np.argmax(act[::-1])
    for i in range(first, lastv):
        if not act[i] and s is None: s = i
        if act[i] and s is not None:
            if (i - s) * 0.05 > 1.2: gaps.append((round(s * 0.05, 2), round(i * 0.05, 2)))
            s = None
    say('voice gaps >1.2 s:', gaps or 'none')
    # 5 spot checks inside words
    mids = [words[int(k * (len(words) - 3) / 4) + 1] for k in range(5)]
    tl = db(vo[-int(0.1 * sr):]); say(f'voice level in the last 0.1 s: {tl:.1f} dB')
    if tl > -40: say('FAULT end: voice still speaking when the video ends (cut mid-word)')
    elif dur - last < 0.3: say('NOTE abrupt end: video ends', round(dur - last, 2), 's after the last word')
    bad = []
    for wd in mids:
        t = (wd['s'] + wd['e']) / 2 + O; a = int(max(0, t - 0.5) * sr); b = int((t + 0.5) * sr)
        dv, df, dm = db(vo[a:b]), db(fx[a:b]), db(mu[a:b])
        say(f'  t={t:6.2f} voice {dv:6.1f} fx {df:6.1f} music {dm:6.1f} dB')
        if max(df, dm) > dv - 4: bad.append(round(t, 2))
    if bad: say('FAULT voice buried at', bad)
    # loud fx peaks over the voice anywhere (1 s windows)
    win = sr; loud = []
    for i in range(0, n - win, win // 2):
        dv, df = db(vo[i:i+win]), db(fx[i:i+win])
        if df > dv + 0 and dv > -40: loud.append(round(i / sr, 1))
    if loud: say('NOTE fx louder than voice in 1 s windows at', loud[:12])
    # music swell position
    k = 3 * sr; e = [db(mu[i:i + k]) for i in range(0, n - k, sr // 2)]
    pk = int(np.argmax(e)) * 0.5 + 1.5
    say(f'music: bed {np.median(e):.1f} dB, loudest 3 s at {pk:.1f} s = {100 * pk / dur:.0f} % (target 74-92 %)')
    if not 70 <= 100 * pk / dur <= 95: say('NOTE swell outside 74-92 %')
except FileNotFoundError as ex:
    say('stems missing:', ex)

# ---- picture sheets
if '--no-sheets' not in sys.argv:
    src = open(f'pipeline/three/src/ep{N}.js').read()
    shots = [(float(a), float(b)) for a, b in re.findall(r"shot\((-?[\d.]+),\s*([\d.]+),", src)]
    shots = [(max(a, -O), b) for a, b in shots]
    mid_t, se = [], []
    for i, (a, b) in enumerate(shots):
        a += O; b = min(b + O, dur - 0.05)
        mid_t.append((i, (a + b) / 2))
        ts = [a + 0.07, (a + b) / 2, b - 0.07]
        x = a + 1.5
        while x < b - 0.5: ts.append(x); x += 1.5
        for t in sorted(set(round(t, 2) for t in ts)): se.append((i, t))
    allt = sorted(set([t for _, t in mid_t] + [t for _, t in se]))
    fn = {t: min(int(round(t * 30)), int(dur * 30) - 1) for t in allt}
    frames = sorted(set(fn.values()))
    d = f'{OUT}/f'; os.makedirs(d, exist_ok=True)
    for f in os.listdir(d): os.remove(f'{d}/{f}')
    # extract in chunks (select expression length)
    for c in range(0, len(frames), 80):
        ch = frames[c:c + 80]; sel = '+'.join(f'eq(n\\,{k})' for k in ch)
        run(f'ffmpeg -v error -y -i {MP4} -vf "select={sel}" -vsync 0 -q:v 3 -start_number {c} {d}/x%04d.jpg')
    img = {k: f'{d}/x{j:04d}.jpg' for j, k in enumerate(frames)}
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
    def sheet(items, cols, tw, th, name):
        for p0 in range(0, len(items), cols * 5):
            part = items[p0:p0 + cols * 5]; rows = (len(part) + cols - 1) // cols
            S = Image.new('RGB', (cols * tw, rows * th), 'black'); D = ImageDraw.Draw(S)
            for j, (i, t) in enumerate(part):
                im = Image.open(img[fn[t]]).resize((tw, th)); x, y = (j % cols) * tw, (j // cols) * th
                S.paste(im, (x, y)); D.rectangle([x, y, x + 92, y + 22], fill='black'); D.text((x + 3, y + 1), f's{i} {t:.2f}', fill='yellow', font=font)
            S.save(f'{OUT}/{name}_{p0 // (cols * 5)}.jpg', quality=82)
    sheet(mid_t, 6, 216, 384, 'mid')
    sheet(se, 12, 135, 240, 'se')
    say(f'sheets: {len(shots)} shots, {len(se)} small frames -> {OUT}')
open(f'{OUT}/report.txt', 'w').write('\n'.join(rep) + '\n')
