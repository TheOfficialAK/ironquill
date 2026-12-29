/* The forge (M5 step 5). Salvage materials and gold become better gear: temper (+5% item power, three times), reforge
   (reroll an item's weakest affix), socket (a gem slot) and set gems, fuse gems (three of a tier into one of the next),
   and forge a new piece for a chosen slot and hero. What the forge can do grows with its tier. Work takes in-game hours
   and needs a smith: a hero on Smith duty or a journeyman hired from Greywater for a daily wage. Now and then a legendary
   master craftsman passes through town or shares a fire with the party on the road; employed (for good, on a daily
   wage, until let go or left unpaid), a master works twice as fast and is better at their own craft. The guild can
   keep all four in time. The Steward works the forge by the Charter's Purse.
   Everything here runs on the hall clock and is seeded from it, so it replays exactly. */
import { wrecked } from './wreck.js';      // a room monsters have wrecked gives nothing till the masons mend it (24 Dec)
import { craftK } from './workuse.js';
import { servedTier, byServed, servedEntries } from './served.js';      // resources first: the founders, then seats 5 and 6, then the rest (iq-m5-324b)
import { whole } from './numfmt.js';
import { dateWord, monthStart } from './calendar.js';
import { awayNames } from './company.js';
import { rng, hashSeed } from './rng.js';
import { makeItem, RARITIES, rescaleAffixes, STATS, SLOTS, ARMOUR, score, canUse, slotFor, KIT, POOL, skillFor, affixText, pc } from './items.js';
import { POWERS, powerText, powersFor, pageOf, rollPages, isMakerPower, isUniquePower } from './powers.js';
import { powerAt, powerCap, RANK_K, dayNo, capRarity, gradeOfLevel } from './realm.js';
import { trePay, treNote, letBe, LET_BE } from './treasury.js';
import { matPrice, MAT_STOCK, reserve as guildReserve } from './steward.js';
import { DAY, injured, guildLevel, coreRoster, forgeFx } from './hall.js';
import { the, The } from './words.js';
import { choiceOver } from './gear.js';
import { spend, earn, period } from './ledger.js';
import { hhFx } from './household.js';
import { gearOrder } from './gearfirst.js';      // who the forge serves first (iq-m5-324b)

import { moveGems, gemSpent } from './gemkeep.js';
import { DOWN, EMBER_GEM, isEmber, emberSeat, emberWhy, lineWhy, emberText, BRANN, linedOf, emberHeld as emberHeldNow } from './phoenixdown.js';      // the phoenix's down (iq-m5-353)      // gems never lost (iq-m5-353)
import { wayForge } from './roomways.js';      /* a room given over to one of its two paths (29 Dec) */
import { touchK } from './touches.js';      // the forge's finishing touches (the owner, 12 Dec)
/* ---------------------------------------------------------------- gems */
export const GEM_TIER = ['Chipped', 'Flawed', 'Perfect'];
export const GEMS = {
  ruby:     {name: 'ruby', st: 'dmg', v: [.03, .06, .10], col: '#e0505a'},
  sapphire: {name: 'sapphire', st: 'armour', v: [.015, .03, .05], col: '#5a8ae8'},
  emerald:  {name: 'emerald', st: 'hp', v: [.04, .08, .13], col: '#4ac06a'},
  topaz:    {name: 'topaz', st: 'crit', v: [.012, .025, .04], col: '#f0c040'},
  onyx:     {name: 'onyx', st: 'vs', v: [.05, .10, .16], col: '#9a8ab0'}           // damage against one monster family
};
Object.defineProperty(GEMS, 'phoenix', {value: EMBER_GEM, enumerable: false});      /* the Phoenix Ember (iq-m5-353): never rolled, bought or fused (not enumerable), Brann's weapon only */
const FAMN = {undead: 'the undead', cultist: 'cultists', beast: 'grave beasts'};
const FAMS = {undead: 'undead', cultist: 'cultists', beast: 'beasts'};
export const gemName = q => isEmber(q) ? 'The Phoenix Ember' : `${GEM_TIER[q.t]} ${GEMS[q.k].name}${q.k === 'onyx' ? ` · ${FAMS[q.fam] || 'beasts'}` : ''}`;
export const gemShort = q => isEmber(q) ? `${Math.round(DOWN.sear*100)}% burn, the Rising · Brann only` : `+${Math.round(GEMS[q.k].v[q.t]*1000)/10}% ${q.k === 'onyx' ? 'vs ' + (FAMS[q.fam] || 'beasts') : {dmg: 'damage', armour: 'armour', hp: 'health', crit: 'crit'}[GEMS[q.k].st]}`;
export const gemStat = q => q.k === 'onyx' ? 'vs_' + q.fam : GEMS[q.k].st;
export const gemText = q => isEmber(q) ? emberText() : q.k === 'onyx' ? `+${Math.round(GEMS.onyx.v[q.t]*100)}% damage to ${FAMN[q.fam]}` : STATS[GEMS[q.k].st][2](GEMS[q.k].v[q.t]);
/* which gem a class wants in its gear */
const GEM_WANT = {knight: ['sapphire', 'emerald', 'ruby', 'onyx', 'topaz'], ranger: ['ruby', 'topaz', 'onyx', 'emerald', 'sapphire'], mage: ['ruby', 'topaz', 'onyx', 'emerald', 'sapphire'], cleric: ['emerald', 'sapphire', 'onyx', 'ruby', 'topaz']};
/* a gem dropped in a contract of this grade (Grade III and up) */
export function rollGem(r, grade, fam){
  const t = grade >= 7 ? r.weighted([[0, 2], [1, 6], [2, 2]]) : grade >= 5 ? r.weighted([[0, 10], [1, 9], [2, 1]]) : r.weighted([[0, 9], [1, 1]]);
  const k = r.pick(Object.keys(GEMS)); return k === 'onyx' ? {k, t, fam: fam || r.pick(Object.keys(FAMN))} : {k, t};
}

/* ---------------------------------------------------------------- masters: legendary craftsmen met by chance */
export const MASTERS = {
  hulda:   {name: 'Master Hulda Ironhand', craft: 'weaponsmith', what: 'Weapons and off-hands: tempers give +8% and go four deep; new pieces come out a grade finer.', slots: ['weapon', 'offhand']},
  brannoch:{name: 'Old Brannoch Garrow', craft: 'armourer', what: 'Helms, chests, gloves and boots: tempers give +8% and go four deep; new pieces come out a grade finer.', slots: ['helm', 'chest', 'gloves', 'boots']},
  ysolde:  {name: 'Ysolde Glint', craft: 'gemcutter', what: 'Fuses two gems instead of three, sockets cost half and any piece takes one socket more.', slots: []},
  odo:     {name: 'Thane Odo Ashmark', craft: 'runesmith', what: 'Reforges pick the best of three rolls, at the item\'s full tier; new jewellery comes out a grade finer.', slots: ['amulet', 'ring', 'ring2', 'trinket']}
};
const MEET = {trial: (m, place) => `${MASTERS[m].name}, a legendary ${MASTERS[m].craft} who judged the Anvil Trial at ${place || 'Cinderhold'}, liked the guild's piece. They would come and work the guild's forge for a week, for a price.`,
  town: m =>`${MASTERS[m].name}, a legendary ${MASTERS[m].craft}, has taken a room at the Drowned Lantern in Greywater. They would work the guild's forge for a week, for a price.`,
  inn: (m, place) => `In the parlour of the inn at ${place || 'Millbrook'}, the Company meets ${MASTERS[m].name}, a legendary ${MASTERS[m].craft}, off the Highmoor coach. They would come and work the guild's forge for a week, for a price.`,
  road: (m, site) => `On the road to ${site}, the Company shares a fire with ${MASTERS[m].name}, a legendary ${MASTERS[m].craft}. They would come and work the guild's forge for a week, for a price.`};

/* ---------------------------------------------------------------- state */
export function fixForge(g){
  const F = g.forge || (g.forge = {}), D = {queue: [], journeyman: false, masters: [], offer: null, n: 1, done: 0, spent: 0, met: []}; for (const k in D) if (F[k] === undefined) F[k] = D[k];     // in place
  if (g.forge.master){ if (!g.forge.masters.includes(g.forge.master.id)) g.forge.masters.push(g.forge.master.id); delete g.forge.master; }      // a week's hire from iq-m5-008 stays on
  if (!Array.isArray(g.gems)) g.gems = [];
  return g.forge;
}
const ps = g => powerAt(guildLevel(g)) / 720;
export const tierOf = g => (g.rooms || {}).forge || 0;
export const journeymanWage = g => Math.max(3, Math.round(150 * ps(g)));
export const masterWage = g => Math.max(30, Math.round(1500 * ps(g)));
/* the masters the guild employs */
export const masters = g => fixForge(g).masters.filter(id => MASTERS[id]).map(id => Object.assign({id}, MASTERS[id]));
const has = (g, craft) => masters(g).some(M => M.craft === craft);
const forSlot = (g, slot) => masters(g).find(M => M.slots.includes(slot)) || null;
export const masterFor = forSlot;
/* who works the forge now, and how fast: heroes on Smith duty at home, a journeyman, a master (twice as fast) */
export function smiths(g, away){
  const out = [], A = new Set(away || []);
  for (const [n, h] of Object.entries(g.heroes)) if (h.duty === 'smith' && !injured(g, h) && !A.has(n)) out.push({name: n, speed: (h.traits || []).includes('strong') ? 1.2 : (h.traits || []).includes('lazy') ? .7 : 1});
  if (fixForge(g).journeyman) out.push({name: 'Journeyman', speed: 1, hired: true});
  for (const M of masters(g)) out.push({name: M.name, speed: 2, master: true, id: M.id});
  return out;
}
export const smithSpeed = (g, away) => smiths(g, away).reduce((a, s) => a + s.speed, 0) * hhFx(g).forge;      // the household's apprentices at the bellows (sim/household.js)

/* ---------------------------------------------------------------- recipes */
const RF = {com: .5, unc: .7, rar: 1, epi: 1.6, exa: 2, leg: 2.6, anc: 4};
export const RECIPES = {
  temper:  {name: 'Temper', tier: 1, hours: 2, what: '+5% item power (three times per piece).'},
  fuse:    {name: 'Fuse gems', tier: 1, hours: 1, what: 'Three gems of a kind and grade become one of the next grade.'},
  reforge: {name: 'Reforge', tier: 2, hours: 3, what: 'Rolls a new bonus for one of the piece\'s own, the one its wearer wants least unless you choose another; you see both, and keep either.'},
  socket:  {name: 'Socket', tier: 2, hours: 4, what: 'Cuts a gem slot: rare, epic and exalted pieces take one, legendary and ancestral two.'},
  forge:   {name: 'Forge a piece', tier: 3, hours: 8, what: 'A new piece for a chosen slot and hero, at that hero\'s level: you choose one of three designs, each seen whole before you pay.'},
  imprint: {name: 'Imprint', tier: 3, hours: 24, what: 'Sets a power from the Armourer\'s Roll on an epic or exalted piece, making it legendary: a day\'s work.'},
  line:    {name: 'Ash-feather lining', tier: 2, hours: 4, what: `Phoenix down sewn into a chest piece: ${Math.round(DOWN.ward*100)}% less harm from fire. One a hero.`},
  ember:   {name: 'The Phoenix Ember', tier: 3, hours: 12, what: 'A gem of living fire from phoenix down, for Brann\'s weapon alone.'}
};
export const maxTempers = (g, it) => 3 + (forSlot(g, it.slot) ? 1 : 0);
export const maxSockets = (g, it) => ({com: 0, unc: 0, rar: 1, epi: 1, exa: 1, leg: 2, anc: 2})[it.rar] + (has(g, 'gemcutter') && it.rar !== 'com' && it.rar !== 'unc' ? 1 : 0);
/* what a recipe costs on an item: gold that follows the item's power and rarity, and salvage materials */
export function costOf(g, kind, it){ const c = costOf0(g, kind, it), k = touchK(g, 'forgeGold'); if (k && c.gold) c.gold = Math.max(1, Math.round(c.gold*(1 - k))); return c; }      // (the forge's charcoal bunker, sim/touches.js)
function costOf0(g, kind, it){
  if (kind === 'fuse') return {gold: Math.max(5, Math.round(40 * ps(g) * (1 + (it ? it.t : 0)))), mats: {dust: 1}};
  if (kind === 'forge') return it ? {gold: Math.max(80, Math.round((DESIGN.gold[it.rar] || DESIGN.gold.rar) * it.power / 720)), mats: Object.assign({scrap: 12, dust: 8}, DESIGN.mats[it.rar] || DESIGN.mats.rar)} : {gold: Math.max(80, Math.round(6000 * ps(g))), mats: {scrap: 12, dust: 8, essence: 3, ember: 1}};
  if (kind === 'ember') return {gold: Math.max(200, Math.round(4000 * ps(g))), mats: {down: DOWN.ember, ember: 2}};      /* (iq-m5-353) */
  if (kind === 'line') return {gold: Math.max(40, Math.round((it ? it.power : 100) * .6)), mats: {down: DOWN.line}};
  const f = it.power * RF[it.rar], high = it.rar === 'leg' || it.rar === 'anc', fine = high || it.rar === 'epi' || it.rar === 'exa';
  if (kind === 'temper') return {gold: Math.round(1.5*f), mats: Object.assign({scrap: 4}, it.rar !== 'com' && it.rar !== 'unc' ? {dust: 1} : {}, high ? {essence: 1} : {})};
  if (kind === 'reforge') return {gold: Math.round(2*f), mats: Object.assign({dust: 3}, fine ? {essence: 1} : {})};
  if (kind === 'socket'){ const half = has(g, 'gemcutter') ? .5 : 1; return {gold: Math.round(2.5*f*half), mats: {dust: Math.ceil(4*half), essence: Math.ceil(2*half)}}; }
  if (kind === 'imprint') return {gold: Math.round(6*f), mats: {essence: 3, ember: 3}};      // gold, ember shards and a day's work (the spec's 5A)
  return {gold: 0, mats: {}};
}
export const canPay = (g, c) => g.gold >= c.gold && Object.entries(c.mats).every(([k, v]) => (g.materials[k] || 0) >= v);
function pay(g, c){ spend(g, c.gold, 'forge'); for (const [k, v] of Object.entries(c.mats)) g.materials[k] -= v; fixForge(g).spent += c.gold; }

/* where an item is: in the stash or on a hero (worn gear is found again by its forge mark) */
export function findItem(g, fid){
  for (const it of g.stash) if (it.fid === fid) return {it, where: 'stash'};
  for (const [n, h] of Object.entries(g.heroes)) for (const s of SLOTS) if (h.gear[s] && h.gear[s].fid === fid) return {it: h.gear[s], where: n, slot: s};
  return null;
}
const mark = (g, it) => it.fid || (it.fid = 'f' + (fixForge(g).n++));
const outNow = g => new Set(awayNames(g));
const queued = (g, it) => fixForge(g).queue.some(q => q.fid && q.fid === it.fid);

/* ORDERS FOR HEROES WHO ARE AWAY (442): your own order on a piece out with its hero is taken and paid now, and starts once they
   are home. Those orders stand in a line of their own, so they neither fill the forge nor keep its masters on full pay */
const LINE = 6;
const awaits = (g, j, away) => { const at = j.by !== 'steward' && j.fid && findItem(g, j.fid); return !!at && away.has(at.where); };
const busy = g => { const away = outNow(g); return fixForge(g).queue.filter(j => !awaits(g, j, away)); };
export const lineFull = (g, who) => { const F = fixForge(g), n = busy(g).length; return (who && outNow(g).has(who) ? F.queue.length - n : n) >= LINE; };
const yours = (g, it) => !!(it && it.fid) && fixForge(g).queue.some(j => j.fid === it.fid && j.by !== 'steward');
/* a contract hands back copies of the gear it took: a piece you ordered work on keeps its forge mark, worn or taken off (the
   Steward's own work on it is lost with the mark, as it always was: mending that too would quicken the guild's climb) */
export function carryMarks(g, was, now){ for (const a of Object.values(was || {})) if (a && yours(g, a) && !now.some(b => b && b.fid === a.fid)){ const b = now.find(b => b && !b.fid && b.name === a.name && b.power === a.power && b.slot === a.slot); if (b) b.fid = a.fid; } }

/* can this recipe be put on this item now? null when it can, else why not */
export function whyNot(g, kind, it, who, opts){
  const F = fixForge(g), t = tierOf(g), R = RECIPES[kind];
  if (t < R.tier) return t ? `Needs a tier ${R.tier} forge` : 'Build the forge first';
  if (lineFull(g, who)) return 'The queue is full';
  if (it && queued(g, it)) return 'Already at the forge';
  if (kind === 'temper' && (it.temper || 0) >= maxTempers(g, it)) return 'Tempered as far as it goes';
  if (kind === 'temper' && Math.round(it.power*1.05) > capFor(g, it, who)) return 'Its wearer could not use it any stronger';
  if (kind === 'reforge' && it.rf) return 'Its last reforge waits for your choice';
  if (kind === 'reforge' && !(it.affixes || []).length) return 'No affixes to reforge';
  if (kind === 'reforge' && opts && opts.ai != null && !reforgeable(it).includes(opts.ai)) return 'A greater affix is never rerolled';
  if (kind === 'socket' && (it.sockets || []).length >= maxSockets(g, it)) return maxSockets(g, it) ? 'No room for another socket' : 'Only rare pieces and better take sockets';
  if (kind === 'imprint'){ const why = imprintWhy(g, it, opts && opts.pid); if (why) return why; }
  if (kind === 'line'){ const why = lineWhy(g, it, who); if (why) return why; if ((g.materials.down || 0) < DOWN.line) return `Needs ${DOWN.line} phoenix down`; }
  if (!canPay(g, costOf(g, kind, it))) return 'Not enough gold or materials';
  return null;
}
const capFor = (g, it, who) => powerCap(who && g.heroes[who] ? g.heroes[who].lv || 1 : Math.max(1, ...Object.values(g.heroes).map(h => h.lv || 1)), it.rar);

/* put work on the queue (paid up front) */
export function order(g, kind, it, opts){
  const who = opts && opts.who, why = kind === 'forge' || kind === 'fuse' ? whyNotNew(g, kind, opts) : whyNot(g, kind, it, who, opts); if (why) return why;
  const F = fixForge(g), c = costOf(g, kind, kind === 'fuse' ? opts.gem : kind === 'forge' ? opts.it : it), nk = backKey(kind, it, opts);
  if (opts && opts.by === 'steward'){ if (F.off && F.off[nk] != null && dayNo(g) - F.off[nk] < 7) return 'You called this order off lately.'; } else if (F.off) delete F.off[nk];      /* (439: what you called off he leaves alone for a week) */
  pay(g, c);
  const job = {nk, paid: {gold: c.gold, mats: Object.assign({}, c.mats)}, kind, left: RECIPES[kind].hours * DAY/24, total: RECIPES[kind].hours * DAY/24, by: opts && opts.by || 'you'};
  if (kind === 'fuse'){ const need = has(g, 'gemcutter') ? 2 : 3, take = sameGems(g, opts.gem).slice(0, need); for (const q of take) g.gems.splice(g.gems.indexOf(q), 1); job.gems = take; gemSpent(take.length - 1, 'fused'); job.gem = {k: opts.gem.k, t: opts.gem.t + 1, fam: opts.gem.fam}; job.name = gemName(job.gem); }
  else if (kind === 'ember') job.name = 'the Phoenix Ember, for Brann';
  else if (kind === 'forge'){ job.slot = opts.slot; job.cls = g.heroes[who].cls; job.who = who; job.it = JSON.parse(JSON.stringify(opts.it)); job.name = `${opts.it.name}, for ${who.split(' ')[0]}`; const K = drawKey(job.cls, job.slot), D = F.drawn || (F.drawn = {}), i = designsFor(g, opts.slot, who).findIndex(d => sameDesign(d, opts.it)); const L = D[K] || (D[K] = [0, 0, 0]); job.dk = [K, i, ++L[i]]; }
  else { job.fid = mark(g, it); job.name = it.name; if (kind === 'reforge' && opts && opts.ai != null){ job.ai = opts.ai; job.ast = it.affixes[opts.ai].st; }      /* the player's own pick of the affix (WHICH AFFIX ROLLS AGAIN), else the Steward's at the end */
    if (kind === 'imprint'){ job.pid = opts.pid; job.name = `${POWERS[opts.pid][0]} on ${it.name}`; } }
  F.queue.push(job); spentOn(g, kind === 'fuse' ? 'fuse' : 'work', c.gold, kind === 'fuse' ? job.name : `${kind === 'temper' ? 'tempering' : kind === 'socket' ? 'a socket in' : kind === 'reforge' ? 'reforging' : kind === 'imprint' ? 'imprinting' : 'forging'} ${kind === 'forge' ? job.name : `${who ? who.split(' ')[0] + '\'s ' : ''}${it ? it.name : job.name}`}`);
  return null;
}
/* an order called off before the work is well begun (439, sim/takeback.js forgeBack): all of it comes back, the books too */
const backKey = (kind, it, o) => kind === 'fuse' ? `fuse:${o.gem.k}${o.gem.t}` : kind === 'forge' ? `forge:${o.slot}:${o.who}` : kind === 'ember' ? 'ember' : `${kind}:${(it && (it.uid || it.fid || it.name)) || ''}`;
export function refundJob(g, job){ const F = fixForge(g), p = job.paid || {}; F.queue.splice(F.queue.indexOf(job), 1);
  spend(g, -(p.gold || 0), 'forge'); F.spent -= p.gold || 0; for (const [k, v] of Object.entries(p.mats || {})) g.materials[k] = (g.materials[k] || 0) + v; for (const q of job.gems || []) g.gems.push(q);
  { const L = F.spentLog || [], i = L.map(e => e.k !== 'wage' && e.gold === p.gold).lastIndexOf(true); if (i >= 0) L.splice(i, 1); }
  { const [K, i, k] = job.dk || [], L = (F.drawn || {})[K]; if (L && L[i] === k) L[i]--; }      /* (its design is on the table again, unless another was ordered after it) */
  (F.off || (F.off = {}))[job.nk] = dayNo(g); }
/* the forge's spending ceiling (iq-m5-324b, the user, 21 Nov: under Arm 2,100 of 3,384 gold a week went to the forge): the
   forge's work and its smiths' wages together about a third of the week's income under every Purse, and never below the
   guild's reserve (sim/steward.js reserve). Under Save the Steward lets the journeyman go and keeps a
   master only while the wage fits under it. What the money went on is kept by name (F.spentLog: wages, which piece) */
export const FORGE_CAP = {share: 1/3, log: 24};
const RESERVE = g => guildReserve(g);
function spentOn(g, k, gold, what){ if (!gold) return; const F = fixForge(g), L = F.spentLog || (F.spentLog = []), day = dayNo(g), last = L[L.length - 1];
  if (k === 'wage' && last && last.k === 'wage' && last.day === day){ last.gold += gold; last.what = what; return; }
  L.push({day, k, gold, what}); if (L.length > FORGE_CAP.log) L.splice(0, L.length - FORGE_CAP.log); }
/* the week's ceiling and what the forge spent in it: {cap, spent, wages, left} */
export function forgeWeek(g){ const P = period(g, 'week') || {inT: 0, o: {}}, cap = Math.round((P.inT || 0)*FORGE_CAP.share), spent = Math.round((P.o && P.o.forge) || 0);
  const wages = 7*((fixForge(g).journeyman ? journeymanWage(g) : 0) + fixForge(g).masters.reduce((a, id) => a + masterDayWage(g, id), 0));
  return {cap, spent, wages, left: Math.max(0, cap - spent)}; }
/* may the Steward spend this on the forge now: under the week's ceiling and above the reserve */
export const forgeMay = (g, gold) => { const W = forgeWeek(g); return gold <= W.left && g.gold - gold >= RESERVE(g); };
/* the Charter's switch under Save (iq-m5-324b): off, the Steward orders no forge work; on, he works as under Arm, within
   the week's ceiling. Your own orders at the forge go ahead either way, against the reserve as ever */
export const saveForgeOn = g => !!((g.charter || {}).saveForge);
export function setSaveForge(g, on){ (g.charter || (g.charter = {})).saveForge = !!on; return saveForgeOn(g); }
export function forgeSaveLine(g){ if (((g.charter || {}).purse || 'Arm') !== 'Save') return null;
  return saveForgeOn(g) ? 'The Charter saves, but you let the Steward work the forge within a third of the week\'s income. The masters stay on their wages.' : 'The Charter saves: the Steward orders no forge work. The masters stay, on a quarter of their wage while the anvil is cold, and what you order at the forge yourself still goes ahead.'; }
/* the forge's money this week in words (the LEDGER sheet): wages, and the pieces worked on */
export function forgeSpendLine(g){ const F = fixForge(g), day = dayNo(g), L = (F.spentLog || []).filter(q => day - q.day < 7), sv = forgeSaveLine(g); if (!L.length) return sv;
  const wages = L.filter(q => q.k === 'wage').reduce((a, q) => a + q.gold, 0), work = L.filter(q => q.k !== 'wage');
  const top = work.slice().sort((a, b) => b.gold - a.gold).slice(0, 3).map(q => `${q.what} (${whole(q.gold)})`);
  return `The forge this week: ${wages ? `${whole(wages)} gold in smiths' wages` : 'no wages'}${work.length ? `; ${whole(work.reduce((a, q) => a + q.gold, 0))} on work: ${top.join(', ')}${work.length > 3 ? ` and ${work.length - 3} more` : ''}` : ''}.${sv ? ' ' + sv : ''}`; }
export function whyNotNew(g, kind, opts){
  const F = fixForge(g), t = tierOf(g); if (t < RECIPES[kind].tier) return t ? `Needs a tier ${RECIPES[kind].tier} forge` : 'Build the forge first';
  if (lineFull(g)) return 'The queue is full';
  if (kind === 'ember'){ const why = emberWhy(g); if (why) return why; if ((g.materials.down || 0) < DOWN.ember) return `Needs ${DOWN.ember} phoenix down`; }
  if (kind === 'fuse'){ if (!opts.gem || isEmber(opts.gem) || opts.gem.t >= 2) return isEmber(opts.gem) ? 'The Ember cannot be fused' : 'Perfect gems are as fine as gems get'; if (sameGems(g, opts.gem).length < (has(g, 'gemcutter') ? 2 : 3)) return `Needs ${has(g, 'gemcutter') ? 2 : 3} of them`; }
  if (kind === 'forge'){ if (!opts || !opts.it || !g.heroes[opts.who]) return 'Choose a design and who it is for'; if (!designsFor(g, opts.slot, opts.who).some(d => sameDesign(d, opts.it))) return 'The designs have changed: look again'; }
  if (!canPay(g, costOf(g, kind, kind === 'fuse' ? opts.gem : kind === 'forge' ? opts.it : null))) return 'Not enough gold or materials';
  return null;
}
export const sameGems = (g, q) => fixForge(g) && g.gems.filter(z => z.k === q.k && z.t === q.t && (q.k !== 'onyx' || z.fam === q.fam));

/* set a gem in a free socket, or take one out (back to the pouch): instant, no smith needed */
export function setGem(g, it, gem){ const i = (it.sockets || []).indexOf(null); if (i < 0) return 'No free socket'; if (isEmber(gem) && !emberSeat(g, it)) return 'Only Brann\'s weapon takes the Phoenix Ember'; const j = g.gems.indexOf(gem); if (j < 0) return 'Gone';
  g.gems.splice(j, 1); it.sockets[i] = gem; return null; }
export function unsetGem(g, it, i){ const q = (it.sockets || [])[i]; if (!q) return; it.sockets[i] = null; g.gems.push(q); }
/* the gem in the pouch that suits this item's wearer best */
/* the forge's rework (iq-m5-407, the user, 13 Dec: "i've not a clue what anything does"): what a temper leaves the
   piece at, capped as finish() caps it, so IMPROVE A PIECE can say "power 126 to 132"; and a likely new piece for MAKE
   NEW's hero list (the commonest rarity the forge turns out for that slot, on a fixed seed, never kept) */
export function temperTo(g, it, who){ const k = forSlot(g, it.slot) ? 1.08 : 1.05; return Math.min(capFor(g, it, who && g.heroes[who] ? who : null), Math.round(it.power*k)); }
/* THREE DESIGNS (442; the user, 25 Dec: "rework how forge forges items ... if it's worth using the forge for anything"): a
   new piece is chosen, not rolled. For each calling and slot the forge has three designs on the table, sized to the hero who
   asks; the piece made is the design to the last number. The rarities fall as they did when it was a roll (rare 63%, epic
   32%, legendary 5%; a master of the craft 73, 24 and 3 from epic up), but the first is always epic or better and drawn to
   suit the calling. They come from a seed, so opening the page again never changes them: a new month brings three new ones, a
   master hired or let go changes the odds, and one that is ordered gives way to another. A finer design costs more: a
   legendary's gold and shards are a commission's */
export const DESIGN = {gold: {rar: 6000, epi: 9000, exa: 12500, leg: 18000, anc: 28800}, mats: {rar: {essence: 3, ember: 1}, epi: {essence: 4, ember: 1}, exa: {essence: 5, ember: 1}, leg: {essence: 6, ember: 2}, anc: {essence: 8, ember: 3}}, tries: 3};
const drawKey = (cls, slot) => `${cls}:${slot === 'ring2' ? 'ring' : slot}`, DRAWN = new Map();
const sameDesign = (a, b) => a.name === b.name && a.power === b.power && a.rar === b.rar && JSON.stringify(a.affixes) === JSON.stringify(b.affixes);
export function designsFor(g, slot, who){ const h = g.heroes[who]; if (!h) return [];
  const s = slot === 'ring2' ? 'ring' : slot, key = drawKey(h.cls, s), n = (fixForge(g).drawn || {})[key] || [0, 0, 0], up = !!forSlot(g, s), seed = [g.realm ? g.realm.seed : 1, monthStart(dayNo(g)), key, up ? 1 : 0], lv = h.lv || 1;
  const id = `${seed.join('|')}|${n.join()}|${lv}`; let L = DRAWN.get(id); if (L) return L;
  const K0 = KIT[h.cls] || KIT.knight, kind = s === 'weapon' ? K0.weapon[0] : s === 'offhand' ? K0.offhand[0] : ARMOUR.includes(s) ? K0.armour : s;
  L = n.map((k, i) => { const r = rng(hashSeed('design', ...seed, i, k)); let rar = r.weighted(up ? [['epi', 4.5], ['exa', 1.5], ['leg', 2], ['anc', .2]] : [['rar', 6], ['epi', 2.2], ['exa', .8], ['leg', .5]]); if (!i && rar === 'rar') rar = 'epi';
    let best = null; for (let q = 0; q < (i ? 1 : DESIGN.tries); q++){ const it = makeItem(r, lv, 0, rar, {slot: s, kind}); if (!best || score(it, h.cls) > score(best, h.cls)) best = it; } return best; });
  if (DRAWN.size > 400) DRAWN.clear(); DRAWN.set(id, L); return L; }
/* the day the designs change next */
export const designsTurn = g => monthStart(dayNo(g)) + 28;
export function bestGemFor(g, cls, it){ if (it && emberSeat(g, it)){ const e = g.gems.find(isEmber); if (e) return e; } const pref = GEM_WANT[cls] || GEM_WANT.knight; return g.gems.filter(q => !isEmber(q)).slice().sort((a, b) => (b.t - a.t) || (pref.indexOf(a.k) - pref.indexOf(b.k)))[0] || null; }

/* ---------------------------------------------------------------- the work itself */
function finish(g, job){
  const F = fixForge(g), r = rng(hashSeed('forge', F.done, g.realm ? g.realm.seed : 1, job.kind)); F.done++;
  const say = text => { note(g, text); if (job.kind === 'forge' && g.realm) g.realm.feed.push({day: dayNo(g), text, good: true}); };      // only new pieces make the news
  if (job.kind === 'fuse'){ g.gems.push(Object.assign({id: 'g' + (F.n++)}, job.gem)); say(`The forge fuses gems into a ${gemName(job.gem).toLowerCase()}.`); return; }
  if (job.kind === 'ember'){ g.gems.push({id: 'g' + (F.n++), k: 'phoenix', t: 2}); F.lastEmber = Math.floor((g.clock || 0)/DAY); note(g, 'The forge draws the Phoenix Ember out of the down, a gem that will not stop glowing. It waits for Brann\'s weapon.'); if (g.realm) g.realm.feed.push({day: dayNo(g), text: 'The forge has made the Phoenix Ember from the phoenix\'s down: a gem for Brann\'s weapon alone.', good: true}); return; }
  if (job.kind === 'forge'){
    const up = !!forSlot(g, job.slot), rar = job.it ? job.it.rar : r.weighted(up ? [['epi', 4.5], ['exa', 1.5], ['leg', 2], ['anc', .2]] : [['rar', 6], ['epi', 2.2], ['exa', .8], ['leg', .5]]);      /* (a job without a design was ordered before 442, and is rolled as it was then) */
    const K0 = KIT[job.cls] || KIT.knight, kitOf = [K0.weapon[0], K0.offhand[0], K0.armour];
    const slot = job.slot === 'ring2' ? 'ring' : job.slot, kind = slot === 'weapon' ? kitOf[0] : slot === 'offhand' ? kitOf[1] : ARMOUR.includes(slot) ? kitOf[2] : slot;
    const it = job.it || makeItem(r, guildLevel(g), 0, rar, {slot, kind}); it.uid = 'i' + (g.nextItem++); it.forged = true; g.stash.push(it);
    if (job.who && g.heroes[job.who]){ it.keepFor = job.who; it.keepBy = 'forge'; it.sendCo = true; }      /* (theirs while it betters what they wear, sim/gearfirst.js; the rider takes it out to one away with the Company) */
    say(`The forge turns out ${it.name} (${rar === 'anc' ? 'ancestral' : rar === 'leg' ? 'legendary' : rar === 'exa' ? 'exalted' : rar === 'epi' ? 'epic' : 'rare'}). It waits in the stash${it.keepFor ? ` for ${it.keepFor.split(' ')[0]}` : ''}.`); return; }
  const at = findItem(g, job.fid); if (!at){ const c = job.by !== 'steward' && job.paid; if (c){ earn(g, c.gold, 'other'); for (const [k, v] of Object.entries(c.mats)) g.materials[k] = (g.materials[k] || 0) + v; fixForge(g).spent -= c.gold; } note(g, `${The(job.name)} was gone before the forge could finish it${c ? ': the cost comes back' : ''}.`); return; }
  const it = at.it;
  if (job.kind === 'temper'){ const k = forSlot(g, it.slot) ? 1.08 : 1.05; it.power = Math.min(capFor(g, it, at.where === 'stash' ? null : at.where), Math.round(it.power*k)); it.temper = (it.temper || 0) + 1;
    say(`${The(it.name)} is tempered (${it.temper}/${maxTempers(g, it)}): power ${it.power}.`); }
  if (job.kind === 'socket'){ it.sockets = (it.sockets || []).concat([null]); say(`A socket is cut into ${the(it.name)}.`); }
  if (job.kind === 'line'){ it.lining = 'ash'; F.lastLine = Math.floor((g.clock || 0)/DAY); say(`${The(it.name)} is lined with ash-feather: a ward against fire.`); }
  if (job.kind === 'reforge'){ reforge(g, it, at.where === 'stash' ? null : g.heroes[at.where], r, job.ai != null && it.affixes[job.ai] && it.affixes[job.ai].st === job.ast ? job.ai : null, dayNo(g)); if (!it.rf) return; const w = at.where === 'stash' ? '' : `${at.where.split(' ')[0]}'s `; note(g, `${w ? w + it.name : The(it.name)} is reforged: the new bonus waits for your choice.`);
    if (g.realm) g.realm.feed.push({day: dayNo(g), text: `The forge has a new bonus for ${w ? w + it.name : the(it.name)}. The old one stays until you choose between them.`, good: true}); }
  if (job.kind === 'imprint'){ const R0 = fixRoll(g)[job.pid], P = POWERS[job.pid];
    if (!R0 || !P || (it.rar !== 'epi' && it.rar !== 'exa') || it.unique || it.pw){ note(g, `The imprint on ${the(it.name)} could not be finished.`); return; }
    const was = it.name; imprintOn(it, job.pid, R0.v, at.where === 'stash' ? guildLevel(g) : g.heroes[at.where].lv || 1); it.imprinted = true; F.lastImprint = {day: dayNo(g), pid: job.pid};      /* (the hall's talk of it, sim/chitchat.js) */ it.name = `${it.base || was.split(' of ')[0]} of ${P[0]}`;
    if (g.realm) g.realm.feed.push({day: dayNo(g), text: `The forge imprints ${P[0]} on ${the(was)}: it is ${it.name} now, a legendary piece.`, good: true});
    note(g, `The forge imprints ${P[0]} on ${the(was)}: it is ${it.name} now.`); }
}
/* ---------------------------------------------------------------- the Armourer's Roll (iq-m5-199, the spec's 5A)
   A record of the powers the forge has learned: salvaging a legendary or ancestral piece of the library (not one of
   the named uniques, whose powers are their own) teaches the forge its power at the strength that piece had, and the
   Roll keeps the best strength learned. At tier 3 the forge can imprint a learned power on an epic piece that a
   calling of that power can wear, at its slot, making it legendary (gold, grave essence, ember shards and a day's
   work). A calling's page filled (every power of theirs learned) lifts that calling's damage and healing a little for
   good (sim/powers.js ROLL_PAGE, read by sim/run.js). State g.forge.roll {id: {v, from, day}}. */
export function fixRoll(g){ const F = fixForge(g); if (!F.roll || typeof F.roll !== 'object') F.roll = {}; return F.roll; }
/* what salvaging this piece would teach: 'new', 'better' or null */
export function wouldLearn(g, it){ if (!it || !it.pw || !POWERS[it.pw.id] || isMakerPower(it.pw.id) || isUniquePower(it.pw.id) || !tierOf(g)) return null;      // (a maker's enchantment is never learned: iq-m5-219)
  const R = fixRoll(g)[it.pw.id]; return !R ? 'new' : it.pw.v > R.v + 1e-9 ? 'better' : null; }
/* the forge learns a salvaged piece's power (called by sim/guild.js salvage before the piece goes) */
export function learnPower(g, it){
  const w = wouldLearn(g, it); if (!w) return null; const R = fixRoll(g), P = POWERS[it.pw.id], pages0 = rollPages(g);
  R[it.pw.id] = {v: it.pw.v, from: it.name, day: dayNo(g)};
  const text = w === 'new' ? `The forge learns ${P[0]} from ${the(it.name)}: it goes into the Armourer's Roll.` : `The forge learns ${P[0]} better from ${the(it.name)}: the Armourer's Roll keeps the stronger.`;
  if (g.realm) g.realm.feed.push({day: dayNo(g), text, good: true}); note(g, text);
  const pages1 = rollPages(g); for (const c of pages1) if (!pages0.has(c) && g.realm) g.realm.feed.push({day: dayNo(g), text: `A page of the Armourer's Roll is filled: every power of the ${c}'s calling is known. Heroes of that calling deal and heal a little more for good.`, good: true});
  return w;
}
/* the piece as the imprint leaves it: legendary, its power up to that rank's, the wearer's level its cap (453; read by view/forgehelp.js for what it promises) */
export function imprintOn(it, pid, v, lv){ const up = Math.min(powerCap(lv, 'leg'), Math.round(it.power*RANK_K.leg/RANK_K[it.rar])); it.rar = 'leg'; if (up > it.power){ rescaleAffixes(it, up); it.power = up; } it.pw = {id: pid, v}; return it; }
/* why this power cannot be imprinted on this piece now (or null) */
export function imprintWhy(g, it, pid){
  if (!it) return 'No piece chosen'; if (it.rar !== 'epi' && it.rar !== 'exa') return 'Only an epic or exalted piece takes a power';
  if (!pid || !fixRoll(g)[pid]) return 'Choose a power the Roll knows'; if (!imprintFits(it, pid)) return 'That power does not suit this piece';
  return null;
}
/* whether a power suits a piece: its slot, and a calling that can wear it */
export const imprintFits = (it, pid) => powersFor(it.slot === 'ring2' ? 'ring' : it.slot, c => canUse(c, it)).includes(pid);
/* the Roll's entries, by calling then name, and each calling's page (how many of its powers are known; shown as a filled
   page or not, never as a count) */
export function rollEntries(g){ const R = fixRoll(g); return Object.keys(R).filter(id => POWERS[id]).sort((a, b) => POWERS[a][1].localeCompare(POWERS[b][1]) || POWERS[a][0].localeCompare(POWERS[b][0])).map(id => ({id, v: R[id].v, from: R[id].from, day: R[id].day, name: POWERS[id][0], cls: POWERS[id][1], text: powerText(id, R[id].v)})); }
export const pageFilled = (g, cls) => rollPages(g).has(cls);
/* the epic pieces at home a learned power could go on (the stash and the gear of heroes at the hall) */
export function imprintable(g){ const away = outNow(g), out = [], R = fixRoll(g);
  const take = (it, who) => { if (it && (it.rar === 'epi' || it.rar === 'exa') && !it.unique && !it.pw){ const pids = Object.keys(R).filter(id => imprintFits(it, id)); if (pids.length) out.push({it, who, pids}); } };
  for (const it of g.stash || []) take(it, null);
  for (const [n, h] of Object.entries(g.heroes || {})) if (!away.has(n)) for (const s of SLOTS) take(h.gear[s], n);
  return out; }
/* what a reforge would do, said before it is paid for (the spec's 5A, with G2's ranges): the affix it would roll again
   and the range the new one would roll in, by the tier it would come at (a runesmith's at the item's full tier) */
/* the affixes a reforge may roll again (never a greater one), and the Steward's pick among them: the one the wearer wants least */
export const reforgeable = it => (it && it.affixes || []).map((a, i) => a.greater ? -1 : i).filter(i => i >= 0);
export function stewardAffix(it, wearer){ const cls = wearer ? wearer.cls : 'knight', val = a => score({power: it.power, affixes: [a]}, cls) - it.power;
  const idx = reforgeable(it).map(i => [i, val(it.affixes[i])]).sort((a, b) => a[1] - b[1])[0]; return idx ? idx[0] : null; }
export function reforgePlan(g, it, wearer, ai){
  if (!it || !(it.affixes || []).length) return null;
  const st = stewardAffix(it, wearer), pick = ai != null && reforgeable(it).includes(ai) ? ai : st; if (pick == null) return null;
  const idx = [pick], own = pick !== st, old = it.affixes[idx[0]], tier = Math.max(1, Math.min(5, Math.ceil(it.power / 180))), lo = has(g, 'runesmith') ? tier : Math.max(1, tier - 1);
  const have = new Set(it.affixes.map(a => a.st)), pool = POOLS[it.slot === 'ring2' ? 'ring' : it.slot].filter(s2 => !have.has(s2) || s2 === old.st);
  const rng0 = st => { const S = STATS[st]; return [S[1]*TIERV[lo]*.8, S[1]*TIERV[tier]*1.2]; };
  const eg = pool.filter(q => q !== 'save' && q !== 'spot').slice(0, 2).map(q => [q, rng0(q)]);
  const tw = n => ['', 'I', 'II', 'III', 'IV', 'V'][n] || n;
  return {old, tierLo: lo, tierHi: tier, pool, eg, pick, steward: st, own, text: `${own ? 'Your pick' : 'The Steward\'s pick'} rolls again: ${affixText(old)}. The new affix comes from this slot's list at tier ${tw(lo)}${lo !== tier ? ` or ${tw(tier)}` : ''}, each within a fifth of its tier's value${eg.length ? ` (${eg.map(([q, R]) => `${STATS[q][0].toLowerCase()} ${pc(R[0])} to ${pc(R[1])}`).join(', ')})` : ''}. You see both and keep either; the cost is spent both ways.`};
}
/* reroll the affix the wearer wants least (by the Steward's own weighing), from the slot's pool */
const POOLS = POOL;      // (the slots' pools, sim/items.js: the new fight affixes too, iq-m5-170)
const TIERV = [1, 1.6, 2.3, 3.1, 4, 5.2];
/* THE OLD OR THE NEW (442): the forge rolls a bonus beside the old one, and the piece keeps the old until the player says
   otherwise (it.rf {i, st, a, day}: which, what stood there, the new one). The gold and the materials are spent either way */
function reforge(g, it, wearer, r, ai, day){
  const cls = wearer ? wearer.cls : 'knight', val = a => score({power: it.power, affixes: [a]}, cls) - it.power;
  const i = ai != null && reforgeable(it).includes(ai) ? ai : stewardAffix(it, wearer); if (i == null) return;
  const old = it.affixes[i], have = new Set(it.affixes.map(a => a.st)), pool = POOLS[it.slot === 'ring2' ? 'ring' : it.slot].filter(s => !have.has(s) || s === old.st);
  const tier = Math.max(1, Math.min(5, Math.ceil(it.power / 180))), rune = has(g, 'runesmith');
  const roll = () => { const st = r.pick(pool), t = rune ? tier : Math.max(1, tier - (r() < .35 ? 1 : 0)); const A = {st, v: Math.round(STATS[st][1] * TIERV[t] * (.8 + r()*.4) * 1000)/1000, tier: t}; if (st === 'skill'){ A.sk = skillFor(r, it.slot, it.kind); if (!A.sk) A.st = 'cdr'; } return A; };
  let best = roll(); if (rune) for (let k = 0; k < 2; k++){ const c = roll(); if (val(c) > val(best)) best = c; }
  it.rf = {i, st: old.st, a: best, day};
}

/* the pieces whose reforge waits for a choice: {it, who (its wearer), why (it cannot be made yet)}, those at hand first */
export function rfWaiting(g){ const away = outNow(g), out = []; for (const it of g.stash || []) if (it.rf) out.push({it, who: null, why: null});
  for (const [n, h] of Object.entries(g.heroes || {})) for (const s of SLOTS){ const it = (h.gear || {})[s]; if (it && it.rf) out.push({it, who: n, slot: s, why: away.has(n) ? `${n.split(' ')[0]} is away with it: choose once they are home` : null}); }
  return out.sort((a, b) => (a.why ? 1 : 0) - (b.why ? 1 : 0) || a.it.rf.day - b.it.rf.day); }
/* the piece as it would be with the new bonus */
export const rfNew = it => { const A = (it.affixes || []).slice(); A[it.rf.i] = it.rf.a; const o = Object.assign({}, it, {affixes: A}); delete o.rf; return o; };
export function rfChoose(g, it, fresh){ const q = rfWaiting(g).find(z => z.it === it); if (!q) return 'Nothing waits on this piece'; if (q.why) return q.why;
  const R = it.rf, cur = (it.affixes || [])[R.i]; delete it.rf; if (fresh && cur && cur.st === R.st) it.affixes[R.i] = R.a; note(g, `${The(it.name)} keeps ${fresh ? 'the new' : 'its old'} bonus: ${affixText(it.affixes[R.i])}.`); return null; }
/* a stash piece you have at the forge, or whose choice waits, is not the Steward's to clear out */
export const atForge = (g, it) => !!it.rf || yours(g, it);

/* the hall clock moves the forge on: smiths work the queue front to back */
export function forgeTick(g, secs, away){
  const F = fixForge(g); if (!F.queue.length || wrecked(g, 'forge')) return;      /* (the work waits, none of it lost) */
  // (iq-m5-218, G3: a tier IV forge's second hearth works two orders at once, a tier V's trip hammer 15% quicker)
  const FX = forgeFx(tierOf(g)), A = new Set(away || []), taken = new Set(), ok = j => !j.fid || !(() => { const at = findItem(g, j.fid); return at && A.has(at.where); })();   // gear out on a contract waits for its wearer
  const first = F.queue.filter(ok).slice(0, FX.lanes); for (const j of first) taken.add(j);      // each hearth starts on its own order
  for (let lane = 0; lane < FX.lanes; lane++){
    let left = secs * smithSpeed(g, away) * FX.fast * craftK(g) * (1 + touchK(g, 'forgeFast')), job = first[lane];      // (and the forge's great bellows, sim/touches.js)      // (the craft halls' masters take on the guild's orders, iq-m5-341)
    while (left > 0 && job){
      const k = wayForge(g, job, findItem), d = Math.min(left*k, job.left); job.left -= d; left -= d/k;
      if (job.left > 0) break;
      F.queue.splice(F.queue.indexOf(job), 1); finish(g, job);
      job = F.queue.find(j => !taken.has(j) && ok(j)); if (job) taken.add(job);
    }
  }
}

/* once a day: wages, and a legendary craftsman passing through Greywater now and then */
/* a master on a retainer (iq-m5-335n, the user's choice: a cold forge cost more than the guild earned): while nothing is on
   the forge's queue and no commission of his is under way, a master takes a quarter of his wage; he stays for good and is paid in
   full on any day there is work */
export const RETAINER_K = .25;
export const masterIdle = (g, id) => !busy(g).length && !commBusy(g, id);
export const masterDayWage = (g, id) => masterIdle(g, id) ? Math.round(masterWage(g)*RETAINER_K) : masterWage(g);
export function forgeDay(g){
  const F = fixForge(g), day = dayNo(g), r = rng(hashSeed('forgeday', day, g.realm ? g.realm.seed : 1));
  // under Save the Steward lets the journeyman go; a master is hired for good and never let go by the Purse (the user, 21 Nov):
  // instead he orders no forge work at all, unless the Charter lets it go on (saveForgeOn), iq-m5-324b
  if (((g.charter || {}).purse || 'Arm') === 'Save' && F.journeyman){ F.journeyman = false; feed(g, 'The Steward lets the journeyman smith go: the Charter saves its gold. The masters stay, on a quarter of their wage while the anvil is cold.', true); }
  if (F.journeyman){ const w = journeymanWage(g); if (g.gold >= w){ spend(g, w, 'forge'); F.spent += w; spentOn(g, 'wage', w, 'wages'); } else { F.journeyman = false; feed(g, 'The journeyman smith leaves: the guild could not pay the day\'s wage.', true); } }
  for (const id of F.masters.slice()){ const w = masterDayWage(g, id); if (g.gold >= w){ spend(g, w, 'forge'); F.spent += w; spentOn(g, 'wage', w, 'wages'); } else { feed(g, `${MASTERS[id].name} will not work unpaid, and leaves the guild.`, true); F.masters.splice(F.masters.indexOf(id), 1); } }
  if (F.offer && F.offer.until <= g.clock) charterOnOffer(g);
  if (tierOf(g) && !F.offer && F.masters.length < Object.keys(MASTERS).length && r() < .05) offerMaster(g, 'town', null, r);
  stewardForge(g);
}
/* a master craftsman offers their services (from the town, or met on the road) */
export function offerMaster(g, where, siteName, r){
  const F = fixForge(g); if (F.offer || !tierOf(g)) return null;
  r = r || rng(hashSeed('master', g.clock | 0, g.realm ? g.realm.seed : 1));
  const ids = Object.keys(MASTERS).filter(id => !F.masters.includes(id)); if (!ids.length) return null;
  const fresh = ids.filter(id => !F.met.includes(id)), id = r.pick(fresh.length ? fresh : ids);
  F.offer = {id, until: (g.clock || 0) + 2*DAY, where}; F.met = F.met.concat([id]).slice(-8);
  feed(g, MEET[where](id, siteName), true); return F.offer;
}
export function hireMaster(g){ const F = fixForge(g), O = F.offer; if (!O) return 'No offer'; const w = masterWage(g); if (g.gold < w) return 'Not enough gold for the first day';
  spend(g, w, 'forge'); F.spent += w; spentOn(g, 'wage', w, 'wages'); F.masters.push(O.id); F.offer = null; feed(g, `${MASTERS[O.id].name} joins the guild as its ${MASTERS[O.id].craft}, for ${w} gold a day.`, true); return null; }
export function dismissMaster(g, id){ const F = fixForge(g), i = F.masters.indexOf(id); if (i < 0) return; F.masters.splice(i, 1); feed(g, `${MASTERS[id].name} is let go and leaves the guild.`); }
export function declineMaster(g){ const F = fixForge(g); if (!F.offer) return; feed(g, `${MASTERS[F.offer.id].name} moves on.`); F.offer = null; }
/* an offer the player left open: the Charter's Purse decides (Arm hires if the guild can pay the week) */
function charterOnOffer(g){ const F = fixForge(g), W = forgeWeek(g); if (((g.charter || {}).purse || 'Arm') === 'Arm' && g.gold >= masterWage(g)*(20 + 10*F.masters.length) && W.wages + 7*masterWage(g) <= W.cap) hireMaster(g); else declineMaster(g); }      /* (only while the wages fit the week's ceiling, iq-m5-324b) */
export function setJourneyman(g, on){ const F = fixForge(g); if (on && tierOf(g) < 1) return 'Build the forge first'; F.journeyman = !!on; feed(g, on ? `A journeyman smith from Greywater takes the forge (${journeymanWage(g)} gold a day).` : 'The journeyman smith is let go.'); return null; }

/* the Steward at the forge, by the Purse: Arm sets gems, tempers and sockets the party's best pieces; Build fuses gems;
   Save leaves it be. It keeps a reserve of gold for draughts and repairs. */
export function stewardForge(g){
  const F = fixForge(g), save = ((g.charter || {}).purse || 'Arm') === 'Save', purse = save && saveForgeOn(g) ? 'Arm' : (g.charter || {}).purse || 'Arm'; if (!tierOf(g)) return;
  if (save && !saveForgeOn(g)) return;      // the Charter saves: no forge work by the Steward at all (iq-m5-324b); your own orders still go ahead
  const reserve = Math.max(200, masterWage(g)*(2 + 2*fixForge(g).masters.length), RESERVE(g));      /* (never below the guild's reserve, iq-m5-324b) */
  const away = outNow(g), may = gold => forgeMay(g, gold);      // and within the week's ceiling
  // gems first: fill free sockets on worn gear
  // (iq-m5-201, the G2 follow-up: the Steward's forge work goes to the Company and the guild's longest-serving hands, as
  // many as the old barracks held (sim/hall.js coreRoster): with the roster in the dozens his tempering and sockets went to
  // the heroes at home in the squads while the Company was out, half a million gold by day 1,500 on seed 6100; the rest
  // of a big roster wears what its contracts bring)
  const tended = new Set(coreRoster(g)), rank = new Map(gearOrder(g).map((n, i) => [n, i]));      // the Company first (iq-m5-324b)
  if (purse !== 'Save') for (const [n, h] of Object.entries(g.heroes).filter(([n]) => tended.has(n)).sort((a, b) => rank.get(a[0]) - rank.get(b[0]))) for (const s of SLOTS){ const it = h.gear[s]; while (it && (it.sockets || []).includes(null)){ const q = bestGemFor(g, h.cls, it); if (!q || setGem(g, it, q)) break; } }
  { const B = g.heroes[BRANN], wp = B && (B.gear || {}).weapon, e = g.gems.find(isEmber); if (e && wp && (wp.sockets || []).includes(null)) setGem(g, wp, e); }      /* the Phoenix Ember into Brann's weapon, whatever the Purse (iq-m5-353) */
  if (purse !== 'Save'){ if (!whyNotNew(g, 'ember', {}) && g.gold - costOf(g, 'ember').gold > reserve && may(costOf(g, 'ember').gold)) order(g, 'ember', null, {by: 'steward'});      /* the phoenix's down: the Ember for Brann first, then linings for the Company's front (iq-m5-353) */
    else for (const n of ((g.company || {}).members || []).filter(n => tended.has(n))){ const h = g.heroes[n], it = h && (h.gear || {}).chest; if (!it || away.has(n) || busy(g).length >= 3 || linedOf(h)) continue; if ((g.materials.down || 0) - (g.heroes[BRANN] && !emberHeldNow(g) ? DOWN.ember : 0) < DOWN.line) break;
      if (!whyNot(g, 'line', it, n) && g.gold - costOf(g, 'line', it).gold > reserve && may(costOf(g, 'line', it).gold)){ order(g, 'line', it, {who: n, by: 'steward'}); break; } } }
  if (purse !== 'Save') for (const q of g.gems.slice()){ if (busy(g).length >= 3) break; if (q.t < 2 && g.gems.includes(q) && !whyNotNew(g, 'fuse', {gem: q}) && g.gold > reserve && may(costOf(g, 'fuse', q).gold)) order(g, 'fuse', null, {gem: q, by: 'steward'}); }
  if (purse !== 'Arm' || !smithSpeed(g)) return;
  const cands = [];
  for (const [n, h] of Object.entries(g.heroes)){ if (away.has(n) || !tended.has(n)) continue; for (const s of SLOTS){ const it = h.gear[s]; if (it && it.rar !== 'com') cands.push({n, h, it, v: score(it, h.cls)}); } }
  cands.sort((a, b) => (rank.get(a.n) - rank.get(b.n) > 0) - (rank.get(a.n) - rank.get(b.n) < 0) || b.v - a.v);      /* (the founders' pieces first, then seats 5 and 6, then the rest) */
  for (const c of cands){ if (busy(g).length >= 3) break;
    for (const kind of ['socket', 'temper']){ const cost = costOf(g, kind, c.it); if (g.gold - cost.gold < reserve || !may(cost.gold)) continue;
      if (kind === 'socket' && !g.gems.length) continue;
      if (!whyNot(g, kind, c.it, c.n)){ order(g, kind, c.it, {who: c.n, by: 'steward'}); break; } } }
}

/* the forward camp's travelling smith (sim/camps.js, the user, 12 Dec: "it should matter and not just for fun"): once a day
   while the Company rests at the camp he tempers one of its worn pieces, the best piece first, as the hall's forge does
   (+5%, a temper's usual gold and salvage, three tempers a piece at most, never past what its wearer can use). He needs no
   forge at the hall: it is his own anvil. The Purse rules him as it rules the Steward at the forge (Save: nothing unless
   the Charter keeps the forge going), within the forge's week and never below the reserve. Returns {who, name, power} or null */
export function campTemper(g, names){
  const save = ((g.charter || {}).purse || 'Arm') === 'Save'; if (save && !saveForgeOn(g)) return null;
  const reserve = Math.max(200, RESERVE(g)), cands = [];
  for (const n of names || []){ const h = g.heroes[n]; if (!h) continue; for (const s of SLOTS){ const it = (h.gear || {})[s]; if (it && it.power && it.rar !== 'com') cands.push({n, h, it, v: score(it, h.cls)}); } }
  cands.sort((a, b) => b.v - a.v || (a.n < b.n ? -1 : a.n > b.n ? 1 : 0));
  for (const c of cands){ const it = c.it; if ((it.temper || 0) >= 3 || queued(g, it)) continue;
    const up = Math.round(it.power*1.05), cap = capFor(g, it, c.n); if (up > cap) continue;
    const cost = costOf(g, 'temper', it); if (!canPay(g, cost) || g.gold - cost.gold < reserve || !forgeMay(g, cost.gold)) continue;
    pay(g, cost); it.power = up; it.temper = (it.temper || 0) + 1; spentOn(g, 'work', cost.gold, `the camp's smith tempering ${c.n.split(' ')[0]}'s ${it.name}`);
    return {who: c.n.split(' ')[0], name: it.name, power: it.power}; }
  return null;
}

/* gems the party carried home */
export function addGems(g, list){ const F = fixForge(g); for (const q of list || []) g.gems.push(Object.assign({id: 'g' + (F.n++)}, q)); }

function feed(g, text, good){ if (g.realm) g.realm.feed.push({day: dayNo(g), text, good: !!good}); note(g, text); }
function note(g, text){ g.notes = g.notes || []; g.notes.push({t: Date.now(), text}); if (g.notes.length > 20) g.notes.shift(); }

/* ---------------------------------------------------------------- commissions (Treasury C1, iq-m5-045) */
/* With a master employed, the guild orders a named piece for one hero and one slot the master works (the weaponsmith
   weapons and off-hands, the armourer helms, chests, gloves and boots, the runesmith jewellery; the gemcutter makes
   none). Weeks of work at the hall's forge, materials sent for when the guild is short (at the merchants' price, as the
   Steward buys them), and a story at the handover. The piece is the best rarity the hero's grade allows, at the most
   power their level can wear (level + 5), with a name of its own and a line of history. One commission at a time per
   master. Paid from the Treasury (sim/treasury.js: Arm). The piece exists once (it carries its commission's id). */
export const COMM_TUNE = {base: 18000, days: 14, ancDays: 21, rarK: {rar: .4, epi: .6, exa: .8, leg: 1, anc: 1.6}, mats: {dust: 10, essence: 6, ember: 2}};
const COMM_EPI = ['Oathkeeper', 'Dawnwarden', 'Gravebane', 'Emberheart', 'Stormcaller', 'Ironvow', 'Hearthguard', 'Ashbreaker', 'Lanternbearer', 'Wolfsbane', 'Kingsward', 'Truesilver', 'Mournbreaker', 'Stillwater', 'Brightoath', 'Longwatch'];
const COMM_NOUN = {sword: 'Blade', axe: 'Axe', bow: 'Bow', staff: 'Staff', mace: 'Mace', shield: 'Shield', quiver: 'Quiver', tome: 'Tome', hatchet: 'Hatchet', amulet: 'Torc', ring: 'Ring', trinket: 'Charm',
  helm: {plate: 'Helm', leather: 'Hood', cloth: 'Circlet'}, chest: {plate: 'Hauberk', leather: 'Jerkin', cloth: 'Robe'}, gloves: {plate: 'Gauntlets', leather: 'Bracers', cloth: 'Gloves'}, boots: {plate: 'Greaves', leather: 'Boots', cloth: 'Sandals'}};
const COMM_KIT = Object.fromEntries(Object.entries(KIT).map(([c, k]) => [c, {weapon: c === 'cleric' ? 'mace' : k.weapon[0], offhand: k.offhand[0], armour: k.armour}]));
export function fixComm(g){ const F = fixForge(g); if (!Array.isArray(F.comm)) F.comm = []; if (F.commN == null) F.commN = 1; return F.comm; }
/* the commissions under way */
export const commissionsOut = g => fixComm(g).filter(c => !c.done);
/* the master busy with a commission now (one at a time each) */
export const commBusy = (g, id) => commissionsOut(g).some(c => c.master === id);
/* the rarity a commission for this hero comes out at: the best the hero's grade allows */
export const commRar = h => capRarity(Math.max(1, gradeOfLevel(h.lv || 1)), 'anc');
/* what a commission costs: {gold, mats, buy (gold for the materials the guild is short of), days} */
/* skyiron (iq-m5-219): the bars a skyiron commission takes (the Long Dark of Karrowdeep brings four home) */
export const SKY_NEED = 2;
export const skyironHeld = g => ((g.materials || {}).skyiron || 0);
export function commCost(g, h, slot){
  const rar = commRar(h), gold = Math.max(300, Math.round(COMM_TUNE.base * ps(g) * (COMM_TUNE.rarK[rar] || 1))), mats = Object.assign({}, COMM_TUNE.mats);
  // what the forge's working stock can spare (sim/steward.js MAT_STOCK: the forge keeps its own), the rest sent for
  let buy = 0; const from = {}; for (const [k, n] of Object.entries(mats)){ const spare = Math.max(0, ((g.materials || {})[k] || 0) - (MAT_STOCK[k] || 0)*(1 + tierOf(g))); from[k] = Math.min(n, spare); buy += (n - from[k]) * matPrice(g, k); }
  return {gold, mats, from, buy, rar, days: rar === 'anc' ? COMM_TUNE.ancDays : COMM_TUNE.days};
}
/* the slot's kind for a hero's calling (a knight's sword, a mage's robe) */
export const kindFor = (cls, slot) => { const K = COMM_KIT[cls] || COMM_KIT.knight; return slot === 'weapon' ? K.weapon : slot === 'offhand' ? K.offhand : ['helm', 'chest', 'gloves', 'boots'].includes(slot) ? K.armour : slot === 'ring2' ? 'ring' : slot; };
const RARITY_RANK = Object.fromEntries(RARITIES.map((k, i) => [k, i]));
/* how much better a commission would be than what the hero wears there (a share: 0.25 is a quarter more power) */
export function commGain(g, name, slot){ const h = g.heroes[name]; if (!h) return 0; const rar = commRar(h), est = Math.min(powerCap(h.lv || 1, rar), Math.round(powerAt((h.lv || 1) + 5) * RANK_K[rar])), cur = (h.gear || {})[slot];
  return cur ? est / Math.max(1, cur.power) - 1 + (RARITY_RANK[rar] > RARITY_RANK[cur.rar] ? .1 : 0) : 1; }
/* why a commission cannot be ordered now (or null) */
export function whyNotComm(g, masterId, name, slot, sky){
  if (!fixForge(g).masters.includes(masterId)) return 'That master does not work for the guild.';
  if (commBusy(g, masterId)) return `${MASTERS[masterId].name} is at work on a commission already.`;
  if (!MASTERS[masterId].slots.includes(slot)) return `${MASTERS[masterId].name} does not make that.`;
  const h = g.heroes[name]; if (!h) return 'No such hero.';
  if (commissionsOut(g).some(c => c.hero === name && c.slot === slot)) return 'One is already being made for that slot.';
  const c = commCost(g, h, slot); if (g.gold < c.gold + c.buy) return 'Not enough gold.';
  if (sky && ((g.materials || {}).skyiron || 0) < SKY_NEED) return `A skyiron piece takes ${SKY_NEED} bars of skyiron, and the forge has ${(g.materials || {}).skyiron || 0}: it comes out of Karrowdeep.`;
  return null;
}
/* order a commission: by 'you' or 'steward'; returns null when ordered, else why not */
export function orderCommission(g, masterId, name, slot, by, sky){
  const why = by === 'steward' && letBe(g, `comm:${name}:${slot}`) ? LET_BE : whyNotComm(g, masterId, name, slot, sky); if (why) return why;
  if (sky) g.materials.skyiron -= SKY_NEED;      // (skyiron out of Karrowdeep, iq-m5-219: a piece with its own look, within the usual power)
  const h = g.heroes[name], c = commCost(g, h, slot), F = fixForge(g), L = fixComm(g), M = MASTERS[masterId];
  if (c.buy) trePay(g, c.buy, 'commission', null);      // what the forge's stock could not spare, sent for at the merchants' price
  for (const [k, n] of Object.entries(c.from)) g.materials[k] = (g.materials[k] || 0) - n;
  trePay(g, c.gold, 'commission', `${M.name}: a commission for ${name}`);
  const id = 'c' + (F.commN++), now = g.clock || 0;
  L.push({id, master: masterId, hero: name, slot, rar: c.rar, start: now, until: now + c.days*DAY, cost: c.gold + c.buy, by, done: false, sky: !!sky, mats: Object.assign({}, c.from)});
  feed(g, `${by === 'steward' ? 'The Steward commissions' : 'The guild commissions'} ${M.name} to make ${name} a piece of their own (${SLOT_WORD[slot] || slot}): ${whole(c.gold + c.buy)} gold${c.buy ? ', with the materials the forge lacked sent for' : ''}, about ${c.days} days of work.`, true);
  return null;
}
const SLOT_WORD = {weapon: 'a weapon', offhand: 'an off-hand', helm: 'a helm', chest: 'armour for the body', gloves: 'gloves', boots: 'boots', amulet: 'an amulet', ring: 'a ring', ring2: 'a ring', trinket: 'a trinket'};
export const slotWord = s => SLOT_WORD[s] || s;
/* each day: a commission whose time has come is finished and handed over */
export function commDay(g){
  for (const c of fixComm(g)){ if (c.done || (g.clock || 0) < c.until) continue; c.done = dayNo(g);
    const h = g.heroes[c.hero], M = MASTERS[c.master] || {name: 'The master'};
    const it = commPiece(g, c, h); g.stash.push(it);
    const away = new Set(awayNames(g)), home = h && !away.has(c.hero), worn = home && canUse(h.cls, it, h.lv) && handOver(g, c.hero, it);
    const story = !h ? `${M.name} finishes ${it.name}, but ${c.hero} is no longer with the guild; it goes into the stash.` : worn ? `${M.name} hands ${c.hero} ${it.name} at the forge, still warm from the quench. ${it.made.line}` : home ? `${M.name} finishes ${it.name} for ${c.hero}, who has found better in the meantime; it goes into the stash.` : `${M.name} finishes ${it.name} for ${c.hero}; ${g.realm && g.realm.camp && !g.realm.camp.packed ? 'it goes out to them with the forward camp\'s carrier, or waits for them here' : 'it waits at the hall for them to come home'}.`;
    feed(g, story, true);
    if (g.realm) g.realm.treNote = {at: g.clock || 0, text: `${it.name} is finished for ${c.hero}.`};
    treNote(g, 'commission', `${it.name} made for ${c.hero}`); }
}
/* the piece goes on its hero when it is better than what they wear there (what they wore goes back into the stash); it is
   not pinned, so the Steward may still fit something better over it later. Returns true when worn */
export function handOver(g, name, it){ const h = g.heroes[name], i = g.stash.indexOf(it); if (!h || i < 0) return false; const sl = slotFor({cls: h.cls, gear: h.gear}, it), old = h.gear[sl];
  delete it.forHero; if (old && score(old, h.cls) >= score(it, h.cls)) return false;      // (they found better while it was being made: it stays in the stash)
  g.stash.splice(i, 1); h.gear[sl] = it; if (old){ choiceOver(g, name, old, it); addGems(g, moveGems(old, it)); g.stash.push(old); } return true; }      /* gems never lost (iq-m5-353) */
/* each hour: a piece waiting at the hall goes on its hero once they are home */
export function commHour(g){ const away = new Set(awayNames(g));
  for (const it of g.stash.filter(q => q.forHero && q.cid)){ const h = g.heroes[it.forHero]; if (!h){ delete it.forHero; continue; } if (away.has(it.forHero) || !canUse(h.cls, it, h.lv)) continue;
    const M = MASTERS[(fixComm(g).find(c => c.id === it.cid) || {}).master] || {name: 'The master'}, nm = it.forHero;
    if (handOver(g, nm, it)) feed(g, `${nm} is home, and ${M.name} hands over ${it.name} at the forge. ${it.made ? it.made.line : ''}`.trim(), true); } }      // (one no longer an upgrade stays in the stash for the Steward)
/* the piece itself: the hero's calling's kind for the slot, the rarity their grade allows, the most power they can wear */
function commPiece(g, c, h){
  const r = rng(hashSeed('commission', (g.realm && g.realm.seed) || 0, c.id)), cls = h ? h.cls : 'knight', lv = h ? h.lv || 1 : 1, slot = c.slot === 'ring2' ? 'ring' : c.slot;
  const it = makeItem(r, lv + 5, 0, c.rar, {slot, kind: kindFor(cls, c.slot)}); it.power = Math.min(it.power, powerCap(lv, it.rar));
  const kind = it.kind || slot, noun = typeof COMM_NOUN[slot] === 'object' ? COMM_NOUN[slot][kind] || 'Piece' : COMM_NOUN[kind] || COMM_NOUN[slot] || 'Piece';
  const M = MASTERS[c.master] || {name: 'a master'};
  it.name = c.sky ? `Skyiron ${noun}` : `${r.pick(COMM_EPI)} ${noun}`; it.uid = 'i' + (g.nextItem++); it.cid = c.id; if (h) it.forHero = c.hero; if (c.sky) it.sky = true;
  it.made = {by: M.name, for: c.hero, day: dayNo(g), line: c.sky ? `Forged by ${M.name} for ${c.hero} in the guild's forge on ${dateWord(dayNo(g))}, from skyiron the Mattock Kings dug out of Karrowdeep: blue-grey, and lighter than it looks.` : `Made by ${M.name} for ${c.hero} in the guild's forge on ${dateWord(dayNo(g))}, from grave essence and ember shards.`};
  return it;
}
/* the Steward (Arm): for each master free, the commission that helps most (the Company first), out of what is left over */
export function stewardCommission(g, may, acted){
  const C = (g.company && g.company.members) || [], F = fixForge(g);
  for (const id of F.masters){ if (!MASTERS[id] || commBusy(g, id)) continue;
    let best = null;
    for (const [n, h] of Object.entries(g.heroes)) for (const s of MASTERS[id].slots){
      const gain = commGain(g, n, s) + (C.includes(n) ? .15 : 0); if (gain < .2 || commissionsOut(g).some(c => c.hero === n && c.slot === s)) continue;
      const t = servedTier(g, n); if (!best || t < best.t || (t === best.t && (gain > best.gain || (gain === best.gain && n < best.n)))) best = {n, s, gain, t}; }      /* (the founders first, then seats 5 and 6, then the rest, iq-m5-324b) */
    if (!best) continue; const c = commCost(g, g.heroes[best.n], best.s);
    if (!may(g, 'commission', c.gold + c.buy)) return false;
    if (!orderCommission(g, id, best.n, best.s, 'steward')){ acted(g); return true; } }
  return false;
}
