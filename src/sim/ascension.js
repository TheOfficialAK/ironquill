/* Ascension from 100 (R9, A1; docs/designs/ascension-design.html, signed off 13 Nov, 1 to 8 all A).
   The day a hero reaches level 100 they are at the height of their craft and their own quest waits (sim/ownquest.js).
   Finishing it makes them Ascended, Ascension I; from then the XP they bank past 100 (h.xp, kept since level 100 and
   never read before, so what was banked before the quest counts) fills the next rank. The first step costs about a
   level's XP at 99, each 16.2% more, the nine from I to X together as much as levels 1 to 100; past X the ranks go on
   at the last step's cost, a count only.
   Each rank II to X gives a mark: half a level perk (the same table, sim/people.js), three on offer, the hero's leaning
   first, at most two of the same; you may choose instead on the hero page. Titles: "the Ascended" at I, the hero's
   epithet at III (from their quest). Kept off the three-month road: no renown, the guild's level, item power and the
   equip limit read levels only. Ranks are read from the XP, so an old save past 100 reads right on load. */
import { xpNeed, MAX_LV, dayNo } from './realm.js';
import { PERKS, perkOffer } from './people.js';
import { hookNow } from './talkhook.js';
import { SUBS, SUBS_OF } from './subclasses.js';
import { changePathForm } from './pathforms.js';
import { trePrice, trePay, stewardMay, fixTreasury } from './treasury.js';
import { affixRange } from './items.js';

export const ASC = {step: 1.162, ranks: 10, mark: .5, twice: 2, crown: 5};
/* the ten together as much XP as levels 1 to 100 */
let TOTAL = 0, R1 = 0;      /* (worked out on first use: realm.js is still loading when this module is read) */
const base = () => { if (!R1){ TOTAL = Array.from({length: MAX_LV - 1}, (_, i) => xpNeed(i + 1)).reduce((a, b) => a + b, 0);
  R1 = TOTAL / Array.from({length: ASC.ranks - 1}, (_, i) => Math.pow(ASC.step, i)).reduce((a, b) => a + b, 0); } return R1; };
/* the step from rank k to k + 1: the nine from I to X together what levels 1 to 100 cost (the first about a level at 99,
   each 16.2% more); past X every rank at the last step's cost */
export const rankCost = k => Math.round(base() * Math.pow(ASC.step, Math.min(k, ASC.ranks - 1) - 1));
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
    h.asc.rite = {r}; stewardRite(g, n);      // a rite owed for the rank (A4)
    hookNow(g, was < 1 ? 'self:ascend' : r >= ASC.crown && was < ASC.crown ? 'self:asccrown' : 'self:ascrank', {who: [n]}); } }

/* ------------------------------------------------------------------ the far north's part (A4, A6)
   In person: the Company resting in the place (its trip at home there) and the hero one of it. */
const restsAt = (g, pid) => { const T = g.realm && g.realm.trip; return !!(T && T.phase === 'home' && T.place === pid); };
const inCompany = (g, n) => (((g.company || {}).members) || []).includes(n);
/* the Hall of Arms at Frostwold: an Ascended hero changes path once, for good, with its old masters */
export function armsWhy(g, n){ const h = g.heroes[n]; if (!h || rankOf(h) < 1) return 'only an Ascended hero may'; if (h.asc.arms) return 'they have changed their path once already';
  if (!h.sub || (SUBS_OF[h.cls] || []).length < 2) return 'they have no path to change'; if (!inCompany(g, n) || !restsAt(g, 'frostwold')) return 'in person, with the Company resting at Frostwold'; return null; }
export const armsOther = h => (SUBS_OF[h.cls] || []).find(s => s !== h.sub) || null;
export function takeArms(g, n){ const why = armsWhy(g, n); if (why) return `Not now: ${why}.`; const h = g.heroes[n], to = armsOther(h), from = h.sub;
  changePathForm(h, to); h.asc.arms = dayNo(g); feed(g, `${n} walks out of the Hall of Arms at Frostwold a ${SUBS[to][0]}, the ${SUBS[from][0]}'s road left behind for good.`); hookNow(g, 'self:ascrank', {who: [n]});
  return `${n} takes the ${SUBS[to][0]}'s path, for good.`; }
/* the rites (the Treasury's L3, moved): a feast for each rank, at Frostwold's great fire when the Company rests there, else
   the hall's chapel; the household, the hero's banner and colours; looks only, by the Purse (Build) or your hand */
export const RITE = {base: 900, step: .08};
export const ritePrice = (g, r) => trePrice(g, RITE.base*(1 + RITE.step*Math.min(r, 20)));
export function riteWhere(g, n){ return inCompany(g, n) && restsAt(g, 'frostwold') ? 'Frostwold\'s great fire' : 'the hall\'s chapel'; }
export function holdRite(g, n, by){ const h = g.heroes[n], R0 = h && h.asc && h.asc.rite; if (!R0) return 'No rite is owed.'; const cost = ritePrice(g, R0.r);
  if (!trePay(g, cost, 'rites', `${n}'s rite for Ascension ${rankWord(R0.r)}`)) return `The rite costs ${cost} gold: the coffers cannot.`;
  if (by === 'steward') fixTreasury(g).lastAct = dayNo(g); h.asc.rites = (h.asc.rites || 0) + 1; delete h.asc.rite;
  feed(g, `${n}'s rite for Ascension ${rankWord(R0.r)} is kept at ${riteWhere(g, n)}: a feast, the household in their best, ${n}'s banner and colours carried in.`); return `The rite is kept (${cost} gold).`; }
function stewardRite(g, n){ const h = g.heroes[n]; if (h && h.asc && h.asc.rite && stewardMay(g, 'rites', ritePrice(g, h.asc.rite.r))) holdRite(g, n, 'steward'); }
/* rime- and star-forged finishes (A6): a northern smith works a legendary or ancestral piece an Ascended hero wears, in
   person at Frostwold (rime) or Starfall (star): one affix set to the top of its own range, never past it, and a look */
export const FINISH = {rime: {at: 'frostwold', name: 'rime-forged', place: 'Frostwold', base: 2400}, star: {at: 'starfall', name: 'star-forged', place: 'Starfall', base: 2800}};
export const finishCost = (g, k) => trePrice(g, FINISH[k].base);
/* the affix a finish sets to its top: the one furthest from it */
export const finishAffix = it => { let best = -1, gap = 0; (it.affixes || []).forEach((a, i) => { const R = affixRange(a); if (R && R[1] - a.v > gap){ gap = R[1] - a.v; best = i; } }); return best; };
export function finishWhy(g, n, it, k){ const h = g.heroes[n], F = FINISH[k]; if (!F) return 'no such finish'; if (!h || rankOf(h) < 1) return 'only for an Ascended hero\'s piece';
  if (!it || (it.rar !== 'leg' && it.rar !== 'anc')) return 'only a legendary or ancestral piece'; if (it.finish) return `it is ${FINISH[it.finish].name} already`;
  if (finishAffix(it) < 0) return 'every affix on it is at its top already'; if (!inCompany(g, n) || !restsAt(g, F.at)) return `in person, with the Company resting at ${F.place}`;
  if ((g.gold || 0) < finishCost(g, k)) return `it costs ${finishCost(g, k)} gold`; return null; }
export function finishPiece(g, n, it, k){ const why = finishWhy(g, n, it, k); if (why) return `Not now: ${why}.`; const i = finishAffix(it), a = it.affixes[i], R = affixRange(a);
  if (!trePay(g, finishCost(g, k), 'rites', `${it.name} ${FINISH[k].name} at ${FINISH[k].place}`)) return 'The coffers cannot.';
  a.v = R[1]; it.finish = k; feed(g, `${it.name} is ${FINISH[k].name} at ${FINISH[k].place} for ${n}: one of its affixes set to the top of its range.`); return `${it.name} is ${FINISH[k].name}.`; }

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
  ascArms: AT('The Hall of Arms', 'The old masters of arms at Frostwold.', 'An Ascended hero may take the other path of their calling there, once and for good: a second choice, no new power.', 'With the Company resting at Frostwold, open the Ascended hero\'s page and choose THE HALL OF ARMS.'),
  ascRite: AT('An Ascension rite', 'A feast for each rank a hero takes: the household, the hero\'s banner and colours.', 'Looks and the guild\'s pride only; it gives no power.', 'Kept at Frostwold\'s great fire when the Company rests there, else the hall\'s chapel: HOLD THE RITE on the hero\'s page, or the Steward keeps it under the Build Purse.'),
  ascFinish: AT('Rime- and star-forged', 'A northern smith\'s finish on a legendary or ancestral piece an Ascended hero wears.', 'One affix set to the top of its own range, never past it, and a look of its own.', 'With the Company resting at Frostwold (rime) or Starfall (star), tap the piece on the Ascended hero\'s page.'),
  ascStones: AT('Steinholt\'s stones', 'A runestone by Steinholt for each Ascended hero, their own quest cut on it.', 'The guild\'s memory of each hero\'s road north.', 'Raised when a hero finishes their own quest; they stand on the realm map by Steinholt.'),
  ascOwnPlay: AT('A hero\'s own quest', 'The quest that makes a hero at 100 Ascended.', 'Ascension I.', 'The Company\'s heroes play it out together, by Osric\'s card. Any other hero goes north alone and it is settled by the odds a few days after they reach 100. Seat a hero in the Company first to walk theirs with them. Begun at rank S in Deepwinter, a road that ends in the Hoarfast makes its last camp beyond it; once the mythic grades open, its end lies deeper, in a dungeon of Grade IX or X.'),
  ascEcho: AT('The echo at Ascension X', 'A hero\'s own tale come back for one short last stage inside the Unending.', 'It closes their own tale: a keepsake and a deed in the Book of Deeds.', 'Reach Ascension X with their own quest done, once the Unending stands. With the hero in the Company take it up in the quest book under A HERO\'S OWN; any other hero climbs to it on their own a few days later.'),
  ascHeight: AT('At the height of their craft', 'A hero at level 100 whose own quest has not been done yet.', 'Their own quest is the door to Ascension.', 'Take it up in the quest book under A HERO\'S OWN. Until then the XP they earn is banked.')};
