// The foes' moves in frame strips (iq-m5-098; the user, 3 Nov: "the work should also cover monsters and boss skills"):
// each move of view/foefx.js FOE_FX staged in a real dungeon fight: a warning on the ground (red and orange, filling)
// shown a fifth and four fifths of the way to its strike, then what lands at three moments; the events (a death bolt, a
// cage, rot, a shell, a ward, a stagger, a bulwark, a summon, a blink, a foe's heal) at three moments; a lieutenant
// winding up. One strip a move, one sheet in all.
// Usage: node tools/foeshots98.cjs <outdir> [port] [zoom]   (serve the folder first: setsid python3 -m http.server <port>)
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/foeshots98', PORT = process.argv[3] || process.env.PORT || '8798', ZOOM = +(process.argv[4] || 1.4);
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const moves = await p.evaluate(async zoom => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; q.hud.showResult = null;
    const run = q.testRun({seed: 31, site: 'palewatch', weather: null}); q.setSpeed(0); q.zoom(zoom, 'run');
    const F = await import('/src/view/foefx.js'); return Object.keys(F.FOE_FX); }, ZOOM);
  await p.waitForTimeout(800);
  const crop = await p.evaluate(zoom => { const W = innerWidth, H = innerHeight, w = Math.min(W, 90 + 130*zoom), h = Math.min(H*.6, 90 + 120*zoom); return {x: Math.round(W/2 + 10*zoom - w/2), y: Math.round(H*.47 - h*.62), width: Math.round(w), height: Math.round(h)}; }, ZOOM);
  const ZONES = {blast: ['circle', 1.2], burst: ['circle', 1.8], hands: ['circle', 1.25], sweep: ['line'], charge: ['line'], brand: ['circle', 2.4], stomp: ['circle', 2.4], slam: ['circle', 2.6], rockfall: ['circle', 1.4], ltlash: ['line'], ltburst: ['circle', 1.3]};
  for (const mv of moves){
    const shots = [];
    const setup = await p.evaluate(async ({mv, Z}) => { const q = window.__iq, run = q.run, d = run.d, v = q.view;
      const free = (x, y) => { const c = Math.floor(x), r = Math.floor(y); return c > 0 && r > 0 && c < d.W - 1 && r < d.H - 1 && d.tiles[r*d.W + c] === 1; };
      if (!window.__fs){ let best = null; for (let r = 3; r < d.H - 3 && !best; r++) for (let c = 3; c < d.W - 3; c++){ let ok = true; for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 3 && ok; dx++) ok = free(c + dx + .5, r + dy + .5); if (ok){ best = [c + .5, r + .5]; break; } } window.__fs = {at: best}; v.cam = null; }
      const [cx, cy] = window.__fs.at, H = run.heroes, foes = run.foes.filter(f => f.kind !== 'cage');
      const place = (h, x, y) => { h.x = h.px = x; h.y = h.py = y; h.path = null; };
      H.forEach((h, i) => { h.alive = true; h.downed = false; h.hp = h.maxHp; h.rot = null; h.caged = 0; place(h, cx - .6 + (i % 2)*.9, cy - .5 + (i >> 1)*.9); });
      foes.forEach(f => { place(f, 1.5, 1.5); f.aware = false; f.cast = null; f.shield = 0; f.mode = null; });
      const boss = foes[0], kin = foes[1]; place(boss, cx + 2.4, cy - .4); boss.aware = true; boss.alive = true; boss.hp = boss.maxHp*.6; if (kin){ place(kin, cx + 2.6, cy + .7); kin.aware = true; kin.alive = true; kin.hp = kin.maxHp*.5; }
      run.cam = [cx + .8, cy]; run.inFight = true; run.zones = []; v.fx = []; v.nums = [];
      const z = Z[mv]; window.__fs.z = null;
      if (z){ const tz = {id: 900 + Math.floor(Math.random()*90), kind: mv, shape: z[0], x: H[1].x, y: H[1].y, r: z[1] || 1.2, dx: -.8, dy: .6, len: 3.4, w: 1.4, t: 1.2, dur: 1.2, pct: .1, lt: /^lt/.test(mv) ? 'x' : null, el: /^lt/.test(mv) ? 'fire' : null};
        if (z[0] === 'line'){ tz.x = boss.x; tz.y = boss.y; const dx = H[1].x - boss.x, dy = H[1].y - boss.y, l = Math.hypot(dx, dy); tz.dx = dx/l; tz.dy = dy/l; tz.len = l + .5; }
        run.zones.push(tz); window.__fs.z = tz; return {zone: true}; }
      return {zone: false}; }, {mv, Z: ZONES});
    if (setup.zone) for (const fill of [.2, .8]){ await p.evaluate(fill => { const z = window.__fs.z; z.t = z.dur*(1 - fill); }, fill); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const f = `${OUT}/${mv}_w${fill}.png`; await p.screenshot({path: f, clip: crop}); shots.push(f); }
    // what lands
    const ok = await p.evaluate(async mv => { const q = window.__iq, run = q.run, v = q.view, H = run.heroes, boss = run.foes.filter(f => f.kind !== 'cage')[0], kin = run.foes.filter(f => f.kind !== 'cage')[1] || boss, z = window.__fs.z;
      let e = null;
      if (z){ e = {type: 'zone_hit', id: z.id, x: z.x, y: z.y, kind: mv}; }
      else if (mv === 'bolt') e = {type: 'bolt', from: boss.id, id: H[1].id};
      else if (mv === 'cage' || mv === 'rot') e = {type: mv, id: H[1].id};
      else if (mv === 'shell' || mv === 'shield' || mv === 'stagger') e = {type: mv, id: boss.id};
      else if (mv === 'mode') e = {type: 'mode', id: boss.id, mode: 'bulwark'};
      else if (mv === 'summon' || mv === 'blink') e = {type: mv, x: boss.x, y: boss.y};
      else if (mv === 'heal') e = {type: 'heal', x: kin.x, y: kin.y, n: 40, id: kin.id};
      else if (mv === 'ltmend' || mv === 'ltcall'){ v.fx.push({k: 'ltsig', key: mv === 'ltmend' ? 'mend' : 'call', id: boss.id, el: 'fire', x: boss.x, y: boss.y, tx: H[1].x, ty: H[1].y, t: 0, life: mv === 'ltmend' ? 1.1 : .7, seed: 3}); return true; }
      else if (mv === 'cast'){ boss.cast = {name: 'Grave Slam', t: .4, dur: 1.3}; return true; }
      if (!e) return false; run.events = [e]; v.ingest(run); run.events = []; if (z) run.zones = []; return true; }, mv);
    if (!ok){ console.log(mv, 'not staged'); continue; }
    for (const ph of [.1, .4, .8]){ await p.evaluate(ph => { for (const f of window.__iq.view.fx) if (f.k === 'foefx' || f.k === 'ltsig') f.t = f.life*ph; const b = window.__iq.run.foes.find(f => f.cast); if (b) b.cast.t = b.cast.dur*(1 - ph); }, ph);
      await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const f = `${OUT}/${mv}_s${ph}.png`; await p.screenshot({path: f, clip: crop}); shots.push(f); }
    console.log(mv, shots.length);
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10).join('\n'));
  await b.close();
})();
