// The Company's GO HERE check (iq-m5-052, the user's points 5 and 6): in the real game at phone size, a finger presses
// COMPANY: GO HERE NEXT on a site's sheet, on a town's sheet from the realm map, and a contract on the Company sheet's
// NEXT STOP tab, with the Company resting at the hall, in a town and at a dungeon's camp; each press must set the next
// stop, and the Company must then set out for it (and nowhere else) once rested and fit.
// Needs the local server (python3 -m http.server 8765, or PORT=...) and Playwright. Usage: node tools/gohere.cjs [shotdir]
// Prints "GO HERE works" when every case passes; exits 1 otherwise.
const { chromium } = require('playwright');
const OUT = process.argv[2] || null, PORT = process.env.PORT || 8765;
(async () => {
  if (OUT) require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} });
  // where on the page a line of the sheet's text is drawn (the UI audit's record of every text drawn)
  const find = label => p.evaluate(async label => { globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()};
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const A = globalThis.__IQ_AUDIT; A.on = false; globalThis.__IQ_AUDIT = null;
    const t = A.texts.find(z => z.str.trim() === label); if (!t) return null; const k = innerWidth / t.c; return {x: (t.x + t.w/2)*k, y: (t.y + 4)*k}; }, label);
  const press = async label => { await p.waitForTimeout(700); const at = await find(label); if (!at) return false; await p.mouse.click(at.x, at.y); await p.waitForTimeout(300); return true; };
  // the Company resting somewhere, ready in a few hours
  const restAt = (place, hours) => p.evaluate(async ([place, hours]) => { const q = window.__iq, G = q.guild; q.setSpeed(0); q.hud.modal = null; G.realm.next = null;
    for (const h of Object.values(G.heroes)){ h.injuredUntil = 0; h.graveUntil = 0; } G.realm.rejoin = []; if (G.realm.raids){ G.realm.raids.plan = null; G.realm.raids.live = null; }
    const C = G.company.members.slice(); G.realm.trip = {phase: 'home', place, party: C, carry: [], stand: {}, arrived: G.clock, readyAt: G.clock + hours*75, events: [], mods: {}, why: 'rests'};
    if (place === 'hall') G.realm.trip.party = C; return true; }, [place, hours]);
  // run the clock until the Company is on the road; where it is going
  const until = () => p.evaluate(() => { const q = window.__iq, G = q.guild; for (let i = 0; i < 400; i++){ const T = G.realm.trip; if (T && T.phase !== 'home') break; q.advance(75); } const T = G.realm.trip; return {phase: T.phase, to: T.site || T.dest, next: G.realm.next}; });
  const site = await p.evaluate(async () => { const R = await import('/src/sim/realm.js'), G = window.__iq.guild; return R.SITES.filter(s => !R.blocked(G, s)).map(s => s.id); });
  const fails = [], cases = [];
  for (const [where, sheet] of [['hall', 'site'], ['town', 'site'], [site[0], 'site'], ['hall', 'place'], ['millbrook', 'place'], ['hall', 'next'], ['hall', 'map']]){
    await restAt(where, 3);
    const want = sheet === 'place' ? (where === 'millbrook' ? 'town' : 'millbrook') : site.find(s => s !== where);
    await p.evaluate(([sheet, want]) => { const q = window.__iq; q.hud.open({k: 'realm'}); if (sheet === 'site') q.hud.open({k: 'site', id: want, back: 'realm'}); else if (sheet === 'place') q.hud.open({k: 'place', id: want, back: 'realm'}); else { q.hud.open({k: 'company'}); q.hud.modal.tab = 'next'; } }, [sheet, want]);
    let ok;
    if (sheet === 'next'){ const nm = await p.evaluate(async want => (await import('/src/sim/realm.js')).siteById(want).name, want); ok = await press(nm) && await press('COMPANY: GO HERE NEXT'); }      // (iq-m5-334n: a row opens its card)
    else if (sheet === 'map'){ ok = await press('PICK ON THE MAP');      // PICK ON THE MAP (iq-m5-334n): the map in its choosing mode, a tap on the place
      if (ok){ await p.evaluate(async want => { const q = window.__iq, co = await import('/src/sim/company.js'); if (q.hud.onRealmPoint) q.hud.onRealmPoint(co.placePt(want)); }, want); await p.waitForTimeout(1800);
        const k = await p.evaluate(async () => { globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()}; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const A = globalThis.__IQ_AUDIT; A.on = false; globalThis.__IQ_AUDIT = null; const t = A.texts.find(z => z.str.trim() === 'CHOOSE THE NEXT STOP'); return t ? innerWidth / t.c : null; });
        const at = await p.evaluate(want => { const z = window.__iq.hud.hits.find(h => h.pid === want); return z ? {x: z.x + z.w/2, y: z.y + z.h/2 - 6} : null; }, want);
        if (!at || !k) ok = false; else { await p.mouse.click(at.x*k, at.y*k); await p.waitForTimeout(400); } } }
    else ok = await press('COMPANY: GO HERE NEXT');
    if (OUT) await p.screenshot({path: `${OUT}/gohere-${sheet}-${where}.png`});
    const N = await p.evaluate(() => window.__iq.guild.realm.next);
    if (!ok){ fails.push(`${sheet} sheet at ${where}: no GO HERE button drawn`); continue; }
    if (!N || N.place !== want){ fails.push(`${sheet} sheet at ${where}: pressing GO HERE did not set the next stop (${JSON.stringify(N)})`); continue; }
    const why = await p.evaluate(async () => { const m = await import('/src/sim/trip.js'); return m.pickWait(window.__iq.guild); });
    const r = await until(); cases.push(`${sheet} sheet, resting at ${where}: picked ${want}; ${why ? `waits (${why}), then ` : ''}sets out for ${r.to}`);
    if (r.to !== want) fails.push(`${sheet} sheet at ${where}: picked ${want}, but the Company set out for ${r.to}`);
  }
  await b.close();
  for (const l of cases) console.log('  ' + l);
  if (errs.length) fails.push(...errs.slice(0, 3).map(e => 'page error: ' + e));
  if (fails.length){ for (const f of fails) console.log('FAIL ' + f); process.exitCode = 1; } else console.log('GO HERE works');
})();
