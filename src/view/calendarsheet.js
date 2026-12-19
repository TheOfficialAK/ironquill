/* THE CALENDAR (M6.4; the M6 design's 20A and 21A, the details of 15 Nov t1 A, t2 A, t4 A): the year ahead on one paged
   sheet. Today's date and what the season is changing; the themed season by the real calendar with its four deeds and
   whether its colours are earned; the feasts that come every week or month with their days; then the year month by
   month, what each part of the year changes and the feasts fixed to it, and each season's Guild Tourney (its archery and
   melee were the old Games, the menu merges of 15 Dec). Opened from the Guild screen's CALENDAR tile; row 'calendar' in view/sheets.js. */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { titled } from './sheets.js';
import { dateOf, MONTHS } from '../sim/calendar.js';
import { dayNo } from '../sim/realm.js';
import { FEASTS, feastDay } from '../sim/places.js';
import { PLACES, placeById } from '../sim/world.js';
import { yearOn, monthWords, YEAR } from '../sim/year.js';
import { themeView } from '../sim/themes.js';
import { serverNow } from '../net/servertime.js';
import { nextTourneyDay, TOURNEY, tourneyOpen } from '../sim/tourney.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a';
const nth = d => d + (d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th');
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
const head = (h, g, x, w, label, tip) => ({h: 16, draw: by => { g.fillStyle = '#2a2536'; g.fillRect(x + 8, by + 11, w - 16, 1); h.tipT(g, label, x + 10, by + 1, GOLD, 'left', tip); }});
/* every feast the guild knows of, with its fixed day: [{name, place, d}] */
function feastList(G){ const seed = G.realm.seed >>> 0, out = [];
  for (const P of PLACES){ if (P.dyn) continue; const st = P.id === 'town' || ((G.life && G.life.places) || {})[P.id]; for (const [k, F] of Object.entries(FEASTS)){ if (!F.at(P)) continue; out.push({k, name: F.name, place: P.name, d: feastDay(seed, k, P.id), known: !!st}); } }
  return out; }

export function calendarSheet(h, g, x, y, w, ht){
  const G = h.guild, B = [], tb = (s, col, tip, after) => B.push(h.tb(g, s, x + 10, w - 20, col, after == null ? 4 : after, tip)), today = dayNo(G), D = dateOf(today);
  panel(g, x, y, w, ht, 'THE CALENDAR');
  tb(`Today is the ${nth(D.day)} of ${D.name}, in the year ${D.year}: ${MONTHS[D.month].what}.`, CREAM, 'turningYear', 2);
  if (yearOn(G)){ const W = monthWords(D.month); tb(W.length ? W.join(' ') : 'Nothing of the season changes the roads or the prices this month.', W.length ? '#ffd890' : FAINT, 'turningYear', 6); }
  else tb(`The seasons change the roads and the prices from rank ${YEAR.rank}.`, FAINT, 'turningYear', 6);
  // the themed season, by the real calendar
  const TV = themeView(G, serverNow());
  if (TV){ B.push(head(h, g, x, w, TV.name.toUpperCase(), 'themedSeason')); tb(`${TV.what} ${TV.left <= 1 ? 'It ends within a day.' : `It ends in ${TV.left} days.`}`, DIM, 'themedSeason', 2);
    for (const q of TV.deeds) tb(`${q.met ? 'Done: ' : ''}${q.words}`, q.met ? GREEN : CREAM, 'seasonDeed', 1);
    if (TV.got) B.push(h.tbGo(g, 'Its colours are the guild\'s: sew them free on the Treasury\'s livery.', x + 10, w - 20, GREEN, 6, 'LIVERY', () => h.open({k: 'treasury', tab: 'holdings', pop: 'livery', prev: h.modal}), 'treasury', 'themedSeason'));      // (the button there and then, as BANNER's: the owner, 14 Dec)
    else tb(`Meet any ${TV.need} for its colours.`, FAINT, 'themedSeason', 6); }
  else tb('The themed seasons follow the real calendar; the clock has not been read yet.', FAINT, 'themedSeason', 6);
  // the feasts that come round often, with their days
  const F = feastList(G).filter(f => f.known);
  const often = F.filter(f => f.d.every !== 'year');
  if (often.length){ B.push(head(h, g, x, w, 'EVERY WEEK AND MONTH', 'feastCalendar'));
    for (const f of often) tb(`${f.name.charAt(0).toUpperCase() + f.name.slice(1)} in ${f.place}: ${f.d.every === 'month' ? `the ${nth(f.d.day)} of every month` : f.d.every === 'fortnight' ? `every two weeks (the ${nth(f.d.day)} and the ${nth(f.d.day + 14)})` : f.d.every === 'week' ? 'every week' : 'now and then'}.`, DIM, 'feastCalendar', 1); }
  // the year ahead, month by month
  B.push(head(h, g, x, w, 'THE YEAR AHEAD', 'turningYear'));
  const TD = [0, 1, 2, 3, 4].map(k => nextTourneyDay(G) + k*TOURNEY.season).map(d => ({d, D: dateOf(d)})), TQ = tourneyOpen(G);
  for (let i = 0; i < 12; i++){ const m = (D.month + i) % 12, yr = D.year + Math.floor((D.month + i)/12), Y = F.filter(f => f.d.every === 'year' && f.d.month === m).sort((a, b) => a.d.day - b.d.day), W = yearOn(G) ? monthWords(m) : [];
    const td = TD.find(q => q.D.month === m && q.D.year === yr), games = td ? `The Guild Tourney at Highmoor on the ${nth(td.D.day)}${TQ ? ', with its archery and melee' : ', from rank D'}.` : null;
    tb(`${MONTHS[m].name.toUpperCase()}${yr !== D.year ? ', ' + yr : ''}`, i === 0 ? GOLD : CREAM, 'turningYear', 1);
    const lines = [...W, ...Y.slice(0, 6).map(f => `${f.name.charAt(0).toUpperCase() + f.name.slice(1)} in ${f.place} on the ${nth(f.d.day)}.`), ...(Y.length > 6 ? [`And ${Y.length - 6} more village feasts.`] : []), ...(games ? [games] : [])];
    tb(lines.length ? lines.join(' ') : 'Nothing fixed this month.', lines.length ? DIM : FAINT, games ? 'tourneyDate' : 'turningYear', 4); }
  h.pagedBlocks(g, 'calendar', B, x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
