// The grand camp's shots (the user, 1 Dec): a grand dungeon's night camp with its followers at 1x and 2x, and the
// followers packed up at the floor's way in by day. Usage: node tools/shotsgrandcamp.cjs <dir> [port] [site] [seed]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [DIR, PORT, SITE, SEED] = [process.argv[2] || 'docs/shots/grandcamp', process.argv[3] || '8790', process.argv[4] || 'hollowmere', +(process.argv[5] || 9100)];
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  await p.evaluate(() => { const q = window.__iq; if (q.startTest) q.startTest(); q.guild.realm.welcomed = true; });
  // a real contract (its sprawling grand floors), Brann with a squire; played until the wanted moment, the followers moved each tick
  const until = async (want, most) => p.evaluate(async ([want, most]) => { const q = window.__iq, GC = await import('/src/view/grandcamp.js'), run = q.run; q.setSpeed(0);
    for (let k = 0; k < most && run && !run.result; k++){ q.step(1); run.events.length = 0; run.bubbles.length = 0; GC.campFollowers(run); const N = run.busy && run.busy.kind === 'night' ? run.busy : null, S = GC.followerState(run);
      if (want === 'night' && N && N.phase === 'sleep' && N.t > 200) return {x: N.x, y: N.y};
      if (want === 'door' && !N && run.nightNo && S && S.down && S.list.every(f => /way in/.test(f.still || ''))) return {x: S.door.at[0], y: S.door.at[1]}; }
    return {miss: 1, t: run && run.t, r: run && run.result && JSON.stringify(run.result).slice(0, 200), lv: run && run.heroes.map(h => h.level + ":" + Math.round(h.hp)).join(" "), n: run && run.nightNo, grand: run && run.grand, sprawl: run && run.sprawl}; }, [want, most]);
  const shoot = async (name, at) => { for (const z of [1, 2]){ await p.evaluate(async ([z, at]) => { const q = window.__iq, run = q.run; q.zoom(z, 'run'); run.cam = [at.x, at.y]; if (q.view) q.view.cam = null; q.hud.modal = null; q.hud.banner = null; if (z === 1){ q.view.fx.length = 0; q.view.nums.length = 0; q.setSpeed(1); await new Promise(r => setTimeout(r, 4000)); q.setSpeed(0); } await new Promise(r => setTimeout(r, 1500)); }, [z, at]);      /* (what was played fast cleared, then a few seconds at the game's pace so the rest fades) */
    await p.waitForTimeout(700); await p.screenshot({path: path.join(DIR, `${name}-${z}x.png`)}); } };
  await p.evaluate(async ([site, seed]) => { const q = window.__iq, R = await import('/src/sim/realm.js'), st = R.SITES.find(x => x.id === site); for (const h of Object.values(q.guild.heroes)) if ((h.lv || 1) < st.level + 2) h.lv = st.level + 2;      /* (at the site's level: a weak test guild never lives to the night) */ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    const B = q.guild.heroes.Brann || Object.values(q.guild.heroes)[0]; B.squire = B.squire || {name: 'Pip', since: 0}; q.testRun({seed, site}); q.setSpeed(0); }, [SITE, SEED]);
  const N = await until('night', 400000); if (!N || N.miss) console.log("no night", JSON.stringify(N)); else { await shoot('grandcamp-night', N); console.log('night at', N); }
  const D = await until('door', 400000); if (!D) console.log('no day at the way in'); else { await shoot('grandcamp-wayin', D); console.log('way in at', D); }
  await b.close(); })();
