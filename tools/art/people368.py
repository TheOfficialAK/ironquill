# The north's townsfolk from the user's sheets: the fronts from 09c_townsfolk_front.png, their true backs from
# 10d_townsfolk_back.png (drawn by the user, person for person), laid by northref368.py's method onto the north's own
# looks (src/view/folklook.js northLook): each sheet's people left to right.
# Usage: python3 tools/art/people368.py <dir>   (then tools/art/lay368.py <repo> <dir>)
import sys, os
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from northref368 import take
LOOKS = ['tf_n_woman_a', 'tf_n_herder', 'tf_n_woman_b', 'tf_n_man_b', 'tf_n_elder', 'tf_n_smith', 'tf_n_trapper', 'tf_n_priest', 'tf_n_woman_c', 'tf_n_fisher']
if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True)
    fr, G = take('09c_townsfolk_front', [(n, 'p') for n in LOOKS]); bk, G2 = take('10d_townsfolk_back', [(n + '_bk', 'p') for n in LOOKS])
    print('groups', len(G), len(G2))
    for name, kind, px, box in fr + bk: Image.fromarray(px, 'RGBA').save(os.path.join(od, name + '.png'))
