// R10 U3, THE UNENDING page: the tower standing, a record each way, a warden felled (floor 11 a start), the record stone;
// and the Company at the Foot (the buttons live) and away (GO TO THE FOOT). Serve the folder first.
// Usage: node tools/shotsR10climb.cjs <outdir> [prefix] [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsR10', PRE = process.argv[3] || 'u3', PORT = process.argv[4] || process.env.PORT || '19399';
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; if (q.startTest) q.startTest(null); }); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq, g = q.guild, EG = await import('/src/sim/endgame.js'), FS = await import('/src/sim/finale.js'), U = await import('/src/sim/unending.js'), C = await import('/src/sim/climb.js'), H = await import('/src/sim/ownhook.js');
    q.hud.catchUp = null; g.realm.welcomed = true; g.realm.rank = 'S'; const E = EG.fixEnd(g); for (const [k] of EG.NEEDS) E.met[k] = 1; E.done = 1; FS.finaleSnap(g, {name: g.name}); FS.finaleSeen(g);
    g.clock = Math.max(g.clock || 0, 4*1200); U.unendingDay(g); const P = (await import('/src/sim/epic.js')), Ui = U.fixUnending(g); P.fixEpics(g);
    const sp = P.EPICS[C.climbId('spire')], ro = P.EPICS[C.climbId('roots')];
    H.CLIMB.after(g, {id: sp.id}, sp.stages.find(s => s.n === 7), true); H.CLIMB.after(g, {id: sp.id}, sp.stages.find(s => s.k === 'master'), true);
    H.CLIMB.after(g, {id: ro.id}, ro.stages.find(s => s.n === 6), true);
    Ui.stone.push({key: 'gh', way: 'spire', floor: 8, day: 3, name: 'The Gilded Horn'});
    q.setSpeed(0); q.hud.modal = {k: 'unending'}; });
  await p.waitForTimeout(1200); await p.screenshot({path: `${OUT}/${PRE}-unending-away.png`});
  await p.evaluate(async () => { const q = window.__iq, g = q.guild, U = await import('/src/sim/unending.js'); q.setSpeed(0); q.hud.modal = null;
    setInterval(() => { const T = g.realm.trip; T.phase = 'home'; T.place = U.FOOT_ID; q.hud.modal = {k: 'unending'}; }, 30); });
  await p.mouse.move(200, 300); await p.waitForTimeout(1200); await p.mouse.move(210, 310); await p.waitForTimeout(300); await p.screenshot({path: `${OUT}/${PRE}-unending-foot.png`});
  if (errs.length) console.log('ERRORS\n' + errs.slice(0, 8).join('\n')); else console.log('shots ok'); await b.close();
})();
