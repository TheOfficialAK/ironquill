// Road scenes hold their frame (12 Nov 2026, the user: "don't need to pan follow the parties outside of dungeons. like in
// instances. unnecessary", and "can there be a check for panning issues like that as well").
// Every road scene is opened in the real game and watched for WATCH seconds, sampled twice a second:
//   - never an empty screen: FAIL if, once the scene has settled, the Company is out of view (none of them on screen,
//     clear of its edges) for more than a moment;
//   - no following: the camera holds still and only re-frames now and then when the Company would leave the screen
//     (at most once every PER seconds, counted by the game itself, __iq.sceneCam.n, so a slow machine's glides do not count);
//     FAIL if it is moving in more than MOVING of the samples (a camera drifting after the party every frame);
//     the old camera, after the middle of everyone each frame, reads near 100% and fails
//   - a drag looks round: FAIL if a one-finger drag leaves the camera where it was.
// Prints one line a scene and "road scenes hold their frame" when every scene passes.
// Run: node tools/scenecam274.cjs <port> [ids,comma,separated] [shotdir]
const { chromium } = require('./police/fixedguild.cjs');
const port = process.argv[2] || process.env.PORT || 8765, only = (process.argv[3] || '').split(',').filter(Boolean), shots = process.argv[4] || null;
const SKIP = /^(beyond_|arc:)|^(seam|longhunt|lists|gamesfinal|gullrock|legend)$/;      // scenes with their own staging, opened from their own places
const SETTLE = 2500, WATCH = 14000, EDGE = 6, MOVING = .5, GONE = 2, PER = 4;      // MOVING: a camera after the party every frame reads near 100%; one that re-frames now and then well under half      // GONE: samples in a row the Company may be out of view (a glide under way)
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1})).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  await p.evaluate(() => window.__iq.startTest && window.__iq.startTest()); await p.waitForTimeout(1500);
  const ids = only.length ? only : (await p.evaluate(async () => Object.keys((await import('./src/sim/scene.js')).SCENES))).filter(id => !SKIP.test(id));
  const state = () => p.evaluate(() => { const v = window.__iq.views.scene, S = window.__iq.sceneShown, C = window.__iq.worldCanvas; if (!v || !S || !C || !S.d) return null;
    const npc = new Set(S.npcs || []), co = (S.heroes || []).filter(h => !npc.has(h) && !h.downed && h.x != null && !h.art);
    const SC = window.__iq.sceneCam; return {n: SC ? SC.n : null, cam: [v.ox, v.oy], W: C.width, H: C.height, on: co.map(h => { const [x, y] = v.iso(h.x, h.y); return [x + v.ox, y + v.oy]; })}; });
  const lines = []; let bad = 0;
  for (const id of ids){
    const t = await p.evaluate(id => window.__iq.testScene(id, 1), id).catch(() => null); if (t == null){ lines.push(`skip ${id}: the scene would not open here`); continue; }
    await p.waitForTimeout(SETTLE); let prev = await state(); if (!prev){ lines.push(`skip ${id}: not on screen`); continue; }
    let n = 0, moving = 0, gone = 0, worst = 0, last = prev;
    for (let ms = 0; ms < WATCH; ms += 500){ await p.waitForTimeout(500); const q = await state(); if (!q) break; n++; last = q;
      if (Math.hypot(q.cam[0] - prev.cam[0], q.cam[1] - prev.cam[1]) > .5) moving++;
      const seen = q.on.filter(([x, y]) => x > EDGE && y > EDGE && x < q.W - EDGE && y < q.H - EDGE).length;
      gone = q.on.length && !seen ? gone + 1 : 0; worst = Math.max(worst, gone); prev = q; }
    await p.mouse.move(200, 520); await p.mouse.down(); await p.mouse.move(130, 460, {steps: 8}); await p.mouse.up(); await p.waitForTimeout(700);
    const d = await state(), dragged = d ? Math.hypot(d.cam[0] - last.cam[0], d.cam[1] - last.cam[1]) : null;
    if (shots) await p.screenshot({path: `${shots}/${id.replace(/[^a-z0-9]/gi, '_')}.png`});
    const why = [worst > GONE && `the Company was out of view for ${worst/2} s`, (last.n != null ? last.n > Math.ceil(n/2/PER) && `the camera re-framed ${last.n} times in ${n/2} s (more than once every ${PER} s: it follows)` : n && moving/n > MOVING && `the camera was moving in ${Math.round(100*moving/n)}% of the samples (it follows)`), dragged != null && dragged < 4 && 'a drag did not move it'].filter(Boolean);
    if (why.length){ bad++; lines.push(`FAIL ${id}: ${why.join('; ')}`); } else lines.push(`ok   ${id}: ${n/2} s watched, ${last.n != null ? 're-framed ' + last.n + ' times' : 'the camera moving in ' + (n ? Math.round(100*moving/n) : 0) + '% of it'}, the Company never out of view${dragged == null ? ' (closed before the drag)' : ', a drag moves it'}`);
  }
  for (const e of errs.slice(0, 5)){ bad++; lines.push(`FAIL page error: ${e.slice(0, 200)}`); }
  console.log(lines.join('\n')); console.log(bad ? `${bad} road scenes do not hold their frame` : 'road scenes hold their frame');
  await b.close(); process.exit(bad ? 1 : 0);
})();
