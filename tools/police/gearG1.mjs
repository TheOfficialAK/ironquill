// Checks for iq-m5-158: the equipment spec's G1 and G4 (signed off 7 Nov: "eight equip choices, all as recommended";
// docs/m5-equipment-spec.md, decisions 1A, 2A, 8A and 6A).
//   data   the bases (sim/bases.js): every weapon base has a pace, every trait its words, a name and a tip; every piece
//          makeItem rolls in a weapon or shield kind has its base; damage a second within 5% across each calling's
//          bases on one foe (the card's own numbers); the card's damage a second against a real fight: a hero with no
//          skills striking a training foe that never fights back, measured over minutes (sim/run.js heroFight against
//          the swing, hurt and the dots), within 10% on the average of six fights (seeds 11 to 16, the user 21 Dec); reading a piece never changes a hero or the stash; the card's
//          tips each with a HOW and the handbook page "Reading gear" (all five parts); every tip key the card and THE
//          HAUL open exists; a played contract's haul names every piece worn on the way and every one bagged, none fitted
//          though its card's number fell; the Steward never fits a downgrade by the card (fitGain against readFor over many
//          pieces); a legendary never sold or left behind (the full pack, the stash), the haul's words with numbers; the loot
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
      /* (21 Dec, the user: "Average six fights"): one fight's seed moved the reading by up to 10 points (seed 11 113%, seed 12
         104% on the same game), so the card is judged against the average of six fights, seeds 11 to 16, same 10% allowance */
      const Ms = []; for (let sd = 11; sd <= 16; sd++){ const m = await measure(cls, base, sd); if (m && m.card > 0) Ms.push(m); }
      if (!Ms.length){ out.push(F('warn', 'gear G1', `${cls} with a ${base} never struck the training foe.`, 'tools/police/gearG1.mjs')); continue; }
      const M = {card: Ms.reduce((a, m) => a + m.card, 0)/Ms.length, meas: Ms.reduce((a, m) => a + m.meas, 0)/Ms.length}, k = Ms.reduce((a, m) => a + m.meas/m.card, 0)/Ms.length; rows.push(`${cls} ${base} ${(k*100).toFixed(0)}%`);
      if (Math.abs(k - 1) > .1) out.push(F('error', 'gear G1', `The card says ${M.card.toFixed(1)} damage a second for a ${cls} with a ${base}; six fights measure ${M.meas.toFixed(1)} on average (${(k*100).toFixed(0)}%).`, 'src/sim/run.js heroFight')); }
    out.push(F('info', 'gear G1', `The card's damage a second against six measured fights (seeds 11 to 16, averaged): ${rows.join(', ')}.`, 'src/sim/run.js heroFight')); }
  // reading a piece changes nothing
  { const g = G.newGuild(), r = Rg.rng(77), it = I.makeItem(r, 10, 1, 'epi', {slot: 'weapon', kind: 'sword'}); it.uid = 'i' + (g.nextItem++); g.stash.push(it);
    const before = JSON.stringify([g.heroes, g.stash, g.gold]);
    for (const n of Object.keys(g.heroes)) IR.readFor(g.heroes[n], it); IR.bestForAll(g, it); IR.stewardWord(g, it, 'stash'); IR.conditionOf(g, it);
    if (JSON.stringify([g.heroes, g.stash, g.gold]) !== before) out.push(F('error', 'gear G1', 'Reading a piece (its card) changed a hero, the stash or the gold.', 'src/sim/itemread.js')); }
  // one verdict (the owner, 14 Dec: "it's either better or it's not. if no, pass to the next hero that needs it and it's
  // better gear, if not, scrap, if not worth the scrap, sell"): the card, the shop's row and the pack read sim/verdict.js,
  // better is one overall measure (the Steward's fitGain), and a piece someone gains from never reads "nobody gains"
  { const V = await imp('src/sim/verdict.js'), S = await imp('src/sim/services.js'), g = G.newGuild(); g.realm.seed = 77; let n = 0, give = 0;
    for (let i = 0; i < 60; i++){ const it = I.makeItem(Rg.rng(900 + i), 4 + (i % 9), 1 + (i % 3), ['com', 'unc', 'rar', 'epi'][i % 4]); it.uid = 'v' + i;
      for (const where of ['shop', 'stash']){ if (where === 'stash') g.stash.push(it); const v = V.gearVerdict(g, it, where); n++; if (!v){ out.push(F('error', 'gear G1', `${it.name} has no verdict.`, 'src/sim/verdict.js')); continue; }
        const gains = v.all.filter(b => b.ok), loose = ['none', 'sell', 'scrap'].includes(v.k);
        if (v.k === 'give'){ give++; const b = v.all.find(q => q.name === v.who); if (!b || !b.ok) out.push(F('error', 'gear G1', `${it.name} reads better for ${v.who}, who does not gain from it overall.`, 'src/sim/verdict.js')); }
        if (loose && gains.length && where === 'shop') out.push(F('error', 'gear G1', `${it.name} reads "${v.line}" while ${gains[0].name} gains from it overall.`, 'src/sim/verdict.js'));
        if (/nobody/i.test(v.line) && v.k === 'give') out.push(F('error', 'gear G1', `${it.name}'s verdict says nobody and names who it is for: "${v.line}".`, 'src/sim/verdict.js'));
        if (where === 'shop'){ const u = S.upgradeFor(g, it); if (!!u !== (v.k === 'give') || (u && u.name !== v.who)) out.push(F('error', 'gear G1', `The shop's row and the card disagree on ${it.name}: ${u ? 'better for ' + u.name : 'no one'} against "${v.line}".`, 'src/sim/services.js upgradeFor')); } }
      g.stash.pop(); }
    /* the stash's groups weigh only the hero the Steward's plan names (view/gearlists.js upgradeFor): the same heroes and gains as the verdict's, piece by piece */
    { const GL = await imp('src/view/gearlists.js'); for (let i = 0; i < 60; i++){ const it = I.makeItem(Rg.rng(900 + i), 4 + (i % 9), 1 + (i % 3), ['com', 'unc', 'rar', 'epi'][i % 4]); it.uid = 'w' + i; g.stash.push(it); }
      for (const n of Object.keys(g.heroes)) g.heroes[n].lv = 12;
      const up = new Map(GL.stashGroups(g, 'all').filter(q => q[0] === 'up').flatMap(q => q[3]).map(e => [e.it.uid, e])); let k = 0;
      for (const it of g.stash){ const v = V.gearVerdict(g, it, 'stash'), u = up.get(it.uid), want = v.k === 'give' ? v : null; if (want) k++;
        if (!!u !== !!want || (u && (u.who !== want.who || u.up !== want.gain))) out.push(F('error', 'gear G1', `The stash's list and the card disagree on ${it.name}: ${u ? u.who : 'no one'} against "${v.line}".`, 'src/view/gearlists.js upgradeFor')); }
      if (!k || GL.upgradesWaiting(g) !== k) out.push(F('error', 'gear G1', `The stash says ${GL.upgradesWaiting(g)} upgrades wait; the cards say ${k}.`, 'src/view/gearlists.js upgradesWaiting')); g.stash.length = 0; }
    out.push(F('info', 'gear G1', `One verdict: ${n} readings of 60 pieces in a shop and the stash, ${give} better for someone; the card and the shop's row agree.`, 'src/sim/verdict.js')); }
  // tips and the handbook page
  for (const k of Object.keys(IR.READ_TIPS)){ const t = T.tipOf(k); if (!t || !t.how) out.push(F('error', 'gear G1', `The tip "${k}" has no HOW.`, 'src/sim/itemread.js READ_TIPS')); else if (!t.page) out.push(F('warn', 'gear G1', `The tip "${k}" leads to no handbook page.`, 'src/view/handbook.js KEY_PAGE')); }
  { const P = HB.HANDBOOK.find(p => p.id === 'reading'); if (!P || P.title !== 'Reading gear' || HB.PARTS.some(([k]) => !P[k])) out.push(F('error', 'gear G1', 'The handbook page "Reading gear" is missing or lacks one of its five parts.', 'src/view/handbook.js')); }
  { const src = read('src/view/itemcard.js') + read('src/view/hud.js') + read('src/view/floorloot.js'), keys = new Set();
    for (const m of src.matchAll(/tip\([^)]*?'([a-zA-Z]+)'\)|tip: '([a-zA-Z]+)'/g)) keys.add(m[1] || m[2]);
    for (const k of ['itemCard', 'cardChange', 'wornNow', 'dps', 'tough', 'hps', 'bestFor', 'stewardLine', 'condition', 'socket', 'forgeMark', 'worth', 'itemWho', 'stashRule', 'haul', 'lootBeam', 'verdict', 'overallGain', 'verdictSell', 'verdictScrap', 'cardDetails', 'rollWord']) if (!T.tipOf(k)) out.push(F('error', 'gear G1', `The card's tip "${k}" does not exist.`, 'src/sim/itemread.js READ_TIPS')); }
  // THE HAUL names every piece worn on the way and every one bagged
  { const g = G.newGuild(); g.realm.seed = 1513; const run = Run.newRun({seed: 4151, level: 6, grade: 2, party: Object.keys(g.heroes).slice(0, 4).map(n => ({name: n, cls: g.heroes[n].cls, lv: 6})), guild: g});
    for (let i = 0; i < 200000 && !run.result; i++) Run.step(run);      /* (the bigger dungeons take longer than 40000 steps: the haul went unchecked) */
    if (run.result){ G.settle(g, run); const H = run.result.haul || [], worn = (run.haul || []).length, olds = new Set((run.haul || []).map(w => w.old).filter(Boolean)), bag = run.result.items.filter(it => !olds.has(it)).length;
      if (H.length !== worn + bag) out.push(F('error', 'gear G1', `THE HAUL lists ${H.length} pieces; the contract wore ${worn} on the way and bagged ${bag}.`, 'src/sim/haul.js haulOf'));
      { const dn = H.filter(r => r.who && r.up != null && r.up < Run.FIT.down); if (dn.length) out.push(F('error', 'gear G1', `${dn.length} pieces were put on in the dungeon though their card's number fell (${dn[0].it.name} on ${dn[0].who}: ${(dn[0].up*100).toFixed(1)}%).`, 'src/sim/run.js fitGain')); }      /* (never a downgrade by the card: the owner, 12 and 14 Dec) */
      if (H.some(r => !r.at)) out.push(F('error', 'gear G1', 'A piece in THE HAUL has no word for where it went.', 'src/sim/haul.js whereNow'));
      out.push(F('info', 'gear G1', `A played contract's haul: ${H.length} pieces (${worn} worn on the way), ${[...new Set(H.map(r => r.at))].join(', ')}.`, 'src/sim/haul.js')); }
    else out.push(F('warn', 'gear G1', 'The haul\'s contract did not finish.', 'tools/police/gearG1.mjs')); }
  // THE HAUL never loses a piece its hero stands there in (447, Alastair's photo of 27 Dec: new boots read "no longer with
  // the guild" on the hero wearing them): a legendary is given its name as the contract settles, and the haul finds it after
  { const Hl = await imp('src/sim/haul.js'), Nm = await imp('src/sim/naming.js'), g = G.newGuild(); g.realm.seed = 7; const [a, b] = Object.keys(g.heroes); let k = 0;
    const leg = () => { for (;;){ const q = I.makeItem(Rg.rng(900 + k++), 5, 0, 'leg', null); if (q.pw && !q.unique && !q.dn && !q.set) return q; } }, on = leg(), kept = leg(), gone = leg();
    g.heroes[a].gear[on.slot] = structuredClone(on); g.stash.push(structuredClone(kept)); const was = on.name;
    Hl.FATES.clear(); Hl.NAMED.clear(); Nm.nameHeld(g); const R = Hl.haulOf(g, {result: {items: [kept]}, haul: [{it: on, who: a, slot: on.slot, old: null}, {it: gone, who: b, slot: gone.slot, old: null}]}), row = q => R.find(z => z.who === q);
    if (!row(a) || row(a).at !== 'worn' || row(a).now !== a || row(a).it.name === was || row(a).it.name !== g.heroes[a].gear[on.slot].name) out.push(F('error', 'gear G1', 'A legendary named as the contract settled is lost from THE HAUL though its hero wears it.', 'src/sim/haul.js whereNow, src/sim/naming.js nameHeld'));
    if (!R.some(z => !z.who && z.at === 'stash')) out.push(F('error', 'gear G1', 'A legendary named as it came into the stash is lost from THE HAUL.', 'src/sim/haul.js whereNow'));
    for (const f of Object.keys(Hl.FATE_WORD)){ const w = Hl.fateSays(f, {}, I.MATERIALS); if (f !== 'worn' && (!/^(it|the guild|the squad) /.test(w) || /no longer with/.test(w))) out.push(F('error', 'gear G1', `THE HAUL's words for a piece put off again don't name the piece as what went ("${w}").`, 'src/sim/haul.js fateSays')); } }
  // the Steward never fits a downgrade (the owner, 14 Dec: "it's either better or it's not"; his 12 Dec report, a mace worn
  // at -0.4% damage a second): over many pieces and heroes, no piece fitGain passes (ok, or the dungeon's gain above 0 and
  // not down) lowers the number its card leads with, and the Steward and the card read the same number
  { const g = G.newGuild(), r = Rg.rng(31); let n = 0, bad = null, mism = null, held = 0, swap = null;
    for (const lv of [5, 18, 34]) for (const h0 of Object.values(g.heroes)){ const h = Object.assign({}, h0, {lv, gear: I.starterKit(r, h0.cls, lv)});
      for (let i = 0; i < 120; i++){ const it = I.makeItem(r, lv + (i % 7) - 3, 2, ['unc', 'rar', 'epi', 'leg'][i % 4], i % 2 ? {slot: 'weapon'} : null); if (!I.canUse(h.cls, it, lv)) continue;      /* (weapons half the time: a front hero's weapon is where a blend can hide a fall in damage) */
        const sl = I.slotFor(h, it), Fg = Run.fitGain(h, it, sl), Rd = IR.readFor(h, it, sl), d = Rd.ch[Rd.main]; n++;
        if (Fg.cm !== Rd.main && !mism) mism = `${h.cls} ${it.slot}: the Steward reads ${Fg.cm}, the card ${Rd.main}`;
        if ((Fg.ok || (Fg.gain > 0 && !Fg.down)) && d < Run.FIT.down && !bad) bad = `${it.name} on a ${h.cls}: ${(d*100).toFixed(2)}% ${Rd.main}`;
        if (Fg.gain > 0 && Fg.down) held++;
        // (458) with the piece on, the one it replaced is never the better one again: two chest pieces changed places every hour
        if (Fg.ok && Fg.cur && !swap){ const h2 = Object.assign({}, h, {gear: Object.assign({}, h.gear, {[sl]: it})}); if (Run.fitGain(h2, Fg.cur, sl).ok) swap = `${it.name} and ${Fg.cur.name} on a ${h.cls}`; }
      } }
    // the pair itself, and many alike: a tough chest piece against a plain one that hits harder close by
    { const plain = {slot: 'chest', kind: 'leather', rar: 'unc', name: 'Plain Brigandine', ic: 'chest', power: 556, affixes: [{st: 'close', v: .174, tier: 4}], at: 'studded'};
      const bells = v => ({slot: 'chest', kind: 'leather', rar: 'epi', name: 'Brigandine of Quiet Bells', ic: 'chest', power: 786, affixes: [{st: 'shoulder', v: .089, tier: 5}, {st: 'armour', v: v, tier: 5}, {st: 'wind', v: .261, tier: 5}], at: 'studded'});
      for (const h0 of Object.values(g.heroes)) for (const lv of [60, 92, 100]) for (let v = 0; v < .16 && !swap; v += .005){ const kit = I.starterKit(r, h0.cls, lv), a = bells(v), H = c => Object.assign({}, h0, {lv, gear: Object.assign({}, kit, {chest: c})});
        if (Run.fitGain(H(plain), a, 'chest').ok && Run.fitGain(H(a), plain, 'chest').ok) swap = `${a.name} and ${plain.name} on a ${h0.cls}`; } }
    if (swap) out.push(F('error', 'gear G1', `Two pieces each read as better than the other, so they change places for ever (${swap}).`, 'src/sim/run.js fitOf'));
    if (bad) out.push(F('error', 'gear G1', `The Steward would fit a piece whose card's number falls (${bad}).`, 'src/sim/run.js fitGain'));
    if (mism) out.push(F('error', 'gear G1', `The Steward and the card lead with different numbers (${mism}).`, 'src/sim/run.js cardMain'));
    out.push(F('info', 'gear G1', `Downgrades by the card: ${n} pieces read, ${held} with a blended gain but a falling card number held back.`, 'src/sim/run.js fitGain')); }
  // a legendary is never sold or left behind (the owner, 12 and 20 Dec): wanted, it is kept whatever the load; wanted by
  // nobody, salvaged. The road's pack sheds nothing to the roadside; each piece's fate in the haul says what came of it
  { const P = await imp('src/sim/pack.js'), Hl = await imp('src/sim/haul.js');
    const g = G.newGuild(); g.realm.seed = 7; const names = Object.keys(g.heroes); g.realm.trip = {party: names.slice(0, 4), phase: 'road', site: 's1', dest: 's1'}; g.gold = 0; Hl.FATES.clear();
    const r = Rg.rng(5), pk = P.fixPack(g); for (let i = 0; i < 40; i++){ const it = I.makeItem(r, 1, 0, i % 4 ? 'com' : 'leg', null); it.uid = 'gg' + i; it.got = {at: 0}; if (it.rar === 'leg') it.power = 400; pk.items.push(it); }
    let W = null; for (let sd = 1; sd < 60 && !W; sd++){ const q = I.makeItem(Rg.rng(sd), 2, 0, 'leg', null); if (G.wantedBy(g, q)) W = q; }      /* (a legendary someone in the guild would wear better) */
    if (W){ W.uid = 'ggW'; W.got = {at: 0}; pk.items.push(W); } else out.push(F('warn', 'gear G1', 'No legendary a hero would wear was found to test the full pack with.', 'tools/police/gearG1.mjs'));
    const wanted = !!W, legs = pk.items.filter(q => q.rar === 'leg' && q !== W); P.fitPack(g);
    if (pk.lost) out.push(F('error', 'gear G1', `The pack left ${pk.lost} pieces on the road; with no gold for a carrier they are salvaged.`, 'src/sim/pack.js fitPack'));
    if (P.packFaults(g).length) out.push(F('error', 'gear G1', `The pack after lightening: ${P.packFaults(g)[0]}.`, 'src/sim/pack.js fitPack'));
    for (const it of legs) if (!pk.items.includes(it)){ const f = Hl.whereNow(g, it); if (!['salvaged', 'learned'].includes(f.fate) || !f.mats) out.push(F('error', 'gear G1', `A legendary nobody can use went "${f.fate}" from the full pack; it should be salvaged for its materials.`, 'src/sim/pack.js fitPack')); }
    if (wanted && !pk.items.includes(W)) out.push(F('error', 'gear G1', `A legendary someone would wear went "${Hl.whereNow(g, W).fate}" from the full pack; wanted, it stays whatever the load.`, 'src/sim/pack.js fitPack'));
    const g2 = G.newGuild(); g2.realm.seed = 9; Hl.FATES.clear(); const L = I.makeItem(Rg.rng(3), 1, 0, 'leg', null); L.uid = 'ggL'; L.power = 400; g2.stash.push(L); G.clearStash(g2);
    const f2 = Hl.whereNow(g2, L); if (g2.stash.includes(L) || !['salvaged', 'learned', 'sealed'].includes(f2.fate) || !f2.mats) out.push(F('error', 'gear G1', `A legendary nobody can use in the stash went "${f2.fate}"; it should be salvaged for its materials.`, 'src/sim/guild.js clearStash'));
    for (const rar of ['leg', 'anc']) if (G.scrapOrSell(g2, {rar, power: 1, slot: 'ring', affixes: []}, null, false) !== 'scrap' || G.clearWay(g2, {rar, power: 1, slot: 'ring', affixes: []}, null) === 'sell') out.push(F('error', 'gear G1', `The Steward's rule would sell a piece of rarity ${rar}; a legendary or ancestral is never sold.`, 'src/sim/guild.js scrapOrSell'));
    if (/sold or left behind/.test(read('src/sim/haul.js'))) out.push(F('error', 'gear G1', 'The haul still says "sold or left behind": each piece says what came of it.', 'src/sim/haul.js FATE_WORD'));
    if (Hl.fateWords('sold', {gold: 290}) !== 'sold for 290 gold' || Hl.fateWords('salvaged', {mats: {essence: 3, ember: 1}}, I.MATERIALS) !== 'salvaged into 3 grave essence and 1 ember shard' || Hl.fateWords('stash', {forWho: 'Wren Ashdown'}) !== 'to the stash for Wren') out.push(F('error', 'gear G1', 'The haul\'s words for a sale, a salvage or a kept piece lost their numbers.', 'src/sim/haul.js fateWords')); }
  // view only: the loot moment and the card write nothing to a run, a hero, a piece or the guild (the card's main button
  // runs an act the game already has, from view/cardacts.js)
  for (const f of ['src/view/floorloot.js', 'src/view/itemcard.js', 'src/sim/itemread.js']){ const s = read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    const bad = s.match(/\b(run|it|h|hh|G|dr|drop)\.(?!called\b)[a-zA-Z_]+\s*(\+|-)?=(?!=)/g); if (bad) out.push(F('error', 'gear G1', `${f} writes to the game's state (${[...new Set(bad)].slice(0, 4).join(', ')}): the loot moment and the card are view only.`, f)); }
  // worn is worn, in a dungeon too (433, the user, 25 Dec: gloves tapped on their wearer's own page read "Better for" someone
  // else): a contract's heroes carry copies of their gear, and the card finds the wearer among them
  { const C = await imp('src/view/itemcard.js'), g4 = G.newGuild(), n = Object.keys(g4.heroes)[0], h = structuredClone(g4.heroes[n]); h.name = n; const it = I.makeItem(Rg.rng(5), 1, 0, 'rar', {slot: 'ring', kind: 'ring'}); h.gear.ring = it;
    const hud = {_run: {heroes: [h, {name: 'Osk Venn', ally: 1, guild: 'Another guild', gear: {ring: I.makeItem(Rg.rng(6), 1, 0, 'rar', {slot: 'ring', kind: 'ring'})}}]}}, who = z => (C.wearing(hud, C.nowGuild(hud, g4), z) || {}).name;
    if (who(it) !== n || who(hud._run.heroes[1].gear.ring) !== 'Osk Venn' || who(g4.heroes[n].gear.weapon) !== n || who(I.makeItem(Rg.rng(7), 1, 0, 'rar', {slot: 'ring', kind: 'ring'})) || g4.heroes[n].gear.ring === it) out.push(F('error', 'gear G1', 'The item card does not say who wears a piece during a contract: it reads as a loose piece and offers it to someone else.', 'src/view/itemcard.js wearing')); }
  if (!out.some(q => q.sev === 'error')) out.push(F('info', 'gear G1', 'Bases, the card\'s numbers, its tips and handbook page, THE HAUL and the view-only loot moment all hold.', at));
  return out;
}
