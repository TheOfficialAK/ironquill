// Fights that feel right (14 Nov, the user's points of that day; iq-m5-289a). The policing's pass, live and data layers:
//   reach        every ranged calling and every ranged foe's table reaches at least half as far again as it did (the
//                old reaches written here), the melee left as they were
//   distance     real contracts at a few grades: a ranger's, mage's, warlock's and bard's shots go off from well back
//                (the middle shot at RANGED.mid paces or more from its mark), and the ranged spend little of a fight
//                inside KITE.near of a blade (sim/run.js KITE) by their own choice
//   dashes       every move more than a step at once (a charge, a hop back, a drag, a master's rush, a leap) crosses no
//                wall cell (sim/path.js lineClear on its way, tick by tick while a charge is run in the sim) and is no
//                quicker than DASH.top paces a second of the sim's clock (a leap DASH.leapTop); a charge's blow lands
//                only when the charger is there
//   friends      a heal of the Company's reaching a teamed party's hero in a live contract (sim/meet.js; the party worn to
//                under half once a fight so there is something to mend), and theirs ours
// Run on its own: node tools/police/fight289.mjs [n]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
/* the reaches before 14 Nov: what each must now beat by half */
export const OLD = {hero: {ranger: 6, mage: 6, warlock: 6, bard: 5.5}, melee: {knight: 1.15, paladin: 1.15, berserker: 1.2, rogue: 1.1, cleric: 1.15},
  foes: {skel_archer: 5.5, gravecaller: 5.5, r_ranger: 6, r_mage: 6}, slot: 5.5, roles: {archer: 5.5, caster: 5, summoner: 4.5}};
export const RANGED = {mid: 5.2, close: .18, slack: .15};
const LINES = [[['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']], [['Brann', 'knight'], ['Wren', 'warlock'], ['Odrin', 'bard'], ['Brynja', 'cleric']]];
async function play(site, seed, line, watch, extra){
  const RN = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs');
  const o = Object.assign({seed, party: line.map(([name, cls]) => ({name, cls, lv: site.level + 2})), heard: new Set()}, RO.realOpts(site, seed, 1), extra || {});
  const run = RN.newRun(o); while (!run.result && run.t < 9000){ RN.step(run); watch(run, RN); }
  return run;
}
/* the reaches as data */
export async function reach(){
  const out = [], C = await imp('src/sim/classes.js'), RN = await imp('src/sim/run.js'), M = await imp('src/sim/monsters.js'), at = 'src/sim/classes.js';
  for (const [k, r0] of Object.entries(OLD.hero)){ const r = C.CLASSES[k].range; if (!(r >= r0*1.5 - 1e-9)) out.push(F('error', 'logic', `The ${k}'s reach is ${r}, under half as far again as its old ${r0}.`, at)); }
  for (const [k, r0] of Object.entries(OLD.melee)){ const r = C.CLASSES[k].range; if (Math.abs(r - r0) > 1e-9) out.push(F('error', 'logic', `The ${k}'s reach moved from ${r0} to ${r}: the melee stay as they were.`, at)); }
  const FOES = RN.FOES; for (const [k, r0] of Object.entries(OLD.foes)){ const r = FOES[k] && FOES[k].range; if (!(r >= r0*1.5 - 1e-9)) out.push(F('error', 'logic', `The foe ${k}'s reach is ${r}, under half as far again as ${r0}.`, 'src/sim/run.js FOES')); }
  const T = M.ROLE_REACH || null; if (T){ for (const [k, r0] of Object.entries(OLD.roles)) if (!(T[k] >= r0*1.5 - 1e-9)) out.push(F('error', 'logic', `The monster builder's ${k} reaches ${T[k]}, under ${r0*1.5}.`, 'src/sim/monsters.js')); }
  else out.push(F('error', 'logic', 'sim/monsters.js says nothing of its roles\' reaches (ROLE_REACH): the check cannot read them.', 'src/sim/monsters.js'));
  if (!out.length) out.push(F('info', 'logic', `Reaches: ${Object.keys(OLD.hero).map(k => `${k} ${C.CLASSES[k].range}`).join(', ')}; foes ${Object.keys(OLD.foes).map(k => `${k} ${FOES[k].range}`).join(', ')}; roles ${Object.entries(T).map(([k, v]) => k + ' ' + v).join(', ')}.`, at));
  return out;
}
/* one dash judged: {d, ev} the floor and the event (and the move's own time), null when it is sound, else the fault */
export function judgeDash(PA, DASH, d, ev, opened){
  if (ev.sk === 'g_step') return null;      // (the Shadowstep: a step through the shadows, not a run)
  const pts = ev.pts || [[ev.x0, ev.y0], [ev.x1, ev.y1]];
  if (!PA.routeClear(d, pts, opened)) return `a ${ev.sk || ev.type} from (${ev.x0.toFixed(1)}, ${ev.y0.toFixed(1)}) to (${ev.x1.toFixed(1)}, ${ev.y1.toFixed(1)}) crosses a wall cell`;
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const top = ev.type === 'leap' ? DASH.leapTop : DASH.top;
  if (len > .3 && !(ev.dur > 0)) return `a ${ev.sk || ev.type} of ${len.toFixed(1)} paces says nothing of how long it takes`;
  if (len > .3 && len/ev.dur > top + 1e-6) return `a ${ev.sk || ev.type} of ${len.toFixed(1)} paces in ${ev.dur.toFixed(2)} s: ${(len/ev.dur).toFixed(1)} paces a second, past the top of ${top}`;
  return null;
}
/* the ranged's distance and every dash, in real contracts */
export async function live({n = 1, grades = [1, 3, 5]} = {}){
  const out = [], RL = await imp('src/sim/realm.js'), PA = await imp('src/sim/path.js'), RN = await imp('src/sim/run.js'), CL = await imp('src/sim/classes.js'), at = 'src/sim/run.js';
  const DASH = RN.DASH, KITE = RN.KITE, DT = .05; let shots = [], fightT = 0, closeT = 0, dashes = 0, rushes = 0, leaps = 0, runs = 0, rushTicks = 0;
  for (const gr of grades){ const site = RL.SITES.find(s => s.grade === gr && !s.dyn); if (!site) continue;
    for (const line of LINES) for (let k = 0; k < n; k++){ const seed = 289 + gr*811 + k*53 + (line === LINES[1] ? 7 : 0); runs++; let bad = null;
      const last = new Map();
      await play(site, seed, line, (run) => {
        if (bad) return;
        for (const e of run.events){ if (e.type === 'dash' || e.type === 'leap'){ const fault = judgeDash(PA, DASH, run.d, e, run.gateOpen); dashes++; if (e.type === 'leap') leaps++; if (e.walk) rushes++; if (fault){ bad = fault + ` (floor ${run.floorIdx + 1}, ${Math.round(run.t)} s in)`; return; } } }
        for (const u of [...run.heroes, ...run.foes]){ const p = last.get(u); last.set(u, [u.x, u.y, !!u.rush]);
          if (u.rush || (p && p[2])){ if (!p) continue; const m = Math.hypot(u.x - p[0], u.y - p[1]); rushTicks++;
            if (m/DT > DASH.top + 1e-6){ bad = `${u.name} ran a charge at ${(m/DT).toFixed(1)} paces a second, past the top of ${DASH.top}`; return; }
            if (!PA.lineClear(run.d, p[0], p[1], u.x, u.y, run.gateOpen)){ bad = `${u.name}'s charge crossed a wall cell between (${p[0].toFixed(1)}, ${p[1].toFixed(1)}) and (${u.x.toFixed(1)}, ${u.y.toFixed(1)})`; return; } } }
        if (!run.inFight) return;
        const blades = run.foes.filter(f => f.alive && f.aware && f.kind !== 'cage' && !(f.k || RN.FOES[f.kind] || {}).proj);
        for (const h of run.heroes){ if (!h.alive || h.downed || !CL.isRanged(h)) continue; fightT += DT;
          if (blades.some(f => Math.hypot(f.x - h.x, f.y - h.y) < KITE.near)) closeT += DT;
          const cd0 = h._cd289; h._cd289 = h.cd; if (cd0 != null && h.cd > cd0 + .3 && h.target && h.target.alive) shots.push(Math.hypot(h.target.x - h.x, h.target.y - h.y)); }
      });
      if (bad) out.push(F('error', 'logic', `G${gr} ${site.name} (${line.map(q => q[1]).join(', ')}): ${bad}.`, at, `seed ${seed}`)); } }
  shots.sort((a, b) => a - b); const mid = shots.length ? shots[Math.floor(shots.length/2)] : 0, share = fightT ? closeT/fightT : 0;
  if (shots.length < 20) out.push(F('error', 'logic', `Only ${shots.length} ranged shots were seen in ${runs} contracts: the check saw too little to judge.`, at));
  else if (mid < RANGED.mid) out.push(F('error', 'logic', `The ranged's middle shot went off ${mid.toFixed(1)} paces from its mark (at least ${RANGED.mid} wanted): they stand too close.`, at));
  if (fightT > 0 && share > RANGED.close) out.push(F('error', 'logic', `The ranged spent ${(share*100).toFixed(0)}% of their fighting time within ${KITE.near} paces of a blade (at most ${RANGED.close*100}%).`, at));
  if (!dashes) out.push(F('error', 'logic', 'No charge, hop or leap was seen: the dash check saw nothing to judge.', at));
  if (!rushes) out.push(F('error', 'logic', 'No charge was run in the sim (a paladin\'s or a knight\'s): the check saw nothing to judge.', at));
  out.push(F('info', 'logic', `${runs} contracts: ${shots.length} ranged shots, the middle one from ${mid.toFixed(1)} paces (a quarter ${shots.length ? shots[Math.floor(shots.length/4)].toFixed(1) : '-'}, three quarters ${shots.length ? shots[Math.floor(shots.length*3/4)].toFixed(1) : '-'}); ${(share*100).toFixed(1)}% of the ranged's fighting time within ${KITE.near} of a blade; ${dashes} dashes and leaps (${rushes} charges run, ${leaps} leaps), ${rushTicks} ticks of charging, none through a wall or past the top.`, at));
  return out;
}
/* healing between friendly parties: a teamed party fighting beside a Company with a cleric */
export async function friends({grades = [1, 3, 5], n = 2} = {}){
  const out = [], RL = await imp('src/sim/realm.js'), at = 'src/sim/run.js friendHeal'; let ours = 0, theirs = 0, runs = 0, met = 0;
  const line = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']];
  for (const gr of grades){ const site = RL.SITES.find(s => s.grade === gr && !s.dyn); if (!site) continue;
    for (let k = 1; k <= n; k++){ const seed = 1000*gr + k*97; runs++;
      const M = {temper: 'friendly', who: 'rival', id: null, name: 'The Silver Keys', cols: ['#3a5a9a', '#e8d8a0'], tag: 'SK', cls: ['knight', 'cleric', 'ranger'], lv: site.level, n: 3};
      let worn = -1; const run = await play(site, seed, line, (run) => { const S = new Set((run.strangers || []).map(s => s.id)), MM = run.meet;
        if (MM && MM.O && MM.mode && MM.mode.k === 'team' && run.inFight && worn !== run.fightNo){ worn = run.fightNo; MM.O.hp = Math.min(MM.O.hp, .45); }      /* (the case: a friendly party worn down beside the Company, once a fight) */
        for (const e of run.events) if (e.type === 'heal' && e.friend){ if (S.has(e.id)) ours++; else if (run.heroes.some(h => h.id === e.id) && S.has(e.src)) theirs++; } }, {meet: M});
      if (run.result && run.result.meet && run.result.meet.met) met++; } }
  if (!met) out.push(F('error', 'logic', `No teamed party was met in ${runs} contracts: the check saw nothing to judge.`, at));
  else if (!ours) out.push(F('error', 'logic', `In ${runs} contracts with a friendly party beside the Company, no heal of the Company's ever reached one of theirs.`, at));
  out.push(F('info', 'logic', `${runs} contracts with a friendly party (${met} met): ${ours} heals of the Company's reached them, ${theirs} of theirs reached the Company.`, at));
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`){ const n = +process.argv[2] || 1; for (const f of [...await reach(), ...await live({n}), ...await friends()]) console.log(f.level, f.text, f.where || '', f.detail || ''); }
