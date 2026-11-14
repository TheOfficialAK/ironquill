// Calmer numbers and the battery saver (iq-m5-287; the user, 13 Nov: battles looked sped up, "digits flying nonstop", and
// the phone grew hot). The policing's pass, data layer, view only:
//   numbers   the fight's 'dmg' and 'heal' events fed to the world view's numbers (view/floatnums.js) as the sim sends
//             them: blows on one target close together summed into the number rising over it, never a new one each
//             blow; a big blow, a critical one and a skill's drawn big, a small one faint; never a 0, +0 or -0 (an
//             immune blow reads IMMUNE, a slipped one DODGED, one blocked to nothing BLOCK, a blow a ward soaks up whole
//             nothing); never more than NUMS.cap numbers in the air; the colours' marks kept (a crit, a side, a heal)
//   played    a real contract's events through it, tick by tick with the view's clock: no 0 shown, the cap held, and far
//             fewer numbers made than blows landed
//   saver     the battery saver on by default; FULL QUALITY (g.settings.full) its off; FULL_Q is the look before
//             iq-m5-287, knob for knob; the SETTINGS row, its tip with a HOW and the handbook's line on settings
// Run on its own: node tools/police/calm287.mjs
import { F, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const ZERO = /^[+-]?0+(\.0+)?$|^[+-]0/;
export async function numbers(mod){
  const out = [], FN = mod || await imp('src/view/floatnums.js'), err = (t, w) => out.push(F('error', 'calm numbers', t, w || 'src/view/floatnums.js'));
  const foe = {id: 7, team: 1, x: 4, y: 4, maxHp: 400}, hero = {id: 1, team: 0, x: 2, y: 2, maxHp: 300};
  const run = {heroes: [hero], foes: [foe], ns: 1, t: 0}, nums = [], tick = dt => { for (const n of nums) n.t += dt; for (let i = nums.length - 1; i >= 0; i--) if (nums[i].t >= (nums[i].life || .9)) nums.splice(i, 1); };
  const hit = (n, o = {}) => FN.dmgNum(nums, Object.assign({type: 'dmg', x: foe.x, y: foe.y, n, team: 1, kind: 'melee'}, o), run, o.skill);
  // three quick blows on one foe: one number, their sum
  hit(5); tick(.2); hit(6); tick(.2); hit(7);
  const on = nums.filter(m => m.dmg && m.uid === foe.id);
  if (on.length !== 1 || on[0].n !== 18) err(`Three blows on one foe within ${FN.NUMS.merge} s each made ${on.length} numbers (${on.map(m => m.n).join(', ')}), not one of 18.`);
  if (on[0] && on[0].tier !== 'small') err(`18 of a foe's 400 health should be a small hit (under ${FN.NUMS.small} of it), it is ${on[0] && on[0].tier}.`);
  // a pause past the merge: a new number
  tick(FN.NUMS.merge + .05); hit(5); if (nums.filter(m => m.dmg && m.uid === foe.id).length !== 2) err('A blow after a pause longer than the merge did not start a number of its own.');
  // big, critical, skill
  nums.length = 0; const big = hit(80); if (!big || big.tier !== 'big' || FN.numLook(big).sc !== 2) err('A blow of a fifth of a foe\'s health is not drawn big.');
  nums.length = 0; const cr = hit(3, {crit: true}); if (!cr || cr.tier !== 'big' || !cr.crit) err('A critical blow is not drawn big, or lost its critical mark (its gold).');
  nums.length = 0; const sk = hit(3, {skill: true}); if (!sk || sk.tier !== 'big') err('A skill\'s blow is not drawn big.');
  // never a 0
  nums.length = 0; hit(0, {immune: true}); hit(0, {image: true}); hit(0, {blocked: true}); hit(0); hit(.2);
  run.ns = .3; hit(.6); run.ns = 1;
  const shown = nums.map(m => String(m.n)); for (const s of shown) if (ZERO.test(s)) err(`A number reads "${s}".`);
  for (const w of ['IMMUNE', 'DODGED', 'BLOCK']) if (!shown.includes(w)) err(`A blow ${w === 'IMMUNE' ? 'the foe is immune to' : w === 'DODGED' ? 'slipped' : 'blocked to nothing'} does not read ${w} (it read ${shown.join(', ')}).`);
  if (nums.filter(m => m.dmg).some(m => m.n < 1)) err('A blow is shown as less than 1.');
  hit(0, {immune: true}); if (nums.filter(m => m.n === 'IMMUNE').length !== 1) err('IMMUNE said twice over one foe within a moment.');
  // heals: summed on one friend, never a +0
  nums.length = 0; const hh = e => FN.healNum(nums, Object.assign({type: 'heal', x: hero.x, y: hero.y, id: hero.id}, e), run, {});
  hh({n: 20}); tick(.2); hh({n: 15}); hh({n: .2});
  const hs = nums.filter(m => m.heal); if (hs.length !== 1 || hs[0].n !== '+35') err(`Two heals on one friend made ${hs.length} numbers (${hs.map(m => m.n).join(', ')}), not one of +35.`);
  nums.length = 0; hh({n: .3}); if (nums.length) err('A heal of under half a point drew a "+0".');
  // the cap
  nums.length = 0; const many = []; for (let i = 0; i < 20; i++){ const u = {id: 100 + i, team: 1, x: 10 + i*3, y: 10, maxHp: 100}; many.push(u); } run.foes = many;
  for (const u of many) FN.dmgNum(nums, {type: 'dmg', x: u.x, y: u.y, n: 4, team: 1}, run, false);
  if (nums.filter(m => m.dmg || m.heal).length > FN.NUMS.cap) err(`${nums.length} numbers in the air at once, past the cap of ${FN.NUMS.cap}.`);
  return out; }
/* a real contract's events, tick by tick, through the numbers */
export async function played(o = {}){
  const out = [], FN = await imp('src/view/floatnums.js'), RN = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), RO = await imp('tools/realopts.mjs');
  const site = RL.SITES.find(s => s.id === 'palewatch') || RL.SITES.find(s => s.grade === 2), DT = .05;
  let blows = 0, made = 0, maxAir = 0, zero = 0;
  for (const seed of o.seeds || [4400, 4401]){
    const run = RN.newRun(Object.assign({seed, party: [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, seed, 1)));
    const nums = [], seen = new WeakSet();
    while (!run.result && run.t < 2400){ RN.step(run);
      for (const e of run.events){ if (e.type === 'dmg'){ blows++; FN.dmgNum(nums, e, run, false); } else if (e.type === 'heal') FN.healNum(nums, e, run, {}); }
      for (const m of nums){ if (!seen.has(m)){ seen.add(m); made++; } if (typeof m.n === 'number' ? m.n < 1 : ZERO.test(String(m.n).replace(/^\+/, '+'))) zero++; }
      for (const m of nums) m.t += DT*1.5; for (let i = nums.length - 1; i >= 0; i--) if (nums[i].t >= (nums[i].life || .9)) nums.splice(i, 1);
      maxAir = Math.max(maxAir, nums.filter(m => m.dmg || m.heal).length); } }
  if (!blows) out.push(F('error', 'calm numbers', 'The contracts played landed no blows: the check could not be set up.', 'tools/police/calm287.mjs'));
  if (zero) out.push(F('error', 'calm numbers', `${zero} times a number read 0, +0 or under 1 in a played contract.`, 'src/view/floatnums.js'));
  if (maxAir > FN.NUMS.cap) out.push(F('error', 'calm numbers', `${maxAir} numbers were in the air at once, past the cap of ${FN.NUMS.cap}.`, 'src/view/floatnums.js'));
  if (blows && made > blows*.8) out.push(F('warn', 'calm numbers', `${made} numbers for ${blows} blows: hardly any were summed.`, 'src/view/floatnums.js'));
  out.push(F('info', 'calm numbers', `${blows} blows and heals' events, ${made} numbers made (${blows ? Math.round(made/blows*100) : 0}%), at most ${maxAir} in the air.`, 'src/view/floatnums.js'));
  return out; }
export async function saver(){
  const out = [], Q = await imp('src/view/quality.js'), SV = await imp('src/view/saver.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), err = (t, w) => out.push(F('error', 'battery saver', t, w || 'src/view/quality.js'));
  SV.applySettings({}); if (!Q.QUALITY.saver) err('The battery saver is not on for a guild that never chose (it is meant to be the usual).');
  SV.applySettings({settings: {full: 1}}); if (Q.QUALITY.saver || Q.Q() !== Q.FULL_Q) err('FULL QUALITY on SETTINGS does not turn the battery saver off.');
  SV.applySettings({}); if (Q.Q() !== Q.SAVER_Q) err('Q() does not give the saver\'s knobs while it is on.');
  const OLD = {lightStep: 0, quant: 12, partyPts: 5, rayK: 1, dyn: 8, shadows: 2, parts: 40};      /* (the look before iq-m5-287: view/world.js, view/spells.js) */
  for (const [k, v] of Object.entries(OLD)) if (Q.FULL_Q[k] !== v) err(`FULL QUALITY's ${k} is ${Q.FULL_Q[k]}, not the old look's ${v}.`);
  for (const k of Object.keys(OLD)) if (Q.SAVER_Q[k] == null) err(`The saver has no ${k}.`);
  const tp = TIP.tipOf('quality'); if (!tp || !tp.how || !/SETTINGS/.test(tp.how)) err('The PICTURE setting\'s tip has no HOW naming SETTINGS.', 'src/view/tips.js');
  if (HB.pageFor('quality') !== 'time') err('The PICTURE tip does not lead to the handbook\'s page on settings.', 'src/view/handbook.js');
  const page = HB.HANDBOOK.find(p => p.id === 'time'); if (!page || !/BATTERY SAVER/.test(JSON.stringify(page)) || !/FULL QUALITY/.test(JSON.stringify(page))) err('The handbook\'s page on settings does not say what BATTERY SAVER and FULL QUALITY are.', 'src/view/handbook.js');
  const hud = read('src/view/hud.js'); if (!/QUALITY_SET\.map/.test(hud) || !/'PICTURE'/.test(hud)) err('SETTINGS has no PICTURE row (BATTERY SAVER or FULL QUALITY).', 'src/view/hud.js settingsSheet');
  const w = read('src/view/world.js'); for (const k of ['QQ.lightStep', 'QQ.dyn', 'QQ.quant', 'QQ.partyPts', 'QQ.rayK', 'QS.shadows']) if (!w.includes(k)) err(`view/world.js no longer reads the saver's ${k}.`, 'src/view/world.js');
  if (!/partCap\(\)/.test(read('src/view/spells.js'))) err('view/spells.js no longer caps a cast\'s sparks by the saver.', 'src/view/spells.js');
  return out; }
/* the canary (tools/police/canaries.mjs): the old way, a new number for every blow and heal as the sim sends it, 0 and all,
   must be caught */
export async function canary(){ const FN = await imp('src/view/floatnums.js');
  const OLD = Object.assign({}, FN, {dmgNum: (nums, e, run) => { const m = {x: e.x, y: e.y, t: 0, n: Math.round(e.n*(run.ns || 1)), dmg: true, crit: e.crit, team: e.team, tier: 'normal', life: .9}; nums.push(m); return m; },
    healNum: (nums, e, run) => { const m = {x: e.x, y: e.y, t: 0, n: '+' + Math.round(e.n*(run.ns || 1)), heal: true, tier: 'normal', life: .9}; nums.push(m); return m; }});
  return (await numbers(OLD)).some(f => f.sev === 'error'); }
if (import.meta.url === `file://${process.argv[1]}`){ const all = [...await numbers(), ...await played(), ...await saver()]; for (const f of all) console.log(f.sev, f.area, f.text); console.log(all.filter(f => f.sev === 'error').length, 'errors'); }
