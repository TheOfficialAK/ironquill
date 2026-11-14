// Coming back from the background never asks which save to keep when this device is the only one playing (iq-m5-289;
// 14 Nov, the user: "whenever i load the app from background i get prompted on which save to use.. fairly often").
// Against a fake Firestore that queues writes made offline and lands them in order once back online (as the real SDK
// does with its cache in memory), with listeners that see their own pending writes and die while offline:
//   1  offline, play on into a new contract, the listener dies, the app is put away, then back online: no card, and the
//      device's save is the cloud's
//   2  the same, with the re-attached listener's first read a stale one (the server before the rest of our writes have
//      landed): no card
//   3  a write of ours that landed while the app was away, its answer never heard, then the app reloaded (iOS put it
//      away for good): no card, ours goes up
//   4  a stale snapshot, older than our base, arriving first when the listener re-attaches: no card, ours goes up
//   5  a real fork (a second device played the guild on from our base while this one played on too) still asks, and
//      the save not kept goes to run_backup
//   6  this device only sat while a second device played on: the cloud's is taken silently, ours kept in run_backup
//   7  the lease: never taking the guild from another device that holds it
// Usage: node tools/cloudresume289.mjs   (prints "coming back never asks needlessly" or FAIL)
//        node tools/cloudresume289.mjs --canary   (the same against iq-m5-288's settle: must FAIL; the policing's canary)
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
const nav = {onLine: true}; Object.defineProperty(globalThis, 'navigator', {value: nav, configurable: true});
globalThis.document = {hidden: false, addEventListener(){}}; globalThis.window = {addEventListener(){}};
const { Cloud, CONFIRM } = await import('../src/net/cloud.js');
const { pack } = await import('../src/net/cloudform.js');
const { OWNER_EMAIL } = await import('../src/net/firebase-config.js');
const CANARY = process.argv.includes('--canary');
CONFIRM.wait = 150; CONFIRM.write = 120;
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 4000) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await wait(20); };      /* (waits for an outcome, not a fixed time: a busy machine is slow) */
const head = N => N.server.run || {};
const bad = [], said = [];
const DEVICE = localStorage.getItem('ironquill.device');
const USER = {uid: 'u', email: OWNER_EMAIL, emailVerified: true, isAnonymous: false};

/* the cloud: the server's documents, the SDK's queue of this device's writes (lost when the app is killed), listeners */
function makeNet(){
  const N = {online: true, auto: true, lag: 5, server: {}, queue: [], subs: []};
  const copy = d => d == null ? null : JSON.parse(JSON.stringify(d));
  const view = ref => { let d = N.server[ref], pend = false; for (const m of N.queue) for (const [r, x] of m.ops) if (r === ref){ d = x; pend = true; } return {d, pend}; };
  const snap = (ref, fromCache, serverOnly) => { const V = serverOnly ? {d: N.server[ref], pend: false} : view(ref); return {exists: () => V.d != null, data: () => copy(V.d), metadata: {hasPendingWrites: V.pend, fromCache}}; };
  const tell = ref => { for (const s of N.subs) if (s.ref === ref && s.live) setTimeout(() => { if (s.live) s.fn(snap(ref, !N.online)); }, 0); };
  const land = (m, answer) => { N.queue.splice(N.queue.indexOf(m), 1); for (const [r, x] of m.ops) N.server[r] = x; if (answer) m.res(); for (const [r] of m.ops) tell(r); };
  let draining = false;
  N.drain = async () => { if (draining) return; draining = true; try { while (N.online && N.auto && N.queue.length){ await wait(N.lag); if (N.online && N.queue.length) land(N.queue[0], true); } } finally { draining = false; } };
  N.ack = () => { if (N.queue.length) land(N.queue[0], true); };             // the next write lands and its answer is heard
  N.landUnheard = () => { if (N.queue.length) land(N.queue[0], false); };    // it lands, the answer never reaches the device
  N.kill = () => { N.queue.length = 0; for (const s of N.subs) s.live = false; };                // the app put away for good: its queue is gone
  N.dropListeners = () => { for (const s of N.subs) if (s.live && s.err){ s.live = false; s.err({code: 'unavailable', message: 'offline'}); } };
  N.goOnline = () => { N.online = true; nav.onLine = true; N.drain(); };
  N.goOffline = () => { N.online = false; nav.onLine = false; };
  const commit = ops => new Promise(res => { const m = {ops: ops.map(([r, d]) => [r, copy(d)]), res}; N.queue.push(m); for (const [r] of ops) tell(r); N.drain(); });
  N.F = {doc: (db, ...p) => p[p.length - 1], serverTimestamp: () => 'ST', enableNetwork: async () => {},
    setDoc: (ref, d) => commit([[ref, d]]),
    writeBatch: () => { const ops = []; return {set: (r, d) => ops.push([r, d]), commit: () => commit(ops)}; },
    getDoc: async ref => { await wait(2); if (!N.online) throw {code: 'unavailable'}; return snap(ref, false); },
    getDocFromServer: async ref => { await wait(2); if (!N.online) throw {code: 'unavailable'}; return snap(ref, false, true); },
    onSnapshot: (ref, a, b, c) => { const fn = typeof a === 'function' ? a : b, err = typeof a === 'function' ? b : c, s = {ref, fn, err, live: true}; N.subs.push(s);
      setTimeout(() => { if (s.live) s.fn(snap(ref, !N.online)); }, 1); return () => { s.live = false; }; }};
  return N; }

/* iq-m5-288's settle, word for word: the canary's known-bad case */
class OldCloud extends Cloud {
  settle(R, L){
    if (!R){ this.confirm(); return; }
    const rw = R.guild && R.guild.wipe, lw = L && L.guild && L.guild.wipe;
    if (rw && rw !== lw){ if (L) this.keepAside('run_backup', L, 'device'); this.h.adopt(R); this.h.setBase(R.v, R.seed); this.confirm(); return; }
    if (!L || (!(L.baseV > 0) && (!L.guild || (!L.guild.wipe && !(L.guild.contracts > 0) && (L.guild.clock || 0) < 3600)))){ this.h.adopt(R); this.h.setBase(R.v, R.seed); this.confirm(); return; }
    if (R.seed != null && R.seed === L.seed){ if (R.ticks > L.ticks) this.h.adopt(R); this.h.setBase(R.v, R.seed); this.confirm(); return; }
    if ((L.baseV || 0) === R.v){ this.confirm(); return; }
    this.overlay = {kind: 'conflict', local: L, remote: R}; this.h.pause(true); } }

/* a device: its game (the save on the device and its base, as main.js keeps them) and its cloud */
function device(N, disk){
  const G = {disk, adopted: 0, paused: false};
  const hooks = {getLocal: () => ({seed: disk.L.seed, ticks: disk.L.ticks, at: Date.now(), speed: 1, baseV: disk.base.v, baseSeed: disk.base.seed, guild: {...disk.L.guild}}),
    adopt: s => { G.adopted++; disk.L = {seed: s.seed, ticks: s.ticks, guild: {...s.guild}}; },
    setBase: (v, seed) => { disk.base = {v, seed}; }, pause: p => { G.paused = p; }};
  const c = G.c = new (CANARY ? OldCloud : Cloud)(hooks); c.F = N.F; c.db = {}; c.A = {signOut: async () => {}}; c.backoff = 60;
  G.reads = 0; const fr = c.firstRead.bind(c); c.firstRead = async () => { G.reads++; return fr(); };      /* (each first read of the account's listeners, at launch and when they start again) */
  G.play = (o = {}) => { const g = disk.L.guild; g.clock += 600; disk.L.ticks += 120; if (o.contract){ g.contracts++; disk.L.seed = o.contract; disk.L.ticks = 0; } };
  G.send = async () => { clearTimeout(c.retryT); c.queued = true; await c.flush(); clearTimeout(c.retryT); };
  G.stop = () => { c.unsubs.forEach(f => f()); c.user = null; for (const t of ['leaseTimer', 'retryT', 'relistenT', 'timer', 'startT']) clearTimeout(c[t]); clearInterval(c.netT); };
  return G; }
const saveOf = (L, v, by) => ({seed: L.seed, ticks: L.ticks, at: Date.now() - 60000, speed: 1, guild: {...L.guild}, v, editedBy: by});
const putServer = async (N, S) => { const {head} = await pack(S); N.server.run = head; };
const freshSync = () => { localStorage.removeItem('ironquill.cloud.sync'); localStorage.removeItem('ironquill.cloud.last'); };
const runSeed = async N => (await (await import('../src/net/cloudform.js')).unpack(N.server.run, async () => null));
const check = (name, ok, why) => { if (!ok) bad.push(`${name}: ${why}`); };
/* a device that has been playing online: base 6, contract 12, its cloud in step */
async function inStep(N){
  freshSync(); const disk = {L: {seed: 12, ticks: 400, guild: {clock: 50000, contracts: 3, gold: 900}}, base: {v: 5, seed: 12}};
  await putServer(N, saveOf({seed: 12, ticks: 300, guild: {clock: 49900, contracts: 3, gold: 880}}, 5, DEVICE));
  const G = device(N, disk); await G.c.onUser(USER); await until(() => G.c.overlay || (disk.base.v === 6 && G.c.status === 'SAVED')); await wait(30);
  if (G.c.overlay || disk.base.v !== 6) bad.push(`set-up: the device did not come into step (base ${disk.base.v}, overlay ${G.c.overlay && G.c.overlay.kind})`);
  return G; }

// 1: offline, play on through a new contract, the listener dies, the app put away, back online
{ const N = makeNet(), G = await inStep(N), c = G.c;
  N.goOffline(); G.play(); await G.send(); G.play({contract: 13}); await G.send(); G.play(); await G.send();
  N.dropListeners(); document.hidden = true; await wait(400);
  document.hidden = false; N.goOnline(); c.relistenN = 0; c.resume();
  await until(() => c.overlay || (G.reads >= 2 && c.confirmed && head(N).seed === 13 && head(N).ticks === G.disk.L.ticks && G.disk.base.v === head(N).v && !c.queued && !c.flushing && !N.queue.length), 8000);      /* (and nothing more on its way) */
  const R = await runSeed(N);
  check('1 offline then back', G.reads >= 2, 'the listener never started again and read the cloud');
  check('1 offline then back', !c.overlay, 'the card asked which save to keep');
  check('1 offline then back', R.seed === 13 && R.ticks === G.disk.L.ticks, `the cloud did not take the device's save (cloud contract ${R.seed} at ${R.ticks}, device ${G.disk.L.seed} at ${G.disk.L.ticks})`);
  check('1 offline then back', G.disk.base.v === R.v, `the base (${G.disk.base.v}) is not the cloud's version (${R.v})`);
  said.push(`1 offline, new contract, back online: card ${!!c.overlay}, cloud v${R.v} contract ${R.seed}`); G.stop(); }

// 2: the re-attached listener's first read is stale: the server holds the first of our offline writes, the rest still on their way
{ const N = makeNet(), G = await inStep(N), c = G.c;
  N.goOffline(); G.play(); await G.send(); G.play({contract: 13}); await G.send();
  N.dropListeners(); clearTimeout(c.relistenT); N.auto = false; N.online = true; nav.onLine = true;
  N.ack();                                               // v7 (contract 12) lands and is heard; v8 (contract 13) still on its way
  c.listenDead = false; await c.onUser(USER); await until(() => c.confirmed || c.overlay);      // the listener sees our pending write and waits; the server is asked
  check('2 stale first read', !c.overlay, `the card asked (the server's contract 12 at v7 against the device's 13, base ${G.disk.base.v})`);
  N.auto = true; N.drain(); await until(() => head(N).seed === 13); const R = await runSeed(N);
  check('2 stale first read', R.seed === 13, `the cloud did not end with the device's contract (${R.seed})`);
  said.push(`2 stale first read: card ${!!c.overlay}, cloud v${R.v} contract ${R.seed}`); G.stop(); }

// 3: a write of ours landed while the app was away and its answer never reached it; the app reloaded
{ const N = makeNet(), G = await inStep(N), c = G.c;
  N.goOffline(); G.play(); await G.send(); G.play({contract: 13}); await G.send(); G.play(); await G.send();
  N.auto = false; N.online = true; N.landUnheard(); N.goOffline(); N.kill(); G.stop();      // v7 on the server, unheard; the app put away for good
  const disk = G.disk; N.auto = true; N.goOnline();
  const H = device(N, disk); await H.c.onUser(USER); await until(() => H.c.overlay || head(N).seed === 13); const R = await runSeed(N);
  check('3 reloaded after an unheard write', !H.c.overlay, `the card asked (the cloud's v7, contract 12, written by this device; base ${disk.base.v})`);
  check('3 reloaded after an unheard write', R.seed === 13 && R.ticks === disk.L.ticks, `the device's save did not go up (cloud contract ${R.seed})`);
  check('3 reloaded after an unheard write', !H.adopted, 'the device took its own older save from the cloud');
  said.push(`3 reloaded after an unheard write: card ${!!H.c.overlay}, cloud v${R.v} contract ${R.seed}`); H.stop(); }

// 4: a stale snapshot, older than the base, arriving first when the listener re-attaches
{ const N = makeNet(), G = await inStep(N), c = G.c;
  G.play({contract: 13}); await G.send(); await wait(50);           // base 7, contract 13, in step
  const stale = (await pack(saveOf({seed: 12, ticks: 300, guild: {clock: 49900, contracts: 3}}, 5, DEVICE))).head;
  const live = N.server.run; N.server.run = stale; c.listenDead = false; await c.onUser(USER); await wait(20); if (N.server.run === stale) N.server.run = live;   /* (the stale answer is the first one heard) */
  await until(() => c.overlay || (head(N).v > 7 && head(N).seed === 13)); const R = await runSeed(N);
  check('4 stale snapshot first', !c.overlay, `the card asked (a v5 snapshot against base ${G.disk.base.v})`);
  check('4 stale snapshot first', R.seed === 13 && R.v > 7, `the device's save did not go up (cloud v${R.v} contract ${R.seed})`);
  said.push(`4 stale snapshot first: card ${!!c.overlay}, cloud v${R.v} contract ${R.seed}`); G.stop(); }

// 5: a real fork: a second device played on from our base, and so did this one
{ const N = makeNet(), G = await inStep(N), c = G.c;
  N.goOffline(); G.play({contract: 13}); await G.send(); N.kill(); G.stop();
  N.goOnline(); await putServer(N, saveOf({seed: 20, ticks: 50, guild: {clock: 52000, contracts: 5, gold: 1500}}, 7, 'another-device'));
  const H = device(N, G.disk); await H.c.onUser(USER); await until(() => H.c.overlay);
  check('5 a real fork', H.c.overlay && H.c.overlay.kind === 'conflict', 'a real fork did not ask which save to keep');
  const asked = !!(H.c.overlay && H.c.overlay.kind === 'conflict');
  if (H.c.overlay){ await H.c.resolve('local'); await until(() => N.server.run_backup && head(N).seed === 13);
    const B = N.server.run_backup ? await (await import('../src/net/cloudform.js')).unpack(N.server.run_backup, async () => null) : null, R = await runSeed(N);
    check('5 a real fork', B && B.seed === 20, 'the cloud\'s save the player did not keep was not kept in run_backup');
    check('5 a real fork', R.seed === 13, 'the save the player kept did not go up'); }
  said.push(`5 a real fork: card ${asked}, kept the device's, the other's in run_backup`); H.stop(); }

// 6: this device only sat (no contract begun or settled) while a second device played on from its base
{ const N = makeNet(), G = await inStep(N); G.play(); N.kill(); G.stop();
  await putServer(N, saveOf({seed: 20, ticks: 50, guild: {clock: 56000, contracts: 4, gold: 1500}}, 7, 'another-device'));
  const H = device(N, G.disk); await H.c.onUser(USER); await until(() => H.c.overlay || (H.adopted && N.server.run_backup));
  const B = N.server.run_backup ? await (await import('../src/net/cloudform.js')).unpack(N.server.run_backup, async () => null) : null;
  check('6 sat idle', !H.c.overlay, 'the card asked although this device had only sat while the other played on');
  check('6 sat idle', H.adopted === 1 && G.disk.L.seed === 20, 'the other device\'s save was not taken');
  check('6 sat idle', B && B.seed === 12, 'this device\'s save was not kept in run_backup');
  said.push(`6 sat idle: card ${!!H.c.overlay}, took the other's ${H.adopted === 1}`); H.stop(); }

// 7: the lease: another device holds the guild: this one never takes it, nor writes over its save
{ const N = makeNet(), G = await inStep(N); G.play({contract: 13}); N.kill(); G.stop();
  N.server.lease = {device: 'another-device', until: Date.now() + 60000}; const before = N.server.run;
  const H = device(N, G.disk); await H.c.onUser(USER); await until(() => H.c.overlay); await wait(100);
  check('7 the lease', H.c.overlay && H.c.overlay.kind === 'elsewhere', 'the guild open on another device was not said');
  check('7 the lease', N.server.lease.device === 'another-device' && N.server.run === before, 'this device took the lease or wrote over the other\'s save');
  H.c.overlay = null; H.c.confirmed = true; await H.c.claim(); clearTimeout(H.c.leaseTimer);
  check('7 the lease', N.server.lease.device === 'another-device', 'a claim tried again took the guild from another device');
  said.push(`7 the lease: ${H.c.overlay ? H.c.overlay.kind : 'none'}`); H.stop(); }

for (const s of said) console.log(s);
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'coming back never asks needlessly'); process.exit(bad.length ? 1 : 0);
