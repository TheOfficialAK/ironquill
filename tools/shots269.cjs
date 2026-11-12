// Each place's own inn, tavern and market (iq-m5-269; the user, 12 Nov: "markets/taverns or any other place dont look all
// the same across the towns/cities"): for every lasting place, its inn and its tavern seen outside (peeking off) and
// peeked into (the camera over it, its front walls down), and its market square, at phone size by day. Run it against
// main and this branch on two ports with two prefixes, then `python3 tools/sheet269.py <dir>` lays them side by side.
// Needs Playwright and the local server.
// Usage: node tools/shots269.cjs <outdir> [prefix] [port] [places]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/towns268', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8765';
const ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const LASTING = ['town', 'highmoor', 'saltmere', 'cinderhold', 'hrimgard', 'reedmarsh', 'millbrook', 'thornby', 'fenwick', 'ashby', 'coldwater', 'gullhaven', 'varrowmill', 'ashcombe', 'morrandt', 'cragfoot', 'fernhythe'];
const at = hour => `{ const g = q.guild, D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour}*D/24; q.advance(1); }`;
const open = place => `q.hud.watchScene = false; q.hud.open({k: 'town', place: '${place}'}); for (let i = 0; i < 160 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === '${place}'); i++) await wait(250); await wait(1500); q.hud.modal = {k: 'town', place: '${place}'};`;
const settle = `await wait(1200); for (let i = 0, ok = 0; i < 80 && ok < 4; i++){ await wait(200); ok = q.town.skipped ? 0 : ok + 1; } await wait(500);`;
const bldg = (svc, peek, z) => `{ const CM = await import('/src/view/citymap.js'); CM.PEEK.on = ${peek}; const L = q.town.L, b = L.bld.find(b => b.svc === '${svc}' && b.spec); if (!b) return 'none';
  q.town.cam = [b.x + b.w/2 + (${peek} ? 0 : 1), b.y + b.h/2 + (${peek} ? 0 : 1)]; q.zoom(${z}, 'town'); ${settle} }`;
const square = z => `{ const CM = await import('/src/view/citymap.js'); CM.PEEK.on = false; const L = q.town.L; if (!L.market) return 'none'; q.town.cam = [L.market.x + L.market.w/2, L.market.y + L.market.h/2]; q.zoom(${z}, 'town'); ${settle} }`;
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); q.hud.modal = null; const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } q.setSpeed(1); });
  const run = async (js, file) => { try { const r = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); try { return await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); } catch (e) { return 'ERR ' + String(e.stack).split('\n').slice(0, 4).join(' | '); } }, js); if (typeof r === 'string' && r.startsWith('ERR')){ console.log(file, r); return; }
      if (r === 'none') return; if (file){ await p.screenshot({path: file}); console.log(file.split('/').pop(), 'ok'); } } catch (e) { console.log(file, 'error', String(e).split('\n')[0]); } };
  for (const id of ONLY || LASTING){
    await run(at(11) + open(id), null);
    for (const svc of ['inn', 'tavern']){ await run(bldg(svc, false, .55), `${OUT}/${PRE}-${id}-${svc}-out.png`); await run(bldg(svc, true, .8), `${OUT}/${PRE}-${id}-${svc}-in.png`); }
    await run(square(.7), `${OUT}/${PRE}-${id}-market.png`); }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
