# Home-screen icon: the Ironquill crest. A crimson guild shield, an iron-nibbed quill crossed with a sword, torchlight behind.
# Drawn at 64x64 pixels and scaled by whole numbers so it stays crisp.
from PIL import Image, ImageDraw
import math, random
N = 64
im = Image.new('RGBA', (N, N)); px = im.load()
# background: dark slate with a warm glow low in the middle
for y in range(N):
    for x in range(N):
        d = math.hypot(x - 32, y - 36) / 40
        warm = max(0, 1 - math.hypot(x - 32, y - 44) / 30)
        r = int(26 + 30*(1 - d) + 60*warm); g = int(20 + 18*(1 - d) + 26*warm); b = int(36 + 30*(1 - d) + 6*warm)
        px[x, y] = (min(255, r), min(255, g), min(255, b), 255)
# a few embers
rnd = random.Random(7)
for k in range(14):
    x, y = rnd.randint(6, 57), rnd.randint(30, 60); c = rnd.choice([(255, 196, 90), (255, 140, 60), (255, 230, 160)])
    px[x, y] = c + (255,)
d = ImageDraw.Draw(im)
OUT = (34, 20, 16, 255)
def line(p0, p1, col, w=1):
    d.line([p0, p1], fill=col, width=w)
# sword behind the shield, bottom-left to top-right
for o, col in ((-1, OUT), (1, OUT)):
    line((13 + o, 51), (49 + o, 15), col, 3)
line((13, 51), (49, 15), (214, 222, 236, 255), 2); line((14, 51), (50, 15), (146, 157, 175, 255), 1)
line((49, 15), (52, 12), (240, 246, 255, 255), 1)
d.rectangle([9, 50, 15, 52], fill=OUT); line((10, 51), (15, 51), (216, 170, 62, 255)); line((8, 55), (11, 52), (106, 70, 40, 255), 2); px[7, 56] = (248, 204, 80, 255)
# shield
shield = [(19, 15), (45, 15), (45, 34), (32, 50), (19, 34)]
d.polygon([(x - 1, y - 1) for x, y in shield[:2]] + [(46, 34), (32, 52), (18, 34)], fill=OUT)
d.polygon(shield, fill=(176, 42, 52, 255))
for y in range(15, 51):
    for x in range(19, 46):
        if px[x, y][:3] == (176, 42, 52):
            t = (x - 19) / 26
            if x < 23 or y < 19: px[x, y] = (214, 76, 78, 255)
            elif t > .78 or y > 40: px[x, y] = (128, 26, 40, 255)
# gold rim
rim = (240, 196, 80, 255); dark_rim = (176, 124, 40, 255)
for (a, b) in zip(shield, shield[1:] + shield[:1]): line(a, b, rim, 1)
line((45, 16), (45, 34), dark_rim); line((45, 34), (32, 50), dark_rim)
# chevron on the shield
for i in range(9):
    px[24 + i, 29 - i // 2] = (240, 196, 80, 255); px[40 - i, 29 - i // 2] = (240, 196, 80, 255)
    px[24 + i, 30 - i // 2] = (150, 104, 30, 255); px[40 - i, 30 - i // 2] = (150, 104, 30, 255)
# the quill in front: a full feather top-left, an iron nib bottom-right
ax0, ay0, ax1, ay1 = 11.0, 9.0, 47.0, 47.0
L = math.hypot(ax1 - ax0, ay1 - ay0); ux, uy = (ax1 - ax0)/L, (ay1 - ay0)/L; nx, ny = -uy, ux
left, right = [], []
for i in range(0, 31):
    t = i / 30 * 0.68
    w = 7.5 * math.sin(math.pi * min(1, t / 0.68)) ** 0.8
    cx, cy = ax0 + ux*L*t, ay0 + uy*L*t
    left.append((cx + nx*w*1.0, cy + ny*w*1.0)); right.append((cx - nx*w*0.75, cy - ny*w*0.75))
d.polygon([(x + .6, y + .6) for x, y in left + right[::-1]], fill=OUT)
d.polygon(left + [(ax0 + ux*L*.68, ay0 + uy*L*.68)] + [(ax0, ay0)], fill=(255, 250, 236, 255))
d.polygon(right + [(ax0 + ux*L*.68, ay0 + uy*L*.68)] + [(ax0, ay0)], fill=(206, 196, 172, 255))
for i in range(3, 28, 3):
    t = i / 30 * 0.68; cx, cy = ax0 + ux*L*t, ay0 + uy*L*t
    d.line([(cx, cy), (cx + nx*4 - ux*2, cy + ny*4 - uy*2)], fill=(222, 214, 196, 255))
line((ax0, ay0), (ax0 + ux*L*.72, ay0 + uy*L*.72), (186, 172, 140, 255))
line((ax0 + ux*L*.72, ay0 + uy*L*.72), (ax1, ay1), (120, 128, 144, 255), 2)
line((ax0 + ux*L*.72 + 1, ay0 + uy*L*.72), (ax1 + 1, ay1), OUT, 1)
px[48, 48] = (230, 236, 248, 255); px[49, 49] = (255, 210, 120, 255)
# outline pass for crisp edges against the background
src = im.copy(); sp = src.load()
def lum(c): return c[0]*.3 + c[1]*.59 + c[2]*.11
for y in range(1, N - 1):
    for x in range(1, N - 1):
        c = sp[x, y]
        if lum(c) > 150 and c[:3] not in ((236, 230, 216), (255, 252, 240), (214, 206, 186), (214, 222, 236)): continue
for size, name in ((512, 'icon-512.png'), (192, 'icon-192.png')):
    im.resize((size, size), Image.NEAREST).save('/home/claude/ironquill/icons/' + name)
big = im.resize((192, 192), Image.NEAREST); big.crop((6, 6, 186, 186)).save('/home/claude/ironquill/icons/apple-touch-icon.png')
# maskable: same art on a slightly larger field so the crest sits inside the safe zone
m = Image.new('RGBA', (80, 80)); m.paste(im.resize((64, 64)), (8, 8))
mp = m.load(); bg = px[2, 2]
for y in range(80):
    for x in range(80):
        if mp[x, y][3] == 0: mp[x, y] = bg
m.resize((560, 560), Image.NEAREST).resize((512, 512), Image.NEAREST).save('/home/claude/ironquill/icons/icon-maskable-512.png')
im.resize((256, 256), Image.NEAREST).save('/tmp/claude-0/-home-claude/b90e531d-981e-5b34-a149-42d3a1b51202/scratchpad/icon_preview.png')
