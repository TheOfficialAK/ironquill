/* Item sets in play (iq-m5-217, the equipment spec's G5, decision 7A, signed off 7 Nov: "all as recommended"; the data in
   sim/setdata.js). What the guild has found, the sets' quests, bad-luck protection, seals and the forge.
   - Drops: a master slain in a Grade V or harder dungeon of a set's home region drops a piece now and then (SETQ.home;
     the wanderers' anywhere, rarer). Decided before the contract (contractOpts: opts.setDrop), from the visit's own
     stream, so a replay drops the same and no other roll moves; the master leaves it beside its hoard (sim/run.js
     dropLoot; the summary model, sim/away.js, the same).
   - The quest: each set's own dungeon (SETS[id].quest). It opens once a piece of the set is found, or once the Company is
     near the level of that dungeon and it is charted (Osric hears the tale), and it is in the quest book (setEntries)
     until all four pieces are found. Bad-luck protection only there (the 25 Oct decision: nothing else is limited): each
     of the Company's contracts there without a piece makes the next likelier, and a piece always comes in the end
     (SETQ.sure). The book and the card never say how many runs that takes, nor how many pieces are left to find.
   - Seals: a set piece salvaged while another of the same piece is held gives its set's seal (the Steward salvages a
     second copy, never the only one); at a forge, four seals and a little ember make a missing piece (sealPiece; the
     Steward does it as soon as he can, or the player on the forge's SETS tab).
   State g.sets = {got: {id: [piece indexes found]}, q: {id: {open, runs, last, done}}, seals: {id: n}, made: {id: day}}.
   Deterministic: every roll from a named stream of the visit's seed. */
import { SETS, SET_IDS, SET_POWERS, SET_READS, setPowerV } from './setdata.js';
import { typesOf, seatOf, wornByWords, TYPES } from './types.js';
import { makeSetPiece, SLOTS } from './items.js';
import { siteById, blocked, siteLevel, dayNo } from './realm.js';
import { siteRegion } from './curios.js';
import { rng, hashSeed } from './rng.js';
import { powerText } from './powers.js';
import { the } from './words.js';

export const SETQ = {grade: 5, home: .045, any: .012, base: .22, step: .16, sure: 4, near: 4, seals: 4, ember: 1, every: 2};
/* base + step a dry run: the chance a quest run's master leaves a piece; after `sure` dry runs one always comes. near:
   the levels under the quest's dungeon the Company may be when Osric hears of it; every: the days the Steward lets pass
   between quest runs of his own choosing (the player's PURSUE NOW is never held) */
export function fixSets(g){ const S = g.sets || (g.sets = {}); for (const k of ['got', 'q', 'seals', 'made']) if (!S[k] || typeof S[k] !== 'object') S[k] = {}; return S; }
const feed = (g, text) => { const R = g.realm; if (!R || !R.feed) return; R.feed.push({day: dayNo(g), text, set: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
const coLevel = g => { const M = ((g.company || {}).members || []).map(n => g.heroes[n]).filter(Boolean); return M.length ? Math.round(M.reduce((a, h) => a + (h.lv || 1), 0)/M.length) : 1; };
export const gotOf = (g, id) => (fixSets(g).got[id] || []).slice();
export const wholeSet = (g, id) => gotOf(g, id).length >= 4;
export const missingOf = (g, id) => [0, 1, 2, 3].filter(p => !gotOf(g, id).includes(p));
/* a set's quest stands open (heard of and not done) */
export const questOpen = (g, id) => { const Q = fixSets(g).q[id]; return !!(Q && Q.open != null && Q.done == null); };
/* the set whose quest wants this dungeon, open, or null */
export const questSetAt = (g, siteId) => SET_IDS.find(id => SETS[id].quest === siteId && questOpen(g, id)) || null;

/* -------------------------------------------------------------------- the drop, decided before the contract */
/* {set, p, quest} or null: what the master of this visit leaves beside its hoard if it falls. mine: the Company's own
   contract (only that one is a quest run); squads find pieces too, never the quest's */
export function planSet(g, site, seed, mine){
  if (!site || !g.realm) return null; const r = rng(hashSeed(seed >>> 0, 'set', site.id)), roll = r(), S = fixSets(g);
  const qid = mine ? questSetAt(g, site.id) : null;
  if (qid){ const Q = S.q[qid], miss = missingOf(g, qid); if (miss.length){ const p = Q.runs >= SETQ.sure ? 1 : SETQ.base + SETQ.step*Q.runs;
      if (roll < p) return {set: qid, p: miss[Math.floor(r()*miss.length)], quest: true}; } }
  if (site.grade < SETQ.grade) return null;
  const home = SET_IDS.filter(id => SETS[id].region && SETS[id].region === siteRegion(site)), roll2 = r();
  if (home.length && roll2 < SETQ.home){ const id = home[Math.floor(r()*home.length)]; return {set: id, p: Math.floor(r()*4), quest: false}; }
  if (roll2 >= SETQ.home && roll2 < SETQ.home + SETQ.any) return {set: 'way', p: Math.floor(r()*4), quest: false};      // the wanderers' tokens turn up anywhere
  return null;
}
/* the piece itself, made from the drop's own stream (the same in a watched contract and the summary model) */
export function dropPiece(D, seed, level, floor){ return makeSetPiece(rng(hashSeed(seed >>> 0, 'setpc', D.set, D.p)), level, floor || 0, D.set, D.p); }

/* -------------------------------------------------------------------- after a contract */
/* every set piece the contract brought home is the guild's to know of; the quest's run counted (from guild.js settle) */
export function setSettle(g, run){
  const S = fixSets(g), R = run.result || {}, O = run.ropts || {}, day = dayNo(g), out = [];
  const pieces = [...(run.items || []), ...(R.items || []), ...((run.haul || R.haul || []).map(x => x && x.it))].filter(it => it && it.set && SETS[it.set.id]);
  const seen = new Set(); for (const it of pieces){ const k = it.set.id + ':' + it.set.p; if (seen.has(k)) continue; seen.add(k); out.push(it); noteFound(g, it.set.id, it.set.p, it.name); }
  const qid = O.setQuest; if (qid && S.q[qid] && S.q[qid].done == null){ const Q = S.q[qid]; Q.last = day;
    if (out.some(it => it.set.id === qid)) Q.runs = 0; else Q.runs = (Q.runs || 0) + 1; }
  return out;
}
/* a piece found: the book of what the guild has; the quest opens with the first, closes with the last */
export function noteFound(g, id, p, name){
  const S = fixSets(g), L = S.got[id] || (S.got[id] = []), T = SETS[id]; if (L.includes(p)) return false;
  L.push(p); L.sort(); const first = L.length === 1, whole = L.length >= 4;
  feed(g, whole ? `${name} completes ${T.name}: every piece of it is the guild's now.` : `${name} turns up: a piece of ${T.name}.`);
  if (first) openQuest(g, id, 'found');
  if (whole){ const Q = S.q[id] || (S.q[id] = {open: dayNo(g), runs: 0}); Q.done = dayNo(g); }
  return true;
}
export function openQuest(g, id, why){ const S = fixSets(g); if (S.q[id] && S.q[id].open != null) return false; const T = SETS[id], site = siteById(T.quest);
  S.q[id] = {open: dayNo(g), runs: 0, why}; if (wholeSet(g, id)){ S.q[id].done = dayNo(g); return true; }
  feed(g, `Osric has a tale for the quest book: ${T.name}, and where the rest of it lies${site ? ` (${site.name})` : ''}.`); return true; }

/* -------------------------------------------------------------------- each day */
/* the quests heard of as the Company nears their dungeons; seals made into pieces by the Steward (from the daily round) */
export function setsDay(g){
  if (!g.realm) return; const S = fixSets(g), lv = coLevel(g);
  for (const id of SET_IDS){ if (S.q[id] && S.q[id].open != null) continue; const s = siteById(SETS[id].quest); if (!s || blocked(g, s)) continue;
    if (lv >= siteLevel(g, s) - SETQ.near) openQuest(g, id, 'heard'); }
  for (const id of SET_IDS) if ((S.seals[id] || 0) >= SETQ.seals && missingOf(g, id).length && !sealWhy(g, id)) sealPiece(g, id, 'the Steward');
}

/* -------------------------------------------------------------------- seals and the forge */
/* how many of one piece the guild holds: worn by any hero, in the stash, in the Company's pack, at a forward camp */
export function copiesOf(g, id, p){ let n = 0; const is = it => it && it.set && it.set.id === id && it.set.p === p;
  for (const h of Object.values(g.heroes || {})) for (const sl of SLOTS) if (is((h.gear || {})[sl])) n++;
  for (const it of g.stash || []) if (is(it)) n++;
  for (const it of ((g.company || {}).pack || {}).items || []) if (is(it)) n++;
  for (const it of ((g.realm || {}).camp || {}).stash || []) if (is(it)) n++;
  return n; }
/* the Steward keeps a set piece in the stash while it is the guild's only one of it (sim/guild.js clearStash, tidy) */
export function keepSetPiece(g, it){ if (!(it && it.set && SETS[it.set.id])) return false; const {id, p} = it.set, is = q => q && q.set && q.set.id === id && q.set.p === p;
  if (Object.values(g.heroes || {}).some(h => SLOTS.some(sl => is((h.gear || {})[sl])))) return false;      // a hero wears one: this is a second
  if ((((g.company || {}).pack || {}).items || []).some(is) || ((((g.realm || {}).camp || {}).stash) || []).some(is)) return false;
  return (g.stash || []).find(is) === it; }      // the first of its kind in the stash is kept
/* salvaging a set piece (from sim/guild.js salvage): a seal when another of the same piece is held */
export function sealFrom(g, it){ if (!it || !it.set || !SETS[it.set.id]) return 0; if (copiesOf(g, it.set.id, it.set.p) <= 1) return 0;
  const S = fixSets(g); S.seals[it.set.id] = (S.seals[it.set.id] || 0) + 1; return 1; }
/* why four seals cannot be made into a piece now, or null */
export function sealWhy(g, id){ const S = fixSets(g); if (!SETS[id]) return 'No such set.';
  if (!missingOf(g, id).length) return `Every piece of ${SETS[id].name} is the guild's already.`;
  if ((S.seals[id] || 0) < SETQ.seals) return `It takes ${SETQ.seals} of the set's seals; the guild has ${S.seals[id] || 0}.`;
  if (!((g.rooms || {}).forge > 0)) return 'It wants the forge built at the hall.';
  if (((g.materials || {}).ember || 0) < SETQ.ember) return 'It wants an ember shard for the forge; salvaged legendary gear brings them in.';
  return null; }
/* the forge turns four seals into a missing piece, made at the guild's level (by: 'you' or 'the Steward') */
export function sealPiece(g, id, by){ const why = sealWhy(g, id); if (why) return why;
  const S = fixSets(g), miss = missingOf(g, id), day = dayNo(g), p = miss[Math.floor(rng(hashSeed('seal', id, day, S.seals[id]))()*miss.length)];
  S.seals[id] -= SETQ.seals; g.materials.ember -= SETQ.ember; S.made[id] = day;
  const lv = coLevel(g), it = makeSetPiece(rng(hashSeed('sealpc', id, p, day)), lv, 0, id, p); it.uid = 'i' + (g.nextItem = (g.nextItem || 1), g.nextItem++); it.at = g.clock || 0; it.forged = true;
  (g.stash || (g.stash = [])).push(it); S.lastSeal = {id, p, day, name: it.name};
  feed(g, `The forge turns ${SETQ.seals} seals of ${SETS[id].name} into ${the(it.name)}${by === 'you' ? ', as you asked' : ''}.`); noteFound(g, id, p, it.name);
  return `The forge makes ${the(it.name)}.`; }

/* -------------------------------------------------------------------- the Steward and the quest book */
/* the quest dungeons the Steward may take next (an open set quest, one he has not run in SETQ.every days) */
export function setSites(g){ const S = fixSets(g), day = dayNo(g);
  return SET_IDS.filter(id => questOpen(g, id) && missingOf(g, id).length && !(S.q[id].last != null && day - S.q[id].last < SETQ.every)).map(id => SETS[id].quest).filter(s => siteById(s)); }
/* the quest book's entries (sim/questlog.js questLog): never a count of runs or pieces left */
export function setEntries(g){ const S = fixSets(g), out = [];
  for (const id of SET_IDS){ const Q = S.q[id]; if (!Q || Q.open == null) continue; const T = SETS[id], site = siteById(T.quest), done = Q.done != null, got = gotOf(g, id);
    const have = got.map(p => T.pieces[p][1]), names = T.pieces.map(q => q[1]);
    out.push({key: 'set:' + id, src: 'set', kind: 'AN ITEM SET', tip: 'iset:' + id, main: false, title: T.title, state: done ? 'done' : 'accepted', set: id,
      need: done ? `Every piece of ${T.name} is the guild's.` : `Clear ${site ? site.name : 'its dungeon'}: its master keeps what is left of ${T.name}.`, now: done ? null : `Clear ${site ? site.name : 'its dungeon'} again until the rest of the set turns up.`,
      where: site ? site.name : null, why: T.tale, target: done ? null : {site: T.quest}, by: 'the Steward', canDrop: false, story: T.tale,
      giver: null, say: null, needs: done ? [] : [`The pieces: ${names.join(', ')}.`, have.length ? `The guild has ${have.join(', ')}.` : 'The guild has none of it yet.', 'Each time the Company clears it without a piece, the next is likelier; one always comes in the end.'],
      terms: [`the pieces of ${T.name}, worn by ${T.type ? TYPES[T.type].many : 'any hero'}: two together give ${twoWords(id)}, all four ${SET_POWERS[T.power][0]}`],
      due: {none: 'No set day: the set waits in its dungeon.'}, beats: [], ahead: null, ask: null}); }
  return out; }
/* the two-piece bonus in words */
export const STAT_WORD = {hp: 'health', armour: 'armour', dmg: 'damage', cdr: 'quicker skills', aspd: 'attack speed', crit: 'critical chance', move: 'speed', heal: 'healing', ward: 'stronger wards', find: 'finer finds'};
const pcw = v => { const p = v*100; return (Math.abs(p) < 9.95 ? Math.round(p*10)/10 : Math.round(p)) + '%'; };
export const twoWords = id => Object.entries(SETS[id].two).map(([k, v]) => `+${pcw(v)} ${STAT_WORD[k] || k}`).join(' and ');
export const fourWords = id => { const P = SETS[id].power; return `${SET_POWERS[P][0]}: ${powerText(P, setPowerV(id)).replace(/^([A-Z])(?=[a-z])/, c => c.toLowerCase())}`; };

/* WORN BY in words (iq-m5-302): the set's type, its callings and the paths that join it */
export const wornBy = id => { const T = SETS[id]; return T && T.type ? 'Worn by ' + TYPES[T.type].many + wornByWords(T.type, T.also).replace(/^[^:]+/, '') : 'Worn by any hero, of any type.'; };
/* may this hero wear the set whole for its power: the set's type, home or by path, or a calling the old set kept by name */
export const setFor = (id, h) => { const T = SETS[id]; if (!T || !h) return false; if (!T.type) return true; return typesOf(h).includes(T.type) || (T.also || []).includes(h.cls); };
/* the four-piece power's words read for this hero's seat and name (the same size for every seat; O's per-seat readings) */
export function setReading(id, h, name){ const T = SETS[id], P = SET_POWERS[T.power], R = SET_READS[T.power] || {}, seat = h ? seatOf(h) : 'blow', w = R[seat] || P[7];
  const v = powerText(T.power, setPowerV(id)).length ? w.replace('{v}', (() => { const t = powerText(T.power, setPowerV(id)), m = t.match(/\d+(\.\d+)?%|\d+(\.\d+)? s(econds)?/); return m ? m[0] : ''; })()) : w;
  const s = name ? v.replace(/the wearer's/g, name + '\'s').replace(/the wearer/g, name) : v; return s.replace(/^([a-z])/, c => c.toUpperCase()); }
/* the tips (view/tips.js adds them): every set, its quest, seals; a function, as the sites are read once everything has loaded */
export const setTips = () => Object.assign({
  itemSet: {title: 'Item sets', what: 'Six sets of four pieces in the legendary band, drawn in sea-green, each with its own trim and colour on the hero.', forWhat: 'Two pieces of a set worn together give its stats; all four give its power, for the callings it is made for.',
    how: 'Masters of Grade V and harder dungeons in a set\'s home drop its pieces now and then; each set\'s quest dungeon always gives one in the end. The Steward fits pieces by the card\'s numbers.'},
  setSeal: {title: 'Set seals', what: 'What a second copy of a set piece is worth: salvaged, it gives its set\'s seal.', forWhat: 'Four seals and an ember shard make a piece of the set the guild is missing.',
    how: `The Steward salvages a second copy and keeps the first. At the forge, ${SETQ.seals} seals and an ember shard make a piece of the set the guild is missing: the Steward does it as soon as he can, or press MAKE A PIECE on the forge's SETS tab.`},
  setQuest: {title: 'A set\'s quest', what: 'One dungeon in each set\'s home keeps what is left of it.', forWhat: 'Clearing it again and again is the sure way to finish the set: a piece always comes in the end.',
    how: 'In the quest book once a piece is found or the Company nears that dungeon\'s level. Each clear without a piece makes the next likelier. PURSUE NOW sends the Company; the Steward goes now and then.'}
}, Object.fromEntries(SET_IDS.map(id => [`iset:${id}`, {title: SETS[id].name, what: SETS[id].tale, forWhat: `Two pieces: ${twoWords(id)}. All four: ${fourWords(id)}`,
  how: `${wornBy(id)} ${SETS[id].region ? 'Masters of its home region\'s Grade V and harder dungeons drop its pieces now and then' : 'Its pieces turn up in any Grade V or harder dungeon, rarely'}, and its quest is at ${(siteById(SETS[id].quest) || {}).name || 'one of them'}.`}])));
