# The great beasts' before and after shots side by side (iq-m5-333b): from tools/shots333b.cjs's shots, each row the
# beast before (main's art), after, and after from behind, cropped round the camera's centre where the beast stands.
# Usage: python3 tools/art/pairs333b.py <shot dir> <out.png>
import os, sys
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
names = ['beast_' + k for k in ('thornback', 'greymaw', 'mirecoil', 'rimehorn', 'gryphon', 'wealdfather', 'behemoth', 'dragon')] + ['giant_' + k for k in ('undead', 'cultist', 'giant', 'sylvan', 'construct', 'brood')]
box = (130, 380, 674, 1060); cw, ch = (box[2] - box[0])//2, (box[3] - box[1])//2
S = Image.new('RGB', (cw*3 + 8, (ch + 4)*len(names)), (20, 18, 24)); g = ImageDraw.Draw(S)
for r, n in enumerate(names):
    for c, f in enumerate(('before_' + n, 'after_' + n, 'after_' + n + '_back')):
        p = os.path.join(d, f + '.png')
        if os.path.exists(p): S.paste(Image.open(p).convert('RGB').crop(box).resize((cw, ch), Image.LANCZOS), (c*(cw + 4), r*(ch + 4)))
        g.text((c*(cw + 4) + 4, r*(ch + 4) + 2), f, fill=(255, 250, 220))
S.save(out); print(out, S.size)
