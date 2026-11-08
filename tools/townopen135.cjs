// A town's first open, timed (iq-m5-135, the readiness audit's gap C): the time from asking for a town (as a tap on the
// realm map does: hud.open({k: 'town', place})) to its first frame drawn, cold (nothing built) and warmed (built in the
// background while the realm map was open, main.js townWarm), on the installed iPhone 17 Pro shape. Each place in a
// fresh page, so every cache starts empty. While warming it also times the realm map's frames (the map must stay smooth).
// Usage: node tools/townopen135.cjs [port] [places] [modes]   (SLOW=4 slows the CPU like a phone; modes cold,warm; WATER=0 the water's edges without their faces and lap, iq-m5-191)
const { chromium } = require('playwright');
const PORT = process.argv[2] || '19260', PLACES = (process.argv[3] || 'town,saltmere,highmoor').split(','), MODES = (process.argv[4] || 'cold,warm').split(','), SLOW = +(process.env.SLOW || 1);
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  const rows = [];
  for (const id of PLACES) for (const mode of MODES){
    const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}); const p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300)));
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.hud, null, {timeout: 90000}); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.hud && !(window.__iq.start && window.__iq.start.on), null, {timeout: 120000}); await wait(1500);
    const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW});
    if (process.env.WATER === '0') await p.evaluate(async () => { (await import('/src/view/ground.js')).WSIDE.on = false; (await import('/src/view/waterlap.js')).LAP.on = false; });      // the towns' water's edges without their faces and lap (iq-m5-191), to tell their cost
    await p.evaluate(id => { const q = window.__iq; q.setSpeed(1); q.hud.open({k: 'realm'}); if (q.warmTo) q.warmTo(id, !!id); }, mode === 'warm' ? id : null);
    let realm = null, warmMs = null;
    if (mode === 'pair'){      // the realm map's frames in one page: 12 s with nothing warming, then 12 s warming this town
      const fr = async () => p.evaluate(async () => { const fr = []; let last = performance.now(), on = true; const tick = () => { const t = performance.now(); fr.push(t - last); last = t; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
        await new Promise(r => setTimeout(r, 12000)); on = false; fr.shift(); const st = fr.slice().sort((a, b) => a - b);
        return {fps: +(fr.length/12).toFixed(1), p50: +st[Math.floor(st.length*.5)].toFixed(1), p95: +st[Math.floor(st.length*.95)].toFixed(1), worst: st.slice(-3).reverse().map(Math.round)}; });
      await p.evaluate(() => window.__iq.warmTo(null, false)); await wait(10000); const off = await fr();      // (after the map's own first paint has settled)
      await p.evaluate(id => window.__iq.warmTo(id, true), id); await wait(3200); const on = await fr();
      const st = await p.evaluate(() => window.__iq.warmState());
      console.log(`${id.padEnd(11)} pair   ${String(SLOW).padEnd(5)} realm off ${JSON.stringify(off)}  warming ${JSON.stringify(on)}  (warm work ${st.ms} ms, ready ${st.ready})`);
      await c.close(); continue; }
    if (mode === 'realm'){      // the realm map's frames with nothing warmed, for comparison
      realm = await p.evaluate(async () => { const fr = []; let last = performance.now(), on = true; const tick = () => { const t = performance.now(); fr.push(t - last); last = t; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
        await new Promise(r => setTimeout(r, 15000)); on = false; fr.shift(); const st = fr.slice().sort((a, b) => a - b);
        return {frames: fr.length, p50: +st[Math.floor(st.length*.5)].toFixed(1), p95: +st[Math.floor(st.length*.95)].toFixed(1), worst: st.slice(-3).reverse().map(Math.round), over50: fr.filter(x => x > 50).length}; });
      rows.push({place: '-', mode, slow: SLOW, open_ms: '-', realm}); console.log(JSON.stringify(rows[rows.length - 1])); await c.close(); continue; }
    if (mode === 'warm'){
      // the realm map's frames while the town is warmed behind it, until it is ready (or five minutes)
      const r = await p.evaluate(async () => { const q = window.__iq, fr = []; let last = performance.now(), on = true; const t0 = performance.now();
        const tick = () => { const t = performance.now(); fr.push(t - last); last = t; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
        while (performance.now() - t0 < 300000){ await new Promise(r => setTimeout(r, 100)); const s = q.warmState && q.warmState(); if (s && s.ready) break; }
        on = false; const ms = performance.now() - t0; fr.shift(); const st = fr.slice().sort((a, b) => a - b);
        return {ms: Math.round(ms), frames: fr.length, p50: +st[Math.floor(st.length*.5)].toFixed(1), p95: +st[Math.floor(st.length*.95)].toFixed(1), worst: st.slice(-3).reverse().map(Math.round), over50: fr.filter(x => x > 50).length, state: q.warmState && q.warmState()}; });
      realm = r; warmMs = r.ms; await wait(500); }
    else await wait(1500);
    // ask for the town as the realm map's tap does, and time it to the town's first frame drawn
    const o = await p.evaluate(async id => { const q = window.__iq, t0 = performance.now(); let first = null; const ph = {}; let lastP = null, lastT = t0;
      globalThis.__IQ_PREBAKE = []; q.hud.open({k: 'town', place: id}); q.zoom(.8, 'town');
      while (performance.now() - t0 < 180000){ await new Promise(r => requestAnimationFrame(r)); const a = q.arrivalOf ? q.arrivalOf(id).phase : '?', t = performance.now();
        if (lastP){ ph[lastP] = (ph[lastP] || 0) + (t - lastT); ph[lastP + '#'] = (ph[lastP + '#'] || 0) + 1; } lastP = a; lastT = t;
        if (q.hud.mode === 'town' && !q.hud.arriving){ if (first == null) first = performance.now(); else break; } }
      for (const k in ph) ph[k] = Math.round(ph[k]);
      const pb = globalThis.__IQ_PREBAKE; globalThis.__IQ_PREBAKE = null; return {open: Math.round((first || performance.now()) - t0), phases: ph, prebake: pb}; }, id);
    const line = {place: id, mode, slow: SLOW, open_ms: o.open, phases: o.phases, prebake: process.env.PB ? o.prebake : undefined, warm_ms: warmMs, realm, errors: errs.length};
    rows.push(line); console.log(JSON.stringify(line));
    await c.close(); }
  console.log('\nplace       mode   slow  open (ms)  warmed in (ms)  realm p50/p95/worst while warming');
  for (const r of rows) console.log(`${r.place.padEnd(11)} ${r.mode.padEnd(6)} ${String(r.slow).padEnd(5)} ${String(r.open_ms).padEnd(10)} ${String(r.warm_ms ?? '-').padEnd(15)} ${JSON.stringify(r.phases)} ${r.realm ? `${r.realm.p50}/${r.realm.p95}/${r.realm.worst.join(',')} (${r.realm.over50} over 50 ms of ${r.realm.frames})` : '-'}`);
  await b.close();
})();
