// Flicker in towns, watched frame by frame in the browser (iq-m5-083, the user, 3 Nov: "Characters seem to be glitchy and
// flicker when in town amongst others when trying to walk past or when standing next to others"). The world view records
// every person it draws in a town, each frame (view/world.js, globalThis.__IQ_FLICK): the order drawn, the facing, the
// pose and front/back, and where on the screen. Counted over a few seconds of play in each spot:
//   order: two people overlapping on screen whose order flips and flips back within half a second;
//   facing: a facing turned and turned back within 0.6 s; view: front and back the same;
//   pose: the pose's kind (walk, idle, sit, at work...) changed and changed back within 0.35 s;
//   jitter: a person's step on the screen reversing (a pixel this way, then that) while standing or walking.
// Each as events a person-minute. Also writes a strip of frames of the busiest spot (STRIP=1).
// Usage: node tools/flicker83.cjs [port] [spots] [secs] [outdir]   spots: square,highmoor,tavern (default all)
const { chromium } = require('playwright');
const PORT = process.argv[2] || process.env.PORT || '8765', SPOTS = (process.argv[3] || 'square,highmoor,tavern').split(','), SECS = +(process.argv[4] || 14), OUT = process.argv[5] || null;
if (OUT) require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const stay = (place, hour) => p.evaluate(async ([place, hour]) => { const q = window.__iq, G = q.guild, DAY = 1800, wait = ms => new Promise(r => setTimeout(r, ms));
    q.setSpeed(1); q.hud.modal = null; G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place, party: Object.keys(G.heroes).slice(0, 4), carry: [], arrived: G.clock, readyAt: G.clock + 20*DAY});
    for (const h of Object.values(G.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
    const day = Math.floor(G.clock/DAY) + 1; G.clock = day*DAY + (hour - 1.05)*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY);
    q.advance(80);      // (an hour of the life engine, so the Company has something to do here)
    q.hud.open({k: 'town', place}); q.zoom(1.6, 'town');
    for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250); return q.town.place; }, [place, hour]);
  const measure = (secs, setup) => p.evaluate(async ([secs, setup]) => { const q = window.__iq, t = q.town, wait = ms => new Promise(r => setTimeout(r, ms));
    if (setup === 'tavern'){ const B = (t.bySvc.tavern || t.bySvc.inn || [])[0]; const idx = t.closed.indexOf(B); t.cam = [B.x + B.w/2, B.y + B.h/2]; q.zoom(2.6, 'town'); t.openFor = () => new Set([idx]); }
    else if (setup === 'square'){ t.cam = t.L.square.slice(); q.zoom(1.6, 'town'); }
    await wait(4000);
    const FL = globalThis.__IQ_FLICK = {frames: [], max: 100000}; await wait(secs*1000); globalThis.__IQ_FLICK = null;
    const F = FL.frames, cat = s => !s ? 'none' : /^(walk|run)/.test(s) ? 'move' : s.replace(/\d+$/, '').replace(/^a.*/, 'atk');
    const per = new Map(); for (const f of F){ f.u.forEach((u, i) => { u.i = i; let L = per.get(u.id); if (!L) per.set(u.id, L = []); L.push([f.t, u]); }); }
    let fac = 0, view = 0, pose = 0, jit = 0, facAll = 0, poseAll = 0, personSec = 0; const who = {};
    const note = (id, k) => { const w = who[id] || (who[id] = {fac: 0, pose: 0, view: 0, jit: 0, order: 0}); w[k]++; };
    for (const [id, L] of per){ personSec += L.length/60;
      const flips = (get, win, k) => { let n = 0, all = 0; const ch = []; for (let i = 1; i < L.length; i++) if (get(L[i][1]) !== get(L[i - 1][1]) && L[i][0] - L[i - 1][0] < .1) ch.push([L[i][0], get(L[i - 1][1]), get(L[i][1])]);
        all = ch.length; for (let i = 1; i < ch.length; i++) if (ch[i][0] - ch[i - 1][0] < win && ch[i][2] === ch[i - 1][1]){ n++; note(id, k); } return [n, all]; };
      let r = flips(u => u.fc, .6, 'fac'); fac += r[0]; facAll += r[1];
      r = flips(u => u.view, .6, 'view'); view += r[0];
      r = flips(u => cat(u.pose), .35, 'pose'); pose += r[0]; poseAll += r[1];
      let last = null; for (let i = 1; i < L.length; i++){ if (L[i][0] - L[i - 1][0] > .1){ last = null; continue; } const dx = L[i][1].x - L[i - 1][1].x, dy = L[i][1].y - L[i - 1][1].y; if (!dx && !dy) continue;
        if (last && dx*last[0] + dy*last[1] < 0 && Math.abs(dx) + Math.abs(dy) <= 2){ jit++; note(id, 'jit'); } last = [dx, dy]; } }
    // order: pairs overlapping on the screen, their order flipping back within half a second
    const ord = new Map(); let order = 0, orderAll = 0;
    for (const f of F){ const U = f.u; for (let a = 0; a < U.length; a++) for (let b2 = a + 1; b2 < U.length; b2++){ const A = U[a], B = U[b2]; if (Math.abs(A.x - B.x) > 13 || Math.abs(A.y - B.y) > 26) continue;
      const key = A.id < B.id ? A.id + '|' + B.id : B.id + '|' + A.id, s = (A.id < B.id) === (A.i < B.i) ? 1 : -1; let o = ord.get(key);
      if (!o){ ord.set(key, {s, t: f.t, ch: []}); continue; } if (f.t - o.t > .1){ o.s = s; o.t = f.t; o.ch.length = 0; continue; }
      if (s !== o.s){ orderAll++; o.ch.push(f.t); if (o.ch.length >= 2 && f.t - o.ch[o.ch.length - 2] < .5){ order++; const [x, y] = key.split('|'); note(x, 'order'); note(y, 'order'); } o.s = s; } o.t = f.t; } }
    const pm = v => +(v/(personSec/60 || 1)).toFixed(2), worst = Object.entries(who).map(([id, w]) => [id, w.fac + w.pose + w.view + w.jit + w.order, w]).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const DK = globalThis.__DBG, dId = DK && (per.get(DK) ? DK : (Object.entries(who).sort((a, b) => (b[1][DK] || 0) - (a[1][DK] || 0))[0] || [])[0]);
    const dbg = dId && per.get(dId) ? per.get(dId).slice(0, 90).map(([t, u]) => [+t.toFixed(3), u.x, u.y, u.fc, u.pose, u.i, u.k, u.work, u.view]) : null;
    return {dbg, frames: F.length, people: per.size, personMin: +(personSec/60).toFixed(1), perPersonMin: {order: pm(order), facing: pm(fac), view: pm(view), pose: pm(pose), jitter: pm(jit)}, all: {orderChanges: orderAll, facingChanges: facAll, poseChanges: poseAll}, worst}; }, [secs, setup]);
  if (process.env.DBG) await p.evaluate(d => { globalThis.__DBG = d; }, process.env.DBG);
  for (const spot of SPOTS){
    const [place, hour, setup] = spot === 'square' ? ['town', 11, 'square'] : spot === 'highmoor' ? ['highmoor', 12, 'square'] : spot === 'tavern' ? ['town', 21.5, 'tavern'] : [spot, 12, 'square'];
    await stay(place, hour); const r = await measure(SECS, setup); console.log(spot.padEnd(10), JSON.stringify(r));
    if (OUT && process.env.STRIP){ for (let i = 0; i < 8; i++){ await p.screenshot({path: `${OUT}/${spot}_${String(i).padStart(2, '0')}.png`, clip: {x: 101, y: 287, width: 200, height: 300}}); await p.waitForTimeout(66); } } }
  if (errs.length) console.log('errors:', [...new Set(errs)].slice(0, 8).join('\n'));
  await b.close();
})();
