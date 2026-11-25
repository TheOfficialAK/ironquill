// Summons as moving bodies (iq-m5-335b; the user, 25 Nov: "hawkstrike (and any other like it summon type) skill doesn't
// have animations just a still animal moving"). For each summon skill the hero of its calling stands in a real contract
// with two foes ahead, its summons out (h.spirits, the sim's bite every .7 s played from the page's clock), and a run of
// consecutive frames is caught round them so the movement shows; then the cast itself (out of the mist) at five moments.
// Usage: node tools/shots335b.cjs <outdir> [port] [only: skill ids]   (serve the folder first: python3 -m http.server <port>)
//   then python3 tools/strip335b.py <outdir> joins each run of frames into one strip.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/shots335b', PORT = process.argv[3] || process.env.PORT || '8798';
const ONLY = process.argv[4] ? process.argv[4].split(',') : null, N = +(process.env.FRAMES || 8), GAP = +(process.env.GAP || 70), ZOOM = +(process.env.ZOOM || 2);
const SKILLS = ['s_hawk', 'r_falcon', 's_alpha', 'r_wild', 'b_wolf', 'g_twins', 'w_gate', 's_imps', 's_greater'];
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async (ZOOM) => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; q.hud.showResult = null;
    const g = q.guild; g.clock = Math.floor((g.clock || 0)/1800)*1800 + 900; for (let s = 1; s < 400; s++){ g.realm.seed = s; if ((await import('/src/sim/realm.js')).weatherAt(g).k === 'clear') break; }
    q.testRun({seed: 31, site: "brackley", weather: null}); q.setSpeed(0); q.zoom(ZOOM, 'run'); window.__sm = {}; }, ZOOM);
  await p.waitForTimeout(900);
  const owners = await p.evaluate(async () => { const S = await import('/src/sim/skills.js'), SB = await import('/src/sim/subclasses.js'), o = {};
    for (const c in S.SKILLS) for (const id in S.SKILLS[c]) o[id] = [c, null];
    for (const c in S.RARE) for (const id in S.RARE[c]) o[id] = [c, null];
    for (const [sid, X] of Object.entries(SB.SUBS)){ const cls = Object.entries(SB.SUBS_OF).find(([, v]) => v.includes(sid))[0]; for (const id in X[4]) o[id] = [cls, sid]; }
    return o; });
  for (const sid of SKILLS.filter(s => !ONLY || ONLY.includes(s))){
    const [cls, sub] = owners[sid] || ['ranger', null];
    await p.evaluate(({sid, cls, sub}) => { const q = window.__iq, run = q.run, d = run.d, v = q.view;
      const free = (x, y) => { const c = Math.floor(x), r = Math.floor(y); return c > 0 && r > 0 && c < d.W - 1 && r < d.H - 1 && d.tiles[r*d.W + c] === 1; };
      if (!window.__sm.at){ const h0 = run.heroes[0]; let best = null; for (let r = Math.floor(h0.y) - 4; r <= h0.y + 4 && !best; r++) for (let c = Math.floor(h0.x) - 4; c <= h0.x + 4 && !best; c++){ let ok = run.explored ? !!run.explored[r*d.W + c] : true; for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 3 && ok; dx++) ok = free(c + dx + .5, r + dy + .5); if (ok) best = [c + .5, r + .5]; } window.__sm.at = best || [h0.x, h0.y]; }
      const [cx, cy] = window.__sm.at, H = run.heroes, me = H[0];
      for (const h of H){ h.alive = true; h.downed = false; h.hp = h.maxHp; h.form = null; h.buffs = []; h.rage = 0; h.leapZ = 0; h.hidden = 0; h.evade = null; h.spirits = null; h.path = null; h.sub = null; h.anim = h.anim || {}; }
      me.cls = cls; me.sub = sub; me.facing = 1; me.skills = [{id: sid, kind: 'spirits', cdT: 1}];
      const place = (h, x, y) => { h.x = h.px = x; h.y = h.py = y; };
      place(me, cx, cy); H.slice(1).forEach((h, i) => place(h, cx - 1.6 - i*.6, cy - 1.2 + i*.4));
      const foes = run.foes.filter(f => f.alive && f.kind !== 'cage'); foes.forEach(f => { f.x = f.px = 1.5; f.y = f.py = 1.5; f.aware = false; });
      const near = foes.filter(f => !f.boss && f.kind !== 'boss').sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)), t1 = near[0], t2 = near[1]; if (t1){ place(t1, cx + 2.4, cy - .4); t1.aware = true; } if (t2){ place(t2, cx + 2.8, cy + .6); t2.aware = true; }
      const pos = [...H, t1, t2].filter(Boolean).map(u => [u, u.x, u.y]); q.step(1); for (const [u, x, y] of pos) place(u, x, y); foes.forEach(f => { if (f !== t1 && f !== t2){ f.x = f.px = 1.5; f.y = f.py = 1.5; } });      // (one tick for the party's sight, then back where they stood)
      run.cam = [cx + 1.2, cy]; v.cam = null; run.inFight = true; run.zones = []; run.hzones = []; run.falls = []; v.fx = [];
      // the sim's own bite every .7 s: the summons out for the rest of the shots, the game running at its pace
      // the sim held (a hair above stopped, so the view's own clock runs), the bite every .7 s played from the page's clock
      q.setSpeed(1e-6); const t0 = performance.now(); me.spirits = {until: run.t + 999, sid, tid: t1 && t1.id, bt: run.t, n: 1};
      cancelAnimationFrame(window.__sm.raf); const tick = () => { const e = (performance.now() - t0)/1000; me.spirits.bt = run.t - (e % .7); me.spirits.n = 1 + Math.floor(e/.7); window.__sm.raf = requestAnimationFrame(tick); }; tick(); window.__sm.me = me; }, {sid, cls, sub});
    const crop = await p.evaluate((Z) => { const W = innerWidth, H = innerHeight, w = Math.min(W, 70 + 120*Z), h = Math.min(H*.5, 60 + 80*Z); return {x: Math.round(W/2 - w*.55), y: Math.round(H*.47 - h*.6), width: Math.round(w), height: Math.round(h)}; }, ZOOM);
    await p.waitForTimeout(1400); if (process.env.FULL) await p.screenshot({path: `${OUT}/${sid}_full.png`});      // (out of the mist and up to the foe)
    for (let i = 0; i < N; i++){ await p.screenshot({path: `${OUT}/${sid}_fight_${i}.png`, clip: crop}); await p.waitForTimeout(GAP); }
    // the cast: out of the mist, at five moments of its life with real time between (the strides)
    await p.evaluate(async (sid) => { const q = window.__iq, run = q.run, v = q.view, me = window.__sm.me; cancelAnimationFrame(window.__sm.raf); me.spirits = null; const t1 = run.foes.find(f => f.aware && f.alive);
      v.fx = []; v.nums = []; run.events = [{type: 'skill', id: me.id, name: sid, sid, x: me.x, y: me.y, tx: t1.x, ty: t1.y}]; v.ingest(run); run.events = []; window.__sm.mine = v.fx.filter(f => f.sid === sid || f.k === 'skillfx'); }, sid);
    for (let i = 0; i < 6; i++){ await p.evaluate(ph => { for (const f of window.__sm.mine) f.t = f.life*ph; }, .3 + i*.07); await p.waitForTimeout(GAP); await p.screenshot({path: `${OUT}/${sid}_cast_${i}.png`, clip: crop}); }
    console.log(sid, cls, sub || '', JSON.stringify(await p.evaluate(() => globalThis.__IQ_SUMMON)));
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10).join('\n'));
  await b.close();
})();
