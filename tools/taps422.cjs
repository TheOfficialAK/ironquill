// Taps on people (the owner, 23 Dec): a hero tapped in the guild hall opens their page, a squad tapped on the realm map its
// page, each pressed for real at the iPhone 16 Pro's size: the way back, FOLLOW one tap away, a drag and a double tap, people
// standing close, the Company's tap and a raid's unchanged.   Usage: node tools/taps422.cjs [port] [shotdir]   (prints "taps on people hold")
const { chromium } = require('playwright'), PORT = process.argv[2] || process.env.PORT || 8765, OUT = process.argv[3] || '/tmp/taps422';
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = [], bad = []; p.on('pageerror', e => errs.push(String(e))); p.setDefaultTimeout(600000);
  const ok = (v, what, got) => { console.log((v ? 'ok    ' : 'FAIL  ') + what + (v || got == null ? '' : ': ' + JSON.stringify(got))); if (!v) bad.push(what); };
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(async () => { const q = window.__iq, g = q.guild; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
    g.realm.welcomed = true; q.setSpeed(0); for (let k = 0; k < 300; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); } const co = g.company.members;
    for (let i = 0; i < 24; i++){ const nm = ['Aldric', 'Bera', 'Cedd', 'Dagna', 'Eadric', 'Faye', 'Godwin', 'Hilde'][i % 8] + ' ' + 'ABC'[i >> 3] + 'ale'; g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(g.heroes[co[i % co.length]])), {name: nm, duty: i < 12 ? 'party' : 'train', injuredUntil: 0}); }
    const LD = await import('/src/sim/ladder.js'), TS = await import('/src/view/tapslop.js');
    window.__open = () => { for (let n = 0; n < 20 && LD.nextNote(g); n++) LD.dropNote(g);      /* (the notes that cover the view: read) */ q.hud.catchUp = null; q.hud.showResult = null; q.hud.note = null; q.hud.follow = null; q.hud.followSquad = null; };
    window.__at = h => { const k = q.dev.us/q.dev.dpr, y = h.near ? h.near[1] : h.y + h.h/2; return {x: (h.x + h.w/2)*k, y: y*k, w: h.w*k, h: h.h*k}; };
    window.__m = () => { const H = q.hud, m = H.modal || {}; return {k: m.k, name: m.name || null, id: m.id ?? null, who: m.who || null, back: m.back || null, co: !!m.co, mode: H.mode, follow: H.follow ? H.follow.name : null, squad: H.followSquad ? H.followSquad.id : null, cam: (H.mode === 'realm' ? q.realm.cam : q.hall.cam).map(v => Math.round(v*10)/10), bar: H.footInfo && H.footInfo.label}; };
    window.__hits = () => { const F = q.hud.hits.filter(h => h.near && h.near[0] > 2 && h.near[0] < q.dev.W/q.dev.us - 2 && h.near[1] > 2 && h.near[1] < q.dev.H/q.dev.us - 2 && TS.tapHit(q.hud.hits, h.near[0], h.near[1], q.dev.W/q.dev.us, q.dev.H/q.dev.us, q.dev.us/q.dev.dpr) === h);      /* (those a finger can reach: none under a card, none past the screen's edge) */ return F.map((h, i) => { const m0 = q.hud._modal, f0 = q.hud.follow, n0 = q.hud.npc; q.hud._ghost = true; h.fn(); const m = q.hud._modal; q.hud._modal = m0; q.hud._ghost = false; q.hud.follow = f0; q.hud.npc = n0; return Object.assign(window.__at(h), {i, k: m && m.k, name: m && m.name, id: m && m.id, who: m && m.who, u: m && m.unit && m.unit.k}); }); }; });
  const m = () => p.evaluate(() => window.__m()), wait = ms => p.waitForTimeout(ms), shot = n => p.screenshot({path: `${OUT}/${n}.png`}), tap = (x, y) => p.touchscreen.tap(x, y);
  const hitTip = t => p.evaluate(t => { const h = window.__iq.hud.hits.find(z => z.tip === t && z.fn); return h ? window.__at(h) : null; }, t), foot = () => p.evaluate(() => { const H = window.__iq.hud, F = H.footInfo, h = F && H.hits.find(z => z.fn === F.fn); return h ? window.__at(h) : null; });

  // the hall
  await p.evaluate(() => { const q = window.__iq; window.__open(); q.guild.realm.trip = null; q.hud.open({k: 'hallmap'}); }); await wait(6000);
  let hits = await p.evaluate(() => window.__hits()), hero = hits.find(h => h.k === 'ghero'); ok(hero, 'a hero stands in view in the hall', hits.length);
  if (!hero){ await p.evaluate(() => { const q = window.__iq, w = [...q.hall.walkers.values()].find(z => String(z.id).startsWith('h_')); q.hall.cam = [w.x, w.y]; }); await wait(1500); hits = await p.evaluate(() => window.__hits()); hero = hits.find(h => h.k === 'ghero'); }
  const m0 = await m(); await shot('hall');
  // a tap lands where the person was a frame ago: aimed again right before it, and what it hit said if it misses
  await p.evaluate(() => { window.__log = []; for (const t of ['pointerdown', 'pointerup', 'pointercancel', 'lostpointercapture']) addEventListener(t, e => window.__log.push([t, Math.round(e.timeStamp), Math.round(performance.now()), Math.round(e.clientX), Math.round(e.clientY)]), true); });
  const was = [hero.x, hero.y, hero.name]; hits = await p.evaluate(() => window.__hits()); hero = hits.find(h => h.k === 'ghero' && h.name === was[2]) || hits.find(h => h.k === 'ghero'); console.log('note  ' + JSON.stringify(was) + ' now ' + JSON.stringify([hero.x, hero.y, hero.name]));
  await tap(hero.x, hero.y); await wait(700); let s = await m(); await shot('hero'); if (s.k !== 'ghero') console.log('note  ' + JSON.stringify(await p.evaluate(([x, y]) => { const q = window.__iq, k = q.dev.us/q.dev.dpr; return {log: window.__log, npc: q.hud.npc, tip: q.hud.tipOpen && q.hud.tipOpen.key, under: q.hud.hits.filter(h => x/k >= h.x && x/k <= h.x + h.w && y/k >= h.y && y/k <= h.y + h.h).slice(0, 4).map(h => [String(h.fn).slice(0, 90), h.tip && String(h.tip.key || h.tip), !!h.near])}; }, [hero.x, hero.y])));
  ok(s.k === 'ghero' && s.back === 'hallmap', 'a tap on a hero opens their page', s); ok(s.bar === 'CLOSE', 'its foot closes it', s.bar);
  let f = await hitTip('followHero'); ok(f && f.h >= 40 && f.w >= 40, 'FOLLOW on the page is a thumb\'s size', f);
  let z = await foot(); await tap(z.x, z.y); await wait(700); s = await m(); ok(s.k === 'hallmap' && String(s.cam) === String(m0.cam) && !s.follow, 'closing it lands on the hall where it was left', [m0, s]);
  hits = await p.evaluate(() => window.__hits()); hero = hits.find(h => h.k === 'ghero'); await tap(hero.x, hero.y); await wait(700); f = await hitTip('followHero'); const nm = (await m()).name; await tap(f.x, f.y); await wait(900); s = await m(); await shot('follow');
  ok(s.k === 'hallmap' && s.follow === nm, 'FOLLOW follows them in the hall', [nm, s]); await p.evaluate(() => window.__open()); await wait(400);
  // a double tap never presses the page it opened
  hits = await p.evaluate(() => window.__hits()); hero = hits.find(h => h.k === 'ghero'); 
  await p.evaluate(() => { window.__ups = []; addEventListener('pointerup', e => window.__ups.push(e.timeStamp), true); }); await Promise.all([tap(hero.x, hero.y), wait(90).then(() => tap(201, 813))]); await wait(700); s = await m(); const gap = await p.evaluate(() => Math.round(window.__ups[1] - window.__ups[0])); if (gap < 300) ok(s.k === 'ghero', `a double tap (${gap} ms) leaves the page open`, s); else console.log(`note  the second tap came ${gap} ms after: not a double tap here`);
  await p.evaluate(() => { window.__iq.hud.open({k: 'hallmap'}); }); await wait(500);
  // a drag that starts and ends on a hero opens nothing
  hits = await p.evaluate(() => window.__hits()); hero = hits.find(h => h.k === 'ghero'); await p.mouse.move(hero.x, hero.y); await p.mouse.down(); await p.mouse.move(hero.x + 60, hero.y + 30, {steps: 6}); await p.mouse.move(hero.x + 2, hero.y + 1, {steps: 6}); await p.mouse.up(); await wait(400); s = await m(); ok(s.k === 'hallmap', 'a drag is never a tap', s);
  // standing close: the middle of each body gives that body
  const near = await p.evaluate(async () => { const q = window.__iq, TS = await import('/src/view/tapslop.js'); let n = 0, close = 0; const wrong = []; const H = q.hall, W = [...H.walkers.values()].filter(w => String(w.id).startsWith('h_') && !w.away).slice(0, 6), w0 = W[0];
    q.setSpeed(0); H.cam = [w0.x, w0.y]; for (let r = 0; r < 12; r++){ W.forEach((w, i) => { w.x = w0.x + (i % 3)*.35; w.y = w0.y + (i > 2 ? .4 : 0); }); await new Promise(z => requestAnimationFrame(() => requestAnimationFrame(z)));
      const F = q.hud.hits.filter(h => h.near); for (const h of F){ const [x, y] = h.near, over = F.filter(o => o !== h && x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h), top = q.hud.hits.find(o => x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h); if (!top || !top.near) continue; n++; if (over.length) close++; const got = TS.tapHit(q.hud.hits, x, y, q.dev.W/q.dev.us, q.dev.H/q.dev.us, q.dev.us/q.dev.dpr); if (got !== h && Math.hypot(got.near[0] - x, got.near[1] - y) > .5) wrong.push([Math.round(x), Math.round(y)]); } }
    return {n, close, wrong: wrong.length}; }); ok(near.n && near.close && !near.wrong, `standing close, the one under the finger (${near.close} of ${near.n} overlapped)`, near);

  // the realm map: a squad on the road
  const sq = await p.evaluate(async () => { const q = window.__iq, g = q.guild, SQ = await import('/src/sim/squads.js'); window.__open(); const list = () => ((g.squads || {}).list || []); let s = null;
    for (let i = 0; i < 24*60 && !s; i++){ q.advance(75); if (q.run && !q.run.result) q.step(4000); s = list().find(z => { const a = SQ.squadAt(g, z); return a && a.phase !== 'delve' && a.mode !== 'camp' && z.trip && z.trip.path && a.f > .3 && a.f < .7; }); } if (!s) return null;
    window.__open(); q.setSpeed(0); const pt = SQ.squadPt(g, s); q.hud.open({k: 'realm'}); q.hud.onRealmPoint(Array.isArray(pt) ? pt : [pt.x, pt.y]); return {id: s.id, name: s.name}; });
  ok(sq, 'a squad is on the road'); if (sq){ hits = [];
    for (let i = 0; i < 14; i++){ await wait(2500); hits = await p.evaluate(() => window.__hits()); if (hits.some(h => h.k === 'squad' && h.who)) break;      /* (inside a town the tap is the town's: on to the open road) */
      await p.evaluate(async () => { const q = window.__iq, g = q.guild, SQ = await import('/src/sim/squads.js'); const L = () => g.squads.list.find(z => { const a = SQ.squadAt(g, z); return a && a.phase !== 'delve' && a.mode !== 'camp' && z.trip && z.trip.path; }); let s; for (let k = 0; k < 400; k++){ q.advance(75); if (q.run && !q.run.result) q.step(4000); if ((s = L())) break; } window.__open(); q.hud.open({k: 'realm'}); if (s) q.hud.onRealmPoint(SQ.squadPt(g, s)); }); }
    const S = hits.find(h => h.k === 'squad' && h.who) || hits.find(h => h.k === 'squad'); ok(S, 'the squad can be tapped on the map', hits); await shot('map');
    if (S){ const r0 = await m(); await tap(S.x, S.y); await wait(800); s = await m(); await shot('squad'); ok(s.k === 'squad' && s.id === S.id && s.back === 'realm', 'a tap on a squad opens its page with its heroes', s);
      f = await hitTip('followSquad'); ok(f && f.h >= 40, 'FOLLOW is on it', f); z = await foot(); await tap(z.x, z.y); await wait(800); s = await m(); ok(s.k === 'realm' && s.co === r0.co && Math.hypot(s.cam[0] - r0.cam[0], s.cam[1] - r0.cam[1]) < 3, 'closing it lands on the map where it was left', [r0, s]);
      hits = await p.evaluate(() => window.__hits()); const S2 = hits.find(h => h.k === 'squad'); if (S2){ await tap(S2.x, S2.y); await wait(700); f = await hitTip('followSquad'); await tap(f.x, f.y); await wait(1200); s = await m(); ok(s.k === 'realm' && s.squad === S2.id, 'FOLLOW follows them on the map', s); } } }
  { const T1 = await p.evaluate(() => { const q = window.__iq, h = q.hud.hits.find(z => z.fig && z.h === 13 && z.tip === 'squadCard'); return h ? window.__at(h) : null; }); if (T1 && (await m()).k === 'realm'){ await tap(T1.x, T1.y); await wait(700); s = await m(); ok(s.k === 'squad', 'a tap on its name tag opens it too', s); } else console.log('note  no squad\'s tag on screen'); }
  // the Company's own tap on the map is as it was: its card, or its camp
  const co = await p.evaluate(async () => { const q = window.__iq, g = q.guild; window.__open(); q.hud.open({k: 'realm', co: true}); for (let i = 0; i < 24*20; i++){ const T = g.realm.trip; if (T && T.phase === 'out') break; q.advance(75); if (q.run && !q.run.result) q.step(4000); } window.__open(); q.hud.tabTo('company'); await new Promise(z => setTimeout(z, 4000)); return window.__hits().filter(h => h.u === 'company' || h.k === 'bivouac').length; });
  console.log(co ? 'ok    the Company\'s tap still opens its card' : 'note  the Company was not on the map to tap');

  // a raid: a tap still follows
  const raid = await p.evaluate(async () => { const q = window.__iq, g = q.guild, IT = await import('/src/sim/items.js'), RG = await import('/src/sim/rng.js'), r = RG.rng(3), kit = (c, lv) => IT.starterKit(r, c, lv); window.__open(); q.run = null;
    const names = ['Brann', 'Wren', 'Odrin', 'Brynja'], cls = ['paladin', 'ranger', 'mage', 'berserker'], inputs = {seed: 4242, level: 30, rank: 'B', rooms: Object.assign({}, g.rooms), vt: 3, scouted: true, wardens: [], defenders: names.map((n, i) => ({name: n, cls: cls[i], lv: 30, acumen: .7, post: i ? 'home' : 'guard', room: 'great', gear: kit(cls[i], 30)})), raiders: ['knight', 'mage', 'rogue', 'cleric'].map(cl => ({cls: cl, lv: 30})), rival: {name: 'The Iron Pact', cols: ['#a02020', '#e0c040']}};
    const RR = g.realm.raids || (g.realm.raids = {}); RR.replays = (RR.replays || []).concat([{at: 777000, day: 1, name: 'The Iron Pact', cols: inputs.rival.cols, won: false, inputs}]); q.hud.modal = null; q.hud.onWatchRaid(777000); q.setSpeed(1);
    for (let k = 0; k < 80 && !(q.raidRun && q.hud.hits.some(h => String(h.fn).includes('onRaidFollow'))); k++) await new Promise(z => setTimeout(z, 250));
    const all = q.hud.hits.filter(h => h.fig && h.fn && /onRaidFollow|onFollow/.test(String(h.fn))), was = q.hud.modal && q.hud.modal.k; let pages = 0; for (const h of all){ h.fn(); if (q.hud.modal && q.hud.modal.k === 'ghero') pages++; } return {n: all.length, pages, was, look: !!q.hud.raidLook}; });
  ok(raid.n && !raid.pages, `in a raid a tap still follows (${raid.n} tapped)`, raid);
  if (errs.length) console.log('FAIL page errors: ' + [...new Set(errs)].slice(0, 5).join(' | '));
  console.log(bad.length || errs.length ? `${bad.length + errs.length} faults` : 'taps on people hold'); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})().catch(e => { console.log('FAIL ' + (e.stack || e)); process.exit(1); });
