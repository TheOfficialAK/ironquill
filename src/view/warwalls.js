/* The Ashfall War's lines as walls (the user: "it should be a solid line of wall"), view only: each line's works laid as
   sections edge to edge along its course, read from the field the sim laid (sim/warfield.js: the lines' courses, the ways
   in, the gate). The outer line a palisade every 2 cells (a run of stakes, a watchtower every 8 sections and beside each
   gate, a brazier by each tower, an end post at each end); the middle line wagons chained end to end every 6 cells; a gap
   where a way crosses. wallPlan(F) -> {segs: [{line, a: [x, y], b: [x, y], k}], gates: [{line, x}]}; a section's k is
   mid, tower (over two sections), brazier; end 'a' or 'b' an end post at that end; broken is decided as drawn, by the post behind it (W.works). */
export const WALL = {pal: {step: 2, tower: 8, gate: 3}, wag: {step: 6, gate: 4}};
const cache = new WeakMap();
export function wallPlan(F){
  let P = cache.get(F); if (P) return P;
  const segs = [], gates = [], W = F.W, sm = Y => x => (Y(x - 4) + Y(x - 2) + Y(x) + Y(x + 2) + Y(x + 4))/5, L0 = sm(F.lines[0].y), L1 = sm(F.lines[1].y);      /* (the course eased over its neighbours: the sim's rounded steps drawn as a bend, not a kink) */
  // the outer line: the palisade
  { const S = WALL.pal, ys = x => L0(x) - .5, gx = (F.ways || []).map(w => w.x); for (const x of gx) gates.push({line: 0, x});
    const xs = []; for (let x = 2; x <= W - 3; x += S.step) xs.push(x);
    const inGate = (a, b) => gx.some(g => b > g - S.gate && a < g + S.gate);
    let run = 0;
    for (let i = 0; i < xs.length - 1; i++){ const a = xs[i]; let b = xs[i + 1]; if (inGate(a, b)){ run = 0; continue; }
      const gateAt = j => j >= 0 && j < xs.length - 1 && inGate(xs[j], xs[j + 1]), first = i === 0 || gateAt(i - 1), last = i === xs.length - 2 || gateAt(i + 1);
      let k = 'mid', end = first && i === 0 ? 'a' : last && i === xs.length - 2 ? 'b' : null;
      const span = i + 2 < xs.length && !gateAt(i + 1);      // a tower stands over two sections
      if ((gateAt(i - 1) || (run % S.tower === S.tower - 1 && !last) || (gateAt(i + 2) && span)) && span && !end){ k = 'tower'; b = xs[i + 2]; i++; }
      else if (segs.length && segs[segs.length - 1].k === 'tower' && segs[segs.length - 1].line === 0 && !end) k = 'brazier';
      segs.push({line: 0, a: [a + .5, ys(a) + .5], b: [b + .5, ys(b) + .5], k, end}); run++; } }
  // the middle line: wagons chained end to end
  { const S = WALL.wag, road = (F.ways || []).find(w => w.k === 'road'), gx = road ? Math.round((road.x + F.gateX)/2) : null; if (gx != null) gates.push({line: 1, x: gx});
    const ys = x => L1(x) + .5, xs = []; for (let x = 3; x <= W - 4; x += S.step) xs.push(x);
    const gap = j => gx != null && j >= 0 && j < xs.length - 1 && xs[j + 1] > gx - S.gate && xs[j] < gx + S.gate;
    for (let i = 0; i < xs.length - 1; i++){ if (gap(i)) continue; const a = xs[i], b = xs[i + 1];
      segs.push({line: 1, a: [a + .5, ys(a) + .5], b: [b + .5, ys(b) + .5], k: 'mid', end: i === 0 || gap(i - 1) ? 'a' : i === xs.length - 2 || gap(i + 1) ? 'b' : null}); } }
  P = {segs, gates}; cache.set(F, P); return P;
}
/* the post a stretch belongs to (its works burn and break, sim/war.js W.works) */
export function postOf(F, s){ const m = (s.a[0] + s.b[0])/2; let best = null, bd = 1e9; for (const P of F.lines[s.line].posts){ const d = Math.abs(P.x - m); if (d < bd){ bd = d; best = P; } } return best; }
export const isBroken = (F, W, s) => { const P = postOf(F, s); return !!P && (W.works[P.id] == null ? 1 : W.works[P.id]) < .3; };
/* the line a point stands against (for depth and for holding the host outside): {y} the line's course there, or null at a
   gate or away from the works */
export function wallAt(F, x, y){ const { segs } = wallPlan(F);
  for (const sg of segs){ if (x < sg.a[0] - .5 || x >= sg.b[0] - .5) continue; const t = (x - sg.a[0])/Math.max(.01, sg.b[0] - sg.a[0]), yw = sg.a[1] + (sg.b[1] - sg.a[1])*Math.max(0, Math.min(1, t));
    if (Math.abs(y - yw) < 5) return {line: sg.line, y: yw, key: (sg.a[0] + sg.b[0] + sg.a[1] + sg.b[1])/2}; }
  return null; }
