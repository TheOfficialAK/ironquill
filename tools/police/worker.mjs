// A worker of the check pool (iq-m5-213, tools/checks.mjs): imports the table of checks once and runs the checks it is
// handed one at a time, each on its own seeded stream (the same stream whichever worker runs it), and sends back the
// findings and the seconds. Started by tools/checks.mjs with child_process.fork.
import { registry } from './registry.mjs';
import { withSeed } from './honest.mjs';
import { F } from './lib.mjs';

const built = new Map();
const tableFor = m => { const k = JSON.stringify(m); if (!built.has(k)) built.set(k, new Map(registry({quick: m.quick, full: m.full, val: (n, d) => (m.val && n in m.val) ? m.val[n] : d}).map(c => [c.id, c]))); return built.get(k); };
process.on('message', async msg => {
  if (msg.type !== 'run') return; const t0 = Date.now(); let got;
  try { const c = tableFor(msg.mode).get(msg.id); if (!c) got = [F('error', 'police', `No check called ${msg.id}.`, 'tools/police/registry.mjs')]; else got = await withSeed(msg.id, c.fn); }
  catch (e){ got = [F('error', 'police', `The check itself failed: ${e.message}`, String(e.stack).split('\n')[1] || '')]; }
  process.send({type: 'done', id: msg.id, findings: JSON.parse(JSON.stringify(got || [])), secs: (Date.now() - t0)/1000}); });
process.send({type: 'ready'});
