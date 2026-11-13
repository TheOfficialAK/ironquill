// The cloud's first read is confirmed when the device's cache already held the cloud's save (iq-m5-279, src/net/cloud.js
// onUser): the cache answers first (fromCache), then the server's answer matches it, a change of metadata only; the
// listener must take that answer, else the save light never turns green, nothing is pushed, the launch wipe never runs
// and NEW GAME is refused. Usage: node tools/cloudlisten279.mjs   (prints "the cache's echo is confirmed" or FAIL)
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
Object.defineProperty(globalThis, 'navigator', {value: {onLine: true}, configurable: true}); globalThis.document = {hidden: false, addEventListener(){}}; globalThis.window = {addEventListener(){}};
const { Cloud, CONFIRM } = await import('../src/net/cloud.js');
CONFIRM.wait = 120;
const bad = [], wait = ms => new Promise(r => setTimeout(r, ms));
const snap = (fromCache, data) => ({metadata: {fromCache, hasPendingWrites: false}, exists: () => !!data, data: () => data});
// the owner check signs other accounts out: read the owner from the module so the stub user passes it
const { OWNER_EMAIL: owner } = await import('../src/net/firebase-config.js');
let fromServer = 0;
const go = async () => {
  const subs = {}; let firsts = 0;
  const c = new Cloud({getLocal: () => null, adopt(){}, setBase(){}, pause(){}});
  c.F = {doc: (db, ...p) => p[p.length - 1], getDoc: async () => ({exists: () => false}), getDocFromServer: async r => { fromServer++; return {exists: () => r === 'run', data: () => ({v: 3, seed: null, guild: {gold: 10}})}; }, setDoc: async () => {}, serverTimestamp: () => 0,
    onSnapshot: (ref, a, b) => { const opts = typeof a === 'object' && a ? a : {}, fn = typeof a === 'function' ? a : b; subs[ref] = {fn, meta: !!opts.includeMetadataChanges}; return () => {}; }};
  c.readSave = async d => d; c.claim = async function(){ this.leaseHeld = true; };
  const fr = c.firstRead.bind(c); c.firstRead = async () => { firsts++; return fr(); };
  await c.onUser({uid: 'u', email: owner, emailVerified: true, isAnonymous: false});
  return {c, subs, firsts: () => firsts};
};
const {c, subs, firsts} = await go();
const L = subs.run;
if (!L) bad.push('no listener on the run lane');
else {
  if (!L.meta) bad.push('the run lane is not told of metadata changes');
  const save = {v: 3, seed: null, guild: {gold: 10}};
  L.fn(snap(true, save)); await wait(20);                  // the cache answers first, online: wait for the server
  if (firsts() || c.confirmed) bad.push('a cached answer was trusted while online');
  L.fn(snap(false, save)); await wait(50);                 // the server's answer, the same data: metadata only
  if (firsts() !== 1) bad.push('the server\'s matching answer was not taken'); 
  if (!c.confirmed) bad.push('the first read was never confirmed');
  L.fn(snap(true, save)); await wait(20);                  // a later cache-only echo changes nothing
  if (firsts() !== 1) bad.push('a later cache echo read the save again as a first read');
  console.log('confirmed:', c.confirmed, 'status:', c.status, 'first reads:', firsts());
}
// the backup: the listener never answers at all (a cache-only snapshot, then nothing): the server is asked itself
{ fromServer = 0; const {c, subs, firsts} = await go(); subs.run.fn(snap(true, {v: 3, seed: null, guild: {gold: 10}}));
  await wait(60); if (firsts()) bad.push('the backup asked before its wait');
  await wait(200); if (firsts() !== 1 || !c.confirmed) bad.push('the backup never confirmed the first read');
  if (!fromServer) bad.push('the backup did not ask the server itself');
  subs.run.fn(snap(false, {v: 3, seed: null, guild: {gold: 10}})); await wait(40);
  if (firsts() !== 1) bad.push('the listener\'s late answer read the save again as a first read');
  console.log('backup: confirmed', c.confirmed, 'server asked', fromServer); }
// the backup waits when the listener answered in time
{ fromServer = 0; const {c, subs, firsts} = await go(); subs.run.fn(snap(false, {v: 3, seed: null, guild: {gold: 10}}));
  await wait(250); if (fromServer) bad.push('the backup asked the server although the listener had answered'); if (firsts() !== 1) bad.push('two first reads'); }
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'the cache\'s echo is confirmed');
process.exit(bad.length ? 1 : 0);
