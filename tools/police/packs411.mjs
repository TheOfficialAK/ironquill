// the Steward's packing list (15 Dec, the user: "i also want a rework of the dungeon items we bring in, seems still random
// and useless stuff to have around"; his gear rule, 14 Dec: "it's either better or it's not ... if not worth the scrap, sell"):
//   data  packed by the place and the party (sim/itemuse.js packPlan): no torches without dark going, no rope without a
//         crossing, no remedies without venom or rot, few bandages beside a healer, mana for each spell-user and each
//         lieutenant; every packed kind has its reason; a find goes to what is shortest (findFor), none when nothing is
//   sim   real contracts: the list made and said, every kind on it with a reason, nothing packed the place does not call
//         for, finds only of kinds on the list (the rest sold), never more old scrolls than floors ahead
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export async function data(){
  const out = [], err = (t, w) => out.push(F('error', 'logic', t, w || 'src/sim/itemuse.js packPlan'));
  const IU = await imp('src/sim/itemuse.js'), MN = await imp('src/sim/monsters.js'), FAM = MN.FAMILIES;
  const party = [{cls: 'paladin'}, {cls: 'ranger'}, {cls: 'mage'}, {cls: 'berserker'}, {cls: 'cleric'}], plain = {floors: 4, party, fams: FAM, roster: [{fam: 'beast', el: 'physical'}]};
  const A = IU.packPlan(plain), n = A.n;
  if (n.torch) err(`${n.torch} torches packed for a dungeon with no dark going.`);
  if (n.rope) err(`${n.rope} rope packed where no crossing can be met.`);
  if (n.antidote) err(`${n.antidote} remedies packed with no venom or rot ahead.`);
  if (!(n.bandage <= 3)) err(`${n.bandage} bandages packed beside a cleric and a paladin: only a few are ever used.`);
  for (const k of Object.keys(n)) if (n[k] > 0 && !A.why[k]) err(`${k} is packed with no reason given.`);
  const B = IU.packPlan(Object.assign({}, plain, {darkFloors: 2, cross: true, roster: [{fam: 'brood', el: 'poison'}, {fam: 'brood', el: 'poison'}, {fam: 'brood', el: 'poison'}], final: 'boss', lts: 3})).n;
  if (!(B.torch >= 3)) err('Two dark floors and too few torches.');
  if (!(B.rope >= 1)) err('A crossing ahead and no rope.');
  if (!(B.antidote >= 5)) err('Heavy venom and the Bone Warden\'s rot, and too few remedies.');
  if (!(B.pot_mp >= n.pot_mp + 3)) err('Three lieutenants and no more mana than none.');
  const solo = IU.packPlan(Object.assign({}, plain, {party: [{cls: 'knight'}, {cls: 'ranger'}, {cls: 'rogue'}, {cls: 'berserker'}, {cls: 'knight'}]})).n;
  if (!(solo.bandage > n.bandage && solo.pot_hp > n.pot_hp)) err('A party with no healer packs no more bandages and draughts than one with.');
  if (solo.pot_mp) err('A party with no spell-user packs mana draughts.');
  const run = {plan: {pot_hp: 10, bread: 10, bandage: 2}, supplies: {pot_hp: 9, bread: 4, bandage: 2}};
  if (IU.findFor(run) !== 'bread') err(`A find goes to ${IU.findFor(run)}, not the bread the party is shortest of.`, 'src/sim/itemuse.js findFor');
  run.supplies.bread = 10; run.supplies.pot_hp = 10; if (IU.findFor(run) !== null) err('A find goes into packs that are full: it should be sold.', 'src/sim/itemuse.js findFor');
  for (const k of ['pot_hp', 'pot_mp', 'bandage', 'bread', 'torch', 'rope', 'antidote', 'bomb', 'scroll']) if (!(IU.SELL[k] > 0)) err(`A spare ${k} has no price.`, 'src/sim/itemuse.js SELL');
  if (!out.length) out.push(F('info', 'logic', 'The Steward\'s list: packed by the place and the party, each with its reason; finds to what is short, the rest sold.', 'tools/police/packs411.mjs'));
  return out; }
export async function sim(){
  const out = [], err = t => out.push(F('error', 'logic', t, 'src/sim/run.js')), RO = await imp('tools/realopts.mjs'), R = await imp('src/sim/run.js');
  let n = 0, finds = 0, sold = 0; const kinds = new Set();
  for (const [gr, seed] of [[2, 13], [4, 29]]){ const L = RO.gradeSites(gr), site = L[seed % L.length], o = RO.realOpts(site, seed*7919 + gr);
    const party = [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const run = R.newRun(Object.assign({}, o, {seed: seed*7919 + gr, party}));
    if (!run.plan) { err(`A Grade ${gr} contract was not packed by the Steward's list.`); continue; }
    if (!run.log.some(l => /^The Steward packed /.test(l.text))) err('The packing is not told at the start.');
    for (const [k, v] of Object.entries(run.plan)) if (k !== 'casters' && v > 0 && !(run.packWhy || {})[k]) err(`${k} packed with no reason (Grade ${gr}).`);
    while (!run.result && run.t < 12000){ R.step(run);
      for (const e of run.events) if (e.type === 'supply'){ if (e.k === 'scroll') continue; finds++; kinds.add(e.k); if (!(run.plan[e.k] > 0)) err(`A ${e.k} found and kept that the list does not call for (Grade ${gr}).`); }
      if ((run.supplies.scroll || 0) > run.floors - run.floorIdx) err(`More old scrolls kept than floors ahead (Grade ${gr}, floor ${run.floorIdx + 1}).`); }
    sold += Object.values(run.sold || {}).reduce((a, b) => a + b, 0); n++; }
  if (!out.length) out.push(F('info', 'logic', `The Steward's list: ${n} real contracts, ${finds} finds kept (${[...kinds].join(', ') || 'none'}), ${sold} spares sold.`, 'tools/police/packs411.mjs'));
  return out; }
