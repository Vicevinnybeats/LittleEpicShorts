"""Real sound effects for an episode (free): beds and one-shots from REAL recordings instead of code synthesis.
Sources:
  es('rain/window', seed=2)          earshot (github Leonxlnx/earshot): 922 designs rendered by code, many learned from
                                     public-domain recordings; every render is ours to use. Cached in build/sfxlib/earshot.
  ov('cicadas', id='...')            Openverse (api.openverse.org), CC0 / public domain only unless by=True (then the credit
                                     goes in the post txt: credits_for_post()). Cached in build/sfxlib/openverse.
Method (after the real-sfx skill of clipwing/skills): cue list from the episode's own events (shot cuts, cards, story
moments) -> pick -> process (trim, fade, filter, pitch) -> place on the exact frame (onset or peak aligned) -> level plan
(beds under one-shots, everything ducked under the voice) -> report.
Times are SCENE times (voice time + O). Use V(x) in the episode scripts.

  m = Mix(dur=93.2)
  m.bed(es('city/street'), 0.0, 4.3, db=-6)                     # loops with crossfades, fades at the edges
  m.at(es('door/knock'), 12.4, db=-3, align='onset')            # the transient lands on the frame
  m.seq(lambda i: es('step/concrete', seed=i), times, db=-8)    # repeats, each take different
  m.duck('build/three/ep1audio/voice.wav')                      # beds -8 dB, one-shots -3 dB under speech
  m.write('build/three/ep1audio/fx_real.wav')                   # + fx_real_cues.json report
"""
import json, os, subprocess, sys, hashlib
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt, resample_poly

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import openverse  # noqa: E402

SR = 48000
LIB = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'build', 'sfxlib'))
USED = {}  # openverse id -> credit line (this run)
_cache = {}


def movavg(x, k, mode='same'):
    """Moving average by cumulative sums (O(n), any window); 'valid' or 'same' length."""
    k = max(1, int(k)); c = np.cumsum(np.concatenate([[0.0], np.asarray(x, dtype=np.float64)]))
    v = (c[k:] - c[:-k]) / k
    if mode == 'valid': return v
    pad = len(x) - len(v); return np.pad(v, (pad // 2, pad - pad // 2), mode='edge')


class Clip:
    """A stereo clip (2, n) float32 at 48 kHz with a name for the report."""
    def __init__(self, x, name):
        self.x = np.asarray(x, dtype=np.float32); self.name = name

    def __len__(self): return self.x.shape[1]
    @property
    def dur(self): return self.x.shape[1] / SR
    def _new(self, x, tag): return Clip(x, self.name + tag)

    # ---- processing (each returns a new clip) ----
    def gain(self, db): return self._new(self.x * 10 ** (db / 20), '')
    def trim(self, a=0.0, b=None):
        i0 = int(a * SR); i1 = len(self) if b is None else int(b * SR)
        return self._new(self.x[:, i0:i1], f'[{a:g}:{"" if b is None else f"{b:g}"}]')
    def fade(self, fi=0.005, fo=0.02):
        x = self.x.copy(); n = x.shape[1]
        a = min(int(fi * SR), n // 2); b = min(int(fo * SR), n // 2)
        if a: x[:, :a] *= np.linspace(0, 1, a) ** 2
        if b: x[:, n - b:] *= np.linspace(1, 0, b) ** 2
        return self._new(x, '')
    def hp(self, hz): return self._new(sosfiltfilt(butter(2, hz, 'hp', fs=SR, output='sos'), self.x, axis=1), f' hp{hz}')
    def lp(self, hz): return self._new(sosfiltfilt(butter(2, hz, 'lp', fs=SR, output='sos'), self.x, axis=1), f' lp{hz}')
    def bp(self, lo, hi): return self.hp(lo).lp(hi)
    def pitch(self, semis):
        if abs(semis) < 1e-3: return self
        down = int(round(1000 * 2 ** (semis / 12)))
        return self._new(resample_poly(self.x, 1000, down, axis=1), f' {semis:+g}st')
    def rev(self): return self._new(self.x[:, ::-1].copy(), ' rev')
    def mono(self, pan=0.0):
        m = self.x.mean(0); a = (pan + 1) * np.pi / 4
        return self._new(np.stack([m * np.cos(a), m * np.sin(a)]) * np.sqrt(2), '')
    def width(self, w):  # 0 = mono, 1 = as is
        m = self.x.mean(0); s = (self.x[0] - self.x[1]) / 2 * w
        return self._new(np.stack([m + s, m - s]), '')
    def tail(self, secs):  # pad silence (for reverb-less clips that end abruptly)
        return self._new(np.concatenate([self.x, np.zeros((2, int(secs * SR)), np.float32)], 1), '')
    def room(self, wet=0.25, size=0.35):  # tiny reverb: a few decaying taps (cheap, for indoor one-shots)
        x = self.x; n = x.shape[1]; L = n + int(size * 1.6 * SR); y = np.zeros((2, L), np.float32); y[:, :n] += x
        rng = np.random.default_rng(len(self))
        for k in range(14):
            d = int(SR * size * (0.08 + 0.92 * k / 14)) + int(rng.integers(0, 300)); g = wet * np.exp(-3.2 * k / 14)
            ch = k % 2; y[ch, d:d + n] += x[ch] * g; y[1 - ch, d + 37:d + 37 + n] += x[1 - ch, :max(0, min(n, L - d - 37))] * g * 0.8
        return self._new(y, ' room')
    def env_of(self):
        return movavg(np.abs(self.x).max(0), 0.01 * SR)
    def onset(self):  # seconds to the first point the envelope reaches 30 % of its peak
        e = self.env_of(); return float(np.argmax(e >= 0.3 * e.max()) / SR) if e.max() > 0 else 0.0
    def peak(self):
        return float(np.argmax(self.env_of()) / SR)
    def norm(self, kind='shot'):
        """Level-match: one-shots by their loudest 100 ms (to -14 dBFS RMS), beds by their whole RMS (to -22 dBFS)."""
        x = self.x
        if kind == 'bed':
            r = np.sqrt(np.mean(x ** 2) + 1e-12); target = 10 ** (-22 / 20)
        else:
            k = int(0.1 * SR); p = movavg((x ** 2).mean(0), k, 'valid') if x.shape[1] > k else [np.mean(x ** 2)]
            r = np.sqrt(np.max(p) + 1e-12); target = 10 ** (-14 / 20)
        return self._new(x * (target / r), '')


def load(path, name=None):
    key = ('f', path)
    if key not in _cache:
        d, sr = sf.read(path, always_2d=True, dtype='float32')
        d = d.T
        if d.shape[0] == 1: d = np.vstack([d, d])
        d = d[:2]
        if sr != SR:
            g = np.gcd(SR, sr); d = resample_poly(d, SR // g, sr // g, axis=1).astype(np.float32)
        _cache[key] = d
    return Clip(_cache[key], name or os.path.basename(path))


def es(sound, seed=1, dur=None, words=None, **kw):
    """An earshot render of a catalogue design (`earshot sounds`), cached by (sound, seed, dur, options)."""
    opts = []
    if dur: opts += ['--dur', str(dur)]
    for k, v in kw.items(): opts += ['--' + k.replace('_', '-'), str(v)]
    tag = hashlib.sha1(json.dumps([sound, seed, dur, words, kw], sort_keys=True).encode()).hexdigest()[:8]
    out = os.path.join(LIB, 'earshot', sound.replace('/', '_') + f'_s{seed}_{tag}.wav')
    if not os.path.exists(out):
        os.makedirs(os.path.dirname(out), exist_ok=True)
        cmd = ['earshot', 'make'] + ([words] if words else []) + ['--sound', sound, '--seed', str(seed), '-o', out] + opts
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode or not os.path.exists(out):
            raise RuntimeError('earshot failed: ' + ' '.join(cmd) + '\n' + r.stdout[-400:] + r.stderr[-400:])
    return load(out, f'earshot:{sound}#{seed}')


def ov(query, id=None, pick=0, by=False, min_dur=None, max_dur=None, source=None):
    """A real recording from Openverse (CC0/PD; CC-BY only with by=True). id picks a known result of the query."""
    rs = openverse.search(query, by=by, n=20, min_dur=min_dur, max_dur=max_dur, source=source)
    if id:
        rs = [r for r in rs if r['id'] == id]
        if not rs: raise RuntimeError(f'openverse: {id} not in results for {query!r}')
        r = rs[0]
    else:
        r = rs[pick]
    path = openverse.download(r)
    USED[r['id']] = {'line': openverse.credit_line(r['id']), 'license': r['license']}
    return load(path, f'openverse:{r["id"][:8]} {(r["title"] or "")[:40]}')


def credits_for_post():
    """Credit lines that MUST go in the post txt (CC-BY). CC0/PD need none but are listed in the cue report."""
    return [u['line'] for u in USED.values() if u['license'] == 'by']


def loop_fill(x, n, xf, s0=0):
    """n samples of x from s0 on, looping with equal-power crossfades of xf samples."""
    out = np.zeros((2, n + xf), np.float32); pos = 0; s = s0
    ramp = np.sin(np.linspace(0, np.pi / 2, xf)) if xf else None
    while pos < n:
        seg = x[:, s:]
        if seg.shape[1] <= xf: s = 0; continue
        seg = seg.copy()
        if pos > 0 and xf:
            seg[:, :xf] *= ramp; out[:, pos:pos + xf] *= ramp[::-1]
        L = min(seg.shape[1], out.shape[1] - pos)
        out[:, pos:pos + L] += seg[:, :L]
        pos += seg.shape[1] - xf if xf else seg.shape[1]; s = 0
    return out[:, :n]


def lufs_of(x):
    import pyloudnorm as pyln
    seg = x[:, :min(x.shape[1], 90 * SR)].T.astype(np.float64)
    return pyln.Meter(SR).integrated_loudness(seg)


MUSIC_BASE = -33.0  # LUFS of the music bed (Zelva measured: 17-21 dB under the voice at -15, never below -40); swell +6 to -27


class Mix:
    def __init__(self, dur, seed=1):
        self.N = int(round(dur * SR)); self.dur = dur
        self.layers = {k: np.zeros((2, self.N), np.float32) for k in ['bed', 'shot', 'hit']}  # 'hit' is never ducked
        self.music_x = np.zeros((2, self.N), np.float32); self.music_db = np.zeros(self.N, np.float32); self.music_used = []
        self.cues = []; self.rng = np.random.default_rng(seed)

    def _add(self, layer, x, i0):
        if i0 < 0: x = x[:, -i0:]; i0 = 0
        if i0 >= self.N or x.shape[1] == 0: return
        x = x[:, :self.N - i0]; self.layers[layer][:, i0:i0 + x.shape[1]] += x

    def at(self, clip, t, db=0.0, align='onset', pan=None, layer='shot', kind=None, norm=True):
        """Place a one-shot so its onset ('onset'), loudest point ('peak') or first sample ('start') lands on scene time t."""
        c = clip.norm('shot') if norm else clip
        if pan is not None: c = c.mono(pan)
        off = {'onset': c.onset(), 'peak': c.peak(), 'start': 0.0}[align]
        self._add(layer, c.x * 10 ** (db / 20), int(round((t - off) * SR)))
        self.cues.append({'t': round(t, 3), 'kind': kind or 'shot', 'src': clip.name, 'db': db, 'align': align})

    def seq(self, make, times, db=0.0, jitter_db=1.5, jitter_st=0.4, align='onset', kind='seq', **kw):
        """Repeats (footsteps, ticks): make(i) gives the i-th clip; each gets a little level and pitch variation."""
        for i, t in enumerate(times):
            c = make(i).pitch(float(self.rng.uniform(-jitter_st, jitter_st)))
            self.at(c, t, db + float(self.rng.uniform(-jitter_db, jitter_db)), align=align, kind=kind, **kw)

    def bed(self, clip, a, b, db=0.0, fade=0.4, xfade=1.0, kind='bed', norm=True, start=None):
        """Fill scene times a..b with the clip, looping with equal-power crossfades, random start, edge fades."""
        a = max(a, 0.0); b = min(b, self.dur)
        if b - a < 0.05: return
        c = clip.norm('bed') if norm else clip
        n = int((b - a) * SR)
        x = c.x; xf = min(int(xfade * SR), x.shape[1] // 3)
        if start == 'peak':  # centre the loudest second of the clip in the span (a fly-over, a pass-by)
            en = movavg((x ** 2).mean(0), SR)
            s0 = int(np.clip(np.argmax(en) - n // 2, 0, max(0, x.shape[1] - n)))
        else:
            s0 = int(self.rng.uniform(0, max(1, x.shape[1] - xf - 1))) if start is None else int(start * SR)
        out = loop_fill(x, n, xf, s0)
        f = min(int(fade * SR), n // 2)
        if f: out[:, :f] *= np.linspace(0, 1, f); out[:, n - f:] *= np.linspace(1, 0, f)
        self._add('bed', out * 10 ** (db / 20), int(a * SR))
        self.cues.append({'t': round(a, 3), 'end': round(b, 3), 'kind': kind, 'src': clip.name, 'db': db})

    def music(self, clip, a, b, start=0.0, fade_in=2.5, fade_out=3.0, xfade=3.0, db=0.0, lp=None):
        """A music piece on the music stem over scene times a..b, from `start` s into the piece, loudness-matched to
        MUSIC_BASE (+db) on the part actually used, looping with long crossfades if the piece is short; soft fades.
        lp: low-pass in Hz (Zelva's beds are warm and low: ~70 % of the energy under 250 Hz)."""
        a = max(a, 0.0); b = min(b, self.dur); n = int((b - a) * SR)
        if lp: clip = clip.lp(lp)
        x = clip.x; s0 = int(start * SR)
        used = x[:, s0:s0 + n] if x.shape[1] - s0 > SR * 5 else x
        x = x * 10 ** ((MUSIC_BASE - lufs_of(used)) / 20)
        out = loop_fill(x, n, min(int(xfade * SR), x.shape[1] // 3), s0)
        # ride: a slow level rider keeps the bed steady (Zelva's bed barely moves; pieces have quiet and loud parts)
        env = np.sqrt(np.maximum(movavg(out.mean(0) ** 2, 3 * SR), 1e-12))
        ref = np.sqrt(np.mean(out.mean(0) ** 2) + 1e-12)
        g = movavg(np.clip(20 * np.log10(ref / env), -12, 12), 2 * SR)
        out = out * (10 ** (g / 20)).astype(np.float32)[None, :]
        fi, fo = min(int(fade_in * SR), n // 2), min(int(fade_out * SR), n // 2)  # equal-power: crossfades do not dip
        if fi: out[:, :fi] *= np.sin(np.linspace(0, np.pi / 2, fi))
        if fo: out[:, n - fo:n] *= np.cos(np.linspace(0, np.pi / 2, fo))
        i0 = int(a * SR); self.music_x[:, i0:i0 + n] += out[:, :n] * 10 ** (db / 20)
        self.music_used.append({'t': round(a, 3), 'end': round(b, 3), 'src': clip.name, 'start': start, 'db': db})

    def music_level(self, a, b, db, ramp=1.5):
        """Music automation in dB over a..b with smooth ramps (Zelva: one swell of +4..+9 dB, 4-8 s, at 70-90 % of the runtime)."""
        g = np.zeros(self.N, np.float32); g[int(max(a, 0) * SR):int(min(b, self.dur) * SR)] = db
        self.music_db += movavg(g, max(1, int(ramp * SR))).astype(np.float32)

    def swell(self, clip, t_end, db=0.0, kind='rise', layer='shot'):
        """A rise (reversed or natural) that ENDS on t_end (a cut or a hit)."""
        c = clip.norm('shot'); end = c.peak()
        self._add(layer, c.x * 10 ** (db / 20), int(round((t_end - end) * SR)))
        self.cues.append({'t': round(t_end, 3), 'kind': kind, 'src': clip.name, 'db': db, 'align': 'peak-end'})

    def automate(self, layer, a, b, db, fade=0.3):
        """Level change of a layer over a..b (e.g. -12 dB for a blackout, a muffled moment)."""
        g = np.ones(self.N, np.float32); i0, i1 = int(a * SR), int(b * SR); f = int(fade * SR)
        g[i0:i1] = 10 ** (db / 20)
        g = movavg(g, max(f, 1)).astype(np.float32)
        self.layers[layer] *= g

    def duck(self, voice_path, bed_db=-8.0, shot_db=-3.0, attack=0.06, release=0.35, music_db=-2.0):
        """Voice-aware level plan: under speech the beds drop bed_db and the one-shots shot_db."""
        v = load(voice_path).x.mean(0)
        v = np.pad(v, (0, max(0, self.N - len(v))))[:self.N]
        e = np.sqrt(np.maximum(movavg(v ** 2, 0.03 * SR), 0))
        act = e[e > 1e-4]; thr = (np.percentile(act, 70) if len(act) else 1e-3) * 10 ** (-18 / 20)
        m = (e > thr).astype(np.float32)
        # attack / release smoothing (one-pole each way)
        from scipy.signal import lfilter
        aa = np.exp(-1 / (attack * SR)); ar = np.exp(-1 / (release * SR))
        up = lfilter([1 - aa], [1, -aa], m); m = np.maximum(m, 0)
        dn = lfilter([1 - ar], [1, -ar], np.maximum(up, m))
        g = np.clip(np.maximum(up, dn), 0, 1)
        for layer, db in [('bed', bed_db), ('shot', shot_db)]:
            self.layers[layer] *= (1 - g * (1 - 10 ** (db / 20))).astype(np.float32)
        self.music_db += (20 * np.log10(1 - g * (1 - 10 ** (music_db / 20)))).astype(np.float32)
        self.speech = g

    def write(self, path, music_path=None):
        if music_path and self.music_used:  # the music stem keeps its absolute level (MUSIC_BASE + automation)
            mx = self.music_x * (10 ** (self.music_db / 20))[None, :]
            sf.write(music_path, np.clip(mx, -1, 1).T, SR, subtype='FLOAT')
            print(f'wrote {music_path}: {len(self.music_used)} pieces, {lufs_of(mx):.1f} LUFS')
        x = self.layers['bed'] + self.layers['shot'] + self.layers['hit']
        pk = np.abs(x).max() + 1e-9; x = x / pk * 0.89
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        sf.write(path, x.T, SR, subtype='PCM_16')
        rep = {'dur': self.dur, 'cues': sorted(self.cues, key=lambda c: c['t']),
               'music': self.music_used, 'openverse': {k: v for k, v in USED.items()},
               'post_credits': credits_for_post()}
        json.dump(rep, open(os.path.splitext(path)[0] + '_cues.json', 'w'), indent=1)
        n_ov = sum(1 for c in self.cues if c['src'].startswith('openverse'))
        n_es = sum(1 for c in self.cues if c['src'].startswith('earshot'))
        print(f'wrote {path}: {len(self.cues)} cues ({n_es} earshot, {n_ov} openverse), {len(USED)} openverse files, '
              f'{len(credits_for_post())} CC-BY credits')
        return rep


def cuts_from(src_text):
    """Shot starts (voice times) from an epN.js source (shot(start, end, ...))."""
    import re
    return [float(a) for a, b in re.findall(r"shot\((-?[\d.]+), ([\d.]+|DURATION[^,]*),", src_text)]


def ovx(query, id=None, pick=0, fallback=None, **kw):
    """ov(), but a fallback clip (usually an earshot render) when Openverse has nothing usable or is unreachable."""
    try:
        return ov(query, id=id, pick=pick, **kw)
    except Exception as e:  # noqa: BLE001
        if fallback is None: raise
        print(f'  openverse {query!r}: {str(e)[:80]} -> fallback {fallback.name}', file=sys.stderr)
        return fallback


def ring(freq=3300, dur=2.0, fade=0.4):
    """Ear ringing after a blast: a pure tone IS what tinnitus sounds like (the one sound kept as code)."""
    t = np.arange(int(dur * SR)) / SR
    x = np.sin(2 * np.pi * freq * t) * (1 + 0.15 * np.sin(2 * np.pi * 5 * t))
    c = Clip(np.vstack([x, x]).astype(np.float32), f'tone:ring {freq} Hz').fade(fade, fade * 1.5)
    return c


SILENT = Clip(np.zeros((2, SR), np.float32), 'silence')


def shots_from(js_path, dur=None, O=0.3):
    """(start, end, set, light) of every shot and the card start times (voice times) from an epN.js source."""
    import re
    src = open(js_path).read()
    sets = []
    for a, b, s, l in re.findall(r"shot\((-?[\d.]+), ([\d.]+|DURATION[^,]*), '(\w+)', '(\w+)'", src):
        sets.append((float(a), (dur - O + 0.01) if b.startswith('DURATION') else float(b), s, l))
    i0 = src.index('const CARDS'); i1 = src.index('const LOWER', i0) if 'const LOWER' in src[i0:] else i0 + 3000
    cards = [float(a) for a in re.findall(r"\[([\d.]+), [\d.]+, '[^']+'", src[i0:i1])]
    return sets, cards


WHOOSHES = ['whoosh/airy', 'swoosh/out', 'pass/air', 'whoosh/sweep', 'whoosh_fast/whistle']


def cuts_and_cards(m, cut_times, card_times, V, seed=0, cut_db=-15, card_db=-15):
    """The house style: a soft real whoosh peaking on every cut, a paper card flick on every title card."""
    for i, c in enumerate(cut_times):
        m.at(es(WHOOSHES[i % len(WHOOSHES)], seed=seed + i + 1), V(c) - 0.03, db=cut_db, align='peak', kind='cut')
    for i, c in enumerate(card_times):
        m.at(es('paper/card', seed=seed + i + 1), V(c), db=card_db, kind='card')
