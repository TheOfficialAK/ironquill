// A stalled cloud connection never piles saves up (iq-m5-292, the user, 15 Nov: "saving still wonky and unreliable", the
// light at "deadline-exceeded" again and again): an unanswered save stays the only one on its way, the connection is
// restarted, and the newest save goes the moment the stalled one lands. Usage: node tools/cloudstall292.mjs
// (prints "a stalled connection never piles saves up" or FAIL; --canary sends a second save behind the first and must fail)
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
Object.defineProperty(globalThis, 'navigator', {value: {onLine: true}, configurable: true}); globalThis.document = {hidden: false, addEventListener(){}}; globalThis.window = {addEventListener(){}};
globalThis.performance = globalThis.performance || {now: () => Date.now()}; globalThis.Image = class { constructor(){ this.onload = null; } set src(v){} };
const { Cloud, CONFIRM, STALL } = await import('../src/net/cloud.js');
const CANARY = process.argv.includes('--canary');
CONFIRM.write = 300; STALL.drop = 100000;      /* (iq-m5-324a: 60 ms let a busy machine time the pack out before the write was made) */ const bad = [], wait = ms => new Promise(r => setTimeout(r, ms));
let n = 0; const c = new Cloud({getLocal: () => ({seed: null, ticks: 0, baseV: 1, guild: {gold: 5 + n}}), adopt(){}, setBase(){}, pause(){}});
c.user = {uid: 'u', displayName: 'Owner'}; c.mode = 'google'; c.confirmed = true; c.leaseHeld = true; c.runRef = 'run';
const sent = [], kicks = []; let release = null;
c.F = {disableNetwork: () => { kicks.push('off'); return Promise.resolve(); }, enableNetwork: () => { kicks.push('on'); return Promise.resolve(); }, serverTimestamp: () => 0}; c.db = {};
c.writeSave = (lane, save) => { sent.push(save.v); if (sent.length === 1) return new Promise(r => { release = () => r({v: save.v}); }); return Promise.resolve({v: save.v}); };
if (CANARY) c.kick = () => {}, Object.defineProperty(c, 'inflight', {get(){ return null; }, set(){}});      // the old way: nothing held on its way
c.queued = true; c.flush(); await wait(700);
if (c.status !== 'RETRYING') bad.push('an unanswered save was not said (' + c.status + ')');
if (!CANARY && kicks.join() !== 'off,on') bad.push('the stalled connection was not restarted: ' + kicks.join());
// three more saves asked for while the first is stuck: none may go behind it
for (let k = 0; k < 3; k++){ n++; c.push(); clearTimeout(c.timer); c.timer = 0; c.flush(); await wait(20); if (c.retryT){ clearTimeout(c.retryT); c.retryT = 0; } }
if (sent.length !== 1) bad.push(`saves piled up behind the stalled one: ${sent.length} sent`);
// the stalled one lands at last: the light goes green and the newest goes at once
if (release) release(); await wait(80);
if (sent.length !== 2) bad.push(`the newest save did not follow the stalled one when it landed (${sent.length} sent)`);
if (c.status !== 'SAVED') bad.push('the light did not go back to saved (' + c.status + ')');
clearTimeout(c.retryT); clearTimeout(c.timer);
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'a stalled connection never piles saves up'); process.exit(bad.length ? 1 : 0);
