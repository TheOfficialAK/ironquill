/* The climb (R10, FN-U3; docs/designs/finale-design.html section 3 "A climb", U6 A, U7 A, U9 A): the Spire up and the Roots
   down, played on the epic engine (sim/epic.js) as a journey of kind 'climb': every floor a real contract of one grand
   floor (a deep, saved as its seed and ticks, so a climb left halfway resumes where it was); every fifth floor a landing
   (a haven: the party mends, restocks and sleeps, the climb is saved, LEAVE FOR NOW takes the Keepers' rope lift down);
   every tenth floor its band's warden's hall (a master). Each floor about one level harder than the one below; floors 1
   to 10 read as Grade VIII, 11 to 20 as IX, 21 and up as X; each band adds one of the ladder's floor conditions (three
   at most, all of them on every floor of the band). A party that all goes down is carried to its last landing by the
   Keepers of the Stair and the climb ends there (a share of the finds left, a day lost). The record: the highest floor
   whose stair a party reached, and the longest climb in one go. The Company's climb holds while you are away and the
   realm goes on (main.js beginAway). Stages are made as the climb goes, so it never ends. Nothing here reads a random
   stream: every floor is seeded by the tower, the season and the floor. */
import { CLIMB } from './ownhook.js';
import { EPICS, fixEpics, epicOn } from './epic.js';
import { dayNo } from './realm.js';
import { towerOpen, fixUnending, FOOT_ID } from './unending.js';

export const CLIMB_TUNE = {lv0: 95, band: 10, landing: 5, ahead: 12, conds: {spire: ['echoing', 'burning', 'cursed'], roots: ['dark', 'flooded', 'cursed']}};
export const WAYS = {spire: {name: 'The Spire', up: true, country: 'fells', set: 'temple', fams: ['cultist', 'bound', 'wraith'], where: {kind: 'temple', terrain: 'peaks', region: 'frostspine'}},
  roots: {name: 'The Roots', up: false, country: 'under', set: 'rootdeep', fams: ['cultist', 'undead', 'brood'], where: {kind: 'cave', terrain: 'under', region: 'frostspine'}}};
/* the bands (the design's tables): ten floors each, each its own country, families, hazard, set piece and warden. The tower's
   own families (the Watchstones, the Hallowed, the Clockwrought) and each band's own walls wait on their art (U4); until
   then a band's slots are filled by the families the design names beside them, on the nearest setting */
export const BANDS = {spire: [
  {key: 'oathstair', name: 'The Oathstair', fams: ['cultist', 'bound'], set: 'temple', hz: 'ash', piece: 'Oswin\'s broken seal', warden: {name: 'The Oathbreaker', fam: 'cultist'},
    what: 'The Ashgate\'s own black stone, Oswin\'s oath carved on every door, ash drifting upwards.'},
  {key: 'belfries', name: 'The Belfries', fams: ['crone', 'bound'], set: 'fort', hz: 'bells', piece: 'the Bell of Nine Tongues', warden: {name: 'The Bellwarden', fam: 'crone'},
    what: 'Open bell chambers, great bronze bells on oak frames, galleries over the drop.'},
  {key: 'gardens', name: 'The Hanging Gardens', fams: ['sylvan', 'fey'], set: 'feyhall', hz: 'thorns', piece: 'the upward fountain', warden: {name: 'The Gardener', fam: 'fey'},
    what: 'Overgrown terraces in cloud, waterfalls that fall upward, roots through broken urns.'},
  {key: 'cloisters', name: 'The Glass Cloisters', fams: ['wraith', 'bound'], set: 'temple', hz: 'beams', piece: 'the Rose Window that turns with the hour', warden: {name: 'The False Saint', fam: 'bound'},
    what: 'Stained-glass halls, coloured light falling in lances.'},
  {key: 'stormcrown', name: 'The Stormcrown', fams: ['construct', 'storm'], set: 'forge', hz: 'lightning', piece: 'the Lightning Forge', warden: {name: 'The Stormcrown Colossus', fam: 'construct'},
    what: 'Copper roofs, lightning rods, rain driven sideways.'}],
  roots: [
  {key: 'underash', name: 'The Under-Ash', fams: ['cultist', 'undead'], set: 'forge', hz: 'ashfall', piece: 'the Ash King\'s empty forge', warden: {name: 'The Last Ashen Knight', fam: 'undead'},
    what: 'The Crypt of Ash\'s deeper halls, cinders still warm, the Ash King\'s broken works.'},
  {key: 'roothalls', name: 'The Root Halls', fams: ['brood', 'blight'], set: 'rootdeep', hz: 'roots', piece: 'the Heartroot', warden: {name: 'The Rootmother', fam: 'brood'},
    what: 'Masonry split by grey roots as thick as towers.'},
  {key: 'undercroft', name: 'The Drowned Undercroft', fams: ['drowned', 'lurker'], set: 'sewer', hz: 'tide', piece: 'the coffin barge', warden: {name: 'The Ferryman Below', fam: 'drowned'},
    what: 'Black water, coffins floating on their chains.'},
  {key: 'orchards', name: 'The Bone Orchards', fams: ['barrow', 'gloom'], set: 'crypt', hz: 'bonefruit', piece: 'the orchard\'s gate', warden: {name: 'The Harvester', fam: 'barrow'},
    what: 'Trees of bone in rows, fruit that rattles.'},
  {key: 'lightless', name: 'The Lightless Deep', fams: ['lightless', 'gloom'], set: 'karrow', hz: 'deepdark', country: 'deepdark', piece: 'the Lamp of the First Miner', warden: {name: 'The Unseen', fam: 'lightless'},
    what: 'No light at all but the party\'s lamps and the eyes in the dark.'}]};
export const bandAt = (way, n) => { const L = BANDS[way] || []; return L.length ? L[Math.min(L.length - 1, bandOf(n) - 1)] : null; };
export const floorGrade = n => n <= 10 ? 8 : n <= 20 ? 9 : 10;
export const floorLevel = n => CLIMB_TUNE.lv0 + n;
export const bandOf = n => Math.floor((n - 1)/CLIMB_TUNE.band) + 1;
/* the conditions of a floor's band: one more each band, three at most */
export const bandConds = (way, n) => CLIMB_TUNE.conds[way].slice(0, Math.min(3, bandOf(n)));
export const floorWord = (way, n) => `${WAYS[way].name.toUpperCase()} · FLOOR ${n}`;
/* the stages from floor a to floor b: a floor each (its warden's hall on the tenth), a landing after every fifth */
export function climbStages(way, a, b){ const W = WAYS[way], out = [];
  for (let n = a; n <= b; n++){ const master = n % CLIMB_TUNE.band === 0, B = bandAt(way, n);
    out.push({id: 'f' + n, n, k: master ? 'master' : 'deep', name: master ? `${B ? B.warden.name + '\'s hall' : 'The warden\'s hall'} · floor ${n}` : `${W.name} · floor ${n}`, floors: 1, country: (B && B.country) || W.country, set: B ? B.set : W.set, where: W.where,
      band: B ? B.key : null, fams: B ? B.fams.slice() : null, hz: B ? B.hz : null,
      grade: floorGrade(n), level: floorLevel(n), conds: bandConds(way, n), boss: master ? (B ? Object.assign({}, B.warden) : {fam: W.fams[(bandOf(n) - 1) % W.fams.length], name: `The Warden of floor ${n}`}) : null,
      lair: master ? {fled: 'The Company falls back down the stair, the warden\'s roar following them.'} : null});
    if (n % CLIMB_TUNE.landing === 0) out.push({id: 'l' + n, n, k: 'haven', name: `The landing at floor ${n}`, country: W.country, keeper: {name: 'a Keeper of the Stair', look: 'tf_man_d'}, words: 'The Keepers\' landing: a fire, cots, the rope lift down.'}); }
  return out; }
/* where a climb may start: floor 1, or the first floor of any band whose warden the guild has felled (U7 A) */
export function startsFor(g, way){ const U = fixUnending(g), O = (U.bands || {})[way] || [], k = (U.resume || {})[way];
  return [...new Set([1].concat(O.map(b => b*CLIMB_TUNE.band + 1), k ? [k] : []))].sort((a, b) => a - b); }
/* away mid-climb (sim/epic.js epicStep): the floor after the last landing reached is kept to start from again */
function leave(g, O){ const P = EPICS[O.id], H = O.haven >= 0 ? P.stages[O.haven] : null; if (!H || !H.n) return; const U = fixUnending(g); U.resume = Object.assign({}, U.resume, {[P.way]: H.n + 1}); }
export const climbId = way => 'climb:' + way;
/* the epic engine's spec for a climb (registered at runtime, as a hero's own quest is: sim/epic.js fixEpics) */
function spec(g, way){ const U = fixUnending(g), W = WAYS[way], from = ((U.start || {})[way]) || 1;
  return {id: climbId(way), kind: 'climb', built: true, name: W.name, way, from: FOOT_ID, to: FOOT_ID, level: floorLevel(from), grade: floorGrade(from), set: W.set, fams: W.fams.slice(), where: W.where,
    giver: {name: 'the Keepers of the Stair', look: 'tf_man_d'}, say: W.up ? 'The stair goes up past the clouds. Nobody has seen the top. Climb as high as you dare; we will be at every landing.' : 'The roots go down past anything we have names for. Go as deep as you dare; we will be at every landing.',
    rescuers: 'the Keepers of the Stair', kit: [], rewards: {}, startFloor: from, stages: climbStages(way, from, from + CLIMB_TUNE.ahead)}; }
/* registered when the tower stands; while a climb is on, its stages are made on ahead so it never runs out */
function fill(g){ if (!towerOpen(g)) return; const E = g.realm.epics, O = E && E.on;
  for (const way of Object.keys(WAYS)){ const id = climbId(way), P = EPICS[id];
    if (!P || !(O && O.id === id)) EPICS[id] = spec(g, way);
    else if (O.si > P.stages.length - 8){ const last = P.stages[P.stages.length - 1].n; P.stages.push(...climbStages(way, last + 1, last + CLIMB_TUNE.ahead).filter(S => !(S.k === 'haven' && S.n === last))); } }
  if (E && E.left) for (const way of Object.keys(WAYS)) delete E.left[climbId(way)]; }      /* (a climb always starts afresh at the Foot: floor 1 or an opened band) */
/* a floor's contract (sim/epic.js epicDeepOpts): its own grade, level and band's conditions as Heat lays them */
function deepOf(S){ return {grade: S.grade, level: S.level, hz: S.hz || null, conds: (S.conds || []).slice(), heat: S.conds && S.conds.length ? {n: S.conds.length, mods: S.conds.map(c => 'mod:' + c), climb: true} : null}; }
/* after a floor (sim/epic.js epicAfterDeep): the record, the band opened by its warden, the longest climb */
function after(g, O, S, won){ if (!won || !S || !S.n) return; const U = fixUnending(g), P = EPICS[O.id], way = P.way, key = 'you';
  O.climbed = (O.climbed || 0) + 1; const R = U.records[way] || (U.records[way] = {}), cur = R[key] || {floor: 0, run: 0};
  if (S.n > cur.floor){ R[key] = Object.assign({}, cur, {floor: S.n, day: dayNo(g), name: g.name || null}); noteStone(g, way, S.n); }
  if (O.climbed > (R[key].run || 0)) R[key].run = O.climbed;
  if (S.k === 'master'){ const b = bandOf(S.n), op = U.bands || (U.bands = {}); op[way] = [...new Set((op[way] || []).concat([b]))].sort((a, c) => a - c);
    g.realm.feed.push({day: dayNo(g), text: `${P.name}: the warden of floor ${S.n} falls. The guild may start a climb at floor ${S.n + 1} from now on.`, good: true}); } }
function noteStone(g, way, floor){ const U = fixUnending(g), L = U.stone, q = L.find(s => s.key === 'you' && s.way === way);
  if (q){ q.floor = floor; q.day = dayNo(g); } else L.push({key: 'you', way, floor, day: dayNo(g), name: '«G»'}); }
CLIMB.fill = fill; CLIMB.deep = deepOf; CLIMB.after = after; CLIMB.leave = leave;
/* start a climb: the way and its first floor; the Company sets out from the Foot once it rests there (sim/epic.js epicStarts) */
export function climbWhy(g, way, from){ if (!towerOpen(g)) return 'The Unending does not stand yet.'; if (!WAYS[way]) return 'No such way.';
  if (!startsFor(g, way).includes(from)) return 'A climb starts at floor 1, at a band whose warden the guild has felled, or after the last landing reached.';
  if (epicOn(g)) return 'The Company is already on a journey.'; const T = g.realm.trip; if (!T || T.phase !== 'home' || T.place !== FOOT_ID) return 'The Company climbs from the Foot of the Unending: send it there first.'; return null; }
export function startClimb(g, way, from){ const why = climbWhy(g, way, from); if (why) return why; const U = fixUnending(g); U.start = Object.assign({}, U.start, {[way]: from});
  const E = fixEpics(g); EPICS[climbId(way)] = spec(g, way); E.go = {id: climbId(way), from: FOOT_ID, at: g.clock || 0, watch: true}; return null; }
/* the record board: the guild's best each way and its longest climb */
export function climbRecords(g){ const U = fixUnending(g); return Object.keys(WAYS).map(way => { const r = (U.records[way] || {}).you || null; return {way, name: WAYS[way].name, floor: r ? r.floor : 0, run: r ? r.run || 0 : 0, day: r ? r.day : null, opened: ((U.bands || {})[way] || []).slice()}; }); }
const CT = (title, what, forWhat, how) => ({title, what, forWhat, how, page: 'unending'});
export const CLIMB_TIPS = {
  climb: CT('A climb', 'The Company going up the Spire or down the Roots, floor by floor: every floor a contract, a landing every fifth, a warden every tenth.', 'Records, titles and the realm\'s songs; gold, materials and XP at a contract\'s pace, never power.', 'At the Foot of the Unending, CLIMB THE SPIRE or GO DOWN TO THE ROOTS on THE UNENDING page. It starts at floor 1, or at a band whose warden the guild has felled. At a landing, LEAVE FOR NOW takes the Keepers\' lift down. While you are away the Company never stays on the stair: it rides the lift down at the next landing and goes on with its usual work, and the floor after that landing is kept to start from again.'),
  landing: CT('A landing', 'Every fifth floor: the Keepers\' fire and cots, the rope lift down.', 'The party mends, restocks and sleeps; the climb is saved.', 'Reach it by clearing the floor before. LEAVE FOR NOW at a landing ends the climb for now, safely.'),
  warden: CT('A warden', 'The master of every tenth floor\'s hall, its band\'s own.', 'Fell it and the next band opens: a climb may start there from then on.', 'Climb to the tenth floor of a band and win the fight in the warden\'s hall.'),
  climbRecord: CT('The climb\'s record', 'The highest floor whose stair a party reached, each way, and the longest climb in one go.', 'The guild\'s standing in the Unending, cut on the record stone and kept in the Hall of Fame.', 'Climb higher or deeper than before. A fall carries the party down to its last landing and ends the climb there.')};
