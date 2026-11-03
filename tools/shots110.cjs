// Screenshots for iq-m5-110 (others in the dungeon the whole way) at phone size, 402x874 at 3x. Each shot forces a party
// of others onto a real contract (testRun with `meet`) and plays until the moment comes: another guild's party at work in
// a hall the Company has seen (by their own torchlight, their name over them in their colours), a friendly party fighting
// beside the Company, a greedy party racing for a chest, a cutthroat party beaten and yielding, a party found beaten at the
// lair door. With `before` it plays main's old meeting (a race) and shows the racing party standing by the emptied chest.
// Usage: node tools/shots110.cjs <outdir> [port] [only,names|before]   (serve the folder first)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots110', PORT = process.argv[3] || process.env.PORT || '18951', ARG = process.argv[4] || '', BEFORE = ARG === 'before', ONLY = ARG && !BEFORE ? ARG.split(',') : null;
const rival = (temper, head) => `{temper: '${temper}', who: 'rival', id: null, name: 'The Silver Keys', cols: ['#3a5a9a', '#e8d8a0'], n: 4, cls: ['knight', 'ranger', 'mage', 'cleric'], lv: 30, siteLv: 30, head: ${head}, pace: 1}`;
const FIND = (site, meet, cond, zoom, tries) => `const cond = ${cond}; let got = null;
  for (let seed = 1; seed <= ${tries || 12} && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    q.testRun({seed: seed*173, site: '${site}', weather: null, pzAvoid: [], meet: ${meet}}); const run = q.run;
    for (let k = 0; k < 4000 && !run.result; k++){ q.step(4); if (cond(run)){ got = seed; break; } } }
  if (!got) throw new Error('not found');
  q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(1100);`;
const exp = `run => { const d = run.d, S = (run.strangers || []).filter(s => s.alive && !s.downed); return S.some(s => run.explored[Math.floor(s.y)*d.W + Math.floor(s.x)] && !run.visible[Math.floor(s.y)*d.W + Math.floor(s.x)] && (s.doing === 'fight' || s.doing === 'work')) && S.some(s => { const L = run.heroes[0]; return Math.hypot(s.x - L.x, s.y - L.y) < 11; }); }`;
const SHOTS = BEFORE ? [
  ['before-race-standing', FIND('palewatch', `{kind: 'race', who: 'rival', id: null, name: 'The Silver Keys', cols: ['#3a5a9a', '#e8d8a0'], n: 3, lv: 30, floor: 0, temper: 'race'}`, `run => run.meet && run.meet.raced && run.meet.raced.won === true && (run.t - run.meet.metT) > 14`, .9)]] : [
  ['others-at-work-in-the-dark', FIND('palewatch', rival('neutral', .05), exp, .7, 16)],
  ['friendly-fighting-beside', FIND('palewatch', rival('friendly', .1), `run => run.meet && run.meet.mode && run.meet.mode.k === 'team' && run.inFight && run.meet.hits > 2`, 1.1)],
  ['greedy-racing-for-a-chest', FIND('palewatch', rival('greedy', .1), `run => run.meet && run.meet.mode && run.meet.mode.k === 'race' && run.meet.mode.t > 1.2`, 1.1)],
  ['cutthroats-beaten-yield', FIND('palewatch', `{temper: 'cutthroat', who: 'hunter', name: 'Ketti Two-Knives', n: 3, cls: ['rogue', 'ranger', 'knight'], lv: 30, siteLv: 30, head: .1, pace: 1}`, `run => run.meet && run.meet.mode && run.meet.mode.k === 'fight' && run.strangers.some(s => s.alive && s.anim.work === 'kneel')`, 1.2)],
  ['found-beaten-at-the-lair', FIND('millers', rival('greedy', 1.6), `run => run.meet && run.meet.found && run.t - run.meet.meets[run.meet.meets.length - 1].t > 1.5`, 1)]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (const h of Object.values(g.heroes)) h.lv = Math.max(h.lv || 1, 30); });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); const log = await p.evaluate(() => (window.__iq.run.log || []).slice(-6).map(l => l.text)); console.log(name, 'ok', '|', log.join(' / ')); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
