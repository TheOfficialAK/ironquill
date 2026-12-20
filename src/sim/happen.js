/* Happenings in towns (iq-m5-033): the Events and Quest Engine's street events and a town's event of the day, recorded
   so the town scene can play them where they happen (view/townstage.js), as the road events are played on the road.

   The user's ask: "Play them inside the town (a brawl in the tavern, a thief running across the square, a fire with a
   bucket line), as the road events are on the road."

   A record is data only: which event, where (the place, the building it belongs to, the district), when (the hour it
   starts and how many hours it lasts), who (the hero, for a street event), how it went (luck and, for weighted
   outcomes, which one), and its line. It takes nothing from the event's own random stream: anything new (the hour a
   fair opens, which building) comes from its own stream, so no existing result changes.

   PIECES names the set piece each event is played as (fight, chase, fire, crowd, meet, ambient; some depend on how it
   went), the buildings it belongs to, its hours, and the words on the WATCH chip. Every street and town event must have
   one (tools/police/data.mjs checks it). */
import { rng, hashSeed } from './rng.js';
import { HOUR } from './realm.js';
import { hasBuilding } from './places.js';
import { NORTH_SIGS } from './northplaces.js';      // the north's set pieces (M6.7, iq-m5-352)

/* k: the set piece (or {won, lost} by the outcome); svc: the buildings it belongs to, the first the place has (else the
   square); dur: hours; start: [earliest, latest] hour of the day for a town's event (else it starts when it fires);
   title: the chip's words, plain English */
export const PIECES = {
  // ---- in the street: one of the Company, about an hour
  'street:purse': {k: 'chase', title: 'a cutpurse'},
  'street:brawl': {k: 'fight', svc: ['tavern', 'inn'], title: 'a brawl'},
  'street:rivals': {k: 'meet', svc: ['tavern', 'inn'], title: 'another guild'},
  'street:child': {k: 'meet', title: 'a lost child'},
  'street:urchin': {k: 'meet', title: 'an urchin with a rumour'},
  'street:swindle': {k: 'meet', svc: ['market'], title: 'a shell game'},
  'street:footman': {k: 'meet', svc: ['manor', 'castle'], title: 'a footman calling'},
  'street:admirer': {k: 'meet', title: 'an admirer'},
  'street:bout': {k: 'fight', svc: ['arena', 'barracks', 'tavern'], title: 'a friendly bout'},
  'street:bucket': {k: 'fire', title: 'a chimney fire'},
  'street:horse': {k: 'chase', svc: ['market', 'stables'], title: 'a runaway horse'},
  'street:heckle': {k: 'crowd', svc: ['market'], title: 'a Cult preacher'},
  'street:bard': {k: 'crowd', svc: ['tavern'], title: 'a bard singing'},
  'street:debt': {k: 'meet', title: 'a debt collector'},
  'street:ring': {k: 'meet', svc: ['manor', 'castle', 'market'], title: 'a lost ring'},
  'street:eel': {k: 'meet', svc: ['market', 'fishmarket', 'bakery'], title: 'fried eel'},
  'street:apprentice': {k: 'meet', svc: ['smithy', 'armoury', 'forge'], title: "a smith's apprentice"},
  'street:dice': {k: 'meet', svc: ['tavern', 'inn'], title: 'a dice game'},
  'street:veteran': {k: 'meet', svc: ['tavern', 'inn'], title: 'an old soldier'},
  'street:rats': {k: 'meet', svc: ['inn', 'tavern'], title: 'rats in the cellar'},
  'street:watch': {k: 'fight', title: 'the night watch'},
  'street:children': {k: 'crowd', title: 'children at play'},
  'street:sickbed': {k: 'meet', dur: 2, title: 'a sickbed'},
  'street:insult': {k: {won: 'meet', lost: 'fight'}, svc: ['manor', 'castle'], title: 'a rude lordling'},
  'street:thief': {k: 'chase', svc: ['market'], title: 'a thief'},
  'street:snowball': {k: 'meet', title: 'a snowball fight'},
  'street:ashcough': {k: 'meet', title: 'the ash coming down'},
  'street:gulls': {k: 'meet', svc: ['docks', 'fishmarket'], title: 'the gulls'},
  'street:channel': {k: 'meet', svc: ['docks'], title: 'a child in the water'},
  'street:sheep': {k: 'meet', title: 'sheep in the lane'},
  'street:fence': {k: 'meet', svc: ['market', 'tavern', 'inn'], title: 'a fence'},      // a stolen piece bought back (sim/theft.js, 413)
  // ---- a town's event of the day: anyone may see it, hours long
  'town:market': {k: 'crowd', svc: ['market'], start: [7, 8], dur: 8, title: 'market day'},
  'town:tourney': {k: 'crowd', svc: ['arena'], start: [10, 12], dur: 5, title: 'a tournament'},
  'town:fire': {k: 'fire', start: [6, 21], dur: 2.5, title: 'a fire'},
  'town:fever': {k: 'ambient', svc: ['temple', 'shrine'], start: [7, 9], dur: 10, title: 'a fever'},
  'town:procession': {k: 'crowd', svc: ['castle', 'manor'], start: [10, 14], dur: 1.5, title: 'a noble procession'},
  'town:preacher': {k: 'crowd', svc: ['market'], start: [9, 15], dur: 3, title: 'a Cult preacher'},
  'town:flood': {k: 'ambient', svc: ['docks'], start: [0, 0], dur: 9, title: 'a flood'},
  'town:saintsday': {k: 'crowd', svc: ['temple', 'shrine'], start: [8, 9], dur: 11, title: "a saint's day"},
  'town:execution': {k: 'crowd', svc: ['market'], start: [11, 12], dur: 1.5, title: 'a hanging'},
  'town:horsefair': {k: 'crowd', svc: ['stables', 'market'], start: [7, 9], dur: 7, title: 'a horse fair'},
  'town:rats': {k: 'ambient', svc: ['store', 'bakery', 'market'], start: [6, 8], dur: 12, title: 'rats in the grain'},
  'town:recruiting': {k: 'crowd', svc: ['tavern', 'guild', 'inn'], start: [10, 13], dur: 5, title: 'a guild recruiting'},
  'town:storm': {k: 'ambient', start: [0, 0], dur: 8, title: 'storm damage'},
  'town:lanterns': {k: 'crowd', svc: ['docks', 'market'], start: [19, 20], dur: 4, title: 'a lantern festival'},
  'town:circus': {k: 'crowd', svc: ['market', 'arena'], start: [12, 14], dur: 7, title: 'a travelling circus'},
  'town:council': {k: 'crowd', svc: ['guild', 'tavern', 'inn'], start: [16, 18], dur: 4, title: 'a town council'},
  // ---- the places' signatures (iq-m5-042): played at their own buildings while they are on (sim/places.js)
  'sig:eelrun': {k: 'crowd', svc: ['weirs'], dur: 9, title: 'the Eel Run'},
  'sig:harvest': {k: 'crowd', svc: ['barn'], dur: 10, title: 'Harvest Home'},
  'sig:talltales': {k: 'crowd', svc: ['taleroom'], dur: 5, title: 'tale night'},
  'sig:nightmarket': {k: 'crowd', svc: ['fishhall'], dur: 4, title: 'the night fish market'},
  'sig:notables': {k: 'crowd', svc: ['parlour'], dur: 3, title: 'who is at the inn tonight'},
  'sig:fortune': {k: 'crowd', svc: ['fortune'], dur: 1.5, title: 'the fortune-teller'},
  'sig:standing': {k: 'crowd', svc: ['board', 'market'], dur: 1.5, title: 'the crier calls the guild'},
  // part 2 (iq-m5-043): the places' own scenes, as the town sees them (the scenes themselves are watched on their maps)
  'sig:seam': {k: 'crowd', svc: ['pithead'], dur: 2, title: 'the shift bell at the pithead'},
  'sig:longhunt': {k: 'crowd', svc: ['lodge'], dur: 1.5, title: 'the Long Hunt rides out'},
  'sig:lists': {k: 'crowd', svc: ['tiltyard'], dur: 2, title: 'a bout of the King\'s Lists'},
  'sig:crowning': {k: 'crowd', svc: ['tiltyard'], dur: 4, title: 'the crowning of the King\'s Lists'},
  // the second batch (iq-m5-047, sim/pastimes.js): each at its own building
  'sig:courtday': {k: 'crowd', svc: ['courthall'], dur: 6, title: 'court day'},
  'sig:launch': {k: 'crowd', svc: ['shipwrights'], dur: 4, title: 'a ship\'s launch'},
  'sig:anviltrial': {k: 'crowd', svc: ['anvilhall'], dur: 8, title: 'the Anvil Trial'},
  'sig:saga': {k: 'crowd', svc: ['sagahouse'], dur: 2.5, title: 'the skald\'s saga'},
  'sig:stiltraces': {k: 'crowd', svc: ['stiltloft'], dur: 4, title: 'the stilt races'},
  'sig:regatta': {k: 'crowd', svc: ['boathouse'], dur: 5, title: 'the Grey regatta'},
  'sig:barrowwatch': {k: 'crowd', svc: ['watchhut'], dur: 3, title: 'the barrow watch'},
  'sig:colt': {k: 'crowd', svc: ['coltbarn'], dur: 1.5, title: 'gentling a colt'},
  'sig:wisps': {k: 'crowd', svc: ['wisphouse'], dur: 3, title: 'lights on the fen'},
  'sig:clamp': {k: 'crowd', svc: ['bothy'], dur: 5, title: 'minding the clamp'},
  'sig:flock': {k: 'crowd', svc: ['fold'], dur: 2.5, title: 'bringing down the flock'},
  'sig:lifeboat': {k: 'crowd', svc: ['lifeboathouse'], dur: 3, title: 'the lifeboat'},
  'sig:wake': {k: 'crowd', svc: ['churchhouse'], dur: 10, title: 'the village wake'},
  'sig:prizering': {k: 'crowd', svc: ['prizebooth'], dur: 2, title: 'the prize ring'},
  // the third batch (iq-m5-189, sim/pursuits.js and sim/wayfare.js): each at its own building; the feasts by their own key
  'sig:threads': {k: 'crowd', svc: ['rollsroom', 'library'], dur: 2, title: 'a thread in the rolls'},
  'sig:beggarking': {k: 'crowd', svc: ['ragcourt'], dur: 2.5, title: 'the Beggar King\'s court'},
  'sig:freetrade': {k: 'crowd', svc: ['customhouse', 'docks'], dur: 3, title: 'the night shore'},
  'sig:cutters': {k: 'crowd', svc: ['cuttershall'], dur: 2, title: 'the cutters at their benches'},
  'sig:furnace': {k: 'crowd', svc: ['furnacehouse'], dur: 5, title: 'Furnace Night'},
  'sig:icefish': {k: 'crowd', svc: ['icehut'], dur: 2.5, title: 'ice-fishing on the lake'},
  'sig:holmgang': {k: 'crowd', svc: ['lawhouse', 'longhouse'], dur: 1.5, title: 'a holmgang'},
  'sig:knotcords': {k: 'crowd', svc: ['cordhouse'], dur: 2, title: 'the knot-cord keepers'},
  'sig:lowwater': {k: 'crowd', svc: ['bellhut'], dur: 5, title: 'low water at the bell tower'},
  'sig:militia': {k: 'crowd', svc: ['militiahall'], dur: 2.5, title: 'the militia at drill'},
  'sig:militiabell': {k: 'crowd', svc: ['militiahall', 'churchhouse', 'temple', 'shrine'], dur: 1, title: 'the bell rung'},      // raiders passing on their road to the hall (iq-m5-216, sim/militiabell.js)
  'sig:millwheel': {k: 'crowd', svc: ['sluicehouse'], dur: 2.5, title: 'the mill wheel in flood'},
  'sig:hedgelay': {k: 'crowd', svc: ['hedgeshed'], dur: 6, title: 'the hedge-laying match'},
  'sig:drovers': {k: 'crowd', svc: ['droveyard'], dur: 6, title: 'drovers\' night'},
  'sig:thatchbee': {k: 'crowd', svc: ['reedstore'], dur: 5, title: 'a thatching bee'},
  'sig:herbround': {k: 'crowd', svc: ['herbhouse'], dur: 2.5, title: 'the herb-wife\'s round'},
  'sig:burnerstale': {k: 'crowd', svc: ['bothy'], dur: 2.5, title: 'the burners\' fire'},
  'sig:cairns': {k: 'crowd', svc: ['cartyard'], dur: 2.5, title: 'raising the ash-road cairns'},
  'sig:passlog': {k: 'crowd', svc: ['passhouse'], dur: 2, title: 'reading the pass'},
  'sig:lasthearth': {k: 'crowd', svc: ['refuge'], dur: 2.5, title: 'the last hearth'},
  'sig:moontide': {k: 'crowd', svc: ['driftstore'], dur: 5, title: 'the moon tide'},
  'sig:eggs': {k: 'crowd', svc: ['eggerhut'], dur: 2.5, title: 'egging on the cliffs'},
  'sig:mummers': {k: 'crowd', svc: ['mummerscart'], dur: 2.5, title: 'the mummers\' play'},
  'sig:beastshow': {k: 'crowd', svc: ['beastwagon'], dur: 1.5, title: 'the beast show'},
  'sig:signon': {k: 'crowd', svc: ['masterwagon'], dur: 2.5, title: 'the caravan signing on guards'},
  'sig:fartales': {k: 'crowd', svc: ['masterwagon'], dur: 2.5, title: 'tales by the caravan\'s fire'},
  'sig:sortie': {k: 'crowd', svc: ['commandtent'], dur: 2, title: 'the house\'s sortie'},
  // the trailhead hamlets (iq-m5-208, sim/pursuits2.js)
  'sig:fellguide': {k: 'crowd', svc: ['guidehut'], dur: 2, title: 'the fell guides setting out'},
  'sig:mulestring': {k: 'crowd', svc: ['mulefold'], dur: 2, title: 'the mule string loading'},
  'sig:felllamp': {k: 'crowd', svc: ['guidehut'], dur: 3, title: 'the fell lamp'},
  'sig:felling': {k: 'crowd', svc: ['fellerslodge'], dur: 3, title: 'the woodcutters felling'},
  'sig:firstloaf': {k: 'crowd', svc: ['fellerslodge'], dur: 1.5, title: 'the loaf for the Greenway'},
  'sig:wealdmoot': {k: 'crowd', svc: ['mootlodge'], dur: 2.5, title: 'the Wealdkin\'s moot'},
  // the south's hamlets (iq-m5-309, sim/hamlets.js)
  'sig:dressstone': {k: 'crowd', svc: ['masonyard'], dur: 3, title: 'the masons at work'},
  'sig:bounds': {k: 'crowd', svc: ['masonyard'], dur: 2, title: 'the parish beating its bounds'},
  'sig:bridgevigil': {k: 'crowd', svc: ['bridgechapel'], dur: 3, title: 'the bridge lamp'},
  'sig:kellford': {k: 'crowd', svc: ['bridgechapel'], dur: 3, title: 'the wagons at the ford'},
  'sig:saltpan': {k: 'crowd', svc: ['boilinghouse'], dur: 3, title: 'the salt pans boiling'}, 'sig:firstsalt': {k: 'crowd', svc: ['boilinghouse'], dur: 1.5, title: 'the first salt carried to the shrine'},
  'sig:crossmarket': {k: 'crowd', svc: ['crosshouse'], dur: 3, title: 'market day at the cross'}, 'sig:merepunt': {k: 'crowd', svc: ['crosshouse'], dur: 2.5, title: 'the punt on the mere'},
  'sig:shearing': {k: 'crowd', svc: ['shearbarn'], dur: 3, title: 'the shearing'}, 'sig:sheepwash': {k: 'crowd', svc: ['shearbarn'], dur: 2.5, title: 'the sheep wash'},
  'sig:withycut': {k: 'crowd', svc: ['baskethouse'], dur: 3, title: 'the withy-cutters at work'}, 'sig:basketweave': {k: 'crowd', svc: ['baskethouse'], dur: 2, title: 'an evening at the basket house'},
  // the houses' seats' feast days (iq-m5-189, sim/houseseats.js): in the house's great hall
  'sig:loafmass': {k: 'crowd', svc: ['seathall'], dur: 8, title: 'Loaf Mass'},
  'sig:roadfeast': {k: 'crowd', svc: ['seathall'], dur: 7, title: 'the Wayfarers\' Feast'},
  'sig:holdnight': {k: 'crowd', svc: ['seathall'], dur: 7, title: 'Hold Night'},
  'sig:housedrill': {k: 'crowd', svc: ['commandtent'], dur: 2, title: 'the house\'s men at drill'},
  'sig:firstyear': {k: 'crowd', svc: ['settlerhut'], dur: 5, title: 'the settlers at work'},
  'sig:fitting': {k: 'crowd', svc: ['fitter'], dur: 2, title: 'a fitting'},
  'sig:challenge': {k: 'crowd', dur: 1.5, title: 'a rival town\'s champion'},
  // the Treasury's guild Games (iq-m5-045, sim/games.js): a day of the guild's own festival in the square
  'sig:games': {k: 'crowd', dur: 9, title: 'the «G» Games'},
  // the noble houses' gatherings in Greywater's square (sim/houses.js gathering; iq-m5-143): played by view/townstage.js as
  // great days, not recorded (their hours are the gathering's own)
  'gather:fair': {k: 'crowd', dur: 12, title: 'the Harvest Fair'},
  'gather:ball': {k: 'crowd', dur: 6, title: 'the Guild Ball'}
};
/* the set piece a record is played as */
/* the north's own (M6.7, iq-m5-352): each at its own building, staged by view/townstage4.js */
for (const N of NORTH_SIGS) PIECES['sig:' + N.act] = {k: 'crowd', svc: [N.bld], dur: N.when === 'night' ? 3 : 2.5, title: N.name.charAt(0).toLowerCase() + N.name.slice(1)};
export const pieceOf = q => { const P = PIECES[q.at + ':' + q.ev]; if (!P) return null; return typeof P.k === 'string' ? P.k : q.luck < 0 ? P.k.lost : P.k.won; };
/* every set piece an event can be played as (for the policing engine) */
export const piecesFor = key => { const P = PIECES[key]; return !P ? [] : typeof P.k === 'string' ? [P.k] : [P.k.won, P.k.lost]; };

/* record one happening (called from sim/events.js when a street or town event fires). o: {at, ev, place, P (the place),
   H (the hour it fired), hero, luck, oi (which weighted outcome), dk (the district's key), d (its name), text, house, rival} */
export function noteHappen(g, L, o){
  const P = PIECES[o.at + ':' + o.ev]; if (!P || !o.P) return null;
  const r = rng(hashSeed('happen', (g.realm && g.realm.seed) || 0, o.H, o.place, o.ev));
  let h0 = o.H; const dur = P.dur || 1;
  if (P.start){ const day = Math.floor(o.H/24), [a, b] = P.start; h0 = Math.max(o.H, day*24 + (a === 0 && b === 0 ? o.H % 24 : r.int(a, b))); }
  const svcs = (P.svc || []).filter(s => hasBuilding(o.P, s)), svc = svcs.length ? svcs[0] : null;
  const q = {ev: o.ev, at: o.at, place: o.place, h0, dur, svc, dk: o.dk || null, d: o.d || '', text: o.text || '', v: r.int(0, 9999)};
  if (o.hero) q.hero = o.hero; if (o.luck) q.luck = o.luck; if (o.oi != null && o.oi >= 0) q.oi = o.oi; if (o.house) q.house = o.house; if (o.rival != null) q.rival = o.rival;
  const list = L.happen || (L.happen = []); list.push(q); if (list.length > 20) list.splice(0, list.length - 20);
  return q;
}
/* the happenings playing in a place now, by the hall clock (hours, a fraction of one included) */
export function happenNow(g, place){
  const L = g && g.life; if (!L || !L.happen) return [];
  const h = (g.clock || 0)/HOUR; return L.happen.filter(q => q.place === place && h >= q.h0 && h < q.h0 + q.dur);
}
/* a happening's key: the same in the sim, the town scene and the HUD */
export const happenKey = q => q.place + ':' + q.h0 + ':' + q.at + ':' + q.ev;
/* the chip's words for a happening: "A BRAWL" */
export const happenTitle = q => ((PIECES[q.at + ':' + q.ev] || {}).title || 'something').toUpperCase();
