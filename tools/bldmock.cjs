// R10b, buildings redesigned: the design's sheets. For each kind of building, the outside as it is now (view/buildart.js,
// real buildings of Greywater, Saltmere and Hrimgard and the Guild Quarter's great hall) beside the two options of
// tools/designs/bldmock.mjs in the Heartland, on the Coast and in the North; and Reedmarsh's homes. Each sheet at twice
// the game's pixels. Usage: node tools/bldmock.cjs <outdir> [port]
const { chromium } = require('playwright'), fs = require('fs');
const [OUT, PORT] = [process.argv[2] || 'docs/designs/buildings', process.argv[3] || '8873'];
const BEFORE = {house: ['home', 'home', 'home'], inn: ['inn', 'inn', 'inn'], shop: ['apothecary', 'apothecary', 'arms'], temple: ['temple', 'temple', 'temple'], guildhall: ['militiahall', 'guild', 'lawhouse']};
const TOWNS = ['greywater', 'saltmere', 'hrimgard'], LANDS = ['heart', 'coast', 'north'];
(async () => { fs.mkdirSync(OUT, {recursive: true}); const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1400, height: 900}});
  p.on('pageerror', e => console.log('ERR', String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  const sheets = await p.evaluate(async ([BEFORE, TOWNS, LANDS]) => {
    const P = await import('/src/view/propart.js'), D = await import('/tools/designs/bldmock.mjs'), BA = await import('/src/view/buildart.js'), CM = await import('/src/view/citymap.js'), HM = await import('/src/view/hallmap.js'), GU = await import('/src/sim/guild.js'), H = await import('/src/sim/hall.js');
    const mk = D.mockModels(P.MODELS, {box: P.box, cyl: P.cyl, cone: P.cone, rod: P.rod, polyOf: P.polyOf, ell: P.ell, K: P.PROP_K});
    const S = 2, PAD = 16, LAB = 16;
    // a cell: {img, sh, dx, dy} drawn bottom-aligned; the art's shadow by its own offset
    const fromArt = A => ({img: A.cv, sh: A.sh ? A.sh.cv : null, sx: A.sh ? A.sh.ox - A.ox : 0, sy: A.sh ? A.sh.oy - A.oy : 0});
    const fromB = B => ({img: B.cv || B.canvas || B.c, sh: null, sx: 0, sy: 0});
    const towns = TOWNS.map(t => { const c = new CM.CityMap(t); c.sync(window.__iq.guild, new Set()); return c; });
    const bdOf = (svc, k) => towns[k].L.bld.find(x => x.svc === svc);
    const beforeOf = (svc, k) => { const c = towns[k], bd = bdOf(svc, k); if (!bd) return null; const sp = BA.makeSpec(bd, c.P); return fromB(BA.painted('r10b:' + svc + TOWNS[k], sp)); };
    const g = GU.newGuild(); g.realm.rank = 'S'; for (const id of Object.keys(H.ROOMS)) g.rooms[id] = H.maxTier(id); const hm = new HM.HallMap(); hm.sync(g, new Set());
    const great = (() => { const bd = [...(hm.closed || [])].filter(b => b.spec).sort((a, b) => b.w*b.h - a.w*a.h)[0]; if (!bd || !bd.spec) return null; window.__gfoot = [bd.w || 16, bd.h || 8]; return fromB(BA.painted(bd.key, bd.spec)); })();
    const sheet = (title, cols) => { const cw = Math.max(...cols.flatMap(c => c.cells.map(x => x ? x.img.width : 0))) + 8, ch = Math.max(...cols.flatMap(c => c.cells.map(x => x ? x.img.height : 0))) + 8;
      const W = cols.length*cw*S + PAD*2, Hh = (ch*S + LAB) + PAD*2 + LAB; const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const q = cv.getContext('2d'); q.imageSmoothingEnabled = false;
      q.fillStyle = '#2a2730'; q.fillRect(0, 0, W, Hh); q.fillStyle = '#e8e0cc'; q.font = '13px monospace'; q.fillText(title, PAD, PAD + 4);
      cols.forEach((col, i) => { const X = PAD + i*cw*S, Y = PAD + LAB; q.fillStyle = i % 2 ? '#5f6a4c' : '#66724f'; q.fillRect(X, Y, cw*S - 4, ch*S); q.fillStyle = '#e8e0cc'; q.fillText(col.label, X + 4, Y + ch*S + 13);
        for (const c of col.cells) if (c){ const x = X + (cw - c.img.width)/2*S, y = Y + (ch - c.img.height - 4)*S; if (c.sh){ q.globalAlpha = .5; q.drawImage(c.sh, x + c.sx*S, y + c.sy*S, c.sh.width*S, c.sh.height*S); q.globalAlpha = 1; } q.drawImage(c.img, x, y, c.img.width*S, c.img.height*S); } });
      return cv.toDataURL(); };
    const out = {};
    for (const kind of D.KINDS){ const cols = [];
      if (kind === 'greathall') cols.push({label: 'now: the great hall', cells: [great]});
      else LANDS.forEach((l, k) => cols.push({label: 'now: ' + TOWNS[k], cells: [beforeOf(BEFORE[kind][k], k)]}));
      for (const o of ['A', 'B']) LANDS.forEach((l, k) => { const bd = kind === 'greathall' ? {w: (window.__gfoot || [16])[0], h: (window.__gfoot || [0, 8])[1]} : bdOf(BEFORE[kind][k], k) || {w: 6, h: 5}; cols.push({label: `${o} · ${D.COUNTRIES[l].name.replace('the ', '')} ${bd.w}x${bd.h}`, cells: [fromArt(P.art(mk(kind, l, o, bd.w, bd.h), 0))]}); });
      out[kind] = sheet(kind, cols); }
    { const c = new CM.CityMap('reedmarsh'); c.sync(window.__iq.guild, new Set()); const homes = c.L.bld.filter(x => x.svc === 'home').slice(0, 4).map(bd => fromB(BA.painted('r10b:fen' + bd.x + ',' + bd.y, BA.makeSpec(bd, c.P))));
      out.fenrow = sheet('Reedmarsh: its homes now, then options A and B', [...homes.map((h, i) => ({label: 'now: home ' + (i + 1), cells: [h]})), ...['A', 'B'].flatMap(o => c.L.bld.filter(x => x.svc === 'home').slice(0, 4).map((bd, v) => ({label: `${o} · home ${v + 1}`, cells: [fromArt(P.art(mk('fenhome', 'fen', o, bd.w, bd.h, v), 0))]})))]); }
    return out; }, [BEFORE, TOWNS, LANDS]);
  for (const [k, url] of Object.entries(sheets)){ fs.writeFileSync(`${OUT}/${k}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', k); }
  await b.close(); })();
