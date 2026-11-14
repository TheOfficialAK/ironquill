// A fresh device never pushes a new guild over the cloud's (iq-m5-132, src/net/cloud.js settle, freshLocal), against a
// stub Firestore: a device that has never synced, holding a new guild of its own, with no contract under way on either
// side (both seeds null, once read as "the same contract"), takes the cloud's guild; a device out of step asks; the same
// contract syncs as before. Usage: node tools/cloudfresh132.mjs   (prints "a fresh device takes the cloud's guild" or FAIL)
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
Object.defineProperty(globalThis, 'navigator', {value: {onLine: true}, configurable: true}); globalThis.document = {hidden: false, addEventListener(){}}; globalThis.window = {addEventListener(){}};
const { Cloud } = await import('../src/net/cloud.js');
const { unpack } = await import('../src/net/cloudform.js');      // (iq-m5-134: the cloud keeps the guild packed in one string)
const gold = async d => (await unpack(d, async () => null)).guild.gold;
const docs = {}, log = [], bad = [];
const mk = L0 => { const c = new Cloud({getLocal: () => L0, adopt: s => log.push('adopt'), setBase: v => log.push('base ' + v), pause: p => log.push('pause ' + p)});
  c.F = {getDoc: async r => ({exists: () => !!docs[r], data: () => docs[r]}), setDoc: async (r, d) => { docs[r] = d; log.push('set ' + r); }, serverTimestamp: () => 0, doc: (db, ...p) => p[p.length - 1]};
  c.user = {uid: 'u'}; c.runRef = 'run'; c.leaseRef = 'lease'; c.backupRef = 'run_backup'; c.claim = async function(){ this.leaseHeld = true; this.flush(); }; return c; };
const settle = async (L) => { log.length = 0; const c = mk(L); c.remote = docs.run; c.settle(c.remote, L); await new Promise(r => setTimeout(r, 400)); return c; };      /* (iq-m5-289: 50 ms was too short on a busy machine) */
docs.run = {seed: null, ticks: 0, v: 9, guild: {gold: 2468, contracts: 6, clock: 40000}};
// 1: a second device, never synced, a new guild of its own, no contract on either side
let c = await settle({seed: null, ticks: 0, baseV: 0, guild: {gold: 0, contracts: 0, clock: 700}});
console.log('second device:', log.join(' | ')); if (!log.includes('adopt')) bad.push('a fresh device did not take the cloud\'s guild');
// 2: a device out of step (synced before, at an older version), no contract on either side: it asks, never overwrites
docs.run = {seed: null, ticks: 0, v: 9, guild: {gold: 2468, contracts: 6, clock: 40000}};
c = await settle({seed: null, ticks: 0, baseV: 4, guild: {gold: 10, contracts: 3, clock: 30000}});
console.log('out of step:', log.join(' | ')); if (!(c.overlay && c.overlay.kind === 'conflict') || await gold(docs.run) !== 2468) bad.push('a device out of step did not ask');
// 3: the same device, in step: ours is newer, pushed
c = await settle({seed: null, ticks: 0, baseV: 9, guild: {gold: 3000, contracts: 7, clock: 41000}});
console.log('in step:', log.join(' | ')); if (c.overlay || await gold(docs.run) !== 3000) bad.push('a device in step did not push');
// 4: the same contract on both: the furthest kept
docs.run = {seed: 77, ticks: 500, v: 10, guild: {gold: 3100, contracts: 7, clock: 42000}};
c = await settle({seed: 77, ticks: 200, baseV: 8, guild: {gold: 2900, contracts: 7, clock: 41500}});
console.log('same contract:', log.join(' | ')); if (!log.includes('adopt')) bad.push('the same contract did not keep the furthest');
// 5: a guild started over on purpose (g.wipe) is never treated as fresh
docs.run = {seed: null, ticks: 0, v: 11, guild: {gold: 50, contracts: 2, clock: 9000}};
c = await settle({seed: null, ticks: 0, baseV: 0, guild: {gold: 0, contracts: 0, clock: 700, wipe: 'w1'}});
console.log('started over:', log.join(' | ')); if (log.includes('adopt')) bad.push('a guild started over on purpose was replaced by the older one');
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'a fresh device takes the cloud\'s guild');
process.exit(bad.length ? 1 : 0);
