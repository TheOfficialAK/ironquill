// Screenshots for iq-m5-130 (camping inside a long dungeon) at phone size, 402x874 at 3x: the Company camped in a grand
// crypt (a barricade and a shuttered lantern) and a grand mine (a small fire and a watch at the mouth), asleep with one on
// watch, and the camp being made. Each is found by playing the contract until the moment comes; the camera is framed on
// the camp (run.cam, the view only). Neutral names (camp130_01.png on), as the camp's above ground: what happens in the
// night is never named.
// Usage: node tools/campshots130.cjs <outdir> [port]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots130', PORT = process.argv[3] || process.env.PORT || '19201';
const FIND = (site, cond, zoom, six) => `const cond = ${cond}; let got = null;
  for (let seed = 1; seed <= 6 && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    q.testRun({seed: seed*131, site: '${site}', pzAvoid: []${six ? ', big: 2' : ''}}); const run = q.run;
    for (let k = 0; k < 9000 && !run.result; k++){ q.step(8); if (cond(run)){ got = seed; break; } } }
  if (!got) throw new Error('not found');
  { const run = q.run, N = run.busy, d = run.d, rm = d.rooms[N.room]; for (let y = rm.y - 2; y <= rm.y + rm.h + 1; y++) for (let x = rm.x - 2; x <= rm.x + rm.w + 1; x++) if (y >= 0 && x >= 0 && y < d.H && x < d.W) run.explored[y*d.W + x] = 1; run.cam = [N.x, N.y]; }
  for (const f of q.run.foes) if (!f.alive && q.view.dead) q.view.dead.set(f.id, 9);      // (the fallen already gone, as the live view fades them)
  q.run.events.length = 0; if (q.view.fx) q.view.fx.length = 0; if (q.view.nums) q.view.nums.length = 0; q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(3500);`;
const asleep = `run => run.busy && run.busy.kind === 'night' && run.busy.phase === 'sleep' && run.busy.t > 40 && !run.busy.inFight && run.heroes.filter(h => h.asleep).length >= 3`;
const pitch = `run => run.busy && run.busy.kind === 'night' && run.busy.phase === 'pitch' && run.busy.pt > 8`;
const SHOTS = [['camp130_01', FIND('orra', asleep, 1.15)], ['camp130_02', FIND('hollowmere', asleep, 1.15)], ['camp130_03', FIND('orra', pitch, 1.15)],
  ['camp130_04', FIND('hollowmere', asleep, 1.8)], ['camp130_07', FIND('orra', asleep, 1.8)], ['camp130_05', FIND('blackpyre', asleep, 1.15)], ['camp130_06', FIND('hollowkings', asleep, 1.15)]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (const h of Object.values(g.heroes)) h.lv = Math.max(h.lv || 1, 75); });
  const index = [];
  for (const [name, js] of SHOTS){
    try { const what = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); return q.run.name + ' (' + q.run.busy.style + ', ' + q.run.busy.phase + ')'; }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok', what); index.push(`${name}: ${what}`); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  require('fs').writeFileSync(`${OUT}/index.txt`, index.join('\n') + '\n');
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
