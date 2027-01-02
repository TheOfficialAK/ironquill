/* Dungeons with a story of their own (the user, 29 Dec: "for 2, the dungeons itself will visually change based on the
   scenario right", and "these are some only right, NOT ALL, otherwise its gonna feel repetitive and rehearsed").
   Now and then a dungeon the Company has gone into turns into something else while it is inside: what it has come to do,
   how it moves, what those who live there do and how the place looks all change from the first room to the last. This is
   the sim's side: which visit has one, what happens in it, how it ends, what the place keeps of it. view/films.js draws it.
   - Which visit: only the Company's own ordinary contract (never a quest's dungeon, a Red or Hollow Rift, Heat, a guild
     raid, or with a green hero or other parties along), decided as the contract is made (filmFor, sim/trip.js
     contractOpts) and kept in its options, so a replay and a save made before this play as they did. The place, what lies
     round it, the weather and the month say whether it can happen at all; then the guild's own wait (FILM.wait), drawn
     anew after each from a few contracts to a great many, so there is no gap to learn. Most dungeons stay ordinary.
   - Nothing says so beforehand: not the site's page, not the card. What is noticed first is the thing itself.
   - Never the same twice: the turns of a kind (where it starts, when, who is caught in it, how it ends) are drawn for the
     visit, away from the turns it had last time; a kind just met waits longest, a place that had one waits longer still.
   - The same rules as every fight: gear, skills, levels and tactics. Deep water slows a foe as it slows a hero. No dice.
     Nothing extra is paid and nothing that drops is touched. It can end badly without anybody falling.
   - Told by the summary (time away) nothing of it happens: what cannot be seen does not happen.
   - The place keeps the mark and mends with the days (MARK), and nothing wears away for good.

   THE WATER RISES (kind 'water'). It has broken in somewhere low, and climbs. Every floor slopes a little: a cell has a
   height by how far it lies from the breach by the ways between (heights: rooms level, passages sloping), and the water
   one level that climbs with the run's clock, so its shore creeps up the passages and the rooms fill one after another:
   seeping, ankle, knee, waist, chest (WATER.deep is a chest). Whoever stands in it goes slower the deeper it is. Those who
   live there leave a drowned room for a dry one. Often somebody is down there, on the way to the lair (sim/questrun.js
   does the freeing, as for a rescue): the Company goes to them first, and the water may be there before it. With the
   master down the way back is the same rooms, under water, unless the level falls again. */
import { hashSeed, rng } from './rng.js';
import { seasonAt } from './calendar.js';
import { heroName } from './names.js';
import { addRegard } from './places.js';
import { nearestPlace } from './beasts.js';
import { CHASE, chaseWhy, chaseTurns, chaseFloor, chaseMaster, chaseTick, chaseDone, chaseLines } from './filmchase.js';
import { hushWhy, hushTurns, hushFloor, hushTick, hushMaster, hushGoal, hushLines } from './filmhush.js';
import { lampsWhy, lampsTurns, lampsFloor, lampsTick, lampsMaster, lampsDone, lampsResult, lampsLines } from './filmlamps.js';
import { fireWhy, fireTurns, fireFloor, fireTick, fireMaster, fireDone, fireResult, fireLines } from './filmfire.js';

export const FILM = {wait: [3, 26], bend: 1.7, first: [4, 14], place: 60, again: 24, keep: 24, p: .62, minGrade: 2};
export const WATER = {dais: .28, deep: 1, slope: .54, start: .02, top: 1.3, still: .62, pace: .56, floor: .46, swim: .74, hurry: .34, brisk: 1.18, flee: .5, sweep: .86, hold: 16, surge: .12, surgeT: 5, drain: 46, base: 95, walk: 2.6, each: 3.4, out: .3};
/* what the place keeps afterwards, in days: pools standing, the wet line and silt, then nothing */
export const MARK = {pools: 5, silt: 24, gone: 48};
const dayOf = g => Math.floor((g.clock || 0)/1800) + 1;
const u01 = (...k) => (hashSeed('film', ...k) % 9973)/9973;

/* ---------------------------------------------------------------- which visit has one */
export function fixFilms(g){ const R = g && g.realm; if (!R) return null; const F = R.films || (R.films = {}); if (F.n == null) F.n = 0; if (F.since == null) F.since = 0; if (!F.log) F.log = []; if (!F.sites) F.sites = {}; return F; }
/* how many ordinary contracts before the next may come: drawn from the realm's seed and how many there have been, many
   short waits and a few very long ones */
export function filmWait(g){ const F = (g.realm && g.realm.films) || {}, n = F.n || 0, s = g.realm ? g.realm.seed : 0, [a, b] = n ? FILM.wait : FILM.first; return Math.round(a + (b - a)*Math.pow(u01('wait', s, n), FILM.bend)); }
const wetOut = o => o.out && (o.out.k === 'rain' || o.out.k === 'storm');
/* why the water would come in there, or null: the place, the country round it, the sky and the month */
export function waterWhy(where, o){
  const k = where.kind, t = where.terrain; if (where.special || where.unique || where.wits || where.rift || where.north) return null;
  if (!['crypt', 'sewer', 'mine', 'temple', 'wreck', 'abbey', 'barrow', 'seacave', 'vault'].includes(k) || t === 'ash' || t === 'peaks') return null;
  if (k === 'seacave' || k === 'wreck') return wetOut(o) || o.wx === 'flood' ? 'sea' : null;
  if (o.wx === 'flood' || (wetOut(o) && o.out.sev >= 3)) return 'rain';
  if (t === 'marsh' && (wetOut(o) || o.wx === 'drip')) return 'fen';
  if (o.month === 'Thawmoot' && t !== 'marsh') return 'thaw';
  if (k === 'mine') return o.wx === 'drip' ? 'works' : null;
  return wetOut(o) && o.out.sev >= 2 && k === 'sewer' ? 'rain' : null;
}
/* the kinds: whether this place can have it now, and its turns for the visit */
export const FILMS = {
  water: {why: waterWhy, turns(where, why, last, r){
    const pick = (list, was) => { const L = list.filter(x => x !== was); return L[Math.floor(r()*L.length)]; };
    const from = pick(['deep', 'side', 'deep', 'behind'], last && last.from), end = pick(['climb', 'drain', 'climb', 'still'], last && last.end), who = end === 'still' ? r() < .5 : r() < .78;
    return {from, end, who: who && from !== 'behind' || (who && r() < .5), at: pick([0, 0, 25, 60, 110], last && last.at), rate: Math.round((.86 + r()*.32)*100)/100, surge: r() < .55 ? Math.round((.3 + r()*.35)*100)/100 : 0}; }},
  chase: {why: chaseWhy, turns: chaseTurns},
  hush: {why: hushWhy, turns: hushTurns},
  lamps: {why: lampsWhy, turns: lampsTurns},
  fire: {why: fireWhy, turns: fireTurns}};
/* who is down there, by what the place is: their work, the look they are drawn in, what holds them */
const FOLK = {
  mine: [['a miner', 'tf_miner', 'rockfall'], ['a timberman', 'tf_man_b', 'rockfall'], ['a surveyor', 'tf_scholar', 'rockfall']],
  sewer: [['a drain warden', 'tf_man_c', 'cell'], ['a mudlark', 'tf_woman_b', 'cage'], ['a mason', 'tf_smith', 'rockfall']],
  wreck: [['a salvager', 'tf_sailor', 'cage'], ['a ship\'s cook', 'tf_docker', 'cell']],
  seacave: [['a cockle gatherer', 'tf_fishwife', 'rockfall'], ['a fisher', 'tf_n_fisher', 'cage']],
  any: [['a sexton', 'tf_man_a', 'cell'], ['a pilgrim', 'tf_nun', 'cage'], ['a stonecutter', 'tf_smith', 'rockfall'], ['a copyist', 'tf_scholar', 'cell'], ['a shepherd', 'tf_farmer', 'rockfall']]};
/* the visit's own story, or undefined (sim/trip.js contractOpts). o: {out: the weather above, wx: the weather below, floors} */
export function filmFor(g, site, seed, where, o){
  if (!g.realm || !site || site.dyn || (site.grade || 0) < FILM.minGrade || (o.floors || 1) < 2) return undefined;
  const F = g.realm.films || {}, day = dayOf(g), log = F.log || [], n = (F.seen || 0); if ((F.since || 0) < filmWait(g)) return undefined;
  if (F.sites && F.sites[site.id] && day - F.sites[site.id].day < FILM.place) return undefined;
  if (u01('visit', site.id, seed) > FILM.p) return undefined;
  const q = Object.assign({month: seasonAt(day).month}, o), can = [];
  for (const k of Object.keys(FILMS)){ const why = FILMS[k].why(where, q); if (!why) continue; const was = log.filter(e => e.k === k).pop(); if (was && Object.keys(FILMS).length > 1 && n - was.at < FILM.again) continue; can.push([k, why, was]); }
  if (!can.length) return undefined;
  const r = rng(hashSeed(seed >>> 0, 'film')), [k, why, was] = can[Math.floor(r()*can.length)], T = FILMS[k].turns(where, why, was && was.turns, r, q), film = Object.assign({k, why}, T);
  if (film.who){ const L = FOLK[where.kind] || FOLK.any, e = L[Math.floor(r()*L.length)]; film.who = {name: heroName(r, 'knight', new Set(Object.keys(g.heroes || {}))), role: e[0], look: e[1], cell: e[2], hp: Math.round((.55 + r()*.25)*100)/100}; } else delete film.who;
  return film;
}

/* ---------------------------------------------------------------- inside: the story's own floor */
const isWalk = t => t === 1 || t === 2 || t === 3 || t === 4 || t === 5;
/* each cell's height over the breach, 0 to WATER.slope: rooms level, the ways between them sloping evenly from one to the
   other, by the walk from where the water comes in */
export function heights(d, sx, sy){
  const W = d.W, H = d.H, N = W*H, D = new Float32Array(N).fill(-1), Z = new Float32Array(N).fill(-1); let q = [Math.floor(sy)*W + Math.floor(sx)]; D[q[0]] = 0; let far = 1;
  while (q.length){ const nq = []; for (const i of q) for (const j of [i + 1, i - 1, i + W, i - W]){ if (j < 0 || j >= N || !d.tiles[j] || !isWalkCell(d, j) || D[j] >= 0) continue; D[j] = D[i] + 1; if (D[j] > far) far = D[j]; nq.push(j); } q = nq; }
  const lv = {}; for (const rm of d.rooms){ let s = 0, n = 0; for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const i = y*W + x; if (D[i] >= 0 && d.roomOf[i] === rm.id){ s += D[i]; n++; } } lv[rm.id] = n ? s/n/far : 1; }
  const free = []; for (let i = 0; i < N; i++){ if (D[i] < 0) continue; const rm = d.roomOf[i]; if (rm >= 0 && lv[rm] != null) Z[i] = lv[rm]; else { Z[i] = D[i]/far; free.push(i); } }
  for (let k = 0; k < 60; k++) for (const i of free){ let s = 0, n = 0; for (const j of [i + 1, i - 1, i + W, i - W]) if (Z[j] >= 0){ s += Z[j]; n++; } if (n) Z[i] = s/n; }
  for (let i = 0; i < N; i++) if (Z[i] >= 0) Z[i] = Z[i]*WATER.slope + (d.elev && d.elev[i] ? WATER.dais : 0);      /* (a dais or a gallery stands clear of it longer) */
  return {z: Z, rooms: Object.fromEntries(Object.entries(lv).map(([k, v]) => [k, v*WATER.slope])), far}; }
const isWalkCell = (d, i) => isWalk(d.tiles[i]);
/* the level now, over the breach's own floor: 0 dry, WATER.deep a chest deep there */
export function waterLevel(run){ const F = run.flm; if (!F || F.k !== 'water' || F.floor !== run.floorIdx || F.t0 == null || run.t < F.t0) return 0;
  const top = F.end === 'still' ? WATER.still : WATER.top, u = Math.min(1, (run.t - F.t0)/F.rise); let L = WATER.start + (top - WATER.start)*(u*(1.25 - .25*u));
  if (F.surge && u > F.surge) L = Math.min(top, L + WATER.surge*Math.min(1, (u - F.surge)*F.rise/WATER.surgeT));
  if (F.fall != null){ const k = Math.min(1, (run.t - F.fall)/WATER.drain); L = F.fallL*(1 - k*k*(3 - 2*k)); }
  return L; }
/* how deep it is where someone stands, 0 dry to 1 (a chest) */
export function depthAt(run, x, y){ const F = run.flm; if (!F || !F.Z || F.floor !== run.floorIdx) return 0; const z = F.Z[Math.floor(y)*run.d.W + Math.floor(x)]; if (!(z >= 0)) return 0;
  if (F.lt !== run.t){ F.lt = run.t; F.lv = waterLevel(run); } return Math.max(0, Math.min(WATER.deep, F.lv - z)); }
/* a body's pace in it, ours or theirs: 1 dry, WATER.floor at its deepest; on the way out it bears them up and they half swim */
export function filmPace(run, e){ const d = depthAt(run, e.x, e.y); const lo = run.flm && run.flm.ph === 'out' ? WATER.swim : WATER.floor; return d < .06 ? 1 : Math.max(lo, 1 - WATER.pace*Math.min(1, d*1.05)); }
/* the last floor begins (sim/run.js enterFloor, before the quest's floor): where it breaks in, how long it takes */
export function filmFloor(run, A){
  const f = run.turning, d = run.d; run.flm = null; if (f && f.k === 'chase') return chaseFloor(run, A); if (f && f.k === 'hush') return hushFloor(run, A); if (f && f.k === 'lamps') return lampsFloor(run, A); if (f && f.k === 'fire') return fireFloor(run, A); if (!f || f.k !== 'water') return;
  const E = d.rooms[d.exit], S = d.rooms[d.entrance];
  if (!d.lastFloor){ if (run.floorIdx === run.floors - 2) A.log(f.why === 'sea' ? 'The stones are wet, and somewhere under them the sea is moving.' : 'Water is running down the steps ahead of them, and it has not stopped.', 'warn'); return; }
  const ok = d.rooms.filter(rm => rm.type !== 'vault' && rm.type !== 'secret' && rm !== S), H0 = heights(d, d.start[0], d.start[1]).rooms;
  const by = ok.slice().sort((a, b) => H0[a.id] - H0[b.id] || a.id - b.id), src = f.from === 'deep' ? E : f.from === 'behind' ? by[Math.min(1, by.length - 1)] : by.filter(rm => rm !== E)[Math.floor(by.length*.55)] || E;
  let sx = src.cx, sy = src.cy; if (!isWalkCell(d, Math.floor(sy)*d.W + Math.floor(sx))){ let b = 1e9; for (let y = src.y; y < src.y + src.h; y++) for (let x = src.x; x < src.x + src.w; x++) if (isWalkCell(d, y*d.W + x)){ const k = Math.hypot(x - src.cx, y - src.cy); if (k < b){ b = k; sx = x + .5; sy = y + .5; } } }
  const G = heights(d, sx, sy), walk = heights(d, d.start[0], d.start[1]).far;
  run.flm = {k: 'water', floor: run.floorIdx, Z: G.z, rooms: G.rooms, src: [sx, sy], room: src.id, t0: null, at: run.t + (f.at || 0), rise: Math.round((WATER.base + walk*WATER.walk + ok.length*WATER.each)/(f.rate || 1)), end: f.end, surge: f.surge || 0, ph: 'wait'};
  if (f.who && !run.quest) A.rescue({kind: 'rescue', film: true, npc: Object.assign({}, f.who)});
}
const SEEP = {sea: 'With a crack like a mast going, the sea comes in.', rain: 'A wall gives somewhere below, and the river comes in after it.', fen: 'The floor heaves, and the fen comes up through it, black and cold.', thaw: 'Meltwater bursts in through the low wall, and keeps coming.', works: 'Old workings let go behind the rock, and all their water with them.'};
function breakIn(run, A){ const F = run.flm, f = run.turning; F.t0 = run.t; F.ph = 'rise'; A.log(SEEP[f.why] || SEEP.rain, 'bad'); run.events.push({type: 'film', k: 'water', ph: 'in', x: F.src[0], y: F.src[1]}); A.told('in'); }
/* does the party hurry now: somebody down there still, or it is past their knees */
export const filmHurry = run => { const F = run.flm; if (F && F.k === 'chase') return F.ph === 'out'; if (F && (F.k === 'hush' || F.k === 'lamps')) return false; if (F && F.k === 'fire') return F.ph === 'out' && F.end === 'run'; return !!(F && F.t0 != null && F.floor === run.floorIdx && F.ph !== 'done' && (F.ph === 'out' || (run.qo && run.qo.state === 'shut') || waterLevel(run) > WATER.hurry)); };
export const filmBrisk = run => run.flm && run.flm.k === 'chase' ? CHASE.brisk : WATER.brisk;
/* on the way back out, the way in is where they are going */
export function filmGoal(run){ const F = run.flm; if (F && F.k === 'hush') return hushGoal(run); return F && F.ph === 'out' ? {x: run.d.start[0], y: run.d.start[1], why: 'film', near: 1.6} : null; }
/* the master is down (sim/run.js hurt): true when it is not over yet, and they have to get out */
export function filmMaster(run, A){ const F = run.flm; if (F && F.k === 'chase' && F.floor === run.floorIdx) return chaseMaster(run, A); if (F && F.k === 'hush' && F.floor === run.floorIdx) return hushMaster(run, A); if (F && F.k === 'lamps' && F.floor === run.floorIdx) return lampsMaster(run, A); if (F && F.k === 'fire' && F.floor === run.floorIdx) return fireMaster(run, A); if (!F || F.floor !== run.floorIdx || F.ph !== 'rise') return false; const L = waterLevel(run); if (F.end === 'still' || L < WATER.out) return false;
  F.ph = 'out'; F.outT = run.t; run.arena = false; run.engaging = false; run.stallT = 0; run.goal = null;      /* (the arena lets them go) */ if (F.end === 'drain'){ F.fall = run.t; F.fallL = L; A.log('Something gives way under the floor with a boom, and the water turns and begins to go down.', 'gold'); A.told('drain'); }
  else { A.log('It is done, and the water is still coming. The way out is the way they came, under it.', 'bad'); A.told('out'); }
  run.events.push({type: 'film', k: 'water', ph: 'out'}); return true; }
/* every tick (sim/run.js stepCore) */
export function filmTick(run, heroes, fighting, A){
  const F = run.flm; if (!F || F.floor !== run.floorIdx) return; if (F.k === 'chase') return chaseTick(run, heroes, fighting, A); if (F.k === 'hush') return hushTick(run, heroes, fighting, A); if (F.k === 'lamps') return lampsTick(run, heroes, fighting, A); if (F.k === 'fire') return fireTick(run, heroes, fighting, A); if (F.t0 == null){ if (run.t >= F.at && !fighting) breakIn(run, A); return; }
  if (run.tick % 10) return; const L = waterLevel(run);
  if (run.tick % 20 === 0) douse(run, F);
  if (F.surge && !F.surged && (run.t - F.t0)/F.rise > F.surge){ F.surged = true; A.log('A roar down in the dark: another stretch of wall has gone, and it comes faster.', 'bad'); run.events.push({type: 'film', k: 'water', ph: 'surge', x: F.src[0], y: F.src[1]}); A.told('surge'); }
  const m = L > .92 ? 3 : L > .55 ? 2 : L > .25 ? 1 : 0; if (m > (F.mark || 0)){ F.mark = m; if (F.fall == null){ A.log(['', 'The low rooms are awash. It is over their boots.', 'The low rooms stand waist deep, and the lamps there are going out.', 'The low rooms are drowned to the chest.'][m], 'warn'); A.told(m > 1 ? 'deep' : 'wade'); } }
  // those who live there leave a drowned room for the driest beside it (never the master, the lieutenants or one that has seen the party)
  if (run.tick % 40 === 0) for (const f of run.foes){ if (!f.alive || f.aware || f.boss || f.lt || f.kit || f.kind === 'cage' || f.back || f.dormant || f.dried || depthAt(run, f.x, f.y) < WATER.flee) continue;
    const rm = run.d.rooms[run.d.roomOf[Math.floor(f.y)*run.d.W + Math.floor(f.x)]]; if (!rm) continue; let best = null; for (const n of rm.links || []){ const R = run.d.rooms[n]; if (!R || R.type === 'vault' || R.type === 'secret' || R.type === 'boss') continue; if (F.rooms[n] > F.rooms[rm.id] + .1 && (!best || F.rooms[n] > F.rooms[best.id])) best = R; }
    if (best && f.post){ const a = hashSeed(f.id, best.id, 'flee') % 628/100, x = best.cx + Math.cos(a)*Math.min(2, best.w/4), y = best.cy + Math.sin(a)*Math.min(2, best.h/4), p = A.free(x, y) ? [x, y] : A.free(best.cx, best.cy) ? [best.cx, best.cy] : null; if (p){ f.post = p; f.back = true; f.backT = 0; f.dried = true; F.fled = (F.fled || 0) + 1; } } }
  // the one who is trapped: over their chest for too long and the water has them
  const C = run.qnpc, o = run.qo; if (run.quest && run.quest.film && C && C.st === 'caged' && o && o.state === 'shut'){ const at = depthAt(run, o.x, o.y); F.who = at;
    if (at > WATER.sweep && !(run.busy && run.busy.kind === 'quest' && run.busy.ph !== 'gather')){ F.under = (F.under || 0) + 10*A.DT; if (F.under > WATER.hold){ o.state = 'missed'; run.qd.missed = true; F.swept = true; F.sweptT = run.t; if (o.blocked){ run.d.block[Math.floor(o.y)*run.d.W + Math.floor(o.x)] = 0; o.blocked = false; } run.qnpc = null; run.goal = null;
      A.log(`The water lifts what held ${C.name}, and takes them away down the old drain before anyone can get there.`, 'bad'); run.events.push({type: 'film', k: 'water', ph: 'swept', x: o.x, y: o.y}); A.told('swept'); } } }
}
/* the lamps the water reaches, one after another: a fire as the water comes to its coals (FIRE: how deep that is, by what it
   burns in), candles at their foot, a wall's torch by the spray once the room is waist deep, each at a moment of its own */
const LAMP = {candle: .2, lamp: .3, torch: .34, hearth: .2};
const FIRE = {brazier: .34, f_brazier_stone: .38, campfire: .08, f_cookfire: .1, f_candles: .08, f_spa_candles: .12, shrine: .14, candles: .16};
function douse(run, F){ const d = run.d, out = F.doused || (F.doused = []), hit = (x, y, need, id, own) => depthAt(run, x, y) > need + (hashSeed(run.seed, id, 'lamp') % 100)/100*own;
  const put = (x, y, z, fire) => { out.push(fire ? {x, y, z, t: run.t, fire} : {x, y, z, t: run.t}); if (out.length > 24) out.shift(); run.events.push({type: 'film', k: 'water', ph: 'douse', x, y}); };
  for (const p of d.props) if (p.light && !p.off && p.light !== 'day' && hit(p.x, p.y, FIRE[p.type] || LAMP[p.light] || .2, 'p' + p.id, FIRE[p.type] || p.light === 1 || p.light === 'hearth' ? .04 : .3)){ p.off = true; const fire = p.light === 1 || p.light === 'hearth'; put(p.x, p.y, fire ? Math.round((FIRE[p.type] || .2)*21) : 14, fire); }
  for (const c of d.deco) if (c.type === 'itorch' && !c.off){ const x = c.c + (c.face === 'L' ? .5 : 1.4), y = c.r + (c.face === 'L' ? 1.4 : .5); if (hit(x, y, LAMP.torch, 'w' + c.c + ',' + c.r, .3)){ c.off = true; put(x, y, 30); } } }
/* back at the way in, with whoever they have: it is over */
export function filmOut(run, A){ const F = run.flm; if (F.k === 'lamps'){ F.ph = 'done'; lampsDone(run, A); A.won(); return; } if (F.k === 'fire'){ F.ph = 'done'; fireDone(run, A); A.won(); return; } if (F.k === 'hush'){ F.ph = 'done'; A.log('They go out past the last of them, and nobody speaks until the stair.', 'gold'); A.won(); return; } if (F.k === 'chase'){ if (chaseDone(run, A)){ F.ph = 'done'; A.won(); } return; } F.ph = 'done'; const C = run.qnpc; A.log(C && C.downed ? `They come up the last steps streaming, with ${C.name} over a shoulder.` : C ? `They come up the last steps streaming, all of them, and ${C.name} with them.` : 'They come up the last steps streaming, all of them.', 'gold'); A.won(); }
export function filmResult(run){ const f = run.turning; if (!f) return undefined; const F = run.flm, C = run.qnpc, Q = run.quest && run.quest.film ? run.quest : null;
  if (f.k === 'lamps') return lampsResult(f, F); if (f.k === 'fire') return fireResult(f, F);
  if (f.k === 'hush') return {k: f.k, why: f.why, met: !!(F && F.t0 != null), turns: {end: f.end, n: f.n}, who: null, saved: false, over: F && F.t0 != null ? F.woke != null ? 'woke' : F.end : null, hits: F ? F.hits || 0 : 0, top: f.end === 'gone' || F && F.end === 'gone' ? 1 : 0};
  if (f.k === 'chase') return {k: f.k, why: f.why, met: !!(F && F.wakeT != null), turns: {from: f.from, end: f.end, form: f.form, at: f.at}, who: null, saved: false, over: F && F.over || null, hits: F ? F.hits || 0 : 0, top: 1};
  return {k: f.k, why: f.why, met: !!(F && F.t0 != null), turns: {from: f.from, end: f.end, at: f.at}, who: Q ? {name: Q.npc.name, role: Q.npc.role} : null, saved: !!(Q && run.qd.freed), hurt: !!(C && (C.downed || C.hp < .5)), swept: !!(F && F.swept), top: F && F.t0 != null ? Math.round(Math.max(F.fallL || 0, waterLevel(run))*100)/100 : 0}; }

/* ---------------------------------------------------------------- what they say of it (cosmetic: the talk's own stream) */
export const FILM_WORD = /^x\.(now|sign|water(\.(sign|in|wade|deep|surge|who|safe|gone|out|drain|sea|rain|fen|thaw|works))?|chase(\.(sign|dust|stir|wake|bar|struck|over|sleeper|idol|digging))?|hush(\.(sign|door|turn|over|sigh|wake|bar|past|fell|dawn|rise|gone|host))?|lamps(\.(sign|start|hold|eyes|sink|claw|fell|air|stubs|blind|damp|foul))?|fire(\.(sign|start|over|beam|fell|ash|run|rain|timber|wax|coal))?)$/;
export const filmOn = run => { const F = run.flm; return !!F && !(F.k === 'hush' && F.ph === 'past' && run.t - F.pastT > 40) && F.floor === run.floorIdx && F.t0 != null && F.ph !== 'done' && !(F.end === 'still' && F.t0 != null && run.t - F.t0 > F.rise); };
/* the words true now, for the dungeon's own conversations (sim/deeptalk.js): the last thing that happened first */
export function filmWords(run){ const f = run.turning, F = run.flm; if (!f || run.scene) return []; if (!F || F.floor !== run.floorIdx) return run.floorIdx === run.floors - 2 ? [f.k + '.sign'] : []; if (!filmOn(run)) return [];
  const T = run.fmTold, W = ['now', f.k, `${f.k}.${f.why}`], C = run.qnpc, q = run.quest && run.quest.film; if (f.k === 'chase' || f.k === 'hush' || f.k === 'lamps' || f.k === 'fire'){ if (T) W.push(`${f.k}.${T.k}`); return W; } if (F.swept && run.t - F.sweptT < 70) W.push(`${f.k}.gone`); else if (F.ph === 'out') W.push(`${f.k}.${F.fall != null ? 'drain' : 'out'}`); else if (T && T.k !== 'swept') W.push(`${f.k}.${T.k}`);
  if (q && C && C.st === 'caged') W.push(`${f.k}.who`); if (q && run.qd && run.qd.freed) W.push(`${f.k}.safe`); return W; }
/* lately, for the hall and the towns (view/lifetalk.js): w.water, w.water.saved, .swept or .alone */
export const FILM_SAID = /^w\.(water|chase|hush|lamps|fire)(?:\.(saved|swept|alone))?$/;
export const filmSaid = (g, k, how) => { const L = ((g.realm && g.realm.films) || {}).log || [], e = L[L.length - 1]; return !!e && e.k === k && dayOf(g) - e.day <= 5 && (!how || e.o === how); };

/* the dungeon's card (view/dungeoncard.js), only once it is happening: never a word before */
export function filmLines(run){ const F = run.flm; if (F && F.k === 'chase' && F.floor === run.floorIdx) return chaseLines(run); if (F && F.k === 'hush') return hushLines(run); if (F && F.k === 'lamps') return lampsLines(run); if (F && F.k === 'fire') return fireLines(run); if (!F || F.k !== 'water' || F.floor !== run.floorIdx || F.t0 == null) return []; const L = waterLevel(run), out = [], q = run.quest && run.quest.film ? run.quest : null;
  const at = Math.max(0, ...(run.heroes || []).filter(h => h.alive !== false).map(h => depthAt(run, h.x, h.y))), deep = at > .74 ? 'chest deep where they stand' : at > .48 ? 'waist deep where they stand' : at > .22 ? 'knee deep where they stand' : at > .05 ? 'over their boots' : L > .3 ? 'the low rooms are under it' : 'not up to them yet';      /* (what the picture shows: the depth round them, never a room off the screen) */
  out.push({text: F.ph === 'done' ? 'Out of the water' : F.fall != null ? `The water is going down: ${deep}` : F.end === 'still' && run.t - F.t0 >= F.rise ? `The water has stopped: ${deep}` : `The water is rising: ${deep}`, col: F.fall != null || F.ph === 'done' ? 'dim' : 'red', tip: 'filmWater'});
  if (F.ph === 'out' && F.fall == null) out.push({text: 'The master is down: now to get out', col: 'gold', tip: 'filmWater'});
  if (q) out.push({text: `${q.npc.name}, ${q.npc.role}: ${F.swept ? 'swept away' : run.qd && run.qd.freed ? 'with them' : run.qd && run.qd.missed ? 'not reached' : 'trapped down here'}`, col: F.swept ? 'red' : 'gold', tip: 'filmTrapped'});
  return out; }
export const FILM_TIPS = {
  filmDungeon: {title: 'A dungeon that turns', what: 'Now and then a dungeon turns into something else while the Company is inside it: the place itself changes room by room, and what they came to do changes with it.',
    forWhat: 'It pays what the contract pays, no more and no less. Whoever is brought home is remembered: the nearest town thinks better of the guild.', how: 'Only the Company meets one, and nothing says so beforehand. Most dungeons stay as they are. Watch it under COMPANY; the dungeon\'s card says how things stand once it has begun.', page: 'turning'},
  filmWater: {title: 'The water is rising', what: 'Water has broken in and climbs from the lowest room. Deep water slows anyone standing in it, the Company and the monsters alike, puts out the lamps and floats what is light.',
    forWhat: 'It sets how long the Company has. With the master down they may have to come back out through it.', how: 'Nothing to do: the Company hurries by itself, goes first to anyone trapped, and helps the hurt along. The place dries out within days and bears the marks for some weeks.', page: 'turning'},
  filmChase: {title: 'Something woke', what: 'The master of the place is down, and something far larger that slept behind it is awake and coming after the Company. It breaks what it passes, and it cannot be fought.',
    forWhat: 'They have to get back out the way they came. A blow from it wounds, and the wounds go home with them; the contract pays what it always pays.', how: 'Nothing to do: the Company runs by itself. The slowest are caught first, and whoever is strong makes a better job of blocking a doorway behind them. The place bears the marks for some weeks.', page: 'turning'},
  filmHush: {title: 'Do not wake them', what: 'A hall full of the dead, on their knees and asleep, lies across the only way on. The Company covers its lamps, ties down what rattles and goes through one behind the other. Every sound counts, and heavy armour sounds the loudest.',
    forWhat: 'Nothing in the hall can be fought, and there are far too many of them. If they wake, the Company runs for the far door and some may be hurt on the way. The contract pays what it always pays.', how: 'Nothing to do: the Company stops by itself when one of them stirs, and goes on when it settles. A rogue or a ranger goes ahead, and light feet wake fewer. They come back the same way, and the hall is not as they left it.', page: 'turning'},
  filmLamps: {title: 'The last light', what: 'The lamps along the galleries are going out, one after another, and no flame will burn low down. The Company holds one light as high as an arm will reach, and stays inside it.',
    forWhat: 'Now and then the flame sinks, and whoever has strayed from it may be hurt, a little. Nobody is lost to it. The contract pays what it always pays.', how: 'Nothing to do: they close up round whoever carries the light. Once the master is beaten they walk out the same way, and how much light they have by then is never quite the same.', page: 'turning'},
  filmFire: {title: 'Fire behind them', what: 'The place has caught by the way in, and the fire is coming on room by room: hangings, shelves, then the roof. It does not stop anybody, but it goes over their heads before they are done.',
    forWhat: 'Now and then a roof timber comes down, with a creak and sparks before it. Whoever is still under it may be hurt, a little, the Company and the monsters alike. The contract pays what it always pays.', how: 'Nothing to do: the Company watches the roof and goes on. Once the master is beaten they walk out the same way, and what is left of it by then is never quite the same.', page: 'turning'},
  filmTrapped: {title: 'Trapped down here', what: 'Somebody who was working or sheltering here when it began, and cannot get out alone.', forWhat: 'Brought out, they go home, and the nearest town thinks better of the guild.',
    how: 'The Company goes to them before the master. The water may get there first: then it carries them off by the old drains, and they are found alive further down.', page: 'turning'}};

/* ---------------------------------------------------------------- afterwards */
/* the Company's contract settled (sim/guild.js): counted; one that had a story kept, the next wait drawn */
export function filmAfter(g, run, site){
  if (!run || run.squadName || (run.result && run.result.summary)) return null; const F = fixFilms(g); if (!F) return null; F.since++; F.seen = (F.seen || 0) + 1;
  const M = run.result && run.result.film; if (!M || !M.met) return null; const day = dayOf(g);
  F.n++; F.since = 0; F.log.push({k: M.k, site: run.site, day, at: F.seen, turns: M.turns, o: M.saved ? 'saved' : M.swept ? 'swept' : 'alone'}); if (F.log.length > FILM.keep) F.log.splice(0, F.log.length - FILM.keep);
  F.sites[run.site] = {k: M.k, day, top: M.top}; for (const id of Object.keys(F.sites)) if (day - F.sites[id].day > FILM.place) delete F.sites[id];
  if (M.who){ const P = site ? nearestPlace([site.x, site.y]) : null, near = P && {name: P.name, rec: g.life && g.life.places && g.life.places[P.id]}, at = near ? ` at ${near.name}` : '', R = g.realm; R.feed = R.feed || [];
    R.feed.push({day, text: M.saved ? `${M.who.name}, ${M.who.role}, is home${at}${M.hurt ? ', and mending' : ''}: the Company brought them up out of the water under ${run.name}.` : M.swept ? `${M.who.name}, ${M.who.role}, was found alive downstream of ${run.name}, half drowned, and is mending${at}.` : `${M.who.name}, ${M.who.role}, climbed out of ${run.name} by an old shaft after the Company had gone.`}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80);
    if (M.saved && near && near.rec) addRegard(near.rec, 2); }
  if (M.k === 'chase'){ const R = g.realm; R.feed = R.feed || []; R.feed.push({day, text: {light: `Something woke under ${run.name}, and followed the Company as far as the daylight.`, lintel: `Something woke under ${run.name}. The Company brought a doorway down on it.`, stuck: `Something woke under ${run.name}, and stuck fast in a doorway. It can be heard from the road on a still night.`}[M.over || 'light']}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
  if (M.k === 'hush'){ const R = g.realm; R.feed = R.feed || []; R.feed.push({day, text: {dawn: `There is daylight now in the hall under ${run.name}. The Company walked through its sleepers twice and woke none of them.`, rise: `The dead under ${run.name} stood up and let the Company by.`, gone: `The hall under ${run.name} is empty. Whoever was kneeling there has lain down at last.`, woke: `The Company woke a hall full of the dead under ${run.name}, and got the door shut in time. They have lain down since.`}[M.over || 'dawn']}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
  if (M.k === 'lamps'){ const R = g.realm; R.feed = R.feed || []; R.feed.push({day, text: {air: `Every lamp in the workings under ${run.name} went out around the Company, and came back with the clean air. Nobody has said who lit them.`, stubs: `The Company came up out of ${run.name} by candle stubs, one in every hand.`, blind: `The Company came up out of ${run.name} without a light between them, each with a hand on the shoulder in front.`}[M.over || 'stubs']}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
  if (M.k === 'fire' && M.met){ const R = g.realm; R.feed = R.feed || []; R.feed.push({day, text: {ash: `${run.name} burned out from end to end with the Company inside. They walked home grey.`, run: `${run.name} burned for two days. The Company came out through the middle of it.`, rain: `${run.name} caught fire with the Company inside, and the rain came in through the roof and saved what is left of it.`}[M.over || 'ash']}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
  return M; }
/* what a place still shows of it, for the contract's options and the view: {k, pools, silt} from 1 to 0, or undefined */
export function filmMark(g, site){ const F = g.realm && g.realm.films, S = F && F.sites && site && F.sites[site.id]; if (!S) return undefined; const age = dayOf(g) - S.day; if (age >= MARK.gone) return undefined;
  return {k: S.k, top: S.top, pools: Math.round(Math.max(0, 1 - age/MARK.pools)*100)/100, silt: Math.round(Math.min(1, Math.max(0, (MARK.gone - age)/(MARK.gone - MARK.silt)))*100)/100}; }
