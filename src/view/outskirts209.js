/* The fen's and the Cinder Reach's working country round their towns (iq-m5-209; the user's answer (9) of 11 Nov: "dress
   the fen (Gloamfen) and the Cinder Reach, still the barest ground"). Out past a fen town's last houses (Reedmarsh's mud
   banks, Fenwick's grass): peat banks with their turves footed to dry and the stacks built behind them, withy fences round a
   patch of dry ground, eel traps laid out at the water's edge. Out past a mining town's walls and a Cinder village's yards
   (Cinderhold, Ashby): the old workings, a spoil heap or two, an old slag tip, an adit in its hump of rock with its rails
   run out to the spoil and a tub left on them, a fallen headframe over its shaft.

   Laid by the World Builder through the town's placer (src/world/place.js, the catalogue's entries and scale rules), after
   the fields and the fen's banks and before the country's own trees and undergrowth (which then keep round them), only on
   open ground outside the town's core (outside its walls, or past a village's houses by a margin), never on a street, a
   road out, a yard, water (but an eel trap at its edge) or anything already set down. Its own hashes by the place and the
   cell, never the town's stream, so nothing else in the town moves. View only. */
import { hashSeed } from '../sim/rng.js';
import { footOf } from '../world/catalogue.js';

export const OUTSKIRTS209 = {on: true, grid: 7, fenMax: 12, ashMax: 12};

/* K: the town's builder (view/citymap.js buildCitySteps): {P, W, H, at, tiles, used, street, sky, ZN, T, PL, decal, walled,
   inside, core: [x0, y0, x1, y1], fen, ashy}. Returns {pieces} (what it laid, for the policing) */
export function outskirts209(K){
  const out = {pieces: []}; if (!OUTSKIRTS209.on || !(K.fen || K.ashy)) return out;
  const {P, W, H, at, tiles, used, street, sky, ZN, T, PL, decal} = K, [x0, y0, x1, y1] = K.core, G = OUTSKIRTS209.grid;
  const h = (...a) => hashSeed('ok209', P.id, ...a);
  // open country: an open-air floor cell outside the town (its walls, or a margin round a village's core), on no street, unused
  const out1 = (x, y) => { const i = at(x, y); if (i < 0 || tiles[i] !== T.FLOOR || !sky[i] || street[i] || used[i] || ZN[i] !== 9) return false;
    if (K.walled ? K.inside(x, y) : x >= x0 - 6 && x < x1 + 6 && y >= y0 - 6 && y < y1 + 6) return false; return true; };
  const area = (x, y, w, hh, m) => { for (let yy = y - m - 1; yy < y + hh + m + 1; yy++) for (let xx = x - m - 1; xx < x + w + m + 1; xx++){ const i = at(xx, yy), inF = xx >= x && xx < x + w && yy >= y && yy < y + hh; if (inF ? !out1(xx, yy) : i < 0 || street[i] || used[i] && tiles[i] !== T.WATER) return false; } return true; };      // (its footprint open country, a cell clear all round of streets and of anything set down)
  const wetBy = (x, y) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = at(x + dx, y + dy); if (j >= 0 && tiles[j] === T.WATER) return true; } return false; };
  const laid = (type, x, y, v, o) => { if (type !== 'eeltrap'){ const [fw, fh] = footOf(type, v); for (let yy = y; yy < y + fh; yy++) for (let xx = x; xx < x + fw; xx++) if (!out1(xx, yy)) return null; }      // (every piece on open country)
    const q = PL.put(type, x, y, v, o); if (q) out.pieces.push([type, x, y]); return q; };
  let n = 0;
  for (let by = 0; by < H; by += G) for (let bx = 0; bx < W; bx += G){
    if (n >= (K.fen ? OUTSKIRTS209.fenMax : OUTSKIRTS209.ashMax)) break;
    const q = h(bx, by) % 100, x = bx + 1 + h(bx, by, 1) % Math.max(1, G - 3), y = by + 1 + h(bx, by, 2) % Math.max(1, G - 3);
    if (K.fen){
      if (q < 34){ // a peat bank, its turves footed before it, two or three stacks behind
        if (!area(x, y - 1, 3, 4, 0)) continue; const bank = laid('peatbank', x, y + 1, h(bx, by, 3) % 2); if (!bank) continue; n++;
        for (let k = 0; k < 2 + h(bx, by, 4) % 2; k++) laid('peatstack', x + k, y - 1, h(bx, by, 5 + k) % 4);
        if (h(bx, by, 9) % 2){ for (let k = 0; k < 4; k++) if (!laid('withyfence', x - 1 + k, y - 2, 0)) break; } }
      else if (q < 58){ // a withy fence along the edge of a patch of dry ground (a run of four or five, along x or y)
        const ax = h(bx, by, 3) % 2, len = 4 + h(bx, by, 4) % 2; let ok = true; for (let k = 0; k < len && ok; k++) ok = out1(x + (ax ? 0 : k), y + (ax ? k : 0)); if (!ok) continue;
        let m = 0; for (let k = 0; k < len; k++) if (laid('withyfence', x + (ax ? 0 : k), y + (ax ? k : 0), ax ? 4 : 0)) m++; if (m) n++; }
      else if (q < 84){ // eel traps laid out on the bank at the water's edge, two or three
        let m = 0; for (let yy = by; yy < by + G && m < 3; yy++) for (let xx = bx; xx < bx + G && m < 3; xx++){ if (!out1(xx, yy) || !wetBy(xx, yy) || h(xx, yy, 7) % 3) continue; if (laid('eeltrap', xx, yy, h(xx, yy, 8) % 4, {face: 'wall'})) m++; }
        if (m) n++; } }
    else {
      if (q < 22){ // spoil heaps, a pair along an old way
        if (!area(x, y, 4, 2, 0)) continue; if (laid('spoilheap', x, y, h(bx, by, 3) % 4)) n++; laid('spoilheap', x + 2, y, h(bx, by, 4) % 4); }
      else if (q < 40){ // an old slag tip
        if (!area(x, y, 2, 2, 1)) continue; if (laid('slagheap', x, y, h(bx, by, 3) % 4)) n++; }
      else if (q < 62){ // an adit in its hump of rock, the rails run out of its mouth (+y) to a spoil heap, a tub left on them
        if (!area(x, y, 2, 7, 0)) continue; if (!laid('oldadit', x, y, 0)) continue; n++;
        const ry = y + 2; for (let k = 0; k < 3; k++){ const i = at(x, ry + k); if (i >= 0 && !used[i]) decal('d_rails_v', x, ry + k); }
        if (h(bx, by, 5) % 2) laid('f_orecart', x, ry + 1); for (let k = 0; k < 3; k++){ const i = at(x, ry + k); if (i >= 0) used[i] = 1; }
        laid('spoilheap', x, ry + 3, h(bx, by, 6) % 4); }
      else if (q < 78){ // a fallen headframe over its shaft, spoil beside it
        if (!area(x, y, 4, 2, 0)) continue; if (laid('fallenframe', x, y, 0)){ n++; laid('spoilheap', x + 2, y, h(bx, by, 4) % 4); } }
      else if (q < 88){ // a rail stub ending in the ash, a tub tipped at its end
        const len = 3 + h(bx, by, 3) % 3; let ok = true; for (let k = 0; k < len + 1 && ok; k++) ok = out1(x + k, y); if (!ok) continue;
        for (let k = 0; k < len; k++){ decal('d_rails_u', x + k, y); used[at(x + k, y)] = 1; } out.pieces.push(['rails', x, y]); laid('f_orecart', x + len, y); n++; } }
  }
  return out;
}
