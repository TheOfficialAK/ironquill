// Furniture that spans cells (U9 in R1), phone-sized: buildings opened where lines of one-cell pieces used to stand (an
// inn's bar, a tavern's, a trading post's desks, a counting house), the town's own at evening; run it against a build
// before and after for the pairs. Usage: node tools/shots330spans.cjs <outdir> [port] [prefix] [list]
//   list: place:svc,...  (default town:inn,town:tavern,highmoor:tradepost,saltmere:tradepost,highmoor:countinghouse)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/spans', PORT = process.argv[3] || process.env.PORT || '8873', PRE = process.argv[4] || '', LIST = (process.argv[5] || 'town:inn,town:tavern,highmoor:tradepost,saltmere:tradepost,highmoor:countinghouse').split(',');
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await p.waitForTimeout(2500);
  for (const it of LIST){ const [place, svc] = it.split(':');
    const r = await p.evaluate(async ([place, svc]) => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
      for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
      g.clock = Math.floor(g.clock/R.DAY)*R.DAY + 14*75 + R.DAY;
      q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'town', place}); q.zoom(1.6, 'town');
      for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250);
      const t = q.town, B = (t.bySvc[svc] || [])[0]; if (!B) return 'no ' + svc; const idx = t.closed.indexOf(B); const all = (t.L.d.objs || []).concat(t.L.objs || []), inB = o => o.x >= B.x && o.x < B.x + B.w && o.y >= B.y && o.y < B.y + B.h, F = all.find(o => inB(o) && /^(barcounter|counter$)/.test(o.type)) || all.find(o => inB(o) && /^(countdesk|shopcounter)/.test(o.type)); t.cam = F ? [F.x + (F.w || 1)/2, F.y + (F.h || 1)/2] : [B.x + B.w/2, B.y + B.h/2];      /* (on the bar or the counter where there is one) */ t.openFor = () => new Set([idx]); await wait(2500); return B.name || svc; }, [place, svc]);
    console.log(it, r); await p.screenshot({path: `${OUT}/${PRE}${place}_${svc}.png`}); }
  await b.close(); })();
