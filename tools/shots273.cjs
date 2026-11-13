// iq-m5-273, phone-sized (the user, 12 Nov: "places get displays like a blacksmith or armour shop would ... stuff on
// display. or in an apothecary have potions or scientific stuff"): each trade's room peeked into by panning over it, by
// day, at a close zoom, so its goods on show can be read. Run against a build before and after for the pairs.
// Usage: node tools/shots273.cjs <outdir> [port] [prefix] [list]   list: place:svc,... (default below)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots273', PORT = process.argv[3] || process.env.PORT || '8792', PRE = process.argv[4] || '';
const LIST = (process.argv[5] || 'saltmere:armoury,saltmere:smithy,cinderhold:forge,saltmere:apothecary,fenwick:apothecary,saltmere:jeweller,saltmere:tailor,saltmere:bakery,saltmere:market,saltmere:tradepost').split(',').map(s => s.split(':'));
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const town = async (place, hour) => p.evaluate(async ([place, hour]) => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
    const want = Math.floor(g.clock/R.DAY)*R.DAY + hour*75; g.clock = want > g.clock ? want : want + R.DAY;
    const party = (g.company && g.company.members || Object.keys(g.heroes)).slice(0, 4);
    g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: 'hall', party, carry: [], arrived: g.clock, readyAt: g.clock + 30*R.DAY});
    q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'town', place}); q.zoom(.8, 'town');
    for (let i = 0; i < 360 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250); }, [place, hour]);
  let at = null;
  for (const [place, svc] of LIST){
    if (at !== place){ await town(place, 11); at = place; }
    const got = await p.evaluate(async ([svc, z, wait]) => { const q = window.__iq, t = q.town, L = t.bySvc[svc]; if (!L || !L.length) return null; const B = L.slice().sort((a, b) => b.w*b.h - a.w*a.h)[0];
      t.cam = [B.x + B.w/2, B.y + B.h/2 + 1]; q.zoom(z, 'town'); await new Promise(r => setTimeout(r, wait)); return `${B.name || svc} ${B.w}x${B.h} peek ${t.peek >= 0 ? t.closed[t.peek].svc : 'none'}`; }, [svc, +(process.env.Z || 1.8), +(process.env.WAIT || 6000)]);
    console.log(place, svc, got); if (!got) continue;
    await p.screenshot({path: `${OUT}/${PRE}${place}_${svc}.png`}); }
  await b.close();
})();
