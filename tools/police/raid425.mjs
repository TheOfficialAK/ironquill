// the raid faults (Alastair, 23 Dec: "Fix both raid faults"), held on the game's own code without a browser:
//   numbers  in a raid's crowd every damage number, heal and word starts by its own fighter, never under its chest
//            (view/floatnums.js stackUp, STACK.low; they stood up to 833 px below), and few start on top of another
//   ground   a raid's dark cover lifts only on ground painted whole: no plain stand-in drawn on the frame after it, and
//            the cover is not held long (view/world.js GROUND_425; the cover's rule main.js warm)
//   ride     another guild's hall painted while the warband rides there ("Paint it on the ride", view/ridepaint.js): a few
//            milliseconds a frame, the raid then played on that very hall with nothing left to paint, the same raid as
//            made afresh, and let go when the raid is off
// Its canary (canary()): the old line-under-the-lowest rule, a cover lifted after two frames, and a ride cut short after
// a second must all be caught.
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
async function onPaper(body){ const had = {}, put = {Image: class {}, document: {createElement: paper}, Path2D: class { moveTo(){} lineTo(){} closePath(){} arc(){} rect(){} ellipse(){} addPath(){} quadraticCurveTo(){} bezierCurveTo(){} }, ImageData: class { constructor(a, b, c){ if (typeof a === 'number'){ this.width = a; this.height = b; this.data = new Uint8ClampedArray(a*b*4); } else { this.data = a; this.width = b; this.height = c; } } }};
  for (const k in put){ had[k] = globalThis[k]; globalThis[k] = put[k]; }
  try { return await body(); } finally { for (const k in put) if (had[k] === undefined) delete globalThis[k]; else globalThis[k] = had[k]; } }
async function ground(coverFrames){ const out = [];
  { const W = await import(ROOT + '/src/view/world.js'), RN = await import(ROOT + '/src/sim/run.js'), IT = await import(ROOT + '/src/sim/items.js'), RG = await import(ROOT + '/src/sim/rng.js'), r = RG.rng(3), kit = () => IT.starterKit(r, 'knight', 30);
    const run = RN.newRaid({seed: 4242, level: 30, rank: 'A', rooms: {vault: 3, barracks: 3, yard: 3, tavern: 3, archive: 3, trophy: 3, chapel: 3, infirmary: 3, forge: 3, armoury: 3, maproom: 2}, vt: 3, scouted: true, wardens: [], defenders: Array.from({length: 4}, (_, i) => ({name: 'H' + i, cls: 'knight', lv: 30, acumen: .7, post: 'home', room: 'great', gear: kit()})), raiders: Array.from({length: 4}, () => ({cls: 'knight', lv: 40})), rival: {name: 'P', cols: ['#a02020', '#e0c040']}});
    run.cam = [run.foes[0].x, run.foes[0].y]; const v = new W.WorldView(), c = paper(); v.resize(502, 1092); let n = 0; run.warming = 40;
    do { v.draw(c.getContext(), run, 1, n/60); n++; } while (v.pending && n < (coverFrames || LIM.cover)); run.warming = 0; const f0 = W.GROUND_FALLBACK.n; v.draw(c.getContext(), run, 1, n/60); const plain = W.GROUND_FALLBACK.n - f0;
    if (plain) out.push(F('error', A, `The raid opens on ${plain} pieces of plain ground, after ${n} frames of its cover.`, 'src/view/world.js')); if (n >= LIM.cover) out.push(F('error', A, 'The raid\'s cover never finds its ground whole.', 'src/view/world.js'));
    if (!coverFrames) out.push(F('info', A, `The raid opens on whole ground after ${n} frames of its cover.`, 'src/view/world.js'));
  } return out; }
/* the warband's ride at thirty frames a second (secs: cut short, the canary's) */
async function ride(secs){ const out = [], P = await import(ROOT + '/src/view/ridepaint.js'), H = await import(ROOT + '/src/view/hallmap.js'), G = await import(ROOT + '/src/view/ground.js'), RN = await import(ROOT + '/src/sim/run.js'), IT = await import(ROOT + '/src/sim/items.js'), RG = await import(ROOT + '/src/sim/rng.js'), RH = await import(ROOT + '/src/sim/rivalhall.js');
  const kit = () => IT.starterKit(RG.rng(3), 'knight', 30), q = {id: 3, name: 'Probe', style: 'raider', home: 'town', country: 'fells', banner: {cols: ['#a02020', '#e0c040'], charge: 'none'}, heroes: []}, say = m => out.push(F('error', A, m, 'src/view/ridepaint.js'));
  const inputs = {seed: 97, level: 30, rank: 'B', rooms: {vault: 3, barracks: 3, yard: 2, tavern: 2, forge: 2}, vt: 3, away: true, ours: true, host: {name: 'Probe', cols: q.banner.cols, charge: 'none'}, look: RH.hallLook(q, 4242), wardens: [], defenders: [{name: 'D', cls: 'knight', lv: 30, acumen: .7, post: 'home', room: 'great', gear: kit()}], raiders: [{cls: 'knight', lv: 30}, {cls: 'knight', lv: 30}], rival: {name: 'Probe', cols: q.banner.cols}};
  const g = {heroes: {}, clock: 0, realm: {rank: 'B', war: {band: {inputs, at: 300, end: 900}}}}, hall = new H.HallMap(g), o = {dt: 1/30, pace: 1.5, free: true, hall, w: 502, h: 1092};
  P.RIDE.now = null; let n = 0, over = 0; for (; n < (secs || 200)*30 && !(P.RIDE.now && P.RIDE.now.done); n++){ const t = performance.now(); P.ridePaint(g, o); if (n > 1 && performance.now() - t > 100) over++; g.clock += .05; }
  const R = P.RIDE.now, spent = R.ms, fresh = RN.newRaid(inputs), b0 = G.groundStats().bakes, run = P.takeRide(97);
  if (!run) say('The raid is not played on the hall painted on the ride.'); else { if (!R.done) say(`The hall is not painted after ${Math.round(n/30)} s of the ride.`);
    if (!hall.raidWarm(run, 0)) say('The hall\'s pieces are still to be painted when the raid opens.');
    const F0 = run.foes, c = [F0.reduce((a, f) => a + f.x, 0)/F0.length, F0.reduce((a, f) => a + f.y, 0)/F0.length]; if (!G.warmGround(run.d, c[0], c[1], Infinity, 24, 251, 570) || G.groundStats().bakes !== b0) say(`The raid opens with ${G.groundStats().bakes - b0} pieces of its ground still to be painted.`);
    // (its first frames as the view draws them, the weather over our own hall changed since: a northern hall's snow followed it and all was painted again)
    const W = await import(ROOT + '/src/view/world.js'), SL = await import(ROOT + '/src/view/snowlie.js'), v = new W.WorldView(), cv = paper(), b1 = G.groundStats().bakes; if (!run.d.snow) say('The check\'s hall lies in no snow: it no longer tries what it is for.');
    SL.snowNow({snow: 1}, {mix: true, rain: 1, wet: 1, precip: 1}, true); run.cam = c; v.resize(502, 1092); run.warming = 40; let k = 0; do v.draw(cv.getContext(), run, 1, k++/60); while (v.pending && k < LIM.cover); run.warming = 0; if (G.groundStats().bakes > b1 + 2) say(`The view paints ${G.groundStats().bakes - b1} pieces of the ground again as the raid opens.`);
    const S = r => JSON.stringify([r.seed, r.heroes.map(h => [h.name, h.x, h.y, h.maxHp]), r.foes.map(f => [f.x, f.y, f.maxHp]), Array.from(r.d.tiles)]); if (S(run) !== S(fresh)) say('The raid played on the ride\'s hall is not the raid its inputs make.'); }
  if (over > 10) say(`${over} frames of the ride were held past 100 ms by the painting.`);
  if (P.takeRide(97)) say('A hall is handed out twice.'); g.realm.war.band = null; P.ridePaint(g, o); if (P.RIDE.now) say('What was painted is kept after the raid is off.');
  if (!secs) out.push(F('info', A, `Another guild's hall painted in ${Math.round(n/30)} s of the ride, ${Math.round(spent)} ms in all.`, 'src/view/ridepaint.js')); return out; }
export async function data(){ return numbers(await import(ROOT + '/src/view/floatnums.js')).concat(await onPaper(() => ground()), await onPaper(() => ride())); }
export async function canary(){ const N = await import(ROOT + '/src/view/floatnums.js'); return numbers(N, OLD).length && (await onPaper(() => ground(2))).length && (await onPaper(() => ride(1))).length ? null : 'the old numbers, a cover lifted on plain ground or a ride cut short passed'; }
if (process.argv[1] && process.argv[1].endsWith('raid425.mjs')){ for (const f of await data()) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); }
