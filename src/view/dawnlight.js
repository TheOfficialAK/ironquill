/* The light that comes with those who ride to a hall about to fall (29 Dec; view/riderroad.js). Our view has no sky, so it
   is drawn as light: while the fire burns at the gate the grounds lie in the shade of the hour, and as the riders come up
   the road the low sun comes with them, over the grass, the roofs and the faces, from the road to the hall's doors, with
   long shadows lying ahead of everybody and the mist and the horses' breath lit from behind.
   It is always the light of that hour and that day's weather: gold at dawn, red at dusk, a plain brightening at noon, the
   moon or only their torches at night, and in rain a torn sky, patches that move over the ground. The clock is never
   touched and nothing here is chance: the same raid watched again is lit the same. View only. */
export const FIRSTLIGHT = {ahead: 3.4, over: 5.6, from: 27, past: 5, creep: 1.6,      // before the first arrive; from then to the doors; from how far down the road; past the doors; tiles a second after that
  shade: 5, hold: 16, fade: 62, soft: 13, wide: 260, long: 190,      // the shade's coming (s); the light held so long after they come, gone by; the front's soft width; the sheet it is laid with (tiles)
  person: [.62, 3.6], horse: [1.05, 5.4], dark: .5, mist: 11, haze: .13}      /* haze: the glow the light has of itself, over everything it lies on */;
const ease = x => { x = Math.max(0, Math.min(1, x)); return x*x*(3 - 2*x); }, bell = (h, a, b, c, d) => h <= a || h >= d ? 0 : h < b ? ease((h - a)/(b - a)) : h > c ? 1 - ease((h - c)/(d - c)) : 1;
/* the light of an hour (0 to 24) and a sky: its colour, how strong, how deep the shade before it, and whether it is torn */
export function hourLight(h, sky){ const rain = sky ? Math.max(sky.rain || 0, sky.storm || 0, /rain|storm|snow|drizzle/.test(sky.k || '') ? .5 : 0) : 0, fog = sky ? Math.max(sky.fog || 0, /fog|mist/.test(sky.k || '') ? .6 : 0) : 0, cloud = sky ? Math.max(sky.cloud || 0, sky.k === 'cloud' ? .6 : 0) : 0;
  const dawn = bell(h, 4.2, 5.4, 7.6, 9), dusk = bell(h, 16.4, 17.6, 19.4, 20.6), noon = bell(h, 7.6, 9, 16.4, 17.6), K = [[dawn, [255, 134, 34], .9, 1], [dusk, [255, 104, 44], .88, .85], [noon, [255, 236, 190], .34, .26], [Math.max(0, 1 - dawn - dusk - noon), [128, 158, 224], .2, .3]];
  let w = 0, c = [0, 0, 0], a = 0, shade = 0; for (const [k, C, A, S] of K){ w += k; for (let i = 0; i < 3; i++) c[i] += C[i]*k; a += A*k; shade += S*k; }
  const wet = Math.min(1, rain*1.6), dull = Math.max(wet*.24, fog*.3, cloud*.16); c = c.map((v, i) => Math.round(v/w + ([226, 156, 92][i] - v/w)*dull*.8));
  return {c, a: a/w*(1 - dull*.4), shade: shade/w*.8, low: Math.max(dawn, dusk), torn: rain > .15, night: dawn + dusk + noon < .3, mist: Math.min(1, .55 + fog*.6 + wet*.3)*Math.max(dawn, dusk*.7, .12)}; }

/* where the light has come to, t seconds into a raid whose first riders come at `at` (null: nobody comes, only the shade).
   ey: where the road comes in, dy: the hall's doors. front: its edge, lit on the road's side of it */
export function lightAt(t, fire, at, ey, dy, H){ const F = FIRSTLIGHT, end = at == null ? fire + 34 : at + F.hold, k = 1 - ease((t - end)/(F.fade - F.hold)), shade = ease((t - fire)/F.shade)*k; if (shade <= 0) return null;
  let front = 1e4, a = 0; if (at != null && t > at - F.ahead){ const u = (t - at + F.ahead)/(F.ahead + F.over), top = dy - F.past; front = u < 1 ? ey + F.from + (top - ey - F.from)*(u*.72 + ease(u)*.28) : top - (t - at - F.over)*F.creep; a = H.a*k*ease((t - at + F.ahead)/1.2); }
  return {shade: shade*H.shade, a, front, k, H}; }
/* the hour's own light with the shade laid on it: bluer and lower, for as long as the sun has not come */
export const shaded = (ambient, L) => { const m = String(ambient || '').match(/[\d.]+/g); if (!m) return ambient; const s = L.shade; return `rgb(${Math.round(m[0]*(1 - .74*s))},${Math.round(m[1]*(1 - .64*s))},${Math.round(m[2]*(1 - .36*s))})`; };
export const litAt = (L, y) => L && L.a > 0 ? ease((y - L.front)/FIRSTLIGHT.soft) : 0;

/* the light laid over the ground as one sheet, painted once a colour: its edge ragged and soft, never a line; torn, it is
   in patches with the shade between them */
const SHEETS = new Map(), N = 128;
const lump = (x, y) => .5 + .25*Math.sin(x*1.7 + Math.sin(y*1.1 + .6)*1.4) + .25*Math.sin(y*2.3 + Math.sin(x*1.3 + 2.1)*1.7);
function sheetOf(c, torn){ const key = c.join() + torn; let s = SHEETS.get(key); if (s) return s; s = document.createElement('canvas'); /* (drawlint: painted once, kept in SHEETS) */ s.width = s.height = N; const g = s.getContext('2d'), I = g.createImageData(N, N), sx = FIRSTLIGHT.wide/N, sy = FIRSTLIGHT.long/N;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const x = i*sx, y = j*sy, rag = (lump(x*.14, 3) - .5)*9 + (lump(x*.41, 8) - .5)*3; let a = ease((y - 3 - rag)/FIRSTLIGHT.soft)*ease((FIRSTLIGHT.long - y)/20)*ease(x/14)*ease((FIRSTLIGHT.wide - x)/14); if (torn) a *= .3 + .7*ease((lump(x*.13 + 1, y*.12) - .34)*3.4); else a *= .86 + .14*lump(x*.2, y*.07);
    const o = (j*N + i)*4; I.data[o] = c[0]; I.data[o + 1] = c[1]; I.data[o + 2] = c[2]; I.data[o + 3] = Math.round(a*255); }
  g.putImageData(I, 0, 0); if (SHEETS.size > 3) SHEETS.delete(SHEETS.keys().next().value); SHEETS.set(key, s); return s; }
/* into the light itself, under the lamps (view/world.js): L2 the light's canvas, S a place on the ground to the screen */
export function layFirst(L2, S, L, cx, now, k = 1){ if (!L || L.a <= 0) return; const F = FIRSTLIGHT, s = sheetOf(L.H.c, L.H.torn), x0 = cx - F.wide/2 + (L.H.torn ? (now*.9 % 20) - 10 : 0), y0 = L.front - 3, [X, Y] = S(x0, y0);
  L2.save(); L2.globalCompositeOperation = 'lighter'; L2.globalAlpha = Math.min(1, L.a*k); L2.imageSmoothingEnabled = true; L2.transform(16*F.wide/N, 8*F.wide/N, -16*F.long/N, 8*F.long/N, X, Y); L2.drawImage(s, 0, 0); L2.restore(); }

/* long shadows ahead of everybody, one soft still shape stretched along the ground, painted once */
let STREAK = null;
function streak(){ if (STREAK) return STREAK; STREAK = document.createElement('canvas'); /* (drawlint: painted once, kept in STREAK) */ STREAK.width = 16; STREAK.height = 64; const g = STREAK.getContext('2d'), I = g.createImageData(16, 64);
  for (let j = 0; j < 64; j++) for (let i = 0; i < 16; i++){ const v = (64 - j - .5)/64, head = v > .78 ? Math.sqrt(Math.max(0, 1 - ((v - .89)/.12)**2))*.62 : v < .36 ? .56 : .92, u = Math.abs(i - 7.5)/7.5, a = ease((head - u)*3)*(1 - v*.72); const o = (j*16 + i)*4; I.data[o] = 16; I.data[o + 1] = 18; I.data[o + 2] = 46; I.data[o + 3] = Math.round(a*255); }
  g.putImageData(I, 0, 0); return STREAK; }
export function longShadow(g, S, L, x, y, kind){ const a = litAt(L, y)*L.a*FIRSTLIGHT.dark*(.25 + .75*L.H.low)/.7; if (a < .03) return; const [w, l] = FIRSTLIGHT[kind || 'person'], len = l*(.4 + .6*L.H.low), [X, Y] = S(x, y); g.save(); g.globalAlpha = Math.min(.6, a); g.imageSmoothingEnabled = true;
  g.transform(16*w/16, 8*w/16, -16*len/64, 8*len/64, X, Y); g.drawImage(streak(), -8, -64); g.restore(); }

/* mist low over the grass and breath, lit from behind: soft puffs, drawn over the light */
const PUFFS = new Map();
function puff(c){ const k = c.join(); let s = PUFFS.get(k); if (s) return s; s = document.createElement('canvas'); /* (drawlint: painted once, kept in PUFFS) */ s.width = 64; s.height = 32; const g = s.getContext('2d'), I = g.createImageData(64, 32); for (let j = 0; j < 32; j++) for (let i = 0; i < 64; i++){ const u = (i - 31.5)/32, v = (j - 15.5)/16, r = Math.hypot(u, v) + (lump(i*.16, j*.3) - .5)*.34, a = ease(1 - r)*.9; const o = (j*64 + i)*4; I.data[o] = c[0]; I.data[o + 1] = c[1]; I.data[o + 2] = c[2]; I.data[o + 3] = Math.round(a*255); }
  g.putImageData(I, 0, 0); if (PUFFS.size > 3) PUFFS.delete(PUFFS.keys().next().value); PUFFS.set(k, s); return s; }
const pale = c => c.map(v => Math.round(v + (255 - v)*.35));
export function mistOver(g, S, L, road, ey, dy, now, W, H){ if (!L || L.a <= 0) return; { const s = FIRSTLIGHT.haze*L.H.low; if (s > .01) layFirst(g, S, L, road(ey) ?? 55, now, s); } if (L.H.mist < .1) return; const s = puff(pale(L.H.c)), n = FIRSTLIGHT.mist; g.save(); g.imageSmoothingEnabled = true;
  for (let i = 0; i < n*2; i++){ const y = ey + 8 - (ey + 8 - dy - 3)*((i*.618) % 1), side = i & 1 ? 1 : -1, x = (road(y) ?? road(ey) ?? 55) + side*(2 + (i*7 % 11)) + Math.sin(now*.05 + i*2.4)*2.6, a = litAt(L, y); if (a < .05) continue; const [X, Y] = S(x, y), w = 120 + (i*37 % 70), h = w*.3; if (X < -w || X > W + w || Y < -h || Y > H + h) continue;
    g.globalAlpha = a*L.k*L.H.mist*(.17 + .05*Math.sin(now*.21 + i)); g.drawImage(s, X - w/2, Y - h*.8, w, h); } g.restore(); }
/* one breath from a horse's nose, n its own beat */
export function breathOut(g, X, Y, right, now, n, L){ const u = (now*.72 + n) % 1; if (u > .62) return; const c = L && L.a > 0 ? pale(L.H.c) : [214, 220, 232], k = u/.62, w = 5 + k*11; g.save(); g.globalAlpha = (1 - k)*(L && L.a > 0 ? .5 : .24); g.imageSmoothingEnabled = true; g.drawImage(puff(c), X + (right ? 1 : -1)*(3 + k*9) - w/2, Y - k*3 - w*.3, w, w*.6); g.restore(); }
