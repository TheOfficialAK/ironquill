// Alastair, Master Emeritus (iq-m5-321) measured: the raids he is called to and the great beasts he rides out against,
// before and after, so the outcomes stay in their bands (the user's rule: raids won by the raiders about three in ten;
// beast fights hard, never an easy win). Rough on purpose.
//   node tools/alastair321.mjs raids [n]      a rank B hall with a thin defence against warbands of many strengths: the
//                                             Steward's reading (three readings, two held a fair fight) decides whether he
//                                             goes down to the gate; the raid played without him and with him (and the
//                                             stronger warband with its lieutenants)
//   node tools/alastair321.mjs beasts [n] [kinds]   the Company and a squad (eight) against each kind, alone and with him
//                                             and the beast's retinue
await import('../src/view/citymap.js');
const RN = await import('../src/sim/run.js'), V = await import('../src/sim/vault.js'), A = await import('../src/sim/alastair.js');
const BD = await import('../src/sim/beastdata.js'), RC = await import('../src/sim/raidcall.js');
const { quarterGuild } = await import('./police/quarter168.mjs');
const clone = o => JSON.parse(JSON.stringify(o));
const mode = process.argv[2] || 'raids', N = +(process.argv[3] || 24);
if (mode === 'raids'){
  const g = await quarterGuild('B', 3, {heroes: 6}); for (const h of Object.values(g.heroes)) h.lv = 40;
  const GL = 40; let base = 0, after = 0, joined = 0, jBase = 0, jAfter = 0, n = 0;
  for (let s = 0; s < N; s++){ const hr = [10, 14, 20, 23][s % 4], defs = V.raidDefenders(g, hr, Object.keys(g.heroes).slice(0, 2 + (s % 9))), W = V.wardensAt(g, hr, !defs.length);      // (two to all ten of the guild's heroes away)
    const nR = 7 + (s % 4), lv = GL + 2 + (s % 15);
    const top = Array.from({length: nR + A.EM.raid.more}, (_, i) => ({cls: ['knight', 'ranger', 'mage', 'cleric', 'berserker', 'rogue'][i % 6], lv: lv - (i % 3), name: 'R' + i}));
    const inp = {seed: 900 + s*13, level: GL, rank: 'B', rooms: {...g.rooms}, hall: {}, vt: 3, defenders: clone(defs), wardens: clone(W), raiders: top.slice(0, nR), rival: {id: 1, name: 'X', cols: ['#a00', '#fff']}, potions: 4, scouted: true, home: V.homeAdvantage(g, null, hr)};
    const r0 = RN.resolveRaid(clone(inp)).result; n++; if (!r0.won) base++;
    // the Steward's reading: three readings on the warband at its most and one fewer (sim/raidcall.js readDefence)
    let held = 0; for (let k = 0; k < RC.READ.seeds; k++){ const rr = RN.resolveRaid(clone(Object.assign({}, inp, {seed: 5000 + s*31 + k, raiders: top.slice(0, Math.max(4, nR - (k % 2)))}))).result; if (rr.won) held++; }
    let r1 = r0; if (held < RC.READ.fair){ joined++; if (!r0.won) jBase++;
      const raiders = top.slice(0, nR + A.EM.raid.more).map((q, i) => i < A.EM.raid.lts ? Object.assign({}, q, {ltK: A.EM.raid.ltK}) : q);
      r1 = RN.resolveRaid(clone(Object.assign({}, inp, {defenders: inp.defenders.concat([A.emeritusParty(g, GL)]), raiders}))).result; if (!r1.won) jAfter++; }
    if (!r1.won) after++; }
  console.log(`raids: ${n}; won by the raiders before ${base} (${Math.round(100*base/n)}%), after ${after} (${Math.round(100*after/n)}%)`);
  console.log(`Alastair called in ${joined} (${Math.round(100*joined/n)}%); of those the raiders won ${jBase} without him, ${jAfter} with him and their stronger warband (${joined ? Math.round(100*jAfter/joined) : 0}%)`);
} else {
  const kinds = (process.argv[4] || Object.keys(BD.KINDS).join(',')).split(','), CLS = ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'knight', 'rogue', 'warlock'], NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Anwen', 'Hale', 'Tull', 'Corwin'];
  const g = {realm: {seed: 77}};
  for (const k of kinds){ const K = BD.KINDS[k], lv = BD.TIERS[K.tier].lv; const out = {};
    for (const withEm of [false, true]){ let won = 0, t = 0, down = 0;
      for (let i = 0; i < N; i++){ const party = Array.from({length: 8}, (_, j) => ({name: NAMES[j], cls: CLS[j], lv, gear: {}})); if (withEm) party.push(A.emeritusParty(g, lv));
        const o = {seed: 1000 + i*7919, id: 'beasthunt', map: K.fields[i % K.fields.length], land: {terrain: 'farm', region: K.homes[0], beast: k}, level: lv, party, luck: 0, grade: BD.TIERS[K.tier].grade, noMatch: true,
          foes: [{kind: 'wb_' + k, n: 1, at: 'set'}].concat(withEm ? A.retinueFoes(k) : []), vars: {hero: party[0].name}};
        const R = RN.resolveScene(o).result; t += R.time; down += R.downed.filter(n => n !== 'Alastair').length; if (R.bt && R.bt.hpF <= 0) won++; }
      out[withEm ? 'after' : 'before'] = `slain ${won}/${N}, ${Math.round(t/N)} s, ${(down/N).toFixed(1)} heroes down`; }
    console.log(`${k.padEnd(12)} lv ${lv}: alone ${out.before}; with Alastair and its retinue ${out.after}`); }
}
