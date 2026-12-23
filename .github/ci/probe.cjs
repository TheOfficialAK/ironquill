// the vault's chest in its vault, shut, opened and emptied, on the drawing chip (prints only; removed before the build)
const { chromium } = require('playwright'), port = process.argv[2];
(async () => { const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.goto(`http://localhost:${port}/?dev=1&glhw=1`); await p.waitForTimeout(6000);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.advance(1); });
  const shot = async n => { const j = (await p.screenshot({type: 'jpeg', quality: 72, scale: 'device'})).toString('base64'); for (let i = 0; i < j.length; i += 8000) console.log(`PIC:${n}:` + j.slice(i, i + 8000)); };
  for (const [name, kind, terrain, seed] of [['crypt', 'crypt', 'hills', 44], ['abbey', 'abbey', 'hills', 45], ['mine', 'mine', 'hills', 46]]){ let r = null;
    try { r = await p.evaluate(async ([kind, terrain, seed]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), DG = await import('/src/sim/dungeon.js'); q.hud.modal = null; q.hud.showResult = null; if (q.hud.closeWelcome) q.hud.closeWelcome(); q.guild.realm.welcomed = true; q.guild.realm.trip = null;
      for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = 60; }
      const run = q.testRun({seed, site: 'palewatch', weather: null, gen: DG.DUNGEON_GEN, where: {set: 'crypt', kind, terrain}}); q.setSpeed(0); run.foes.length = 0; q.step(1); const d = run.d, ch = d.props.find(x => x.chest); if (!ch) return 'no chest';
      await wait(1500); run.explored.fill(1); for (const [x, y] of d.gates) d.tiles[y*d.W + x] = 1; const rm = d.rooms[d.vault], free = []; for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (!d.props.some(z => Math.floor(z.x) === x && Math.floor(z.y) === y)) free.push([x + .5, y + .5]);
      const far = z => Math.abs(Math.hypot(z[0] - ch.x, z[1] - ch.y) - 2.6) + (z[0] - ch.x > .5 && z[1] - ch.y > .5 ? 3 : 0); free.sort((a, b) => far(a) - far(b)); run.heroes.forEach((h, k) => { const s = free[Math.min(free.length - 1, k*2)]; h.x = h.px = s[0]; h.y = h.py = s[1]; });
      run.cam = [ch.x, ch.y]; q.view.cam = null; q.hud.banner = null; q.zoom(1.5, 'run'); await wait(5000); window.__ch = ch; return {vault: [rm.w, rm.h], chest: [ch.x - rm.x, ch.y - rm.y], fam: kind}; }, [kind, terrain, seed]); } catch (e){ r = String(e).slice(0, 300); }
    console.log('FRAME', name, JSON.stringify(r)); await shot(name + '-shut'); await p.evaluate(async () => { if (window.__ch) window.__ch.opened = true; await new Promise(r => setTimeout(r, 1900)); }); await shot(name + '-open'); await p.waitForTimeout(4000); await shot(name + '-emptied'); }
  await b.close(); })().catch(e => { console.log('FAILED', e.stack); process.exit(1); });
