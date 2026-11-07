# Feet that never slide (iq-m5-154): a clip's frames (tools/stride154.cjs) as an animated GIF and a contact sheet of
# every third frame. Usage: python3 tools/stridegif154.py <framedir> <outprefix>
import sys, os
from PIL import Image
d, outp = sys.argv[1], sys.argv[2]
fs = sorted(f for f in os.listdir(d) if f.endswith('.png'))
ims = [Image.open(os.path.join(d, f)).convert('RGB') for f in fs]
if ims:
    ims[0].save(outp + '.gif', save_all=True, append_images=ims[1:], duration=33, loop=0, optimize=False)
    pick = ims[::3][:16]
    w, h = pick[0].size
    cols = 4
    sheet = Image.new('RGB', (w*cols, h*((len(pick) + cols - 1)//cols)), (20, 18, 24))
    for i, im in enumerate(pick):
        sheet.paste(im, ((i % cols)*w, (i//cols)*h))
    sheet.save(outp + '_sheet.png')
