/* Twice the art: the camp zone's new 3D pieces (their data in src/world/more/camp.js). Each a solid of the props'
   ray-caster (view/propart.js), built facing +y, painted once and cached (one picture per prop and variant). Edges of
   anything natural or broken are ragged, never straight cut.
   The camps (the user, 15 Dec: "camps, ... this includes other guilds as well"): the Company's forward camps and the grand
   camp, its bivouacs on the road and the rival guilds' tents. A camp lasts while the Company works the region, kept by its
   supplies: it rests, mends and unloads there, and its staff carry the haul home, always under guard. So: the mess, the
   surgeon, the stores, the haul sorted and crated, the farrier, the field kitchen and the field smithy, the watch, the
   wagons drawn up, the earthworks dug; and the other guilds' tents in their own colours. Heights in px (a hero 25 px =
   175 cm, 1 px = 7 cm). A rival guild's cloth is drawn in 'red' and 'gold' only, so view/bannerart.js liveryCloth paints
   it in that guild's colours where it stands. */
import { placer } from '../../world/place.js';
import { frontOf } from '../../world/catalogue.js';
import { hashSeed } from '../../sim/rng.js';

/* ---- placing them (view only): the camps' own dressing calls campDress with its grid and what must stay open. */
/* the density knob: how many new pieces a camp takes, by kind of camp (the later density step, after WebGL, raises these;
   kept to a handful now so a frame costs what it did) */
export const CAMP_DRESS = {forwardIn: 2, forwardOut: 3, road: 2, rival: 3, grand: 2};
/* what each kind of camp draws from (a seed picks among them, so two camps differ) */
export const CAMP_POOL = {
  // inside the forward camp's fence: small pieces its folk use (the cook, the groom, the quartermaster, the guards)
  forwardIn: ['cx_tallyboard', 'cx_crateopen', 'cx_sackheap', 'cx_haulchest', 'cx_shieldstake', 'cx_bowrack', 'cx_waterbutt', 'cx_quern', 'cx_washtub', 'cx_saddlerack', 'cx_fodderbin',
    'cx_medchest', 'cx_harnesspost', 'cx_alarm', 'cx_shrine', 'cx_yokepails', 'cx_bedrolls', 'cx_spearstook', 'cx_chopblock', 'cx_cauldron', 'cx_tarpot', 'cx_lanternpole'],
  // just outside it: the camp's bigger works, the haul, the horse lines, the wash, the earthworks (the field kitchen, the
  // surgeon's tent and the stores tent are raised as the camp grows, sim/camps.js CAMP_STAGES, 24 Dec)
  forwardOut: ['cx_watchtower', 'cx_well', 'cx_dryline', 'cx_earthwork', 'cx_ditch', 'cx_palisade', 'cx_ovens', 'cx_haulsort', 'cx_farrier', 'cx_haynets',
    'cx_maptent', 'cx_haulcart', 'cx_laager', 'cx_firecircle', 'cx_archbutt', 'cx_latrine', 'cx_fieldsmithy', 'cx_messtent', 'cx_washplace', 'cx_armoury', 'cx_woodpile', 'cx_torchstake'],
  // a night's camp on the road: what such a camp leaves standing, at the clearing's edge
  road: ['cx_woodpile', 'cx_chopblock', 'cx_stump', 'cx_fallenlog', 'cx_cairn', 'cx_spoilheap', 'cx_waterbutt', 'cx_yokepails', 'cx_saddlerack', 'cx_tarpline', 'cx_dryline', 'cx_signpost'],
  // another guild's camp across the road, painted in its colours where it stands
  rival: ['cx_rivaltent', 'cx_rivalbanner', 'cx_rivalwagon', 'cx_rivalshields', 'cx_rivalchest', 'cx_rivalpavilion'],
  // the grand camp in a dungeon: one cell each, never splitting a room
  grand: ['cx_medchest', 'cx_crateopen', 'cx_sackheap', 'cx_shieldstake', 'cx_spearstook', 'cx_waterbutt', 'cx_tallyboard', 'cx_haulchest', 'cx_bedrolls', 'cx_torchstake', 'cx_cauldron']};
/* G: the grid {W, H, tiles, block, objs, road}. o: {seed, write (put into G itself, so its walkers go round them; else into
   copies, the sim's grid never touched), zones: [{pool, n, cell(x, y) true where it may stand, face [x, y], loose: only a solid thing round it counts}], keep: points
   kept clear with a cell round each, reach: points that must stay joined to reach[0] over open ground}. Each piece needs open
   ground all round it (a free side to use it from, never wedged against another) and is taken back out if it would cut a
   way. Returns the pieces placed ({type, v, x, y, w, h}). No random numbers: hashes of the seed. */
export const CAMP_RULES = {on: true};
export function campDress(G, o){
  const W = G.W, H = G.H, N = W*H, seed = o.seed >>> 0, block = o.write ? G.block : Uint8Array.from(G.block || new Uint8Array(N)), objs = o.write ? G.objs : [];
  const used = new Uint8Array(N); for (let i = 0; i < N; i++) if (block[i]) used[i] = 1;
  for (const q of G.objs || []) for (let y = q.y; y < q.y + (q.h || 1); y++) for (let x = q.x; x < q.x + (q.w || 1); x++) if (x >= 0 && y >= 0 && x < W && y < H) used[y*W + x] = 1;
  for (const p of G.props || []) { const x = Math.floor(p.x), y = Math.floor(p.y); if (x >= 0 && y >= 0 && x < W && y < H) used[y*W + x] = 1; }
  const keep = new Uint8Array(N); for (const [kx, ky] of o.keep || []) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const x = Math.floor(kx) + dx, y = Math.floor(ky) + dy; if (x >= 0 && y >= 0 && x < W && y < H) keep[y*W + x] = 1; }
  const open = i => G.tiles[i] === 1 && !block[i];
  const ringFree = (x, y, w, h, loose) => { for (let yy = y - 1; yy <= y + h; yy++) for (let xx = x - 1; xx <= x + w; xx++){ if (xx >= x && xx < x + w && yy >= y && yy < y + h) continue; if (xx < 0 || yy < 0 || xx >= W || yy >= H) return false; const i = yy*W + xx; if (!open(i) || !loose && used[i] && !(G.road && G.road[i])) return false; } return true; };      // (loose: a low thing beside it, grass or a bush, is no wall)
  let R = (o.reach || []).filter(p => p).map(([x, y]) => Math.floor(y)*W + Math.floor(x)).filter(i => i >= 0 && i < N); const RS = new Set(R);
  const flood = () => { const seen = new Uint8Array(N), q = [R[0]]; seen[R[0]] = 1;
    for (let k = 0; k < q.length; k++){ const i = q[k], x = i % W; for (const j of [x + 1 < W ? i + 1 : -1, x > 0 ? i - 1 : -1, i + W < N ? i + W : -1, i - W]){ if (j < 0 || seen[j] || !(open(j) || RS.has(j))) continue; seen[j] = 1; q.push(j); } }
    return seen; };
  if (R.length > 1){ const s0 = flood(); R = R.filter(i => s0[i]); }      // (only what is reached now must stay reached: a spot out in the trees never was)
  const joined = () => { if (R.length < 2) return true; const seen = flood(); return R.every(i => seen[i]); };
  /* (place5) the open-world atlas's rules (zone 'world'): a camp's new pieces go only where their rows allow, the camp's
     own pieces already standing known to the rules (who stands where, which way a seat faces) */
  const own = new Map(), ownFace = new Map(); if (CAMP_RULES.on){ for (const q of G.objs || []) for (let y = q.y; y < q.y + (q.h || 1); y++) for (let x = q.x; x < q.x + (q.w || 1); x++) if (x >= 0 && y >= 0 && x < W && y < H){ own.set(y*W + x, q.type); const f = frontOf(q.type, q.v | 0); if (f != null) ownFace.set(y*W + x, f); }
    for (const p of G.props || []){ const x = Math.floor(p.x), y = Math.floor(p.y); if (x >= 0 && y >= 0 && x < W && y < H) own.set(y*W + x, p.type); } }
  const P = placer({W, H, tiles: G.tiles, block, used, objs, road: G.road, view: 'camp', open: i => G.tiles[i] === 1 && !keep[i], zone: CAMP_RULES.on ? 'world' : null, own, ownFace});
  const out = [], ghosts = [];
  // no open ground left for a piece the camp raises: the hands clear the nearest bit of brush and scrub for it
  const wild = new Map(); if (o.write) for (const p of G.props || []) if (/^f_/.test(p.type) && p.type !== 'f_sacks'){ const i = Math.floor(p.y)*W + Math.floor(p.x); wild.set(i, (wild.get(i) || []).concat(p)); }
  const felled = (Z, sd, zi, cells) => { const type = Z.pool[0], look = hashSeed('cxlook', sd, type) % 4;
    for (const [x, y] of cells){ const cut = []; for (let yy = y - 1; yy <= y + 3; yy++) for (let xx = x - 1; xx <= x + 3; xx++){ const i = yy*W + xx; if (xx > 0 && yy > 0 && xx < W - 1 && yy < H - 1 && wild.has(i)) cut.push([i, used[i], block[i], own.get(i)]); }
      for (const [i] of cut){ used[i] = 0; block[i] = 0; own.delete(i); }
      const it = P.put(type, x, y, look, Z.face ? {face: Z.face} : {}), w = it && (it.w || 1), h = it && (it.h || 1);
      const ok = it && ringFree(it.x, it.y, w, h, Z.loose) && Z.cell(it.x + w - 1, it.y + h - 1) && joined();
      if (!ok && it) P.undo(it);
      const gone = i => { const X = i % W, Y = (i - X)/W; return ok && X >= it.x - 1 && X <= it.x + w && Y >= it.y - 1 && Y <= it.y + h; };
      for (const [i, u, b, t] of cut) if (!gone(i)){ used[i] = u; block[i] = b; if (t != null) own.set(i, t); }
      if (!ok) continue;
      const out_ = new Set(cut.filter(q => gone(q[0])).flatMap(q => wild.get(q[0]))); for (let k = G.props.length - 1; k >= 0; k--) if (out_.has(G.props[k])) G.props.splice(k, 1);
      it.site = Z.site; if (Z.swap) it.swap = Z.swap; (Z.ghost || Z.swap ? ghosts : out).push(it); return true; } };
  (o.zones || []).forEach((Z, zi) => { if (!Z.n || !Z.pool || !Z.pool.length) return;
    const cells = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (Z.cell(x, y)) cells.push([x, y, hashSeed('cxcell', seed, zi, x, y) >>> 0]);
    const far = c => { const dx = c[0] + 1 - Z.near[0], dy = c[1] + 1 - Z.near[1]; return Math.hypot(dx, dy) + (Math.abs(dx - dy) > 11 ? 99 : 0); };      // (near: as close to it as it fits, and first within a phone's width of it on the screen)
    cells.sort(Z.near ? (a, b) => far(a) - far(b) || a[2] - b[2] : (a, b) => a[2] - b[2]);
    const pool = Z.pool.slice().sort((a, b) => (hashSeed('cxpick', seed, zi, a) >>> 0) - (hashSeed('cxpick', seed, zi, b) >>> 0));      // this camp's own order of the pool
    let got = 0; const parts = Z.near ? [cells.filter(c => far(c) < 99), cells.filter(c => far(c) >= 99)] : [cells];
    for (const cells of parts){
    for (const type of pool){ if (got >= Z.n) break; const look = hashSeed('cxlook', seed, type) % 4;
      for (const [x, y] of cells){ const it = P.put(type, x, y, look, Z.face ? {face: Z.face} : {}); if (!it) continue;
        if (!ringFree(it.x, it.y, it.w || 1, it.h || 1, Z.loose) || !Z.cell(it.x + (it.w || 1) - 1, it.y + (it.h || 1) - 1) || !joined()){ P.undo(it); continue; }      // (wedged, out of its zone, or cutting a way: taken back out)
        (Z.ghost || Z.swap ? ghosts : out).push(it); if (Z.site) it.site = Z.site; if (Z.swap) it.swap = Z.swap; got++; break; } }
    if (!got && Z.site && felled(Z, seed, zi, cells)) got++; } });
  // its ground kept while the rest was placed, nothing standing on it yet, or the timber it is being raised from: a growing
  // camp never shifts what already stands
  for (const it of ghosts){ P.undo(it); if (!it.swap) continue; let s = null; for (let y = it.y; y < it.y + (it.h || 1) && !s; y++) for (let x = it.x; x < it.x + (it.w || 1) && !s; x++) s = P.put(it.swap, x, y, 0, {});
    if (s) out.push(Object.assign(s, {site: it.site})); }
  return out; }

export function campModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, pent, obox, wedge, gore, R5, hh, K} = P;
  Object.assign(MAT, {
    cx_tarp: {r: R5('#b4a07a', '#9a8662', '#7e6c4c', '#62523a', '#423628'), tex: 'weave'},      // oiled, weathered canvas
    cx_mud: {r: R5('#9a7e5a', '#7e6446', '#654e36', '#4c3a28', '#30241a'), tex: 'soil'},       // fresh-dug wet earth
    cx_wattle: {r: R5('#b89a68', '#9c7e50', '#80643e', '#624a2e', '#40301e'), tex: 'bands'},   // woven hurdles
    cx_linen: {r: R5('#f4f0e6', '#e4ddcc', '#cbc2ac', '#a89e88', '#7c7464')},                  // a surgeon's linen
    cx_stain: {r: R5('#c88a7a', '#a8645a', '#844440', '#5e2c2c', '#3c1a1a')}                   // old blood on the linen
  });
  const NL = {noLine: true}, NN = {noLine: true, noShadow: true};
  /* ---- the toolkit: parts, never noise */
  const post = (x, y, h, m, r) => rod([x, y, 0], [x, y, h], r || .9, m || 'oak');
  const guy = (s, x, y, z, ex, ey) => s.push(rod([x, y, z], [ex, ey, 0], .3, 'rope', NL), box(ex - .025, ey - .025, 0, ex + .025, ey + .025, 2.4, 'oak', NL));
  const crate = (s, x, y, z, a, b, c, m) => { s.push(box(x, y, z, x + a, y + b, z + c, m || 'wood'));
    s.push(box(x - .01, y - .01, z + c*.15, x + a + .01, y + b + .01, z + c*.15 + .7, 'oak', NN), box(x - .01, y - .01, z + c*.8, x + a + .01, y + b + .01, z + c*.8 + .7, 'oak', NN)); };
  const barrel = (s, x, y, z, r, h, m) => { s.push(cyl(x, y, r, z, z + h, m || 'oak'), cyl(x, y, r*1.06, z + h*.18, z + h*.18 + 1, 'iron', NL), cyl(x, y, r*1.06, z + h*.78, z + h*.78 + 1, 'iron', NL), cyl(x, y, r*.9, z + h, z + h + .3, 'wood', NL)); };
  const sack = (s, x, y, z, r, m) => s.push(ell(x, y, z + r*9, r, r*.85, r*10, m || 'sackcloth'), ell(x, y, z + r*19, r*.35, r*.3, r*2.2, m || 'sackcloth', NL));
  const stake = (s, x, y, h, lx, ly, m) => { const tx = x + (lx || 0), ty = y + (ly || 0); s.push(rod([x, y, 0], [tx, ty, h - 3], .9, m || 'bark'), cone(tx, ty, .045, 0, h - 3, h, m || 'newwood', NL)); };
  const trestle = (s, x0, y0, x1, y1, h, m) => { s.push(box(x0, y0, h - 1.2, x1, y1, h, m || 'wood'));
    for (const x of [x0 + .1, x1 - .1]){ s.push(rod([x, y0 + .08, 0], [x, (y0 + y1)/2, h - 1.2], .55, 'oak', NL), rod([x, y1 - .08, 0], [x, (y0 + y1)/2, h - 1.2], .55, 'oak', NL)); } };
  const bench = (s, x0, y0, x1, y1, h, m) => { s.push(box(x0, y0, h - 1, x1, y1, h, m || 'wood')); for (const x of [x0 + .08, x1 - .16]) s.push(box(x, y0 + .02, 0, x + .08, y1 - .02, h - 1, 'oak', NL)); };
  /* a wheel standing in the plane across ax at (x, y), its hub at z r high */
  const wheel = (s, x, y, r, ax) => { const u = ax === 'x' ? [1, 0] : [0, 1], n = ax === 'x' ? [0, 1] : [1, 0], H = r*K, pt = a => [x + u[0]*Math.cos(a)*r, y + u[1]*Math.cos(a)*r, H + Math.sin(a)*H];
    for (let k = 0; k < 10; k++){ const a = k/10*Math.PI*2; s.push(rod(pt(a), pt(a + Math.PI/5), 1, 'oak', k ? NL : {})); if (k % 2 === 0) s.push(rod([x, y, H], pt(a), .45, 'oak', NL)); }
    s.push(rod([x - n[0]*.06, y - n[1]*.06, H], [x + n[0]*.06, y + n[1]*.06, H], 1.3, 'iron', NL)); };
  /* an open fly on poles: a ridged sheet over x0..x1, y0..y1 (ridge along ax), eaves at Hw and the ridge at Hr, the poles and the guys */
  const fly = (s, x0, y0, x1, y1, Hw, Hr, ax, m, o) => { o = o || {}; s.push(gable(x0, y0, x1, y1, Hw, Hr, ax, m));
    const xs = [x0 + .08, x1 - .08], ys = [y0 + .08, y1 - .08]; for (const x of xs) for (const y of ys) s.push(rod([x, y, 0], [x, y, Hw + .5], .8, 'oak'));
    if (ax === 'x'){ for (const x of xs) s.push(rod([x, (y0 + y1)/2, 0], [x, (y0 + y1)/2, Hr + 2], .9, 'oak')); guy(s, x0 + .08, (y0 + y1)/2, Hr, x0 - .4, (y0 + y1)/2); guy(s, x1 - .08, (y0 + y1)/2, Hr, x1 + .4, (y0 + y1)/2); }
    else { for (const y of ys) s.push(rod([(x0 + x1)/2, y, 0], [(x0 + x1)/2, y, Hr + 2], .9, 'oak')); guy(s, (x0 + x1)/2, y0 + .08, Hr, (x0 + x1)/2, y0 - .4); guy(s, (x0 + x1)/2, y1 - .08, Hr, (x0 + x1)/2, y1 + .4); }
    if (o.hem) for (let k = 0; k < o.hem; k++){ const t = (k + .5)/o.hem; if (ax === 'x') for (const y of [y0, y1]) s.push(sph(x0 + (x1 - x0)*t, y, Hw - 1.2, 1.4, k % 2 ? o.hemM || 'gold' : m, NL)); else for (const x of [x0, x1]) s.push(sph(x, y0 + (y1 - y0)*t, Hw - 1.2, 1.4, k % 2 ? o.hemM || 'gold' : m, NL)); } };
  /* logs crossed under a fire, and the fire on them (a ring of rough stones round it when ring) */
  const fire = (s, x, y, r, ring, seed) => { if (ring) for (let k = 0; k < 9; k++){ const a = k/9*Math.PI*2 + hh(seed, k, 1), rr = r + .08*hh(seed, k, 2); s.push(ell(x + Math.cos(a)*rr, y + Math.sin(a)*rr, 1, .1 + .04*hh(seed, k, 3), .09, 1.6 + hh(seed, k, 4), 'rstone', NL)); }
    s.push(rod([x - r*.7, y - r*.3, 1], [x + r*.7, y + r*.3, 1.4], 1, 'char', NL), rod([x - r*.4, y + r*.6, 1], [x + r*.4, y - r*.6, 1.6], 1, 'char', NL), ell(x, y, .6, r*.6, r*.55, .8, 'ember', NN), cone(x, y, r*.45, 0, 1.4, 8, 'fire', NN)); };
  /* a ragged heap of earth (or stone): overlapping lumps along its long side, never one clean block */
  const heap = (s, x0, y0, x1, y1, h, m, seed, n) => { n = n || 7; const wide = x1 - x0 >= y1 - y0;
    for (let k = 0; k < n; k++){ const t = (k + .5)/n, x = wide ? x0 + (x1 - x0)*t : (x0 + x1)/2 + (hh(seed, k, 5) - .5)*(x1 - x0)*.3, y = wide ? (y0 + y1)/2 + (hh(seed, k, 6) - .5)*(y1 - y0)*.3 : y0 + (y1 - y0)*t;
      const rx = wide ? (x1 - x0)/n*(.8 + hh(seed, k, 7)*.5) : (x1 - x0)/2*(.75 + hh(seed, k, 7)*.3), ry = wide ? (y1 - y0)/2*(.75 + hh(seed, k, 8)*.3) : (y1 - y0)/n*(.8 + hh(seed, k, 8)*.5);
      s.push(ell(x, y, 0, Math.max(.12, rx), Math.max(.12, ry), h*(.6 + .55*hh(seed, k, 9)), m, k ? NL : {})); } };
  const stones = (s, x, y, r, n, m, seed, z) => { for (let k = 0; k < n; k++){ const a = hh(seed, k, 11)*6.283, rr = r*Math.sqrt(hh(seed, k, 12)); s.push(ell(x + Math.cos(a)*rr, y + Math.sin(a)*rr, (z || 0) + 1, .07 + .08*hh(seed, k, 13), .06 + .07*hh(seed, k, 14), 1.4 + 1.6*hh(seed, k, 15), m || 'rstone', NL)); } };
  const A = 'red', B = 'gold';      // a rival guild's livery (recoloured where placed: view/bannerart.js liveryCloth)

  /* ============ the mess, the surgeon, the stores, the haul ============ */
  // the mess tent (4x3): a long fly on six poles over two trestle tables and their benches, a cask on its stand, the
  // cook's serving board at the back, bowls and a loaf on the boards, a lantern from the ridge
  MODELS.cx_messtent = (lk) => { const s = [], m = ['cx_tarp', 'canvas', 'green', 'ochre'][lk % 4];
    fly(s, .1, .15, 3.9, 2.85, 20, 34, 'x', m, {hem: 14, hemM: 'cream'}); s.push(rod([2, 1.5, 0], [2, 1.5, 36], .9, 'oak'));
    for (const y of [.75, 1.95]){ trestle(s, .5, y - .24, 3.5, y + .24, 11, 'hx_weathered'); bench(s, .55, y - .52, 3.45, y - .36, 6, 'oak'); bench(s, .55, y + .36, 3.45, y + .52, 6, 'oak');
      for (const [x, k] of [[.8, 0], [1.4, 1], [2.6, 0], [3.2, 1]]) s.push(ell(x, y + (k ? .08 : -.08), 11.8, .09, .07, .9, 'wood', NL)); }
    s.push(ell(2, .72, 12.4, .17, .09, 1.5, 'bread'), cyl(1.1, 1.95, .06, 10.8, 14, 'clay'), cyl(2.9, .75, .06, 10.8, 13.6, 'clay'));
    s.push(box(3.5, 2.3, 0, 3.88, 2.76, 4, 'oak')); barrel(s, 3.69, 2.53, 4, .2, 8, 'oak');
    s.push(box(.15, 2.45, 0, .5, 2.8, 9, 'wood')); crate(s, .17, 2.47, 9, .31, .3, 3);
    s.push(rod([2, 1.5, 33], [2, 1.5, 27], .3, 'iron', NL), box(1.94, 1.44, 23, 2.06, 1.56, 27, 'brass'));
    return {w: 4, h: 3, solids: s}; };
  // the surgeon's tent (3x3): a walled tent with its front rolled up into an awning over two cots, a blanket and a pillow
  // each, a basin on a stand, the linen hung to dry along the wall, the surgeon's chest open
  MODELS.cx_surgeontent = (lk) => { const s = [], m = ['canvas', 'cx_linen', 'cx_tarp', 'cream'][lk % 4], Hw = 16, Hr = 34;
    s.push(box(.12, .15, 0, 2.88, .4, Hw, m), box(.12, .15, 0, .36, 2.3, Hw, m), box(2.64, .15, 0, 2.88, 2.3, Hw, m), box(.1, .13, 0, 2.9, 2.32, 1.4, 'cx_mud', NN));
    s.push(gable(.02, .05, 2.98, 2.42, Hw - 1, Hr, 'y', m), pent(.3, 2.3, 2.7, 2.98, Hw - 1, 12, 'y', m));
    for (const x of [.35, 2.65]) s.push(rod([x, 2.92, 0], [x, 2.92, 12], .8, 'oak')); s.push(rod([1.5, .05, 0], [1.5, .05, Hr + 2], .9, 'oak'));
    guy(s, 1.5, .05, Hr + 1, 1.5, -.35); guy(s, .35, 2.92, 11, .1, 3.0); guy(s, 2.65, 2.92, 11, 2.9, 3.0);
    for (const x of [.55, 1.75]){ s.push(box(x, .55, 4.4, x + .72, 2.05, 5.4, 'cx_linen'));
      for (const [px, py] of [[.04, .58], [.62, .58], [.04, 1.96], [.62, 1.96]]) s.push(box(x + px, py, 0, x + px + .06, py + .06, 4.4, 'wood', NL));
      s.push(box(x + .02, 1.05, 5.4, x + .7, 2.02, 6.6, x < 1 ? 'blue' : 'green'), ell(x + .36, .78, 6.2, .22, .14, 1.2, 'cx_linen', NL), ell(x + .45, 1.5, 6.7, .1, .14, .3, 'cx_stain', NN)); }
    s.push(cyl(2.4, 2.55, .05, 0, 9, 'wood'), cyl(2.4, 2.55, .22, 9, 10.4, 'brass'), cyl(2.4, 2.55, .17, 10.2, 10.5, 'water', NL));
    s.push(box(.45, 2.35, 0, 1.05, 2.75, 4, 'oak'), box(.5, 2.4, 4, 1, 2.7, 4.6, 'cx_linen', NL)); for (let k = 0; k < 4; k++) s.push(cyl(.58 + k*.13, 2.55, .04, 4.6, 6.4, k % 2 ? 'lampglass' : 'green', NL));
    s.push(rod([2.6, .45, 13], [2.6, 2.2, 13], .25, 'rope', NL)); for (const y of [.8, 1.4]) s.push(box(2.57, y - .2, 7, 2.63, y + .2, 13, 'cx_linen', NL));
    return {w: 3, h: 3, solids: s}; };
  // the quartermaster's stores under a fly (3x2): crates, casks and sacks in stacks, a tally board on a post, a lantern
  MODELS.cx_qmstores = (lk) => { const s = [], m = ['cx_tarp', 'canvas', 'ochre', 'tarcloth'][lk % 4];
    fly(s, .05, .1, 2.95, 1.9, 19, 27, 'x', m);
    crate(s, .2, .2, 0, .55, .5, 6); crate(s, .25, .25, 6, .45, .42, 5); crate(s, .82, .2, 0, .5, .48, 6, 'newwood'); barrel(s, 1.65, .45, 0, .24, 9); barrel(s, 2.2, .45, 0, .24, 9); barrel(s, 1.92, .5, 9, .22, 8, 'wood');
    s.push(box(2.55, .9, 0, 2.85, 1.7, 1.4, 'oak', NL)); for (let k = 0; k < 3; k++) s.push(rod([2.58, 1.0 + k*.27, 2.8], [2.84, 1.02 + k*.27, 2.8], 2.6, 'oak'));      // casks on their side on a chock
    sack(s, .4, 1.1, 0, .2); sack(s, .7, 1.25, 0, .19, 'burlap'); sack(s, .55, 1.15, 3.6, .17); s.push(rod([1.3, 1.3, 0], [1.3, 1.3, 14], .8, 'oak'), box(1.18, 1.34, 8, 1.42, 1.4, 13, 'wood'));
    for (let k = 0; k < 4; k++) s.push(box(1.21, 1.4, 8.8 + k*1, 1.21 + .08 + .1*hh(lk, k, 3), 1.41, 9.2 + k*1, 'soot', NN));
    s.push(rod([1.5, 1, 26], [1.5, 1, 21], .3, 'iron', NL), box(1.45, .95, 17, 1.55, 1.05, 21, 'brass'));
    return {w: 3, h: 2, solids: s}; };
  // the haul being sorted and crated (3x2): a trestle heaped with the take (a helm, a breastplate, coin in a tray, a bundle
  // of swords), crates open on either side packed with straw, a lid leant by, a tally slate on a box
  MODELS.cx_haulsort = (lk) => { const s = [], sd = 31 + lk;
    trestle(s, .7, .55, 2.3, 1.35, 11, 'newwood');
    s.push(ell(1.05, .9, 13.4, .2, .18, 2.6, 'steel'), box(.92, .85, 11, 1.18, .95, 12, 'steel', NL));
    s.push(ell(1.6, 1.05, 12, .28, .2, 1.4, 'iron'), rod([1.45, .72, 12], [2.15, .82, 12], .6, 'steel', NL), rod([1.47, .78, 12.6], [2.17, .7, 12.6], .6, 'steel', NL), box(2.12, .64, 11.8, 2.2, .9, 12.8, 'brass', NL));
    s.push(box(1.85, 1.0, 11, 2.2, 1.28, 11.7, 'wood', NL)); for (let k = 0; k < 6; k++) s.push(cyl(1.92 + (k % 3)*.1, 1.08 + (k/3 | 0)*.1, .045, 11.7, 12.2 + hh(sd, k, 1), 'gold', NL));
    for (const x of [.08, 2.42]){ crate(s, x, .4, 0, .5, .62, 7, x < 1 ? 'wood' : 'newwood'); s.push(box(x + .05, .45, 5.6, x + .45, .97, 7.2, 'straw', NL)); }
    s.push(ell(.33, .7, 8, .12, .1, 1.6, 'steel', NL), rod([2.55, .55, 7], [2.75, .85, 10], .7, 'oak', NL));
    s.push(obox([.4, 1.55, 3], [1, 0, 0], [0, .6, .8], [0, -.8, .6], .25*K, 3, .3, 'newwood'));
    sack(s, 2.7, 1.6, 0, .17, 'burlap'); s.push(box(1.2, 1.5, 0, 1.6, 1.8, 3.2, 'wood'), box(1.26, 1.55, 3.2, 1.54, 1.75, 3.6, 'slate', NL));
    return {w: 3, h: 2, solids: s}; };
  // the haul on the road home (3x2): a two-wheeled carrier's cart under a lashed sheet, crates and a chest on it, and the
  // escort's spear and shield propped at its tail: carriers are always guarded
  MODELS.cx_haulcart = (lk) => { const s = [], m = ['tarcloth', 'cx_tarp', 'canvas', 'green'][lk % 4];
    s.push(box(.3, .35, 6, 2.35, 1.65, 7.4, 'wood'), box(.3, .3, 7.4, 2.35, .38, 10, 'oak'), box(.3, 1.62, 7.4, 2.35, 1.7, 10, 'oak'));
    wheel(s, 1.3, .2, .3, 'x'); wheel(s, 1.3, 1.8, .3, 'x');
    s.push(rod([.3, .7, 7], [0, .7, 5.4], .9, 'oak'), rod([.3, 1.3, 7], [0, 1.3, 5.4], .9, 'oak'), rod([.02, .6, 5.4], [.02, 1.4, 5.4], .6, 'oak', NL), box(-.0, .62, 0, .08, .7, 5.4, 'oak', NL));      // the shafts, let down on a prop
    crate(s, .5, .45, 7.4, .7, .6, 5); crate(s, 1.3, .5, 7.4, .6, .55, 6, 'newwood'); s.push(box(.55, 1.05, 7.4, 1.6, 1.55, 11.5, 'oak'), box(.55, 1.05, 11.5, 1.6, 1.55, 12.4, 'iron', NL));
    s.push(ell(1.2, 1, 11.5, .95, .62, 4.6, m, {cut: [box(-1, -1, -20, 4, 4, 11.5, 'oak')]})); for (const x of [.7, 1.6]) s.push(rod([x, .32, 9], [x, 1.68, 9], .3, 'rope', NL));
    s.push(rod([2.6, .5, 0], [2.45, .62, 30], .6, 'oak'), cone(2.45, .62, .05, 0, 30, 33, 'steel', NL), ell(2.6, 1.15, 7, .05, .36, 6.5, 'red'), ell(2.62, 1.15, 7, .03, .1, 1.4, 'brass', NL));
    return {w: 3, h: 2, solids: s}; };

  /* ============ the wagons drawn up, the farrier, the horse lines ============ */
  // a wagon (L by W cells) with its tilt up, along x or along y
  const wagon = (s, x0, y0, along, m) => { const L = 2.1, W = .9, bx = along ? [x0, y0, x0 + L, y0 + W] : [x0, y0, x0 + W, y0 + L];
    s.push(box(bx[0], bx[1], 6, bx[2], bx[3], 7.4, 'wood'), box(bx[0] + .04, bx[1] + .04, 7.4, bx[2] - .04, bx[3] - .04, 9.6, 'oak'));
    if (along){ for (const x of [x0 + .4, x0 + L - .4]) for (const y of [y0 - .02, y0 + W + .02]) wheel(s, x, y, .26, 'x');
      s.push(box(x0 + .1, y0 + .04, 9.6, x0 + L - .1, y0 + W - .04, 13, m), ell(x0 + L/2, y0 + W/2, 13, L/2 - .1, W/2 - .04, 8, m, {cut: [box(-9, -9, -20, 9, 9, 13, 'oak')]})); }
    else { for (const y of [y0 + .4, y0 + L - .4]) for (const x of [x0 - .02, x0 + W + .02]) wheel(s, x, y, .26, 'y');
      s.push(box(x0 + .04, y0 + .1, 9.6, x0 + W - .04, y0 + L - .1, 13, m), ell(x0 + W/2, y0 + L/2, 13, W/2 - .04, L/2 - .1, 8, m, {cut: [box(-9, -9, -20, 9, 9, 13, 'oak')]})); } };
  // a wagon laager's corner (4x3): two wagons chained wheel to wheel in an L, their tilts up, the gap filled with a hurdle
  // and a cask, the ox-yoke hung on a pole, hay for the beasts
  MODELS.cx_laager = (lk) => { const s = [], m = ['canvas', 'cx_tarp', 'cream', 'ochre'][lk % 4];
    wagon(s, .2, .15, true, m); wagon(s, 2.85, .4, false, m);
    s.push(rod([2.3, .55, 4.6], [2.85, .8, 4.6], .5, 'iron', NL), rod([2.3, .6, 3.8], [2.85, .85, 3.8], .5, 'iron', NL));
    s.push(box(2.38, 1.15, 0, 2.48, 2.2, 9, 'cx_wattle')); barrel(s, 2.05, 1.6, 0, .25, 9);
    s.push(rod([.5, 1.6, 0], [.6, 2.3, 14], .8, 'oak'), rod([.2, 2.2, 13], [1.2, 2.35, 12.5], 1.1, 'oak'), rod([.4, 2.25, 13], [.4, 2.3, 9], .4, 'rope', NL), rod([1, 2.33, 12.6], [1, 2.38, 9], .4, 'rope', NL));
    s.push(cyl(1.6, 2.5, .3, 0, 1.4, 'hay', NL), ell(1.6, 2.5, 2.6, .32, .28, 2.4, 'hay'));
    return {w: 4, h: 3, solids: s}; };
  // the farrier's lines (4x1): a long horse rail on stout posts, hay nets hung along it, a water trough under it, the
  // farrier's shoeing box with its tools, a few shoes on a nail
  MODELS.cx_farrier = (lk) => { const s = [];
    for (const x of [.15, 1.4, 2.6, 3.85]) s.push(post(x, .45, 15, 'oak', 1.4));
    s.push(rod([.05, .45, 13.5], [3.95, .45, 13.5], 1.1, 'wood'), rod([.05, .45, 8], [3.95, .45, 8], .8, 'wood'));
    for (const x of [.8, 2, 3.2]) s.push(ell(x, .32, 10, .2, .14, 3.4, 'hay'), rod([x, .38, 13.5], [x, .3, 13], .3, 'rope', NL));
    s.push(box(.4, .65, 0, 3.6, .95, 4, 'oak'), box(.46, .7, 3.4, 3.54, .9, 3.8, 'water', NL));
    s.push(box(1.85, .05, 0, 2.35, .3, 4.2, 'wood'), rod([1.9, .18, 4.2], [2.3, .18, 4.2], .5, 'oak', NL), rod([1.95, .12, 4], [2.1, .2, 6.5], .4, 'iron', NL), rod([2.15, .1, 4], [2.25, .14, 6], .5, 'oak', NL));
    for (let k = 0; k < 3; k++) s.push(ell(3.85, .3, 10 - k*1.6, .06, .02, .7, 'iron', NL));
    return {w: 4, h: 1, solids: s}; };
  // hay and water for the horse lines (2x1): a rick of hay on pallets, a pitchfork in it, a trough, a bucket
  MODELS.cx_haynets = (lk) => { const s = [], sd = 41 + lk;
    s.push(box(.1, .15, 0, 1.0, .85, 1, 'oak', NL)); for (let k = 0; k < 5; k++) s.push(ell(.55 + (hh(sd, k, 1) - .5)*.3, .5 + (hh(sd, k, 2) - .5)*.2, 3 + k*2.2, .42 - k*.05, .34 - k*.04, 2.8, 'hay', k ? NL : {}));
    s.push(rod([.8, .4, 4], [1.05, .3, 18], .5, 'oak', NL), rod([1.05, .3, 18], [1.1, .26, 20], .4, 'iron', NL));
    s.push(box(1.15, .2, 0, 1.9, .8, 3.6, 'oak'), box(1.2, .25, 3, 1.85, .75, 3.3, 'water', NL), cyl(1.75, .9, .1, 0, 2.4, 'wood', NL));
    return {w: 2, h: 1, solids: s}; };

  /* ============ the field kitchen, the ovens, the wash ============ */
  // the field kitchen (3x2): a fire trench under a long spit on forked posts with a joint on it, two cauldrons on their
  // tripods, the cook's chopping block with its cleaver, a stack of bowls, a water butt
  MODELS.cx_fieldkitchen = (lk) => { const s = [], sd = 51 + lk;
    s.push(box(.35, .55, 0, 1.65, .95, .6, 'soot', NL)); for (let k = 0; k < 6; k++) s.push(ell(.4 + k*.25, .52 + .46*(k % 2), 1, .12, .08, 1.2 + hh(sd, k, 1), 'rstone', NL));
    s.push(ell(1, .75, .8, .55, .16, .8, 'ember', NN)); for (const x of [.6, 1.0, 1.4]) s.push(cone(x, .75, .14, 0, 1, 5.5 + hh(sd, x*10, 2)*2, 'fire', NN));
    for (const x of [.25, 1.75]) s.push(rod([x, .75, 0], [x, .75, 9], .9, 'oak'), rod([x, .75, 8], [x - .08, .7, 10], .5, 'oak', NL), rod([x, .75, 8], [x + .08, .8, 10], .5, 'oak', NL));
    s.push(rod([.15, .75, 9], [1.95, .75, 9], .45, 'iron'), ell(1, .75, 9, .3, .14, 2.2, 'bread'), rod([1.95, .75, 9], [2.05, .75, 7.6], .4, 'iron', NL));
    for (const [x, y] of [[2.4, .5], [2.4, 1.4]]){ for (let k = 0; k < 3; k++){ const a = k/3*6.283; s.push(rod([x + Math.cos(a)*.28, y + Math.sin(a)*.28, 0], [x, y, 11], .5, 'iron', NL)); }
      s.push(ell(x, y, 5.2, .22, .2, 3, 'soot'), cyl(x, y, .19, 7, 7.6, 'soot', NL), ell(x, y, 7.4, .16, .14, .3, 'cx_mud', NN), rod([x, y, 11], [x, y, 8], .3, 'iron', NL), ell(x, y, 1, .14, .12, .9, 'ember', NN), cone(x, y, .1, 0, 1, 3.2, 'fire', NN)); }
    s.push(cyl(.5, 1.5, .24, 0, 5.4, 'bark'), cyl(.5, 1.5, .22, 5.4, 5.8, 'newwood', NL), rod([.42, 1.52, 5.8], [.66, 1.42, 7.6], .5, 'steel', NL));
    for (let k = 0; k < 4; k++) s.push(cyl(1.05, 1.5, .1 - k*.004, k*.9, k*.9 + .8, 'wood', NL));
    barrel(s, 1.55, 1.55, 0, .2, 8, 'oak');
    return {w: 3, h: 2, solids: s}; };
  // a field oven (2x2): a clay dome on a stone base, its mouth glowing, the peel leant on it, the wood stacked by it
  MODELS.cx_ovens = (lk) => { const s = [], sd = 61 + lk;
    s.push(box(.15, .15, 0, 1.6, 1.6, 4, 'rstone')); for (let k = 0; k < 6; k++) s.push(ell(.15 + k*.29, 1.62, 2, .14, .06, 2 + hh(sd, k, 1), 'rstone', NL));
    s.push(ell(.88, .88, 4, .68, .68, 12, 'clay'), cyl(.88, .88, .12, 13, 18, 'clay'), box(.66, 1.45, 4, 1.1, 1.6, 9, 'soot', NL), box(.72, 1.5, 4, 1.04, 1.62, 7, 'ember', NN));
    s.push(rod([1.25, 1.75, 0], [1.05, 1.5, 17], .5, 'oak', NL), box(1.0, 1.42, 16, 1.14, 1.56, 18, 'wood', NL));
    for (let k = 0; k < 6; k++) s.push(rod([1.7, .2 + k*.16, 1 + (k % 2)*2], [1.95, .22 + k*.16, 1 + (k % 2)*2], 1, k % 3 ? 'bark' : 'newwood', NL));
    for (let k = 0; k < 4; k++) s.push(rod([1.7, .3 + k*.2, 4.4], [1.95, .3 + k*.2, 4.4], 1, 'bark', NL));
    return {w: 2, h: 2, solids: s}; };
  // the wash place (2x1): a long trough on trestles, a basin, a washboard, a bucket
  MODELS.cx_washplace = (lk) => { const s = [];
    for (const x of [.2, 1.8]) s.push(rod([x, .25, 0], [x, .5, 8], .6, 'oak', NL), rod([x, .75, 0], [x, .5, 8], .6, 'oak', NL));
    s.push(box(.1, .25, 7, 1.9, .75, 10.5, 'wood'), box(.16, .3, 9.6, 1.84, .7, 10, 'water', NL), cyl(.6, .5, .17, 10.5, 11.6, 'brass'), obox([1.3, .52, 12], [1, 0, 0], [0, .5, .866], [0, -.866, .5], .2*K, .28*K, .3, 'wood'));
    s.push(cyl(1.5, .9, .14, 0, 3.4, 'oak'), cyl(1.5, .9, .15, 2.6, 3.2, 'iron', NL), rod([1.36, .9, 3.4], [1.64, .9, 3.4], .3, 'iron', NL));
    return {w: 2, h: 1, solids: s}; };
  // a drying line (3x1): forked posts, a sagging line, shirts, a cloak, hose and a blanket pegged on it
  MODELS.cx_dryline = (lk) => { const s = [], C = [['cx_linen', 'blue', 'cream', 'green'], ['cream', 'red', 'cx_linen', 'ochre']][lk % 2];
    for (const x of [.15, 2.85]) s.push(post(x, .5, 25, 'bark', .9), rod([x, .5, 23], [x - .1, .5, 26.5], .6, 'bark', NL), rod([x, .5, 23], [x + .1, .5, 26.5], .6, 'bark', NL));
    for (let k = 0; k < 6; k++){ const a = .15 + k*.45, b = a + .45, za = 24 - Math.sin(k/6*Math.PI)*3, zb = 24 - Math.sin((k + 1)/6*Math.PI)*3; s.push(rod([a, .5, za], [b, .5, zb], .25, 'rope', NL)); }
    const hang = (x, w, len, m) => { const z = 24 - Math.sin((x - .15)/2.7*Math.PI)*3; s.push(box(x - w/2, .47, z - len, x + w/2, .53, z, m, NL)); };
    hang(.55, .36, 7, C[0]); hang(1.0, .3, 9, C[1]); hang(1.5, .5, 11, C[2]); hang(2.05, .22, 6, C[3]); hang(2.4, .26, 8, C[0]);
    return {w: 3, h: 1, solids: s}; };

  /* ============ the field smithy, the armoury ============ */
  // the smith's field anvil under an awning (3x2): a pent roof of canvas on four poles over a stone forge pit with its
  // bellows, the anvil on its stump with a blade on it, the quench tub, a rack of tongs
  MODELS.cx_fieldsmithy = (lk) => { const s = [], m = ['cx_tarp', 'tarcloth', 'canvas', 'ochre'][lk % 4], sd = 71 + lk;
    s.push(pent(.05, .05, 2.95, 1.95, 24, 18, 'y', m)); for (const [x, y, h] of [[.1, .1, 24], [2.9, .1, 24], [.1, 1.9, 18], [2.9, 1.9, 18]]) s.push(post(x, y, h, 'oak', .9));
    s.push(box(.25, .25, 0, 1.15, 1.0, 5, 'rstone')); for (let k = 0; k < 5; k++) s.push(ell(.25 + k*.22, 1.02, 3, .12, .05, 2 + hh(sd, k, 1)*1.2, 'rstone', NL));
    s.push(ell(.7, .62, 5, .3, .22, .8, 'ember', NN), cone(.7, .62, .15, 0, 5.4, 9, 'fire', NN), box(.3, .3, 5, 1.1, .4, 9, 'soot', NL));
    s.push(obox([1.35, .55, 6], [1, 0, 0], [0, 1, 0], [0, 0, 1], .2*K, .26*K, 1.8, 'leather'), rod([1.2, .55, 6], [.95, .55, 5.6], .5, 'iron', NL), rod([1.55, .55, 6.5], [1.8, .55, 9], .5, 'oak', NL), box(1.3, .4, 0, 1.4, .7, 4.2, 'oak', NL));
    s.push(cyl(1.8, 1.35, .2, 0, 5, 'bark'), box(1.6, 1.25, 5, 2.05, 1.45, 7.6, 'iron'), cone(2.05, 1.35, .1, 0, 6.2, 7.4, 'iron', NL), rod([1.65, 1.35, 7.8], [2.0, 1.32, 7.8], .4, 'steel', NL));
    s.push(cyl(2.55, .55, .26, 0, 5, 'oak'), cyl(2.55, .55, .22, 4.6, 4.8, 'water', NL), cyl(2.55, .55, .27, 1, 1.8, 'iron', NL));
    s.push(box(2.6, 1.2, 0, 2.7, 1.8, 11, 'oak', NL)); for (let k = 0; k < 3; k++) s.push(rod([2.72, 1.3 + k*.2, 11], [2.72, 1.3 + k*.2, 5.6], .4, 'iron', NL));
    return {w: 3, h: 2, solids: s}; };
  // the armoury lean-to (2x1): a short pent roof over a rack of spears, shields hung on its back boards
  MODELS.cx_armoury = (lk) => { const s = [], m = ['wood', 'bark', 'oak', 'grey'][lk % 4];
    s.push(pent(.05, .05, 1.95, .95, 25, 20, 'y', 'cx_tarp')); for (const x of [.1, 1.9]) s.push(post(x, .9, 20), post(x, .1, 25));
    s.push(box(.1, .08, 0, 1.9, .16, 21, m, NL)); for (const [x, c] of [[.45, 'red'], [1.0, 'blue'], [1.55, 'green']]) s.push(ell(x, .2, 13, .2, .04, 4.6, c), ell(x, .23, 13, .05, .02, 1.2, 'iron', NL));
    s.push(rod([.15, .5, 6], [1.85, .5, 6], .8, 'oak'), rod([.15, .5, 1], [1.85, .5, 1], .8, 'oak'));
    for (let k = 0; k < 6; k++){ const x = .3 + k*.28; s.push(rod([x, .5, 0], [x, .42, 22], .45, 'oak', NL), cone(x, .42, .04, 0, 22, 24.5, 'steel', NL)); }
    return {w: 2, h: 1, solids: s}; };

  /* ============ the map tent, the watch, the gate, the earthworks ============ */
  // the map tent (3x3): an open-fronted wall tent over a table spread with a map held down by a dagger and a lamp, two
  // camp stools, a chest of rolled maps, the Company's pennant on its front pole
  MODELS.cx_maptent = (lk) => { const s = [], m = ['canvas', 'cream', 'cx_tarp', 'blue'][lk % 4], Hw = 17, Hr = 34;
    s.push(box(.15, .15, 0, 2.85, .35, Hw, m), box(.15, .15, 0, .33, 2.6, Hw, m), box(2.67, .15, 0, 2.85, 2.6, Hw, m), gable(.05, .05, 2.95, 2.75, Hw - 1, Hr, 'y', m));
    for (const x of [.25, 2.75]) s.push(rod([x, 2.7, 0], [x, 2.7, Hw], .8, 'oak')); s.push(rod([1.5, 2.85, 0], [1.5, 2.85, Hr + 6], .9, 'oak'), obox([1.5, 3.0, Hr + 3.4], [0, 1, 0], [1, 0, 0], [0, 0, 1], .24*K, .03*K, 2.2, 'gold'));
    guy(s, 1.5, .05, Hr, 1.5, -.3);
    trestle(s, .85, 1.05, 2.15, 1.85, 11, 'oak'); s.push(box(.9, 1.1, 11, 2.1, 1.8, 11.3, 'cream', NL)); for (let k = 0; k < 4; k++) s.push(box(1.0 + hh(lk, k, 1)*.9, 1.2 + hh(lk, k, 2)*.45, 11.3, 1.1 + hh(lk, k, 1)*.9, 1.24 + hh(lk, k, 2)*.45, 11.4, ['blue', 'green', 'soot', 'red'][k], NN));
    s.push(rod([1.3, 1.4, 11.5], [1.6, 1.5, 11.5], .3, 'steel', NL), cyl(1.95, 1.25, .06, 11.3, 14.4, 'brass'), cyl(1.95, 1.25, .04, 14.4, 15.4, 'fire', NN));
    for (const x of [.55, 2.45]){ s.push(box(x - .17, 1.3, 5.4, x + .17, 1.62, 6.2, 'leather'), rod([x - .14, 1.33, 0], [x + .14, 1.6, 5.4], .45, 'oak', NL), rod([x + .14, 1.33, 0], [x - .14, 1.6, 5.4], .45, 'oak', NL)); }
    s.push(box(.45, .45, 0, 1.15, .8, 5, 'oak'), box(.45, .45, 5, 1.15, .8, 5.6, 'iron', NL)); for (let k = 0; k < 3; k++) s.push(rod([.55 + k*.2, .6, 6], [.6 + k*.2, .55, 8.6], .9, 'cream', NL));
    return {w: 3, h: 3, solids: s}; };
  // the watch platform (2x2): a deck on four braced posts above a tall man's head, a rail round it, a ladder up the front,
  // a brazier on the deck, a horn hung on a corner post
  MODELS.cx_watchtower = (lk) => { const s = [], D = 22;
    for (const x of [.2, 1.8]) for (const y of [.2, 1.8]) s.push(post(x, y, D + 9, 'bark', 1.6));
    s.push(rod([.2, .2, 2], [1.8, .2, D - 2], .7, 'oak', NL), rod([1.8, .2, 2], [.2, .2, D - 2], .7, 'oak', NL), rod([.2, .2, 2], [.2, 1.8, D - 2], .7, 'oak', NL), rod([1.8, .2, 2], [1.8, 1.8, D - 2], .7, 'oak', NL));
    s.push(box(.08, .08, D, 1.92, 1.92, D + 1.4, 'wood')); for (const [a, b] of [[[.2, .2], [1.8, .2]], [[.2, .2], [.2, 1.8]], [[1.8, .2], [1.8, 1.8]], [[.2, 1.8], [.75, 1.8]], [[1.25, 1.8], [1.8, 1.8]]]) s.push(rod([a[0], a[1], D + 7], [b[0], b[1], D + 7], .7, 'oak'));
    for (const x of [.85, 1.15]) s.push(rod([x, 1.98, 0], [x, 1.85, D + 1], .6, 'oak'));
    for (let k = 1; k < 8; k++){ const t = k/8; s.push(rod([.85, 1.98 - .13*t, D*t], [1.15, 1.98 - .13*t, D*t], .45, 'oak', NL)); }
    s.push(cyl(.5, .5, .14, D + 1.4, D + 4, 'iron'), ell(.5, .5, D + 4.4, .1, .1, 1, 'ember', NN), cone(.5, .5, .08, 0, D + 4.4, D + 8, 'fire', NN), rod([1.8, 1.8, D + 8], [1.9, 1.9, D + 5], .9, 'cream', NL), cone(1.9, 1.9, .04, .08, D + 4, D + 5.2, 'brass', NL));
    return {w: 2, h: 2, solids: s}; };
  // a palisade (3x1): ragged stakes of uneven height and lean, sharpened, bound with withy bands, a bank of earth at their
  // foot (never a straight cut)
  MODELS.cx_palisade = (lk) => { const s = [], sd = 81 + lk;
    heap(s, .0, .25, 3, .9, 3.2, 'cx_mud', sd, 6);
    for (let k = 0; k < 11; k++){ const x = .12 + k*.27 + (hh(sd, k, 1) - .5)*.05, h = 20 + hh(sd, k, 2)*7 - (k % 3 === 2 ? 3 : 0); stake(s, x, .55, h, (hh(sd, k, 3) - .5)*.08, (hh(sd, k, 4) - .5)*.12 - .05); }
    s.push(rod([.05, .53, 11], [2.95, .54, 12], .7, 'osier', NL), rod([.05, .53, 15.5], [2.95, .52, 16], .6, 'osier', NL));
    return {w: 3, h: 1, solids: s}; };
  // the palisade's gate (3x1, walked through): two stout gateposts with a lintel and the camp's lantern, the two leaves of
  // ragged stakes swung open back against the posts, a bar leant by
  MODELS.cx_palisadegate = (lk) => { const s = [], sd = 91 + lk;
    for (const x of [.25, 2.75]){ s.push(post(x, .5, 30, 'bark', 2), cone(x, .5, .1, .02, 30, 33, 'newwood', NL)); }
    s.push(rod([.05, .5, 28], [2.95, .5, 28], 1.4, 'bark'), rod([1.5, .5, 28], [1.5, .55, 24], .3, 'iron', NL), box(1.44, .49, 20, 1.56, .61, 24, 'brass'));
    for (const [x0, dir] of [[.25, -1], [2.75, 1]]) for (let k = 0; k < 4; k++){ const y = .62 + k*.1, h = 18 + hh(sd, k + (dir > 0 ? 9 : 0), 1)*5; stake(s, x0 + dir*.12, y, h, 0, 0, 'bark'); }
    for (const x of [.13, 2.87]) s.push(rod([x, .6, 6], [x, .95, 6], .6, 'osier', NL), rod([x, .6, 13], [x, .95, 13], .6, 'osier', NL));
    s.push(rod([.5, .12, 0], [.6, .18, 14], .9, 'oak', NL));
    return {w: 3, h: 1, solids: s}; };
  // a ditch and its spoil bank (3x1): a ragged trench edge (dark below) with the dug earth thrown up behind it, a shovel in it
  MODELS.cx_ditch = (lk) => { const s = [], sd = 101 + lk;
    heap(s, 0, .55, 3, .98, 4.2, 'cx_mud', sd, 7); heap(s, .1, .66, 2.9, .92, 6, 'earth', sd + 7, 5);
    s.push(box(.05, .1, 0, 2.95, .45, .2, 'soot', NN)); for (let k = 0; k < 9; k++) s.push(ell(.15 + k*.34, .08 + hh(sd, k, 1)*.06, .4, .2, .06 + hh(sd, k, 2)*.06, .7, k % 2 ? 'turf' : 'cx_mud', NL));
    s.push(rod([2.3, .75, 2], [2.55, .6, 15], .5, 'oak', NL), obox([2.25, .78, 2], [1, 0, 0], [0, 0, 1], [0, 1, 0], .1*K, 2.2, .02*K, 'iron'));
    return {w: 3, h: 1, solids: s}; };
  // an earthwork (3x2): a bank thrown up from a ditch before it, turfed in patches and ragged at every edge, a row of
  // sharpened pickets angled out along its crest
  MODELS.cx_earthwork = (lk) => { const s = [], sd = 111 + lk;
    heap(s, 0, .2, 3, 1.4, 9, 'cx_mud', sd, 8); heap(s, .2, .45, 2.8, 1.15, 12, 'earth', sd + 3, 6); for (let k = 0; k < 5; k++) s.push(ell(.4 + k*.55, .8 + (hh(sd, k, 1) - .5)*.3, 9 + hh(sd, k, 2)*3, .22, .16, 2.4, 'turf', NL));
    s.push(box(0, 1.55, 0, 3, 1.95, .2, 'soot', NN)); for (let k = 0; k < 8; k++) s.push(ell(.18 + k*.38, 1.52 + hh(sd, k, 3)*.08, .4, .22, .08, .8, 'cx_mud', NL));
    for (let k = 0; k < 7; k++){ const x = .25 + k*.42, dx = (hh(sd, k, 4) - .5)*.1, h = 18 + hh(sd, k, 5)*3; s.push(rod([x, .85, 9], [x + dx, 1.45, h], .8, 'bark', NL), cone(x + dx, 1.45, .04, 0, h, h + 2, 'newwood', NL)); }
    return {w: 3, h: 2, solids: s}; };
  // a latrine screen (2x1): wattle hurdles on stakes round a plank over the pit, a bucket of earth and its scoop
  MODELS.cx_latrine = (lk) => { const s = [];
    s.push(box(.08, .1, 0, 1.92, .2, 20, 'cx_wattle'), box(.08, .1, 0, .18, .85, 19, 'cx_wattle'), box(1.82, .1, 0, 1.92, .85, 19, 'cx_wattle'));
    for (const [x, y] of [[.1, .12], [1.9, .12], [.12, .85], [1.88, .85]]) s.push(post(x, y, 22, 'bark', .8));
    s.push(box(.4, .35, 0, 1.6, .7, .3, 'soot', NN), box(.5, .4, .3, 1.5, .62, 2.4, 'wood'), cyl(1.6, .85, .13, 0, 3, 'oak'), ell(1.6, .85, 3, .1, .1, .6, 'cx_mud', NN), rod([1.6, .85, 3], [1.72, .7, 6], .4, 'oak', NL));
    return {w: 2, h: 1, solids: s}; };
  // a well dug with a windlass (2x2): a ring of stones round the shaft, ragged spoil behind it, two posts and the windlass
  // with its crank, the rope down to the bucket, a trough
  MODELS.cx_well = (lk) => { const s = [], sd = 121 + lk;
    heap(s, .05, .05, 1.95, .4, 3, 'cx_mud', sd, 4); heap(s, .05, .05, .4, 1.9, 2.6, 'cx_mud', sd + 2, 4);
    for (let k = 0; k < 12; k++){ const a = k/12*6.283, r = .52; s.push(ell(1 + Math.cos(a)*r, 1 + Math.sin(a)*r, 2.6 + hh(sd, k, 1), .17, .15, 2.4 + hh(sd, k, 2), k % 3 ? 'rstone' : 'rstone2', k ? NL : {})); }
    s.push(cyl(1, 1, .32, 3, 3.6, 'dwater', NN));
    for (const x of [.4, 1.6]) s.push(post(x, 1, 17, 'oak', 1.2));
    s.push(rod([.35, 1, 14], [1.65, 1, 14], 1.6, 'wood'), rod([.85, 1, 14], [1.15, 1, 14], 2.2, 'rope', NL), rod([1.65, 1, 14], [1.85, 1, 14], .6, 'iron', NL), rod([1.85, 1, 14], [1.85, 1.15, 11.5], .6, 'iron', NL));
    s.push(rod([1, 1, 12], [1, 1, 7], .3, 'rope', NL), cyl(1, 1, .1, 4.5, 7, 'oak', NL));
    s.push(cyl(1.55, 1.65, .14, 0, 3.4, 'oak'), box(.4, 1.6, 0, 1.2, 1.95, 3, 'oak'), box(.45, 1.65, 2.6, 1.15, 1.9, 2.8, 'water', NL));
    return {w: 2, h: 2, solids: s}; };

  /* ============ fires, rest, the bivouac ============ */
  // a campfire circle of logs (3x3): a ring of stones with the fire laid in it, four logs round it to sit on, a kettle hung
  // from a crane, a few logs ready
  MODELS.cx_firecircle = (lk) => { const s = [], sd = 131 + lk;
    fire(s, 1.5, 1.5, .38, true, sd);
    for (const [a, b, c, d] of [[.35, .3, 2.55, .45], [.4, 2.6, 2.6, 2.7], [.25, .75, .35, 2.3], [2.7, .8, 2.75, 2.25]]) s.push(rod([a, b, 2.4], [c, d, 2.4], 3, 'bark'));
    for (const [x, y] of [[.32, .36], [2.6, .44], [.42, 2.62], [2.58, 2.7]]) s.push(cyl(x, y, .14, 0, 4.4, 'newwood', NL));
    s.push(rod([2.05, 1.05, 0], [2.0, 1.05, 12], .7, 'iron', NL), rod([2.0, 1.05, 12], [1.5, 1.4, 12], .5, 'iron', NL), rod([1.5, 1.4, 12], [1.5, 1.4, 9.5], .3, 'iron', NL), ell(1.5, 1.4, 8, .14, .12, 1.8, 'soot'));
    for (let k = 0; k < 3; k++) s.push(rod([2.4, 1.85 + k*.1, .8 + (k & 1)], [2.7, 1.9 + k*.1, .8 + (k & 1)], .9, 'bark', NL));
    return {w: 3, h: 3, solids: s}; };
  // a bivouac's tarp (2x2): a sheet strung slant from a ridge rope between two stakes, pegged down at the back, a bedroll
  // and a pack under it
  MODELS.cx_tarpline = (lk) => { const s = [], m = ['cx_tarp', 'tarcloth', 'canvas', 'green'][lk % 4];
    for (const y of [.15, 1.85]) s.push(post(1.3, y, 14, 'bark', .7)); s.push(rod([1.3, -.15, 0], [1.3, .15, 14], .3, 'rope', NL), rod([1.3, 2.15, 0], [1.3, 1.85, 14], .3, 'rope', NL));
    s.push(obox([.75, 1, 7.4], [0, 1, 0], [.62, 0, .78], [.78, 0, -.62], .86*K, 9.4, .3, m), rod([1.3, .15, 14], [1.3, 1.85, 14], .3, 'rope', NL));
    for (const y of [.25, 1.75]) s.push(box(.15, y - .025, 0, .2, y + .025, 1.6, 'oak', NL));
    s.push(box(.6, .4, 0, 1.15, 1.5, 1.4, 'green'), ell(.85, .5, 1.6, .14, .08, .8, 'cream', NL), ell(1.55, 1.3, 3, .2, .18, 3.2, 'leather'), rod([1.55, 1.18, 4.6], [1.55, 1.42, 4.6], .6, 'leather', NL));
    return {w: 2, h: 2, solids: s}; };
  // a woodpile (2x1): split logs stacked between two stakes, a chopping block with the axe in it, kindling by it
  MODELS.cx_woodpile = (lk) => { const s = [], sd = 141 + lk;
    for (const x of [.1, 1.25]) s.push(post(x, .4, 9, 'bark', .7));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4 - (r > 2 ? 1 : 0); k++){ const y = .2 + k*.15 + (r % 2)*.07, z = 1.1 + r*1.9; s.push(rod([.12, y, z], [1.23, y + (hh(sd, r*5 + k, 1) - .5)*.04, z], 1 + hh(sd, r*5 + k, 2)*.3, k % 3 ? 'bark' : 'newwood', NL)); }
    s.push(cyl(1.62, .5, .22, 0, 4.2, 'bark'), cyl(1.62, .5, .2, 4.2, 4.5, 'newwood', NL), rod([1.58, .5, 4.5], [1.78, .38, 8], .5, 'oak', NL), obox([1.56, .52, 5], [0, 1, 0], [0, 0, 1], [1, 0, 0], .09*K, 1, .02*K, 'steel'));
    for (let k = 0; k < 4; k++) s.push(rod([1.35 + k*.06, .85, .4], [1.55 + k*.05, .75, .4], .4, 'newwood', NL));
    return {w: 2, h: 1, solids: s}; };

  /* ============ the rival guilds' camps (their livery recoloured where they stand) ============ */
  // a rival guild's tent (3x3): a big wall tent in their colours, its walls in alternate widths of field and trim, a valance
  // of scallops, their pennant on both poles, a shield of theirs by the door
  MODELS.cx_rivaltent = (lk) => { const s = [], Hw = 17, Hr = 36;
    for (let i = 0; i < 6; i++){ const x0 = .3 + i*.4; s.push(box(x0, .3, 0, x0 + .4, 2.5, Hw, i % 2 ? B : A, {noLine: i > 0 && i < 5})); }
    s.push(gable(.2, .2, 2.8, 2.6, Hw - 1, Hr, 'y', A), box(.25, .22, Hw - 3, 2.75, 2.58, Hw - 1, B, NL)); for (let k = 0; k < 9; k++) s.push(sph(.33 + k*.29, 2.6, Hw - 3.4, 1.5, B, NL));
    s.push(box(1.18, 2.49, 0, 1.82, 2.52, Hw - 2, 'soot', NL), rod([1.12, 2.55, 1], [1.02, 2.58, Hw - 3], 2, A, NL), rod([1.88, 2.55, 1], [1.98, 2.58, Hw - 3], 2, A, NL), box(.3, .28, 0, 2.7, 2.52, 1.4, 'cx_mud', NN));
    for (const y of [.08, 2.72]){ s.push(rod([1.5, y, 0], [1.5, y, Hr + 9], .9, 'oak'), obox([1.5, y + .02, Hr + 6], [0, 1, 0], [1, 0, 0], [0, 0, 1], .5*K, .03*K, 1.8, A), cone(1.5, y, .06, 0, Hr + 9, Hr + 11, 'brass', NL)); guy(s, 1.5, y, Hr + 4, 1.5, y < 1 ? -.3 : 3.0); }
    for (const x of [.25, 2.75]) for (const y of [.6, 2.2]) guy(s, x, y, Hw - 2, x < 1 ? -.2 : 3.0, y);
    s.push(ell(2.3, 2.78, 6, .28, .05, 6, A), ell(2.3, 2.8, 6, .13, .03, 2.6, B, NL), rod([2.3, 2.82, 0], [2.3, 2.72, 4], .5, 'oak', NL));
    return {w: 3, h: 3, solids: s}; };
  // a rival guild's round pavilion (3x3): twelve walls in alternate stripes of their colours, a peaked roof in gores, a
  // gilt finial and their long pennant, the door open
  MODELS.cx_rivalpavilion = (lk) => { const s = [], Hw = 16, Hr = 40;
    for (let k = 0; k < 12; k++){ const a0 = k/12*Math.PI*2, a1 = (k + 1)/12*Math.PI*2; if (k === 2) continue; s.push(wedge(1.5, 1.5, 1.3, a0, a1, 0, Hw, k % 2 ? B : A, NL)); }
    s.push(cyl(1.5, 1.5, 1.2, 0, Hw - .4, 'soot', NL)); for (let k = 0; k < 12; k++){ const a0 = k/12*Math.PI*2, a1 = (k + 1)/12*Math.PI*2; s.push(gore(1.5, 1.5, 1.42, a0, a1, Hw - 1, Hr, k % 2 ? A : B, k ? NL : {})); }
    for (let k = 0; k < 16; k++){ const a = k/16*6.283; s.push(sph(1.5 + Math.cos(a)*1.4, 1.5 + Math.sin(a)*1.4, Hw - 1.8, 1.4, k % 2 ? B : A, NL)); }
    s.push(rod([1.5, 1.5, Hr - 2], [1.5, 1.5, Hr + 7], .9, 'oak'), sph(1.5, 1.5, Hr + 7.6, 1.3, 'brass'), obox([1.5, 1.85, Hr + 5], [0, 1, 0], [1, 0, 0], [0, 0, 1], .38*K, .03*K, 1.6, A));
    for (let k = 0; k < 8; k++){ const a = (k + .5)/8*6.283; guy(s, 1.5 + Math.cos(a)*1.32, 1.5 + Math.sin(a)*1.32, Hw - 1, 1.5 + Math.cos(a)*1.46, 1.5 + Math.sin(a)*1.46); }
    return {w: 3, h: 3, solids: s}; };
  // a rival guild's covered wagon (3x2): its tilt painted in bands of their colours, their shield on the tailboard
  MODELS.cx_rivalwagon = (lk) => { const s = [];
    s.push(box(.3, .45, 6, 2.7, 1.55, 7.4, 'wood'), box(.34, .49, 7.4, 2.66, 1.51, 9.8, 'oak'));
    for (const x of [.75, 2.25]) for (const y of [.4, 1.6]) wheel(s, x, y, .28, 'x');
    for (let i = 0; i < 5; i++){ const x0 = .4 + i*.44; s.push(box(x0, .52, 9.8, x0 + .44, 1.48, 13, i % 2 ? B : A, NL), ell(x0 + .22, 1, 13, .23, .48, 7, i % 2 ? B : A, {noLine: i > 0 && i < 4, cut: [box(-1, -1, -20, 4, 4, 13, 'oak')]})); }
    s.push(rod([.3, .8, 7], [0, .9, 3], .7, 'oak'), rod([.3, 1.2, 7], [0, 1.1, 3], .7, 'oak'));
    s.push(ell(2.73, 1, 7.6, .03, .26, 2.6, A), ell(2.75, 1, 7.6, .02, .12, 1.2, B, NL));
    return {w: 3, h: 2, solids: s}; };
  // a rival's banner (1x1): a tall pole with a crosspiece and a swallow-tailed banner in their colours, stones at its foot
  MODELS.cx_rivalbanner = (lk) => { const s = [];
    stones(s, .5, .5, .25, 6, 'rstone', 151 + lk);
    s.push(post(.5, .5, 38, 'oak', 1.1), rod([.25, .52, 35], [.75, .52, 35], .6, 'oak'), sph(.5, .5, 38.6, 1.2, 'brass'));
    s.push(box(.27, .52, 22, .73, .56, 35, A), box(.27, .52, 27, .73, .57, 30, B, NL), box(.27, .52, 19, .46, .56, 22, A, NL), box(.54, .52, 19, .73, .56, 22, A, NL));
    return {w: 1, h: 1, solids: s}; };
  // a rival's shield stand (1x1): their shields racked on a trestle, their colours on each
  MODELS.cx_rivalshields = (lk) => { const s = [];
    s.push(box(.15, .4, 0, .22, .6, 12, 'oak'), box(.78, .4, 0, .85, .6, 12, 'oak'), rod([.12, .5, 11], [.88, .5, 11], .7, 'oak'));
    for (const x of [.3, .5, .7]){ s.push(ell(x, .6, 7.5, .11, .04, 4.6, x === .5 ? B : A), ell(x, .63, 7.5, .045, .02, 1.6, x === .5 ? A : B, NL)); }
    return {w: 1, h: 1, solids: s}; };
  // a rival's chest (1x1): an iron-bound chest painted in their colours, its lid shut and locked
  MODELS.cx_rivalchest = (lk) => { const s = [];
    s.push(box(.15, .25, 0, .85, .75, 6, A), ell(.5, .5, 6, .35, .25, 2, A, {cut: [box(-1, -1, -9, 2, 2, 6, 'oak')]}), box(.13, .23, 1, .87, .77, 1.8, 'iron', NL), box(.13, .23, 4.4, .87, .77, 5.2, 'iron', NL), box(.45, .75, 3, .55, .78, 5, B, NL));
    return {w: 1, h: 1, solids: s}; };

  /* ============ the single pieces ============ */
  // a shrine of stacked stones: a cairn of courses with a flat cap stone, a candle in front, a bunch of field flowers
  MODELS.cx_shrine = (lk) => { const s = [], sd = 161 + lk;
    for (let r = 0; r < 5; r++){ const n = 5 - r, rr = .36 - r*.06; for (let k = 0; k < n; k++){ const a = k/n*6.283 + hh(sd, r, k); s.push(ell(.5 + Math.cos(a)*rr*.6, .45 + Math.sin(a)*rr*.6, 1.6 + r*2.8, .12 + .05*hh(sd, r, k + 9), .1 + .04*hh(sd, k, r), 1.6 + hh(sd, r + 3, k), r % 2 ? 'rstone2' : 'rstone', r ? NL : {})); } }
    s.push(obox([.5, .45, 15.8], [1, 0, 0], [0, 1, 0], [0, 0, 1], .2*K, .15*K, .9, 'lime'), cyl(.5, .82, .03, 2, 4, 'cream', NL), cyl(.5, .82, .015, 4, 4.8, 'fire', NN), ell(.3, .78, 1, .1, .06, 1.2, 'flowers', NL));
    return {w: 1, h: 1, solids: s}; };
  // a waymark cairn: rough stones heaped to a point, a rag tied on a stick at the top
  MODELS.cx_cairn = (lk) => { const s = [], sd = 171 + lk;
    stones(s, .5, .5, .38, 9, 'rstone', sd); stones(s, .5, .5, .26, 6, 'rstone2', sd + 1, 2.6); stones(s, .5, .5, .14, 3, 'rstone', sd + 2, 5.2);
    s.push(rod([.5, .5, 6], [.52, .48, 14], .4, 'bark', NL), box(.52, .47, 11.5, .7, .5, 13.5, ['red', 'blue', 'cream', 'ochre'][lk % 4], NL));
    return {w: 1, h: 1, solids: s}; };
  // a cauldron on a tripod over embers, a ladle in it
  MODELS.cx_cauldron = (lk) => { const s = [];
    for (let k = 0; k < 3; k++){ const a = k/3*6.283 + .3; s.push(rod([.5 + Math.cos(a)*.4, .5 + Math.sin(a)*.4, 0], [.5, .5, 16], .55, 'iron', NL)); }
    s.push(rod([.5, .5, 16], [.5, .5, 11], .3, 'iron', NL), ell(.5, .5, 7, .26, .24, 3.6, 'soot'), cyl(.5, .5, .22, 9.6, 10.4, 'soot', NL), ell(.5, .5, 10.2, .18, .16, .3, 'cx_mud', NN), rod([.62, .4, 9.8], [.72, .3, 13], .35, 'wood', NL));
    s.push(ell(.5, .5, .5, .2, .18, .6, 'ember', NN), cone(.5, .5, .14, 0, .8, 3.8, 'fire', NN));
    return {w: 1, h: 1, solids: s}; };
  // a chopping block: a round of trunk with its ragged bark, the axe bitten in, split logs about it
  MODELS.cx_chopblock = (lk) => { const s = [], sd = 181 + lk;
    s.push(cyl(.5, .5, .28, 0, 6, 'bark')); for (let k = 0; k < 7; k++){ const a = k/7*6.283; s.push(ell(.5 + Math.cos(a)*.27, .5 + Math.sin(a)*.27, 4 + hh(sd, k, 1)*2.2, .06, .06, 1.6, 'bark', NL)); }
    s.push(cyl(.5, .5, .25, 5.6, 6.2, 'newwood', NL), rod([.45, .5, 6.2], [.7, .32, 11], .5, 'oak', NL), obox([.42, .52, 6.6], [0, 1, 0], [0, 0, 1], [1, 0, 0], .1*K, 1, .02*K, 'steel'));
    for (let k = 0; k < 3; k++) s.push(rod([.12 + k*.1, .82, .6], [.3 + k*.08, .92, .6], .9, 'newwood', NL));
    return {w: 1, h: 1, solids: s}; };
  // a saddle rack: a trestle with two saddles astride it, a blanket under each, a bridle hung on its end
  MODELS.cx_saddlerack = (lk) => { const s = [];
    for (const x of [.15, .85]) s.push(rod([x, .25, 0], [x, .5, 10], .6, 'oak', NL), rod([x, .75, 0], [x, .5, 10], .6, 'oak', NL));
    s.push(rod([.1, .5, 10], [.9, .5, 10], 1.2, 'wood')); for (const x of [.32, .68]) s.push(box(x - .14, .28, 7, x + .14, .72, 10.6, ['blue', 'red', 'green', 'cream'][(lk + (x > .5 ? 1 : 0)) % 4], NL), ell(x, .5, 11, .14, .2, 2, 'leather'), ell(x - .1, .5, 12.6, .04, .1, 1.4, 'leather', NL), rod([x, .3, 10], [x, .25, 5], .3, 'leather', NL));
    s.push(rod([.92, .5, 9], [.95, .5, 4], .5, 'leather', NL));
    return {w: 1, h: 1, solids: s}; };
  // a water butt with its dipper hung on the rim, a board over half of it
  MODELS.cx_waterbutt = (lk) => { const s = [];
    barrel(s, .5, .5, 0, .3, 11, 'oak'); s.push(cyl(.5, .5, .27, 10.6, 11, 'water', NL), box(.22, .25, 11.3, .5, .75, 11.8, 'wood', NL), rod([.75, .5, 11.4], [.9, .5, 9], .3, 'oak', NL), ell(.9, .5, 8.4, .06, .06, .7, 'brass', NL));
    return {w: 1, h: 1, solids: s}; };
  // a torch on a stake: a pitched torch in an iron cage on a sharpened pole
  MODELS.cx_torchstake = (lk) => { const s = [];
    s.push(rod([.5, .5, 0], [.5, .5, 22], .8, 'bark'), cyl(.5, .5, .08, 22, 25, 'iron', NL), cyl(.5, .5, .06, 24, 25.5, 'soot', NL), cone(.5, .5, .07, 0, 25.5, 29.5, 'fire', NN));
    return {w: 1, h: 1, solids: s}; };
  // an open crate of the haul: its lid off, straw spilling, a candlestick and a goblet showing
  MODELS.cx_crateopen = (lk) => { const s = [];
    crate(s, .18, .25, 0, .64, .5, 6, ['newwood', 'wood', 'oak', 'newwood'][lk % 4]); s.push(box(.22, .29, 5.4, .78, .71, 6.8, 'straw', NL), cyl(.4, .45, .03, 6.4, 8.8, 'gold', NL), cyl(.62, .52, .06, 6.4, 7.4, 'brass', NL));
    s.push(obox([.5, .86, 2.5], [1, 0, 0], [0, .35, .94], [0, -.94, .35], .3*K, 2.5, .3, 'newwood'), ell(.25, .85, .4, .14, .06, .5, 'straw', NN));
    return {w: 1, h: 1, solids: s}; };
  // a heap of sacks: grain and meal in sacking, sagging on each other, chaff spilt
  MODELS.cx_sackheap = (lk) => { const s = [], sd = 191 + lk;
    for (const [x, y, z, r, m] of [[.3, .35, 0, .2, 'sackcloth'], [.68, .35, 0, .19, 'burlap'], [.5, .72, 0, .2, 'sackcloth'], [.48, .48, 3.4, .18, 'burlap']]) s.push(ell(x, y, z + r*10, r*(1 + hh(sd, x*9, 1)*.1), r*.85, r*11, m));
    s.push(ell(.8, .8, .3, .14, .1, .5, 'hay', NN));
    return {w: 1, h: 1, solids: s}; };
  // a haul chest: iron-bound, its lid up on a tray of coin and a jewelled cup, a chain hung loose
  MODELS.cx_haulchest = (lk) => { const s = [];
    s.push(box(.15, .3, 0, .85, .75, 5.4, 'oak'), box(.13, .28, 1, .87, .77, 1.7, 'iron', NL), box(.13, .28, 4, .87, .77, 4.7, 'iron', NL), box(.2, .35, 4.8, .8, .7, 5.6, 'hoardgold', NL));
    s.push(obox([.5, .27, 8.6], [1, 0, 0], [0, 0, 1], [0, -1, 0], .35*K, 3.2, .04*K, 'oak'), cyl(.62, .5, .05, 5.6, 7, 'gold', NL), rod([.86, .5, 4], [.9, .6, 1], .3, 'iron', NL));
    return {w: 1, h: 1, solids: s}; };
  // a tally board on its easel: a slate with the day's count chalked on it, a ledge
  MODELS.cx_tallyboard = (lk) => { const s = [];
    s.push(rod([.25, .6, 0], [.3, .45, 18], .6, 'oak', NL), rod([.75, .6, 0], [.7, .45, 18], .6, 'oak', NL), rod([.5, .2, 0], [.5, .45, 16], .5, 'oak', NL));
    s.push(obox([.5, .5, 13], [1, 0, 0], [0, .2, .98], [0, .98, -.2], .32*K, 4.6, .03*K, 'slate'), box(.22, .55, 8.6, .78, .66, 9, 'oak', NL));
    for (let k = 0; k < 5; k++) s.push(box(.3 + (k % 2)*.2, .56, 10.4 + (k >> 1)*2, .3 + (k % 2)*.2 + .14, .57, 10.6 + (k >> 1)*2, 'cream', NN));
    return {w: 1, h: 1, solids: s}; };
  // a yoke and two pails of water set down, the yoke across them
  MODELS.cx_yokepails = (lk) => { const s = [];
    for (const x of [.25, .75]){ s.push(cyl(x, .5, .16, 0, 5, 'oak'), cyl(x, .5, .17, 1, 1.6, 'iron', NL), cyl(x, .5, .14, 4.6, 4.8, 'water', NL), rod([x - .14, .5, 5], [x, .5, 7.4], .25, 'iron', NL), rod([x + .14, .5, 5], [x, .5, 7.4], .25, 'iron', NL)); }
    s.push(rod([.08, .5, 7.6], [.92, .5, 7.6], 1.1, 'wood'));
    return {w: 1, h: 1, solids: s}; };
  // bedrolls rolled and stacked for the march, strapped, a blanket folded on top
  MODELS.cx_bedrolls = (lk) => { const s = [], C = ['green', 'blue', 'ochre', 'red', 'cream', 'grey'];
    for (let k = 0; k < 5; k++){ const r = k < 3 ? 0 : 1, i = k < 3 ? k : k - 3, y = .25 + i*.26 + r*.13, z = 1.8 + r*3.4; s.push(rod([.15, y, z], [.85, y, z], 3.4, C[(k + lk) % 6]), rod([.35, y - .02, z], [.35, y + .02, z], 3.6, 'leather', NL), rod([.65, y - .02, z], [.65, y + .02, z], 3.6, 'leather', NL)); }
    s.push(box(.25, .3, 8.4, .75, .7, 9.4, C[(lk + 4) % 6], NL));
    return {w: 1, h: 1, solids: s}; };
  // shields hung on a forked stake to dry after the rain, a helm on its top
  MODELS.cx_shieldstake = (lk) => { const s = [];
    s.push(post(.5, .5, 19, 'bark', 1), ell(.5, .5, 20.6, .14, .14, 2.2, 'iron'), rod([.5, .5, 15], [.3, .5, 17.5], .6, 'bark', NL), rod([.5, .5, 15], [.7, .5, 17.5], .6, 'bark', NL));
    for (const [y, z, m] of [[.66, 11, ['red', 'blue', 'green', 'ochre'][lk % 4]], [.34, 8, ['cream', 'red', 'blue', 'green'][lk % 4]]]) s.push(ell(.5, y, z, .3, .04, 6, m), ell(.5, y + (y > .5 ? .02 : -.02), z, .08, .02, 2, 'iron', NL));
    return {w: 1, h: 1, solids: s}; };
  // spears in a stook: leant together head to head, a cord round the middle
  MODELS.cx_spearstook = (lk) => { const s = [];
    for (let k = 0; k < 8; k++){ const a = k/8*6.283, x = .5 + Math.cos(a)*.34, y = .5 + Math.sin(a)*.34; s.push(rod([x, y, 0], [.5 + Math.cos(a)*.03, .5 + Math.sin(a)*.03, 30], .45, 'oak', NL), cone(.5 + Math.cos(a)*.03, .5 + Math.sin(a)*.03, .03, 0, 29, 32, 'steel', NL)); }
    s.push(cyl(.5, .5, .2, 13, 14, 'rope', NL));
    return {w: 1, h: 1, solids: s}; };
  // a wash tub and its board, a shirt half in
  MODELS.cx_washtub = (lk) => { const s = [];
    s.push(cyl(.5, .5, .34, 0, 6, 'oak'), cyl(.5, .5, .35, 1, 1.6, 'iron', NL), cyl(.5, .5, .3, 5.4, 5.6, 'water', NL), obox([.68, .5, 7.6], [0, 1, 0], [-.5, 0, .866], [.866, 0, .5], .22*K, 4.2, .2, 'wood'), box(.25, .35, 5.6, .55, .55, 6.4, 'cx_linen', NL));
    return {w: 1, h: 1, solids: s}; };
  // a tar pot on a little fire: an iron pot of pitch, the torches' heads dipped in it laid by
  MODELS.cx_tarpot = (lk) => { const s = [];
    for (let k = 0; k < 4; k++) s.push(ell(.5 + Math.cos(k*1.57)*.24, .5 + Math.sin(k*1.57)*.24, 1, .09, .08, 1.4, 'rstone', NL));
    s.push(ell(.5, .5, .4, .14, .12, .5, 'ember', NN), cone(.5, .5, .1, 0, .6, 2.8, 'fire', NN), cyl(.5, .5, .18, 2.2, 5.6, 'soot'), cyl(.5, .5, .15, 5.4, 5.7, 'tarcloth', NN));
    for (let k = 0; k < 3; k++) s.push(rod([.2, .8 + k*.06, .5], [.75, .86 + k*.04, .5], .7, 'oak', NL), ell(.2, .8 + k*.06, .6, .05, .04, .7, 'soot', NL));
    return {w: 1, h: 1, solids: s}; };
  // the camp's signpost: a post with arrow boards pointing out (the road, the water, the latrine)
  MODELS.cx_signpost = (lk) => { const s = [];
    s.push(post(.5, .5, 23, 'oak', 1)); for (const [z, a] of [[20, .3], [16.6, -.4], [13, .9]]){ const u = [Math.cos(a), Math.sin(a), 0]; s.push(obox([.5 + u[0]*.18, .5 + u[1]*.18, z], u, [-u[1], u[0], 0], [0, 0, 1], .3*K, .02*K, 1.2, 'wood')); }
    return {w: 1, h: 1, solids: s}; };
  // an archery butt: a round boss of bound straw on a leaning frame, painted rings, arrows in it
  MODELS.cx_archbutt = (lk) => { const s = [];
    s.push(rod([.2, .7, 0], [.25, .45, 16], .6, 'oak', NL), rod([.8, .7, 0], [.75, .45, 16], .6, 'oak', NL), rod([.5, .15, 0], [.5, .4, 14], .6, 'oak', NL));
    s.push(obox([.5, .55, 10], [1, 0, 0], [0, .25, .97], [0, .97, -.25], .34*K, 6, .1*K, 'straw'), obox([.5, .6, 10.2], [1, 0, 0], [0, .25, .97], [0, .97, -.25], .2*K, 3.6, .02*K, 'cream', NL), obox([.5, .61, 10.4], [1, 0, 0], [0, .25, .97], [0, .97, -.25], .08*K, 1.4, .02*K, 'red', NL));
    for (const [x, z] of [[.42, 11], [.6, 9], [.52, 13]]) s.push(rod([x, .62, z], [x + .02, .95, z - .5], .25, 'wood', NL));
    return {w: 1, h: 1, solids: s}; };
  // a hand quern on a stand: two millstones, the handle up, a sack of grain and a bowl of meal by it
  MODELS.cx_quern = (lk) => { const s = [];
    s.push(box(.18, .2, 0, .82, .7, 7.6, 'oak'), cyl(.5, .45, .26, 7.6, 9.4, 'rstone'), cyl(.5, .45, .25, 9.4, 11, 'rstone2'), cyl(.5, .45, .05, 11, 11.4, 'soot', NL), rod([.68, .45, 10.6], [.68, .45, 13.6], .6, 'oak', NL));
    sack(s, .3, .85, 0, .14); s.push(cyl(.75, .85, .1, 0, 1.2, 'wood', NL), ell(.75, .85, 1.2, .08, .08, .4, 'cream', NN));
    return {w: 1, h: 1, solids: s}; };
  // a bow rack: unstrung bows stood in a frame, quivers hung on it
  MODELS.cx_bowrack = (lk) => { const s = [];
    s.push(box(.1, .2, 0, .9, .3, 2, 'oak'), box(.1, .2, 14, .9, .3, 15.4, 'oak'), box(.1, .2, 0, .18, .3, 15.4, 'oak', NL), box(.82, .2, 0, .9, .3, 15.4, 'oak', NL));
    for (let k = 0; k < 4; k++){ const x = .28 + k*.15; s.push(rod([x, .26, 1], [x + .02, .28, 24], .5, 'wood', NL)); }
    for (const x of [.35, .7]) s.push(cyl(x, .42, .08, 6, 12, 'leather'), rod([x - .02, .42, 12], [x - .03, .44, 14], .3, 'cream', NL), rod([x + .03, .42, 12], [x + .03, .4, 14.4], .3, 'cream', NL));
    return {w: 1, h: 1, solids: s}; };
  // sharpened pickets: a cluster driven in at angles out of a ragged bank, uneven
  MODELS.cx_pickets = (lk) => { const s = [], sd = 201 + lk;
    heap(s, .1, .2, .9, .8, 2.2, 'cx_mud', sd, 4);
    for (let k = 0; k < 6; k++){ const x = .2 + (k % 3)*.3 + (hh(sd, k, 1) - .5)*.1, y = .35 + (k / 3 | 0)*.3; stake(s, x, y, 12 + hh(sd, k, 2)*8, (hh(sd, k, 3) - .5)*.2, .16); }
    return {w: 1, h: 1, solids: s}; };
  // a spoil heap: earth and broken stone thrown up out of a pit, ragged, a pick in it
  MODELS.cx_spoilheap = (lk) => { const s = [], sd = 211 + lk;
    heap(s, .05, .1, .95, .9, 6, 'cx_mud', sd, 5); heap(s, .2, .25, .8, .75, 8, 'spoil', sd + 1, 3); stones(s, .5, .5, .42, 6, 'rstone', sd + 2);
    s.push(rod([.6, .4, 4], [.8, .3, 13], .5, 'oak', NL), obox([.8, .3, 13], [.6, .8, 0], [0, 0, 1], [-.8, .6, 0], .16*K, .6, .02*K, 'iron'));
    return {w: 1, h: 1, solids: s}; };
  // a felled stump: sawn a little above its spreading roots, the roots ragged into the ground, a wedge in its top
  MODELS.cx_stump = (lk) => { const s = [], sd = 221 + lk;
    s.push(cyl(.5, .5, .3, 0, 5.2, 'bark')); for (let k = 0; k < 6; k++){ const a = k/6*6.283 + hh(sd, k, 1), e = .44 + hh(sd, k, 2)*.06; s.push(rod([.5 + Math.cos(a)*.2, .5 + Math.sin(a)*.2, 2.4], [.5 + Math.cos(a)*e, .5 + Math.sin(a)*e, 0], 1.4 + hh(sd, k, 3), 'bark', NL)); }
    for (let k = 0; k < 5; k++){ const a = k/5*6.283; s.push(ell(.5 + Math.cos(a)*.25, .5 + Math.sin(a)*.25, 4.6 + hh(sd, k, 4)*1.2, .07, .07, 1.2, 'bark', NL)); }
    s.push(cyl(.5, .5, .26, 4.8, 5.3, 'newwood', NL), obox([.5, .55, 6], [1, 0, 0], [0, 0, 1], [0, 1, 0], .06*K, 1.4, .02*K, 'iron'));
    return {w: 1, h: 1, solids: s}; };
  // a surgeon's chest: open, bottles in its tray, a saw and a basin by it
  MODELS.cx_medchest = (lk) => { const s = [];
    s.push(box(.15, .3, 0, .85, .72, 5, 'oak'), box(.13, .28, 1, .87, .74, 1.6, 'brass', NL), box(.2, .35, 4.4, .8, .67, 5.2, 'cx_linen', NL));
    for (let k = 0; k < 5; k++) s.push(cyl(.26 + k*.12, .45, .04, 5, 6.4 + (k % 2)*.8, ['green', 'lampglass', 'blue', 'brass', 'green'][k], NL));
    s.push(obox([.5, .28, 8], [1, 0, 0], [0, 0, 1], [0, -1, 0], .35*K, 3, .04*K, 'oak'), cyl(.75, .87, .12, 0, .9, 'brass', NL), rod([.2, .88, .4], [.5, .9, .4], .4, 'steel', NL));
    return {w: 1, h: 1, solids: s}; };
  // a spit over a small fire: two forked sticks, a fowl on the spit, the crank, the fire under in its stones
  MODELS.cx_spitroast = (lk) => { const s = [];
    fire(s, .5, .5, .26, true, 231 + lk);
    for (const x of [.1, .9]) s.push(rod([x, .5, 0], [x, .5, 8], .6, 'bark', NL), rod([x, .5, 7], [x - .06, .5, 9], .4, 'bark', NL), rod([x, .5, 7], [x + .06, .5, 9], .4, 'bark', NL));
    s.push(rod([.02, .5, 8], [1, .5, 8], .35, 'iron', NL), ell(.5, .5, 8, .16, .1, 1.8, 'bread'), rod([1, .5, 8], [1, .58, 6.6], .35, 'iron', NL));
    return {w: 1, h: 1, solids: s}; };
  // a harness post: a peg post hung with a collar, bridles and a coiled lead
  MODELS.cx_harnesspost = (lk) => { const s = [];
    s.push(rod([.5, .5, 0], [.5, .5, 21], 1.7, 'oak'), rod([.1, .5, 18.6], [.96, .5, 18.6], 1.1, 'oak'));      // a post and crossbar
    s.push(ell(.24, .6, 11.4, .22, .07, 7, 'russet', {cut: [ell(.24, .6, 11, .11, .3, 4.4, 'russet')]}), rod([.17, .68, 6], [.12, .68, 15], .5, 'brass', NL), rod([.31, .68, 6], [.36, .68, 15], .5, 'brass', NL));      // a horse collar hung on one arm
    for (const [x, d] of [[.72, 5], [.82, 9], [.92, 6.4]]) s.push(rod([x, .56, 18.6], [x, .56, d], .55, 'leather', NL)); s.push(rod([.72, .56, 5], [.92, .56, 6.4], .5, 'leather', NL), sph(.82, .57, 9, 1.1, 'brass', NL));      // reins on the other
    return {w: 1, h: 1, solids: s}; };
  // a fodder bin: a lidded box of oats, its lid up, the scoop on it, a nosebag hung from its corner
  MODELS.cx_fodderbin = (lk) => { const s = [];
    s.push(box(.12, .25, 0, .88, .78, 6.6, 'wood'), obox([.5, .21, 8.4], [1, 0, 0], [0, 0, 1], [0, -1, 0], .37*K, 2.4, .04*K, 'wood'), box(.18, .3, 6.2, .82, .73, 6.7, 'hay', NN), ell(.4, .5, 7, .08, .06, .6, 'brass', NL), ell(.9, .6, 4, .05, .1, 1.8, 'leather', NL));
    return {w: 1, h: 1, solids: s}; };
  // the alarm: an iron triangle hung in a frame of three poles, its striker on a thong
  MODELS.cx_alarm = (lk) => { const s = [];
    for (let k = 0; k < 3; k++){ const a = k/3*6.283 + .5; s.push(rod([.5 + Math.cos(a)*.4, .5 + Math.sin(a)*.4, 0], [.5, .5, 20], .6, 'bark', NL)); }
    s.push(rod([.5, .5, 20], [.5, .5, 16.5], .25, 'rope', NL)); for (const [a, b] of [[[.38, .5, 10], [.62, .5, 10]], [[.38, .5, 10], [.5, .5, 16]], [[.62, .5, 10], [.5, .5, 16]]]) s.push(rod(a, b, .55, 'iron', NL));
    s.push(rod([.5, .5, 16], [.66, .54, 12], .2, 'leather', NL), rod([.66, .54, 12], [.66, .55, 8], .45, 'iron', NL));
    return {w: 1, h: 1, solids: s}; };
  // a lantern on a crook pole, lit through the night at a path's turn
  MODELS.cx_lanternpole = (lk) => { const s = [];
    s.push(post(.5, .5, 24, 'oak', .9), rod([.5, .5, 24], [.72, .5, 24.6], .5, 'oak', NL), rod([.72, .5, 24.6], [.74, .5, 22], .25, 'iron', NL), box(.66, .44, 17, .82, .56, 22, 'lampglass', NL), box(.69, .47, 18, .79, .53, 21, 'fire', NN), box(.64, .42, 22, .84, .58, 22.6, 'iron', NL));
    return {w: 1, h: 1, solids: s}; };
  // a fallen log, its bark peeling and its broken end splintered
  MODELS.cx_fallenlog = (lk) => { const s = [], sd = 241 + lk;
    s.push(rod([.1, .5, 3], [.82, .42, 3.4], 3, 'bark')); for (let k = 0; k < 5; k++) s.push(cone(.84 + hh(sd, k, 1)*.04, .42 + (hh(sd, k, 2) - .5)*.12, .03, 0, 1.4 + (hh(sd, k, 3) - .5)*2, 6 + hh(sd, k, 4)*3, 'newwood', NL));
    s.push(rod([.3, .55, 3], [.3, .78, 0], .9, 'bark', NL), ell(.55, .46, 6, .14, .07, .5, 'moss', NN), rod([.1, .5, 3], [.02, .62, 1], 1, 'bark', NL));
    return {w: 1, h: 1, solids: s}; };
  /* ---- a night's camp inside a dungeon (24 Dec, the user: "dungeon camps look uninspired designed"; view/campset.js lays
     them): what it is camped round, by the kind of place. A pan or a brazier of coals where there is no wood and no way
     out for smoke, a fire of what lies about where there is */
  const coals = (s, x, y, z, r, seed) => { s.push(ell(x, y, z, r, r*.92, 1.4, 'char', NN)); for (let k = 0; k < 9; k++){ const a = hh(seed, k, 21)*6.283, q = r*.82*Math.sqrt(hh(seed, k, 22)); s.push(ell(x + Math.cos(a)*q, y + Math.sin(a)*q, z + 1, .05 + .04*hh(seed, k, 23), .05 + .03*hh(seed, k, 24), 1.1, k % 3 ? 'ember' : 'char', NN)); } };
  const kettle = (s, x, y, z) => s.push(ell(x, y, z + 2, .12, .11, 2.4, 'soot'), cyl(x, y, .07, z + 3.8, z + 4.4, 'iron', NL), rod([x - .1, y, z + 4], [x, y, z + 7], .35, 'iron', NL), rod([x, y, z + 7], [x + .1, y, z + 4], .35, 'iron', NL), rod([x + .1, y, z + 2.4], [x + .19, y - .02, z + 4], .5, 'soot', NL));
  const boughs = (s, x, y, r, seed, m) => { for (let k = 0; k < 6; k++){ const a = k/6*6.283 + hh(seed, k, 31)*.5; s.push(rod([x + Math.cos(a)*r, y + Math.sin(a)*r, .8], [x + Math.cos(a)*r*.1, y + Math.sin(a)*r*.1, 4 + hh(seed, k, 32)*2], .9, k % 2 ? 'char' : m || 'bark', NL)); } s.push(ell(x, y, .6, r*.75, r*.7, 1.2, 'ember', NN)); };
  const ringOf = (s, x, y, r, n, m, seed, big) => { for (let k = 0; k < n; k++){ const a = k/n*6.283 + hh(seed, k, 33)*.25; s.push(ell(x + Math.cos(a)*r, y + Math.sin(a)*r, .6, .1 + .04*hh(seed, k, 34), .09 + .03*hh(seed, k, 35), (big || 2) + 1.2*hh(seed, k, 36), m, NL)); } };
  MODELS.cx_hearth = v => { const s = [], k = v % 10, X = .5, Y = .5;
    if (k === 0){      /* the tombs: a warden's iron brazier on three splayed feet, its kettle on the rim */
      for (let i = 0; i < 3; i++){ const a = i/3*6.283 + .5; s.push(rod([X + Math.cos(a)*.34, Y + Math.sin(a)*.34, 0], [X + Math.cos(a)*.2, Y + Math.sin(a)*.2, 7], 1, 'iron')); }
      s.push(cone(X, Y, .22, .34, 5, 9, 'iron'), cyl(X, Y, .36, 9, 10, 'steel', NL)); coals(s, X, Y, 9.4, .3, 3); s.push(rod([X - .34, Y + .12, 10.6], [X + .34, Y + .12, 10.6], .4, 'iron', NL)); kettle(s, X + .16, Y + .12, 10.6); }
    else if (k === 1){      /* a temple: its own fire bowl of carved stone, lifted down on to a slab */
      s.push(box(.12, .12, 0, .88, .88, 2, 'pale'), box(.2, .2, 2, .8, .8, 3.4, 'marble', NL), cone(X, Y, .16, .36, 3.4, 9, 'marble'), cyl(X, Y, .38, 9, 10.4, 'gold', NL)); coals(s, X, Y, 9.8, .31, 5); }
    else if (k === 2){      /* wet ground: a holed bucket of coals stood up on bricks, clear of the damp */
      for (const [x, y] of [[.24, .3], [.62, .24], [.3, .66], [.66, .64]]) s.push(box(x, y, 0, x + .2, y + .12, 2.4, 'brick'), box(x + .02, y, 2.4, x + .2, y + .13, 4.6, 'brick', NL));
      s.push(cone(X, Y, .24, .31, 4.6, 12, 'iron')); for (let i = 0; i < 7; i++){ const a = i/7*6.283; s.push(sph(X + Math.cos(a)*.27, Y + Math.sin(a)*.27, 7.6, .8, 'ember', NN)); } s.push(cyl(X, Y, .32, 11.6, 12.6, 'rust', NL)); coals(s, X, Y, 12, .27, 7); }
    else if (k === 3){      /* under roots and leaves: no open fire; a copper spirit stove in a ring of river stones, moss tucked round it, and jars of glow */
      ringOf(s, X, Y, .36, 9, 'rstone', 9, 1.6); for (let i = 0; i < 5; i++){ const a = i*1.3 + .4; s.push(ell(X + Math.cos(a)*.3, Y + Math.sin(a)*.3, .3, .12, .1, 1.2, 'moss', NN)); }
      s.push(cyl(X, Y, .15, 0, 3.4, 'copper'), cyl(X, Y, .06, 3.4, 5, 'ember', NN)); for (const a of [.3, 2.4, 4.5]) s.push(rod([X + Math.cos(a)*.17, Y + Math.sin(a)*.17, 0], [X + Math.cos(a)*.12, Y + Math.sin(a)*.12, 6.4], .4, 'copper', NL)); kettle(s, X, Y, 6.2);
      for (const [x, y] of [[.12, .3], [.88, .62], [.34, .92]]) s.push(cyl(x, y, .07, 0, 5, 'glassteal'), sph(x, y, 2.6, 1.3, 'cx_glow', NN), cyl(x, y, .05, 5, 6, 'oak', NL)); }
    else if (k === 4){      /* a forge: a long-handled pan of coals raked out of the hearth, tongs laid across it */
      s.push(box(.1, .2, 0, .9, .8, 1.6, 'soot'), box(.16, .26, 1.6, .84, .74, 4.4, 'iron'), box(.2, .3, 4.4, .8, .7, 4.8, 'char', NN)); coals(s, .38, Y, 4.2, .19, 11); coals(s, .63, Y, 4.2, .19, 12);
      s.push(rod([.84, .5, 3.4], [1.2, .62, 5], .7, 'oak', NL), rod([.24, .84, 5], [.8, .24, 6.2], .45, 'steel', NL), rod([.3, .88, 5], [.78, .22, 6.2], .45, 'steel', NL)); }
    else if (k === 5){      /* the cold: a fire basket of iron bands on a stone, hides laid close round it */
      for (let i = 0; i < 5; i++){ const a = i/5*6.283 + .3; s.push(ell(X + Math.cos(a)*.4, Y + Math.sin(a)*.38, .2, .2, .16, 1.3, i % 2 ? 'leather' : 'sackcloth', NL)); }
      s.push(cyl(X, Y, .3, 0, 2, 'rstone')); for (let i = 0; i < 9; i++){ const a = i/9*6.283; s.push(rod([X + Math.cos(a)*.18, Y + Math.sin(a)*.18, 2], [X + Math.cos(a)*.29, Y + Math.sin(a)*.29, 12], .6, 'iron', i ? NL : {})); }
      for (const [z, r] of [[5, .22], [9, .265], [12, .3]]) for (let i = 0; i < 9; i++){ const a = i/9*6.283, b = a + .7; s.push(rod([X + Math.cos(a)*r, Y + Math.sin(a)*r, z], [X + Math.cos(b)*r, Y + Math.sin(b)*r, z], .5, 'iron', NL)); }
      s.push(rod([.4, .4, 4], [.62, .56, 13], 1.1, 'bark', NL), rod([.62, .4, 4], [.42, .6, 12], 1, 'char', NL)); coals(s, X, Y, 6, .19, 13); }
    else if (k === 6){      /* a fort: a soldiers' mess fire, squared stones and a pot on its tripod */
      ringOf(s, X, Y, .35, 8, 'rstone', 15, 2.6); boughs(s, X, Y, .26, 16, 'newwood'); for (let i = 0; i < 3; i++){ const a = i/3*6.283 + .9; s.push(rod([X + Math.cos(a)*.44, Y + Math.sin(a)*.44, 0], [X, Y, 23], .7, 'oak')); }
      s.push(rod([X, Y, 21], [X, Y, 14], .3, 'iron', NL), ell(X, Y, 11, .17, .16, 3.2, 'soot'), cyl(X, Y, .17, 13, 14, 'iron', NL), cyl(X, Y, .14, 13.8, 14.2, 'ochre', NN)); }
    else if (k === 7){      /* a mine: pit props burnt in the bottom half of an ore tub */
      s.push(cone(X, Y, .3, .38, .8, 6, 'iron'), cyl(X, Y, .39, 5.6, 6.8, 'steel', NL), box(.16, .42, 0, .84, .58, 1, 'oak', NL)); for (const [x, y, x1, y1] of [[.24, .4, .74, .62], [.3, .68, .7, .3], [.5, .24, .52, .78]]) s.push(rod([x, y, 6.4], [x1, y1, 8.6], .8, 'char', NL)); s.push(ell(X, Y, 6.8, .33, .31, 1.6, 'ember', NN)); }
    else if (k === 8){      /* a giant's hall: a fire laid in a drinking bowl as wide as a cartwheel */
      s.push(ell(X, Y, 0, .3, .28, 1.4, 'bone'), cone(X, Y, .26, .46, 1, 6.4, 'bone'), cyl(X, Y, .47, 6.2, 7.2, 'bronze', NL)); for (let i = 0; i < 6; i++){ const a = i/6*6.283; s.push(sph(X + Math.cos(a)*.44, Y + Math.sin(a)*.44, 4.4, .8, 'bronze', NN)); } boughs(s, X, Y, .32, 19); s.push(ell(X, Y, 6.6, .36, .34, 1.4, 'ember', NN), rod([.26, .42, 7.4], [.74, .6, 9], 1.1, 'char', NL), rod([.36, .72, 7.4], [.62, .28, 9], 1, 'bark', NL)); }
    else { ringOf(s, X, Y, .36, 7, 'rstone', 23, 3.4); boughs(s, X, Y, .27, 24); }      /* rough rock: a ring of what stones lay about, dead boughs leant together */
    return {w: 1, h: 1, solids: s}; };
  /* a hero's own corner beside their bed: the pack off the road, the bedroll's straps, boots, and what their calling carries
     leant where a hand finds it in the dark (v 0 to 8 by calling; from 9, their arms on them) */
  MODELS.cx_campkit = v => { const s = [], k = v % 9, arms = v < 9, C = ['cblue', 'cochre', 'cred', 'cgreen', 'soot', 'cpurple', 'dark', 'cream', 'russet'][k];
    s.push(ell(.4, .36, 4.4, .2, .16, 5, k === 2 ? 'leather' : k === 4 ? 'soot' : 'cx_tarp'), ell(.4, .36, 8.6, .17, .14, 2, C, NL), rod([.24, .34, 10.6], [.56, .34, 10.6], 1.5, C), rod([.34, .5, 1.4], [.34, .47, 9], .4, 'leather', NL), rod([.48, .5, 1.4], [.48, .47, 9], .4, 'leather', NL), box(.36, .5, 3, .46, .53, 5.4, 'leather', NL));
    for (const x of [.62, .74]) s.push(ell(x, .72, .8, .05, .09, 1.2, 'leather', NL), cyl(x, .66, .045, .6, 4.4, 'leather', NL));      /* boots, side by side */
    const shield = (m, b) => s.push(obox([.7, .34, 6], [.94, .1, 0], [0, .3, .95], [-.1, .95, -.3], .15*K, 5.6, .7, m), obox([.7, .36, 6], [.94, .1, 0], [0, .3, .95], [-.1, .95, -.3], .05*K, 4.6, .9, b, NL));
    if (k === 0){ s.push(ell(.4, .36, 13, .09, .09, 2.4, 'steel', NL), cyl(.4, .36, .1, 11.6, 12.2, 'steel', NL)); if (arms){ shield('steel', 'cblue'); s.push(rod([.2, .62, 0], [.24, .3, 15], .6, 'steel'), rod([.16, .32, 12.6], [.32, .3, 12.6], .5, 'gold', NL)); } }
    else if (k === 1){ s.push(ell(.4, .36, 13, .09, .09, 2.4, 'gold', NL)); if (arms){ shield('cream', 'gold'); s.push(rod([.18, .62, 0], [.24, .3, 15], .7, 'oak'), box(.16, .22, 13, .34, .36, 17, 'steel')); } }
    else if (k === 2){ s.push(ell(.4, .38, 9.6, .22, .18, 2.4, 'bark', NL)); if (arms) s.push(rod([.72, .62, 0], [.6, .24, 19], .75, 'oak'), box(.46, .19, 13.4, .76, .25, 18.6, 'steel'), box(.42, .2, 12.4, .5, .24, 19.6, 'steel', NL), box(.72, .2, 12.4, .8, .24, 19.6, 'steel', NL)); }
    else if (k === 3){ s.push(cyl(.66, .34, .065, 0, 9, 'leather')); for (const [x, y] of [[.63, .32], [.68, .32], [.66, .37]]) s.push(rod([x, y, 8], [x, y, 12], .3, 'cream', NL)); if (arms) for (let i = 0; i < 6; i++){ const a = i/6, b = (i + 1)/6, q = t => [.2 - Math.sin(t*Math.PI)*.12, .58 - t*.3, 1 + t*19]; s.push(rod(q(a), q(b), .6, 'oak', i ? NL : {})); if (!i) s.push(rod([.2, .58, 1], [.2, .28, 20], .2, 'cream', NN)); } }
    else if (k === 4){ for (let i = 0; i < 8; i++){ const a = i/8*6.283, b = a + .8; s.push(rod([.7 + Math.cos(a)*.11, .36 + Math.sin(a)*.1, 1], [.7 + Math.cos(b)*.11, .36 + Math.sin(b)*.1, 1.4], .7, 'rope', NL)); } if (arms) s.push(rod([.2, .66, .8], [.36, .74, .8], .45, 'steel'), rod([.24, .58, .8], [.42, .66, .8], .45, 'steel', NL), sph(.2, .66, .9, .6, 'gold', NL)); }
    else if (k === 5 || k === 6){ const m = k === 5 ? 'cblue' : 'cpurple'; s.push(box(.6, .26, 0, .84, .44, 1.6, m), box(.62, .28, 1.6, .82, .45, 3, k === 5 ? 'cred' : 'soot', NL), box(.61, .27, 3, .8, .42, 4.2, 'cream', NL), cyl(.72, .35, .035, 4.2, 7, 'cream', NL), cone(.72, .35, .02, 0, 7, 9, 'fire', NN)); if (arms) s.push(rod([.16, .64, 0], [.22, .26, 22.6], .65, 'oak'), sph(.22, .25, 23.4, k === 5 ? 1.7 : 1.9, k === 5 ? 'cx_glow' : 'bone', NL)); }
    else if (k === 7){ s.push(box(.58, .24, 0, .86, .44, 5, 'cream'), box(.7, .43, 1.4, .74, .45, 4, 'cred', NN), box(.66, .43, 2.2, .78, .45, 3.2, 'cred', NN), cyl(.62, .56, .035, 0, 3.4, 'glassrose', NL)); if (arms) s.push(rod([.18, .62, 0], [.24, .3, 13], .6, 'oak'), sph(.24, .29, 14.4, 1.7, 'gold')); }
    else { s.push(ell(.7, .34, 5, .12, .06, 5, 'oak'), sph(.7, .39, 4.4, .9, 'dark', NN), rod([.7, .34, 9], [.66, .3, 19], .6, 'wood'), box(.62, .28, 17.6, .7, .32, 19.6, 'oak', NL)); if (arms) s.push(rod([.18, .62, 0], [.22, .32, 13], .5, 'steel'), rod([.15, .34, 11], [.29, .33, 11], .45, 'gold', NL)); }
    return {w: 1, h: 1, solids: s}; };
  /* what a camp in that kind of place has at its edge: how the night is made bearable there */
  MODELS.cx_campmark = v => { const s = [], k = v % 10, wax = (x, y, h, lit) => { s.push(cyl(x, y, .045, 0, h, 'cream'), ell(x, y, .2, .08, .07, .6, 'cream', NN)); if (lit !== false) s.push(cone(x, y, .028, 0, h, h + 2.6, 'fire', NN)); };
    if (k === 0){ s.push(box(.24, .14, 0, .76, .3, 3, 'oak'), obox([.5, .2, 9], [1, 0, 0], [0, .16, .98], [0, .98, -.16], .16*K, 6.4, .7, 'wood'), box(.47, .2, 8, .53, .24, 14, 'gold', NL), box(.42, .2, 11, .58, .24, 12, 'gold', NL)); wax(.2, .46, 5); wax(.36, .54, 3); wax(.56, .48, 6.4); wax(.74, .56, 3.6); wax(.84, .4, 5); s.push(ell(.5, .74, .8, .12, .09, 1.4, 'bronze'), ell(.5, .74, 2, .07, .05, .7, 'ember', NN)); }      /* a vigil kept for whoever lies here */
    else if (k === 1){ s.push(box(.2, .5, 0, .8, .8, 3, 'oak'), ell(.5, .65, 3.6, .28, .13, 1.4, 'cred'), box(.24, .2, 0, .3, .28, 13, 'oak'), box(.7, .2, 0, .76, .28, 13, 'oak'), box(.2, .14, 13, .8, .34, 14, 'wood'), box(.36, .16, 14, .52, .3, 15, 'cream', NL), cyl(.66, .24, .05, 14, 16.4, 'brass', NL), cone(.66, .24, .03, 0, 16.4, 19, 'fire', NN)); }      /* a kneeler, its book open and a lamp lit */
    else if (k === 2){ for (const x of [.12, .88]) s.push(rod([x, .36, 0], [x, .5, 17], .7, 'oak'), rod([x, .64, 0], [x, .5, 17], .7, 'oak', NL)); s.push(rod([.08, .5, 17], [.92, .5, 17], .7, 'oak')); for (const [x, m, h] of [[.24, 'cblue', 7], [.4, 'cream', 9], [.58, 'cochre', 6], [.74, 'cred', 8]]) s.push(box(x - .055, .47, 17 - h, x + .055, .53, 17.4, m, NL)); for (const x of [.3, .46, .66]) s.push(rod([x, .84, 0], [x, .84, 6], .4, 'bark', NL), ell(x, .84, 6.8, .06, .08, 1.4, 'leather', NL)); }      /* stockings and boots hung to dry */
    else if (k === 3){ s.push(rod([.3, .5, 0], [.34, .46, 22], .9, 'bark'), rod([.34, .46, 22], [.7, .44, 24], .7, 'bark', NL), ell(.3, .5, .4, .16, .13, 1.4, 'moss', NN)); for (const [x, z, r] of [[.46, 15, .06], [.6, 12, .07], [.7, 17, .055]]) s.push(rod([x, .45, z + 4], [x, .45, 23], .25, 'rope', NN), cyl(x, .45, r, z, z + 4.4, 'glassteal'), sph(x, .45, z + 2.2, 1.2, 'cx_glow', NN)); for (const [x, y] of [[.2, .74], [.3, .8]]) s.push(cone(x, y, .02, .07, 0, 6, 'moss', NL)); }      /* a crook hung with jars of glow */
    else if (k === 4){ s.push(cyl(.34, .36, .15, 0, 7, 'iron'), cyl(.34, .36, .16, 5, 6, 'steel', NL)); for (const [x, y] of [[.28, .32], [.4, .36], [.33, .43]]) s.push(sph(x, y, 7.4, 1.4, 'ember', NN)); s.push(rod([.56, .7, .8], [.9, .3, .8], .5, 'steel'), rod([.6, .74, .8], [.88, .26, .8], .5, 'steel', NL), box(.6, .5, 0, .84, .7, 2, 'leather'), box(.62, .5, 2, .82, .7, 4, 'oak', NL)); }      /* a pail of hot stones for the beds' feet, bellows and tongs */
    else if (k === 5){ for (const y of [.3, .62]) s.push(rod([.06, y, 1], [.94, y, 1], .8, 'oak'), rod([.94, y, 1], [1.02, y, 5], .8, 'oak', NL)); s.push(box(.12, .28, 2, .86, .64, 3.2, 'wood'), ell(.36, .45, 5.4, .24, .18, 3.4, 'leather'), ell(.62, .46, 4.8, .2, .16, 2.8, 'cream', NL), rod([.3, .26, 4], [.34, .64, 4], .35, 'rope', NN), cyl(.3, .84, .1, 0, 5, 'oak'), cyl(.3, .84, .09, 5, 5.6, 'ice', NL)); }      /* a hand sled of hides, snow in the pail to melt */
    else if (k === 6){ s.push(rod([.5, .4, 0], [.5, .4, 20], .9, 'oak'), rod([.16, .4, 15], [.84, .4, 15], .7, 'oak', NL)); for (const [x, m, b] of [[.26, 'cred', 'gold'], [.72, 'cblue', 'steel']]) s.push(obox([x, .46, 9], [1, 0, 0], [0, 0, 1], [0, 1, 0], .13*K, 4.6, .8, m), sph(x, .52, 9, 1, b, NL)); s.push(obox([.62, .38, 18], [1, 0, 0], [0, 0, 1], [0, 1, 0], .13*K, 1.8, .4, 'cred'), cyl(.24, .8, .12, 1, 5, 'grey'), box(.1, .74, 0, .38, .86, 1.4, 'oak', NL)); }      /* shields on their cross, a whetstone under it */
    else if (k === 7){ s.push(rod([.3, .3, 0], [.3, .3, 21], 1.3, 'bark'), rod([.3, .3, 19], [.7, .3, 19], .8, 'oak', NL), rod([.3, .3, 12], [.52, .3, 19], .6, 'oak', NL)); for (const [x, z] of [[.5, 11], [.68, 13]]) s.push(rod([x, .3, z + 4], [x, .3, 19], .25, 'iron', NN), cyl(x, .3, .055, z, z + 4, 'glassamber'), cyl(x, .3, .06, z + 3.6, z + 4.6, 'iron', NL)); s.push(rod([.7, .84, 0], [.42, .56, 9], .7, 'oak'), rod([.32, .62, 7], [.54, .48, 10], .7, 'steel'), rod([.84, .72, 0], [.5, .5, 9], .7, 'oak', NL), box(.44, .44, 8, .56, .56, 10.4, 'iron', NL)); }      /* lamps on a pit prop, the picks leant to it */
    else if (k === 8){ s.push(rod([.36, .6, 0], [.42, .4, 27], 1.7, 'bone'), ell(.43, .36, 30, .17, .07, 5, 'bone'), rod([.42, .4, 20], [.76, .44, 21], .6, 'oak', NL), rod([.72, .44, 21], [.72, .44, 14], .3, 'rope', NL)); kettle(s, .72, .44, 7); s.push(ell(.36, .6, .4, .18, .14, 1.6, 'rstone', NL)); }      /* a giant's spoon stood up for a pot-hook */
    else { for (let i = 0; i < 3; i++){ const a = i/3*6.283 + .4; s.push(rod([.42 + Math.cos(a)*.26, .42 + Math.sin(a)*.26, 0], [.42, .42, 18], .7, 'bark')); } for (const [x, m] of [[.32, 'cream'], [.46, 'cochre']]) s.push(rod([x, .46, 9], [x, .44, 16], .25, 'rope', NN), ell(x, .48, 7, .07, .06, 3.4, m), ell(x, .5, 3.6, .045, .05, 1.4, m, NL)); boughs(s, .78, .76, .16, 41); s.pop(); }      /* the day's snaring hung out of the damp */
    return {w: 1, h: 1, solids: s}; };
}
