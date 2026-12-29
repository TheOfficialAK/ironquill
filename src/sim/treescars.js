/* A hard fight out of doors breaks trees (the user, 29 Dec: fights that wreck the room; the scars of a dungeon are
   sim/scars.js's, and the same promise holds here): only when the fight goes hard for them (sim/scars.js trouble), so most roads stay as they
   were; only a great weight brings a tree down and only fire enough burns one, never in the rain or snow; a fight breaks WILD.most at the most; the realm remembers WILD.keep places at most, and each is
   green again a season on. Read only: the tree still stands in its own cell for every step and every arrow, no die is drawn
   and nothing in a fight's result is read from it. The realm's note is g.realm.wild, a row a place: [x, y on the map, day,
   trees burnt, trees down, how many of the burnt were split by lightning]. */
import { SCAR, blows, trouble } from './scars.js';
import { kindOf } from './scarkinds.js';
import { T } from './dungeon.js';

export const WILD = {on: true, most: 4, reach: 3, heat: 4, weight: 2, keep: 8, hurt: .85, days: 84, cut: 3, stacked: 9, carted: 20, shoots: 30, near: 26};
/* the days: a tree down lies there until the third, is sawn up by the ninth and carted off by the twentieth; a burnt one
   and the stumps put out green shoots after a month, and the wood has grown over it all in a season */
export const TREE = /^f_(oak|tree|tree2|birch|birch_snow|pine|pine_snow|autumn|autumn2|poplar|spruce|willow)$/;
const WET = /rain|storm|snow|sleet|drizzle/, STATE = new WeakMap(), DIRS = [[1, 0], [0, -1], [-1, 0], [0, 1]];
export const wildRun = run => WILD.on && !!(run && run.scene && run.scene.fight && run.d && run.d.sky && !run.d.under);
/* which way it comes down: along the floor's lines, away from the blow, among the other trees sooner than over open ground,
   never over the road; n how many cells it has for it */
export function treeFall(d, x, y, dx, dy){ let best = null; for (const [a, b] of DIRS){ let n = 0, wood = 0; for (let k = 1; k <= 3; k++){ const X = x + a*k, Y = y + b*k, i = Y*d.W + X; if (X < 1 || Y < 1 || X >= d.W - 1 || Y >= d.H - 1 || d.tiles[i] !== T.FLOOR || d.road && d.road[i]) break; n = k; if (d.block && d.block[i]) wood++; }
    const v = (n === 3 ? 3 : 0) + a*dx + b*dy + wood*.4; if (!best || v > best.v) best = {dx: a, dy: b, n, v}; } return best; }
/* what the step's blows did to the trees (sim/run.js sceneStep, last) */
export function treeStep(run){ if (!wildRun(run)) return; const d = run.d; let Z = STATE.get(run);
  if (!Z) STATE.set(run, Z = {hard: -1e9, trees: d.props.filter(p => TREE.test(p.type)), load: new Map(), wet: WET.test((run.scene.land || {}).wx || '')}); if (trouble(run, WILD.hurt)) Z.hard = run.t; const B = run.events.length && run.t - Z.hard <= SCAR.hard ? blows(run) : null; if (!B) return; const L = run.wild || [];
  for (const [x, y, , w, fire0, , , mk] of B){ const el = kindOf(mk), fire = fire0 || el === 3; if (L.length >= WILD.most) return; if (fire && Z.wet) continue; let p = null, m = WILD.reach; for (const q of Z.trees){ const r = Math.hypot(q.x - x, q.y - y); if (r < m && !L.some(s => s.p === q)){ m = r; p = q; } } if (!p || !fire && w < 2) continue;
    const l = Z.load.get(p) || [0, 0]; l[fire ? 0 : 1] += w; Z.load.set(p, l); if (l[fire ? 0 : 1] < (fire ? WILD.heat : WILD.weight + 1)) continue;
    const a = p.x - x, b = p.y - y, r = Math.hypot(a, b) || 1, s = Object.assign({k: fire ? 'blaze' : 'fell', m: el || 0, p, x: Math.floor(p.x), y: Math.floor(p.y), t: run.t}, fire ? null : treeFall(d, Math.floor(p.x), Math.floor(p.y), a/r, b/r)); L.push(s); run.wild = L;
    run.events.push({type: 'scar', k: s.k, x: p.x, y: p.y, dx: s.dx || 0, dy: s.dy || 0, n: s.n || 0, m: s.m}); } }
/* what the fight's result says of it, a row a tree: [burnt 0 or down 1, its cell, the way it lies]; and the realm's note, once
   the fight has been met on the realm's own road: pt where on the map */
export const wildOf = run => run.wild && run.wild.length ? run.wild.map(s => [s.k === 'blaze' ? 0 : 1, s.x, s.y, s.dx || 0, s.dy || 0, s.m || 0]) : null;
export function noteWild(g, pt, w, today){ if (!w || !w.length || !pt) return; const n = [0, 1].map(k => w.filter(q => q[0] === k).length), sp = w.filter(q => !q[0] && q[5] === 3).length, L = (g.realm.wild || []).filter(q => today - q[2] < WILD.days); let q = L.find(q => Math.hypot(q[0] - pt[0], q[1] - pt[1]) < WILD.near/2);
  if (q){ q[2] = today; q[3] = n[0] || q[3]; q[4] = n[1] || q[4]; if (n[0]) q[5] = sp; } else L.push([Math.round(pt[0]), Math.round(pt[1]), today, n[0], n[1], ...(sp ? [sp] : [])]); g.realm.wild = L.slice(-WILD.keep); }
/* the freshest of them by a point on the map, as it stands today: {age, burnt, down}, or null */
export function wildAt(g, pt, today, near){ let b = null; if (WILD.on && pt) for (const q of g.realm.wild || []){ const age = today - q[2]; if (age < 0 || age >= WILD.days || Math.hypot(q[0] - pt[0], q[1] - pt[1]) > (near || WILD.near)) continue; if (!b || age < b.age) b = {age, burnt: q[3], down: q[4], split: q[5] || 0, x: q[0], y: q[1]}; } return b; }
