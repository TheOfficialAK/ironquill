/* Who holds the hall (27 Dec, the user, of 57 heroes stood round a wave of ten: "57 heroes seems like an overkill? was it
   really necessary", "it's not really a numbers game right?"): one judgement for every raid, a guild's, the Cult's, a horde's
   or a great beast's. A hero is worth what they can do in a fight (level, gear, path and skills by the item card's own
   figures), never a head; a line with nobody who heals or nobody to stand in front is worth less than its heroes; and the
   fewest who make it a fair fight hold the gate, the best fitted first in a sound mix, about half the guild at the very
   most unless the hall would fall without more. The rest at home see everyone into the shelter and keep its door, and come
   out a party at a time only if the line grows thin (sim/run.js reserves). Reads only, no dice */
import { powerAt, gradeOfLevel } from './realm.js';
import { injured } from './hall.js';
import { expectedKit } from './run.js';
import { strength } from './callsquads.js';
import { isFront, isHealer, trueHealer } from './classes.js';
import { emJoins, emLevel } from './emeritus.js';

export const LINE = {fair: 72,      // in a hundred of what comes: a hard fight the hall should win (played: a few go down; at eighty and more nobody does, and about sixty is the toss of a coin)
  half: .5, slim: 65,               // the share of the guild that holds a line at the most, and how weak it must still be for more to be called
  least: 4,                         // never fewer than a party
  raid: 1.35,                       // what a raiding guild's heroes ask of a line, for their own worth: the fight they bring is even, not a horde's
  lone: .85,                        // what a line of three or more is worth with nobody who heals, and again with nobody in front
  kit: [.5, 1.8]};                  // how far gear and skills move a hero's worth either way
/* a hero's fighting worth in levels' own measure (powerAt): the item card's strength against what is usual for the calling at that level */
const USUAL = new Map(), KIT = new WeakMap();
function usual(cls, lv){ const k = cls + lv; let v = USUAL.get(k); if (v == null){ const E = expectedKit(gradeOfLevel(lv)); v = strength({heroes: {usual: {cls, lv}}}, ['usual'])*Math.sqrt(E.off*E.def); USUAL.set(k, v); } return v; }
export function kitOf(g, n){ const h = g.heroes[n], k = [h.lv, h.sub].concat(Object.values(h.gear || {}).map(it => it ? it.uid + ':' + it.power : 0)).join('|'), was = KIT.get(h); if (was && was.k === k) return was.v;
  const v = Math.max(LINE.kit[0], Math.min(LINE.kit[1], strength(g, [n])/usual(h.cls, h.lv || 1))); KIT.set(h, {k, v}); return v; }
export const worth = (g, n) => powerAt(g.heroes[n].lv || 1)*(g.host ? 1 : kitOf(g, n));      /* (g.host: another guild's hall, sim/warband.js hostLine, its heroes kitted as their level and rank have it) */
/* what these heroes are worth together; bare: without Alastair, who joins every raid he is well enough for */
export function weigh(g, names, bare){ const L = [...names].filter(n => g.heroes[n] && !injured(g, g.heroes[n])), c = n => g.heroes[n].cls;
  const k = L.length < 3 ? 1 : (L.some(n => isHealer(c(n))) ? 1 : LINE.lone)*(L.some(n => isFront(c(n))) ? 1 : LINE.lone);
  return L.reduce((a, n) => a + worth(g, n), 0)*k + (!bare && !g.host && emJoins(g, 'raid') ? powerAt(emLevel(g)) : 0); }
/* what a raiding party asks of the line, in weigh's measure (a horde's or a beast's: sim/monraid.js monNeed) */
export const raidNeed = raiders => LINE.raid*raiders.reduce((a, q) => a + powerAt(q.lv || 1)*(q.ltK || 1), 0);
/* best fitted first, in a sound mix: of every five someone to stand in front and someone who heals, a cleric before any other */
export function fitted(g, names){ const L = [...names].filter(n => g.heroes[n] && !injured(g, g.heroes[n])).sort((a, b) => worth(g, b) - worth(g, a) || (a < b ? -1 : 1)), c = n => g.heroes[n].cls, out = [];
  const take = f => { const i = L.findIndex(f); return i >= 0 && !!out.push(L.splice(i, 1)[0]); };
  while (L.length){ take(n => isFront(c(n))); take(n => trueHealer(c(n))) || take(n => isHealer(c(n))); for (let i = 0; i < 3 && L.length; i++) out.push(L.shift()); } return out; }
export const most = g => Math.max(LINE.least, Math.round((g.size || Object.keys(g.heroes).length)*LINE.half));
/* the line against what comes (need, in weigh's measure): `first` stand whatever (the watch on post, a squad called home for
   it), then the best fitted of the rest until it is a fair fight */
export function pickLine(g, names, need, first){ need = Math.max(1, need); const F = new Set(first || []), all = [...names].filter(n => g.heroes[n] && !injured(g, g.heroes[n])), line = all.filter(n => F.has(n)), cap = most(g), have = () => 100*weigh(g, line)/need;
  for (const n of fitted(g, all.filter(n => !F.has(n)))){ const v = have(); if (line.length >= LINE.least && (v >= LINE.fair || line.length >= cap && v >= LINE.slim)) break; line.push(n); }
  const S = new Set(line); return {line, rest: all.filter(n => !S.has(n)), now: Math.round(have())}; }
