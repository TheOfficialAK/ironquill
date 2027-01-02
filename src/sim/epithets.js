/* Known by name (iq-m5-047; the spec docs/m5-places-spec.md `local-epithets`, signed off 30 Oct): a hero who does enough
   in one place earns a local name there: Brann the Eel-Catcher in Reedmarsh, Brynja the Saltmere Lantern, Wren of the Long
   Hunt. The townsfolk greet them by it (view/citymap.js), the bards and the skald use it (sim/life.js {known}), and it
   sits on the hero page. A local title is only an upside and only local: a little lift to the hero's spirits whenever
   the Company comes to a place of that region, and a little help on the dice there (a lucky turn a touch likelier in the
   life engine's outcomes); and renown once, when the town gives it. Scars are traits with an upside and a downside;
   these are neither traits nor scars.
   How it is earned: each thing a hero does of the place's own (sim/places.js OWN) that goes well counts; a lucky turn
   counts twice. Once a hero has done enough there and the town counts the guild among its Friends, the town names them
   by what they did most. Once per hero per place, never two heroes with the same name in one town.
   State: g.life.epi {hero: {place: {n, acts: {act: n}}}}; the names on the heroes (h.epithets [{place, form, act, day}]).
   Pure data and small sums; the life engine counts and grants. Seeded and deterministic. */
import { NEW_SIGS } from './newplaces.js';
import { hashSeed } from './rng.js';
import { placeById, REGIONS } from './world.js';
import { dayNo, gradeOfLevel } from './realm.js';

export const EPI_TUNE = {need: 9, step: 2, renown: 1, luck: 1.15, mood: .03};
/* the forms by what was done most there: 'the X' (Brann the Eel-Catcher), 'of the X' (Wren of the Long Hunt), or a byname
   that follows the name as it is (Odrin Long-Legs) */
const BY_ACT = {
  gullrock: ['Seal-Friend', 'of Gull Rock'],      // (a day's sail to Gull Rock, iq-m5-189)
  eelrun: ['the Eel-Catcher', 'Lantern of the Weirs'], weirs: ['the Weir-Hand', 'Eel-Bitten'], stiltraces: ['Long-Legs', 'the Stilt-Walker'], boat: ['the Boatman', 'Oar-Hand'], fishing: ['the Angler', 'Net-Hand'],
  nightmarket: ['the Night Haggler', 'Ice-Hands'], docks: ['Dock-Hand', 'the Quay-Walker'], launch: ['Ship-Friend', 'the Shipwright\'s Friend'], smugglers: ['the Moonless', 'of the Night Shore'], tattoo: ['Quill-Arm'],
  talltales: ['the Teller', 'Silver-Tongue'], yarns: ['the Yarn-Spinner'], quay: ['Barge-Hand', 'of the Quay'], regatta: ['the Oar', 'of the Regatta'],
  notables: ['the Parlour Sage', 'of the Parlour'], mill: ['the Miller\'s Friend', 'Sack-Bearer'], barrowwatch: ['the Barrow-Warden', 'of the Lantern'],
  coaching: ['of the Coaching Inn', 'the Ostler\'s Friend'], stables: ['the Groom'], colt: ['Colt-Tamer', 'the Horse-Gentler'],
  reedcut: ['the Reed-Cutter', 'Fen-Friend'], eelpots: ['Pot-Setter'], wisps: ['Wisp-Walker', 'the Fen-Light'],
  charcoal: ['Soot-Brow', 'Coal-Eyes'], carters: ['the Carter\'s Friend'], clamp: ['Coal-Eyes', 'the Clamp-Minder'],
  passwatch: ['of the Pass', 'the Pass-Rider'], hunt: ['the Huntsman', 'Stag-Bringer'], flock: ['the Goatherd', 'Scree-Foot'],
  nets: ['Net-Mender', 'of the Cove'], lifeboat: ['of the Lifeboat', 'Storm-Rower'],
  study: ['the Scholar of the Stacks', 'Ink-Fingers'], lore: ['the Rememberer'], noble: ['the Courtier'], gardens: ['of the Roses'], feast: ['the Feaster'], tourney: ['the Lance'], duel: ['the Duellist'], arena: ['the Crowd\'s Own'], lists: ['the Challenger', 'of the Lists'], crowning: ['of the Laurels'], courtday: ['the Petitioners\' Friend', 'Voice of the Poor'],
  almsgiving: ['the Open-Handed'], counting: ['the Coin-Counter'], tailor: ['the Well-Dressed'], song: ['the Singer'], play: ['the Player'], wager: ['the Lucky'], race: ['the Lucky'],
  masterwork: ['Anvil-Friend', 'the Forge-Blessed'], mine: ['Deep-Delver', 'Black-Lung'], seam: ['the Seam-Breaker', 'Deep-Delver'], jeweller: ['Gem-Eye'], slaghills: ['the Slag-Picker'], anviltrial: ['Anvil-Hand', 'the Hammer of the Trial'],
  longhouse: ['Mead-Friend', 'the Skald\'s Friend'], longhunt: ['of the Long Hunt', 'Beast-Bringer'], lodge: ['the Tracker'], furs: ['Fur-Trader'], saga: ['Saga-Sung', 'the Verse-Worthy'],
  harvesthome: ['Last-Sheaf', 'of the Harvest'], wake: ['the Tug-Puller', 'of the Rope'], fortune: ['the Far-Seer'], prizering: ['the Unthrown', 'Ring-Breaker'],
  seatcourt: ['the House-Friend', 'Hall-Sworn'], patronask: ['the Petitioner'], loafmass: ['Bread-Blessed'], roadfeast: ['the Road-Feaster'], holdnight: ['the Hold-Warden'], seathunt: ['Boar-Bane'],      // the houses' seats (iq-m5-189),
  // the third batch, the lasting places' own (iq-m5-189, sim/pursuits1.js)
  threads: ['Thread-Finder', 'of the Rolls'], beggarking: ['the Warrens\' Friend', 'Copper-Giver'], freetrade: ['of the Shore Steps', 'Lantern-Dark'], cutters: ['Steady-Hand', 'Grain-Reader'],
  furnacenight: ['Fire-Foot', 'of the Fire-Path'], icefish: ['Ice-Sitter', 'the Patient'], holmgang: ['First-Blood', 'of the Hazel Poles'], knotcords: ['Cord-Reader', 'Knot-Wise'],
  lowwater: ['Bell-Diver', 'of the Drowned Tower'], militia: ['Pike-Master', 'Captain of the Green'], millwheel: ['Wheel-Freer', 'of the Millrace'], hedgelay: ['the Hedger', 'Billhook'],
  drovers: ['the Drovers\' Friend', 'Herd-Guard'], thatchbee: ['Reed-Bearer', 'of the Ladder'], herbround: ['Basket-Bearer', 'Leech-Bitten'], burnerstale: ['Night-Ear', 'the Burners\' Friend'],
  cairns: ['Cairn-Raiser', 'of the Ash Road'], passlog: ['Snow-Reader', 'of the Col'], lasthearth: ['of the Last Hearth', 'the Fire-Keeper'], moontide: ['Tide-Comber', 'of the Moon Tide'], eggs: ['Cliff-Walker', 'Gull-Robber'],
  localfit: ['the Well-Fitted', 'of the Fitters'], challenge: ['the Champion\'s Match', 'the Answerer'], mummers: ['the Laughing'], beastshow: ['Beast-Freer'], signon: ['the Caravan Guard'], fartales: ['the Far-Listener'],
  fellguide: ['Scree-Foot', 'of the Snow Bridges'], mulestring: ['Mule-Friend', 'of the Shielings'], felllamp: ['Lamp-Keeper', 'of the Fell Lamp'],
  felling: ['Axe-Arm', 'of the Woodcutters'], firstloaf: ['Loaf-Bearer', 'the Hart\'s Friend'], wealdmoot: ['Weald-Speaker', 'of the Moot'],      // the trailhead hamlets (iq-m5-208)
  dressstone: ['Stone-Hand', 'of the Masons\' Yard'], bounds: ['Bound-Walker', 'of the Willow Wands'], bridgevigil: ['Lamp-on-the-Bridge', 'the Carriers\' Friend'], kellford: ['Wheel-Shoulder', 'of the Ford'],      // the south's hamlets (iq-m5-309)
  saltpan: ['Salt-Rake', 'of the Pans'], firstsalt: ['Salt-Bearer', 'of the Strand Shrine'], crossmarket: ['the Crier', 'of the Cross'], merepunt: ['Pole-Arm', 'of the Mere'],
  shearing: ['Fleece-Taker', 'of the Shears'], sheepwash: ['Wet-Fleece', 'of the Brook Pool'], withycut: ['Withy-Hand', 'of the Holts'], basketweave: ['Creel-Weaver', 'of the Basket House'],
  ...Object.fromEntries(NEW_SIGS.map(S => [S.act, S.epi])),      /* the new places (sim/newplaces.js) */
  sortie: ['the House\'s Blade'], housedrill: ['the Drill-Master'], firstyear: ['the Settler\'s Friend']};      // (iq-m5-189, sim/wayfare.js: names are given only in lasting places, so the fitters and the champions count)
/* a place's own, when what was done most has no form of its own */
const BY_PLACE = {highmoor: 'the Highmoor Blade', saltmere: 'the Saltmere Lantern', cinderhold: 'Ash-Hand', hrimgard: 'Frost-Friend', reedmarsh: 'Reed-Walker', town: 'the Grey\'s Own',
  millbrook: 'of the Mill Road', thornby: 'of the Hedges', fenwick: 'Fen-Friend', ashby: 'Soot-Brow', coldwater: 'of the Pass', gullhaven: 'of the Cove', cragfoot: 'Fell-Walker', fernhythe: 'of the Greenwood', larkspire: 'Leaf-Friend', stoneacre: 'of the Grey Stone', kellbridge: 'of the Old Bridge', saltcote: 'Salt-Brow', hythecross: 'of the Drove Road', westmarch: 'of the Far March', withyholme: 'Willow-Friend', sallowbar: 'of the Lifting Bridge', hartsmend: 'Soft-Hand', breachwall: 'of the Mended Wall', turfstead: 'of the Green Roofs', merchantsrise: 'Friend of the Rise', barefold: 'Shoe-Giver', chalkminster: 'of the White Turf', dewpond: 'of the Clean Chalk', sarsencross: 'Stone-Counter', ramsfold: 'Lamb-Friend', bellwether: 'Bell-Ear', hawsermouth: 'of the Harbour Mouth', marramstaithe: 'of the Ten Oars', cocklewick: 'Tide-Racer', curlewsend: 'of the Safe Sands', bitternlode: 'Reed-Friend', alderstand: 'of the Four Thousand Posts', boomgate: 'Log-Walker', haulover: 'of the Dry Crossing', halfsteeple: 'Friend of the Old Street', tarhallow: 'Black-Hand', orrinsrest: 'Keeper of Small Things', guildmoot: 'of the Open Field', halfspan: 'of the Broken Bridge',
  varrowmill: 'Bread-Friend', ashcombe: 'of the Long Road', morrandt: 'of the North Wall'};
/* a name with its local title: "Brann the Eel-Catcher", "Wren of the Long Hunt", "Odrin Long-Legs" */
export const withEpithet = (name, form) => `${name} ${form}`;
/* the hero's local titles: [{place, form, act, day}] */
export const epithetsOf = h => (h && Array.isArray(h.epithets) ? h.epithets : []);
/* the title a hero is known by in a place (its own, else one from the same region), or null */
export function epithetHere(h, placeId){ const E = epithetsOf(h); if (!E.length) return null; const own = E.find(e => e.place === placeId); if (own) return own;
  const P = placeById(placeId); if (!P) return null; return E.find(e => { const Q = placeById(e.place); return Q && Q.region === P.region; }) || null; }
/* how a hero is called in a place: with the local title if they have one there (or in its region), else plain */
export function knownAs(h, name, placeId){ const e = epithetHere(h, placeId); return e ? withEpithet(name, e.form) : name; }
/* the lucky turn's weight for a hero in a place: a touch likelier where they are known */
export const luckK = (h, placeId) => epithetHere(h, placeId) ? EPI_TUNE.luck : 1;
const rec = (L, name, place) => { const E = L.epi || (L.epi = {}), H = E[name] || (E[name] = {}); return H[place] || (H[place] = {n: 0, acts: {}}); };
/* a thing of the place's own done well (luck 0) or with luck (1): counted; the name given when it is earned. Returns the
   title given now, or null. feed(text, good): the realm feed. step: the place's standing step now */
export function noteDeed(g, L, name, place, act, luck, step, feed){
  const h = g.heroes[name], P = placeById(place); if (!h || !P || P.dyn || luck < 0) return null; if (epithetsOf(h).some(e => e.place === place)) return null;
  const R = rec(L, name, place); R.n += luck > 0 ? 2 : 1; R.acts[act] = (R.acts[act] || 0) + 1;
  if (R.n < EPI_TUNE.need || step < EPI_TUNE.step) return null;
  // what they did most there, and a form nobody else in the guild already goes by in this place
  const taken = new Set(Object.values(g.heroes).flatMap(o => epithetsOf(o).filter(e => e.place === place).map(e => e.form)));
  const order = Object.entries(R.acts).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([k]) => k);
  let form = null, from = null;
  for (const a of order){ const L0 = BY_ACT[a]; if (!L0) continue; const k = hashSeed('epithet', g.realm.seed, name, place) % L0.length;
    for (let i = 0; i < L0.length && !form; i++){ const f = L0[(k + i) % L0.length]; if (!taken.has(f)) { form = f; from = a; } } if (form) break; }
  if (!form && BY_PLACE[place] && !taken.has(BY_PLACE[place])){ form = BY_PLACE[place]; from = order[0] || null; }
  if (!form) return null;
  const e = {place, form, act: from, day: dayNo(g)}; (h.epithets || (h.epithets = [])).push(e);
  const n = Math.max(1, Math.round(EPI_TUNE.renown*Math.max(1, gradeOfLevel(h.lv || 1)/2))); g.realm.renown = (g.realm.renown || 0) + n;
  feed(`${P.name} has a name for ${name} now: ${withEpithet(name, form)}. The townsfolk greet ${name} by it, and the bards will use it.`, true);
  return e; }
/* arriving in a place of a region where a hero is known: a little lift to their spirits */
export function knownArrive(g, names, place){ const P = placeById(place); if (!P) return []; const out = [];
  for (const n of names){ const h = g.heroes[n], e = h && epithetHere(h, place); if (!e) continue; h.mood = Math.max(-1, Math.min(1, (h.mood || 0) + EPI_TUNE.mood)); out.push(withEpithet(n, e.form)); }
  return out; }
export const regionName = id => (REGIONS[id] || {name: 'the realm'}).name;
export const EPITHET_FORMS = Object.assign({}, BY_ACT);
export const EPITHET_PLACES = Object.assign({}, BY_PLACE);
