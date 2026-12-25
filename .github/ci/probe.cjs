// temporary: 438's pictures; removed before the build
const { chromium } = require('playwright'), cp = require('child_process'), path = require('path'), ROOT = path.join(__dirname, '../..'), PORT = process.argv[2] || '8765';
const sh = c => cp.execSync(c, {cwd: ROOT, encoding: 'utf8'});
sh('git fetch -q --depth 1 origin 7900b75deb7b7a7f8ba95c34dd28530466f20335 && git worktree add /tmp/old FETCH_HEAD');
cp.spawn('python3', ['-m', 'http.server', '8799'], {cwd: '/tmp/old', stdio: 'ignore', detached: true}).unref(); cp.execSync('sleep 2');
const ROOM = `run => { const L = run.heroes.find(h => h.alive && !h.downed); if (!L) return -1; return run.d.roomOf[Math.floor(L.y)*run.d.W + Math.floor(L.x)]; }`;
const PLAY = (site, cond, zoom, extra) => `const cond = ${cond}; let got = null; for (let seed = 1; seed <= 12 && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = 40; }
  q.testRun({seed: seed*101, site: '${site}', weather: null}); q.setSpeed(0); await wait(150); const run = q.run; run.dir = Object.assign({}, run.dir, {temper: 'Bold'}); for (const h of run.heroes){ h.base.hp = 1e6; h.maxHp = h.hp = 1e6; }
  for (let k = 0; k < 2500 && !run.result; k++){ q.step(4); if (cond(run)){ got = seed; break; } } } if (!got) throw new Error('not found'); ${extra || ''}
  q.run.events.length = 0; if (q.view.dead) q.view.dead.clear(); q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(3500); return 'seed ' + got;`;
const ALL = `{ const d = q.run.d; for (let i = 0; i < d.W*d.H; i++) if (!d.hidden[i]) q.run.explored[i] = 1; q.run.cam = [d.W/2, d.H/2]; }`;
const SHOW = `{ const run = q.run, rm = run.d.rooms[(${ROOM})(run)]; for (let y = rm.y - 1; y <= rm.y + rm.h; y++) for (let x = rm.x - 1; x <= rm.x + rm.w; x++) run.explored[y*run.d.W + x] = 1; run.cam = [rm.cx, rm.cy]; }`;
(async () => { const b = await chromium.launch();
 await Promise.all([['new', PORT], ['old', '8799']].map(async ([tag, port]) => {
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 500)));
  await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000}); await p.waitForTimeout(3000);
  const go = async (n, js) => { const t0 = Date.now(); try { const r = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); return await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
     console.log(`== ${tag} ${n} ${r} ${Date.now() - t0} ms`); if (n[0] === '_') return; await p.waitForTimeout(1200); const s = (await p.screenshot({type: 'jpeg', quality: 72})).toString('base64'); for (let i = 0; i < s.length; i += 30000) console.log(`PIC:${tag}-${n}:${s.slice(i, i + 30000)}`); }
    catch (e){ console.log(`== ${tag} ${n} FAILED ${String(e).slice(0, 500)}`); } };
  await go('_setup', `try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} q.setSpeed(0); for (let k = 0; k < 60; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); } q.hud.modal = null; q.hud.catchUp = null;
    const G = q.guild, R = G.realm; R.welcomed = true; R.rank = 'C'; R.renown = Math.max(R.renown, 16000); const T = await import('/src/sim/trip.js'), Re = await import('/src/sim/realm.js'), RV = await import('/src/sim/rivals.js'); G.squads && (G.charter.campMode = G.charter.campMode);
    let k = 0; for (const r of (RV.rivals ? RV.rivals(G) : R.rivals)) if (r && r.name && k++ < 5) r.stand = 45;
    for (const s of Re.SITES) if (s.grade <= 4 && !s.north && !s.late && !s.dyn) R.sites[s.id] = Object.assign({}, R.sites[s.id], {state: 'charted'});
    window.big = Re.SITES.filter(s => T.grandOf(s) && !s.north && !s.late && !s.dyn && s.grade <= 4).map(s => s.id); const sq = (G.squads && G.squads.list || []).length; return window.big + ' squads ' + sq + ' roster ' + Object.keys(G.heroes).length;`);
  const S = "const id = 'blackwater'; ";
  await go('site', S + `q.hud.open({k: 'site', id}); await wait(900); return id;`);
  if (tag === 'new'){ await go('bring', S + `q.hud.open({k: 'bring', site: id, prev: {k: 'site', id}}); await wait(900); return id;`);
    await go('bring-on', S + `const B = await import('/src/sim/bring.js'); const c = B.bringChoices(q.guild, id), f = c.find(x => x.can); if (f) B.toggleBring(q.guild, id, f.key); q.hud.open({k: 'bring', site: id, prev: {k: 'site', id}}); await wait(900); return JSON.stringify(c.map(x => [x.name, x.why])).slice(0, 600);`);
    await go('site-on', S + `q.hud.open({k: 'site', id}); await wait(900); return id;`);
    await go('card', S + `const B = await import('/src/sim/bring.js'), C = await import('/src/sim/company.js'), G = q.guild; B.clearBring(G); q.hud.modal = null; for (const h of Object.values(G.heroes)){ h.injuredUntil = 0; h.lv = Math.max(h.lv, 20); } let i = 0;
      for (; i < 900 && !B.bringAsk(G); i++){ if (i % 40 === 0) try { C.setNext(G, id); } catch (e) {} q.advance(60); if (q.run && !q.run.result) q.step(6000); q.hud.modal = null; q.hud.catchUp = null; } q.hud.open({k: 'realm'}); q.hud.modal = null; await wait(2500); q.hud.banner = null; return i + ' ' + !!B.bringAsk(G) + ' ' + JSON.stringify(G.realm.trip && [G.realm.trip.phase, G.realm.trip.site]);`); }
  await go('next', `q.hud.open({k: 'company', tab: 'next', back: 'realm'}); await wait(900); return 1;`);
  await go('map', S + `const Re = await import('/src/sim/realm.js'), s = Re.siteById(id); q.hud.open({k: 'realm'}); q.hud.modal = null; await wait(2500); const m = q.realmMap; m.follow = false; m.glide = null; const w = m.siteAt ? m.siteAt(s) : null; m.focus(...(w || [s.x*8, s.y*8])); await wait(2500); return [s.x, s.y, m.cam];`);
  // the party set down in a great hall, its monsters at their posts or roused; the old build's biggest room beside it
  const HALL = (site, n, z, rouse) => `q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)) h.injuredUntil = 0; let run, rm, best = null; for (let s = 1; s <= 6 && !best; s++){ q.testRun({seed: s*101, site: '${site}', weather: null}); q.setSpeed(0); await wait(200); run = q.run; best = ${tag === 'new' ? "run.d.rooms.findIndex(r => r.set === 'court')" : "run.d.rooms.map((r, i) => [r.w*r.h, i]).sort((a, b) => b[0] - a[0])[0][1]"}; if (best < 0) best = null; } if (best == null) return 'no hall'; q.step(40); rm = run.d.rooms[best];
    const free = (x, y) => run.d.tiles[y*run.d.W + x] === 1 && run.d.roomOf[y*run.d.W + x] === best && !run.d.props.some(p => p.solid && Math.floor(p.x) === x && Math.floor(p.y) === y); const F = []; for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (free(x, y)) F.push([x, y]); F.sort((a, b) => Math.hypot(a[0] - rm.cx, a[1] - rm.cy) - Math.hypot(b[0] - rm.cx, b[1] - rm.cy));
    run.heroes.forEach((h, i) => { const c = F[i*3] || F[0]; h.x = h.px = c[0] + .5; h.y = h.py = c[1] + .5; h.path = null; h.base.hp = 1e6; h.maxHp = h.hp = 1e6; });
    if (${rouse}){ let k = 14; for (const f of run.foes) if (f.alive && f.team === 1 && k < F.length - 4 && k < 40 && f.room !== best){ const c = F[k += 2]; f.x = f.px = c[0] + .5; f.y = f.py = c[1] + .5; f.room = best; if (k > 38) break; } q.step(60); }
    else for (const f of run.foes) if (f.room === best) f.alive = false;
    for (let y = rm.y - 1; y <= rm.y + rm.h; y++) for (let x = rm.x - 1; x <= rm.x + rm.w; x++) run.explored[y*run.d.W + x] = 1; q.step(4); q.zoom(${z}, 'run'); await wait(5000); run.cam = [rm.cx, rm.cy]; await wait(500); return [rm.w, rm.h, rm.set, run.foes.filter(f => f.alive && f.room === best).length] + '';`;
  const TIME = `const F = globalThis.__IQ_FM; q.setSpeed(1); await wait(2500); F.times.reset(); await wait(9000); const T = F.times.stats(); q.setSpeed(0); return JSON.stringify(T.scenes).slice(0, 900) + ' MB ' + ((globalThis.__IQ_GL || {}).texMB || 0);`;
  await go('hall', HALL('blackpyre', 'hall', .8, false)); await go('_t-hall', TIME);
  await go('hall-fight', HALL('blackpyre', 'fight', 1, true)); await go('_t-fight', TIME);
  for (const [n, site] of [['g2-out', 'hobhollow'], ['g4-out', 'blackwater'], ['big-out', 'blackpyre']]) await go(n, PLAY(site, 'run => run.floorIdx === 0 && run.t > 20', .42, ALL));
  if (errs.length) console.log('PAGE ERROR ' + [...new Set(errs)].slice(0, 6).join('\n')); await c.close(); }));
 await b.close(); })();
