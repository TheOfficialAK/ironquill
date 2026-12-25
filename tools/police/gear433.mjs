// Checks for the gear rules of 433 (the user, 25 Dec):
//   wear   WEAR IT on the item page: the act for a better and a worse piece alike, yours to undo, a reason where it cannot be done
//   later  WEAR IT WHEN HOME: kept for them and put on when the two meet, off again as it was, ended by itself when it cannot happen
//   newer  something better that comes in after your choice takes its place, a piece or a set; what the guild had already does not
//   kept   the guild's only copy of a set piece is never sold, salvaged, robbed for good or left behind away from the hall
//   whole  a set made whole goes to its hero with the rider and on all at once, over a piece you chose only once a piece of the set comes in after
//   bags   what the Company needs out of a squad's bags comes home whatever the squads' share
// Each takes a hook the canaries break the rule with (tools/police/canaries.mjs).
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'gear rules 433';
const errs = () => { const out = []; return [out, (t, w) => out.push(F('error', NAME, t, w))]; };

async function guild(o = {}){ const G = await imp('src/sim/guild.js'), CP = await imp('src/sim/company.js'), S = await imp('src/sim/sets.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js');
  const now0 = Date.now; let g; Date.now = () => 1.7e12; try { g = G.newGuild(); } finally { Date.now = now0; }
  CP.fixCompany(g); S.fixSets(g); g.realm.rank = 'C'; g.gold = 1e6; g.stash = []; g.realm.couriers = null; const r = Rg.rng(4331);
  for (const n in g.heroes){ g.heroes[n].lv = o.lv || 30; g.heroes[n].gear = I.starterKit(r, g.heroes[n].cls, 12); }
  const who = g.company.members.find(n => g.heroes[n].cls === 'mage');
  return {g, who, h: g.heroes[who], mk: (id, p, lv) => Object.assign(I.makeSetPiece(Rg.rng(Rg.hashSeed('g433', id, p)), lv || o.lv || 30, 0, id, p), {uid: 'i' + (g.nextItem++)}),
    at: (phase, place) => { g.realm.trip = {phase, kind: 'move', from: 'hall', place, dest: place, party: g.company.members.slice(), carry: [], start: g.clock, end: g.clock + 3600, path: [[0, 0], [1, 1]], legs: null, events: [], mods: {}}; }}; }
const setOn = (h, id) => Object.values(h.gear).filter(it => it && it.set && it.set.id === id).length;

export async function wear(o = {}){ const [out, err] = errs(); if (!globalThis.Image) globalThis.Image = class {};      // (the page's buttons are view code: no picture is drawn here)
  const CA = await imp('src/view/cardacts.js'), V = await imp('src/sim/verdict.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), PK = await imp('src/sim/pack.js'), GE = await imp('src/sim/gear.js');
  const bow = (g, lv) => Object.assign(I.makeItem(Rg.rng(8), lv, 1, 'rar', {slot: 'weapon', kind: I.KIT.mage.weapon[0]}), {uid: 'i' + (g.nextItem++)}), acts = (g, it, who) => CA.cardActs({}, g, it, V.gearVerdict(g, it), {who, slot: 'weapon'}).filter(a => !(o.betterOnly && a.label === 'WEAR IT' && it.power < g.heroes[who].gear.weapon.power));
  for (const [word, lv] of [['better', 28], ['worse', 4]]){ const {g, who, h} = await guild(), it = bow(g, lv); g.stash.push(it); const old = h.gear.weapon, a = acts(g, it, who).find(q => q.label === 'WEAR IT');
    if (!a){ err(`No WEAR IT for a ${word} piece in the stash with ${who} at the hall.`, 'src/view/cardacts.js cardActs'); continue; }
    a.fn(); if (h.gear.weapon !== it || !it.pinned || !g.stash.some(q => q.uid === old.uid) || g.stash.includes(it)) err(`WEAR IT did not put the ${word} piece on ${who} as your choice, the old one back in the stash.`, 'src/view/cardacts.js cardActs');
    const u = acts(g, it, who).find(q => q.label === 'ALLOW UPGRADES'); if (!u) err('A piece you chose has no ALLOW UPGRADES on its page.', 'src/view/cardacts.js cardActs'); else { u.fn(); if (it.pinned) err('ALLOW UPGRADES left the piece as your choice.', 'src/sim/gear.js allowUpgrades'); } }
  // in the Company's pack, on the road; and why not, in a line, where it cannot be done
  const {g, who, h, at} = await guild(), it = bow(g, 4), other = g.company.members.find(n => n !== who); at('home', 'town'); PK.fixPack(g).items.push(it); if (CA.wearWhy(g, who, 'weapon', it)) err(`A piece in the pack cannot be put on in a town: ${CA.wearWhy(g, who, 'weapon', it)}`, 'src/view/cardacts.js wearWhy');
  const why = (word, re) => { const w = CA.wearWhy(g, who, 'weapon', it); if (!w || !re.test(w)) err(`${word}: the page says "${w}".`, 'src/view/cardacts.js wearWhy'); if (acts(g, it, who).some(q => q.label === 'WEAR IT')) err(`${word}: WEAR IT shows though it cannot be done.`, 'src/view/cardacts.js cardActs'); };
  g.realm.trip.phase = 'delve'; g.realm.trip.site = 'palewatch'; if (GE.gearSpot(g, who) === 'dungeon') why('Inside a dungeon', /in the dungeon/); g.realm.trip.phase = 'home';
  PK.fixPack(g).items.pop(); g.stash.push(it); why('In the stash, the hero away', /away from the hall/);
  it.keepFor = other; why('Kept for someone else', /Kept for/); delete it.keepFor; h.lv = 1; it.power = 900; why('Level too low', /from level/); h.lv = 100; g.stash.pop(); why('Not the guild\'s yet', /stash or the pack/);
  if (!out.length) out.push(F('info', NAME, 'WEAR IT for a better and a worse piece, from the stash and the pack, your choice until you allow upgrades, a reason in a line where it cannot be done.', 'src/view/cardacts.js'));
  return out; }

export async function later(o = {}){ const [out, err] = errs(); if (!globalThis.Image) globalThis.Image = class {};
  const CA = await imp('src/view/cardacts.js'), V = await imp('src/sim/verdict.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), PK = await imp('src/sim/pack.js'), GE = await imp('src/sim/gear.js'), CO = await imp('src/sim/couriers.js'), G = await imp('src/sim/guild.js'), DI = await imp('src/sim/dismiss.js');
  const staff = (g, lv, k) => Object.assign(I.makeItem(Rg.rng(k || 8), lv, 1, 'rar', {slot: 'weapon', kind: I.KIT.mage.weapon[0]}), {uid: 'i' + (g.nextItem++)}), ON = /^WEAR IT (WHEN HOME|ONCE OUT|AT CAMP)$/, OFF = 'DON\'T WEAR IT';
  const act = (g, it, who, re) => CA.cardActs({}, g, it, V.gearVerdict(g, it), {who, slot: 'weapon'}).find(a => re.test ? re.test(a.label) : a.label === re), said = (g, re) => g.realm.feed.some(f => re.test(f.text)), W = 'src/sim/gear.js wearOrders';
  const away = async (lv, k) => { const q = await guild(), it = staff(q.g, lv, k); q.g.stash.push(it); q.at('home', 'town'); return {...q, it}; };
  // on, off, on: a better and a worse piece alike; off leaves the save as it was, a piece kept for them before stays kept
  for (const [word, lv, keep] of [['better', 28, null], ['worse', 4, null], ['kept', 28, 'you'], ['prize', 28, 'prize']]){ const {g, who, it} = await away(lv); if (keep){ it.keepFor = who; if (keep === 'you') it.keepBy = 'you'; }
    const flat = () => JSON.stringify([g.stash.map(q => Object.entries(q).sort()), g.wearOrders || null, g.heroes[who].gear]), was = flat(), a = act(g, it, who, ON); if (!a){ err(`No WEAR IT WHEN HOME for a ${word} piece while ${who} is away.`, 'src/view/cardacts.js cardActs'); continue; }
    a.fn(); if (!GE.ordered(g, it) || GE.orderFor(g, who, 'weapon') !== it) err(`WEAR IT WHEN HOME did not order the ${word} piece onto ${who}.`, W); if (!/will wear it once back at the hall/.test(GE.orderLine(g, it))) err(`The order reads "${GE.orderLine(g, it)}".`, 'src/sim/gear.js orderLine');
    const b = act(g, it, who, OFF); if (!b){ err('An order has no way to be called off on its card.', 'src/view/cardacts.js cardActs'); continue; } b.fn(); if (flat() !== was) err(`On then off, the ${word} piece is not as it was.`, 'src/sim/gear.js cancelWear'); }
  // carried out at the hall, a worse piece too, whatever the GEAR switch says; the Steward neither sells it nor hands it on
  for (const mode of ['all', 'none']){ const {g, who, h, it, at} = await away(4); (g.charter || (g.charter = {})).fitGear = mode; GE.orderWear(g, who, 'weapon', it); if (o.lost) delete g.wearOrders;
    g.heroes.Hand = {cls: 'mage', lv: 30, traits: [], gear: {}, duty: 'party', perks: [], xp: 0, mood: 0}; G.stewardEquip(g); if (G.clearStash) G.clearStash(g); if (!o.lost && !g.stash.includes(it)) err('The Steward sold, scrapped or handed on a piece you ordered onto a hero.', 'src/sim/gearfirst.js keepWhy');
    g.realm.trip = {phase: 'home', place: 'hall', party: [], carry: [], mods: {}, events: []}; CO.couriersHour(g); if (h.gear.weapon !== it || !it.pinned || it.keepFor || it.wearOn || g.wearOrders) err(`${who} came home and did not put on the piece ordered (GEAR ${mode}).`, W); else if (!said(g, /as you ordered/)) err('Nothing in the feed when an order is carried out.', W); }
  // from the pack once out of the dungeon; the rider brings a piece on the hall's shelf and it goes on
  { const {g, who, h, at} = await guild(), it = staff(g, 4); at('home', 'town'); PK.fixPack(g).items.push(Object.assign(it, {got: {at: 0, where: 'town', how: 'found'}})); g.realm.trip.phase = 'delve'; g.realm.trip.site = 'palewatch'; GE.orderWear(g, who, 'weapon', it); CO.couriersHour(g);
    if (h.gear.weapon === it) err('An order was carried out inside a dungeon.', W); g.realm.trip.phase = 'home'; CO.couriersHour(g); if (h.gear.weapon !== it) err('Out of the dungeon the piece ordered from the pack did not go on.', W); }
  { const {g, who, h, it, at} = await away(28); at('out', 'town'); GE.orderWear(g, who, 'weapon', it); CO.couriersHour(g); const c = ((g.realm.couriers || {}).list || []).find(q => q.kind === 'rider'); if (c){ if (!GE.orderFor(g, who, 'weapon')) err('An order is lost to sight while the rider carries the piece.', 'src/sim/gear.js orderFor'); g.clock = c.end + 1; g.realm.trip.phase = 'home'; g.realm.trip.place = c.place; CO.couriersHour(g); if (h.gear.weapon.uid !== it.uid || !h.gear.weapon.pinned) err('The rider brought the piece you ordered and it did not go on as your choice.', 'src/sim/couriers.js riderAt'); } }
  // a second order takes the first one's place; the piece gone, the hero gone: it ends by itself, said in the feed
  { const {g, who, it} = await away(4), b = staff(g, 28, 9); g.stash.push(b); GE.orderWear(g, who, 'weapon', it); GE.orderWear(g, who, 'weapon', b); if (it.keepFor || it.wearOn || GE.orderFor(g, who, 'weapon') !== b || g.wearOrders.length !== 1) err('A second order for one slot did not take the first one\'s place.', 'src/sim/gear.js orderWear');
    g.stash.splice(g.stash.indexOf(b), 1); GE.wearOrders(g); if (g.wearOrders || !said(g, /is gone, so your order/)) err('An order for a piece that is gone hangs about.', 'src/sim/gear.js endOrders'); }
  { const {g, it, at} = await away(28); g.heroes.Hand = {cls: 'mage', lv: 30, traits: [], gear: {}, duty: 'party', perks: [], xp: 0, mood: 0}; g.realm.trip.phase = 'home'; it.keepFor = null; delete it.keepFor; it.wearOn = 'weapon'; it.keepFor = 'Hand'; it.keepBy = 'you'; g.wearOrders = [{who: 'Hand', slot: 'weapon', name: it.name}]; delete g.heroes.Hand; GE.wearOrders(g); if (g.wearOrders || it.wearOn || it.keepFor || !said(g, /has left the guild, so your order/)) err('An order for a hero who left hangs about.', 'src/sim/gear.js endOrders'); }
  if (!out.length) out.push(F('info', NAME, 'WEAR IT WHEN HOME: a better or a worse piece, on when the two meet, off again with nothing changed, ended by itself when it cannot happen.', 'src/sim/gear.js'));
  return out; }

export async function newer(o = {}){ const [out, err] = errs(), G = await imp('src/sim/guild.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), PK = await imp('src/sim/pack.js'), GE = await imp('src/sim/gear.js'), CO = await imp('src/sim/couriers.js'), W = 'src/sim/gear.js cameAfter';
  const staff = (g, lv, k) => Object.assign(I.makeItem(Rg.rng(k), lv, 1, 'rar', {slot: 'weapon', kind: I.KIT.mage.weapon[0]}), {uid: 'i' + (g.nextItem++)}), said = (g, re) => g.realm.feed.some(f => re.test(f.text));
  // a worse piece worn by choice, a better one lying there already: nothing swaps back; a better find later goes on, said in the feed
  for (const [word, old] of [['', false], [' in an old save', true]]){ const {g, who, h} = await guild(), was = h.gear.weapon, bad = staff(g, 4, 3), had = staff(g, 20, 5); g.stash.push(bad, had); GE.wearPiece(g, who, 'weapon', bad); if (old){ bad.pinned = true; G.stewardEquip(g); if (h.gear.weapon !== bad) err('A choice in an old save was undone at once.', W); GE.fillChoices(g); }
    if (o.frozen) bad.pinned = []; G.stewardEquip(g); if (h.gear.weapon !== bad) err(`A piece the guild had when you chose${word}, ${h.gear.weapon === was ? 'the one just taken off' : 'a better one in the stash'}, went back on over your choice.`, W);
    const no = staff(g, 29, 9); (g.charter || (g.charter = {})).fitGear = 'none'; g.stash.push(no); G.stewardEquip(g); if (h.gear.weapon === no) err('With GEAR left to you a later find went on by itself.', 'src/sim/gear.js stewardMayFit');
    g.charter.fitGear = 'all'; G.stewardEquip(g); if (h.gear.weapon !== no || no.pinned) err(`A better piece that came in after your choice${word} did not take its place.`, 'src/sim/guild.js stewardEquip'); else if (!said(g, /which you had chosen/)) err('Nothing in the feed says what took your choice\'s place.', 'src/sim/gear.js choiceOver');
    if (bad.pinned || g.stash.some(q => q.pinned)) err('A piece taken off is still marked as chosen.', 'src/sim/gear.js choiceOver'); }
  // held for the Company while they are away, and out with the rider
  { const {g, who, h, at} = await guild(), bad = staff(g, 4, 3); g.stash.push(bad); GE.wearPiece(g, who, 'weapon', bad); if (o.frozen) bad.pinned = []; at('out', 'town'); CO.couriersHour(g); if (((g.realm.couriers || {}).list || []).some(c => c.kind === 'rider')) err('The rider set out with what you had passed over.', 'src/sim/gearfirst.js upFor');
    g.stash.push(staff(g, 28, 9)); CO.couriersHour(g); if (!((g.realm.couriers || {}).list || []).some(c => c.kind === 'rider')) err(`A later, better find is not sent out to ${who} over a chosen piece.`, 'src/sim/gearfirst.js upFor'); void h; }
  // an order still waiting: a better find on the road goes on and ends it; a piece better than what is worn but not than the order does not
  for (const [lv, ends] of [[29, true], [16, false]]){ const {g, who, h, at} = await guild(), it = staff(g, 22, 8), find = staff(g, lv, 9); g.stash.push(it); at('home', 'town'); GE.orderWear(g, who, 'weapon', it); PK.fixPack(g).items.push(Object.assign(find, {got: {at: 0, where: 'town', how: 'found'}})); CO.couriersHour(g); CO.couriersHour(g);
    if (h.gear.weapon !== find) err(`With an order waiting ${who} did not put on a better find.`, 'src/sim/pack.js better'); else if (ends === !!GE.orderFor(g, who, 'weapon')) err(ends ? 'An order for a piece worse than a later find hangs about.' : 'An order ended for a find that is no better than the piece ordered.', 'src/sim/gear.js endOrders'); else if (ends && (it.keepFor || !said(g, /your order to wear that ends/))) err('An order ended by a better find left its mark, or said nothing.', 'src/sim/gear.js endOrders'); }
  // a whole set: made whole by a piece that came in later, over a choice; one that lay there whole already, not
  for (const late of [true, false]){ const {g, who, h, mk} = await guild(), bad = staff(g, 4, 3), n = 4, slots = [0, 1, 2, 3].map(p => mk('fen', p)), sl = slots[0].slot === 'ring' ? 'ring' : slots[0].slot, pin = I.starterKit(Rg.rng(2), 'mage', 6)[sl]; for (const m in g.heroes) if (m !== who) delete g.heroes[m]; g.company.members = [who]; g.stash.push(bad, ...slots.slice(late ? 1 : 0)); if (pin){ h.gear[sl] = pin; GE.allowUpgrades(g, who, sl, false); } else { GE.wearPiece(g, who, 'weapon', bad); }
    if (o.frozen && pin) pin.pinned = []; if (late) g.stash.push(slots[0]); G.stewardEquip(g); const on = setOn(h, 'fen'); if (late ? on !== n : on >= n) err(late ? 'A set made whole after your choice did not go on.' : 'A set the guild had whole when you chose went on over your choice.', 'src/sim/guild.js setPlanFor'); }
  if (!out.length) out.push(F('info', NAME, 'A better piece or set that comes in later takes the place of a choice or an order, said in the feed; what the guild had already never does.', 'src/sim/gear.js'));
  return out; }

export async function kept(o = {}){ const [out, err] = errs(), PK = await imp('src/sim/pack.js'), SD = await imp('src/sim/setdata.js'), S = await imp('src/sim/sets.js'), G = await imp('src/sim/guild.js'), W = await imp('src/sim/world.js');
  const epi = SD.SET_IDS.find(id => SD.SETS[id].rar === 'epi'), strip = it => { if (o.plain) delete it.set; return it; };
  if (!epi){ err('No epic set to test with.', 'src/sim/setdata.js'); return out; }
  // an epic set piece nobody gains by, in a market town: never sold
  { const {g, mk, at, h} = await guild({lv: 40}); at('home', 'town'); for (const n in g.heroes) g.heroes[n].gear = {}; const it = strip(mk(epi, 0, 1)), L = PK.fixPack(g).items; it.got = {at: 0, where: 'town', how: 'found'}; L.push(it);
    const real = (await imp('src/sim/items.js')).starterKit, Rg = await imp('src/sim/rng.js'); for (const n in g.heroes) g.heroes[n].gear = real(Rg.rng(3), g.heroes[n].cls, 40);
    PK.sellUseless(g, 'town'); if (!PK.fixPack(g).items.includes(it)) err('The guild\'s only copy of an epic set piece was sold from the Company\'s pack in a market town.', 'src/sim/pack.js sellUseless'); }
  // a pack past its load with no gold for a carrier: the set piece stays, the load still settles
  { const {g, mk, at} = await guild({lv: 40}); at('out', 'saltmere'); g.gold = 0; const P = PK.fixPack(g), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), r = Rg.rng(5), cap = PK.packCap(g).gear;
    for (const n in g.heroes) g.heroes[n].gear = I.starterKit(r, g.heroes[n].cls, 40);
    const sets = [0, 1, 2].map(p => strip(mk(epi, p, 1))); for (const it of sets) P.items.push(Object.assign(it, {got: {at: 0, where: 'town', how: 'found'}}));
    for (let i = 0; i < cap; i++) P.items.push(Object.assign(I.makeItem(r, 5, 1, 'com', {slot: 'chest'}), {uid: 'j' + i, got: {at: 0, where: 'town', how: 'found'}}));
    PK.fitPack(g); if (sets.some(it => !P.items.includes(it))) err('With no gold for a carrier a set piece was salvaged on the road.', 'src/sim/pack.js fitPack');
    if (P.items.length > cap) err(`A pack with set pieces in it does not settle: ${P.items.length} of ${cap}.`, 'src/sim/pack.js fitPack'); }
  // it counts among what is never lost for good (a fall back, a rescue, robbers, the market)
  { const {mk} = await guild(); if (!G.BIG_FIND(strip(mk(epi, 0)))) err('An epic set piece is not among the pieces never sold or lost for good.', 'src/sim/run.js BIG_PIECE'); }
  { const {g, mk} = await guild(); const a = strip(mk(epi, 0)); if (!S.shortOf(g, a)) err('A set piece the guild has none of is not missed.', 'src/sim/sets.js shortOf'); g.stash.push(a, mk(epi, 0), mk(epi, 0), mk(epi, 0), mk(epi, 0), mk(epi, 0), mk(epi, 0)); if (S.shortOf(g, a)) err('A set piece the guild has seven of is still missed.', 'src/sim/sets.js shortOf'); }
  if (!out.length) out.push(F('info', NAME, 'The guild\'s only copy of a set piece is never sold, salvaged on the road or lost for good; a full pack still settles.', 'src/sim/pack.js'));
  return out; }

export async function whole(o = {}){ const [out, err] = errs(), CO = await imp('src/sim/couriers.js'), PK = await imp('src/sim/pack.js'), GF = await imp('src/sim/gearfirst.js'), G = await imp('src/sim/guild.js'), CA = await imp('src/sim/camps.js');
  const land = (g, c) => { g.clock = c.end + 1; g.realm.trip = Object.assign(g.realm.trip, {phase: 'home', place: c.place}); if (o.single) for (const it of c.cargo.items) delete it.set; CO.couriersHour(g); };
  const rider = g => ((g.realm.couriers || {}).list || []).find(c => c.kind === 'rider');
  const N = 4;
  // all of it in the stash: one parcel, on at once
  { const {g, who, h, mk, at} = await guild(); at('out', 'town'); for (let p = 0; p < N; p++) g.stash.push(mk('fen', p)); CO.couriersHour(g); const c = rider(g);
    if (!c || c.cargo.items.filter(it => it.set).length !== N) err(`A whole set waiting in the stash for ${who} went out as ${c ? c.cargo.items.length : 0} of its ${N} pieces.`, 'src/sim/couriers.js riderHour');
    else { const uids = c.cargo.items.map(it => it.uid); land(g, c); if (setOn(h, 'fen') !== N) err(`The rider brought a whole set and ${who} wears ${setOn(h, 'fen')} of ${N}.`, 'src/sim/couriers.js riderAt');
      const all = [...g.stash, ...PK.fixPack(g).items, ...Object.values(g.heroes).flatMap(q => Object.values(q.gear).filter(Boolean))].map(it => it.uid); for (const u of uids) if (all.filter(x => x === u).length !== 1) err('A piece of the set was lost or doubled on its way.', 'src/sim/pack.js packSets');
      PK.refitPack(g); if (setOn(h, 'fen') !== N) err('The set just put on was broken up again at the next stop.', 'src/sim/pack.js refitPack'); } }
  // part of it in the Company's pack
  if (!o.single){ const {g, who, h, mk, at} = await guild(); at('out', 'town'); for (let p = 0; p < N; p++) p ? g.stash.push(mk('fen', p)) : PK.fixPack(g).items.push(Object.assign(mk('fen', p), {got: {at: 0, where: 'town', how: 'found'}}));
    const w0 = setOn(h, 'fen'); CO.couriersHour(g); const c = rider(g); if (!c || w0 + setOn(h, 'fen') + c.cargo.items.filter(it => it.set).length + PK.fixPack(g).items.filter(it => it.set).length < N) err('With one piece in the pack the rest of the set did not go out.', 'src/sim/gearfirst.js holdSets');
    else { land(g, c); if (setOn(h, 'fen') !== N) err(`A set split between the pack and the stash did not come together on ${who}.`, 'src/sim/pack.js packSets'); } }
  // never over a piece you chose; one piece short, nothing special; held from the hands at home
  { const {g, h, mk, at} = await guild(); at('out', 'town'); for (let p = 0; p < N; p++) g.stash.push(mk('fen', p)); for (const sl in h.gear) if (h.gear[sl]) h.gear[sl].pinned = true; if (GF.holdsOf(g).sets.size) err('A whole set was held for a hero whose gear you chose.', 'src/sim/gearfirst.js holdSets'); }
  { const {g, mk, at} = await guild(); at('out', 'town'); for (let p = 1; p < N; p++) g.stash.push(mk('fen', p)); if (GF.holdsOf(g).sets.size) err('A set with a piece missing was held as whole.', 'src/sim/gearfirst.js holdSets'); }
  { const {g, who, mk, at} = await guild(); at('out', 'town'); g.heroes.Hand = {cls: 'mage', lv: 30, traits: [], gear: {}, duty: 'party', perks: [], xp: 0, mood: 0}; for (let p = 0; p < N; p++) g.stash.push(mk('fen', p)); G.stewardEquip(g); if (g.stash.filter(it => it.set).length !== N) err(`A hand at the hall took a piece of the set held for ${who}.`, 'src/sim/guild.js stewardEquip'); }
  // the forward camp's carrier too, and the pieces wait at the camp for each other
  { const {g, who, h, mk, at} = await guild(); at('out', 'saltmere'); for (let p = 0; p < N; p++) g.stash.push(mk('fen', p));
    g.realm.camp = {id: 'camp:saltmere', place: 'saltmere', at: 0, last: 0, stash: [], daily: 1, setup: 1, paidDay: 0, msgDay: 0, pt: [0, 0], sup: 9}; CO.couriersHour(g); const c = rider(g);
    if (!c || c.by !== 'camp' || c.cargo.items.filter(it => it.set).length !== N) err('The forward camp\'s carrier did not take the whole set out.', 'src/sim/couriers.js campRiderHour');
    else { g.clock = c.end + 1; g.realm.trip.phase = 'delve'; g.realm.trip.site = 'palewatch'; CO.couriersHour(g); const K = g.realm.camp; if (K.stash.filter(it => it.set).length !== N) err('The set did not reach the camp\'s stash.', 'src/sim/couriers.js riderAt');
      else { if (CA.haulWaits(g)) err('A set waiting at the camp for its hero is on the list to go home.', 'src/sim/camps.js'); g.realm.trip.phase = 'home'; g.realm.trip.place = K.id; CA.basesHour(g); if (setOn(h, 'fen') !== N) err(`${who} rested at the camp and did not put the whole set on (${setOn(h, 'fen')} of ${N}).`, 'src/sim/camps.js campEquip'); } } }
  if (!out.length) out.push(F('info', NAME, 'A set made whole rides out as one, goes on as one, from the stash, the pack or the camp, over a piece you chose only once one of its pieces came in after.', 'src/sim/couriers.js'));
  return out; }

export async function bags(o = {}){ const [out, err] = errs(), G = await imp('src/sim/guild.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), {readFileSync} = await import('fs');
  const {g, who, h} = await guild(), staff = (lv, k) => Object.assign(I.makeItem(Rg.rng(k), lv, 1, 'epi', {slot: 'weapon', kind: I.KIT.mage.weapon[0]}), {uid: undefined}); h.gear.weapon = staff(10, 2); const good = staff(28, 3), poor = staff(4, 4), was = staff(29, 5);
  const run = {items: [good, poor, was], haul: [{old: was, it: staff(30, 6), hero: 'Hand0', slot: 'weapon'}]}, take = o.never ? new Set() : G.bagForCompany(g, run, []);
  if (!take.has(good)) err(`A staff in a squad's bags, better than what ${who} wears, does not come home for them.`, 'src/sim/guild.js bagForCompany');
  if (take.has(poor)) err('A staff nobody in the Company needs came home past the squads\' share.', 'src/sim/guild.js bagForCompany');
  if (take.has(was)) err('What a squad\'s hero wore before was taken as a find.', 'src/sim/guild.js bagForCompany');
  const best = Object.assign(structuredClone(good), {uid: 'st', power: Math.round(good.power*1.15), affixes: good.affixes.map(a => Object.assign({}, a, {v: a.v*1.1}))}); g.stash.push(best); if (!o.never && G.bagForCompany(g, run, []).has(good)) err('A find came home though the stash already holds a better one for that hero.', 'src/sim/guild.js bagForCompany');
  if (!/co\.has\(it\) \|\| shortOf\(g, it\) \|\| poolKeeps/.test(readFileSync(new URL('../../src/sim/guild.js', import.meta.url), 'utf8'))) err('The squads\' share is read before the Company\'s need.', 'src/sim/guild.js settle');
  if (!out.length) out.push(F('info', NAME, 'What the Company needs out of a squad\'s bags comes home whatever the squads\' share; the rest is shared as before, and what they wore stays theirs.', 'src/sim/guild.js'));
  return out; }
