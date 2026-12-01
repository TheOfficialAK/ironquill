// R10: the Unending's round halls in a real floor (the user: "round walls, since it's a tower, laid out large like an
// arena"): a climb floor built as sim/epic.js epicDeepOpts builds it (its band, its roster, a warden's own form on a warden's
// floor), the party walked into the hall, the camera on the hall at the game's usual zoom, phone size; then one sheet of
// them side by side. Usage: node tools/towerhall.cjs <dir> [port] [way:floor,...]   (default spire:33,roots:45,spire:70,roots:65)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [DIR, PORT, LIST] = [process.argv[2], process.argv[3] || '8873', process.argv[4] || 'spire:33,roots:45,spire:70,roots:65'];
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  await p.evaluate(() => { const q = window.__iq; if (q.startTest) q.startTest(); q.guild.realm.welcomed = true; });
  const shots = [];
  for (const it of LIST.split(',')){ const [way, n] = it.split(':');
    const ok = await p.evaluate(async ([way, n]) => { const q = window.__iq, C = await import('/src/sim/climb.js'), M = await import('/src/sim/monsters.js');
      q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
      const S = C.climbStages(way, +n, +n)[0], seed = 4711, grade = Math.min(8, S.grade || 6), master = S.k === 'master';
      const site = {id: 'shot:' + way + n, grade, kind: 'mine', terrain: 'peaks', fams: S.fams, set: S.set};
      let bosses = null; if (master){ let f = M.bossSpec(Object.assign({}, site, {family: S.boss.fam, fams: [S.boss.fam].concat(S.fams)})); f = Object.assign({}, f, {name: S.boss.name}, S.boss.art ? {layers: [S.boss.art], size: S.boss.size} : S.boss.mirror ? {mirror: true, size: 1} : {}); bosses = {final: f, lts: []}; }
      const run = q.testRun({seed, site: 'palewatch', grade, floors: 1, grand: 2, sprawl: true, weather: null, pzAvoid: [], monsters: M.epicRoster(S.fams, grade, seed), bosses, finalBoss: master ? 'boss' : 'gravecaller', deathmark: master, where: {kind: 'mine', set: S.set, terrain: 'peaks', band: S.band, warden: master || undefined}});
      q.setSpeed(0); const H0 = run.d.rooms[0], hx = H0.cx, hy = H0.cy;
      const R0 = H0.round || 15, bx = hx - R0*.5, by = hy - R0*.5; for (const [k, h] of run.heroes.entries()){ h.x = bx + 1 + (k % 2)*1.4; h.y = by + 2 + (k >> 1)*1.2; }
      for (const f of run.foes) if (Math.hypot(f.x - hx, f.y - hy) < 9){ f.aware = false; }
      for (let k = 0; k < 2; k++) q.step(1); q.setSpeed(0); q.zoom(.64); if (run.explored) run.explored.fill(1); run.cam = [bx - 1.5, by - 1.5];
      return [S.name, S.band, master]; }, [way, n]);
    console.log(it, ok.join(' / ')); await p.waitForTimeout(1200); const f = path.join(DIR, `hall-${way}${n}.png`); await p.screenshot({path: f}); shots.push(f); }
  // the sheet: the shots side by side
  const sheet = await p.evaluate(async srcs => { const ims = await Promise.all(srcs.map(s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; })));
    const cv = document.createElement('canvas'); cv.width = ims.reduce((a, i) => a + i.width + 8, -8); cv.height = ims[0].height; const g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height);
    let x = 0; for (const i of ims){ g.drawImage(i, x, 0); x += i.width + 8; } return cv.toDataURL('image/png'); }, shots.map(f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64')));
  fs.writeFileSync(path.join(DIR, 'halls.png'), Buffer.from(sheet.split(',')[1], 'base64')); console.log('sheet');
  await b.close(); })();
