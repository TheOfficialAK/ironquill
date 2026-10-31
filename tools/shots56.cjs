// Screenshots for iq-m5-056 (round 8's sign-offs and round 7's colt) at phone size, 402x874 at 3x: a lieutenant's
// signature move in a fight (and its sheet), a toll that comes to blows under a Steady Charter, Saltmere's market hall
// with its neighbour's yard (run against the old tree on another port for the before), the colt ridden on the realm map
// by day and tethered by the fire at night.
// Usage: node tools/shots56.cjs <outdir> [prefix] [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots56', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8895', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
// a lieutenant on Saint Orra's Reliquary's first floor, the party walked up to it; stepped until it winds up its own move
const LT = `q.hud.modal = null; q.testRun({seed: 31, site: 'orra'}); const run = q.run; let f = null;
  for (let k = 0; k < 4000 && !f; k++){ q.step(5); f = run.foes.find(z => z.lt && z.alive); }
  if (!f) throw new Error('no lieutenant');
  for (const h of run.heroes){ h.x = f.x - 2.5 + Math.random(); h.y = f.y + 1.5 + Math.random(); h.px = h.x; h.py = h.y; } f.aware = true;
  for (let k = 0; k < 6000; k++){ q.step(1); if (!f.alive || run.result) break; if (f.cast && f.ltMove && f.cast.name === f.ltMove.name && f.cast.t < f.cast.dur*.45) break; }
  q.hud.modal = null; q.zoom(1.8, 'run'); await wait(500);`;
const SHOTS = [
  ['lt-move', LT],
  ['lt-sheet', `const f = q.run.foes.find(z => z.lt && z.alive); if (f){ q.hud.seen = q.hud.seen || new Set(); q.hud.seen.add(f.ltMove.name); q.hud.modal = {k: 'boss', id: f.id}; } await wait(400);`],
  ['toll-steady', `const g = q.guild; g.charter.temperament = 'Steady'; await q.testScene('toll', 1, 'refused'); q.hud.watchScene = true; q.hud.modal = null; q.zoom(1.6, 'scene'); q.setSpeed(1); await wait(22000);`],
  ['toll-steady-2', `await wait(6000); q.setSpeed(0);`],
  ['saltmere-hall', `q.hud.watchScene = false; const g = q.guild; g.realm.works = {saltmere: [{id: 'markethall1', kind: 'markethall', start: 1, done: 5}]};
    q.hud.open({k: 'town', place: 'saltmere'}); await wait(9000); const w = (q.town.L.works || [])[0]; if (w) q.town.cam = [w.rect.x + w.rect.w/2 + 1, w.rect.y + w.rect.h/2 + 3]; q.town.follow = null; q.zoom(2, 'town'); await wait(3000);`],
  ['colt-day', `const g = q.guild, n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'ranger') || Object.keys(g.heroes)[1]; g.heroes[n].colt = {name: 'Bramble', coat: 1, day: 1, place: 'thornby'};
    const K = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'knight'); if (K) g.heroes[K].colt = {name: 'Ashfoot', coat: 2, day: 1, place: 'thornby'};
    const TR = await import('/src/sim/trip.js'), CO = await import('/src/sim/company.js'), D = 1800; q.hud.open({k: 'realm'});
    for (let k = 0; k < 400 && q.run; k++){ if (!q.run.result) q.step(400); q.advance(5); }      // let the contract the setup began finish
    let ok = false; for (let k = 0; k < 20000 && !ok; k++){ if (q.run && !q.run.result) q.step(400); if (!g.realm.next) CO.setNext(g, 'saltmere'); q.advance(8); const p = TR.partyAt(g), hr = ((g.clock % D)/(D/24)); ok = !!p && p.mode === 'foot' && p.f > .02 && hr > 8 && hr < 17 && (g.realm.trip.party || []).some(m => g.heroes[m] && g.heroes[m].colt); }
    console.log('colt-day state', JSON.stringify({ok, phase: g.realm.trip && g.realm.trip.phase, p: TR.partyAt(g)}).slice(0, 200));
    q.realm.follow = true; q.realm.setZoom(4); await wait(2500);`],
  ['colt-camp', `const g = q.guild, TR = await import('/src/sim/trip.js'); const CO = await import('/src/sim/company.js'); let ok = false; for (let k = 0; k < 20000 && !ok; k++){ if (q.run && !q.run.result) q.step(400); if (!g.realm.next) CO.setNext(g, 'saltmere'); q.advance(8); const p = TR.partyAt(g); ok = !!p && p.mode === 'camp'; }
    q.realm.follow = true; q.realm.setZoom(4); await wait(2500);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e).split('\n')[0]); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
