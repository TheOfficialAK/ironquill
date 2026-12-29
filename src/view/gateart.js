/* A puzzle's barrier as one door across its whole passage (R1-D; the user, 1 Dec: "lame designed rune doors"): the
   barrier's 2 to 6 cells were each drawn as a door of their own, a row of copies; here one gate spans them all, framed by
   its jambs and lintel, built by the dungeon's kind and country, its stages lighting as the heroes work it and its own way
   of opening. Solids of the props' ray-caster (view/propart.js), built along x, the door in the passage's middle, turned
   by the caller; registered into propart's MODELS by gateProps (called at its end), so this file imports nothing of it.
     gate<n>   n 2 to 6 cells. Look (v's low bits): the barrier's kind (GATE_LOOKS) + the style * 8 (GATE_STYLES).
               Pose: the open frame (0 shut to 6 open) * 8 + the stages lit (0 to 4).
   The kinds:  runes  a sealed slab with a band of runes, sinking into the floor as it opens
               seal   a warded door, a ring of bosses lit one pair a stage, its two leaves drawn back to the jambs
               slab   a plain dressed slab, a crack down it, sinking
               iron   two leaves of planks banded in iron, studded, ring pulls, drawn back
               bars   a portcullis, raised
               grate  a low locked grate, its padlock, raised
               face   a carved face across the door, its eyes lit a stage at a time, split down its middle
   The styles: crypt stone, a feyhall's living wood, a frost vault's rime-locked iron, a forge's iron and embers, a temple's
               bronze and marble, a cult's black stone, timber and iron (forts, mines, wrecks), a sewer's brick and iron */
export const GATE_LOOKS = ['runes', 'seal', 'slab', 'iron', 'bars', 'grate', 'face'];
export const GATE_STYLES = ['crypt', 'fey', 'frost', 'forge', 'temple', 'cult', 'timber', 'sewer'];
export const GATE_N = [2, 6], GATE_H = 36, GATE_FRAMES = 6, GATE_STAGES = 4;
export const gateLook = (look, style) => Math.max(0, GATE_LOOKS.indexOf(look)) + 8*Math.max(0, GATE_STYLES.indexOf(style));
/* the style a dungeon's gate takes, by its setting or kind and its country */
export function gateStyle(where){ const w = where || {}, s = w.set || '', k = w.kind || '', t = w.terrain || '';
  if (s === 'feyhall' || s === 'rootdeep' || s === 'canopy') return 'fey'; if (s === 'frost' || s === 'icecity' || t === 'snow') return 'frost';
  if (s === 'forge' || s === 'crater') return 'forge'; if (s === 'temple' || k === 'abbey' || s === 'lightsring') return 'temple';
  if (s === 'cult' || t === 'ash') return 'cult'; if (s === 'sewer') return 'sewer'; if (/^(fort|banks|chalk|staithe|saltern|undermere|logworks|mine|wreck|quarry|shiphowe|seacave|eyrie)$/.test(s) || /^(tower|mine)$/.test(k)) return 'timber';
  return 'crypt'; }
export function gateProps(MODELS, P){ const {box, cyl, cone, rod, sph, MAT, R5} = P;
  const G = (k, a, b, c, d, e) => { if (!MAT[k]) MAT[k] = {r: R5(a, b, c, d, e), glow: 1}; };
  G('gl_cyan', '#e8fcff', '#a8f0ff', '#62d8f4', '#2ea4c8', '#14708e'); G('gl_green', '#f0ffd8', '#c4f494', '#8adc5c', '#52ac34', '#2e7a1e');
  G('gl_ice', '#ffffff', '#dcf4ff', '#a8dcf8', '#70b4e4', '#3c80b4'); G('gl_gold', '#fff8d4', '#ffe48a', '#f4c048', '#c8902a', '#8a5c16');
  G('gl_red', '#ffe0d4', '#ff9a7a', '#f05a3a', '#b42a1e', '#701410'); G('gl_amber', '#fff0c4', '#ffd27a', '#f4a63a', '#c0721e', '#7e4410');
  const S = [
    {frame: 'stone', door: 'stone', trim: 'dark', glyph: 'gl_cyan'}, {frame: 'bark', door: 'oak', trim: 'char', glyph: 'gl_green'},
    {frame: 'pale', door: 'iron', trim: 'snow', glyph: 'gl_ice'}, {frame: 'basalt', door: 'iron', trim: 'rust', glyph: 'ember'},
    {frame: 'marble', door: 'gold', trim: 'pale', glyph: 'gl_gold'}, {frame: 'basalt', door: 'black', trim: 'crimson', glyph: 'gl_red'},
    {frame: 'oak', door: 'wood', trim: 'iron', glyph: 'gl_amber'}, {frame: 'brick', door: 'iron', trim: 'rust', glyph: 'gl_cyan'}];
  const H = GATE_H, Y0 = .4, Y1 = .6;
  function gate(n, v, pose){ v = v | 0; pose = pose | 0; const look = GATE_LOOKS[v & 7] || 'runes', st = (v >> 3) & 7, M = S[st], f = Math.min(GATE_FRAMES, pose >> 3)/GATE_FRAMES, lit = Math.min(GATE_STAGES, pose & 7), s = [];
    const J = .22, x0 = J, x1 = n - J, mid = n/2;
    /* the frame: two jambs and a lintel, by style */
    if (st === 4) for (const x of [J/2, n - J/2]){ s.push(cyl(x, .5, .13, 0, H + 3, M.frame), box(x - .16, .32, 0, x + .16, .68, 2, M.frame), box(x - .16, .32, H + 1, x + .16, .68, H + 3, M.frame)); }      // a temple's columns
    else for (const xa of [0, n - J]) s.push(box(xa, .3, 0, xa + J, .7, H + 3, M.frame));
    s.push(box(-.04, .28, H + 3, n + .04, .72, H + 7, M.frame), box(.1, .27, H + 7, n - .1, .73, H + 8, M.trim));      // the lintel and its cap
    if (st === 7) for (const xa of [0, n - J]) for (let z = 3; z < H; z += 4.5) s.push(box(xa - .005, .295, z, xa + J + .005, .705, z + .5, 'pale', {noLine: true}));      // the jambs' brick courses
    if (st === 7) for (let x = .05; x < n; x += .36) s.push(box(x, .27, H + 4.6, x + .3, .73, H + 5.2, 'pale', {noLine: true}));      // the brick arch's coursing
    if (st === 5) for (let x = .3; x < n - .1; x += .5) s.push(cone(x, .5, .06, .005, H + 8, H + 13, M.door));      // a cult's spikes along the lintel
    if (st === 1){ for (const xa of [J/2, n - J/2]) for (let k = 0; k < 4; k++) s.push(rod([xa + (k % 2 ? .08 : -.08), .5, k*9], [xa + (k % 2 ? -.08 : .08), .5, k*9 + 9], 1.6, 'bark'));      // roots twisted up the jambs
      for (let x = .2; x < n; x += .45) s.push(sph(x, .5 + (x*7 % 1 - .5)*.2, H + 8.5, 2.2, 'leaf', {noLine: true})); }      // leaves along the lintel
    if (st === 2){ for (let x = .3; x < n - .1; x += .35) s.push(cone(x, .32, .035, .005, H + 3 - 2 - (x*13 % 3), H + 3, 'lampglass', {noLine: true})); s.push(box(.02, .28, H + 7, n - .02, .72, H + 9, 'snow', {noLine: true})); }      // icicles, rime on the cap
    /* the door itself, by kind, opening its own way; both its faces dressed (a gate is met from either side) */
    const rise = H*.92*f, inner = x1 - x0, T = .025;
    const faces = (fn) => { for (const [yf, sg] of [[Y0, -1], [Y1, 1]]) fn(sg < 0 ? yf - T : yf, sg < 0 ? yf : yf + T, sg); };
    /* a leaf's surface by style, over [a, b] up to top */
    const skin = (a, b, top) => faces((ya, yb) => {
      if (st === 0 || st === 4){ for (const z of [2, top - 3]) s.push(box(a + .04, ya, z, b - .04, yb, z + 1, st ? 'gold' : M.trim, {noLine: true})); for (const x of [a + .04, b - .08]) s.push(box(x, ya, 2, x + .04, yb, top - 2, st ? 'gold' : M.trim, {noLine: true})); }      // a raised border round its panel
      if (st === 1) for (let x = a + .08; x < b - .02; x += .16) s.push(rod([x, (ya + yb)/2, .5], [x + .04, (ya + yb)/2, top - .5], 1.3, x*7 % 1 > .5 ? 'bark' : 'oak'));      // woven of living branches
      if (st === 2){ for (let x = a + .15; x < b; x += .3) for (const z of [4, top*.5, top - 5]) s.push(sph(x, (ya + yb)/2, z, .8, 'iron', {noLine: true})); s.push(box(a, ya - .01, 0, b, yb + .01, 4, 'snow', {noLine: true}), box(a + .1, ya - .005, top - 6, a + .4, yb + .005, top, 'lampglass', {noLine: true})); }      // rivets, drifted rime, a sheet of ice
      if (st === 3 || st === 7) for (let x = a + .12; x < b; x += .25) for (let z = 3; z < top - 1; z += 7) s.push(sph(x, (ya + yb)/2, z, .7, 'dark', {noLine: true}));      // rivets on the plates
      if (st === 3 && top > 12) s.push(box(a + .1, ya - .005, top*.3, b - .1, yb + .005, top*.3 + 1, 'ember', {noLine: true, noShadow: true}));      // the forge's glow through a seam
      if (st === 5){ s.push(rod([a + .1, (ya + yb)/2, 3], [b - .1, (ya + yb)/2, top - 3], .6, 'crimson', {noLine: true}), rod([a + .1, (ya + yb)/2, top - 3], [b - .1, (ya + yb)/2, 3], .6, 'crimson', {noLine: true})); }      // a cult's crossed sigil
      if (st === 6) for (let x = a + .2; x < b - .05; x += .2) s.push(box(x - .008, ya - .004, 1, x + .008, yb + .004, top - 1, 'dark', {noLine: true, noShadow: true})); });      // the planks' seams
    if (look === 'runes' || look === 'slab'){ const top = H*(1 - f); if (top > .6){ s.push(box(x0, Y0, 0, x1, Y1, top, M.door)); skin(x0, x1, top);
        if (look === 'runes' && top > H*.5){ const cnt = Math.max(4, n*3); faces((ya, yb) => { for (let i = 0; i < cnt; i++){ const x = x0 + (i + .5)*inner/cnt, on = Math.floor(i*GATE_STAGES/cnt) < lit, z = top - H*.42 + (i % 2)*2;
            s.push(box(x - .05, ya - (st === 1 ? .06 : .01), z, x + .05, yb + (st === 1 ? .06 : .01), z + 3.2, on ? M.glyph : M.trim, {noLine: on, noShadow: on})); } s.push(box(x0 + .02, ya - .005, top - H*.42 - 1.4, x1 - .02, yb + .005, top - H*.42 - .8, M.trim, {noLine: true}), box(x0 + .02, ya - .005, top - H*.42 + 6, x1 - .02, yb + .005, top - H*.42 + 6.6, M.trim, {noLine: true})); }); }
        if (look === 'slab' && top > 8) faces((ya, yb) => s.push(rod([mid - .05, (ya + yb)/2, 1], [mid + .12, (ya + yb)/2, top - 2], .5, 'black', {noLine: true}))); }      // a crack down the slab
      s.push(box(x0 - .02, Y0 - .02, 0, x1 + .02, Y1 + .02, .5, M.trim, {noLine: true})); }      // its slot in the floor
    else if (look === 'seal' || look === 'iron' || look === 'face'){ const half = (inner/2)*(1 - f*.86);      // the two leaves drawn back to the jambs
      for (const [a, b] of [[x0, x0 + half], [x1 - half, x1]]){ if (b - a < .02) continue; s.push(box(a, Y0, 0, b, Y1, H, M.door)); skin(a, b, H);
        if (look === 'iron') faces((ya, yb) => { for (const z of [6, H - 7]){ s.push(box(a, ya - .01, z, b, yb + .01, z + 2, 'iron')); for (let x = a + .1; x < b; x += .25) s.push(sph(x, (ya + yb)/2, z + 1, 1, 'iron', {noLine: true})); } }); }
      if (f < .02) faces((ya, yb, sg) => { const yy = (ya + yb)/2 + sg*.02;
        if (look === 'seal'){ const R = Math.min(.75, inner*.32); for (let i = 0; i < 8; i++){ const a = i/8*Math.PI*2, on = (i >> 1) < lit; s.push(sph(mid + Math.cos(a)*R, yy, H*.5 + Math.sin(a)*9, 1.6, on ? M.glyph : M.trim, {noLine: on, noShadow: on})); }
          for (let i = 0; i < 24; i++){ const a = i/24*Math.PI*2; s.push(sph(mid + Math.cos(a)*R*.72, yy, H*.5 + Math.sin(a)*6.5, .6, lit >= GATE_STAGES ? M.glyph : M.trim, {noLine: true})); }      // the ward's inner ring
          s.push(cyl(mid, yy, .07, H*.5 - 1.6, H*.5 + 1.6, lit >= GATE_STAGES ? M.glyph : 'gold', {noLine: true})); }
        else if (look === 'iron') for (const x of [mid - .14, mid + .14]) s.push(rod([x, yy, H*.48], [x, yy, H*.48 - 3.4], 1, 'iron'), sph(x, yy, H*.48 + .6, 1, 'iron'));      // ring pulls on their bosses
        else { const z = H*.55; s.push(box(mid - .62, ya - .05, z + 5, mid + .62, yb + .05, z + 7.5, M.door), box(mid - .1, ya - .06, z - 3, mid + .1, yb + .06, z + 5, M.door), box(mid - .42, ya - .03, z - 10, mid + .42, yb + .03, z - 6, 'black'));      // a brow, a nose, a mouth
          for (let k = 0; k < 5; k++) s.push(box(mid - .36 + k*.17, ya - .035, z - 7, mid - .3 + k*.17, yb + .035, z - 6, 'pale', {noLine: true}));      // its teeth
          for (const [x, k] of [[mid - .36, 2], [mid + .36, 4]]) s.push(box(x - .12, ya - .03, z + 1, x + .12, yb + .03, z + 4, lit >= k ? M.glyph : 'black', {noLine: lit >= k})); } });
      else s.push(box(mid - .02, Y0, 0, mid + .02, Y1, 1, M.trim, {noLine: true})); }      // the threshold where the leaves met
    else { const low = look === 'grate' ? H*.68 : H, z0 = Math.min(low - 1, rise*(low/H)), bar = M.door === 'gold' ? 'gold' : st === 1 ? 'bark' : st === 5 ? 'black' : 'iron';      // bars: raised from the bottom up into the lintel
      if (st === 1){ const top = low, span = top - z0, dx = span/30, g = look === 'grate' ? .34 : .42;      // the feyhall's: living roots woven corner to corner across the opening (bars), thorned branches in a lattice (a grate): seen through
        if (span > 2) for (let c = x0 - dx; c < x1 + dx; c += g) for (const sg of [1, -1]){ const ta = (x0 - c)/(sg*dx), tb = (x1 - c)/(sg*dx), t0 = Math.max(0, Math.min(ta, tb)), t1 = Math.min(1, Math.max(ta, tb)); if (t1 - t0 < .05) continue;
          const pt = t => [c + sg*dx*t, .5 + sg*.02, z0 + span*t]; s.push(rod(pt(t0), pt(t1), look === 'grate' ? 1.1 : 1.8, look === 'grate' ? 'char' : 'bark'));
          if (look === 'grate') for (let k = 1; k < 4; k++){ const [xm, , zm] = pt(t0 + (t1 - t0)*k/4); s.push(cone(xm, .5 + sg*.06, .012, .002, zm, zm + 1.6, 'pale', {noLine: true})); } }      // its thorns
        for (let x = x0 + .3; x < x1; x += .6) s.push(sph(x, .5, Math.min(top, z0 + 6 + (x*13 % 8)), 1.6, look === 'grate' ? 'crimson' : 'leaf', {noLine: true})); }      // a leaf, or a red berry among the thorns
      else for (let x = x0 + .12; x < x1; x += .2){ s.push(box(x - .03, .47, z0, x + .03, .53, low, bar)); if (st === 2 && z0 < 2) s.push(box(x - .045, .45, 0, x + .045, .55, 3 + (x*11 % 3), 'snow', {noLine: true})); if (look === 'bars' && z0 < 2) s.push(box(x - .03, .47, Math.max(0, z0 - 1.6), x + .03, .53, z0, 'steel', {noLine: true})); }      // their points shod with steel
      if (st !== 1) for (const z of look === 'grate' ? [low*.35, low*.7] : [H*.3, H*.62, H*.9]) if (z > z0) s.push(box(x0, .46, z, x1, .54, z + 1.6, bar));
      if (look === 'grate'){ s.push(box(x0, .44, low, x1, .56, low + 1.8, bar)); for (const x of [x0 + .1, x1 - .1]) s.push(box(x - .04, .4, 0, x + .04, .6, low + 1.8, M.frame)); if (f < .02) faces((ya, yb, sg) => s.push(box(mid - .11, sg < 0 ? ya - .06 : yb, low*.42, mid + .11, sg < 0 ? ya : yb + .06, low*.42 + 3.4, 'gold'), rod([mid - .07, sg < 0 ? ya - .04 : yb + .04, low*.42 + 3.4], [mid + .07, sg < 0 ? ya - .04 : yb + .04, low*.42 + 3.4], .6, 'iron'))); } }
    return {w: n, h: 1, solids: s, dims: {top: H}}; }
  const ids = []; for (let n = GATE_N[0]; n <= GATE_N[1]; n++){ MODELS['gate' + n] = (v, sd, c, pose) => gate(n, v, pose); ids.push('gate' + n); }
  return ids; }
