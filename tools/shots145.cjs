// Build F (iq-m5-145) at phone size: Cinderhold's industry (the mine yards' rails, tubs, winches and slag; a forge's slag
// heap), its stalls in the Reach's own cloths, and the realm map's proposals (the forge smoke over Cinderhold, snow on
// the Frostspine's roofs by the month, the rumoured sites' haze, the farmsteads' beasts and tracks). Before/after: serve
// each tree on its own port and run this against both with its own prefix.
// Usage: node tools/shots145.cjs <outdir> [prefix] [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/145', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19400', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const at = (hour, day) => `const g = q.guild, D = 1800; g.clock = ${day ? `(${day} - 1)*D` : '(Math.floor(g.clock / D) + 1)*D'} + ${hour}*D/24; q.advance(1);`;
const open = place => `q.hud.watchScene = false; q.hud.open({k: 'town', place: '${place}'}); for (let i = 0; i < 160 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === '${place}'); i++) await wait(250); await wait(1200); q.hud.modal = {k: 'town', place: '${place}'};`;
const look = (find, z) => `const L = q.town.L, B = L.bld; const c = (${find})(L, B); q.town.follow = null; q.town.followId = null; q.zoom(${z}, 'town'); await wait(400); if (c) q.town.cam = c.slice(); await wait(1500); if (c) q.town.cam = c.slice(); await wait(1800);`;
const MINE = k => `L => { const m = L.d.props.filter(p => p.type === 'f_minehead' && p.y < 26).sort((a, b) => a.x - b.x); const p = m[${2*k + 1}]; return p && [p.x, p.y + 2]; }`;      // (the yard's second head: the same spot before and after)
const FORGE = `L => [137, 62]`;      // (beside a forge east of the square, where its slag heap is tipped: the same spot before and after)
const STALLS = `L => { const s = L.d.objs.filter(o => o.type === 'stall' || o.type === 'marketcart' || o.type === 'booth'); const p = s[0]; return p ? [p.x + 1, p.y + 1] : L.square.slice(); }`;
const realm = (x, y, Z, day, hour) => `q.hud.modal = {k: 'realm'}; const g = q.guild; g.clock = (${day} - 1)*1800 + Math.round(${hour}*75); const M = q.realm; M.clouds.length = 0; M.rain.length = 0; if (M.setZoom) M.setZoom(${Z}); M.zoom = ${Z}; M.cam = [${x}, ${y}]; M.follow = false; if (q.hud.banner) q.hud.banner = null; q.hud.arrived = null; await wait(900); q.hud.arrived = null; for (let k = 0; k < 60 && !M.warm; k++) await wait(200); await wait(2500);`;
const placeAt = id => `(await import('/src/sim/realm.js')).NODES[(await import('/src/sim/world.js')).PLACES.find(p => p.id === '${id}').node]`;
const SHOTS = [
  ['mine0', at(11) + open('cinderhold') + look(MINE(0), 1.6)],
  ['mine1', look(MINE(1), 1.6)],
  ['mine2', look(MINE(2), 1.6)],
  ['forge', look(FORGE, 1.8)],
  ['stalls', look(STALLS, 1.8)],
  ['mines-night', at(21.5) + `await wait(1500);` + look(MINE(1), 1.6)],
  // the realm map: one realm (seed 1), the days of each month by the calendar (28 a month, Thawmoot first)
  ['realm-cinder', `q.setSpeed(1); q.hud.open({k: 'realm'}); await wait(1200);` + realm(2190, 690, 4, 3, 11)],      // (Cinderhold's north side, where its foundries stand)
  ['realm-cinder-night', realm(2190, 690, 4, 3, 22.5)],
  ['realm-hrimgard-summer', `const n = ${placeAt('hrimgard')};` + realm('n[0]', 'n[1]', 3, 4*28 + 3, 11)],
  ['realm-hrimgard-spring', `const n = ${placeAt('hrimgard')};` + realm('n[0]', 'n[1]', 3, 3, 11)],
  ['realm-hrimgard-winter', `const n = ${placeAt('hrimgard')};` + realm('n[0]', 'n[1]', 3, 10*28 + 3, 11)],
  ['realm-north-winter', realm(1500, 1500, 2, 10*28 + 3, 11)],
  ['realm-farms', realm(2250, 1950, 4, 4*28 + 3, 11)],
  ['realm-farms2', realm(620, 2560, 4, 4*28 + 3, 11)],
  ['realm-farms-winter', realm(2250, 1950, 4, 10*28 + 3, 11)],
  // the fog over everything that stands (the user, 7 Nov: "the trees clip above the fog"): woods, pines, a town, the roads' travellers
  ['realm-fog-woods', `const R9 = await import('/src/sim/realm.js'); let fd = 0; for (let d = 3; d < 300 && !fd; d++) if (R9.weatherAt(q.guild, d).k === 'fog') fd = d;` + realm(620, 2560, 2, 'fd', 8)],
  ['realm-fog-pines', `const R9 = await import('/src/sim/realm.js'); let fd = 0; for (let d = 3; d < 300 && !fd; d++) if (R9.weatherAt(q.guild, d).k === 'fog') fd = d;` + realm(900, 1300, 2, 'fd', 8)],
  ['realm-fog-fen', `const R9 = await import('/src/sim/realm.js'); let fd = 0; for (let d = 3; d < 300 && !fd; d++) if (R9.weatherAt(q.guild, d).k === 'fog') fd = d;` + realm(1850, 2980, 2, 'fd', 8)],
  ['realm-fog-town', `const R9 = await import('/src/sim/realm.js'); let fd = 0; for (let d = 3; d < 300 && !fd; d++) if (R9.weatherAt(q.guild, d).k === 'fog') fd = d;` + realm(2250, 1950, 2, 'fd', 8)],
  ['realm-rumour', `const G0 = q.guild, R = await import('/src/sim/realm.js'); const s = R.SITES.find(s => !s.dyn && !G0.realm.sites[s.id] && Math.hypot(s.x - R.HALL.x, s.y - R.HALL.y) < 700) || R.SITES.find(s => !G0.realm.sites[s.id]);` + realm('s.x', 's.y', 3, 3, 11)],
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.hud.modal = null; const g = q.guild; g.realm.welcomed = true; g.realm.seed = 1; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } q.setSpeed(1); });
  for (const [name, js] of SHOTS){ const want = !ONLY || ONLY.some(o => name.startsWith(o)); if (!want && !(name === 'mine0' && ONLY.some(o => /^(mine|forge|stalls)/.test(o)))) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      if (want){ await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok'); }
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
