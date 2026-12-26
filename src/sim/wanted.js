/* WANTED (the owner, 14 Dec: "can we have somewhere the steward or something, tell me what class we need for the squads so
   i don't end up hiring 20 bards by accident. squads can request based on what balances and makes a squad effective").
   Each squad reads its own line-up against a balanced party for its size and asks for what it lacks; the Steward rolls
   the asks up into one list (THE MUSTER BOARD's head, the tavern), and each recruit at the tavern says which squad's ask
   it answers, or that no squad needs its calling. Suggestions only: hiring is never blocked, but hiring a calling nobody
   asked for shows one plain line first (the tavern's HIRE). Rival guilds hire by the same asks (sim/rivals.js).
   A balanced party (four, five or six strong, sim/squads.js SQUAD_SIZE):
   - the front: a knight or paladin who tanks (a berserker holds it at a pinch, and the squad asks for a proper tank);
   - a healer: a cleric or a paladin; five strong or more it must have one, a Cleric first (the owner, 14 Dec: "at 5 or
     more squads should look for a healer ... preferably ... a paladin a minimum"), and a paladin is no true healer in a
     squad of any size (the user, 26 Dec), so a paladin alone still asks for a cleric;
   - damage both ways: one who fights close (berserker, rogue) and one at range (ranger, mage, warlock), a second at range
     six strong;
   - five strong or more, one more seat for any damage or a bard; never more than one bard.
   A squad asks only for the seats it has open (seatsOf); what it lacks with every seat full is said on its card as a swap
   to think about, not a hire. A hero in no squad who answers an ask comes before a hire (the Steward seats them first).
   Level counts: a recruit far below the squad's level answers its ask but is said to be behind. Pure: reads the guild. */
import { mid } from './squadnames.js';
import { CALLINGS, className, HEAL_AT, trueHealer } from './classes.js';
import { fixSquads, squadSize, seatsOf, squadCap, SQUAD_SIZE } from './squads.js';
import { fixCompany } from './company.js';
import { postBound } from './hall.js';
import { rankIndex } from './ranks.js';

export const WANT = {behind: 8, bards: 1};
const TANK = ['knight', 'paladin'], CLOSE = ['berserker', 'rogue'], FAR = ['ranger', 'mage', 'warlock'];
/* the asks a squad can make, what answers each, and the plain words */
export const ROLES = {
  front:  {fits: ['knight', 'paladin', 'berserker'], word: 'tank', words: 'tanks', why: 'nobody holds the front'},
  tank:   {fits: TANK, word: 'tank', words: 'tanks', why: 'only a berserker holds the front'},
  heal:   {fits: ['cleric', 'paladin'], word: 'healer', words: 'healers', why: 'nobody heals'},
  cleric: {fits: ['cleric'], word: 'Cleric', words: 'Clerics', why: 'only a paladin heals'},
  close:  {fits: CLOSE, word: 'close fighter', words: 'close fighters', why: 'nobody fights close'},
  far:    {fits: FAR, word: 'ranged fighter', words: 'ranged fighters', why: 'too few fight at range'},
  flex:   {fits: CLOSE.concat(FAR, ['bard']), word: 'fighter or Bard', words: 'fighters or Bards', why: 'a seat for more damage or a song'}
};
export const fitsRole = (cls, role) => !!ROLES[role] && ROLES[role].fits.includes(cls);

/* what a line-up of these callings lacks for a balanced party of n, in the order it matters (hard asks first), and the
   callings it has more of than it needs */
export function roleNeeds(clsList, n){
  const left = clsList.slice(), out = [], take = (pred) => { const i = left.findIndex(pred); return i < 0 ? null : left.splice(i, 1)[0]; };
  // the healer first: a cleric, else a paladin (who then holds the front too)
  let healer = take(c => c === 'cleric'), palBoth = false;
  if (!healer){ healer = take(c => c === 'paladin'); if (healer){ palBoth = !left.some(c => TANK.includes(c) || c === 'berserker'); } }
  if (!healer) out.push({role: 'heal', hard: true}); else if (!trueHealer(healer)) out.push({role: 'cleric', hard: false});      /* (whatever its size: a paladin is no true healer, the user, 26 Dec) */
  // the front
  const tank = palBoth ? 'paladin' : take(c => TANK.includes(c)), front = tank || take(c => c === 'berserker');
  if (!front) out.push({role: 'front', hard: true}); else if (!tank) out.push({role: 'tank', hard: false});
  // damage both ways
  if (!take(c => CLOSE.includes(c))) out.push({role: 'close', hard: true});
  if (!take(c => FAR.includes(c))) out.push({role: 'far', hard: true});
  if (n >= 6 && !take(c => FAR.includes(c))) out.push({role: 'far', hard: false});
  if (n >= HEAL_AT && !take(c => CLOSE.includes(c) || FAR.includes(c)) && !take(c => c === 'bard')) out.push({role: 'flex', hard: false});
  // more of a calling than the party needs: a second bard, a third tank, a second healer under five
  const bards = clsList.filter(c => c === 'bard').length, surplus = [];
  if (bards > WANT.bards) surplus.push('bard');
  return {need: out, surplus};
}

const lvOf = (g, names) => names.length ? names.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/names.length : 1;
/* the heroes the Steward could seat without a hire: outside the Company, in no squad, on a party job, not tied to a post */
function spareHeroes(g, S){
  const C = fixCompany(g).members, inSq = new Set(S.list.flatMap(q => q.members));
  return Object.entries(g.heroes).filter(([n, h]) => !C.includes(n) && !inSq.has(n) && h.duty === 'party' && !postBound(h) && h.sqPin !== 'none').map(([n]) => n);
}
/* one squad's asks: {q, asks: [{role, hard, why}], swap: [roles it lacks with no seat open], open} */
export function squadNeeds(g, q){
  const n = squadSize(g), cls = q.members.map(m => (g.heroes[m] || {}).cls).filter(Boolean), R = roleNeeds(cls, n);
  const open = Math.max(0, seatsOf(g, q) - q.members.length), asks = R.need.slice(0, open).map(a => Object.assign({why: ROLES[a.role].why}, a));
  return {q, open, asks, swap: R.need.slice(open).filter(a => a.hard || (a.role === 'cleric' && spareHeroes(g, fixSquads(g)).some(m => trueHealer(g.heroes[m].cls)))).map(a => a.role), surplus: R.surplus, lv: lvOf(g, q.members)};
}
/* the Steward's list: every squad's asks (and a new squad's, while there is room for one), each answered first by a hero in
   no squad, the rest to hire. wants: [{q (null for a new squad), role, hard, seat (a spare hero's name) or null}] */
export function stewardWanted(g){
  const S = fixSquads(g), spare = spareHeroes(g, S), wants = [];
  const L = S.list.slice().sort((a, b) => a.id - b.id);
  for (const q of L){ const N = squadNeeds(g, q); for (const a of N.asks) wants.push({q, role: a.role, hard: a.hard, lv: N.lv, seat: null}); }
  // the next squad, while the hall has room for one: what the heroes in no squad lack for a party of their own
  const n = squadSize(g);
  if (L.length < squadCap(g)){ const R = roleNeeds(spare.map(m => g.heroes[m].cls), n); const k = Math.max(0, n - spare.length);
    for (const a of R.need.filter(a => a.hard).slice(0, k)) wants.push({q: null, role: a.role, hard: true, lv: lvOf(g, spare), seat: null}); }
  // a spare hero answers a squad's ask before a hire (hard asks first, then by the squad)
  const left = spare.slice(); for (const w of wants.filter(w => w.q).sort((a, b) => (b.hard - a.hard))){
    const i = left.findIndex(m => fitsRole(g.heroes[m].cls, w.role)); if (i >= 0) w.seat = left.splice(i, 1)[0]; }
  const hire = wants.filter(w => !w.seat);
  return {wants, hire, spare: left, line: wantedLine(g, hire)};
}
/* "Need: 2 tanks, 1 Cleric. Enough Bards." */
export function wantedLine(g, hire){
  const by = {}; for (const w of hire){ const k = w.role === 'tank' ? 'front' : w.role; by[k] = (by[k] || 0) + 1; }
  const parts = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([r, k]) => `${k} ${k === 1 ? ROLES[r].word : ROLES[r].words}`);
  const asked = new Set(hire.flatMap(w => ROLES[w.role].fits));
  const enough = CALLINGS.filter(c => !asked.has(c) && Object.values(g.heroes).some(h => h.cls === c)).map(c => className(c) + 's');
  const tail = enough.length ? ` Enough ${list(enough.slice(0, 4))}${enough.length > 4 ? ' and the rest' : ''}.` : '';
  return parts.length ? `Need: ${list(parts)}.${tail}` : `No squad lacks a calling right now.${tail}`;
}
const list = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
/* what a recruit (or any hero of this calling and level) would answer: {q, role, hard, behind} or null */
export function recruitFit(g, p, W){
  W = W || stewardWanted(g);
  const hit = W.hire.filter(w => fitsRole(p.cls, w.role)).sort((a, b) => (b.hard - a.hard) || ((a.q ? 0 : 1) - (b.q ? 0 : 1)))[0];
  if (!hit) return null;
  const gap = Math.round(hit.lv - (p.lv || 1));
  return {q: hit.q, role: hit.role, hard: hit.hard, behind: gap >= WANT.behind ? gap : 0};
}
/* the tag under a recruit at the tavern */
export function recruitTag(g, p, W){
  const f = recruitFit(g, p, W); if (!f) return {ok: false, text: `No squad needs a ${className(p.cls)} now`};
  const who = f.q ? mid(f.q.name) : 'a new squad', seat = ROLES[f.role].word;
  return {ok: true, text: `Fills the ${seat} seat in ${who}${f.behind ? `, ${f.behind} levels behind` : ''}`};
}
/* the Steward's note for one squad's card */
export function squadWantLine(g, q){
  const N = squadNeeds(g, q), say = [];
  if (N.asks.length) say.push(`Wants ${list(N.asks.map(a => 'a ' + ROLES[a.role].word))}`);
  if (N.swap.length) say.push(`lacks ${list(N.swap.map(r => 'a ' + ROLES[r].word))} with every seat full: a swap is worth a thought`);
  if (N.surplus.includes('bard')) say.push('has more Bards than it needs');
  return say.length ? upFirst(say.join('; ')) + '.' : '';
}
const upFirst = s => s ? s[0].toUpperCase() + s.slice(1) : s;

/* a rival guild hires by the same asks: its heroes read as squads of its rank's size, and it takes on what they lack most;
   with nothing lacking, any fighter (never another bard past one a squad). r: the guild's day draw */
export function rivalHireCls(q, r){
  const ri = rankIndex(q.rank || 'F'); let n = 4; for (const [k, s] of SQUAD_SIZE) if (ri >= k) n = s;
  const cls = (q.heroes || []).map(h => h.cls), groups = Math.max(1, Math.ceil((cls.length + 1)/n)), need = [];
  for (let k = 0; k < groups; k++){ const part = cls.filter((c, i) => i % groups === k); need.push(...roleNeeds(part, n).need); }
  const tally = {}; for (const a of need) tally[a.role] = (tally[a.role] || 0) + (a.hard ? 3 : 1);
  const top = Object.keys(tally).sort((x, y) => tally[y] - tally[x])[0], first = top ? {role: top} : null, pool = first ? ROLES[first.role].fits.filter(c => first.role !== 'flex' || c !== 'bard' || cls.filter(x => x === 'bard').length < groups) : CLOSE.concat(FAR);
  return pool[r.int(0, pool.length - 1)];
}
