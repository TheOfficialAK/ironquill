// temporary: a night's camp on the chip, before and after, in the same camp; removed before the build
const pw = require('playwright'), PORT = process.argv[2], TAG = process.env.TAG;
const SITES = (process.env.SITES || 'cinderfield,hollowmere,orra,slagkings,whiteveil').split(',');
const FIND = (site, six) => `const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), g = q.guild; let got = null; q.setSpeed(0);
  for (let seed = 1; seed <= 6 && !got; seed++){ q.hud.modal = null; g.realm.trip = null; for (const h of Object.values(g.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    q.testRun({seed: seed*131, site: '${site}', pzAvoid: []${six ? ', big: 2' : ''}}); const run = q.run;
    for (let k = 0; k < 9000 && !run.result; k++){ q.step(8); const B = run.busy; if (B && B.kind === 'night' && B.phase === 'sleep' && B.t > 40 && !B.inFight && run.heroes.filter(h => h.asleep).length >= 3){ got = seed; break; } } }
  if (!got) return 'no camp';
  const run = q.run, N = run.busy; for (const f of run.foes) if (!f.alive && q.view.dead) q.view.dead.set(f.id, 9);
  run.events.length = 0; if (q.view.fx) q.view.fx.length = 0; if (q.view.nums) q.view.nums.length = 0; q.hud.modal = null; q.hud.toast = null; q.hud.banner = null; q.zoom(2, 'run'); run.cam = [N.x, N.y]; await wait(6000);
  return 'seed ' + got + ' floor ' + run.floor + ' beds ' + N.beds.length + ' at ' + N.x + ',' + N.y;`;
const READ = async secs => { const q = window.__iq, F = globalThis.__IQ_FM; if (F && F.times) F.times.reset(); q.setSpeed(1); const T = [], t0 = performance.now(); let l = t0; while (performance.now() - t0 < secs*1000){ await new Promise(r => requestAnimationFrame(r)); const t = performance.now(); T.push(t - l); l = t; } const still = q.run && q.run.busy && q.run.busy.phase; q.setSpeed(0); T.sort((a, b) => a - b); return `raf p50 ${T[T.length >> 1].toFixed(1)} mean ${(T.reduce((a, b) => a + b, 0)/T.length).toFixed(1)} p95 ${T[Math.floor(T.length*.95)].toFixed(1)} | ${JSON.stringify(F && F.times ? F.times.stats() : null).slice(0, 700)} | ${still} | ${(globalThis.__IQ_GL || {}).texMB} MB`; };
(async () => { const b = await pw.chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block'});
  await c.addInitScript(() => { let s = 4242; Math.random = () => { s = Math.imul(s ^ s >>> 15, 1 | s); s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s; return ((s ^ s >>> 14) >>> 0)/4294967296; }; });      /* the same guild each time, so the same camp */ const p = await c.newPage(); p.setDefaultTimeout(400000); p.on('pageerror', e => console.log('PAGE ERROR', String(e).slice(0, 300)));
  await p.goto(`http://localhost:${PORT}/?dev=1&glhw=1&fps=free`); await p.waitForFunction(() => window.__iq && window.__iq.guild); await p.waitForTimeout(2500);
  for (let i = 0; i < 30 && await p.evaluate(() => window.__iq.start && window.__iq.start.on); i++){ await p.keyboard.press('Enter'); await p.waitForTimeout(1000); }
  await p.evaluate(() => { const q = window.__iq, g = q.guild; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} g.realm.welcomed = true; q.setSpeed(0); q.hud.modal = null; for (const h of Object.values(g.heroes)) h.lv = Math.max(h.lv || 1, 75); });
  console.log(TAG, 'gl', await p.evaluate(() => JSON.stringify({on: globalThis.__IQ_GL.on, why: globalThis.__IQ_GL.why})));
  for (const s of SITES){ const [site, six] = s.split(':'); try { const r = await p.evaluate(`(async () => { ${FIND(site, six)} })()`); console.log(`== ${TAG} ${site}: ${r}`);
      if (process.env.PIC){ const im = (await p.screenshot({type: 'jpeg', quality: 80})).toString('base64'); for (let j = 0; j < im.length; j += 6000) console.log(`PIC:${TAG}-${site}:${im.slice(j, j + 6000)}`); }
      console.log(`   ${TAG} ${site}: ${await p.evaluate(READ, 8)}`); } catch (e){ console.log(`== ${TAG} ${s} FAILED ${String(e).slice(0, 400)}`); } }
  await b.close(); process.exit(0); })().catch(e => { console.log('FAILED', e); process.exit(1); });
