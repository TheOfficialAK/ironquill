// A great beast's fight measured (iq-m5-277): at-level parties of four, six and twelve against each kind on its own
// battlefield, played on the scene engine as a hunt plays. node tools/beastfight277.mjs [runs] [kinds] [sizes] [lvShift]
import { resolveScene } from '../src/sim/run.js';
import { KINDS, TIERS } from '../src/sim/beastdata.js';

const N = +(process.argv[2] || 8), kinds = (process.argv[3] || Object.keys(KINDS).join(',')).split(','), sizes = (process.argv[4] || '4,6,12').split(',').map(Number), shift = +(process.argv[5] || 0);
const CLS = ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'knight', 'rogue', 'warlock', 'bard', 'cleric', 'knight', 'ranger'];
const NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Anwen', 'Hale', 'Tull', 'Corwin', 'Merrin', 'Sister Ada', 'Ser Bors', 'Fen'];
for (const k of kinds){ const K = KINDS[k], lv = TIERS[K.tier].lv;
  for (const n of sizes){ let won = 0, fell = 0, esc = 0, t = 0, down = 0;
    for (let i = 0; i < N; i++){
      const party = Array.from({length: n}, (_, j) => ({name: NAMES[j], cls: CLS[j], lv: lv + shift, gear: {}}));
      const o = {seed: 1000 + i*7919, id: 'beasthunt', map: K.fields[i % K.fields.length], land: {terrain: 'farm', region: K.homes[0], beast: k}, level: lv, party, luck: 0, grade: TIERS[K.tier].grade, noMatch: true,
        foes: [{kind: 'wb_' + k, n: 1, at: 'set'}], vars: {hero: party[0].name}};
      const R = resolveScene(o).result; t += R.time; down += R.downed.length;
      if (R.bt && R.bt.hpF <= 0) won++; else if (R.lost) fell++; else esc++; }
    console.log(`${k.padEnd(12)} ${String(n).padStart(2)} heroes lv ${lv + shift}: slain ${won}/${N}, fell back or beaten ${fell}, escaped ${esc}; ${Math.round(t/N)} s, ${(down/N).toFixed(1)} down a fight`); } }
