// Checks for iq-m5-158: the equipment spec's G1 and G4 (signed off 7 Nov: "eight equip choices, all as recommended";
// docs/m5-equipment-spec.md, decisions 1A, 2A, 8A and 6A).
//   data   the bases (sim/bases.js): every weapon base has a pace, every trait its words, a name and a tip; every piece
//          makeItem rolls in a weapon or shield kind has its base; damage a second within 5% across each calling's
//          bases on one foe (the card's own numbers); the card's damage a second against a real fight: a hero with no
//          skills striking a training foe that never fights back, measured over minutes (sim/run.js heroFight against
//          the swing, hurt and the dots), within 10%; reading a piece never changes a hero or the stash; the card's
//          tips each with a HOW and the handbook page "Reading gear" (all five parts); every tip key the card and THE
//          HAUL open exists; a played contract's haul names every piece worn on the way and every one bagged; the loot
//          moment and the card are view only (no write to a run, a hero, a piece or the guild in their files)
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const at = 'src/sim/bases.js';

/* a calling striking a training foe (no armour, no block, never hits back) for secs: measured damage a second against
   the card's (heroFight), with the weapon of the base given */
export async function measure(cls, base, seed = 11, secs = 180){
  const Run = await imp('src/sim/run.js'), I = await imp('src/sim/items.js'), B = await imp('src/sim/bases.js'), Rg = await imp('src/sim/rng.js');
  const r = Rg.rng(seed), lv = 30, gear = I.starterKit(r, cls, lv);
  if (base){ const it = I.makeItem(r, lv, 2, 'epi', {slot: 'weapon', kind: B.BASES[base].kind}); it.base = base; it.name = base + ' of the Test'; gear.weapon = it; }
  // (Grade II: the card reads the dungeon's own pace; from Grade III an ordinary fight lasts longer again, sim/blows.js BLOW.lesser)
  const run = Run.newRun({seed, party: [{name: 'Brann', cls, lv}], level: lv, grade: 2, guild: {heroes: {Brann: {gear}}}});
  const h = run.heroes[0]; h.skills = []; run.wx = null;
  const f = run.foes.find(q => !q.kit && !q.boss && !q.lt); if (!f) return null; run.foes = [f];
  f.k = Object.assign({}, f.k || {}, {armour: 0, block: 0, rate: 1e9, dmg: [0, 0], proj: null, speed: 0, fam: undefined, el: 'physical', trait: null});
  f.affixes = []; f.aura = null; f.meetsNone = true; f.hp = f.maxHp = 1e12; f.aware = true; f.elite = false; f.m = null; f.x = f.px = h.x + .9; f.y = f.py = h.y;      // (meetsNone: no shield raised, no step aside, sim/blows.js)
  const D = globalThis.__IQ_DEALT = {}; let t0 = null;
  for (let i = 0; i < secs*20; i++){ h.burstCD = 1e9; h.leapCD = 1e9; h.hp = h.maxHp; Run.step(run); if (run.result) break; if (t0 == null && D[cls]){ t0 = run.t; for (const k in D) D[k] = 0; } }
  globalThis.__IQ_DEALT = null;
  if (t0 == null) return null;
  return {meas: (D[cls] || 0)/(run.t - t0), card: Run.heroFight(h).dps};
}

export async function data(){
  const out = [], Run = await imp('src/sim/run.js'), I = await imp('src/sim/items.js'), B = await imp('src/sim/bases.js'), Rg = await imp('src/sim/rng.js');
  const IR = await imp('src/sim/itemread.js'), T = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), G = await imp('src/sim/guild.js');
  // the bases: paces, traits, words, tips
  for (const [n, b] of Object.entries(B.BASES)){
    if (!['shield', 'hatchet', 'quiver', 'tome', 'lute'].includes(b.kind) && !B.PACE[b.pace]) out.push(F('error', 'gear G1', `The base ${n} has no pace.`, at));
    if (b.trait && (!B.TRAIT_WORDS[b.trait] || !B.TRAIT_NAME[b.trait] || B.BASE_TUNE[b.trait] == null)) out.push(F('error', 'gear G1', `The trait of ${n} (${b.trait}) lacks its words, its name or its number.`, at));
    if (b.trait && !T.tipOf('base:' + b.trait)) out.push(F('error', 'gear G1', `The trait of ${n} has no tip.`, 'src/sim/itemread.js READ_TIPS')); }
  for (const p of Object.keys(B.PACE)) if (!T.tipOf('pace:' + p)) out.push(F('error', 'gear G1', `The ${p} pace has no tip.`, 'src/sim/itemread.js READ_TIPS'));
  // every rolled weapon and shield has its base; older pieces read it from their name
  { const r = Rg.rng(1510); let miss = 0;
    for (let i = 0; i < 600; i++){ const slot = i % 2 ? 'weapon' : 'offhand', it = I.makeItem(r, 20 + i % 60, i % 4, ['com', 'unc', 'rar', 'epi', 'leg'][i % 5], {slot}); if (slot === 'offhand' && !['shield', 'hatchet', 'dagger'].includes(it.kind)) continue;
      const old = Object.assign({}, it); delete old.base; if (!B.baseOf(it) || (!it.unique && B.baseOf(old) !== B.baseOf(it))) miss++; }
    if (miss) out.push(F('error', 'gear G1', `${miss} rolled weapons or shields have no base, or a different one read from their name.`, at + ' baseOf')); }
  // damage a second within 5% across each calling's bases (the card's numbers, on one foe)
  { const spread = [];
    for (const cls of Object.keys(I.KIT)){ const r = Rg.rng(5), gear = I.starterKit(r, cls, 30), w = I.makeItem(r, 30, 2, 'epi', {slot: 'weapon', kind: I.KIT[cls].weapon[0]}); w.affixes = [];
      const v = []; for (const [b, Bb] of Object.entries(B.BASES)) if (I.KIT[cls].weapon.includes(Bb.kind)) v.push([b, Run.heroFight({cls, lv: 30}, Object.assign({}, gear, {weapon: Object.assign({}, w, {kind: Bb.kind, base: b, name: b})})).dps]);
      const mx = Math.max(...v.map(q => q[1])), mn = Math.min(...v.map(q => q[1])), k = mx/mn - 1; spread.push(`${cls} ${(k*100).toFixed(1)}%`);
      if (k > .05 + 1e-9) out.push(F('error', 'gear G1', `${cls}: damage a second differs by ${(k*100).toFixed(1)}% across the bases (${v.map(([b, d]) => b + ' ' + d.toFixed(1)).join(', ')}); the spec allows about 5%.`, at)); }
    out.push(F('info', 'gear G1', `Damage a second across each calling's bases: ${spread.join(', ')}.`, at)); }
  // the card's damage a second against a real fight
  { const rows = [];
    for (const [cls, base] of [['knight', 'Broadsword'], ['paladin', 'Mace'], ['berserker', 'War Axe'], ['rogue', 'Dirk'], ['rogue', 'Curved Dagger'], ['ranger', 'Longbow'], ['ranger', 'Recurve'], ['mage', 'Rod'], ['warlock', 'Staff'], ['bard', 'Arming Sword']]){
      const M = await measure(cls, base); if (!M){ out.push(F('warn', 'gear G1', `${cls} with a ${base} never struck the training foe.`, 'tools/police/gearG1.mjs')); continue; }
      const k = M.meas/M.card; rows.push(`${cls} ${base} ${(k*100).toFixed(0)}%`);
      if (Math.abs(k - 1) > .1) out.push(F('error', 'gear G1', `The card says ${M.card.toFixed(1)} damage a second for a ${cls} with a ${base}; a fight measures ${M.meas.toFixed(1)} (${(k*100).toFixed(0)}%).`, 'src/sim/run.js heroFight')); }
    out.push(F('info', 'gear G1', `The card's damage a second against a measured fight: ${rows.join(', ')}.`, 'src/sim/run.js heroFight')); }
  // reading a piece changes nothing
  { const g = G.newGuild(), r = Rg.rng(77), it = I.makeItem(r, 10, 1, 'epi', {slot: 'weapon', kind: 'sword'}); it.uid = 'i' + (g.nextItem++); g.stash.push(it);
    const before = JSON.stringify([g.heroes, g.stash, g.gold]);
    for (const n of Object.keys(g.heroes)) IR.readFor(g.heroes[n], it); IR.bestForAll(g, it); IR.stewardWord(g, it, 'stash'); IR.conditionOf(g, it);
    if (JSON.stringify([g.heroes, g.stash, g.gold]) !== before) out.push(F('error', 'gear G1', 'Reading a piece (its card) changed a hero, the stash or the gold.', 'src/sim/itemread.js')); }
  // tips and the handbook page
  for (const k of Object.keys(IR.READ_TIPS)){ const t = T.tipOf(k); if (!t || !t.how) out.push(F('error', 'gear G1', `The tip "${k}" has no HOW.`, 'src/sim/itemread.js READ_TIPS')); else if (!t.page) out.push(F('warn', 'gear G1', `The tip "${k}" leads to no handbook page.`, 'src/view/handbook.js KEY_PAGE')); }
  { const P = HB.HANDBOOK.find(p => p.id === 'reading'); if (!P || P.title !== 'Reading gear' || HB.PARTS.some(([k]) => !P[k])) out.push(F('error', 'gear G1', 'The handbook page "Reading gear" is missing or lacks one of its five parts.', 'src/view/handbook.js')); }
  { const src = read('src/view/itemcard.js') + read('src/view/hud.js') + read('src/view/floorloot.js'), keys = new Set();
    for (const m of src.matchAll(/tip\([^)]*?'([a-zA-Z]+)'\)|tip: '([a-zA-Z]+)'/g)) keys.add(m[1] || m[2]);
    for (const k of ['itemCard', 'cardChange', 'wornNow', 'dps', 'tough', 'hps', 'bestFor', 'stewardLine', 'condition', 'socket', 'forgeMark', 'worth', 'itemWho', 'stashRule', 'haul', 'lootBeam']) if (!T.tipOf(k)) out.push(F('error', 'gear G1', `The card's tip "${k}" does not exist.`, 'src/sim/itemread.js READ_TIPS')); }
  // THE HAUL names every piece worn on the way and every one bagged
  { const g = G.newGuild(); g.realm.seed = 1513; const run = Run.newRun({seed: 4151, level: 6, grade: 2, party: Object.keys(g.heroes).slice(0, 4).map(n => ({name: n, cls: g.heroes[n].cls, lv: 6})), guild: g});
    for (let i = 0; i < 200000 && !run.result; i++) Run.step(run);      /* (the bigger dungeons take longer than 40000 steps: the haul went unchecked) */
    if (run.result){ G.settle(g, run); const H = run.result.haul || [], worn = (run.haul || []).length, olds = new Set((run.haul || []).map(w => w.old).filter(Boolean)), bag = run.result.items.filter(it => !olds.has(it)).length;
      if (H.length !== worn + bag) out.push(F('error', 'gear G1', `THE HAUL lists ${H.length} pieces; the contract wore ${worn} on the way and bagged ${bag}.`, 'src/sim/haul.js haulOf'));
      { const dn = H.filter(r => r.who && r.up != null && r.up < -.0005); if (dn.length) out.push(F('error', 'gear G1', `${dn.length} pieces were put on in the dungeon though their card's number fell (${dn[0].it.name} on ${dn[0].who}: ${(dn[0].up*100).toFixed(1)}%).`, 'src/sim/run.js fitGain')); }      /* (never a downgrade by the card, the user, 12 Dec) */
      if (H.some(r => !r.at)) out.push(F('error', 'gear G1', 'A piece in THE HAUL has no word for where it went.', 'src/sim/haul.js whereNow'));
      out.push(F('info', 'gear G1', `A played contract's haul: ${H.length} pieces (${worn} worn on the way), ${[...new Set(H.map(r => r.at))].join(', ')}.`, 'src/sim/haul.js')); }
    else out.push(F('warn', 'gear G1', 'The haul\'s contract did not finish.', 'tools/police/gearG1.mjs')); }
  // a legendary is never sold or left behind (the user, 12 Dec): wanted, it is kept; wanted by nobody, salvaged. The road's
  // pack sheds nothing to the roadside, and every piece's fate in the haul says what came of it in numbers
  { const P = await imp('src/sim/pack.js'), Hl = await imp('src/sim/haul.js'), Rg = await imp('src/sim/rng.js');
    const g = G.newGuild(); g.realm.seed = 7; const names = Object.keys(g.heroes); g.realm.trip = {party: names.slice(0, 4), phase: 'road', site: 's1', dest: 's1'}; g.gold = 0; Hl.FATES.clear();
    const r = Rg.rng(5), pk = P.fixPack(g); for (let i = 0; i < 40; i++){ const it = I.makeItem(r, 1, 0, i % 4 ? 'com' : 'leg', null); it.uid = 'gg' + i; it.got = {at: 0}; if (it.rar === 'leg') it.power = 400; pk.items.push(it); }
    const legs = pk.items.filter(q => q.rar === 'leg'); P.fitPack(g);
    if (pk.lost) out.push(F('error', 'gear G1', `The pack left ${pk.lost} pieces on the road; with no gold for a carrier they are salvaged.`, 'src/sim/pack.js fitPack'));
    for (const it of legs) if (!pk.items.includes(it)){ const f = Hl.whereNow(g, it); if (!['salvaged', 'learned'].includes(f.fate)) out.push(F('error', 'gear G1', `A legendary nobody can use went "${f.fate}" from the full pack; it should be salvaged.`, 'src/sim/pack.js fitPack')); }
    const g2 = G.newGuild(); g2.realm.seed = 9; Hl.FATES.clear(); const L = I.makeItem(Rg.rng(3), 1, 0, 'leg', null); L.uid = 'ggL'; L.power = 400; g2.stash.push(L); G.clearStash(g2);
    const f2 = Hl.whereNow(g2, L); if (g2.stash.includes(L) || !['salvaged', 'learned', 'sealed'].includes(f2.fate) || !f2.mats) out.push(F('error', 'gear G1', `A legendary nobody can use in the stash went "${f2.fate}"; it should be salvaged for its materials.`, 'src/sim/guild.js clearStash'));
    if (/sold or left behind/.test(read('src/sim/haul.js'))) out.push(F('error', 'gear G1', 'The haul still says "sold or left behind": each piece says what came of it.', 'src/sim/haul.js FATE_WORD'));
    if (Hl.fateWords('sold', {gold: 290}) !== 'sold for 290 gold' || !/^salvaged into 3 grave essence and 1 ember shard$/.test(Hl.fateWords('salvaged', {mats: {essence: 3, ember: 1}}, I.MATERIALS)) || Hl.fateWords('stash', {forWho: 'Wren Ashdown'}) !== 'to the stash for Wren') out.push(F('error', 'gear G1', 'The haul\'s words for a sale, a salvage or a kept piece lost their numbers.', 'src/sim/haul.js fateWords')); }
  // view only: the loot moment and the card write nothing to a run, a hero, a piece or the guild
  for (const f of ['src/view/floorloot.js', 'src/view/itemcard.js', 'src/sim/itemread.js']){ const s = read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    const bad = s.match(/\b(run|it|h|hh|G|dr|drop)\.(?!called\b)[a-zA-Z_]+\s*(\+|-)?=(?!=)/g); if (bad) out.push(F('error', 'gear G1', `${f} writes to the game's state (${[...new Set(bad)].slice(0, 4).join(', ')}): the loot moment and the card are view only.`, f)); }
  if (!out.some(q => q.sev === 'error')) out.push(F('info', 'gear G1', 'Bases, the card\'s numbers, its tips and handbook page, THE HAUL and the view-only loot moment all hold.', at));
  return out;
}
