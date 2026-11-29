# The atlas side of the reference-art redraws (iq-m5-353): the committed atlas read, an old look's box and height, and new
# sprites written in: a name already there with the same box painted in its own slot, any other laid in rows below the
# atlas's foot (every other sprite keeps its pixels and place). Shared by south353.py, people353.py and the rest.
import os, json, re
import numpy as np
from PIL import Image
class Atlas:
    def __init__(self, repo):
        self.repo = repo; self.mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); t = open(self.mp).read()
        m = re.match(r'export const META = (\{.*?\});\n', t, re.S); self.META = json.loads(m.group(1)); self.REST = t[m.end():]
        self.A = Image.open(os.path.join(repo, 'assets', 'atlas.png')).convert('RGBA')
    def get(self, n):
        x, y, w, h, ax, ay = self.META[n]; return self.A.crop((x, y, x + w, y + h)), ax, ay
    def old(self, names):
        """an old look composed: (w, h, ax, ay, opaque height, opaque width)"""
        ns = names.split('+'); x, y, w, h, ax, ay = self.META[ns[0]]; c = Image.new('RGBA', (w, h))
        for n in ns:
            im, AX, AY = self.get(n); c.alpha_composite(im, (ax - AX, ay - AY))
        a = np.asarray(c)[..., 3] > 0; ys = np.where(a.any(1))[0]; xs = np.where(a.any(0))[0]
        return w, h, ax, ay, (ys[-1] - ys[0] + 1) if len(ys) else h - 4, (xs[-1] - xs[0] + 1) if len(xs) else w - 4
    def write(self, OUT):
        META, A = self.META, self.A; pad = 1; Wd = A.width
        new = [n for n in OUT if n not in META or META[n][2:4] != list(OUT[n][0].size)]
        x = 0; y = A.height + pad; rowh = 0; pl = {}
        for n in new:
            im = OUT[n][0]
            if x + im.width + pad > Wd: x = 0; y += rowh + pad; rowh = 0
            pl[n] = [x, y, im.width, im.height, OUT[n][1], OUT[n][2]]; x += im.width + pad; rowh = max(rowh, im.height)
        Hn = y + rowh + 1 if new else A.height; out = Image.new('RGBA', (Wd, max(A.height, Hn)), (0, 0, 0, 0)); out.paste(A, (0, 0))
        for n, (im, ax, ay) in OUT.items():
            if n in pl:
                if n in META: out.paste(Image.new('RGBA', tuple(META[n][2:4])), tuple(META[n][:2]))
                out.paste(im, tuple(pl[n][:2])); META[n] = pl[n]
            else:
                X, Y, w, h = META[n][:4]; out.paste(Image.new('RGBA', (w, h)), (X, Y)); out.paste(im, (X, Y)); META[n][4] = ax; META[n][5] = ay
        out.save(os.path.join(self.repo, 'assets', 'atlas.png')); open(self.mp, 'w').write('export const META = ' + json.dumps(META) + ';\n' + self.REST)
        self.A = out; return len(OUT) - len(new), len(new), out.size
def dry(OUT, path, per=12):
    ims = [OUT[n][0] for n in OUT]; cw = max(i.width for i in ims) + 2; ch = max(i.height for i in ims) + 2
    rows = (len(ims) + per - 1)//per; sh = Image.new('RGBA', (cw*per, ch*rows), (90, 100, 80, 255))
    for j, im in enumerate(ims): sh.alpha_composite(im, ((j % per)*cw, (j//per)*ch + ch - 2 - im.height))
    sh.resize((sh.width*4, sh.height*4), Image.NEAREST).save(path)
