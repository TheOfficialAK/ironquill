// Road scenes with the stillness watchdog on (iq-m5-327): every scene, each branch, the three test parties of the live
// check; the faults with the unit's last seconds. Not shipped. Usage: node tools/still327s.mjs [scene ids,] [trace 0|1]
import { newScene, sceneStep } from '../src/sim/run.js';
import { SCENES } from '../src/sim/scene.js';
import { watchOn, watchOf, watchTotals, faultLine, snapLine } from '../src/sim/watchdog.js';
const PARTIES = {
  'no founders': [['Tamsin', 'knight'], ['Corwin', 'ranger'], ['Ylva', 'mage'], ['Mirela', 'cleric']],
  'two knights': [['Halvard', 'knight'], ['Gerrit', 'knight'], ['Bracken', 'ranger'], ['Columba', 'cleric']],
  'founders': [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']]};
watchOn(true);
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null, trace = process.argv[3] === '1';
for (const [label, P] of Object.entries(PARTIES)) for (const [id, S] of Object.entries(SCENES)){ if (only && !only.includes(id)) continue;
  const branches = S.branches ? S.branches.map(b => [1, b]) : S.beats.ok ? [[1, null], [-1, null]] : S.beats[0] ? [[1, 0], [1, 1]] : [[1, null]];
  for (const [luck, branch] of branches){ const c = {luck, branch, grade: 3}, party = P.map(([name, cls]) => ({name, cls, lv: 20, traits: []}));
    const run = newScene({seed: 97 + id.length*31 + luck, id, map: S.map, land: S.land || {terrain: 'farm', region: 'vellmarch'}, level: 20, party, luck, branch, grade: 3, foes: S.foes ? S.foes(c) : [], npcs: S.npcs ? S.npcs(c) : [],
      vars: Object.assign({hero: party[1].name, dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn'}, S.vars || {})});
    const ring = new Map();
    while (!run.result && run.tick < Math.max(5400, ((S.cap || 170) + 30)*20)){ sceneStep(run);
      if (trace) for (const u of [...run.heroes, ...run.foes]){ let R = ring.get(u); if (!R) ring.set(u, R = []); const t = u.target;
        R.push({t: +run.t.toFixed(1), x: +u.x.toFixed(2), y: +u.y.toFixed(2), cd: +(u.cd || 0).toFixed(1), tg: t ? t.id : null, dd: t ? +Math.hypot(t.x - u.x, t.y - u.y).toFixed(2) : null, ph: run.scene.phase, beat: run.scene.beats && run.scene.beats[run.scene.bi] ? run.scene.beats[run.scene.bi][0] : null, fight: run.inFight, still: u.still, hidden: u.hidden, fled: u.fleeing || u.fled, yielded: u.yielded}); if (R.length > 160) R.shift(); }
      if (trace){ const W = watchOf(run); for (const f of W.faults) if (!f._tr){ f._tr = true; const u = [...run.heroes, ...run.foes].find(q => q.id === f.id); f.trace = u ? (ring.get(u) || []).slice() : null; } } }
    const W = watchOf(run); if (W.faults.length) console.log(`scene ${id} ${branch != null ? branch : luck} (${label}): ${W.faults.length}`);
    for (const f of W.faults){ console.log('   ', faultLine(f), '|', snapLine(f)); if (f.trace) for (let i = 0; i < f.trace.length; i += 10) console.log('       ', JSON.stringify(f.trace[i])); } } }
const T = watchTotals(); console.log(`still ${T.still}, sprint ${T.sprint}, idle ${T.idleParty}, stalled ${T.stalled}`);
