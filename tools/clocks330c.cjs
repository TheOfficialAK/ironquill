// Both clocks run together in a dungeon night (iq-m5-330c; the user, 23 Nov: asleep inside, the dungeon's time ran four
// times faster but the header's did not). The real game in a browser: a contract played to a night's sleep inside, then
// the speed set to 1 and the realm's clock (the header's) and the contract's (the card's time inside) read over a few
// seconds of real time: both must advance alike, four times the game's own pace. Prints "both clocks run together" or FAIL.
// Usage: node tools/clocks330c.cjs [port]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const PORT = process.argv[2] || process.env.PORT || '19333';
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  const r = await p.evaluate(async () => { const q = window.__iq, wait = ms => new Promise(z => setTimeout(z, ms));
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    for (const h of Object.values(q.guild.heroes)) h.lv = Math.max(h.lv || 1, 75);
    let got = null;
    for (let seed = 1; seed <= 6 && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
      q.testRun({seed: seed*131, site: 'orra', pzAvoid: []}); const run = q.run;
      for (let i = 0; i < 9000 && !run.result; i++){ q.step(8); if (run.busy && run.busy.kind === 'night' && run.busy.phase === 'sleep' && run.busy.t > 5 && !run.busy.inFight){ got = seed; break; } } }
    if (!got) return {setup: 'no night inside was reached'};
    q.hud.modal = null; q.setSpeed(1); await wait(500); const out = [];
    for (let i = 0; i < 3; i++){ if (!(q.run.busy && q.run.busy.phase === 'sleep')) break; const c0 = q.guild.clock, t0 = q.run.t, w0 = performance.now(); await wait(2000); out.push({realm: q.guild.clock - c0, run: q.run.t - t0, real: (performance.now() - w0)/1000}); }
    return {out}; });
  const bad = [];
  if (r.setup) bad.push('setup: ' + r.setup); else if (!r.out.length) bad.push('setup: the night ended before it could be timed');
  for (const s of r.out || []){ const a = s.realm/s.real, d = s.run/s.real;
    if (Math.abs(a - d) > .08*Math.max(a, d)) bad.push(`asleep inside, the realm's clock ran ${a.toFixed(2)} a second and the dungeon's ${d.toFixed(2)}: they parted`);
    if (d < 4.5) bad.push(`asleep inside, the dungeon's clock ran only ${d.toFixed(2)} a second (a quiet night runs at least four times the game's pace, 6)`); }
  if (errs.length) bad.push('page errors: ' + [...new Set(errs)].slice(0, 3).join(' | '));
  console.log(bad.length ? 'FAIL\n' + bad.join('\n') : `both clocks run together (${(r.out || []).map(s => (s.realm/s.real).toFixed(2) + '/' + (s.run/s.real).toFixed(2)).join(', ')} a second)`);
  await b.close(); process.exit(bad.length ? 1 : 0); })();
