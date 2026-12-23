// world growth batch 7: the three northern grounds, before and after, on the drawing chip (prints only; removed before the build)
const { chromium } = require('playwright'), port = process.argv[2];
const S = ['stormeyrie', 'lightsring', 'glasscrater'], K = [['snow', 13]];
(async () => { const b = await chromium.launch();
  for (const on of [true]){ const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.goto(`http://localhost:${port}/?dev=1&glhw=1`); await p.waitForTimeout(6000);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.advance(1); });
  for (const [n, site] of [[-1, S[0]]].concat(S.map((s, i) => [i, s]))) for (const [k, hr] of on && n >= 0 ? K : [K[0], ...(n >= 0 ? [K[3]] : [])]){ let r = null;
    try { r = await p.evaluate(async ([site, k, hr, on]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), PV = await import('/src/view/paving.js'), GR = await import('/src/view/ground.js'); PV.PAVE.on = on; q.hud.modal = null; q.hud.showResult = null; if (q.hud.closeWelcome) q.hud.closeWelcome(); q.guild.realm.welcomed = true; q.guild.realm.trip = null;
      const DAY = 1200, WX = await import('/src/view/wxmix.js'); let day = k === 'snow' ? 10*28 : 5*28 + 4; if (k === 'snow') for (let i = 0; i < 28; i++){ const l = WX.mixAt(q.guild, (day + i)*DAY + 13*50); if (l && l.rain > .5){ day += i; break; } } q.guild.clock = day*DAY + hr*50;
      for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = 60; }
      const run = q.testRun({seed: 44, site, weather: null}); q.setSpeed(0); if (k !== 'fight') run.foes.length = 0; q.step(1); const d = run.d, rm = d.rooms.slice().filter(x => x.type !== 'secret').sort((x, y) => y.w*y.h - x.w*x.h)[0]; await wait(1200);
      run.explored.fill(1); run.heroes.forEach((h, i) => { h.x = h.px = rm.cx + (i % 2)*1.2 - .2; h.y = h.py = rm.cy + (i >> 1)*1.2 + .2; });
      if (k === 'fight'){ run.foes.slice(0, 7).forEach((f, i) => { f.x = f.px = rm.cx + 2.5 - i % 3; f.y = f.py = rm.cy - 1.5 + (i / 3 | 0); f.hp = f.maxHp *= 4; }); q.setSpeed(1); await wait(4500); q.setSpeed(0);
        const it = Object.values(q.guild.heroes)[0].gear, one = Object.values(it || {}).find(x => x); if (one) ['unc', 'rar', 'epi', 'leg'].forEach((rar, i) => run.drops.push({...one, rar, x: rm.cx - 2 + i*1.1, y: rm.cy + 3})); }
      if (k === 'snow'){ const its = q.guild.stash && q.guild.stash.length ? q.guild.stash : run.heroes.map(h => Object.values(h.gear || {}).find(x => x && x.name)).filter(Boolean); if (its.length) ['rar', 'epi', 'leg', 'anc'].forEach((rar, i) => run.drops.push({...its[i % its.length], rar, x: rm.cx - 2.2 + i*1.3, y: rm.cy + 2.6 - i*.5, taken: false})); q.guild.clock = day*DAY + hr*50; q.setSpeed(.0005); } run.cam = [rm.cx, rm.cy]; q.view.cam = null; q.hud.banner = null; q.zoom(1.5, 'run'); await wait(4000);
      const G = globalThis.__IQ_GL, t = []; let last = performance.now(); for (let i = 0; i < 90; i++){ await new Promise(r => requestAnimationFrame(r)); const now = performance.now(); t.push(now - last); last = now; }
      const m = a => a.sort((x, y) => x - y)[a.length >> 1]; return {gl: !!(G && G.on), frame: +m(t).toFixed(1), fam: (GR.paveOf(d) || {}).fam || null, precip: run.sky && run.sky.precip, foes: run.foes.length, day: q.guild.clock/DAY, amb: run.ambient, sky: JSON.stringify(run.sky), drops: run.drops.length, mem: G && G.texBytes ? Math.round(G.texBytes/1e6) : null}; }, [site, k, hr, on]); } catch (e){ r = String(e).slice(0, 300); }
    if (n < 0) continue; console.log('FRAME', site, k, on ? 'after' : 'before', JSON.stringify(r));
    const j = (await p.screenshot({type: 'jpeg', quality: 72, scale: 'device'})).toString('base64'); for (let i = 0; i < j.length; i += 8000) console.log(`PIC:${site}-${k}-${on ? 'after' : 'before'}:` + j.slice(i, i + 8000)); }
  await c.close(); } await b.close(); })().catch(e => { console.log('FAILED', e.stack); process.exit(1); });
