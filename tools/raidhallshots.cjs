// RAID-HALL's shots (1 Dec): a scouted raid on our Guild Quarter and on two rival halls, played until the raiders are in
// the great hall, then held there: the fight among the tables and pillars, and the last stand at the treasure door.
// Usage: node tools/raidhallshots.cjs <dir> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/raidhall', PORT = process.argv[3] || process.env.PORT || '8765';
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000});
  const plan = await p.evaluate(async () => { const q = window.__iq, g = q.guild, IT = await import('/src/sim/items.js'), RG = await import('/src/sim/rng.js'), Wb = await import('/src/sim/warband.js'), r = RG.rng(3), kit = (c, lv) => IT.starterKit(r, c, lv);
    g.realm.seatAsk = null; g.realm.welcomed = true; g.realm.rank = 'B';
    const names = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Sela', 'Tor', 'Ilsa', 'Garr'], cls = ['knight', 'ranger', 'mage', 'berserker', 'cleric', 'paladin', 'rogue', 'bard'];
    const inputs = {seed: 4242, level: 30, rank: 'B', rooms: {vault: 3, barracks: 3, yard: 3, tavern: 3, archive: 3, trophy: 3, chapel: 3, infirmary: 3, forge: 3, armoury: 3, maproom: 2}, vt: 3, scouted: true, wardens: [{name: 'Gareth', cls: 'knight', lv: 28, post: 'gate', room: 'gate', role: 'warden', k: .6}],
      defenders: names.map((n, i) => ({name: n, cls: cls[i], lv: 30, acumen: .7, post: i ? 'home' : 'guard', room: 'great', gear: kit(cls[i], 30)})),
      raiders: ['knight', 'berserker', 'mage', 'ranger', 'cleric', 'rogue', 'knight', 'paladin', 'berserker', 'warlock'].map(cl => ({cls: cl, lv: 40})), rival: {name: 'The Iron Pact', cols: ['#a02020', '#e0c040']}};
    const R = g.realm.raids || (g.realm.raids = {}); R.replays = (R.replays || []).concat([{at: 777000, day: 1, name: 'The Iron Pact', cols: inputs.rival.cols, won: false, inputs}]);
    const W = Wb.fixWar(g), out = [{k: 'ours', at: 777000}];
    for (const z of g.realm.rivals.list.filter(z => z.alive && z.heroes.length >= 4).slice(0, 2)){ const at = 880000 + out.length*1000; const I = Wb.raidInputs(g, z, {names: Object.keys(g.heroes).slice(0, 4)}, at); I.raiders = I.raiders.concat(I.raiders).map((x, k) => Object.assign({}, x, {name: (x.name || 'r') + (k >= 4 ? ' ' + k : ''), lv: Math.max(x.lv || 1, 30)})); I.defenders = I.defenders.concat(I.defenders, I.defenders).map((x, k) => Object.assign({}, x, {name: x.name + ' ' + k, lv: Math.max(x.lv || 1, 34), post: 'home', room: ['great', 'great', 'vault', 'tavern'][k % 4]})); W.replays.push({at, day: 1, name: z.name, cols: z.banner.cols, won: false, inputs: I});      /* (a strong warband for the shot, so the fight reaches the great hall) */ out.push({k: 'rival', at, name: z.name}); }
    return out; });
  for (const [i, P] of plan.entries()){
    await p.evaluate(P => { const q = window.__iq; q.hud.modal = null; if (P.k === 'ours') q.hud.onWatchRaid(P.at); else q.hud.onWatchWar(P.at, false); q.setSpeed && q.setSpeed(4); }, P);
    let state = null; for (let k = 0; k < 1200; k++){ await p.waitForTimeout(150); state = await p.evaluate(rival => { const r = window.__iq.raidRun; if (!r || !r.raid) return null; const G = r.d.rooms.find(q => q.id === 'great'), inR = u => u.alive && u.x >= G.x && u.x < G.x + G.w && u.y >= G.y && u.y < G.y + G.h, F = (rival ? r.heroes : r.foes).filter(inR), H = (rival ? r.foes : r.heroes).filter(inR),      /* (raiding a rival, the Company are the raiders) */ near = F.filter(f => H.some(h => Math.hypot(h.x - f.x, h.y - f.y) < 3)).length; return {hall: F.length >= 3 && H.length >= 2 && near >= 2, inG: F.length, defs: H.length, near, at: F.concat(H).reduce((a, u) => [a[0] + u.x/(F.length + H.length), a[1] + u.y/(F.length + H.length)], [0, 0]), done: !!r.result}; }, P.k === 'rival'); if (state && (state.hall || state.done)) break; }
    await p.evaluate(() => { const q = window.__iq; q.setSpeed && q.setSpeed(0); });
    const pt = state && state.hall ? state.at : await p.evaluate(() => { const r = window.__iq.raidRun, G = r.d.rooms.find(q => q.id === 'great'); return [G.x + G.w/2, G.y + G.h/2]; });
    await p.evaluate(pt => { const q = window.__iq; q.raidCam.follow = null; q.raidCam.free = pt.slice(); q.zoom(1.5, 'hall'); }, pt); await p.waitForTimeout(5000);
    await p.screenshot({path: `${OUT}/raid${i}_${P.k}_hall.png`}); console.log(`raid ${i}: ${P.k} ${P.name || ''} ${JSON.stringify(state)}`);
  }
  console.log(errs.length ? 'page errors: ' + errs.slice(0, 3).join(' | ') : 'no page errors');
  await b.close();
})();
