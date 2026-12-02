// BLD-RE (2 Dec): the buildings that kept the old art until now, painted through the range composer in their own place:
// poor homes, the hot trades with their furnace mouths, the stables, barns and halls, Hrimgard's castle, ice hut and lodge,
// Reedmarsh's halls; a contact sheet at 2x.   node tools/bldre.cjs <out.png> [port]   (PRE=old: the old painting, for a before)
const { chromium } = require('playwright'), fs = require('fs');
const [OUT, PORT] = [process.argv[2] || '/tmp/bldre.png', process.argv[3] || '8873'];
const PICK = [['saltmere', 'home', 1], ['highmoor', 'home', 1], ['cinderhold', 'smithy'], ['cinderhold', 'forge'], ['cinderhold', 'furnacehouse'], ['cinderhold', 'barracks'], ['highmoor', 'stables'], ['highmoor', 'bank'], ['millbrook', 'barn'], ['millbrook', 'churchhouse'],
  ['hrimgard', 'castle'], ['hrimgard', 'icehut'], ['hrimgard', 'lodge'], ['hrimgard', 'stables'], ['hrimgard', 'sagahouse'], ['reedmarsh', 'inn'], ['reedmarsh', 'temple'], ['reedmarsh', 'bakery'], ['saltmere', 'customhouse'], ['cragfoot', 'home'], ['fernhythe', 'home'], ['varrowmill', 'manor'],
  ['@heart', 'g_great'], ['@weald', 'g_great'], ['@fen', 'g_tavern'], ['@downs', 'g_forge'], ['@cinder', 'g_great'], ['@fells', 'g_barracks'], ['@hoarfast', 'g_great'], ['@shatter', 'g_archive']];      /* (@country: a guild's hall there, a rival's or our moved seat, tier 4) */
(async () => { const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  const u = await p.evaluate(async ([PICK, old]) => { const BA = await import('/src/view/buildart.js'), CM = await import('/src/view/citymap.js'), cells = [], maps = {};
    for (const [id, svc, poor] of PICK){ if (id[0] === '@'){ const P = {id: 'seat' + id, kind: 'guild', country: id.slice(1)}, bd = {svc, x: 0, y: 0, w: svc === 'g_great' ? 26 : 12, h: svc === 'g_great' ? 18 : 8, doors: [[6, svc === 'g_great' ? 17 : 7, 0, 1]], tier: 4}, sp = BA.makeSpec(bd, P); if (old) delete sp.range; cells.push({B: BA.painted('bldre:' + old + id + svc, sp), lab: `a hall in ${id.slice(1)} ${svc}`}); continue; }
      const c = maps[id] || (maps[id] = new CM.CityMap(id)); c.sync(window.__iq.guild, new Set()); const bd = c.L.bld.find(x => x.svc === svc && (!poor || x.poor)) || c.closed.find(x => x.svc === svc); if (!bd) continue;
      const sp = BA.makeSpec(bd, c.P); if (old) delete sp.range; cells.push({B: BA.painted('bldre:' + old + id + svc + bd.x + ',' + bd.y, sp), lab: `${id} ${svc}${poor ? ' (poor)' : ''}`}); }
    const S = 2, PAD = 10, LAB = 14, COLS = 6, cw = Math.max(...cells.map(q => q.B.cw)), ch = Math.max(...cells.map(q => q.B.ch)), rows = Math.ceil(cells.length/COLS);
    const cv = document.createElement('canvas'); cv.width = PAD + COLS*(cw*S + PAD); cv.height = PAD + rows*(ch*S + LAB + PAD); const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#5f6a4c'; g.fillRect(0, 0, cv.width, cv.height); g.font = '12px monospace'; g.fillStyle = '#f0e8d4';
    cells.forEach((q, i) => { const x = PAD + (i % COLS)*(cw*S + PAD), y = PAD + Math.floor(i/COLS)*(ch*S + LAB + PAD); g.fillText(q.lab, x, y + 11); g.drawImage(q.B.cv, x + (cw - q.B.cw)*S/2, y + LAB + (ch - q.B.ch)*S, q.B.cw*S, q.B.ch*S); });
    return cv.toDataURL(); }, [PICK, process.env.PRE === 'old']);
  fs.writeFileSync(OUT, Buffer.from(u.split(',')[1], 'base64')); console.log('wrote', OUT); await b.close(); })();
