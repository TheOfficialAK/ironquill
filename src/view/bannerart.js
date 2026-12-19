/* The guild's banner (iq-m5-066e; the user, 1 Nov: "We should be able to change the guild banner design as well").
   A banner is the livery's two colours (sim/livery.js: bought through the Treasury, the source of colour) laid out by a
   design the player picks for nothing, any time, on the Guild screen (view/bannersheet.js): a division of the field and
   an emblem, g.heraldry = {div, em}. Drawn by hand as pixel art for the sizes it flies at, after the pixel-world-design
   rules: the emblem counterchanged on a divided field (each pixel in the colour of the field it is not on), a coloured
   outline in a deep shade of the cloth (never black), a lit hoist and a shaded fly (no fold lines: they read as
   stripes); at the smallest sizes the division alone (and a pip of the second colour on a plain field), never a smudge.
     DIVISIONS  plain, per pale, per fess, quarterly, per bend, per chevron, a saltire, a bordure (they read at 6 by 4)
     EMBLEMS    each drawn twice by hand, 9 by 9 and 5 by 5 (the rivals' charges among them: star, moon and skull are theirs)
     toneAt     the colour (0 or 1) of any pixel of a banner W by H (pure: the hall's painted banners and the policing use it)
     cloth      a banner as a canvas (shape flag, hang with a point, tail a swallowtail), cached by design, colours and size
     flagAt     a flag on a pole on the realm map or a sprite, its fly stirring (columns offset by the wind)
   Nothing here reads or writes the simulation: the design is the guild's look only. */
import { heraldryOf, heraldryKey } from '../sim/heraldry.js';      // (not livery.js: the start page draws banners before the game has loaded, iq-m5-088)

export const DIVISIONS = [
  {id: 'plain', name: 'Plain'}, {id: 'pale', name: 'Per pale'}, {id: 'fess', name: 'Per fess'}, {id: 'quarterly', name: 'Quarterly'},
  {id: 'bend', name: 'Per bend'}, {id: 'chevron', name: 'Per chevron'}, {id: 'saltire', name: 'A saltire'}, {id: 'bordure', name: 'A bordure'}];
/* each emblem by hand at 9 and 5 pixels ('#' the emblem); player: offered on the designer (the rest are rivals' charges) */
const E = (id, name, player, m9, m5) => ({id, name, player, m9: m9.split('|'), m5: m5.split('|')});
export const EMBLEMS = [
  E('none', 'No emblem', true, '.........|.........|.........|.........|.........|.........|.........|.........|.........', '.....|.....|.....|.....|.....'),
  E('quill', 'A quill', true, '......###|.....####|....####.|...####..|..####...|..###....|.#.#.....|.#.......|#........', '...##|..##.|.##..|.#...|#....'),
  E('sword', 'A sword', true, '....#....|...###...|...###...|...###...|...###...|.#######.|....#....|...###...|....#....', '..#..|..#..|..#..|.###.|..#..'),
  E('tower', 'A tower', true, '.#.#.#.#.|.#######.|..#####..|..##.##..|..#####..|..#####..|..##.##..|..##.##..|.#######.', '#.#.#|#####|.###.|.#.#.|.###.'),
  E('stag', 'A stag\'s head', true, '#.#...#.#|#.#...#.#|.##...##.|..#...#..|...###...|..#####..|...###...|...###...|....#....', '#...#|.#.#.|..#..|.###.|..#..'),
  E('wolf', 'A wolf\'s head', true, '.#.....#.|.##...##.|.#######.|#########|##.###.##|.#######.|..#####..|...###...|....#....', '#...#|#####|#.#.#|.###.|..#..'),
  E('sun', 'A sun', true, '....#....|.#..#..#.|..#####..|..#####..|#########|..#####..|..#####..|.#..#..#.|....#....', '#.#.#|.###.|#####|.###.|#.#.#'),
  E('crown', 'A crown', true, '.........|#...#...#|##..#..##|###.#.###|#########|#.#.#.#.#|#########|.........|.........', '.....|#.#.#|#####|#####|.....'),
  E('key', 'A key', true, '..###....|.#...#...|.#...#...|..###....|...#.....|...#.....|...###...|...#.....|...##....', '.##..|#..#.|.##..|.#...|.##..'),
  E('anvil', 'An anvil', true, '.........|.........|#########|.#######.|...###...|...###...|..#####..|.#######.|.........', '.....|#####|.###.|..#..|.###.'),
  E('tree', 'A tree', true, '...###...|..#####..|.#######.|#########|.#######.|..#####..|....#....|....#....|..#####..', '.###.|#####|.###.|..#..|..#..'),
  E('raven', 'A raven', true, '.........|......##.|.....####|..######.|########.|.######..|..####...|...#..#..|.........', '...##|.####|####.|.##..|.#.#.'),
  E('rose', 'A rose', true, '...#.#...|..#####..|.###.###.|.##.#.##.|.###.###.|..#####..|....#....|...##....|....#....', '.#.#.|#####|##.##|#####|..#..'),
  E('star', 'A star', false, '....#....|....#....|...###...|#########|.#######.|..#####..|..##.##..|.##...##.|#.......#', '..#..|#####|.###.|.#.#.|#...#'),
  E('moon', 'A crescent moon', false, '....####.|...###...|..###....|..##.....|..##.....|..##.....|..###....|...###...|....####.', '.###.|##...|#....|##...|.###.'),
  E('skull', 'A skull', false, '..#####..|.#######.|#########|##..#..##|##..#..##|#########|.###.###.|..#####..|..#.#.#..', '.###.|#####|#.#.#|#####|.#.#.')];
export const PLAYER_EMBLEMS = EMBLEMS.filter(e => e.player);
export const emblemMask = (id, size) => { const e = EMBLEMS.find(q => q.id === id); return e ? (size >= 9 ? e.m9 : e.m5) : null; };
export const divName = id => (DIVISIONS.find(d => d.id === id) || DIVISIONS[0]).name;
export const emName = id => (EMBLEMS.find(e => e.id === id) || EMBLEMS[0]).name;

/* the field's colour at a pixel, before the emblem */
function fieldAt(div, x, y, W, H){
  const u = (x + .5)/W, v = (y + .5)/H;
  switch (div){
    case 'pale': return x*2 >= W ? 1 : 0;
    case 'fess': return y*2 >= H ? 1 : 0;
    case 'quarterly': return (x*2 >= W) !== (y*2 >= H) ? 1 : 0;
    case 'bend': return Math.abs((x + .5)*H/W - (y + .5)) < Math.max(.9, H*.17) ? 1 : 0;
    case 'chevron': return v >= .42 + Math.abs(u - .5)*.95 ? 1 : 0;
    case 'saltire': { const b = Math.max(.8, Math.min(W, H)*.11); return Math.abs((x + .5)*H/W - (y + .5)) < b || Math.abs((W - x - .5)*H/W - (y + .5)) < b ? 1 : 0; }
    case 'bordure': { const b = Math.max(1, Math.round(Math.min(W, H)/8)); return x < b || y < b || x >= W - b || y >= H - b ? 1 : 0; }
    default: return 0; }
}
/* the emblem's size for a banner of this size (none where it would not read) */
export const emblemSize = (W, H, div) => { const inner = div === 'bordure' ? 2*Math.max(1, Math.round(Math.min(W, H)/8)) : 0;
  return W - inner >= 11 && H - inner >= 11 ? 9 : W - inner >= 6 && H - inner >= 6 ? 5 : 0; };
/* the colour (0 the first, 1 the second) of a pixel of a banner W by H; o.top: where the emblem's middle sits (a share of H) */
export function toneAt(design, x, y, W, H, o){
  const d0 = design || {}; if (d0.marks && W >= 13 && H >= 13){ const s5 = 1, big = W >= 20, M = big ? {star: '..#..|.###.|#####|.###.|.#.#.', knot: '.#.#.|##.##|.###.|##.##|.#.#.'} : {star: '.#.|###|.#.', knot: '#.#|.#.|#.#'}, n = big ? 5 : 3;      /* the Unending's marks in the upper corners, the star at the hoist, the knot at the fly (R10 U8): at their own size, never enlarged */
    for (const [m, left] of [['star', true], ['knot', false]]){ if (!d0.marks.includes(m)) continue; const x0 = left ? (big ? 2 : 1) : W - (big ? 2 : 1) - n, y0 = big ? 2 : 1, ix = x - x0, iy = y - y0;
      if (ix >= 0 && iy >= 0 && ix < n && iy < n && M[m].split('|')[iy][ix] === '#') return 1 - fieldAt(d0.div || 'plain', x, y, W, H); } }
  const d = design || {}, div = d.div || 'plain', f = fieldAt(div, x, y, W, H), s = emblemSize(W, H, div), m = s && d.em && d.em !== 'none' ? emblemMask(d.em, s) : null;
  if (m){ const top = (o && o.top) || .5, ex = Math.floor((W - s)/2), ey = Math.max(0, Math.min(H - s, Math.round(H*top - s/2))), ix = x - ex, iy = y - ey;
    if (ix >= 0 && iy >= 0 && ix < s && iy < s && m[iy][ix] === '#') return div === 'bordure' || div === 'plain' ? 1 : 1 - f; }
  else if (div === 'plain' && W >= 4 && H >= 3 && d.em !== 'none'){ const cx = Math.floor((W - 1)/2), cy = Math.floor((H - 1)/2); if ((x === cx || (W >= 6 && x === cx + 1)) && y === cy) return 1; }      // a pip where no emblem fits
  return f;
}

/* colours: a small ramp from each livery colour (light, base, shade) and the outline, a deep shade of the cloth */
const hex = c => { const n = parseInt(String(c).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v)*t).toString(16).padStart(2, '0')).join(''); };
export const clothRamp = c => [mix(c, '#fff4dc', .2), c, mix(c, '#1a1028', .25)];
export const outlineOf = cols => mix(cols[0], '#140c1c', .62);

const CACHE = new Map();
const mk = (w, h) => { const c = (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* a banner as a canvas W by H cloth plus a pixel of outline all round; shape 'flag' | 'hang' (a point below) | 'tail' (a
   swallowtail at the fly); flip: the fly to the left */
export function cloth(design, cols, W, H, shape = 'flag', flip = false){
  const key = [design.div, design.em, (design.marks || []).join(''), cols[0], cols[1], W, H, shape, flip ? 1 : 0].join('|'); let cv = CACHE.get(key); if (cv) return cv;
  if (CACHE.size > 400) CACHE.delete(CACHE.keys().next().value);
  cv = mk(W + 2, H + 2); const c = cv.getContext('2d'), R = [clothRamp(cols[0]), clothRamp(cols[1])], OUT = outlineOf(cols), pt = shape === 'hang' ? Math.max(1, Math.round(W/2)) : 0;
  const inside = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return false;
    if (shape === 'hang'){ const yy = H - 1 - y, mid = (W - 1)/2; if (yy < pt && Math.abs(x - mid) > yy*(W/2)/pt + .25) return false; }
    if (shape === 'tail'){ const fx = flip ? x : W - 1 - x, n = Math.max(1, Math.floor(W/4)); if (fx < n && Math.abs(y - (H - 1)/2) < (n - fx)*H/(2*n) - .2) return false; }
    return true; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (!inside(x, y)) continue; const xx = flip ? W - 1 - x : x, t = toneAt(design, xx, y, W, shape === 'hang' ? H - pt*.6 : H, shape === 'hang' ? {top: .42} : null);
    // light: the hoist (the pole's side) lit, the fly in shade; a fold every few columns on a big banner
    const hoist = flip ? W - 1 - x : x, lv = hoist === 0 ? 0 : hoist >= W - 1 || y === H - 1 ? 2 : 1;      // (no fold lines: on a small cloth they read as stripes of a division)
    c.fillStyle = R[t][lv]; c.fillRect(x + 1, y + 1, 1, 1); }
  // the outline: every empty pixel beside the cloth
  c.fillStyle = OUT; for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++){ if (inside(x, y)) continue; if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) c.fillRect(x + 1, y + 1, 1, 1); }
  CACHE.set(key, cv); return cv;
}
/* a flag at (x, y) (its top left, outline included) on any 2d canvas, stirring in the wind: from the third column on,
   every other column a pixel lower by the wave's phase */
export function flagAt(c, x, y, design, cols, W, H, wave = 0, shape = 'flag', flip = false){
  const cv = cloth(design, cols, W, H, shape, flip);
  /* (412, the user's iPhone 19 Dec: the realm map over its drawing budget) a column a call was W + 2 calls a flag each frame; the
     cloth stirred has only two looks (the wave's parity), each kept as a picture a pixel taller and laid in one call: the same
     pixels at a whole-pixel place. Anywhere else (a fraction of a pixel, smoothed) column by column as before */
  if (Number.isInteger(x) && Number.isInteger(y) && Number.isInteger(wave) && wave >= 0 && typeof document !== 'undefined'){ const S = WAVED.get(cv) || (WAVED.set(cv, S0()), WAVED.get(cv)), p = wave & 1;
    let wv = S[p]; if (!wv){ wv = S[p] = mk(W + 2, H + 3); const q = wv.getContext('2d'); for (let i = 0; i < W + 2; i++){ const k = flip ? W + 1 - i : i, dy = k > 2 && ((k + p) & 1) ? 1 : 0; q.drawImage(cv, i, 0, 1, H + 2, i, dy, 1, H + 2); } }
    c.drawImage(wv, x, y); return; }
  for (let i = 0; i < W + 2; i++){ const k = flip ? W + 1 - i : i, dy = k > 2 && ((k + wave) & 1) ? 1 : 0; c.drawImage(cv, i, 0, 1, H + 2, x + i, y + dy, 1, H + 2); }
}
/* the two stirred looks of a cloth, kept with it (flagAt, 412) */
const WAVED = new WeakMap(), S0 = () => [null, null];
/* the guild's own: its design and colours (livery), and the key the views' caches take */
export const guildFlag = (c, g, x, y, cols, W, H, wave, shape, flip) => flagAt(c, x, y, heraldryOf(g), cols, W, H, wave, shape, flip);
export { heraldryOf, heraldryKey };
/* a banner pole of the guild's (the forward camp's, the Guild Quarter's lanes and yards): the pole's painted model (the
   red and gold standard, propart.js bannerpole v 0) with its cloth laid out again in the guild's design and colours. The cloth's
   pixels are found by the red and gold of its ramps; each column's top and foot give the cloth's own coordinates (so a
   cloth seen at an angle keeps its shape), and each pixel keeps its light (its step on the ramp) in the new colour. The
   painting is copied, never changed; cached on the model by design and colours */
const POLE_A = ['#f08070', '#d0584c', '#a83c36', '#802a28', '#561a1a'], POLE_B = ['#fff2a8', '#f2d266', '#d8a83a', '#a87a24', '#6e4c14'];
const five = c => [mix(c, '#fff4dc', .3), mix(c, '#fff4dc', .14), c, mix(c, '#1a1028', .2), mix(c, '#1a1028', .4)];
export function guildPole(B, design, cols){
  if (!B || !B.cv || typeof document === 'undefined') return B; const key = design.div + '/' + design.em + '/' + (design.marks || []).join('') + cols.join('');
  const memo = B._gp || (B._gp = new Map()); let out = memo.get(key); if (out) return out;
  const W = B.cv.width, H = B.cv.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.drawImage(B.cv, 0, 0);
  let d; try { d = c.getImageData(0, 0, W, H); } catch (e) { return B; }
  const px = d.data, idx = (x, y) => (y*W + x)*4, hx = h => h.slice(1).toLowerCase(), at = (x, y) => { const i = idx(x, y); return px[i + 3] < 200 ? null : [px[i], px[i + 1], px[i + 2]].map(v => v.toString(16).padStart(2, '0')).join(''); };
  const A = POLE_A.map(hx), Bc = POLE_B.map(hx), kind = new Int8Array(W*H).fill(-1), lvl = new Int8Array(W*H);
  let x0 = W, x1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const h = at(x, y); if (!h) continue; let k = A.indexOf(h); if (k >= 0){ kind[y*W + x] = 0; lvl[y*W + x] = k; x0 = Math.min(x0, x); x1 = Math.max(x1, x); continue; } k = Bc.indexOf(h); if (k >= 0){ kind[y*W + x] = 1; lvl[y*W + x] = k; } }
  if (x1 < x0){ memo.set(key, B); return B; }
  const R = [five(cols[0]), five(cols[1])], OUT = hex(outlineOf(cols)), cw = x1 - x0 + 1;
  // each column's cloth from its top to its foot (gold below the first red counts as cloth: the band and the bar; the finial's gold is above it)
  const top = [], foot = []; for (let x = x0; x <= x1; x++){ let t = -1, f = -1; for (let y = 0; y < H; y++){ const k = kind[y*W + x]; if (k === 0 || (k === 1 && t >= 0)){ if (t < 0) t = y; f = y; } } top.push(t); foot.push(f); }
  const n = top.filter(t => t >= 0).length || 1, ch = Math.max(4, Math.round(foot.reduce((a, f, i) => a + (top[i] >= 0 ? f - top[i] + 1 : 0), 0)/n));
  for (let x = x0; x <= x1; x++){ const t = top[x - x0], f = foot[x - x0]; if (t < 0) continue;
    for (let y = t; y <= f; y++){ const k = kind[y*W + x], i = idx(x, y);
      if (k < 0){ if (px[i + 3] > 200 && y > t){ const j = idx(x, y - 1); px[i] = px[j]; px[i + 1] = px[j + 1]; px[i + 2] = px[j + 2]; } continue; }      // an odd tone inside the cloth takes the cloth above it (solid, never a dark streak: iq-m5-370)
      const fold = [-1, 0, 0, 1][(x - x0) % 4], v = Math.min(ch - 1, Math.floor((y - t)*ch/Math.max(1, f - t + 1))), tone = toneAt(design, x - x0, v, cw, ch, {top: .42}), c2 = hex(R[tone][Math.max(0, Math.min(4, lvl[y*W + x] + fold))]);      /* (soft folds: a lit crest and a shaded trough every four columns) */
      px[i] = c2[0]; px[i + 1] = c2[1]; px[i + 2] = c2[2]; } }
  // the outline round the cloth: bluish dark pixels next to it take the new cloth's outline
  for (let x = Math.max(0, x0 - 1); x <= Math.min(W - 1, x1 + 1); x++) for (let y = 0; y < H; y++){ const i = idx(x, y); if (kind[y*W + x] >= 0 || px[i + 3] < 200) continue;
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < W && Y < H && kind[Y*W + X] === 0; });
    if (near && px[i] > px[i + 1] + 12 && px[i] >= px[i + 2] && px[i] < 150){ px[i] = OUT[0]; px[i + 1] = OUT[1]; px[i + 2] = OUT[2]; } }
  c.putImageData(d, 0, 0); out = Object.assign({}, B, {cv, _gp: null}); memo.set(key, out); return out;
}
/* a painted model's cloth laid again in the guild's livery (iq-m5-323: the forward camp's pavilion): every pixel of the
   red material's ramp in the livery's first colour at the same step, every pixel of the gold's in its second. Cached by
   the colours on the painting */
export function liveryCloth(B, cols){
  if (!B || !B.cv || typeof document === 'undefined' || !cols) return B; const key = cols.join('');
  const memo = B._lc || (B._lc = new Map()); let out = memo.get(key); if (out) return out;
  const W = B.cv.width, H = B.cv.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.drawImage(B.cv, 0, 0);
  let d; try { d = c.getImageData(0, 0, W, H); } catch (e) { return B; }
  const px = d.data, A = POLE_A.map(hex), Bc = POLE_B.map(hex), R = [five(cols[0]).map(hex), five(cols[1]).map(hex)];
  for (let i = 0; i < px.length; i += 4){ if (px[i + 3] < 200) continue; let k = A.findIndex(q => q[0] === px[i] && q[1] === px[i + 1] && q[2] === px[i + 2]), r = 0;
    if (k < 0){ k = Bc.findIndex(q => q[0] === px[i] && q[1] === px[i + 1] && q[2] === px[i + 2]); r = 1; } if (k < 0) continue; const c2 = R[r][k]; px[i] = c2[0]; px[i + 1] = c2[1]; px[i + 2] = c2[2]; }
  c.putImageData(d, 0, 0); out = Object.assign({}, B, {cv, _gp: null, _lc: null}); memo.set(key, out); return out;
}
/* the tips (view/tips.js): the banner, its divisions and emblems, each with a HOW */
const DIV_WHAT = {plain: 'The whole field in the first colour, the emblem in the second.', pale: 'The field split down the middle, a colour each side; the emblem counterchanged.', fess: 'The field split across, a colour above and below; the emblem counterchanged.',
  quarterly: 'Four quarters in the two colours by turns; the emblem counterchanged.', bend: 'A broad band from the top of the hoist down to the fly, in the second colour.', chevron: 'The lower part of the field in the second colour, under an inverted V.',
  saltire: 'A diagonal cross in the second colour from corner to corner.', bordure: 'A border of the second colour round the field, the emblem inside it.'};
const HOW_TILE = 'Tap it on the banner designer (BANNER, under LOOK, SETTINGS AND HELP on the Guild screen). Free, and changed any time.';
export const BANNER_TIPS = Object.assign({
  banner: {title: 'The guild\'s banner', what: 'The guild\'s two colours laid out by a division of the field and an emblem, flown on the hall, the map, the chapter houses, the forward camp and the Company\'s standard.', forWhat: 'Telling the guild\'s people and places apart at a glance. Looks only: it changes no odds.', how: 'Open BANNER under LOOK, SETTINGS AND HELP on the Guild screen, then tap a division and an emblem. Free; the colours come from the livery (the Treasury, rank D).'},
  'banner:division': {title: 'Division', what: 'How the field is split between the guild\'s two colours.', forWhat: 'The banner\'s shape at a distance: at the smallest sizes on the map only the division shows.', how: HOW_TILE},
  bannerMark: {title: 'The Unending\'s marks', what: 'A small star (the Spire) or root-knot (the Roots) in the banner\'s upper corner.', forWhat: 'Prestige: the guild\'s climbs told on its banner wherever it flies.', how: 'Reach floor 10 of the Spire for the star or of the Roots for the knot, then ADD IT on the banner designer (BANNER). Taken off and added back any time.', page: 'unending'},
  'banner:emblem': {title: 'Emblem', what: 'The charge drawn on the field, in the colour it does not stand on.', forWhat: 'The banner\'s mark, seen on the hall\'s banners, the standard and the designer.', how: HOW_TILE}},
  Object.fromEntries(DIVISIONS.map(d => ['banner:division:' + d.id, {title: d.name, what: DIV_WHAT[d.id], forWhat: 'One way to lay out the guild\'s colours.', how: HOW_TILE}])),
  Object.fromEntries(EMBLEMS.filter(e => e.player).map(e => ['banner:emblem:' + e.id, {title: e.name, what: e.id === 'none' ? 'The field alone, with no emblem on it.' : `${e.name} on the guild\'s banner, drawn in the colour of the field it does not stand on.`, forWhat: 'The guild\'s mark on its banners and its standard.', how: HOW_TILE}])));
