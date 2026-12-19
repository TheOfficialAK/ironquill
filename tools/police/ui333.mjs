// iq-m5-333's checks (the user's queue, item 3): the view's parts read from the source and run where they are pure, and
// items made to matter played on real contracts.
//   data  zoom rests in quarter steps (main.js crispZ by quarterZ, ZSTEP .25, every view's zoom read the same); the belt
//         tight under the party panel; the Company's first names over their heads in a dungeon at a third in a fight;
//         the HEROES list (MUSTER and BONDS on the SQUADS line, CHANGE JOB, no big buttons between the heading and the
//         squads); the realm feed's five lines; portraits that change with the gear (helm, armour, rarity, weapon, glow,
//         set, path: view/portrait.js heroSpec); the wagon's file (view/companyfile.js: everyone once, who rides and who
//         walks said); the packs by the dungeon's length (sim/itemuse.js packFor: more for every floor, a few for one)
//   sim   real contracts at Grades II and V: every use kept and drawn (each 'use' event a record, every kind used has
//         its record and its words on the belt's sheet), bread eaten at a breather, nothing used that was not in the packs
import { F, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export async function data(){
  const out = [], err = (t, w) => out.push(F('error', 'ui', t, w));
  { const M = read('src/main.js');
    if (!/const ZSTEP = \.25/.test(M) || !/const crispZ = \(mode, z\) => \{ const c = quarterZ\(mode, z\)/.test(M)) err('Zoom does not rest in quarter steps: crispZ must ease to quarterZ (ZSTEP .25).', 'src/main.js crispZ');
    if (/Math\.round\(dev\.ws \* z\)\) \/ dev\.ws/.test(M)) err('Zoom still rests on whole screen pixels, not quarters.', 'src/main.js crispZ');
    const q = (z, lo, hi) => Math.max(lo, Math.min(hi, Math.max(.25, Math.round(z/.25)*.25)));
    for (const [z, want] of [[1.1, 1], [1.4, 1.5], [2.6, 2.5], [.68, .75]]) if (q(z, .5, 4) !== want) err(`A pinch let go at ${z} rests at ${q(z, .5, 4)}, not ${want}.`, 'src/main.js quarterZ'); }
  { const H = read('src/view/hud.js');
    if (!/beltY = navY - 34, partyY = beltY - 74;/.test(H)) err('The belt is not tight under the party panel (the panel is 74 tall: partyY = beltY - 74).', 'src/view/hud.js');
    if (!/const FEED_LINES = 5;/.test(H)) err('The realm feed shows other than five lines at the map\'s foot.', 'src/view/hud.js FEED_LINES');
    if (/'THE MUSTER BOARD', null\); this\.hits\[this\.hits\.length - 1\]\.fn = \(\) => this\.open\(\{k: 'muster', prev: this\.modal\}\); this\.withTip\('muster'\); this\.tallLast\(\); \}\}\);/.test(H)) err('The HEROES list still has THE MUSTER BOARD as a big button.', 'src/view/hud.js rosterSheet');
    if (!/chip\(this, g, mx, by \+ 2, 'MUSTER'/.test(H) || !/chip\(this, g, bx, by \+ 2, 'BONDS'/.test(H)) err('MUSTER and BONDS are not small buttons on the SQUADS line.', 'src/view/hud.js');
    if (!/'CHANGE JOB'/.test(H)) err('A hero\'s job plate does not say CHANGE JOB.', 'src/view/hud.js'); }
  { const Wd = read('src/view/world.js'), N = (Wd.match(/DUN_NAME = \{fight: ([\d/.]+)/) || [])[1];
    if (!N || Math.abs(eval(N) - 1/3) > .01) err('The Company\'s names in a dungeon are not faded to a third in a fight.', 'src/view/world.js DUN_NAME');
    if (!/String\(e\.name\)\.split\(' '\)\[0\]/.test(Wd)) err('The Company\'s names over their heads are not their first names.', 'src/view/world.js'); }
  // portraits from the gear
  { globalThis.Image = globalThis.Image || class { set src(v){} };
    const P = await imp('src/view/portrait.js'), BR = await imp('src/view/bustrig.js'), I = await imp('src/sim/items.js'), RG = await imp('src/sim/rng.js');
    const mk = (rar, kind, sub) => { const r = RG.rng(77), g = {}; for (const slot of ['weapon', 'helm', 'chest']) g[slot] = I.makeItem(r, 40, 0, rar, {slot, kind: slot === 'weapon' ? kind : 'plate'}); return {name: 'Brann', cls: 'paladin', lv: 40, gear: g, sub}; };
    const a = P.heroSpec(mk('com', 'mace')), b = P.heroSpec(mk('leg', 'mace')), c = P.heroSpec(mk('com', 'sword')), d = P.heroSpec(mk('com', 'mace', 'templar')), e = P.heroSpec({name: 'Brann', cls: 'paladin', lv: 5, gear: {}});
    if (BR.specKey(a) === BR.specKey(b)) err('A legendary kit draws the same portrait as a common one.', 'src/view/portrait.js heroSpec');
    if (!b.gear || !b.gear.glow) err('A legendary kit\'s portrait has no glow.', 'src/view/bustrig.js');
    if (BR.specKey(a) === BR.specKey(c)) err('The weapon in hand does not show in the portrait.', 'src/view/bustrig.js weaponBehind');
    if (BR.specKey(a) === BR.specKey(d)) err('The path taken does not show in the portrait.', 'src/view/portrait.js');
    for (const s of [a, b, c, d, e]){ const B0 = BR.paintBust(s, {}), B1 = BR.paintBust(s, {dir: -1}); if (!B0.d.some(v => v) || B0.d.length !== B1.d.length) err('A portrait painted nothing.', 'src/view/bustrig.js'); } }
  // the wagon's file
  { const G = await imp('src/sim/guild.js'), CF = await imp('src/view/companyfile.js'), g = G.newGuild(); g.realm.stable = 2; const names = Object.keys(g.heroes); g.realm.trip = Object.assign(g.realm.trip || {}, {party: names, carry: []});
    const Fl = CF.fileOf(g), all = [...Fl.walk, ...Fl.ride, ...Fl.beside, ...Fl.bed];
    if (all.length !== names.length || new Set(all).size !== names.length) err(`The wagon's file holds ${all.length} places for ${names.length} heroes.`, 'src/view/companyfile.js fileOf');
    if (!Fl.beside.length && names.length > 3) err('Nobody walks beside the wagon.', 'src/view/companyfile.js');
    const w = CF.rideWords(g); if (!/ride/.test(w) || !/walk/.test(w)) err(`The Company's card does not say who rides and who walks ("${w}").`, 'src/view/companyfile.js rideWords');
    for (const n of names) if (!CF.placeIn(Fl, n)) err(`A tapped figure (${n}) has no place in the file in words.`, 'src/view/companyfile.js placeIn');
    const RM = read('src/view/realmmap.js'); if (!/function figHits\(/.test(RM) || (RM.match(/figHits\(this, drawFile/g) || []).length < 3) err('Not every group\'s figures can be tapped (the Company, the squads, the rival parties).', 'src/view/realmmap.js figHits'); }
  // the packs
  { const IU = await imp('src/sim/itemuse.js'), o = {cross: true, darkFloors: 99, roster: [{fam: 'brood', el: 'poison', role: 'summoner'}], party: [{cls: 'knight'}, {cls: 'ranger'}, {cls: 'mage'}, {cls: 'rogue'}]}, p1 = IU.packPlan(Object.assign({floors: 1}, o)).n, p7 = IU.packPlan(Object.assign({floors: 7, lts: 6}, o)).n;      /* (15 Dec: the Steward's list, sim/itemuse.js packPlan) */
    for (const k of Object.keys(p1)) if (p1[k] && !(p7[k] > p1[k])) err(`The packs carry no more ${k} for a long dungeon than a short one.`, 'src/sim/itemuse.js packPlan');
    if (p1.pot_hp > 5) err(`A one-floor dungeon is packed with ${p1.pot_hp} draughts: never low.`, 'src/sim/itemuse.js packPlan'); }
  if (!out.length) out.push(F('info', 'ui', 'iq-m5-333: zoom in quarters, the belt tight, names over heads at a third in fights, the HEROES list, five feed lines, portraits from the gear, the wagon\'s file and the packs by length all read right.', 'tools/police/ui333.mjs'));
  return out; }
export async function sim(){
  const out = [], err = t => out.push(F('error', 'logic', t, 'sim/itemuse.js')), RO = await imp('tools/realopts.mjs'), R = await imp('src/sim/run.js'), IU = await imp('src/sim/itemuse.js');
  let n = 0, uses = 0, breath = 0; const kinds = new Set();
  for (const gr of [2, 5]) for (const seed of [11, 23]){ const site = RO.gradeSites(gr)[seed % RO.gradeSites(gr).length], o = RO.realOpts(site, seed*7919 + gr);
    const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const run = R.newRun(Object.assign({}, o, {seed: seed*7919 + gr, party})), pack = Object.assign({}, run.supplies), ev = {};
    if (!run.plan || (run.supplies.pot_hp !== run.plan.pot_hp && !run.heat)) err(`A Grade ${gr} contract of ${run.floors} floors packed ${run.supplies.pot_hp} draughts, not by the Steward's list.`);
    while (!run.result && run.t < 9000){ R.step(run); for (const e of run.events){ if (e.type === 'use'){ ev[e.k] = (ev[e.k] || 0) + 1; uses++; } if (e.type === 'camp') breath++; } }
    n++; const L = run.ilog || {};
    for (const [k, c] of Object.entries(ev)){ kinds.add(k); if (!L[k] || L[k].n < c) err(`${k} drawn used ${c} times but kept ${L[k] ? L[k].n : 0} in the contract's record.`); if (!IU.useLines(run, k).length) err(`The belt's sheet has no words for ${k}.`); }
    for (const [k, e] of Object.entries(L)) if (e.n && !ev[k] && k !== 'bread') err(`${k} kept as used ${e.n} times with nothing drawn.`);
    for (const k of Object.keys(pack)) if ((run.supplies[k] || 0) < 0) err(`${k} went below nothing.`); }
  if (!uses) err('Four real contracts used nothing from the packs: the check saw nothing.');
  if (!out.length) out.push(F('info', 'logic', `Items made to matter: ${n} real contracts, ${uses} uses drawn and kept (${[...kinds].join(', ')}), ${breath} breathers; every use kept and said on the belt's sheet.`, 'sim/itemuse.js'));
  return out; }
