// The long watch (iq-m5-325, the user, 19 Nov: "after a while of watching on the phone the game slows down"): the game
// driven for a long while in headless Chromium on the iPhone 17 Pro's shape, as a player watching would see it: towns
// (a different one each time, as the Company travels, and some again later), the Guild Quarter, the realm map and
// dungeons, panned now and then. Every minute (after a forced garbage collection) it logs the JS heap, the canvases'
// backing pixels still alive (every canvas the page makes is tracked by a weak reference from an init script, and
// grouped by the line of code that made it), each PixelLru cache (src/gfx/lru.js cacheStats), the towns kept
// (main.js `towns`, `__iq.memStats` where the build has it, else `warmState().towns`) and the frames' own cost (each
// requestAnimationFrame callback timed). Prints the growth curve and the makers that grew.
// Usage: node tools/memwatch325.cjs [port] [minutes] [json out]
//   STEP=seconds a scene (default 25), SPEED= the game's speed (default 3), TRACE=0 no per-maker grouping,
//   SLOW= CPU throttling (default 1), OFFLINE=1 after the run: cut the network, reload, play a minute (the offline check)
const { chromium } = require('playwright');
const fs = require('fs');
const PORT = process.argv[2] || '19325', MIN = +(process.argv[3] || 10), OUT = process.argv[4] || null;
const STEP = +(process.env.STEP || 25), SPEED = +(process.env.SPEED || 3), TRACE = process.env.TRACE !== '0', SLOW = +(process.env.SLOW || 1);
const wait = ms => new Promise(r => setTimeout(r, ms));
// the round a watcher makes: towns as the Company travels (each a different place, some again later), the Quarter, the
// map, dungeons
const ROUND = ['town:town', 'realm', 'town:highmoor', 'hall', 'town:saltmere', 'run:catacombs', 'town:cinderhold', 'realm', 'town:hrimgard', 'town:reedmarsh', 'hall',
  'town:millbrook', 'run:palewatch', 'town:fenwick', 'town:thornby', 'realm', 'town:gullhaven', 'hall', 'town:coldwater', 'run:ashfen', 'town:ashby', 'town:kellbridge', 'town:varrowmill', 'realm'];
const INIT = `(() => { const R = [], TR = ${TRACE ? 'true' : 'false'}, DEEP = ${+(process.env.DEEP || 1)};
  const site = () => { if (!TR) return '?'; const s = (new Error().stack || '').split('\\n').slice(3); const at = []; for (const l of s){ const m = l.match(/\\/(src\\/[^:?]+)(?:\\?[^:]*)?:(\\d+)/); if (m && !/frameguard|stillframe/.test(m[1])){ at.push(m[1] + ':' + m[2]); if (at.length >= DEEP) break; } } return at.length ? at.join(' < ') : '?'; };
  const keep = c => { R.push({w: new WeakRef(c), at: site()}); return c; };
  const ce = Document.prototype.createElement; Document.prototype.createElement = function(t, o){ const e = ce.call(this, t, o); if (String(t).toLowerCase() === 'canvas') keep(e); return e; };
  if (globalThis.OffscreenCanvas){ const OC = OffscreenCanvas; globalThis.OffscreenCanvas = class extends OC { constructor(w, h){ super(w, h); keep(this); } }; }
  globalThis.__MEMCV = (top) => { let n = 0, px = 0, i = 0; const by = {}; for (let j = 0; j < R.length; j++){ const c = R[j].w.deref(); if (!c) continue; R[i++] = R[j]; const a = c.width*c.height; if (a > 0){ n++; px += a; const b = by[R[j].at] || (by[R[j].at] = {n: 0, px: 0}); b.n++; b.px += a; } } R.length = i;
    return {n, px, by: Object.entries(by).sort((a, b) => b[1].px - a[1].px).slice(0, top || 12)}; };
  const F = globalThis.__MEMFR = {t: [], on: true}; const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(ts => { const t0 = performance.now(); try { cb(ts); } finally { if (F.on) F.t.push(performance.now() - t0); } });
})();`;
const q2 = a => { const s = a.slice().sort((x, y) => x - y); const at = f => s.length ? +s[Math.min(s.length - 1, Math.floor(s.length*f))].toFixed(1) : 0; return {n: s.length, p50: at(.5), p95: at(.95), max: s.length ? +s[s.length - 1].toFixed(1) : 0}; };
const MB = x => +(x/1048576).toFixed(1), MP = x => +(x/1e6).toFixed(2);

async function sample(p, cdp, t0){
  await cdp.send('HeapProfiler.collectGarbage'); await wait(200); await cdp.send('HeapProfiler.collectGarbage');
  const h = await cdp.send('Runtime.getHeapUsage');
  const s = await p.evaluate(async () => { const q = window.__iq, L = await import('/src/gfx/lru.js'), cv = globalThis.__MEMCV(14), F = globalThis.__MEMFR, fr = F.t.splice(0);
    const ms = q.memStats ? q.memStats() : null, ws = q.warmState ? q.warmState() : {towns: []};
    return {cv, lru: L.cacheStats().map(c => ({name: c.name, n: c.n, px: c.px, budget: c.budget})), towns: ms ? ms.towns : ws.towns, mem: ms, fr, mode: q.hud.mode}; });
  return {t: Math.round((Date.now() - t0)/1000), heap: MB(h.usedSize), heapTotal: MB(h.totalSize), cvN: s.cv.n, cvMP: MP(s.cv.px), by: s.cv.by.map(([k, v]) => [k, v.n, MP(v.px)]), lru: s.lru, towns: s.towns, mem: s.mem, frame: q2(s.fr), mode: s.mode}; }

async function show(p, what){
  const [k, id] = what.split(':');
  if (k === 'town'){ await p.evaluate(id => { const q = window.__iq; q.hud.open({k: 'town', place: id}); }, id);
    await p.waitForFunction(id => window.__iq.townReady(id) && window.__iq.hud.mode === 'town' && !window.__iq.hud.arriving, id, {timeout: 180000}).catch(() => {}); }
  else if (k === 'realm') await p.evaluate(() => window.__iq.hud.open({k: 'realm'}));
  else if (k === 'hall') await p.evaluate(() => window.__iq.hud.tabTo('hall'));
  else if (k === 'run') await p.evaluate(id => { const q = window.__iq; q.testRun({site: id, seed: 100 + id.length}); }, id); }

async function pan(p, n){ for (let i = 0; i < n; i++){ const x0 = 120 + (i*67) % 160, y0 = 300 + (i*41) % 260, dx = ((i % 4) - 1.5)*90, dy = ((i % 3) - 1)*110;
    await p.mouse.move(x0, y0); await p.mouse.down(); for (let j = 1; j <= 8; j++){ await p.mouse.move(x0 + dx*j/8, y0 + dy*j/8); await wait(30); } await p.mouse.up(); await wait(600); } }

async function watch(port, minutes, o = {}){
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: false, isMobile: false});
  await c.addInitScript(INIT); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await p.goto(`http://localhost:${port}/?dev=1&fps=free${o.offline ? "&sw=1" : ""}`); await p.waitForFunction(() => window.__iq && window.__iq.hud, null, {timeout: 120000});
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.hud && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000}).catch(async () => { await p.evaluate(() => window.__iq.startTest && window.__iq.startTest(null)); });
  await wait(1500); const cdp = await c.newCDPSession(p); if (SLOW > 1) await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW});
  await p.evaluate(s => { window.__iq.setSpeed(s); }, SPEED);
  // MEMFAST=k: the trims' clock k times quicker (the sweep, the idle age, a scene's age, the valve), for a bounded check
  const FAST = +(process.env.MEMFAST || 1); if (FAST > 1) await p.evaluate(k => { const M = window.__iq.MEM; if (!M) return; M.idle /= k; M.sweep /= k; M.scene /= k; M.slow.secs /= k; M.slow.gap /= k; M.slow.age /= k; }, FAST);
  const t0 = Date.now(), rows = []; let i = 0, nextS = 0;
  rows.push(await sample(p, cdp, t0)); log(rows[0]); nextS = 60;
  while ((Date.now() - t0)/1000 < minutes*60){ const what = (o.round || ROUND)[i++ % (o.round || ROUND).length]; await show(p, what);
    const until = Date.now() + STEP*1000; let pans = 0; while (Date.now() < until){ if (pans < 2 && what !== 'run'){ await pan(p, 1); pans++; } else await wait(1000);
      if ((Date.now() - t0)/1000 >= nextS){ const r = await sample(p, cdp, t0); r.at = what; r.round = Math.floor((i - 1)/(o.round || ROUND).length); rows.push(r); log(r); nextS += 60; } } }
  const r = await sample(p, cdp, t0); r.at = 'end'; rows.push(r); log(r);
  if (process.env.SNAP){ const fd = require('fs').openSync(process.env.SNAP, 'w'); cdp.on('HeapProfiler.addHeapSnapshotChunk', e => require('fs').writeSync(fd, e.chunk)); await cdp.send('HeapProfiler.takeHeapSnapshot', {reportProgress: false}); require('fs').closeSync(fd); console.log('snapshot written'); }
  let pops = null; if (o.pop) pops = await popCheck(p);
  let offline = null; if (o.offline) offline = await offlineCheck(c, p, port);
  await b.close(); return {rows, errs, offline, pops}; }

/* nothing on the screen popped by a trim: in each scene, paused (the whole game stands still), the screen read, the
   fullest trim (everything not drawn this very frame let go), a few frames drawn, the screen read again: the two must
   be the same but for a few stray pixels */
async function popCheck(p){ const out = [];
  for (const what of ['town:saltmere', 'hall', 'realm', 'run:catacombs']){ await show(p, what); await wait(9000);
    const r = await p.evaluate(async () => { const q = window.__iq, cv = document.getElementById('screen'), g = cv.getContext('2d'), fr = n => new Promise(r => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
      q.setSpeed(0); await new Promise(r => setTimeout(r, 2500)); await fr(6); const A = g.getImageData(0, 0, cv.width, cv.height).data; await fr(4); const A2 = g.getImageData(0, 0, cv.width, cv.height).data;
      const T = q.memTrim ? q.memTrim('pop', 0) : null; await fr(8); const B = g.getImageData(0, 0, cv.width, cv.height).data;
      const diff = (X, Y) => { let n = 0; for (let i = 0; i < X.length; i += 4) if (Math.abs(X[i] - Y[i]) + Math.abs(X[i + 1] - Y[i + 1]) + Math.abs(X[i + 2] - Y[i + 2]) > 24) n++; return n; };
      const base = diff(A, A2), after = diff(A2, B); q.setSpeed(3); return {px: A.length/4, still: base, trim: after, freed: T && T.by}; });
    out.push(Object.assign({what}, r)); console.log(`pop ${what.padEnd(16)} unchanged when paused: ${r.still} px differ; after the fullest trim: ${r.trim} px differ of ${r.px}  freed ${JSON.stringify(r.freed)}`); }
  return out; }

/* after the run: the network cut, the page reloaded from the service worker's cache, a minute played (iq-m5-325: a trim
   never touches offline play) */
async function offlineCheck(c, p, port){
  const sw = await p.evaluate(async () => { await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 60000))]); const r = await navigator.serviceWorker.getRegistration(); if (!r) return 'none';
    for (let i = 0; i < 120 && !(r.active && r.active.state === 'activated'); i++) await new Promise(q => setTimeout(q, 500)); return (await caches.keys()).join(','); });
  if (p.evaluate) await p.evaluate(() => window.__iq.memTrim && window.__iq.memTrim('test')).catch(() => {});
  await c.setOffline(true); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  let ok = false, why = ''; try { await p.reload({timeout: 60000}); await p.waitForFunction(() => window.__iq && window.__iq.hud, null, {timeout: 120000});
    await p.waitForFunction(() => !(window.__iq.start && window.__iq.start.on), null, {timeout: 120000}).catch(async () => { await p.evaluate(() => window.__iq.startTest && window.__iq.startTest(null)); });
    const c0 = await p.evaluate(() => window.__iq.guild.clock); await p.evaluate(() => window.__iq.hud.open({k: 'town', place: 'town'})); await wait(15000);
    const c1 = await p.evaluate(() => window.__iq.guild.clock); ok = c1 > c0 && !!(await p.evaluate(() => window.__iq.guild && window.__iq.guild.heroes)); why = `clock ${Math.round(c0)} to ${Math.round(c1)}`; }
  catch (e){ why = String(e).slice(0, 200); }
  await c.setOffline(false); return {sw, ok, why, errs}; }

function log(r){ const L = r.lru.filter(x => x.px > 0).map(x => `${x.name} ${MP(x.px)}`).join(', ');
  console.log(`${String(r.t).padStart(5)}s ${(r.at || '-').padEnd(16)} heap ${String(r.heap).padStart(6)} MB  canvases ${String(r.cvN).padStart(5)} / ${String(r.cvMP).padStart(6)} Mpx  towns ${r.towns.length} [${r.towns.join(',')}]  frame p50 ${r.frame.p50} p95 ${r.frame.p95} ms (${r.frame.n})`);
  if (process.env.V) console.log('        lru: ' + L + '\n        by: ' + r.by.slice(0, 8).map(x => `${x[0]} ${x[1]}/${x[2]}`).join('  ')); }

function summary(rows){ const a = rows[1] || rows[0], z = rows[rows.length - 1];
  console.log(`\nfrom ${a.t}s to ${z.t}s: heap ${a.heap} to ${z.heap} MB, canvases ${a.cvMP} to ${z.cvMP} Mpx, towns ${a.towns.length} to ${z.towns.length}`);
  const g = {}; for (const [k, , px] of a.by) g[k] = [px, 0]; for (const [k, , px] of z.by) (g[k] || (g[k] = [0, 0]))[1] = px;
  console.log('canvas makers (Mpx, first sample to last):'); for (const [k, [x, y]] of Object.entries(g).sort((u, v) => (v[1][1] - v[1][0]) - (u[1][1] - u[1][0])).slice(0, 12)) console.log(`  ${k.padEnd(40)} ${x} -> ${y}`);
  console.log('PixelLru caches (Mpx, first to last):'); for (const c of z.lru){ const c0 = a.lru.find(x => x.name === c.name) || {px: 0}; console.log(`  ${c.name.padEnd(16)} ${MP(c0.px)} -> ${MP(c.px)} (budget ${MP(c.budget)})`); } }

module.exports = {watch, sample, summary, ROUND};
if (require.main === module) (async () => {
  const R = await watch(PORT, MIN, {offline: process.env.OFFLINE === '1', pop: process.env.POP === '1'}); summary(R.rows);
  if (R.offline) console.log('offline:', JSON.stringify(R.offline));
  if (R.errs.length) console.log('page errors:', R.errs.slice(0, 5));
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(R, null, 1));
})();
