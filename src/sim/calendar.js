/* The realm's calendar (the user, 31 Oct: "a simple calendar instead of Day N"). A year of 12 months of 28 days, four
   seasons of three months each (spring first, so the guild's story starts with the thaw; ready for M6's seasons). The
   sim keeps counting plain day numbers (dayNo in realm.js, dayOf in hall.js); this only says them the way the player
   reads them: "3 Thawmoot, Year 1137". The guild starts in an ordinary year of the realm's reckoning, not Year 1
   (the user, 30 Oct: "the year can start with an arbitrary number"). Pure functions, no state: nothing here changes the guild. */
export const MONTH_DAYS = 28;
export const MONTHS = [
  // spring
  {name: 'Thawmoot', season: 'spring', what: 'the thaw: snowmelt in the fords and the first roads open'},
  {name: 'Seedtide', season: 'spring', what: 'sowing time, when the fields are turned and planted'},
  {name: 'Blossomtide', season: 'spring', what: 'the orchards in flower and the lambs in the fold'},
  // summer
  {name: 'Highsun', season: 'summer', what: 'the long days, the best of the travelling weather'},
  {name: 'Haysel', season: 'summer', what: 'haymaking, when every hand is in the meadows'},
  {name: 'Reaping', season: 'summer', what: 'the corn harvest and the fairs that follow it'},
  // autumn
  {name: 'Leaffall', season: 'autumn', what: 'the turning woods and the apple presses'},
  {name: 'Mistmoon', season: 'autumn', what: 'river fogs at dawn and the roads going soft'},
  {name: 'Hearthfall', season: 'autumn', what: 'the year drawing in: wood stacked and fires lit early'},
  // winter
  {name: 'Frostmoot', season: 'winter', what: 'the first hard frosts and the mountain passes closing'},
  {name: 'Deepwinter', season: 'winter', what: 'the heart of winter, short days and deep snow in the north'},
  {name: 'Candlemark', season: 'winter', what: 'the year\'s last month, lit by candles until the thaw comes round'},
];
export const YEAR_DAYS = MONTH_DAYS * MONTHS.length;      // 336
export const FIRST_YEAR = 1137;                          // the realm's year on the guild's first day
export const SEASON_NAMES = ['spring', 'summer', 'autumn', 'winter'];
/* a day number (1 is the guild's first day) as {day (1-28), month (0-11), name, year (from FIRST_YEAR), season} */
export function dateOf(dayNum){
  const d = Math.max(1, Math.floor(dayNum || 1)) - 1, year = Math.floor(d / YEAR_DAYS) + FIRST_YEAR, inYear = d % YEAR_DAYS, month = Math.floor(inYear / MONTH_DAYS);
  return {day: inYear % MONTH_DAYS + 1, month, name: MONTHS[month].name, year, season: MONTHS[month].season};
}
/* the season a day falls in, and how far into its month (0 to 1): the world is drawn by it (the user, 3 Nov: "seasons
   follow the calendar's month from now on"; view/realmmap.js mapSeason) */
export const seasonAt = dayNum => { const D = dateOf(dayNum); return {season: D.season, month: D.month, f: (D.day - 1)/MONTH_DAYS}; };
/* "3 Thawmoot, Year 1137"; with now (today's day number) the year is left out when it is this year's: "3 Thawmoot" */
export function dateWord(dayNum, now){
  const D = dateOf(dayNum); if (now != null && dateOf(now).year === D.year) return `${D.day} ${D.name}`;
  return `${D.day} ${D.name}, Year ${D.year}`;
}
/* the month of a day, "Thawmoot, Year 1137" */
export const monthWord = dayNum => { const D = dateOf(dayNum); return `${D.name}, Year ${D.year}`; };
/* the first day number of the month a day falls in */
export const monthStart = dayNum => Math.floor((Math.max(1, dayNum) - 1) / MONTH_DAYS) * MONTH_DAYS + 1;
/* a day as said in a log or a line, beside today's (g): the year only when it is not this one. (1800 clock seconds to
   the day, as DAY in realm.js and hall.js; kept here so the calendar imports nothing) */
export const today = g => Math.floor(((g && g.clock) || 0) / 1800) + 1;
export const onDay = (dayNum, g) => dateWord(dayNum, g ? today(g) : null);
