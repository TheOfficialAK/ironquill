// The saves kept safe (412; an outside review of build 411, 20 Dec: four ways a save could be lost or rewound). Each part
// runs the game's own code against fakes, with the failure forced:
//   A  RUN IT HERE (net/cloud.js takeOver) when the cloud's copy cannot be read, is only the device's own copy, or the
//      account changes while it is read: nothing is adopted, the base stays, the game stays paused, no claim and no
//      upload; the card stays up and a second press reads again; two presses read once
//   B  the two-saves card (net/cloud.js resolve) when the save not chosen cannot be kept as the backup: nothing is
//      adopted, the card stays, the game stays paused, no claim and no upload; two presses write one backup; a cloud
//      save that moved on meanwhile is asked about again
//   C  a contract picked up from its save (sim/save.js, main.js): never handed over short of its saved tick, whatever the
//      time it takes (the old six seconds cut a real day-3 save short in node); replayed a slice at a time to the very
//      same state as in one go; a replay that stops moving is ended as a problem; the cloud's upload held while one is
//      under way, and main.js wired to all of it
//   1  the local save (main.js saveGuild and save, sim/localpair.js): a write that fails is said (saveErr) and does not
//      count as a save (savedAt); the guild and its contract written as one pair, the contract first, the old one put
//      back when the guild cannot be written, and a pair found mismatched at launch read with the contract that matches
//   4  coming back to the app (main.js's visibilitychange): an older return whose clock read lands late changes nothing
//      (the newer departure kept, no time away begun while hidden, none counted twice)
// Usage: node tools/savesafe412.mjs [--only=A|B|C|1|4]   prints "the saves are kept safe (412)" or FAIL and the faults
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
Object.defineProperty(globalThis, 'navigator', {value: {onLine: true}, configurable: true}); globalThis.document = globalThis.document || {hidden: false, addEventListener(){}}; globalThis.window = globalThis.window || {addEventListener(){}};
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
const bad = [], fault = (part, t) => bad.push(`${part}: ${t}`), tick = () => new Promise(r => setImmediate(r));
const deferred = () => { let ok, no; const p = new Promise((a, b) => { ok = a; no = b; }); return {p, ok, no}; };
const MAIN = fs.readFileSync(path.join(ROOT, 'src/main.js'), 'utf8');

/* a block of source from its opening brace to the brace that closes it (strings, templates and comments skipped) */
function block(src, open){ let d = 0, i = open; const n = src.length;
  while (i < n){ const c = src[i];
    if (c === '/' && src[i + 1] === '/'){ while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*'){ i = src.indexOf('*/', i + 2) + 2; continue; }
    if (c === '"' || c === "'" || c === '`'){ const q = c; i++; while (i < n && src[i] !== q){ if (src[i] === '\\') i++; i++; } i++; continue; }
    if (c === '{') d++; else if (c === '}'){ d--; if (!d) return src.slice(open, i + 1); }
    i++; }
  return null; }
/* a top-level function of main.js, whole, or null */
function fnOf(name){ const m = new RegExp(`\\n(?:async )?function ${name}\\([^)]*\\)\\s*\\{`).exec(MAIN); if (!m) return null; const at = m.index + m[0].length - 1; return MAIN.slice(m.index + 1, at) + block(MAIN, at); }

/* ---------------------------------------------------------------- A and B: the cloud's two cards */
async function cloudCards(){
  const { Cloud } = await import('../src/net/cloud.js');
  const mk = () => { const calls = [], c = new Cloud({getLocal: () => ({seed: 1, ticks: 10, baseV: 5, guild: {clock: 1}}), adopt: s => calls.push('adopt v' + s.v), setBase: v => calls.push('base v' + v), pause: p => calls.push('pause ' + p)});
    c.user = {uid: 'u', email: 'o'}; c.mode = 'google'; c.runRef = 'run'; c.leaseRef = 'lease';
    c.confirm = () => calls.push('confirm'); c.claim = () => calls.push('claim'); c.flush = () => calls.push('flush'); c.readSave = async d => d;
    return {c, calls}; };
  const snap = (data, fromCache) => ({exists: () => !!data, data: () => data, metadata: {fromCache: !!fromCache}});
  const moved = calls => calls.filter(x => /^(adopt|base|pause false|confirm|claim|flush)/.test(x));
  // A1: the read refused
  { const {c, calls} = mk(); c.remote = {v: 2, seed: 4}; c.overlay = {kind: 'elsewhere'}; let reads = 0;
    c.F = {getDoc: () => { reads++; return Promise.reject({code: 'unavailable', message: 'offline'}); }};
    let threw = null; try { await c.takeOver(); } catch (e){ threw = e; }
    if (threw) fault('A', `takeOver threw on a failed read (${threw.message || threw.code})`);
    if (moved(calls).length) fault('A', `a failed read of the cloud still went on with the takeover: ${moved(calls).join(', ')} (the older save in memory adopted, the guild claimed and uploaded)`);
    if (!c.overlay || c.overlay.kind !== 'elsewhere') fault('A', 'a failed read took the RUN IT HERE card away: the player cannot press it again');
    if (!c.lastErr || c.lastErr.kind !== 'read') fault('A', 'a failed read of the cloud was not said on the save light (lastErr kind read)');
    // pressed again with the cloud back: the newest save is taken
    c.F = {getDoc: () => { reads++; return Promise.resolve(snap({v: 3, seed: 9})); }}; calls.length = 0; await c.takeOver();
    if (!calls.includes('adopt v3') || !calls.includes('confirm') || !calls.includes('pause false') || c.overlay) fault('A', `pressed again once the cloud answered, the takeover did not go through: ${calls.join(', ') || 'nothing'}`); }
  // A2: only the device's own copy could be read (offline): not fresh, never adopted
  { const {c, calls} = mk(); c.remote = {v: 2}; c.overlay = {kind: 'elsewhere'}; c.F = {getDoc: () => Promise.resolve(snap({v: 2, seed: 4}, true))};
    await c.takeOver(); if (moved(calls).length) fault('A', `a read served from the device's own cache was taken as the cloud's: ${moved(calls).join(', ')}`); }
  // A3: the account changed while the read was on its way: the late answer changes nothing
  { const {c, calls} = mk(); c.remote = {v: 2}; c.overlay = {kind: 'elsewhere'}; const D = deferred(); c.F = {getDoc: () => D.p};
    const P = c.takeOver(); await tick(); c.user = {uid: 'other'}; D.ok(snap({v: 5, seed: 1})); await P;
    if (moved(calls).length) fault('A', `a read that came back after the account changed was still adopted: ${moved(calls).join(', ')}`); }
  // A4: two presses while the read is on its way: one read
  { const {c, calls} = mk(); c.remote = null; c.overlay = {kind: 'elsewhere'}; const D = deferred(); let reads = 0; c.F = {getDoc: () => { reads++; return D.p; }};
    const P1 = c.takeOver(), P2 = c.takeOver(); await tick(); D.ok(snap({v: 6, seed: 2})); await Promise.all([P1, P2]);
    if (reads !== 1) fault('A', `two presses of RUN IT HERE read the cloud ${reads} times`); if (calls.filter(x => x === 'confirm').length !== 1) fault('A', `two presses confirmed ${calls.filter(x => x === 'confirm').length} times`); }

  // B: the backup of the save not chosen
  for (const which of ['cloud', 'local']){
    const {c, calls} = mk(), L = {v: 5, seed: 1, ticks: 100, guild: {clock: 9, contracts: 3}}, R = {v: 7, seed: 2, ticks: 50, guild: {clock: 8, contracts: 4}};
    c.overlay = {kind: 'conflict', local: L, remote: R}; c.remote = R; let writes = 0;
    c.writeSave = () => { writes++; return Promise.reject({code: 'unavailable', message: 'offline'}); };
    let threw = null; try { await c.resolve(which); } catch (e){ threw = e; }
    if (threw) fault('B', `resolve('${which}') threw when the backup failed`);
    if (moved(calls).length) fault('B', `KEEP ${which === 'cloud' ? 'CLOUD' : 'THIS DEVICE'} went on though the other save could not be kept as the backup: ${moved(calls).join(', ')}`);
    if (!c.overlay || c.overlay.kind !== 'conflict') fault('B', `a failed backup took the two-saves card away (${which}): the other save would be lost`);
    if (!c.lastErr) fault('B', 'a failed backup was not said on the save light');
    // two presses while the backup is on its way: one backup, one adoption
    const D = deferred(); writes = 0; calls.length = 0; c.writeSave = () => { writes++; return D.p; };
    const P1 = c.resolve(which), P2 = c.resolve(which); await tick(); D.ok({}); await Promise.all([P1, P2]);
    if (writes !== 1) fault('B', `two presses wrote the backup ${writes} times (${which})`);
    if (calls.filter(x => x === 'confirm').length !== 1 || c.overlay) fault('B', `the backup landed but the choice was not carried out once (${which}): ${calls.join(', ')}`);
    if (which === 'cloud' && !calls.includes('adopt v7')) fault('B', 'KEEP CLOUD did not take the cloud\'s save once the backup landed');
    if (which === 'local' && calls.some(x => /^adopt/.test(x))) fault('B', 'KEEP THIS DEVICE adopted the cloud\'s save'); }
  // B3: the cloud's save moved on while the backup was written: asked again, nothing taken
  { const {c, calls} = mk(), L = {v: 5, seed: 1}, R = {v: 7, seed: 2}, R2 = {v: 8, seed: 3}; c.overlay = {kind: 'conflict', local: L, remote: R}; c.remote = R; const D = deferred(); c.writeSave = () => D.p;
    const P = c.resolve('local'); await tick(); c.remote = R2; D.ok({}); await P;
    if (moved(calls).length || !c.overlay || c.overlay.remote !== R2) fault('B', `the cloud moved on to v8 while the backup was written, and the choice made about v7 went on: ${moved(calls).join(', ') || 'the card not shown again with v8'}`); }

  // C (the cloud's side): nothing uploaded while a contract is being picked up
  { const c = new Cloud({getLocal: () => ({seed: 1, ticks: 0, baseV: 1}), adopt(){}, setBase(){}, pause(){}, busy: () => true}); let writes = 0;
    c.user = {uid: 'u'}; c.mode = 'google'; c.confirmed = true; c.leaseHeld = true; c.writeSave = () => { writes++; return Promise.resolve({}); };
    c.queued = true; await c.flush(); await tick(); clearTimeout(c.retryT); clearTimeout(c.timer);
    if (writes) fault('C', 'the cloud uploaded the save while a contract was still being picked up (the hook busy() not heeded): a contract part replayed, or none, would reach the cloud');
    if (!c.queued) fault('C', 'the save asked for while a contract was being picked up was dropped, not kept for after'); }
}

/* ---------------------------------------------------------------- C: a contract picked up whole */
async function restoreWhole(){
  const SV = await import('../src/sim/save.js'), RUN = await import('../src/sim/run.js');
  const fixture = f => JSON.parse(JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(ROOT, 'tools/savecorpus/iq-m5-290', f + '.json.br')))).keys['ironquill.m1.run']);
  const ctx = s => ({heard: [], know: s.know || {}, growth: s.growth || {}});
  const dig = r => r ? JSON.stringify({t: r.tick, res: r.result ? [r.result.won, r.result.state] : null, h: (r.heroes || []).map(h => [h.name, Math.round((h.hp || 0)*1e3), Math.round((h.x || 0)*1e3), Math.round((h.y || 0)*1e3)]),
    f: (r.foes || []).map(q => [q.id, Math.round((q.hp || 0)*1e3), !!q.alive, Math.round((q.x || 0)*1e3), Math.round((q.y || 0)*1e3)]), log: (r.log || []).length}) : 'none';
  // C1: resumeRun with no time left: never a contract short of its tick handed back as if whole
  { const s = fixture('contract'), R = SV.resumeRun(s, ctx(s), o => RUN.newRun(o), r => RUN.step(r), 0);
    if (R.run && R.run.tick < s.ticks && !R.run.result && !R.problem) fault('C', `resumeRun handed back the contract at tick ${R.run.tick} of ${s.ticks} as if picked up whole (its time budget ran out): the save rewound`); }
  if (typeof SV.replayBegin !== 'function' || typeof SV.replaySlice !== 'function' || typeof SV.replayAll !== 'function'){ fault('C', 'sim/save.js has no resumable replay (replayBegin, replaySlice, replayAll)'); return; }
  // C2: a slice at a time, the clock running fast (10 ms a reading, 25 ms slices), against one go: the very same contract
  for (const [f, cut] of [['contract', null], ['day3', 2500]]){
    const s1 = fixture(f), s2 = fixture(f); if (cut){ s1.ticks = cut; s2.ticks = cut; }
    const whole = SV.resumeRun(s1, ctx(s1), o => RUN.newRun(o), r => RUN.step(r));
    let clock = 0, slices = 0; const J = await SV.replayAll(SV.replayBegin(s2, ctx(s2), o => RUN.newRun(o)), r => RUN.step(r), {now: () => (clock += 10), ms: 25, pause: () => tick(), onSlice: () => slices++});
    if (!J.done || J.problem) fault('C', `${f}: the sliced replay did not finish (${J.problem || 'not done'})`);
    else if (!J.run || (J.run.tick < s2.ticks && !J.run.result)) fault('C', `${f}: the sliced replay ended at tick ${J.run && J.run.tick} of ${s2.ticks}`);
    else if (dig(J.run) !== dig(whole.run)) fault('C', `${f}: the contract replayed in ${slices} slices differs from the one replayed in one go`);
    if (slices < 5) fault('C', `${f}: the replay was not sliced (${slices} slices)`); }
  // C3: a replay that stops moving is ended as a problem, never handed over and never a hang
  { const s = fixture('contract'); let steps = 0; const J = await SV.replayAll(SV.replayBegin(s, ctx(s), o => RUN.newRun(o)), r => { steps++; }, {now: (() => { let t = 0; return () => (t += 10); })(), ms: 25, pause: () => tick()});
    if (!J.done || !J.problem || J.run) fault('C', `a replay that made no progress was not ended as a problem (done ${J.done}, problem ${J.problem}, run ${!!J.run})`); if (steps > 50) fault('C', `a replay that made no progress took ${steps} steps to be stopped`); }
  // C4: a replay that is no longer wanted (the guild changed under it) stops and hands nothing over
  { const s = fixture('contract'); let n = 0; const J = await SV.replayAll(SV.replayBegin(s, ctx(s), o => RUN.newRun(o)), r => RUN.step(r), {now: (() => { let t = 0; return () => (t += 10); })(), ms: 25, pause: () => tick(), still: () => ++n < 4});
    if (J.run || !J.cancelled) fault('C', 'a replay that was no longer wanted still handed a contract over'); }
  // C6 (458): a contract that is over is never played again at launch (minutes of it after a long one), and one still being
  // fought always is
  if (typeof SV.spentRun !== 'function') fault('C', 'sim/save.js does not say when a saved contract is over (spentRun): the launch plays it all again');
  else { const s = fixture('contract'), g = (phase, seed, more) => ({realm: {trip: Object.assign({phase, seed}, more)}});
    for (const [what, G, want] of [['being fought', g('delve', s.seed), false], ['over, the Company in camp', g('home', s.seed), true], ['over, the Company on the road', g('out', s.seed), true], ['over, another begun', g('delve', s.seed + 1), true], ['an epic\'s deep', g('epic', s.seed, {epicDeep: 1}), false]])
      if (SV.spentRun(G, s) !== want) fault('C', `a contract ${what} is ${want ? 'played again at launch' : 'let go at launch'}`);
    for (const f of ['replaySlices', 'replay']) if (!/spentRun\(guild, s\)/.test(fnOf(f) || '')) fault('C', `main.js ${f} plays a contract that is over again before the game opens`); }
  // C5: main.js wired to it: no time budget, no replay on the spot for the cloud's save, nothing saved, uploaded, settled or
  // counted as time away until the replay is done
  const rs = fnOf('replaySlices') || '';
  if (/work < 6000|budgetMs|resumeRun\(/.test(rs) || !/replayAll\(/.test(rs)) fault('C', 'main.js replaySlices still cuts the replay at a time budget (or does not use replayAll)');
  if (/\bresumeRun\(/.test(MAIN)) fault('C', 'main.js still replays a contract in one go (resumeRun): the cloud\'s save can hold the screen for seconds and be cut short');
  const rp = fnOf('replay') || '';
  if (!/replayAll\(/.test(rp) || !/restoring\s*=/.test(rp)) fault('C', 'main.js replay (the cloud\'s save) is not replayed a slice at a time with the game marked as restoring');
  const ad = (MAIN.match(/\n\s*adopt: s => \{[\s\S]*?\n\s*setBase:/) || [''])[0];
  if (/\breplay\(s\);\s*if \(run && run\.result\) settleRun\(\)/.test(ad) || !/replay\(s, /.test(ad)) fault('C', 'main.js adopt settles the contract and begins time away before its replay is done');
  if (!/busy: \(\) => !!restoring/.test(MAIN)) fault('C', 'main.js does not hold the cloud\'s upload while a contract is being picked up (busy)');
  const sl = fnOf('storeLocal') || ''; if (!/if \(restoring\) return/.test(sl)) fault('C', 'main.js saves on this device while a contract is still being picked up');
  const ht = fnOf('hallTime') || ''; if (!/if \(paused \|\| restoring \|\|/.test(ht)) fault('C', 'the realm\'s clock runs on while a contract is still being picked up');
}

/* ---------------------------------------------------------------- 1: the local save */
async function localSave(){
  let LP = null; try { LP = await import('../src/sim/localpair.js'); } catch (e){ fault('1', 'there is no sim/localpair.js (the guild and its contract written as one pair)'); }
  const src = ['saveGuild', 'storeLocal', 'save'].map(fnOf).filter(Boolean).join('\n');
  const mkStore = (fail, d0) => { const d = Object.assign({}, d0), w = []; return {d, w, getItem: k => d[k] ?? null, setItem(k, v){ if (fail && fail(k)) throw new Error('QuotaExceededError'); w.push(k); d[k] = String(v); }, removeItem(k){ delete d[k]; }}; };
  const harness = (store, guild) => { const env = {localStorage: store, guild, hud: {saveErr: null, savedAt: 123}, trimSave(){}, stampS: () => 1, keepLast(){}, startSummary: () => ({}), lastOk: false, lastForce: false, swapping: false, paused: false, restoring: null, TRIAL: {on: false},
      snapshot: () => ({seed: 7, ticks: 99, baseV: 1}), localSnap: () => JSON.stringify({seed: 7, ticks: 99, baseV: 1}), SAVE: 'ironquill.m1.run', HEARD: 'ironquill.heard', saveHeard(){}, cloud: {pushed: 0, push(){ this.pushed++; }}, window: {}, performance: {now: () => 5000},
      writePair: LP && LP.writePair, writeGuild: LP && LP.writeGuild};
    const f = new Function(...Object.keys(env), `${src}\nreturn {saveGuild, save, get hud(){ return hud; }, get cloud(){ return cloud; }};`); return f(...Object.values(env)); };
  const old = {'ironquill.guild': JSON.stringify({name: 'old', clock: 1}), 'ironquill.m1.run': JSON.stringify({seed: 7, ticks: 50})};
  // 1a: the contract's write refused
  { const S = mkStore(k => k === 'ironquill.m1.run', old), H = harness(S, {name: 'new', clock: 2}); H.save();
    if (!H.hud.saveErr) fault('1', 'a save whose contract could not be written left the save light green (saveErr not set)');
    if (H.hud.savedAt !== 123) fault('1', 'a failed save still counted as a save (savedAt moved on)');
    if (S.d['ironquill.guild'] !== old['ironquill.guild']) fault('1', 'the contract could not be written, yet the guild was: the pair no longer matches');
    if (!H.cloud.pushed) fault('1', 'a save this device could not keep was not sent to the cloud either'); }
  // 1b: the guild's write refused
  { const S = mkStore(k => k === 'ironquill.guild', old), H = harness(S, {name: 'new', clock: 2}); H.save();
    if (!H.hud.saveErr) fault('1', 'a save whose guild could not be written left the save light green (saveErr not set)');
    if (H.hud.savedAt !== 123) fault('1', 'a failed guild write still counted as a save (savedAt moved on)');
    if (S.d['ironquill.m1.run'] !== old['ironquill.m1.run']) fault('1', 'the guild could not be written, yet the contract was: a new contract beside the old guild'); }
  // 1c: the guild alone (saveGuild) refused: said, not counted
  { const S = mkStore(k => k === 'ironquill.guild', old), H = harness(S, {name: 'new', clock: 2}); H.saveGuild();
    if (!H.hud.saveErr || H.hud.savedAt !== 123) fault('1', 'saveGuild\'s failure was not said or still counted as a save'); }
  // 1d: a good save: both written, each once, and matching
  { const S = mkStore(null, old), g = {name: 'new', clock: 2}, H = harness(S, g); H.save();
    const nG = S.w.filter(k => k === 'ironquill.guild').length, nR = S.w.filter(k => k === 'ironquill.m1.run').length;
    if (nG !== 1 || nR !== 1) fault('1', `one save wrote the guild ${nG} times and the contract ${nR} times`);
    if (H.hud.saveErr || H.hud.savedAt === 123) fault('1', 'a good save was not said as one');
    if (LP){ const G = JSON.parse(S.d['ironquill.guild']), R = JSON.parse(S.d['ironquill.m1.run']); if (G.pairGen == null || G.pairGen !== R.pairGen) fault('1', 'the guild and its contract were not stamped as one pair'); } }
  if (LP){
    // 1e: the guild refused and the contract could not be put back either: at launch the contract that matches is read
    const g = {name: 'g', pairGen: 11}, oldRun = JSON.stringify({seed: 7, ticks: 50, pairGen: 11});
    const S = mkStore(k => k === 'ironquill.guild' || (k === 'ironquill.m1.run' && S.d['ironquill.m1.run'] && JSON.parse(S.d['ironquill.m1.run']).pairGen !== 11), {'ironquill.guild': JSON.stringify(g), 'ironquill.m1.run': oldRun});
    let tries = 0; S.setItem = function(k, v){ if (k === 'ironquill.guild') throw new Error('quota'); if (k === 'ironquill.m1.run' && tries++ > 0) throw new Error('quota'); this.w.push(k); this.d[k] = String(v); };
    const r = LP.writePair(S, Object.assign({}, g, {name: 'g2'}), {seed: 7, ticks: 90});
    if (r.ok) fault('1', 'writePair said ok when the guild could not be written');
    const P = LP.pickRun(11, S.d['ironquill.m1.run'], S.d['ironquill.m1.run.prev']);
    if (!P || JSON.parse(P.raw).ticks !== 50) fault('1', `a mismatched pair at launch was not read with the contract that matches its guild (${P && P.raw})`);
    // legacy saves (no stamp): read as before
    const Q = LP.pickRun(undefined, JSON.stringify({seed: 3, ticks: 9}), null); if (!Q || JSON.parse(Q.raw).ticks !== 9) fault('1', 'a save from before the pair stamp is not read as it was');
    const Q2 = LP.pickRun(5, JSON.stringify({seed: 3, ticks: 9}), null); if (!Q2 || JSON.parse(Q2.raw).ticks !== 9) fault('1', 'a contract with no stamp beside a stamped guild is not read as it was'); }
  // 1f: no caller writes the guild twice (save() already writes it)
  const dup = (MAIN.match(/saveGuild\(\);\s*save\(\)/g) || []).length; if (dup) fault('1', `${dup} callers still run saveGuild() then save(), writing the guild twice`);
  if (/setItem\(SAVE, localSnap\(\)\); \} catch \(e\) \{\}/.test(MAIN)) fault('1', 'a contract write\'s failure is still swallowed (an empty catch) in main.js');
  if (!/function saveGuild\(\)\{ if \(swapping\) return;/.test(MAIN) || !/function save\(\)\{ if \(paused \|\| swapping\) return;/.test(MAIN)) fault('1', 'saveGuild or save no longer wait for a swap of the two saves');
}

/* ---------------------------------------------------------------- 4: coming back to the app */
async function comingBack(){
  const at = MAIN.search(/document\.addEventListener\('visibilitychange', async \(\) => \{[^\n]*?if \(document\.hidden\)\{ lastForce/);
  if (at < 0){ fault('4', 'main.js\'s visibilitychange handler for coming back was not found'); return; }
  const open = MAIN.indexOf('async () =>', at), body = MAIN.slice(open, MAIN.indexOf('{', open)) + block(MAIN, MAIN.indexOf('{', open));
  const run = order => { let now = 1000; const reads = [], log = [], doc = {hidden: false};
    const env = {document: doc, lastForce: false, guild: {leftAt: null, leftAtS: null, at: 0}, stampS: () => now, noteReplay(){}, save: () => log.push('save'), cloud: {push(){}}, memTrim(){}, MEM_GPU: {}, GL: {}, gpuSleep(){}, paused: false, last: 0, performance: {now: () => now},
      readServerClock: () => { const D = deferred(); reads.push(D); return D.p; }, awayFrom: (l) => (now - l)/1000, START_TUNE: {resume: 600}, START: {on: false}, startSummary: () => ({}), console, Date: {now: () => now}, lifeGen: 0, restoring: null, healSoon(){}, backAt: 0, backGen: 0};
    const f = new Function(...Object.keys(env), `let catchUp = null; const log = arguments[arguments.length - 1];
      const beginAway = s => { log.push('away ' + Math.round(s) + (document.hidden ? ' (hidden)' : '')); if (s >= 30) catchUp = {s}; };
      const openStart = () => log.push('start page' + (document.hidden ? ' (hidden)' : ''));
      return (${body});`);
    const h = f(...Object.values(env), log), G = env.guild;
    return {h, G, log, doc, reads, set: t => { now = t; }}; };
  // 4a: hide, show (its clock read late), hide again, its read lands while hidden, then show again
  { const T = run(); T.set(1000); T.doc.hidden = true; await T.h(); T.set(100000); T.doc.hidden = false; const pA = T.h(); await tick();
    T.set(101000); T.doc.hidden = true; await T.h(); const left2 = T.G.leftAt;
    T.set(150000); T.reads[0].ok(null); await pA;
    if (T.G.leftAt !== left2) fault('4', `an older return whose clock read landed after the app was put away again cleared the newer departure (leftAt ${left2} -> ${T.G.leftAt})`);
    if (T.log.some(x => /hidden/.test(x))) fault('4', `time away was begun or the start page opened while the app was hidden: ${T.log.join(', ')}`);
    T.set(500000); T.doc.hidden = false; const pB = T.h(); await tick(); T.reads[1].ok(null); await pB;
    const aw = T.log.filter(x => /^away/.test(x)); if (aw.length !== 1 || aw[0] !== 'away 399') fault('4', `coming back counted time away as ${aw.join(', ') || 'nothing'} (want once, 399 s from the last departure)`); }
  // 4b: two returns, their clock reads landing in reverse order: only the newest counts
  { const T = run(); T.set(1000); T.doc.hidden = true; await T.h(); T.set(100000); T.doc.hidden = false; const pA = T.h(); await tick();
    T.set(101000); T.doc.hidden = true; await T.h(); T.set(500000); T.doc.hidden = false; const pB = T.h(); await tick();
    T.reads[1].ok(null); await pB; T.reads[0].ok(null); await pA;
    const aw = T.log.filter(x => /^away/.test(x)), st = T.log.filter(x => /^start/.test(x));
    if (aw.length !== 1 || aw[0] !== 'away 399') fault('4', `two returns whose clock reads landed in reverse order counted time away as ${aw.join(', ') || 'nothing'} (want once, 399 s)`);
    if (st.length > 1) fault('4', `the start page was opened ${st.length} times by one return`); if (T.G.leftAt != null) fault('4', 'the departure was left set after the newest return counted it'); }
  // 4c: one plain return still counts its time away
  { const T = run(); T.set(1000); T.doc.hidden = true; await T.h(); T.set(61000); T.doc.hidden = false; const p = T.h(); await tick(); T.reads[0].ok(null); await p;
    if (!T.log.includes('away 60') || T.G.leftAt != null) fault('4', `a plain return did not count its minute away: ${T.log.join(', ')}`); }
}

if (!ONLY || ONLY === 'A' || ONLY === 'B' || ONLY === 'C') await cloudCards().catch(e => fault('A/B', 'threw: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' / ')));
if (!ONLY || ONLY === 'C') await restoreWhole().catch(e => fault('C', 'threw: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' / ')));
if (!ONLY || ONLY === '1') await localSave().catch(e => fault('1', 'threw: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' / ')));
if (!ONLY || ONLY === '4') await comingBack().catch(e => fault('4', 'threw: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' / ')));
const shown = ONLY ? bad.filter(b => b.startsWith(ONLY) || (ONLY !== 'C' && b.startsWith('A/B'))) : bad;
console.log(shown.length ? 'FAIL\n' + shown.join('\n') : 'the saves are kept safe (412)'); process.exit(shown.length ? 1 : 0);
