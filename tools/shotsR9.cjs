// R9, Ascension's screens: an Ascended hero's page (the gold bar, the title, the marks, the far north's buttons at
// Frostwold), a hero at the height of their craft, the Heroes list's numeral, a mark's choice, Osric's card for a
// hero's own quest, and the quest book. Serve the folder first (python3 -m http.server <port>).
// Usage: node tools/shotsR9.cjs <outdir> [prefix] [port] [names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsR9', PRE = process.argv[3] || 'r9', PORT = process.argv[4] || process.env.PORT || '19399', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const set = `const g = q.guild, CO = await import('/src/sim/company.js'), A = await import('/src/sim/ascension.js'), EP = await import('/src/sim/epic.js'); CO.fixCompany(g); q.hud.catchUp = null; g.realm.welcomed = true; g.realm.rank = 'S'; g.gold = 2000000;
  const nat = {paladin: 'templar', ranger: 'beastmaster', mage: 'frostweaver', berserker: 'ravager'};
  for (const n of Object.keys(g.heroes)){ const h = g.heroes[n]; h.lv = 100; h.sub = nat[h.cls] || h.sub || null; delete h._lk; }
  const B = g.heroes.Brann; B.xp = 0; for (let k = 1; k < 6; k++) B.xp += A.rankCost(k); B.xp += A.rankCost(6)*.4; A.ascHour(g); B.asc.done = 1; A.ascHour(g);
  const W = g.heroes.Wren; W.xp = A.rankCost(1)*.3; A.ascHour(g);
  for (const it of Object.values(B.gear || {})) if (it) it.rar = 'leg';`;
const Q = [];
Q.push(['ghero-ascended', set + `q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Brann'}); await wait(1200);`]);
// a real visit to Frostwold: the Company resting there (time held), Brann's page with the rite, the Hall of Arms and a finish
const frost = set + `q.setSpeed(0); const CH = await import('/src/sim/changes.js'); CH.syncDyn(g);      /* (rank S opens the north: Frostwold a real stop) */ g.realm.trip = {phase: 'home', place: 'frostwold', party: CO.fixCompany(g).members.slice(), carry: [], arrived: g.clock, restUntil: g.clock + 1e6, readyAt: g.clock + 1e6, why: 'rests in Frostwold'}; g.realm.next = {place: 'frostwold'};
  B.gear = Object.assign({}, B.gear, {weapon: {name: 'Dawnwarden', slot: 'weapon', kind: 'mace', rar: 'leg', power: 900, affixes: [{st: 'dmg', tier: 5, v: .17}]}}); delete B._lk;`;
Q.push(['frostwold-town', frost + `q.hud.modal = null; q.hud.tabTo && q.hud.tabTo('company'); await wait(9000);`]);
Q.push(['frostwold-pressed', frost + `q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Brann'}); await wait(900);
  for (const tp of ['ascRite', 'ascFinish', 'ascArms']){ const h = q.hud.hits.find(z => z.tip === tp && z.w > 200 && typeof z.fn === 'function'); if (h) h.fn(); await wait(500); }
  console.log('FROST pressed', JSON.stringify({sub: B.sub, arms: B.asc.arms, rites: B.asc.rites, rite: B.asc.rite || null, finish: B.gear.weapon.finish, v: B.gear.weapon.affixes[0].v}));
  q.hud.modal = null; q.hud.open({k: 'feed'}); await wait(900);`]);
Q.push(['frostwold-ghero', frost + `q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Brann'}); await wait(1200); const st = {why: A.armsWhy(g, 'Brann'), rite: !!B.asc.rite, fin: Object.values(B.gear || {}).map(it => it && A.finishWhy(g, 'Brann', it, 'rime'))}; console.log('FROST', JSON.stringify(st));`]);
Q.push(['ghero-mark', set + `q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Brann'}); await wait(300); q.hud.modal.pop = {k: 'mark', i: 1}; await wait(900);`]);
Q.push(['ghero-height', set + `q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Wren'}); await wait(1200);`]);
Q.push(['heroes-list', set + `q.hud.modal = null; q.hud.open({k: 'roster'}); await wait(900);`]);
Q.push(['osric-card', set + `q.hud.modal = null; EP.fixEpics(g); g.realm.epics.ask = {id: 'own:Wren', at: g.clock}; q.hud.open({k: 'hallmap'}); await wait(1200);`]);
Q.push(['quest-book', set + `q.hud.modal = null; EP.fixEpics(g); g.realm.epics.said['own:Wren'] = {heard: 1}; q.hud.open({k: 'quests'}); await wait(1200);`]);
const hall = (room, fx = .5, fy = 0, zz = 2) => set + `const O = g.heroes.Odrin; O.xp = 0; for (let k = 1; k < 7; k++) O.xp += A.rankCost(k); O.asc.done = 1; const B2 = g.heroes.Brann; B2.xp = 0; for (let k = 1; k < 10; k++) B2.xp += A.rankCost(k); A.ascHour(g);
  for (const r of Object.keys(g.rooms || {})) g.rooms[r] = Math.max(g.rooms[r] || 0, 3); g.rooms.great = 5; g.realm.tre = g.realm.tre || {}; g.realm.tre.wings = Object.assign({}, g.realm.tre.wings, {heroes: {start: 0, done: 1}});
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(600); q.zoom(2.6, 'hall'); const L = q.hall.L, rm = L.rooms['${room}'] || L.rooms.great; q.hall.cam = [rm.x + rm.w*${fx}, rm.y + 1 + rm.h*${fy}]; q.zoom(${zz}, 'hall'); await wait(600); const dq = (q.hall.L.d.deco || []).find(z => z.type === '${room === 'great' ? 'wd_ascbanner' : 'wd_asclikeness'}'); console.log('FROST deco', JSON.stringify(dq && [dq.c, dq.r, dq.face, dq.v])); if (dq) q.hall.cam = [dq.c + 2, dq.r + 2]; q.setSpeed(1); await wait(2400); q.setSpeed(0); await wait(400);`;
Q.push(['hall-banner', hall('great', .15, .8, 2.5)]);
Q.push(['hall-likeness', hall('heroes', .2, .25, 2.5)]);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); if (m.text().startsWith('FROST')) console.log(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; });
  for (const [name, js] of Q){ if (ONLY && !ONLY.some(o => name.includes(o))) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok'); } catch (e){ console.log(name, 'failed', e.message); } }
  if (errs.length) console.log('page errors:', errs.slice(0, 5).join(' | '));
  await b.close(); })();
