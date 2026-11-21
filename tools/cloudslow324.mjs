// A slow connection lands its save (iq-m5-324a, the user, 21 Nov: "The cloud did not take the last save; trying again."
// for hours). A fake Firestore uploads one write after another at a fixed rate; restarting the connection (kick) begins
// every write still on its way again from its first byte, as Firestore's write stream does. The game saves every few
// seconds; each save is the whole guild. With the old way (a new save sent behind an unanswered one after STALL.drop, the
// connection restarted at every wait that ran out) the pile grows and nothing lands; the cloud must take a save and the
// light go back to saved. Times are scaled down (a second of the real game is 10 ms here).
// Usage: node tools/cloudslow324.mjs [--old <path to an older cloud.js>]   prints "a slow connection lands its save" or FAIL
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
Object.defineProperty(globalThis, 'navigator', {value: {onLine: true}, configurable: true}); globalThis.document = {hidden: false, addEventListener(){}}; globalThis.window = {addEventListener(){}};
const old = process.argv.indexOf('--old'), url = old > 0 ? (await import('url')).pathToFileURL((await import('path')).resolve(process.argv[old + 1])).href : '../src/net/cloud.js';
const M = await import(url), { Cloud, CONFIRM, STALL } = M, S = 10/1000;      // 10 ms a second
CONFIRM.write = 20000*S; STALL.drop = 120000*S; STALL.kick = 8000*S; if (STALL.again) STALL.again = STALL.again.map(v => v*S); if (M.GAP) M.GAP.ms = 15000*S;
const wait = ms => new Promise(r => setTimeout(r, ms));
// the connection: SECS seconds to send one save; a kick restarts every write on its way
const SECS = +(process.env.SECS || 150), need = SECS*1000*S, Q = []; let kicks = 0, landed = 0;
const tick = setInterval(() => { const q = Q[0]; if (!q) return; q.done += 5; if (q.done >= need){ Q.shift(); landed++; q.ok(); } }, 5);
let n = 0; const c = new Cloud({getLocal: () => ({seed: null, ticks: 0, baseV: 1, guild: {gold: n}}), adopt(){}, setBase(){}, pause(){}});
c.user = {uid: 'u', displayName: 'Owner'}; c.mode = 'google'; c.confirmed = true; c.leaseHeld = true; c.runRef = 'run'; c.db = {};
c.F = {disableNetwork: () => { kicks++; for (const q of Q) q.done = 0; return Promise.resolve(); }, enableNetwork: () => Promise.resolve(), serverTimestamp: () => 0};
c.writeSave = () => new Promise(ok => Q.push({done: 0, ok}));
// twenty minutes of play, a save every five seconds
const until = Date.now() + 20*60*1000*S; while (Date.now() < until){ n++; c.push(); await wait(5000*S); }
await wait(need*3); clearInterval(tick); clearTimeout(c.timer); clearTimeout(c.retryT); clearTimeout(c.stallT);
const bad = []; if (!landed) bad.push(`nothing landed in twenty minutes (${Q.length} saves piled on the way, the connection restarted ${kicks} times)`);
if (Q.length > 1) bad.push(`${Q.length} saves piled up on the way (${landed} landed, ${kicks} restarts)`);
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : `a slow connection lands its save (${landed} landed, ${kicks} restarts, light ${c.status})`); process.exit(bad.length ? 1 : 0);
