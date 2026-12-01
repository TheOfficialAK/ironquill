/* Ascension from 100 (R9, A1; docs/designs/ascension-design.html, signed off 13 Nov, 1 to 8 all A).
   The day a hero reaches level 100 they are at the height of their craft and their own quest waits (sim/ownquest.js).
   Finishing it makes them Ascended, Ascension I; from then the XP they bank past 100 (h.xp, kept since level 100 and
   never read before, so what was banked before the quest counts) fills the next rank. The first step costs about a
   level's XP at 99, each 15% more, ten steps together as much as levels 1 to 100 (the tenth the first endless rank);
   past X the ranks go on at that cost, a count only.
   Each rank II to X gives a mark: half a level perk (the same table, sim/people.js), three on offer, the hero's leaning
   first, at most two of the same; you may choose instead on the hero page. Titles: "the Ascended" at I, the hero's
   epithet at III (from their quest). Kept off the three-month road: no renown, the guild's level, item power and the
   equip limit read levels only. Ranks are read from the XP, so an old save past 100 reads right on load. */
import { xpNeed, MAX_LV, dayNo } from './realm.js';
import { PERKS, perkOffer } from './people.js';
import { hookNow } from './talkhook.js';

export const ASC = {step: 1.15, ranks: 10, mark: .5, twice: 2, crown: 5};
/* the ten together as much XP as levels 1 to 100 */
let TOTAL = 0, R1 = 0;      /* (worked out on first use: realm.js is still loading when this module is read) */
const base = () => { if (!R1){ TOTAL = Array.from({length: MAX_LV - 1}, (_, i) => xpNeed(i + 1)).reduce((a, b) => a + b, 0);
  R1 = TOTAL / Array.from({length: ASC.ranks}, (_, i) => Math.pow(ASC.step, i)).reduce((a, b) => a + b, 0); } return R1; };
export const rankCost = k => Math.round(base() * Math.pow(ASC.step, Math.min(k, ASC.ranks) - 1));
export const ascTotal = () => (base(), TOTAL);

/* the marks: half of each perk that is a share (never the dice's spot or save) */
export const MARKS = Object.fromEntries(Object.entries(PERKS).filter(([, P]) => P[1] !== 'spot' && P[1] !== 'save')
  .map(([k, P]) => [k, [P[0], P[1], P[2]*ASC.mark, P[3].replace(/\d+(\.\d+)?%/, m => `${+(parseFloat(m)*ASC.mark).toFixed(2)}%`)]]));

export const NUMERAL = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export const rankWord = r => r <= 10 ? NUMERAL[r] : `X+${r - 10}`;

/* at the height of their craft: level 100 */
export const atHeight = h => !!h && (h.lv || 1) >= 100;      /* (MAX_LV, written here for the same reason) */
/* the rank the banked XP pays for, once their own quest is done */
export function rankOf(h){ if (!atHeight(h) || !(h.asc && h.asc.done)) return 0; let xp = h.xp || 0, r = 1;      /* (the quest done is Ascension I; rankCost(r) pays from r to r + 1) */
  for (;;){ const c = rankCost(r); if (xp < c || r > 9999) break; xp -= c; r++; } return r; }
/* the way to the next rank: XP into it and its cost (from the banked XP, before the quest too) */
export function nextRank(h){ let xp = Math.max(0, (h && h.xp) || 0); const top = rankOf(h);
  for (let r = 1; r < top; r++) xp -= rankCost(r); return {rank: top, into: Math.max(0, xp), need: rankCost(Math.max(1, top))}; }
/* what the next rank brings, in words */
export const nextBrings = r => r < 1 ? 'their own quest' : r + 1 === ASC.crown ? 'a mark and the path\'s crown' : r + 1 === 3 ? 'a mark and their epithet' : r + 1 <= ASC.ranks ? 'a mark' : 'a pip in the Hall of Fame';
/* the marks a hero has (their keys), for the fight (sim/run.js) and the summary model (sim/away.js) */
export const marksOf = h => ((h && h.asc && h.asc.marks) || []).map(m => m.k).filter(k => MARKS[k]);
/* a mark's three on offer at rank r: the hero's leaning first, never a third of one */
export function markOffer(h, r, have){ const pool = Object.keys(MARKS).filter(k => have.filter(x => x === k).length < ASC.twice);
  return perkOffer(Object.assign({name: h.name || ''}, h), 1000 + r, pool, have); }
/* you choose instead (the hero page): one of that rank's three */
export function chooseMark(h, i, k){ const m = h && h.asc && h.asc.marks && h.asc.marks[i]; if (!m || !m.of.includes(k)) return false;
  const rest = marksOf(h).filter((x, j) => j !== i); if (rest.filter(x => x === k).length >= ASC.twice) return false; m.k = k; m.you = true; return true; }
/* the title beside the name */
export const titleOf = h => { const r = rankOf(h); return !r ? '' : r >= 3 && h.asc.epithet ? h.asc.epithet : 'the Ascended'; };

const feed = (g, text) => { const R = g.realm; R.feed = R.feed || []; R.feed.push({day: dayNo(g), text, good: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };

/* hourly (sim/camps.js basesHour): a hero reaching 100, ranks taken, marks picked (the squads' too: the same pick, the
   Steward's); the Ascended skills open at I (sim/skills.js rareMet reads h.rare.ascended) */
export function ascHour(g){
  if (!g || !g.heroes || !g.realm) return; const day = dayNo(g);
  for (const [n, h] of Object.entries(g.heroes)){ if (!atHeight(h)) continue;
    if (!h.asc){ h.asc = {at: day, rank: 0, marks: []}; feed(g, `${n} is at the height of their craft: the door to Ascension is their own quest.`); hookNow(g, 'self:asc100', {who: [n]}); continue; }
    const r = rankOf(h); if (r <= (h.asc.rank || 0)) continue; const was = h.asc.rank || 0; h.asc.rank = r; h.asc.marks = h.asc.marks || [];
    for (let k = Math.max(2, was + 1); k <= Math.min(r, ASC.ranks); k++){ const have = marksOf(h), of = markOffer(Object.assign({name: n}, h), k, have); h.asc.marks.push({r: k, k: of[0], of}); }
    if (was < 1){ h.rare = h.rare || {}; if (!h.rare.ascended) h.rare.ascended = day; }
    const got = h.asc.marks.filter(m => m.r > was).map(m => MARKS[m.k][0]);
    feed(g, (was < 1 ? `${n} is Ascended: Ascension ${rankWord(r)}. The Ascended skills of their calling are theirs` : `${n} reaches Ascension ${rankWord(r)}`) + (got.length ? `; ${was < 1 ? 'they take' : 'and takes'} ${got.join(', ')}` : '') + (r >= ASC.crown && was < ASC.crown ? '. The path\'s crown is theirs' : '') + '.');
    hookNow(g, was < 1 ? 'self:ascend' : r >= ASC.crown && was < ASC.crown ? 'self:asccrown' : 'self:ascrank', {who: [n]}); } }

/* the policing: marks within their cap, never on a hero short of their rank, ranks never past the XP */
export function ascFaults(g){ const out = [];
  for (const [n, h] of Object.entries((g && g.heroes) || {})){ if (!h.asc) continue; const M = marksOf(h);
    for (const k of new Set(M)) if (M.filter(x => x === k).length > ASC.twice) out.push(`${n}: ${k} taken more than twice`);
    if (M.length > Math.max(0, Math.min(h.asc.rank || 0, ASC.ranks) - 1)) out.push(`${n}: ${M.length} marks at Ascension ${h.asc.rank || 0}`);
    if ((h.asc.rank || 0) > rankOf(h)) out.push(`${n}: Ascension ${h.asc.rank} past what the XP pays (${rankOf(h)})`); }
  return out; }

/* the tips (view/tips.js) */
const AT = (title, what, forWhat, how) => ({title, what, forWhat, how, page: 'ascension'});
export const ASC_TIPS = {
  ascension: AT('Ascension', 'Ranks a hero earns past level 100, Ascension I to X, then endless ranks that are a count only.', 'Each rank II to X gives a small mark; III an epithet; V the path\'s crown; I, VII and X a look of its own.', 'Reach level 100, then finish the hero\'s own quest in the quest book: that is Ascension I. After it the XP the hero earns fills the next rank on its own. Ranks give no renown.'),
  ascBanked: AT('Banked XP', 'The XP a hero at level 100 keeps earning. Nothing of it is lost.', 'It pays for Ascension\'s ranks.', 'It fills by contracts, as levels did. Before the hero\'s own quest is done it waits; once it is done, what is banked counts at once.'),
  ascMark: AT('A mark', 'Half a level perk, chosen at each Ascension rank from II to X.', 'A little more health, damage, healing or speed in a fight. All nine together are worth about three levels.', 'The hero takes the one that suits their calling and nature from three on offer; tap a mark on their page to choose another of those three. At most two of the same.'),
  ascTitle: AT('The Ascended', 'A title worn from Ascension I; from III the hero\'s own epithet in its place.', 'Their name as the guild and the towns say it.', 'Earned with the ranks: nothing to do but go on.'),
  ascHeight: AT('At the height of their craft', 'A hero at level 100 whose own quest has not been done yet.', 'Their own quest is the door to Ascension.', 'Take it up in the quest book under A HERO\'S OWN. Until then the XP they earn is banked.')};
