# The people's proportions (iq-m5-137, the user's point 6): measures every figure as the game now draws it, from the
# atlas (assets/atlas.png, src/gfx/atlas-meta.js) with the rows view/rigdata.js PROP cuts taken out, crown to sole
# (hats and helms left out: the bare head and hair), and prints the median height (src/world/rules.js PERSON) and where
# the body's bends fall in people (BODY), before and after the cut. Usage: python3 tools/proportions137.py
import json, re, statistics, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def meta():
    t = open(os.path.join(ROOT, 'src/gfx/atlas-meta.js')).read(); i = t.index('{'); return json.JSONDecoder().raw_decode(t[i:])[0]
M, A = meta(), Image.open(os.path.join(ROOT, 'assets/atlas.png')).convert('RGBA')
rd = open(os.path.join(ROOT, 'src/view/rigdata.js')).read()
CUT = [int(v) for v in re.search(r"PROP = \{on: true, cut: \[([^\]]*)\]", rd).group(1).split(',')]
def figure(names):
    W, H, AX, AY = 60, 60, 30, 46; c = Image.new('RGBA', (W, H))
    for n in names:
        if n not in M: continue
        x, y, w, h, ax, ay = M[n]; c.alpha_composite(A.crop((x, y, x + w, y + h)), (AX - ax, AY - ay))
    rows = [y for y in range(H) if any(c.getpixel((x, y))[3] > 40 for x in range(W))]
    return (AY - rows[0] + 1) if rows else None, AY
def squat(h): top = -(h - 1); return h - sum(1 for c in CUT if c >= top)
heads = [n for n in M if re.match(r'^hk_[a-z]+_(m|f|mj|fl)$', n)][:6]; hair = [n for n in M if re.match(r'^hr_[a-z]+_[a-z]+$', n)][:6]
bodies = [n for n in M if re.match(r'^hb_[a-z]+_unc$', n)]
hs = []
for i, b in enumerate(bodies):
    for j, hk in enumerate(heads): r = figure([hk, hair[(i + j) % len(hair)] if hair else None, b]); hs.append(r[0])
folk = [n for n in M if re.match(r'^(tf|hs|np)_[a-z_]+$', n) and not n.endswith('_c')]
fs = [figure([n])[0] for n in folk]; fs = [h for h in fs if h and h > 18]
before = sorted(hs + fs); after = sorted(squat(h) for h in before)
med_b, med_a = statistics.median(before), statistics.median(after)
print(f'rows cut: {CUT} ({len(CUT)} rows: {sum(1 for c in CUT if c < -9)} of chest and belly, {sum(1 for c in CUT if c >= -9)} of leg)')
print(f'figures measured: {len(before)} (heroes {len(hs)}, townsfolk and household {len(fs)})')
print(f'height crown to sole: before {min(before)} to {max(before)}, median {med_b}; now {min(after)} to {max(after)}, median {med_a}')
print(f'heads tall (a head of seven rows): before {med_b/7:.1f}, now {med_a/7:.1f}')
P0 = 30; P1 = round(P0*med_a/med_b)      # the rules' measure (src/world/rules.js PERSON: crown to sole without the hair's tufts, 30 before)
print(f'PERSON (the rules\' measure): {P0} -> {P1}')
sq = lambda y: y + sum(1 for c in CUT if c > y)
for name, y in [('knee', -4), ('seat (hip)', -9), ('waist', -12), ('chest', -16), ('shoulder', -20), ('eye', -25)]:
    print(f'  {name:11s} {-y/P0:.2f} -> {-sq(y)/P1:.2f} of a person')
