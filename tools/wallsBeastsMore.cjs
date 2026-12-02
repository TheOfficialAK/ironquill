// More great beasts: the drake's, the Ironshell's and Mother Loom's heads on the trophy hall's walls beside Old Bruin's,
// as the game draws them (view/trophy3d.js, in the room's own angle): each on the far (T) wall and the west (L) wall at the
// usual zoom and 2x, and the hall wide. Writes one sheet. Serve the folder first.
// Usage: node tools/wallsBeastsMore.cjs <out.png> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/beastsmore/walls.png', PORT = process.argv[3] || '8873';
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'yard', 'great'];
const LOOKS = (process.argv[4] || 'beast:bear,beast:drake,beast:turtle,beast:spider').split(',');
const KINDS = LOOKS.map(lk => [lk.replace(':', '_'), lk, lk]);
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000});
  const shots = [];
  /* the trophies: the four heads twice over, so each comes to the far wall and the west wall */
  const set = async (order) => p.evaluate(async ({ROOMS, KINDS, order}) => { const q = window.__iq, g = q.guild, HA = await import('/src/sim/hall.js'), R = await import('/src/sim/realm.js'); q.setSpeed(0);
    for (const id of ROOMS) if (HA.ROOMS[id]) g.rooms[id] = Math.min(4, HA.maxTier(id)); g.rooms.trophy = 3; g.realm.rank = 'S'; g.project = null;
    const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 12*D/24; q.advance(1); for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } g.realm.welcomed = true; q.hud.catchUp = null;
    g.trophies = order.map(([b, nm, lk], i) => lk.startsWith('giant:') ? {site: 'giant:x:' + b + i, name: `A giant's head`, grade: 6, day: 20 + i, look: lk, giant: true} : {site: 'beast:' + b + i, name: `The head of ${nm}`, grade: 5, day: 20 + i, look: lk, beast: b}); q.hall.dirty = true;
    q.hud.modal = null; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 800));
    return q.hall.trophySpots().filter(t => t.look && /^(beast|giant):/.test(t.look)).map(t => ({lift: t.lift || 0, look: t.look, wall: Math.abs(t.y % 1 - .04) < .01 ? 'T' : 'L', x: t.x, y: t.y, k: t.k})); }, {ROOMS, KINDS, order});
  const at = async (x, y, z) => { await p.evaluate(async ({x, y, z}) => { const q = window.__iq; q.hall.cam = [x, y]; q.zoom(z, 'hall'); q.setSpeed(1); await new Promise(r => setTimeout(r, 1500)); q.setSpeed(0); await new Promise(r => setTimeout(r, 500)); }, {x, y, z}); return p.screenshot(); };
  await set(KINDS.slice(0, 8));
  const L = await p.evaluate(() => { const r = window.__iq.hall.L.rooms.trophy; return {x: r.x + r.w/2, y: r.y + r.h/2}; });
  shots.push(['the trophy hall', await at(L.x, L.y, 1.1), 0]);
  for (const K of KINDS){ const spots = await set(Array(8).fill(K)); console.log(K[1], JSON.stringify(spots.map(t => [t.k, t.wall, t.x, t.y])));
    for (const w of ['T', 'L']){ const s = spots.find(t => t.wall === w && (w === 'L' || t.k === 'great')) || spots.find(t => t.wall === w); if (!s){ console.log('no spot', K[2], w); continue; }
      const wn = w === 'T' ? 'far' : 'west'; shots.push([`${K[1]} ${wn} 1x`, await at(s.x - (s.lift + (s.k === 'great' ? 22 : 8))/16, s.y - (s.lift + (s.k === 'great' ? 22 : 8))/16, 1), 1]); shots.push([`${K[1]} ${wn} 2x`, await at(s.x - (s.lift + (s.k === 'great' ? 22 : 8))/16, s.y - (s.lift + (s.k === 'great' ? 22 : 8))/16, 2), 2]); } }
  require('fs').writeFileSync('/tmp/wbm.json', JSON.stringify(shots.map(([n, buf, z]) => [n, buf.toString('base64'), z])));
  await b.close();
  require('child_process').execFileSync('python3', ['-c', `
import json, base64, io
from PIL import Image, ImageDraw
S = json.load(open('/tmp/wbm.json')); ims = []
for n, d, z in S:
    im = Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB'); w, h = im.size
    if z == 0: im = im.crop((0, int(h*.22), w, int(h*.78))).resize((240, int(240*h*.56/w)))
    else: cx, cy = w//2, h//2; r = 100; im = im.crop((cx - r, cy - r, cx + r, cy + r)).resize((240, 240), Image.NEAREST)
    ims.append((n, im))
cw, ch = 240, 240; cols = 8; rows = (len(ims) + cols - 1)//cols
out = Image.new('RGB', (cols*(cw + 6), rows*(ch + 22)), (30, 26, 24)); d = ImageDraw.Draw(out)
for i, (n, im) in enumerate(ims):
    x = (i % cols)*(cw + 6); y = (i//cols)*(ch + 22); d.text((x + 4, y + 4), n, fill=(232, 224, 200)); out.paste(im, (x, y + 20))
out.save('${OUT}')
F = [(n, d) for n, d, z in S if n.endswith('far 2x')]
if F:
    st = Image.new('RGB', (8*250, ((len(F) + 7)//8)*272), (30, 26, 24)); d = ImageDraw.Draw(st)
    for i, (n, dd) in enumerate(F):
        im = Image.open(io.BytesIO(base64.b64decode(dd))).convert('RGB'); w, h = im.size; cx, cy = w//2, h//2
        im = im.crop((cx - 118, cy - 50, cx + 82, cy + 150)).resize((246, 246), Image.NEAREST); x, y = (i % 8)*250, (i//8)*272
        d.text((x + 3, y + 4), n.replace(' far 2x', ''), fill=(232, 224, 200)); st.paste(im, (x + 2, y + 22))
    st.save('${OUT}'.replace('.png', '_far2x.png'))`]); console.log('wrote', OUT);
})();
