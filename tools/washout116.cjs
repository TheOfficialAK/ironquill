// Never a white-out (iq-m5-116; found by the others110 helper: "during heavy dungeon fights a bright orange or white wash
// sometimes covers the whole screen"). Plays real contracts in the browser with an over-levelled party (the most skills
// and effects at once), samples the canvas every 150 ms while a fight is on, and fails a frame whose mean
// brightness jumps past WASH.jump above the floor's own quiet level, or past WASH.abs outright. Needs the local server.
// Usage: PORT=8765 node tools/washout116.cjs [outdir] [contracts=3]   (prints "no white-out" when every frame held)
const { chromium } = require('./police/fixedguild.cjs');
const fs = require('fs');
const WASH = {jump: 38, abs: 150};
const out = process.argv[2] || null, N = +(process.argv[3] || 4), PORT = process.env.PORT || 8765;
(async () => {
  if (out) fs.mkdirSync(out, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1}), p = await c.newPage();
  /* seeded (iq-m5-213, honest checks): a fresh guild seeds its realm from the clock, so the page's clock starts at a fixed
     moment and moves in whole minutes, and Math.random runs on a fixed stream: the same fights every run */
  await c.addInitScript(() => { const real = Date.now, t0 = real(), base = 1.7e12; Date.now = () => base + Math.floor((real() - t0)/60000)*60000;
    let a = 4100; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1200); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq, null, {timeout: 180000}); await p.waitForTimeout(1200);
  let bad = 0, worst = 0, frames = 0;
  const look = () => p.evaluate(() => { const q = window.__iq, r = q.run; if (!r || r.result) return null; const cv = document.querySelector('canvas'), g = cv.getContext('2d'), w = cv.width, h = cv.height, y0 = Math.round(h*.16), y1 = Math.round(h*.78);
        const d = g.getImageData(0, y0, w, y1 - y0).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 4*37){ s += .3*d[i] + .59*d[i + 1] + .11*d[i + 2]; n++; } return {mean: s/n, fight: !!r.inFight, live: r.foes.filter(f => f.alive && f.aware).length}; });
  for (let k = 0; k < N; k++){
    const site = ['millers', 'palewatch', 'orra'][k % 3];
    await p.evaluate(async ({site, k}) => { const q = window.__iq; q.setSpeed(0); let n = 0; while (!q.run && n++ < 300) q.advance(300); if (q.run) q.step(40000); q.hud.modal = null; q.hud.catchUp = null;
      for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.lv = 30; }
      q.testRun(Object.assign({seed: 4100 + k*97, site}, k % 2 ? {} : {meet: {who: 'hunter', id: null, name: 'Corvin Ash', cols: null, n: 3, cls: ['ranger', 'rogue', 'mage'], lv: 30, siteLv: 30, temper: k % 4 ? 'friendly' : 'cutthroat', kind: k % 4 ? 'help' : 'turn', head: .1, brawl: false, pace: 1, uid: 7}})); q.hud.modal = null; /* (every other one with others at work on the floor, their torch lit: iq-m5-122) */ q.zoom(1.4, 'run'); }, {site, k});
    /* the quiet floor read once the dungeon has come up out of the dark and is painted whole, time held, so every fight is judged against the room as it is */
    await p.waitForFunction(() => window.__iq.hud.anim.mode >= 1); let base = -9; for (let n = 0, same = 0; n < 80 && same < 6; n++){ await p.waitForTimeout(250); const b = (await look()).mean; same = Math.abs(b - base) < .7 ? same + 1 : 0; base = b; }      /* (and its walls and floor all painted: the picture holds) */ await p.evaluate(() => window.__iq.setSpeed(2));
    for (let t = 0; t < 400; t++){ await p.waitForTimeout(150);
      const s = await look();
      if (!s) break; frames++;
      if (!s.fight){ base = base == null ? s.mean : Math.min(base*.9 + s.mean*.1, Math.max(base, s.mean)); continue; }
      const jump = base == null ? 0 : s.mean - base; worst = Math.max(worst, jump);
      if (jump > WASH.jump || s.mean > WASH.abs){ bad++; if (out && bad <= 4) await p.screenshot({path: `${out}/wash-${k}-${t}.png`}); console.log(`contract ${k} (${site}): a frame at ${s.mean.toFixed(0)} mean brightness, ${jump.toFixed(0)} over the quiet ${base == null ? '?' : base.toFixed(0)}, ${s.live} foes awake`); } }
    await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); });
  }
  console.log(`${frames} frames watched; the worst jump over the quiet floor ${worst.toFixed(0)} (at most ${WASH.jump})`); console.log(bad ? `WHITE-OUT: ${bad} frames` : 'no white-out');
  await b.close(); process.exit(bad ? 1 : 0);
})();
