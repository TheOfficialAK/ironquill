// The realm map's crossings, at phone size (iq-m5-067b, the user's 1 Nov: "bridges should join across visually properly"):
// every bridge, ferry and landing the map lays, each town, every site and the coast, zoomed in, so a before and an
// after can be laid side by side. Usage: [DUMP=<file>|VIEWS=<file>] node tools/realmshots67b.cjs <outdir> <port> [zoom] [kinds] [max] [names]
//   kinds: bridge,ferry,landing,town,site,coast (default all); names: only views whose name starts with one of these.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots67b', PORT = process.argv[3] || '8871', Z = +(process.argv[4] || 3), KINDS = (process.argv[5] || 'bridge,ferry,landing,town,site,coast').split(','), MAX = +(process.argv[6] || 999), ONLY = process.argv[7] ? process.argv[7].split(',') : null;
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  let views = await p.evaluate(async ({KINDS}) => { const q = window.__iq, R = await import('/src/sim/realm.js'), W = await import('/src/sim/world.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; }
    g.clock = Math.floor(g.clock/1800)*1800 + 1800*11/24; for (const s of R.SITES) if (!g.realm.sites[s.id]) g.realm.sites[s.id] = {state: 'charted', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0};
    q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 1500)); q.realm.ensure(g); const Wd = q.realm.world, out = [];
    if (KINDS.includes('bridge')) Wd.bridges.forEach((o, i) => out.push(['bridge' + i + (o.street ? 's' : ''), o.x, o.y]));
    if (KINDS.includes('ferry')) Wd.ferries.forEach((o, i) => out.push(['ferry' + i, o.x, o.y]));
    if (KINDS.includes('landing')) Wd.landings.forEach(o => out.push(['landing-' + o.id, o.x, o.y]));
    if (KINDS.includes('town')) for (const pl of W.PLACES) if (!pl.dyn){ const n = R.NODES[pl.node]; out.push(['town-' + pl.id, n[0], n[1]]); }
    if (KINDS.includes('site')) for (const s of R.SITES) if (!s.dyn) out.push(['site-' + s.id, s.x, s.y]);
    if (KINDS.includes('coast')) for (const y of [300, 900, 1500, 2100, 2700, 3300]) out.push(['coast' + y, 0, y]);
    return out; }, {KINDS});
  // the same views on another build (a before and an after from one camera): VIEWS=<file> takes them from a file that
  // DUMP=<file> wrote on the other
  if (process.env.DUMP) require('fs').writeFileSync(process.env.DUMP, JSON.stringify(views));
  if (process.env.VIEWS){ views.length = 0; views.push(...JSON.parse(require('fs').readFileSync(process.env.VIEWS, 'utf8'))); }
  let n = 0;
  for (const [name, x, y] of views){ if (ONLY && !ONLY.some(o => name.startsWith(o))) continue; if (n++ >= MAX) break;
    try { await p.evaluate(async ({x, y, Z, name}) => { const q = window.__iq; q.hud.modal = {k: 'realm'}; let X = x;
        if (name.startsWith('coast')){ const R = await import('/src/world/rules.js'), W = await import('/src/sim/world.js'); X = R.coastLine(W.COAST)(y); }
        q.realm.zoom = Z; q.realm.cam = [X, y]; q.realm.follow = false; await new Promise(r => setTimeout(r, 1400)); }, {x, y, Z, name});
      await p.screenshot({path: `${OUT}/${name}.png`, clip: {x: 0, y: 220, width: 402, height: 440}}); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 3).join(' | ')); } }
  console.log(views.length, 'views,', n, 'taken'); if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
