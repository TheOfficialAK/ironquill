// Pictures of the towns for the towns refresh (iq-m5-403): each shop of a town shut, from the street, close up; the
// square by day and at night; a few of the town's happenings under way. Writes JPEGs to OUT, or with B64=1 prints each
// as "@@SHOT name part/parts data" lines (a machine without a browser reads them from a probe's log).
// Usage: node tools/townshots403.cjs [port] [places] [out]   (WANT=shops,square,events; ZOOM=2.2)
const { chromium } = require('playwright'), fs = require('fs');
const PORT = process.argv[2] || process.env.PORT || '8765', PLACES = (process.argv[3] || 'town,saltmere,highmoor').split(','), OUT = process.argv[4] || '/tmp/townshots403';
const WANT = new Set((process.env.WANT || 'shops,square,events').split(',')), ZOOM = +(process.env.ZOOM || 2.2), B64 = process.env.B64 === '1';
const SHOPS = ['smithy', 'forge', 'arms', 'armoury', 'apothecary', 'jeweller', 'tailor', 'bakery', 'bank', 'library', 'stables', 'bathhouse', 'tradepost', 'market', 'temple', 'shrine', 'guild', 'inn', 'tavern'];
const EVENTS = (process.env.EVENTS || 'tourney,procession,horsefair,lanterns,circus,market,saintsday').split(',');
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e && e.message || e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const shot = async name0 => { const name = (process.env.TAG ? process.env.TAG + '-' : '') + name0; const buf = await p.screenshot({type: 'jpeg', quality: 82, clip: {x: 0, y: 150, width: 402, height: 560}});
    if (!B64){ fs.writeFileSync(`${OUT}/${name}.jpg`, buf); console.log('shot', name); return; }
    const s = buf.toString('base64'), N = 60000, n = Math.ceil(s.length/N); for (let i = 0; i < n; i++) console.log(`@@SHOT ${name} ${i + 1}/${n} ${s.slice(i*N, (i + 1)*N)}`); };
  const open = (place, hour) => p.evaluate(async ([place, hour, Z]) => { const q = window.__iq, G = q.guild, DAY = 1800; q.hud.modal = null;
    q.setSpeed(1); const day = Math.floor(G.clock / DAY) + 1; G.clock = day*DAY + hour*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY);
    q.hud.open({k: 'town', place}); await new Promise(r => setTimeout(r, 1500)); for (let i = 0; i < 400 && !(q.town && q.town.place === place && q.town.ready && q.hud.arriving == null); i++) await new Promise(r => setTimeout(r, 250));
    q.zoom(Z, 'town'); const t = q.town; t.stage.follow = false; return t.L.bld.map(x => x.svc); }, [place, hour, ZOOM]);
  const look = (svc, nth) => p.evaluate(([svc, nth]) => { const t = window.__iq.town, L = t.L.bld.filter(x => x.svc === svc), bd = L[nth || 0]; if (!bd) return null;
    t.cam = [bd.x + bd.w/2 + 1.5, bd.y + bd.h/2 + 1.5]; return bd.name || svc; }, [svc, nth]);
  for (const place of PLACES){
    const svcs = await open(place, 11);
    if (WANT.has('square')){ await p.evaluate(() => { const t = window.__iq.town; t.cam = t.L.square.slice(); }); await p.waitForTimeout(3500); await shot(`${place}-square-day`); }
    if (WANT.has('shops')) for (const svc of SHOPS){ const n = svcs.filter(s => s === svc).length; for (let k = 0; k < Math.min(n, 2); k++){ const nm = await look(svc, k); if (!nm) continue; await p.waitForTimeout(2200); await shot(`${place}-${svc}${k ? k + 1 : ''}`); } }
    if (WANT.has('events')) for (const ev of EVENTS){ const ok = await p.evaluate(async ev => { const q = window.__iq, t = q.town; t.cam = t.L.square.slice(); const r = await q.testHappen(ev, {luck: 1}); return r != null; }, ev).catch(() => false);
      if (!ok) continue; await p.waitForTimeout(8000); await p.evaluate(() => { const t = window.__iq.town; t.stage.follow = false; }); await shot(`${place}-ev-${ev}`);
      await p.evaluate(() => { const t = window.__iq.town; for (const [k, A] of t.stage.acts){ t.stage.end(A); t.stage.acts.delete(k); } }).catch(() => {}); }
    if (WANT.has('street')){ await p.evaluate(() => { const t = window.__iq.town, q = t.L.square, g = t.L.gate; t.cam = [(q[0] + g[0])/2, (q[1] + g[1])/2]; }); await p.waitForTimeout(3500); await shot(`${place}-street-south`); }
    if (WANT.has('square')){ await open(place, 22); await p.evaluate(() => { const t = window.__iq.town; t.cam = t.L.square.slice(); }); await p.waitForTimeout(3500); await shot(`${place}-square-night`); } }
  if (errs.length) console.log('page errors: ' + [...new Set(errs)].slice(0, 5).join(' | '));
  await b.close();
})();
