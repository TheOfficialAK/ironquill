// Checks for iq-m5-353: monsters on their rounds (the user, 29 Nov: "a lot of monsters just stand around waiting, some should
// patrol and encounter the party"; src/sim/patrol.js).
//   data  the rules: who walks (brutes and skirmishers, the plain floor's skeletons) and who keeps its post; a share by
//         grade between a quarter and a half; the four banter kinds in every voice, each line a quick word
//   live  real contracts as the game builds them at Grades I, III and V, the stillness watchdog on: patrols set and met,
//         no patroller in the lair's room or the way in, never a master or lieutenant, nobody still with no reason, and the
//         same contract played twice comes out the same (seeded)
// judge() reads one record; the canary hands it records that break each rule and must be told so.
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/patrol.js, src/sim/run.js enterFloor, foeAct';

export async function data(){
  const out = [], P = await imp('src/sim/patrol.js'), V = await imp('src/sim/voices.js'), voices = Object.keys(V.VOICES), T = P.PATROL;
  for (const [g, p] of Object.entries(T.share)) if (!(p >= .2 && p <= .6)) out.push(F('error', 'patrols', `Grade ${g} sends a patrol from ${Math.round(p*100)}% of rooms: between a fifth and three fifths, never every room.`, AT));
  for (const r of ['caster', 'archer', 'healer', 'summoner']) if (T.roles.includes(r)) out.push(F('error', 'patrols', `A ${r} walks the rounds: casters, archers, healers and summoners keep their posts.`, AT));
  if (!(T.pace > .3 && T.pace < .8)) out.push(F('error', 'patrols', `A patrol walks at ${T.pace} of its speed: a walk, never a run.`, AT));
  for (const [k, B] of Object.entries(P.PATROL_TALK)){ for (const v of voices) if (!B[v] || !B[v].length) out.push(F('error', 'patrols', `The patrol's ${k} has no lines for the ${v} voice.`, AT));
    for (const L of Object.values(B)) for (const t of L) if (t.length > 48) out.push(F('error', 'patrols', `A patrol line is longer than a quick word (${t.length} letters).`, AT)); }
  out.push(F('info', 'patrols', `Patrols: ${Math.round(T.share[1]*100)}% of rooms at Grade I to ${Math.round(T.share[8]*100)}% at VIII, packs of ${T.pack} at most, ${Object.keys(P.PATROL_TALK).length} banter kinds.`, AT));
  return out; }

export function judge(rec, where = 'the contracts'){
  const out = [];
  if (!(rec.set > 0)) out.push(F('error', 'patrols', `${where}: no foe was sent on its rounds.`, AT));
  if (!(rec.met > 0)) out.push(F('error', 'patrols', `${where}: no patrol ever met the party.`, AT));
  if (rec.wrong > 0) out.push(F('error', 'patrols', `${where}: ${rec.wrong} patrols were a master, a lieutenant, a sleeper or a caster, or walked from the lair's room or the way in.`, AT));
  if (rec.differ) out.push(F('error', 'patrols', `${where}: the same contract played twice came out differently (${rec.differ}).`, AT));
  for (const s of rec.still || []) out.push(F('error', 'stillness', `${where}: ${s}`, 'src/sim/watchdog.js'));
  return out; }

async function once(opts){ const R = await imp('src/sim/run.js'), run = R.newRun(Object.assign({}, opts, {party: opts.party.map(p => Object.assign({}, p))}));
  let wrong = 0; const seen = new Set();
  while (!run.result && run.t < 9000){ R.step(run);
    for (const f of run.foes) if (f.patrol && !seen.has(f.id)){ seen.add(f.id); const rm = run.d.rooms[f.patrol.from];
      if (f.boss || f.lt || f.kit || f.dormant || (f.role && !['brute', 'skirmisher'].includes(f.role)) || !rm || ['boss', 'entrance', 'vault'].includes(rm.type)) wrong++; } }
  return {run, wrong, sig: `${run.result && run.result.won}|${Math.round(run.t)}|${run.patrols || 0}|${run.patrolMet || 0}`}; }
export async function play(o = {}){
  const Re = await imp('src/sim/realm.js'), G = await imp('src/sim/guild.js'), T = await imp('src/sim/trip.js'), WD = await imp('src/sim/watchdog.js');
  WD.watchOn(true); const now0 = Date.now; Date.now = () => 1.7e12; const g = G.newGuild(); Date.now = now0;
  const rec = {runs: 0, set: 0, met: 0, wrong: 0, differ: '', still: []}, P = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
  for (const gr of o.grades || [1, 3, 5]){
    const site = Re.SITES.filter(s => s.grade === gr && !s.dyn)[1] || Re.SITES.find(s => s.grade === gr), opts = T.contractOpts(g, site);
    opts.seed = 35300 + gr*11; opts.level = site.level; opts.party = P.map(([name, cls]) => ({name, cls, lv: site.level}));
    const A = await once(opts); rec.runs++; rec.set += A.run.patrols || 0; rec.met += A.run.patrolMet || 0; rec.wrong += A.wrong;
    for (const f of WD.watchOf(A.run).faults) if (f.what === 'still' || f.what === 'stalled fight') rec.still.push(`${site.name} (seed ${opts.seed}): ${WD.faultLine(f)}. ${WD.snapLine(f)}`);
    if (gr === (o.grades || [1, 3, 5])[0]){ const B = await once(opts); if (B.sig !== A.sig) rec.differ = `${A.sig} against ${B.sig}`; } }
  return rec; }
export async function live(o = {}){
  const rec = await play(o); if (!rec.runs) return [setupFail('monsters on patrol', 'no contract could be played', AT)];
  const out = judge(rec); out.push(F('info', 'patrols', `${rec.runs} contracts: ${rec.set} patrols set, ${rec.met} met the party; still with no reason ${rec.still.length}.`, AT)); return out; }
export function canary(){
  const ok = {set: 9, met: 4, wrong: 0, differ: '', still: []};
  const bad = [Object.assign({}, ok, {set: 0}), Object.assign({}, ok, {met: 0}), Object.assign({}, ok, {wrong: 1}), Object.assign({}, ok, {differ: 'true|900 against true|901'}), Object.assign({}, ok, {still: ['a skeleton stood still outside a fight for over 20 s with no reason']})];
  return !judge(ok).length && bad.every(r => judge(r).some(f => f.sev === 'error')); }
