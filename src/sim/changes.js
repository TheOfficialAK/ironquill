/* A changing world (iq-m5-019): places come and go, so the realm stays fresh.
   - Camps: a merchants' caravan (with a trading post) or a noble house's war camp, by a road for a few days.
   - Travelling fairs: a few days of stalls, players and a prize ring by a road.
   - Monster lairs: a new dungeon of one monster family, gone once cleared or after some days.
   - Newly found ruins: an old dungeon uncovered for a fortnight or so.
   - Now and then a new village is founded, and stays.
   - The trading post (Greywater, Highmoor, Saltmere and the caravans): other guilds' adventurers sell rare finds.
   - The Ashen Cult raids towns when its threat runs high; if the Company is there, it fights them off.
   All of it lives in g.realm.dyn and is seeded, like the rest of the sim. Dynamic sites and places are added to the
   shared SITES and PLACES lists (syncDyn); a site that goes stays listed as gone for a while, so any contract, notice
   or quest that names it still reads, and nothing ever picks it again (blocked() says it is gone). */
import { landRivals } from './landrivals.js';      // a guild of its own in each new land
import { asksDay } from './sightasks.js';
import { says, mid, earnName } from './squadnames.js';
import { nameNew } from './names.js';
import { unendingDay } from './unending.js';
import { armsDay } from './rivalarms.js';
import { workDone } from './workuse.js';      // what the guild's town works do in a raid (iq-m5-341)
import { injured } from './hall.js';
import { tourneyDay } from './tourney.js';      // the Guild Tourney once a season (iq-m5-344, 10A)
import { checkDeeds } from './deeds.js';
import { fixFame } from './fame.js';
import { annalsDay } from './annals.js';      // the Guild's Annals (iq-m5-266)
import { raidCheck, afterRaid, raidGuard } from './works.js';
import { militiaTurns, militiaLevel, PU_TUNE } from './puhooks.js';      // Greywater's militia (iq-m5-189)
import { arcDay } from './arcs.js';
import { endDay } from './endgame.js';
import { relicsDay } from './relics.js';
import { rng, hashSeed } from './rng.js';
import { mythicTop } from './realm.js';
import { mythicDay } from './mythic.js';
import { graidDay } from './guildraid.js';
import { adaptDay } from './adapt.js';
import { yearDay, fairK } from './year.js';
import { GONE, SITES, unheard, NODES, ROADS, GRADES, dayNo, DAY, HOUR, chart, gradeOfLevel, gainXp, xpNeed, TRANSIENT_FLOORS } from './realm.js';
import { rawLine as roadLine, lineAt } from './roadline.js';      // the roads' own lines (iq-m5-067): a new place stands off the road as drawn (rawLine, iq-m5-067b: as before the roads were taken out of the rivers at wet waypoints, so nothing placed moves)
import { PLACES, REGIONS, COAST, RIVERS, LAKES, placeById, regionsAt, HIDDEN_PLACES, larkspireReached, HOOKS, LAND_PLACES } from './world.js';
import { landOpen } from './newlands.js';
import { HOUSES } from './houses.js';
import { FAMILIES } from './monsters.js';
import { makeItem, sellPrice, canUse, score, slotFor } from './items.js';
import { cultThreat, shiftThreat, crusadeOn, CRUSADE, squadBlow, foesK } from './cult.js';
import { fixLife } from './life.js';
import { addRegard } from './places.js';
import { the, The } from './words.js';
import { spend } from './ledger.js';
import { reserve } from './steward.js';      // the Steward never buys below the reserve (iq-m5-067i: the post's buy did)
import { goods } from './pack.js';
import { friendsRaided } from './friends.js';
import { noteBeyond, snapParty, townWatch } from './beyond.js';      // a Cult raid on a town, to watch (iq-m5-067)
import { setOpener, qdClosed, qdSiteGone } from './questdungeons.js';

export const DYN_KINDS = {cell: 'Cult cell', hold: 'Herald\'s stronghold', rift: 'Hollow Rift', caravan: 'Caravan camp', war: 'War camp', fair: 'Travelling fair', lair: 'Monster lair', ruin: 'Newly found ruins', cave: 'Cave', crypt: 'Opened crypt', village: 'New village'};
/* the transient dungeons (iq-m5-054, the user's point 21: "more dungeons, some appearing once and gone once cleared"):
   lairs, newly found ruins, caves and opened crypts. Each appears once (by chance, or opened by something on the road:
   a rockfall opens a cave, a loose flag in a chapel a stair down to a crypt; or a rumour in town proves true), stays
   a while, and is gone for good once cleared, or when its time runs out. Spread over the whole map with the crowd
   budget in mind: seven at most in the realm, two in a region, each new one placed as far from the others as the roads
   allow. Their map art is drawn by view/realmart.js (den, dig, cave, crypt and barrow). */
export const TRANSIENT = {kinds: ['lair', 'ruin', 'cave', 'crypt'], cap: 7, perRegion: 2, big: {heartland: 3}, spots: 6, bare: 420, few: 2};      /* (SF5, iq-m5-353: the Heartland, the largest region, holds three; a new one drawn to the barest stretch, bare: map px reckoned near; few: a stretch with this many or more counts as filled, iq-m5-353 pace) */
export const regionCapOf = reg => (TRANSIENT.big || {})[reg] || TRANSIENT.perRegion;
/* how many lasting dungeons stand near a spot (the short-lived weighting, SF5): fewer is barer */
export const dungeonsNear = (x, y) => SITES.filter(s => !s.dyn && !s.gone && !s.late && Math.hypot(s.x - x, s.y - y) < TRANSIENT.bare).length;
export const NORTH_TR = {cap: 4};      /* (the north's short-lived dungeons live at once, M6.10b) */
export const isTransient = s => !!(s && TRANSIENT.kinds.includes(s.dyn));
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
export function fixDyn(g){
  const R = g.realm; if (!R) return null;
  const D = R.dyn || (R.dyn = {}), dflt = {v: 0, n: 0, places: [], sites: [], post: {win: -1, stock: {}}, raids: [], lastDay: -1, stewardDone: {}};
  for (const k in dflt) if (D[k] === undefined) D[k] = dflt[k];
  return D;
}

/* ------------------------------------------------------------------ keeping SITES and PLACES in step with the save */
/* a closed dungeon's name, kept after it leaves the lists (the newest 300), so what was found there still names it */
function keepGoneName(D, s){ if (!s.name) return; const N = D.goneNames || (D.goneNames = {}); N[s.id] = s.name; GONE.set(s.id, s.name);
  const k = Object.keys(N); if (k.length > 300) for (const id of k.slice(0, k.length - 300)){ delete N[id]; GONE.delete(id); } }
/* a dungeon or a village an older save found where the mere lies now stands on its shore instead (view/realmmap.js draws it there) */
const MERE = LAKES.find(l => l[4] === 'mere');
export function ashore(p){ if (!p || !(p.x > 0)) return p; const [X, Y, a, b] = MERE, e = Math.hypot((p.x - X)/a, (p.y - Y)/b), k = 1.22/Math.max(.05, e); if (e < 1.18){ p.x = Math.round(X + (p.x - X)*k); p.y = Math.round(Y + (p.y - Y)*k); } return p; }
export function syncDyn(g){ applySeat(g);      /* the hall on the roads where the guild's seat stands (sim/newseat.js) */
  for (let i = SITES.length - 1; i >= 0; i--) if (SITES[i].dyn) SITES.splice(i, 1);
  for (let i = PLACES.length - 1; i >= 0; i--) if (PLACES[i].dyn || PLACES[i].hid) PLACES.splice(i, 1);
  // a place kept back until it is reached (iq-m5-187: Larkspire, at the end of the Greenway): listed for a guild that has
  // reached it, and for no other, so nothing offers it, sends anyone there or names it before then
  if (larkspireReached(g)) for (const P of HIDDEN_PLACES) if (!P.north && !P.land && !PLACES.includes(P)) PLACES.push(P);
  const D = g && g.realm ? fixDyn(g) : null; if (!D) return;
  for (const p of [...D.sites, ...D.places]) ashore(p);
  for (const s of D.sites) SITES.push(s);
  GONE.clear(); for (const [id, nm] of Object.entries(D.goneNames || {})) GONE.set(id, nm);
  for (const p of D.places) PLACES.push(p);
  // the north's places (M6.7, iq-m5-352): from rank C, after every older place and the save's own, a moving town at its ground today
  if (g && g.realm) for (const P of northListed(g)) if (!PLACES.includes(P)) PLACES.push(P);
  // the new lands' places, once the guild's rank has opened their land (sim/newlands.js)
  if (g && g.realm) for (const P of LAND_PLACES) if (landOpen(g, P.land) && !PLACES.includes(P)) PLACES.push(P);
}

/* ------------------------------------------------------------------ where a new thing can go */
const coastX = y => { for (let i = 0; i + 1 < COAST.length; i++){ const [x1, y1] = COAST[i], [x2, y2] = COAST[i + 1]; if (y >= y1 && y <= y2) return x1 + (x2 - x1)*(y - y1)/((y2 - y1) || 1); } return COAST[COAST.length - 1][0]; };
export const regionAt = (x, y) => { let best = 'heartland', bd = Infinity; for (const [k, R] of regionsAt(x, y)){ const d = Math.hypot(x - R.at[0], y - R.at[1])/R.reach; if (d < bd){ bd = d; best = k; } } return best; };
const nearRiver = (x, y, m) => RIVERS.some(rv => rv.pts.some(([px, py]) => Math.hypot(px - x, py - y) < m));
/* a spot beside a road: [x, y, node] clear of the sea, the rivers, places and sites; off: how far from the road */
/* a road for a new thing's spot: the roads as they stood before Sallowmouth's road (iq-m5-069) are picked by the same
   draw as before, and the roads added since take only the top of the draw, so the realm's earlier picks stay where they
   were (a pick moves only when its draw falls in the last 1 in ROADS.length, where the last old road had it) */
export const PICK_ROADS = 57;      // the roads before iq-m5-069
export function pickRoad(r){ const u = r(), N = ROADS.length, n0 = Math.min(PICK_ROADS, N); if (N <= n0 || u < n0/N) return ROADS[Math.min(n0 - 1, Math.floor(u*n0))]; return ROADS[n0 + Math.min(N - n0 - 1, Math.floor((u - n0/N)*N))]; }
/* near one of the later villages (sim/world.js late): a spot found there is dropped after its draw, never drawn again, so
   the draws that follow stay as they were */
const nearLate = ([x, y]) => PLACES.some(p => p.late && Math.hypot(NODES[p.node][0] - x, NODES[p.node][1] - y) < 90);
export function spotByRoad(r, off, g){
  for (let k = 0; k < 60; k++){
    const road = pickRoad(r), i = r.int(0, road.length - 2), a = NODES[road[i]], b = NODES[road[i + 1]], t = .25 + r()*.5;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 120) continue;
    const [px, py, tx, ty] = lineAt(roadLine(road[i], road[i + 1]), t), tl = Math.hypot(tx, ty) || 1, dx = tx/tl*L, dy = ty/tl*L;
    const side = r() < .5 ? -1 : 1, o = off[0] + r()*(off[1] - off[0]), x = Math.round(px - dy/L*o*side), y = Math.round(py + dx/L*o*side);
    if (x < 60 || y < 60 || y > 3340 || x > coastX(y) - 50) continue;
    if (nearRiver(x, y, 24) || LAKES.some(([lx, ly, rx, ry]) => Math.hypot((x - lx)/(rx + 30), (y - ly)/(ry + 30)) < 1.2)) continue;
    if (PLACES.some(p => !p.late && Math.hypot(...(p.x != null ? [p.x, p.y] : NODES[p.node]).map((v, j) => v - [x, y][j])) < (p.dyn ? 90 : 170))) continue;
    if (SITES.some(s => !s.gone && !unheard(g, s) && Math.hypot(s.x - x, s.y - y) < 60)) continue;
    return [x, y, t < .5 ? road[i] : road[i + 1]];
  }
  return null;
}

/* ------------------------------------------------------------------ names */
const SUR = ['Hollis', 'Merrow', 'Pell', 'Vantry', 'Gilden', 'Ostrander', 'Callow', 'Brisk', 'Tanager', 'Fairweather', 'Rook', 'Ambler', 'Quarles', 'Dacre'];
const FAIR = ['Fair', 'Travelling Fair', 'Wonder Fair', 'Mummers\' Fair', 'Lantern Fair'];
const LAIR = {
  undead: ['The Bone Pit', 'The Weeping Barrow', 'The Gravewell', 'The Hollow Hill', 'The Shroud Cave', 'The Ossuary Den'],
  cultist: ['The Ember Conclave', 'The Ash Altar', 'The Smoking Hollow', 'The Cinder Chapel', 'The Red Cellar', 'The Burnt Mill'],
  beast: ['The Gnawing Den', 'The Rat King\'s Warren', 'The Spider Dell', 'The Hound Cave', 'The Wyrm Hollow', 'The Black Burrow']
};
const CAVE = ['The {a} Cave', 'The {a} Hollow', 'The {a} Grotto', 'The {a} Caverns', 'The {a} Sink', 'The {a} Swallow-hole'], CAVE_A = ['Dripping', 'Black', 'Howling', 'Bone', 'Weeping', 'Crooked', 'Echoing', 'Bat', 'Glimmer', 'Deep', 'Mossy', 'Cold'];
const CRYPT = ['The Sealed Crypt of {o}', 'The Broken Seal of {o}', 'The Lost Tomb of {o}', 'The Bone Vault of {o}', 'The Barrow of {o}', 'The Undercroft of {o}'];
const OLD = ['Carrow', 'Ylmere', 'Thessaly Down', 'Old Varn', 'Esk', 'Morwen', 'Halloran', 'Sedge', 'Caer Lunn', 'Aldmoor', 'Wendle', 'Brannoch'];
const RUIN = ['The Ruins of {o}', 'The Sunken Halls of {o}', 'The Fallen Keep of {o}', 'The Lost Abbey of {o}', 'The Buried Town of {o}'];
const VPRE = ['Ash', 'Bram', 'Brook', 'Cold', 'Elm', 'Fox', 'Hart', 'Kings', 'Lark', 'Oak', 'Red', 'Stone', 'Thorn', 'Wick', 'Wold', 'Ferny', 'Holly', 'Bright'];
const VSUF = ['ford', 'ley', 'stead', 'hollow', 'wick', 'by', 'ton', 'mere', 'cross', 'well', 'field', 'combe'];
const used = name => PLACES.some(p => p.name === name) || SITES.some(s => s.name === name);
const fresh = (r, make) => { for (let k = 0; k < 30; k++){ const n = make(); if (!used(n)) return n; } return make() + ' ' + r.int(2, 9); };

/* ------------------------------------------------------------------ the day */
const TERRAIN = {farm: ['farm', 'wood', 'hills'], marsh: ['marsh'], ash: ['ash'], peaks: ['peaks', 'hills']};
const guildGrade = g => { const lv = Math.max(1, ...Object.values(g.heroes || {}).map(h => h.lv || 1)); return gradeOfLevel(lv); };
export const busySite = (g, id) => { const R = g.realm, T = R.trip;
  if (T && (T.site === id || T.place === id)) return true; if (R.next === id) return true;
  if (((g.squads && g.squads.list) || []).some(q => q.trip && q.trip.site === id)) return true;
  if ((R.rivals ? R.rivals.list : []).some(q => rivalBound(q, id, g.clock || 0))) return true;
  return false; };
/* someone bound for a site or inside it (the Company merely camped where a cleared one stood does not keep it) */
const busyInside = (g, id) => { const R = g.realm, T = R.trip;
  if (T && (T.site === id || T.place === id) && !(T.phase === 'home' && T.place === id)) return true;
  if (((g.squads && g.squads.list) || []).some(q => q.trip && q.trip.site === id)) return true;
  if ((R.rivals ? R.rivals.list : []).some(q => rivalBound(q, id, g.clock || 0))) return true;
  return false; };
const busyPlace = (g, id) => { const R = g.realm, T = R.trip; return !!((T && (T.place === id || T.to === id || T.dest === id)) || R.next === id); };

import { beastsDay } from './beasts.js';
import { ashfallDay } from './ashfall.js';      /* the Ashfall War (AW5) */
import { togetherDay, cultForced, cultHeld } from './together.js';
import { squadHold, companyHold, nightFight, townNight, armed, militiaBand } from './callsquads.js';      // a squad sent to hold the town for an ally (the owner, 16 Dec)
import { warnDay, squadHolds } from './cultwarn.js';      // a Cult raid on a town warned a day ahead (iq-m5-327)      // guilds together (iq-m5-291, M6.3)
import { ashDay, ashDue } from './ashcult.js';      // the Cult's web: its Heralds, cells and schemes (iq-m5-346)
import { roomDay } from './waitroom.js';
import { riftsDay } from './rifts.js';      // Hollow Rifts (M6.5)
import { rivalDeed, rivalSays, touchRival, rivalBound } from './rivals.js';
import { topGradeOf } from './ladder.js';
import { rankIndex as rankIx } from './ranks.js';
import { fellowsDay } from './fellows.js';
import { northListed, northDay, northOpen } from './northways.js';
import { applySeat, moveDay } from './newseat.js';      // Moving the Seat (29 Nov design)
import { northTransientDay } from './northtransient.js';      // the north's short-lived dungeons (M6.10b)      // the north (M6.7, iq-m5-352)
const RIFT_API = {SITES: null, GRADES: null, gradeOfLevel: null, openSite: (g, k, o) => openSite(g, k, o), busy: null, rivals: null, rivalDeed: null, G: null, roman: n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || String(n), regionName: s => (REGIONS[s.region] || {}).name || 'the realm', topGrade: null};
const ashApi = g => ({openSite: (g2, k, o) => openSite(g2, k, o), busy: id => busySite(g, id), rivals: () => (g.realm.rivals && g.realm.rivals.list) || [], touchRival});
/* the Company back out after days inside: what the Cult had set for those days has happened (sim/trip.js tripBack) */
export const cultDue = g => ashDue(g, ashApi(g));
export function worldDay(g){
  if (!g || !g.realm) return; const D = fixDyn(g), R = g.realm, day = dayNo(g); if (D.lastDay === day) return; D.lastDay = day;
  syncDyn(g); northDay(g); landRivals(g); nameNew(g);
  moveDay(g);      // Moving the Seat: the month's pay, the masons' day, the rooms raised (sim/newseat.js)
  armsDay(g);      // the six great guilds' own arms in their vaults (iq-m5-353, the Armoury Plan's G13)
  arcDay(g);      // story arcs: new ones, ranks, allies, waiting (sim/arcs.js)
  endDay(g);      // the end game's marks (sim/endgame.js)
  unendingDay(g);      // the Unending opens the day after the last mark, the Foot laid out (sim/unending.js, R10)
  checkDeeds(g); fixFame(g); annalsDay(g);      // the Annals, a page a month (sim/annals.js, iq-m5-266); the Book of Deeds read once a day, the Hall of Fame kept (sim/deeds.js, sim/fame.js, iq-m5-191)
  relicsDay(g);      // relics that rivals and the Cult lose go back out into the world (sim/relics.js, round 6)
  beastsDay(g); ashfallDay(g);      // the great beasts; the Ashfall War's host gathering (sim/ashfall.js): roaming, rivals' hunts, the next one (sim/beasts.js, iq-m5-277)
  RIFT_API.SITES = SITES; RIFT_API.GRADES = GRADES; RIFT_API.gradeOfLevel = gradeOfLevel; RIFT_API.busy = id => busySite(g, id); RIFT_API.rivals = () => (R.rivals && R.rivals.list) || []; RIFT_API.rivalDeed = (q, text) => rivalDeed(g, q, text, false); RIFT_API.rivalSays = (q, k, v, r2) => rivalSays(g, q, k, v, r2); RIFT_API.topGrade = g2 => Math.max(topGradeOf(g2.realm.rank || 'F', GRADES, rankIx), mythicTop(g2));
  asksDay(g);      // somebody near by asks for the guild at a sight (sim/sightasks.js)
  mythicDay(g); graidDay(g); adaptDay(g); yearDay(g);      // (and the turning year's seasons told, sim/year.js, M6.4)      // the mythic grades opening; a guild raid set and never reached (M6.5)
  riftsDay(g, RIFT_API);      // Hollow Rifts: one torn open, others closed by rival guilds (sim/rifts.js, M6.5): its own stream
  fellowsDay(g);      // jokes pass between those who are together (sim/fellows.js)
  togetherDay(g); roomDay(g); tourneyDay(g);      /* (the Guild Tourney's heralds and the ride to Highmoor, iq-m5-344) */      // pacts and their calls, allies' joint runs posted (sim/together.js, sim/waitroom.js, iq-m5-291)
  ashDay(g, ashApi(g));      // the Cult's web (sim/ashcult.js, iq-m5-346): its own stream, before what has run its course goes, so a caravan it watches is still there
  const r = rng(hashSeed('worldday2', R.seed, day)); let changed = false;
  // what has run its course goes (never while someone is on the way there or inside)
  for (const s of D.sites){ if (s.gone){ continue; } const st = R.sites[s.id];
    const done = (isTransient(s) || s.dyn === 'rift') && (s.quest ? qdClosed(g, s.id) : st && st.clears > 0), late = day >= s.until && (!s.quest || qdClosed(g, s.id) || day >= s.until + 2);      // a quest's own dungeon goes once its quest is done (sim/questdungeons.js)
    if ((done || late) && !(done ? busyInside(g, s.id) : busySite(g, s.id))){ s.gone = day; changed = true; if (s.quest) qdSiteGone(g, s.id);      /* (its quest lapses with it, the same moment) */
           /* (cleared: gone even with the Company camped where it stood, iq-m5-324b; a Rift still showed "Cleared 1 time" on the map while it rested there) */
      feed(g, s.dyn === 'rift' ? (done ? `${s.name} has closed behind the guild; where it stood is only grass and a faint smell of storms.` : `${s.name} has closed on its own, and whatever was inside went with it.`) : done ? `${s.name} lies empty now: the guild cleared it out, and it is gone from the map.` : s.dyn === 'lair' ? `The ${FAMILIES[s.family].plural} of ${s.name} have moved on; the lair is empty.` : s.dyn === 'cave' ? `${s.name} has fallen in; the way down is gone.` : s.dyn === 'crypt' ? `Other hands have emptied ${s.name}, and the local folk have sealed it again.` : `${s.name} is picked clean; the diggers move on.`); } }
  for (const p of D.places.slice()){ if (p.until == null || day < p.until || busyPlace(g, p.id)) continue;
    D.places.splice(D.places.indexOf(p), 1); keepGoneName(D, p); { const i = PLACES.indexOf(p); if (i >= 0) PLACES.splice(i, 1); } /* gone from the live list at once, so nobody sets out for it (the policing engine's long run, iq-m5-041) */ changed = true; feed(g, p.dyn === 'fair' ? `${p.name} packs up its tents and moves on.` : p.dyn === 'war' ? `${p.name} breaks camp and marches.` : `${p.name} rolls on down the road.`); }
  // gone sites leave the lists after three weeks, once nothing names them
  const named = id => busySite(g, id) || ((g.town || {}).urgent || {}).site === id || Object.values((g.houses || {}).patron || {}).some(q => q && q.site === id)
    || ((g.life || {}).quests || []).some(q => q.state === 'open' && q.steps.some(s => s.site === id));
  for (const s of D.sites.slice()) if (s.gone && day - s.gone > 21 && !named(s.id)){ D.sites.splice(D.sites.indexOf(s), 1); delete R.sites[s.id]; keepGoneName(D, s); changed = true; }
  // new things
  const live = k => D.places.filter(p => p.dyn === k).length + D.sites.filter(s => s.dyn === k && !s.gone).length;
  const gg = guildGrade(g), id = k => `dyn${(R.seed >>> 0).toString(36)}_${k}${++D.n}`;
  const site = (kind, chance, max) => { if (r() >= chance || live(kind) >= max) return; if (openSite(g, kind, {r})) changed = true; };
  site('lair', .2, 3); site('ruin', .1, 2); site('cave', .08, 2); site('crypt', .06, 2);
  if (northTransientDay(g, day, northOpen(g), {openSite})) changed = true;      // the north's own short-lived dungeons (M6.10b), on a stream of their own
  const place = (kind, chance, max, days, make) => {
    if (r() >= chance || live(kind) >= max) return; const at = spotByRoad(r, kind === 'village' ? [40, 70] : [16, 26], g); if (!at || nearLate(at)) return;
    const [x, y, node] = at, reg = regionAt(x, y), p = Object.assign({id: id(kind), region: reg, node, x, y, size: 1, dyn: kind, from: day, until: days ? day + r.int(days[0], days[1]) : null}, make(r, reg));
    D.places.push(p); PLACES.push(p); changed = true; feed(g, p.news, {good: true}); delete p.news; };
  place('caravan', .25, 2, [3, 6], r => { const n = fresh(r, () => `The ${r.pick(SUR)} caravan`); return {name: n, kind: 'camp', pop: r.int(14, 20), districts: ['camp'], services: ['tradepost', 'market', 'stables', 'board'],
    blurb: 'Wagons in a ring by the road: merchants from the far towns, their guards and their goods.', news: `${n} has made camp by the road, with rare goods from far away.`}; });
  place('war', .12, 1, [3, 5], (r, reg) => { const k = r.pick(Object.keys(HOUSES)), n = `${HOUSES[k].name}'s war camp`; return {name: used(n) ? n + ' ' + r.int(2, 5) : n, kind: 'camp', house: k, pop: r.int(18, 26), districts: ['camp'], services: ['barracks', 'smithy', 'temple', 'board'],
    blurb: `Tents in rows under ${HOUSES[k].name}'s colours; the house is mustering against the dark.`, news: `${HOUSES[k].name} musters a war camp by the road in ${REGIONS[reg].name}.`}; });
  place('fair', .12*fairK(g), 1, [3, 5], r => { const n = fresh(r, () => `${r.pick(SUR)}'s ${r.pick(FAIR)}`); return {name: n, kind: 'fair', pop: r.int(28, 36), districts: ['fairground'], services: ['market', 'stage', 'arena', 'tavern', 'board'],
    blurb: 'Striped tents, a prize ring, players and pedlars: here for a few days, then gone.', news: `${n} has pitched its tents by the road.`}; });
  if (D.places.filter(p => p.dyn === 'village' && !p.guild).length < 8) place('village', .02, 99, null, (r, reg) => { const n = fresh(r, () => r.pick(VPRE) + r.pick(VSUF)); return {name: n, kind: 'village', pop: r.int(14, 22), districts: ['green'],
    services: r() < .5 ? ['inn', 'shrine', 'board'] : ['inn', 'smithy', 'shrine'], blurb: 'A new village: settlers, fresh thatch and a well still being dug.', news: `Settlers have founded a new village, ${n}, in ${REGIONS[reg].name}.`}; });
  cultRaids(g, D, r, day);
  if (changed) D.v++;
}

/* ------------------------------------------------------------------ a transient dungeon appears
   kind: lair | ruin | cave | crypt; o: {r (a seeded stream), near ([x, y]: opened by something there), cause (the line
   that tells why), family, look (a crypt's art: crypt or barrow)}. Returns the site, or null when the realm already has
   its fill (the crowd budget) or no road had room */
const TR_DAYS = {lair: [6, 10], ruin: [14, 20], cave: [8, 14], crypt: [8, 14]};
const TR_NAME = {lair: (r, s) => r.pick(LAIR[s.family]), ruin: r => r.pick(RUIN).replace('{o}', r.pick(OLD)), cave: r => r.pick(CAVE).replace('{a}', r.pick(CAVE_A)), crypt: r => r.pick(CRYPT).replace('{o}', r.pick(OLD))};
const TR_BLURB = {lair: s => `A nest of ${FAMILIES[s.family].plural} that came up out of the ground; it will not stay long.`, ruin: () => 'Uncovered by a landslip and a shepherd\'s dog; the diggers will strip it soon.',
  cave: s => `A cave mouth where none was; ${FAMILIES[s.family].plural} have found it first. Once it is cleared, or its roof comes down, it is gone.`, crypt: s => `A crypt long sealed and forgotten, open again; ${FAMILIES[s.family].plural} stir inside. Cleared, it is sealed for good.`};
const TR_RUMOUR = {lair: 'a new monster lair', ruin: 'newly found ruins', cave: 'a cave that was not there before', crypt: 'an old crypt broken open'};
export function openSite(g, kind, o){
  const D = fixDyn(g), R = g.realm, day = dayNo(g), r = o.r, live = D.sites.filter(s => isTransient(s) && !s.gone && !s.north === !o.north);      /* (the north's own count apart, M6.10b: sim/northtransient.js) */
  if (live.length >= (o.north ? NORTH_TR.cap : TRANSIENT.cap) && !o.quest && !o.rift && !o.cult) return null;      /* (the Cult's cells and strongholds are their own, sim/ashcult.js) */      // (a Hollow Rift is not counted among them, sim/rifts.js)      // (a quest's own dungeon has its own cap, sim/questdungeons.js QD_TUNE.cap)
  // spread: a few spots by the roads (near what opened it, when something did), the one furthest from the others; never a
  // third in one region
  const cands = o.at ? [o.at] : []; if (!o.at) for (let k = 0; k < (o.near ? 4 : TRANSIENT.spots); k++){ const at = o.near ? spotNear(r, o.near, [30, 46], g) : spotByRoad(r, [30, 46], g); if (at && !nearLate(at)) cands.push(at); }
  const room = o.quest || o.rift || o.cult || o.north ? cands : cands.filter(([x, y]) => { const rg = regionAt(x, y); return live.filter(s => s.region === rg).length < regionCapOf(rg); });
  if (!room.length) return null;
  const far = ([x, y]) => Math.min(9999, ...live.map(s => Math.hypot(s.x - x, s.y - y))), bare = o.near || o.quest || o.rift || o.cult || o.north ? () => 0 : ([x, y]) => Math.min(dungeonsNear(x, y), TRANSIENT.few);      /* drawn to the barest stretch first, then the furthest from the others (SF5) */
  const [x, y, node] = room.sort((a, b) => bare(a) - bare(b) || far(b) - far(a))[0], reg = regionAt(x, y), [lo, hi] = REGIONS[reg].grades, gg = guildGrade(g), grade = o.grade || Math.max(lo, Math.min(hi, gg + r.int(-1, 1))), lv = GRADES[grade].lv;      // (a quest's own: at the Company's level band)
  const fam = o.family || (kind === 'crypt' ? r.weighted([['undead', 4], ['cultist', 1]]) : kind === 'cave' ? r.weighted([['beast', 4], ['undead', 1]]) : r.pick(['undead', 'cultist', 'beast']));
  const s = {id: o.id && !SITES.some(q => q.id === o.id) ? o.id : `dyn${(R.seed >>> 0).toString(36)}_${kind}${++D.n}`, name: '', grade, level: r.int(lv[0], lv[1] - 1), node, terrain: r.pick(TERRAIN[REGIONS[reg].ground] || ['farm']), blurb: '', x, y, floors: o.quest ? GRADES[grade].floors : TRANSIENT_FLOORS(grade), dyn: kind, from: day,
    until: o.until != null ? o.until : day + r.int(TR_DAYS[kind][0], TR_DAYS[kind][1]), region: reg, family: kind === 'ruin' ? undefined : fam};
  if (o.cult){ s.name = o.name; s.blurb = o.blurb; s.family = 'cultist'; if (o.floors) s.floors = o.floors; D.sites.push(s); SITES.push(s); D.v++; chart(g); return s; }      // a cell or a Herald's stronghold (sim/ashcult.js): its name, news and lines its own
  if (o.rift){ s.floors = GRADES[grade].floors; s.rift = {mods: [], hard: false}; D.sites.push(s); SITES.push(s); D.v++; chart(g); R.sites[s.id] = Object.assign(R.sites[s.id] || {clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0}, {state: 'charted'}); return s; }      // a Hollow Rift (sim/rifts.js): on the map at once, its name, conditions and news its own
  if (o.quest) s.quest = true;
  if (o.north){ s.north = true; s.terrain = o.terrain || s.terrain; }
  if (o.deep){ s.deep = true; s.family = o.family; s.floors = GRADES[grade].floors + 1; s.look = 'crypt'; }      // an under-vault (iq-m5-077): one floor deeper than its grade's, its master mythic
  if (kind === 'crypt') s.look = o.look || (r() < .4 ? 'barrow' : 'crypt');
  if (kind === 'ruin') delete s.family;
  s.name = fresh(r, () => o.deep ? r.pick(DEEP_NAME) : o.name ? o.name(r, s) : TR_NAME[kind](r, s)); s.blurb = o.deep ? 'A sealed vault far under the realm, opened when a great master fell: deeper than any dungeon, and what keeps it is a thing of legend. It will not stay open long.' : TR_BLURB[kind](s); if (o.cause) s.why = o.cause;
  if (o.blurb) s.blurb = o.blurb(s);
  D.sites.push(s); SITES.push(s); D.v++;
  chart(g); const st = R.sites[s.id];
  if (o.quest){ R.sites[s.id] = Object.assign(st || {clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0}, {state: 'charted'}); return s; }      // the quest leads there: on the map at once, told by the quest
  feed(g, st && st.state === 'charted' ? `${o.cause ? o.cause + ' ' : ''}New on the map: ${s.name} (${DYN_KINDS[kind].toLowerCase()}, grade ${grade}). ${s.blurb}` : `${o.cause ? o.cause + ' ' : ''}Rumours of ${TR_RUMOUR[kind]} in ${REGIONS[reg].name}.`, {good: true});
  return s;
}
/* a spot by a road near a point (what opened a site is there), else anywhere */
function spotNear(r, near, off, g){ const segs = [];
  for (const road of ROADS) for (let i = 0; i + 1 < road.length; i++){ const a = NODES[road[i]], b = NODES[road[i + 1]]; if (!a || !b) continue; if (Math.hypot((a[0] + b[0])/2 - near[0], (a[1] + b[1])/2 - near[1]) < 420) segs.push([road, i]); }
  if (!segs.length) return spotByRoad(r, off, g);
  for (let k = 0; k < 30; k++){ const [road, i] = r.pick(segs), a = NODES[road[i]], b = NODES[road[i + 1]], t = .25 + r()*.5, L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 120) continue;
    const [px, py, tx, ty] = lineAt(roadLine(road[i], road[i + 1]), t), tl = Math.hypot(tx, ty) || 1, dx = tx/tl*L, dy = ty/tl*L;
    const side = r() < .5 ? -1 : 1, o2 = off[0] + r()*(off[1] - off[0]), x = Math.round(px - dy/L*o2*side), y = Math.round(py + dx/L*o2*side);
    if (x < 60 || y < 60 || y > 3340 || x > coastX(y) - 50) continue;
    if (nearRiver(x, y, 24) || LAKES.some(([lx, ly, rx, ry]) => Math.hypot((x - lx)/(rx + 30), (y - ly)/(ry + 30)) < 1.2)) continue;
    if (PLACES.some(p => !p.late && Math.hypot(...(p.x != null ? [p.x, p.y] : NODES[p.node]).map((v, j) => v - [x, y][j])) < (p.dyn ? 90 : 170))) continue;
    if (SITES.some(s => !s.gone && !unheard(g, s) && Math.hypot(s.x - x, s.y - y) < 60)) continue;
    return [x, y, t < .5 ? road[i] : road[i + 1]]; }
  return spotByRoad(r, off, g); }
/* an under-vault (iq-m5-077, the unlock ladder): when a Grade VII or VIII master falls, the ground sometimes gives up a way
   into a sealed vault somewhere near (sim/ladder.js LAD.deep); a short-lived dungeon one floor deeper than its grade's,
   its master mythic (sim/monsters.js), gone once cleared. Its own stream, seeded by the contract */
const DEEP_NAME = ['The Sealed Under-vault', 'The Vault Beneath the Hills', 'The Deep Reliquary', 'The Undercroft of Kings', 'The Sunken Treasury', 'The Hollow Below'];
export function openDeep(g, site, seed, p){
  if (!site || site.dyn || (site.grade || 0) < 7 || !g.realm) return null; const r = rng(hashSeed('deepvault', seed >>> 0, site.id));
  const deepGrade = Math.min(10, Math.max(site.grade, (site.grade >= 8 && mythicTop(g) >= 9) ? site.grade + 1 : site.grade));      // (an under-vault below a Grade VIII master reaches the mythic grades once they open, M6.5)
  if (r() >= p || fixDyn(g).sites.some(s => s.deep && !s.gone)) return null;
  return openSite(g, 'crypt', {r, near: [site.x, site.y], grade: deepGrade, deep: true, family: r.pick(['demon', 'undead', 'construct']), look: 'crypt', cause: `Where ${site.name}'s master fell, the floor cracked open on a stair that goes further down than any map shows. Its way leads out under the realm.`}); }
/* something on the road or in town opens a transient dungeon (sim/events.js): by the event, a chance, and the kind */
export const OPENS = {rockfall: {p: .3, kind: 'cave', why: 'The rockfall on the road has torn open a cave mouth.'}, chapel: {p: .3, ok: true, kind: 'crypt', look: 'crypt', why: 'Under the loose flag in the roofless chapel a stair goes down into the dark.'},
  battlefield: {p: .2, kind: 'crypt', look: 'barrow', why: 'Past the old battlefield the Company found a war-barrow, its stones pulled apart.'}, hanged: {p: .2, ok: true, kind: 'crypt', look: 'barrow', why: 'The shade at the gallows crossroads pointed the way to a barrow that should not be open.'},
  wolves: {p: .15, bad: true, kind: 'cave', family: 'beast', why: 'The wolves came from a cave in the hills that nobody knew.'}, rumour: {p: .1, kind: null, why: 'A rumour proves true.'}};
setOpener(openSite);      // the quest dungeons open their own short-lived sites through this (sim/questdungeons.js)
export function openBy(g, evId, luck, near, r){ const O = OPENS[evId]; if (!O || (O.ok && luck <= 0) || (O.bad && luck >= 0) || r() >= O.p) return null;
  return openSite(g, O.kind || r.pick(['cave', 'crypt']), {r, near, cause: O.why, look: O.look, family: O.family}); }

/* ------------------------------------------------------------------ the Ashen Cult raids a town */
function cultRaids(g, D, r, day){
  // a raid an ally's scouts foretold (iq-m5-291, 14A: a town held together): it falls tonight on the town they named, on
  // a stream of its own, so the realm's other dice are as they were
  const FC = cultForced(g, day); if (FC) return heldTogether(g, D, FC, day);
  // decided the day before on a stream of its own and warned of (sim/cultwarn.js, iq-m5-327: fires seen in the hills); the
  // crusade's wardens make it rarer (sim/cult.js)
  const due = warnDay(g, day); if (!due) return;
  const T = g.realm.trip, here = T && T.phase === 'home' ? T.place : null;
  const P = placeById(due.place); if (!P) return;
  // the Treasury's works (sim/works.js): a place being rebuilt is never raided again until it is done. A gatehouse or a
  // watchtower the guild built, and Greywater's drilled militia, no longer turn raids away by chance: they fight it (below)
  if (raidCheck(g, P.id, day)) return;
  const L = fixLife(g), rec = L.places[P.id] || (L.places[P.id] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}), H = Math.floor((g.clock || 0)/HOUR);
  rec.raided = H + 24;
  // a squad that rode out to hold it (sim/cultwarn.js): held, or beaten and the raid goes on
  const SH = here === P.id ? null : squadHolds(g, due);      /* fought for real (sim/cultwarn.js, iq-m5-411) */
  if (SH) noteBeyond(g, {kind: 'cultraid', seed: SH.o.seed, o: SH.o, time: SH.time, party: snapParty(g, SH.names), lv: SH.o.level, grade: SH.o.grade, won: SH.held, night: true, land: {region: P.region}, where: P.name, sub: SH.o.sub, line: SH.held ? `${SH.q.name} drove the Cult out of ${P.name}.` : `${SH.q.name} could not hold ${P.name} against the Cult.`, squad: SH.q.id, own: SH.own ? 1 : undefined});      /* (a squad the player sent, SEND HELP: watched by default, 412) */
  if (SH && SH.held){ addRegard(rec, 6); squadBlow(g, -5, foesK(SH.o), `${SH.q.name} held ${P.name} against the Cult`);      /* (a tenth of the Company's holding it, by the size of the raid, under the squads' daily cap: 412) */ D.raids.push({day, place: P.id, held: true, squad: SH.q.name});
    feed(g, `The Ashen Cult fell on ${P.name} in the night, and ${mid(says(SH.q.name, 'was'))} waiting for it: the cultists were driven off.`, {good: true}); earnName(g, SH.q.id, 'town', P.name);
    if (D.raids.length > 20) D.raids.splice(0, D.raids.length - 20); return; }
  if (SH) feed(g, `${SH.q.name} could not hold ${P.name} against the Cult.`, {bad: true});
  // the Company there fights the night for real, by its own gear, skills and levels, the watch of a tower the guild built
  // beside it (iq-m5-411: no dice, no free win); beaten, the raid goes on as if nobody held it
  const boost = raidGuard(g, P.id), wl = 6 + 6*(P.size || 1), watch = here === P.id && boost > 0, party = here === P.id ? (T.party || []).filter(n => g.heroes[n] && !injured(g, g.heroes[n])) : [];
  const CF = party.length ? nightFight(g, P, day, party, null, 'The Company', hashSeed('cultnight', P.id, day, g.realm.seed >>> 0), watch ? armed(townWatch(P.size, wl + boost), `watch:${P.id}`) : null) : null;
  if (CF){ noteBeyond(g, {kind: 'cultraid', seed: CF.o.seed, o: CF.o, time: CF.R.time, party: snapParty(g, party), lv: CF.o.level, grade: CF.o.grade, won: CF.held, night: true, land: {region: P.region}, where: P.name, sub: CF.o.sub, line: CF.held ? `The Company drove the Cult out of ${P.name}.` : `The Company could not hold ${P.name} against the Cult.`});
    if (!CF.held) feed(g, `The Ashen Cult fell on ${P.name} in the night. The Company fought for it${watch ? ', with the watch from the tower the guild built,' : ''} and could not hold it.`, {bad: true}); }
  // nobody of the guild there (or the squad beaten): the tower's or gate's watch and Greywater's militia fight the night
  // for real, by their own arms (iq-m5-411: no turning away by chance)
  const TN = here !== P.id && !(SH && SH.held) ? townNight(g, P, day, boost > 0 ? townWatch(P.size, wl + boost) : [], militiaTurns(g, P.id) ? militiaBand(militiaLevel(g), PU_TUNE.militia.band) : []) : null;
  if (TN){ noteBeyond(g, {kind: 'cultraid', seed: TN.o.seed, o: TN.o, time: TN.time, party: TN.o.party.map(h => ({name: h.name, cls: h.cls, lv: h.lv})), lv: TN.o.level, grade: TN.o.grade, won: TN.held, night: true, land: {region: P.region}, where: P.name, sub: TN.o.sub, line: TN.held ? `${TN.who} drove the Cult away from ${P.name}.` : `${TN.who} could not hold ${P.name} against the Cult.`});
    if (TN.held){ addRegard(rec, 4); D.raids.push({day, place: P.id, held: true, by: TN.watch ? 'watch' : 'militia'});
      feed(g, TN.militia && !TN.watch ? `The Ashen Cult came for ${P.name} in the night; the militia the guild drilled rang the watch bell, levelled its pikes on the green and fought them off. The stalls stand.` : `The Ashen Cult came for ${P.name} in the night and met the watch the guild paid for on the walls${TN.militia ? ', the militia beside it' : ''}: they fought the cultists off.`, {good: true});
      if (D.raids.length > 20) D.raids.splice(0, D.raids.length - 20); return; }
    feed(g, `${TN.who} fought the Ashen Cult at ${P.name} and could not hold it.`, {bad: true}); }
  if (CF && CF.held){
    g.realm.renown = (g.realm.renown || 0) + 20 + 10*P.size; addRegard(rec, 12); shiftThreat(g, -5, `the Company drove the Cult out of ${P.name}`);
    D.raids.push({day, place: P.id, held: true});
    const hurt = party.filter(n => (g.heroes[n].injuredUntil || 0) > (g.clock || 0));
    feed(g, `The Ashen Cult fell on ${P.name} in the night, and the Company was there${watch ? ', with the watch from the tower the guild built beside it' : ''}: the cultists were driven off${hurt.length ? `, ${hurt.join(' and ')} hurt in the fighting` : ''}. ${P.name} will not forget it.`, {good: true});
  } else {
    rec.price = Math.min(1.25, rec.price + .06); rec.regard = Math.max(-50, rec.regard - (rec.visits ? 3 : 0));
    D.raids.push({day, place: P.id, held: false}); afterRaid(g, P.id);
    if (!CF && !SH && !TN){ noteBeyond(g, {kind: 'cultraid', seed: hashSeed('cultraid', P.id, day), party: townWatch(P.size, wl), lv: wl, grade: Math.max(1, Math.min(8, gradeOfLevel(wl))), won: false, night: true, land: {region: P.region}, where: P.name, sub: `The watch of ${P.name}`, line: `The Ashen Cult raided ${P.name}.`}); }      // it stays scorched until rebuilt (W2)
    feed(g, workDone(g, P.id, 'gatehouse') ? `The Ashen Cult raided ${P.name}, but the gate the guild built was shut and held: only the houses outside the walls burned, and the town will be rebuilt in half the time.` : `The Ashen Cult raided ${P.name}: stalls and roofs burned and the granary looted. Prices there are up, and the town will be weeks rebuilding unless someone pays to hurry it.`);
    friendsRaided(g, P.id, t => feed(g, t));      // the heroes' friends there are hurt, and they hear of it (sim/friends.js, iq-m5-047)
  }
  if (D.raids.length > 20) D.raids.splice(0, D.raids.length - 20);
}
/* the town held together (iq-m5-291): the Company there with the ally's party beside it, or the ally alone */
function heldTogether(g, D, FC, day){
  const P = FC.P, r = rng(hashSeed('cultheld', P.id, day, g.realm.seed)), T = g.realm.trip, here = !!(T && T.phase === 'home' && T.place === P.id);
  if (FC.C.squad != null && !here){ const S = squadHold(g, FC, day);      /* a squad of the guild sent to hold it beside the ally (sim/callsquads.js): the night fought by its own heroes */
    if (S){ const L = fixLife(g), rec = L.places[P.id] || (L.places[P.id] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}); rec.raided = Math.floor((g.clock || 0)/HOUR) + 24; D.raids.push({day, place: P.id, held: S.held, with: S.q.name, squad: S.name});
      if (S.held) addRegard(rec, 10); else { rec.price = Math.min(1.25, rec.price + .06); afterRaid(g, P.id); friendsRaided(g, P.id, t => feed(g, t)); }
      if (D.raids.length > 20) D.raids.splice(0, D.raids.length - 20); return; } }
  if (here){ const H = companyHold(g, FC, day);      /* the Company there fights the night for real, by its own gear, skills and levels (no free win) */
    if (H){ const L = fixLife(g), rec = L.places[P.id] || (L.places[P.id] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}); rec.raided = Math.floor((g.clock || 0)/HOUR) + 24;
      D.raids.push({day, place: P.id, held: H.held, with: H.q.name});
      const base = {kind: 'cultraid', seed: H.o.seed, o: H.o, time: H.time, party: snapParty(g, H.names).concat(H.o.party.filter(p => p.ally).map(h => ({name: h.name, cls: h.cls, lv: h.lv}))), lv: H.o.level, grade: H.o.grade, won: H.held, night: true, land: {region: P.region}, where: P.name, sub: H.o.sub};
      if (H.held){ g.realm.renown = (g.realm.renown || 0) + Math.round(20 + 10*P.size); addRegard(rec, 14); shiftThreat(g, -6, `the Company and ${H.q.name} held ${P.name} against the Cult`); rivalSays(g, H.q, 'held_town', {town: P.name}, r);
        noteBeyond(g, Object.assign(base, {line: `The Company and ${H.q.name} drove the Cult out of ${P.name}, side by side.`}));
        feed(g, `The Ashen Cult fell on ${P.name} in the night, and the Company and ${H.q.name} were waiting for it, side by side: the cultists were driven off. ${P.name} will not forget either guild.`, {good: true, rival: H.q.id}); }
      else { rec.price = Math.min(1.25, rec.price + .06); afterRaid(g, P.id);
        noteBeyond(g, Object.assign(base, {line: `The Company and ${H.q.name} could not hold ${P.name} against the Cult.`}));
        feed(g, `The Ashen Cult fell on ${P.name} in the night. The Company and ${H.q.name} fought for it and could not hold it: stalls and roofs burned.`, {bad: true, rival: H.q.id}); friendsRaided(g, P.id, t => feed(g, t)); }
      if (D.raids.length > 20) D.raids.splice(0, D.raids.length - 20); return; } }
  const res = cultHeld(g, FC, here, r); if (!res) return;
  const L = fixLife(g), rec = L.places[P.id] || (L.places[P.id] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1});
  const party = here ? (T.party || []).filter(n => g.heroes[n]) : [], lvU = party.length ? Math.round(party.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/party.length) : Math.round(res.heroes.reduce((a, h) => a + h.lv, 0)/Math.max(1, res.heroes.length));
  const snap = snapParty(g, party).concat(res.heroes.map(h => ({name: h.name, cls: h.cls, lv: h.lv})));
  if (res.held){ rec.raided = Math.floor((g.clock || 0)/HOUR) + 24; D.raids.push({day, place: P.id, held: true, with: res.q.name});
    if (here){ for (const n of party){ const h = g.heroes[n]; gainXp(h, n, Math.round(xpNeed(h.lv || 1)*.04), g); }
      g.realm.renown = (g.realm.renown || 0) + Math.round(20 + 10*P.size); addRegard(rec, 14); shiftThreat(g, -6, `the Company and ${res.q.name} held ${P.name} against the Cult`); }
    else shiftThreat(g, -3, `${res.q.name} held ${P.name} against the Cult`);
    noteBeyond(g, {kind: 'cultraid', seed: res.o ? res.o.seed : hashSeed('cultraid', P.id, day), o: res.o, time: res.time, party: snap, lv: Math.max(1, lvU), grade: Math.max(1, Math.min(8, gradeOfLevel(Math.max(1, lvU)))), won: true, night: true, land: {region: P.region}, where: P.name, sub: here ? `The Company and ${res.q.name} hold ${P.name}` : `${res.q.name} hold ${P.name}`, line: here ? `The Company and ${res.q.name} drove the Cult out of ${P.name}, side by side.` : `${res.q.name} drove the Cult out of ${P.name}.`});
    feed(g, here ? `The Ashen Cult fell on ${P.name} in the night, and the Company and ${res.q.name} were waiting for it, side by side: the cultists were driven off. ${P.name} will not forget either guild.` : `The Ashen Cult fell on ${P.name} in the night; ${res.q.name} held it without the «G».`, {good: true, rival: res.q.id});
  } else { rec.raided = Math.floor((g.clock || 0)/HOUR) + 24; rec.price = Math.min(1.25, rec.price + .06); D.raids.push({day, place: P.id, held: false, with: res.q.name}); afterRaid(g, P.id);
    noteBeyond(g, {kind: 'cultraid', seed: res.o ? res.o.seed : hashSeed('cultraid', P.id, day), o: res.o, time: res.time, party: snap, lv: Math.max(1, lvU), grade: Math.max(1, Math.min(8, gradeOfLevel(Math.max(1, lvU)))), won: false, night: true, land: {region: P.region}, where: P.name, sub: `${res.q.name} at ${P.name}`, line: `The Ashen Cult raided ${P.name}; ${res.q.name} could not hold it.`});
    feed(g, `The Ashen Cult fell on ${P.name} in the night. ${res.q.name} tried to hold it without the «G» and could not: stalls and roofs burned.`, {bad: true, rival: res.q.id}); friendsRaided(g, P.id, t => feed(g, t)); }
  if (D.raids.length > 20) D.raids.splice(0, D.raids.length - 20);
}
export const raidedNow = (g, placeId) => { const rec = g.life && g.life.places[placeId]; return !!(rec && rec.raided > Math.floor((g.clock || 0)/HOUR)); };

/* ------------------------------------------------------------------ the trading post */
const POST_DAYS = 3;
export const hasPost = placeId => { const P = placeById(placeId); return !!(P && P.services.includes('tradepost')); };
const RAR_POST = [['rar', 6], ['epi', 2.2], ['exa', .8], ['leg', 1]];
/* how many finds a post sets out, by the place (iq-m5-324: a village's few, the capital's wide choice; sim/services.js POST_N says the same) */
const POST_N = {village: 3, fair: 3, camp: 3, town: 4, stilt: 4, hold: 4, mining: 5, port: 5, capital: 6};
/* the post's goods this window: three to six rare-to-legendary finds by the place (POST_N), each sold by an adventurer of another guild */
export function postStock(g, placeId){
  if (!hasPost(placeId)) return [];
  const D = fixDyn(g), win = Math.floor((g.clock || 0)/(POST_DAYS*DAY)); if (D.post.win !== win){ D.post = {win, stock: {}}; }
  if (D.post.stock[placeId]) return D.post.stock[placeId];
  const r = rng(hashSeed('post', g.realm.seed, win, placeId)), lv = Math.max(1, ...Object.values(g.heroes || {}).map(h => h.lv || 1)), out = [];
  const sellers = ((g.realm.rivals || {}).list || []).filter(q => q.alive && q.heroes && q.heroes.length);
  for (let i = 0, nP = POST_N[(placeById(placeId) || {}).kind] || 4; i < nP; i++){
    const it = makeItem(r, Math.max(1, lv + r.int(-2, 2)), 0, r.weighted(RAR_POST));
    const q = sellers.length ? r.pick(sellers) : null, who = q ? r.pick(q.heroes) : null;
    it.uid = `tp${win}_${placeId}_${i}`; it.price = Math.round(sellPrice(it) * 5 * (placePrice(g, placeId)));
    it.seller = who ? `${who.name} of ${q.name}` : r.pick(['a sellsword from the north', 'a treasure-hunter down on her luck', 'a guildless delver']);
    out.push(it);
  }
  return (D.post.stock[placeId] = out);
}
const placePrice = (g, id) => { const rec = g.life && g.life.places[id]; return rec ? rec.price : 1; };      // item prices already follow the item's power
export function buyPost(g, placeId, uid, intoStash){
  const st = postStock(g, placeId), i = st.findIndex(it => it.uid === uid); if (i < 0) return 'gone';
  const it = st[i]; if ((g.gold || 0) < it.price) return 'cost';
  spend(g, it.price, 'purchases'); st.splice(i, 1); const c = Object.assign({}, it); delete c.price; delete c.seller; intoStash(c);
  feed(g, `Bought ${the(it.name)} at the trading post in ${placeById(placeId).name} from ${it.seller}, for ${it.price} gold.`); return 'ok';
}
/* the Steward looks over the post once a stay, and buys the clearest upgrade for a Company member when the Purse is Arm */
export function postHour(g, intoStash){
  const T = g.realm && g.realm.trip; if (!T || T.phase !== 'home' || !hasPost(T.place)) return;
  const D = fixDyn(g), key = String(Math.floor((g.clock || 0)/(POST_DAYS*DAY))); D.stewardDone = D.stewardDone || {}; if (D.stewardDone[key]) return;      // one buy per stock window, at whichever post
  if (((g.charter || {}).purse || 'Arm') !== 'Arm') return;
  // one piece per stock window at most (three days), the clearest upgrade (a quarter better), and only with five times its price in the coffers (gold keeps its pace)
  // and the reserve left whole after it (sim/steward.js reserve: the Steward never spends below it)
  let best = null;
  for (const it of postStock(g, T.place)){ if ((g.gold || 0) < it.price*5 || (g.gold || 0) - it.price < reserve(g)) continue;
    for (const n of (T.party || [])){ const h = g.heroes[n]; if (!h || !canUse(h.cls, it, h.lv)) continue; const cur = h.gear[slotFor({cls: h.cls, gear: h.gear}, it)], gain = score(it, h.cls)/Math.max(1, score(cur, h.cls));
      if (gain > 1.25 && (!best || gain > best.gain)) best = {it, gain}; } }
  if (best){ buyPost(g, T.place, best.it.uid, it => goods(g, it, 'bought', intoStash)); D.stewardDone = {[key]: 1}; }      // it travels with the Company (sim/pack.js)
}
HOOKS.syncDyn = g => syncDyn(g);      // (an epic reaching Larkspire lists it at once: sim/epic.js, iq-m5-219)
