// Exercises the save-decision paths of Cloud with a fake Firestore.
import { Cloud } from '../src/net/cloud.js';
Object.defineProperty(globalThis, 'navigator', {value: {onLine: true}, configurable: true}); globalThis.document = {hidden: false};
const mk = (local) => { const log = []; let L = local, base = {v: local?.baseV || 0};
  const c = new Cloud({getLocal: () => L && {...L, baseV: base.v}, adopt: s => { log.push('adopt ' + s.seed + '@' + s.ticks); L = {...s}; }, setBase: (v, seed) => { base = {v, seed}; log.push('base ' + v); }, pause: p => log.push('pause ' + p)});
  const store = {}; c.user = {uid: 'u', isAnonymous: true};
  c.F = {setDoc: async (ref, data) => { store[ref] = data; log.push('write ' + ref + (data.v ? ' v' + data.v : '')); }, getDoc: async ref => ({exists: () => !!store[ref], data: () => store[ref]}), serverTimestamp: () => 'ST', doc: (db, ...p) => p[p.length - 1]};
  c.F.writeBatch = () => { const ops = []; return {set: (ref, data) => ops.push([ref, data]), commit: async () => { if (c.failBatch) throw new Error('net'); for (const [r, d] of ops){ store[r] = d; log.push('write ' + r + (d.v ? ' v' + d.v : '')); } }}; };
  c.runRef = 'run'; c.leaseRef = 'lease'; c.backupRef = 'backup';
  return {c, log, store}; };
const wait = () => new Promise(r => setTimeout(r, 400));      /* (iq-m5-289: 150 ms was too short on a busy machine) */
const cases = [
  ['empty cloud -> push local', {seed: 1, ticks: 100, at: 1}, null],
  ['same seed, cloud ahead -> adopt', {seed: 1, ticks: 100, at: 1, baseV: 2}, {seed: 1, ticks: 500, v: 3, at: 2}],
  ['same seed, local ahead -> push', {seed: 1, ticks: 900, at: 1, baseV: 2}, {seed: 1, ticks: 500, v: 3, at: 2}],
  ['new contract here, cloud unchanged -> push', {seed: 9, ticks: 50, at: 3, baseV: 3}, {seed: 1, ticks: 500, v: 3, at: 2}],
  ['both changed -> ask', {seed: 9, ticks: 50, at: 3, baseV: 1}, {seed: 1, ticks: 500, v: 3, at: 2}],
  ['fresh device -> adopt', null, {seed: 1, ticks: 500, v: 3, at: 2}],
  ['cloud started over for the launch -> adopt, keep ours', {seed: 9, ticks: 50, at: 3, baseV: 1, guild: {name: 'old'}}, {seed: 2, ticks: 0, v: 4, at: 4, guild: {name: 'new', wipe: 'launch'}}],
  ['both started over for the launch -> as usual', {seed: 9, ticks: 50, at: 3, baseV: 4, guild: {wipe: 'launch'}}, {seed: 2, ticks: 0, v: 4, at: 4, guild: {wipe: 'launch'}}],
];
for (const [name, local, remote] of cases){
  const {c, log, store} = mk(local); c.remote = remote; if (remote) store.run = remote;
  c.settle(remote, c.h.getLocal()); await wait();
  if (store.run_backup) log.push('kept aside: ' + ((await c.readSave(store.run_backup, 'run_backup')).guild || {}).name);
  if (c.overlay){ log.push('OVERLAY ' + c.overlay.kind); await c.resolve('cloud'); await wait(); log.push('backup kept: ' + !!store.run_backup); }
  console.log(name.padEnd(46), '|', log.join(', '));
}
// a push before the first read must wait, not vanish
{ const {c, log} = mk({seed: 1, ticks: 5, at: 1}); c.push(); await new Promise(r => setTimeout(r, 1700)); log.push('queued=' + c.queued); c.settle(null, c.h.getLocal()); await wait(); console.log('push before confirm'.padEnd(46), '|', log.join(', ')); }
// a failed write is re-armed
{ const {c, log} = mk({seed: 1, ticks: 5, at: 1}); let fail = 1; const sd = c.F.setDoc; c.F.setDoc = async (r, d) => { if (r === 'run' && fail-- > 0) throw new Error('net'); return sd(r, d); }; c.backoff = 50;
  c.settle(null, c.h.getLocal()); await new Promise(r => setTimeout(r, 200)); console.log('write fails once'.padEnd(46), '|', log.join(', '), '| status', c.status); }
// the contract's options and site travel with the save, so another device can replay it (iq-m5-131)
{ const {c, store} = mk({seed: 1, ticks: 5, at: 1, ropts: {grade: 2}, site: 'palewatch', guild: {name: 'g', path: [[1, 2], [3, 4]]}}); c.settle(null, c.h.getLocal()); await wait(); const R = await c.readSave(store.run);
  console.log('payload carries the contract'.padEnd(46), '|', JSON.stringify({ropts: R.ropts, site: R.site, form: store.run.form, enc: store.run.enc, nestedKept: JSON.stringify(R.guild.path)})); }
// two saves, rolling (iq-m5-223): the guild swapped in and the guild put aside in one batch, the previous lane read back
{ const {c, log, store} = mk({seed: 1, ticks: 5, at: 1, guild: {name: 'Alpha', wipe: 'w-a'}}); c.settle(null, c.h.getLocal()); await wait(); log.length = 0;
  const v = await c.swapLanes({seed: null, ticks: 0, at: 9, guild: {name: 'Beta', wipe: 'ng-1'}}, {seed: 1, ticks: 5, at: 9, guild: {name: 'Alpha'}, putAside: 9});
  const R = await c.readSave(store.run), P = await c.readLane('run_previous');
  console.log('previous lane: swap in one batch'.padEnd(46), '|', log.join(', '), '| v', v, '| run', R.guild.name, '| previous', P && P.guild.name);
  c.failBatch = true; const v2 = await c.swapLanes({guild: {name: 'Gamma'}}, {guild: {name: 'Beta'}}), R2 = await c.readSave(store.run), P2 = await c.readLane('run_previous');
  console.log('previous lane: a failed batch changes nothing'.padEnd(46), '|', 'v', v2, '| run', R2.guild.name, '| previous', P2 && P2.guild.name);
  // another device holding Alpha takes Beta (its new wipe id) without asking, Alpha kept aside
  const o = mk({seed: 1, ticks: 9, at: 1, baseV: 1, guild: {name: 'Alpha', wipe: 'w-a'}}); o.c.settle(R, o.c.h.getLocal()); await wait();
  console.log('previous lane: another device takes the swap'.padEnd(46), '|', o.log.join(', '), '| overlay', !!o.c.overlay); }
// the save light never says offline while saves reach the cloud (iq-m5-331, the user's reinstalled iPhone: "Offline" for an
// hour with every save landing): an installed app's navigator.onLine read false, a write that lands, the lease renewed
{ const bad = []; navigator.onLine = false; const {c} = mk({seed: 1, ticks: 5, at: 1}); c.settle(null, c.h.getLocal()); await wait();
  if (c.status === 'OFFLINE') bad.push('a save that landed left the light offline');
  c.failed({code: 'unavailable'}); clearTimeout(c.retryT); if (c.status === 'OFFLINE') bad.push('a refused save said offline a moment after one landed');
  c.heardAt = Date.now() - 200000; c.failed({code: 'unavailable'}); clearTimeout(c.retryT); if (c.status !== 'OFFLINE') bad.push('offline was not said when nothing came back for a long while');
  c.heard(); if (c.status === 'OFFLINE') bad.push('the light stayed offline when the lease or a save landed');
  c.status = 'SAVED'; c.heard(); c.heardAt = Date.now(); c.inflight = null; c.queued = false;
  navigator.onLine = true; console.log('the light offline only when it is'.padEnd(46), '|', bad.length ? 'FAIL ' + bad.join('; ') : 'holds');
  if (bad.length) process.exit(1); }
process.exit(0);
