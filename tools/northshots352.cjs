// The north's land and places on the realm map and in its towns (M6.7, iq-m5-352): phone-size shots (iPhone 16 Pro) of
// each new region, the passes, and a set of the new places' scenes. A guild at rank C (the north open), seed 1.
// Usage: node tools/northshots352.cjs <outdir> <port> [names] [month]   (names: views whose name starts with one of these; month 0-11)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/north352', PORT = process.argv[3] || '8872', ONLY = process.argv[4] && process.argv[4] !== '-' ? process.argv[4].split(',') : null, MONTH = +(process.argv[5] || 4);
const VIEWS = [['fells', 1300, -300, 1.5], ['kettlewick', 1300, -150, 3], ['rimefields', 750, -880, 1.5], ['merefrost', 790, -755, 3], ['shatter', 2250, -620, 1.5], ['starfall', 2250, -540, 3],
  ['deepweald', 3300, -500, 1.4], ['ambermouth', 4030, -720, 3], ['hoarfast', 1250, -1450, 1.3], ['frostwold', 1260, -1450, 3], ['skerry', 3950, -1400, 1.4], ['whalesend', 4070, -1380, 3],
  ['north', 2200, -900, .7], ['kingsneck', 1190, 330, 2.4], ['icefront', 1300, -1640, 2.2], ['glassmere', 2060, -760, 3]];
const TOWNS = (process.env.TOWNS || 'kettlewick,hornhaugh,eyrecombe,slatebridge,bellherm,kingsneck,hearthwain,merefrost,wolfskin,lightswatch,ambermouth,driftholm,honeyhallow,greyhedge,leafhame,woodwards,starfall,glassmere,starwatch,mattock,frostwold,steinholt,houndsgarth,whalesend,skerryholm,selsound').split(',');
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  await p.evaluate((h) => { globalThis.__H = h; }, process.env.HOUR || 11); await p.evaluate(async (M) => { const q = window.__iq, Ch = await import('/src/sim/changes.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); const g = q.guild; g.realm.seed = 1; g.realm.rank = 'C'; g.realm.welcomed = true; g.clock = (M*28 + 9)*1800 + (+(globalThis.__H || 11))*75; Ch.syncDyn(g); q.hud.modal = null; q.hud.open({k: 'realm'}); await new Promise(r => setTimeout(r, 1200)); }, MONTH);
  for (const [name, x, y, z] of VIEWS){ if (ONLY && !ONLY.some(o => name.startsWith(o))) continue;
    await p.evaluate(async ([x, y, z]) => { const q = window.__iq, M = q.realm; M.follow = false; M.cam = [x, y]; q.zoom(z, 'realm'); M.zoom = z; for (let k = 0; k < 120; k++){ await new Promise(r => requestAnimationFrame(r)); if (k > 20 && M.warm) break; } await new Promise(r => setTimeout(r, 600)); }, [x, y, z]);
    await p.screenshot({path: `${OUT}/map_${name}.png`}); console.log('shot', name); }
  for (const id of TOWNS){ if (ONLY && !ONLY.some(o => ('town_' + id).startsWith(o))) continue;
    const ok = await p.evaluate(async (id) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); try { q.hud.watchScene = false; q.hud.modal = null; q.hud.open({k: 'town', place: id}); } catch (e) { return String(e); } for (let i = 0; i < 240 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === id); i++) await wait(250); await wait(1500); q.hud.modal = {k: 'town', place: id}; await wait(800); return q.town && q.town.place === id ? true : 'not opened'; }, id);
    if (ok !== true){ console.log('town', id, ok); continue; } await p.screenshot({path: `${OUT}/town_${id}.png`}); console.log('shot town', id);
    /* a second shot of the place's own things (view/northtown.js own): the camera on the first of them it laid out */
    const own = await p.evaluate(async (id) => { const q = window.__iq, NT = (await import('/src/view/northtown.js')).NORTH_TOWN[id]; if (!NT || !q.town || !q.town.L) return false; const objs = q.town.L.objs || q.town.L.d.objs;
      const dd = q.town.L.d || q.town.L, cx = (dd.W || 0)/2, cy = (dd.H || 0)/2, own = new Set(NT.own.map(([m]) => m)), o = objs.filter(x => own.has(x.type)).sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))[0]; if (!o) return false; q.town.follow = null; q.town.cam = [o.x + 1 + (cx - o.x)*.35, o.y + 1 + (cy - o.y)*.35];      /* (the place's own thing nearest its middle, the camera a little further in: framed inside the map) */ await new Promise(r => setTimeout(r, 1500)); return o.type; }, id);
    if (own){ await p.screenshot({path: `${OUT}/town_${id}_own.png`}); console.log('shot own', id, own); } }
  console.log(errs.length ? 'errors:\n' + errs.slice(0, 12).join('\n') : 'no page errors'); await b.close();
})();
