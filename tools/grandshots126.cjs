// Screenshots for iq-m5-126 (the grand dungeons and corridors that fit them) at phone size, 402x874 at 3x: a grand
// dungeon zoomed out, a wide corridor and a great hall, set-piece rooms (a throne hall, an ossuary, a cistern, a great
// forge, a library, a cavern lake, a mine's gallery), a chasm with its wider bridge, and a narrow mine drift for
// contrast. Each is found by playing contracts until the moment comes; a few are framed by the camera alone (run.cam,
// the view only).
// Usage: node tools/grandshots126.cjs <outdir> [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots126', PORT = process.argv[3] || process.env.PORT || '19140', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const FIND = (site, cond, zoom, extra, tries) => `const cond = ${cond}; let got = null;
  for (let seed = 1; seed <= ${tries || 30} && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; } q.testRun({seed: seed*101, site: '${site}', weather: null, pzAvoid: []}); const run = q.run;
    for (let k = 0; k < 3000 && !run.result; k++){ q.step(4); if (cond(run)){ got = seed; break; } } }
  if (!got) throw new Error('not found');
  ${extra || ''}
  q.run.events.length = 0; if (q.view.fx) q.view.fx.length = 0; if (q.view.nums) q.view.nums.length = 0; if (q.view.dead) q.view.dead.clear(); q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(3200);`;      // (the events of the steps played unseen are dropped, so the shot is not a pile of old numbers)
const leaderRoom = `run => { const L = run.heroes.find(h => h.alive && !h.downed); if (!L) return -1; const i = Math.floor(L.y)*run.d.W + Math.floor(L.x); return run.d.roomOf[i]; }`;
const inSet = k => `run => { const rm = (${leaderRoom})(run); return rm >= 0 && run.d.rooms[rm].set === '${k}' && run.roomSeen[rm] && !run.foes.some(f => f.alive && (f.aware || f.room === rm || Math.hypot(f.x - run.d.rooms[rm].cx, f.y - run.d.rooms[rm].cy) < 14)) && !(run.zones || []).length && !run.engaging; }`;
const showRoom = `{ const run = q.run, rm = run.d.rooms[(${leaderRoom})(run)]; for (let y = rm.y - 1; y <= rm.y + rm.h; y++) for (let x = rm.x - 1; x <= rm.x + rm.w; x++) run.explored[y*run.d.W + x] = 1; run.cam = [rm.cx, rm.cy]; }`;
const SHOTS = [
  ['grand-zoomed-out', FIND('blackpyre', `run => run.floorIdx === 1 && run.t > 60`, .42,
    `{ const d = q.run.d; for (let i = 0; i < d.W*d.H; i++) if (!d.hidden[i]) q.run.explored[i] = 1; const rm = d.rooms[d.entrance]; q.run.cam = [d.W/2, d.H/2]; }`)],
  ['wide-corridor', FIND('blackpyre', `run => { const L = run.heroes.find(h => h.alive && !h.downed); if (!L) return false; const i = Math.floor(L.y)*run.d.W + Math.floor(L.x); return run.d.roomOf[i] < 0 && (run.d.edges || []).some(e => e.w >= 5 && e.cells.includes(i)) && run.t > 60 && !run.foes.some(f => f.alive && f.aware); }`, .85,
    `{ const run = q.run, d = run.d, L = run.heroes.find(h => h.alive && !h.downed); for (let y = 0; y < d.H; y++) for (let x = 0; x < d.W; x++) if (Math.hypot(x - L.x, y - L.y) < 16 && !d.hidden[y*d.W + x]) run.explored[y*d.W + x] = 1; run.cam = [L.x, L.y]; }`)],
  ['great-hall-throne', FIND('kingsgrave', inSet('throne'), .9, showRoom)],
  ['set-ossuary', FIND('blackpyre', inSet('ossuary'), .9, showRoom)],
  ['set-cistern', FIND('mirefane', inSet('cistern'), .9, showRoom)],
  ['set-forge', FIND('kingsgrave', inSet('forge'), .9, showRoom)],
  ['set-library', FIND('mirefane', inSet('library'), .9, showRoom)],
  ['set-gallery', FIND('hollowkings', inSet('gallery'), .9, showRoom)],
  ['set-lake', FIND('winter', inSet('lake'), .9, showRoom)],
  ['wide-bridge', FIND('hollowmere', `run => run.busy && run.busy.kind === 'puzzle' && run.busy.p.kind === 'bridge' && run.busy.ph === 'cross' && run.busy.mid && run.busy.t > .2`, 1.1, '', 40)],
  ['wide-chasm', FIND('hollowmere', `run => (run.d.chasms || []).some(c => run.explored[c.bridge[0]]) && run.t > 20`, 1.0,
    `{ const run = q.run, c = run.d.chasms[0], rm = run.d.rooms[c.room]; for (let y = rm.y - 1; y <= rm.y + rm.h; y++) for (let x = rm.x - 1; x <= rm.x + rm.w; x++) run.explored[y*run.d.W + x] = 1; run.cam = [rm.cx, rm.cy]; }`)],
  ['narrow-drift', FIND('emberdeep', `run => { const L = run.heroes.find(h => h.alive && !h.downed); if (!L) return false; const i = Math.floor(L.y)*run.d.W + Math.floor(L.x); return run.d.roomOf[i] < 0 && run.t > 20 && !run.foes.some(f => f.alive && f.aware); }`, 1.4)]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (const h of Object.values(g.heroes)) h.lv = Math.max(h.lv || 1, 75); });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
