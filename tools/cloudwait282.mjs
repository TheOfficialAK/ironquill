// A save the cloud never answers is a failure said on the light, and the light says how long it has waited (iq-m5-282,
// src/net/cloud.js inTime, CONFIRM.write; view/header.js saveState). Usage: node tools/cloudwait282.mjs
// (prints "the cloud's silence is said" or FAIL)
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
Object.defineProperty(globalThis, 'navigator', {value: {onLine: true}, configurable: true}); globalThis.document = {hidden: false, addEventListener(){}}; globalThis.window = {addEventListener(){}};
globalThis.performance = globalThis.performance || {now: () => Date.now()}; globalThis.Image = class { constructor(){ this.onload = null; } set src(v){} };
const { Cloud, CONFIRM } = await import('../src/net/cloud.js');
CONFIRM.write = 100; const bad = [], wait = ms => new Promise(r => setTimeout(r, ms));
const c = new Cloud({getLocal: () => ({seed: null, ticks: 0, baseV: 1, guild: {gold: 5}}), adopt(){}, setBase(){}, pause(){}});
c.user = {uid: 'u', displayName: 'Owner'}; c.mode = 'google'; c.confirmed = true; c.leaseHeld = true; c.runRef = 'run';
c.writeSave = () => new Promise(() => {});                       // the cloud never answers
c.queued = true; c.flush(); await wait(20);
if (c.status !== 'SYNCING') bad.push('a save under way was not SYNCING');
await wait(200);
if (c.status !== 'RETRYING') bad.push('a save the cloud never answered was not a failure (' + c.status + ')');
if (!(c.lastErr && /deadline/.test(c.lastErr.code))) bad.push('the failure did not say the cloud took too long');
const S = {where: c.errorLine || ''}; if (!/took too long/.test(S.where)) bad.push('the failure\'s words did not say why: ' + S.where);
clearTimeout(c.retryT);
// waiting long for the first read: the light says since when
const d = new Cloud({getLocal: () => null, adopt(){}, setBase(){}, pause(){}}); d.user = {uid: 'u', displayName: 'Owner'}; d.mode = 'google'; d.status = 'SYNCING'; d.syncSince = Date.now() - 60000; d.lastErr = null;
const S2 = d.waitWords('Owner') || {where: ''}; if (!/Waiting for the cloud to answer/.test(S2.where) || !/No error so far/.test(S2.where)) bad.push('a long wait was not said: ' + S2.where);
d.lastErr = {code: 'unavailable', at: Date.now(), kind: 'read'}; const S3 = d.waitWords('Owner') || {where: ''}; if (!/connection dropped/.test(S3.where)) bad.push('a long wait did not give the cloud\'s error: ' + S3.where);
console.log(S.where); console.log(S3.where);
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'the cloud\'s silence is said'); process.exit(bad.length ? 1 : 0);
