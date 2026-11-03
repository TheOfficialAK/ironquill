// Screenshots for iq-m5-092 (worn gear fit to fight; after tools/shots67j.cjs) at phone size, 402x874 at 3x: the Heroes page (MENDING beside
// the two held, READY with "light wear" beside the two fit to fight), a hero's page (the "gear being mended: ready by" chip), the realm card (the Company's line and the
// Steward's next stop), the player's pick waiting on the gear (the realm card and the NEXT STOP tab).
// Usage: node tools/shots92.cjs <outdir> [port]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots92', PORT = process.argv[3] || process.env.PORT || '8873';
// the Company just out of a hard contract, camped at the dungeon, its gear being mended past the camp rest
const SETUP = `const g = q.guild, R = await import('/src/sim/realm.js'), W = await import('/src/sim/wear.js');
  { let k = 0; while (q.run && !q.run.result && k++ < 400) q.step(400); q.hud.showResult = null; }
  const T = g.realm.trip, site = R.SITES.find(s => s.grade === 1) || R.SITES[0]; g.realm.next = null;
  Object.assign(T, {phase: 'home', place: site.id, why: 'camps at ' + site.name, restUntil: null, readyAt: g.clock + R.HOUR, events: [], mods: {}});
  T.party = g.company.members.filter(n => g.heroes[n]); T.carry = [];      // (a lost first contract leaves them all carried)
  const ps = T.party.filter(n => g.heroes[n]); ps.forEach((n, i) => { const h = g.heroes[n]; h.injuredUntil = 0; h.worn = {left: [2.8, 1.2, 0.6, 2.4][i % 4], at: g.clock, rate: W.mendSpot(g, n).rate}; });
  T.readyAt = Math.max(T.readyAt, W.gearHold(g, ps)); T.gearWait = T.readyAt;
  return {site, names: ps};`;
const SHOTS = [
  ['heroes', `await (async () => { ${SETUP} })(); q.hud.modal = null; q.hud.open({k: 'roster'}); await wait(600);`],
  ['hero', `const g = q.guild, n = g.realm.trip.party[0]; q.hud.modal = null; q.hud.open({k: 'ghero', name: n}); await wait(600);`],
  ['hero-light', `const g = q.guild, n = g.realm.trip.party[1]; q.hud.modal = null; q.hud.open({k: 'ghero', name: n}); await wait(600);`],
  ['realm', `q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(900);`],
  ['pick', `const g = q.guild, R = await import('/src/sim/realm.js'), C = await import('/src/sim/company.js'), T = g.realm.trip; const s = R.SITES.find(z => z.id !== T.place && z.grade === 1 && !R.blocked(g, z)); C.setNext(g, s.id); q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(900);`],
  ['next-tab', `q.hud.modal = null; q.hud.open({k: 'company', tab: 'next'}); await wait(700);`],
  ['tip', `q.hud.modal = null; q.hud.open({k: 'roster'}); await wait(300); q.hud.tip('worn', {x: 290, y: 140, w: 70, h: 26}); await wait(500);`]];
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
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e).split('\n')[0]); } }
  const lines = await p.evaluate(async () => { const q = window.__iq, T = await import('/src/sim/trip.js'), W = await import('/src/sim/wear.js'), g = q.guild;
    return {party: q.hud.partyLine()[0], next: q.hud.nextStopText().text, wait: T.pickWait(g), when: T.pickWhen(g), hero: W.wornLine(g, g.realm.trip.party[0]), light: W.wornLine(g, g.realm.trip.party[1])}; });
  console.log('lines', JSON.stringify(lines, null, 1));
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
