// Raiding rival halls (iq-m5-276, M6.1; the M6 design's Part 1, 25, 26, 27, 30 and 31, signed off 13 Nov). The policing's pass:
//   data  every term's tip with a HOW and the handbook page; the RAIDS sheet in the table of sheets and on the Guild
//         screen's tiles; the Treasury's war-chest items with their Purse and rank C; the Charter's three modes; the
//         raiders' kits drawn for every calling, front and back; the War Room the Map Room's fourth tier at rank C and
//         never the end game's hall mark; a rival's hall built at its size, its watch never past the post and the bell;
//         the replay of a raid on a rival's hall the same twice (newRaid from its inputs); the raid engine's own raids
//         on our hall unchanged in shape (no `k`); the M6 design's 25 as the user gave it (B): no insurance, ransom or
//         sellswords anywhere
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
  for (const k of ['fort', 'chest', 'raids']){ const I = Tr.TRE_ITEMS[k]; if (!I || I.rank !== 3) err(`The Treasury's ${k} does not open at rank C.`, 'src/sim/treasury.js'); if (!Wb.WAR_TIPS['tre:' + k]) err(`The Treasury's ${k} has no tip.`); }
  if (!SH.SHEETS.raids || SH.SHEETS.raids.tab !== 'guild') err('The RAIDS sheet has no row in the table of sheets.', 'src/view/sheets.js');
  if (!SH.GUILD_TILES.some(t => t[0] === 'raids')) err('RAIDS is not a tile of the Guild screen.', 'src/view/sheets.js');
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
    const W = Wb.watchOf(q, 0), post = Math.max(Wb.RAID6.post.min, Math.round(q.heroes.length*Wb.RAID6.post.share));
    if (W.fight.length > post + Wb.RAID6.bell) err(`${q.name}'s watch is past the post and the bell (${W.fight.length}).`);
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
  return out;
}

export async function sim({quick} = {}){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/warband.js')), info = t => out.push(F('info', NAME, t, 'tools/police/raid276.mjs'));
  const { player } = await imp('tools/police/raid276lib.mjs'), Ct = await imp('src/sim/continuity.js'), Wb = await imp('src/sim/warband.js'), Re = await imp('src/sim/realm.js'), VA = await imp('src/sim/vault.js');
  const { DAY, HOUR } = Re; let raids = 0, won = 0, onUs = 0;
  const cases = quick ? [[4100, 'hand'], [5200, 'steward']] : [[4100, 'hand'], [5200, 'hand'], [6300, 'steward'], [7400, 'steward']];
  for (const [seed, mode] of cases){
    const P = await player(seed, 34, mode), {g} = P, where = d => `seed ${seed} (${mode}), day ${d}`; let prev = Ct.snapshot(g), logN = 0;
    const days = quick ? 14 : 24;
    for (let d = 0; d < days; d++) for (let h = 0; h < 24; h++){
      let before = null; if (mode === 'hand' && h === 10){ const stand = {}; for (const q of g.realm.rivals.list) stand[q.id] = q.stand; before = stand; P.tryRaid(); }
      try { P.step(); } catch (e){ err(`The raids crashed: ${e.message} (${where(d)}) ${String(e.stack).split('\n')[1] || ''}`); return out; }
      for (const b of Ct.continuity(g, prev)) err(`Continuity: ${b.text} (${where(d)})`, 'src/sim/continuity.js'); prev = Ct.snapshot(g);
      for (const [n, hh] of Object.entries(g.heroes)) if ((hh.injuredUntil || 0) - g.clock > DAY*1.02 && !(hh.graveUntil && hh.graveUntil >= hh.injuredUntil)) err(`${n} is wounded for more than a day after a raid (${where(d)}).`);
      for (const f of Wb.warFaults(g)) err(`${f} (${where(d)}).`);
      const W = g.realm.war, B = W.band;
      if (B){ if (B.names.length < Wb.RAID6.band4.min || B.names.length > Wb.RAID6.band4.max) err(`A warband of ${B.names.length} rode (${where(d)}).`);
        for (const n of B.names) if (!g.heroes[n]) err(`${n} rides with the warband but is not of the guild (${where(d)}).`);
        if (B.by_ === 'steward'){ const q = Wb.rivalById(g, B.by); if (q && (q.stand || 0) >= -20 && !(VA.fixVault(g).stolen || []).some(s => s.by === q.id) && B.start === g.clock - HOUR) err(`The Steward raided ${q.name}, who did not count us Rival or Nemesis (${where(d)}).`); } }
      const L = W.log.filter(l => l.ours);
      for (const l of L.slice(logN)){ raids++; if (l.won) won++;
        if (l.items.length > Wb.RAID6.take.items[1]) err(`A raid took ${l.items.length} pieces (${where(d)}).`);
        if (l.won && l.items.length < Wb.RAID6.take.items[0]) err(`A won raid took only ${l.items.length} pieces (${where(d)}).`);
        const unit = Re.renownFor({grade: Re.gradeOfLevel(34), floors: 1}, {won: true, floors: 1}); if (l.renown > VA.RAID_RENOWN_WINS*unit*1.5) err(`A raid gave ${l.renown} renown, past about a week of wins (${where(d)}).`);
        const q = Wb.rivalById(g, l.by); if (q && (W.cool[q.id] || 0) < g.clock && g.clock - l.at < 2*DAY - 2*HOUR) err(`${q.name} were not left alone two days after the raid (${where(d)}).`);
        if (!q) continue; if (Wb.whyNot(g, q) === null && g.clock - l.at < 2*DAY - 2*HOUR) err(`${q.name} could be raided again within two days (${where(d)}).`); }
      logN = L.length; onUs = g.realm.raids.log.length;
      for (const [id, u] of Object.entries(W.truce || {})) if (u > g.clock && g.realm.raids.plan && String(g.realm.raids.plan.by) === id) err(`A guild under a truce scouted the hall (${where(d)}).`);
    }
    if (!g.realm.war.log.length && mode === 'hand') err(`No raid was ridden in ${days} days by hand (seed ${seed}).`);
  }
  if (!raids) err('No raid on a rival\'s hall was played.');
  info(`${raids} raids on rival halls, ${won} won; the last guild raided by rivals ${onUs} times.`);
  return out;
}

/* the canary: a warband of thirty, a raid taking seven pieces and a relic twice must be caught by warFaults */
export async function canary(){
  const G = await imp('src/sim/guild.js'), Wb = await imp('src/sim/warband.js'), g = G.newGuild(); Wb.fixWar(g);
  g.realm.war.band = {names: Array.from({length: 30}, (_, i) => 'Nobody' + i)};
  g.realm.war.log.push({ours: true, at: 5, items: [1, 2, 3, 4, 5, 6, 7], relic: 'a'}, {ours: true, at: 5, items: [], relic: 'b'});
  const f = Wb.warFaults(g);
  const ok = f.some(x => /past twelve/.test(x)) && f.some(x => /7 pieces/.test(x)) && f.some(x => /two relics/.test(x)) && f.some(x => /not of the guild/.test(x));
  return ok ? [] : [F('error', 'canary', 'raiding rival halls: warFaults let a warband of thirty, seven pieces and two relics in one raid pass.', 'src/sim/warband.js warFaults')];
}
