/* What a raider carries out of the hall, and what is dropped on the way (iq-m5-403, the user, 12 Dec: "there's going to be an
   animation of them holding it and running out? nice. details like this make everything feel alive"): a relic held up in
   both hands in its own light, a trophy head under an arm, a sack of the guild's things over a shoulder; the same carried
   home again by a defender who took it up; each lying on the flagstones where its carrier fell. The trophy hall's door,
   barred, splintering as it is hacked at, broken in. Drawn by hand in the room's light, never a cut-out (the user's rule:
   no straight-cut assets). View only: the raid itself is sim/run.js relicSetup and relicGo */
import { drawRelic } from './relicart.js';
import { glow } from './spells.js';

const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
/* a sack, rounded and lumpy, its neck tied off, a glint of gold at the mouth; (x, y) its bottom middle */
function sack(g, x, y, t, lean){
  const rows = [3, 5, 6, 7, 7, 7, 6, 5], o = Math.round(lean || 0);
  rows.forEach((w, i) => { const r = y - rows.length + i, s = x - Math.floor(w/2) + (i < 3 ? o : 0); px(g, '#4a2f16', s - 1, r, w + 2); px(g, i % 3 === 1 ? '#7a5228' : '#6b4722', s, r, w); });
  px(g, '#8c6232', x - 2, y - 6, 2, 3); px(g, '#3a2410', x - 1 + o, y - 9, 3); px(g, '#5a3a1a', x + o, y - 10, 1, 2);
  if (Math.sin(t*3 + x) > .2) px(g, '#f2c55e', x + 1 + o, y - 10); px(g, '#c99a3a', x - 1 + o, y - 10);
}
/* a trophy head off the wall: a horned skull on its little board */
function head(g, x, y){
  px(g, '#3a2612', x - 4, y - 1, 9, 2); px(g, '#5a3c1e', x - 3, y - 1, 7, 1);
  px(g, '#2a2020', x - 3, y - 7, 7, 6); px(g, '#d8cdb0', x - 2, y - 7, 5, 5); px(g, '#efe6cc', x - 2, y - 7, 3, 2); px(g, '#2a2020', x - 1, y - 5, 1, 1); px(g, '#2a2020', x + 1, y - 5, 1, 1); px(g, '#b8ab8c', x - 1, y - 3, 3, 1);
  px(g, '#c8b890', x - 5, y - 9, 2, 1); px(g, '#c8b890', x - 4, y - 8, 1, 1); px(g, '#c8b890', x + 4, y - 9, 2, 1); px(g, '#c8b890', x + 4, y - 8, 1, 1);
}
/* what a walker carries: a raider with a sack (e.carry) or a prize (e.prize), a defender bearing it home (e.bear) */
export function drawLoad(g, e, bx, by, now){
  const P = e.prize || e.bear, walk = Math.sin((e.anim && e.anim.walk || 0)*2.4), bob = Math.round(walk*.8), x = Math.round(bx), y = Math.round(by);
  if (e.carry || P && P.kind === 'sack') sack(g, x - 5 - (e.facing < 0 ? -10 : 0), y - 13 + bob, now, walk);      // over the shoulder, behind
  if (!P) return;
  if (P.kind === 'relic'){ px(g, '#3a2a1e', x - 4, y - 20 + bob, 2, 4); px(g, '#3a2a1e', x + 3, y - 20 + bob, 2, 4); drawRelic(g, P.id, x, y - 27 + bob, now); }      // held up in both hands, in its own light
  else if (P.kind === 'head') head(g, x + (e.facing < 0 ? -4 : 4), y - 14 + bob);      // under an arm
}
/* dropped where its carrier fell: the relic still glowing on the flagstones */
export function drawDrop(g, p, x, y, now){
  const sh = (w) => { g.globalAlpha = .35; px(g, '#000', x - w, y + 1, w*2 + 1, 2); g.globalAlpha = 1; };
  if (p.kind === 'relic'){ sh(5); glow(g, x, y - 2, 12, '255,220,150', .3 + .1*Math.sin(now*3)); drawRelic(g, p.id, x, y - 6, now); }
  else if (p.kind === 'head'){ sh(5); head(g, x, y + 1); }
  else { sh(5); sack(g, x, y + 1, now, 0); }
}
/* the trophy hall's door across its doorway: planks with iron straps while it holds, split and gouged as it is hacked at,
   broken in to a few hanging boards and splinters once it gives; (x, y) a doorway cell's middle on screen, k how much of it
   is left (1 whole, 0 broken), i which cell of the doorway (the boards are not all alike) */
export function drawTrophyDoor(g, x, y, k, i, now){
  const W = 22, H = 26, x0 = Math.round(x - W/2), y0 = Math.round(y - H + 8);
  if (k <= 0){ for (let n = 0; n < 4; n++){ const sx = x0 + 3 + ((n*7 + i*5) % (W - 6)), sy = y + 4 + ((n*3 + i) % 5); px(g, '#4a3018', sx, sy, 4 - (n % 2), 1); px(g, '#2a1a0c', sx + 1, sy + 1, 2, 1); }      // splinters on the floor
    px(g, '#3a2512', x0 + 1 + (i % 2)*16, y0 + 2, 3, H - 9 - (i % 3)); px(g, '#5c3c1c', x0 + 2 + (i % 2)*16, y0 + 2, 1, H - 11); return; }      // a board left hanging on its strap
  const cr = 1 - k;
  for (let p = 0; p < 5; p++){ const bx = x0 + 1 + p*4, top = y0 + ((p + i) % 3 === 0 ? 1 : 0), hgt = H - 2 - (cr > .5 && (p + i) % 2 ? Math.round(cr*6) : 0);
    px(g, '#2c1b0d', bx, top, 4, hgt); px(g, p % 2 ? '#6a4524' : '#7a5230', bx + 1, top + 1, 2, hgt - 2); px(g, '#8e6438', bx + 1, top + 2 + (p*5 + i) % 7, 1, 3); }
  for (const sy of [y0 + 5, y0 + H - 9]){ px(g, '#24262e', x0, sy, W, 3); px(g, '#5a606e', x0 + 1, sy, W - 2, 1); px(g, '#8a92a4', x0 + 3 + (i*3) % 12, sy, 2, 1); }      // iron straps, a glint
  if (cr > .15) for (let n = 0; n < Math.round(cr*6); n++){ const cx = x0 + 3 + ((n*11 + i*7) % (W - 6)), cy = y0 + 4 + ((n*7) % (H - 10)); px(g, '#1a1008', cx, cy, 1, 3 + n % 3); px(g, '#c8a070', cx + 1, cy + 1, 1, 1); }      // gouges, raw wood
}
/* the heads on their stand at the back of the trophy hall, as many as are left on it */
export function drawHeadStand(g, x, y, n){
  px(g, '#2a1a0c', x - 9, y - 2, 19, 3); px(g, '#4a3018', x - 8, y - 2, 17, 1);
  for (let k = 0; k < Math.min(3, n); k++) head(g, x - 6 + k*6, y - 2);
}
/* a podium whose relic was carried off: a little brass plate where it stood, till it is won back or ransomed */
export function drawGapPlate(g, x, y){
  px(g, '#3a2a14', x - 4, y - 9, 9, 4); px(g, '#b08a3a', x - 3, y - 9, 7, 3); px(g, '#e0c070', x - 3, y - 9, 4, 1); px(g, '#6a4c1c', x - 2, y - 7, 5, 1);
}
/* a raid's spoils kept in the winners' trophy hall (iq-m5-403): an open chest of the pieces carried off, a heap of the
   coin, the losers' banner on a pole with a frayed hem and, if one came off their wall, a head on a board above it.
   s = {cols, items, gold, head}: drawn for a few days after the raid, in our hall and in a rival's */
export function drawSpoils(g, s, x, y, now){
  x = Math.round(x); y = Math.round(y);
  g.globalAlpha = .3; px(g, '#000', x - 10, y + 1, 22, 2); g.globalAlpha = 1;
  // the banner on its pole, leaning on the wall behind, its hem ragged
  const [a, b] = s.cols || ['#7a2a2a', '#d8c070'], wav = Math.round(Math.sin(now*1.3 + x)*.6);
  px(g, '#3a2614', x + 8, y - 30, 1, 30); px(g, '#c9a24a', x + 8, y - 31, 1, 1);
  for (let r = 0; r < 12; r++){ const w = 7 - (r > 9 ? (r - 9)*((r + x) % 2 ? 2 : 1) : 0) + (r > 3 && r < 8 ? wav : 0); px(g, r === 5 || r === 6 ? b : a, x + 9, y - 29 + r, Math.max(1, w)); }
  px(g, b, x + 11, y - 25, 3, 3);
  // the chest, lid up, pieces of gear and the coin in it
  px(g, '#24160a', x - 9, y - 9, 15, 10); px(g, '#5a3a1c', x - 8, y - 8, 13, 8); px(g, '#7a5230', x - 8, y - 8, 13, 1); px(g, '#2c2e36', x - 8, y - 5, 13, 1); px(g, '#8a92a4', x - 2, y - 5, 2, 2);
  px(g, '#24160a', x - 9, y - 14, 15, 5); px(g, '#6b4722', x - 8, y - 13, 13, 3);      // the lid
  const n = Math.min(4, s.items || 0); for (let k = 0; k < n; k++){ const ix = x - 7 + k*3; px(g, '#5a606e', ix, y - 13 - (k % 2), 1, 6); px(g, '#c8ccd8', ix, y - 13 - (k % 2), 1, 2); px(g, '#6a4524', ix - 1, y - 8 - (k % 2), 3, 1); }      // blades and hafts standing up out of it
  if (s.gold){ for (let k = 0; k < 6; k++) px(g, k % 2 ? '#f2c55e' : '#c99a3a', x - 7 + ((k*5) % 11), y - 9 - (k % 3 ? 0 : 1), 2, 1); if (Math.sin(now*2.2 + x) > .6) px(g, '#fff4c0', x - 4, y - 10); }
  if (s.head) head(g, x - 2, y - 16);
}
