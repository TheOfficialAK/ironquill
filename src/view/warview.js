/* The Ashfall War seen (AW2, AW3; view only: it reads the war, never writes it, sim/war.js). The field in the game's own
   projection (16 x 8 a cell), its ground painted by the game's own painter (view/ground.js) a chunk at a time within a
   budget, a coarse overview for the far camera (about a quarter of the usual zoom, the design's section 7); the works and
   the field's dressing as 3D models (view/propart.js); the companies as blocks of rigged figures, at most WV.figs drawn at
   once, fewer and simpler the farther out (WV.lod); the heroes one by one; Ashgrave over it all.

   PLACEHOLDER ART (the user's rule: never shipped): until the reference sheets land in docs/art/war/, Ashgrave is drawn
   here as his rig's skeleton (each part its own shape that moves and breaks: wings beating and folding, the neck and jaw,
   the foreclaws stepping, the tail sweeping, the flanks breathing, fire along the spine, the Ember Heart), the brood and
   the siege beasts stand in with old sprites, and the trebuchet and ballista are simple 3D stand-ins. Every placeholder is
   listed in PLACEHOLDER so the release check can refuse them. */
import { groundChunk, chunkBox, GROUND } from './ground.js';
import { art } from './propart.js';
import { rigDraw, figureStill } from './rig.js';
import { spr, speechBubble } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { EM_NAME } from './emeritusart.js';
import { warLine } from '../sim/wartalk.js';
import { gearLayers } from './gearart.js';
import { G as GK } from '../sim/warfield.js';
import { PARTS, coShare, WAR, WAVES } from '../sim/war.js';
import { ASH_K, loadWarArt, drawAshgraveArt, drawDrakeArt, drawFigArt, drawEngineArt, drawWallArt, drawWallPost } from './warart.js';
import { RANKS, place, rnd, idlePose, fightPose, walkPose, walkTo, jobOf, workAt as jobAt, drawCarried, drawLitter, crowAt, drawCrow, gathering } from './warranks.js';
import { wallPlan, wallAt, isBroken } from './warwalls.js';
import { hashSeed } from '../sim/rng.js';
import { wornOf, dressing, dressChunk, drawModel, drawHouse, newFrame, drawFieldFx, smokeSky, newMarks, noteMarks, drawMarks } from './warfx.js';

export const PLACEHOLDER = [];      /* (every placeholder replaced by the war's own art, view/warart.js; tools/police/war.mjs holds it empty) */
export const WV = {figs: 300, lod: [.42, .8], budget: 5, CH: 24, far: .5};
const TW = 16, TH = 8, T_FLOOR = 1, T_WATER = 3, T_VOID = 0;
const iso = (x, y) => [(x - y)*TW, (x + y)*TH];

/* the field as the ground painter reads a map: floor and water, the floor's kind (sim/scene.js SFK), the fords, the ash */
const MAPS = new WeakMap();
/* the country past the field's edge (iq-m5-452): PAST cells more on every side, so the ground runs on under the same painter
   and never stops at a straight line on black. The roads, the stream and its fords go on out as they left the field, wandering
   a little; the rest is grass, less trampled and burned the farther out; woods stand over it (beyond). View only */
const PAST = 48, WIDE = new WeakMap();
function wide(F){ let o = WIDE.get(F); if (o) return o; const W = F.W + PAST*2, H = F.H + PAST*2, N = W*H, g = new Uint8Array(N), wear = new Float32Array(N), burn = new Float32Array(N), R = wornOf(F), on = [GK.water, GK.ford, GK.road, GK.cobble, GK.bank];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++){ const x = c - PAST, y = r - PAST, i = r*W + c, ox = x < 0 ? -x : Math.max(0, x - F.W + 1), oy = y < 0 ? -y : Math.max(0, y - F.H + 1), out = Math.max(ox, oy); let cx = Math.max(0, Math.min(F.W - 1, x)), cy = Math.max(0, Math.min(F.H - 1, y));
    if (out){ if (ox) cy = Math.max(0, Math.min(F.H - 1, cy + Math.round(Math.sin(ox*.17)*Math.min(4, ox*.25)))); if (oy) cx = Math.max(0, Math.min(F.W - 1, cx + Math.round(Math.sin(oy*.13)*Math.min(4, oy*.2)))); }
    const j = cy*F.W + cx, k = F.g[j], n = (hashSeed(c, r) % 100)/100, f = Math.max(0, 1 - out/(12 + n*14)); g[i] = out && !(on.includes(k) && !(ox && oy)) ? GK.grass : k; wear[i] = out ? R.wear[j]*f : R.wear[j]; burn[i] = out ? R.burn[j]*f : R.burn[j]; }
  WIDE.set(F, o = {W, H, g, wear, burn}); return o; }
/* the woods out there: thin by the field, thick farther off, off the roads and the water; [x, y, v] by depth */
const WOODS = new WeakMap();
export function beyond(F){ let a = WOODS.get(F); if (a) return a; a = []; const O = wide(F), clear = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (O.g[(Math.floor(y) + dy + PAST)*O.W + Math.floor(x) + dx + PAST] !== GK.grass) return false; return true; };
  for (let y = -PAST + 3; y < F.H + PAST - 3; y += 4) for (let x = -PAST + 3; x < F.W + PAST - 3; x += 4){ const h = hashSeed('wood', F.seed, x, y), X = x + (h % 97)/33, Y = y + ((h >>> 8) % 97)/33, out = Math.max(-X, X - F.W, -Y, Y - F.H); if (out < 2.5 || ((h >>> 16) % 100)/100 > .1 + out*.035 || !clear(X, Y)) continue; a.push({k: 'tree', x: X, y: Y, v: h % 4, f: h % 2}); }
  WOODS.set(F, a); return a; }
function groundMap(F){
  let d = MAPS.get(F); if (d) return d;
  const O = wide(F), N = O.W*O.H, tiles = new Uint8Array(N), fk = new Uint8Array(N), ash = new Uint8Array(N), ford = [];
  const SFK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};
  for (let i = 0; i < N; i++){ const k = O.g[i]; tiles[i] = k === GK.water ? T_WATER : T_FLOOR;
    fk[i] = k === GK.road || k === GK.cobble ? SFK.cobble : k === GK.wall ? SFK.flag : k === GK.rock ? SFK.stone : k === GK.dirt || k === GK.mud || k === GK.ditch || k === GK.bank ? SFK.sand : k === GK.ash ? SFK.sand : SFK.grass;
    if (k === GK.ash) ash[i] = 2; if (k === GK.ford) ford.push(i); }
  d = {W: O.W, H: O.H, tiles, fk, ash, ford, cinder: true, wear: O.wear, burn: O.burn, kind: 'scene', props: F.props.filter(p => p.k === 'tree').concat(beyond(F)).map(p => ({x: p.x + PAST, y: p.y + PAST, type: 'oak'})), id: 'war' + F.seed};
  MAPS.set(F, d); return d;
}
/* the far camera's overview: a pixel a cell, its ground's colour with a little of each cell's own tone, drawn through the
   iso plane's own affine map with smoothing, so the far field reads as country, never as a grid of cells */
const OVER = new WeakMap();
const OCOL = [[93, 122, 58], [122, 102, 70], [79, 68, 48], [133, 127, 116], [85, 81, 76], [47, 93, 120], [107, 138, 146], [111, 106, 98], [138, 132, 120], [223, 231, 242], [62, 52, 40], [106, 90, 62], [143, 136, 122]];
function overview(F){
  let o = OVER.get(F); if (o) return o; if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); const D = wide(F), WR = D; c.width = D.W; c.height = D.H; const q = c.getContext('2d'), im = q.createImageData(D.W, D.H);
  const mx = (a, b, t) => a + (b - a)*Math.max(0, Math.min(1, t));
  for (let i = 0; i < D.W*D.H; i++){ const k = OCOL[D.g[i]] || OCOL[0], n = (((i*2654435761) >>> 24) & 15) - 8, w = WR.wear[i], b = WR.burn[i];      /* (worn and burned as the painted ground is, view/ground.js battleWorn) */
    let r = mx(k[0], 150, (w - .12)*1.6), gg = mx(k[1], 136, (w - .12)*1.6), bb = mx(k[2], 78, (w - .12)*1.6);
    if (w > .5){ r = mx(r, 96, (w - .5)*2.4); gg = mx(gg, 74, (w - .5)*2.4); bb = mx(bb, 50, (w - .5)*2.4); }
    if (b > .2){ const c = b > .62 ? [38, 33, 30] : [112, 106, 100]; r = mx(r, c[0], (b - .2)*2.2); gg = mx(gg, c[1], (b - .2)*2.2); bb = mx(bb, c[2], (b - .2)*2.2); }
    im.data[i*4] = r + n; im.data[i*4 + 1] = gg + n; im.data[i*4 + 2] = bb + n*.6; im.data[i*4 + 3] = 255; }
  q.putImageData(im, 0, 0); OVER.set(F, c); return c;
}
/* which 3D model stands for each kind of the field's things (the works and the dressing) */
export const MODEL = {palisade: 'palisade', wagon: 'wagon', tower: 'tower', gatehouse: 'tower', brazier: 'firepit', tree: 'oak', stakes: 'chevaux', standard: null, trebuchet: null, ballista: null};

/* figures for a company's kind, from the war's own sheets: the host faces the camera as it comes down the field, the realm's
   troops show their backs as they face it; a company's own colour in place of the realm's blue (a house's or a town's,
   from its name; the guild's own in its livery) */
const ART = {knights: 'knight', militia: 'militia', bowmen: 'crossbow', party: 'knight', cultist: 'spear', shield: 'spear', caller: 'firecaller', chosen: 'champion', standard: 'standard', hound: 'ashhound', wyrmling: 'wyrmling', siege: 'slagback'};
const COLS = ['#b8bcc4', '#2a6e3a', '#2c2830', '#5a6a2a', '#5a2a7a', '#1e5a6a', null, null];      /* houses' and towns' colours; null the realm's own blue; never a red or an orange, the Cult's (the coordinator, 30 Nov) */
const colOf = C => C.side ? null : C.ours ? '#b8902c' : COLS[hashSeed('war:co', C.name || C.kind) % COLS.length];
export class WarView {
  constructor(){ this.ents = new Map(); this.last = 0; loadWarArt(); }
  /* a cell's place on the screen for a camera and zoom (the finale lays its dust and the Company by it) */
  screenOf(x, y, cam, z, wv, wh){ const [cu, cv] = iso(cam[0], cam[1]), [u, v] = iso(x, y); return [(u - cu)*z + wv/2, (v - cv)*z + wh/2]; }
  /* draw the war W on g (its canvas wv x wh), the camera at cell cam = [x, y], zoom z */
  draw(g, W, cam, z, now, wv, wh, sky){
    this.wallY = W.F.wall + 4; const F = W.F, d = groundMap(F), [cu, cvv] = iso(cam[0], cam[1]), S = (x, y) => { const [u, v] = iso(x, y); return [(u - cu)*z + wv/2, (v - cvv)*z + wh/2]; };
    g.save(); g.fillStyle = '#1b1a16'; g.fillRect(0, 0, wv, wh); newFrame();
    // the ground: the overview far out, the painted chunks nearer (an unpainted chunk shows the overview under it)
    const O = overview(F); if (O){ const [x0, y0] = S(-PAST, -PAST); g.save(); g.imageSmoothingEnabled = true; g.setTransform(TW*z, TH*z, -TW*z, TH*z, x0, y0 + TH*z); g.drawImage(O, 0, 0); g.restore(); g.imageSmoothingEnabled = false; }
    if (z >= WV.far && GROUND.on){ const CH = WV.CH, dl = performance.now() + WV.budget;
      for (let r0 = -PAST; r0 < F.H + PAST; r0 += CH) for (let c0 = -PAST; c0 < F.W + PAST; c0 += CH){ const [u0, v0, u1, v1] = chunkBox(c0, r0, CH), a = (u0 - cu)*z + wv/2, b = (v0 - cvv)*z + wh/2;
        if (a > wv || b > wh || a + (u1 - u0)*z < 0 || b + (v1 - v0)*z < 0) continue;
        const sig = 7 + c0*31 + r0, C = groundChunk(d, c0 + PAST, r0 + PAST, CH, u0, v0 + PAST*2*TH, u1 - u0, v1 - v0, sig, dl);
        if (C && C.width) g.drawImage(dressChunk(F, C, c0, r0, u0, v0, CH), Math.round(a), Math.round(b), (u1 - u0)*z, (v1 - v0)*z); } }
    // a fog's veil on the ground only: what stands rises out of it (a veil over all made Ashgrave look see-through, the coordinator 30 Nov)
    { const K = sky || {}; if ((K.fog || 0) > .05){ g.fillStyle = `rgba(190,196,206,${Math.min(.35, K.fog*.4)})`; g.fillRect(0, 0, wv, wh); } }
    // his own fire's light on the ground round him, under what stands (laid over him it washed him pale)
    { const A = W.ash; if (A.state !== 'away' && A.state !== 'slain'){ const [x, y] = S(A.x, A.y), unb = A.state === 'unbound' || A.state === 'unbinding', f = .85 + .15*Math.sin(now*7), r = (unb ? 220 : 130)*z, G = g.createRadialGradient(x, y, 0, x, y, r);
      G.addColorStop(0, `rgba(${unb ? '255,140,50' : '255,110,40'},${(unb ? .34 : .16)*f})`); G.addColorStop(1, 'rgba(255,120,40,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = G; g.fillRect(x - r, y - r, r*2, r*2); g.restore(); } }
    // the lava lines the Unbound cracks open, the fire on the field
    const A = W.ash; for (const L of this.cine ? [] : A.lava || []){      /* (this.cine: the finale, every combat overlay hidden) */ const [ax, ay] = S(L.x0, L.y), [bx, by] = S(L.x1, L.y); g.strokeStyle = `rgba(255,${120 + 60*Math.sin(now*6)|0},40,${Math.min(1, L.t/4)})`; g.lineWidth = Math.max(2, 4*z); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
    // the war's own marks (view/warfx.js): scorch on his fire's line, torn earth where he landed, a broken company's ground
    if (!this.marks || this.marks.F !== F){ this.marks = newMarks(); this.marks.F = F; } noteMarks(this.marks, W, now); if (z >= WV.far) drawMarks(g, this.marks, S, z, wv, wh);
    // the view's own clock: at the war's pace, still while the war is paused, going on while a card waits (nobody stands frozen)
    { const real = Math.min(.1, Math.max(0, now - (this.last || now))); this.last = now; if (this.clockW !== W){ this.clockW = W; this.wt = W.t; this.wtAt = now; this.pace = 1; this.vt = 0; this.lullAt = null; }
      if (W.t !== this.wt){ const r = (W.t - this.wt)/Math.max(.02, now - this.wtAt); this.pace += (Math.min(6, r) - this.pace)*.3; this.wt = W.t; this.wtAt = now; }
      this.dt = this.still ? 0 : W.ask || W.over ? real : now - this.wtAt > .6 ? 0 : real*this.pace; this.vt += this.dt; if (W.lull > 0){ if (this.lullAt == null) this.lullAt = this.vt - (WAR.lull - W.lull); } else this.lullAt = null; }
    const quiet = this.lullAt == null ? -1 : this.vt - this.lullAt;      /* (seconds into the lull) */
    // everything that stands, by depth: props, figures, heroes, the captains, Ashgrave's shadow under all
    const items = [], far = z < WV.lod[0];
    const live = W.cos.filter(C => C.post != null && C.state !== 'broken').concat(W.host.filter(H => H.state !== 'gone'));
    const total = live.reduce((s, C) => s + Math.ceil(C.pool/Math.max(1, C.hpF)), 0), quota = Math.min(1, WV.figs/Math.max(1, total));
    // the lines' walls (view/warwalls.js): the host presses against
    // their outer side unless the post behind is burned or broken, and anything near one is drawn by which side of it it stands
    const workAt = (x, y) => wallAt(F, x, y);
    const posts = F.lines.flatMap(L => L.posts), broken = (x, y) => { let b = null, bd = 1e9; for (const P of posts){ const d = Math.abs(P.x - x) + Math.abs(P.y - y)*.5; if (d < bd){ bd = d; b = P; } } return b && (W.works[b.id] == null ? 1 : W.works[b.id]) < .3; };
    const key = (x, y, self) => { const w = self ? null : workAt(x, y); return w ? w.key + (y < w.y ? -.5 : .5) + (x + y)*1e-4 : x + y; };      /* (a long piece sorts by its line, not its middle) */
    for (const p of F.props){ const [sx, sy] = S(p.x, p.y); if (sx < -80 || sy < -120 || sx > wv + 80 || sy > wh + 60) continue; if (p.k === 'palisade' || p.k === 'wagon' || p.k === 'gatehouse' && Math.abs(p.x - .5 - F.gateX) < 1) continue; items.push([key(p.x, p.y), 0, p, sx, sy]); }
    for (const p of beyond(F)){ const [sx, sy] = S(p.x, p.y); if (sx > -80 && sy > -120 && sx < wv + 80 && sy < wh + 60) items.push([p.x + p.y, 0, p, sx, sy]); }
    this.burn = []; const DR = dressing(F), seen = (sx, sy, m = 120) => sx > -m && sy > -m && sx < wv + m && sy < wh + m*2;
    if (z >= WV.far) for (const o of DR.wrecks){ const [sx, sy] = S(o.x, o.y); if (seen(sx, sy)) items.push([key(o.x, o.y), 0, {wreck: o}, sx, sy]); }
    for (const o of DR.wall){ const [sx, sy] = S(o.x, o.y); if (seen(sx, sy, 60)) items.push([o.x + o.y, 0, {stone: o}, sx, sy]); }
    { const o = DR.gate, [sx, sy] = S(o.x, o.y); if (seen(sx, sy, 160)) items.push([o.x + o.y + 1, 0, {citygate: o}, sx, sy]); }
    if (z >= WV.far) for (const H of DR.houses){ const [sx, sy] = S(H.b.x, H.b.y); if (seen(sx, sy, 260)) items.push([H.b.x + H.b.y + H.b.w, 0, {house: H}, sx, sy]); }
    for (const sg of wallPlan(F).segs){ const [ax, ay] = S(sg.a[0], sg.a[1]), [bx, by] = S(sg.b[0], sg.b[1]); if (Math.max(ax, bx) < -80 || Math.min(ax, bx) > wv + 80 || Math.max(ay, by) < -40 || Math.min(ay, by) > wh + 160) continue;
      const mx = (sg.a[0] + sg.b[0])/2, my = (sg.a[1] + sg.b[1])/2; items.push([mx + my, 0, {wall: sg}, ax, ay, bx, by]); }
    if (far) for (const C of live){ const [sx, sy] = S(C.x, C.y); if (sx > -60 && sy > -60 && sx < wv + 60 && sy < wh + 60) items.push([C.x + C.y, 1, {C, block: true}, sx, sy]); }
    else { let drawn = 0; const worksY = L => x => F.lines[L] ? F.lines[L].y(Math.max(0, Math.min(F.W - 1, Math.round(x)))) : F.wall, shows = (sx, sy) => sx > -40 && sy > -60 && sx < wv + 40 && sy < wh + 40;
      if (this.ghosts && quiet < 0) this.adopt(W);
      for (const C of live){ const n = Math.ceil(C.pool/Math.max(1, C.hpF)), m = Math.max(n ? 1 : 0, Math.round(n*quota)), full = Math.max(m, Math.round(Math.ceil(C.max/Math.max(1, C.hpF))*quota)), cols = Math.ceil(Math.sqrt(full*2)), host = C.side === 1, gap = C.big ? 3 : host ? 1.15 : 1.35, line = C.post == null ? 2 : Math.floor(C.post/6); drawn += m;      /* (a rank keeps its width as it thins, so nobody is moved along when another falls) */
        const [cx, cy] = S(C.x, C.y), nearBy = cx > -520*z && cy > -420*z && cx < wv + 520*z && cy < wh + 420*z, lead = {};
        for (let i = 0; i < m; i++){ const [dx, dy, row] = place(C, i, cols, gap), job = quiet > 0 && !host ? jobOf(C, i, m, line) : null, at = job ? jobAt(C, i, job, quiet, worksY(line)) : null, fx = at ? at[0] : C.x + dx; let fy = at ? at[1] : host ? C.y - dy : C.y + dy;      /* (a block's ranks stack behind its front: the host's to the north, ours to the south) */
          if (host){ const w = workAt(fx, fy); if (w && fy > w.y - 1.2 && C.y < w.y + 2 && !broken(fx, w.y)) fy -= C.y - (w.y - 1.2) + .1; }
          const e = this.ent((host ? 'h' : 'd') + C.id + ':' + i); if (host && e.held && fy < e.wy && C.state !== 'flee') fy = e.wy; else e.held = 0;      /* (one who waited at the field's edge lets the rest come up to them) */
          if (!nearBy && !at){ e.wx = fx; e.wy = fy; e.vx = e.vy = 0; continue; }
          const v = walkTo(e, fx, fy, this.dt, Math.max(RANKS.run, (C.speed || 1)*1.6) + (quiet < 0 && this.vt < (e.late || 0) ? RANKS.haste : 0)); if (at) e.late = this.vt + 6;
          const [sx, sy] = S(e.wx, e.wy); if (job === 'bearA') lead.a = [sx, sy, at && at[3]]; if (job === 'bearB') lead.b = [sx, sy];
          if (shows(sx, sy)) items.push([key(e.wx, e.wy), 1, {C, i, e, v, row, at}, sx, sy]); }
        if (lead.a && lead.b && lead.a[2]) items.push([key(this.ent('d' + C.id + ':' + (m - 5)).wx, this.ent('d' + C.id + ':' + (m - 5)).wy) + .02, 1, {litter: lead}, lead.a[0], lead.a[1]]); }
      // far off, the next wave gathers where its ways begin; down among the fallen, the crows (view/warranks.js)
      if (quiet > 0 && !W.over && !this.cine){ this.ghosts = gathering(W, WAVES, quiet, WAR.lull).slice(0, Math.max(0, WV.figs - drawn));
        for (const o of this.ghosts){ const e = this.ent('g' + o.C.id + ':' + o.i), v = walkTo(e, o.x, o.y, this.dt), [sx, sy] = S(e.wx, e.wy); if (shows(sx, sy)) items.push([e.wx + e.wy, 1, {C: o.C, i: o.i, e, v, row: 9}, sx, sy]); }
        const fallen = DR.fallen || (DR.fallen = DR.decals.filter(d => d.k === 'body')), near = fallen.filter(d => { const [sx, sy] = S(d.x, d.y); return sx > 10 && sy > 20 && sx < wv - 10 && sy < wh - 10; });
        for (let i = 0; i < Math.min(RANKS.crows, near.length); i++){ const d = near[Math.floor(i*near.length/Math.min(RANKS.crows, near.length))], id = Math.round(d.x*31 + d.y*7), c = crowAt(id, quiet, W.lull); if (!c) continue; const [sx, sy] = S(d.x + c.dx + .5, d.y + c.dy + .4); items.push([d.x + d.y + 1 + c.dx + c.dy, 1, {crow: c}, sx, sy]); } } }
    for (const h of W.heroes){ if (h.down && h.y > F.wall + 4) continue; const [sx, sy] = S(h.x, h.y); items.push([key(h.x, h.y), 2, h, sx, sy]); }
    for (const c of W.caps) if (c.alive){ const [sx, sy] = S(c.x, c.y); items.push([key(c.x, c.y), 3, c, sx, sy]); }
    items.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    for (const [, k, o, sx, sy, bx, by] of items){
      if (k === 0 && o.wall) this.wall(g, o.wall, sx, sy, bx, by, z, now, W);
      else if (k === 0 && o.wreck && o.wreck.sp){ g.save(); g.translate(sx, sy); g.scale(z, z); spr(g, o.wreck.sp, 0, 0, o.wreck.v); g.restore(); }
      else if (k === 0 && o.wreck) drawModel(g, o.wreck.m, o.wreck.v, o.wreck.cond, o.wreck.x, o.wreck.y, sx, sy, z);
      else if (k === 0 && o.stone) drawModel(g, 'citywall', o.stone.v, null, o.stone.x, o.stone.y, sx, sy, z);
      else if (k === 0 && o.citygate) drawModel(g, 'citygate', 0, null, o.citygate.x, o.citygate.y, sx, sy, z);
      else if (k === 0 && o.house) drawHouse(g, o.house, sx, sy, z);
      else if (k === 0) this.prop(g, o, sx, sy, z, now, W);
      else if (k === 1){ if (o.block) this.block(g, o.C, sx, sy, z, now); else if (o.crow) drawCrow(g, sx, sy, z, o.crow); else if (o.litter) drawLitter(g, o.litter.a[0], o.litter.a[1], o.litter.b[0], o.litter.b[1], z, o.litter.a[2] === 'hurt'); else this.fig(g, o, sx, sy, z, now); }
      else if (k === 2) this.hero(g, o, sx, sy, z, now, far);
      else this.captain(g, o, sx, sy, z, now, far); }
    // the war's blows: stones, bolts, clashes, fire
    for (const e of this.cine ? [] : W.ev){ const [ax, ay] = S(e.ax, e.ay), [bx, by] = S(e.bx, e.by);
      if (e.k === 'stone' || e.k === 'bolt'){ g.strokeStyle = e.k === 'stone' ? 'rgba(90,80,70,.8)' : 'rgba(220,210,190,.9)'; g.lineWidth = Math.max(1, 2*z); g.beginPath(); g.moveTo(ax, ay - 10*z); g.quadraticCurveTo((ax + bx)/2, Math.min(ay, by) - 60*z, bx, by); g.stroke(); }
      else if (e.k === 'shot'){ g.fillStyle = 'rgba(255,150,60,.85)'; g.fillRect(bx - 1, by - 8*z, 2, 2); } }
    drawAshgrave(g, A, S, z, now, W);
    // heroes hidden behind him: a soft silhouette in their colours, so the player still sees where they are
    if (!this.cine && A.state !== 'away' && !(A.state === 'slain' && !(A.slainAt > now - 8))){ const [ax, ay] = S(A.x, A.y), top = ay - (A.z || 0)*8*z - 330*ASH_K*z;
      g.save(); g.globalAlpha = .45; for (const h of W.heroes){ if (h.down || h.x + h.y >= A.x + A.y) continue; const [sx, sy] = S(h.x, h.y); if (Math.abs(sx - ax) < 250*z && sy > top && sy < ay + 4) this.hero(g, h, sx, sy, z, now, far); } g.restore(); }
    if (z >= WV.far){ smokeSky(g, wv, wh, S, F, now); drawFieldFx(g, F, S, z, now, wv, wh, this.marks, this.burn); }
    this.light(g, W, S, z, now, wv, wh, sky);
    if (!this.cine){ const em = W.heroes.find(h => h.em && !(h.down && h.y > F.wall + 4)); if (em){ const [x, y] = S(em.x, em.y), tk = this.talk, says = tk && tk.who === em && now - tk.t <= 3.2; T(g, em.name, Math.round(x), Math.round(says ? y + 4 : y - 40*z - 11), EM_NAME, 'center', '#1a0e08'); } }      // (422: his name always shown; at his feet while he speaks)
    if (!this.cine) this.speech(g, W, S, now, wv);
    g.restore();
  }
  /* a wall's section (view/warwalls.js): the palisade's run, a tower over two sections, a brazier by it, an end post; the
     wagons chained end to end; a stretch whose post is burned or broken drawn as a gap of charred stakes or burnt wagons */
  wall(g, sg, ax, ay, bx, by, z, now, W){ const pal = sg.line === 0, br = isBroken(W.F, W, sg), nm = pal ? (br ? 'pal_broken' : 'pal_' + sg.k) : br ? 'wag_broken' : 'wag_mid';
    drawWallArt(g, nm, ax, ay, bx, by, z);
    if (br && this.burn.length < 8) this.burn.push({x: (sg.a[0] + sg.b[0])/2, y: (sg.a[1] + sg.b[1])/2, z: 4, r: 1, low: 0});      /* (a broken stretch still burning: its fire and smoke, view/warfx.js) */
    if (sg.k === 'brazier' && !br){ const f = 3 + Math.sin(now*13 + ax)*1.2; g.fillStyle = 'rgba(255,170,60,.35)'; g.beginPath(); g.ellipse((ax + bx)/2, (ay + by)/2 - 30*z, f*2*z, f*2.6*z, 0, 0, 6.3); g.fill(); }
    if (sg.end) drawWallPost(g, pal ? 'pal_end' : 'wag_end', sg.end === 'a' ? ax : bx, sg.end === 'a' ? ay : by, z, sg.end === 'a' ? 1 : -1); }
  prop(g, p, sx, sy, z, now, W){
    const m = MODEL[p.k];
    if (m){ const B = art(m, p.v || 0, null, null), fx = p.x - Math.floor(p.x), fy = p.y - Math.floor(p.y), cx = sx - (fx - fy)*TW*z, cy = sy - (fx + fy)*TH*z;      // (a model is placed by its cell's corner, view/world.js)
      if (B && B.cv){ if (B.sh) g.drawImage(B.sh.cv, cx + B.sh.ox*z, cy + B.sh.oy*z, B.sh.cv.width*z, B.sh.cv.height*z); g.drawImage(B.cv, cx + B.ox*z, cy + B.oy*z, B.cv.width*z, B.cv.height*z); }
      if (p.k === 'brazier'){ const f = 3 + Math.sin(now*13 + p.x)*1.2; g.fillStyle = 'rgba(255,170,60,.85)'; g.beginPath(); g.ellipse(sx, sy - 10*z, f*z, f*1.6*z, 0, 0, 6.3); g.fill(); }
      return; }
    const SP = {stump: 'f_stump', boulder: 'f_rubble', charred: 'f_charred', ruin: 'f_rubble'}[p.k]; if (SP){ g.save(); g.translate(sx, sy); g.scale(z, z); spr(g, SP, 0, 0, p.f % 2); g.restore(); return; }
    if (p.k === 'standard'){ const C = W.cos.find(c => c.post === p.post && c.state !== 'broken'); if (C){ const dip = Math.sin(this.vt*.9 + p.post*2.1), k = Math.round((dip*.02 + (C.tgt && dip > .8 ? .05 : 0))*50)/50; g.save(); g.transform(1, 0, k, 1, -k*sy, 0); drawModel(g, 'bannerpole', C.ours ? 2 : 1, null, p.x, p.y, sx, sy, z); g.restore(); } return; }      /* (its bearer's hands are never still: it leans a little, and dips in a press) */      /* (the company's banner on its pole in 3D: the realm's blue, ours in green and gold) */
    if (p.k === 'trebuchet' || p.k === 'ballista'){      // the field's engines (view/warart.js): the beam thrown and wound back, the bolt loosed and laid
      const E = W.engines.find(e => Math.abs(e.x - p.x) < .1 && Math.abs(e.y - p.y) < .1), sw = E ? E.swing || 0 : 0;
      drawEngineArt(g, p.k, sx, sy, z, 1, p.k === 'trebuchet' ? {arm: -90*sw, wind: (1 - sw)*now*40 % 360} : {loosed: sw > .5, wind: sw > .5 ? 0 : now*60 % 360}, now); }
  }
  /* the light and the sky: the day's dimming, his fire lighting what is near it (the breath down its line, the burning pass,
     the Ember Heart, the lava lines), a fog's veil, and rain or snow falling in the world (anchored to the ground, so a pan
     never slides it) */
  light(g, W, S, z, now, wv, wh, sky){
    const K = sky || {}, A = W.ash, dim = Math.min(.55, (K.dim || 0)*.6 + (K.cloud || 0)*.12);
    if (dim > .02){ g.fillStyle = `rgba(14,16,30,${dim})`; g.fillRect(0, 0, wv, wh); }
    const glow = (x, y, r, a, col) => { const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(${col},${a})`); G.addColorStop(1, `rgba(${col},0)`); g.fillStyle = G; g.fillRect(x - r, y - r, r*2, r*2); };
    g.save(); g.globalCompositeOperation = 'lighter';
    if (A.state !== 'away' && A.state !== 'slain'){ const [x, y] = S(A.x, A.y), unb = A.state === 'unbound' || A.state === 'unbinding', f = .85 + .15*Math.sin(now*7);
      if (A.move === 'breath' || A.move === 'burn' || A.move === 'storm' || A.move === 'pillar'){ const t = A.mind && A.mind.breath || A; const [bx, by] = S(t.x, t.y); glow(bx, by, 150*z, .32*f, '255,150,60'); } }
    for (const L of A.lava || []) for (let k = 0; k <= 4; k++){ const [lx, ly] = S(L.x0 + (L.x1 - L.x0)*k/4, L.y); glow(lx, ly, 60*z, .18*Math.min(1, L.t/4), '255,110,30'); }
    g.restore();
    const rain = K.rain || 0; if (rain > .05){ const snow = /snow|sleet/.test(K.precip || ''), n = Math.round(160*rain), [ox, oy] = S(0, 0);
      g.strokeStyle = snow ? 'rgba(240,244,255,.8)' : 'rgba(180,196,220,.45)'; g.fillStyle = 'rgba(240,244,255,.85)'; g.lineWidth = 1; g.beginPath();
      for (let i = 0; i < n; i++){ const h1 = (i*2654435761) >>> 0, fall = (now*(snow ? 40 : 420) + (h1 % 997)) % 512; const x = ((((h1 >>> 10) % 512) + ox) % 512 + 512) % 512, y = ((fall + oy) % 512 + 512) % 512;
        for (let tx = x; tx < wv; tx += 512) for (let ty = y; ty < wh; ty += 512){ if (snow) g.fillRect(tx, ty, 1, 1); else { g.moveTo(tx, ty); g.lineTo(tx - 2, ty + 7); } } }
      if (!snow) g.stroke(); }
  }
  /* the heroes' calls: the newest entry of the war's log a hero would speak to, one bubble at a time, about three seconds */
  speech(g, W, S, now, wv){
    const L = W.log; if (this.logN == null) this.logN = L.length;
    if (L.length < this.logN) this.logN = L.length;      // (the log keeps its newest: shifted, start again from its end)
    if (L.length > this.logN && (!this.talk || now - this.talk.t > 2.6)){ for (let i = L.length - 1; i >= this.logN; i--){ const r = warLine(W, L[i], i + (W.logBase || 0)); if (r){ this.talk = {who: r[0], line: r[1], t: now}; break; } } this.logN = L.length; }
    this.quietTalk(W, now); const Tk = this.talk; if (!Tk || now - Tk.t > 3.2 || Tk.who.down) return;
    const [x, y] = S(Tk.who.x, Tk.who.y), w = Math.min(wv - 8, textWidth(Tk.line) + 10), bx = Math.max(4, Math.min(wv - w - 4, Math.round(x - w/2))), by = Math.round(y - 58);
    speechBubble(g, bx, by, w, 12, x); T(g, Tk.line, bx + 5, by + 3, '#121018');
  }
  /* in a lull, now and then, a word from one of ours to whoever stands by them, and the answer: nobody near, nothing said */
  quietTalk(W, now){ const q = this.lullAt == null ? -1 : this.vt - this.lullAt, n = q < 7 ? 0 : q < 30 ? 1 : 2; if (!n || W.over || this.still){ if (q < 0) this.qt = null; return; }
    const Q = this.qt || (this.qt = {n: 0}), free = !this.talk || now - this.talk.t > 3.6; if (!free) return;
    const by = (h, k) => { const r = warLine(W, {k}, (this.lulls = (this.lulls || 0) + 1)*97 + W.wave, h); if (r) this.talk = {who: r[0], line: r[1], t: now}; };
    if (Q.back){ const b = Q.back; Q.back = null; if (!b.down) by(b, 'lullback'); return; }
    if (Q.n >= n) return; Q.n = n; const ours = W.heroes.filter(h => h.ours && !h.down), k = Math.floor(rnd('quiet', W.wave, n)*ours.length);
    for (let i = 0; i < ours.length; i++){ const a = ours[(k + i) % ours.length], b = ours.find(h => h !== a && Math.hypot(h.x - a.x, h.y - a.y) < 4); if (b){ by(a, 'lull'); Q.back = b; return; } } }
  ent(key){ let e = this.ents.get(key); if (!e){ e = {id: key, anim: {walk: 0, atk: 0}, px: null, py: null}; this.ents.set(key, e); } return e; }
  /* a company far out: its figures as tiny ranks (a head and a body each, its colours), its banner on a pole at its back corner */
  block(g, C, sx, sy, z, now){
    const n = Math.ceil(C.pool/Math.max(1, C.hpF)); if (!n && !C.heroes) return;
    const col = C.side ? (C.fly ? '#c4542a' : C.kind === 'hound' ? '#6a5a50' : '#8a1e1e') : colOf(C) || '#2c4a8a', head = C.side ? '#2a1a1a' : C.kind === 'knights' ? '#c8ccd4' : '#c8a070';
    const m = Math.min(n, 40), cols = Math.ceil(Math.sqrt(m*2.2)), rows = Math.ceil(m/cols), s = Math.max(1, Math.round(3*z*2))/2, lift = C.fly ? 10 : 0;
    g.fillStyle = 'rgba(14,10,22,.3)'; g.fillRect(sx - cols*s*1.5 - 1, sy - 1, cols*s*3 + 2, rows*s*1.5 + 2);
    for (let i = 0; i < m; i++){ const cx = sx + (i % cols - cols/2)*s*3 + (Math.floor(i/cols) % 2)*s*1.5, cy = sy + Math.floor(i/cols)*s*1.5 - lift - (C.state === 'move' || C.state === 'come' ? Math.abs(Math.sin(now*6 + i))*s*.5 : 0);
      g.fillStyle = col; g.fillRect(Math.round(cx), Math.round(cy - s*3), Math.max(1, Math.round(s*1.6)), Math.round(s*2.4)); g.fillStyle = head; g.fillRect(Math.round(cx), Math.round(cy - s*4), Math.max(1, Math.round(s*1.6)), Math.max(1, Math.round(s))); }
    const bx = Math.round(sx - cols*s*1.5), by = Math.round(sy - s*4 - lift), ph = Math.sin(now*3 + C.id)*1.5;
    g.fillStyle = '#3a2c1c'; g.fillRect(bx, by - 16*s, Math.max(1, s*.6), 16*s);
    g.fillStyle = C.side ? '#1a0a0a' : '#d8b048'; g.fillRect(bx, by - 16*s, 7*s + ph, 5*s); g.fillStyle = C.side ? '#c4401c' : col; g.fillRect(bx + s, by - 15*s, 5*s + ph, 3*s); }
  /* the next wave's first come on from where they waited: the company the sim sends takes the places of those who gathered */
  adopt(W){ const G = this.ghosts, wi = W.wave, fresh = W.host.filter(C => C.wave === wi && C.wp === 0); this.ghosts = null;
    for (const id of new Set(G.map(o => o.C.id))){ const g0 = G.find(o => o.C.id === id).C, C = fresh.find(c => !c.adopted && c.kind === g0.kind && c.way === g0.way && c.y < 12); if (!C) continue; fresh.splice(fresh.indexOf(C), 1);
      for (const o of G) if (o.C.id === id){ const a = this.ents.get('g' + id + ':' + o.i), e = this.ent('h' + C.id + ':' + o.i); if (a){ e.wx = a.wx; e.wy = a.wy; e.held = 1; } } } }
  /* one of a rank as a person (view/warranks.js): walking by the ground covered, striking in the front of a fight, at work in
     a lull, else standing at their own ease. Back or front as they go: ours look north to the host, and turn to walk home */
  fig(g, o, sx, sy, z, now){ const {C, i, e, v, row, at} = o, id = C.id*131 + i, t = this.vt, ssx = (e.vx || 0) - (e.vy || 0), ssy = (e.vx || 0) + (e.vy || 0), walks = v > .22;
    if (C.kind === 'drake'){ drawDrakeArt(g, sx, sy, z*.45, C.face < 0 ? -1 : 1, {fly: !!C.fly, t: now + i*.37}); return; }
    const nm = ART[C.kind] || (C.side ? 'spear' : 'militia'), big = C.kind === 'siege' || C.kind === 'wyrmling', beast = big || C.kind === 'hound', col = colOf(C);
    if (beast){ const f = beast && walks && Math.abs(ssx) > .1 ? (ssx < 0 ? -1 : 1) : C.face < 0 ? -1 : 1, step = walks ? Math.abs(Math.sin((e.gone || 0)*(big ? 1.6 : 4))) : 0; drawFigArt(g, nm, sx, sy, z*(C.kind === 'siege' ? .6 : 1), f, col, (C.fly ? 26 + Math.sin(now*4 + i)*3 : 0) + step*(big ? 2.4 : 1.8) + (walks ? 0 : Math.max(0, Math.sin(t*1.7 + i*2.1))*.8)); return; }
    const south = walks ? ssy > .12 : !!C.side, away = walks ? !south && ssy < -.12 : !C.side, back = away || (!south && !C.side), fights = !!C.tgt && !walks && row < (C.ranged ? 3 : 2);
    const face = walks && Math.abs(ssx) > .15 ? (ssx < 0 ? -1 : 1) : at && at[2] ? (rnd(id, 2) < .5 ? -1 : 1) : 1;
    const pose = walks ? walkPose(e.gone || 0) : at && at[2] === 'mend' ? ((t*1.3 + rnd(id)*3) % 1 < .5 ? 'wind' : 'bend') : at && at[2] === 'bend' ? 'bend' : fights ? fightPose(id, t) : idlePose(id, t, this.lullAt != null && !C.side);
    drawFigArt(g, back ? nm + '_back' : nm, sx, sy, z, face, col, 0, pose); if (at && at[3] && at[3] !== 'hurt' && at[3] !== 'litter') drawCarried(g, at[3], sx, sy, z, pose === 's2' || pose === 's4' ? 1 : 0); }
  hero(g, h, sx, sy, z, now, far){
    if (far){ g.fillStyle = h.down ? '#888' : '#ffd860'; const s = Math.max(2, 3.5*z); g.fillRect(sx - s/2, sy - s*2.2, s, s*2.2); return; }
    const L = h._L || (h._L = gearLayers({name: h.name, cls: h.cls, gear: {}})), e = this.ent('x' + h.id), dx = e.px == null ? 0 : sx - e.px, dy = e.py == null ? 0 : sy - e.py;
    e.px = sx; e.py = sy; e.downed = h.down && !h.em; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(sx, sy, 6*z, 2.4*z, 0, 0, 6.3); g.fill();
    g.save(); g.translate(sx, sy); g.scale(z, z); const ok = rigDraw(g, e, L, 0, 0, dx < 0 ? -1 : 1, 1, now, {moving: Math.abs(dx) + Math.abs(dy) > .3*z, dx: dx/z, dy: dy/z, wx: sx/z, wy: sy/z}); g.restore();
    if (!ok){ const st = figureStill(L); if (st) g.drawImage(st, sx - 13*z, sy - 34*z, 26*z, 40*z); }
    if (h.down && !h.em && h.y < this.wallY){ const bob = Math.abs(Math.sin(now*6 + h.id))*1.2;      // carried back on a litter between two of the realm's militia (Alastair on his own feet)
      drawFigArt(g, 'militia', sx - 10*z, sy, z, 1, null, bob); drawFigArt(g, 'militia', sx + 12*z, sy, z, -1, null, bob);
      g.fillStyle = '#5a4128'; g.fillRect(sx - 14*z, sy - 14*z, 28*z, 3*z); }
    if (!h.down && !this.cine){ g.fillStyle = '#300'; g.fillRect(sx - 7*z, sy - 40*z, 14*z, 2*z); g.fillStyle = '#5c5'; g.fillRect(sx - 7*z, sy - 40*z, 14*z*h.hp/h.max, 2*z); }
  }
  captain(g, c, sx, sy, z, now, far){
    const fy = c.fly ? 30 : 0;
    if (far){ g.fillStyle = '#ff5030'; g.fillRect(sx - 2, sy - 8, 4, 8); } else drawFigArt(g, 'captain', sx, sy, z*1.15, 1, null, fy);
    g.fillStyle = '#300'; g.fillRect(sx - 10*z, sy - (52 + fy)*z, 20*z, 2.5*z); g.fillStyle = '#e44'; g.fillRect(sx - 10*z, sy - (52 + fy)*z, 20*z*c.hp/c.max, 2.5*z);
  }
}

/* ---------------------------------------------------------------- Ashgrave, from his own sheets (view/warart.js)
   About twelve times a person on the ground. His state moves every part: his wings beat aloft and stir on the ground, a
   broken one hangs torn; the head turns down to his breath's mark and up on a roar, cracked and grey once the jaw breaks;
   all four legs walk as he moves; the tail lashes on its move, its club gone to a glowing stump once broken; the flanks
   breathe; the Unbound's parts lava-cracked with the heart cage burning in the chest. */
/* the rest of him under attack (the user, 1 Dec): other guilds' parties and the militia round the parts the Company is not
   fighting, striking, shooting, casting and thrown back; seeded by their slot and the clock, the view's alone (no damage,
   no bar moves: only the Company's own blows count, sim/war.js) */
const SWARM = [[-300, 4, 'tail'], [-235, 12, 'tail'], [-150, 16, 'tail'], [-60, 20, 'wingL'], [20, 22, 'wingR'], [150, 14, 'claws'], [205, 20, 'claws'], [-360, 40, 'wingL'], [300, 46, 'jaw'], [-200, 52, 'wingR']];
const SW_FIG = ['knight', 'militia', 'spear', 'crossbow'], SW_COL = ['#7a2a8a', '#2a7a4a', '#a06a20', null, '#3a5a9a'];
function swarm(g, A, W, gx, gy, z, face, now){ const k = z*ASH_K, far = z < .25, aim = W.strike;      /* (drawn whole down to a pinched-out view of all of him) */
  SWARM.forEach(([dx, dy, part], i) => { if (part === aim || A.parts[part] && A.parts[part].broken && part !== 'tail') return;
    const ph = (now*.13 + i*.37) % 1, thrown = ph < .1 ? Math.sin(ph/.1*Math.PI) : 0, lunge = Math.sin(now*3 + i*1.7)*3, away = dx < 0 ? -1 : 1;
    const sx = gx + face*(dx + away*thrown*40)*k + face*(-away)*lunge*k*.2, sy = gy + dy*k - thrown*24*k, nm = SW_FIG[i % 4], col = SW_COL[i % 5];
    if (far){ g.fillStyle = col || '#8a9a6a'; const s = Math.max(1.5, 3*z); g.fillRect(sx - s/2, sy - s*2, s, s*2); return; }
    drawFigArt(g, nm, sx, sy, z, face*(dx > 0 ? -1 : 1), col, 0);
    const hx = gx + face*(dx*.7)*k, hy = gy - (90 + (i % 3)*40)*k, t = (now*1.4 + i*.29) % 1;      /* a bolt in flight or a spell's sparks on his hide */
    if (nm === 'crossbow' && t < .5){ const f = t/.5; g.strokeStyle = 'rgba(220,210,190,.9)'; g.lineWidth = Math.max(1, z); g.beginPath(); g.moveTo(sx + (hx - sx)*f, sy - 14*z + (hy - sy + 14*z)*f); g.lineTo(sx + (hx - sx)*(f + .06), sy - 14*z + (hy - sy + 14*z)*(f + .06)); g.stroke(); }
    else if (t > .55 && t < .75){ const a = 1 - (t - .55)/.2; g.fillStyle = i % 2 ? `rgba(120,180,255,${a})` : `rgba(255,220,120,${a})`; for (let j = 0; j < 4; j++) g.fillRect(Math.round(hx + Math.sin(i*7 + j*2.1)*6*k), Math.round(hy + Math.cos(i*5 + j*1.7)*5*k), Math.max(1, Math.round(2*z)), Math.max(1, Math.round(2*z))); } }); }
let ashWas = null;
function drawAshgrave(g, A, S, z, now, W){
  if (A.state === 'away' || A.state === 'slain' && !(A.slainAt > now - 8) && A.fall == null) return;
  const [gx, gy] = S(A.x, A.y), alt = (A.z || 0)*8*z, face = A.dir != null ? A.dir : (A.face || 1) < 0 ? -1 : 1, mv = A.move;
  if (A.fall != null){ const f = A.fall, ei = q => q*q, hit = .45;      // his fall (the finale, view/finale.js): the head crashes down, a wing folds under him, the body hits the ground, the heart's light dies in pulses
    const head = ei(Math.min(1, f/hit)), wing = Math.min(1, Math.max(0, (f - .15)/.4)), body = f < hit ? ei(f/hit)*.5 : .5 + .5*Math.min(1, (f - hit)/.12), rebound = f > hit && f < hit + .2 ? Math.sin((f - hit)/.2*Math.PI)*.08 : 0;
    const lit = f < hit || (f < .92 && Math.sin(now*7) > (f - hit)/(.92 - hit)*2 - 1);      /* (the heart's light comes and goes, each time a little shorter, then out) */
    g.save(); g.translate(0, Math.round((body - rebound)*44*z));      /* (never rotated: pixel art turned at an angle smears) */
    drawAshgraveArt(g, gx, gy, z, face, {t: now, broken: new Set(PARTS.map(P => P.k)), unbound: lit, beat: -.15 - wing*2.4, neck: -8 - head*70, tail: (1 - body)*12*Math.sin(now*3), walk: null, breath: 0});
    g.restore(); return; }
  const moved = ashWas ? Math.hypot(A.x - ashWas[0], A.y - ashWas[1]) : 0; ashWas = [A.x, A.y];
  if (moved > .01) A._walk = ((A._walk || 0) + moved*.08) % 1;
  const fly = A.state === 'sky' || A.state === 'rise' || alt > 4*z, broken = new Set(PARTS.filter(P => A.parts[P.k] && A.parts[P.k].broken).map(P => P.k));
  if (fly && alt > 0){ g.fillStyle = 'rgba(14,10,22,.24)'; g.beginPath(); g.ellipse(gx, gy, 160*z, 40*z, 0, 0, 6.3); g.fill(); }      // his shadow crossing whole lines aloft
  drawAshgraveArt(g, gx, gy - alt, z, face, {t: now, fly, broken, unbound: A.state === 'unbound' || A.state === 'unbinding', spread: !fly && (A.state === 'land' && A.t < 3 || mv === 'rise' || mv === 'roar' || mv === 'call' || mv === 'gale'),
    beat: fly ? Math.sin(now*3.2) : mv === 'gale' ? Math.sin(now*6) : -.15 + .12*Math.sin(now*.9),
    neck: mv === 'breath' || mv === 'burn' ? -10 : mv === 'roar' || mv === 'call' ? 12 : 3*Math.sin(now*.7),
    tail: mv === 'tail' || mv === 'heartsweep' ? Math.sin(now*10)*14 : 4*Math.sin(now*1.3),
    walk: moved > .01 ? A._walk : null, breath: .5 + .5*Math.sin(now*1.6)});
  if (!fly) swarm(g, A, W, gx, gy, z, face, now);
  if ((mv === 'breath' || mv === 'storm') && !broken.has('jaw')){ const hx = gx + face*190*ASH_K*z, hy = gy - alt - 250*ASH_K*z;      // his breath down its line
    for (let i = 0; i < 16; i++){ const d = i*14*z, a = .5 + Math.sin(now*20 + i)*.08; g.fillStyle = `rgba(255,${180 - i*7},40,${1 - i/17})`; g.beginPath(); g.arc(hx + face*d*Math.cos(a), hy + d*Math.sin(a) + i*4*z, (5 + i*1.4)*z, 0, 6.3); g.fill(); } }
}
/* his parts' bars for the war's card (view/hud: AW4): [name, share, broken] */
export function partBars(A){ return A.state === 'unbound' || A.state === 'unbinding' ? [['the Ember Heart', A.heart/A.heartMax, false]] : PARTS.map(P => [P.name, A.parts[P.k].hp/A.parts[P.k].max, A.parts[P.k].broken]); }
export { coShare };
