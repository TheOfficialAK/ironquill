/* The new seat's picture on its card (MOVE THE SEAT; the user, 28 Dec: one place, "right in the centre of the map"): the
   guild's hall as the realm map draws it, on the meadow under the mountains, made of the map's own pieces so the card shows
   what the map will. Painted once a size and stage, then kept. View only. */
import { hallSeat, mountain, hill, oak, birch, pine, crag, haystack, rnd } from './realmart.js';

const KEEP = {k: null, c: null};
export function seatView(stage, rank, W, H = 112){ const k = `${stage}|${rank}|${W}`; if (KEEP.k === k) return KEEP.c;
  /* (drawlint: drawn once and kept) */ const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rnd(4177), put = (s, x, y) => g.drawImage(s.c, Math.round(x - s.ax), Math.round(y - s.ay));
  const SKY = ['#6f93b4', '#86a7c0', '#a2bccb', '#c0cfd2'], GR = ['#58743a', '#64823f', '#6f8f46', '#7c9c4e'];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2){ const sky = y < 46, t = sky ? y/46*3.6 : (y - 46)/(H - 46)*3.2, n = (r() - .5)*(sky ? .5 : 1.1) + (sky ? 0 : Math.sin(x*.045 + y*.21)*.5);
    g.fillStyle = (sky ? SKY : GR)[Math.max(0, Math.min(3, Math.floor(t + n)))]; g.fillRect(x, y, 2, 1); }
  for (let x = -10; x < W + 30; x += 26 + r()*20) put(mountain(r() < .4 ? 1 : 0, Math.floor(r()*9), .5), x, 47 + r()*7);      /* the mountains to the north */
  for (let x = 0; x < W + 20; x += 14 + r()*12) put(hill(Math.floor(r()*9), 0), x, 53 + r()*8);
  for (let x = 4; x < W; x += 9 + r()*20) put(r() < .6 ? pine(1, 1, Math.floor(r()*6)) : oak(1, 0, Math.floor(r()*6)), x, 59 + r()*8);
  const X = Math.round(W/2), Y = 78;
  for (let i = 0; i < 90; i++){ const t = i/90, y = Y + 2 + t*(H - Y), x = X + Math.sin(t*2.2)*16; g.fillStyle = r() < .5 ? '#a08a5c' : '#8d784e'; g.fillRect(Math.round(x + (r() - .5)*(4 + t*6)), Math.round(y), 3, 1); }      /* the road south */
  put(crag(0, 3), X - 78, 72); put(haystack(1), X + 72, 80); put(haystack(2), X + 84, 84);
  const s = hallSeat(stage, rank); put(s, X, Y);
  for (const [dx, y, f] of [[-104, 86, oak], [-92, 90, birch], [104, 78, birch], [122, 90, oak], [-140, 80, oak], [146, 82, birch]]) if (Math.abs(dx) < W/2 - 6) put(f(1, 0, Math.abs(dx) % 5), X + dx, y);
  KEEP.k = k; KEEP.c = c; return c; }
