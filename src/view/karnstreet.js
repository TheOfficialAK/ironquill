/* The Crucible Under Karn's streets (view only; the first legendary dungeon): the back walls of its streets and landings
   are the mountain itself with the homes of the Kept in it, each its own (view/more/karn.js kx_front3 to 5), in place of the wall cells they
   cover. A front is numbered down the street, so no two in it are the same; one not painted yet leaves the wall there. */
import { T } from '../sim/dungeon.js';
import { faced } from '../world/catalogue.js';
import { MODELS, art, artReady, artSteps } from './propart.js';
import { seenCells } from './lairlife.js';
import { lightSpec } from '../world/catalogue.js';
import { dungeonDress } from './dundress.js';
import { drawGulf, drawRoof } from './karngulf.js';
export const KSTREET = {on: true, budget: 5};
const PLANS = new WeakMap(), PAINTING = new Map();
/* (a floor with no street of its own, sim/vast.js, has its streets in its larger rooms: the stair's turns and the courts) */
const STREET = (rm, plain) => plain && !rm.home && Math.min(rm.w, rm.h) >= 7 && Math.max(rm.w, rm.h) >= 10 || rm.set === 'row' || rm.home === 'landing' || rm.type === 'entrance' || rm.type === 'stairs';
/* a run of n wall cells told as houses of three to five bays, the turn of them by the street's own seed */
export function terrace(n, seed){ const out = []; let k = seed >>> 0; while (n >= 3){ k = Math.imul(k ^ k >>> 15, 2246822519) + 1 | 0; let w = 3 + (k >>> 5) % 3; if (n - w < 3 && n - w > 0) w = n <= 5 ? n : n - w === 1 ? (w < 5 ? w + 1 : 4) : w === 3 ? 5 : n - 3; w = Math.min(w, n); if (w > 5) w = 5; if (n - w === 1 || n - w === 2) w = n - w === 1 ? w - (3 - 1) >= 3 ? w - 2 : w : w - 1 >= 3 ? w - 1 : w; out.push(w); n -= w; } return out; }
export function planStreet(d, where){ let P = PLANS.get(d); if (P) return P; PLANS.set(d, P = {fronts: [], skip: new Uint8Array(d.W*d.H)}); if (!KSTREET.on || !where || where.set !== 'tenement') return P;
  /* its open sides have no wall: the street ends at its kerb, over the gulf (view/karngulf.js), unless a room stands just behind */
  if (d.vast && d.vast.kind === 'row'){ const R = d.rooms.find(q => q.id === d.vast.hall), v = (x, y) => x >= d.W || y >= d.H || d.tiles[y*d.W + x] === T.VOID, off = (x, y, dx, dy) => { for (let k = 0; k < 3; k++) if (!v(x + dx*k, y + dy*k)) return; P.skip[y*d.W + x] = 1; P.skip.any = true; };
    if (R){ for (let y = R.y; y <= R.y + R.h; y++) if (R.x + R.w < d.W && y < d.H) off(R.x + R.w, y, 1, 0); for (let x = R.x; x < R.x + R.w; x++) if (R.y + R.h < d.H) off(x, R.y + R.h, 0, 1); } }
  /* (nor so high a one where a floor lies close behind it: it would stand before the people there) */
  const behind = (x, y) => { for (let k = 1; k < 13; k++) if (at(x - k, y - k) !== T.VOID) return true; return false; };
  const W = d.W, at = (x, y) => x < 0 || y < 0 || x >= W || y >= d.H ? T.VOID : d.tiles[y*W + x]; let v = (d.seed >>> 0) % 97;
  for (const rm of d.rooms){ if (!STREET(rm, !d.vast)) continue; const stone = (x, y, bx, by) => at(x, y) !== T.VOID && at(bx, by) === T.VOID && !(d.bare && d.bare[by*W + bx]), corner = [0, 1, 2].every(k => stone(rm.x, rm.y + k, rm.x - 1, rm.y + k) && stone(rm.x + k, rm.y, rm.x + k, rm.y - 1)); for (const side of [0, 1]){ const L = side ? rm.h : rm.w, own = k => { const [x, y] = side ? [rm.x, rm.y + k] : [rm.x + k, rm.y], [bx, by] = side ? [rm.x - 1, rm.y + k] : [rm.x + k, rm.y - 1]; return at(x, y) !== T.VOID && at(bx, by) === T.VOID && !(d.bare && d.bare[by*W + bx]) && !(d.vast && d.vast.galleries && (d.chasm[by*W + bx] || behind(bx, by))); };      // (over a gulf there is no wall: they look across it)
    for (let k = 0; k < L;){ if (!own(k)){ k++; continue; } let n = 0; while (k + n < L && own(k + n)) n++; let a = k; for (const w of terrace(n, d.seed + rm.id*31 + side)){ const [x, y] = side ? [rm.x - 1, rm.y + a] : [rm.x + a, rm.y - 1], cells = []; for (let i = 0; i < w; i++) cells.push(side ? (y + i)*W + x : y*W + x + i); const lo = a === k && !(k === 0 && corner), hi = a + w === k + n; P.fronts.push({x, y, w, side, v: v++ | (side ? hi : lo ? 1 : 0)*256 | (side ? (lo ? 1 : 0) : hi)*512, cells}); a += w; }      /* (where a run of the rock ends it slopes away: propart.js md.thin) */ k += n; } } }
  /* (and the wide ways between them, on such a floor: a street is a street from one landing to the next) */
  if (!d.vast) for (const side of [0, 1]){ const A = side ? W : d.H, L = side ? d.H : W, wall = (a, k) => { const [x, y] = side ? [a, k] : [k, a], [bx, by] = side ? [a - 1, k] : [k, a - 1], i = y*W + x; return bx >= 0 && by >= 0 && at(x, y) === T.FLOOR && d.roomOf[i] < 0 && at(bx, by) === T.VOID && !(d.bare && d.bare[by*W + bx]) && at(side ? x + 1 : x, side ? y : y + 1) === T.FLOOR && at(side ? x + 2 : x, side ? y : y + 2) === T.FLOOR; };
    for (let b = 1; b < A; b++) for (let k = 0; k < L;){ if (!wall(b, k)){ k++; continue; } let n = 0; while (k + n < L && wall(b, k + n)) n++; let a = k; for (const w of terrace(n, d.seed + b*37 + k + side)){ const [x, y] = side ? [b - 1, a] : [a, b - 1], cells = []; for (let i = 0; i < w; i++) cells.push(side ? (y + i)*W + x : y*W + x + i);
      if (!(side ? [y, y + w - 1] : [x, x + w - 1]).some(e => { for (let q = 1; q < 13; q++) if (at((side ? x : e) - q, (side ? e : y) - q) !== T.VOID) return true; return false; })) P.fronts.push({x, y, w, side, v: v++ | (side ? a + w === k + n : a === k ? 1 : 0)*256 | (side ? (a === k ? 1 : 0) : a + w === k + n)*512, cells}); a += w; } k += n; } }
  return P; }
/* every lamp, range and candle standing on the floor, for the light (view/world.js d.olights) */
const lightsOf = (d, where) => { const out = [], add = (type, x, y, w, h) => { const L = lightSpec(type); if (L) out.push({type, x: x + w/2, y: y + h/2, light: L.k, z: L.z}); };
  for (const p of d.props) if (p.big) add(p.big, Math.floor(p.x), Math.floor(p.y), p.bw || 1, p.bh || 1); for (const q of dungeonDress(d, where).models) add(q.type, q.x, q.y, q.w || 1, q.h || 1);
  for (const F of planStreet(d, where).fronts) for (const [x, k] of MODELS['kx_front' + F.w](F.v).spill) out.push({type: 'kx_front3', x: F.side ? F.x + 1.7 : F.x + x, y: F.side ? F.y + F.w - x : F.y + 1.7, light: k ? 'hearth' : 'lamp', z: 2, plain: true}); return out; };      // (what an open door or a works' fire lets out on the street)
/* the houses this frame, as the dungeon's buildings (src/main.js); the wall behind one that stands is left undrawn (view/world.js) */
export function streetBuildings(run){ const d = run && run.d; if (!d || !d.rooms || !run.where || run.where.set !== 'tenement') return []; if (!d.olights) d.olights = lightsOf(d, run.where); const P = planStreet(d, run.where), ex = seenCells(run), out = [], t0 = performance.now(), W = d.W, h = run.heroes.find(q => q.alive) || {x: 0, y: 0};
  const here = new Set(run.heroes.filter(q => q.alive).map(q => d.roomOf[Math.floor(q.y)*W + Math.floor(q.x)]));
  if (!d.vast && d._d3 && !d._posts){ d._posts = true; for (const q of d._d3) if (q.type === 'column'){ q.type = 'kx_lamp'; q.cond = null; q.v = (q.x*7 + q.y*13 + d.seed >>> 0) % 4; } }      /* (a street's posts carry its lamps: a pillar held nothing up there) */
  const near = P.fronts.filter(F => F.on || (F.on = F.cells.some(i => ex[i + (F.side ? 1 : W)])) || (F.far = F.far || d.vast && here.has(d.roomOf[F.cells[0] + (F.side ? 1 : W)]))).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
  for (const F of near){ const id = 'kx_front' + F.w, v = faced(F.v, F.side ? 1 : 0); if (!artReady(id, v)){ const k = id + ':' + v; let it = PAINTING.get(k); if (!it) PAINTING.set(k, it = artSteps(id, v)); while (performance.now() - t0 < KSTREET.budget) if (it.next().done){ PAINTING.delete(k); break; } if (!artReady(id, v)) continue; }
    if (!F.on) continue; for (const i of F.cells) P.skip[i] = 1; P.skip.any = true; out.push({x: F.x, y: F.y, B: art(id, v), a: 1, birds: 0, strips: true}); }
  return out; }
/* a wall cell a house stands on (the far walls' faint stone is left out there: view/vastdark.js) */
export const streetSkip = d => { const P = PLANS.get(d); return P ? P.skip : null; };
/* the windows of the street that the party's light has not reached: seen through the dark, storey over storey, a room's
   length away (view/vastdark.js drawFarFires hands the rooms seen); each as warm as its house is dark, so none jumps as
   the light comes up to it */
export function farWindows(g, d, exp, seen, at, darkAt, now, W, H){ const P = PLANS.get(d); if (!P) return; g.save();
  for (const F of P.fronts){ const i = F.cells[F.cells.length >> 1] + (F.side ? 1 : d.W); if (!seen.has(d.roomOf[i])) continue; const id = 'kx_front' + F.w, v = faced(F.v, F.side ? 1 : 0); if (!artReady(id, v)) continue; const B = art(id, v), k = darkAt(d, F.cells[F.cells.length >> 1]); const [x, y] = at(F.x, F.y), X = Math.round(x + B.ox), Y = Math.round(y + B.oy); if (X > W || Y > H || X + B.cv.width < 0 || Y + B.cv.height < 0) continue;
    const sx = Math.max(0, Math.round((F.side ? 8 - F.w*TW : -8) - B.ox)), sw = Math.min(B.cv.width - sx, F.w*TW);
    if (d.vast.kind === 'row'){ g.globalCompositeOperation = 'lighter'; g.globalAlpha = .64 + .15*Math.sin(now*.7) + .05*Math.sin(now*1.9 + 1); g.drawImage(redOf(B), sx, 0, sw, B.cv.height, X + sx, Y, sw, B.cv.height);      /* (only its own width of the wall: where two fronts lean over each other the light isn't laid twice) */ g.globalCompositeOperation = 'source-over'; } if (!B.winRects || k < .08) continue; g.globalAlpha = .32*k; g.drawImage(B.cv, sx, 0, sw, B.cv.height, X + sx, Y, sw, B.cv.height); g.globalAlpha = .7*k; for (const q of B.winRects) g.drawImage(B.cv, q[0], q[1], q[2], q[3], X + q[0], Y + q[1], q[2], q[3]); }
  g.restore(); const GL = d.vast.galleries; if (GL && d.split && [1, 2].some(s => d.split.rooms[s].some(r => seen.has(r)))) drawGulf(g, d, exp, at, now, W, H, i => STREET(d.rooms.find(q => q.id === (d.roomOf[i + 1] >= 0 ? d.roomOf[i + 1] : d.roomOf[i + d.W])) || {}) ? 13 : 4); else if (d.vast.kind === 'row' && seen.has(d.vast.hall)) drawRoof(g, d, exp, at, now, W, H), drawGulf(g, d, exp, at, now, W, H, i => STREET(d.rooms.find(q => q.id === (d.roomOf[i + 1] >= 0 ? d.roomOf[i + 1] : d.roomOf[i + d.W])) || {}) ? 13 : 4); }
/* a floor with no street of its own: the forge's light and a little of their own on the homes seen, or the wall of them
   is lost in the dark on a phone by day (view/world.js, after the light) */
export function homesLit(g, d, ox, oy, now, W, H){ const P = PLANS.get(d); if (!P || d.vast || !P.fronts.length) return; g.save(); g.globalCompositeOperation = 'lighter'; const red = .5 + .1*Math.sin(now*.7) + .04*Math.sin(now*1.9 + 1);
  for (const F of P.fronts){ if (!F.on) continue; const id = 'kx_front' + F.w, v = faced(F.v, F.side ? 1 : 0); if (!artReady(id, v)) continue; const B = art(id, v), X = Math.round((F.x - F.y)*TW + ox + B.ox), Y = Math.round((F.x + F.y)*TW/2 + oy + B.oy); if (X > W || Y > H || X + B.cv.width < 0 || Y + B.cv.height < 0) continue;
    const sx = Math.max(0, Math.round((F.side ? 8 - F.w*TW : -8) - B.ox)), sw = Math.min(B.cv.width - sx, F.w*TW); g.globalAlpha = red; g.drawImage(redOf(B), sx, 0, sw, B.cv.height, X + sx, Y, sw, B.cv.height); g.globalAlpha = .2; g.drawImage(B.cv, sx, 0, sw, B.cv.height, X + sx, Y, sw, B.cv.height); }
  g.restore(); }
/* the forge's light on the rock from under the street: a front's own picture in red, strongest over the first gallery,
   thinning towards the roof (kept with its art) */
const RED = new WeakMap(), TW = 16;
function redOf(B){ let c = RED.get(B.cv); if (c) return c; c = document.createElement('canvas') /* (drawlint: made once a front, in RED) */; const w = c.width = B.cv.width, h = c.height = B.cv.height, g = c.getContext('2d'); g.drawImage(B.cv, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ff6a34'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(B.cv, 0, 0); const G = g.createLinearGradient(0, h, 0, 0); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(.24, 'rgba(0,0,0,.12)'); G.addColorStop(.6, 'rgba(0,0,0,.8)'); G.addColorStop(.9, 'rgba(0,0,0,1)'); G.addColorStop(1, 'rgba(0,0,0,.8)'); g.fillStyle = G; g.fillRect(0, 0, w, h); RED.set(B.cv, c); return c; }
