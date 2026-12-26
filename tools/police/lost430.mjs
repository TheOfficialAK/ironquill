// A lost dungeon costs renown (430; the user, 24 Dec: "can we make losing a dungeon us lose renown?"; src/sim/realm.js
// LOSS, renownLoss, lossFrom; src/sim/guild.js settleSite). The policing's pass:
//   sizes    at every grade a fall back costs less than a party beaten down, both well under a plain win, harder grades more
//   settled  real contracts settled: a win pays as before; a loss takes exactly what the sheet said, the feed's one line
//            carries it; never below the rank's own line; a squad by its share; no fault, no cost; lieutenants slain on the
//            way pay nothing, a named monster's own renown is kept (settled apart, sim/guild.js settleBeasts)
//   words    the tip, its page, the sheet, the lair door, the result card and the run's card read the number
// Its canary (canary()): a loss that pays, as it did before, must be caught.
import { F, ROOT, read } from './lib.mjs';
const A = 'a lost dungeon', AT = 'src/sim/realm.js', imp = p => import(ROOT + '/' + p);
const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
export async function sizes(){ const R = await imp('src/sim/realm.js'); return GRADES.map(grade => { const s = {grade, floors: R.GRADES[grade].floors}; return {grade, win: R.renownFor(s, {won: true}), back: R.renownLoss(s), beaten: R.renownLoss(s, true)}; }); }
/* one real contract settled as told: {won, down: how many lie beaten (all), flags}; returns what it did to the renown */
export async function played(o){
  const G = await imp('src/sim/guild.js'), R = await imp('src/sim/realm.js'), Aw = await imp('src/sim/away.js'), T = await imp('src/sim/trip.js');
  const g = G.newGuild(77); g.clock = 40*R.DAY; g.realm.rank = o.rank || 'C'; g.realm.renown = o.renown;
  const s = R.SITES.find(q => q.grade === (o.grade || 3) && !q.dyn && !q.late && !q.special), names = Object.keys(g.heroes).slice(0, 4);
  const opts = T.contractOpts(g, s, 0, false), res = Aw.resolveContract(G.startOf(g, s, names), opts, 4242, {}); res.ropts = opts; opts.monsters = null; delete res.result.monsters;
  const Q = res.result; Q.won = !!o.won; Q.doorBack = false; Q.fellBack = !o.won && !o.all; Q.noFault = !!o.noFault; Q.fallen = []; Q.grave = []; Q.boss = null; Q.meet = undefined; res.heroes.forEach((h, i) => { h.dead = false; h.grave = false; h.downed = !o.won && (o.all || i === 0); }); Q.injured = res.heroes.filter(h => h.downed).map(h => h.name); Q.stats.lts = 3;
  if (o.squad){ res.squadName = 'The Lanterns'; res.renownShare = .25; }
  const was = g.realm.renown; G.settle(g, res); return {g, s, d: g.realm.renown - was, said: Q.renown, feed: g.realm.feed.map(f => f.text)}; }
async function judge(){
  const out = [], bad = (t, at) => out.push(F('error', A, t, at || AT)), R = await imp('src/sim/realm.js'), L = await sizes();
  for (const [i, q] of L.entries()){ const G = `Grade ${R.roman(q.grade)}`;
    if (!(q.back > 0 && q.back <= q.beaten && (q.grade < 2 || q.back < q.beaten))) bad(`${G}: falling back costs ${q.back} and a party beaten down ${q.beaten}.`);
    if (q.beaten > Math.max(...L.slice(0, i + 1).map(z => z.win))*.55) bad(`${G}: a loss costs ${q.beaten} against ${q.win} for a win: too near it for a guild that tries hard fights to climb.`);
    if (i && (q.back < L[i - 1].back || q.beaten < L[i - 1].beaten)) bad(`${G} costs less than the grade below it.`); }
  for (const grade of [3, 5]) for (const all of [false, true]){ const q = await played({grade, all, renown: 200000, rank: 'C'}), want = -R.renownLoss(q.s, all), line = q.feed.filter(t => /-\d+ renown/.test(t));
    if (q.d !== want || q.said !== want) bad(`A Grade ${R.roman(grade)} dungeon lost${all ? ' with all beaten down' : ''} moved the renown by ${q.d} (said ${q.said}), not ${want}.`, 'src/sim/guild.js');
    if (line.length !== 1 || !line[0].includes(`${want} renown`)) bad(`The feed says the loss ${line.length} times: ${line.join(' / ')}`, 'src/sim/guild.js'); }
  { const q = await played({won: true, renown: 20000}); if (!(q.d > 0)) bad(`A win moved the renown by ${q.d}.`, 'src/sim/guild.js'); }
  { const at = R.RANKS[3][1], a = await played({all: true, renown: at + 2}), b = await played({all: true, renown: at});
    if (a.d !== -2 || b.d !== 0) bad(`At rank C's line a loss took ${-a.d} of 2 and ${-b.d} of 0: a loss never costs the rank.`, 'src/sim/guild.js');
    if (!b.feed.some(t => /Rank C is safe/.test(t))) bad('A loss the rank kept off is not explained.', 'src/sim/guild.js'); }
  { const q = await played({noFault: true, renown: 20000}); if (q.d) bad(`A way in that would not open cost ${-q.d} renown.`, 'src/sim/guild.js'); }
  { const q = await played({grade: 5, all: true, squad: true, renown: 200000}), want = -Math.round(R.renownLoss(q.s, true)*.25); if (q.d !== want) bad(`A squad's loss moved the renown by ${q.d}, not its share ${want}.`, 'src/sim/guild.js'); }
  return out; }
export async function data(){
  const out = await judge(), bad = (t, at) => out.push(F('error', A, t, at)), T = await imp('src/view/tips.js'), H = await imp('src/view/handbook.js'), hud = read('src/view/hud.js');
  const t = T.tipOf('lossRenown'); if (!t || !t.how) bad('The tip for a lost dungeon\'s renown is missing or has no HOW.', 'src/view/tips.js'); if (!H.pageFor('lossRenown')) bad('It has no handbook page.', 'src/view/handbook.js');
  if ((hud.match(/lossNow\(/g) || []).length < 4 || !/'IF LOST'/.test(hud)) bad('The dungeon\'s sheet or the lair door does not say what a loss costs.', 'src/view/hud.js');
  if (!/r\.renown < 0/.test(read('src/view/runcardwords.js'))) bad('A squad\'s run card does not say the loss.', 'src/view/runcardwords.js');
  return out; }
export async function canary(){ const R = await imp('src/sim/realm.js'), was = {...R.LOSS}; try { Object.assign(R.LOSS, {back: -.1, beaten: .9}); return (await judge()).length > 0; } finally { Object.assign(R.LOSS, was); } }
if (process.argv[1] && process.argv[1].endsWith('lost430.mjs')){ console.table(await sizes()); for (const f of await data()) console.log(f.sev, f.text); console.log('canary', await canary()); for (const o of [{all: true}, {}, {all: true, renown: 15000}]) console.log((await played({renown: 20000, ...o})).feed.filter(t => /renown|is safe/.test(t))); }
