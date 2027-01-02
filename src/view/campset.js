/* What a night's camp inside a dungeon is made of, by the kind of place (24 Dec, the user: "dungeon camps look uninspired
   designed", "the bed rolls looks weird designed and placed"): what it lies round (a warden's brazier in a tomb, a bucket
   of coals stood up on bricks in the wet, a spirit stove among glow jars under the roots where nobody lights a fire, a pan
   raked out of the forge, a fire basket on a stone in the frost, a fire of what lies about in rough rock), what is under
   the beds, the mark such a place leaves on a camp, each hero's pack, boots and arms by their own bed, what the heroes do
   between pitching and sleep, and the loose litter kicked out of the way. The camp's spot, its beds, its watch and all the
   night brings are the sim's (sim/dungeoncamp.js), unchanged: read only, laid by view/dungeoncamp.js, and by
   view/grandcamp.js round it in a grand dungeon. No random numbers: hashes of the camp, so it is the same on any replay. */
import { faced, rotToward } from '../world/catalogue.js';
import { hashSeed } from '../sim/rng.js';
import { CLASSES } from '../sim/classes.js';

/* hearth: MODELS.cx_hearth's look (view/more/camp.js); z: its coals' height (px); fire: 2 an open fire, 1 coals with a lick
   of flame, 0 no flame; c: its light and r how far it reaches; fuel, pot: a woodpile and a pot beside it; mat: under the
   beds (view/propart.js bedroll: 0 a waxed sheet, 1 furs, 2 duckboards, 3 reeds and leaves, 4 straw); mark: MODELS.cx_campmark;
   tent: the grand camp's shelter and its cloth */
const COAL = {hearth: 0, z: 11, fire: 1, c: '255,164,88', r: 104, mat: 0, mark: 0, tent: ['tent', 3]};
export const CAMPS = {
  tomb: COAL,
  barrow: {...COAL, mat: 4, mark: 9, tent: ['leanto', 1]},
  gate: {...COAL, mark: 6},
  cloister: {...COAL, mark: 1, tent: ['tent', 2]},
  temple: {hearth: 1, z: 11, fire: 2, c: '255,190,110', r: 108, mat: 0, mark: 1, tent: ['tent', 0]},
  wet: {hearth: 2, z: 13, fire: 1, c: '255,150,78', r: 100, mat: 2, mark: 2, tent: ['cx_tarpline', 0]},
  roots: {hearth: 3, z: 5, fire: 0, c: '176,236,206', r: 100, mat: 3, mark: 3, tent: ['leanto', 2]},
  forge: {hearth: 4, z: 6, fire: 1, c: '255,132,62', r: 104, mat: 0, mark: 4, tent: ['tent', 1]},
  frost: {hearth: 5, z: 11, fire: 2, c: '255,176,96', r: 110, fuel: 1, mat: 1, mark: 5, tent: ['tent', 3]},
  fort: {hearth: 6, z: 5, fire: 2, c: '255,164,86', r: 112, fuel: 1, mat: 4, mark: 6, tent: ['tent', 3]},
  mine: {hearth: 7, z: 8, fire: 2, c: '255,158,80', r: 114, fuel: 1, pot: 1, mat: 4, mark: 7, tent: ['leanto', 3]},
  giant: {hearth: 8, z: 9, fire: 2, c: '255,164,84', r: 118, fuel: 1, mat: 1, mark: 8, tent: ['leanto', 1]},
  rock: {hearth: 9, z: 4, fire: 2, c: '255,160,80', r: 118, fuel: 1, pot: 1, mat: 0, mark: 9, tent: ['leanto', 0]},
  high: {hearth: 9, z: 4, fire: 2, c: '255,170,92', r: 118, fuel: 1, pot: 1, mat: 1, mark: 6, tent: ['leanto', 3]}
};
/* which camp a place gets: by its setting first, then its kind (sim/settings.js) */
const BY = {crypt: 'tomb', barrow: 'barrow', vault: 'gate', gate: 'gate', tower: 'cloister', abbey: 'cloister', temple: 'temple', sewer: 'wet', wreck: 'wet', seacave: 'wet', staithe: 'wet', undermere: 'wet', shiphowe: 'wet',
  feyhall: 'roots', canopy: 'roots', rootdeep: 'roots', weald: 'roots', forge: 'forge', karrow: 'forge', frost: 'frost', rimeice: 'frost', icecave: 'frost', icecity: 'frost', lightsring: 'high', fells: 'high', eyrie: 'high',
  fort: 'fort', banks: 'barrow', mine: 'mine', chalk: 'mine', saltern: 'mine', logworks: 'mine', quarry: 'mine', tenement: 'mine', giant: 'giant', cave: 'rock', den: 'rock', dig: 'rock', crater: 'rock'};
export function campKind(run, N){ const w = run.where || {}, k = w.kind || 'crypt', own = w.set && w.set !== 'crypt' && BY[w.set] || BY[k] || BY[w.set] || (N && N.style === 'wild' ? 'rock' : 'tomb'), wx = run.weather && run.weather.k;
  return wx === 'flood' && own !== 'temple' && own !== 'roots' ? 'wet' : own; }      /* (water on the floor: the coals and the beds up off it, wherever it is) */
export const campOf = (run, N) => CAMPS[campKind(run, N)];

/* litter anyone would kick out of the way before lying down: never what is searched, stood on or lit */
const LOOSE = /^f_(bones|skulls|shackles|urn(_s)?_broken|stool|bucket|web|rubble|shrooms|straw)|^ds_/;
const isLoose = p => LOOSE.test(p.type) && !p.solid && !p.search && !p.chest && !p.key && !p.light;
const LAY = new WeakMap(), SWEPT = new WeakMap();      /* (kept beside the run and its floor, never on them) */
const KIT = {knight: 0, paladin: 1, berserker: 2, ranger: 3, rogue: 4, mage: 5, warlock: 6, cleric: 7, bard: 8};
/* where the camp's own small pieces lie, worked out once a night: {kits: [{id, look, rot, x, y}], mark, side, cells} */
export function campLay(run, N){ const key = N.n + ':' + N.x + ',' + N.y + ':' + run.floorIdx, was = LAY.get(run); if (was && was.key === key) return was;
  const d = run.d, W = d.W, fx = Math.floor(N.x), fy = Math.floor(N.y), C = campOf(run, N), bad = new Set(), ring = (x, y, r) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) bad.add((y + b)*W + x + a); };
  ring(fx, fy, 1); for (const b of N.beds){ const [x, y] = b.cell; ring(x, y, 0); ring(x + b.dx, y + b.dy, 0); if (b.at) ring(Math.floor(b.at[0]), Math.floor(b.at[1]), 0); }
  for (const m of N.mouths || []) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) ring(m % W + a, ((m / W) | 0) + b, 0); for (const q of N.bar || []) ring(q.c, q.r, 0); if (N.watch) ring(Math.floor(N.watch[0]), Math.floor(N.watch[1]), 0);
  for (const t of d.traps || []) ring(Math.floor(t.x), Math.floor(t.y), 1); for (const p of d.puzzles || []) for (const c of p.cells || []) if (typeof c === 'number') ring(c % W, (c / W) | 0, 1);
  for (const p of d.props) if (p.type !== 'gone' && !isLoose(p)) bad.add(Math.floor(p.y)*W + Math.floor(p.x));
  const free = (x, y) => { const i = y*W + x; return x > 0 && y > 0 && x < W && y < d.H && d.tiles[i] === 1 && !d.block[i] && !(d.chasm && d.chasm[i]) && !(d.bridge && d.bridge[i]) && d.roomOf[i] === N.room && !bad.has(i); };
  const near = (x, y) => { let at = null, s0 = 9; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (free(x + a, y + b)){ const s = Math.hypot(a, b) + (a + b)*.1; if (s < Math.min(s0, 2.4)){ s0 = s; at = [x + a, y + b]; } } return at; };
  const stood = new Set(d.props.filter(p => p.type !== 'gone' && !isLoose(p)).map(p => Math.floor(p.y)*W + Math.floor(p.x))), side = [], by = (type, v, at) => { const q = at.find(([a, b]) => { const i = (fy + b)*W + fx + a; return d.tiles[i] === 1 && !d.block[i] && !stood.has(i); }); if (!q) return; stood.add((fy + q[1])*W + fx + q[0]); side.push({type, v, x: fx + q[0], y: fy + q[1]}); };      /* (by the hearth: its wood, the pot and the food, never in what already stands there) */
  if (C.fuel) by('firewood', 0, [[0, 1], [-1, 0], [1, 1], [0, -1]]); if (C.pot) by('cookpot', 0, [[1, 0], [-1, 0], [0, -1]]); by('sacks', (fx + fy) % 3, [[1, -1], [-1, -1], [1, 1], [-1, 1]]);
  const kits = [], who = run.heroes.filter(h => N.bedOf[h.id] != null);
  /* beside the pillow, else past it, else by the feet; the far side of the sleeper first, so nothing stands over a face */
  for (const h of who){ const b = N.beds[N.bedOf[h.id]], [x, y] = b.cell, hx = x + b.dx, hy = y + b.dy, px = b.dy ? 1 : 0, py = b.dx ? 1 : 0;
    const at = [[hx - px, hy - py], [hx + px, hy + py], [hx + b.dx, hy + b.dy], [x - px, y - py], [x + px, y + py]].find(q => free(q[0], q[1])) || near(hx, hy); if (!at) continue;
    bad.add(at[1]*W + at[0]); const look = KIT[h.cls] != null ? KIT[h.cls] : h.cls && CLASSES[h.cls] ? 8 : 0;
    kits.push({id: h.id, look, rot: rotToward('cx_campkit', look, b.cx - at[0] - .5, b.cy - at[1] - .5, [0, 1, 2, 3]), x: at[0], y: at[1]}); }
  let mark = null, best = -1; for (let y = fy - 5; y <= fy + 5; y++) for (let x = fx - 5; x <= fx + 5; x++){ const dd = Math.hypot(x - fx, y - fy); if (dd < 2.2 || dd > 5 || !free(x, y)) continue;      /* (at the edge of the light, its back to a wall where there is one, on the far side of the fire) */
    const wall = [[-1, 0], [0, -1]].some(([a, b]) => d.tiles[(y + b)*W + x + a] !== 1), s = (wall ? 4 : 0) - Math.abs(dd - 3.2) - (x + y - fx - fy)*.25 + (hashSeed('campmark', key, x, y) % 100)/200; if (!mark || s > best){ best = s; mark = {x, y}; } }
  if (mark) mark.v = faced(C.mark, rotToward('cx_campmark', C.mark, N.x - mark.x - .5, N.y - mark.y - .5, [0, 1, 2, 3]));
  const cells = new Set([...kits, ...(mark ? [mark] : [])].map(q => q.y*W + q.x)), L = {key, C, kits, mark, side, cells}; LAY.set(run, L); return L; }
/* the floor's loose litter among the beds, cleared as they pitch and gone from then on: true for a prop no longer drawn */
export function swept(run, p){ const d = run.d, N = run.busy && run.busy.kind === 'night' ? run.busy : null; let S = SWEPT.get(d);
  if (N && N.phase !== 'go' && !(N.phase === 'pitch' && N.pt < 3) && !(S && S.n === N.n)){ if (!S) SWEPT.set(d, S = {gone: new Set(), floor: new Set()}); S.n = N.n;
    const at = [[N.x, N.y], ...N.beds.map(b => [b.cx, b.cy]), ...campLay(run, N).kits.map(q => [q.x + .5, q.y + .5])]; for (const q of d.props) if (isLoose(q) && at.some(([x, y]) => Math.hypot(q.x - x, q.y - y) < 2.2)) S.gone.add(Math.floor(q.y)*d.W + Math.floor(q.x));
    for (let y = Math.floor(N.y) - 6; y <= N.y + 6; y++) for (let x = Math.floor(N.x) - 6; x <= N.x + 6; x++) if (at.some(([a, b]) => Math.hypot(x + .5 - a, y + .5 - b) < 1.6)) S.floor.add(y*d.W + x); }
  return !!S && isLoose(p) && S.gone.has(Math.floor(p.y)*d.W + Math.floor(p.x)); }
/* the floor there scrubbed too: no blood, bones or rubble painted under a bed (view/dundress.js decalsOf); sweptN is what
   the floor was last swept as, so a painted piece of it is painted again (view/world.js) */
const MESS = /^d_(stain|bones|rubble|straw|papers|leaves|dirt)/;
export const sweptN = run => { const S = run.d && SWEPT.get(run.d); return S ? S.n : 0; };
export const scrubbed = (d, list) => { const S = SWEPT.get(d); return S ? list.filter(c => !(MESS.test(c.type) && S.floor.has(c.r*d.W + c.c))) : list; };
/* the same for the 3D piece drawn in a prop's place (src/main.js) */
export const sweptAt = (run, q) => { const S = SWEPT.get(run.d); return !!S && S.gone.has(q.y*run.d.W + q.x); };

/* what each does of an evening and a morning, by their own bed: the one nearest the pot cooks, the rest see to their beds,
   then eat, talk, mend and warm their hands, turn and turn about; the watch is never a statue. {work, face} or null (the
   sim's own pose), for a hero stood still in the camp; faces the hearth but where the work is the bed's */
const EVENING = ['eatsit', 'talksit', 'mend', 'warm', 'sipsit', 'talksit', 'warm'], MORNING = ['sack', 'rummage', 'lift', 'sipsit', 'brush'], WATCH = ['shift', 'look', 'look', 'leanon', 'shift', 'warm'];
export function campPose(run, e, now){ const N = run.busy; if (!N || N.kind !== 'night' || N.inFight || e.npc || e.downed || e.asleep || N.bedOf[e.id] == null) return null; const to = (N.x - e.x) - (N.y - e.y) >= 0 ? 1 : -1;      /* (turned to the hearth) */
  if (N.phase === 'sleep'){ if (e.id !== N.sentry || Math.hypot(e.x - N.watch[0], e.y - N.watch[1]) > .5) return null; const w = WATCH[hashSeed('campwatch', N.n, e.id, Math.floor(now/6)) % WATCH.length]; return {work: w, face: w === 'warm' ? to : 0}; }
  if (N.phase !== 'pitch' && N.phase !== 'strike' || !(e.anim && e.anim.work)) return null;
  const st = run.heroes.filter(h => !h.downed && N.bedOf[h.id] != null), i = st.indexOf(e), cook = (N.n + run.floorIdx) % st.length, fire = to, t = N.pt;
  if (N.phase === 'strike') return t > 8.5 ? {work: 'sack', face: 0} : i === cook && t < 6 ? {work: 'stir', face: fire} : {work: MORNING[(i + Math.floor((t + i*1.3)/3.4)) % MORNING.length], face: 0};
  if (!N.lit) return i === cook ? {work: 'light', face: fire} : null;      /* (the hearth being lit, the beds unrolled) */
  return {work: i === cook ? (t < 10 ? 'stir' : 'eatsit') : EVENING[(i*2 + N.n + Math.floor((t + i)/4.5)) % EVENING.length], face: fire}; }
