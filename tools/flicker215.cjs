// The anti-flicker probe (iq-m5-215, the history audit's recommendation 10 and prevention kind 8, signed off 11 Nov:
// "one stability probe: each frame, sample the player-facing strings (header, NEXT, follow card, chips) and each unit's
// facing and draw order; A to B and back to A within a second fails"). Flicker came back in many shapes (facing that
// flicked, the dungeon's clock line jumping, fog, people in town, weather, the start page's ground, the NEXT line between
// two places); each had a tool of its own. This one watches everything at once, frame by frame:
//   words     every line the HUD writes, by where it sits (the status strip, the cards, NEXT, the follow card, the chips):
//             a slot that shows A, then B (or nothing), then A again within a second
//   facing    every figure drawn: left, right, left again within a second
//   order     every two figures drawn over each other: one in front, then the other, then the first again within a second
// in a town (Greywater, a hero followed), the Guild Quarter, the realm map (the Company's and the map to browse) and a
// dungeon with a fight on, each played at the game's own pace for a while.
// Usage: node tools/flicker215.cjs [port] [seconds a scene] [scenes]   (prints "nothing flickers" when all is well)
const { chromium } = require('playwright');
const PORT = process.argv[2] || process.env.PORT || 8765, SECS = +(process.argv[3] || 14), ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const WIN = 1000, DITHER = .2;      // (DITHER: the game's own tie zone, view/world.js DEPTH_TIE)      // ms: back to what it was within this is a flicker; tiles of depth apart under which two figures' order is a hair's      // ms: back to what it was within this is a flicker
/* a slot's values over time (runs collapsed): A then B then A, the B (and the time away from A) under WIN */
function flicks(seq){ const runs = []; for (const [t, v] of seq){ const r = runs[runs.length - 1]; if (r && r.v === v) r.end = t; else runs.push({v, t, end: t}); }
  const out = []; for (let i = 0; i + 2 < runs.length; i++) if (runs[i].v === runs[i + 2].v && runs[i + 2].t - runs[i + 1].t < WIN) out.push({a: runs[i].v, b: runs[i + 1].v, at: runs[i + 1].t, ms: Math.round(runs[i + 2].t - runs[i + 1].t)});
  return out; }
const over = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true;
    let k = 0; while (!q.run && k++ < 300) q.advance(300); while (q.run && !q.run.result) q.step(200); let j = 0; while ((!q.run || q.run.result) && j++ < 600) q.advance(300); q.hud.modal = null; q.hud.showResult = null; });
  const SCENES = [
    ['a town', `const G = q.guild; G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place: 'town', party: G.company.members.slice(), readyAt: G.clock + 20*75, restUntil: G.clock + 20*75}); q.hud.open({k: 'town'}); await new Promise(r => { let n = 0; const f = () => q.townReady('town') || n++ > 600 ? r() : setTimeout(f, 100); f(); });
      await new Promise(r => setTimeout(r, 1500)); const w = [...q.townOf('town').walkers.values()].find(z => z.hero); if (w) q.hud.onFollow(w.name);`],
    ['the Guild Quarter', `q.hud.onFollow && q.hud.onFollow(null); q.hud.tabTo('hall'); await new Promise(r => setTimeout(r, 1500));`],
    ['the realm map (the Company)', `q.hud.tabTo('company'); await new Promise(r => setTimeout(r, 1200));`],
    ['the realm map (browsing)', `q.hud.tabTo('map'); await new Promise(r => setTimeout(r, 1200));`],
    ['a dungeon', `q.hud.modal = null; q.testRun({seed: 4400, site: 'palewatch'}); q.step(40); q.hud.modal = null; q.hud.toast = null; await new Promise(r => setTimeout(r, 600));`],
  ];
  const bad = []; let frames = 0;
  for (const [name, js] of SCENES){ if (ONLY && !ONLY.some(o => name.includes(o))) continue;
    const R = await p.evaluate(async ([js, secs]) => { const q = window.__iq; await (new Function('q', 'return (async () => {' + js + '})()'))(q);
      q.setSpeed(1); const FL = globalThis.__IQ_STEADY = {on: true, frames: [], s: [], u: [], max: 100000}; await new Promise(r => setTimeout(r, secs*1000)); FL.on = false; q.setSpeed(0); globalThis.__IQ_STEADY = null;
      return FL.frames.map(f => ({t: f.t, s: f.s, u: f.u, mode: f.mode, bad: !Array.isArray(f.s)})); }, [js, SECS]);
    { const nb = R.filter(f => f.bad).length; if (nb) console.log(`(${nb} frames of ${R.length} without a word list)`); }
    frames += R.length;
    // a figure is drawn more than once a frame (people lit as a whole replay themselves into a mask, view/unitlight.js): its first draw is where it sits in the order
    for (const f of R){ const seen = new Set(); f.u = (f.u || []).filter(e => !seen.has(e[0]) && seen.add(e[0])); }
    // words, by slot: the line written at a spot; a spot with nothing this frame (and something in others) reads as nothing
    const slots = new Map(); R.forEach((f, i) => { const here = new Map(); for (const e of f.s || []){ const [k, v] = e.split('\t'); here.set(k, (here.get(k) ? here.get(k) + ' | ' : '') + v); }
      for (const k of here.keys()) if (!slots.has(k)) slots.set(k, []);
      for (const [k, seq] of slots) seq.push([f.t, here.has(k) ? here.get(k) : '']); });
    if (process.env.FLKDBG) for (const [k, seq] of slots) if (flicks(seq).length){ const x0 = k.split(',')[0]; for (const [k2, s2] of slots) if (k2.split(',')[0] === x0 || Math.abs(+k2.split(',')[1] - +k.split(',')[1]) < 2){ const ch = []; let pv = null; for (const [t, v] of s2) if (v !== pv){ ch.push(Math.round(t) + ':' + v); pv = v; } console.log('FLKDBG', name, k, '|', k2, ch.slice(0, 40).join(' ; ')); } }
    for (const [k, seq] of slots){ for (const F of flicks(seq).slice(0, 2)) bad.push(`${name}: the words at ${k} went "${F.a || '(nothing)'}" to "${F.b || '(nothing)'}" and back within ${F.ms} ms`); }
    // facing, by figure
    const face = new Map(); for (const f of R) for (const [id, fc] of f.u || []){ if (!face.has(id)) face.set(id, []); face.get(id).push([f.t, fc]); }
    let nf = 0; for (const [id, seq] of face){ const F = flicks(seq); if (F.length && nf++ < 6) bad.push(`${name}: ${id} turned ${F[0].a ? 'left' : 'right'}, back, and again within ${F[0].ms} ms (${F.length} times)`); }
    // draw order, for two figures drawn over each other
    const pairs = new Map(); for (const f of R){ const L = f.u || []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++){ if (!over(L[i][2], L[j][2])) continue; const [a, b2] = [L[i][0], L[j][0]], key = String(a) < String(b2) ? a + ' / ' + b2 : b2 + ' / ' + a, v = (String(a) < String(b2)) ? 1 : 0;
        if (!pairs.has(key)) pairs.set(key, []); pairs.get(key).push([f.t, v, Math.abs((L[i][3] || 0) - (L[j][3] || 0))]); } }
    // (a swap counts when the two stayed within a hair's depth of each other all the while, DITHER: dithering in the order,
    // not one walking past the other and back)
    let no = 0; for (const [key, seq] of pairs){ const F = flicks(seq).filter(F => { const near = seq.filter(z => z[0] >= F.at - 50 && z[0] <= F.at + F.ms + 50); return near.length && near.every(z => z[2] <= DITHER); }); if (F.length && no++ < 6) bad.push(`${name}: ${key} swapped which is drawn in front and back again within ${F[0].ms} ms (${F.length} times)`); }
    console.log(`${name}: ${R.length} frames, ${slots.size} places with words, ${face.size} figures, ${pairs.size} pairs drawn over each other`); }
  for (const l of bad) console.log('FAIL ' + l);
  if (errs.length) console.log('FAIL page errors: ' + errs.slice(0, 5).join(' | '));
  console.log(bad.length || errs.length ? `${bad.length + errs.length} flickers` : `nothing flickers (${frames} frames watched)`);
  await b.close();
})();
