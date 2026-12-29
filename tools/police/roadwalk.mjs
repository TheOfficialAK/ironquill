// On the road with the Company (view/roadwalk.js, view/roadstrip.js, 28 Dec). Journeys of a real save watched from the first
// step to the last, by foot and by coach:
//   save      watching writes nothing: the guild is the same, to the letter, with and without it
//   road      laid the same twice; one road from edge to edge of every strip, with nothing standing on it
//   clock     they are where the clock has them: never behind it for long, never gone back, there when the journey ends
//   met       what happens on the way without a fight is played on the road and ends as it was settled; a fight is never
//             played here (main.js roadFight shows it)
//   things    what a scene brings (the toll's chain) stands at that scene, not farther along the road
//   people    nobody of the Company left behind or jumping on the screen
//   apart     at a meeting, once stood, each has their own place: nobody of the Company before or behind another, so no name
//             lies on a face
//   through   nobody else on the road walks through a meeting or waits in the middle of one, even one caught on the very spot
//   back      another screen looked at for a good while, then this one again: the whole Company is on the road, where the clock
//             has it (461: they were gone, the road under them still laid)
// Its canary (canary()): a view that writes to the trip must be caught.
import { F, ROOT } from './lib.mjs';
import { stubCanvas } from './leave200.mjs';
import { guild } from './talktruth.mjs';
const A = 'on the road with the Company', AT = 'src/view/roadwalk.js', imp = p => import(ROOT + '/src/' + p), HOUR = 75;
export async function play(o = {}){ stubCanvas(); if (!globalThis.Image) globalThis.Image = class {};
  const out = [], bad = m => out.push(F('error', A, m, AT)), N = {trips: 0, met: 0, foot: 0, coach: 0, gap: 0, hurt: 0, stood: 0, close: 0, through: 0, at: {}};
  const { RoadWalk } = await imp('view/roadwalk.js'), RS = await imp('view/roadstrip.js'), TR = await imp('sim/trip.js'), CO = await imp('sim/company.js'), { siteById } = await imp('sim/realm.js'), { startOf, settle } = await imp('sim/guild.js'), { resolveContract } = await imp('sim/away.js'), { resolveScene } = await imp('sim/run.js'), { roadY } = await imp('world/streams.js');
  const { sceneDress } = await imp('sim/scene.js'), g = await guild(o.save || 'day30'); if (!g){ bad('no save to walk with.'); return {out, N}; }
  const W = new RoadWalk(); let key = null, last = null, seen = new Set(), put = new Set();
  for (let n = 0, end = g.clock + 1800*(o.days || 9); g.clock < end && n < 2e5; n++){ const T0 = g.realm.trip, on = T0 && T0.phase === 'out'; if (!on) g.realm.stable = N.trips % 3;      /* (on foot, with the mule, with the wagon) */
    g.clock += on ? 2 : 20;
    for (let i = 0; i < 4; i++){ const r = TR.tripStep(g); if (!r) break; if (r === 'delve'){ const T = g.realm.trip, site = siteById(T.site), opts = TR.contractOpts(g, site), gs = startOf(g, site, T.party), S = resolveContract(gs, opts, T.seed, {}); S.ropts = opts; settle(g, S); TR.tripBack(g); } }
    const T = g.realm.trip; if (!T || T.phase !== 'out') continue;
    if (W.x != null && !W.playing) for (const [e, q] of W.scenes){ const M = q.S.spots.mid; if (M && !q.over && !e.scene.fought && !put.has(e) && M[0] > W.x - W.shift && M[0] - W.x + W.shift < 22){ put.add(e); W.folk.push({k: 'put', dir: -1, sp: .95, x: M[0] + .5, men: [0, .9, 1.8].map(off => ({id: `put${put.size}_${off}`, name: '', alive: true, extra: true, anim: {walk: 0}, off, side: 0, x: M[0] + .5 + off, y: W.road(M[0]) + 1.15}))}); } }      /* (somebody caught on the very spot as a meeting draws near) */
    const was = JSON.stringify(T) + JSON.stringify(g.heroes).length + JSON.stringify(g.realm).length + JSON.stringify(g.stash || 0).length, A0 = TR.partyAt(g), r = W.sync(g); if (r){ W.tick(g, 2/30); if (n % 25 === 0){ const V = W.view(g, {sky: null, vclock: g.clock, real: g.clock, lap: () => null}), z = V && V.heroes.find(h => ![h.x, h.y, h.px, h.py].every(Number.isFinite)); if (z) bad(`${z.id} is drawn nowhere.`); } } if (o.write) T.watched = n;
    if (JSON.stringify(T) + JSON.stringify(g.heroes).length + JSON.stringify(g.realm).length + JSON.stringify(g.stash || 0).length !== was){ bad('watching the road wrote to the save.'); break; }
    if (!r){ last = null; continue; } if (!A0 || A0.mode !== 'foot' && A0.mode !== 'coach') bad(`the road is shown while they are at ${A0 && A0.mode}.`); N[A0.mode]++;
    if (W.key !== key){ key = W.key; N.trips++; if (W.men.some(h => h.hurt)) N.hurt++; last = null; const R = W.R, again = RS.layRoad(g, T, W.G, R.n0), print = d => JSON.stringify([[...d.tiles], [...(d.fk || [])], d.line, d.objs, d.props.length]); const R1 = RS.layRoad(g, T, W.G, R.n0); if (print(again.d) !== print(R1.d)) bad('the road is laid differently the second time.');
      const d = R1.d; for (let x = 1; x < d.W - 1; x++){ const y = Math.floor(roadY(d.line, x + .5)); if (d.tiles[y*d.W + x] !== 1 && !(d.fk && d.stream)) { bad(`the road is shut at ${x} of ${d.W}.`); break; } } }
    if (last == null) for (const S of W.R.secs) for (const id of ['toll', 'wedding']) for (const q of sceneDress(id, RS.areaOf(W.R, S))) if ((q.x < S.x0 || q.x >= S.x0 + 46) && out.length < 4) bad(`the ${q.type} of a ${id} stands ${Math.round(q.x - S.x0)} paces along, away from its scene.`);
    if (last != null && W.x < last - .01) bad(`they went back along the road (${(last - W.x).toFixed(1)} paces).`); last = W.x;
    const X = W.x - W.shift, P = W.playing; if (!P && W.G.mode === 'foot' && W.F.tier < 2) for (const h of W.men) N.gap = Math.max(N.gap, X - h.x); if (Math.abs(W.target - W.x) > 26 && !P) bad(`they are ${Math.round(W.target - W.x)} paces off where the clock has them.`);
    if (P && !P.e.scene.fought && P.sr.scene.phase === 'beats' && ['say', 'act'].includes((P.sr.scene.beats[P.sr.scene.bi] || [])[0])){ const H = P.sr.heroes.filter(h => !h.downed && !h.nudge && !h.helping); N.stood++; if (W.folk.some(u => Math.abs(u.x - P.S.spots.mid[0]) < 3) || H.some(h => W.folk.some(u => u.men.some(m => Math.hypot(m.x - h.x, m.y - h.y) < .9)))) N.through++; if (H.some((h, i) => H.some((o, j) => j > i && Math.abs(h.x - h.y - o.x + o.y)*16 < 18 && Math.abs(h.x + h.y - o.x - o.y)*8 < 30))){ N.close++; N.at[P.e.id] = (N.at[P.e.id] || 0) + 1; } }
    if (P && P.e.scene.fought) bad(`a fight (${P.e.id}) is played on the road.`);
    for (const [e, q] of W.scenes) if (q.over && !seen.has(e)){ seen.add(e); N.met++; const S = resolveScene(e.scene.o), a = q.sr.result, b = S.result; if (!a || a.lost !== b.lost || a.fought !== b.fought || a.downed.join() !== b.downed.join()) bad(`${e.id} ends otherwise on the road than it was settled (${JSON.stringify(a)} for ${JSON.stringify(b)}, ${(q.sr.tick*.05).toFixed(1)} s for ${(S.tick*.05).toFixed(1)}, ${e.scene.time.toFixed(1)}).`); }
    if (out.length > 8) break; }
  if (N.trips < 3 || !N.met) bad(`too little seen to judge: ${JSON.stringify(N)}.`); if (N.gap > 19) bad(`one of them was left ${N.gap.toFixed(0)} paces behind.`);
  if (N.close > N.stood*.04) bad(`they stand one before another at a meeting for ${Math.round(100*N.close/N.stood)} of a hundred moments (${Object.keys(N.at).join(', ')}).`);
  if (N.through > N.stood*.04) bad(`travellers walk through them, or stand in their midst, at a meeting (${N.through} of ${N.stood} moments).`);
  out.push(F('info', A, `${N.trips} stretches of road watched, ${N.met} meetings; the last of the file never more than ${N.gap.toFixed(1)} paces behind.`, AT)); return {out, N}; }
/* looked at, left for `dt` seconds with the walk not drawn, and come back to (in a coach they sit in it, wherever their own feet last were) */
export async function back(o = {}){ stubCanvas(); if (!globalThis.Image) globalThis.Image = class {}; const out = [], bad = m => out.push(F('error', A, m, AT)), N = {looks: 0, far: 0};
  const { RoadWalk } = await imp('view/roadwalk.js'), TR = await imp('sim/trip.js'), { siteById } = await imp('sim/realm.js'), { startOf, settle } = await imp('sim/guild.js'), { resolveContract } = await imp('sim/away.js');
  const g = await guild(o.save || 'day30'); if (!g){ bad('no save to walk with.'); return {out, N}; }
  for (let n = 0, end = g.clock + 1800*(o.days || 6); g.clock < end && out.length < 4; n++){ g.clock += 20;
    for (let i = 0; i < 4; i++){ const r = TR.tripStep(g); if (!r) break; if (r === 'delve'){ const T = g.realm.trip, site = siteById(T.site), opts = TR.contractOpts(g, site), gs = startOf(g, site, T.party), S = resolveContract(gs, opts, T.seed, {}); S.ropts = opts; settle(g, S); TR.tripBack(g); } }
    const T = g.realm.trip, c = g.clock; if (!T || T.phase !== 'out' || n % 5) continue;
    for (const dt of [60, 140, 260, 400]){ if (c + dt > T.end - 5) break; const W = new RoadWalk(); g.clock = c; if (!W.sync(g)) break; W.tick(g, 1/30); const x0 = W.x, key = W.key, names = W.men.map(h => h.name).sort().join();
      g.clock = c + dt; let err = null; try { if (!W.sync(g) || W.key !== key) continue; W.tick(g, 1/30); W.view(g, {sky: null, vclock: g.clock, real: g.clock, lap: () => null}); } catch (e){ err = e; }
      N.looks++; if (Math.abs(W.x - x0) > 70) N.far++; const X = W.x - W.shift, M = W.men || [];
      if (err || M.map(h => h.name).sort().join() !== names) bad(`looked away from for ${dt} seconds and come back to, ${M.length ? 'some' : 'all'} of the Company are gone from the road${err ? ` (${err.message})` : ''}.`);
      else if (!W.playing && W.G.mode === 'foot' && W.F.tier < 3 && M.some(h => h.borneBy == null && !h.hurt && !(Math.abs(X - h.x) <= 19))) bad(`looked away from for ${dt} seconds and come back to, one of them is ${Math.round(Math.max(...M.map(h => Math.abs(X - h.x))))} paces from the rest.`); }
    g.clock = c; }
  if (N.far < 5) bad(`too few long looks away to judge: ${JSON.stringify(N)}.`); out.push(F('info', A, `${N.looks} looks away and back, ${N.far} of them far down the road.`, AT)); return {out, N}; }
export const live = async () => [...(await play({days: 6})).out, ...(await back({days: 6})).out];
export const canary = async () => (await play({write: true, days: 2})).out.some(f => /wrote to the save/.test(f.text));
if (import.meta.url === 'file://' + process.argv[1]){ console.time('t'); const r = await play({save: process.argv[2], days: +process.argv[3] || 0}); for (const f of r.out) console.log(f.sev, f.text); console.log(r.N); const b = await back({save: process.argv[2]}); for (const f of b.out) console.log(f.sev, f.text); console.log(b.N); console.timeEnd('t'); }
