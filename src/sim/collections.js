/* Collections (iq-m5-191, the design signed off 8 Nov, "all as recommended"): five books behind one COLLECTIONS tile on
   the Guild screen (7A): the Bestiary, the Cabinet of Curiosities, the Armourer's Roll (a hook until the equipment build
   G3 brings the legendary powers: ROLL), the Book of Deeds (sim/deeds.js) and the Hall of Fame (sim/fame.js). Each also
   keeps its place in the Quarter: the cabinet in the archive, the Roll at the forge, the Hall of Fame on the great hall's
   walls (then the hall of heroes wing).
   8A, the boons: small, from every book, under one shared cap, never XP or renown. The guild-wide kinds (gold from the
   Company's contracts, quicker mending, towns warming quicker) add up across the books and no kind passes COLL_CAP.
   The Bestiary's own edge against a family (damage, armour, and its gold and loot on a whole chapter) stays its own,
   inside its tiers, as it always was. The Cabinet's regional sets gave renown until the user's answer of 11 Nov; now
   their towns warm quicker instead (a regional share of standing, read with the town's region).
   Deterministic: the boons read only the guild. */
import { curioBoon, SETS } from './curios.js';
import { deedsBoon } from './deeds.js';
import { fameBoon } from './fame.js';

export const COLL_CAP = .10;
export const BOON_KINDS = {gold: 'gold from the Company\'s contracts', mend: 'quicker mending of wounds', standing: 'towns warming to the guild quicker'};
/* the Armourer's Roll: comes with the equipment build G3 (docs/m5-equipment-spec.md 5A). Until then it is shut and gives nothing */
export const ROLL = {open: g => !!(g && g.roll && g.roll.on), boon: g => ({gold: 0, mend: 0, standing: 0})};
/* the five books, in the sheet's order: [the sheet it opens, its name, its line, its tip, open?] */
export const BOOKS = [
  ['bestiary', 'THE BESTIARY', 'The monster families: kills, tiers and masters.', 'bestiary', () => true],
  ['curios', 'THE CABINET', 'Curios from the road, kept in sets.', 'cabinet', () => true],
  ['roll', 'THE ARMOURER\'S ROLL', 'The legendary powers the forge has learned.', 'roll', g => ROLL.open(g)],
  ['deeds', 'THE BOOK OF DEEDS', 'What the guild has done, and what may wait.', 'deeds', () => true],
  ['fame', 'THE HALL OF FAME', 'The guild\'s records and its heroes\' honours.', 'fame', () => true],
  ['annals', 'THE ANNALS', 'The guild\'s story, a page for every month.', 'annals', () => true],      // (iq-m5-266, sim/annals.js)
  ['tomes', 'TOMES AND DEEDS', 'Mastery tomes found and read, and each calling\'s deeds of legend.', 'tomeBook', () => true],      // the rare skills as the guild has come by them (iq-m5-312, sim/tomebook.js; no boon of its own)
  ['warrecord', 'THE WAR RECORD', 'Raids made and suffered, truces and pacts.', 'warRecord', g => ((g && g.realm && g.realm.rank) && 'FEDCBAS'.indexOf(g.realm.rank) >= 3) || !!(g && g.realm && g.realm.war && (g.realm.war.record || []).length) || !!(g && g.realm && g.realm.raids && (g.realm.raids.log || []).length)]];      // (iq-m5-276, sim/warband.js noteRecord; the M6 design's addition 29)
export const openBooks = g => BOOKS.filter(b => b[4](g));

/* each book's share of a kind: [{book, v}] (region: the contract's, for the Cabinet's regional sets) */
export function shares(g, kind, region){ const out = [];
  if (kind === 'gold'){ const c = region !== undefined ? curioBoon(g, region).gold : cabinetBest(g); if (c) out.push({book: 'curios', v: c}); }
  if (kind === 'standing' && region !== undefined){ const c = curioBoon(g, region).standing; if (c) out.push({book: 'curios', v: c}); }
  const d = deedsBoon(g)[kind] || 0; if (d) out.push({book: 'deeds', v: d});
  const f = fameBoon(g)[kind] || 0; if (f) out.push({book: 'fame', v: f});
  const r = ROLL.open(g) ? ROLL.boon(g)[kind] || 0 : 0; if (r) out.push({book: 'roll', v: r});
  return out; }
/* a kind's boon, every book together, never past the cap */
export function collBoon(g, kind, region){ if (!g || !BOON_KINDS[kind]) return 0; let v = 0; for (const s of shares(g, kind, region)) v += s.v; return Math.min(COLL_CAP, v); }
/* the Cabinet's gold at its best (in the region its whole sets favour most), for the sheet */
function cabinetBest(g){ let best = 0; for (const k of Object.keys(SETS)){ const T = SETS[k]; if (T.region) best = Math.max(best, curioBoon(g, T.region).gold); } return best || curioBoon(g, null).gold; }
/* the sheet's summary: each kind's total (capped) and where it comes from */
export function boonSummary(g){ return Object.keys(BOON_KINDS).map(k => { const S = shares(g, k), raw = S.reduce((a, s) => a + s.v, 0); return {kind: k, v: Math.min(COLL_CAP, raw), capped: raw > COLL_CAP, from: S.map(s => s.book)}; }); }

export const COLL_TIPS = {
  collections: {title: 'Collections', what: 'The guild\'s books: the Bestiary, the Cabinet, the Armourer\'s Roll, the Book of Deeds, the Hall of Fame, the Annals, and Tomes and Deeds.', forWhat: 'Each keeps a record of what the guild has met, found or done, and gives a small boon that lasts.',
    how: 'Open COLLECTIONS on the Guild screen and pick a book. They fill by themselves as the guild works and travels.'},
  collCap: {title: 'The books\' boons together', what: 'Gold from contracts, quicker mending and towns warming quicker, from every book added up.', forWhat: `However many books give a kind, it never passes +${Math.round(COLL_CAP*100)}%. No book ever gives experience or renown.`,
    how: 'Go wide: whole sets, whole chapters and the guild\'s firsts each add a little.'},
  roll: {title: 'The Armourer\'s Roll', what: 'The forge\'s record of every legendary power it has learned.', forWhat: 'Each calling\'s page gives a small boon.', how: 'The forge fills it as it learns legendary powers; until it learns one, the Roll stays shut.'}};
