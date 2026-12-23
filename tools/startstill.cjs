// The start page's land stands still (iq-m5-103; the user, 3 Nov: "why does the ground shift"): each backdrop drawn at
// several moments, and every pixel that changed between them marked. Only what truly moves may show (clouds, mist, smoke,
// the water's shimmer, birds, flags, the coach, firelight); the land, buildings, trees, roads and banks must not.
// Writes <dir>/still_<scene>.png: the frames side by side, then the changed pixels in red over the first frame darkened.
// Since iq-m5-192 (the rules ledger's gap, "no check yet that the land stays still") it also holds the rule: every baked
// layer (the land, buildings, trees, roads and banks) laid at the same place in every frame (no parallax, no drift), and
// what moves (the live layers: clouds, mist, smoke, water, birds, flags, the coach, firelight) under STILL_MAX of the
// scene; it ends "the land stands still on every backdrop", else LAND MOVES with the backdrop.
//   node tools/startstill.cjs <dir> [port]      (PHONE: iPhone 17 Pro size)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const STILL_MAX = .15, OUT = process.argv[2] || '/tmp/startstill', PORT = process.argv[3] || process.env.PORT || 8765, TIMES = [4, 14, 24, 34];
const FOUR = [{cls: 'paladin', name: 'Brann'}, {cls: 'ranger', name: 'Wren'}, {cls: 'mage', name: 'Odrin'}, {cls: 'berserker', name: 'Brynja'}];
const SCENES = [['A-dawn', {scene: 'dawn', stage: 1, rank: 'D'}], ['B-night', {scene: 'night', stage: 1}], ['C-lair', {scene: 'lair', stage: 1, where: 'The Company is inside the Greywater Catacombs.'}], ['D-road', {scene: 'road', stage: 1, where: 'The Company is on the road to Highmoor.'}], ['E-town', {scene: 'town', stage: 1, where: 'The Company is in Highmoor.', company: [{cls: 'paladin', name: 'Brann'}, {cls: 'ranger', name: 'Wren'}, {cls: 'mage', name: 'Odrin'}, {cls: 'berserker', name: 'Brynja'}]}],
  // the owner's painted scenes (view/startpaint.js): `id` the picture that must really be the one shown, never the drawn scene it falls back to
  ...[['F-lair', 'lair', 214], ['G-siege', 'siege', 214], ['H-beast', 'beast', 214], ['I-watch', 'watch', 214], ['J-road', 'road', 214], ['L-waynight', 'waynight', 214], ['K-camp', 'camp', 214], ...[0, 1, 2, 3].flatMap(st => [['spring', 40], ['summer', 130], ['autumn', 214], ['winter', 300]].map(([se, day]) => [`L-hall${st}-${se}`, 'hall', day, `hall${st}${se}`, st]))].map(([n, scene, day, id = scene, stage = 2]) => [n, {scene, stage, day, company: FOUR}, id])];
(async () => { const bad = [];
  fs.mkdirSync(OUT, {recursive: true}); const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, isMobile: true, hasTouch: true}); const p = await c.newPage();
  await p.goto(`http://localhost:${PORT}/?dev=1&start=1`); await p.waitForFunction(() => window.__iq && window.__iq.start, null, {timeout: 60000});
  await p.addStyleTag({content: '#safe{height:62px !important} #safeb{height:34px !important}'}); await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(400);
  for (const [name, info, id] of SCENES){
    await p.evaluate(info => { window.__iq.startTest({info: Object.assign({fresh: false, where: 'The Company is at the hall.', at: Date.now() - 7*3600e3, day: 214}, info), ready: true, t: 4, still: false}); }, info);
    await p.waitForFunction(() => window.__iq.start.sc && !window.__iq.start.pend && !window.__iq.start.prev, null, {timeout: 60000}); await p.waitForTimeout(300);
    const shown = await p.evaluate(() => window.__iq.start.sc.id); if (id && shown !== id) bad.push(`${name}: the picture ${id} was not shown (${shown} was)`);
    const r = await p.evaluate(async (TIMES) => { const cv = document.getElementById('screen'), W = cv.width, H = cv.height, frames = []; globalThis.__IQ_STILL = []; const laid = {};
      for (const t of TIMES){ window.__iq.start.t = t; await new Promise(r => setTimeout(r, 140)); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const k = document.createElement('canvas'); k.width = W; k.height = H; k.getContext('2d').drawImage(cv, 0, 0); frames.push(k);
        for (const [key, i, ...at] of globalThis.__IQ_STILL.splice(0)){ const id = key + '/' + i, a = at.join(','); (laid[id] = laid[id] || new Set()).add(a); } }
      const moved = Object.entries(laid).filter(([, v]) => v.size > 1).map(([k]) => k); globalThis.__IQ_STILL = null;
      const D = frames.map(f => f.getContext('2d').getImageData(0, 0, W, H).data), cardTop = Math.round(H*.6);      // above the card: the scene itself
      const s = 4, out = document.createElement('canvas'); out.width = (W/s | 0)*(frames.length + 1); out.height = H/s | 0; const og = out.getContext('2d');
      frames.forEach((f, i) => og.drawImage(f, i*(W/s | 0), 0, W/s | 0, H/s | 0));
      const m = og.createImageData(W/s | 0, H/s | 0); let changed = 0, n = 0;
      for (let y = 0; y < (H/s | 0); y++) for (let x = 0; x < (W/s | 0); x++){ const i = ((y*s)*W + x*s)*4, o = (y*(W/s | 0) + x)*4; let ch = false;
        for (let f = 1; f < D.length; f++) if (Math.abs(D[f][i] - D[0][i]) + Math.abs(D[f][i + 1] - D[0][i + 1]) + Math.abs(D[f][i + 2] - D[0][i + 2]) > 24){ ch = true; break; }
        if (y*s < cardTop){ n++; if (ch) changed++; }
        if (ch){ m.data[o] = 255; m.data[o + 1] = 40; m.data[o + 2] = 40; } else { m.data[o] = D[0][i]*.3; m.data[o + 1] = D[0][i + 1]*.3; m.data[o + 2] = D[0][i + 2]*.3; } m.data[o + 3] = 255; }
      og.putImageData(m, frames.length*(W/s | 0), 0); return {url: out.toDataURL('image/png'), share: changed/n, moved, layers: Object.keys(laid).length}; }, TIMES);
    fs.writeFileSync(path.join(OUT, `still_${name}.png`), Buffer.from(r.url.split(',')[1], 'base64'));
    console.log(name.padEnd(8), `${(r.share*100).toFixed(1)}% of the scene changed over ${TIMES[TIMES.length - 1] - TIMES[0]} s (red: what moved); ${r.layers} baked layers laid, ${r.moved.length} moved`);
    if (!r.layers) bad.push(`${name}: no baked layer was seen drawn`); if (r.moved.length) bad.push(`${name}: a baked layer moved (${r.moved.join(', ')})`); if (r.share > STILL_MAX) bad.push(`${name}: ${(r.share*100).toFixed(1)}% of the scene moved (at most ${STILL_MAX*100}%)`);
  }
  await b.close();
  if (bad.length){ for (const x of bad) console.log('LAND MOVES', x); process.exitCode = 1; } else console.log('the land stands still on every backdrop');
})();
