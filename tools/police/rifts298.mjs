// Hollow Rifts (M6.5; the M6 design's 15A, the details of 15 Nov r1 A, r2 A, r3 A and B). The policing's pass:
//   data   the numbers as signed off (rank D, one open, two from rank A the second the hardest with four, a new one every
//          five to seven days, open about three, two conditions at D and C, three from B), the Rifts' own conditions
//          never on the Heat dial, every tip with a HOW and the handbook page, the talk bank's situation and the wall's
//          posts, the Charter's RIFTS switch, the new file in the offline shell, the map's art and the trophy's look
//   sim    guilds played for weeks at ranks D and A under each RIFTS word: Rifts open and close, never more than two,
//          never a quest's, the Company and squads clear some (and NEVER keeps everyone out), each clear gives one sure
//          piece of epic or better and a shard, nobody lost, no continuity break
//   determinism  the same guild plays the same Rifts twice
//   canary  three Rifts open, a Rift with five conditions and one open past its time must all be caught
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'Hollow Rifts (M6.5)', AT = 'src/sim/rifts.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const RF = await imp(AT), HT = await imp('src/sim/heat.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), TB = await imp('src/sim/talkbank.js'), WL = fs.readFileSync(new URL('../../src/sim/wall.js', import.meta.url), 'utf8');
  const R = RF.RIFT; if (R.rank !== 'D' || R.two !== 'A' || R.squads !== 'C' || R.open !== 3 || R.every[0] !== 5 || R.every[1] !== 7) err('The Rifts\' ranks or days are not as signed off (rank D, two from A, squads from C, a new one every five to seven days, open three).');
  if (RF.condsFor('D') !== 2 || RF.condsFor('C') !== 2 || RF.condsFor('B') !== 3 || RF.condsFor('A') !== 3 || RF.condsFor('A', true) !== 4 || RF.condsFor('B', true) !== 3) err('A Rift\'s conditions do not climb as signed off (two at D and C, three from B, four only in the hardest from A).');
  for (const k of Object.keys(HT.RIFT_OWN)) if (HT.ALL_MODS.includes(k)) err(`The Rifts' own condition ${k} is on the Heat dial.`, 'src/sim/heat.js');
  if (RF.riftsMode({}) !== 'steward') err('The Charter\'s RIFTS is not THE STEWARD\'S by default.');
  for (const [k, v] of Object.entries(RF.RIFT_TIPS)){ const t = TIP.tipOf(k); if (!t || !t.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); if (!v.forWhat) err(`The tip ${k} does not say what it is for.`); if (HB.pageFor(k) !== 'rifts') err(`The tip ${k} does not lead to the handbook page "Hollow Rifts".`, 'src/view/handbook.js'); }
  const P = HB.HANDBOOK.find(p => p.id === 'rifts'); if (!P) err('No handbook page for Hollow Rifts.', 'src/view/handbook.js'); else for (const k of ['what', 'you', 'guild', 'finish', 'where']) if (!P[k]) err(`The handbook page lacks its ${k}.`, 'src/view/handbook.js');
  const FE = Object.entries(TB.FEATURES).find(([, v]) => (v.topics || []).includes('rift')); if (!FE) err('The talk bank has no situation for the Rifts.', 'src/sim/talkbank.js');
  else for (const k of FE[1].wall || []) if (!new RegExp(`\\b${k}: \\[`).test(WL)) err(`The wall has no posts for ${k}.`, 'src/sim/wall.js');
  const HUD = fs.readFileSync(new URL('../../src/view/hud.js', import.meta.url), 'utf8'); if (!/'RIFTS'/.test(HUD)) err('The Charter has no RIFTS switch.', 'src/view/hud.js');
  const SW = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8'); if (!SW.includes(`'${AT}'`)) err(`${AT} is not in the offline shell.`, 'sw.js');
  const RA = fs.readFileSync(new URL('../../src/view/realmart.js', import.meta.url), 'utf8'); if (!/\n  rift\(\{/.test(RA)) err('The realm map has no art of its own for a Rift.', 'src/view/realmart.js');
  const TA = fs.readFileSync(new URL('../../src/view/trophyart.js', import.meta.url), 'utf8'); if (!TA.includes("'rift:shard'")) err('The trophy room has no Rift shard.', 'src/view/trophyart.js');
  const WA = fs.readFileSync(new URL('../../src/view/wallart.js', import.meta.url), 'utf8'); if (!/\n  rift: +\{ramp/.test(WA)) err('A Rift\'s halls have no walls of their own.', 'src/view/wallart.js');
  return out; }

/* the mythic grades (M6.5, m1 A, m2 A): the rows, the gate, the grand dungeons' mythic masters from Grade V, tips and page */
export async function mythic(){
  const out = [], err = (t, w) => out.push(F('error', 'the mythic grades (M6.5)', t, w || 'src/sim/realm.js'));
  const RE = await imp('src/sim/realm.js'), BM = await imp('src/sim/bossmech.js'), MO = await imp('src/sim/monsters.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  const G9 = RE.GRADES[9], G10 = RE.GRADES[10];
  if (!G9 || !G10) return [F('error', 'the mythic grades (M6.5)', 'Grades IX and X are missing.', 'src/sim/realm.js')];
  const mid = G => (G.lv[0] + G.lv[1])/2; if (Math.abs(mid(G9) - 94) > 2 || Math.abs(mid(G10) - 100) > 2) err('Grades IX and X are not pitched near level 94 and 100.');
  if (G9.floors <= RE.GRADES[8].floors || G10.floors <= G9.floors) err('Grades IX and X are not deeper than Grade VIII.');
  if (G9.rank !== 'S' || G10.rank !== 'S' || G9.best !== 'anc' || G10.best !== 'anc') err('The mythic grades open past rank S or with a new rarity.');
  if (!(BM.MECH.count[9] > BM.MECH.count[8]) || !(BM.MECH.count[10] >= BM.MECH.count[9])) err('A mythic grade\'s master has no more ways than Grade VIII\'s.', 'src/sim/bossmech.js');
  const g = {realm: {rank: 'A', sites: {ash: {clears: 1}}}}; if (RE.mythicTop(g) !== 8) err('A rank A guild has the mythic grades open.');
  g.realm.rank = 'S'; g.realm.sites = {}; if (RE.mythicTop(g) !== 8) err('Grade IX opens before the Crypt of Ash is cleared.');
  g.realm.sites.ash = {clears: 1}; if (RE.mythicTop(g) !== 9) err('Grade IX does not open once the Crypt of Ash is cleared at rank S.');
  g.realm.mythicIX = 3; if (RE.mythicTop(g) !== 10) err('Grade X does not open after three Grade IX clears.');
  if (!RE.SITES.some(s => !s.dyn && s.grade === 5 && MO.mythicReach(s))) err('No grand dungeon of Grade V can hold a mythic master.', 'src/sim/monsters.js');
  if (RE.SITES.some(s => !s.dyn && s.grade < 5 && MO.mythicReach(s))) err('A master below Grade V can take a mythic form.', 'src/sim/monsters.js');
  for (const k of ['grade:9', 'grade:10', 'mythicGrades', 'mythicGrand']){ const T = TIP.tipOf(k); if (!T || !T.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); if (HB.pageFor(k) !== 'mythic') err(`The tip ${k} does not lead to the handbook page.`, 'src/view/handbook.js'); }
  if (!HB.HANDBOOK.find(p => p.id === 'mythic')) err('No handbook page for the mythic grades.', 'src/view/handbook.js');
  { const M = RE.SITES.filter(s => !s.dyn && !s.north && s.grade >= 9); if (M.filter(s => s.grade === 9).length !== 2 || M.filter(s => s.grade === 10).length !== 1) err('The south has not two Grade IX dungeons and one of Grade X (the user\'s 1A, 17 Nov).'); }
  return out; }

export async function sim(o){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT)), P = await import('../rifts298.mjs'), days = o && o.quick ? 25 : 40;
  let cleared = 0, pieces = 0, hard = 0;
  for (const [rank, level, mode] of [['D', 26, 'steward'], ['C', 34, 'steward'], ['A', 64, 'steward'], ['C', 34, 'never']]){ const R = P.playRifts(0, days, {rank, level, mode}), S = R.seen, Fd = R.F;
    if (!S.opened.size) err(`At rank ${rank} no Rift opened in ${days} days.`);
    if (S.max > (rank === 'A' ? 2 : 1)) err(`At rank ${rank} ${S.max} Rifts were open at once.`);
    if (R.breaks.length) err(`At rank ${rank} (${mode}) continuity broke ${R.breaks.length} times (${JSON.stringify(R.breaks[0]).slice(0, 140)}).`, 'src/sim/continuity.js');
    for (const f of S.faults.slice(0, 3)) err(`At rank ${rank}: ${f}`);
    if (Object.keys(R.g.heroes).length < R.heroes0) err(`At rank ${rank} heroes were lost.`);
    const ours = Fd.clears.length; if (mode === 'never' && ours) err(`Under NEVER the guild still cleared ${ours} Rifts.`, 'src/sim/rifts.js');
    if (mode !== 'never'){ cleared += ours; pieces += (R.g.feed || R.g.realm.feed).filter(f => /closed .* for /.test(f.text)).length; }
    if (rank === 'A') hard += S.hard; for (const c of S.conds) if (c < 2 || c > 4) err(`A Rift with ${c} conditions.`); }
  if (!cleared) err('In weeks of play under THE STEWARD\'S the guild never cleared a Rift.');
  if (!hard) err('At rank A the hardest kind of Rift never opened.');
  return out; }

/* guild raids of three parties (M6.5, g1 to g3 A): the numbers, tips, page, sheet; weeks of raids played: never one guild
   in two wings, once a week a dungeon, the heart shut when two wings fall, nobody lost, no continuity break */
export async function graid(o){
  const out = [], err = (t, w) => out.push(F('error', 'guild raids (M6.5)', t, w || 'src/sim/guildraid.js'));
  const GR = await imp('src/sim/guildraid.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), SH = await imp('src/view/sheets.js');
  if (GR.GR.rank !== 'B' || GR.GR.week !== 7 || GR.GR.party !== 4 || GR.GR.coMax !== 6) err('Guild raids are not as signed off (rank B, once a week, parties of four, the Company up to six).');
  const D = GR.raidDungeons(GR.GRAID_API); if (D.length < 2 || D.some(d => d.grade < 5 || d.wings.length !== 3)) err('The raid dungeons are not a handful of three-winged Deep Wards of Grade V and up.');
  for (const k of Object.keys(GR.GRAID_TIPS)){ const T = TIP.tipOf(k); if (!T || !T.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); if (HB.pageFor(k) !== 'guildraids') err(`The tip ${k} does not lead to the handbook page.`, 'src/view/handbook.js'); }
  if (!HB.HANDBOOK.find(p => p.id === 'guildraids')) err('No handbook page for guild raids.', 'src/view/handbook.js'); if (!SH.SHEETS.graid) err('The guild raid sheet has no row in the table of sheets.', 'src/view/sheets.js');
  const P = await import('../graid298.mjs'); let done = 0, shut = 0, round = 0;
  for (let k = 0; k < (o && o.quick ? 1 : 2); k++){ const R = P.playGraid(k, o && o.quick ? 22 : 30, {rank: 'B', level: 50}), G = R.G; done += G.log.length; shut += G.log.filter(r => r.shut).length; round += G.log.filter(r => r.round).length;
    if (R.breaks.length) err(`Weeks of guild raids broke continuity ${R.breaks.length} times (${JSON.stringify(R.breaks[0]).slice(0, 140)}).`, 'src/sim/continuity.js');
    for (const f of R.seen.faults.slice(0, 3)) err(f); if (Object.keys(R.g.heroes).length < R.heroes0) err('Heroes were lost in guild raids.');
    const by = {}; for (const r of G.log){ if (by[r.site] != null && r.day - by[r.site] < GR.GR.week) err(`${r.name} was raided twice inside a week.`); by[r.site] = r.day; if (r.shut && r.won) err(`${r.name} was won with its heart shut.`); } }
  if (!done) err('In weeks of play no guild raid was ever fought.');
  { const R = P.playGraid(0, o && o.quick ? 22 : 30, {rank: 'B', level: 50, squads: true}), L = R.G.log.filter(r => r.with.some(w => w.squad != null));      /* the guild's own squads in a wing (iq-m5-353, GR_HOOKS.squads) */
    if (R.breaks.length) err(`Guild raids with a squad of ours in a wing broke continuity ${R.breaks.length} times (${JSON.stringify(R.breaks[0]).slice(0, 300)}).`, 'src/sim/continuity.js');
    if (!L.length) err('In weeks of play with squads at home no squad of the guild ever took a wing.');
    else if (!L.some(r => r.ours)) err('A squad of the guild took a wing but none of its heroes went in or grew.');
    for (const f of R.seen.faults.slice(0, 3)) err(f); }
  return out; }

/* enemies that adapt (M6.5, a1 A, a2 A): the pace, the counters, a step one slot of five, the tips and page; a guild played
   for months: steps climb with one way of fighting and never past three, no fault, no continuity break */
export async function adapt(o){
  const out = [], err = (t, w) => out.push(F('error', 'enemies that adapt (M6.5)', t, w || 'src/sim/adapt.js'));
  const AD = await imp('src/sim/adapt.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  if (AD.ADAPT.rank !== 'D' || AD.ADAPT.wins !== 10 || AD.ADAPT.fade !== 10 || AD.ADAPT.max !== 3 || AD.ADAPT.month !== 28) err('The pace is not as signed off (rank D, a step after ten wins, three at most, ten fights or a month to fade).');
  if (AD.wayOf(['knight', 'paladin', 'mage', 'cleric']) !== 'shields' || AD.wayOf(['ranger', 'mage', 'berserker', 'rogue']) !== 'notank' || AD.wayOf(['knight', 'mage', 'warlock', 'cleric']) !== 'spells') err('The Company\'s way of fighting is read wrong.');
  const g = {realm: {adapt: {fam: {undead: {step: 2, way: 'blades'}}, log: []}}}, S = AD.adaptRoles(g, [['undead', 'brute'], ['undead', 'brute'], ['beast', 'brute'], ['undead', 'caster'], ['beast', 'archer']]);
  if (S.filter(s => s[0] === 'undead' && s[1] === 'archer').length !== 2 || S.filter(s => s[0] === 'beast' && s[1] === 'brute').length !== 1) err('A step changes other than one slot of its own family.');
  const T0 = TIP.tipOf('adapt'); if (!T0 || !T0.how || HB.pageFor('adapt') !== 'adapt' || !HB.HANDBOOK.find(p => p.id === 'adapt')) err('Enemies that adapt lack their tip, HOW or handbook page.', 'src/view/handbook.js');
  const P = await import('../adapt298.mjs'), R = P.playAdapt(0, o && o.quick ? 150 : 200, {rank: 'C', level: 34});
  if (R.breaks.length) err(`Months of play broke continuity ${R.breaks.length} times.`, 'src/sim/continuity.js'); for (const f of R.seen.faults.slice(0, 3)) err(f);
  if (!R.seen.ups) err('In months with one line-up no family ever adapted.'); if (R.seen.maxStep > 3) err('A family adapted past three steps.');
  return out; }

export async function determinism(){
  const out = [], P = await import('../rifts298.mjs'), a = P.playRifts(1, 14, {rank: 'C', level: 34}), b = P.playRifts(1, 14, {rank: 'C', level: 34}), key = R => JSON.stringify([R.F.log, R.F.clears, [...R.seen.opened]]);
  if (key(a) !== key(b)) out.push(F('error', AREA, 'The same guild played its Rifts differently twice.', AT));
  return out; }

export async function canary(){
  const RF = await imp(AT), mk = (n, o) => Object.assign({id: 'r' + n, name: 'Rift ' + n, dyn: 'rift', rift: {mods: ['mod:cursed', 'hunted']}, until: 9}, o || {});
  const AD = await imp('src/sim/adapt.js'), fa = AD.adaptFaults({realm: {adapt: {fam: {undead: {step: 5, way: 'blades'}}}}}); if (!fa.length) return [F('error', 'canary', 'Enemies that adapt: a family at step 5 was not caught.', 'src/sim/adapt.js')];
  const g = {clock: 20*1800, realm: {}}, f = RF.riftFaults(g, [mk(1), mk(2, {rift: {mods: ['a', 'b', 'c', 'd', 'e']}}), mk(3, {until: 40})]);
  const want = [/3 Rifts open/, /5 conditions/, /past its time/].filter(re => !f.some(t => re.test(t)));
  return want.length ? [F('error', 'canary', `Hollow Rifts: the check missed ${want.map(String).join(', ')}.`, AT)] : []; }
