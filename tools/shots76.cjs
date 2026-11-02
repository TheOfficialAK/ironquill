// The common rooms (iq-m5-076), phone-sized: a tavern's inside by day and at night (the minstrel, groups at the tables,
// barmaids with tankards, dancing at night), a hero of the Company walking up the inn's stair to bed and the follow card
// once upstairs, a shop and a temple's inside (run against an older build too for the before shots), and the hall during
// a raid (the note clear of the chips). The clock is only ever moved forward.
// Usage: node tools/shots76.cjs <outdir> [prefix] [port] [views]   views: tavern,stair,shops,raid (default all)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots76', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8876', VIEWS = (process.argv[5] || 'tavern,stair,shops,raid').split(',');
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const shot = async name => { await p.screenshot({path: `${OUT}/${PRE}_${name}.png`}); console.log('shot', name); };
  const openTown = place => p.evaluate(async place => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'town', place}); q.zoom(.8, 'town');
    for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250); }, place);
  // the clock forward to the next hour h (the guild's own clock; a day is DAY game seconds)
  const hourTo = h => p.evaluate(h => { const q = window.__iq, G = q.guild, day = 24*75;      // (sim/realm.js DAY 1800, an hour 75)
    const now = G.clock || 0, cur = (now % day)/75; let add = (h - cur)*75; if (add < 0) add += day; G.clock = now + add; }, h);
  const look = (svc, k, zoom) => p.evaluate(async ([svc, k, zoom]) => { const q = window.__iq, t = q.town, wait = ms => new Promise(r => setTimeout(r, ms)); const B = (t.bySvc[svc] || [])[k || 0]; if (!B) return 'none';
    const idx = t.closed.indexOf(B); t.cam = [B.x + B.w/2, B.y + B.h/2]; q.zoom(zoom || 2.6, 'town'); await wait(3000); t.openFor = () => new Set([idx]); await wait(400); return B.name || svc; }, [svc, k, zoom]);      // (opened once its people are in: a shot only)
  if (VIEWS.includes('tavern') || VIEWS.includes('stair')) await openTown('town');
  if (VIEWS.includes('tavern')){
    await hourTo(14); console.log(await look('tavern', 0)); await p.waitForTimeout(9000); await shot('tavern_day');
    await hourTo(21.2); await p.waitForTimeout(12000); await shot('tavern_night');
    await p.evaluate(() => { const q = window.__iq, t = q.town, B = t.bySvc.tavern[0], s = B.pub.stage; t.cam = [s[0] + 1.5, s[1] + .5]; q.zoom(3.4, 'town'); }); await p.waitForTimeout(2500); await shot('tavern_minstrel_dancing');
    await p.evaluate(() => { const q = window.__iq, t = q.town, B = t.bySvc.tavern[0], s = B.pub.bar; t.cam = [s[0], s[1] + 2]; q.zoom(3.4, 'town'); }); await p.waitForTimeout(2500); await shot('tavern_bar_barmaids');
    console.log(await look('inn', 0)); await p.waitForTimeout(8000); await shot('inn_night'); }
  if (VIEWS.includes('stair')){
    const who = await p.evaluate(async () => { const q = window.__iq, t = q.town, wait = ms => new Promise(r => setTimeout(r, ms));
      const hs = [...t.walkers.values()].filter(w => w.hero); if (!hs.length) return 'no heroes';
      const lodge = t.lodgeFor(hs[0]); const idx = t.closed.indexOf(lodge); t.openFor = () => new Set([idx]);
      const sync0 = t.sync.bind(t); t.sync = (g, a) => { sync0(g, a); t.life = Object.assign({}, t.life || {}); for (const w of hs) t.life[w.name] = {act: 'sleep', title: 'sleeping at the inn', service: 'inn'}; };
      const f = lodge.pub.stair.foot; hs.forEach((w, i) => { w.path = null; w.seated = null; w.seatGo = null; w.task = null; w.next = null; w.x = w.px = f[0] + 2 + i*.8; w.y = w.py = f[1] + 2.5; w.wait = i*1.6; w.company = true; });
      q.hud.follow = {mode: 'town', name: hs[0].name, at: performance.now()/1000}; t.cam = [lodge.x + lodge.w/2, lodge.y + lodge.h/2]; q.zoom(3, 'town'); await wait(200); return hs.map(w => w.name).join(', ') + ' to ' + lodge.name; });
    console.log(who); await p.waitForTimeout(1800); await shot('stair_going_up'); await p.waitForTimeout(9000); await shot('stair_asleep_upstairs'); }
  if (VIEWS.includes('shops')){
    await openTown('saltmere'); await hourTo(11);
    for (const [svc, k] of [['smithy', 0], ['temple', 0], ['apothecary', 0], ['guild', 0]]){ const n = await look(svc, k, 2.6); console.log(svc, n); await p.waitForTimeout(2500); await shot('saltmere_' + svc); } }
  if (VIEWS.includes('raid')){
    await p.evaluate(async () => { const q = window.__iq, G = q.guild; G.realm.raids.protectUntil = 0; q.raidSoon(0); q.advance(80); q.advance(30); q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 1500)); });
    await p.waitForTimeout(600); await shot('raid_live'); }
  await b.close();
})();
