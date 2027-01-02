// two parties, two ways (the legendary dungeons' first new rule; src/sim/split.js, the floor src/sim/vast.js kind 'split').
//   the floor   laid each of its eight ways round: with the doors shut every room of a side and its winch is walked to from
//               the landing and the landing above is not; with them open all of it is
//   the run     they part, each has its own people and foes, both winches turn, they meet beyond the doors with everybody
//               there, nobody is lost or counted twice, and the same seed plays the same
//   one party   the same floor with nobody beside the Company has no shut door
// Its canary (canary()): a winch walled off, a door that stands open, a hero lost in the parting.
import { F, ROOT } from './lib.mjs';
const A = 'two parties, two ways', imp = p => import(ROOT + '/' + p);
const CLS = ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'rogue'], CL2 = ['knight', 'ranger', 'mage', 'berserker', 'cleric', 'warlock'];
export function judge(o){ const out = [], n = o.id;
  if (o.cut) out.push(`${n}: ${o.cut} rooms of a party's own way cannot be reached with the doors shut.`);
  if (o.winch) out.push(`${n}: ${o.winch} of the winches cannot be reached.`);
  if (o.leak) out.push(`${n}: the landing above is reached with the doors shut.`);
  if (o.shut) out.push(`${n}: ${o.shut} rooms cannot be reached with the doors open.`);
  if (o.heroes != null && o.heroes !== o.came) out.push(`${n}: ${o.came} went in and ${o.heroes} are counted.`);
  if (o.parted === false) out.push(`${n}: the two parties never parted.`);
  if (o.met === false) out.push(`${n}: the two parties never met again (${o.at}).`);
  if (o.same === false) out.push(`${n}: the same seed plays another way.`);
  if (o.alone) out.push(`${n}: one party alone finds its doors shut.`);
  return out; }
export function walk(d, from, shut){ const seen = new Uint8Array(d.W*d.H), q = [Math.floor(from[1])*d.W + Math.floor(from[0])]; seen[q[0]] = 1;
  while (q.length){ const i = q.pop(); for (const j of [i - 1, i + 1, i - d.W, i + d.W]) if (!seen[j] && d.tiles[j] && d.tiles[j] !== 4 && !(d.block && d.block[j]) && !(shut && d.split.doors.includes(j))){ seen[j] = 1; q.push(j); } }
  return seen; }
async function runs(){ const { newRun, step } = await imp('src/sim/run.js'), { SITES } = await imp('src/sim/realm.js'), { realOpts } = await imp('tools/realopts.mjs'), { ROLEBODY } = await imp('src/sim/monsters.js'), s = SITES.find(q => q.id === 'levygate'), R = ['brute', 'skirmisher', 'archer', 'caster', 'healer', 'summoner'];
  const mk = (i, two = true) => { const seed = i*7919 + 8, o = realOpts(s, seed, i); o.monsters.list = o.monsters.list.map((m, k) => Object.assign({}, m, {fam: 'kept', role: R[k % 6], look: ROLEBODY.kept[R[k % 6]][0], head: k % 4})); o.where = Object.assign({}, o.where, {set: 'tenement', kind: 'tenement', vast: 'split', id: 'crucible'});
    return newRun(Object.assign(o, {seed, party: ['A', 'B', 'C', 'D', 'E', 'F'].map((name, k) => ({name, cls: CLS[k], lv: 99})), from: (o.floors || 3) >> 1, allies: two ? [{id: 'x', name: 'The Others', joint: true, heroes: ['G', 'H', 'I', 'J', 'K', 'L'].map((name, k) => ({name, cls: CL2[k], lv: 99}))}] : null})); };
  return {mk, step}; }
export function floorOf(d, id){ const X = d.split, o = {id, cut: 0, winch: 0, shut: 0}, S = walk(d, X.part, true), O = walk(d, X.part, false), at = (s, p) => s[Math.floor(p[1])*d.W + Math.floor(p[0])];
  for (const s of [1, 2]){ for (const r of X.rooms[s]) if (!at(S, [d.rooms[r].gx, d.rooms[r].gy])) o.cut++; if (!at(S, X.stand[s])) o.winch++; }
  if (at(S, X.meet)) o.leak = true; for (const rm of d.rooms) if (rm.type !== 'vault' && rm.vast && !at(O, [rm.gx || rm.cx, rm.gy || rm.cy])) o.shut++; return o; }
export async function data(){ const { mk } = await runs(), out = [], seen = new Set();
  for (let i = 1; i < 24 && seen.size < 4; i++){ const r = mk(i), d = r.d, k = d.split.stand[1].map(q => q > 40 ? 1 : 0).join() + (d.W > d.H); if (seen.has(k)) continue; seen.add(k); out.push(...judge(floorOf(d, `seed ${i}`))); }
  const one = mk(1, false); if (one.sp || one.d.split.doors.some(i => one.d.tiles[i] === 5)) out.push(...judge({id: 'one party', alone: true}));
  return out.map(t => F('error', A, t)); }
const mark = r => r.heroes.concat(r.foes.filter(f => f.alive)).map(h => `${h.x.toFixed(3)},${h.y.toFixed(3)},${Math.round(h.hp)}`).join('|');
export async function live(){ const { mk, step } = await runs(), out = [], a = mk(2), b = mk(2); for (let i = 0; i < 1000; i++){ step(a); step(b); } const o = {id: 'two parties through it', same: mark(a) === mark(b), came: 12, parted: !!a.split, met: false};
  /* (their foes thinned to one in four from here: it is the ways, the winches and the meeting that are looked at) */
  const thin = L => L.filter((f, i) => i % 4 === 0); for (const p of a.split ? a.split.parts : [a]) p.foes = thin(p.foes);
  while (!a.result && a.t < 1600 && !o.met){ step(a); if (!a.sp && !a.split && a.state === 'run') o.met = a.d.split.up[1] > 0 && a.d.split.up[2] > 0; }
  o.heroes = new Set(a.heroes.map(h => h.id)).size; o.at = a.split ? a.split.parts.map(p => p.goal ? p.goal.why : 'no goal').join(' and ') : a.state; out.push(...judge(o)); return out.map(t => F('error', A, t)); }
export async function canary(){ const { mk } = await runs(), d = mk(1).d, X = d.split, [x, y] = X.stand[1].map(Math.floor); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) d.block[(y + b)*d.W + x + a] = 1;      /* (a winch walled off) */
  const bad = judge(floorOf(d, 'x')).length, open = judge({id: 'x', leak: true, came: 12, heroes: 11, met: false, at: ''}).length; return bad >= 1 && open === 3; }
