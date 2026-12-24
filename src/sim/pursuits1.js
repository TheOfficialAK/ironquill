/* More to do in every place, the third batch: the lasting places' own (iq-m5-189; sim/pursuits.js dispatches to here;
   the spec docs/m5-places-ideas.json and docs/m5-places-spec.md, signed off in rounds 4 and 5). One function per
   activity, the pattern of sim/pastimes.js:
     threads (Highmoor, the rolls room)        a hero follows one thread through the old rolls over about three visits:
                                              it ends in a hidden way into a dungeon or its master's habits known for the
                                              Company's next contract there (the lair read surer, its first traps marked);
                                              experience, now and then a skill book; it can run cold
     the Beggar King (Highmoor, once a visit)  alms buy his children's eyes for a few weeks: a rival's scouts at the hall
                                              are seen a day sooner (sim/vault.js scout; the raid's odds never change);
                                              news of the Cult and the other guilds, now and then wrong
     the night shore (Saltmere)                by the Charter's temperament the Company helps the Free Traders land (gold,
                                              now and then a cheap passage by ship; caught: a fine and lost standing) or
                                              walks the shore with the customs men (regard, a reward, the Cult's arms
                                              taken: its threat a little lower); each side remembers
     the cutters' marks (Cinderhold)           a lesson a visit towards the Apprentice's, Journeyman's and Master's marks;
                                              with a mark, one of the gems the Company carries is recut a grade finer once
                                              a visit (once a gem; a fee; it can crack). Cheaper than fusing three gems at
                                              the forge, and the better the mark the safer
     Furnace Night (Cinderhold, its feast)     the fire-path walked barefoot: unscathed, the Ember charm; scorched feet
     ice-fishing (Hrimgard, cold mornings)     never in the summer months: fish for the Company's larder on its next contract
     holmgang (Hrimgard, now and then)         a challenge by a hold warrior, more often as the guild's rank grows: won, the
                                              hold's respect and now and then a recruit; lost, pride and a wound
     the knot-cords (Reedmarsh, among friends) a reading a visit: on the Company's next contract in the Gloamfen its first
                                              traps are known before it goes in (the survey's path, sim/run.js)
     low water (Reedmarsh, its feast)          the drowned bell tower's top room: the clapper, a curio, now and then a lead
                                              on a relic, the bell's legend heard; the water back early: soaked, and a
                                              dropped find comes back at the next low water
     the militia (Greywater, front fighters)   drilled over visits, it slackens if left: once steady it fights a Cult   
                                              raid on Greywater with the Company away (sim/changes.js); never the hall's
     the mill wheel (Millbrook, heavy rain)    the flour saved: bread and supplies a tenth cheaper in Greywater and Highmoor
                                              for a few days (sim/services.js priceK, sim/life.js)
     the hedge-laying match, drovers' night (Thornby, feasts)   regard and a billhook; word of northern dungeons charted,
                                              a paid stretch guarding the herds, rustlers settled by the dice
     a thatching bee, the herb-wife (Fenwick)  bonds and regard; a fen tonic that clears a dungeon's fog once (sim/run.js)
     the burners' tale, the cairns (Ashby)     a Cult cell broken up or its threat a little lower, rival news; after a dry,
                                              windy spell the ash roads a little quicker and safer for some days
     the pass log, the last hearth (Coldwater) the Frostspine's roads hold fewer surprises for a few days; a pedlar, a
                                              pilgrim's blessing for the next contract, a rival's hurt hero, a recruit
     the moon tide, egging (Gullhaven)         a curio, salvage, a message in a bottle and its legend; eggs in their season
   Every reward is small and capped; wounds are of an hour or two. Draws only from the stream the life engine passes in, or
   its own seeded ones, so a stay replays exactly. State lives in g.realm.pu, made as it is needed (old saves load). */
import { like, isFront } from './classes.js';
import { rng, hashSeed } from './rng.js';
import { placeById } from './world.js';
import { dayNo, gradeOfLevel, SITES, siteById, NODES, addHiddenWay, chart, weatherAt, rankIndex } from './realm.js';
import { findCurioId } from './curios.js';
import { addRegard, feastAt, feastNext } from './places.js';
import { matsFound, fixPack } from './pack.js';
import { fixLarder, CAMP_CAP } from './campnight.js';
import { costOf, gemName, GEM_TIER } from './forge.js';
import { writ } from './pastimes.js';
import { the } from './words.js';
import { freeRelics, holders, RELICS } from './relics.js';
import { LEGENDS, legendsOf } from './legends.js';
import { touchRival } from './rivals.js';
import { PU_TUNE, regionOfNode, siteRegion, beggarWarn, militiaLv, militiaSteady, militiaTurns, flourK, cairnOn, cairnK, passOn, roadDangerK, leadFor, cordsFor, tonics, placesDepart } from './puhooks.js';
export { PU_TUNE, beggarWarn, militiaLv, militiaSteady, militiaTurns, flourK, cairnOn, cairnK, passOn, roadDangerK, leadFor, cordsFor, tonics, placesDepart };
import { dateOf } from './calendar.js';
import { NORTH_DONE, northCtx, northLines } from './pursuits2.js';      // the trailhead hamlets, Cragfoot and Fernhythe (iq-m5-208)
import { newLines } from './newplaces.js';
import { hamletLines } from './hamlets.js';      // the south's hamlets, Stoneacre and Kellbridge (iq-m5-309)

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const has = (h, t) => !!h && (h.traits || []).includes(t);
const night = H => Math.floor((H - 12)/24);
const PU = g => g.realm.pu || (g.realm.pu = {});
const cycleOf = g => Math.floor((dayNo(g) - 1)/28);
/* the empty stand at Orrinsrest: a relic that another guild holds, a new card each week; the hall itself never holds, gives or
   sells one (24 Dec) */
function emptyStand(g){ const held = holders(g), A = ((g.realm.rivals || {}).list || []).filter(q => q.alive), out = Object.keys(RELICS).filter(id => A.some(q => q.id === held[id])); if (!out.length) return 'for whatever is brought next';
  const id = out[hashSeed('stand', g.realm.seed, Math.floor(dayNo(g)/7)) % out.length]; return `${RELICS[id][0]}, which ${the(A.find(q => q.id === held[id]).name)} hold, and which the keepers would like to see just once`; }
/* renown, at most once a festival month for a thing (key) */
function renownOk(g, key){ const R = PU(g), C = R.ren || (R.ren = {}), c = cycleOf(g); for (const k of Object.keys(C)) if (C[k].c !== c) delete C[k];
  const e = C[key] || (C[key] = {c, n: 0}); if (e.n >= PU_TUNE.renownCap) return false; e.n++; return true; }
/* one shared outcome for a day's or a night's thing, made by the first to take part (as sim/pastimes.js) */
function shared(L, key, day, make){ const S = L.pu || (L.pu = {}); for (const k of Object.keys(S)) if (S[k].day < day - 3) delete S[k]; return S[key] || (S[key] = Object.assign(make(), {day})); }
/* a prize, once, into the Company's pack */
function keep(g, id, place, name, how, done){ const c = findCurioId(g, id, place, name, how); if (c) done.push(`${c.name.replace(/^./, m => m.toUpperCase())} goes in the Company's pack for the cabinet.`); return c; }
/* a hero's first time at a feast (by its start hour) */
const feastKey = (g, place, H) => { const F = feastAt(g.realm.seed, place, H); return F ? F.k + ':' + F.start : null; };
function firstThisFeast(g, L, name, place, H){ const k = feastKey(g, place, H); if (!k) return true; const M = L.puFeast || (L.puFeast = {}); for (const q of Object.keys(M)) if (M[q].h < H - 48) delete M[q];
  const key = k + ':' + name; if (M[key]) return false; M[key] = {h: H}; return true; }
const rivalsAlive = g => ((g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.alive);
const charted = (g, s) => { const st = g.realm.sites[s.id]; return !!(st && st.state === 'charted'); };
const companyLv = (g, X) => { const p = (X && X.party) || []; return p.length ? Math.round(p.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/p.length) : 1; };

/* ------------------------------------------------------------------ threads in the Great Library (hm-reading-room) */
const THREAD_KIND = ['the builders\' rolls of {site}', 'the toll rolls of the Kingsroad dead, and a name in them tied to {site}', 'a mason\'s letters about the sealing of {site}',
  'a lay brother\'s chronicle of what was buried under {site}', 'a bailiff\'s ledgers of carts that went to {site} and never came back', 'an old surveyor\'s notes on the ways into {site}'];
export const threadOf = g => (g.realm.pu || {}).thread || null;
function threadSite(g, X, r){ const lv = companyLv(g, X), gr = gradeOfLevel(lv), pool = SITES.filter(s => !s.gone && !s.dyn && charted(g, s) && Math.abs(s.grade - gr) <= 1);
  const all = pool.length ? pool : SITES.filter(s => !s.gone && !s.dyn && charted(g, s)); return all.length ? r.pick(all) : null; }
function threads(g, L, name, place, H, r, X){
  const T = PU_TUNE.threads, R = PU(g), h = g.heroes[name], done = [];
  let t = R.thread; if (!t || t.hero !== name || !siteById(t.site)){ const s = threadSite(g, X, r); if (!s) return {fx: {xp: .003, mood: .02}, luck: 0, done, text: '{hero} reads in the rolls room of {place} under the lantern; nothing the guild can use yet.'};
    t = R.thread = {hero: name, site: s.id, n: 0, kind: r.int(0, THREAD_KIND.length - 1), stay: null, start: dayNo(g)}; }
  t.stay = L.since; t.n++; const s = siteById(t.site), about = THREAD_KIND[t.kind].replace('{site}', s.name);
  const book = has(h, 'bookish') ? .08 : 0;
  if (t.n >= 2 && r() < T.cold - book){ R.thread = null; (R.threadLog || (R.threadLog = [])).push({day: dayNo(g), hero: name, site: s.id, end: 'cold'}); R.threadLog.splice(0, Math.max(0, R.threadLog.length - 6));
    return {fx: {xp: .004, mood: -.03}, luck: -1, done: ['The thread has run cold.'], text: `{hero} follows ${about} into the rolls room of {place}, and the keeper of the rolls shakes his head: the next roll was burned in the old fire. The thread runs cold.`}; }
  if (t.n < T.visits) return {fx: {xp: .005, mood: .04}, luck: 0, done: [`The keeper of the rolls will have the next roll ready for ${name}'s next visit.`],
    text: `{hero} spends the day in the rolls room of {place} on ${about}; the keeper of the rolls turns up one more roll, and the thread goes on.`};
  // the thread ends: a hidden way in, or how its master fights known for the Company's next contract there
  R.thread = null; const fx = {xp: .008, mood: .1, book: T.book}; let got;
  const way = r() < T.way ? addHiddenWay(g, s.id, 'thread:' + t.start + ':' + name, 'legend') : null;
  if (way){ got = `a hidden way into ${s.name} that only the guild knows: ${way.name}`; done.push(`A hidden way into ${s.name}: ${way.name}.`); }
  else { R.lead = {site: s.id, until: dayNo(g) + T.lead, from: name}; got = `how the master of ${s.name} fights, and where its first traps lie`; done.push(`On the Company's next contract at ${s.name}, its master's ways and its first traps are known.`); }
  (R.threadLog || (R.threadLog = [])).push({day: dayNo(g), hero: name, site: s.id, end: way ? 'way' : 'lead'}); R.threadLog.splice(0, Math.max(0, R.threadLog.length - 6));
  keep(g, 'pz_thread', place, name, `The slip that ended ${name}'s thread in the rolls room of ${X.P.name}`, done);
  X.feed(`In the rolls room of ${X.P.name}, ${name} comes to the end of a thread through ${about}: ${got}.`, true);
  return {fx, luck: 1, done, text: `{hero} comes to the end of the thread in the rolls room of {place}: the last roll the keeper brings is the one that matters.`};
}

/* ------------------------------------------------------------------ the Beggar King (hm-beggar-king) */
const CULT_NEWS = ['hooded men buying lamp oil by the barrel in the Warrens', 'a cart with no marks unloading ash-grey robes at a tannery by the river', 'a preacher of the Ashen Cult talking low in a dyers\' yard after dark', 'strangers asking the way to the old cisterns under the city'];
function beggarKing(g, L, name, place, H, r, X){
  const T = PU_TUNE.beggar, R = PU(g), done = [], cost = Math.round(X.U*T.alms);
  if (g.gold < cost) return {fx: {mood: .02}, luck: 0, done, text: '{hero} sits a while at the Beggar King\'s court in the Warrens of {place}, with nothing to give this time.'};
  X.spend(cost); R.beggar = {until: dayNo(g) + T.days, stay: L.since, day: dayNo(g)}; done.push(`Alms: ${cost} gold. The Beggar King's children will watch the roads to the hall for a few weeks.`);
  const rv = rivalsAlive(g), wrong = r() < T.wrong, q = rv.length ? r.pick(rv) : null;
  const news = r() < .5 || !q ? `the Ashen Cult: ${r.pick(CULT_NEWS)}` : `${q.name}: ${r.pick(['they are hiring cutthroats in the docks', 'their captain was seen drinking with a fence', 'they mean to go deep into the Frostspine before the snows', 'they have been asking who guards the guild\'s hall'])}`;
  R.beggarNews = {day: dayNo(g), text: news, wrong}; X.feed(`The Beggar King of ${X.P.name}'s Warrens has word for the guild of ${news}.`, false);
  if (r() < .12) keep(g, 'pz_alms', place, name, `Given to ${name} by the Beggar King of ${X.P.name}`, done);
  return {fx: {mood: .05, xp: .003, regard: 1}, luck: 0, done, text: '{hero} drops alms in the Beggar King\'s bowl in the Rag Court of {place} and listens till late: the blind old man\'s children see everything.'};
}

/* ------------------------------------------------------------------ the night shore (sm-free-traders) */
export const sidesOf = g => { const R = PU(g); return R.shore || (R.shore = {ft: 0, cu: 0}); };
function freeTrade(g, L, name, place, H, r, X){
  const T = PU_TUNE.trade, S = sidesOf(g), temp = (g.charter || {}).temperament || 'Steady', day = Math.floor(H/24), h = g.heroes[name];
  shared(L, 'shore:' + night(H), day, () => ({by: name}));
  const ft = temp === 'Bold' ? true : temp === 'Careful' ? false : r() < .5, done = [];
  if (ft){ S.ft++; const caught = r() < clamp(T.caught + S.cu*T.mem - (has(h, 'vigilant') ? .05 : 0), .05, T.caughtMax);      // the customs men remember who walked with them, and watch the steps
    if (caught) return {fx: {gold: -2, regard: -3, mood: -.06}, luck: -1, done: ['A fine paid to the customs house, and Saltmere thinks less of the guild.'], text: 'The customs men\'s lanterns come down the shore steps of {place} as {hero} helps the Free Traders land a boat with no lights: caught, fined, and the talk of the quay by morning.'};
    const fx = {gold: 3, mood: .06, xp: .003, book: T.book};
    if (r() < T.ship){ writ(g, 'ship', dayNo(g) + T.shipDays); done.push('The Free Traders\' skipper will carry the guild by ship for nothing for a week.'); }
    if (r() < T.lamp) keep(g, 'pz_darklamp', place, name, `Given to ${name} by the Free Traders of ${X.P.name}`, done);
    return {fx, luck: 1, done, text: '{hero} slips down the shore steps of {place} after dark and helps the Free Traders land a boat with no lights; no questions, and good pay.'}; }
  S.cu++; const fight = r() < T.fight, fx = {gold: 1.2, regard: 3, mood: .04, xp: .004, cult: -1};
  if (fight){ fx.wound = r.int(1, 2); fx.xp = .006; }
  if (r() < T.seal) keep(g, 'pz_customs', place, name, `Given to ${name} by the customs men of ${X.P.name}`, done);
  return {fx, luck: fight ? 0 : 1, done, text: fight ? 'Walking the night shore of {place} with the customs men, {hero} runs into a landing of Cult arms; there is a short, hard fight on the shingle, and the crates go to the customs house.'
    : '{hero} walks the night shore of {place} with the customs men; a boat turns back at the sight of their lanterns, and the crates it leaves on the shingle are full of Cult blades. The customs house pays a reward.'};
}

/* ------------------------------------------------------------------ the cutters' marks (ch-cutters-mark) */
export const MARKS = ['', 'the Apprentice\'s mark', 'the Journeyman\'s mark', 'the Master\'s mark'];
export const cutState = g => { const R = PU(g); return R.cut || (R.cut = {lessons: {}, recut: null}); };
export const markOf = (g, name) => { const n = (cutState(g).lessons[name] || 0), M = PU_TUNE.cut.marks; return n >= M[2] ? 3 : n >= M[1] ? 2 : n >= M[0] ? 1 : 0; };
function cutters(g, L, name, place, H, r, X){
  const T = PU_TUNE.cut, C = cutState(g), done = [], was = markOf(g, name); (C.seen || (C.seen = {}))[name] = L.since;
  if (was < 3) C.lessons[name] = (C.lessons[name] || 0) + 1; const mk = markOf(g, name);
  if (mk > was){ done.push(`${name} earns ${MARKS[mk]} of the cutters' guild.`); if (mk === 3) keep(g, 'pz_mark', place, name, `Given to ${name} with the Master's mark at the Cutters' Hall of ${X.P.name}`, done);
    X.feed(`The cutters' guild of ${X.P.name} gives ${name} ${MARKS[mk]}.`, true); }
  const fx = {xp: .004, mood: .04, regard: 1};
  // one recut a visit, by the best mark in the Company, on a gem the Company carries (once a gem)
  const best = Math.max(0, ...((X.party.length ? X.party : [name]).map(n => markOf(g, n))));
  if (best && C.recut !== L.since){ const P = fixPack(g), cap = best >= 2 ? 2 : 1, cand = P.gems.map(q => q.gem).filter(q => q && !q.recut && q.t < cap).sort((a, b) => b.t - a.t)[0];
    if (cand){ const fee = Math.max(3, Math.round(((costOf(g, 'fuse', cand) || {}).gold || 40)*T.fee));
      if (g.gold >= fee){ C.recut = L.since; X.spend(fee); const was0 = gemName(cand); cand.recut = 1;
        if (r() < T.crack[best - 1]){ done.push(`The ${was0.toLowerCase()} cracks on the wheel: it keeps its grade, and the fee of ${fee} gold is lost.`); return {fx: Object.assign(fx, {mood: -.02}), luck: -1, done, text: '{hero} takes a lesson at the cutters\' benches in {place}, and watches a master recut one of the Company\'s gems on the wheel; a hair\'s breadth too far, and it cracks.'}; }
        cand.t++; done.push(`The ${was0.toLowerCase()} comes off the wheel a ${GEM_TIER[cand.t].toLowerCase()} stone, for ${fee} gold.`);
        return {fx, luck: 1, done, text: '{hero} takes a lesson at the cutters\' benches in {place}, and the masters recut one of the Company\'s gems a grade finer.'}; } } }
  return {fx, luck: 0, done, text: `{hero} spends the day at the cutters' benches in {place}, learning to follow a stone's grain on the wheel${mk ? '' : ' under a master\'s eye'}.`};
}

/* ------------------------------------------------------------------ Furnace Night (ch-furnace-night) */
function furnaceNight(g, L, name, place, H, r, X){
  const T = PU_TUNE.furnace, h = g.heroes[name], done = [];
  if (!firstThisFeast(g, L, name, place, H)) return {fx: {mood: .04, bondAll: .02}, luck: 0, done, text: '{hero} stays by the glowing channel in the square of {place} with a mug of something hot as the iron cools.'};
  if (has(h, 'cautious') && r() < .5) return {fx: {mood: .08, bondAll: .03, regard: 1}, luck: 0, done, text: 'The great furnace of {place} is tapped and iron runs through the square; {hero} counts the bold across the fire-path with the rest of the town, and keeps their boots on.'};
  const p = T.walk + (has(h, 'brave') ? T.brave : 0) + (has(h, 'cautious') ? T.cautious : 0);
  if (r() < p){ keep(g, 'pz_ember', place, name, `Won by ${name} on the fire-path at Furnace Night in ${X.P.name}`, done);
    return {fx: {mood: .12, bondAll: .03, regard: 3}, luck: 1, done, text: 'UNSCATHED! {hero} walks the fire-path barefoot over the cooling slag at Furnace Night in {place} while the whole town counts, and steps off the end without a mark.'}; }
  return {fx: {mood: -.02, bondAll: .02, regard: 2, wound: r.int(1, 2)}, luck: -1, done, text: '{hero} walks the fire-path at Furnace Night in {place} and gets two steps too far: scorched feet, and the town cheers them off it all the same.'};
}

/* ------------------------------------------------------------------ ice-fishing (hg-ice-fishing) */
/* a cold morning on the lake: never in the summer months (Highsun, Haysel, Reaping) */
export const iceSeason = g => dateOf(dayNo(g)).season !== 'summer';
function iceFish(g, L, name, place, H, r, X){
  const T = PU_TUNE.ice, h = g.heroes[name], done = [], day = Math.floor(H/24); (L.puIce || (L.puIce = {}))[name] = day;
  if (r() < T.crack) return {fx: {wound: r.int(1, 2), mood: -.04, regard: 1}, luck: -1, done, text: 'The ice of the lake by {place} cracks under {hero}\'s stool; the hold\'s folk haul them out by the collar, and they spend the morning thawing by the hut\'s fire.'};
  const Ld = fixLarder(g), add = Ld.n < CAMP_CAP.food ? 1 : 0; Ld.n += add;
  if (add) done.push('Fish for the larder: the Company eats it on its next contract.');
  if ((has(h, 'lazy') || has(h, 'cautious')) && r() < T.hook) keep(g, 'pz_icehook', place, name, `Carved for ${name} by an old fisher on the ice at ${X.P.name}`, done);
  return {fx: {mood: .08 + (has(h, 'lazy') || has(h, 'cautious') ? .04 : 0), bondAll: .02, regard: 1}, luck: add ? 1 : 0, done, text: '{hero} sits over a hole in the lake ice at {place} with the hold\'s folk till the sun is up; patience, a pull, and a fish on the ice.'};
}

/* ------------------------------------------------------------------ holmgang (hg-holmgang) */
/* a challenge is called now and then, a little more often as the guild's rank grows: seeded per day */
export const holmDay = (g, day) => (hashSeed('holmgang', g.realm.seed, day) % 1000) < (PU_TUNE.holm.day + PU_TUNE.holm.rank*Math.max(0, rankIndex(g.realm.rank || 'F')))*1000;
function holmgang(g, L, name, place, H, r, X){
  const T = PU_TUNE.holm, h = g.heroes[name], day = Math.floor(H/24), done = []; shared(L, 'holm:' + day, day, () => ({by: name}));
  const p = clamp(T.win + (isFront(h.cls) ? T.front : 0) + (has(h, 'brave') ? T.brave : 0) + (has(h, 'strong') ? T.strong : 0), .3, .8), won = r() < p, R = PU(g);
  R.holm = {day: dayNo(g), hero: name, won};
  if (won){ const fx = {mood: .1, regard: 8, xp: .005}; if (renownOk(g, 'holm')) fx.renown = 1; if (r() < T.recruit) fx.recruit = 1;
    keep(g, 'pz_hazel', place, name, `Given to ${name} by the lawspeaker of ${X.P.name} after a holmgang won`, done);
    X.feed(`Holmgang at ${X.P.name}: a warrior of the hold calls out ${name} of the Company, and ${name} draws first blood inside the hazel poles.`, true);
    return {fx, luck: 1, done, text: 'A warrior of the hold calls {hero} to holmgang at {place}. Inside the hazel poles {hero} draws first blood, and the hold bangs its shields.'}; }
  return {fx: {mood: -.08, regard: 1, wound: r.int(1, 2), xp: .003}, luck: -1, done, text: 'A warrior of the hold calls {hero} to holmgang at {place}, and draws first blood inside the hazel poles; the hold nods, and {hero} walks off with a cut and a red face.'};
}

/* ------------------------------------------------------------------ the knot-cord keepers (rm-knot-cords) */
function knotCords(g, L, name, place, H, r, X){
  const R = PU(g), done = [], had = !!R.cords; R.cords = {day: dayNo(g), stay: L.since, hero: name};
  done.push(had ? 'The elders\' reading still waits for the Company\'s next contract in the Gloamfen.' : 'On the Company\'s next contract in the Gloamfen, its first traps are known before it goes in.');
  keep(g, 'pz_knot', place, name, `Knotted for the guild by the elders of ${X.P.name}`, done);
  return {fx: {xp: .004, mood: .05, regard: 1}, luck: 1, done, text: 'The elders of {place} untie the old cords for {hero} in the knot-cord house and read them out slowly: where the drowned crypts of the fen flood, and which of their doors are false.'};
}

/* ------------------------------------------------------------------ the bell tower at low water (rm-low-water) */
function lowWater(g, L, name, place, H, r, X){
  const R = PU(g), B = R.bell || (R.bell = {dropped: false}), done = [];
  if (!firstThisFeast(g, L, name, place, H)) return {fx: {mood: .04}, luck: 0, done, text: '{hero} sits on the bell boatman\'s landing at {place} and watches the water creep back over the drowned tower.'};
  if (r() < .15){ B.dropped = true; return {fx: {mood: -.03, wound: 1}, luck: -1, done: ['What was dropped in the tower will be fished out at the next low water.'], text: 'The water comes back early into the drowned bell tower at {place}; {hero} scrambles out through the top window soaked to the skin, and what they had found slips back into the dark.'}; }
  const fx = {xp: .005, mood: .08, curio: B.dropped ? 1 : .25};
  if (B.dropped){ B.dropped = false; done.push('The boatman fishes out what was dropped last time.'); }
  keep(g, 'pz_clapper', place, name, `Brought up by ${name} from the drowned bell tower of ${X.P.name}`, done);
  if (LEGENDS['rm-bell'] && X.hearLegend && X.hearLegend(LEGENDS['rm-bell'])) done.push('Words cut in the bell\'s rim tell part of its story: the legend of the bell under Reedmarsh is in the quest book now.');
  if (r() < .06 && freeRelics(g, 'road').length){ const Qn = X.offerKind('relic'); if (Qn) done.push(`A carving in the tower's top room names a relic and where it went: the quest "${Qn.name}" (never certain).`); }
  return {fx, luck: 1, done, text: 'At low water the bell boatman rows {hero} out to the drowned tower of {place}, and in through its top window into a room nobody has stood in for a hundred years.'};
}

/* ------------------------------------------------------------------ the Greywater militia (gw-militia) */
function militia(g, L, name, place, H, r, X){
  const T = PU_TUNE.militia, R = PU(g), was = militiaLv(g), done = [], day = dayNo(g);
  R.militia = {lv: Math.min(T.max, was + (R.militia && R.militia.day === day ? 0 : 1)), day, stay: L.since};
  const lv = R.militia.lv; if (was < T.steady && lv >= T.steady){ done.push('Greywater\'s militia stands steady now: it can beat off a raid on the town while the Company is away, if it is kept drilled.');
    X.feed(`${name} has drilled Greywater's militia into a steady company: pikes level, the watch bell answered.`, true); keep(g, 'pz_pike', place, name, `The militia of ${X.P.name}'s thanks to ${name}`, done); }
  const word = lv >= T.steady ? 'a steady company' : lv >= 3 ? 'something like a company' : 'a rabble';
  return {fx: {xp: .006, regard: 2, mood: .03}, luck: 0, done, text: `{hero} drills Greywater's militia on the green of {place}: shield walls, pikes, the watch bell. They are ${word}.`};
}

/* ------------------------------------------------------------------ the mill wheel in flood (mb-mill-wheel) */
function millWheel(g, L, name, place, H, r, X){
  const T = PU_TUNE.flour, day = Math.floor(H/24), S = shared(L, 'mill:' + day, day, () => ({freed: false})), done = [];
  if (S.freed) return {fx: {mood: .04, regard: 1}, luck: 0, done, text: '{hero} helps the miller of {place} clear the branches out of the millrace now the wheel turns again.'};
  if (r() < T.swept) return {fx: {wound: r.int(1, 2), mood: -.03, regard: 1}, luck: -1, done, text: 'The millrace at {place} takes {hero} off their feet; they come up against the sluice gate soaked and bruised, and the wheel stays jammed for now.'};
  S.freed = true; PU(g).flour = {until: dayNo(g) + T.days, from: name}; done.push('The flour is saved: bread and supplies are a little cheaper in Greywater and Highmoor for a few days.');
  if (r() < .15) keep(g, 'pz_millpeg', place, name, `From the wheel ${name} freed in the flood at ${X.P.name}`, done);
  return {fx: {regard: 3, xp: .003, mood: .07}, luck: 1, done, text: '{hero} wades into the flooded millrace of {place} with a pole and a rope, and the jammed wheel lurches free with a groan: the flour is saved.'};
}

/* ------------------------------------------------------------------ the hedge-laying match (th-hedge-laying) */
function hedgeLay(g, L, name, place, H, r, X){
  const T = PU_TUNE.hedge, h = g.heroes[name], done = [];
  if (!firstThisFeast(g, L, name, place, H)) return {fx: {mood: .04, regard: 1}, luck: 0, done, text: '{hero} walks the hedges of {place} with the judges, and hears every length argued over.'};
  if (r() < T.cut) return {fx: {mood: -.02, regard: 1, wound: 1}, luck: -1, done, text: '{hero} lays a stretch of hedge at the match in {place} and cuts a hand on the billhook; the stretch is judged fair all the same.'};
  if (r() < T.win + (has(h, 'strong') ? T.strong : 0)){ keep(g, 'pz_billhook', place, name, `Won by ${name} at the hedge-laying match in ${X.P.name}`, done);
    return {fx: {mood: .12, regard: 4, xp: .003}, luck: 1, done, text: '{hero} lays the best stretch of hedge at the match in {place}: cut low, laid over, staked and bound. The judges give the guest the prize, and Thornby cheers.'}; }
  return {fx: {mood: .08, regard: 2, xp: .002}, luck: 0, done, text: '{hero} lays a stretch of hedge at the match in {place} with billhook and stakes; the judges call it a fair length for a guest.'};
}

/* ------------------------------------------------------------------ drovers' night (th-drovers-night) */
const NORTH = new Set(['frostspine', 'cinder']);
function drovers(g, L, name, place, H, r, X){
  const T = PU_TUNE.drove, h = g.heroes[name], day = Math.floor(H/24), done = [], Rr = g.realm;
  const S = shared(L, 'drove:' + night(H), day, () => ({told: false, guard: null}));
  if (!firstThisFeast(g, L, name, place, H)) return {fx: {mood: .04}, luck: 0, done, text: '{hero} stands another round for the drovers in the drove yard of {place}.'};
  // the stories, once a night: a northern dungeon charted sooner (as a keeper's rumour, sim/keepertalk.js hearKeeper)
  if (!S.told){ S.told = true; const s = SITES.filter(q => !q.gone && !q.dyn && NORTH.has(siteRegion(q)) && !charted(g, q) && q.grade <= rankIndex(Rr.rank || 'F') + 3).sort((a, b) => a.grade - b.grade)[0];
    if (s){ if (!Rr.sites[s.id]) Rr.sites[s.id] = {state: 'rumour', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0}; chart(g);
      done.push(`${s.name} is on the realm map now${charted(g, s) ? '' : ', as a rumour'}.`); X.feed(`The drovers in ${X.P.name} tell of ${s.name} in the north; it goes on the guild's map.`, true);
      return {fx: {mood: .06, xp: .003, regard: 1}, luck: 1, done, text: 'In the drove yard of {place} the drovers tell {hero} of the north: a place in the hills where the herds will not graze, and a door in the rock.'}; } }
  // the paid stretch guarding the herds, settled by the dice
  if (!S.guard && r() < T.guard){ S.guard = name;
    if (r() < T.rustlers){ const beat = r() < T.beat + (isFront(h.cls) ? .1 : 0) + (like(h.cls, ['ranger']) ? .05 : 0);
      if (beat) keep(g, 'pz_drover', place, name, `Given to ${name} by a drover of ${X.P.name} whose herd ${name} guarded`, done);
      return beat ? {fx: {gold: 3, xp: .006, mood: .06, regard: 2}, luck: 1, done, text: 'Rustlers come out of a wood on the road north of {place} while {hero} guards the drovers\' herd; {hero} drives them off, and the drovers pay double.'}
        : {fx: {gold: 1, xp: .004, mood: -.04, wound: 2}, luck: -1, done, text: 'Rustlers come out of a wood on the road north of {place} while {hero} guards the drovers\' herd and get away with a few head; {hero} comes back bruised, paid for the stretch and no more.'}; }
    if (r() < .2) keep(g, 'pz_drover', place, name, `Given to ${name} by a drover of ${X.P.name} whose herd ${name} guarded`, done);
    return {fx: {gold: 2, xp: .003, mood: .03, regard: 1}, luck: 0, done, text: '{hero} walks a stretch of the road north of {place} beside the drovers\' herd and comes back paid; not a rustler in sight.'}; }
  return {fx: {mood: .07, bondAll: .02, regard: 1}, luck: 0, done, text: '{hero} drinks with the drovers in the drove yard of {place}, and hears how the Frostspine passes stand this year.'};
}

/* ------------------------------------------------------------------ a thatching bee (fw-thatching-bee) */
export const beeDay = (g, day) => hashSeed('thatchbee', g.realm.seed, day) % 1000 < PU_TUNE.bee.day*1000;
function thatchBee(g, L, name, place, H, r, X){
  const h = g.heroes[name], done = [];
  if (r() < PU_TUNE.bee.fall) return {fx: {wound: r.int(1, 2), mood: -.02, regard: 1, bondAll: .02}, luck: -1, done, text: '{hero} slips off the ladder at the thatching bee in {place} with a bundle of reed in their arms; bruised, and laughed at kindly over supper.'};
  if (r() < .12 + (has(h, 'strong') || has(h, 'cheerful') ? .1 : 0)) keep(g, 'pz_thatch', place, name, `Plaited for ${name} at a thatching bee in ${X.P.name}`, done);
  return {fx: {mood: .08 + (has(h, 'cheerful') ? .03 : 0), bondAll: .03, regard: 2 + (has(h, 'strong') ? 1 : 0)}, luck: 0, done, text: '{hero} passes bundles of reed up the ladder at the thatching bee in {place} until the roof is done by sundown, and sits down to the supper in the reed store with the whole village.'};
}

/* ------------------------------------------------------------------ the herb-wife's round (fw-herb-wife) */
/* fen tonics the Company carries: one clears the eyes once in a dungeon's fog (sim/trip.js placesDepart, sim/run.js) */
function herbRound(g, L, name, place, H, r, X){
  const R = PU(g), done = []; (L.puHerb || (L.puHerb = {}))[name] = L.since;
  const got = (R.tonic || 0) < PU_TUNE.herb.carry ? 1 : 0; R.tonic = (R.tonic || 0) + got;
  if (got) done.push('A fen tonic for the Company: in a dungeon\'s fog, it clears the eyes once.');
  if (r() < .1) keep(g, 'pz_herbs', place, name, `Made for ${name} by the herb-wife of ${X.P.name}`, done);
  const leech = r() < PU_TUNE.herb.leech;
  return {fx: {xp: .003, regard: 1, mood: leech ? -.01 : .04}, luck: got ? 1 : 0, done, text: leech ? '{hero} carries the herb-wife\'s basket round the fen at dawn above {place}, and comes back with bog myrtle, sundew and three leeches on one leg.'
    : '{hero} carries the herb-wife\'s basket round the fen at dawn above {place}, and learns which of the marsh plants heals and which one only looks like it.'};
}

/* ------------------------------------------------------------------ what the burners see (ab-burners-eyes) */
function burnersTale(g, L, name, place, H, r, X){
  const T = PU_TUNE.burner, R = PU(g), done = [], h = g.heroes[name]; R.burner = {stay: L.since, day: dayNo(g)};
  const rv = rivalsAlive(g); if (rv.length && r() < .6){ const q = r.pick(rv); X.feed(`The burners of ${X.P.name} saw ${q.name}'s people on the woods road at night, ${r.pick(['heading north in a hurry', 'buying charcoal by the cartload', 'with a wounded man on a litter', 'asking the way to the old quarries'])}.`, false); }
  if (r() < T.cell){ const won = r() < T.win + (isFront(h.cls) ? .1 : 0);
    if (won){ const fx = {xp: .007, mood: .08, cult: -3, regard: 2}; if (r() < T.hurt) fx.wound = r.int(1, 2); keep(g, 'pz_burner', place, name, `Given to ${name} by the burners of ${X.P.name}`, done);
      X.feed(`Acting on what the burners of ${X.P.name} saw, ${name} finds a Cult camp in a hollow of the woods and breaks it up.`, true);
      return {fx, luck: 1, done, text: 'The burners of {place} tell {hero} of a camp in a hollow of the woods; {hero} goes to look before dawn, and there is a short fight among the trees before the cultists run.'}; }
    return {fx: {xp: .005, mood: -.03, wound: r.int(1, 2), cult: -1}, luck: -1, done, text: 'The burners of {place} tell {hero} of a camp in a hollow of the woods; {hero} goes to look and finds too many of them, and comes back with a cut and their names.'}; }
  return {fx: {xp: .003, mood: .03, cult: -1, regard: 1}, luck: 0, done, text: '{hero} sits over the clamp with the burners of {place} and hears what they saw in the woods at night: hooded men, carts with no marks. The word goes to the guild.'};
}

/* ------------------------------------------------------------------ the ash-road cairns (ab-ash-cairns) */
/* a dry, windy spell over the Cinder Reach: no rain for the days before, and the wind up (seeded per few days) */
export function ashSpell(g, day){ for (let d = day - 2; d <= day; d++){ const W = weatherAt(g, Math.max(1, d)); if (W.k === 'rain' || W.k === 'storm') return false; }
  return hashSeed('ashwind', g.realm.seed, Math.floor(day/3)) % 3 === 0; }
function cairns(g, L, name, place, H, r, X){
  const R = PU(g), done = []; R.cairnAsk = L.since; R.cairn = {until: dayNo(g) + PU_TUNE.cairn.days, from: name};
  done.push('For some days the ash roads of the Cinder Reach are a little quicker and safer.');
  if (r() < .15) keep(g, 'pz_cairn', place, name, `The top stone of a cairn ${name} raised on the ash road from ${X.P.name}`, done);
  return {fx: {regard: 2, xp: .003, mood: .03}, luck: 1, done, text: '{hero} walks the ash road out of {place} with the carters, raising the cairns the wind knocked down: big stones at the bottom, and a white one on top to catch the eye.'};
}

/* ------------------------------------------------------------------ reading the pass (cw-pass-log) */
function passLog(g, L, name, place, H, r, X){
  const R = PU(g), done = []; R.passStay = L.since;
  if (r() < PU_TUNE.pass.slide) return {fx: {wound: r.int(1, 2), mood: -.03, regard: 1}, luck: -1, done, text: 'A small slide comes off the cornice above the col as {hero} and the pass-keeper of {place} climb to it; they ride it down in a cloud of snow, bruised, and the log says heavy.'};
  const w = r.weighted([['open', 5], ['heavy', 3], ['shut', 1]]); R.pass = {until: dayNo(g) + PU_TUNE.pass.days, log: w, from: name, day: dayNo(g)};
  done.push(`The pass log says ${w}: for a few days the Frostspine's roads hold fewer surprises for the Company.`);
  if (w === 'shut') keep(g, 'pz_passlog', place, name, `The page of ${X.P.name}'s pass log ${name} signed when it warned of a slide`, done);
  return {fx: {regard: 2, xp: .004, mood: .03}, luck: 1, done, text: `{hero} climbs to the col above {place} with the pass-keeper to read the snow; back down, the pass log says ${w}${w === 'shut' ? ', and the coaches go round' : ''}.`};
}

/* ------------------------------------------------------------------ the last hearth (cw-last-hearth) */
export const hearthNight = (g, n) => hashSeed('lasthearth', g.realm.seed, n) % 1000 < PU_TUNE.hearth.night*1000;
function lastHearth(g, L, name, place, H, r, X){
  const T = PU_TUNE.hearth, done = [], n = night(H); shared(L, 'hearth:' + n, Math.floor(H/24), () => ({by: name}));
  const rv = rivalsAlive(g), who = r.weighted([['pedlar', 4], ['pilgrim', 3.5], ['rival', rv.length ? 2.5 : 0]]), fx = {mood: .06, regard: 1};
  if (r() < T.recruit) fx.recruit = 1;
  if (who === 'rival'){ const q = r.pick(rv); touchRival(g, q, T.stand, 'help', `«G» carried one of theirs in off the pass at ${X.P.name}.`); X.feed(`At the pass refuge of ${X.P.name}, ${name} carries in a hurt hero of ${q.name} off the snow. ${q.name} will remember it.`, true);
    return {fx: Object.assign(fx, {mood: .08, xp: .003}), luck: 1, done, text: `Out of the mist above {place} comes a hero of ${q.name}, half frozen and hurt; {hero} carries them in to the fire of the pass refuge and sits up with them till morning.`}; }
  if (who === 'pilgrim'){ PU(g).bless = {day: dayNo(g), place}; done.push('The pilgrim\'s blessing goes with the Company on its next contract.');
    if (r() < .3) keep(g, 'pz_hearth', place, name, `Left by the fire of the pass refuge of ${X.P.name} by a pilgrim ${name} brought in`, done);
    return {fx, luck: 1, done, text: '{hero} brings a pilgrim in off the pass at {place}, frost in her eyebrows, and sits her by the refuge fire; before she sleeps she blesses the Company.'}; }
  fx.draughts = 1; done.push('A draught for the road from the pedlar\'s pack.');
  return {fx, luck: 0, done, text: '{hero} carries a half-frozen pedlar in off the pass at {place} to the refuge fire; when he thaws he insists on paying with a draught from his pack.'};
}

/* ------------------------------------------------------------------ the moon tide (gh-moon-tide) */
function moonTide(g, L, name, place, H, r, X){
  const T = PU_TUNE.tide, done = [];
  if (!firstThisFeast(g, L, name, place, H)) return {fx: {mood: .04}, luck: 0, done, text: '{hero} holds a lantern for the beachcombers on the sands of {place} as the tide turns.'};
  if (r() < T.wet) return {fx: {mood: -.02}, luck: -1, done, text: 'The moon tide turns fast at {place}, and {hero} runs for the shingle with wet boots and nothing in their hands.'};
  const mats = {scrap: r() < .6 ? 1 : 0, dust: r() < .3 ? 1 : 0}; if (mats.scrap || mats.dust){ matsFound(g, mats, `the sands of ${X.P.name}`); done.push(`Salvage for the forge: ${[mats.scrap ? 'iron scrap' : '', mats.dust ? 'arcane dust' : ''].filter(Boolean).join(' and ')}.`); }
  const fx = {mood: .08, gold: .5, curio: T.curio};
  if (r() < T.bottle && keep(g, 'pz_bottle', place, name, `Found by ${name} at the moon tide in ${X.P.name}`, done)){ const P = placeById(place), lg = P ? legendsOf(P, g.realm.seed).find(q => !((g.life || {}).legends || {})[q.id]) : null;
    if (lg && X.hearLegend && X.hearLegend(lg)) done.push(`The message in the bottle tells of ${lg.name.replace(/^The /, 'the ')}: it is in the quest book now.`); }
  return {fx, luck: 1, done, text: 'At the moon tide the sands of {place} lie bare far out, and {hero} goes beachcombing with a lantern among drift timber, bottles and the sea\'s old coins.'};
}

/* ------------------------------------------------------------------ egging on the cliffs (gh-cliff-eggs) */
/* while the gulls nest: from Seedtide to Highsun */
export const eggSeason = g => { const m = dateOf(dayNo(g)).month; return m >= 1 && m <= 3; };
function eggs(g, L, name, place, H, r, X){
  const T = PU_TUNE.eggs, h = g.heroes[name], done = [], ranger = like(h.cls, ['ranger']) > 0; (L.puEgg || (L.puEgg = {}))[name] = Math.floor(H/24);
  if (r() < (ranger ? T.ranger : T.slip)) return {fx: {wound: r.int(1, 2), mood: -.03, regard: 1}, luck: -1, done, text: '{hero} slips on a ledge halfway down the cliffs of {place}; the rope holds, the gulls scream, and they are hauled up grazed and shaking.'};
  if (r() < T.egg) keep(g, 'pz_egg', place, name, `Brought up by ${name} from the cliffs of ${X.P.name}`, done);
  return {fx: {gold: .8, regard: 2, mood: .07 + (ranger ? .03 : 0), xp: .002}, luck: 1, done, text: `LUCKY! {hero} goes down the cliffs of {place} on a rope with the cove's young${ranger ? ', sure-footed as a goat,' : ''} and comes up with a basket of eggs and the gulls at their head.`};
}

/* ------------------------------------------------------------------ the life engine's hooks */
export const PLACES_DONE = {threads, beggarking: beggarKing, freetrade: freeTrade, cutters, furnacenight: furnaceNight, icefish: iceFish, holmgang, knotcords: knotCords, lowwater: lowWater,
  militia, millwheel: millWheel, hedgelay: hedgeLay, drovers, thatchbee: thatchBee, herbround: herbRound, burnerstale: burnersTale, cairns, passlog: passLog, lasthearth: lastHearth, moontide: moonTide, eggs, ...NORTH_DONE};
/* may a hero take part now: the flags the activities' conditions read (c.pu) */
export function placesCtx(g, L, name, place, H){
  const P = placeById(place); if (!P || !g.realm) return {};
  const h = g.heroes[name], R = g.realm.pu || {}, day = Math.floor(H/24), nt = night(H), pu = L.pu || {}, since = L.since;
  const out = {}, other = id => Object.entries(L.acts || {}).some(([n, a]) => n !== name && a && a.id === id && a.until > H);      // (once a visit: not while another of the Company is already at it)
  if (place === 'highmoor'){ const t = R.thread; out.threadOk = (!t || t.hero === name || !g.heroes[t.hero]) && !(t && t.hero === name && t.stay === since) && !other('threads'); out.beggarOk = !(R.beggar && R.beggar.stay === since) && !other('beggarking'); }
  else if (place === 'saltmere') out.tradeOk = !pu['shore:' + nt] && !other('freetrade');
  else if (place === 'cinderhold'){ const C = R.cut; out.cutOk = !(C && C.seen && C.seen[name] === since); }
  else if (place === 'hrimgard'){ out.iceOk = iceSeason(g) && !(L.puIce && L.puIce[name] === day); out.holmOk = holmDay(g, day) && !pu['holm:' + day] && !other('holmgang') && !!h && !(h.injuredUntil > g.clock); }
  else if (place === 'reedmarsh') out.cordOk = !(R.cords && R.cords.stay === since) && !other('knotcords');
  else if (place === 'town') out.militiaOk = !!h && isFront(h.cls) && !(R.militia && R.militia.stay === since);
  else if (place === 'millbrook') out.millOk = !(pu['mill:' + day] && pu['mill:' + day].freed);      // (the strong wade in together)
  else if (place === 'fenwick'){ out.beeOk = beeDay(g, day); out.herbOk = (R.tonic || 0) < PU_TUNE.herb.carry && !(L.puHerb && L.puHerb[name] === since); }
  else if (place === 'ashby'){ out.burnerOk = !(R.burner && R.burner.stay === since) && !other('burnerstale'); out.cairnOk = R.cairnAsk !== since && !cairnOn(g) && !other('cairns') && ashSpell(g, dayNo(g)); }
  else if (place === 'coldwater'){ out.passOk = R.passStay !== since && !other('passlog'); out.hearthOk = hearthNight(g, nt) && !pu['hearth:' + nt] && !other('lasthearth'); }
  else if (place === 'gullhaven') out.eggOk = eggSeason(g) && !(L.puEgg && L.puEgg[name] === day);
  else Object.assign(out, northCtx(g, L, name, place, H));
  return out;
}

/* what a building's sheet says of its own thing (view/lifesheet.js): [{text, col ('gold' | 'faint' | 'cream'), tip}] */
function nextOf(seed, place, H, k){ let h = H; for (let i = 0; i < 4; i++){ const q = feastNext(seed, place, h); if (!q) return null; if (q.k === k) return q; h = q.end; } return null; }
export function placesLines(g, P, svc, H){ if (!P || !g.realm) return []; const out = [], R = g.realm.pu || {}, seed = g.realm.seed, day = dayNo(g);
  const next = (k, what) => { const q = nextOf(seed, P.id, H, k); if (!q) return; const d = Math.max(1, Math.round((q.start - H)/24)); out.push({text: q.start <= H ? `${what.replace(/^./, m => m.toUpperCase())} is on now.` : `${what.replace(/^./, m => m.toUpperCase())}: in ${d} day${d > 1 ? 's' : ''}.`, col: 'gold', tip: 'feast:' + k}); };
  if (svc === 'rollsroom'){ const t = R.thread, s = t && siteById(t.site); if (t && s) out.push({text: `${t.hero} is following a thread to do with ${s.name}.`, col: 'cream', tip: 'sig:hm-reading-room'});
    else out.push({text: 'A bookish hero may take up a thread here; it takes a few visits, and it can run cold.', col: 'faint', tip: 'sig:hm-reading-room'});
    if (R.lead && siteById(R.lead.site) && R.lead.until >= day) out.push({text: `A thread's lead waits for the Company's next contract at ${siteById(R.lead.site).name}.`, col: 'gold', tip: 'threadLead'}); }
  if (svc === 'ragcourt'){ if (R.beggar && R.beggar.until >= day) out.push({text: 'The Beggar King\'s children are watching the roads to the hall.', col: 'gold', tip: 'beggarWatch'}); else out.push({text: 'Once a visit, alms buy what the Warrens have seen.', col: 'faint', tip: 'beggarWatch'});
    if (R.beggarNews) out.push({text: `His last word: ${R.beggarNews.text}.`, col: 'faint'}); }
  if (svc === 'customhouse'){ const S = R.shore; out.push({text: S && (S.ft || S.cu) ? `The Free Traders remember ${S.ft ? 'the guild\'s help' : 'nothing of the guild'}; the customs men ${S.cu ? 'count the guild a friend of the Crown' : 'have not walked with the guild'}.` : 'Which side the Company takes follows the Charter\'s temperament: Bold the Free Traders, Careful the customs men.', col: 'faint', tip: 'nightShore'}); }
  if (svc === 'cuttershall'){ const C = R.cut; for (const n of Object.keys((C && C.lessons) || {})){ const mk = markOf(g, n); if (g.heroes[n]) out.push({text: mk ? `${n} holds ${MARKS[mk]}.` : `${n} is learning at the benches.`, col: mk ? 'gold' : 'cream', tip: 'cutterMark'}); }
    if (!out.length) out.push({text: 'A hero learns towards the cutters\' marks here; with one, a gem the Company carries is recut a grade finer once a visit.', col: 'faint', tip: 'cutterMark'}); }
  if (svc === 'furnacehouse') next('furnace', 'the next Furnace Night');
  if (svc === 'icehut') out.push({text: iceSeason(g) ? 'The lake is frozen: on cold mornings the hold fishes through the ice.' : 'The lake is open water in summer: no ice-fishing until Leaffall.', col: iceSeason(g) ? 'cream' : 'faint', tip: 'sig:hg-ice-fishing'});
  if (svc === 'lawhouse' && R.holm) out.push({text: `Last holmgang: ${R.holm.hero} ${R.holm.won ? 'drew first blood' : 'gave first blood'}.`, col: 'faint', tip: 'sig:hg-holmgang'});
  if (svc === 'cordhouse') out.push(R.cords ? {text: 'The elders\' reading waits for the Company\'s next contract in the Gloamfen.', col: 'gold', tip: 'knotReading'} : {text: 'Once the guild is among Reedmarsh\'s Friends, the elders read the cords once a visit.', col: 'faint', tip: 'knotReading'});
  if (svc === 'bellhut'){ next('lowwater', 'the next low water'); if (R.bell && R.bell.dropped) out.push({text: 'What was dropped in the tower waits to be fished out at the next low water.', col: 'cream'}); }
  if (svc === 'militiahall'){ const lv = militiaLv(g); out.push({text: lv >= PU_TUNE.militia.steady ? 'The militia stands steady: it can beat off a Cult raid on Greywater while the Company is away.' : lv ? 'The militia is coming on, but not steady yet; left alone, it slackens.' : 'The militia is a rabble: the guild\'s front fighters drill it here.', col: lv >= PU_TUNE.militia.steady ? 'gold' : 'faint', tip: 'militia'}); }
  if (svc === 'sluicehouse' && R.flour && R.flour.until >= day) out.push({text: 'The flour was saved: bread and supplies are cheaper in Greywater and Highmoor for now.', col: 'gold', tip: 'flourSaved'});
  if (svc === 'hedgeshed') next('hedgelay', 'the next hedge-laying match');
  if (svc === 'droveyard') next('drovers', 'the next drovers\' night');
  if (svc === 'herbhouse') out.push({text: R.tonic ? `The Company carries ${R.tonic > 1 ? 'two fen tonics' : 'a fen tonic'} against a dungeon's fog.` : 'The herb-wife makes a fen tonic from the morning\'s round.', col: R.tonic ? 'gold' : 'faint', tip: 'fenTonic'});
  if (svc === 'cartyard') out.push(cairnOn(g) ? {text: 'The cairns stand: the ash roads are quicker and safer for now.', col: 'gold', tip: 'ashCairns'} : {text: 'After a dry, windy spell the carters ask the Company to raise the fallen cairns.', col: 'faint', tip: 'ashCairns'});
  if (svc === 'passhouse') out.push(passOn(g) ? {text: `The pass log says ${R.pass.log}: the Frostspine's roads hold fewer surprises for now.`, col: 'gold', tip: 'passLog'} : {text: 'Each stay a hero climbs to the col to read the snow for the log.', col: 'faint', tip: 'passLog'});
  if (svc === 'driftstore') next('moontide', 'the next moon tide');
  out.push(...northLines(g, P, svc));
  out.push(...hamletLines(g, P, svc), ...newLines(g, P, svc, svc === 'smallhall' ? emptyStand(g) : null));
  if (svc === 'eggerhut') out.push({text: eggSeason(g) ? 'The gulls are nesting: the cove\'s young go down the cliffs for eggs.' : 'The gulls nest from Seedtide to Highsun; until then the ropes hang in the hut.', col: eggSeason(g) ? 'cream' : 'faint', tip: 'sig:gh-cliff-eggs'});
  return out; }
