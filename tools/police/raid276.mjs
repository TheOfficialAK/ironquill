// Raiding rival halls (iq-m5-276, M6.1; the M6 design's Part 1, 25, 26, 27, 30 and 31, signed off 13 Nov). The policing's pass:
//   data  every term's tip with a HOW and the handbook page; the RAIDS sheet in the table of sheets and on the Guild
//         screen's tiles; the Treasury's war-chest items with their Purse and rank C; the Charter's three modes; the
//         raiders' kits drawn for every calling, front and back; the War Room the Map Room's fourth tier at rank C and
//         never the end game's hall mark; a rival's hall built at its size, held at its gate as ours is (gate());
//         the replay of a raid on a rival's hall the same twice (newRaid from its inputs); the raid engine's own raids
//         on our hall unchanged in shape (no `k`, no sellswords); the war chest's 25A (warchest: insurance, ransom and
//         sellswords on small guilds, by the Treasury's guardrails)
//   sim   guilds raised to rank C played hour by hour as time away plays them, the warband sent at every chance (by
//         hand, and by the Charter's THE STEWARD'S): the warband four to twelve, takings within the caps (15 to 35% of
//         the gold above their reserve, two to five pieces, at most one relic, renown never past RAID_RENOWN_WINS wins),
//         nobody lost (the hurt mend within a day), both sides left alone two days after a raid, the Steward never
//         raiding a guild that is not Rival or Nemesis (unless it took from us) nor while our hall is threatened, a truce
//         holding both ways, the continuity engine's word every hour
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'raiding rival halls (iq-m5-276)';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/warband.js'));
  const G = await imp('src/sim/guild.js'), Wb = await imp('src/sim/warband.js'), Wc = await imp('src/sim/warchest.js'), Tr = await imp('src/sim/treasury.js'), H = await imp('src/sim/hall.js'), Re = await imp('src/sim/realm.js');
  const Ri = await imp('src/sim/rivals.js'), Run = await imp('src/sim/run.js'), SH = await imp('src/view/sheets.js'), HB = await imp('src/view/handbook.js'), MT = await imp('src/gfx/atlas-meta.js');
  // tips with a HOW, and the handbook's page
  for (const [k, T] of Object.entries(Wb.WAR_TIPS)){ if (!T.title || !T.what || !T.forWhat || !T.how) err(`The tip ${k} lacks its title, what, what for or HOW.`); if (HB.pageFor(k) !== 'raiding' && !k.startsWith('tre:')) err(`The tip ${k} does not lead to the handbook page "raiding".`, 'src/view/handbook.js'); }
  if (!HB.HANDBOOK.some(p => p.id === 'raiding')) err('The handbook has no page "raiding".', 'src/view/handbook.js');
  for (const k of ['fort', 'insure', 'ransom', 'chest', 'raids']){ const I = Tr.TRE_ITEMS[k]; if (!I || I.rank !== 3) err(`The Treasury's ${k} does not open at rank C.`, 'src/sim/treasury.js'); if (!Wb.WAR_TIPS['tre:' + k]) err(`The Treasury's ${k} has no tip.`); }
  if (!SH.SHEETS.raids || SH.SHEETS.raids.tab !== 'guild') err('The RAIDS AND RANKINGS sheet has no row in the table of sheets.', 'src/view/sheets.js');
  if (!SH.GUILD_TILES.some(t => t[0] === 'raids')) err('RAIDS AND RANKINGS is not a tile of the Guild screen.', 'src/view/sheets.js');
  if (Wb.RAIDS_MODES.join() !== 'ask,steward,never') err('The Charter\'s RAIDS is not ASK ME, THE STEWARD\'S, NEVER.');
  // the raiders' kits, every calling front and back
  for (const cls of ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard']) for (const n of ['ha_raid_' + cls, 'hh_raid_' + cls]) for (const b of ['', '_bk']) if (!MT.META[n + b]) err(`The raider's kit ${n + b} is not in the atlas.`, 'tools/art/raid276.py');
  for (const b of ['', '_bk']) if (!MT.META['hc_raid' + b]) err(`The raider's cloak hc_raid${b} is not in the atlas.`, 'tools/art/raid276.py');
  // the War Room
  if (H.maxTier('maproom') !== 4 || H.tierRank('maproom', 4) !== 'C') err('The War Room is not the Map Room\'s fourth tier at rank C.', 'src/sim/hall.js');
  if (H.tierRank('maproom', 3) !== 'F') err('The Map Room\'s first three tiers wait for a rank.', 'src/sim/hall.js');
  { const g = G.newGuild(); g.rooms.maproom = 3; if (Re.mapReach(g) !== 8) err('The Map Room at tier three no longer charts Grade VIII.', 'src/sim/realm.js'); g.rooms.maproom = 4; if (Re.mapReach(g) !== 8) err('The War Room changes what is charted.', 'src/sim/realm.js'); }
  // a rival's hall, its watch, and the raid played twice from its inputs
  const g = G.newGuild(); g.realm.seed = 9276; Ri.freshRivals(g.realm); g.realm.rank = 'C';
  for (const q of g.realm.rivals.list.slice(0, 12)){
    const R = Wb.rivalRooms(q); for (const [id, t] of Object.entries(R)) if (t > H.maxTier(id)) err(`${q.name}'s ${id} is built past its top tier.`); }
  { const q = g.realm.rivals.list.find(z => z.heroes.length >= 5); g.heroes = Object.fromEntries(Object.entries(g.heroes).map(([n, h]) => [n, Object.assign(h, {lv: Math.max(1, Math.round(Ri.avgLv(q))), gear: {}})]));
    const P = {names: Object.keys(g.heroes)}, I = Wb.raidInputs(g, q, P, 3*Re.DAY), a = Run.resolveRaid(I).result, b = Run.resolveRaid(JSON.parse(JSON.stringify(I))).result;
    if (JSON.stringify(a) !== JSON.stringify(b)) err('A raid on a rival\'s hall plays differently from the same inputs.', 'src/sim/run.js');
    if (!I.away || !I.ours || I.raiders.some(r => !r.ours)) err('A raid on a rival\'s hall is not marked as ours, away.');
    const run = Run.newRaid(I); if (!run.raid.away || run.foes.some(f => !f.raidKit)) err('The raid on a rival\'s hall does not dress our warband as raiders.', 'src/sim/run.js'); }
  // every guild's hall its own (the user, 13 Nov: unique and detailed across all assets): over three realms, no two guilds'
  // looks alike, every piece a look names a known model or wall piece, each hall built from its look differs from every
  // other and from our own Quarter, its people in one house kit, a cloak the atlas has
  { const RH = await imp('src/sim/rivalhall.js'), HG = await imp('src/sim/hallgrid.js'), CAT = await imp('src/world/catalogue.js'), WD = await imp('src/view/walldeco.js').catch(() => null);
    const sig = d => { let h = 2166136261; const mix = v => { h ^= v; h = Math.imul(h, 16777619) >>> 0; }; for (let i = 0; i < d.tiles.length; i++) mix(d.tiles[i]*7 + d.fk[i]); for (const o of d.objs) mix(o.x*131 + o.y*7 + o.type.length); return h; };
    const ours = sig(HG.buildHall({rooms: {barracks: 3, tavern: 3, infirmary: 3, yard: 3, archive: 3, forge: 3, armoury: 3, chapel: 3, vault: 3, trophy: 3, maproom: 2}, realm: {rank: 'C'}, clock: 0}, {raid: true}).d);
    for (const seed of [9276, 4100, 6100]){ const g2 = G.newGuild(); g2.realm.seed = seed; Ri.freshRivals(g2.realm); const qs = g2.realm.rivals.list.filter(z => z.alive), looks = qs.map(z => RH.hallLook(z, seed)), sigs = new Map();
      for (let i = 0; i < looks.length; i++){ const L = looks[i];
        for (const t of [L.fence, L.head, L.centre, ...L.yard, ...L.trees, ...Object.values(L.extra || {}).flat()]) if (!CAT.CATALOGUE[t]) err(`${L.name}'s hall names ${t}, which the World Builder's catalogue does not know.`, 'src/sim/rivalhall.js');
        for (const t of [...(L.hang.L || []), ...(L.hang.R || [])]) if (t !== 'itorch' && WD && !WD.WALL_PIECES.includes(t)) err(`${L.name}'s hall hangs ${t}, which is no wall piece.`, 'src/sim/rivalhall.js');
        if (!MT.META[L.house.cloak]) err(`${L.name}'s house cloak ${L.house.cloak} is not in the atlas.`, 'src/sim/rivalhall.js');
        for (let j = 0; j < i; j++){ const D = RH.lookDiff(L, looks[j]); if (D.length < 2) err(`${L.name}'s and ${looks[j].name}'s halls differ only in ${D.join(', ') || 'nothing'} (realm ${seed}).`, 'src/sim/rivalhall.js'); }
        if (i < 6){ const q = qs[i], d = HG.buildHall({rooms: Wb.rivalRooms(q), realm: {rank: q.rank || 'F'}, clock: 0}, {raid: true, look: L}).d, k = sig(d);
          if (k === ours) err(`${L.name}'s hall is built as our own Quarter.`, 'src/sim/hallgrid.js'); if (sigs.has(k)) err(`${L.name}'s hall is built the same as ${sigs.get(k)}'s.`, 'src/sim/hallgrid.js'); sigs.set(k, L.name);
          if (!d.look || !d.bld || !d.bld.length) err(`${L.name}'s hall keeps no look or buildings for the view.`, 'src/sim/hallgrid.js'); } } } }
  out.push(...await warchest()); out.push(...await gate());
  return out;
}
/* a rival's hall holds its gate as ours does (27 Dec; sim/warband.js hostLine): of those at home the fewest who make it a
   fair fight stand at the gate, never more than half the guild unless too few would be left to hold it, somebody in front
   and somebody who heals among them where the hall has them; a watch on the vault, RAID6.back at the shelter's door and
   everyone else in it, nobody twice; as the raid opens the line is out at the gate and the next keep the door; and the
   Steward reads the same hall as the harder the more of them are at home. bent: a hall that sends everybody out (canary) */
export async function gate(bent){ const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/warband.js'));
  const G = await imp('src/sim/guild.js'), Wb = await imp('src/sim/warband.js'), Ri = await imp('src/sim/rivals.js'), Run = await imp('src/sim/run.js'), Re = await imp('src/sim/realm.js'), D = await imp('src/sim/defence.js'), C = await imp('src/sim/classes.js');
  const g = G.newGuild(); g.realm.seed = 9276; Ri.freshRivals(g.realm); g.realm.rank = 'C'; const at = 3*Re.DAY + 13*Re.HOUR; let big = null;
  for (const q of g.realm.rivals.list.slice(0, 12)){ const home = Wb.homeAt(q, at), lv = Math.max(1, Math.round(Ri.avgLv(q))), foe = Array.from({length: 8}, () => ({lv}));
    const L = bent ? {line: Wb.hostLine(q, at, foe).line.concat(Wb.hostLine(q, at, foe).back), watch: [], back: [], rest: []} : Wb.hostLine(q, at, foe), all = L.line.concat(L.watch, L.back, L.rest).map(([n]) => n);
    if (new Set(all).size !== all.length) err(`${q.name}: somebody has two places in the raid.`); if (!bent && all.length !== home.length) err(`${q.name}: ${home.length} at home and ${all.length} placed.`);
    if (L.back.length > Wb.RAID6.back) err(`${q.name}: ${L.back.length} keep the shelter's door.`); if (home.length >= 16 && !L.back.length) err(`${q.name}: ${L.line.length} of ${home.length} at home stand at the gate and nobody is kept behind.`);
    const has = (l, f) => l.some(([, h]) => f(h)); for (const [f, w] of [[C.isFront, 'in front'], [C.isHealer, 'who heals']]) if (L.line.length >= D.LINE.least && has(home, f) && !has(L.line, f)) err(`${q.name}: nobody ${w} in the line at its gate, and the hall has them.`);
    if (!big || home.length > big.n) big = {q, n: home.length, lv}; }
  { const {q, lv} = big; g.heroes = Object.fromEntries(Object.entries(g.heroes).map(([n, h]) => [n, Object.assign(h, {lv, gear: {}})])); const names = Object.keys(g.heroes), I = Wb.raidInputs(g, q, {names}, at), R = Run.newRaid(I);
    const E = R.d.raid.entry, far = h => Math.hypot(h.x - E[0], h.y - E[1]), stood = I.defenders.map((p, i) => [p, R.heroes[i]]).filter(([p]) => p.post !== 'guard');
    if (!I.scouted) err(`${q.name} do not see the warband on the road.`); const line = stood.filter(([p]) => !p.res), door = stood.filter(([p]) => p.res);
    /* (squads are drawn up in the yard, fronts.js FRONT.deep inside the gate and their ranks behind; the hall's court is 40 and more from the way in) */ const Fr = (await imp('src/sim/fronts.js')).FRONT, yard = R.raid.cap ? E[1] - R.d.raid.gate.y + Fr.deep + Fr.row[3] : 16;
    if (line.filter(([, h]) => far(h) < yard).length*2 < line.length) err(`${q.name}: fewer than half the line stand at the gate as the raid opens, the rest behind them in the hall.`, 'src/sim/run.js'); if (door.some(([, h]) => far(h) < 12)) err(`${q.name}: those kept behind stand at the gate.`, 'src/sim/run.js');
    const S = n => Wb.readOdds(g, q, {names, squads: [], at}, {ready: true, said: {home: n}}); if (typeof S(8) === 'number' && !(S(8) > S(24))) err('The reading of a raid does not fall as more are at home.'); }
  return out; }
export async function canaryGate(){ return (await gate(true)).some(f => /kept behind/.test(f.text || f.msg || '')) ? null : 'a hall that sends everybody out was not caught'; }
/* the war chest's 25A (R2 insurance and ransom, P4 sellswords) on small guilds: prices by the Treasury's scale and booked by
   item, nothing before rank C, cover that began after the raid was scouted paying nothing, two fifths back otherwise, your
   cover never renewed below the reserve, the Steward's only by the Save Purse, a ransom bringing the relic home, the
   Steward's sellswords only out of the war chest, a band never of the guild, never wounded or taught by a raid */
export async function warchest(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/warchest.js'));
  const G = await imp('src/sim/guild.js'), C = await imp('src/sim/warchest.js'), Tr = await imp('src/sim/treasury.js'), St = await imp('src/sim/steward.js'), Re = await imp('src/sim/realm.js'), Rl = await imp('src/sim/relics.js'), Ri = await imp('src/sim/rivals.js'), Wb = await imp('src/sim/warband.js');
  const { DAY } = Re;
  const fresh = (rank, gold) => { const g = G.newGuild(); g.realm.seed = 2576; Ri.freshRivals(g.realm); g.realm.rank = rank; g.gold = gold; g.clock = 40*DAY; g.charter = Object.assign({}, g.charter, {purse: 'Save'}); return g; };
  { const g = fresh('D', 1e6); for (const [k, f] of [['insurance', () => C.takeInsurance(g)], ['sellswords', () => C.hireSellswords(g)]]) if (!f()) err(`The ${k} can be bought before rank C.`); }
  // insurance: priced by the scale, booked by item; cover from before the scouting pays two fifths, from after pays nothing
  { const g = fresh('C', 1e6), T = Tr.fixTreasury(g), p = C.insurePrice(g);
    if (p !== Tr.trePrice(g, C.CHEST.insure.base)) err('The insurance is not priced by the Treasury\'s scale.');
    const g0 = g.gold; if (C.takeInsurance(g) || g0 - g.gold !== p || (T.spent.insure || 0) !== p) err('Taking a week\'s insurance is not paid and booked as the Treasury\'s insure.');
    const back = C.insurePayout(g, 1000, g.clock + 3600); if (back !== Math.round(1000*C.CHEST.insure.back)) err(`The insurers paid ${back} of 1,000 gold for a raid scouted after the cover began.`);
    if (C.insurePayout(g, 1000, g.clock - 3600) !== 0) err('The insurers paid for a raid scouted before the cover began.');
    if (C.warchestFaults(g).length) err(`The war chest's guards caught a sound state: ${C.warchestFaults(g).join('; ')}.`); }
  // your cover renews as a standing order, never below the reserve
  { const g = fresh('C', 1e6); C.takeInsurance(g); g.charter.purse = 'Arm'; const W = g.realm.war; g.clock = W.insure.until - 600;
    g.gold = St.reserve(g) + C.insurePrice(g) - 1; const g0 = g.gold; C.warchestDay(g);
    if (g.gold !== g0 || W.insure.auto !== false) err('Your insurance was renewed below the reserve.');
    const g2 = fresh('C', 1e6); C.takeInsurance(g2); g2.charter.purse = 'Arm'; const W2 = g2.realm.war, u = W2.insure.until; g2.clock = u - 600; C.warchestDay(g2);
    if (W2.insure.until !== u + 7*DAY) err('Your insurance did not renew with gold to spare.'); }
  // the Steward's cover renews only by the Save Purse
  { const g = fresh('C', 1e6); C.takeInsurance(g, 'steward'); g.charter.purse = 'Build'; const W = g.realm.war, u = W.insure.until; g.clock = u - 600; C.warchestDay(g);
    if (W.insure.until !== u) err('The Steward renewed the insurance under the Build Purse.'); }
  // ransom: a relic a guild took from our podiums comes home, their purse the fuller
  { const g = fresh('C', 1e6), q = g.realm.rivals.list.find(z => z.alive), id = Object.keys(Rl.RELICS)[0];
    q.relics = (q.relics || []).concat([id]); (g.realm.raids || (g.realm.raids = {log: []})).log = [{by: q.name, won: false, relic: id, gold: 0}];
    const R = C.ransoms(g); if (!R.some(e => e.id === id && e.q === q)) err('A relic a guild took from us is not offered back for a ransom.');
    const qg = q.gold || 0, p = C.ransomPrice(g);
    if (p !== Tr.trePrice(g, C.CHEST.ransom.base)) err('The ransom is not priced by the Treasury\'s scale.');
    if (C.payRansom(g, q, id)) err('A ransom could not be paid with gold to spare.');
    if ((q.relics || []).includes(id) || !((g.relics || {}).owned || []).some(o => o.id === id) || q.gold !== qg + p || (Tr.fixTreasury(g).spent.ransom || 0) !== p) err('A ransom did not bring the relic home, pay the guild and book it as the Treasury\'s ransom.');
    if (C.ransoms(g).length) err('A relic ransomed home is still offered back.'); }
  // sellswords: the Steward's only out of the war chest; a band of two to four, none of the guild
  { const g = fresh('C', 1e6), g0 = g.gold; if (!C.hireSellswords(g, 'steward') || g.gold !== g0) err('The Steward hired sellswords out of the coffers.');
    C.fillChest(g, C.bandFor(g).cost); const g1 = g.gold; if (C.hireSellswords(g, 'steward') || g.gold !== g1 || C.chestOf(g) !== 0) err('The Steward could not hire a band out of a war chest that held its price.');
    const S = C.sellswordsFor(g); if (!S || S.n < C.CHEST.sell.n[0] || S.n > C.CHEST.sell.n[1] || S.list.some(x => g.heroes[x.name])) err('A sellsword band is outside two to four or named as one of the guild.');
    if (C.sellPrice(g) !== Tr.trePrice(g, C.CHEST.sell.base)) err('Sellswords are not priced by the Treasury\'s scale.');
    if (!C.hireSellswords(g)) err('A second band was hired for the same raid.'); }
  // the guards catch what must never be
  { const g = fresh('C', 0); C.takeInsurance(g); const W = Wb.fixWar(g); W.chest = -5; W.sell = {n: 6, list: [{name: Object.keys(g.heroes)[0]}]}; g.realm.raids = {log: [{gold: 100, insured: 90}]}; W.insure = {until: g.clock + 30*DAY};
    const f = C.warchestFaults(g); if (f.length < 5) err(`The war chest's guards caught only ${f.length} of five faults: ${f.join('; ')}.`); }
  return out;
}

/* the guilds raided by hand and those the Steward raids for are two checks (453: each raid is up to four whole fights, and the four guilds one after another came near the limit on a slow machine): by, 'hand' or 'steward' */
export async function sim({quick, by} = {}){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/warband.js')), info = t => out.push(F('info', NAME, t, 'tools/police/raid276.mjs'));
  const { player } = await imp('tools/police/raid276lib.mjs'), Ct = await imp('src/sim/continuity.js'), Wb = await imp('src/sim/warband.js'), Re = await imp('src/sim/realm.js'), VA = await imp('src/sim/vault.js');
  const { DAY, HOUR } = Re; let raids = 0, won = 0, onUs = 0;
  const cases = quick ? [[4100, 'hand'], [5200, 'steward']] : [[4100, 'hand'], [5200, 'hand'], [6300, 'steward'], [7400, 'steward']];
  for (const [seed, mode] of cases){ if (by && by !== mode) continue;
    const P = await player(seed, 34, mode), {g} = P, where = d => `seed ${seed} (${mode}), day ${d}`; let prev = Ct.snapshot(g), logN = 0;
    const days = quick ? 14 : 24;
    for (let d = 0; d < days; d++) for (let h = 0; h < 24; h++){
      let before = null; if (mode === 'hand' && (d || h)){      /* (every hour, as a player may: at ten alone it fell to chance whether the Company was ever at rest, 431) */ const stand = {}; for (const q of g.realm.rivals.list) stand[q.id] = q.stand; before = stand; P.tryRaid(); }
      try { P.step(); } catch (e){ err(`The raids crashed: ${e.message} (${where(d)}) ${String(e.stack).split('\n')[1] || ''}`); return out; }
      for (const b of Ct.continuity(g, prev)) err(`Continuity: ${b.text} (${where(d)})`, 'src/sim/continuity.js'); prev = Ct.snapshot(g);
      for (const [n, hh] of Object.entries(g.heroes)) if ((hh.injuredUntil || 0) - g.clock > DAY*1.02 && !(hh.graveUntil && hh.graveUntil >= hh.injuredUntil)) err(`${n} is wounded for more than a day after a raid (${where(d)}).`);
      for (const f of Wb.warFaults(g)) err(`${f} (${where(d)}).`);
      const W = g.realm.war, B = W.band;
      if (B){ if (B.names.length + (B.sell || 0) < Wb.RAID6.band4.min || B.names.length + (B.sell || 0) > Wb.RAID6.band4.max + 4) err(`A warband of ${B.names.length + (B.sell || 0)} rode (${where(d)}).`);
        for (const n of B.names) if (!g.heroes[n]) err(`${n} rides with the warband but is not of the guild (${where(d)}).`);
        if (B.by_ === 'steward'){ const q = Wb.rivalById(g, B.by); if (q && (q.stand || 0) >= -20 && !(VA.fixVault(g).stolen || []).some(s => s.by === q.id) && B.start === g.clock - HOUR) err(`The Steward raided ${q.name}, who did not count us Rival or Nemesis (${where(d)}).`); } }
      const L = W.log.filter(l => l.ours);
      for (const l of L.slice(logN)){ raids++; if (l.won) won++;
        if (l.items.length > Wb.RAID6.take.items[1]) err(`A raid took ${l.items.length} pieces (${where(d)}).`);
        /* (a raid won by what came out of the trophy hall alone takes no sacks: iq-m5-403, sim/warband.js settleWar) */ if (l.won && l.items.length < Wb.RAID6.take.items[0] && !(l.relic || l.head || l.trophy || (l.back && (l.back.trophy || l.back.relic)))){ err(`A won raid took only ${l.items.length} pieces (${where(d)}).`); }
        const unit = Re.renownFor({grade: Re.gradeOfLevel(34), floors: 1}, {won: true, floors: 1}); if (l.renown > VA.RAID_RENOWN_WINS*unit*1.5) err(`A raid gave ${l.renown} renown, past about a week of wins (${where(d)}).`);
        const q = Wb.rivalById(g, l.by); if (q && (W.cool[q.id] || 0) < g.clock && g.clock - l.at < 2*DAY - 2*HOUR) err(`${q.name} were not left alone two days after the raid (${where(d)}).`);
        if (!q) continue; if (Wb.whyNot(g, q) === null && g.clock - l.at < 2*DAY - 2*HOUR) err(`${q.name} could be raided again within two days (${where(d)}).`); }
      logN = L.length; onUs = g.realm.raids.log.length;
      for (const [id, u] of Object.entries(W.truce || {})) if (u > g.clock && g.realm.raids.plan && String(g.realm.raids.plan.by) === id) err(`A guild under a truce scouted the hall (${where(d)}).`);
    }
    if (!g.realm.war.log.length && mode === 'hand') err(`No raid was ridden in ${days} days by hand (seed ${seed}).`);
  }
  if (!raids && by !== 'steward') err('No raid on a rival\'s hall was played.');
  info(`${raids} raids on rival halls, ${won} won; the last guild raided by rivals ${onUs} times.`);
  return out;
}

/* the canary: a warband of thirty, a raid taking seven pieces and a relic twice must be caught by warFaults */
export async function canary(){
  const G = await imp('src/sim/guild.js'), Wb = await imp('src/sim/warband.js'), g = G.newGuild(); Wb.fixWar(g);
  g.realm.war.band = {names: Array.from({length: 30}, (_, i) => 'Nobody' + i), sell: 0};
  g.realm.war.log.push({ours: true, at: 5, items: [1, 2, 3, 4, 5, 6, 7], relic: 'a'}, {ours: true, at: 5, items: [], relic: 'b'});
  const f = Wb.warFaults(g);
  const ok = f.some(x => /past twelve/.test(x)) && f.some(x => /7 pieces/.test(x)) && f.some(x => /two relics/.test(x)) && f.some(x => /not of the guild/.test(x));
  return ok ? [] : [F('error', 'canary', 'raiding rival halls: warFaults let a warband of thirty, seven pieces and two relics in one raid pass.', 'src/sim/warband.js warFaults')];
}
/* the canary of 25A: a war chest below nothing, cover bought a month ahead, insurers paying nine tenths, a band of six and
   a sellsword of the guild must all be caught by warFaults (which reads sim/warchest.js warchestFaults) */
export async function canaryChest(){
  const G = await imp('src/sim/guild.js'), Wb = await imp('src/sim/warband.js'), g = G.newGuild(); const W = Wb.fixWar(g);
  W.chest = -5; W.insure = {until: (g.clock || 0) + 30*1800, since: 0}; W.sell = {n: 6, list: [{name: Object.keys(g.heroes)[0]}]}; g.realm.raids = {log: [{gold: 100, insured: 90}]};
  const f = Wb.warFaults(g), ok = [/war chest holds/, /week ahead/, /insurers paid/, /band of 6/, /one of the guild/].every(re => f.some(x => re.test(x)));
  return ok ? [] : [F('error', 'canary', 'the war chest: warFaults let a chest below nothing, cover a month ahead, nine tenths paid back, a band of six or a sellsword of the guild pass.', 'src/sim/warchest.js warchestFaults')];
}
