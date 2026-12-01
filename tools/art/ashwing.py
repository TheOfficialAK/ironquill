"""Ashgrave's wing spread wide (the user's sheet docs/art/war/ash_flight.png, its left wing) for the war's rig when he rears,
roars, takes off and lands: cut from the sheet, keyed, brought to the war's pixels (about native: the wing about as long as
his body, so the span reads over 40 tiles) with the war art's own ramps and outline. Writes assets/war_wing.png and prints
its pivot (where it meets his shoulder). Run: python3 tools/art/ashwing.py"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from PIL import Image
import war_art as W
a = W.keyed('ash_flight.png')
H, Wd = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:Wd]
keep = (xx < 600) & (yy < 660) & ~((yy > 470) & (xx > 520 - (yy - 500)*.66))      # the left wing to its root, never the tail running down beside it
a[..., 3] = np.where(keep, a[..., 3], 0)
al = a[..., 3] > 0; ys, xs = np.where(al); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
TARGET = 560      # its span in the war's pixels (the rig's body is about 590 long)
w0 = box[2] - box[0]; k = TARGET/w0; h = round((box[3] - box[1])*k)
im = W.make(a, box, h)
root = (598 - box[0], 300 - box[1])      # the shoulder on the sheet
print('wing', im.size, 'scale', round(k, 3), 'pivot', [round(root[0]*k + 1, 1), round(root[1]*k + 1, 1)])
im.save(os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'war_wing.png'), optimize=True)
# and the whole flight sheet at its own pixels, wings tip to tip over forty tiles (about 1300 war pixels with ASH_K)
f = W.keyed('ash_flight.png'); al = f[..., 3] > 0; ys, xs = np.where(al); fb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
FW = 1170; kf = FW/(fb[2] - fb[0]); fl = W.make(f, fb, round((fb[3] - fb[1])*kf))
print('flight', fl.size, 'scale', round(kf, 3))
fl.save(os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'war_flight.png'), optimize=True)
