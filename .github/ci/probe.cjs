// place3 pictures: the hall's rooms the rules changed, on main (before) and on the branch (after), every room at its top
// tier, rank F, at iPhone 16 Pro size (402 x 874 CSS px, 3x) with WebGL forced on; pictures into the log as base64.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [PA, PB, DIR] = [process.argv[2] || '8765', process.argv[3] || '8766', process.argv[4] || '/tmp/shots'];
const ROOMS = ['maproom', 'forge', 'armoury', 'great_aislew', 'vault', 'archive'];
fs.mkdirSync(DIR, {recursive: true});
(async () => { const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  for (const [tag, port] of [['after', PA], ['before', PB]]){
    const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => console.log(tag, 'page error', e.message));
    await p.goto(`http://localhost:${port}/?dev=1&fps=free&gl=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
    const spots = await p.evaluate(async (names) => { const q = window.__iq, H = await import('/src/sim/hall.js'), g = q.guild, wait = ms => new Promise(r => setTimeout(r, ms));
      for (const id of Object.keys(H.ROOMS)) g.rooms[id] = H.maxTier ? H.maxTier(id) : 3; g.realm.rank = 'F'; g.project = null; q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(1500);
      const d = q.hall.L.d, out = {}; for (const n of names){ const r = d.rooms.find(x => x.id === n); if (r) out[n] = [r.x + r.w/2, r.y + r.h/2]; } return out; }, ROOMS);
    try { await p.getByText('GOT IT').first().click({timeout: 3000}); await p.waitForTimeout(500); } catch (e) {}
    for (const [n, cam] of Object.entries(spots)){ await p.evaluate(async cam => { const q = window.__iq; q.hall.cam = cam; q.zoom(2.2, 'hall'); await new Promise(r => setTimeout(r, 2500)); }, cam);
      const buf = await p.screenshot({type: 'jpeg', quality: 60, scale: 'css'}), b64 = buf.toString('base64'); console.log(`IMG-BEGIN ${n}-${tag}.jpg`); for (let i = 0; i < b64.length; i += 4000) console.log('IMG ' + b64.slice(i, i + 4000)); console.log('IMG-END'); }
    console.log(tag, JSON.stringify(spots)); await c.close(); }
  await b.close(); })().catch(e => { console.log('probe failed', e); process.exit(1); });
