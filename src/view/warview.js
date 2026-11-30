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
import { warLine } from '../sim/wartalk.js';
import { gearLayers } from './gearart.js';
import { G as GK } from '../sim/warfield.js';
import { PARTS, coShare } from '../sim/war.js';

export const PLACEHOLDER = ['ashgrave', 'brood', 'siege', 'trebuchet', 'ballista', 'host'];
export const WV = {figs: 300, lod: [.42, .8], budget: 5, CH: 24, far: .5};
const TW = 16, TH = 8, T_FLOOR = 1, T_WATER = 3, T_VOID = 0;
const iso = (x, y) => [(x - y)*TW, (x + y)*TH];

/* the field as the ground painter reads a map: floor and water, the floor's kind (sim/scene.js SFK), the fords, the ash */
const MAPS = new WeakMap();
function groundMap(F){
  let d = MAPS.get(F); if (d) return d;
  const N = F.W*F.H, tiles = new Uint8Array(N), fk = new Uint8Array(N), ash = new Uint8Array(N), ford = [];
  const SFK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};
  for (let i = 0; i < N; i++){ const k = F.g[i]; tiles[i] = k === GK.water ? T_WATER : T_FLOOR;
    fk[i] = k === GK.road || k === GK.cobble ? SFK.cobble : k === GK.wall ? SFK.flag : k === GK.rock ? SFK.stone : k === GK.dirt || k === GK.mud || k === GK.ditch || k === GK.bank ? SFK.sand : k === GK.ash ? SFK.sand : SFK.grass;
    if (k === GK.ash) ash[i] = 2; if (k === GK.ford) ford.push(i); }
  d = {W: F.W, H: F.H, tiles, fk, ash, ford, cinder: true, kind: 'scene', props: F.props.filter(p => p.k === 'tree').map(p => ({x: p.x, y: p.y, type: 'oak'})), id: 'war' + F.seed};
  MAPS.set(F, d); return d;
}
/* the far camera's overview: a pixel a cell, its ground's colour with a little of each cell's own tone, drawn through the
   iso plane's own affine map with smoothing, so the far field reads as country, never as a grid of cells */
const OVER = new WeakMap();
const OCOL = [[93, 122, 58], [122, 102, 70], [79, 68, 48], [133, 127, 116], [85, 81, 76], [47, 93, 120], [107, 138, 146], [111, 106, 98], [138, 132, 120], [223, 231, 242], [62, 52, 40], [106, 90, 62], [143, 136, 122]];
function overview(F){
  let o = OVER.get(F); if (o) return o; if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = F.W; c.height = F.H; const q = c.getContext('2d'), im = q.createImageData(F.W, F.H);
  for (let i = 0; i < F.W*F.H; i++){ const k = OCOL[F.g[i]] || OCOL[0], n = (((i*2654435761) >>> 24) & 15) - 8; im.data[i*4] = k[0] + n; im.data[i*4 + 1] = k[1] + n; im.data[i*4 + 2] = k[2] + n*.6; im.data[i*4 + 3] = 255; }
  q.putImageData(im, 0, 0); OVER.set(F, c); return c;
}
/* which 3D model stands for each kind of the field's things (the works and the dressing) */
const MODEL = {palisade: 'palisade', wagon: 'wagon', tower: 'tower', gatehouse: 'tower', brazier: 'firepit', tree: 'oak', standard: null, stakes: null, trebuchet: null, ballista: null};

/* figures for a company's kind (placeholders where the war's own sheets will give the art) */
const FIG = {knights: () => gearLayers({name: 'Knight of the realm', cls: 'knight', gear: {}}), militia: () => ['tf_guard'], bowmen: () => ['tf_n_guard'],
  cultist: () => ['mb_cultist_red', 'mh_cultist_hood', 'mw_maul'], caller: () => ['mb_cultist_black', 'mh_cultist_mask', 'mw_staff'], shield: () => ['mb_cultist_black', 'mh_cultist_hoodk', 'mw_maul'],
  chosen: () => ['mb_cultist_red', 'mh_cultist_horns', 'mw_maul'], hound: () => ['mq_demon_hound'], wyrmling: () => ['mq_crag_drake'], drake: () => ['mgq_crag_ledgewyrm'], siege: () => ['mgq_crag_ledgewyrm']};
const FIGC = {};
const figOf = k => FIGC[k] || (FIGC[k] = (FIG[k] || FIG.cultist)());

export class WarView {
  constructor(){ this.ents = new Map(); this.last = 0; }
  /* draw the war W on g (its canvas wv x wh), the camera at cell cam = [x, y], zoom z */
  draw(g, W, cam, z, now, wv, wh, sky){
    this.wallY = W.F.wall + 4; const F = W.F, d = groundMap(F), [cu, cvv] = iso(cam[0], cam[1]), S = (x, y) => { const [u, v] = iso(x, y); return [(u - cu)*z + wv/2, (v - cvv)*z + wh/2]; };
    g.save(); g.fillStyle = '#1b1a16'; g.fillRect(0, 0, wv, wh);
    // the ground: the overview far out, the painted chunks nearer (an unpainted chunk shows the overview under it)
    const O = overview(F); if (O){ const [x0, y0] = S(0, 0); g.save(); g.imageSmoothingEnabled = true; g.setTransform(TW*z, TH*z, -TW*z, TH*z, x0, y0 + TH*z); g.drawImage(O, 0, 0); g.restore(); g.imageSmoothingEnabled = false; }
    if (z >= WV.far && GROUND.on){ const CH = WV.CH, dl = performance.now() + WV.budget;
      for (let r0 = 0; r0 < F.H; r0 += CH) for (let c0 = 0; c0 < F.W; c0 += CH){ const [u0, v0, u1, v1] = chunkBox(c0, r0, CH), a = (u0 - cu)*z + wv/2, b = (v0 - cvv)*z + wh/2;
        if (a > wv || b > wh || a + (u1 - u0)*z < 0 || b + (v1 - v0)*z < 0) continue;
        const sig = 7 + c0*31 + r0, C = groundChunk(d, c0, r0, CH, u0, v0, u1 - u0, v1 - v0, sig, dl);
        if (C && C.width) g.drawImage(C, Math.round(a), Math.round(b), (u1 - u0)*z, (v1 - v0)*z); } }
    // the lava lines the Unbound cracks open, the fire on the field
    const A = W.ash; for (const L of A.lava || []){ const [ax, ay] = S(L.x0, L.y), [bx, by] = S(L.x1, L.y); g.strokeStyle = `rgba(255,${120 + 60*Math.sin(now*6)|0},40,${Math.min(1, L.t/4)})`; g.lineWidth = Math.max(2, 4*z); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
    // everything that stands, by depth: props, figures, heroes, the captains, Ashgrave's shadow under all
    const items = [], far = z < WV.lod[0];
    for (const p of F.props){ const [sx, sy] = S(p.x, p.y); if (sx < -80 || sy < -120 || sx > wv + 80 || sy > wh + 60) continue; items.push([p.x + p.y, 0, p, sx, sy]); }
    const live = W.cos.filter(C => C.post != null && C.state !== 'broken').concat(W.host.filter(H => H.state !== 'gone'));
    const total = live.reduce((s, C) => s + Math.ceil(C.pool/Math.max(1, C.hpF)), 0), quota = Math.min(1, WV.figs/Math.max(1, total));
    for (const C of live){ const n = Math.ceil(C.pool/Math.max(1, C.hpF)), m = Math.max(n ? 1 : 0, Math.round(n*quota)), cols = Math.ceil(Math.sqrt(m*2)), gap = C.big ? 3 : 1.1;
      for (let i = 0; i < m; i++){ const fx = C.x + (i % cols - cols/2)*gap + ((i*7919) % 5 - 2)*.08, fy = C.y + Math.floor(i/cols)*gap*.8 - (C.side ? 0 : 0);
        const [sx, sy] = S(fx, fy); if (sx < -40 || sy < -60 || sx > wv + 40 || sy > wh + 40) continue; items.push([fx + fy, 1, {C, i}, sx, sy]); } }
    for (const h of W.heroes){ if (h.down && h.y > F.wall + 4) continue; const [sx, sy] = S(h.x, h.y); items.push([h.x + h.y, 2, h, sx, sy]); }
    for (const c of W.caps) if (c.alive){ const [sx, sy] = S(c.x, c.y); items.push([c.x + c.y, 3, c, sx, sy]); }
    items.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    for (const [, k, o, sx, sy] of items){
      if (k === 0) this.prop(g, o, sx, sy, z, now, W);
      else if (k === 1) this.fig(g, o.C, o.i, sx, sy, z, now, far);
      else if (k === 2) this.hero(g, o, sx, sy, z, now, far);
      else this.captain(g, o, sx, sy, z, now, far); }
    // the war's blows: stones, bolts, clashes, fire
    for (const e of W.ev){ const [ax, ay] = S(e.ax, e.ay), [bx, by] = S(e.bx, e.by);
      if (e.k === 'stone' || e.k === 'bolt'){ g.strokeStyle = e.k === 'stone' ? 'rgba(90,80,70,.8)' : 'rgba(220,210,190,.9)'; g.lineWidth = Math.max(1, 2*z); g.beginPath(); g.moveTo(ax, ay - 10*z); g.quadraticCurveTo((ax + bx)/2, Math.min(ay, by) - 60*z, bx, by); g.stroke(); }
      else if (e.k === 'shot'){ g.fillStyle = 'rgba(255,150,60,.85)'; g.fillRect(bx - 1, by - 8*z, 2, 2); } }
    drawAshgrave(g, A, S, z, now, W);
    this.light(g, W, S, z, now, wv, wh, sky);
    this.speech(g, W, S, now, wv);
    g.restore();
  }
  prop(g, p, sx, sy, z, now, W){
    const m = MODEL[p.k];
    if (m){ const B = art(m, p.v || 0, null, null), fx = p.x - Math.floor(p.x), fy = p.y - Math.floor(p.y), cx = sx - (fx - fy)*TW*z, cy = sy - (fx + fy)*TH*z;      // (a model is placed by its cell's corner, view/world.js)
      if (B && B.cv){ if (B.sh) g.drawImage(B.sh.cv, cx + B.sh.ox*z, cy + B.sh.oy*z, B.sh.cv.width*z, B.sh.cv.height*z); g.drawImage(B.cv, cx + B.ox*z, cy + B.oy*z, B.cv.width*z, B.cv.height*z); }
      if (p.k === 'brazier'){ const f = 3 + Math.sin(now*13 + p.x)*1.2; g.fillStyle = 'rgba(255,170,60,.85)'; g.beginPath(); g.ellipse(sx, sy - 10*z, f*z, f*1.6*z, 0, 0, 6.3); g.fill(); }
      return; }
    const SP = {stump: 'f_stump', boulder: 'f_rubble', charred: 'f_charred', ruin: 'f_rubble'}[p.k]; if (SP){ g.save(); g.translate(sx, sy); g.scale(z, z); spr(g, SP, 0, 0, p.f % 2); g.restore(); return; }
    if (p.k === 'standard'){ const C = W.cos.find(c => c.post === p.post && c.state !== 'broken'); if (!C) return; const sw = Math.sin(now*3 + p.x)*2; g.strokeStyle = '#3a2c1c'; g.lineWidth = Math.max(1, z); g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, sy - 34*z); g.stroke();
      g.fillStyle = C.ours ? '#b8902c' : C.kind === 'knights' ? '#7a2430' : '#3a5a8a'; g.beginPath(); g.moveTo(sx, sy - 34*z); g.lineTo(sx + (12 + sw)*z, sy - 30*z); g.lineTo(sx, sy - 24*z); g.fill(); return; }
    if (p.k === 'stakes'){ g.strokeStyle = '#5a4128'; g.lineWidth = Math.max(1, 1.5*z); for (let i = -2; i <= 2; i++){ g.beginPath(); g.moveTo(sx + i*5*z, sy); g.lineTo(sx + (i*5 - 4)*z, sy - 9*z); g.stroke(); } return; }
    if (p.k === 'trebuchet' || p.k === 'ballista'){      // PLACEHOLDER: the engines until field_trebuchet.png and field_ballista.png
      const E = W.engines.find(e => Math.abs(e.x - p.x) < .1 && Math.abs(e.y - p.y) < .1), sw = E ? E.swing : 0, dead = E && E.hp <= 0;
      g.fillStyle = dead ? '#2a2420' : '#6a4a2a'; g.fillRect(sx - 10*z, sy - 6*z, 20*z, 6*z);
      g.strokeStyle = dead ? '#2a2420' : '#5a3a20'; g.lineWidth = Math.max(1, 2*z); g.beginPath();
      if (p.k === 'trebuchet'){ const a = -1.2 + sw*1.6; g.moveTo(sx, sy - 6*z); g.lineTo(sx, sy - 26*z); g.moveTo(sx - 18*Math.cos(a)*z, sy - 26*z + 18*Math.sin(a)*z); g.lineTo(sx + 10*Math.cos(a)*z, sy - 26*z - 10*Math.sin(a)*z); }
      else { g.moveTo(sx - 9*z, sy - 10*z); g.lineTo(sx + 9*z, sy - 10*z); g.moveTo(sx, sy - 6*z); g.lineTo(sx + 4*z, sy - 16*z); }
      g.stroke(); }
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
      glow(x, y - (A.z || 0)*8*z - 30*z, (unb ? 220 : 130)*z, (unb ? .34 : .16)*f, unb ? '255,140,50' : '255,110,40');
      if (A.move === 'breath' || A.move === 'burn' || A.move === 'storm' || A.move === 'pillar'){ const t = A.mind && A.mind.breath || A; const [bx, by] = S(t.x, t.y); glow(bx, by, 150*z, .32*f, '255,150,60'); } }
    for (const L of A.lava || []) for (let k = 0; k <= 4; k++){ const [lx, ly] = S(L.x0 + (L.x1 - L.x0)*k/4, L.y); glow(lx, ly, 60*z, .18*Math.min(1, L.t/4), '255,110,30'); }
    g.restore();
    if ((K.fog || 0) > .05){ g.fillStyle = `rgba(190,196,206,${Math.min(.35, K.fog*.4)})`; g.fillRect(0, 0, wv, wh); }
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
    const Tk = this.talk; if (!Tk || now - Tk.t > 3.2 || Tk.who.down) return;
    const [x, y] = S(Tk.who.x, Tk.who.y), w = Math.min(wv - 8, textWidth(Tk.line) + 10), bx = Math.max(4, Math.min(wv - w - 4, Math.round(x - w/2))), by = Math.round(y - 58);
    speechBubble(g, bx, by, w, 12, x); T(g, Tk.line, bx + 5, by + 3, '#121018');
  }
  ent(key){ let e = this.ents.get(key); if (!e){ e = {id: key, anim: {walk: 0, atk: 0}, px: null, py: null}; this.ents.set(key, e); } return e; }
  fig(g, C, i, sx, sy, z, now, far){
    if (far){ g.fillStyle = C.side ? (C.fly ? '#c4542a' : '#7a1e1e') : C.ours ? '#d8b048' : C.kind === 'knights' ? '#b8c4d8' : '#8a9a6a'; const s = Math.max(1.5, 3*z); g.fillRect(sx - s/2, sy - s*2, s, s*2); return; }
    const L = figOf(C.side ? C.kind : C.kind), e = this.ent((C.side ? 'h' : 'd') + C.id + ':' + i), dx = e.px == null ? 0 : sx - e.px, dy = e.py == null ? 0 : sy - e.py, moving = Math.abs(dx) + Math.abs(dy) > .3*z;
    e.px = sx; e.py = sy; if (C.foe && ((i*13 + Math.floor(now*1.3)) % 7 === 0)) e.anim.atk = now;
    const fy = C.fly ? 26 + Math.sin(now*4 + i)*3 : 0, k = z*(C.big ? 2.2 : 1);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(sx, sy, 6*k, 2.4*k, 0, 0, 6.3); g.fill();
    if (z >= WV.lod[1] && !C.fly){ g.save(); g.translate(sx, sy); g.scale(k, k); const ok = rigDraw(g, e, L, 0, 0, C.side ? (C.face < 0 ? -1 : 1) : -1, 1, now, {moving, dx: dx/k, dy: dy/k, wx: sx/k, wy: sy/k}); g.restore(); if (ok) return; }
    const st = figureStill(L); if (st){ const bob = moving ? Math.abs(Math.sin(now*9 + i))*1.5 : 0; g.drawImage(st, sx - 13*k, sy - (34 + bob + fy)*k, 26*k, 40*k); }
  }
  hero(g, h, sx, sy, z, now, far){
    if (far){ g.fillStyle = h.down ? '#888' : '#ffd860'; const s = Math.max(2, 3.5*z); g.fillRect(sx - s/2, sy - s*2.2, s, s*2.2); return; }
    const L = h._L || (h._L = gearLayers({name: h.name, cls: h.cls, gear: {}})), e = this.ent('x' + h.id), dx = e.px == null ? 0 : sx - e.px, dy = e.py == null ? 0 : sy - e.py;
    e.px = sx; e.py = sy; e.downed = h.down; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(sx, sy, 6*z, 2.4*z, 0, 0, 6.3); g.fill();
    g.save(); g.translate(sx, sy); g.scale(z, z); const ok = rigDraw(g, e, L, 0, 0, dx < 0 ? -1 : 1, 1, now, {moving: Math.abs(dx) + Math.abs(dy) > .3*z, dx: dx/z, dy: dy/z, wx: sx/z, wy: sy/z}); g.restore();
    if (!ok){ const st = figureStill(L); if (st) g.drawImage(st, sx - 13*z, sy - 34*z, 26*z, 40*z); }
    if (h.down && h.y < this.wallY){ const st = figureStill(figOf('militia')), bob = Math.abs(Math.sin(now*6 + h.id))*1.2;      // carried back on a litter between two of the realm's militia
      if (st){ g.drawImage(st, sx - 22*z, sy - (34 + bob)*z, 26*z, 40*z); g.drawImage(st, sx + 2*z, sy - (34 + bob)*z, 26*z, 40*z); }
      g.fillStyle = '#5a4128'; g.fillRect(sx - 14*z, sy - 14*z, 28*z, 3*z); }
    if (!h.down){ g.fillStyle = '#300'; g.fillRect(sx - 7*z, sy - 40*z, 14*z, 2*z); g.fillStyle = '#5c5'; g.fillRect(sx - 7*z, sy - 40*z, 14*z*h.hp/h.max, 2*z); }
  }
  captain(g, c, sx, sy, z, now, far){
    const L = figOf('chosen'), st = figureStill(L), k = z*1.25, fy = c.fly ? 30 : 0;
    if (st && !far) g.drawImage(st, sx - 13*k, sy - (34 + fy)*k, 26*k, 40*k); else { g.fillStyle = '#ff5030'; g.fillRect(sx - 2, sy - 8, 4, 8); }
    g.fillStyle = '#300'; g.fillRect(sx - 10*z, sy - (48 + fy)*z, 20*z, 2.5*z); g.fillStyle = '#e44'; g.fillRect(sx - 10*z, sy - (48 + fy)*z, 20*z*c.hp/c.max, 2.5*z);
  }
}

/* ---------------------------------------------------------------- Ashgrave, PLACEHOLDER rig skeleton
   His size: about twelve times a person (30 px) on the ground, his body some 20 cells long, his wings over 40 across.
   Each part drawn from his state: the wings beat in the sky and fold on the ground, a broken wing hangs torn; the neck
   swings to his breath's mark and the jaw opens on a breath or a roar, a broken jaw hangs cracked; the foreclaws step
   and sweep, one shattered when broken; the tail sways and lashes on its move, its end severed when broken; the flanks
   breathe; fire runs along the spine; in the Unbound the chest splits on the Ember Heart, which pulses. */
function drawAshgrave(g, A, S, z, now, W){
  if (A.state === 'away' || A.state === 'slain' && !(A.slainAt > now - 8)) return;
  const [gx, gy] = S(A.x, A.y), alt = (A.z || 0)*8*z, x = gx, y = gy - alt, k = z*1.6, face = A.dir != null ? A.dir : (A.face || 1) < 0 ? -1 : 1;
  const P = A.parts, unb = A.state === 'unbound' || A.state === 'unbinding', fly = A.state === 'sky', breath = .5 + .5*Math.sin(now*1.6), mv = A.move;
  // his shadow on the ground, crossing whole lines when he flies
  g.fillStyle = `rgba(0,0,0,${fly ? .22 : .38})`; g.beginPath(); g.ellipse(gx, gy, (fly ? 220 : 120)*k*.5, (fly ? 60 : 34)*k*.5, 0, 0, 6.3); g.fill();
  g.save(); g.translate(x, y); g.scale(face*k, k);
  const red = unb ? '#7a1408' : '#4a1410', dark = '#1e0806', ember = unb ? '#ffd040' : '#ff7a20';
  // the tail: segments swaying, a lash on its move
  const lash = mv === 'tail' ? Math.sin(now*10)*1.2 : 0; g.lineCap = 'round';
  let tx = -40, ty = 4; for (let i = 0; i < 9; i++){ if (P.tail.broken && i > 6) break; const a = Math.PI + Math.sin(now*1.3 - i*.5)*.18 + lash*(i/9); const nx = tx + Math.cos(a)*14, ny = ty + Math.sin(a)*6 + i*.6;
    g.strokeStyle = i % 2 ? red : dark; g.lineWidth = 18 - i*1.7; g.beginPath(); g.moveTo(tx, ty); g.lineTo(nx, ny); g.stroke(); tx = nx; ty = ny; }
  if (P.tail.broken){ g.fillStyle = '#ff6020'; g.beginPath(); g.arc(tx, ty, 4, 0, 6.3); g.fill(); }
  // the far wing, then the body, then the near wing (each beats in the sky and folds on the ground; a broken one hangs torn)
  const wing = (side, part) => { const br = P[part].broken, beat = fly ? Math.sin(now*3.2)*1 : -.6, sp = br ? .35 : fly ? 1 : .45;
    g.save(); g.translate(-6, -26); g.scale(1, side); g.rotate(-.5 + beat*.6*(br ? .2 : 1));
    g.fillStyle = br ? '#3a1410' : side < 0 ? '#2e0e0a' : '#5a1a14'; g.strokeStyle = dark; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(70*sp, -60*sp); g.lineTo(140*sp, -40*sp); g.lineTo(120*sp, -10*sp); g.lineTo(150*sp, 10*sp); g.lineTo(100*sp, 14*sp); g.lineTo(110*sp, 34*sp); g.lineTo(50*sp, 22*sp); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#2a0a06'; for (const [fx, fy] of [[140, -40], [150, 10], [110, 34]]){ g.beginPath(); g.moveTo(70*sp, -60*sp); g.lineTo(fx*sp, fy*sp); g.stroke(); }
    if (br){ g.fillStyle = '#ff5020'; g.fillRect(60*sp, -20*sp, 18, 3); }
    if (P[part].flash > 0){ g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(); } g.restore(); };
  wing(-1, 'wingL');
  // the body: flanks breathing, fire along the spine, the Ember Heart when Unbound
  const bw = 46 + breath*2; g.fillStyle = red; g.beginPath(); g.ellipse(0, -18, bw, 22 + breath, 0, 0, 6.3); g.fill(); g.strokeStyle = dark; g.lineWidth = 2; g.stroke();
  for (let i = 0; i < 8; i++){ const sx = -36 + i*10, f = Math.sin(now*5 + i)*.5 + .5; g.fillStyle = `rgba(255,${110 + 90*f|0},40,${.5 + .4*f})`; g.beginPath(); g.moveTo(sx, -38); g.lineTo(sx + 4, -48 - f*5); g.lineTo(sx + 8, -38); g.fill(); }
  if (unb){ const p = .6 + .4*Math.sin(now*4); g.fillStyle = `rgba(255,${200 + 40*p|0},80,${p})`; g.beginPath(); g.ellipse(6, -16, 12 + 4*p, 10 + 3*p, 0, 0, 6.3); g.fill(); }
  // the foreclaws: stepping as he walks, a sweep on its move; one shattered when broken
  const step = Math.sin(now*2.4), sweep = mv === 'sweep' || mv === 'grab' ? Math.sin(now*12)*14 : 0;
  for (const s of [-1, 1]){ g.strokeStyle = dark; g.lineWidth = 9; g.beginPath(); g.moveTo(24, -6); g.lineTo(34 + s*step*4 + (s > 0 ? sweep : 0), 16); g.stroke();
    if (!(P.claws.broken && s > 0)){ g.fillStyle = '#c8b090'; for (let c = 0; c < 3; c++) g.fillRect(32 + c*3 + s*step*4 + (s > 0 ? sweep : 0), 16, 2, 5); } }
  // the neck and head: swinging to his mark; the jaw opening on breath and roar, cracked when broken
  const open = P.jaw.broken ? .25 : mv === 'breath' ? .8 : mv === 'roar' ? 1 : .08 + .05*breath, nx = 58, ny = -44 + Math.sin(now*1.1)*3;
  g.strokeStyle = red; g.lineWidth = 16; g.beginPath(); g.moveTo(34, -24); g.quadraticCurveTo(50, -50, nx, ny); g.stroke();
  g.fillStyle = red; g.beginPath(); g.moveTo(nx - 6, ny - 8); g.lineTo(nx + 26, ny - 4); g.lineTo(nx + 22, ny + 2); g.lineTo(nx - 4, ny + 4); g.fill();
  g.save(); g.translate(nx, ny + 2); g.rotate(open*.6); g.fillStyle = P.jaw.broken ? '#3a1410' : dark; g.fillRect(0, 0, 22, 5); g.restore();
  g.fillStyle = ember; g.fillRect(nx + 10, ny - 5, 3, 2);
  if (mv === 'breath' && !P.jaw.broken){ for (let i = 0; i < 14; i++){ const d = i*9, a = open*.3 + Math.sin(now*20 + i)*.08; g.fillStyle = `rgba(255,${180 - i*8},40,${1 - i/15})`; g.beginPath(); g.arc(nx + 24 + d*Math.cos(a), ny + 4 + d*Math.sin(a) + i*1.5, 4 + i*.9, 0, 6.3); g.fill(); } }
  wing(1, 'wingR');
  g.restore();
}
/* his parts' bars for the war's card (view/hud: AW4): [name, share, broken] */
export function partBars(A){ return A.state === 'unbound' || A.state === 'unbinding' ? [['the Ember Heart', A.heart/A.heartMax, false]] : PARTS.map(P => [P.name, A.parts[P.k].hp/A.parts[P.k].max, A.parts[P.k].broken]); }
export { coShare };
