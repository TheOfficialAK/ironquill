/* The dungeons' doorways, the vault's chest and a trap made safe (world growth 3; the user, 23 Dec: "more in each place";
   his dungeon atlas's open door, broken door, portcullis, treasure chest and looted chest). Before, every room's mouth was
   a bare gap in the wall, and the vault's chest stayed shut after the party had emptied it. Solids of the props'
   ray-caster, registered into propart's MODELS by doorProps (called at its end), so this file imports nothing of it.
     door<n>    a frame across n 2 to 4 cells of a passage's mouth, built along x, its face to the room on +y. Look (v's
                low bits): the style (gateart.js GATE_STYLES) + 8 * the kind (DOOR_KINDS):
                leaves     the frame its two leaves hang in       broken     the frame of a door burst in
                raised     a portcullis up in its slot, its points showing under the lintel
                bare       the frame alone, its hinges rusted (a mine's: its props and cap beam)
     doorleaf   one leaf, its cells the frame's and the one behind, hung on the wall at x 0. Look: the style + 8 * the side
                (LEAF_SIDES: 1 hung on the other wall) + 16 * the form (LEAF_FORMS) + 64 for a three-cell doorway's longer
                leaf. Pose: 0 ajar to DOOR_FRAMES back flat along the passage's wall, out of everyone's way
                whole      planks or plates, its bands and ring       torn      hanging split from its hinge
                boards     what is left of it leant on the wall, chips on the floor
     dunchest   the vault's chest: 0 shut, 1 to 3 its lid going up, 4 open on its gold, 5 emptied */
import { GATE_STYLES } from './gateart.js';
export const DOOR_KINDS = ['leaves', 'broken', 'raised', 'bare'], LEAF_FORMS = ['whole', 'torn', 'boards'], DOOR_N = [2, 4], DOOR_FRAMES = 3, CHEST_FRAMES = 5;
export const doorLook = (style, kind) => Math.max(0, GATE_STYLES.indexOf(style)) + 8*Math.max(0, DOOR_KINDS.indexOf(kind));
export const leafLook = (style, side, form, n) => Math.max(0, GATE_STYLES.indexOf(style)) + 8*side + 16*Math.max(0, LEAF_FORMS.indexOf(form)) + (n > 2 ? 64 : 0);
const J = .2, H = 34;
/* how far into its cell (x) a leaf swung back flat reaches at its hinge and its end, for the check */
export const leafReach = side => side ? [1 - J + .02 - .095] : [J - .02 + .095];
export function doorProps(MODELS, P){ const {box, cyl, cone, rod, sph} = P, NL = {noLine: true};
  const S = [      // the frame, the leaves, their bands, the keystone
    {f: 'stone', d: 'oak', b: 'iron'}, {f: 'bark', d: 'wood', b: 'leaf'}, {f: 'pale', d: 'iron', b: 'snow'}, {f: 'basalt', d: 'iron', b: 'rust'},
    {f: 'marble', d: 'bronze', b: 'gold'}, {f: 'basalt', d: 'black', b: 'crimson'}, {f: 'oak', d: 'wood', b: 'iron'}, {f: 'brick', d: 'oak', b: 'rust'}];
  function door(n, v){ const st = v & 7, kind = DOOR_KINDS[(v >> 3) & 3], M = S[st], Y = 0, s = [], mid = n/2, y0 = Y + .34, y1 = Y + .74;
    /* the jambs on their plinths, a worn step between them, and the arch over: haunches stepping in to a keystone */
    for (const [a, b] of [[0, J], [n - J, n]]){
      if (st === 4) s.push(cyl((a + b)/2, Y + .54, .13, 2, H, M.f)); else s.push(box(a, y0, 0, b, y1, H, M.f));
      s.push(box(a - .02, y0 - .05, 0, b + .02, y1 + .05, 3, M.f), box(a - .02, y0 - .04, H - 2, b + .02, y1 + .04, H + .6, M.f));
      if (st === 7 || st === 0) for (let z = 7; z < H - 3; z += 6) s.push(box(a - .008, y0 - .012, z, b + .008, y1 + .012, z + .6, st ? 'pale' : 'dark', NL));      // its courses
      if (st === 1) for (let k = 0; k < 4; k++) s.push(rod([(a + b)/2 + (k % 2 ? .09 : -.09), y1, k*8.4], [(a + b)/2 + (k % 2 ? -.09 : .09), y1, k*8.4 + 8.4], 1.5, 'bark')); }
    s.push(box(J, y0 + .04, 0, n - J, y1 - .04, .5, 'dark', NL));
    if (st === 6){ s.push(box(-.06, y0 - .02, H, n + .06, y1 + .02, H + 4.5, 'oak')); for (const [x, d] of [[J, 1], [n - J, -1]]) s.push(rod([x, Y + .54, H - 8], [x + d*.34, Y + .54, H], 1.7, 'wood'));      // a timbered drift: the cap beam on its braces
      for (const x of [J/2, n - J/2]) s.push(sph(x, y1 + .03, H + 2.2, 1, 'iron', NL)); }
    else { s.push(box(-.03, y0 - .02, H + .4, n + .03, y1 + .02, H + 5, M.f), box(.06, y0 - .04, H + 5, n - .06, y1 + .04, H + 6, st === 2 ? 'snow' : st === 1 ? 'leaf' : 'dark', NL));
      for (const [x, d] of [[J, 1], [n - J, -1]]){ s.push(box(Math.min(x, x + d*.2), y0 + .02, H - 4, Math.max(x, x + d*.2), y1 - .02, H + .5, M.f), box(Math.min(x, x + d*.42), y0 + .02, H - 1.6, Math.max(x, x + d*.42), y1 - .02, H + .5, M.f)); }      // the arch's haunches
      s.push(box(mid - .13, y0 - .05, H - 1.4, mid + .13, y1 + .06, H + 7.4, M.f)); }      // the keystone
    const ky = y1 + .08, kz = H + 3.4;      // what is cut on it, by the place
    if (st === 0){ s.push(sph(mid, ky, kz + .6, 3, 'pale'), box(mid - .05, ky, kz - 2.6, mid + .05, ky + .06, kz - 1, 'pale', NL)); for (const d of [-.05, .05]) s.push(sph(mid + d, ky + .09, kz + .7, .75, 'black', NL)); }      // a skull
    if (st === 1) for (let x = .15; x < n; x += .3) s.push(sph(x, Y + .54 + (x*7 % 1 - .5)*.3, H + 6 + (x*5 % 1)*1.4, 2, 'leaf', NL));
    if (st === 2) for (let x = J + .1; x < n - J; x += .28) s.push(cone(x, y1, .035, .005, H - 1.5 - (x*13 % 3), H + 1, 'lampglass', NL));
    if (st === 3){ s.push(box(mid - .07, ky - .02, kz - 2.4, mid + .07, ky + .02, kz + 2.6, 'ember', {noLine: true, noShadow: true})); }
    if (st === 4) s.push(sph(mid, ky, kz, 2.3, 'gold'));
    if (st === 5){ for (let x = .25; x < n; x += .5) s.push(cone(x, Y + .54, .055, .005, H + 6, H + 11, 'black')); s.push(rod([mid - .08, ky, kz - 2], [mid + .08, ky, kz + 2], .7, 'crimson', NL), rod([mid + .08, ky, kz - 2], [mid - .08, ky, kz + 2], .7, 'crimson', NL)); }
    if (st === 7) s.push(cyl(mid, ky, .06, kz - 1.4, kz + 1.4, 'rust'));
    if (kind === 'raised'){ for (let x = J + .14; x < n - J - .05; x += .22) s.push(box(x - .035, Y + .5, H - 6, x + .035, Y + .58, H + .5, 'iron', NL), cone(x, Y + .54, .035, .004, H - 6, H - 8.4, 'steel', NL)); s.push(box(J, Y + .49, H - 3.6, n - J, Y + .59, H - 2.4, 'iron'));
      s.push(cyl(n - J - .02, y1 + .06, .07, 12, 15, 'iron'), rod([n - J - .02, y1 + .06, 14], [n - J - .02, y1 + .02, H], .7, 'steel', NL)); }      // the chain that holds it, on its cleat
    if (kind === 'bare' && st !== 6) for (const x of [J, n - J]) for (const z of [7, 23]) s.push(cyl(x, y0 + .02, .05, z, z + 2, 'rust', NL));
    return {w: n, h: 1, solids: s, dims: {top: H}}; }
  /* a leaf on its hinge by the jamb, turned back along the passage: hung on the wall at x 0 (d 1) or x 1 (d -1) */
  function leaf(v, pose){ const st = v & 7, d = v & 8 ? -1 : 1, form = LEAF_FORMS[(v >> 4) & 3], M = S[st], L = v & 64 ? 1.28 : .8, s = [], hx = d > 0 ? J - .02 : 1 - J + .02, hy = 1.36, wood = M.d === 'oak' || M.d === 'wood';
    if (form === 'boards'){ for (const [a, z, m] of [[.1, 25, 0], [.24, 18, 1], [.4, 22, 0], [.56, 12, 1]]) s.push(rod([hx + d*.36, hy - a, .7], [hx + d*.02, hy - a - .06, z], 2, m && wood ? (M.d === 'oak' ? 'wood' : 'oak') : M.d));
      for (const [a, b] of [[.5, .2], [.66, .5], [.42, .9]]) s.push(rod([hx + d*a, b, .5], [hx + d*(a + .16), b + .07, .5], .8, wood ? 'wood' : M.d, NL)); s.push(cyl(hx, hy, .055, 22, 25, 'rust', NL)); return {w: 1, h: 2, solids: s}; }
    const f = Math.min(DOOR_FRAMES, pose)/DOOR_FRAMES, t = form === 'torn' ? .84 : d > 0 ? .62 + .38*f : .7 + .3*f, a = t*Math.PI/2, cx = Math.cos(a)*d, cy = -Math.sin(a), len = L, N = Math.round(len/.13), w = .075;
    for (let i = 0; i < N; i++){ const u = (i + .5)*len/N, x = hx + cx*u, y = hy + cy*u, q = i/N, z1 = form === 'torn' ? (H - 5)*(1 - Math.max(0, q - .3)*1.05) + ((i*7) % 5) - 2 : H - 4;
      s.push(box(x - w, y - w, .7, x + w, y + w, z1, i % 3 === 1 && wood ? (M.d === 'oak' ? 'wood' : 'oak') : M.d, {noLine: i > 0 && i < N - 1}));
      for (const z of [6, 22]) if (z1 > z + 2) s.push(box(x - w - .02, y - w - .02, z, x + w + .02, y + w + .02, z + 2, M.b === 'leaf' ? 'bark' : M.b, NL)); }
    if (form === 'whole'){ const e = len*.8; for (const q of [-1, 1]) s.push(sph(hx + cx*e + q*.1, hy + cy*e, 14.5, 1.3, 'gold', NL)); }      // its ring, either face
    for (const z of [7, 23]) s.push(cyl(hx, hy, .06, z - 1, z + 2.4, 'iron', NL));
    return {w: 1, h: 2, solids: s}; }
  const ids = ['doorleaf']; for (let n = DOOR_N[0]; n <= DOOR_N[1]; n++){ MODELS['door' + n] = v => door(n, v | 0); ids.push('door' + n); }
  MODELS.doorleaf = (v, sd, c, pose) => leaf(v | 0, pose | 0);
  MODELS.dunchest = (v, sd, c, pose) => { const s = [], f = pose | 0, M = S[v & 7], b = v & 7 ? M.b === 'leaf' ? 'bronze' : M.b === 'snow' ? 'steel' : M.b === 'crimson' ? 'gold' : M.b : 'iron', wd = (v & 7) === 5 ? 'black' : 'oak';
    const x0 = .14, x1 = .86, y0 = .28, y1 = .74, Z = 8.5, up = f <= 0 ? 0 : Math.min(1, f/3);
    s.push(box(x0, y0, 0, x1, y0 + .06, Z, wd), box(x0, y1 - .06, 0, x1, y1, Z, wd), box(x0, y0, 0, x0 + .06, y1, Z, wd), box(x1 - .06, y0, 0, x1, y1, Z, wd), box(x0, y0, 0, x1, y1, 1.2, 'char'));
    for (const x of [x0 + .1, x1 - .1]) s.push(box(x - .04, y0 - .015, 0, x + .04, y0 + .02, Z + .2, b, NL), box(x - .04, y1 - .02, 0, x + .04, y1 + .015, Z + .2, b, NL));
    for (const x of [x0, x1]) s.push(box(x - .02, y1 - .05, 0, x + .02, y1 + .02, Z + .2, b, NL)); s.push(box(x0 - .01, y1 - .02, Z - 1.4, x1 + .01, y1 + .012, Z + .1, b, NL));
    // the lid: a round top, tipping back on its hinge as it goes up
    const R = (y1 - y0)/2, K = 7; for (let i = 0; i <= K; i++){ const q = i/K*Math.PI, ly = y1 - R + Math.cos(q)*R*.93, lz = Math.sin(q)*4.6, a = up*1.75, dy = ly - y0, py = y0 + dy*Math.cos(a) - lz/16*Math.sin(a)*.62, pz = Z + lz*Math.cos(a) + dy*16*Math.sin(a)*.86;
      s.push(rod([x0, py, pz], [x1, py, pz], 1.35, wd, {noLine: i > 0 && i < K})); for (const x of [x0 + .1, x1 - .1]) s.push(rod([x - .045, py + .004, pz + .25], [x + .045, py + .004, pz + .25], 1.5, b, NL)); }
    if (f === 0) s.push(box(.44, y1 - .01, Z - 3, .56, y1 + .05, Z + 1.6, 'gold'), sph(.5, y1 + .06, Z - .8, .55, 'black', NL));      // its lock
    if (f >= 2 && f <= 4){ for (let i = 0; i < 16; i++){ const x = .24 + (i % 6)*.105, y = .37 + ((i*5) % 4)*.09, h = Z - 1.4 + ((i*7) % 5)*.7; s.push(sph(x, y, h, 1.5, 'gold', NL)); }
      s.push(sph(.36, .5, Z + 1.4, 1.2, 'velvetb', NL), sph(.62, .56, Z + 1.2, 1.2, 'velvet', NL), cone(.7, .42, .05, .08, Z, Z + 3, 'gold', NL)); }      // its gold, a stone or two, a cup
    if (f === 5){ s.push(box(x0 + .06, y0 + .06, 1.2, x1 - .06, y1 - .06, 1.6, 'velvet', NL)); for (const [x, y] of [[.34, .5], [.66, .44]]) s.push(sph(x, y, 2, .7, 'gold', NL)); s.push(box(.42, y1 + .12, 0, .54, y1 + .2, 1, 'gold', NL)); }      // its lining, a coin or two missed, the lock on the floor
    return {w: 1, h: 1, solids: s, dims: {top: 12}}; };
  return ids.concat('dunchest'); }
