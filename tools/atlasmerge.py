"""Merges the atlas (assets/atlas.png, assets/atlas2.png, src/gfx/atlas-meta.js) of two branches pixel for pixel.

  python3 tools/atlasmerge.py <ours> <theirs> [<base>]     (git refs; writes the working tree)
  python3 tools/atlasmerge.py --verify <ours> <theirs>     (checks the working tree only)

Each sprite is laid where its own branch's META put it, read from that branch's own page. A sprite only one side
changed (by base) is that side's; a rect already taken by a different sprite sends the newcomer to free rows at the
foot of page 2. HERO_ART is the union of both. Then every sprite is checked against its source and no two rects may
overlap (identical rects, aliases, excepted)."""
import io, json, re, subprocess, sys
import numpy as np
from PIL import Image

META_F, PAGES = 'src/gfx/atlas-meta.js', {0: 'assets/atlas.png', 1: 'assets/atlas2.png'}

def show(ref, path):
    try: return subprocess.check_output(['git', 'show', f'{ref}:{path}'], stderr=subprocess.DEVNULL)
    except subprocess.CalledProcessError: return None

def parse(text):
    lines = text.split('\n'); meta = art = None; rest = []
    for l in lines:
        if l.startswith('export const META = '): meta = json.loads(l[len('export const META = '):].rstrip().rstrip(';'))
        elif l.startswith('export const HERO_ART = '): art = json.loads(l[len('export const HERO_ART = '):].rstrip().rstrip(';'))
        else: rest.append(l)
    return meta, art, lines

def load(ref):
    t = show(ref, META_F)
    if t is None: return None
    meta, art, lines = parse(t.decode())
    pages = {}
    for p, path in PAGES.items():
        b = show(ref, path)
        pages[p] = np.array(Image.open(io.BytesIO(b)).convert('RGBA')) if b else np.zeros((0, 1024, 4), np.uint8)
    return dict(meta=meta, art=art, lines=lines, pages=pages)

pg = lambda r: 1 if len(r) > 6 and r[6] == 1 else 0
def px(side, k):
    r = side['meta'].get(k)
    if not r: return None
    x, y, w, h = r[:4]; P = side['pages'][pg(r)]
    if y + h > P.shape[0] or x + w > P.shape[1]: return None
    return P[y:y + h, x:x + w]
same = lambda a, b: a is not None and b is not None and a.shape == b.shape and np.array_equal(a, b)

def union(a, b):
    if isinstance(a, dict) and isinstance(b, dict):
        o = dict(a)
        for k, v in b.items(): o[k] = union(a[k], v) if k in a else v
        return o
    if isinstance(a, list) and isinstance(b, list): return a + [x for x in b if x not in a]
    return a

def overlaps(meta):
    bad = []
    for p in (0, 1):
        rs = sorted({tuple(r[:4]) for r in meta.values() if pg(r) == p}, key=lambda r: r[1])
        for i, a in enumerate(rs):
            for b in rs[i + 1:]:
                if b[1] >= a[1] + a[3]: break
                if a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3] and a[2] and a[3] and b[2] and b[3]: bad.append((p, a, b))
    return bad

def verify(res, srcs, owner):
    bad = [k for k in res['meta'] if not same(px(res, k), px(srcs[owner[k]], k))]
    ov = overlaps(res['meta'])
    print(f'{len(res["meta"])} sprites: {len(res["meta"]) - len(bad)} match their source, {len(bad)} differ; {len(ov)} overlapping rects')
    for k in bad[:20]: print('  differs:', k)
    for o in ov[:20]: print('  overlap:', o)
    return not bad and not ov

def main():
    args = sys.argv[1:]
    check = args[0] == '--verify'
    if check: args = args[1:]
    O, T = load(args[0]), load(args[1])
    if check:
        res = dict(meta=parse(open(META_F).read())[0], pages={p: np.array(Image.open(f).convert('RGBA')) for p, f in PAGES.items()})
        owner = {k: 'O' if same(px(res, k), px(O, k)) else 'T' for k in res['meta']}
        sys.exit(0 if verify(res, {'O': O, 'T': T}, owner) else 1)
    B = load(args[2]) if len(args) > 2 else load(subprocess.check_output(['git', 'merge-base', args[0], args[1]]).decode().strip())
    meta = dict(O['meta']); pages = {p: O['pages'][p].copy() for p in (0, 1)}; owner = {k: 'O' for k in meta}
    take, conflicts = [], []
    for k, r in T['meta'].items():
        if k not in O['meta']: take.append(k); continue
        po, pt = px(O, k), px(T, k)
        if same(po, pt): continue
        pb = px(B, k) if k in B['meta'] else None
        if same(pb, po): take.append(k)
        elif same(pb, pt): continue
        else: conflicts.append(k)
    # occupancy of every rect we keep
    def grow(p, h):
        if pages[p].shape[0] < h: pages[p] = np.vstack([pages[p], np.zeros((h - pages[p].shape[0], pages[p].shape[1], 4), np.uint8)])
    occ = {p: np.zeros(pages[p].shape[:2], np.int32) - 1 for p in (0, 1)}
    names = []
    def fit(p, h):
        grow(p, h)
        if occ[p].shape[0] < h: occ[p] = np.vstack([occ[p], np.zeros((h - occ[p].shape[0], occ[p].shape[1]), np.int32) - 1])
    def mark(k):
        r = meta[k]; p = pg(r); x, y, w, h = r[:4]; fit(p, y + h)
        names.append(k); occ[p][y:y + h, x:x + w] = len(names) - 1
    for k in list(meta):
        if k not in take: mark(k)
    moved, row = [], None
    for k in take:
        r = list(T['meta'][k]); p = pg(r); x, y, w, h = r[:4]; img = px(T, k); fit(p, y + h)
        reg = occ[p][y:y + h, x:x + w]
        clash = any(list(meta[names[i]][:4]) != r[:4] or pg(meta[names[i]]) != p for i in set(reg[reg >= 0].tolist()))
        if clash:   # into free rows at the foot of page 2
            if row is None: row = {'y': max(rr[1] + rr[3] for rr in meta.values() if pg(rr) == 1) + 1, 'x': 0, 'h': 0}
            if row['x'] + w > pages[1].shape[1]: row['y'] += row['h'] + 1; row['x'] = 0; row['h'] = 0
            x, y = row['x'], row['y']; row['x'] += w + 1; row['h'] = max(row['h'], h)
            r = [x, y, w, h, r[4], r[5], 1]; p = 1; moved.append(k); fit(p, y + h)
        pages[p][y:y + h, x:x + w] = img
        meta[k] = r; owner[k] = 'T'; mark(k)
    art = union(O['art'] or {}, T['art'] or {})
    lines = []
    for l in O['lines']:
        if l.startswith('export const META = '): l = 'export const META = ' + json.dumps(meta) + ';'
        elif l.startswith('export const HERO_ART = '): l = 'export const HERO_ART = ' + json.dumps(art) + ';'
        lines.append(l)
    open(META_F, 'w').write('\n'.join(lines))
    for p, f in PAGES.items(): Image.fromarray(pages[p]).save(f, optimize=True)
    print(f'theirs: {len(take)} laid ({len(moved)} moved to free rows), {len(conflicts)} changed on both sides (ours kept)')
    for k in moved[:30]: print('  moved:', k)
    for k in conflicts[:30]: print('  both changed:', k)
    res = dict(meta=meta, pages=pages)
    sys.exit(0 if verify(res, {'O': O, 'T': T}, owner) else 1)

main()
