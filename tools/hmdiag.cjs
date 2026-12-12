// probe only (iq-m5-404): why Highmoor is slow and crashes on an iPhone 16 Pro: draws, stand-ins, caches, canvases, heap
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8765', PLACE = process.argv[3] || 'highmoor';
(async () => {
  const b = await chromium.launch({args: ['--enable-precise-memory-info']});
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true});
  await c.addInitScript(() => { const D = globalThis.__DG = {st: {}, cv: 0, cvpx: 0, calls: 0, frame: 0, hist: null, byCv: null, rec: false};
    const ce = Document.prototype.createElement; Document.prototype.createElement = function(t, ...a){ const e = ce.call(this, t, ...a); if (String(t).toLowerCase() === 'canvas'){ D.cv++; if (D.who){ const st = (new Error().stack || '').split('\n').slice(2, 4).map(l => l.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '')).join(' < '); D.who[st] = (D.who[st] || 0) + 1; } } return e; };
    const wd = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width'), hd = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'height');
    Object.defineProperty(HTMLCanvasElement.prototype, 'width', {get(){ return wd.get.call(this); }, set(v){ D.cvpx += Math.max(0, v - wd.get.call(this))*(hd.get.call(this) || 1); wd.set.call(this, v); }});
    const P = CanvasRenderingContext2D.prototype;
    for (const k of ['drawImage', 'fillRect', 'fill', 'stroke', 'fillText', 'putImageData', 'clearRect', 'strokeRect']){ const f = P[k]; P[k] = function(...a){ D.calls++;
      if (D.rec){ const cv = this.canvas; if ((cv.width >= 300 || cv.width === 235) && cv !== D.main){ const st = (new Error().stack || '').split('\n').slice(2, 5).map(l => l.trim().replace(/^at /, '').replace(/ \(.*\/(src\/[^:]+:\d+):\d+\)/, ' $1')).join(' < '); const kk = cv.width + ' ' + k + ' ' + st; D.st[kk] = (D.st[kk] || 0) + 1; } const id = cv === D.main ? 'MAIN' : `${cv.width}x${cv.height}`; D.byCv[id] = (D.byCv[id] || 0) + 1;
        if (k === 'drawImage' && cv === D.main){ const s = a[0], sz = s && s.width ? `${s.width}x${s.height}` : '?', w = a.length >= 9 ? a[7] : a.length >= 5 ? a[3] : (s && s.width); const bk = k + ' ' + (w <= 8 ? '<=8' : w <= 32 ? '<=32' : w <= 128 ? '<=128' : '>128'); D.hist[bk] = (D.hist[bk] || 0) + 1; }
        else if (cv === D.main){ D.hist[k] = (D.hist[k] || 0) + 1; } }
      return f.apply(this, a); }; } });
  const p = await c.newPage(); p.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(1); q.hud.modal = null; });
  const cdp = await c.newCDPSession(p); const SLOWO = +(process.env.SLOWOPEN || 0); if (SLOWO) await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOWO});
  await p.evaluate(id => window.__iq.hud.open({k: 'town', place: id}), PLACE);
  await p.waitForFunction(() => { const q = window.__iq; return q.hud.arriving == null && q.town && q.town.ready; }, null, {timeout: 180000});
  await p.evaluate(() => { const q = window.__iq; q.town.stage.follow = false; q.town.followId = null; q.town.cam = q.town.L.square.slice(); const cvs = [...document.querySelectorAll('canvas')]; globalThis.__DG.main = cvs.sort((a, b) => b.width*b.height - a.width*a.height)[0]; });
  const sample = () => p.evaluate(async () => { const q = window.__iq, D = globalThis.__DG, BA = await import('/src/view/buildart.js'), LR = await import('/src/gfx/lru.js');
    const T = q.town, inWin = b => T.inWinRect(b.x, b.y, b.w, b.h, 0), vis = T.closed.filter(inWin), stood = vis.filter(b => b._key && /:stand$/.test(b._key) || b._stood).length;
    const lru = LR.cacheStats().map(s => `${s.name} ${(s.px/1e6).toFixed(1)}/${(s.budget/1e6).toFixed(1)}M d${s.drops}`).join('; ');
    const m = performance.memory || {}; return {ps: BA.paintedStats(), vis: vis.length, stood, cv: D.cv, cvpx: D.cvpx, heap: Math.round((m.usedJSHeapSize || 0)/1e6), lru, zoom: q.zoom ? q.zoom(null, 'town') : null, mainW: D.main && D.main.width, mainH: D.main && D.main.height}; });
  const frames = secs => p.evaluate(secs => new Promise(res => { const D = globalThis.__DG, fr = [], dc = []; let last = performance.now(), c0 = D.calls; const t0 = last;
    const tick = () => { const t = performance.now(); fr.push(t - last); dc.push(D.calls - c0); c0 = D.calls; last = t; if (t - t0 < secs*1000) requestAnimationFrame(tick); else { fr.shift(); dc.shift(); fr.sort((a, b) => a - b); dc.sort((a, b) => a - b); res({n: fr.length, p50: +fr[fr.length >> 1].toFixed(1), p95: +fr[Math.floor(fr.length*.95)].toFixed(1), calls50: dc[dc.length >> 1]}); } }; requestAnimationFrame(tick); }), secs);
  let prev = await sample(); console.log('OPEN', JSON.stringify(prev));
  await p.evaluate(() => { globalThis.__DG.who = {}; }); await p.waitForTimeout(+(process.env.WHO || 5000)); const who = await p.evaluate(() => { const W = globalThis.__DG.who; globalThis.__DG.who = null; return Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 15); }); console.log('CANVAS MAKERS in 5 s:'); for (const [k, n] of who) console.log('  ' + n + '  ' + k);
  for (let i = 0; i < 12; i++){ await p.waitForTimeout(2500); const s = await sample(); if (SLOWO && i === 11) await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1}); console.log(`t+${(i + 1)*2.5}s vis ${s.vis} stood ${s.stood} | bld cache n ${s.ps.n} px ${(s.ps.px/1e6).toFixed(2)}M/${(s.ps.budget/1e6).toFixed(1)}M | canvases +${s.cv - prev.cv} (+${((s.cvpx - prev.cvpx)/1e6).toFixed(1)}Mpx) | heap ${s.heap}MB | ${s.lru}`); prev = s; }
  console.log('MAIN canvas', prev.mainW, 'x', prev.mainH, 'zoom', prev.zoom);
  console.log('CUTS', JSON.stringify(await p.evaluate(() => ({strip: globalThis.__IQ_STRIPRUN, smoke: globalThis.__IQ_SMOKEKEEP, glyphs: globalThis.__IQ_GLYPHS}))));
  console.log('FRAMES cpu/1', JSON.stringify(await frames(4)));
  await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4}); console.log('FRAMES cpu/4', JSON.stringify(await frames(4))); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
  const one = await p.evaluate(() => new Promise(res => { const D = globalThis.__DG; requestAnimationFrame(() => { D.rec = true; D.hist = {}; D.byCv = {}; D.st = {}; requestAnimationFrame(() => { D.rec = false; res({st: Object.entries(D.st).sort((a, b) => b[1] - a[1]).slice(0, 30), hist: D.hist, byCv: Object.entries(D.byCv).sort((a, b) => b[1] - a[1]).slice(0, 12)}); }); }); }));
  console.log('ONE FRAME main-canvas calls', JSON.stringify(one.hist)); console.log('ONE FRAME calls by canvas', JSON.stringify(one.byCv)); console.log('ONE FRAME world/light calls by caller:'); for (const [k, n] of one.st) console.log('  ' + n + '  ' + k);
  // profile 3 s of frames at cpu/4: the top self-time functions
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {interval: 200}); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4}); await cdp.send('Profiler.start'); await p.waitForTimeout(3000);
  const {profile} = await cdp.send('Profiler.stop'); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
  const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n])), dt = profile.timeDeltas; const cnt = new Map(); profile.samples.forEach((id, i) => cnt.set(id, (cnt.get(id) || 0) + (dt[i] || 0)));
  for (const [id, us] of cnt){ const n = byId.get(id), f = n.callFrame, k = `${f.functionName || '(anon)'} ${String(f.url).split('/').slice(-2).join('/')}:${f.lineNumber + 1}`; self.set(k, (self.get(k) || 0) + us); }
  const tot = [...self.values()].reduce((a, b) => a + b, 0); console.log('PROFILE self time top (of', Math.round(tot/1000), 'ms):'); for (const [k, us] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(`  ${(us/tot*100).toFixed(1)}%  ${k}`);
  // pan across the city for 20 s: canvases and heap as new streets come into view
  const s0 = await sample();
  for (let i = 0; i < 8; i++){ await p.evaluate(i => { const T = window.__iq.town, sq = T.L.square; T.cam = [sq[0] + (i % 4 - 1.5)*14, sq[1] + (Math.floor(i/4) - .5)*20]; }, i); await p.waitForTimeout(2500); const s = await sample(); console.log(`pan ${i} vis ${s.vis} stood ${s.stood} | bld px ${(s.ps.px/1e6).toFixed(2)}M n ${s.ps.n} | canvases +${s.cv - s0.cv} | heap ${s.heap}MB`); }
  await b.close();
})();
