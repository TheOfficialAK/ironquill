/* The guild's bonds, read (iq-m5-292; the user asked "where can i see the bonds between heroes" and how bonds factor
   in). Read only: nothing here writes to the guild, so nothing in the sim changes. The sheet THE GUILD'S BONDS
   (view/bondsheet.js) draws what these return; the policing (tools/police/bonds292.mjs) holds them against the save.
   The steps are the game's own (sim/people.js bondWord): above .6 Close, above .25 Friendly, above -.25 Neutral,
   above -.6 Cool, else At odds. What each step does in play is read from where the sim reads a bond:
   - sim/run.js: a healer prays for a hurt ally sooner, the threshold up by a tenth of the bond (never lower for a
     strain); a tank pulls a foe off the ally he is closest to first; a sworn friend affix strikes harder while a
     hero above .25 fights in the same party (AFX.swornBond);
   - sim/talk.js: close friends' talk from .35, picking at each other under -.2 (a grumpy hero under .45);
   - sim/newtalk.js: a newcomer belongs once two founders are at .25 or more (JOIN_TUNE.belong);
   - sim/dismiss.js: a hero let go leaves those above .1 downcast (DISMISS.bond).
   How bonds grow and wear, from where they move: sim/people.js bondEvent (a master or lieutenant felled together, a
   trap's grip broken, a fallen friend raised, a find handed over; loyal heroes half again, a newcomer settling in
   half again up to .5; a greedy hero gloating, a grumpy one's grudges cutting deeper), sim/talk.js talkBond (how they
   talk on a contract), sim/life.js (evenings and days together in town, a quarrel), sim/houses.js (a ball or a fair),
   the camp's nights (capped); since iq-m5-332 for every member (sim/bonds.js): squadmates' contracts, captains' pairs, days
   at home together in the Quarter, Party Finder runs and beast hunts shared, and drift by time apart (a pair apart past a
   fortnight eases back towards Neutral, never past its history's floor); the Company's own contract eases its party's
   pairs 3% (sim/guild.js settle); a squad's bond shifts its odds a little (sim/away.js, gs.bondK). */
import { bondWord, pairKey, fullName } from './people.js';
import { FOUNDER_PART } from './classes.js';

export const STEPS = ['Close', 'Friendly', 'Neutral', 'Cool', 'At odds'];
/* where each step starts and ends (the sheet's tips say it in words, never a number past a percentage) */
export const STEP_AT = {Close: [.6, 1], Friendly: [.25, .6], Neutral: [-.25, .25], Cool: [-.6, -.25], 'At odds': [-1, -.6]};
/* what each step does in play, one line each, from the code above */
export const STEP_DOES = {
  Close: 'A healer prays for them sooner, a tank pulls a foe off them first, they talk as close friends and are downcast when the other is let go.',
  Friendly: 'A sworn friend affix strikes harder beside them, a healer steps in a little sooner, and two founders Friendly make a newcomer one of the Company.',
  Neutral: 'No help and no harm in a fight. Every pair starts here, and a bond eases back towards it with time.',
  Cool: 'No help beyond the fight plan, and on a contract their talk turns to picking at each other, which cools it further.',
  'At odds': 'As Cool, and a tank pulls a foe off them last of all. A grumpy hero among them makes it worse.'
};
export const BOND_TUNE = {friends: 8, strains: 8, rowsMax: 99};
export const STRAIN_AT = -.25;
export const FRIEND_AT = .25;

/* a bond's value, -1 to 1; a pair never stored is 0 (Neutral) */
export function bondOf(g, a, b){ const v = ((g && g.bonds) || {})[pairKey(a, b)]; return typeof v === 'number' && isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0; }
/* a bar's fill, 0 to 1, from -1 to 1 */
export const barOf = v => Math.max(0, Math.min(1, (v + 1)/2));
/* a pair, read: both names, the value, the word, the bar */
function pairOf(a, b, v){ const [x, y] = [a, b].sort(); return {a: x, b: y, v, word: bondWord(v), bar: barOf(v)}; }

/* every stored bond between two heroes the guild still has, read whole */
export function allPairs(g){
  const H = (g && g.heroes) || {}, out = [];
  for (const [k, raw] of Object.entries((g && g.bonds) || {})){ const P = k.split('|'); if (P.length !== 2 || P[0] === P[1] || !H[P[0]] || !H[P[1]]) continue;
    if (typeof raw !== 'number' || !isFinite(raw)) continue; out.push(pairOf(P[0], P[1], Math.max(-1, Math.min(1, raw)))); }
  return out.sort((p, q) => q.v - p.v || (p.a + p.b < q.a + q.b ? -1 : 1));
}
/* the Company's members, as the Company keeps them */
export function companyNames(g){ const M = (g && g.company && Array.isArray(g.company.members)) ? g.company.members : []; return M.filter(n => g.heroes && g.heroes[n]); }      /* (read as it stands, never fixed: the view writes nothing) */
/* every pair within the Company, stored or not (a pair never stored reads Neutral), strongest first */
export function companyPairs(g){
  const C = companyNames(g), out = [];
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) out.push(pairOf(C[i], C[j], bondOf(g, C[i], C[j])));
  return out.sort((p, q) => q.v - p.v || (p.a + p.b < q.a + q.b ? -1 : 1));
}
/* the strongest friendships across the whole guild (Friendly or better), and the strains (Cool or worse) */
export function friendships(g, n = BOND_TUNE.friends){ return allPairs(g).filter(p => p.v > FRIEND_AT).slice(0, n); }
export function strains(g, n = BOND_TUNE.strains){ return allPairs(g).filter(p => p.v <= STRAIN_AT).sort((p, q) => p.v - q.v || (p.a + p.b < q.a + q.b ? -1 : 1)).slice(0, n); }
/* one hero's bonds: every stored one, strongest first; the rest of the guild Neutral */
export function heroPairs(g, name){ return allPairs(g).filter(p => p.a === name || p.b === name).map(p => Object.assign({}, p, {other: p.a === name ? p.b : p.a})); }
export function neutralCount(g, name){ const H = Object.keys((g && g.heroes) || {}).filter(n => n !== name), known = new Set(heroPairs(g, name).filter(p => p.word !== 'Neutral').map(p => p.other)); return H.filter(n => !known.has(n)).length; }
/* each hero's closest and coldest ties (Friendly or better, Cool or worse), the Company first then by name; heroes with
   neither are left out (iq-m5-332) */
export function heroTies(g){ const out = [];
  for (const n of filterList(g)){ const P = heroPairs(g, n), hi = P.filter(p => p.v > FRIEND_AT).sort((a, b) => b.v - a.v)[0] || null, lo = P.filter(p => p.v <= STRAIN_AT).sort((a, b) => a.v - b.v)[0] || null;
    if (hi || lo) out.push({name: n, close: hi && {other: hi.other, word: hi.word, v: hi.v}, cold: lo && {other: lo.other, word: lo.word, v: lo.v}}); }
  return out; }
/* the heroes the filter offers: the Company first, then by name */
export function filterList(g){ const C = companyNames(g), rest = Object.keys((g && g.heroes) || {}).filter(n => !C.includes(n)).sort(); return C.concat(rest); }
/* how many pairs sit at each step (the sheet's line under its title; never anything the design hides) */
export function stepCounts(g){ const c = Object.fromEntries(STEPS.map(s => [s, 0])); for (const p of allPairs(g)) c[p.word]++; return c; }
export const isFounder = n => Object.prototype.hasOwnProperty.call(FOUNDER_PART, n);
export const nameOf = (g, n) => { const h = g && g.heroes && g.heroes[n]; return h ? fullName(n, h) : n; };

/* the sheet's tips: every word on it, each with a HOW read from the code */
const GROW = 'Fights side by side in the Company or a squad, days at home in the Quarter, a Party Finder run or hunt shared, talk on the road, evenings in town, nights at camp. A captain\'s squad closer; loyal heroes faster.';
const WEAR = 'A pair apart a fortnight or more eases slowly back towards Neutral, never all the way. Quarrels, gloating and a grumpy hero\'s grudges wear bonds down; a hero let go takes theirs away.';
export const BOND_TIPS = {
  bondsSheet: {title: 'The guild\'s bonds', what: 'Every bond between the guild\'s heroes on one sheet: the Company\'s pairs, the strongest friendships, any strains, and one hero\'s bonds by the filter.', forWhat: 'Seeing who fights best beside whom before you fill a seat or a squad.', how: 'Open it with THE GUILD\'S BONDS on the HEROES list, BONDS under SQUADS, HELPERS AND ORDERS on the Guild screen, or SEE ALL by a hero\'s bonds on their own page. Read only: the bonds grow and wear on their own.'},
  bondsGrow: {title: 'How bonds grow', what: GROW, forWhat: 'Closer friends help each other in a fight.', how: 'Keep friends together: the same Company, the same squad, the same stays in town. Nothing buys a bond.'},
  bondsWear: {title: 'What wears bonds down', what: WEAR, forWhat: 'A bond left alone drifts back to Neutral.', how: 'Time together keeps it; a pair kept apart drifts. A grumpy or greedy hero strains the bonds round them.'},
  bondsCompany: {title: 'The Company\'s bonds', what: 'Every pair in the Company, the founders and seats 5 and 6, strongest first; a pair with no bond yet reads Neutral.', forWhat: 'The Company fights together every contract, so its bonds matter most.', how: 'They grow with every contract fought side by side. Fill seat 5 or 6 with a hero already Friendly with the founders to bring them in sooner.'},
  bondsFriends: {title: 'The strongest friendships', what: 'The closest pairs in the whole guild, Friendly or better.', forWhat: 'Pairs worth keeping in the same party or squad.', how: GROW},
  bondsStrains: {title: 'Strains', what: 'The coolest pairs in the guild, Cool or worse.', forWhat: 'Pairs that help each other least in a fight.', how: 'Time apart lets a strain ease back towards Neutral; good fights side by side mend it faster. Quarrels and grudges keep it cold.'},
  bondsFilter: {title: 'One hero\'s bonds', what: 'The filter shows every bond one hero has, strongest first, and how many others they are Neutral with.', forWhat: 'Finding a hero\'s friends before you choose a party or a squad.', how: 'CHOOSE A HERO and tap a name; ALL HEROES goes back to the whole guild. A hero\'s own page opens it already filtered to them.'},
  bondsSquads: {title: 'A squad\'s bonds', what: 'How close a squad\'s heroes are moves its chance on a contract a little: a close squad a point or so better a floor, a cold one a point or so worse, never more.', forWhat: 'Squads that stay together grow into better squads.', how: 'Keep a squad together: every contract it fights warms its pairs, its captain\'s most. See who is close on THE GUILD\'S BONDS.'},
  bondsTies: {title: 'Each hero\'s ties', what: 'Every hero with a bond past Neutral: the one they are closest to and the one they are coldest with, in words.', forWhat: 'Seeing at a glance who belongs with whom across the whole guild, the squads and those at home too.', how: 'Read only. Tap CHOOSE A HERO for all of one hero\'s bonds.'},
  bondsSteps: {title: 'What each step does', what: 'The five steps of a bond and what each does in a fight, in talk and in mood, as the game plays them.', forWhat: 'Knowing why a close Company fights better.', how: GROW}
};
const STEP_WHERE = {Close: 'The closest a bond goes, past Friendly.', Friendly: 'Warmer than Neutral: real friends.', Neutral: 'Neither warm nor cold: where every pair starts.', Cool: 'Colder than Neutral: they rub each other up the wrong way.', 'At odds': 'The coldest a bond goes, past Cool.'};
for (const s of STEPS) BOND_TIPS['bond:' + s] = {title: s, what: `${STEP_WHERE[s]} ${STEP_DOES[s]}`, forWhat: 'What this step does in play.',
  how: s === 'Close' || s === 'Friendly' ? GROW : s === 'Neutral' ? 'Every pair starts here and eases back here with time. ' + GROW.split(', talk')[0] + '.' : WEAR};
