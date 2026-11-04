// The launch wipe in the cloud (iq-m5-132, src/net/epoch.js, src/net/cloud.js settle), against a stub Firestore: a save
// from before the epoch is copied to run_prelaunch and replaced by the new guild; the launch's own save syncs as before.
// Also: a second device with a new guild of its own takes the cloud's guild, never pushes over it; an old device out of
// step asks. Usage: node tools/wipecloud132.mjs
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
Object.defineProperty(globalThis, 'navigator', {value: {onLine: true}, configurable: true}); globalThis.document = {hidden: false, addEventListener(){}}; globalThis.window = {addEventListener(){}};
const { Cloud } = await import('../src/net/cloud.js');
const docs = {}, log = [];
const mk = (L0) => { const c = new Cloud({getLocal: () => L0 || ({seed: 5, ticks: 10, guild: {gold: 0}, baseV: 0}), adopt: s => log.push('adopt ' + s.seed), setBase: (v, s) => log.push('base ' + v), pause: p => log.push('pause ' + p)});
  c.F = {getDoc: async r => ({exists: () => !!docs[r], data: () => docs[r]}), setDoc: async (r, d) => { docs[r] = d; log.push('set ' + r + (d.epoch ? ' epoch=' + d.epoch : '') + (d.from ? ' from=' + d.from : '')); }, serverTimestamp: () => 0};
  c.user = {uid: 'u'}; c.runRef = 'run'; c.leaseRef = 'lease'; c.backupRef = 'run_backup'; c.prelaunchRef = 'run_prelaunch'; c.claim = async function(){ this.leaseHeld = true; this.flush(); }; return c; };
// 1: a cloud save from before the launch
docs.run = {seed: 1, ticks: 99, v: 7, guild: {gold: 5000}};
let c = mk(); c.remote = docs.run; await c.settle(c.remote, c.h.getLocal()); await new Promise(r => setTimeout(r, 50));
console.log('old cloud:', log.join(' | ')); console.log('  prelaunch kept:', !!docs.run_prelaunch && docs.run_prelaunch.guild.gold === 5000, ' run now epoch:', docs.run.epoch, 'gold', docs.run.guild.gold);
// 2: the launch's own save in the cloud, same seed: normal sync, no second copy
log.length = 0; const pre = JSON.stringify(docs.run_prelaunch); c = mk(); c.remote = docs.run; await c.settle(c.remote, Object.assign(c.h.getLocal(), {baseV: docs.run.v})); await new Promise(r => setTimeout(r, 50));
console.log('new cloud:', log.join(' | '), ' prelaunch untouched:', JSON.stringify(docs.run_prelaunch) === pre);
// 3: a second device after the launch: never synced, a new guild of its own, no contract on either side (both seeds null)
log.length = 0; docs.run = {epoch: 'launch-1', seed: null, ticks: 0, v: 9, guild: {gold: 2468, contracts: 6, clock: 40000}};
c = mk({seed: null, ticks: 0, baseV: 0, guild: {gold: 0, contracts: 0, clock: 700}}); c.remote = docs.run; await c.settle(c.remote, c.h.getLocal()); await new Promise(r => setTimeout(r, 50));
console.log('second device:', log.join(' | '), ' cloud kept:', docs.run.guild.gold === 2468 || log.includes('adopt null'));
// 4: an old device out of step (synced before, at an older version), no contract on either side: asks, never overwrites
log.length = 0; c = mk({seed: null, ticks: 0, baseV: 4, guild: {gold: 10, contracts: 3, clock: 30000}}); c.remote = docs.run; await c.settle(c.remote, c.h.getLocal());
console.log('out of step:', log.join(' | '), ' asks:', !!(c.overlay && c.overlay.kind === 'conflict'));
console.log(docs.run_prelaunch && docs.run_prelaunch.guild.gold === 5000 && c.overlay && c.overlay.kind === 'conflict' ? 'cloud wipe and sync work' : 'FAIL');
