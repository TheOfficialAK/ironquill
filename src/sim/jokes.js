/* Jokes a party keeps from one dungeon to a later one (24 Dec, the owner: "yes build"; their words are private), for parties
   of up to six and a guild of any size (24 Dec: "double it now ... parties of 6, and the eventual growth of the guild").
   The words are sim/talklines/jokes1.js to jokes5.js; this is who shares one and when it may come back.
   g.jokes, one row a joke: {id, o whose joke it is, by who had it with them, in everybody who was there or was told of it,
   k how often it has come back, d the day it was last heard, h begun out of sight and not yet heard in a contract}. A save
   with none reads as no jokes yet, and a build that does not know the field leaves it alone. A contract is handed them as it
   starts (startOf), so it replays the same, and writes back only what was said to its end (settle). Away from it jokes pass
   once a day between heroes who really are together (jokesTogether, from sim/bonds.js). Talk only: nothing else reads it.
   What goes first: a joke begun out of sight and never heard; the names of heroes who left; then one done with long ago
   begins again with others. There is never more than one row a joke, so the save cannot grow with the guild. */
import j1 from './talklines/jokes1.js'; import j2 from './talklines/jokes2.js'; import j3 from './talklines/jokes3.js'; import j4 from './talklines/jokes4.js'; import j5 from './talklines/jokes5.js';
import { parseTalk } from './lifefacts.js'; import { rng, hashSeed } from './rng.js';
/* p, fresh: how often a quiet moment takes one up again, or starts one; open: this many alive among those present and no new one starts;
   rest: days it lies between; mourn: days before one whose owner has left is spoken of; bond: friends enough to start one;
   ear: paces it is overheard; ask: seconds before somebody asks what that was; names: the most who share one; cap: a guard;
   again: days unheard before one may begin anew with others; out: out of sight, how many alive, how often one begins, how
   many tellings a day, days before one never heard is let go */
export const JOKE = {p: .22, fresh: .06, stages: 3, open: 6, rest: 3, mourn: 10, bond: .15, ear: 14, ask: 40, cap: 60, names: 12, again: 200, out: {live: 10, p: .2, tell: 2, days: 60}};
let LIB = null;
export const jokeLibrary = () => LIB || (LIB = parseTalk([j1, j2, j3, j4, j5]));
const DAY = 1800 /* sim/hall.js's own */, rows = g => Array.isArray(g.jokes) ? g.jokes.filter(j => j && j.id && j.o && j.by && Array.isArray(j.in)) : [];
const today = g => Math.floor((g.clock || 0)/DAY), old = (g, j) => !!j.h || today(g) - (j.d || 0) >= JOKE.again;
/* the ones nobody has: never told, else one begun out of sight, else one done with long ago, else one forgotten */
const free = (L, R, isOld) => { const row = t => R.find(j => j.id === t.id); for (const ok of [j => !j, j => j && isOld(j) && j.h, j => j && isOld(j) && (j.k || 0) >= JOKE.stages, j => j && isOld(j)]){ const F = L.filter(t => ok(row(t))); if (F.length) return F; } return []; };
/* who is written down: its owner, whoever had it with them, then the rest; fewer once it is done with */
const who = (g, j, more) => [...new Set([j.o, j.by, ...j.in, ...(more || [])])].filter(n => (g.heroes || {})[n]).slice(0, j.k >= 9 ? 2 : j.k >= JOKE.stages ? 6 : JOKE.names);
/* a hero let go (sim/dismiss.js): off every joke but the ones that are about them, which their friends may still speak of; one
   they told passes to another who is in on it, and goes when nobody is left who heard it */
export function jokesLeave(g, n){ if (!Array.isArray(g.jokes)) return;
  g.jokes = g.jokes.filter(j => { if (!j || !Array.isArray(j.in)) return true; j.in = j.in.filter(x => x !== n); if (j.by === n) j.by = j.in.find(x => x !== j.o) || ''; return !!j.by; }); }
/* one of ours: the party's own, or a squad of the guild's beside it */
export const isOurs = h => h.ally == null || h.sq != null;
/* as a contract starts */
export const jokesFor = g => rows(g).map(j => ({id: j.id, o: j.o, by: j.by, in: j.in.slice(), k: j.k || 0, up: today(g) - (j.d || 0) >= JOKE.rest, gone: !(g.heroes || {})[j.o], late: today(g) - (j.d || 0) >= JOKE.mourn, old: old(g, j), h: j.h || 0}));
const mine = run => run.talk.jokes || (run.talk.jokes = {said: [], tried: new Set()});
/* the joke for this quiet moment: [topic, the word its line must carry, a, b, the one it is about, the row it came from] or
   null. st: the Company's own who are up; calm: well in, and nothing just fought */
export function pickJoke(run, B, st, calm){ const J = mine(run), said = J.said, L = jokeLibrary(), at = n => st.find(h => h.name === n), T = id => L.find(t => t.id === id), did = v => said.some(s => s.v === v), kept = run.jokes || [];
  /* somebody who was not in on it asks, once it has come up in front of them */
  for (const s of said) if (s.v === 'back' && run.t - s.t > JOKE.ask && !J.tried.has('tell' + s.id)){ const own = at(s.o), out = own && st.filter(h => !s.in.includes(h.name) && s.near.includes(h.name)), a = own && st.filter(h => h !== own && s.in.includes(h.name));
    if (out && out.length && a.length && s.in.length < JOKE.names) return [T(s.id), 'tell', B.pick(a), B.pick(out), s.o, s, 'tell']; }
  if (B() < JOKE.p){ const ok = [];
    for (const j of kept){ const t = T(j.id), by = at(j.by) || st.find(h => h.name !== j.o && j.in.includes(h.name)); if (!t || !by) continue;
      if (!j.gone && j.up && j.k < JOKE.stages && at(j.o) && !did('back')) ok.push([t, String(j.k + 1), by, at(j.o), j.o, j, 'back']);
      if (j.gone && j.late && j.k > 0 && j.k < 9 && calm && !did('gone') && !did('back')) for (const h of st) if (h !== by && j.in.includes(h.name)){ ok.push([t, 'gone', by, h, j.o, j, 'gone']); break; } }
    if (ok.length) return B.pick(ok); }
  if (!did('new') && kept.filter(j => j.k < JOKE.stages && at(j.o)).length < JOKE.open && B() < JOKE.fresh){ const left = free(L, kept, j => j.old), [a, b] = B.shuffle(st.slice());
    if (left.length && a && b && ((run.bonds || {})[[a.name, b.name].sort().join('|')] || 0) >= JOKE.bond) return [B.pick(left), 'new', a, b, b.name, null, 'new']; }
  return null; }
/* the others present who may join in: anybody as one starts, afterwards only those in on it */
export const inOn = (P, st) => { const [, , a, b, o, j, v] = P; return st.filter(h => h !== a && h !== b && (v === 'new' || v !== 'tell' && j.in.includes(h.name) && h.name !== o)); };
/* said to its end: the whole party was there for one that starts; one that comes back is heard by those near. Who was there for it (one that comes back is not explained by being overheard) */
export function jokeSaid(run, c){ const [t, , a, b, o, j, v] = c.joke, J = mine(run), up = run.heroes.filter(h => isOurs(h) && h.alive && !h.downed && !h.asleep), close = up.filter(h => Math.hypot(h.x - a.x, h.y - a.y) <= JOKE.ear), near = (v === 'new' ? up.filter(h => h.ally == null || close.includes(h)) : close).map(h => h.name);
  if (v === 'tell') J.tried.add('tell' + t.id); J.said.push({id: t.id, v, o, by: j ? j.by : a.name, in: v === 'new' ? near : v === 'tell' ? [...j.in, b.name] : j.in.slice(), near, t: run.t}); }
/* as a contract is settled */
export function keepJokes(g, run){ const J = run.talk && run.talk.jokes; if (!J || !J.said.length) return; const R = rows(g), d = today(g);
  for (const s of J.said){ let j = R.find(q => q.id === s.id); if (s.v === 'new'){ if (j && !old(g, j) || !(g.heroes || {})[s.o]) continue; if (j) R.splice(R.indexOf(j), 1); R.push(j = {id: s.id, o: s.o, by: s.by, in: [], k: 0, d}); } else if (!j || j.o !== s.o) continue;
    j.d = d; delete j.h; if (s.v === 'back') j.k = Math.min(JOKE.stages, (j.k || 0) + 1); if (s.v === 'gone') j.k = 9;      /* (9: said once of somebody who has left, and then let lie) */
    j.in = who(g, j, s.in); }
  put(g, R); }
const put = (g, R) => { g.jokes = R.sort((p, q) => (p.d || 0) - (q.d || 0)).slice(-JOKE.cap); };
/* away from a contract: groups are the heroes really together today (at home, out with a squad, back from a hunt); one is
   told to somebody new, and now and then two friends start one. The Company's own hear theirs where it can be watched */
export function jokesTogether(g, groups, salt, begin){ const G = groups.map(N => N.filter(n => g.heroes[n]).sort()).filter(N => N.length > 1), d = today(g), co = (g.company || {}).members || [];
  const R = rows(g).filter(j => !j.h || d - (j.d || 0) <= JOKE.out.days), r = rng(hashSeed('jokes', salt, ((g.realm || {}).seed || 0) | 0, d)), live = R.filter(j => j.k < JOKE.stages && g.heroes[j.o]); let n = 0;
  if (G.length) for (let i = 0; i < JOKE.out.tell && live.length; i++){ const N = r.pick(G), j = r.pick(live); if (j.in.length >= JOKE.names || !j.in.some(q => N.includes(q))) continue;
    const L = N.filter(q => !j.in.includes(q) && !co.includes(q)); if (L.length){ j.in = who(g, j, [r.pick(L)]); n++; } }
  if (begin && G.length && live.filter(j => !co.includes(j.o)).length < JOKE.out.live && r() < JOKE.out.p){ const N = r.pick(G), [a, b] = r.shuffle(N.slice()), F = jokeLibrary().filter(t => !R.some(j => j.id === t.id));
    if (!co.includes(b) && F.length > JOKE.out.live && ((g.bonds || {})[[a, b].sort().join('|')] || 0) >= JOKE.bond && live.filter(j => j.in.includes(a) && j.in.includes(b)).length < 3){ R.push({id: r.pick(F).id, o: b, by: a, in: [b, a], k: 0, d, h: 1}); n++; } }
  if (n || R.length !== (g.jokes || []).length) put(g, R); }
