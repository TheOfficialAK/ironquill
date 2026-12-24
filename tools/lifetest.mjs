// The life engine's harness (iq-m5-017): simulates the Company staying in places, many times over, and prints what it
// came to (gold, XP as a share of a level, items, quests, renown, mood) plus a sample of the stories, to check the
// balance (gold about break-even; XP and items small beside contracts) and the variety. It also checks a stay replays
// exactly. Usage: node tools/lifetest.mjs [stays] [level]
import './police/fixedguild.cjs';      /* (the same guild every run) */
import { newGuild } from '../src/sim/guild.js';
import { lifeHour, fixLife, lifeNow, ACTIVITIES, QUESTS, lifeAfterContract, population } from '../src/sim/life.js';
import { PLACES, stayHours } from '../src/sim/world.js';
import { xpNeed, HOUR, chart } from '../src/sim/realm.js';
import { makeItem, SLOTS } from '../src/sim/items.js';
import { rng } from '../src/sim/rng.js';
import { ownOf, PLACE_TUNE, standingAt, STEPS } from '../src/sim/places.js';
import { shelf, carried } from '../src/sim/curios.js';

const STAYS = +(process.argv[2] || 50), LV = +(process.argv[3] || 30);
function guildAt(lv, seed){
  const g = newGuild(); g.realm.seed = seed; g.realm.rank = lv >= 60 ? 'B' : lv >= 30 ? 'D' : 'E'; g.rooms = {maproom: 3, tavern: 1}; chart(g);
  const r = rng(seed);
  for (const [n, h] of Object.entries(g.heroes)){ h.lv = lv; h.xp = 0; h.gear = {}; for (const s of SLOTS) if (s !== 'ring2') h.gear[s] = makeItem(r, lv, 0, 'rar', {slot: s}); }
  g.gold = 400 + lv*40; g.clock = 9*HOUR; g.realm.lastHour = 9;
  return g;
}
function stay(g, place){
  const party = Object.keys(g.heroes).slice(0, 4), hours = 2.5 + stayHours(place);
  g.realm.trip = {phase: 'home', place, party, arrived: g.clock, readyAt: g.clock + hours*HOUR};
  for (let k = 0; k < Math.ceil(hours); k++){ g.clock += HOUR; g.realm.lastHour++; lifeHour(g); }
  g.realm.trip = {phase: 'out', kind: 'move', party}; lifeHour(g);
  // between stays a day or two passes, and now and then a contract is cleared somewhere
  const days = 1 + (g.realm.lastHour % 3); for (let k = 0; k < days*24; k++){ g.clock += HOUR; g.realm.lastHour++; lifeHour(g); }
  const L = fixLife(g); for (const q of L.quests) if (q.state === 'open' && q.steps[q.step] && q.steps[q.step].k === 'clear' && (g.realm.lastHour % 2)) lifeAfterContract(g, q.steps[q.step].site, true);
}
function run(seed, lv, n){
  const g = guildAt(lv, seed), gold0 = g.gold, ren0 = g.realm.renown || 0, xp0 = Object.fromEntries(Object.entries(g.heroes).map(([k, h]) => [k, h.lv + h.xp / xpNeed(h.lv)]));
  const places = PLACES.map(p => p.id);
  for (let i = 0; i < n; i++) stay(g, places[(i*7 + seed) % places.length]);
  const L = fixLife(g), lv1 = Object.fromEntries(Object.entries(g.heroes).map(([k, h]) => [k, h.lv + h.xp / xpNeed(h.lv)]));
  return {g, L, gold: g.gold - gold0, tallyGold: L.tally.gold, invest: L.tally.invest || 0, renown: (g.realm.renown || 0) - ren0, levels: Object.keys(lv1).reduce((a, k) => a + lv1[k] - xp0[k], 0) / Object.keys(lv1).length,
    items: L.tally.items, quests: L.tally.quests, open: L.quests.filter(q => q.state === 'open').length, lapsed: L.quests.filter(q => q.state === 'lapsed').length, people: Object.keys(L.npcs).length, gems: (g.gems || []).length, books: (g.bookLog || []).length};
}
console.log(`activities ${ACTIVITIES.length}, quest kinds ${Object.keys(QUESTS).length}, people ${PLACES.reduce((a, p) => a + population(p.id).length, 0)} in ${PLACES.length} places`);
for (const lv of [8, LV, 70]){
  const R = run(4242, lv, STAYS);
  const run0 = R.tallyGold + R.invest; console.log(`level ${lv}, ${STAYS} stays: gold ${R.gold >= 0 ? '+' : ''}${R.gold}: everyday ${run0 >= 0 ? '+' : ''}${run0} (${(run0/STAYS).toFixed(1)} a stay), invested in gear ${R.invest}  levels +${R.levels.toFixed(2)} (${(R.levels/STAYS*100).toFixed(1)}% of a level a stay)  items ${R.items}  gems ${R.gems}  books ${R.books}  quests done ${R.quests}, open ${R.open}, lapsed ${R.lapsed}  renown +${R.renown}  people met ${R.people}`);
  if (lv === LV){
    const lines = R.L.log.map(e => e.text); const pickN = [], step = Math.max(1, Math.floor(lines.length / 30)); for (let i = 0; i < lines.length && pickN.length < 30; i += step) pickN.push(lines[i]);
    console.log('--- sample stories'); for (const l of pickN) console.log(' ', l);
    console.log('--- talk of the towns'); for (const n of R.L.news.slice(-6)) console.log(' ', n.text);
    console.log('--- quests'); for (const q of R.L.quests.slice(-6)) console.log(' ', q.state, q.name, '-', q.text);
  }
}
// a stay replays exactly
const sig = s => JSON.stringify([s.g.gold, s.g.life.log.slice(-20), s.g.life.quests, Object.values(s.g.heroes).map(h => [h.lv, h.xp, h.mood, h.injuredUntil])]);
console.log('replay', sig(run(77, LV, 12)) === sig(run(77, LV, 12)) ? 'same' : 'DIFFERENT');
// lifeNow during a stay
{ const g = guildAt(LV, 9); g.realm.trip = {phase: 'home', place: 'highmoor', party: Object.keys(g.heroes).slice(0, 4), readyAt: g.clock + 30*HOUR}; for (let k = 0; k < 5; k++){ g.clock += HOUR; g.realm.lastHour++; lifeHour(g); }
  console.log('lifeNow', JSON.stringify(lifeNow(g)).slice(0, 400)); }

// place first (iq-m5-042): the share of each place's stay spent on its own things (target 20 to 30%), with the life
// engine's tilt on and off, the gold a stay comes to (about break-even), the curios found and the standing reached.
// Usage: node tools/lifetest.mjs [stays] [level] [stays per place]
export function placeShare(id, n, lv, seed){
  const g = guildAt(lv, seed), P = PLACES.find(p => p.id === id), own = ownOf(P); let tot = 0, mine = 0; const gold0 = g.gold, by = {}, T0 = () => { const t = fixLife(g).tally; return t.gold + (t.invest || 0); }, e0 = T0();
  for (let i = 0; i < n; i++){ const party = Object.keys(g.heroes).slice(0, 4), hours = 2.5 + stayHours(id);
    g.realm.trip = {phase: 'home', place: id, party, arrived: g.clock, readyAt: g.clock + hours*HOUR};
    for (let k = 0; k < Math.ceil(hours); k++){ g.clock += HOUR; g.realm.lastHour++; lifeHour(g); for (const a of Object.values(g.life.acts)){ tot++; by[a.id] = (by[a.id] || 0) + 1; if (own.includes(a.id)) mine++; } }
    g.realm.trip = {phase: 'out', kind: 'move', party}; lifeHour(g);
    const days = 2 + (i % 3); for (let k = 0; k < days*24; k++){ g.clock += HOUR; g.realm.lastHour++; lifeHour(g); } }
  const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${Math.round(v/tot*100)}%`).join(', ');
  return {share: mine/Math.max(1, tot), gold: (T0() - e0)/n, invest: (g.gold - gold0)/n, curios: shelf(g).length + carried(g).length, standing: standingAt(g, id), top};
}
const PER = +(process.argv[4] || 24);
if (PER > 0){
  console.log(`--- place first: share of a stay on the place's own things (${PER} stays each, level ${LV}; target 20-30%)`);
  console.log('  place        own (tilt on)  own (tilt off)  everyday gold a stay (less gear bought)  curios  standing after   most of the stay');
  const lasting = PLACES.filter(p => !p.dyn); let off = {};
  PLACE_TUNE.on = false; for (const P of lasting) off[P.id] = placeShare(P.id, PER, LV, 99).share; PLACE_TUNE.on = true;
  for (const P of lasting){ const R = placeShare(P.id, PER, LV, 99);
    console.log(`  ${P.name.padEnd(12)} ${(Math.round(R.share*100) + '%').padStart(5)}          ${(Math.round(off[P.id]*100) + '%').padStart(5)}         ${(R.gold >= 0 ? '+' : '') + R.gold.toFixed(1)}`.padEnd(70) + `${String(R.curios).padStart(3)}     ${R.standing.name.padEnd(16)} ${R.top}`); }
  const a = placeShare('reedmarsh', 6, LV, 5), b = placeShare('reedmarsh', 6, LV, 5); console.log('place replay', JSON.stringify(a) === JSON.stringify(b) ? 'same' : 'DIFFERENT');
}
