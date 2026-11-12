"""Contact sheets of every lasting place's inn, tavern and market, before and after (iq-m5-269), from the shots
tools/shots269.cjs takes (prefixes 'before' and 'after'): outside.png (each inn and tavern from the street), inside.png
(peeked into) and market.png. Each tile is the phone's screen below its header and above the tab bar, at 0.6 of its size.
Usage: python3 tools/sheet269.py <dir>"""
import os, sys
from PIL import Image, ImageDraw

D = sys.argv[1] if len(sys.argv) > 1 else 'docs/shots/towns268'
PLACES = ['town', 'highmoor', 'saltmere', 'cinderhold', 'hrimgard', 'reedmarsh', 'millbrook', 'thornby', 'fenwick', 'ashby', 'coldwater', 'gullhaven', 'varrowmill', 'ashcombe', 'morrandt', 'cragfoot', 'fernhythe']
TW, TH, LAB = 241, 372, 16

def tile(name):
    p = os.path.join(D, name)
    if not os.path.exists(p): return None
    im = Image.open(p).convert('RGB'); w, h = im.size
    return im.crop((0, 180, w, 800)).resize((TW, TH), Image.BOX)

def sheet(out, cols):
    rows = [pl for pl in PLACES if any(os.path.exists(os.path.join(D, f'{pre}-{pl}-{v}.png')) for pre, v, _ in cols)]
    W, H = 90 + len(cols) * (TW + 4), LAB + len(rows) * (TH + 4)
    S = Image.new('RGB', (W, H), (24, 22, 30)); g = ImageDraw.Draw(S)
    for i, (_, _, lab) in enumerate(cols): g.text((90 + i * (TW + 4) + 4, 2), lab, fill=(240, 220, 160))
    for r, pl in enumerate(rows):
        y = LAB + r * (TH + 4); g.text((4, y + TH // 2), pl, fill=(230, 230, 230))
        for i, (pre, v, _) in enumerate(cols):
            t = tile(f'{pre}-{pl}-{v}.png')
            if t: S.paste(t, (90 + i * (TW + 4), y))
    S.save(os.path.join(D, out)); print(out, S.size)

sheet('outside.png', [('before', 'inn-out', 'INN before'), ('after', 'inn-out', 'INN after'), ('before', 'tavern-out', 'TAVERN before'), ('after', 'tavern-out', 'TAVERN after')])
sheet('inside.png', [('before', 'inn-in', 'INN peeked, before'), ('after', 'inn-in', 'INN peeked, after'), ('before', 'tavern-in', 'TAVERN peeked, before'), ('after', 'tavern-in', 'TAVERN peeked, after')])
sheet('market.png', [('before', 'market', 'MARKET before'), ('after', 'market', 'MARKET after')])
