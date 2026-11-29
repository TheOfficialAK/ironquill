// Snow lying on the buildings, before and after (M6.7, iq-m5-352; the user, 29 Nov: "for snow on buildings it has to
// look real not just the roof shaded or washed white"): Kettlewick, Greywater and Highmoor in Deepwinter, the Guild
// Quarter by day and night, Candlemark in Greywater (the thaw) and Frostmoot in Kettlewick (the first dusting), and the realm map
// zoomed in on Greywater and on Kettlewick. Built on tools/shots336k.cjs.
// Usage: node tools/roofsnow352.cjs <outdir> <port> [prefix] [only]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/snow336k', PORT = process.argv[3] || '8765', PRE = process.argv[4] || '', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch({args: ['--disable-gpu-vsync']}), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.worldCanvas, null, {timeout: 120000}); await p.waitForTimeout(1500);
  const days = await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    const g = q.guild; g.realm.seed = 1; g.realm.welcomed = true; g.realm.rank = 'C'; g.rooms = Object.assign(g.rooms || {}, {forge: 3, barracks: 3, tavern: 3, infirmary: 2, archive: 2, trophy: 2, vault: 2, maproom: 2, armoury: 2, chapel: 2, yard: 2});
    const find = (lo, hi, ok) => { for (let d = lo; d < hi; d++) if (ok(R.weatherAt(g, d), R.weatherAt(g, d - 1))) return d; return 0; };
    return {clear: find(286, 308, (W, P) => W.k === 'clear' && P.k === 'clear'), thaw: find(312, 336, W => W.k === 'clear'), first: find(254, 278, W => W.k === 'clear')}; });
  console.log('days', JSON.stringify(days));
  const at = (day, hour) => `g.clock = (${day} - 1)*DAY + Math.round(${hour}*75); g.realm.lastHour = Math.floor(g.clock/75); g.realm.lastDay = Math.floor(g.clock/DAY);`;
  const wait = 'const wait = ms => new Promise(r => setTimeout(r, ms));';
  const SET = {
    town: place => `q.hud.watchScene = false; g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: '${place}', party: Object.keys(g.heroes).slice(0, 4), carry: [], arrived: g.clock, readyAt: g.clock + 20*DAY});
      q.hud.open({k: 'town', place: '${place}'}); for (let i = 0; i < 240 && !(q.town && q.town.ready && q.town.place === '${place}' && q.hud.arriving == null); i++) await wait(250); q.town.cam = q.town.L.square.slice(); q.town.cam[1] += 3; await wait(600);`,
    scene: () => `q.hud.modal = null; await q.testScene('pedlar', 1); q.hud.watchScene = true; await wait(1500);`,
    hall: () => `q.hud.watchScene = false; q.hud.modal = null; { const V = await import('/src/sim/vault.js'), R = V.fixVault(g); R.live = null; R.plan = null; R.protectUntil = 1e12; if (g.realm.cult) g.realm.cult.threat = 0; } q.hud.open({k: 'hallmap'}); await wait(800); const H = q.hall; for (let i = 0; i < 60 && !(H.L && H.closed); i++) await wait(150); const B = H.L.rooms.court || H.L.rooms.great; H.cam = [B.x + B.w/2, B.y + B.h/2 + 4]; await wait(600);`};
  SET.realm = at => `q.hud.watchScene = false; q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(800); const M = q.realm; M.follow = false; M.cam = [${at[0]}, ${at[1]}]; q.zoom(${at[2]}, 'realm'); M.zoom = ${at[2]}; for (let k = 0; k < 120; k++){ await new Promise(r => requestAnimationFrame(r)); if (k > 20 && M.warm) break; } await wait(600);`;
  const CASES = [
    {name: 'kettlewick-day', surf: 'town', arg: 'kettlewick', day: days.clear, hour: 11}, {name: 'kettlewick-night', surf: 'town', arg: 'kettlewick', day: days.clear, hour: 22},
    {name: 'greywater-day', surf: 'town', arg: 'town', day: days.clear, hour: 11}, {name: 'greywater-night', surf: 'town', arg: 'town', day: days.clear, hour: 22},
    {name: 'highmoor-day', surf: 'town', arg: 'highmoor', day: days.clear, hour: 11},
    {name: 'quarter-day', surf: 'hall', arg: null, day: days.clear, hour: 11}, {name: 'quarter-night', surf: 'hall', arg: null, day: days.clear, hour: 22},
    {name: 'greywater-thaw', surf: 'town', arg: 'town', day: days.thaw, hour: 11}, {name: 'kettlewick-first', surf: 'town', arg: 'kettlewick', day: days.first, hour: 11},
    {name: 'map-greywater', surf: 'realm', arg: [618, 3100, 3.5], day: days.clear, hour: 11}, {name: 'map-kettlewick', surf: 'realm', arg: [1300, -150, 3.5], day: days.clear, hour: 11}];
  const out = {};
  for (const C of CASES){ if (ONLY && !ONLY.some(o => C.name.startsWith(o))) continue;
    const setup = C.surf === 'town' ? SET.town(C.arg) : C.surf === 'realm' ? SET.realm(C.arg) : SET.hall();
    try {
      await p.evaluate(new Function(`return (async () => { const q = window.__iq, g = q.guild, DAY = 1800; ${wait} q.setSpeed(1); ${at(C.day, C.hour)} ${setup} ${at(C.day, C.hour)} ${C.surf === 'realm' ? '' : `q.zoom(${C.surf === 'hall' ? .55 : 1}, '${C.surf}');`} await wait(${+(process.env.WAITMS || 2600)}); })()`));
      const r = await p.evaluate(() => { const cv = window.__iq.worldCanvas, W = cv.width, H = cv.height, im = cv.getContext('2d').getImageData(Math.floor(W*.15), Math.floor(H*.3), Math.floor(W*.7), Math.floor(H*.4)).data;
        let s = 0, s2 = 0, n = 0, wh = 0; for (let i = 0; i < im.length; i += 4){ const v = im[i]*.299 + im[i + 1]*.587 + im[i + 2]*.114; s += v; s2 += v*v; n++; if (im[i] > 200 && im[i + 1] > 200 && im[i + 2] > 205) wh++; }
        const m = s/n; return {mean: +m.toFixed(1), sd: +Math.sqrt(s2/n - m*m).toFixed(1), white: +(wh/n*100).toFixed(1)}; });
      await p.screenshot({path: `${OUT}/${PRE}${C.name}.png`}); out[C.name] = r; console.log(C.name.padEnd(22), JSON.stringify(r));
    } catch (e){ console.log(C.name, 'error', String(e).slice(0, 200)); } }
  if (errs.length) console.log('page errors:', errs.slice(0, 6).join(' | '));
  require('fs').writeFileSync(`${OUT}/${PRE}roofsnow352.json`, JSON.stringify(out, null, 1));
  await b.close();
})();
