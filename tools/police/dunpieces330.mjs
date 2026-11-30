// Dungeon pieces whole (R1 the user, 1 Dec: "assets that should be 2 or more cells but are just repeated. dungeons have the
// same issue of traps or lame designed rune doors ... further more obvious in the larger scale dungeons"). Every floor the
// dressing check samples (every kind, grades I, IV and VII, grand ones too) is searched for:
//   - a straight line of two or more of the same one-cell piece that has a whole form (bookcases, sarcophagi, the
//     ossuary's shelves, altars): it is to be laid as one piece (sim/dungeon.js bigPut, joinCases; view/dundress.js)
//   - a puzzle's barrier of 2 to 6 cells in a straight line drawn as copies of a one-cell door, not as one gate across
//     them (view/dungates.js); a fall of rock and the epic quests' own looks keep their own door, on purpose
//   - a seen trap drawn as the old one sprite, not as its mechanism (view/trapart.js)
//   - a piece turned wrong (the user, 1 Dec: "ensure the facing of the asset also makes sense"): a throne, altar, forge or
//     statue facing a wall or away from its room; a shelf or case whose back is not to its wall (the floor's own
//     cases may stand free as a library's stacks, their backs built, but never face a wall); a gate not facing the side
//     the party comes from; a dart head not on its passage's wall
// Left apart on purpose: urns, gold, candelabra, crates, coffins and bones (real separate things, side by side as they lie).
// canary(): two sarcophagi side by side and a barrier of three seal cells not taken as a gate must both be caught.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'dungeon pieces whole', AT = 'src/sim/dungeon.js';
export const WHOLE = new Set(['f_bookcase_l', 'f_bookcase_r', 'f_sarc', 'f_altar', 'm:boneshelf', 'm:sarcophagus']);
/* the lines among a floor's one-cell pieces (pure: each {t, x, y}) */
export function pieceFaults(items, name){ const out = [], at = new Map();
  for (const q of items) if (WHOLE.has(q.t)) at.set(q.x + ',' + q.y, q);
  for (const [dx, dy] of [[1, 0], [0, 1]]) for (const q of at.values()){ const same = e => e && e.t === q.t;
    if (same(at.get((q.x - dx) + ',' + (q.y - dy)))) continue; let n = 1; while (same(at.get((q.x + dx*n) + ',' + (q.y + dy*n)))) n++;
    if (n >= 2) out.push(F('error', NAME, `${name}: ${n} one-cell ${q.t} in a line from (${q.x}, ${q.y}) ${dx ? 'along x' : 'along y'}; lay it as one piece.`, AT)); }
  return out; }
/* a floor's barriers of 2 to 6 cells in a line that the gates did not take (pure but for the tiles' kind) */
export function gateFaults(d, took, name, T, GATE_LOOKS, EPIC){ const out = [];
  for (const p of d.puzzles || []){ const cells = (p.cells || []).filter(i => d.tiles[i] === T.SEAL); if (cells.length < 2 || cells.length > 6) continue;
    if (!GATE_LOOKS.includes(p.look) || EPIC.has(p.look) || (p.look === 'bars' && p.variant === 'rockfall')) continue;
    const xs = cells.map(i => i % d.W), ys = cells.map(i => (i / d.W) | 0); if (new Set(xs).size > 1 && new Set(ys).size > 1) continue;
    if (!took.has(p)) out.push(F('error', NAME, `${name}: a ${p.look} barrier of ${cells.length} cells at (${xs[0]}, ${ys[0]}) drawn as ${cells.length} doors, not one gate (view/dungates.js).`, 'src/view/dungates.js')); }
  return out; }
const FACE_IN = new Set(['altar2', 'dais3', 'dais4', 'greatforge', 'statueplinth']);
/* a piece's facing against the floor (pure but for the tiles): {type, v, x, y, w, h, rel 'room'|'wall'} */
export function faceFaults(d, pieces, name, C, T){ const out = [], DIRS = C.DIRS, at = (x, y) => x < 0 || y < 0 || x >= d.W || y >= d.H ? T.VOID : d.tiles[y*d.W + x];
  for (const q of pieces){ const f = C.frontOf(q.type, q.v); if (f == null) continue; const [dx, dy] = DIRS[f], w = q.w || 1, h = q.h || 1;
    const edge = (sx, sy) => { const L = []; if (sx) for (let j = 0; j < h; j++) L.push([sx > 0 ? q.x + w : q.x - 1, q.y + j]); else for (let i = 0; i < w; i++) L.push([q.x + i, sy > 0 ? q.y + h : q.y - 1]); return L; };
    const front = edge(dx, dy), back = edge(-dx, -dy), open = front.filter(([x, y]) => at(x, y) !== T.VOID).length;
    const where = `${q.type} at (${q.x}, ${q.y})`;
    if (!open) out.push(F('error', NAME, `${name}: the ${where} faces a wall.`, AT));
    else if (q.rel === 'wall' && !q.stack && back.some(([x, y]) => at(x, y) !== T.VOID)) out.push(F('error', NAME, `${name}: the ${where} stands with its back off the wall.`, 'src/view/dundress.js'));
    else if (q.rel === 'room' && q.rm){ const mx = q.x + w/2, my = q.y + h/2; if (dx*(q.rm.cx - mx) + dy*(q.rm.cy - my) < -.5) out.push(F('error', NAME, `${name}: the ${where} faces away from its room.`, AT)); } }
  return out; }
export async function world(){ const out = [], DS = await imp('tools/police/dundress209.mjs'), DG = await imp('src/sim/dungeon.js'), GT = await imp('src/view/dungates.js'), GA = await imp('src/view/gateart.js'), PZ = await imp('src/view/puzzleart.js'), TA = await imp('src/view/trapart.js');
  const S = await DS.sample(); let gates = 0, traps = 0, whole = 0, faced = 0;
  for (const {d, A, where, grade, grand} of S){ const name = `${where.set || where.kind} grade ${grade}${grand ? ' grand' : ''}`;
    const items = (d.props || []).filter(p => !p.part && !p.big).map(p => ({t: p.type, x: Math.floor(p.x), y: Math.floor(p.y)}))
      .concat((A.props || []).map(p => ({t: p.type, x: Math.floor(p.x), y: Math.floor(p.y)})), (A.models || []).filter(m => (m.w || 1) === 1 && (m.h || 1) === 1).map(m => ({t: 'm:' + m.type, x: m.x, y: m.y})));
    whole += (d.props || []).filter(p => p.big).length + (A.models || []).filter(m => (m.w || 1) > 1 || (m.h || 1) > 1).length;
    out.push(...pieceFaults(items, name));
    const C = await imp('src/world/catalogue.js'), roomAt = (x, y) => d.roomOf ? d.rooms[d.roomOf[y*d.W + x]] : null, pcs = [];
    for (const p of d.props || []){ const x = Math.floor(p.x), y = Math.floor(p.y);
      if (p.big && FACE_IN.has(p.big)) pcs.push({type: p.big, v: p.bv, x, y, w: p.bw, h: p.bh, rel: 'room', rm: roomAt(x, y)});
      else if (p.plinth && p.type === 'statue') pcs.push({type: 'statueplinth', v: C.faced(0, p.prot | 0), x, y, rel: 'room', rm: roomAt(x, y)});
      else if (/^(bookcase|boneshelf)\d$/.test(p.big || ''))pcs.push({type: p.big, v: p.bv, x, y, w: p.bw, h: p.bh, rel: 'wall', stack: true}); }      /* (the floor's own cases: by a wall or a library's free-standing stack, never facing a wall) */
    for (const m of A.models || []) if (/^(bookcase|boneshelf)\d$/.test(m.type)) pcs.push({type: m.type, v: m.v, x: m.x, y: m.y, w: m.w, h: m.h, rel: 'wall'});
    faced += pcs.length; out.push(...faceFaults(d, pcs, name, C, DG.T));
    for (const P of d.puzzles || []) if (GT.lineOf(d, P) && !P.at) out.push(F('error', NAME, `${name}: a ${P.look} gate with no side the party comes from to face.`, 'src/view/dungates.js'));
    for (const t of d.traps || []) if (TA.trapKind(t) === 'darts'){ const x = Math.floor(t.x), y = Math.floor(t.y), r = GT.trapRot(d, t), [dx, dy] = C.DIRS[(r + 1) & 3], walled = [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([a, b]) => d.tiles[(y + b)*d.W + x + a] === DG.T.VOID);
      if (walled && d.tiles[(y - dy)*d.W + x - dx] !== DG.T.VOID) out.push(F('error', NAME, `${name}: a dart trap at (${x}, ${y}) with its head off the wall.`, 'src/view/dungates.js')); }
    const took = new Set((d.puzzles || []).filter(p => GT.lineOf(d, p))); gates += took.size;      /* (the gates' own line: what view/dungates.js draws as one gate) */
    out.push(...gateFaults(d, took, name, DG.T, GA.GATE_LOOKS, PZ.EPIC_LOOKS));
    for (const t of d.traps || []){ traps++; if (!TA.TRAP_KINDS.includes(TA.trapKind(t))) out.push(F('error', NAME, `${name}: a seen trap not drawn as its mechanism (view/trapart.js).`, 'src/view/dungates.js')); } }
  out.push(F('info', NAME, `${S.length} floors searched; ${whole} pieces laid whole, ${gates} gates across their barriers, ${traps} traps as mechanisms, ${faced} pieces' facing checked.`, AT));
  return out; }
export async function canary(){ const DG = await imp('src/sim/dungeon.js'), GA = await imp('src/view/gateart.js'), PZ = await imp('src/view/puzzleart.js');
  const sarc = pieceFaults([{t: 'f_sarc', x: 4, y: 4}, {t: 'f_sarc', x: 5, y: 4}], 'a canary').length > 0, urns = pieceFaults([{t: 'f_urn', x: 4, y: 4}, {t: 'f_urn', x: 5, y: 4}], 'a canary').length === 0;
  const W = 10, tiles = new Uint8Array(W*W), cells = [43, 44, 45]; for (const i of cells) tiles[i] = DG.T.SEAL; const p = {look: 'seal', cells};
  const gate = gateFaults({W, tiles, puzzles: [p]}, new Set(), 'a canary', DG.T, GA.GATE_LOOKS, PZ.EPIC_LOOKS).length > 0 && gateFaults({W, tiles, puzzles: [p]}, new Set([p]), 'a canary', DG.T, GA.GATE_LOOKS, PZ.EPIC_LOOKS).length === 0;
  const C = await imp('src/world/catalogue.js'), W2 = 6, t2 = new Uint8Array(36).fill(DG.T.FLOOR); for (let i = 0; i < 6; i++){ t2[i] = DG.T.VOID; t2[30 + i] = DG.T.VOID; }
  const d2 = {W: W2, H: 6, tiles: t2}, toWall = faceFaults(d2, [{type: 'altar2', v: C.faced(0, 2), x: 2, y: 1, w: 2, h: 1, rel: 'room'}], 'a canary', C, DG.T).length > 0, toRoom = faceFaults(d2, [{type: 'altar2', v: C.faced(0, 0), x: 2, y: 1, w: 2, h: 1, rel: 'room'}], 'a canary', C, DG.T).length === 0;
  return sarc && urns && gate && toWall && toRoom; }
