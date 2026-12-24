// A busy town's frames (iq-m5-404; the user, 12 Dec: "prevent redrawing fixed assets ... make the towns visually look
// alive"): each town opened at its own zoom, held at its square, and once it has settled (every building, cart and
// animal pose painted) its frames taken with the CPU slowed like a phone's. Fails if a settled town paints any 3D model
// again (a first painting, such as an animal's new pose, is listed, not failed) (what is fixed is painted once and kept); prints the frame times beside (p50 and p95, info, since a shared
// machine's timings wander). Usage: node tools/townframe.cjs [port] [places]   (SLOW=4, SECS=4, SETTLE=90, CLOSE=highmoor: TOWN VIEW CLOSE checked there; CLOSE= to skip)
// The busy town's weight (iq-m5-404; the user's iPhone in Highmoor, 12 Dec: 12 frames a second, 2411 draws a frame, the
// page now and then thrown out and reloaded): in every settled town, the canvases made each second (a phone has only so
// much canvas memory: the figures' legs and parts made some 200 to 400 a second there, each its own canvas; MAX_CV a second at most)
// and the drawing calls of a frame at full speed (the median, some 1550 there; MAX_CALLS at most), and after the camera
// jumps to the house farthest from the square, how long a house on the screen stays a plain box before its painting is
// up (MAX_BOX seconds at most at full speed)
const { chromium } = require('./police/fixedguild.cjs');
const PORT = process.argv[2] || process.env.PORT || '8765', PLACES = (process.argv[3] || 'town,highmoor,saltmere').split(',');
const MAX_CV = +(process.env.MAX_CV || 150), MAX_CALLS = +(process.env.MAX_CALLS || 1450), MAX_BOX = +(process.env.MAX_BOX || 20);
const SLOW = +(process.env.SLOW || 4), SECS = +(process.env.SECS || 4), SETTLE = +(process.env.SETTLE || 90), CLOSE = process.env.CLOSE != null ? process.env.CLOSE : 'highmoor', PHONE = process.env.PHONE != null ? process.env.PHONE : 'highmoor';
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}); 
  await c.addInitScript(() => { const D = globalThis.__TF = {cv: 0, calls: 0}; const ce = Document.prototype.createElement;
    Document.prototype.createElement = function(t, o){ if (String(t).toLowerCase() === 'canvas') D.cv++; return ce.call(this, t, o); };
    const P = CanvasRenderingContext2D.prototype; for (const k of ['drawImage', 'fillRect', 'fill', 'stroke', 'fillText', 'putImageData', 'clearRect', 'strokeRect']){ const f = P[k]; P[k] = function(...a){ D.calls++; if (D.by){ const c = this.canvas, id = c.width + 'x' + c.height; D.by[id] = (D.by[id] || 0) + 1; } return f.apply(this, a); }; } });
  const p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(1); q.hud.modal = null; });
  if (process.env.OFF) await p.evaluate(() => { for (const k of ['__IQ_LEGWHOLE', '__IQ_SHADOWONE', '__IQ_PAINTWORKER', '__IQ_SHADOWLAYER', '__IQ_RAINONE', '__IQ_WETONE', '__IQ_CELLKEEP', '__IQ_ULFAST', '__IQ_WINKEEP', '__IQ_ONEFIG', '__IQ_NEARGRID']) if (globalThis[k]) globalThis[k].on = false; });      // (OFF=1: the three speed-ups of iq-m5-405 turned off, to set the two side by side)
  const cdp = await c.newCDPSession(p);
  const frames = (secs = SECS) => p.evaluate(secs => new Promise(res => { const fr = [], dc = [], D = globalThis.__TF; let last = performance.now(), c0 = D.calls; const t0 = last;
      const tick = () => { const t = performance.now(); fr.push(t - last); dc.push(D.calls - c0); c0 = D.calls; last = t; if (t - t0 < secs*1000) requestAnimationFrame(tick); else { fr.shift(); dc.shift(); fr.sort((a, b) => a - b); dc.sort((a, b) => a - b); res({calls: dc[dc.length >> 1], n: fr.length, p50: +fr[fr.length >> 1].toFixed(1), p95: +fr[Math.floor(fr.length*.95)].toFixed(1)}); } }; requestAnimationFrame(tick); }), secs);
  for (const id of PLACES){
    await p.evaluate(id => window.__iq.hud.open({k: 'town', place: id}), id);
    await p.waitForFunction(() => { const q = window.__iq; return q.hud.arriving == null && q.town && q.town.ready; }, null, {timeout: 180000});
    await p.evaluate(() => { const q = window.__iq; q.town.stage.follow = false; q.town.followId = null; q.town.cam = q.town.L.square.slice(); });
    // settled: no model painted for three seconds running (at most SETTLE seconds)
    const st = await p.evaluate(secs => new Promise(res => { const P = globalThis.__IQ_PAINTED, W = globalThis.__IQ_PAINTWORKER || {}, t0 = performance.now(); let n = P.n, at = t0;      /* (and no house still out in the worker, iq-m5-405) */
      const tick = () => { const t = performance.now(); if (P.n !== n || (W.sent || 0) > (W.back || 0) + (W.failed || 0) && !W.broken){ n = P.n; at = t; } if (t - at > 3000 || t - t0 > secs*1000) res({ok: t - at > 3000, s: Math.round((t - t0)/1000)}); else setTimeout(tick, 250); }; tick(); }), SETTLE);
    // the drawing calls first, at full speed (after the slowed frames the figures' legs held back were painted at once)
    await p.evaluate(() => { globalThis.__TF.by = {}; });
    const C1 = await frames(2); const by = await p.evaluate(() => { const B = globalThis.__TF.by; globalThis.__TF.by = null; return Object.entries(B).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => k + ' ' + n).join(', '); });
    await p.evaluate(() => { const P = globalThis.__IQ_PAINTED; P.n0 = P.n; P.trace = []; P.keys0 = new Map(P.keys); });
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW});
    const F = await frames();
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
    const P = await p.evaluate(() => { const P = globalThis.__IQ_PAINTED, again = [], first = []; for (const [k, c] of P.keys){ const c0 = P.keys0.get(k) || 0; if (c > c0) (c0 ? again : first).push(k); }
      const r = {n: P.n - P.n0, again, first, trace: P.trace.slice(0, 6)}; P.trace = null; return r; });
    console.log(`${id.padEnd(10)} settled in ${st.s}s${st.ok ? '' : ' (still painting at the limit)'}; frames p50 ${F.p50}ms p95 ${F.p95}ms (${F.n} in ${SECS}s at CPU/${SLOW}); models painted while settled: ${P.n} (painted again: ${P.again.length}; first seen, such as an animal's new pose: ${P.first.length})`);
    if (P.again.length || P.n > P.first.length){ bad++; for (const t of P.trace) console.log('   painted: ' + t); } else if (P.n) for (const k of P.first.slice(0, 4)) console.log('   first seen: ' + k);      // (a fixed thing painted again fails; a pose or cart seen for the first time is new, not a redraw)
    // the weight: canvases made in 5 settled seconds, and the drawing calls of a frame
    const cv0 = await p.evaluate(() => globalThis.__TF.cv); await p.waitForTimeout(5000); const cvs = +((await p.evaluate(() => globalThis.__TF.cv) - cv0)/5).toFixed(1);
    // a jump to the house farthest from the square, at full speed (a shared machine's slowed timings wander too far for a
    // limit): seconds until no house on the screen is a plain box; one never painted (a dead painting) fails it
    const box = await p.evaluate(lim => new Promise(res => { const T = window.__iq.town, sq = T.L.square, far = T.closed.slice().sort((a, b) => Math.hypot(b.x - sq[0], b.y - sq[1]) - Math.hypot(a.x - sq[0], a.y - sq[1]))[0];
      if (!far) return res({s: 0, most: 0, vis: 0}); T.cam = [far.x + far.w/2, far.y + far.h/2]; const t0 = performance.now(); let most = 0, vis = 0;
      const tick = () => { const v = T.closed.filter(b => T.inWinRect(b.x, b.y, b.w, b.h, 0)), n = v.filter(b => b._stood || b._key && /:stand$/.test(b._key)).length; vis = v.length; most = Math.max(most, n);
        const s = (performance.now() - t0)/1000; if ((n === 0 && s > 1) || s > lim) res({s: n ? +s.toFixed(1) : +Math.max(0, s - 1).toFixed(1), left: n, most, vis}); else setTimeout(tick, 250); }; setTimeout(tick, 250); }), MAX_BOX + 4);
    await p.evaluate(() => { const q = window.__iq; q.town.cam = q.town.L.square.slice(); });
    console.log(`${''.padEnd(10)} weight: ${cvs} canvases made a second (at most ${MAX_CV}); ${C1.calls} drawing calls a frame at full speed (at most ${MAX_CALLS}; by canvas over 2s: ${by}); after a pan, ${box.most} of ${box.vis} houses a plain box at most, ${box.left ? box.left + ' still after ' + box.s + 's' : 'all painted within ' + box.s + 's'} (at most ${MAX_BOX}s)`);
    if (cvs > MAX_CV){ bad++; console.log(`   too many canvases made while settled: ${cvs} a second`); }
    if (C1.calls > MAX_CALLS){ bad++; console.log(`   too many drawing calls a frame: ${C1.calls}`); }
    if (box.left || box.s > MAX_BOX){ bad++; console.log(`   houses left as plain boxes after a pan: ${box.left} after ${box.s}s`); }
    // legs painted whole (iq-m5-405): the same pixels as painted a row a draw, for every look kept
    const LC = await p.evaluate(() => globalThis.__IQ_LEGCMP ? globalThis.__IQ_LEGCMP() : {n: -1, bad: 0});
    console.log(`${''.padEnd(10)} legs painted whole: ${LC.n} strides compared with a row a draw, ${LC.bad} pixels differ`);
    if (LC.n < 0 || LC.bad){ bad++; console.log(`   legs painted whole differ from a row a draw (${LC.bad} pixels), or the comparison is missing`); }
    // houses painted in the worker (iq-m5-405): it paints them and none fails back to the main thread; figures' two shadows drawn as one
    const PW = await p.evaluate(() => { const W = globalThis.__IQ_PAINTWORKER || {}; return {sent: W.sent, back: W.back, failed: W.failed, here: W.here, broken: !!W.broken}; });
    console.log(`${''.padEnd(10)} houses painted in the worker: ${PW.sent} sent, ${PW.back} back, ${PW.failed} failed, ${PW.here} painted on the main thread${PW.broken ? ' (the worker given up)' : ''}`);
    if (PW.broken || PW.failed){ bad++; console.log(`   the house painting worker failed (${PW.failed}) or was given up`); }
    // a frame's rain laid in one picture (iq-m5-405): the same pixels as each drawn in turn; and how many frames it drew rain here
    const RC = await p.evaluate(() => { const r = globalThis.__IQ_RAINCMP ? globalThis.__IQ_RAINCMP() : {n: -1, bad: 0}, R = globalThis.__IQ_RAINONE || {}; return Object.assign(r, {frames: R.frames || 0}); });
    console.log(`${''.padEnd(10)} rain in one picture: ${RC.n} pixels laid over each other, ${RC.bad} differ from each drawn in turn (most ${RC.worst}); ${RC.frames} frames of rain so far`);
    if (RC.n < 0 || RC.bad){ bad++; console.log('   rain laid in one picture differs from each pixel drawn in turn, or the comparison is missing'); }
    // the buildings' shadows kept as one picture (iq-m5-405): the same pixels as each drawn in turn, and made again seldom while the view rests
    const SL = await p.evaluate(() => new Promise(res => { const L = globalThis.__IQ_SHADOWLAYER || {made: -1}, m0 = L.made; L.why = {}; setTimeout(() => { globalThis.__IQ_SHLWANT = 1; setTimeout(() => res({made: L.made - m0, on: !!L.on, why: JSON.stringify(L.why || {}), cam: JSON.stringify(L.cam || null), cmp: globalThis.__IQ_SHLRES || null}), 300); }, 2000); }));
    console.log(`${''.padEnd(10)} buildings' shadows kept as one picture: made ${SL.made} times in 2s at rest; ${SL.cmp ? `${SL.cmp.n} buildings, ${SL.cmp.lit} shadow pixels, ${SL.cmp.bad} differ from each drawn in turn` : 'no comparison'}; why: ${SL.why}`);
    if (SL.on && (!SL.cmp || SL.cmp.bad > SL.cmp.lit/200 || SL.made > 20)){ bad++; console.log('   the buildings\' kept shadow picture differs from each drawn in turn, is missing, or is made again too often'); }
    // puddles kept in one picture, rings a stroke a strength, and the town's cells on the screen kept while the view rests (iq-m5-405)
    const WK = await p.evaluate(() => new Promise(res => { const W = globalThis.__IQ_WETONE || {made: -1}, C = globalThis.__IQ_CELLKEEP || {made: -1}, w0 = W.made, f0 = W.frames, c0 = C.made, k0 = C.kept; W.why = {};
      setTimeout(() => res({on: !!W.on, made: W.made - w0, frames: W.frames - f0, why: JSON.stringify(W.why), cmp: globalThis.__IQ_WETCMP ? globalThis.__IQ_WETCMP() : {n: -1, bad: 0}, con: !!C.on, cmade: C.made - c0, ckept: C.kept - k0}), 2000); }));
    console.log(`${''.padEnd(10)} puddles kept as one picture: laid ${WK.frames} frames, made ${WK.made} times in 2s (why ${WK.why}); ${WK.cmp.n} puddles compared, ${WK.cmp.lit} wet pixels, ${WK.cmp.bad} differ from each drawn in turn (most ${WK.cmp.worst}; the still parts alone ${WK.cmp.still}; rings over a neighbour's puddle now drawn after it: ${WK.cmp.order} pixels); cells kept ${WK.ckept} frames, listed again ${WK.cmade}`);
    if (WK.on && (WK.cmp.n <= 0 || WK.cmp.bad > (WK.cmp.lit || 0)/200 || WK.cmp.order)){      // (as the kept shadows: a few edge pixels in two hundred may round apart)
      bad++; console.log('   the kept puddles or their rings differ from each drawn in turn, or the comparison is missing'); }
    if (WK.on && WK.frames > 4 && WK.made > WK.frames/2){ bad++; console.log('   the kept puddle picture is made again most frames at rest'); }
    if (WK.con && WK.cmade > 20){ bad++; console.log('   the town\'s cells on the screen are listed again while the view rests'); }
    // lit windows at night kept as two pictures a building (iq-m5-406): the same pixels as each window filled in turn
    const WN = await p.evaluate(() => { const r = globalThis.__IQ_WINCMP ? globalThis.__IQ_WINCMP() : {n: -1, bad: 0}, K = globalThis.__IQ_WINKEEP || {}; return Object.assign(r, {on: !!K.on, made: K.made || 0, laid: K.laid || 0, mixed: K.mixed || 0}); });
    console.log(`${''.padEnd(10)} lit windows kept as pictures: ${WN.n} pixels compared, ${WN.lit} lit, ${WN.bad} differ from each window filled in turn (most ${WN.worst}); so far ${WN.made} buildings kept, laid ${WN.laid} times, ${WN.mixed} filled as before (panes over each other)`);
    if (WN.on && (WN.n <= 0 || WN.bad > (WN.lit || 0)/200)){ bad++; console.log('   the kept lit windows differ from each window filled in turn, or the comparison is missing'); }
    // NEAR GRID (iq-m5-406): the buildings and things looked up by where they stand, the same as each tested in turn
    const NC = await p.evaluate(() => { const T = window.__iq.town, G = globalThis.__IQ_NEARGRID || {}; const r = T && T.nearCmp ? T.nearCmp() : {ok: false, why: 'missing'}; return Object.assign(r, {on: !!G.on, per: G.asked ? Math.round(G.found/G.asked) : 0, of: G.asked ? Math.round(G.all/G.asked) : 0}); });
    console.log(`${''.padEnd(10)} near grid: ${NC.ok ? 'the same' : 'DIFFERS (' + NC.why + ')'} as every one tested: ${NC.bld} buildings of ${NC.closed} and ${NC.things} things of ${NC.all3} in the window; about ${NC.per} looked at a lookup instead of ${NC.of}`);
    if (NC.on && !NC.ok){ bad++; console.log('   the near grid found other buildings or things than testing each one, or left one shut away from the window'); }
    // a townsperson standing still drawn as one picture (iq-m5-406): the same pixels as its shadow and body laid in turn
    const OF = await p.evaluate(() => { const r = globalThis.__IQ_FIGCMP ? globalThis.__IQ_FIGCMP() : {n: -1, bad: 0, px: 0}, K = globalThis.__IQ_ONEFIG || {}; return Object.assign(r, {on: !!K.on, made: K.made || 0, laid: K.laid || 0, why: JSON.stringify(K.why || {})}); });
    console.log(`${''.padEnd(10)} people standing drawn as one picture: ${OF.n} pictures compared, ${OF.bad} of ${OF.px} pixels differ from shadow and body laid in turn; so far ${OF.made} made, laid ${OF.laid} times; drawn as before: ${OF.why}`);
    if (OF.on && (OF.n <= 0 || OF.bad > OF.px/200)){ bad++; console.log('   the one-picture people differ from shadow and body laid in turn, or none was made to compare'); }
  }
  // the screen laid by the phone itself and TOWN CROWDS: FEWER (iq-m5-406), in the busiest town: the page's own picture (the
  // world and the interface sized on the page, the screen canvas over them) set beside the same frame copied up as before, block by
  // block (8 by 8 screen pixels: one world pixel's edge may fall a pixel apart when scaled once instead of twice); the overlay
  // drawn again seldom at rest; FEWER leaving people out; and the frames at CPU/SLOW for each beside the usual (info)
  if (PHONE){
    // FEWER needs people in the street: the new guild's realm seed comes from the clock, and on a day of heavy rain or storm
    // (weatherAt's shelter) every passer-by takes cover, so there is nobody to leave out. The clock moves to the first day ahead
    // without shelter, at the same hour, the realm's hours set so nothing catches up at once (as sceneframe does for its weather).
    // The test itself is unchanged. (Alastair, 20 Dec: "Yes to both".)
    const moved = await p.evaluate(async () => { const g = window.__iq.guild, DAY = 1800, R = await import('/src/sim/realm.js'), d0 = Math.floor(g.clock/DAY) + 1, t = g.clock - (d0 - 1)*DAY;
      for (let d = d0; d < d0 + 60; d++){ if (!R.weatherAt(g, d).shelter){ if (d === d0) return 0; g.clock = (d - 1)*DAY + t; g.realm.lastHour = Math.floor(g.clock/75); g.realm.lastDay = Math.floor(g.clock/DAY); return d - d0; } }
      return -1; });
    if (moved) console.log(`${''.padEnd(10)} the busiest town: ${moved > 0 ? `${moved} day(s) on, past a day everyone sheltered` : 'no day without shelter in 60'}`);
    await p.evaluate(id => window.__iq.hud.open({k: 'town', place: id}), PHONE);
    await p.waitForFunction(() => { const q = window.__iq; return q.hud.arriving == null && q.town && q.town.ready; }, null, {timeout: 180000});
    await p.evaluate(() => { const q = window.__iq; q.town.stage.follow = false; q.town.followId = null; q.town.cam = q.town.L.square.slice(); }); await p.waitForTimeout(4000);
    const slow = async () => { await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW}); const F = await frames(); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1}); return F; };
    const F0 = await slow();
    await p.evaluate(() => { globalThis.__IQ_PRESENT.on = true; }); await p.waitForTimeout(1500);
    const o0 = await p.evaluate(() => globalThis.__IQ_PRESENT.over); await p.waitForTimeout(2000); const over = await p.evaluate(o0 => globalThis.__IQ_PRESENT.over - o0, o0);
    const F1 = await slow();
    // one frame held still: the page's screenshot beside the frame composed in one canvas (view/present.js presentCompose)
    await p.evaluate(() => new Promise(r => { const raf = window.requestAnimationFrame; window.__TFRAF = raf; window.requestAnimationFrame = cb => { window.__TFHELD = cb; return 0; }; setTimeout(r, 300); }));
    const png = (await p.screenshot({type: 'png'})).toString('base64');
    const PC = await p.evaluate(async png => { const q = window.__iq, dev = q.dev, cv = document.getElementById('screen'), W = cv.width, H = cv.height, P = globalThis.__IQ_PRESENT;
      const img = new Image(); await new Promise((r, j) => { img.onload = r; img.onerror = j; img.src = 'data:image/png;base64,' + png; });
      const A = document.createElement('canvas'); A.width = img.width; A.height = img.height; const ga = A.getContext('2d'); ga.drawImage(img, 0, 0);
      const B = document.createElement('canvas'); B.width = A.width; B.height = A.height; const gb = B.getContext('2d'); gb.fillStyle = '#07060a'; gb.fillRect(0, 0, B.width, B.height); P.compose(gb, dev, A.width/W);      // (composed straight at the shot's own sharpness: each layer scaled once, as the page does)
      const a = ga.getImageData(0, 0, A.width, A.height).data, b = gb.getImageData(0, 0, A.width, A.height).data, N = 8; let blocks = 0, off = 0, worst = 0;
      for (let by = 1; by + N + 1 <= A.height; by += N) for (let bx = 1; bx + N + 1 <= A.width; bx += N){ let best = 1e9;      // (the page's block a pixel either way at most: a world pixel's edge rounded a screen pixel apart is the same picture)
        for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++){ let d = 0; for (let y = by; y < by + N; y++) for (let x = bx; x < bx + N; x++){ const i = (y*A.width + x)*4, j = ((y + oy)*A.width + x + ox)*4; d += Math.abs(a[j] - b[i]) + Math.abs(a[j + 1] - b[i + 1]) + Math.abs(a[j + 2] - b[i + 2]); } if (d < best) best = d; }
        const d = best/(N*N*3); blocks++; if (d > worst) worst = d; if (d > 12) off++; }
      return {shown: P.shown, w: A.width, h: A.height, blocks, off, worst: +worst.toFixed(1)}; }, png);
    await p.evaluate(() => { window.requestAnimationFrame = window.__TFRAF; const cb = window.__TFHELD; window.__TFHELD = null; if (cb) window.requestAnimationFrame(cb); });
    await p.evaluate(() => { globalThis.__IQ_THIN.force = 1; }); await p.waitForTimeout(1500); const thin = await p.evaluate(() => globalThis.__IQ_THIN.n);
    const F2 = await slow();
    await p.evaluate(() => { globalThis.__IQ_THIN.force = null; globalThis.__IQ_PRESENT.on = false; }); await p.waitForTimeout(500);
    console.log(`${PHONE.padEnd(10)} the screen laid by the page: ${PC.shown ? 'on' : 'NOT SHOWN'}, ${PC.blocks} blocks of the page's ${PC.w}x${PC.h} picture, ${PC.off} apart from the frame composed in one canvas (most ${PC.worst}); overlay drawn again ${over} times in 2s at rest; TOWN CROWDS FEWER left ${thin} people out`);
    console.log(`${''.padEnd(10)} frames at CPU/${SLOW}: as before p50 ${F0.p50}ms p95 ${F0.p95}ms; laid by the page p50 ${F1.p50}ms p95 ${F1.p95}ms; and FEWER p50 ${F2.p50}ms p95 ${F2.p95}ms (info)`);
    if (!PC.shown || PC.off > PC.blocks/100){ bad++; console.log('   the page\'s own picture differs from the frame as composed (a layer missing, misplaced or mis-sized)'); }
    if (over > 4){ bad++; console.log('   the overlay over the page\'s picture is drawn again most frames at rest'); }
    if (!(thin > 0)){ bad++; console.log('   TOWN CROWDS: FEWER left nobody out in the busiest town'); } }
  // TOWN VIEW: CLOSE (a phone's SETTINGS, iq-m5-404): the busiest town again with it on; it must rest at 1x or nearer
  if (CLOSE){ await p.evaluate(() => { const q = window.__iq; q.guild.settings = Object.assign({}, q.guild.settings || {}, {tclose: 1}); q.hud.modal = null; });
    await p.evaluate(id => window.__iq.hud.open({k: 'town', place: id}), CLOSE);
    await p.waitForFunction(() => { const q = window.__iq; return q.hud.arriving == null && q.town && q.town.ready; }, null, {timeout: 180000});
    await p.evaluate(() => { const q = window.__iq; q.town.stage.follow = false; q.town.followId = null; q.town.cam = q.town.L.square.slice(); });
    await p.waitForTimeout(4000); const z = await p.evaluate(() => window.__iq.zoom(null, 'town'));
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: SLOW}); const F = await frames(); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
    console.log(`${CLOSE.padEnd(10)} TOWN VIEW CLOSE: zoom ${z}; frames p50 ${F.p50}ms p95 ${F.p95}ms (${F.n} in ${SECS}s at CPU/${SLOW})`);
    if (!(z >= .999)){ bad++; console.log('   TOWN VIEW CLOSE left the town wider than 1x'); }
    await p.evaluate(() => { const q = window.__iq; q.guild.settings = Object.assign({}, q.guild.settings, {tclose: 0}); }); }
  await b.close();
  console.log(bad ? `town frame checks FAIL: ${bad} problem(s) (fixed models painted again once settled, too many canvases or drawing calls, or houses left as plain boxes)` : 'town frame checks pass');
})();
