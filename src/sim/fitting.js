/* Local crafts against the weather (iq-m5-193, the idea local-craft; played by sim/wayfare.js, felt in the dungeon by
   sim/run.js wxFit, shown by view/itemcard.js and on the hero by view/rig.js). A leaf module: the item card and the rig
   read it without the life engine's side. */
import { placeById } from './world.js';
import { isFront, isRanged, usesMana } from './classes.js';
const SLOTS = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'trinket'];      // (sim/items.js SLOTS)
/* what each place fits, against which dungeon weather (sim/trip.js WEATHER_IN), and on which slots, best first. Saltmere's
   sharkskin grip is against the wet (rain seeping in, which damps a fire-caster's blows); Highmoor's silk padding against
   the cold drafts that spoil a bowman's shot */
export const FIT = {
  hrimgard: {k: 'frost', what: 'fur lining', slots: ['chest', 'boots', 'gloves'], against: 'frost', who: isFront, col: ['#e8dcc0', '#b89a6a', '#7a5a3a']},
  reedmarsh: {k: 'flood', what: 'oilcloth', slots: ['boots', 'chest'], against: 'flooded halls', who: isFront, col: ['#8a9a5a', '#5a6a3a', '#3a4426']},
  cinderhold: {k: 'ash', what: 'ash veil', slots: ['helm', 'chest'], against: 'sifting ash', who: isFront, col: ['#c8c4bc', '#8a8680', '#5a5650']},
  saltmere: {k: 'drip', what: 'sharkskin grip', slots: ['weapon'], against: 'rain seeping in', who: usesMana, col: ['#c8ccd0', '#8a9298', '#4a545a']},
  highmoor: {k: 'draft', what: 'silk padding', slots: ['chest', 'gloves'], against: 'cold drafts', who: isRanged, col: ['#e08aa0', '#a04a6a', '#6a2a4a']}};
export const FIT_BY_K = Object.fromEntries(Object.entries(FIT).map(([p, f]) => [f.k, Object.assign({place: p}, f)]));
/* the weathers a hero's fittings blunt (sim/run.js reads h.fitW; one a kind, however many pieces carry it) */
export const fitKinds = gear => [...new Set(SLOTS.map(s => gear && gear[s] && gear[s].fit && gear[s].fit.k).filter(Boolean))];
/* the item card's line */
export const fitWord = f => { const F = FIT_BY_K[f && f.k]; return F ? `Fitted in ${(placeById(f.place) || {name: 'a far town'}).name}: ${F.what} against ${F.against}.` : null; };
