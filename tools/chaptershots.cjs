// The chapter houses in the real game (CQ5): in each of the four cities at stages I and III, the house open with its walls
// cut away and its people at work, and zoomed out whole. Serve the folder first.
// Usage: node tools/chaptershots.cjs <outdir> [port] [cities]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/chaptershots', PORT = process.argv[3] || process.env.PORT || '19361', ONLY = process.argv[4] ? process.argv[4].split(',') : ['highmoor', 'saltmere', 'cinderhold', 'hrimgard'];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const res = await p.evaluate(async ONLY => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild, CH = await import('/src/sim/chapter.js'); g.realm.rank = 'A'; g.realm.renown = 260000; g.gold = 9e6; g.clock = (Math.floor(g.clock/1800) + 1)*1800 + 1800*11/24;
    for (const id of ONLY){ g.life.places[id] = Object.assign({visits: 3, regard: 20, price: 1, fest: -1, last: -1}, g.life.places[id] || {}); }
    return ONLY.map(id => [id, CH.buyChapter(g, id, 'you')]); }, ONLY);
  console.log('bought:', JSON.stringify(res));
  for (const id of ONLY) for (const st of [1, 3]){
    await p.evaluate(async ([id, st]) => { const q = window.__iq, g = q.guild, C = g.realm.chapters[id], w = (g.realm.works[id] || []).find(x => x.id === 'chapter');
      C.ready = 0; C.begin = 0; if (w) w.begin = 0; q.advance(75); C.stage = st; delete C.up; if (w){ w.done = w.done || 1; w.stage = st; delete w.raise; } q.advance(75); }, [id, st]);
    for (const [z, nm] of [[1.3, 'inside']]){
      await p.evaluate(async ([id, z]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.hud.modal = null; q.hud.open({k: 'town', place: id}); await wait(3500);
        const t = q.town, wk = (t.L.works || []).find(x => x.work.kind === 'chapterhouse'), R = wk ? wk.rect : null; t.cam = R ? [R.x + R.w/2 - 3, R.y + R.h/2 - 4] : t.L.square.slice(); q.zoom(z, 'town'); q.setSpeed(1); await wait(4000); q.setSpeed(0); }, [id, z]);
      await p.screenshot({path: `${OUT}/${id}-s${st}-${nm}.png`}); console.log(id, st, nm); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 8)); await b.close(); })();
