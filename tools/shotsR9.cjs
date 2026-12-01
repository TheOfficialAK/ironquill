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
Q.push(['ghero-ascended', set + `g.realm.trip = {phase: 'home', place: 'frostwold', party: CO.fixCompany(g).members}; q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Brann'}); await wait(1200);`]);
Q.push(['ghero-mark', set + `q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Brann'}); await wait(300); q.hud.modal.pop = {k: 'mark', i: 1}; await wait(900);`]);
Q.push(['ghero-height', set + `q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Wren'}); await wait(1200);`]);
Q.push(['heroes-list', set + `q.hud.modal = null; q.hud.open({k: 'roster'}); await wait(900);`]);
Q.push(['osric-card', set + `q.hud.modal = null; EP.fixEpics(g); g.realm.epics.ask = {id: 'own:Wren', at: g.clock}; q.hud.open({k: 'hallmap'}); await wait(1200);`]);
Q.push(['quest-book', set + `q.hud.modal = null; EP.fixEpics(g); g.realm.epics.said['own:Wren'] = {heard: 1}; q.hud.open({k: 'quests'}); await wait(1200);`]);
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
