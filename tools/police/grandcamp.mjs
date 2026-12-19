// The camp followers in a grand dungeon (the user, 1 Dec): the Company's squires and two guards wait at the floor's way in
// by day and come up to the night's camp, never into a fight's reach, never on ground the party has not seen, never in a
// plain dungeon; in a grand camp the guards keep the watch (no hero on watch, a guard always on rounds, both at the camp once the Company sleeps, 412); a still follower always has its reason (u.still, as the stillness watchdog asks); the camp's own pieces
// laid; their talk in the bank; and a contract plays exactly the same with them drawn or not (view only).
//   data   the talk bank's FEATURES and its exchanges, the followers' own lines, the camp's models in the catalogue
//   sim    grand contracts played with the followers moved every tick, and a plain one
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'grand camp', AT = 'src/view/grandcamp.js';

export async function data(){ const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const TB = await imp('src/sim/talkbank.js'), TR = await imp('src/sim/talkrun.js'), FT = await imp('src/sim/followtalk.js'), CA = await imp('src/world/catalogue.js');
  const fe = TB.FEATURES.grandcamp; if (!fe) err('The talk bank has no situations for the camp followers (FEATURES.grandcamp).', 'src/sim/talkbank.js');
  for (const id of (fe && fe.run) || []) if (!TR.RUN_BANK.some(E => E.id === id && E.ex.length >= 3)) err(`The dungeon's talk has no exchanges for "${id}".`, 'src/sim/talkrun.js');
  for (const k of ['wait', 'catch', 'night', 'dawn']) for (const r of ['squire', 'guard']) if (!(FT.FOLLOW_SAY[k] && FT.FOLLOW_SAY[k][r] && FT.FOLLOW_SAY[k][r].length >= 3)) err(`The followers have too few lines for "${k}" (${r}).`, 'src/sim/followtalk.js');
  for (const t of ['tent', 'leanto', 'spit', 'weaponrack', 'trestlebench', 'bedroll', 'sacks', 'crate']) if (!CA.entry(t)) err(`The grand camp's piece "${t}" is not in the catalogue.`, 'src/world/catalogue.js');
  return out; }

/* what is wrong with the followers this tick: [text] */
export function faultsAt(run, list, GC){ const out = [], d = run.d, N = run.busy && run.busy.kind === 'night' && !run.busy.cancelled ? run.busy : null;
  if (!GC.grandHere(run)){ if (list.length) out.push('camp followers in a plain dungeon'); return out; }
  const S = GC.followerState(run), quiet = N && N.phase === 'sleep' && !N.inFight && N.alarmAt == null && N.t > 30;
  if (quiet) for (const h of run.heroes) if (!h.dead && !h.downed && !h.asleep){ out.push(`${h.name} awake on watch in a grand camp (the guards keep it)`); break; }
  if (quiet && N.t > 120 && !list.some(f => f.role === 'guard' && (/rounds/.test(f.still || '') || Math.hypot(f.x - f.px, f.y - f.py) > 1e-4))) out.push('no guard on rounds of the camp');
  for (const f of list){ const i = Math.floor(f.y)*d.W + Math.floor(f.x);
    if (!run.explored || !run.explored[i]) out.push(`${f.name} on ground the party has not seen`);
    for (const e of run.foes) if (e.alive && !e.hidden && e.kind !== 'cage' && e.aware && Math.hypot(e.x - f.x, e.y - f.y) < 3){ out.push(`${f.name} within a fight's reach`); break; }
    const moving = Math.hypot(f.x - f.px, f.y - f.py) > 1e-4;
    if (f.role === 'guard' && N && N.phase === 'sleep' && N.t > 120 && !/held back|waiting for the way/.test(f.still || '') && Math.hypot(f.x - N.x, f.y - N.y) > 14) out.push(`${f.name} far from the camp the guards keep at night`);      /* (412: walking all night at the rounds' slow pace from the way in, never seen at the fire, while the chronicle said the guards took the watch) */
    if (!moving && !f.still) out.push(`${f.name} stands still with no reason`);
    if (moving) continue; const excused = /held back|waiting for the way/.test(f.still || '');
    if (N && N.phase === 'sleep' && N.t > 120 && !excused && Math.hypot(f.x - N.x, f.y - N.y) > 10) out.push(`${f.name} not at the camp at night`);
    if (!N && S && S.down && !excused && f.home && Math.hypot(f.x - f.home[0], f.y - f.home[1]) > 2.5) out.push(`${f.name} not at the way in by day`); }
  return out; }

/* a contract played to its end with the followers moved each tick (or not): its result, the faults, what was seen */
async function play(site, seed, follow, GC){ const R = await imp('src/sim/run.js'), RO = await import('../realopts.mjs'), opts = RO.realOpts(site, seed, 3);
  const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
  const run = R.newRun(Object.assign({}, opts, {seed, party})); run.squireOf = n => n === 'Brann' ? {name: 'Pip'} : null;
  const faults = new Map(), seen = {camp: 0, door: 0, pieces: 0, says: 0, n: 0, rounds: 0};
  while (!run.result && run.t < 30000){ R.step(run); if (!follow) continue; const L = GC.campFollowers(run); seen.n = Math.max(seen.n, L.length);
    for (const t of faultsAt(run, L, GC)){ const k = t.replace(/^\S+ \S+ /, ''); if (!faults.has(t)) faults.set(t, run.t); }
    for (const f of L){ if (/rounds/.test(f.still || '') || f.role === 'guard' && run.busy && run.busy.phase === 'sleep' && Math.hypot(f.x - f.px, f.y - f.py) > 1e-4) seen.rounds++; if (/camp|gear|fire|rounds/.test(f.still || '')) seen.camp++; if (/way in/.test(f.still || '')) seen.door++; }
    const P = GC.grandPieces(run); if (P && P.length > 2) seen.pieces = Math.max(seen.pieces, P.length); seen.says += GC.followerSays(run).filter(b => b.t > GC.GCAMP.say - .06).length; }
  return {run, faults, seen}; }

export async function sim({quick} = {}){ const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const GC = await imp('src/view/grandcamp.js'), RE = await imp('src/sim/realm.js'), TP = await imp('src/sim/trip.js');
  const grand = RE.SITES.filter(s => !s.dyn && TP.grandOf(s) && s.grade >= 5).slice(0, quick ? 1 : 2), plain = RE.SITES.find(s => !s.dyn && !TP.grandOf(s) && s.grade === 3);
  if (!grand.length || !plain) return [setupFail(AREA, 'no grand site of Grade V or more, or no plain Grade III site.', AT)];
  for (const [k, site] of grand.entries()){ const seed = 9100 + k*17, A = await play(site, seed, true, GC);
    if (!A.seen.n) { out.push(setupFail(AREA, `no followers at ${site.name}.`, AT)); continue; }
    for (const [t, at] of A.faults) err(`${site.name}: ${t} (${Math.round(at)} s in).`);
    if (!A.seen.door) err(`${site.name}: the followers never waited at the way in.`);
    if (A.run.nightNo && !A.seen.camp) err(`${site.name}: the followers never came up to the night's camp.`);
    if (A.run.nightNo && A.seen.pieces < 3) err(`${site.name}: the grand camp laid fewer than three pieces of its own (${A.seen.pieces}).`);
    if (!A.seen.says) err(`${site.name}: the followers never said a word.`, 'src/sim/followtalk.js');
    if (k === 0){ const B = await play(site, seed, false, GC); if (JSON.stringify([A.run.t, A.run.result && A.run.result.won, A.run.floorIdx]) !== JSON.stringify([B.run.t, B.run.result && B.run.result.won, B.run.floorIdx])) err(`${site.name}: the contract played differently with the followers drawn (they are the view's; only the guards' watch is the sim's, the same either way).`);
      const C = await play(site, seed, false, GC); if (JSON.stringify([B.run.t, B.run.result, B.run.nights]) !== JSON.stringify([C.run.t, C.run.result, C.run.nights])) err(`${site.name}: the same contract played twice came out differently.`); }
    if (A.run.nightNo && !A.seen.rounds) err(`${site.name}: the guards never walked their rounds at night.`); }
  { const P = await play(plain, 9200, true, GC); for (const [t] of P.faults) err(`${plain.name}: ${t}.`); if (P.seen.n) err(`${plain.name}: camp followers in a plain dungeon.`); }
  return out; }

/* the canary: a follower put on ground nobody has seen, beside a foe, and followers in a plain dungeon, must be caught */
export async function canary(){ const GC = await imp('src/view/grandcamp.js'), RE = await imp('src/sim/realm.js'), TP = await imp('src/sim/trip.js'), R = await imp('src/sim/run.js'), RO = await import('../realopts.mjs');
  const site = RE.SITES.find(s => !s.dyn && TP.grandOf(s) && s.grade >= 5), opts = RO.realOpts(site, 9100, 3);
  const run = R.newRun(Object.assign({}, opts, {seed: 9100, party: [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}))}));
  let L = []; for (let k = 0; k < 4000 && !(k >= 400 && (L = GC.campFollowers(run)).length); k++) R.step(run); if (!L.length) return false;      /* (stepped on until the followers come down: a fight at the way in holds them back, and when one comes moves with any change to the floors) */
  const d = run.d, dark = run.explored.findIndex((v, i) => !v && d.tiles[i] === 1), foe = run.foes.find(f => f.alive), f0 = L[0];
  f0.px = f0.x = (dark % d.W) + .5; f0.py = f0.y = ((dark / d.W) | 0) + .5; f0.still = 'x';
  const a = faultsAt(run, L, GC); if (!a.some(t => /not seen/.test(t))) return false;
  if (foe){ f0.x = f0.px = foe.x + .5; f0.y = f0.py = foe.y; const was = foe.aware, ex = run.explored[Math.floor(f0.y)*d.W + Math.floor(f0.x)]; foe.aware = true; const b = faultsAt(run, L, GC); foe.aware = was; if (!b.some(t => /fight's reach/.test(t))) return false; void ex; }
  const plain = Object.assign(Object.create(run), {grand: 0}); if (!faultsAt(plain, L, GC).some(t => /plain dungeon/.test(t))) return false;
  /* a hero sat up on watch in a grand camp's night, and no guard on rounds, must be caught */
  const was = run.busy, h0 = run.heroes[0], sl = h0.asleep; f0.still = 'x'; L.forEach(f => { f.px = f.x; f.py = f.y; f.still = 'x'; });
  run.busy = {kind: 'night', phase: 'sleep', t: 500, x: f0.x, y: f0.y, n: 99, beds: [], mouths: []}; run.heroes.forEach(h => { h.asleep = true; }); h0.asleep = false;
  const c = faultsAt(run, L, GC); run.busy = was; run.heroes.forEach(h => { h.asleep = false; }); h0.asleep = sl;
  return c.some(t => /awake on watch/.test(t)) && c.some(t => /no guard on rounds/.test(t)); }
