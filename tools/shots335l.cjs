// The trophy hall that shows its trophies (iq-m5-335l): the trophy hall at tier I and tier V with about forty and about a
// hundred and fifty trophies, close and zoomed out, the great hall's back walls and the hall of heroes taking the overflow,
// the gate's skull, a tapped piece's card and the TROPHIES list. iPhone 16 Pro. Serve the folder first
// (python3 -m http.server <port>). Usage: node tools/shots335l.cjs <outdir> [prefix] [port] [names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/trophy335l', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19335', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'yard', 'great'];
/* a guild with n trophies of every kind (masters of every grade, named monsters, great beasts, giants, laurels, Rift
   shards, legends and hunts), its trophy hall at tier `tier`, the hall of heroes built when heroes is true */
const setup = (tier, n, heroes) => `const g = q.guild, HA = await import('/src/sim/hall.js'), R = await import('/src/sim/realm.js');
  for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = Math.min(4, HA.maxTier(id)); g.rooms.trophy = ${tier}; g.realm.rank = 'S'; g.project = null;
  const D = 1800; window.__day0 = window.__day0 || (Math.floor(g.clock / D) + 1)*D; g.clock = window.__day0 + 12*D/24; q.advance(1);
  for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } g.realm.welcomed = true; q.hud.catchUp = null;
  ${heroes ? "const W = await import('/src/sim/wings.js'); W.fixWings(g).heroes = {start: 0, done: 1};" : ''}
  const TR = await import('/tools/trophy335lset.mjs'); g.trophies = TR.makeTrophies(${n}, R);
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(500);`;
const at = (where, z) => `const L = q.hall.L, rm = ${where}; q.hall.cam = [rm.x + rm.w/2, rm.y + rm.h/2]; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(1800); q.setSpeed(0); await wait(600);`;
const TROPHY = 'Object.assign({}, L.rooms.trophy, {h: L.rooms.trophy.h - 2})';
const Q = [];
for (const [tier, n] of [[1, 6], [1, 40], [1, 150], [5, 40], [5, 150], [5, 250]]){
  Q.push([`t${tier}-n${n}-close`, setup(tier, n) + at(TROPHY, 1.6)]);
  Q.push([`t${tier}-n${n}-room`, setup(tier, n) + at(TROPHY, 1.1)]);
  Q.push([`t${tier}-n${n}-out`, setup(tier, n) + at(TROPHY, .8)]); }
Q.push(['t5-n150-great', setup(5, 150) + at('Object.assign({}, L.rooms.great, {h: 7})', 1.2)]);
Q.push(['t5-n250-great', setup(5, 250, true) + at('Object.assign({}, L.rooms.great, {h: 7})', 1.2)]);
Q.push(['t5-n250-heroes', setup(5, 250, true) + at('(L.rooms.heroes || L.rooms.great)', 1.2)]);
Q.push(['t5-n250-gate', setup(5, 250, true) + `const s = q.hall.trophySpots().find(t => t.where === 'gate') || {x: 40, y: 80}; const L = q.hall.L; q.hall.cam = [s.x, s.y - 3]; q.zoom(1.3, 'hall'); q.setSpeed(1); await wait(1800); q.setSpeed(0); await wait(600);`]);
Q.push(['t5-n150-card', setup(5, 150) + at(TROPHY, 1.3) + `const T = q.hall.trophySpots().find(t => t.k === 'board' && t.where === 'hall'); q.hud.trophy = T ? T.key : null; await wait(400);`]);
Q.push(['t5-n250-list', setup(5, 250, true) + `q.hud.open({k: 'trophies', back: 'hallmap'}); await wait(600);`]);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; });
  for (const [name, js] of Q){ if (ONLY && !ONLY.some(o => name.includes(o))) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok'); } catch (e){ console.log(name, 'failed', e.message); } }
  if (errs.length) console.log('page errors:', errs.slice(0, 5).join(' | '));
  await b.close(); })();
