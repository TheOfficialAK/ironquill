// probe only (towns4): Highmoor on a phone, interleaved A/B of what each part of a frame costs at cpu/4
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8765', PLACE = process.argv[3] || 'highmoor';
(async () => {
  const b = await chromium.launch({args: ['--enable-precise-memory-info']});
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true});
  const p = await c.newPage(); p.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(1); q.hud.modal = null; });
  const cdp = await c.newCDPSession(p); await cdp.send('Performance.enable');
  await p.evaluate(id => window.__iq.hud.open({k: 'town', place: id}), PLACE);
  await p.waitForFunction(() => { const q = window.__iq; return q.hud.arriving == null && q.town && q.town.ready; }, null, {timeout: 180000});
  await p.evaluate(() => { const q = window.__iq; q.town.stage.follow = false; q.town.followId = null; q.town.cam = q.town.L.square.slice(); });
  await p.waitForTimeout(3000);
  const met = async () => { const {metrics} = await cdp.send('Performance.getMetrics'); const o = {}; for (const m of metrics) o[m.name] = m.value; return o; };
  const frames = secs => p.evaluate(secs => new Promise(res => { const fr = []; let last = performance.now(); const t0 = last;
    const tick = () => { const t = performance.now(); fr.push(t - last); last = t; if (t - t0 < secs*1000) requestAnimationFrame(tick); else { fr.shift(); fr.sort((a, b) => a - b); res({n: fr.length, p50: fr[fr.length >> 1]}); } }; requestAnimationFrame(tick); }), secs);
  const SW = (process.env.AB || 'base,alloff,nounits,nobody,shl0,cell0').split(',');
  const set = k => p.evaluate(k => { const L = globalThis.__IQ_LIT = {}; globalThis.__IQ_LIGHT = {n: 0, ms: 0, max: 0, all: []}; for (const g of ['__IQ_SHADOWLAYER', '__IQ_RAINONE', '__IQ_WETONE', '__IQ_CELLKEEP', '__IQ_ULFAST', '__IQ_LEGWHOLE', '__IQ_SHADOWONE', '__IQ_NOSAVE']) if (globalThis[g]) globalThis[g].on = true;
    if (k === 'alloff'){ for (const g of ['__IQ_SHADOWLAYER', '__IQ_RAINONE', '__IQ_WETONE', '__IQ_CELLKEEP', '__IQ_ULFAST', '__IQ_LEGWHOLE', '__IQ_SHADOWONE']) if (globalThis[g]) globalThis[g].on = false; return 'ok'; }
    const m = k.match(/^(\w+?)0$/); if (m){ const G = {wetone: '__IQ_WETONE', shl: '__IQ_SHADOWLAYER', rain: '__IQ_RAINONE', cell: '__IQ_CELLKEEP', ulfast: '__IQ_ULFAST', nosave: '__IQ_NOSAVE'}[m[1]]; if (globalThis[G]) globalThis[G].on = false; else return 'missing ' + G; } else if (k !== 'base') L[k] = 1; return 'ok'; }, k);
  const R = {}; for (const k of SW) R[k] = [];
  await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
  for (let round = 0; round < 8; round++) for (const k of SW){ const ok = await set(k); if (ok !== 'ok'){ R[k].push({skip: ok}); continue; } await p.waitForTimeout(600);
    const m0 = await met(); const F = await frames(2.5); const m1 = await met(); const P = await p.evaluate(() => globalThis.__IQ_LIGHT);
    const n = Math.max(1, F.n); R[k].push({p50: F.p50, js: (m1.ScriptDuration - m0.ScriptDuration)*1000/n, task: (m1.TaskDuration - m0.TaskDuration)*1000/n, ul: (P.ul || 0)/n, sh: (P.shadow || 0)/n}); }
  const AN = await p.evaluate(() => new Promise(res => { const A = globalThis.__IQ_ANIM || {drawn: 0}, d0 = A.drawn; let n = 0; const t = () => { if (++n < 30) requestAnimationFrame(t); else res((A.drawn - d0)/30); }; requestAnimationFrame(t); }));
  console.log('FIGURES drawn a frame', AN.toFixed(1));
  await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
  const med = a => { a = a.filter(x => x != null && !isNaN(x)).sort((x, y) => x - y); return a.length ? +a[a.length >> 1].toFixed(1) : null; };
  for (const k of SW){ const r = R[k]; if (r[0] && r[0].skip){ console.log('AB', k, r[0].skip); continue; } console.log('AB', k.padEnd(9), 'p50', med(r.map(x => x.p50)), 'js/frame', med(r.map(x => x.js)), 'task/frame', med(r.map(x => x.task)), 'ul', med(r.map(x => x.ul)), 'shadowJS', med(r.map(x => x.sh)), ' rounds p50', r.map(x => x.p50.toFixed(0)).join('/')); }
  const sky = await p.evaluate(() => { const s = window.__iq.town && window.__iq.town.run && window.__iq.town.run.sky; return s ? JSON.stringify({rain: s.rain, wet: s.wet, k: s.k}) : 'none'; }).catch(e => String(e)); console.log('SKY', sky);
  await b.close();
})().catch(e => { console.log('ERR', e); process.exit(1); });
