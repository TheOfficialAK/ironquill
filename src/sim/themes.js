/* Themed seasons (M6.4; the M6 design's 21A, signed off 13 Nov; the details of 15 Nov t1 A and t2 A). By the real
   calendar, read from the server's clock: about four real weeks each, running whether you play or not, coming round again
   in a later year so nothing is lost for good (t1 A). Each brings a name and its own look (its colours on the Quarter's
   and the towns' bunting), its Rift set (the Armoury Plan's G16 reads `it.season` on a Rift's sure piece), and four season
   deeds on the CALENDAR page: meet any three for the reward, a livery colour of its own, sewn free. No change to the rules
   (t2 A). Never part of the sim's own dice: main.js hands it the server's time (`themesTick`), and a tool that never does
   leaves it empty. The deeds read the save's own counters against where they stood when the season began. */
import { hookNow } from './talkhook.js';      /* told to the talk hook (TK, iq-m5-307) */
export const THEME_TUNE = {days: 28, epoch: Date.UTC(2026, 10, 2), need: 3};
export const THEMES = [
  {id: 'ember', name: 'The Season of Embers', cols: ['#3a1c14', '#f08a3a'], what: 'Forges burn late and the Cinder Reach glows on the skyline.', deeds: ['rifts2', 'heat', 'named', 'contracts8']},
  {id: 'frost', name: 'The Season of Long Frost', cols: ['#1c2e44', '#d8ecf8'], what: 'Breath hangs in the air and the hearths are banked high.', deeds: ['rifts2', 'beast', 'levels', 'firsts']},
  {id: 'bloom', name: 'The Season of the Green Bough', cols: ['#28482a', '#f0d070'], what: 'Garlands on every door and new leaves on the old trees.', deeds: ['contracts8', 'renown', 'rifts1', 'graid']},
  {id: 'tide', name: 'The Season of the High Tide', cols: ['#123a4a', '#e8f0e0'], what: 'Ships crowd the quays and the river towns hang out their nets to dry.', deeds: ['rifts2', 'firsts', 'named', 'renown']},
  {id: 'ashen', name: 'The Season of Ash and Candles', cols: ['#26222c', '#e8d8a0'], what: 'Candles in every window against the Cult\'s fires.', deeds: ['heat', 'levels', 'rifts1', 'contracts8']},
  {id: 'crown', name: 'The Season of Crowns', cols: ['#4a1a3a', '#f0c050'], what: 'Heralds in every square: the great houses are watching who rises.', deeds: ['graid', 'beast', 'firsts', 'rifts2']}];
/* the deeds: what each counts in the save, and how many it wants this season */
export const SEASON_DEEDS = {
  rifts1: {words: 'Close a Hollow Rift', count: g => ((g.realm.rifts || {}).won || 0), need: 1},
  rifts2: {words: 'Close two Hollow Rifts', count: g => ((g.realm.rifts || {}).won || 0), need: 2},
  heat: {words: 'Win a contract under Heat', count: g => ((g.realm.heat || {}).won || 0), need: 1},
  named: {words: 'Bring down a named monster', count: g => (((g.monsters || {}).named) || []).reduce((a, n) => a + (n.deaths || 0), 0), need: 1},
  contracts8: {words: 'See the Company through eight contracts', count: g => g.contracts || 0, need: 8},
  firsts: {words: 'Clear a dungeon for the first time', count: g => Object.values(g.realm.sites || {}).filter(s => s.clears).length, need: 1},
  beast: {words: 'Bring down a great beast', count: g => (((g.realm.beasts || {}).slain) || []).filter(s => s.by === 'you').length, need: 1},
  levels: {words: 'Raise the Company ten levels between them', count: g => (((g.company || {}).members) || []).reduce((a, n) => a + ((g.heroes[n] || {}).lv || 0), 0), need: 10},
  graid: {words: 'Win a guild raid', count: g => (((g.realm.graid || {}).log) || []).filter(r => r.won).length, need: 1},
  renown: {words: 'Earn the guild a thousand renown', count: g => g.realm.renown || 0, need: 1000}};
/* the season at a real moment (ms): {n, theme, start, end, left (days)} */
export function themeAt(ms){ if (ms == null) return null; const span = THEME_TUNE.days*864e5, n = Math.floor((ms - THEME_TUNE.epoch)/span);
  return {n, theme: THEMES[((n % THEMES.length) + THEMES.length) % THEMES.length], start: THEME_TUNE.epoch + n*span, end: THEME_TUNE.epoch + (n + 1)*span, left: Math.max(0, Math.ceil((THEME_TUNE.epoch + (n + 1)*span - ms)/864e5))}; }
export function fixThemes(g){ const T = g.themes || (g.themes = {}); if (T.n == null) T.n = null; if (!T.base) T.base = {}; if (!Array.isArray(T.met)) T.met = []; if (!Array.isArray(T.got)) T.got = []; return T; }
/* the save's own counters for the deeds */
const counts = g => Object.fromEntries(Object.entries(SEASON_DEEDS).map(([k, D]) => { try { return [k, D.count(g) || 0]; } catch (e){ return [k, 0]; } }));
/* the server's time handed in (main.js, once a minute or so): a new season begins with the counters where they stand;
   deeds met are marked, and three met give the season's colours */
export function themesTick(g, ms){ const A = themeAt(ms); if (!A || !g || !g.realm) return null; const T = fixThemes(g);
  if (T.n !== A.n){ hookNow(g, 'theme:begin'); T.n = A.n; T.id = A.theme.id; T.base = counts(g); T.met = []; g.realm.feed.push({day: Math.floor((g.clock || 0)/1800) + 1, text: `${A.theme.name} begins. ${A.theme.what} Its deeds are on the CALENDAR page.`, good: true}); }
  const C = counts(g); for (const k of A.theme.deeds){ if (T.met.includes(k)) continue; if ((C[k] || 0) - (T.base[k] || 0) >= SEASON_DEEDS[k].need) T.met.push(k); }
  if (T.met.length >= THEME_TUNE.need && !T.got.includes(A.theme.id)){ T.got.push(A.theme.id); hookNow(g, 'theme:earned'); g.realm.feed.push({day: Math.floor((g.clock || 0)/1800) + 1, text: `The guild has earned ${A.theme.name.replace(/^The /, 'the ')}'s colours: they can be sewn free through the Treasury's livery.`, good: true}); }
  return A; }
/* the CALENDAR page's season block */
export function themeView(g, ms){ const A = themeAt(ms); if (!A) return null; const T = fixThemes(g), cur = T.n === A.n;
  return {name: A.theme.name, what: A.theme.what, left: A.left, cols: A.theme.cols, got: T.got.includes(A.theme.id), deeds: A.theme.deeds.map(k => ({k, words: SEASON_DEEDS[k].words, met: cur && T.met.includes(k)})), need: THEME_TUNE.need}; }
/* the season's colours as livery choices once earned (sim/livery.js liveryList) */
export const themeLivery = g => ((g && g.themes && g.themes.got) || []).map(id => THEMES.find(t => t.id === id)).filter(Boolean).map(t => ({id: 'season:' + t.id, name: t.name.replace(/^The Season of (the )?/, '') + ' colours', cols: t.cols.slice(), season: true}));
/* the bunting's colours this season (the view, cosmetic) */
export const themeCols = g => { const T = g && g.themes; const t = T && THEMES.find(q => q.id === T.id); return t ? t.cols : null; };
export const THEME_TIPS = {
  themedSeason: {title: 'A themed season', what: 'About four real weeks with a name and colours of its own, running by the real calendar whether you play or not. Each comes round again in a later year.', forWhat: 'Four season deeds: meet three and the season\'s colours are the guild\'s, sewn free.', how: 'See it on the CALENDAR page (CALENDAR under THE REALM AND THE YEAR on the Guild screen). The deeds count only what the guild does while the season lasts. No change to the rules.', page: 'year'},
  seasonDeed: {title: 'A season deed', what: 'Something to do while a themed season lasts: close a Rift, win under Heat, bring down a great beast and the like.', forWhat: 'Three of the four give the season\'s colours.', how: 'Done by playing as usual; the CALENDAR page ticks each one off as it is met.', page: 'year'}};
