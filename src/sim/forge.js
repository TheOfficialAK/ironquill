/* The forge (M5 step 5). Salvage materials and gold become better gear: temper (+5% item power, three times), reforge
   (reroll an item's weakest affix), socket (a gem slot) and set gems, fuse gems (three of a tier into one of the next),
   and forge a new piece for a chosen slot and hero. What the forge can do grows with its tier. Work takes in-game hours
   and needs a smith: a hero on Smith duty or a journeyman hired from Greywater for a daily wage. Now and then a legendary
   master craftsman passes through town or shares a fire with the party on the road; employed (for good, on a daily
   wage, until let go or left unpaid), a master works twice as fast and is better at their own craft. The guild can
   keep all four in time. The Steward works the forge by the Charter's Purse.
   Everything here runs on the hall clock and is seeded from it, so it replays exactly. */
import { awayNames } from './company.js';
import { rng, hashSeed } from './rng.js';
import { makeItem, STATS, SLOTS, ARMOUR, score, canUse } from './items.js';
import { powerAt, powerCap, dayNo } from './realm.js';
import { DAY, injured, guildLevel } from './hall.js';
import { the, The } from './words.js';
import { spend } from './ledger.js';
import { hhFx } from './household.js';

/* ---------------------------------------------------------------- gems */
export const GEM_TIER = ['Chipped', 'Flawed', 'Perfect'];
export const GEMS = {
  ruby:     {name: 'ruby', st: 'dmg', v: [.03, .06, .10], col: '#e0505a'},
  sapphire: {name: 'sapphire', st: 'armour', v: [.015, .03, .05], col: '#5a8ae8'},
  emerald:  {name: 'emerald', st: 'hp', v: [.04, .08, .13], col: '#4ac06a'},
  topaz:    {name: 'topaz', st: 'crit', v: [.012, .025, .04], col: '#f0c040'},
  onyx:     {name: 'onyx', st: 'vs', v: [.05, .10, .16], col: '#9a8ab0'}           // damage against one monster family
};
const FAMN = {undead: 'the undead', cultist: 'cultists', beast: 'grave beasts'};
const FAMS = {undead: 'undead', cultist: 'cultists', beast: 'beasts'};
export const gemName = q => `${GEM_TIER[q.t]} ${GEMS[q.k].name}${q.k === 'onyx' ? ` · ${FAMS[q.fam] || 'beasts'}` : ''}`;
export const gemShort = q => `+${Math.round(GEMS[q.k].v[q.t]*1000)/10}% ${q.k === 'onyx' ? 'vs ' + (FAMS[q.fam] || 'beasts') : {dmg: 'damage', armour: 'armour', hp: 'health', crit: 'crit'}[GEMS[q.k].st]}`;
export const gemStat = q => q.k === 'onyx' ? 'vs_' + q.fam : GEMS[q.k].st;
export const gemText = q => q.k === 'onyx' ? `+${Math.round(GEMS.onyx.v[q.t]*100)}% damage to ${FAMN[q.fam]}` : STATS[GEMS[q.k].st][2](GEMS[q.k].v[q.t]);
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
  brannoch:{name: 'Old Brannoch Vale', craft: 'armourer', what: 'Helms, chests, gloves and boots: tempers give +8% and go four deep; new pieces come out a grade finer.', slots: ['helm', 'chest', 'gloves', 'boots']},
  ysolde:  {name: 'Ysolde Glint', craft: 'gemcutter', what: 'Fuses two gems instead of three, sockets cost half and any piece takes one socket more.', slots: []},
  odo:     {name: 'Thane Odo Ashmark', craft: 'runesmith', what: 'Reforges pick the best of three rolls, at the item\'s full tier; new jewellery comes out a grade finer.', slots: ['amulet', 'ring', 'ring2', 'trinket']}
};
const MEET = {town: m => `${MASTERS[m].name}, a legendary ${MASTERS[m].craft}, has taken a room at the Drowned Lantern in Greywater. They would work the guild's forge for a week, for a price.`,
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
const RF = {com: .5, unc: .7, rar: 1, epi: 1.6, leg: 2.6, anc: 4};
export const RECIPES = {
  temper:  {name: 'Temper', tier: 1, hours: 2, what: '+5% item power (three times per piece).'},
  fuse:    {name: 'Fuse gems', tier: 1, hours: 1, what: 'Three gems of a kind and grade become one of the next grade.'},
  reforge: {name: 'Reforge', tier: 2, hours: 3, what: 'Rerolls the affix its wearer wants least.'},
  socket:  {name: 'Socket', tier: 2, hours: 4, what: 'Cuts a gem slot: rare and epic pieces take one, legendary and ancestral two.'},
  forge:   {name: 'Forge a piece', tier: 3, hours: 8, what: 'A new piece for a chosen slot and hero, at the guild\'s level: rare or better.'}
};
export const maxTempers = (g, it) => 3 + (forSlot(g, it.slot) ? 1 : 0);
export const maxSockets = (g, it) => ({com: 0, unc: 0, rar: 1, epi: 1, leg: 2, anc: 2})[it.rar] + (has(g, 'gemcutter') && it.rar !== 'com' && it.rar !== 'unc' ? 1 : 0);
/* what a recipe costs on an item: gold that follows the item's power and rarity, and salvage materials */
export function costOf(g, kind, it){
  if (kind === 'fuse') return {gold: Math.max(5, Math.round(40 * ps(g) * (1 + (it ? it.t : 0)))), mats: {dust: 1}};
  if (kind === 'forge') return {gold: Math.max(80, Math.round(6000 * ps(g))), mats: {scrap: 12, dust: 8, essence: 3, ember: 1}};
  const f = it.power * RF[it.rar], high = it.rar === 'leg' || it.rar === 'anc', fine = high || it.rar === 'epi';
  if (kind === 'temper') return {gold: Math.round(1.5*f), mats: Object.assign({scrap: 4}, it.rar !== 'com' && it.rar !== 'unc' ? {dust: 1} : {}, high ? {essence: 1} : {})};
  if (kind === 'reforge') return {gold: Math.round(2*f), mats: Object.assign({dust: 3}, fine ? {essence: 1} : {})};
  if (kind === 'socket'){ const half = has(g, 'gemcutter') ? .5 : 1; return {gold: Math.round(2.5*f*half), mats: {dust: Math.ceil(4*half), essence: Math.ceil(2*half)}}; }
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

/* can this recipe be put on this item now? null when it can, else why not */
export function whyNot(g, kind, it, who){
  const F = fixForge(g), t = tierOf(g), R = RECIPES[kind];
  if (t < R.tier) return t ? `Needs a tier ${R.tier} forge` : 'Build the forge first';
  if (F.queue.length >= 6) return 'The queue is full';
  if (it && who && outNow(g).has(who)) return `${who} is away on a contract`;
  if (it && queued(g, it)) return 'Already at the forge';
  if (kind === 'temper' && (it.temper || 0) >= maxTempers(g, it)) return 'Tempered as far as it goes';
  if (kind === 'temper' && Math.round(it.power*1.05) > capFor(g, it, who)) return 'Its wearer could not use it any stronger';
  if (kind === 'reforge' && !(it.affixes || []).length) return 'No affixes to reforge';
  if (kind === 'socket' && (it.sockets || []).length >= maxSockets(g, it)) return maxSockets(g, it) ? 'No room for another socket' : 'Only rare pieces and better take sockets';
  if (!canPay(g, costOf(g, kind, it))) return 'Not enough gold or materials';
  return null;
}
const capFor = (g, it, who) => powerCap(who && g.heroes[who] ? g.heroes[who].lv || 1 : Math.max(1, ...Object.values(g.heroes).map(h => h.lv || 1)));

/* put work on the queue (paid up front) */
export function order(g, kind, it, opts){
  const who = opts && opts.who, why = kind === 'forge' || kind === 'fuse' ? whyNotNew(g, kind, opts) : whyNot(g, kind, it, who); if (why) return why;
  const F = fixForge(g), c = costOf(g, kind, kind === 'fuse' ? opts.gem : it); pay(g, c);
  const job = {kind, left: RECIPES[kind].hours * DAY/24, total: RECIPES[kind].hours * DAY/24, by: opts && opts.by || 'you'};
  if (kind === 'fuse'){ const need = has(g, 'gemcutter') ? 2 : 3, take = sameGems(g, opts.gem).slice(0, need); for (const q of take) g.gems.splice(g.gems.indexOf(q), 1); job.gem = {k: opts.gem.k, t: opts.gem.t + 1, fam: opts.gem.fam}; job.name = gemName(job.gem); }
  else if (kind === 'forge'){ job.slot = opts.slot; job.cls = opts.cls; job.name = `a new ${opts.slot === 'ring2' ? 'ring' : opts.slot} for a ${opts.cls}`; }
  else { job.fid = mark(g, it); job.name = it.name; }
  F.queue.push(job); return null;
}
export function whyNotNew(g, kind, opts){
  const F = fixForge(g), t = tierOf(g); if (t < RECIPES[kind].tier) return t ? `Needs a tier ${RECIPES[kind].tier} forge` : 'Build the forge first';
  if (F.queue.length >= 6) return 'The queue is full';
  if (kind === 'fuse'){ if (!opts.gem || opts.gem.t >= 2) return 'Perfect gems are as fine as gems get'; if (sameGems(g, opts.gem).length < (has(g, 'gemcutter') ? 2 : 3)) return `Needs ${has(g, 'gemcutter') ? 2 : 3} of them`; }
  if (!canPay(g, costOf(g, kind, kind === 'fuse' ? opts.gem : null))) return 'Not enough gold or materials';
  return null;
}
export const sameGems = (g, q) => fixForge(g) && g.gems.filter(z => z.k === q.k && z.t === q.t && (q.k !== 'onyx' || z.fam === q.fam));

/* set a gem in a free socket, or take one out (back to the pouch): instant, no smith needed */
export function setGem(g, it, gem){ const i = (it.sockets || []).indexOf(null); if (i < 0) return 'No free socket'; const j = g.gems.indexOf(gem); if (j < 0) return 'Gone';
  g.gems.splice(j, 1); it.sockets[i] = gem; return null; }
export function unsetGem(g, it, i){ const q = (it.sockets || [])[i]; if (!q) return; it.sockets[i] = null; g.gems.push(q); }
/* the gem in the pouch that suits this item's wearer best */
export function bestGemFor(g, cls){ const pref = GEM_WANT[cls] || GEM_WANT.knight; return g.gems.slice().sort((a, b) => (b.t - a.t) || (pref.indexOf(a.k) - pref.indexOf(b.k)))[0] || null; }

/* ---------------------------------------------------------------- the work itself */
function finish(g, job){
  const F = fixForge(g), r = rng(hashSeed('forge', F.done, g.realm ? g.realm.seed : 1, job.kind)); F.done++;
  const say = text => { note(g, text); if (job.kind === 'forge' && g.realm) g.realm.feed.push({day: dayNo(g), text, good: true}); };      // only new pieces make the news
  if (job.kind === 'fuse'){ g.gems.push(Object.assign({id: 'g' + (F.n++)}, job.gem)); say(`The forge fuses gems into a ${gemName(job.gem).toLowerCase()}.`); return; }
  if (job.kind === 'forge'){
    const up = !!forSlot(g, job.slot), rar = r.weighted(up ? [['epi', 6], ['leg', 2], ['anc', .2]] : [['rar', 6], ['epi', 3], ['leg', .5]]);
    const kitOf = {knight: ['sword', 'shield', 'plate'], ranger: ['bow', 'quiver', 'leather'], mage: ['staff', 'tome', 'cloth'], cleric: ['mace', 'shield', 'cloth']}[job.cls] || ['sword', 'shield', 'plate'];
    const slot = job.slot === 'ring2' ? 'ring' : job.slot, kind = slot === 'weapon' ? kitOf[0] : slot === 'offhand' ? kitOf[1] : ARMOUR.includes(slot) ? kitOf[2] : slot;
    const it = makeItem(r, guildLevel(g), 0, rar, {slot, kind}); it.uid = 'i' + (g.nextItem++); it.at = Date.now(); it.forged = true; g.stash.push(it);
    say(`The forge turns out ${it.name} (${rar === 'anc' ? 'ancestral' : rar === 'leg' ? 'legendary' : rar === 'epi' ? 'epic' : 'rare'}). It waits in the stash.`); return; }
  const at = findItem(g, job.fid); if (!at){ note(g, `${The(job.name)} was gone before the forge could finish it.`); return; }
  const it = at.it;
  if (job.kind === 'temper'){ const k = forSlot(g, it.slot) ? 1.08 : 1.05; it.power = Math.min(capFor(g, it, at.where === 'stash' ? null : at.where), Math.round(it.power*k)); it.temper = (it.temper || 0) + 1;
    say(`${The(it.name)} is tempered (${it.temper}/${maxTempers(g, it)}): power ${it.power}.`); }
  if (job.kind === 'socket'){ it.sockets = (it.sockets || []).concat([null]); say(`A socket is cut into ${the(it.name)}.`); }
  if (job.kind === 'reforge'){ reforge(g, it, at.where === 'stash' ? null : g.heroes[at.where], r); say(`${The(it.name)} is reforged.`); }
}
/* reroll the affix the wearer wants least (by the Steward's own weighing), from the slot's pool */
const POOLS = {weapon: ['dmg', 'aspd', 'crit', 'critDmg', 'boss', 'adds', 'pierce', 'leech', 'stagger'], offhand: ['block', 'armour', 'hp', 'cdr', 'ward', 'heal', 'crit', 'thorns'],
  helm: ['hp', 'armour', 'save', 'spot', 'cdr', 'mend'], chest: ['hp', 'armour', 'mend', 'thorns', 'potion', 'block'], gloves: ['aspd', 'crit', 'critDmg', 'leech', 'search', 'pierce'],
  boots: ['move', 'hp', 'armour', 'save', 'potion'], amulet: ['dmg', 'cdr', 'heal', 'ward', 'hp', 'gold', 'find', 'stagger'], ring: ['crit', 'critDmg', 'dmg', 'find', 'gold', 'leech', 'save', 'boss'],
  trinket: ['spot', 'save', 'find', 'gold', 'search', 'potion', 'move', 'adds']};
const TIERV = [1, 1.6, 2.3, 3.1, 4, 5.2];
function reforge(g, it, wearer, r){
  const cls = wearer ? wearer.cls : 'knight', val = a => score({power: it.power, affixes: [a]}, cls) - it.power;
  const idx = it.affixes.map((a, i) => [i, val(a)]).filter(([i]) => !it.affixes[i].greater).sort((a, b) => a[1] - b[1])[0]; if (!idx) return;
  const i = idx[0], old = it.affixes[i], have = new Set(it.affixes.map(a => a.st)), pool = POOLS[it.slot === 'ring2' ? 'ring' : it.slot].filter(s => !have.has(s) || s === old.st);
  const tier = Math.max(1, Math.min(5, Math.ceil(it.power / 180))), rune = has(g, 'runesmith');
  const roll = () => { const st = r.pick(pool), t = rune ? tier : Math.max(1, tier - (r() < .35 ? 1 : 0)); return {st, v: Math.round(STATS[st][1] * TIERV[t] * (.8 + r()*.4) * 1000)/1000, tier: t}; };
  let best = roll(); if (rune) for (let k = 0; k < 2; k++){ const c = roll(); if (val(c) > val(best)) best = c; }
  it.affixes[i] = best;
}

/* the hall clock moves the forge on: smiths work the queue front to back */
export function forgeTick(g, secs, away){
  const F = fixForge(g); if (!F.queue.length) return;
  let left = secs * smithSpeed(g, away); const A = new Set(away || []);
  while (left > 0 && F.queue.length){
    const job = F.queue.find(j => !j.fid || !(() => { const at = findItem(g, j.fid); return at && A.has(at.where); })());   // gear out on a contract waits for its wearer
    if (!job) break;
    const d = Math.min(left, job.left); job.left -= d; left -= d;
    if (job.left <= 0){ F.queue.splice(F.queue.indexOf(job), 1); finish(g, job); }
  }
}

/* once a day: wages, and a legendary craftsman passing through Greywater now and then */
export function forgeDay(g){
  const F = fixForge(g), day = dayNo(g), r = rng(hashSeed('forgeday', day, g.realm ? g.realm.seed : 1));
  if (F.journeyman){ const w = journeymanWage(g); if (g.gold >= w){ spend(g, w, 'forge'); F.spent += w; } else { F.journeyman = false; feed(g, 'The journeyman smith leaves: the guild could not pay the day\'s wage.', true); } }
  for (const id of F.masters.slice()){ const w = masterWage(g); if (g.gold >= w){ spend(g, w, 'forge'); F.spent += w; } else { feed(g, `${MASTERS[id].name} will not work unpaid, and leaves the guild.`, true); F.masters.splice(F.masters.indexOf(id), 1); } }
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
  spend(g, w, 'forge'); F.spent += w; F.masters.push(O.id); F.offer = null; feed(g, `${MASTERS[O.id].name} joins the guild as its ${MASTERS[O.id].craft}, for ${w} gold a day.`, true); return null; }
export function dismissMaster(g, id){ const F = fixForge(g), i = F.masters.indexOf(id); if (i < 0) return; F.masters.splice(i, 1); feed(g, `${MASTERS[id].name} is let go and leaves the guild.`); }
export function declineMaster(g){ const F = fixForge(g); if (!F.offer) return; feed(g, `${MASTERS[F.offer.id].name} moves on.`); F.offer = null; }
/* an offer the player left open: the Charter's Purse decides (Arm hires if the guild can pay the week) */
function charterOnOffer(g){ const F = fixForge(g); if (((g.charter || {}).purse || 'Arm') === 'Arm' && g.gold >= masterWage(g)*(20 + 10*F.masters.length)) hireMaster(g); else declineMaster(g); }
export function setJourneyman(g, on){ const F = fixForge(g); if (on && tierOf(g) < 1) return 'Build the forge first'; F.journeyman = !!on; feed(g, on ? `A journeyman smith from Greywater takes the forge (${journeymanWage(g)} gold a day).` : 'The journeyman smith is let go.'); return null; }

/* the Steward at the forge, by the Purse: Arm sets gems, tempers and sockets the party's best pieces; Build fuses gems;
   Save leaves it be. It keeps a reserve of gold for draughts and repairs. */
export function stewardForge(g){
  const F = fixForge(g), purse = (g.charter || {}).purse || 'Arm'; if (!tierOf(g)) return;
  const reserve = Math.max(200, masterWage(g)*(2 + 2*fixForge(g).masters.length));
  // gems first: fill free sockets on worn gear
  if (purse !== 'Save') for (const [n, h] of Object.entries(g.heroes)) for (const s of SLOTS){ const it = h.gear[s]; while (it && (it.sockets || []).includes(null)){ const q = bestGemFor(g, h.cls); if (!q) break; setGem(g, it, q); } }
  if (purse !== 'Save') for (const q of g.gems.slice()){ if (F.queue.length >= 3) break; if (q.t < 2 && g.gems.includes(q) && !whyNotNew(g, 'fuse', {gem: q}) && g.gold > reserve) order(g, 'fuse', null, {gem: q, by: 'steward'}); }
  if (purse !== 'Arm' || !smithSpeed(g)) return;
  const away = outNow(g), cands = [];
  for (const [n, h] of Object.entries(g.heroes)){ if (away.has(n)) continue; for (const s of SLOTS){ const it = h.gear[s]; if (it && it.rar !== 'com') cands.push({n, h, it, v: score(it, h.cls)}); } }
  cands.sort((a, b) => b.v - a.v);
  for (const c of cands){ if (F.queue.length >= 3) break;
    for (const kind of ['socket', 'temper']){ const cost = costOf(g, kind, c.it); if (g.gold - cost.gold < reserve) continue;
      if (kind === 'socket' && !g.gems.length) continue;
      if (!whyNot(g, kind, c.it, c.n)){ order(g, kind, c.it, {who: c.n, by: 'steward'}); break; } } }
}

/* gems the party carried home */
export function addGems(g, list){ const F = fixForge(g); for (const q of list || []) g.gems.push(Object.assign({id: 'g' + (F.n++)}, q)); }

function feed(g, text, good){ if (g.realm) g.realm.feed.push({day: dayNo(g), text, good: !!good}); note(g, text); }
function note(g, text){ g.notes = g.notes || []; g.notes.push({t: Date.now(), text}); if (g.notes.length > 20) g.notes.shift(); }
