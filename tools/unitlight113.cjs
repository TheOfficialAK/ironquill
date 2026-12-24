// The light on a person (iq-m5-113, the user, 3 Nov: "see how the shadows are on top of the heroes"): a hero in a lit
// dungeon, the hall, a town at night, the Company's camp or a road scene must be lit as a whole by the light where they
// stand (dimmer in shade, but evenly), never cut by a hard shadow edge across the body. Each surface is staged and
// frozen (a dungeon along a wall at 1x and 1.6x, another party along the wall with its torch (iq-m5-110), by a wall
// light, in a doorway both ways, in play; the Guild Quarter and
// a town at night; the camp; a road scene), and the game's own renderer draws the same frame several times in the page,
// without what is drawn after the light (sparks, arcs, weather): as seen (A), lit the old way (A0, window.__IQ_LIT
// nounit), with the light's multiply left out (B), and B again without one person at a time (their visible pixels are
// where the two differ). The light laid on each of their pixels above their feet is A/B; the check measures how far it
// spreads across the body (p5 to p95 over the median) and how many pixels three apart differ in it by more than a
// quarter (a hard edge). A person who fails is saved as A, B and the light on them side by side.
// Usage: node tools/unitlight113.cjs <outdir> [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
// Writes <outdir>/unitlight113.json ({results: {surface: {units: [...], worst}}}) and a screenshot of each surface.
const { chromium } = require('./police/fixedguild.cjs');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/unitlight113', PORT = process.argv[3] || process.env.PORT || '8765', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const DAY = 1800, HOUR = 75;
const clock = h => `{ const g = q.guild, day = Math.floor(g.clock / ${DAY}) + 1; g.clock = day*${DAY} + Math.round(${h}*${HOUR}); g.realm.lastHour = Math.floor(g.clock/${HOUR}) - 1; g.realm.lastDay = Math.floor(g.clock/${DAY}); }`;
// a contract staged: the party stood along a back wall (a corridor two cells wide), or round a wall light, or played a while
const MEET = {temper: 'friendly', who: 'rival', id: 1, name: 'The Silver Keys', cols: ['#3a5a9a', '#e8d8a0'], n: 2, cls: ['knight', 'ranger'], lv: 1, siteLv: 1, head: 0, pace: 1};      // (another party in the dungeon, iq-m5-110)
const RUN = (site, seed, how, zoom, meet) => `q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
  const run = q.testRun(Object.assign({seed: ${seed}, site: '${site}', weather: null, pzAvoid: []}, ${meet ? '{meet: ' + JSON.stringify(MEET) + '}' : '{}'})); const d = run.d, how = '${how}';
  const fl = (c, r) => { const t = d.tiles[r*d.W + c]; return t === 1 || t === 3; }, wall = (c, r) => d.tiles[r*d.W + c] === 0;
  if (how.startsWith('play')){ const T = +how.slice(4) || 40; for (let k = 0; k < 6000 && !run.result && run.t < T; k++) q.step(1); }
  else { q.step(2); let at = null;
    if (how === 'wall'){ for (let r = 2; r < d.H - 3 && !at; r++) for (let c = 3; c < d.W - 8 && !at; c++){ let ok = true; for (let i = -2; i < 6; i++) if (!fl(c + i, r) || !fl(c + i, r + 1) || !wall(c + i, r - 1)) ok = false; if (ok) at = [[c - 1.2, r + 1.3], [c + .5, r + .5], [c + 1.6, r + .45], [c + 2.7, r + .4]]; } }
    else if (how.startsWith('door')){ const ns = how === 'door'; for (let r = 3; r < d.H - 4 && !at; r++) for (let c = 3; c < d.W - 4 && !at; c++){ if (!fl(c, r)) continue;
        if (ns ? wall(c - 1, r) && (wall(c + 1, r) || fl(c + 1, r) && wall(c + 2, r)) && fl(c, r - 1) && fl(c, r + 1) && fl(c, r + 2) && wall(c - 1, r + 2) && wall(c - 1, r - 2) : wall(c, r - 1) && (wall(c, r + 1) || fl(c, r + 1) && wall(c, r + 2)) && fl(c - 1, r) && fl(c + 1, r) && fl(c + 2, r) && wall(c + 2, r - 1) && wall(c - 2, r - 1))
          at = ns ? [[c + .5, r + 2.4], [c + .5, r + .5], [c + .5, r + 1.4], [c + .5, r - .5]] : [[c + 2.4, r + .5], [c + .5, r + .5], [c + 1.4, r + .5], [c - .5, r + .5]]; } }
    else { const lit = d.deco.filter(dc => (dc.type === 'itorch' || dc.type === 'wd_sconce') && fl(dc.c + 1, dc.r) && fl(dc.c + 1, dc.r + 1) && fl(dc.c + 2, dc.r));
      const dc = lit[0]; if (dc){ const c = dc.c + 1, r = dc.r; at = [[c + .5, r + 2.4], [c + .45, r + .5], [c + .5, r + 1.4], [c + 1.6, r + .5]]; } }
    if (!at) return 'nothing to stage';
    d.tiles.forEach((t, i) => run.explored[i] = 1); if (run.visible) run.visible.fill(1); run.foes.forEach(f => { f.alive = false; f.hp = 0; });
    run.heroes.forEach((h, i) => { const [x, y] = at[i]; h.x = h.px = x; h.y = h.py = y; h.path = null; h.alive = true; h.downed = false; h.facing = 1; });
    (run.strangers || []).forEach((e, i) => { e.x = e.px = at[3][0] + 1.1 + i*1.1; e.y = e.py = at[3][1] + (i % 2)*.1; e.path = null; e.alive = true; e.downed = false; e.torch = true; e.facing = -1; });      // (the other party along the same wall, their torch lit)
    run.cam = [at[1][0] + 1, at[1][1] + .3]; run.torchT = run.t + 999; }
  q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(400); q.views.run.cam = null; await wait(700);`;
const SURFACES = [
  ['dungeon, along a wall, 1x', 'run', RUN('millers', 707, 'wall', 1)],
  ['dungeon, along a wall, 1.6x', 'run', RUN('millers', 707, 'wall', 1.6)],
  ['dungeon, another party along the wall with its torch', 'run', RUN('millers', 707, 'wall', 1.2, true)],
  ['dungeon, by a wall light', 'run', RUN('millers', 707, 'light', 1.3)],
  ['dungeon, in a doorway', 'run', RUN('millers', 707, 'door', 1.3)],
  ['dungeon, in a doorway (the other way)', 'run', RUN('millers', 707, 'doorew', 1.3)],
  ['dungeon, in play (Miller\'s Barrow)', 'run', RUN('millers', 708, 'play45', 1)],
  ['dungeon, in play (a crypt)', 'run', RUN('orra', 707, 'play35', 1)],
  ['the Guild Quarter at night', 'hall', `q.hud.modal = null; ${clock(22.5)} q.hud.open({k: 'hallmap'}); q.hall.cam = null; q.setSpeed(1); await wait(3500); q.setSpeed(0); await wait(400);`],
  ['a town at night', 'town', `q.hud.modal = null; ${clock(21.5)} q.hud.open({k: 'town'}); q.setSpeed(1); await wait(1500); for (let i = 0; i < 60 && (q.hud.arriving || !q.town || q.views.town.pending); i++) await wait(500); await wait(1500); q.setSpeed(0); await wait(500);`],
  ['the Company\'s camp at night', 'bivouac', `q.hud.modal = null; ${clock(23)} q.setSpeed(0); q.testCamp({loc: 'meadow', kit: {shelter: 'tent', fire: 2, banner: true, cart: 'cart', mules: 1}, wx: 'clear'}); await wait(3000);`],
  ['a road scene at dusk', 'scene', `q.hud.modal = null; ${clock(20.5)} q.setSpeed(0); q.testCamp(null); await q.testScene('ambush'); q.hud.watchScene = true; q.hud.modal = null; q.setSpeed(1); await wait(2500); q.setSpeed(0); await wait(400);`]];
// in the page: the next frame of view `vn` drawn again (same data, same clock, same camera) as seen, unlit and without each person
const MEASURE = async ([vn, maxN]) => { const q = window.__iq, v = q.views[vn]; if (!v) return {error: 'no view ' + vn};
  return await new Promise(res => { const orig = v.draw, timer = setTimeout(() => { v.draw = orig; res({error: 'no frame drawn'}); }, 4000);
    v.draw = function(g, data, a, now){ v.draw = orig; clearTimeout(timer); const H0 = this.held;      // (the hands that held a light last frame, the same for every drawing)
      try { const W = this.w, H = this.h, off = document.createElement('canvas'); off.width = W; off.height = H; const o = off.getContext('2d', {willReadFrequently: true}), c0 = this.cam && this.cam.slice();
        const shot = flags => { globalThis.__IQ_LIT = Object.assign({nopost: 1}, flags);      // (what is drawn after the light, sparks and arcs and weather, is left out of every drawing)
          this.cam = c0 && c0.slice(); this.held = H0; o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, W, H); orig.call(this, o, data, a, now); globalThis.__IQ_LIT = null; return o.getImageData(0, 0, W, H).data; };
        // (settled first, iq-m5-129: what the renderer bakes a little a frame, the ground's chunks and a light's shape, may
        // still be filling in on a busy machine, and a frame drawn while it does is not the frame drawn after; the same frame
        // is drawn until two drawings agree, so the people's pixels are found against a ground that holds still)
        const same = (P, Q) => { for (let i = 0; i < P.length; i += 4) if (P[i] !== Q[i] || P[i + 1] !== Q[i + 1] || P[i + 2] !== Q[i + 2]) return false; return true; };
        let settle = 0; for (let prev = shot({nomul: 1}), k = 0; k < 24; k++){ const cur = shot({nomul: 1}); if (same(prev, cur)) break; prev = cur; settle++; }
        const A = shot(null), litNow = this.litApart, A0 = shot({nounit: 1}), B = shot({nomul: 1}), BF = shot({nomul: 1, nofade: 1}), NB = shot({nomul: 1, nofade: 1, nobars: 1}), ox = this.ox, oy = this.oy;      // (iq-m5-129: their pixels are found with nothing in front of them drawn faint, BF, so a pixel seen through a faded wall or tomb, half theirs and half its, is left out; NB: the health bars over heads, wherever they are and whatever they blend with, are not the body)
        const people = (data.heroes || []).concat(data.strangers || []).filter(e => e.alive !== false && !e.art && !e.animal && !e.cart && !e.hidden && !(e.kind === 'cage')).map(e => { const [x, y] = this.iso(e.x, e.y); return {e, x: x + ox, y: y + oy}; })
          .filter(p => p.x > 10 && p.x < W - 10 && p.y > 40 && p.y < H - 10).sort((p, r) => Math.hypot(p.x - W/2, p.y - H/2) - Math.hypot(r.x - W/2, r.y - H/2)).slice(0, maxN);
        const lum = (D, i) => .3*D[i] + .59*D[i + 1] + .11*D[i + 2], units = [];
        const BAR = new Set(['#121018', '#2c2839', '#9af07a', '#46a83a', '#ff8a6a', '#c42a2a', '#ff6a4a', '#7ad8ff'].map(h => parseInt(h.slice(1), 16)));
        // the light on each of their pixels (A/B), and how much it changes across their body: its spread (p5 to p95 over
        // the median) and its hard edges (pixels three apart whose light differs by more than a quarter of it)
        const stat = (X, R, n, x0, x1, y0, y1) => { const rs = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ const i = (y*W + x)*4; if (!R[y*W + x]) continue; const lb = lum(B, i), la = lum(X, i);
            if (lb < 40 || Math.max(B[i], B[i + 1], B[i + 2]) > 250 || Math.max(X[i], X[i + 1], X[i + 2]) > 250){ R[y*W + x] = 2; continue; } R[y*W + x] = 1; rs.push(la/lb); }
          if (rs.length < 30) return null; const L = new Float32Array(W*H); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (R[y*W + x] === 1){ const i = (y*W + x)*4; L[y*W + x] = lum(X, i)/lum(B, i); }
          // what is drawn after the light (a spell's arc, sparks, a glow) is not lit at all: the light can only darken, so a
          // pixel as bright as unlit, on someone the light dims, is an effect over them and is left out
          { const m0 = rs.slice().sort((p, r) => p - r)[rs.length >> 1]; if (m0 < .95){ rs.length = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (R[y*W + x] === 1){ if (L[y*W + x] >= .98) R[y*W + x] = 2; else rs.push(L[y*W + x]); } if (rs.length < 30) return null; } }
          const sr = rs.slice().sort((p, r) => p - r), N = sr.length, med = sr[N >> 1], p5 = sr[Math.floor(N*.05)], p95 = sr[Math.floor(N*.95)]; let pairs = 0, jumps = 0;
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ if (R[y*W + x] !== 1) continue; const r = L[y*W + x]; for (const [dx, dy] of [[3, 0], [0, 3]]){ if (x + dx > x1 || y + dy > y1 || R[(y + dy)*W + x + dx] !== 1) continue; pairs++; if (Math.abs(r - L[(y + dy)*W + x + dx]) > med/4) jumps++; } }
          return {n: N, med: +med.toFixed(3), spread: +((p95 - p5)/Math.max(.02, med)).toFixed(3), edge: +(jumps/Math.max(1, pairs)).toFixed(4)}; };
        for (const P of people){ const S0 = shot({nomul: 1, nofade: 1, skip: P.e.id}), B2 = shot({nomul: 1, nofade: 1}), R = new Uint8Array(W*H); let vis = 0;      // (B2: the frame again with them in; a pixel that changed since B was still being baked, not them)
          const x0 = Math.max(0, Math.round(P.x - 40)), x1 = Math.min(W - 1, Math.round(P.x + 40)), y0 = Math.max(0, Math.round(P.y - 70)), y1 = Math.min(H - 1, Math.round(P.y - 3));      // (the body: what lies on the ground at their feet, a contact shadow or a ring, is lit by the floor)
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ const i = (y*W + x)*4; if (Math.abs(BF[i] - S0[i]) + Math.abs(BF[i + 1] - S0[i + 1]) + Math.abs(BF[i + 2] - S0[i + 2]) < 6 || BF[i] !== B2[i] || BF[i + 1] !== B2[i + 1] || BF[i + 2] !== B2[i + 2]) continue; vis++; if (!BAR.has((B[i] << 16) | (B[i + 1] << 8) | B[i + 2]) && Math.abs(BF[i] - NB[i]) + Math.abs(BF[i + 1] - NB[i + 1]) + Math.abs(BF[i + 2] - NB[i + 2]) < 6) R[y*W + x] = 1; }      // (their health bar over their head is not their body)
          const now1 = stat(A, R.slice(), 0, x0, x1, y0, y1), old = stat(A0, R.slice(), 0, x0, x1, y0, y1);
          const u = Object.assign({who: P.e.name || String(P.e.id), vis, apart: (litNow || []).includes(P.e.id)}, now1 ? now1 : {skipped: true}, {old}); units.push(u);
          // a person who fails: their frame lit, unlit and the light on them (A/B, grey), side by side, kept for whoever looks
          if (now1 && (now1.edge > .05 || now1.spread > .35)){ const w = x1 - x0 + 1, h = y1 - y0 + 1, cv = document.createElement('canvas'); cv.width = w*3 + 8; cv.height = h; const q2 = cv.getContext('2d'), im = q2.createImageData(cv.width, h);
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const i = ((y0 + y)*W + x0 + x)*4, r = Math.max(0, Math.min(255, Math.round(lum(A, i)/Math.max(1, lum(B, i))*200))), m = R[(y0 + y)*W + x0 + x];
              for (const [k, px] of [[0, [A[i], A[i + 1], A[i + 2]]], [1, [B[i], B[i + 1], B[i + 2]]], [2, m ? [r, r, r] : [60, 0, 60]]]){ const o = (y*cv.width + k*(w + 4) + x)*4; im.data[o] = px[0]; im.data[o + 1] = px[1]; im.data[o + 2] = px[2]; im.data[o + 3] = 255; } }
            q2.putImageData(im, 0, 0); u.png = cv.toDataURL(); } }
        res({W, H, units, settle}); }
      catch (err){ res({error: String(err.stack || err).split('\n').slice(0, 3).join(' | ')}); }
      this.held = H0; return orig.call(this, g, data, a, now); }; }); };
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  // (the game ready, not a fixed wait, iq-m5-129: on a busy machine 2.5 s was sometimes too short and the run died at the start)
  const ready = () => p.waitForFunction(() => window.__iq && window.__iq.startTest && window.__iq.views, null, {timeout: 120000});
  await p.goto(`http://localhost:${PORT}/?dev=1`); await ready(); await p.waitForTimeout(500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await ready(); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    if (q.startTest) q.startTest(null); q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; });
  const results = {};
  for (const [name, vn, js] of SURFACES){ if (ONLY && !ONLY.some(o => name.includes(o))) continue;
    try { const pre = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); return await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      if (typeof pre === 'string'){ results[name] = {error: pre}; console.log(name, pre); continue; }
      const r = await p.evaluate(MEASURE, [vn, 8]).catch(e => ({error: String(e)}));
      results[name] = r; const file = name.replace(/[^a-z0-9]+/gi, '_').toLowerCase();
      for (const u of r.units || []) if (u.png){ fs.writeFileSync(`${OUT}/${file}_${u.who.replace(/[^a-z0-9]+/gi, '_')}.png`, Buffer.from(u.png.split(',')[1], 'base64')); delete u.png; }
      await p.screenshot({path: `${OUT}/${file}.png`});
      const U = (r.units || []).filter(u => !u.skipped);
      console.log(name.padEnd(36), (r.settle ? `(settled after ${r.settle}) ` : '') + (r.error || U.map(u => `${u.who}${u.apart ? '' : ' (not lit apart)'}: spread ${u.spread} edge ${u.edge}` + (u.old ? ` (unlit apart: ${u.old.spread}, ${u.old.edge})` : '')).join('; ') || 'nobody measured')); }
    catch (e){ results[name] = {error: String(e.stack || e).split('\n').slice(0, 4).join(' | ')}; console.log(name, 'error', results[name].error); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 6));
  fs.writeFileSync(`${OUT}/unitlight113.json`, JSON.stringify({results, errors: [...new Set(errs)].slice(0, 6)}, null, 1));
  await b.close();
})();
