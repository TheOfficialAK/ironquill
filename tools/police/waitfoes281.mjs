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
  const W = await imp('src/view/waitfoes.js'), PA = await imp('src/sim/path.js'), DT = .05;
  const prev = new Map(), outT = new Map(), faceAt = new Map(); let bad = null, drawn = 0, posed = 0, worstJump = 0; const kinds = new Set();
  const run = await play(site, seed, weather, (run, RN) => {
    if (bad) return; const H = run.heroes.filter(h => h.alive && !h.downed);
    for (const f of run.foes){ const a0 = prev.has(f) ? prev.get(f) : null, a = o.broken ? o.broken(run, f) : W.waitStep(run, f, DT); prev.set(f, a);
      if (a0 != null){ const j = Math.abs(a - a0); worstJump = Math.max(worstJump, j); if (j > W.WAIT.ease*DT + SLACK){ bad = `${f.name}'s alpha jumped ${a0.toFixed(2)} to ${a.toFixed(2)} in one tick (floor ${run.floorIdx + 1}, ${Math.round(run.t)} s in)`; return; } }
      if (!W.waiting(run, f) || a <= W.WAIT.min){ outT.delete(f); continue; }
      drawn++;
      const R = RN.sightReach(run, f), inSight = H.some(h => Math.hypot(h.x - f.x, h.y - f.y) < R && PA.los(run.d, f.x, f.y, h.x, h.y));
      if (!inSight){ const t = (outT.get(f) || 0) + DT; outT.set(f, t); const rising = a0 != null && a > a0 + 1e-9;
        if (rising || t > 1/W.WAIT.ease + .1){ bad = `${f.name} drawn waiting at ${a.toFixed(2)} out of the party's sight (reach ${R.toFixed(1)}, ${rising ? 'rising' : t.toFixed(2) + ' s'}; floor ${run.floorIdx + 1}, ${Math.round(run.t)} s in)`; return; } }
      else outT.delete(f);
      if (a > .5){ const P = W.waitPose(run, f, run.t, {props: run.d.props}); if (P){ posed++; kinds.add(P.why + ':' + (P.work || 'idle'));
          if (P.face){ const fc = W.waitFacing(f, P.face, run.t), F0 = faceAt.get(f); if (!F0 || F0.f !== fc){ if (F0 && run.t - F0.t < W.WAIT.hold - 1e-6){ bad = `${f.name} turned twice within ${(run.t - F0.t).toFixed(1)} s while waiting`; return; } faceAt.set(f, {f: fc, t: run.t}); } } } } } });
  if (!run.result && !bad) bad = 'the contract never finished';
  return {bad, drawn, posed, kinds, worstJump};
}
export async function bySight({n = 1} = {}){
  const out = [], RL = await imp('src/sim/realm.js'), at = 'src/view/waitfoes.js'; let runs = 0, drawn = 0, posed = 0, worst = 0; const kinds = new Set();
  const brackley = RL.SITES.find(s => /Brackley/.test(s.name));
  const sites = [brackley, ...[1, 3, 5].map(gr => RL.SITES.find(s => s.grade === gr && !s.dyn && s !== brackley))].filter(Boolean);
  for (const site of sites) for (const wx of [{k: 'clear'}, {k: 'fog', strength: 1}]) for (let k = 0; k < n; k++){ const seed = 281 + site.grade*733 + k*97 + (wx.k === 'fog' ? 5 : 0); runs++;
    const R = await oneRun(site, seed, wx); drawn += R.drawn; posed += R.posed; worst = Math.max(worst, R.worstJump); for (const q of R.kinds) kinds.add(q);
    if (R.bad) out.push(F('error', 'logic', `G${site.grade} ${site.name} (${wx.k}): ${R.bad}.`, at, `seed ${seed}`)); }
  if (!drawn) out.push(F('error', 'logic', 'No waiting foe was ever drawn in sight: the check saw nothing to judge.', at));
  if (kinds.size < 2) out.push(F('error', 'logic', `Waiting foes in sight were posed only one way (${[...kinds].join(', ') || 'none'}): statues again.`, at));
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
