// Screenshots for iq-m5-069 (the Steward's detour to a smith after a very hard fight) at phone size, 402x874 at 3x: the
// realm card on the road to the smith (where and why, the feed's line, the next stop after it), and the stay there.
// Usage: node tools/shots69.cjs <outdir> [port] [site name]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots69', PORT = process.argv[3] || process.env.PORT || '8873', SITE = process.argv[4] || 'The Kingsroad Catacomb';
// the Company comes out of a very hard contract at SITE: every member's gear has the most mending a fight leaves
const SETUP = `const g = q.guild, R = await import('/src/sim/realm.js'), W = await import('/src/sim/wear.js'), T_ = await import('/src/sim/trip.js'), C = await import('/src/sim/company.js');
  { let k = 0; while (q.run && !q.run.result && k++ < 400) q.step(400); q.hud.showResult = null; }
  const site = R.SITES.find(s => s.name === ${JSON.stringify(SITE)}); g.realm.next = null; C.fixCompany(g);
  const names = g.company.members.filter(n => g.heroes[n]); for (const n of names){ const h = g.heroes[n]; h.injuredUntil = 0; h.lv = Math.max(h.lv || 1, 30); h.worn = {left: W.WEAR.cap, at: g.clock, rate: 1}; }
  q.run = null; g.realm.trip = {phase: 'delve', kind: 'contract', site: site.id, party: names, carry: [], events: [], mods: {}, start: g.clock};
  T_.tripBack(g); if (!g.realm.trip.smithGo) console.log('line no detour from ' + site.name);`;
const SHOTS = [
  ['road', `await (async () => { ${SETUP} })(); const g = q.guild, T_ = await import('/src/sim/trip.js'); T_.tripStep(g); const T = g.realm.trip; g.clock = T.start + (T.end - T.start)*.4; q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(900);`],
  ['smith', `const g = q.guild, T_ = await import('/src/sim/trip.js'), W = await import('/src/sim/wear.js'), T = g.realm.trip; g.clock = T.end; W.wearHour(g); T_.tripStep(g); q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(900);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); else if (/^(line)/.test(m.text())) console.log('  ' + m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [name, js] of SHOTS){
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); const L = await p.evaluate(() => { const q = window.__iq, F = q.guild.realm.feed; return {party: q.hud.partyLine()[0], next: q.hud.nextStopText().text, feed: F[F.length - 1] && F[F.length - 1].text}; });
      console.log(name, 'ok', JSON.stringify(L)); }
    catch (e){ console.log(name, 'error', String(e).split('\n')[0]); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
