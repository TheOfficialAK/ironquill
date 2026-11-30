/* The north's short-lived dungeons (M6.10b; the user, 30 Nov: "plus northern short-lived dungeons ... appearing as the
   south's do"). Once the north is open (rank C), now and then a lair, a cave, a ruin or a broken barrow opens by one of
   the north's places or ways, bred by its country's own families and named in its own tongue, and gone once cleared or
   its days are run, as the south's are (sim/changes.js openSite). Four at most at once, counted apart from the south's
   seven (so the north never crowds the south's out), on a stream of its own and with ids of its own. */
import { rng, hashSeed } from './rng.js';
import { NODES, SITES } from './realm.js';
import { PLACES, NORTH_PLACES } from './world.js';
import { waterAt } from '../world/crossings.js';

export const NTR = {chance: .22, ring: [60, 150]};
/* by country: the families it breeds (commonest first), its ground for the floor, and its names */
const COUNTRY = {
  fells: {fams: [['storm', 3], ['crag', 2], ['moon', 1]], terrain: 'peaks', lair: ['The Eyrie Scrape', 'The Crag Den', 'The Wind Hole', 'The Feather Ledge'], old: ['Hornfell', 'Kettle Edge', 'Saddleback', 'Eyrie Knoll', 'Slate Gill']},
  rimefields: {fams: [['gaunt', 3], ['rimeborn', 2], ['aurora', 1]], terrain: 'peaks', lair: ['The Rime Hollow', 'The Breathless Drift', 'The Frost Sink', 'The White Lair'], old: ['Merefrost', 'Wolfskin Flat', 'the Long White', 'Sledgeway', 'Coldmoor']},
  deepweald: {fams: [['beetle', 3], ['moon', 2], ['blight', 1]], terrain: 'wood', lair: ['The Bark Warren', 'The Shell Hollow', 'The Wolf Bower', 'The Root Nest'], old: ['Greyhedge', 'Old Leafhame', 'the Moss Halls', 'Honeyhallow Wood', 'Bole End']},
  shatter: {fams: [['shard', 3], ['aurora', 1], ['construct', 1]], terrain: 'ash', lair: ['The Glass Nest', 'The Splinter Pit', 'The Shard Hollow', 'The Red Grit Den'], old: ['Starfall Edge', 'Glassmere', 'the Claims', 'Red Slope', 'Watcher\'s Rise']},
  hoarfast: {fams: [['gaunt', 2], ['moon', 2], ['rimeborn', 1]], terrain: 'peaks', lair: ['The Hungry Drift', 'The Pack\'s Den', 'The Jarl\'s Hole', 'The Cold Hearth'], old: ['Frostwold', 'Steinholt', 'Houndsgarth', 'the Ice Road', 'Old Hoar']},
  skerry: {fams: [['finfolk', 3], ['drowned', 2], ['lurker', 1]], terrain: 'hills', lair: ['The Seal Hole', 'The Weed Cave', 'The Skua Rocks', 'The Kelp Den'], old: ['Whalesend', 'Selsound', 'the Outer Skerry', 'Gull Holm', 'Skerryholm']}};
const KINDS = [['lair', 3], ['cave', 2], ['crypt', 2], ['ruin', 1]];
const NAMES = {cave: ['The {o} Cave', 'The {o} Swallow-hole', 'The {o} Ice-cave'], crypt: ['The Broken Howe of {o}', 'The Old Cairn of {o}', 'The Opened Barrow of {o}'], ruin: ['The Fallen Hall of {o}', 'The Buried Steading of {o}', 'The Old Watch of {o}']};
/* a spot in a ring round a northern place, dry and clear of places and sites */
function spotAt(r, P){ const [nx, ny] = NODES[P.node] || [];
  if (nx == null) return null;
  for (let k = 0; k < 30; k++){ const a = r()*Math.PI*2, d = NTR.ring[0] + r()*(NTR.ring[1] - NTR.ring[0]), x = Math.round(nx + Math.cos(a)*d), y = Math.round(ny + Math.sin(a)*d*.8);
    let wet = !!waterAt(x, y); for (let q = 0; q < 8 && !wet; q++) wet = !!waterAt(x + Math.cos(q*.785)*16, y + Math.sin(q*.785)*16); if (wet) continue;
    if (PLACES.some(p => { const at = p.x != null ? [p.x, p.y] : NODES[p.node]; return at && Math.hypot(at[0] - x, at[1] - y) < 50; })) continue;
    if (SITES.some(s => !s.gone && Math.hypot(s.x - x, s.y - y) < 46)) continue;
    return [x, y, P.node]; }
  return null; }
/* the day's chance of one: from sim/changes.js worldDay, only with the north open; api.openSite is changes.js's */
export function northTransientDay(g, day, open, api){
  if (!open || !g.realm) return null; const r = rng(hashSeed('northdyn', g.realm.seed >>> 0, day));
  if (r() >= NTR.chance) return null;
  const P = r.pick(NORTH_PLACES.filter(p => COUNTRY[p.region] && NODES[p.node])); if (!P) return null;
  const C = COUNTRY[P.region], at = spotAt(r, P); if (!at) return null;
  const kind = r.weighted(KINDS), family = kind === 'ruin' ? undefined : r.weighted(C.fams);
  return api.openSite(g, kind, {r, at, north: true, id: `ndyn${(g.realm.seed >>> 0).toString(36)}_${kind}${day}`,      /* (an id of its own, never the shared counter the south's are named and seeded by) */
    terrain: C.terrain, family,
    name: (r2, s) => kind === 'lair' ? r2.pick(C.lair) : r2.pick(NAMES[kind]).replace('{o}', r2.pick(C.old)).replace(/^The the /, 'The ').replace(/ of the the /, ' of the '),
    cause: `Word comes down from ${P.name}:`}); }
