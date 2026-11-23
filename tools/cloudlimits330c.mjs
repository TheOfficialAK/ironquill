// The cloud save against Firestore's real limits (iq-m5-330c; the user, 23 Nov: "The cloud did not take the last save;
// trying again" through a long dungeon run). A fake Firestore that refuses what the real one refuses: a document over
// 1 MiB by Firestore's own size rules (a string its UTF-8 bytes and one, a number eight, a field's name and one, a
// document 32 and its name), a string that is not UTF-8 (half a character), a field undefined, an array inside an array,
// a batch of more than 500 writes or 10 MiB, and the rules' 40 fields. Saves as the game sends them (net/cloud.js flush,
// the head and its parts) must all land:
//   1 a late guild inside a dungeon (the guild and its copy at the contract's start, the contract's options)
//   2 a guild far larger than any yet (cut into parts, one batch)
//   3 a browser with no CompressionStream and a body thick with two- and three-byte letters and emoji (plain JSON parts
//     by their bytes, never split inside a character)
//   4 a cloud that refuses the first write as too large: the next try goes in smaller parts and lands
// Usage: node tools/cloudlimits330c.mjs [days]   prints "the cloud takes every save" or FAIL
globalThis.localStorage = {d: {}, getItem(k){ return this.d[k] ?? null; }, setItem(k, v){ this.d[k] = String(v); }, removeItem(k){ delete this.d[k]; }};
Object.defineProperty(globalThis, 'navigator', {value: {onLine: true}, configurable: true}); globalThis.document = {hidden: false, addEventListener(){}}; globalThis.window = {addEventListener(){}};
const { Cloud, GAP } = await import('../src/net/cloud.js');
const { player } = await import('./police/sim.mjs');
const GU = await import('../src/sim/guild.js'), RL = await import('../src/sim/realm.js'), TR = await import('../src/sim/trip.js');
GAP.ms = 0;
const MiB = 1048576, enc = new TextEncoder();
const utf8ok = s => { for (let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); if (c >= 0xd800 && c < 0xdc00){ const d = s.charCodeAt(i + 1); if (!(d >= 0xdc00 && d < 0xe000)) return false; i++; } else if (c >= 0xdc00 && c < 0xe000) return false; } return true; };
const err = (code, msg) => Object.assign(new Error(msg), {code});
function sizeOf(v, path){
  if (v === undefined) throw err('invalid-argument', `Unsupported field value: undefined (${path})`);
  if (v === null || typeof v === 'boolean') return 1;
  if (typeof v === 'number') return 8;
  if (typeof v === 'string'){ if (!utf8ok(v)) throw err('invalid-argument', `a string that is not UTF-8 (${path})`); return enc.encode(v).length + 1; }
  if (v && v.__ts) return 8;
  if (Array.isArray(v)) return v.reduce((a, x, i) => { if (Array.isArray(x)) throw err('invalid-argument', `Nested arrays are not supported (${path})`); return a + sizeOf(x, path + '[' + i + ']'); }, 0);
  return Object.entries(v).reduce((a, [k, x]) => a + enc.encode(k).length + 1 + sizeOf(x, path + '.' + k), 0); }
function check(ref, data, cap){ if (Object.keys(data).length > 40) throw err('permission-denied', 'the rules allow 40 fields');
  const n = ref.split('/').reduce((a, s) => a + enc.encode(s).length + 1, 0) + 16 + sizeOf(data, ref) + 32;
  if (n > (cap || MiB)) throw err('invalid-argument', `Document ${ref} cannot be written because its size (${n} bytes) exceeds the maximum allowed size`); return n; }
function rig(o = {}){ const store = {}, log = [];
  const c = new Cloud({getLocal: () => o.local(), adopt(){}, setBase(){}, pause(){}});
  c.user = {uid: 'u', displayName: 'Owner'}; c.mode = 'google'; c.confirmed = true; c.leaseHeld = true; c.db = {}; c.backoff = 20; c.runRef = 'guilds/u/lanes/run';
  c.F = {doc: (db, ...p) => p.join('/'), serverTimestamp: () => ({__ts: 1}), disableNetwork: async () => {}, enableNetwork: async () => {},
    getDoc: async ref => ({exists: () => !!store[ref], data: () => store[ref]}),
    setDoc: (ref, data) => { try { const n = check(ref, data, o.cap && o.cap()); store[ref] = data; log.push([ref, n]); return Promise.resolve(); } catch (e){ return Promise.reject(e); } },
    writeBatch: () => { const ops = []; return {set: (ref, data) => ops.push([ref, data]), commit: async () => { if (ops.length > 500) throw err('invalid-argument', 'more than 500 writes in one batch'); let tot = 0;
      for (const [r, d] of ops) tot += check(r, d, o.cap && o.cap()); if (tot > 10*MiB) throw err('invalid-argument', `Request payload size exceeds the limit: ${tot} bytes`); for (const [r, d] of ops){ store[r] = d; log.push([r, 0]); } }}; }};
  return {c, store, log}; }
async function land(name, o, bad){ const R = rig(o); R.c.push(true); for (let i = 0; i < 400 && (R.c.status !== 'SAVED' || R.c.queued); i++) await new Promise(z => setTimeout(z, 25));
  clearTimeout(R.c.retryT); clearTimeout(R.c.timer); clearTimeout(R.c.stallT);
  const head = R.store['guilds/u/lanes/run'];
  if (R.c.status !== 'SAVED' || !head) bad.push(`${name}: the save did not land (light ${R.c.status}; the cloud said ${R.c.lastErr ? R.c.lastErr.code : 'nothing'})`);
  else { const back = await R.c.readSave(head); if (!back || JSON.stringify(back.guild) !== JSON.stringify(o.local().guild)) bad.push(`${name}: what the cloud holds does not read back as the guild sent`); }
  return {head, R}; }
const bad = [], says = [];
// 1 a late guild inside a dungeon
const days = +(process.argv[2] || 90); const P = await player(4100); for (let s = 0; s < days*1800; s += 600) P.advance(600);
const g = P.g, site = RL.SITES.find(s => s.grade === 3 && !s.dyn), ropts = TR.contractOpts(g, site), gs = GU.startOf(g, site, g.company.members.slice(0, 4));
const late = () => ({seed: 4242, ticks: 90000, ropts, site: site.id, speed: 1, at: 1, baseV: 3, know: {}, growth: {}, guildStart: gs, guild: g});
{ const {head, R} = await land('a late guild inside a dungeon', {local: late}, bad); if (head) says.push(`late (${days} days): ${head.bytes} characters of JSON, ${head.n} part${head.n > 1 ? 's' : ''}, ${Math.max(...R.log.map(l => l[1]))} bytes the largest document`); }
// 2 a guild far larger than any yet
const noise = (n, k) => { let x = 2463534242 ^ (k*2654435761), s = ''; for (let i = 0; i < n; i++){ x ^= x << 13; x ^= x >>> 17; x ^= x << 5; s += String.fromCharCode(97 + ((x >>> 0) % 26)); } return s; };      /* (gzip cannot fold it away, as a real guild's variety) */
const huge = () => { const big = JSON.parse(JSON.stringify(g)); big.pad = Array.from({length: 400}, (_, i) => i + ' ' + noise(5000, i + 1)); return big; };
{ const big = huge();
  const {head} = await land('a guild far larger than any yet', {local: () => Object.assign(late(), {guild: big})}, bad); if (head) says.push(`huge: ${head.bytes} characters, ${head.n} parts`); }
// 3 no CompressionStream, letters of two and three bytes and emoji at every boundary
{ const CS = globalThis.CompressionStream; delete globalThis.CompressionStream;
  const wide = JSON.parse(JSON.stringify(g)); wide.pad = Array.from({length: 40000}, (_, i) => `«Godhand» é à ü ñ — ‘quoted’ ${i} 🐺🗡️ the hall’s fire`);
  try { const {head} = await land('plain JSON thick with wide letters', {local: () => Object.assign(late(), {guild: wide})}, bad); if (head) says.push(`plain JSON: ${head.bytes} characters, ${head.n} parts`); }
  finally { globalThis.CompressionStream = CS; } }
// 4 a cloud that refuses the first write as too large
{ const big = huge(); const {head} = await land('a cloud that refuses a document over 250,000 bytes', {local: () => Object.assign(late(), {guild: big}), cap: () => 250000}, bad);
  if (head) says.push(`a tighter cloud: landed in ${head.n} smaller parts`); }
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : `the cloud takes every save (${says.join('; ')})`); process.exit(bad.length ? 1 : 0);
