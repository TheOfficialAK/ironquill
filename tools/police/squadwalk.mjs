// Walk with a squad (view/squadwalk.js, 29 Dec). A real guild's squads live for days and are watched on their roads:
//   save      watching writes nothing: the guild is the same, to the letter, before and after
//   shown     a squad on a road on foot or by coach is seen on it, one camped by its fire; one at the hall, in a dungeon or
//             afloat has no road to show, and the button is not there
//   clock     they are where the map has them, out and home and called back, and never go back along the road
//   people    everybody of the squad is there, the badly hurt carried and never walking
//   goods     a merchant's wagons walk along once met, a cart or a sack while they bring goods; nothing on the way home
//   talk      their own words fit a bubble and name real things (no gap left in a line)
// Its canary (canary()): a view that writes to the squad's journey must be caught.
import { F, ROOT } from './lib.mjs';
import { stubCanvas } from './leave200.mjs';
import { guild } from './talktruth.mjs';
import { SQUAD_TALK } from '../../src/sim/talklines/squadroad.js';
const A = 'walking with a squad', AT = 'src/view/squadwalk.js', imp = p => import(ROOT + '/src/' + p), HOUR = 75;
export async function play(o = {}){ stubCanvas(); if (!globalThis.Image) globalThis.Image = class {};
  const out = [], bad = m => { if (out.length < 9) out.push(F('error', A, m, AT)); }, N = {road: 0, camp: 0, coach: 0, legs: new Set(), kinds: {}, carts: 0, sack: 0, carried: 0, home: 0, talk: 0};
  const { RoadWalk } = await imp('view/roadwalk.js'), { CampWatch } = await imp('view/campwatch.js'), SW = await imp('view/squadwalk.js'), SQ = await imp('sim/squads.js'), { campWatch } = await imp('sim/campnight.js'), g = await guild(o.save || 'day120'); if (!g){ bad('no save to walk with.'); return {out, N}; }
  const print = () => JSON.stringify([g.squads, g.realm.trip, g.realm.cn, g.realm.onway, g.realm.stable, g.realm.rejoin, g.heroes, g.realm.ev || 0, g.rng || 0]), W = new Map();
  for (let n = 0, end = g.clock + 1800*(o.days || 6); g.clock < end && n < 1e5; n++){ const h0 = Math.floor(g.clock/HOUR); g.clock += 15; if (Math.floor(g.clock/HOUR) !== h0) SQ.squadsHour(g);
    if (o.foot) for (const q of g.squads.list){ const T = q.trip; if (!T || !(q.id % 2)) continue; T.legs = T.legsB = null; if (g.clock > T.done && T.party.length > 2){ const R = SW.runOf(g, q); if (R && !R.wounds.some(w => w.grave)) R.wounds = [{n: T.party[1], until: g.clock + 9e4, grave: true}]; if (R && g.heroes[T.party[1]]) g.heroes[T.party[1]].injuredUntil = g.clock + 9e4; } }      /* (every other squad on foot, one badly hurt carried home) */
    if (o.recall && n === 90) for (const q of g.squads.list) SQ.recall(g, q.id);
    for (const q of g.squads.list){ const at = SQ.squadAt(g, q), on = SW.onSquadRoad(g, q), pt = at && at.phase !== 'delve' && ['foot', 'coach', 'camp'].includes(at.mode); if (on !== !!pt){ bad(`${q.id}: the button is ${on ? 'there' : 'missing'} while they are ${at ? at.phase + ' ' + at.mode : 'at the hall'}.`); continue; }
      const was = print(), G = SW.squadGuild(g, q.id), V = W.get(q.id) || {w: new RoadWalk(), c: new CampWatch(), key: null}; W.set(q.id, V);
      if (!on){ if (G.realm.trip) bad(`${q.id}: a road is laid for a squad that is on none.`); continue; }
      const T = G.realm.trip, names = [...T.party, ...T.carry], who = q.trip.party.filter(x => g.heroes[x]);
      if (at.mode === 'camp'){ const cw = campWatch(G); if (!cw){ bad(`${q.id} is camped and there is no camp to see.`); continue; } const r = V.c.sync(G); if (!r) bad(`${q.id}'s camp does not show.`); else { V.c.tick(G, .2); V.c.view(G, {k: 'clear', sev: 0}, 1); N.camp++; const S = new Set(r.heroes.map(h => h.name)); for (const x of who) if (!S.has(x)) bad(`${x} is not at ${q.id}'s own fire.`); } }
      else { const r = V.w.sync(G); if (!r){ bad(`${q.id} is on the road (${at.mode}) and it does not show.`); continue; } V.w.tick(G, 1/3); const v = V.w.view(G, {sky: null, ambient: 1, vclock: g.clock, real: n/3, coach: 0, wagon: 0}); N.road++; if (at.mode === 'coach') N.coach++;
        if (V.key !== V.w.key){ V.key = V.w.key; V.x = null; N.legs.add(V.key + q.id); } if (V.x != null && V.w.x < V.x - .01) bad(`${q.id} went back along the road.`); V.x = V.w.x; if (Math.abs(V.w.target - V.w.x) > 26) bad(`${q.id} is ${Math.round(V.w.target - V.w.x)} paces off where the clock has them.`);
        const S = new Set(V.w.men.map(h => h.name)); if (names.length <= 8) for (const x of who) if (!S.has(x)) bad(`${x} is missing from ${q.id}'s road.`); for (const h of V.w.men) if (h.hurt && !h.borneBy && !h.litter && at.mode === 'foot') bad(`${h.name} is badly hurt and walks.`); if (T.carry.length && V.w.men.some(h => h.hurt)) N.carried++;
        const Q = q.trip.sq, X = SW.goodsOf(g, q), carts = v.heroes.filter(h => h.cart && String(h.id).startsWith('haul')).length, k = SW.squadMoment(g, q); N.kinds[k || 'plain'] = (N.kinds[k || 'plain'] || 0) + 1; if (at.back) N.home++;
        if (carts !== X.carts.length) bad(`${q.id}: ${carts} carts on the road, ${X.carts.length} due.`); if (carts) N.carts++; if (X.sack) N.sack++; if ((carts || X.sack) && at.back && !q.trip.recalled) bad(`${q.id} still has its goods on the way home.`); if (Q && Q.kind === 'escort' && !at.back && g.clock >= q.trip.viaAt && !carts) bad(`${q.id} guards wagons nobody sees.`);
        if (n % 9 === 0){ const L = SW.squadTalk(g, q, names); if (L){ N.talk++; for (const [w, t] of L) if (!w || !names.includes(w) || /[{}]|undefined|  /.test(t)) bad(`a line of theirs has a gap (${k}).`); } } }
      if (o.write) q.trip.party.reverse(); if (print() !== was){ bad(`watching ${q.id} wrote to the save.`); if (o.write) return {out, N}; } } }
  if (N.road < 60 || !N.camp || !N.home || o.foot && (!N.carried || !N.carts)) bad(`too little seen to judge: ${JSON.stringify(N)}.`);
  out.push(F('info', A, `${N.legs.size} squad journeys watched, ${N.road} moments on the road and ${N.camp} by the fire.`, AT)); return {out, N}; }
/* the bank: every line a bubble's length, every speaker there is a body for, nothing that spoils or counts */
export function bank(){ const out = []; for (const [k, L] of Object.entries(SQUAD_TALK)) for (const X of L) for (const t of X.split(' / ')) if (!/^[abc]: \S/.test(t) || t.length - 3 > 84 || /[–—]| he | she | his | her /i.test(t.replace(/\bhe look about\b|He underlined|did he say|He said|he said|carter|That\'s how I know they|Like a man who'd/gi, ''))) out.push(F('error', A, `a line of the bank (${k}) breaks the rules of a bubble.`, 'src/sim/talklines/squadroad.js')); return out; }
export const live = async () => [...bank(), ...(await play({days: 9, recall: true, foot: true})).out];
export const canary = async () => (await play({write: true, days: 3})).out.some(f => /wrote to the save/.test(f.text));
if (import.meta.url === 'file://' + process.argv[1]){ console.time('t'); for (const f of bank()) console.log(f.sev, f.text); const r = await play({save: process.argv[2], days: +process.argv[3] || 0, recall: !!process.argv[4], foot: !!process.argv[4]}); for (const f of r.out) console.log(f.sev, f.text.slice(0, 200)); console.log({...r.N, legs: r.N.legs.size}); console.timeEnd('t'); }
