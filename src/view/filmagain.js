/* A film moment watched again (view/film.js). Each one seen leaves a small note in g.films.kept: which contract and floor it
   was on, how that floor stood, who was there and where. From it the floor is laid again off to the side as the contract laid
   it, the people set back on it as they are today, and the same film played there. The contract in hand and the realm are
   never touched: both wait, as they do for a film the first time.
     filmNote     the note, taken as a film ends (plain numbers and words; the floor's cells packed as runs)
     filmFloor    the floor and its people from a note, or null when it cannot be laid (its place gone from the realm, nobody left)
     The page is FILM MOMENTS, a book on COLLECTIONS (view/collectsheet.js filmsSheet): the ones seen, by place and day.
     Nothing on it says that there are others, how many, or what any of them is. Played by main.js filmAgain */
import { newRun } from '../sim/run.js';
import { startOf } from '../sim/guild.js';
import { hashSeed } from '../sim/rng.js';
import { siteById } from '../sim/realm.js';
import { FILM, filmsOf } from './film.js';

/* a row of small numbers as runs: 'value x times' in base 36 */
export const pack = A => { let s = '', i = 0; while (i < A.length){ const v = A[i]; let n = 1; while (A[i + n] === v) n++; s += (s ? ' ' : '') + v.toString(36) + '.' + n.toString(36); i += n; } return s; };
export const unpack = (s, A) => { let i = 0; for (const q of s.split(' ')){ const [v, n] = q.split('.').map(x => parseInt(x, 36)); A.fill(v, i, i += n); } return A; };
/* a plain copy: no functions, nothing met twice on the way down */
const plain = o => { const up = []; return o ? JSON.parse(JSON.stringify(o, function(k, v){ while (up.length && up[up.length - 1] !== this) up.pop(); if (typeof v === 'function' || (v && typeof v === 'object' && up.includes(v))) return undefined; if (v && typeof v === 'object') up.push(v); return v; })) : null; };
const r2 = v => Math.round(v*100)/100, some = (o, keys) => { let q = null; for (const k of keys) if (o[k] != null && typeof o[k] !== 'object') (q = q || {})[k] = o[k]; return q; };
const THING = ['searched', 'taken', 'pulled', 'flip', 'sprung', 'seen', 'state', 'told', 'how'], LISTS = ['props', 'traps', 'puzzles'], AGAIN = {foes: 7, reach: 16, keep: 16};      /* (the nearest foes kept, how far off, and how many notes: a note is about 6 KB) */

/* the floor as it was laid: a later build may lay it otherwise, and then it cannot be shown */
const shapeOf = d => hashSeed(d.W, d.H, JSON.stringify(d.rooms.map(r => [r.x, r.y, r.w, r.h])));

export function filmNote(id, run, g){ if (!run.ropts || !run.d) return null; const d = run.d, o = plain(run.ropts);
  for (const k of ['allies', 'rival', 'meet', 'guild', 'monsters', 'bosses', 'party']) delete o[k];      /* (a party beside them is not in it; its foes are kept as they stood) */ const lair = (run.foes.find(f => f.boss && f.alive) || {}).room, off = f => Math.min(...run.heroes.map(h => Math.hypot(h.x - f.x, h.y - f.y)));
  return {id, clock: Math.round(g.clock || 0), name: run.name, site: run.site || null, seed: run.seed, floor: run.floorIdx, t: r2(run.t), crowd: run.crowd || 0, o, gate: run.gateOpen ? 1 : 0,
    tiles: pack(d.tiles), seen: pack(run.explored), sight: pack(run.visible),
    who: run.heroes.filter(h => h.alive !== false && !h.ally).map(h => Object.assign({n: h.name, id: h.id, x: r2(h.x), y: r2(h.y), f: h.facing, k: r2(h.hp/Math.max(1, h.maxHp || 1))}, h.downed ? {d: 1} : {}, h.asleep ? {z: 1, b: plain(h.bed)} : {})),
    foes: run.foes.filter(f => f.alive && off(f) < AGAIN.reach && (f.room === lair || run.explored[Math.floor(f.y)*d.W + Math.floor(f.x)]))
      .sort((a, b) => (b.boss ? 1 : 0) - (a.boss ? 1 : 0) || off(a) - off(b)).slice(0, AGAIN.foes).map(f => plain(Object.assign({}, f, {path: null, target: null, p0: undefined}))),
    shape: shapeOf(d), things: LISTS.map(L => (d[L] || []).map((q, i) => { const c = some(q, THING); return c || (q.search && q.hidden === false) ? [i, Object.assign(c || {}, some(q, ['type', 'hidden', 'after']))] : 0; }).filter(Boolean)),
    npc: plain(run.qnpc), qo: plain(run.qo), busy: plain(run.busy)}; }

export function filmFloor(K, g){ const site = K.site && siteById(K.site); if (K.site && !site) return null; const def = filmsOf().find(f => f.id === K.id); if (!def) return null;
  const co = ((g.company || {}).members || []).filter(n => g.heroes[n] && !K.who.some(q => q.n === n)), W = K.who.map(q => Object.assign({}, q, g.heroes[q.n] ? {} : {n: co.shift()})).filter(q => q.n); if (!W.length) return null;
  const run = newRun(Object.assign({}, plain(K.o), {seed: K.seed, heard: [], know: {}, growth: {}, crowd: K.crowd, from: K.floor, guild: startOf(g, site, W.map(q => q.n))})), d = run.d; if (shapeOf(d) !== K.shape) return null;
  run.site = K.site; run.t = K.t; run.gateOpen = !!K.gate; run.inFight = false; unpack(K.tiles, d.tiles); unpack(K.seen, run.explored); unpack(K.sight, run.visible); run.pathVer = (run.pathVer || 0) + 1;
  run.heroes = run.heroes.filter(h => W.some(q => q.n === h.name)); for (const h of run.heroes){ const q = W.find(w => w.n === h.name); Object.assign(h, {id: q.id, x: q.x, y: q.y, px: q.x, py: q.y, facing: q.f, hp: Math.max(1, h.maxHp*q.k), downed: !!q.d, asleep: !!q.z, bed: q.b || null}); }
  run.foes = plain(K.foes);
  K.things.forEach((L, i) => { for (const [j, c] of L) if ((d[LISTS[i]] || [])[j]) Object.assign(d[LISTS[i]][j], c); });
  if (K.npc) run.qnpc = Object.assign(run.qnpc || {}, K.npc, {px: K.npc.x, py: K.npc.y}); if (K.qo) run.qo = Object.assign(run.qo || {}, K.qo); run.busy = K.busy; run.bubbles = []; run.events = [];
  return {def, run, g: {clock: K.clock, heroes: g.heroes, films: {seen: [K.id]}}}; }
/* a film seen to its half leaves its note (view/film.js filmEnd); a note that cannot be taken leaves none */
FILM.note = (id, run, g) => { try { const K = filmNote(id, run, g); if (K) g.films.kept = [...(g.films.kept || []).filter(q => q.id !== id), K].slice(-AGAIN.keep); } catch (e){ /* the film was seen all the same */ } };
