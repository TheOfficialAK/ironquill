// Screenshots for iq-m5-057 (dungeon puzzles and sprawling floors) at phone size, 402x874 at 3x: a sprawling floor
// zoomed out, a rune door being read, levers or statues mid-solve, a collapsing bridge over a chasm, a secret room
// found, a side wing passed by, a failure and its cost. Each is found by playing contracts until the moment comes.
// Usage: node tools/dungeonshots57.cjs <outdir> [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots57', PORT = process.argv[3] || process.env.PORT || '8897', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
// play contracts at a site, seed after seed, until cond(run) holds; then stop there (a few more ticks with extra)
const FIND = (site, cond, zoom, extra) => `const cond = ${cond}; let got = null;
  for (let seed = 1; seed <= 40 && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; } q.testRun({seed: seed*101, site: '${site}', weather: null, pzAvoid: []}); const run = q.run;
    for (let k = 0; k < 2400 && !run.result; k++){ q.step(4); if (cond(run)){ got = seed; break; } } }
  if (!got) throw new Error('not found');
  ${extra || ''}
  q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(900);`;
const SHOTS = [
  ['sprawl-zoomed-out', FIND('palewatch', `run => run.floorIdx === 0 && (run.d.chasms || []).length && run.t > 40`, .6,
    `const d = q.run.d; for (let i = 0; i < d.W*d.H; i++) if (!d.hidden[i]) q.run.explored[i] = 1; q.run.cam = null;`)],
  ['rune-door-read', FIND('palewatch', `run => run.busy && run.busy.kind === 'puzzle' && run.busy.p.kind === 'runes' && run.busy.ph === 'work' && run.busy.t > 1.6`, 1.4)],
  ['lever-statue-mid-solve', FIND('orra', `run => run.busy && run.busy.kind === 'puzzle' && ['levers', 'statues'].includes(run.busy.p.kind) && run.busy.ph === 'work' && run.busy.dev >= 1 && run.busy.t > .6`, 1.4)],
  ['collapsing-bridge', FIND('hollowmere', `run => run.busy && run.busy.kind === 'puzzle' && run.busy.p.kind === 'bridge' && run.busy.ph === 'cross' && run.busy.mid && run.busy.t > .2`, 1.3)],
  ['secret-room-found', FIND('palewatch', `run => (run.d.secrets || []).some(s => s.found && run.roomSeen[s.room])`, 1.2)],
  ['side-wing-skipped', FIND('orra', `run => (run.stats.wingsSkipped || 0) > 0`, .9)],
  ['failure-and-cost', FIND('orra', `run => run.busy && run.busy.kind === 'puzzle' && run.busy.ph === 'after' && run.busy.ok === false && run.busy.t > .35 && run.busy.t < .6`, 1.4)]];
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
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
