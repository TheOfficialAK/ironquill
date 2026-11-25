// The portrait contact sheet (iq-m5-334h): the four founders in their kits, recruits, townsfolk and keepers, each in a
// few expressions and both facings, drawn at the size the hero page shows them. Takes the root of a tree, so the same
// sheet is drawn from an older checkout for a before and after:
// node tools/portraits334h.mjs <out.png> [root of the tree, default this one] [scale, default 3]
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
globalThis.Image = globalThis.Image || class { set src(v){} }; globalThis.document = globalThis.document || {createElement: () => ({getContext: () => ({})})};
const ROOT = resolve(process.argv[3] || '.'), Z = +process.argv[4] || 3, imp = p => import(pathToFileURL(resolve(ROOT, p)).href);
const { png } = await import('./bustsheet192.mjs');
const R = await imp('src/view/bustrig.js'), P = await imp('src/view/portrait.js'), GA = await imp('src/view/gearart.js'), I = await imp('src/sim/items.js'), RG = await imp('src/sim/rng.js');
const HL = await imp('src/view/herolook.js');
/* every bust at the hero page's size: this tree's 64 x 72, an older tree's 32 x 36 shown twice over, so both sit alike */
const CW = 64, CH = 72, up = R.BUST_W < CW ? CW/R.BUST_W : 1;
const hero = (name, cls, lv, rar) => { const r = RG.rng(name.length*31 + lv), g = rar ? {} : I.starterKit(r, cls, 5);
  if (rar) for (const slot of I.SLOTS) g[slot] = I.makeItem(r, lv, 0, rar, {slot}); const h = {name, cls, lv, gear: g}; return P.heroSpec(h, GA.gearLayers ? GA.gearLayers(h) : []); };
const ROWS = [
  ['Brann', hero('Brann', 'paladin', 5)], ['Wren', hero('Wren', 'ranger', 5)], ['Odrin', hero('Odrin', 'mage', 5)], ['Brynja', hero('Brynja', 'berserker', 5)],
  ['Wren late', hero('Wren', 'ranger', 80, 'leg')], ['Brann late', hero('Brann', 'paladin', 80, 'epi')],
  ['Hesta Marl', hero('Hesta Marl', 'cleric', 20)], ['Tobin Ashe', hero('Tobin Ashe', 'rogue', 20)], ['Kestrel Vane', hero('Kestrel Vane', 'warlock', 20)], ['Garrick Hode', hero('Garrick Hode', 'knight', 20, 'rar')], ['Linnet Fay', hero('Linnet Fay', 'bard', 20)],
  ['keeper', P.folkSpec({id: 'k1', name: 'Osric Dale', role: 'merchant'})], ['barmaid', P.folkSpec({id: 'k2', name: 'Maren Holt', role: 'barmaid'})], ['smith', P.folkSpec({id: 'k3', name: 'Ulf Brask', role: 'smith'})],
  ['priest', P.folkSpec({id: 'k4', name: 'Agnes Wold', role: 'priest'})], ['guard', P.folkSpec({id: 'k5', name: 'Piet Crane', role: 'guard'})], ['elder', P.folkSpec({id: 'k6', name: 'Old Fenn', role: 'elder'})], ['child', P.folkSpec({id: 'k7', name: 'Tam Reed', role: 'child'})]];
const FR = [{expr: 'neutral'}, {expr: 'smile'}, {expr: 'worried'}, {expr: 'angry'}, {expr: 'surprised'}, {open: 1}, {dir: -1}];
const pad = 4, cols = FR.length*3, cw = CW + pad, ch = CH + pad, rows = Math.ceil(ROWS.length/3), W = cols*cw*Z, H = rows*ch*Z, img = new Uint8ClampedArray(W*H*4);
for (let i = 0; i < W*H; i++){ img[i*4] = 46; img[i*4 + 1] = 42; img[i*4 + 2] = 60; img[i*4 + 3] = 255; }
ROWS.forEach(([nm, spec], k) => { const row = Math.floor(k/3), c0 = (k % 3)*FR.length;
  FR.forEach((f, c) => { const B = R.paintBust(spec, f), bw = R.BUST_W, bh = R.BUST_H;
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++){ const sx = Math.floor(x/up), sy = Math.floor(y/up); if (sx >= bw || sy >= bh) continue; const j = (sy*bw + sx)*4, al = B.d[j + 3]/255; if (!al) continue;
      for (let a = 0; a < Z; a++) for (let b = 0; b < Z; b++){ const i = (((row*ch + y)*Z + a)*W + ((c0 + c)*cw + x)*Z + b)*4; img[i] = img[i]*(1 - al) + B.d[j]*al; img[i + 1] = img[i + 1]*(1 - al) + B.d[j + 1]*al; img[i + 2] = img[i + 2]*(1 - al) + B.d[j + 2]*al; } } }); });
writeFileSync(process.argv[2] || 'portraits.png', png(W, H, img)); console.log('wrote', process.argv[2], W + 'x' + H, ROWS.length, 'people');
