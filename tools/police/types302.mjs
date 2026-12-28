// Checks for iq-m5-302, the Armoury Plan's G6 (docs/designs/gear-design.html sections 2 and 3; D1C signed off 15 Nov):
//   data   the five types place every calling once at home and every path once (the Skald a slayer, the Beastmaster a
//          caster), the paths' callings as sim/subclasses.js has them; every set of a type gives its four-piece power to
//          every calling and path of the type and to no other (the old callings kept by name aside); no old set loses a
//          calling it had (oldBonuses, with its canary); a power's reading is the same size for every seat; the save's
//          migration 6 records the type and the cut on every old set piece and moves no number; the tips with a HOW and
//          the handbook page
//   live   contracts with heroes wearing a set of their path's type (a Pyromancer in the Cinderborn, a Ravager in the
//          Oathbound, a Beastmaster in the Fenwitch's Weeds): their powers go off in the fight
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const A = 'types', at = 'src/sim/types.js';
const ALL = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard'];

/* no calling an old set worked for loses its power: SETS' `was` callings against a fits(set power, hero) rule */
export function oldBonuses(SETS, fits){ const out = [];
  for (const [id, S] of Object.entries(SETS)) for (const c of S.was || []) if (!fits(S.power, {cls: c})) out.push(F('error', A, `${S.name} no longer works for ${c}s, who had its power before.`, 'src/sim/setdata.js', 'Keep the calling by name in the set\'s `also`.'));
  return out; }
export async function data(){
  await imp('src/sim/guild.js');
  const out = [], T = await imp(at), SU = await imp('src/sim/subclasses.js'), D = await imp('src/sim/setdata.js'), P = await imp('src/sim/powers.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), ST = await imp('src/sim/sets.js');
  const SV = await imp('src/sim/save.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), G = await imp('src/sim/guild.js');
  // every calling once at home, every path once
  const homes = T.TYPE_IDS.flatMap(t => T.TYPES[t].home), paths = T.TYPE_IDS.flatMap(t => T.TYPES[t].paths);
  for (const c of ALL) if (homes.filter(x => x === c).length !== 1) out.push(F('error', A, `The ${c} is at home in ${homes.filter(x => x === c).length} types, not one.`, at));
  const allPaths = Object.values(SU.SUBS_OF).flat(); for (const p of allPaths) if (paths.filter(x => x === p).length !== 1) out.push(F('error', A, `The path ${p} joins ${paths.filter(x => x === p).length} types, not one.`, at));
  for (const [c, L] of Object.entries(SU.SUBS_OF)) for (const p of L) if (T.PATH_CALLING[p] !== c) out.push(F('error', A, `types.js says the ${p} is a ${T.PATH_CALLING[p]}'s path; it is a ${c}'s.`, at));
  if (T.pathType('skald') !== 'slayer' || T.pathType('beastmaster') !== 'caster') out.push(F('error', A, 'Decision D1C: the Skald is a slayer and the Beastmaster a caster.', at));
  // every hero of a set's type gets its four-piece power, home or by path; nobody else (the kept callings aside)
  const heroes = ALL.map(c => ({cls: c})).concat(Object.entries(T.PATH_CALLING).map(([p, c]) => ({cls: c, sub: p})));
  for (const id of D.SET_IDS){ const S = D.SETS[id];
    for (const h of heroes){ const want = !S.type || T.typesOf(h).includes(S.type) || (S.also || []).includes(h.cls), r = Rg.rng(2980 + id.length), gear = I.starterKit(r, h.cls, 50);
      for (let p = 0; p < S.pieces.length; p++){ const it = I.makeSetPiece(r, 50, 0, id, p); gear[I.slotFor({gear}, it)] = it; }
      const on = !!I.gearStats(Object.assign({gear}, h)).pw[S.power];
      if (on !== want) out.push(F('error', A, `${S.name}'s power is ${on ? 'on' : 'off'} for a ${h.sub ? h.sub + ' ' : ''}${h.cls}; it should be ${want ? 'on' : 'off'}.`, 'src/sim/powers.js powerFits'));
      if (ST.setFor(id, h) !== want) out.push(F('error', A, `setFor says ${!want} for a ${h.sub || h.cls} wearing ${S.name}.`, 'src/sim/sets.js setFor'));
      // the reading for this hero's seat: its strength the same as the power's own
      const t = ST.setReading(id, h, 'Ash'), v = P.powerText(S.power, D.setPowerV(id)).match(/\d+(\.\d+)?%|\d+(\.\d+)? s/);
      if (v && !t.includes(v[0].replace(/ s$/, ''))) out.push(F('error', A, `${S.name} read for a ${h.sub || h.cls} says "${t}", not its strength ${v[0]}.`, 'src/sim/setdata.js SET_READS'));
      if (/\{v\}|the wearer/.test(t)) out.push(F('error', A, `${S.name}'s reading for a ${h.sub || h.cls} was not filled: "${t}".`, 'src/sim/sets.js setReading')); } }
  out.push(...oldBonuses(D.SETS, P.powerFits));
  // migration 6: the type and the cut recorded, nothing else moved
  { const now0 = Date.now; let g; Date.now = () => 1.7e12; try { g = G.newGuild(); } finally { Date.now = now0; }
    const r = Rg.rng(2981), name = Object.keys(g.heroes)[0], a = I.makeSetPiece(r, 40, 0, 'oath', 0), b = I.makeSetPiece(r, 40, 0, 'rime', 3);
    for (const x of [a, b]){ delete x.set.ty; delete x.cut; } g.stash = [a]; g.heroes[name].gear.trinket = b;
    const [a0, b0] = [a, b].map(x => I.lift12(JSON.parse(JSON.stringify(x)))), before = JSON.stringify([a0.power, a0.affixes, b0.power, b0.affixes, a0.kind]);      /* (lifted by 453's step, and nothing else) */ g.saveVer = 5; SV.migrate(g);
    if (a.set.ty !== 'front' || b.set.ty !== 'hunter' || a.cut !== 'plate' || b.cut) out.push(F('error', A, 'Migration 6 did not record the type and the cut on old set pieces.', 'src/sim/save.js MIGRATIONS[6]'));
    if (JSON.stringify([a.power, a.affixes, b.power, b.affixes, a.kind]) !== before) out.push(F('error', A, 'Migration 6 changed a number on an old set piece.', 'src/sim/save.js MIGRATIONS[6]')); }
  // tips and the page
  for (const k of ['heroTypes', 'wornBy', 'setHeld', ...T.TYPE_IDS.map(t => 'htype:' + t)]){ const t = TP.tipOf(k); if (!t || !t.how || !t.page) out.push(F('error', A, `The tip "${k}" is missing, or its HOW or page.`, at + ' TYPE_TIPS')); }
  if (!HB.HANDBOOK.some(p => p.id === 'types')) out.push(F('error', A, 'No handbook page for the types of hero.', 'src/view/handbook.js'));
  if (!out.some(f => f.sev === 'error')) out.push(F('info', A, `Five types: nine callings at home, eighteen paths placed once; every set's power for its whole type and no other; no old bonus lost; readings by seat the same size; migration 6 records types and cuts.`, at));
  return out;
}
/* the canary: a set that drops a calling it had (the Rimewalker without its bards) must be caught */
export async function canary(){ await imp('src/sim/guild.js'); const D = await imp('src/sim/setdata.js'), T = await imp(at);
  const S = JSON.parse(JSON.stringify(D.SETS)); delete S.rime.also;
  const byPower = Object.fromEntries(Object.entries(S).map(([id, q]) => [q.power, q])), fits = (pid, h) => { const q = byPower[pid]; return !q.type || T.typesOf(h).includes(q.type) || (q.also || []).includes(h.cls); };
  return oldBonuses(S, fits).some(f => f.text.includes('Rimewalker') && f.text.includes('bard')); }
export async function live(){
  await imp('src/sim/guild.js');
  const out = [], Run = await imp('src/sim/run.js'), I = await imp('src/sim/items.js'), D = await imp('src/sim/setdata.js'), Rg = await imp('src/sim/rng.js');
  const { realOpts, gradeSites } = await imp('tools/realopts.mjs');
  const party0 = [['berserker', 'ravager', 'oath'], ['mage', 'pyromancer', 'cinder'], ['ranger', 'beastmaster', 'fen'], ['cleric', 'oracle', 'way']];
  const fired = {}; let n = 0;
  for (let round = 0; round < 3; round++){ const site = gradeSites(5)[round % 2], lv = site.level, seed = 2985 + round, r = Rg.rng(seed), heroes = {}, party = [];
    party0.forEach(([c, sub, id], i) => { const name = ['Ash', 'Bree', 'Cole', 'Dara'][i], gear = I.starterKit(r, c, lv); for (let p = 0; p < D.SETS[id].pieces.length; p++){ const it = I.makeSetPiece(r, lv, 0, id, p); gear[I.slotFor({gear}, it)] = it; }
      heroes[name] = {gear}; party.push({name, cls: c, sub, lv}); });
    const run = Run.newRun(Object.assign({seed, party, guild: {heroes, bonds: {}}}, realOpts(site, seed, 5), {floors: 2})); n++;
    while (!run.result && run.t < 7000){ run.events.length = 0; Run.step(run); for (const e of run.events) if (e.type === 'power' && D.SET_POWERS[e.pid]) fired[e.pid] = (fired[e.pid] || 0) + 1; } }
  const want = ['set_oath', 'set_cinder', 'set_fen'], quiet = want.filter(k => !fired[k]);
  if (quiet.length) out.push(F('warn', A, `Set powers worn by path that never went off in ${n} contracts: ${quiet.join(', ')}.`, 'src/sim/run.js pwSet'));
  out.push(F('info', A, `${n} Grade V contracts with sets worn by path (a Ravager, a Pyromancer, a Beastmaster): ${Object.keys(fired).length} set powers went off.`, 'src/sim/run.js'));
  return out;
}
