/* The tavern, the inn and the longhouse as rooms (the shops' polish, 14 Dec; after iq-m5-185). Where recruits wait for a
   guild, each its own room round the tables (view/scenelayout.js tavernLayout):
   - the tavern: plaster over dark panelling, the bar along the back wall at the left with its keeper behind it, shelves
     of mugs and bottles, barrels with their taps, the hearth at the right with its fire, a window between, lanterns
     from the beam, a regular leaning on the bar's end with a mug, the tavern's dog asleep by the fire;
   - the inn: pale plaster and a wainscot, the innkeeper's desk at the left with the ledger and the bell, the board of
     room keys behind them (a key gone for each room taken), the hearth in the middle, the stair rising at the right to
     the rooms with a traveller on it, the inn's cat by the fire;
   - the longhouse: dark timber on carved posts, the round shields of the hall's people along the wall, antlers over the
     high seat, the long fire trench at the back with its smoke going up to the hole in the roof, the steward at the
     left by the mead cask with the drinking horns, someone warming their hands at the fire, a hound by it.
   Each the town's own (the panels' and the plaster's tones, the shields' colours, the bottles, who leans on the bar);
   baked once a kind, width and town. What moves is drawn live, each on its own beat. View only. */
import { R, ch, shade, plank, post, hs, WOOD, DARKWOOD, OAK, STONE, PALE, PLASTERS, SOOT,
  plasterWall, boardWall, floorBoards, floorFlags, skirting, windowGlass, flicker } from './interiors.js';

export const TAVERN_KINDS = ['tavern', 'inn', 'longhouse'];
export const BACK_Y = 66;      // where the back wall meets the floor
/* where each kind's things stand, by width: the keeper's bust, its counter's top, the window, the hearth, the stair */
export function tavernPlan(kind, w){ const k = TAVERN_KINDS.includes(kind) ? kind : 'tavern';
  if (k === 'inn') return {k, keeper: {x: 14, y: 18, w: 32, h: 34}, top: 48, bar: [6, 62], win: {x: Math.round(w*.3) - 4, y: 10, w: 18, h: 26}, hearth: {x: Math.round(w*.56) - 22, w: 44}, stair: {x: w - 76, w: 70}, pet: 'a_cat'};
  if (k === 'longhouse') return {k, keeper: {x: 14, y: 20, w: 32, h: 34}, top: 50, bar: [6, 56], win: null, hearth: {x: Math.round(w*.38), w: Math.round(w*.36), trench: 1}, stair: null, pet: 'a_dog'};
  const bx1 = Math.min(150, Math.round(w*.4)); return {k, keeper: {x: 22, y: 16, w: 32, h: 34}, top: 48, bar: [6, bx1], win: {x: Math.round((bx1 + w - 58)/2) - 9, y: 10, w: 18, h: 28}, hearth: {x: w - 58, w: 48}, stair: null, pet: 'a_dog'}; }

const BOTTLE = ['#3a6a3a', '#6a2a2a', '#2a4a6a', '#8a6a2a', '#4a3a5a', '#5a7a4a'];
const SHIELD = [['#a83a2a', '#e8c070'], ['#2a4a8a', '#e8e0d0'], ['#3a6a3a', '#e8c070'], ['#e8d8b0', '#7a2a1a'], ['#5a3a6a', '#d8c8a0'], ['#c89a3a', '#3a2a1a']];
/* a stone hearth: its jambs and lintel in blocks, the soot-dark mouth (the fire is live), a mantel with its things */
function hearth(g, x, y0, w, y1, seed){ shade(g, x + 2, y1 - 1, w + 2, 3); ch(g, STONE[3], x - 2, y0 - 2, w + 4, y1 - y0 + 2, 2);
  for (let j = y0, r = 0; j < y1; j += 6, r++) for (let i = (r % 2) ? -5 : 0; i < w; i += 10){ const a = Math.max(0, i), b = Math.min(w, i + 9); if (b > a){ ch(g, STONE[(hs(seed + r + ':' + i) % 3 === 0) ? 0 : 1], x + a, j, b - a, 5, 1); R(g, STONE[2], x + a, j + 4, b - a, 1); } }      /* (drawlint: baked once a room; the stones) */
  const mx = x + 8, mw = w - 16, my = y0 + 18; ch(g, '#140c0c', mx, my, mw, y1 - my, 3); R(g, '#2a1a16', mx + 2, my + 2, mw - 4, 2);
  R(g, '#3a2a22', mx + 3, y1 - 3, mw - 6, 3);      // the hearthstone's ash
  plank(g, x - 5, y0 + 12, w + 10, 4, OAK, 2, seed + 'mantel'); ch(g, '#c08a2c', x + 2, y0 + 7, 4, 5, 1); ch(g, '#a8a0a0', x + w - 10, y0 + 6, 6, 6, 1); R(g, '#d0c8c8', x + w - 9, y0 + 6, 2, 6); }
function mugs(g, x0, x1, y, seed){ for (let x = x0, k = 0; x < x1 - 6; x += 8 + hs(seed + 'mg' + k) % 3, k++){ const kind = hs(seed + 'mk' + k) % 4;
    if (kind === 0){ ch(g, BOTTLE[hs(seed + 'bt' + k) % BOTTLE.length], x, y - 11, 5, 11, 1); R(g, BOTTLE[hs(seed + 'bt' + k) % BOTTLE.length], x + 1, y - 14, 3, 3); R(g, '#c8b898', x + 1, y - 15, 3, 1); R(g, 'rgba(255,255,255,.3)', x + 1, y - 10, 1, 7); }
    else if (kind === 1){ ch(g, '#7a5a3a', x, y - 7, 6, 7, 1); R(g, '#9a7a52', x, y - 7, 6, 1); R(g, '#5a3e22', x + 6, y - 5, 1, 3); }
    else { ch(g, '#a8a0a0', x, y - 7, 6, 7, 1); R(g, '#d0c8c8', x + 1, y - 7, 2, 7); R(g, '#7e7682', x + 6, y - 5, 1, 3); } } }
function barrel(g, x, y, r, seed){ ch(g, OAK[1], x, y, r*2, r*2, 3); R(g, OAK[0], x + 2, y + 2, 2, r*2 - 4); R(g, OAK[3], x + r*2 - 2, y + 3, 1, r*2 - 6); ch(g, OAK[2], x + r - 3, y + r - 3, 6, 6, 1); R(g, '#4a4450', x + 3, y, 1, r*2); R(g, '#4a4450', x + r*2 - 4, y, 1, r*2);
  R(g, '#8a8490', x + r - 1, y + r + 2, 2, 4); R(g, '#c08a2c', x + r - 2, y + r + 5, 4, 1); }
export function tavernRoom(g, kind, w, H, seed){ const P = tavernPlan(kind, w), Y = BACK_Y;
  if (P.k === 'longhouse'){ boardWall(g, 0, 0, w, Y, ['#6a4a30', '#523822', '#3e2a18', '#2a1c10'], seed); for (let x = 30 + hs(seed) % 20; x < w; x += 70 + hs(seed + 'pp' + x) % 20){ post(g, x, 0, 7, Y, DARKWOOD); for (let y = 8; y < Y - 6; y += 9){ R(g, DARKWOOD[3], x + 2, y, 3, 1); R(g, DARKWOOD[0], x + 3, y + 3, 1, 2); } }
    plank(g, 0, 0, w, 7, DARKWOOD, 3, seed + 'beam');
    // the shields along the wall, each its own colours and boss; antlers over the high seat
    for (let x = 70, k = 0; x < w - 14; x += 26 + hs(seed + 'sx' + k) % 6, k++){ if (x > P.hearth.x - 8 && x < P.hearth.x + P.hearth.w + 4 && k % 2) continue; const S = SHIELD[hs(seed + 'sh' + k) % SHIELD.length], cy = 22 + (k % 2)*4, st = hs(seed + 'st' + k) % 3;
      shade(g, x + 2, cy + 9, 16, 2); ch(g, '#3a2a1a', x - 1, cy - 9, 20, 20, 6); ch(g, S[0], x, cy - 8, 18, 18, 6);
      if (st === 0){ R(g, S[1], x + 8, cy - 8, 2, 18); R(g, S[1], x, cy, 18, 2); } else if (st === 1){ ch(g, S[1], x + 2, cy - 6, 7, 7, 2); ch(g, S[1], x + 9, cy + 1, 7, 7, 2); } else for (let i = 0; i < 3; i++) R(g, S[1], x + 3 + i*5, cy - 6 + i*2, 2, 12 - i*4);
      ch(g, '#c8c0b0', x + 6, cy - 2, 6, 6, 2); R(g, '#f0e8d8', x + 7, cy - 2, 2, 2); }
    const ax = 30; for (const d of [-1, 1]){ for (let i = 0; i < 9; i++) R(g, '#d8ccb0', ax + d*(2 + i), 10 - Math.round(i*.6), 2, 2); for (const [i, h] of [[3, 4], [6, 5], [9, 3]]) R(g, '#d8ccb0', ax + d*(2 + i), 10 - Math.round(i*.6) - h, 1, h); } ch(g, '#c8bca0', ax - 3, 9, 6, 5, 1);
    // the fire trench's stone kerb along the back (the fire and its smoke are live), the smoke hole's light from above
    const fx = P.hearth.x, fw = P.hearth.w; ch(g, '#1a1210', fx, Y - 12, fw, 12, 2); for (let x = fx, k = 0; x < fx + fw; x += 9, k++) ch(g, STONE[k % 2 ? 1 : 2], x, Y - 4, Math.min(8, fx + fw - x), 6, 2);
    ch(g, '#d8d0c0', fx + Math.round(fw/2) - 10, 0, 20, 3, 1);
    floorBoards(g, 0, Y, w, H - Y, ['#5a4230', '#46321e', '#342414', '#22180c'], seed); return P; }
  if (P.k === 'inn'){ const Pl = PLASTERS[hs(seed + 'pl') % PLASTERS.length]; plasterWall(g, 0, 0, w, Y, Pl, seed); R(g, DARKWOOD[2], 0, 40, w, Y - 40); for (let x = 0; x < w; x += 16){ ch(g, DARKWOOD[1], x + 2, 44, 12, Y - 48, 1); R(g, DARKWOOD[0], x + 3, 44, 10, 1); } plank(g, 0, 38, w, 3, OAK, 2, seed + 'rail');
    plank(g, 0, 0, w, 6, DARKWOOD, 3, seed + 'beam');
    // the board of room keys behind the desk: hooks in two rows, a key on most
    const kx = 52, ky = 8; ch(g, OAK[2], kx - 2, ky - 2, 44, 20, 2); ch(g, OAK[1], kx - 1, ky - 1, 42, 18, 1); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++){ const hx = kx + 2 + i*7, hy = ky + 2 + r*8; R(g, '#8a8490', hx + 1, hy, 1, 2); if (hs(seed + 'key' + r + i) % 4) { R(g, '#c08a2c', hx, hy + 2, 3, 2); R(g, '#c08a2c', hx + 1, hy + 4, 1, 3); R(g, '#e2b04a', hx, hy + 2, 1, 1); } }      /* (drawlint: baked once a room; the hooks) */
    hearth(g, P.hearth.x, 10, P.hearth.w, Y, seed + 'h'); winFrame(g, P.win);
    // the stair at the right: stringer, treads rising to the left up to the landing's door
    const sx = P.stair.x, sw = P.stair.w; ch(g, DARKWOOD[3], sx + sw - 22, 2, 18, 30, 2); ch(g, OAK[2], sx + sw - 20, 4, 14, 28, 2); R(g, '#c08a2c', sx + sw - 9, 18, 2, 2);
    plank(g, sx + sw - 30, 32, 30, 3, OAK, 2, seed + 'landing');
    for (let i = 0; i < 8; i++){ const tx = sx + i*7, ty = Y - 4 - i*4; if (ty < 34) break; shade(g, tx + 1, ty + 3, 9, 2); plank(g, tx, ty, 10, 3, OAK, 0); ch(g, OAK[3], tx + 1, ty + 3, 8, Math.min(4, Y - ty - 3), 0); }
    for (let i = 0; i < 9; i++) R(g, DARKWOOD[1], sx + i*7 + 1, Y - 18 - i*4, 7, 2);      /* (drawlint: baked once a room; the handrail's run) */
    for (let i = 0; i < 9; i += 2) R(g, DARKWOOD[2], sx + i*7 + 3, Y - 16 - i*4, 1, 12);
    floorBoards(g, 0, Y, w, H - Y, ['#7a5a3a', '#5e4228', '#46301c', '#2e1e10'], seed); skirting(g, 0, Y, w, DARKWOOD, seed); return P; }
  // the tavern
  const Pl = PLASTERS[hs(seed + 'pl') % PLASTERS.length]; plasterWall(g, 0, 0, w, 36, Pl, seed); boardWall(g, 0, 36, w, Y - 36, ['#8a6a4a', '#6e5238', '#523c28', '#38281a'], seed);
  plank(g, 0, 34, w, 3, DARKWOOD, 2, seed + 'rail'); plank(g, 0, 0, w, 6, DARKWOOD, 3, seed + 'beam'); for (let x = P.bar[1] + 6; x < P.hearth.x - 8; x += 90) post(g, x, 6, 6, Y - 6, DARKWOOD);
  // the bar's back: two shelves of mugs and bottles, barrels on their side under them with their taps
  for (const sy of [16, 30]){ plank(g, P.bar[0], sy, P.bar[1] - P.bar[0], 3, OAK, 2, seed + 'sh' + sy); mugs(g, P.bar[0] + 3, P.bar[1] - 2, sy, seed + sy); }
  for (let i = 0; i < 2; i++) barrel(g, P.bar[1] - 26 - i*20, 36, 8, seed + 'b' + i);
  hearth(g, P.hearth.x, 12, P.hearth.w, Y, seed + 'h'); winFrame(g, P.win);
  floorBoards(g, 0, Y, w, H - Y, ['#6a4c30', '#4e3622', '#3c2a1a', '#2a1c12'], seed); return P; }

/* the bar, the desk or the mead table: drawn over the keeper's waist (baked) */
export function tavernFront(g, kind, w, H, seed){ const P = tavernPlan(kind, w), Y = BACK_Y;
  if (P.k === 'longhouse'){
    // the steward's mead table: a cask, the horns
    plank(g, P.bar[0], P.top, P.bar[1] - P.bar[0], 4, OAK, 0, seed + 'tbl'); ch(g, OAK[2], P.bar[0] + 2, P.top + 4, P.bar[1] - P.bar[0] - 4, Y - P.top - 4, 1);
    for (let x = P.bar[0] + 6; x < P.bar[1] - 8; x += 12) { ch(g, OAK[1], x, P.top + 6, 9, Y - P.top - 8, 1); R(g, OAK[0], x + 1, P.top + 6, 7, 1); }
    return; }
  if (P.k === 'inn'){
    // the desk
    plank(g, P.bar[0], P.top, P.bar[1] - P.bar[0], 4, OAK, 0, seed + 'desk'); ch(g, OAK[2], P.bar[0] + 1, P.top + 4, P.bar[1] - P.bar[0] - 2, Y - P.top - 4, 1); ch(g, OAK[1], P.bar[0] + 5, P.top + 7, P.bar[1] - P.bar[0] - 10, Y - P.top - 10, 2);
    return; }
  // the bar itself: a long top over panelled front, a brass rail
  plank(g, P.bar[0] - 2, P.top, P.bar[1] - P.bar[0] + 4, 4, OAK, 0, seed + 'top'); ch(g, OAK[2], P.bar[0], P.top + 4, P.bar[1] - P.bar[0], Y - P.top - 2, 1);
  for (let x = P.bar[0] + 3; x < P.bar[1] - 12; x += 22){ ch(g, OAK[1], x, P.top + 7, 18, Y - P.top - 10, 2); R(g, OAK[0], x + 2, P.top + 7, 14, 1); }
  R(g, '#c08a2c', P.bar[0] + 2, Y - 5, P.bar[1] - P.bar[0] - 4, 1); R(g, '#f2c55e', P.bar[0] + 2, Y - 5, Math.round((P.bar[1] - P.bar[0])*.4), 1);
}
function winFrame(g, W){ if (!W) return; ch(g, DARKWOOD[3], W.x - 3, W.y - 3, W.w + 6, W.h + 6, 2); ch(g, OAK[1], W.x - 2, W.y - 2, W.w + 4, W.h + 4, 2); R(g, OAK[0], W.x - 2, W.y, 1, W.h); R(g, '#1a1620', W.x, W.y, W.w, W.h); plank(g, W.x - 4, W.y + W.h, W.w + 8, 3, OAK, 2); }
/* a hound asleep by the fire, curled: its flank rising and falling, an ear twitching, its tail thumping now and then;
   its head up to look round once in a while */
export function hound(g, x, y, t, seed){ const k = hs(seed), ph = (k % 100)/10, br = Math.sin(t*1.4 + ph) > 0 ? 1 : 0, look = ((t + ph*4)/17) % 1 < .12, C = [['#b08a5a', '#8a6a42', '#5e462a'], ['#6a5a52', '#4e4038', '#2e2420'], ['#d8d0c4', '#b0a898', '#7a7266']][k % 3];
  shade(g, x - 2, y, 24, 3); ch(g, C[1], x, y - 7 - br, 20, 7 + br, 3); R(g, C[0], x + 3, y - 7 - br, 13, 2); R(g, C[2], x + 2, y - 1, 16, 1);
  const tw = Math.sin(t*6) > .2 && ((t + ph)/6) % 1 < .2 ? 1 : 0; R(g, C[2], x + 19, y - 3 - tw*2, 4, 2);      // the tail
  if (look){ ch(g, C[1], x - 4, y - 12, 8, 7, 2); R(g, C[0], x - 4, y - 12, 7, 1); R(g, '#1a1414', x - 2, y - 10, 1, 1); R(g, '#1a1414', x - 5, y - 8, 2, 1); R(g, C[2], x + 1, y - 13, 2, 4); }
  else { ch(g, C[1], x - 5, y - 6, 8, 5, 2); R(g, C[0], x - 5, y - 6, 7, 1); R(g, '#1a1414', x - 6, y - 4, 2, 1); R(g, '#3a2a2a', x - 2, y - 4, 2, 1); R(g, C[2], x + 1, y - 7 + (Math.sin(t*5 + ph) > .95 ? -1 : 0), 3, 3); } }

/* ------------------------------------------------------------------ what moves */
/* a fire in a hearth's mouth or a trench (x..x+w at the base y): tongues on their own beat, embers, a log */
export function fireLive(g, x, y, w, t, seed, tall){ R(g, '#5a3a22', x + 2, y - 3, w - 4, 3); R(g, '#3a2414', x + 4, y - 5, w - 10, 2);
  const n = Math.max(3, Math.floor(w/5)); for (let i = 0; i < n; i++){ const f = Math.sin(t*8 + i*1.7 + hs(seed) % 9), hh = (tall || 8) + Math.round(f*3) - (i === 0 || i === n - 1 ? 3 : 0) + (i % 2 ? 1 : 3), fx = x + 2 + Math.round(i*(w - 6)/(n - 1 || 1));
    R(g, '#d84a1c', fx, y - 3 - hh, 4, hh); R(g, '#f6a23a', fx + 1, y - hh, 2, hh - 3); R(g, '#fff0a0', fx + 1, y - 5, 2, 2); }
  for (let i = 0; i < 4; i++){ const k = hs(seed + 'em' + i), u = ((t*.7 + (k % 100)/100) % 1); R(g, u < .5 ? '#ffd27a' : '#f6a23a', x + 2 + k % Math.max(1, w - 4) + Math.round(Math.sin(t*3 + i)*2*u), y - 8 - Math.round(u*18), 1, 1); } }
/* smoke from the trench rising to the hole in the roof */
export function smokeLive(g, x, y, t, seed){ for (let i = 0; i < 6; i++){ const u = ((t*.12 + i/6) % 1); R(g, `rgba(150,140,150,${(.32*(1 - u)).toFixed(2)})`, x + Math.round(Math.sin(t*.8 + i*1.3 + u*4)*5*u) - 2, y - Math.round(u*(y - 2)), 4 + Math.round(u*4), 3); } }
/* a recruit at the table: their bob with each breath, a glance the other way now and then, a mug lifted to drink */
export function recruitLife(i, key, t){ const k = hs(key), ph = (k % 1000)/100, per = 7 + k % 5;
  const breath = Math.sin(t*1.5 + ph) > .55 ? -1 : 0, cyc = ((t + ph*3) % per)/per, glance = cyc > .72 && cyc < .84, sip = cyc > .3 && cyc < .44 ? Math.sin((cyc - .3)/.14*Math.PI) : 0;
  return {dy: breath, glance, sip}; }
/* the one standing about (a regular at the bar, a traveller on the stair, someone warming their hands at the fire): a
   townsfolk sprite on its own beat (its breath, a turn of the head the other way, a mug to the mouth) */
export const PATRONS = ['tf_man_a', 'tf_man_b', 'tf_man_c', 'tf_docker', 'tf_farmer', 'tf_woman_a', 'tf_woman_b', 'tf_miner', 'tf_sailor', 'tf_porter', 'tf_bard'];
export function patronOf(kind, w, seed){ const P = tavernPlan(kind, w), who = PATRONS[hs(seed + 'pat') % PATRONS.length];
  if (P.k === 'inn') return {who, x: P.stair.x + 32, y: BACK_Y - 20, face: -1, mug: false};
  if (P.k === 'longhouse') return {who, x: P.hearth.x + P.hearth.w - 10, y: BACK_Y + 2, face: -1, mug: true};
  return {who, x: P.bar[1] - 6, y: BACK_Y + 2, face: -1, mug: true}; }
export function petSpot(kind, w){ const P = tavernPlan(kind, w); if (P.k === 'longhouse') return {x: P.hearth.x + 18, y: BACK_Y + 4, n: 'a_dog'}; if (P.k === 'inn') return {x: P.hearth.x + P.hearth.w/2 - 2, y: BACK_Y + 2, n: 'a_cat'}; return {x: P.hearth.x + 12, y: BACK_Y + 3, n: 'a_dog'}; }
export { flicker, windowGlass };
