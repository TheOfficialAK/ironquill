// The guild's guards on their rounds (iq-m5-336a; the user: "a couple of guards (no control of them, like the gate keepers)
// that patrol the compound but greet people and some basic natural language"), view only (view/hallmap.js patrolJob,
// rounds, guardTalk): played a day and a half in the Quarter at the grounds' stage and the seat's:
//   present   two guards from the grounds' stage, a third and fourth at the seat's; none before; never on the roster
//   ground    every guard always on open floor (never in a wall, in the water or on a thing that blocks)
//   rounds    each on shift walks its round: most of its corners reached, back at the gate
//   greet     greetings said to whoever they pass, words from the talk bank's patrol situations
//   still     never standing about with no job for long
// canary(): a guard set to stand still with no job must be caught
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the guild\'s guards on their rounds (iq-m5-336a)', AT = 'src/view/hallmap.js';
export async function play(rank, tier, hours, o){ o = o || {}; const { quarterGuild } = await imp('tools/police/quarter168.mjs'), HM = await imp('src/view/hallmap.js'), H = await imp('src/sim/hall.js'), HG = await imp('src/sim/hallgrid.js');
  const g = await quarterGuild(rank, tier, {heroes: 4}), hm = new HM.HallMap(), perH = H.DAY/24, dt = .1; g.clock = 30*H.DAY + (o.from || 6)*perH; hm.sync(g, new Set());
  const T = {g, hm, guards: new Set(), off: [], stillMax: 0, corners: new Map(), stage: HG.hallStage(g)}, still = new Map();
  for (let t = 0; t < hours*perH/(dt*1.5); t++){ g.clock += dt*1.5; if (t % 5 === 0) hm.sync(g, new Set()); hm.tick(g, dt);
    for (const w of hm.walkers.values()){ if (!(w.staff && w.staff.act === 'patrol' && w.staff.room !== 'ward' && w.staff.room !== 'trophy')) continue;      /* (the Garrison Ward's own rounds, iq-m5-377, and the trophy hall's, 11 Dec, are not the Quarter's) */ T.guards.add(w.id); if (w.upstairs || w.onLoft || w.loftMove) continue;
      if (o.freeze && t > 50){ w.job = null; w.path = null; w.x = w.px; w.y = w.py; }
      const d = hm.L.d, i = Math.floor(w.y)*d.W + Math.floor(w.x); if (d.tiles[i] !== 1 && d.tiles[i] !== 3 && T.off.length < 5) T.off.push(`${w.name} at (${w.x.toFixed(1)}, ${w.y.toFixed(1)})`);
      const s = still.get(w.id) || {x: w.x, y: w.y, t: 0}; if (Math.hypot(w.x - s.x, w.y - s.y) < .05 && !(w.job && w.job.dur > 0)) s.t += dt*1.5; else { s.t = 0; s.x = w.x; s.y = w.y; } still.set(w.id, s); T.stillMax = Math.max(T.stillMax, s.t);
      if (w.job && w.job.patrol && w.job.spot){ const k = w.id, m = T.corners.get(k) || new Set(); if (Math.hypot(w.x - w.job.spot.at[0], w.y - w.job.spot.at[1]) < .6) m.add(Math.floor(w.job.spot.at[0]) + ',' + Math.floor(w.job.spot.at[1])); T.corners.set(k, m); } } }
  T.greets = hm.guardCount || 0; return T; }
export async function check(){ const out = [], err = t => out.push(F('error', NAME, t, AT));
  out.push(...await timeFaults());
  const E = await play('E', 1, 3); if (E.guards.size) err(`Guards walk the old seat before its grounds are restored (stage ${E.stage}).`);
  for (const [rank, tier, want] of [['B', 4, 2], ['S', 5, 4]]      /* (a second night round at the seat, iq-m5-370) */){ const T = await play(rank, tier, 30);
    if (T.guards.size !== want) err(`At rank ${rank} (stage ${T.stage}) ${T.guards.size} guards walk the Quarter, not ${want}.`);
    for (const id of T.guards) if (T.g.heroes[id] || Object.values(T.g.heroes).some(h => h.name === id)) err(`A guard (${id}) is on the roster.`);
    if (T.off.length) err(`A guard stands off the open ground: ${T.off.join('; ')}.`);
    for (const [id, m] of T.corners) if (m.size < 4) err(`${id} reached only ${m.size} corners of its round in a day and a half.`);
    if (T.greets < 5) err(`The guards greeted only ${T.greets} people in a day and a half at rank ${rank}.`);
    if (T.stillMax > 30) err(`A guard stood ${Math.round(T.stillMax)} s with nothing to do.`);
    out.push(F('info', NAME, `Rank ${rank}: ${T.guards.size} guards, ${T.greets} greetings, corners ${[...T.corners.values()].map(m => m.size).join('/')}, the longest stand ${Math.round(T.stillMax)} s.`, AT)); }
  return out; }
/* every greeting fits the hour and the weather: no 'morning' after noon, no 'evening' at dawn, no talk of rain on a dry day */
export async function timeFaults(o){ o = o || {}; const out = [], G = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), TB = await imp('src/sim/talkbank.js'), RL = await imp('src/sim/realm.js');
  const g = G.newGuild(); g.realm.rank = 'B'; g.rank = 'B'; for (const id of Object.keys(H.ROOMS)) g.rooms[id] = 4;
  const band = (h, [a, b]) => h >= a && h < b, night = h => h >= 21 || h < 5, perH = H.DAY/24;
  for (let d = 0; d < 6; d++) for (let h = 0; h < 24; h++){ g.clock = (40 + d*17)*H.DAY + h*perH; const W = RL.weatherAt(g), wet = /rain|storm|snow|sleet/.test((W && W.k) || '');
    const lines = (o.pool || TB.guardPool)(g, 'greet').concat((o.pool || TB.guardPool)(g, 'gex'));
    for (const t of lines){ const bad = /\bmorning\b/i.test(t) && !band(h, TB.GREET_HOURS.morning) ? 'morning' : /\bafternoon\b/i.test(t) && !band(h, TB.GREET_HOURS.afternoon) ? 'afternoon' : /\bevening\b/i.test(t) && !band(h, TB.GREET_HOURS.evening) ? 'evening' : /\b(night|late one)\b/i.test(t) && !night(h) && !/\b(last|all) night\b/i.test(t) ? 'night' : /\b(rain|wet|mud|puddles?)\b/i.test(t) && !wet ? 'wet weather' : null;
      if (bad && out.length < 6) out.push(F('error', NAME, `A guard's word speaks of ${bad} at ${h}:00${bad === 'wet weather' ? ' on a dry day' : ''} (a line of the patrol situations; the lines are private).`, 'src/sim/talkbank.js')); } }
  return out; }
export async function canary(){ const bad = await timeFaults({pool: () => ['Morning.']}); if (!bad.length) return false; const T = await play('B', 4, 2, {freeze: true}); return T.stillMax > 30; }
