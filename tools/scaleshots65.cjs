// People against the furniture (iq-m5-065, the user's point 13: "benches are tiny and not proportional to the heroes'
// size"): in a town, a townsperson sat on a bench and another stood by it, close up; in the hall, a hero sat at the
// tavern's table. Before/after: serve each tree on its own port and run this against both.
// Usage: node tools/scaleshots65.cjs <outdir> [prefix] [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/scale65', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8865';
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  for (const [name, place, kinds] of [['bench-town', 'town', ['bench', 'stonebench']], ['bench-saltmere', 'saltmere', ['bench', 'stonebench']]]){
    const ok = await p.evaluate(async ([place, kinds]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'town', place}); q.zoom(.8, 'town');
      for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250);
      const t = q.town, L = t.L, objs = (L.objs || []).filter(o => kinds.includes(o.type)); if (!objs.length) return 'no bench';
      const sq = L.square || [0, 0], o = objs.sort((a, b) => Math.hypot(a.x - sq[0], a.y - sq[1]) - Math.hypot(b.x - sq[0], b.y - sq[1]))[0];
      const ws = [...t.walkers.values()].filter(w => !w.animal && !w.cart && !w.hero && w.layers).slice(0, 2);
      const cx = o.x + (o.w || 1)/2, cy = o.y + (o.h || 1)/2;
      ws.forEach((w, i) => { w.path = null; w.task = null; w.next = null; w.wait = 9999; w.x = w.px = cx + (i ? 1.2 : 0); w.y = w.py = cy + (i ? .6 : 0); w.anim.work = i ? null : 'sit'; w.facing = 1; w.hold = null; w.freeze = true; });
      t.cam = [cx, cy]; q.zoom(3, 'town'); await wait(1500);
      ws.forEach((w, i) => { w.path = null; w.x = w.px = cx + (i ? 1.2 : 0); w.y = w.py = cy + (i ? .6 : 0); w.anim.work = i ? null : 'sit'; }); await wait(300);
      return o.type + ' ' + o.x + ',' + o.y + ' ' + (o.w || 1) + 'x' + (o.h || 1); }, [place, kinds]);
    console.log(name, ok); await p.screenshot({path: `${OUT}/${PRE}_${name}.png`}); }
  await b.close();
})();
