// place4 pictures: towns where the rules moved a piece, on main (before) and on the branch (after), at iPhone 16 Pro size
// (402 x 874 CSS px, 3x) with WebGL forced on; pictures into the log as base64.
const { chromium } = require('playwright'), fs = require('fs');
const [PA, PB, DIR] = [process.argv[2] || '8765', process.argv[3] || '8766', process.argv[4] || '/tmp/shots'];
const SPOTS = [['millbrook', 49.5, 25.5, 'bench'], ['millbrook', 56.5, 30.5, 'bannerpole'], ['saltmere', 94.5, 127.5, 'woodpile'], ['ashby', 41.5, 26.5, 'woodpile'], ['thornby', 52.5, 59.5, 'stonebench']];
fs.mkdirSync(DIR, {recursive: true});
(async () => { const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  for (const [tag, port] of [['after', PA], ['before', PB]]){
    const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => console.log(tag, 'page error', e.message));
    await p.goto(`http://localhost:${port}/?dev=1&fps=free&gl=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
    try { await p.getByText('GOT IT').first().click({timeout: 3000}); await p.waitForTimeout(500); } catch (e) {}
    for (const [id, x, y, what] of SPOTS){
      try { await p.evaluate(id => { const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'town', place: id}); }, id);
        await p.waitForFunction(id => window.__iq.townReady(id), id, {timeout: 120000}).catch(() => {});
        await p.waitForTimeout(2500);
        await p.evaluate(([x, y]) => { const q = window.__iq; q.zoom(2.4, 'town'); const t = q.town; if (t.stage) t.stage.follow = false; t.followId = null; t.cam = [x, y]; }, [x, y]);
        await p.waitForTimeout(3000);
        const buf = await p.screenshot({type: 'jpeg', quality: 60, scale: 'css'}), b64 = buf.toString('base64'); console.log(`IMG-BEGIN ${id}-${what}-${tag}.jpg`); for (let i = 0; i < b64.length; i += 4000) console.log('IMG ' + b64.slice(i, i + 4000));
      } catch (e) { console.log(tag, id, 'failed', e.message); } }
    await c.close(); }
  await b.close(); })().catch(e => { console.log('probe failed', e); process.exit(1); });
