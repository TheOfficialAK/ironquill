// Resolves conflict hunks in docs/roadmap-ledger.md: each line by ID keeps its most advanced status (built > partly > missing), ours on a tie.
// node tools/ledgermerge.mjs [file]
import fs from 'node:fs';
const file = process.argv[2] || 'docs/roadmap-ledger.md';
const RANK = {built: 3, partly: 2, missing: 1};
const st = l => RANK[(l.split(' | ')[3] || '').trim()] || 0;
const id = l => l.split(' | ')[0].trim();
const out = []; let mode = 0, ours = [], theirs = [];
for (const l of fs.readFileSync(file, 'utf8').split('\n')) {
  if (l.startsWith('<<<<<<< ')) { mode = 1; ours = []; theirs = []; continue; }
  if (mode === 1 && l.startsWith('=======')) { mode = 2; continue; }
  if (mode === 2 && l.startsWith('>>>>>>> ')) {
    const t = new Map(theirs.map(x => [id(x), x])), seen = new Set();
    for (const o of ours) { const x = t.get(id(o)); seen.add(id(o)); out.push(x && st(x) > st(o) ? x : o); }
    for (const x of theirs) if (!seen.has(id(x))) out.push(x);
    mode = 0; continue;
  }
  (mode === 1 ? ours : mode === 2 ? theirs : out).push(l);
}
if (mode) throw new Error('unclosed conflict');
fs.writeFileSync(file, out.join('\n'));
