// The camp's frame in the browser (iq-m5-285): the Company's camp by the road opened on the iPhone 16 Pro and the 17 Pro
// Max shapes, several kits by day and night; every piece of the camp's kit and everyone in it inside the space between
// the header's card and the foot (BACK TO MAP and the tab bar), at a readable zoom, and the camera still for three seconds
// once framed. Prints "ok <camp>" or "FAIL <why>" a camp, and "the camps hold their frame" when all hold.
// Usage: node tools/camp285.cjs [port]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const PORT = process.argv[2] || process.env.PORT || '19285';
const PHONES = [{name: 'iPhone 16 Pro', w: 402, h: 874}, {name: 'iPhone 17 Pro Max', w: 440, h: 956}];
const CAMPS = [{name: 'bedrolls at night', hour: 1, o: {loc: 'meadow', kit: {shelter: 'roll', fire: 1, banner: false, cart: null, mules: 0}, wx: 'clear'}},
  {name: 'six in tents at night', hour: 23.5, o: {loc: 'meadow', n: 6, kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2}, wx: 'clear'}},
  {name: 'lean-tos at dusk', hour: 20, o: {loc: 'forest', kit: {shelter: 'tarp', fire: 1, banner: true, cart: 'cart', mules: 1}, wx: 'clear'}},
  {name: 'at a dungeon', hour: 0, o: {loc: 'mountain', site: 'crypt', siteKind: 0, kit: {shelter: 'roll', fire: 1, banner: true, cart: null, mules: 0}, wx: 'clear'}}];
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const P of PHONES){ const c = await b.newContext({viewport: {width: P.w, height: P.h}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
    await p.evaluate(() => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} q.setSpeed(0); for (let k = 0; k < 30; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); } q.hud.modal = null; q.hud.catchUp = null; });
    for (const C of CAMPS){ const r = await p.evaluate(async C => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)), g = q.guild, D = await import('/src/sim/realm.js'), CF = await import('/src/view/campframe.js');
        const day = Math.floor(g.clock/D.DAY) + 1; g.clock = day*D.DAY + C.hour*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR) - 1; g.realm.lastDay = Math.floor(g.clock/D.DAY); q.testCamp(C.o); q.setSpeed(1); await wait(2500);
        const V = q.views.bivouac, B = q.bivouac, cam = [], snap = () => cam.push([V.ox, V.oy, q.scale]); for (let k = 0; k < 12; k++){ snap(); await wait(250); } q.setSpeed(0);
        const s = q.scale, us = q.hud.cssPx*window.devicePixelRatio, top = q.hud.headerB*us, bot = q.hud.footerT*us, Wd = window.innerWidth*window.devicePixelRatio, run = B.run;
        const boxes = CF.campBoxes(run.d, B.buildings, run.heroes), out = [];
        for (const k of boxes){ if (k.opt) continue; const l = (k.box[0] + V.ox)*s, t = (k.box[1] + V.oy)*s, r = (k.box[2] + V.ox)*s, bo = (k.box[3] + V.oy)*s; const o = Math.max(0, -l, r - Wd, top - t, bo - bot); if (o > 3*window.devicePixelRatio) out.push(k.k + ' by ' + Math.round(o) + ' px'); }
        const moved = cam.slice(4).some(q0 => Math.abs(q0[0] - cam[4][0]) > .5 || Math.abs(q0[1] - cam[4][1]) > .5 || q0[2] !== cam[4][2]);
        return {out, moved, z: s/(Math.max(2, Math.round(Wd/390))), n: boxes.length}; }, C);
      const tag = `${C.name} on the ${P.name} (zoom ${r.z.toFixed(2)})`;
      if (r.out.length){ bad++; console.log(`FAIL ${tag}: outside the space between the header and the foot: ${r.out.slice(0, 5).join(', ')}`); }
      else if (r.moved){ bad++; console.log(`FAIL ${tag}: the camera moved by itself while the camp was quiet`); }
      else if (r.z < .99){ bad++; console.log(`FAIL ${tag}: framed past the readable floor`); }
      else console.log(`ok ${tag}: ${r.n} things in view, still`); }
    await c.close(); }
  await b.close(); if (!bad) console.log('the camps hold their frame');
})();
