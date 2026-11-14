// Easier on the phone (iq-m5-281): frames drawn a second and the main thread's busy time a second, by scene (a town, the
// Guild Quarter, the realm map, a dungeon fight, under a sheet running and paused, the realm map paused). Frames drawn are
// the game's own count (view/framepace.js PACE_NOW.drawn), else every animation frame (an older build). Run it against
// this build and an older one side by side: the machine is shared, so compare like with like.
// Usage: node tools/fps281.cjs <port> [seconds a scene]   (DSF=1 for a 1x screen, so a slow machine has room to reach 60)
const { chromium } = require('playwright');
const PORT = process.argv[2], SECS = +(process.argv[3] || 6);
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: +(process.env.DSF || 2), hasTouch: true, isMobile: true}), p = await c.newPage();
  await p.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); window.__RAF = 0; window.requestAnimationFrame = cb => raf(t => { window.__RAF++; cb(t); }); });
  const cdp = await c.newCDPSession(p); await cdp.send('Performance.enable');
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=cap`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true;
    let k = 0; while (!q.run && k++ < 300) q.advance(300); while (q.run && !q.run.result) q.step(200); let j = 0; while ((!q.run || q.run.result) && j++ < 600) q.advance(300); q.hud.modal = null; q.hud.showResult = null; });
  const SCENES = [
    ['town', 1, `const G = q.guild; G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place: 'town', party: G.company.members.slice(), readyAt: G.clock + 20*75, restUntil: G.clock + 20*75}); q.hud.open({k: 'town'}); await new Promise(r => setTimeout(r, 2500));`],
    ['guild quarter', 1, `q.hud.tabTo('hall'); await new Promise(r => setTimeout(r, 2000));`],
    ['realm map', 1, `q.hud.tabTo('map'); await new Promise(r => setTimeout(r, 2000));`],
    ['dungeon fight', 1, `q.hud.modal = null; q.testRun({seed: 4400, site: 'palewatch'}); q.step(40); q.hud.modal = null; q.hud.toast = null; await new Promise(r => setTimeout(r, 800));`],
    ['under a sheet, running', 1, `q.hud.tabTo('hall'); await new Promise(r => setTimeout(r, 800)); q.hud.open({k: 'handbook'}); await new Promise(r => setTimeout(r, 1200));`],
    ['under a sheet, paused', 0, `await new Promise(r => setTimeout(r, 1200));`],
    ['realm map, paused', 0, `q.hud.modal = null; q.hud.tabTo('map'); await new Promise(r => setTimeout(r, 1500));`],
  ];
  const metric = async () => { const M = (await cdp.send('Performance.getMetrics')).metrics, val = n => (M.find(m => m.name === n) || {}).value || 0; return {task: val('TaskDuration'), script: val('ScriptDuration')}; };
  for (const [name, spd, js] of SCENES){
    await p.evaluate(async ([js, spd]) => { const q = window.__iq; q.setSpeed(spd); await (new Function('q', 'return (async () => {' + js + '})()'))(q); }, [js, spd]);
    const a = await metric(), f0 = await p.evaluate(() => ({raf: window.__RAF, drawn: window.__IQ_PACE ? window.__IQ_PACE.drawn : null, t: performance.now()}));
    await p.waitForTimeout(SECS*1000);
    const z = await metric(), f1 = await p.evaluate(() => ({raf: window.__RAF, drawn: window.__IQ_PACE ? window.__IQ_PACE.drawn : null, t: performance.now(), mode: window.__iq.hud.mode, modal: window.__iq.hud.modal && window.__iq.hud.modal.k}));
    const s = (f1.t - f0.t)/1000, drawn = f1.drawn == null ? (f1.raf - f0.raf) : (f1.drawn - f0.drawn);
    console.log(`${name.padEnd(24)} frames drawn ${(drawn/s).toFixed(1).padStart(5)}/s (rAF ${((f1.raf - f0.raf)/s).toFixed(1)}/s)  main thread busy ${((z.task - a.task)/s*1000).toFixed(0).padStart(4)} ms/s (${((z.task - a.task)*1000/Math.max(1, f1.raf - f0.raf)).toFixed(1)} ms an animation frame)  script ${((z.script - a.script)/s*1000).toFixed(0)} ms/s  [${f1.mode}${f1.modal ? ' ' + f1.modal : ''}]`); }
  if (errs.length) console.log('page errors:', errs.slice(0, 4).join(' | '));
  await b.close(); })();
