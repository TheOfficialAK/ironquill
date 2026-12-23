// iq-m5-424, mist that lies in banks (the user, 23 Dec, from a dungeon: "btw the mist looks bad"). It was one small picture laid
// edge to edge, the same smudge in some thirty rows down a phone. Here the game's own mist (view/weather.js, view/mist.js) is drawn
// on a canvas that keeps what it is asked, at a phone's size, in a dungeon and under the sky:
//   repeat  no arrangement of banks comes round again (the most banks that sit alike, the same way apart)
//   cut     no form of a bank reaches the edge of its picture, and none has a hard edge inside it
//   steady  a bank in view moves with the land and the wind only and never jumps in strength, still or panning
//   clear   thin over the party and over a foe in plain sight, thick past the party's sight
//   cheap   no canvas made or painted once the first frame is drawn
// Its canary (canary()): the old way, one tile laid in rows, must fail the first.
import { F, ROOT } from './lib.mjs';
const A = 'the mist lies in banks', AT = 'src/view/mist.js', LIM = {alike: 4, slide: .45, alpha: .02, step: 80};
let made = 0;
const canvas = () => { made++; const c = {width: 0, height: 0}, draws = []; let alpha = 1; const q = new Proxy({}, {get: (o, k) => k === 'globalAlpha' ? alpha : k === 'createImageData' ? (w, h) => ({data: new Uint8ClampedArray(w*h*4), width: w, height: h}) : k === 'putImageData' ? im => { c.im = im; } : k === 'drawImage' ? (img, ...a) => draws.push({img, x: a.length > 4 ? a[4] : a[0], y: a.length > 4 ? a[5] : a[1], a: alpha}) : k in o ? o[k] : () => ({addColorStop(){}}), set: (o, k, v) => { if (k === 'globalAlpha') alpha = v; else o[k] = v; return true; }}); c.getContext = () => q; c.draws = draws; return c; };
/* how many pictures alike sit the same way apart, at most */
export function alike(D){ const N = new Map(); for (let i = 0; i < D.length; i++) for (let j = 0; j < D.length; j++) if (i !== j && D[i].img === D[j].img && D[j].y >= D[i].y){ const k = Math.round((D[j].x - D[i].x)/3) + ',' + Math.round((D[j].y - D[i].y)/3); N.set(k, (N.get(k) || 0) + 1); } return Math.max(0, ...N.values()); }
export const canary = () => { const img = {}, D = []; for (let y = 0; y < 28; y++) for (let x = 0; x < 5; x++) D.push({img, x: x*160, y: y*64, a: 1}); return alike(D) > LIM.alike ? [F('error', A, 'One picture laid in rows.', AT)] : []; };
export async function data(){ const out = [], bad = t => out.push(F('error', A, t, AT)), was = globalThis.document; globalThis.document = {createElement: canvas};
  try { const WX = await import(ROOT + '/src/view/weather.js?t=' + Math.random()), W = 830, H = 1806, hero = {id: 1, x: 40, y: 40, alive: true}, foe = {id: 2, x: 50, y: 34, alive: true, aware: true};
    const draw = {under: k => (c, ox, oy, S, now) => WX.drawWeather(c.getContext('2d'), {weather: {k, strength: 1}, seed: 77, sightR: 5, heroes: [hero], foes: [foe]}, W, H, now, [0, 0], ox, oy, [], () => true, S, () => true),
      sky: () => (c, ox, oy, S, now) => WX.drawSky(c.getContext('2d'), {ambient: 'rgb(196,184,164)'}, {k: 'fog', fog: 1, mist: 0, cloud: 1, rain: 0, storm: 0, wind: 1, dim: 1, precip: 0}, [[0, 0, 0, 0]], () => true, S, now, W, H, () => false)};
    for (const [name, f] of [['the marsh vapour', draw.under('mist')], ['the thick fog', draw.under('fog')], ['the fog above ground', draw.sky()]]){ const c = canvas(); let last = null, slide = 0, jump = 0, n0 = 0, most = 0, banks = 0;
      for (let i = 0; i < 160; i++){ const pan = Math.max(0, i - 80), ox = 415 - pan*2, oy = 270 - pan, S = (x, y) => [(x - y)*16 + ox, (x + y)*8 + oy], now = 500 + i/60; c.draws.length = 0; f(c, ox, oy, S, now); if (i === 0) n0 = made;
        const D = c.draws.filter(d => d.img.im); banks = Math.max(banks, D.length); if (i % 40 === 0) most = Math.max(most, alike(D));
        if (last) for (const d of D){ if (d.x < 12 || d.y < 12 || d.x + d.img.width > W - 12 || d.y + d.img.height > H - 12) continue; let q = null, e = 9; for (const p of last.D) if (p.img === d.img){ const m = Math.hypot(d.x - ox - p.x + last.ox, d.y - oy - p.y + last.oy); if (m < e){ e = m; q = p; } } if (q && e < 9){ slide = Math.max(slide, e); jump = Math.max(jump, Math.abs(d.a - q.a)); } else jump = Math.max(jump, d.a); }
        last = {D, ox, oy};
        if (i === 79 && name !== 'the fog above ground'){ const [hx, hy] = S(hero.x, hero.y), [fx, fy] = S(foe.x, foe.y), over = (x, y) => Math.max(0, ...D.filter(d => x > d.x + d.img.width*.25 && x < d.x + d.img.width*.75 && y > d.y + d.img.height*.2 && y < d.y + d.img.height*.8).map(d => d.a)), full = Math.max(...D.map(d => d.a)); if (over(hx, hy - 12) > full*.35 || over(fx, fy - 12) > full*.7) bad(`In ${name} a bank lies thick over ${over(hx, hy - 12) > full*.35 ? 'the party' : 'a foe in plain sight'}.`); if (!(full > .3)) bad(`In ${name} no bank is thick past the party's sight (${full.toFixed(2)}).`); } }
      if (banks < 20) bad(`Hardly a bank in ${name} (${banks}).`); if (most > LIM.alike) bad(`${name}: ${most} banks alike sit the same way apart: a pattern that repeats.`); if (slide > LIM.slide) bad(`${name}: a bank slides ${slide.toFixed(2)} px a frame over the land.`); if (jump > LIM.alpha) bad(`${name}: a bank's strength jumps by ${jump.toFixed(3)} in a frame.`); if (made > n0 + 1) bad(`${name}: ${made - n0} canvases made after the first frame.`);
      out.push(F('info', A, `${name}: at most ${banks} banks on a phone, ${most} alike the same way apart, ${slide.toFixed(2)} px and ${jump.toFixed(3)} of strength a frame.`, AT)); }
    const { mistForm, MIST } = await import(ROOT + '/' + AT); for (const big of [0, 1]) for (let n = 1; n <= MIST.forms; n++){ const m = mistForm(n, big), D = m.paint([[255, 255, 255], [200, 200, 200], [150, 150, 150]]), a = (x, y) => D[(y*m.w + x)*4 + 3]; let edge = 0, step = 0;
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++){ if (!x || !y || x === m.w - 1 || y === m.h - 1) edge = Math.max(edge, a(x, y)); if (x) step = Math.max(step, Math.abs(a(x, y) - a(x - 1, y))); if (y) step = Math.max(step, Math.abs(a(x, y) - a(x, y - 1))); }
      if (edge) bad(`Form ${n} (${big ? 'bank' : 'wisp'}) reaches the edge of its picture: a straight cut.`); if (step > LIM.step) bad(`Form ${n} (${big ? 'bank' : 'wisp'}) has a hard edge (${step} of 255).`); if (m.w > MIST.wide || m.h > MIST.tall) bad(`Form ${n} is larger than MIST.wide by MIST.tall: it would pop in at the view's edge.`); }
  } finally { if (was === undefined) delete globalThis.document; else globalThis.document = was; }
  if (!canary().length) bad('One picture laid in rows passed: this check no longer sees a repeat.'); return out; }
if (process.argv[1] && process.argv[1].endsWith('mist424.mjs')) for (const f of await data()) console.log(f.level || f.sev || '', f.text || JSON.stringify(f));
