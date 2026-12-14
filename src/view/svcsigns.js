/* A town's services as small shopfronts (the owner, 14 Dec: "the design of each town service is just cheap and
   uninspiring, need a work over"): each service its own front drawn in code, a little building in its own stuff (the
   market's striped stall, the library's grey stone and arched door, the stables' barn, the jeweller's bay window, the
   trading post's logs, the armourer's dark stone, the apothecary's green door, the inn's two floors, the tavern's
   beams) with its sign hanging from a brass bracket, set in an iron frame (gfx/iron.js). No straight-cut edges on the
   art (the owner's rule): the eaves step, the awnings scallop, the ground is tufted, the boards are chamfered.
   Drawn once a kind and kept (SIGNS); view only. */
import { nine } from '../gfx/draw.js';

export const SIGN_W = 46, SIGN_H = 34;      // the art; the frame adds 2 all round
/* the signs' pictures, 10 wide or less: one letter a colour (INK below), '.' nothing */
const PIC = {
  tavern: ['..wwwww...', '.wbbbbbw..', '.byyyyyb.b', '.byyyyyb.b', '.byyyyybbb', '.byyyyyb..', '..bbbbb...'],
  inn: ['b.........', 'b.....wwww', 'bwwwwrrrrr', 'brrrrrrrrr', 'bbbbbbbbbb', 'b........b'],
  library: ['.wwww.wwww.', 'wkkwwkwwkkw', 'wwwwwkwwwww', 'wkkwwkwwkkw', 'wwwwwkwwwww', '.rrrrrrrrr.'],
  stables: ['.ii...ii.', 'iik...kii', 'ii.....ii', 'ii.....ii', '.ii...ii.', '..iiiii..'],
  jeweller: ['..cccc..', '.cwccCc.', 'cccccccc', '.cCcccc.', '..cCcc..', '...cc...'],
  armoury: ['s.......s', '.s.rrr.s.', '..rryrr..', '..ryyyr..', '..rryrr..', '.s.rrr.s.', 's.......s'],
  apothecary: ['...ww...', '...ww...', '..wggw..', '.wggggw.', '.wggggw.', '..wwww..'],
  market: ['.r.o.g.r.', 'rrooggrrr', 'bbbbbbbbb', 'b.b.b.b.b', 'bbbbbbbbb'],
  tradepost: ['.bbbbbbb.', 'byyyyyyyb', 'bbbbkbbbb', 'byyykyyyb', 'byyyyyyyb', 'bbbbbbbbb'],
  temple: ['...y...', '.y.y.y.', '..yyy..', 'yyyyyyy', '..yyy..', '.y.y.y.', '...y...'],
  smithy: ['iiiiiii..', '.iiiiiiii', '...iii...', '..iiiii..', '.iiiiiii.'],
  board: ['wwww.www', 'wkkw.wkw', 'wwww.www', 'wkkw....', 'wwww....'],
  candle: ['...y...', '..yyy..', '...w...', '..www..', '..www..', '.bbbbb.']};
const INK = {w: '#e6e0cc', b: '#5a3a22', y: '#e2b04a', r: '#9a3a30', o: '#d8823a', g: '#6aa04a', i: '#9aa0aa', k: '#2a2420', c: '#7a6ad8', C: '#c8c0ff', s: '#c8ccd4'};
/* each kind's front: wall, its beams or courses, the roof, the door, the windows' glow, the awning's two stripes, a
   second floor, an arch, the sign's picture and what stands outside */
const FRONT = {
  market: {wall: '#6a5a44', roof: null, door: null, awn: ['#b8423a', '#e6dcc4'], pic: 'market', prop: 'crates', stall: true},
  armoury: {wall: '#4a4e58', course: '#3a3e46', roof: '#2c2f36', door: '#3a3f48', iron: true, win: '#c8823a', pic: 'armoury', prop: 'rack'},
  forge: {wall: '#4a4e58', course: '#3a3e46', roof: '#2c2f36', door: '#3a3f48', iron: true, win: '#e0703a', pic: 'smithy', prop: 'fire'},
  tradepost: {wall: '#6a4a2c', log: '#4e341c', roof: '#5a4a30', door: '#3a2614', win: '#d8a04a', pic: 'tradepost', prop: 'crates'},
  apothecary: {wall: '#b8ae94', beam: '#5a4a34', roof: '#4a5a3a', door: '#3a6a3a', win: '#c8d880', awn: ['#3a6a3a', '#d8d0b4'], pic: 'apothecary', prop: 'pots'},
  inn: {wall: '#c8b898', beam: '#4a3220', roof: '#6a3a2a', door: '#4a2e1a', win: '#f2c55e', tall: true, pic: 'inn', prop: 'lamp'},
  tavern: {wall: '#bfae8a', beam: '#3e2a18', roof: '#5a3424', door: '#4a2e1a', win: '#f2a84a', pic: 'tavern', prop: 'barrel'},
  longhouse: {wall: '#6a4a2c', log: '#4e341c', roof: '#4a5a3a', door: '#3a2614', win: '#f2a84a', pic: 'tavern', prop: 'barrel'},
  library: {wall: '#7e828c', course: '#6a6e78', roof: '#3a4250', door: '#3a2c20', arch: true, win: '#a8c8e8', pic: 'library', prop: 'lamp'},
  stables: {wall: '#7a5a38', plank: '#5e4428', roof: '#6a3a2a', door: '#5e4428', barn: true, win: null, pic: 'stables', prop: 'hay'},
  jeweller: {wall: '#d0c8d8', beam: '#5a4a6a', roof: '#4a3a5a', door: '#3a2e4a', win: '#e8dcff', awn: ['#5a3a7a', '#e0d8f0'], bay: true, pic: 'jeweller', prop: 'pots'},
  temple: {wall: '#d8d2c0', course: '#c0b8a4', roof: '#5a6a7a', door: '#6a4a2c', arch: true, win: '#f2c55e', pic: 'temple', prop: 'lamp'},
  shrine: {wall: '#9a948a', course: '#86807a', roof: '#4a5a3a', door: '#4a3a2a', arch: true, win: '#f2c55e', pic: 'candle', prop: 'pots'},
  smithy: {wall: '#5a4e44', plank: '#463c34', roof: '#3a3430', door: '#2a2420', barn: true, win: '#e0703a', pic: 'smithy', prop: 'fire'},
  board: {wall: '#6a5a44', plank: '#544632', roof: '#4a3a2a', door: null, win: null, pic: 'board', prop: 'post', stall: true}};
const DARK = '#14171c', GROUND = '#2e2a22', TUFT = '#46503a', BRASS_BAR = '#d9a441', BRASS_LO = '#8a6526';
/* a picture's rows as runs of one colour (one fill a run, never a pixel at a time) */
function pic(g, rows, x, y){ rows.forEach((row, j) => { let i = 0; while (i < row.length){ const c = row[i]; let n = 1; while (row[i + n] === c) n++; if (c !== '.'){ g.fillStyle = INK[c]; g.fillRect(x + i, y + j, n, 1); } i += n; } }); }
/* the hanging board: chamfered, on a brass bracket */
function board(g, x, y, w, h, rows){
  g.fillStyle = BRASS_LO; g.fillRect(x + 2, y - 3, w - 4, 1); g.fillStyle = BRASS_BAR; g.fillRect(x + 2, y - 4, w - 4, 1); g.fillRect(x + 3, y - 3, 1, 3); g.fillRect(x + w - 4, y - 3, 1, 3);
  g.fillStyle = '#2a1c10'; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2);
  g.fillStyle = '#6a4a2c'; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = '#7e5a36'; g.fillRect(x + 2, y + 1, w - 4, 1);
  const pw = Math.max(...rows.map(r => r.length)); pic(g, rows, x + Math.floor((w - pw)/2), y + Math.floor((h - rows.length)/2)); }
/* the front of one kind, at x, y (SIGN_W by SIGN_H) */
export function paintFront(g, kind, x, y){
  const F = FRONT[kind] || FRONT.tavern, W = SIGN_W, H = SIGN_H, top = F.tall ? 5 : 9, wy = top + 5, gy = H - 5;
  g.fillStyle = DARK; g.fillRect(x + 1, y, W - 2, H); g.fillRect(x, y + 1, W, H - 2);      /* (the corners cut, as the frame's) */
  g.fillStyle = '#1c2028'; g.fillRect(x + 3, y + 2, 2, 1); g.fillRect(x + 40, y + 4, 1, 1); g.fillRect(x + 30, y + 1, 2, 1);      /* (a star or two over the roofs) */
  // the wall and its stuff: plaster with beams, coursed stone, logs or planks
  const wx = x + 5, ww = W - 12; g.fillStyle = F.wall; g.fillRect(wx, y + wy, ww, gy - wy);
  if (F.beam){ g.fillStyle = F.beam; g.fillRect(wx, y + wy, ww, 1); g.fillRect(wx, y + wy, 1, gy - wy); g.fillRect(wx + ww - 1, y + wy, 1, gy - wy); g.fillRect(wx + Math.floor(ww/2), y + wy, 1, 3); if (F.tall) g.fillRect(wx, y + wy + 8, ww, 1); }
  if (F.course){ g.fillStyle = F.course; for (let r = wy + 3; r < gy; r += 3) g.fillRect(wx, y + r, ww, 1); for (let r = wy, k = 0; r < gy; r += 3, k++) for (let c = wx + (k % 2 ? 2 : 5); c < wx + ww - 1; c += 6) g.fillRect(c, y + r, 1, 2); }
  if (F.log){ g.fillStyle = F.log; for (let r = wy + 2; r < gy; r += 3) g.fillRect(wx - 1, y + r, ww + 2, 1); }
  if (F.plank){ g.fillStyle = F.plank; for (let c = wx + 3; c < wx + ww; c += 4) g.fillRect(c, y + wy, 1, gy - wy); }
  // the roof: eaves stepped out, a darker line of shingles, never one straight cut
  if (F.roof){ g.fillStyle = F.roof; for (let i = 0; i < 5; i++) g.fillRect(x + 7 - i, y + top + i, W - 14 + 2*i, 1);
    g.fillStyle = 'rgba(0,0,0,.28)'; for (let c = x + 4, k = 0; c < x + W - 4; c += 4, k++) g.fillRect(c + (k % 2), y + top + 3, 2, 2);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 8, y + top, W - 16, 1);
    g.fillStyle = '#3a3430'; g.fillRect(x + W - 13, y + top - 3, 3, 3); g.fillStyle = 'rgba(200,200,210,.18)'; g.fillRect(x + W - 13, y + top - 5, 2, 1); g.fillRect(x + W - 12, y + top - 7, 2, 1); }      /* (a chimney and its smoke) */
  // the windows' glow and the door: an arch, a barn's braced doors, a bay window
  const dx = x + (F.bay ? 17 : 26);      /* (the door right of the sign; a bay window beside it) */
  if (F.win){ const lit = (wx2, wy2, w2, h2) => { g.fillStyle = '#1a1612'; g.fillRect(wx2 - 1, wy2 - 1, w2 + 2, h2 + 2); g.fillStyle = F.win; g.fillRect(wx2, wy2, w2, h2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(wx2 + Math.floor(w2/2), wy2, 1, h2); g.fillRect(wx2, wy2 + Math.floor(h2/2), w2, 1); };
    if (F.bay){ g.fillStyle = '#1a1612'; g.fillRect(x + 25, y + wy + 3, 11, 9); g.fillStyle = F.win; g.fillRect(x + 26, y + wy + 4, 9, 7); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 29, y + wy + 4, 1, 7); g.fillRect(x + 32, y + wy + 4, 1, 7); g.fillStyle = '#c8c0ff'; g.fillRect(x + 27, y + wy + 8, 1, 2); g.fillRect(x + 31, y + wy + 7, 1, 2); }
    else if (!F.stall){ lit(x + 18, y + gy - 9, 5, 5); if (F.tall){ lit(x + 18, y + wy + 2, 5, 4); lit(x + 27, y + wy + 2, 5, 4); } } }
  if (F.stall){ g.fillStyle = '#4a3a28'; g.fillRect(wx + 2, y + gy - 7, ww - 4, 2); g.fillStyle = '#3a2c1e'; g.fillRect(wx + 3, y + gy - 5, ww - 6, 5); g.fillStyle = '#5a4630'; g.fillRect(wx + 2, y + wy, 1, gy - wy); g.fillRect(wx + ww - 3, y + wy, 1, gy - wy); }
  else if (F.door){ g.fillStyle = '#1a1612'; g.fillRect(dx - 1, y + gy - 11, 8, 11); g.fillStyle = F.door; g.fillRect(dx, y + gy - 10, 6, 10);
    if (F.arch){ g.fillStyle = F.wall; g.fillRect(dx, y + gy - 10, 1, 1); g.fillRect(dx + 5, y + gy - 10, 1, 1); g.fillStyle = '#1a1612'; g.fillRect(dx + 1, y + gy - 12, 4, 1); }
    if (F.barn){ g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 6; i++) g.fillRect(dx + i, y + gy - 9 + Math.round(i*1.5), 1, 2); }
    if (F.iron){ g.fillStyle = '#9aa0aa'; g.fillRect(dx + 1, y + gy - 7, 4, 1); g.fillRect(dx + 1, y + gy - 3, 4, 1); }
    g.fillStyle = '#e2b04a'; g.fillRect(dx + 4, y + gy - 5, 1, 1); }      /* (the latch) */
  // the awning, scalloped: two stripes, a wave along its edge
  if (F.awn){ const ay = y + wy + (F.stall ? 0 : 1), ax = wx - 1, aw = ww + 2; for (let c = 0; c < aw; c += 3){ g.fillStyle = F.awn[(c/3) % 2]; g.fillRect(ax + c, ay, Math.min(3, aw - c), 3); g.fillRect(ax + c, ay + 3, 2, 1); } }
  // the ground, tufted, and what stands outside
  g.fillStyle = GROUND; g.fillRect(x, y + gy, W, H - gy - 1); g.fillStyle = '#24211b'; g.fillRect(x, y + H - 2, W, 1); g.fillRect(x + 1, y + H - 1, W - 2, 1);
  g.fillStyle = TUFT; for (const [tx, tw] of [[1, 2], [6, 1], [13, 2], [21, 1], [33, 2], [41, 3]]) g.fillRect(x + tx, y + gy - 1, tw, 1);
  const px = x + W - 9, py = y + gy;
  if (F.prop === 'barrel'){ g.fillStyle = '#6a4424'; g.fillRect(px, py - 6, 5, 6); g.fillStyle = '#9aa0aa'; g.fillRect(px, py - 5, 5, 1); g.fillRect(px, py - 2, 5, 1); }
  else if (F.prop === 'crates'){ g.fillStyle = '#7a5a34'; g.fillRect(px - 1, py - 5, 6, 5); g.fillRect(px + 1, py - 9, 5, 4); g.fillStyle = '#5a4026'; g.fillRect(px - 1, py - 3, 6, 1); g.fillRect(px + 1, py - 7, 5, 1); g.fillStyle = '#c84a3a'; g.fillRect(px + 2, py - 10, 2, 1); }
  else if (F.prop === 'hay'){ g.fillStyle = '#c8a850'; g.fillRect(px - 1, py - 5, 7, 5); g.fillStyle = '#a8883a'; g.fillRect(px - 1, py - 3, 7, 1); g.fillRect(px + 2, py - 5, 1, 5); }
  else if (F.prop === 'pots'){ g.fillStyle = '#8a5a3a'; g.fillRect(px, py - 3, 3, 3); g.fillRect(px + 4, py - 4, 3, 4); g.fillStyle = '#6aa04a'; g.fillRect(px, py - 5, 3, 2); g.fillRect(px + 4, py - 6, 2, 2); }
  else if (F.prop === 'lamp'){ g.fillStyle = '#2a2420'; g.fillRect(px + 2, py - 11, 1, 11); g.fillStyle = '#f2c55e'; g.fillRect(px + 1, py - 13, 3, 2); g.fillStyle = 'rgba(242,197,94,.18)'; g.fillRect(px - 1, py - 15, 7, 6); }
  else if (F.prop === 'rack'){ g.fillStyle = '#5a4026'; g.fillRect(px - 1, py - 8, 7, 1); g.fillRect(px - 1, py - 1, 7, 1); g.fillStyle = '#c8ccd4'; g.fillRect(px, py - 10, 1, 9); g.fillRect(px + 2, py - 11, 1, 10); g.fillRect(px + 4, py - 9, 1, 8); }
  else if (F.prop === 'fire'){ g.fillStyle = '#3a3430'; g.fillRect(px - 1, py - 3, 7, 3); g.fillStyle = '#e0703a'; g.fillRect(px, py - 5, 5, 2); g.fillStyle = '#f2c55e'; g.fillRect(px + 1, py - 6, 3, 2); }
  else if (F.prop === 'post'){ g.fillStyle = '#5a4026'; g.fillRect(px + 2, py - 12, 1, 12); }
  // the sign on its bracket, out from the wall
  const rows = PIC[F.pic] || PIC.tavern, bw = Math.max(...rows.map(r => r.length)) + 4, bh = rows.length + 4;
  board(g, F.stall ? x + Math.floor(W/2) - Math.floor(bw/2) : x + 1, y + (F.stall ? 3 : wy - 1), bw, bh, rows);
}
const SIGNS = new Map();
/* a service's front in its iron frame at x, y (SIGN_W + 4 by SIGN_H + 4) */
export function drawFront(g, svc, x, y){
  nine(g, 'slate', x, y, SIGN_W + 4, SIGN_H + 4);
  if (typeof document === 'undefined'){ paintFront(g, svc, x + 2, y + 2); return; }
  let c = SIGNS.get(svc); if (!c){ c = document.createElement('canvas'); c.width = SIGN_W; c.height = SIGN_H; paintFront(c.getContext('2d'), svc, 0, 0); SIGNS.set(svc, c); }      /* (drawlint: made once a kind, kept in SIGNS) */
  g.drawImage(c, x + 2, y + 2); }
