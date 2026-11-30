// The roadmap ledger (1 Dec, the user: "please make sure we don't miss anything out again"): docs/roadmap-ledger.md holds a
// line for every signed-off item, `ID | item | source | status | evidence | release`. Held here: every line well formed
// (six fields, none empty, a known status), no ID twice, and every design in docs/designs named by at least one line's
// source. Canary: a design with no lines, a malformed line and a repeated ID, each caught.
import fs from 'fs';
import path from 'path';
import { F, ROOT } from './lib.mjs';
const AT = 'docs/roadmap-ledger.md', A = 'the roadmap ledger';
export const STATUS = ['built', 'partly', 'missing', 'dropped'];
/* the pure check: the ledger's text against the design files' names */
export function checkLedger(text, designs){
  const out = [], ids = new Map(), sources = [];
  text.split('\n').forEach((line, i) => {
    if (!/^[^\s|`]+ \| /.test(line)) return;      // a ledger line starts with its ID and a bar; prose and headings are skipped
    const at = `${AT}:${i + 1}`, f = line.split(' | ').map(s => s.trim());
    if (f.length !== 6 || f.some(s => !s)) return out.push(F('error', A, `line ${i + 1} is not "ID | item | source | status | evidence | release" (${f.length} fields): ${line.slice(0, 80)}`, at));
    const [id, , src, st] = f;
    if (!/^[A-Z][A-Za-z0-9.-]*$/.test(id)) out.push(F('error', A, `line ${i + 1}: "${id}" is not an ID.`, at));
    if (!STATUS.includes(st)) out.push(F('error', A, `${id}: status "${st}" is not one of ${STATUS.join(', ')}.`, at));
    if (ids.has(id)) out.push(F('error', A, `${id} repeats (lines ${ids.get(id)} and ${i + 1}).`, at)); else ids.set(id, i + 1);
    sources.push(src); });
  for (const d of designs) if (!sources.some(s => s.includes(d))) out.push(F('error', A, `docs/designs/${d} has no lines in the ledger.`, AT));
  out.push(F('info', A, `${ids.size} lines, ${designs.length} designs covered.`, AT));
  return out; }
export function data(){
  const p = path.join(ROOT, AT); if (!fs.existsSync(p)) return [F('error', A, `${AT} is missing.`, AT)];
  return checkLedger(fs.readFileSync(p, 'utf8'), fs.readdirSync(path.join(ROOT, 'docs/designs'))); }
export function canary(){
  const ok = 'X1 | an item | docs/designs/a.html | built | here | live\n';
  const hit = (txt, d, re) => checkLedger(txt, d).some(f => f.sev === 'error' && re.test(f.text));
  if (!hit(ok, ['a.html', 'canary-design.html'], /canary-design\.html has no lines/)) return [F('error', 'canary', `${A}: a design with no lines was not caught.`, 'tools/police/ledger.mjs')];
  if (!hit(ok + 'X2 | short | docs/designs/a.html | built\n', ['a.html'], /is not "ID/)) return [F('error', 'canary', `${A}: a malformed line was not caught.`, 'tools/police/ledger.mjs')];
  if (!hit(ok + ok, ['a.html'], /repeats/)) return [F('error', 'canary', `${A}: a repeated ID was not caught.`, 'tools/police/ledger.mjs')];
  if (checkLedger(ok, ['a.html']).some(f => f.sev === 'error')) return [F('error', 'canary', `${A}: a clean ledger failed.`, 'tools/police/ledger.mjs')];
  return []; }
