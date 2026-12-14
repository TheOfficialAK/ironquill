#!/usr/bin/env python3
"""Builds assets/audio/: the recorded instruments the music plays (iq-m5 music, after 407).

Sources (both CC0 1.0, public domain; see docs/audio-credits.md):
  VCSL       https://github.com/sgossner/VCSL         (Versilian Community Sample Library)
  VSCO-2-CE  https://github.com/sgossner/VSCO-2-CE    (Versilian Studios Chamber Orchestra 2, Community Edition)

Usage:  python3 -I tools/audio/makekit.py <pick.json> <vcsl dir> <vsco dir> <out dir>
pick.json lists, per instrument, the source files (pitched: [midi, path]; hits: [path]).
Each sample: mono, 32 kHz, leading silence cut, level matched per instrument, cut to length with a fade,
sustained ones given a baked crossfade loop (ls..le), then mono MP3 64 kb/s. Writes kit.json beside them.
d = the encoder delay in samples, for a decoder that does not trim it (the player shifts by it when the
decoded length shows the delay is still there)."""
import json, os, subprocess, sys
import numpy as np

RATE = 32000
SUST = {'recorder','flute','fiddle','viol','cello','shawm','horn','organ'}
LEN = {'harp':2.6,'lute':2.2,'dulcimer':2.4,'spic':0.7,'bell':3.6,'chime':3.0,
       'gong':4.5,'anvil':1.4,'bodhran':1.2,'tabor':0.8,'timpani':2.4}
LOOP = (0.75, 1.85, 0.30)
# The libraries name middle C 'C3' in most folders (checked by pitch analysis of every sample), so their note
# names sit an octave low; the solo violin uses 'C4'. Hand chimes mix both: the two top files are named true.
OCT = {'fiddle':0}
OCT_FILE = {'chime':{80:0, 84:0}}      # sustained: loop start, loop end, crossfade (s)

def load(path):
    raw = subprocess.run(['ffmpeg','-v','error','-i',path,'-ac','1','-ar',str(RATE),'-f','f32le','-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

def trim(x):
    pk = np.max(np.abs(x)) or 1.0
    on = np.argmax(np.abs(x) > pk*0.01)          # -40 dB
    return x[max(0, on - int(.004*RATE)):]

def fade(x, secs):
    n = min(len(x), int(secs*RATE)); x[-n:] *= np.cos(np.linspace(0, np.pi/2, n))**2; return x

def loop(x):
    ls, le, xf = (int(v*RATE) for v in LOOP)
    if len(x) < le + 10: le = len(x) - 10; ls = min(ls, le - int(.6*RATE))
    w = np.sin(np.linspace(0, np.pi/2, xf))**2   # equal power: tail of the loop fades into what comes before ls
    x = x[:le].copy(); x[le-xf:le] = x[le-xf:le]*np.cos(np.linspace(0, np.pi/2, xf))**2 + x[ls-xf:ls]*w
    return x, ls/RATE, le/RATE

def rms(x): return float(np.sqrt(np.mean(x[:int(.5*RATE)]**2)) or 1e-9)

def encode(x, out):
    pk = np.max(np.abs(x));  x = x * (0.89/pk if pk > 0.89 else 1)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(RATE),'-ac','1','-i','-','-c:a','libmp3lame',
                    '-b:a','64k','-ar',str(RATE),out], input=x.astype(np.float32).tobytes(), check=True)
    full = subprocess.run(['ffmpeg','-v','error','-flags2','+skip_manual','-i',out,'-f','f32le','-'],
                          capture_output=True).stdout
    trimmed = subprocess.run(['ffmpeg','-v','error','-i',out,'-f','f32le','-'], capture_output=True).stdout
    a = np.frombuffer(full, dtype=np.float32); b = np.frombuffer(trimmed, dtype=np.float32)[:4000]
    if len(a) <= len(b): return 0
    errs = [float(np.sum((a[k:k+len(b)] - b)**2)) for k in range(0, min(4000, len(a) - len(b)))]
    return int(np.argmin(errs))      # where the trimmed audio starts inside the untrimmed decode

def main(pick, vcsl, vsco, outd):
    P = json.load(open(pick)); os.makedirs(outd, exist_ok=True); kit = {'v':1, 'rate':RATE, 'inst':{}}
    root = {'vcsl':vcsl, 'vsco':vsco}
    for name, v in P.items():
        srcs = v.get('notes') or [[None, f] for f in v['hits']]
        xs = [(m, trim(load(os.path.join(root[v['repo']], f)))) for m, f in srcs]
        ref = np.median([rms(x) for _, x in xs]); target = 0.12
        e = {'kind':'sus' if name in SUST else ('hit' if not v.get('notes') else 'pluck'), 'notes':[]}
        for i, (m, x) in enumerate(xs):
            x = x * (target/ref) * min(1.6, max(.6, (ref/rms(x))**.5))   # half-way level match: keeps some of the instrument's own shape
            if name in SUST: x, ls, le = loop(x)
            else:
                L = LEN.get(name, 2.0) * (1.25 if m is not None and m < 48 else 1)
                x = fade(x[:int(L*RATE)].copy(), min(.4, L*.3)); ls = le = None
            f = f'{name}-{m if m is not None else i}.mp3'
            d = encode(x, os.path.join(outd, f))
            n = {'f':f, 'n':len(x), 'd':d}
            if m is not None: n['m'] = m + OCT_FILE.get(name, {}).get(m, OCT.get(name, 12))
            if ls is not None: n['ls'] = round(ls, 4); n['le'] = round(le, 4)
            e['notes'].append(n)
        kit['inst'][name] = e
        print(name, len(xs), file=sys.stderr)
    json.dump(kit, open(os.path.join(outd, 'kit.json'), 'w'), separators=(',',':'))

if __name__ == '__main__': main(*sys.argv[1:5])
