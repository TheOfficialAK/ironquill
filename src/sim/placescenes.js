/* Three scenes to watch (iq-m5-043; the spec docs/m5-places-spec.md, the first batch, part 2, signed off 30 Oct):
   - The deep seam (ch-deep-seam, Cinderhold): heroes take shifts down the seam with the mine captain. A seam meter for
     the town fills shift by shift (g.realm.seam), and at each mark the miners break through: an ore pocket, a geode, an
     old tunnel into a site nearby (a hidden way in, sim/realm.js addHiddenWay), or now and then a breach, a short fight
     with what lives in the deep (the Bestiary). A prop can give way: a few hours' wound.
   - The Long Hunt (hg-long-hunt, Hrimgard): each festival month (sim/places.js FEASTS, on its own cadence until M6's
     seasons) the jarl leads the hold's hunters into the Frostspine after a great beast, built by the monster builder at
     its own size; the Company rides with them. A trophy for the hall, the Bestiary, the hold's thanks and House
     Morrandt's regard; a failed hunt costs time and pride.
   - The King's Lists (hm-kings-lists, Highmoor): the capital's table of sixteen champions (rival guilds' heroes and the
     city's own), g.realm.lists. A bout each visit in the tiltyard against the one a place above (single combat on the
     combat engine); the heralds move the names. Each festival month the top three are crowned before the crowd; first
     place brings the Champion's Laurel for the trophy hall and, once per hero, counts as a deed of legend.
   Each is played on a small map of its own (sim/scene.js 'gallery', 'hunt', 'lists') and settled from its own seed when
   it begins (sim/run.js resolveScene), like a road scene: the view replays it in step with the clock while it lasts, so
   watching changes nothing. The life engine (sim/life.js) starts them as activities and applies what they settle on.
   Nobody is lost: hurts become wounds of a few hours (never grave), and a lost bout costs a place and some pride.
   Seeded and deterministic. */
import { awardNamed } from './renownplay.js';      /* a named epic won by doing (iq-m5-353, the Armoury Plan's G14) */
import { CALLINGS } from './classes.js';
import { rng, hashSeed } from './rng.js';
import { resolveScene } from './run.js';
import { SCENES } from './scene.js';
import { placeById } from './world.js';
import { SITES, siteById, dayNo, gradeOfLevel, HOUR, NODES, addHiddenWay } from './realm.js';
import { rareFor, known, RARE, skillOf } from './skills.js';
import { rollGem } from './forge.js';
import { fixMonsters, settleMonsters } from './monsters.js';
import { fixVault } from './vault.js';
import { addRep } from './houses.js';
import { gemsFound, matsFound } from './pack.js';
import { feastAt, FEASTS } from './places.js';
import { gullBegin, gullDone } from './gullrock.js';      // a day's sail to Gull Rock (iq-m5-189)

/* the knobs (the balance: renown and levels stay on the three-month road; gold about even) */
export const PS_TUNE = {
  seam: {gain: [12, 18], per: 6, mark: 100, prop: .1, kinds: [['ore', 3], ['geode', 2.4], ['tunnel', 1.6], ['breach', 2]]},
  // the Long Hunt (round 6, 31 Oct: "a little tougher"): settled by the odds first (a loss about one hunt in six with the
  // whole Company, more often with fewer), then played on the combat engine as a close fight that ends the same way: the
  // beast at its own strength (beastK) a rung at a time down the ladder for a kill, up it for one that gets away
  // (iq-m5-192: the frost elk the hunt was always meant to bring to bay, drawn at last; the old tusker stood in for it and
  // keeps its name, look and head for a hunt saved under it)
  hunt: {beasts: ['cavebear', 'whitewolf', 'elk'], foeK: 1, beastK: {cavebear: 6.5, whitewolf: 4.4, elk: 6.5, tusker: 6.5}, odds: [.42, .58, .72, .84],
    win: [1, .88, .76, .65, .55, .45, .36, .28], lose: [1.25, 1.6, 2, 2.6, 3.4, 4.5, 6]},
  lists: {size: 16, renownCap: 8, laurel: 1, k: [.7, 1.4], odds: [.66, .022]}};
export const SEAM_FOES = ['burrower', 'tunnelrats', 'delver', 'emberbeetle'];
export const BEAST_NAME = {cavebear: 'the cave bear of the Frostspine', whitewolf: 'the white wolf of the pass', tusker: 'the old tusker of the high woods', elk: 'the frost elk of the Frostspine'};
export const BEAST_LOOK = {cavebear: 'hunt:bear', whitewolf: 'hunt:wolf', tusker: 'hunt:boar', elk: 'hunt:elk'};

/* ------------------------------------------------------------------ the guild's records */
export function fixPS(g){
  const R = g.realm; if (!R) return null;
  if (!R.seam) R.seam = {};
  if (!R.hunt) R.hunt = {n: 0, won: 0, last: null, log: []};
  if (!R.lists) R.lists = {table: null, crowned: [], laurels: 0, renown: {}, day: -1, log: []};
  return R;
}
export const seamOf = (g, place) => { const R = fixPS(g); return R.seam[place] || (R.seam[place] = {m: 0, marks: 0, shifts: 0, finds: []}); };

const lvOf = (g, names) => Math.max(1, Math.round(names.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/Math.max(1, names.length)));
/* a hero as the scene sees them (as sim/events.js stageScenes takes them) */
export function partyOf(g, names){ return names.filter(n => g.heroes[n]).map(n => { const h = g.heroes[n];
  return {name: n, cls: h.cls, lv: h.lv || 1, xp: h.xp || 0, perks: (h.perks || []).slice(), gear: JSON.parse(JSON.stringify(h.gear || {})), traits: (h.traits || []).slice(),
    acumen: h.acumen, mood: h.mood, loadout: (h.loadout || []).slice(), books: Object.assign({}, h.books || {}), sub: h.sub || null, lessons: Object.assign({}, h.lessons || {}), rare: rareFor(g, h)}; }); }
export const charterOf = g => g.charter ? {care: g.charter.care, edicts: (g.charter.edicts || []).slice()} : null;
/* the nearest site to a place the guild has charted (for a hidden way in): its id, or null */
export function siteNearPlace(g, placeId, maxD){
  const P = placeById(placeId); if (!P) return null; const [px, py] = P.x != null ? [P.x, P.y] : NODES[P.node] || [0, 0], R = g.realm; let best = null, bd = maxD || 520;
  for (const s of SITES){ if (s.gone || !R.sites[s.id] || R.sites[s.id].state !== 'charted') continue; const d = Math.hypot(s.x - px, s.y - py); if (d < bd){ bd = d; best = s.id; } }
  return best;
}
/* settle a scene now, from its own seed: the record the life engine keeps while it plays (g.life.scene) */
function settle(g, k, place, H, names, o){
  const run = resolveScene(o), R = run.result;
  return {k, place, H, start: H*HOUR, time: R.time, o, names: names.slice(), res: {hp: R.hp, downed: R.downed, lost: R.lost, duelWon: R.duelWon, slain: R.slain, beasts: R.beasts || [], fought: R.fought}, applied: false, done: []};
}
/* the hurts of a scene as wounds of a few hours (never grave): the downed and the badly hurt */
export function woundOf(res, name){ const f = res.hp[name] == null ? 1 : res.hp[name], down = (res.downed || []).includes(name);
  return down ? 4 + Math.round((1 - f)*2) : f < .35 ? 3 : f < .6 ? 1 : 0; }
/* the Bestiary: what fell in a scene counts like a contract's kills */
function bestiary(g, beasts, feed){ if (!beasts || !beasts.length) return; fixMonsters(g);
  settleMonsters(g, {seed: 0, result: {monsters: {seen: beasts.map(b => b.key), slain: beasts.map(b => Object.assign({rank: 'normal'}, b))}}}, (t, good) => feed(t, good), () => {}); }

/* ------------------------------------------------------------------ the deep seam */
/* a shift begins: how far the meter moves, and what the shift comes to (the branch its scene plays) */
export function seamShift(g, L, place, H, names){
  const S = seamOf(g, place), r = rng(hashSeed('seam', g.realm.seed, place, H)), T = PS_TUNE.seam;
  const gain = names.reduce((a, n) => a + r.int(T.gain[0], T.gain[1]) + (((g.heroes[n] || {}).traits || []).includes('strong') ? 3 : 0), 0) + T.per;
  let branch = 'shift', foe = null;
  if (S.m + gain >= T.mark){ const near = siteNearPlace(g, place); branch = r.weighted(T.kinds.map(([k, w]) => [k, k === 'tunnel' && !near ? 0 : w])); }
  else if (r() < T.prop) branch = 'prop';
  if (branch === 'breach') foe = r.pick(SEAM_FOES);
  const lv = lvOf(g, names), grade = Math.max(1, Math.min(8, gradeOfLevel(lv))), P = placeById(place);
  const site = siteNearPlace(g, place), o = {seed: hashSeed('seamscene', g.realm.seed, place, H), id: 'seam', map: 'gallery', land: {terrain: 'ash', region: (P && P.region) || 'cinder', open: branch === 'tunnel' || branch === 'breach'},
    level: lv, party: partyOf(g, names), luck: 0, branch, grade, night: false, charter: charterOf(g), foes: foe ? [{kind: foe, n: 2 + (names.length >= 3 ? 1 : 0) + (grade >= 4 ? 1 : 0)}] : [], foeK: 1.1,
    npcs: SCENES.seam.npcs(), vars: {hero: names[0], site: site ? siteById(site).name : 'the old workings', dest: P ? P.name : 'Cinderhold'}, title: 'THE DEEP SEAM', sub: `Down the deep seam under ${P ? P.name : 'the town'}`, place};
  const rec = settle(g, 'seam', place, H, names, o); rec.gain = gain; rec.branch = branch; rec.foe = foe; rec.site = site; return rec;
}
/* the shift done, for one of those who worked it: {fx, text, luck}; the shared part (the meter, a find) once */
function seamDone(g, L, sc, name, P, r, feed){
  const S = seamOf(g, sc.place), res = sc.res, w = woundOf(res, name), out = {fx: {gold: .9, xp: .005, mood: -.02, regard: 1}, text: '', luck: 0, done: []}, first = !sc.applied;
  if (w) out.fx.wound = w;
  if (!sc.applied){ sc.applied = true; S.shifts++; S.m = Math.min(PS_TUNE.seam.mark + 40, S.m + sc.gain);
    if (S.m >= PS_TUNE.seam.mark){ S.m -= PS_TUNE.seam.mark; S.marks++; const b = sc.branch, day = dayNo(g);
      if (b === 'ore' || (b === 'tunnel' && !sc.site)){ const mats = {scrap: 8 + r.int(0, 6), dust: 2 + r.int(0, 3), essence: r() < .5 ? 1 : 0}; matsFound(g, mats, `the deep seam of ${P.name}`); sc.found = 'an ore pocket';
        sc.done.push(`The guild's share of the ore pocket: ${mats.scrap} scrap, ${mats.dust} dust${mats.essence ? ' and a little essence' : ''}.`); }
      else if (b === 'geode'){ const gr = gradeOfLevel(lvOf(g, sc.names)), n = 1 + (r() < .35 ? 1 : 0), gems = Array.from({length: n}, () => rollGem(r, gr)); gemsFound(g, gems, `from a geode in the deep seam of ${P.name}`); sc.found = 'a geode';
        sc.done.push(`${n === 1 ? 'A gem' : 'Two gems'} cut from the geode for the guild's sockets.`); }
      else if (b === 'tunnel'){ const way = addHiddenWay(g, sc.site, 'seam:' + sc.place + ':' + S.marks, 'seam'), s = siteById(sc.site); sc.found = 'an old tunnel';
        sc.done.push(way ? `The old tunnel runs towards ${s.name}: a hidden way in that only the guild knows (${way.name}).` : `The old tunnel runs towards ${s.name}, but the guild knows that way in already.`); }
      else if (b === 'breach'){ sc.found = 'a breach'; bestiary(g, res.beasts, feed);
        sc.done.push(res.lost ? 'The breach is walled up behind them; whatever came through is sealed in for now.' : 'What came through is put down, and the breach is timbered shut.'); }
      S.finds.push({day, k: sc.found || b}); if (S.finds.length > 12) S.finds.shift();
      feed(`A breakthrough in the deep seam at ${P.name}: ${sc.found || 'something'}! ${sc.done.join(' ')}`, true); } }
  const T = {shift: '{hero} takes a shift down the deep seam of {place} with the mine captain; the seam meter creeps on.',
    prop: w ? 'A prop gives way in the deep seam of {place}; {hero} is dug out by the miners, coughing and bruised.' : 'A prop gives way in the deep seam of {place}; the miners and {hero} get clear just in time.',
    ore: 'The deep seam of {place} breaks into an ore pocket on {hero}\'s shift, rich from wall to wall.', geode: 'On {hero}\'s shift the deep seam of {place} breaks into a geode, crystal from end to end.',
    tunnel: sc.site ? 'The face falls through on {hero}\'s shift: beyond the deep seam of {place} runs an old tunnel, older than the town.' : 'The deep seam of {place} breaks into an ore pocket on {hero}\'s shift, rich from wall to wall.',
    breach: res.lost ? 'Something breaks through into the deep seam of {place}; {hero} and the miners are driven back up the shaft, and the breach is walled up.' : 'Something breaks through into the deep seam of {place}; {hero} fights it in the dark gallery, and the breach is timbered shut.'};
  out.text = first || sc.branch === 'prop' || sc.branch === 'breach' ? T[sc.branch] || T.shift : '{hero} works the same shift down the deep seam of {place}, and comes up black to the eyebrows.'; out.luck = sc.branch === 'prop' && w ? -1 : ['ore', 'geode', 'tunnel'].includes(sc.branch) || (sc.branch === 'breach' && !res.lost) ? 1 : sc.branch === 'breach' ? -1 : 0;
  if (sc.branch === 'breach' && !res.lost) Object.assign(out.fx, {xp: .012, regard: 3, mood: .04});
  out.done = sc.done.splice(0);
  return out;
}

/* ------------------------------------------------------------------ the Long Hunt */
/* the odds the hunters bring the beast down, by how many of the Company ride (one to four) */
export const huntOdds = n => PS_TUNE.hunt.odds[Math.max(1, Math.min(4, n)) - 1];
export function huntBegin(g, L, place, H, names){
  const T = PS_TUNE.hunt, r = rng(hashSeed('longhunt', g.realm.seed, Math.floor(H/24))), beast = r.pick(T.beasts), lv = lvOf(g, names), grade = Math.max(1, Math.min(8, gradeOfLevel(lv))), P = placeById(place);
  // settled by the odds first (its own die), then a fight shown that ends the same way: the beast a little stronger or
  // weaker each try, from a close fight outwards, so what is watched is what happened (as the King's Lists' bouts)
  const won = rng(hashSeed('longhuntodds', g.realm.seed, H))() < huntOdds(names.length), base = T.foeK*(T.beastK[beast] || 5), ladder = won ? T.win : T.lose;
  let rec = null;
  for (let a = 0; a < ladder.length; a++){
    const o = {seed: hashSeed('huntscene', g.realm.seed, H, a), id: 'longhunt', map: 'hunt', land: {terrain: 'peaks', region: 'frostspine'}, level: lv, party: partyOf(g, names), luck: 0, grade, night: false, charter: charterOf(g),
      foes: [{kind: beast, n: 1, at: 'set'}], foeK: Math.round(base*ladder[a]*100)/100, npcs: SCENES.longhunt.npcs(), vars: {hero: names[0], dest: P ? P.name : 'Hrimgard'}, title: 'THE LONG HUNT', sub: 'Into the Frostspine with the hold\'s hunters', place};
    rec = settle(g, 'longhunt', place, H, names, o); if ((!rec.res.lost && rec.res.slain > 0) === won) break; }
  rec.beast = beast; rec.odds = huntOdds(names.length); return rec;
}
function huntDone(g, L, sc, name, P, r, feed){
  const res = sc.res, won = !res.lost && res.slain > 0, w = woundOf(res, name), H = fixPS(g).hunt, out = {fx: won ? {xp: .02, mood: .12, regard: 5, gold: 1.4, bondAll: .03} : {xp: .008, mood: -.06, regard: 2}, text: '', luck: won ? 1 : -1, done: []};
  if (w) out.fx.wound = w;
  if (!sc.applied){ sc.applied = true; H.n++; const day = dayNo(g), nm = BEAST_NAME[sc.beast];
    if (won){ H.won++; const grade = Math.max(1, Math.min(8, gradeOfLevel(lvOf(g, sc.names))));
      fixVault(g); g.trophies.push({site: 'hunt:' + day, name: `${nm.charAt(0).toUpperCase() + nm.slice(1)}, from the Long Hunt`, grade, day, look: BEAST_LOOK[sc.beast]});
      addRep(g, 'morrandt', 10, 'hunt'); bestiary(g, res.beasts, feed); out.fx.renown = 2; awardNamed(g, 'hunt', name, s => feed(s, true));
      out.done.push(`Its head goes to the hall's trophies; the pelt goes to the furriers of ${P.name}, and House Morrandt hears of it.`); }
    H.last = {day, beast: sc.beast, won}; H.log.push(H.last); if (H.log.length > 8) H.log.shift();
    feed(won ? `The Long Hunt: the Company rides back into ${P.name} with ${nm}.` : `The Long Hunt: ${nm} got away into the rocks, and the Company rides back to ${P.name} with nothing but frostbite.`, won); }
  const nm = BEAST_NAME[sc.beast];
  out.text = won ? `{hero} rides the Long Hunt with the jarl of {place}: tracks in the snow, a night by the fire, and ${nm} brought to bay under the crag and killed.`
    : `{hero} rides the Long Hunt with the jarl of {place}, but ${nm} breaks away into the rocks. Next month, the hunters say.`;
  return out;
}

/* ------------------------------------------------------------------ the King's Lists */
const SIDE = CALLINGS;      // the Lists' champions of every calling (iq-m5-066)
/* the city's own champions: knights of the palace, sworn swords of the houses, the arena's best (named once, kept) */
const CITY_FIRST = ['Aldric', 'Berenice', 'Corwin', 'Daria', 'Edmund', 'Faye', 'Garrick', 'Helena', 'Isolde', 'Jasper', 'Katrin', 'Leopold', 'Merrin', 'Nerys', 'Osric', 'Perrin', 'Rosamund', 'Sigrid', 'Tristan', 'Ulla', 'Valen', 'Wilhelmina'];
const CITY_HOUSE = ['of the Palace', 'of House Varrow', 'of House Ashcombe', 'of House Morrandt', 'of the Arena', 'of the Watch', 'of the Cathedral', 'of the Bridge'];
function cityChampion(g, r, taken){ for (let k = 0; k < 40; k++){ const name = `Ser ${r.pick(CITY_FIRST)} ${r.pick(CITY_HOUSE)}`; if (!taken.some(e => e.name === name)) return {name, guild: null, cls: r.pick(SIDE), lv: 0, city: true}; }
  return {name: `Ser ${CITY_FIRST[taken.length % CITY_FIRST.length]} the Younger`, guild: null, cls: 'knight', lv: 0, city: true}; }
/* the table: built the first time it is wanted, from the best of the realm's guilds and the city's own champions */
export function listsTable(g){
  const R = fixPS(g), Ls = R.lists; if (Ls.table) return Ls.table;
  const r = rng(hashSeed('liststable', g.realm.seed)), out = [];
  const rivals = ((R.rivals && R.rivals.list) || []).filter(q => q.alive).slice().sort((a, b) => (b.renown || 0) - (a.renown || 0) || a.id - b.id);
  for (const q of rivals){ if (out.length >= 10) break; const h = (q.heroes || []).filter(x => x.name).sort((a, b) => b.lv - a.lv)[0]; if (h) out.push({name: h.name, guild: q.id, cls: h.cls, lv: h.lv}); }
  while (out.length < PS_TUNE.lists.size) out.push(cityChampion(g, r, out));
  Ls.table = r.shuffle(out); return Ls.table;
}
export const listsPlace = (g, name) => { const t = listsTable(g); const i = t.findIndex(e => e.us && e.name === name); return i < 0 ? null : i + 1; };
export const placeWord = n => n === 1 ? 'first place' : n === 2 ? 'second place' : n === 3 ? 'third place' : `${['', '', '', '', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth', 'thirteenth', 'fourteenth', 'fifteenth', 'sixteenth'][n] || n + 'th'} place`;
const guildName = (g, e) => e.us ? '«G»' : e.city ? 'the city' : (((g.realm.rivals || {}).list || []).find(q => q.id === e.guild) || {name: 'a guild now gone'}).name;
/* the bout: the hero fights the one a place above (or the last on the board, to get on it) */
export function listsBout(g, L, place, H, name){
  const t = listsTable(g), at = listsPlace(g, name); if (at === 1) return null;      // the champion defends at the crowning, not in a bout
  // the nearest champion above who is not of the guild (a hero never fights a mate for a place)
  let want = at ? at - 1 : PS_TUNE.lists.size; while (want > 1 && t[want - 1].us) want--; if (t[want - 1].us) return null;
  const foeE = t[want - 1], h = g.heroes[name], lv = h.lv || 1, rv = foeE.guild ? ((g.realm.rivals || {}).list || []).find(q => q.id === foeE.guild) : null;
  // the bout is settled as a summary first (the odds: the place at stake, and against a rival guild's hero the levels;
  // a roll of the dice), then played on the combat engine: the bout shown is one that ends the way the dice said (a few
  // seeded tries of the champion's style and strength), so what is watched is what happened
  const r = rng(hashSeed('listsbout', g.realm.seed, H, name)), edge = foeE.lv ? Math.max(-.15, Math.min(.15, (lv - foeE.lv)*.01)) : 0;
  const p = Math.max(.2, Math.min(.8, PS_TUNE.lists.odds[0] - (PS_TUNE.lists.size - want)*PS_TUNE.lists.odds[1] + edge)), won = r() < p;
  const K0 = PS_TUNE.lists.k[0] + (PS_TUNE.lists.size - want)/(PS_TUNE.lists.size - 1)*(PS_TUNE.lists.k[1] - PS_TUNE.lists.k[0]), CLS = [foeE.cls || 'knight', ...SIDE.filter(c => c !== foeE.cls)];
  let o = null, run = null;
  for (let a = 0; a < 16; a++){ const kk = K0*(won ? [1, .8, 1.25, .65, 1.5, .5, 1.8, .4, 2.2, .3, 2.6, .25, .2, .18, .15, .12] : [1, .8, 1.25, .65, 1.5, .5, 1.8, .4, 2.2, .3, 2.6, 3.2, 4, 5, 6.5, 8])[a];
    o = {seed: hashSeed('listsscene', g.realm.seed, H, name, a), id: 'lists', map: 'lists', land: {terrain: 'farm', region: 'heartland'}, level: lv, party: partyOf(g, [name]), luck: 0, grade: Math.max(1, gradeOfLevel(lv)), night: false, charter: charterOf(g),
      foes: [{kind: 'champion', n: 1, at: 'set', cls: CLS[a % CLS.length], name: foeE.name, banner: rv && rv.banner ? rv.banner.cols : null}], duelK: kk, hpStart: !won && a >= 3 ? {[name]: Math.max(.34, 1 - (a - 2)*.09)} : {},      // a hard week behind them: they come to the lists tired
      npcs: SCENES.lists.npcs(), vars: {hero: name, foe: foeE.name, spot: placeWord(want), dest: 'Highmoor'}, title: 'THE KING\'S LISTS', sub: `A bout of the King's Lists, for ${placeWord(want)}`, place};
    run = resolveScene(o); if (!!run.result.duelWon === won) break; }
  const R = run.result, rec = {k: 'lists', place, H, start: H*HOUR, time: R.time, o, names: [name], res: {hp: R.hp, downed: R.downed, lost: R.lost, duelWon: R.duelWon, slain: R.slain, beasts: [], fought: R.fought}, applied: false, done: []};
  rec.want = want; rec.foe = foeE.name; rec.at = at; rec.odds = p; rec.dice = won; return rec;
}
function listsDone(g, L, sc, name, P, r, feed){
  const Ls = fixPS(g).lists, t = listsTable(g), res = sc.res, won = !!res.duelWon, w = woundOf(res, name), out = {fx: won ? {xp: .012, mood: .12} : {xp: .006, mood: -.08}, text: '', luck: won ? 1 : -1, done: []};
  if (w) out.fx.wound = Math.min(3, w);
  if (!sc.applied){ sc.applied = true; const cyc = Math.floor(sc.H/24/28), used = Ls.renown[cyc] || 0, at = listsPlace(g, name);
    const foeI = t.findIndex(e => e.name === sc.foe && !e.us), foeE = foeI >= 0 ? t[foeI] : null;
    if (won){ const me = at ? t[at - 1] : {name, us: true, cls: (g.heroes[name] || {}).cls};
      if (at && foeI >= 0){ t.splice(at - 1, 1); t.splice(foeI, 0, me); } else if (foeI >= 0){ t.splice(foeI, 0, me); t.pop(); }      // into the beaten one's place; those between drop one, the last off the board
      if (used < PS_TUNE.lists.renownCap){ out.fx.renown = 1; Ls.renown[cyc] = used + 1; }
      if (foeE && foeE.guild){ const q = ((g.realm.rivals || {}).list || []).find(z => z.id === foeE.guild); if (q) q.stand = Math.max(-100, (q.stand || 0) - 2); }      // their guild takes it hard
      out.done.push(`The heralds move ${name} up to ${placeWord(foeI + 1)} on the board.`); }
    else if (at && at < t.length){ const below = t[at]; t[at] = t[at - 1]; t[at - 1] = below; out.done.push(`${name} drops to ${placeWord(at + 1)} on the board.`); }
    Ls.log.push({day: dayNo(g), hero: name, foe: sc.foe, won, place: listsPlace(g, name)}); if (Ls.log.length > 12) Ls.log.shift(); }
  out.text = won ? `{hero} fights a bout of the King's Lists in the tiltyard of {place} against ${sc.foe}, and wins it before the crowd.`
    : `{hero} fights a bout of the King's Lists in the tiltyard of {place} against ${sc.foe}, and yields. The crowd cheers them off all the same.`;
  return out;
}
/* each day the heralds move the names: the other champions fight their own bouts (a seeded few), and a guild hero who has
   not defended a place in a week may be challenged off it (hard but fair: never off the board for that) */
export function listsDay(g, day){
  const R = fixPS(g), Ls = R.lists; if (!Ls.table || Ls.day === day) return; Ls.day = day; const t = Ls.table, r = rng(hashSeed('listsday', g.realm.seed, day));
  // a guild that has gone, or a hero who has left the guild: their place passes to a knight of the city
  t.forEach((e, i) => { if ((e.us && !g.heroes[e.name]) || (e.guild && !((R.rivals || {}).list || []).some(q => q.id === e.guild && q.alive))){
    t[i] = cityChampion(g, r, t); } });
  for (let k = 0; k < 2; k++){ const i = r.int(1, t.length - 1); if (t[i].us || t[i - 1].us) continue; if (r() < .45){ const a = t[i]; t[i] = t[i - 1]; t[i - 1] = a; } }
  if (day % 7 === 0) for (let i = 0; i < t.length - 1; i++) if (t[i].us && r() < .3){ const last = (Ls.log.filter(q => q.hero === t[i].name).slice(-1)[0] || {}).day || 0; if (day - last < 7) continue;
    const b = t[i + 1]; t[i + 1] = t[i]; t[i] = b; const R0 = g.realm; R0.feed.push({day: dayNo(g), text: `The King's Lists: ${b.name} of ${guildName(g, b)} beats ${t[i + 1].name} in the tiltyard at Highmoor and takes ${placeWord(i + 1)} on the board.`}); i++; }
}
/* the crowning (each festival month, sim/places.js FEASTS.crowning): the top three are crowned before the crowd. First
   place for a hero of the guild: the Champion's Laurel for the trophy hall and, once per hero, a deed of legend */
export function listsCrown(g, H, feed){
  const Ls = fixPS(g).lists, t = listsTable(g), cyc = Math.floor(H/24/28); if (Ls.crowned.some(c => c.cyc === cyc)) return null;
  const top = t.slice(0, 3).map((e, i) => ({name: e.name, us: !!e.us, guild: guildName(g, e), place: i + 1})), day = dayNo(g);
  Ls.crowned.push({cyc, day, top}); if (Ls.crowned.length > 12) Ls.crowned.shift();
  const ours = top.filter(e => e.us), words = top.map(e => `${e.name} of ${e.guild}`).join(', ');
  if (!ours.length){ feed(`The crowning of the King's Lists at Highmoor: ${words}.`, false); return {top}; }
  const lead = ours[0], h = g.heroes[lead.name], grade = Math.max(1, Math.min(8, gradeOfLevel((h && h.lv) || 1))), n = lead.place === 1 ? 4 : lead.place === 2 ? 2 : 1;
  g.realm.renown = (g.realm.renown || 0) + n*Math.max(1, Math.round(grade/2));
  if (lead.place === 1){ fixVault(g); Ls.laurels++; g.trophies.push({site: 'laurel:' + day, name: `The Champion's Laurel, won by ${lead.name}`, grade, day, look: 'laurel'}); awardNamed(g, 'lists', lead.name, s => feed(s, true));
    if (h){ const D = ((h.rare = h.rare || {}).deeds = h.rare.deeds || {}), was = Object.keys(known(h, g)).filter(id => RARE[h.cls] && RARE[h.cls][id]);
      if (!D.champion) D.champion = day; const now = Object.keys(known(h, g)).filter(id => RARE[h.cls] && RARE[h.cls][id] && !was.includes(id));
      for (const id of now) feed(`${lead.name} has done a deed of legend and learns ${skillOf(id).name}: ${skillOf(id).desc}`, true); } }
  feed(`The crowning of the King's Lists at Highmoor: ${words}. ${lead.place === 1 ? `${lead.name} is Champion of the Lists: the Champion's Laurel goes to the hall.` : `${lead.name} is crowned in ${placeWord(lead.place)}.`}`, true);
  return {top};
}
/* the board as the heralds show it: [{place, name, guild, us, cls}] */
export const listsBoard = g => listsTable(g).map((e, i) => ({place: i + 1, name: e.name, guild: guildName(g, e), us: !!e.us, cls: e.cls}));

/* ------------------------------------------------------------------ the life engine's hooks */
/* a scene begins (the life engine, when its activity is taken up): the record it keeps while it plays, or null */
export function beginScene(g, L, act, place, H, names){
  if (act === 'seam') return seamShift(g, L, place, H, names);
  if (act === 'longhunt') return huntBegin(g, L, place, H, names);
  if (act === 'lists') return listsBout(g, L, place, H, names[0]);
  if (act === 'gullrock') return gullBegin(g, L, place, H, names);
  return null;
}
/* one of those in it finishes: what it comes to for them ({fx, text, luck, done}) */
export function endScene(g, L, sc, name, r, feed){
  const P = placeById(sc.place) || {name: 'the town'};
  if (sc.k === 'seam') return seamDone(g, L, sc, name, P, r, feed);
  if (sc.k === 'longhunt') return huntDone(g, L, sc, name, P, r, feed);
  if (sc.k === 'lists') return listsDone(g, L, sc, name, P, r, feed);
  if (sc.k === 'gullrock') return gullDone(g, L, sc, name, r, feed);
  return null;
}
/* each hour: the crowning when it comes round, the heralds' day */
export function placesHour(g, H, feed){
  fixPS(g); const day = Math.floor(H/24); listsDay(g, day);
  const q = feastAt(g.realm.seed, 'highmoor', H); if (q && q.k === 'crowning' && q.start === H) listsCrown(g, H, feed);
}
/* the seam meter as the pithead's sheet shows it: {frac, marks, last} (a bar, never a count of what is left) */
export const seamMeter = (g, place) => { const S = seamOf(g, place); return {frac: Math.max(0, Math.min(1, S.m/PS_TUNE.seam.mark)), marks: S.marks, last: S.finds[S.finds.length - 1] || null, shifts: S.shifts}; };
export { FEASTS };
