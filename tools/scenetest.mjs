// Every road scene (sim/scene.js), and the places' own (iq-m5-043: the deep seam, the Long Hunt, the King's Lists, a
// legend, each by its branches), played by at-level parties: how long it takes, how hurt the party ends, who went down.
// Usage: node tools/scenetest.mjs [runs] [levels e.g. 3,15,40,80] [ids e.g. ambush,wolves]
import { resolveScene } from '../src/sim/run.js';
import { SCENES } from '../src/sim/scene.js';
const n = +(process.argv[2] || 6), levels = (process.argv[3] || '3,15,40,80').split(',').map(Number), only = process.argv[4] ? process.argv[4].split(',') : null;
const ids = Object.keys(SCENES).filter(id => !only || only.includes(id));
for (const lv of levels){
  console.log(`-- level ${lv}`);
  for (const id of ids){ const S = SCENES[id], branches = S.branches ? S.branches : S.beats.ok ? [1, -1] : S.beats[0] ? [0, 1] : [1];
    for (const b of branches){ let t = 0, min = 0, down = 0, lost = 0, duel = 0, stuck = 0;
      for (let s = 1; s <= n; s++){
        const party = [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']].map(([name, cls]) => ({name, cls, lv}));
        const c = {luck: b === -1 ? -1 : 1, branch: S.branches ? b : S.beats[0] ? b : null, grade: Math.min(8, 1 + Math.floor(lv/12)), cult: false};
        const run = resolveScene({seed: s*977 + lv, id, map: S.map, land: S.land || {terrain: 'farm', region: 'vellmarch'}, level: lv, party, luck: c.luck, branch: c.branch, grade: c.grade,
          foes: S.foes ? S.foes(c) : [], npcs: S.npcs ? S.npcs(c) : [], vars: Object.assign({hero: process.env.HERO || 'Wren', dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn'}, S.vars || {})});
        const R = run.result; t += R.time; min += R.min; down += R.downed.length; lost += R.lost ? 1 : 0; duel += R.duelWon ? 1 : 0; if (R.time >= 170) stuck++; }
      console.log(`${id.padEnd(18)} ${String(b).padStart(2)}  ${(t/n).toFixed(0).padStart(4)} s  hp min ${(min/n).toFixed(2)}  downed ${(down/n).toFixed(1)}  lost ${lost}  duelWon ${duel}${stuck ? '  TIMEOUT ' + stuck : ''}`); } } }
