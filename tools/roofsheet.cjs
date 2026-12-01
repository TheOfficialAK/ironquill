// R10b roofs (the user, 1 Dec: "can you research how roof can be made nice and less like a freaking warehouse"), the
// sample for the user's word: the forms on their own (hipped, half-hipped, cross-gabled, a jettied gable, dormers, a
// catslide over an outshot, a broken ridgeline with its stacks) in the Heartland, on the Coast and in the North at 2x;
// and Saltmere's real inn as this build paints it, at 1x (FORMS=0 skips the strip: an older build has no forms).
//   node tools/roofsheet.cjs <out-prefix> [port]      writes <prefix>-forms.png and <prefix>-inn.png
const { chromium } = require('playwright'), fs = require('fs');
const [OUT, PORT] = [process.argv[2] || '/tmp/roofs', process.argv[3] || '8873'];
(async () => { const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  const r = await p.evaluate(async forms => { const P = await import('/src/view/propart.js'), BA = await import('/src/view/buildart.js'), CM = await import('/src/view/citymap.js'), out = {};
    const c = new CM.CityMap('saltmere'); c.sync(window.__iq.guild, new Set()); const bd = c.L.bld.find(x => x.svc === 'inn'); out.inn = BA.painted('roofs:inn', BA.makeSpec(bd, c.P)).cv.toDataURL();
    if (!forms) return out;
    const FORMS = ['hip', 'halfhip', 'cross', 'jetty', 'dormers', 'catslide', 'broken'], WORD = {hip: 'hipped', halfhip: 'half-hipped', cross: 'a cross gable', jetty: 'a jettied gable', dormers: 'dormers', catslide: 'a catslide', broken: 'a broken ridgeline'};
    const LANDS = [['the Heartland', 'heart', {wall: 'plaster', base: 'stone', roof: 'tile'}], ['the Coast', 'coast', {wall: 'whitewash', base: 'whitewash', roof: 'bluetile'}], ['the North', 'north', {}]];
    const cells = LANDS.map(([nm, land, mats]) => FORMS.map(f => { const w = f === 'broken' ? 9 : f === 'jetty' ? 3.4 : 6, d = 4; return {B: P.paintModel(P.RANGE_BUILD('form', land, f, w, d, Object.assign({doors: [{side: 'A', at: Math.min(w - .6, 1.6)}]}, mats))), lab: `${WORD[f]}, ${nm}`}; }));
    const S = 2, PAD = 12, LAB = 16, cw = Math.max(...cells.flat().map(q => q.B.cw)), ch = Math.max(...cells.flat().map(q => q.B.ch));
    const cv = document.createElement('canvas'); cv.width = PAD + FORMS.length*(cw*S + PAD); cv.height = PAD + LANDS.length*(ch*S + LAB + PAD); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#5f6a4c'; g.fillRect(0, 0, cv.width, cv.height); g.font = '13px monospace'; g.fillStyle = '#f0e8d4';
    cells.forEach((row, i) => row.forEach((q, k) => { const x = PAD + k*(cw*S + PAD), y = PAD + i*(ch*S + LAB + PAD); g.fillText(q.lab, x, y + 12); g.drawImage(q.B.cv, x + (cw - q.B.cw)*S/2, y + LAB + (ch - q.B.ch)*S, q.B.cw*S, q.B.ch*S); }));
    out.forms = cv.toDataURL(); return out; }, process.env.FORMS !== '0');
  for (const [k, u] of Object.entries(r)){ fs.writeFileSync(`${OUT}-${k}.png`, Buffer.from(u.split(',')[1], 'base64')); console.log('wrote', `${OUT}-${k}.png`); }
  await b.close(); })();
