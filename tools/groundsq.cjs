// Ground never square (GROUND-NOSQ, R8; the user, 1 Dec: "for the ground/floor we should never see square-ish visuals"):
// the painted ground of the Guild Quarter, a town, a northern rival's hall in snow and a dungeon rendered chunk by chunk
// (view/ground.js groundChunk) and read: across every pair of neighbouring pixels, the colour's jump where the pair
// crosses a cell's edge against where it does not. Ground painted from world position jumps alike either way; ground laid
// cell by cell (square patches, a checker) jumps far more on the cells' edges. Prints one JSON line per surface.
// Usage: PORT=<port> node tools/groundsq.cjs [port]
const { chromium } = require('./police/fixedguild.cjs');
const PORT = process.argv[2] || process.env.PORT || '8765';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({deviceScaleFactor: 1}); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000});
  const res = await p.evaluate(async () => {
    const G = await import('/src/view/ground.js'), M = await import('/tools/groundsqmetric.mjs'), q = window.__iq, g = q.guild, out = [];
    const read = (name, d) => { if (!d) return out.push({name, missing: true});
      const CH = 24, stats = [];
      for (const [fc, fr] of [[.35, .35], [.5, .5], [.62, .45]]){ const c0 = Math.max(0, Math.floor(d.W*fc) - 12), r0 = Math.max(0, Math.floor(d.H*fr) - 12), [u0, v0, u1, v1] = G.chunkBox(c0, r0, CH);
        let cv = null; for (let k = 0; k < 400 && !cv; k++) cv = G.groundChunk(d, c0, r0, CH, u0, v0, u1 - u0, v1 - v0, 'nosq' + k, performance.now() + 2000);
        if (!cv) continue; const im = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height);
        stats.push(M.cellEdgeRatio(im.data, cv.width, cv.height, u0, v0, (c, r) => c >= c0 && r >= r0 && c < Math.min(d.W, c0 + CH) && r < Math.min(d.H, r0 + CH) && d.tiles[r*d.W + c] === 1)); }
      const good = stats.filter(s => s.n > 2000); out.push({name, ratio: good.length ? Math.max(...good.map(s => s.ratio)) : null, chunks: good.length}); };
    // the Quarter
    // a town
    const T = q.townOf('greywater'); read('town', T && T.L && T.L.d);
    // a northern rival's hall in snow
    const RH = await import('/src/sim/rivalhall.js'), HG = await import('/src/sim/hallgrid.js'), VR = await import('/src/view/rivalhall.js');
    const look = RH.hallLook({id: 77, name: 'The Rime Oath', ways: 'glory', home: 'hoarfast', country: 'hoarfast', banner: {cols: ['#334455', '#ccbb88']}}, 5);
    look.country = 'hoarfast'; look.ground = 'snow'; read('quarter', HG.buildHall(g).d);
    const L = HG.buildHall(g, {look}); const run = {d: L.d, raid: {away: true}}; L.d.look = look; try { VR.dressRival(run, g); } catch (e) {}
    const snow = await import('/src/view/snowlie.js'); G.setGroundSnow(L.d, snow.snowNow(L.d, null, true)); read('rival-snow', L.d);
    // a dungeon
    q.testRun({grade: 3}); read('dungeon', q.run && q.run.d);
    return out; });
  for (const r of res) console.log(JSON.stringify(r));
  if (errs.length) console.log(JSON.stringify({errors: errs.slice(0, 3)}));
  await b.close();
})();
