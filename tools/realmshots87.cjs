// The realm map raised to Cinderhold's standard (iq-m5-087, the user's 3 Nov: "make sure the realm map looks equally good
// too"): each region by day, at night and in fog, the four great places up close, and the map zoomed out, at phone size,
// from one fixed realm and one fixed spring day so a before and an after can be laid side by side.
// Usage: node tools/realmshots87.cjs <outdir> <port> [names]       (names: only views whose name starts with one of these)
//        PERF=1 node tools/realmshots87.cjs <outdir> <port>          (bake and frame times instead of shots)
//        PERF=1 LUSH=0 node tools/realmshots87.cjs <outdir> <port>   (the same with iq-m5-195's lushness pass switched off)
//        PERF=1 LUSH=d209 node tools/realmshots87.cjs <outdir> <port> (the same with only iq-m5-209's fen and Cinder dressing and the Heartland's lighter hedges off)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots87', PORT = process.argv[3] || '8872', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  await p.evaluate(() => { const q = window.__iq; if (q.guild && q.guild.realm) q.guild.realm.welcomed = true; });      // (the new guild's welcome card closed, so the map is seen whole: R7)
  // one realm (seed 1) and three spring days from it: a clear one, a foggy one and a wet one
  const days = await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); const g = q.guild; g.realm.seed = 1; const out = {};
    for (let d = 3; d < 80; d++){ const k = R.weatherAt(g, d).k; if (!out[k]) out[k] = d; }
    for (const s of R.SITES) if (!g.realm.sites[s.id]) g.realm.sites[s.id] = {state: 'charted', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0};
    q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 1200)); return out; });
  console.log('days', JSON.stringify(days));
  if (process.env.PERF){ // bake times (a fresh world, the same chunks) and frame times (standing still and panning)
    const r = await p.evaluate(async (LUSH) => { const q = window.__iq, g = q.guild, M = q.realm, R = await import('/src/sim/realm.js'); if (LUSH === '0' || LUSH === 'd209'){ const D = await import('/src/view/realmdress209.js'); D.DRESS209.on = false; } if (LUSH === '0'){ const RM = await import('/src/view/realmmap.js'); if (RM.LUSH_TUNE) RM.LUSH_TUNE.on = false; }      // (LUSH=0: the open country without iq-m5-195's lushness pass, for a before)
      g.clock = (6 - 1)*1800 + 11*75; globalThis.__IQ_RB = {}; M.world = null; M.seed = null; const t0 = performance.now(); M.ensure(g); const make = performance.now() - t0;
      const pts = [[620, 2660], [2250, 1950], [1850, 2980], [2400, 700], [800, 900], [3500, 2350]], bake = [];
      // each chunk baked six times, its least time kept (the machine is shared: the least is the fairest measure)
      const best = []; for (let rep = 0; rep < 6; rep++){ let k = 0; for (const [x, y] of pts) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++, k++){ const i = Math.floor(x/192) + di, j = Math.floor(y/192) + dj, t = performance.now(); M.world.bake(i, j); const d = performance.now() - t; best[k] = Math.min(best[k] == null ? 1e9 : best[k], d); } }
      bake.push(...best); globalThis.__IQ_GRP = pts.map((p, gi) => +best.slice(gi*9, gi*9 + 9).reduce((s, v) => s + v, 0).toFixed(0));
      bake.sort((a, b2) => a - b2); const med = a => a[Math.floor(a.length/2)], sum = a => a.reduce((s, v) => s + v, 0);
      const cv = document.createElement('canvas'); cv.width = 402*2; cv.height = 874*2; const o = cv.getContext('2d'), frames = {};
      for (const [name, hour, pan] of [['day', 11, 0], ['night', 23.5, 0], ['dayPan', 11, 1]]){ g.clock = (6 - 1)*1800 + hour*75; M.zoom = 2; M.cam = [2250, 1950]; M.follow = false;
        for (let k = 0; k < 400 && !M.warm; k++){ M.draw(o, g, cv.width, cv.height, k/20); M.tick(g, .05, hour); }
        let bm = 1e9, bp = 1e9; for (let rep = 0; rep < 3; rep++){ const ts = []; M.cam = [2250, 1950]; for (let k = 0; k < 60; k++){ if (pan) M.cam[0] += 3; M.tick(g, .05, hour); const t = performance.now(); M.draw(o, g, cv.width, cv.height, 10 + k/20); ts.push(performance.now() - t); }
          ts.sort((a, b2) => a - b2); bm = Math.min(bm, med(ts)); bp = Math.min(bp, ts[Math.floor(ts.length*.9)]); }
        frames[name] = {med: +bm.toFixed(2), p90: +bp.toFixed(2)}; }
      { // fog: the same view on a foggy day, if there is one in the spring
        let d = 0; for (let k = 3; k < 80 && !d; k++) if (R.weatherAt(g, k).k === 'fog') d = k;
        if (d){ g.clock = (d - 1)*1800 + 8*75; M.cam = [1850, 2980]; for (let k = 0; k < 400 && !M.warm; k++){ M.draw(o, g, cv.width, cv.height, k/20); M.tick(g, .05, 8); }
          let bm = 1e9, bp = 1e9; for (let rep = 0; rep < 3; rep++){ const ts = []; for (let k = 0; k < 60; k++){ M.tick(g, .05, 8); const t = performance.now(); M.draw(o, g, cv.width, cv.height, 10 + k/20); ts.push(performance.now() - t); } ts.sort((a, b2) => a - b2); bm = Math.min(bm, med(ts)); bp = Math.min(bp, ts[Math.floor(ts.length*.9)]); }
          frames.fog = {med: +bm.toFixed(2), p90: +bp.toFixed(2)}; } }
      const RB = globalThis.__IQ_RB; globalThis.__IQ_RB = null; return {groups: globalThis.__IQ_GRP, parts: RB && RB.n ? {ground: +(RB.ground/RB.n).toFixed(1), place: +(RB.place/RB.n).toFixed(1), paint: +(RB.paint/RB.n).toFixed(1), items: Math.round(RB.items/RB.n)} : null, make: +make.toFixed(1), bakeMed: +med(bake).toFixed(1), bakeMax: +bake[bake.length - 1].toFixed(1), bakeSum: +sum(bake).toFixed(0), n: bake.length, frames}; }, process.env.LUSH || '1');
    console.log(JSON.stringify(r)); if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10)); await b.close(); return; }
  const V = [];
  const RG = {vellmarch: [620, 2560], heartland: [2250, 1950], gloamfen: [1850, 2980], cinder: [2400, 700], frostspine: [800, 900], coast: [3640, 2300]};
  for (const [id, [x, y]] of Object.entries(RG)){ V.push([`${id}-day`, x, y, 2, days.clear, 11]); V.push([`${id}-night`, x, y, 2, days.clear, 23.5]); V.push([`${id}-fog`, x, y, 2, days.fog || days.cloud, 8]); }
  V.push(['frostspine-rain', 800, 900, 2, days.rain, 13], ['gloamfen-dawn', 1850, 2980, 2, days.clear, 6.2], ['heartland-dusk', 2250, 1950, 2, days.clear, 19.6], ['vellmarch-late', 620, 2560, 2, days.clear, 2]);
  const towns = await p.evaluate(async () => { const R = await import('/src/sim/realm.js'), W = await import('/src/sim/world.js'); const o = {}; for (const id of ['highmoor', 'saltmere', 'cinderhold', 'reedmarsh', 'town', 'hrimgard']){ const pl = W.placeById(id); if (pl) o[id] = R.NODES[pl.node]; } return o; });
  for (const [id, [x, y]] of Object.entries(towns)){ V.push([`town-${id}-day`, x, y, 3, days.clear, 11], [`town-${id}-night`, x, y, 3, days.clear, 22.5]); }
  V.push(['out-vellmarch', 620, 2560, 1, days.clear, 11], ['out-heartland', 2250, 1950, 1, days.clear, 11], ['out-cinder', 2400, 700, 1, days.clear, 11], ['out-night', 2250, 1950, 1, days.clear, 1]);
  let n = 0;
  for (const [name, x, y, Z, day, hour] of V){ if (ONLY && !ONLY.some(o => name.startsWith(o))) continue; n++;
    try { await p.evaluate(async ({x, y, Z, day, hour}) => { const q = window.__iq, g = q.guild; q.hud.modal = {k: 'realm'}; g.clock = (day - 1)*1800 + Math.round(hour*75);
        const M = q.realm; M.clouds.length = 0; M.rain.length = 0; M.zoom = Z; M.cam = [x, y]; M.follow = false; if (q.hud.banner) q.hud.banner = null; await new Promise(r => setTimeout(r, 900)); for (let k = 0; k < 60 && !M.warm; k++) await new Promise(r => setTimeout(r, 200)); await new Promise(r => setTimeout(r, 700)); }, {x, y, Z, day, hour});
      await p.screenshot({path: `${OUT}/${name}.png`}); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 3).join(' | ')); } }
  console.log(V.length, 'views,', n, 'taken'); if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
