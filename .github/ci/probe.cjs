// world growth batch 3: the dungeons' doorways, chest and safe traps before and after, seen and timed on the drawing chip (prints only; removed before the build)
const { chromium } = require('playwright'), port = process.argv[2];
const S = [['sixthdawn', 'leaves'], ['sinks', 'raised'], ['rimevault', 'leaves'], ['emberforge', 'broken'], ['palewatch', 'leaves'], ['sixthdawn', 'vault']];
(async () => { const b = await chromium.launch();
  for (const on of [false, true]){ const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.goto(`http://localhost:${port}/?dev=1&glhw=1`); await p.waitForTimeout(6000);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.advance(1); });
  for (const [site, want] of [['palewatch', 'raised']].concat(S, [['sixthdawn', 'leaves']])){ let r = null; const first = on && !p[site + want]; p[site + want] = 1;
    try { r = await p.evaluate(async ([site, want, on]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), DD = await import('/src/view/dundoors.js'); DD.DUNDOORS.on = on; q.hud.modal = null; q.hud.showResult = null; if (q.hud.closeWelcome) q.hud.closeWelcome(); q.guild.realm.welcomed = true; q.guild.realm.trip = null;
      for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = 60; }
      const run = q.testRun({seed: 41, site, weather: null}); q.setSpeed(0); for (let k = 0; k < 60; k++) q.step(1); const d = run.d, L = DD.planDoors(d, run.where), D = L.find(x => x.kind === want && (x.rot === 0 || x.rot === 1)) || L.find(x => x.kind === want) || L[0];
      let cx = D ? D.x + .5 : 8, cy = D ? D.y + .5 : 8; const ch = d.props.find(x => x.chest); if (want === 'vault' && ch){ ch.opened = true; cx = ch.x; cy = ch.y; const t = {type: 'spikes', x: Math.floor(cx) + 1.5, y: Math.floor(cy) + 1.5, seen: true, disarmed: true, sprung: 999}; d.traps.push(t, {...t, x: t.x - 2}, {...t, y: t.y - 2}, {...t, disarmed: false, sprung: 0, x: t.x - 3}); }
      run.explored.fill(1); const A = D ? [D.ox, D.oy] : [0, 0]; run.heroes.forEach((h, k) => { h.x = h.px = cx + (want === 'vault' ? -1.6 + k : A[0]*(1.2 - k*1.1) + (D ? D.ax*(.3 + (k % 2)*.5) : 0)); h.y = h.py = cy + (want === 'vault' ? 2 : A[1]*(1.2 - k*1.1) + (D ? D.ay*(.3 + (k % 2)*.5) : 0)); }); run.cam = [cx, cy]; q.view.cam = null; q.hud.banner = null; q.zoom(null, 'run'); await wait(5000);
      const G = globalThis.__IQ_GL, n = [], t = []; let last = performance.now(); for (let i = 0; i < 90; i++){ await new Promise(r => requestAnimationFrame(r)); const now = performance.now(); t.push(now - last); last = now; if (G && G.last) n.push(G.last.quads || 0); }
      const m = a => a.sort((x, y) => x - y)[a.length >> 1]; return {gl: !!(G && G.on), quads: m(n), frame: +m(t).toFixed(1), doors: L.length, drawn: (run.buildings || []).length, mem: G && G.texBytes ? Math.round(G.texBytes/1e6) : null}; }, [site, want, on]); } catch (e){ r = String(e).slice(0, 300); }
    console.log('FRAME', site, want, on ? 'after' : 'before', JSON.stringify(r));
    if (first){ const j = (await p.screenshot({type: 'jpeg', quality: 72, scale: 'device'})).toString('base64'); for (let i = 0; i < j.length; i += 8000) console.log(`PIC:${site}-${want}:` + j.slice(i, i + 8000)); } }
  await c.close(); } await b.close(); })().catch(e => { console.log('FAILED', e.stack); process.exit(1); });
