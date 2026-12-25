// Checks for the gear rules of 433 (the user, 25 Dec):
//   wear   WEAR IT on the item page: the act for a better and a worse piece alike, yours to undo, a reason where it cannot be done
//   kept   the guild's only copy of a set piece is never sold, salvaged, robbed for good or left behind away from the hall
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
  g.realm.trip.phase = 'delve'; g.realm.trip.site = 'palewatch'; if (GE.gearSpot(g, who) === 'dungeon') why('Inside a dungeon', /out of the dungeon/); g.realm.trip.phase = 'home';
  PK.fixPack(g).items.pop(); g.stash.push(it); why('In the stash, the hero away', /back at the hall/);
  it.keepFor = other; why('Kept for someone else', /Kept for/); delete it.keepFor; h.lv = 1; it.power = 900; why('Level too low', /from level/); h.lv = 100; g.stash.pop(); why('Not the guild\'s yet', /stash or the pack/);
  if (!out.length) out.push(F('info', NAME, 'WEAR IT for a better and a worse piece, from the stash and the pack, your choice until you allow upgrades, a reason in a line where it cannot be done.', 'src/view/cardacts.js'));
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
