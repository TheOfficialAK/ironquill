// low dungeons worth visiting (the user, 27 Dec: "if company decides to go farm a low level dungeon how to make it
// 'interesting'", "Yes, build all of it"):
//   learner  a green hero along with the Company (src/sim/learner.js): offered only well below it; picked, undone and picked
//            again leaves nothing behind; by the roads there and home; inside they do a fair share of the ordinary fighting
//            while the Company stands back, nobody stands without a reason, and the contract is harder for nobody
// Its canary: a recruit sent along that nobody asked for must be caught.
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'low dungeons worth visiting', imp = f => import(ROOT + '/src/' + f), copy = o => JSON.parse(JSON.stringify(o)), LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
/* a guild whose Company is well above a Grade I or II dungeon, one green hero at the hall */
export async function probe(){ const P = await player(4100), {g, advance, M} = P, {HOUR, SITES} = M.Re, L = await imp('sim/learner.js');
  for (let i = 0; i < 200 && !(i > 3 && g.realm.trip.phase === 'home' && (g.realm.trip.place || 'hall') === 'hall'); i++) advance(HOUR);
  g.realm.rank = 'D'; g.realm.renown = Math.max(g.realm.renown || 0, 2600); g.charter.calls = 'ask'; g.gold = 9000; g.rooms.maproom = 3; for (const n of g.company.members) g.heroes[n].lv = 20;
  g.heroes['Tamsin Reed'] = Object.assign(copy(g.heroes[g.company.members[0]]), {name: 'Tamsin Reed', cls: 'ranger', lv: 9, xp: 0, job: 'party', injuredUntil: 0, sub: null, loadout: [], perks: [], gear: {}});
  for (const z of SITES) if (z.grade <= 2 && !z.dyn && !z.north) g.realm.sites[z.id] = Object.assign({}, g.realm.sites[z.id], {state: 'charted'});
  const s = SITES.filter(z => !z.dyn && !z.north && z.grade <= 2 && !M.Re.blocked(g, z) && !L.learnWhy(g, z.id)).sort((a, b) => M.Re.siteLevel(g, b) - M.Re.siteLevel(g, a))[0];
  return {...P, L, s, HOUR, SITES}; }
export async function learner(bent = {}){ const out = [], at = 'src/sim/learner.js', say = m => out.push(F('error', A, m, at)), P = await probe(), {g, advance, M, L, s, HOUR, SITES} = P, N = 'Tamsin Reed', CO = await imp('sim/company.js'), RJ = await imp('sim/rejoin.js');
  if (!s){ say('No dungeon well below the Company takes a recruit.'); return out; }
  const hard = SITES.find(z => !z.dyn && !z.north && M.Re.siteLevel(g, z) >= 17 && M.Re.siteLevel(g, z) < 24); if (hard && !L.learnWhy(g, hard.id)) say(`A recruit may come to ${hard.name}, which is no low dungeon.`);
  if (!L.learnChoices(g, s.id).some(c => c.name === N && c.can && c.best)) say('The Steward does not mark the green hero free at the hall.');
  { const h = copy(g); h.realm.trip = Object.assign({}, h.realm.trip, {phase: 'out', site: s.id, kind: 'contract', from: 'hall', start: h.clock, end: h.clock + 9*HOUR}); L.learnDepart(h, s.id); if (bent.unasked) h.realm.learn = {site: s.id, name: N}; if (h.realm.learn) say('A recruit went along that nobody asked for.');
    h.charter.calls = 'steward'; h.realm.learn = null; L.learnDepart(h, s.id); if (!h.realm.learn || !h.realm.learn.out) say('Under THE STEWARD\'S CALL nobody is sent to learn.'); else { h.clock += 3*HOUR; L.toggleLearner(h, s.id, N); const q = RJ.rejoinOf(h, N); if (h.realm.learn || !q || !q.home || q.end > h.clock + 3.1*HOUR) say('A recruit called off on the road does not walk back the way they came.'); } }
  if (bent.unasked) return out;
  const was = JSON.stringify([g.heroes[N], g.realm.rejoin, g.squads]); L.toggleLearner(g, s.id, N); if (!L.learnAt(g, s.id)) say('BRING does not take the recruit.'); L.toggleLearner(g, s.id, N); if (g.realm.learn || JSON.stringify([g.heroes[N], g.realm.rejoin, g.squads]) !== was) say('LEAVE AT HOME leaves something behind.'); L.toggleLearner(g, s.id, N);
  const xp0 = g.heroes[N].lv*1e6 + (g.heroes[N].xp || 0); let road = false, home = false; for (let i = 0; i < 240 && !home; i++){ advance(HOUR/2); for (const f of L.learnFaults(g)) say(f); const q = RJ.rejoinOf(g, N); if (q && q.learn && /ROAD/.test(CO.heroWhere(g, N))) road = true; home = road && !g.realm.learn && !q && !((g.realm.trip.carry || []).includes(N)); }
  if (!road) say('The recruit never took the road.'); if (!home) say('The recruit never came home.'); if (g.heroes[N].lv*1e6 + (g.heroes[N].xp || 0) <= xp0) say('The recruit learned nothing.');
  // inside: who does the fighting, and nobody rooted
  const RU = await imp('sim/run.js'), W = await imp('sim/watchdog.js'), {realOpts, gradeSites} = await import(ROOT + '/tools/realopts.mjs'), S = gradeSites(1)[3], o = realOpts(S, 7920, 1), was0 = W.WD.on; W.watchOn(true); o.party = LINE.map(([name, cls]) => ({name, cls, lv: S.level + 8})); const plain = RU.newRun(copy(o));
  o.learner = {name: 'Tamsin', cls: 'mage', lv: S.level, xk: 1.5}; const run = RU.newRun(o), T = run.heroes.find(h => h.learner); if (run.d.foes.length !== plain.d.foes.length || run.foes.some((f, i) => f.maxHp !== plain.foes[i].maxHp)) say('A recruit along makes the monsters stronger.');
  let mine = 0, all = 0, p0 = 0, a0 = 0, held = 0, led = false; while (!run.result && run.t < 1200){ RU.step(run); const D = (run.tal || {}).d || {}, l = +D[T.id] || 0, a = Object.values(D).reduce((x, y) => x + (+y || 0), 0); if (!run.foes.some(f => f.alive && f.kit && f.target)){ mine += l - p0; all += a - a0; } p0 = l; a0 = a; if (run.leaderRef === T && run.heroes.some(h => h !== T && h.alive && !h.downed)) led = true; if (run.heroes.some(h => h.still === 'letting them learn' && run.t - h.stillT < .06)) held += .05; }
  if (led) say('The recruit leads the Company.'); if (held < 60) say(`The Company stood back for only ${Math.round(held)} s of a contract.`); if (mine < all*.25) say('The recruit does too little of the ordinary fighting.'); for (const f of W.watchOf(run).faults) say(W.faultLine(f)); W.watchOn(was0);
  return out; }
export async function canary(){ return (await learner({unasked: true})).some(f => /nobody asked for/.test(f.text)) ? null : 'a recruit sent along that nobody asked for was not caught.'; }
if (process.argv[1] && process.argv[1].endsWith('lowdungeons.mjs')){ const t = Date.now(), r = await learner(); console.log('learner', Date.now() - t, 'ms', r.length ? r.map(x => x.text).join('\n') : 'clean'); console.log('canary', await canary() || 'caught'); process.exit(0); }
