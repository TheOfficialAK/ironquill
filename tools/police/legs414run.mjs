// The scene for tools/police/legs414.mjs, in a process of its own (the canvas's globals): walking figures in a busy
// frame turned to walk away, the rig's budget spent; then every heavy look walked in eight directions. Prints JSON
import './canvaslite.mjs';
const R = new URL('../../', import.meta.url).href;
const D = await import(R + 'src/gfx/draw.js'); await D.ready;
const RIG = await import(R + 'src/view/rig.js'), W = await import(R + 'src/view/world.js'), M = D.META;
const HK = Object.keys(M).filter(n => /^hk_[a-z]+_(mj|fj|ml|fl)$/.test(n)), HR = Object.keys(M).filter(n => /^hr_[a-z]+_[a-z]+$/.test(n));
const legsAt = C => { let k = 0; for (let y = 56; y < 61; y++) for (let x = 0; x < 80; x++) if (C.data[(y*80 + x)*4 + 3] > 40) k++; return k; };
const parts = C => { const c = (a, b) => { let k = 0; for (let y = a; y < b; y++) for (let x = 0; x < 80; x++) if (C.data[(y*80 + x)*4 + 3] > 40) k++; return k; }; return [c(30, 37), c(38, 50), c(54, 61)]; };
const draw = (e, L, f, wx, wy, v, fc) => { globalThis.__IQ_FRAMEN = f; const C = new globalThis.Canvas(); C.width = 80; C.height = 80;
  const r = RIG.rigDraw(C.getContext('2d'), e, L, 40, 60, fc, 1, f/60, {moving: true, wx, wy, dx: v[0]*.02, dy: v[1]*.02}); return [r, C]; };
// 1. a busy frame: walking away up the screen, then turned to walk down it with nothing left in the budget
const busy = {figs: 0, frames: 0, legless: 0};
{ const E = []; for (let i = 0; i < 8; i++){ const e = {id: 'w' + i, cls: ['knight', 'ranger', 'cleric', 'rogue'][i % 4], gear: {}, anim: {walk: 0}, team: 0}; const L = W.heroLayers(e).slice(); L[0] = HK[i % HK.length]; const h = L.findIndex(n => /^hr_/.test(n)); if (h >= 0) L[h] = HR[(i*7) % HR.length]; E.push({e, L, wx: 10 + i, wy: 10, v: [.2, -1]}); }
  busy.figs = E.length; const ms = RIG.RIG_BUDGET.ms;
  for (let f = 0; f < 120; f++){ if (f === 50){ RIG.RIG_BUDGET.ms = 0; for (const s of E) s.v = [1, .2]; }
    for (const s of E){ s.wx += s.v[0]*.016; s.wy += s.v[1]*.016; const [r, C] = draw(s.e, s.L, f, s.wx, s.wy, s.v, 1); if (r && f > 20){ busy.frames++; if (legsAt(C) < 6) busy.legless++; } } }
  RIG.RIG_BUDGET.ms = ms; }
// 2. every heavy look (knight and paladin plate, each rarity, bands 1 to 3) and the Quarter's guards, eight directions
globalThis.__IQ_RIG_NOBUDGET = true;
const looks = []; for (const cls of ['knight', 'paladin']) for (const r of ['unc', 'rar', 'epi', 'leg']) for (const b of [1, 2, 3]){
  const L = ['hk_fair_mj', 'hb_' + cls + '_' + r, 'hbt_plate_' + r + '_' + b, 'hgl_plate_' + r + '_' + b, b >= 2 ? 'ha_' + cls + '_' + r + '_' + b : '', 'hr_spiky_golden_c', b === 3 ? 'hh_' + cls + '_' + r + '_3' : 'hh_' + cls + '_' + r, 'hw_knight_sword_long_unc_1'].filter(n => M[n]); looks.push([cls + ' ' + r + ' band ' + b, L]); }
for (const cls of ['knight', 'ranger']) looks.push(['guard (' + cls + ')', W.heroLayers({id: 's_sold1', cls, gear: {}, anim: {}})]);
const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]], miss = []; let n = 0, fr = 1000;
for (const [name, L] of looks) for (const v of dirs){ const e = {id: name + v, cls: 'knight', gear: {}, anim: {walk: 0}, team: 0}, sx = v[0] - v[1], fc = sx > 0 ? 1 : sx < 0 ? -1 : (v[0] > 0 ? 1 : -1); let wx = 10, wy = 10;
  for (let f = 0; f < 14; f++){ wx += v[0]*.03; wy += v[1]*.03; const [r, C] = draw(e, L, fr++, wx, wy, v, fc); if (!r || f < 4) continue; n++; const [h, t, l] = parts(C);
    if (h < 8 || t < 40 || l < 8) miss.push(`${name}, ${r.view} view walking ${v}: head ${h}, body ${t}, legs ${l} pixels`); } }
console.log(JSON.stringify({busy, looks: looks.length, frames: n, miss: miss.slice(0, 12), missN: miss.length}));
