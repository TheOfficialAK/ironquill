// A check's input files (iq-m5-213, the history audit's recommendation 13): what the touched tier and the cache read.
// From the module a check's fn calls (registry.mjs ALIAS), every file it imports, statically or by a literal import(),
// to the end; every file or folder its source names in a string ('src/...', 'tools/...', 'docs/...', 'assets/...',
// CLAUDE.md, index.html, sw.js); all of src/ when it walks the source (srcFiles, readdirSync); and the policing's own
// helpers. A check whose module cannot be told from its fn depends on everything (never skipped wrongly).
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { ROOT } from './lib.mjs';

const rel = p => path.relative(ROOT, p).split(path.sep).join('/');
const exists = p => { try { return fs.statSync(path.join(ROOT, p)); } catch (e){ return null; } };
const BASE = ['tools/police/lib.mjs', 'tools/police/honest.mjs'];
const NAMED = /['"`]((?:src|tools|docs|assets|icons)\/[\w./-]*[\w-]|CLAUDE\.md|index\.html|sw\.js)['"`/]/g;
export function walkDir(d){ const out = []; const w = q => { for (const n of fs.readdirSync(path.join(ROOT, q))){ if (n.startsWith('.') || n === 'node_modules') continue; const p = q + '/' + n, st = fs.statSync(path.join(ROOT, p)); if (st.isDirectory()) w(p); else out.push(p); } }; w(d); return out; }
let ALL = null; export const allInputs = () => ALL || (ALL = [...walkDir('src'), ...walkDir('tools/police'), 'index.html', 'sw.js', 'CLAUDE.md'].sort());
const memo = new Map();
/* one file's direct inputs: [files] (relative to the repo) */
export function direct(file){
  if (memo.has(file)) return memo.get(file); const out = new Set(); memo.set(file, out);
  if (!/\.(m?js|cjs)$/.test(file)) return out; let src; try { src = fs.readFileSync(path.join(ROOT, file), 'utf8'); } catch (e){ return out; }
  const dir = path.dirname(path.join(ROOT, file));
  for (const m of src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]/g)){ const s = m[1]; if (!/^\.\.?\//.test(s)) continue; out.add(rel(path.resolve(dir, s))); }
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');      /* comments name no inputs */
  if (file.startsWith('tools/')) for (const m of code.matchAll(NAMED)){ const p = m[1].replace(/\/$/, ''); const st = exists(p); if (!st) continue; if (st.isDirectory()) for (const q of walkDir(p)) out.add(q); else out.add(p); }
  if (file.startsWith('tools/') && /(?<!function )\bsrcFiles\s*\(|readdirSync\(\s*path\.join\(\s*ROOT\s*,\s*['"]src/.test(src)) for (const q of walkDir('src')) out.add(q);
  return out; }
/* every input of a set of files, to the end */
export function closure(files){ const seen = new Set(), todo = [...files];
  while (todo.length){ const f = todo.pop(); if (seen.has(f) || !exists(f)) continue; seen.add(f); for (const g of direct(f)) if (!seen.has(g)) todo.push(g); }
  return seen; }
/* a check's modules, from its fn's source and the registry's import names */
export function modulesOf(check, ALIAS){ const mods = new Set();
  for (const m of check.src.matchAll(/\b([A-Z][A-Z0-9_]*)\.[\w$]+\s*\(/g)) if (ALIAS[m[1]]) mods.add(ALIAS[m[1]]);
  for (const m of check.src.matchAll(/import\(\s*['"]\.\/([\w.]+)['"]/g)) mods.add('tools/police/' + m[1]);
  return [...mods]; }
const cache = new Map();
/* a check's input files (sorted); everything when its module cannot be told or it is a release tool */
export function inputsOf(check, ALIAS){ if (cache.has(check.id)) return cache.get(check.id);
  const mods = modulesOf(check, ALIAS); let out;
  if (!mods.length || check.layer === 'tools') out = allInputs();
  else out = [...closure([...mods, ...BASE])].sort();
  cache.set(check.id, out); return out; }
const hashes = new Map();
export function fileHash(f){ if (hashes.has(f)) return hashes.get(f); let h = 'missing'; try { h = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, f))).digest('hex'); } catch (e) {} hashes.set(f, h); return h; }
/* the cache key: the check, its mode, its fn as written and the content of every input */
export function keyOf(check, mode, ALIAS){ const H = crypto.createHash('sha1'); H.update(check.id + '\n' + mode + '\n' + check.src + '\n');
  for (const f of inputsOf(check, ALIAS)) H.update(f + ':' + fileHash(f) + '\n'); return H.digest('hex'); }
