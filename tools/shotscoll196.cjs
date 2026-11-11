// Screenshots for iq-m5-192 (collections) at phone size, 402x874 at 3x: the Guild screen's tiles with COLLECTIONS, the
// COLLECTIONS sheet with its five books and the boons together, the Book of Deeds, the Hall of Fame, the Bestiary and the
// Cabinet opened from it, and the Hall of Fame on the great hall's walls in the Guild Quarter (the honours board, by day
// and by night), and the hall of heroes wing's portraits.
// Usage: node tools/shotscoll196.cjs <outdir> [prefix] [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotscoll', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8796', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
// a guild some weeks on: masters at four grades, the great cities seen, standing, a raid held, a hero with honours
const SETUP = `const g = q.guild, D = await import('/src/sim/deeds.js'), F = await import('/src/sim/fame.js'), W = await import('/src/sim/world.js');
  g.realm.rank = 'B'; g.realm.welcomed = true; for (const k of Object.keys(g.rooms)) g.rooms[k] = Math.max(g.rooms[k] || 0, 3);
  const sites = ['millers', 'bell', 'kingsgrave', 'palewatch'], R0 = await import('/src/sim/realm.js');
  sites.forEach((id, i) => { const s = R0.siteById(id); if (s) g.trophies.push({site: id, name: 'The head of its master, master of ' + s.name, grade: s.grade, day: 3 + i*9, fam: 'undead', look: 'fam:undead'}); });
  const L = g.life || (g.life = {}), P = L.places || (L.places = {}); for (const id of ['town', 'highmoor', 'saltmere']) P[id] = Object.assign({visits: 4, regard: 40, price: 1, fest: -1, last: 1, name: W.placeById(id).name}, P[id] || {}, {step: id === 'town' ? 3 : 2});
  const RR = g.realm.raids || (g.realm.raids = {}); RR.log = (RR.log || []).concat([{day: 20, by: 'Grey Lantern', won: true, raiders: 4, fallen: 4, downed: []}]);
  const n0 = Object.keys(g.heroes)[0], n1 = Object.keys(g.heroes)[1]; g.heroes[n0].epithets = [{place: 'town', form: 'the Grey\\'s Own', act: 'help', day: 30}]; g.heroes[n1].rare = Object.assign(g.heroes[n1].rare || {}, {deeds: {named: 30}}); g.heroes[n1].scars = ['scar_jaw'];
  delete g.deeds; delete g.fame; g.clock += 60*R0.DAY; D.checkDeeds(g); F.fixFame(g); for (const h of Object.keys(g.heroes)) g.fame.heroes[h] = {c: 14, m: 11};
  q.hud.modal = null; q.hud.cardOpen = null; q.hud.tipOpen = null;`;
const SHOTS = [
  ['guild-tiles', `${SETUP} q.hud.open({k: 'guild'}); await wait(700);`],
  ['collections', `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'collections', prev: q.hud.modal}); await wait(700);`],
  ['deeds', `q.hud.open({k: 'deeds', prev: q.hud.modal}); await wait(700);`],
  ['fame', `q.hud.modal = q.hud.modal.prev; q.hud.open({k: 'fame', prev: q.hud.modal}); await wait(700);`],
  ['bestiary', `q.hud.modal = q.hud.modal.prev; q.hud.open({k: 'bestiary', prev: q.hud.modal}); await wait(700);`],
  ['cabinet', `q.hud.modal = q.hud.modal.prev; q.hud.open({k: 'curios', prev: q.hud.modal}); await wait(700);`],
  ['hall-honours', `q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(2500); const H = q.hall, R0 = await import('/src/sim/realm.js'); const g = q.guild; g.clock = Math.floor(g.clock/R0.DAY)*R0.DAY + 11*75; await wait(800);
    const dc = H.L.d.deco.find(z => z.type === 'wd_honours'); if (!dc) throw new Error('no honours board on the walls'); q.zoom(2.6, 'hall'); H.cam = [dc.c + .5, dc.r - .5]; await wait(2200);`],
  ['hall-honours-night', `const g = q.guild, R0 = await import('/src/sim/realm.js'); g.clock = Math.floor(g.clock/R0.DAY)*R0.DAY + 22*75; await wait(2200);`],
  ['hall-heroes-wing', `const g = q.guild, H = q.hall, R0 = await import('/src/sim/realm.js'); const T = g.realm.tre || (g.realm.tre = {}); (T.wings || (T.wings = {})).heroes = {done: 1, start: 1}; g.clock = Math.floor(g.clock/R0.DAY)*R0.DAY + 11*75; await wait(2500);
    const dcs = H.L.d.deco.filter(z => z.type === 'wd_honours' || (z.type === 'wd_portrait')); const B = (H.L.bld || []).find(b => b.id === 'heroes'); if (!B) throw new Error('no hall of heroes'); q.zoom(2.2, 'hall'); H.cam = [B.x + 2, B.y + 1]; await wait(2200);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300); });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e).split('\n')[0]); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10).map(e => e.split('\n').slice(0, 3).join(' | ')));
  await b.close();
})();
