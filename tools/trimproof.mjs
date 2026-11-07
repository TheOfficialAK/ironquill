// Trimming a save changes no outcome (iq-m5-145, src/sim/trim.js): one guild played for years twice from the same seed,
// as time away plays it (tools/police/sim.mjs player), once trimmed every game day as the game trims at every save and
// once never; at the end the untrimmed one is trimmed once and the two must be the same to the byte. Each is played in
// its own process (the realm's dynamic sites live in module state). Also prints the save's size, raw and gzipped, at
// the marks, with and without the trim.
//   node tools/trimproof.mjs [days=1500] [seed=4100] [marks=60,1000]      (TRIM_ONLY=sites,seen,comm,books: some kinds only; none: a control)
import { spawn } from 'node:child_process';
import { writeFileSync, readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const args = process.argv.slice(2);
if (args[0] === '--play'){
  const [, mode, days, seed, out, marks] = args, { player } = await import('./police/sim.mjs'), { trimSave } = await import('../src/sim/trim.js');
  const ONLY = process.env.TRIM_ONLY ? new Set(process.env.TRIM_ONLY.split(',')) : null, {g, advance, M} = await player(+seed), Re = M.Re, { founderFamily } = await import('../src/sim/names.js'), { setFounderName } = await import('../src/sim/guildname.js'), at = String(marks || '').split(',').filter(Boolean).map(Number).sort((x, y) => x - y), sizes = {}; let last = -1;
  g.realm.founder = founderFamily(+seed); setFounderName(g.realm.founder);      // (a new guild's founder family comes from the realm's first seed, which is random: the same in both)
  while (Re.dayNo(g) < +days){ advance(Re.HOUR); const d = Re.dayNo(g); if (d === last) continue; last = d;
    if (mode === 'trim') trimSave(g, ONLY);
    while (at.length && d >= at[0]){ const m = at.shift(), s = JSON.stringify(g), t = JSON.parse(s); trimSave(t); const u = JSON.stringify(t); sizes[m] = {raw: s.length, gz: zlib.gzipSync(s).length, trimmedRaw: u.length, trimmedGz: zlib.gzipSync(u).length}; } }      // (late on a day can pass in one step: a mark is taken on the first day at or past it)
  const raw = JSON.stringify(g); if (mode !== 'trim') trimSave(g, ONLY);      // (the untrimmed guild trimmed once at the end, in its own process: the realm's live list is the one it played with)
  const end = JSON.stringify(g); writeFileSync(out, JSON.stringify({end, raw, sizes})); process.exit(0); }

const DAYS = +(args[0] || 1500), SEED = +(args[1] || 4100), MARKS = args[2] || '60,1000', dir = mkdtempSync(join(tmpdir(), 'trimproof-')), self = fileURLToPath(import.meta.url);
const play = mode => new Promise((res, rej) => { const f = join(dir, mode + '.json'), p = spawn(process.execPath, [self, '--play', mode, String(DAYS), String(SEED), f, MARKS], {stdio: ['ignore', 'inherit', 'inherit']});
  p.on('exit', c => c ? rej(new Error(mode + ' exited ' + c)) : res(JSON.parse(readFileSync(f, 'utf8')))); });
const t0 = Date.now(), [A, B] = await Promise.all([play('plain'), play('trim')]);
// (the wall clock's stamps, Date.now() on a new item, differ between any two runs: left out of the comparison)
const wall = (k, v) => typeof v === 'number' && v > 1e12 ? 0 : v;
const a = JSON.stringify(JSON.parse(A.end), wall), b = JSON.stringify(JSON.parse(B.end), wall);
for (const [d, s] of Object.entries(A.sizes)) console.log(`day ${d}: ${(s.raw/1024).toFixed(0)} KB raw, ${(s.gz/1024).toFixed(0)} KB gzipped; trimmed ${(s.trimmedRaw/1024).toFixed(0)} KB raw, ${(s.trimmedGz/1024).toFixed(0)} KB gzipped`);
console.log(`at the end: ${(A.raw.length/1024).toFixed(0)} KB untrimmed, ${(B.end.length/1024).toFixed(0)} KB trimmed`);
if (a === b) console.log(`trimproof: ${DAYS} days, seed ${SEED}: same (${((Date.now() - t0)/1000).toFixed(0)} s)`);
else { let i = 0; while (i < a.length && a[i] === b[i]) i++; console.log(`trimproof: ${DAYS} days, seed ${SEED}: DIFFERENT at ${i}:\n  plain: ${a.slice(Math.max(0, i - 160), i + 160)}\n  trim : ${b.slice(Math.max(0, i - 160), i + 160)}`); }
rmSync(dir, {recursive: true, force: true}); process.exit(a === b ? 0 : 1);
