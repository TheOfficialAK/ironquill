/* Nobody hidden where they stand and fight (29 Dec 2026): a tall tree on the near side of the ground a road scene is played
   on hides whoever is behind it, their name and all. The woods stand back from it as they do from a real road: every tall
   tree whose picture would lie over that ground grows low there instead (a bush, a stump, a mossy rock, by country), and the
   trees behind and to the sides stay as thick as they were. What is drawn only: the cell stays as closed or as open as the
   scene settled it, so nobody walks another way. */
import { META } from '../gfx/atlas-meta.js';
export const STAND = {on: true, round: 8, verge: 4.5, far: 15, head: 13, wood: 60};      /* cells round where they meet, either side of the way they come and go, how far along it; how much of a person (px) has to show; how many trees make a wood */
const LOW = {snow: ['f_deadbush', 'f_rock_snow', 'f_deadbush', 'f_stump'], ash: ['f_deadbush', 'f_rocks', 'f_stump'], fen: ['f_tallgrass', 'f_bush', 'f_reeds', 'f_stump'], green: ['f_bush', 'f_bracken', 'f_bush_berry', 'f_stump', 'f_rock_moss', 'f_bracken']};
const TALL = /^(f_(pine|pine_snow|spruce|oak|tree|tree2|birch|birch_snow|willow|autumn2?|deadtree|charred|poplar)|fir|oak|larch|yew)$/, MODEL = {w: 56, h: 64};
export const isTall = t => TALL.test(t);
export const countryOf = d => d.region === 'frostspine' || d.terrain === 'peaks' ? 'snow' : d.region === 'cinder' || d.terrain === 'ash' ? 'ash' : d.region === 'gloamfen' || d.terrain === 'marsh' ? 'fen' : 'green';
/* does a tree stood in that cell lie over somebody stood at (x, y)? */
export function hides(t, x, y){ const m = META[t.type], w = (m ? m[2] : MODEL.w)*.4, h = m ? m[5] : MODEL.h, tx = Math.floor(t.x) + .5, ty = Math.floor(t.y) + .5, dy = ((x + y) - (tx + ty))*8;
  return dy < 0 && dy - STAND.head > -h && Math.abs(((x - y) - (tx - ty))*16) < w; }
/* a great beast ranges over all the open ground of a field with a wood round it (a few lone trees stay): a cell with little on it or beside it */
const glade = (d, c, r) => { if (c < 1 || r < 1 || c > d.W - 2 || r > d.H - 2 || d.block[r*d.W + c]) return false; let n = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++){ const i = (r + y)*d.W + c + x; if (d.block[i] || d.tiles[i] !== 1) n++; } return n < 4; };
/* the ground the scene is played on, a cell each, and where its people spend their time when it was played ahead (sim/staging.js trodden) */
export function ground(d, trod){ const s = d.spots, out = [], way = [s.start, s.mid, s.set, s.end].filter(Boolean), M = s.mid || s.set; if (!M) return out; const S = s.set || M, wood = d.field && [...d.props, ...d.objs].filter(p => isTall(p.type)).length > STAND.wood;
  const seg = (x, y) => { let b = 1e9; for (let i = 1; i < way.length; i++){ const [ax, ay] = way[i - 1], [bx, by] = way[i], dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax)*dx + (y - ay)*dy)/(dx*dx + dy*dy || 1))); b = Math.min(b, Math.hypot(x - ax - dx*k, y - ay - dy*k)); } return b; };
  for (let r = 0; r < d.H; r++) for (let c = 0; c < d.W; c++){ const x = c + .5, y = r + .5, m = Math.min(Math.hypot(x - M[0], y - M[1]), Math.hypot(x - S[0], y - S[1])); if (m < STAND.round || m < STAND.far && seg(x, y) < STAND.verge || trod && trod.has((r >> 2)*32 + (c >> 2)) || wood && glade(d, c, r)) out.push([x, y]); }
  return out; }
/* the trees that stand back: once a scene, as it opens */
export function standClear(d, trod){ if (!STAND.on || !d || d._clear || d.under || !d.spots) return d; d._clear = true; return standBack(d, ground(d, trod && new Set(trod))); }
/* no tall tree over any of these spots */
export function standBack(d, G, k = countryOf(d)){ const L = LOW[k];
  for (const p of [...d.props, ...d.objs]) if (isTall(p.type) && G.some(([x, y]) => hides(p, x, y))){ p.was = p.type; p.type = L[(Math.floor(p.x)*7 + Math.floor(p.y)*13) % L.length]; }
  // (a low thing is a drawn one, with no model of its own: it goes among those, or the scene could not be drawn)
  if (d.objs.some(p => p.was)){ for (const p of d.objs) if (p.was) d.props.push(p); d.objs = d.objs.filter(p => !p.was); if (d.low) d.low = d.low.filter(p => !p.was); }
  return d; }
