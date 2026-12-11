// Checks for iq-m5-170: the equipment spec's G2 (signed off 7 Nov: "eight equip choices, all as recommended";
// docs/m5-equipment-spec.md, decisions 3B and 4A), the six bases' traits (the user, 8 Nov: "all as proposed"), the
// Steward fitting by the card's numbers and the crones' and bound spirits' trim.
//   data   affixes: every roll inside its tier's range, a top roll about one in ten, small values with a decimal; the ten
//          fight affixes each in a slot's pool, with a tip (a HOW, a page) and a mark on the card; the skill-tied table
//          the same as sim/skills.js; the bases' new traits with words, names, numbers and tips, damage a second within
//          5% across each calling's off-hand pieces; the boss match: a master meets the expected kit and half the gap,
//          never more than BOSS_KIT.cap from the party's own; a test run without a site keeps the old match; the
//          Steward fits by the card's numbers (a piece the older reckoning likes but that lowers the seat's number is
//          left; a clear gain is fitted and the feed names it); old saves' pieces keep their affixes as they were
//   live   a contract with the fight affixes on every hero: each one acts and leaves its cue (the finisher's spark,
//          bleeds, burns, chills, the link, a second wind, a skill-tied cast); close quarters and far shot measured
//          on a training foe
import path from 'path';
import zlib from 'zlib';
import { readFileSync, readdirSync, existsSync } from 'fs';
import { ROOT, F, read } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const at = 'src/sim/items.js', A = 'gear G2';

export async function data(){
  const out = [], I = await imp('src/sim/items.js'), Run = await imp('src/sim/run.js'), Rg = await imp('src/sim/rng.js'), B = await imp('src/sim/bases.js');
  const T = await imp('src/view/tips.js'), SK = await imp('src/sim/skills.js'), G = await imp('src/sim/guild.js'), SV = await imp('src/sim/save.js');
  // ranges and top rolls
  { const r = Rg.rng(1702); let n = 0, outside = 0, top = 0, ranged = 0;
    for (let i = 0; i < 3000; i++){ const it = I.makeItem(r, 5 + i % 90, i % 4, ['unc', 'rar', 'epi', 'leg', 'anc'][i % 5]);
      for (const a of it.affixes){ n++; const R = I.affixRange(a); if (!R) continue; ranged++; if (a.v < R[0] - .0011 || a.v > R[1] + .0011) outside++; if (I.topRoll(a)) top++; } }
    if (outside) out.push(F('error', A, `${outside} of ${ranged} rolled affixes lie outside their tier's range.`, at + ' affixRange'));
    const k = top/ranged; if (k < .06 || k > .15) out.push(F('error', A, `${(k*100).toFixed(1)}% of affixes are top rolls; the top tenth of the range should give about 10%.`, at + ' topRoll'));
    out.push(F('info', A, `${ranged} of ${n} affixes rolled with a range, ${(k*100).toFixed(1)}% of them top rolls.`, at)); }
  if (I.pc(.016) !== '1.6%' || I.pc(.16) !== '16%' || I.pc(.0995) !== '10%') out.push(F('error', A, `Small values keep one decimal: 1.6% reads ${I.pc(.016)}, 16% reads ${I.pc(.16)}.`, at + ' pc'));
  // the fight affixes: pools, tips, the card's marks
  { const card = read('src/view/itemcard.js');
    for (const k of I.FIGHT_AFFIXES){ if (!I.STATS[k]) out.push(F('error', A, `The fight affix ${k} has no stat.`, at)); if (!Object.values(I.POOL).some(p => p.includes(k))) out.push(F('error', A, `The fight affix ${k} rolls on no slot.`, at + ' POOL'));
      const t = T.tipOf('stat:' + k); if (!t || !t.how || !t.page) out.push(F('error', A, `The fight affix ${k} has no tip with a HOW and a page.`, 'src/sim/itemread.js AFX_TIP'));
      if (!new RegExp(`\\b${k}: '[odsu]'`).test(card)) out.push(F('error', A, `The card has no mark for the fight affix ${k}.`, 'src/view/itemcard.js AKIND')); }
    for (const k of ['affixRange', 'topRoll', 'greaterRoll', 'fightAffix', 'swornWho']){ const t = T.tipOf(k); if (!t || !t.how) out.push(F('error', A, `The tip "${k}" is missing or has no HOW.`, 'src/sim/itemread.js READ_TIPS')); } }
  // the skill-tied table against the skills themselves
  for (const [c, tb] of Object.entries(SK.SKILLS)){ const want = Object.entries(tb).filter(([, q]) => q[1] > 0 && q[3] > 0).map(([id, q]) => id + ':' + q[0]).join(','), have = (I.TIED[c] || []).map(q => q[0] + ':' + q[1]).join(',');
    if (want !== have) out.push(F('error', A, `The skill-tied table for the ${c} differs from sim/skills.js.`, at + ' TIED')); }
  // the bases' traits for the off hand, and damage a second within 5% across a calling's off-hand pieces
  for (const n of ['Hand Axe', 'Quiver', 'Tome', 'Grimoire', 'Lute', 'Harp']){ const b = B.BASES[n]; if (!b || !b.trait) out.push(F('error', A, `${n} has no trait.`, 'src/sim/bases.js')); else if (!B.TRAIT_WORDS[b.trait] || !B.TRAIT_NAME[b.trait] || B.BASE_TUNE[b.trait] == null || !T.tipOf('base:' + b.trait)) out.push(F('error', A, `The trait of ${n} lacks its words, name, number or tip.`, 'src/sim/bases.js')); }
  if (!B.TRAIT_WORDS[B.OFF_DAGGER] || !T.tipOf('base:' + B.OFF_DAGGER)) out.push(F('error', A, 'A dagger in the off hand has no trait, or no tip.', 'src/sim/bases.js OFF_DAGGER'));
  { const r = Rg.rng(1703), sp = [];
    for (const cls of Object.keys(I.KIT)){ const gear = I.starterKit(r, cls, 30), v = [];
      for (const kind of I.KIT[cls].offhand){ const bases = Object.entries(B.BASES).filter(([, b]) => b.kind === kind).map(([n]) => n);
        for (const b of bases){ const it = Object.assign(I.makeItem(r, 30, 2, 'epi', {slot: 'offhand', kind}), {base: b, name: b, affixes: []}); const F0 = Run.heroFight({cls, lv: 30}, Object.assign({}, gear, {offhand: it})); v.push([b, F0.dps]); } }
      if (v.length < 2) continue; const mx = Math.max(...v.map(q => q[1])), mn = Math.min(...v.map(q => q[1])), k = mx/mn - 1; sp.push(`${cls} ${(k*100).toFixed(1)}%`);
      if (k > .05 + 1e-9) out.push(F('error', A, `${cls}: damage a second differs by ${(k*100).toFixed(1)}% across the off-hand pieces (${v.map(([b, d]) => b + ' ' + d.toFixed(1)).join(', ')}).`, 'src/sim/bases.js')); }
    out.push(F('info', A, `Damage a second across each calling's off-hand pieces: ${sp.join(', ')}.`, 'src/sim/bases.js')); }
  // the boss match: the expected kit and half the gap, capped; a test run keeps the old match
  { const mk = (boost, level) => Run.newRun({seed: 1704, level: level, grade: 5, floors: 1, gearBoost: boost});
    const S = Run.BOSS_KIT, hp = run => { const f = run.foes.find(q => q.boss || q.kit); return f ? f.maxHp : 0; };
    const rows = [];
    for (const b of [.8, 1, 1.25, 1.6]){ const on = mk(b, 50); S.on = false; const off = mk(b, 50); S.on = true; const K = Run.kitRead(on), E = Run.expectedKit(5);
      const ratio = hp(on)/hp(off), want = Math.max(1/(1 + S.cap), Math.min(1 + S.cap, (E.off + S.half*(K.off - E.off))/K.off)), skill = 1;
      rows.push(`kit ${K.off.toFixed(2)} (expected ${E.off.toFixed(2)}): master's health ${(ratio*100).toFixed(0)}% of a full match`);
      if (Math.abs(ratio - Math.pow(want, 1.35)*skill) > .03) out.push(F('error', A, `A master's health is ${(ratio*100).toFixed(1)}% of a full match for a kit of ${K.off.toFixed(2)} against the expected ${E.off.toFixed(2)}; the rule gives ${(Math.pow(want, 1.35)*100).toFixed(1)}%.`, 'src/sim/run.js partyStrength'));
      if (ratio > Math.pow(1 + S.cap, 1.35) + .01 || ratio < Math.pow(1/(1 + S.cap), 1.35) - .01) out.push(F('error', A, `A master's match moved past its cap (${(ratio*100).toFixed(0)}% of a full match).`, 'src/sim/run.js BOSS_KIT')); }
    out.push(F('info', A, rows.join('; ') + '.', 'src/sim/run.js partyStrength'));
    const t0 = Run.newRun({seed: 1705, floors: 1, gearBoost: 1.4}); S.on = false; const t1 = Run.newRun({seed: 1705, floors: 1, gearBoost: 1.4}); S.on = true;
    if (hp(t0) !== hp(t1)) out.push(F('error', A, 'A test run without a site matched its master differently: test runs keep the M1 tuning.', 'src/sim/run.js kitMatch')); }
  // the Steward fits by the card's numbers
  { const g = G.newGuild(), r = Rg.rng(1706), n = Object.keys(g.heroes).find(k => g.heroes[k].cls !== 'cleric'), h = g.heroes[n]; h.lv = 30; h.gear = I.starterKit(r, h.cls, 30);
    for (const it of Object.values(h.gear)) it.uid = 'i' + (g.nextItem++);
    // a piece the older reckoning likes (fortune and greed) that lowers the hero's damage a second: left in the stash
    const sl = 'helm', cur = h.gear[sl], worse = Object.assign(JSON.parse(JSON.stringify(cur)), {uid: 'i' + (g.nextItem++), power: Math.round(cur.power*.9), affixes: [{st: 'find', v: .6, tier: 4}, {st: 'gold', v: .7, tier: 4}, {st: 'search', v: .8, tier: 4}], name: 'Helm of Test Fortune'});
    const Fw = Run.fitGain(h, worse, sl); if (I.score(worse, h.cls) <= I.score(cur, h.cls)) out.push(F('warn', A, 'The Steward test\'s worse piece is not liked by the older reckoning: the test proves less.', 'tools/police/gearG2.mjs'));
    if (Fw.ok) out.push(F('error', A, `The Steward would fit a piece that lowers ${n}'s ${Fw.main || 'number'} (${(Fw.gain*100).toFixed(1)}%): he fits by the card's numbers.`, 'src/sim/run.js fitGain'));
    const better = Object.assign(JSON.parse(JSON.stringify(h.gear.weapon)), {uid: 'i' + (g.nextItem++), power: Math.round(h.gear.weapon.power*1.12), affixes: [{st: 'dmg', v: .2, tier: 4}, {st: 'crit', v: .06, tier: 4}], name: 'Blade of the Test'});
    g.stash.push(worse, better); g.notes = []; G.stewardEquip(g);
    if (h.gear[sl] === worse || h.gear[sl].uid === worse.uid) out.push(F('error', A, 'stewardEquip fitted a piece that lowers the hero\'s card number.', 'src/sim/guild.js stewardEquip'));
    if (h.gear.weapon.uid !== better.uid) out.push(F('error', A, 'stewardEquip left a clear gain in damage a second in the stash.', 'src/sim/guild.js stewardEquip'));
    const line = (g.notes || []).map(f => f.text).join(' | ');
    if (!/\+\d+(\.\d)?% (damage a second|toughness|healing a second)/.test(line)) out.push(F('error', A, `The feed does not name the gain of what the Steward fitted ("${line}").`, 'src/sim/guild.js fitLine'));
    else out.push(F('info', A, `The Steward's line: "${line}".`, 'src/sim/guild.js fitLine')); }
  // old saves' pieces keep their affixes as they were
  { const dir = path.join(ROOT, 'tools/savecorpus'); let n = 0, changed = 0;
    if (existsSync(dir)) for (const b of readdirSync(dir).filter(b => /^iq-/.test(b)).sort().slice(-2)) for (const f of readdirSync(path.join(dir, b)).filter(f => /day30|day120|late/.test(f))){
      const S = JSON.parse(zlib.brotliDecompressSync(readFileSync(path.join(dir, b, f))).toString('utf8')), raw = S.keys['ironquill.guild']; if (!raw) continue;
      const g0 = JSON.parse(raw), L = SV.loadGuild(raw, null).guild, aff = g => JSON.stringify(Object.values(g.heroes || {}).map(h => Object.values(h.gear || {}).map(it => it && it.affixes)).concat((g.stash || []).map(it => it.affixes)));
      n++; if (aff(g0) !== aff(L)) changed++; }
    if (changed) out.push(F('error', A, `${changed} of ${n} older saves came back with their pieces' affixes changed: what players own is never re-rolled.`, 'src/sim/save.js'));
    else out.push(F('info', A, `${n} older saves keep every piece's affixes as they were.`, 'src/sim/save.js')); }
  // the crones' and bound spirits' trim
  { const M = await imp('src/sim/monsters.js'); if (!(M.FAMILIES.crone.x < 1.03 && M.FAMILIES.bound.x < 1.02)) out.push(F('error', A, 'The crones\' and bound spirits\' tricks are not costed lower (the user\'s yes, 8 Nov).', 'src/sim/monsters.js FAMILIES')); }
  if (!out.some(q => q.sev === 'error')) out.push(F('info', A, 'Ranges, top rolls, the fight affixes\' words, the off hand\'s traits, the boss match, the Steward\'s fit and old pieces all hold.', at));
  return out;
}

/* a contract played with every fight affix on every hero: each acts and leaves its cue; close quarters and far shot on
   a training foe */
export async function live(){
  const out = [], Run = await imp('src/sim/run.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js');
  const { realOpts, gradeSites } = await imp('tools/realopts.mjs');
  const cls = ['paladin', 'ranger', 'mage', 'berserker'], names = ['Brann', 'Wren', 'Odrin', 'Brynja'], seen = {};
  // (a third, harder contract: since fights last and shields come up (sim/blows.js, 11 Dec 2026) a hero falls to a third of their health less often in the first two)
  for (const [gr, seed] of [[3, 1707], [5, 1708], [7, 1711]]){ const r = Rg.rng(seed), site = gradeSites(gr)[0], lv = site.level, heroes = {};
    names.forEach((n, i) => { const gear = I.starterKit(r, cls[i], lv), put = (sl, st, v, sk) => { gear[sl].affixes = (gear[sl].affixes || []).concat([{st, v, tier: 4, sk}]); };
      put('weapon', 'finisher', .25); put('weapon', 'bleed', .25); put('weapon', 'sear', .25); put('amulet', 'chill', .25); put('chest', 'shoulder', .12); put('chest', 'wind', .25); put('ring', 'sworn', .15); put('boots', 'road', .2);
      put('weapon', i % 2 ? 'far' : 'close', .2); put('helm', 'skill', .25, I.TIED[cls[i]][0][0]); heroes[n] = {gear}; });
    const run = Run.newRun(Object.assign({seed, party: names.map((n, i) => ({name: n, cls: cls[i], lv})), guild: {heroes, bonds: {'Brann|Wren': .5, 'Brynja|Odrin': .5}}}, realOpts(site, seed, 5)));
    while (!run.result && run.t < 12000){ run.events.length = 0; Run.step(run); for (const e of run.events) if (e.type === 'afx') seen[e.k] = (seen[e.k] || 0) + 1; } }
  for (const k of ['fin', 'bleed', 'sear', 'chill', 'link', 'wind', 'skill']) if (!seen[k]) out.push(F('error', A, `The fight affix cue "${k}" never showed in three contracts with it on every hero.`, 'src/sim/run.js cue'));
  out.push(F('info', A, `Fight affix cues in three contracts: ${Object.entries(seen).map(([k, v]) => k + ' ' + v).join(', ')}.`, 'src/sim/run.js'));
  // found on the way (savecompat's day-30 save hung in the browser): a party that has pressed on and stands in the lair
  // already must decide there, never wait at it for ever (sim/run.js pickGoal)
  { const { realOpts, gradeSites } = await imp('tools/realopts.mjs'); let stuck = 0, tried = 0;
    for (const [gr, k] of [[2, 0], [3, 1], [5, 0]]){ const site = gradeSites(gr)[k], o = Object.assign(realOpts(site, 1710 + gr, 3), {floors: 1, lts: []});
      const run = Run.newRun(Object.assign({seed: 1710 + gr, party: cls.map((c, i) => ({name: names[i], cls: c, lv: site.level}))}, o)); const d = run.d, X = d.rooms[d.exit]; if (!X) continue; tried++;
      run.pushOn = true; run.arenaSeen = true; run.heroes.forEach((h, i) => { h.x = h.px = X.cx + (i % 2)*.6 - .3; h.y = h.py = X.cy + Math.floor(i/2)*.6 - .3; });
      for (let i = 0; i < 400 && !(run.engaging || run.door || run.doorDone || run.inFight || run.result); i++) Run.step(run);
      if (!(run.engaging || run.door || run.doorDone || run.inFight || run.result)) stuck++; }
    if (stuck) out.push(F('error', A, `${stuck} of ${tried} parties standing in the lair after pressing on never decided to face its master.`, 'src/sim/run.js pickGoal'));
    else out.push(F('info', A, `${tried} parties set down in the lair after pressing on each decide at once.`, 'src/sim/run.js pickGoal')); }
  // close quarters and far shot on a training foe: the measured gain against the affix's value
  const G1 = await imp('tools/police/gearG1.mjs');
  for (const [cls0, st, dd] of [['knight', 'close', .9], ['mage', 'far', 5]]){ const base = await trainer(Run, I, Rg, cls0, null, dd), more = await trainer(Run, I, Rg, cls0, st, dd);
    if (!base || !more){ out.push(F('warn', A, `The ${cls0} never struck the training foe.`, 'tools/police/gearG2.mjs')); continue; }
    const k = more/base - 1; if (k < .12 || k > .3) out.push(F('error', A, `${st === 'close' ? 'Close quarters' : 'Far shot'} at +20% added ${(k*100).toFixed(0)}% damage for a ${cls0} on a foe ${dd} paces away.`, 'src/sim/run.js fightAffix'));
    else out.push(F('info', A, `${st === 'close' ? 'Close quarters' : 'Far shot'} at +20%: +${(k*100).toFixed(0)}% damage measured.`, 'src/sim/run.js fightAffix')); }
  void G1;
  return out;
}
async function trainer(Run, I, Rg, cls, st, dd, secs = 90){
  const r = Rg.rng(1709), lv = 30, gear = I.starterKit(r, cls, lv); if (st) gear.ring.affixes = [{st, v: .2, tier: 4}];
  const run = Run.newRun({seed: 1709, party: [{name: 'Brann', cls, lv}], level: lv, grade: 4, guild: {heroes: {Brann: {gear}}}});
  const h = run.heroes[0]; h.skills = []; run.wx = null; const f = run.foes.find(q => !q.kit && !q.boss && !q.lt); if (!f) return null; run.foes = [f];
  f.k = Object.assign({}, f.k || {}, {armour: 0, block: 0, rate: 1e9, dmg: [0, 0], proj: null, speed: 0, fam: undefined, el: 'physical', trait: null});
  f.affixes = []; f.aura = null; f.hp = f.maxHp = 1e12; f.aware = true; f.elite = false; f.m = null; f.x = f.px = h.x + dd; f.y = f.py = h.y;
  const D = globalThis.__IQ_DEALT = {}; let t0 = null;
  for (let i = 0; i < secs*20; i++){ h.burstCD = 1e9; h.leapCD = 1e9; h.hp = h.maxHp; f.still = 'a training dummy'; f.stillT = run.t; Run.step(run);      /* (the check's own dummy, made never to move or strike: its stand is the case, not a freeze, iq-m5-327) */ if (run.result) break; if (t0 == null && D[cls]){ t0 = run.t; for (const k in D) D[k] = 0; } }
  globalThis.__IQ_DEALT = null; return t0 == null ? null : (D[cls] || 0)/(run.t - t0);
}
