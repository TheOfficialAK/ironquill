// world growth batch 2: the open country's grounds before and after, seen and timed on the drawing chip (prints only; removed before the build)
const { chromium } = require('playwright'), port = process.argv[2];
const S = [['pedlar', 'farm', 'heartland'], ['bear', 'wood', 'vellmarch'], ['wisps', 'marsh', 'gloamfen'], ['ashsquall', 'ash', 'cinder'], ['rockfall', 'hills', 'vellmarch'], ['beast:thornback:bf_lake', '', 'frostspine'], ['beast:greymaw:bf_crater', '', 'shatter'], ['beast:thornback:bf_ravine', '', 'vellmarch']];
(async () => { const b = await chromium.launch(), seen = {};
  for (const on of [true]){ const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('PAGE ERROR', e.message)); await p.goto(`http://localhost:${port}/?dev=1&glhw=1`); await p.waitForTimeout(6000);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.advance(1); });
  for (const [id, terrain, region] of [['highwayman', 'farm', 'vellmarch']].concat(S)){ seen[id + on] = (seen[id + on] || 0) + 1; const first = id !== 'highwayman' && seen[id + on] === 1; let r = null;
    try { r = await p.evaluate(async ([id, terrain, region, on]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), O = await import('/src/view/openland.js'); O.OPENLAND.on = on; q.hud.modal = null; q.hud.showResult = null; if (q.hud.closeWelcome) q.hud.closeWelcome(); q.guild.realm.welcomed = true;
      const ST = globalThis.__IQ_GROUND || {}, b0 = ST.ms || 0, n0 = ST.bakes || 0; ST.maxMs = 0; const op = []; let go = true, l0 = performance.now(); (function f(){ const n = performance.now(); op.push(n - l0); l0 = n; if (go) requestAnimationFrame(f); })();
      const [k, a, m] = id.split(':'); if (k === 'beast') await q.testBeast(a, m, region, 4); else await q.testScene(id, 1, null, null, {terrain, region}); q.setSpeed(1); await wait(2500); q.setSpeed(0); await wait(2500); go = false; q.hud.banner = null;
      const G = globalThis.__IQ_GL, n = [], t = []; let last = performance.now(); for (let i = 0; i < 90; i++){ await new Promise(r => requestAnimationFrame(r)); const now = performance.now(); t.push(now - last); last = now; if (G && G.last) n.push(G.last.quads || 0); }
      const md = a => a.sort((x, y) => x - y)[a.length >> 1]; op.sort((x, y) => y - x); return {gl: !!(G && G.on), quads: md(n), frame: +md(t).toFixed(1), worstOpening: op.slice(0, 4).map(Math.round), bakeMs: Math.round((ST.ms || 0) - b0), bakes: (ST.bakes || 0) - n0, maxBake: Math.round(ST.maxMs || 0), mem: G && G.texBytes ? Math.round(G.texBytes/1e6) : null}; }, [id, terrain, region, on]); } catch (e){ r = String(e).slice(0, 300); }
    console.log('FRAME', id, on ? 'after' : 'before', JSON.stringify(r));
    if (first){ const j = (await p.screenshot({type: 'jpeg', quality: 72, scale: 'device'})).toString('base64'); for (let i = 0; i < j.length; i += 8000) console.log(`PIC:${id.replace(/:/g, '_')}-${on ? 'after' : 'before'}:` + j.slice(i, i + 8000)); } }
  await c.close(); } await b.close(); })().catch(e => { console.log('FAILED', e.stack); process.exit(1); });
