// Many effects on one spot never add up to white (iq-m5-434; the user's photo of a raid at the gate lodge: a plain white patch
// with the fighters lost in it). data: twenty casts and blows in one heap, the newest drawn as ever and the older ones sharing,
// none ever under its least and their light laid as 'screen'; one with room about it, and a few together, untouched; the
// picture's own ways put back after; two struck side by side flash as ever, a dozen share the white. Drawn by view/world.js.
import { F } from './lib.mjs';
const X = await import(new URL('../../src/view/fxbudget.js', import.meta.url)), AREA = 'crowded fights', FILE = 'src/view/fxbudget.js';
class Pic { constructor(){ this._a = 1; this._o = 'source-over'; this.chip = {}; } get globalAlpha(){ return this._a; } set globalAlpha(v){ this._a = v; } get globalCompositeOperation(){ return this._o; } set globalCompositeOperation(v){ this._o = v; } }
/* n effects at one spot and one far off, settled: each one's alpha when it asks for 1, and how its added light is laid */
export function heap(n, g = new Pic()){ const fx = Array.from({length: n}, (_, i) => ({k: i % 2 ? 'swing' : 'skillfx', t: i*.02, x: 5, y: 5})).concat({k: 'skillfx', t: .4, x: 30, y: 30}); let on = false;
  for (let i = 0; i < 40; i++){ X.crowdClose(); on = X.crowdOpen(fx, f => [f.x, f.y], g); } const A = [], O = [];
  for (const f of fx){ if (on) X.crowdNext(f); g.globalAlpha = 1; A.push(g._a); g.globalCompositeOperation = 'lighter'; O.push(g._o); g.globalCompositeOperation = 'source-over'; } if (on) X.crowdClose(); return {on, A, O, g}; }
export function faults(C = X.CROWD){ const o = [], bad = s => o.push(F('error', AREA, s, FILE)), H = heap(24), few = heap(4), far = H.A.pop(), L = Math.min(C.least, 1);
  if (!H.on) return [F('error', AREA, 'two dozen effects on one spot are all laid whole: they add up to white.', FILE)];
  if (H.A[0] < .97) bad(`the newest effect of a heap is dimmed (${H.A[0].toFixed(2)}).`); if (far < .97) bad(`an effect with room about it is dimmed (${far.toFixed(2)}).`);
  if (Math.min(...H.A) < L - .01) bad(`an effect in a heap is drawn under its least (${Math.min(...H.A).toFixed(2)}).`); if (H.A[H.A.length - 1] > .97) bad('the oldest effect of a heap shares nothing.');
  if (H.O.some(q => q !== 'screen')) bad('added light in a heap is still summed: it climbs to white.'); if (few.on) bad('four effects together are dimmed.');
  if (Object.getOwnPropertyDescriptor(H.g, 'globalAlpha') || Object.getOwnPropertyDescriptor(H.g, 'globalCompositeOperation')) bad('the picture is left drawing dimmed after a heap.');
  const run = n => ({foes: [], heroes: Array.from({length: n}, () => ({x: 5, y: 5, anim: {hit: .1}}))}), a = run(2), b = run(12), k2 = X.flashK(a, a.heroes[0], 1), k12 = X.flashK(b, b.heroes[0], 2);
  if (k2 !== 1) bad('two fighters struck side by side no longer flash as they did.'); if (!(k12 < .5 && k12 >= C.flashLeast)) bad(`a dozen struck in one heap each flash ${k12.toFixed(2)}: one white patch, or none seen.`); return o; }
export const canary = () => { const C = X.CROWD, w = C.whole; C.whole = 999; const o = faults(); C.whole = w; return o.length > 0 && !faults().length; };
if (process.argv[1] && process.argv[1].endsWith('crowdfx434.mjs')) console.log(faults().map(f => f.what || f.msg || JSON.stringify(f)).join('\n') || 'a heap never adds up to white', 'canary', canary());
