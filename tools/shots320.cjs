// Carpets painted into the floor and long feast tables (iq-m5-320; the user, 18 Nov: "the carpets are only 1 direction
// and if we use them the other way it becomes separated, like the tables, can we have grand big long tables or
// something"): the great hall zoomed out and at the usual zoom (walls down), its high table and cross aisle, the
// Garrison Ward's mess hall, three inns' common rooms (their long tables) at night with people sat, at phone size (deviceScaleFactor 2).
// Before/after: serve each tree on its own port and run this against both with two prefixes.
// Needs Playwright and a local server (python3 -m http.server <port>).
// Usage: node tools/shots320.cjs <outdir> [prefix] [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/carpet320', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8931', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
const hall = (cam, z, hour, ms, rank) => `const g = q.guild, HA = await import('/src/sim/hall.js'); for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = 3;
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour}*D/24; q.advance(1); g.realm.rank = '${rank || 'S'}'; { const R = await import('/src/sim/realm.js'); for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(800); const cam = ${JSON.stringify(cam)}, r = typeof cam === 'string' ? q.hall.L.rooms[cam] : null;
  q.hall.cam = r ? [r.x + r.w/2 + 1, r.y + r.h/2 + 1] : cam; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${ms || 4000}); q.setSpeed(0); await wait(300);`;
const town = (place, svc, z, hour) => `const g = q.guild, D = 1800; g.clock = Math.floor(g.clock / D)*D + ${hour}*D/24; { const R = await import('/src/sim/realm.js'); for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } }
  q.hud.watchScene = false; q.hud.open({k: 'town', place: '${place}'}); for (let i = 0; i < 160 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === '${place}'); i++) await wait(250); await wait(1500); q.hud.modal = {k: 'town', place: '${place}'};
  const CM = await import('/src/view/citymap.js'); CM.PEEK.on = true; const L = q.town.L, b = L.bld.find(b => b.svc === '${svc}' && b.spec); if (!b) return 'none';
  q.town.cam = [b.x + b.w/2, b.y + b.h/2]; q.zoom(${z}, 'town'); q.setSpeed(1); await wait(9000); q.setSpeed(0); await wait(400);`;
const SHOTS = [
  ['great-out', hall('great', .75, 11)], ['great-usual', hall('great', 1.15, 11)], ['great-head', hall([0, 0], 1.7, 12.6, 7000)], ['great-cross', hall([0, 0], 1.7, 12.6, 7000)], ['great-diners', hall([0, 0], 2.4, 12.7, 8000)], ['great-night', hall('great', 1.15, 19, 6000)],
  ['mess', hall('mess', 1.6, 12, 4000, 'S')],
  ['inn-coldwater', town('coldwater', 'inn', 1.3, 21)], ['inn-saltmere', town('saltmere', 'inn', 1.2, 21)], ['inn-cinderhold', town('cinderhold', 'inn', 1.2, 21)], ['inn-cinderhold-near', town('cinderhold', 'inn', 2.2, 21)]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js');
    q.setSpeed(0); q.guild.realm.welcomed = true; let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  let fresh = false;
  for (let [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    // a town looked at with no contract under way (the Company in a dungeon keeps the screen on it): a fresh guild
    if (name.startsWith('inn-') && !fresh){ fresh = true; await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
      await p.evaluate(async () => { const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true; q.hud.modal = null; }); }
    // the head and the cross aisle: the camera on the great hall's high seat, or on its middle row between the hearths
    if (name === 'great-head') js = js.replace('q.hall.cam = r ? [r.x + r.w/2 + 1, r.y + r.h/2 + 1] : cam;', 'const G = q.hall.L.rooms.great; q.hall.cam = [G.x + G.w/2, G.y + 3.5];');
    if (name === 'great-diners') js = js.replace('q.hall.cam = r ? [r.x + r.w/2 + 1, r.y + r.h/2 + 1] : cam;', 'const G = q.hall.L.rooms.great; q.hall.cam = [G.x + 7, G.y + 6];');
    if (name === 'great-cross') js = js.replace('q.hall.cam = r ? [r.x + r.w/2 + 1, r.y + r.h/2 + 1] : cam;', 'const G = q.hall.L.rooms.great; q.hall.cam = [G.x + 4, G.y + G.h/2 + 1];');
    try {
      const r = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); try { return await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); } catch (e) { return 'ERR ' + e.stack; } }, js);
      if (r === 'none'){ console.log(name, 'none'); continue; } if (typeof r === 'string' && r.startsWith('ERR')){ console.log(name, r.slice(0, 300)); continue; }
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
