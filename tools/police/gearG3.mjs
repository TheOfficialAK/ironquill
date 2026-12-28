// Checks for iq-m5-199: the equipment spec's G3 (signed off 7 Nov: "eight equip choices, all as recommended";
// docs/m5-equipment-spec.md, decision 5A): the library of legendary powers, the Armourer's Roll and imprinting, and the
// generic legendaries' art.
//   data   the library: about 45 powers, four or more for each calling and some for anyone; each tied to a real skill of
//          its calling that comes round (not a passive), a known mechanic, a range low to high, words with its
//          strength, a chronicle line, a look the view draws, a tip with a HOW and a page; sized within the uniques'
//          band (the card's reckoning at the ancestral's top, at most a fifth of the hero's seat number); 4,000
//          legendary and ancestral finds: every power rolls, each inside its range (an ancestral above the
//          legendary's), on a piece a calling of its can wear, the named uniques a rarer share; the Steward counts a
//          power (a piece the same but for its power is fitted over the plain one); the Roll keeps each item once
//          (salvaged: gone from the stash, learned; a weaker one does not lower the Roll; imprinting turns the same
//          piece legendary, nothing doubled or lost); old saves' pieces unchanged (no power added, no unique taken);
//          every legendary and ancestral base has its art in hand (every calling, band), an icon and a floor sprite;
//          the reforge says its range before it is paid for
//   live   contracts with every power worn by a hero of its calling who carries its skill: each fires (its 'power'
//          event and name), and each look draws on a stand-in canvas without a throw
import path from 'path';
import zlib from 'zlib';
import { readFileSync, readdirSync, existsSync } from 'fs';
import { ROOT, F, read } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const at = 'src/sim/powers.js', A = 'gear G3';
const MECH = new Set(['boost', 'long', 'more', 'wide', 'echo', 'mend', 'wardAlly', 'wardTgt', 'vuln', 'chill', 'burst', 'proc', 'lowDmg', 'fightWard', 'killHeal', 'killHaste', 'killCd', 'firstCrit', 'bell', 'riposte', 'steady', 'lantern']);

export async function data(){
  const out = [], Run = await imp('src/sim/run.js'), I = await imp('src/sim/items.js'), P = await imp('src/sim/powers.js'), Rg = await imp('src/sim/rng.js');
  const SK = await imp('src/sim/skills.js'), T = await imp('src/view/tips.js'), FX = await imp('src/view/powerfx.js'), G = await imp('src/sim/guild.js'), FG = await imp('src/sim/forge.js'), SV = await imp('src/sim/save.js');
  const ids = Object.keys(P.POWERS), runSrc = read('src/sim/run.js');
  // the library
  if (ids.length < 40 || ids.length > 50) out.push(F('error', A, `The library holds ${ids.length} powers; the spec asks for about 45.`, at));
  for (const c of ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard']){ const n = ids.filter(id => P.POWERS[id][1] === c).length; if (n < 4) out.push(F('error', A, `The ${c} has ${n} powers; four or five each.`, at)); }
  if (ids.filter(id => P.POWERS[id][1] === 'any').length < 5) out.push(F('error', A, 'Too few powers any calling can use.', at));
  const names = new Set();
  for (const id of ids){ const [name, cls, slots, mech, sk, [lo, hi], unit, words, say, look] = P.POWERS[id];
    if (names.has(name)) out.push(F('error', A, `Two powers share the name ${name}.`, at)); names.add(name);
    if (!MECH.has(mech) || !runSrc.includes(`'${mech}'`) && !new RegExp(`\\b${mech}\\b`).test(runSrc)) out.push(F('error', A, `${name}: its mechanic "${mech}" is not played by the fight.`, 'src/sim/run.js'));
    if (sk){ const q = (SK.SKILLS[cls] || {})[sk]; if (!q) out.push(F('error', A, `${name} is tied to ${sk}, not a ${cls}'s skill.`, at)); else if (q[2] === 'passive' || !(q[3] > 0)) out.push(F('error', A, `${name} is tied to ${q[0]}, which never comes round.`, at)); else if (!words.includes(q[0])) out.push(F('error', A, `${name}'s words do not name ${q[0]}.`, at)); }
    if (!(lo < hi) || !/^[woaj]+$/.test(slots) || !words.includes('{v}') || !say || !['pc', 's', 'luck'].includes(unit)) out.push(F('error', A, `${name} is incomplete (range, slots, words or unit).`, at));
    if (!FX.PW_LIFE[look]) out.push(F('error', A, `${name}'s look "${look}" is not drawn by the view.`, 'src/view/powerfx.js'));
    const t = T.tipOf('power:' + id); if (!t || !t.how || !t.page) out.push(F('error', A, `${name} has no tip with a HOW and a page.`, 'src/sim/itemread.js'));
    // sized like the uniques: the card's reckoning at the ancestral's top
    const h = {cls: cls === 'any' ? 'knight' : cls, lv: 50}, Fv = P.powerFit(id, hi*P.POW_ANC, h, null), mx = Math.max(Fv.dps, Fv.tough, Fv.hps);
    if (mx > .2 || mx < 0) out.push(F('error', A, `${name} at its strongest gives ${(mx*100).toFixed(0)}% of a seat's number: past the uniques' band (a fifth at most).`, at + ' FITK')); }
  for (const k of ['legPower', 'powerRange', 'powerIdle', 'roll', 'imprint', 'rollLearn', 'reforgePlan']){ const t = T.tipOf(k); if (!t || !t.how) out.push(F('error', A, `The tip "${k}" is missing or has no HOW.`, 'src/sim/itemread.js READ_TIPS')); }
  // rolls
  { const r = Rg.rng(1821), seen = {}; let n = 0, uq = 0, outside = 0, wrong = 0;
    for (let i = 0; i < 4000; i++){ const rar = i % 3 ? 'leg' : 'anc', it = I.makeItem(r, 20 + i % 70, i % 4, rar); n++;
      if (it.unique){ uq++; continue; } if (!it.pw){ out.push(F('error', A, `A ${rar} ${it.name} rolled neither a unique nor a power.`, 'src/sim/items.js makeItem')); break; }
      const R = P.powerRange(it.pw.id, rar === 'anc'); seen[it.pw.id] = (seen[it.pw.id] || 0) + 1; if (it.pw.v < R[0] - .001 || it.pw.v > R[1] + .001) outside++;
      const c = P.POWERS[it.pw.id][1]; if (c !== 'any' && !I.canUse(c, it)) wrong++; }
    const miss = ids.filter(id => !seen[id]); if (miss.length) out.push(F('error', A, `${miss.length} powers never rolled in ${n} finds: ${miss.join(', ')}.`, 'src/sim/items.js makeItem'));
    if (outside) out.push(F('error', A, `${outside} powers rolled outside their range.`, 'src/sim/items.js makeItem'));
    if (wrong) out.push(F('error', A, `${wrong} pieces carry a power of a calling that cannot wear them.`, 'src/sim/powers.js powersFor'));
    const k = uq/n; if (k < .12 || k > .4) out.push(F('error', A, `${(k*100).toFixed(0)}% of legendary and ancestral finds are named uniques; they should be the rarer finds.`, 'src/sim/powers.js UNIQUE_SHARE'));
    out.push(F('info', A, `${n} legendary and ancestral finds: ${(k*100).toFixed(0)}% named uniques, ${Object.keys(seen).length} powers rolled.`, at)); }
  // the Steward counts a power
  { const g = G.newGuild(), r = Rg.rng(1822), n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'paladin') || Object.keys(g.heroes)[0], h = g.heroes[n]; h.lv = 40; h.gear = I.starterKit(r, h.cls, 40);
    const base = I.makeItem(r, 40, 2, 'epi', {slot: 'amulet', kind: 'amulet'}), withP = Object.assign(JSON.parse(JSON.stringify(base)), {rar: 'leg', pw: {id: h.cls === 'paladin' ? 'sunward' : 'lastlight', v: .4}});
    const f0 = Run.fitGain(h, base, 'amulet'), f1 = Run.fitGain(h, withP, 'amulet');
    if (!(f1.gain > f0.gain)) out.push(F('error', A, `The Steward's reckoning does not count a power (${(f0.gain*100).toFixed(1)}% plain, ${(f1.gain*100).toFixed(1)}% with it).`, 'src/sim/run.js heroFight'));
    else out.push(F('info', A, `The Steward counts a power: ${n}'s amulet ${(f0.gain*100).toFixed(1)}% plain, ${(f1.gain*100).toFixed(1)}% with ${P.POWERS[withP.pw.id][0]}.`, 'src/sim/run.js heroFight')); }
  // the Roll and imprinting keep every item once
  { const g = G.newGuild(), r = Rg.rng(1823); g.rooms = Object.assign({}, g.rooms, {forge: 3}); g.gold = 1e9; g.materials = {scrap: 999, dust: 999, essence: 999, ember: 999}; FG.fixForge(g); g.forge.journeyman = true;
    const mk = (rar, pid, v) => { let it; for (let k = 0; k < 400; k++){ it = I.makeItem(r, 40, 2, rar, {slot: 'amulet', kind: 'amulet'}); if (!pid || (it.pw && it.pw.id === pid)) break; } if (pid && v != null){ it.pw = {id: pid, v}; } it.uid = 'i' + (g.nextItem++); return it; };
    const a = mk('leg', 'sunward', .4), b = mk('leg', 'sunward', .32); g.stash.push(a, b); const n0 = g.stash.length;
    G.salvage(g, a.uid); G.salvage(g, b.uid); const R = FG.fixRoll(g);
    if (g.stash.length !== n0 - 2 || g.stash.includes(a) || g.stash.includes(b)) out.push(F('error', A, 'Salvaging legendaries for the Roll left them in the stash.', 'src/sim/guild.js salvage'));
    if (!R.sunward || Math.abs(R.sunward.v - .4) > 1e-9) out.push(F('error', A, `The Roll does not keep the best strength learned (holds ${R.sunward && R.sunward.v}).`, 'src/sim/forge.js learnPower'));
    const e = I.makeItem(r, 40, 2, 'epi', {slot: 'amulet', kind: 'amulet'}); e.uid = 'i' + (g.nextItem++); g.stash.push(e); const n1 = g.stash.length, uid = e.uid;
    const why = FG.order(g, 'imprint', e, {pid: 'sunward'}); if (why) out.push(F('error', A, `Imprinting could not be ordered: ${why}.`, 'src/sim/forge.js order'));
    for (let k = 0; k < 400 && g.forge.queue.length; k++) FG.forgeTick(g, 600, []);
    const same = g.stash.find(q => q.uid === uid);
    if (g.stash.length !== n1 || !same || same !== e || g.stash.filter(q => q.uid === uid).length !== 1) out.push(F('error', A, 'Imprinting doubled, lost or replaced the piece.', 'src/sim/forge.js finish'));
    else if (!(e.rar === 'leg' && e.pw && e.pw.id === 'sunward' && Math.abs(e.pw.v - .4) < 1e-9)) out.push(F('error', A, `Imprinting did not make the piece legendary with the Roll's strength (${e.rar}, ${JSON.stringify(e.pw)}).`, 'src/sim/forge.js finish'));
    else if (!e.name.includes(` of ${P.POWERS.sunward[0]}`)) out.push(F('error', A, `An imprinted piece is not named for its power (${e.name}).`, 'src/sim/forge.js finish'));
    else if (!(g.forge.lastImprint && g.forge.lastImprint.pid === 'sunward')) out.push(F('error', A, 'The forge does not keep its last imprint for the hall\'s talk (g.forge.lastImprint).', 'src/sim/forge.js finish'));
    else out.push(F('info', A, `The Roll learns the stronger of two, keeps each item once, and imprints the same piece: ${e.name}.`, 'src/sim/forge.js'));
    const it2 = I.makeItem(r, 40, 2, 'epi', {slot: 'weapon', kind: 'sword'}), RP = FG.reforgePlan(g, it2, null);
    if (!RP || !/rolls? (in|again)|tier/i.test(RP.text) || !/\d%/.test(RP.text)) out.push(F('error', A, 'The reforge does not say the range it rolls in before it is paid for.', 'src/sim/forge.js reforgePlan'));
    // CHOOSE AFFIX (the spec's 5A, signed off 7 Nov): the player's pick is the one rolled again, said before paying; with no pick the Steward's, as before
    { const L = FG.reforgeable(it2), st = FG.stewardAffix(it2, null), own = L.find(i => i !== st);
      if (own == null) out.push(F('warn', A, 'The test piece has one affix to reforge, so CHOOSE AFFIX was not tried.', 'tools/police/gearG3.mjs'));
      else { const RP2 = FG.reforgePlan(g, it2, null, own);
        if (!RP2 || RP2.pick !== own || !RP2.own || !/^Your pick/.test(RP2.text) || !/^The Steward's pick/.test(RP.text)) out.push(F('error', A, 'The reforge\'s plan does not name the affix the player chose (or the Steward\'s when none is chosen).', 'src/sim/forge.js reforgePlan'));
        const run1 = (ai) => { const it = JSON.parse(JSON.stringify(it2)); it.uid = 'i' + (g.nextItem++); g.stash.push(it); g.gold = 1e7; g.materials = Object.assign(g.materials || {}, {dust: 99, essence: 99, ember: 99, scrap: 99});
          const why = FG.order(g, 'reforge', it, ai == null ? {} : {ai}); if (why) return {why}; for (let k = 0; k < 200 && g.forge.queue.length; k++) FG.forgeTick(g, 600, []); return {it}; };
        const a1 = run1(own), a0 = run1(null);
        if (a1.why || a0.why) out.push(F('error', A, `A reforge could not be ordered: ${a1.why || a0.why}.`, 'src/sim/forge.js order'));
        else { const kept = (it, i) => it.affixes.every((q, j) => j === i || JSON.stringify(q) === JSON.stringify(it2.affixes[j]));
          if (!kept(a1.it, own)) out.push(F('error', A, 'A reforge with the player\'s pick rolled another affix than the one chosen.', 'src/sim/forge.js reforge'));
          if (!kept(a0.it, st)) out.push(F('error', A, 'A reforge with no pick did not roll the Steward\'s pick.', 'src/sim/forge.js reforge'));
          if (!FG.whyNot(g, 'reforge', a1.it, null, {ai: 99})) out.push(F('error', A, 'The forge took a pick of an affix the piece does not have.', 'src/sim/forge.js whyNot'));
          if (!T.tipOf('reforgeChoose') || !T.tipOf('reforgeChoose').how) out.push(F('error', A, 'CHOOSE AFFIX has no tip with a HOW.', 'src/sim/itemread.js'));
          else out.push(F('info', A, 'CHOOSE AFFIX rolls the chosen affix and only it, the plan names it before paying, and with no pick the Steward\'s stays.', 'src/sim/forge.js')); } } } }
  // old saves' pieces are kept as they were
  { const dir = path.join(ROOT, 'tools/savecorpus'); let n = 0, changed = 0, legs = 0;
    if (existsSync(dir)) for (const b of readdirSync(dir).filter(b => /^iq-/.test(b)).sort().slice(-3)) for (const f of readdirSync(path.join(dir, b)).filter(f => /day30|day120|late|five/.test(f))){
      const S = JSON.parse(zlib.brotliDecompressSync(readFileSync(path.join(dir, b, f))).toString('utf8')), raw = S.keys['ironquill.guild']; if (!raw) continue;
      const g0 = JSON.parse(raw), L = SV.loadGuild(raw, null).guild, all0 = g => all(g).map(it => I.lift12(it)), all = g => Object.values(g.heroes || {}).flatMap(h => Object.values(h.gear || {}).filter(Boolean)).concat(g.stash || []);
      const key = it => { const u = it.wasUnique || it.unique; return [u ? 'U:' + u : it.bn || it.name, it.rar, u && !it.unique ? '' : it.pw ? it.pw.id + it.pw.v : '', it.power].join('|'); };      /* (a name dealt keeps the old one in it.bn; a second unique made one of a kind, D3A: iq-m5-304) */
      n++; legs += all(g0).filter(it => it.rar === 'leg' || it.rar === 'anc').length; if (all0(g0).map(key).join('/') !== all(L).map(key).join('/')) changed++; }
    if (changed) out.push(F('error', A, `${changed} of ${n} older saves came back with a piece's power or unique changed: what players own is never re-rolled.`, 'src/sim/save.js'));
    else out.push(F('info', A, `${n} older saves keep every piece as it was (${legs} legendary and ancestral pieces among them).`, 'src/sim/save.js')); }
  // the art: every legendary and ancestral base, in hand, as an icon and on the floor
  { const META = (await imp('src/gfx/atlas-meta.js')).META, GA = read('src/view/gearart.js'), V = {}; let miss = 0, ex = [];
    for (const m of GA.matchAll(/(\w+): \[(\[[^\]]*\](?:, \[[^\]]*\])*)\]/g)) V[m[1]] = [...m[2].matchAll(/'([a-z]+)'\]/g)].map(x => x[1]);
    const HAND = {paladin: {sword: 'knight', axe: 'knight', shield: 'knight'}, warlock: {staff: 'mage', tome: 'mage'}}, C = await imp('src/sim/classes.js');
    for (const cls of C.CALLINGS){ const K = I.KIT[cls]; if (!K) continue;
      for (const [p, kinds] of [['hw', K.weapon], ['ho', K.offhand]]) for (const kind of kinds){ const who = (HAND[cls] || {})[kind] || cls;
        for (const v of V[kind] || []) for (const m of ['leg', 'anc']) for (const b of [1, 2, 3]){ const n = `${p}_${who}_${kind}_${v}_${m}_${b}`; if (!META[n]){ miss++; if (ex.length < 4) ex.push(n); }
          if (p === 'ho' && ['shield', 'quiver', 'lute'].includes(kind) && !['harp', 'buckler'].includes(v) && META[`${p}_${who}_${kind}_${v}_epi_${b}_bk`] && !META[n + '_bk']){ miss++; if (ex.length < 4) ex.push(n + '_bk'); } } } }      // (its back where the epic one has a back, iq-m5-195's true backs)
    let icm = 0;
    for (const n of Object.keys(META).filter(n => /^ic_.*_(leg|anc)$/.test(n) && !n.startsWith('ic_u_'))) if (!META['lf_' + n.slice(3)]){ icm++; if (ex.length < 6) ex.push('lf_' + n.slice(3)); }
    const icons = Object.keys(META).filter(n => /^ic_.*_(leg|anc)$/.test(n) && !n.startsWith('ic_u_')).length;
    if (miss || icm || icons < 90) out.push(F('error', A, `Generic legendary art missing: ${miss} in-hand layers, ${icm} floor sprites, ${icons} icons (${ex.join(', ')}).`, 'tools/art/gear182.py'));
    else out.push(F('info', A, `Every legendary and ancestral base has its look: in hand for every calling and band, ${icons} icons, each with its floor sprite.`, 'tools/art/gear182.py')); }
  if (!out.some(q => q.sev === 'error')) out.push(F('info', A, 'The powers, their rolls and size, the Steward\'s count, the Roll, imprinting, old pieces and the art all hold.', at));
  return out;
}

/* contracts with every power on a hero of its calling who carries its skill: each fires and draws */
export async function live(){
  const out = [], Run = await imp('src/sim/run.js'), I = await imp('src/sim/items.js'), P = await imp('src/sim/powers.js'), Rg = await imp('src/sim/rng.js'), FX = await imp('src/view/powerfx.js');
  const { realOpts, gradeSites } = await imp('tools/realopts.mjs');
  const ids = Object.keys(P.POWERS), fired = {}, named = {}, looks = {};
  const parties = [['knight', 'paladin', 'ranger', 'cleric'], ['berserker', 'rogue', 'mage', 'bard'], ['warlock', 'knight', 'cleric', 'ranger']];
  const anyIds = ids.filter(id => P.POWERS[id][1] === 'any'), SLOT_G = {w: ['weapon'], o: ['offhand'], a: ['helm', 'chest', 'gloves', 'boots'], j: ['amulet', 'ring', 'ring2', 'trinket']};
  for (let round = 0; round < 3; round++) for (let pi = 0; pi < parties.length; pi++){
    const cls = parties[pi], gr = 5, site = gradeSites(gr)[round % 2], lv = site.level, seed = 1830 + round*10 + pi, r = Rg.rng(seed), heroes = {}, party = [];
    let anyLeft = anyIds.slice((pi*3 + round) % anyIds.length).concat(anyIds);
    cls.forEach((c, i) => { const name = ['Ash', 'Bree', 'Cole', 'Dara'][i], gear = I.starterKit(r, c, lv), used = new Set(), load = [];
      // the calling's powers, those with the fewest slots first, turned by the round and the party so two that want the one weapon hand take turns
      const own = ids.filter(id => P.POWERS[id][1] === c), turn = round + pi + i, mine = own.map((id, j) => [id, P.POWERS[id][2].length*10 + ((j + turn) % own.length)]).sort((a, b) => a[1] - b[1]).map(q => q[0]);
      const place = id => { for (const g of P.POWERS[id][2]) for (const sl of SLOT_G[g]){ if (used.has(sl) || !gear[sl]) continue; const it = gear[sl]; if (!I.canUse(c, it)) continue; it.rar = 'leg'; it.pw = {id, v: P.POWERS[id][5][1]}; used.add(sl); return true; } return false; };
      for (const id of mine) if (place(id) && P.POWERS[id][4]) load.push(P.POWERS[id][4]);
      for (let k = 0; k < 3 && anyLeft.length; k++){ const id = anyLeft.shift(); if (!place(id)) anyLeft.push(id); }
      heroes[name] = {gear}; party.push({name, cls: c, lv, loadout: load}); });
    const o = Object.assign(realOpts(site, seed, 5), {floors: 3});
    const run = Run.newRun(Object.assign({seed, party, guild: {heroes, bonds: {}}}, o));
    while (!run.result && run.t < 9000){ run.events.length = 0; Run.step(run); for (const e of run.events) if (e.type === 'power'){ fired[e.pid] = (fired[e.pid] || 0) + 1; if (e.nm) named[e.pid] = 1; looks[e.look] = 1; } } }
  // a second pass for any power that did not fire: worn alone by a hero of its calling (a knight for anyone's) who
  // carries its skill, in a party that fights close
  for (const id of ids.filter(q => !fired[q])){ const c = P.POWERS[id][1] === 'any' ? 'knight' : P.POWERS[id][1], party = [c, 'knight', 'cleric', 'berserker'];
    for (let k = 0; k < 3 && !fired[id]; k++){ const site = gradeSites(4)[k % 2], lv = site.level, seed = 1870 + k, r = Rg.rng(seed), heroes = {}, P2 = [];
      party.forEach((cc, i) => { const name = ['Ash', 'Bree', 'Cole', 'Dara'][i], gear = I.starterKit(r, cc, lv), load = [];
        if (!i){ for (const g of P.POWERS[id][2]) { const sl = SLOT_G[g].find(z => gear[z] && I.canUse(cc, gear[z])); if (sl){ gear[sl].rar = 'leg'; gear[sl].pw = {id, v: P.POWERS[id][5][1]}; break; } } if (P.POWERS[id][4]) load.push(P.POWERS[id][4]); }
        heroes[name] = {gear}; P2.push({name, cls: cc, lv, loadout: load}); });
      const run = Run.newRun(Object.assign({seed, party: P2, guild: {heroes, bonds: {}}}, realOpts(site, seed, 5), {floors: 3}));
      while (!run.result && run.t < 9000){ run.events.length = 0; Run.step(run); for (const e of run.events) if (e.type === 'power'){ fired[e.pid] = (fired[e.pid] || 0) + 1; if (e.nm) named[e.pid] = 1; } } } }
  const never = ids.filter(id => !fired[id]);
  if (never.length > 3) out.push(F('error', A, `${never.length} powers never fired in nine contracts with each worn by its calling, and three more alone: ${never.map(id => P.POWERS[id][0]).join(', ')}.`, 'src/sim/run.js'));
  else if (never.length) out.push(F('warn', A, `Powers that did not fire this time (rare by their nature): ${never.map(id => P.POWERS[id][0]).join(', ')}.`, 'src/sim/run.js'));
  if (Object.keys(fired).some(id => !named[id])) out.push(F('error', A, 'A power fired without ever showing its name.', 'src/sim/run.js pwFire'));
  out.push(F('info', A, `Powers fired in nine contracts: ${Object.keys(fired).length} of ${ids.length} (${Object.entries(fired).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => k + ' ' + v).join(', ')}, ...).`, 'src/sim/run.js'));
  // each look draws on a stand-in canvas: some pixels, no throw, low alpha
  { let n = 0, maxA = 0; const stub = new Proxy({}, {get: (t, k) => k === 'fillRect' ? () => { n++; } : k in t ? t[k] : () => {}, set: (t, k, v) => { if (k === 'globalAlpha') maxA = Math.max(maxA, v); t[k] = v; return true; }});
    const run = {heroes: [{id: 1, x: 3, y: 3}, {id: 2, x: 4, y: 3}], foes: [{id: 9, x: 5, y: 4}, {id: 10, x: 6, y: 4}]}, S = (x, y) => [x*16, y*8], LPOS = u => [u.x, u.y];
    for (const look of Object.keys(FX.PW_LIFE)){ n = 0; try { for (const t of [.1, .4, .7]) FX.drawPowerFx(stub, {look, id: 1, to: 2, to2: 10, fid: 9, x: 5, y: 4, r: 2, t: t*FX.PW_LIFE[look], life: FX.PW_LIFE[look], seed: 3}, S, run, LPOS); }
      catch (e) { out.push(F('error', A, `The look "${look}" throws: ${e.message}.`, 'src/view/powerfx.js')); continue; }
      if (!n) out.push(F('error', A, `The look "${look}" draws nothing.`, 'src/view/powerfx.js')); }
    if (maxA > .95) out.push(F('error', A, `A power's look draws at alpha ${maxA.toFixed(2)}: keep them under a white-out.`, 'src/view/powerfx.js')); }
  return out;
}
