// A hero of the Company back from a Party Finder run joins a contract under way (iq-m5-211; the user, 11 Nov: "the hero
// returning will join in the dungeon as an additional member for the remainder of the trip"): real contracts played
// with three heroes, a fourth (and a seventh behind six) joining at a third of the way through; each played again from
// the same options (the join kept in run.ropts.joins) must end the same; the joiner is in the party at the end, walks up to
// it from the way in, and the fights after hold with one more. Usage: node tools/finderjoin211.mjs [n=4] [grades=2,3]
import { newRun, step, joinRun } from '../src/sim/run.js';
import { realOpts, gradeSites } from './realopts.mjs';
const N = +(process.argv[2] || 4), GR = (process.argv[3] || '2,3').split(',').map(Number);
const P = (names, lv) => names.map(([name, cls]) => ({name, cls, lv}));
const play = (o, joinAt, J) => { const run = newRun(Object.assign({}, o)); run.ropts = o; let joined = null, near = null;
  while (!run.result && run.t < 14000){ if (joinAt != null && run.tick === joinAt && !o.joins){ o.joins = [{tick: run.tick + 1, p: J, gh: {}}]; run.ropts = o; }
    step(run); const h = J && run.heroes.find(x => x.name === J.name); if (h && joined == null) joined = run.t;
    if (h && joined != null && near == null){ const lead = run.heroes.find(x => x !== h && x.alive && !x.downed); if (lead && Math.hypot(lead.x - h.x, lead.y - h.y) < 4) near = run.t - joined; } }
  return {run, sig: `${run.result && run.result.won}|${run.t.toFixed(2)}|${run.heroes.map(h => h.name + ':' + h.hp).join(',')}|${run.slain}`, joined, near}; };
let bad = 0, rows = [];
for (const gr of GR) for (let k = 0; k < N; k++){ const site = gradeSites(gr)[k % gradeSites(gr).length], seed = 7000 + gr*101 + k, lv = site.level;
  for (const [party, J] of [[P([['Brann', 'paladin'], ['Odrin', 'mage'], ['Brynja', 'berserker']], lv), {name: 'Wren', cls: 'ranger', lv}],
                           [P([['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ['Ada', 'cleric'], ['Kit', 'knight']], lv), {name: 'Tamsin', cls: 'rogue', lv}]]){
    const o = Object.assign(realOpts(site, seed), {seed, party}), base = play(Object.assign({}, o, {party: party.map(p => Object.assign({}, p))}), null, null);
    const at = Math.floor(base.run.tick/3), a = play(Object.assign({}, o, {party: party.map(p => Object.assign({}, p))}), at, J), again = play(Object.assign({}, a.run.ropts, {party: party.map(p => Object.assign({}, p))}), null, J);
    const ok = a.sig === again.sig, inParty = a.run.heroes.some(h => h.name === J.name);
    if (!ok){ bad++; console.log('NOT THE SAME on replay', site.name, party.length); } if (!inParty){ bad++; console.log('joiner not in the party', site.name); }
    rows.push(`G${gr} ${party.length}+1 ${a.run.result && a.run.result.won ? 'won' : 'lost'} (without: ${base.run.result && base.run.result.won ? 'won' : 'lost'}), caught up in ${a.near != null ? a.near.toFixed(0) + ' s' : 'never'}`); } }
console.log(rows.join('\n')); console.log(bad ? `finder join: ${bad} problems` : 'finder join: the same on replay');
