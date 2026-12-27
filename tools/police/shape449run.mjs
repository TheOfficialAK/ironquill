// The scene for skillfx98.mjs's "a figure in one colour" (449), in a process of its own (canvaslite.mjs sets the canvas's
// globals): well dressed heroes of every calling as an afterimage or a Phantom's images draw them, added light on a dark
// floor, both ways they face. No pixel may take more light than one laying gives, and the figure must be the
// same shape as its layers. Prints JSON. Arguments: the checkout to read (this one)
import './canvaslite.mjs';
const R = process.argv[2] && process.argv[2] !== '.' ? 'file://' + process.argv[2] + '/' : new URL('../../', import.meta.url).href;
const D = await import(R + 'src/gfx/draw.js'); await D.ready; const GA = await import(R + 'src/view/gearart.js'), FF = await import(R + 'src/view/skillfx.js'), C = await import(R + 'src/sim/classes.js'), IT = await import(R + 'src/sim/items.js'), RNG = await import(R + 'src/sim/rng.js');
const S = 160, COL = [200, 150, 255], A = .42, bad = []; let n = 0, most = 0;
const page = () => { const c = new globalThis.Canvas(); c.width = c.height = S; return c; };
for (const cls of Object.keys(C.CLASSES)) for (const fc of [1, -1]){ const h = {id: n, name: 'Wren', cls, lv: 60, facing: fc, x: 0, y: 0, gear: {}}, r = RNG.rng(41 + n); for (const slot of IT.SLOTS){ if (/ring|amulet|neck/.test(slot)) continue; for (let k = 0; k < 60 && !h.gear[slot]; k++){ const it = IT.makeItem(r, 60, 5, 'leg', {slot}); if (IT.canUse(cls, it)) h.gear[slot] = it; } }
  const L = GA.gearLayers(h), own = page(), q = own.getContext('2d'); for (const l of L) D.spr(q, l, 80, 120, fc < 0, 1);
  const c = page(), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, S, S); FF.figureIn(g, h, 80, 120, COL.join(), A);
  let top = 0, off = 0, px = 0; for (let i = 0; i < S*S; i++){ const v = Math.max(c.data[i*4], c.data[i*4 + 1], c.data[i*4 + 2]) - 255*A; if (c.data[i*4 + 2] > 0) px++; if (v > top) top = v; if ((own.data[i*4 + 3] > 200) && !c.data[i*4 + 2]) off++; }
  n++; most = Math.max(most, L.length); if (top > 2 || off > 0 || px < 80) bad.push([cls, fc, Math.round(top), off, px, L.length]); }
console.log(JSON.stringify({n, most, bad}));
