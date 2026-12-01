// R10 U7: the Unending's families and wardens in a real floor fight (as tools/bossshots7.cjs): a tower floor built as
// sim/epic.js epicDeepOpts builds it (the band's roster and its warden's own form), the party walked up to the warden, the
// camera between the warden and the nearest of its band's family, at 1x and 2x, phone size.
// Usage: node tools/shotsR10tower.cjs <dir> [port] [way:floor,...]      (default spire:70,roots:90)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [DIR, PORT, LIST] = [process.argv[2], process.argv[3] || '8873', process.argv[4] || 'spire:70,roots:90'];
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  await p.evaluate(() => { const q = window.__iq; if (q.startTest) q.startTest(); q.guild.realm.welcomed = true; });
  for (const it of LIST.split(',')){ const [way, n] = it.split(':');
    const ok = await p.evaluate(async ([way, n]) => { const q = window.__iq, C = await import('/src/sim/climb.js'), M = await import('/src/sim/monsters.js'), R = await import('/src/sim/realm.js');
      q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
      const S = C.climbStages(way, +n, +n).find(s => s.k === 'master'), seed = 4711, grade = Math.min(8, S.grade);
      const site = {id: 'shot:' + way + n, grade, kind: 'mine', terrain: 'peaks', fams: S.fams, set: S.set};
      let final = M.bossSpec(Object.assign({}, site, {family: S.boss.fam, fams: [S.boss.fam].concat(S.fams)})); final = Object.assign({}, final, {name: S.boss.name}, S.boss.art ? {layers: [S.boss.art], size: S.boss.size} : S.boss.mirror ? {mirror: true, size: 1} : {});
      const run = q.testRun({seed, site: 'palewatch', grade, floors: 1, weather: null, pzAvoid: [], monsters: M.epicRoster(S.fams, grade, seed), bosses: {final, lts: []}, finalBoss: 'boss', deathmark: true, where: {kind: 'mine', set: S.set, terrain: 'peaks', band: S.band}});
      q.setSpeed(0); const B = run.foes.find(f => f.boss || f.kit); if (!B) return null;
      const pool = run.foes.filter(f => f !== B && f.alive !== false && f.m && S.fams.includes(f.m.fam)), own = pool.filter(f => (M.FAMILIES[f.m.fam] || {}).tower), fam = (own.length ? own : pool).sort((a, b) => Math.hypot(a.x - B.x, a.y - B.y) - Math.hypot(b.x - B.x, b.y - B.y))[0];
      if (fam){ fam.x = B.x - 2.2; fam.y = B.y + 1.4; } run.arena = run.arena || true;
      for (const f of run.foes) if (Math.hypot(f.x - B.x, f.y - B.y) < 8){ f.aware = true; f.dormant = false; }
      for (const [k, h] of run.heroes.entries()){ h.x = B.x - 3.5 - (k % 2); h.y = B.y + 2.5 + (k >> 1); } for (let k = 0; k < 3; k++) q.step(1); q.setSpeed(0);
      return [B.name, B.layers && B.layers[0], fam ? fam.name : '-', fam && fam.layers ? fam.layers[0] : '-', B.x, B.y, fam ? fam.x : B.x, fam ? fam.y : B.y]; }, [way, n]);
    if (!ok){ console.log(it, 'no warden'); continue; } console.log(it, ok.slice(0, 4).join(' / '));
    for (const z of [1, 2]){ await p.evaluate(([z, at]) => { const q = window.__iq, run = q.run; q.zoom(z); if (run.explored) run.explored.fill(1); run.cam = at; }, [z, [(ok[4]*2 + ok[6])/3, (ok[5]*2 + ok[7])/3]]);
      await p.waitForTimeout(900); await p.screenshot({path: path.join(DIR, `tower-${way}${n}-${z}x.png`)}); } }
  await b.close(); })();
