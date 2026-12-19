// The Ashfall War built again a slice at a time (412, the outside audit's item 2): the war under way in a save, built
// again from its seed a few milliseconds a frame (src/sim/war.js warRebuild, warRebuildStep; src/main.js liveWar), must be
// the one-pass replay's war to the last number: seed 7919 with sampleForce(88) to tick 1500 (the audit's case, the council
// answered by choice) and to tick 4000 (lulls and strikes answered by choice too), in slices of every size, with two
// builds abandoned midway and one paused while another war was built (tools/ashfall412.mjs).
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the Ashfall War built again a slice at a time (412)', AT = 'src/sim/war.js warRebuild, src/main.js liveWar';

export async function sim(){ const out = [], T = await imp('tools/ashfall412.mjs');
  for (const to of [1500, 4000]){ const r = T.compare(7919, 88, to);
    for (const t of r.out) out.push(F('error', AREA, `Seed 7919 to tick ${to}: ${t}.`, AT));
    out.push(F('info', AREA, r.info, AT)); }
  // a static guard: the war is never again built in one pass while drawing
  { const fs = await import('fs'), path = await import('path'), { ROOT } = await import('./lib.mjs'), src = fs.readFileSync(path.join(ROOT, 'src/main.js'), 'utf8');
    if (/while\s*\(\s*W\.tick\s*<\s*\(war\.ticks/.test(src)) out.push(F('error', AREA, 'src/main.js builds the war under way again in one pass (a whole replay in one frame).', 'src/main.js'));
    if (!/warRebuildStep\(/.test(src)) out.push(F('error', AREA, 'src/main.js no longer builds the war under way a slice at a time.', 'src/main.js')); }
  return out; }

/* the canary: a build that drops the recorded answers must differ from the one-pass replay (true when it is told) */
export async function canary(){ const T = await imp('tools/ashfall412.mjs'), WR = await imp('src/sim/war.js'), L = T.playLive(7919, 88, 1500).war;
  const ref = T.stateOf(T.onePass(L)), R = WR.warRebuild(Object.assign({}, L, {cards: []})); let c = 0; while (!WR.warRebuildStep(R, 5, () => c++));
  return T.stateOf(R.W) !== ref; }
