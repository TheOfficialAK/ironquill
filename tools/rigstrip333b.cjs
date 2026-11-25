// iq-m5-333b: the great beasts and giants as the rig draws them, frame by frame: each one's own blow (gore, rear, charge,
// rake, lunge, the bite) in six frames, a walk in six, and the walk away from behind in four, laid out on a strip
// enlarged three times. Usage: node tools/rigstrip333b.cjs <out.png> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/rigstrip333b.png', PORT = process.argv[3] || '19433';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1400, height: 900}}); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`);
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  const url = await p.evaluate(async () => {
    const R = await import('/src/view/rig.js'), D = await import('/src/view/rigdata.js'), G = await import('/src/gfx/draw.js'); globalThis.__IQ_RIG_NOBUDGET = 1;
    const names = ['mgq_wb_thornback', 'mgq_wb_greymaw', 'mgc_wb_mirecoil', 'mgq_wb_rimehorn', 'mgq_wb_gryphon', 'mgq_wb_wealdfather', 'mgq_wb_behemoth', 'mgq_wb_dragon', 'mgc_gb_brood', 'mg_gb_ossuary', 'mg_gb_ash', 'mg_gb_mountain', 'mg_gb_root', 'mg_gb_engine'];
    const CW = 190, CH = 130, cols = 16, c = document.createElement('canvas'); c.width = CW*cols; c.height = CH*names.length; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#4a603a'; g.fillRect(0, 0, c.width, c.height); g.font = '10px monospace';
    const draw = (e, L, x, y, now, o) => { let r = null; for (let k = 0; k < 6 && !r; k++){ const tmp = document.createElement('canvas'); tmp.width = 4; tmp.height = 4; r = R.rigDraw(tmp.getContext('2d'), e, L, 0, 0, 1, 1, now, o); } return R.rigDraw(g, e, L, x, y, 1, 1, now, o); };
    names.forEach((n, row) => {
      const y = row*CH + CH - 12, blow = D.ATTACKS[D.BEAST_ATK[n] || 'bite'];
      g.fillStyle = '#fff'; g.fillText(n + ' ' + (D.BEAST_ATK[n] || 'bite'), 4, row*CH + 11);
      // the blow: six frames through its time
      for (let i = 0; i < 6; i++){ const e = {id: n + 'a' + i, anim: {atk: 0}}; draw(e, [n], 0, 0, 1, {}); e.anim.atk = 1; draw(e, [n], 0, 0, 2, {}); draw(e, [n], CW*i + CW/2, y, 2 + blow.dur*(i + .5)/6, {fight: true}); }
      // the walk, and the walk away
      for (let i = 0; i < 6; i++){ const e = {id: n + 'w', anim: {walk: i*.19}}; draw(e, [n], CW*(6 + i) + CW/2, y, 5 + i*.12, {moving: true, dx: .05, dy: 0, wx: i*.4, wy: 0}); }
      for (let i = 0; i < 4; i++){ const e = {id: n + 'b', anim: {walk: i*.19}}; for (let k = 0; k < 8; k++) draw(e, [n], -999, -999, 7 + k*.05, {moving: true, dx: -.05, dy: -.05}); draw(e, [n], CW*(12 + i) + CW/2, y, 7.5 + i*.12, {moving: true, dx: -.05, dy: -.05}); }
    });
    return c.toDataURL(); });
  require('fs').writeFileSync(OUT + '.1x.png', Buffer.from(url.split(',')[1], 'base64'));
  console.log('drawn', errs.length ? errs.slice(0, 3) : 'no errors'); await b.close();
  require('child_process').execSync(`python3 -c "from PIL import Image; i=Image.open('${OUT}.1x.png'); i.resize((i.width*2, i.height*2), Image.NEAREST).save('${OUT}')"`); require('fs').unlinkSync(OUT + '.1x.png');
})();
