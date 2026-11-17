// Contact sheet for iq-m5-304, the Armoury Plan's G8 (the name is the look): every word of a lower piece's name, the
// house devices, makers' marks, the guild's device, scuffs, tempering and a gem, each icon and hero layer drawn plain and
// with its look at 4x, from the real atlas in the real game. Also counts the derived sprites and any page errors.
// Usage: node tools/shots304.cjs <outdir> [port]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots304', PORT = process.argv[3] || process.env.PORT || '8791';
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1})).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(4000);
  const res = await p.evaluate(async () => {
    const D = await import('/src/gfx/draw.js'), NL = await import('/src/view/namelook.js'), GA = await import('/src/view/gearart.js'), I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js');
    await D.ready; NL.NAMELOOK.guild = ['#e8b04a', '#1e2a5a']; NL.NAMELOOK.device = true; NL.NAMELOOK.company = new Set(['Ash']); NL.NAMELOOK.worn = new Set(['Ash']);
    const r = R.rng(304), rows = [], name = (rar, w, base) => rar === 'epi' ? `${base} of ${w}` : `${w} ${base}`;
    const WORDS = {com: ['Rusted', 'Battered', 'Cracked', 'Old'], unc: ['Iron', 'Sturdy', 'Worn', 'Plain', 'Militia'], rar: ['Ashen', 'Grave-iron', 'Bone-charm', 'Cinder', 'Sexton\'s', 'Tallow-gold', 'Gloam'], epi: ['the Pale Watch', 'the Drowned Moon', 'Hollowmere', 'the Sixth Dawn', 'the Ashen Court', 'Quiet Bells', 'the Low Kings']};
    for (const [rar, L] of Object.entries(WORDS)) for (const w of L){ const it = I.makeItem(r, 30, 0, rar, {slot: 'weapon', kind: 'sword'}); it.name = name(rar, w, 'Longsword'); const sh = I.makeItem(r, 30, 0, rar, {slot: 'offhand', kind: 'shield'}); sh.name = name(rar, w, 'Kite Shield'); rows.push([w, it, sh]); }
    { const it = I.makeItem(r, 30, 0, 'rar', {slot: 'weapon', kind: 'mace'}); it.forged = true; it.temper = 3; it.sockets = [{k: 'ruby', t: 1}]; rows.push(['forged, tempered, a ruby', it, Object.assign(I.makeItem(r, 30, 0, 'unc', {slot: 'offhand', kind: 'shield'}), {mk: 'Greywater'})]); }
    const S = 4, cw = 8 + 3*(26*S + 6), c = document.createElement('canvas'); c.width = cw; c.height = rows.length*(26*S + 6) + 8; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.fillStyle = '#2a2632'; q.fillRect(0, 0, c.width, c.height);
    rows.forEach(([w, it, sh], i) => { const y = 4 + i*(26*S + 6), base = GA.itemIcon(Object.assign({}, it, {name: 'Longsword', rar: it.rar})).split('~')[0];
      D.blit(q, base, 4, y, S); D.blit(q, GA.itemIcon(it), 4 + 26*S + 6, y, S); D.blit(q, GA.itemIcon(sh), 4 + 2*(26*S + 6), y, S); });
    const hero = {name: 'Ash', cls: 'knight', gear: Object.assign(I.starterKit(r, 'knight', 30), {weapon: rows[4][1], offhand: rows[4][2]})}, L = GA.gearLayers(hero);
    return {png: c.toDataURL('image/png'), made: NL.NAMELOOK.made, failed: NL.NAMELOOK.failed, layers: L.filter(n => n.includes('~')).length, atlas: [D.atlas.width, D.atlas.height, D.atlas.spare]}; });
  require('fs').writeFileSync(require('path').join(OUT, 'looks304.png'), Buffer.from(res.png.split(',')[1], 'base64'));
  console.log(JSON.stringify({made: res.made, failed: res.failed, heroLayersWithLook: res.layers, atlas: res.atlas, errors: errs.length}));
  if (errs.length) console.log(errs.slice(0, 5).join('\n'));
  await b.close(); process.exit(errs.length || !res.made ? 1 : 0);
})();
