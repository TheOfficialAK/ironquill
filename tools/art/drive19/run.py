import sys, json, os, time
S = os.path.dirname(os.path.abspath(__file__)); T0 = time.time()
exec(open(S + '/base.py').read())
before = set(SPR)
exec(open(sys.argv[1]).read())
out = sys.argv[2]; os.makedirs(out, exist_ok=True); anc = {}
for n in SPR:
    if n in before: continue
    im, ax, ay = SPR[n]; im.save(out + '/' + n + '.png'); anc[n] = [ax, ay]
json.dump(anc, open(out + '/anchors.json', 'w'))
# the existing types too, for the sheet's comparison
ref = out + '_ref'; os.makedirs(ref, exist_ok=True); ra = {}
for n in before:
    if n.startswith(('hb_', 'hh_', 'hgl_', 'hbt_', 'hk_', 'hr_')): SPR[n][0].save(ref + '/' + n + '.png'); ra[n] = [SPR[n][1], SPR[n][2]]
json.dump(ra, open(ref + '/anchors.json', 'w'))
print(len(anc), 'new', round(time.time() - T0), 's')
