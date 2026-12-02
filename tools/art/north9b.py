# N9b, the north's seven families, a second art pass (2 Dec; the main session: "judge flatness yourself ... redo the ten
# worst at the user's standard (depth, banded light, coloured outline)"). The ten that read flattest by the light across
# their body (tools: the light's fall from the upper left over the interior, its correlation near nothing) are given
# volume: each figure's own silhouette raised as a dome (its distance from the edge), its normals lit from the upper left
# and high, the result banded into steps (a warm lit band, the colour itself, a cool shade, a deeper cool core shadow at
# the far edge and the feet, never black), each pixel moved along its own hue; the coloured outline, the glows (bright and
# saturated: eyes, cores, shard light) and the back's darker middle kept. In place in the committed atlas, the same box
# and anchor, front and back. Run once (a second run would light twice), after tools/art/northref368.py in a rebuild.
#   python3 tools/art/north9b.py <repo> [--sheet <before-after.png>]
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
TEN = ['mb_moon_were_x', 'mb_fin_body2', 'mb_moon_were', 'mg_gaunt_jarl', 'mq_moon_wolf', 'mb_fin_body_x', 'mb_shard_plate_x', 'mgq_moon_greymother', 'mb_shard_plate', 'mq_shard_hound']
WARM, COOL, CORE = np.array([255, 240, 214.]), np.array([40, 34, 70.]), np.array([22, 18, 40.])
LIGHT = np.array([-.55, -.62, .56]); LIGHT /= np.linalg.norm(LIGHT)

def dist_in(mask):
    """each body pixel's distance (steps) to the nearest pixel outside it, by repeated erosion"""
    d = np.zeros(mask.shape); cur = mask.copy(); k = 0
    while cur.any():
        k += 1; d[cur] = k
        n = cur.copy(); n[1:] &= cur[:-1]; n[:-1] &= cur[1:]; n[:, 1:] &= cur[:, :-1]; n[:, :-1] &= cur[:, 1:]; cur = n
    return d

def relight(a):
    """a figure's RGBA array relit in place; returns it"""
    rgb = a[..., :3].astype(float); al = a[..., 3] > 200; H, W = al.shape
    inn = al.copy(); inn[1:] &= al[:-1]; inn[:-1] &= al[1:]; inn[:, 1:] &= al[:, :-1]; inn[:, :-1] &= al[:, 1:]      # (the outline kept as drawn)
    mx, mn = rgb.max(2), rgb.min(2); glow = (mx > 200) & ((mx - mn) > 90)                                          # (eyes, cores and shard light keep their own)
    d = dist_in(al); R = max(2., np.percentile(d[al], 90)); h = np.sqrt(np.clip(d/R, 0, 1))                        # the body raised as a dome
    gy, gx = np.gradient(h); nz = np.full(h.shape, .9); n = np.stack([-gx*3.2, -gy*3.2, nz], 2); n /= np.linalg.norm(n, axis=2, keepdims=True)
    ys = (np.arange(H)[:, None]/H)*np.ones((1, W)); l = n @ LIGHT - .35*np.clip(ys - .62, 0, 1)/.38                  # the light, and the foot in shade
    ok = inn & ~glow
    band = np.select([l > .82, l > .64, l > .44], [1, 0, -1], -2)                                                   # four steps: lit, its colour, shade, core shadow
    out = rgb.copy()
    for b, (t, k) in {1: (WARM, .34), -1: (COOL, .30), -2: (CORE, .48)}.items():
        m = ok & (band == b); out[m] = rgb[m] + (t - rgb[m])*k
    a[..., :3] = np.clip(np.round(out), 0, 255).astype(np.uint8); return a

def main():
    repo = os.path.abspath(sys.argv[1]); sheet = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
    text = open(os.path.join(repo, 'src', 'gfx', 'atlas-meta.js')).read(); META = json.loads(re.search(r'export const META = (\{.*?\});\n', text, re.S).group(1))
    paths = [os.path.join(repo, 'assets', 'atlas.png'), os.path.join(repo, 'assets', 'atlas2.png')]; pages = [np.array(Image.open(p).convert('RGBA')) for p in paths]; pairs = []
    for name in TEN:
        for nm in (name, name + '_bk'):
            if nm not in META: continue
            m = META[nm]; sx, sy, w, h = m[:4]; P = pages[1 if len(m) > 6 and m[6] == 1 else 0]
            before = P[sy:sy + h, sx:sx + w].copy(); P[sy:sy + h, sx:sx + w] = relight(before.copy())
            if nm == name: pairs.append((nm, before, P[sy:sy + h, sx:sx + w].copy()))
    for p, a in zip(paths, pages): Image.fromarray(a).save(p, optimize=True)
    print('relit', len(pairs), 'figures and their backs')
    if sheet:
        S = 3; cw = max(b.shape[1] for _, b, _ in pairs)*S*2 + 30; ch = max(b.shape[0] for _, b, _ in pairs)*S + 24; C = 2
        im = Image.new('RGB', (cw*C, ch*((len(pairs) + C - 1)//C)), (95, 106, 76)); dr = ImageDraw.Draw(im)
        for i, (nm, b, a) in enumerate(pairs):
            x, y = (i % C)*cw, (i//C)*ch; dr.text((x + 4, y + 4), nm + '   before | after', fill=(240, 232, 212))
            for j, arr in enumerate((b, a)):
                s = Image.fromarray(arr).resize((arr.shape[1]*S, arr.shape[0]*S), Image.NEAREST); im.paste(s, (x + 6 + j*(arr.shape[1]*S + 12), y + 20), s)
        im.save(sheet)

if __name__ == '__main__': main()
