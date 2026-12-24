/* The cloud's save decisions (iq-m5-289; 14 Nov, the user: "whenever i load the app from background i get prompted on
   which save to use.. fairly often"), held by the cloud tools against their fake Firestores, each in a process of its
   own (they set the browser's globals): coming back from the background never asks when this device is the only one
   playing (tools/cloudresume289.mjs), a real fork still asks, the lease is never taken from another device, and the
   older guards (reconnecting, the cache's echo, the cloud's silence, a fresh device, the save-decision paths).
   - data: every tool prints its pass line
   - canary: tools/cloudresume289.mjs against iq-m5-288's settle must fail
   Run on its own: node tools/police/cloud289.mjs */
import { spawn } from 'child_process';
import { F, ROOT } from './lib.mjs';

/* [tool, the line it prints when it passes] */
export const TOOLS = [
  ['tools/cloudresume289.mjs', 'coming back never asks needlessly'],
  ['tools/cloudback288.mjs', 'the cloud reconnects'],
  ['tools/cloudlisten279.mjs', 'the cache\'s echo is confirmed'],
  ['tools/cloudwait282.mjs', 'the cloud\'s silence is said'],
  ['tools/cloudfresh132.mjs', 'a fresh device takes the cloud\'s guild'],
  ['tools/cloudstall292.mjs', 'a stalled connection never piles saves up'],
  ['tools/cloudslow324.mjs', 'a slow connection lands its save'],      // (iq-m5-324a: saves piled behind an unanswered one and the restarts began every upload again)
  ['tools/cloudlimits330c.mjs', 'the cloud takes every save'],
  ['tools/cloudline427.mjs', 'a stuck line is opened again'],      // (24 Dec, the user's photos of 425: "read: unavailable" for ten minutes: a line that hangs, one that drops, one that comes back)
  ['tools/cloudwrite428.mjs', 'a hung save is freed'],      // (24 Dec, his 426 photos: a save sent at 08:19 unanswered at 08:26)
  ['tools/cloudhide.mjs', 'a save sent as the app is put away lands on return'],      // (12 Dec, the user: put away and opened again soon after, the light stayed amber: the frozen stream woken on return)      // (iq-m5-330c: a fake Firestore with the real one's limits: a late dungeon save, a huge one, plain JSON, a tighter cloud)
];
const run = (file, args = []) => new Promise(res => { const p = spawn(process.execPath, [file, ...args], {cwd: ROOT}); let out = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); const t = setTimeout(() => p.kill('SIGKILL'), 120000);
  p.on('close', code => { clearTimeout(t); res({code, out}); }); });

export async function data(){
  const [T, ...got] = await Promise.all([run('tools/cloudtest.mjs'), ...TOOLS.map(([f]) => run(f))]), out = [];
  TOOLS.forEach(([f, line], i) => { const {code, out: text} = got[i];
    if (code !== 0 || !text.includes(line)) out.push(F('error', 'cloud', `${f} did not print "${line}" (exit ${code}): ${text.trim().split('\n').slice(-6).join(' / ').slice(0, 600)}`, f, 'The cloud\'s save decisions: a device alone never asked which save to keep, a real fork asked, the lease kept (src/net/cloud.js settle, whose, landed).')); });
  // the save-decision paths of tools/cloudtest.mjs: a real change of both still asks, the launch wipe still wins
  const want = [/both changed -> ask\s+\|.*OVERLAY conflict.*backup kept: true/, /new contract here, cloud unchanged -> push\s+\|.*write run v4/, /cloud started over for the launch -> adopt, keep ours.*kept aside: old/];
  for (const w of want) if (!w.test(T.out)) out.push(F('error', 'cloud', `tools/cloudtest.mjs no longer shows ${w.source.split('\\s')[0]}.`, 'tools/cloudtest.mjs'));
  return out; }

/* the canary: iq-m5-288's settle must be caught asking needlessly */
export async function canary(){ const [{code, out}, H, N, K] = await Promise.all([run('tools/cloudresume289.mjs', ['--canary']), run('tools/cloudhide.mjs', ['--canary']), run('tools/cloudline427.mjs', ['--canary']), run('tools/cloudwrite428.mjs', ['--canary'])]);
  return code !== 0 && /FAIL/.test(out) && /the card asked/.test(out) && H.code !== 0 && /had not landed/.test(H.out) && N.code !== 0 && /no save went up/.test(N.out) && K.code !== 0 && /not freed/.test(K.out); }      /* (and the save put away with the app, never woken on return, must be caught) */

if (import.meta.url === `file://${process.argv[1]}`){ const r = await data(); for (const f of r) console.log(f.sev, f.text); console.log(r.length ? 'FAIL' : 'the cloud\'s checks pass'); console.log('canary caught:', await canary()); }
