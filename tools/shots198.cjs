// iq-m5-188, phone-sized: a site's sheet held by new tenants with a rumour of it and who said it; the quest book's
// LEGENDS with rumours open and settled (worse, better, as told, SPOTTED IT); a contract whose tale was seen through on
// the way in (the chronicle's SPOTTED IT). Usage: node tools/shots198.cjs <outdir> [port] [views=site,book,run]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/refill198', PORT = process.argv[3] || process.env.PORT || '8765', VIEWS = (process.argv[4] || 'site,book,run').split(',');
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3500);
  const shot = async name => { await p.waitForTimeout(900); await p.screenshot({path: `${OUT}/${name}.png`}); console.log('shot', name); };
  // the guild's state for the shots: a cleared site held by new tenants, rumours open and settled
  const site = await p.evaluate(async () => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'), RF = await import('/src/sim/refill.js'), TL = await import('/src/sim/tales.js');
    const s = R.SITES.find(x => x.id === 'coldiron') || R.SITES.find(x => !x.dyn && RF.tenantChoices(x).length && x.grade <= 2);
    g.realm.rank = 'C'; R.chart(g); const day = R.dayNo(g);
    g.realm.sites[s.id] = Object.assign(g.realm.sites[s.id] || {}, {state: 'charted', clears: 2, visits: 3, last: day - 9, cleared: day - 9, quietUntil: 0, grown: 0});
    const fam = RF.tenantChoices(s).includes('brood') ? 'brood' : RF.tenantChoices(s)[0], F = RF.tenantFrom(s, fam);
    g.realm.sites[s.id].fill = {k: 'new', day: day - 3, fam, from: F.from || null, wild: F.wild || null, at: day - 1, told: 1};
    const others = R.SITES.filter(x => !x.dyn && x.id !== s.id && g.realm.sites[x.id] && g.realm.sites[x.id].state === 'charted').slice(0, 3);
    g.realm.tales = {n: 5, list: [
      {id: 1, site: others[0].id, kind: 'hoard', claim: TL.CLAIMS.hoard[0], src: 'barkeep', firm: 0, place: 'town', day: day - 20, truth: 'worse', set: day - 12, spot: 1, by: 'Wren'},
      {id: 2, site: others[1].id, kind: 'hold', claim: TL.CLAIMS.hold[2], src: 'friend', firm: 1, place: 'ashby', day: day - 15, truth: 'better', set: day - 6},
      {id: 3, site: others[2].id, kind: 'hold', claim: TL.CLAIMS.hold[0], src: 'traveller', firm: 0, place: 'town', day: day - 10, truth: 'told', set: day - 4},
      {id: 5, site: s.id, kind: 'hold', claim: TL.CLAIMS.hold[1], src: 'smith', firm: 0, place: 'town', day: day - 2, truth: 'worse'}]};
    return s.id; });
  if (VIEWS.includes('site')){ await p.evaluate(id => { const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'site', id, back: 'realm'}); }, site); await shot('site_tenants_rumour'); }
  if (VIEWS.includes('book')){ await p.evaluate(() => { const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'quests', tab: 'legends'}); }); await shot('book_rumours'); }
  if (VIEWS.includes('run')){ const got = await p.evaluate(async id => { const q = window.__iq; q.hud.modal = null; q.testRun({site: id, tale: {id: 5, kind: 'hold', truth: 'worse', spot: true, by: 'Wren'}}); await new Promise(r => setTimeout(r, 2500)); return (q.run && q.run.log || []).map(l => l.text).find(t => /SPOTTED IT/.test(t)) || null; }, site);
    console.log('chronicle:', got ? 'SPOTTED IT line present' : 'no SPOTTED IT line'); await shot('run_spotted'); }
  await b.close();
})();
