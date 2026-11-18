// Skill effects, every one of them, cast in a real fight and caught in frame strips (iq-m5-098; the user, 3 Nov: "has
// skills been reworked recently? so every skill is flashier and more realistically or mythically accurate. ensure no
// visual bugs and its clear when its a positive skill meant for friendlies like buffs or heals").
//
// For each skill the hero of its calling stands in a real contract (a dark dungeon, or a ruined fort under the open sky
// at noon) with an ally beside them, a second one fallen (for the revives) and two foes ahead; the cast goes through the
// world view's own ingest, then the clock is held and the cast is shown at five moments of its life (the gather, the
// release, the impact, the lingering, the very end), each cropped round the caster. Per skill a strip; per calling a sheet.
// It also measures, on the world canvas: the brightest moment against the frame before the cast (how much of the crop is
// near white), and paints a frame with the caster fallen to see the cast is gone with them.
//
// Usage: node tools/skillshots98.cjs <outdir> [port] [scenes: dark,day] [zooms: 0.64,2] [only: ids or classes]
//   (serve the folder first: setsid python3 -m http.server <port>). Then python3 tools/skillsheet98.py <outdir> makes the sheets.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/skillshots98', PORT = process.argv[3] || process.env.PORT || '8798';
const SCENES = (process.argv[4] || 'dark,day').split(','), ZOOMS = (process.argv[5] || '0.64,2').split(',').map(Number);
const ONLY = process.argv[6] ? process.argv[6].split(',') : null;
const PH = (process.env.PH || '.08,.3,.55,.85').split(',').map(Number);
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const list = await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; }
    const S = await import('/src/sim/skills.js'), SB = await import('/src/sim/subclasses.js'), out = [];
    for (const c in S.SKILLS) for (const id in S.SKILLS[c]) out.push([id, c, null]);
    for (const c in S.RARE) for (const id in S.RARE[c]) out.push([id, c, null]);
    for (const [sid, X] of Object.entries(SB.SUBS)){ const cls = Object.entries(SB.SUBS_OF).find(([, v]) => v.includes(sid))[0]; for (const id in X[4]) out.push([id, cls, sid]); }
    { const PF = await import('/src/sim/pathforms.js'); for (const [sid, Fm] of Object.entries(PF.FORMS)){ const cls = Object.entries(SB.SUBS_OF).find(([, v]) => v.includes(sid))[0]; for (const id in Fm[2]) out.push([id, cls, sid]); } }      // the higher forms' (iq-m5-319)
    return out; });
  const todo = list.filter(([id, cls]) => !ONLY || ONLY.includes(id) || ONLY.includes(cls));
  const report = {};
  for (const scene of SCENES) for (const zoom of ZOOMS){
    const dir = `${OUT}/${scene}_${zoom}`; fs.mkdirSync(dir, {recursive: true});
    // a fresh contract for the scene: the Company in it, the camera held, the world still
    await p.evaluate(async ({scene, zoom}) => { const q = window.__iq, g = q.guild; q.hud.modal = null; q.hud.showResult = null;
      g.clock = Math.floor((g.clock || 0)/1800)*1800 + (scene === 'day' ? 900 : 1500);
      const run = q.testRun({seed: 31, site: scene === 'day' ? 'brackley' : 'palewatch', weather: null}); q.setSpeed(0); q.zoom(zoom, 'run');
      window.__sk = {run}; }, {scene, zoom});
    await p.waitForTimeout(900);
    for (const [sid, cls, sub] of todo){
      const r = await p.evaluate(async ({sid, cls, sub}) => {
        const q = window.__iq, run = q.run, d = run.d, v = q.view;
        // a floor cell with room round it, near the first room's middle
        const free = (x, y) => { const c = Math.floor(x), r = Math.floor(y); return c > 0 && r > 0 && c < d.W - 1 && r < d.H - 1 && d.tiles[r*d.W + c] === 1; };
        if (!window.__sk.at){ let best = null; for (let r = 3; r < d.H - 3 && !best; r++) for (let c = 3; c < d.W - 3; c++){ let ok = true; for (let dy = -2; dy <= 2 && ok; dy++) for (let dx = -2; dx <= 3 && ok; dx++) ok = free(c + dx + .5, r + dy + .5); if (ok){ best = [c + .5, r + .5]; break; } } window.__sk.at = best || [run.heroes[0].x, run.heroes[0].y]; }
        const [cx, cy] = window.__sk.at, H = run.heroes, me = H[0], al = H[1], down = H[2], back = H[3];
        for (const h of H){ h.alive = true; h.downed = false; h.hp = h.maxHp; h.form = null; h.buffs = []; h.rage = 0; h.leapZ = 0; h.hidden = 0; h.evade = null; h.spirits = null; h.rampart = 0; h.path = null; h.sub = null; h.anim = h.anim || {}; }
        me.cls = cls; me.sub = sub; me.facing = 1; me.skills = [{id: sid, kind: 'x'}];
        const place = (h, x, y) => { h.x = h.px = x; h.y = h.py = y; };
        place(me, cx, cy); place(al, cx - .9, cy + .9); place(down, cx - 1.3, cy - .5); place(back, cx - 2.1, cy + .2); down.downed = true; down.hp = 0;
        const foes = run.foes.filter(f => f.alive && f.kind !== 'cage'); foes.forEach(f => { f.x = f.px = 1.5; f.y = f.py = 1.5; f.aware = false; f.tomb = null; f.stunT = 0; });
        const t1 = foes[0], t2 = foes[1]; if (t1){ place(t1, cx + 2.4, cy - .6); t1.aware = true; } if (t2){ place(t2, cx + 2.9, cy + .5); t2.aware = true; }
        if (!window.__sk.settled){ window.__sk.settled = true; v.cam = null; } run.cam = [cx + .7, cy]; run.inFight = true; run.zones = []; run.hzones = []; run.falls = [];
        const friendly = /^(heal|hot|beacon|revive|raise|miracle)$/.test((await import('/src/sim/skills.js')).skillOf(sid)?.kind || '');
        const tg = friendly ? (/revive|raise/.test((await import('/src/sim/skills.js')).skillOf(sid).kind) ? down : al) : t1 || me;
        v.fx = []; v.nums = []; run.events = [{type: 'skill', id: me.id, name: (await import('/src/sim/skills.js')).skillOf(sid)?.name || sid, sid, x: me.x, y: me.y, tx: tg.x, ty: tg.y}]; v.ingest(run); run.events = [];
        const mine = v.fx.filter(f => f.sid === sid || f.k === 'skillfx'); window.__sk.mine = mine; window.__sk.me = me;
        return {n: mine.length, life: mine[0] ? mine[0].life : 0}; }, {sid, cls, sub});
      const crop = await p.evaluate(({zoom}) => { const W = innerWidth, H = innerHeight, w = Math.min(W, 90 + 130*zoom), h = Math.min(H*.6, 90 + 120*zoom); return {x: Math.round(W/2 + 10*zoom - w/2), y: Math.round(H*.47 - h*.62), width: Math.round(w), height: Math.round(h)}; }, {zoom});
      const lum = [];
      for (let i = 0; i < PH.length; i++){
        await p.evaluate(ph => { for (const f of window.__sk.mine) f.t = f.life*ph; }, PH[i]);
        await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        await p.screenshot({path: `${dir}/${sid}_${i}.png`, clip: crop});
        lum.push(await p.evaluate(crop => { const cv = document.getElementById('screen'); const k = cv.width/innerWidth; let g; try { g = cv.getContext('2d'); } catch (e) { return null; } if (!g) return null;
          const D = g.getImageData(Math.round(crop.x*k), Math.round(crop.y*k), Math.round(crop.width*k), Math.round(crop.height*k)).data; let white = 0, sum = 0, n = D.length/4;
          for (let j = 0; j < D.length; j += 4){ const L = (.2126*D[j] + .7152*D[j + 1] + .0722*D[j + 2])/255; sum += L; if (L > .92) white++; } return {mean: +(sum/n).toFixed(3), white: +(white/n).toFixed(4)}; }, crop));
      }
      // the caster falls mid-cast: nothing of the cast should stay
      await p.evaluate(() => { for (const f of window.__sk.mine) f.t = f.life*.5; window.__sk.me.downed = true; window.__sk.me.alive = false; });
      await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      await p.screenshot({path: `${dir}/${sid}_fall.png`, clip: crop});
      await p.evaluate(() => { window.__sk.me.downed = false; window.__sk.me.alive = true; });
      (report[scene + '_' + zoom] = report[scene + '_' + zoom] || {})[sid] = {cls, sub, n: r.n, life: r.life, lum};
    }
    console.log(scene, zoom, 'done', todo.length);
  }
  fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report));
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10).join('\n'));
  await b.close();
})();
