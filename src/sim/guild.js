/* The guild between contracts: what each hero wears, the stash, gold and salvage materials.
   Contracts are replayed from their seed, so a contract only ever reads the guild as it stood when it began
   (startOf); the guild takes the contract's results once, when it ends (settle). */
import { misfitAfter } from './misfit.js';      // something that does not belong (sim/misfit.js)
import { redAfter } from './redrift.js';      // Red Rifts (sim/redrift.js)
import { laidLarge } from './dungeon.js';      /* large dungeons truly large (438) */
import { bringSettle } from './bring.js';
import { roomT } from './wreck.js';      // a room monsters have wrecked gives nothing till the masons mend it (24 Dec)
import { isFounder, FM_LV, MOMENTS } from './founders.js';      // the founders' moments (1 Dec)
import { hookNow } from './talkhook.js';      /* talk everywhere (TK6, iq-m5-307) */
import { noteMechs } from './bossmech.js';
import { commContract } from './commissions.js';
import { stressSettle, fixStress } from './stress.js';
import { poolKeeps } from './muster.js';
import { FATES, NAMED, noteFate, haulOf } from './haul.js';
import { fitGain, fitGainGear, BIG_PIECE } from './run.js';      // the Steward fits by the card's numbers (iq-m5-170)
import { tokenise, founderSweep, setFounderName, DEFAULT_NAME, OLD_DEFAULT } from './guildname.js';
import { touchRival, oldTip } from './rivals.js';
import { meetSettle } from './meet.js';
import { noteBeyond, snapParty } from './beyond.js';      // a rescue, to watch (iq-m5-067)
import { arcAfterContract } from './arcs.js';
import { syncDyn } from './changes.js';
import { lifeAfterContract } from './life.js';
import { rollBook, gainBook, rareFor, rareDeeds, rollTome, slotsFor } from './skills.js';
import { relicPower, withRelics, rollRelic, gainRelic, riftRelic, freeRelics, relicLuck } from './relics.js';
import { auroraSettle, woundSettle } from './northspecial.js';      // the north's specials (M6.11b)
import { notePuzzles } from './puzzles.js';
import { noteLadder, ladderNotes, topGradeOf, LAD } from './ladder.js';      // the unlock ladder (iq-m5-077)
import { openDeep } from './changes.js';
import { siteRegion, riftCurio, findCurioId, doorKey } from './curios.js';
import { HIGH } from './highdungeons.js';
import { collBoon } from './collections.js';      // the books' boons under one cap (iq-m5-191)
import { checkDeeds, markDeed } from './deeds.js';
import { fameAfter, fameRift, fameWound } from './fame.js';
import { wornTitles } from './fametitles.js';      // titles worn into fights (the menu merges, 15 Dec)
import { SLOTS, canUse, score, slotFor, sellPrice, salvageYield, gainText, lifted } from './items.js';
import { DAY, stashCap, chooseParty, focusOf, checkObjectives, injured, MEND, forgeFx } from './hall.js';
import { traitsOf, FOUNDERS, PERSONA, SCARS } from './people.js';
import { marksOf } from './ascension.js';
import { jokesFor, keepJokes } from './jokes.js'; import { warmMap } from './fellows.js';      /* how warm the party sounds together, for the talk alone (28 Dec) */
import { joinStage, ranWith, keepRan } from './newtalk.js';      // a newcomer's place in the Company, for their talk (iq-m5-147)
import { entState, GRADES } from './realm.js'; import { emToBed } from './emrest.js';
import { The, the } from './words.js';
import { winBack } from './lostraid.js';
import { mvpLine } from './meter.js';      // the contract's one line from the fight's meter (the owner, 14 Dec)
import { freshRealm, chart, rankUp, renownFor, renownLoss, renownShare, lossFrom, siteById, SITES, dayNo, DAY as RDAY, RANKS } from './realm.js';
import { fixTown, urgentBonus } from './town.js';
import { fixVault, addTrophy, lockSlots, lockedCount } from './vault.js';
import { HALL_GROWTH } from './hallgrid.js';
import { rankIndex, xpK } from './realm.js';
import { fixMonsters, bestiaryBonus, settleMonsters, bossSpec, recordBoss } from './monsters.js';
import { fixForge, addGems, smiths, learnPower, wouldLearn, atForge, carryMarks } from './forge.js';
import { takeGems, moveGems } from './gemkeep.js';      // gems never lost (iq-m5-353)
/* pieces a contract leaves behind give up their gems to the pouch first (a squad's pool share, a lost epic, the bearers' due) */
const shedGems = (g, all, kept) => { for (const it of all) if (!kept.includes(it)) addGems(g, takeGems(it)); return kept; };
import { fixHouses, addRep, houseOf, patronBonus } from './houses.js';
import { fixCult, cultAfterContract } from './cult.js';
import { nameRivals, namesInUse, founderFamily } from './names.js';
import { rng, hashSeed } from './rng.js';
import { PLACES } from './world.js';
import { placePt, rankWaits } from './company.js';
import { stewardSettle, matNeed } from './steward.js';
import { wearAfter } from './wear.js';
import { earn, spend } from './ledger.js';
import { campTakes, toCamp, campPay } from './camps.js';
import { companyAway, packGear, gemsFound, relicFound } from './pack.js';
import { awayNames } from './company.js';
import { qdSettle } from './questdungeons.js';
import { heatSettle } from './heat.js';
import { riftSettle } from './rifts.js';      // Hollow Rifts (M6.5)
import { ashSettle } from './ashcult.js';      // the Cult's web (iq-m5-346)
import { loyalSettle } from './loyalty.js';      // loyalty (M6.6)
import { graidSettle, alliesSettle } from './guildraid.js';
import { notePerf } from './guildperf.js';
import { jointDone } from './waitroom.js';
import { ours } from './parties.js';      // guild raids (M6.5)
import { adaptSettle } from './adapt.js';      // enemies that adapt (M6.5)
import { makeItem } from './items.js';
import { capRarity, powerCap } from './realm.js';
import { kindFor } from './forge.js';
import { stewardMayFit, keptFrom, keptFor, gearSpot, fitMode, wearOrders, wornInSet, cancelWear, choose, choiceOver } from './gear.js';
import { keepSlotsFor } from './keepsakes.js';      // the keepsake slots (R8 G24)
import { gearOrder, holdsOf, heldFrom, keepWhy, stashPlan, inCompany } from './gearfirst.js';      // who gear goes to first, what the stash keeps (iq-m5-324b)
import { CALLINGS } from './classes.js';
import { refillAfter } from './refill.js';
import { mergeScars } from './scars.js';
import { taleGold, settleTale } from './tales.js';
import { setSettle, keepSetPiece, sealFrom, setFor, shortOf, setGone } from './sets.js';
import { nameHeld } from './naming.js';
import { SETS as ITEM_SETS, SET_IDS as ITEM_SET_IDS } from './setdata.js';      // item sets (iq-m5-217)
import { touchK } from './touches.js';      // a room's finishing touches (the owner, 12 Dec): the infirmary's herbs, the forge's tools, the trophy hall's arras

export const STASH_CAP = 60;
const clone = o => JSON.parse(JSON.stringify(o));
const VALUE_RANK = {com: 0, unc: 1, rar: 2, epi: 3, exa: 4, leg: 5, anc: 6};

/* apart: a guild made only to be read (view/rivallife.js), never the one in play: what the whole game shares (the sites and
   places listed now, the seat's roads, the founder's name) is left as it is */
export function newGuild(apart = false){ return fixGuild(blank(), apart); }
function blank(){
  return {v: 1, gold: 0, heroes: {}, stash: [], materials: {scrap: 0, dust: 0, essence: 0, ember: 0}, applied: null, nextItem: 1, notes: [],
    charter: {temperament: 'Steady', purse: 'Arm', care: 'Balanced', edicts: [], stewardBuilds: true, fitGear: 'all', quests: 'all', heat: 0, heatBar: [], finder: 'steward'}, memory: [], contracts: 0,
    clock: 0, rooms: {}, project: null, recruits: [], perks: {}, realm: null};
}
export function fixGuild(g, apart = false){
  const n = Object.assign(blank(), g || {});
  const d = blank(); n.materials = Object.assign(d.materials, n.materials || {}); n.charter = Object.assign(d.charter, n.charter || {});
  if (!Array.isArray(n.charter.edicts)) n.charter.edicts = [];
  brynja66c(n); brave66d(n); brann336e(n);
  delete n.bonds; delete n.bondLog; if (n.realm){ delete n.realm.bondNote; delete n.realm.bondsDay; const W = n.realm.raids || {}; for (const q of [W.live, ...(W.replays || [])]) if (q && q.inputs) delete q.inputs.bonds; for (const c of [n.realm.cn, n.realm.cnLast]) if (c && c.fx) delete c.fx.bond; }      /* bonds between heroes are gone (28 Dec): an older save's are dropped, the rest of it as it was */
  n.rooms = n.rooms || {}; n.perks = n.perks || {}; if (!Array.isArray(n.hallQueue)) n.hallQueue = [];      // the player's build queue (iq-m5-144, point 15: sim/steward.js); an old save starts with an empty one
  n.recruits = n.recruits || []; n.clock = n.clock || 0;
  // a new guild starts from nothing: the four founders at level 1, in whatever rags the first contract hands them
  const veteran = !n.realm && Object.keys(n.heroes).length > 0;                    // a save from before the realm existed
  if (!Object.keys(n.heroes).length && !n.contracts && !n.clock) n.clock = 8 * RDAY / 24;                     // a new guild wakes at eight in the morning
  if (!Object.keys(n.heroes).length && !n.contracts) for (const f of FOUNDERS) n.heroes[f.name] = {cls: f.cls, surname: f.surname, lv: 1, xp: 0, perks: [], acumen: f.acumen, traits: PERSONA[f.name].traits, gear: {}, mood: .1, duty: 'party'};
  for (const [nm, h] of Object.entries(n.heroes)){ fixStress(h); if (!h.duty) h.duty = 'party'; if (!h.gear) h.gear = {}; if (!h.traits && PERSONA[nm]) h.traits = PERSONA[nm].traits; const F = FOUNDERS.find(f => f.name === nm); if (F){ if (!h.surname) h.surname = F.surname;      /* an old save's founders get their family names (iq-m5-137) */ if (h.acumen == null) h.acumen = F.acumen; if (h.lv == null) h.lv = F.lv; }
    if (h.lv == null) h.lv = 1; if (h.xp == null) h.xp = 0; if (!h.perks) h.perks = []; }
  if (!n.realm){ n.realm = freshRealm(Math.floor((n.clock || 0) * 7 + Object.keys(n.heroes).join('').length * 104729 + (globalThis.__IQ_SEED ?? Date.now() % 100000)));      /* (__IQ_SEED: the checks' one guild, tools/police/fixedguild.cjs) */
    // a veteran guild from before M4 keeps its standing: rank S and the whole map, so its heroes have somewhere to go
    if (veteran){ n.realm.rank = 'S'; n.realm.renown = RANKS[RANKS.length - 1][1]; n.realm.vet = true; for (const s of SITES) n.realm.sites[s.id] = {state: 'charted', clears: s.grade < 8 ? 1 : 0, visits: s.grade < 8 ? 1 : 0, last: null, quietUntil: 0, grown: 0}; } }
  const R0 = freshRealm(0); for (const k of Object.keys(R0)) if (n.realm[k] === undefined) n.realm[k] = R0[k];
  callings66(n);
  if (!apart) syncDyn(n); chart(n); fixTown(n); fixVault(n); fixMonsters(n); fixForge(n); fixHouses(n); fixCult(n); nameRivals(n);
  const fresh = !n.name; if (fresh) n.name = DEFAULT_NAME;
  // iq-m5-066e: lines that baked the guild's name in carry its mark instead, so a rename reaches them (sim/guildname.js)
  if (!n.gname66e){ n.gname66e = true; tokenise(n, n.name); if (n.name !== OLD_DEFAULT) tokenise(n, OLD_DEFAULT); }
  // iq-m5-067e (the user, 1 Nov): the guild is Godhand by default, and no person shares its name. Oswin's family name is
  // the realm's own (names.js founderFamily, from its seed); a save from before has its "Oswin Ironquill" swept to the
  // mark once, and a guild still called Ironquill (never renamed) becomes Godhand once. A renamed guild keeps its name
  if (!n.realm.founder) n.realm.founder = founderFamily(n.realm.seed || 0);
  if (!apart) setFounderName(n.realm.founder);
  if (!n.godhand67e){ n.godhand67e = true; founderSweep(n); if (!fresh && n.name === OLD_DEFAULT) n.name = DEFAULT_NAME; }
  oldTip(n);
  return n;
}
/* iq-m5-066c (the user, 1 Nov): the founder Sefa is Brynja now, a berserker with a voice of her own. A save from before
   renames her once, everywhere the guild keeps her name: her hero, the Company, squads,
   the journeys home and back, the quest log, feuds, local names, friends, keepsakes, the feed and the journal. Anyone else
   whose first name is Brynja (a recruit, a hero, a rival's) takes another first, so no two people share it */
export const RENAMED = [['Sefa', 'Brynja']];
const RENAME_FIRST = ['Hervor', 'Alfhild', 'Svala', 'Torunn', 'Gudrun', 'Ylfa'];
const isPlain = o => o && typeof o === 'object' && (Array.isArray(o) || Object.getPrototypeOf(o) === Object.prototype || Object.getPrototypeOf(o) === null);
/* every string and key in the save: a name as it stands, or as a word in a line; 'a|b' keys sorted again */
export function renameIn(o, from, to){
  const re = new RegExp('\\b' + from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g'), str = s => s === from ? to : re.test(s) ? (re.lastIndex = 0, s.replace(re, to)) : s;
  const key = k => k === from ? to : k.includes('|') && k.split('|').includes(from) ? k.split('|').map(x => x === from ? to : x).sort().join('|') : str(k);
  const walk = v => { if (typeof v === 'string') return str(v); if (!isPlain(v)) return v;
    if (Array.isArray(v)){ for (let i = 0; i < v.length; i++) v[i] = walk(v[i]); return v; }
    for (const k of Object.keys(v)){ const val = walk(v[k]), k2 = key(k); if (k2 !== k){ delete v[k]; v[k2] = val; } else v[k] = val; }
    return v; };
  re.lastIndex = 0; return walk(o);
}
function brynja66c(n){
  if (n.brynja66c) return; n.brynja66c = true;
  for (const [from, to] of RENAMED){
    // others called by the new name first: a person's name is a string that starts with it and a family name or byname
    const clash = new Set(), look = v => { if (typeof v === 'string'){ if (new RegExp('^' + to + ' [A-Z]').test(v) && v.length < 40) clash.add(v); return; } if (isPlain(v)) for (const x of Object.values(v)) look(x); };
    look(n.heroes); look(n.recruits); look(n.realm);
    for (const k of Object.keys(n.heroes || {})) if (k.startsWith(to + ' ')) clash.add(k);
    if (n.heroes && n.heroes[to] && n.heroes[from]) clash.add(to);
    const used = namesInUse(n); for (const k of Object.keys(n.heroes || {})) used.add(k);
    for (const old of clash){ const rest = old.slice(to.length); let nm = null;
      for (const f of RENAME_FIRST) if (!used.has(f + rest)){ nm = f + rest; break; }
      if (!nm){ let i = 2; while (used.has(RENAME_FIRST[0] + rest + ' ' + i)) i++; nm = RENAME_FIRST[0] + rest + ' ' + i; }
      used.add(nm); renameIn(n, old, nm); }
    if (n.heroes && n.heroes[from]) renameIn(n, from, to); }
}
/* iq-m5-066d (the user, 1 Nov): Brynja is Brave and Cheerful, no longer Pious. A save from before swaps the trait once
   (a new array, so the founders' table is never changed through a hero) */
function brave66d(n){
  if (n.brave66d) return; n.brave66d = true;
  const h = n.heroes && n.heroes.Brynja; if (!h || !Array.isArray(h.traits) || !h.traits.includes('pious')) return;
  h.traits = h.traits.includes('brave') ? h.traits.filter(t => t !== 'pious') : h.traits.map(t => t === 'pious' ? 'brave' : t);
}
/* iq-m5-336e (the user, 26 Nov): Brann is Brave, no longer Grumpy, and carries the Guild Master's own Rallying Voice; once */
function brann336e(n){
  if (n.brann336e) return; n.brann336e = true;
  const h = n.heroes && n.heroes.Brann; if (!h || !Array.isArray(h.traits)) return;
  const t = h.traits.filter(x => x !== 'grumpy'); for (const x of ['brave', 'rallying']) if (!t.includes(x)) t.push(x); h.traits = t;
}
/* round 11 (iq-m5-066): Brann becomes a paladin and Sefa a berserker. A save from before keeps everything else of theirs
   (level, XP, perks, mood, traits, scars, rare deeds, the gear that still fits); what the new calling cannot wear
   goes to the stash, kept (locked when a lock is free) for the player to give to someone else; the four skills they
   carried are chosen again from the new calling's (the Steward fills them, the player can change them on the hero page) */
export const CALLING_MOVES = [['Brann', 'knight', 'paladin'], ['Brynja', 'cleric', 'berserker']];      // (Brynja was Sefa: renamed first, by brynja66c)
function callings66(n){
  if (n.callings66) return; n.callings66 = true;
  for (const [nm, from, to] of CALLING_MOVES){ const h = n.heroes[nm]; if (!h || h.cls !== from) continue;
    h.cls = to; h.wasCls = from; h.loadout = []; h.loadoutSet = false; const moved = [];
    for (const sl of Object.keys(h.gear || {})){ const it = h.gear[sl]; if (!it || canUse(to, it)) continue; delete h.gear[sl]; delete it.pinned;
      const c = intoStash(n, it); if (lockedCount(n) < lockSlots(n)) c.locked = true; moved.push(c.name); }
    note(n, `${nm} takes up a new calling: ${to === 'paladin' ? 'a paladin, who holds the front and heals' : 'a berserker, who leaps into the foe'}.${moved.length ? ` What a ${to} cannot use went to the stash: ${moved.join(', ')}.` : ''}`); }
}
/* one hero as a contract knows them */
export function partyEntry(g, n, pay = 1){ const h = g.heroes[n]; return {name: n, cls: h.cls, lv: h.lv, xp: h.xp || 0, perks: (h.perks || []).slice(), marks: marksOf(h), ascR: (h.asc && h.asc.rank) || 0, acumen: h.acumen, traits: h.traits, scars: (h.scars || []).slice(), drilled: h.drilled || 0, scarCare: Object.assign({}, h.scarCare || {}), books: Object.assign({}, h.books || {}), sub: h.sub || null, lessons: Object.assign({}, h.lessons || {}), granted: h.granted || 0, rare: rareFor(g, h), loadout: (h.loadout || []).slice(), join: joinStage(g, n), ran: ranWith(g, n), met: Object.keys(h.met || {}), formNew: !!h.formNew, xk: xpK(g, n)*pay}; }
/* the part of the guild a contract starts from: the party the trip set out with, or the Steward's pick */
export function startOf(g, site, names){
  names = names || chooseParty(g, site);
  const coTrip = (g.realm && g.realm.trip && g.realm.trip.party) || [], cPay = site ? campPay(g, site.id || site) : 1;      // (sim/camps.js: the Company working from its forward camp)
  const party = names.length ? names.map(n => partyEntry(g, n, coTrip.includes(n) ? cPay : 1)) : null;      /* (formNew: the first contract in a higher form, its chronicle line; taken off in settle, iq-m5-319) */
  for (const p of party){ const TT = wornTitles(g, p.name); if (TT.length) p.titles = TT; }      // the titles the Hall of Fame and the Tourney give, worn into the contract (sim/fametitles.js)
  const woundedIn = names.filter(n => injured(g, g.heroes[n]));
  const best = Math.max(1, ...Object.values(g.heroes).map(h => h.lv || 1));
  return {heroes: clone(g.heroes), charter: clone(g.charter), warm: warmMap(g, names), memory: clone(g.memory.slice(-12)), jokes: jokesFor(g), party, focus: focusOf(g), woundedIn, best, bestiary: withRelics(g, bestiaryBonus(g)), mendDays: Math.round(MEND[(g.rooms || {}).infirmary || 0] * (1 - .2*((g.perks || {}).infirmary || 0)) * (1 - relicPower(g, 'mend')) * (1 - collBoon(g, 'mend')) * (1 - touchK(g, 'mend')) * 100) / 100,
    site: site ? site.id : null, mods: g.realm && g.realm.trip && g.realm.trip.mods ? clone(g.realm.trip.mods) : null};
}

export const addToStash = (g, it) => intoStash(g, it);
function intoStash(g, it){
  const c = clone(it); delete c.x; delete c.y; delete c.taken; delete c.stuck; delete c.got; delete c.home; delete c.via;      // a fresh entry in the hall's stash (the pack's stamps are its own, sim/pack.js)
  c.uid = 'i' + (g.nextItem++); c.at = Date.now(); g.stash.push(c); return c;
}
/* a contract has ended: heroes keep what they wear, the stash takes what was carried home, gold goes into the coffers */
/* a grand dungeon's clear (sim/trip.js grandOf, iq-m5-126) is worth this much more renown a grand step */
export const GRAND_RENOWN = .1;
/* a large dungeon laid truly large (sim/dungeon.js LARGE, 438) takes 1.4 to 1.7 times as long: its name is worth the days it
   costs, so the climb in rank keeps its pace (measured on the long road on 437's code, 27 Dec: at .5 the guild fell behind) */
export const LARGE_RENOWN = .7;
export function settle(g, run){
  if (!run.result || g.applied === run.seed) return false;
  g.applied = run.seed;
  const R = run.result; FATES.clear(); NAMED.clear();
  if (run.heroes && run.heroes.some(h => h.emeritus && (h.emOut || h.downed))) emToBed(g, run.site || ((g.realm || {}).trip || {}).place);      /* badly hurt: home to his bed (sim/emrest.js) */
  if (run.heroes && run.heroes.some(h => h.emeritus)) run = Object.assign({}, run, {heroes: run.heroes.filter(h => !h.emeritus)});      /* Alastair is never on the books (sim/emeritus.js) */
  const AL = run.allies && run.allies.length ? run.heroes.filter(h => h.ally != null) : null; if (AL) run = Object.assign({}, run, {heroes: ours(run.heroes)});      /* the parties beside the Company keep none of the guild's: their gold went by heads as the contract ended (sim/parties.js, iq-m5-330b) */
  for (const it of [...(run.items || []), ...(run.haul || []).map(q => q.it)]) if (it && it.from && typeof it.from === 'object' && it.from.day == null){ it.from.day = dayNo(g); it.from.where = run.site || null; if (run.squadName) it.from.squad = run.squadName; }      /* a legendary's provenance, for its card (iq-m5-324a) */
  for (const h of run.heroes || []) if (g.heroes[h.name] && g.heroes[h.name].formNew) delete g.heroes[h.name].formNew;      // the first contract in the higher form has been fought (iq-m5-319)
  if (R.gave > 4 && g.realm && !run.squadName) g.realm.known = {day: dayNo(g), site: (siteById(run.site) || {}).name || run.name || 'that place', bar: run.cow && run.cow.bars.length > 0 || undefined};      /* they knew the Company there, for the talk at home (sim/cowed.js) */
  if (R.used && g.realm && !run.squadName){ const U = R.used, L = R.left || {}, low = ['pot_hp', 'bread', 'bandage', 'torch'].find(k => U[k] && U[k].n && (L[k] || 0) <= ({pot_hp: 2, bread: 2, bandage: 1, torch: 1})[k]) || null;      /* what the packs did, for the talk at home (iq-m5-333, sim/itemuse.js) */
    g.realm.packNote = {day: dayNo(g), low, hungry: !!(U.bread && U.bread.hungry), drank: (U.pot_hp || {}).n || 0, site: run.site || null}; }
  if (R.fm && g.realm && !run.squadName){ const L = R.fm[R.fm.length - 1]; g.realm.fmLast = {who: L.who, m: L.m, day: dayNo(g)}; }      // a founder's moment, for the talk at home (sim/founders.js)
  if (R.puzzles && R.puzzles.length) notePuzzles(g, R.puzzles);
  if (R.ladder && !run.squadName) noteLadder(g, R.ladder);      // what this contract held, so the next ones hold other things (sim/ladder.js)      // the puzzles met, so the next dungeons set others (sim/puzzles.js)
  if (R.stats && g.realm){ const P = g.realm.puzzles || (g.realm.puzzles = {recent: [], met: 0, solved: 0}); P.solved += R.stats.solved || 0; P.secrets = (P.secrets || 0) + (R.stats.secrets || 0); }
  for (const h of run.heroes){ const was = g.heroes[h.name] || {};
    const gr = (R.grow || {})[h.name] || {lv: h.lv, xp: was.xp || 0, perks: was.perks || []};
    if (g.heroes[h.name] && g.realm && slotsFor({lv: gr.lv}) > slotsFor({lv: was.lv || 1})){ const sn = slotsFor({lv: gr.lv});      // a skill slot opened (iq-m5-331: a fifth at level 40, a sixth at 80), for the feed and the talk
      g.realm.slotOpen = {name: h.name, n: sn, day: dayNo(g)}; (g.realm.feed || (g.realm.feed = [])).push({day: dayNo(g), text: `${h.name} can carry a ${sn === 5 ? 'fifth' : 'sixth'} skill now.`, good: true}); }
    if (g.heroes[h.name] && g.realm && isFounder(h)){ const st = FM_LV.findIndex(L => (was.lv || 1) < L && gr.lv >= L); if (st >= 0){ const M = MOMENTS[h.name];      // a founder's moment grows at 40 and 80 (sim/founders.js)
      g.realm.fmGrow = {name: h.name, tier: st + 2, day: dayNo(g)}; (g.realm.feed || (g.realm.feed = [])).push({day: dayNo(g), text: `${h.name}'s ${M.name} grows: ${M.tiers[st + 1].replace(/^./, c => c.toLowerCase())}`, good: true}); } }
    { const held = Object.values(was.gear || {}); for (const it of [...Object.values(h.gear), ...(run.items || [])]) lifted(it, held); }      /* (a contract begun before 453 hands its gear back as strong as the guild holds it) */
    carryMarks(g, was.gear, [...Object.values(h.gear), ...(run.items || [])]);      // (work ordered on it meanwhile finds it again, 442)
    g.heroes[h.name] = Object.assign(was, {cls: h.cls, gear: clone(h.gear), mood: R.moods ? R.moods[h.name] : 0, traits: traitsOf(h), lv: gr.lv, xp: gr.xp, perks: gr.perks.slice(), acumen: was.acumen, duty: was.duty || 'party'});
    // the wounded stay home to mend; the infirmary shortens it
    if (h.downed && !h.dead) g.heroes[h.name].injuredUntil = (g.clock || 0) + MEND[roomT(g, 'infirmary')] * DAY * (1 - .2*((g.perks || {}).infirmary || 0)) * (1 - relicPower(g, 'mend')) * (1 - collBoon(g, 'mend')) * (1 - touchK(g, 'mend')); }      // (the infirmary's herb-drying rack, sim/touches.js)
  // gravely wounded in a Deathmark battle (round 3: never killed): home for about a week, and a scar for good
  for (const h of run.heroes) if (h.grave && !h.dead && g.heroes[h.name]) graveWound(g, g.heroes[h.name], h.name, run);
  // fallen for good (nothing kills a hero any more; kept for old saves)
  for (const h of run.heroes) if (h.dead){ g.memory.push({text: `when we lost ${h.name}`, n: (g.contracts || 0) + 1}); delete g.heroes[h.name]; }
  // time at the hall: moods ease halfway back to normal
  keepJokes(g, run);
  if (!run.squadName) for (const h of run.heroes || []) if (h.ally == null) keepRan(g, h.name, 1);      // a dungeon done side by side: how they talk to each other after (sim/newtalk.js)
  if (!run.squadName) for (const h of run.heroes || []){ const G = g.heroes[h.name]; if (G && G.settling > 0) G.settling--; }      // a newcomer settles in over a few of the Company's contracts (sim/people.js SETTLE)
  for (const h of run.heroes) if (g.heroes[h.name]) g.heroes[h.name].mood = Math.round((g.heroes[h.name].mood || 0)*.5*100)/100;
  setSettle(g, run);      // set pieces found, a set's quest run counted (sim/sets.js, iq-m5-217)
  stressSettle(g, run);      // stress carried home, a virtue found, honours and fears from what they did (sim/stress.js, iq-m5-190)
  if (!run.squadName && run.den) misfitAfter(g, run);      // the den at the bottom: slain, or left where it is (sim/misfit.js)
  if (!run.squadName && run.red) redAfter(g, run);      // a Red Rift met: noted, its tries counted, closed when spent (sim/redrift.js)
  if (!run.squadName) noteMechs(g, R);      // what each master was seen to do, for its boss sheet (sim/bossmech.js, iq-m5-226)
  if (R.stats) checkObjectives(g, Object.assign({slain: R.slain, warden: !!R.won}, R.stats));
  if (R.stats && R.stats.down){ const M = g.materials || (g.materials = {}); M.down = (M.down || 0) + R.stats.down; }      // phoenix down off the Emberlings (iq-m5-337e): kept with the materials
  g.contracts = (g.contracts || 0) + 1;
  g.beastClock = Math.round(((g.beastClock != null ? g.beastClock : g.contracts - 1) + (run.squadName && run.poolK != null ? run.poolK : 1))*1000)/1000;      // the named monsters' clock (sim/monsters.js beastClock, iq-m5-173)
  for (const m of R.memory || []) g.memory.push({text: m.text, n: g.contracts});
  if (g.memory.length > 30) g.memory.splice(0, g.memory.length - 30);
  // the whole party down: nobody walks out on their own, so someone has to carry them out (the user, 28 Oct: "if heroes
  // all get knocked out then we need to be logical on how they get transported back or out"); it costs, never for good
  // (an epic's deep, iq-m5-187: those who would be there carry them back to the last haven instead, sim/epic.js; a share of
  // what they found is left behind)
  if (run.epic && !R.won){ const keep = Math.ceil(run.items.length*(1 - 1/3)), big = run.items.filter(BIG_FIND), kept = new Set(big.concat(run.items.filter(q => !BIG_FIND(q)).slice(0, Math.max(0, keep - big.length))));      /* (a legendary or ancestral is never left behind: carried out first, the owner, 20 Dec) */
    for (const it of run.items) if (!kept.has(it)) noteFate(it, 'deep'); run.items = shedGems(g, run.items, run.items.filter(q => kept.has(q))); }
  if (!run.epic && !R.won && run.heroes.some(h => !h.dead) && run.heroes.every(h => h.downed || h.dead)) rescue(g, run);
  // near a forward camp, the haul waits at the camp (sim/camps.js); a Company out on the road carries the rest home in its
  // pack (sim/pack.js: upgrades for those with it are worn at once); a squad's haul goes to the hall's stash as before
  // a squad's haul and gems share the renown pool too (iq-m5-173, sim/muster.js): many squads bring the stash about what one
  // did; the rest stays with the squad as its own kit
  const forCo = run.squadName ? squadFindsHome(g, run) : [];      // a squad's find that beats a Company member's piece comes home for them first (iq-m5-324b)
  for (const e of run.haul || []) if (e && e.old && !e.home) choiceOver(g, e.who, e.old, e.it);      // a better find put on over a piece you chose (433)
  for (const it of run.items || []) delete it.pinned;
  if (run.squadName && run.poolK != null && run.poolK < 1){ const co = bagForCompany(g, run, forCo), home = (it, i) => co.has(it) || shortOf(g, it) || poolKeeps((run.seed >>> 0) + 7919*(i + 1), run.poolK);      // (433: what the Company needs out of the bags comes home whatever the share, and a set piece the guild has too few of)
    run.items.forEach((it, i) => { if (!home(it, i)) noteFate(it, 'squad'); }); run.items = shedGems(g, run.items, run.items.filter(home)); if (R.gems) R.gems = R.gems.filter((gm, i) => poolKeeps((run.seed >>> 0) + 104729*(i + 1), run.poolK)); }
  riftSettle(g, run, {siteById, makeItem, capRarity, powerCap, kindFor, fameRift, riftRelic, relicFound, gainRelic, riftCurio, findCurioId, markDeed});      // (the Rifts' relics, curios, deeds and record, CG2)
  ashSettle(g, run);      // a Cult cell broken, a Herald's hold taken, a curse lifted (sim/ashcult.js, iq-m5-346)
  bringSettle(g, run);      // the guild's own squads that went in beside the Company (sim/bring.js, 438)
  graidSettle(g, run);      // a guild raid's record and the week's mark (sim/guildraid.js, M6.5)
  if (AL && !run.squadName) alliesSettle(g, run, jointDone);      // a joint run shared, the guilds beside the Company remember it (iq-m5-330b)
  adaptSettle(g, run);      // the families the Company keeps beating the same way learn from it (sim/adapt.js, M6.5)
  loyalSettle(g, run);      // a contract counts as work for loyalty, a win a little more (sim/loyalty.js, M6.6)      // a Hollow Rift's sure piece and its shard (sim/rifts.js, M6.5)
  run.items.push(...forCo);
  { const camp = campTakes(g, run), pack = !run.squadName && !camp && companyAway(g); for (const it of run.items) camp ? toCamp(g, it) : pack ? packGear(g, it, 'haul') : intoStash(g, it); }
  if (!run.squadName && run.supplies) fixShort(g, run);      // what the Company ran out of, for the porters (sim/household.js)
  const ck = run.squadName ? 'squads' : 'contracts';      // the hall's ledger (sim/ledger.js)
  { const tk = taleGold(run.ropts && !run.squadName ? run.ropts.tale : null); if (tk !== 1) run.result.gold = Math.round(run.result.gold*tk); }      // a hoard as the tale had it, true or not (sim/tales.js, iq-m5-188)
  earn(g, run.result.gold, ck);
  const rg = Math.round(run.result.gold * relicPower(g, 'gold')); if (rg){ earn(g, rg, ck); run.result.gold += rg; }      // the Crown of the Low Kings
  const cs = run.site && siteById(run.site), cbg = cs && !run.squadName ? collBoon(g, 'gold', siteRegion(cs)) : 0, cg = Math.round(run.result.gold*cbg); if (cg){ earn(g, cg, ck); run.result.gold += cg; }      // the books' gold (a full set of curios, a whole chapter of deeds, the guild's fame), under one cap (sim/collections.js, iq-m5-191)
  heatSettle(g, run, earn, dayNo, salvageYield);      // the Heat dial's extra gold and materials, its deeds (sim/heat.js, iq-m5-203): never XP or renown
  stewardSettle(g, run);      // the contract's gold in the day books; the Company's gear mended (sim/steward.js)
  wearAfter(g, run);      // the party's gear worn by how hard it was: mended before its next contract (sim/wear.js, iq-m5-067j)
  settleSite(g, run);
  if (!run.squadName && g.realm && R.meter){ const s = run.site && siteById(run.site), mv = mvpLine(R.meter, the(s ? s.name : run.name || 'the dark')); if (mv){ (g.realm.feed || (g.realm.feed = [])).push({day: dayNo(g), text: mv}); if (g.realm.feed.length > 60) g.realm.feed.splice(0, g.realm.feed.length - 60); } }      /* who carried the contract, one line (sim/meter.js) */
  if (!run.squadName){ auroraSettle(g, run, {siteById, freeRelics, relicLuck, gainRelic}); woundSettle(g, run, {siteById, dayNo, fameWound}); }      // the Aurora Vault's piece of the lights, the Wound's deepest floor (sim/northspecial.js, M6.11b)
  commContract(g, run);      // the guild board's commissions (sim/commissions.js, iq-m5-203): filled only by work done
  if (!run.squadName) qdSettle(g, run);      // a quest dungeon's aim met or not (sim/questdungeons.js): its quest moves on
  if (!run.squadName){ hookNow(g, run.result && run.result.won ? 'co:won' : 'co:lost');      /* how the last contract went, for talk fitted to it (sim/everyday.js ctxOf) */
    lifeAfterContract(g, run.site, !!(run.result && run.result.won)); arcAfterContract(g, run.site, !!(run.result && run.result.won)); }      // quest steps the Company's contracts complete (sim/life.js)
  if (!run.squadName) rareDeeds(g, run);      // deeds that open legendary skills
  fameAfter(g, run);      // the Hall of Fame's records (sim/fame.js, iq-m5-191)
  if (!run.squadName && R.won){ const gs0 = cs && GRADES[cs.grade]; if (gs0 && gs0.deathmark && R.flawlessBoss) markDeed(g, 'deathmark'); if (run.grand || (run.ropts && run.ropts.grand)) markDeed(g, 'grand'); }
  checkDeeds(g);      // the Book of Deeds (sim/deeds.js)
  const finds = !run.squadName || poolKeeps(run.seed, run.poolK == null ? 1 : run.poolK);      // a squad's chance at a find shares the renown pool (sim/muster.js, iq-m5-173)
  if (finds){ const tm = rollTome(g, run, run.seed); }
  if (finds){ const br = rollBook(g, run, run.seed); if (br){ const s = run.site && siteById(run.site); gainBook(g, br, `${run.squadName || 'The Company'} found it in ${s ? s.name : 'the dark'}`); } }
  if (finds){ const id = rollRelic(g, run, run.seed); if (id){ const s = run.site && siteById(run.site), from = `${run.squadName || 'The Company'} brought it out of ${s ? s.name : 'the dark'}`; if (run.squadName) gainRelic(g, id, from); else relicFound(g, id, from); if (run.result) run.result.relic = id; } }
  settleBeasts(g, run);
  if ((R.gemsBack || []).length){ R.gems = (R.gems || []).concat(R.gemsBack); R.gemsBack = []; }      /* gems out of replaced or dropped pieces, never the pool's share (iq-m5-353) */
  if ((R.gems || []).length){ if (!run.squadName && companyAway(g)) gemsFound(g, R.gems, `out of ${(siteById(run.site) || {}).name || 'the dark'}`); else { addGems(g, R.gems); g.realm.feed.push({day: dayNo(g), text: `The Company brought home ${R.gems.length === 1 ? 'a gem' : R.gems.length + ' gems'} for the forge.`, good: true}); } }
  tidy(g);
  nameHeld(g);      // a new legendary named, a second unique made one of a kind (sim/naming.js, iq-m5-304, D3A)
  { const plan = stashPlan(g); R.haul = haulOf(g, run, (g, it) => plan.get(it.uid) || wantedWho(g, it)); }      // THE HAUL: every piece found and where it ended (sim/haul.js, iq-m5-158), and who a kept piece waits for
  return true;
}
/* a squad's finds that beat what one of the Company wears (iq-m5-324b, the user's rule: the Company first): the squad's
   hero puts their old piece back on, and the find rides home to the stash, held there for the Company (sim/gearfirst.js);
   returns the finds for the stash */
const sameIt = (a, b) => a && b && a.name === b.name && a.power === b.power && a.slot === b.slot && a.rar === b.rar;
function squadFindsHome(g, run){ const out = [], co = ((g.company || {}).members || []).filter(n => g.heroes[n]); if (!co.length || !(run.haul || []).length) return out;
  for (const e of run.haul){ if (!e || !e.who || co.includes(e.who) || !g.heroes[e.who]) continue; const H = g.heroes[e.who], cur = (H.gear || {})[e.slot]; if (!sameIt(cur, e.it)) continue;
    const wants = co.some(n => { const h = g.heroes[n]; if (!canUse(h.cls, cur, h.lv || 1)) return false; const sl = slotFor({cls: h.cls, gear: h.gear || {}}, cur); return stewardMayFit(g, (h.gear || {})[sl], cur) && fitGain(h, cur, sl).ok; });
    if (!wants) continue;
    const i = e.old ? run.items.findIndex(q => sameIt(q, e.old)) : -1, old = i >= 0 ? run.items.splice(i, 1)[0] : null;
    if (old){ H.gear[e.slot] = old; addGems(g, moveGems(cur, old)); } else { delete H.gear[e.slot]; addGems(g, takeGems(cur)); } delete cur.pinned; out.push(cur); e.home = true; }      /* the gems go back with the old piece (iq-m5-353) */
  return out; }
/* the finds in a squad's bags that nobody there put on (433, the user, 25 Dec: "the company will always get/keep the best
   gear found by anyone"): the best for each Company member's slot by the hold's own bar (holdsOf), read beside the stash
   and what already rides home for them. What the squad's heroes wore before is theirs, no find */
export function bagForCompany(g, run, forCo){ const W = run.haul || [], own = new Set(W.map(e => e.old).filter(q => q && !W.some(e => e.it === q)));
  const B = run.items.filter(it => !own.has(it)), as = (L, k) => L.map((it, i) => Object.assign({}, it, {uid: k + i})), H = holdsOf(g, [...(g.stash || []), ...as(forCo || [], 'home'), ...as(B, 'bag')]);
  return new Set(B.filter((it, i) => H.has('bag' + i))); }
/* the stash keeps only what some hero could use (the user's rule, 28 Oct): a piece that is no upgrade for anyone in the
   guild, now or within five levels, goes to market or to the salvage pile by the Purse. Locked pieces stay. */
/* the supplies the Company ran out of on its last contract (the household's porters pack one more of each, sim/household.js) */
const SHORTABLE = ['pot_hp', 'pot_mp', 'bandage', 'bread', 'torch', 'scroll', 'bomb'];
function fixShort(g, run){ const C = g.company || (g.company = {}); C.short = SHORTABLE.filter(k => (run.supplies[k] ?? 1) <= 0); }
/* a piece someone wants by the stash's one standard (sim/gearfirst.js keepWhy, iq-m5-324b: a real upgrade by the Steward's
   own bar for someone now, or for one of the Company within a level or two; it had been any gain at all within five
   levels for anyone, so the stash held pieces nobody would ever wear) */
const PACK_CTX = () => ({holds: new Map()});
export const wantedBy = (g, it) => !!keepWhy(g, it, PACK_CTX());
/* who a piece is wanted by ({who}), for the haul's row "to the stash for Wren" */
export const wantedWho = (g, it) => keepWhy(g, it, PACK_CTX());
/* a legendary or ancestral: never sold or left behind. Wanted by someone, it is kept (the stash's room or the pack's load
   never pushes it out); wanted by nobody, it is salvaged for its materials, its power learned first (the owner, 12 Dec:
   "legendary should always be broken down for materials if no one else can or will use it"; 20 Dec: never sold or left
   behind). The same test as sim/run.js BIG_PIECE (a piece left in the dark on the way out) */
export const BIG_FIND = BIG_PIECE;
/* what becomes of a piece nobody keeps, by the one rule (clearStash, and the item card's verdict, sim/verdict.js): 'seal'
   a second copy of a set piece salvaged for its set's seal (sim/sets.js); 'learn' a legendary nobody wants salvaged to
   teach the forge its power (the Armourer's Roll, iq-m5-199); with a smith on site, 'salvage' when it yields materials
   the guild needs (need: clearNeed), else 'sell'; without one, by its rarity against the Purse */
export function clearWay(g, it, need){
  if (it.set) return 'seal'; if (wouldLearn(g, it)) return 'learn'; if (BIG_FIND(it)) return 'salvage';      // (a legendary or ancestral is never sold: broken down for its materials, the owner, 12 Dec)
  if (need) return Object.keys(salvageYield(it)).some(k => (need[k] || 0) > 0) ? 'salvage' : 'sell';
  return VALUE_RANK[it.rar] <= ((g.charter || {}).purse === 'Save' ? 0 : (g.charter || {}).purse === 'Build' ? 3 : 2) ? 'salvage' : 'sell'; }
/* the materials the guild needs, when a smith is on site to salvage for them (the forge built, or someone at the anvil) */
export const clearNeed = g => (((g.rooms || {}).forge || 0) > 0 || smiths(g).length > 0) ? matNeed(g) : null;
export function clearStash(g){
  let salvaged = 0, sold = 0, gold = 0;
  // with a smith on site (the forge built, or someone at the anvil) the logic engine salvages what yields materials the
  // guild needs (the next rooms, the forge's working stock) and sells the rest; without one, the old rule by rarity
  const need = clearNeed(g);
  const order = g.stash.slice().sort((a, b) => VALUE_RANK[b.rar] - VALUE_RANK[a.rar]), plan = stashPlan(g);      // the richest salvage first; what stays and why (sim/gearfirst.js, iq-m5-324b)
  for (const it of order){ if (it.locked || it.keepsake || it.maker || atForge(g, it) || plan.has(it.uid) || (it.forHero && g.heroes[it.forHero]) || keepSetPiece(g, it)) continue;      // (the guild's only one of a set piece is kept, iq-m5-217)      // (a piece kept for a hero is theirs: sim/gear.js)      // (a commissioned piece waits for its hero: sim/forge.js)
    const way = clearWay(g, it, need);      // (the one rule, read by the item card's verdict too: sim/verdict.js)
    if (way === 'sell'){ gold += sell(g, it.uid); sold++; continue; }
    const got = salvage(g, it.uid) || {}; if (way === 'salvage' && need) for (const k in got) need[k] = (need[k] || 0) - got[k]; salvaged++; }
  if (salvaged || sold) note(g, `The Steward cleared out what nobody can use: ${salvaged ? `${salvaged} salvaged` : ''}${salvaged && sold ? ', ' : ''}${sold ? `${sold} sold for ${gold} gold` : ''}.`);
}
/* what becomes of a piece nobody in the guild is better off with (the user, 14 Dec: "if not, scrap, if not worth the scrap,
   sell"): 'scrap' when its salvage is worth something to the guild (a set piece's seal, a power for the forge to learn, the
   materials the guild needs with a smith on site; without one, by its rarity and the Purse on the Charter), else 'sell'.
   need and smith may be passed in for a pass over many pieces */
export function scrapOrSell(g, it, need, smith){
  if (smith === undefined){ smith = ((g.rooms || {}).forge || 0) > 0 || smiths(g).length > 0; need = smith ? matNeed(g) : null; }
  if (it.set || wouldLearn(g, it) || BIG_FIND(it)) return 'scrap';      // (a legendary or ancestral is never sold)
  if (need){ const y = salvageYield(it); return Object.keys(y).some(k => (need[k] || 0) > 0) ? 'scrap' : 'sell'; }
  return VALUE_RANK[it.rar] <= ((g.charter || {}).purse === 'Save' ? 0 : (g.charter || {}).purse === 'Build' ? 3 : 2) ? 'scrap' : 'sell'; }
/* the Steward keeps the stash under its cap: salvage the least valuable unlocked pieces first, sell if that is not enough */
export function tidy(g){
  clearStash(g);
  if (g.stash.length <= stashCap(g) + 10*((g.perks || {}).vault || 0)) return;
  const holds = holdsOf(g), order = g.stash.filter(it => !it.locked && !it.keepsake && !it.maker && !atForge(g, it) && !keptFor(g, it) && !keepSetPiece(g, it) && !BIG_FIND(it)).sort((a, b) => (holds.has(a.uid) - holds.has(b.uid)) || (VALUE_RANK[a.rar] - VALUE_RANK[b.rar]) || (a.power - b.power));      /* (a piece held for one of the Company goes last, iq-m5-324b) */
  let salvaged = 0, sold = 0, gold = 0;
  while (g.stash.length > stashCap(g) + 10*((g.perks || {}).vault || 0) && order.length){
    const it = order.shift();
    if (wouldLearn(g, it) || VALUE_RANK[it.rar] <= (g.charter.purse === 'Save' ? 0 : g.charter.purse === 'Build' ? 3 : 2)){ salvage(g, it.uid); salvaged++; }      // (a power to learn: salvaged, iq-m5-199)
    else { gold += sell(g, it.uid); sold++; }
  }
  if (salvaged || sold) note(g, `The stash was full. The Steward ${salvaged ? `salvaged ${salvaged}` : ''}${salvaged && sold ? ' and ' : ''}${sold ? `sold ${sold} for ${gold} gold` : ''}.`);
}
/* the realm side of a finished contract: the site's record, renown and rank, and the guild's feed */
function settleSite(g, run){
  const RL = g.realm, s = run.site && siteById(run.site); if (!RL || !s) return;
  const R = run.result, st = RL.sites[s.id] || (RL.sites[s.id] = {state: 'charted', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0});
  const first = R.won && !st.clears;
  st.visits++; st.last = dayNo(g); if (!run.squadName) st.co = true;      // (co: the Company itself has been in, company.js freshFirst)
  if (run.ropts && run.ropts.ent != null){ const es = entState(g, s, run.ropts.ent); es.last = dayNo(g); if (R.won){ es.clears++; es.quietUntil = (g.clock || 0) + (2 + (run.seed % 3)) * RDAY; es.by = null; } }
  notePerf(g, 'you', !!R.won, s.grade);      // (every party of ours: the Company and each squad)
  if (first) addTrophy(g, s);
  // the site's own master (iq-m5-054): the Bestiary records it the first time it falls, and counts each time after
  const BS = R.boss && R.boss.slain && R.boss.site === s.id ? bossSpec(s) : null, bRec = BS ? recordBoss(g, BS, dayNo(g)) : null;
  if (bRec && bRec.kills === 1) RL.feed.push({day: dayNo(g), text: `The Bestiary records a new master: ${BS.name}, ${({undead: 'one of the undead', cultist: 'of the Ashen Cult', beast: 'a great beast', construct: 'an engine of the old smiths', fungal: 'a great growth of the dark', drowned: 'one of the drowned', fey: 'one of the Old Folk', demon: 'a demon out of the pit', barrow: 'a king of the barrow dead', sylvan: 'an old spirit of the woods', bound: 'a spirit that broke its bindings', troll: 'a troll grown old and huge', giant: 'a lord of the giants', gloom: 'a seer of the Sightless', crone: 'a mother of the rook-crones', wraith: 'a queen of the pale spirits', brood: 'a brood queen of the spiders', lurker: 'a lurker grown huge in the dark'})[BS.fam] || 'a great foe'}, the lord of ${s.name}.`, good: true});
  if (R.won && !R.summary && R.time > 0 && !run.squadName){ const mn = Math.round(R.time/60*10)/10; if (st.fast == null || mn < st.fast) st.fast = mn; }      // the guild's fastest clear here, played out (the leaderboards, sim/rivals.js boards)
  if (R.won){ st.clears++; st.grown = 0; st.quietUntil = (g.clock || 0) + (2 + (run.seed % 3)) * RDAY*(s.late ? HIGH.rest : 1); if (!run.squadName) st.wonAt = g.clock || 0; }      // (the Company's own win, for a giant beyond the lair: sim/beasts.js, iq-m5-277)
  if (R.won && !run.squadName){ const K = doorKey(g, s.id, (run.heroes.find(h => !h.dead && !h.ally) || {}).name, s.name); if (K) RL.feed.push({day: dayNo(g), text: `${K.name.replace(/^./, m => m.toUpperCase())} comes home from ${s.name}, for the cabinet.`, good: true}); }      // a door the old seat locked (sim/highdungeons.js)
  refillAfter(g, s, R.won, !run.squadName); if (R.won) winBack(g, s.id, run.squadName ? The(run.squadName) : null);      /* (what a horde from here dragged off, sim/lostraid.js) */
  if (st.scars || run.scar) mergeScars(st, run, dayNo(g));      /* (what the fights broke: sim/scars.js) */
  if (!run.squadName) settleTale(g, run);      // the Company has seen for itself: the rumour settled in the quest book (sim/tales.js)      // a clear empties it until it fills again; a fall back leaves it whole (sim/refill.js, iq-m5-188)
  // a Deathmark call: turned back at the lair door, or fell back out of the arena (the boss heals, and remembers them)
  if (R.won) st.remember = 0;
  else if (R.stairBack) RL.feed.push({day: dayNo(g), text: `At the stairs in ${s.name} the Steward read the floor below as beyond the party, and they turned back the way they came, leaving part of the haul behind.`, bad: true});
  else if (R.backedOut) RL.feed.push({day: dayNo(g), text: `The party backed out of ${s.name} the way it came, leaving part of the haul behind.`, bad: true});
  else if (R.fellBack){ st.remember = Math.min(3, (st.remember || 0) + 1); RL.feed.push({day: dayNo(g), text: `The party fell back out of the lair at ${s.name}, leaving part of the haul behind. ${run.bossName ? The(run.bossName) : 'Its master'} will be ready for them next time.`, bad: true}); }
  else if (R.doorBack) RL.feed.push({day: dayNo(g), text: `At the lair door in ${s.name} the Steward judged the odds too long and turned the party back. They watched it from the door, and know it a little better.`});
  // a rival met inside: they remember how it went
  if (run.rival && RL.rivals){ const q = RL.rivals.list.find(z => z.id === run.rival.id); if (q){ const d = run.rival.kind === 'help' ? (R.won ? 10 : 4) : run.rival.kind === 'race' ? -8 : R.won ? 25 : 0;
    touchRival(g, q, d, 'dungeon', run.rival.kind === 'help' ? `Fought a boss alongside the «G» in ${s.name}.` : run.rival.kind === 'race' ? `Raced the «G» through ${s.name}.` : R.won ? `Were brought out of ${s.name} by the «G».` : `Were trapped in ${s.name}; the «G» could not reach them.`);
    if (run.rival.kind === 'rescue' && R.won){ RL.renown += 2*s.grade; RL.feed.push({day: dayNo(g), text: `The guild brought a trapped ${q.name} party out of ${s.name}. They won't forget it.`, good: true}); }
    else RL.feed.push({day: dayNo(g), text: run.rival.kind === 'help' ? `Fought alongside ${q.name} in ${s.name}.` : `Raced ${q.name} through ${s.name}.`}); } }
  if (R.meet && R.meet.met && !run.squadName) meetSettle(g, R, s.name, touchRival, (text, good, bad) => RL.feed.push({day: dayNo(g), text, good: !!good, bad: !!bad}));      // others met inside (sim/meet.js, iq-m5-067)
  R.flawlessBoss = R.won && !(R.injured || []).length && !(R.fallen || []).length;
  const u1 = urgentBonus(g, s.id, R.won, !!run.squadName), urgent = u1 * patronBonus(g, s.id, R.won); if (urgent > 1){ const extra = Math.round(R.gold*(urgent - 1)); earn(g, extra, run.squadName ? 'squads' : 'contracts'); R.gold += extra; R.urgent = u1 > 1; }
  const RED0 = run.red || (run.ropts && run.ropts.red) || null;      // (a Red Rift's grand step left out of its renown, also where it was told by the summary and never opened: sim/away.js)
  const rn = Math.round(renownFor(s, R, first && !s.late)*renownShare(s)*urgent*(1 + relicPower(g, 'renown'))*(1 + touchK(g, 'renown'))*(run.renownShare == null ? 1 : run.renownShare)*(1 + .25*(run.big || (run.ropts && run.ropts.big) || 0))*(1 + GRAND_RENOWN*(RED0 ? RED0.grand0 || 0 : run.grand || (run.ropts && run.ropts.grand) || 0))*(laidLarge(RED0 && run.ropts ? Object.assign({}, run.ropts, {grand: RED0.grand0 || 0}) : run.ropts) ? 1 + LARGE_RENOWN : 1));      /* (a Red Rift's win: the renown of the place as it is; its richer gold, experience and finds are the rift's reward, sim/redrift.js) */ RL.renown += rn; R.renown = rn;
  /* lost: it costs the guild's name instead (realm.js renownLoss), a squad's by its own share; a way in that would not open
     (sim/progress.js) or a guild raid's heart shut by the others' wings is no fault of theirs */
  const beaten = !R.won && run.heroes.filter(h => !h.ally).every(h => h.downed || h.dead), due = R.won || R.noFault || run.red ? 0 :      /* (a Red Rift costs no renown when lost: it was sprung on the Company, not chosen; sim/redrift.js) */ Math.round(renownLoss(s, beaten)*(run.renownShare == null ? 1 : run.renownShare)), lost = lossFrom(RL.renown, RL.rank, due);
  if (lost){ RL.renown -= lost; R.renown = -lost; } if (due > lost && !run.squadName) R.held = true;      // (a grand dungeon is worth a tenth more a step, iq-m5-126: the user, 4 Nov, "yes do it"; the season's caps beyond still hold)      // (a larger, deeper dungeon for five or six is worth more: iq-m5-093)      // a squad's clears count a quarter
  const lv = Object.entries(R.grow || {}).map(([n, q]) => [n, q.lv - ((run.guildStart && run.guildStart.party || []).find(p => p.name === n) || {lv: q.lv}).lv]).filter(([, d]) => d > 0);
  if (R.nights && R.nights.n && !run.squadName) RL.feed.push({day: dayNo(g), text: `Deep in ${The(s.name).replace(/^The /, 'the ')} the Company made camp to sleep before going on.`});      // a night's rest inside a long dungeon (sim/dungeoncamp.js, iq-m5-130): said once, never counted
  if (R.urgent) RL.feed.push({day: dayNo(g), text: `The urgent notice for ${s.name} is answered: half again the gold and renown.`, good: true});
  RL.feed.push({day: dayNo(g), text: R.won ? `${first ? 'First clear of' : 'Cleared'} ${s.name} (Grade ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][s.grade]}): +${rn} renown.` : `The Company ${beaten ? 'came out of' : 'fell back from'} ${s.name}${beaten ? ' on litters, beaten' : ''} at depth ${R.floors}${lost ? `: -${lost} renown` : ''}.${R.held ? ` Rank ${RL.rank} is safe: a loss never takes the guild below it.` : ''}`, good: R.won});
  for (const [n, d] of lv) RL.feed.push({day: dayNo(g), text: `${n} reached level ${R.grow[n].lv}${d > 1 ? ` (+${d})` : ''}.`, good: true});
  for (const n of R.fallen || []) RL.feed.push({day: dayNo(g), text: `${n} fell in the Deathmark battle at ${s.name}.`, bad: true});
  if (RL.feed.length > 60) RL.feed.splice(0, RL.feed.length - 60);
  // the house whose band this is notices; the Cult notices too
  if (R.won){ const hk = houseOf(s); if (hk) addRep(g, hk, 3*s.grade*(first ? 3 : 1)); }
  cultAfterContract(g, s, R, !!run.squadName);      // (a squad's win a tenth as far, under the squads' daily cap: 412)
  // the unlock ladder (iq-m5-077): a great master's fall may open an under-vault; a new grade's what's-new note
  if (R.won && !run.squadName && !s.deep && s.grade >= 7) openDeep(g, s, run.seed, LAD.deep[s.grade] || 0);
  if (!run.squadName){ const N = ladderNotes(g, topGradeOf(RL.rank, GRADES, rankIndex)); if (N) RL.feed.push({day: dayNo(g), text: `The guild may now take Grade ${['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][N.grade]} contracts. Deeper dungeons hold new things: ${N.items.map(q => q.name.toLowerCase()).join(', ')}.`, good: true}); }
  const rk0 = RL.rank; rankUp(g); if (RL.rank !== rk0) syncDyn(g); chart(g);      /* (a new land's places open with the rank, sim/newlands.js) */
  { const W = rankWaits(g); if (W && RL.gateTold !== W.id){ RL.gateTold = W.id; RL.feed.push({day: dayNo(g), text: W.text, good: true}); } }      /* (said once, sim/company.js) */
  if (RL.rank !== rk0 && HALL_GROWTH[rankIndex(RL.rank)]) RL.feed.push({day: dayNo(g), text: `Rank ${RL.rank}. ${HALL_GROWTH[rankIndex(RL.rank)]}`, good: true});
}
/* a champion's fall in renown by the contract's grade: mult its worth (a named monster's sim/monsters.js namedPay), share a squad's */
export const championRenown = (grade, mult, share) => Math.round(3*Math.pow(grade, 1.35)*mult*(share == null ? 1 : share));
/* the monsters met on a contract: the Bestiary, champions slain (a trophy and renown for a named one) and the named that got away */
function settleBeasts(g, run){
  const RL = g.realm; if (!RL || !run.result || !run.result.monsters) return;
  const grade = run.grade || (run.ropts && run.ropts.grade) || 1;
  settleMonsters(g, run, (text, good, mult) => { const rn = mult ? championRenown(grade, mult, run.renownShare) : 0; if (rn){ RL.renown += rn; run.result.renown = (run.result.renown || 0) + rn; }
      RL.feed.push({day: dayNo(g), text: text + (rn ? ` +${rn} renown.` : ''), good: !!good, bad: good === false}); },
    t => { fixVault(g); g.trophies.push({site: 'named:' + t.name, name: t.name, grade: t.grade, day: dayNo(g), named: true, fam: t.fam || null}); });
  const rk0 = RL.rank; rankUp(g); if (RL.rank !== rk0 && HALL_GROWTH[rankIndex(RL.rank)]) RL.feed.push({day: dayNo(g), text: `Rank ${RL.rank}. ${HALL_GROWTH[rankIndex(RL.rank)]}`, good: true});
}
function note(g, text){ g.notes.push({t: Date.now(), text}); if (g.notes.length > 20) g.notes.shift(); }
export function sell(g, uid){
  const i = g.stash.findIndex(it => it.uid === uid); if (i < 0 || g.stash[i].keepsake) return 0;      // (a keepsake is never sold, R8 G24)
  const it = g.stash[i], p = sellPrice(it); earn(g, p, 'sales'); noteFate(it, 'sold', {gold: p}); addGems(g, takeGems(it)); g.stash.splice(i, 1); setGone(g, it, 'sold'); return p;      /* its gems back to the pouch first (iq-m5-353) */
}
export function salvage(g, uid){
  const i = g.stash.findIndex(it => it.uid === uid); if (i < 0 || g.stash[i].keepsake) return null;      // (nor salvaged)
  const it = g.stash[i], how = learnPower(g, it) ? 'learned' : sealFrom(g, it) ? 'sealed' : 'salvaged';      // its power into the Armourer's Roll first (iq-m5-199); a second copy of a set piece gives its set's seal (iq-m5-217)
  const y = salvageRaw(g, i); noteFate(it, how, {mats: Object.assign({}, y)}); setGone(g, it, 'salvaged'); return y;      /* (what it gave, for the haul's row) */
}
/* what salvaging a piece gives with the forge, the relics and the forge's finishing touches as they are (the stash's salvage
   and the pack's on the road) */
export function salvageGains(g, it){ const y = Object.assign({}, salvageYield(it)), f = (1 + forgeFx((g.rooms || {}).forge || 0).salv + .1*((g.perks || {}).forge || 0)) * (1 + relicPower(g, 'salvage')) * (1 + touchK(g, 'salvage')); for (const k in y) y[k] = Math.round(y[k]*f); return y; }      // (the forge's wall of fine tools, sim/touches.js)
function salvageRaw(g, i){
  const y = salvageGains(g, g.stash[i]); for (const k in y) g.materials[k] = (g.materials[k] || 0) + y[k];
  addGems(g, takeGems(g.stash[i])); g.stash.splice(i, 1); return y;      /* its gems back to the pouch first (iq-m5-353) */
}
/* a grave wound: out for about a week (the infirmary and the Heart's relic shorten it), a scar chosen from the contract's
   seed among those the hero does not have, a memory, a line in the feed */
export const GRAVE_DAYS = 7;
function graveWound(g, hero, name, run){
  const days = GRAVE_DAYS*(1 - .1*roomT(g, 'infirmary'))*(1 - relicPower(g, 'mend'));
  hero.injuredUntil = (g.clock || 0) + days*DAY; hero.graveUntil = hero.injuredUntil;
  const have = new Set(hero.scars || []), pool = Object.keys(SCARS).filter(k => !have.has(k)), r = rng(hashSeed('scar', run.seed >>> 0, name));
  const sc = pool.length ? pool[Math.floor(r()*pool.length)] : null; if (sc){ hero.scars = [...(hero.scars || []), sc]; hookNow(g, 'self:scar', {who: [name]}); }
  const site = siteById(run.site);
  g.memory.push({text: `when ${name} nearly died in the Deathmark battle${site ? ' at ' + site.name : ''}`, n: (g.contracts || 0) + 1});
  g.realm.feed.push({day: dayNo(g), text: `${name} fell in the Deathmark battle${site ? ` at ${site.name}` : ''} and was carried out gravely wounded: about ${Math.round(days)} days to mend${sc ? `, and a scar to keep: ${SCARS[sc][0]} (${SCARS[sc][1].replace(/^[^:]*: /, '')})` : ''}.`, bad: true});
}
/* who carries a fallen party out, and what it costs: a rival party in the same dungeon (for a share of the haul), the
   guild's own squad at the same site (for nothing), else bearers from the nearest village or town, sent in with litters
   when the Company did not come out (a fee, part of what the party carried left behind, and hours before they are
   found). Sets R.rescue, takes the fee from the haul first and the coffers after, and tells it in the feed. */
export function rescue(g, run){
  const R = run.result, site = siteById(run.site), r = rng(hashSeed('rescue', run.seed >>> 0)), grade = (site && site.grade) || 1, names = run.heroes.filter(h => !h.dead).map(h => h.name);
  const who = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0], where = site ? site.name : 'the dungeon';
  const squad = ((g.squads || {}).list || []).find(S => S.trip && S.trip.site === run.site && S.name !== run.squadName);
  let by, text, fee = 0, left = 0, hours = 0;
  const rv = run.rival && run.rival.name ? run.rival : run.meet && run.meet.met && run.meet.kind !== 'turn' && run.meet.who === 'rival' && !['back', 'beaten'].includes((R.meet || {}).end) ? {name: run.meet.name} : null;      // (a party met inside and still in there, iq-m5-067, iq-m5-110)
  if (rv){ run.rival = Object.assign({}, run.rival || {}, rv); by = 'rival'; fee = Math.round(R.gold*.4); hours = 1;
    text = `Every one of the Company fell in ${where}. Heroes of ${run.rival.name}, working the same halls, found ${who} where they lay and carried them out, keeping ${fee} gold of the haul for their trouble.`;
    const q = ((g.realm.rivals || {}).list || []).find(z => z.name === run.rival.name); if (q) touchRival(g, q, 5, 'dungeon', 'Carried the fallen Company out of a dungeon, for a share of the haul.'); }
  else if (squad){ by = 'squad'; hours = 2; text = `Every one of the Company fell in ${where}. ${squad.name}, out on the same contract, went in after them and brought ${who} out on their shoulders.`; }
  else { by = 'bearers'; const P = site ? PLACES.filter(p => p.kind !== 'camp' && p.kind !== 'fair' && !p.late).map(p => { const [x, y] = placePt(p.id); return [p, Math.hypot(x - site.x, y - site.y)]; }).sort((a, b) => a[1] - b[1])[0] : null, town = P ? P[0].name : 'the nearest village';
    fee = Math.round(Math.max(R.gold*.3, 12*(1 + grade)*grade)); hours = 4 + Math.round(r()*4);
    const items = (run.items || []).filter(q => !BIG_FIND(q)).sort((a, b) => (a.power || 0) - (b.power || 0)); left = Math.min(items.length, Math.floor((run.items || []).length/2));      /* (the poorest half, never a legendary or ancestral: the owner, 20 Dec) */
    if (left){ const drop = new Set(items.slice(0, left)); for (const it of drop) noteFate(it, 'deep'); run.items = shedGems(g, run.items, run.items.filter(it => !drop.has(it))); R.items = run.items.slice(); }
    text = `Every one of the Company fell in ${where}. When they did not come out by nightfall, the Steward paid bearers from ${town} to go in with lanterns and litters; ${hours} hours later they carried ${who} out. The bearers' fee: ${fee} gold${left ? `, and ${left} piece${left > 1 ? 's' : ''} of loot left behind in the dark` : ''}.`; }
  const fromHaul = Math.min(R.gold, fee); R.gold -= fromHaul; const fromCoffers = Math.min(g.gold, fee - fromHaul); spend(g, fromCoffers, 'other');
  R.rescue = {by, fee: fromHaul + fromCoffers, left, hours}; g.realm.rescueHours = hours;
  noteBeyond(g, {kind: 'rescue', seed: run.seed >>> 0, party: snapParty(g, names), lv: run.level || 1, grade, won: true, by, byName: by === 'rival' ? run.rival.name : by === 'squad' ? squad.name : null, land: site ? {terrain: site.terrain} : null, where, sub: `Out of ${where}`, line: text});      // to watch (iq-m5-067)
  g.realm.feed.push({day: dayNo(g), text, bad: true});
  return R.rescue;
}
/* lock an item (safe from raiders and from the Steward's tidying) or unlock it; the treasure room has 2 lock slots per level */
export function toggleLock(g, uid){ const it = g.stash.find(q => q.uid === uid); if (!it) return null;
  if (!it.locked && lockedCount(g) >= lockSlots(g)) return 'full';
  it.locked = !it.locked; return it; }
/* put a stash item on a hero for the next contract; what they wore goes back into the stash */
export function equip(g, uid, name, steward){
  const i = g.stash.findIndex(it => it.uid === uid), hero = g.heroes[name]; if (i < 0 || !hero || !canUse(hero.cls, g.stash[i], hero.lv)) return false;
  if (gearSpot(g, name) !== 'hall') return false;      // the stash is at the hall: nobody away from it takes from it (continuity)
  const it = g.stash[i], h = {cls: hero.cls, gear: hero.gear, lv: hero.lv}, sl = slotFor(h, it), old = hero.gear[sl];
  g.stash.splice(i, 1); if (it.wearOn) cancelWear(g, it); delete it.keepFor; delete it.got; delete it.home; delete it.via; hero.gear[sl] = it;      // worn: the pack's stamps are done with (sim/pack.js)
  if (steward) choiceOver(g, name, old, it);      // (his fitting, no choice of yours: a better piece over an earlier one, 433)
  if (old){ delete old.pinned; addGems(g, moveGems(old, it)); intoStash(g, old); }      /* its gems into the new piece, the rest to the pouch (iq-m5-353) */
  if (steward) delete it.pinned; else choose(g, name, sl);
  return sl;
}
/* the Steward puts clear upgrades from the stash on the heroes at the hall (over a piece you chose, only what came in later):
   as the Company sets out, and (home, 453) as a squad sets out and once a day. Until then only the Company's setting out
   did it, so squads, seldom home at that moment, and new recruits kept common and uncommon pieces for weeks */
/* the feed's line for what the Steward fitted, naming the gain in the card's own words (iq-m5-170) */
const gainWord = F => F.main ? gainText(F) : '';      // (one wording with the dungeon's log, sim/items.js gainText)
export function fitLine(done, home){
  const one = d => `${the(d.nm)} on ${d.name}${gainWord(d.F)}`;
  if (done.length === 1) return `The Steward fitted ${one(done[0])}${done[0].old ? `; ${the(done[0].old)} went to the stash` : ''}.`;
  const shown = done.slice().sort((a, b) => b.F.gain - a.F.gain).slice(0, 3).map(one), more = done.length - shown.length;
  return `The Steward fitted ${done.length} upgrades from the stash ${home ? 'at the hall' : 'before the contract'}: ${shown.length > 1 ? shown.slice(0, -1).join(', ') + ' and ' + shown[shown.length - 1] : shown[0]}${more ? `, and ${more} more` : ''}.`; }
export function stewardEquip(g, home){ wearOrders(g);      // (your own orders first, 433)
  let n = 0; const done = []; const away = new Set(awayNames(g));      // the stash is at the hall: nobody away from it is fitted from it (goods travel, sim/pack.js)
  // the founders first, then seats 5 and 6, then the rest (iq-m5-324b, the user's standing rule); what is an upgrade for one
  // of the Company is held for them, away or not, and nobody else takes it (sim/gearfirst.js)
  const holds = holdsOf(g);
  for (const name of gearOrder(g)){ const hero = g.heroes[name];
    if (away.has(name)) continue;
    n += stewardSets(g, name, hero, done, holds);      // whole sets first, weighed as one against the best single pieces (iq-m5-303)
    for (const it of g.stash.slice().sort((a, b) => b.power - a.power)){
      if (!canUse(hero.cls, it, hero.lv) || (it.forHero && it.forHero !== name && g.heroes[it.forHero]) || keptFrom(g, it, name) || heldFrom(holds, it, name)) continue;      // (a commissioned piece is its hero's; a piece kept for a hero too; one held for one of the Company too)
      const h = {cls: hero.cls, gear: hero.gear}, sl = slotFor(h, it), cur = hero.gear[sl];
      if (!stewardMayFit(g, cur, it)) continue;      // the Charter's GEAR switch, and over a piece you chose only what came in later (sim/gear.js)
      const F = fitGain(hero, it, sl);      // by the card's numbers: the number the hero's seat is judged by, more than about 2% (iq-m5-170)
      if (F.ok){ const nm = it.name; equip(g, it.uid, name, true); n++; done.push({nm, name, F, old: cur && cur.name}); }
    }
  }
  // the keepsakes: each into an open keepsake slot left free, the Company first (R8 G24; the Charter's GEAR switch holds)
  if (fitMode(g) !== 'none') for (const it of (g.stash || []).filter(i => i.keepsake && !i.keepFor)){
    for (const name of gearOrder(g)){ const hero = g.heroes[name]; if (!hero || away.has(name) || !keepSlotsFor(hero.lv || 1).some(s => !hero.gear[s])) continue;
      if (equip(g, it.uid, name)){ n++; note(g, `${it.name} is ${name}'s to carry now.`); } break; } }
  if (n){ if (done.length) note(g, fitLine(done, home)); clearStash(g); }      // what came off goes straight to the market or the salvage pile (the stash keeps only upgrades)
  return n;
}
/* the Steward plans by sets (iq-m5-303, the Armoury Plan's G7): for each set the guild could put on them whole from the
   stash and what they wear (of the hero's type, or another type's with its power turned to theirs, unless a hero of that
   type has begun it), the whole set against what they wear now by the card's numbers (the set's
   power counted); fitted when it wins (over a piece you chose, only with a piece that came in later), never a piece kept or found for another hero who lacks it.
   list: the loose pieces to plan from, the stash's unless given (the pack's, a camp's, or all that is on its way, 433) */
export function setPlanFor(g, name, hero, holds, list){ const out = [], loose = (list || g.stash || []).filter(it => it.set), ids = new Set(loose.map(it => it.set.id));
  for (const id of ITEM_SET_IDS){ const S = ITEM_SETS[id]; if (!ids.has(id)) continue;
    if (!setFor(id, hero) && othersOwn(g, id, name)) continue;      // another type's set too, its power turned to the hero's own (sim/powers.js setPowerFor, the 12 Dec ask), never one a hero of its own type has begun
    const pick = []; let ok = true;
    for (let p = 0; p < S.pieces.length && ok; p++){ const worn = SLOTS.map(sl => [sl, hero.gear[sl]]).find(([, it]) => it && it.set && it.set.id === id && it.set.p === p);
      if (worn){ pick.push({sl: worn[0], it: worn[1], worn: true}); continue; }
      const c = loose.filter(it => it.set.id === id && it.set.p === p && canUse(hero.cls, it, hero.lv) && !keptFrom(g, it, name) && !heldFrom(holds, it, name) && !(it.setFor && it.setFor !== name && g.heroes[it.setFor] && !SLOTS.some(sl => { const q = g.heroes[it.setFor].gear[sl]; return q && q.set && q.set.id === id && q.set.p === p; }))).sort((a, b) => b.power - a.power)[0];
      if (!c) ok = false; else pick.push({it: c}); }
    if (!ok || pick.every(q => q.worn)) continue;
    const G1 = Object.assign({}, hero.gear), used = new Set(pick.filter(q => q.worn).map(q => q.sl));
    for (const q of pick.filter(q => !q.worn)){ let sl = q.it.slot === 'ring' ? (used.has('ring') ? 'ring2' : used.has('ring2') ? 'ring' : slotFor({cls: hero.cls, gear: G1}, q.it)) : q.it.slot; if (used.has(sl)){ ok = false; break; } used.add(sl); q.sl = sl; G1[sl] = q.it; }
    if (!ok || pick.some(q => !q.worn && !pick.some(r => !r.worn && stewardMayFit(g, hero.gear[q.sl], r.it)))) continue;
    const F = fitGainGear(hero, G1); if (F.ok) out.push({id, pick, F}); }
  return out.sort((a, b) => b.F.gain - a.F.gain)[0] || null; }
/* does a hero of the set's own type, other than this one, wear a piece of it already? (their set first) */
const othersOwn = (g, id, name) => Object.entries(g.heroes || {}).some(([n, h]) => n !== name && h && setFor(id, h) && SLOTS.some(sl => { const q = (h.gear || {})[sl]; return q && q.set && q.set.id === id; }));
function stewardSets(g, name, hero, done, holds){ const P = setPlanFor(g, name, hero, holds); if (!P) return 0; let n = 0;
  for (const q of P.pick){ if (q.worn) continue; const i = g.stash.indexOf(q.it); if (i < 0) continue; const old = hero.gear[q.sl]; g.stash.splice(i, 1); hero.gear[q.sl] = wornInSet(g, q.it); if (old){ choiceOver(g, name, old, q.it); addGems(g, moveGems(old, q.it)); intoStash(g, old); } n++; }
  if (n){ const S = fixSetsLog(g); S.push({k: 'plan', id: P.id, name: ITEM_SETS[P.id].name, who: name, day: dayNo(g)}); if (S.length > 12) S.splice(0, S.length - 12);
    note(g, `The Steward puts the whole of ${ITEM_SETS[P.id].name} on ${name}: as one it does more than the pieces it replaces.`); }
  return n; }
const fixSetsLog = g => { const S = g.sets || (g.sets = {}); return S.log || (S.log = []); };
/* the best hero in the guild for an item, and how much better it is than what they wear */
export function bestFor(g, it){
  let best = null;
  for (const [name, hero] of Object.entries(g.heroes)){ if (!canUse(hero.cls, it, hero.lv)) continue;
    const sl = slotFor({cls: hero.cls, gear: hero.gear}, it), up = score(it, hero.cls) - score(hero.gear[sl], hero.cls);
    if (!best || up > best.up) best = {name, sl, up, cur: hero.gear[sl]}; }
  return best;
}
export { SLOTS };
