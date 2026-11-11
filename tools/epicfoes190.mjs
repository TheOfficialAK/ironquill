// The epic quests' foes in real runs (E4): each family's roster and each great beast at the bottom of the last floor, in
// its own setting, played to the end in node. Prints wins, time, how often each family's trick and each great beast's
// moves showed in the chronicle. Usage: node tools/epicfoes190.mjs [runs per beast] [grade] [level]
import { newRun, step } from '../src/sim/run.js';
import { epicRoster, greatBeastSpec, GREAT_BEASTS } from '../src/sim/monsters.js';
import { GRADES } from '../src/sim/realm.js';
export const EPIC_SETS = {stormroc: {set: 'fells', fams: ['crag', 'rimeborn'], terrain: 'peaks'}, gnawer: {set: 'karrow', fams: ['lightless', 'construct', 'drowned'], terrain: 'peaks'},
  greyheart: {set: 'weald', fams: ['blight', 'fungal'], terrain: 'wood'}, hollowwind: {set: 'rimeice', fams: ['rimeborn', 'crag'], terrain: 'peaks'}};
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
export function epicRun(id, seed, grade, level, o = {}){
  const E = EPIC_SETS[id], G = GRADES[grade], NF = o.floors || Math.min(3, G.floors), spec = greatBeastSpec(id, level), ros = epicRoster(o.fams || E.fams, grade, seed);
  return newRun({seed, level, grade, floors: NF, finalBoss: spec.kind, deathmark: G.deathmark, lts: Array.from({length: NF}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller'), party: (o.party || LINE).map(([name, cls]) => ({name, cls, lv: level})),
    monsters: {list: ros.list, champ: ros.champ}, bosses: {final: spec, lts: []}, where: {kind: E.set === 'rimeice' ? 'icecave' : E.set, terrain: E.terrain, set: E.set}, name: GREAT_BEASTS[id].name, temperament: 'Steady', lantern: !!o.lantern});
}
export function playOut(run, cap = 14000){ const seen = {}; let n = 0; while (!run.result && run.t < cap){ step(run); n++;
    for (const e of run.events){ if (e.type === 'log') for (const [k, re] of Object.entries(SEEN)) if (re.test(e.text)) seen[k] = (seen[k] || 0) + 1; } }
  return {res: run.result, seen, t: run.t}; }
export const SEEN = {pounce: /drops from the rocks/, butt: /into the snow/, noise: /noise of the fight/, rot: /Rot spreads over/, rime: /frozen stiff|whiteout: the heroes/, melt: /rime on .* melts/, hidden: /rises out of the drift/,
  dive: /turns to dive/, gust: /great wings/, tunnel: /sinks into the rock/, cavein: /roof comes down/, gnash: /grinding jaws|flinches from the light/, bloom: /rings under the heroes/, thorns: /Briars burst/, whiteout: /vanishes into a whiteout/, gale: /ice gale/,
  puzzle: /lamp|cairn|stones|roots|bell|ice/i};
if (import.meta.url === `file://${process.argv[1]}`){
  const n = +(process.argv[2] || 4), grade = +(process.argv[3] || 5), level = +(process.argv[4] || 50);
  for (const id of Object.keys(GREAT_BEASTS)){ let won = 0, t = 0, done = 0; const seen = {};
    for (let s = 1; s <= n; s++){ const R = playOut(epicRun(id, s*7907 + grade, grade, level)); if (R.res){ done++; if (R.res.won) won++; } t += R.t; for (const [k, v] of Object.entries(R.seen)) seen[k] = (seen[k] || 0) + v; }
    console.log(`${id.padEnd(11)} won ${won}/${n} finished ${done}/${n} mean ${(t/n/60).toFixed(1)} min  seen: ${Object.entries(seen).map(([k, v]) => k + ' ' + v).join(', ')}`); }
}
