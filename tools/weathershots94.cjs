// Weather, frame by frame (iq-m5-094, the user, 3 Nov: "for weather, ensure it looks and feels realistic, ensure no
// flickering or visual bugs like what happened with the fog"). Every kind of weather on every surface (the realm map, a
// town, the Frostspine's town in winter, the Guild Quarter walls down, a road scene, a dungeon's felt weather), by day,
// dusk and night, zoomed out, at the usual zoom and in, standing still and panning. For each case the world canvas (the
// game's scene before the interface is laid over it) is read every frame and measured:
//   osc   steady-area flicker: 8x8-pixel blocks whose brightness goes up and straight back down (or down and up) by more
//         than 2 levels between three frames, per thousand block-frames, after a five-frame median on each pixel (so a
//         raindrop or a snowflake passing through is not counted, but a layer that shimmers, a fog that boils or a cloud
//         shadow that stutters is); while panning the frames are lined up by the camera's own offset first;
//   pop   blocks stepping by more than 10 levels from one frame to the next after the same filtering (things appearing
//         or vanishing: a cloud spawned in view, fog tiles filled in late, puddles switching on), per thousand;
//   step  the largest change in the whole frame's mean brightness from one frame to the next (a lightning flash, a
//         tint switching at once, the light jumping on the hour);
//   rainIn on the Guild Quarter: bright bluish pixels flashing over the cut-away rooms' insides (rain indoors), a frame,
//         against the same over open ground.
// The same case on a clear day is measured alongside, so what the weather adds can be told from people and fires.
// Transitions: the clock run quickly through dusk (18:55 to 19:10) and through midnight from a clear day into a storm.
// Writes one screenshot a case (<outdir>/<case>.png) and <outdir>/weather94.json.
// Usage: node tools/weathershots94.cjs <outdir> <port> [only] [frames]   (only: cases whose name starts with one of these)
//        PERF=1 [SLOW=4] node tools/weathershots94.cjs <outdir> <port> [only]   (frame times instead: the game's own work a frame)
const { chromium } = require('./police/fixedguild.cjs');
const OUT = process.argv[2] || '/tmp/wx94', PORT = process.argv[3] || '8841', ONLY = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',') : null, NF = +(process.argv[5] || 48);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch({args: ['--disable-gpu-vsync']}), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.worldCanvas, null, {timeout: 120000}); await p.waitForTimeout(1500);

  // the measure, in the page: the median of five frames on each pixel, the frames lined up on the world (screen x = u +
  // sgn*ox), then 8x8 block means; a block going up and straight back (or down and back) by over 2 levels is a flicker,
  // a step of over 10 levels a pop; per thousand block-frames; drift: the mean step a block makes a frame (x100): a layer
  // that slides with the camera instead of staying on the ground shows as more drift panning than standing still
  const MEASURE = () => { globalThis.__wxMeasure = (F, offs, sgn, W, H) => {
    const BS = 8, bw = Math.floor(W/BS), bh = Math.floor(H/BS), N = F.length, m = Math.floor(N/2), [mx, my] = offs[m], blocks = [], v5 = new Array(5);
    for (let t = 2; t < N - 2; t++){ const M = new Float32Array(bw*bh), cnt = new Uint16Array(bw*bh), sh = [];
      for (let k = -2; k <= 2; k++){ const [ax, ay] = offs[t + k]; sh.push([sgn*(ax - mx), sgn*(ay - my)]); }
      for (let y = 0; y < bh*BS; y++) for (let x = 0; x < bw*BS; x++){ let ok = true;
        for (let k = 0; k < 5; k++){ const xx = x + sh[k][0], yy = y + sh[k][1]; if (xx < 0 || yy < 0 || xx >= W || yy >= H){ ok = false; break; } v5[k] = F[t - 2 + k][yy*W + xx]; }
        if (!ok) continue; v5.sort((a, b2) => a - b2); const bi = Math.floor(y/BS)*bw + Math.floor(x/BS); M[bi] += v5[2]; cnt[bi]++; }
      for (let i = 0; i < M.length; i++) M[i] = cnt[i] === BS*BS ? M[i]/cnt[i] : NaN; blocks.push(M); }
    let osc = 0, pop = 0, n = 0, drift = 0;
    for (let t = 1; t < blocks.length - 1; t++){ const A = blocks[t - 1], B = blocks[t], C = blocks[t + 1];
      for (let i = 0; i < B.length; i++){ const a = A[i], b2 = B[i], c2 = C[i]; if (!(a === a && b2 === b2 && c2 === c2)) continue; n++;
        const d1 = b2 - a, d2 = c2 - b2; drift += Math.abs(d1); if (d1*d2 < 0 && Math.min(Math.abs(d1), Math.abs(d2)) > 2) osc++; if (Math.abs(d1) > 10) pop++; } }
    return {osc: n ? +(osc/n*1000).toFixed(2) : null, pop: n ? +(pop/n*1000).toFixed(2) : null, drift: n ? +(drift/n*100).toFixed(1) : null}; }; };
  await p.evaluate(MEASURE);
  // the days: one realm (seed 1), a day of each weather in high summer and in deep winter
  const days = await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    const g = q.guild; g.realm.seed = 1; const out = {};
    const find = (lo, hi, k, sev) => { for (let d = lo; d < hi; d++){ const W = R.weatherAt(g, d); if (W.k === k && (sev == null || W.sev === sev)) return d; } return 0; };
    for (const [nm, lo, hi] of [['s', 92, 170], ['w', 281, 336]]){ out[nm + 'clear'] = find(lo, hi, 'clear'); out[nm + 'cloud'] = find(lo, hi, 'cloud'); out[nm + 'drizzle'] = find(lo, hi, 'rain', 1); out[nm + 'rain'] = find(lo, hi, 'rain', 2);
      out[nm + 'heavy'] = find(lo, hi, 'rain', 3); out[nm + 'storm'] = find(lo, hi, 'storm'); out[nm + 'fog'] = find(lo, hi, 'fog'); }
    // a clear day followed by a storm (the midnight change)
    for (let d = 92; d < 330; d++) if (R.weatherAt(g, d).k === 'clear' && R.weatherAt(g, d + 1).k === 'storm'){ out.toStorm = d; break; }
    return out; });
  console.log('days', JSON.stringify(days));
  // set the clock (a day of the year and an hour) without the sim catching up the time between
  const at = (day, hour) => `g.clock = (${day} - 1)*DAY + Math.round(${hour}*75); g.realm.lastHour = Math.floor(g.clock/75); g.realm.lastDay = Math.floor(g.clock/DAY);`;
  const wait = 'const wait = ms => new Promise(r => setTimeout(r, ms));';
  const SET = {
    realm: (x, y) => `q.hud.modal = null; q.hud.watchScene = false; q.hud.open({k: 'realm'}); const M = q.realm; M.cam = [${x}, ${y}]; M.follow = false; M.glide = null; await wait(400); for (let k = 0; k < 60 && !M.warm; k++) await wait(150);`,
    town: place => `q.hud.watchScene = false; const T0 = g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: '${place}', party: Object.keys(g.heroes).slice(0, 4), carry: [], arrived: g.clock, readyAt: g.clock + 20*DAY});
      q.hud.open({k: 'town', place: '${place}'}); for (let i = 0; i < 240 && !(q.town && q.town.ready && q.town.place === '${place}' && q.hud.arriving == null); i++) await wait(250); q.town.cam = q.town.L.square.slice(); await wait(600);`,
    // (the hall: no raid or Cult assault in the middle of a case)
    hall: () => `q.hud.watchScene = false; q.hud.modal = null; { const V = await import('/src/sim/vault.js'), R = V.fixVault(g); R.live = null; R.plan = null; R.protectUntil = 1e12; if (g.realm.cult) g.realm.cult.threat = 0; } q.hud.open({k: 'hallmap'}); await wait(800); const H = q.hall; for (let i = 0; i < 60 && !(H.L && H.closed); i++) await wait(150); const B = (H.L.bld || []).find(b => b.id === 'forge' && b.state !== 'ruin') || (H.L.bld || []).find(b => b.state === 'built') || H.L.rooms.great; H.cam = [B.x + B.w/2, B.y + B.h/2 + 2]; await wait(600);`,
    scene: () => `q.hud.modal = null; await q.testScene('pedlar', 1); q.hud.watchScene = true; await wait(1500);`,
    run: k => `q.hud.watchScene = false; const r = q.testRun({site: 'palewatch', seed: 7}); r.weather = {k: '${k}', strength: 1}; q.hud.modal = null; await wait(1500);`};
  // the hall needs rooms raised to have insides to rain into: a forge, barracks and tavern raised (the guild's rooms)
  await p.evaluate(() => { const g = window.__iq.guild; g.rooms = Object.assign(g.rooms || {}, {forge: 1, barracks: 1, tavern: 1, infirmary: 1}); });
  const ZOOM = {realm: [.6, 1.6, 3], town: [.8, .8, 2.4], hall: [.6, .8, 2.4], scene: [.8, 1.6, 2.4], run: [.6, .64, 2]};
  const CASES = [];
  const add = (name, surf, arg, day, hour, zi, pan, extra) => CASES.push({name, surf, arg, day, hour, zi, pan, extra});
  const S = days, W = ['clear', 'cloud', 'drizzle', 'rain', 'heavy', 'storm', 'fog'];
  for (const w of W){ const d = S['s' + w]; if (!d) continue;
    add(`realm-${w}-day`, 'realm', [2250, 1950], d, 11, 1, 0); add(`realm-${w}-day-out-pan`, 'realm', [2250, 1950], d, 11, 0, 1); add(`realm-${w}-night`, 'realm', [2250, 1950], d, 23.5, 1, 0);
    add(`town-${w}-day`, 'town', 'town', d, 11, 1, 0); add(`town-${w}-day-out-pan`, 'town', 'town', d, 11, 0, 1); add(`town-${w}-night`, 'town', 'town', d, 23.5, 1, 0); add(`town-${w}-in`, 'town', 'town', d, 11, 2, 0);
    add(`hall-${w}-day`, 'hall', null, d, 11, 1, 0); add(`hall-${w}-out-pan`, 'hall', null, d, 11, 0, 1);
    add(`scene-${w}-day`, 'scene', null, d, 11, 1, 0); }
  for (const w of ['rain', 'heavy', 'storm']) if (S['s' + w]){ add(`realm-${w}-dusk`, 'realm', [2250, 1950], S['s' + w], 19.5, 1, 0); add(`town-${w}-dusk`, 'town', 'town', S['s' + w], 19.5, 1, 0); }
  // winter in the Frostspine: what falls is sleet and snow
  for (const w of ['clear', 'rain', 'heavy', 'storm']) if (S['w' + w]){ add(`frost-${w}-realm`, 'realm', [800, 900], S['w' + w], 12, 1, 0); add(`frost-${w}-town`, 'town', 'hrimgard', S['w' + w], 12, 1, 0); add(`frost-${w}-town-pan`, 'town', 'hrimgard', S['w' + w], 12, 0, 1); }
  // morning mist on the realm map (still mornings, along the water)
  if (S.sclear){ add('realm-mist-dawn', 'realm', [1850, 2980], S.sclear, 6.5, 1, 0); add('realm-mist-dawn-pan', 'realm', [1850, 2980], S.sclear, 6.5, 0, 1); }
  // underground: the weather felt below
  for (const k of ['clear', 'drip', 'flood', 'fog', 'mist', 'ash', 'frost', 'draft']){ add(`dungeon-${k}`, 'run', k, S.sclear || 100, 11, 1, 0); add(`dungeon-${k}-out`, 'run', k, S.sclear || 100, 11, 0, 0); }
  // transitions
  if (S.sclear){ add('trans-dusk-town', 'town', 'town', S.sclear, 18.9, 1, 0, 'dusk'); add('trans-dusk-hall', 'hall', null, S.sclear, 18.9, 1, 0, 'dusk'); add('trans-dusk-realm', 'realm', [2250, 1950], S.sclear, 18.9, 1, 0, 'dusk'); }
  if (S.toStorm){ add('trans-midnight-town', 'town', 'town', S.toStorm, 23.9, 1, 0, 'midnight'); add('trans-midnight-realm', 'realm', [2250, 1950], S.toStorm, 23.9, 1, 0, 'midnight'); }
  const results = {};
  // PERF=1: the game's own work a frame (its frame() timed, the CPU slowed four times like a phone, as tools/townperf.cjs)
  // in each case instead of the shots: the median, mean and 90th percentile over 150 frames
  if (process.env.PERF){ const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: +(process.env.SLOW || 4)});
    await p.evaluate(() => { const raf = window.requestAnimationFrame.bind(window); globalThis.__wxT = []; window.requestAnimationFrame = cb => raf(t => { const t0 = performance.now(); cb(t); if (cb.name === 'frame') globalThis.__wxT.push(performance.now() - t0); }); }); }
  for (const C of CASES){ if (ONLY && !ONLY.some(o => C.name.startsWith(o))) continue;
    if (process.env.PERF){ const setup = C.surf === 'realm' ? SET.realm(C.arg[0], C.arg[1]) : C.surf === 'town' ? SET.town(C.arg) : C.surf === 'hall' ? SET.hall() : C.surf === 'scene' ? SET.scene() : SET.run(C.arg);
      try { await p.evaluate(new Function(`return (async () => { const q = window.__iq, g = q.guild, DAY = 1800; ${wait} q.setSpeed(1); ${at(C.day, C.hour)} ${setup} ${at(C.day, C.hour)} q.zoom(${ZOOM[C.surf][C.zi]}, '${C.surf}'); await wait(2500); })()`));
        const r = await p.evaluate(async C => { const q = window.__iq; globalThis.__wxT.length = 0; for (let f = 0; f < 150; f++){ if (C.pan){ if (C.surf === 'realm'){ q.realm.cam[0] += .9; q.realm.cam[1] -= .45; } else if (C.surf === 'town') q.town.cam[0] += .05; else if (C.surf === 'hall') q.hall.cam[0] += .05; } await new Promise(r => requestAnimationFrame(r)); }
          const T = globalThis.__wxT.slice().sort((a, b) => a - b); return {n: T.length, med: +T[Math.floor(T.length/2)].toFixed(2), mean: +(T.reduce((a, v) => a + v, 0)/T.length).toFixed(2), p90: +T[Math.floor(T.length*.9)].toFixed(2)}; }, C);
        results[C.name] = r; console.log(C.name.padEnd(28), JSON.stringify(r)); } catch (e){ console.log(C.name, 'error', String(e).slice(0, 160)); }
      continue; }
    const setup = C.surf === 'realm' ? SET.realm(C.arg[0], C.arg[1]) : C.surf === 'town' ? SET.town(C.arg) : C.surf === 'hall' ? SET.hall() : C.surf === 'scene' ? SET.scene() : SET.run(C.arg);
    try {
      await p.evaluate(new Function(`return (async () => { const q = window.__iq, g = q.guild, DAY = 1800; ${wait} q.setSpeed(1); ${at(C.day, C.hour)} ${setup} ${at(C.day, C.hour)} q.zoom(${ZOOM[C.surf][C.zi]}, '${C.surf}'); await wait(1400); })()`));
      const r = await p.evaluate(async ({C, NF}) => {
        const q = window.__iq, cv = q.worldCanvas, wait = ms => new Promise(r => setTimeout(r, ms)), frames = [], offs = [], glob = [], V = q.views, g = q.guild;
        const off = () => C.surf === 'realm' ? (q.realm.vo || [0, 0]).slice() : C.surf === 'town' ? [V.town.ox, V.town.oy] : C.surf === 'hall' ? [V.hall.ox, V.hall.oy] : C.surf === 'scene' ? [V.scene.ox, V.scene.oy] : [V.run.ox, V.run.oy];
        const W = cv.width, H = cv.height, ctx = cv.getContext('2d');
        // the cut-away rooms' insides on the screen (the hall): each built room's floor cells and the room's height above
        let roomMask = null;
        const pan = C.pan, step = () => { if (!pan) return; if (C.surf === 'realm'){ q.realm.cam[0] += .9; q.realm.cam[1] -= .45; } else if (C.surf === 'town'){ q.town.cam[0] += .05; } else if (C.surf === 'hall'){ q.hall.cam[0] += .05; } };
        const tick = () => { if (C.extra === 'dusk' || C.extra === 'midnight') g.clock += .25; };
        for (let i = 0; i < 12; i++){ step(); tick(); await new Promise(r => requestAnimationFrame(r)); }      // (the camera's easing settled into the pan)
        // each frame copied as it is drawn (cheap), read back and measured afterwards, so the game's own frame rate holds
        const caps = []; for (let f = 0; f < NF; f++){ const k = document.createElement('canvas'); k.width = W; k.height = H; caps.push(k); }
        let t0 = performance.now();
        for (let f = 0; f < NF; f++){ step(); tick(); await new Promise(r => requestAnimationFrame(r)); caps[f].getContext('2d').drawImage(cv, 0, 0); offs.push(off()); }
        const fps = NF/((performance.now() - t0)/1000);
        for (let f = 0; f < NF; f++){ const im = caps[f].getContext('2d', {willReadFrequently: true}).getImageData(0, 0, W, H).data, L = new Uint8Array(W*H), B = new Uint8Array(W*H); let s = 0;
          for (let i = 0, j = 0; i < L.length; i++, j += 4){ const v = (im[j]*.299 + im[j + 1]*.587 + im[j + 2]*.114) | 0; L[i] = v; s += v; B[i] = im[j + 2] > im[j] + 12 && im[j + 2] > 120 ? 1 : 0; }
          frames.push([L, B]); glob.push(s/L.length); caps[f].width = 1; }
        if (C.surf === 'hall'){ const H0 = q.hall, d = H0.L.d, [ox, oy] = offs[offs.length - 1]; roomMask = new Uint8Array(W*H);
          for (const b of H0.L.bld || []){ if (b.state !== 'built') continue; for (let y = b.y + 1; y < b.y + b.h - 1; y++) for (let x = b.x + 1; x < b.x + b.w - 1; x++){ const sx = (x - y)*16 + ox, sy = (x + y)*8 + oy;
            for (let py = sy - 30; py < sy + 16; py++) for (let px = sx - 12; px < sx + 12; px++){ if (px < 0 || py < 0 || px >= W || py >= H) continue; if (py >= sy && Math.abs(px - sx)/16 + Math.abs(py - sy - 8)/8 > 1) continue; roomMask[py*W + px] = 1; } } } }
        const {osc, pop, drift} = globalThis.__wxMeasure(frames.map(f => f[0]), offs, C.surf === 'realm' ? -1 : 1, W, H);
        let stepMax = 0, flashes = 0; for (let t = 1; t < glob.length; t++){ const s = Math.abs(glob[t] - glob[t - 1]); stepMax = Math.max(stepMax, s); if (s > 3) flashes++; }
        let rainIn = 0, rainOut = 0, inPx = 0, outPx = 0;
        if (roomMask){ const N = frames.length; for (let t = 2; t < N - 2; t++){ const [L, Bf] = frames[t], [Lp] = frames[t - 2], [Ln] = frames[t + 2];
            for (let i = 0; i < W*H; i++){ const flash = Bf[i] && L[i] > Lp[i] + 20 && L[i] > Ln[i] + 20; if (roomMask[i]){ inPx++; if (flash) rainIn++; } else { outPx++; if (flash) rainOut++; } } } }
        return {fps: +fps.toFixed(1), W, H, osc, pop, drift, step: +stepMax.toFixed(2), flashes, mean: +(glob.reduce((a, v) => a + v, 0)/glob.length).toFixed(1),
          rainIn: roomMask ? +(rainIn/Math.max(1, inPx)*1e4).toFixed(2) : null, rainOut: roomMask ? +(rainOut/Math.max(1, outPx)*1e4).toFixed(2) : null, wx: C.surf === 'run' ? (q.run.weather || {}).k : JSON.stringify(Object.assign({}, (await import('/src/sim/realm.js')).weatherAt(g), {name: undefined, slow: undefined}))}; }, {C, NF});
      await p.screenshot({path: `${OUT}/${C.name}.png`});
      results[C.name] = r; console.log(C.name.padEnd(28), JSON.stringify(r));
    } catch (e){ console.log(C.name, 'error', String(e.stack || e).split('\n').slice(0, 3).join(' | ')); results[C.name] = {error: String(e).slice(0, 200)}; } }
  // the weather's own layers alone (drawSky above ground, drawWeather and drawGroundWeather below), drawn by the game's
  // own functions on a plain ground at a steady sixty frames a second, so nothing but the weather moves: still and
  // panning (the camera's offset stepping as world.js rounds it), a clear sky turning to a storm at once (as at
  // midnight), and a storm watched for a minute for its lightning (the frame's mean brightness only)
  const LAYERS = [];
  for (const [k, sev] of [['cloud', 1], ['rain', 1], ['rain', 2], ['rain', 3], ['storm', 3], ['fog', 1]]) for (const pan of [0, 1]) for (const amb of ['rgb(196,184,164)', 'rgb(78,72,102)']) LAYERS.push({name: `layer-${k}${k === 'rain' ? sev : ''}-${pan ? 'pan' : 'still'}-${amb[4] === '1' ? 'day' : 'night'}`, kind: 'sky', k, sev, pan, amb});
  LAYERS.push({name: 'layer-switch-clear-storm', kind: 'sky', k: 'storm', sev: 3, pan: 0, amb: 'rgb(196,184,164)', trans: 1});
  LAYERS.push({name: 'layer-switch-clear-rain1', kind: 'sky', k: 'rain', sev: 1, pan: 0, amb: 'rgb(196,184,164)', trans: 1});
  LAYERS.push({name: 'layer-lightning-minute', kind: 'sky', k: 'storm', sev: 3, pan: 0, amb: 'rgb(196,184,164)', long: 3600});
  for (const k of ['fog', 'mist', 'drip', 'frost', 'ash', 'draft']) for (const pan of [0, 1]) LAYERS.push({name: `layer-under-${k}-${pan ? 'pan' : 'still'}`, kind: 'under', k, pan});
  for (const L of LAYERS){ if (process.env.PERF || ONLY && !ONLY.some(o => L.name.startsWith(o))) continue;
    try { const r = await p.evaluate(async ({L, NF}) => { const WX = await import('/src/view/weather.js'), XM = await import('/src/view/wxmix.js').catch(() => null), F0 = XM && XM.WX_TUNE.flash; if (XM && !L.long) XM.WX_TUNE.flash = 0;      // (lightning is measured by its own case; elsewhere a strike is not a flicker)
        const W = 400, H = 400, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const g = cv.getContext('2d', {willReadFrequently: true}), F = [], offs = [], glob = [], n = L.long || NF, t0 = 500 + Math.random()*100, run = {ambient: L.amb, weather: {k: L.k, strength: 1}, seed: 77, heroes: [], foes: [], d: {W: 80, H: 80}};
        for (let f = 0; f < n; f++){ const ox = 200 - (L.pan ? Math.round(f*1.5) : 0), oy = -160 - (L.pan ? Math.round(f*.5) : 0), S = (x, y) => [(x - y)*16 + ox, (x + y)*8 + oy], cells = [];
          for (let r = 0; r < 70; r++) for (let c = 0; c < 70; c++){ const [x, y] = S(c, r); if (x > -40 && x < W + 40 && y > -24 && y < H + 24) cells.push([c, r, x, y]); }
          g.fillStyle = '#5c6e44'; g.fillRect(0, 0, W, H); const now = t0 + f/60;
          if (L.kind === 'sky') WX.drawSky(g, run, L.trans && f < n/2 ? {k: 'clear', sev: 1} : {k: L.k, sev: L.sev}, cells, () => true, S, now, W, H, () => false);
          else { WX.drawGroundWeather(g, run, cells, now, () => true, S); WX.drawWeather(g, run, W, H, now, [200, 200], ox, oy, cells, () => true, S, () => true); }
          const im = g.getImageData(0, 0, W, H).data; let s = 0;
          if (L.long){ for (let j = 0; j < im.length; j += 16) s += im[j]*.299 + im[j + 1]*.587 + im[j + 2]*.114; glob.push(s/(im.length/16)); continue; }
          const Lm = new Uint8Array(W*H); for (let i = 0, j = 0; i < Lm.length; i++, j += 4){ const v = (im[j]*.299 + im[j + 1]*.587 + im[j + 2]*.114) | 0; Lm[i] = v; s += v; } F.push(Lm); offs.push([ox, oy]); glob.push(s/Lm.length); }
        let stepMax = 0, flashes = 0, lastFlash = -1e9, minGap = 1e9; for (let t = 1; t < glob.length; t++){ const d = glob[t] - glob[t - 1]; stepMax = Math.max(stepMax, Math.abs(d)); if (d > 3){ if (t - lastFlash > 10){ flashes++; if (lastFlash > 0) minGap = Math.min(minGap, (t - lastFlash)/60); } lastFlash = t; } }
        if (XM) XM.WX_TUNE.flash = F0; const m = L.long ? {osc: null, pop: null} : globalThis.__wxMeasure(F, offs, 1, W, H);
        return Object.assign(m, {step: +stepMax.toFixed(2), flashes, minGap: minGap < 1e9 ? +minGap.toFixed(1) : null, peak: +(Math.max(...glob) - Math.min(...glob)).toFixed(1), mean: +(glob.reduce((a, v) => a + v, 0)/glob.length).toFixed(1)}); }, {L, NF});
      results[L.name] = r; console.log(L.name.padEnd(30), JSON.stringify(r)); }
    catch (e){ console.log(L.name, 'error', String(e.stack || e).split('\n').slice(0, 3).join(' | ')); results[L.name] = {error: String(e).slice(0, 200)}; } }
  require('fs').writeFileSync(`${OUT}/weather94.json`, JSON.stringify({days, results}, null, 1));
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
