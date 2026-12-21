// place10 pictures: a grand dungeon's night camp (Hollowmere, a wild camp; Kingsgrave, a lantern camp), the atlas's rules on
// and off on the same night, at iPhone 16 Pro size (402 x 874 CSS px, 3x) with WebGL on.
const { chromium } = require('playwright');
const PA = process.argv[2] || '8765';
const out = (name, buf) => { const b64 = buf.toString('base64'); console.log(`IMG-BEGIN ${name}.jpg`); for (let i = 0; i < b64.length; i += 4000) console.log('IMG ' + b64.slice(i, i + 4000)); };
(async () => { const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  for (const [site, seed] of [['hollowmere', 9100], ['kingsgrave', 9133]]){
    const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => console.log('page error', e.message));
    await p.goto(`http://localhost:${PA}/?dev=1&fps=free&gl=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
    await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} const q = window.__iq; if (q.startTest) q.startTest(); q.guild.realm.welcomed = true; });
    try { await p.getByText('GOT IT').first().click({timeout: 8000}); await p.waitForTimeout(500); } catch (e) {}
    await p.evaluate(async ([site, seed]) => { const q = window.__iq, R = await import('/src/sim/realm.js'), st = R.SITES.find(x => x.id === site); for (const h of Object.values(q.guild.heroes)) if ((h.lv || 1) < st.level + 2) h.lv = st.level + 2; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
      const B = q.guild.heroes.Brann || Object.values(q.guild.heroes)[0]; B.squire = B.squire || {name: 'Pip', since: 0}; q.testRun({seed, site}); q.setSpeed(0); }, [site, seed]);
    const N = await p.evaluate(async () => { const q = window.__iq, GC = await import('/src/view/grandcamp.js'), run = q.run;
      for (let k = 0; k < 400000 && run && !run.result; k++){ q.step(1); run.events.length = 0; run.bubbles.length = 0; GC.campFollowers(run); const N = run.busy && run.busy.kind === 'night' ? run.busy : null; if (N && N.phase === 'sleep' && N.t > 200) return {x: N.x, y: N.y, style: N.style}; }
      return null; });
    console.log(site, 'night', JSON.stringify(N)); if (!N){ await c.close(); continue; }
    for (const on of [false, true]){ const info = await p.evaluate(async ([on, at]) => { const q = window.__iq, GC = await import('/src/view/grandcamp.js'), run = q.run; GC.GCAMP.rules = on; const S = GC.followerState(run); if (S) S.plan = null;
        const P = GC.grandPieces(run); q.zoom(1.5, 'run'); run.cam = [at.x, at.y]; if (q.view) q.view.cam = null; q.hud.modal = null; q.hud.banner = null; q.view.fx.length = 0; q.view.nums.length = 0; q.setSpeed(1); await new Promise(r => setTimeout(r, 3000)); q.setSpeed(0); await new Promise(r => setTimeout(r, 1200));
        return (P || []).map(o => o.type + '@' + o.x + ',' + o.y); }, [on, N]);
      console.log(site, on ? 'rules on' : 'rules off', JSON.stringify(info)); await p.waitForTimeout(700); out(`grandcamp-${site}-${on ? 'after' : 'before'}`, await p.screenshot({type: 'jpeg', quality: 60})); }
    await c.close(); }
  await b.close(); })().catch(e => { console.log('probe failed', e); process.exit(1); });
