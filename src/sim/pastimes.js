/* More to do in every place, the second batch (iq-m5-047; the spec docs/m5-places-spec.md, signed off 30 Oct: "all the
   other ideas after the first batch, plus many more special buildings and things heroes can do in town that gently
   move the guild, the hero or the story"). One more thing of its own for every lasting place, and one for every village
   and every fair, each with a building of its own (sim/places.js SIGS, BUILDINGS; drawn by view/buildart.js, placed by
   view/citymap.js through the World Builder, shut by the buildings rule and open while the Company is in it) and each
   played as a set piece in its town (view/townstage.js, sim/happen.js 'sig:'):
     court day (Highmoor, each week)          a hero in good standing speaks for a petitioner in the Hall of Petitions:
                                              a house's regard, the petitioner's town's thanks, now and then a royal writ
                                              (coach fares waived for a week, or a royal commission); a lost plea cools a house
     launch day (Saltmere, now and then)       the Company knocks out the props; once, a guild in high standing names her
     the Anvil Trial (Cinderhold, monthly)     with a smith on the guild's books a hero strikes to the smith's patterns: won,
                                              a forgemark (+5% on one of the Company's pieces, past its usual best, once a
                                              piece), a little renown and a master's interest
     the skald's saga (Hrimgard, each visit)   a verse for each great deed (the hall's trophies) since the last visit; five
                                              make a saga board: renown once, and heart for the Company's next fights
     the stilt races (Reedmarsh, feast days)   spirits and laughter, a carved stilt for a winner, a dunking or an ankle
     the Grey regatta (Greywater, monthly)     the Company crews one boat: a win lifts all of it, a rival guild minds
     the barrow watch (Millbrook, nightly)     lights on the downs show the next lair or ruin, charted; something may walk
     gentling a colt (Thornby, each visit)     a ranger or knight gentles a colt over visits: a named horse, looks only
     following the wisps (Fenwick, still nights) an old causeway (the fen roads quicker a while) or a cache; or led astray
     minding the clamp (Ashby, nightly)        charcoal for the forge or a share of the sale; a flare scorches hands
     bringing down the flock (Coldwater, before storms) the town's thanks, a lost kid found; deeper after Rimehold's tale
     the lifeboat (Gullhaven, in storms)       the Company rows with the fishers: lives saved, a grateful captain's free
                                              passage by ship; overturned, soaked and bruised, nobody drowns
     the village wake (each village, its own saint's day) a procession, a fair, a tug of war: the saint's blessing for
                                              the next contract and the saint's badge for the cabinet
     the prize ring (each fair, daily)         a strong hero against the fair's strongman for a purse
   Every reward is small and capped (renown and levels stay on the three-month road). Hurts are wounds of an hour or
   two, never grave. The life engine (sim/life.js) chooses these as activities and calls pastime() for what they come
   to; everything here draws only from the streams the life engine passes in, or its own seeded ones, so a stay replays
   exactly. Shared outcomes (one ruling a court day, one result a regatta) are kept in g.life.pt for a few days. */
import { awardNamed } from './renownplay.js';      /* a named epic won by doing (iq-m5-353, the Armoury Plan's G14) */
import { like, isFront } from './classes.js';
import { rng, hashSeed } from './rng.js';
import { placeById, PLACES, REGIONS, TRAVEL, regionsAt } from './world.js';
import { dayNo, gradeOfLevel, SITES, NODES, powerCap } from './realm.js';
import { addRep, HOUSES } from './houses.js';
import { smiths, offerMaster } from './forge.js';
import { SLOTS } from './items.js';
import { findCurioId, shelf } from './curios.js';
import { addRegard, saintOf, feastNext } from './places.js';
import { matsFound } from './pack.js';
import { the } from './words.js';

/* the knobs (the balance: renown and levels stay on the three-month road; gold about even) */
export const PT_TUNE = {
  court: {p: .52, step: .05, writ: .3, rep: 6, lose: 3, regard: 4, fares: 7},
  launch: {step: 3, ships: 1, clean: .72, chock: .25},
  trial: {fee: 3, base: .26, master: .12, jman: .06, hero: .05, strong: .08, k: 1.05},
  saga: {verses: 5, perVisit: 2, renown: 2, heart: 3, mood: .05},
  regatta: {win: .28, strong: .05, crew: .02, capsize: .1},
  watch: {lights: .22, walker: .14, brooch: .3, reach: 900},
  colt: {visits: 3, thrown: .2},
  wisps: {spot: .45, ranger: .2, causeway: .6, days: 10, k: .85},
  clamp: {flare: .14, coal: .08},
  flock: {ankle: .12, kid: .3},
  lifeboat: {base: .5, strong: .05, crew: .02, some: .3, renownCap: 2, captain: .35, passage: 14, curio: .3},
  wake: {base: .45, strong: .05, blessing: .06},
  ring: {win: .2, strong: .15, knight: .05, last: .45, renownCap: 2}};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const has = (h, t) => !!h && (h.traits || []).includes(t);
const night = H => Math.floor((H - 12)/24);      // the night a late hour belongs to (from noon to noon)
/* one shared outcome for a day's event (a court day's ruling, a regatta's result), made by the first to take part */
function shared(L, key, day, make){ const S = L.pt || (L.pt = {}); for (const k of Object.keys(S)) if (S[k].day < day - 3) delete S[k]; return S[key] || (S[key] = Object.assign(make(), {day})); }
export const sharedNow = (L, key) => (L && L.pt && L.pt[key]) || null;
/* a prize or keepsake (sim/curios.js 'prizes'): once, into the Company's pack */
function keep(g, id, place, name, how, done){ const c = findCurioId(g, id, place, name, how); if (c) done.push(`${c.name.replace(/^./, m => m.toUpperCase())} goes in the Company's pack for the cabinet.`); return c; }

/* ------------------------------------------------------------------ writs: fares the guild need not pay for a while */
/* mode: 'coach' (a royal writ from court day), 'ship' (a grateful captain's passage, from the lifeboat) */
export function writ(g, mode, until){ const W = g.realm.writs || (g.realm.writs = {}); W[mode] = Math.max(W[mode] || 0, until); }
export const writOn = (g, mode, day) => { const W = g.realm && g.realm.writs; return !!(W && W[mode] && W[mode] >= (day || dayNo(g))); };
/* what a journey's fares come to with the writs the guild holds (sim/trip.js payFare): the waived legs' share taken off */
export function fareWithWrits(g, path){ if (!path || !(path.fare > 0)) return 0; const day = dayNo(g); let tot = 0, off = 0;
  for (const L of path.legs || []){ const f = (TRAVEL[L.mode] || {}).fare || 0; if (!f) continue; const v = (L.h || 0)*f; tot += v; if (writOn(g, L.mode, day)) off += v; }
  return tot > 0 ? Math.round(path.fare*(1 - off/tot)) : path.fare; }

/* ------------------------------------------------------------------ the old causeways of the fen (the wisps) */
/* while it lasts, the fen's roads are quicker (sim/roads.js roadK reads causewayK): both ends of a stretch in the Gloamfen */
const inFen = node => { const p = NODES[node]; if (!p) return false; let best = null, bd = 1e9; for (const [k, R] of regionsAt(p[0], p[1])){ const d = Math.hypot(p[0] - R.at[0], p[1] - R.at[1])/R.reach; if (d < bd){ bd = d; best = k; } } return best === 'gloamfen'; };
export const causewayOn = g => { const C = g && g.realm && g.realm.causeway; return !!(C && C.until >= dayNo(g)); };
export const causewayK = (g, a, b, mode) => (mode === 'foot' || mode === 'coach') && causewayOn(g) && inFen(a) && inFen(b) ? PT_TUNE.wisps.k : 1;

/* ------------------------------------------------------------------ court day (hm-court-day) */
const CASES = ['a widow\'s claim to her husband\'s smallholding', 'a mill-stream a lord\'s steward has dammed', 'a cart horse taken in the king\'s name and never paid for',
  'a shrine\'s glebe claimed by a bailiff', 'a fisher fined twice for the same catch', 'an apprentice turned out by her master', 'a well the village has drawn from for a hundred years, now fenced', 'a toll set on a footbridge the village built'];
function court(g, L, name, place, H, r, X){
  const day = Math.floor(H/24), T = PT_TUNE.court, h = g.heroes[name];
  const S = shared(L, 'court:' + day, day, () => { const rr = rng(hashSeed('courtday', g.realm.seed, day)), known = Object.keys(L.places || {}).filter(id => id !== place && placeById(id) && !placeById(id).dyn);
    const homes = known.length ? known : PLACES.filter(p => !p.dyn && p.id !== place).map(p => p.id), home = rr.pick(homes), pop = X.population(home).filter(p => !p.head), who = pop.length ? rr.pick(pop) : null;
    const hk = Object.keys(HOUSES), house = rr.pick(hk), other = rr.pick(hk.filter(k => k !== house));
    return {home, who: who ? who.name : 'a carter', role: who ? who.role : 'carter', cas: rr.pick(CASES), house, other, speaker: null, won: null}; });
  const P2 = placeById(S.home) || {name: 'a town now gone'};
  if (S.speaker && S.speaker !== name) return {fx: {mood: .04, xp: .002}, text: `{hero} stands at the back of the Hall of Petitions in {place} while ${S.speaker} speaks for ${S.who} of ${P2.name}; ${S.won ? 'the court finds for the petitioner, and the hall cheers' : 'the court finds against them, and the hall goes quiet'}.`, luck: 0, done: []};
  if (S.speaker === name) return {fx: {mood: .02}, text: '{hero} stays in the Hall of Petitions of {place} to hear the rest of the day\'s petitions.', luck: 0, done: []};
  S.speaker = name; const p = clamp(T.p + T.step*X.step + (has(h, 'bookish') ? .05 : 0) + (has(h, 'pious') ? .03 : 0) - (has(h, 'proud') ? .03 : 0) + (like(h.cls, ['cleric', 'knight']) ? .04 : 0), .3, .85), won = r() < p; S.won = won;
  const done = [], fx = {}; (g.realm.court = {day: dayNo(g), hero: name, who: S.who, home: P2.name, won});
  if (won){ addRep(g, S.house, T.rep, 'court'); if (placeById(S.home)) addRegard(X.placeRec(S.home), T.regard); Object.assign(fx, {mood: .1, xp: .004});
    done.push(`${HOUSES[S.house].name}, whose tenant ${S.who} is, is glad of it, and ${P2.name} will hear of it.`);
    if (r() < T.writ){ const Qn = r() < .5 ? X.offerKind('cell') : null;
      if (Qn) done.push(`A royal commission comes with the ruling: the quest "${Qn.name}".`);
      else { writ(g, 'coach', dayNo(g) + T.fares); done.push('A royal writ comes with the ruling: no coach fares for the guild for a week.'); X.feed(`Court day in ${X.P.name}: ${name} wins a royal writ for the guild. No coach fares for a week.`, true); }
      keep(g, 'pz_writ', place, name, `Given to ${name} at court day in ${X.P.name}`, done); } }
  else { addRep(g, S.other, -T.lose, 'court'); Object.assign(fx, {mood: -.04, xp: .003}); done.push(`${HOUSES[S.other].name}, whose steward the court found for, remembers who spoke against it.`); }
  return {fx, luck: won ? 1 : -1, done, text: `{hero} stands before the throne in the Hall of Petitions of {place} and speaks for ${S.who}, a ${S.role} of ${P2.name}, in the matter of ${S.cas}. The herald reads the ruling: ${won ? 'the court finds for the petitioner' : 'the court finds against them'}.`};
}

/* ------------------------------------------------------------------ launch day (sm-launch-day) */
function launch(g, L, name, place, H, r, X){
  const day = Math.floor(H/24), T = PT_TUNE.launch, S = shared(L, 'launch:' + day, day, () => ({first: null, named: null, clean: true}));
  if (S.first && S.first !== name) return {fx: {mood: .08, bondAll: .02, regard: 1}, luck: 0, done: [], text: `{hero} cheers the new ship into the bay at {place} with half the port${S.named ? `; she is ${S.named}` : ''}.`};
  if (S.first === name) return {fx: {mood: .03}, luck: 0, done: [], text: '{hero} drinks to the new ship with the shipwrights of {place}.'};
  S.first = name; S.clean = r() < T.clean; const fx = {mood: .1, bondAll: .02, regard: 2}, done = [], R = g.realm, ships = R.ships || (R.ships = []);
  if (X.step >= T.step && ships.length < T.ships){ const ship = `the ${name}`; ships.push({ship, hero: name, day: dayNo(g), place}); S.named = ship; fx.renown = 1;
    X.feed(`The shipwrights of ${X.P.name} ask the guild to name their new ship: she is ${ship}, after ${name} of the Company, and she will sail the sea lanes for good.`, true);
    done.push(`She is ${ship}, after ${name}, and she will sail the sea lanes for good.`); keep(g, 'pz_chock', place, name, `Knocked out from under ${ship}'s keel by ${name} in ${X.P.name}`, done); }
  else if (r() < T.chock) keep(g, 'pz_chock', place, name, `Knocked out from under a new ship's keel by ${name} in ${X.P.name}`, done);
  return {fx, done, luck: S.clean ? 1 : 0, text: S.clean ? '{hero} swings the maul that knocks out the last prop at the shipwrights\' yard of {place}, and the new ship runs down the ways into the bay to a roar from the whole port.'
    : 'The new ship sticks halfway down the ways at {place}; {hero} and a dozen dockers put their shoulders to her, and she slides in to a roar.'};
}

/* ------------------------------------------------------------------ the Anvil Trial (ch-anvil-trial) */
function trial(g, L, name, place, H, r, X){
  const day = Math.floor(H/24), T = PT_TUNE.trial, h = g.heroes[name], S = shared(L, 'trial:' + day, day, () => ({hero: null, entered: false, won: null, lead: null}));
  if (S.hero && S.hero !== name) return {fx: {mood: .04, xp: .002}, luck: 0, done: [], text: `{hero} watches the Anvil Trial in {place}${S.entered ? `: ${S.hero} strikes for the guild to ${S.lead}'s patterns, and ${S.won ? 'the forgemasters give the guild the prize' : 'the prize goes elsewhere'}` : ''}.`};
  if (S.hero === name) return {fx: {mood: .02}, luck: 0, done: [], text: '{hero} talks steel with the forgemasters of {place} after the trial.'};
  S.hero = name; const sm = smiths(g);
  if (!sm.length) return {fx: {mood: .03}, luck: 0, done: [], text: '{hero} watches the Anvil Trial in {place}: without a smith on its books, the guild cannot enter this time.'};
  const fee = Math.round(X.U*T.fee); if (g.gold < fee) return {fx: {mood: .02}, luck: 0, done: [], text: '{hero} watches the Anvil Trial in {place}: the guild cannot spare the entry fee this time.'};
  X.spend(fee); S.entered = true;
  const ms = sm.filter(s => s.master), jm = sm.some(s => s.hired), hs = sm.filter(s => !s.master && !s.hired), lead = ms.length ? ms[0].name : jm ? 'the journeyman' : hs.length ? hs[0].name : 'the guild\'s smith'; S.lead = lead;
  const p = clamp(T.base + Math.min(3, ms.length)*T.master + (jm ? T.jman : 0) + Math.min(2, hs.length)*T.hero + (has(h, 'strong') ? T.strong : 0), .15, .85), won = r() < p; S.won = won;
  const done = [`The entry fee: ${fee} gold.`], fx = {xp: .004};
  if (won){ fx.mood = .12; fx.renown = 1;
    // the forgemark: the best of the Company's pieces that can take it (once a piece, never past what its wearer may wear)
    let best = null; for (const n of X.party){ const hh = g.heroes[n]; if (!hh) continue; for (const s of SLOTS){ const it = hh.gear && hh.gear[s]; if (!it || it.mark || Math.round(it.power*T.k) > powerCap(hh.lv || 1, it.rar)) continue; if (!best || it.power > best.it.power) best = {it, n}; } }
    if (best){ best.it.power = Math.round(best.it.power*T.k); best.it.mark = X.P.name; done.push(`The forgemasters strike their mark into ${best.n}'s ${best.it.name}: power ${best.it.power} now.`); }
    keep(g, 'pz_ribbon', place, name, `Won by ${name} at the Anvil Trial in ${X.P.name}`, done); if (awardNamed(g, 'anvil', name)) done.push('The forgemasters give the guild the Forgemarked Hammer besides: RENOWNED!');
    if (offerMaster(g, 'trial', X.P.name, r)) done.push('A master who judged the trial would work the guild\'s forge.');
    X.feed(`The Anvil Trial at ${X.P.name}: ${name} strikes for the guild to ${lead}'s patterns, and the forgemasters give the guild the prize.`, true); }
  else fx.mood = -.03;
  const rv = ((g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.alive), other = rv.length ? rv[hashSeed('trialrival', g.realm.seed, day) % rv.length].name : 'a smith of the Cinder Reach';
  return {fx, done, luck: won ? 1 : 0, text: won ? `{hero} strikes for the guild at the Anvil Trial in {place}, working to ${lead}'s patterns, and the forgemasters give the guild the prize.`
    : `{hero} strikes for the guild at the Anvil Trial in {place}, working to ${lead}'s patterns; the prize goes to ${/^a /.test(other) ? other : `a smith of ${other}`}, and the masters nod at the guild's piece all the same.`};
}

/* ------------------------------------------------------------------ the skald's saga (hg-skalds-saga) */
export const sagaOf = g => { const R = g.realm; if (!R.saga) R.saga = {verses: [], sung: [], boards: 0, heart: 0, night: -1}; return R.saga; };
/* the great deeds since the skald last sang: the hall's trophies not yet in a verse */
export const sagaDeeds = g => { const S = sagaOf(g); return (g.trophies || []).filter(t => t && !S.sung.includes(t.site)); };
function saga(g, L, name, place, H, r, X){
  const S = sagaOf(g), T = PT_TUNE.saga, fresh = sagaDeeds(g), nt = night(H);
  if (L.sagaStay === L.since || !fresh.length){ const last = S.verses[S.verses.length - 1];
    return {fx: {mood: .06, bondAll: .02}, luck: 0, done: [], text: `{hero} sits at the benches of the saga-house in {place} and hears the skald sing the guild's verses${last ? `, the last of them for ${last}` : ''}.`}; }
  L.sagaStay = L.since; S.night = nt; const take = fresh.slice(-T.perVisit).map(t => t.name.replace(/^The /, 'the '));
  for (const t of fresh) S.sung.push(t.site); if (S.sung.length > 200) S.sung.splice(0, S.sung.length - 200);
  S.verses.push(...take); const fx = {mood: .1, bondAll: .03}, done = [];
  if (S.verses.length >= T.verses){ S.verses = S.verses.slice(T.verses); S.boards++; S.heart = T.heart; fx.renown = T.renown;
    const c = keep(g, 'pz_saga', place, name, `Carved for the guild by the skald of ${X.P.name}`, done);
    X.feed(`The skald of ${X.P.name} makes the guild's saga whole: five verses of its deeds, carved on a board${c ? ' for the great hall' : ''}. The Company will set out with heart for its next fights.`, true);
    if (!c) done.push('The new verses are carved on the guild\'s saga board, and the Company will set out with heart.'); }
  return {fx, done, luck: 1, text: `The skald of {place} sings the guild's new ${take.length > 1 ? 'verses' : 'verse'} in the saga-house, for ${take.join(' and for ')}; {hero} and the Company bang their cups on the benches.`};
}

/* ------------------------------------------------------------------ the Grey regatta (gw-regatta) */
const RACE_WORD = {1: 'first', 2: 'second', 3: 'third', 4: 'last'};
function regatta(g, L, name, place, H, r, X){
  const day = Math.floor(H/24), T = PT_TUNE.regatta, S = shared(L, 'regatta:' + day, day, () => ({res: null, rival: null, first: null}));
  if (S.res == null){ const crew = X.party.filter(n => g.heroes[n]), strong = crew.filter(n => has(g.heroes[n], 'strong')).length, rv = ((g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.alive);
    const q = rv.length ? rv[hashSeed('regattarival', g.realm.seed, day) % rv.length] : null, p1 = T.win + strong*T.strong + crew.length*T.crew, roll = r();
    S.res = roll < p1 ? 1 : roll < 1 - T.capsize - .12 ? (r() < .5 ? 2 : 3) : roll < 1 - T.capsize ? 4 : 0; S.rival = q ? q.name : null; S.first = name;
    if (q) q.stand = clamp((q.stand || 0) + (S.res === 1 ? -1 : 1), -100, 100);      // they take a beating to heart, and are pleased to beat the guild
    if (S.res === 1){ S.pennant = true; X.feed(`The Grey regatta at ${X.P.name}: the guild's boat wins on the Grey, ahead of the millers, the bargemen${q ? ` and ${q.name}` : ''}.`, true); } }
  const done = []; if (S.pennant && S.first === name) keep(g, 'pz_pennant', place, name, `Won by the Company's crew at the Grey regatta in ${X.P.name}`, done); if (S.pennant && S.first === name && awardNamed(g, 'regatta', name)) done.push('The regatta\'s oar-staff goes with the pennant: RENOWNED!');
  const fx = S.res === 1 ? {mood: .12, bondAll: .04, regard: 3} : S.res === 2 || S.res === 3 ? {mood: .06, bondAll: .03, regard: 2} : S.res === 4 ? {mood: .02, bondAll: .02, regard: 1} : {mood: -.03, bondAll: .02, regard: 1};
  const rival = S.rival ? ` and ${S.rival}` : '';
  return {fx, done, luck: S.res === 1 ? 1 : S.res === 0 ? -1 : 0, text: S.res === 0 ? `The guild's boat capsizes at the first bend of the Grey regatta at {place}; {hero} comes up soaked to a cheer from the bank, and the bargemen never let the Company forget it.`
    : `{hero} pulls an oar in the guild's boat at the Grey regatta at {place}, against the millers, the bargemen${rival}: the guild comes in ${RACE_WORD[S.res]}${S.res === 1 ? ', and the winners\' pennant goes to the Company' : ''}.`};
}

/* ------------------------------------------------------------------ the barrow watch (mb-barrow-watch) */
function barrowWatch(g, L, name, place, H, r, X){
  const T = PT_TUNE.watch, R = g.realm, n0 = night(H); shared(L, 'watch:' + place + ':' + n0, Math.floor(H/24), () => ({by: name}));
  const done = [], P = X.P, [px, py] = P.x != null ? [P.x, P.y] : NODES[P.node] || [0, 0];
  if (r() < T.lights){ const s = SITES.filter(q => q.dyn && !q.gone && (q.dyn === 'lair' || q.dyn === 'ruin' || q.dyn === 'cave' || q.dyn === 'crypt') && (!R.sites[q.id] || R.sites[q.id].state === 'rumour') && Math.hypot(q.x - px, q.y - py) < T.reach).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0];
    if (s){ R.sites[s.id] = Object.assign(R.sites[s.id] || {clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0}, {state: 'charted'});
      X.feed(`From the barrow watch at ${P.name}, ${name} sees lights moving on the downs; at first light the guild charts ${s.name}.`, true); done.push(`${s.name} is on the guild's map now.`);
      if (r() < T.brooch) keep(g, 'pz_brooch', place, name, `Found by ${name} on the barrow watch at ${P.name}`, done);
      return {fx: {xp: .006, mood: .05}, done, luck: 1, text: `SPOTTED IT! On the barrow watch above {place}, {hero} sees lights moving on the downs where no lights should be, and marks the place by the stars.`}; } }
  if (r() < T.walker){ const w = r.int(1, 3);
    return {fx: {xp: .008, wound: w, mood: w > 2 ? -.03 : .03}, done, luck: w > 2 ? -1 : 1, text: w > 2 ? 'Something walks out of the dark between the barrows above {place}, and {hero} has a hard fight of it by lantern light before it goes back into the ground.'
      : 'Something walks out of the dark between the barrows above {place}; {hero} meets it with lantern and steel, and it goes back into the ground.'}; }
  return {fx: {xp: .004, mood: .02}, done, luck: 0, text: '{hero} keeps the barrow watch above {place} till the small hours: an owl, the wind in the grass, and nothing more.'};
}

/* ------------------------------------------------------------------ gentling a colt (th-wild-colt) */
const COLT_NAMES = ['Bramble', 'Thistle', 'Moorlark', 'Sorrel', 'Wicken', 'Heathfire', 'Bracken', 'Cobble', 'Rook', 'Willowwand', 'Tansy', 'Gorse', 'Peat', 'Harebell'];
export const COATS = ['dun', 'bay', 'grey', 'black'];
function colt(g, L, name, place, H, r, X){
  const R = g.realm, C = R.colts || (R.colts = {}), T = PT_TUNE.colt, h = g.heroes[name]; (L.coltV || (L.coltV = {}))[name] = L.since;
  let c = C[name]; if (!c){ const rr = rng(hashSeed('colt', R.seed, name)); c = C[name] = {name: rr.pick(COLT_NAMES), coat: rr.int(0, COATS.length - 1), n: 0, from: place}; }
  if (r() < T.thrown) return {fx: {wound: 1, mood: -.03}, done: [], luck: -1, text: `${c.name}, the wild colt at the colt barn of {place}, throws {hero} into the rails. Bruised, and laughing about it, mostly.`};
  c.n++;
  if (c.n >= T.visits){ h.colt = {name: c.name, coat: c.coat, day: dayNo(g), place}; delete C[name]; const done = [];
    X.feed(`${c.name}, a ${COATS[c.coat]} colt off the moors gentled at ${X.P.name}, is ${name}'s now, and carries them with the Company on the road.`, true); keep(g, 'pz_shoe', place, name, `${c.name}'s first shoe, kept by ${name}`, done);
    return {fx: {mood: .14, xp: .003}, done, luck: 1, text: `{hero} rides ${c.name} out of the round pen at {place} at a walk, then a trot: the colt is theirs now.`}; }
  return {fx: {mood: .06, xp: .002}, done: [], luck: 0, text: `{hero} spends an hour in the round pen at {place} with ${c.name}, a ${COATS[c.coat]} colt off the moors, ${c.n === 1 ? 'and gets a halter on it' : 'and gets a saddle on it at last'}.`};
}

/* ------------------------------------------------------------------ following the wisps (fw-wisp-night) */
function wisps(g, L, name, place, H, r, X){
  const T = PT_TUNE.wisps, h = g.heroes[name], R = g.realm; shared(L, 'wisps:' + place + ':' + night(H), Math.floor(H/24), () => ({by: name}));
  const p = T.spot + (like(h.cls, ['ranger']) ? T.ranger : 0) + (has(h, 'vigilant') || has(h, 'curious') ? .05 : 0), done = [];
  if (r() < p){
    if (r() < T.causeway){ R.causeway = {until: dayNo(g) + T.days, from: place}; X.feed(`On the fen above ${X.P.name}, ${name} follows the wisps to an old causeway of sunken oak: the fen roads are quicker for a while.`, true);
      return {fx: {mood: .08, xp: .006}, done: ['The fen roads are quicker for a while.'], luck: 1, text: 'SPOTTED IT! {hero} follows the wisps out over the fen with the causeway-keeper of {place}, and where they hang still finds an old causeway of sunken oak under the water.'}; }
    keep(g, 'pz_wisp', place, name, `Found by ${name} where the wisps led, on the fen above ${X.P.name}`, done);
    return {fx: {mood: .08, gold: 2, xp: .004}, done, luck: 1, text: 'SPOTTED IT! The wisps lead {hero} to a hummock in the fen above {place}, and under the moss a cache someone hid there long ago.'}; }
  return {fx: {mood: -.05, wound: r() < .3 ? 1 : 0}, done, luck: -1, text: 'The wisps lead {hero} a long way out into the fen above {place} and go out all at once: a cold night and wet boots before the causeway-keeper\'s lamp brings them home.'};
}

/* ------------------------------------------------------------------ minding the clamp (ab-charcoal-clamp) */
function clampNight(g, L, name, place, H, r, X){
  const T = PT_TUNE.clamp; shared(L, 'clamp:' + place + ':' + night(H), Math.floor(H/24), () => ({by: name})); const done = [];
  if (r() < T.flare) return {fx: {wound: 1, mood: -.03, regard: 1}, done, luck: -1, text: 'A clamp flares in the night at {place}; {hero} beats it down with wet turf and scorched hands, and the burners lose the charcoal all the same.'};
  const forge = ((g.rooms || {}).forge || 0) > 0, fx = {mood: .04, regard: 1, rel: .08};
  if (forge){ const mats = {dust: 1 + (r() < .4 ? 1 : 0), ember: r() < .35 ? 1 : 0}; matsFound(g, mats, `the burners of ${X.P.name}`); done.push(`For the guild's forge: ${mats.dust} dust${mats.ember ? ' and an ember' : ''}.`); }
  else fx.gold = 1.3;
  if (r() < T.coal) keep(g, 'pz_coal', place, name, `Given to ${name} by the burners of ${X.P.name}`, done);
  return {fx, done, luck: 0, text: `{hero} sits up all night with the burners of {place}, patching every breath of flame on the clamps with wet turf; by dawn the charcoal is made${forge ? ', and the burners set aside a share for the guild\'s forge' : ', and the burners share the sale'}.`};
}

/* ------------------------------------------------------------------ bringing down the flock (cw-bringing-down) */
function flock(g, L, name, place, H, r, X){
  const T = PT_TUNE.flock, h = g.heroes[name], rime = !!(g.arcs && g.arcs.done && g.arcs.done.s_rime != null), done = [], thanks = rime ? ' The herders remember who laid the Barrow-Kings of Rimehold, and will not hear of payment.' : '';
  (L.flockDay || (L.flockDay = {}))[name] = Math.floor(H/24);
  if (r() < T.ankle) return {fx: {wound: 1, regard: 1 + (rime ? 1 : 0)}, done, luck: -1, text: `{hero} turns an ankle on the scree above {place}, bringing the goats down before the storm.${thanks}`};
  if (r() < T.kid + (like(h.cls, ['ranger']) ? .1 : 0)){ keep(g, 'pz_goatbell', place, name, `Given to ${name} by the herders of ${X.P.name}`, done);
    return {fx: {regard: 3 + (rime ? 2 : 0), mood: .08, rel: rime ? .1 : .05}, done, luck: 1, text: `SPOTTED IT! Bringing the flock down to the fold at {place}, {hero} hears a bleat in the rocks and finds the lost kid the herders had given up for the storm.${thanks}`}; }
  return {fx: {regard: 2 + (rime ? 2 : 0), mood: .05, xp: .003}, done, luck: 0, text: `{hero} helps the herders of {place} bring the goats down off the high pastures to the fold, a dog at their heels and the storm at their backs.${thanks}`};
}

/* ------------------------------------------------------------------ the lifeboat (gh-lifeboat) */
function lifeboat(g, L, name, place, H, r, X){
  const day = Math.floor(H/24), T = PT_TUNE.lifeboat, R = g.realm, S = shared(L, 'lifeboat:' + day, day, () => ({res: null}));
  if (S.res == null){ const crew = X.party.filter(n => g.heroes[n]), strong = crew.filter(n => has(g.heroes[n], 'strong')).length, p = T.base + strong*T.strong + crew.length*T.crew, roll = r();
    S.res = roll < p ? 'all' : roll < p + T.some ? 'some' : 'over'; S.first = name; const cyc = Math.floor(H/24/28), LB = R.lifeboat || (R.lifeboat = {renown: {}, n: 0, saved: 0}); LB.n++;
    if (S.res !== 'over'){ LB.saved++; if ((LB.renown[cyc] || 0) < T.renownCap){ S.renown = true; LB.renown[cyc] = (LB.renown[cyc] || 0) + 1; }
      if (r() < T.captain){ writ(g, 'ship', dayNo(g) + T.passage); S.captain = true; } if (r() < T.curio) S.curio = true; }
    X.feed(`A ship founders on the rocks off ${X.P.name} in the storm: ${S.res === 'all' ? 'the lifeboat brings off every soul aboard' : S.res === 'some' ? 'the lifeboat brings off most of her crew' : 'the lifeboat overturns in the surf, and the fishers pull everyone out, the Company too'}.${S.captain ? ' Her grateful captain gives the guild free passage by ship for a fortnight.' : ''}`, S.res !== 'over'); }
  const done = [], first = S.first === name; if (first && S.curio) keep(g, 'pz_shipbell', place, name, `Given by the captain the lifeboat saved off ${X.P.name}`, done);
  if (first && S.captain) done.push('Free passage by ship for a fortnight.');
  const fx = S.res === 'all' ? {regard: 6, mood: .1, xp: .006} : S.res === 'some' ? {regard: 4, mood: .05, xp: .005} : {regard: 3, mood: -.04, wound: 2, xp: .004};
  if (first && S.renown) fx.renown = 1;
  return {fx, done, luck: S.res === 'all' ? 1 : S.res === 'over' ? -1 : 0, text: S.res === 'over' ? '{hero} pulls an oar in the lifeboat of {place} out into the storm; a sea takes her broadside and over she goes. Everyone is pulled out of the surf, soaked and bruised, and nobody drowns.'
    : `{hero} pulls an oar in the lifeboat of {place} out through the surf to the wreck on the rocks; ${S.res === 'all' ? 'they bring off every soul aboard' : 'they bring off most of her crew before she breaks up'}.`};
}

/* ------------------------------------------------------------------ the village wake (vil-patron-wake) */
/* the next village along: the one a tug of war is pulled against */
export function nextVillage(P){ const [x0, y0] = P.x != null ? [P.x, P.y] : NODES[P.node] || [0, 0]; let best = null, bd = 1e9;
  for (const Q of PLACES){ if (Q === P || Q.kind !== 'village') continue; const [x, y] = Q.x != null ? [Q.x, Q.y] : NODES[Q.node] || [0, 0], d = Math.hypot(x - x0, y - y0); if (d < bd){ bd = d; best = Q; } } return best; }
function wake(g, L, name, place, H, r, X){
  const day = Math.floor(H/24), T = PT_TUNE.wake, P = X.P, saint = saintOf(P), S = shared(L, 'wake:' + place + ':' + day, day, () => ({won: null}));
  const rival = (nextVillage(P) || {name: 'the next village'}).name;
  if (S.won == null){ const strong = X.party.filter(n => has(g.heroes[n], 'strong')).length; S.won = r() < T.base + strong*T.strong; }
  const done = []; g.realm.blessing = {saint, place, day: dayNo(g)}; keep(g, 'pz_badge_' + place, place, name, `Given to ${name} at ${saint}'s wake in ${P.name}`, done);
  return {fx: {mood: .1, regard: 3, bondAll: .02}, done, luck: S.won ? 1 : 0, text: `{hero} walks in ${saint}'s procession to the shrine of {place}, eats at the fair on the green and pulls on the rope against ${rival}: ${S.won ? '{place} wins the tug of war, and the ale flows' : `${rival} wins the tug of war, and {place} vows revenge next year`}.`};
}

/* ------------------------------------------------------------------ the prize ring (fair-prize-ring) */
function prizeRing(g, L, name, place, H, r, X){
  const T = PT_TUNE.ring, h = g.heroes[name], day = Math.floor(H/24), RG = L.ring || (L.ring = {}); RG[name + ':' + place] = day;
  const p = T.win + (has(h, 'strong') ? T.strong : 0) + (isFront(h.cls) ? T.knight : 0) + (has(h, 'glory') ? .03 : 0), roll = r();
  if (roll < p){ const rk = 'ren:' + place, ok = (RG[rk] || 0) < T.renownCap; if (ok) RG[rk] = (RG[rk] || 0) + 1;
    return {fx: Object.assign({gold: 2.5, mood: .12}, ok ? {renown: 1} : {}), done: [], luck: 1, text: 'LUCKY! {hero} throws the fair\'s strongman clean out of the prize ring at {place} and takes the purse; the crowd goes wild.'}; }
  if (roll < p + T.last) return {fx: {gold: .6, mood: .05}, done: [], luck: 0, text: '{hero} lasts the three minutes in the prize ring at {place} against a wrestler built like a barn door, and is paid a little for it.'};
  return {fx: {gold: -.2, wound: 1, mood: -.05}, done: [], luck: -1, text: '{hero} pays a copper to try the prize ring at {place} and is thrown twice before the bell. Bruises, and pride.'};
}

/* ------------------------------------------------------------------ the life engine's hooks */
const DONE = {courtday: court, launch, anviltrial: trial, saga, regatta, barrowwatch: barrowWatch, colt, wisps, clamp: clampNight, flock, lifeboat, wake, prizering: prizeRing};
export const PASTIMES = Object.keys(DONE);
/* what an activity of the second batch comes to for a hero: {fx, text, luck, done}. X: the life engine's helpers and the
   moment's facts ({P, U, step, top, party, population, placeRec, offerKind, spend, feed}) */
export function pastime(g, L, act, name, place, H, r, X){ const f = DONE[act]; return f ? f(g, L, name, place, H, r, X) : null; }
/* may a hero take part now (the life engine's ctx): the cases the activities' conditions need */
export function pastimeCtx(g, L, name, place, H){ const h = g.heroes[name], day = Math.floor(H/24), nt = night(H), pt = L.pt || {};
  const S = g.realm.saga, sagaFresh = place === 'hrimgard' && sagaDeeds(g).length > 0 && L.sagaStay !== L.since, sagaListen = place === 'hrimgard' && L.sagaStay === L.since && S && S.night === nt;
  return {sagaOk: sagaFresh || sagaListen, watchOk: !pt['watch:' + place + ':' + nt], wispOk: !pt['wisps:' + place + ':' + nt], clampOk: !pt['clamp:' + place + ':' + nt],
    coltOk: !!h && !h.colt && (like(h.cls, ['ranger', 'knight']) > 0) && !(L.coltV && L.coltV[name] === L.since), flockOk: !(L.flockDay && L.flockDay[name] === day),
    lifeboatOk: !pt['lifeboat:' + day] || !!(L.acts && Object.values(L.acts).some(a => a && a.id === 'lifeboat' && a.until > H)), ringOk: !(L.ring && L.ring[name + ':' + place] === day)}; }
/* the Company sets out on a contract (sim/trip.js): the saga board's heart and a wake's blessing go with it. Returns the
   feed's words, or nothing */
export function setOut(g, names){ const R = g.realm; if (!R) return []; const out = [], up = d => { for (const n of names){ const h = g.heroes[n]; if (h) h.mood = clamp((h.mood || 0) + d, -1, 1); } };
  const S = R.saga; if (S && S.heart > 0 && shelf(g).some(q => q.id === 'pz_saga')){ S.heart--; up(PT_TUNE.saga.mood); out.push('The saga board in the great hall sends the Company off with heart.'); }
  if (R.blessing){ const B = R.blessing; R.blessing = null; up(PT_TUNE.wake.blessing); out.push(`The Company carries ${B.saint}'s blessing from the wake at ${(placeById(B.place) || {name: 'a village'}).name}.`); }
  return out; }
/* what a building's sheet says of its own thing (view/lifesheet.js): [{text, col ('gold' | 'faint' | 'cream'), tip}] */
export function pastimeLines(g, P, svc, H){ if (!P || !g.realm) return []; const out = [], R = g.realm, seed = R.seed, day = dayNo(g);
  const next = (k, what) => { const q = feastNext(seed, P.id, H); if (!q || q.k !== k) return; const d = Math.max(1, Math.round((q.start - H)/24)); out.push({text: q.start <= H ? `${what} is on now.` : `${what.replace(/^./, m => m.toUpperCase())}: in ${d} day${d > 1 ? 's' : ''}.`, col: 'gold', tip: 'feast:' + k}); };
  if (svc === 'courthall'){ next('courtday', 'the next court day'); const C = R.court; if (C) out.push({text: `Last time: ${C.hero} spoke for ${C.who} of ${C.home}, and the court found ${C.won ? 'for' : 'against'} them.`, col: 'faint'}); }
  if (svc === 'shipwrights'){ next('launch', 'the next launch'); for (const s of R.ships || []) out.push({text: `${s.ship.replace(/^the/, 'The')}, named for ${s.hero}, sails the sea lanes.`, col: 'cream', tip: 'namedShip'}); }
  if (svc === 'anvilhall'){ next('anviltrial', 'the next Anvil Trial'); out.push({text: smiths(g).length ? 'The guild has a smith on its books, so it may enter.' : 'To enter, the guild needs a smith on its books: a hero on the Smith job, the journeyman or a master.', col: 'faint', tip: 'forgemark'}); }
  if (svc === 'sagahouse'){ const S = R.saga; if (S && S.verses.length) out.push({text: `Verses since the last saga: ${S.verses.join('; ')}.`, col: 'cream', tip: 'sagaBoard'}); else out.push({text: 'The skald makes a verse for each great deed of the guild since the Company last came.', col: 'faint', tip: 'sagaBoard'}); }
  if (svc === 'stiltloft') next('stiltraces', 'the next stilt races');
  if (svc === 'boathouse') next('regatta', 'the next Grey regatta');
  if (svc === 'coltbarn'){ for (const [n, c] of Object.entries(R.colts || {})) if (g.heroes[n]) out.push({text: `${n} is gentling ${c.name}, a ${COATS[c.coat]} colt.`, col: 'cream', tip: 'colt'});
    for (const [n, h] of Object.entries(g.heroes)) if (h.colt) out.push({text: `${n} rides ${h.colt.name}, gentled here.`, col: 'gold', tip: 'colt'}); }
  if (svc === 'wisphouse' && causewayOn(g)) out.push({text: 'An old causeway the guild found is open: the fen roads are quicker for now.', col: 'gold', tip: 'causeway'});
  if (svc === 'churchhouse'){ out.push({text: `${P.name} keeps ${saintOf(P)}'s day as its wake.`, col: 'cream', tip: 'feast:wake'}); next('wake', 'the next wake'); }
  if (svc === 'lifeboathouse'){ const LB = R.lifeboat; if (LB && LB.n) out.push({text: `The Company has rowed in the lifeboat on ${LB.n === 1 ? 'one storm' : 'several storms'}.`, col: 'faint', tip: 'sig:gh-lifeboat'}); if (writOn(g, 'ship', day)) out.push({text: 'A grateful captain\'s passage: no ship fares for now.', col: 'gold', tip: 'writ:ship'}); }
  return out; }
