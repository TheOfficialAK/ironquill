/* The Unending (R10; docs/designs/finale-design.html section 3, U2 to U9): the tower that rose at the Ashgate once every
   mark of the end game was met, the Spire into the sky and the Roots into the deep. It opens in the sim the day after the
   last mark (whether or not the finale has been watched, section 4); the Foot of the Unending, a lasting place by the
   Ashgate's road, comes with it: the climbing guilds' pavilions, the Keepers of the Stair's lodge, a field hospital, a
   smith, a market for tower finds, the notice board, and the record stone where every guild's best climb is cut.
   Everyone travels there by the roads. This file holds the tower's state, the Foot and the Charter's THE UNENDING; the
   climb itself is sim/climb.js. Nothing here reads a random stream. */
import { dayNo } from './realm.js';
import { fixEnd } from './endgame.js';
import { fixDyn, syncDyn } from './changes.js';

export const UNEND = {site: 'ashgate', node: 's20', foot: {x: 858, y: 2238}, rivals: 14};
/* the Foot: a camp in the Frostspine's foothills laid out by the World Builder (view/citymap.js campLayout) */
export const FOOT_ID = 'unfoot';
export function footPlace(day){ return {id: FOOT_ID, name: 'The Foot of the Unending', region: 'vellmarch', node: UNEND.node, x: UNEND.foot.x, y: UNEND.foot.y, size: 2, dyn: 'foot', from: day, until: null,
  kind: 'camp', pop: 60, districts: ['muster'], services: ['inn', 'temple', 'smithy', 'tradepost', 'board', 'stables'], blds: ['keepers'], foot: true,
  names: {inn: 'The «G» pavilion', cook: 'The cook tent', temple: 'The Keepers\' field hospital', smithy: 'The tower smith', tradepost: 'The tower-finds market', board: 'The climbs board'},
  blurb: 'A muster ground at the foot of the Unending: the climbing guilds\' pavilions, the Keepers of the Stair, a field hospital, a smith, a market for what comes down, and the record stone.'}; }
export const FOOT_PLACE = footPlace(0);      /* (for the tables the tips and the policing read: the Foot as it is laid out) */
/* the Charter's THE UNENDING (U4 A): ASK ME by default; the Steward's sends squads on climbs of their own; never: nobody.
   The Company climbs only by your yes, whatever the switch */
export const UN_MODES = ['ask', 'steward', 'never'], UN_WORDS = {ask: 'ASK ME', steward: 'THE STEWARD\'S', never: 'NEVER'};
export const unendingMode = g => { const m = ((g && g.charter) || {}).unending; return UN_MODES.includes(m) ? m : 'ask'; };
export const setUnendingMode = (g, m) => { if (UN_MODES.includes(m)){ g.charter = g.charter || {}; g.charter.unending = m; } };
/* the tower stands from the day after the last mark */
export function towerOpen(g){ const E = g && g.realm && fixEnd(g); return !!(E && E.done && dayNo(g) > E.done); }
export function fixUnending(g){ const R = g && g.realm; if (!R) return null;
  const U = R.unending || (R.unending = {opened: 0, records: {spire: {}, roots: {}}, stone: [], climbs: []});
  if (!U.records) U.records = {spire: {}, roots: {}}; if (!Array.isArray(U.stone)) U.stone = []; if (!Array.isArray(U.climbs)) U.climbs = []; return U; }
/* once a day (from changes.js worldDay): the tower opens and the Foot is laid out, told in the feed */
export function unendingDay(g){ if (!towerOpen(g)) return; const U = fixUnending(g), D = fixDyn(g); if (!D) return;
  if (!D.places.some(p => p.id === FOOT_ID)){ D.places.push(footPlace(dayNo(g))); syncDyn(g); D.v++;
    if (!U.opened){ U.opened = dayNo(g); const R = g.realm; R.feed = R.feed || [];
      R.feed.push({day: dayNo(g), text: 'The Unending stands at the Ashgate: a spire into the sky, roots into the deep. Pavilions go up at its foot, and the Keepers of the Stair open their lodge.', good: true});
      if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); } }
  /* the turning (U9 A): with each themed season every floor is laid afresh and the season's records start again */
  const sn = g.themes && g.themes.n != null ? g.themes.n : null; if (sn == null || U.sn === sn) return; const was = U.sn; U.sn = sn; if (was == null) return; U.snDay = dayNo(g);
  const R = g.realm; R.feed = R.feed || []; R.feed.push({day: dayNo(g), text: 'The Unending turns with the season: the Keepers say every floor of the Spire and the Roots is laid anew, the lands past floor 100 lie in a new order, and this season\'s best climbs start again from nothing.', good: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
/* the rivals climb only from two weeks after it rose (U4 A): the Company gets the first climb */
export const rivalsClimb = g => { const U = g && g.realm && g.realm.unending; return !!(U && U.opened && dayNo(g) >= U.opened + UNEND.rivals); };
/* the tower on the realm map, at the Ashgate, once open */
export function towerOnMap(g){ if (!towerOpen(g)) return null; const U = fixUnending(g); return {site: UNEND.site, at: [794, 2160], spire: best(U, 'spire'), roots: best(U, 'roots')}; }
const best = (U, way) => Math.max(0, ...Object.values(U.records[way] || {}).map(r => (r && r.floor) || 0));
/* the record stone's lines: every guild's best climb, cut at its height (the best first) */
export function stoneLines(g){ const U = fixUnending(g); return (U.stone || []).slice().sort((a, b) => b.floor - a.floor).slice(0, 12); }
const UT = (title, what, forWhat, how) => ({title, what, forWhat, how, page: 'unending'});
export const UN_TIPS = {
  unendingMode: UT('THE UNENDING', 'The Charter\'s word on the tower\'s climbs: ASK ME, THE STEWARD\'S or NEVER.', 'Whether the Steward sends squads to climb the Unending on their own.', 'Set it on the Charter (GUILD, CHARTER, WORK). The Company climbs only when you say so, whatever it reads; under THE STEWARD\'S he sends a squad when one is free and fit, under NEVER nobody from the guild climbs.'),
  unendingFoot: UT('The Foot of the Unending', 'The camp at the tower\'s foot: the climbing guilds\' pavilions, the Keepers of the Stair, a field hospital, a smith, a market for tower finds, the climbs board and the record stone.', 'Where every climb starts and ends; the Company lodges in the guild\'s pavilion there.', 'It appears by the Ashgate\'s road the day after the last mark of the end game is met. Travel there like any place: GO TO THE FOOT on THE UNENDING page (GUILD, THE REALM AND THE YEAR), or pick it as the next stop on the map.'),
  keepers: UT('The Keepers of the Stair', 'An old order who keep the tower\'s stair, run its rope lift and carry the fallen down.', 'A party that all goes down in the tower is carried to its last landing by them; nobody is lost.', 'They live at the Foot of the Unending; their field hospital mends the wounded there.'),
  recordStone: UT('The record stone', 'A tall carved column at the Foot of the Unending where every guild\'s best climb is cut at its height.', 'The guilds\' records, the Spire\'s and the Roots\', for all to see.', 'Climb higher or deeper than before: the guild\'s line is cut again. The Hall of Fame keeps the same records.')};
