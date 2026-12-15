/* The turning year (M6.4; the M6 design's 19A, signed off 13 Nov; how strong, the details of 15 Nov t3 A). The calendar's
   months, which already change the look, now change a little of the play from rank E, each effect small and told when
   its season turns:
   - winter (Frostmoot, Deepwinter, Candlemark): the roads about a tenth slower on foot and by coach, more over snow,
     fen and mountain ground; prices a little higher everywhere;
   - the thaw (the first ten days of Thawmoot): a road that fords a river runs high and is slower, the feed naming the way;
   - harvest (Reaping and Leaffall): bread and the supplies about a fifth cheaper;
   - summer (Highsun to Reaping): the travelling fairs pitch their tents a little more often.
   Time away counts them too (the same journeys and prices). Pure readings of the day: no stream, no state but the note of
   the last season told. The north's high passes (Frostmoot to Candlemark) come with the north. */
import { companyKeeps } from './keepsakes.js';      // the Hoarfast Ward-Knot (R8 G24)
import { hookNow } from './talkhook.js';      /* told to the talk hook (TK, iq-m5-307) */
import { dateOf, MONTHS } from './calendar.js';
import { rankIndex } from './ranks.js';
import { stretchById } from './roads.js';
import { groundAt } from './roadline.js';
import { NODES } from './realm.js';

export const YEAR = {rank: 'E', winter: 1.1, hard: 1.18, thaw: 1.25, thawDays: 10, bread: .8, dear: 1.05, fair: 1.3, hardGround: ['peaks', 'fells', 'marsh', 'fen', 'snow']};
const day = g => Math.floor(((g && g.clock) || 0)/1800) + 1;
export const yearOn = g => !!(g && g.realm && rankIndex(g.realm.rank || 'F') >= rankIndex(YEAR.rank));
/* today's part of the year: 'winter', 'thaw', 'harvest', 'summer' (several may hold; null when none) */
export function yearNow(g){ if (!yearOn(g)) return {}; const D = dateOf(day(g)), m = D.month;
  return {winter: m >= 9, thaw: m === 0 && D.day <= YEAR.thawDays, harvest: m === 5 || m === 6, summer: m >= 3 && m <= 5, month: m}; }
/* the journeys' cache key part (sim/roads.js roadsKey): changes only when the roads' pace does */
export const yearKey = g => { const N = yearNow(g); return N.winter ? (companyKeeps(g, 'frostWard') ? ':wk' : ':w') : N.thaw ? ':t' : ''; };
const GROUND = new Map();
function groundOf(a, b){ const k = a < b ? a + '|' + b : b + '|' + a; if (GROUND.has(k)) return GROUND.get(k); const A = NODES[a], B = NODES[b]; let v = null;
  if (A && B){ const gs = [.3, .5, .7].map(t => groundAt(A[0] + (B[0] - A[0])*t, A[1] + (B[1] - A[1])*t)); v = gs.some(q => YEAR.hardGround.includes(q)); }
  GROUND.set(k, v); return v; }
/* a stretch of road's pace this day (sim/roads.js roadK): foot and coach only */
export function yearRoadK(g, a, b, mode){ if ((mode !== 'foot' && mode !== 'coach') || a == null || b == null) return 1; const N = yearNow(g); let k = 1;
  if (N.winter && !companyKeeps(g, 'frostWard')) k *= groundOf(a, b) ? YEAR.hard : YEAR.winter;      // shortcut: the Hoarfast Ward-Knot (R8 G24) lifts winter on the guild's roads as reckoned here, the squads' and couriers' too; give roadK the traveller to keep it to the Company
  if (N.thaw){ const s = stretchById(a < b ? `${a}|${b}` : `${b}|${a}`) || stretchById(`${a}|${b}`) || stretchById(`${b}|${a}`); if (s && s.river && !s.river.broad) k *= YEAR.thaw; }
  return k; }
/* a price this day (sim/services.js priceK): bread and supplies cheaper at harvest, everything a little dearer in winter */
export function yearPriceK(g, placeId, svc){ const N = yearNow(g); let k = 1; if (N.winter) k *= YEAR.dear; if (N.harvest && (svc === 'market' || svc === 'bakery' || svc === 'supplies' || svc === 'bread')) k *= YEAR.bread; return k; }
/* the travelling fairs' chance this day (sim/changes.js worldDay) */
export const fairK = g => yearNow(g).summer ? YEAR.fair : 1;
/* what each part of the year does, in words (the card, the CALENDAR page, the tips) */
export const YEAR_WORDS = {
  winter: 'Winter: the roads a tenth slower on foot and by coach, more over snow, fen and mountain; prices a little higher everywhere.',
  thaw: 'The thaw: for the first ten days of Thawmoot the fords run high, and roads that wade a river are slower.',
  harvest: 'Harvest: in Reaping and Leaffall bread and the supplies are about a fifth cheaper.',
  summer: 'Summer: from Highsun to Reaping the travelling fairs pitch their tents a little more often.'};
const PART_OF = m => m >= 9 ? 'winter' : m === 0 ? 'thaw' : m === 5 || m === 6 ? 'harvest' : m >= 3 && m <= 4 ? 'summer' : null;
export const monthWords = m => { const P = []; if (m >= 9) P.push(YEAR_WORDS.winter); if (m === 0) P.push(YEAR_WORDS.thaw); if (m === 5 || m === 6) P.push(YEAR_WORDS.harvest); if (m >= 3 && m <= 5) P.push(YEAR_WORDS.summer); return P; };
/* once a day (sim/changes.js worldDay): when a part of the year begins, the feed says what it changes and a wait shows it */
export function yearDay(g){ if (!yearOn(g)) return; const R = g.realm, D = dateOf(day(g)), Y = R.year || (R.year = {told: null}), key = `${D.year}:${D.month}`;
  if (Y.told === key) return; Y.told = key; const P = PART_OF(D.month), was = Y.part; Y.part = P;
  if (!P || P === was) return; const text = `${MONTHS[D.month].name} begins. ${YEAR_WORDS[P]}`;
  hookNow(g, 'year:' + P); R.feed.push({day: day(g), text}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); Y.card = {key, part: P, text}; }
export const YEAR_TIPS = {
  feastCalendar: {title: 'The feast calendar', what: 'Every feast on fixed days each year: the monthly ones on the same day of every month, Harvest Home once a year in Reaping, each village\'s wake on its saint\'s day.', forWhat: 'Plan the Company\'s road to be in a town on its day.', how: 'The CALENDAR page lists the feasts of the places the guild has been to. The Games are yours to host: pick their date on the Treasury\'s GAMES.', page: 'year'},
  calendarPage: {title: 'The CALENDAR', what: 'The year ahead: what each season changes, the feasts and their days, the themed season and its deeds.', forWhat: 'Planning by the seasons.', how: 'Open it from CALENDAR under THE REALM AND THE YEAR on the Guild screen.', page: 'year'},
  tourneyDate: {title: 'The Guild Tourney\'s day', what: 'The day of each season\'s Guild Tourney at Highmoor: the 15th of the season\'s middle month. The old «G» Games are now its archery and melee.', forWhat: 'Plan who rides: the four leave the hall three days before.', how: 'Pick the four on THE GUILD TOURNEY (ALLIES, RIVALS AND CALLS on the Guild screen) before the heralds cry it, or leave it to the Steward.', page: 'year'},
  turningYear: {title: 'The turning year', what: 'The calendar\'s months change a little of the play: slower roads and dearer prices in winter, high fords in the thaw, cheap bread at harvest, more fairs in summer.', forWhat: 'A realm that feels its seasons, and a reason to plan the Company\'s road by them.', how: `From rank ${YEAR.rank}, on its own. Each change is small and told in the feed when its season begins; the CALENDAR page shows the year ahead.`, page: 'year'}};
