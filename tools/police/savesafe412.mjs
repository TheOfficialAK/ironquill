/* The saves kept safe (412; an outside review of build 411, 20 Dec), held by tools/savesafe412.mjs in a process of its own
   (it sets the browser's globals): RUN IT HERE never goes on after a failed or stale read of the cloud (net/cloud.js
   takeOver); the two-saves card never goes on when the other save could not be kept as the backup (resolve); a contract
   is never picked up part way, its replay sliced to the same state as one go, a stalled one ended (sim/save.js,
   main.js); a failed local save is said and the guild and its contract written as one pair (sim/localpair.js, main.js);
   an older return to the app whose clock read lands late changes nothing (main.js).
   - data: the tool prints its pass line
   Run on its own: node tools/police/savesafe412.mjs */
import { spawn } from 'child_process';
import { F, ROOT } from './lib.mjs';

export const TOOL = 'tools/savesafe412.mjs', LINE = 'the saves are kept safe (412)';
const run = (file, args = []) => new Promise(res => { const p = spawn(process.execPath, [file, ...args], {cwd: ROOT}); let out = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); const t = setTimeout(() => p.kill('SIGKILL'), 240000);
  p.on('close', code => { clearTimeout(t); res({code, out}); }); });

export async function data(){
  const {code, out} = await run(TOOL);
  if (code === 0 && out.includes(LINE)) return [F('info', 'saves', 'the saves kept safe: the cloud\'s two cards, a contract picked up whole, the local pair, the return to the app (412).', TOOL)];
  return out.trim().split('\n').filter(l => /^(A|B|C|1|4|A\/B): /.test(l)).map(l => F('error', 'saves', l, TOOL, 'The review of 20 Dec (412): a save is never lost or rewound by a failed read, a failed backup, a replay cut short, a failed write or a late return.'))
    .concat(/^(A|B|C|1|4|A\/B): /m.test(out) ? [] : [F('error', 'saves', `${TOOL} did not print "${LINE}" (exit ${code}): ${out.trim().split('\n').slice(-4).join(' / ').slice(0, 500)}`, TOOL)]); }

if (import.meta.url === `file://${process.argv[1]}`){ const r = await data(); for (const f of r) console.log(f.sev, f.text); console.log(r.some(f => f.sev === 'error') ? 'FAIL' : 'the saves are kept safe'); }
