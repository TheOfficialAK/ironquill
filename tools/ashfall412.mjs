// The Ashfall War built again a slice at a time (412, the outside audit's item 2): the war under way in a save is built
// again from its seed when it is opened, and in one frame that took 60 to 145 ms at tick 1500. src/main.js now builds it
// a few milliseconds a frame (sim/war.js warRebuild, warRebuildStep). This proves the sliced build gives the one-pass
// replay's war to the last number: the same ticks in the same order, the cards answered as they were (real choices, not
// only the Steward's), the same random stream; with two builds abandoned midway (a guild switched twice mid-restore) and
// one paused while another war was built and then taken up again.
//
//   node tools/ashfall412.mjs [seed=7919] [level=88] [tick=1500]
import { newWar, warStep, answer, warRebuild, warRebuildStep, warSnap } from '../src/sim/war.js';
import { sampleForce } from './war.mjs';

/* a war played live to a tick with somebody at the cards (time standing still at each, answered after a while), not the
   Steward's choices: the save's {seed, inputs, mem, ticks, cards} as src/main.js warFrame keeps it */
export function playLive(seed = 7919, level = 88, to = 1500){
  const inputs = sampleForce(level), W = newWar(seed, inputs, {}, {}); let n = 0, mine = 0;
  while (W.tick < to && !W.over && n++ < 200000){ const Q = W.ask;
    if (Q && Q.wait >= 1){ let c = null;
      if (Q.k === 'council'){ const pl = Q.steward.places.map(p => Object.assign({}, p)); for (const p of pl.slice(0, 2)) p.post = (p.post + 1) % 18; c = {places: pl}; }
      else if (Q.k === 'lull' && Q.steward.acts.length){ const a = Q.steward.acts[0]; c = {acts: Q.steward.acts.map(b => b === a ? {co: a.co, act: a.act === 'fall' ? 'hold' : 'fall'} : b)}; }
      else if (Q.k === 'strike'){ const part = ['tail', 'jaw', 'claws'].find(k => !W.ash.parts[k].broken); if (part) c = {part, go: Q.steward.go}; }
      if (c) mine++; answer(W, c); }
    warStep(W, {hold: true}); }
  return {war: {seed, inputs, mem: {}, ticks: W.tick, cards: JSON.parse(JSON.stringify(W.answers || []))}, mine, answered: (W.answers || []).length, live: W}; }

/* the one-pass replay, as src/main.js liveWar was before 412 */
export function onePass(war){ const W = newWar(war.seed, war.inputs, war.mem, {}); W.replay = (war.cards || []).slice(); while (W.tick < (war.ticks || 0) && !W.over) warStep(W); return W; }

/* a clock that moves one millisecond each time it is read: a slice of ms is a handful of steps, the same every run */
const tickClock = () => { let c = 0; return () => c++; };

/* everything the war is: its state as the climax snapshot keeps it (the random stream's state with it), its log, the
   cards still to answer and the snapshot if taken */
export const stateOf = W => JSON.stringify([warSnap(W), W.log, W.replay, W.snap || null, W.tick, !!W.over]);

/* sliced, with interruptions: returns the finished war and how many slices it took */
export function sliced(war, o = {}){ const ms = o.ms || 5, now = o.now || tickClock(); let slices = 0;
  // two builds abandoned midway (the guild switched, twice, mid-restore): their work thrown away
  for (let k = 0; k < (o.abandon || 0); k++){ const R = warRebuild(war); for (let i = 0; i < 7 + k*5; i++) warRebuildStep(R, ms, now); }
  const R = warRebuild(war);
  while (!warRebuildStep(R, ms, now)){ slices++;
    if (o.pauseAt && slices === o.pauseAt){ const X = warRebuild(o.other); while (!warRebuildStep(X, ms, now)); }      // another war built to the end between two slices of this one
    if (slices > 1e6) break; }
  return {W: R.W, slices: slices + 1, R}; }

export function compare(seed = 7919, level = 88, to = 1500){
  const L = playLive(seed, level, to), war = L.war, ref = onePass(war), want = stateOf(ref), out = [];
  if (war.ticks !== to) out.push(`the live war stopped at tick ${war.ticks}, not ${to}${L.live.over ? ' (it ended)' : ''}`);
  if (!L.mine) out.push('no card was answered with a choice of its own: the replay of real choices is not tested');
  if (ref.tick !== war.ticks) out.push(`the one-pass replay reached tick ${ref.tick}, not the save's ${war.ticks}`);
  if (ref.replay.length) out.push(`the one-pass replay left ${ref.replay.length} recorded answers unanswered`);
  const other = playLive(seed + 1, level, 400).war;
  const runs = [['sliced, 5 ms slices', {ms: 5}], ['sliced, 1 ms slices', {ms: 1}], ['two builds abandoned mid-restore, then built', {ms: 3, abandon: 2}],
    ['paused mid-restore while another war was built, then taken up', {ms: 4, pauseAt: 9, other}], ['abandoned twice and paused', {ms: 2, abandon: 2, pauseAt: 30, other}]];
  const done = [];
  for (const [name, o] of runs){ const S = sliced(war, o), got = stateOf(S.W);
    if (S.R.stuck) out.push(`${name}: the no-progress guard stopped it at tick ${S.W.tick}`);
    if (got !== want){ let i = 0; while (i < got.length && got[i] === want[i]) i++; out.push(`${name}: the war differs from the one-pass replay (tick ${S.W.tick} against ${ref.tick}; first at character ${i}: ${JSON.stringify(got.slice(Math.max(0, i - 40), i + 40))})`); }
    if (S.slices < 2) out.push(`${name}: built in one slice, so nothing was sliced`);
    done.push(`${name}: ${S.slices} slices`); }
  // the real clock: what one frame's slice costs
  const t0 = performance.now(); onePass(war); const one = performance.now() - t0;
  const R = warRebuild(war); let worst = 0, n = 0; while (true){ const a = performance.now(), f = warRebuildStep(R, 8, () => performance.now()); worst = Math.max(worst, performance.now() - a); n++; if (f) break; }
  if (stateOf(R.W) !== want) out.push('8 ms slices on the real clock: the war differs from the one-pass replay');
  return {out, info: `seed ${seed}, level ${level}, to tick ${to}: ${L.answered} cards answered (${L.mine} by choice, the rest the Steward's); ${done.join('; ')}; one pass ${one.toFixed(1)} ms, 8 ms slices ${n} frames, the longest ${worst.toFixed(1)} ms`}; }

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())){
  const [seed, level, to] = process.argv.slice(2).map(Number); const r = compare(seed || 7919, level || 88, to || 1500);
  console.log(r.info); for (const t of r.out) console.log('FAULT: ' + t); console.log(r.out.length ? `${r.out.length} faults` : 'identical: the sliced build is the one-pass replay');
  process.exit(r.out.length ? 1 : 0); }
