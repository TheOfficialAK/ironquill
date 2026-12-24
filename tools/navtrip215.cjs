// The navigation round trip (iq-m5-215, the history audit's recommendation 5 and prevention kind 7, signed off 11 Nov:
// "views not returning to the right place": a grey overlay left after a sheet, a sheet in another town jumping to Greywater,
// the HALL tab not leaving the vault, a blank sheet after a guild page). From the table of sheets (src/view/sheets.js):
//   round trips  for every sheet and every place its row says opens it, the game is put in that place, the button there
//                that really opens the sheet is found (each target pressed with the guild and the HUD put back), pressed,
//                and the sheet closed by the bar at its foot; the scene, the town, the camera, the lit tab and the sheet
//                stack must be as they were
//   tabs         every tab pressed from every scene (the realm map, the Company's map, the Guild Quarter and its vault level,
//                a town, a dungeon): each lands at its home (COMPANY the Company where it is, HEROES the heroes, MAP the
//                realm to browse, HALL the Quarter above ground, GUILD the Guild screen) with its tab lit and no sheet under it
//   blank sheets the HUD's guard (src/view/hud.js drawModalBody): no sheet drew nothing on the way (hud.faults)
// Usage: node tools/navtrip215.cjs [port] [shotdir]   (prints "navigation round trips hold" when all is well)
const { chromium } = require('./police/fixedguild.cjs');
const PORT = process.argv[2] || process.env.PORT || 8765, OUT = process.argv[3] || null;
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true;
    let k = 0; while (!q.run && k++ < 300) q.advance(300); while (q.run && !q.run.result) q.step(200); let j = 0; while ((!q.run || q.run.result) && j++ < 600) q.advance(300); q.step(600); q.hud.modal = null; q.hud.showResult = null; });
  const R = await p.evaluate(async () => {
    const q = window.__iq, H = q.hud, SH = await import('/src/view/sheets.js'), out = {fail: [], skip: [], none: [], ok: 0, tabs: 0};
    const frames = n => new Promise(r => { const f = () => (n-- <= 0 ? r() : requestAnimationFrame(f)); f(); });
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    // (426, the user's yes of 24 Dec: read once the screen is drawn) the sheet on top has drawn the bar at its own foot, ten seconds
    // at most: on a busy machine the bar still on the screen could be the sheet's before it, and nothing was pressed. A sheet that
    // never draws its bar is left open and fails as before
    const drawn = async () => { for (const t0 = performance.now(); H.modal && !isScene(H.modal.k) && !(H.footInfo && H.footInfo.of === H.modal) && performance.now() - t0 < 10000;) await frames(1); };
    const isScene = k => !!SH.SCENES[k];
    // the place on screen, as the player would see it: the scene, the town, the camera, the lit tab, the sheets
    const camOf = () => { const m = H.mode, C = m === 'realm' ? q.realm.cam : m === 'hall' ? q.hall.cam : m === 'town' && q.townOf ? (q.townOf(H.townPlace) || {}).cam : null; return C ? [Math.round(C[0]), Math.round(C[1])] : null; };
    const KEYS = ['id', 'place', 'tab', 'name', 'key', 'co', 'svc', 'unit'];
    const stackOf = () => { const st = []; for (let m = H.modal; m; m = m.prev){ const o = {k: m.k}; for (const k of KEYS) if (m[k] != null && typeof m[k] !== 'object') o[k] = m[k]; if (m.back && typeof m.back !== 'object') o.back = m.back; st.push(o); } return JSON.stringify(st); };
    const snap = () => ({mode: H.mode, stack: stackOf(), town: H.mode === 'town' ? H.townPlace : null, cam: camOf(), lit: H.navLit, co: H.realmCo, below: !!H.hallBelow});
    const same = (a, b) => { const d = []; for (const k of ['mode', 'stack', 'town', 'lit', 'co', 'below']) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) d.push(`${k} ${JSON.stringify(a[k])} became ${JSON.stringify(b[k])}`);
      if (a.cam && b.cam && Math.hypot(a.cam[0] - b.cam[0], a.cam[1] - b.cam[1]) > 3) d.push(`the camera moved from ${a.cam} to ${b.cam}`); return d; };
    const settle = async () => { await frames(3); let last = JSON.stringify(camOf()); for (let i = 0; i < 40; i++){ await frames(2); const now = JSON.stringify(camOf()); if (now === last) break; last = now; } };
    const clean = () => { H.modal = null; H.showResult = null; H.note = null; H.tipOpen = null; H.cardOpen = null; H.follow = null; H.followSquad = null; H.npc = null; if (q.run && !q.run.result && H.mode !== 'run') {} };
    // what a sheet needs to be opened on its own as a place to start from
    const G = q.guild, hero0 = Object.keys(G.heroes)[0], RE = await import('/src/sim/realm.js'), site0 = (RE.SITES.find(s => G.realm.sites[s.id] && G.realm.sites[s.id].state === 'charted') || RE.SITES[0]).id;
    const PARAMS = {room: {id: 'archive'}, site: {id: site0}, place: {id: 'town'}, ghero: {name: hero0}, svcs: {place: 'town'}, svc: {place: 'town', svc: 'market'}, quests: {}, life: {}, group: {unit: {k: 'company'}}};
    const NEEDS_RUN = new Set(['run', 'hero', 'item', 'supply', 'contract', 'boss', 'map', 'log']);
    const goScene = async k => { clean();
      if (k === 'realm'){ H.open({k: 'realm'}); } else if (k === 'hallmap'){ H.tabTo('hall'); } else if (k === 'town'){ H.open({k: 'town', place: 'town'}); for (let i = 0; i < 300 && !q.townReady('town'); i++) await sleep(100); }
      else if (k === 'run'){ if (!q.run || q.run.result){ q.testRun({seed: 4300, site: 'palewatch'}); q.step(30); } H.modal = null; }
      else return false;
      await settle(); return true; };
    const goPlace = async src => { const [k, sub] = src.split('>');
      if (isScene(k)) return k !== 'camp' && k !== 'bivouac' && (await goScene(k));
      const row = SH.SHEETS[k]; if (!row) return false; const tab = row.tab || 'guild';
      if (NEEDS_RUN.has(k)){ await goScene('run'); } else if (tab === 'company'){ await goScene('realm'); } else { clean(); H.tabTo(tab === 'map' ? 'map' : tab); await settle(); }
      if (!H.modal || H.modal.k !== k){ const cur = H.modal, o = Object.assign({k}, PARAMS[k] || {}); if (cur && !isScene(cur.k)) o.prev = cur; else if (cur && isScene(cur.k)) o.back = cur.k; H.open(o); }
      if (sub) H.modal.tab = sub; await settle(); return H.modal && H.modal.k === k; };
    // a target on the screen that opens sheet x: each pressed with the guild and the HUD put back
    const back = (t, v) => { if (Array.isArray(v)){ if (!Array.isArray(t)) return v; t.length = v.length; for (let i = 0; i < v.length; i++) t[i] = back(t[i], v[i]); return t; }
      if (v && typeof v === 'object'){ if (!t || typeof t !== 'object' || Array.isArray(t)) return v; for (const k of Object.keys(t)) if (!(k in v)) delete t[k]; for (const k of Object.keys(v)) t[k] = back(t[k], v[k]); return t; } return v; };
    const findOpener = x => { const area = (q.dev.W/q.dev.us)*(q.dev.H/q.dev.us), m0 = H._modal, gs = JSON.stringify(G), FIELDS = ['sel', 'note', 'tipOpen', 'cardOpen', 'follow', 'followSquad', 'npc', 'mode', 'watchScene'], keep = {}; for (const f of FIELDS) keep[f] = H[f];
      const ons = Object.keys(H).filter(k => /^on[A-Z]/.test(k) && typeof H[k] === 'function'), orig = {}; for (const k of ons){ orig[k] = H[k]; H[k] = () => {}; }
      let hit = null; try { for (const h of H.hits.slice()){ if (!h.fn || h.bg || h.keep || h.w*h.h > .3*area || (H.navHits || []).some(n => n.x === h.x && n.y === h.y) || (H.footInfo && h.fn === H.footInfo.fn)) continue;      /* (the tab bar and the sheet's own bar are not a way to the sheet) */ const ghost = H._ghost; H._ghost = true; try { h.fn(); } catch (e) {} H._ghost = ghost;
          const now = H._modal, ok = now && now.k === x; H._modal = m0; for (const f of FIELDS) H[f] = keep[f]; if (JSON.stringify(G) !== gs) back(G, JSON.parse(gs)); if (ok){ hit = h; break; } } }
      finally { for (const k of ons) H[k] = orig[k]; } return hit; };
    H.faults = [];
    // round trips
    for (const [x, row] of Object.entries(SH.SHEETS)) for (const f of row.from || []){ if (f.startsWith('tab:')) continue;
      const src = f.split('>')[0]; if (src === 'camp' || src === 'bivouac' || SH.SHEETS[src] && !SH.SHEETS[src].name && !PARAMS[src] && !NEEDS_RUN.has(src)){ out.skip.push(`${src} → ${x}`); continue; }
      let ok = false; try { ok = await goPlace(f); } catch (e){ out.fail.push(`${f} → ${x}: the place could not be opened (${String(e).split('\n')[0]})`); continue; }
      if (!ok){ out.skip.push(`${f} → ${x}`); continue; }
      const h = findOpener(x); if (!h){ out.none.push(`${f} → ${x}`); continue; }
      // tabs of one sheet (HEROES · STASH · TAVERN · RELICS): closing any closes the whole sheet, so the trip ends where closing
      // the place itself would; a way back up to the sheet that opened the place (the queue's BUILD) ends as that sheet does
      const SIB = ['roster', 'stash', 'recruits', 'relics'], sib = SIB.includes(src) && SIB.includes(x), up = ((SH.SHEETS[src] || {}).from || []).some(z => z.split('>')[0] === x);
      let want = null; if (sib || up){ const keepM = H._modal, F0 = H.footInfo; if (F0 && F0.of === keepM){ const g0 = H._ghost; H._ghost = true; F0.fn(); H._ghost = g0; await frames(2); await settle(); want = snap(); H.modal = keepM; await frames(2); await settle(); } }
      const real0 = snap(), srcM = H._modal; h.fn(); await frames(3); await drawn(); const s0 = want && !(sib === false && H.modal && H.modal.prev === srcM) ? want : real0; const opened = H.modal ? {k: H.modal.k, back: typeof H.modal.back === 'object' ? 'obj:' + (H.modal.back && H.modal.back.k) : H.modal.back, prev: H.modal.prev ? H.modal.prev.k : null, bar: H.footInfo && H.footInfo.label, tip: typeof h.tip === 'string' ? h.tip : null, mode: H.mode} : null;
      if (!H.modal || H.modal.k !== x){ out.fail.push(`${f} → ${x}: its button opened ${H.modal ? "'" + H.modal.k + "'" : 'nothing'}`); continue; }
      for (let i = 0; i < 4; i++){ const F = H.footInfo; if (!F || F.of !== H.modal) break; const inner = F.inner; F.fn(); await frames(2); if (!inner) break; await drawn(); }
      await settle(); const s1 = snap(), d = same(s0, s1);
      if (d.length) out.fail.push(`${f} → ${x} and back: ${d.join('; ')}  [opened ${JSON.stringify(opened)}, after: mode ${H.mode}]`); else out.ok++; }
    // every tab from every scene
    const HOME = {heroes: m => m && m.k === 'roster' && !m.prev, map: m => m && m.k === 'realm' && !m.co && H.mode === 'realm', hall: m => m && m.k === 'hallmap' && H.mode === 'hall' && !H.hallBelow, guild: m => m && m.k === 'guild' && !m.prev};
    clean(); H.tabTo('company'); await settle(); const companyHome = snap();
    const FROM = [['the realm map', () => goScene('realm')], ['the Guild Quarter', () => goScene('hallmap')], ['the vault level', async () => { await goScene('hallmap'); if (q.hall.below != null){ q.hall.cam = [q.hall.L && q.hall.L.raid ? q.hall.L.raid.zoneX + 6 : 60, 10]; } await settle(); return true; }], ['a town', () => goScene('town')], ['a dungeon', () => goScene('run')], ['the Guild screen', async () => { clean(); H.tabTo('guild'); await settle(); return true; }], ['a sheet over a sheet', async () => { clean(); H.tabTo('guild'); H.open({k: 'charter', prev: H.modal}); await settle(); return true; }]];
    for (const [where, go] of FROM) for (const t of SH.TABS){ if (!(await go())) continue; H.tabTo(t); await settle(); out.tabs++;
      const m = H.modal, lit = H.navLit;
      if (lit !== t) out.fail.push(`the ${SH.TAB_WORD[t]} tab pressed from ${where} lights ${lit || 'nothing'}`);
      if (t === 'company'){ const s = snap(); if (s.mode !== companyHome.mode || JSON.stringify(JSON.parse(s.stack).map(z => z.k)) !== JSON.stringify(JSON.parse(companyHome.stack).map(z => z.k))) out.fail.push(`COMPANY pressed from ${where} lands on ${s.mode} ${s.stack}, not where the Company is (${companyHome.mode} ${companyHome.stack})`); }
      else if (!HOME[t](m)) out.fail.push(`the ${SH.TAB_WORD[t]} tab pressed from ${where} lands on ${m ? "'" + m.k + "'" + (m.prev ? ' over ' + m.prev.k : '') : 'nothing'} in ${H.mode}${H.hallBelow ? ' (the vault level)' : ''}`); }
    for (const F of H.faults || []) out.fail.push(`the sheet '${F.k}' drew nothing and was closed by the HUD's guard`);
    return out; });
  if (OUT){ require('fs').mkdirSync(OUT, {recursive: true}); await p.screenshot({path: `${OUT}/navtrip_last.png`}); }
  for (const l of R.fail) console.log('FAIL ' + l);
  console.log(`${R.ok} round trips held, ${R.tabs} tabs pressed; ${R.none.length} with no button on screen (the state had none to show): ${R.none.join(', ')}`);
  console.log(`skipped (a place this state cannot show, or a sheet needing its own subject): ${R.skip.join(', ')}`);
  if (errs.length) console.log('FAIL page errors: ' + errs.slice(0, 5).join(' | '));
  console.log(R.fail.length || errs.length ? `${R.fail.length + errs.length} navigation faults` : 'navigation round trips hold');
  await b.close();
})();
