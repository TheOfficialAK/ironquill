// The new country at phone size (iq-m5-187, the epic quests' E3): the northern band on the realm map (zoomed out, the
// High Fells, the Rimefields, Whitecrown, the Deepweald and the Ashblight, the trails, Karrowdeep's gates, Larkspire's
// lights before it is reached and the town on the map after, the dashed way once walked; by day, in winter and at night)
// and the three places walked into (Cragfoot, Fernhythe, Larkspire: the square, the edge and the town zoomed out; night).
// Usage: node tools/northshots190.cjs <outdir> [port] [only,prefixes]   (PERF=1: the band's bake and frame times)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/north190', PORT = process.argv[3] || process.env.PORT || '8872', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const days = await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); const g = q.guild; g.realm.seed = 1; g.realm.welcomed = true; let clear = 0; for (let d = 60; d < 200 && !clear; d++) if (R.weatherAt(g, d).k === 'clear') clear = d; let winter = 0; for (let d = 9*28 + 10; d < 12*28 && !winter; d++) if (R.weatherAt(g, d).k === 'clear') winter = d;
    for (const s of R.SITES) if (!g.realm.sites[s.id]) g.realm.sites[s.id] = {state: 'charted', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0};
    q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 1200)); return {clear, winter}; });
  if (process.env.PERF){ const r = await p.evaluate(async () => { const q = window.__iq, g = q.guild, M = q.realm; globalThis.__IQ_RB = {}; const cv = document.createElement('canvas'); cv.width = 402; cv.height = 700; const o = cv.getContext('2d'); const out = {};
      for (const [name, cam] of [['south', [2250, 1950]], ['fells', [1100, -500]], ['weald', [3300, -500]]]){ M.zoom = 2; M.cam = cam.slice(); M.follow = false; if (M.world){ M.world.chunks.clear(); M.world.order = []; } M.warm = false; const bk = [0];
        let t0 = performance.now(); for (let k = 0; k < 400 && !M.warm; k++){ const a = performance.now(); M.draw(o, g, cv.width, cv.height, k/20); bk.push(performance.now() - a); } const make = performance.now() - t0, fr = [];
        for (let k = 0; k < 60; k++){ M.cam[0] += 2; const a = performance.now(); M.draw(o, g, cv.width, cv.height, 20 + k/20); fr.push(performance.now() - a); } fr.sort((a, b) => a - b); bk.sort((a, b) => a - b);
        out[name] = {warm: +make.toFixed(0), bakeFrameMax: +bk[bk.length - 1].toFixed(1), frameMed: +fr[30].toFixed(1), frame90: +fr[54].toFixed(1)}; }
      const RB = globalThis.__IQ_RB; out.bake = RB && RB.n ? {chunks: RB.n, ground: +(RB.ground/RB.n).toFixed(1), place: +(RB.place/RB.n).toFixed(1), paint: +(RB.paint/RB.n).toFixed(1), items: Math.round(RB.items/RB.n)} : null; return out; });
    console.log(JSON.stringify(r)); await b.close(); return; }
  const V = [['map-band', 2100, -300, 1, 'clear', 11], ['map-fells', 1050, -420, 2, 'clear', 11], ['map-whitecrown-winter', 1020, -480, 2, 'winter', 12], ['map-rimefields', 720, -800, 2, 'clear', 11],
    ['map-cragtrail', 820, 600, 2, 'clear', 11], ['map-westdoor', 960, 980, 3, 'clear', 11], ['map-eastgate', 2400, 520, 3, 'clear', 11], ['map-weald', 3350, -420, 2, 'clear', 11], ['map-fernhythe', 3250, 120, 2, 'clear', 11],
    ['map-larkspire-hidden-night', 3460, -640, 3, 'clear', 22.5], ['map-blight', 2780, -200, 2, 'clear', 11], ['map-edge-cinder', 2300, 150, 1.5, 'clear', 11]];
  let n = 0;
  const shot = async (name, x, y, Z, day, hour, pre) => { if (ONLY && !ONLY.some(o => name.startsWith(o))) return; n++;
    try { await p.evaluate(async ({x, y, Z, day, hour, pre}) => { const q = window.__iq, g = q.guild; if (pre) await (new Function('q', 'g', 'return (async () => {' + pre + '})()'))(q, g); q.hud.modal = {k: 'realm'}; g.clock = (day - 1)*1800 + Math.round(hour*75);
        const M = q.realm; M.clouds.length = 0; M.rain.length = 0; M.zoom = Z; M.cam = [x, y]; M.follow = false; if (q.hud.banner) q.hud.banner = null; await new Promise(r => setTimeout(r, 900)); for (let k = 0; k < 80 && !M.warm; k++) await new Promise(r => setTimeout(r, 200)); await new Promise(r => setTimeout(r, 700)); }, {x, y, Z, day: days[day], hour, pre});
      await p.screenshot({path: `${OUT}/${name}.png`}); } catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 3).join(' | ')); } };
  for (const v of V) await shot(...v);
  // reached: Larkspire on the map, and the way under the mountains walked
  const reach = `const CH = await import('/src/sim/changes.js'); g.realm.epics = {reached: {larkspire: true}, walked: {karrow: true}}; CH.syncDyn(g);`;
  await shot('map-larkspire-reached', 3460, -640, 3, 'clear', 11, reach); await shot('map-karrow-walked', 1700, 750, 1, 'clear', 11, '');
  // the places walked into
  const open = place => `q.hud.watchScene = false; q.hud.open({k: 'town', place: '${place}'}); for (let i = 0; i < 200 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === '${place}'); i++) await wait(250); await wait(1500); q.hud.modal = {k: 'town', place: '${place}'};`;
  const look = (find, z) => `{ const L = q.town.L, B = L.bld; const c = (${find})(L, B); if (!c) return 'none'; q.town.cam = c; q.zoom(${z}, 'town'); await wait(1400); for (let i = 0, ok = 0; i < 80 && ok < 4; i++){ await wait(200); ok = q.town.skipped ? 0 : ok + 1; } await wait(500); }`;
  const run = async (js, file) => { if (file && ONLY && !ONLY.some(o => file.split('/').pop().startsWith(o))) return; const r = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); try { return await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); } catch (e) { return 'ERR ' + String(e.stack).split('\n').slice(0, 4).join(' | '); } }, js);
    if (typeof r === 'string' && r.startsWith('ERR')){ console.log(file, r); return; } if (r === 'none') return; if (file){ await p.screenshot({path: file}); n++; } };
  const at = (day, hour) => `{ const g = q.guild; g.clock = (${days.clear} - 1)*1800 + ${hour}*75; q.advance(1); }`;
  const SQ = `L => L.square.slice()`, EDGE = `(L, B) => { const s = L.square; let best = null, bd = -1; for (const b of B) if (b.svc === 'home'){ const d = Math.hypot(b.x - s[0], b.y - s[1]); if (d > bd){ bd = d; best = b; } } return best && [best.x + best.w/2, best.y + best.h + 2]; }`;
  const TREES = `(L) => { const o = L.d.objs || L.objs || []; const t = o.find(q => q.type === 'treehall') || o.find(q => q.type === 'gianttree'); return t ? [t.x + 1.5, t.y + 3] : null; }`;
  const FALLS = `(L) => { const o = L.d.objs || L.objs || []; const t = o.find(q => q.type === 'waterfall'); return t ? [t.x + 1.5, t.y + 2] : null; }`;
  for (const id of ['cragfoot', 'fernhythe', 'larkspire']){ if (ONLY && !ONLY.some(o => o.startsWith('town') || o.startsWith(id))) continue;
    await run(at(0, 11) + open(id), null);
    await run(look(SQ, 1.6), `${OUT}/town-${id}-square.png`); await run(look(EDGE, 1.4), `${OUT}/town-${id}-edge.png`); await run(look(SQ, .8), `${OUT}/town-${id}-wide.png`);
    if (id === 'larkspire'){ await run(look(TREES, 1.4), `${OUT}/town-${id}-halls.png`); await run(look(FALLS, 1.4), `${OUT}/town-${id}-falls.png`); }
    await run(at(0, 22) + 'await wait(1500);', null); await run(look(SQ, 1.4), `${OUT}/town-${id}-night.png`); }
  console.log(n, 'shots'); if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
