// Furniture in use, drawn in front (iq-m5-161): in the game, people at a trough, a counter, a coop, a well and the kegs
// (the camera on someone using one, close), an inn's common room at half past seven of an evening, and a watchman at
// drill. Run against two trees for before and after (the same seeds and hours).
// Usage: node tools/shots161.cjs <outdir> [port] [names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots161', PORT = process.argv[3] || process.env.PORT || '8161', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const fs = require('fs'); fs.mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  const shot = async (name, clip) => { await p.screenshot({path: `${OUT}/game161_${name}.png`, clip}); console.log('shot', name); };
  const town = async (place, hour) => p.evaluate(async ([place, hour]) => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
    const want = Math.floor(g.clock/R.DAY)*R.DAY + hour*75; g.clock = want > g.clock ? want : want + R.DAY;
    const party = (g.company && g.company.members || Object.keys(g.heroes)).slice(0, 4);
    g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place, party, carry: [], arrived: g.clock, readyAt: g.clock + 30*R.DAY});
    q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'town', place}); q.zoom(.8, 'town');
    for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250);
    const QL = await import('/src/sim/questlog.js'); for (let i = 0; i < 6; i++){ const A = QL.questAsk(g); if (!A) break; QL.chooseFork(g, A.key, A.def); } }, [place, hour]);      // (a choice card answered as the Steward would: it would cover the shot)
  // the camera on someone using a piece of the kind (waiting for one to come to it), the building opened round them
  const atUse = async (kind, z, ms) => p.evaluate(async ([kind, z, ms]) => { const q = window.__iq, t = q.town, wait = r => new Promise(res => setTimeout(res, r));
    const user = () => [...t.walkers.values()].find(w => w.task && w.task.type === kind && Math.hypot(w.x - w.task.at[0], w.y - w.task.at[1]) < .3);
    const ps = (t.L.d.props || []).concat(t.L.d.objs || [], t.L.objs || []).filter(o => o.type === kind); if (!ps.length) return 'no ' + kind;
    if (/^(trough|coop|well|pump|woodstack)$/.test(kind)) t.choreBias = kind;      // (only so a shot finds someone there sooner)
    let w = null; for (let k = 0; k < ps.length && !w; k++){ const o = ps[k]; t.cam = [o.x + .5, o.y + .5]; q.zoom(z, 'town'); const own = t.owner ? t.owner[Math.floor(o.y)*t.L.d.W + Math.floor(o.x)] : -1;
      if (own >= 0){ const B = t.L.bld[own], idx = t.closed.indexOf(B); if (idx >= 0) t.openFor = () => new Set([idx]); }
      for (let i = 0; i < ms/250 && !(w = user()); i++){ await wait(250); const QL = await import('/src/sim/questlog.js'), A = QL.questAsk(q.guild); if (A) QL.chooseFork(q.guild, A.key, A.def); } }
    t.choreBias = null; if (!w) return 'nobody at a ' + kind;
    const own = t.owner ? t.owner[Math.floor(w.y)*t.L.d.W + Math.floor(w.x)] : -1; if (own >= 0){ const B = t.L.bld[own], idx = t.closed.indexOf(B); if (idx >= 0) t.openFor = () => new Set([idx]); }
    for (let i = 0; i < 12; i++){ t.cam = [w.x, w.y]; await wait(100); } window.__shotWho = w.id; return kind + ' used by ' + (w.role || w.name || w.id); }, [kind, z, ms]);
  const clip = {x: 40, y: 250, width: 360, height: 420};
  // the world canvas itself round a walker (its own pixels, 4x, nearest): crisp for judging who is drawn over whom
  const crop = async (name, who, w0, h0) => p.evaluate(async ([who, w0, h0]) => { const q = window.__iq, t = q.town, cv = q.worldCanvas, V = q.views.town; for (let i = 0; i < 4; i++) await new Promise(r => requestAnimationFrame(r));
    const w = who ? [...t.walkers.values()].find(x => x.id === who) : null, cx = w ? (w.x - w.y)*16 + V.ox : cv.width/2, cy = w ? (w.x + w.y)*8 + V.oy - 12 : cv.height/2;
    const k = document.createElement('canvas'); k.width = w0*4; k.height = h0*4; const g = k.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(cv, Math.round(cx - w0/2), Math.round(cy - h0/2), w0, h0, 0, 0, w0*4, h0*4); return k.toDataURL('image/png'); }, [who, w0, h0])
    .then(u => { fs.writeFileSync(`${OUT}/crop161_${name}.png`, Buffer.from(u.split(',')[1], 'base64')); console.log('crop', name); });
  for (const [kind, place, hr] of [['trough', 'town', 10], ['counter', 'town', 10], ['coop', 'town', 10], ['well', 'highmoor', 10], ['f_kegs', 'town', 20]]){
    if (ONLY && !ONLY.includes(kind)) continue; await town(place, hr); const r = await atUse(kind, 2.4, 30000); console.log(r); await shot(kind, clip); if (/ used by /.test(r)) await crop(kind, await p.evaluate(() => window.__shotWho), 96, 88); }
  if (!ONLY || ONLY.includes('inn')){ await town('town', 19.5); console.log(await p.evaluate(async () => { const q = window.__iq, t = q.town, B = (t.bySvc.inn || [])[0]; t.cam = [B.x + B.w/2, B.y + B.h/2]; q.zoom(1.6, 'town'); const idx = t.closed.indexOf(B); t.openFor = () => new Set([idx]);
    await new Promise(r => setTimeout(r, 15000)); const inB = w => !w.gone && !w.away && w.x >= B.x && w.x < B.x + B.w && w.y >= B.y && w.y < B.y + B.h; return (B.name || 'inn') + ': ' + [...t.walkers.values()].filter(inB).length + ' in the room'; })); await shot('inn1930'); await crop('inn1930', null, 260, 200); }
  if (!ONLY || ONLY.includes('watch')){ await town('saltmere', 11); console.log(await p.evaluate(async () => { const q = window.__iq, t = q.town, wait = r => new Promise(res => setTimeout(res, r)); t.drillBias = true;      // (the watch drills now and then; only so a shot finds one there sooner)
    let w = null; for (let i = 0; i < 480 && !w; i++){ if (i % 40 === 0){ const v0 = [...t.walkers.values()].filter(x => /watch|guard/.test(x.role || '')); if (v0.length) t.cam = [v0[(i/40) % v0.length | 0].x, v0[(i/40) % v0.length | 0].y]; } w = [...t.walkers.values()].find(x => /watch|guard/.test(x.role || '') && x.task && /dummy|tiltrail|heraldboard/.test(x.task.type || '')); if (!w){ const v = [...t.walkers.values()].find(x => /watch|guard/.test(x.role || '') && x.trade && x.trade.drill); if (v) t.cam = [v.x, v.y]; await wait(250); } }
    t.drillBias = false; if (!w) return 'no watchman at drill'; q.zoom(2.4, 'town'); for (let i = 0; i < 20; i++){ t.cam = [w.x, w.y]; await wait(100); } window.__shotWho = w.id; return w.role + ' at the ' + w.task.type; })); await shot('watch', clip); await crop('watch', await p.evaluate(() => window.__shotWho), 120, 100); }
  await b.close();
})();
