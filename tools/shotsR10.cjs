// R10, the finale and the Unending: the finale's beats on a phone (each beat shot at a moment into it), the card after,
// the Hall of Fame's WATCH AGAIN. Serve the folder first (python3 -m http.server <port>).
// Usage: node tools/shotsR10.cjs <outdir> [prefix] [port] [names] [last]     (last: boss, rank, ash, top, extra)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsR10', PRE = process.argv[3] || 'r10', PORT = process.argv[4] || process.env.PORT || '19399', ONLY = process.argv[5] ? process.argv[5].split(',') : null, LAST = process.argv[6] || 'boss';
const BEATS = [['f1-hold', 4], ['f2-last', 12], ['f3-marks', 18.5], ['f3-marks-b', 23.3], ['f3-marks-c', 26], ['f4-beacons', 37], ['f5-quarter', 49], ['f6-table', 55], ['f7-banner', 65], ['f8-rise', 75.5], ['f8-roots', 78.4]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); if (m.text().startsWith('FIN')) console.log(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; if (q.startTest) q.startTest(null); });
  await p.waitForTimeout(1500);
  await p.evaluate(async ([LAST, EXTRA]) => { const q = window.__iq, g = q.guild, EG = await import('/src/sim/endgame.js'); q.hud.catchUp = null; g.realm.welcomed = true; g.realm.rank = 'S';
    const E = EG.fixEnd(g); for (const [k] of EG.NEEDS) E.met[k] = 1; E.met[LAST] = 2; E.last = LAST; E.done = 2; if (EXTRA) E.extra = EXTRA;
    const R = await import('/src/sim/realm.js'), H = await import('/src/sim/hall.js');      // an end-game guild: the whole map charted, every room at its top tier
    for (const s of R.SITES) g.realm.sites[s.id] = Object.assign(g.realm.sites[s.id] || {clears: 1, visits: 1, last: null, quietUntil: 0, grown: 0}, {state: 'charted'});
    for (const k of Object.keys(H.ROOMS)) g.rooms[k] = H.maxTier ? H.maxTier(k) : 5;
    { const SV = await import('/src/sim/services.js'), NM = await import('/src/sim/names.js'), HH = await import('/src/sim/household.js'), RN = await import('/src/sim/rng.js'), r = RN.rng(4242), CL = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard'];      // an end-game roster and household, so the hall is full as it would be
      for (let i = 0; i < 36; i++){ const cls = CL[i % CL.length]; SV.joinGuild(g, {name: NM.heroName(r, cls, NM.namesInUse ? NM.namesInUse(g) : new Set(Object.keys(g.heroes))), cls, traits: [], acumen: .6, lv: 70 + (i % 25)}, 'test'); }
      for (const role of Object.keys(HH.ROLES)) for (let k = 0; k < 1; k++){ const m = HH.hireHelper(g, role, 'test'); if (m){ m.state = 'home'; m.at = 0; m.joined = 0; } } } }, [LAST, process.env.EXTRA || null]);
  const FIN = () => p.evaluate(() => { const F = globalThis.__IQ_FINALE; return {on: F.on, t: F.t, jobs: F.jobs.length}; });
  for (let i = 0; i < 80 && !(await FIN()).on; i++) await p.waitForTimeout(250);
  for (let i = 0; i < 200 && (await FIN()).jobs; i++) await p.waitForTimeout(250);
  console.log('FIN built', JSON.stringify(await FIN()));
  for (const [n, t] of BEATS){ if (ONLY && !ONLY.includes(n)) continue; await p.evaluate(t => { globalThis.__IQ_FINALE.t = t; }, t); await p.waitForTimeout(700);
    await p.screenshot({path: `${OUT}/${PRE}-${n}.png`}); console.log(n, 'ok'); }
  await p.evaluate(() => { globalThis.__IQ_FINALE.t = 79.95; }); await p.waitForTimeout(1500);
  await p.screenshot({path: `${OUT}/${PRE}-f9-card.png`}); console.log('f9-card', JSON.stringify(await FIN()), JSON.stringify(await p.evaluate(() => window.__iq.guild.realm.finale)).slice(0, 120));
  if (errs.length) console.log('ERRORS\n' + errs.slice(0, 8).join('\n')); await b.close();
})();
