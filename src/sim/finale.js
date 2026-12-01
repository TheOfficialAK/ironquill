/* The finale (R10, FN-U1; docs/designs/finale-design.html U1 A, U2 A): once every mark of the end game is met, a cutscene of
   about 85 s plays at the next quiet moment (view/finale.js), time standing still; then the Unending stands at the Ashgate.
   The sim only keeps what the finale needs and what its replay shows: the day, the mark met last, and the guild as it was
   that day (the start page's summary, taken by the view the first time it plays). Nothing here reads a random stream. */
import { NEEDS, fixEnd } from './endgame.js';
import { dayNo } from './realm.js';
import { leaderboard } from './rivals.js';

/* the beats (section 2): the world holds its breath, the last mark, the five, the beacons, the Quarter, the Founders'
   Table, the banner, the tower rising; then the card over the realm map (view/finale.js finaleCard) */
export const BEATS = [['hold', 0, 6], ['last', 6, 16], ['marks', 16, 28], ['beacons', 28, 40], ['quarter', 40, 52], ['table', 52, 62], ['banner', 62, 68], ['rise', 68, 80]];
export const FIN_END = 80;
export function fixFinale(g){ const R = g && g.realm; if (!R) return null; return R.finale || (R.finale = {seen: 0, snap: null}); }
/* the mark met last: the one recorded as it was met (sim/endgame.js E.last), else the latest day, the later in order */
export function lastMark(E){ if (E.last && E.met[E.last]) return E.last; let k = 'boss', d = -1; for (const [n] of NEEDS) if ((E.met[n] || 0) >= d){ d = E.met[n] || 0; k = n; } return k; }
/* the finale is due: the end game met and the finale never yet played to its end or skipped */
export function finaleDue(g){ const E = fixEnd(g), F = fixFinale(g); return !!(E && E.done && F && !F.seen); }
/* what the finale shows, kept the first time it plays so a replay shows the guild as it was that day */
export function finaleSnap(g, info){ const E = fixEnd(g), F = fixFinale(g); if (!F.snap){ const C = ((g.company || {}).members || []).filter(n => g.heroes[n]);
    info = Object.assign({}, info, {company: (info.company || []).map((m, i) => Object.assign({}, m, {name: C[i] || null}))});
    F.snap = {info, last: lastMark(E), extra: E.extra, day: E.done || dayNo(g), rivals: leaderboard(g).filter(q => !q.you).slice(0, 4).map(q => (q.banner && q.banner.cols) || ['#5a3a2a', '#c8b080'])}; } return F.snap; }
export function finaleSeen(g){ const F = fixFinale(g); if (F && !F.seen) F.seen = dayNo(g) || 1; }
/* the tips (view/tips.js), each with its HOW, and the handbook page 'unending' (view/handbook.js) */
const FT = (title, what, forWhat, how) => ({title, what, forWhat, how, page: 'unending'});
export const FINALE_TIPS = {
  unending: FT('The Unending', 'A tower that rose at the Ashgate when every mark of the end game was met: the Spire into the sky and the Roots into the deep.', 'An endless climb each way, for records, titles and the realm\'s songs rather than power.', 'Meet every mark of the end game (the quest book, THE END GAME): the finale plays at the next quiet moment and the tower stands. Watch it again from the Hall of Fame (GUILD, COLLECTIONS, THE HALL OF FAME, THE UNENDING).'),
  finale: FT('The finale', 'About eighty seconds of the guild\'s own story told once every mark of the end game is met: the last mark, the five, the beacons, the Quarter, the Founders\' Table, the banner, the tower rising.', 'The end of the road to the end game, and the start of the Unending.', 'It plays by itself at the next quiet moment, time standing still. The first time, hold SKIP for a second to go straight to the tower; WATCH AGAIN in the Hall of Fame shows it as it was that day.')};
