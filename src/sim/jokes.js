/* Jokes a party keeps from one dungeon to a later one (24 Dec, the owner: "yes build"; their words are private).
   The words are sim/talklines/jokes1.js and jokes2.js; this is who shares one and when it may come back.
   g.jokes, one row a joke: {id, o whose joke it is, by who had it with them, in everybody who was there or was told of it,
   k how often it has come back, d the day it was last heard}. A save with none reads as no jokes yet, and a build that
   does not know the field leaves it alone. A contract is handed them as it starts (startOf), so it replays the same, and
   writes back only what was said to its end (settle). Talk only: nothing else reads it. */
import j1 from './talklines/jokes1.js'; import j2 from './talklines/jokes2.js'; import { parseTalk } from './lifefacts.js';
/* p, fresh: how often a quiet moment takes one up again, or starts one; open: this many alive among those present and no new one starts;
   rest: days it lies between; mourn: days before one whose owner has left is spoken of; bond: friends enough to start one;
   ear: paces it is overheard; ask: seconds before somebody asks what that was; cap, names: the most a save ever holds */
export const JOKE = {p: .22, fresh: .06, stages: 3, open: 6, rest: 3, mourn: 10, bond: .15, ear: 14, ask: 40, cap: 40, names: 10};
let LIB = null;
export const jokeLibrary = () => LIB || (LIB = parseTalk([j1, j2]));
const DAY = 1800 /* sim/hall.js's own */, rows = g => Array.isArray(g.jokes) ? g.jokes.filter(j => j && j.id && j.o && j.by && Array.isArray(j.in)) : [];
const today = g => Math.floor((g.clock || 0)/DAY);
/* as a contract starts */
export const jokesFor = g => rows(g).map(j => ({id: j.id, o: j.o, by: j.by, in: j.in.slice(), k: j.k || 0, up: today(g) - (j.d || 0) >= JOKE.rest, gone: !(g.heroes || {})[j.o], late: today(g) - (j.d || 0) >= JOKE.mourn}));
const mine = run => run.talk.jokes || (run.talk.jokes = {said: [], tried: new Set()});
/* the joke for this quiet moment: [topic, the word its line must carry, a, b, the one it is about, the row it came from] or
   null. st: the Company's own who are up; calm: well in, and nothing just fought */
export function pickJoke(run, B, st, calm){ const J = mine(run), said = J.said, L = jokeLibrary(), at = n => st.find(h => h.name === n), T = id => L.find(t => t.id === id), did = v => said.some(s => s.v === v), kept = run.jokes || [];
  /* somebody who was not in on it asks, once it has come up in front of them */
  for (const s of said) if (s.v === 'back' && run.t - s.t > JOKE.ask && !J.tried.has('tell' + s.id)){ const own = at(s.o), out = own && st.filter(h => !s.in.includes(h.name) && s.near.includes(h.name)), a = own && st.filter(h => h !== own && s.in.includes(h.name));
    if (out && out.length && a.length) return [T(s.id), 'tell', B.pick(a), B.pick(out), s.o, s, 'tell']; }
  if (B() < JOKE.p){ const ok = [];
    for (const j of kept){ const t = T(j.id), by = at(j.by); if (!t || !by) continue;
      if (!j.gone && j.up && j.k < JOKE.stages && at(j.o) && !did('back')) ok.push([t, String(j.k + 1), by, at(j.o), j.o, j, 'back']);
      if (j.gone && j.late && j.k > 0 && j.k < 9 && calm && !did('gone') && !did('back')) for (const h of st) if (h !== by && j.in.includes(h.name)){ ok.push([t, 'gone', by, h, j.o, j, 'gone']); break; } }
    if (ok.length) return B.pick(ok); }
  if (!did('new') && kept.filter(j => j.k < JOKE.stages && at(j.o) && at(j.by)).length < JOKE.open && B() < JOKE.fresh){ const left = L.filter(t => !kept.some(j => j.id === t.id)), [a, b] = B.shuffle(st.slice());
    if (left.length && a && b && ((run.bonds || {})[[a.name, b.name].sort().join('|')] || 0) >= JOKE.bond) return [B.pick(left), 'new', a, b, b.name, null, 'new']; }
  return null; }
/* said to its end: who was there for it (one that comes back is not explained by being overheard) */
export function jokeSaid(run, c){ const [t, , a, b, o, j, v] = c.joke, J = mine(run), near = run.heroes.filter(h => h.ally == null && h.alive && !h.downed && !h.asleep && Math.hypot(h.x - a.x, h.y - a.y) <= JOKE.ear).map(h => h.name);
  if (v === 'tell') J.tried.add('tell' + t.id); J.said.push({id: t.id, v, o, by: j ? j.by : a.name, in: v === 'new' ? near : v === 'tell' ? [...j.in, b.name] : j.in.slice(), near, t: run.t}); }
/* as a contract is settled */
export function keepJokes(g, run){ const J = run.talk && run.talk.jokes; if (!J || !J.said.length) return; const R = rows(g), d = today(g);
  for (const s of J.said){ let j = R.find(q => q.id === s.id); if (!j){ if (s.v !== 'new') continue; R.push(j = {id: s.id, o: s.o, by: s.by, in: [], k: 0, d}); } else if (s.v === 'new') continue;
    j.in = [...new Set([...j.in, ...s.in])].filter(n => n === j.o || n === j.by || (g.heroes || {})[n]).slice(-JOKE.names); j.d = d; if (s.v === 'back') j.k = Math.min(JOKE.stages, (j.k || 0) + 1); if (s.v === 'gone') j.k = 9; }      /* (9: said once of somebody who has left, and then let lie) */
  g.jokes = R.sort((p, q) => (p.d || 0) - (q.d || 0)).slice(-JOKE.cap); }
