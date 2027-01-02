// Fire eating what lies about a room, and steam off the water (sim/fire.js), drawn: each fire its own handful of tongues,
// leaning and licking at their own pace over what feeds it, its smoke, sparks and the scorched floor it leaves; each cloud
// of steam its own billows, rolling up among the people in it. Forms painted once and kept; view only.
import { glow } from './spells.js';
const h01 = (a, b = 0, c = 0) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 11, 668265263) ^ Math.imul(c + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, p = u*u*(3 - 2*u), q = v*v*(3 - 2*v); return (h01(i, j, s)*(1 - p) + h01(i + 1, j, s)*p)*(1 - q) + (h01(i, j + 1, s)*(1 - p) + h01(i + 1, j + 1, s)*p)*q; };
const mk = (w, h, at) => { const c = document.createElement('canvas') /* (drawlint: kept by every caller, a tongue or billow by its name, a scorch with its mark) */; c.width = w; c.height = h; const g = c.getContext('2d'), I = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const q = at(x, y); if (q){ const i = (y*w + x)*4; I.data[i] = q[0]; I.data[i + 1] = q[1]; I.data[i + 2] = q[2]; I.data[i + 3] = q[3]; } } g.putImageData(I, 0, 0); return c; };
const KEPT = new Map(), keep = (k, f) => { let c = KEPT.get(k); if (!c) KEPT.set(k, c = f()); return c; };

/* how high, wide and many the tongues are, by what burns: a web goes up in a flash, straw low and broad, timber tall */
const BLAZE = {f_web: [5, 17, 8], d_straw: [8, 15, 12], d_papers: [5, 11, 9], f_banner_torn: [5, 16, 7], f_bedroll: [6, 12, 10], f_beam: [8, 19, 13], f_hay: [9, 21, 11], f_brokentable: [8, 17, 11], f_woodpile: [8, 20, 10], f_deadbush: [6, 17, 8], f_tallgrass: [6, 14, 9], d_leaves: [7, 10, 12], f_barrels: [9, 22, 10], f_kegs: [9, 22, 10], oil: [9, 11, 14]};
const HOT = [[255, 250, 214], [255, 224, 122], [255, 172, 58], [238, 108, 38], [176, 54, 30]];
const TW = 13, TH = 26, FORMS = 6, FRAMES = 6;
/* one tongue: broad at the foot, drawn out to a point that whips over, sometimes torn off at the tip */
const tongue = (n, f) => keep('t' + n + ',' + f, () => mk(TW, TH, (x, y) => { const v = 1 - (y + .5)/TH, ph = f/FRAMES*Math.PI*2, bend = Math.sin(v*3.2 - ph + n*1.7)*v*v*4.2 + (h01(n, 1) - .5)*4*v, half = (TW*.42)*Math.pow(1 - v, .75 + h01(n, 2)*.4)*(.72 + .5*noise(v*5 - f*.9, n*3, 7)) + .35;
  const d = Math.abs(x + .5 - TW/2 - bend)/half; if (d > 1 || v > .72 && noise(x*.5, v*9 - f*1.4, n) < (v - .6)*1.8) return null; const heat = d*.62 + v*.78, c = HOT[heat < .3 ? 0 : heat < .55 ? 1 : heat < .82 ? 2 : heat < 1.08 ? 3 : 4]; return [...c, heat < 1.08 ? 255 : 205]; }));
/* a billow: rounded heads lit from the upper left, frayed at the foot; steam pale and cool, smoke brown and thin */
const TONES = {steam: [[244, 250, 250], [214, 228, 232], [172, 192, 202], [128, 150, 164]], smoke: [[136, 122, 112], [104, 92, 86], [76, 66, 64], [54, 47, 50]]}, BW = 38, BH = 30;
const billow = (kind, n) => keep(kind + n, () => { const L = []; for (let i = 0; i < 7; i++) L.push([BW*(.24 + .52*h01(n, i, 1)), BH*(.34 + .36*h01(n, i, 2)), 5 + 6*h01(n, i, 3)]);
  return mk(BW, BH, (x, y) => { let v = -1, lit = 0; for (const [cx, cy, r] of L){ const dx = (x - cx)/r, dy = (y - cy)/r/.86, k = 1 - Math.hypot(dx, dy); if (k > v){ v = k; lit = -(dx*.55 + dy*.85); } } v += (noise(x/3.4, y/3, n + 40) - .5)*.34 - Math.max(0, y/BH - .66)*1.1; if (v <= 0) return null;
    const c = TONES[kind][lit > .42 ? 0 : lit > .02 ? 1 : lit > -.42 ? 2 : 3]; return [...c, v > .34 ? 214 : v > .16 ? 156 : 84]; }); });
/* what a fire leaves on the floor: black at its heart, brown and flecked out to a ragged rim */
const scorch = s => mk(46, 26, (x, y) => { const dx = (x - 22.5)/22, dy = (y - 12.5)/12, an = Math.atan2(dy, dx), r = Math.hypot(dx, dy)*(1 + (noise(an*1.7 + 9, 0, s) - .5)*.9) + (noise(x/4, y/2.4, s + 5) - .5)*.5; if (r > .92) return null;
  return r < .42 ? [18, 14, 14, 190] : r < .66 ? [30, 22, 19, 140] : h01(x, y >> 1, s) < .28 ? null : [48, 34, 25, 84]; });

const MARKS = new WeakMap();      // each floor's burned places
export function fireIngest(e, run){ if (e.type !== 'burn') return false; let L = MARKS.get(run.d); if (!L) MARKS.set(run.d, L = []); if (L.length > 40) L.shift(); L.push({x: e.x, y: e.y, t: run.t, s: Math.floor(e.x*7) + Math.floor(e.y)*131}); return true; }
export function drawScorch(g, run, S){ const L = MARKS.get(run.d); if (!L) return; g.save(); for (const m of L){ const a = Math.min(1, (run.t - m.t)/1.2); if (a <= 0) continue; const [x, y] = S(m.x, m.y); m.c = m.c || scorch(m.s); g.globalAlpha = a; g.drawImage(m.c, Math.round(x - 23), Math.round(y - 13)); } g.restore(); }

const embers = (n, wide) => keep('e' + n + ',' + wide, () => { const at = new Map(), ends = [], w = Math.ceil(wide*2) + 16, h = wide + 12, ox = w >> 1, oy = h >> 1;
  for (let q = 0; q < 12; q++){ const an = h01(n, q, 11)*3.14, L = 3 + h01(n, q, 12)*4, cx = (h01(n, q, 13) - .5)*wide*1.9, cy = 1 + (h01(n, q, 14) - .5)*wide*.7; for (let j = -L; j <= L; j++) at.set(Math.round(cy - Math.sin(an)*j*.45 + oy)*w + Math.round(cx + Math.cos(an)*j + ox), q % 3 ? [29, 21, 19, 255] : [58, 39, 28, 255]); if (q % 2) ends.push([Math.round(cx + Math.cos(an)*L), Math.round(cy - Math.sin(an)*L*.45), q]); }
  return {cv: mk(w, h, (x, y) => at.get(y*w + x)), ox, oy, ends}; });
/* the fires and the steam, put into the depth order: add(key, draw) */
export function addFires(run, S, now, add, g){
  for (const f of run.elm.fires || []){ const [n, hi, wide] = BLAZE[f.type] || [5, 13, 9], s = f.i, life = f.until - f.t0, u = run.t - f.t0, k = Math.min(1, u/.45)*Math.min(1, (f.until - run.t)/Math.min(1.4, life*.4)); if (k <= 0) continue;
    const [X, Y] = S(f.x, f.y);
    add(f.x + f.y + .02, () => { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, X, Y - hi*.4, wide*2.7, '255,120,40', .26*k*(.85 + .15*Math.sin(now*11 + s))); g.globalCompositeOperation = 'source-over';
      /* what is burning: charred sticks and straw heaped at its foot, live at the ends */
      const E = embers(s % 8, wide); g.drawImage(E.cv, Math.round(X) - E.ox, Math.round(Y) - E.oy); g.fillStyle = '#ff8a34'; for (const [u, v, q] of E.ends) if (Math.sin(now*3 + q + s) > -.3) g.fillRect(Math.round(X) + u, Math.round(Y) + v, 2, 1);
      const T = []; for (let q = 0; q < n; q++) T.push([(h01(s, q, 1) - .5)*2, (h01(s, q, 2) - .5)*2, q]); T.sort((a, b) => a[1] - b[1]);
      for (const [dx, dy, q] of T){ const own = .62 + .5*h01(s, q, 3), beat = .8 + .2*Math.sin(now*(5 + 4*h01(s, q, 4)) + q*2.1), h = hi*own*beat*k*(1 - Math.abs(dx)*.4), w = (5 + 4.5*h01(s, q, 5))*Math.min(1, k*1.4); if (h < 2) continue;
        const c = tongue((s + q) % FORMS, Math.floor(now*(9 + 4*h01(s, q, 6)) + q*1.7) % FRAMES), x = Math.round(X + dx*wide*.75), y = Math.round(Y + dy*wide*.3) + 1; g.save(); g.translate(x, y); if (h01(s, q, 7) > .5) g.scale(-1, 1); g.drawImage(c, -Math.round(w/2), -Math.round(h), Math.round(w), Math.round(h)); g.restore(); }
      for (let q = 0; q < 5; q++){ const per = .8 + h01(s, q, 8)*.8, r = now/per + h01(q, s), v = r % 1, c = Math.floor(r), z = hi*.6 + v*(20 + 16*h01(c, q, s)); g.globalAlpha = (1 - v)*k; g.fillStyle = v < .35 ? '#ffe9a8' : v < .7 ? '#ffa544' : '#c9502a'; g.fillRect(Math.round(X + (h01(c, q) - .5)*wide*1.4 + Math.sin(v*5 + q)*3), Math.round(Y - z), 1, 1); }
      g.restore(); });
    add(f.x + f.y + .6, () => { g.save(); for (let q = 0; q < 4; q++){ const r = now/2.1 + q/4 + h01(s, q, 9)*.2, v = r % 1, c = Math.floor(r), z = hi*.95 + v*30, sc = .4 + .62*v, a = Math.sin(Math.PI*Math.min(1, v*1.15))*.66*k; if (a <= .02) continue; const im = billow('smoke', (s + q + c) % 7), w = BW*sc, h = BH*sc; g.globalAlpha = a; g.drawImage(im, Math.round(X + (h01(c, q, s) - .5)*wide + v*7 - w/2), Math.round(Y - z - h/2), Math.round(w), Math.round(h)); } g.restore(); }); }
  for (const c of run.d.steam || []){ const u = run.t - c.t0, left = c.until - run.t; for (let q = 0; q < 18; q++){ const born = q/18*.7, a0 = Math.min(1, Math.max(0, (u - born)/.5))*Math.min(1, left/1.3); if (a0 <= 0) continue;
      const an = h01(c.seed, q, 1)*Math.PI*2, d = Math.sqrt(h01(c.seed, q, 2))*c.r*(.55 + .5*Math.min(1, u/1.1)), x = c.x + Math.cos(an)*d, y = c.y + Math.sin(an)*d, per = 2.2 + 1.6*h01(c.seed, q, 3), r = u/per + h01(c.seed, q, 4), v = r % 1, [X, Y] = S(x, y), z = 3 + 17*v + 9*h01(c.seed, q, 5), sc = .8 + .6*v, a = a0*Math.min(1, v*4)*Math.min(1, (1 - v)*2.4)*.94; if (a <= .02) continue;
      add(x + y, () => { const im = billow('steam', (q*5 + Math.floor(r)*3 + c.seed) % 8), w = BW*sc, h = BH*sc; g.save(); g.globalAlpha = a; g.drawImage(im, Math.round(X + Math.sin(u*.9 + q)*3 - w/2), Math.round(Y - z - h/2), Math.round(w), Math.round(h)); g.restore(); }); } } }
/* the light a fire throws */
export const fireLights = (run, now) => (run.elm.fires || []).map(f => { const k = Math.min(1, (run.t - f.t0)/.45)*Math.min(1, (f.until - run.t)/1.2); return [f.x, f.y, 84 + 5*(BLAZE[f.type] || [5])[0], Math.max(0, k)*(.72 + .08*Math.sin(now*13 + f.i) + .05*Math.sin(now*7.3 + f.i*3))]; });
