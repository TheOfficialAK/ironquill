// What changed (iq-m5-330, the user's sign-off: "keep it tight"): a handful of fixed seeds played the same way on any
// build, so a branch can say what it moved. Eight real contracts at Grades I to VI (the founders at the site's level,
// the site's own options from tools/realopts.mjs) and the long road's first 60 days on one seed with no input
// (tools/police/sim.mjs player). Informational only: it never fails a build.
//   node tools/snapshot330.mjs            print this build's numbers
//   node tools/snapshot330.mjs --store    keep them as the baseline (tools/police/snapshot.json)
//   node tools/snapshot330.mjs --diff     what moved from the baseline and by how much; past 10% is flagged
//                                         (--base=<file> against another stored snapshot)
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { ROOT } from './police/lib.mjs';

const argv = process.argv.slice(2), baseArg = (argv.find(a => a.startsWith('--base=')) || '').slice(7);
const FILE = path.join(ROOT, 'tools/police/snapshot.json'), BASE = baseArg ? path.resolve(baseArg) : FILE, FLAG = .10;
const store = argv.includes('--store'), diff = argv.includes('--diff');
const imp = p => import(new URL('../' + p, import.meta.url));
const t0 = Date.now();
/* fix the realm's clock-taken seeds, as the checks do */
const now0 = Date.now; Date.now = () => 1.7e12;
const R = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), S = await imp('tools/police/sim.mjs'), L = await imp('src/sim/ledger.js'), CU = await imp('src/sim/cult.js');
const { FOUNDERS } = await imp('src/sim/people.js');
Date.now = now0;

/* eight contracts: grades I to VI on one fixed seed each, and I and II on a second (Grades VII and VIII take a minute or
   two apiece, past the tool's budget of five minutes) */
const CASES = [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [1, 1], [2, 1]].map(([gr, k]) => ({gr, k, seed: 3301 + gr*17 + k*101}));
const CAP = 400000;      /* ticks: 20,000 game seconds, the grand contracts' cap (tools/police/grand126.mjs) */
async function contracts(){ const out = {}, sum = {won: 0, gold: 0, fallen: 0, wounded: 0, grave: 0, time: 0, xp: 0};
  for (const {gr, k, seed} of CASES){ const site = RO.gradeSites(gr)[0], opts = RO.realOpts(site, seed, 3);
    const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const run = R.newRun(Object.assign({}, opts, {seed, party}));
    for (let i = 0; i < CAP && !run.result; i++) R.step(run);
    const r = run.result || {}, grow = Object.values(r.grow || {});
    const c = {site: site.id, won: r.won ? 1 : 0, gold: Math.round(r.gold || 0), fallen: (r.fallen || []).length, wounded: new Set([...(r.injured || []), ...(r.grave || [])]).size, grave: (r.grave || []).length,
      time: Math.round(r.time || run.t), xp: grow.reduce((s, h) => s + (h.xp || 0), 0), done: run.result ? 1 : 0};
    out[`grade ${gr}${k ? ' (second seed)' : ''}`] = c; for (const k in sum) sum[k] += c[k]; }
  out.all = sum; return out; }
/* the long road: 60 days, one seed */
const ROAD = {seed: 4100, days: 60};
async function road(){ Date.now = () => 1.7e12; const {g, advance, M} = await S.player(ROAD.seed); Date.now = now0; const Re = M.Re, at = {}, squads = new Map(), cult = [];
  const founders = FOUNDERS.map(f => f.name);
  while (Re.dayNo(g) < ROAD.days){ advance(Re.HOUR); const d = Re.dayNo(g), top = Math.max(1, ...founders.map(n => (g.heroes[n] || {}).lv || 1));
    for (const lv of [5, 10, 15, 20]) if (top >= lv && at['level ' + lv + ' day'] == null) at['level ' + lv + ' day'] = d;
    for (const rk of ['E', 'D']) if (at['rank ' + rk + ' day'] == null && Re.rankIndex(g.realm.rank) >= Re.rankIndex(rk)) at['rank ' + rk + ' day'] = d;
    const B = L.books(g), p = B && B.days[B.days.length - 1]; if (p) squads.set(p.day, (p.i || {}).squads || 0);
    if (!cult[d]) cult[d] = CU.cultThreat(g); }
  const heroes = Object.values(g.heroes);
  return Object.assign({gold: Math.round(g.gold || 0), renown: Math.round(g.realm.renown || 0), rank: g.realm.rank, 'cult meter': Math.round(CU.cultThreat(g)), 'cult meter peak': Math.round(Math.max(...cult.filter(x => x != null))),
    'squads haul': Math.round([...squads.values()].reduce((s, v) => s + v, 0)), contracts: g.realm.contracts || g.contracts || 0, heroes: heroes.length,
    'top founder level': Math.max(...founders.map(n => (g.heroes[n] || {}).lv || 1))}, at); }

const snap = {contracts: await contracts(), road: await road()};
const flat = o => { const out = {}; for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object') for (const [k2, v2] of Object.entries(flat(v))) out[`${k} · ${k2}`] = v2; else out[k] = v; return out; };
const secs = ((Date.now() - t0)/1000).toFixed(0);
if (store){ let rev = ''; try { rev = execSync('git rev-parse --short HEAD', {cwd: ROOT, encoding: 'utf8'}).trim(); } catch (e) {}
  let ver = ''; try { ver = (fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/APP_VERSION\s*=\s*'([^']+)'/) || [])[1]; } catch (e) {}
  fs.writeFileSync(FILE, JSON.stringify({about: 'The "what changed" baseline (tools/snapshot330.mjs --store). Informational: never fails a build.', from: `${ver} (${rev})`, at: new Date().toISOString().slice(0, 10), values: snap}, null, 1) + '\n');
  console.log(`Stored the snapshot from ${ver} (${rev}) in ${path.relative(ROOT, FILE)} (${secs} s).`); }
if (diff){ let base; try { base = JSON.parse(fs.readFileSync(BASE, 'utf8')); } catch (e){ console.log('No baseline: run node tools/snapshot330.mjs --store on main first.'); process.exit(0); }
  const A = flat(base.values), B = flat(snap), rows = [];
  for (const k of [...new Set([...Object.keys(A), ...Object.keys(B)])]){ const a = A[k], b = B[k]; if (a === b) continue;
    const num = typeof a === 'number' && typeof b === 'number', pc = num ? (a === 0 ? (b === 0 ? 0 : Infinity) : (b - a)/Math.abs(a)) : null;
    rows.push({k, a: a ?? 'never', b: b ?? 'never', pc, big: !num || Math.abs(pc) > FLAG}); }
  console.log(`What changed against ${base.from} (${base.at}), ${secs} s:`);
  if (!rows.length) console.log('  nothing moved.');
  const w = Math.max(10, ...rows.map(r => r.k.length));
  for (const r of rows) console.log(`  ${r.big ? '!' : ' '} ${r.k.padEnd(w)}  ${String(r.a).padStart(8)} -> ${String(r.b).padEnd(8)} ${r.pc == null ? '' : r.pc === Infinity ? '(new)' : `${r.pc > 0 ? '+' : ''}${(r.pc*100).toFixed(0)}%`}`);
  const n = rows.filter(r => r.big).length; if (rows.length) console.log(n ? `  ${n} moved by more than ${FLAG*100}% (marked !). Informational only.` : `  nothing moved by more than ${FLAG*100}%.`); }
if (!store && !diff){ for (const [k, v] of Object.entries(flat(snap))) console.log(`  ${k.padEnd(40)} ${v}`); console.log(`(${secs} s)`); }
process.exit(0);
