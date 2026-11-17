// The trophy hall and the treasure room (iq-m5-311): a poor guild, a rich one and the rich one after a raid took its share;
// the trophy hall, the great hall's back wall, the treasure house and the treasure chamber below, at the usual zoom and in
// close, and a trophy's card tapped. Serve the folder first (python3 -m http.server <port>).
// Usage: node tools/shots311.cjs <outdir> [prefix] [port] [names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots311', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19311', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
const setup = (kind, tier) => `const g = q.guild, HA = await import('/src/sim/hall.js'), IT = await import('/src/sim/items.js'), RG = await import('/src/sim/rng.js'), R = await import('/src/sim/realm.js');
  for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = Math.min(${tier}, HA.maxTier(id)); g.realm.rank = 'A'; g.project = null;
  const D = 1800; window.__day0 = window.__day0 || (Math.floor(g.clock / D) + 1)*D; g.clock = window.__day0 + 12*D/24; q.advance(1);
  for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } g.realm.welcomed = true; q.hud.catchUp = null;
  const r = RG.rng(311), rich = '${kind}' !== 'poor'; g.gold = rich ? 6e6 : 40; g.stash = [];
  for (let k = 0; k < (rich ? 22 : 3); k++){ const it = IT.makeItem(r, 40, 0, ['leg', 'epi', 'anc', 'rar', 'unc'][k % 5]); it.uid = 'sh' + k; if (rich && k < 4) it.locked = true; g.stash.push(it); }
  g.trophies = []; let day = 20; const looks = ['gravecaller', 'boss', 'sentinel', 'fam:troll', 'fam:demon', 'fam:fey', 'fam:brood', 'fam:lurker', 'fam:giant', 'fam:crone', 'fam:construct', 'fam:wraith', 'fam:cultist', 'fam:beast'];
  for (const s of R.SITES.filter(s => s.grade <= 8).slice(0, rich ? 30 : 2)) g.trophies.push({site: s.id, name: 'The head of a master, master of ' + s.name, grade: s.grade, day: day++, look: looks[day % looks.length]});
  if (rich){ g.trophies.push({site: 'riftx', name: 'The heart-shard of the Violet Rift, a Rift of the hardest kind', grade: 9, day: day++, look: 'rift:hard', rift: 'hard'}, {site: 'rifty', name: 'A shard of the Pale Rift', grade: 9, day: day++, look: 'rift:shard'},
    {site: 'beast:b1', name: 'The head of Greymaw, brought down near Fenwick', grade: 5, day: day++, look: 'fam:beast', beast: 'greymaw'}, {site: 'laurel:9', name: 'The Champion\\'s Laurel, won by Wren', grade: 4, day: day++, look: 'laurel'}); }
  g.realm.raids = g.realm.raids || {}; g.realm.raids.after = null;
  if ('${kind}' === 'raided'){ g.gold = Math.round(g.gold*.72); g.stash.splice(-5); g.realm.raids.after = {at: g.clock, until: g.clock + 2*D, lost: true, by: 'the Gilded Horn'}; }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(500);`;
const at = (where, z) => `const L = q.hall.L, rm = ${where}; q.hall.cam = [rm.x + rm.w/2, rm.y + rm.h/2]; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(1800); q.setSpeed(0); await wait(500);`;
const Q = [];
for (const kind of ['poor', 'rich', 'raided']) for (const tier of [2, 5]) {
  Q.push([`${kind}-t${tier}-trophy`, setup(kind, tier) + at('Object.assign({}, L.rooms.trophy, {h: L.rooms.trophy.h - 2})', 1.1)]);
  Q.push([`${kind}-t${tier}-great`, setup(kind, tier) + at('Object.assign({}, L.rooms.great, {h: 7})', 1.2)]);
  Q.push([`${kind}-t${tier}-house`, setup(kind, tier) + at('L.rooms.vault', 1.5)]);
  Q.push([`${kind}-t${tier}-chamber`, setup(kind, tier) + at('Object.assign({}, L.rooms.chamber, {x: L.rooms.chamber.x - 3, y: L.rooms.chamber.y - 3})', 1)]); }
Q.push(['rich-t5-card', setup('rich', 5) + at('Object.assign({}, L.rooms.trophy, {h: L.rooms.trophy.h - 2})', 1.1) + `const T = q.hall.trophySpots().find(t => t.k === 'mount' && !t.best); q.hud.trophy = T ? T.key : null; await wait(400);`]);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; });
  for (const [name, js] of Q){ if (ONLY && !ONLY.some(o => name.includes(o))) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok'); } catch (e){ console.log(name, 'failed', e.message); } }
  if (errs.length) console.log('page errors:', errs.slice(0, 5).join(' | '));
  await b.close(); })();
