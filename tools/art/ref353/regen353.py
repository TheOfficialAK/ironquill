# Regenerate named sprites from the art pipeline (sprites.py, run from a scratch copy up to its packing, as append350.py
# does) and write them into the committed atlas: in their own slots where the box is the same, else appended (iq-m5-353).
#   python3 tools/art/ref353/regen353.py <repo> <regex of names> [--dry <sheet.png>]
import os, re, sys, shutil, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from patch import Atlas, dry
repo = os.path.abspath(sys.argv[1]); pat = re.compile(sys.argv[2]); DRY = sys.argv[4] if len(sys.argv) > 4 and sys.argv[3] == '--dry' else None
work = tempfile.mkdtemp(prefix='regen353_'); art = os.path.join(work, 'tools', 'art'); shutil.copytree(os.path.join(repo, 'tools', 'art'), art)
os.makedirs(os.path.join(work, 'assets'), exist_ok=True); os.makedirs(os.path.join(work, 'src', 'gfx'), exist_ok=True)
for f in os.listdir(art):
    if f.endswith('.py'):
        p = os.path.join(art, f); t = open(p).read()
        if '/home/claude/ironquill' in t: open(p, 'w').write(t.replace('/home/claude/ironquill', work))
src = open(os.path.join(art, 'sprites.py')).read(); cut = src.index('# ------------------------------------------------------------------ pack the atlas')
os.chdir(art); G = {'__name__': 'sprites_regen'}; exec(compile(src[:cut], os.path.join(art, 'sprites.py'), 'exec'), G); SPR = G['SPR']
OUT = {n: SPR[n] for n in SPR if pat.search(n)}; print('names', len(OUT))
shutil.rmtree(work)
if DRY: dry(OUT, DRY, 16); sys.exit()
print('in place, appended, atlas:', Atlas(repo).write(OUT))
