// the war's own field (view/warranks.js, view/warview.js, view/warfx.js, view/warhud.js; iq-m5-450): soldiers stand like people, a lull is full of work.
//   ranks   nobody in a company stands on another, no rank is a ruled line, several stances at any moment, and each changes
//   walk    a figure sent to a new place walks there, never quicker than a run, and holds its place as others fall
//   lull    the work is done in reach of the company, on foot (nobody jumps), and the wave that gathers is the next one, in the count
//   field   never more than WV.figs figures; the ground, the ways and the woods go on past the field's edge
//   card    a lull's card is low, one post at a time, the three choices whole, changed by going back, the Steward's left as they were;
//           and the war's own screen never closes a sheet (it laid that sheet's dim over the war every frame)
// Its canary (canary()): a ruled block all in one stance must be caught.
import { F, ROOT } from './lib.mjs'; import { stubCanvas } from './leave200.mjs';
const A = 'the war\'s field: soldiers like people, a lull full of work', AT = 'src/view/warranks.js', imp = p => import(ROOT + '/' + p);
const near = P => { let m = 1e9; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) m = Math.min(m, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1])); return m; };
export function ranks(place, idle, bad){ let tight = 0, ruled = 0, same = 0, N = 0;
  for (let id = 1; id <= 40; id++){ const C = {id, side: id % 2}, n = 12 + id % 14, cols = Math.ceil(Math.sqrt(n*2)), P = Array.from({length: n}, (_, i) => place(C, i, cols, id % 2 ? 1.15 : 1.35)); N++;
    if (near(P) < .72) tight++; const row = P.slice(0, cols).map(p => p[1]); if (Math.max(...row) - Math.min(...row) < .12) ruled++;
    for (const t of [3, 17, 40]){ const S = new Set(P.map((_, i) => idle(id*131 + i, t))); if (S.size < 3) same++; } }
  if (tight) bad(`${tight} of ${N} companies have people stood on each other.`); if (ruled) bad(`${ruled} of ${N} companies stand in a ruled line.`); if (same > 6) bad(`${same} times a whole company stood in one or two stances.`); }
export async function data(){ const out = [], bad = (m, at = AT) => out.push(F('error', A, m, at)), K = await imp('src/view/warranks.js'), R = K.RANKS;
  ranks(K.place, (id, t) => K.idlePose(id, t, false), bad);
  for (const p of Object.keys(K.POSE)) if (K.POSE[p].some(v => Math.abs(v) > 6)) bad(`the stance "${p}" tears its figure.`);
  { let still = 0; for (let id = 0; id < 60; id++) if (new Set(Array.from({length: 200}, (_, i) => K.idlePose(id, i*.1, id % 2))).size < 2) still++; if (still) bad(`${still} of 60 stand stock still for twenty seconds.`); }
  { const C = {id: 7, side: 0}, a = K.place(C, 3, 6, 1.35), b = K.place(C, 3, 6, 1.35); if (a.join() !== b.join()) bad('a figure\'s place moves by itself.');
    const e = {}; K.walkTo(e, 0, 0, .05); let top = 0, x = 0, n = 0; while (Math.hypot(e.wx - 9, e.wy) > .05 && n++ < 4000){ K.walkTo(e, 9, 0, .05); top = Math.max(top, (e.wx - x)/.05); x = e.wx; } if (top > R.run + .01 || n > 300) bad(`a figure moved along goes at ${top.toFixed(1)} a second and takes ${n} steps.`); }
  /* a lull's work */
  const lull = 50, seen = new Set(), wallY = () => 90; for (let id = 1; id <= 24; id++){ const C = {id, side: 0, x: 60, y: 92, pool: 60, max: 100}, m = 10 + id % 9; let hands = 0;
    for (let i = 0; i < m; i++){ const job = K.jobOf(C, i, m, id % 3); if (!job) continue; hands++; seen.add(job); let p = null; for (let t = 0; t < lull; t += .1){ const w = K.workAt(C, i, job, t, wallY); if (!w){ p = null; continue; }
      if (p && job !== 'mend' && Math.hypot(w[0] - p[0], w[1] - p[1]) > .3){ bad(`one sent for "${job}" jumps ${Math.hypot(w[0] - p[0], w[1] - p[1]).toFixed(1)} cells.`); t = lull; } if (Math.hypot(w[0] - C.x, w[1] - C.y) > 19){ bad(`one sent for "${job}" goes ${Math.round(Math.hypot(w[0] - C.x, w[1] - C.y))} cells from the company.`); t = lull; } p = w; } }
    if (hands > m*.65) bad(`${hands} of ${m} leave the line in a lull.`); }
  for (const j of ['mend', 'haul', 'water', 'timber', 'bearA', 'bearB']) if (!seen.has(j)) bad(`nobody is ever sent for "${j}".`);
  if (K.jobOf({side: 1, pool: 5, max: 9}, 8, 10, 0)) bad('the host mends our works.'); return out; }
/* the view drawn, on a canvas that draws nothing, with what it lays counted */
export async function view(){ stubCanvas(); const own = !globalThis.ImageData; if (own) globalThis.ImageData = class { constructor(d, w, h){ const pix = typeof d !== 'number'; this.data = pix ? d : new Uint8ClampedArray(d*w*4); this.width = pix ? w : d; this.height = pix ? h : w; } };
  try { return await seen(); } finally { if (own) delete globalThis.ImageData; } }
async function seen(){  const out = [], bad = (m, at) => out.push(F('error', A, m, at)), WR = await imp('src/sim/war.js'), V = await imp('src/view/warview.js'), K = await imp('src/view/warranks.js'), H = await imp('src/view/warhud.js'), T = await imp('tools/war.mjs');
  const W = WR.newWar ? WR.newWar(7919, T.sampleForce(88), {}) : null; if (!W) return [F('error', A, 'the war could not be set up.', AT)];
  let n = 0; while (!(W.lull > 0 && W.lull < WR.WAR.lull*.4) && !W.over && n++ < 2e4) WR.warStep(W, {}); if (!(W.lull > 0)) return [F('error', A, 'the war came to no lull.', AT)];
  const G = K.gathering(W, WR.WAVES, 45, WR.WAR.lull), next = new Set(WR.WAVES[W.wave + 1].mix.map(m => m[0])); if (!G.length || G.length > K.RANKS.ghosts) bad(`${G.length} gather for the next wave.`, AT); if (G.some(o => !next.has(o.C.kind))) bad('what gathers is not the next wave.', AT);
  /* the figures drawn */
  const v = new V.WarView(), g = document.createElement('canvas').getContext('2d'); let figs = 0, most = 0; v.fig = () => { figs++; }; v.prop = () => {};
  for (const cam of [[100, 60], [100, 12], [100, 92], [2, 3], [W.F.W - 2, 60]]) for (let i = 0; i < 6; i++){ figs = 0; v.draw(g, W, cam, 1, 10 + i*.05 + cam[0], 402, 874, {}); most = Math.max(most, figs); }
  { const said = [], S = new V.WarView(); S.fig = S.prop = () => {}; for (let i = 0; i < 500; i++){ S.draw(g, W, [100, 60], 1, 50 + i*.1, 402, 874, {}); if (S.talk && said[said.length - 1] !== S.talk){ said.push(S.talk); if (said.length === 2 && said[0].who === said[1].who) bad('one alone asks and answers in a lull.', 'src/view/warview.js'); } }
    if (said.length < 2 || said.length > 6) bad(`${said.length} things said in a lull.`, 'src/view/warview.js'); S.still = true; const vt = S.vt; for (let i = 0; i < 20; i++) S.draw(g, W, [100, 60], 1, 200 + i*.1, 402, 874, {}); if (S.vt !== vt) bad('the soldiers go on while the game is paused.', 'src/view/warview.js'); }
  if (!most) bad('no soldier was drawn.', 'src/view/warview.js'); if (most > V.WV.figs) bad(`${most} figures drawn, past the ${V.WV.figs} the field has.`, 'src/view/warview.js');
  const past = V.beyond(W.F); if (past.length < 40 || past.some(p => p.x >= 0 && p.x < W.F.W && p.y >= 0 && p.y < W.F.H)) bad(`the woods past the field's edge: ${past.length} trees, or some on the field.`, 'src/view/warview.js');
  /* the lull's card, and the war's own screen */
  const hud = () => { const h = {hits: [], navHits: [], bottom: 34, _modal: null, closed: 0, reserve(){}, drawNav(){}, tip(){}}; return h; }, acts = [0, 1, 2].map(co => ({co, act: 'hold'})), ask = () => ({k: 'lull', steward: {acts: acts.map(a => ({...a}))}}), war = {...W, F: W.F, cos: W.cos, tick: 1, answers: [], ask: ask()}, h = hud();
  const draw = () => { h.hits = []; H.lullCard(h, g, 4, 394, 800, war, war.ask, 20); return h.hits.filter(q => q.fn && q.h === 28); };
  let b = draw(); const card = h.hits.find(q => q.h !== 28); if (!card || card.h > 874*.2) bad(`a lull's card covers ${card ? Math.round(card.h/8.74) : '?'} in a hundred of the screen.`, 'src/view/warhud.js');
  if (b.length !== 3) bad(`a lull's first post has ${b.length} choices, not three.`, 'src/view/warhud.js'); const at = (B, i) => B.slice().sort((p, q) => p.x - q.x)[i];
  if (b.length === 3){ at(b, 1).fn(); b = draw(); if (!war.ask || b.length !== 4) bad('a choice for one post did not go on to the next, with a way back.', 'src/view/warhud.js'); else { at(b, 0).fn(); b = draw(); at(b, 2).fn(); if (war.ask.pick.acts[0] !== 'reserve') bad('a choice could not be changed by going back.', 'src/view/warhud.js'); } }
  if (war.ask){ h.hits = []; const Q = war.ask; let sent = null; Object.defineProperty(Q, 'done', {set(x){ sent = x; }, get(){ return sent; }, configurable: true}); try { H.lullCard(h, g, 4, 394, 800, war, Q, 1); } catch { /* the sim's own cards are not laid out here */ } if (!sent || sent.acts[0].act !== 'reserve' || sent.acts[1].act !== 'hold' || sent.acts.length !== 3) bad('when the time runs out, what was chosen does not stand with the rest the Steward\'s.', 'src/view/warhud.js'); }
  { const s = (await import('node:fs')).readFileSync(ROOT + '/src/view/warhud.js', 'utf8'); if (veil(s)) bad('the war\'s screen sets the open sheet as it draws, so a closing sheet\'s dim is laid over the war.', 'src/view/warhud.js'); }
  return out; }
export const veil = s => /h\.modal\s*=(?!=)\s*(?!null|\s)/.test(s.replace(/\/\*[\s\S]*?\*\//g, ''));
export async function canary(){ const got = []; ranks((C, i, cols, gap) => [(i % cols)*gap, Math.floor(i/cols)*gap*.5], () => 'stand', m => got.push(m)); return got.length === 3 && veil('const m0 = h.modal; h.modal = {k: \'war\'};') && !veil('if (h.modal === 1) h._modal = 2;'); }
