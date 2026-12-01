// R10b, buildings redesigned: the town's real buildings by kind, each painted by view/buildart.js from its own town's
// layout, a row a kind of the first few in each of Greywater (the Heartland), Saltmere (the Coast) and Hrimgard (the
// North), and Reedmarsh's homes. Run against two servers (the build before and after) to pair them.
//   node tools/r10bsheets.cjs <outdir> [port]
const { chromium } = require('playwright'), fs = require('fs');
const [OUT, PORT] = [process.argv[2] || '/tmp/r10b', process.argv[3] || '8873'];
const KINDS = {house: ['home'], inn: ['inn', 'tavern'], shop: ['apothecary', 'jeweller', 'tailor', 'market', 'tradepost', 'arms', 'armoury', 'bakery', 'store'], temple: ['temple', 'shrine'], guildhall: ['guild', 'lawhouse', 'militiahall', 'courthall', 'mcompanies']};
const TOWNS = ['greywater', 'saltmere', 'hrimgard', 'reedmarsh'];
(async () => { fs.mkdirSync(OUT, {recursive: true}); const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1200, height: 800}});
  p.on('pageerror', e => console.log('ERR', String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  const out = await p.evaluate(async ([KINDS, TOWNS]) => {
    const BA = await import('/src/view/buildart.js'), CM = await import('/src/view/citymap.js'), S = 2, res = {};
    const towns = TOWNS.map(t => { const c = new CM.CityMap(t); c.sync(window.__iq.guild, new Set()); return c; });
    const cell = (c, bd) => { const B = BA.painted('r10b:' + c.P.id + bd.x + ',' + bd.y, BA.makeSpec(bd, c.P)); return B && B.cv; };
    const strip = (imgs, label) => { const w = imgs.reduce((a, i) => a + (i ? i.width + 10 : 0), 10), h = Math.max(...imgs.map(i => i ? i.height : 0)) + 26;
      const cv = document.createElement('canvas'); cv.width = w*S; cv.height = h*S; const q = cv.getContext('2d'); q.imageSmoothingEnabled = false; q.fillStyle = '#5f6a4c'; q.fillRect(0, 0, cv.width, cv.height);
      q.fillStyle = '#f0e8d4'; q.font = '22px monospace'; q.fillText(label, 10, 26); let x = 10; for (const i of imgs) if (i){ q.drawImage(i, x*S, (h - i.height - 4)*S, i.width*S, i.height*S); x += i.width + 10; } return cv.toDataURL(); };
    for (const [kind, svcs] of Object.entries(KINDS)) for (const [k, c] of towns.entries()){ if (c.P.id === 'reedmarsh' && kind !== 'house') continue;
      const list = c.L.bld.filter(x => svcs.includes(x.svc)).slice(0, kind === 'house' ? 5 : 3); if (!list.length) continue;
      res[kind + '_' + c.P.id] = strip(list.map(bd => cell(c, bd)), kind + ' · ' + c.P.id); }
    return res; }, [KINDS, TOWNS]);
  for (const [k, u] of Object.entries(out)){ fs.writeFileSync(`${OUT}/${k}.png`, Buffer.from(u.split(',')[1], 'base64')); }
  console.log('wrote', Object.keys(out).length); await b.close(); })();
