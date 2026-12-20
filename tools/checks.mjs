// The release checks in tiers (iq-m5-213, the history audit's recommendation 13: "make the release checks fast"). The
// policing engine's checks (tools/police/registry.mjs) run in a pool of workers, each check on its own seeded stream;
// a check whose input files (tools/police/deps.mjs) are unchanged since it last ran is not run again and is reported as
// "unchanged"; each check's seconds are in the report against its budget, the slowest ten listed; the known failures
// (tools/police/known.json) are applied, so the run fails on any error not in the baseline and on any entry past its
// expiry; the report is written whole.
//
//   smoke     every build: the static, data and world layers (quick), about three minutes
//   touched   smoke, and the sim and live checks whose input files the branch changed (by file, from --since), and the
//             pace guard when the guild, the Steward, the squads or the realm changed
//   full      before each deploy: every layer at its release length, the advisor and the release tools
//   preflight a helper's before it pushes (iq-m5-330): smoke, one short case of each live family (contracts, road scenes,
//             quest dungeons, the fight plan, bodies, nobody left behind, camps; the watchdogs over each) and determinism
//             on three cases, under ten minutes
//   canary    before each deploy, after full: each major check against a known-bad case it must catch
//             (tools/police/canaries.mjs). Both are fixed until clean before deploying (the user, 11 Nov: no scheduled tasks)
//
// Usage: node tools/checks.mjs --tier=smoke|touched|preflight|full|canary [--since=origin/main] [--workers=3] [--no-cache]
//        [--checks=a|b] [--report=docs/police-report.md] [--json=path] [--quick|--long] [--dry: list the tier's checks]
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fork, execSync } from 'child_process';
import { ROOT, SEV } from './police/lib.mjs';
import { registry, ALIAS } from './police/registry.mjs';
import { countedInputs, keyOf, modulesOf, realChange } from './police/deps.mjs';
import { applyKnown } from './police/known.mjs';
import { report, budgetOf } from './police/report.mjs';
import { writeWhole } from './police/honest.mjs';
import { PACE_FILES } from './police/pace.mjs';

const argv = process.argv.slice(2), has = k => argv.includes('--' + k), val = (k, d) => { const i = argv.indexOf('--' + k); if (i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--')) return argv[i + 1]; const a = argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
export const TIERS = {smoke: ['static', 'data', 'world'], touched: ['static', 'data', 'world'], full: ['static', 'data', 'world', 'sim', 'live', 'advise', 'tools'], canary: ['canary'], preflight: ['static', 'data', 'world', 'preflight']};
const tier = val('tier', 'smoke'), since = val('since', tier === 'touched' ? 'origin/main' : null), workers = Math.max(1, +val('workers', 3)), noCache = has('no-cache');
if (!TIERS[tier]){ console.error(`No tier called ${tier}: smoke, touched, preflight, full or canary.`); process.exit(2); }
const fullMode = tier === 'full' ? !has('quick') : has('long'), mode = {quick: !fullMode, full: fullMode, val: {}};
const modeName = fullMode ? 'full' : 'quick', pick = val('checks', null) ? new Set(val('checks').split('|')) : null;
const CACHE = path.join(ROOT, '.cache/checks.json');
const PASSED_ONLY = process.env.CHECKS_CACHE_PASSED === '1';      /* (the deploy workflow, iq-m5-401: only a check that passed is taken from the cache; one that failed runs again, so a flake is never kept) */
const SLOW = Math.max(1, +process.env.CHECKS_SLOW || 1);      // (the hard stop's budget stretched on a slower machine)
const t0 = Date.now();

/* the files the branch changes: since the merge base with --since, and the working tree's own changes */
export function changedFiles(ref){ if (!ref) return [];
  const sh = c => { try { return execSync(c, {cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}); } catch (e){ return ''; } };
  const base = sh(`git merge-base ${ref} HEAD`).trim() || ref;
  return [...new Set([...sh(`git diff --name-only ${base}`).split('\n'), ...sh('git ls-files --others --exclude-standard').split('\n')].filter(Boolean))]
    .filter(f => realChange(f, base)); }      /* index.html and sw.js only when more than the version token moved (iq-m5-330) */

/* the checks of the tier */
const table = registry(mode), changed = new Set(changedFiles(since)), why = new Map();
let todo = table.filter(c => TIERS[tier].includes(c.layer));
if (tier === 'touched'){ for (const c of table.filter(c => c.layer === 'sim' || c.layer === 'live')){
    const hit = c.id === 'sim:the pace guard' ? PACE_FILES.find(f => changed.has(f)) : countedInputs(c, ALIAS).find(f => changed.has(f));
    if (hit){ todo.push(c); why.set(c.id, hit); } } }
if (tier === 'canary'){ const { CANARIES } = await import('./police/canaries.mjs'); todo = CANARIES.map(k => ({layer: 'canary', name: k.name, id: `canary:${k.name}`, fn: k.fn, src: k.fn.toString(), guards: k.guards})); }
if (pick) todo = todo.filter(c => pick.has(c.id) || pick.has(c.name));
console.log(`Tier ${tier}: ${todo.length} checks (${modeName})${since ? `, ${changed.size} files changed since ${since}` : ''}, ${workers} workers.`);
if (tier === 'touched') console.log(`  touched: ${[...why].map(([id, f]) => `${id} (${f})`).join('; ') || 'no sim or live check reads a changed file'}`);
if (has('dry')){ for (const c of todo) console.log(`  ${c.id}`);
  /* with --since: the checks whose counted inputs the branch changed, so their cache entries go stale and they run again (iq-m5-330) */
  if (since){ const stale = todo.filter(c => c.layer !== 'tools' && c.layer !== 'canary' && countedInputs(c, ALIAS).some(f => changed.has(f)));
    console.log(`Inputs changed for ${stale.length} of ${todo.length} checks (the rest come from the cache):`); for (const c of stale) console.log(`  runs again: ${c.id}`); }
  process.exit(0); }

/* the cache: a check whose inputs are as they were when it last ran gives what it gave then */
let cache = {}; try { cache = JSON.parse(fs.readFileSync(CACHE, 'utf8')); } catch (e) {}
const ran = [], all = [], queue = [];
for (const c of todo){ const ck = `${c.id}@${modeName}`, key = c.layer === 'tools' || c.layer === 'canary' ? null : keyOf(c, modeName, ALIAS), hit = !noCache && key && cache[ck] && cache[ck].key === key && !(PASSED_ONLY && cache[ck].findings.some(f => f.sev === 'error')) ? cache[ck] : null;
  if (hit){ for (const f of hit.findings) all.push(Object.assign({}, f, {check: c.id, layer: c.layer})); ran.push({check: c.id, layer: c.layer, name: c.name, n: hit.findings.length, secs: hit.secs, cached: true}); continue; }
  queue.push({c, ck, key, est: (cache[ck] && cache[ck].secs) || budgetOf({check: c.id, layer: c.layer}, fullMode)/4}); }
queue.sort((a, b) => b.est - a.est);      /* the longest first, so the pool ends together */
/* a check that drives a browser (its module reads PORT) runs alone after the pool: starved of the processor by
   the other workers its page times out, which is the machine and not the game (the white-out check, 11 Nov) */
const browser = j => (j.c.layer === 'live' && modulesOf(j.c, ALIAS).some(m => /process\.env\.PORT/.test(fs.readFileSync(path.join(ROOT, m), 'utf8'))))
  || (j.c.layer === 'tools' && /\btools\(\s*['"]scenes['"]/.test(j.c.src || ''));      /* (14 Dec) the frame checks time each scene's frame: beside another worker they measured the machine (the
     estate 2,567 calls and the night raid 52 ms in shard 19, 320 calls and in budget alone, runs 49304159804 and 49315777695), so they run alone too */
const alone = queue.filter(browser); for (const j of alone) queue.splice(queue.indexOf(j), 1);

/* the pool */
const fresh = async () => { const w = fork(path.join(ROOT, 'tools/police/worker.mjs'), [], {cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit', 'ipc'], execArgv: ['--max-old-space-size=4096']});
  try { os.setPriority(w.pid, 10); } catch (e) {}
  await new Promise((res, rej) => { w.once('message', m => m.type === 'ready' ? res() : rej()); w.once('exit', () => rej(new Error('a worker stopped before it was ready'))); }); return w; };
const runOne = (w, job) => new Promise(res => { const onMsg = m => { if (m.type === 'done' && m.id === job.c.id){ w.off('exit', onExit); w.off('message', onMsg); res(m); } };
  const onExit = code => { w.off('message', onMsg); res({id: job.c.id, secs: 0, findings: [{sev: 'error', area: 'police', text: `The worker running this check stopped (exit ${code}): out of memory, or a crash.`, where: 'tools/police/worker.mjs'}], died: true}); };
  /* (24 Nov, the user: "stop that from happening") a hard stop: a check past twice its budget, or twice its own last time,
     is stuck or far too slow; its worker is killed and the check fails at once instead of holding the run for hours */
  /* (11 Dec) CHECKS_SLOW: a slower machine's factor (GitHub's runners about three times this one's, run 48725421994) */
  const cap = Math.max(2*budgetOf({check: job.c.id, layer: job.c.layer}, fullMode)*SLOW, 2*((cache[job.ck] && cache[job.ck].secs) || 0)), t0 = Date.now();
  const timer = setTimeout(() => { w.off('exit', onExit); w.off('message', onMsg); try { w.kill('SIGKILL'); } catch (e) {}
    res({id: job.c.id, secs: (Date.now() - t0)/1000, findings: [{sev: 'error', area: 'police', text: `The check was stopped after ${Math.round(cap/60)} minutes (twice its budget): stuck in a loop or far too slow. The worker running this check stopped (timeout).`, where: 'tools/checks.mjs'}], died: true}); }, cap*1000);
  w.on('message', m => { if (m.type === 'done' && m.id === job.c.id) clearTimeout(timer); }); w.once('exit', () => clearTimeout(timer));
  w.on('message', onMsg); w.once('exit', onExit); w.send({type: 'run', id: job.c.id, mode: tier === 'canary' ? null : mode}); });
async function lane(){ if (!queue.length) return; let w = await fresh();
  while (queue.length){ const job = queue.shift(); let r;
    if (job.c.layer === 'canary'){ const t = Date.now(); let got; try { got = await job.c.fn(); } catch (e){ got = [{sev: 'error', area: 'canary', text: `The canary itself failed: ${e.message}`, where: ''}]; } if (!Array.isArray(got)) got = [{sev: 'error', area: 'canary', text: 'The canary gave no answer (it returned nothing): a canary that cannot run is a failure.', where: ''}]; r = {findings: got, secs: (Date.now() - t)/1000}; }
    else r = await runOne(w, job);
    if (r.died) w = await fresh();
    for (const f of r.findings){ f.check = job.c.id; f.layer = job.c.layer; } all.push(...r.findings);
    ran.push({check: job.c.id, layer: job.c.layer, name: job.c.name, n: r.findings.length, secs: r.secs});
    const c = s => r.findings.filter(f => f.sev === s).length;
    console.log(`${job.c.layer.padEnd(7)} ${job.c.name.slice(0, 60).padEnd(60)} ${c('error')} errors, ${c('warn')} warnings  (${r.secs.toFixed(1)} s)`);
    const broke = r.findings.some(f => /The check itself failed|The worker running this check stopped/.test(f.text));
    if (job.key && !broke){ cache[job.ck] = {key: job.key, findings: r.findings.map(({check, layer, ...f}) => f), secs: r.secs, at: new Date().toISOString()};
      try { fs.mkdirSync(path.dirname(CACHE), {recursive: true}); writeWhole(CACHE, JSON.stringify(cache)); } catch (e) {} } }      /* (12 Nov) kept as each check finishes, so a machine restarted mid-run resumes where it stopped */
  w.kill(); }
await Promise.all(Array.from({length: Math.min(workers, Math.max(1, queue.length))}, lane));
if (alone.length){ queue.push(...alone); await lane(); }      /* the browser checks, one at a time on a quiet machine */
fs.mkdirSync(path.dirname(CACHE), {recursive: true}); writeWhole(CACHE, JSON.stringify(cache));

/* the baseline, the report, the end */
ran.sort((a, b) => todo.findIndex(c => c.id === a.check) - todo.findIndex(c => c.id === b.check));
/* the long play-throughs (Alastair, 20 Dec: "Yes, ship 412 that way"): the dungeon and contract play-throughs (the live layer)
   and the long sim stretches below still run every build, but under CHECKS_PLAYTHROUGH_SOFT (the deploy workflow) their
   faults never hold a deploy: each is kept as a warning marked PLAY-THROUGH, for the next small build. A check that broke,
   stopped or ran out of time still fails. The pace guard is no play-through: it still holds a deploy */
export const PLAYTHROUGH = new Set(['sim:grand camp: the followers at the way in by day and the camp by night, never in a fight', "sim:the tower's round halls", 'sim:memories rare and earned, talk varied']);
const isPlay = id => id.startsWith('live:') || PLAYTHROUGH.has(id) || [...PLAYTHROUGH].some(p => id.startsWith(p));
if (process.env.CHECKS_PLAYTHROUGH_SOFT === '1') for (const f of all) if (f.sev === 'error' && isPlay(f.check || '') && !/The check itself failed|The worker running this check stopped|The check was stopped after/.test(f.text)){ f.sev = 'warn'; f.text = 'PLAY-THROUGH (next build, holds no deploy): ' + f.text; }
const K = applyKnown(all, new Set(ran.map(r => r.check)));
all.sort((a, b) => SEV[a.sev] - SEV[b.sev] || a.area.localeCompare(b.area));
const secs = (Date.now() - t0)/1000, wall = ran.filter(r => !r.cached).reduce((s, r) => s + r.secs, 0), cached = ran.filter(r => r.cached).length;
const md = report(all, ran, K, {secs, wall, workers, tier, mode: modeName, cached, full: fullMode});
const out = path.resolve(ROOT, val('report', tier === 'canary' ? 'docs/canary-report.md' : 'docs/police-report.md')); writeWhole(out, md);
if (val('json', null)) writeWhole(path.resolve(val('json')), JSON.stringify({tier, secs, ran, findings: all, unknown: K.unknown.length, known: K.known.length, expired: K.expired.length}));
const count = s => all.filter(f => f.sev === s).length;
console.log(`\nTier ${tier}: ${ran.length} checks in ${secs.toFixed(0)} s (${wall.toFixed(0)} s of checks, ${cached} unchanged). ${count('error')} errors (${K.known.length} known, ${K.unknown.length} not in the baseline), ${count('warn')} warnings. Report: ${path.relative(ROOT, out)}`);
for (const f of all.filter(f => f.sev === 'error' || f.sev === 'warn').slice(0, 40)) console.log(`  ${(f.known ? 'KNOWN' : f.sev.toUpperCase()).padEnd(5)} ${f.check}: ${f.text.split('\n')[0].slice(0, 140)}`);
if (K.unknown.length) process.exitCode = 1;
