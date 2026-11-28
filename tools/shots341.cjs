// Screenshots of town works that matter (iq-m5-341) at phone size, 402x874 at 2x: a guild late in the road that has
// funded every work offered in Coldwater (the Frostspine), Saltmere (the coast), Reedmarsh (the fen) and Cinderhold (the
// Cinder Reach), each town prosperous on them; then each town at its works (the well, fountain, watchtower or gatehouse in
// its country's form, the plaque that names the guild, the guild's banner by the great works), a prosperous town zoomed
// out over its new quarter, a town's WORKS sheet with its prosperity, and a Quarter room built to its top with its
// finishing touches (the arras, the rose window, the carved door) and its sheet.
// Needs Playwright and a local server. Usage: node tools/shots341.cjs <outdir> [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/works341', PORT = process.argv[3] || process.env.PORT || '8765', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const PLACES = ['coldwater', 'saltmere', 'reedmarsh', 'cinderhold'];
const SETUP = `const g = q.guild, H = await import('/src/sim/hall.js'), WK = await import('/src/sim/works.js'), PR = await import('/src/sim/prosperity.js'), LV = await import('/src/sim/livery.js');
  for (const id of Object.keys(H.ROOMS)) g.rooms[id] = H.maxTier(id); g.project = null; g.realm.rank = 'A'; g.realm.renown = 260000; g.gold = 9e6;
  const now = Math.floor(g.clock/75), PL = g.life.places; g.realm.works = g.realm.works || {};
  for (const id of ${JSON.stringify(PLACES)}){ PL[id] = Object.assign({visits: 3, regard: 30, price: 1, fest: -1}, PL[id] || {}, {last: now});
    const L = g.realm.works[id] = []; for (const o of WK.offers(g, id)) L.push({id: o.kind + '1', kind: o.kind, start: L.length, begin: 0, done: 1, until: 1});
    if (!L.some(w => w.kind === 'monument')) L.push({id: 'monument1', kind: 'monument', start: L.length, begin: 0, done: 1, until: 1}); }
  PR.prosperityDay(g);
  for (const k of LV.FINISH_ORDER) (LV.fixLivery(g).rooms || (LV.fixLivery(g).rooms = {})).tavern = Object.assign(LV.fixLivery(g).rooms.tavern || {}, {[k]: {start: 0, ready: 0, by: 'you'}});
  window.__res341 = Object.fromEntries(${JSON.stringify(PLACES)}.map(id => [id, JSON.stringify(PR.prosperityOf(g, id)) + ' ' + g.realm.works[id].map(w => w.kind).join(',')]));`;
/* a town, the camera on a work of a kind (or the square), at a zoom */
const town = (place, kind, z) => `q.hud.modal = null; q.hud.open({k: 'town', place: '${place}'}); await wait(4000); const t = q.town;
  const w = (t.L.works || []).find(x => x.work.kind === '${kind}'); const R = w ? w.rect : null; t.cam = R ? [R.x + R.w/2, R.y + R.h/2] : t.L.square.slice(); q.zoom(${z || 1.6}, 'town'); await wait(3500);`;
const grown = (place, z) => `q.hud.modal = null; q.hud.open({k: 'town', place: '${place}'}); await wait(4000); const t = q.town, G = t.L.grow; t.cam = G && G.rect ? [G.rect.x + G.rect.w/2, G.rect.y + G.rect.h/2] : t.L.square.slice(); q.zoom(${z || .8}, 'town'); await wait(3500);`;
const hall = (cam, z) => `q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(900); q.hall.cam = ${JSON.stringify(cam)}; q.zoom(${z}, 'hall'); await wait(3600);`;
const SHOTS = [
  ['coldwater-well', town('coldwater', 'well', 2)], ['coldwater-chapel', town('coldwater', 'chapel', 1.6)], ['coldwater-watchtower', town('coldwater', 'watchtower', 1.6)],
  ['saltmere-watchtower', town('saltmere', 'watchtower', 1.6)], ['saltmere-markethall', town('saltmere', 'markethall', 1.4)], ['saltmere-statue', town('saltmere', 'monument', 1.8)], ['saltmere-grown', grown('saltmere', .9)],
  ['reedmarsh-fountain', town('reedmarsh', 'fountain', 2)], ['reedmarsh-watchtower', town('reedmarsh', 'watchtower', 1.6)],
  ['cinderhold-fountain', town('cinderhold', 'fountain', 2)], ['cinderhold-watchtower', town('cinderhold', 'watchtower', 1.6)], ['cinderhold-grown', grown('cinderhold', .9)],
  ['works-saltmere', `q.hud.modal = null; q.hud.open({k: 'works', place: 'saltmere'}); await wait(900);`],
  ['works-coldwater', `q.hud.modal = null; q.hud.open({k: 'works', place: 'coldwater'}); await wait(900);`],
  ['hall-tavern', `const t = q.hall.L.rooms && q.hall.L.rooms.tavern;` + hall([46, 40], 2) + `const R = q.hall.L.rooms.tavern; if (R){ q.hall.cam = [R.x + R.w/2, R.y + R.h/2]; await wait(2500); }`],
  ['room-tavern', `q.hud.modal = null; q.hud.open({k: 'room', id: 'tavern', tab: 'room'}); await wait(900);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async SETUP => { const q = window.__iq, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; }
    const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 11*D/24;
    await (new Function('q', 'wait', 'return (async () => {' + SETUP + '})()'))(q, wait); }, SETUP);
  console.log('set up:', await p.evaluate(() => JSON.stringify(window.__res341, null, 1)));
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
