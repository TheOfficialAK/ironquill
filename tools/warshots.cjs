// The Ashfall War on a phone: shots of its moments and frame times (AW2, AW3).
//   node tools/warshots.cjs <outdir> [port] [names]      names: far,front,ash,unbound (default all)
//   PERF=1 SLOW=4 node tools/warshots.cjs <outdir> [port]  frame times with the CPU slowed (the iPhone 16 Pro's shape)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/warshots', PORT = process.argv[3] || process.env.PORT || '8795', WHAT = new Set((process.argv[4] || 'far,front,ash,unbound,council,strike,lull').split(','));
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: process.env.PERF ? 3 : 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await wait(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await wait(2000);
  await p.evaluate(() => { const q = window.__iq; if (q.startTest) q.startTest(); });
  const grab = async name => { const u = await p.evaluate(() => window.__iq.worldCanvas.toDataURL()); require('fs').writeFileSync(`${OUT}/war_${name}_world.png`, Buffer.from(u.split(',')[1], 'base64')); await p.screenshot({path: `${OUT}/war_${name}.png`}); };
  const shot = async (name, o, ms) => { await p.evaluate(o => window.__iq.testWar(7919, o), o); await wait(ms || +(process.env.WAIT || 5000)); await grab(name); console.log(name, await p.evaluate(() => { const W = window.__iq.war.W; return `t ${Math.round(W.t)} wave ${W.wave + 1} ash ${W.ash.state}`; })); };
  if (process.env.PERF){
    const cdp = await c.newCDPSession(p); if (+process.env.SLOW) await cdp.send('Emulation.setCPUThrottlingRate', {rate: +process.env.SLOW});
    for (const [name, o] of [['front', {t: 200, cam: [82, 62], z: 1, follow: 'co:9'}], ['far', {t: 200, cam: [120, 80], z: .28}], ['ash', {ash: 1, z: 1, follow: 'ash'}], ['whole', {ash: 1, z: .32, follow: 'ash'}]]){
      await p.evaluate(o => window.__iq.testWar(7919, o), o); await p.evaluate(([sp, full]) => { const q = window.__iq; if (q.setSpeed) q.setSpeed(sp); globalThis.__IQ_QUALITY.saver = !full; }, [+(process.env.SPEED || 1), !!process.env.FULL]); await wait(3000);
      const ms = await p.evaluate(() => new Promise(res => { const T = []; let last = performance.now(), n = 0; const f = () => { const t = performance.now(); T.push(t - last); last = t; if (++n < 150) requestAnimationFrame(f); else res(T); }; requestAnimationFrame(f); }));
      ms.sort((a, b) => a - b); console.log(await p.evaluate(() => JSON.stringify({wfx: globalThis.__IQ_WFX, ash: [Math.round(window.__iq.war.W.ash.x), Math.round(window.__iq.war.W.ash.y)]}))); console.log(name, 'frame ms median', ms[ms.length >> 1].toFixed(1), 'p90', ms[Math.floor(ms.length*.9)].toFixed(1)); }
  } else {
    if (WHAT.has('far')) await shot('far', {t: 120, cam: [120, 80], z: .28});
    if (WHAT.has('front')) await shot('front', {t: 160, cam: [82, 62], z: 1, follow: 'co:9'});
    if (WHAT.has('palisade')) await shot('palisade', {t: 160, cam: [100, 60], z: 1});
    if (WHAT.has('wall')) await shot('wall', {t: 160, cam: [118, 138], z: .8});
    if (WHAT.has('ash')) await shot('ash', {ash: 1, z: 1, follow: 'ash'});
    if (WHAT.has('wave')){ await p.evaluate(() => { const q = window.__iq; q.testWar(7919, {t: 60, z: .7}); const W = q.war.W, H = W.host.filter(h => h.state === 'come').sort((a, b) => b.y - a.y)[0] || W.F.lines[0].posts[2]; q.war.cam = [H.x, H.y]; q.war.follow = null; }); await wait(6000); await grab('wave'); console.log('wave'); }      // the host pressing on the outer works (by depth: never drawn inside the palisade)
    if (WHAT.has('breach')){ await p.evaluate(() => { const q = window.__iq; q.testWar(7919, {t: 60, z: .7}); const W = q.war.W, H = W.host.filter(h => h.state === 'come').sort((a, b) => b.y - a.y)[0] || W.F.lines[0].posts[2]; q.war.cam = [H.x, H.y]; q.war.follow = null; const P = W.F.lines[0].posts.reduce((a, b) => Math.abs(b.x - H.x) < Math.abs(a.x - H.x) ? b : a); W.works[P.id] = 0; W.hold = true; }); await wait(6000); await grab('breach'); console.log('breach'); }      // the host pressing on the outer works (by depth: never drawn inside the palisade)
    if (WHAT.has('unbound')){ await p.evaluate(() => { const q = window.__iq; q.testWar(7919, {ash: 1, z: 1, follow: 'ash'}); const W = q.war.W; for (const P of Object.values(W.ash.parts)){ P.hp = 1; } }); await wait(8000); await grab('unbound'); console.log('unbound', await p.evaluate(() => window.__iq.war.W.ash.state)); }
    if (WHAT.has('roar')){ await p.evaluate(() => { const q = window.__iq; q.testWar(7919, {ash: 1, z: .6, follow: 'ash'}); setInterval(() => { const A = q.war.W.ash; A.move = 'roar'; A.moveT = 30; }, 10); });      /* (held in the roar for the shot) */ await wait(+(process.env.WAIT || 5000)); await grab('roar'); console.log('roar'); }      // his wings spread wide
    if (WHAT.has('sky')){ await p.evaluate(() => { const q = window.__iq; q.testWar(7919, {ash: 1, z: .5, follow: 'ash'}); setInterval(() => { const A = q.war.W.ash; A.state = 'sky'; A.t = 0; A.z = 8; }, 10); });      /* (held aloft for the shot) */ await wait(+(process.env.WAIT || 5000)); await grab('sky'); console.log('sky'); }      // aloft, wings tip to tip
    for (const [nm, zz] of [['swarm', .6], ['whole', .32]]) if (WHAT.has(nm)){ await p.evaluate(zz => { const q = window.__iq; q.testWar(7919, {ash: 1, z: zz, follow: 'ash'}); const W = q.war.W, H = W.heroes.filter(h => !h.down).slice(0, 6); setInterval(() => { const A = W.ash; W.strike = 'claws'; H.forEach((h, i) => { h.job = 'strike'; h.x = A.x + (A.dir || 1)*4 + (i % 3) - 1; h.y = A.y + 2 + (i >> 1)*.8; }); if (zz < .4){ q.war.follow = null; q.war.cam = [A.x - 6, A.y - 6]; } }, 10); }, zz);      /* (held at his tail for the shot) */ await wait(+(process.env.WAIT || 5000)); await grab(nm); console.log(nm, await p.evaluate(() => window.__iq.war.W.strike)); }      // the Company on a part, the others round the rest; then pinched out to all of him
    if (WHAT.has('broken')){ await p.evaluate(() => { const q = window.__iq; q.testWar(7919, {ash: 1, z: .8, follow: 'ash'}); const A = q.war.W.ash; for (const k of ['wingR', 'tail', 'claws', 'jaw']){ A.parts[k].hp = 0; A.parts[k].broken = true; } }); await wait(6000); await grab('broken'); console.log('broken'); }
    const full = async (name, fn) => { await p.evaluate(fn); await wait(3000); await p.screenshot({path: `${OUT}/war_${name}.png`}); console.log(name); };
    if (WHAT.has('march')) await full('march', () => { const q = window.__iq; q.endWar(); q.guild.realm.welcomed = true; q.guild.realm.ashfall = {n: 0, mem: {}, war: null, ask: {day: 1}, back: 0, won: 0, log: []}; });
    if (WHAT.has('chip')) await full('chip', () => { const q = window.__iq; q.testWar(7919, {t: 100, z: .6}); q.hud.tabTo('map'); });
    if (WHAT.has('night')) await full('night', async () => { const q = window.__iq; q.guild.clock += 1800*.55; q.testWar(7919, {ash: 1, z: .7, follow: 'ash'}); const W = q.war.W; for (const P of Object.values(W.ash.parts)) P.hp = 1; });
    if (WHAT.has('council')) await full('council', () => window.__iq.testWar(7919, {hold: true, z: .3, cam: [120, 80]}));
    if (WHAT.has('strike')) await full('strike', async () => { const q = window.__iq; q.testWar(7919, {ash: 1, hold: true, z: .8, follow: 'ash'}); const T = await import('/src/sim/wartac.js'); T.stewardCard(q.war.W, 'strike'); });
    if (WHAT.has('lull')) await full('lull', async () => { const q = window.__iq; q.testWar(7919, {t: 400, hold: true, z: .5, cam: [120, 70]}); const W = q.war.W, T = await import('/src/sim/wartac.js'); for (const C of W.cos.slice(9, 12)) C.pool *= .2; T.stewardCard(W, 'lull'); });
  }
  await b.close();
})();
