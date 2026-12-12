// The app put away and opened again soon after lands its save (12 Dec, the user: "it usually appears if i start the game,
// minimize then launch the game again shortly after. if cold start it goes green without issue"). On an iPhone the page is
// frozen while away and Firestore's stream with it: a write sent as the app is put away stays unanswered, and a restart
// made while the page is hidden freezes too. Modelled here: a fake Firestore whose stream only works after a restart made
// while the page is seen. Two cases: (1) hide, a short wait, show: the save lands within a second of the show; (2) hide for
// longer than the cloud's wait (the wait runs out while hidden): no restart while hidden, the save lands within a second of
// the show, and the newest save follows. Usage: node tools/cloudhide.mjs (prints "a save sent as the app is put away lands
// on return" or FAIL; --canary turns the wake on return off and must fail)
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
Object.defineProperty(globalThis, 'navigator', {value: {onLine: true}, configurable: true}); globalThis.document = {hidden: false, addEventListener(){}}; globalThis.window = {addEventListener(){}};
globalThis.performance = globalThis.performance || {now: () => Date.now()}; globalThis.Image = class { constructor(){ this.onload = null; } set src(v){} };
const { Cloud, CONFIRM, STALL, RESUME = {} } = await import('../src/net/cloud.js');
const CANARY = process.argv.includes('--canary');
const bad = [], wait = ms => new Promise(r => setTimeout(r, ms));
async function trial(name, away, waitMs){
  CONFIRM.write = waitMs; STALL.kick = 200; RESUME.again = 5000;
  let n = 0; const c = new Cloud({getLocal: () => ({seed: null, ticks: 0, baseV: 1, guild: {gold: 5 + n}}), adopt(){}, setBase(){}, pause(){}});
  c.user = {uid: 'u', displayName: 'Owner'}; c.mode = 'google'; c.confirmed = true; c.leaseHeld = true; c.runRef = 'run'; c.claim = () => {};
  // the stream: frozen from the moment the page is hidden until a restart made while the page is seen
  let frozen = false; const pending = [], landed = [], kicks = [];
  const thaw = () => { frozen = false; while (pending.length) pending.shift()(); };
  // (enableNetwork on a network already on does nothing, as Firestore's own: only an off then on opens a fresh stream)
  let off = false; c.F = {disableNetwork: () => { off = true; kicks.push(document.hidden ? 'off(hidden)' : 'off'); return Promise.resolve(); }, enableNetwork: () => { if (!off) return Promise.resolve(); off = false; kicks.push(document.hidden ? 'on(hidden)' : 'on'); if (!document.hidden) thaw(); return Promise.resolve(); }, serverTimestamp: () => 0}; c.db = {};
  c.writeSave = (lane, save) => new Promise(r => { const go = () => setTimeout(() => { landed.push(save.v); r({v: save.v}); }, 5); if (frozen) pending.push(go); else go(); });
  if (CANARY) c.onShow = () => {};      // the old way: nothing woken on return
  // a save landed while playing, then the app put away: the save sent at once on hide, the page frozen with it
  c.queued = true; await c.flush(); await wait(30); if (c.status !== 'SAVED') bad.push(`${name}: the first save did not land (${c.status})`);
  document.hidden = true; frozen = true; if (c.onHide) c.onHide(); n++; c.push(true); await wait(away);
  if (kicks.some(k => /hidden/.test(k))) bad.push(`${name}: the connection was restarted while the app was away (${kicks.join()})`);
  // back in the app: the browser's events, as the game hears them
  document.hidden = false; const shownAt = Date.now(); c.resume(true);
  let t = 0; while (landed.length < 2 && t < 1500){ await wait(20); t += 20; }
  if (landed.length < 2) bad.push(`${name}: the save sent as the app was put away had not landed ${Date.now() - shownAt} ms after the app came back (status ${c.status}, restarts ${kicks.join() || 'none'})`);
  else { await wait(60); if (c.status !== 'SAVED') bad.push(`${name}: the light did not go back to saved after the save landed (${c.status})`); }
  // the newest save after the return follows at once
  n++; c.push(true); await wait(60); if (landed.length < 3) bad.push(`${name}: the next save did not follow (${landed.length - 1} of 2 landed)`);
  clearTimeout(c.retryT); clearTimeout(c.timer); clearTimeout(c.stallT); }
await trial('a short time away', 150, 20000);
await trial('away past the cloud\'s wait', 500, 200);
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'a save sent as the app is put away lands on return'); process.exit(bad.length ? 1 : 0);
