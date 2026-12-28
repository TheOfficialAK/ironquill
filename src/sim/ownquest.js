/* Each hero's own quest (R9, A2 and A3; docs/designs/ascension-design.html section 3, decision 5A): the door to
   Ascension I. Worked out once, the day the hero reaches 100 (h.asc.q), from the save as it stands, so the same hero
   always gets the same quest: a thread from their past (sim/newtalk.js pastOf: home, who taught them, why they came;
   a scar, a fear, their closest friend), a far-northern ending by thread and calling, a master of its own from the
   monster builder. Played as a short epic by the epic engine (sim/epic.js: kind 'own', registered here per hero), the
   Company walking it with the hero; begun by your yes on Osric's card or in the quest book, A HERO'S OWN. A hero
   outside the Company (a squad's) has theirs taken by their squad and settled by the odds, told in the feed, as squads'
   contracts are (never watched: the user, 14 Nov). The founders' four are written by hand (FOUNDER_OWN). Every quest's
   words are private (counts and kinds only in reports), as the camp's happenings are. */
import { EPICS, EPIC_IDS, fixEpics } from './epic.js';
import { OWN } from './ownhook.js';
import { pastOf, PAST_TABLES } from './newtalk.js';
import { NORTH_SET } from './northdungeons.js';
import { hashSeed, rng } from './rng.js';
import { dayNo, mythicTop, rankIndex } from './realm.js';
import { dateOf } from './calendar.js';
import { towerOpen, FOOT_ID } from './unending.js';
import { WAYS, bandAt } from './climb.js';

/* the homes in sim/newtalk.js's HOME, as places (Nowhere: Greywater) */
const HOME_PLACE = ['millbrook', 'saltmere', 'thornby', 'fenwick', 'cinderhold', 'highmoor', 'gullhaven', 'coldwater', 'reedmarsh', 'ashby', 'town', 'town'];
const HOME_LAND = {millbrook: 'vellmarch', town: 'vellmarch', saltmere: 'heartland', thornby: 'heartland', highmoor: 'heartland', gullhaven: 'heartland', fenwick: 'gloamfen', reedmarsh: 'gloamfen', cinderhold: 'cinder', ashby: 'cinder', coldwater: 'frostspine'};
const TERRAIN = {vellmarch: 'plains', heartland: 'plains', gloamfen: 'marsh', cinder: 'ash', frostspine: 'peaks', downs: 'plains'};
/* where a quest may end (the north design's Hoarfast and Skerry Coast): the town at its door, the country's look, words */
export const ENDS = {
  rimesealed: {to: 'frostwold', region: 'hoarfast', country: 'rime', terrain: 'peaks', name: 'the Rime-sealed City', epithet: 'of the Rime-sealed City'},
  longnight: {to: 'steinholt', region: 'hoarfast', country: 'snow', terrain: 'peaks', name: 'the Long Night Barrows', epithet: 'who kept the Long Night'},
  calvinghalls: {to: 'houndsgarth', region: 'hoarfast', country: 'snow', terrain: 'peaks', name: 'the Calving Halls', epithet: 'of the Calving Ice'},
  oldfrostwold: {to: 'frostwold', region: 'hoarfast', country: 'rime', terrain: 'peaks', name: 'Old Frostwold', epithet: 'who lit the old fire'},
  hungerhowe: {to: 'houndsgarth', region: 'hoarfast', country: 'snow', terrain: 'peaks', name: 'the Hungerhowe', epithet: 'Jarl-breaker'},
  wreckskerry: {to: 'skerryholm', region: 'skerry', country: 'snow', terrain: 'hills', name: 'Wreck Skerry', epithet: 'of the Outer Skerry'},
  stavechurch: {to: 'skerryholm', region: 'skerry', country: 'snow', terrain: 'hills', name: 'the Drowned Stave Church', epithet: 'who rang the drowned bell'},
  finwifehall: {to: 'selsound', region: 'skerry', country: 'snow', terrain: 'hills', name: 'the Finwife\'s Hall', epithet: 'of the Lowest Ebb'},
  harrekhowe: {to: 'whalesend', region: 'skerry', country: 'snow', terrain: 'hills', name: 'the Ship-howe of Harrek', epithet: 'of the Whale Head'}};
const LEAN = {mage: ['rimesealed', 'oldfrostwold'], warlock: ['oldfrostwold', 'rimesealed'], paladin: ['longnight', 'stavechurch'], cleric: ['stavechurch', 'longnight'],
  ranger: ['calvinghalls', 'wreckskerry'], rogue: ['wreckskerry', 'calvinghalls'], knight: ['hungerhowe', 'harrekhowe'], berserker: ['harrekhowe', 'hungerhowe'], bard: ['finwifehall', 'stavechurch']};
export const THREADS = ['teacher', 'home', 'debt', 'scar', 'fear', 'friend'];
const PUZZLE = {teacher: 'singing', home: 'cairns', debt: 'cairns', scar: 'roots', fear: 'icecross', friend: 'singing'};

/* the quest's seed, drawn once from the hero (h.asc.q): thread, home, ending, friend, scar, fear */
export function drawQuest(g, n){ const h = g.heroes[n], r = rng(hashSeed('ownquest', n, (g.realm && g.realm.seed) || 0));
  const past = pastOf({name: n, cls: h.cls}), hi = PAST_TABLES.HOME.findIndex(x => x[0] === past.home), home = HOME_PLACE[hi >= 0 ? hi : 10];
  const friend = closest(g, n), scar = (h.scars || [])[0] || null, fear = (h.earned || {}).fear || null;
  const can = THREADS.filter(t => t === 'teacher' || t === 'home' || (t === 'debt' && /owed|debt|last guild/i.test(past.why)) || (t === 'scar' && scar) || (t === 'fear' && fear) || (t === 'friend' && friend));
  const thread = can[Math.floor(r()*can.length)], L = LEAN[h.cls] || ['hungerhowe', 'wreckskerry'], end = r() < .7 ? L[0] : r() < .6 ? L[1] : Object.keys(ENDS)[Math.floor(r()*9)];
  return {thread, home, end, friend, scar, fear, day: dayNo(g)}; }
function closest(g, n){ let best = null, bv = .25;
  for (const [k, v] of Object.entries(g.bonds || {})){ const P = k.split('|'); if (!P.includes(n)) continue; const o = P[0] === n ? P[1] : P[0], x = typeof v === 'number' ? v : (v && v.v) || 0; if (g.heroes[o] && x > bv){ bv = x; best = o; } }
  return best; }

/* the words, by thread (private): each stage's line in THE WAY SO FAR, the hero's ask on Osric's card */
const W = {
  teacher: {say: 'The one who taught me left a last lesson I never learned. I think I know where it ends now: far in the north. Will the Company come?', find: 'Among the old things of the one who taught {hero}, a page that points north.', keeper: 'an old friend of {hero}\'s teacher', master: ['the Unlesson', 'the Last Lesson']},
  home: {say: 'Something has followed me since {home}. I mean to end it where it began, far north. Come with me?', find: 'In {home}, the old story told again, and a trail that runs north.', keeper: 'kin of {hero} in {home}', master: ['the Thing from Home', 'the Old Shadow']},
  debt: {say: 'I owe a debt that was never mine to owe. The one who holds it waits in the north. I would like you there when I pay it.', find: 'The debt\'s ledger, and the name at the bottom of it.', keeper: 'the one who kept the ledger', master: ['the Debt-holder', 'the Creditor in the Ice']},
  scar: {say: 'I carry a scar from a thing that should not have lived. Its kin are in the north. I want to finish it.', find: 'Spoor like the thing that marked {hero}, leading north.', keeper: 'a hunter who knew the first one', master: ['the Scar\'s Mother', 'the Elder of its Kind']},
  fear: {say: 'There is a thing I am afraid of, and it lives in the north. I would rather face it than carry it.', find: 'Every road {hero} has avoided, all running the same way north.', keeper: 'a hermit who lives with the same fear', master: ['the Shape of the Fear', 'What Waits Below']},
  friend: {say: '{friend} and I swore an oath once, over a fire, that we would see the end of the world together. It is time.', find: 'The oath\'s old token, and {friend} grinning at it.', keeper: 'a skald who knows the oath\'s song', master: ['the Oathbreaker', 'the Hollow Witness']}};
const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (_, k) => v[k] != null ? v[k] : k);

/* the founders' four, by hand: their own past as their talk already tells it (private) */
export const FOUNDER_OWN = {
  Brann: {thread: 'teacher', home: 'highmoor', end: 'longnight', say: 'The old paladin who taught me went north to keep a vigil and never came home. He would have been at the Long Night Barrows. I have never asked you for anything, any of you. I am asking now.', find: 'In the Highmoor temple\'s cellar, his last letter, unopened in forty years, and a map of the Barrows.', keeper: 'the temple\'s oldest sister, who knew him', master: ['the Vigil-breaker', 'what stood the vigil after him'], epithet: 'who kept the Long Night'},
  Wren: {thread: 'home', home: 'thornby', end: 'calvinghalls', say: 'My grandfather tracked a white hart north the winter before he died. He said it led somewhere nobody had walked. I want to finish his trail.', find: 'His old hunting book, and the last page drawn in a shaking hand: the hart, and the ice.', keeper: 'the gamekeeper who walked with him once', master: ['the White Hart\'s Keeper', 'the thing the hart fled from'], epithet: 'who finished the trail'},
  Odrin: {thread: 'teacher', home: 'highmoor', end: 'rimesealed', say: 'The college threw me out for asking about a city under the ice. I was right. I would like very much to be proven right, in person, with friends.', find: 'The college\'s sealed shelf, opened at last: a treatise on the Rime-sealed City, half of it missing.', keeper: 'the librarian who once hid Odrin\'s notes', master: ['the Frozen Archon', 'the city\'s last scholar'], epithet: 'who read the ice'},
  Brynja: {thread: 'fear', home: 'coldwater', end: 'hungerhowe', say: 'There is one thing I have never fought, because I was a child when it came and I ran. It still walks on the tundra. I am done running.', find: 'Her aunt\'s house in the hills, and the scratches on the door that never healed.', keeper: 'her aunt, older now, and not surprised', master: ['the Hunger that Walked', 'the thing from the door'], epithet: 'who stopped running'}};

/* AS4: beyond the Hoarfast. A thread that ends in the Hoarfast leads past it in the Long Night: begun at rank S in
   Deepwinter, the last hearth before the end is one of Beyond the Hoarfast's havens (sim/epic.js hoarfast), by thread */
export const BEYOND = {teacher: 'runestone', fear: 'runestone', scar: 'frozenship', home: 'whalebone', debt: 'frozenship', friend: 'whalebone'};
const HAVEN = {whalebone: {name: 'The whalebone shelter', keeper: {name: 'Sif Hroasdottir', look: 'tf_woman_b', what: 'the jarl\'s daughter, who keeps the shelter\'s stove'}, words: 'Out past the Hoarfast in the Long Night by dog-sled, to a shelter of whale ribs and snow blocks, the last warm place before {end}.'},
  runestone: {name: 'The rune-carvers\' last stone', keeper: null, words: 'The rune-carvers\' last stone out on the ice, its letters warning the reader to turn back, and {hero} reading them aloud before the camp is made in its lee.'},
  frozenship: {name: 'The ship in the ice', keeper: null, words: 'A ship frozen into the ice sheet a hundred years ago, its hold dry and its stove still able to burn, the last shelter before {end}.'}};
export const beyondNow = g => rankIndex((g.realm && g.realm.rank) || 'F') >= rankIndex('S') && dateOf(dayNo(g)).name === 'Deepwinter';
/* AS7: mythic endings. Once the mythic grades are open the thread runs past the old ending to a mythic dungeon (the north
   design's Grade IX and X, sim/northdungeons.js), where the quest's last deep and its master are fought at that grade */
export const MYTH = {hoarfast: {teacher: ['starwell', 'worldsedge'], friend: ['skystair', 'worldsedge'], fear: ['heartofice', 'worldsedge'], scar: ['heartofice'], home: ['heartofice'], debt: ['heartofice']},
  skerry: {teacher: ['deepship'], friend: ['deepship'], fear: ['deepship'], scar: ['heartwood'], home: ['deepship'], debt: ['deepship']}};
export const MYTH_AT = {heartofice: {name: 'the Heart of the Ice', grade: 9, level: 97}, worldsedge: {name: 'the World\'s Edge', grade: 10, level: 100}, deepship: {name: 'the Deep Ship', grade: 9, level: 98}, starwell: {name: 'the Starwell', grade: 9, level: 95}, skystair: {name: 'the Sky Stair', grade: 9, level: 94}, heartwood: {name: 'the Heartwood', grade: 9, level: 96}};
export function mythFor(g, end, thread){ const top = mythicTop(g); if (top < 9) return null; const L = ((MYTH[(ENDS[end] || {}).region] || {})[thread]) || null; if (!L) return null;
  return top >= 10 && L[1] ? L[1] : L[0]; }
/* what a quest's ending is now: latched the day it is under way (so the epic's stages never change under it), else as it would be begun today */
function endingOf(g, n, end, thread){ const q = g.heroes[n].asc.q, E = g.realm && g.realm.epics, on = !!(E && E.on && E.on.id === 'own:' + n);
  const beyond = ENDS[end] && ENDS[end].region === 'hoarfast' && beyondNow(g) ? BEYOND[thread] || null : null, myth = mythFor(g, end, thread);
  if (on && q.latch == null) q.latch = {beyond, myth}; return q.latch || {beyond, myth}; }      /* (kept from the day it was begun, through a LEAVE FOR NOW, to its end) */

/* the epic spec of a hero's own quest (deterministic from h.asc.q; the founders' by hand) */
export function ownSpec(g, n){ const h = g.heroes[n], Q = h.asc.q, F = FOUNDER_OWN[n], E = ENDS[(F && F.end) || Q.end], T = W[(F && F.thread) || Q.thread] || W.teacher;
  const home = (F && F.home) || Q.home, hr = HOME_LAND[home] || 'vellmarch', v = {hero: n, home: placeWord(home), friend: Q.friend || 'a friend'}, N = NORTH_SET[(F && F.end) || Q.end] || {};
  const mt = ((F && F.master) || T.master)[hashSeed(n, 'master') % 2], words = s => fill(s, v), thr = (F && F.thread) || Q.thread, X = endingOf(g, n, (F && F.end) || Q.end, thr);
  const HV = X.beyond ? HAVEN[X.beyond] : null, MY = X.myth ? Object.assign({id: X.myth}, MYTH_AT[X.myth], NORTH_SET[X.myth] || {}) : null, MYW = MY ? {kind: MY.set || 'rimeice', set: MY.set || 'rimeice', terrain: 'peaks', region: E.region} : null;
  const south = {terrain: TERRAIN[hr] || 'plains', region: hr}, north = {terrain: E.terrain, region: E.region};
  return {name: `${n}'s Own Road`, kind: 'own', built: true, hero: n, grade: 7, level: 80, season: null,
    giver: {name: n, role: 'of the Company', place: home, look: null}, from: home, to: E.to, fams: (N.fams || ['gaunt', 'rimeborn']).slice(0, 3), set: N.set || 'rimeice',
    where: {kind: N.set || 'rimeice', set: N.set || 'rimeice', terrain: E.terrain, region: E.region}, rescuers: 'northern folk who found them in the snow',
    say: words((F && F.say) || T.say), what: words(`${n}'s own quest: from ${placeWord(home)} north to ${E.name}.`), kit: ['rope', 'food', 'furs'],
    epithet: (F && F.epithet) || E.epithet,
    stages: [
      {id: 'out', k: 'trek', name: `The road from ${placeWord(home)}`, map: 'road', land: south, country: 'road', legs: 3, words: words(`Out of ${placeWord(home)} with ${n} at the front of the file.`)},
      {id: 'find', k: 'set', name: 'The find', map: 'road', land: south, country: 'road', puzzle: PUZZLE[(F && F.thread) || Q.thread] || 'cairns', words: words((F && F.find) || T.find)},
      {id: 'old', k: 'deep', name: 'Where it began', floors: 2, country: 'road', weather: 'draft', set: 'crypt', where: {kind: 'crypt', set: 'crypt', terrain: south.terrain, region: hr}, words: words(`Under ${placeWord(home)}, the old place where it began, and what had come down from the north to wait there.`)},
      {id: 'kin', k: 'haven', name: 'A night among old friends', map: 'road', land: south, country: 'road', keeper: {name: fill((F && F.keeper) || T.keeper, v).replace(/^./, c => c.toUpperCase()), look: 'tf_man_d', what: 'who knew the start of it'}, words: words('A night by an old fire, the story told from its beginning.')},
      {id: 'north', k: 'trek', name: 'The long road north', map: 'pass', land: north, country: E.country, legs: 5, words: words(`North through the passes, ${n} quieter with every mile.`)},
      {id: 'way', k: 'deep', name: `The way to ${E.name}`, floors: 3, country: E.country, weather: 'frost', set: N.set || 'rimeice', where: {kind: N.set || 'rimeice', terrain: E.terrain, region: E.region}, words: words(`Through the old ways that lead to ${E.name}, and what keeps them.`)},
      HV ? {id: 'last', k: 'haven', name: HV.name, map: 'road', land: {terrain: 'peaks', region: 'hoarfast', flora: 'glacier'}, country: 'rime', keeper: HV.keeper, beyond: X.beyond, words: fill(HV.words, Object.assign({}, v, {end: MY ? MY.name : E.name}))}
        : {id: 'last', k: 'haven', name: `The last hearth before ${MY ? MY.name.replace(/^./, c => c.toUpperCase()) : E.name}`, map: 'pass', land: north, country: E.country, keeper: {name: 'A northern host', look: 'tf_man_c', what: 'who keeps the last fire'}, words: words(`The last warm room before ${MY ? MY.name : E.name}.`)},
      MY ? {id: 'deep', k: 'deep', name: MY.name.replace(/^./, c => c.toUpperCase()), floors: 5, grade: MY.grade, level: MY.level, mythic: X.myth, fams: MY.fams, country: E.country, weather: 'frost', set: MYW.set, where: MYW, words: words(`Past ${E.name}, where the thread truly ends: down into ${MY.name}, ${n} leading.`)}
        : {id: 'deep', k: 'deep', name: E.name, floors: 5, country: E.country, weather: 'frost', set: N.set || 'rimeice', where: {kind: N.set || 'rimeice', terrain: E.terrain, region: E.region}, words: words(`Down into ${E.name}, ${n} leading.`)},
      {id: 'master', k: 'master', name: mt.replace(/^./, c => c.toUpperCase()), floors: 1, grade: MY ? MY.grade : undefined, level: MY ? MY.level : undefined, fams: MY ? MY.fams : undefined, country: E.country, weather: 'frost', boss: {fam: (MY && MY.master) || N.master || (N.fams || ['gaunt'])[0], name: mt.replace(/^./, c => c.toUpperCase())},
        lair: {say: `At the heart of it, ${mt}{rem}. ${n} steps to the front.`, in: 'Face it with them.', back: 'Not yet: back to the last hearth.', fled: 'They fall back to the last hearth together.', left: `${mt} still waiting`}, words: words(`${mt.replace(/^./, c => c.toUpperCase())}, faced at last.`)},
      {id: 'home', k: 'trek', name: 'Out into the light', map: 'pass', land: north, country: E.country, legs: 2, words: words(`Out to ${placeWord(E.to)}, ${n} a step lighter.`)}],
    rewards: {curio: `${n}'s keepsake from ${E.name}`, regard: [E.to]}}; }
const placeWord = id => id === 'town' ? 'Greywater' : String(id).replace(/^./, c => c.toUpperCase());

/* every hero at the height of their craft with a quest still to do, registered with the epic engine (on load, through
   fixEpics, and hourly) */
export function registerOwn(g){ for (const [n, h] of Object.entries((g && g.heroes) || {})){ if (!h.asc || h.asc.done) continue;
  if (!h.asc.q) h.asc.q = drawQuest(g, n); const id = 'own:' + n; EPICS[id] = ownSpec(g, n); if (!EPIC_IDS.includes(id)) EPIC_IDS.push(id); }
  for (const [n, h] of Object.entries((g && g.heroes) || {})){ if (!echoDue(h)) continue; const id = 'echo:' + n; EPICS[id] = echoSpec(g, n); if (!EPIC_IDS.includes(id)) EPIC_IDS.push(id); } }
OWN.fill = registerOwn; OWN.done = (g, id) => String(id).startsWith('echo:') ? echoDone(g, id) : ownDone(g, id);

/* the echo at Ascension X (AS8; the design's decision 5A): a hero's own tale comes back for one short last stage inside the
   Unending, once the tower stands and their own quest is done: a floor of the Spire or the Roots, then the quest's master
   returned as an echo. Offered and played as their own quest was (kind 'own', P.echo); outside the Company it is settled
   by the odds. Never offered before the tower rises, never counted. */
export const ECHO = {rank: 10};
const echoDue = h => !!(h && h.asc && h.asc.done && !h.asc.echo && (h.asc.rank || 0) >= ECHO.rank);
export const echoOpen = (g, n) => echoDue(((g && g.heroes) || {})[n]) && towerOpen(g);
export function echoSpec(g, n){ const h = g.heroes[n]; if (!h.asc.q) h.asc.q = drawQuest(g, n); const O = ownSpec(g, n), M = O.stages.find(S => S.k === 'master');
  const way = hashSeed(n, 'echo') % 2 ? 'roots' : 'spire', W = WAYS[way], B = bandAt(way, 1), mt = M.boss.name, name = `The echo of ${mt.replace(/^The /, 'the ')}`;
  return {name: `${n}'s Echo`, kind: 'own', echo: true, built: true, hero: n, grade: 8, level: 90, season: null, giver: O.giver, from: FOOT_ID, to: FOOT_ID, way,
    fams: B.fams.slice(), set: B.set, where: W.where, rescuers: 'the Keepers of the Stair', kit: [], epithet: O.epithet, when: g2 => echoOpen(g2, n),
    say: `Something on the stair knows my name. I thought ${mt.replace(/^The /, 'the ')} was finished. Come up with me one last time?`,
    what: `${n}'s own tale comes back for one last stage, inside the Unending.`,
    stages: [
      {id: 'foot', k: 'haven', name: 'The Foot of the Unending', map: 'road', land: {terrain: 'ash', region: 'ashgate'}, country: W.country, keeper: {name: 'A Keeper of the Stair', look: 'tf_man_c', what: 'who keeps the fire at the Foot'}, words: `A night at the Foot by the Keepers' fire, the stair above lost in the dark.`},
      {id: 'stair', k: 'deep', name: `${W.name} · ${n}'s floor`, floors: 2, country: W.country, set: B.set, where: W.where, fams: B.fams.slice(), words: `Up the stair to a floor that seemed to know ${n}.`},
      {id: 'master', k: 'master', name, floors: 1, country: W.country, set: B.set, where: W.where, boss: {fam: M.boss.fam, name},
        lair: {say: `${name}{rem}, waiting where no stair should be. ${n} steps to the front.`, in: 'Face it with them.', back: 'Not yet: back down to the Foot.', fled: 'They fall back down the stair together.', left: `${name} still waiting on the stair`},
        words: `${name}, faced and finished at last.`}],
    rewards: {curio: `${n}'s echo-stone from the Unending`}}; }
/* the end of the echo: the hero's own tale closed, kept for the talk, the deed and the hero's page */
export function echoDone(g, id){ const n = String(id).replace(/^echo:/, ''), h = g.heroes[n]; if (!h || !h.asc || h.asc.echo) return;
  h.asc.echo = dayNo(g); const R = g.realm; R.feed = R.feed || []; R.feed.push({day: dayNo(g), text: `${n}'s own tale is closed at last, in the Unending.`, good: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
/* the end of a hero's own quest (epic.js epicEnd calls it): Ascended, their epithet kept for Ascension III, the stone */
export function ownDone(g, id){ const n = String(id).replace(/^own:/, ''), h = g.heroes[n], P = EPICS[id]; if (!h || !h.asc) return;
  h.asc.done = dayNo(g); h.asc.epithet = P ? P.epithet : null; const R = g.realm; R.stones = R.stones || [];
  if (!R.stones.some(s => s.name === n)) R.stones.push({name: n, day: dayNo(g), end: (FOUNDER_OWN[n] || {}).end || (h.asc.q || {}).end || null, epithet: h.asc.epithet, myth: ((h.asc.q || {}).latch || {}).myth || null, beyond: ((h.asc.q || {}).latch || {}).beyond || null}); }

/* a hero outside the Company: their squad takes the quest after a week, settled by the odds; never lost, only later */
/* ASC-PLAY (the user, 1 Dec: "for the ascension quests i only care to play out the founders and those in the company,
   the rest should just play out themselves"): only the Company's heroes (the founders, seats 5 and 6) play their quest out
   as an epic, by Osric's card; every other hero (a squad's, one at home, a stand-in) settles theirs on their own by the
   odds, with no card and none of the Company's time, a few days after reaching 100, told in the feed, the quest book and
   the talk. A hero who joins the Company with theirs still open gets the card then; one who leaves the Company with it
   taken on but not begun has it settled at their next rest. Never lost: turned back, they go again later. */
export const OWNQ = {wait: 4, again: 8, odds: .75};
export function squadOwnDay(g, inCompany){ const day = dayNo(g), E = fixEpics(g);
  for (const [n, h] of Object.entries(g.heroes || {})){ if (!h.asc || h.asc.done || inCompany(n)) continue; const q = h.asc.q || (h.asc.q = drawQuest(g, n)), id = 'own:' + n;
    if (E.on && E.on.id === id) continue;      /* (under way already: the epic plays on to its end) */
    if (E.go && E.go.id === id){ E.go = null; q.next = day; }      /* (taken on, then left the Company before setting out: settled now) */
    if (E.ask && E.ask.id === id) E.ask = null;
    if (!E.said[id]) E.said[id] = {heard: day, self: true};
    if (day < (q.next || (h.asc.at + OWNQ.wait))) continue; const Z = ENDS[q.end], win = rng(hashSeed('ownsq', n, day))() < OWNQ.odds;
    const R = g.realm; R.feed = R.feed || [];
    if (win){ ownDone(g, id); E.done[id] = day; R.feed.push({day, text: `${n} comes back from ${Z.name}, their own quest done.`, good: true}); }
    else { q.next = day + OWNQ.again; q.tries = (q.tries || 0) + 1; R.feed.push({day, text: `${n} is turned back short of ${Z.name}. They will go again.`}); } }
  /* the echo at Ascension X, the same way: settled by the odds a few days after the tower stands for them */
  for (const [n, h] of Object.entries(g.heroes || {})){ if (inCompany(n) || !echoOpen(g, n)) continue; const id = 'echo:' + n;
    if (E.on && E.on.id === id) continue; if (E.go && E.go.id === id){ E.go = null; h.asc.echoNext = day; } if (E.ask && E.ask.id === id) E.ask = null;
    if (!h.asc.echoNext){ h.asc.echoNext = day + OWNQ.wait; continue; } if (day < h.asc.echoNext) continue;
    if (rng(hashSeed('echosq', n, day))() < OWNQ.odds){ echoDone(g, id); E.done[id] = day; }
    else { h.asc.echoNext = day + OWNQ.again; const R = g.realm; R.feed = R.feed || []; R.feed.push({day, text: `${n} comes down from the Unending, their echo not yet answered. They will go up again.`}); } } }
/* the policing: every quest's ending real, every one drawn the same twice */
export function ownFaults(g){ const out = []; for (const [n, h] of Object.entries((g && g.heroes) || {})){ const q = h.asc && h.asc.q; if (!q) continue;
  if (!ENDS[q.end]) out.push(`${n}: a quest ending nowhere (${q.end})`); if (!THREADS.includes(q.thread)) out.push(`${n}: a quest with no thread`); } return out; }
export { fixEpics };
