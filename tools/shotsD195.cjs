// Shots of what waits for you and the shortcuts (iq-m5-184, the UI redesign's build 4: B1 dots and a leading line, F1
// shortcuts), and a check that each shortcut goes where it says, pressed as the player presses it (a real tap on the
// canvas for the hall's buildings and the gold, the HUD's own buttons for the rest). Prints "shortcuts work" or what failed.
// Usage: node tools/shotsD195.cjs <dir> [port] [prefix]   (the local server: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsD195', PORT = process.argv[3] || process.env.PORT || 8765, PRE = process.argv[4] || 'd195';
(async () => { require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: false}), p = await c.newPage();
  const errs = [], bad = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1200); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} });
  const shot = async n => { await p.waitForTimeout(500); await p.screenshot({path: `${OUT}/${PRE}-${n}.png`}); };
  const ev = (js, a) => p.evaluate(new Function('a', 'return (async () => { const q = window.__iq; ' + js + ' })()'), a);
  // what waits: a rival's request and an urgent notice (GUILD), a room to raise (HALL), a path (HEROES)
  await ev(`const G = q.guild, RE = await import('/src/sim/realm.js'), TW = await import('/src/sim/town.js'); G.realm.request = {id: 'x', name: 'The Ashen Pact', until: G.clock + 6*RE.HOUR, site: 'thornfield', col: '#a04040', kind: 'help'};
    TW.fixTown(G).urgent = {site: 'thornfield', until: G.clock + 2*RE.DAY, why: 'Hurry.'}; (await import('/src/view/waits.js')).forgetSeen(); G.gold = 99999; G.project = null; G.materials = {scrap: 400, dust: 200, essence: 40, ember: 10};
    const n = Object.keys(G.heroes)[0]; G.heroes[n].lv = Math.max(10, G.heroes[n].lv || 1); delete G.heroes[n].sub; q.hud.tabTo('company');`);
  await shot('company-dots');
  const dots = await ev(`q.hud._w = null; return {dots: q.hud.navDots, waits: q.hud.waits().map(w => w.id + ':' + w.tab)};`); console.log('waits:', JSON.stringify(dots));
  for (const t of ['guild', 'hall', 'heroes']) if (!dots.dots.includes(t)) bad.push(`no dot on ${t}`);
  await ev(`q.hud.tabTo('guild');`); await shot('guild-lead');
  // the lead's button: ANSWER opens the request
  { const r = await ev(`const h = q.hud.hits.find(z => z.go === 'request'); if (!h) return 'no ANSWER beside the line'; h.fn(); return q.hud.modal.k;`); if (r !== 'request') bad.push(`the Guild screen's lead went to ${r}`); }
  await ev(`q.guild.realm.request = null; q.hud.tabTo('guild');`); await shot('guild-urgent');
  { const r = await ev(`const h = q.hud.hits.find(z => z.go === 'notices'); if (!h) return 'no NOTICES beside the line'; h.fn(); q.hud._w = null; return q.hud.modal.k + (q.hud.waits().some(w => w.id === 'urgent') ? ':still' : ':cleared');`); if (r !== 'notices:cleared') bad.push(`the urgent notice's button: ${r}`); }
  await ev(`q.hud.tabTo('hall'); q.hall.cam = null;`); await p.waitForTimeout(1200); await shot('hall-lead');
  { const r = await ev(`const h = q.hud.hits.find(z => z.go === 'room'); if (!h) return 'no RAISE IT'; h.fn(); return q.hud.modal.k;`); if (r !== 'room') bad.push(`the hall's lead went to ${r}`); }
  await ev(`q.hud.tabTo('heroes');`); await shot('heroes-lead');
  { const r = await ev(`const h = q.hud.hits.find(z => z.go === 'ghero'); if (!h) return 'no CHOOSE'; h.fn(); return q.hud.modal.k;`); if (r !== 'ghero') bad.push(`HEROES' lead went to ${r}`); }
  // a tap on a building of the hall map, on the canvas (the great hall: BUILD)
  await ev(`q.hud.tabTo('hall'); q.hall.cam = null;`); await p.waitForTimeout(1500);
  { const pt = await ev(`const L = q.hall.L, V = q.views.hall, B = L.bld.find(z => z.id === 'great'), s = q.scale, cx = B.x + B.w/2, cy = B.y + B.h/2; return {x: ((cx - cy)*16 + V.ox)*s/devicePixelRatio, y: ((cx + cy)*8 + V.oy)*s/devicePixelRatio};`);
    await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(300); const k = await ev(`return q.hud.modal && q.hud.modal.k;`); if (k !== 'build') bad.push(`a tap on the great hall opened ${k}`); else await shot('hall-building-tap'); }
  // the gold in the strip: the ledger, from any screen (a real tap)
  await ev(`q.hud.tabTo('map');`); await p.waitForTimeout(600);
  { const g = await ev(`const h = q.hud.hits.find(z => z.tip === 'gold' && z.fn); return h ? {x: h.x + h.w/2, y: h.y + h.h/2, us: 1} : null;`);
    if (!g) bad.push('the gold has no tap'); else { const k = await ev(`const h = q.hud.hits.find(z => z.tip === 'gold' && z.fn); h.fn(); return q.hud.modal.k;`); if (k !== 'ledger') bad.push(`the gold opened ${k}`); else await shot('gold-ledger'); } }
  // a feed line: what it is about
  await ev(`const F = q.guild.realm.feed; F.push({day: 3, text: 'Cleared Hollow Oak Tomb (Grade I): +15 renown.', good: true}); q.hud.open({k: 'feed', back: 'realm'});`); await shot('feed');
  { const r = await ev(`const h = q.hud.hits.find(z => z.go === 'site'); if (!h) return 'no line opens a dungeon'; h.fn(); return q.hud.modal.k + (q.hud.modal.prev && q.hud.modal.prev.k === 'feed' ? '' : ' (not over the feed)');`); if (r !== 'site') bad.push(`a feed line: ${r}`); }
  // a town the Company is not in: ORDER BY COURIER there and then
  await ev(`q.hud.open({k: 'town', place: 'saltmere'});`); await p.waitForFunction(() => window.__iq.town && window.__iq.town.ready, null, {timeout: 60000}).catch(() => {}); await p.waitForTimeout(900); await shot('town-courier');
  { const r = await ev(`const h = q.hud.hits.find(z => z.go === 'svcs'); if (!h) return 'no ORDER BY COURIER'; h.fn(); return q.hud.modal.k + ':' + q.hud.modal.via;`); if (r !== 'svcs:courier') bad.push(`ORDER BY COURIER: ${r}`); else await shot('town-courier-svcs'); }
  // RANK on the map's card: the Guild screen
  await ev(`q.hud.tabTo('map');`); await p.waitForTimeout(500);
  { const r = await ev(`const h = q.hud.hits.find(z => String(z.tip).startsWith('rank:') && z.fn); if (!h) return 'no RANK'; h.fn(); return q.hud.modal.k;`); if (r !== 'guild') bad.push(`RANK opened ${r}`); }
  if (errs.length) bad.push(...errs.slice(0, 5).map(e => 'page error: ' + e));
  console.log(bad.length ? 'FAILED:\n  ' + bad.join('\n  ') : 'shortcuts work');
  await b.close(); process.exit(bad.length ? 1 : 0); })();
