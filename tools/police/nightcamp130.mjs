// Camping inside a long dungeon (iq-m5-130; the user, 4 Nov: "in very long extended dungeons that days pass in-game,
// they should stop midway and camp to rest as they would"), and the grand dungeons a little harder (the user, 4 Nov: "yes,
// but dont bother remeasuring, it shouldn't be so precise"). The night's happenings are kept private: this check counts
// them and never prints one.
//   data  the numbers (a day's waking hours, the earliest when worn, a night's length, the pace much faster than the camp clock above
//         ground, mending and mood within the road camp's caps), the library (every kind several ways, plain words, no
//         counts), the tip with its HOW and page and the handbook's camp page, the summary model reading the nights, the
//         grand step on the guardians (read by the run and the summary model alike)
//   live  contracts played to their end (grand with four and six, a plain one, an escort quest at a grand place): every
//         camp made out of a fight, on ground with no trap, puzzle, chasm or stairs, everyone at the fire by the time they
//         sleep (nobody left behind), the night's length in its bounds, mending and mood within their caps, bread used,
//         the escort bedded and back on its feet, a forced visitor fought and the night gone on, every contract finished;
//         the nights a contract holds against the summary model's
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
import { readFileSync } from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const at = 'src/sim/dungeoncamp.js', CS = await imp('src/view/campset.js');

export async function data(){
  const out = [], D = await imp(at), A = await imp('src/sim/away.js'), RL = await imp('src/sim/realm.js');
  /* every kind of dungeon has a camp of its own (24 Dec, the user: "dungeon camps look uninspired designed") */
  { const S = await imp('src/sim/settings.js'), of = (kind, set) => CS.campKind({where: {kind, set}}, {style: 'hall'}), used = new Set(), C = await imp('src/world/catalogue.js');
    for (const s of Object.keys(S.SETTINGS)) if (s !== 'crypt'){ const k = of('?', s); if (k === 'tomb' || !CS.CAMPS[k]) out.push(F('error', 'nightcamp', `The setting ${s} has no camp of its own (${k}).`, 'src/view/campset.js')); used.add(k); }
    for (const k of ['crypt', 'barrow', 'abbey', 'gate', 'cave']) used.add(of(k, 'crypt')); if (used.size < 12) out.push(F('error', 'nightcamp', `Only ${used.size} kinds of camp for every kind of dungeon.`, 'src/view/campset.js'));
    const looks = Object.values(CS.CAMPS).map(q => [q.hearth, q.mat, q.mark].join()); if (new Set(looks).size !== looks.length) out.push(F('error', 'nightcamp', 'Two kinds of camp are the same camp.', 'src/view/campset.js'));
    for (const q of Object.values(CS.CAMPS)) if (!C.entry(q.tent[0])) out.push(F('error', 'nightcamp', `No shelter "${q.tent[0]}".`, 'src/view/campset.js')); }
  const K = D.DCAMP, main = readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8'), pace = +((main.match(/const CAMP_PACE = (\d+)/) || [])[1] || 0);
  if (!(K.wake >= 14 && K.wake <= 18)) out.push(F('error', 'nightcamp', `A night's camp comes after ${K.wake} waking hours inside (about a day's: 14 to 18).`, at));
  if (!(K.worn >= 8 && K.worn < K.wake)) out.push(F('error', 'nightcamp', `A worn party camps from ${K.worn} hours (sooner than a day's, not at once).`, at));
  if (!(K.night[0] >= 6 && K.night[1] <= 10 && K.night[0] < K.night[1])) out.push(F('error', 'nightcamp', `A night lasts ${K.night.join(' to ')} hours (about a night: 6 to 10).`, at));
  if (!(K.pace > pace && K.pace <= 48)) out.push(F('error', 'nightcamp', `The dungeon's clock while they sleep a quiet night runs ${K.pace}x, the camp clock above ground ${pace}x: the user asked for much faster than the camp's (27 Nov), then faster still (28 Nov), within 48x.`, at));
  if (!(K.mend > 0 && K.mend <= .7 && K.quiet >= 0 && K.quiet <= .15)) out.push(F('error', 'nightcamp', `A night mends ${K.mend} of what is missing (+${K.quiet} quiet): small and capped.`, at));
  if (!(K.mood.cap <= .06 && Math.abs(K.mood.quiet) <= K.mood.cap && Math.abs(K.mood.rough) <= K.mood.cap)) out.push(F('error', 'nightcamp', 'A night\'s mood past the road camp\'s cap (.06).', at));
  if (K.mood.rough < -.02) out.push(F('error', 'nightcamp', 'A disturbed night costs too much spirit.', at));
  // the library: every kind several ways, plain words, nothing counted
  const kinds = {}; for (const q of D.DISTURB){ kinds[q.k] = (kinds[q.k] || 0) + 1;
    if (!q.lines || q.lines.length < 1) out.push(F('error', 'nightcamp', `A happening of kind ${q.k} has no words.`, at));
    for (const l of q.lines || []){ if (/\d/.test(l) || /\b(rooms?|floors?) (left|to go)\b|\bof \d+\b/i.test(l)) out.push(F('error', 'nightcamp', `A night's line counts something (kind ${q.k}).`, at));
      if (/\b(color|honor|armor|gray)\b/i.test(l)) out.push(F('error', 'nightcamp', `A night's line is not in British spelling (kind ${q.k}).`, at)); } }
  for (const k of ['foe', 'sound', 'dead', 'water', 'cold', 'vermin', 'calm']) if (!kinds[k]) out.push(F('error', 'nightcamp', `No happening of kind ${k} in the night's library.`, at));
  if ((D.DISTURB.find(q => q.k === 'foe') || {}).fx === undefined) out.push(F('error', 'nightcamp', 'A visitor in the night has no effect.', at));
  // the tip and the handbook (how, never what happens)
  { const T = await imp('src/view/tips.js'), t = T.tipOf('dungeonCamp'); if (!t || !t.how || t.page !== 'camp') out.push(F('error', 'nightcamp', 'The tip "dungeonCamp" is missing, or has no HOW or handbook page.', 'src/view/tips.js'));
    const HB = await imp('src/view/handbook.js'), P = (HB.HANDBOOK || []).find(p => p.id === 'camp'); if (!P || !/dungeon/i.test(JSON.stringify(P))) out.push(F('error', 'nightcamp', 'The handbook\'s camp page does not tell of camping inside a dungeon.', 'src/view/handbook.js'));
    for (const q of D.DISTURB) for (const l of q.lines) if (JSON.stringify(t || {}).includes(l) || JSON.stringify(P || {}).includes(l)) out.push(F('error', 'nightcamp', 'The tip or the handbook names a night\'s happening (keep them private).', 'src/view/tips.js')); }
  // the summary model: a long contract holds its nights, a short one none
  if (!A.NIGHT_AWAY || D.nightsIn(10*RL.HOUR, A.NIGHT_AWAY) !== 0 || D.nightsIn(40*RL.HOUR, A.NIGHT_AWAY) < 2) out.push(F('error', 'nightcamp', 'The summary model does not read the nights inside (NIGHT_AWAY): time away and a watched contract would disagree.', 'src/sim/away.js'));
  // the grand step on the guardians, read alike by the run and the summary model
  if (!(RL.GRAND_BOSS && RL.GRAND_BOSS[0] === 1 && RL.GRAND_BOSS[1] >= 1.05 && RL.GRAND_BOSS[1] <= 1.15 && RL.GRAND_BOSS[2] >= RL.GRAND_BOSS[1] && RL.GRAND_BOSS[2] <= 1.2)) out.push(F('error', 'nightcamp', `The grand guardians' step is ${JSON.stringify(RL.GRAND_BOSS)} (the user: about a tenth, a little more at the grandest).`, 'src/sim/realm.js'));
  { const src = readFileSync(new URL('../../src/sim/away.js', import.meta.url), 'utf8'), rs = readFileSync(new URL('../../src/sim/run.js', import.meta.url), 'utf8');
    if (!/GRAND_BOSS\[opts\.grand/.test(src)) out.push(F('error', 'nightcamp', 'The summary model does not read the grand guardians\' step.', 'src/sim/away.js'));
    if (!/GRAND_BOSS\[run\.grand\]/.test(rs)) out.push(F('error', 'nightcamp', 'A watched grand contract does not read the guardians\' step.', 'src/sim/run.js')); }
  return out;
}

/* the camp as laid (view/campset.js, 24 Dec): each hero's kit and the place's mark on open floor of the camp's own room,
   never on a bed, by the hearth's middle, in a doorway or on what is searched */
export function layFaults(run, N, L){ const d = run.d, W = d.W, out = [], bad = new Map([[Math.floor(N.y)*W + Math.floor(N.x), 'the hearth']]);
  for (const b of N.beds) for (const [x, y] of [b.cell, [b.cell[0] + b.dx, b.cell[1] + b.dy]]) bad.set(y*W + x, 'a bed');
  for (const m of N.mouths || []) bad.set(m, 'a doorway'); for (const p of d.props) if (p.search || p.solid && p.type !== 'gone') bad.set(Math.floor(p.y)*W + Math.floor(p.x), p.type);
  for (const [q, w] of [...L.kits.map(q => [q, 'a hero\'s kit']), ...(L.mark ? [[L.mark, 'the camp\'s mark']] : []), ...L.side.map(q => [q, q.type])]){ const i = q.y*W + q.x;
    if (bad.has(i)) out.push(`${w} lies on ${bad.get(i)}`); else if (d.tiles[i] !== 1 || d.block[i]) out.push(`${w} lies off the floor`); bad.set(i, w); }
  return out; }
/* a kit moved onto a bed, and a mark into a doorway, must be caught */
export function layCanary(){ const N = {x: 5.5, y: 5.5, beds: [{cell: [3, 4], dx: 0, dy: 1}], mouths: [9]}, d = {W: 11, tiles: new Array(121).fill(1), block: new Array(121).fill(0), props: []}, L = (x, y) => ({kits: [{x, y}], mark: null, side: []});
  return layFaults({d}, N, L(3, 5)).length && layFaults({d}, N, L(9, 0)).length && !layFaults({d}, N, L(7, 7)).length ? '' : 'a kit on a bed or in a doorway was not caught'; }
/* one contract to its end, watching every night */
function watch(R, D, run, out, name, o){
  const HOUR = 75, nights = []; let cur = null, n = 0, forced = false;
  while (!run.result && run.t < 40000 && n++ < 900000){
    const before = run.busy; R.step(run); const N = run.busy && run.busy.kind === 'night' ? run.busy : null;
    if (N && !cur){ cur = {at: run.t, hp: Object.fromEntries(run.heroes.map(h => [h.id, h.hp])), mood: Object.fromEntries(run.heroes.map(h => [h.id, h.mood || 0])), bread: run.supplies.bread, fight: run.inFight || !!run.foes.some(f => f.alive && f.aware && Math.hypot(f.x - N.x, f.y - N.y) < 6)};
      if (cur.fight) out.push(F('error', 'nightcamp', `${name}: a camp was made in the middle of a fight.`, at));
      const d = run.d; for (const b of N.beds) for (const [x, y] of [b.cell, [b.cell[0] + b.dx, b.cell[1] + b.dy]]){ const i = y*d.W + x;
        if (d.tiles[i] !== 1 || (d.chasm && d.chasm[i]) || d.block[i] || d.traps.some(t => !t.disarmed && Math.floor(t.x) === x && Math.floor(t.y) === y) || (d.puzzles || []).some(p => p.cells.includes(i)) || (d.stairs && Math.abs(d.stairs[0] - x) <= 1 && Math.abs(d.stairs[1] - y) <= 1))
          out.push(F('error', 'nightcamp', `${name}: a bed laid on a trap, a puzzle, a chasm, a solid thing or the stairs (${x},${y}).`, at)); }
      for (const q of layFaults(run, N, CS.campLay(run, N))) out.push(F('error', 'nightcamp', `${name}: ${q}.`, 'src/view/campset.js'));
      if (o && o.force && !forced && !o.force.done){ forced = true; o.force.done = true; const i = D.DISTURB.findIndex(q => q.k === 'foe'); N.evs = [{at: 30, D: D.DISTURB[i], i, line: D.DISTURB[i].lines[0]}]; } }
    if (N && cur && N.phase === 'sleep' && !cur.slept && !N.inFight){ cur.slept = true; cur.sleepAt = run.t;
      for (const h of run.heroes) if (!h.downed && !h.dead && h.id !== N.sentry && Math.hypot(h.x - N.x, h.y - N.y) > 4.5) out.push(F('error', 'nightcamp', `${name}: ${h.name} lies ${Math.hypot(h.x - N.x, h.y - N.y).toFixed(1)} cells from the fire when the camp sleeps (left behind).`, at));
      if (run.qnpc && N.bedOf[run.qnpc.id] != null && !run.qnpc.asleep && !run.qnpc.downed) out.push(F('error', 'nightcamp', `${name}: the escort never lay down.`, 'src/sim/questrun.js')); }
    if (N && cur && N.phase === 'sleep' && !N.inFight && N.t > 60 && N.t < 140 && !cur.watched){ cur.watched = true; const w = run.heroes.find(h => h.id === N.sentry);      // (a while into the night: the watch has walked to the doorway)
      if (w && !w.downed && Math.hypot(w.x - N.watch[0], w.y - N.watch[1]) > 2) out.push(F('error', 'nightcamp', `${name}: the watch stands ${Math.hypot(w.x - N.watch[0], w.y - N.watch[1]).toFixed(1)} cells from the doorway an hour into the night.`, at)); }
    if (N && cur){ if (N.phase === 'strike' && !cur.wake) cur.wake = Object.fromEntries(run.heroes.map(h => [h.id, h.mood || 0])); cur.last = Object.fromEntries(run.heroes.map(h => [h.id, h.mood || 0])); }      /* (their spirits as they wake, and just before the camp breaks: a find while packing up, "Wren spots a hidden cache", is the day's, not the night's; Hollowmere Deep escort seed 812) */
    if (!N && cur && before && before.cancelled){ cur = null; continue; }      // (a camp given up before it was made: the party pressed on, iq-m5-144)
    if (!N && cur){ const len = (run.t - cur.at)/HOUR, K = D.DCAMP; cur.len = len; nights.push(cur);
      if (len < K.night[0]*.9 && !before.fought) out.push(F('error', 'nightcamp', `${name}: a night of only ${len.toFixed(1)} hours.`, at));
      if (len > K.night[1] + 3) out.push(F('error', 'nightcamp', `${name}: a night of ${len.toFixed(1)} hours.`, at));
      for (const h of run.heroes){ if (h.dead) continue; const gain = h.hp - cur.hp[h.id], cap = (h.maxHp - cur.hp[h.id])*(K.mend + K.quiet) + h.maxHp*.2 + 2;
        if (gain > cap) out.push(F('error', 'nightcamp', `${name}: ${h.name} mended ${Math.round(gain)} in a night (cap ${Math.round(cap)}).`, at));
        const dm = cur.wake ? (cur.wake[h.id] - cur.mood[h.id]) + ((h.mood || 0) - cur.last[h.id]) : (h.mood || 0) - cur.mood[h.id], back = Math.max(0, (o && o.rest ? o.rest(h) : 0) - cur.mood[h.id]); if (dm > K.mood.cap + .02 + back)      /* (a night's rest also brings low spirits back towards the hero's own, sim/people.js moodDrift: not the camp's lift; iq-m5-141) */ out.push(F('error', 'nightcamp', `${name}: ${h.name}'s spirits rose ${dm.toFixed(3)} in a night (cap ${K.mood.cap}).`, at)); }
      if (run.supplies.bread > cur.bread) out.push(F('error', 'nightcamp', `${name}: the bread grew overnight.`, at));
      if (run.qnpc && (run.qnpc.asleep || run.qnpc.bed)) out.push(F('error', 'nightcamp', `${name}: the escort is still abed after the camp broke.`, 'src/sim/questrun.js'));
      if (run.heroes.some(h => h.asleep)) out.push(F('error', 'nightcamp', `${name}: someone is still asleep after the camp broke.`, at));
      cur = null; } }
  if (!run.result) out.push(F('error', 'nightcamp', `${name}: the contract never finished (floor ${run.floorIdx + 1}, ${run.busy ? run.busy.kind + '/' + (run.busy.phase || '') : 'not busy'}).`, at));
  return nights;
}
export async function live(o){
  o = o || {}; const PE = await imp('src/sim/people.js'), out = [], R = await imp('src/sim/run.js'), D = await imp(at), RL = await imp('src/sim/realm.js'), TR = await imp('src/sim/trip.js'), RO = await imp('tools/realopts.mjs'), A = await imp('src/sim/away.js');
  const party = (lv, six) => [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ...(six ? [['Ash', 'cleric'], ['Tam', 'rogue']] : [])].map(([name, cls]) => ({name, cls, lv}));
  let runs = 0, nights = 0, happen = 0, fights = 0, model = 0, real = 0;
  const one = (site, seed, six, opt) => { const op = RO.realOpts(site, seed, 3), big = six ? TR.bigOf(site, 6) : 0;
    const run = R.newRun(Object.assign({}, op, {seed, big, floors: op.floors + (big >= 2 ? 1 : 0), party: party(site.level, six)}));
    const N = watch(R, D, run, out, `${site.name} (${six ? 'six' : 'four'}, seed ${seed})`, Object.assign({rest: PE.restingMood}, opt || {})); runs++; nights += N.length;
    if (run.result && run.result.nights){ happen += run.result.nights.happen; fights += run.result.nights.fights; }
    const awakeT = run.t - N.reduce((a, c) => a + c.len*75, 0); real += N.length; model += D.nightsIn(awakeT, A.NIGHT_AWAY); return run; };
  // (the forced visitor goes into the first night any contract makes, iq-m5-142: with the lair at the end of the way a
  // contract may finish before it has to camp, so it is no longer pinned to one contract)
  const force = {done: false};
  for (const gr of o.grades || [4, 6, 7]){ const site = RL.SITES.find(s => s.grade === gr && !s.dyn && TR.grandOf(s)); if (!site) continue;
    for (const six of [false, true]) one(site, 8800 + gr*13 + (six ? 1 : 0), six, {force}); }
  { const site = RL.SITES.find(s => s.grade === 5 && !s.dyn && !TR.grandOf(s)); if (site) one(site, 8811, false, {force}); }
  // an escort at a grand place: bedded with the Company and on its feet again
  { const QT = await imp('tools/questtest.mjs'), site = RL.SITES.find(s => s.grade === 6 && !s.dyn && TR.grandOf(s)); if (site){ const run = QT.questRun(site, 'escort', 812); const N = watch(R, D, run, out, `${site.name} (an escort)`, {rest: PE.restingMood}); runs++;      /* (the night's drift back towards a hero's own spirits is excused here as in the others: it was left out, and a low Brynja's drift read as the camp's lift, 14 Nov) */ nights += N.length; } }
  if (!nights) out.push(F('error', 'nightcamp', 'No contract made camp inside: long dungeons should.', at));
  if (Math.abs(model - real) > Math.max(2, real*.25)) out.push(F('warn', 'nightcamp', `The summary model counts ${model} nights where the watched contracts made ${real}: refit NIGHT_AWAY.`, 'src/sim/away.js'));
  if (!fights) out.push(setupFail('nightcamp', 'No visitor was fought in the night (the forced one too).', at));
  out.push(F('info', 'nightcamp', `Contracts played: ${runs}; nights inside: ${nights} (the summary model ${model}); happenings: ${happen}, of them fought: ${fights}.`, at));
  return out;
}

if (import.meta.url === 'file://' + process.argv[1]){
  const L = process.argv[2] || 'data,live'; for (const k of L.split(',')){ const r = await ({data, live})[k]({}); for (const f of r) console.log(k, f.sev, f.text, f.fix || ''); }
}
