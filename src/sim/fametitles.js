/* Titles heroes wear into fights (the menu merges, 15 Dec; the owner said yes: "Hall of Fame records unlock TITLES that
   heroes wear into fights", and "Tourney champion holds a SEASON TITLE with a small lasting edge for that season").
   - The Hall of Fame's own records (sim/fame.js: each hero's contracts and masters slain, the scars they carry, the days
     they have served) unlock titles. Each is a small, fixed edge in every contract the hero goes on, the Company's and the
     squads': a few points of one fighting number, added to the hero's own (sim/run.js refresh) and named in the chronicle
     as the contract begins. No dice, nothing to roll: a title is earned by the record and worn as long as it holds.
   - The Guild Tourney's champions (sim/tourney.js T.holder) hold the season's title until the next tourney is decided:
     the four who won it wear Tourney Champion, and towns warm to the guild a little quicker (outside the books' cap,
     sim/collections.js COLL_CAP), shown on each champion's page and in THE HALL OF FAME.
   - Titles are never worn in the lists (the Guild Tourney, the King's Lists, the joust): there both sides fight by the
     same rules, so a title the other guild's heroes cannot have stays at the gate. They change no level, XP or renown.
   Deterministic: read only from the guild. */
import { fixFame, servedOf } from './fame.js';
import { YEAR_DAYS } from './calendar.js';
import { holderSeen, logSeen } from './tourneyseen.js';      // (seen: what the views show, never a final not yet played before the crowd, 15 Dec)

/* the titles, in the order they are shown; need: what earns it; st: the fighting numbers it adds; says: in words */
export const FAME_TITLES = [
  {k: 'blooded', name: 'Blooded', form: 'the Blooded', need: 'twenty contracts gone on', st: {hp: .02}, says: '2% more health', test: r => r.c >= 20},
  {k: 'masterslayer', name: 'Masterslayer', form: 'the Masterslayer', need: 'thirty masters slain', st: {dmg: .03}, says: '3% more damage', test: r => r.m >= 30 && r.m < 100},
  {k: 'bane', name: 'Bane of Masters', form: 'the Bane of Masters', need: 'a hundred masters slain', st: {dmg: .05}, says: '5% more damage', test: r => r.m >= 100},
  {k: 'scarred', name: 'Scarred', form: 'the Scarred', need: 'two scars carried', st: {armour: .02}, says: '2% more armour', test: r => r.scars >= 2},
  {k: 'oldguard', name: 'Old Guard', form: 'of the Old Guard', need: 'a year in the guild\'s service', st: {aspd: .03}, says: '3% quicker blows', test: r => r.served >= YEAR_DAYS}];
/* the season's title: the four who won the Guild Tourney, and the guild's towns warming quicker */
export const SEASON_TITLE = {k: 'champion', name: 'Tourney Champion', form: 'the Tourney Champion', need: 'won the last Guild Tourney', st: {dmg: .02}, says: '2% more damage', standing: .05};

/* the guild holds the season's title: the last tourney decided was won by the «G» ({names, day}) or null. seen: as the
   views show it, a final not yet played before the crowd not yet won (sim/tourneyseen.js); the sim reads it as settled */
export function seasonHeld(g, seen){ const T = g && g.realm && g.realm.tourney; if (!T || (seen ? holderSeen(g) : T.holder) !== 'us') return null;
  const L = (seen ? logSeen(g) : (T.log || [])).slice().reverse().find(e => e && e.us); return L ? {names: (L.went || []).slice(), day: L.day || 0} : {names: [], day: 0}; }
/* towns warm quicker while the guild holds the title (sim/life.js, beside the books' boon) */
export const seasonStanding = g => seasonHeld(g) ? SEASON_TITLE.standing : 0;
/* a hero's record as the titles read it */
function recordOf(g, n){ const F = fixFame(g), q = F.heroes[n] || {c: 0, m: 0}, h = g.heroes[n] || {};
  return {c: q.c || 0, m: q.m || 0, scars: (h.scars || []).length, served: servedOf(g, n)}; }
/* the titles a hero has earned now: [{k, name, form, need, says, st}] */
export function titlesOf(g, n, seen){ if (!g || !g.heroes || !g.heroes[n]) return []; const r = recordOf(g, n), out = FAME_TITLES.filter(t => t.test(r));
  const S = seasonHeld(g, seen); if (S && S.names.includes(n)) out.push(SEASON_TITLE);
  return out.map(t => ({k: t.k, name: t.name, form: t.form, need: t.need, says: t.says, st: Object.assign({}, t.st)})); }
/* what a hero carries into a contract (sim/guild.js startOf: on the party; sim/run.js buildHero and refresh) */
export const wornTitles = (g, n) => titlesOf(g, n).map(t => ({k: t.k, name: t.name, form: t.form, says: t.says, st: t.st}));
/* the words: on the hero's page, and the chronicle's line as a contract begins */
export const titlesLine = T => `Titles worn into every contract: ${T.map(t => `${t.name}, ${t.says} (${t.need})`).join('; ')}.`;
export const titlesChronicle = H => `Titles worn into the fight: ${H.map(h => `${h.name} ${h.titles.map(t => t.form).join(' and ')} (${h.titles.map(t => t.says).join(', ')})`).join('; ')}.`;
/* who holds each title, for THE HALL OF FAME: [{t, names}] */
export function titleHolders(g, seen){ return [...FAME_TITLES, SEASON_TITLE].map(t => ({t, names: Object.keys(g.heroes || {}).filter(n => titlesOf(g, n, seen).some(q => q.k === t.k))})); }

export const TITLE_TIPS = {
  heroTitle: {title: 'Titles', what: 'Names a hero has earned by their record in the Hall of Fame (contracts, masters slain, scars, a year served) or by winning the Guild Tourney.', forWhat: `Each is a small edge worn into every contract, named in the chronicle as it begins: ${FAME_TITLES.map(t => `${t.name} ${t.says}`).join(', ')}; ${SEASON_TITLE.name} ${SEASON_TITLE.says}. Never worn in the lists, where both sides fight by the same rules.`,
    how: 'Keep a hero working: the titles come by themselves as their record grows. Read who holds which in THE HALL OF FAME under COLLECTIONS.'},
  seasonTitle: {title: 'The season\'s title', what: 'The Guild Tourney\'s champions hold the title until the next season\'s tourney is decided.', forWhat: `While the guild holds it, towns warm to it ${Math.round(SEASON_TITLE.standing*100)}% quicker, and each of the four who won it fights as ${SEASON_TITLE.form}: ${SEASON_TITLE.says}.`,
    how: 'Win the Guild Tourney at Highmoor (TOURNEY under ALLIES, RIVALS AND CALLS on the Guild screen), then defend the title next season.'}};
/* the line on THE GUILD TOURNEY's sheet: who holds the season's title and what it gives */
export function seasonLine(g){ const S = seasonHeld(g, true), edge = `${SEASON_TITLE.says} for each of the four, and towns warming to the guild ${Math.round(SEASON_TITLE.standing*100)}% quicker`;
  return S ? `The «G» holds the season's title until the next tourney is decided: ${edge}.` : `The champions hold the season's title until the next tourney is decided: ${edge}.`; }
