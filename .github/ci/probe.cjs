// world growth batch 1: the dungeon floors before and after, seen and timed on the drawing chip (prints only; removed before the build)
const { chromium } = require('playwright'), { spawn } = require('child_process'), port = process.argv[2];
const run = (tag, args, env) => new Promise(done => { const c = spawn('node', args, {env: {...process.env, ...env}}); let o = ''; c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', k => { console.log(`=== ${tag} exit ${k}\n` + o.slice(-3500)); done(); }); });
const SITES = [['sixthdawn', 'boss'], ['sinks', 'way'], ['rimevault', 'boss'], ['emberforge', 'way']];
(async () => { const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.goto(`http://localhost:${port}/?dev=1&glhw=1`); await p.waitForTimeout(6000);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.advance(1); });
  for (const [site, where] of SITES) for (const on of [false, true, false, true]){ const first = !p[`d${site}${on}`]; p[`d${site}${on}`] = 1;
    const r = await p.evaluate(async ([site, where, on]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), PV = await import('/src/view/paving.js'); PV.PAVE.on = on; q.hud.modal = null; q.hud.showResult = null; if (q.hud.closeWelcome) q.hud.closeWelcome(); q.guild.realm.welcomed = true; q.guild.realm.trip = null;
      for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = 60; }
      const run = q.testRun({seed: 41, site, weather: null}); q.setSpeed(0); for (let k = 0; k < 60; k++) q.step(1); const d = run.d;
      let rm = where === 'boss' ? null : d.rooms[d.start || 0]; if (where === 'boss') rm = d.rooms.filter(r => ['shrine', 'vault', 'boss'].includes(r.type)).sort((a, b) => b.w*b.h - a.w*a.h)[0] || d.rooms[d.exit]; else rm = d.rooms.filter(r => r.type === 'guard')[0] || rm;
      run.explored.fill(1); run.heroes.forEach((h, k) => { h.x = h.px = rm.cx - 1 + (k % 3); h.y = h.py = rm.cy + 1.5 + (k/3 | 0); }); run.cam = [rm.cx, rm.cy]; q.view.cam = null; q.hud.banner = null; q.zoom(null, 'run'); await wait(5000);
      const G = globalThis.__IQ_GL, n = [], t = [], bt = []; let last = performance.now(); for (let i = 0; i < 90; i++){ await new Promise(r => requestAnimationFrame(r)); const now = performance.now(); t.push(now - last); last = now; if (G && G.last){ n.push(G.last.quads || 0); bt.push(G.last.batches || 0); } }
      const m = a => a.sort((x, y) => x - y)[a.length >> 1]; return {gl: !!(G && G.on), quads: m(n), batches: m(bt), frame: +m(t).toFixed(1), room: rm.type, size: rm.w + 'x' + rm.h, floor: run.floor, mem: G && G.texBytes ? Math.round(G.texBytes/1e6) : null}; }, [site, where, on]);
    console.log('FRAME', site, on ? 'after' : 'before', JSON.stringify(r));
    if (first){ const j = (await p.screenshot({type: 'jpeg', quality: 72, scale: 'device'})).toString('base64'); for (let i = 0; i < j.length; i += 8000) console.log(`PIC:${site}-${on ? 'after' : 'before'}:` + j.slice(i, i + 8000)); } }
  await b.close(); await run('fights', ['tools/sceneframe.cjs', port], {GL: '1', SCENES: 'dungeon:cinderfield,dungeon:ravenscar,dungeon:sinks'}); })().catch(e => { console.log('FAILED', e.stack); process.exit(1); });
