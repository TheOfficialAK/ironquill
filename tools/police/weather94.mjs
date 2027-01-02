// Weather that looks and feels real, with no flicker (iq-m5-094, the user, 3 Nov: "for weather, ensure it looks and
// feels realistic, ensure no flickering or visual bugs like what happened with the fog"). On the game's own weather code
// (view/wxmix.js, view/weather.js, view/realmmap.js, view/hallmap.js daylight), drawn into a recording canvas in Node:
//   steady    the picture never jumps: every level of the sky (cloud, rain, storm, fog, wind, the ground's wetness)
//             changes by under LIMIT.minute a game minute through every change of day for months, the day's light by
//             under LIMIT.light levels a minute through every dawn and dusk; the soft layers (cloud shadows, fog banks)
//             and the puddles lie on the world, not the screen, while the view pans and the wind rises (their place on
//             the land moves by the wind's drift only, LIMIT.slide pixels a frame) and their strength changes by under LIMIT.alpha a frame;
//             a clear sky handed a storm at once still eases in (the overcast's grey by under LIMIT.alpha a frame)
//   lightning a strike's flash at its brightest under LIMIT.flash, rising by under LIMIT.rise a frame (a soft flash, not
//             a strobe), never two within LIMIT.gap seconds, at most LIMIT.rate a minute; one setting turns it off
//   indoors   no drop, sleet or snowflake over the inside of a building open to view (open inns and taverns in
//             Greywater, Saltmere and Hrimgard; every built room of the Guild Quarter walls down, the forge's and the
//             stables' sand floors included), no puddle inside one; rain still falls on the open ground
//   wind      a streak's tail lies up-wind of where the drop is going (higher, and back against the wind)
//   seasons   what falls follows the calendar and the country: never snow out of winter, never on the Cinder Reach,
//             never in Greywater; the Frostspine's towns in snow through the winter months; the header says so
//   source    the realm map's rain on the land, its fog on a grid fixed to the land and read smoothly, its clouds easing
//             in and out and graded by night, no random strobe; the dungeon's fog without a sliding layer
//   frames    (with a game server up, PORT): the weather's layers drawn by the game in Chromium frame by frame
//             (tools/weathershots94.cjs layer): flicker and pops in steady areas under LIMIT.osc and LIMIT.pop a
//             thousand block-frames, a change of weather and a lightning flash under LIMIT.step levels a frame
// Run on its own: node tools/police/weather94.mjs
import { F, ROOT } from './lib.mjs';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
const imp = p => import(new URL('../../' + p, import.meta.url));
const src = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
export const LIMIT = {minute: .02, light: 2.5, ecl: 12, slide: .45, alpha: .012, flash: .2, rise: .035, gap: 4, rate: 6, osc: 1, pop: 1, step: 4};

/* a canvas that only records (Node has none): fills with their style and alpha, images with their place, ellipses */
function recorder(){ const R = {fills: [], images: [], ells: []}; let style = '', alpha = 1, ell = null; const st = [];
  const ctx = new Proxy({}, {get: (o, k) => {
    if (k === 'fillRect') return (x, y, w, h) => R.fills.push({x, y, w, h, style, alpha});
    if (k === 'drawImage') return (img, ...a) => R.images.push({img, a, alpha});
    if (k === 'ellipse') return (x, y, rx, ry) => { ell = [x, y, rx, ry]; };
    if (k === 'fill') return () => { if (ell) R.ells.push({x: ell[0], y: ell[1], rx: ell[2], style, alpha}); };
    if (k === 'save') return () => st.push([style, alpha]); if (k === 'restore') return () => { const q = st.pop(); if (q){ [style, alpha] = q; } };
    if (k === 'createLinearGradient') return () => ({addColorStop: (p, c) => { if (!p) R.grad = c; }});
    if (k === 'fillStyle') return style; if (k === 'globalAlpha') return alpha;
    return k in o ? o[k] : () => {}; },
    set: (o, k, v) => { if (k === 'fillStyle') style = typeof v === 'string' ? v : 'grad'; else if (k === 'globalAlpha') alpha = v; o[k] = v; return true; }});
  R.ctx = ctx; R.clear = () => { R.fills.length = 0; R.images.length = 0; R.ells.length = 0; R.grad = null; }; return R; }
/* a stand-in document for the textures the weather paints once (canvases that hold their size) */
function stubDocument(){ if (globalThis.document) return () => {}; const mk = () => { const c = {width: 1, height: 1, getContext: () => ({createImageData: (w, h) => ({data: new Uint8ClampedArray(w*h*4)}), putImageData(){}, drawImage(){}, fillRect(){}, getImageData: (x, y, w, h) => ({data: new Uint8ClampedArray(w*h*4)})})}; return c; };
  globalThis.document = {createElement: mk}; return () => { delete globalThis.document; }; }
const alphaOf = s => { const m = /rgba\([^)]*,\s*([\d.]+)\)/.exec(s || ''); return m ? +m[1] : null; };

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', 'weather', t, w || 'src/view/weather.js')), undo = stubDocument();
  try {
    const X = await imp('src/view/wxmix.js'), WX = await imp('src/view/weather.js'), HM = await imp('src/view/hallmap.js'), GU = await imp('src/sim/guild.js'), CA = await imp('src/sim/calendar.js');
    const fresh = seed => { const now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0; g.realm.seed = seed; return g; };
    // ---- steady: the levels by the game minute through months of days, and the day's light through dawn and dusk
    let worst = {k: '', v: 0, at: 0}, lightW = {v: 0, at: 0}, eclW = {v: 0, at: 0}, days = 0, changes = 0;
    const lum = s => { const m = s.match(/\d+/g); return (+m[0] + +m[1] + +m[2])/3; };
    for (const seed of [1, 4100, 77]){ const g = fresh(seed); let prev = null, pl = null; days += 110;
      for (let c = 1800*2; c < 1800*112; c += 1.25){ const m = X.mixAt(g, c); if (prev){ for (const k of [...X.WX_KEYS, 'wet']){ const d = Math.abs(m[k] - prev[k]); if (d > worst.v) worst = {k, v: d, at: c, seed}; } if (m.k !== prev.k) changes++; }
        const L = lum(HM.daylight((c % 1800)/75, m)); const E = m.part || (prev && prev.part), was = E ? eclW : lightW; if (pl != null && Math.abs(L - pl) > was.v){ const w = {v: Math.abs(L - pl), at: c, seed}; if (E) eclW = w; else lightW = w; } prev = m; pl = L; } }
    if (worst.v > LIMIT.minute) err(`The sky's ${worst.k} jumps by ${worst.v.toFixed(3)} in a game minute (day ${Math.floor(worst.at/1800) + 1}, ${((worst.at % 1800)/75).toFixed(2)} h, realm ${worst.seed}): the weather must change gradually.`, 'src/view/wxmix.js');
    /* an eclipse takes the day's light quicker than dusk does, as it should, and still never at a step (iq-m5-462) */
    if (eclW.v > LIMIT.ecl) err(`An eclipse takes ${eclW.v.toFixed(1)} levels of light in a game minute (${((eclW.at % 1800)/75).toFixed(2)} h): it must ease, never drop.`, 'src/view/skies.js skyOf');
    if (lightW.v > LIMIT.light) err(`The day's light jumps by ${lightW.v.toFixed(1)} levels in a game minute (${((lightW.at % 1800)/75).toFixed(2)} h): it must ease by the minute, not the hour.`, 'src/view/hallmap.js daylight');
    { const m = src('src/main.js'); if (/daylight\(Math\.floor/.test(m)) err('A view takes the day\'s light by the whole hour (daylight(Math.floor(...))): the light jumps on the hour.', 'src/main.js'); if (/\.sky = weatherAt\(/.test(m)) err('A view is handed the day\'s weather as it is (weatherAt) instead of the eased sky (view/wxmix.js skyNow).', 'src/main.js'); }
    { const w = src('src/view/world.js'); if (/liftK = dim > 150 \?/.test(w)) err('The light\'s lift steps at two moments of every dusk (liftK by thresholds).', 'src/view/world.js'); }
    // ---- the layers on the world while the view pans, and their strength frame to frame
    const R = recorder(), cellsAt = (ox, oy) => { const S = (x, y) => [(x - y)*16 + ox, (x + y)*8 + oy], cells = []; for (let r = 0; r < 60; r++) for (let c = 0; c < 60; c++){ const [x, y] = S(c, r); if (x > -40 && x < 440 && y > -24 && y < 424) cells.push([c, r, x, y]); } return [S, cells]; };
    const run = {ambient: 'rgb(196,184,164)'}, slide = {shadow: 0, fog: 0, puddle: 0}, alphaJ = {overcast: 0, shadow: 0, fog: 0, puddle: 0}; let lastImg = null, lastOv = null, lastP = null, drawn = 0;
    const circ = (a, n) => { a = ((a % n) + n) % n; return a > n/2 ? a - n : a; };
    for (const [k, sev, fog] of [['cloud', 1, 0], ['fog', 1, 1], ['rain', 3, 0]]){ lastImg = null; lastP = null; lastOv = null;
      for (let f = 0; f < 150; f++){ const ox = 200 - Math.round(f*1.5), oy = -160 - Math.round(f*.5), [S, cells] = cellsAt(ox, oy), now = 900 + k.length*50 + f/60; R.clear();
        const W0 = Object.assign(X.asMix({k, sev}), {wet: k === 'rain' ? .9 : 0, wind: .2 + .8*f/150});      // (the wind rising all the while: the layers speed up, never leap)
        WX.drawSky(R.ctx, run, W0, cells, () => true, S, now, 400, 400, () => false); WX.drawWetGround(R.ctx, run, W0, cells, () => true, S, now);
        const [x0, y0] = S(0, 0), imgs = {};
        for (const q of R.images){ const T = q.img, tw = q.a[6], key = T.width === 98 ? 'shadow' : 'fog'; if (key === 'fog'){ (imgs.banks || (imgs.banks = [])).push({img: T, x: q.a[0] - x0, y: q.a[1] - y0, a: q.alpha, in: q.a[0] > 12 && q.a[1] > 12 && q.a[0] + T.width < 388 && q.a[1] + T.height < 388}); continue; } if (!imgs[key]) imgs[key] = {x: circ(q.a[4] - x0, tw), y: circ(q.a[5] - y0, q.a[7]), a: q.alpha, tw}; }
        if (lastImg && lastImg.banks) for (const b of imgs.banks || []){ if (!b.in) continue; let e = 9, m = null; for (const p of lastImg.banks) if (p.img === b.img){ const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < e){ e = d; m = p; } } slide.fog = Math.max(slide.fog, m ? e : 0); alphaJ.fog = Math.max(alphaJ.fog, m ? Math.abs(b.a - m.a) : b.a); }      // (the fog's banks, each followed on the land: iq-m5-424)
        if (lastImg) for (const key of ['shadow']) if (imgs[key] && lastImg[key]){ slide[key] = Math.max(slide[key], Math.abs(circ(imgs[key].x - lastImg[key].x, imgs[key].tw))); alphaJ[key] = Math.max(alphaJ[key], Math.abs(imgs[key].a - lastImg[key].a)); }
        lastImg = imgs;
        const ov = R.fills.find(q => /^rgba\(20,28,48,/.test(q.style)); if (ov && lastOv != null) alphaJ.overcast = Math.max(alphaJ.overcast, Math.abs(alphaOf(ov.style) - lastOv)); lastOv = ov ? alphaOf(ov.style) : null;
        const P = new Map(); for (const e of R.ells) if (/^rgba\(34,44,64,/.test(e.style)) P.set(Math.round(e.x - x0) + ',' + Math.round(e.y - y0), alphaOf(e.style));
        if (lastP && P.size){ let same = 0; for (const [key, a] of P) if (lastP.has(key)){ same++; alphaJ.puddle = Math.max(alphaJ.puddle, Math.abs(a - lastP.get(key))); } if (same < P.size*.8) slide.puddle = Math.max(slide.puddle, 9); }
        lastP = P; drawn += R.fills.length; } }
    for (const [key, v] of Object.entries(slide)) if (v > LIMIT.slide) err(`The ${key === 'puddle' ? 'puddles' : key === 'shadow' ? 'cloud shadows' : 'fog banks'} slide over the land by ${v.toFixed(2)} px a frame as the view pans: ${key === 'puddle' ? 'they must lie where they are' : 'a layer must lie on the world and drift with the wind only'}.`);
    for (const [key, v] of Object.entries(alphaJ)) if (v > LIMIT.alpha) err(`The ${key}'s strength jumps by ${v.toFixed(3)} from one frame to the next: it must ease.`);
    // a clear sky handed a storm at once (as an old caller would at midnight) still eases in
    { let last = null, jump = 0; for (let f = 0; f < 120; f++){ const [S, cells] = cellsAt(200, -160); R.clear(); WX.drawSky(R.ctx, run, f < 30 ? {k: 'clear', sev: 1} : {k: 'storm', sev: 3}, cells, () => true, S, 3000 + f/60, 400, 400, () => false);
        const ov = R.fills.find(q => /^rgba\(20,28,48,/.test(q.style)), a = ov ? alphaOf(ov.style) : 0; if (last != null) jump = Math.max(jump, Math.abs(a - last)); last = a; }
      if (jump > LIMIT.alpha) err(`A storm handed to the sky at once darkens it by ${jump.toFixed(3)} in a frame: it must come on gradually.`); }
    // ---- lightning
    { let peak = 0, rise = 0, n = 0, last = -1e9, gap = 1e9, prev = 0; const T = X.WX_TUNE;
      for (let t = 0; t < 3600; t += 1/60){ const v = X.flashAt(t, 1)*T.flash; peak = Math.max(peak, v); rise = Math.max(rise, v - prev); if (v > T.flash*.5 && prev <= T.flash*.5 && t - last > 1.5){ n++; if (last > -1e8) gap = Math.min(gap, t - last); last = t; } prev = v; }      // (a strike's own second flicker is part of it)
      if (peak > LIMIT.flash) err(`A lightning flash reaches ${peak.toFixed(2)} of white over the view: keep it soft (WX_TUNE.flash).`, 'src/view/wxmix.js');
      if (rise > LIMIT.rise) err(`A lightning flash rises by ${rise.toFixed(3)} in one frame: a strobe, not a flash.`, 'src/view/wxmix.js flashAt');
      if (gap < LIMIT.gap) err(`Two lightning flashes ${gap.toFixed(1)} s apart.`, 'src/view/wxmix.js flashAt');
      if (n/60 > LIMIT.rate) err(`${(n/60).toFixed(1)} lightning flashes a minute in a storm.`, 'src/view/wxmix.js flashAt');
      if (!n) err('A storm never lights up.', 'src/view/wxmix.js flashAt');
      const f0 = T.flash; T.flash = 0; let any = 0; for (let t = 0; t < 600; t += .05) any += X.flashAt(t, 1); T.flash = f0; if (any) err('Lightning still flashes with its strength set to 0 (reduce motion).', 'src/view/wxmix.js');
      out.push(F('info', 'weather', `Lightning: ${(n/60).toFixed(1)} flashes a minute in a full storm, at most ${peak.toFixed(2)} white at the top of the view, rising ${rise.toFixed(3)} a frame, never under ${gap.toFixed(1)} s apart.`, 'src/view/wxmix.js')); }
    // ---- wind: the streak's tail lies up-wind
    { const d = {h: 40, v: 200, vx: 50, fl: false, ph: 0}, a = WX.dropAt(d, 100, 100, 0, 0), b = WX.dropAt(Object.assign({}, d, {h: 36}), 100, 100, 0, 0), tail = WX.dropAt(d, 100, 100, 0, 4);
      if (!(b[0] > a[0] && tail[0] < a[0] && tail[1] < a[1])) err('A raindrop\'s streak trails the wrong way: its tail must lie higher and back up-wind of where it is going.', 'src/view/weather.js dropAt'); }
    // ---- indoors: the towns' open inns and taverns, and every built room of the Guild Quarter walls down
    { const CM = await imp('src/view/citymap.js'), { T } = await imp('src/sim/dungeon.js'); let bad = 0, drops = 0, puddles = 0, badP = 0, rooms = 0; const where = new Set(), isFloor = (d, c, r) => { const t = d.tiles[r*d.W + c]; return t === T.FLOOR || t === T.WATER || t === T.STAIRS || t === T.GATE || t === T.SEAL; };
      const test = (d, insideCell, open, b, label) => { const cx = b.x + b.w/2, cy = b.y + b.h/2, ox = 200 - (cx - cy)*16, oy = 300 - (cx + cy)*8, S = (x, y) => [(x - y)*16 + ox, (x + y)*8 + oy], cells = [];
        for (let r = Math.floor(cy) - 18; r < cy + 18; r++) for (let c = Math.floor(cx) - 18; c < cx + 18; c++){ if (c < 0 || r < 0 || c >= d.W || r >= d.H) continue; const [x, y] = S(c, r); cells.push([c, r, x, y]); }
        const inIndep = (px, py) => WX.skyIndoor(px, py, ox, oy, insideCell);
        for (const precip of [0, 1, 2]){ const W0 = Object.assign(X.asMix({k: 'storm', sev: 3}), {wet: 1, precip});
          for (let f = 0; f < 50; f++){ R.clear(); const now = 5000 + rooms*100 + precip*20 + f*.05;
            WX.drawSky(R.ctx, {ambient: 'rgb(196,184,164)'}, W0, cells, open, S, now, 400, 600, (px, py) => WX.skyIndoor(px, py, ox, oy, (c, r) => c >= 0 && r >= 0 && c < d.W && r < d.H && isFloor(d, c, r) && !open(c, r)));      // (as view/world.js: its inside of open buildings)
            for (const q of R.fills) if (q.w <= 2 && q.h <= 1 && /^rgba\((180,200,236|238,242,250|196,214,240),/.test(q.style)){ drops++; for (let dx = 0; dx < q.w; dx++) if (inIndep(q.x + dx + .5, q.y + .5)){ bad++; where.add(label); break; } }
            R.clear(); WX.drawWetGround(R.ctx, {}, W0, cells, open, S, now);
            for (const e of R.ells) if (/^rgba\(34,44,64,/.test(e.style)){ puddles++; const u = (e.x - ox)/16, v = (e.y - 8 - oy)/8, c = Math.floor((u + v)/2 + .5), r = Math.floor((v - u)/2 + .5); if (insideCell(c, r)) badP++; } } }
        rooms++; };
      for (const id of ['town', 'saltmere', 'hrimgard']){ const L = CM.buildCity(id), d = L.d; const insideCell = (c, r) => c >= 0 && r >= 0 && c < d.W && r < d.H && d.tiles[r*d.W + c] === T.FLOOR && !d.sky[r*d.W + c];
        for (const b of L.bld.filter(q => q.pub).slice(0, 2)) test(d, insideCell, (c, r) => isFloor(d, c, r) && !!d.sky[r*d.W + c], b, id); }
      { const g = fresh(5); g.rooms = Object.assign(g.rooms || {}, {forge: 1, barracks: 1, tavern: 1, infirmary: 1, stables: 1, archive: 1, chapel: 1}); const h = new HM.HallMap(); h.sync(g, new Set()); const L = h.L, d = L.d, built = (L.bld || []).filter(b => b.state === 'built');
        if (!d.sky) err('The Guild Quarter has no sky mask: its cut-away rooms are taken by their floor\'s kind (the forge\'s and stables\' sand counted as out of doors).', 'src/view/hallmap.js closeUp');
        const inB = (c, r) => built.some(b => c > b.x && c < b.x + b.w - 1 && r > b.y && r < b.y + b.h - 1);
        // the renderer's own rule for what is out of doors (view/world.js outside)
        const outside = (c, r) => d.sky ? !!d.sky[r*d.W + c] : !d.fk || d.fk[r*d.W + c] >= 3, open = (c, r) => isFloor(d, c, r) && outside(c, r);
        for (const b of built.filter(q => ['forge', 'barracks', 'tavern', 'stables', 'great'].includes(q.id))) test(d, inB, open, b, 'hall ' + b.id);
        const ruin = (L.bld || []).find(b => b.state === 'ruin'); if (ruin && d.sky && !d.sky[(ruin.y + 2)*d.W + ruin.x + 2]) err('An old foundation (roofless) is kept out of the rain.', 'src/view/hallmap.js closeUp'); }
      if (bad) err(`Rain, sleet or snow is drawn over the inside of a building open to view (${bad} of ${drops} pixels, in ${[...where].join(', ')}): "never rain indoors".`);
      if (badP) err(`${badP} puddles inside a building open to view (of ${puddles}).`, 'src/view/weather.js drawWetGround, view/world.js');
      if (!drops) err('The indoors check drew no rain at all.', 'tools/police/weather94.mjs');
      out.push(F('info', 'weather', `${rooms} open rooms watched through rain, sleet and snow: ${drops} pixels fell, ${bad} inside; ${puddles} puddles, ${badP} inside.`, 'src/view/weather.js')); }
    { const w = src('src/view/world.js'); if (!/drawSky\([^\n]*skyIndoor\(/.test(w)) err('The renderer no longer gives the sky the inside of open buildings (skyIndoor).', 'src/view/world.js'); if (!/drawWetGround\([^\n]*outside\(/.test(w)) err('The puddles are not laid by the sky mask under everyone (drawWetGround in view/world.js).', 'src/view/world.js'); }
    // ---- seasons: what falls, by the calendar and the country
    { const P = (place, day) => X.precipFor({clock: (day - 1)*1800 + 600}, place); let bad = [];
      for (let m = 0; m < 12; m++){ const day = m*28 + 10, winter = CA.MONTHS[m].season === 'winter';
        for (const id of ['town', 'cinderhold', 'ashby']) if (P(id, day)) bad.push(`${id} gets ${P(id, day) === 2 ? 'snow' : 'sleet'} in ${CA.MONTHS[m].name}`);
        for (const pl of X.WX_PLACES) if (!winter && P(pl.id, day) === 2) bad.push(`${pl.id} gets snow in ${CA.MONTHS[m].name}`);
        if (winter && m !== 9 && P('hrimgard', day) !== 2) bad.push(`Hrimgard has no snow in ${CA.MONTHS[m].name}`); }
      for (const b of bad.slice(0, 4)) err(`What falls is wrong: ${b}.`, 'src/view/wxmix.js precipAt');
      if (X.wxWord({k: 'rain', sev: 3, name: 'Heavy rain'}, 2) !== 'Heavy snow' || X.wxWord({k: 'storm', sev: 3, name: 'Storm'}, 2) !== 'Snowstorm' || X.wxWord({k: 'rain', sev: 1, name: 'Drizzle'}, 1) !== 'Light sleet' || X.wxWord({k: 'rain', sev: 2, name: 'Rain'}, 0) !== 'Rain') err('The header\'s words for the weather do not follow what falls (wxWord).', 'src/view/wxmix.js wxWord');
      const TP = await imp('src/view/tips.js'); for (const k of ['snow', 'sleet']){ const t = TP.TIPS['weather:' + k]; if (!t) err(`No tip for the weather word "${k}".`, 'src/view/tips.js'); else if (/\b(color|gray|center)\b/i.test(t.what + t.forWhat)) err(`American spelling in the ${k} tip.`, 'src/view/tips.js'); }
      if (!/wxWord\(/.test(src('src/view/header.js'))) err('The header names the day\'s weather without what falls where you look.', 'src/view/header.js'); }
    // ---- the realm map and the dungeon's fog, by their source
    { const m = src('src/view/realmmap.js'), w = src('src/view/weather.js');
      if (!/d\.ax - ox/.test(m)) err('The realm map\'s rain is laid on the screen, not the land (it moves with the view).', 'src/view/realmmap.js');
      if (!/gx0\*q - ox/.test(m) || !/texAt\(x\/9, y\/9\)/.test(m)) err('The realm map\'s fog is no longer laid on a grid fixed to the land and read smoothly (it boils as the view moves).', 'src/view/realmmap.js fogLayer');
      if (/Math\.random\(\) < dt\*\.0\d\) this\.flash/.test(m) || /sky\.flash = \.35/.test(w)) err('A random full-screen lightning strobe is back.', 'src/view/realmmap.js, src/view/weather.js');
      if (!/c\.f = Math\.max\(0/.test(m) || !/silhouette\(/.test(m)) err('The realm map\'s clouds no longer ease in and out, or shine white at night (no night grade).', 'src/view/realmmap.js');
      if (/\[\[3, \.6, \.8\]/.test(w)) err('The dungeon\'s fog slides against the floor (a 0.6 parallax layer).', 'src/view/weather.js fog'); }
    out.push(F('info', 'weather', `${days} days of three realms by the game minute (${changes} changes of weather): the sky's levels move by at most ${worst.v.toFixed(3)} a minute (${worst.k}), the light by ${lightW.v.toFixed(2)} levels; layers slide ${Math.max(slide.shadow, slide.fog).toFixed(2)} px a frame panning, puddles ${slide.puddle.toFixed(2)}.`, 'src/view/wxmix.js'));
  } catch (e){ out.push(F('error', 'police', `The weather check failed: ${e.message}`, String(e.stack).split('\n')[1] || '')); }
  finally { undo(); }
  return out; }

/* the frames themselves, in the browser, when a server is up (tools/weathershots94.cjs, the layer cases) */
export async function frames(){
  const out = [], port = process.env.PORT; if (!port) return [F('info', 'weather', 'The frame-by-frame weather check was skipped (serve the folder and set PORT to include it).', 'tools/weathershots94.cjs')];
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'weather', `No game server on port ${port}: the frame-by-frame check was skipped.`, 'tools/weathershots94.cjs')]; }
  const dir = '/tmp/police-weather94'; try { execSync(`node tools/weathershots94.cjs ${dir} ${port} layer 40`, {cwd: ROOT, timeout: 900000, stdio: 'ignore'}); } catch (e){ return [F('error', 'police', `tools/weathershots94.cjs failed: ${String(e.message).slice(0, 200)}`, 'tools/weathershots94.cjs')]; }
  const R = JSON.parse(fs.readFileSync(dir + '/weather94.json', 'utf8')).results; let n = 0;
  for (const [k, r] of Object.entries(R)){ if (r.error){ out.push(F('error', 'weather', `${k}: ${r.error}`, 'tools/weathershots94.cjs')); continue; } n++;
    if (r.osc != null && r.osc > LIMIT.osc) out.push(F('error', 'weather', `${k}: steady areas flicker (${r.osc} a thousand block-frames; at most ${LIMIT.osc}).`, 'src/view/weather.js'));
    if (r.pop != null && r.pop > LIMIT.pop) out.push(F('error', 'weather', `${k}: things pop in or out (${r.pop} a thousand block-frames; at most ${LIMIT.pop}).`, 'src/view/weather.js'));
    if (r.step > LIMIT.step) out.push(F('error', 'weather', `${k}: the whole view jumps by ${r.step} levels in a frame (a switch or a strobe; at most ${LIMIT.step}).`, 'src/view/weather.js')); }
  out.push(F('info', 'weather', `${n} weather layers drawn frame by frame in the browser.`, 'tools/weathershots94.cjs')); return out; }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await data(), ...await frames()]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'weather clean'); }
