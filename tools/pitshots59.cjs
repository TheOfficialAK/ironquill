// Screenshots for iq-m5-059 (the chasms redrawn as real holes) at phone size, 402x874 at 3x: a chasm with its rope
// bridge at the dungeon's resting zoom (0.64), the same at 2x and 3x, the chasm's long run (several cells as one
// hole), a bridge fallen into it (every bridge cell a hole), the same hole in a flooded dungeon and in frost, and a
// cave's raw rock. Each is found by playing contracts until a floor has a chasm; the camera is set over it.
// Usage: node tools/pitshots59.cjs <outdir> [port] [prefix] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots59', PORT = process.argv[3] || process.env.PORT || '8959', PRE = process.argv[4] || '', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
// a contract at a site with a chasm on its floor; the camera over the bridge (or the band's end), everything seen
const AT = (site, zoom, o) => `const o = ${JSON.stringify(o || {})}; let got = null;
  for (let seed = o.seed0 || 1; seed <= 60 && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    q.testRun({seed: seed*101, site: '${site}', weather: o.wx || null, pzAvoid: []}); const run = q.run;
    for (let k = 0; k < 2400 && !run.result; k++){ q.step(4); if ((run.d.chasms || []).length && run.t > 8){ got = seed; break; } } }
  if (!got) throw new Error('not found');
  const run = q.run, d = run.d, ch = d.chasms[0]; for (let i = 0; i < d.W*d.H; i++) if (!d.hidden[i]) run.explored[i] = 1;
  if (o.fallen) for (const i of ch.bridge){ d.chasm[i] = 1; d.bridge[i] = 0; d.tiles[i] = 0; }
  const cells = o.end ? ch.band.slice(0, 3) : ch.bridge, cx = cells.reduce((a, i) => a + i % d.W, 0)/cells.length + .5, cy = cells.reduce((a, i) => a + Math.floor(i/d.W), 0)/cells.length + .5;
  run.cam = [cx + (o.dx || 0), cy + (o.dy || 0)];
  run.heroes.forEach((h, k) => { const e = ch.ends[k % 2], off = (k >> 1)*.7; h.x = h.px = e[0] + (ch.across ? (k % 2 ? off : -off) : .3); h.y = h.py = e[1] + (ch.across ? .3 : (k % 2 ? off : -off)); });      // the party at the bridge's ends, their torches lighting it
  q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(1400);`;
const SHOTS = [
  ['bridge-rest', AT('hollowmere', .64)],
  ['bridge-2x', AT('hollowmere', 1.28)],
  ['bridge-3x', AT('hollowmere', 3)],
  ['chasm-run', AT('hollowmere', 1.6, {end: true})],
  ['chasm-fallen', AT('hollowmere', 1.6, {fallen: true})],
  ['chasm-flood', AT('hollowmere', 2.4, {wx: {k: 'flood', strength: 2}})],
  ['chasm-frost', AT('hollowmere', 2.4, {wx: {k: 'frost', strength: 2}})],
  ['chasm-crypt', AT('palewatch', 1.6, {})]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (const h of Object.values(g.heroes)) h.lv = Math.max(h.lv || 1, 30); });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
