/* The user's notes of 11 Nov (iq-m5-203), pressed in the real game: node tools/uifix203.cjs [port] [shotdir]
   - the realm feed: the newest line at the foot, opening scrolled to it, a finger's drag scrolls the list (never the page)
     and a fling glides on; a drag is never a tap
   - a rival guild's page closed goes back to the sheet it was opened from (RAIDS' GUILDS, a realm group card)
   - the HALL tab from the vault level goes up to the hall
   - in a raid a drag looks around freely and a tap on someone follows them
   - the HEROES list: a hero's portrait shows where they are
   - the screen kept awake; the screensaver after 30 minutes untouched, a touch wakes it and does nothing else
   - a decision card open over the hall is answered before the raid and before the screensaver (430, the user's yes of
     24 Dec): time rightly waits while one is up, and a quest's choice takes every tap under it, so nobody in the raid
     could be tapped and the clock stood still
   Prints "the 11 Nov notes work" when every one holds. */
const { chromium } = require('./police/fixedguild.cjs');
const PORT = +(process.argv[2] || process.env.PORT || 8765), DIR = process.argv[3] || null;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true});
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000});
  await p.waitForFunction(() => !(window.__iq.start && window.__iq.start.on), null, {timeout: 120000}).catch(() => {});
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} });
  const bad = [], shot = async n => { if (DIR) await p.screenshot({path: `${DIR}/${n}.png`}); };
  const frames = (k = 3) => p.evaluate(k => new Promise(r => { let i = 0; const f = () => ++i >= k ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }), k);

  // every decision card up over the hall answered by its own last button (NOT NOW, LATER, a quest's last choice), as a finger would
  const answer = async () => { const r = await p.evaluate(async () => { const H = window.__iq.hud, drew = async () => { const n = globalThis.__IQ_FRAMEN || 0, t0 = performance.now(); while ((globalThis.__IQ_FRAMEN || 0) < n + 3 && performance.now() - t0 < 30000) await new Promise(f => requestAnimationFrame(f)); };
      H.open({k: 'hallmap'}); let n = 0; for (;;){ await drew(); if (!H.deciding) return {n}; if (n++ >= 20) return {n, stuck: true}; H.hits[0].fn(); } });
    if (r.stuck) bad.push('a decision card over the hall would not be answered'); if (r.n) console.log(`${r.n} decision card${r.n > 1 ? 's' : ''} answered`); };

  // 1. the realm feed
  await p.evaluate(() => { const q = window.__iq, F = q.guild.realm.feed; F.length = 0; for (let i = 0; i < 40; i++) F.push({day: 3 + (i >> 2), text: `Feed line number ${i}${i === 39 ? ' (the newest)' : ''}: the Company set out for a dungeon and came home.`}); q.hud.open({k: 'feed', back: 'realm'}); });
  await frames(6); await shot('feed-open');
  const F0 = await p.evaluate(() => { const q = window.__iq, Z = q.hud.scrollZone; globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()}; return new Promise(r => requestAnimationFrame(() => { const A = globalThis.__IQ_AUDIT; A.on = false;
    const ys = A.texts.filter(t => /Feed line number/.test(t.str)).map(t => ({n: +/number (\d+)/.exec(t.str)[1], y: t.y})); r({zone: Z ? {x: Z.x, y: Z.y, w: Z.w, h: Z.h, off: Z.S.off, max: Z.S.max} : null, ys, sy: scrollY}); })); });
  if (!F0.zone) bad.push('feed: no scroll window'); else {
    const last = F0.ys.sort((a, b) => b.y - a.y)[0]; if (!last || last.n !== 39) bad.push(`feed: the lowest line on screen is ${last ? last.n : 'none'}, not the newest (39)`);
    if (F0.zone.max <= 0) bad.push('feed: 40 lines fit without scrolling (the test wants a long feed)'); else if (Math.abs(F0.zone.off - F0.zone.max) > 1) bad.push(`feed: opened at ${F0.zone.off} of ${F0.zone.max}, not at its foot`);
    // a real drag down the list with the finger: the list moves, the page does not, and lifting it taps nothing
    const mod0 = await p.evaluate(() => window.__iq.hud.modal.k);
    const pt = await p.evaluate(Z => { const d = window.__iq.dev; const k = d ? d.us / d.dpr : 1; return {x: (Z.x + Z.w/2)*k, y: (Z.y + Z.h*.3)*k}; }, F0.zone);
    await p.mouse.move(pt.x, pt.y); await p.mouse.down(); for (let i = 1; i <= 12; i++){ await p.mouse.move(pt.x, pt.y + i*18); await frames(1); } await p.mouse.up(); await frames(30);
    const F1 = await p.evaluate(() => { const Z = window.__iq.hud.scrollZone; return {off: Z ? Z.S.off : null, k: window.__iq.hud.modal && window.__iq.hud.modal.k, sy: scrollY, by: document.body.scrollTop}; });
    if (!(F1.off < F0.zone.off - 40)) bad.push(`feed: a drag down the list did not scroll it (offset ${F0.zone.off} to ${F1.off})`);
    if (F1.k !== mod0) bad.push(`feed: the drag was taken as a tap (the sheet is now ${F1.k})`);
    if (F1.sy || F1.by) bad.push('feed: the page itself moved');
    // a fling: let go while moving and it glides on
    const p2 = await p.evaluate(Z => { const d = window.__iq.dev; const k = d.us / d.dpr; return {x: (Z.x + Z.w/2)*k, y: (Z.y + Z.h*.8)*k, top: (Z.y + Z.h*.2)*k}; }, F0.zone);
    // (426, the user's yes of 24 Dec) the game takes a finger held still for 80 ms before it lifts as no fling (src/main.js up); on a
    // busy machine a slow frame between the last move and the lift made it one. Timed as the page heard it, such a gesture is made
    // again once a frame is drawn, eight times at most; a finger lifted in time that does not glide fails as before
    await p.evaluate(() => { window.__fl = {mv: 0, gap: 0}; addEventListener('pointermove', () => { window.__fl.mv = performance.now(); }, true); addEventListener('pointerup', () => { window.__fl.gap = performance.now() - window.__fl.mv; }, true); }); const o1 = 0;
    for (let k = 0; k < 8; k++){
      await p.evaluate(() => { const S = window.__iq.hud.scrollZone.S; S.off = 0; S.vel = 0; S.stick = false; }); await frames(2);
      await p.mouse.move(p2.x, p2.y); await p.mouse.down(); for (let i = 1; i <= 6; i++){ await p.mouse.move(p2.x, p2.y - i*(p2.y - p2.top)/6); await p.waitForTimeout(8); } await p.mouse.up();
      if (await p.evaluate(() => window.__fl.gap) < 75) break; await frames(20); }
    const g0 = await p.evaluate(() => window.__iq.hud.scrollZone.S.off); await frames(20); const g1 = await p.evaluate(() => window.__iq.hud.scrollZone.S.off);
    const travel = (p2.y - p2.top) / (await p.evaluate(() => window.__iq.dev.us / window.__iq.dev.dpr)), mx = await p.evaluate(() => window.__iq.hud.scrollZone.S.max);
    if (!(g1 > o1 + travel*1.15 || (g1 >= mx - 1 && o1 + travel < mx - 1))) bad.push(`feed: a fling did not glide past the finger's own travel (${Math.round(o1)} + ${Math.round(travel)} → ${Math.round(g1)})`);
    await shot('feed-scrolled'); }

  // 2. a rival guild's page, closed, goes back to RAIDS' GUILDS (OTHER GUILDS until the menu merges of 15 Dec)
  const R = await p.evaluate(async () => { const q = window.__iq, G = q.guild, r = ((G.realm.rivals || {}).list || [])[0]; if (!r) return 'no rival';
    q.hud.open({k: 'raids', tab: 'guilds', back: 'hallmap'}); await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));
    const hit = q.hud.hits.find(h => h.tip === 'rivals' && h.fn && /\bk: 'rival'/.test(String(h.fn)));
    if (!hit) return 'no rival row to tap on RAIDS, GUILDS'; hit.fn(); await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));
    if (!q.hud.modal || q.hud.modal.k !== 'rival') return 'the rival page did not open'; const F = q.hud.footInfo; if (!F) return 'no bar';
    const label = F.label; F.fn(); await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));
    const M = q.hud.modal; return M && M.k === 'raids' && M.tab === 'guilds' && typeof M.k === 'string' ? 'ok' : `closing the rival page went to ${M ? JSON.stringify(Object.keys(M)) + ' k=' + typeof M.k : 'nothing'} (its bar said ${label})`; });
  if (R !== 'ok') bad.push('rival: ' + R);

  // 3. the HALL tab from the vault level (426, the user's yes of 24 Dec: read once the screen is drawn: after each press the
  // same wait, and three frames the game itself has drawn, thirty seconds at most: on a busy machine none had been)
  const V = await p.evaluate(async () => { const q = window.__iq, H = q.hud, drew = async ms => { const n = globalThis.__IQ_FRAMEN || 0, t0 = performance.now(); await new Promise(f => setTimeout(f, ms)); while ((globalThis.__IQ_FRAMEN || 0) < n + 3 && performance.now() - t0 < 30000) await new Promise(f => requestAnimationFrame(f)); };
    H.open({k: 'hallmap'}); await drew(400); H.onBelow(); await drew(200); const was = H.hallBelow; H.open({k: 'vault', back: 'hallmap'}); await drew(100);
    H.tabTo('hall'); await drew(300); return {was, now: H.hallBelow, k: H.modal && H.modal.k}; });
  if (!V.was) bad.push('hall tab: could not go down to the vault level to test'); else if (V.now || V.k !== 'hallmap') bad.push(`hall tab: from the vault level it left the camera below (${JSON.stringify(V)})`);

  // 4. a raid: drag looks around, a tap follows
  await p.evaluate(() => { const q = window.__iq, G = q.guild; G.realm.raids.protectUntil = 0; q.raidSoon(0); for (let i = 0; i < 400 && !(G.realm.raids || {}).live; i++) q.advance(30);      /* (raiders walk from home first since iq-m5-197) */ }); await answer();
  const RD = await p.evaluate(async () => { const q = window.__iq; await new Promise(f => setTimeout(f, 1500));
    if (!q.hud.raidRun) return {err: 'no raid'}; return {cam: q.hud.raidRun.cam.slice()}; });
  if (RD.err) bad.push('raid: ' + RD.err); else {
    const m = await p.evaluate(() => { const d = window.__iq.dev; return {k: d.us / d.dpr, W: innerWidth, H: innerHeight}; });
    await p.mouse.move(m.W/2, m.H/2); await p.mouse.down(); for (let i = 1; i <= 10; i++){ await p.mouse.move(m.W/2 - i*14, m.H/2 - i*6); await frames(1); } await p.mouse.up(); await frames(4);
    const A = await p.evaluate(() => ({cam: window.__iq.hud.raidRun && window.__iq.hud.raidRun.cam.slice(), free: window.__iq.raidCam.free, look: window.__iq.hud.raidLook}));
    if (!A.free || Math.hypot(A.cam[0] - RD.cam[0], A.cam[1] - RD.cam[1]) < 1) bad.push(`raid: a drag did not move the camera (${JSON.stringify(RD.cam)} → ${JSON.stringify(A.cam)})`);
    if (!A.look) bad.push('raid: no "looking around" line on the card');
    await shot('raid-free');
    const T = await p.evaluate(async () => { const q = window.__iq, pick = () => q.hud.hits.find(z => z.fn && /onRaidFollow/.test(String(z.fn))); let h = pick(); for (let i = 0; i < 40 && !h; i++){ await new Promise(f => setTimeout(f, 250)); h = pick(); }      /* (raiders still out of sight on a slow machine: wait up to 10 s for one to tap, 12 Dec) */ if (!h) return 'no one in the raid to tap'; h.fn(); await new Promise(f => setTimeout(f, 300));
      return q.raidCam.follow != null && q.hud.raidLook && q.hud.raidLook.who ? 'ok' : 'a tap on someone did not follow them'; });
    if (T !== 'ok') bad.push('raid: ' + T);
    await shot('raid-follow');
    await p.evaluate(() => { const q = window.__iq; q.guild.realm.raids.live = null; q.guild.realm.raids.plan = null; }); await frames(4); }

  // 5. the HEROES list: a portrait shows where the hero is
  const HR = await p.evaluate(async () => { const q = window.__iq, H = q.hud; H.open({k: 'roster', back: 'hallmap'}); await new Promise(f => setTimeout(f, 300));
    for (let i = 0; i < 40 && !H.hits.some(z => z.tip === 'heroWhere'); i++) await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));      /* (the list drawn at least once: on a busy runner 300 ms could pass before its first frame, iq-m5-401) */
    /* (the Company's rows are kept on one page: when the head lines above them run long they start page two, iq-m5-401) */
    for (let pg = 1; pg < 4 && !H.hits.some(z => z.tip === 'heroWhere'); pg++){ H.modal.pg = H.modal.pg || {}; H.modal.pg.roster_all = pg; for (let i = 0; i < 6; i++) await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }
    const pins = H.hits.filter(z => z.tip === 'heroWhere'); if (!pins.length) return 'no pin on any hero row';
    const n = Object.keys(q.guild.heroes)[0]; const where = H.showHero(n); await new Promise(f => setTimeout(f, 500));
    return where && (H.follow || H.followSquad || (H.modal && H.modal.k === 'realm') || where === 'run') ? 'ok' : `showing ${n} did nothing (${where})`; });
  if (HR !== 'ok') bad.push('heroes: ' + HR);
  await shot('hero-where');

  // 6. the screen kept awake and the screensaver
  await answer();
  const S = await p.evaluate(async () => { const q = window.__iq, SV = q.saver; SV.test = true; q.hud.open({k: 'hallmap'}); await new Promise(f => setTimeout(f, 200));
    const before = q.hud.modal; SV.last = performance.now() - 1000*1800 - 7000; await new Promise(f => setTimeout(f, 900));
    const st = {on: SV.on, a: SV.a, wake: 'wakeLock' in navigator}; const c0 = q.guild.clock; q.setSpeed(1); await new Promise(f => setTimeout(f, 1500)); st.ran = q.guild.clock > c0; q.setSpeed(0); return st; });
  if (!S.on || S.a < 1) bad.push(`saver: did not come on after 30 minutes untouched (${JSON.stringify(S)})`); if (!S.ran) bad.push('saver: the game stopped underneath');
  await shot('saver');
  { const m = await p.evaluate(() => ({W: innerWidth, H: innerHeight})); const k0 = await p.evaluate(() => window.__iq.hud.modal && window.__iq.hud.modal.k);
    await p.mouse.click(m.W/2, m.H - 20); await frames(4);
    const W = await p.evaluate(() => ({on: window.__iq.saver.on, k: window.__iq.hud.modal && window.__iq.hud.modal.k}));
    if (W.on) bad.push('saver: a touch did not wake it'); if (W.k !== 'hallmap') bad.push(`saver: waking did not put back the screen (${W.k})`); }
  // the SETTINGS sheet (the user, 11 Nov: "with ability to change settings"): NEVER keeps the screen lit, 15 MIN brings the saver sooner, kept in the save
  const ST = await p.evaluate(async () => { const q = window.__iq, H = q.hud, SV = q.saver, out = []; H.open({k: 'settings', prev: {k: 'guild'}}); await new Promise(f => setTimeout(f, 300));
    const tabs = H.hits.filter(z => z.tip === 'saverAfter' && z.fn), locks = H.hits.filter(z => z.tip === 'phoneLock' && z.fn);
    if (tabs.length !== 4 || locks.length !== 2) out.push(`the sheet shows ${tabs.length} screensaver choices and ${locks.length} lock choices`);
    tabs[3] && tabs[3].fn(); await new Promise(f => setTimeout(f, 200));
    if (!q.guild.settings || q.guild.settings.saver !== 0) out.push('NEVER was not kept in the save');
    SV.last = performance.now() - 1000*7200; await new Promise(f => setTimeout(f, 600)); if (SV.on) out.push('NEVER still brought the screensaver on');
    tabs[0] && tabs[0].fn(); await new Promise(f => setTimeout(f, 100)); SV.last = performance.now() - 1000*(900 + 10); await new Promise(f => setTimeout(f, 600));
    if (!SV.on) out.push('15 MIN did not bring the screensaver on after 15 minutes');
    q.guild.settings = null; SV.last = performance.now(); SV.on = false; SV.a = 0; return out; });
  for (const x of ST) bad.push('settings: ' + x);
  await p.evaluate(() => { window.__iq.saver.test = false; });
  // 7. speech in the dungeon (the user's photo, 11 Nov): every bubble drawn whole on the screen, clear of the cards, the map,
  // the speed buttons, the chronicle and the party panel
  for (const [seed, site] of [[4242, 'palewatch'], [77, 'gallows'], [913, 'sexton']]){
    const B = await p.evaluate(async ([seed, site]) => { const q = window.__iq; q.hud.modal = null; try { q.testRun({seed, site}); } catch (e){ return {err: String(e)}; } q.hud.modal = null; q.setSpeed(2);
      globalThis.__IQ_BUBBLES = []; const t0 = performance.now(); while (performance.now() - t0 < 9000 && q.run && !q.run.result){ await new Promise(r => setTimeout(r, 120)); q.hud.modal = null; }
      const A = globalThis.__IQ_BUBBLES; globalThis.__IQ_BUBBLES = null; q.setSpeed(0); return {list: A, boxes: (q.hud.runBoxes || []).length}; }, [seed, site]);
    if (B.err){ bad.push(`bubbles: the test contract at ${site} did not start: ${B.err}`); continue; }
    if (!B.boxes) bad.push('bubbles: the dungeon HUD recorded no boxes for speech to keep clear of');
    for (const b of B.list){ if (b.x < 0 || b.x + b.w > b.W || b.y < 0 || b.y + b.h > b.H){ bad.push(`bubbles: one cut by the screen's edge at ${b.x},${b.y} ${b.w}x${b.h} (${site})`); break; }
      const o = b.avoid.find(q => b.x < q.x + q.w && b.x + b.w > q.x && b.y < q.y + q.h && b.y + b.h > q.y); if (o){ bad.push(`bubbles: one drawn under a HUD box at ${o.x},${o.y} ${o.w}x${o.h} (${site})`); break; } }
    if (process.env.V) console.log(site, B.list.length, 'bubbles');
    if (seed === 4242) await shot('bubbles'); }
  // the epic's card on the realm map (the full UI audit, 11 Nov: a town's name drawn under it on an iPhone SE): the map
  // looked at with each lasting place under the card, no label's words under the card's
  { const E = await p.evaluate(async () => { const q = window.__iq, out = []; q.hud.modal = null; q.hud.showResult = null; try { await q.testEpic('karrow', {ask: true}); } catch (e){ return ['no epic to ask: ' + e]; }
      q.hud.open({k: 'realm', co: true}); await new Promise(r => setTimeout(r, 800)); const W = await import('/src/sim/world.js'), M = q.realmMap;
      for (const P of Object.values(W.PLACES).slice(0, 40)){ if (P.x == null) continue; M.glide = null; M.follow = false; M.focus(P.x, P.y + 4);
        globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()}; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const A = globalThis.__IQ_AUDIT; A.on = false; const card = A.texts.filter(t => /AN EPIC JOURNEY/.test(t.str))[0]; if (!card) continue;
        const cardT = A.texts.filter(t => t.seq > card.seq), lab = A.texts.filter(t => t.seq < card.seq && t.y > card.y);
        for (const a of lab) for (const b of cardT) if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h){ out.push(`"${a.str}" under the epic's card ("${b.str}") with the map at ${P.name}`); break; }
        if (out.length) break; }
      q.guild.realm.epics.ask = null; return out; });
    for (const x of E) bad.push('epic card: ' + x); }
  for (const e of errs) bad.push('page error: ' + e);
  await b.close();
  if (bad.length){ for (const x of bad) console.log('FAIL ' + x); process.exit(1); }
  console.log('the 11 Nov notes work');
})().catch(e => { console.log('FAIL ' + e.stack); process.exit(1); });
