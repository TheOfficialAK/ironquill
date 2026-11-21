// Friends' talk (iq-m5-326; the user, 19 Nov: "this is not what or how friends speak. the language and conversation
// library need major expansion"): what friends say to each other between things, by place and voice: food, sleep, sore
// feet, the weather, teasing and running jokes between particular heroes, gossip, tonight's plans, home and family,
// money, small complaints, something odd just seen, a song, an animal, the road, a comfortable silence; exchanges that
// drift on past their answer, questions left hanging, half-answers. Drawn beside everyday talk (sim/everyday.js), so
// every caller of it (the views' chatter, a lull inside, the road, the fire) hears it. Cosmetic: picked on the caller's
// own random; the lines are private (counts only, friendsCounts).
import { TOWN } from './friendsTown.js';
import { HALL } from './friendsHall.js';
import { CAMP } from './friendsCamp.js';
import { ROAD } from './friendsRoad.js';
import { DEEP } from './friendsDeep.js';
import { PAIRS, GROUP, NEWBIE, SQUAD } from './friendsPairs.js';
export { PAIRS, GROUP, NEWBIE, SQUAD };
export const FRIENDS = {town: TOWN, hall: HALL, camp: CAMP, road: ROAD, dungeon: DEEP};
/* how often, against the rest (the callers weigh their pools by these) */
export const FRIEND_TUNE = {pair: .14, group: .1, newbie: .16, squad: .5, squadEx: .3};
const tagOf = s => { const m = /^\{([a-z]+)\}/.exec(String(s)); return m ? m[1] : null; };
const quiet = s => /^(\{[a-z]+\})?quiet\|/.test(String(s));
/* a line or an exchange fits now: its moment's tag holds; with a friend hurt only the quiet ones; a {hurt} line only then */
const fits = (s, C, grave) => { const t = tagOf(s); return (!t || !!(C && C.has(t))) && (!grave || quiet(s)); };
export const plain = s => String(s).replace(/^(\{[a-z]+\})?([a-z]+\|)+/, '').replace(/^\{[a-z]+\}/, '');
export const parts = s => plain(s).split(' / ');
/* a hero's lines here, raw (the caller strips the tag and mood), the place's shared lines and the voice's own */
export function friendsSay(where, voice, grave, C){ const P = FRIENDS[where]; if (!P) return []; return [...P.any.say, ...((P[voice] || {}).say || [])].filter(s => fits(s, C, grave)); }
/* an exchange here: its lines, plain, two to four (the opener's, then in turn the others') */
export function friendsEx(where, voice, r, grave, C){ const P = FRIENDS[where]; if (!P) return null; const L = [...P.any.ex, ...((P[voice] || {}).ex || [])].filter(s => fits(s, C, grave)); return L.length ? parts(L[Math.floor(r()*L.length)]) : null; }
/* a running joke between two founders who are both there: {a, b, lines} or null */
export function pairEx(names, r, grave, said){ if (grave) return null; const here = new Set(names), L = PAIRS.filter(p => here.has(p.a) && here.has(p.b)).flatMap(p => p.ex.map(e => ({a: p.a, b: p.b, lines: parts(e)}))).filter(x => !(said && said(x.lines[0])));
  return L.length ? L[Math.floor(r()*L.length)] : null; }
/* five or six together, drifting: the lines in turn (opener first), or null */
export function groupEx(where, n, r, grave, said){ if (grave || n < 5) return null; const L = GROUP.filter(x => x.w.split(',').includes(where) && !(said && said(x.lines[0]))); return L.length ? L[Math.floor(r()*L.length)].lines.slice(0, n) : null; }
/* a newcomer's everyday question, or a founder's to them: {first: 'N' | 'F', lines} */
export function newbieEx(r, grave, said){ if (grave) return null; const L = NEWBIE.filter(s => !(said && said(parts(s.slice(3))[0]))); if (!L.length) return null; const s = L[Math.floor(r()*L.length)];
  const ls = s.split(' / ').map(x => x.replace(/^[NF]: /, '')); return {first: s[0], lines: ls}; }
/* a squad's talk: the speaker's squad (q.leader the captain), a line in their voice as captain or as a member */
export const squadOf = (g, name) => ((g && g.squads && g.squads.list) || []).find(q => q && (q.members || []).includes(name)) || null;
export function squadSay(isCap, voice, grave, cap){ const T = SQUAD[isCap ? 'captain' : 'member'], L = (T[voice] || T.stoic).filter(s => !grave || quiet(s)); return L.map(s => plain(s).replace(/\{cap\}/g, cap)); }
export function squadEx(r, grave){ const L = SQUAD.ex.filter(s => !grave || quiet(s)); return L.length ? parts(L[Math.floor(r()*L.length)]) : null; }
/* counts for the docs and the checks (never the lines) */
export function friendsCounts(){ let say = 0, ex = 0, drift = 0, hang = 0;
  for (const P of Object.values(FRIENDS)) for (const V of Object.values(P)){ say += (V.say || []).length; for (const e of V.ex || []){ ex++; const n = e.split(' / ').length; if (n > 2) drift++; if (/\?$/.test(plain(e).split(' / ').pop())) hang++; } }
  for (const V of Object.values(FRIENDS)) for (const s of Object.values(V).flatMap(x => x.say || [])) if (/\?$/.test(plain(s))) hang++;
  const sq = Object.values(SQUAD.captain).flat().length + Object.values(SQUAD.member).flat().length;
  return {say, ex, drift, hang, pairs: PAIRS.reduce((a, p) => a + p.ex.length, 0), group: GROUP.length, newbie: NEWBIE.length, squad: sq, squadEx: SQUAD.ex.length}; }
