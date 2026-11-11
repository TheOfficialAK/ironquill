/* Epic journeys (signed off 3 Nov: the design's choices 1A, 2A, 3A, 4A, 5A, 6A and 7B; built as E1 to E5 in iq-m5-187).
   An epic is a long quest played as one journey: walking stages (treks), havens to rest at, grand dungeon stretches
   (deeps), set pieces and a master at the end. It is the Company's alone, begun only by the player's yes, and played
   while the player watches: it never moves while the player is away (the whole game waits, 1A: main.js beginAway), never
   by the summary model, and never begun by the Steward.

   The engine here is the sim's side. The Company's trip takes a new phase, 'epic' (sim/trip.js tripStep hands it to
   epicStep): a stage is a list of segments played one after another,
     scene  a piece of the journey on a small map (sim/scene.js buildArea), settled from its seed when it begins and
            replayed by the view in step with the clock, like a road scene: a trek's leg, a set piece, a haven, the walk
            out after LEAVE FOR NOW. The director (trekLeg) writes each leg's beats so nothing is dull for long;
     deep   a stretch of grand dungeon played as a real contract (main.js startRun with epicDeepOpts): saved as its seed
            and ticks like any contract, settled by sim/guild.js settle (gear, XP, finds, wounds, wear), then epicAfterDeep;
     rest   the Company rests at a haven until a time (the clock four times faster, as at a camp);
     card   a decision waiting for the player (time stands still): the stage's end (A GOOD PLACE TO STOP · SAVED, with
            CONTINUE, and LEAVE FOR NOW at a haven), and GO IN or FALL BACK at the master; the Charter's call is the
            default when the player is not quick.
   Every stage's end, decision, fight's end and haven is a save point (E.on.saves, read by main.js). A stage left halfway
   resumes exactly where it was: its scenes replay from their seeds, its contract from its seed and ticks.

   Hard but fair: a party that all goes down is carried back to the last haven (by those who would be there: the guide,
   the hermit, the lamp-keeper), loses a share of the stage's finds and a day, and the master heals and remembers them; a
   grave wound mends at the next haven (havens are the epic's healers: nobody walks home alone); when the light, the
   warmth or the food runs low the Company turns back to a haven, or under a Bold Charter presses on at a cost. Nobody is
   lost for good.

   Rewards at a contract's pace (the long road neither shortened nor stretched): the deeps pay as contracts do (and
   renown as a repeat clear would, by their share of a contract's floors); the scenes' time is paid at the rate the
   deeps were (XP, gold and renown a second), the first deep's rate standing in until one is played (EPIC_RATE). The
   policing holds it within a tenth (tools/police/epics.mjs).

   Never a count: nothing says how many stages, legs or deeps are left; THE WAY SO FAR lists only what was walked.
   State: g.realm.epics = {on, done, walked, reached, left, ask, said, go, lit, kit}. Deterministic and seeded. */
import { noteBack } from './backs.js';
import { rng, hashSeed } from './rng.js';
import { dayNo, GRADES, renownFor, gainXp, NODES, rankIndex } from './realm.js';
const DAY = 1800, HOUR = DAY/24;      // (sim/realm.js's own, written here: this module is read while realm.js is still loading)
import { resolveScene, SCENE_FOE, CHARTER } from './run.js';
import * as MON from './monsters.js';
import * as PZM from './puzzles.js';
import { SETTINGS } from './settings.js';
import { earn, spend } from './ledger.js';
import { injured } from './hall.js';
import { rareFor } from './skills.js';
import { seasonAt, MONTHS } from './calendar.js';
import * as WORLD from './world.js';      // (Karrowdeep's gates on the map, the new country's E3)
import { gearHold } from './wear.js';

/* ------------------------------------------------------------------ the tuning */
export const EPIC_TUNE = {
  quiet: 4,            // the clock's pace while a trek walks on with nothing happening (main.js campPace)
  dull: 180,           // the longest stretch of a trek's leg, in seconds at normal speed, with nothing in it (the director keeps under it; the policing checks)
  low: .22,            // a budget this low is "running low": the Company turns back to a haven, or presses on under a Bold Charter
  wipeRest: DAY,       // the time lost when the whole party is carried back to a haven (a day)
  havenRest: 6*HOUR,   // a haven's rest
  lose: 1/3,           // the share of a stage's finds left behind when they are carried out
  card: 25,            // seconds a card waits for the player before the Charter's call is taken (real time, main.js)
  asked: 7*DAY,        // NOT YET: Osric asks again after a week
  lead: {Bold: 0, Steady: 2, Careful: 5},      // how many levels past the band's floor Osric waits before he suggests it, by temperament
  press: {hp: .8, wear: 1}                      // pressing on with a budget low: the party starts the next stretch at this share of health
};
/* what each budget runs down by in an hour of game time, by the country walked (warmth in the high country and the
   snow, light underground, food everywhere); a haven fills them, a relit hall gives back some light */
export const BURN = {
  snow: {warm: .05, light: 0, food: .018}, fells: {warm: .03, light: 0, food: .016}, under: {warm: .006, light: .03, food: .016},
  weald: {warm: .006, light: 0, food: .016}, ash: {warm: 0, light: 0, food: .014}, road: {warm: 0, light: 0, food: .012}};
export const BUDGETS = ['warm', 'light', 'food'];
export const BUDGET_NAME = {warm: 'WARMTH', light: 'LIGHT', food: 'FOOD'};
export const budgetWord = v => v >= .66 ? 'plenty' : v >= EPIC_TUNE.low + .12 ? 'enough' : v >= EPIC_TUNE.low ? 'getting low' : 'running low';
/* the stand-in rate a second of a scene is paid at until the epic's first deep is played: XP and renown a second of a
   Grade VI to VII contract at level, measured with tools/epicplay.mjs (MEASURE=1) */
export const EPIC_RATE = {xp: 1.2, gold: .05, renown: .02};

/* ------------------------------------------------------------------ the epics
   Each: name; kind 'side' or 'story' (with its act); grade and level where it opens; season (months it can be begun in,
   by the calendar's index, 5A) or null; the giver (a person, their trade and town); from (the trailhead, where the
   Company sets out and comes back to) and to (where it comes out); the families met, its dungeon setting, the master;
   the stages. built: false marks the epics of E6 and E7, written here as hooks: never offered until built.
   A stage: id, k (trek, set, deep, haven, master), name, and what it is made of: land (the scene's country: terrain and
   region), map (the scene map), country (the budgets' burn), legs (a trek's legs), floors (a deep's), the puzzle (a set
   piece's), keeper (a haven's), words (the way so far's line). */
export const EPICS = {
  karrow: {name: 'The Long Dark of Karrowdeep', kind: 'side', built: true, grade: 6, level: 60, season: null,
    giver: {name: 'Gunnhild', role: 'the mine-reeve', place: 'hrimgard', look: 'tf_woman_b'},
    from: 'hrimgard', to: 'cinderhold', fams: ['lightless', 'construct', 'drowned'], set: 'karrow', master: 'gnawer',
    say: 'The Mattock Kings cut a road under the mountains from here to the Cinder Reach. They sealed it when they dug too deep. I want it open again, and I want to know what they woke. The treasure hunters swear the lamps at the bottom still burn blue.',
    what: 'A long journey under the mountains from Hrimgard to the Cinder Reach: the dead under-kingdom of the Mattock Kings, its lamps, its drowned workings and its forge-city, and the thing that eats stone.',
    kit: ['lantern', 'oil', 'rope', 'food', 'furs'],
    stages: [
      {id: 'weststair', k: 'trek', name: 'The West Stair', map: 'pass', land: {terrain: 'peaks', region: 'frostspine'}, country: 'snow', legs: 6,
        words: 'Up the frozen valley above Hrimgard to the carved stair, the old mattocks half buried in the ice.'},
      {id: 'door', k: 'set', name: 'The Door of Marks', map: 'pass', land: {terrain: 'peaks', region: 'frostspine'}, country: 'snow', puzzle: 'lampscript', piece: 'door',
        words: 'The miners\' lamp-script read at the great door; cold air breathed out as it ground open.'},
      {id: 'lamproad', k: 'deep', name: 'The Lamp Road', floors: 4, country: 'under', weather: 'draft', relight: .35,
        words: 'The road under the mountain, its lamp niches relit hall by hall with oil from the old cisterns.'},
      {id: 'lamproom', k: 'haven', name: 'Old Tobias\'s lamp room', map: 'gallery', land: {terrain: 'under', region: 'frostspine', open: false}, country: 'under',
        keeper: {name: 'Tobias Lamb', look: 'tf_man_d', what: 'keeps a few lamps burning alone, as he has for forty years'},
        words: 'Old Tobias Lamb\'s lamp room, where a few lamps have burned for forty years.'},
      {id: 'pillars', k: 'set', name: 'The Hall of a Thousand Pillars', map: 'gallery', land: {terrain: 'under', region: 'frostspine', open: false}, country: 'under', puzzle: 'lightwell', piece: 'pillars',
        words: 'The light-well shutters opened one by one, and daylight fell across a hall too big for any lamp.'},
      {id: 'brood', k: 'deep', name: 'The Pillared Deep', floors: 2, country: 'under', weather: 'draft', relight: .2,
        words: 'Across the pillared floor with the Lightless brood coming on out of the dark.'},
      {id: 'drowned', k: 'deep', name: 'The Drowned Workings', floors: 4, country: 'under', weather: 'flood', relight: .15,
        words: 'The flooded galleries, crossed in ore boats hauled on chains, the sluices worked by hand.'},
      {id: 'hammer', k: 'haven', name: 'The Hammer Hall', map: 'gallery', land: {terrain: 'ash', region: 'cinder', open: false}, country: 'under', piece: 'bellows',
        keeper: null, words: 'The kings\' forge-city, its great bellows turning again and its forges glowing for the first time in centuries.'},
      {id: 'gnawer', k: 'master', name: 'The Gnawer', floors: 1, country: 'under', weather: 'draft', beast: 'gnawer',
        words: 'At the chasm bridge, where the stone-eater came up out of the deep.'},
      {id: 'eastgate', k: 'trek', name: 'The East Gate', map: 'pass', land: {terrain: 'ash', region: 'cinder'}, country: 'ash', legs: 4,
        words: 'Out into the glare of day at the East Gate, Cinderhold\'s smoke below.'}],
    rewards: {trophy: 'The Gnawer\'s tooth', curio: 'A Mattock King\'s lamp', mat: 'skyiron', regard: ['hrimgard', 'cinderhold'], route: 'underway'}},
  // E6 hooks (written, not built yet: never offered while built is false)
  bell: {name: 'The Bell on Whitecrown', kind: 'side', built: false, grade: 5, level: 46, season: [0, 1, 2, 3, 4, 5, 6],
    giver: {name: 'Agnes Thorley', role: 'the headwoman', place: 'cragfoot'}, from: 'cragfoot', to: 'cragfoot', fams: ['crag', 'rimeborn'], set: 'rimeice', master: 'stormroc', stages: []},
  greenway: {name: 'The Greenway to Larkspire', kind: 'side', built: false, grade: 5, level: 52, season: null,
    giver: {name: 'Linnet', role: 'a Wealdkin envoy', place: 'fernhythe'}, from: 'fernhythe', to: 'fernhythe', fams: ['blight', 'fungal', 'cultist'], set: 'weald', master: 'greyheart', stages: []},
  caravan: {name: 'The Lost Caravan', kind: 'side', built: false, grade: 7, level: 72, season: [8, 9, 10, 11],
    giver: {name: 'the caravan\'s kin', role: 'furriers', place: 'hrimgard'}, from: 'hrimgard', to: 'hrimgard', fams: ['rimeborn', 'crag'], set: 'rimeice', master: 'hollowwind', stages: []},
  // E7 hooks: the story's epics, added on top of Acts III to V (7B)
  ninth: {name: 'The Ninth Level', kind: 'story', act: 3, built: false, grade: 4, level: 34, season: null, from: 'cinderhold', to: 'cinderhold', fams: ['lightless', 'demon'], set: 'karrow', stages: []},
  causeway: {name: 'The White Causeway', kind: 'story', act: 4, built: false, grade: 5, level: 46, season: null, from: 'reedmarsh', to: 'reedmarsh', fams: ['blight', 'drowned'], set: 'weald', stages: []},
  ashgate: {name: 'The Road to Ashgate', kind: 'story', act: 5, built: false, grade: 7, level: 78, season: null, from: 'hrimgard', to: 'hrimgard', fams: ['rimeborn', 'undead'], set: 'rimeice', stages: []}};
export const epicById = id => EPICS[id] || null;
export const EPIC_IDS = Object.keys(EPICS);
const STAGE_WORD = {trek: 'TREK', set: 'SET PIECE', deep: 'THE DEEP', haven: 'HAVEN', master: 'MASTER'};
export const stageWord = k => STAGE_WORD[k] || '';

/* ------------------------------------------------------------------ state */
export function fixEpics(g){ const R = g.realm || (g.realm = {}); const E = R.epics || (R.epics = {});
  for (const [k, v] of Object.entries({on: null, done: {}, walked: {}, reached: {}, left: {}, ask: null, said: {}, go: null, lit: {}, kit: {}})) if (E[k] === undefined) E[k] = v; return E; }
export const epicOn = g => { const E = g && g.realm && g.realm.epics; return E && E.on ? E.on : null; };
/* the whole game waits while the Company is on an epic and the player is away (1A): main.js counts no time away */
export const epicHolds = g => !!epicOn(g);
const hourOf = g => Math.floor((g.clock || 0) / HOUR);
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
const listOf = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
const members = g => ((g.company || {}).members || []).filter(n => g.heroes[n]);
const coLevel = g => { const m = members(g); return m.length ? Math.round(m.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/m.length) : 1; };
const trailheadName = id => ({hrimgard: 'Hrimgard', cinderhold: 'Cinderhold', cragfoot: 'Cragfoot', fernhythe: 'Fernhythe', reedmarsh: 'Reedmarsh'})[id] || id;

/* ------------------------------------------------------------------ is the guild ready (Osric's read) */
/* opened: the epic's grade within the guild's rank, its season, built and not done (an epic is one of a kind) */
export function epicOpen(g, id){ const P = EPICS[id]; if (!P || !P.built) return false; const E = fixEpics(g); if (E.done[id]) return false;
  const rk = rankIndex((g.realm || {}).rank || 'F'); if (rk + 1 < Math.min(8, P.grade)) return false;      // (rank F opens Grade I, ... the same ladder as the dungeons)
  return true; }
export const inSeason = (g, id) => { const P = EPICS[id]; if (!P || !P.season) return true; return P.season.includes(seasonAt(dayNo(g)).month); };
/* heard of: the band's floor less a few levels (a rumour first, then the giver asks) */
export const epicHeard = (g, id) => epicOpen(g, id) && coLevel(g) >= EPICS[id].level - 6;
/* every reason the Company is not ready yet, in plain words (empty when ready): the level against the band (by the
   temperament: Bold at its floor, Steady a couple of levels on, Careful a few more), gear fit to fight, every member fit
   and together, no threat to the hall, the Cult below an assault, the season */
export function epicReady(g, id){ const P = EPICS[id], why = []; if (!P) return ['no such journey'];
  const temp = (g.charter || {}).temperament || 'Steady', need = P.level + (EPIC_TUNE.lead[temp] || 0), lv = coLevel(g);
  if (lv < need) why.push(`the Company is level ${lv}; Osric wants ${need} for this one${temp !== 'Bold' ? ` under a ${temp} Charter` : ''}`);
  const m = members(g); if (m.some(n => injured(g, g.heroes[n]))) why.push('someone of the Company is still mending');
  if (((g.realm || {}).rejoin || []).some(q => m.includes(q.name))) why.push('the Company is not all together');
  if (gearHold(g, m)) why.push('the Company\'s gear is still being mended');
  const RD = (g.realm || {}).raids || {}; if (RD.plan || RD.live) why.push('the hall is threatened');
  if (((g.cult || {}).threat || 0) >= 95) why.push('the Ashen Cult is close to an assault');
  if (!inSeason(g, id)) why.push(`it is the wrong season (it can be begun in ${(P.season || []).map(i => MONTHS[i] && MONTHS[i].name).filter(Boolean).slice(0, 1).join('')} and the months after)`);
  return why; }
/* the Charter's EPICS switch: ASK ME (Osric suggests one when the Company is ready) or NEVER SUGGEST */
export const epicsMode = g => ((g.charter || {}).epics === 'never' ? 'never' : 'ask');

/* Osric's card (once a day at most, never while away or on another epic): TAKE IT ON or NOT YET */
export function epicHour(g){
  const E = fixEpics(g); if (E.on) return;
  if (E.go){ const T = g.realm.trip, N = g.realm.next; const there = T && T.phase === 'home' && T.place === E.go.from;
    if (!there && !(N && N.place === E.go.from) && !(T && T.phase === 'out' && T.dest === E.go.from)){
      if (N && N.place !== E.go.from){ feed(g, `${EPICS[E.go.id].name} waits: you chose another stop for the Company.`); E.go = null; }
      else g.realm.next = {place: E.go.from, epic: E.go.id}; }
    return; }
  if (epicsMode(g) === 'never' || (E.ask && !E.ask.answer)) return;
  for (const id of EPIC_IDS){ if (!epicHeard(g, id)) continue; const said = E.said[id];
    if (!said){ E.said[id] = {heard: dayNo(g)}; const P = EPICS[id]; feed(g, `Word reaches the guild: ${P.giver.name}, ${P.giver.role} of ${trailheadName(P.giver.place)}, is looking for a company for a long journey. "${P.name}" is in the quest book.`); }
    if (said && said.no && (g.clock || 0) < said.no + EPIC_TUNE.asked) continue;
    if (!epicReady(g, id).length && !E.ask){ E.ask = {id, at: g.clock || 0}; return; } } }
/* the player's answer on Osric's card, or TAKE IT ON in the quest book (PURSUE NOW) */
export function answerEpic(g, yes, id){ const E = fixEpics(g); id = id || (E.ask && E.ask.id); const P = EPICS[id]; if (!P) return 'That journey is gone.';
  if (E.ask && E.ask.id === id) E.ask.answer = yes ? 'yes' : 'no';
  if (!yes){ E.said[id] = Object.assign({}, E.said[id], {no: g.clock || 0}); E.ask = null; return `Not yet. Osric will ask again when the Company is ready and a little time has passed.`; }
  const why = epicReady(g, id); if (why.length){ E.ask = null; return `Not yet: ${why[0]}.`; }
  if (E.on) return 'The Company is on a journey already.';
  E.go = {id, from: P.from, at: g.clock || 0}; E.ask = null; g.realm.next = {place: P.from, epic: id};
  feed(g, `You take on ${P.name}. The Company makes for ${trailheadName(P.from)}, where it will buy its kit and set out.${(g.company && members(g).length < 6) ? ' A healer for the long cold would not go amiss, Osric says.' : ''}`, {good: true});
  return `${P.name}: the Company makes for ${trailheadName(P.from)}.`; }

/* ------------------------------------------------------------------ the kit, bought at the trailhead */
export const KIT = {
  lantern: {name: 'lanterns on poles', what: 'light in the dark: the Lightless shy from it', price: 18, budget: {light: .55}},
  oil: {name: 'lamp oil', what: 'keeps the lanterns lit', price: 10, budget: {light: .45}},
  rope: {name: 'coiled rope', what: 'for roped crossings and the cage lift', price: 8},
  food: {name: 'dried food', what: 'days of it, in every pack', price: 12, budget: {food: 1}},
  furs: {name: 'fur cloaks and hoods', what: 'warmth in the snow and the cold deep', price: 20, budget: {warm: 1}},
  axes: {name: 'ice axes and climbing irons', what: 'for the ice and the cliff paths', price: 16},
  goggles: {name: 'snow goggles of slit bone', what: 'against the glare of the snow', price: 6}};
export const kitPrice = (g, id) => { const P = EPICS[id]; return Math.round((P.kit || []).reduce((a, k) => a + (KIT[k] || {price: 0}).price, 0) * GRADES[P.grade].gold * 6 * members(g).length / 4); };
function buyKit(g, id){ const P = EPICS[id], cost = kitPrice(g, id), have = Math.max(0, g.gold || 0), k = cost > 0 ? Math.min(1, have/cost) : 1;
  if (cost && k > 0) spend(g, Math.round(cost*k), 'purchases');
  const B = {warm: 0, light: 0, food: 0}; for (const it of P.kit || []) for (const [b, v] of Object.entries((KIT[it] || {}).budget || {})) B[b] = Math.min(1, B[b] + v*(.4 + .6*k));
  for (const b of BUDGETS) if (!(P.kit || []).some(it => (KIT[it] || {}).budget && KIT[it].budget[b])) B[b] = 1;      // (what the country never burns starts full)
  return {B, k, cost: Math.round(cost*k)}; }

/* ------------------------------------------------------------------ beginning, the stage machine */
/* the party as the scenes take it (as a road scene does, sim/events.js stageScenes) */
function partyOf(g, names){ return names.map(n => { const h = g.heroes[n]; return {name: n, cls: h.cls, lv: h.lv || 1, xp: h.xp || 0, perks: (h.perks || []).slice(), gear: JSON.parse(JSON.stringify(h.gear || {})), traits: (h.traits || []).slice(),
  acumen: h.acumen, mood: h.mood, loadout: (h.loadout || []).slice(), books: Object.assign({}, h.books || {}), sub: h.sub || null, lessons: Object.assign({}, h.lessons || {}), rare: rareFor(g, h)}; }); }
/* may the epic begin now: the Company rested at the trailhead with the player watching (never while away: main.js sets
   E.watching each frame) */
export function epicStarts(g){ const E = fixEpics(g), T = g.realm.trip; return !!(E.go && !E.on && T && T.phase === 'home' && T.place === E.go.from && E.watching && !epicReady(g, E.go.id).length); }
export function epicBegin(g){
  const E = fixEpics(g), id = E.go.id, P = EPICS[id], T = g.realm.trip, names = members(g).filter(n => !injured(g, g.heroes[n]));
  const kit = buyKit(g, id), left = E.left[id], si = left ? left.stage : 0;
  E.on = {id, si, seq: 0, try: 0, seed: hashSeed('epic', g.realm.seed || 0, id, (g.clock || 0) | 0) >>> 0, t0: g.clock || 0, party: names, bud: kit.B, kitK: kit.k,
    way: left ? left.way.slice() : [], haven: left ? left.haven : -1, havenAt: left ? left.havenAt : null, remember: left ? Object.assign({}, left.remember) : {}, paid: {deepT: 0, xp: 0, gold: 0, renown: 0, sceneT: 0, owed: 0}, saves: 0, cur: null, queue: [], back: !!left, fresh: true, name: P.name};
  delete E.left[id]; E.go = null;
  g.realm.trip = {phase: 'epic', kind: 'epic', epic: id, from: P.from, dest: P.to, place: null, site: null, party: names, carry: [], start: g.clock || 0, mods: {}, events: []};
  g.realm.next = null;
  feed(g, `${listOf(names)} set out from ${trailheadName(P.from)} on ${P.name}${kit.cost ? `, with ${(P.kit || []).map(k => KIT[k].name).slice(0, 3).join(', ')} bought for ${kit.cost} gold` : ''}.${left ? ' They go in by the way they know, to the furthest haven they reached.' : ''}`, {good: true});
  queueStage(g); return true; }
/* the segments of the current stage, from its spec */
function queueStage(g){ const O = epicOn(g), P = EPICS[O.id], S = P.stages[O.si]; O.queue = []; O.seq++;
  if (!S){ O.queue.push({k: 'end'}); return; }
  if (O.back && O.si === O.haven){ O.back = false; O.queue.push({k: 'scene', kind: 'walkin'}); }      // in again by the known way: straight to the haven
  if (S.k === 'trek') for (let i = 0; i < (S.legs || 2); i++) O.queue.push({k: 'scene', kind: 'leg', i, last: i === (S.legs || 2) - 1});
  else if (S.k === 'set') O.queue.push({k: 'scene', kind: 'set'});
  else if (S.k === 'haven') O.queue.push({k: 'scene', kind: 'haven'}, {k: 'rest', h: EPIC_TUNE.havenRest});
  else if (S.k === 'deep') O.queue.push({k: 'deep'}, {k: 'scene', kind: 'after'});      // (out of the deep, the party gathers itself: the stage's card is shown over it)
  else if (S.k === 'master') O.queue.push({k: 'scene', kind: 'approach'}, {k: 'card', card: 'lair'}, {k: 'deep', master: true}, {k: 'scene', kind: 'after'});
  O.queue.push({k: 'card', card: 'stop'}); }
/* the epic's hour: the budgets burn by the country walked (only while it plays: held, it waits) */
function burn(g, O, secs){ const P = EPICS[O.id], S = P.stages[O.si] || {}, B = BURN[S.country || 'road'] || BURN.road, h = secs/HOUR;
  for (const b of BUDGETS) O.bud[b] = Math.max(0, Math.round((O.bud[b] - (B[b] || 0)*h)*1000)/1000); }
export const lowBudget = O => BUDGETS.filter(b => O.bud[b] < EPIC_TUNE.low);
/* one step of the epic (sim/trip.js tripStep calls it while the trip's phase is 'epic'): returns 'delve' when a deep
   begins (main.js starts the contract), else null */
export function epicStep(g){
  const O = epicOn(g); if (!O || O.held || g.realm.trip.phase !== 'epic') return null;
  const c = g.clock || 0;
  if (O.cur){ const C = O.cur;
    if (C.k === 'scene'){ if (c < C.at + C.time) return null; sceneDone(g, O, C); }
    else if (C.k === 'rest'){ if (c < C.until) return null; restDone(g, O, C); }
    else if (C.k === 'card'){ if (!C.answer) return null; cardDone(g, O, C); }
    else if (C.k === 'deep') return null;      // (a contract under way: main.js plays it; epicAfterDeep moves on)
    if (!epicOn(g)) return null;
    O.cur = null; }
  if (!O.queue.length){ O.si++; queueStage(g); }
  const N = O.queue.shift(); if (!N) return null;
  if (N.k === 'end'){ epicEnd(g); return null; }
  if (N.k === 'scene'){ const o = sceneOpts(g, O, N); const R = resolveScene(o).result; O.cur = {k: 'scene', kind: N.kind, i: N.i, last: N.last, o, time: Math.max(4, R.time), at: c, res: {hp: R.hp, downed: R.downed, lost: R.lost, fought: R.fought, slain: R.slain}}; burn(g, O, O.cur.time); return null; }
  if (N.k === 'rest'){ O.cur = {k: 'rest', until: c + N.h, at: c, h: N.h, why: N.why || 'rest'}; return null; }
  if (N.k === 'card'){ O.cur = {k: 'card', card: N.card, at: c, def: cardDefault(g, O, N.card), haven: (EPICS[O.id].stages[O.si] || {}).k === 'haven'}; O.saves++; return null; }
  if (N.k === 'deep'){ O.cur = {k: 'deep', at: c, master: !!N.master, seed: hashSeed(O.seed, 'deep', O.si, O.try, O.seq) >>> 0}; const T = g.realm.trip; T.seed = O.cur.seed; T.epicDeep = true; T.mods = {hpOf: O.pressed ? Object.fromEntries(O.party.map(n => [n, EPIC_TUNE.press.hp])) : Object.assign({}, O.hp || {})}; return 'delve'; }
  return null; }
/* a scene that has played out: its hurts carried on (the downed got up and dressed), and its time paid at the rate */
function sceneDone(g, O, C){ const P = EPICS[O.id], S = P.stages[O.si] || {}; O.last = {o: C.o, time: C.time};      // (shown, at its end, under the cards and rests that follow)
  O.hp = Object.assign({}, O.hp || {}); for (const [n, f] of Object.entries(C.res.hp || {})) O.hp[n] = Math.max(.35, Math.min(1, Math.round((1 - (1 - f)*.6)*100)/100));
  payScene(g, O, C.time);
  if (C.kind === 'haven'){ O.haven = O.si; O.havenAt = S.name; O.hp = {}; for (const b of BUDGETS) O.bud[b] = 1;
    for (const n of O.party.concat(g.realm.trip.carry || [])){ const h = g.heroes[n]; if (h && injured(g, h)){ h.injuredUntil = g.clock || 0; h.graveUntil = null; } }      // a haven is the epic's healers: the wounded mend here
    g.realm.trip.carry = []; O.saves++; }
  if (C.kind === 'set' && S.piece === 'pillars') O.lit = (O.lit || 0) + 1;
  if ((C.kind === 'leg' && !C.last) || C.kind === 'approach' || C.kind === 'after') return;
  if (C.kind === 'walkout'){ epicLeft(g); return; }
  if (C.kind !== 'walkin') noteWay(g, O, S); }
function noteWay(g, O, S){ if (!S || O.way.some(w => w.id === S.id)) return; O.way.push({id: S.id, name: S.name, k: S.k, day: dayNo(g), words: S.words || ''}); O.saves++; }
/* (a haven's hours are the journey's as much as the walking: paid at the same pace) */
function restDone(g, O, C){ O.saves++; restAfter(g, O); payScene(g, O, C.h || 0); if (C.why === 'wipe') feed(g, `The Company is back on its feet at ${O.havenAt || 'the haven'}, and ready to try again.`); }
function cardDefault(g, O, card){ const temp = (g.charter || {}).temperament || 'Steady';
  if (card === 'lair'){ const careful = temp === 'Careful' && (O.remember[O.si] || 0) >= 2; return careful ? 'back' : 'in'; }
  if (card === 'stop') return 'on';
  if (card === 'low') return temp === 'Bold' ? 'press' : 'turn';
  return 'on'; }
/* the player's answer (or the Charter's, when the card has waited long enough: main.js) */
export function answerCard(g, v){ const O = epicOn(g); if (!O || !O.cur || O.cur.k !== 'card' || O.cur.answer) return false; O.cur.answer = v || O.cur.def; O.saves++; return true; }
function cardDone(g, O, C){ const v = C.answer, P = EPICS[O.id];
  if (C.card === 'stop'){
    if (v === 'leave' && C.haven){ O.queue = [{k: 'scene', kind: 'walkout'}]; return; }
    // the budgets, said at every stage's end: one running low turns the Company back to its haven, or under a Bold Charter
    // it presses on at a cost (the next stretch begun the worse for it)
    const low = lowBudget(O); if (low.length && O.si + 1 < P.stages.length){ O.queue = []; const k = cardDefault(g, O, 'low');
      if (k === 'turn' && O.haven >= 0 && O.haven !== O.si){ feed(g, `The ${low.map(b => BUDGET_NAME[b].toLowerCase()).join(' and the ')} running low, the Company turns back to ${O.havenAt} to fill its packs.`);
        O.queue.push({k: 'scene', kind: 'turnback'}, {k: 'rest', h: EPIC_TUNE.havenRest, why: 'refill'}); O.refill = true; return; }
      feed(g, `The ${low.map(b => BUDGET_NAME[b].toLowerCase()).join(' and the ')} running low, the Company presses on${(g.charter || {}).temperament === 'Bold' ? ', as the Charter would have it' : ''}: the next stretch will cost it.`, {bad: true});
      O.pressed = true; for (const b of low) O.bud[b] = EPIC_TUNE.low; }
    return; }
  if (C.card === 'lair' && v === 'back'){ O.fled = true; O.queue = [{k: 'scene', kind: 'flee'}, {k: 'card', card: 'stop'}]; feed(g, 'At the chasm bridge the Company runs for the East Stair while the halls give way behind it. Nobody is left behind.'); return; } }
/* after a refill at the haven, the stage the Company turned back from comes round again */
function restAfter(g, O){ if (O.refill){ O.refill = false; for (const b of BUDGETS) O.bud[b] = 1; } }

/* ------------------------------------------------------------------ the deeps (main.js startRun with these options) */
/* a stretch of grand dungeon in the epic's own setting: its families, the master at the bottom where the stage has one */
export function epicDeepOpts(g){
  const O = epicOn(g); if (!O || !O.cur || O.cur.k !== 'deep') return null;
  const P = EPICS[O.id], S = P.stages[O.si], lv = Math.max(P.level, coLevel(g)), seed = O.cur.seed, grade = P.grade;
  const set = SETTINGS[P.set] ? P.set : 'mine', fams = (P.fams || []).filter(f => (MON.FAMILIES || {})[f] || f === 'construct' || f === 'drowned');
  const site = {id: 'epic:' + O.id + ':' + S.id, name: S.name, grade, level: lv, kind: 'mine', set, terrain: 'peaks', region: 'frostspine', fams: fams.length ? fams : ['construct', 'beast', 'gloom'], floors: S.floors || 1};
  let monsters = null; try { monsters = MON.epicRoster ? MON.epicRoster(site.fams, grade, seed) : MON.directorRoster(g, site, seed); } catch (e) { monsters = null; }
  if (monsters && !monsters.champ) monsters.champ = null;
  let final = null; if (S.beast){ try { final = MON.greatBeastSpec ? MON.greatBeastSpec(S.beast, lv) : null; } catch (e) { final = null; } }
  if (!final && S.k === 'master'){ try { final = MON.bossSpec(Object.assign({}, site, {id: site.id, family: site.fams[0]})); } catch (e) { final = null; } }
  const NF = S.floors || 1, lts = Array.from({length: NF}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller');
  const W = {draft: {k: 'draft', sev: .7}, flood: {k: 'flood', sev: .8}, frost: {k: 'frost', sev: .7}}[S.weather] || null;
  return {level: lv, grade, floors: NF, big: Math.max(0, Math.min(2, O.party.length - 4)), grand: 2, finalBoss: final ? final.kind : (S.k === 'master' ? GRADES[grade].final : 'gravecaller'),
    deathmark: S.k === 'master', lts: NF > 1 ? lts : null, name: S.name, site: null, ent: 0, entName: S.name,
    monsters: monsters || undefined, weather: W, bosses: final ? {final, lts: []} : null, daylight: false,
    temperament: (g.charter || {}).temperament || 'Steady', remember: Math.min(3, O.remember[O.si] || 0), survey: false, meet: null,
    where: {kind: set === 'karrow' ? 'karrow' : 'mine', set, terrain: 'peaks', region: 'frostspine'}, pzAvoid: [], ladder: null, quest: null, lantern: O.bud.light >= EPIC_TUNE.low && (P.kit || []).includes('lantern'),      // (the epic's own setting and puzzles, sim/settings.js; lanterns up, the Lightless pull their blows: sim/epicfoes.js)
    epic: {id: O.id, stage: S.id, master: S.k === 'master', light: O.bud.light, kit: kitOf(P, S)}};
}
/* a deep has been played and settled (main.js settleRun then sim/trip.js tripBack hands it here) */
export function epicAfterDeep(g, run){
  const O = epicOn(g); if (!O || !O.cur || O.cur.k !== 'deep') return;
  const P = EPICS[O.id], S = P.stages[O.si], R = run.result || {}, T = g.realm.trip;
  T.phase = 'epic'; delete T.epicDeep; O.pressed = false; O.hp = {};
  const secs = Math.max(1, R.time || run.t || 0), xp = (run.stats && run.stats.xp) || 0, gold = R.gold || 0;
  // the renown a repeat clear of so much of a contract at this grade would bring (settleSite pays none: it has no site)
  const rn = R.won ? Math.round(renownFor({grade: P.grade, floors: GRADES[P.grade].floors}, {won: true, floors: S.floors, stats: R.stats}, false) * Math.min(1, (S.floors || 1)/Math.max(1, GRADES[P.grade].floors)) * (S.k === 'master' ? 2 : 1) * 1.2) : 0;      // (a grand place's clear is a fifth more, as sim/guild.js GRAND_RENOWN pays at the grandest)
  if (rn){ g.realm.renown = (g.realm.renown || 0) + rn; R.renown = (R.renown || 0) + rn; }
  O.paid.deepT += secs; O.paid.xp += xp; O.paid.gold += gold; O.paid.renown += rn;
  burn(g, O, secs);
  if (R.won){ if (S.relight) O.bud.light = Math.min(1, O.bud.light + S.relight); if (S.relight) O.lit = (O.lit || 0) + 1;
    feed(g, `${P.name}: ${S.name} is behind the Company${rn ? `, +${rn} renown` : ''}.`, {good: true});
    if (S.k === 'master'){ O.slain = true; O.saves++; if (S.beast && MON.recordGreat) try { MON.recordGreat(g, S.beast, dayNo(g)); } catch (e) {} }      // (the Bestiary records the great beast)
    noteWay(g, O, S); O.cur = null; payOwed(g, O); return; }
  // beaten: carried back to the last haven by those who would be there; the master heals and remembers them
  O.remember[O.si] = (O.remember[O.si] || 0) + 1; O.try++; O.cur = null;
  const who = O.haven >= 0 ? (P.stages[O.haven].keeper ? P.stages[O.haven].keeper.name : 'the people of the haven') : 'treasure hunters on the stair';
  feed(g, `${P.name}: the Company is beaten in ${S.name}. ${who.replace(/^./, c => c.toUpperCase())} ${O.haven >= 0 ? `carr${/s$/.test(who) ? 'y' : 'ies'} them back to ${O.havenAt}` : 'carry them back up to the stair'}, part of what they found left behind. It costs them a day.`, {bad: true});
  for (const n of O.party){ const h = g.heroes[n]; if (h && h.graveUntil) T.carry = [...new Set([...(T.carry || []), n])]; }
  if (O.haven >= 0){ O.si = O.haven; O.queue = [{k: 'scene', kind: 'carried'}, {k: 'rest', h: EPIC_TUNE.wipeRest, why: 'wipe'}]; O.afterWipe = O.si; }
  else { O.queue = [{k: 'scene', kind: 'carried'}, {k: 'rest', h: EPIC_TUNE.wipeRest, why: 'wipe'}]; O.si = Math.max(0, O.si - 1); O.afterWipe = O.si; }
  for (const b of BUDGETS) O.bud[b] = Math.max(O.bud[b], .5);
  O.saves++; }
/* the scenes' time paid at the deeps' rate (or the stand-in until a deep is played): XP and gold to the party, renown */
function rates(O){ const P = O.paid; return P.deepT > 600 ? {xp: P.xp/P.deepT, gold: P.gold/P.deepT, renown: P.renown/P.deepT} : null; }
function payScene(g, O, secs){ O.paid.sceneT += secs; O.paid.owed += secs; if (rates(O)) payOwed(g, O); }
function payOwed(g, O, force){ const r = rates(O) || (force ? EPIC_RATE : null); if (!r || !O.paid.owed) return; const s = O.paid.owed; O.paid.owed = 0;
  const per = r.xp*s/Math.max(1, O.party.length); for (const n of O.party){ const h = g.heroes[n]; if (h) gainXp(h, n, Math.round(per)); }
  const gold = Math.round(r.gold*s); if (gold > 0) earn(g, gold, 'quests');
  const rn = Math.round(r.renown*s); if (rn > 0) g.realm.renown = (g.realm.renown || 0) + rn;
  O.paid.sXp = (O.paid.sXp || 0) + per*O.party.length; O.paid.sGold = (O.paid.sGold || 0) + gold; O.paid.sRenown = (O.paid.sRenown || 0) + rn; }

/* ------------------------------------------------------------------ leaving for now, and the end */
function epicLeft(g){ const E = fixEpics(g), O = E.on, P = EPICS[O.id]; payOwed(g, O, true);
  E.left[O.id] = {stage: O.haven >= 0 ? O.haven : 0, haven: O.haven, havenAt: O.havenAt, way: O.way.slice(), remember: Object.assign({}, O.remember), day: dayNo(g)};
  E.on = null; const T = g.realm.trip;
  g.realm.trip = {phase: 'home', place: P.from, party: T.party, carry: T.carry || [], arrived: g.clock || 0, restUntil: (g.clock || 0) + 2*HOUR, readyAt: (g.clock || 0) + 3*HOUR, why: `rests in ${trailheadName(P.from)}, back from ${P.name} for now`};
  feed(g, `The Company walks back out of ${P.name} to ${trailheadName(P.from)}. The way to ${O.havenAt || 'the furthest haven'} is known: TAKE IT ON again in the quest book to go back in.`); }
function epicEnd(g){ const E = fixEpics(g), O = E.on, P = EPICS[O.id], Rw = P.rewards || {}; payOwed(g, O, true);
  noteBack(g, {names: (O.party || []).filter(n => g.heroes[n]), from: 'epic', since: O.t0});      // (for the talk, iq-m5-202)
  E.done[O.id] = dayNo(g); E.walked[O.id] = true; E.on = null; E.lit[O.id] = (O.lit || 0);
  const lines = [];
  if (O.slain && Rw.trophy){ g.trophies = g.trophies || []; if (!g.trophies.some(t => t.site === 'epic:' + O.id)) g.trophies.push({site: 'epic:' + O.id, name: Rw.trophy, grade: P.grade, day: dayNo(g), fam: (P.fams || [])[0], look: 'fam:' + ((P.fams || [])[0] || 'beast')}); lines.push(Rw.trophy.replace(/^The /, 'the ') + ' for the trophy hall'); }
  if (Rw.curio){ E.kit.keep = (E.kit.keep || []).concat([{name: Rw.curio, epic: O.id, day: dayNo(g)}]); lines.push(Rw.curio.replace(/^A /, 'a ')); }
  if (Rw.mat){ g.mats = g.mats || {}; g.mats[Rw.mat] = (g.mats[Rw.mat] || 0) + 4; lines.push('skyiron for the forge'); }
  for (const pid of Rw.regard || []){ const L = g.life && g.life.places && g.life.places[pid]; if (L) L.regard = Math.min(100, (L.regard || 0) + 8); }
  if ((Rw.regard || []).length) lines.push(`the thanks of ${listOf(Rw.regard.map(trailheadName))}`);
  const T = g.realm.trip;
  g.realm.trip = {phase: 'home', place: P.to, party: T.party, carry: T.carry || [], arrived: g.clock || 0, restUntil: (g.clock || 0) + 4*HOUR, readyAt: (g.clock || 0) + 8*HOUR, why: `rests in ${trailheadName(P.to)} after ${P.name}`};
  feed(g, `${P.name} is done: the Company comes out at ${trailheadName(P.to)}${O.fled ? ', the stone-eater left behind in the dark' : ''}. It brings back ${listOf(lines) || 'the tale'}.`, {good: true}); }

/* ------------------------------------------------------------------ holding while the player is elsewhere */
/* going to another place's view (the hall, the realm map, a town) pauses the epic (the design: "with a banner to go
   back, so nothing is missed"); the clock goes on for the rest of the realm, the epic's own segment waits: its start
   moves on with the clock. main.js calls this every frame with what it shows */
export function epicShift(g, watching, dclock){ const O = epicOn(g); if (!O) return; O.held = !watching;
  if (!watching && dclock > 0 && O.cur){ if (O.cur.k === 'scene' || O.cur.k === 'card') O.cur.at += dclock; if (O.cur.k === 'rest') O.cur.until += dclock; } }

/* ------------------------------------------------------------------ the view's questions */
/* the scene the view replays now: {e: {scene: {o, time}}, at} like a road scene */
export function epicSceneNow(g){ const O = epicOn(g); if (!O || !O.cur) return null; const C = O.cur;
  if (C.k === 'scene') return {e: {scene: {o: C.o, time: C.time}, epic: true}, at: Math.min(C.time, (g.clock || 0) - C.at), epic: true};
  if ((C.k === 'card' || C.k === 'rest') && O.last) return {e: {scene: {o: O.last.o, time: O.last.time}, epic: true}, at: O.last.time, epic: true};      // (a card or a rest over the scene it follows)
  return null; }
export const epicCard = g => { const O = epicOn(g); return O && O.cur && O.cur.k === 'card' && !O.cur.answer ? O.cur : null; };
export function stageNow(g){ const O = epicOn(g); if (!O) return null; const P = EPICS[O.id], S = P.stages[Math.max(0, O.si)]; return S ? {name: S.name, k: S.k, word: stageWord(S.k), epic: P.name} : null; }
/* the realm map's point for the Company on the epic: along the line from the trailhead to where it comes out, by the
   stages walked (underground, only the gates are drawn) */
export function epicPt(g){ const O = epicOn(g); if (!O) return null; const P = EPICS[O.id], K = O.id === 'karrow' && WORLD.KARROW, a = K ? K.west : placeNode(P.from), b = K ? K.east : placeNode(P.to); if (!a || !b) return null;      // (under the mountain: between its two gates)
  const f = Math.max(0, Math.min(1, (O.si + .5)/Math.max(1, P.stages.length))); return [a[0] + (b[0] - a[0])*f, a[1] + (b[1] - a[1])*f]; }
const placeNode = id => { const k = 'c_' + id; return NODES[k] || NODES['v_' + id] || null; };
/* THE WAY SO FAR: only what has been walked; the companions and the kit; never what is left */
export function wayList(g, id){ const E = fixEpics(g), O = E.on && E.on.id === id ? E.on : null, L = E.left[id];
  return (O ? O.way : L ? L.way : []).slice(); }
/* the quest book's entry for each epic heard of (sim/questlog.js questLog) */
export function epicEntries(g){ const E = fixEpics(g), out = [];
  for (const id of EPIC_IDS){ const P = EPICS[id]; if (!P.built) continue; const heard = !!E.said[id] || epicHeard(g, id), done = !!E.done[id];
    if (!heard && !done) continue;
    const on = E.on && E.on.id === id, going = E.go && E.go.id === id, left = !!E.left[id], why = done || on ? [] : epicReady(g, id);
    const state = done ? 'done' : on || going ? 'inhand' : left ? 'accepted' : 'offered';
    const now = done ? `Done, ${dayNo(g) - E.done[id] < 2 ? 'just now' : 'and remembered'}.` : on ? `On the way: ${(stageNow(g) || {}).name || 'under way'}.` : going ? `The Company makes for ${trailheadName(P.from)} to set out.` : left ? `Left for now at ${E.left[id].havenAt || 'the trailhead'}: TAKE IT ON to go back in.` : why.length ? `Not yet: ${why[0]}.` : 'Osric thinks the Company is ready. TAKE IT ON when you are.';
    out.push({key: 'epic:' + id, src: 'epic', kind: 'AN EPIC JOURNEY', tip: 'epic', main: false, title: P.name, state, tracked: on || going, need: now, now,
      where: trailheadName(P.from), why: P.what, target: null, by: 'you', canDrop: false, story: P.say,
      giver: {id: 'epic:' + id, name: P.giver.name, role: P.giver.role, place: P.giver.place, placeName: trailheadName(P.giver.place), runs: null, feel: null},
      say: P.say, needs: epicNeeds(g, id), terms: epicTerms(id), due: {none: P.season ? 'Only in its season.' : 'No set day: it waits for the guild.'},
      beats: wayList(g, id).map(w => ({date: '', text: w.name + ': ' + w.words})), ahead: null, ask: null, epic: id, ready: !why.length, why}); }
  return out; }
function epicNeeds(g, id){ const P = EPICS[id]; return [`Grade ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][P.grade]} danger, for a Company of level ${P.level} and over.`, `Sets out from ${trailheadName(P.from)} and comes out at ${trailheadName(P.to)}.`,
  'Several sittings to watch; it saves at every stage, and it waits while you are away.', `Kit bought at the trailhead: ${(P.kit || []).map(k => KIT[k].name).join(', ')}.`]; }
function epicTerms(id){ const Rw = EPICS[id].rewards || {}, out = ['gold, experience and renown as a hard contract pays']; if (Rw.trophy) out.push(Rw.trophy.replace(/^The /, 'the ')); if (Rw.curio) out.push(Rw.curio.replace(/^A /, 'a ')); if (Rw.mat) out.push('skyiron for the forge');
  if (Rw.regard) out.push(`the thanks of ${listOf(Rw.regard.map(trailheadName))}`); out.push('perhaps a relic lead'); return out; }

/* ------------------------------------------------------------------ the scenes: the director (E2) */
/* the epic's own people and beasts in its scenes (the dungeon's families at the mouth of a hall, a cat on the ledges):
   added to the scenes' foes once, from the families the monster builder has (sim/monsters.js), else their nearest kin */
function ensureFoes(){ if (SCENE_FOE.e_lightless) return; const F = MON.FAMILIES || {}, has = f => !!F[f];
  const mk = (fam, look, role, el, name, hp, dmg, alt) => ({mon: {fam: has(fam) ? fam : alt[0], look: has(fam) ? look : alt[1], role, el}, hp, dmg, name});
  SCENE_FOE.e_lightless = mk('lightless', 'pale', 'skirmisher', 'physical', 'Lightless hunter', 3.4, 1.25, ['gloom', 'gloom']);
  SCENE_FOE.e_guardian = {mon: {fam: 'construct', look: 'golem', role: 'brute', el: 'physical'}, hp: 4.2, dmg: 1.3, name: 'Iron guardian'};
  SCENE_FOE.e_cat = mk('crag', 'snowcat', 'skirmisher', 'physical', 'Snow cat', 3, 1.2, ['beast', 'wolf']);
  SCENE_FOE.e_drowned = {mon: {fam: 'drowned', look: 'drowned', role: 'brute', el: 'physical'}, hp: 3.2, dmg: 1.15, name: 'Drowned miner'}; }
const B = (...a) => a;
/* what can happen on a trek's leg, by its country: short pieces of beats the director lays along the way, each with
   its weight and what it needs (a fight's foes). Lines are said by whoever the cast word picks (sim/run.js sceneWho);
   kept short and in the heroes' own voices (the language engine's natural talk). */
const TREK_EV = {
  snow: [
    {k: 'view', w: 3, beats: [B('say', 'hero', ['Look back. You can see the whole valley.', 'Hrimgard\'s smoke, way down there.', 'That\'s the pass. Small from up here.']), B('wait', 2), B('say', 'other', ['Don\'t look down, they said.', 'Worth the climb.', 'Keep moving or we\'ll freeze to it.'])]},
    {k: 'wild', w: 3, npcs: [{look: 'bear', at: 'north', big: .7, tint: '#e8eef4'}], beats: [B('say', 'hero', ['Tracks. Fresh ones.', 'Something white moved, up on the rocks.']), B('npc', 0, 'south'), B('say', 'other', ['Let it go. It\'s only hungry.', 'Easy. Let it pass.'])]},
    {k: 'mule', w: 2, npcs: [{look: 'horse', at: 'set', name: 'A pack mule', big: .8, tint: '#8a7258'}], beats: [B('say', 'other', ['The mule won\'t go another step.', 'Come on, you stubborn beast.']), B('act', 'hero', 'lift', 3), B('say', 'lead', ['Take what it carries. It goes back down from here.', 'Let it rest, then on.'])]},
    {k: 'cold', w: 3, beats: [B('say', 'other', ['I can\'t feel my fingers.', 'This wind goes straight through the furs.']), B('act', 'all', 'warm', 3), B('say', 'lead', ['Keep close. Share the warmth.', 'Hoods up. Keep walking.'])]},
    {k: 'cross', w: 2, beats: [B('say', 'lead', ['Ice on the step. One at a time.', 'Rope up here. It\'s slick.']), B('act', 'hero', 'lift', 3), B('fx', 'rocks', 'north'), B('say', 'other', ['That was close.', 'Steady... and over.'])]},
    {k: 'fight', w: 2, foes: [{kind: 'e_cat', n: 2, at: 'north'}], beats: [B('say', 'hero', ['On the ledge! Cats!', 'Above us!']), B('fight', {flee: .5}), B('say', 'other', ['They\'ll not try that twice.', 'Everyone still on their feet?'])]},
    {k: 'tale', w: 2, beats: [B('say', 'lead', ['The miners say the kings carved this stair by hand.', 'They brought the ore down this way once. All of it.']), B('say', 'other', ['And now nobody comes up.', 'Hard to believe anyone lived up here.'])]}],
  under: [
    {k: 'lamp', w: 3, beats: [B('say', 'hero', ['A lamp niche. There\'s oil left in it.', 'Hold the light up. Carvings.']), B('act', 'hero', 'rummage', 3), B('fx', 'candle', 'north'), B('say', 'other', ['One more lamp lit.', 'The dark backs off a little.'])]},
    {k: 'sound', w: 3, beats: [B('say', 'other', ['Quiet. Did you hear that?', 'Something\'s moving below us.']), B('wait', 3), B('say', 'lead', ['Keep the lanterns up. They hate the light.', 'Soft steps. Don\'t give it a reason.'])]},
    {k: 'drip', w: 2, beats: [B('say', 'hero', ['Water, all the way down.', 'Mind the edge. It drops away.']), B('fx', 'dust', 'mid'), B('say', 'other', ['How deep do you think it goes?', 'Don\'t answer that.'])]},
    {k: 'fight', w: 2, foes: [{kind: 'e_lightless', n: 3, at: 'cover'}], beats: [B('say', 'hero', ['They\'re here! In the dark!', 'Lights up! Now!']), B('fight', {flee: .5}), B('say', 'other', ['They ran from the lanterns.', 'Keep the light high.'])]},
    {k: 'hunters', w: 2, npcs: [{look: 'tf_man_b', at: 'set', name: 'A treasure hunter'}, {look: 'tf_man_c', at: 'set', name: 'A treasure hunter'}], beats: [B('say', 'npc0', ['Lamps! Thank the stone. We thought you were them.', 'Easy. We\'re only after what the kings left.']), B('say', 'lead', ['Keep your lights high and your voices low.', 'Go back while you still can.']), B('say', 'npc1', ['Same to you. The deep\'s no place to linger.', 'We\'ll take our chances.']), B('npc', 0, 'start'), B('npc', 1, 'start')]},
    {k: 'tale', w: 2, beats: [B('say', 'lead', ['Gunnhild said the kings dug after skyiron.', 'Every hall bigger than the last.']), B('say', 'other', ['Too deep, in the end.', 'And then they sealed it and left.'])]}],
  ash: [
    {k: 'view', w: 3, beats: [B('say', 'hero', ['Daylight. Real daylight.', 'Smoke on the hills. That\'s Cinderhold.']), B('act', 'all', 'look', 2), B('say', 'other', ['My eyes. Give me a moment.', 'I never thought I\'d miss the sun.'])]},
    {k: 'ash', w: 2, beats: [B('fx', 'ash', 'north'), B('say', 'other', ['Ash on the wind.', 'You can taste the forges from here.'])]},
    {k: 'tale', w: 2, beats: [B('say', 'lead', ['Down the hill and we\'re done.', 'Gunnhild owes us a drink.']), B('say', 'other', ['Several.', 'The road under the mountain. We walked it.'])]}]};
TREK_EV.fells = TREK_EV.snow; TREK_EV.weald = TREK_EV.ash; TREK_EV.road = TREK_EV.ash;
/* a trek's leg: walk, one or two things happen, walk on; the director keeps any stretch with nothing in it under
   EPIC_TUNE.dull (a walk across a scene's map is well under it), and never sets the same thing twice running */
export function trekLeg(seed, country, i, prev){ const r = rng(hashSeed('trekleg', seed, i)), L = TREK_EV[country] || TREK_EV.road, beats = [B('walk', 'mid')], foes = [], npcs = [];
  const pick = (no) => { const pool = L.filter(e => !no.includes(e.k)); let t = pool.reduce((a, e) => a + e.w, 0)*r(); for (const e of pool){ t -= e.w; if (t <= 0) return e; } return pool[0]; };
  const used = prev ? [prev] : [], n = 1 + (r() < .55 ? 1 : 0);
  for (let k = 0; k < n; k++){ const e = pick(used); if (!e) break; used.push(e.k); if (e.foes) for (const f of e.foes) foes.push(Object.assign({}, f)); const off = npcs.length;
    for (const q of e.npcs || []) npcs.push(Object.assign({}, q));
    for (const b of e.beats) beats.push(b[0] === 'npc' ? [b[0], b[1] + off, b[2]] : b.slice());
    if (k + 1 < n) beats.push(B('walk', 'north')); }
  beats.push(B('walk', 'end'));
  return {beats: {any: beats}, foes, npcs, kinds: used.slice(prev ? 1 : 0)}; }
/* the set pieces, havens and the walks in and out: their beats (the puzzle worked by the hero best at it, sim/puzzles.js
   trekPuzzle, its plain-English dice said aloud) */
function setBeats(g, O, S, r){ const P = EPICS[O.id], party = O.party.map(n => ({name: n, cls: g.heroes[n].cls, lv: g.heroes[n].lv, traits: g.heroes[n].traits || []}));
  let pz = null; if (S.puzzle && PZM.trekPuzzle){ try { pz = PZM.trekPuzzle(S.puzzle, party, r); } catch (e) { pz = null; } }
  if (!pz){ const best = party[Math.floor(r()*party.length)] || party[0]; pz = {solved: r() < .8, by: best ? best.name : null, say: 'SPOTTED IT', cost: 0, hurt: []}; }
  const by = pz.by || O.party[0], intro = {door: [B('walk', 'set'), B('say', 'lead', 'The Door of Marks. Gunnhild said it would be here.'), B('say', 'hero', 'Lamp-script. The miners\' own marks.')],
    pillars: [B('walk', 'mid'), B('say', 'hero', 'Our light doesn\'t even reach the roof.'), B('say', 'lead', 'Gears. The light-wells. Open them.')],
    bellows: [B('walk', 'mid'), B('say', 'hero', 'The great bellows. If we can turn the wheel...'), B('say', 'lead', 'Then the forges light. Let\'s see.')]}[S.piece] || [B('walk', 'mid')];
  const work = [B('act', 'hero', 'rummage', 4), B('say', 'hero', pz.say || (pz.solved ? 'Got it!' : 'It won\'t give.'))];
  const after = pz.solved ? {door: [B('fx', 'rocks', 'set'), B('say', 'other', 'It\'s opening. Feel that cold.'), B('walk', 'end')], pillars: [B('fx', 'candle', 'north'), B('fx', 'candle', 'south'), B('say', 'other', 'Daylight. Down here.'), B('walk', 'end')], bellows: [B('fx', 'fire', 'mid'), B('say', 'other', 'The forges! They\'re glowing!'), B('walk', 'end')]}[S.piece] || [B('walk', 'end')]
    : [B('fx', 'rocks', 'mid'), B('say', 'lead', 'Wrong. Back, back!'), B('wait', 2), B('act', 'hero', 'rummage', 4), B('say', 'hero', 'There. The long way, but it gives.'), B('walk', 'end')];
  return {beats: [...intro, ...work, ...after], by, pz}; }
function havenBeats(S){ const K = S.keeper; return K ? [B('walk', 'mid'), B('say', 'npc0', 'Come in, come in. Mind the lamps.'), B('say', 'lead', 'We\'re grateful. Truly.'), B('act', 'cleric', 'bandage', 3), B('act', 'all', 'warm', 4), B('say', 'npc0', 'Rest. The dark will keep.')]
  : [B('walk', 'mid'), B('say', 'lead', 'We rest here. It\'s as safe as anywhere down here.'), B('act', 'cleric', 'bandage', 3), B('act', 'all', 'warm', 4), B('say', 'other', 'Warm, for once.')]; }
export function sceneOpts(g, O, N){
  ensureFoes();
  const P = EPICS[O.id], S = P.stages[O.si] || P.stages[P.stages.length - 1], r = rng(hashSeed(O.seed, 'scene', O.si, N.kind, N.i || 0, O.try, O.seq)), names = O.party.filter(n => g.heroes[n]);
  const party = partyOf(g, names), level = Math.max(1, Math.round(party.reduce((a, p) => a + p.lv, 0)/Math.max(1, party.length)));
  const map = S.map || (S.country === 'under' ? 'gallery' : 'pass'), land = S.land || (S.country === 'under' ? {terrain: 'under', region: 'frostspine', open: false} : {terrain: 'peaks', region: 'frostspine'});
  let spec = null, foes = [], npcs = [], title = S.name, kinds = [];
  if (N.kind === 'leg'){ const L = trekLeg(O.seed + O.si*31 + O.try, S.country || 'road', N.i, O.lastEv); spec = {beats: L.beats, map}; foes = L.foes; npcs = L.npcs; kinds = L.kinds; O.lastEv = L.kinds[L.kinds.length - 1]; }
  else if (N.kind === 'set'){ const X = setBeats(g, O, S, r); spec = {beats: {any: X.beats}, map}; O.puz = (O.puz || []).concat([{stage: S.id, kind: S.puzzle, solved: X.pz.solved, by: X.by}]);
    if (!X.pz.solved && X.pz.cost) O.cost = (O.cost || 0) + X.pz.cost; }
  else if (N.kind === 'haven'){ spec = {beats: {any: havenBeats(S)}, map}; if (S.keeper) npcs = [{look: S.keeper.look || 'tf_man_d', at: 'set', name: S.keeper.name}];
    if (S.piece === 'bellows'){ const X = setBeats(g, O, Object.assign({}, S, {puzzle: 'cagelift'}), r); spec.beats.any = X.beats.slice(0, -1).concat([B('say', 'hero', 'Iron. Moving. The guardians!'), B('fight', {flee: .7}), B('say', 'lead', 'Down. All of them. Now we rest.')]); foes = [{kind: 'e_guardian', n: 2, at: 'north'}]; } }
  else if (N.kind === 'walkout') spec = {beats: {any: [B('say', 'lead', 'Enough for now. Back the way we came.'), B('walk', 'start')]}, map};
  else if (N.kind === 'walkin') spec = {beats: {any: [B('say', 'lead', 'We know this way. Straight on to the haven.'), B('walk', 'end')]}, map};
  else if (N.kind === 'turnback') spec = {beats: {any: [B('say', 'lead', 'We turn back and fill the packs. No shame in it.'), B('walk', 'start')]}, map};
  else if (N.kind === 'carried') spec = {beats: {any: [B('wait', 2), B('say', 'npc0', 'Easy now. You\'re safe. We found you.'), B('act', 'npc0', 'bandage', 3)]}, map};
  else if (N.kind === 'after') spec = {beats: {any: [B('walk', 'mid'), B('say', 'lead', ['Breathe. Count heads.', 'Everyone here? Good.', 'On, when you\'re ready.']), B('act', 'cleric', 'bandage', 2), B('say', 'other', ['Still in one piece.', 'Lamps up. Let\'s keep moving.', 'Quiet, now. Listen.'])]}, map};
  else if (N.kind === 'approach') spec = {beats: {any: [B('walk', 'mid'), B('fx', 'rocks', 'north'), B('say', 'hero', 'Dust. Falling from the roof.'), B('wait', 2), B('fx', 'rocks', 'set'), B('say', 'lead', 'The lamps are swinging. Something big is coming up.')]}, map};
  else if (N.kind === 'flee') spec = {beats: {any: [B('say', 'lead', 'Run! For the stair!'), B('fx', 'rocks', 'mid'), B('walk', 'end'), B('fx', 'rocks', 'start'), B('say', 'other', 'Everyone? Everyone here?')]}, map};
  if (N.kind === 'carried') npcs = [{look: (P.stages[O.haven] || {}).keeper ? P.stages[O.haven].keeper.look : 'tf_man_d', at: 'set', name: (P.stages[O.haven] || {}).keeper ? P.stages[O.haven].keeper.name : 'A treasure hunter'}];
  const hpStart = N.kind === 'carried' ? Object.fromEntries(names.map(n => [n, .4])) : Object.assign({}, O.hp || {});
  return {seed: hashSeed('epicscene', O.seed, O.si, N.kind, N.i || 0, O.try, O.seq) >>> 0, id: 'epic:' + O.id + ':' + S.id + ':' + N.kind, map, land, level, party, hpStart,
    luck: 1, branch: null, grade: P.grade, night: false, charter: g.charter ? {care: g.charter.care, edicts: (g.charter.edicts || []).slice()} : null,
    kit: kitOf(P, S), foes, npcs, vars: {hero: N.kind === 'set' ? (setHero(O) || names[0]) : names[Math.floor(r()*names.length)] || names[0]}, spec, title: S.name.toUpperCase(), sub: P.name, kinds}; }
/* the kit as the view draws it on the heroes (view/epickit.js): furs in the snow and the high country, rope, the lantern underground */
const kitOf = (P, S) => { const has = k => (P.kit || []).includes(k), c = S.country; return {fur: has('furs') && (c === 'snow' || c === 'fells'), rope: has('rope'), lantern: has('lantern') && c === 'under'}; };
const setHero = O => { const p = (O.puz || [])[O.puz ? O.puz.length - 1 : 0]; return p ? p.by : null; };

/* ------------------------------------------------------------------ checks (the policing and the continuity engine) */
export function epicFaults(g){ const E = (g.realm || {}).epics, out = []; if (!E) return out; const T = g.realm.trip;
  if (E.on && (!T || (T.phase !== 'epic'))) out.push('an epic is on but the Company\'s trip is not');
  if (T && T.phase === 'epic' && !E.on) out.push('the Company is on an epic that is not on');
  if (E.on){ const O = E.on, P = EPICS[O.id]; if (!P) out.push('an epic that does not exist'); if (O.cur && O.cur.k === 'scene' && !(O.cur.time > 0)) out.push('a scene with no length');
    for (const b of BUDGETS) if (!(O.bud[b] >= 0 && O.bud[b] <= 1)) out.push(`a budget out of bounds: ${b}`);
    for (const n of O.party) if (!g.heroes[n]) out.push(`${n} is on the epic but no longer of the guild`); }
  return out; }
export { CHARTER };

/* ------------------------------------------------------------------ the tips (view/tips.js addTips), each with its HOW */
const ET = (title, what, forWhat, how, page) => ({title, what, forWhat, how, page: page || 'epics'});
export const EPIC_TIPS = {
  epic: ET('An epic journey', 'A long quest played as one journey: walking stages, havens to rest at, grand dungeon stretches, set pieces and a great foe at the end. It is the Company\'s alone, and you watch it from the first step to the last.', 'One-of-a-kind rewards, trophies, new routes across the map, and a tale the guild keeps.', 'It waits in the quest book as AN EPIC JOURNEY once the Company nears its level. Osric asks on a card when it is ready: TAKE IT ON, and the Company goes to the trailhead, buys its kit and sets out while you watch.'),
  epicAsk: ET('Take it on, or not yet', 'Osric thinks the Company is ready for an epic journey: its level against the journey\'s, its gear fit to fight, everyone fit and together, the hall safe, the season right.', 'Your yes is the only thing that begins one.', 'TAKE IT ON on the card or in the quest book sends the Company to the trailhead. NOT YET: he asks again in a week or so. The Charter\'s EPIC JOURNEYS switch can stop him asking.'),
  epicsCharter: ET('Epic journeys and the Charter', 'Whether Osric suggests an epic journey on a card when the Company is ready (ASK ME), or never (NEVER SUGGEST).', 'Fewer cards, if you would rather choose them in the quest book.', 'Tap it on the Charter, under EPIC JOURNEYS. Either way only your yes begins one.'),
  'epicsCharter:ask': ET('Ask me', 'Osric asks you on a card when the Company is ready for an epic journey.', 'You hear of each one when it suits the Company.', 'Tap it on the Charter, under EPIC JOURNEYS.'),
  'epicsCharter:never': ET('Never suggest', 'Osric never asks. The journeys wait in the quest book.', 'No cards about them.', 'Tap it on the Charter, under EPIC JOURNEYS; TAKE IT ON in the quest book when you want one.'),
  epicStage: ET('The stage', 'Where the Company is on its journey: a trek, a haven, the deep (a stretch of grand dungeon), a set piece, or the great foe at the end. Nothing says how much is left.', 'Each stage ends at a good place to stop, saved.', 'Watch under COMPANY; tap the line for THE WAY SO FAR.'),
  'epicBudget:warm': ET('Warmth', 'How warm the Company is: furs and fires against the snow and the cold deep, said in words (plenty, enough, getting low, running low).', 'Running low, the Company turns back to its haven, or under a Bold Charter presses on at a cost.', 'Furs are bought at the trailhead; every haven fills it again.'),
  'epicBudget:light': ET('Light', 'Lantern oil and the lamps relit along the way: underground, light comes only from what is carried or relit. The Lightless shy from it.', 'Running low, the Company turns back to its haven, or under a Bold Charter presses on at a cost.', 'Lanterns and oil are bought at the trailhead; every hall won relights some lamps, and every haven fills it.'),
  'epicBudget:food': ET('Food', 'What is left in the packs.', 'Running low, the Company turns back to its haven, or under a Bold Charter presses on at a cost.', 'Dried food is bought at the trailhead; every haven fills the packs.'),
  epicBudget: ET('The budgets', 'Warmth, light and food on an epic journey, each said in words.', 'The Company does the sensible thing when one runs low: back to a haven, or on at a cost under a Bold Charter.', 'The kit bought at the trailhead fills them; havens fill them again.'),
  epicStop: ET('A good place to stop', 'The end of a stage: the game is saved here. At a haven the wounded are mended and the packs filled.', 'Stop for the day here, or go on.', 'CONTINUE goes on. At a haven, LEAVE FOR NOW walks the Company back out to the trailhead; the way to the haven stays known, and TAKE IT ON in the quest book goes back in. The card waits a little for you, then the Charter\'s call goes on.'),
  epicLair: ET('The great foe', 'The journey\'s master, built at its own size with its own moves. Before it the Company stands at the door: go in and fight, or fall back.', 'It is the journey\'s trophy and its hardest fight.', 'GO IN or FALL BACK on the card; the Steward\'s call by the Charter is marked and taken if you do not answer. Beaten, the Company is carried back to its haven and may try again: the foe remembers them.'),
  epicWay: ET('The way so far', 'A hand-drawn route of only what the Company has walked on its journey, the stages passed by name, who is with it, its kit and its budgets. Never what is left.', 'To see how far the Company has come.', 'Tap THE WAY SO FAR under the epic\'s scene, or the stage line under the header.'),
  epicWaits: ET('The journey waits', 'While you look at another place (the hall, the map, a town) the epic waits for you, so nothing is missed. The rest of the realm goes on.', 'Nothing of the journey is played without you.', 'Tap BACK TO IT, or COMPANY in the tab bar, to go back to it. Sheets over the journey let it play on behind them.'),
  epicHaven: ET('A haven', 'A safe place on the journey: the wounded mend, the packs are filled and the game is saved. If the whole party goes down, those who live there carry it back to the last haven.', 'Where the Company rests, and where it can leave for now.', 'Reached as the journey goes on; LEAVE FOR NOW on a haven\'s card walks back out, and the way in to it stays known.'),
  epicCompany: ET('Who goes', 'The founders always go; seats five and six are yours as ever. Nobody joins mid-journey: nobody could reach them there.', 'Fights and some stretches grow to fit a Company of five or six.', 'Fill the Company\'s seats on the Company sheet before you take a journey on.'),
  epicKit: ET('The kit', 'What the Company buys at the trailhead for the journey: lanterns and oil, rope, food, furs, ice axes, goggles, as it needs. Drawn on the heroes and carried in the pack.', 'It fills the warmth, light and food it sets out with.', 'Bought on its own at the trailhead from the guild\'s gold, booked in the ledger as purchases. With too little gold it sets out with less.')};
