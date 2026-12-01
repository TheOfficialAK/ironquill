// R7, the sweep's bosses (the user, 1 Dec: "especially for bosses and other related mobs, they have to feel 3 dimensional
// not 2d sticker"): each master, lieutenant, great beast and giant in its own lit place with an ordinary foe beside it, the
// camera on it at 1x and 2x, at phone size. Usage: node tools/bossshots7.cjs <dir> [port] [prefix] [what]
//   what: masters,beasts,giants (default all)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const CH = process.env.CHFAM; const [DIR, PORT, PRE, WHAT] = [process.argv[2], process.argv[3] || '8873', process.argv[4] || '', process.argv[5] || 'masters,beasts,giants'];
const SITES = process.env.SITES ? process.env.SITES.split(',') : ['catacombs', 'palewatch', 'ashfen', 'orra', 'quietbells', 'gloamfen', 'hollowmere', 'sunless', 'kingsgrave', 'ashencourt', 'oswin', 'ashgate', 'hobhollow', 'emberdeep', 'rimehold', 'frostvault'];
const BEASTS = [['thornback', 'bf_clearing', 'heartland'], ['greymaw', 'bf_ravine', 'frostspine'], ['mirecoil', 'bf_mere', 'gloamfen'], ['behemoth', 'bf_vents', 'cinder'], ['rimehorn', 'bf_lake', 'rimefields'], ['gryphon', 'bf_cliff', 'frostspine'], ['wealdfather', 'bf_fort', 'heartland'], ['dragon', 'bf_vents', 'cinder']];
const GIANTS = ['undead', 'cultist', 'giant', 'sylvan', 'construct', 'brood'];
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  await p.evaluate(() => { const q = window.__iq; if (q.startTest) q.startTest(); q.guild.realm.welcomed = true; window.CHFAM = 'CHFAM_HERE'; });
  // the boss and the ordinary foe nearest it, the camera between them; 1x and 2x
  const shoot = async (name, scene) => { for (const z of [1, 2]){ const ok = await p.evaluate(async ([z, scene]) => { const q = window.__iq, run = scene ? q.sceneRun : q.run; if (!run) return null; q.zoom(z);      /* (the camera at 1x and 2x: R7b, the zoom was never set) */
      const big = run.foes.filter(f => f.alive !== false && f.rank === 'champion').sort((a, b) => (b.boss || b.kit || b.great || b.lt ? 1 : 0) - (a.boss || a.kit || a.great || a.lt ? 1 : 0) || (b.maxHp || 0) - (a.maxHp || 0))[0]; if (!big) return null;
      const near = run.foes.filter(f => f !== big && f.alive !== false && !f.boss && !f.kit).sort((a, b) => Math.hypot(a.x - big.x, a.y - big.y) - Math.hypot(b.x - big.x, b.y - big.y))[0];
      const at = near && Math.hypot(near.x - big.x, near.y - big.y) < 6 ? [(big.x*2 + near.x)/3, (big.y*2 + near.y)/3] : [big.x, big.y];
      if (run.explored) run.explored.fill(1); run.cam = at.slice(); const SC = scene && q.sceneCam; if (SC && SC.c){ SC.c[0] = at[0]; SC.c[1] = at[1]; SC.hand = performance.now() + 1e9; }      // (a scene holds its own frame: taken in hand) if (q.view) q.view.cam = null; q.zoom(z, scene ? 'scene' : 'run'); q.hud.modal = null; q.hud.banner = null; await new Promise(r => setTimeout(r, 1400));
      return (big.name || big.kind) + ' / ' + (near ? near.name || near.kind : '-'); }, [z, scene]); if (!ok){ console.log(name, 'nothing to shoot'); return; }
    await p.waitForTimeout(900);
    await p.screenshot({path: path.join(DIR, `${PRE}${name}-${z}x.png`)}); if (z === 1) console.log(name, ok); } };
  if (WHAT.includes('masters')) for (const site of SITES){
    const ok = await p.evaluate(async site => { const q = window.__iq; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
      const run = q.testRun({seed: 4711, site, floors: 1, weather: null, pzAvoid: []}); q.setSpeed(0); const B0 = run.foes.find(f => f.boss || f.kit); if (!B0) return false; const B = run.foes.filter(f => f !== B0 && !f.lt && f.alive !== false && f.m).sort((p, q) => Math.hypot(p.x - B0.x, p.y - B0.y) - Math.hypot(q.x - B0.x, q.y - B0.y))[0]; if (!B) return false; B.rank = 'champion'; B.m = Object.assign({}, B.m, {fam: window.CHFAM});
      run.arena = run.arena || true; for (const f of run.foes) if (Math.hypot(f.x - B.x, f.y - B.y) < 8){ f.aware = true; f.dormant = false; }      // (a shot only: the arena woken, so the master is drawn)
      for (const [k, h] of run.heroes.entries()){ h.x = B.x - 3 - (k % 2); h.y = B.y + 2 + (k >> 1); } for (let k = 0; k < 6; k++) q.step(1); q.setSpeed(0); return true; }, site);
    if (!ok){ console.log(site, 'no master on the floor'); continue; } await shoot('master-' + site, false); }
  if (WHAT.includes('beasts')) for (const [kind, map, region] of BEASTS){ const t = await p.evaluate(async ([k, m, r]) => { const q = window.__iq; q.setSpeed(1); const t = await q.testBeast(k, m, r, 4, 'clear', 7); q.guild.clock += 8; await new Promise(r => setTimeout(r, 1500)); q.setSpeed(0); return t; }, [kind, map, region]);
    if (t == null){ console.log(kind, 'no scene'); continue; } await shoot('beast-' + kind, true); }
  if (WHAT.includes('giants')) for (const fam of GIANTS){ const t = await p.evaluate(async fam => { const q = window.__iq; q.setSpeed(1); const t = await q.testGiant(fam, 4); q.guild.clock += 8; await new Promise(r => setTimeout(r, 1500)); q.setSpeed(0); return t; }, fam);
    if (t == null){ console.log(fam, 'no scene'); continue; } await shoot('giant-' + fam, true); }
  await b.close(); })();
