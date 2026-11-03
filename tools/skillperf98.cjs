// Frame times with skills in the air (iq-m5-098): four heroes of four callings in a real dungeon fight, each casting
// one of its grandest skills (rank 5, the rare and Ascended ones) every 0.35 s of the view's time, the world view's draw
// timed frame by frame (performance.now round view.draw) for a few seconds, then the same with no casts. Prints the mean,
// the 95th percentile and the worst frame, and how many effects were live at once. Phone-like CPU: SLOW=4.
// Usage: node tools/skillperf98.cjs [port] [seconds] [label]
const { chromium } = require('playwright');
const PORT = process.argv[2] || process.env.PORT || '8798', SECS = +(process.argv[3] || 6), LABEL = process.argv[4] || '';
const SETS = [['knight', ['k_titan', 'k_rampart', 'k_quake', 'k_crown', 'k_whirl']], ['mage', ['m_sky', 'm_bsun', 'm_tstop', 'm_unmake', 'm_meteor', 'm_storm']],
  ['cleric', ['c_miracle', 'c_avatar', 'c_choir', 'c_ground', 'c_mend', 'c_raise']], ['bard', ['v_finale', 'v_saga', 'v_chorus', 'v_mirth', 'v_anthem']]];
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  if (process.env.SLOW){ const s = await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', {rate: +process.env.SLOW}); }
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; });
  // casts and none in alternating blocks of a second (a busy machine's noise falls on both alike); the effects' own cost is
  // the difference between the two
  const res = await p.evaluate(async ({SETS, SECS}) => { const q = window.__iq; q.hud.modal = null; q.hud.showResult = null;
    const run = q.testRun({seed: 31, site: 'palewatch', weather: null}); q.setSpeed(0); q.zoom(.64, 'run');
    const v = q.view, S = await import('/src/sim/skills.js'), H = run.heroes, f0 = run.foes.filter(f => f.alive && f.kind !== 'cage');
    const cx = H[0].x, cy = H[0].y; H.forEach((h, i) => { h.cls = SETS[i][0]; h.x = h.px = cx + (i % 2)*.9 - .4; h.y = h.py = cy + (i >> 1)*.9 - .4; h.alive = true; h.downed = false; });
    f0.slice(0, 4).forEach((f, i) => { f.x = f.px = cx + 2.4 + (i % 2)*.7; f.y = f.py = cy - .8 + i*.6; f.aware = true; }); run.cam = [cx + 1, cy]; run.inFight = true;
    const T = {casts: [], none: []}; let mode = 'casts', live = 0, nCast = 0; const draw0 = v.draw.bind(v); v.draw = function(...a){ const t0 = performance.now(); const r = draw0(...a); T[mode].push(performance.now() - t0); live = Math.max(live, v.fx.filter(f => f.k === 'skillfx').length); return r; };
    let j = 0;
    for (let blk = 0; blk < SECS*2; blk++){ mode = blk % 2 ? 'none' : 'casts'; v.fx = []; const end = performance.now() + 1000; let next = 0, last = performance.now();
      while (performance.now() < end){ const t = performance.now(), dt = (t - last)/1000; last = t;
        if (mode === 'casts' && t >= next){ next = t + 350; for (let i = 0; i < 4; i++){ const h = H[i], ids = SETS[i][1], sid = ids[(j + i) % ids.length], Tg = f0[i % f0.length] || h;
          run.events = [{type: 'skill', id: h.id, name: (S.skillOf(sid) || {}).name || sid, sid, x: h.x, y: h.y, tx: Tg.x, ty: Tg.y}]; v.ingest(run); run.events = []; nCast++; } j++; }
        for (const f of v.fx) f.t += dt; v.fx = v.fx.filter(f => f.t < f.life);
        await new Promise(r => requestAnimationFrame(r)); } }
    v.draw = draw0; const st = a => { a = a.slice().sort((x, y) => x - y); return {frames: a.length, mean: +(a.reduce((x, y) => x + y, 0)/a.length).toFixed(2), p95: +a[Math.floor(a.length*.95)].toFixed(2), worst: +a[a.length - 1].toFixed(2)}; };
    return {casts: Object.assign(st(T.casts), {live, casts: nCast}), none: st(T.none)}; }, {SETS, SECS});
  // the casts alone: every skill drawn at eight moments, three times over, onto a canvas the size of the world view (the
  // real drawSkillFx, the real run's heroes and foes): the effects' own cost without the rest of the frame
  res.bench = await p.evaluate(async () => { const q = window.__iq, run = q.run, SF = await import('/src/view/skillfx.js'), S0 = await import('/src/sim/skills.js'), v = q.view;
    const ids = []; for (const c in S0.SKILLS) for (const id in S0.SKILLS[c]) ids.push(id); for (const c in S0.RARE) for (const id in S0.RARE[c]) ids.push(id);
    const cv = document.createElement('canvas'); cv.width = v.w || 800; cv.height = v.h || 600; const g = cv.getContext('2d'), h = run.heroes[0], f0 = run.foes.find(f => f.alive) || h;
    const S = (x, y) => [cv.width/2 + (x - y - h.x + h.y)*16, cv.height/2 + (x + y - h.x - h.y)*8]; let t = 0, n = 0;
    for (let rep = 0; rep < 3; rep++) for (const sid of ids){ const life = SF.animLife(sid); let f;
      if (SF.spellIngest){ const fx = []; SF.spellIngest({type: 'skill', id: h.id, name: 'x', sid, x: h.x, y: h.y, tx: f0.x, ty: f0.y}, fx, [], run); f = fx[0]; }
      else f = {k: 'skillfx', sid, id: h.id, x: h.x, y: h.y, tx: f0.x, ty: f0.y, t: 0, life, seed: 7};
      for (let ph = 0; ph < 8; ph++){ f.t = life*(ph + .5)/8; const t0 = performance.now(); g.save(); SF.drawSkillFx(g, f, S, run, 3 + ph*.1); g.restore(); t += performance.now() - t0; n++; } }
    return {ms: +(t/n).toFixed(3), draws: n}; });
  console.log('skill frame times' + (LABEL ? ' (' + LABEL + ')' : '') + (process.env.SLOW ? ' at ' + process.env.SLOW + 'x slower CPU' : ''));
  for (const [k, r] of Object.entries(res)) if (k !== 'bench') console.log(`  ${k.padEnd(6)} frames ${r.frames}  mean ${r.mean} ms  p95 ${r.p95} ms  worst ${r.worst} ms` + (r.casts ? `  live casts at once ${r.live}  casts ${r.casts}` : ''));
  console.log(`  one cast drawn alone: ${res.bench.ms} ms (${res.bench.draws} draws)`);
  console.log(`  the effects' own cost: ${(res.casts.mean - res.none.mean).toFixed(2)} ms a frame on average`);
  await b.close();
})();
