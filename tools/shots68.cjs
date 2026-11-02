// Seats and furniture in town (iq-m5-068), phone-sized: a square, a street, a tavern's inside and a home's inside, with
// people sat down in each (on a tree without src/view/seating.js, the same views with nobody seated: the before shots).
// A home is shut by the standing rule, so for its shot the view is told to open it (the shot only).
// Usage: node tools/shots68.cjs <outdir> [prefix] [port] [place]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots68', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8872', PLACE = process.argv[5] || 'town';
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async place => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'town', place}); q.zoom(.8, 'town');
    for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250); }, PLACE);
  for (const view of ['square', 'street', 'tavern', 'home']){
    const said = await p.evaluate(async view => { const q = window.__iq, t = q.town, L = t.L, d = L.d, wait = ms => new Promise(r => setTimeout(r, ms));
      let S = null; try { S = await import('/src/view/seating.js'); } catch (e){ S = null; }
      const hasSeats = !!(S && t.seatBook);
      // where to look
      let cx, cy, B = null, idx = -1;
      if (view === 'square'){ [cx, cy] = L.square; }
      else if (view === 'street'){ const sq = L.square, bs = (L.objs || []).filter(o => (o.type === 'bench' || o.type === 'stonebench') && !o.in && Math.hypot(o.x - sq[0], o.y - sq[1]) > 14).sort((a, b) => Math.hypot(a.x - sq[0], a.y - sq[1]) - Math.hypot(b.x - sq[0], b.y - sq[1]));
        const o = bs[0] || {x: sq[0] + 10, y: sq[1]}; cx = o.x + 1; cy = o.y + .5; }
      else { const list = view === 'tavern' ? (t.bySvc.tavern || t.bySvc.inn || []) : t.homes.filter(h => h.iw >= 4 && h.ih >= 3 && (L.objs || []).some(o => o.in === h && o.type === 'chair')).concat(t.homes);
        B = list[0]; idx = t.closed.indexOf(B); cx = B.x + B.w/2; cy = B.y + B.h/2; if (idx >= 0) t.openFor = () => new Set([idx]); if (view === 'home') B.svc = 'home (opened for the shot)'; }
      t.cam = [cx, cy]; q.zoom(view === 'square' ? 2 : 3, 'town'); await wait(1200);
      let n = 0;
      if (hasSeats){ let SB = t.seatBook(); if (view === 'home'){ const SE = await import('/src/world/seats.js'); SB = new SE.SeatBook(SE.seatsOf(d, (L.objs || []).concat(L.r3 || []))); }      // (a home's seats are left out of the town's book: homes stay shut)
        const inB = s => !B || (s.cell[0] >= B.x && s.cell[0] < B.x + B.w && s.cell[1] >= B.y && s.cell[1] < B.y + B.h);
        const spots = SB.all(cx, cy, B ? Math.max(B.w, B.h) : 11, inB).filter(s => !SB.taken(s)).slice(0, view === 'home' ? 3 : 6);
        const people = [...t.walkers.values()].filter(w => !w.animal && !w.cart && !w.cast && !w.seated && !w.seatGo && (w.layers || w.rival || w.hero));
        for (const s of spots){ const w = people[n]; if (!w) break; w.path = null; w.task = null; w.next = null; w.x = w.px = s.ap[0]; w.y = w.py = s.ap[1]; w.away = false; w.outOfTown = false;
          if (S.book(w, s, SB)){ S.land(w, SB); w.wait = 9999; n++; } } }
      await wait(2500); return `${view}: ${hasSeats ? n + ' sat' : 'no seating'}${B ? ' in ' + (B.name || B.svc) : ''}`; }, view);
    console.log(said); await p.screenshot({path: `${OUT}/${PRE}_${PLACE}_${view}.png`}); }
  await b.close();
})();
