// Checks for the gear rules of 433 (the user, 25 Dec):
//   wear   WEAR IT on the item page: the act for a better and a worse piece alike, yours to undo, a reason where it cannot be done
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
