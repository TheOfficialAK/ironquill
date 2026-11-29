// Fights with weight and the grand vault (iq-m5-342; the user's 16A and 13A, 28 Nov). View only. The policing's pass:
//   numbers   view/floatnums.js shows a blow's number only for a big hit, a critical blow, a skill's or a kill; a small
//             one is kept quiet (its flash and recoil only), a flurry of small ones adding up to a big hit is shown
//   pause     view/weight.js: a critical blow or a kill freezes the striker's and the struck one's drawn pose a moment, an
//             ordinary blow never; a heavy blow slides its target further than a light one; a swing at a foe that has
//             just swung waits a beat (trading blows in turn); one shake at a time through view/fxbudget.js takeShake
//   untouched the hit-pause never reaches the sim: view/weight.js writes nothing to a unit, nothing under src/sim imports it,
//             and real contracts played with every blow and swing fed through it, as the view does, end exactly as
//             contracts played without it
//   vault     view/vaultdress.js: the chamber drawn by the coffers (a poor guild's no bars, a middling one's some, a rich
//             one's more, never fewer for more gold; the open gold heaped in piles spanning cells, iq-m5-347), the next finest on racks, dummies and plinths, the great vault door
//             from the Strongroom up; every new model drawn, catalogued and measured against a person
// Run on its own: node tools/police/weight342.mjs
import { F, read } from './lib.mjs';
import { readdirSync } from 'node:fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const WT = 'src/view/weight.js', FNP = 'src/view/floatnums.js', VDP = 'src/view/vaultdress.js';

export async function numbers(mod){
  const out = [], FN = mod || await imp(FNP), err = t => out.push(F('error', 'fights with weight', t, FNP));
  const foe = {id: 7, team: 1, x: 4, y: 4, maxHp: 400}, run = {heroes: [], foes: [foe], ns: 1, t: 0}, nums = [];
  const hit = (n, o = {}, kill) => FN.dmgNum(nums, Object.assign({type: 'dmg', x: foe.x, y: foe.y, n, team: 1, kind: 'melee'}, o), run, o.skill, kill);
  const tick = dt => { for (const m of nums) m.t += dt; };
  const small = hit(8); if (!small || !small.quiet) err('A small blow (8 of a foe\'s 400) is shown as a number; it should land as its flash alone.');
  nums.length = 0; const big = hit(90); if (!big || big.quiet) err('A big blow (90 of 400) is not shown.');
  nums.length = 0; const cr = hit(4, {crit: true}); if (!cr || cr.quiet) err('A critical blow is not shown.');
  nums.length = 0; const kl = hit(4, {}, true); if (!kl || kl.quiet) err('A killing blow is not shown.');
  nums.length = 0; const sk = hit(4, {skill: true}); if (!sk || sk.quiet) err('A skill\'s blow is not shown.');
  nums.length = 0; let q = null; for (let k = 0; k < 8; k++){ q = hit(9); tick(.1); } if (!q || q.quiet) err('Eight quick small blows adding to a big hit (72 of 400) never showed their number.');
  return out; }

export async function pause(){
  const out = [], W = await imp(WT), FX = await imp('src/view/fxbudget.js'), err = t => out.push(F('error', 'fights with weight', t, WT));
  const T = {id: 1, x: 5, y: 5, team: 1, maxHp: 100, facing: 1}, A = {id: 2, x: 4, y: 5, team: 0, maxHp: 100, facing: 1, target: T}, B = {id: 3, x: 6, y: 5, team: 1, maxHp: 100};
  W.noteBlow(T, A, 10, {crit: false}); if (W.poseNow(T, 10.08) !== 10.08) err('An ordinary blow froze its target\'s pose.');
  const light = Math.hypot(...['kx', 'ky'].map(k => (W.blowLook(T, 10.08, 1) || {})[k] || 0));
  W.noteBlow(T, A, 20, {crit: true}); const P = W.WEIGHT.pause;
  if (W.poseNow(T, 20 + P.at + P.crit/2) !== 20 + P.at) err('A critical blow did not freeze the struck one\'s pose at the blow.');
  if (W.poseNow(A, 20 + P.at + P.crit/2) !== 20 + P.at) err('A critical blow did not freeze the striker\'s pose too.');
  if (W.poseNow(B, 20 + P.at + P.crit/2) !== 20 + P.at + P.crit/2) err('A critical blow froze someone who took no part in it.');
  if (W.poseNow(T, 20 + P.at + P.crit + .01) !== 20 + P.at + P.crit + .01) err('The freeze did not end.');
  if (P.kill > .15 || P.crit > .15) err(`The freeze is too long (${P.crit} s on a critical blow, ${P.kill} s on a kill): a moment, never a stop.`);
  let heavy = 0; W.noteBlow(T, A, 30, {heavy: true}); for (let t = 30; t < 30.4; t += .02){ const L = W.blowLook(T, t, 1); if (L) heavy = Math.max(heavy, Math.hypot(L.kx, L.ky)); }
  if (!(heavy > light + 1)) err(`A heavy blow does not slide its target back further than a light one (${heavy} px against ${light}).`);
  if (heavy > 8) err(`A heavy blow slides its target ${heavy} px: a few pixels, never a throw.`);
  // trading blows in turn: B swings at A while A swung a moment before
  W.noteSwing(A, 40); A.target = B; B.target = A; const d = W.noteSwing(B, 40.05);
  if (!(d > 0 && d <= W.WEIGHT.turn.max)) err(`A swing at a fighter that swung a moment before did not wait its turn (it waited ${d} s).`);
  if (W.takeSwingDelay(B) !== d || W.takeSwingDelay(B) !== 0) err('A swing\'s wait is not taken once by the rig.');
  // one shake at a time
  const a = FX.takeShake(50, 2), b = FX.takeShake(50.1, 2); if (!a || b) err('The shake budget let a second shake through within its gap.', 'src/view/fxbudget.js');
  if (a > FX.FXB.shakePx) err(`A shake of ${a} px past the budget's ${FX.FXB.shakePx}.`);
  return out; }

const state = run => JSON.stringify([run.result && {won: run.result.won, gold: run.result.gold, xp: run.result.xp}, run.t, run.tick, (run.heroes || []).map(h => [h.id, Math.round(h.hp*1000), h.x.toFixed(4), h.y.toFixed(4), h.kills || 0]), (run.foes || []).map(f => [f.id, Math.round(f.hp*1000), !!f.alive])]);
export async function untouched(o = {}){
  const out = [], W = await imp(WT), FN = await imp(FNP), RN = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), RO = await imp('tools/realopts.mjs'), err = (t, w) => out.push(F('error', 'fights with weight', t, w || WT));
  const src = read(WT).replace(/\/\*[\s\S]*?\*\//g, '');
  const wr = src.match(/\b(e|u|T|A|t|o)\.(?!freeze\b)[a-zA-Z_]+\s*(\+|-)?=(?!=)/g); if (wr) err(`view/weight.js writes to a unit: ${wr.join(', ')}.`);
  for (const f of readdirSync(new URL('../../src/sim/', import.meta.url))) if (f.endsWith('.js') && /from '\.\.\/view\/(weight|floatnums)\.js'/.test(read('src/sim/' + f))) err(`src/sim/${f} reads the view's weight or numbers.`, 'src/sim/' + f);
  const site = RL.SITES.find(s => s.id === 'palewatch') || RL.SITES.find(s => s.grade === 2); let blows = 0, shown = 0, made = 0, played = 0; const seenM = new WeakSet(), shownM = new WeakSet();
  for (const seed of o.seeds || [4410, 4411]){
    const make = () => RN.newRun(Object.assign({seed, party: [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, seed, 1)));
    const a = make(); while (!a.result && a.t < 2400) RN.step(a);
    const b = make(), nums = []; let now = 0;
    while (!b.result && b.t < 2400){ RN.step(b); now += .05;
      const fell = new Set(b.events.filter(e => e.type === 'die' || e.type === 'down').map(e => e.id));
      for (const e of b.events){ if (e.type === 'swing'){ const u = b.heroes.concat(b.foes).find(x => x.id === e.id); if (u) W.noteSwing(u, now); }
        else if (e.type === 'dmg'){ blows++; const u = FN.unitAt(b, e), kill = !!(u && fell.has(u.id)), m = FN.dmgNum(nums, e, b, false, kill); if (m && !seenM.has(m)){ seenM.add(m); made++; } if (u && e.n > 0) W.noteBlow(u, null, now, {heavy: W.isHeavy(e, u, kill), crit: !!e.crit, kill}); } }
      for (const u of b.heroes.concat(b.foes)){ W.poseNow(u, now); W.blowLook(u, now, 1); W.hitFlash(u, now); W.takeSwingDelay(u); }
      for (const m of nums) if (m.dmg && !m.quiet && !shownM.has(m)){ shownM.add(m); shown++; } for (const m of nums) m.t += .075; for (let i = nums.length - 1; i >= 0; i--) if (nums[i].t >= (nums[i].life || .9)) nums.splice(i, 1); }
    played++; if (state(a) !== state(b)) err(`Contract seed ${seed}: played with every blow fed through the fight's weight it ended differently from one played without it.`); }
  if (!blows) out.push(F('error', 'fights with weight', 'The contracts played landed no blows: the check could not be set up.', 'tools/police/weight342.mjs'));
  else if (shown > made*.8) err(`${shown} of ${made} numbers shown (${blows} blows): too many for only the big hits, critical blows and kills.`, FNP);
  out.push(F('info', 'fights with weight', `${played} contracts played the same with the fight's weight as without; ${shown} of ${made} numbers shown for ${blows} blows.`, WT));
  return out; }

export async function vault(){
  const out = [], H = await imp('tools/police/hall311.mjs'), PA = await imp('src/view/propart.js'), CAT = await imp('src/world/catalogue.js'), RU = await imp('src/world/rules.js'), err = t => out.push(F('error', 'the grand vault', t, VDP));
  const NEW = ['ingotstack', 'goldrack', 'vaultrack', 'vaultarmour', 'vaultplinth', 'vaultdoor', 'hoardpile', 'hoardmound'];
  for (const k of NEW){ if (!PA.MODELS[k]) err(`No 3D model ${k}.`); else for (const v of [0, 1, 2, 3, 5, 7, 12]){ const md = PA.MODELS[k](v, 1); if (!md || !md.solids || md.solids.length < 6) err(`The model ${k} (v ${v}) is barely there.`); }
    if (!RU.SCALE[k]) err(`${k} is not measured against a person (src/world/rules.js SCALE).`); if (!CAT.entry(k)) err(`${k} is not in the World Builder's catalogue.`); }
  const cases = [['a poor guild', 200, 2], ['a middling guild', 40000, 3], ['a rich guild', 5e6, 5]], seen = [];
  for (const [who, gold, tier] of cases){ const g = await H.vaultGuild(gold, tier, {locked: 1, stash: 24}), hm = await H.dressed(g), D = hm.vaultDressed; if (!D){ err(`${who}: the treasure room was never dressed.`); continue; }
    const J = await H.judgeVault(hm, g); for (const b of J.bad) err(`${who}: ${b}.`);
    const c = {}; for (const o of D.placed) c[o.type] = (c[o.type] || 0) + 1; seen.push([who, D.read.bars, c]);
    if (!c.vaultdoor) err(`${who}: no great vault door in the antechamber.`);
    if (!(c.vaultrack || c.vaultarmour || c.vaultplinth)) err(`${who}: none of the stash's finest on show in the chamber.`); }
  if (seen.length === 3){ const [p, m, r] = seen; if (p[1]) err(`A poor guild's chamber shows gold bars (${p[1]}).`); if (!(m[1] > 0 && r[1] >= m[1])) err(`The bars do not grow with the coffers (middling ${m[1]}, rich ${r[1]}).`); if (!r[2].ingotstack) err('A rich guild\'s chamber has no stacks of bars.');
    /* the hoard (iq-m5-347; the user: "should look like a proper pile"): a middling guild's open gold in a pile spanning cells,
       a rich one's in a great mound and more of it than a middling one's, the pallets only for the last few coins */
    const piles = c => (c.hoardmound || 0) + (c.hoardpile || 0); if (!piles(m[2])) err('A middling guild\'s open gold is not heaped in a pile.');
    if (!r[2].hoardmound) err('A rich guild\'s open gold has no great mound.'); if (piles(r[2]) < piles(m[2])) err(`A rich guild shows fewer piles of gold (${piles(r[2])}) than a middling one (${piles(m[2])}).`);
    if ((r[2].coinheap || 0) > 1) err(`A rich guild's gold scattered on ${r[2].coinheap} pallets rather than heaped.`); }
  out.push(F('info', 'the grand vault', seen.map(([w, b, c]) => `${w}: ${b} bars, ${Object.entries(c).map(([k, n]) => k + ' ' + n).join(', ')}`).join('; ') + '.', VDP));
  return out; }

/* the canary (tools/police/canaries.mjs): the old numbers, every blow shown, must be caught */
export async function canary(){ const FN = await imp(FNP); const OLD = Object.assign({}, FN, {dmgNum: (...a) => { const m = FN.dmgNum(...a); if (m) m.quiet = false; return m; }}); return (await numbers(OLD)).some(f => f.sev === 'error'); }
if (import.meta.url === `file://${process.argv[1]}`){ const all = [...await numbers(), ...await pause(), ...await untouched(), ...await vault()]; for (const f of all) console.log(f.sev, f.area, f.text); console.log(all.filter(f => f.sev === 'error').length, 'errors'); }
