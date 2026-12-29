/* How a road scene is staged (the user, 28 Dec: "instances where people walk from left to right to start the event, always
   the same movements in a different skin"). Every scene used to be laid on one shape of ground with the road from the left
   to the right, and the Company always walked in along it, stood in the middle and walked off the far end. Now what
   happens picks how it begins, moves and ends, and the ground it happens on:
     lay   the ground (sim/scene.js buildArea): a road that slants, bends or peters out, a glade with no road, a rock face or
           a pool beside it; the whole of it turned, so the way in is from any corner of the screen
     open  how it begins: fallen upon at a halt or at the water, strung out along the road, a scout running back, out of the
           trees, from two sides, at a run, from cover to cover, closing in all round, lying in wait, one going ahead to talk
     foes  where those who fall on them come from: behind, one side, both, ahead, all round
     out   how they go on: in file, off across country, spread out, each seeing to something first
   Kept with the scene (o.stage) and read back when it is watched, so both play alike; a scene without it (an older save's)
   plays as it did. What a scene settles is still the plain scene's (sim/events.js stageScenes): a staging only shows, and
   is used only where it ends the same way. No dice of the scene's are drawn here: everything comes from hashes. */
import { hashSeed } from './rng.js';
import { T } from './dungeon.js';

export const STAGE = {on: true, tries: 5, keep: 3, cap: 15, run: 1.5, over: 20};      // tries: stagings tried before the plain one stands; keep: the last few beginnings and grounds not used again; cap: a beginning's longest (s); run: a run against a walk; over: the longest a staged scene may outlast the plain one (s; the road leaves thirty between scenes)
/* what happened, by scene: which beginnings make sense of it */
const FELL = ['rest', 'water', 'strung', 'scout', 'offroad', 'chased'], STAND = ['parley', 'scout', 'offroad', 'theycome', 'strung'], LAIR = ['creep', 'ringin', 'pincer', 'scout'], CRY = ['runin', 'pincer', 'offroad', 'burst'];
export const CAUSE = {ambush: FELL, wolves: ['fireside', 'rest', 'chased', 'strung', 'water'], bear: ['rest', 'water', 'offroad', 'strung'], highwayman: STAND, rivalblock: ['parley', 'offroad', 'theycome', 'strung'], deserters: STAND,
  toll: ['parley', 'offroad', 'strung'], banditcamp: LAIR, wreck: CRY, hurtknight: ['runin', 'offroad', 'scout', 'pincer'], poachers: ['scout', 'offroad', 'creep', 'burst'], waylay: ['hide'],
  escort: ['column', 'vanguard'], jointsledge: ['column', 'vanguard'], jointfirebreak: ['column', 'pincer'], jointcaravan: ['column', 'vanguard'],
  beyond_cultraid: ['runin', 'pincer', 'scout', 'hide', 'fireside', 'rest'], beyond_rescue: [''], legend: ['search', 'led', 'fanned', 'strung', 'offroad']};      // (watched beyond the road, view/beyondscene.js: a town's night against the Cult; whoever carries a fallen Company out, by its ground alone)
const FROM = {rest: ['flank', 'both', 'round', 'ahead'], water: ['behind', 'round', 'ahead'], fireside: ['round', 'both', 'flank'], strung: ['behind', 'flank', 'both'], scout: ['ahead', 'flank'], offroad: ['ahead', 'both', 'behind'], chased: ['behind'], column: ['flank', 'both', 'ahead', 'behind'], vanguard: ['behind', 'flank', 'both'], pincer: ['ahead', 'round']};
/* the grounds: which maps each suits */
const OPEN = ['woods', 'camp', 'road', 'fen', 'ruin', 'shrine', 'battle'];
export const LAYS = {slant: ['farm', 'pass', 'crossroads', ...OPEN], bend: ['farm', 'pass', ...OPEN], tail: OPEN, glade: ['woods', 'camp', 'fen', 'battle'], rock: OPEN, pool: ['woods', 'camp', 'road', 'fen', 'ruin'], shore: ['camp', 'road', 'ruin', 'shrine', 'battle', 'woods']};      // (shore: only where the road runs by the sea)
const NEEDS_ROAD = new Set(['toll', 'escort', 'jointsledge', 'jointcaravan', 'highwayman', 'wreck', 'rivalblock']);      // (a chain, wagons or somebody across the road: a road to be across)
const BARRED = new Set(['toll', 'rivalblock']);      // (a narrow place with one way through it, sim/narrows.js: they go on by it, in file)
/* a ground by its name, its numbers from the scene's seed */
export function layOf(key, seed){ const h = k => (hashSeed('lay', seed, k) % 1000)/1000, s = h(1) < .5 ? -1 : 1, L = {key, amp: 1.3, f: .21, m: s*(.1 + h(2)*.14), H: 44, side: h(3) < .5 ? -1 : 1};
  if (key === 'slant') L.m = s*(.3 + h(4)*.22);
  else if (key === 'bend'){ L.amp = 4.2 + h(4)*1.6; L.f = .12 + h(5)*.04; L.m = 0; }
  else if (key === 'tail') L.x1 = 25 + Math.floor(h(4)*7);
  else if (key === 'glade'){ L.glade = true; L.m = 0; }
  else if (key === 'rock' || key === 'pool') L.bank = key;
  else if (key === 'shore'){ L.bank = 'sea'; L.m = 0; }
  return L; }

/* how a scene could be staged: an order of tries from its own seed, those used of late left to the last; sea: the road runs
   by the sea there, and the shore comes first */
export function stagesFor(o, map, recent, sea){
  if (!STAGE.on || !CAUSE[o.id]) return []; const R = recent || [], was = R[R.length - 1] || {}, S = o.seed >>> 0, coach = o.ride === 'coach', used = (k, v) => { const i = R.map(q => q[k]).lastIndexOf(v); return i < 0 ? 0 : i + 1; };
  const order = (L, tag, k) => L.map(v => [v, used(k, v), hashSeed(tag, S, v)]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(q => q[0]);
  const opens = order(coach ? (CAUSE[o.id].includes('parley') ? ['parley'] : ['']) : CAUSE[o.id], 'open', 'open'), out = [];
  const lays = order(Object.keys(LAYS).filter(k => LAYS[k].includes(map) && (k !== 'shore' || sea) && !(coach && (k === 'bend' || k === 'tail' || k === 'glade')) && !(NEEDS_ROAD.has(o.id) && (k === 'glade' || k === 'tail'))), 'layk', 'lay'); if (!lays.length) return []; if (lays.includes('shore') && was.lay !== 'shore') lays.sort((a, b) => (b === 'shore') - (a === 'shore'));
  const turns = order([0, 1, 2, 3], 'turn', 'turn');
  for (let i = 0; i < STAGE.tries; i++){ const open = opens[i % opens.length], lay = open === 'water' ? 'pool' : lays[i % lays.length]; if ((open === 'water' && !lays.includes('pool')) || (i && open === was.open && opens.length > 1)) continue;      // (never the last one again, even if nothing else fits)
    const F = FROM[open] || (o.id === 'beyond_cultraid' && open !== 'hide' ? ['ahead', 'both', 'round'] : null), from = F ? F[hashSeed('from', S, i) % F.length] : null, going = ['file', 'off', 'spread'];
    out.push({open, lay, turn: turns[i % turns.length], from, out: BARRED.has(o.id) ? 'file' : coach || open === 'column' || open === 'vanguard' || !open ? null : going[hashSeed('out', S, i) % 3]}); }
  return out; }
/* the same end, as anybody watching would tell it: won or lost alike, the duel alike, about as many knocked down */
export const sameEnd = (a, b) => !!a && !!b && !!b.fought && !!a.lost === !!b.lost && a.duelWon === b.duelWon && Math.abs(a.downed.length - b.downed.length) <= 1;

/* ---------------------------------------------------------------- on the ground: sim/run.js newScene and beatStep call these */
/* the open cells that can be walked to from p */
function flood(d, p){ const W = d.W, ok = i => d.tiles[i] === T.FLOOR && !d.block[i], seen = new Uint8Array(W*d.H), Q = []; let s = Math.floor(p[1])*W + Math.floor(p[0]);
  if (!ok(s)) for (let k = 1; k < 40 && !ok(s); k++) s = Math.floor(p[1] + Math.sin(k*2.4)*k*.12)*W + Math.floor(p[0] + Math.cos(k*2.4)*k*.12);
  if (!ok(s)) return seen; seen[s] = 1; Q.push(s); while (Q.length){ const i = Q.pop(), x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < seen.length && !seen[j] && ok(j)){ seen[j] = 1; Q.push(j); } }
  return seen; }
/* the nearest open ground to p that is nobody's yet, a pace and a half from anyone */
function free(F, p, taken, gap = 1.35){ const d = F.d; let best = null, bd = 1e9; const cx = Math.max(2, Math.min(d.W - 3, p[0])), cy = Math.max(2, Math.min(d.H - 3, p[1])), R = 7;
  for (let y = Math.max(1, Math.floor(cy - R)); y <= Math.min(d.H - 2, cy + R); y++) for (let x = Math.max(1, Math.floor(cx - R)); x <= Math.min(d.W - 2, cx + R); x++){ if (!F.seen[y*d.W + x]) continue;
    const q = Math.floor(cx) === x && Math.floor(cy) === y ? [cx, cy] : [x + .5, y + .5], k = Math.hypot(q[0] - cx, q[1] - cy); if (k < bd && !taken.some(t => Math.hypot(t[0] - q[0], t[1] - q[1]) < gap)){ bd = k; best = q; } }
  best = best || [cx, cy]; taken.push(best); return best; }

const LOOKING = ['rummage', 'kneel', 'look', 'browse', 'pry'], REST = ['eatsit', 'sit', 'mend', 'sipsit', 'readsit', 'sit'], WATERSIDE = ['wash', 'sip', 'wash', 'sit', 'wash', 'sip'], BREATH = ['wipe', 'look', 'mend', 'sip', 'bandage', 'wipe'];
/* where everybody is as the scene opens, and what each does until its own beats go on: a plan each, {at: where they
   start, pose, t: when they stir, v: pace, pts: [[x, y, pose there, seconds]]} */
export function setOpen(run, stage, A){
  const S = run.scene, d = run.d, sp = d.spots, i0 = S.beats.findIndex(b => b[0] === 'walk'); if (i0 < 0 || !stage.open) return;
  const D = A.spot(S.beats[i0][1]), a = sp.start, b = sp.end, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0])/L, (b[1] - a[1])/L], n = [-u[1], u[0]], h01 = k => (hashSeed('stage', run.seed, k) % 1000)/1000;
  const F = {d, seen: flood(d, sp.mid)}, at = (f, s, O) => { const M = O || D; return [M[0] + u[0]*f + n[0]*s, M[1] + u[1]*f + n[1]*s]; }, side = h01(1) < .5 ? -1 : 1, k = stage.open, H = run.heroes, N = H.length;
  const standers = [...run.foes.filter(f => !f.hidden).map(f => [f.x, f.y]), ...run.npcs.map(w => [w.x, w.y])], took = standers.slice(), ends = standers.slice(), P = {}, V = S.open = {kind: k, t: 0, P, u, n, D, seen: F.seen, home: {}};
  const from = p => free(F, p, took, 1.35), to = p => free(F, p, ends, 1.7), go = (h, st, pts, o) => { P[h.id] = Object.assign({i: 0, w: 0, t: 0, v: 1, pts}, o); if (st){ h.x = h.px = st[0]; h.y = h.py = st[1]; } };
  const lead = A.who('lead'), hero = A.who('hero'), line = (i, f, gap = 2.1) => at(f, (i - (N - 1)/2)*gap), ring = (i, r, O, ph = 0, m = N) => { const q = ph + i/m*Math.PI*2; return S.line ? at(-1.6 - (i % 2)*1.5, (i - (m - 1)/2)*1.5) : [O[0] + Math.cos(q)*r, O[1] + Math.sin(q)*r]; };      // (a chain across the road: this side of it)
  const scout = H.find(h => A.scout(h)) || H[N - 1]; V.eye = scout;
  if (k === 'rest' || k === 'fireside' || k === 'theycome' || k === 'burst' || k === 'water'){
    let O = k === 'fireside' ? (sp.camp || D) : k === 'burst' ? at(-8.5, side*2.2) : at(-1, side*2.4), wet = null;
    if (k === 'water'){ wet = []; for (let y = 1; y < d.H - 1; y++) for (let x = 1; x < d.W - 1; x++){ const i = y*d.W + x; if (F.seen[i] && [i - 1, i + 1, i - d.W, i + d.W].some(j => d.tiles[j] === T.WATER)) wet.push([x + .5, y + .5, Math.hypot(x - D[0], y - D[1])]); } wet.sort((p, q) => p[2] - q[2]); if (wet.length < 3) wet = null; else O = wet[0]; }
    const awake = N > 2 ? H.indexOf(scout) : -1; let j = 0;
    H.forEach((h, i) => { const r = i === awake ? null : j++, st = from(i === awake ? (wet ? [O[0]*.4 + D[0]*.6, O[1]*.4 + D[1]*.6] : at(2.2, -side*1.2, O)) : wet ? wet[Math.min(wet.length - 1, r*3)] : ring(r, 2.2, O, h01(2)*6, Math.max(3, N - 1)));
      const T0 = i === awake ? 2.6 : 3.4 + r*.45; go(h, st, [[...to(wet ? ring(i, 2.6, [O[0]*.35 + D[0]*.65, O[1]*.35 + D[1]*.65]) : k === 'theycome' || k === 'burst' ? line(i, -1.2) : ring(i, 2.8, [(O[0] + D[0])/2, (O[1] + D[1])/2], .6)), 0, 0]], {t: T0, v: k === 'burst' ? STAGE.run : 1, pose: i === awake ? 'look' : wet ? WATERSIDE[r % 6] : k === 'fireside' ? ['warmsit', 'eatsit', 'warmsit', 'mend', 'sipsit', 'sit'][r % 6] : REST[(r + Math.floor(h01(3)*6)) % 6], face: O}); }); }
  else if (k === 'strung' || k === 'chased'){ const run1 = k === 'chased';
    H.forEach((h, i) => go(h, from(at(run1 ? -7 - i*1.7 : 1 - i*2.9, (i % 2 ? .5 : -.5))), [[...to(run1 ? line(i, -.5) : at((S.line ? -1 : 4.2) - i*2.1, i % 2 ? .6 : -.6)), 0, 0]], {t: run1 ? i*.12 : i*.2, v: run1 ? STAGE.run : 1})); }
  else if (k === 'scout'){ let j = 0; H.forEach(h => { if (h === scout) go(h, from(at(10, side*1.6)), [[...from(at(-3.6, 0)), 'point', 1.8], [...to(at(-.4, side*2.6)), 0, 0]], {t: .3, v: STAGE.run}); else { const i = j++; go(h, from(at(-10 - Math.floor(i/2)*1.3, i % 2 ? .6 : -.6)), [[...from(at(-5.8 - Math.floor(i/2)*1.2, i % 2 ? .9 : -.9)), 'look', 2.6], [...to(line(i + .5, -.6)), 0, 0]], {t: i*.25}); } }); }
  else if (k === 'offroad') H.forEach((h, i) => go(h, from(at(-3 + i*1.7 - (N - 1)*.8, side*(10 + (i % 2)*1.5))), [[...from(at(-2 + i*1.5 - (N - 1)*.7, side*(5 + (i % 3)*.8))), i % 2 ? 'look' : 0, i % 2 ? .7 : .1], [...to(ring(i, 2.5, D, h01(4)*6)), 0, 0]], {t: i*.55}));
  else if (k === 'pincer') H.forEach((h, i) => { const g = i % 2, j = i >> 1; go(h, from(g ? at(4 + j*1.4, side*(9 + j*.6)) : at(-9 - j*1.4, -side*(1 + j*.5))), [[...to(g ? at(1.6 - j*1.6, side*2.8) : at(-2.6, (j - .5)*1.7)), 0, 0]], {t: g ? .4 + j*.4 : j*.4, v: 1.15}); });
  else if (k === 'runin') H.forEach((h, i) => go(h, from(at(-10 - i*1.5, (i % 2 ? .7 : -.7))), [[...to(line(i, -1.4)), 0, 0]], {t: i*.18, v: STAGE.run}));
  /* nobody to fight: looking for something. Already at it all over the ground till one calls the rest; one ahead who stops, reads the ground and waves them on; or all in a wide line, closing in */
  else if (k === 'search') H.forEach((h, i) => { const me = h === hero, r = 4.6 + (i % 3)*1.3, q = h01(4)*6 + i/N*Math.PI*2; go(h, from(me ? at(-.6, side*1.2) : ring(i, r, D, h01(4)*6)), [...(me ? [] : [[...from([D[0] + Math.cos(q + .5)*(r - .9), D[1] + Math.sin(q + .5)*(r - .9)]), LOOKING[(i + 2) % 5], 1.6 + (i*5 % 3)*.5]]), [...to(ring(i, 2.3, D, h01(4)*6)), me ? 'point' : 0, me ? 1.2 : 0]], {t: me ? 3.4 : 1.4 + i*.6, v: 1.05, pose: LOOKING[i % 5]}); });
  else if (k === 'led'){ let j = 0; H.forEach(h => { if (h === hero) go(h, from(at(-6.4, side*1.4)), [[...from(at(-3.4, -side*1.1)), 'kneel', 2], [...from(at(-1.5, side*.9)), 'point', 1.3], [...to(at(-.2, 0)), 0, 0]], {t: .4, v: 1.1}); else { const i = j++; go(h, from(at(-10 - (i >> 1)*1.4, i % 2 ? .7 : -.7)), [[...from(at(-6.6 - (i >> 1)*1.2, i % 2 ? 1 : -1)), 'look', 2.1], [...to(ring(i, 2.5, D, h01(4)*6, N - 1)), 0, 0]], {t: .9 + i*.3}); } }); }
  else if (k === 'fanned') H.forEach((h, i) => { const c = (i - (N - 1)/2)*3.6; go(h, from(at(-9 - Math.abs(c)*.25, c)), [[...from(at(-4.8, c*.85)), LOOKING[(i + 1) % 5], 1.3 + (i*7 % 3)*.4], [...to(ring(i, 2.5, D, h01(4)*6)), 0, 0]], {t: (i*3 % 4)*.3, v: .95}); });
  else if (k === 'parley'){ const coach = run.ride === 'coach'; let j = 0; H.forEach((h, i) => { if (h === lead || h === hero) go(h, coach ? null : from(at(-7, h === lead ? .5 : -.9)), [[...to(at(-.4, h === lead ? .5 : -1.1)), 0, 0]], {t: .5, v: .9}); else { const q = j++; go(h, coach ? null : from(at(-8.8 - q*1.25, q % 2 ? 1.3 : -1.3)), [[...to(at(-4 - (q % 2)*.5, (q % 2 ? 1 : -1)*(1.4 + (q >> 1)*1.6))), q ? 0 : 'look', q ? 0 : 1.2]], {t: q*.2}); } }); }
  else if (k === 'creep') H.forEach((h, i) => { const s = i % 2 ? 1 : -1, w = 1.2 + (i >> 1)*1.5; go(h, from(at(-8.5 - (i >> 1)*1.1, s*w)), [[...from(at(-5.8, s*(w + 1.6))), 'kneel', 1.1], [...from(at(-3, s*(w + .4))), 'kneel', .9], [...to(line(i, -.8, 1.5)), 0, 0]], {t: (i % 2)*.8 + (i >> 1)*.35, v: 1.05}); });
  else if (k === 'ringin' || k === 'hide'){ const Z = run.foes.length && k === 'ringin' ? [run.foes.reduce((q, f) => q + f.x, 0)/run.foes.length, run.foes.reduce((q, f) => q + f.y, 0)/run.foes.length] : D, ph = h01(5)*6;
    H.forEach((h, i) => { if (k === 'hide') go(h, from(at((i >> 1)*2.6 - 1.5, (i % 2 ? 1 : -1)*(3.4 + (i >> 1)*.5))), [], {t: 9, pose: 'kneel', face: D}); else go(h, from(ring(i, 8.5, Z, ph)), [[...from(ring(i, 6.2, Z, ph + .12)), 'kneel', 1.6 + (i % 2)*.6], [...to(ring(i, 3.7, Z, ph)), 0, 0]], {t: .3 + (i % 3)*.5}); });
    if (k === 'hide') S.beats = S.beats.filter((q, i) => i <= i0 || q[0] !== 'walk' || q[1] === 'end'); }
  else if (k === 'column' || k === 'vanguard'){ const slot = k === 'column' ? i => [[3.4, -.6], [-3, .7], [.6, 2.9], [-.4, -2.9], [3.4, .9], [-3.2, -.8]][i % 6] : i => [[6, -.7], [6.4, .9], [7.6, 0], [-3.2, .7], [-3.2, -.8], [.6, 2.9]][i % 6];
    H.forEach((h, i) => { const [f, s] = slot(i); go(h, from(at(f, s, sp.start)), [[...to(at(f*.8, s)), 0, 0]], {t: (i % 3)*.25}); }); }
  else { S.open = null; return; }
  // who comes out of the trees, and whence; they are heard or seen as they come, not before
  const hid = run.foes.filter(f => f.hidden && !f.great), rush = S.beats.find(q => q[0] === 'fight' && q[1] && q[1].surprise);
  if (stage.from && hid.length && !rush){ const m = hid.length, w = stage.from; hid.forEach((f, i) => { const c = i - (m - 1)/2, q = r => w === 'behind' ? at(-r, c*1.9) : w === 'ahead' ? at(r, c*1.9) : w === 'flank' ? at(c*2.2, -side*r) : w === 'both' ? at((i >> 1)*2 - 1.5, (i % 2 ? 1 : -1)*r) : ring(i, r, D, h01(6)*6, m);
      const far = k === 'chased' ? 14 : 11.5, near = k === 'chased' ? 5.4 : 6.4, s0 = from(q(far)); f.x = f.px = s0[0]; f.y = f.py = s0[1];
      P[f.id] = {i: 0, w: 0, foe: true, t: k === 'chased' ? .2 : null, v: k === 'chased' ? 1.15 : .9, pts: [[...to(q(near)), 0, 0]]}; }); }
  if (k === 'theycome') run.foes.filter(f => !f.hidden && !f.asleep).forEach((f, i) => { const e = [f.x, f.y], s0 = from(at(12 + (i >> 1)*1.4, i % 2 ? .7 : -.7)); f.x = f.px = s0[0]; f.y = f.py = s0[1]; P[f.id] = {i: 0, w: 0, foe: true, t: .4 + i*.25, v: 1, pts: [[e[0], e[1], 0, 0]]}; });
  if (k === 'hide') run.foes.forEach((f, i) => { const s0 = from(at(13 + (i >> 1)*1.5, i % 2 ? .7 : -.7)); f.x = f.px = s0[0]; f.y = f.py = s0[1]; P[f.id] = {i: 0, w: 0, foe: true, t: i*.2, v: 1, pts: [[...to(at(3.6 + (i >> 1)*1.6, i % 2 ? .8 : -.8)), 0, 0]]}; });
  if (k === 'burst') run.npcs.filter(w => !w.downed).slice(0, 1).forEach(w => { const e = [w.x, w.y], s0 = from(at(-2.5, -side*3.5)); w.x = w.px = s0[0]; w.y = w.py = s0[1]; P[w.id] = {i: 0, w: 0, npc: true, t: .2, v: 2, pts: [[...from(at(-5.9, side*.8)), 'point', 1.4], [e[0], e[1], 0, 0]]}; });      // (one of them got away and comes running for help, then back with them)
  const near = [...run.foes, ...run.npcs].filter(e => !e.hidden && !P[e.id] && Math.hypot(e.x - D[0], e.y - D[1]) < 7);      // what the camera looks at with the Company: whoever is waiting there
  V.look = near.length ? [near.reduce((q, e) => q + e.x, 0)/near.length, near.reduce((q, e) => q + e.y, 0)/near.length] : [D[0], D[1]];
  S.beats = S.beats.slice(); S.beats[i0] = ['open', k]; }

/* what one of them says of it, once, as it happens: whoever went ahead come back with word, whoever hears something while the
   rest sit, the leader before they part or go to ground. A beginning with nothing to say has nothing here */
const HEARD = ['Quiet. Something moved, out there.', 'Hold still. Did you hear that?', 'On your feet. Slowly.', 'We are being watched.', 'That was no bird.', 'Put that down. We have company.', 'The birds have gone quiet.'];
export const SAY = {rest: HEARD, water: HEARD, fireside: HEARD.concat(['Wake up. Away from the light.', 'Something just past the firelight.']), theycome: ['Someone is coming up the road.', 'Riders? No. On foot, and in no hurry.', 'Look there. They have seen us.', 'Up. We have visitors.'],
  scout: ['Trouble ahead. I saw it from the rise.', 'Up the road. I got close enough to be sure.', 'They have not seen me. This way.', 'I had a good look. You will not like it.', 'Just past those trees. More than I hoped.'],
  chased: ['Do not look back. Move!', 'Still behind us!', 'I can\'t run much further.', 'Open ground ahead. We turn there.'], runin: ['Hurry! Someone is in trouble.', 'Run! There may still be time.', 'Did you hear that cry?'],
  pincer: ['Half of us round the side. Go quietly.', 'Split up. We meet in the middle.', 'You take that side, we take this one.'], creep: ['Low, and mind the twigs.', 'Tree to tree. Not a word.', 'Wait for them to look away.'], ringin: ['All the way round them. Nobody gets out.', 'Spread out. Leave no gap.', 'Quietly now. Close the ring.'],
  hide: ['Heads down. Here they come.', 'Not yet. Let them come to us.', 'Nobody breathes till I say.'], parley: ['Wait here. Let me talk to them.', 'Hands where they can see them.', 'Stay back a little. We will go and ask.'], burst: ['Help! Over here!', 'Please, help us!', 'Behind me! Help!']};
const WATCH = new Set(['rest', 'water', 'fireside', 'theycome', 'scout']);
/* the same, where nobody means them harm */
export const QUIET = {search: ['Over here! Come and look at this.', 'Everyone, here. I think this is it.', 'I have something. Leave that and come.'], led: ['Tracks, or somebody\'s old path. This way.', 'The ground is wrong here. Follow me.', 'Come up slowly. I want to see it first.'],
  fanned: ['Spread out. Shout if you see anything.', 'An arm\'s length apart, and eyes down.', 'We will cover more ground this way.'], offroad: ['The road never goes near it. We must.', 'Through here. It is not far, they said.'], strung: ['Keep up, it is a fair walk yet.', 'Another hour of this and I sit down.']};
function sayIt(run, V, A){ if (!V.said && !run.foes.length && QUIET[V.kind]){ const e = V.kind === 'search' || V.kind === 'led' ? A.who('hero') : A.who('lead'), q = V.P[e.id]; if (V.t > (V.kind === 'search' ? 3.1 : V.kind === 'led' ? 3 : .9) && q){ V.said = true; A.say(e, QUIET[V.kind]); } return; }
  if (V.said || !SAY[V.kind]) return; const npc = V.kind === 'burst', e = npc ? run.npcs.find(w => V.P[w.id]) : WATCH.has(V.kind) ? V.eye : A.who('lead'), q = e && V.P[e.id]; if (!q) return;
  const now = V.kind === 'scout' ? q.i > 0 || q.there : V.t > (npc ? .9 : V.kind === 'theycome' || V.kind === 'rest' || V.kind === 'fireside' || V.kind === 'water' ? 1.7 : .7); if (!now) return;      // (the scout once back beside them; whoever hears something a moment before anybody stirs)
  V.said = true; A.say(e, SAY[V.kind]); }
/* a step of everyone's plan; how many are not where they are to be yet. Whoever is there first looks about them */
function plansStep(run, P, t, L, A){ let left = 0;
  for (const e of L){ const q = P[e.id]; if (!q || e.downed || e.alive === false) continue;
    if (q.t == null || t < q.t){ if (q.t != null && q.pts.length) left++; if (q.pose){ e.anim.work = q.pose; if (q.face) e.facing = q.face[0] - e.x - (q.face[1] - e.y) >= 0 ? 1 : -1; } continue; }
    const g = q.pts[q.i]; if (e.anim) e.anim.work = 0; if (!g){ if (q.end == null) q.end = t; if (e.cls && !q.foe && t - q.end > .9 && (Math.floor(t/1.6) + e.id) % 3 === 0) e.anim.work = 'look'; continue; } left++; if (e.hidden) e.hidden = false;
    if (Math.hypot(g[0] - e.x, g[1] - e.y) > .3 && !q.there){ const x = e.x, y = e.y; A.move(e, g[0], g[1], q.v); q.stuck = Math.hypot(e.x - x, e.y - y) < .004 ? (q.stuck || 0) + 1 : 0; q.leg = (q.leg == null ? Math.hypot(g[0] - x, g[1] - y)*.9/q.v + 1.5 : q.leg) - A.DT; if (q.stuck < 24 && q.leg > 0) continue; }      // (a friend in the way: near enough)
    q.there = true; if (g[3] > 0 && q.w < g[3]){ q.w += A.DT; if (g[2]) e.anim.work = g[2]; continue; }
    q.i++; q.w = 0; q.there = false; q.stuck = 0; q.leg = null; }
  return left; }
/* what those already there are at while the Company comes up: looters at the load, keepers laying down the law, and
   whoever bars the road walking up and down before it */
const AT = {looter: ['rummage', 'sack', 'browse'], keeper: ['point', 'look']};
function atIt(run, V, A){ run.foes.forEach((f, i) => { if (V.P[f.id] || f.hidden || f.asleep || !f.alive || f.great) return; const h = V.home[f.id] || (V.home[f.id] = [f.x, f.y]), L = AT[f.sceneKind];
  if (L){ f.anim.work = Math.floor(V.t/2.3 + i*.6) % 4 === 3 ? 0 : L[i % L.length]; return; } const w = Math.sin(V.t*.55 + i*2.1)*1.2, x = h[0] + V.n[0]*w + V.u[0]*i*.05, y = h[1] + V.n[1]*w; if (Math.hypot(x - f.x, y - f.y) > .25 && V.seen[Math.floor(y)*run.d.W + Math.floor(x)]) A.move(f, x, y, .42); }); }
export function openStep(run, A){ const S = run.scene, V = S.open; if (!V) return true; V.t += A.DT; const P = V.P;
  const left = plansStep(run, P, V.t, run.heroes, A), rest = plansStep(run, P, V.t, run.npcs, A), ours = left <= run.heroes.length/3 && !rest;      // (the last one or two come up while it goes on: prowl below)
  atIt(run, V, A); sayIt(run, V, A);
  // those who fall on them stir as the Company is nearly ready
  if (V.foeT == null && (ours || V.t > 3.2)){ V.foeT = V.t; for (const f of run.foes){ const q = P[f.id]; if (q && q.t == null) q.t = V.t + (hashSeed('stir', run.seed, f.id) % 7)*.1; } }
  const theirs = !plansStep(run, P, V.t, run.foes, A);
  if (!(ours && theirs && V.foeT != null || V.t > STAGE.cap)) return false; for (const f of run.foes) if (V.home[f.id]) f.anim.work = 0; return true; }
/* until it comes to blows, whoever came out of the trees does not stand like a post: each shifts round them a little way and
   back, turned to them */
export function prowl(run, A){ const S = run.scene, V = S.open; if (!V || S.fight || !V.foeT || (S.beats[S.bi] || [])[0] === 'open') return; V.t += A.DT; const late = run.heroes.filter(h => V.P[h.id].i < V.P[h.id].pts.length); if (late.length) plansStep(run, V.P, V.t, late, A);
  for (const f of run.foes){ const q = V.P[f.id]; if (!q || q.i < q.pts.length || f.hidden || !f.alive || f.fleeing) continue; const [x, y] = q.pts[q.pts.length - 1], w = Math.sin((run.t - V.foeT)*.9 + f.id*1.7)*1.1, r = Math.hypot(x - V.D[0], y - V.D[1]) || 1, gx = x - (y - V.D[1])/r*w, gy = y + (x - V.D[0])/r*w, i = Math.floor(gy)*run.d.W + Math.floor(gx);
    if (V.seen[i] && Math.hypot(gx - f.x, gy - f.y) > .25) A.move(f, gx, gy, .45); f.facing = V.D[0] - f.x - (V.D[1] - f.y) >= 0 ? 1 : -1; } }

/* how they go on: null where the scene's own way stands (turned back, beaten, carrying somebody) */
export function outStep(run, out, A){ const S = run.scene, H = run.heroes.filter(h => !h.downed);
  if (!S.outP){ const sp = run.d.spots, a = sp.start, b = sp.end, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0])/L, (b[1] - a[1])/L], n = [-u[1], u[0]], M = sp.mid, side = hashSeed('outside', run.seed) & 1 ? 1 : -1, P = S.outP = {};
    const F = {d: run.d, seen: flood(run.d, sp.mid)}, at = (f, s) => [M[0] + u[0]*f + n[0]*s, M[1] + u[1]*f + n[1]*s];
    /* off the road on the side with room for all of them, else spread out along it: nobody stops in a gap the rest must pass */
    const want = {file: i => [b[0] - u[0]*i*1.4, b[1] - u[1]*i*1.4], spread: i => at(12 + (i % 2)*1.5, (i - (H.length - 1)/2)*4.4), off: i => at(7 - i*.8, side*(12 + i*.7)), over: i => at(7 - i*.8, -side*(12 + i*.7))};
    const wet = q => { for (let f = .1; f < 1; f += .05) if (run.d.tiles[Math.floor(M[1] + (q[1] - M[1])*f)*run.d.W + Math.floor(M[0] + (q[0] - M[0])*f)] !== 1) return true; return false; };      /* (a pool or rocks to go round) */
    const go = k => { const t = []; let far = 0; const L = H.map((h, i) => { const w = want[k](i), q = free(F, w, t, 1.7); far = Math.max(far, wet(q) ? 9 : Math.hypot(q[0] - w[0], q[1] - w[1])); return q; }); return {L, far}; };
    const L0 = (out === 'off' ? ['off', 'over', 'spread'] : [out === 'file' ? 'file' : 'spread']).map(go), G = (L0.find(q => q.far < 4) || L0[L0.length - 1]).L;
    H.forEach((h, i) => { P[h.id] = {i: 0, w: 0, t: i*.15, v: 1, pts: [[h.x, h.y, BREATH[(i + run.seed) % 6], 1.6 + (out === 'file' ? i*.8 : (i*7 % 3)*.35)], [...G[i], 0, 0]]}; }); S.outT = 0; }
  S.outT += A.DT; const left = plansStep(run, S.outP, S.outT, H, A), pressed = H.some((h, i) => H.some((o, j) => j > i && Math.hypot(h.x - o.x, h.y - o.y) < .5));
  return left <= H.length/4 && !pressed || S.outT > 18; }      /* (the last one still on the way as it fades: nobody stands about waiting, nor squeezed against a friend) */
/* where a scene's people spend their time, noted as it is played ahead: patches of four cells by four, the busiest first, so
   the trees stand back from there too when it is watched (view/standclear.js). Fourteen numbers at most, kept with the staging */
export const trodden = () => { const N = new Map(); let n = 0; return {
  each(run){ if (run.tick % 10) return; for (const L of [run.heroes, run.foes, run.npcs]) for (const u of L) if (u.alive !== false && !u.hidden){ n++; const k = Math.floor(u.y/4)*32 + Math.floor(u.x/4); N.set(k, (N.get(k) || 0) + 1); } },
  list: () => [...N].filter(q => q[1] > n*.02).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 14).map(q => q[0])}; };
