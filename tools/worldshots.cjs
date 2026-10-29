// Screenshots for the World Builder engine (iq-m5-034) at phone size, 402x874 at 2x: a road scene, a town square and
// its streets, a town the Ashen Cult raided, the hall at conditions 0 and 5, a dungeon floor and the realm map near a
// town. Before/after: serve each tree on its own port and run this against both.
// Needs Playwright and a local server (python3 -m http.server 8768). Usage: node tools/worldshots.cjs <outdir> [prefix] [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/world', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8768', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const hallAt = (tier, rank) => `const g = q.guild; for (const id of Object.keys(g.rooms || {})) g.rooms[id] = ${tier}; for (const id of ['barracks', 'infirmary', 'tavern', 'forge', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard']) g.rooms[id] = ${tier}; g.realm.rank = '${rank}'; g.project = null;
  q.hud.open({k: 'hallmap'}); await wait(400); q.zoom(1.4, 'hall'); await wait(2500);`;
const SHOTS = [
  ['scene-road', `await q.testScene('ambush'); q.hud.watchScene = true; q.hud.modal = null; q.zoom(1.6, 'scene'); await wait(2000);`],
  ['scene-camp', `await q.testScene('rivalcamp'); q.hud.watchScene = true; q.hud.modal = null; q.zoom(1.6, 'scene'); await wait(2000);`],
  ['town-square', `q.hud.watchScene = false; q.hud.open({k: 'town'}); await wait(4500); q.zoom(1.6, 'town'); q.hud.modal = {k: 'town'}; await wait(1500);`],
  ['town-streets', `const t = q.town; t.cam = [t.cam[0] + 14, t.cam[1] - 6]; await wait(1500);`],
  ['town-night', `const g = q.guild, D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 21.5*D/24; q.advance(1); await wait(2500);`],
  ['capital', `q.hud.open({k: 'town', place: 'highmoor'}); await wait(7000); q.zoom(1.2, 'town'); await wait(1500);`],
  ['raided', `const g = q.guild, D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 13*D/24; q.advance(1); g.life.places.town = g.life.places.town || {}; g.life.places.town.raided = Math.floor(g.clock/75) + 24; q.hud.open({k: 'town'}); await wait(3000); q.town.cam = q.town.L.square.slice(); q.zoom(1.4, 'town'); await wait(2500);`],
  ['works', `const g = q.guild, D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 11*D/24; q.advance(1); g.life.places.town = {}; g.realm.works = {town: [{id: 'chapel1', kind: 'chapel', start: 1, done: null}, {id: 'fountain1', kind: 'fountain', start: 2, done: null}]};
    q.hud.open({k: 'town'}); await wait(3500); const w = q.town.L.works[0]; q.town.cam = [w.rect.x + w.rect.w/2, w.rect.y + w.rect.h/2]; q.zoom(1.6, 'town'); await wait(2500);`],
  ['works-done', `const g = q.guild; for (const w of g.realm.works.town) w.done = 5; q.hud.open({k: 'town'}); await wait(3500); const w = q.town.L.works[0]; q.town.cam = [w.rect.x + w.rect.w/2, w.rect.y + w.rect.h/2]; q.zoom(1.6, 'town'); await wait(2500);`],
  ['winter', `q.guild.realm.works = {}; q.season('winter'); q.hud.open({k: 'town'}); await wait(9000); q.town.cam = q.town.L.square.slice(); q.zoom(1.4, 'town'); await wait(2500);`],
  ['hall-0', hallAt(0, 'F')],
  ['hall-5', hallAt(3, 'S')],
  ['dungeon', `q.hud.modal = null; q.testRun({seed: 4242, site: 'palewatch'}); q.step(260); q.hud.modal = null; q.zoom(1.6, 'run'); await wait(1800);`],
  ['realm', `const g = q.guild; for (const id of Object.keys(g.rooms || {})) g.rooms[id] = 0; g.realm.rank = 'F'; q.hud.open({k: 'realm'}); const R = await import('/src/sim/realm.js'); q.realm.setZoom(4); q.realm.focus(R.HALL.x, R.HALL.y); q.realm.follow = false; await wait(2200);`],
  ['realm-town', `const R = await import('/src/sim/realm.js'), Wo = await import('/src/sim/world.js'), P = Wo.PLACES.find(p => p.id === 'town'), n = R.NODES[P.node]; q.realm.setZoom(3); q.realm.focus(n[0], n[1]); q.realm.follow = false; await wait(2500);`],
  ['realm-capital', `const R = await import('/src/sim/realm.js'), Wo = await import('/src/sim/world.js'), P = Wo.PLACES.find(p => p.id === 'highmoor'), n = R.NODES[P.node]; q.realm.setZoom(2); q.realm.focus(n[0], n[1]); q.realm.follow = false; await wait(3500);`],
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js');
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
