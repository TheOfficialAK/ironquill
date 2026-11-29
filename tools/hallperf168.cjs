// Frame times in the Guild Quarter with a full household (iq-m5-168: life in the Quarter): as tools/hallperf73.cjs (a late
// Quarter at rank S, every room at its top, stood still and panned at the usual zoom and at 1.6x, and zoomed out whole), with
// the household filled to its beds (40 helpers of every kind, at home) and twelve more heroes at home, so the day's people
// are all about. Run it against the tree before and after (each on its own server); the machine is shared, so run them
// back to back. Usage: node tools/hallperf168.cjs [port] (SLOW=4 slows the CPU like a phone; GREAT=1 in the great hall, iq-m5-320; HOUR=22 at night; SITE=forge:2 with a room being raised at that stage, iq-m5-198)
const { chromium } = require('playwright');
const PORT = process.argv[2] || '8881';
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}); const p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async ([SITE, HOUR, TRO]) => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild, H = await import('/src/sim/hall.js'); for (const id of Object.keys(H.ROOMS)) g.rooms[id] = H.maxTier(id); g.realm.rank = 'S'; g.project = null; if (TRO){ const TS = await import('/tools/trophy335lset.mjs'), RR = await import('/src/sim/realm.js'); g.trophies = TS.makeTrophies(+TRO, RR); }      /* (TROPHIES=n: n trophies hung and stood, iq-m5-337b) */
    if (SITE){ const [room, st] = SITE.split(':'); g.rooms[room] = 0; g.project = {room, tier: 1, days: 8, done: (+st - .5)*2, craftsmen: true, startDay: 0, objectives: []}; }      // (iq-m5-198: SITE=forge:2 measures with a room being raised at that stage)
      const HH = await import('/src/sim/household.js'), L = HH.fixHousehold(g), roles = ['novice', 'porter', 'cook', 'clerk', 'courier', 'scout', 'aide', 'apprentice', 'groom', 'gardener']; L.list.length = 0;
      for (let k = 0; k < 40; k++) L.list.push({id: L.n++, name: 'Helper' + k + ' Day', role: roles[k % roles.length], since: 1, state: 'home', by: 'you'});
      const f = Object.values(g.heroes)[0]; for (let k = 0; k < 12; k++){ const n = 'Extra' + k; g.heroes[n] = Object.assign(JSON.parse(JSON.stringify(f)), {name: n, duty: ['train', 'rest', 'guard', 'smith'][k % 4]}); }
      setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300);      // (a new seat's card would stop the clock and the Quarter: answered later)
      q.advance(1);
      if (HOUR !== ''){ const D = H.DAY; g.clock = (Math.floor(g.clock/D) + 1)*D + (+HOUR)*D/24; q.advance(1); }      // (HOUR=22: the Quarter at night, its lights lit, iq-m5-306)
    q.setSpeed(1); q.hud.open({k: 'hallmap'}); }, [process.env.SITE || '', process.env.HOUR || '', process.env.TROPHIES || '']);
  const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: +(process.env.SLOW || 1)});
  await p.waitForTimeout(+(process.env.WARM || 8000));      // (the ground's chunks baked first)
  const CASES = process.env.TROPHIES ? [['trophy hall still', 1.4, false, [23, 15]], ['trophy hall pan', 1.4, true, [23, 15]], ['trophy hall at 2.4x', 2.4, false, [22, 15]]] : process.env.GREAT ? (G => [['great still', 1.15, false, G], ['great pan', 1.15, true, G], ['great at 1.6x', 1.6, false, [G[0] - 1, G[1] - 2]]])(process.env.GCAM ? process.env.GCAM.split(',').map(Number) : [41, 32])      /* (GCAM=x,y: the great hall's middle, iq-m5-348) */      /* (GREAT=1: the great hall, its long tables and carpets, iq-m5-320) */
    : [['still', .8, false, [50, 40]], ['pan', .8, true, [50, 40]], ['pan at 1.6x', 1.6, true, [60, 45]], ['whole', .5, false, [44, 44]]];
  for (const [name, z, pan, cam] of CASES){
    await p.evaluate(([z, cam]) => { const q = window.__iq; q.zoom(z, 'hall'); q.hall.cam = cam; }, [z, cam]); await p.waitForTimeout(2500);
    const drag = pan ? (async () => { await p.waitForTimeout(100); for (let k = 0; k < 3; k++){ await p.mouse.move(330, 500); await p.mouse.down(); for (let i = 0; i < 24; i++){ await p.mouse.move(330 - i*11, 500 - i*4); await p.waitForTimeout(25); } await p.mouse.up(); } })() : null;
    const r = await p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), fr = []; let last = performance.now(), on = true;
      const tick = () => { const t = performance.now(); fr.push(t - last); last = t; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
      await wait(3000); on = false; fr.shift(); fr.sort((a, b) => a - b);
      return {frames: fr.length, p50: +fr[Math.floor(fr.length*.5)].toFixed(1), p95: +fr[Math.floor(fr.length*.95)].toFixed(1), worst: fr.slice(-3).reverse().map(x => Math.round(x))}; });
    if (drag) await drag;
    console.log(name.padEnd(14), JSON.stringify(r)); }
  await b.close();
})();
