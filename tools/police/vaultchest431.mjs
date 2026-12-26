/* The vault's chest back in its vault, the vault's gold unchanged (sim/dungeon.js VCHEST; the user, 23 Dec: "Same total
   gold"), over a floor of every lasting site, laid as version 5 and as version
   6, the chest's own (a floor that a later version lays anew, the large dungeons of 438, held to its one chest and the room beside it):
     - every vault that holds gold has one chest, a hero able to stand beside it (a tiny one with a gate on every side is
       bare, as it was);
     - it stands in for one of the vault's heaps of gold: a heap fewer, and nothing outside the vault moved;
     - what it pays is a heap's gold times VCHEST.share, and no piece of gear.
   The canary: a vault with its chest and both heaps must be caught. */
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
globalThis.Image = globalThis.Image || class { set src(v){} addEventListener(){} };
const inVault = (d, p) => d.roomOf[Math.floor(p.y)*d.W + Math.floor(p.x)] === d.vault;
const heaps = d => d.props.filter(p => p.search === 'gold' && inVault(d, p)).length, chests = d => d.props.filter(p => p.chest);
const rest = d => JSON.stringify([[...d.tiles], d.foes, d.props.filter(p => !inVault(d, p)).map(p => [p.type, p.x, p.y])]);
export function chestFaults(was, d, T){ const out = [], C = chests(d); if (d.vault < 0 || !heaps(was || d) && !C.length) return out;      // (a vault all gates, bare as it was: no gold to put in a chest)
  if (C.length !== 1 || !inVault(d, C[0])) return [`${C.length} chests, not one in the vault`];
  if (was && heaps(d) !== heaps(was) - 1) out.push(`${heaps(d)} heaps of gold beside the chest, where there were ${heaps(was)}`);
  if (was && rest(d) !== rest(was)) out.push('something outside the vault moved');
  const x = Math.floor(C[0].x), y = Math.floor(C[0].y), solid = new Set(d.props.filter(p => p.solid).map(p => Math.floor(p.y)*d.W + Math.floor(p.x)));
  if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => d.tiles[(y + b)*d.W + x + a] === T.FLOOR && !solid.has((y + b)*d.W + x + a))) out.push('no room to stand beside it');
  return out; }
export async function world(){ const out = [], D = await imp('src/sim/dungeon.js'), RL = await imp('src/sim/realm.js'), TR = await imp('src/sim/trip.js'), Z = await imp('src/sim/puzzles.js'), R = await imp('src/sim/run.js'); let n = 0;
  RL.SITES.filter(s => !s.dyn).forEach((s, i) => { const g = RL.GRADES[s.grade], lay = gen => D.generateFloor(431 + i, i % 3, {floors: g.floors, grade: s.grade, final: g.final, lts: [], sprawl: true, grand: TR.grandOf(s), big: 0, where: Z.placeWhere(s), gen});
    const d = lay(D.VCHEST.gen), now = lay(D.DUNGEON_GEN), moved = rest(now) !== rest(d); n += chests(d).length;
    if (moved && !TR.grandOf(s)) out.push(F('error', 'world', `${s.name}: its floor is laid anew, and it is no large dungeon.`, 'src/sim/dungeon.js'));
    for (const m of chestFaults(lay(5), d, D.T).concat(moved ? chestFaults(null, now, D.T) : [])) out.push(F('error', 'world', `${s.name}'s vault: ${m}.`, 'src/sim/dungeon.js')); });
  for (const grade of [1, 2, 3, 8]){ const run = {grade, floorIdx: 1, gs: 1, r: {int: (a, b) => b}}, heap = R.hoardOf(run, {}), paid = R.chestGold(run, {}, {heap: true}), sh = D.VCHEST.share(grade);
    if (!(sh > 0 && sh <= 1) || paid !== Math.round(heap*sh)) out.push(F('error', 'world', `At Grade ${grade} the chest pays ${paid} where a heap pays ${heap}: more than its share.`, 'src/sim/run.js')); }
  out.push(F('info', 'world', `${n} vaults with their chest, each in place of a heap of gold.`, 'src/sim/dungeon.js')); return out; }
export async function canary(){ const D = await imp('src/sim/dungeon.js'), o = {floors: 3, grade: 3, where: {kind: 'crypt', terrain: 'farm'}}, d = D.generateFloor(4120, 0, {...o, gen: D.DUNGEON_GEN}), was = D.generateFloor(4120, 0, {...o, gen: 5}), bad = {...d, props: d.props.concat(was.props.filter(p => p.search === 'gold' && inVault(was, p)).slice(0, 1))};
  return !chestFaults(was, d, D.T).length && chestFaults(was, bad, D.T).length > 0; }
