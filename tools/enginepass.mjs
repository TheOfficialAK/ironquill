// The engine pass (iq-m5-099; the user, 3 Nov: "every task needs to go through all the engines for a pass first"). Every
// task runs this before release and pastes its table into its report. It reads the rules ledger (tools/police/rules.mjs:
// every standing rule, the engines that own it, the checks that hold it), runs every check the ledger names once (the
// policing engine's, through tools/police.mjs --checks), and prints, engine by engine, what ran, what it caught and
// whether it passed; then every rule that broke, the rules held only by eye (with the shots tool to run), and those not
// built yet. Exits 1 when any engine fails.
//
// Usage: node tools/enginepass.mjs [--since <ref>] [--full] [--engines=language,ui,...] [--md=<path>]
//   --since <ref>  also reads every line the branch adds since <ref> (from where it left it, to the working tree) by
//                  the language engine's word rules, and lists the files the branch touches
//   --full         the checks at their full length (not --quick), and the release tools the ledger names (continuity,
//                  determinism; with a local server on PORT the UI audit, GO HERE, time away, panning)
//   --md=<path>    the table also written to a file
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync, execSync } from 'child_process';
import { ROOT } from './police/lib.mjs';
import { RULES, ENGINES } from './police/rules.mjs';

const argv = process.argv.slice(2), has = k => argv.includes('--' + k), val = (k, d) => { const i = argv.indexOf('--' + k); if (i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--')) return argv[i + 1]; const a = argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const full = has('full'), since = val('since', null), want = val('engines', null) ? new Set(val('engines').split(',')) : null, port = process.env.PORT || 8765;
const rules = RULES.filter(e => !want || e.engines.some(en => want.has(en)));
const engines = Object.keys(ENGINES).filter(en => !want || want.has(en));
const police = [...new Set(['static:the rules ledger', ...rules.flatMap(e => e.checks.filter(c => !/^(tool|file):/.test(c)))])];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'enginepass-')), json = path.join(tmp, 'findings.json');
const t0 = Date.now();

// 1. the policing engine's checks the ledger names, once each
console.log(`The engine pass: ${rules.length} rules, ${police.length} checks${full ? '' : ' (quick; --full for the release length)'}.\n`);
const pr = spawnSync(process.execPath, ['tools/police.mjs', `--checks=${police.join('|')}`, `--json=${json}`, `--report=${path.join(tmp, 'report.md')}`, ...(full ? ['--full'] : ['--quick'])], {cwd: ROOT, stdio: ['ignore', 'inherit', 'inherit'], timeout: 4*3600e3});
let found = [], ran = new Map();
try { const J = JSON.parse(fs.readFileSync(json, 'utf8')); found = J.findings; for (const r of J.ran) ran.set(r.check, r.n); }
catch (e){ found = [{sev: 'error', area: 'enginepass', text: `tools/police.mjs gave no findings (it stopped: ${pr.status}).`, check: 'static:the rules ledger'}]; }

// 2. the release tools the ledger names (with --full)
const TOOLS = {
  'tools/continuity.mjs': {cmd: 'node tools/continuity.mjs 20 30', ok: /no breaks/},
  'tools/determinism.mjs': {cmd: 'node tools/determinism.mjs', ok: t => (t.match(/\bsame\b/g) || []).length >= 3 && !/DIFFERENT/.test(t)},
  'tools/uiaudit.cjs': {cmd: `node tools/uiaudit.cjs ${path.join(tmp, 'ui')}`, ok: /no overlaps or clipped text/, server: true},
  'tools/gohere.cjs': {cmd: `node tools/gohere.cjs ${path.join(tmp, 'gohere')}`, ok: /GO HERE works/, server: true},
  'tools/awaycheck.cjs': {cmd: `node tools/awaycheck.cjs ${path.join(tmp, 'away')} ${port}`, ok: /away checks pass/, server: true},
  'tools/startstill.cjs': {cmd: `node tools/startstill.cjs ${path.join(tmp, 'still')} ${port}`, ok: /the land stands still on every backdrop/, server: true},      // (iq-m5-192: the start page's land holds still)
};
const toolRefs = [...new Set(rules.flatMap(e => e.checks.filter(c => /^tool:/.test(c)).map(c => c.slice(5).split('#')[0])))];
let up = false; try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); up = true; } catch (e) {}
const toolRes = new Map();
for (const p of toolRefs){ const T = TOOLS[p];
  if (!T){ toolRes.set(p, 'a shots or balance tool: run by hand'); continue; }
  if (!full){ toolRes.set(p, 'not run (--full)'); continue; }
  if (T.server && !up){ toolRes.set(p, `not run (no server on PORT ${port})`); continue; }
  let out = ''; try { out = execSync(T.cmd, {cwd: ROOT, encoding: 'utf8', env: Object.assign({}, process.env, {PORT: String(port)}), stdio: ['ignore', 'pipe', 'pipe'], timeout: 3600e3}); } catch (e){ out = String(e.stdout || '') + String(e.stderr || ''); }
  const ok = typeof T.ok === 'function' ? T.ok(out) : T.ok.test(out); toolRes.set(p, ok ? 'pass' : 'FAIL');
  if (!ok) found.push({sev: 'error', area: 'tool', text: `${p} failed: ${out.trim().split('\n').slice(-3).join(' / ').slice(0, 200)}`, check: 'tool:' + p}); }

// 3. --since: the lines the branch adds, read by the language engine
let touched = [];
if (since){ const LG = await import('./police/language.mjs'); for (const f of await LG.since(since)){ f.check = 'since'; found.push(f); }
  try { const base = execSync(`git merge-base ${since} HEAD`, {cwd: ROOT, encoding: 'utf8'}).trim(); touched = execSync(`git diff --name-only ${base}`, {cwd: ROOT, encoding: 'utf8'}).split('\n').filter(Boolean); } catch (e) {} }

// 4. engine by engine
const norm = c => /^tool:/.test(c) ? c.split('#')[0] : c;
const checksOf = en => [...new Set(rules.filter(e => e.engines.includes(en)).flatMap(e => e.checks.map(norm)))].concat(en === 'language' && since ? ['since'] : []);
/* the findings a ledger entry answers for: those of its checks, but a language finding tagged with a word rule only
   against the entries that own that rule (so a "the Godhand" is not blamed on the football rule) */
const owns = (e, f) => { const inCheck = e.checks.map(norm).includes(f.check) || (f.check === 'since' && e.engines.includes('language'));
  if (!inCheck) return false; if (f.rule && RULES.some(x => (x.words || []).includes(f.rule))) return (e.words || []).includes(f.rule); return true; };
const ofEngine = (en, sev) => found.filter(f => f.sev === sev && rules.some(e => e.engines.includes(en) && owns(e, f)));
const short = s => String(s).replace(/\s+/g, ' ').replace(/\|/g, '/').slice(0, 110);
const rows = [], md = [];
md.push(`| Engine | Rules | Checks run | Errors | Warnings | Result | What it caught |`, `|---|---|---|---|---|---|---|`);
let failed = 0;
for (const en of engines){ const cs = checksOf(en), mine = rules.filter(e => e.engines.includes(en));
  const runN = cs.filter(c => ran.has(c) || toolRes.get(c.slice(5)) === 'pass' || toolRes.get(c.slice(5)) === 'FAIL' || c === 'since').length;
  const err = ofEngine(en, 'error'), warn = ofEngine(en, 'warn'); if (err.length) failed++;
  const caught = err.length ? [...new Set(err.map(f => short(f.text)))].slice(0, 2).join('; ') + (err.length > 2 ? `; and ${err.length - 2} more` : '') : warn.length ? 'warnings only: ' + short(warn[0].text) : 'nothing';
  md.push(`| ${en} | ${mine.length} | ${runN} of ${cs.length} | ${err.length} | ${warn.length} | ${err.length ? 'FAIL' : 'pass'} | ${caught} |`); }
// the rules that broke, the ones held by eye, the ones not built yet
const broke = rules.map(e => ({e, errs: found.filter(f => f.sev === 'error' && owns(e, f))})).filter(x => x.errs.length);
md.push('', broke.length ? `**Rules broken (${broke.length}):**` : '**No rule broken.**');
for (const {e, errs} of broke) md.push(`- \`${e.id}\` (${e.engines.join(', ')}): ${e.rule} ${errs.length} error${errs.length > 1 ? 's' : ''}, e.g. ${short(errs[0].text)}${errs[0].where ? ` [${short(errs[0].where).slice(0, 60)}]` : ''}`);
const eye = rules.filter(e => e.manual);
md.push('', `**Held by eye (${eye.length}; run the shots and look):** ${eye.map(e => `\`${e.id}\` ${e.manual.shots}`).join(', ')}.`);
const todo = rules.filter(e => e.todo); if (todo.length) md.push('', `**Not built yet (${todo.length}):** ${todo.map(e => `\`${e.id}\``).join(', ')}.`);
const gaps = rules.filter(e => e.gap); if (gaps.length) md.push('', `**Gaps no check holds yet (${gaps.length}):** ${gaps.map(e => `\`${e.id}\` ${e.gap}`).join(' ')}`);
const tl = [...toolRes].map(([p, r]) => `${p}: ${r}`); if (tl.length) md.push('', `**Release tools:** ${tl.join('; ')}.`);
if (since) md.push('', `**Since ${since}:** ${touched.length} files touched${touched.length ? ` (${touched.slice(0, 12).join(', ')}${touched.length > 12 ? ', ...' : ''})` : ''}; every added line read by the language engine.`);
md.push('', `${failed ? `**${failed} engine${failed > 1 ? 's' : ''} failed.**` : '**Every engine passed.**'} ${((Date.now() - t0)/1000).toFixed(0)} s${full ? '' : ', quick'}.`);
console.log('\n' + md.join('\n'));
if (val('md', null)) fs.writeFileSync(path.resolve(val('md')), md.join('\n') + '\n');
if (failed) process.exitCode = 1;
