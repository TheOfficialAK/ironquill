// A save sent and never answered (24 Dec, his 426 photos: sent at 08:19, still on its way at 08:26 with full signal, the
// light green in between). A fake Firestore that keeps its writes in one queue, as the real one does: a write is applied
// and answered in order; a hung line answers nothing until the network is turned off and on, and then what was waiting
// goes again from its first byte, the write whose answer was lost too. Held: on a line that was quick the hung save is
// freed in seconds, the same write sent again, never a second beside it; the cloud ends with the newest guild and never
// goes back to an older one; the light is never green with a save unanswered; a hold (lease) never answered is freed too;
// a line that was quick and turns slow still lands its save. A second of the game is 20 ms here.
// Usage: node tools/cloudwrite428.mjs (prints "a hung save is freed" or FAIL; --canary leaves it for the long waits as 426 did and must fail)
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
Object.defineProperty(globalThis, 'navigator', {value: {onLine: true}, configurable: true}); globalThis.document = {hidden: false, addEventListener(){}}; globalThis.window = {addEventListener(){}};
const { Cloud, CONFIRM, STALL, GAP, ASK, RESUME } = await import('../src/net/cloud.js'), S = 1/50, CANARY = process.argv.includes('--canary');
for (const [o, k] of [[CONFIRM, 'write'], [CONFIRM, 'slow'], [STALL, 'drop'], [STALL, 'kick'], [GAP, 'ms'], [ASK, 'wait'], [RESUME, 'again']]) o[k] *= S;
STALL.again = STALL.again.map(v => v*S); STALL.quick = STALL.quick.map(v => v*S);
const bad = [], wait = s => new Promise(r => setTimeout(r, s*1000*S)), until = async (f, s) => { const e = Date.now() + s*1000*S; while (Date.now() < e && !f()) await new Promise(r => setTimeout(r, 4)); return !!f(); };
function game(){
  const W = {secs: 1, hung: false, Q: [], cloud: [], leases: 0, kicks: 0, most: 0, green: 0, n: 0}, local = {seed: null, ticks: 0, baseV: 1, guild: {gold: 0}};
  const c = new Cloud({getLocal: () => local, adopt(){}, setBase(v){ local.baseV = v; }, pause(){}}); if (CANARY) Object.defineProperty(c, 'quick', {get: () => false});
  c.user = {uid: 'u', displayName: 'Owner'}; c.mode = 'google'; c.runRef = 'run'; c.leaseRef = 'lease'; c.db = {};
  const put = (kind, save, secs) => new Promise(ok => { W.Q.push({kind, save, need: secs, done: 0, ok}); W.most = Math.max(W.most, W.Q.filter(q => q.kind === 'run').length); });
  c.F = {disableNetwork: async () => { W.kicks++; for (const q of W.Q) q.done = 0; }, enableNetwork: async () => { if (!W.dead) W.hung = false; }, serverTimestamp: () => 0,
    getDoc: async () => ({exists: () => false}), setDoc: (r, v) => put('lease', v, .5)};
  c.writeSave = (lane, save) => put('run', JSON.parse(JSON.stringify(save)), W.secs);
  let last = Date.now();      /* (by the clock, so a busy machine sends no slower) */
  const tick = setInterval(() => { const now = Date.now(), dt = (now - last)/(1000*S); last = now; const q = W.Q[0];
    if (c.status === 'SAVED' && W.Q.some(x => x.kind === 'run')) W.green++;
    if (!q || (W.hung && W.hung !== 'answer')) return; q.done += dt; if (q.done < q.need) return;
    if (q.kind === 'run') W.cloud.push(q.save); else W.leases++;
    if (W.hung === 'answer'){ W.hung = true; return; }      /* (taken by the cloud, its answer lost) */
    W.Q.shift(); q.ok(); }, 4);
  W.play = () => { W.n++; local.guild.gold = W.n; c.push(true); }; W.done = () => { clearInterval(tick); for (const t of ['timer', 'retryT', 'stallT', 'leaseTimer']) clearTimeout(c[t]); };
  W.right = name => { const v = W.cloud.map(s => s.v), g = W.cloud.map(s => s.guild.gold);
    if (v.some((x, i) => i && x < v[i - 1]) || g.some((x, i) => i && x < g[i - 1])) bad.push(`${name}: an older save came after a newer (${v})`); if (W.most > 1) bad.push(`${name}: ${W.most} saves on their way at once`);
    if (W.cloud.some((s, i) => i && s.v === v[i - 1] && s.guild.gold !== g[i - 1])) bad.push(`${name}: one version stood for two guilds`); if (W.green) bad.push(`${name}: the light was green with a save unanswered`); };
  return {c, W, local}; }
const start = async G => { G.c.confirm(); if (!await until(() => G.W.cloud.length && G.c.status === 'SAVED', 1000)) bad.push('the first save did not land'); };
await Promise.all([
  // 1 and 2: the line hangs with a save on it, before the cloud has it, or once it has it and the answer is lost
  ...[true, 'answer'].map(async how => { const G = game(), {c, W} = G, name = how === true ? 'a hung save' : 'an answer lost'; await start(G); W.hung = how; W.play(); await until(() => W.Q.length, 1000); const t = Date.now(), n = W.cloud.length;
    for (let k = 0; k < 6; k++){ await wait(6); W.play(); }
    if (!await until(() => W.cloud.at(-1).guild.gold === W.n && c.status === 'SAVED', 40)) bad.push(`${name}: not freed (${W.kicks} restarts, light ${c.status}, ${((Date.now() - t)/(1000*S)).toFixed(0)} s)`);
    if (how === 'answer' && W.cloud.length > 1 && W.cloud[n] && W.cloud[n + 1] && W.cloud[n].v !== W.cloud[n + 1].v) bad.push(`${name}: the same save did not go again`); W.right(name); W.done(); }),
  // 3: the first reopening does not help (the line is dead a while longer): again after STALL.quick
  (async () => { const G = game(), {c, W} = G; await start(G); W.hung = true; W.dead = true; W.play(); await until(() => W.Q.length, 1000); await wait(50); W.dead = false; if (!await until(() => c.status === 'SAVED' && !W.Q.length, 60)) bad.push(`dead a while: not freed on the second try (${W.kicks} restarts)`); W.right('dead a while'); W.done(); })(),
  // 4: quick, then slow (150 s a save): the restarts give way and it lands
  (async () => { const G = game(), {c, W} = G; await start(G); W.secs = 150; W.play(); if (!await until(() => W.cloud.length > 1, 420)) bad.push(`turned slow: nothing landed in seven minutes (${W.kicks} restarts)`);
    const k = W.kicks; W.play(); await until(() => W.cloud.length > 2, 400); if (W.cloud.length < 3 || W.kicks > k) bad.push(`turned slow: the next save was restarted (${W.kicks - k}) or did not land`); W.right('turned slow'); W.done(); })(),
  // 5: the hold never answered, nothing else on its way: freed, one claim at a time, and the save waiting on it goes
  (async () => { const G = game(), {c, W} = G; W.hung = true; W.play(); c.confirm(); await wait(5); if (c.status === 'SAVED') bad.push('the hold: green before anything landed'); c.claim(); c.claim(); await wait(2); if (W.Q.length > 1) bad.push(`the hold: claimed ${W.Q.length} times at once`);
    if (!await until(() => c.leaseHeld && W.cloud.length && c.status === 'SAVED', 60)) bad.push(`the hold: never freed (${W.kicks} restarts, ${c.status})`); W.right('the hold'); W.done(); })(),
  // 6: the account listened to again while a save hangs: the light not green
  (async () => { const G = game(), {c, W} = G; await start(G); W.hung = true; W.play(); await until(() => W.Q.length, 1000); c.confirm(); await wait(3); if (c.status === 'SAVED') bad.push('listened again: green with a save unanswered'); await until(() => c.status === 'SAVED', 60); W.right('listened again'); W.done(); })()]);
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'a hung save is freed'); process.exit(bad.length ? 1 : 0);
