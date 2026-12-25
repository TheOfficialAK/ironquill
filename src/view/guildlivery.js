/* The guild's livery seen (iq-m5-345; the user, 28 Nov: L1A "renown made visible", and "ensure liveries are actually
   visible on the guild grounds"). View only: nothing here touches the simulation; what it reads (the colours, the arms, the
   rank, a town's standing, a raid's marks) comes from sim/heraldry.js and sim/colours.js.

   In the Guild Quarter (view/hallmap.js):
     tabards   the gate wardens, the guards on their rounds and the household guard in a tabard of the guild's colours
               (the field in the first colour, a pale of the second down the middle, its charge at the breast, a belt over
               it); the Steward, the staff and the household the guild's favour, a sash of the colours across the chest (iq-m5-349). Front and back,
               following the body's bob (view/rig.js returns body), drawn over the figure like a captain's sash
     the gate  a tall mast by the gate's west post flying the guild's flag in its arms, waving; the arms painted on a heater
               shield on each of the gate's posts, on a backing board, in an iron rim
     bunting   on the guild's feast days (the first and the fifteenth of each month) strings of pennants in its two colours
               round the square and across the gate
     the hall  the standard at the high table: a great swallowtail in the arms on a gilt crossbar on the wall behind the
               high seat (view/walldeco.js wd_standard), the great hall's and chapel's windows in heraldic glass of the
               guild's colours (wd_window v & 8), and a livery hanging (wd_livery) on the back wall of each room raised
               from rank D
     marks     after a raid, until it is mended (g.realm.raids.after): the gate's flag slashed and hanging in rags, the
               shields hacked across, no bunting, the tabards as they were
   In towns (view/citymap.js), by how well the colours are known there (sim/colours.js show):
     favours   townsfolk wearing the guild's favour, a sash of its colours across the chest (iq-m5-349), a share of them by the show (at most four in ten)
     children  at a feast in the town, its children in little tabards of the guild's colours where the colours show well
     works     the guild's banner on a mast over every work it paid for there (a fountain, a chapel, a gatehouse)
   Drawn by hand in canvas, in the colours' own ramps (lighter and warmer in the light, darker and cooler in the shade, a
   coloured outline beneath, never black), one light from the upper left whichever way the figure faces (the
   pixel-world-design rules). */
import { guildCols, heraldryOf } from '../sim/heraldry.js';
import { cloth } from './bannerart.js';
import { slanted } from './walldeco.js';
import { show, seen, marred as rawMarred } from '../sim/colours.js';
import { dateOf } from '../sim/calendar.js';
import { rankIndex } from '../sim/ranks.js';
import { worksOf } from '../world/works.js';
import { themeCols } from '../sim/themes.js';      // the themed season's colours (iq-m5-353)
import { FAMILY } from '../sim/alastair.js';

export const LIV = {on: true, favourMax: .4, childAt: .2, worksAt: .1, feastDays: [1, 15], throttle: .5};
export const LIV_LOG = globalThis.__IQ_LIVLOG = {tabard: 0, favour: 0, child: 0, flag: 0, shield: 0, bunting: 0, works: 0, standard: 0, hang: 0, torn: 0};      // (the policing's eyes)
const DAY_S = 1800;
const hsh = (...a) => { let h = 2166136261; for (const v of a){ const s = String(v); for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } } return (h >>> 0)/4294967296; };

/* ---------------------------------------------------------------- the colours' ramps */
const hex2 = c => { const v = parseInt(String(c).slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
const toHex = ([r, g, b]) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/* light (warmer), mid, shade (cooler), outline (deep, coloured): a hue-shifted ramp from one colour */
const RAMPS = new Map();
export function ramp(c){ let R = RAMPS.get(c); if (R) return R; const [r, g, b] = hex2(c);
  R = [toHex([r*1.18 + 22, g*1.12 + 16, b*1.02 + 6]), toHex([r, g, b]), toHex([r*.74, g*.76, b*.86 + 8]), toHex([r*.46, g*.46, b*.58 + 10])]; RAMPS.set(c, R); return R; }
export const marred = g => rawMarred(g);
export const feastDay = g => LIV.feastDays.includes(dateOf(Math.floor(((g && g.clock) || 0)/DAY_S) + 1).day);

/* ---------------------------------------------------------------- on the figures */
const BELT = ['#9a6a3e', '#6e4a2c', '#4a3020', '#2e1e16'], BRASS = ['#f2d68a', '#c09a48', '#7e6030'];
function painter(g, x0, y0, fc, s){
  const R = (sx, sy, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x0 + sx*s), Math.round(y0 + sy*s), Math.max(1, Math.round(w*s)), Math.max(1, Math.round(h*s))); };
  const L = (dx, w) => fc > 0 ? dx : -dx - w + 1;
  return {px: (dx, dy, c, w = 1, h = 1) => R(L(dx, w), dy, w, h, c), scr: (sx, dy, c, w = 1, h = 1) => R(sx, dy, w, h, c)};
}
/* a tabard over the body: front (the figure toward the eye) or back. k: 1 an adult, .75 a child (shorter and narrower) */
function tabard(P, A, B, view, child){
  const top = child ? -13 : -17, bot = child ? -6 : -7, x0 = child ? -1 : -2, w = child ? 5 : 7, mid = x0 + Math.floor(w/2);
  for (let y = top; y <= bot; y++){ const hem = y === bot;
    for (let k = 0; k < w; k++){ const dx = x0 + k, lit = k === 0 ? 0 : k >= w - 2 ? 2 : 1; let c = A[lit];
      if (dx === mid) c = B[lit === 2 ? 2 : lit === 0 ? 0 : 1];      // the pale of the second colour
      if (hem && (k + (view === 'back' ? 1 : 0)) % 2) c = A[3];      // a vandyked hem
      P.px(dx, y, c); } }
  P.px(x0, top, A[0], w, 1); P.px(x0 - 1, top + 1, A[3], 1, bot - top - 1); P.px(x0 + w, top + 1, A[3], 1, bot - top - 1);      // the shoulders lit, a coloured edge down the sides
  if (view !== 'back' && !child){ P.px(mid - 1, top + 3, B[0], 3, 1); P.px(mid - 1, top + 4, B[1], 3, 1); P.px(mid, top + 5, B[2]); P.px(mid - 1, top + 3, B[3]); }      // the charge at the breast
  const by = child ? -9 : -11; P.px(x0, by, BELT[1], w, 1); P.px(x0, by, BELT[0], 2, 1); P.px(x0 + w - 1, by, BELT[2]); if (view !== 'back') P.px(mid, by, BRASS[0]);
}
/* the favour (iq-m5-349; the user: "a sash that reads at the usual zoom, not a tiny rosette"): a sash of the colours from
   the near shoulder across the chest to the far hip, front and back (from behind it runs the other way, as a real sash
   does), three pixels deep: the first colour lit along its upper edge and shaded along its lower, a stripe of the second
   colour down its middle, a coloured line under it on the body; a knot and two tails of the second colour at the hip.
   It crosses the other way from a captain's sash (view/travelkit.js captainOver), so the two never lie on one another */
function favour(P, A, B, view){ const back = view === 'back', x0 = back ? 3 : -3, dir = back ? -1 : 1, top = -17, n = 8;
  for (let t = 0; t <= n; t++){ const x = x0 + Math.round(t*7/n)*dir, y = top + t;
    P.px(x, y, A[0]); P.px(x, y + 1, B[1]); P.px(x, y + 2, A[2]); P.px(x - dir, y + 2, A[3]); }
  const kx = x0 + 7*dir, ky = top + n + 1;
  P.px(kx, ky, B[0]); P.px(kx + dir, ky, B[1]); P.px(kx, ky + 1, B[2]); P.px(kx + dir, ky + 1, B[3]);      // the knot
  P.px(kx, ky + 2, B[1]); P.px(kx, ky + 3, B[2]); P.px(kx + dir, ky + 2, A[1]); P.px(kx + dir, ky + 3, A[2]); P.px(kx + dir, ky + 4, A[3]); }      // its two tails
/* drawn after the figure (view/world.js, beside the captain's sash): e.liv = {cols, kind: 'tabard' | 'favour' | 'child'} */
export function liveryOver(g, e, RG, fc, sc){
  const W = e && e.liv; if (!LIV.on || !W || !RG || RG.rot || e.downed || e.asleep || e.hidden) return; const cols = W.cols || ['#1e2a5a', '#e8b04a'], A = ramp(cols[0]), B = ramp(cols[1]);
  const view = RG.view === 'back' ? 'back' : 'front', x0 = Math.round(RG.x + (RG.body ? RG.body[0] : 0)), y0 = Math.round(RG.y + (RG.body ? RG.body[1] : 0)), s = sc || 1, child = W.kind === 'child';
  const paint = P => { if (W.kind === 'tabard' || child) tabard(P, A, B, view, child); else favour(P, A, B, view, false); };
  const K = LIV_STAMP.on ? liveryStamp(cols[0] + cols[1] + W.kind + view + (fc > 0 ? 1 : 0) + s, s, fc, paint) : null;
  if (K) g.drawImage(K.c, x0 - K.ox, y0 - K.oy); else paint(painter(g, x0, y0, fc, s));
  LIV_LOG[child ? 'child' : W.kind === 'tabard' ? 'tabard' : 'favour']++; }
/* a livery painted once by its colours, kind, side, facing and scale and stamped (iq-m5-405: some 80 one-pixel squares a
   wearer a frame, hundreds a frame in the Quarter): every square sits a whole number of pixels off the figure's rounded
   point, so the stamp lays the very same pixels */
export const LIV_STAMP = {on: true};
const LIVC = new Map();
function liveryStamp(key, s, fc, paint){ let K = LIVC.get(key); if (K) return K; if (typeof document === 'undefined') return null;
  const ox = Math.ceil(10*Math.abs(s)) + 2, oy = Math.ceil(22*Math.abs(s)) + 2, c = document.createElement('canvas'); c.width = ox*2; c.height = oy + Math.ceil(4*Math.abs(s)) + 2;
  const q = c.getContext('2d'); q.imageSmoothingEnabled = false; paint(painter(q, ox, oy, fc, s)); K = {c, ox, oy};
  if (LIVC.size > 64) LIVC.delete(LIVC.keys().next().value); LIVC.set(key, K); return K; }

/* ---------------------------------------------------------------- the Guild Quarter */
const TAB_ROLES = new Set(['s_ward1', 's_ward2', 's_patrol1', 's_patrol2', 's_patrol3', FAMILY.door.id, FAMILY.ward.id]);
const SKIP_ROLES = new Set([FAMILY.alastair.id, FAMILY.jasmine.id, FAMILY.jovane.id, 's_trainer']);
/* the Quarter's people dressed in the colours (each frame from hallmap's sync, throttled): guards a tabard, the rest a favour;
   visitors, hired masons and the family as they are */
export function dressQuarter(hm, g){ const cols = guildCols(g).slice(0, 2);
  for (const [k, w] of hm.walkers){ if (!w.staff || w.animal){ w.liv = null; continue; } const st = w.staff, id = st.id || k;
    if (w.rival || st.mason || st.visitor || SKIP_ROLES.has(id) || (st.fam && !TAB_ROLES.has(id))){ w.liv = null; continue; }
    w.liv = {cols, kind: TAB_ROLES.has(id) || st.act === 'patrol' ? 'tabard' : 'favour'}; } }

/* a cached canvas, painted once by key */
const CV = new Map();
function canvasOf(key, w, h, paint){ let c = CV.get(key); if (c) return c; if (typeof document === 'undefined') return null; c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; paint(x);
  if (CV.size > 120) CV.delete(CV.keys().next().value); CV.set(key, c); return c; }
const OAK = ['#a8784a', '#7e5634', '#583a24', '#3a261c'], IRON = ['#9aa0aa', '#6c727e', '#4a4e5a', '#2c2e3a'], GILT = ['#fbe39a', '#d8a83e', '#9a7228', '#5e4420'];
/* the guild's flag on its mast (a cloth in its arms, waving a column at a time); torn: slashed through, in rags */
function mastDraw(x, y, g, torn){ const H = 74, design = heraldryOf(g), cols = guildCols(g).slice(0, 2);
  return {x, y, dk: .45, depth: 'a turned mast: lit and shaded faces, its shadow on the ground', draw: (c, sx, sy, now) => { if (!LIV.on) return; const X = Math.round(sx), Y = Math.round(sy) - 4;
    const still = (c, X, Y) => {
      c.fillStyle = 'rgba(20,16,34,.32)'; c.fillRect(X - 1, Y, 20, 2); c.fillRect(X + 1, Y - 1, 8, 1);      // its shadow on the ground, away from the light
      c.fillStyle = OAK[3]; c.fillRect(X - 3, Y - 3, 7, 4); c.fillStyle = OAK[1]; c.fillRect(X - 3, Y - 4, 6, 2); c.fillStyle = OAK[0]; c.fillRect(X - 3, Y - 4, 2, 1);      // the stepped foot
      for (let z = 4; z < H; z++){ c.fillStyle = OAK[0]; c.fillRect(X - 1, Y - z, 1, 1); c.fillStyle = OAK[1]; c.fillRect(X, Y - z, 1, 1); c.fillStyle = OAK[3]; c.fillRect(X + 1, Y - z, 1, 1); }
      c.fillStyle = GILT[1]; c.fillRect(X - 1, Y - H - 2, 3, 2); c.fillStyle = GILT[0]; c.fillRect(X - 1, Y - H - 3, 2, 1); c.fillRect(X, Y - H - 4, 1, 1); c.fillStyle = GILT[3]; c.fillRect(X + 1, Y - H - 1, 1, 1);      // the gilt finial
    };
    const MC = canvasOf('mast|' + H, 24, H + 6, q => still(q, 3, H + 4)); if (MC) c.drawImage(MC, X - 3, Y - H - 4); else still(c, X, Y);      // (the mast itself painted once and kept, some two hundred little rectangles a frame before, iq-m5-404)
    const FW = 22, FH = 14, cv = cloth(design, cols, FW, FH, torn ? 'flag' : 'tail'); if (!cv) return; const wave = Math.floor(now*5);
    for (let i = 0; i < FW + 2; i++){ if (torn && i > 6 && (i*7 + 3) % 5 < 2) continue; const amp = i > 2 ? Math.round(Math.sin(now*3.2 - i*.45)*1.4*Math.min(1, i/8)) : 0, cut = torn ? Math.max(0, i - 8) : 0;
      const hh = FH + 2 - (torn ? Math.min(FH - 2, Math.floor(cut*.7) + ((i*5) % 3)) : 0); c.drawImage(cv, i, 0, 1, hh, X + 2 + i, Y - H + 2 + amp + (torn ? Math.floor(cut*.4) : 0), 1, hh); }
    if (torn){ c.fillStyle = 'rgba(30,20,20,.55)'; for (let k = 0; k < 5; k++) c.fillRect(X + 6 + k*3, Y - H + 4 + (k*5) % 9, 1, 3); LIV_LOG.torn++; }
    LIV_LOG.flag++; }}; }
/* the arms painted on a heater shield on a gate post, carved into an oak plaque with real thickness (iq-m5-365: it stood as a
   flat sticker): the board's lit top and left edge, its shaded right side and underside two pixels deep, an iron rim, a
   cast shadow on the post's stone and a contact shadow where it sits; hacked: two cuts across, a chip */
const SLANT = {}, SHADOW = {};
/* a picture's own shape in black, made once (its shadow was filtered to black again every frame, off the chip) */
const blackOf = K => { const v = document.createElement('canvas'); v.width = K.width; v.height = K.height; const q = v.getContext('2d'); q.drawImage(K, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#000'; q.fillRect(0, 0, v.width, v.height); return v; };      /* (drawlint: made once a shield and kept in SHADOW by shieldDraw) */
function shieldDraw(x, y, z, g, hacked, sl){ const design = heraldryOf(g), cols = guildCols(g).slice(0, 2), key = 'sh2:' + design.div + design.em + cols.join('') + (hacked ? 'h' : '');
  return {x, y, dk: .55, depth: 'carved plaque: sides, lit edge, cast and contact shadow', draw: (c, sx, sy) => { if (!LIV.on) return; const cv = canvasOf(key, 17, 19, p => {
      p.fillStyle = OAK[3]; p.fillRect(14, 2, 2, 15); p.fillRect(2, 16, 14, 2); p.fillStyle = OAK[2]; p.fillRect(14, 2, 1, 14); p.fillRect(2, 16, 12, 1);      // its thickness: the shaded right side and underside
      p.fillStyle = OAK[1]; p.fillRect(1, 1, 13, 15); p.fillStyle = OAK[0]; p.fillRect(1, 1, 13, 1); p.fillRect(1, 2, 1, 14); p.fillStyle = OAK[2]; p.fillRect(13, 2, 1, 14); p.fillRect(2, 15, 12, 1);      // the face, a lit arris top and left, a bevel shade right and below
      p.fillStyle = OAK[2]; p.fillRect(3, 3, 9, 1); p.fillRect(3, 3, 1, 11);      // the carved recess's shadowed lip
      const S = cloth(design, cols, 9, 11, 'hang'); if (S) p.drawImage(S, 3, 3);
      p.fillStyle = IRON[3]; p.fillRect(12, 4, 1, 10); p.fillStyle = IRON[1]; p.fillRect(3, 3, 9, 1); p.fillStyle = IRON[0]; p.fillRect(3, 3, 4, 1); p.fillStyle = GILT[1]; p.fillRect(7, 2, 1, 1); p.fillStyle = GILT[0]; p.fillRect(7, 2, 1, 1);      // the rim, lit on top, dark on its shaded side, the boss nail
      if (hacked){ p.fillStyle = 'rgba(36,22,18,.85)'; for (let k = 0; k < 8; k++){ p.fillRect(4 + k, 6 + Math.floor(k*.6), 1, 1); p.fillRect(5 + k, 11 - Math.floor(k*.4), 1, 1); } p.fillStyle = OAK[2]; p.fillRect(11, 12, 2, 2); } });
    if (!cv) return; const K = SLANT[key + sl] || (SLANT[key + sl] = slanted(cv, sl)), X = Math.round(sx) - 8, Y = Math.round(sy) - z - 21;      // laid on the wall's face at its 2:1 slope (walldeco.js slanted), not square to the screen
    c.globalAlpha = .35; c.globalCompositeOperation = 'source-over'; c.drawImage(SHADOW[key + sl] || (SHADOW[key + sl] = blackOf(K)), X + 2, Y + 2); c.globalAlpha = 1;      // its shadow on the wall, the same slope, away from the light
    c.drawImage(K, X, Y); LIV_LOG.shield++; if (hacked) LIV_LOG.torn++; }}; }
/* a line's four kept poses by its colours, its shape and its phase (iq-m5-404): a town's stage pieces are made again every
   frame, so poses kept with the piece itself were painted again every frame (in the home town some five hundred little
   rectangles and a new canvas a frame); kept here, the newest few dozen lines */
const POSES = new Map(), POSES_KEEP = 48;
function posesOf(key){ let P = POSES.get(key); if (P){ POSES.delete(key); POSES.set(key, P); return P; } POSES.set(key, P = []); if (POSES.size > POSES_KEEP) POSES.delete(POSES.keys().next().value); return P; }
/* a string of pennants in the two colours between two points of the grounds, swaying a little */
function buntingDraw(a, b, z, g, ph, own){ const mx = (a[0] + b[0])/2, my = (a[1] + b[1])/2, cols = own || guildCols(g).slice(0, 2), CA = ramp(cols[0]), CB = ramp(cols[1]);
  const paint = (c, sx, sy, now) => { const P = p => [sx + ((p[0] - mx) - (p[1] - my))*16, sy + ((p[0] - mx) + (p[1] - my))*8 - z];
    const A0 = P(a), B0 = P(b), len = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]), n = Math.max(4, Math.floor(len/6)), sag = Math.min(12, len*.1), at = t => [A0[0] + (B0[0] - A0[0])*t, A0[1] + (B0[1] - A0[1])*t + sag*4*t*(1 - t) + Math.sin(now*1.2 + ph)*t*(1 - t)*2];
    { const G0 = P0 => [P0[0], P0[1] + z]; c.strokeStyle = 'rgba(20,16,34,.16)'; c.lineWidth = 2; c.beginPath(); const a0 = G0(A0), b0 = G0(B0); c.moveTo(a0[0] + 3, a0[1] + 1); c.lineTo(b0[0] + 3, b0[1] + 1); c.stroke(); }      // its soft shadow on the ground below, away from the light
    c.strokeStyle = 'rgba(86,64,44,.9)'; c.lineWidth = 1; c.beginPath(); for (let k = 0; k <= 16; k++){ const [X, Y] = at(k/16); if (k) c.lineTo(X, Y); else c.moveTo(X, Y); } c.stroke();
    for (let k = 1; k < n; k++){ const [X0, Y0] = at(k/n), X = Math.round(X0 + Math.sin(now*2 + k + ph)*.5), Y = Math.round(Y0), C = k % 2 ? CA : CB;
      c.fillStyle = C[0]; c.fillRect(X - 2, Y, 2, 1); c.fillStyle = C[1]; c.fillRect(X, Y, 2, 1); c.fillRect(X - 1, Y + 1, 2, 1); c.fillStyle = C[2]; c.fillRect(X + 1, Y + 1, 1, 1); c.fillRect(X, Y + 2, 1, 1); c.fillStyle = C[3]; c.fillRect(X, Y + 3, 1, 1); } };
  // (phone heat, iq-m5-401: drawn once into four kept poses of its sway, not as some forty little rectangles every frame;
  // the line is the same shape wherever it is on the screen, so a pose is painted once and laid wherever it stands)
  const rel = p => [((p[0] - mx) - (p[1] - my))*16, ((p[0] - mx) + (p[1] - my))*8 - z], ra = rel(a), rb = rel(b),
    x0 = Math.floor(Math.min(ra[0], rb[0])) - 4, x1 = Math.ceil(Math.max(ra[0], rb[0])) + 7, y0 = Math.floor(Math.min(ra[1], rb[1])) - 3, y1 = Math.ceil(Math.max(ra[1], rb[1])) + Math.max(17, z + 4),
    POSE = posesOf(cols.join() + '|' + ra.join() + '|' + rb.join() + '|' + z + '|' + ph);
  return {x: mx, y: my, dk: .6, depth: 'cloth on a line, its soft shadow on the ground', draw: (c, sx, sy, now) => { if (!LIV.on) return;
    const q = (((Math.floor((now*1.2 + ph)/(Math.PI/2))) % 4) + 4) % 4;
    let cv = POSE[q]; if (cv === undefined && typeof document !== 'undefined'){ cv = document.createElement('canvas'); cv.width = x1 - x0; cv.height = y1 - y0; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; paint(x, -x0, -y0, ((q + .5)*Math.PI/2 - ph)/1.2); POSE[q] = cv; }
    if (cv) c.drawImage(cv, Math.round(sx) + x0, Math.round(sy) + y0); else paint(c, sx, sy, now);
    LIV_LOG.bunting++; }}; }
/* a bunting pole: a slim painted staff from the ground to the height the strings hang at, a gilt knob, its contact shadow
   (phone heat, iq-m5-401: painted once into a kept picture by its colours and height, then laid as one image) */
function poleDraw(x, y, z, g, own){ const cols = own || guildCols(g).slice(0, 2), A = ramp(cols[0]), B = ramp(cols[1]);
  const paint = (c, X, Y) => { c.fillStyle = 'rgba(20,16,34,.3)'; c.fillRect(X - 1, Y, 6, 2); c.fillRect(X + 2, Y + 1, 5, 1);
    for (let k = 0; k < z + 2; k++){ const band = Math.floor(k/5) % 2 ? B : A; c.fillStyle = band[0]; c.fillRect(X - 1, Y - k, 1, 1); c.fillStyle = band[2]; c.fillRect(X, Y - k, 1, 1); }
    c.fillStyle = GILT[1]; c.fillRect(X - 1, Y - z - 4, 2, 2); c.fillStyle = GILT[0]; c.fillRect(X - 1, Y - z - 4, 1, 1); };
  return {x, y, dk: .5, depth: 'a banded pole, lit and shaded, its contact shadow', draw: (c, sx, sy) => { if (!LIV.on) return; const X = Math.round(sx), Y = Math.round(sy) - 2;
    const cv = canvasOf('pole|' + A[0] + B[0] + '|' + z, 8, z + 6, q => paint(q, 1, z + 4)); if (cv) c.drawImage(cv, X - 1, Y - z - 4); else paint(c, X, Y);
    LIV_LOG.pole = (LIV_LOG.pole || 0) + 1; }}; }
/* the Quarter's livery on its grounds as stage pieces (hallmap view): the gate's flag and shields, and bunting on feast days */
export function quarterStage(hm, g){ if (!LIV.on || !hm || !hm.L || !g) return []; const R = hm.L.rooms || {}, G = R.gate, out = [], torn = marred(g), d = hm.L.d;
  if (G && (hm.L.stage || 0) >= 1){ const wy = G.y + 1.5, hi = (d.objs || []).some(o => o.type === 'tower' && Math.abs(o.y - (G.y - 1)) <= 2);
    out.push(mastDraw(G.x - 1.5, wy - .6, g, torn));
    out.push(shieldDraw(G.x - .5, wy, hi ? 30 : 12, g, torn, 1), shieldDraw(G.x + G.w + .5, wy, hi ? 30 : 12, g, torn, 1)); }
  if (feastDay(g) && !torn){ const C = R.court; if (C){ const k = [[C.x, C.y], [C.x + C.w, C.y], [C.x + C.w, C.y + C.h], [C.x, C.y + C.h]];
      for (let i = 0; i < 4; i++) out.push(poleDraw(k[i][0], k[i][1], 30, g), buntingDraw(k[i], k[(i + 1) % 4], 30, g, i)); }
    if (G) out.push(buntingDraw([G.x - 1.5, G.y + .9], [G.x + G.w + .5, G.y + .9], 34, g, 7)); }
  else { const TC = themeCols(g), C = R.court; if (TC && C && (hm.L.stage || 0) >= 1){      // the themed season's bunting (iq-m5-353, sim/themes.js): across the court in its two colours, on two poles of its own
      const a = [C.x, C.y + .2], b = [C.x + C.w, C.y + .2], c0 = [C.x, C.y + C.h - .2], c1 = [C.x + C.w, C.y + C.h - .2];
      out.push(poleDraw(a[0], a[1], 28, g, TC), poleDraw(c1[0], c1[1], 28, g, TC), buntingDraw(a, c1, 28, g, 3, TC), poleDraw(b[0], b[1], 28, g, TC), poleDraw(c0[0], c0[1], 28, g, TC), buntingDraw(b, c0, 28, g, 5, TC)); LIV_LOG.season = (LIV_LOG.season || 0) + 1; } }
  return out; }
/* the themed season's bunting in a town (iq-m5-353): strung round its market square on four poles, in the season's own
   two colours; while a season runs, whether or not the guild is known there (the town keeps the season, not the guild) */
export function seasonTown(cm, g){ const TC = themeCols(g), M = cm && cm.L && cm.L.market; if (!TC || !M || !M.w) return [];
  const k = [[M.x + .5, M.y + .5], [M.x + M.w - .5, M.y + .5], [M.x + M.w - .5, M.y + M.h - .5], [M.x + .5, M.y + M.h - .5]], out = [];
  for (let i = 0; i < 4; i++){ const A = k[i], B = k[(i + 1) % 4]; out.push(poleDraw(A[0], A[1], 30, g, TC)); if (Math.hypot(A[0] - B[0], A[1] - B[1]) < 16) out.push(buntingDraw(A, B, 30, g, i, TC)); }
  return out; }

/* ---------------------------------------------------------------- the hall's walls */
/* the standard behind the high seat and a livery hanging on each room's back wall (after view/hallrooms.js hangWalls) */
export function hangLivery(L, d, g){ if (!LIV.on || !d || !d.back || !g) return 0; let n = 0; const W = d.W, rk = rankIndex((g.realm && g.realm.rank) || 'F');
  const wall = (c, r) => c >= 0 && r >= 0 && c < W && r < d.H && d.back[r*W + c] && d.tiles[r*W + c] === 0;
  const free = (c, r) => !d.deco.some(q => q.r === r && (q.c === c || (q.span === 2 && q.c === c - 1)) && (q.face === 'L' || !q.face));
  const Gb = (L.bld || []).find(b => b.id === 'great' && b.state === 'built');
  if (Gb){ const th = (d.props || []).find(p => p.type === 'f_throne' && p.x >= Gb.ix && p.x < Gb.ix + Gb.iw), c = th ? Math.floor(th.x) : Gb.ix + Math.floor(Gb.iw/2), r = Gb.y;
    if (wall(c, r)){ d.deco = d.deco.filter(q => !(q.r === r && q.face === 'L' && (q.c === c || (q.span === 2 && q.c === c - 1)))); d.deco.push({c, r, face: 'L', type: 'wd_standard', k: 'wd', v: 0, span: 1, hall: true}); n++; LIV_LOG.standard++; } }
  for (const B of (L.bld || []).filter(b => b.state === 'built' && (b.id === 'great' || b.id === 'chapel')))      /* heraldic glass in the great hall's and the chapel's windows */
    for (const q of d.deco) if (q.type === 'wd_window' && ((q.face === 'L' && q.r === B.y && q.c >= B.ix && q.c < B.ix + B.iw) || (q.face === 'R' && q.c === B.x && q.r >= B.iy && q.r < B.iy + B.ih))){ q.v = (q.v | 0) | 8; LIV_LOG.glass = (LIV_LOG.glass || 0) + 1; }
  if (rk >= 2) for (const B of L.bld || []){ if (B.state !== 'built' || B.id === 'great' || !B.iw || B.iw < 4 || /barracks|bunk|captain|keep|lodge|guest|quarters|vault/.test(B.id)) continue;
    const cells = []; for (let c = B.ix + 1; c < B.ix + B.iw - 1; c++) cells.push(c); const k0 = Math.floor(hsh('livhang', B.id)*cells.length);
    for (let k = 0; k < cells.length; k++){ const c = cells[(k0 + k) % cells.length], r = B.y; if (wall(c, r) && free(c, r) && free(c - 1, r) && free(c + 1, r)){ d.deco.push({c, r, face: 'L', type: 'wd_livery', k: 'wd', v: 0, span: 1, hall: true}); n++; LIV_LOG.hang++; break; } } }
  return n; }

/* ---------------------------------------------------------------- towns */
const isChild = w => (w.layers || []).some(l => /child/.test(l));
/* the town's people in the colours by how well they are known there (citymap's sync, throttled): favours, children at a feast */
export function dressTown(cm, g, feast){ const v = LIV.on ? show(g, cm.place) : 0, cols = guildCols(g).slice(0, 2);
  const ours = LIV.on && seen(g) > 0;
  for (const [k, w] of cm.walkers){ if (w.hero){ w.liv = ours && w.company ? {cols, kind: 'favour'} : null; continue; }      /* (the Company wears the favour wherever the guild is known at all) */
    if (w.rival || w.animal || w.cart || w.art){ w.liv = null; continue; }
    if (!(w.crowd || w.person || w.porter || w.docker || w.role)){ w.liv = null; continue; }
    const u = hsh('fav', cm.place, k); w.liv = v > 0 && isChild(w) && feast && v >= LIV.childAt ? {cols, kind: 'child'} : v > 0 && u < v*LIV.favourMax ? {cols, kind: 'favour'} : null; }
  return v; }
/* the guild's banner on a mast over each work it paid for in the town, where its colours are known at all */
export function townStage(cm, g){ if (!LIV.on || !cm || !cm.L || !g) return []; const v = show(g, cm.place); if (v < LIV.worksAt) return []; const out = [];
  let mine = []; try { mine = worksOf(g, cm.place) || []; } catch (e) { mine = []; } const ids = new Set(mine.filter(w => w && w.done).map(w => w.id));
  for (const S of cm.L.works || []){ if (!S || !S.work || !ids.has(S.work.id)) continue; const R = S.rect || (S.b ? {x: S.b.x, y: S.b.y, w: S.b.w, h: S.b.h} : null); if (!R) continue;
    const m = mastDraw(R.x + R.w - .5, R.y + R.h - .2, g, false), d0 = m.draw; m.draw = (c, sx, sy, now) => { d0(c, sx, sy, now); LIV_LOG.works++; }; out.push(m); }
  return out; }
