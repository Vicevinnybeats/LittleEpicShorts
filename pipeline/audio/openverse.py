"""Openverse audio: search, download and cache real recordings (free, no key).
Licences: CC0 and public domain (pdm) first; CC-BY only when asked for (then the credit goes in the post txt).
NC, ND and SA are never used. Every file keeps a credits record (title, creator, licence, url, openverse id).
The anonymous API is throttled: on "Request was throttled. Expected available in N seconds" we wait N+1 s and retry.
Cache: build/sfxlib/openverse/ (search JSON + audio files + credits.json); not committed.
usage: python3 pipeline/audio/openverse.py search "ocean waves" [--by] [--n 10]
       python3 pipeline/audio/openverse.py get <openverse id>"""
import hashlib, json, os, re, subprocess, sys, time, urllib.parse, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'build', 'sfxlib', 'openverse')
API = 'https://api.openverse.org/v1/audio/'
UA = 'shorts-sfx/1.0 (free sound design for a video series)'
OK_LICENCES = {'cc0', 'pdm'}
BY_LICENCES = {'by'}


def _path(*p):
    q = os.path.normpath(os.path.join(ROOT, *p)); os.makedirs(os.path.dirname(q), exist_ok=True); return q


def _fetch(url, tries=8):
    for k in range(tries):
        req = urllib.request.Request(url, headers={'User-Agent': UA})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            body = e.read().decode('utf8', 'replace')
            m = re.search(r'available in (\d+) seconds', body)
            if e.code == 429 or m:
                wait = int(m.group(1)) + 1 if m else 10 * (k + 1)
                print(f'  openverse throttled, waiting {wait} s', file=sys.stderr); time.sleep(wait); continue
            if e.code >= 500: time.sleep(5 * (k + 1)); continue
            raise
        except (urllib.error.URLError, TimeoutError):
            time.sleep(5 * (k + 1))
    raise RuntimeError('openverse: gave up on ' + url)


def search(q, by=False, n=20, min_dur=None, max_dur=None, category=None, source=None):
    """Results (cached) with a usable licence, as dicts: id, title, creator, license, license_version, url,
    foreign_landing_url, duration (s), filetype, source."""
    lic = 'cc0,pdm,by' if by else 'cc0,pdm'
    params = {'q': q, 'license': lic, 'page_size': str(max(n, 20))}
    if category: params['category'] = category
    if source: params['source'] = source  # e.g. 'freesound,wikimedia_audio' (hosts this environment can reach)
    url = API + '?' + urllib.parse.urlencode(params)
    cache = _path('search', hashlib.sha1(url.encode()).hexdigest()[:16] + '.json')
    if os.path.exists(cache):
        d = json.load(open(cache))
    elif os.environ.get('OV_CACHE_ONLY'):
        raise RuntimeError('not in the cache yet (OV_CACHE_ONLY): ' + q)
    else:
        raw = _fetch(url)
        d = json.loads(raw)
        if 'results' not in d: raise RuntimeError('openverse: ' + raw[:200].decode('utf8', 'replace'))
        d['_query'] = q
        json.dump(d, open(cache, 'w'), indent=1)
    out = []
    for r in d['results']:
        L = (r.get('license') or '').lower()
        if L not in OK_LICENCES and not (by and L in BY_LICENCES): continue
        dur = (r.get('duration') or 0) / 1000
        if min_dur and dur and dur < min_dur: continue
        if max_dur and dur and dur > max_dur: continue
        out.append({'id': r['id'], 'title': r.get('title'), 'creator': r.get('creator'), 'license': L,
                    'license_version': r.get('license_version'), 'url': r.get('url'),
                    'foreign_landing_url': r.get('foreign_landing_url'), 'duration': dur,
                    'filetype': r.get('filetype'), 'source': r.get('source'), 'tags': [t.get('name') for t in r.get('tags') or []]})
    return out[:n]


def credits():
    p = _path('credits.json')
    return json.load(open(p)) if os.path.exists(p) else {}


def download(rec):
    """Download one result to a 48 kHz stereo wav (cached). Returns the wav path and records the credit."""
    wav = _path('files', rec['id'] + '.wav')
    if not os.path.exists(wav):
        raw = _fetch(rec['url'])
        ext = (rec.get('filetype') or os.path.splitext(urllib.parse.urlparse(rec['url']).path)[1].lstrip('.') or 'bin')
        src = _path('files', rec['id'] + '.' + ext)
        open(src, 'wb').write(raw)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '2', '-ar', '48000', '-sample_fmt', 's16', wav], check=True)
        os.remove(src)
    c = credits()
    if rec['id'] not in c:
        c[rec['id']] = {k: rec.get(k) for k in ['title', 'creator', 'license', 'license_version', 'url', 'foreign_landing_url', 'source']}
        json.dump(c, open(_path('credits.json'), 'w'), indent=1)
    return wav


def credit_line(oid):
    c = credits().get(oid)
    if not c: return None
    lic = c['license'].upper() + (' ' + c['license_version'] if c.get('license_version') else '')
    return f'"{c["title"]}" by {c["creator"]} ({lic}) {c["foreign_landing_url"] or c["url"]}'


if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == 'search':
        for r in search(a[1], by='--by' in a, n=int(a[a.index('--n') + 1]) if '--n' in a else 10):
            print(f"{r['id']}  {r['license']:4} {r['duration']:6.1f}s {r['source']:12} {(r['title'] or '')[:50]}  | {(r['creator'] or '')[:20]}")
    elif a and a[0] == 'get':
        print('need a search result record; use realsfx.ov()')
    else:
        print(__doc__)
