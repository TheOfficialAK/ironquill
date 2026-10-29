// Screenshots of the Treasury, part I (iq-m5-045) at phone size, 402x874 at 2x: a guild late in the road with something
// going on in every item (a gatehouse being built in Greywater, Millbrook burned and being rebuilt, a chapter house in
// Saltmere, a commission at the forge, a scar being tended, the auction's lots, the Games called in Highmoor, the
// crusade fund running), then: the Guild screen's TREASURY tab (each page), a town's WORKS (in person and by letter),
// the auction, the Games, commissions, the board's HOUSES tab with the crusade fund, and the towns: Greywater's
// gatehouse and temple roof in scaffolding and finished, Millbrook scorched, being rebuilt and rebuilt with its shrine,
// Saltmere's chapter house, Highmoor's market hall, and a day of the Games in Highmoor's square.
// Needs Playwright and a local server. Usage: node tools/treasuryshots.cjs <outdir> [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/treasury', PORT = process.argv[3] || process.env.PORT || '8765', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
// the late guild: levels in the seventies, the hall built, rank A, gold to spare, three masters, a scar, known towns
const SETUP = `const g = q.guild, H = await import('/src/sim/hall.js'), I = await import('/src/sim/items.js'), RNG = await import('/src/sim/rng.js'), FO = await import('/src/sim/forge.js');
  for (const [n, h] of Object.entries(g.heroes)){ h.lv = 74; h.xp = 0; h.gear = I.starterKit(RNG.rng(RNG.hashSeed('late', n)), h.cls, 72); h.injuredUntil = 0; }
  for (const id of Object.keys(H.ROOMS)) g.rooms[id] = H.maxTier(id); g.project = null;
  g.realm.rank = 'A'; g.realm.renown = 260000; g.gold = 900000; (await import('/src/sim/ledger.js')).books(g).bal = g.gold; g.materials = {scrap: 400, dust: 200, essence: 40, ember: 10};
  FO.fixForge(g).masters = ['hulda', 'brannoch', 'odo']; g.charter.stewardBuilds = false;
  const L = g.life, PL = L.places; for (const id of ['town', 'highmoor', 'saltmere', 'millbrook', 'reedmarsh']) PL[id] = Object.assign({visits: 3, regard: 20, price: 1, fest: -1, last: -1}, PL[id] || {});
  const h0 = Object.keys(g.heroes)[0]; g.heroes[h0].scars = ['scar_limp'];`;
// what is going on: the player's hand on every item
const ACT = `const g = q.guild, WK = await import('/src/sim/works.js'), CH = await import('/src/sim/chapter.js'), FO = await import('/src/sim/forge.js'), TO = await import('/src/sim/town.js'), GA = await import('/src/sim/games.js'), CU = await import('/src/sim/cult.js'), AU = await import('/src/sim/auction.js');
  const h0 = Object.keys(g.heroes)[0]; g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: 'town', party: Object.keys(g.heroes).slice(0, 4), carry: [], arrived: g.clock, readyAt: g.clock + 30*1800});
  const r = [WK.fundWork(g, 'town', 'gatehouse', 'you'), (WK.afterRaid(g, 'millbrook'), 'ok'), CH.buyChapter(g, 'saltmere', 'you'), FO.orderCommission(g, 'hulda', h0, 'weapon', 'you'), GA.hostGames(g, 'highmoor', 'you'), CU.giveCrusade(g, 40000, 'you')];
  g.realm.trip.party = Object.keys(g.heroes).slice(1, 4); TO.beginScarCare(g, h0, 'scar_limp', 'hall', 'you');
  for (let k = 0; k < 4; k++) q.advance(75); for (const lot of AU.lotsFor(g)) AU.setBid(g, lot.id, lot.reserve*2, 'you');
  window.__treRes = r;`;
/* a town, the camera on a work of a kind (or the square) */
const town = (place, kind, z, hour) => `q.hud.modal = null; q.hud.open({k: 'town', place: '${place}'}); await wait(3500); const t = q.town;
  const w = (t.L.works || []).find(x => x.work.kind === '${kind}'); const R = w ? w.rect : null; t.cam = R ? [R.x + R.w/2, R.y + R.h/2] : t.L.square.slice(); q.zoom(${z || 1.4}, 'town'); await wait(3000);`;
const fin = (place, kind, hours) => `const g = q.guild; for (const w of g.realm.works['${place}'] || []) if (w.kind === '${kind}'){ w.until = Math.floor(g.clock/75) + 1; } for (let k = 0; k < ${hours || 30}; k++) q.advance(75);`;
const SHOTS = [
  ['treasury-1', `q.hud.open({k: 'treasury'}); await wait(900);`],
  ['treasury-2', `q.hud.open({k: 'treasury', pg: {treasury: 1}}); await wait(900);`],
  ['treasury-3', `q.hud.open({k: 'treasury', pg: {treasury: 2}}); await wait(900);`],
  ['works-greywater', `q.hud.open({k: 'works', place: 'town'}); await wait(900);`],
  ['works-millbrook', `q.hud.open({k: 'works', place: 'millbrook'}); await wait(900);`],
  ['works-highmoor', `q.hud.open({k: 'works', place: 'highmoor'}); await wait(900);`],
  ['auction', `q.hud.open({k: 'auction'}); await wait(900);`],
  ['games', `q.hud.open({k: 'games'}); await wait(900);`],
  ['commission', `q.hud.open({k: 'commission'}); await wait(900);`],
  ['houses-crusade', `q.hud.open({k: 'board', tab: 'houses'}); await wait(900);`],
  ['town-gatehouse-site', town('town', 'gatehouse', 1.5)],
  ['town-gatehouse-done', fin('town', 'gatehouse') + town('town', 'gatehouse', 1.5)],
  ['millbrook-scorched', town('millbrook', 'rebuild', 1.4)],
  ['millbrook-rebuilding', `const WK = await import('/src/sim/works.js'); WK.fundWork(q.guild, 'millbrook', 'rebuild', 'you'); for (let k = 0; k < 8; k++) q.advance(75);` + town('millbrook', 'rebuild', 1.6)],
  ['millbrook-rebuilt', fin('millbrook', 'rebuild') + town('millbrook', 'rebuild', 1.6)],
  ['greywater-roof', `const WK = await import('/src/sim/works.js'); WK.fundWork(q.guild, 'town', 'roof', 'you'); for (let k = 0; k < 3; k++) q.advance(75);` + town('town', 'roof', 1.2)],
  ['saltmere-chapter', `const g = q.guild, C = g.realm.chapters.saltmere; C.ready = Math.floor(g.clock/75) + 1; for (let k = 0; k < 30; k++) q.advance(75);` + town('saltmere', 'chapterhouse', 1.3)],
  ['highmoor-markethall', `const WK = await import('/src/sim/works.js'); const r = WK.fundWork(q.guild, 'highmoor', 'markethall', 'you');` + fin('highmoor', 'markethall', 40) + town('highmoor', 'markethall', 1.2)],
  ['highmoor-games', `const g = q.guild, GA = await import('/src/sim/games.js'), GM = GA.fixGames(g); GM.held = []; GM.next = null; GA.hostGames(g, 'highmoor', 'you'); const N = GM.next; g.clock = N.start*75 + 2*75; g.realm.lastHour = N.start - 1; q.advance(1);` + town('highmoor', 'none', 1.5) + `await wait(12000);`],
  ['guild', `q.hud.open({k: 'guild'}); await wait(900);`],
  ['treasury-after', `q.hud.open({k: 'treasury'}); await wait(900);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async ([SETUP, ACT]) => { const q = window.__iq, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; }
    const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 11*D/24;
    await (new Function('q', 'wait', 'return (async () => {{' + SETUP + '}\n{' + ACT + '}})()'))(q, wait); }, [SETUP, ACT]);
  console.log('set up:', await p.evaluate(() => JSON.stringify(window.__treRes)));
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/treasury-${name}.png`}); console.log(name, 'ok');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
