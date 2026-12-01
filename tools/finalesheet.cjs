// R10: every finale tableau built and laid side by side at 1x (the scenes the five-marks beat and the last mark use),
// for review. Usage: node tools/finalesheet.cjs <out.png> [port] [names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/finalesheet.png', PORT = process.argv[3] || '19399', ONLY = process.argv[4] || '';
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 900, height: 900}}); const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(4000);
  const url = await p.evaluate(async (ONLY) => { const A = await import('/src/view/finaleart.js'), SI = await import('/src/view/startinfo.js'), I = SI.startSummary(window.__iq.guild);
    const run = v => { if (v && typeof v.next === 'function'){ let r; while (!(r = v.next()).done); return r.value; } return v; };
    const all = {seal: () => A.seal(I), door: () => A.door(I), board: () => A.board(I, []), skull: () => A.skull(I), warfall: () => A.warfall(I)};
    for (const k of ['bestiary', 'houses', 'relics', 'regions', 'cult', 'legend']) all['x_' + k] = () => A.extra(I, k);
    const names = ONLY ? ONLY.split(',') : Object.keys(all), cv = document.createElement('canvas'); cv.width = 148*names.length; cv.height = 324; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    for (let i = 0; i < names.length; i++){ const sc = run(all[names[i]]()), c = document.createElement('canvas'); c.width = 144; c.height = 320; const cg = c.getContext('2d'); cg.imageSmoothingEnabled = false;
      cg.drawImage(sc.c, 0, 0); if (sc.live) sc.live(cg, 1.6, 0); g.drawImage(c, 2 + i*148, 2); }
    return cv.toDataURL(); }, ONLY);
  require('fs').writeFileSync(OUT, Buffer.from(url.split(',')[1], 'base64')); console.log(errs.join('\n') || 'ok'); await b.close(); })();
