#!/usr/bin/env python3
"""Rebuild words.json from the voice's own pauses (mistakes 81 and 83).

The CI aligner sometimes hears only part of the voice and interpolates the rest
(0.15 s per word), so captions run seconds late. This rebuilds the word times
without any model:
  1. ffmpeg silencedetect finds the speech segments of the (trimmed) voice.
  2. The script is split into phrases at . ? ! ... and , marks.
  3. A small dynamic program matches runs of phrases to runs of segments so the
     spoken length of each run (letters x rate) fits the segment length.
  4. Inside a run, words are spread over the speech time by letter count.

usage: words_from_pauses.py <script.txt> <voice.wav> <out words.json> [--db -35] [--min 0.25] [--old words.json]
"""
import json, math, re, subprocess, sys


def segments(wav, db, dmin):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', f'silencedetect=n={db}dB:d={dmin}', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav],
                               capture_output=True, text=True).stdout)
    ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
    se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    sil = list(zip(ss, se + [dur] * (len(ss) - len(se))))
    segs, t = [], 0.0
    for a, b in sil:
        if a - t > 0.08:
            segs.append((t, a))
        t = b
    if dur - t > 0.08:
        segs.append((t, dur))
    return segs


def weight(w):
    core = re.sub(r'[^\w]', '', w)
    digits = re.sub(r'\D', '', core)
    letters = len(core) - len(digits)
    if digits:  # spoken numbers are long: 2007 = "two thousand seven"
        letters += 4 * len(digits) + (4 if len(digits) == 4 else 0)
    return letters + 1.5


def phrases(text):
    words = text.split()
    out, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r'(\.|\?|!|,|…|;|:)["\')]*$', w):
            out.append(cur); cur = []
    if cur:
        out.append(cur)
    return out


def align(P, S):
    pw = [sum(weight(w) for w in p) for p in P]
    sd = [b - a for a, b in S]
    rate = sum(sd) / sum(pw)
    INF = float('inf')
    n, m = len(P), len(S)
    dp = [[INF] * (m + 1) for _ in range(n + 1)]
    bk = [[None] * (m + 1) for _ in range(n + 1)]
    dp[0][0] = 0.0
    for i in range(n + 1):
        for j in range(m + 1):
            if dp[i][j] == INF:
                continue
            for k in range(1, 5):
                if i + k > n:
                    break
                exp = sum(pw[i:i + k]) * rate
                for q in range(1, 5):
                    if j + q > m:
                        break
                    act = sum(sd[j:j + q])
                    # log ratio: fair to short and long phrases; merging phrases across a full stop
                    # (or splitting one over a pause) costs more than across a comma
                    merge = sum(0.03 if P[x][-1].endswith(',') else 0.25 for x in range(i, i + k - 1))
                    c = dp[i][j] + math.log(exp / act) ** 2 + merge + 0.3 * (q - 1)
                    if c < dp[i + k][j + q]:
                        dp[i + k][j + q] = c; bk[i + k][j + q] = (i, j)
    groups, i, j = [], n, m
    if dp[n][m] == INF:
        raise SystemExit('no alignment (too many segments per phrase?)')
    while i or j:
        pi, pj = bk[i][j]
        groups.append((pi, i, pj, j)); i, j = pi, pj
    return groups[::-1], rate


def spread(P, S, groups):
    out = []
    for pi, i, pj, j in groups:
        words = [w for p in P[pi:i] for w in p]
        segs = S[pj:j]
        total = sum(b - a for a, b in segs)
        ws = [weight(w) for w in words]
        W = sum(ws)

        def at(x):  # speech-time x -> real time
            for a, b in segs:
                if x <= (b - a) + 1e-9:
                    return a + x
                x -= (b - a)
            return segs[-1][1]
        c = 0.0
        for w, wt in zip(words, ws):
            s = at(c / W * total); c += wt
            e = at(c / W * total - 1e-6)
            out.append({'w': w, 's': round(s, 2), 'e': round(max(e, s + 0.05), 2)})
    return out


def main():
    a = sys.argv[1:]
    opt = {'--db': '-35', '--min': '0.25', '--old': None}
    pos = []
    while a:
        x = a.pop(0)
        if x in opt:
            opt[x] = a.pop(0)
        else:
            pos.append(x)
    script, wav, out = pos
    P = phrases(open(script).read())
    S = segments(wav, opt['--db'], opt['--min'])
    groups, rate = align(P, S)
    words = spread(P, S, groups)
    json.dump(words, open(out, 'w'), indent=0)
    print(f'{len(words)} words, {len(P)} phrases, {len(S)} speech segments, {len(groups)} groups, {1/rate:.1f} letters/s')
    old = json.load(open(opt['--old'])) if opt['--old'] else None
    k = 0
    for pi, i, pj, j in groups:
        w0 = words[k]
        line = f'{S[pj][0]:6.2f}-{S[j-1][1]:6.2f}  {" ".join(" ".join(p) for p in P[pi:i])[:70]}'
        if old and len(old) == len(words):
            line += f'   (old {old[k]["s"]:.2f})'
        print(line)
        k += sum(len(p) for p in P[pi:i])


if __name__ == '__main__':
    main()
