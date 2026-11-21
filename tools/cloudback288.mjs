// Offline, then online again: the game reconnects by itself (13 Nov, the user: "if i was offline, then go online, the game
// doesn't detect it and attempt a reconnect"). A claim of the lease that failed offline is tried again, resume claims
// when the lease is not held, a save waiting goes up, a dead listener is started again, and a claim tried again never
// takes the guild from another device (src/net/cloud.js claim, resume, relisten, watchNet).
// Usage: node tools/cloudback288.mjs (prints "the cloud reconnects" or FAIL)
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
const nav = {onLine: false}; Object.defineProperty(globalThis, 'navigator', {value: nav, configurable: true});
globalThis.document = {hidden: false, addEventListener(){}}; globalThis.window = {addEventListener(){}};
globalThis.performance = globalThis.performance || {now: () => Date.now()}; globalThis.Image = class { constructor(){ this.onload = null; } set src(v){} };
const { Cloud } = await import('../src/net/cloud.js');
const bad = [], wait = ms => new Promise(r => setTimeout(r, ms));
let online = false, lease = null, writes = 0;
const F = {getDoc: async () => { if (!online) throw {code: 'unavailable'}; return {exists: () => !!lease, data: () => lease}; },
  setDoc: async (ref, v) => { if (!online) throw {code: 'unavailable'}; lease = v; }, serverTimestamp: () => 0, enableNetwork: async () => {}};
const c = new Cloud({getLocal: () => ({seed: null, ticks: 0, baseV: 1, guild: {gold: 5}}), adopt(){}, setBase(){}, pause(){}});
c.F = F; c.db = {}; c.user = {uid: 'u', displayName: 'Owner'}; c.mode = 'google'; c.leaseRef = 'lease'; c.runRef = 'run';
c.writeSave = async () => { if (!online) throw {code: 'unavailable'}; writes++; };
// confirmed while offline: the claim fails
c.confirm(); await wait(20);
if (c.leaseHeld) bad.push('the lease was held while offline');
if (!c.queued) bad.push('the save was not kept waiting while offline');
// back online, as when the browser says so: resume claims and the save goes up
online = true; nav.onLine = true; c.resume(); await wait(30);
if (!c.leaseHeld) bad.push('resume did not claim the lease after a failed claim');
await wait(30);
if (!writes) bad.push('the waiting save did not go up once online'); if (c.status !== 'SAVED') bad.push('the light was not SAVED once online (' + c.status + ')');
clearTimeout(c.leaseTimer); clearTimeout(c.retryT);
// a claim tried again never takes the guild from another device that took it meanwhile
const d = new Cloud({getLocal: () => null, adopt(){}, setBase(){}, pause(p){ d._paused = p; }}); d.F = F; d.db = {}; d.user = c.user; d.mode = 'google'; d.leaseRef = 'lease'; d.confirmed = true;
lease = {device: 'another-device', until: Date.now() + 60000}; await d.claim(); clearTimeout(d.leaseTimer);
if (d.leaseHeld || lease.device !== 'another-device') bad.push('a claim tried again took the guild from another device');
if (!d.overlay || d.overlay.kind !== 'elsewhere') bad.push('a claim tried again did not say the guild is open elsewhere');
// the player's own takeover still takes it
await d.claim(true); clearTimeout(d.leaseTimer); if (!d.leaseHeld) bad.push('a takeover did not take the lease');
// a listener that died is started again once online
const e = new Cloud({getLocal: () => null, adopt(){}, setBase(){}, pause(){}}); e.user = c.user; let relistened = 0; e.onUser = () => { relistened++; };
// (13 Nov: the browser's word on the connection is not trusted, as an app on the Home Screen often says offline when it is not;
// a dead listener is started again whatever it says, backing off while it keeps failing)
e.listenDead = true; nav.onLine = false; e.relisten(); await wait(1700); if (relistened !== 1) bad.push('a dead listener was not restarted when the browser said offline (' + relistened + ')');
e.listenDead = true; e.relisten(); await wait(1700); if (relistened !== 1) bad.push('a listener failing again was restarted at once, not after a longer wait');
nav.onLine = true; clearTimeout(e.relistenT); e.relistenN = 0; e.resume(); await wait(1700); if (relistened !== 2) bad.push('a dead listener was not restarted on resume (' + relistened + ')');
// said offline with nothing waiting to save: a resume sends one, so the light clears once the cloud takes it
{ const f = new Cloud({getLocal: () => ({seed: null, ticks: 0, baseV: 1, guild: {gold: 5}}), adopt(){}, setBase(){}, pause(){}}); f.F = F; f.db = {}; f.user = c.user; f.mode = 'google'; f.leaseRef = 'lease'; f.confirmed = true; f.leaseHeld = true; lease = null;
  let w = 0; f.writeSave = async () => { w++; }; f.status = 'OFFLINE'; f.queued = false; nav.onLine = false; f.resume(); for (let k = 0; k < 100 && (!w || f.status === 'SYNCING'); k++) await wait(20);      /* (up to 2 s for the write to land: 30 ms was too short on a loaded machine, iq-m5-327) */
  if (!w || f.status !== 'SAVED') bad.push('a light stuck on offline did not clear by itself (' + f.status + ')'); clearTimeout(f.leaseTimer); clearInterval(f.netT); }
clearTimeout(e.relistenT); clearInterval(c.netT); clearInterval(d.netT); clearInterval(e.netT);
// the cloud that could not start (its code not fetched while the connection woke) tries again by itself, and at once
// when the app comes back (13 Nov)
{ const H = {}; globalThis.window = {addEventListener(ev, f){ (H[ev] = H[ev] || []).push(f); }}; globalThis.document = {hidden: false, addEventListener(ev, f){ (H['doc:' + ev] = H['doc:' + ev] || []).push(f); }};
  const s0 = new Cloud({getLocal: () => null, adopt(){}, setBase(){}, pause(){}}); let starts = 0; s0.start = async () => { starts++; s0.retryStart(); }; s0.mode = 'error';      /* (a start that fails again asks for another try, as the real one does) */
  s0.retryStart(); await wait(5200); if (starts !== 1) bad.push('a cloud that could not start did not try again by itself after 5 s (' + starts + ')');
  for (const f of H.focus || []) f(); if (starts !== 2) bad.push('a cloud that could not start did not try again when the app came back (' + starts + ')'); clearTimeout(s0.startT); }
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'the cloud reconnects'); process.exit(bad.length ? 1 : 0);
