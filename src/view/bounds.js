// Town walls, yard fences and gates by country (world growth 6). A yard's boundary keeps its cell, its turn and its
// kind (hedge, fence, paling or low wall: what the household can afford); here each length takes its country's own
// make, how well it has been kept, posts where a run begins and ends, and an open gate folded back at the way in. The
// walls of the four walled cities stand in their own stone (view/wallart.js rp_*), cracked and mended here and there,
// with a crenellated top. Laid once over the finished town (view/citymap.js); view only.
import { rotOf, ownLooks } from '../world/catalogue.js';
export const BOUNDS = {on: true};
/* a length's look, over a turned look's ten bits: 0-1 how it is kept, 2 a post at its start, 3 at its end, 4 the gate's
   leaf at its end, 5-7 the make (a low wall of the kind's own make: whose hand laid it), 8 a length of a yard's boundary, 9 the kind's own make */
export const YARD = 256, OWN = 512, KEPT = ['whole', 'worn', 'mended', 'broken'];
export const MAKES = ['wattle', 'logs', 'drystone', 'driftwood', 'whitewall', 'brickwall', 'tarboards', 'palisade'];
const M = k => MAKES.indexOf(k);
export const LANDS = {
  heart: {}, weald: {fence: 'logs', paling: 'logs'}, city: {wall_lo: 'brickwall'},
  coast: {wall_lo: 'whitewall', paling: 'driftwood', fence: 'driftwood', hedge: 'driftwood'},
  port: {wall_lo: 'whitewall', paling: 'driftwood', fence: 'driftwood'},
  fen: {hedge: 'wattle', fence: 'wattle', paling: 'wattle'},
  cinder: {fence: 'tarboards', paling: ['tarboards', 'brickwall'], hedge: 'drystone'},
  north: {fence: ['logs', 'palisade'], paling: 'palisade', hedge: 'drystone', wall_lo: 'drystone'}, fells: {hedge: 'drystone', paling: 'drystone', fence: 'logs', wall_lo: 'drystone'}};
const STYLE = {capital: 'city', port: 'port', stilt: 'fen', hold: 'north', mining: 'cinder', fells: 'fells', wealdedge: 'weald'};
export const boundLand = (style, P) => STYLE[style] || (style === 'village' && (P.services || []).some(s => s === 'docks' || s === 'fishmarket') ? 'coast' : 'heart');
const KINDS = new Set(['hedge', 'fence', 'paling', 'wall_lo']);
const hash = (x, y, k) => { let h = Math.imul(x + 97, 374761393) ^ Math.imul(y + 13, 668265263) ^ Math.imul(k + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
export function dressBounds(objs, land){ if (!BOUNDS.on) return 0; const L = LANDS[land] || LANDS.heart, at = new Map(), all = new Map(); let n = 0;
  for (const o of objs){ const w = o.w || 1, h = o.h || 1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) all.set((o.x + x) + ',' + (o.y + y), 1); if (KINDS.has(o.type)) at.set(o.x + ',' + o.y, o); }
  const makeOf = o => { const m = L[o.type]; return Array.isArray(m) ? m[hash(o.x >> 5, o.y >> 5, 9) % m.length] : m; };      /* (two makes: by the quarter of the town) */
  /* (a scrap of a yard's fence on its own, three lengths or fewer, fenced nothing in: its cells hold what stands at a
     yard's edge instead, EDGE below: a stack of logs, a water butt, a chopping block, a hutch. Looks only: each keeps
     its cell and its line, and its two ends are its own) */
  const laid = [], seen = new Set(), scraps = []; for (const o of at.values()){ if (seen.has(o)) continue; const g = [o]; seen.add(o);
    for (let i = 0; i < g.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const q = at.get((g[i].x + a) + ',' + (g[i].y + b)); if (q && !seen.has(q)){ seen.add(q); g.push(q); } }
    if (g.length < 4 && g.every(q => q.type === 'fence' || q.type === 'paling')) scraps.push(g); }
  for (const g of scraps){ const h = hash(g[0].x, g[0].y, 21) % 7; g.forEach((q, i) => { at.delete(q.x + ',' + q.y); laid.push([q, 4096 | (rotOf(q.type, q.v) & 1) << 10 | YARD | OWN | 1 + (i ? [3, 1, 0, 0, 1, 0, 0][h] + (i > 1 ? 4 : 0) : h) << 5 | 12 | hash(q.x, q.y, 1) % 4]); }); }
  for (const o of at.values()){ if (o.type === 'hedge' && !makeOf(o)) continue; const r = rotOf(o.type, o.v) & 1, dx = r ? 0 : 1, dy = r ? 1 : 0, make = makeOf(o), of = k => { const q = at.get((o.x + dx*k) + ',' + (o.y + dy*k)); return q && q.type === o.type && makeOf(q) === make && (rotOf(q.type, q.v) & 1) === r; };
    const prev = of(-1), next = of(1), way = !next && of(2) && !all.has((o.x + dx) + ',' + (o.y + dy)), t = hash(o.x, o.y, 1) % 16;
    laid.push([o, 4096 | r << 10 | YARD | (make ? M(make) << 5 : OWN | (o.type === 'wall_lo' ? hash(o.x, o.y, 2) & 224 : 0)) | (t < 1 ? 3 : t < 3 ? 2 : t < 9 ? 1 : 0) | (prev && (o.x*dx + o.y*dy) % 4 ? 0 : 4) | (next ? 0 : 8) | (way ? 16 : 0)]); }
  /* (read whole before any is changed: rotOf reads the look; a turn of two or three quarters is the same line) */
  for (const [o, v] of laid){ o.v = v; n++; } return n + dressHedges(objs, o => o.type === 'hedgetall' || !makeOf(o)); }
/* the hedges of a place laid as runs (view/hedgeart.js): each length its look by its cell, never its neighbour's, a
   looser country hedge in some quarters and a clipped one in the rest; rounded where a run begins and ends, closed where
   it meets one crossing it, a gate where a yard is let into. Looks only: every length stays on its cell and its line */
const HTRIM = [0, 0, 0, 0, 0, 4, 4, 4, 1, 1, 5, 5, 6, 2, 3, 7], HLOOSE = [2, 2, 2, 1, 1, 1, 7, 7, 7, 6, 6, 3, 0, 4, 4, 5];
/* (which: the pieces to lay, all if left out; line: a road scene, its odd lengths turned along the fence
   they stand in; the number how far the road has moved on under its cells, view/roadwalk.js) */
export function dressHedges(objs, which, line){ ownLooks(objs, line); if (!BOUNDS.on) return 0; const at = new Map(), all = new Set(); let n = 0;
  for (const o of objs){ const w = o.w || 1, h = o.h || 1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) all.add((o.x + x) + ',' + (o.y + y)); if ((o.type === 'hedge' || o.type === 'hedgetall') && (!which || which(o))) at.set(o.x + ',' + o.y, [o, rotOf(o.type, o.v) & 1]); }
  if (line != null) for (const [o, r] of at.values()) at.get(o.x + ',' + o.y)[1] = all.has((o.x - 1) + ',' + o.y) || all.has((o.x + 1) + ',' + o.y) ? 0 : all.has(o.x + ',' + (o.y - 1)) || all.has(o.x + ',' + (o.y + 1)) ? 1 : r;
  const raw = (x, y) => (x += line | 0, hash(x >> 4, y >> 4, 11) % 3 ? HTRIM : HLOOSE)[(hash(x, y, 1) >>> 6) % 16];
  for (const [o, r] of at.values()){ const dx = r ? 0 : 1, dy = r ? 1 : 0, of = (k, q) => { const a = at.get((o.x + dx*k) + ',' + (o.y + dy*k)); return !!a && a[0].type === o.type && a[1] === (q ? 1 - r : r); };
    const prev = of(-1), next = of(1), way = o.type === 'hedge' && !next && of(2) && !all.has((o.x + dx) + ',' + (o.y + dy)); let k = raw(o.x, o.y); if (prev && raw(o.x - dx, o.y - dy) === k) k ^= 4;
    o.v = 4096 | r << 10 | YARD | OWN | (k & 3) | (k & 4) << 5 | (prev ? 0 : of(-1, 1) ? 36 : 4) | (next ? 0 : of(1, 1) ? 72 : 8) | (way ? 16 : 0); n++; }
  return n; }
/* a walled city's walls: their stone by its style, and by cell what has happened to a length (view/wallart.js FAULT:
   1 and 2 cracked, 7 to 10 mended two blocks wide), only in a plain straight stretch and never near another */
export const RAMPART = {capital: 'rp_city', port: 'rp_port', mining: 'rp_soot', hold: 'rp_hold'};
/* the towers' stone goes with it: 8 to 32 on their look (view/propart.js tower) */
export const towerOwn = style => BOUNDS.on && RAMPART[style] ? 8*(1 + Object.keys(RAMPART).indexOf(style)) : 0;
export function planRampart(style, cells, W){ const look = BOUNDS.on && RAMPART[style]; if (!look || !cells.length) return null;
  const set = new Set(cells), faults = new Map(), took = [];
  for (const i of cells){ const x = i % W, y = (i/W) | 0; if (hash(x, y, 3) % 9 || took.some(q => Math.abs(q[0] - x) + Math.abs(q[1] - y) < 9)) continue;
    for (const [f, s, front] of [[0, 1, W], [1, W, 1]]){      /* the lit face runs along x, the shaded one along y */
      if (![-1, 0, 1, 2].every(k => set.has(i + s*k) && !set.has(i + s*k + front))) continue; const mend = hash(x, y, 5) % 3 > 0;
      if (mend){ faults.set(i, f ? 10 : 7); faults.set(i + s, f ? 9 : 8); } else faults.set(i, 1 + f); took.push([x, y]); break; } }
  return {look, set, faults}; }

export function boundProps(MODELS, P){ const {box, cyl, cone, rod, ell, obox, hh, K} = P, NL = {noLine: true}, own = Object.fromEntries([...KINDS].map(k => [k, MODELS[k]]));
  const stones = (s, sd, rows, m, z0 = 0, gone = null) => { let z = z0; for (let c = 0; c < rows; c++){ const hgt = 2.5 + hh(c, sd, 5)*1.1, n = 3 + (c + sd) % 2; for (let k = 0; k < n; k++){ const x0 = k/n, x1 = (k + 1)/n - .02; if (gone && gone((x0 + x1)/2, c)) continue; s.push(box(x0, .3 + c*.018, z, x1, .7 - c*.018, z + hgt - .4, m[(c + k + sd) % m.length], {dots: ['moss', c < 2 ? .07 : .02]})); } z += hgt; } return z; };
  const post = (s, x, h, m, r = .06) => s.push(cyl(x, .5, r, 0, h, m), cone(x, .5, r*1.08, r*.4, h, h + 1.2, m));
  const G = {      /* each make: a length of it, by how it is kept (k), its height at the posts */
    wattle: [11, 'osier', (s, k, sd) => { for (const x of [.17, .5, .83]) s.push(rod([x, .5, 0], [x + (k === 1 ? .05 : .01), .5, 10.5 + hh(x*9, sd, 3)*1.4], .9, 'bark'));
      for (let r = 0; r < 5; r++){ if (k === 3 && r > 2) break; const z = 1.4 + r*1.75; for (let j = 0; j < 6; j++){ const x0 = j/6, w = (j + r) & 1 ? .035 : -.035; s.push(rod([x0, .5 + w, z + (k === 1 ? Math.sin(x0*6)*.4 : 0)], [x0 + 1/6, .5 - w, z + .2], .85, k === 2 && r > 2 ? 'wood' : r % 2 ? 'osier' : 'willow', NL)); } }
      if (k === 3) for (let j = 0; j < 4; j++) s.push(rod([.25 + j*.13, .5, 7], [.34 + j*.13, .62 + j*.03, 9.5 + j], .6, 'osier', NL)); }],
    logs: [12, 'bark', (s, k, sd) => { for (const [z, r] of [[2.6, 1.7], [6.3, 1.5], [9.7, 1.4]]){ if (k === 3 && z > 9){ s.push(rod([0, .5, z], [.42, .5, z - .4], r, 'bark', NL), rod([.45, .62, 5], [1, .86, 1.2], r, 'bark')); continue; }
        s.push(rod([0, .5, z], [1, .5, z + (k === 1 ? (hh(z, sd, 4) - .5)*1.6 : 0)], r, k === 2 && z > 9 ? 'wood' : z < 5 ? 'pittimber' : 'bark')); } if (k === 2) s.push(box(.42, .4, 8, .52, .6, 11.4, 'rope', NL)); }],
    drystone: [0, 'rstone', (s, k, sd) => { const m = ['rstone', 'rstone2', 'rstone3'], z = stones(s, sd, 4, m, 0, k === 3 ? (x, c) => c > 1 && Math.abs(x - .55) < .1 + c*.09 : null);
      for (let j = 0; j < 7; j++){ const x = .07 + j*.143; if (k === 3 && Math.abs(x - .55) < .34) continue; s.push(box(x - .05, .37, z, x + .05, .63, z + (j % 2 ? 2.4 : 3.3 + hh(j, sd, 8)*.7), k === 2 && j > 3 ? 'rnew' : m[j % 3], {dots: ['moss', k === 1 ? .16 : .05]})); }
      if (k === 3) for (let j = 0; j < 4; j++) s.push(ell(.36 + j*.13, .78 + hh(j, sd, 9)*.12, .8, .08, .06, 1.6, m[j % 3])); }],
    driftwood: [12, 'grey', (s, k, sd) => { for (let j = 0; j < 7; j++){ const x = .07 + j*.143, h = 7.5 + hh(j, sd, 3)*4.5; if (k === 3 && (j === 2 || j === 3)) continue; const lean = (hh(j, sd, 4) - .5)*(k === 1 ? .16 : .07); s.push(rod([x, .5, 0], [x + lean, .5, h], .95 + hh(j, sd, 5)*.5, k === 2 && j === 4 ? 'wood' : j % 3 ? 'grey' : 'pale')); }
      s.push(rod([0, .45, 6.2], [.5, .45, k === 1 ? 5 : 5.7], .5, 'rope', NL), rod([.5, .45, k === 1 ? 5 : 5.7], [1, .45, 6.2], .5, 'rope', NL)); if (k === 3) s.push(rod([.2, .7, .8], [.62, .8, .8], 1.1, 'grey')); }],
    whitewall: [15, 'whitewash', (s, k, sd) => { s.push(box(0, .33, 0, 1, .67, 2.4, 'stone'), box(0, .35, 2.4, 1, .65, 11, 'whitewash', {dots: ['lime', k === 1 ? .12 : .03]})); for (let j = 0; j < 6; j++){ const x = j/6; if (k === 3 && j === 3) continue; s.push(rod([x + .083, .3, 11.4], [x + .083, .7, 11.4], 1.7, k === 2 && j > 3 ? 'browntile' : 'tile', NL)); }
      if (k === 1 || k === 3){ const x = .3 + hh(1, sd, 6)*.3; for (const [dx, z, w] of [[0, 4, .2], [.05, 5.6, .16], [.02, 7.2, .1]]) s.push(box(x + dx, .645, z, x + dx + w, .66, z + 1.3, 'rstone3', NL)); } }],
    brickwall: [18, 'brick', (s, k, sd) => { s.push(box(0, .34, 0, 1, .66, 2.6, 'trimstone'), box(0, .37, 2.6, 1, .63, 11.4, 'brick', {dots: ['moss', k === 1 ? .1 : .015]})); for (let j = 0; j < 3; j++) if (!(k === 3 && j === 1)) s.push(box(j/3 + .01, .31, 11.4, (j + 1)/3 - .01, .69, 13, k === 2 && j === 1 ? 'lime' : 'trimstone'));
      if (k === 1) for (let j = 0; j < 7; j++) s.push(ell(.1 + hh(j, sd, 7)*.5, .65, 2 + hh(j, sd, 8)*8, .08, .03, 1.7, j % 2 ? 'hedge' : 'yew', NL)); if (k === 3) s.push(box(.36, .72, 0, .6, .9, 1.6, 'trimstone')); }],
    tarboards: [13, 'pittimber', (s, k, sd) => { for (let j = 0; j < 5; j++){ const x = j*.2, h = 9.6 + hh(j, sd, 3)*1.6; if (k === 3 && j === 2){ s.push(box(x + .01, .47, 0, x + .18, .53, 3.4, 'char')); continue; } s.push(box(x + .01, .47, 0, x + .185, .53, h, k === 2 && j === 3 ? 'wood' : j % 2 ? 'pittimber' : 'soot')); }
      for (const z of [2.6, 7.4]) s.push(box(0, .53, z, 1, .56, z + 1.1, k === 1 ? 'slagrust' : 'iron', NL)); }],
    palisade: [12, 'bark', (s, k, sd) => { for (let j = 0; j < 6; j++){ const x = .085 + j*.166, h = 8.6 + hh(j, sd, 3)*2; if (k === 3 && j === 3){ s.push(cyl(x, .5, .075, 0, 3.4, 'bark')); continue; } const m = k === 2 && j === 2 ? 'wood' : j % 2 ? 'bark' : 'pittimber'; s.push(cyl(x, .5, .078, 0, h, m), cone(x, .5, .078, .01, h, h + 2.6, 'wood')); }
      s.push(box(0, .41, 5.6, 1, .44, 6.7, 'rope', NL)); }]};
  const kin = {      /* the kinds' own makes, dressed for the Heartland */
    hedge: [0, 'oak', (s, k, sd, v) => { s.push(...own.hedge(v, sd).solids); }],      /* (its bits its own: view/hedgeart.js) */
    fence: [12, 'grey', (s, k, sd) => { s.push(...own.fence(128 | k << 5, sd).solids); }],
    paling: [12.5, 'oak', (s, k, sd) => { for (let j = 0; j < 6; j++){ const x = .083 + j*.167, h = 9 + hh(j, sd, 3)*1.6, lean = k === 1 && j === 4 ? .07 : 0; if (k === 3 && j === 2) continue; const m = k === 2 && j === 3 ? 'grey' : 'wood'; s.push(rod([x, .49, 0], [x + lean, .49, h], 1, m), cone(x + lean, .49, .062, .01, h, h + 1.8, m)); } for (const z of [2.8, 7]) s.push(box(0, .43, z, 1, .46, z + 1.2, 'oak', NL)); }],
    wall_lo: [17, 'rstone2', (s, k, sd, v) => { s.push(...own.wall_lo(k | (v >> 5 & 7) + 1 << 4, sd).solids); }]};
  /* the gate: open, folded back along the run on the yard's side, its boards braced, hung on the last post */
  const leaf = (s, m) => { for (let j = 0; j < 4; j++) s.push(box(.2 + j*.18, .8, 1.6, .34 + j*.18, .85, 9.4 + (j % 2), m)); s.push(box(.18, .85, 2.8, .9, .88, 4, 'oak', NL), box(.18, .85, 7, .9, .88, 8.2, 'oak', NL), rod([.24, .87, 3.6], [.84, .87, 7.6], .5, 'oak', NL), rod([.92, .56, 7.6], [.88, .84, 7.6], .5, 'iron', NL), rod([.92, .56, 3.4], [.88, .84, 3.4], .5, 'iron', NL)); };
  /* what stands where a scrap of fence stood (dressBounds): a stack of split logs, a hooped water butt with its pail, poles
     laid up on two trestles, a sawhorse or a chopping block, a grindstone or a yoke and pails, a barrow or a trough of
     herbs, a hutch or some crates; by the cell */
  const kit = (...ids) => (s, k) => { const md = MODELS[ids[k % ids.length]](k); s.push(...md.solids); };
  const EDGE = [null, (s, k) => { s.push(...MODELS[k & 1 ? 'firewood' : 'woodstack'](k).solids); },
    (s, k) => { const x = .36, y = .46, H = 13 + k % 2; s.push(cyl(x, y, .24, 0, H, 'oak'), cyl(x, y, .2, H - .6, H + .1, 'water', NL)); for (const z of [2.4, H*.5, H - 2.6]) s.push(cyl(x, y, .255, z, z + 1.1, 'iron', NL));
      const a = k > 1 ? .78 : .8, b = k & 1 ? .74 : .36; s.push(cone(a, b, .1, .13, 0, 5, 'wood'), cyl(a, b, .135, 3, 3.8, 'iron', NL), cyl(a, b, .1, 4.6, 5.1, 'water', NL), rod([a - .12, b, 5], [a, b, 8.6], .5, 'iron', NL), rod([a, b, 8.6], [a + .12, b, 5], .5, 'iron', NL)); if (k === 3) s.push(box(x - .25, y - .03, H, x + .05, y + .25, H + 1, 'wood')); },
    (s, k) => { for (const x of [.2, .8]) s.push(rod([x, .25, 0], [x, .42, 8], .9, 'oak'), rod([x, .75, 0], [x, .58, 8], .9, 'oak'), box(x - .05, .24, 7.4, x + .05, .76, 8.8, 'oak'));
      for (let j = 0; j < 5; j++){ const y = .31 + j*.095, z = 9.9 + (j % 2)*.3, o = (hh(j, k, 5) - .5)*.1; s.push(rod([.02 + o, y, z], [.98 + o, y, z], 1.3, ['bark', 'pittimber', 'wood', 'newwood'][(j + k) % 4])); } for (let j = 0; j < 2 + k % 2; j++) s.push(rod([.06, .36 + j*.1, 12.2], [.94, .36 + j*.1, 12.2], 1.2, j % 2 ? 'newwood' : 'bark')); s.push(rod([.5, .26, 9], [.5, .74, 9], .5, 'rope', NL)); },
    kit('sawhorse', 'cx_chopblock'), kit('grindstone', 'cx_yokepails'), kit('barrow', 'planter'), kit('tx_rabbithutch', 'cratestack', 'barrelstack')];
  for (const id of KINDS) MODELS[id] = (v, sd, ...a) => { if (v < YARD) return own[id](v, sd, ...a); if ((id === 'fence' || id === 'paling') && v & OWN && v >> 5 & 7){ const s = []; EDGE[v >> 5 & 7](s, v & 3); return {w: 1, h: 1, solids: s}; } const s = [], R = v & OWN ? kin[id] : G[MAKES[(v >> 5) & 7]], [hp, m, lay] = R; lay(s, v & 3, sd, v);
    const stout = /wall$|wall_lo/.test(v & OWN ? id : MAKES[(v >> 5) & 7]);
    for (const [on, x] of [[v & 4, .07], [v & 8, .93]]) if (on && hp) stout ? s.push(box(x - .07, .29, 0, x + .07, .71, hp - 1.6, m), box(x - .07, .27, hp - 1.6, x + .07, .73, hp, 'pale')) : post(s, x, hp, m, .065);
    if (v & 16){ if (!hp) post(s, .93, 13, 'oak', .07); leaf(s, m === 'pittimber' || m === 'bark' ? 'pittimber' : m === 'grey' ? 'grey' : 'wood'); }
    return {w: 1, h: 1, run: !!(v & OWN) && id === 'wall_lo', solids: s}; }; }
