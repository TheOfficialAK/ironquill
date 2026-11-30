// R1 before and after on a real floor of each dungeon style (crypt, fey, frost, forge, temple, cult, timber, sewer): the
// same contract seed in two builds, every room seen and every trap shown, the camera on the floor's widest barrier (its
// gate) and then on the room holding the most whole pieces. Usage:
//   node tools/dunshots330.cjs <dir> <port> <prefix> [styles]      e.g. before on 8874, after on 8873; seeds kept in <dir>/seeds.json
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [DIR, PORT, PRE, ONLY] = [process.argv[2], process.argv[3] || '8873', process.argv[4] || 'after', process.argv[5]];
const STYLES = {crypt: {site: 'palewatch'}, fey: {site: 'hobhollow'}, frost: {site: 'rimevault'}, forge: {site: 'emberforge'}, temple: {site: 'wendel'},
  cult: {site: 'palewatch', where: {kind: 'crypt', terrain: 'ash', set: 'crypt'}}, timber: {site: 'brackley', min: 2}, sewer: {site: 'sinks', min: 2}};
fs.mkdirSync(DIR, {recursive: true}); const SF = path.join(DIR, 'seeds.json'), seeds = fs.existsSync(SF) ? JSON.parse(fs.readFileSync(SF)) : {};
(async () => { const b = await chromium.launch(), p = await b.newPage({viewport: {width: 393, height: 852}, deviceScaleFactor: 2}); p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  for (const [st, o] of Object.entries(STYLES)){ if (ONLY && !ONLY.split(',').includes(st)) continue;
    const got = await p.evaluate(async ({o, seed}) => { const q = window.__iq; q.hud.modal = null; q.guild.realm.trip = null; const wait = ms => new Promise(r => setTimeout(r, ms));
      const lineOf = (d, P) => { const cells = (P.cells || []).filter(i => d.tiles[i] === 6 || d.tiles[i] === (d.T || {}).SEAL); return cells; };
      const DG = await import('/src/sim/dungeon.js'), T = DG.T; let best = null, MIN = o.min || 3;
      for (const s of seed ? [seed] : Array.from({length: 24}, (_, k) => 1307 + k*97)){ q.testRun(Object.assign({seed: s, site: o.site, weather: null, pzAvoid: []}, o.where ? {where: o.where} : {}));
        const d = q.run.d; let wide = null; for (const P of d.puzzles || []){ const c = (P.cells || []).filter(i => d.tiles[i] === T.SEAL); if (c.length >= MIN && /^(runes|seal|slab|iron|bars|grate|face)$/.test(P.look) && (!wide || c.length > wide.length)) wide = c; }
        if (wide && (!best || wide.length > best.n)){ best = {seed: s, n: wide.length}; if (seed || wide.length >= 4) break; } }
      if (!best) return null; q.testRun(Object.assign({seed: best.seed, site: o.site, weather: null, pzAvoid: []}, o.where ? {where: o.where} : {}));
      const run = q.run, d = run.d; for (let k = 0; k < 40; k++) q.step(4); run.explored.fill(1); for (const t of d.traps || []) t.seen = true;
      let wide = null; for (const P of d.puzzles || []){ const c = (P.cells || []).filter(i => d.tiles[i] === T.SEAL); if (c.length >= MIN && /^(runes|seal|slab|iron|bars|grate|face)$/.test(P.look) && (!wide || c.length > wide.length)) wide = c; }
      const cx = wide.reduce((s, i) => s + i % d.W, 0)/wide.length + .5, cy = wide.reduce((s, i) => s + ((i / d.W) | 0), 0)/wide.length + .5;
      const by = {}; for (const P of d.props || []) if (P.big){ const r = d.roomOf ? d.roomOf[Math.floor(P.y)*d.W + Math.floor(P.x)] : -1; by[r] = (by[r] || 0) + (P.bw || 1)*(P.bh || 1); }
      let rid = Object.keys(by).filter(k => k >= 0).sort((a, b) => by[b] - by[a])[0]; if (rid == null){ const cnt = {}; for (const P of d.props || []) if (/sarc|altar|bookcase|forge|statue|throne/.test(P.type)){ const r = d.roomOf[Math.floor(P.y)*d.W + Math.floor(P.x)]; cnt[r] = (cnt[r] || 0) + 1; } rid = Object.keys(cnt).filter(k => k >= 0).sort((a, b) => cnt[b] - cnt[a])[0]; }
      window.__shot = {gate: [cx, cy], room: rid != null && d.rooms[rid] ? [d.rooms[rid].cx, d.rooms[rid].cy] : [cx, cy], seed: best.seed, n: wide.length};
      q.hud.banner = null; q.setSpeed(0); return window.__shot; }, {o, seed: seeds[st]});
    if (!got){ console.log(st, 'no floor with a wide barrier'); continue; } seeds[st] = got.seed;
    for (const which of ['gate', 'room']){ await p.evaluate(async ({at}) => { const q = window.__iq; q.run.cam = at.slice(); q.view.cam = null; for (const [k, h] of q.run.heroes.entries()){ h.x = at[0] + 2.5 + (k % 2)*.8; h.y = at[1] + 3.2 + (k >> 1)*.8; } q.zoom(1.6, 'run'); await new Promise(r => setTimeout(r, 2200)); }, {at: got[which]});
      await p.screenshot({path: path.join(DIR, `${st}-${which}-${PRE}.png`)}); }
    console.log(st, 'seed', got.seed, 'gate cells', got.n); }
  fs.writeFileSync(SF, JSON.stringify(seeds, null, 1)); await b.close(); })();
