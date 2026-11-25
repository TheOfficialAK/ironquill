// The first-time flow as a new player meets it (iq-m5-132, the soft-launch readiness audit): a fresh browser (no save),
// the start page, BEGIN, the first minutes at the hall, the realm map, the first contract, the first town, the Guild
// screen, the first room, the handbook, then time away and "Since you left". Shots go to <dir>; console errors and page
// errors are counted (any is a failure), and the time to the start page's first paint and to BEGIN is printed.
// Usage: node tools/firstrun132.cjs <dir> [port] [phone]   (phone: 'iPhone 17 Pro' (default), 'iPhone SE', 'Pro Max')
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/firstrun', PORT = +(process.argv[3] || 19240), PHONE = process.argv[4] || 'iPhone 17 Pro';
const PHONES = {'iPhone 17 Pro': [402, 874, 3], 'iPhone SE': [375, 667, 2], 'Pro Max': [440, 956, 3]};
fs.mkdirSync(OUT, {recursive: true});
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [w, h, dpr] = PHONES[PHONE];
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const c = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: dpr, isMobile: true, hasTouch: true});
  const p = await c.newPage(); const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 300)); });
  p.on('pageerror', e => errs.push('page: ' + String(e.stack || e).slice(0, 500)));
  const tag = PHONE.replace(/\s+/g, '').toLowerCase(); let n = 0;
  const shot = async name => { await p.screenshot({path: `${OUT}/${tag}_${String(++n).padStart(2, '0')}_${name}.png`}); };
  const t0 = Date.now();
  await p.goto(`http://localhost:${PORT}/?dev=1&start=1`);
  await p.waitForFunction(() => window.__iq && window.__iq.start, null, {timeout: 90000});
  const tStart = Date.now() - t0; await wait(400); await shot('start_loading');
  // BEGIN appears once loading is done
  await p.waitForFunction(() => { const S = window.__iq.start; return S && S.on && S.hits && S.hits.length && !S.gate; }, null, {timeout: 120000});
  const tReady = Date.now() - t0; await wait(600); await shot('start_ready');
  const info = await p.evaluate(() => { const S = window.__iq.start; return {hits: S.hits.map(z => [z.x, z.y, z.w, z.h]), ui: [document.querySelector('canvas').width, document.querySelector('canvas').height]}; });
  // press BEGIN as a finger would: the last button drawn
  const btn = info.hits[info.hits.length - 1];
  const sc = await p.evaluate(() => window.__iq.scale);
  const box = await p.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.width, r.height]; });
  const ux = await p.evaluate(() => { const u = window.__iq.uiSize ? window.__iq.uiSize() : null; return u; });
  console.log('start page first paint', tStart, 'ms; BEGIN ready', tReady, 'ms; buttons', JSON.stringify(info.hits), 'canvas css', box, 'scale', sc, ux);
  fs.writeFileSync(`${OUT}/${tag}_info.json`, JSON.stringify({tStart, tReady, hits: info.hits, box}, null, 1));
  // the button hit is in ui units: map through the ui canvas's css size
  const k = await p.evaluate(() => { const q = window.__iq; return q.uiScale ? q.uiScale() : null; });
  // a real tap on the button's middle (the start page reads touches in ui units: css px * dpr / us)
  { const k = await p.evaluate(() => import('/src/view/startpage.js').then(m => { const S = window.__iq.start, h = S.hits[S.hits.length - 1], c = document.querySelector('canvas'); return {h, f: m.uiScaleOf(c.width) / (window.devicePixelRatio || 1)}; }));
    const cx = (k.h.x + k.h.w/2) * k.f, cy = (k.h.y + k.h.h/2) * k.f; console.log('tap BEGIN at css', cx.toFixed(0), cy.toFixed(0));
    await p.touchscreen.tap(cx, cy); }
  await wait(500); if (await p.evaluate(() => window.__iq.start.on)) { console.log('GAP: a tap on BEGIN did not go in'); await p.evaluate(() => { const S = window.__iq.start; S.hits[S.hits.length - 1].fn(); }); }
  await wait(2500); await shot('first_frame');
  await wait(3000); await shot('first_minutes');
  const state = await p.evaluate(() => { const q = window.__iq, g = q.guild; return {gold: g.gold, heroes: Object.keys(g.heroes), day: g.realm && g.realm.lastDay, trip: g.realm.trip && {phase: g.realm.trip.phase, site: g.realm.trip.site, place: g.realm.trip.place}, rank: g.realm.rank, renown: g.realm.renown, mode: q.hud.mode, modal: q.hud.modal && q.hud.modal.k, note: q.hud.note && q.hud.note.text}; });
  console.log('after BEGIN', JSON.stringify(state));
  const open = async (o, name, ms = 1500) => { await p.evaluate(o => { window.__iq.hud.open(o); }, o); await wait(ms); await shot(name); };
  // the tab bar (iq-m5-172, A1: COMPANY · HEROES · MAP · HALL · GUILD), pressed as the tab's own tap does
  const tab = async (n, name, ms = 1500) => { await p.evaluate(n => { const h = window.__iq.hud; h.showResult = null; h.tabTo(n); }, n); await wait(ms); await shot(name); };
  await tab('company', 'company', 2500);
  await tab('hall', 'hall', 3000);
  await tab('map', 'realm', 2500);
  await tab('heroes', 'heroes');
  await open({k: 'stash', page: 0}, 'heroes_stash');
  await tab('guild', 'guild');
  // the Guild screen's tiles (iq-m5-176, D1), pressed as a finger's tap does: THE STORY (the quest book) and HANDBOOK
  const tile = async (word, name, ms = 1500) => { const ok = await p.evaluate(async word => { const S = await import('/src/view/sheets.js'), h = window.__iq.hud, t = S.GUILD_TILES.find(z => z[1] === word), gp = t && S.groupOfTile && S.groupOfTile(word); if (gp && gp !== 'top' && !(S.guildGroup(gp) || {}).open){ const row = h.hits.find(z => z.tip === 'ggroup:' + gp && z.fn); if (!row) return false; row.fn(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); } const hit = t && h.hits.find(z => z.tip === t[3] && z.fn && z.w > 60); if (!hit) return false; hit.fn(); return h.modal && h.modal.k === t[0]; }, word);
    if (!ok) console.log('GAP: the Guild screen\'s ' + word + ' tile did not open its sheet'); await wait(ms); await shot(name); };
  await tile('QUESTS', 'guild_story'); await tab('guild', 'guild_again', 600);
  await tile('HANDBOOK', 'handbook');
  await open({k: 'quests'}, 'quests');
  await open({k: 'site', id: 'thornfield', back: 'realm'}, 'site');
  await open({k: 'town'}, 'town', 4000);
  await open({k: 'room', id: 'barracks', back: 'hallmap'}, 'room');
  // play on: an in-game day at the hall clock, then look again
  for (let i = 0; i < 24; i++) await p.evaluate(() => { for (let k = 0; k < 6; k++) window.__iq.advance(10); });
  const after = await p.evaluate(() => { const q = window.__iq, g = q.guild; return {gold: g.gold, trip: g.realm.trip && {phase: g.realm.trip.phase, site: g.realm.trip.site, place: g.realm.trip.place}, feed: (g.realm.feed || []).slice(-6).map(f => f.text)}; });
  console.log('a little later', JSON.stringify(after));
  await open({k: 'realm'}, 'realm_later', 2500);
  await open({k: 'feed', back: 'realm'}, 'feed');
  // the first contract, watched (the COMPANY tab while the Company is inside)
  { const inRun = await p.evaluate(() => { const q = window.__iq; for (let k = 0; k < 400 && !(q.run && !q.run.result); k++) q.advance(30); if (!q.run) return false; q.hud.modal = null; q.hud.mode = 'run'; return true; });
    if (inRun){ await p.evaluate(() => { window.__iq.step(600); window.__iq.hud.tabTo('company'); }); await wait(1500); await shot('first_contract'); } else console.log('GAP: no contract to watch'); }
  // the first contract's end, and on to the first town (the story's first step goes to Greywater)
  const town = await p.evaluate(() => { const q = window.__iq, g = q.guild; let k = 0; while (q.run && !q.run.result && k++ < 200) q.step(400);
    for (k = 0; k < 2000; k++){ const T = g.realm.trip; if (T && T.phase === 'home' && T.place === 'town') break; q.advance(30); if (q.run && !q.run.result) q.step(4000); }
    const T = g.realm.trip; return {k, place: T && T.place, phase: T && T.phase, gold: g.gold, contracts: g.contracts, renown: g.realm.renown, lv: Object.values(g.heroes).map(h => h.lv), feed: g.realm.feed.slice(-5).map(f => f.text)}; });
  console.log('first town', JSON.stringify(town));
  await p.evaluate(() => { window.__iq.hud.modal = null; window.__iq.hud.showResult = null; }); await tab('map', 'realm_in_town', 2000);
  await tab('company', 'first_town', 1000); await p.waitForFunction(() => window.__iq.townReady('town'), null, {timeout: 180000}); await wait(1500); await shot('first_town_open');
  await open({k: 'quests'}, 'quests_later');
  await open({k: 'guild'}, 'guild_later');
  // time away: eight hours, then "Since you left"
  await p.evaluate(() => { window.__iq.hud.modal = null; window.__iq.away(8*3600); });
  await p.waitForFunction(() => !window.__iq.catching, null, {timeout: 120000}); await wait(1500); await shot('since_you_left');
  const rep = await p.evaluate(() => { const r = window.__iq.guild.realm.report; return r && {hours: r.hours, lived: r.lived, days: r.days, log: r.log.length, gold: r.gold, renown: r.renown, levels: r.levels}; });
  console.log('since you left', JSON.stringify(rep));
  console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no errors');
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
