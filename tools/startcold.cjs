// The start page's first frames on a cold launch (start-screen-401, 12 Dec; the user, on an iPhone 16 Pro: "this still
// happens", the title IRONQUILL past the right edge and no scene for about a second before it "shows properly"). The game
// (main.js layout) sized the canvas at 2x on a 3x screen while src/boot.js went on drawing the start page at 3x until the
// game took it over: everything half as big again, the title centred past the middle, the card below the screen's foot.
// This launches the game cold at the iPhone 16 Pro's size (402 x 874 CSS px at 3x, the Dynamic Island's inset), the CPU
// slowed four times like a phone, on a new guild, a veteran guild far along and a guild mid-contract, then once more with
// the backdrop kept from the first launch; and records every frame from the very first:
//   - the title drawn centred on the canvas (within one art pixel) and whole on it, every frame;
//   - nothing drawn larger than the canvas it is drawn on (the interface's layer, every frame);
//   - once settled: the backdrop built and shown, CONTINUE or BEGIN on the screen above the home indicator;
//   - every launch opens on the night sky and the title, the picture iOS shows before it, and the title keeps its place and
//     size to the pixel in every frame after (429);
//   - a launch with the backdrop kept finds it at its first look, and no other takes the stage before it;
//   - the first launch after an update (the kept looks made by an older build) brings up the last look, and the new build's
//     crossfades in (start-screen-403).
// Prints "start page first frames hold" when every case holds, and FAIL lines otherwise.
// Usage: node tools/startcold.cjs [port]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('./police/fixedguild.cjs'); const fs = require('fs'), path = require('path'), zlib = require('zlib');
const PORT = process.argv[2] || process.env.PORT || '8765', ROOT = path.join(__dirname, '..');
const PHONE = {w: 402, h: 874, dpr: 3, top: 62, bottom: 34};      // the iPhone 16 Pro (the user's phone), and the 17 Pro's size
const corpus = label => { const dir = path.join(ROOT, 'tools/savecorpus'), b = fs.readdirSync(dir).sort((a, c) => a.localeCompare(c, undefined, {numeric: true})).reverse().find(d => fs.existsSync(path.join(dir, d, label + '.json.br')));
  const S = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(path.join(dir, b, label + '.json.br'))).toString()), keys = Object.assign({}, S.keys), now = Date.now(), away = 3*3600e3;
  const restamp = o => { if (!o) return; o.at = now - away; if (o.atS != null) o.atS = now - away; };
  const rebase = s => { const o = JSON.parse(s); restamp(o); restamp(o.guild); return JSON.stringify(o); };
  keys['ironquill.guild'] = rebase(keys['ironquill.guild']); if (keys['ironquill.m1.run']) keys['ironquill.m1.run'] = rebase(keys['ironquill.m1.run']); delete keys['ironquill.start'];
  return keys; };
const CASES = [['a new guild', null], ['a veteran far along, back after 3 hours', 'veteran'], ['mid-contract, back after 3 hours', 'contract']];
// every draw onto the screen's canvas, from before the page's first script
const HOOK = ([top, bottom]) => {
  const R = globalThis.__SC = {frames: [], draws: 0};
  const add = () => { if (document.head && !document.getElementById('sc-insets')){ const s = document.createElement('style'); s.id = 'sc-insets'; s.textContent = `#safe{height:${top}px !important} #safeb{height:${bottom}px !important}`; document.head.appendChild(s); } };
  document.addEventListener('readystatechange', add); new MutationObserver(add).observe(document, {childList: true, subtree: true});
  const di = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function(src, ...a){
    const cv = this.canvas;
    if (cv && cv.id === 'screen' && a.length === 4 && src && src.width){ const [x, y, w, h] = a, S = globalThis.__IQ_START || {};
      // the title: a picture TITLE wide (114 art pixels) laid at k screen pixels a pixel
      if (src.width === 114 && w > 0 && Math.abs(w/src.width - h/src.height) < 1e-6) R.frames.push({cw: cv.width, ch: cv.height, x, y, w, h, k: w/src.width, owner: S.owner || 'boot', sc: !!S.sc, sky: !S.sc || S.prev === 'sky', ms: Math.round(performance.now())});
      // the interface's layer: laid from (0, 0) over the whole canvas (not the backdrop's 144 x 320 composite)
      else if (x === 0 && y === 0 && !(src.width % 144 === 0 && src.height*144 === src.width*320) && w > cv.width*.8){ R.draws++; if (w > cv.width + 8 || h > cv.height + 8) (R.big = R.big || []).push({cw: cv.width, ch: cv.height, w: Math.round(w), h: Math.round(h), owner: S.owner || 'boot'}); } }
    return di.call(this, src, ...a); };
};
// the FRAME METER (iq-m5-401) in its own row: with it on, its plate covers no word and no button on the main screens
// (the user, 12 Dec: "the frame meter should not overlap ... on existing UI")
const SCREENS = [['the hall', null], ['the realm map', {k: 'realm'}], ['the guild', {k: 'guild'}], ['the roster', {k: 'roster'}], ['the Company', {k: 'company'}], ['the quest book', {k: 'quests'}], ['SETTINGS', {k: 'settings'}], ['a dungeon', 'run']];
async function meterCheck(p, fails, notes){
  await p.evaluate(() => { const S = globalThis.__IQ_START, h = S.hits.find(h => h.w >= 140); if (h) h.fn(); });
  await p.waitForFunction(() => !globalThis.__IQ_START.on, null, {timeout: 60000}).catch(() => fails.push('the frame meter: the game never went in from the start page'));
  await p.evaluate(() => { const q = window.__iq; q.guild.settings = Object.assign({}, q.guild.settings || {}, {meter: 1}); });
  let looked = 0;
  for (const [nm, o] of SCREENS){
    await p.evaluate(o => { const q = window.__iq; q.hud.modal = null; if (o === 'run') q.testRun({}); else if (o) q.hud.open(o); globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()}; }, o);
    await p.waitForTimeout(1200);
    const r = await p.evaluate(() => { const A = globalThis.__IQ_AUDIT, q = window.__iq, ui = q.hud; globalThis.__IQ_AUDIT = null;
      const m = A.texts.filter(t => /^FPS \d/.test(t.str)).pop(); if (!m) return {none: true};
      const plate = {x: m.x - 4, y: m.y - 2, w: m.w + 8, h: 12}, cw = document.getElementById('screen').width, uw = m.c || cw;
      const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + (b.h || 7) && b.y < a.y + a.h;
      const words = A.texts.filter(t => t !== m && t.cv === m.cv && !/^FPS \d/.test(t.str) && hit(plate, t)).map(t => t.str);
      const taps = (ui.hits || []).filter(h => h.w*h.h < .6*uw*(m.cv ? m.cv.height : 1e9) && hit(plate, h)).map(h => `${Math.round(h.x)},${Math.round(h.y)} ${Math.round(h.w)}x${Math.round(h.h)}`);
      return {plate, words, taps, safeTop: q.safeTop}; });
    if (r.none){ notes.push(`the frame meter: not drawn on ${nm}`); continue; }
    looked++;
    if (r.words.length || r.taps.length) fails.push(`the frame meter covers ${nm}: ${[...r.words.slice(0, 3).map(w => `"${w}"`), ...r.taps.slice(0, 3).map(t => `a button at ${t}`)].join(', ')}`);
    if (r.plate.y + r.plate.h > r.safeTop) fails.push(`the frame meter on ${nm} reaches below the top of the interface (plate foot ${r.plate.y + r.plate.h}, the interface from ${r.safeTop})`); }
  if (looked < SCREENS.length - 1) fails.push(`the frame meter was drawn on only ${looked} of ${SCREENS.length} screens`);
  notes.push(`the frame meter: looked at ${looked} screens`); }
(async () => {
  const b = await chromium.launch(), fails = [], notes = [];
  for (const [name, label] of CASES){
    const c = await b.newContext({viewport: {width: PHONE.w, height: PHONE.h}, screen: {width: PHONE.w, height: PHONE.h}, deviceScaleFactor: PHONE.dpr, isMobile: true, hasTouch: true});
    await c.addInitScript(HOOK, [PHONE.top, PHONE.bottom]);
    const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
    await p.goto(`http://localhost:${PORT}/index.html?dev=1&start=1&sc=0`); await p.waitForTimeout(300);
    await p.evaluate(K => { localStorage.clear(); if (K) for (const [k, v] of Object.entries(K)) localStorage.setItem(k, v); }, label ? corpus(label) : null);
    let saved = true, lastKey = null;      // (a new guild not yet saved when the app closed is a new guild again next launch, with other colours: another backdrop, rightly built)
    for (const pass of ['cold', 'cold, backdrop kept', 'after an update']){
      // (as a player would: the app stays open until the backdrop it built is kept; a reload before that, on a busy machine, is a launch with nothing kept yet)
      if (pass !== 'cold') await p.waitForFunction(() => { const S = globalThis.__IQ_START; return !S.sc || !!(S.kept && S.kept[S.sc.key]); }, null, {timeout: 60000}).catch(() => fails.push(`${name}: the backdrop built on the first launch was never kept`));
      if (pass === 'after an update'){ if (!saved) continue;      // (every kept look made over as an older build's: what a launch finds after the service worker brings a new build)
        await p.evaluate(async () => { const C = await caches.open('iq-start'), v = encodeURIComponent(globalThis.APP_VERSION || '');
          for (const q of await C.keys()){ if (!q.url.includes(v)) continue; const r = await C.match(q); await C.put(q.url.replace(v, 'iq-m5-000'), r); await C.delete(q); } }); }
      if (pass === 'cold, backdrop kept') saved = await p.evaluate(() => !!(localStorage.getItem('ironquill.start') || localStorage.getItem('ironquill.guild')));
      await p.goto(`http://localhost:${PORT}/index.html?dev=1&start=1&sc=${pass.length}`);
      let st = null; const t0 = Date.now();
      for (;;){ st = await p.evaluate(() => { const S = globalThis.__IQ_START || {}; return {owner: S.owner, ready: !!S.ready, sc: !!S.sc, pend: !!S.pend, gate: !!(S.gate && S.gate.on)}; }).catch(() => null);
        if (st && st.owner === 'main' && st.sc && !st.pend && (st.ready || st.gate)) break;
        if (Date.now() - t0 > 240e3){ fails.push(`${name}, ${pass}: the start page never settled (${JSON.stringify(st)})`); break; }
        await p.waitForTimeout(100); }
      await p.waitForTimeout(600);
      const R = await p.evaluate(() => { const S = globalThis.__IQ_START, cv = document.getElementById('screen'), us = cv.width/(S.laid ? S.laid.W/S.laid.us : cv.width);
        const hits = (S.hits || []).map(h => ({x: h.x, y: h.y, w: h.w, h: h.h})); return {key: S.sc ? S.sc.key : null, looks: (S.looks || []).map(l => ({key: l.key, hit: !!l.hit, old: !!l.old, ms: l.ms})), frames: globalThis.__SC.frames, big: globalThis.__SC.big || [], draws: globalThis.__SC.draws, hits, ui: S.laid ? {w: Math.ceil(S.laid.W/S.laid.us), h: Math.ceil(S.laid.H/S.laid.us), bottom: S.laid.bottom} : null, sc: !!S.sc, ready: !!S.ready, gate: !!(S.gate && S.gate.on)}; });
      const tag = `${name}, ${pass}`, F = R.frames;
      if (!F.length) fails.push(`${tag}: no title drawn at all`);
      const off = F.filter(f => Math.abs(f.x + f.w/2 - f.cw/2) > f.k || f.x < 0 || f.x + f.w > f.cw || f.y < 0 || f.y + f.h > f.ch*.4);
      if (off.length){ const f = off[0]; fails.push(`${tag}: the title off-centre or past the screen's edge in ${off.length} of ${F.length} frames (the first at ${f.ms} ms, drawn by ${f.owner}: its middle at ${Math.round((f.x + f.w/2)/f.cw*100)}% of the width, ${Math.round(f.w)} px wide on a canvas ${f.cw} wide)`); }
      if (R.big.length){ const g = R.big[0]; fails.push(`${tag}: the interface drawn larger than the screen in ${R.big.length} of ${R.draws} frames (${g.w} x ${g.h} on a canvas ${g.cw} x ${g.ch}, drawn by ${g.owner}): the card and its button below the screen's foot`); }
      const sizes = [...new Set(F.map(f => `${f.cw}x${f.ch}@${f.k}`))]; if (sizes.length > 1) fails.push(`${tag}: the title changed size or the canvas its size while the start page showed (${sizes.join(' then ')})`);
      if (!R.sc) fails.push(`${tag}: no backdrop once settled`);
      const btn = R.ui && R.hits.find(h => h.w >= 96 && h.y + h.h <= R.ui.h - R.ui.bottom && h.y > R.ui.h/2);
      if (!R.gate && !btn) fails.push(`${tag}: no CONTINUE or BEGIN on the screen once settled (${JSON.stringify(R.hits.slice(0, 3))})`);
      const L1 = (R.looks || [])[0], same = L1 && L1.key === lastKey;      // (the save can call for another backdrop than the last launch built, its hour or trip moved on: that one is built anew, rightly)
      if (F.length && !F[0].sky) fails.push(`${tag}: the first frame was not the night sky and the title`);
      const at = [...new Set(F.map(f => `${f.x},${f.y}`))]; if (at.length > 1) fails.push(`${tag}: the title moved while the start page showed (${at.slice(0, 4).join(' then ')})`);
      if (pass === 'cold, backdrop kept' && saved && same && L1 && !L1.hit) fails.push(`${tag}: the backdrop kept from the last launch was not found (the first look took ${L1.ms} ms)`);
      if (pass === 'after an update' && L1 && !L1.old && !L1.hit) fails.push(`${tag}: the first launch after an update found no look kept: nothing but the night sky until the new build's is made`);
      if (pass === 'after an update' && /\|last$/.test(R.key || '')) fails.push(`${tag}: the new build's backdrop never took over from the last look kept`);
      if (pass === 'cold, backdrop kept' && L1 && !same) notes.push(`${tag}: the save called for another backdrop than the launch before built (${lastKey} then ${L1.key})`);
      lastKey = R.key;
      const boot = F.filter(f => f.owner === 'boot').length; notes.push(`${tag}: ${F.length} frames (${boot} before the game took over, the first at ${F.length ? F[0].ms : '-'} ms), sky only in ${F.filter(f => f.sky).length}${saved ? '' : ' (no save kept from the launch before: a new guild again)'}`);
      await p.evaluate(() => { globalThis.__SC.frames = []; globalThis.__SC.big = []; globalThis.__SC.draws = 0; });
    }
    if (label === 'veteran') await meterCheck(p, fails, notes);
    if (errs.length) fails.push(`${name}: page errors: ${errs.slice(0, 3).join(' | ')}`);
    await c.close();
  }
  await b.close();
  for (const n of notes) console.log('  ' + n);
  for (const f of fails) console.log('FAIL ' + f);
  console.log(fails.length ? `${fails.length} problems` : 'start page first frames hold');
})();
