/* The phoenix moves contact sheet (iq-m5-355): node tools/phxsheet355.cjs <port> <out.png>, with the repo served on <port> */
const { chromium } = require('playwright');
const PORT = process.argv[2], OUT = process.argv[3];
const html = `<!doctype html><body style="margin:0;background:#111"><canvas id=c width=1100 height=820></canvas><script type=module>
import { drawFoeFx, phoenixState } from '/src/view/foefx.js';
import { fxFrame } from '/src/view/fxbudget.js';
const c = document.getElementById('c'), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
const moves = ['heathaze','pyrefall','phxrise','emberflare','ashring','emberfall','featherfall'], ks = [.1,.3,.5,.7,.9];
const cw = 150, ch = 100;
g.fillStyle = '#1a1620'; g.fillRect(0,0,1100,820);
moves.forEach((m, r) => ks.forEach((k, i) => { const ox = 160 + i*cw, oy = r*ch; g.save(); g.beginPath(); g.rect(ox, oy, cw, ch); g.clip();
  g.fillStyle = (r+i)%2 ? '#2a2430' : '#26202c'; g.fillRect(ox, oy, cw, ch); fxFrame(1100, 760);
  const S = (x, y) => [ox + cw/2 + (x - y)*16, oy + ch*.78 + (x + y)*8];
  const run = {heroes: [], foes: [{id: 1, x: 0, y: 0, alive: true, wb: 'phoenix', ember: m === 'emberflare'}], t: 0, zones: []};
  drawFoeFx(g, {move: m, x: 0, y: 0, id: 1, el: 'fire', r: m === 'featherfall' ? 1.5 : m === 'heathaze' ? 2 : m === 'emberfall' ? 1.4 : 1.6, t: k, life: 1, seed: 7}, S, run, k*2);
  g.restore(); }));
g.fillStyle = '#ddd'; g.font = '12px monospace'; moves.forEach((m, r) => g.fillText(m, 8, r*ch + 50));
// the lasting states: haze and pyre at three moments
['haze','pyre lit','pyre beaten'].forEach((nm, i) => { const ox = 160 + i*300, oy = 700 - 0; });
const states = [['haze', {haze: {x: 0, y: 0, r: 2.2, until: 5}}], ['pyre, fresh', {pyre: {t: 3.8, dealt: 0}}], ['pyre, near rising', {pyre: {t: .4, dealt: 0}}], ['pyre, struck hard', {pyre: {t: 2, dealt: 160}}]];
states.forEach(([nm, st], i) => { const ox = 160 + i*190, oy = 700; for (let fr = 0; fr < 1; fr++){ fxFrame(1100, 760);
  const S = (x, y) => [ox + 95 + (x - y)*16, oy + 40 + (x + y)*8]; const e = Object.assign({id: 1, x: 0, y: 0, alive: true, maxHp: 1000, wb: 'phoenix'}, st);
  phoenixState(g, e, S, {t: 0}, 1.3); } g.fillStyle = '#ddd'; g.fillText(nm, ox + 20, oy + 56); });
document.title = 'ok';
window.done = true;
</script>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1100, height: 820}});
  p.on('console', m => console.log('console', m.text())); p.on('pageerror', e => console.log('err', e.message));
  await p.route('**/sheet.html', r => r.fulfill({contentType: 'text/html', body: html}));
  await p.goto(`http://localhost:${PORT}/sheet.html`); await p.waitForFunction(() => window.done, null, {timeout: 20000});
  await p.screenshot({path: OUT}); await b.close(); })();
