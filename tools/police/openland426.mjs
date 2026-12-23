/* The open country's own grounds (view/openland.js, world growth batch 2). Every kind of country a road, a hunt or a camp
   can cross is laid out as the game lays it and painted:
     - each has its own ground, and it shows (a good part of the picture differs from the plain ground);
     - nothing of it runs along the cells' straight lines (the step in light across the cells' borders is no greater than
       across lines between them), and it runs on past the map's edge with no seam (groundedge.mjs);
     - painting never touches the sim's map, and is the same each time;
     - towns, the hall's grounds, dungeons, the war field, the lists and the ships' decks keep their own.
   The canary: ground tiled cell by cell must be caught. */
import { F } from './lib.mjs';
import { painted, seams } from './groundedge.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
globalThis.Image = globalThis.Image || class { set src(v){} addEventListener(){} };
const FILE = 'src/view/openland.js';
const LANDS = {farm: ['road', 'heartland', 'farm'], wood: ['road', 'heartland', 'wood'], weald: ['road', 'deepweald', 'wood'], fen: ['road', 'gloamfen', 'marsh'], hills: ['bf_ravine', 'heartland', 'hills'], frost: ['bf_lake', 'frostspine', 'peaks'], ash: ['road', 'cinder', 'ash'], shatter: ['bf_crater', 'shatter', 'ash'], burnt: ['bf_burnt', 'heartland', 'farm']};
const CAMP = {loc: 'coast', country: 'wood', dens: .1, month: 4, season: 'summer', water: true, snow: 0, kit: {}, tents: 2};
/* how much more the light steps across the cells' own borders than half way between them */
export function gridded(at, W, H){ const s = [0, 0], n = [0, 0]; for (let r = 3; r < H - 3; r += 2) for (let c = 3.3; c < W - 3; c += .37) for (const k of [0, 1]) for (const o of [.05, .12]){ const y = r + k*.5, a = at(c, y - o), b = at(c, y + o); if (a < 0 || b < 0) continue; s[k] += Math.abs(a - b); n[k]++; }
  return s[0]/n[0]/Math.max(.5, s[1]/n[1]); }
const lay = (S, m, region, terrain, camp) => S.buildArea(7, m, {region, terrain, camp});

export async function world(){ const out = [], bad = (m, f = FILE) => out.push(F('error', 'world', m, f)), O = await imp(FILE), G = await imp('src/view/ground.js'), S = await imp('src/sim/scene.js'); let worst = 0;
  const all = Object.entries(LANDS).map(([k, a]) => [k, lay(S, ...a)]).concat([['coast', lay(S, 'bivouac', 'heartland', 'farm', CAMP)]]);
  for (const [k, d] of all){ const l = O.landOf(d); if (l !== k){ bad(`The ${k} country is laid as ${l || 'plain ground'}.`); continue; }
    const was = JSON.stringify([[...d.fk], [...d.tiles], d.props && d.props.length]), at = painted(G, d), g = gridded(at, d.W, d.H); worst = Math.max(worst, g);
    if (g > 1.3) bad(`The ${k} country's ground runs along its cells' straight lines (${g.toFixed(2)} times the step between them).`);
    for (const s of seams(at, d.W, d.H)) if (s.bad) bad(`The ${k} country's ground shows its map's edge (side ${s.side}: ${s.here.toFixed(1)} against ${s.like.toFixed(1)}).`);
    if (JSON.stringify([[...d.fk], [...d.tiles], d.props && d.props.length]) !== was) bad(`Painting the ${k} country changed the sim's map.`);
    const a = LANDS[k] || ['bivouac', 'heartland', 'farm', CAMP], again = painted(G, lay(S, ...a)); O.OPENLAND.on = false; const plain = painted(G, lay(S, ...a)); let n = 0, own = 0, other = 0;
    for (let r = 2; r < Math.min(24, d.H - 2); r += 1.13) for (let c = 2; c < Math.min(48, d.W - 2); c += .41){ const x = at(c, r); O.OPENLAND.on = true; if (again(c, r) !== x) other++; O.OPENLAND.on = false; if (plain(c, r) !== x) own++; n++; } O.OPENLAND.on = true;
    if (other) bad(`The ${k} country's ground is painted differently the second time.`); if (own < n*.08) bad(`The ${k} country's own ground hardly shows (${Math.round(own/n*100)}% of it).`); }
  const { buildHall } = await imp('src/sim/hallgrid.js'), { newGuild } = await imp('src/sim/guild.js'), hall = (buildHall(newGuild()) || {}).d;
  for (const [n, d] of [['the hall\'s grounds', hall], ['the lists', lay(S, 'lists', 'heartland', 'farm')], ['a dungeon', {kind: 'dungeon', under: true, W: 1, H: 1}], ['the war field', {kind: 'scene', wear: [], map: 'field'}], ['a town', {kind: 'city'}]]) if (d && O.landOf(d)) bad(`${n} is laid as open country.`);
  out.push(F('info', 'world', `${all.length} countries' own grounds painted; the straightest ${worst.toFixed(2)} times the step between its cells' lines.`, FILE)); return out; }

export async function canary(){ const f = (c, r) => 100 + ((c*7.3 + r*3.1) % 1)*4; return gridded((c, r) => f(c, r) + (Math.floor(r)*7 % 5)*9, 30, 30) > 1.3 && gridded(f, 30, 30) < 1.3; }
