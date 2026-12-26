// Who holds the hall (27 Dec, the user, of 57 heroes round a wave of ten: "57 heroes seems like an overkill? was it really
// necessary", "it's not really a numbers game right?"; sim/defence.js). The policing's pass:
//   sim   a guild of fifty-six meets a horde and a raiding guild with the fewest who make it a fair fight, no more than half
//         of it unless the hall would fall without them; worth goes by what a hero can do, so gear counts and a mending
//         hero does not; somebody in front and somebody who heals in every line; the same heroes for the same raid; the
//         rest at home are named to keep the shelter's door, stay out of the fight while the line holds, and come out a
//         party at a time once it grows thin; the Steward's words never give a count of wins or odds
// The canary: a line that takes everyone, and a door nobody leaves.
// Run on its own: node tools/police/line441.mjs
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'who holds the hall', at = 'src/sim/defence.js', imp = f => import(ROOT + '/src/' + f), copy = o => JSON.parse(JSON.stringify(o));
export async function sim(bent = {}){ const out = [], say = (m, f = at) => out.push(F('error', A, m, f));
  await imp('sim/run.js'); await imp('sim/guild.js'); const D = await imp('sim/defence.js'), V = await imp('sim/vault.js'), MR = await imp('sim/monraid.js'), RC = await imp('sim/raidcall.js'), RU = await imp('sim/run.js'), C = await imp('sim/classes.js'), IT = await imp('sim/items.js'), RG = await imp('sim/rng.js'), CO = await imp('sim/company.js');
  const {g, M} = await player(4100), {DAY, SITES} = M.Re, CL = ['knight', 'cleric', 'ranger', 'mage', 'rogue', 'berserker', 'bard', 'warlock'], src = copy(Object.values(g.heroes)[0]), r = RG.rng(441);
  (await imp('sim/rivals.js')).rivalsHour(g); CO.fixCompany(g); g.realm.rank = 'C'; g.clock = 200*DAY; Object.assign(g.rooms, {vault: 3, barracks: 4, tavern: 2, yard: 2, infirmary: 2});
  for (let i = Object.keys(g.heroes).length; i < 56; i++){ const cls = CL[i % 8], lv = 14 + i*7 % 12; g.heroes['Hand ' + i] = Object.assign(copy(src), {name: 'Hand ' + i, cls, sub: null, lv, inj: null, injuredUntil: 0, founder: false, duty: 'rest', gear: IT.starterKit(r, cls, lv)}); }
  const all = Object.keys(g.heroes).filter(n => /^Hand/.test(n)), cls = n => g.heroes[n].cls, need = D.weigh(g, all, true)*.4, pick = (n, first) => bent.all ? {line: all.slice(), rest: [], now: 999} : D.pickLine(g, all, n, first);
  const P = pick(need), again = pick(need);
  if (P.line.length > D.most(g)) say(`${P.line.length} of ${all.length} hold the hall against what half of them could: he asked for the fewest who make it a fair fight.`);
  if (P.now < D.LINE.fair) say(`The line is ${P.now} in a hundred of what comes with plenty more at home.`);
  if (!P.line.some(n => C.isFront(cls(n))) || !P.line.some(n => C.isHealer(cls(n)))) say('A line with nobody in front, or nobody who heals.');
  if (JSON.stringify(P) !== JSON.stringify(again)) say('The same raid is met by different heroes when asked twice.'); if (P.line.length + P.rest.length !== all.length) say('Somebody at home is neither on the line nor at the shelter\'s door.');
  if (!(pick(need*2.4).line.length > D.most(g)) && !bent.all) say('The hall would fall, and still no more than half the guild turn out.');
  { const n = P.line[0], h = g.heroes[n], w = D.worth(g, n), G = h.gear; h.gear = {}; if (!(D.worth(g, n) < w*.95)) say('A hero stripped of all they wear is thought as good as before: it is a count of heads and levels.'); h.gear = G; h.injuredUntil = g.clock + DAY; if (pick(need).line.includes(n)) say('A mending hero is put on the line.'); h.injuredUntil = 0; }
  // the raid itself: the rest named, out of the fight, then sent for
  const q = g.realm.rivals.list.find(z => z.alive), raiders = V.jointRaiders ? [0, 1, 2, 3, 4, 5].map(i => ({name: 'Raider ' + i, cls: CL[i], lv: 20})) : [], def = V.raidDefenders(g, 14, new Set(g.company.members), bent.all ? null : D.raidNeed(raiders));
  if (!def.some(d => d.res) || def.filter(d => !d.res).length > D.most(g)) say(`${def.filter(d => !d.res).length} of ${def.length} at home take on six raiders.`, 'src/sim/vault.js raidDefenders');
  const inputs = {seed: 9, level: 20, rank: 'C', rooms: copy(g.rooms), hall: V.hallTre(g), vt: 3, scouted: true, wardens: [], defenders: def, raiders, rival: {name: q.name, cols: ['#a02020', '#e0c040']}}, R = RU.newRaid(copy(inputs)), res = () => R.heroes.filter(h => h.res), n0 = res().length; let hit = 0, i = 0;
  for (; i < 400 && !R.result; i++) RU.raidStep(R); if (n0 && res().length !== n0) say('The shelter\'s door is left while the line is whole.', 'src/sim/run.js reserves');
  for (const h of R.heroes) if (!h.res) h.hp = Math.min(h.hp, h.maxHp*.2);
  if (bent.stay) R.raid.resN = 0; for (; i < 1200 && !R.result && res().length === n0; i++){ RU.raidStep(R); hit += res().filter(h => h.hp < h.maxHp).length; }
  if (n0 && !R.result && res().length === n0) say('The line is all but down and nobody comes out to help it.', 'src/sim/run.js reserves'); if (n0 - res().length > RU.RESERVE.party) say('Everyone comes out at once.', 'src/sim/run.js reserves');
  // a horde on its way: a hall's worth of heroes, the words plain
  { const G = copy(g), s = SITES.find(z => !z.dyn && !z.north && z.grade === 3 && z.node), Q = V.fixVault(G); G.realm.sites[s.id] = Object.assign({}, G.realm.sites[s.id], {state: 'charted', cleared: M.Re.dayNo(G) - 30, out: null}); Q.protectUntil = 0; Q.plan = Q.live = null; MR.monMarch(G, s); RC.raidCall(G, Q.plan, () => {}); const w = [RC.callLine(G), MR.reckon(G), ...G.realm.feed.slice(-4).map(f => f.text)].join(' ');
    if (/\bodds\b|\bchances?\b|%|\bin a hundred\b|\d+ (of|in|out of) \d+/i.test(w)) say('The Steward gives a raid as odds or a count.', 'src/sim/raidcall.js callLine'); G.clock = Q.plan.at; V.raidHour(G, 12, new Set(G.company.members)); const L = Q.live, n = L ? L.inputs.defenders.filter(d => !d.res && !d.emeritus).length : 0;
    if (!L) say('The horde came to the gate and no raid began.', 'src/sim/vault.js startMon'); else if (n > D.most(G) && !bent.all) say(`${n} of ${Object.keys(G.heroes).length} stand against a horde left for a month.`); out.push(F('info', A, `${P.line.length} of ${all.length} picked at ${P.now} in a hundred; ${def.filter(d => !d.res).length} against six raiders, ${n} against a horde.`, at)); }
  return out; }
export async function canary(){ const t = f => f.text || f.msg || '', a = await sim({all: 1}), b = await sim({stay: 1}); return a.some(f => /hold the hall against/.test(t(f))) && b.some(f => /nobody comes out/.test(t(f))) ? null : 'A line that takes everyone, or a door nobody leaves, was not caught.'; }
if (process.argv[1] && process.argv[1].endsWith('line441.mjs')){ for (const f of await sim()) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); process.exit(0); }
