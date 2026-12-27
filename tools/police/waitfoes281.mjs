// Waiting monsters (iq-m5-281; the user, 13 Nov: cultists stood still in plain sight at Brackley Fort, far past where
// they would have seen the party). The policing's pass, live layer, view only:
//   by sight     real contracts at a few sites and grades, in clear air and in fog: the view's alpha for every foe
//                (view/waitfoes.js waitStep, stepped with the sim's own tick) never rises for a foe that has not stirred
//                unless a standing hero has it in the sim's line within the one shared reach (sim/run.js sightReach, the
//                reach the sim notices by); a waiting foe drawn at all is within that reach or fading out after it was
//   no pops      the drawn alpha never moves more than WAIT.ease a second between ticks (a little slack), however the
//                foe stirs, rounds a corner or is left behind
//   one reach    sightReach is the sim's own: the notice in foeAct reads it (static), and it is read, never written
//   idle         a waiting foe in sight is posed (view/waitfoes.js waitPose) in more than one way across the contracts,
//                its facing as drawn (waitFacing) turned never within WAIT.hold seconds of the last
//   lairs        a master, a lieutenant and those about them (446, view/lairlife.js) may be drawn from LAIR.see times that
//                reach, only over floor that is drawn too; a leader never waits as a common guard does, its head is up
//                before the sim wakes it in plain sight, and after a win the victors do more than one thing
// Run on its own: node tools/police/waitfoes281.mjs [n]
import { F } from './lib.mjs';
import { readFileSync } from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
export const SLACK = .02;
async function play(site, seed, weather, watch){
  const RN = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs');
  const o = Object.assign({seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, seed, 1));
  if (weather !== undefined) o.weather = weather;
  const run = RN.newRun(o);
  while (!run.result && run.t < 9000){ RN.step(run); watch(run, RN); }
  return run;
}
/* the check itself on one contract: returns {bad, drawn, posed, kinds, worst} */
export async function oneRun(site, seed, weather, o = {}){
  const W = await imp('src/view/waitfoes.js'), PA = await imp('src/sim/path.js'), LL = await imp('src/view/lairlife.js'), DT = .05;
  const prev = new Map(), outT = new Map(), dark = new Map(), faceAt = new Map(); const pose = o.pose || W.waitPose, last = new Map(), lair = {seen: 0, woke: 0, up: 0, won: new Set(), down: []}; let bad = null, drawn = 0, posed = 0, worstJump = 0; const kinds = new Set();
  const run = await play(site, seed, weather, (run, RN) => {
    if (bad) return; const H = run.heroes.filter(h => h.alive && !h.downed);
    if (run.state === 'won' && !run.result) for (const h of run.heroes){ const P = LL.wonPose(run, h); if (P) lair.won.add(P.work); }
    for (const f of run.foes){ const a0 = prev.has(f) ? prev.get(f) : null, a = o.broken ? o.broken(run, f) : W.waitStep(run, f, DT); prev.set(f, a);
      if (a0 != null){ const j = Math.abs(a - a0); worstJump = Math.max(worstJump, j); if (j > W.WAIT.ease*DT + SLACK){ bad = `${f.name}'s alpha jumped ${a0.toFixed(2)} to ${a.toFixed(2)} in one tick (floor ${run.floorIdx + 1}, ${Math.round(run.t)} s in)`; return; } }
      if (!W.waiting(run, f) || a <= W.WAIT.min){ const q = last.get(f); if (q && !W.waiting(run, f)){ last.delete(f); if (f.alive && f.hp >= f.maxHp && run.t - q.t < .2 && q.a > .9){ lair.woke++; const P = q.work !== 'heed' && pose(run, f, run.t, {props: run.d.props}); if (q.work === 'heed' || P && P.work === 'heed') lair.up++; else lair.down.push(`${f.name} floor ${run.floorIdx + 1} ${Math.round(run.t)} s openT ${f.openT - run.t}`); } } outT.delete(f); continue; }
      drawn++;
      const R0 = RN.sightReach(run, f), L = LL.leaderOf(run, f, W.waiting), R = L ? R0*LL.LAIR.see : R0, inSight = H.some(h => Math.hypot(h.x - f.x, h.y - f.y) < R && PA.los(run.d, f.x, f.y, h.x, h.y));
      if (!inSight){ const t = (outT.get(f) || 0) + DT; outT.set(f, t); const rising = a0 != null && a > a0 + 1e-9;
        if (rising || t > 1/W.WAIT.ease + .1){ bad = `${f.name} drawn waiting at ${a.toFixed(2)} out of the party's sight (reach ${R.toFixed(1)}, ${rising ? 'rising' : t.toFixed(2) + ' s'}; floor ${run.floorIdx + 1}, ${Math.round(run.t)} s in)`; return; } }
      else outT.delete(f);
      if (L && a > .5 && inSight && !H.some(h => Math.hypot(h.x - f.x, h.y - f.y) < R0 && PA.los(run.d, f.x, f.y, h.x, h.y)) && !LL.seenCells(run)[Math.floor(f.y)*run.d.W + Math.floor(f.x)]){
        const t = (dark.get(f) || 0) + DT; dark.set(f, t); if (a0 != null && a > a0 + 1e-9 || t > 1/W.WAIT.ease + .1) bad = `${f.name} drawn waiting on floor that is not drawn (floor ${run.floorIdx + 1}, ${Math.round(run.t)} s in)`; if (bad) return; }      // (one that gave up the chase out there fades like any other gone from sight: the same moment to do it in, 449)
      else dark.delete(f);
      if (f === L && a > .5 && !(f.stunT > run.t) && Math.hypot(f.x - f.px, f.y - f.py) <= .002){ const P = pose(run, f, run.t, {props: run.d.props}); lair.seen++; last.set(f, {t: run.t, a, work: P && P.work}); if (!P || !/^(master|heed)$/.test(P.why)){ bad = `${f.name}, a ${f.boss ? 'master' : 'lieutenant'}, waits as a common guard does (${P ? P.why : 'no pose'}; floor ${run.floorIdx + 1}, ${Math.round(run.t)} s in)`; return; } }
      if (a > .5){ const P = pose(run, f, run.t, {props: run.d.props}); if (P){ posed++; kinds.add(P.why + ':' + (P.work || 'idle'));
          if (P.face){ const fc = W.waitFacing(f, P.face, run.t), F0 = faceAt.get(f); if (!F0 || F0.f !== fc){ if (F0 && run.t - F0.t < W.WAIT.hold - 1e-6){ bad = `${f.name} turned twice within ${(run.t - F0.t).toFixed(1)} s while waiting`; return; } faceAt.set(f, {f: fc, t: run.t}); } } } } } });
  if (!run.result && !bad) bad = 'the contract never finished';
  return {bad, drawn, posed, kinds, worstJump, lair};
}
export async function bySight({n = 1} = {}){
  const out = [], RL = await imp('src/sim/realm.js'), at = 'src/view/waitfoes.js'; const LR = {seen: 0, woke: 0, up: 0, won: new Set()}; let runs = 0, drawn = 0, posed = 0, worst = 0; const kinds = new Set();
  const brackley = RL.SITES.find(s => /Brackley/.test(s.name));
  const sites = [brackley, ...[1, 3, 5].map(gr => RL.SITES.find(s => s.grade === gr && !s.dyn && s !== brackley))].filter(Boolean);
  for (const site of sites) for (const wx of [{k: 'clear'}, {k: 'fog', strength: 1}]) for (let k = 0; k < n; k++){ const seed = 281 + site.grade*733 + k*97 + (wx.k === 'fog' ? 5 : 0); runs++;
    const R = await oneRun(site, seed, wx); drawn += R.drawn; posed += R.posed; worst = Math.max(worst, R.worstJump); for (const q of R.kinds) kinds.add(q); LR.seen += R.lair.seen; LR.woke += R.lair.woke; LR.up += R.lair.up; for (const q of R.lair.won) LR.won.add(q);
    if (R.bad) out.push(F('error', 'logic', `G${site.grade} ${site.name} (${wx.k}): ${R.bad}.`, at, `seed ${seed}`)); }
  if (!drawn) out.push(F('error', 'logic', 'No waiting foe was ever drawn in sight: the check saw nothing to judge.', at));
  if (kinds.size < 2) out.push(F('error', 'logic', `Waiting foes in sight were posed only one way (${[...kinds].join(', ') || 'none'}): statues again.`, at));
  if (!LR.seen) out.push(F('error', 'logic', 'No waiting master or lieutenant was ever drawn: the lairs were never seen living.', 'src/view/lairlife.js'));
  if (LR.woke && LR.up < LR.woke*.8) out.push(F('error', 'logic', `Leaders woke in plain sight with their heads still down ${LR.woke - LR.up} times of ${LR.woke}: the pose jumps into the fight.`, 'src/view/lairlife.js'));
  if (LR.won.size < 3) out.push(F('error', 'logic', `After the wins the victors did only ${[...LR.won].join(', ') || 'nothing'}: all alike again.`, 'src/view/lairlife.js'));
  out.push(F('info', 'logic', `Lairs: leaders drawn waiting ${(LR.seen*.05).toFixed(0)} s in all, ${LR.up} of ${LR.woke} woke with their heads up; after a win ${[...LR.won].join(', ')}.`, 'src/view/lairlife.js'));
  out.push(F('info', 'logic', `${runs} contracts in clear air and fog: ${drawn} foe-ticks drawn waiting, ${posed} of them posed, ${kinds.size} kinds of waiting (${[...kinds].slice(0, 8).join(', ')}); the largest step in a drawn alpha ${worst.toFixed(3)} a tick.`, at));
  return out;
}
export async function oneReach(){
  const out = [], at = 'src/sim/run.js', src = readFileSync(new URL('../../src/sim/run.js', import.meta.url), 'utf8'), W = readFileSync(new URL('../../src/view/waitfoes.js', import.meta.url), 'utf8');
  if (!/export function sightReach\(run, f\)/.test(src)) out.push(F('error', 'logic', 'sim/run.js has no shared sightReach(run, f).', at));
  if (!/const seeR = sightReach\(run, f\)/.test(src)) out.push(F('error', 'logic', 'The foes\' notice in foeAct does not read the shared sightReach.', at));
  if ((src.match(/7 : 5\.2\)\*WX\(run\)\.sight/g) || []).length !== 1) out.push(F('error', 'logic', 'The reach is written out more than once in sim/run.js: one formula only.', at));
  if (!/sightReach\(run, f\)/.test(W)) out.push(F('error', 'logic', 'view/waitfoes.js does not draw by the shared sightReach.', 'src/view/waitfoes.js'));
  if (/\bf\.\w+\s*=[^=]/.test(W.replace(/\/\*[\s\S]*?\*\//g, ''))) out.push(F('error', 'logic', 'view/waitfoes.js writes to a foe: the view must only read.', 'src/view/waitfoes.js'));
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`){ const n = +process.argv[2] || 1; for (const f of [...await oneReach(), ...await bySight({n})]) console.log(f.level, f.text, f.where || '', f.detail || ''); }
