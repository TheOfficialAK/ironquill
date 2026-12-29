import { newRun, step } from '../src/sim/run.js';
// the simulation must not depend on what the player has already heard
for (const seed of [7919, 31676, 55433]){
  const a = newRun({seed}), b = newRun({seed, heard: ['x']});
  // b: mark half the library heard
  const c = newRun({seed}); for (let i = 0; i < 6000; i++) step(c); const heard = [...c.heard];
  const b2 = newRun({seed, heard});
  for (let i = 0; i < 12000; i++){ step(a); step(b2); }
  const sig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp).join('|') + ' ' + r.foes.map(f => f.x.toFixed(4) + ',' + f.y.toFixed(4) + ',' + f.hp).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx;      // (the foes too, 12 Dec)
  console.log(seed, sig(a) === sig(b2) ? 'same' : 'DIFFERENT', sig(a).slice(0, 60));
}
// a contract with the monster builder's roster (and a champion) replays exactly too
import { directorRoster, championSpec, fixMonsters } from '../src/sim/monsters.js';
for (const seed of [4243, 8111]){
  const g = {contracts: 1}; fixMonsters(g); let ros = null;
  for (let k = 0; k < 80; k++){ ros = directorRoster(g, {grade: 3}, seed + k); if (ros.champion) break; }
  const mk = () => newRun({seed, grade: 3, floors: 3, level: 25, monsters: {list: ros.list, champ: championSpec(g, ros)}, heard: []});
  const a = mk(), b = mk(); for (let i = 0; i < 9000; i++){ step(a); step(b); }
  const sig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx + ' ' + r.foes.length;
  console.log('roster', seed, sig(a) === sig(b) ? 'same' : 'DIFFERENT', sig(a).slice(0, 60));
}
// and in each kind of weather
for (const k of ['fog', 'mist', 'drip', 'flood', 'ash', 'frost', 'draft']){
  const g = {contracts: 1}; fixMonsters(g); const ros = directorRoster(g, {grade: 3}, 4243);
  const mk = () => newRun({seed: 4243, grade: 3, floors: 3, level: 25, monsters: {list: ros.list, champ: null}, heard: [], weather: {k, strength: .9}});
  const a = mk(), b = mk(); for (let i = 0; i < 9000; i++){ step(a); step(b); }
  const sig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx;
  console.log('weather', k, sig(a) === sig(b) ? 'same' : 'DIFFERENT', sig(a).slice(0, 50));
}
// and a quest dungeon of each kind (iq-m5-058): the captive or escort and the quest's own dice replay exactly
import { questRun } from './questtest.mjs';
import { SITES as QS } from '../src/sim/realm.js';
for (const kind of ['lair', 'rescue', 'escort', 'relic']){
  const site = QS.filter(q => q.grade === 2 && !q.dyn)[1], a = questRun(site, kind, 3), b = questRun(site, kind, 3); for (let i = 0; i < 9000; i++){ step(a); step(b); }
  const sig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx + ' ' + (r.qnpc ? r.qnpc.x.toFixed(4) + ',' + r.qnpc.hp.toFixed(3) : '-') + ' ' + JSON.stringify(r.qd);
  console.log('quest', kind, sig(a) === sig(b) ? 'same' : 'DIFFERENT', sig(a).slice(0, 50));
}
// and the unlock ladder (iq-m5-077): auras, mythics, conditions, happenings and twists replay exactly
import { realOpts, gradeSites } from './realopts.mjs';
for (const gr of [4, 6, 7]){
  const site = gradeSites(gr)[2], opts = realOpts(site, 6151 + gr, 3), plan = Object.assign({}, opts.ladder, {mods: opts.ladder.mods.map((m, i) => m || ['burning', 'cursed', 'flooded', 'echoing', 'collapsing', 'dark'][i % 6]), event: {kind: gr >= 5 ? 'vault' : 'scout', floor: 0}, mythic: gr >= 6 ? {floor: 0, aura: 'storm'} : null});
  const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
  const mk = () => newRun(Object.assign({seed: 6151 + gr, party: party.map(p => Object.assign({}, p))}, opts, {ladder: plan}));
  const a = mk(), b = mk(); for (let i = 0; i < 12000; i++){ step(a); step(b); }
  const sig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx;
  console.log('ladder', gr, sig(a) === sig(b) ? 'same' : 'DIFFERENT', sig(a).slice(0, 50));
}
// and the Heat dial (iq-m5-203): Fortified, Short rations, Hunted and the Heat's floor conditions and auras replay exactly
import { applyHeat } from '../src/sim/heat.js';
for (const [gr, mods] of [[5, ['fortified', 'rations', 'hunted']], [7, ['mod:cursed', 'aura:storm', 'hunted', 'fortified']]]){
  const site = gradeSites(gr)[1], opts = realOpts(site, 7177 + gr, 3), heat = {n: mods.length, mods}, plan = applyHeat(JSON.parse(JSON.stringify(opts.ladder)), heat, opts.floors, 7177 + gr);
  const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
  const mk = () => newRun(Object.assign({seed: 7177 + gr, party: party.map(p => Object.assign({}, p))}, opts, {ladder: JSON.parse(JSON.stringify(plan)), heat}));
  const a = mk(), b = mk(); for (let i = 0; i < 12000; i++){ step(a); step(b); }
  const sig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx;
  console.log('heat', gr, sig(a) === sig(b) ? 'same' : 'DIFFERENT', sig(a).slice(0, 50));
}
// and a grand dungeon (iq-m5-126): wide corridors, set pieces and the larger floors replay exactly, with four and with six
import { grandOf, bigOf } from '../src/sim/trip.js';
for (const six of [false, true]){
  const site = QS.find(q => q.grade === 6 && !q.dyn && grandOf(q)), opts = realOpts(site, 7261, 3), big = six ? bigOf(site, 6) : 0;
  const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ...(six ? [['Ash', 'cleric'], ['Tam', 'rogue']] : [])].map(([name, cls]) => ({name, cls, lv: site.level}));
  const mk = () => newRun(Object.assign({}, opts, {seed: 7261, big, floors: opts.floors + (big >= 2 ? 1 : 0), party: party.map(p => Object.assign({}, p))}));
  const a = mk(), b = mk(); for (let i = 0; i < 12000; i++){ step(a); step(b); }
  const sig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx;
  console.log('grand', six ? 'six' : 'four', a.d.grand ? '' : '(not grand!)', sig(a) === sig(b) ? 'same' : 'DIFFERENT', sig(a).slice(0, 50));
}
// and a long grand contract that makes camp for the night inside (iq-m5-130): the night's spot, watch, happenings and
// mending replay exactly, with four and with six
for (const six of [false, true]){
  const site = QS.find(q => q.grade === 7 && !q.dyn && grandOf(q)) || QS.find(q => q.grade === 6 && !q.dyn && grandOf(q)), opts = realOpts(site, 7331, 3), big = six ? bigOf(site, 6) : 0;
  const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ...(six ? [['Ash', 'cleric'], ['Tam', 'rogue']] : [])].map(([name, cls]) => ({name, cls, lv: site.level}));
  const mk = () => newRun(Object.assign({}, opts, {seed: 7331, big, floors: opts.floors + (big >= 2 ? 1 : 0), party: party.map(p => Object.assign({}, p))}));
  const a = mk(), b = mk(); let camped = false; for (let i = 0; i < 60000 && !a.result; i++){ step(a); step(b); if (a.busy && a.busy.kind === 'night' && a.busy.phase === 'sleep') camped = true; }
  const sig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp + ',' + (h.mood || 0).toFixed(4)).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx + ' ' + JSON.stringify(r.nights || {}) + ' ' + JSON.stringify(r.supplies);
  console.log('night camp', six ? 'six' : 'four', camped ? '' : '(never camped!)', sig(a) === sig(b) ? 'same' : 'DIFFERENT', sig(a).slice(0, 50));
}
// a dungeon that turns (sim/films.js): the water, whoever is trapped and the way out replay exactly
{ const { filmFor } = await import('../src/sim/films.js'), { placeWhere } = await import('../src/sim/puzzles.js'), g = {clock: 0, heroes: {}, realm: {seed: 7, films: {n: 0, since: 999, log: [], sites: {}}}};
  let site = null, film = null, seed = 0; for (let s = 1; !film || !film.who; s++){ const L = gradeSites(3); site = L[s % L.length]; seed = s*7919 + 3; film = filmFor(g, site, seed, placeWhere(site), {out: {k: 'storm', sev: 4}, wx: 'flood', floors: 2}); }
  const mk = () => newRun(Object.assign(realOpts(site, seed, 9), {seed, floors: 1, party: [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level})), film, site: site.id}));
  const a = mk(), b = mk(); for (let i = 0; i < 16000; i++){ step(a); step(b); }
  const sig = r => r.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4) + ',' + h.hp).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + (r.flm ? r.flm.ph : '-') + ' ' + (r.qnpc ? r.qnpc.x.toFixed(4) : '-');
  console.log('turns', a.flm && a.flm.t0 != null ? '' : '(never turned!)', sig(a) === sig(b) ? 'same' : 'DIFFERENT', sig(a).slice(0, 50)); }
