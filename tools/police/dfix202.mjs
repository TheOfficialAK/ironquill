// The user's points 1, 13 and 20 (iq-m5-200). The policing's pass, live layer:
//   foes notice   real contracts at a few grades: a foe not yet stirred that a standing hero has in plain sight within the
//                 party's light, outside the lair before the party goes in and never asleep in a niche or under water,
//                 for more than STARE seconds running is a party walking past foes that never react (point 1)
//   others help   friends and traders working the same halls join the Company's fight when it comes within their reach
//                 and in their sight, and the neutral stand off and fight back only when set upon (point 13): a friendly
//                 party in reach of the fight, in sight, not fighting it for more than HELP seconds fails, as does a
//                 contract where nobody of theirs ever joined a fight; an archer of theirs looses real arrows
//   no floor holds the user's own case (the Greywater Catacombs, Grade II, a party of three at level 7 listed Brynja,
//                 Brann, Wren, tools/floorstall202.mjs): a stretch with no new room, fight, puzzle or camp over STALL s
//                 fails; and every hero is in the marching order whichever of them is listed first (the cause)
//   no lock holds real contracts with the lost key likeliest on every floor (tools/keystall202.mjs), alone and with others
//                 in the halls: a lock held longer than KEY_FAIL seconds of the dungeon's clock fails (point 20)
// Run on its own: node tools/police/dfix202.mjs [n]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const STARE = 3, HELP = 4;
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
async function play(site, seed, meet, watch){
  const RN = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs');
  const run = RN.newRun(Object.assign({seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, seed, 1), meet ? {meet} : {}));
  while (!run.result && run.t < 16000){ RN.step(run); if (run.tick % 4 === 0) watch(run); }
  return run;
}
export async function notice({n = 1, grades = [1, 3, 5]} = {}){
  const out = [], RL = await imp('src/sim/realm.js'), PA = await imp('src/sim/path.js'), at = 'src/sim/run.js'; let runs = 0, worst = 0;
  for (const gr of grades) for (let k = 0; k < n; k++){ const sites = RL.SITES.filter(s => s.grade === gr && !s.dyn), site = sites[k % sites.length], seed = 51 + gr*977 + k*131; runs++;
    const stare = new Map(); let bad = null;
    const run = await play(site, seed, null, run => {
      const H = run.heroes.filter(h => h.alive && !h.downed), d = run.d;
      for (const f of run.foes){ if (!f.alive || f.aware || f.team !== 1 || f.hidden || f.dormant || f.kind === 'cage' || f.asleep){ stare.delete(f.id); continue; }
        if (f.room >= 0 && d.rooms[f.room].type === 'boss' && !run.arena){ stare.delete(f.id); continue; }      // (the lair waits for the party to come for it)
        const i = Math.floor(f.y)*d.W + Math.floor(f.x), seen = run.visible[i] && H.some(h => Math.hypot(h.x - f.x, h.y - f.y) <= 5.5 && PA.los(d, h.x, h.y, f.x, f.y));
        if (!seen){ stare.delete(f.id); continue; }
        const t = (stare.get(f.id) || 0) + .2; stare.set(f.id, t); worst = Math.max(worst, t); if (t > STARE && !bad) bad = `${f.name} at ${f.x.toFixed(1)},${f.y.toFixed(1)} on floor ${run.floorIdx + 1}, ${Math.round(run.t)} s in`; } });
    if (!run.result) out.push(F('error', 'logic', `G${gr} ${site.name}: the contract never finished.`, at, `seed ${seed}`));
    if (bad) out.push(F('error', 'logic', `G${gr} ${site.name}: a foe in plain sight of the party never noticed it (${bad}).`, at, `seed ${seed}`)); }
  out.push(F('info', 'logic', `${runs} contracts: the longest a foe stood unstirred in plain sight of the party ${worst.toFixed(1)} s (fails past ${STARE} s).`, at));
  return out;
}
export async function helpers({n = 1, grades = [1, 3, 5]} = {}){
  const out = [], RL = await imp('src/sim/realm.js'), MT = await imp('src/sim/meet.js'), PA = await imp('src/sim/path.js'), at = 'src/sim/meet.js'; let runs = 0, joined = 0, stood = 0, arrows = 0, worst = 0;
  for (const gr of grades) for (const temper of ['friendly', 'trader', 'neutral']) for (let k = 0; k < n; k++){ const site = RL.SITES.find(s => s.grade === gr && !s.dyn), seed = 909 + gr*313 + k*71 + temper.length;
    const M = {temper, who: 'hunter', id: null, name: 'Corvin Ash', cols: null, n: 3, cls: ['ranger', 'knight', 'mage'], lv: site.level, siteLv: site.level, head: .1}; runs++;
    let held = 0, bad = null;
    const run = await play(site, seed, M, run => {
      for (const s of run.shots || []) if (s.src != null && (run.strangers || []).some(q => q.id === s.src)) s._seen || (s._seen = true, arrows++);
      const Mm = run.meet; if (!Mm || !run.inFight || temper === 'neutral') return;
      const S = (run.strangers || []).filter(s => s.alive && !s.downed); if (!S.length || Mm.O.phase !== 'here' || (Mm.O.task && Mm.O.task.kind === 'leave') || (Mm.mode && Mm.mode.k !== 'talk' && Mm.mode.k !== 'team')) { held = 0; return; }
      const near = run.foes.some(f => f.alive && f.aware && f.team === 1 && S.some(s => Math.hypot(f.x - s.x, f.y - s.y) < MT.JOIN.r && PA.los(run.d, s.x, s.y, f.x, f.y)));
      if (near && !(Mm.mode && Mm.mode.k === 'team')){ held += .2; worst = Math.max(worst, held); if (held > HELP && !bad) bad = `${Math.round(run.t)} s in, floor ${run.floorIdx + 1}`; } else held = 0; });
    const R = (run.result && run.result.meet) || {}; if (R.assisted) joined++; if (R.stood) stood++;
    if (!run.result) out.push(F('error', 'others', `G${gr} ${temper}: the contract never finished.`, at, `seed ${seed}`));
    if (bad) out.push(F('error', 'others', `G${gr} ${temper}: a ${temper} party stood by the Company's fight in reach and in sight without joining it (${bad}).`, at, `seed ${seed}`)); }
  if (runs && !joined) out.push(F('error', 'others', 'No friendly or trading party ever joined the Company\'s fight.', at));
  if (runs && !arrows) out.push(F('error', 'others', 'No archer of another party ever loosed an arrow.', at));
  out.push(F('info', 'others', `${runs} contracts with others: joined a fight in ${joined}, stood off in ${stood}, ${arrows} shots of theirs; the longest a friend stood by a fight ${worst.toFixed(1)} s (fails past ${HELP} s).`, at));
  return out;
}
export async function locks({n = 1, grades = [3, 5]} = {}){
  const out = [], K = await imp('tools/keystall202.mjs'), R = K.keyRuns(n, grades), at = 'src/sim/run.js';
  for (const b of R.bad) out.push(F('error', 'logic', `A lost key's lock held the party: ${b}.`, at));
  out.push(F('info', 'logic', `${R.runs} contracts with the lost key: ${R.locks} locks met, ${R.forced} broken open, the longest held ${Math.round(R.worst)} s (fails past ${K.KEY_FAIL} s).`, at));
  return out;
}
export async function stalls({n = 2} = {}){
  const out = [], RN = await imp('src/sim/run.js'), FS = await imp('tools/floorstall202.mjs'), at = 'src/sim/run.js';
  const P = [['Brynja', 'berserker'], ['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage']];
  for (let k = 0; k < P.length; k++){ const party = P.slice(k).concat(P.slice(0, k)).map(([name, cls]) => ({name, cls, lv: 7})), run = RN.newRun({seed: 11 + k, party, heard: new Set()});
    const miss = run.heroes.filter(h => !run.order.includes(h.id)).length; if (miss) out.push(F('error', 'logic', `A party listed ${party.map(h => h.name).join(', ')} leaves ${miss} of them out of the marching order: they never follow, and a search they begin never ends.`, at)); }
  const R = FS.stallRuns('catacombs', n, ['brynja', 'brann', 'wren'], 7);
  for (const b of R.bad) out.push(F('error', 'logic', `A floor held the party: ${b}.`, at));
  out.push(F('info', 'logic', `${R.runs} contracts in the Greywater Catacombs with a party of three at level 7: the longest with no new room, fight or puzzle ${Math.round(R.worst)} s (fails past ${FS.STALL} s).`, at));
  return out;
}
if (import.meta.url === 'file://' + process.argv[1]){ const n = +(process.argv[2] || 1); const which = process.argv[3] || 'notice,helpers,locks,stalls';
  const r = []; if (which.includes('notice')) r.push(...await notice({n})); if (which.includes('helpers')) r.push(...await helpers({n})); if (which.includes('locks')) r.push(...await locks({n})); if (which.includes('stalls')) r.push(...await stalls({n}));
  for (const f of r) console.log(f.sev.toUpperCase(), f.area, f.text, f.fix || ''); }
/* nobody stands about with nothing to do (iq-m5-222, tools/stand222.mjs): the leader still, no goal, outside a fight,
   a puzzle and a night's camp but for the walk to the beds, longer than STAND seconds */
export async function stands(){
  const out = [], S = await imp('tools/stand222.mjs'), at = 'src/sim/dungeoncamp.js', R = S.standRuns();
  for (const r of R) if (r.worst > S.STAND) out.push(F('error', 'logic', `${r.what}: the leader stood about with nothing to do for ${r.worst.toFixed(1)} s (${r.where}).`, at));
  out.push(F('info', 'logic', `${R.length} contracts: the longest anyone stood about ${Math.max(...R.map(r => r.worst)).toFixed(1)} s (fails past ${S.STAND} s).`, at));
  return out;
}
