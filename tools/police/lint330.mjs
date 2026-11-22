// Code: no undefined names (iq-m5-330, the user: "a linter that fails only on real errors"). Every module in src/ is
// read for two faults that throw only when their line runs, so a check that never walks that branch misses them:
//   (1) a name used but never declared, imported or known to the browser (rejoin.js's `out`, iq-m5-324b: a name
//       defined in one function and read in another), by ESLint's own scope analysis (its no-undef rule only);
//   (2) an import of a name the module imported from does not export, or of a module that is not there
//       (`export * from` followed to its end).
// Errors only for those. A namespace import read for a name it does not export (`M.nope`) is a warning, as it may be
// guarded; unused names and style are never reported. ESLint is the one already on this machine (/opt/node-tools),
// else the repo's own node_modules; without it the check cannot set up and fails (tools/police/honest.mjs).
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { execSync } from 'child_process';
import { F, ROOT, srcFiles } from './lib.mjs';
import { setupFail } from './honest.mjs';

/* the browser's and a worker's own names, and the few the game reads off the page */
export const GLOBALS = `window self globalThis document navigator location history screen performance console
localStorage sessionStorage indexedDB IDBKeyRange caches crypto fetch Request Response Headers URL URLSearchParams Blob File
FileReader FormData TextEncoder TextDecoder CompressionStream DecompressionStream ReadableStream WritableStream
TransformStream AbortController AbortSignal Event CustomEvent EventTarget MessageChannel BroadcastChannel Worker
requestAnimationFrame cancelAnimationFrame requestIdleCallback cancelIdleCallback setTimeout clearTimeout setInterval
clearInterval queueMicrotask structuredClone atob btoa alert confirm prompt open close focus blur getComputedStyle
matchMedia innerWidth innerHeight outerWidth outerHeight devicePixelRatio visualViewport scrollX scrollY
Image ImageData ImageBitmap createImageBitmap OffscreenCanvas HTMLCanvasElement HTMLImageElement HTMLElement Element Node
CanvasRenderingContext2D OffscreenCanvasRenderingContext2D Path2D DOMMatrix DOMPoint DOMRect FontFace
AudioContext webkitAudioContext OfflineAudioContext AudioBuffer GainNode OscillatorNode BiquadFilterNode
MutationObserver ResizeObserver IntersectionObserver PerformanceObserver PointerEvent TouchEvent KeyboardEvent MouseEvent
WebSocket XMLHttpRequest Notification ServiceWorker importScripts clients registration skipWaiting
Intl WeakRef FinalizationRegistry SharedArrayBuffer Atomics WebAssembly reportError process`.split(/\s+/).filter(Boolean);

let LINTER = null, LINT_WHY = '';
function linter(){ if (LINTER || LINT_WHY) return LINTER;
  for (const base of [path.join(ROOT, 'package.json'), '/opt/node-tools/package.json']){
    try { const req = createRequire(base), { Linter } = req('eslint'); LINTER = new Linter({configType: 'flat'}); return LINTER; } catch (e) { LINT_WHY = e.message; } }
  return null; }
let ESPREE = null;
function espree(){ if (ESPREE) return ESPREE; for (const base of [path.join(ROOT, 'package.json'), '/opt/node-tools/package.json']){ try { ESPREE = createRequire(base)('espree'); return ESPREE; } catch (e) {} } return null; }

const CONFIG = () => [{languageOptions: {ecmaVersion: 'latest', sourceType: 'module', globals: Object.fromEntries(GLOBALS.map(n => [n, 'readonly']))},
  rules: {'no-undef': ['error', {typeof: false}]}}];

/* (1) the names a module reads that nothing declares: [{line, name}] */
export function undefinedNames(code, file = 'x.js'){ const L = linter(); if (!L) return null;
  return L.verify(code, CONFIG(), file).map(m => m.fatal ? {line: m.line, name: null, parse: m.message} : {line: m.line, name: (m.message.match(/'([^']+)'/) || [])[1] || m.message}); }

/* a module's exports and imports, from its syntax tree */
export function moduleFacts(code){ const E = espree(); if (!E) return null; let ast;
  try { ast = E.parse(code, {ecmaVersion: 'latest', sourceType: 'module', loc: true}); } catch (e){ return {error: e.message}; }
  const exp = new Set(), star = [], imp = [], ns = [];
  for (const n of ast.body){
    if (n.type === 'ExportNamedDeclaration'){
      if (n.declaration){ const d = n.declaration;
        if (d.id) exp.add(d.id.name);
        for (const v of d.declarations || []) for (const id of idsOf(v.id)) exp.add(id); }
      for (const s of n.specifiers || []) exp.add(s.exported.name ?? s.exported.value);
      if (n.source) for (const s of n.specifiers || []) imp.push({from: n.source.value, name: s.local.name ?? s.local.value, line: n.loc.start.line}); }
    else if (n.type === 'ExportDefaultDeclaration') exp.add('default');
    else if (n.type === 'ExportAllDeclaration'){ if (n.exported) exp.add(n.exported.name ?? n.exported.value); else star.push(n.source.value); }
    else if (n.type === 'ImportDeclaration') for (const s of n.specifiers){
      if (s.type === 'ImportSpecifier') imp.push({from: n.source.value, name: s.imported.name ?? s.imported.value, line: n.loc.start.line});
      else if (s.type === 'ImportDefaultSpecifier') imp.push({from: n.source.value, name: 'default', line: n.loc.start.line});
      else if (s.type === 'ImportNamespaceSpecifier') ns.push({from: n.source.value, local: s.local.name, line: n.loc.start.line}); } }
  return {exp, star, imp, ns}; }
/* a namespace read by a plain name (M.name, never M[k]), by the scope ESLint built, so a local of the same name is not it */
function nsReads(L){ const sc = L.getSourceCode && L.getSourceCode(), SM = sc && sc.scopeManager, out = []; if (!SM) return out;
  for (const s of SM.scopes) for (const v of s.variables) for (const d of v.defs){ if (d.type !== 'ImportBinding' || d.node.type !== 'ImportNamespaceSpecifier') continue;
    for (const r of v.references){ const id = r.identifier, p = id.parent; if (p && p.type === 'MemberExpression' && p.object === id && !p.computed && p.property.type === 'Identifier') out.push({local: v.name, from: d.parent.source.value, name: p.property.name, line: id.loc.start.line}); } }
  return out; }
function idsOf(p){ if (!p) return []; if (p.type === 'Identifier') return [p.name];
  if (p.type === 'ObjectPattern') return p.properties.flatMap(q => idsOf(q.type === 'RestElement' ? q.argument : q.value));
  if (p.type === 'ArrayPattern') return p.elements.flatMap(idsOf); if (p.type === 'AssignmentPattern') return idsOf(p.left); if (p.type === 'RestElement') return idsOf(p.argument); return []; }

/* the check over a set of files: read(f) gives each one's text (the canary hands in a broken copy) */
export function lintFiles(files, read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), exists = f => fs.existsSync(path.join(ROOT, f))){
  const out = []; if (!linter() || !espree()) return [setupFail('code', `ESLint is not to be found (${LINT_WHY || 'espree missing'}); looked in the repo and /opt/node-tools.`, 'tools/police/lint330.mjs')];
  const facts = new Map(), factsOf = f => { if (!facts.has(f)){ let c = null; try { c = read(f); } catch (e) {} facts.set(f, c == null ? null : moduleFacts(c)); } return facts.get(f); };
  const allExp = (f, seen = new Set()) => { if (seen.has(f)) return new Set(); seen.add(f); const m = factsOf(f); if (!m || m.error) return null; const s = new Set(m.exp);
    for (const t of m.star){ const g = rel(f, t), e = g && allExp(g, seen); if (e) for (const n of e) if (n !== 'default') s.add(n); } return s; };
  for (const f of files){ let code; try { code = read(f); } catch (e){ continue; }
    const u = undefinedNames(code, f) || [], used = nsReads(linter());
    for (const x of u) out.push(x.parse ? F('error', 'code', `${f} does not parse: ${x.parse}`, `${f}:${x.line}`) : F('error', 'code', `${f}:${x.line} reads \`${x.name}\`, which nothing in its scope declares or imports: it throws "${x.name} is not defined" when that line runs.`, `${f}:${x.line}`));
    const m = factsOf(f); if (!m || m.error) continue;
    for (const i of m.imp){ const g = rel(f, i.from); if (!g) continue;
      if (!exists(g)){ out.push(F('error', 'code', `${f}:${i.line} imports from ${i.from}, which is not there (${g}).`, `${f}:${i.line}`)); continue; }
      const e = allExp(g); if (e && !e.has(i.name)) out.push(F('error', 'code', `${f}:${i.line} imports \`${i.name}\` from ${i.from}, which does not export it: the module fails to load.`, `${f}:${i.line}`)); }
    for (const i of m.ns){ const g = rel(f, i.from); if (g && !exists(g)) out.push(F('error', 'code', `${f}:${i.line} imports from ${i.from}, which is not there (${g}).`, `${f}:${i.line}`)); }
    const said = new Set(); for (const r of used){ const g = rel(f, r.from), e = g && exists(g) && allExp(g); if (!e || e.has(r.name) || said.has(r.local + '.' + r.name)) continue; said.add(r.local + '.' + r.name);
      out.push(F('warn', 'code', `${f}:${r.line} reads ${r.local}.${r.name}, which ${r.from} does not export (undefined there).`, `${f}:${r.line}`)); } }
  return out; }
/* a relative import's file, relative to the repo; null for a bare or remote one */
function rel(from, spec){ if (!/^\.\.?\//.test(spec)) return null; return path.posix.normalize(path.posix.join(path.posix.dirname(from), spec)); }

/* the check: every module in src/ */
export function check(){ const files = srcFiles('src').map(f => path.relative(ROOT, path.isAbsolute(f) ? f : path.join(ROOT, f)).split(path.sep).join('/')).filter(f => /\.m?js$/.test(f));
  return lintFiles(files); }

/* the canary: iq-m5-324b's rejoin.js (`out` defined in sendOut, read in rejoinRest) must fail; a module importing a name
   its neighbour does not export, or from a file that is not there, must fail; the same modules put right must pass */
export function canary(){ const why = [];
  const V = {
    'src/a.js': "import { one, two } from './b.js';\nimport * as B from './b.js';\nexport function f(){ const x = 1; return one + x + B.one; }\nexport function g(){ return x; }\n",
    'src/b.js': "export const one = 1;\nexport * from './c.js';\n",
    'src/c.js': "export const three = 3;\n",
    'src/d.js': "import { three } from './b.js';\nimport { gone } from './nowhere.js';\nexport const four = three + 1 + window.innerWidth + (typeof Nope === 'undefined' ? 0 : 1);\n",
    'src/ok.js': "import { one, three } from './b.js';\nimport * as C from './c.js';\nexport const sum = () => { const A = {phase: 1}; return one + three + C.three + A.phase; };\n"};
  const read = f => { if (f in V) return V[f]; throw new Error('no ' + f); }, exists = f => f in V;
  const got = lintFiles(Object.keys(V), read, exists), err = got.filter(f => f.sev === 'error'), has = re => err.some(f => re.test(f.text));
  if (!has(/src\/a\.js:4 reads `x`/)) why.push('a name declared in one function and read in another was not caught');
  if (!has(/imports `two` from \.\/b\.js/)) why.push('an import of a name the module does not export was not caught');
  if (!has(/imports from \.\/nowhere\.js/)) why.push('an import from a file that is not there was not caught');
  if (has(/three|src\/ok\.js|window|Nope/)) why.push(`a clean line was flagged (${err.filter(f => /three|ok\.js|window|Nope/.test(f.text)).map(f => f.text.slice(0, 60)).join('; ')})`);
  /* the real bug, as it stood before iq-m5-327 mended it */
  let old = null; try { old = execSync('git show b81dd03^:src/sim/rejoin.js', {cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}); } catch (e) {}
  if (old == null) why.push('could not read iq-m5-324b\'s rejoin.js from git (b81dd03^)');
  else { const r = lintFiles(['src/sim/rejoin.js'], f => f === 'src/sim/rejoin.js' ? old : fs.readFileSync(path.join(ROOT, f), 'utf8'));
    if (!r.some(f => f.sev === 'error' && /reads `out`/.test(f.text))) why.push('iq-m5-324b\'s rejoin.js (`out is not defined` in rejoinRest) was not caught');
    if (lintFiles(['src/sim/rejoin.js']).some(f => f.sev === 'error')) why.push('today\'s rejoin.js was flagged'); }
  return why; }
