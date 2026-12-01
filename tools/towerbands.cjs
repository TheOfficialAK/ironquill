// R10: the Unending's twenty bands on one contact sheet each way (the main session's review): for each band a run of its
// own wall (view/wallart.js, its style in view/towerdress.js) standing on its floor's tone, its three pieces
// (view/propart.js) and a townsperson beside them for scale, at 2x. Usage: node tools/towerbands.cjs <dir> [port]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [DIR, PORT] = [process.argv[2], process.argv[3] || '8873'];
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 1400, height: 900}})).newPage();
  p.on('pageerror', e => console.log('page error', e.message)); await p.goto(`http://localhost:${PORT}/tools/rigstrip.html`).catch(() => {}); await p.waitForTimeout(500);
  for (const way of ['spire', 'roots']){
    const png = await p.evaluate(async way => { const D = await import('/src/gfx/draw.js'); await D.ready; const RG = await import('/src/view/rig.js'), WA = await import('/src/view/wallart.js'), TD = await import('/src/view/towerdress.js'), PA = await import('/src/view/propart.js'), C = await import('/src/sim/climb.js');
      const bands = C.BANDS[way], CW = 470, CH = 170, cv = document.createElement('canvas'); cv.width = CW*2; cv.height = CH*5; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      g.fillStyle = '#141218'; g.fillRect(0, 0, cv.width, cv.height);
      bands.forEach((B, i) => { const x0 = (i % 2)*CW, y0 = Math.floor(i/2)*CH, T = TD.TOWER_BANDS[B.key], f = T.floor;
        // the floor's tone over a neutral flag, a diamond strip
        g.fillStyle = `rgb(${Math.round(110*(1 - f[3]) + f[0]*f[3])},${Math.round(104*(1 - f[3]) + f[1]*f[3])},${Math.round(98*(1 - f[3]) + f[2]*f[3])})`;
        g.beginPath(); g.moveTo(x0 + 20, y0 + 138); g.lineTo(x0 + 120, y0 + 88); g.lineTo(x0 + 220, y0 + 138); g.lineTo(x0 + 120, y0 + 160); g.closePath(); g.fill();
        // the wall: five tall blocks along the back
        WA.WALLART.left = 1e9; for (let c = 0; c < 6; c++){ const bl = WA.wallBlock('tw_' + B.key, c, 3, true, true, false); if (bl) g.drawImage(bl, x0 + 20 + c*16, y0 + 44 + (5 - c)*8 - 4); }
        // a townsperson for scale, then its three pieces
        const e = {id: 'p' + i, name: 'Mara Hale', layers: ['tf_man_c'], anim: {atk: 0, hit: 0, cast: 0, walk: 0, work: 0}, x: 0, y: 0, px: 0, py: 0, facing: 1, alive: true, downed: false, cd: 1};
        RG.rigDraw(g, e, e.layers, x0 + 234, y0 + 152, 1, 1, 10, {});
        let px = x0 + 262; T.props.forEach(n => { const md = PA.buildModel(n, 0, 1), P = PA.paintModel(md); g.drawImage(P.cv, px, y0 + 152 - P.cv.height); px += P.cv.width + 6; });
        g.fillStyle = '#f2d88a'; g.font = '10px monospace'; g.fillText(`${B.name} (${T.props.join(', ')})`, x0 + 6, y0 + 12); });
      const out = document.createElement('canvas'); out.width = cv.width*2; out.height = cv.height*2; const o = out.getContext('2d'); o.imageSmoothingEnabled = false; o.drawImage(cv, 0, 0, out.width, out.height);
      return out.toDataURL('image/png'); }, way);
    fs.writeFileSync(path.join(DIR, `bands-${way}.png`), Buffer.from(png.split(',')[1], 'base64')); console.log('bands', way); }
  await b.close(); })();
