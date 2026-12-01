// iq-m5-276, phone-sized: other guilds' halls side by side, to see that each is its own (the user, 13 Nov: "ensure
// everything is designed so it's unique and detailed across all assets, the way locations are furnished"). For each of a
// few rivals of different countries and ways (sim/rivalhall.js hallLook), a raid on its hall is set up as a replay and
// watched paused at its start: the grounds from the gate, the great hall's head, a room or two, its yard and its wall.
// Usage: node tools/rivalhalls276.cjs <outdir> [port] [n]      (NORTH=1: the north's two guilds' halls, R8 N-RIV)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/halls276', PORT = process.argv[3] || process.env.PORT || '8793', N = +(process.argv[4] || 4);
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('page error', e.message); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  const halls = await p.evaluate(async ([N, NORTH]) => { const q = window.__iq, g = q.guild, Wb = await import('/src/sim/warband.js'), RH = await import('/src/sim/rivalhall.js');
    g.realm.seatAsk = null; g.realm.welcomed = true; g.realm.rank = 'C'; const W = Wb.fixWar(g), seen = new Set(), out = [];
    // rivals of different countries and ways first
    if (NORTH){ const NR = await import('/src/sim/northrivals.js'); NR.northRivals(g); }
    const L = g.realm.rivals.list.filter(z => z.alive && z.heroes.length >= 4 && (!NORTH || z.northKey)).map(z => ({z, L: RH.hallLook(z, g.realm.seed)}));
    for (const pass of [0, 1]) for (const e of L){ if (out.length >= N) break; const k = e.L.country + e.L.ways; if (pass === 0 && (seen.has(e.L.country) || seen.has(e.L.ways))) continue; if (out.some(o => o.id === e.z.id)) continue; seen.add(e.L.country); seen.add(e.L.ways);
      const at = 900000 + out.length*10000; W.replays.push({at, day: 1, name: e.z.name, cols: e.z.banner.cols, won: false, inputs: Wb.raidInputs(g, e.z, {names: Object.keys(g.heroes).slice(0, 4)}, at)});
      out.push({id: e.z.id, name: e.z.name, at, country: e.L.country, ways: e.L.ways, fence: e.L.fence, tables: e.L.tables, line: RH.lookLine(e.L)}); }
    W.replays = W.replays.slice(-N); return out; }, [N, !!process.env.NORTH]);
  for (const [i, H] of halls.entries()){
    console.log(`hall ${i}: ${H.name}: ${H.country}, ${H.ways}, ${H.fence}, ${H.tables}. ${H.line}`);
    await p.evaluate(at => { const q = window.__iq; q.setSpeed && q.setSpeed(0); q.hud.modal = null; q.hud.onWatchWar(at, false); }, H.at);
    await p.waitForTimeout(2500);
    const rooms = await p.evaluate(() => { const r = window.__iq.raidRun; if (!r) return null; const R = r.d.rooms; const by = id => { const x = (R || []).find(q => q.id === id) || null; return x ? [x.x + x.w/2, x.y + x.h/2] : null; };
      return {great: by('great'), gate: r.d.raid.entry, yard: by('orchard') || by('garden'), tavern: by('tavern'), trophy: by('trophy'), W: r.d.W, H: r.d.H}; });
    if (!rooms){ console.log('no raid run'); continue; }
    const shots = [['wide', [rooms.great[0], rooms.great[1] + 8], .55], ['great', rooms.great, 1.4], ['gate', [rooms.gate[0], rooms.gate[1] - 9], 1.1], ['room', rooms.tavern || rooms.trophy, 1.5], ['yard', rooms.yard, 1.2], ['walls', [rooms.great[0] + 4, rooms.great[1] + 10], .65]];
    for (const [n, pt, z] of shots){ if (!pt) continue; await p.evaluate(([pt, z]) => { const q = window.__iq; q.raidCam.follow = null; q.raidCam.free = pt.slice(); q.zoom(z, 'hall'); }, [pt, z]); await p.waitForTimeout(+(process.env.SETTLE || 1600));
      await p.screenshot({path: `${OUT}/hall${i}_${n}.png`}); }
  }
  console.log(errs.length ? `${errs.length} page errors` : 'no page errors');
  await b.close();
})();
