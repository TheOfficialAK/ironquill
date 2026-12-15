// The turning year (M6.4; the M6 design's 19A to 21A, the details of 15 Nov t1 to t4 A). The policing's pass:
//   data  the effects as signed off (small: winter roads a tenth slower, more on hard ground, dearer prices, the thaw's
//         fords, cheap harvest bread, more summer fairs, from rank E); a journey slower in winter than in spring, the
//         same journey the same twice; the feast calendar's fixed days (monthly on one day of every month, Harvest Home
//         once a year in Reaping, wakes once a year); the Guild Tourney's day (the old Games' place on the calendar) on the
//         15th of every season's middle month, and on the year ahead; themed seasons of
//         28 days by the real calendar, coming round again, four deeds and three to earn the colours, free to sew; the
//         tips with a HOW and the handbook page; the CALENDAR tile and its sheet; the talk bank's situations
//   canary  a themed season of another length and a winter road no slower must be caught
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the turning year (M6.4)', AT = 'src/sim/year.js';
export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const Y = await imp(AT), TH = await imp('src/sim/themes.js'), PL = await imp('src/sim/places.js'), GU = await imp('src/sim/guild.js'), CO = await imp('src/sim/company.js'), RE = await imp('src/sim/realm.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), SH = await imp('src/view/sheets.js'), TB = await imp('src/sim/talkbank.js'), LV = await imp('src/sim/livery.js'), TO = await imp('src/sim/tourney.js'), CAL = await imp('src/sim/calendar.js'), fs = await import('fs');
  const T = Y.YEAR; if (T.rank !== 'E' || T.winter > 1.15 || T.winter < 1.05 || T.bread < .75 || T.bread > .85 || T.dear > 1.1) err('The year\'s effects are not small as signed off (t3 A).');
  const g = GU.newGuild(); g.realm.rank = 'C'; RE.chart(g); const hoursAt = month => { g.clock = (month*28 + 3)*RE.DAY; return CO.pathBetween('hall', 'reedmarsh', g).hours; };
  const winter = hoursAt(10), again = hoursAt(10); if (winter !== again) err('The same winter journey takes two lengths.');
  { g.clock = (10*28 + 3)*RE.DAY; const kw = Y.yearRoadK(g, 'hall', 'town', 'foot'), kc = Y.yearRoadK(g, 'hall', 'town', 'coach'), kb = Y.yearRoadK(g, 'hall', 'town', 'boat'); g.clock = (2*28 + 3)*RE.DAY; const ks = Y.yearRoadK(g, 'hall', 'town', 'foot');
    if (!(kw >= T.winter && kc >= T.winter) || ks !== 1 || kb !== 1) err(`The roads' pace by season is wrong (winter ${kw}, spring ${ks}, a boat ${kb}).`); }
  g.realm.rank = 'F'; g.clock = (10*28 + 3)*RE.DAY; if (Y.yearRoadK(g, 'hall', 'town', 'foot') !== 1 || Y.yearPriceK(g, 'town', 'market') !== 1) err('The seasons change the roads or prices before rank E.');
  const seed = g.realm.seed >>> 0; if (PL.feastDay(seed, 'harvest', 'millbrook').every !== 'year' || PL.feastDay(seed, 'harvest', 'millbrook').month !== 5) err('Harvest Home is not fixed to a day of Reaping.', 'src/sim/places.js');
  if (PL.feastDay(seed, 'eelrun', 'reedmarsh').every !== 'month') err('A monthly feast has no day of the month.', 'src/sim/places.js');
  { const G2 = GU.newGuild(); G2.realm.rank = 'C'; const seasons = new Set();
    for (let k = 0; k < 8; k++){ G2.clock = (k*30 + 2)*RE.DAY; const d = TO.nextTourneyDay(G2), D = CAL.dateOf(d); seasons.add(D.season);
      if (D.day !== 15 || D.month % 3 !== 1 || d < RE.dayNo(G2)) err(`The Guild Tourney's day (day ${d}) is not the 15th of its season's middle month ahead.`, 'src/sim/tourney.js nextTourneyDay'); }
    if (seasons.size < 4) err('The Guild Tourney does not come once in every season.', 'src/sim/tourney.js');
    const cs = fs.readFileSync(new URL('../../src/view/calendarsheet.js', import.meta.url), 'utf8'); if (!/nextTourneyDay/.test(cs) || !/'tourneyDate'/.test(cs)) err('The year ahead does not show the Guild Tourney\'s day.', 'src/view/calendarsheet.js'); }
  if (TH.THEME_TUNE.days !== 28 || TH.THEMES.length < 4 || TH.THEMES.some(t => t.deeds.length !== 4) || TH.THEME_TUNE.need !== 3) err('The themed seasons are not as signed off (28 days, four deeds, three to earn).', 'src/sim/themes.js');
  { const a = TH.themeAt(TH.THEME_TUNE.epoch + 5*864e5), b = TH.themeAt(TH.THEME_TUNE.epoch + 33*864e5), c = TH.themeAt(TH.THEME_TUNE.epoch + (5 + 28*TH.THEMES.length)*864e5); if (a.n === b.n || a.theme.id !== c.theme.id) err('The themed seasons do not turn every 28 days and come round again.', 'src/sim/themes.js'); }
  { const G3 = GU.newGuild(); G3.realm.rank = 'D'; const ms = TH.THEME_TUNE.epoch + 864e5; const A = TH.themesTick(G3, ms); for (const k of A.theme.deeds) G3.themes.base[k] = -999; TH.themesTick(G3, ms + 60e3);
    if (!G3.themes.got.includes(A.theme.id)) err('Three deeds met did not earn the season\'s colours.', 'src/sim/themes.js');
    const C = LV.liveryList(G3).find(q => q.season); if (!C) err('An earned season\'s colours are not among the livery.', 'src/sim/livery.js'); }
  for (const k of ['turningYear', 'feastCalendar', 'calendarPage', 'tourneyDate', 'themedSeason', 'seasonDeed']){ const tp = TIP.tipOf(k); if (!tp || !tp.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); if (HB.pageFor(k) !== 'year') err(`The tip ${k} does not lead to the handbook page.`, 'src/view/handbook.js'); }
  if (!HB.HANDBOOK.find(p => p.id === 'year')) err('No handbook page for the turning year.', 'src/view/handbook.js');
  if (!SH.SHEETS.calendar || !SH.GUILD_TILES.some(t => t[0] === 'calendar')) err('The CALENDAR has no sheet row or Guild screen tile.', 'src/view/sheets.js');
  for (const id of ['yearpart', 'themed']) if (!TB.TOPICS.some(t => t.id === id)) err(`The talk bank has no situation ${id}.`, 'src/sim/talkbank.js');
  return out; }
export async function canary(){ const TH = await imp('src/sim/themes.js'), was = TH.THEME_TUNE.days; TH.THEME_TUNE.days = 30; const a = TH.themeAt(TH.THEME_TUNE.epoch + 29*864e5); TH.THEME_TUNE.days = was;
  return a && a.n === 0 ? [] : [F('error', 'canary', 'the turning year: a themed season of another length was not caught.', 'src/sim/themes.js')]; }
