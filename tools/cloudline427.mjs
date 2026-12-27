// The cloud's line drops, hangs or comes back (24 Dec, the user's photos of 425: "read: unavailable" for ten minutes, the
// light red though no save was refused). A fake Firestore with a line in three states: up; 'hang' (nothing is answered) and
// 'drop' (every read refused as unavailable), and a stream that, once broken, stays broken until the network is turned off
// and on again on a line that works. Held: the game opens the line again by itself; one try at a time, spaced; never while
// hidden, at once on return; the phone's newer save goes up and an older cloud copy is never taken; a save on its way is
// never doubled; a late answer changes nothing; nobody's hold taken unread; the words say saved here only when it is.
// Usage: node tools/cloudline427.mjs (prints "a stuck line is opened again" or FAIL; --canary asks again on the same dead line as before and must fail)
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
const nav = {onLine: true}; Object.defineProperty(globalThis, 'navigator', {value: nav, configurable: true}); globalThis.document = {hidden: false, addEventListener(){}}; globalThis.window = {addEventListener(){}};
globalThis.performance = globalThis.performance || {now: () => Date.now()}; globalThis.Image = class { constructor(){ this.onload = null; } set src(v){} };
const { Cloud, CONFIRM, STALL, ASK } = await import('../src/net/cloud.js'), { OWNER_EMAIL } = await import('../src/net/firebase-config.js'), { saveState } = await import('../src/view/header.js');
const CANARY = process.argv.includes('--canary'), bad = [], wait = ms => new Promise(r => setTimeout(r, ms));
CONFIRM.wait = 80; CONFIRM.write = 400; STALL.kick = 100; ASK.wait = 100; ASK.most = 600;
const until = async (f, ms) => { for (let t = 0; t < ms && !f(); t += 10) await wait(10); return !!f(); };
async function game(cloudSave, o = {}){
  const W = {line: 'up', broken: false, run: cloudSave, lease: o.lease || null, reads: 0, busy: 0, most: 0, times: [], kicks: [], writes: [], wBusy: 0, wMost: 0, adopted: [], hung: [], pend: null, subs: {}};
  const local = {seed: null, ticks: 0, baseV: 3, know: {}, guild: {gold: 500, contracts: 9, clock: 90000}};
  localStorage.d = {}; localStorage.setItem('ironquill.uid', 'u');
  const down = () => W.line !== 'up' || W.broken; W.set = m => { W.line = m; if (m !== 'up') W.broken = m; };
  const snap = (d, m = {}) => ({metadata: {fromCache: false, hasPendingWrites: false, ...m}, exists: () => !!d, data: () => d});
  const read = async ref => { if (ref === 'run'){ W.reads++; W.times.push(Date.now()); W.busy++; W.most = Math.max(W.most, W.busy); }
    try { if (down()){ const how = W.line !== 'up' ? W.line : W.broken; if (how === 'drop') throw {code: 'unavailable'}; if (ref === 'run') setTimeout(() => { W.busy--; }, ASK.wait - 5); ref = ref === 'run' ? 'late' : ref; await new Promise(ok => W.hung.push(ok)); }      /* (a read hung is never answered until the line is opened again; past ASK.wait the game has given it up) */
      return ref === 'run' || ref === 'late' ? (W.pend ? snap(W.pend, {hasPendingWrites: true}) : snap(W.run)) : snap(W.lease); } finally { if (ref === 'run') W.busy--; } };
  let off = false;
  const c = new Cloud({getLocal: () => local, adopt(s){ W.adopted.push(s.v); }, setBase(v, seed){ local.baseV = v; }, pause(){}});
  c.F = {doc: (db, ...p) => p[p.length - 1], getDoc: read, getDocFromServer: read, serverTimestamp: () => 0, setDoc: async (r, v) => { if (down()) await new Promise(ok => W.hung.push(ok)); W.lease = v; },
    disableNetwork: async () => { off = true; W.kicks.push(document.hidden ? 'hidden' : Date.now()); }, enableNetwork: async () => { if (!off) return; off = false; if (W.line === 'up'){ W.broken = false; const H = W.hung; W.hung = []; for (const f of H) f(); if (W.go) W.go(); } },
    onSnapshot: (ref, a, b, e) => { W.subs[ref] = {fn: typeof a === 'function' ? a : b, err: e}; const mine = W.subs[ref]; setTimeout(() => { if (!down() && W.subs[ref] === mine && ref === 'run' && !W.mute) mine.fn(snap(W.run)); }, 5); return () => {}; }};
  c.db = {}; c.readSave = async d => d;
  c.writeSave = async (lane, save) => { W.wBusy++; W.wMost = Math.max(W.wMost, W.wBusy); if (down()) await new Promise(ok => { W.go = ok; }); W.go = null; W.wBusy--; W.run = save; W.writes.push(save.v); };
  if (CANARY) c.again = function(fn){ setTimeout(fn, CONFIRM.wait); };
  const u = {uid: 'u', email: OWNER_EMAIL, emailVerified: true, isAnonymous: false}; W.done = () => { c.dropAsk(); for (const t of ['leaseTimer', 'retryT', 'timer', 'stallT', 'relistenT']) clearTimeout(c[t]); };
  await c.onUser(u); if (!await until(() => c.confirmed && W.writes.length === 1, 800)) bad.push(`the first read did not land (${c.status})`);
  W.fall = async m => { W.set(m); W.mute = true; W.reads = 0; W.times = []; W.kicks = []; await c.onUser(u); };      /* (the line falls and the account's listeners begin again, as relisten does) */
  return {c, W, local, u}; }
const cloud3 = () => ({v: 3, seed: null, ticks: 0, editedBy: 'me', guild: {gold: 100, contracts: 8, clock: 80000}});
const clean = (name, W, c) => { if (W.adopted.length) bad.push(`${name}: an older cloud copy (v${W.adopted}) was taken over the phone's guild`); if (c.overlay) bad.push(`${name}: a card came up (${c.overlay.kind})`);
  if (W.most > 1) bad.push(`${name}: ${W.most} reads at once`); if (W.wMost > 1) bad.push(`${name}: ${W.wMost} saves at once`); if (W.writes.some((v, i) => i && v <= W.writes[i - 1])) bad.push(`${name}: the saves went out of order (${W.writes})`); };
// 1 and 2: the line hangs, or drops, then works again but the stream stays broken: opened again by itself, nobody touching the app
for (const how of ['hang', 'drop']){ const {c, W, local} = await game(cloud3()); await W.fall(how); await wait(700); local.guild.gold = 900; local.guild.clock = 99000; c.push(true);
  if (W.writes.length !== 1) bad.push(`${how}: a save went up before the cloud was read again`);
  const S = saveState({savedAt: 5}, c); if (!/reach the cloud; your guild is saved on this device/.test(S.problem || '')) bad.push(`${how}: the light said "${S.problem}"`); if (/did not take/.test(S.problem || '')) bad.push(`${how}: said as a save refused`);
  if (/saved on/i.test((saveState({}, c).problem || '') + saveState({}, c).where)) bad.push(`${how}: said saved here though no save landed on the device`);
  if (!/Could not save/.test(saveState({savedAt: 5, saveErr: 'Could not save on this device: its storage is full.'}, c).problem)) bad.push(`${how}: a refused save on the device was not said first`);
  const n = W.reads; W.set('up'); if (!await until(() => W.writes.length > 1 && c.status === 'SAVED', 1500)) bad.push(`${how}: the line worked again and no save went up in 1.5 s (reads ${n}, restarts ${W.kicks.length}, ${c.status})`);
  else if (W.run.guild.gold !== 900) bad.push(`${how}: the save that went up was not the newest`);
  await wait(60); clean(how, W, c); W.done(); }
// 3: out for long: the tries space out to ASK.most and stay there
{ const {c, W} = await game(cloud3()); await W.fall('drop'); await wait(2600); const g = W.times.slice(1).map((t, i) => t - W.times[i]); if (g.length > 7 || g.length < 4 || g[g.length - 1] < 550 || g[0] > 250) bad.push('out for long: the tries came ' + g.join(', ') + ' ms apart');
  // the phone says it is online again: focus, pageshow, visibility and online together ask once, at once
  W.set('up'); const n = W.reads; for (let k = 0; k < 4; k++) c.resume(true); if (!await until(() => c.confirmed, 150)) bad.push('back online: not asked at once'); if (W.reads - n > 2) bad.push(`back online: asked ${W.reads - n} times`); await wait(60); clean('back online', W, c); W.done(); }
// 4: hidden: never restarted there; on return at once
{ const {c, W} = await game(cloud3()); await W.fall('hang'); await wait(60); document.hidden = true; const k0 = W.kicks.length; await wait(700); if (W.kicks.length > k0) bad.push('hidden: the connection was restarted'); W.set('up'); document.hidden = false; c.resume(true);
  if (!await until(() => c.confirmed && c.status === 'SAVED', 250)) bad.push('hidden: not read at once on return'); clean('hidden', W, c); W.done(); }
// 5: a save on its way when the line falls: one restart, never doubled, its own copy never read as the cloud's
{ const {c, W, local} = await game(cloud3()); W.set('hang'); local.guild.gold = 700; c.push(true); await wait(20); W.pend = {...cloud3(), v: 5, guild: {gold: 700, contracts: 9, clock: 90000}}; const b0 = local.baseV; await W.fall('drop'); await wait(900);
  if (W.kicks.length > 2) bad.push(`a save on its way: the line was restarted ${W.kicks.length} times over it`); if (W.writes.length !== 1) bad.push('a save on its way: another was sent');
  if (c.confirmed || local.baseV !== b0) bad.push('a save on its way: read as the cloud\'s before it landed');
  W.pend = null; W.set('up'); c.resume(true); if (!await until(() => W.writes.length >= 2 && c.status === 'SAVED' && c.confirmed, 1500)) bad.push(`a save on its way: did not land after the return (${W.writes}, ${c.status})`); await wait(60); clean('a save on its way', W, c); W.done(); }
// 5b (447, his photo of 27 Dec: "The cloud connection dropped (already-exists)" in red, "last cloud save just now"): a
// listener dropping while saves land is no fault of a save: the light amber, no line under the date, its words on a tap;
// no save for a few minutes, the line; a save the cloud refused is never hidden by it
{ const {c, W} = await game(cloud3()), at = Date.now(), L = {mode: 'google', status: 'RETRYING', user: {email: 'x'}, landedAt: at - 5000, lastErr: {code: 'listen: already-exists', kind: 'listen', at}};
  const S = saveState({savedAt: 5}, L); if (S.problem || !/already-exists/.test(S.where) || S.col === '#8fd46a') bad.push(`a listener dropped, saves landing: "${S.problem || S.where}"`);
  const S2 = saveState({savedAt: 5}, {...L, landedAt: at - 30*60000}); if (!/connection dropped \(already-exists\)/.test(S2.problem || '')) bad.push(`a listener dropped, no save for half an hour: "${S2.problem}"`);
  if (!await until(() => W.subs.run && W.subs.run.err, 300)) bad.push('no error handler on the run lane'); else { c.lastErr = {code: 'permission-denied', kind: 'push', at}; W.subs.run.err({code: 'already-exists'}); if (!c.lastErr || c.lastErr.kind !== 'push') bad.push('a refused save was hidden by the listener dropping after it');
    c.lastErr = null; c.status = 'SAVED'; W.subs.run.err({code: 'already-exists'}); if (!c.lastErr || c.lastErr.kind !== 'listen') bad.push('a listener dropping was not noted'); } W.done(); }
// 6: listened again twice over: the older round asks no more, and its late answer changes nothing
{ const {c, W, u} = await game(cloud3()); let firsts = 0; const fr = c.firstRead.bind(c); c.firstRead = () => { firsts++; return fr(); }; await W.fall('hang'); await wait(110); await c.onUser(u); await wait(300); W.set('up'); await until(() => c.confirmed, 1500); await wait(400);
  if (firsts !== 1) bad.push(`listened again: settled ${firsts} times`); clean('listened again', W, c); W.done(); }
// 7: the hold unreadable, and another device has it: never taken, nothing written
{ const {c, W} = await game(cloud3()); await W.fall('drop'); const g = c.F.getDoc; let n = 0; c.F.getDoc = async r => { if (r === 'lease' && n++ < 2) throw {code: 'unavailable'}; return g(r); }; W.lease = {device: 'another', until: Date.now() + 60000}; W.set('up'); const w = W.writes.length;
  await until(() => c.overlay, 2500); if (!c.overlay || c.overlay.kind !== 'elsewhere' || W.lease.device !== 'another' || W.writes.length !== w) bad.push('the hold: taken from another device while it could not be read'); W.done(); }
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'a stuck line is opened again'); process.exit(bad.length ? 1 : 0);
