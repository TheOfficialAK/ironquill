/* What belongs in each room people eat and drink in (437; the user, 26 Dec: "taverns or bars should have the types of
   furniture it should have", "a mess hall should look like one"): one list, read by the Guild Quarter's tavern and mess
   hall (src/view/eathall.js) and by every town's inns, taverns and longhouses (src/view/citymap.js commonRoom), so each
   kind of room reads as itself wherever it stands. Pure data and small helpers, no drawing; view only, never the sim.

   bar      a back bar of tapped casks, mugs and bottles on the wall, the counter two cells out, the keeper between
   stools   a tall stool at one bar cell in so many (0 none)
   small    round tables with their chairs and stools
   chairs   how many of a small table's seats are chairs, the rest stools
   tops     what stands on the small tables (bx_pubtable looks: 0 mugs and a candle, 1 a jug, bread and cheese,
            2 cards and coins, 3 nearly cleared)
   booths   high-backed booths where the hall has them
   fire     seats round the hearth
   long     long boards with a bench down both sides at most (one in a tavern whose hall is that kind; the user, 18 Nov:
            "taverns may have small and long tables as well"); a mess or a feast has nothing else
   serve    a serving counter of pots, bread and bowls, with the cook behind it */
import { faced } from './catalogue.js';
export const EAT_ROOMS = {
  tavern:    {bar: true, stools: 2, small: true, chairs: .5, tops: [0, 2, 3, 0], booths: true, fire: true, long: 1},
  inn:       {bar: true, stools: 2, small: true, chairs: .85, tops: [1, 0, 1, 3], booths: true, fire: true, long: 1},
  longhouse: {bar: true, stools: 0, small: true, chairs: .3, tops: [1, 0, 1, 0], booths: false, fire: true, long: 2},
  mess:      {bar: false, stools: 0, small: false, booths: false, fire: false, long: 9, serve: true},
  feast:     {bar: false, stools: 0, small: false, booths: false, fire: true, long: 9}};
/* a house's timber by its country (src/view/longprops.js WOODS): the bar, the stools, the booths and the small tables of
   one house all of one wood */
export const WOOD_OF = {oak: 0, pine: 1, sea: 3, fen: 2, soot: 2};
export const woodLook = (wood, look) => (wood & 7) << 4 | (look & 15);
/* what stands behind a bar n cells long, west to east: [id, offset, cells]; a poor house its casks on the floor */
export function backBar(n, poor){ const out = []; let x = 0;
  while (n - x >= 2 && !(poor && x)){ const w = n - x === 4 ? 2 : Math.min(3, n - x); if (poor && w === 3 && n === 3) { out.push(['bx_backbar2', x, 2]); x += 2; continue; } out.push(['bx_backbar' + w, x, w]); x += w; }
  for (; x < n; x++) out.push([x % 2 ? 'f_barrels' : 'f_kegs', x, 1]); return out; }
/* a small round table with its seats: put(id, x, y, v, {face}) the layout's own; sides the ways it has a seat [dx, dy];
   chairOf(k) whether seat k is a chair. Returns the table and how many seats it got, or null */
export function smallTable(put, x, y, look, sides, chairOf){ const t = put('bx_pubtable', x, y, look); if (!t) return null; let n = 0;
  sides.forEach(([dx, dy], k) => { const at = {face: [x + .5, y + .5]}; if (chairOf(k) && put('chair', x + dx, y + dy, 0, at) || put('f_stool', x + dx, y + dy, 0)) n++; }); return {t, n}; }
/* a booth: a high-backed settle whose back is to the far wall, its table before it and a backless bench across, all two
   cells long, so its high back never faces the eye. (x, y) its table's west cell */
export function booth(put, x, y, wood, k){ const t = put('trestleboard', x, y, faced(k & 3, 0)); if (!t) return null; let n = 0;
  if (put('bx_booth', x, y - 1, faced(woodLook(wood, k & 3), 0), {face: 0})) n += 2; if (put('trestlebench', x, y + 1, faced(k & 1, 0), {face: 2})) n += 2; return {t, n}; }
