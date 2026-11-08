// The water's edge in towns, shot (iq-m5-191, the lushness pass: depth at every water's edge, agreed 2 Nov): Saltmere's
// wharf by day, at dusk and zoomed in, its mole; Greywater's bank and bridge; Highmoor's embankment and its park lake;
// Cinderhold's river walks; Coldwater's bank; Gullhaven's cove; Reedmarsh's stilts. Small phone-shaped crops at device
// scale 1 (docs/shots/lush191). Before/after: serve each tree on its own port and run this against both with a prefix.
// Needs Playwright and the local server.
// Usage: node tools/watershots191.cjs <outdir> [prefix] [port] [views]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/lush191', PRE = process.argv[3] || 'after', PORT = process.argv[4] || '19303', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
// [name, place, hour, zoom, where]: where finds a cell to look at in the built layout (L)
const WHARF = `L => { const R = L.rooms.docks; return [R.x + R.w - 1, R.y + R.h*.42]; }`;
const MOLE = `L => { const d = L.d; let best = null; for (let i = 0; i < d.W*d.H; i++){ const x = i % d.W, y = (i / d.W) | 0; if (d.fk[i] === 0 && d.tiles[i] === 1 && d.tiles[i + 1] === 2 && y > d.H*.6 && x > d.W*.7){ best = [x, y]; } } return best; }`;
const BRIDGE = `L => { const b = (L.bridges || [])[0]; return b && [b.x + b.w/2 + 6, b.y + b.h/2]; }`;
const BANK = `L => { const d = L.d, s = L.square; let best = null, bd = 1e9; for (let i = d.W; i < d.W*d.H; i++){ if (d.tiles[i] !== 2 || d.tiles[i - d.W] !== 1 || d.fk[i - d.W] !== 4) continue; const x = i % d.W, y = (i / d.W) | 0, dd = Math.abs(x - s[0] - 14); if (dd < bd){ bd = dd; best = [x, y]; } } return best; }`;
const LAKE = `L => { const d = L.d; let n = 0, sx = 0, sy = 0; for (let i = 0; i < d.W*d.H; i++){ const x = i % d.W, y = (i / d.W) | 0; if (d.tiles[i] === 2 && d.tiles[i - 1] === 1 && d.fk[i - 1] === 4 && d.tiles[i - d.W] === 1 && d.fk[i - d.W] === 4){ n++; sx += x; sy += y; } } return n ? [sx/n, sy/n] : null; }`;
const BOATS = `L => { const m = (L.d.waterside && L.d.waterside.moor || [])[2] || (L.d.waterside && L.d.waterside.moor || [])[0]; return m && [(m[0][0] + m[1][0])/2 + 1, (m[0][1] + m[1][1])/2]; }`;
const RIVER = `L => { const d = L.d, s = L.square; let best = null, bd = 1e9; for (let i = 1; i < d.W*d.H; i++){ if (d.tiles[i] !== 2 || d.tiles[i - 1] !== 1 || d.fk[i - 1] !== 1) continue; const x = i % d.W, y = (i / d.W) | 0, dd = Math.hypot(x - s[0], y - s[1]); if (dd < bd){ bd = dd; best = [x, y]; } } return best; }`;
const DOCKS = `L => { const R = L.rooms.docks; return R && [R.x + R.w/2, R.y + R.h/2]; }`;
const VIEWS = [
  ['saltmere-wharf-day', 'saltmere', 11, .9, WHARF], ['saltmere-wharf-dusk', 'saltmere', 21, .9, WHARF], ['saltmere-wharf-close', 'saltmere', 11, 1.6, WHARF], ['saltmere-boats', 'saltmere', 11, 1.2, BOATS],
  ['saltmere-mole', 'saltmere', 11, 1, MOLE], ['greywater-bridge', 'town', 11, .9, BRIDGE], ['greywater-bank', 'town', 11, 1.4, BANK], ['greywater-boats', 'town', 11, 1.2, BOATS],
  ['highmoor-embankment', 'highmoor', 11, .9, BRIDGE], ['highmoor-lake', 'highmoor', 11, .9, LAKE], ['cinderhold-river', 'cinderhold', 11, 1, RIVER],
  ['coldwater-bank', 'coldwater', 11, .9, BRIDGE], ['gullhaven-cove', 'gullhaven', 11, .9, DOCKS], ['reedmarsh-stilts', 'reedmarsh', 11, .9, DOCKS]];
const at = hour => `{ const g = q.guild, R = await import('/src/sim/realm.js'); for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY; const want = Math.floor(g.clock/R.DAY)*R.DAY + ${hour}*R.DAY/24; g.clock = want > g.clock ? want : want + R.DAY; for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock += R.DAY; }`;
const open = place => `q.hud.watchScene = false; q.hud.open({k: 'town', place: '${place}'}); for (let i = 0; i < 200 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === '${place}'); i++) await wait(250); await wait(1200); const QL = await import('/src/sim/questlog.js'); for (let i = 0; i < 6; i++){ const A = QL.questAsk(q.guild); if (!A) break; QL.chooseFork(q.guild, A.key, A.def); }`;
const look = (find, z) => `{ const L = q.town.L; const c = (${find})(L); if (!c) return 'none'; q.town.cam = c; q.zoom(${z}, 'town'); await wait(1200); for (let i = 0, ok = 0; i < 80 && ok < 4; i++){ await wait(200); ok = q.town.skipped ? 0 : ok + 1; } await wait(1200); return 'ok'; }`;
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 700}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); q.hud.modal = null; const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } q.setSpeed(1); });
  const run = js => p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); try { return await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); } catch (e) { return 'ERR ' + String(e.stack).split('\n').slice(0, 3).join(' '); } }, js);
  let cur = null;
  for (const [name, place, hour, z, find] of VIEWS){ if (ONLY && !ONLY.some(o => name.includes(o))) continue;
    if (cur !== place){ await run(at(hour) + open(place)); cur = place; } else await run(at(hour) + 'await wait(600);');
    const r = await run(look(find, z)); if (r !== 'ok'){ console.log(name, r); continue; }
    const file = `${OUT}/water-${PRE}-${name}.png`; await p.screenshot({path: file, clip: {x: 41, y: 170, width: 320, height: 320}}); console.log(file.split('/').pop(), 'ok'); }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
