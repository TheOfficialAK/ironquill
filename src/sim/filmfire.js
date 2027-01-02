/* A dungeon that turns, kind 'fire' (sim/films.js): a tower, an abbey or an old works full of dry timber, and it catches
   behind them, by the way in.
   - It goes the way fire goes: a thread of smoke under the roof, then hangings, shelves and roof timbers, room by room by
     the walk from the stair. It is never more than a few paces past the farthest they have been (F.deep), so every new room
     is dry when they come into it and alight before they leave, and what has caught burns on until the master is down.
   - No dice. Roof timbers come down at set times, each with a creak and a shower of sparks first; whoever still stands under
     one pays a share of health, ours or theirs, twice in a visit at the most for ours and never a fall.
   - With the master down the way back is the same rooms, and how they find them is the visit's own (FIRE_ENDS): burnt down
     to ash, burning yet, or put out by the rain coming in where the roof was (only with rain above).
   view/filmfire.js draws it. */
import { hashSeed } from './rng.js';
import { isOpenAir } from './settings.js';

export const BLAZE = {at: 34, gone: 30, ahead: 3, fast: 1.9, near: .95, close: .34, over: 1.15, out: 5, up: 5, ebb: [2.5, 6], low: .7, char: [7, 26], wet: 7, flee: 7, beam: [13, 21, 16, 25], warn: 1.9, under: 1.05, most: 7, hurt: .07, hits: 2, skip: 14, rest: 3.2};
const PLACES = {tower: 'timber', abbey: 'wax', forge: 'coal'};
export const FIRE_ENDS = ['ash', 'run', 'rain'];
export function fireWhy(where, o){ if (where.special || where.unique || where.wits || where.rift || where.north || isOpenAir(where) || o.wx === 'flood') return null; return PLACES[where.kind] || null; }
export function fireTurns(where, why, last, r, o){ const wet = o && o.out && (o.out.k === 'rain' || o.out.k === 'storm'), L = FIRE_ENDS.filter(x => (x !== 'rain' || wet) && (!last || x !== last.end)); return {end: L[Math.floor(r()*L.length)], at: [0, 10, 22, 38][Math.floor(r()*4)], n: Math.floor(r()*4)}; }

const walk = t => t >= 1 && t <= 5, cellOf = (d, x, y) => Math.floor(y)*d.W + Math.floor(x), clamp = v => Math.max(0, Math.min(1, v));
function walks(d, x, y){ const W = d.W, D = new Int16Array(W*d.H).fill(-1), q = [cellOf(d, x, y)]; D[q[0]] = 0; let far = 1; for (let n = 0; n < q.length; n++){ const i = q[n]; for (const j of [i + 1, i - 1, i + W, i - W]) if (j >= 0 && j < D.length && D[j] < 0 && walk(d.tiles[j])){ D[j] = D[i] + 1; if (D[j] > far) far = D[j]; q.push(j); } } return {D, far}; }
const SIGN = {timber: 'The stair treads are tinder dry, and somebody has left a lamp burning on them.', wax: 'Candles have burned down on every step of the stair, and the wax has run together.', coal: 'The old hearths are warm. Nobody has worked here in years, and the coals are banked and red.'};
export function fireFloor(run, A){ const d = run.d; run.flm = null; if (!d.lastFloor){ if (run.floorIdx === run.floors - 2) A.log(SIGN[run.turning.why] || SIGN.timber, 'warn'); return; }
  const {D, far} = walks(d, d.start[0], d.start[1]); if (far < 40) return; const S = d.rooms[d.entrance];
  run.flm = {k: 'fire', floor: run.floorIdx, room: S.id, src: [d.start[0], d.start[1]], D, far, when: new Float32Array(far + 2).fill(-1), dk: 0, at: run.t + BLAZE.at + (run.turning.at || 0), t0: null, ph: 'dry', end: run.turning.end, hits: 0, n: 0, beams: [], others: null, hot: null}; }

/* seconds since it reached a cell, or -1 */
export function ageAt(run, i){ const F = run.flm, q = F.D[i]; if (!(q >= 0) || F.when[q] < 0) return -1; return run.t - F.when[q] + (F.skip ? Math.min(70, (run.t - F.outT)*BLAZE.skip) : 0); }
/* how hard it burns there, 0 to 1, and how far gone the place is, 0 to 1. j: a cell's own few seconds early or late */
export function heatAt(run, i, j = 0){ const F = run.flm, a0 = ageAt(run, i); if (a0 < 0) return 0; const a = a0 + j; if (a <= 0) return 0; const die = F.end === 'ash' && F.outT != null ? clamp(1 - (run.t - F.outT - BLAZE.ebb[0] + j*.2)/BLAZE.ebb[1]) : BLAZE.low + (1 - BLAZE.low)*Math.sin(a*.23 + j*2); return Math.min(clamp(a/BLAZE.up), die, F.rain != null ? clamp(1 - (run.t - F.rain + j*.3)/BLAZE.wet) : 1); }
export const charAt = (run, i, j = 0) => { const a = ageAt(run, i); return a < 0 ? 0 : clamp((a + j - BLAZE.char[0])/BLAZE.char[1]); };

const say = (run, ph, x, y) => run.events.push({type: 'film', k: 'fire', ph, x, y}), standing = run => run.heroes.filter(h => h.alive !== false && !h.downed);
const START = {timber: 'Behind them a lamp goes over on the stair. The first thing they know of it is the smell.', wax: 'Behind them the wax on the stair has caught, every step of it at once.', coal: 'Behind them a banked hearth has spilled, and the floor there is old dry boards.'};
export function fireTick(run, heroes, fighting, A){ const F = run.flm, d = run.d, L = heroes[0], at = L ? F.D[cellOf(d, L.x, L.y)] : -1;
  if (F.t0 == null){ if (run.tick % 10 || at < 8) return; if (run.t >= F.at && !fighting || at > BLAZE.gone){ F.t0 = run.t; F.ph = 'burn'; F.when[0] = run.t; say(run, 'start', ...F.src); A.told('start'); A.log(START[run.turning.why] || START.timber, 'bad'); } return; }
  if (F.dk < F.far + 1){ const q = at - F.dk, v = F.ph === 'out' ? BLAZE.out : q < 2 ? BLAZE.over : q > 24 ? BLAZE.fast : q > 11 ? BLAZE.near : BLAZE.close, was = Math.floor(F.dk); F.deep = Math.max(F.deep || 0, at); F.dk = F.ph === 'out' ? Math.min(F.far + 1, F.dk + v*.05) : Math.min(F.far + 1, Math.max(F.dk, Math.min(F.deep + BLAZE.ahead, F.dk + v*.05))); for (let k = was + 1; k <= F.dk; k++) F.when[k] = run.t; }
  if (run.tick % 5) return; const H = standing(run); if (!H.length) return;
  if (F.hot == null && at >= 0 && F.dk > at + 1){ F.hot = run.t; F.beamAt = run.t + 5; say(run, 'over', L.x, L.y); A.told('over'); A.log('It goes over their heads along the roof timbers, and the room is alight on every side.', 'bad'); }
  /* the place's own fires go with the rest of it */
  if (run.tick % 20 === 0){ if (!F.others){ F.others = []; for (const p of d.props) if (p.light && !p.off && p.light !== 'day') F.others.push([p, cellOf(d, p.x, p.y)]); for (const c of d.deco) if (c.type === 'itorch' && !c.off) F.others.push([c, c.face === 'L' ? (c.r + 1)*d.W + c.c : c.r*d.W + c.c + 1]); } for (const [o, i] of F.others) if (!o.off && charAt(run, i) > .5) o.off = true; }
  /* those who live there get out of its way, one room on (never the master, his lieutenants or one that has seen the party) */
  if (run.tick % 40 === 0) for (const f of run.foes){ if (!f.alive || f.aware || f.boss || f.lt || f.kit || f.kind === 'cage' || f.back || f.dormant || !f.post) continue; const i = cellOf(d, f.x, f.y), q = F.D[i]; if (q < 0 || q - F.dk > BLAZE.flee) continue; const rm = d.rooms[d.roomOf[i]]; if (!rm) continue; let best = null, bq = q + 6; for (const n of rm.links || []){ const R = d.rooms[n]; if (!R || R.type === 'vault' || R.type === 'secret' || R.type === 'boss') continue; const w = F.D[cellOf(d, R.cx, R.cy)]; if (w > bq){ bq = w; best = R; } }
    if (best){ const a = hashSeed(f.id, best.id, 'flee') % 628/100, x = best.cx + Math.cos(a)*Math.min(2, best.w/4), y = best.cy + Math.sin(a)*Math.min(2, best.h/4), p = A.free(x, y) ? [x, y] : A.free(best.cx, best.cy) ? [best.cx, best.cy] : null; if (p){ f.post = p; f.back = true; f.backT = 0; } } }
  /* the roof, a timber at a time */
  const B = F.beams[F.beams.length - 1];
  if (B && !B.down){ if (run.t > B.t + BLAZE.warn){ B.down = run.t; say(run, 'beam', B.x, B.y); A.told('beam'); const hit = u => Math.hypot(u.x - B.x, u.y - B.y) < BLAZE.under; const h = H.find(hit); if (h && F.hits < BLAZE.hits){ F.hits++; A.hurtPct(h, BLAZE.hurt); A.log(`A roof timber comes down across ${h.name}, and is heaved off again.`, 'bad'); } for (const f of run.foes) if (f.alive && hit(f) && f.hp > f.maxHp*.2) f.hp -= f.maxHp*BLAZE.hurt; } }
  else if (F.hot != null && F.beams.length < BLAZE.most && run.t > F.beamAt && !fighting && !run.busy && F.rain == null && !(F.ph === 'out' && F.end === 'ash')){ const h = H[H.length - 1], i = cellOf(d, h.x, h.y); F.beamAt = run.t + BLAZE.beam[(F.beams.length + (run.turning.n || 0)) % 4]*(1 + F.beams.length*.6); if (heatAt(run, i) > .5){ F.beams.push({x: h.x, y: h.y, t: run.t, down: null, s: hashSeed(run.seed, F.beams.length, 'beam') % 1000}); say(run, 'creak', h.x, h.y); if (F.beams.length === 1) A.log('Overhead something creaks, and sparks come down. They look up, and move.', 'warn'); } }
  if (F.ph === 'out' && F.end === 'rain' && F.rain == null && run.t > F.outT + BLAZE.rest){ F.rain = run.t; say(run, 'rain', L.x, L.y); A.told('rain'); A.log('With a long roar the roof goes, and the rain comes in where it was.', 'gold'); }
  if (F.ph === 'out' && F.end !== 'rain' && !F.back && run.t > F.outT + BLAZE.rest){ F.back = run.t; A.told(F.end); A.log(F.end === 'ash' ? 'It has burned itself out behind them. Grey flakes are coming down like snow, and there is sky where the roof was.' : 'It is burning yet, and it is the only way there is. Wet cloaks, heads down, and go.', F.end === 'ash' ? 'gold' : 'bad'); } }
export function fireMaster(run, A){ const F = run.flm; if (F.ph === 'out') return true; if (F.t0 == null) return false; F.ph = 'out'; F.outT = run.t; if (F.end === 'ash') F.skip = true; run.arena = false; run.engaging = false; run.stallT = 0; run.goal = null; A.told('fell'); say(run, 'fell', ...F.src); A.log('It is done, and the way out is the way they came, through the fire.', 'warn'); return true; }
export function fireDone(run, A){ A.log({ash: 'They come up the stair grey from head to foot, leaving the only footprints in it.', run: 'They come up the stair at a run, smoking, and lie down on the cold grass.', rain: 'They come up the stair into the rain and stand there with their faces turned up to it.'}[run.flm.end], 'gold'); }
export const fireResult = (f, F) => ({k: f.k, why: f.why, met: !!(F && F.t0 != null), turns: {end: f.end, at: f.at, n: f.n}, who: null, saved: false, over: F && (F.ph === 'out' || F.ph === 'done') ? F.end : null, hits: F ? F.hits || 0 : 0, top: 1});
export function fireLines(run){ const F = run.flm; if (!F || F.t0 == null || F.floor !== run.floorIdx || F.ph === 'done') return []; const t = F.rain != null ? 'The roof is open, and the rain is putting it out.' : F.ph === 'out' && F.end === 'ash' ? 'Burned out. Ash to the ankle, and open sky.' : F.ph === 'out' ? 'The way out is through it.' : F.hot != null ? 'Alight on every side. Mind the roof.' : 'Fire behind them, and it is coming on.'; return [{text: t, tip: 'filmFire', col: F.rain != null || F.ph === 'out' && F.end === 'ash' ? 'dim' : 'red'}]; }
