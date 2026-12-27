"""python3 tools/art/readable447.py [names] [--look out.png]: lays the props of readable447.mjs on the atlas, each in its old
window so nothing else moves (the soft ground shade a sprite carried is kept where the new drawing leaves it bare).
Run after sprites.py has made the atlas afresh."""
import json, os, re, subprocess, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.dirname(os.path.dirname(here)); args = sys.argv[1:]
look = args.pop(args.index('--look') + 1) if '--look' in args else None; args = [a for a in args if a != '--look']
p = subprocess.run(['node', os.path.join(here, 'readable447.mjs')] + args, capture_output=True, text=True)
if p.returncode or not p.stdout: sys.exit(p.stderr)
sys.stderr.write(p.stderr); NEW = json.loads(p.stdout)
META = json.loads(re.search(r'export const META = (\{.*?\});\n', open(os.path.join(repo, 'src', 'gfx', 'atlas-meta.js')).read(), re.S).group(1))
at = os.path.join(repo, 'assets', 'atlas.png'); A = Image.open(at).convert('RGBA'); sheet = Image.new('RGBA', (1500, 260), '#9a8d72'); sx = 6
for n, px in NEW.items():
    x0, y0, w, h = META[n][:4]; s = A.crop((x0, y0, x0 + w, y0 + h)); s.putdata([c if 0 < c[3] < 255 else (0, 0, 0, 0) for c in s.getdata()])
    for x, y, *c in px: s.putpixel((x, y), (*c, 255))
    if look: b = s.resize((w*5, h*5), 0); sheet.paste(b, (sx, 6), b); sx += w*5 + 8
    else: A.paste(s, (x0, y0))
if look: sheet.save(look)
else: A.save(at); print(len(NEW), 'redrawn in place')
