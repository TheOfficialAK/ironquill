/* A dungeon's gates and traps as they stand this frame (R1-C, R1-D), view only: read from the run, never changing it.
   A puzzle's barrier on a straight line of 2 to 6 cells is one gate across them (view/gateart.js), its stages lit as the
   heroes work it (the puzzle's own busy: a sequence by the devices done, else the work's share of its time), its opening
   played once its cells clear, a little debris thrown at its jambs, its frame left standing as an archway. A one-cell
   barrier, a fall of rock and the epic quests' own keep view/puzzleart.js's door. Each seen trap as its mechanism
   (view/trapart.js), armed or going off by the sim's own countdown. Returned as the dungeon's buildings (src/main.js). */
import { T } from '../sim/dungeon.js';
import { faced } from '../world/catalogue.js';
import { art } from './propart.js';
import { gateLook, gateStyle, GATE_LOOKS, GATE_STAGES, GATE_FRAMES } from './gateart.js';
import { EPIC_LOOKS } from './puzzleart.js';
import { trapKind, trapFrame } from './trapart.js';
import { GATE_STYLES } from './gateart.js';
export const GATE_OPEN = {secs: 1.2, debris: 6};
const GATE_IDS = {2: 'gate2', 3: 'gate3', 4: 'gate4', 5: 'gate5', 6: 'gate6'}, TRAP_IDS = {spikes: 'trapspikes', blade: 'trapblade', darts: 'trapdarts'};
const LINE = new WeakMap(), OPENED = new WeakMap();
/* a puzzle's gate line, worked out once from its barrier cells while they stand shut: {x0, y0, n, along} or null */
export function lineOf(d, p){ if (LINE.has(p)) return LINE.get(p); let L = null;
  const cells = (p.cells || []).filter(i => d.tiles[i] === T.SEAL);
  if (cells.length >= 2 && cells.length <= 6 && GATE_LOOKS.includes(p.look) && !EPIC_LOOKS.has(p.look) && !(p.look === 'bars' && p.variant === 'rockfall')){
    const xs = cells.map(i => i % d.W), ys = cells.map(i => (i / d.W) | 0), along = new Set(ys).size === 1 ? 'x' : new Set(xs).size === 1 ? 'y' : null;
    const x0 = Math.min(...xs), y0 = Math.min(...ys), n = cells.length;
    if (along && (along === 'x' ? Math.max(...xs) - x0 : Math.max(...ys) - y0) === n - 1) L = {x0, y0, n, along, cells}; }
  if (L || cells.length) LINE.set(p, L); return L; }
/* the gate's turn: its face (gate2 to gate6 are built facing +y, world/catalogue.js FRONT) towards the side the party comes
   from, the puzzle's own approach cell (sim/sprawl.js p.at) */
export function gateRot(p, L){ const a = p.at || [L.x0 + .5, L.y0 + 1.5]; return L.along === 'x' ? (a[1] >= L.y0 + .5 ? 0 : 2) : (a[0] >= L.x0 + .5 ? 1 : 3); }
/* a trap's turn: the darts' head (built shooting +x) set against a wall of its passage and shooting across it; the others
   turned along the passage */
export function trapRot(d, tr){ const x = Math.floor(tr.x), y = Math.floor(tr.y), wall = (dx, dy) => d.tiles[(y + dy)*d.W + x + dx] === T.VOID;
  const want = wall(0, -1) ? 0 : wall(0, 1) ? 2 : wall(-1, 0) ? 1 : wall(1, 0) ? 3 : 1; return (want + 3) & 3; }
/* the stages lit (0 to 4) while the heroes work it */
function litOf(run, p){ const b = run.busy; if (!b || b.kind !== 'puzzle' || b.p !== p) return 0;
  if (b.ph === 'after') return b.ok ? GATE_STAGES : 1;
  const devs = (p.devs || []).length, work = b.ph === 'work' && b.dur ? Math.min(1, b.t/b.dur) : 0;
  const f = devs > 1 ? (b.dev + work)/devs : work; return Math.min(GATE_STAGES, Math.floor(f*GATE_STAGES + .001)); }
/* the gates (and the puzzles they stand for, so view/world.js leaves their old doors out) */
export function gateBuildings(run, now, fx){ const d = run && run.d, out = [], took = new Set(); if (!d || !(d.puzzles || d.split) || !run.explored) return {out, took};
  const style = GATE_STYLES.indexOf(gateStyle(run.where)), look0 = st => st < 0 ? 0 : st;
  for (const p of (d.puzzles || []).concat(d.split ? d.split.gates : [])){ const L = lineOf(d, p); if (!L) continue; took.add(p);
    if (!L.cells.some(i => run.explored[i])) continue;
    const shut = L.cells.some(i => d.tiles[i] === T.SEAL);
    let frame = 0, lit = shut ? litOf(run, p) : GATE_STAGES;
    if (!shut){ if (!OPENED.has(p)){ OPENED.set(p, now); if (fx) for (const end of [0, L.n - 1]) for (let k = 0; k < GATE_OPEN.debris/2; k++){ const parts = []; for (let i = 0; i < 6; i++) parts.push([(Math.random() - .5)*1.6, -Math.random()*.7, Math.random()]);
          fx.push({k: 'dust', x: (L.along === 'x' ? L.x0 + end : L.x0) + .5, y: (L.along === 'x' ? L.y0 : L.y0 + end) + .5, t: -k*.15, life: 1.1, parts}); } }      // debris thrown at its jambs
      frame = Math.min(GATE_FRAMES, Math.floor((now - OPENED.get(p))/GATE_OPEN.secs*GATE_FRAMES)); }
    const rot = gateRot(p, L), v = faced(gateLook(p.look, GATE_STYLES[look0(style)]), rot);
    const id = GATE_IDS[L.n]; out.push({x: L.x0, y: L.y0, B: art(id, v, null, null, frame*8 + lit), a: 1, birds: 0}); }
  return {out, took}; }
/* the seen traps, each its mechanism, armed or going off */
export function trapBuildings(run){ const d = run && run.d, out = []; if (!d || !d.traps) return out;
  const st = Math.max(0, GATE_STYLES.indexOf(gateStyle(run.where)));
  for (const tr of d.traps) if (tr.seen) out.push({x: Math.floor(tr.x), y: Math.floor(tr.y), B: art(TRAP_IDS[trapKind(tr)], faced(st, trapRot(d, tr)), null, null, trapFrame(tr)), a: 1, birds: 0});
  return out; }
