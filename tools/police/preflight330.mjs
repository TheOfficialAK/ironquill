// The preflight tier's own pieces (iq-m5-330, the user's sign-off: "keep it tight"): a helper runs
// node tools/checks.mjs --tier=preflight before it pushes, in under ten minutes: the smoke tier, one short case of each
// live family (tools/police/registry.mjs, layer 'preflight') and determinism on three cases, here.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

/* three replays that must match: a plain contract with half the library heard, a built roster with a champion, and a
   site's real contract with the unlock ladder (the first cases of tools/determinism.mjs, shorter) */
export async function determinism({ticks = 6000} = {}){
  const R = await imp('src/sim/run.js'), M = await imp('src/sim/monsters.js'), RO = await imp('tools/realopts.mjs'), out = [], said = [];
  const sig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx + ' ' + r.foes.length;
  const pair = (label, mk) => { const a = mk(), b = mk(); for (let i = 0; i < ticks && !(a.result && b.result); i++){ R.step(a); R.step(b); }
    const same = sig(a) === sig(b); said.push(`${label} ${same ? 'same' : 'DIFFERENT'}`);
    if (!same) out.push(F('error', 'determinism', `${label}: a replay of the same contract came out differently (${sig(a).slice(0, 60)} against ${sig(b).slice(0, 60)}).`, 'tools/police/preflight330.mjs')); };
  { const c = R.newRun({seed: 7919}); for (let i = 0; i < 3000; i++) R.step(c); const heard = [...c.heard];
    pair('plain 7919', () => R.newRun({seed: 7919, heard: heard.slice(0, heard.length >> 1)})); }
  { const g = {contracts: 1}; M.fixMonsters(g); let ros = null; for (let k = 0; k < 80; k++){ ros = M.directorRoster(g, {grade: 3}, 4243 + k); if (ros.champion) break; }
    pair('roster 4243', () => R.newRun({seed: 4243, grade: 3, floors: 3, level: 25, monsters: {list: ros.list, champ: M.championSpec(g, ros)}, heard: []})); }
  { const site = RO.gradeSites(6)[2] || RO.gradeSites(6)[0], opts = RO.realOpts(site, 6157, 3);
    const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
    pair('ladder 6', () => R.newRun(Object.assign({seed: 6157, party: party.map(p => Object.assign({}, p))}, JSON.parse(JSON.stringify(opts))))); }
  out.push(F('info', 'determinism', `Determinism, three cases: ${said.join(', ')}.`, 'tools/police/preflight330.mjs'));
  return out; }
