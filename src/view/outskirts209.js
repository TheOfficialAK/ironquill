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
import { footOf, faced } from '../world/catalogue.js';
import { MORE } from '../world/more/index.js';
import { northTown } from './northtown.js';

export const OUTSKIRTS209 = {on: true, grid: 7, fenMax: 12, ashMax: 12};

/* K: the town's builder (view/citymap.js buildCitySteps): {P, W, H, at, tiles, used, street, sky, ZN, T, PL, decal, walled,
   inside, core: [x0, y0, x1, y1], fen, ashy}. Returns {pieces} (what it laid, for the policing) */
export function outskirts209(K){
  const out = {pieces: [], more: []}; outskirtsMore(K, out); if (!OUTSKIRTS209.on || !(K.fen || K.ashy)) return out;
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

/* Twice the art (the user, 15 Dec: "more different assets at least double what is current ... and to be used in existing
   places yes"): every town's working country, round any town of any country, from the outskirts' own new pieces
   (src/world/more/townb.js, ox_): a farmstead, a fold, an orchard, a mill or a slip at the water, the kilns, a quarry, a
   woodyard, the graveyard, the fair's ground, an old ruin, the ice house; and on the roads in, a cell back from the road,
   a wayside shrine, the gate's brazier, the toll, the gibbet, the stocks. Each group is an anchor piece with a few beside
   it, each with a cell clear all round (so nothing is boxed in and no way is blocked), only on open country outside the
   town (its walls, or a margin round a village), never on a street, a road out or water, and only the pieces whose
   biomes name the town's country. Seeded by the place and the cell (its own hashes), so the town's own stream and the
   fen's and the Reach's work above never move. Laid before the country's trees, which then grow round them. View only.
   Its pieces go in out.more (the fen's and the Reach's own policing reads out.pieces).
   Density (the knob for after WebGL, when the user wants busier places): groups per town, pieces beside each, and the
   pieces by the roads in; today a dozen or so pieces a town, so the frame cost stays about as it was. */
export const OUTSKIRTS_MORE = {on: true, grid: 9, groups: 3, beside: 2, road: 2};
const OX = {
  farm: {a: ['ox_haybarn', 'ox_granary', 'ox_hayrick', 'ox_threshfloor', 'ox_cartshed', 'ox_dovecote', 'ox_horsegin'], b: ['ox_haywain', 'ox_winnowing', 'ox_potatoclamp', 'ox_reapersrest', 'ox_stookrow', 'ox_stooks', 'ox_haycock', 'ox_plough', 'ox_harrow', 'ox_scarecrow', 'ox_midden', 'ox_staddles', 'ox_shadoof', 'ox_woodshed']},
  fold: {a: ['ox_sheepfold', 'ox_pigsty', 'ox_hurdlepen', 'ox_sheepdip', 'ox_shepherdhut', 'ox_shearingboard'], b: ['ox_hurdles', 'ox_fodderrack', 'ox_woolweigh', 'ox_swilltub', 'ox_midden', 'ox_haycock', 'ox_cordwood']},
  orchard: {a: ['ox_ciderpress', 'ox_beegarden', 'ox_kitchenplot', 'ox_espalier'], b: ['ox_applecrates', 'ox_ladder', 'ox_skeps', 'ox_beanrows', 'ox_espalier', 'ox_rhubarbforcers', 'ox_compostbays', 'ox_herbspiral']},
  mill: {wet: true, a: ['ox_watermill', 'ox_sluice', 'ox_waterlift'], b: ['ox_millrace', 'ox_millstones', 'ox_cartshed', 'ox_horsewash']},
  shore: {wet: true, a: ['ox_boatslip', 'ox_ferrystage', 'ox_washstones', 'ox_decoypipe'], b: ['ox_upboat', 'ox_capstan', 'ox_oarstand', 'ox_tarpot', 'ox_washstones', 'ox_reedstooks', 'ox_withybundles', 'ox_seaweedrack', 'ox_kelpkiln']},
  kilns: {a: ['ox_limekiln', 'ox_brickkiln', 'ox_potkiln', 'ox_charstack', 'ox_bloomery', 'ox_stampmill', 'ox_dryingkiln', 'ox_tarkiln', 'ox_potashpit', 'ox_charhut', 'ox_claypit'], b: ['ox_brickhack', 'ox_cordwood', 'ox_rubble', 'ox_orebin', 'ox_logstack', 'ox_earthoven', 'ox_sulphurpit']},
  quarry: {a: ['ox_quarryface', 'ox_quarrycrane'], b: ['ox_stoneblocks', 'ox_banker', 'ox_rubble']},
  yard: {a: ['ox_sawpit', 'ox_polelathe', 'ox_tanpits', 'ox_ropeground'], b: ['ox_logstack', 'ox_barkstack', 'ox_cordwood', 'ox_ropejack', 'ox_dryrack', 'ox_tenter', 'ox_withybundles']},
  graves: {a: ['ox_mausoleum', 'ox_lychgate', 'ox_gravecross'], b: ['ox_headstones', 'ox_headstones', 'ox_gravecross', 'ox_tombchest', 'ox_opengrave']},
  fair: {a: ['ox_pavilion', 'ox_fairtent', 'ox_roundabout', 'ox_stageboards', 'ox_lists'], b: ['ox_alebooth', 'ox_puppetbooth', 'ox_maypole', 'ox_skittles', 'ox_butts', 'ox_quintain', 'ox_bunting', 'ox_fairtent']},
  ruin: {a: ['ox_ruintower', 'ox_ruincorner', 'ox_ruinwall', 'ox_ruinarch'], b: ['ox_tumbled', 'ox_rubble', 'ox_tumbled']},
  ice: {a: ['ox_icehouse'], b: ['ox_iceblocks', 'ox_cordwood', 'ox_woodshed', 'ox_snowfence', 'ox_doglines']},
  // the second wave (twice the art, round three): the wash places by the water, the fields' edges, the gardens, the dairy, the wayside
  wash: {wet: true, a: ['ox_lavoir', 'ox_horsewash', 'ox_flaxretting'], b: ['ox_beetlestone', 'ox_withysoak', 'ox_seaweedrack']},
  edge: {a: ['ox_laidhedge', 'ox_cobwall', 'ox_coppice', 'ox_rabbitwarren', 'ox_lavastonewall', 'ox_snowfence'], b: ['ox_nettlebed', 'ox_molehills', 'ox_ditchbridge', 'ox_fieldgate', 'ox_stile', 'ox_sulphurpit']},
  garden: {a: ['ox_hopgarden', 'ox_vineyardrows', 'ox_herbspiral', 'ox_fruitcage', 'ox_beebolewall', 'ox_oasthouse'], b: ['ox_hopbins', 'ox_treadingvat', 'ox_rhubarbforcers', 'ox_compostbays', 'ox_pumpkinpatch']},
  dairy: {a: ['ox_cowbyre', 'ox_bullpen', 'ox_milkingyard', 'ox_goosegreen', 'ox_doglines'], b: ['ox_fodderrack', 'ox_poultryark', 'ox_potatoclamp', 'ox_compostbays']},
  wayside: {a: ['ox_drovershelter', 'ox_pedlarcamp', 'ox_beacon', 'ox_holywell', 'ox_earthoven'], b: ['ox_reapersrest', 'ox_stile', 'ox_fieldgate', 'ox_relayrail']}};
const ROADX = ['ox_milestone', 'ox_wayshrine', 'ox_gatebrazier', 'ox_mountblock', 'ox_tollbooth', 'ox_gibbet', 'ox_stocks', 'ox_wagonwreck', 'ox_relayrail', 'ox_holywell', 'ox_pedlarcamp', 'ox_drovershelter', 'ox_beacon', 'ox_fieldgate', 'ox_stile'];
// the town's country, as the town's builder reads it (view/citymap.js buildCitySteps COUNTRY)
function countryOf(K){ const P = K.P, kind = P.kind, region = P.region || 'vellmarch', loose = kind === 'camp' || kind === 'fair' || kind === 'village', NT = northTown(P);
  const snowy = kind === 'hold' || loose && region === 'frostspine' || region === 'rimefields' || region === 'hoarfast';
  return NT ? NT.country : region === 'deepweald' || P.style === 'weald' ? 'weald' : region === 'fells' ? 'alpine' : region === 'rimefields' || region === 'hoarfast' ? 'glacier' : region === 'skerry' ? 'snow' : snowy ? 'snow' : K.ashy ? 'ash' : K.fen ? 'fen' : region === 'heartland' || region === 'downs' ? 'field' : 'wood'; }
export function outskirtsMore(K, out){
  const O = OUTSKIRTS_MORE, P = K.P; if (!O.on || P.moving || P.kind === 'camp') return out;
  const {W, H, at, tiles, used, street, sky, ZN, T, PL} = K, [x0, y0, x1, y1] = K.core, G = O.grid, land = countryOf(K);
  const h = (...a) => hashSeed('oxm', P.id, ...a);
  const fits = id => { const b = (MORE[id] || {}).biomes || []; return b.includes(land) || (land === 'glacier' || land === 'tundra') && b.includes('snow'); };
  const out1 = (x, y) => { const i = at(x, y); if (i < 0 || tiles[i] !== T.FLOOR || !sky[i] || street[i] || used[i] || ZN[i] !== 9) return false;
    return !(K.walled ? K.inside(x, y) : x >= x0 - 6 && x < x1 + 6 && y >= y0 - 6 && y < y1 + 6); };
  // its footprint open country, and a cell clear all round it of streets and of anything set down (no way blocked, a free side)
  const clear = (x, y, w, hh) => { for (let yy = y - 1; yy <= y + hh; yy++) for (let xx = x - 1; xx <= x + w; xx++){ const i = at(xx, yy), inF = xx >= x && xx < x + w && yy >= y && yy < y + hh;
    if (inF ? !out1(xx, yy) : i < 0 || street[i] || used[i] && tiles[i] !== T.WATER) return false; } return true; };
  const near = (x, y, w, hh, r, f) => { for (let yy = y - r; yy < y + hh + r; yy++) for (let xx = x - r; xx < x + w + r; xx++){ const i = at(xx, yy); if (i >= 0 && f(i)) return true; } return false; };
  const lay = (id, x, y, k) => { const v = faced(h(x, y, k, 1) % 4, h(x, y, k, 2) % 4), [w, hh] = footOf(id, v); if (!clear(x, y, w, hh)) return null;
    const q = PL.put(id, x, y, v); if (q) out.more.push([id, x, y]); return q ? [w, hh] : null; };
  // the blocks of the map, in a seeded order (never the top left first)
  const blocks = []; for (let by = 0; by < H; by += G) for (let bx = 0; bx < W; bx += G) blocks.push([bx, by, h(bx, by)]); blocks.sort((a, b) => a[2] - b[2]);
  const done = new Set(); let groups = 0;
  // the water's edge first, where the town has one: a few seeded cells on the bank (a mill, a slip, the washing stones)
  const bank = []; for (let y = 1; y < H - 1; y += 2) for (let x = 1; x < W - 1; x += 2) if (out1(x, y) && near(x, y, 1, 1, 1, i => tiles[i] === T.WATER)) bank.push([x, y, h(x, y, 'b')]);
  bank.sort((p, q) => p[2] - q[2]); if (bank.length > 24) bank.length = 24;
  const cand = bank.map(([x, y]) => [x - 1, y - 1, x, y, true]).concat(blocks.map(([bx, by]) => [bx, by, bx + 1 + h(bx, by, 1) % Math.max(1, G - 4), by + 1 + h(bx, by, 2) % Math.max(1, G - 4), false]));
  for (const [bx, by, x, y, wb] of cand){ if (groups >= O.groups) break; if (wb && (done.has('mill') || done.has('shore'))) continue;
    if (!out1(x, y)) continue;
    const wet = wb || near(x, y, 3, 3, 2, i => tiles[i] === T.WATER);
    const kinds = Object.keys(OX).filter(k => !done.has(k) && !!OX[k].wet === wet && OX[k].a.some(fits)); if (!kinds.length) continue;
    const kind = kinds[h(bx, by, 3) % kinds.length], A = OX[kind].a.filter(fits), a = A[h(bx, by, 4) % A.length], f = lay(a, x, y, 0); if (!f) continue;
    done.add(kind); groups++;
    const B = OX[kind].b.filter(fits); let m = 0;
    for (let t = 0; t < 12 && m < O.beside && B.length; t++){ const id = B[h(bx, by, 5, t) % B.length], side = h(bx, by, 6, t) % 4, u = h(bx, by, 7, t) % 3;
      const [sx, sy] = side === 0 ? [x + u, y + f[1] + 1] : side === 1 ? [x + f[0] + 1, y + u] : side === 2 ? [x + u, y - 2] : [x - 2, y + u];
      if (lay(id, sx, sy, 3 + t)) m++; } }
  // the roads in: a cell back from the road out, past the town's walls
  const R = ROADX.filter(fits), usedR = new Set(); let r = 0;
  for (const [bx, by] of blocks){ if (r >= O.road || !R.length) break;
    for (let t = 0; t < 6; t++){ const x = bx + h(bx, by, 8, t) % G, y = by + h(bx, by, 9, t) % G, id = R[h(bx, by, 10, t) % R.length];
      if (!out1(x, y) || !near(x, y, 1, 1, 2, i => street[i] > 0)) continue;
      if (usedR.has(id)) continue; if (lay(id, x, y, 20 + t)){ usedR.add(id); r++; break; } } }
  return out;
}
