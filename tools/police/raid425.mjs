// the raid faults (Alastair, 23 Dec: "Fix both raid faults"), held on the game's own code without a browser:
//   numbers  in a raid's crowd every damage number, heal and word starts by its own fighter, never under its chest
//            (view/floatnums.js stackUp, STACK.low; they stood up to 833 px below), and few start on top of another
//   ground   a raid's dark cover lifts only on ground painted whole: no plain stand-in drawn on the frame after it, and
//            the cover is not held long (view/world.js GROUND_425; the cover's rule main.js warm)
// Its canary (canary()): the old line-under-the-lowest rule, and a cover lifted after two frames, must both be caught.
import { F, ROOT } from './lib.mjs';
const A = 'a raid\'s numbers and ground (iq-m5-425)', LIM = {meet: .25, cover: 200};
/* a crowd of fighters a pace apart, blows and heals falling among them for ten seconds */
export function crowd(place, riseOf){ let s = 4242; const r = () => (s = (s*48271) % 2147483647)/2147483647, U = Array.from({length: 40}, () => [r()*7, r()*7]), nums = []; let low = 0, meet = 0, n = 0;
  for (let t = 0; t < 10; t += .05){ for (const m of nums) m.t += .05; for (let i = nums.length; i--;) if (nums[i].t > .9) nums.splice(i, 1);
    for (let k = 0; k < 2; k++){ const [x, y] = U[Math.floor(r()*40)], big = r() < .15, m = {x, y, t: 0, n: 20 + Math.floor(r()*900), dmg: true, tier: big ? 'big' : 'mid', dx: (r() - .5)*8, dy: r()*6}; place(nums, m); nums.push(m); n++; low = Math.min(low, m.dy);
      if (nums.some(o => o !== m && Math.abs((o.x - o.y)*16 + (o.dx || 0) - (x - y)*16 - (m.dx || 0)) < 8 && Math.abs((o.x + o.y)*8 - riseOf(o) - (x + y)*8 + riseOf(m)) < 6)) meet++; } }
  return {low, meet: meet/n}; }
const OLD = (nums, m) => { let lo = null; for (const o of nums) if (Math.abs(o.x - m.x) + Math.abs(o.y - m.y) < 2.5 && o.t < .6) lo = Math.min(lo == null ? 1e9 : lo, (o.dy || 0) + (m.x + m.y - o.x - o.y)*8); if (lo != null) m.dy = Math.min(m.dy, lo - 11); };
const numbers = (N, place) => { const c = crowd(place || N.stackUp, N.riseOf), out = []; if (c.low < N.STACK.low - .02) out.push(F('error', A, `In a crowd a number starts ${Math.round(-c.low)} px below its fighter (${-N.STACK.low} at most).`, 'src/view/floatnums.js')); if (c.meet > LIM.meet) out.push(F('error', A, `${Math.round(c.meet*100)} in a hundred numbers start on top of another.`, 'src/view/floatnums.js')); return out; };
/* a page's worth of canvas that keeps nothing: enough for the ground to be painted and laid */
const paper = () => { const c = {width: 300, height: 150, style: {}}, px = (w, h) => ({data: new Uint8ClampedArray(w*h*4), width: w, height: h}), t = {canvas: c, __gpu: false, filter: 'none'};
  const q = new Proxy(t, {get: (o, k) => k in o ? o[k] : k === 'createImageData' ? px : k === 'getImageData' ? (x, y, w, h) => px(w, h) : k === 'measureText' ? () => ({width: 5}) : k === 'getTransform' ? () => ({a: 1, b: 0, c: 0, d: 1, e: 0, f: 0}) : () => ({addColorStop(){}, setTransform(){}}), set: (o, k, v) => (o[k] = v, true)}); c.getContext = () => q; return c; };
async function ground(coverFrames){ const out = [], had = {}, put = {Image: class {}, document: {createElement: paper}, Path2D: class { moveTo(){} lineTo(){} closePath(){} arc(){} rect(){} ellipse(){} addPath(){} quadraticCurveTo(){} bezierCurveTo(){} }, ImageData: class { constructor(a, b, c){ if (typeof a === 'number'){ this.width = a; this.height = b; this.data = new Uint8ClampedArray(a*b*4); } else { this.data = a; this.width = b; this.height = c; } } }};
  for (const k in put){ had[k] = globalThis[k]; globalThis[k] = put[k]; }
  try { const W = await import(ROOT + '/src/view/world.js'), RN = await import(ROOT + '/src/sim/run.js'), IT = await import(ROOT + '/src/sim/items.js'), RG = await import(ROOT + '/src/sim/rng.js'), r = RG.rng(3), kit = () => IT.starterKit(r, 'knight', 30);
    const run = RN.newRaid({seed: 4242, level: 30, rank: 'A', rooms: {vault: 3, barracks: 3, yard: 3, tavern: 3, archive: 3, trophy: 3, chapel: 3, infirmary: 3, forge: 3, armoury: 3, maproom: 2}, vt: 3, scouted: true, wardens: [], defenders: Array.from({length: 4}, (_, i) => ({name: 'H' + i, cls: 'knight', lv: 30, acumen: .7, post: 'home', room: 'great', gear: kit()})), raiders: Array.from({length: 4}, () => ({cls: 'knight', lv: 40})), rival: {name: 'P', cols: ['#a02020', '#e0c040']}});
    run.cam = [run.foes[0].x, run.foes[0].y]; const v = new W.WorldView(), c = paper(); v.resize(502, 1092); let n = 0; run.warming = 40;
    do { v.draw(c.getContext(), run, 1, n/60); n++; } while (v.pending && n < (coverFrames || LIM.cover)); run.warming = 0; const f0 = W.GROUND_FALLBACK.n; v.draw(c.getContext(), run, 1, n/60); const plain = W.GROUND_FALLBACK.n - f0;
    if (plain) out.push(F('error', A, `The raid opens on ${plain} pieces of plain ground, after ${n} frames of its cover.`, 'src/view/world.js')); if (n >= LIM.cover) out.push(F('error', A, 'The raid\'s cover never finds its ground whole.', 'src/view/world.js'));
    if (!coverFrames) out.push(F('info', A, `The raid opens on whole ground after ${n} frames of its cover.`, 'src/view/world.js'));
  } finally { for (const k in put) if (had[k] === undefined) delete globalThis[k]; else globalThis[k] = had[k]; } return out; }
export async function data(){ return numbers(await import(ROOT + '/src/view/floatnums.js')).concat(await ground()); }
export async function canary(){ const N = await import(ROOT + '/src/view/floatnums.js'); return numbers(N, OLD).length && (await ground(2)).length ? null : 'the old numbers or a cover lifted on plain ground passed'; }
if (process.argv[1] && process.argv[1].endsWith('raid425.mjs')){ for (const f of await data()) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); }
