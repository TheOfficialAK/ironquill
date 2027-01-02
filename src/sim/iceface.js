/* The Ice Face: where its water lies, in cells of the map, read by the map (who may step where) and by its painter (src/view/iceface.js). Pure.
   The pool the cutters have opened, the canal they float the cakes away down, the row a ladder is laid along, and the loose cake somebody has gone off on. */
export const POOL = {x0: 32, y0: 34, x1: 38, y1: 39}, CANAL = {x0: 33, x1: 35, y0: 39, y1: 47}, LADDER = {y: 36, x0: 35, x1: 38}, CAKE = {x: 34, y: 36.5};
export const openAt = (x, y) => x >= POOL.x0 && x < POOL.x1 && y >= POOL.y0 && y < POOL.y1 || x >= CANAL.x0 && x < CANAL.x1 && y >= CANAL.y0 && y < CANAL.y1;
