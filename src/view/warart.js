/* The Ashfall War's own art (AW art lay-in): every piece from the user's reference sheets (docs/art/war/), cut into moving
   parts by tools/art/war_art.py and laid on the war's own page (assets/war.png, src/gfx/war-meta.js), drawn here as the
   preview frames draw them: Ashgrave's rig (far wing, tail, far legs, body, near legs, head, near wing; each part turned on
   its pivot, a broken part its own art, the Unbound's lava-cracked parts and the heart cage), the drake's rig, the host and
   the realm's troops (a company's colour in place of the realm's blue cloth), the field's pieces (the trebuchet's beam and
   counterweight, the ballista's winch, bolt, arms and wheels), cloth that stirs and fire that licks, each with a cast shadow
   laid on the ground and a contact shadow. View only. */
import { WAR_META as M } from '../gfx/war-meta.js';
import { poseAt } from './warranks.js';

export const WAR_ART = {ready: false};
let page = null;
export function loadWarArt(src = 'assets/war.png'){
  if (page || typeof Image === 'undefined') return; page = new Image(); let tried = false;
  /* a page shorter than the meta needs is a stale copy from the browser's cache: fetched once more past every cache (as the atlas, iq-m5-344b) */
  const rows = Object.values(M).reduce((m, gp) => Math.max(m, ...Object.values(gp).map(p => p && p.r ? p.r[1] + p.r[3] : 0)), 0);
  page.onload = () => { if (page.height < rows && !tried){ tried = true; page.src = src + '?__fresh=' + Date.now(); return; } WAR_ART.ready = true; }; page.src = src; }
/* his wing spread wide (tools/art/ashwing.py from the user's flight sheet), for rearing, roaring, taking off and landing;
   SPREAD.pv where it meets his shoulder. Shaded once like every part of him, then kept */
const SPREAD = {pv: [559, 258], img: null, c: null, far: null};
function spreadWing(far){ if (!SPREAD.img && typeof Image !== 'undefined'){ SPREAD.img = new Image(); SPREAD.img.src = 'assets/war_wing.png'; }
  const im = SPREAD.img; if (!im || !im.complete || !im.naturalWidth) return null;
  if (!SPREAD.c){ const c = cv(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); volume(c, true, false); SPREAD.c = c;
    const f = cv(im.width, im.height), x = f.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(10,4,16,.32)'; x.fillRect(0, 0, f.width, f.height); SPREAD.far = f; }
  return far ? SPREAD.far : SPREAD.c; }
/* the whole flight sheet at its own pixels (tools/art/ashwing.py): aloft, wings tip to tip over forty tiles */
const FLIGHT = {img: null};
function flightBig(){ if (!FLIGHT.img && typeof Image !== 'undefined'){ FLIGHT.img = new Image(); FLIGHT.img.src = 'assets/war_flight.png'; } const im = FLIGHT.img; return im && im.complete && im.naturalWidth ? im : null; }

const R2D = Math.PI/180;
const cv = (w, h) => { const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), {width: w, height: h}); return c; };
/* a piece on its own canvas, once (for tints and shadows) */
const PIECES = new Map();
function piece(gp, nm){ const k = gp + ':' + nm; let c = PIECES.get(k); if (c) return c; const m = M[gp][nm]; if (!m || !WAR_ART.ready) return null;
  c = cv(m.r[2], m.r[3]); c.getContext('2d').drawImage(page, m.r[0], m.r[1], m.r[2], m.r[3], 0, 0, m.r[2], m.r[3]); if (gp === 'ash' && !/_v$|heart|flight/.test(nm)) volume(c, /wing/.test(nm), /^(fore|hind)/.test(nm)); PIECES.set(k, c); return c; }
/* Ashgrave's volume (the user, 1 Dec: "ashgrave looks very 2dimensional compared to the heroes"), once a piece, by hand
   over the sheet's own pixels in banded steps, never a smooth wash: each plate's upper left lit and its far side in cool
   shade by the way its edge turns (a distance field from the silhouette), a rim of light along every top edge against the
   sky, the underside and belly in cool shadow, a wing's membrane thinner in the middle and lit at its edges */
export const ASH_VOL = {reach: 12, rim: .42, under: -.3, bands: [[.4, .26], [.14, .1], [-.06, 0], [-.22, -.12], [-9, -.24]]};
function volume(c, wing, leg){ const W = c.width, H = c.height, q = c.getContext('2d'), im = q.getImageData(0, 0, W, H), p = im.data, R = ASH_VOL.reach, D = new Float32Array(W*H), op = i => p[i*4 + 3] > 60;
  for (let i = 0; i < W*H; i++) D[i] = op(i) ? R : 0;
  for (let it = 0; it < 2; it++){ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; if (!D[i]) continue; let m = D[i]; if (x) m = Math.min(m, D[i - 1] + 1); if (y) m = Math.min(m, D[i - W] + 1); D[i] = m; }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--){ const i = y*W + x; if (!D[i]) continue; let m = D[i]; if (x < W - 1) m = Math.min(m, D[i + 1] + 1); if (y < H - 1) m = Math.min(m, D[i + W] + 1); D[i] = m; } }
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : D[y*W + x];
  const tint = (i, f, warm) => { const j = i*4; if (f > 0){ p[j] = p[j] + (255 - p[j])*f*(warm ? 1 : .8); p[j + 1] = p[j + 1] + (255 - p[j + 1])*f*(warm ? .78 : .8); p[j + 2] = p[j + 2] + (255 - p[j + 2])*f*(warm ? .5 : .9); }
    else { const k = 1 + f; p[j] *= k*.94; p[j + 1] *= k*.97; p[j + 2] = p[j + 2]*k + (1 - k)*38; } };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; if (!D[i]) continue; const d = D[i];
    if (!leg && (!at(x, y - 1) || !at(x, y - 2))){ tint(i, ASH_VOL.rim*(at(x, y - 1) ? .55 : 1), true); continue; }      // the rim along a top edge, against the sky (never a leg's: its top is under the body)
    if (!at(x, y + 1) && y > H*.35){ tint(i, ASH_VOL.under, false); continue; }      // the underside's edge in cool shadow
    const gx = at(x + 1, y) - at(x - 1, y), gy = at(x, y + 1) - at(x, y - 1), g = Math.hypot(gx, gy), turn = g ? (gx + gy)/(g*1.414) : 0, edge = 1 - Math.min(d, R)/R;
    if (leg && y < 8) continue;      /* (a leg's top rows meet the body: left as drawn) */
    let s = turn*edge*.95 + (wing ? -.1*(1 - edge) : .08*(1 - edge)) - (y/H > .62 && !wing ? (y/H - .62)*.55 : 0);      /* (a wing thinner and darker in its middle; a body's lower part, the belly where the legs meet it, in shade) */
    for (const [lo, f] of ASH_VOL.bands) if (s >= lo){ if (f) tint(i, f, f > 0); break; } }
  q.putImageData(im, 0, 0); }
/* a darker copy (the far wing, the far legs) and a shadow's silhouette */
const TINTS = new Map();
function tinted(gp, nm, how){ const k = gp + ':' + nm + ':' + how; let c = TINTS.get(k); if (c) return c; const src = piece(gp, nm); if (!src) return null;
  c = cv(src.width, src.height); const x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-atop';
  x.fillStyle = how === 'shadow' ? 'rgb(14,10,22)' : 'rgba(10,4,16,.32)'; x.fillRect(0, 0, c.width, c.height); TINTS.set(k, c); return c; }

/* a company's colour in place of the realm's blue cloth (the defenders' sheets): tabard, sash, plume, shield field */
const LIVE = new Map();
export function liveried(nm, col){ if (!col) return piece('fig', nm); const k = nm + ':' + col; let c = LIVE.get(k); if (c) return c; const src = piece('fig', nm); if (!src) return null;
  c = cv(src.width, src.height); const x = c.getContext('2d'); x.drawImage(src, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  const C = col.match(/\w\w/g).map(h => parseInt(h, 16));
  for (let i = 0; i < p.length; i += 4){ const r = p[i], g = p[i + 1], b = p[i + 2]; if (!p[i + 3] || !(b > r + 18 && b > g + 8)) continue;
    const v = (r + g + b)/3/110; for (let ch = 0; ch < 3; ch++) p[i + ch] = Math.max(0, Math.min(255, C[ch]*v + (v > 1.25 ? (v - 1.25)*90 : 0))); }
  x.putImageData(d, 0, 0); LIVE.set(k, c); return c; }

/* a cast shadow laid on the ground away from the sun (sheared and flattened from the foot) and a contact shadow there */
function castShadow(g, img, x, y, k, face, lean = .55, flat = .3, a = .34){
  g.save(); g.globalAlpha = a; g.translate(x, y); g.transform(1, 0, -lean*face, flat, 0, 0); g.scale(face*k, k); g.drawImage(img, -img.width/2, -img.height); g.restore();
  g.fillStyle = 'rgba(14,10,22,.5)'; g.beginPath(); g.ellipse(x, y, img.width*k*.36, Math.max(1.5, 2.4*k), 0, 0, 6.3); g.fill(); }

/* a soft pool of shadow on the ground, darkest under the middle */
function softShadow(g, x, y, rx, ry){
  g.save(); g.translate(x, y); g.scale(1, ry/rx); const G = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  G.addColorStop(0, 'rgba(14,10,22,.42)'); G.addColorStop(.6, 'rgba(14,10,22,.22)'); G.addColorStop(1, 'rgba(14,10,22,0)'); g.fillStyle = G; g.fillRect(-rx, -rx, rx*2, rx*2); g.restore(); }

/* a layer of a rig, turned by ang (degrees, the preview's sense: positive turns the picture anticlockwise) on its pivot */
function layer(g, gp, nm, ang, dx, dy, dark){
  const m = M[gp][nm]; if (!m) return; const img = dark ? tinted(gp, nm, 'far') : piece(gp, nm); if (!img) return;
  if (!ang){ g.drawImage(img, m.at[0] + dx, m.at[1] + dy); return; }
  const [px, py] = m.pv; g.save(); g.translate(px + dx, py + dy); g.rotate(-ang*R2D); g.translate(-px, -py); g.drawImage(img, m.at[0], m.at[1]); g.restore(); }

/* Ashgrave: o = {beat -1..1, neck, tail (degrees), walk (0..1 or null), breath 0..1, broken: Set of 'wingL', 'wingR', 'claws',
   'tail', 'jaw', unbound, fly, spread (his wings wide: rearing, roaring, taking off, landing)}. Drawn with his feet at (x, y), k pixels a pixel, face 1 right or -1 left. */
export const ASH_K = 1.11;      /* (the design's twelve times a person's height: the sheet stood about eleven, R7 measured; within 1.25, never a further upscale) */
export function drawAshgraveArt(g, x, y, k, face, o){
  if (!WAR_ART.ready) return false; k *= ASH_K; const A = M.ashRig, br = o.broken || new Set(), u = o.unbound ? '_u' : '';
  if (o.fly && !br.has('wingL') && !br.has('wingR') && !u){      // aloft: the flight sheet, bobbing on its beats
    const img = flightBig() || piece('ash', 'flight'); if (!img) return false; const bob = Math.sin((o.t || 0)*3.2)*4;
    g.save(); g.translate(x, y - bob*k); g.scale(face*k, k); g.drawImage(img, -img.width/2, -img.height); g.restore(); return true; }
  const body = piece('ash', 'body' + u); if (body){ softShadow(g, x + face*12*k, y, body.width*k*.5, 30*k); const sh = tinted('ash', 'body' + u, 'shadow'); if (sh){ g.save(); g.globalAlpha = .16; g.translate(x, y); g.transform(1, 0, -.5*face, .26, 0, 0); g.scale(face*k, k); g.drawImage(sh, -sh.width/2, -sh.height); g.restore(); } }      /* (his cast shadow, sheared away from the sun and faint, over the soft pool) */      /* (a pool of shadow under him: a sheared silhouette this big ended in a hard line at his feet) */
  g.save(); g.translate(x, y); g.scale(face*k, k); g.translate(-A.size[0]/2, -A.ground);
  const lift = py => -(A.ground - py)*.014*(o.breath || 0), sw = ph => o.walk == null ? 0 : 8*Math.sin(2*Math.PI*ph), w0 = o.walk || 0, bob = o.walk == null ? 0 : -Math.abs(Math.sin(2*Math.PI*w0))*2;
  const pulse = .35 + .35*Math.sin((o.t || 0)*2.6);      /* the Unbound's veins brightening and dimming, slower than his breath */
  const L = (nm, ang, dy, dark) => { const m = M.ash[nm]; if (!m) return; const d2 = dy + lift(m.pv ? m.pv[1] : m.at[1]); layer(g, 'ash', nm, ang, 0, d2, dark);
    const v = nm.endsWith('_u') && M.ash[nm.slice(0, -2) + '_v'] ? nm.slice(0, -2) + '_v' : null;
    if (v){ g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = pulse; layer(g, 'ash', v, ang, 0, d2); g.restore(); } };
  const wing = far => { const whole = !u && !br.has(far ? 'wingL' : 'wingR'), sp = o.spread && whole ? spreadWing(far) : null;
    if (sp){ const [sx, sy] = A.shoulder, X = sx + (far ? A.far[0] : 0), Y = sy + (far ? A.far[1] : 0) + lift(sy), ang = -38 - (o.beat || 0)*14 + (far ? 12 : 0);      /* (spread up and back over him, beating slow: the span over forty tiles) */
      g.save(); g.translate(X, Y); g.rotate(-ang*R2D); if (far) g.scale(.92, .92); g.drawImage(sp, -SPREAD.pv[0], -SPREAD.pv[1]); g.restore(); return; }
    const nm = u ? 'wing_u' : br.has(far ? 'wingL' : 'wingR') ? 'wing_broken' : 'wing', m = M.ash[nm], img = far ? tinted('ash', nm, 'far') : piece('ash', nm); if (!img) return;
    const [sx, sy] = A.shoulder, X = sx + (far ? A.far[0] : 0), Y = sy + (far ? A.far[1] : 0) + lift(sy), ang = A.wingAng - (o.beat || 0)*34 + (far ? A.far[2] : 0);
    g.save(); g.translate(X, Y); g.rotate(-ang*R2D); if (far) g.scale(.92, .92); g.drawImage(img, -m.pv[0], -m.pv[1]); g.restore(); };      /* (the far wing a little smaller: further off) */
  wing(true);
  L(br.has('tail') && !u ? 'tail_broken' : 'tail' + u, o.tail || 0, bob);
  L('hindF' + u, sw(w0), bob*.5, true); L('foreF' + u, sw(w0 + .5), bob*.5, true);      /* (the far legs in shade: depth) */
  L(br.has('jaw') && !u ? 'body_jaw' : 'body' + u, 0, bob);
  L('hind' + u, sw(w0 + .5), bob*.5);
  const cl = br.has('claws') && !u; L(cl ? 'fore_broken' : 'fore' + u, sw(w0) + (cl ? -7 : 0), bob*.5 + (cl ? -6 : 0));
  L(br.has('jaw') && !u ? 'head_broken' : 'head' + u, o.neck || 0, bob);
  if (u){ const h = piece('ash', 'heart_u'); if (h){ const [hx, hy] = A.heart, p = .85 + .15*Math.sin((o.t || 0)*4); g.save(); g.globalAlpha = p; g.drawImage(h, hx - h.width/2, hy - h.height/2 + bob + lift(hy)); g.restore(); } }
  wing(false);
  g.restore(); return true; }

/* a drake: aloft its legs drawn up and turned a little, its wings beating; on the ground standing and stepping */
export function drawDrakeArt(g, x, y, k, face, o){
  if (!WAR_ART.ready) return false; const D = M.drakeRig, base = piece('drake', 'base'); if (!base) return false;
  const beat = o.fly ? Math.sin((o.t || 0)*5) : (o.beat || 0), tuck = o.fly ? 1 : 0, rise = o.fly ? 26 : 0, mb = M.drake.base;
  if (!o.fly) castShadow(g, base, x, y, k, face); else { g.fillStyle = 'rgba(14,10,22,.3)'; g.beginPath(); g.ellipse(x, y, base.width*k*.25, 3*k, 0, 0, 6.3); g.fill(); }
  g.save(); g.translate(x, y - rise*k); g.scale(face*k, k); if (o.fly) g.rotate(-8*R2D); g.translate(-(mb.at[0] + mb.r[2]/2), -D.ground);
  const up = -9*tuck;
  layer(g, 'drake', 'wingF', beat*20 - 6*tuck, 0, 0, true); layer(g, 'drake', 'hindF', -16*tuck, 0, up); layer(g, 'drake', 'foreF', 12*tuck, 0, up); layer(g, 'drake', 'tail', -6*tuck, 0, 0);
  g.drawImage(base, mb.at[0], mb.at[1]);
  layer(g, 'drake', 'hind', -16*tuck, 0, up); layer(g, 'drake', 'fore', 12*tuck, 0, up); layer(g, 'drake', 'wingN', -beat*26, 0, 0);
  g.restore(); return true; }

/* a figure of the host or the realm (front or back), its feet at (x, y); a company's colour col (#rrggbb) for the realm's */
export function drawFigArt(g, nm, x, y, k, face, col, bob, pose){
  if (!WAR_ART.ready) return false; const img = col ? liveried(nm, col) : piece('fig', nm); if (!img) return false;
  g.fillStyle = 'rgba(14,10,22,.32)'; g.beginPath(); g.ellipse(x, y, img.width*k*.32, Math.max(1, 2*k), 0, 0, 6.3); g.fill();
  g.save(); g.translate(x, y - (bob || 0)*k); g.scale(face*k, k);
  if (pose){ const [c, X, fw] = poseAt(img, pose); g.drawImage(c, X, 0, fw, img.height, -fw/2, -img.height, fw, img.height); } else g.drawImage(img, -img.width/2, -img.height); g.restore(); return true; }

/* cloth that stirs: each row of a banner's box drawn again shifted by the wind (a hanging banner swings from its rod, a
   pennant ripples out from its pole), over its own fold in shadow */
function cloth(g, gp, nm, box, ph, at){
  const img = piece(gp, nm); if (!img) return; const [x0, y0, x1, y1, how] = box, lx = x0 - at[0], ly = y0 - at[1], w = x1 - x0 + 1, h = y1 - y0 + 1;
  for (let r = 0; r < h; r += 2){ const t = r/h, dx = how === 'hang' ? Math.round(Math.sin(ph + r*.35)*1.6*t) : 0, dy = how !== 'hang' ? Math.round(Math.sin(ph + r*.5)*1.2) : 0;
    if (dx || dy) g.drawImage(img, lx, ly + r, w, 2, x0 + dx, y0 + r + dy, w, 2); } }

/* the field's pieces: s = {wind (winch, degrees), arm (the trebuchet's beam, negative throws), loosed, roll (wheels)} */
export function drawEngineArt(g, name, x, y, k, face, s, t){
  if (!WAR_ART.ready) return false; const E = M.engRig[name], bm = M.eng[name + ':base'], base = piece('eng', name + ':base'); if (!base || !E) return false;
  castShadow(g, base, x, y, k, face);
  g.save(); g.translate(x, y); g.scale(face*k, k); g.translate(-(bm.at[0] + bm.r[2]/2), -E.ground);
  const parts = Object.keys(M.eng).filter(n => n.startsWith(name + ':') && n !== name + ':base').map(n => [n.split(':')[1], M.eng[n]]);
  const arm = s.arm || 0, hub = (M.eng[name + ':arm'] || {}).pv;
  const ang = nm => nm.startsWith('wheel') && name === 'ballista' ? (s.roll || 0) : nm === 'wheel' || nm === 'winch' ? (s.wind || 0) : nm === 'arm' ? arm : nm === 'armL' ? (s.loosed ? -5 : 0) : nm === 'armR' ? (s.loosed ? 5 : 0) : nm === 'sling' || nm === 'stone' ? arm*.35 : 0;
  const turn = p => { const a = arm*R2D, X = p[0] - hub[0], Y = p[1] - hub[1]; return [hub[0] + X*Math.cos(a) + Y*Math.sin(a) - p[0], hub[1] - X*Math.sin(a) + Y*Math.cos(a) - p[1]]; };
  const off = nm => { if (name !== 'trebuchet' || !arm || !hub) return [0, 0];      /* the box hangs under the beam's short end (the true pivot); the sling and its stone ride the long end */
    if (nm === 'weight' && E.short) return turn(E.short); if (nm === 'sling' || nm === 'stone') return turn(M.eng[name + ':sling'].pv); return [0, 0]; };
  const draw = lay => { for (const [nm, m] of parts) if (m.layer === lay && !(nm === 'stone' && arm <= -70)){ const [dx, dy] = off(nm); layer(g, 'eng', name + ':' + nm, ang(nm), dx, dy); } };
  draw('back'); g.drawImage(base, bm.at[0], bm.at[1]);
  for (const [nm, m] of parts) if (m.layer === 'base' && !(nm === 'rope' && arm) && !(nm === 'bolt' && s.loosed)) layer(g, 'eng', name + ':' + nm, 0, 0, 0);      /* (the pull rope let go as the beam swings, the bolt gone once loosed) */
  for (const c of E.cloth) cloth(g, 'eng', name + ':base', c, t*2 + x*.01, bm.at);
  if (E.fire){ const [x0, y0, x1, y1] = E.fire, f = .7 + .3*Math.sin(t*9 + x); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35*f; g.fillStyle = 'rgb(255,150,50)'; g.beginPath(); g.ellipse((x0 + x1)/2, (y0 + y1)/2, (x1 - x0)*.45, (y1 - y0)*.4, 0, 0, 6.3); g.fill(); g.restore(); }
  draw('front'); draw('top');
  g.restore(); return true; }

/* a wall's section laid along its line from (ax, ay) to (bx, by) on screen: stretched along the line, sheared to its slope,
   stakes upright at z, with its shadow cast on the ground behind (view/warwalls.js) */
export function drawWallArt(g, nm, ax, ay, bx, by, z){
  if (!WAR_ART.ready) return false; const m = M.wall && M.wall[nm], img = piece('wall', nm); if (!img || !m) return false;
  const sx = (bx - ax)/img.width, sy = (by - ay)/img.width, sh = tinted('wall', nm, 'shadow');
  if (sh){ g.save(); g.globalAlpha = .3; g.translate(ax, ay); g.transform(sx, sy, -.55*z, .3*z, 0, 0); g.drawImage(sh, 0, -m.ground); g.restore(); }
  g.save(); g.translate(ax, ay); g.transform(sx, sy, 0, z, 0, 0); g.drawImage(img, 0, -m.ground); g.restore(); return true; }
/* a wall's end post standing at (x, y) at its own width */
export function drawWallPost(g, nm, x, y, z, face){
  if (!WAR_ART.ready) return false; const m = M.wall && M.wall[nm], img = piece('wall', nm); if (!img || !m) return false;
  g.save(); g.translate(x, y); g.scale(z*(face || 1), z); g.drawImage(img, -img.width/2, -m.ground); g.restore(); return true; }
