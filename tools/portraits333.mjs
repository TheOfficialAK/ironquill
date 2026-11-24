// The four founders' busts drawn from their worn gear (iq-m5-333): each in three kits (the plain kit they start with, a
// mid-road kit of rare and epic pieces, a late kit of legendaries with a set and their path), facing right and left, at
// four times their size. node tools/portraits333.mjs <out.png> [scale]. Node only (the atlas's names, no drawing).
import { writeFileSync } from 'node:fs';
globalThis.Image = globalThis.Image || class { set src(v){} }; globalThis.document = globalThis.document || {createElement: () => ({getContext: () => ({})})};
const { png } = await import('./bustsheet192.mjs');
const { paintBust, BUST_W, BUST_H } = await import('../src/view/bustrig.js');
const { heroSpec } = await import('../src/view/portrait.js');
const { gearLayers } = await import('../src/view/gearart.js');
const { starterKit, makeItem, makeSetPiece, SLOTS } = await import('../src/sim/items.js');
const { SETS } = await import('../src/sim/setdata.js');
const { SUBS_OF } = await import('../src/sim/subclasses.js');
const { rng } = await import('../src/sim/rng.js');
const FOUNDERS = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
const KIT = {paladin: {weapon: 'mace', off: 'shield', arm: 'plate'}, ranger: {weapon: 'bow', off: 'quiver', arm: 'leather'}, mage: {weapon: 'staff', off: 'tome', arm: 'cloth'}, berserker: {weapon: 'axe', off: 'hatchet', arm: 'leather'}};
function kitOf(cls, stage, r){ if (stage === 0) return starterKit(r, cls, 5); const K = KIT[cls], g = {}, rar = stage === 1 ? ['rar', 'epi'] : ['leg', 'anc'];
  for (const slot of SLOTS){ const want = {slot, kind: slot === 'weapon' ? K.weapon : slot === 'offhand' ? K.off : ['helm', 'chest', 'gloves', 'boots'].includes(slot) ? K.arm : slot === 'ring2' ? 'ring' : slot};
    g[slot] = makeItem(r, stage === 1 ? 40 : 80, 0, rar[(slot.length + stage) % 2], want); }
  if (stage === 2){ const TY = {paladin: 'front', ranger: 'hunter', mage: 'caster', berserker: 'slayer'}[cls], S = Object.entries(SETS).find(([id, s]) => s.type === TY) || Object.entries(SETS)[0];
    if (S) S[1].pieces.forEach(([slot], p) => { if (['helm', 'chest', 'gloves', 'boots'].includes(slot) || !g[slot] || p < 4) g[slot] = makeSetPiece(r, 80, 0, S[0], p, K.arm); }); }
  return g; }
const out = process.argv[2] || 'portraits.png', Z = +process.argv[3] || 4, pad = 3, cw = BUST_W + pad, ch = BUST_H + pad, cols = 6;
const W = cols*cw*Z, H = FOUNDERS.length*ch*Z, img = new Uint8ClampedArray(W*H*4); for (let i = 0; i < W*H; i++){ img[i*4] = 40; img[i*4 + 1] = 36; img[i*4 + 2] = 54; img[i*4 + 3] = 255; }
FOUNDERS.forEach(([name, cls], row) => { for (let stage = 0; stage < 3; stage++){ const r = rng(1000 + row*7 + stage), h = {name, cls, lv: [5, 40, 80][stage], gear: kitOf(cls, stage, r), sub: stage === 2 ? (SUBS_OF[cls] || [])[0] : null};
  const spec = heroSpec(h, gearLayers(h));
  for (const dir of [1, -1]){ const B = paintBust(spec, {dir}), c = stage*2 + (dir < 0 ? 1 : 0);
    for (let y = 0; y < BUST_H; y++) for (let x = 0; x < BUST_W; x++){ const j = (y*BUST_W + x)*4, al = B.d[j + 3]/255; if (!al) continue;
      for (let a = 0; a < Z; a++) for (let b = 0; b < Z; b++){ const i = (((row*ch + y)*Z + a)*W + (c*cw + x)*Z + b)*4; img[i] = img[i]*(1 - al) + B.d[j]*al; img[i + 1] = img[i + 1]*(1 - al) + B.d[j + 1]*al; img[i + 2] = img[i + 2]*(1 - al) + B.d[j + 2]*al; } } } } });
writeFileSync(out, png(W, H, img)); console.log('wrote', out, W + 'x' + H);
