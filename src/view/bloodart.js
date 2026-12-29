/* The old blood on a place's floor, each spill its own (the user, 29 Dec: "it shouldnt also always be the same design of
   mark, otherwise its just a sticker"; it was one of six small red ovals). View only: where one lies is the floor's ('d_stain'); how it
   came there is drawn from its own cell and never kept: a splash thrown the way the blow went, a pool with its spatter,
   somebody dragged, or somebody walking on and dripping, each by how hard and which way. Painted by view/blowmarks.js over
   the floor as it is, so it runs in the joints, dries on the stones and soaks into earth. Worked out a slice at a time with
   the piece of ground it lies on, once. In a town a stain is spilt ale. */
import { h2 } from './ground.js';
import { BLOOD, makeMark, paintMarks, wets } from './blowmarks.js';
import { patchOf } from './scarmarks.js';
import { T } from '../sim/dungeon.js';

const ALL = new WeakMap();
const seedOf = (d, c, r) => Math.floor(h2(c*3 + 1, r*5 + 2, ((d.seed >>> 0) + (d.floor | 0)*7) % 9973 + 71)*65536);
/* (never straight up or down the screen, where it would look to hang rather than lie) */
export function spillAt(d, c, r, soft){ const sd = seedOf(d, c, r), f = i => h2(sd & 255, sd >> 8, 201 + i), w = f(0), way = w < .42 ? 0 : w < .56 ? 1 : w < .74 ? 2 : 3, M = makeMark({x: c, y: r, m: 0, how: {dir: -Math.PI/4 + (f(5) < .5 ? 0 : Math.PI) + (f(1) - .5)*1.9, pow: (.08 + .72*f(2)**1.5)*(soft ? .5 : 1), shape: 1, seed: sd}}); M.m = BLOOD; M.way = way; M.ale = !!d.outland; M.L = null; M.x += (f(3) - .5)*.7; M.y += (f(4) - .5)*.7; M.size *= .8; return M; }
/* the cells a spill truly reaches, so that nothing else is worked out */
function cellsOf(d, M){ const out = [], el = d.elev, x0 = Math.floor(M.x), y0 = Math.floor(M.y), e0 = el ? el[y0*d.W + x0] : 0; for (let r = y0 - 3; r <= y0 + 3; r++) for (let c = x0 - 3; c <= x0 + 3; c++){ const i = r*d.W + c; if (r < 0 || c < 0 || c >= d.W || r >= d.H || d.tiles[i] !== T.FLOOR || el && el[i] !== e0) continue; let hit = c === x0 && r === y0; for (let k = 0; k < 36 && !hit; k++) hit = wets(M, c + (k % 6 + .5)/6 - M.x, r + (Math.floor(k/6) + .5)/6 - M.y); if (hit) out.push([c, r]); } return out; }
/* the spills lying on a piece of ground, as pieces of its cells; null while one is still being painted (till `by`) */
export function spillsOn(d, decals, c0, r0, CH, by, soft){ let A = ALL.get(d); if (!A) ALL.set(d, A = new Map()); const out = []; for (const dc of decals){ if (dc.type !== 'd_stain' || dc.c < c0 - 3 || dc.c > c0 + CH + 2 || dc.r < r0 - 3 || dc.r > r0 + CH + 2) continue; const k = dc.r*d.W + dc.c; let q = A.get(k);
    if (!q){ const M = spillAt(d, dc.c, dc.r, soft); A.set(k, q = {it: paintMarks(d, cellsOf(d, M), [M]), own: null}); }
    while (!q.own){ if (performance.now() > by) return null; const v = q.it.next(); if (v.done){ q.it = null; const P = v.value && patchOf(v.value); q.own = P ? v.value.cells.map(([c, r, s]) => ({type: 'g_scar', c, r, P: P.cv, s})) : []; } }
    for (const p of q.own) if (p.c >= c0 && p.c < c0 + CH && p.r >= r0 && p.r < r0 + CH) out.push(p); } return out; }
