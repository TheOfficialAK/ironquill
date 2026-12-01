// R7, the visual sweep (VS1): real in-game shots of every surface, the camera on the people sitting, lying and working (where
// the faults the sweep hunts show: people beside what they use, pieces clipping, depth order, seams), at phone size.
// Usage: node tools/sweep7.cjs <dir> [port] [surfaces]   surfaces: town (more to come, one by one)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [DIR, PORT, ONLY] = [process.argv[2], process.argv[3] || '8873', process.argv[4] || 'town'];
const TOWNS = ['greywater', 'highmoor', 'saltmere', 'cinderhold', 'millbrook', 'hrimgard'];
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  if (ONLY.includes('town')) for (const place of TOWNS) for (const hour of [11, 21]){
    const spots = await p.evaluate(async ([place, hour]) => { const q = window.__iq, G = q.guild, DAY = 1800; G.realm.rank = 'C'; G.realm.welcomed = true;
      G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place, party: Object.keys(G.heroes).slice(0, 4), carry: [], arrived: G.clock, restUntil: G.clock + 9e9});
      for (const h of Object.values(G.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
      const day = Math.floor(G.clock/DAY) + 1; G.clock = day*DAY + hour*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY);
      q.hud.modal = null; q.hud.open({k: 'town', place}); q.setSpeed(2); await new Promise(r => setTimeout(r, 9000)); q.setSpeed(0);
      const t = q.town, ws = [...t.walkers.values()], busy = ws.filter(w => w.seated || w.bedAt || w.task || w.sitWork);
      const CM = await import('/src/view/citymap.js'), inB = (b, w) => w.x >= b.x && w.x < b.x + b.w && w.y >= b.y && w.y < b.y + b.h;
      const pick = [], near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 6, add = at => { if (!pick.some(s => near(s, at))) pick.push(at); };
      for (const w of busy){ if (pick.length >= 2) break; if (!t.closed.some(b => inB(b, w))) add([w.x, w.y]); }      // busy out of doors
      for (const B of t.closed.filter(b => CM.peekable(b) && busy.some(w => inB(b, w)))){ if (pick.length >= 4) break; add([B.x + B.w/2 - 1, B.y + B.h/2 - 1]); }      // a building heroes visit, people at work inside: panned to, it opens
      return {spots: pick, busy: busy.length, all: ws.length}; }, [place, hour]);
    for (const [k, at] of spots.spots.entries()){ await p.evaluate(at => { const t = window.__iq.town; t.cam = at.slice(); window.__iq.zoom(2.25, 'town'); window.__iq.setSpeed(1); }, at); await p.waitForTimeout(1800); await p.evaluate(() => window.__iq.setSpeed(0));      // (the town's tick runs only with time: the peek opens in it)
      await p.screenshot({path: path.join(DIR, `town-${place}-${hour}-${k}.png`)}); }
    console.log(place, hour, 'busy', spots.busy, 'of', spots.all, 'shots', spots.spots.length); }
  if (errs.length) console.log('page errors', errs.slice(0, 5)); await b.close(); })();
