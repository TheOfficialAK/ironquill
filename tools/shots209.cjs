// iq-m5-209, the user's answer (11) of 11 Nov: packs and bedrolls on the Company while it travels (view/travelkit.js).
// Phone-sized shots, cropped round the Company: a road scene (the toll turned back: walking in towards the eye, then
// back the way they came, from behind), the realm map's Company file on the road zoomed in, and a town with the Company
// in it (no packs). With PRE=before the kit is turned off (TK.on false) for the same frames.
// Usage: node tools/shots209.cjs <outdir> [port] [views]   views: scene,realm,town
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots209', PORT = process.argv[3] || process.env.PORT || '8804', VIEWS = (process.argv[4] || 'scene,realm,town').split(','), PRE = process.env.PRE === 'before';
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async pre => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} q.guild.realm.welcomed = true; q.hud.modal = null; q.hud.catchUp = null; q.hud.questAskGeom = () => null;      // (a quest's choice card kept out of the crops)
    (await import('/src/view/travelkit.js')).TK.on = !pre; }, PRE);
  const tag = PRE ? '_before' : '_after';
  // a crop round a point on the screen (CSS px), w x h
  const shot = async (name, at, w = 220, h = 200) => { const [x, y] = at || [201, 437]; await p.screenshot({path: `${OUT}/${name}${tag}.png`, clip: {x: Math.max(0, Math.min(402 - w, x - w/2)), y: Math.max(0, Math.min(874 - h, y - h/2)), width: w, height: h}}); console.log('shot', name + tag); };
  const kitLog = () => p.evaluate(async () => { const L = (await import('/src/view/travelkit.js')).PACK_LOG; const o = JSON.stringify({drawn: L.drawn, kinds: L.kinds, views: L.views}); L.drawn = 0; L.kinds = {}; L.views = {}; return o; });
  if (VIEWS.includes('scene')){
    await p.evaluate(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), R = await import('/src/sim/realm.js'), g = q.guild;
      const want = Math.floor(g.clock/R.DAY)*R.DAY + 11*75; g.clock = want > g.clock ? want : want + R.DAY;
      const t = await q.testScene('toll', 1, 'round', null, {terrain: 'farm', region: 'vellmarch'}); q.setSpeed(0); q.hud.modal = null; q.hud.watchScene = true; window.__T = t; await wait(400); q.zoom(3, 'scene'); });
    let done = 0; for (const [frac, name] of [[.1, 'scene_in'], [.4, 'scene_mid'], [.55, 'scene_back']]){
      const at = await p.evaluate(async ([frac, done]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), TK = await import('/src/view/travelkit.js');
        q.advance(Math.max(1, window.__T*(frac - done))); q.zoom(3, 'scene'); q.setSpeed(1); await wait(2600); q.setSpeed(0); await wait(400); const A = TK.PACK_LOG.at; return A ? [A[0]*402/A[2], A[1]*402/A[2] - 22] : null; }, [frac, done]); done = frac;
      await shot(name, at, 240, 200); console.log('  kit drawn', await kitLog()); } }
  const stay = place => p.evaluate(async place => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
    const want = Math.floor(g.clock/R.DAY)*R.DAY + 11*75; g.clock = want > g.clock ? want : want + R.DAY;
    const party = (g.company && g.company.members || Object.keys(g.heroes)).slice(0, 4);
    g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place, party, carry: [], arrived: g.clock, readyAt: g.clock + 30*R.DAY});
    q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'town', place}); q.zoom(2, 'town');
    for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250); await wait(6000); }, place);
  if (VIEWS.includes('town')){
    await stay('town');
    let at = null; for (let k = 0; k < 40 && !at; k++){ at = await p.evaluate(() => { const t = window.__iq.town, hs = [...t.walkers.values()].filter(w => String(w.id).startsWith('h_')), h = hs.find(w => !w.inBld && !w.hidden && !w.seated) || null; if (h){ t.cam = [h.x, h.y]; window.__iq.hud.follow = {mode: 'town', name: h.name, at: performance.now()/1000}; } return h ? h.name : null; }); if (!at) await p.waitForTimeout(1500); }
    await p.waitForTimeout(3000); await shot('town', null, 260, 260); console.log('  hero in the open:', at, 'kit drawn', await kitLog()); }
  if (VIEWS.includes('realm')){
    if (!VIEWS.includes('town')) await stay('town');
    await p.evaluate(async () => { const q = window.__iq, g = q.guild, T = g.realm.trip, C = await import('/src/sim/company.js'), wait = ms => new Promise(r => setTimeout(r, ms));
      C.setNext(g, 'hall'); T.phase = 'out'; T.readyAt = 0; q.setSpeed(0);
      for (let k = 0; k < 120 && !(g.realm.trip.phase === 'out' && g.realm.trip.path); k++){ q.advance(30); await wait(20); }
      const TR = await import('/src/sim/trip.js'), T2 = g.realm.trip; T2.events = [];      // (no road scene: the walk itself)
      for (let k = 0; k < 400; k++){ const pa = TR.partyAt(g); if (pa && !['coach', 'boat', 'ship'].includes(pa.mode) && pa.f > .3) break; q.advance(4); }
      window.__RP = JSON.stringify(TR.partyAt(g) && {f: TR.partyAt(g).f, mode: TR.partyAt(g).mode, phase: T2.phase});
      q.setSpeed(0); q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(500);
      const M = q.realmMap, pt = M.partyPt(g); M.follow = false; M.glide = null; if (pt) M.focus(pt[0], pt[1]); q.zoom(4, 'realm'); q.hud.arrived = null; q.hud.banner = null; await wait(2500); });
    console.log('  party', await p.evaluate(() => window.__RP)); await shot('realm', [215, 430], 200, 120); }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 6));
  await b.close();
})();
