/* Moving the Seat (docs/designs/seat-design.html, signed off 29 Nov: S1 to S6 all A). A late Treasury project, only by the
   player's hand, that moves the Guild Quarter from the old seat to a new one in the middle of the realm.
   - Opens on HOLDINGS as MOVE THE SEAT at rank A (moveOpen; the stay in the north asked until 28 Dec is gone).
   - S1, changed 28 Dec (the user: "i want somewhere right in the centre of the map, and only 1 spot"): one place,
     NEW_SEAT, on the farmland under the mountains where the wider map's middle falls (sim/newlands.js), with its hours to
     the main towns said first (siteHours). The three sites of 29 Nov (old: true) are never offered again; a save moving
     to one, or moved, keeps it and plays on as it did. Taken back until half a day into the work (sim/takeback.js).
   - S2: about 56 game days of the masons' work, a little quicker with the household's porters and apprentices, slower in
     deep winter (workDay).
   - S3: the dearest item in the game, priced by trePrice; a fifth up front, the rest each month while the work goes on,
     never below the reserve: short, the work pauses (moveDay).
   - S4: every room keeps its tier; each is raised at the new seat in turn (the build queue's order, else the rooms'), the
     feed telling each one (S.raised).
   - S5: on the last day the vault's convoy rides from the old seat to the new by the roads; a Rival or Nemesis guild tries
     it when its best look a match for the heroes at home, who ride with it (convoyRead: levels, gear, path and skills, as a
     raid on the hall is read; the stronger side has it, and whoever is home by the end counts); a loss costs part of the vault's
     loose gold, never a room, a hero, a relic or the money paid. A hard winter slows the masons.
   - S6: once only. The old seat stays the guild's as a chapter house (rest, mending, a small stash: sim/chapter.js).
   The move itself (applySeat): the hall's node takes the new site's place on the realm's roads, the old seat keeps the old
   roads under its own name ('oldseat'), so every journey, courier, squad and raid is measured from the new seat after.
   Deterministic: no dice. An old save is unchanged until the move begins. */
import { HALL, NODES, ROADS, MAP_ROADS, DAY, HOUR, dayNo, rankIndex, resetRoads } from './realm.js';
import { trePrice, trePay, fixTreasury, mayBack } from './treasury.js';
import { WALK_PX } from './world.js';
import { planTrip } from './travel.js';
import { dateOf } from './calendar.js';
import { reserve } from './steward.js';
import { whole } from './numfmt.js';
import { period, spend } from './ledger.js';
import { exposedGold, warbandSize, RAID_FORCE } from './vault.js';
import { LINE, fitted, most, weigh, raidNeed } from './defence.js';
import { awayNames } from './company.js';

export const SEAT = {rank: 5, base: 1400000, upfront: .2, days: 56, month: 28, winter: .7, porters: 1.15, tries: 100, loss: .15};
/* the new seat's place [x, y] on the realm map, the road nodes it joins, its country (the new Quarter's look) */
export const NEW_SEAT = 'centre';
export const SEAT_SITES = {
  centre: {id: 'centre', name: 'The middle of the realm', at: 'in the middle of the realm', pt: [820, 1510], links: ['v_coldwater', 'n_kingstair'], country: 'downs', stone: 'stone', mirror: true, words: 'On open farmland under the mountains, dry all year, a road north and a road south at its gate.'},
  kingsneck: {id: 'kingsneck', old: true, name: 'Below the Kingsneck', at: 'below the Kingsneck', pt: [960, 720], links: ['c_hrimgard', 'r_kneck1'], country: 'fells', stone: 'fell', mirror: true, words: 'On the Kingsneck\'s southern foothills, open all year, the North Road at its gate.'},
  slowwater: {id: 'slowwater', old: true, name: 'By the upper Slowwater', at: 'by the upper Slowwater', pt: [2240, -1010], links: ['v_glassmere'], country: 'downs', stone: 'stone', mirror: true, words: 'On the Slowwater\'s upper reaches under the Shatter, the river\'s boats at its landing.'},
  weald: {id: 'weald', old: true, name: 'On the Weald Road', at: 'on the Weald Road', pt: [3180, -100], links: ['v_fernhythe', 'v_honeyhallow'], country: 'weald', stone: 'redst', mirror: false, words: 'At the Deepweald\'s edge where the Weald Road goes in, oak for the building at its door.'}};
const OLD = 'oldseat';

export function fixSeat(g){ const R = g && g.realm; if (!R) return null; return R.seat || (R.seat = {site: null}); }
export const seatDone = g => !!globalThis.__IQ_SEAT || !!(g && g.realm && g.realm.seat && g.realm.seat.done != null);      /* (__IQ_SEAT: the tools' forced seat) */
export const seatSite = g => { if (globalThis.__IQ_SEAT) return SEAT_SITES[globalThis.__IQ_SEAT]; const S = g && g.realm && g.realm.seat; return S && S.site ? SEAT_SITES[S.site] : null; };
/* S3 A: about two seasons of the guild's income (this season's takings so far, made a whole season), and never under the
   Treasury's own price scale for it: the dearest thing in the game */
export function moveCost(g){ const P = period(g, 'season'), inc = P ? Object.values(P.i).reduce((a, v) => a + v, 0)/Math.max(7, P.days)*SEAT.month : 0;
  return Math.max(trePrice(g, SEAT.base, 1, 200000), Math.round(inc*2/1000)*1000); }
/* why MOVE THE SEAT is not offered yet (null when it is) */
export function moveWhy(g){ const S = fixSeat(g); if (!S) return 'No realm.';
  if (S.site) return seatDone(g) ? 'The seat has moved: once only.' : null;
  if (rankIndex(g.realm.rank || 'F') < SEAT.rank) return 'The guild must be rank A.';
  return null; }
export const moveOpen = g => !moveWhy(g);
/* the new seat's hours to the main towns, said before you choose: the short road to a neighbour, then the guild's own way */
export function siteHours(g, id = NEW_SEAT){ const s = SEAT_SITES[id], out = [];
  for (const [pid, name] of [['town', 'Greywater'], ['c_hrimgard', 'Hrimgard'], ['c_highmoor', 'Highmoor'], ['c_saltmere', 'Saltmere'], ['c_cinderhold', 'Cinderhold']]){
    const h = s.links.map(l => { const p = planTrip(g, l, pid, true, 1); return p ? Math.hypot(NODES[l][0] - s.pt[0], NODES[l][1] - s.pt[1])/WALK_PX + p.hours : Infinity; });
    const q = Math.min(...h); if (Number.isFinite(q)) out.push([name, Math.round(q)]); }
  return out; }
/* begin: the land bought and the masons sent, a fifth paid now */
export function beginMove(g, site = NEW_SEAT){ const S = fixSeat(g), why = moveWhy(g); if (why) return why; if (!SEAT_SITES[site] || SEAT_SITES[site].old) return 'No such site.';
  const cost = moveCost(g), first = Math.round(cost*SEAT.upfront); if ((g.gold || 0) - reserve(g) < first) return `It needs ${whole(first)} gold above the reserve to begin.`;
  if (!trePay(g, first, 'seat', `The land ${SEAT_SITES[site].at} is bought and the masons sent.`)) return 'Not enough gold.';
  Object.assign(S, {site, start: dayNo(g), cost, paid: first, work: 0, paused: false, raised: {}, convoy: null, done: null, lastPay: dayNo(g), back: mayBack(g)});
  feed(g, `MOVE THE SEAT: the land ${SEAT_SITES[site].at} is bought, and the masons and the household's wagons set out by the roads. The old Quarter works on as before.`, {good: true});
  return null; }
/* the rooms to raise, in the build queue's order, else the rooms' own */
function roomOrder(g){ const built = Object.keys(g.rooms || {}).filter(k => g.rooms[k] > 0), q = (g.hallQueue || []).map(e => e.room).filter(r => built.includes(r));
  return [...new Set([...q, ...built])]; }
/* a day's masons' work: winter slower, the household's porters and apprentices quicker */
export function workDay(g){ const m = dateOf(dayNo(g)).month, H = (g.household && g.household.list) || [], help = H.some(x => x.kind === 'porter' || x.kind === 'apprentice');
  return (m === 9 || m === 10 ? SEAT.winter : 1) * (help ? SEAT.porters : 1); }
/* the vault's convoy against a guild that would have it: the heroes at home ride with it, the best fitted, half the guild at
   the most (Alastair stays by his family), in a hundred of what the raiders' best ask of a line (sim/defence.js):
   two parties of them at the most, for a road is no hall's gate. It holds
   from LINE.fair, the mark a raid on the hall is held to; a guild tries it only under SEAT.tries, when it looks a match */
export function convoyRead(g, q){ const out = new Set(awayNames(g)), L = fitted(g, Object.keys(g.heroes).filter(n => !out.has(n))).slice(0, most(g)), band = q.heroes.slice().sort((a, b) => b.lv - a.lv).slice(0, Math.min(2*RAID_FORCE.party, warbandSize(g, q, {int: () => 0})));
  return L.length ? 100*weigh(g, L, true)/Math.max(1, raidNeed(band)) : 0; }
const foes = g => ((g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.alive && q.heroes.length && (q.stand <= -40 || q.nemesis));
/* the day's turn (sim/changes.js worldDay): pay the month, the masons' day, the rooms raised, the convoy sent */
export function moveDay(g){ seatWord(g); const S = g && g.realm && g.realm.seat; if (!S || !S.site || S.done != null || S.convoy) return; const day = dayNo(g);
  if (day - S.lastPay >= SEAT.month){ const left = S.cost - S.paid, months = Math.max(1, Math.ceil((SEAT.days - S.work)/SEAT.month)), due = Math.round(left/months);
    if (due > 0 && (g.gold || 0) - reserve(g) >= due && trePay(g, due, 'seat', 'The month\'s pay for the masons at the new seat.')){ S.paid += due; S.lastPay = day; if (S.paused){ S.paused = false; feed(g, 'The masons are paid and the work at the new seat goes on.'); } }
    else if (due > 0){ if (!S.paused) feed(g, `The coffers are short of the month's ${whole(due)} gold for the new seat: the masons wait, the work paused until it can be paid above the reserve.`, {bad: true}); S.paused = true; } }
  if (S.paused) return;
  S.work += workDay(g); const R = roomOrder(g), share = SEAT.days/Math.max(1, R.length + 1);
  R.forEach((room, i) => { if (S.raised[room] == null && S.work >= share*(i + 1)){ S.raised[room] = day; feed(g, `At the new seat the ${roomName(room)} stands: it works there from today.`, {good: true}); } });
  if (S.work >= SEAT.days){ const left = S.cost - S.paid; if (left > 0){ if ((g.gold || 0) - reserve(g) < left || !trePay(g, left, 'seat', 'The last of the new seat paid.')){ S.paused = true; return; } S.paid += left; }
    const foe = foes(g).map(q => [q, convoyRead(g, q)]).filter(([, v]) => v < SEAT.tries).sort((a, b) => a[1] - b[1])[0];
    S.convoy = {at: g.clock, until: g.clock + 2*DAY, by: foe ? foe[0].name : null};
    feed(g, `The new seat is finished. The vault's gold, relics and trophies set out from the old Quarter in a guarded convoy, two days on the road${foe ? `; word is that ${foe[0].name} mean to try it. ${foe[1] >= LINE.fair ? 'Those at home should hold them off' : 'Those at home look too few to hold them off'}, and anyone back in time rides with them` : ''}.`, foe ? {bad: true} : {good: true}); } }
const roomName = r => ({barracks: 'barracks', tavern: 'tavern', infirmary: 'infirmary', yard: 'training yard', archive: 'archive', forge: 'forge', chapel: 'chapel', vault: 'treasure house', trophy: 'trophy hall', maproom: 'Map Room', armoury: 'armoury'})[r] || r;
/* the convoy on the road (hourly): met, and on arrival the banner raised at the new seat */
export function moveHour(g){ const S = fixSeat(g); if (!S) return; const T = g.realm.trip;
  const C = S.convoy; if (!C || S.done != null || (g.clock || 0) < C.until) return;
  const by = C.by && foes(g).find(q => q.name === C.by);      /* (a guild gone or made up with since lets it be) */
  if (by){ C.held = convoyRead(g, by) >= LINE.fair;
    if (!C.held){ const lose = Math.round(exposedGold(g)*SEAT.loss); if (lose > 0){ spend(g, lose, 'other'); C.lost = lose; }      /* the vault's loose gold only, above its safe reserve (sim/vault.js) */
      feed(g, `${C.by} fell on the convoy on the road and were too strong for the heroes riding with it: they got away with ${whole(C.lost || 0)} of the vault's loose gold. The relics, the trophies and everything else came through.`, {bad: true}); }
    else feed(g, `${C.by} tried the convoy on the road, and the heroes riding with it were the stronger: they were driven off.`, {good: true}); }
  S.done = dayNo(g); applySeat(g); const Ch = g.realm.chapters || (g.realm.chapters = {}); Ch.oldseat = {opened: Math.floor((g.clock || 0)/HOUR), old: true};      // the old Quarter the guild's chapter house, free of keep (sim/chapter.js chapterDay skips a place that is no town)
  feed(g, `The banner is struck at the old hall and raised at the new seat ${SEAT_SITES[S.site].at}. From today every journey starts and ends here; the old Quarter stays the guild's as a chapter house.`, {good: true}); }
/* the hall's place on the roads: the new site's when the seat has moved, else the old (idempotent; on load and on the move) */
const HOME = {x: null, y: null, at: null};      /* the old seat's place, read on first use (the modules load in a ring) */
export function applySeat(g){ if (HOME.x == null){ HOME.x = HALL.x; HOME.y = HALL.y; } const S = g && g.realm && g.realm.seat, want = globalThis.__IQ_SEAT || (S && S.done != null && SEAT_SITES[S.site] ? S.site : null);      /* (__IQ_SEAT: the tools' forced seat, tools/paceguard.mjs with a move) */ if (HOME.at === want) return false;
  // put the roads back first
  for (const L of [ROADS, MAP_ROADS]) for (let i = L.length - 1; i >= 0; i--){ const r = L[i]; if (r.seat){ L.splice(i, 1); continue; } for (let j = 0; j < r.length; j++) if (r[j] === OLD) r[j] = 'hall'; }
  HALL.x = HOME.x; HALL.y = HOME.y; NODES.hall = [HOME.x, HOME.y]; delete NODES[OLD];
  if (want){ const s = SEAT_SITES[want]; for (const r of MAP_ROADS) for (let j = 0; j < r.length; j++) if (r[j] === 'hall') r[j] = OLD;      /* (every road that left the old gate, the sealed doors' spurs too, sim/highdungeons.js: they ran from the new hall straight over the map to the old) */
    NODES[OLD] = [HOME.x, HOME.y]; NODES.hall = s.pt.slice(); HALL.x = s.pt[0]; HALL.y = s.pt[1];
    for (const l of s.links){ const road = ['hall', l]; road.seat = true; ROADS.push(road); MAP_ROADS.push(road); } }
  HOME.at = want; resetRoads(); return true; }
/* the new seat's country, for the Quarter's look there (sim/hallgrid.js buildHall opts.country), once it stands */
export const seatCountry = g => seatDone(g) ? (seatSite(g) || {}).country || null : null;
/* laid out the other way about (sim/hallgrid.js opts.mirror): the hall's face turned to the site's open side, the river's at
   the Slowwater, the shelf's open east toward the North Road at the Kingsneck; the Weald's clearing keeps the plan's own */
export const seatMirror = g => seatDone(g) ? !!(seatSite(g) || {}).mirror : false;
export const oldSeatPt = () => [HOME.x == null ? HALL.x : HOME.x, HOME.y == null ? HALL.y : HOME.y];
function feed(g, text, o){ const F = g.realm.feed || (g.realm.feed = []); F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); }
/* the Steward's word, once, when the move could be begun (from moveDay): he only says so; it is never his to begin */
export function seatWord(g){ const S = fixSeat(g); if (!S || S.said || S.site || !moveOpen(g)) return; const first = Math.round(moveCost(g)*SEAT.upfront); if ((g.gold || 0) - reserve(g) < first) return;
  S.said = true; feed(g, `The Steward: the guild could begin a new seat now, a fifth of it (${whole(first)} gold) lying above the reserve. It is yours to begin or leave: TREASURY, HOLDINGS, MOVE THE SEAT.`, {good: true}); }
/* the card's lines (view/treasury2sheet.js seatBlocks) */
export function moveLine(g){ const S = fixSeat(g); if (!S || !S.site) return null; const s = SEAT_SITES[S.site];
  if (S.done != null) return `The seat stands ${s.at}; the old Quarter is the guild's chapter house.`;
  if (S.convoy) return `The new seat is finished; the vault's convoy is on the road.`;
  const raised = Object.keys(S.raised).length; return `${s.name}: ${Math.round(Math.min(1, S.work/SEAT.days)*100)}% built, ${raised} room${raised === 1 ? '' : 's'} raised${S.paused ? '; paused, the month unpaid' : ''}. Paid ${whole(S.paid)} of ${whole(S.cost)}.`; }
export const SEAT_TIPS = {
  'tre:seat': {title: 'MOVE THE SEAT', what: 'Moving the Guild Quarter from the old seat to a new one in the middle of the realm: the dearest work in the game, by your hand only.', forWhat: 'Every journey, courier, squad and raid measured from the new seat once it stands: about as far to every edge of the realm. Every room keeps its tier, everyone comes along, and the old Quarter stays the guild\'s as a chapter house.',
    how: 'At rank A: TREASURY, HOLDINGS, MOVE THE SEAT. A fifth is paid at once, and you can take it back until half a day into the work; the rest each month above the reserve (short, the work waits). About two seasons of the masons\' work; the vault comes last in a guarded convoy a hostile guild may try. Once only.', page: 'seat'}};
