/* The new districts (round 6, 31 Oct, the user: "create even more unique buildings only available in the new
   districts, ideally varying ones between cities"). Treasury I's market hall and craft hall (sim/works.js W1) are
   each the heart of a new district in the city that funds them: the hall and, round it, buildings found nowhere else,
   each city its own. They rise with their hall (a work site while the hall is built, finished with it; placed by the
   World Builder, src/world/works.js, near the hall on a street front) and each does one small thing for the city:
     Highmoor    market hall  the Merchant Companies' Hall  the companies vouch for stones: the jeweller 6% cheaper
                 craft hall   the glassworks                 phials blown by the gross: draughts 8% cheaper
     Saltmere    market hall  the ship chandler's            ships' stores sold cheap ashore: the market 5% cheaper
                              the ropewalk                   cordage and bowstrings by the fathom: the armourer 6% cheaper
     Cinderhold  market hall  the assay house                every stone weighed true: the jeweller 8% cheaper
                 craft hall   the bellfoundry                bronze cast for fittings: the great forge 5% cheaper
     Hrimgard    market hall  the mead hall                  where the hold's warriors drink and talk: hiring 10% cheaper
                 craft hall   the tannery                    leather for straps and jerkins: the armourer 8% cheaper
   Only these four can have a district (the cities: sim/works.js offers the halls there). Small and capped: a city's
   district takes at most a tenth off any price (DISTRICT_TUNE.floor); nothing here gives renown or levels, so the
   three-month road is as it was. Pure data and reads: nothing here changes the guild. */
import { worksIn } from './works.js';

export const DISTRICT_TUNE = {floor: .9};
/* each city's district buildings, by the hall they come with */
export const DISTRICTS = {
  highmoor: {markethall: ['mcompanies'], crafthall: ['glassworks']},
  saltmere: {markethall: ['chandlery', 'ropewalk']},
  cinderhold: {markethall: ['assayhouse'], crafthall: ['bellfoundry']},
  hrimgard: {markethall: ['meadhall'], crafthall: ['tannery']}};
/* each building: its name, the city and hall, what it takes off which service there (svc: off), and its words */
export const DISTRICT_BLD = {
  mcompanies: {name: 'The Merchant Companies\' Hall', place: 'highmoor', hall: 'markethall', svc: 'jeweller', off: .06, word: 'the jeweller 6% cheaper',
    what: 'The hall of Highmoor\'s merchant companies, raised in the new market district: their counting rooms, their seals and their great table.', forWhat: 'The companies vouch for the stones sold in Highmoor: the jeweller there is 6% cheaper.'},
  glassworks: {name: 'The glassworks', place: 'highmoor', hall: 'crafthall', svc: 'apothecary', off: .08, word: 'draughts 8% cheaper',
    what: 'Highmoor\'s glassworks in the new craft district: a cone kiln roaring day and night, glass blown into phials, panes and lamps.', forWhat: 'Phials blown by the gross: healing draughts in Highmoor are 8% cheaper.'},
  chandlery: {name: 'The ship chandler\'s', place: 'saltmere', hall: 'markethall', svc: 'market', off: .05, word: 'the market 5% cheaper',
    what: 'A ship chandler\'s in Saltmere\'s new market district: lanterns, oilskins, rope, tar, biscuit and everything a ship takes to sea.', forWhat: 'Ships\' stores sold cheap ashore: the market in Saltmere is 5% cheaper.'},
  ropewalk: {name: 'The ropewalk', place: 'saltmere', hall: 'markethall', svc: 'armoury', off: .06, word: 'the armourer 6% cheaper',
    what: 'Saltmere\'s ropewalk in the new market district: a long, low shed where hemp is spun and laid into rope the length of a ship.', forWhat: 'Cordage, lashings and bowstrings by the fathom: the armourer in Saltmere is 6% cheaper.'},
  assayhouse: {name: 'The assay house', place: 'cinderhold', hall: 'markethall', svc: 'jeweller', off: .08, word: 'the jeweller 8% cheaper',
    what: 'Cinderhold\'s assay house in the new market district, where ore, silver and stones are tested in the fire and weighed true.', forWhat: 'Every stone weighed and marked: the jeweller in Cinderhold is 8% cheaper.'},
  bellfoundry: {name: 'The bellfoundry', place: 'cinderhold', hall: 'crafthall', svc: 'forge', off: .05, word: 'the great forge 5% cheaper',
    what: 'Cinderhold\'s bellfoundry in the new craft district: bells and bronze cast in pits of loam, a new bell hung in its frame outside.', forWhat: 'Bronze cast for hilts and fittings: the great forge in Cinderhold is 5% cheaper.'},
  meadhall: {name: 'The mead hall', place: 'hrimgard', hall: 'markethall', svc: 'longhouse', off: .1, word: 'hiring 10% cheaper',
    what: 'Hrimgard\'s mead hall in the new market district: a long fire, the mead horns and the hold\'s warriors trading tales.', forWhat: 'Where the hold\'s warriors drink and talk of guilds: hiring at Hrimgard\'s longhouse is 10% cheaper.'},
  tannery: {name: 'The tannery', place: 'hrimgard', hall: 'crafthall', svc: 'armoury', off: .08, word: 'the armourer 8% cheaper',
    what: 'Hrimgard\'s tannery in the new craft district: pits and vats, and the hides of the north stretched on racks to dry.', forWhat: 'Leather for straps, jerkins and scabbards: the armourer in Hrimgard is 8% cheaper.'}};
const HALL_WORD = {markethall: 'market hall', crafthall: 'craft hall'};
/* how each is had: from the hall's work in its city */
export const districtHow = id => { const B = DISTRICT_BLD[id]; if (!B) return ''; return `Built only in ${({highmoor: 'Highmoor', saltmere: 'Saltmere', cinderhold: 'Cinderhold', hrimgard: 'Hrimgard'})[B.place]}'s new district: fund its ${HALL_WORD[B.hall]} on the TREASURY's WORLD tab (in person, or by a letter of credit), or let the Steward by the Build Purse. It rises with the hall.`; };
/* the district buildings that come with a hall's work in a place (ids), and those standing there now */
export const districtOf = (placeId, hallKind) => ((DISTRICTS[placeId] || {})[hallKind] || []).slice();
export const districtStanding = (g, placeId) => worksIn(g, placeId).filter(w => w.done != null && (w.kind === 'markethall' || w.kind === 'crafthall')).flatMap(w => districtOf(placeId, w.kind));
/* what a city's district takes off a service there (1, or a little under; never under the floor) */
export function districtPrice(g, placeId, svc){ if (!g || !DISTRICTS[placeId]) return 1; let k = 1;
  for (const id of districtStanding(g, placeId)){ const B = DISTRICT_BLD[id]; if (B && B.svc === svc) k *= 1 - B.off; }
  return Math.max(DISTRICT_TUNE.floor, k); }
/* a line for the Treasury's offer of a hall: the district that comes with it here */
export const districtLine = (placeId, hallKind) => { const L = districtOf(placeId, hallKind).map(id => DISTRICT_BLD[id]); if (!L.length) return '';
  return `The new district rises with it: ${L.map(B => `${B.name.replace(/^The /, 'the ')} (${B.word})`).join(' and ')}.`; };
