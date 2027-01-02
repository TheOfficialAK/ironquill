/* The talk bank for what the game has grown since natural talk was set down (iq-m5-202; the user, 11 Nov: "for any of
   the new builds and features, ensure the language and conversations engines updates and improves its bank so it
   encompasses every reaction and change in situation accordingly"). Cosmetic only: it reads the save, never writes it,
   and draws only from the caller's own random (the views' Math.random, a keeper's own stream).

   A situation (TOPICS) is something going on that people would talk about: the Steward calling squads home before a
   raid, a dungeon filling again with new tenants, a hero at the edge of their nerve, the Company come in by coach. Each
   has a read-only test of the save (`live(g, o)`: the slots to fill when it is going on, else null) and lines for those
   who would say something about it:
     say     a hero's own line, as heroChat gives it (in towns, the hall, a camp)
     ex      an exchange of two: an opener and the reply that follows it, as heroExchange gives it
     folk    townsfolk in the street, by the mood of the place (citymap.js folkMood)
     keeper  the person in charge of a place, said across the counter (keepertalk.js keeperTalk)
     house   the Guild Quarter's household and staff (hallmap.js)
   A line may lead with its mood ('tense|...'); a light one (merry, lively, wry, triumphant) is never said while a friend
   of the speaker is wounded or away mending (natural talk's rules: nothing light while a friend is down). The views put
   every line in its speaker's voice (sim/voices.js speak) and remember it, so nothing is said twice inside a stay.
   Who leaves a place together (view/leave.js) has its own lines (LEAVE_SAY); battle banter for the battle AI, stress and
   raids is in sim/talk.js (BATTLE), the dungeon's own in sim/talkrun.js, the wall's in sim/wall.js, a newcomer's in
   sim/newtalk.js; FEATURES says which build each part of the bank answers to, for the language engine's check.

   The lines themselves stay private (the user, 3 Nov: "i want to keep the chatter a mystery"): reports count them. */
import { landOpen } from './newlands.js';
import { QUARRELS, bellsOf, fairBest, quarrelOf } from './downsigs.js';
import { perfFor, perfDays } from './guildperf.js';
import { lootOf, lowK, wrecksOf } from './wreck.js';
import { UNIQUES as SOUTH_UNIQUES } from './uniquedata.js';      /* the south's uniques (iq-m5-353) */
import { isTrue } from './talkgate.js';      /* what a line says of the guild holds as it is said (24 Dec) */
import { placeById, RIVERS, CITY_WAYS } from './world.js';
import { greatStarSince } from './northplaces.js';      // (the great star, N7)
import { HAMLET_PLACES as HAMLET_IDS } from './hamlets.js';
import { NEW_TOPICS, NEW_SAMPLES, NEW_FEATURE } from './newplacetalk.js';      // the new places on today's map
import { NORTH_TOPICS, NORTH_SAMPLES, NORTH_FEATURE } from './northtalk.js';      // the north (M6.7, iq-m5-352)      // the south's hamlets (iq-m5-309; read only)
import { NORTH_DEEP_TOPICS, NORTH_DEEP_SAMPLES, NORTH_DEEP_FEATURE } from './northdeeptalk.js';      // the north's dungeons (M6.8)
import { NORTH_SET_TOPICS, NORTH_SET_SAMPLES, NORTH_SET_FEATURE, NORTH_UQ_FEATURE, MYTHIC_SET_FEATURE, NORTH_SET2_FEATURE } from './northsettalk.js';      // the north's legendary sets I (G21)
import { askNow } from './sightasks.js';
import { lastSight } from './sights.js';      // sights by the roads (iq-m5-309; read only)
import { show as colourShow, daysKnown, decorCount as colourDecor } from './colours.js';      /* the guild's colours read (iq-m5-345; read only) */
import { identityOf } from '../world/identity.js';      // a place's own inn, tavern and market (iq-m5-269; read only, cosmetic)
import { DOOR_KEYS, CURIOS } from './curios.js';      // the old seat's doors (sim/highdungeons.js)
import { SITES, DAY, HOUR, siteById, weatherAt, dayNo } from './realm.js';
import { storyBeat } from './arcs.js';      // the story's work in between (iq-m5-328; read only)
import { FAMILIES } from './monsters.js';
import { statsOf } from './herostats.js';
const STATS_K = ['str', 'dex', 'int', 'wil', 'vit'];
import { seasonAt } from './calendar.js';
import { BEDS, LODGINGS } from './hall.js';
import { hallCondition, hallStage } from './hallstage.js';
import { wardOn } from './hallgrid.js';      /* the Garrison Ward, whose mess hall this is (437) */
import { fillWord, vaultFill } from './vaultfill.js';      // the treasure room by what it holds (iq-m5-311)
import { freshBacks } from './backs.js';
import { SETS as ITEM_SETS } from './setdata.js';
import { typesOf, pathOf, TYPES as HERO_TYPES, PATH_NAME } from './types.js';      // the five types of hero (iq-m5-302)
const SOUTH_UQ = new Set(Object.keys(SOUTH_UNIQUES)), BEAST_PART_NAME = {thornback: 'the Thornback', greymaw: 'Greymaw', mirecoil: 'the Mirecoil', rimehorn: 'the Rimehorn', gryphon: 'the Fell Gryphon', wealdfather: 'the Wealdfather', behemoth: 'the Cinder Behemoth'};      /* (iq-m5-353) */
const SET_NAME = Object.fromEntries(Object.entries(ITEM_SETS).map(([k, v]) => [k, v.name])), SET_QUEST = Object.fromEntries(Object.entries(ITEM_SETS).map(([k, v]) => [k, v.quest]));
import { typeWord } from './armourtype.js';
import { KINDS as BEAST_KINDS } from './beastdata.js';      // the great beasts (iq-m5-277)
import { passShut } from './northways.js';      /* the passes shut in winter (R8 N-RIV's talk) */
import { KEEP_SLOTS } from './keepsakes.js';      /* the epics' keepsakes worn (R8 G24's talk) */
const ELDER_KEY = {hornfather: 'ram', oldtusk: 'tusk', thunderelk: 'elk', skerry: 'serpent'};      /* the north's elder beasts' talk (R8) */
import { stretchName, stretchById } from './roads.js';      // tales of the roads (iq-m5-265)
import { isOpen as isOpenTale } from './roadtales.js';      /* a road tale told and not gone stale (iq-m5-270) */
import { stirNow } from './stirsquad.js';
import { midName } from './misfit.js';      /* what has moved in below (its name in a sentence) */
import { emBed } from './emeritus.js';      /* Alastair in bed with his wounds (27 Dec) */
import { hordeAsk } from './monraid.js';      /* a horde the hall may be too short for (25 Dec) */
import { touchOf } from './touches.js';      // a room's own finishing touches, for the talk of one just up (the owner, 12 Dec)
import { mid } from './squadnames.js';
const roadShort = s => stretchName(s).replace(/^the road from .+ to /, 'the road to ');      // short enough for a bubble
const WATER_IDS = ['pirates', 'overboard', 'fogbank', 'passenger', 'fishing', 'squall', 'stowaway', 'seabeast', 'harbourtoll', 'stranded'];      // (the water's own events, sim/events.js, iq-m5-256)

const L = (...a) => a;
const day = g => Math.floor((g.clock || 0) / DAY) + 1;
const hero = (g, n) => (g && g.heroes && g.heroes[n]) || null;
const hurtNow = (g, n) => { const h = hero(g, n); return !!h && (h.injuredUntil || 0) > (g.clock || 0); };
const members = g => ((g.company && g.company.members) || []).filter(n => hero(g, n));
const squads = g => ((g.squads && g.squads.list) || []).filter(q => q && (q.heroes || q.members || []).length !== 0);
const sqName = q => q.leader || (q.heroes && q.heroes[0]) || (q.members && q.members[0]) || null;
const orderKey = q => q.raidCall ? 'guard' : q.order || q.steward || 'contracts';
const raids = g => (g.realm && g.realm.raids) || {};
const placeName = id => { const P = id && placeById(id); return P ? P.name : null; };
const siteName = id => { const s = SITES.find(z => z.id === id); return s ? s.name : null; };
const liveSite = id => SITES.find(z => z.id === id && !z.gone);
const stressOf = h => (h && typeof h.stress === 'number') ? h.stress : 0;
const TANKS = new Set(['knight', 'paladin']);
/* the one who would lead a fight's plan (sim/tactics.js leaderOf: the tank, else the sharpest) */
const leadOf = g => { const M = members(g); return M.find(n => TANKS.has(hero(g, n).cls)) || M.slice().sort((a, b) => (hero(g, b).acumen || 0) - (hero(g, a).acumen || 0))[0] || null; };

/* ---------------------------------------------------------------- the situations */
/* the Ashfall War's moment (sim/ashfall.js): read only from the save */
const ashTalk = g => { const A = g.realm && g.realm.ashfall; if (!A) return null; const d = Math.floor((g.clock || 0)/1800) + 1;
  if (A.last && d - A.last.day <= 6) return {k: A.last.won ? 'won' : 'lost'}; if (A.ask && !A.war) return {k: A.ask.yes ? 'march' : 'gather'}; return null; };
export const TOPICS = [
  /* the gear that goes to the Company first and the Steward's rider, captains you choose, squads grown with rank (iq-m5-324b) */
  {id: 'gear_rider', feat: ['iq-m5-324b'], where: 'hall,camp,town', w: .6,
    live: g => { const C = ((g.realm && g.realm.couriers) || {}).list || [], Q = (g.squads && g.squads.list) || [];
      if (C.some(c => c.kind === 'rider' && c.state !== 'done')) return {k: 'rider'};
      const q = Q.find(z => z.capt && z.capt === z.leader); if (q) return {k: 'captain', who: q.capt.split(' ')[0]};
      if (Q.some(z => (z.members || []).length >= 5)) return {k: 'grow'}; return null; },
    say: L('rider|hopeful|The Steward\'s sent a rider after us with something from the stash.', 'rider|wry|A rider, all that way, for one pair of gloves. I\'ll take it.', 'rider|calm|If the rider finds us tonight, somebody gets new kit.',
      'captain|proud|{who} has the squad now. Picked for it, too.', 'captain|calm|A good captain keeps a squad out of trouble it can\'t handle.', 'captain|wry|{who} giving orders. Who\'d have thought.',
      'grow|proud|Squads of five now. Six, soon enough.', 'grow|calm|More hands in a squad, fewer of them come home hurt.', 'grow|wry|Five to a squad. Five appetites, too.'),
    ex: L(['rider|Did the Steward really send a rider after us?', 'With the best of the stash. We wear it first, he says.'], ['rider|Why not wait till we\'re home?', 'Because we\'re not going home for a while.'],
      ['captain|Who leads {who}\'s lot now?', '{who} does. Chosen, not just the oldest.'], ['captain|Is {who} any good as a captain?', 'Steady. They come home more often than not.'],
      ['grow|Bigger squads now?', 'Five at a time. The guild can afford the beds.'], ['grow|Is six too many for one squad?', 'Not in the deep places. Not any more.']),
    house: L('rider|Saddled the rider\'s horse before dawn. Long road to the Company.', 'captain|The captain asked for the squad\'s purse book again.', 'grow|More bedding for the squads. Five a squad now.')},
  /* the battle AI's plan, doorways, pulls and regrouping (iq-m5-167, iq-m5-171), talked over away from the fight */
  {id: 'tac_plan', feat: ['iq-m5-167', 'iq-m5-171'], where: 'hall,camp,town', w: .9,
    live: g => { const lead = leadOf(g); return lead && members(g).length >= 3 && Object.keys((g.realm && g.realm.sites) || {}).some(k => ((g.realm.sites[k] || {}).clears || 0) > 0) ? {lead} : null; },
    say: L('Next time they crowd a room, we pull back to the door.', 'wry|Funny how a doorway makes ten of them feel like two.', 'Healer first. Every time. I\'ve learned that much.',
      'If {lead} says give ground, I give ground. No arguing.', 'tense|Their archers had us pinned last time. Not again.', 'We fought better when we all hit the same one.',
      'Somebody keep an eye on the back line. That\'s where they go.', 'wry|I still say we could have held that passage longer.', 'Stepping back a few paces saved us. Nobody likes it, but it did.',
      'The casters go down first. Then we can breathe.', 'Watch the flanks in the bigger rooms. The packs go round.', 'Hold the line, keep the soft ones behind it. Simple.'),
    ex: L(['That pull to the doorway. Whose idea was that?', 'Mine. Ten of them, one door. They had to come to us.'],
      ['tense|They went straight for our healer last fight.', 'They always do. Somebody has to stand in the way.'],
      ['Do you trust {lead}\'s calls in a scrap?', 'More than my own. Haven\'t been wrong yet.'],
      ['Why do we always back off when it gets hairy?', 'To pull together. Then we push again, all at once.'],
      ['wry|You were three rooms ahead of the line again.', 'I was one room ahead. The rest of you were slow.'],
      ['Caster first, or the big one?', 'Caster. The big one can\'t fling fire at your back.']),
    house: L('They say the Company fights like a drilled company now.', 'Heard them talking doorways over supper again.')},
  /* Godhand grows: beds, lodgings, the retainer (iq-m5-169) */
  {id: 'quarter_lit', feat: ['iq-m5-306'], where: 'hall', w: .7,
    live: g => { const h = ((g.clock || 0) % DAY)/HOUR; if (!(h >= 17.5 || h < 1)) return null; const c = hallCondition(g), rk = 'FEDCBAS'.indexOf(String((g.realm && g.realm.rank) || g.rank || 'F'));
      return {k: c <= 0 ? 'ruin' : rk >= 3 ? 'grand' : rk >= 1 ? 'lanes' : 'doors'}; },
    say: L('ruin|wry|Two lanterns and a fire. It is a start.', 'ruin|hopeful|One day there will be lamps down every lane here.', 'ruin|calm|The gate fire keeps the foxes honest.',
      'doors|calm|Someone lit the lantern by the door again.', 'doors|hopeful|A light at every door we have raised. Feels like a home.', 'doors|wry|The novices fight over who gets the taper.',
      'lanes|calm|You can walk the lanes after dark now without a torch.', 'lanes|proud|Lamps down the lanes. Like a proper town.', 'lanes|wry|Moths have found the new lamps.',
      'grand|proud|Look at the Quarter at dusk. Every lane lit.', 'grand|calm|The square glows at night. Folk on the road must see it.', 'grand|wry|More lamps than Greywater, and half the oil bill.'),
    ex: L(['ruin|Is the fire banked?', 'Banked and the lanterns trimmed. Get some sleep.'], ['doors|Who lights the lanterns?', 'The household, at dusk. A novice with a taper.'],
      ['lanes|When did the lanes get lamps?', 'When we cleared them. The Steward said a lane you cannot see is no lane.'], ['grand|Ever miss the dark?', 'No. Not once.'],
      ['grand|Are those lamps burning all night?', 'Till dawn. The watch likes to see who comes.']),
    house: L('doors|The tapers are cut for tonight.', 'lanes|Oil for the lane lamps, a barrel a week.', 'grand|Every lamp in the Quarter lit, and the gate fire too.', 'ruin|Mind the lantern by the founders\' corner, it swings.')},
  {id: 'beds', feat: ['iq-m5-169'], where: 'hall', w: 1,
    live: g => { const R = g.rooms || {}, lodge = LODGINGS.find(k => (R[k] || 0) > 0), beds = (BEDS.barracks[R.barracks || 0] || 0) + LODGINGS.reduce((a, k) => a + ((BEDS[k] || [])[R[k] || 0] || 0), 0), n = Object.keys(g.heroes || {}).length;
      return beds ? {lodge: lodge ? ({bunkhouse: 'the bunkhouse', dormer: 'the Dormer House', captains: 'Captains\' Row', longbarracks: 'the long barracks', keep: 'the keep'})[lodge] : 'the barracks', full: n >= beds} : null; },
    say: L('Every bunk in {lodge} is taken.', 'wry|More faces at breakfast than I can name.', 'Somebody new in the bunk by the door again.', '{lodge} still smells of fresh timber.',
      'Half the guild\'s at home on a retainer. Quiet lot.', 'We used to fit round one table. Look at us now.', 'Can\'t walk the lanes without meeting a stranger in our colours.',
      'tense|More mouths to feed. I hope the Steward\'s counting.'),
    ex: L(['Who are all these people?', 'Ours. The Steward keeps hiring. Learn the names.'],
      ['Are we running out of beds?', 'Near enough. He\'ll want another lodging raised soon.'],
      ['wry|Do the ones at home get paid for sitting about?', 'Half a wage. They\'re on hand when a squad needs them.']),
    house: L('Fresh straw for the new bunks, and quick about it.', 'Another trunk to carry up. Where do they all come from?', 'The lodgings need sweeping twice a day now.')},
  /* captains, squads' standing orders, the Muster board (iq-m5-186) */
  {id: 'muster', feat: ['iq-m5-186'], where: 'hall,town,camp', w: 1.2,
    live: g => { const Q = squads(g); if (!Q.length) return null; const q = Q[(day(g) + Q.length) % Q.length], cap = sqName(q); return cap ? {cap, order: orderKey(q), n: Q.length} : null; },
    say: L('{cap}\'s squad is out on the roads again.', 'The Muster board\'s full of names now.', 'We\'ve got captains. Proper captains.', 'Wonder what the Steward has {cap}\'s lot doing today.',
      'A squad pays its own way now. Out of its own purse.', 'tense|One squad came home short of coin. Resting on half a wage.', 'Good to know there\'s a squad a day behind us.',
      'wry|{cap} giving orders. Who\'d have thought it?', 'Some of the squads just train all week. Lucky them.'),
    ex: L(['Have you seen the Muster board lately?', 'Every squad and its orders. The Steward sets them each morning.'],
      ['Where\'s {cap}\'s squad off to?', 'Wherever the board says. Roads, contracts, or guarding the hall.'],
      ['wry|Do the squads get our renown?', 'One pot for all of them. More squads don\'t make it bigger.'],
      ['Could I captain a squad one day?', 'Level twenty and a head for it. You\'re getting there.']),
    folk: L('Another of those «G» squads came through this morning.', 'Saw a «G» squad drilling outside the walls.'),
    keeper: L('One of your squads ate here last week. Paid out of its own purse, too.', 'Your captains drink less than your heroes. I\'ve noticed.'),
    house: L('The Muster board\'s been changed again. Captains\' orders up.', 'A squad\'s back. Get the kettle on.')},
  /* the UI's waits (iq-m5-184), as people at the hall would know of them: a favour asked, a path to choose, work offered */
  {id: 'waits', feat: ['iq-m5-184'], where: 'hall,town,camp', w: 1.4,
    live: (g, o) => { const R = g.realm || {}; if (R.request && R.request.name) return {k: 'request', rival: R.request.name};
      const me = hero(g, o && o.name); if (me && (me.lv || 1) >= 10 && !me.sub) return {k: 'path'}; return null; },
    say: L('request|{rival} sent word. They want a favour of us.', 'request|tense|A rider from {rival}. Somebody answer it.', 'request|wry|{rival} asking us for help. Whatever next.',
      'path|I need to choose my path soon. I keep putting it off.', 'path|Ten levels in, and now I have to pick a road.', 'path|If I don\'t choose soon, the Steward will choose for me.'),
    ex: L(['request|What does {rival} want with us?', 'A favour. There\'s a time on it, so it won\'t wait long.'],
      ['path|Which path would you take, in my boots?', 'The one that suits you. Not the one that sounds grand.'],
      ['path|tense|What if I pick the wrong path?', 'Then you\'ll be good at the wrong thing. You\'ll still be good.']),
    house: L('request|There\'s a letter on the Steward\'s desk with a guild seal on it.', 'request|A rider from another guild, waiting for an answer.')},
  /* a place's own looks (iq-m5-269, src/world/identity.js): its inn's sign and name, its tavern, its market's stalls and
     goods, remarked on now and then in town by the Company, the townsfolk and the keepers; k the place's country */
  {id: 'own_place', feat: ['iq-m5-269'], where: 'town', w: .7,
    live: (g, o) => { const P = o && o.place && placeById(o.place); if (!P || P.kind === 'camp' || P.kind === 'fair') return null; const I = identityOf(P); if (!I) return null;
      const low = n => String(n).replace(/^The /, 'the ');      /* (said mid-line: "at the Drowned Lantern", never "at The Drowned Lantern") */
      return {k: I.fit, inn: low(I.inn.name), Inn: I.inn.name, tavern: low(I.tavern.name), place: P.name, lay: I.market.layout}; },
    say: L('Did you see the sign over {inn}? Somebody painted that with love.', 'wry|{Inn}. I\'d have called it something else, but the ale\'s decent.',
      'I like {tavern}. Not every tap room looks like that one.', 'merry|They know how to keep a house in {place}.',
      'port|There\'s a ship\'s wheel on the wall in there. Off a real ship, they say.', 'port|wry|Nets on every wall. I keep looking for the fish.', 'port|The stalls here smell of salt and tar.',
      'fen|Eel traps hung up in the tap room. Fen folk waste nothing.', 'fen|The reeds on the floor in there are fresh. Smells like the marsh.', 'fen|wry|Eels on every stall. Eels for supper, I expect.',
      'mine|The lamps over the bar are miners\' lamps. Still smell of the pit.', 'mine|There\'s ore on half the stalls. And soot on all of them.', 'mine|wry|Even the beams in there are black.',
      'frost|Antlers over the door, furs on the walls. Warm in there, at least.', 'frost|The stalls here sell more fur than food.', 'frost|wry|I counted the antlers. I stopped at twenty.',
      'capital|Panelled walls and brass. You could eat off the floor.', 'capital|Saffron, silk, spices. I can\'t afford the smell of that market.', 'capital|wry|A tavern with carpets. Mind your boots.',
      'lowland|Market day here is a proper one. Apples, cloth, the lot.', 'lowland|The trestles are out in the square. Busy.', 'weald|Everything on those stalls was grown, not made.'),
    ex: L(['Have you been in {inn} yet?', 'Not yet. The sign\'s enough to bring me in.'], ['What\'s {tavern} like?', 'Loud, warm and cheap. What more is there?'],
      ['port|Why the ship\'s wheel on the wall?', 'Every house on the coast has one. Or says it has.'], ['fen|Is that an eel trap over the bar?', 'It is. Don\'t ask what\'s in it.'],
      ['mine|Why\'s it so dark in there?', 'Soot. A hundred years of it. They like it that way.'], ['frost|Who shot all those stags?', 'Somebody\'s grandfather, and his grandfather.'],
      ['capital|Is that real brass on the bar?', 'Polished every morning, by the look.'], ['lowland|Anything worth buying in the market?', 'Apples. Always apples.'],
      ['weald|Do they sell anything that isn\'t green?', 'Bread. Sometimes.']),
    folk: L('You\'ll want {inn}. Best beds in {place}.', 'Mind the step at {tavern}. Everyone falls down it once.', 'port|Fresh off the boats, the fish on our stalls. Every morning.',
      'fen|Best eels in the fen, our market.', 'mine|Need a pick? Our stalls sell the best this side of the Reach.', 'frost|Our furs keep you alive up here. Buy two.',
      'capital|Our market has spices from across the sea.', 'lowland|Market day\'s the day to be here.', 'weald|Everything here grew on a branch this year.'),
    keeper: L('Welcome to {inn}. Mind the sign, it swings in a wind.', 'That sign\'s been over the door longer than I have.', 'The house has had that name since my grandmother\'s time.')},
  /* a sight the Company stopped at on the way, a day or two since (iq-m5-309, sim/sights.js): talked of in town, at a
     camp or at the hall by the Company, the townsfolk and the keepers (k: the sight; the lines without one fit any) */
  {id: 'sight', feat: ['iq-m5-309'], where: 'town,camp,hall', w: .9,
    live: g => { const q = lastSight(g, 3); return q && q.S ? {k: q.id, sight: q.S.name.replace(/^The /, 'the ')} : null; },
    say: L('Good to stop and look at something that isn\'t trying to kill us.', 'wry|My legs liked that stop more than the rest of me did.', 'I\'d go back there. Not in a hurry, but I would.',
      'awed|Some places just make you go quiet. That was one.', 'Glad the Steward called a halt there.', 'wry|An hour off the road and I feel a year younger.',
      'ninemaids|Eight stones. I counted eight. I\'ll swear to it.', 'ninemaids|awed|The air inside that ring was warmer. I\'m not imagining it.', 'ninemaids|Who drags nine great stones up a hill? And why?',
      'ninemaids|wry|Nobody\'s counted nine twice. I believe it now.', 'ninemaids|The grass doesn\'t grow in the middle of the ring. Odd, that.',
      'ashlow|gloomy|All those mounds. All those names worn off the stones.', 'ashlow|Somebody ought to keep that field better.', 'ashlow|tense|The plough still turns up arrowheads there.',
      'ashlow|I straightened that old standard. Felt like the least we could do.', 'ashlow|Quiet field. Too quiet, given what happened on it.',
      'kellwood|That hermit knew more about the road than any innkeeper.', 'kellwood|wry|He blessed my boots. They still leak.', 'kellwood|I liked the old man. Hope the winter\'s kind to him.',
      'kellwood|Water from his spring was the best I\'ve had all year.', 'kellwood|wry|He wouldn\'t take a coin. Took the bread, mind.',
      'whitehorse|You can see half the Heartland from the horse\'s eye.', 'whitehorse|My knees still ache from that down.', 'whitehorse|wry|Chalk in my boots, chalk in my hair, chalk in my supper.',
      'whitehorse|awed|Nobody knows who cut it. Think about that.', 'whitehorse|The Ashcombe folk scour it every summer. Kind of them to let us help.',
      'gulllighthouse|A hundred steps up that tower. I counted every one.', 'gulllighthouse|awed|You could see the curve of the world from that gallery.', 'gulllighthouse|wry|The keeper\'s tea was stronger than his lamp.',
      'gulllighthouse|Imagine keeping that light every night, alone.', 'gulllighthouse|You can see the old light on the point from that rock. It looks small. And dark.',
      'blacksands|gloomy|That wreck has a bad feel to it.', 'blacksands|Black sand. I\'ve never seen the like.', 'blacksands|tense|Nobody in Saltmere would say what she carried. I noticed.',
      'blacksands|wry|I\'ll be shaking that sand out of my boots till Hearthfall.', 'blacksands|Her ribs stand up out of the beach like a whale\'s.',
      'beaconhill|You can see three counties from that hill. I believe it now.', 'beaconhill|That hearth looked used. Recently.', 'beaconhill|awed|Every hill along the march had one, once.',
      'beaconhill|wry|Good wind up there. Took my hat to Millbrook.', 'beaconhill|I\'d like to see them all lit at once. From a distance.',
      'drownedtower|gloomy|A whole church under that water. Pews and all, I expect.', 'drownedtower|tense|I heard something under the pool. Don\'t look at me like that.', 'drownedtower|The stones of the churchyard wall stick up out of the water. Horrible.',
      'drownedtower|awed|Still standing, after all this time in the fen.', 'drownedtower|wry|I\'ve had dryer feet in a river.',
      'slaggiant|Who builds a man out of slag? And why so big?', 'slaggiant|wry|I left him a lump of coal. Seemed rude not to.', 'slaggiant|tense|His hand moved. I\'m not saying it again.',
      'slaggiant|Blue glass for eyes. They catch the light like they\'re looking.', 'slaggiant|awed|A hundred years he\'s stood there, the carters say.',
      'wykehall|Whoever lived at Wyke Hall, they had a fine view and bad luck.', 'wykehall|tense|Something had been sleeping in that cellar. Something big.', 'wykehall|wry|A roof would have helped the place. Just a thought.',
      'wykehall|gloomy|Burnt in the old wars, they say. You can still smell it in the stone.', 'wykehall|That chimney won\'t stand another winter.',
      'gullhole|The whole roof of that cave shone in the lantern light.', 'gullhole|tense|I kept one eye on the tide the whole time.', 'gullhole|wry|Wreckers had good taste in hiding places.',
      'gullhole|Iron rings in the rock. Boats tied up in there once.',
      'stbrede|awed|I said the saint\'s name at the old altar. Felt right.', 'stbrede|tense|That yard does not sleep easy.', 'stbrede|A gable and a window and nothing else. Still a church, somehow.',
      'stbrede|gloomy|Somebody should come and put the yard to rights.', 'stbrede|wry|Not many chapels fight back.',
      'pennythorn|Every one of those flints was a sheep somebody knew by name.', 'pennythorn|wry|I came away with wool on me. All of me.', 'longfish|awed|A sea beast, on a hilltop. What was this place before?', 'longfish|Ribs you could ride a horse between.',
      'rollinghut|She had all the dogs on the bed. I got the step.', 'rollinghut|wry|It faces a different way every time you look.', 'hillboat|They hang their washing off the keel. I like that.', 'hillboat|wry|I hit my head on that beam. Everybody does.',
      'mizmaze|You can see the middle the whole time. It still takes an hour.', 'mizmaze|gloomy|I thought about somebody all the way round. I hadn\'t meant to.', 'kitedown|That little one flew hers better than I ever will.', 'kitedown|awed|A dozen kites up, and not a sound but the string.',
      'emptycage|tense|There was a fresh flower in it. Who\'d climb up there?', 'emptycage|They gave the fellow a grand view, at any rate.', 'singingwall|She made us each tell them our name. I felt I\'d been introduced.', 'singingwall|wry|I bowed to a beehive. I\'d do it again.'),
    ex: L(['Did you get anything out of that stop?', 'A rest and a good look. That\'s plenty.'], ['wry|Was that worth the walk off the road?', 'Ask your feet. Mine say yes.'],
      ['Think we\'ll stop there again?', 'Not this month. The Steward keeps a tally.'],
      ['ninemaids|How many stones did you count?', 'Nine. Then eight. Then I stopped counting.'], ['ninemaids|tense|Did the ring feel strange to you?', 'Like walking into a room where someone\'s just stopped talking.'],
      ['ashlow|Who fought at Ashlow, anyway?', 'The old kings against the northern host. Long before any of us.'], ['ashlow|gloomy|Do you think anyone visits those graves?', 'The plough does. And now us.'],
      ['kellwood|What did the hermit tell you?', 'Which inns water the ale. And a tale I\'ll not repeat.'], ['kellwood|Why does a man live alone in a wood like that?', 'Peace and quiet. I envied him a little.'],
      ['whitehorse|Who cut that horse into the hill?', 'Nobody knows. Older than Ashcombe, older than the road.'], ['whitehorse|wry|Did you enjoy the scouring?', 'I enjoyed the cider after it.'],
      ['gulllighthouse|Why did they build a new light, anyway?', 'The old one on the point went dark. Nobody likes to say why.'], ['gulllighthouse|wry|Did the keeper charge you for the stairs?', 'A coin up. Nothing down. Fair.'],
      ['blacksands|What do you think she carried?', 'Nothing good, by the way they all went quiet.'], ['blacksands|tense|Did you feel watched down on those sands?', 'Every step. I put it down to the gulls.'],
      ['beaconhill|Who lit the beacons, in the old days?', 'The march wardens. One hill to the next, all the way to the capital.'], ['beaconhill|Why would that hearth still be warm?', 'Shepherds, I expect. I hope.'],
      ['drownedtower|How does a church sink like that?', 'The fen takes everything, slowly. A church just takes longer.'], ['drownedtower|tense|Did you hear the bell?', 'I heard the water. Let\'s leave it at that.'],
      ['slaggiant|Is he meant to be anyone?', 'The carters say he\'s the first furnace master. The furnace men say he\'s just big.'], ['slaggiant|wry|Did he move, or did you?', 'Ask me again when we\'re past Ashby.']),
    folk: L('You stopped up at {sight}? Few bother these days.', 'My gran used to take us to {sight} every summer.', 'They say there\'s luck in a visit to {sight}.', 'ninemaids|Don\'t count the stones. It never comes out right.',
      'ashlow|My grandfather ploughed Ashlow field. Said it gave him bad dreams.', 'kellwood|The old man in Kell Wood blessed my cart once. Not a wheel lost since.', 'whitehorse|We scour the horse every summer. You\'d be welcome.',
      'gulllighthouse|The keeper up at the light hasn\'t been to market in ten years.', 'blacksands|Keep off those black sands after dark. That\'s all I\'ll say.', 'beaconhill|My father saw the beacon hill lit once. Said it meant nothing good.',
      'drownedtower|They rang that bell for my grandmother\'s wedding, before the water came.', 'slaggiant|Leave the old man a coal on the way past. Everybody does.'),
    keeper: L('Been up to {sight}? Then you\'ve earned a drink.', 'Folk who stop at {sight} always come in thirsty.', 'kellwood|If you see the hermit again, take him a loaf from me.', 'gulllighthouse|You walked out to the light? He\'ll have told you about the old one, then.', 'slaggiant|The carters drink to the Slag Giant in here. Join them.')},
  /* somebody asks for the guild at a sight near by, and what came of it (sim/sightasks.js): the Company, the town that
     asked and its keepers (k: the sight and the ask, `gullhole_fisher`; st: asked, helped, beaten) */
  {id: 'sight_ask', feat: ['iq-m5-460'], where: 'town,camp,hall', w: 1.1,
    live: (g, o) => { const N = askNow(g), q = lastSight(g, 4), v = (S, k, st) => o && o.place && o.place !== S.near ? null : {k: S.id + '_' + k, st, sight: S.name.replace(/^The /, 'the '), town: (placeById(S.near) || {}).name};
      return q && q.S && q.ask && !(N && N.S === q.S) ? v(q.S, q.ask, 'helped') : N ? v(N.S, N.A.k, q && q.S === N.S && q.won === false ? 'beaten' : 'asked') : null; },
    say: L('asked|Somebody in {town} is waiting on us. I don\'t like to keep them waiting.', 'asked|If we pass {sight}, we stop. That\'s only decent.', 'asked|wry|Nobody ever asks us to go somewhere warm and dry.', 'asked|{town} asked for us by name, did you hear?',
      'helped|I slept better after {sight}. Funny, that.', 'helped|That was worth the walk. {town} won\'t forget it.', 'helped|wry|No crowd, no trumpets. I liked it.',
      'beaten|tense|We\'ll go back to {sight}. Better rested, and with our eyes open.', 'beaten|gloomy|They\'re still waiting in {town}. That sits badly with me.',
      'gullhole_fisher|asked|tense|Low water in the dark, alone, with a light. That man has some nerve.', 'gullhole_fisher|asked|The tide comes in on that man twice a day. Twice.', 'gullhole_fisher|helped|Did you see his sister\'s face? That was my pay.', 'gullhole_fisher|helped|awed|A stair cut in the living rock, and nobody knew. What else is under that coast?',
      'gullhole_takings|asked|A whole load, never fetched. So what happened to whoever hid it?', 'gullhole_takings|helped|wry|Dry torches out of a sea cave. I\'ll take that kind of luck.', 'gullhole_takings|helped|gloomy|That bell belonged to a ship. She had people on her.',
      'gullhole_drowned|asked|tense|I don\'t like things that come out of water on two legs.', 'gullhole_drowned|helped|gloomy|The drowned walk in with the water. I\'ll not forget that.', 'gullhole_drowned|helped|They lay still, after. I think they were glad of it.',
      'ninemaids_ram|asked|A sheep that will not cross a field knows something about the field.', 'ninemaids_ram|helped|wry|Six of us, and it took all six to lift one ram.', 'ninemaids_ram|helped|awed|A tenth. All those years of counting, and she was lying in the grass.', 'ninemaids_wolves|asked|tense|I don\'t mind wolves. I mind not being able to tell which ones are stones.', 'ninemaids_wolves|helped|The lambs were out on the rise before we were down off it.', 'blacksands_hold|asked|tense|A lantern does not go up and down by itself.', 'blacksands_hold|helped|gloomy|All that time on watch, and nobody ever told it to stand down.', 'blacksands_hold|helped|So that is where it all went. Under the cliffs. The whole cargo.', 'blacksands_scavengers|asked|Robbing a wreck is one thing. Robbing a carter of his boots is another.', 'blacksands_scavengers|helped|wry|I have never been so pleased to give a man his own boots.', 'wykehall_book|asked|Who lights a fire in a house with no roof?', 'wykehall_book|helped|awed|He had kept the livery. Folded in a box all those years, and on for one evening.', 'wykehall_book|helped|They read the names out that night. All of them. Even the cats.', 'wykehall_beasts|asked|If the horse won\'t go past, I am inclined to believe the horse.', 'wykehall_beasts|helped|Two carts, and nobody killed. That could have gone the other way.',
      'ashlow_ring|asked|Third stone or third row. Well, we\'ve six pairs of eyes.', 'ashlow_ring|helped|She said his name to him before she\'d let us put the ring down.', 'ashlow_ring|helped|awed|Reading a stone with your thumb. I\'ll remember that when mine are gone.', 'ashlow_robbers|asked|tense|I\'ve no patience with a man who digs up another man.', 'ashlow_robbers|helped|I trod that turf down myself. Nobody will know which one it was.', 'whitehorse_hoof|asked|A horse with a hole in his foot. We\'ve ridden worse.', 'whitehorse_hoof|helped|awed|Those steps were worn hollow. Somebody went down there for a very long time.', 'whitehorse_scour|asked|wry|I\'ve been asked to fight a dragon and asked to weed a horse. I know my limits.', 'whitehorse_scour|helped|You could see him from the road as we left. We did that.', 'whitehorse_scour|helped|wry|There\'s still chalk coming out of my ears.', 'beaconhill_fire|asked|tense|A fire on a hill with nobody by it. Somebody wants it looked at.', 'beaconhill_fire|helped|I didn\'t like putting it out. It was a good fire.', 'beaconhill_watch|asked|A boy, a hill and a barrel of oil. We had better hurry.', 'beaconhill_watch|helped|awed|One after another, to the edge of the world. I\'d have stayed till morning.',
      'drownedtower_toll|asked|tense|A bell with no wind. I would rather it was wind.', 'drownedtower_toll|helped|awed|It stopped when we came. As if it had been waiting for somebody.', 'drownedtower_toll|helped|A dry stair under a wet church. Whoever built that knew what was coming.', 'drownedtower_lights|asked|If I follow a light off a board, sit on me.', 'drownedtower_lights|helped|gloomy|It looked like my mother. With a lamp. I have not told anyone that.', 'drownedtower_lights|helped|wry|I have been led astray by better lights than those.', 'gulllighthouse_lamp|asked|tense|Three boats, and the dark. How far is it to Gullhaven?', 'gulllighthouse_lamp|helped|awed|You wind a handle, and out there three men turn for home.', 'gulllighthouse_lamp|helped|He would not let us look at that leg until the thing was turning.', 'gulllighthouse_wreckers|asked|There is one stair up. I like a place with one stair.', 'gulllighthouse_wreckers|helped|wry|A hundred steps in mail, and then us at the top of them. I nearly felt sorry.', 'stbrede_grave|asked|gloomy|Earth thrown out, not in. I keep thinking about that.', 'stbrede_grave|helped|They were only trying to show somebody. It took them eleven years.', 'stbrede_grave|helped|I held the lantern while he filled it in. He talked to him the whole time.', 'stbrede_vigil|asked|Sit still, mind a candle, be polite. I can do that.', 'stbrede_vigil|helped|awed|One of them nodded back.', 'stbrede_vigil|helped|gloomy|I looked for faces I knew. I expect we all did.',
      'pennythorn_flock|asked|tense|Sheep that won\'t walk past a hole. I\'d listen to the sheep.', 'pennythorn_flock|asked|Forty ewes standing in a row, looking at nothing. I want to see that.', 'pennythorn_flock|helped|They went by it as if it had never been there. Not one looked back.', 'pennythorn_flock|helped|wry|I\'ve been herded by a dog today. Me.',
      'pennythorn_strings|asked|Who steals a stone on a string?', 'pennythorn_strings|asked|wry|We\'re going to sit under a tree and catch a thief. Nobody tell the other guilds.', 'pennythorn_strings|helped|A spoon, a thimble, nine stones and a lamp. It keeps a better house than I do.', 'pennythorn_strings|helped|I tied one up for somebody. I\'ll not say who.',
      'longfish_diggers|asked|tense|It knocks when they dig. So it can hear them.', 'longfish_diggers|asked|How does a fish that size get up a hill?', 'longfish_diggers|helped|There was a wind coming out from behind her. A cold one, out of solid chalk.', 'longfish_diggers|helped|wry|I\'ve been inside a fish. Put it on my stone.',
      'longfish_measure|asked|wry|Hired to hold one end of a string. We\'ve come up in the world.', 'longfish_measure|asked|Two men, one fish and a cellar of beer. I\'ve seen wars start on less.', 'longfish_measure|helped|wry|They were both wrong, and both furious. A perfect day.', 'longfish_measure|helped|She had a whole sea to herself, once. And we paced her out in boots.',
      'rollinghut_night|asked|tense|Three times round, then the step creaks. She said it as if it was the weather.', 'rollinghut_night|asked|She sleeps up there alone with that outside. I couldn\'t.', 'rollinghut_night|helped|The dogs slept. That\'s how I knew it was over.', 'rollinghut_night|helped|awed|All that time, and she\'d parked on its doorstep.',
      'rollinghut_roll|asked|How do you lose a house?', 'rollinghut_roll|asked|wry|On wheels, on a hill, by a pond. I can see how this ends.', 'rollinghut_roll|helped|wry|I\'ve pushed a kitchen up a hill. With the kettle still on.', 'rollinghut_roll|helped|My boots will be dry by winter.',
      'hillboat_lamp|asked|tense|A lamp that walks into a cliff and doesn\'t come out.', 'hillboat_lamp|asked|Nobody carries a light that low unless they don\'t want it seen.', 'hillboat_lamp|helped|There\'s a door down there. The sea shuts it twice a day.', 'hillboat_lamp|helped|Whoever it was, one leg drags. Remember that.',
      'hillboat_tar|asked|A boat that lets in the rain. That\'s the wrong way up for a boat.', 'hillboat_tar|asked|wry|Paid in soup. I\'ve worked for worse.', 'hillboat_tar|helped|I have tar in places I can\'t mention.', 'hillboat_tar|helped|Ten of them round that table, counting the goat. I\'d live there.',
      'mizmaze_child|asked|tense|There\'s nothing there to hide behind. That\'s what I can\'t get past.', 'mizmaze_child|asked|A child doesn\'t just stop being in a field.', 'mizmaze_child|helped|She\'d fallen asleep down there. She said it was warm.', 'mizmaze_child|helped|awed|You walk all the way in, and the ground rings hollow. What is under it?',
      'mizmaze_recut|asked|Every line of it cut again by hand, on somebody\'s knees. For how many hundred years?', 'mizmaze_recut|asked|wry|Bring knees you don\'t need, they said.', 'mizmaze_recut|helped|It comes up so white. As if it was drawn this morning.', 'mizmaze_recut|helped|I don\'t know what I walked in with. I didn\'t walk out with it.',
      'kitedown_fell|asked|Forty feet of silk, and nobody saw where it landed.', 'kitedown_fell|asked|They talk about that kite like a daughter.', 'kitedown_fell|helped|It came down on the one patch of hill with nothing under it.', 'kitedown_fell|helped|tense|I dropped a stone in after it. I\'m still waiting.',
      'kitedown_eye|asked|A basket. Under a kite. With one of us in it.', 'kitedown_eye|asked|wry|I weigh more than I look. I weigh far more than I look.', 'kitedown_eye|helped|Rings inside rings, from up there, and doors nobody had noticed.', 'kitedown_eye|helped|awed|The whole county, and it was so quiet.',
      'emptycage_shut|asked|tense|Shut for the first time in sixty years. And it said good morning.', 'emptycage_shut|asked|I don\'t believe in ghosts. I believe in locks. Somebody shut that one.', 'emptycage_shut|helped|A boy, a dare and a crow. I\'ve been that young.', 'emptycage_shut|helped|That letter had been sewn in there all this time. In his own hand.',
      'emptycage_hinge|asked|Who leaves an oil pot out for strangers, with a feather?', 'emptycage_hinge|asked|A long hill, the note said. Somebody old, then.', 'emptycage_hinge|helped|It swung without a sound. That felt like manners.', 'emptycage_hinge|helped|tense|I never took my eyes off that post. And there it was.',
      'singingwall_quiet|asked|She knows every hive by its note. Seven of them have stopped.', 'singingwall_quiet|asked|Bees don\'t leave without a reason.', 'singingwall_quiet|helped|They\'d found themselves a better house. Under ours.', 'singingwall_quiet|helped|wry|There\'s honey in my boots. It was worth it.',
      'singingwall_swarm|asked|wry|She wants somebody steady. We all looked at our boots.', 'singingwall_swarm|asked|Speak kindly to them. I\'ve had worse orders.', 'singingwall_swarm|helped|They were warm. Like holding a sleeping cat that hums.', 'singingwall_swarm|helped|I told them all our names. It seemed only right.'),
    ex: L(['asked|Are we going up to {sight}, then?', 'If the road lets us. They asked, didn\'t they?'], ['helped|Do you think they\'ll be all right in {town} now?', 'Better than they were yesterday. That\'ll do.'], ['beaten|tense|What went wrong at {sight}?', 'We went in tired. We won\'t do that twice.'],
      ['gullhole_fisher|helped|Would you have sat there in the dark with those things?', 'With a stair at my back? I\'d have been up it like a cat.'], ['gullhole_takings|helped|Why did they never come back for it?', 'Somebody put the light out on them, for once.'], ['gullhole_drowned|asked|gloomy|Why do they come back up?', 'Nobody ever put them down properly.'],
      ['ninemaids_ram|helped|Do you think anybody will stand her up again?', 'I think she lay down on purpose. Let her be.'], ['blacksands_hold|helped|gloomy|Did it know the ship was gone?', 'It knew it had been told to watch. I think that was all it knew.'], ['wykehall_book|helped|What will he do now, old Piers?', 'Edith has a room, and a hearth with a roof over it. He has asked to lay the fire.'], ['wykehall_beasts|asked|tense|How many, would you say?', 'One would do. There is never one.'],
      ['ashlow_ring|helped|Would you want your name on a stone?', 'I\'d want somebody who came to look for it.'], ['ashlow_robbers|asked|gloomy|What do they even find in there?', 'Nothing worth a man\'s sleep, I hope.'], ['whitehorse_hoof|helped|Do you think whoever cut the horse cut the stair?', 'I think the horse is there so you\'d know where the stair was.'], ['whitehorse_scour|helped|wry|Which bit did you do?', 'The back end. I drew the short straw.'], ['beaconhill_fire|helped|Three nights running, and nobody came up to look?', 'They ran the first night. After that they shut the door.'], ['beaconhill_watch|helped|Did you count the ones that answered?', 'I got to five and then I just looked.'],
      ['drownedtower_toll|helped|Who do you think was ringing it?', 'Somebody who wanted the door found. I can\'t blame them.'], ['drownedtower_lights|asked|What did the eel men see?', 'They won\'t say. So it was somebody.'], ['gulllighthouse_lamp|helped|Could you live up there?', 'For a week. Then I\'d start naming the gulls.'], ['gulllighthouse_wreckers|helped|Did the ship ever know?', 'No. I rather like that.'], ['stbrede_grave|asked|tense|What gets a man up after eleven years?', 'Something he forgot to say.'], ['stbrede_vigil|helped|Were you frightened?', 'For about as long as it takes to nod.'],
      ['pennythorn_flock|asked|Why won\'t the dog go near it?', 'He\'s smelt it. We haven\'t yet.'], ['pennythorn_flock|helped|Who cut those steps, in there?', 'Somebody, long before that thing moved in.'],
      ['pennythorn_strings|asked|What does the flint do, once it\'s hung?', 'It knocks. And you know somebody remembered.'], ['pennythorn_strings|helped|Did you see its face when we climbed up?', 'Like a clerk caught at the ale.'],
      ['longfish_diggers|asked|What knocks back at a pick?', 'Something with a reason to be let out. Or a reason to be left.'], ['longfish_diggers|helped|Was she lying on that hollow all along?', 'Like a cat on a warm step.'],
      ['longfish_measure|asked|What did they bet on it?', 'Enough beer that nobody trusts his own thumb.'], ['longfish_measure|helped|Did you count the skull?', 'The clerk counted the skull. Nobody argued with the clerk.'],
      ['rollinghut_night|asked|Why doesn\'t she just move the hut?', 'Would you, if it only wanted to come in?'], ['rollinghut_night|helped|Were you frightened?', 'I had my back to the wheel. Ask the wheel.'],
      ['rollinghut_roll|asked|Did she put a stone under the wheel?', 'She says she did. She says the hut moved the stone.'], ['rollinghut_roll|helped|How was the tea?', 'Pond. Mostly pond.'],
      ['hillboat_lamp|asked|Could it be fishermen?', 'Then why does the family who fish it want us?'], ['hillboat_lamp|helped|Why didn\'t we follow it in?', 'Because the tide was coming, and I like breathing.'],
      ['hillboat_tar|asked|How did she get up there at all?', 'One very bad night, they say. And nobody ever carried her down.'], ['hillboat_tar|helped|Did you hit the beam?', 'Everybody hits the beam.'],
      ['mizmaze_child|asked|Why did they keep to the path, looking for her?', 'Would you be the one to cut across?'], ['mizmaze_child|helped|What was the first thing her mother said?', 'Nothing, for a good while.'],
      ['mizmaze_recut|asked|What happens if nobody cuts it?', 'In ten years it\'s grass. In twenty it never was.'], ['mizmaze_recut|helped|What\'s the tile for?', 'They don\'t know. They\'ve kept it safe for whoever does.'],
      ['kitedown_fell|asked|What brings a kite down like that?', 'No wind. All at once, over that one spot.'], ['kitedown_fell|helped|Would you have gone down that hole?', 'For a kite? Ask me when it\'s for something else.'],
      ['kitedown_eye|asked|What if the string goes?', 'Then you\'ll see the next county too.'], ['kitedown_eye|helped|What was it like up there?', 'Ask me when the ground stops moving.'],
      ['emptycage_shut|asked|What do you think is in it?', 'Somebody who wishes they weren\'t.'], ['emptycage_shut|helped|Did you tell his mother?', 'He begged me not to. So I told her he\'d been brave.'],
      ['emptycage_hinge|asked|Who\'d look after a thing like that?', 'Somebody who minds that it was ever used.'], ['emptycage_hinge|helped|Who left it there for us?', 'I looked at the grass. No feet but ours.'],
      ['singingwall_quiet|asked|Do they really have to be told the news?', 'Would you stay, if nobody told you anything?'], ['singingwall_quiet|helped|Whose cellar is it?', 'Nobody\'s. That\'s what worries me.'],
      ['singingwall_swarm|asked|What do you say to a swarm?', 'The truth, she says. Quietly.'], ['singingwall_swarm|helped|Not one sting?', 'One. I\'ll not say where.']),
    folk: L('asked|You\'re the guild? Then you\'ve heard about {sight}. Please go.', 'helped|That was you, up at {sight}? Your money\'s no good here.', 'beaten|You tried. That\'s more than anybody else did.',
      'gullhole_fisher|asked|Col Tarrow\'s boat is still tied under the rock. It\'s been bumping there all night.', 'gullhole_fisher|helped|Col\'s home! Walked up the quay as if he\'d been out for bread.', 'gullhole_takings|helped|They\'re hanging the bell on the quay. My father knew the sound of it.',
      'gullhole_drowned|asked|We don\'t let the children on the shingle now. Not after dark.', 'gullhole_drowned|helped|First night in weeks I\'ve heard nothing on the shingle but shingle.',
      'ninemaids_ram|asked|Isolde is up there calling that ram till dark. You can hear her from the wells.', 'ninemaids_ram|helped|Ten! My gran always said ten, and we all laughed at her.', 'ninemaids_wolves|helped|I took the flock over the rise this morning and never looked behind me once.', 'blacksands_hold|asked|I have seen that light. I shut the shutter and I went to bed.', 'blacksands_hold|helped|No light on the strand last night. First time since the storm.', 'blacksands_scavengers|helped|My lad\'s boots came back! With somebody else\'s socks in them.', 'wykehall_book|asked|There is smoke from Wyke Hall of an evening. No Wyke has lived there in sixty years.', 'wykehall_book|helped|My grandmother is in that book. Second laundry maid. It says she sang.', 'wykehall_beasts|helped|The horse went by the drive this morning without so much as an ear.',
      'ashlow_ring|asked|Hester Vane is at Ashlow every clear day. She can\'t read them. She won\'t say so.', 'ashlow_ring|helped|Hester came back from Ashlow and slept the clock round. First time since he went.', 'ashlow_robbers|helped|They\'ve filled it in at Ashlow. You\'d have to know where to look.', 'whitehorse_hoof|asked|He\'s put his foot through! In all my days I never heard of such a thing.', 'whitehorse_scour|asked|I\'d be up there scouring if I could stand up without sneezing.', 'whitehorse_scour|helped|Have you seen him? White as a tooth! You can see him from my back step.', 'beaconhill_fire|asked|My bag\'s been packed by the door since the first night it burned.', 'beaconhill_fire|helped|No fire on the hill last night. I got up twice to make sure.', 'beaconhill_watch|helped|I saw it! I saw ours go up, and then I saw the next one!',
      'drownedtower_toll|asked|I\'ve wool in my ears and I can still hear it.', 'drownedtower_toll|helped|Three nights I\'ve slept. Three! And the nets came up whole.', 'drownedtower_lights|helped|There\'s lanterns all down the boards now. Proper ones.', 'gulllighthouse_lamp|asked|It\'s dark up there. It\'s never dark up there.', 'gulllighthouse_lamp|helped|My husband was in the second boat. That\'s all. I only wanted to say.', 'gulllighthouse_wreckers|helped|They came down past my door with their hands tied. All hundred steps of it.', 'stbrede_grave|asked|Ned Harrow, was it? He owed my father a spade.', 'stbrede_grave|helped|Corin\'s put a new stone up for Ned. Says he earned it.', 'stbrede_vigil|helped|You could see the candles from the mill. All night. I sat and watched them.',
      'pennythorn_flock|asked|Tam\'s been up there three nights. Take him some bread, if you\'re going.', 'pennythorn_flock|helped|The flock\'s down! You can hear the whole hill ringing.', 'pennythorn_strings|asked|My father\'s flint hung up there eleven years. It\'s one of the nine.', 'pennythorn_strings|helped|They\'ve tied them all back. I went up and listened. That\'s his, that low one.',
      'longfish_diggers|asked|My brother works that face. He\'s been home two days and he won\'t say why.', 'longfish_diggers|helped|They\'re cutting again up at the Fish. I never thought I\'d be glad of the noise.', 'longfish_measure|asked|I\'ve sixpence on the short man. Don\'t tell him.', 'longfish_measure|helped|Neither of them won! The whole street drank it instead.',
      'rollinghut_night|asked|Old Dorcas won\'t come down to us at night. She says it would be rude to the dogs.', 'rollinghut_night|helped|Dorcas slept till noon! The dogs came down to find somebody to tell.', 'rollinghut_roll|asked|It went past my window. I waved.', 'rollinghut_roll|helped|Up it came with your lot behind it, and smoke still coming out of the chimney.',
      'hillboat_lamp|asked|My grandfather saw that lamp. Same place. He would never say more.', 'hillboat_lamp|helped|So there is a door. My grandfather wasn\'t drunk, then. Not that night, anyway.', 'hillboat_tar|asked|They\'ve got pans under every seam. It sounds like a band.', 'hillboat_tar|helped|Dry as a bone, Peg says. And the little one tarred the goat.',
      'mizmaze_child|asked|Every mother in the street has her door shut today.', 'mizmaze_child|helped|Little Posy\'s home, and telling everybody about a long room. Nobody sleeps tonight.', 'mizmaze_recut|asked|My gran cut the third ring. It\'s our ring. Mind how you go on it.', 'mizmaze_recut|helped|You did our ring! Straight as she ever had it.',
      'kitedown_fell|asked|The great dragon\'s down. The children have been crying since dinner.', 'kitedown_fell|helped|She\'s flying again! I could see her from the bread oven.', 'kitedown_eye|asked|They sent the goat up last week. It hasn\'t been the same goat since.', 'kitedown_eye|helped|I saw one of you up there! As small as a lark.',
      'emptycage_shut|asked|I went round by the long road. I\'m not ashamed of it.', 'emptycage_shut|helped|It was the baker\'s boy! He\'s to clean ovens till the spring.', 'emptycage_hinge|asked|It\'s creaked since the wind went round. You can hear it from the mill.', 'emptycage_hinge|helped|It\'s stopped creaking. I hadn\'t known how much I minded.',
      'singingwall_quiet|asked|Sister Averil hasn\'t sung for five days. She\'s listening.', 'singingwall_quiet|helped|You can hear the whole wall again from the ford, when the wind\'s right.', 'singingwall_swarm|asked|They came over the roofs like smoke. Straight for the pear tree.', 'singingwall_swarm|helped|They\'re home, and nobody stung but the clerk. Everybody\'s pleased.'),
    keeper: L('asked|You\'ll be going up to {sight}? I\'ll keep something hot for you.', 'helped|The whole house is drinking to you tonight. Sit down.', 'gullhole_fisher|asked|His sister sits in here by the window. She hasn\'t touched her cup.', 'gullhole_fisher|helped|Col had three bowls of stew and then fell asleep in the fourth.',
      'ninemaids_ram|helped|Isolde has stood the whole room a drink and the ram is tied up outside. Mind him.', 'blacksands_scavengers|asked|If a man offers you ship\'s nails in here, tell me which one he is.', 'wykehall_book|helped|Old Piers waited at table here last night. Nobody asked. I never saw it done better.',
      'ashlow_ring|helped|Hester Vane told the whole room about him. We were all sorry when she stopped.', 'whitehorse_scour|helped|There\'s a white boot-mark on every stair I own. I\'m leaving them.', 'beaconhill_watch|asked|The miller\'s in here twice a night to look at that hill from my window.',
      'drownedtower_lights|asked|Two of my regulars walked into that pool sober. That\'s what worries me.', 'gulllighthouse_lamp|helped|Old Absalom\'s in here with his leg on a chair, complaining about the light.', 'stbrede_vigil|asked|I\'d sit up with Corin myself, only I\'ve the house to mind. So everybody says.',
      'pennythorn_flock|helped|Tam Fold paid his slate today. All of it. What did you do to him?', 'pennythorn_strings|helped|Ede has her thimble back. She\'s told everybody twice.', 'longfish_diggers|asked|Job Clunch bought a round and didn\'t drink his. That\'s how bad it is.', 'longfish_measure|helped|That was my beer they wagered. I\'ve never sold so much so fast.',
      'rollinghut_night|helped|She sent a cheese down for you. I\'d eat it outdoors.', 'rollinghut_roll|asked|That hut\'s been in the pond more often than the ducks.', 'hillboat_lamp|asked|Folk have started closing their shutters on that side.', 'hillboat_tar|helped|Peg brought a whole crab up for you. It hasn\'t quite finished moving.',
      'mizmaze_child|helped|No, put it away. You\'ll not pay for a thing in here.', 'mizmaze_recut|helped|There\'s white dust all over my floor. Leave it. It\'s lucky.', 'kitedown_fell|asked|Not one kite up today. I\'ve never seen that sky empty.', 'kitedown_eye|helped|First one\'s free if you\'ve been up in the basket. That\'s two, and the goat.',
      'emptycage_shut|helped|The carters all say they knew it was a boy. They didn\'t say so yesterday.', 'emptycage_hinge|asked|There was an old lady who used to go up with the oil. I haven\'t seen her this year.', 'singingwall_quiet|helped|A jar from the Sister, with your name on it. Spelt four ways.', 'singingwall_swarm|asked|Leave your sweet things in here if you\'re going up. They\'ll be cross enough.')},
  /* the south's hamlets (iq-m5-309, sim/hamlets.js): Stoneacre's masons and bounds, Kellbridge's bridge and ford, Saltcote's
     pans, Hythe Cross's market and punt, Westmarch End's flock and Withy Holme's willows, talked of while the Company stays there */
  {id: 'hamlet', feat: ['iq-m5-309'], where: 'town', w: .9,
    live: (g, o) => { const P = o && o.place && placeById(o.place); return P && HAMLET_IDS.includes(P.id) ? {k: P.id, place: P.name} : null; },
    say: L('stoneacre|Every house here has a mason\'s mark cut over the door.', 'stoneacre|wry|I\'ve never seen so much stone and so few people.', 'stoneacre|The cider\'s better than the capital\'s, and half the price.',
      'stoneacre|They walk their bounds with willow wands. I want one.', 'stoneacre|tense|Somebody said one of their bound stones moves. I\'m staying in.',
      'kellbridge|The carriers here know every rut between Saltmere and the hall.', 'kellbridge|That bridge is older than anything in the capital.', 'kellbridge|wry|A chapel the size of my tent. Lovely, though.',
      'kellbridge|tense|I don\'t like the noise the water makes under those arches.', 'kellbridge|Watching the big wagons ford the Kell beats any show in Highmoor.',
      'saltcote|Everything here tastes of salt. The bread, the ale, the air.', 'saltcote|wry|My cloak\'s gone stiff with it.', 'saltcote|They bless the salt here. Every week. I like that.',
      'saltcote|tense|Somebody walks that strand at the turn of the tide. I saw a shawl.', 'saltcote|Those pans boil day and night. The boilers sleep in shifts.',
      'hythecross|Half the drovers in the south come through this place.', 'hythecross|wry|I\'ve been offered three heifers and a dog since breakfast.', 'hythecross|That cross house is older than Gullhaven, they say.',
      'hythecross|tense|I don\'t trust that mere in a fog.', 'hythecross|Poling sheep across water. There\'s a trade I never thought of.',
      'westmarch|Last houses before the Grey. You can feel it.', 'westmarch|wry|I smell of sheep. We all smell of sheep.', 'westmarch|That barn could hold the whole guild.',
      'westmarch|tense|The shepherds count their flock twice at dusk. I asked why. They didn\'t say.', 'westmarch|Best cheese I\'ve had on the road. Don\'t tell the Steward.',
      'withyholme|Willow in every yard, in every roof, in every chair.', 'withyholme|wry|I\'ve agreed to buy a creel I don\'t need.', 'withyholme|The basket-makers talk faster than they weave. And they weave fast.',
      'withyholme|tense|That great willow on the point. Don\'t walk under it at night.', 'withyholme|You can only get here by the causeway. I like that, oddly.'),
    ex: L(['stoneacre|What do they do here besides cut stone?', 'Drink cider and argue about whose wall is straighter.'], ['stoneacre|Why bump the children on the bound stones?', 'So they remember where the parish ends. It works.'],
      ['kellbridge|Why don\'t the wagons use the bridge?', 'Too narrow. It was built for packhorses, not wagons.'], ['kellbridge|tense|Did you hear a bell last night?', 'No. And I\'d thank you not to tell me you did.'],
      ['saltcote|Why bless salt, of all things?', 'It\'s what they live on. You\'d bless your bread.'], ['saltcote|wry|Could you live on fish stew?', 'They seem to manage. I\'d manage a week.'],
      ['hythecross|Why not bridge the mere?', 'Too wide, too soft. The punt\'s cheaper and it never washes out.'], ['hythecross|Is it always this loud on market day?', 'Louder, they tell me, when the drove\'s in.'],
      ['westmarch|Why wash the sheep before shearing?', 'Clean wool fetches more. And the shepherds like an excuse for a feast.'], ['westmarch|tense|Did you see anyone on the down last night?', 'A shepherd. In grey. He wasn\'t ours.'],
      ['withyholme|What do they do with all the willow?', 'Baskets, eel hives, fences, coffins. Everything but boats.'], ['withyholme|tense|Why does nobody sit under that willow?', 'They say it weeps. Leave it be.']),
    folk: L('stoneacre|Half the capital\'s walls came out of our yard.', 'stoneacre|Mind the bound stones on the down. Don\'t move them.', 'kellbridge|The carriers come through at all hours. We\'re used to it.', 'kellbridge|Light the bridge lamp when the carts are late. That\'s the rule here.',
      'saltcote|A pinch of our salt on your threshold keeps the damp out.', 'saltcote|Don\'t go down the strand at the turn of the tide.', 'hythecross|Market\'s every few days. You\'ll hear it.',
      'hythecross|Shout for the punt from the landing. He\'ll come.', 'westmarch|The flock comes first here. Then the people. Then the guild.', 'westmarch|Shearing\'s hard on the back. Good pay, mind.',
      'withyholme|Mind the causeway after rain.', 'withyholme|Buy a basket. Go on. They last a lifetime.'),
    keeper: L('stoneacre|Masons drink like fish. You\'ll fit right in.', 'kellbridge|The carriers pay in news as often as coin. I don\'t mind.', 'saltcote|The boilers drink salt beer. It\'s an acquired taste.', 'hythecross|Drovers pay in coin, beasts or lies. Mostly lies.', 'westmarch|Shepherds talk weather all night. Pull up a stool.', 'withyholme|Every chair in here was woven on the holme.')},
  /* a city's own way into its dungeons (SF1, the south filled, D5A; sim/world.js CITY_WAYS): the stair in a cellar and the
     grate in a square, talked of in the city, more so when the Company has just come up by one (T.upFrom, sim/trip.js) */
  {id: 'city_way', feat: ['iq-m5-309'], where: 'town', w: .8,
    live: (g, o) => { const P = o && o.place && placeById(o.place); if (!P) return null; const T = (g.realm || {}).trip || {}, low = n => String(n).replace(/^The /, 'the ');
      const ids = Object.keys(CITY_WAYS).filter(id => CITY_WAYS[id].place === P.id && siteById(id)); if (!ids.length) return null;
      const up = T.phase === 'home' && T.place === P.id && ids.includes(T.upFrom) ? T.upFrom : null, id = up || ids[day(g) % ids.length];
      return {k: up ? 'up' : 'near', site: low(siteById(id).name), way: low(CITY_WAYS[id].name), place: P.name}; },
    say: L('up|Good to see the sky again. Even this sky.', 'up|wry|I\'ll smell those tunnels on my cloak for a week.', 'up|Strange, climbing out into a busy street like that.',
      'up|tense|Nobody up here has any idea what\'s under their feet.', 'up|My boots are still wet from down there.',
      'near|Odd to think {site} runs right under these streets.', 'near|wry|Every cellar in {place} leads somewhere it shouldn\'t.', 'near|There\'s a way into {site} from {way}. Handy.',
      'near|tense|I don\'t like walking over that grate at night.', 'near|At least we don\'t need the roads to reach {site} from here.'),
    ex: L(['up|Did the market folk see us come up?', 'They saw. Nobody asked. That says something about {place}.'],
      ['up|wry|Do we smell as bad as I think?', 'Worse. Find a bathhouse before supper.'],
      ['near|Is it true you can get into {site} from inside the walls?', 'From {way}. We\'ve done it. Bring a lamp.'],
      ['near|tense|What stops things climbing out the same way?', 'An iron bar and a lot of hope, I think.']),
    folk: L('Don\'t go near {way} after dark. Things come up it.', 'My cousin dropped a ring through that grate. Never went after it.', 'The watch locks {way} at night. Mostly.'),
    keeper: L('You went into {site} from inside the walls? A drink on the house.', 'The draught off {way} in winter. You\'d not credit it.')},
  /* places as scenes, with portraits (iq-m5-185): the shop's shelves, the tavern's tables, the notice board */
  {id: 'scenes', feat: ['iq-m5-185'], where: 'town', w: .9,
    live: (g, o) => { const P = o && o.place && placeById(o.place); return P ? {place: P.name} : null; },
    say: L('The smith here keeps the good blades on the top shelf.', 'Somebody\'s pinned a new notice on the board.', 'There\'s a fresh face at the tavern tables. Could fight, by the look.',
      'Did you see the stand by the shop door?', 'wry|That shopkeeper watches your hands like a hawk.', 'The board\'s covered in wax seals. Busy town.',
      'The recruits sit by the fire with one mug all night.', 'Every shelf in that shop is crammed.'),
    ex: L(['Anything on the board worth our time?', 'A couple. One with a red seal. That usually means trouble.'],
      ['Did you look at the shelves in there?', 'Twice. The good pieces are behind the counter, of course.'],
      ['Any of those recruits any good?', 'One. Sat quiet, watched the door. I liked that.']),
    folk: L('The board\'s full of work this week, if you can read.', 'The smith\'s put his best blade on the stand outside.'),
    keeper: L('Take your time. Everything on the shelves is for sale.', 'New stock on the top shelf. Mind your elbows.', 'The board out front is full. Pick something before someone else does.')},
  /* the trades' goods on show (iq-m5-273): the armourer's harness, the apothecary's bottles and still, the smith's new
     work, the jeweller's trays, the tailor's bolts, the baker's table, the trading post's shelves */
  /* the great beasts (iq-m5-277, M6.2, sim/beasts.js): one roaming near, the hunt coming or won, one lost to a rival guild,
     a giant beyond a lair; heard in town, at the hall and at camp */
  {id: 'beast_near', feat: ['iq-m5-277'], where: 'town,hall,camp', w: 1,
    live: (g, o) => { const L = ((g.realm && g.realm.beasts && g.realm.beasts.list) || []).filter(b => !b.gone); if (!L.length) return null; const b = L[0], K = BEAST_KINDS[b.kind]; if (!K) return null;
      const P = o && o.place && placeById(o.place), here = P && P.region === b.region; return {k: b.hunted ? 'hunt' : here ? 'here' : 'far', beast: K.name, Beast: K.name.replace(/^./, c => c.toUpperCase()), place: placeName(b.near) || 'the roads'}; },
    say: L('here|tense|They say {beast} was seen near {place}. Keep your eyes on the treeline.', 'here|grim|Smoke over the fields again. That will be {beast}.', 'here|The roads round {place} are barred. Nobody is going that way.',
      'far|Word from the road: {beast} is loose near {place}.', 'far|wry|Every guild in the realm is sharpening something for {beast}.', 'far|tense|I keep thinking about {beast}. Better it than a dungeon? Not sure.',
      'hunt|eager|We hunt {beast}. Check your straps twice.', 'hunt|grim|Nobody bunches up when it turns. Nobody.', 'hunt|tense|Whatever happens out there, we carry each other home.'),
    ex: L(['here|Is it true about {beast}?', 'True enough. The barriers are up on every road out of {place}.'], ['far|Will we go after {beast}?', 'If it comes near us, the guild gets first chance at it.'],
      ['hunt|eager|Do you think it knows we are coming?', 'It will soon enough.'], ['hunt|tense|What if it turns on the healer?', 'Then we stand in front of the healer. That is the whole plan.'], ['far|wry|Another guild will get it first.', 'Let them try. Most come back carrying their own.']),
    folk: L('here|My cousin\'s farm burned. They say it was {beast}.', 'here|tense|Nobody takes the road to {place} now. Not with {beast} out there.', 'far|They say a guild went after {beast} and came back carrying half their number.', 'Bar the doors tonight.'),
    keeper: L('here|Trade\'s dead since {beast} came. Nobody travels.', 'far|Heard of {beast}? Every traveller talks of nothing else.', 'hunt|If you are hunting {beast}, eat first. On the house.'),
    house: L('here|tense|The Steward says the roads near {place} are shut until it moves on.', 'far|There\'s talk of {beast} in every letter that comes in.')},
  {id: 'beast_life', feat: ['iq-m5-450'], where: 'town', w: .9,      /* a village a great beast haunts, by day and by night, and the days after it fell or went on (view/beastlife.js, view/townstage.js beastTown) */
    live: (g, o) => { const p = o && o.place, B = p && g.realm && g.realm.beasts; if (!B) return null; const t = g.clock || 0, day = Math.floor(t/1800), h = (t % 1800)/75;
      if ((B.list || []).some(b => !b.gone && !b.gate && b.phase === 'roam' && b.near === p && t >= b.t1)) return {k: h >= 19 || h < 6 ? 'night' : 'watch'};
      return (B.list || []).some(b => b.gone && (b.gone.by === 'you' || b.gone.rival != null) && b.near === p && day - b.gone.day <= 4) ? {k: 'after'} : null; },
    say: L('watch|calm|Two at the gate and both of them looking. Somebody here has sense.', 'watch|tense|Those are farm folk by the well. They have brought everything they could carry.', 'watch|wry|Spiked hurdles. It will step over those and not notice.',
      'night|tense|Quiet, for this hour. They have all gone in.', 'night|calm|You sleep. The watch is up, I went and looked.', 'after|calm|Listen to them. That is what a village sounds like when it has slept.', 'after|proud|They have told it four times since we came. It was bigger each time.'),
    ex: L(['watch|Should we stand a turn at the gate?', 'They would like that. Take the cold half, they will like it more.'], ['watch|How far off do you think it is?', 'Near enough that the birds have an opinion.'], ['night|Was that thunder?', 'I am choosing to say yes.'], ['after|What will they do with the hurdles?', 'Mend them and keep them. I would.']),
    folk: L('watch|My sister\'s lot have come in off the farm. Nine of us in two beds.', 'watch|We go in before dark now. All of us.', 'night|You should be indoors. We all should.', 'after|I let the children out past the gate today.', 'after|Mind the nails there, we are still putting the fence back.'),
    keeper: L('watch|I shut early while it is about. Drink up when I say so.', 'after|Everybody wants to tell it and nobody wants to pay for it.')},
  {id: 'epic_rest', feat: ['iq-m5-452'], where: 'camp', w: 1,      /* the hours of a stop on an epic journey: whoever keeps the place and the Company among them, there alone (view/epicrest.js passes o.rest, how the last stretch went and whether they have been here before) */
    live: (g, o) => o && o.rest ? {k: o.rest, how: o.how || 'easy', back: o.known ? 'again' : 'new'} : null,
    say: L('alone|calm|Nobody for miles. I had forgotten how loud a fire is.', 'alone|wry|I will take the view. The view can have the wind.', 'alone|calm|Drier than the last place. I call that a win.', 'alone|Pass that log over before it goes out.',
      'under|calm|Somebody swept this floor once. You can still tell.', 'under|tense|Listen. No, it has gone. Water, I think.', 'under|wry|I miss weather. I never thought I would say that.', 'under|awed|They cut every one of these stones by lamplight.',
      'colony|calm|There are children down here. I did not expect children.', 'colony|wry|They gave me the good bowl. I am afraid to move.', 'colony|Smell that? Real bread.', 'herders|merry|That beast has eaten my glove and wants the other one.', 'herders|calm|They move the whole village twice a year. And I grumble about my pack.', 'herders|I offered to help with the hides. I have regrets.',
      'high|awed|The clouds are under us. Under us.', 'high|calm|Breathe slowly. It gets easier after the first night.', 'high|wry|Whoever built up here did not carry their own stone.', 'wood|calm|It is so quiet I keep wanting to whisper.', 'wood|awed|That tree was old when the hall was a field.', 'wood|Do not break anything green. I have been told twice.',
      'city|merry|They hung lanterns for us. For us!', 'city|awed|I could sit here and look at the lights until morning.', 'city|wry|My boots are leaving marks on something expensive.', 'fishers|calm|They cut a hole and wait. I could learn from that.', 'fishers|wry|Fish again. No, it is good. It is just fish, again.', 'diggers|calm|Hands like that have dug since before I could walk.', 'diggers|wry|Everybody here coughs hello.',
      'stars|awed|They let me look through it. I had to sit down after.', 'stars|calm|They have written down every clear night for forty years.', 'fen|wry|Is the floor meant to move? Nobody else looks worried.', 'fen|calm|You get used to the frogs, they say. When, they do not say.', 'wall|calm|People who keep their kit like that sleep well.', 'wall|proud|They made room at the fire before we asked.',
      'hard|grim|That was too close, and we all know it.', 'hard|calm|Sit still and let me see it properly.', 'hard|tense|I can still feel it in my hands.', 'again|merry|Our old spot by the fire. Nobody has taken it.', 'again|calm|It looks smaller the second time. Kinder, too.'),
    ex: L(['hard|How bad is it, truly?', 'It will mend. Not tonight, but it will.'], ['hard|You should sleep.', 'I will, when my hands stop.'], ['easy|We made good time today.', 'Say it quietly. The road has ears.'], ['easy|What would you give for a bath?', 'Your share of supper.'], ['again|They remembered your name.', 'They remembered how much you ate.'], ['alone|Who takes first watch?', 'I will. I like it before the cold gets in.'], ['alone|Did you bring the salt?', 'I thought you had the salt.'],
      ['under|Is it day or night up there?', 'It is supper. That is all I know.'], ['colony|Could you live down here?', 'With that bread? Ask me again tomorrow.'], ['herders|They want to know if we are married.', 'Which two of us?'], ['high|Do not look over the edge.', 'You looked. I saw you look.'], ['wood|Did you hear singing?', 'I did. I was hoping it was you.'], ['city|What do you say to somebody that polite?', 'Thank you. Then eat what they give you.'], ['fishers|How long until one bites?', 'When you stop asking, apparently.'], ['diggers|What are they digging for?', 'I asked. They laughed and dug.'], ['stars|Which one is that?', 'They told me. It had a very long name.'], ['fen|What is in the stew?', 'I asked that too. Just eat.'], ['wall|Good to have more shields about.', 'It is. I might close both eyes.']),
    folk: L('under|Mind the third lamp, it spits.', 'under|You are the first feet on that stair since I trimmed these.', 'colony|Sit, sit. Move up, all of you, they have walked.', 'colony|Is there still a sun? The little ones ask.', 'colony|My mother was born by that wall. So was I.', 'herders|The old bull does not like hats. Take the hat off.', 'herders|We go on when the grass says so.', 'herders|Eat. You are all elbows.', 'high|The wind drops at dusk. Hang nothing out before.', 'high|We ring for anybody we cannot see.', 'wood|You walk loudly, but you walk kindly.', 'wood|Leave the fire smaller than you found it.', 'city|Please, take the seat with the cushion. I insist.', 'city|We do not have many guests. Forgive us if we stare.',
      'fishers|Tap the ice. If it answers, stay off it.', 'fishers|Two today. One for us and one for you.', 'diggers|Stand there and you are standing on my dinner.', 'diggers|The good stuff is always a yard further.', 'stars|Shade that lamp, please. We have waited all week for this sky.', 'stars|I will show you the chart, if your hands are clean.', 'fen|Keep to the boards. The rest only looks like ground.', 'fen|Smoke keeps the biters off. Come in close.', 'wall|Stand easy. We have the watch tonight.', 'wall|Leave that strap with me, I will put a new pin in it.', 'again|There you are! We kept the pot on.', 'again|You came back with all of you. That is more than most.', 'new|Strangers. Well. Strangers get cold too.', 'hard|Bring that one nearer the fire. Gently.', 'hard|I have sewn worse than that. Hold the light.')},
  {id: 'war_camp', feat: ['iq-m5-450'], where: 'camp', w: 1,      /* the host mustering outside Highmoor and the field after the war: its own people, on that ground alone (view/warcamp.js passes o.war) */
    live: (g, o) => o && o.war ? {k: o.war} : null,
    say: L('muster|Our plot is the one by the lane. Mind the ropes.', 'muster|calm|Half the realm is on this grass and nobody has started a fight yet.', 'muster|wry|I asked for one more blanket. They gave me a farmer.', 'muster|proud|Look how many of them came.',
      'eve|calm|Sit. The tent will still be there.', 'eve|tense|I have checked every strap twice. I am going to check them again.', 'eve|Somebody has put real butter in the stew.', 'won|merry|Leave the boots. Tonight we sit down.', 'won|calm|I keep listening for the horns. There are none.', 'won|We help them load, then we go home.',
      'lost|grim|We go round everybody before we sleep.', 'lost|calm|He is still up there. So are we down here.', 'lost|Take the end of this. The healers want it nearer the fire.'),
    folk: L('muster|That is the fourth lot in since breakfast. We shall run out of pegs.', 'muster|Straighten that rope. A tent that sags is a tent that drips.', 'muster|wry|I came to fight and I have dug two ditches.', 'muster|calm|Good boots, dry socks. The rest is noise.', 'muster|Whose mule is this? It has eaten a banner.', 'muster|My brother is with the bowmen. I have not found him yet.', 'muster|tense|They want us in ranks again after noon.', 'muster|Porridge is on. Bring your own spoon.',
      'eve|calm|Look at the fires. You could walk to the gate on them.', 'eve|tense|I cannot sleep in a tent with six people who can.', 'eve|I wrote home. I said the food was good.', 'eve|wry|He has told that story at every fire down the line.', 'eve|calm|Leave the lantern. Somebody will want it.',
      'won|merry|I am going to sleep until somebody makes me stop.', 'won|calm|They let me take my arm out of the sling for supper.', 'won|Mind the wheels there, that one is heavy.', 'won|proud|My girl walked all night to find me. All night.', 'won|One more stone on it and we go home.',
      'lost|grim|We carried everyone off. I counted them twice.', 'lost|calm|Hold still. It is a clean cut, it will mend.', 'lost|Leave the good timber. We shall want it again.', 'lost|tense|I still look up every time a cloud goes over.', 'lost|calm|Sit with him a while. He likes to hear a voice.'),
    ex: L(['muster|Is there room by your fire?', 'There is if you brought wood.'], ['muster|How far have you come?', 'Three days. My feet would say five.'], ['muster|wry|Which end do I hold?', 'Stand by me and do what I do.'], ['muster|Are those the knights?', 'Those are their cooks. The knights have more hats.'], ['muster|Has anyone seen the whetstone?', 'You are sitting on it.'],
      ['eve|Can you hear that singing?', 'That is the farmers. They know every verse.'], ['eve|tense|Are you frightened?', 'I was. Then I had a second supper.'], ['eve|calm|What will you do after?', 'Get the late field in. It will not wait for me.'],
      ['won|Does it hurt?', 'Only when I laugh, so stop that.'], ['won|What do we do with the bones?', 'Cart them. Somebody will want to sell them.'], ['won|calm|Are you coming home?', 'Tomorrow. I promised to help with the tents.'],
      ['lost|Can you walk?', 'Give me your shoulder and I can.'], ['lost|grim|Will they call us again?', 'They will. Eat something.'], ['lost|calm|Where is your cloak?', 'He needed it more. I am warm enough.'])},
  /* the four lesser beasts of 2 Dec (docs/designs/beasts-more.html): the Gallows Drake, Old Bruin, the Ironshell and Mother
     Loom, each spoken of as itself while it roams; and several beasts loose in the realm at once */
  /* the ground of the country the Company camps in (view/openland.js; k: the country; only the camp by the road says which) */
  {id: 'open_ground', feat: ['world-growth-2'], where: 'camp', w: .6,
    live: (g, o) => o && o.land ? {k: o.land} : null,
    say: L('farm|Stubble. Mind where you put your blanket down.', 'farm|calm|You can smell the hay from here. Good country, this.', 'wood|calm|All these leaves. Softest bed I\'ve had this week.', 'wood|wry|I shook half the wood out of my boots just now.',
      'weald|The moss swallows every step. You\'d never hear anyone coming.', 'weald|tense|It\'s too quiet underfoot here. I\'ll take an early watch.', 'fen|wry|I found the dry patch. It lasted until I sat on it.', 'fen|That black water has no bottom, they say. Stay on the peat.',
      'hills|calm|Heather makes a fair mattress, if you lie the right way.', 'hills|Loose stones all down that slope. Watch your ankles.', 'frost|The wind\'s scoured it down to the gravel over there. Pitch on the snow side.', 'frost|wry|My blanket\'s frozen to the ground. At least it won\'t blow away.',
      'ash|I\'ve got cinders in places cinders shouldn\'t be.', 'ash|grim|That rock ran like water once. Think on that while you sleep.', 'shatter|awed|The ground looks back at you here. It\'s all glass.', 'shatter|tense|Keep your boots on. One of those splinters would go clean through.',
      'coast|calm|Shingle\'s noisy. Good. Nobody creeps up on us tonight.', 'coast|wry|There\'s sand in the bread again.', 'burnt|grim|The ash is still warm under the top of it.', 'burnt|The grass will be back by spring. It always is.'),
    ex: L(['farm|Whose field is this?', 'Someone who\'s got the harvest in. They won\'t mind us.'], ['wood|You\'ve a leaf in your hair.', 'I\'ve several. I\'m keeping them.'], ['weald|Is that a root or a snake?', 'A root. I stepped on it earlier to be sure.'], ['fen|wry|Why are you sitting on your shield?', 'Because it floats.'],
      ['hills|Is that a sheep up there?', 'It\'s a white stone. I waved at it too.'], ['frost|Is the ice safe to cross?', 'Where it\'s blue. Not where it\'s cracked.'], ['ash|Does it ever cool?', 'On top. Don\'t go digging.'], ['shatter|Can I take a piece home?', 'If you wrap it. Twice.'],
      ['coast|What are you looking for?', 'Flat ones. They skip better.'], ['burnt|grim|Who lived here?', 'I don\'t know. Let\'s keep the fire small tonight.'])},
  /* the homes of the place, by its country (view/homeart.js; k as own_place's) */
  {id: 'homes_here', feat: ['world-growth-4'], where: 'town', w: .5,
    live: (g, o) => { const P = o && o.place && placeById(o.place), I = P && P.kind !== 'camp' && P.kind !== 'fair' && identityOf(P); return I ? {k: I.fit, place: P.name} : null; },
    say: L('capital|You can tell who has money here by counting the chimneys.', 'capital|wry|A tower on a house. What\'s he watching for, the baker?', 'capital|grim|Fine houses up there. Down this end the roof\'s held on with stones.', 'capital|One of those courtyards would do me. Just the courtyard.',
      'port|Somebody\'s stood his old boat on its end and filled it with rope.', 'port|calm|Nets drying on every other wall. It\'s a working town.', 'fen|calm|Boards round the house and reeds to the door. You could fish from bed.', 'fen|wry|Do the houses here ever just float off?',
      'mine|Black walls, black roofs. I\'d lose my own house coming home.', 'mine|grim|That hut\'s boards never matched. They used what the pit threw out.', 'frost|The roofs are steep so the snow slides. I asked.', 'frost|wry|Beasts carved on the gables. I\'d sleep facing the wall.',
      'lowland|calm|I like a roof that comes down that low. Looks like it\'s pulled its hat on.', 'lowland|People at one end, cows at the other. Warm, they say.', 'weald|Whole trees in those walls. You can see where they bent.'),
    ex: L(['Which one would you have?', 'The one with smoke coming out of it.'], ['capital|Could we afford one of those?', 'The gate, perhaps.'], ['port|wry|Is that a boat or a shed?', 'It was a boat. It\'s retired.'], ['fen|What\'s that hanging by the door?', 'Eel traps. Don\'t put your hand in.'],
      ['mine|Is it always this dark?', 'Only the walls. The people are cheerful enough.'], ['frost|Why\'s the door so small?', 'So the cold has to bend down.'], ['lowland|Did that house just moo?', 'The back half did.']),
    folk: L('My grandfather built that roof. My father mended it. I complain about it.', 'It\'s a small house, but it\'s dry.')},
  {id: 'yard_walls', feat: ['world-growth-6'], where: 'town', w: .4,
    live: (g, o) => { const P = o && o.place && placeById(o.place), I = P && P.kind !== 'camp' && P.kind !== 'fair' && identityOf(P); return I ? {k: I.fit, place: P.name} : null; },
    say: L('capital|They\'ve patched the city wall again. New stone, same hole.', 'capital|wry|Brick round the garden, ivy on the brick. That\'s money with a hat on.', 'port|Half these fences came in on the tide.', 'port|calm|They limewash the wall every spring. The sea has it off by autumn.',
      'fen|Willow, woven wet. It\'ll take root if you turn your back.', 'fen|wry|A fence like that keeps out a duck, if the duck\'s polite.', 'mine|Everything\'s tarred here. Mind your sleeve on that fence.', 'mine|grim|Somebody hit that wall with a cart. Or the cart hit back.',
      'frost|Whole logs, laid flat. That\'s for the drifts, not the neighbours.', 'frost|wry|Sharpened stakes round a cabbage patch. What are their rabbits like?', 'lowland|calm|That hedge has been laid by somebody who knew how.', 'lowland|There\'s a rail down. I could fix that.', 'weald|They don\'t saw them here. They just lay the tree down.'),
    ex: L(['Shut the gate after you.', 'It was open when I came.'], ['Why don\'t they mend that fence?', 'They did. Twice, by the look of it.'], ['capital|How old\'s that wall?', 'Which bit?'], ['port|Is that a ship\'s plank in the fence?', 'It\'s got a name on it. Well, half of one.'], ['frost|wry|Good stout fence.', 'It\'s to stop the snow getting in.'],
      ['mine|You\'ve tar on your elbow.', 'I leaned. I won\'t again.'], ['lowland|I used to jump hedges like that.', 'Over them, or into them?']),
    folk: L('Mind that rail. I\'ve been meaning to see to it since the thaw.', 'A good fence and a shut gate, that\'s all I ask.')},
  {id: 'beast_four', feat: ['beasts-more'], where: 'town,hall,camp', w: 1,
    live: (g, o) => { const L = ((g.realm && g.realm.beasts && g.realm.beasts.list) || []).filter(b => !b.gone && ['drake', 'bruin', 'ironshell', 'loom'].includes(b.kind)); if (!L.length) return null; const b = L[(o && o.n) ? o.n % L.length : 0];
      return {k: b.kind, place: placeName(b.near) || 'the roads'}; },
    say: L('drake|grim|There was a gibbet outside {place} with something new roosting on it. Not a crow.', 'drake|wry|A drake that eats carrion. So it is waiting for us to do the work.', 'drake|tense|If it shakes its wings over you, move. Whatever falls off them festers.',
      'bruin|They say Old Bruin has an arrow in her hump older than I am.', 'bruin|tense|Bears do not fight fair. She rears, and the ground goes out from under you.', 'bruin|wry|Somebody shot that bear once and walked away. I would like to meet them.',
      'ironshell|A snapper the width of a ferry. The ferrymen near {place} have tied up for good.', 'ironshell|tense|When it pulls its head in, stop swinging. Hit it hard once or not at all.', 'ironshell|wry|I have heard of guilds breaking blades on that shell. I like my blade.',
      'loom|grim|Mother Loom. Even the name makes my skin crawl.', 'loom|tense|If the web gets your feet, shout. We cut you loose, you do not pull.', 'loom|The woods near {place} are strung with web from trunk to trunk, they say.'),
    ex: L(['drake|Why a gibbet?', 'Because something always ends up hanging there, and it is patient.'], ['bruin|tense|Does she have cubs?', 'Two, half grown. They come when she calls. So watch the treeline.'],
      ['ironshell|How do you kill a turtle that size?', 'You wait for it to come out of its shell, then you all hit it at once.'], ['loom|tense|What does she keep in those cocoons?', 'Nothing you want to look at twice.']),
    folk: L('drake|Something took a sheep off the gibbet hill near {place}. Left the bones clean.', 'bruin|The woodcutters near {place} will not go past the claw-marked trees.', 'ironshell|The ferry at {place} is not running. Something bit the punt in half.', 'loom|tense|Every path through the wood near {place} is strung shut with web.'),
    keeper: L('drake|Nobody hangs the washing out near {place} any more. Not with that thing in the sky.', 'bruin|tense|If you are going after the bear, take more bandages than you think.', 'ironshell|Fish prices are up. The river men will not cast near {place}.', 'loom|Sell you a torch? Webs burn, they tell me.')},
  {id: 'beasts_many', feat: ['beasts-more'], where: 'town,hall,camp', w: 1,
    live: g => { const L = ((g.realm && g.realm.beasts && g.realm.beasts.list) || []).filter(b => !b.gone); if (L.length < 2) return null; const nm = b => (BEAST_KINDS[b.kind] || {}).name || 'a great beast';
      return {k: L.length > 2 ? 'many' : 'two', n: String(L.length), a: nm(L[0]), b: nm(L[1])}; },
    say: L('two|tense|Two of them loose at once. {a} and {b}. When did that start?', 'two|wry|Pick one, the Steward says. As if the other will sit still and wait.', 'two|grim|Two beasts on the roads. Nobody is getting their post this month.',
      'many|tense|{n} great beasts loose in the realm. I have stopped counting the burned farms.', 'many|grim|Every guild has a beast of its own to chase now. Nobody is coming to help anyone.', 'many|eager|{n} of them out there. Plenty of glory to go round, then.'),
    ex: L(['two|Which one do we go after?', 'The nearest. The other waits on the hunts board till its turn.'], ['many|tense|Can the realm stand this many?', 'It has to. Hunt them one at a time and it will.'], ['two|wry|Do they know about each other?', 'I hope they never meet. Imagine.']),
    folk: L('two|They say there are two of them loose now. Two!', 'many|tense|My sister in the next town has one near her too. Is anywhere safe?'),
    keeper: L('two|Two beasts and one road open. You can guess my trade this week.', 'many|Every guild in here is hunting something. Drinks are the only thing selling.'),
    house: L('many|tense|The Steward has a map pinned up with every beast marked on it now.', 'two|The Steward says take them one at a time.')},
  /* the north's elder beasts (R8, N-ELD, sim/beastdata.js): the Hornfather, Old Tusk, the Thunder Elk and the Skerry Serpent
     roaming, each spoken of as itself; heard in town, at the hall and at camp */
  {id: 'elder_north', feat: ['r8-elders'], where: 'town,hall,camp', w: 1.1,
    live: (g, o) => { const L = ((g.realm && g.realm.beasts && g.realm.beasts.list) || []).filter(b => !b.gone && ELDER_KEY[b.kind]); const b = L[0]; if (!b) return null;
      return {k: ELDER_KEY[b.kind], place: placeName(b.near) || 'the roads'}; },
    say: L('ram|tense|Rocks fell on the pass road near {place}. Nobody saw the ram. Everyone heard it.', 'ram|awed|His horns are wider than a cart, they say. The shepherds have stopped laughing.', 'ram|wry|A sheep. We are being hunted by a sheep.',
      'tusk|grim|Old Tusk walked through the sledge camp near {place} like it was not there.', 'tusk|awed|The snow out there shakes when he walks. You feel it before you see him.', 'tusk|tense|Hunters have been chasing that beast for longer than any of us have been alive.',
      'elk|awed|Lightning in a clear sky near {place}. The foresters say that is the elk.', 'elk|tense|It is the dry woods I worry about. One strike and the whole weald goes up.', 'elk|wry|Lovely animal. Throws thunder. Let us not go near it.',
      'serpent|grim|Boats are staying in near {place}. Something big is in the water.', 'serpent|tense|The ice cracked under a whole sledge team. That was no thaw.', 'serpent|awed|Someone saw its back break the water. Longer than the jetty, they said.'),
    ex: L(['ram|Can a ram really bring down a mountainside?', 'This one can. Stay off the scree when it lowers its head.'], ['tusk|Why has nobody killed Old Tusk?', 'Plenty tried. Their spears are still in him.'],
      ['elk|Do we fight it in the trees?', 'Not if we can help it. Lightning likes the tallest thing near it.'], ['serpent|How do you fight something under the ice?', 'Stand where the ice is thick. Make it come up to us.'],
      ['tusk|tense|What if it charges the healer?', 'Then we get in its way. Everyone, all at once.']),
    folk: L('ram|My brother says the pass is shut again. Rocks everywhere.', 'tusk|The old hunters drink to Old Tusk every winter. None of them hunt him any more.', 'elk|Keep the hay wet. If the thunder elk comes, the barns go first.', 'serpent|Nobody fishes past the skerries now.'),
    keeper: L('ram|No herds through the pass this month. Blame the big ram.', 'tusk|Ivory on my wall from a hunter who tried for Old Tusk. He never came back for it.', 'elk|Two barns burned in the last storm. Clear sky, mind you.', 'serpent|No fish, no trade. That serpent is sitting on my living.'),
    house: L('ram|The Steward says the northern passes are shut until the ram moves on.', 'serpent|tense|The Steward wants the sledge trains guarded. Something big is in the fjords.')},
  /* the north's own guilds (R8 N-RIV, sim/northrivals.js): the Rime Oath at Frostwold and the Starfall Claim Company, and a
     raid north waiting on the passes in winter */
  {id: 'north_guilds', feat: ['r8-rivals'], where: 'town,hall,camp', w: .9,
    live: g => { const L = ((g.realm && g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.northKey && q.alive); if (!L.length) return null;
      const q = L[(day(g) >> 2) % L.length]; return {k: passShut(g) ? 'pass' : q.northKey, guild: q.name}; },
    say: L('frostwold|{guild} keep the hold at Frostwold. They say they\'ve never lost a winter.', 'frostwold|wry|Hold-folk. They count wealth in firewood and grudges.',
      'starfall|{guild} stake every crater the day it cools. Fast as rats.', 'starfall|tense|Claim companies fight dirty. Nobody up there owns anything for long.',
      'pass|calm|Nobody crosses the passes till Candlemark. Not us, not them.', 'pass|wry|The snow keeps the peace in the north better than any truce.'),
    ex: L(['frostwold|Would they raid us?', 'Not over the passes in winter. In summer, who knows.'], ['starfall|What do they want?', 'Whatever fell out of the sky last.'],
      ['pass|Could we ride north now?', 'Through ten feet of snow? Wait for the thaw.']),
    folk: L('frostwold|The hold-guild came down for salt and furs. Big folk, quiet.', 'starfall|A claim company man paid me in star-glass. I think it\'s real.'),
    keeper: L('pass|No word from the north till the passes open.', 'starfall|Claim company men drink like the world ends tomorrow.')},
  /* the new lands' own guilds (sim/landrivals.js): the Long Ditch on the White Downs */
  {id: 'land_guilds', feat: ['downs'], where: 'town,hall,camp', w: .8,
    live: g => { const L = ((g.realm && g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.landKey && q.alive); return L.length ? {k: L[day(g) % L.length].landKey, guild: L[day(g) % L.length].name} : null; },
    say: L('downs|{guild} are new. Farm hands with good boots, mostly.', 'downs|wry|{guild} have a hall now. It still smells of sheep.', 'downs|I watched {guild} drill. They run everywhere. Uphill, too.',
      'downs|calm|Everybody starts somewhere. {guild} started in a lambing shed.'),
    ex: L(['downs|Do you rate {guild}?', 'Give them two winters. Then ask me again.'], ['downs|wry|They ride better than we do.', 'They ride better than anybody. It is all they had to do up there.'], ['downs|Were we ever that keen?', 'You were. You fell in a ditch being keen.']),
    folk: L('downs|My sister\'s boy has gone to {guild}. He took his own crook.', 'downs|{guild} pulled a cart out of the lane for me and would not take a penny.'),
    keeper: L('downs|{guild} drink cider and pay in small coins. Honest enough.')},
  /* the Downs' own people (sim/downsigs.js): the three old quarrels, how each stands now or that it is over, and the fair */
  {id: 'downs_people', feat: ['downs'], where: 'town,hall,camp', w: .9,
    live: (g, o) => { if (!landOpen(g, 'downs')) return null; const P = o && o.place && placeById(o.place), here = !!P && P.region === 'downs'; if (P && !here) return null;
      const K = [['low', bellsOf(g).done], ...QUARRELS.map(Q => [Q.id, quarrelOf(g, Q).done])].map(([k, over]) => k + (over ? 'off' : 'on')); K.push('fair'); const B = fairBest(g); return {k: K[(day(g) + (here ? P.id.length : 0)) % K.length], flock: B[0], shepherd: B[1]}; },
    say: L('lowon|Two shepherds, one note, eleven years. I have known wars with less in them.', 'lowon|wry|Dunnock hums it at Pell. Pell hums it back. That is the whole quarrel.', 'lowoff|calm|Pell has his own note now. He rang it at me across a whole valley.', 'lowoff|I miss the humming, a little.',
      'topwateron|They count each other\'s sheep at that pond. Out loud.', 'topwateron|wry|Somebody at Dewpond has a list. It is only sheep.', 'topwateroff|calm|There is a rota on the door now. Best thing we ever did up there.', 'topwateroff|wry|Both sides say it was their idea. Let them.',
      'thirdstoneon|Do not ask in Chalkminster where they got the winning post.', 'thirdstoneon|wry|I counted the stones. One short. Everyone looked at me.', 'thirdstoneoff|merry|One of the stones goes to the races. I like that.', 'thirdstoneoff|They count the winning post now. With cake.',
      'fair|merry|{shepherd} has the best flock on the hills. So has everybody, to hear them.', 'fair|You can smell the Flock Fair on my boots yet.'),
    ex: L(['lowon|Whose note is it, truly?', 'Neither. I think they both got it from the same owl.'], ['lowoff|Are they friends, then?', 'They nod. Up there that is a wedding.'], ['topwateron|Could they not dig a second pond?', 'Each has offered to let the other dig it.'],
      ['topwateroff|Is the rota holding?', 'So far. They chalk it fresh every week, and they both check the spelling.'], ['thirdstoneon|Do you think it is the same stone?', 'I think it is a very old post with moss on the wrong side.'], ['thirdstoneoff|Did they move it back?', 'No. It likes the races.'],
      ['fair|Would you keep sheep?', 'I would keep one. It would be a mistake.']),
    folk: L('lowon|I walk behind Dunnock and I say good day to Pell. You learn to do both.', 'lowoff|Quiet on the hill now. Friendly quiet.', 'topwateron|They were here again with two hundred. I counted.', 'topwateroff|It is their day at the pond. I do not mind. I looked, and I do not mind.',
      'thirdstoneon|We do not talk about posts here.', 'thirdstoneoff|Mind the stone, he is a champion.', 'fair|{shepherd} let me hold the ribbon.', 'fair|merry|Did you see them come down the lane? All seven?'),
    keeper: L('lowon|If Dunnock comes in I will need you to stand over there.', 'topwateron|Do not mention the water. Or sheep. Or cousins.', 'topwateroff|Two tables pushed into one last night. I nearly wept.', 'thirdstoneon|A man came in with a tape measure. He left without it.', 'fair|Fair week pays for the roof.')},
  /* the epics' keepsakes (R8 G24, sim/keepsakes.js): one worn by one of the Company, by its own name */
  {id: 'keepsake', feat: ['r8-keepsakes'], where: 'town,hall,camp', w: .8,
    live: g => { const M = (g.company && g.company.members) || [], L = [];
      for (const n of M){ const h = g.heroes && g.heroes[n]; for (const s of KEEP_SLOTS){ const it = h && h.gear && h.gear[s]; if (it && it.keepsake) L.push({k: it.keepsake, who: n, item: it.name}); } }
      return L.length ? L[(day(g) >> 1) % L.length] : null; },
    say: L('bellrope|{who} still wears that bell-rope at the neck. Swears it hums before a fight.', 'bellrope|calm|You can hear Whitecrown in that rope, if you\'re quiet enough.',
      'ninthlamp|{who}\'s lamp never gutters. Not once, in all that dark.', 'ninthlamp|wry|Dwarf brass. It\'ll outlast the lot of us.',
      'glenleaf|The leaf on {who}\'s ring went gold again. Must be winter coming.', 'glenleaf|calm|That glade was the quietest place I\'ve ever stood.',
      'caravanseal|{who} flashed the caravan seal at the toll and the man went pale.', 'caravanseal|wry|Half the merchants on this road owe that seal a favour.',
      'starshard|There\'s a light inside {who}\'s shard. It moves when you don\'t look at it.', 'starshard|tense|Don\'t touch the star-iron. It bites.',
      'wardknot|{who}\'s knot has frost on it in summer. In summer!', 'wardknot|calm|Cold doesn\'t get past that knot. I\'ve stopped asking how.'),
    ex: L(['bellrope|Does it really ring?', 'Once. When we needed it.'], ['ninthlamp|Where did the lamp come from?', 'The ninth level. Don\'t ask what else was down there.'],
      ['glenleaf|Is the leaf alive?', 'Alive enough to change colour. That\'s more than I manage some mornings.'], ['caravanseal|Can I wear the seal?', 'Not unless you want every toll-keeper asking you for news.'],
      ['starshard|Is it safe to wear that?', 'Safe as a falling star.'], ['wardknot|Doesn\'t it melt by the fire?', 'Never has. Never will, I think.']),
    folk: L('caravanseal|That\'s the old caravan house mark. Where did you get it?', 'starshard|Star-glass on a cord. Folk up north would pay well for that.'),
    keeper: L('caravanseal|For the seal\'s bearer, the road toll\'s lighter. Old debts.', 'wardknot|That knot\'s Hoarfast work. You don\'t see it this far south.')},
  /* the phoenix (iq-m5-337e, sim/phoenix.js): it roaming near, grown into the Undying Flame, fallen and its ash nest warm,
     risen again; heard in town, at the hall and at camp */
  {id: 'phoenix', feat: ['iq-m5-337e'], where: 'town,hall,camp', w: 1.1,
    live: g => { const B = g.realm && g.realm.beasts; if (!B || !B.phx) return null; const L = (B.list || []).filter(b => !b.gone && (b.kind === 'phoenix' || b.kind === 'flame')), b = L[0], N = B.phx.nest;
      if (b) return {k: b.kind === 'flame' ? 'flame' : b.rise ? 'risen' : 'near', place: placeName(b.near) || 'the roads'};
      if (N) return {k: B.phx.falls && (B.phx.falls.phoenix || B.phx.falls.flame) && day(g) - N.day <= 10 && N.by === 'you' ? 'fell' : 'nest', place: placeName(N.near) || 'the roads'}; return null; },
    say: L('near|awed|There is a bird over the Reach that burns. I saw it with my own eyes.', 'near|tense|Something on fire crossed the sky near {place}. Nobody laughed.', 'near|wry|A burning bird. Of course it is a burning bird.',
      'risen|grim|It came back. I watched it fall and it came back.', 'risen|tense|They say it remembers how it died. I hope it does not remember us.', 'risen|Whatever we did last time, we do something else.',
      'flame|awed|The sky over {place} is the wrong colour at night now.', 'flame|grim|Nobody else will touch it. That leaves us.', 'flame|tense|It is not a bird any more. It is weather.',
      'nest|The nest near {place} is still warm. The ash moves when the wind does not.', 'nest|tense|Keep a hand on your blade in the deep forges. The little ones are about.', 'nest|wry|We are guarding a pile of ash. This is what our lives are now.',
      'fell|proud|We brought down the phoenix. For now, anyway.', 'fell|wry|Somebody should tell it it is meant to stay dead.', 'fell|grim|Mark where it fell. It will be back.'),
    ex: L(['near|Can a bird like that even bleed?', 'Everything bleeds. Some of it just catches fire after.'], ['risen|Is it the same one?', 'Same fire. Different temper.'],
      ['flame|Should we have hunted it sooner?', 'Sooner, it was a bird. Now it is a prize. Choose.'], ['nest|How long before it rises?', 'Weeks. The ash takes its time.'],
      ['fell|Did you strike the pyre?', 'Until my arms shook. It still got up.'], ['nest|tense|Something hissed at me in the forge deeps.', 'That is the nest. Its little ones go where the fire is.']),
    folk: L('near|My uncle swears a bird of fire flew over the slag tips.', 'nest|Nobody goes near that ring of burnt trees. It is warm in the snow.', 'risen|It rose again, they say. The old songs were right.', 'flame|Shutters closed tonight. The sky is burning.'),
    keeper: L('near|Ash on the sills every morning since the bird came.', 'nest|Fire dungeons are worse than ever. Little burning things, the miners say.', 'fell|The ones who brought down the burning bird? Sit, sit.'),
    house: L('fell|The porters swear the wings on the wall are warm to the touch.', 'nest|The Steward has the miners\' reports: the little fire-birds are back in the deeps.', 'flame|awed|The cook put the shutters up. I have never seen her afraid of anything.')},
  {id: 'beast_held', feat: ['iq-m5-454'], where: 'town,hall,camp', w: .9,      /* another guild, or squads of ours sent alone, driven off by a great beast these last days: they lost a real fight (sim/huntfight.js) */
    live: g => { const R = g.realm || {}, late = (L, f) => (L || []).filter(e => f(e) && day(g) - e.day <= 5).pop(), t = late((R.beyond || {}).list, e => e.kind === 'beasthunt' && !e.won), o = late((R.bossFights || {}).list, e => e.k === 'beast' && !e.won && e.squads && e.squads.length);
      const e = o && (!t || o.day >= t.day) ? o : t, K = e && BEAST_KINDS[e.beast]; if (!K) return null;
      return {k: e === o ? 'ours' : 'theirs', beast: K.name.replace(/^The /, 'the '), by: e === o ? '' : e.rival}; },
    say: L('theirs|{by} came back from {beast} on borrowed horses.', 'theirs|grim|{by} are no fools, and it still sent them home.', 'theirs|tense|If it can turn {by} away, we go in with better steel.', 'theirs|wry|{by} say they were only taking a look. A close look.',
      'ours|grim|Our own went after {beast} and had to run for it.', 'ours|tense|They were not ready for {beast}. Next time they will be.', 'ours|awed|You should see what it did to their shields.'),
    ex: L(['theirs|What beat them, do you think?', 'Too few at the front, and blades past their best.'], ['theirs|wry|Shall we show {by} how it is done?', 'After you. I will bring the bandages.'],
      ['ours|How are they, after {beast}?', 'Sore, mostly. Asking for better armour.'], ['ours|grim|Were they too green for it?', 'Green and thinly armoured. It knew.']),
    folk: L('theirs|{by} limped through at dawn. The beast is still out there.', 'theirs|tense|Bolt the byre. {by} could not shift it.', 'ours|The «G» sent people after {beast}. They came back in a cart.'),
    keeper: L('theirs|{by} paid for six beds and a bonesetter.', 'ours|Your lot from the hunt want soup, and nobody to ask about it.'),
    house: L('theirs|The Steward has marked where {by} were turned back.', 'ours|The infirmary is boiling every cloth we own.')},
  {id: 'road_word', feat: ['iq-m5-462'], where: 'town,hall,camp', w: .7,      /* what the Company did about something it met on the road these last days, and what came of it (sim/roadword.js roadmarks) */
    live: g => { const M = ((g.realm && g.realm.roadmarks) || []).filter(m => day(g) - m.day <= 6).pop(); return M ? {k: M.id} : null; },
    say: L('toll|wry|Toll men have better boots than we do. I noticed.', 'toll|Whose road is it, anyway? I have never once met the king.', 'poachers|tense|I keep thinking about the size of those rabbits.', 'poachers|You can tell who is hungry by how they stand.',
      'deserters|grim|They had the look of men who sleep in turns.', 'deserters|I wonder if the one with the cough got home.', 'mud|merry|I found more of that road in my ear this morning.', 'mud|wry|The carter called me a fine strong lad. I am having that written down.',
      'rivalblock|tense|Next time they stop, they can stop somewhere wider.', 'rivalblock|wry|Two guilds and one road. You would think we could count to one.'),
    ex: L(['toll|Would you take tolls, if you had a chain?', 'If I had a chain I would sell the chain.'], ['poachers|Did you ever take a rabbit that was not yours?', 'The rabbit never said whose it was.'], ['deserters|Would you have run?', 'Ask me on a day I have not eaten.'],
      ['mud|Is that mud, or is that your leg?', 'It has been a long week. I have stopped asking.'], ['rivalblock|What was it about, in the end?', 'Nobody wanted to be the one to step in the ditch.']),
    folk: L('toll|They say you met the toll men. Everybody meets them once.', 'poachers|That wood has fed half this parish. Do not write that down.', 'deserters|There are more on the roads since the spring. Some of them are ours.', 'mud|The carter is telling it in the taproom. It has grown.', 'rivalblock|Two guilds nose to nose on the high road. My cousin saw it all.'),
    keeper: L('toll|Tolls, is it? Then I will not ask how the road was.', 'poachers|No rabbit tonight. I could not say why.', 'deserters|I leave the heel of the loaf out. It is always gone by morning.', 'mud|Boots off at the door. All of them.', 'rivalblock|They were in here too, saying it was you.'),
    house: L('toll|The clerk has a column for tolls. He sighs when he opens it.', 'poachers|Cook says rabbit is off, and to stop looking at her like that.', 'deserters|Two of the porters carried spears once. They do not talk of it.', 'mud|Whoever wore those boots on the stairs, there is a brush by the pump.', 'rivalblock|The Steward asked who shoved first. Nobody has remembered yet.')},
  {id: 'beast_slain', feat: ['iq-m5-277'], where: 'town,hall,camp', w: 1.1,
    live: g => { const S = ((g.realm && g.realm.beasts && g.realm.beasts.slain) || []).filter(s => day(g) - s.day <= 8); const s = S[S.length - 1]; if (!s) return null;
      return {k: s.by === 'you' ? (s.kind === 'giant' ? 'giant' : 'ours') : 'theirs', beast: s.name.replace(/^The /, 'the '), by: s.by === 'you' ? '' : s.by}; },
    say: L('ours|proud|We brought down {beast}. I keep saying it and it still sounds made up.', 'ours|merry|The towns are buying our drinks. I could get used to this.', 'ours|wry|My arms still hurt from {beast}.',
      'theirs|wry|{by} got {beast}. Good for them, I suppose.', 'theirs|grim|{by} killed {beast}. Another of its kind will come, and remember.',
      'giant|proud|There was more beyond that lair than anyone knew. Not any more.', 'giant|tense|I still dream about that hall beyond the lair.'),
    ex: L(['ours|proud|Did you see it go down?', 'I was underneath it at the time. I felt it go down.'], ['ours|merry|Where are you hanging the head?', 'Where everyone can see it. The great hall, obviously.'],
      ['theirs|Should that have been us?', 'Maybe. There will be another.'], ['giant|How did nobody know that hall was there?', 'Nobody who found it came back to say.']),
    folk: L('ours|They say the «G» brought down {beast}! Drinks are on the house tonight.', 'ours|awed|That\'s them, the ones who killed {beast}.', 'theirs|{by} killed {beast}, they say. The roads are open again.', 'giant|The «G» found something beyond a dungeon\'s lair, and killed it.'),
    keeper: L('ours|For the ones who killed {beast}? Anything you like.', 'theirs|{by} came through here with {beast}\'s head on a cart. Loud lot.'),
    house: L('ours|proud|The head is going up in the great hall. The porters are arguing about how.', 'ours|The towns have sent thanks. A whole cart of it, mostly cheese.', 'giant|The masons say they\'ve never mounted anything that big.')}
,
  /* the turning year (M6.4, sim/year.js, sim/themes.js): the part of the year that changes the play; a themed season */
  {id: 'yearpart', feat: ['iq-m5-301'], where: 'town,hall,camp', w: .8,
    live: g => { const Y = g.realm && g.realm.year; return Y && Y.part ? {k: Y.part} : null; },
    say: L('winter|grim|The roads are hard going in this cold. Everything takes longer.', 'winter|wry|Prices go up with the snow. Funny, that.', 'winter|tense|Stay on the road. The drifts hide the ditches.',
      'thaw|tense|The fords are running high. We go round or we get wet.', 'thaw|wry|Every stream in the realm thinks it is a river this week.', 'thaw|eager|The thaw. The roads will be open properly soon.',
      'harvest|merry|Bread is cheap and the ale is fresh. I like the harvest.', 'harvest|merry|Every barn has a feast in it this month.', 'harvest|wry|The bakers practically give it away at harvest.',
      'summer|merry|Fairs on every crossroads. The whole realm is out.', 'summer|eager|Long days. Good for the road.', 'summer|wry|Another fair. I have bought three hats.'),
    ex: L(['winter|Why does everything cost more?', 'Winter. Everyone is burning wood they had to buy.'], ['thaw|Can we cross?', 'Not here. The water is up to a horse\'s chest.'], ['harvest|Is bread really this cheap?', 'At harvest it is. Buy now.'], ['summer|Another fair?', 'It is summer. There is always another fair.']),
    folk: L('winter|Mind the ice on the bridge, friends.', 'thaw|The ford is out. Take the long road.', 'harvest|Fresh loaves, cheap as you like!', 'summer|There is a fair at the crossroads, have you heard?'),
    keeper: L('winter|Prices are up, I am afraid. Winter.', 'harvest|Bread is a fifth off this month. Harvest.'), house: L('winter|The porters are bringing in more wood than ever.', 'harvest|The cook has been baking all day.')},
  {id: 'themed', feat: ['iq-m5-301'], where: 'town,hall,camp', w: .6,
    live: g => { const T = g.themes; if (!T || !T.id) return null; return {k: (T.got || []).includes(T.id) ? 'got' : 'on'}; },
    say: L('on|eager|There is a feel to this season. Like something we should make our mark on.', 'on|merry|Bunting in every square. The season has a name and everyone uses it.', 'on|wry|Everyone keeps telling me what season it is. I know what season it is.', 'got|proud|The season\'s colours are ours. I want a new cloak.', 'got|merry|We earned the season. The tailors will be busy.', 'got|wry|New colours. The old ones had only just stopped fading.'),
    ex: L(['on|What does the season want from us?', 'Three deeds. The Steward has them written up.'], ['got|Did we really earn the colours?', 'We did. Sewn free, too.']),
    house: L('on|The seamstresses are waiting to hear if we earn the season\'s colours.')},
  /* loyalty (M6.6, sim/loyalty.js): a hero who asked to be heard, and how it was answered */
  {id: 'loyal', feat: ['iq-m5-300'], where: 'hall,town', w: .7,
    live: g => { const L = g.realm && g.realm.loyal; if (!L) return null; if (L.ask && g.heroes[L.ask.hero]) return {k: 'ask', mate: L.ask.hero};
      const e = (L.log || [])[L.log.length - 1]; if (!e || day(g) - e.day > 5 || !g.heroes[e.hero]) return null; return {k: e.choice, mate: e.hero}; },
    say: L('ask|tense|{mate} has been sitting at the window for days. Someone should talk to them.', 'ask|wry|{mate} is asking about pay again. Loudly.', 'ask|grim|{mate} says the guild has forgotten them.',
      'word|merry|{mate} looks lighter since they had a word with the guild.', 'word|wry|A word goes a long way with {mate}. So does ale.', 'raise|merry|{mate} got a raise. They are buying, apparently.', 'raise|proud|{mate} is out in the yard before dawn now. Funny what a raise does.',
      'no|grim|{mate} was told not now. They have gone quiet.', 'no|wry|Not now, they told {mate}. Not ever, {mate} heard.'),
    ex: L(['ask|What is eating {mate}?', 'Too long at home with nothing to do.'], ['raise|Did {mate} really get more pay?', 'They did. Do not ask for the same.'], ['word|Is {mate} all right now?', 'Better. Someone listened.']),
    house: L('ask|{mate} has been short with the porters. That is not like them.', 'raise|The clerk booked a raise for {mate}. The Steward signed it himself.')},
  /* hero stats (M6.6, sim/herostats.js): the Company's strongest, quickest, most learned, steadiest and hardiest, remarked on */
  {id: 'stats', feat: ['iq-m5-300'], where: 'town,hall,camp', w: .6,
    live: g => { const M = ((g.company && g.company.members) || []).filter(n => g.heroes[n]); if (M.length < 2) return null; const k = STATS_K[day(g) % STATS_K.length];
      const best = M.map(n => [n, statsOf(g.heroes[n])[k]]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0]; return {k, mate: best[0]}; },
    say: L('str|wry|{mate} carried the litter half a mile and did not stop to breathe.', 'str|merry|If a door will not open, give it to {mate}.', 'str|proud|{mate} turned that statue on their own. I watched.',
      'dex|wry|{mate} saw the tripwire before I saw the corridor.', 'dex|merry|Nobody picks a pocket near {mate}. Nobody tries twice.', 'dex|tense|Follow {mate}\'s feet in there. Exactly.',
      'int|wry|{mate} read the runes on that door like a shopping list.', 'int|awed|I asked {mate} what the riddle meant. I still do not understand the answer.', 'int|merry|{mate} has opinions about every carving we pass.',
      'wil|proud|{mate} never flinches. Not once.', 'wil|tense|When it gets bad I watch {mate}. If they are calm, I am calm.', 'wil|wry|Curses slide off {mate} like rain.',
      'vit|wry|{mate} drank from the bad well and was fine. Of course.', 'vit|merry|{mate} could walk through a fen in winter and come out whistling.', 'vit|proud|Nothing keeps {mate} down for long.'),
    ex: L(['str|Who forces the bars this time?', 'Who do you think. {mate}.'], ['dex|Who goes first?', '{mate}. They see everything.'], ['int|Can anyone read that?', '{mate} can.'], ['wil|How is {mate} so calm?', 'Practice. And stubbornness.'], ['vit|Is {mate} ever ill?', 'Not that anyone has seen.']),
    house: L('str|The porters asked {mate} to move the anvil. They did, in one go.', 'int|{mate} spent the evening in the archive again.')},
  /* enemies that adapt (M6.5, sim/adapt.js): a family that has learned from the Company, or one going back to its old ways */
  {id: 'adapt', feat: ['iq-m5-299'], where: 'town,hall,camp', w: .9,
    live: g => { const A = g.realm && g.realm.adapt; const e = A && (A.log || [])[A.log.length - 1]; if (!e || day(g) - e.day > 8) return null;
      const F = A.fam[e.fam] || {}; return {k: e.k, fam: ((FAMILIES[e.fam] || {}).plural) || e.fam, more: ({archer: 'archers', caster: 'casters', brute: 'brutes', skirmisher: 'flankers'})[({blades: 'archer', shields: 'archer', arrows: 'caster', spells: 'brute', notank: 'skirmisher'})[F.way]] || 'more of them'}; },
    say: L('up|tense|The {fam} have changed. More {more} every time we go in.', 'up|wry|The {fam} are learning. I do not like monsters that learn.', 'up|grim|They saw how we fight. Now the {fam} bring {more}.', 'fade|wry|The {fam} have forgotten us already. Good.', 'fade|eager|We fought the {fam} another way and they never knew what to do.'),
    ex: L(['up|Is it me, or are there more {more}?', 'It is not you. The {fam} have worked us out.'], ['up|What do we do?', 'Something else. Anything else.'], ['fade|They are back to how they were.', 'Because we are not.']),
    folk: L('up|They say the {fam} in the old places are cleverer than they were.'), keeper: L('up|Hunters say the {fam} have changed their ways. Mind yourselves.'), house: L('up|The Steward has been reading the Bestiary late into the night.')},
  /* guild raids (M6.5, sim/guildraid.js): one set and on the way, one just won or lost */
  {id: 'graid', feat: ['iq-m5-299'], where: 'town,hall,camp', w: 1,
    live: g => { const G = g.realm && g.realm.graid; if (!G) return null; if (G.plan) return {k: 'set', ward: G.plan.name.replace(/^The /, 'the '), with: G.plan.parties.map(p => p.name).join(' and ')};
      const L = (G.log || [])[G.log.length - 1]; if (L && day(g) - L.day <= 6) return {k: L.won ? 'won' : L.shut ? 'shut' : 'lost', ward: L.name.replace(/^The /, 'the '), with: L.with.map(p => p.name).join(' and ')}; return null; },
    say: L('set|eager|Three parties into {ward}. Never seen the like.', 'set|tense|We take the first wing. The others had better pull their levers.', 'set|wry|Two other guilds on our flanks. Let us hope they read the same map.',
      'won|proud|We took the heart of {ward}. It took all three of us.', 'won|merry|Three guilds round one fire after {ward}. Good night.', 'won|wry|Next time I want a wing with fewer stairs.', 'shut|grim|Both other wings fell back. We stood at the heart\'s door, shut out.', 'shut|wry|All that way for a locked door.', 'shut|tense|Two parties carried out. It is worse down there than anyone said.', 'lost|grim|We reached the heart of {ward} and it threw us out.', 'lost|wry|The master of {ward} was not impressed by any of us.', 'lost|tense|We got out of {ward}. That is the best I can say.'),
    ex: L(['set|What if one of the others falls back?', 'Then we go round for their lever ourselves.'], ['won|Did you see the levers go?', 'I heard them. Like the whole place unlocking.'], ['shut|Whose fault was it?', 'Nobody\'s. The wings were worse than anyone thought.']),
    folk: L('set|They say three guilds are going into {ward} at once.', 'won|The «G» and {with} took the heart of {ward}!'),
    keeper: L('set|Into {ward}? Then eat well first.'),
    house: L('set|The Steward has drawn three routes on one map. He says it is a guild raid.')},
  /* the mythic grades (M6.5, sim/mythic.js): Grade IX or X just opened; a grand dungeon's master in its mythic form */
  {id: 'mythic', feat: ['iq-m5-299'], where: 'town,hall,camp', w: .9,
    live: g => { const R = g.realm; if (!R || !(R.mythicSeen >= 9) || day(g) - (R.mythicOn || 0) > 10) return null; return {k: R.mythicSeen >= 10 ? 'ten' : 'nine'}; },
    say: L('nine|awed|Past Grade VIII. I did not know there was a past.', 'nine|tense|They say the Grade IX halls go down further than the maps.', 'nine|eager|After the Crypt of Ash, I thought we were done. Apparently not.',
      'ten|grim|Grade X. Even the Steward said it quietly.', 'ten|proud|Three Grade IX dungeons cleared. There is only one grade left.', 'ten|tense|Grade X. I keep checking my straps.'),
    ex: L(['nine|What is past Grade VIII?', 'Grade IX. Deeper, and worse, and richer.'], ['ten|Is there anything past X?', 'Ask me when we come back from one.']),
    folk: L('nine|The «G» goes where no guild\'s maps go, now.', 'ten|They say the «G» has opened the last grade of all.'),
    keeper: L('nine|Past Grade VIII? Then you will want the good rope.'),
    house: L('nine|The Steward has had new maps drawn. Most of them are blank.')},
  /* Hollow Rifts (M6.5, sim/rifts.js): one torn open near by, the hardest kind, closed by the Company or another guild */
  {id: 'rift', feat: ['iq-m5-299'], where: 'town,hall,camp', w: 1,
    live: g => { const F = g.realm && g.realm.rifts; if (!F) return null; const S = SITES.filter(s => s.dyn === 'rift' && s.rift);
      const open = S.find(s => !s.gone), last = (F.log || []).slice().reverse().find(e => (e.k === 'ours' || e.k === 'theirs') && day(g) - e.day <= 5);
      if (last) return {k: last.k, rift: last.site.replace(/^The /, 'the '), by: last.by || ''};
      if (open) return {k: open.rift.hard ? 'hard' : 'open', rift: open.name.replace(/^The /, 'the ')};
      return null; },
    say: L('open|tense|They say {rift} has torn open. Halls that should not be there.', 'open|eager|A Rift, open for three days. I would like a look inside before it shuts.', 'open|wry|Another hole in the world. Somebody should really fix these.',
      'hard|grim|This Rift is the worst kind. Four kinds of trouble at once.', 'hard|eager|The hardest Rift yet. If we can do that one, we can do anything.',
      'ours|proud|We closed {rift}. It shut behind us like a door.', 'ours|merry|I brought back a bit of {rift}. It hums at night.', 'ours|wry|My ears are still ringing from {rift}.',
      'theirs|wry|{by} got to {rift} before us. Next time.', 'theirs|grim|{by} closed {rift}. Fair enough. There will be another.'),
    ex: L(['open|What is it like, inside a Rift?', 'Wrong. The stone is the wrong colour and the air tastes of storms.'], ['open|tense|Do we go in?', 'If the Steward says so. Three days and it is gone.'],
      ['hard|Four conditions at once?', 'And the pay to match, they say.'], ['ours|proud|Did you see it close?', 'I heard it. Like a breath let out.'], ['theirs|Should we have gone?', 'There will be another within the week.']),
    folk: L('open|There\'s a light in the sky over {rift}. Violet, like a bruise.', 'open|tense|Nobody goes near {rift}. Things came out of it, the shepherds say.', 'ours|They say the «G» closed {rift}! Went in and shut it from inside.', 'theirs|{by} came back from {rift} singing.'),
    keeper: L('open|Going into the Rift? Take an extra torch. The dark in there is hungry.', 'ours|You closed {rift}? Then this one is on the house.', 'hard|They say {rift} is the worst yet. I would not.'),
    house: L('open|The Steward has the map out. There\'s a Rift open, he says.', 'ours|The porters set the shard up in the trophy room. It glows a little at night.')},
  /* guilds together (iq-m5-291, M6.3, sim/together.js, sim/waitroom.js): a pact sworn, steady or cooling; an ally's call;
     what was shared with an ally; the waiting room's listings; the coalition against a Nemesis */
  /* the collections catching up with M6 (CG1, the collections design signed off 17 Nov): a great beast's curio or relic
     carried home from its battlefield, a beast's head won back off a rival's wall, a deed of War, Beasts or Together */
  {id: 'coll_find', feat: ['iq-m5-310cg'], where: 'town,hall,camp', w: 1.1,
    live: g => { const d = day(g), B = g.realm && g.realm.beasts, F = B && B.finds, nm = k => ((BEAST_KINDS[k] || {}).name || 'the beast').replace(/^The /, 'the ');
      if (F && d - F.day <= 6) return F.relic ? {k: 'relic', beast: nm(F.kind)} : {k: 'curio', beast: nm(F.kind)};
      const H = (g.trophies || []).filter(t => t && t.back && t.beast && d - (t.day || 0) <= 6).pop(); if (H) return {k: 'head', beast: nm(H.beast)};
      const D = (g.deeds && g.deeds.done) || {}, M6 = /^(war_|tog_|beast_(lessers|elders|learned|first|healer))/;
      return Object.keys(D).some(id => M6.test(id) && d - D[id] <= 3) ? {k: 'deed'} : null; },
    say: L('relic|awed|Something in {beast} wasn\'t meant to be found. We found it.', 'relic|What we took off {beast} is cold to the touch. Or warm. Depends.', 'relic|wry|I\'ve carried heavier things than a relic. None that hummed at me, mind.',
      'curio|I kept a bit of {beast}. For the cabinet, before anyone asks.', 'curio|wry|The archivist will ask where I picked this up. Under it, mostly.', 'curio|Every kind we bring down leaves the cabinet something. It\'s odd now.',
      'head|triumphant|That head was on their wall a week ago. Now it\'s on ours.', 'head|wry|They\'ll miss that head more than the gold, I reckon.', 'head|We didn\'t kill it, but we brought it home. That counts for something.',
      'deed|The clerk wrote a new chapter in the Book of Deeds today.', 'deed|wry|Raids, beasts, allies. The book\'s got a lot longer.'),
    ex: L(['relic|Where does a thing like that go?', 'On a podium, where everyone can see it and nobody can touch it.'], ['curio|What will you do with that?', 'The cabinet. It\'ll sit next to a mermaid\'s comb and look out of place.'],
      ['head|Did they put up a fight for it?', 'Not for the head. They were busy guarding the gold.'], ['deed|What chapter is that one in?', 'A new one. The clerk had to rule fresh lines.']),
    folk: L('relic|They say the «G» cut a relic out of a great beast. Believe that?', 'head|The «G» came home from a raid with a beast\'s head on a cart.', 'curio|The «G» keep bits of every beast they bring down. Odd lot.'),
    keeper: L('relic|Something off a great beast? Keep it off my counter.', 'head|I hear that head has been on two walls this month. Busy head.'),
    house: L('relic|Another podium wanted, by the look of it. Mind the glow when you dust.', 'curio|Make room in the cabinet. And label it, this time.', 'head|The porters are getting good at hanging heads. They\'ve had the practice.', 'deed|The clerk wants more ink for the Book of Deeds.')},
  /* the Rifts and the mythic grades in the collections (CG2): one of the Rifts' own relics or curios brought out of a last
     hall, a hardest Rift's heart-shard hung, a legendary skill learned past Grade VIII, a deed of the Rifts or the mythic grades */
  {id: 'coll_rift', feat: ['iq-m5-310cg'], where: 'town,hall,camp', w: 1,
    live: g => { const d = day(g), F = g.realm && g.realm.rifts && g.realm.rifts.finds, nm = x => String(x || 'the Rift').replace(/^The /, 'the ');
      if (F && d - F.day <= 6) return F.relic ? {k: 'relic', rift: nm(F.site)} : F.curio ? {k: 'curio', rift: nm(F.site)} : F.hard ? {k: 'heart', rift: nm(F.site)} : null;
      if (Object.values(g.heroes || {}).some(h => h && h.rare && h.rare.deeds && ['mythic', 'elder', 'rifthard'].some(k => h.rare.deeds[k] && d - h.rare.deeds[k] <= 4))) return {k: 'skill'};
      const D = (g.deeds && g.deeds.done) || {}; return Object.keys(D).some(id => /^(rift_|mythic_master$|master(9|10)$)/.test(id) && d - D[id] <= 3) ? {k: 'deed'} : null; },
    say: L('relic|awed|What hung in the last hall of {rift} came home. It hums at night.', 'relic|tense|We took a thing out of {rift} before it shut. Hope it was ours.',
      'curio|wry|I pocketed something odd in {rift}. The archivist will love it.', 'curio|The thing from {rift} doesn\'t behave. That\'s how you know.',
      'heart|proud|The heart of {rift}, on a board. Four conditions, and we walked out.', 'heart|grim|I\'m not sure all of me came back out of {rift}.',
      'skill|awed|Something past the deepest grade changes you. I can feel it in my hands.', 'skill|proud|A deed of legend, they\'re calling it. I just call it the worst day I\'ve had.',
      'deed|The clerk wrote the Rifts into the Book of Deeds. Fresh quill.', 'deed|wry|Past Grade VIII, the book says. As if the book was there.'),
    ex: L(['relic|What is it, the thing from {rift}?', 'Something from the other side. It\'ll sit on a podium and behave, I hope.'], ['curio|Should we be keeping that?', 'The cabinet\'s kept stranger. Just don\'t turn it over.'],
      ['heart|Was it worth it, the hardest kind?', 'Ask me once the shaking stops.'], ['skill|Where did you learn that?', 'Down where the grades stop. You\'ll see, one day.'],
      ['deed|Another page in the Book of Deeds?', 'A new grade of page, the clerk says.']),
    folk: L('relic|They say the «G» brought a thing out of a Rift with no reflection.', 'heart|The «G» closed the worst Rift yet. A carter saw them come out.',
      'skill|One of the «G»\'s heroes came back from the mythic grades changed.'),
    keeper: L('relic|Something out of a Rift? Not at my counter, thank you.', 'curio|You found that in a Rift? I\'ve no shelf for things that fall upward.'),
    house: L('relic|Another podium. Dust this one with a long brush.', 'curio|The cabinet\'s getting strange. Mind the stone, it won\'t stay put.', 'heart|The heart-shard wants its own board. The joiner says it hums.')},
  /* the treasure room by what it holds (iq-m5-311, view/vaultdress.js): the open gold heaped high, the room near bare, a raid
     just carried off its share, every lock slot holding a piece; the quartermaster's own words at his strongbox (qm) */
  {id: 'vault_fill', feat: ['iq-m5-311'], where: 'hall,camp,town', w: .8,
    live: g => { const k = fillWord(g); return k ? {k} : null; },
    say: L('full|proud|Went down to the chamber. You can\'t see the flags for the coin any more.', 'full|wry|The pallets are bowing. Someone tell the joiner before one goes.', 'full|There\'s more gold down there than I\'ve seen in my life. Counted, too.',
      'thin|grim|The chamber echoes. That\'s never a good sound in a treasure room.', 'thin|wry|Swept pallets and an honest quartermaster. That\'s all we have below.', 'thin|One good contract and the pallets fill again. That\'s the job.',
      'raided|grim|They knew where the open gold was. Straight past the coffers to it.', 'raided|tense|A broken chest, coins all down the stair. I keep seeing it.', 'raided|We have three days. Then it\'s theirs for good.',
      'locked|Every cage below has something in it now. Pick carefully what goes in next.', 'locked|proud|The best of it is behind bars down there. No raider is walking off with that.'),
    ex: L(['full|Is it all ours, down there?', 'Every coin of it. The reserve\'s sealed and the rest is heaped.'], ['thin|How bad is the chamber?', 'Bad enough that the quartermaster counts it twice to make it last.'],
      ['raided|How much did they take?', 'Enough to see the gaps on the pallets. Not the coffers, though.'], ['locked|Room in the cages?', 'Not one. Something will have to come out first.']),
    house: L('full|The quartermaster asked for another lamp in the chamber. Says the gold blinds him.', 'thin|wry|Not much to dust down below these days.', 'raided|We swept the stair twice and still found coins in the cracks.', 'locked|The porters have stopped asking which cage is which.'),
    qm: L('full|Heaped to the beams below. Every coin with its line in the book.', 'full|wry|I need a bigger ledger, or a smaller guild.', 'full|The reserve\'s sealed. The rest I can see from the stair.',
      'thin|grim|Two pallets and a rumour. Bring something home, please.', 'thin|I count the same coins every morning. They don\'t multiply.',
      'raided|grim|Short. I know to the coin how short.', 'raided|tense|The coffers held. The open gold didn\'t.', 'locked|Every slot locked. Choose what matters before the next raid.'),
    folk: L('full|They say the «G» keep their gold in heaps. Heaps, like hay.', 'raided|I heard the «G» were raided. Coins on the road out of their gate, someone said.'),
    keeper: L('full|The «G» pay on the nail these days. Their vault must be groaning.')},
  /* the treasure room as a grand vault (iq-m5-342, view/vaultdress.js): the gold cast in bars and stacked once the pallets
     are full, the great round door stood open in the antechamber, the finest pieces on show below */
  {id: 'vault_grand', feat: ['iq-m5-342'], where: 'hall', w: .6,
    live: g => { const F = vaultFill(g); if (F.t < 1 || F.raided) return null; return F.t >= 2 && F.f > 2**((6 + 4*F.t)/3) + 2 ? {k: 'bars'} : {k: 'door'}; },
    say: L('bars|proud|They\'ve started casting it into bars down there. The pallets ran out of room.', 'bars|wry|Stacked like bricks, the gold. I keep wanting to build something with it.', 'bars|Go and look at the bars once. Then try telling me we\'re a small guild.',
      'door|The great door stood open again this morning. You could drive a cart through it.', 'door|wry|I counted the bolts on the vault door. Lost count at the second ring.', 'door|proud|That door was made for a king\'s treasure. Now it keeps ours.'),
    ex: L(['bars|Why cast it into bars at all?', 'Coin rolls. Bars stack. And they count quicker.'], ['door|Does anyone ever shut the great door?', 'Every night. It takes two of the household and a lot of swearing.'],
      ['bars|Whose is the harness on the dummy below?', 'Nobody\'s yet. It\'s waiting for someone good enough.']),
    house: L('bars|The quartermaster wants the bars stacked crosswise. Says it shows the stamps.', 'door|Oil for the vault door\'s hinge again. It groans like an old bear.'),
    qm: L('bars|Every bar stamped and every stamp in the book.', 'bars|wry|The pallets gave up. The bars don\'t complain.', 'door|The door\'s open while I count. Shut when I\'m done. That\'s the rule.'),
    folk: L('bars|They say the «G» have gold in bars now, stacked to the knee.')},
  /* tomes and deeds (iq-m5-312, the book under COLLECTIONS, sim/tomebook.js): a mastery tome found, a tome read, a tome
     left waiting on the archive shelf for someone to reach its level, a deed of legend done; never the skill's name */
  {id: 'tome_deed', feat: ['iq-m5-312'], where: 'town,hall,camp', w: 1,
    live: g => { const d = day(g), S = Array.isArray(g.tomes) ? g.tomes : [], Lg = Array.isArray(g.tomeLog) ? g.tomeLog : [];
      if (S.some(t => t && t.day && d - t.day <= 6) || Lg.some(e => e && e.day && d - e.day <= 3)) return {k: 'found'};
      if (Lg.some(e => e && e.read && d - e.read <= 4)) return {k: 'read'};
      if (Object.values(g.heroes || {}).some(h => h && h.rare && h.rare.deeds && ['named', 'deathmark', 'champion'].some(k => h.rare.deeds[k] && d - h.rare.deeds[k] <= 4))) return {k: 'deed'};
      return S.length ? {k: 'shelf'} : null; },
    say: L('found|awed|A mastery tome, out of the dark. The binding alone is older than the hall.', 'found|Nobody\'s to open that tome until someone\'s ready for it. Steward\'s orders.',
      'found|wry|We fought all day and the best thing in there was a book. I\'m not complaining.', 'found|tense|Careful with it. Whoever wrote that tome didn\'t mean it for us.',
      'read|weary|Up all night with that tome, by the look of them. It shows.', 'read|awed|Whatever was in that tome, it\'s in their hands now. You can see it.',
      'read|triumphant|Read cover to cover, and it took. Not everyone can say that.',
      'deed|triumphant|The clerk wrote it in Tomes and Deeds tonight. A deed of legend, he says.', 'deed|weary|A deed of legend. I\'d settle for a quiet week after it.',
      'deed|They\'ll sing about that fight. I\'d rather they sang it badly and soon.',
      'shelf|There\'s a tome on the archive shelf nobody here can read yet. It waits.', 'shelf|wry|That tome on the shelf is the most patient thing in the hall.',
      'shelf|Someone ought to train harder. That tome won\'t read itself.'),
    ex: L(['found|What\'s in the tome, then?', 'Nobody knows till someone of its calling can read it.'], ['found|Who gets it?', 'Whoever\'s strong enough to read it. Steward decides.'],
      ['read|Was it worth the candles?', 'Ask me after the next fight.'], ['read|Did it change anything?', 'My hands know something they didn\'t yesterday.'],
      ['deed|Did you feel it, after?', 'Something settled. Like a lesson finally sinking in.'], ['deed|Is it in the book yet?', 'The clerk was writing before we\'d washed.'],
      ['shelf|Still nobody for that tome?', 'Not yet. A few more years in someone\'s arms.']),
    folk: L('found|They say the «G» brought a book out of a dungeon. Who fights for a book?', 'deed|The «G» did something they\'ll be singing in the taverns for a year.',
      'read|One of the «G»\'s lot read a tome no scholar in town could open.'),
    keeper: L('found|A mastery tome? I\'d not sell it if I had it. I\'d not open it either.', 'deed|Heard what your lot did. Drinks are on the house. Well, one is.'),
    house: L('found|The tome\'s on the archive shelf. Gloves when you dust it, the clerk says.', 'read|Leave the candles in the reading room. Someone sat up with that tome all night.',
      'shelf|That tome on the shelf wants a cloth over it. The light fades the ink.', 'deed|The clerk\'s writing up another deed. He wants better ink.')},
  {id: 'pact', feat: ['iq-m5-291'], where: 'town,hall,camp', w: .9,
    live: g => { const T = g.realm && g.realm.together, P = T && (T.pacts || []); if (!P || !P.length) return null; const fresh = P.find(p => day(g) - p.since <= 8), cool = P.find(p => p.warm < 25);
      const p = fresh || cool || P[0]; return {k: fresh ? 'sworn' : cool ? 'cool' : 'held', ally: p.name.replace(/^The /, 'the '), Ally: p.name}; },
    say: L('sworn|proud|A pact with {ally}. The guild grew up overnight.', 'sworn|wry|Allies. Now we have to remember their names.', 'sworn|merry|{Ally} and us, sworn. Somebody owes me a drink for that.',
      'held|{Ally} have our backs, and we have theirs. That is the deal.', 'held|tense|If raiders come, {ally} ride for the hall. Fast, I hope.', 'held|wry|An ally is a friend who sends a bill.',
      'cool|grim|We keep missing {ally}\'s calls. That won\'t hold.', 'cool|tense|Someone should answer {ally} before they stop asking.'),
    ex: L(['sworn|Do we trust {ally}?', 'Enough to swear. Not enough to leave the vault open.'], ['held|What does a pact even give us?', 'Blades at the gate when we need them, and a share of the work.'],
      ['cool|Have we let {ally} down?', 'A little. Answer the next call and they will forget it.'], ['held|wry|Do allies come to the feasts too?', 'Only if we feed them.']),
    folk: L('sworn|They say the «G» swore a pact with {ally}.', 'held|Two guilds sworn together. The Cult will think twice.', 'cool|They say {ally} are cross with the «G». Letters unanswered.'),
    keeper: L('sworn|A pact with {ally}? Then their lot drink here on your word.', 'held|{Ally} were through here asking after the «G». Friendly sorts.'),
    house: L('sworn|proud|The Steward wrote {ally} in the big ledger. Twice.', 'cool|The Steward frowns at letters from {ally} left waiting.')},
  {id: 'ally_call', feat: ['iq-m5-291', 'r8-together'], where: 'town,hall,camp', w: 1,
    live: g => { const T = g.realm && g.realm.together; if (!T) return null; const C = (T.calls || []).find(c => !c.answer), H = T.cult && T.cult.by === 'both' ? T.cult : null, V = T.caravan;
      if (H){ const P = placeById(H.place); const a = (((g.realm.rivals || {}).list || []).find(z => z.id === H.id) || {name: 'our allies'}).name.replace(/^The /, 'the '); return {k: 'hold', ally: a, Ally: a.replace(/^./, c => c.toUpperCase()), town: P ? P.name : 'the town'}; }
      if (T.fire && !T.fire.set){ const a = T.fire.name.replace(/^The /, 'the '); return {k: 'fire', ally: a, Ally: T.fire.name, town: 'Greyhedge'}; }      /* the north's together calls (R8 N-TOG) */
      if (V) return {k: V.sledge ? 'sledge' : 'caravan', ally: V.name.replace(/^The /, 'the '), Ally: V.name, town: placeName(V.to) || 'the next town'};
      if (C) return {k: 'asked', ally: C.name.replace(/^The /, 'the '), Ally: C.name, town: placeName(C.place || C.to) || 'a town'}; return null; },
    say: L('hold|tense|The Cult comes for {town}. We stand with {ally}.', 'hold|grim|Two guilds against the Cult. I like those odds better.', 'hold|eager|Let them come. {town} is ours tonight.',
      'caravan|We ride with the wagons to {town}. Eyes on the trees.', 'caravan|wry|Escorting cheese again. With {ally}, at least.', 'caravan|tense|Bandits love a slow wagon.',
      'sledge|Beside the sledges to {town}. Keep an eye on the drifts.', 'sledge|wry|Running behind a dog team with {ally}. Glamorous.', 'sledge|tense|Wolves follow sledge trains. Everyone up here says so.',
      'fire|tense|The Blight\'s at Greyhedge\'s line. We stand on it with {ally}.', 'fire|grim|Axes and fire against the grey. I\'d rather fight something that bleeds.', 'fire|eager|Hold the break, burn it clean. Simple work.',
      'asked|{Ally} have asked for us. We should answer.', 'asked|wry|Allies always need something on the one day you are tired.'),
    ex: L(['hold|Will {ally} really come?', 'They asked us. They will be there first.'], ['caravan|What is in the wagons?', 'Whatever it is, it pays us both.'], ['sledge|Can the dogs outrun wolves?', 'Not loaded. That\'s why we\'re here.'], ['fire|What crosses the break if we don\'t hold it?', 'Grey. All of it. Up to the stockade.'], ['asked|Do we go?', 'That is the Steward\'s question to answer, and the guild\'s.']),
    folk: L('fire|The guilds are going out to the firebreak? Bless them.', 'sledge|Two guilds for one sledge train. Must be furs worth having.', 'hold|Two guilds here to hold {town}. Sleep in your boots.', 'caravan|Two guilds guarding one merchant. He must be carrying gold.'),
    keeper: L('hold|tense|If the Cult comes tonight, I bar the door. You\'re inside.', 'caravan|The wagons leave at first light. Breakfast is paid for.'),
    house: L('asked|A rider from {ally} came. The Steward has gone quiet.', 'hold|The Company has gone to hold {town}.')},
  {id: 'together_done', feat: ['iq-m5-291'], where: 'town,hall,camp', w: 1,
    live: g => { const T = g.realm && g.realm.together, e = T && (T.log || []).slice().reverse().find(x => x.k === 'shared' && day(g) - x.day <= 6); if (!e) return null;
      const w = e.what || '', k = /^Cleared|^Worked/.test(w) ? 'joint' : /^Held/.test(w) ? 'held' : /wagons/.test(w) ? 'caravan' : /hall/.test(w) && /hold|raided|Stood with/.test(w) ? 'defend' : /^Rode with/.test(w) ? 'rode' : /Hunted|Stood with/.test(w) ? 'hunt' : 'joint';
      return {k, ally: (e.name || 'our allies').replace(/^The /, 'the '), Ally: e.name || 'Our allies'}; },
    say: L('joint|merry|Easiest split I\'ve ever done, beside {ally}.', 'joint|wry|{Ally} found the good chest first. Next time.', 'joint|proud|Two parties, one dungeon, nobody lost. That is how it is done.',
      'held|proud|We held the town with {ally}. The Cult ran.', 'held|grim|I never want to see that many cultists in one street again.',
      'caravan|Every wagon in, and the fee shared. Good day.', 'caravan|wry|The merchant hugged me. I did not ask for that.',
      'defend|proud|{Ally} rode in when raiders came. That\'s a pact.', 'defend|tense|Our hall, their blades, and still a close thing.',
      'rode|eager|Their riders and ours at that gate. I would do it again.', 'hunt|proud|We hunted with {ally}. Good aim, that lot.', 'hunt|wry|{Ally} talked the whole way there and back.'),
    ex: L(['joint|Would you go in with {ally} again?', 'Any day. They split fair.'], ['held|Did you see {ally}\'s captain on the barricade?', 'Saw her lose a helmet and keep fighting.'],
      ['defend|Would they have held without us?', 'Would we have held without them? That is the better question.'], ['hunt|Who did the most harm, us or them?', 'Ask me after a drink.']),
    folk: L('held|They say two guilds held the town against the Cult. Side by side.', 'joint|The «G» and {ally} came out of the old dungeon laughing.', 'caravan|The merchant can\'t stop talking about his two guilds.'),
    keeper: L('held|Anything for the guilds who held the town. Pick a table.', 'joint|{Ally} were in earlier. Toasted the «G», would you believe.'),
    house: L('defend|The household has sent a ham to {ally} for coming to the gate.', 'joint|The Steward split the takings to the last copper.')},
  {id: 'waiting_room', feat: ['iq-m5-291'], where: 'town,hall,camp', w: .8,
    live: g => { const T = g.realm && g.realm.together, L = T && (T.room || []).filter(x => x.host !== 'us'); if (!L || !L.length) return null; const x = L[0];
      const hn = (x.name || 'another guild').replace(/^The /, 'the '); return {k: x.k === 'hunt' ? 'hunt' : 'joint', host: hn, Host: hn.replace(/^./, c => c.toUpperCase()), place: x.k === 'hunt' ? (placeName(x.at) || 'the wilds') : ((siteById(x.site) || {}).name || 'a dungeon')}; },
    say: L('hunt|eager|{Host} hunt a beast. There\'s room for more.', 'hunt|wry|{Host} want help with a beast. Of course they do.', 'joint|{Host} want company in {place}. Could be worth it.',
      'joint|tense|A joint run in {place}. More hands, smaller split.'),
    ex: L(['hunt|Do we join {host}?', 'If we can be there in time. The waiting room says when they ride.'], ['joint|Split by heads, they say?', 'By heads. Bring more heads.']),
    folk: L('hunt|{Host} gather guilds for a beast. All the talk.'), keeper: L('joint|{Host} want one more party for {place}.'),
    house: L('hunt|The Steward\'s list for the hunt grows by the hour.')},
  {id: 'coalition', feat: ['iq-m5-291'], where: 'town,hall,camp', w: .8,
    live: g => { const T = g.realm && g.realm.together; if (!T) return null; const R = ((g.realm.rivals || {}).list || []), N = R.find(q => q.alive && !q.cult && (q.stand || 0) <= -60);
      const broke = (T.log || []).slice().reverse().find(e => e.k === 'coalition' && day(g) - e.day <= 8);
      const fw = f => f.replace(/^The /, 'the '); if (broke) return {k: T.coal && T.coal.id === broke.id ? 'won' : 'broken', foe: fw(broke.name || 'them'), Foe: fw(broke.name || 'them').replace(/^./, c => c.toUpperCase())};
      if (N && (g.realm.rank === 'A' || g.realm.rank === 'S')) return {k: 'feud', foe: fw(N.name), Foe: fw(N.name).replace(/^./, c => c.toUpperCase())}; return null; },
    say: L('feud|grim|{Foe} will not stop until someone stops them.', 'feud|tense|Our friends would ride against {foe}. Maybe it\'s time.', 'won|proud|One win against {foe}. One more and it is over.',
      'won|eager|Their gate went down quicker the second time I pictured it.', 'broken|proud|{Foe} are finished. Took a coalition, but done.', 'broken|wry|Long truce with {foe}. I will believe it when I see it.', 'feud|wry|Another raid from {foe}? We should send them a calendar.', 'won|grim|They will be ready next time. So will we.', 'broken|merry|The roads feel lighter without {foe} watching them.'),
    ex: L(['feud|Could we break {foe}?', 'Not alone. With our allies beside us, perhaps.'], ['broken|Will {foe} keep the truce?', 'They have fewer heroes to break it with now.']),
    folk: L('broken|The «G» and its friends broke {foe} at their gate.', 'feud|{Foe} hate the «G». Everyone knows it.'), keeper: L('broken|Quieter roads since {foe} were humbled. Good trade.'),
    house: L('feud|tense|The wardens double the watch at {foe}\'s name.', 'broken|The Steward slept a whole night through, he says.')},
  {id: 'beast_rank', feat: ['iq-m5-289'], where: 'town,hall,camp', w: .9,
    live: g => { const K = g.realm && g.realm.beasts && g.realm.beasts.lastRank; if (!K || day(g) - K.day > 8 || !(K.top || []).length) return null; const w = K.top[0];
      return {k: !K.won ? 'lost' : w.ours ? 'top' : 'theirs', hero: w.name.split(' ')[0], by: w.ours ? '' : (w.guild || 'another guild').replace(/^The /, 'the '), beast: K.what, healer: K.heal ? K.heal.name.split(' ')[0] : ''}; },
    say: L('top|proud|They counted who hurt it most. I had no idea anyone was counting.', 'top|wry|Next time I stand nearer the front. That prize was worth it.', 'top|merry|A beast, a prize and a story for every tavern on the coast.',
      'theirs|wry|Beaten to the prize by the other lot. Next time.', 'theirs|grim|They did more harm to it than we did. I will not forget that.', 'lost|grim|Counting who hit it hardest is cold comfort when it walked away.'),
    ex: L(['top|proud|Did you hear who did the most harm?', 'Everyone heard. They will not stop telling it.'], ['top|merry|What did the healer win?', 'Something fine. They kept us all standing, so it was earned.'],
      ['theirs|They took the prize home with them.', 'Then we hit harder next time.'], ['lost|Did anyone even scratch it?', 'Some of us. Not enough.']),
    folk: L('top|They say {hero} hurt {beast} most, and won a fine piece for it.', 'top|awed|That one did more to {beast} than anyone. {hero}, I think.', 'theirs|{hero} of {by} won the prize from {beast}.', 'lost|They counted the blows on {beast}, and still it got away.'),
    keeper: L('top|The one who hurt {beast} most? Your drink is on me.', 'top|{healer} kept them all standing, they say. Worth a fortune, that.', 'theirs|{by} were in here boasting about {hero} and {beast}.'),
    house: L('top|proud|The prize is in the stash, kept for {hero}. Hands off.', 'top|The healer\'s prize is in the stash too, kept for {healer}.')}
,
  {id: 'beast_sent', feat: ['iq-m5-330'], where: 'town,hall,camp', w: .9,
    live: g => { const B = g.realm && g.realm.beasts, H = B && B.hunt; if (!H || !H.card) return null; const b = (B.list || []).find(x => x.id === H.id); if (!b || b.gone) return null;
      return {k: H.noCo ? 'squads' : H.room ? 'room' : 'company', beast: String(H.what || 'the beast').replace(/^The /, 'the ')}; },
    say: L('company|eager|We go after it ourselves. About time.', 'company|tense|Hunting {beast}. I want my best boots for this.', 'company|grim|No waiting for it to come to us this time.',
      'squads|tense|The squads ride without us. I hope they come back whole.', 'squads|wry|Somebody else gets bitten first, for once.', 'squads|proud|Our squads after {beast}. They are ready.',
      'room|merry|A waiting room of our own. Let\'s see who turns up.', 'room|wry|More guilds, more hands. A bigger beast too, mind.', 'room|tense|Every party that joins makes it surer. Never sure.'),
    ex: L(['company|Do we take the squads?', 'As many as the field holds. Every one helps a little less.'], ['squads|Should we be with them?', 'Next time. Let them earn it.'],
      ['room|Who has joined us?', 'Look in the waiting room. More by the hour, I hope.'], ['company|eager|How long to reach it?', 'Once we have rested, a few days by road.']),
    folk: L('company|The «G» are riding out after {beast}, they say.', 'squads|The «G» sent its squads after {beast}. Brave lot.', 'room|The «G» are gathering guilds for {beast}.'),
    keeper: L('company|Hunting {beast}? Eat well first. My treat.', 'room|Half the guilds in town want in on that hunt of yours.'),
    house: L('company|The Steward packs the hunt\'s stores himself.', 'squads|The squads\' horses were saddled before dawn.', 'room|The waiting room\'s list is pinned in the great hall.')},

  {id: 'beaten_down', feat: ['iq-m5-330c'], where: 'town,hall,camp', w: .8,
    live: g => { const F = g.realm && g.realm.bossFights, n = F && F.list && F.list[F.list.length - 1]; if (!n || n.won || day(g) - n.day > 6) return null;
      return {k: n.k === 'giant' ? 'giant' : 'beast', beast: String(n.sub || (n.k === 'giant' ? 'the giant' : 'the beast')).split(',')[0].replace(/^The /, 'the ')}; },
    say: L('beast|grim|It stood over us a while, then just walked off. Like we were nothing.', 'beast|weary|I woke to someone hauling me up by the belt. Best feeling in the world.', 'beast|wry|Last thing I saw was its tail going into the trees.',
      'giant|grim|It went back into the dark as if we had never been there.', 'giant|weary|Lying on that stone, I heard it walk away. Slow. Every step.', 'beast|tense|Next time I stay on my feet. Next time.'),
    ex: L(['beast|Who got up first?', 'Not me. Somebody pulled me up, and I was glad of it.'], ['beast|weary|Did it come back for us?', 'No. It had what it wanted. We walked out together.'],
      ['giant|grim|Why did it not finish us?', 'Who knows what a giant thinks. Be glad it did not.'], ['beast|wry|You were snoring down there.', 'I was not. I was planning.']),
    folk: L('beast|They say {beast} beat the «G» down and just walked away.', 'giant|The «G» came back from that giant limping, every one of them.'),
    keeper: L('beast|You walked out on your own feet, at least. Sit. Eat.', 'giant|Back from the dark, and all of you breathing. Drink up.'),
    house: L('beast|The infirmary\'s beds are made up. Nobody asked; it was done.', 'giant|The Steward had the bathhouse fires lit the day they came back.')},

  {id: 'seat_move', feat: ['moving-seat'], where: 'town,hall,camp', w: .7,      /* the guild's seat moving to the middle of the realm (sim/newseat.js): the masons at work, the convoy, the new seat standing */
    live: g => { const S = g.realm && g.realm.seat; if (!S || !S.site) return null; if (S.done != null) return (day(g) - S.done) <= 10 ? {k: 'done'} : null; return {k: S.convoy ? 'convoy' : 'building'}; },
    say: L('building|eager|A new seat in the middle of everything. I never thought the guild would move.', 'building|wry|Somebody has to tell the hens we are moving.', 'building|calm|The masons say the walls are up to the shoulder already.', 'building|tense|Every wagon out is gold we do not see again.',
      'convoy|tense|The whole vault on the road. I will not sleep until it is behind a door.', 'convoy|grim|If anyone tries that convoy, they will learn what the guild is for.',
      'done|proud|The banner flies over the new seat. Our seat.', 'done|wry|I keep walking to where the old well was.', 'done|calm|North or south, it is the same walk now. Good.', 'done|awed|You can see the mountains from the great hall\'s steps.'),
    ex: L(['building|Will the old Quarter stand empty?', 'No. It stays ours, a chapter house. Somebody will keep the fires lit.'], ['building|How long till it is done?', 'Two seasons, the masons say. Masons always say two seasons.'],
      ['convoy|Who guards the convoy?', 'Whoever the Steward can spare. Ask me again when it is home.'], ['done|Do you miss the old seat?', 'A little. Then I look out of the window.']),
    folk: L('building|They say the «G» are building a whole new seat under the mountains.', 'done|The «G» have moved house, bag and banner. The roads will be quieter here.'),
    house: L('building|The porters have packed the kitchen three times. The cook unpacks it every night.', 'done|The new kitchen draws better than the old one. The cook will not admit it.')},
  {id: 'emeritus_rides', feat: ['emeritus-battle'], where: 'town,hall,camp', w: .7,      /* Alastair rode, or rides, with them into a major battle (sim/emeritus.js emRide) */
    live: g => { const E = g.realm && g.realm.emRode; if (!E || emBed(g) || (g.clock || 0) - E.at > 4*DAY) return null; return {k: (g.clock || 0) < E.at + DAY/2 ? 'before' : 'after'}; },
    say: L('before|eager|The old master is coming with us. I did not think I would see that.', 'before|calm|Alastair has his helm on. That says enough.', 'before|tense|If he is riding out, it is a real fight.', 'before|proud|Brann walks taller with him at his shoulder.',
      'after|awed|I saw him take three at once. Three, and not a scratch.', 'after|proud|He told Brann it was well led. Brann will not say it, but he is glad.', 'after|wry|I would like to be that old and that fast.', 'after|calm|He just wiped the blade and went back to his tea.'),
    ex: L(['before|Is it true Alastair is coming?', 'Truehold is off its stand. So, yes.'], ['before|Will he lead?', 'No. He says it is Brann\'s call. He means it.'],
      ['after|Did you see the old man fight?', 'I did. I will not forget it.'], ['after|Where did he learn that?', 'Forty years of it. You learn.']),
    folk: L('before|They say the old Guild Master has taken up his sword again.', 'after|My cousin saw Alastair at the fight. Says the years have not touched him.'),
    house: L('before|Fennimore polished the old master\'s plate all night.', 'after|Jasmine met him at the gate when he came back. Not a word, just took his hand.')},
  {id: 'emeritus_abed', feat: ['emeritus-battle', 'fewer-defenders'], where: 'town,hall,camp', w: .8,      /* Alastair mending in his own bed after a battle (sim/emrest.js) */
    live: g => emBed(g) ? {k: 'abed'} : null,
    say: L('abed|calm|The old master is mending. Give him his quiet.', 'abed|wry|He has asked for his boots twice. Jasmine has hidden them.', 'abed|proud|He held as long as anyone could, and then he had the sense to stop.', 'abed|tense|I did not like seeing him go in like that.', 'abed|grim|If they can put Alastair to bed, they can put any of us there.', 'abed|eager|He will be back in that chair before we know it.'),
    ex: L(['abed|Have you been to see Alastair?', 'Jasmine would not let me past the door. Quite right too.'], ['abed|Is he badly hurt?', 'Badly enough to stay in bed. Not badly enough to stop giving orders from it.'], ['abed|Odd, that empty chair at supper.', 'It is only for a day. Eat your bread.']),
    folk: L('abed|They say the old Guild Master took a hard knock. He is home in bed, thank goodness.', 'abed|I sent a pie up to the Quarter for old Alastair. It is what you do.'),
    house: L('abed|Fennimore took him broth three times. It came back empty, so he is mending.', 'abed|Little Jovane keeps asking when her father is getting up.')},
  {id: 'line_chosen', feat: ['fewer-defenders'], where: 'hall', w: .6,      /* raiders on the road and the Steward has said who holds the gate (sim/defence.js); the rest stand by */
    live: g => { const P = ((g.realm || {}).raids || {}).plan; return P && P.read ? {k: (P.read.called || []).length ? 'called' : 'few'} : null; },
    say: L('few|calm|The Steward has his line. The rest of us keep to our work until the bell.', 'few|wry|Not picked for the gate. My boots thank him.', 'few|proud|He picks by what you can do, not by who shouts. I like that.', 'called|calm|He called in what he needed and not one more.', 'called|tense|Squads called home. It will be a hard one, then.', 'few|tense|Few at the gate means every one of them has to hold.'),
    ex: L(['few|Are you on the line?', 'Shelter door. If it goes badly, we are next out.'], ['few|Why not everybody?', 'Because we would trip over each other. He wants the right ones.'], ['called|Who is coming back for it?', 'The ones who fit. The rest stay on the road.']),
    house: L('few|The Steward has been round with his list. The rest are to see us safe inside.', 'called|Extra bowls tonight. The Steward has called some of them home.')},
  {id: 'chapter_here', feat: ['r3-chapter'], where: 'town', w: .7,      /* the guild's chapter house in this town (sim/chapter.js): its stage, the masons raising it */
    live: (g, o) => { const C = o && o.place && ((g.realm || {}).chapters || {})[o.place], P = C && placeById(o.place); if (!C || !C.opened || !P) return null;
      return {k: C.up ? 'up' : (C.stage || 1) >= 3 ? 'grand' : (C.stage || 1) === 2 ? 'grown' : 'new', place: P.name}; },
    say: L('new|calm|Our own beds in {place}. I could get used to that.', 'new|proud|The banner over that door is ours.', 'new|wry|It is small. It is ours. Both of those matter.',
      'up|eager|Scaffolding on our house again. They are putting a storey on.', 'up|wry|The masons say a week. I say two.',
      'grown|calm|A chapel in the chapter house now. Quiet place to think.', 'grown|proud|The groom knows every horse by name already.',
      'grand|awed|Look at it now. A lantern on the roof and a doorward at the gate.', 'grand|proud|People in {place} point at our house when they give directions.'),
    ex: L(['new|Who keeps the house while we are away?', 'The chapter steward. Writes everything down.'], ['up|What are they building?', 'Another storey. The rank brought the masons.'],
      ['grand|Is that our chaplain?', 'It is. Ask him for a blessing before the next one.']),
    folk: L('new|The «G» have a house here now. You see their banner over the door.', 'up|They are raising the «G»\'s house again. More masons than the cathedral had.', 'grand|That is the «G»\'s chapter house. Grander than the guildhall, some say.'),
    keeper: L('new|The guild\'s steward pays on the nail. Good neighbours.', 'grand|The guild\'s house brings trade to the whole street.')},
  {id: 'free_hands', feat: ['r3-free'], where: 'hall,town,camp', w: .6,      /* heroes in no squad set to work by the Steward (sim/squads.js stewardJobs), a hero saved for the Company (h.saveFor) */
    live: (g, o) => { const H = g.heroes || {}, me = o && o.name, mh = me && H[me], mem = (g.company && g.company.members) || [];
      if (mh && mh.saveFor) return {k: 'saved'};
      const sv = Object.keys(H).find(n => H[n].saveFor && !mem.includes(n)); if (sv) return {k: 'savedo', who: sv};
      if (mh && mh.dutyBy === 'steward' && mh.duty !== 'party') return {k: 'set'};
      return Object.values(H).some(h => h.dutyBy === 'steward' && h.duty !== 'party') ? {k: 'seto'} : null; },
    say: L('saved|proud|The master says I am being kept for the Company. I will not waste it.', 'saved|tense|Every fight now, I wonder if they are watching how I do.', 'saved|eager|One day a seat opens. I mean to be ready.',
      'savedo|calm|{who} is being kept back for the Company. You can see it in how they train.', 'savedo|wry|{who} has stopped lending a hand to other guilds. Saving themselves, they say.',
      'set|calm|Osric found me work before I could ask for it.', 'set|wry|No squad for me yet, so it is the yard and the anvil.', 'seto|calm|The Steward keeps the spare hands busy. Nobody sits about long here.'),
    ex: L(['saved|Why are you not on the Finder any more?', 'I am saved for the Company. Only the master sends me now.'], ['savedo|Is {who} joining the Company?', 'When a seat opens, I would think.'],
      ['set|What are you on today?', 'Whatever Osric wrote by my name.'], ['seto|Who set the rota?', 'The Steward. Who else would.']),
    house: L('seto|Osric pinned a new rota on the hall door. Half of it is heroes on the woodpile.')},
  {id: 'founder_moment', feat: ['founders-moments'], where: 'town,hall,camp', w: .8,      /* a founder's moment in the last contract, or grown at 40 or 80 (sim/founders.js) */
    live: (g, o) => { const R = g.realm || {}, d = day(g), me = o && o.name; const G0 = R.fmGrow && d - R.fmGrow.day <= 5 && (g.heroes || {})[R.fmGrow.name] ? R.fmGrow : null, L = R.fmLast && d - R.fmLast.day <= 4 && (g.heroes || {})[R.fmLast.who] ? R.fmLast : null;
      if (G0) return {k: me === G0.name ? 'grow' : 'growo', who: G0.name};
      if (!L) return null; const k = ({dive: 'hawk', saving: 'hawk', lastlight: 'hawk', read: 'lore', word: 'lore', unravel: 'lore', unbroken: 'unb', fury: 'unb', call: 'call', none: 'call'})[L.m]; if (!k) return null;
      return {k: me === L.who ? k : k + 'o', who: L.who}; },
    say: L('hawk|wry|Mira earned her supper today. I\'ll see she gets it.', 'hawk|calm|She saw them before I did. She usually does.', 'hawko|calm|That hawk of {who}\'s saw the room before we did.', 'hawko|awed|{who} put an arrow between me and the floor. I owe her.',
      'lore|proud|Old words still open old doors. I keep telling them.', 'lore|wry|Reading was never a waste of an evening, it turns out.', 'loreo|awed|{who} read that thing like a page of a book.', 'loreo|wry|{who} talked a door open. Talked it.',
      'unb|proud|They had me. They thought they had me.', 'unb|eager|Next time I get up faster.', 'unbo|awed|{who} went down and came straight back up roaring.', 'unbo|wry|I have stopped worrying when {who} falls. She does not stay down.',
      'call|calm|The line broke and it came back. That is all a line has to do.', 'call|grim|I will call them back as often as it takes.', 'callo|proud|When {who} calls, you hold. Simple as that.', 'callo|awed|I heard {who} over all of it. Every one of us did.',
      'grow|proud|Something in me has grown these last weeks. I can feel it.', 'grow|calm|I am not the one I was when we started. Good.', 'growo|awed|{who} has grown into someone the rest of us lean on.', 'growo|proud|Watch {who} in the next fight. Just watch.'),
    ex: L(['hawk|Where did Mira go?', 'Ahead. She always goes ahead.'], ['hawko|Did you see that shot of {who}\'s?', 'I felt it go past my ear. Yes.'],
      ['lore|How did you know what it would do?', 'It was written down long ago. Somebody had to read it.'], ['loreo|What did {who} say to that door?', 'Something old. It listened.'],
      ['unb|Do you never stay down?', 'Not while there is fighting left.'], ['unbo|Is {who} hurt?', 'Always. She just does not let it matter.'],
      ['call|Will the line hold next time?', 'It will if I am standing.'], ['callo|What did {who} shout back there?', 'Hold. That was all. It was enough.'],
      ['grow|You seem different.', 'Older. Better at it, I hope.'], ['growo|Has {who} changed?', 'Grown. The way the best of them do.']),
    folk: L('hawk|They say one of the «G» has a hawk that sees through walls.', 'unb|The «G» has a woman in it who will not stay down. I have it from a man who saw.', 'call|When their Guild Master shouts, they say, the whole line turns.'),
    keeper: L('lore|A scholar with a sword-arm. You don\'t see that often.', 'hawk|No birds on my tables, mind. Not even that one.'),
    house: L('hawk|The kitchen keeps a strip of meat aside for the hawk now.', 'call|The Steward wrote the Guild Master\'s Call in the book, word for word.')},

  {id: 'exalted_worn', feat: ['iq-m5-453'], where: 'town,hall,camp', w: .4,      /* an exalted piece worn in the guild: the wearer, or a friend who has seen it (453) */
    live: (g, o) => { const me = o && o.name, W = Object.keys(g.heroes || {}).filter(n => Object.values(g.heroes[n].gear || {}).some(q => q && q.rar === 'exa')); if (!W.length) return null;
      return W.includes(me) ? {k: 'own'} : {k: 'other', who: W[day(g) % W.length].split(' ')[0]}; },
    say: L('own|proud|Look at the edging on this. Somebody made it to be remembered.', 'own|calm|I notice the difference. Mostly when things go wrong.', 'own|wry|I\'m almost afraid to scratch it. Almost.', 'own|eager|Can\'t wait to see what this does to the next thing that charges us.',
      'other|awed|Have you seen what {who} is wearing? That rose gold?', 'other|wry|I\'ve asked {who} to stop polishing it. No luck.', 'other|calm|{who} earned that piece. Looks right on them, too.', 'other|eager|I want one like the piece {who} has.'),
    ex: L(['own|That\'s new. Is it as good as it looks?', 'Better. I keep waiting for someone to ask for it back.'], ['own|Rose gold? On you?', 'It grows on you. Give it a week.'], ['other|What would you give for a piece like the one {who} wears?', 'My good boots. Not the lucky ones.'], ['other|Do you think {who} would let me hold it?', 'You could ask. I\'d wash your hands first.']),
    folk: L('own|That\'s fine work you have on. You don\'t see that round here.', 'other|One of the «G» came by in rose gold trim. My wife talked about it all supper.'),
    keeper: L('own|Careful near my shelves with that on. It\'s worth more than they are.', 'other|One of yours has a piece on them I\'d hang over my own counter.'),
    house: L('own|The Steward wrote that piece into his book twice, to be sure.', 'other|We\'ve been told to use the soft cloth on what {who} wears.')},

  {id: 'slot_open', feat: ['iq-m5-331'], where: 'town,hall,camp', w: .8,
    live: (g, o) => { const O = g.realm && g.realm.slotOpen; if (!O || day(g) - O.day > 5 || !(g.heroes || {})[O.name]) return null; const k = O.n >= 6 ? 'six' : 'five', me = o && o.name;
      return {k: me && me !== O.name ? k + 'm' : k, who: String(O.name).split(' ')[0]}; },      /* (said by the hero who gained the slot, or of them by a friend: 'fivem', 'sixm') */
    say: L('five|proud|One more trick in the fight now. I can feel it in my hands.', 'five|eager|Five to carry. I know exactly which one goes in.', 'five|wry|More to remember in the thick of it. Wonderful.',
      'six|awed|Six. I never thought I\'d carry six.', 'six|proud|Everything I have learned, all of it in the fight at once.', 'five|calm|The Steward can pick the new one. He watches closer than I do.',
      'fivem|proud|{who} carries five into a fight now. Watch them go.', 'fivem|wry|{who} has one more trick than me. I\'ll catch up.', 'sixm|awed|Six, {who} carries now. Six!', 'sixm|proud|{who} has grown into something to see.'),
    ex: L(['five|What goes in the new slot?', 'Whatever I\'d reach for most. The Steward will see to it if I don\'t.'], ['six|Six now? Show-off.', 'Ask me again when you get there.'],
      ['five|eager|Does it change how we fight?', 'One more thing ready when it counts. That\'s all a fight is.'], ['six|Is there room for more?', 'Six is all a pair of hands can manage, I think.'],
      ['fivem|Seen {who} lately? Five skills now.', 'I saw. Glad they\'re on our side.'], ['sixm|How does {who} keep six straight in a fight?', 'Practice. And no small talk while they work.']),
    folk: L('five|One of the «G» has come into their own, they say. Fights like two now.', 'six|There is a hero of the «G» who carries six tricks into a fight.'),
    keeper: L('five|You look like someone with a new trick up the sleeve.', 'six|Six tricks, I hear. Don\'t practise them in here.'),
    house: L('five|The Steward has written a new line beside {who}\'s name in his book.', 'six|The training yard is booked for {who} all week.')},

  {id: 'unending_rose', feat: ['r10-finale'], where: 'town,hall,camp', w: .8,      /* the finale played and the Unending risen at the Ashgate (sim/finale.js, R10 FN-U1) */
    live: (g, o) => { const F = g.realm && g.realm.finale; if (!F || !F.seen) return null; const d = (g.clock || 0)/1200 - F.seen; return {k: d < 6 ? 'new' : 'stands'}; },
    say: L('new|tense|Did you feel it? The ground at the Ashgate moved.', 'new|awed|A tower. Out of the Ashgate. Into the clouds.', 'new|wry|We finish the realm\'s whole story and it hands us a staircase.', 'new|proud|Every mark met. Every one. Say it again.',
      'stands|calm|You can see the spire from the passes on a clear day now.', 'stands|eager|Somebody has to climb that thing first. Might as well be us.', 'stands|grim|The roots go down into the Hollow. I do not like what breathes down there.', 'stands|wry|Endless, they call it. Everything ends. Probably.'),
    ex: L(['new|Is it true? A tower at the Ashgate?', 'True. Up into the sky, and down into the dark.'], ['stands|How high does it go?', 'Nobody knows. That is rather the point.'], ['stands|Spire or roots, if you had to?', 'Up. I have had enough of the dark for one lifetime.']),
    folk: L('new|They say a tower came up out of the mountain at the Ashgate, all in one night.', 'stands|Guilds from all over are making for the Ashgate now. The tower, they say.', 'new|The beacons were lit from here to the hall. My grandmother cried.'),
    keeper: L('new|A tower at the Ashgate! Every road will run past my door now.', 'stands|Climbers in every week now. They all want to talk about floors.'),
    house: L('new|The Steward opened the old wine for the guild tonight.', 'stands|The Steward has begun a new ledger. He has titled it The Unending.')},
  {id: 'climbing', feat: ['r10-climb'], where: 'town,hall,camp', w: .8,      /* a climb of the Unending: under way, the record, a warden felled (sim/climb.js, R10 FN-U3) */
    live: (g, o) => { const U = g.realm && g.realm.unending; if (!U) return null; const E = g.realm.epics, O = E && E.on;
      if (O && String(O.id).startsWith('climb:')) return {k: 'on', way: O.id === 'climb:roots' ? 'the Roots' : 'the Spire', n: String(O.climbed || 0)};
      const b = Object.values(U.bands || {}).some(a => a && a.length), r = ['spire', 'roots'].map(w => ((U.records || {})[w] || {}).you).filter(Boolean).sort((a, c) => c.floor - a.floor)[0];
      return r ? {k: b ? 'warden' : 'record', floor: String(r.floor)} : null; },
    say: L('on|tense|Floor after floor of {way}. My legs have stopped arguing.', 'on|calm|The Keepers say the next landing is not far. They always say that.', 'on|grim|Something on this stair watched us the whole way up.', 'on|wry|I counted the steps for a while. I stopped counting.',
      'record|proud|Floor {floor}. They are cutting it on the stone at the Foot.', 'record|eager|Floor {floor} is only where we stopped. Next time, higher.', 'record|wry|Floor {floor}, and my knees remember every one of them.',
      'warden|proud|We felled a warden of the Unending. We start further on now.', 'warden|awed|The warden\'s hall was nothing like the floors below it.', 'warden|grim|Every band has its warden. I would rather not think how many bands there are.'),
    ex: L(['on|How far now?', 'Far enough that the Foot is a rumour.'], ['record|Floor {floor}. Is that good?', 'Ask the other guilds. Then watch their faces.'], ['warden|Will the next warden be worse?', 'Worse, and it will know we are coming.']),
    folk: L('record|The «G» got to floor {floor} of the Unending. I can barely manage my stairs.', 'warden|They say the «G» felled one of the tower\'s wardens.'),
    keeper: L('record|Floor {floor}! You will want a strong drink and a stronger bed.', 'warden|A warden felled? That calls for the good bottle.'),
    house: L('record|The Steward has written floor {floor} in the new ledger, and underlined it twice.')},
  {id: 'climb_together', feat: ['r10-together'], where: 'town,hall,camp', w: .7,      /* a climb of several guilds: waiting in the room, on the stair together, a record shared, a rival higher (sim/waitroom.js, sim/climb.js, R10 U6) */
    live: (g, o) => { const R = g.realm, U = R && R.unending; if (!U) return null; const E = R.epics, O = E && E.on, P = U.party;
      if (O && String(O.id).startsWith('climb:') && P && P.allies && P.allies.length) return {k: 'with', guild: P.allies[0].name};
      const W = ((R.together || {}).room || []).find(L => L.k === 'climb' && (L.host === 'us' || (L.ours && L.ours.company))); if (W) return {k: 'room', guild: W.host === 'us' ? W.pname || 'the others' : W.name};
      const mine = ['spire', 'roots'].map(w => ((U.records || {})[w] || {}).you).filter(Boolean).sort((a, c) => c.floor - a.floor)[0];
      if (mine && mine.with && mine.with.length) return {k: 'shared', guild: mine.with[0], floor: String(mine.floor)};
      const top = ['spire', 'roots'].flatMap(w => Object.entries((U.records || {})[w] || {}).filter(([k]) => k !== 'you').map(([, r]) => r)).sort((a, c) => c.floor - a.floor)[0];
      return top && (!mine || top.floor > mine.floor) ? {k: 'rivals', guild: top.name, floor: String(top.floor)} : null; },
    say: L('room|eager|{guild} climb with us this time. Three stairs, one tower.', 'room|wry|We wait at the Foot for {guild}. Everyone is always late to a tower.', 'room|tense|I have never fought beside {guild}. We will learn quickly.',
      'with|tense|{guild} took the east stair. I hope they pull their lever.', 'with|proud|Our wing and theirs met at the top of the floor, right on time.', 'with|wry|More heroes on one stair than I have seen in a tavern.', 'with|calm|Their healer patched me up without asking whose I was.',
      'shared|proud|Floor {floor}, ours and {guild}\'s together. The stone says so.', 'shared|wry|We share the record with {guild}. They will tell it as if they carried us.',
      'rivals|grim|{guild} are on floor {floor}. I do not like looking up at their name.', 'rivals|eager|Floor {floor} to beat. {guild} will not keep it long.'),
    ex: L(['with|Did {guild} pull their lever?', 'The way opened. Someone did.'], ['room|Can we trust {guild} on the stair?', 'On a stair you trust whoever is beside you.'], ['shared|Who climbed higher, us or {guild}?', 'Same floor. That is rather the point.'], ['rivals|{guild} on floor {floor}?', 'For now.']),
    folk: L('rivals|{guild} went up the tower to floor {floor}, they say.', 'shared|The «G» and {guild} climbed the Unending together, so the carters say.'),
    keeper: L('room|Climbing with {guild}? Then you will want two of everything.', 'shared|To the «G» and {guild}, and to floor {floor}.'),
    house: L('room|The Steward has packed for a longer climb. Three parties eat a great deal.')},
  {id: 'foot_pavilions', feat: ['r10-foot'], where: 'town', w: .7,      /* the other guilds' pavilions at the Foot of the Unending, each by its ways (view/citymap.js footClimbers, view/propart.js, R10 U6) */
    live: g => { const R = g.realm, U = R && R.unending, T = R && R.trip; if (!U || !T || T.place !== 'unfoot') return null; const L = ((R.rivals || {}).list || []).filter(q => q.alive && !q.cult && q.banner);
      const best = q => Math.max(0, ...['spire', 'roots'].map(w => (((U.records || {})[w] || {})['q' + q.id] || {}).floor || 0)), q = L.sort((a, c) => best(c) - best(a) || (c.renown || 0) - (a.renown || 0) || a.id - c.id)[0];
      return q ? {k: ['raider', 'trader', 'builder'].includes(q.style) ? q.style : 'glory', guild: q.name} : null; },
    say: L('raider|wry|{guild} hung their shields along their tent. Every one of them dented.', 'raider|tense|A skull on a pole outside {guild}\'s tent. I choose to believe it is old.', 'raider|grim|{guild} keep a fire going all night. Nobody sits at it but them.',
      'trader|wry|{guild} have set up a counter. At the foot of a tower. Of course they have.', 'trader|calm|{guild}\'s marquee has scales out front. I wonder what a floor of the Spire weighs.', 'trader|eager|{guild} are buying what comes down the stair. Better prices than the market, too.',
      'builder|calm|{guild} put a plank floor in front of their tent. Builders cannot help themselves.', 'builder|wry|There is a mason at {guild}\'s tent dressing a stone. Here. Of all places.', 'builder|proud|{guild} framed their tent in oak. It will still be standing when the tower falls.',
      'glory|awed|{guild}\'s pavilion has a gold rim round it. You could see it from the Ashgate.', 'glory|wry|{guild} brought a pavilion fit for a king to a muster ground.', 'glory|eager|{guild} have pitched their banner high. We will pitch ours higher.'),
    ex: L(['raider|Have you seen {guild}\'s tent?', 'Shields, skulls and a fire. I have seen it.'], ['trader|What are {guild} selling?', 'Whatever we bring down, back to us, dearer.'], ['builder|Why is {guild}\'s tent framed in timber?', 'Because they are {guild}. They frame everything.'], ['glory|Is {guild}\'s pavilion really gilded?', 'The rim is. The rest is pride.']),
    keeper: L('raider|{guild} drink like it is their last night. Up there, it might be.', 'trader|{guild} tried to buy my stock. All of it.', 'builder|{guild} mended my table without being asked. Odd lot.', 'glory|{guild} want the best of everything. They pay for it, mind.')},
  {id: 'foot_life', feat: ['iq-m5-447'], where: 'town', w: .8,      /* the Foot as it lives (view/footlife.js): a new record in the stone today, a guild really up the stair now, the season turning, the cook tent's evening, the lift by day */
    live: g => { const R = g.realm, U = R && R.unending, T = R && R.trip; if (!U || !T || T.place !== 'unfoot') return null; const t = g.clock || 0, day = Math.floor(t/1800), h = (t % 1800)/75, S = (U.stone || []).filter(e => e.day === day).pop();
      if (S && h < 21 && S.key !== 'you') return {k: 'stone', guild: S.name};
      const up = ((R.rivals || {}).list || []).find(q => q.alive && [q.trip, ...(q.out || [])].some(x => x && x.climb && t >= x.start + ((x.oh || 0) + (x.hold || 0))*75 && t < x.start + ((x.oh || 0) + (x.hold || 0) + (x.ih || 0))*75)); if (up && h >= 6 && h < 18) return {k: 'upstair', guild: up.name};
      if (U.sn && U.snDay === day && day > 0 && h < 18) return {k: 'season'}; if (h >= 18 && h < 23) return {k: 'supper'}; return h >= 6 && h < 18 ? {k: 'lift'} : null; },
    say: L('stone|awed|{guild} are up on the stone since this morning. I went and touched the letters.', 'stone|wry|Everyone at the stone is pretending they are only passing.', 'stone|eager|{guild} have a new line. I would like one under it.',
      'upstair|calm|{guild} are on the stair now. You can hear a boot, if the wind drops.', 'upstair|tense|I keep looking at the door. {guild} have not come out of it yet.', 'season|calm|They are wiping the stone down for the new season. It looks bigger bare.', 'season|eager|New season. Everybody is on the first step again.',
      'supper|wry|The line for the cook tent is the longest climb here.', 'supper|calm|Good smell, that. Onions, and somebody\'s wet boots.', 'supper|proud|Half the guilds of the realm round a few fires, and nobody has drawn a blade.', 'lift|wry|One rope. I would rather take the stairs.', 'lift|calm|Up goes the flour. They must bake up there.'),
    ex: L(['stone|Did you read the stone?', 'Twice. It said the same thing.'], ['stone|{guild} went higher, then?', 'It is cut in stone. I would not argue with it.'], ['upstair|How long have {guild} been up there?', 'Long enough that the Keepers have stopped counting out loud.'], ['season|What happens to the old names?', 'They stay. The new ones start again below them.'],
      ['supper|What is in the pot?', 'I asked. He said soup, and gave me a look.'], ['supper|Sit with us? The fire is big enough.', 'Move your boots and I will.'], ['lift|Who trusts that rope?', 'The flour does.'], ['lift|Would you ride it?', 'Only down, and only asleep.']),
    folk: L('stone|{guild} on the stone! The mason has been at it since breakfast.', 'upstair|{guild} went in at the door with a week of bread.', 'supper|Bring your own bowl. The cook has run out twice.', 'lift|Mind the rope, there. That is my dinner going up.', 'season|They read all the names out at the turn of the season. My feet went numb.'),
    keeper: L('stone|A busy day. A new line on the stone sells more ale than a wedding.', 'supper|They all come at once. They always come at once.', 'lift|Whatever you want up there goes by the rope. Tie it well.')},
  {id: 'tower_title', feat: ['r10-prestige'], where: 'town,hall,camp', w: .6,      /* a title of the Unending, said as local names are (sim/climb.js TITLES, R10 U8) */
    live: g => { const C = ((g.company || {}).members || []).filter(n => g.heroes[n] && g.heroes[n].tower); for (const n of C){ const T = g.heroes[n].tower, way = (T.spire || 0) >= (T.roots || 0) ? 'spire' : 'roots', L = { spire: [[100, 'of the Hundredth Height'], [75, 'the Starreacher'], [50, 'the Skybound'], [25, 'the Cloudwalker'], [10, 'of the Tenth Stair']], roots: [[100, 'of the Hundredth Deep'], [75, 'the Hollowheart'], [50, 'the Deepbound'], [25, 'the Rootwalker'], [10, 'of the Tenth Depth']]}[way].find(([f]) => (T[way] || 0) >= f);
      if (L) return {k: 'titled', who: n.split(' ')[0], title: L[1], way: way === 'spire' ? 'the Spire' : 'the Roots'}; } return null; },
    say: L('titled|wry|{who} {title}. It is going to be insufferable at supper.', 'titled|proud|They call {who} {title} in the towns now. {who} pretends not to hear.', 'titled|calm|A title is just a floor someone remembered.'),
    ex: L(['titled|Did you hear what they call {who} now?', '{title}. Do not say it where {who} can hear.'], ['titled|Is a title worth the stairs?', 'Ask me again at the next landing.']),
    folk: L('titled|That is {who} {title}, who went up {way}.', 'titled|{who} {title}? My cousin swears the tower has no end.'),
    keeper: L('titled|{who} {title}! The first one is on the house. The second is not.')},
  {id: 'tower_turned', feat: ['r10-reaches'], where: 'town,hall,camp', w: .6,      /* the tower turned with the season, and the far reaches past floor 100 (sim/climb.js farBand, sim/unending.js, R10 U9) */
    live: g => { const U = g.realm && g.realm.unending; if (!U || !U.opened) return null; const R = U.records || {}, best = Math.max((R.spire && R.spire.you && R.spire.you.floor) || 0, (R.roots && R.roots.you && R.roots.you.floor) || 0);
      if (U.snDay != null && dayNo(g) - U.snDay <= 6) return {k: 'turned'}; if (best > 100) return {k: 'far', floor: String(best)}; return null; },
    say: L('turned|tense|The Keepers say the stairs are new again. I liked the old ones.', 'turned|wry|Every floor laid anew. Somebody in that tower never sleeps.', 'turned|calm|A fresh season on the stair. Nobody\'s best counts yet.',
      'far|awed|Past the hundredth floor the countries run together. I saw bells in a root-hall.', 'far|tense|Up there the sky is wrong. Not dark. Wrong.', 'far|proud|Floor {floor}. Nobody has a name for it yet. We will.'),
    ex: L(['turned|Did you hear? The tower turned.', 'Then the floors we knew are gone. Good. I was bored of them.'], ['far|What is past the hundredth floor?', 'Two places at once, under a sky that was never ours.']),
    folk: L('turned|The Keepers rang the stair bell all night. The tower turns, they say.', 'far|They went past the hundredth floor. My grandmother says there is no such thing.'),
    keeper: L('turned|New season in the tower. Drink to the old floors, then.')},
  {id: 'tower_odd', feat: ['iq-m5-450'], where: 'town,hall,camp', w: .8,      /* a surprise floor met in the tower these last days (sim/towerodd.js) */
    live: g => { const O = ((g.realm || {}).unending || {}).odd; return O && dayNo(g) - O.day <= 5 ? {k: O.k, floor: String(O.n)} : null; },
    say: L('ambush|wry|Floor {floor}. We walked past them. Actually past them.', 'ambush|tense|I look behind me on every stair now. Floor {floor} taught me that.', 'hunted|tense|It followed us room to room on floor {floor}. I still hear it walking.', 'hunted|proud|Something hunted us on floor {floor}. It should have picked somebody else.',
      'lost|awed|One stair up from the last, and we were in another country. Floor {floor}, I will not forget it.', 'lost|wry|I counted the stairs. The tower did not.', 'others|calm|Strange, meeting people on floor {floor}. You forget anyone else is mad enough.', 'others|wry|All that way up, and somebody was in the way.'),
    ex: L(['ambush|What went wrong on floor {floor}?', 'Nothing went wrong. They were waiting, and then they were not.'], ['hunted|Did you sleep after floor {floor}?', 'With my boots on.'], ['lost|Is it true the stair took you to the wrong place?', 'It took us to a place. I am not sure it was wrong.'], ['others|Who did you meet on floor {floor}?', 'People with the same idea as us and the same sore knees.']),
    folk: L('ambush|They say things lie in wait on the stair and let you go by first.', 'hunted|My brother heard the tower sends something after you, if it likes you.', 'lost|The Keepers say a stair can change its mind.', 'others|So folk pass each other up there, like on the market road?'),
    keeper: L('ambush|Sit with your back to my wall, if floor {floor} still bothers you.', 'hunted|Nothing follows anybody past my door. Sit down.', 'lost|Lost on a staircase! That one earns you a bowl of soup.', 'others|Company on the stair, was there? And I thought my evenings were busy.')},
  {id: 'ascended', feat: ['r9-ascension'], where: 'town,hall,camp', w: .7,      /* Ascension from 100 (sim/ascension.js, R9): a hero at the height of their craft, one Ascended, one climbing the ranks */
    live: (g, o) => { const H = Object.entries(g.heroes || {}).filter(([, h]) => h.asc); if (!H.length) return null;
      const r = H.filter(([, h]) => (h.asc.rank || 0) >= 1); if (r.length){ const [n, h] = r.sort((a, b) => b[1].asc.rank - a[1].asc.rank)[0]; return {k: h.asc.rank >= 2 ? 'ranks' : 'ascended', who: n}; }
      return {k: 'height', who: H[0][0]}; },
    say: L('height|awed|{who} has gone as high as anyone goes. Now what?', 'height|wry|{who} at the top of the ladder, looking for another ladder.', 'height|calm|Something is calling {who} north. You can see it in them.',
      'ascended|proud|{who} came back from the north Ascended. I was there.', 'ascended|awed|There is a light on {who} now. Hard to say what it is.', 'ascended|wry|{who} is Ascended and still loses at dice.',
      'ranks|proud|{who} keeps climbing past the top. Every few weeks, another rank.', 'ranks|eager|One day I will be where {who} is.', 'ranks|calm|{who} does not talk about the ranks. Just fights better.'),
    ex: L(['height|Did you hear about {who}?', 'The very top. Their own road waits now.'], ['ascended|What does Ascended even mean?', 'Ask {who}. Then watch them fight.'], ['ranks|Another rank for {who}?', 'Another. They do not stop.']),
    folk: L('height|They say one of the «G» has learned all there is to learn.', 'ascended|One of the «G» came back from the north Ascended. Like in the old songs.', 'ranks|That Ascended one of the «G», you can tell them by how they walk.'),
    keeper: L('ascended|An Ascended hero, at my tables! Sit, sit.', 'ranks|The Ascended one drinks here, you know. Good for trade.'),
    house: L('height|The Steward has started a new page in the roll for {who}.', 'ascended|The Steward wrote "Ascended" in the roll in his best hand.', 'ranks|Another rank for {who}. The Steward keeps a tally.')},
  {id: 'own_far', feat: ['as4-as7'], where: 'town,hall,camp', w: .7,      /* a hero's own quest past the old ending: beyond the Hoarfast in the Long Night (AS4), down into a mythic dungeon of Grade IX or X (AS7) (sim/ownquest.js endingOf) */
    live: g => { const E = g.realm && g.realm.epics, id = E && E.on && String(E.on.id); if (!id || !id.startsWith('own:')) return null; const n = id.slice(4), h = g.heroes[n], L = h && h.asc && h.asc.q && h.asc.q.latch; if (!L) return null;
      return L.myth ? {k: 'myth', who: n} : L.beyond ? {k: 'beyond', who: n} : null; },
    say: L('beyond|tense|Past the Hoarfast in the Long Night. For {who}. I\'d do it for no one else.', 'beyond|awed|The lights came down low enough to touch. {who} did not even look up.', 'beyond|grim|There is nothing past the last stone but the cold and whatever {who} came for.', 'beyond|wry|Further north than the maps. {who} keeps saying it is not much further.',
      'myth|tense|This is not where the old stories ended. {who}\'s goes deeper.', 'myth|awed|A mythic hall, for one hero\'s own road. {who} must have been owed something.', 'myth|grim|Whatever followed {who} all these years lives down here.', 'myth|proud|We go down with {who}. All of us. That was never in question.'),
    ex: L(['beyond|How far past the Hoarfast are we?', 'Past the last stone. Ask {who}, not me.'], ['myth|Did {who} know it would lead here?', 'I think {who} has always known.'], ['myth|Are we ready for this?', 'For {who}? We had better be.']),
    folk: L('beyond|The «G» went out on the ice in the Long Night. Nobody goes out there.', 'myth|They say one of the «G» has a road that ends in the mythic deeps.'),
    house: L('beyond|The Steward has had the furs out and aired twice this week.', 'myth|The Steward has stopped writing in the ledger until they are home.')},
  {id: 'asc_echo', feat: ['as8-echo'], where: 'town,hall,camp', w: .6,      /* the echo at Ascension X (sim/ownquest.js, AS8): a hero's own tale come back in the Unending, then closed */
    live: (g, o) => { if (!((g.realm || {}).unending || {}).opened) return null; const H = Object.entries(g.heroes || {}).filter(([, h]) => h.asc && h.asc.done && (h.asc.rank || 0) >= 10); if (!H.length) return null;
      const d = H.find(([, h]) => h.asc.echo); return d ? {k: 'closed', who: d[0]} : {k: 'waits', who: H[0][0]}; },
    say: L('waits|tense|{who} keeps looking up at the tower. Says something up there knows their name.', 'waits|calm|{who} thinks their old road is not quite done with them.', 'waits|wry|{who} finished their tale once. The tower seems to disagree.',
      'closed|proud|{who} went up the stair and came down lighter. That was the end of it.', 'closed|calm|{who} sleeps better since the tower. You can tell.', 'closed|awed|Whatever {who} met up there, it was the last of the old road.'),
    ex: L(['waits|What is {who} waiting for?', 'An old shadow, up the stair. Their own.'], ['closed|Is {who} done with the north at last?', 'Done with all of it. The tower saw to that.']),
    folk: L('waits|They say the tower calls the oldest heroes back to finish what they started.', 'closed|One of the «G» went up the Unending to meet an old ghost, and came back.'),
    keeper: L('closed|Raise a cup to {who}. Their tale is told to the end now.'),
    house: L('waits|The Steward has left a blank line in the roll under {who}\'s name.', 'closed|The Steward has filled the last line in {who}\'s page of the roll.')},
  {id: 'ash_web', feat: ['iq-m5-346'], where: 'town,hall,camp', w: .8,      /* the Cult's web (sim/ashcult.js, iq-m5-346): a cell near, a scheme under way, one landed, a Herald fallen, the Preacher hunted */
    live: (g, o) => { const A = g.realm && g.realm.ash; if (!A || !A.heralds) return null; const d = day(g), H = Object.values(A.heralds), S = (A.schemes || []);
      if (A.over != null) return d - A.over <= 6 ? {k: 'over'} : null;
      if (H.length && H.every(h => h.fallen != null)) return {k: 'preacher'};
      const fell = H.find(h => h.fallen != null && d - h.fallen <= 5); if (fell) return {k: 'herald'};
      const live = S.find(z => !z.done); if (live) return {k: 'scheme', cell: live.cellName};
      const land = S.find(z => z.done && !z.stopped && d - z.done <= 4); if (land) return {k: 'landed'};
      const c = (A.log || []).slice().reverse().find(e => e.k === 'cleared' && d - e.day <= 4); if (c) return {k: 'broke', cell: c.site};
      const cell = (A.log || []).slice().reverse().find(e => e.k === 'cell' && d - e.day <= 6); return cell ? {k: 'cell', cell: cell.site} : null; },
    say: L('cell|tense|Ash on the wind again. They have dug in somewhere close.', 'cell|grim|Every week the grey spreads a little further out from {cell}.', 'cell|wry|Who camps in a place that is all ash? Them, apparently.',
      'scheme|tense|They\'re up to something out of {cell}. Let\'s be quicker.', 'scheme|grim|If we leave {cell} be, someone pays for it. Not us, at first.', 'scheme|eager|Break {cell} and whatever they are planning dies with it.',
      'landed|grim|We were too slow. They did what they set out to do.', 'landed|weary|It mends. It always mends. I still hate it.', 'broke|proud|{cell} is ash in a different way now.', 'broke|wry|They left papers behind. Cultists keep terrible secrets.',
      'herald|proud|A Herald, down. I never thought they bled like the rest.', 'herald|awed|Their whole corner of the land went quiet the day after.', 'preacher|eager|No more Heralds to hide behind. The Preacher is next.', 'preacher|tense|He knows we are coming now. Good.',
      'over|calm|No more grey on the fields. I keep looking for it anyway.', 'over|proud|We pulled the whole thing up by the root.'),
    ex: L(['cell|Smell that? Woodsmoke and something worse.', 'Ash. The Cult are near. Keep your eyes open.'], ['scheme|What are they planning out of {cell}?', 'Nothing good, and not for long if we get there first.'],
      ['landed|Could we have stopped it?', 'Maybe. Next time we choose quicker.'], ['broke|Did anyone get away from {cell}?', 'A few. They will run to their Herald, and we will follow.'],
      ['herald|Who answers to the Cult now in those parts?', 'Nobody, for a while. Let us keep it that way.'], ['preacher|Where would he run, with his Heralds gone?', 'Somewhere dark. We have found dark places before.'], ['over|Is it really over?', 'This part is. Drink to it.']),
    folk: L('cell|There is grey ash on the barley out past the mill. Folk say it is the Cult.', 'scheme|My cousin saw hooded men in the fields at dusk. Nobody sleeps well.', 'landed|They burned it, in the end. Bread will be dear this month.',
      'broke|The «G» broke that ash camp, they say. The smoke is gone from the hill.', 'herald|They say one of the Cult\'s great ones fell to the «G».', 'preacher|Even the Ash Preacher must be afraid now.', 'over|You can see the green coming back where the ash was.'),
    keeper: L('cell|Business is thin with the Cult camped out there. Sit while you can.', 'scheme|If you are going after them, eat first. On the house.', 'broke|Word came about that camp. First round is mine.', 'herald|A Herald! Sit down, tell it all.', 'over|The roads are busy again. I wonder why.'),
    house: L('cell|The Steward has marked a new grey patch on the map.', 'scheme|Osric has a candle burning late over the Cult\'s letters.', 'herald|The Steward pinned a burned seal to the wall and said nothing at all.', 'over|The Steward took the Cult\'s pins off the map, one by one.')},

  {id: 'packs', feat: ['iq-m5-333'], where: 'town,hall,camp', w: .7,      /* items made to matter (iq-m5-333): the last contract's packs ran low, or a rest went without bread */
    live: (g, o) => { const N = g.realm && g.realm.packNote; if (!N || day(g) - (N.day || 0) > 3) return null;
      return N.hungry ? {k: 'hungry'} : N.low === 'pot_hp' ? {k: 'draughts'} : N.low ? {k: 'low'} : N.drank >= 3 ? {k: 'drank'} : null; },
    say: L('hungry|wry|Next time, more bread. I mean it.', 'hungry|weary|I have never been so glad of a hot meal.', 'hungry|We went hungry down there. Never again.',
      'draughts|tense|We came out with hardly a draught left.', 'draughts|We need more draughts in the packs. Far more.', 'draughts|wry|I drank my weight in draughts down there.',
      'low|The packs were nearly empty by the end.', 'low|wry|Whoever packs for the next one, pack double.', 'low|tense|One more floor and we would have been in trouble.',
      'drank|Those draughts kept us standing.', 'drank|merry|I owe the apothecary a drink. A real one.'),
    ex: L(['hungry|Did you eat at all down there?', 'Crumbs. I dreamt of bread.'], ['hungry|wry|Still hungry?', 'Always, after that contract.'],
      ['draughts|How close was it, with the draughts?', 'Two left at the end. Close enough.'], ['draughts|tense|Who drank the last draught?', 'Nobody. We came out with two. Barely.'],
      ['low|What ran short?', 'Everything, nearly. The packs were light by the end.'], ['low|Will the Steward pack more next time?', 'He packs for the dungeon. That one was longer than it looked.'],
      ['drank|merry|How many draughts did you get through?', 'Enough to keep us all standing. That is what they are for.']),
    folk: L('hungry|They came out of that dungeon hungry, the «G». You could see it on them.', 'low|The «G» were in buying draughts and bandages first thing.'),
    keeper: L('hungry|You look like you could eat. Sit, I will bring something.', 'draughts|Draughts, is it? I have a few left.'),
    house: L('low|The Steward has written longer lists for the packs this week.', 'hungry|The cooks have been told to bake extra loaves for the next contract.')},

  {id: 'colours_known', feat: ['iq-m5-345'], where: 'town', w: .8,      /* renown made visible (L1A): the guild's colours known in a town, its heroes greeted by name */
    live: (g, o) => { const P = o && o.place; if (!P) return null; const v = colourShow(g, P); if (v < .2) return null; const C = ((g.company && g.company.members) || []).filter(n => (g.heroes || {})[n]);
      const who = C.length ? String(C[day(g) % C.length]).split(' ')[0] : 'friend'; return {k: v >= .6 ? 'famous' : 'known', who, place: (placeById(P) || {}).name || 'here'}; },
    say: L('known|Someone called me by name in the street. I never told them it.', 'known|wry|They know the colours here. I had better behave.', 'known|calm|A child waved at our colours today.',
      'famous|proud|Half the street wears our favour. I saw it on a baker.', 'famous|wry|I cannot buy a loaf in {place} without a speech about the guild.', 'famous|awed|They cheered us down the lane. For wearing the colours.',
      'famous|calm|The traders knock a little off for us here. They know us.', 'known|hopeful|They are starting to know us in {place}.'),
    ex: L(['known|Did that woman just say your name?', 'She did. She knew the colours, and then she knew me.'], ['famous|Is that our favour on the fishwife?', 'It is. I have no idea where she got it.'],
      ['famous|wry|Do we have to wave back every time?', 'Every time. They are wearing our colours.'], ['known|Why is the trader so friendly?', 'The colours. Word gets about.'],
      ['famous|Did you haggle him down?', 'I did not have to. He saw the tabard and named a better price.']),
    folk: L('Good day, {who}! I know those colours.', 'known|There goes {who} of the «G». Mind your manners.', 'famous|{who}! Bless the «G», you saved my cousin\'s farm.', 'famous|My boy wants to join the «G» when he is grown.',
      'known|Those are the «G»\'s colours. They are good for {place}.', 'famous|Wear the favour, love. The «G» are in town.'),
    keeper: L('known|The «G»? I know those colours. A little off, then.', 'famous|For {who} of the «G», the best I have.', 'known|Your colours are known in this house. Sit.', 'famous|We fly your favour over the door on feast days.')},
  {id: 'colours_new', feat: ['iq-m5-345'], where: 'town,hall,camp', w: .8,      /* new colours: the realm has to learn them again */
    live: g => { const d = daysKnown(g); if (d == null || d > 21 || !(g.livery && g.livery.cols)) return null; return {k: d <= 4 ? 'fresh' : 'learning'}; },
    say: L('fresh|proud|New colours. They look well on the banners.', 'fresh|wry|I keep looking for the old colours on the gate.', 'learning|wry|A trader asked which guild I was with. Twice.',
      'learning|calm|They will learn the new colours. Give it a season.', 'fresh|hopeful|New colours, a new start.', 'learning|tense|Bandits do not know us in these colours. That cuts both ways.'),
    ex: L(['fresh|Do you like the new colours?', 'I do. I will like them more once folk know them.'], ['learning|Why did that keeper not know us?', 'New colours. The old ones took years to be known.'],
      ['fresh|wry|Who chose these?', 'The guild did. Wear them proudly.']),
    folk: L('fresh|New colours on that lot. Which guild is it now?', 'learning|Are those the «G»\'s? They had other colours before.'),
    keeper: L('learning|New colours? I would not have known you.', 'fresh|Smart. Is that a new livery?'),
    house: L('fresh|The seamstresses worked three nights on the new banners.', 'learning|The old tabards are folded away in the lodge chest.', 'fresh|Every flag in the Quarter changed in a day.')},
  {id: 'colours_home', feat: ['iq-m5-345'], where: 'hall', w: .7,      /* the livery in the Guild Quarter: its hangings, the gate's flag, and a raid's marks until mended */
    live: g => { const A = g.realm && g.realm.raids && g.realm.raids.after; if (A && (g.clock || 0) < A.until) return {k: 'marred'}; const n = colourDecor(g); if (!n) return null; return {k: n >= 3 ? 'proud' : 'dressed'}; },
    say: L('dressed|calm|The banners down the lanes make it feel like ours.', 'proud|proud|Look at the Quarter. Our colours on every wall.', 'proud|wry|More banners than the King\'s own hall.',
      'marred|tense|They tore the gate flag. I will not forget that.', 'marred|tense|Hacked the shields over the gate. Cowards.', 'marred|calm|The masons say the gate\'s shields will be painted again by tomorrow.',
      'dressed|hopeful|The tabards look smart on the wardens.'),
    ex: L(['marred|Who tore the banners?', 'The raiders, on the way out. They will be mended.'], ['proud|Did you see the new hangings in the great hall?', 'I did. I stood and looked a while.'],
      ['dressed|Why do the wardens wear tabards now?', 'So everyone at the gate knows whose gate it is.']),
    house: L('marred|Needle and thread for the torn banners, and paint for the shields.', 'proud|The tabards are washed and pressed for the wardens.', 'dressed|The gate flag is to be taken in before the storm.', 'marred|The gate\'s flag is torn through. A new one is cut.')},
  {id: 'fought_together', feat: ['iq-m5-330b'], where: 'town,hall,camp', w: .8,
    live: g => { const T = g.realm && g.realm.lastTogether; if (T && day(g) - T.day <= 6) return {k: T.raid ? (T.won ? 'raidwon' : 'raidlost') : T.won ? 'won' : 'lost', with: String(T.with || 'them').replace(/^The /, 'the ')};
      const W = (((g.realm || {}).together || {}).room || []).find(L => L.host === 'us' && L.k === 'joint'); return W ? {k: 'lobby', with: String(W.pname || 'them').replace(/^The /, 'the ')} : null; },
    say: L('won|proud|Every floor beside {with}, and every one of us out again.', 'won|wry|Sharing the gold by heads hurts less when you\'re alive to count it.', 'won|merry|{with} fight well. I\'d go down with them again.',
      'lost|weary|Even with {with} beside us, it turned. Nobody was left behind, at least.', 'lost|grim|A crowd falls back slower than a party. We learned that.',
      'raidwon|awed|Three guilds on one stair, and the heart opened for us.', 'raidwon|proud|They\'ll talk about that raid in every tavern for a month.', 'raidlost|grim|The raid turned. We all came out together. That counts for something.',
      'lobby|eager|{with} are in. Who else, I wonder?', 'lobby|tense|A joint run waiting. I want to know who stands next to me.', 'lobby|wry|Waiting rooms. Nobody ever waits well.'),
    ex: L(['won|Would you go in with {with} again?', 'Tomorrow, if they asked.'], ['lost|Was it them, or us?', 'Neither. The dungeon was bigger than both of us.'], ['raidwon|How many of us were down there?', 'Enough to fill the hall. And we needed all of them.'],
      ['lobby|Do we set out now?', 'Once everyone\'s ready. No sense in leaving half of us on the road.']),
    folk: L('won|The «G» and {with} cleared a dungeon together, they say.', 'raidwon|Three guilds in the deep wards, and they won!', 'lobby|The «G» are gathering parties for a joint run.'),
    keeper: L('won|Two guilds\' worth of mud on my floor. Worth it, I hear.', 'raidwon|Drinks for every guild that went down with you.'),
    house: L('won|The Steward has written {with} into the record, a good word beside them.', 'lobby|The waiting room\'s list is pinned in the great hall again.')},

  {id: 'displays', feat: ['iq-m5-273'], where: 'town', w: .7,
    live: (g, o) => { const P = o && o.place && placeById(o.place); if (!P) return null; const ks = ['armoury', 'apothecary', 'smithy', 'jeweller', 'tailor', 'bakery', 'tradepost'].filter(k => (P.services || []).includes(k));
      return ks.length ? {k: ks[(day(g) + P.name.length) % ks.length], place: P.name} : null; },
    say: L('armoury|awed|There\'s a full harness on a stand in the armourer\'s. Plume and all.', 'armoury|wry|A barrel of swords by the armourer\'s door, hilts up like a bunch of flowers.',
      'armoury|Someone\'s polished every helm on the armourer\'s shelves. Twice, by the look.',
      'apothecary|Bottles behind the apothecary\'s counter, every one a different colour.', 'apothecary|wry|There\'s a skull on the apothecary\'s bench. I hope it\'s for teaching.',
      'apothecary|The apothecary\'s still was going. Smelled like burnt honey.',
      'smithy|New horseshoes on the smith\'s board, still black from the fire.', 'smithy|tense|A bar on the smith\'s bench was still glowing. I kept my hands to myself.',
      'jeweller|awed|Rings on velvet under the jeweller\'s glass. I didn\'t dare breathe on it.', 'tailor|Bolts of cloth to the beams at the tailor\'s. Every colour going.',
      'bakery|merry|Baskets of loaves out on the baker\'s table. I nearly bought the lot.', 'tradepost|Rope, lanterns, pots. The trading post has a bit of everything on its shelves.'),
    ex: L(['armoury|Did you see the harness on the stand?', 'I did. I\'d need a year\'s pay and a bigger chest.'], ['apothecary|What do you think\'s in all those bottles?', 'Half of it mends you. I\'d not guess which half.'],
      ['smithy|Anything good on the smith\'s rack?', 'Good tools, honest work. Nothing I\'d trade for what I carry.'], ['jeweller|Window shopping at the jeweller\'s?', 'Window wishing, more like.'],
      ['tailor|Shall we get new cloaks while we\'re here?', 'If the tailor takes promises, yes.'], ['bakery|merry|Is that bread I can smell?', 'The whole street can smell it. Come on.']),
    folk: L('armoury|The armourer\'s put a new harness out. Folk stop to stare at it.', 'apothecary|The apothecary\'s got a fresh row of bottles in. Good for a cough, she says.',
      'smithy|The smith hung out a new run of shoes this morning.', 'bakery|Get to the baker\'s early. The table\'s bare by noon.', 'Every shop in {place} has its best out today.'),
    keeper: L('armoury|Every suit on the stands is fitted to order. Try a helm, if you like.', 'apothecary|Mind the bottles. Some of them bite.', 'smithy|New work on the rack. Mind, it\'s still warm.',
      'jeweller|Look with your eyes, if you please. The trays are counted.', 'tailor|Pick a bolt. I\'ll have it cut by morning.', 'bakery|Straight from the oven. Mind your fingers.', 'tradepost|If it isn\'t on the shelves, I can send for it.')},
  /* epic journeys (iq-m5-187): asked, under way, and remembered */
  {id: 'epic_ask', feat: ['iq-m5-187'], where: 'hall,town,camp', w: 1.6,
    live: g => { const E = g.realm && g.realm.epics; return E && E.ask && !E.on ? {} : null; },
    say: L('Osric has a long road in mind for us. A very long one.', 'tense|An epic journey. Weeks away from home, they say.', 'awed|Somewhere nobody\'s walked in an age. I want to see it.',
      'We\'d need warm things. And a lot of lamp oil.', 'wry|Osric says it\'s a once-in-a-lifetime road. He would.'),
    ex: L(['Will we take Osric\'s long road?', 'That\'s not ours to say. But I\'d go.'],
      ['tense|How long would it take us?', 'Long enough that the hall will miss us. And we\'ll miss the hall.']),
    house: L('The Steward\'s pulled out the old maps of the north.', 'They say the Company may go on a long road soon.')},
  {id: 'epic_on', feat: ['iq-m5-187'], where: 'camp,town,hall', w: 2,
    live: g => { const E = g.realm && g.realm.epics, O = E && E.on; if (!O) return null; const B = O.bud || {}, low = ['warm', 'light', 'food'].find(k => B[k] != null && B[k] < .35);
      return {low: low ? ({warm: 'the warmth', light: 'the light', food: 'the food'})[low] : null}; },
    say: L('weary|My feet stopped hurting days ago. Now they just ache.', 'awed|Nobody\'s been this far in a long time.', 'tense|Watch the lamp oil. We\'ll need it further on.',
      'A haven ahead, if the map\'s right.', 'weary|I\'ve forgotten what my own bed feels like.', 'tense|Keep the food back. It has to last.', 'awed|Look at this place. Nobody at home will believe us.'),
    ex: L(['tense|How\'s the oil holding?', 'Enough to the next haven. Don\'t waste a drop.'],
      ['weary|How far to the next haven?', 'Far enough to complain about. Keep walking.'],
      ['tense|Should we turn back to the last haven?', 'Not yet. Another stretch, then we\'ll see what\'s left.'])},
  {id: 'epic_done', feat: ['iq-m5-187'], where: 'hall,town,camp', w: .8,
    live: g => { const E = g.realm && g.realm.epics, D = E && E.done; return D && Object.keys(D).length && !E.on ? {} : null; },
    say: L('awed|I still dream about the long road some nights.', 'We came back from that journey changed. All of us.', 'wry|My boots never recovered from the long road.',
      'Nobody believes half of what we saw out there.'),
    ex: L(['Would you do the long road again?', 'Tomorrow. Ask me again after I\'ve slept.'],
      ['awed|Do you remember the first haven?', 'The fire, the walls. Best night\'s sleep of my life.'])},
  /* the epics of E6 to E8 (iq-m5-219): the journeys waiting, their trailheads, each journey done, Larkspire and its makers,
     skyiron and the Underway, the Wealdkin runner, someone met on the way waiting for a bed */
  {id: 'epic_waits', feat: ['iq-m5-228'], where: 'hall,town,camp', w: .8,
    live: g => { const E = g.realm && g.realm.epics; if (!E || E.on) return null; const id = Object.keys(E.said || {}).find(k => !(E.done || {})[k] && E.said[k] && !E.said[k].no); if (!id) return null;
      return {story: ['ninth', 'causeway', 'ashgate'].includes(id), season: id === 'bell' || id === 'caravan'}; },
    say: L('The story won\'t move on till we walk that road ourselves.', 'tense|It\'s waiting for us. You can feel it.', 'Osric\'s got the next long road on his desk.',
      'The high country keeps its own calendar. We go when it lets us.', 'wry|Too early in the year for that climb. Or too late. I forget which.'),
    ex: L(['Are we ready for it, do you think?', 'Ready enough. Osric will say when.'], ['tense|Weeks on the road again?', 'Weeks. Pack your good boots.'])},
  {id: 'epic_trailhead', feat: ['iq-m5-228'], where: 'town', w: 1.2,
    live: (g, o) => { const E = g.realm && g.realm.epics, P = o && o.place; if (!E || !P) return null; const TH = {bell: 'cragfoot', greenway: 'fernhythe', caravan: 'hrimgard', karrow: 'hrimgard', starfall: 'starfall', hoarfast: 'frostwold', ninth: 'cinderhold', causeway: 'reedmarsh', ashgate: 'hrimgard'};
      return Object.keys(E.said || {}).some(id => !(E.done || {})[id] && TH[id] === P) ? {place: (placeById(P) || {}).name || 'here'} : null; },
    say: L('Everyone in {place} talks about the road that starts here.', 'They\'ve been watching us since we came in. Hoping, I think.', 'The way starts just past the last house, they say.'),
    ex: L(['Is this where it starts?', 'Past the last house, they say. Then up.'], ['tense|Have you seen how they look at us here?', 'Like we\'re their last hope. Maybe we are.']),
    folk: L('You\'re the ones, aren\'t you? Going up?', 'Nobody\'s come back down that way in a while.', 'Mind the weather. It turns quick out there.'),
    keeper: L('You\'ll want rope, and plenty of it.', 'Guides are scarce this time of year. Ask early.', 'Buy warm. The cold up there doesn\'t forgive.')},
  /* the northern epics doubled (N6, R8): what the Company says at each new stage while it is under way (O.sid) */
  {id: 'epic_grown', feat: ['r8-epics', 'r8-story'], where: 'camp,town,hall', w: 1.4,
    live: g => { const O = g.realm && g.realm.epics && g.realm.epics.on; return O && O.sid && GROWN_STAGES.has(O.sid) ? {k: O.sid} : null; },
    say: L('lift|tense|I keep hearing that lift\'s chains in my sleep.', 'lift|awed|A floor the size of a square, going down into the dark. Who builds that?',
      'chains|wry|Next time somebody says "bridge", I want to see it first.', 'matriarch|grim|She was bigger than the stories. They always are.', 'moot|awed|Stone thrones, and the echo answering in somebody else\'s voice.',
      'keepers|calm|Those lamp-keepers have never seen the sun. They didn\'t seem to miss it.', 'skyiron|awed|The walls hum when you touch them. A star did that.', 'burrow|grim|It chewed that hole itself. I didn\'t like going in after it.',
      'greatlamp|awed|When the Great Lamp caught, you could see for miles. Under a mountain.', 'horns|calm|The whole valley knew we were coming before we did.', 'cornice|tense|That snow just fell away behind us. Into nothing.',
      'eyrie|calm|The old man\'s eagles watched me eat every bite.', 'library|wry|Forty years of weather, written down by monks. And one bird in the margin.', 'mate|grim|There were two of them. Of course there were two.',
      'summit|awed|Above the cloud at dawn. I\'ll never be that high again.', 'raft|calm|The raftsmen sing to the river. I think it listens.', 'honey|wry|Stung twice and still glad I climbed.',
      'lanterns|grieving|A lantern for every one of them. I counted until I couldn\'t.', 'firebreak|proud|Greyhedge will be standing in a hundred years because of that line.', 'heartwood|grim|Under the roots it was still beating. I felt it in my teeth.',
      'herders|calm|The herders move their whole town with the deer. Every year.', 'deerrun|awed|Thousands of them. The ground didn\'t stop shaking for an hour.', 'lightsring|awed|The lights came down so low over the stones I thought I could touch them.',
      'barrows|grim|Whatever drags folk into those barrows, it was hungry.', 'gale|tense|We beat it once. It came back bigger.', 'blizzard|calm|Hand on the rope. Nobody let go. That\'s all that mattered.',
      'oldlevels|tense|Every mark on those walls was somebody telling us not to go further.', 'roots|grim|The rock moved when I leaned on it. Rock shouldn\'t do that.', 'ledge|calm|Corran\'s brew tastes like the bottom of a lamp. I had three cups.',
      'stilts|wry|Old Wick asked if the west is real. I wasn\'t sure what to tell him.', 'shrine|awed|The light came down through the water and lit the whole causeway.', 'cellars|grim|Jars of grey dust. Every one of them was a summer.',
      'barracks|grieving|They made their beds before they froze. Every one of them.', 'avalanche|tense|I tested every step on that track. I\'d do it twice again.', 'allycamp|lively|Six guilds round one fire and nobody started a fight. Mark the day.'),
    ex: L(['lift|Is it still going down?', 'Ask me when it stops.'], ['matriarch|Is that the last of the brood?', 'Of her brood. There\'s always more dark.'], ['greatlamp|Was it worth the climb down?', 'For that light? Every step.'],
      ['mate|Is the bell still ringing?', 'In my ears it is.'], ['summit|Can we go down now?', 'One more minute. Look at it.'], ['honey|How high were we?', 'High enough to see the end of the weald.'],
      ['firebreak|Will the grey come back?', 'Not past that line.'], ['deerrun|Where were they going?', 'Wherever the herders go. The herders follow them.'], ['gale|Is it gone this time?', 'Gone. Feel how still it is.'], ['stilts|Does anyone ever go past here?', 'Us, apparently.'], ['barracks|Should we have buried them?', 'They\'re still on duty. Leave them be.'], ['allycamp|Will they hold the door?', 'They marched this far. They\'ll hold it.'])},
  /* the two new northern epics (N7, R8): the great star seen falling, and the Company at each of their stages (O.sid) */
  {id: 'great_star', feat: ['r8-newepics'], where: 'town,hall,camp', w: 1.2,
    live: g => { const d = day(g), n = g.realm && g.realm.seed != null ? greatStarSince(g, d, 3) : null; return n != null ? {} : null; },
    say: L('awed|Did you see it? The whole sky went white.', 'tense|Every guild in the north will be racing for that star.', 'lively|A star that size... there\'ll be skyiron in that crater.', 'wry|Somebody in Starfall is already selling claims to it.'),
    ex: L(['Did you see the star come down?', 'Half the realm saw it. Over the Shatter, they say.'], ['Are we going after it?', 'If Osric says so. And if we\'re quick.']),
    folk: L('A great star came down over the Shatter. My grandmother says it means a hard winter.', 'Starfall will be empty by morning. Everyone\'s gone running for it.'),
    keeper: L('Shovels and rope sold out by dawn. A great star does that to a town.')},
  {id: 'epic_north', feat: ['r8-newepics'], where: 'camp,town,hall', w: 1.4,
    live: g => { const O = g.realm && g.realm.epics && g.realm.epics.on; return O && (O.id === 'starfall' || O.id === 'hoarfast') && O.sid ? {k: O.sid} : null; },
    say: L('rush|lively|Half of Starfall running beside us. Nobody\'s waiting for anybody.', 'dugout|tense|Claim jumpers. Of course there are claim jumpers.', 'storm|tense|The plates are humming again. Get down.',
      'starwatch|awed|The readers have every star that ever fell written down.', 'plates|awed|Every plate singing its own note. I won\'t forget that.', 'rival|wry|They staked the rim. Let them dig.',
      'walls|tense|The glass down here is walking. Glass shouldn\'t walk.', 'strike|grim|The star punched a hole all the way down. We\'re following it.', 'lowest|awed|The kings\' lowest halls. The veins glow.',
      'lump|triumphant|One true lump. Feel the weight of it.', 'vigil|calm|Every lamp in Frostwold lit for us. That means something.', 'sheet|tense|Nothing out here but us and the dogs.',
      'lights|awed|They came down so low. I swear one of them looked at me.', 'cracking|tense|Black water, right behind the last sled.', 'runestone|grim|Even the rune-carvers turned back here.',
      'cityouter|grieving|Frozen where they stood. Whole families.', 'citystair|grieving|Remember. That\'s all they wanted. Somebody to remember.', 'hungerhowe|grim|The cold pulls the warmth right out of you down there.',
      'jarl|grim|Starved for a thousand years and still hungry.', 'frozenship|calm|A dry hold and a stove. I could kiss this ship.', 'edge|awed|The ice just ends. And the sea goes on for ever.',
      'crowned|tense|The lights took a shape. With a crown.', 'longnight|calm|The lights are quiet. First time since we left.', 'homecoming|triumphant|Frostwold\'s lamps. Still lit. Every one.'),
    ex: L(['rush|How far is the star?', 'Far enough that we\'d better stop talking.'], ['plates|Which note do we follow?', 'The one they all sing together.'], ['lump|Is it really skyiron?', 'Put your hand on it. Still warm.'],
      ['sheet|How far north are we going?', 'Until there\'s no more north.'], ['citystair|What does it say?', '"Remember." Over and over.'], ['crowned|Can we even hurt it?', 'We\'re about to find out.'],
      ['homecoming|Did they really keep them lit the whole time?', 'Every night. Sif said they would.'])},
  {id: 'epic_journey', feat: ['iq-m5-228'], where: 'hall,town,camp', w: 1.4,
    live: g => { const E = g.realm && g.realm.epics, D = (E && E.done) || {}, d = day(g) - 1; const id = Object.keys(D).filter(k => d - D[k] <= 4).sort((a, b) => D[b] - D[a])[0];
      return id ? {road: ({karrow: 'the Long Dark', bell: 'the Bell', greenway: 'the Greenway', caravan: 'the caravan', starfall: 'the starfall', hoarfast: 'the Hoarfast', ninth: 'the ninth level', causeway: 'the causeway', ashgate: 'the march'})[id] || 'the long road'} : null; },
    say: L('awed|I still see {road} when I close my eyes.', 'We came back from {road} changed. All of us.', 'wry|My boots never forgave me for {road}.', 'Nobody at home believes half of what we saw on {road}.'),
    ex: L(['Would you walk {road} again?', 'Tomorrow. Ask me again after I\'ve slept.'], ['awed|Remember the end of {road}?', 'Every step of it.'], ['What was the worst of {road}?', 'The cold. Or the waiting. Both.']),
    house: L('The Company\'s back from {road}. Cook\'s making twice the supper.', 'They say {road} was something to see.')},
  {id: 'epic_larkspire', feat: ['iq-m5-228'], where: 'hall,town,camp', w: 1,
    live: g => { const R = ((g.realm || {}).epics || {}).reached || {}; return R.larkspire && day(g) - 1 - R.larkspire <= 12 ? {} : null; },
    say: L('awed|Larkspire at dusk. I\'ll never see the like again.', 'The Wealdkin call us by name now. Strange, and nice.', 'I want to go back to Larkspire. Just to look.'),
    ex: L(['awed|Did you see the lanterns wake, tier by tier?', 'I did. I forgot to breathe.'], ['What did the makers sell, then?', 'Nothing twice. Every piece is the only one.'])},
  {id: 'epic_makers', feat: ['iq-m5-228'], where: 'hall,town,camp', w: .9,
    live: (g, o) => { const h = o && o.name && g.heroes[o.name]; const H = h ? [h] : Object.values(g.heroes || {}); for (const x of H){ const it = Object.values(x.gear || {}).find(q => q && (q.maker || q.rune)); if (it) return {item: it.name}; } return null; },
    say: L('That {item} from Larkspire. Never seen work like it.', 'There\'s only one {item} in the whole realm, and we\'ve got it.', 'awed|The makers knew what they were doing with that {item}.'),
    ex: L(['Is that the {item}? From the makers?', 'The only one there is. Don\'t breathe on it.'], ['How does the {item} feel?', 'Like it was made for my hand. It was.'])},
  {id: 'epic_skyiron', feat: ['iq-m5-228'], where: 'hall,town,camp', w: .7,
    live: g => { const E = (g.realm || {}).epics || {}; const sky = Object.values(g.heroes || {}).some(x => Object.values(x.gear || {}).some(q => q && q.sky)); return sky ? {k: 'piece'} : (E.walked || {}).karrow ? {k: 'underway'} : null; },
    say: L('That skyiron piece is lighter than it looks.', 'Blue-grey, like a winter sky. Skyiron.', 'We could go under the mountains now. The lamps are lit.', 'Our lamps, still burning down there. I like knowing that.'),
    ex: L(['Is it true you can walk under the mountains now?', 'All the way to Cinderhold. Lamps the whole way.'], ['Is skyiron really from the sky?', 'So the kings said. It\'s cold enough to believe it.'])},
  {id: 'epic_runner', feat: ['iq-m5-228'], where: 'hall', w: 1,
    live: g => { const C = (((g.realm || {}).couriers || {}).list) || []; return C.some(c => c.kind === 'runner') ? {} : null; },
    say: L('A Wealdkin runner came in at dawn and left before breakfast.', 'The runner from Larkspire was here. Didn\'t stop for a drink.', 'awed|Ran all the way from the forest, that one. Didn\'t look tired.'),
    ex: L(['Was that the runner from Larkspire?', 'Gone already. They don\'t stop.'], ['What did the runner bring?', 'The makers\' work. Go and look.']),
    house: L('A runner from the forest left a parcel at the gate.', 'Light on his feet, that Wealdkin runner. Gone before we could thank him.')},
  {id: 'epic_joining', feat: ['iq-m5-228'], where: 'hall', w: .9,
    live: g => { const J = ((((g.realm || {}).qd || {}).join) || []).find(j => /^epic:/.test(j.q || '')); return J ? {name: J.name} : null; },
    say: L('{name} said they\'d join us if we had a bed. We should find one.', 'I hope {name} comes. We could use someone like that.', 'A bed for {name}, that\'s all it would take.'),
    ex: L(['Any word of {name}?', 'Waiting on a bed, last I heard.'], ['Would {name} fit in here?', 'Better than some of us, I\'d say.'])},
  /* dungeons that fill again and rumours that are sometimes wrong (iq-m5-188) */
  {id: 'refill', feat: ['iq-m5-188'], where: 'hall,town,camp', w: 1.3,
    live: g => { const S = (g.realm && g.realm.sites) || {}; for (const id of Object.keys(S)){ const f = S[id] && S[id].fill; if (f && f.k === 'new' && liveSite(id)) return {site: siteName(id), coming: f.at != null && day(g) < f.at}; } return null; },
    say: L('Something new has moved into {site}.', 'tense|{site}\'s full again. Somebody\'s moved right in.', 'wry|You\'d think they\'d leave {site} alone once we\'d been.',
      'There\'s been word of things on the move towards {site}.', 'Different tenants in {site} now. Different tricks.'),
    ex: L(['Is {site} full again already?', 'A week or so of quiet, then something always moves back in.'],
      ['tense|What\'s moved into {site}?', 'Not the old lot. Something from the wild near by.']),
    folk: L('Folk say something\'s moving into {site}.', 'Saw tracks heading towards {site}. Big ones.'),
    keeper: L('Shepherds say something new has moved into {site}.', 'Carters won\'t pass {site} after dark now.')},
  {id: 'tale', feat: ['iq-m5-188'], where: 'hall,town,camp', w: 1.2,
    live: g => { const T = (((g.realm || {}).tales || {}).list) || []; const s = T.slice().reverse().find(t => t.set != null && !t.gone && t.truth !== 'told' && day(g) - t.set <= 14 && liveSite(t.site));
      if (s) return {site: siteName(s.site), wrong: s.truth === 'worse' ? 'worse' : 'better'}; const o = T.slice().reverse().find(t => t.set == null && liveSite(t.site)); return o ? {site: siteName(o.site), wrong: null} : null; },
    say: L('worse|wry|They said {site} was quiet. They lied.', 'worse|tense|{site} was worse than the tale. Much worse.', 'better|wry|All that fuss about {site}. Half of them weren\'t there.',
      'better|{site} was easier than they made out. Good.', 'open|Heard a tale about {site}. Not sure I believe it.', 'open|Somebody in town swears {site} is crawling with them.'),
    ex: L(['worse|Who told us {site} was quiet?', 'A barkeep. Next time we ask a smith.'],
      ['better|Was {site} what they said?', 'Better. Somebody likes to tell a tall story.'],
      ['open|Do you believe what they say about {site}?', 'Half of it. Which half is the question.']),
    keeper: L('open|Can\'t swear to it, mind. It\'s only what I heard.', 'worse|Told you {site} was bad. Didn\'t I tell you?')},
  /* news of new tenants that was wrong (iq-m5-265, sim/refill.js NEWS): heard, and seen for themselves */
  {id: 'tenant_news', feat: ['iq-m5-265'], where: 'hall,town,camp', w: 1.1,
    live: g => { const S = (g.realm && g.realm.sites) || {}; let heard = null;
      for (const id of Object.keys(S)){ if (S[id] && S[id].newsWrong && day(g) - S[id].newsWrong <= 10 && liveSite(id)) return {site: siteName(id), k: 'wrong'};      /* the news proved wrong, whether or not the clear emptied it since (iq-m5-270) */
        const f = S[id] && S[id].fill; if (!f || f.k !== 'new' || !f.said || !liveSite(id)) continue;
        if (f.seen && f.said !== f.fam && day(g) - f.seen <= 10) return {site: siteName(id), k: 'wrong'}; if (!f.seen && !heard) heard = {site: siteName(id), k: 'heard'}; }
      return heard; },
    say: L('wrong|wry|So much for the news about {site}. Wrong lot.', 'wrong|tense|Whoever named what\'s in {site} never went in.', 'wrong|Next time someone tells me who\'s moved in somewhere, I\'ll go and look first.',
      'heard|Something\'s moved into {site}. Who, depends who you ask.', 'heard|wry|Three people, three different stories about {site}.'),
    ex: L(['wrong|Did the news about {site} get any of it right?', 'Where it was. That\'s about all.'],
      ['heard|Who\'s supposed to be in {site} now?', 'Depends on the teller. We\'ll see for ourselves.']),
    folk: L('heard|My cousin swears she saw them heading for {site}.', 'wrong|Funny, we all had it wrong about {site}.')},
  /* tales of the roads (iq-m5-265, sim/roadtales.js): told, and settled once the road is travelled */
  {id: 'road_tale', feat: ['iq-m5-265'], where: 'hall,town,camp', w: 1.2,
    live: g => { const T = (((g.realm || {}).roadTales || {}).list) || [];
      const s = T.slice().reverse().find(t => t.set != null && !t.lapsed && day(g) - t.set <= 10 && stretchById(t.st)); if (s) return {road: roadShort(stretchById(s.st)), k: s.truth === 'told' ? 'true' : 'false', kind: s.kind};
      const o = T.slice().reverse().find(t => isOpenTale(g, t) && stretchById(t.st)); return o ? {road: roadShort(stretchById(o.st)), k: 'heard', kind: o.kind} : null; },
    say: L('false|wry|Not a bandit in sight on {road}.', 'false|They had {road} all wrong.', 'true|bandits|tense|They were right about {road}. Eyes open.',
      'true|quick|merry|That track on {road} saved us a while.', 'true|bridge|weary|Bridge out, as they said. Wet boots all day.', 'heard|Heard something about {road}. Might be nothing.',
      'heard|bandits|tense|Bandits on {road}? I\'d like to know first.', 'heard|quick|A quicker way, they say. They always say that.'),
    ex: L(['false|Did you see any trouble on {road}?', 'Not a soul. Tall tales, the lot of it.'],
      ['true|So they were right about {road}?', 'This time. Don\'t get used to it.'],
      ['heard|Do we believe what they said about {road}?', 'The Steward will weigh it. That\'s his worry, not ours.']),
    keeper: L('heard|That\'s what the carters say, mind. Carters say a lot.', 'false|Well, I only passed it on.'),
    folk: L('heard|Watch yourselves on {road}. Or don\'t.')},
  /* commissions met for the Book of Deeds (iq-m5-265, sim/deeds.js comm_*) */
  {id: 'comm_deed', feat: ['iq-m5-265'], where: 'hall,town', w: .9,
    live: g => { const B = (g.deeds && g.deeds.done) || {}; const k = Object.keys(B).find(id => id.startsWith('comm_') && day(g) - B[id] <= 7 && B[id] > ((g.deeds || {}).from || 0)); return k ? {k: 'deed'} : null; },
    say: L('deed|merry|The board\'s little jobs add up. Somebody\'s writing it down.', 'deed|wry|Never thought errands would make the Book of Deeds.', 'deed|Steady work. That\'s what the board pays for.'),
    ex: L(['deed|Did you hear? The board work went in the book.', 'About time someone noticed the dull bits.'],
      ['deed|Since when do errands count for anything?', 'Since somebody started keeping the book, apparently.']),
    house: L('deed|The clerks say the commissions are in the Book of Deeds now.')},
  /* the rest of the place ideas (iq-m5-189): a friend off at one of the places' own things */
  {id: 'pursuit', feat: ['iq-m5-189'], where: 'town', w: 1.3,
    live: (g, o) => { const A = (g.life && g.life.place === (o && o.place) && g.life.acts) || null; if (!A) return null;
      const mate = ((o && o.mates) || []).find(n => n !== (o && o.name) && A[n] && A[n].id && PURSUIT_IDS.has(A[n].id) && A[n].title); return mate ? {mate, doing: A[mate].title} : null; },
    say: L('{mate}\'s off {doing}. Again.', 'Has anyone seen {mate}? Off {doing}, I think.', 'wry|{mate} swears {doing} is good for the soul.', 'Every town has its own thing. Here it\'s this.',
      'I could get used to this place\'s ways.'),
    ex: L(['Where\'s {mate} got to?', 'Off {doing}. Said not to wait up.'],
      ['Is {mate} really {doing}?', 'Every chance they get. You should try it.']),
    folk: L('Your friend\'s been at it since noon. Good for them.', 'Not many outsiders try our ways. Your lot do.')},
  /* stress, nerve, virtues, honours and fears (iq-m5-190), by the speaker and their friends */
  {id: 'stress_self', feat: ['iq-m5-190'], where: 'hall,town,camp', w: 2,
    live: (g, o) => { const h = hero(g, o && o.name); return h && stressOf(h) >= .5 ? {edge: stressOf(h) >= .75} : null; },
    say: L('weary|I need a quiet night. Just one.', 'weary|My hands won\'t stop shaking.', 'weary|I keep hearing that last fight when it\'s quiet.', 'tense|Don\'t ask me how I am. Not today.',
      'weary|A mug, a fire, and nobody talking. That\'s all.', 'weary|I\'ll be fine after a proper sleep.', 'tense|Everything makes me jump lately.'),
    ex: L(['weary|I could do with a few days at home.', 'Then say so. Nobody will think less of you.'],
      ['tense|Does it get easier, all this?', 'No. You get better at carrying it.'],
      ['weary|I can\'t sleep for thinking about it.', 'Sit with me a while. Sleep comes easier that way.'])},
  {id: 'stress_mate', feat: ['iq-m5-190'], where: 'hall,town,camp', w: 1.6,
    live: (g, o) => { const m = ((o && o.mates) || []).find(n => n !== (o && o.name) && stressOf(hero(g, n)) >= .6); return m ? {mate: m} : null; },
    say: L('tense|{mate} looks worn thin. Somebody should sit with them.', 'Let them rest a bit. They\'ve carried a lot lately.', 'tense|Keep an eye on {mate}. They\'re near the edge.',
      'A night in a tavern would do {mate} good.'),
    ex: L(['tense|Is {mate} all right? Truly?', 'Frayed. A quiet camp and a hot meal, then we\'ll see.'],
      ['Should we leave them out of the next one?', 'Ask them. Don\'t decide for them.'])},
  {id: 'nerve', feat: ['iq-m5-190'], where: 'hall,town,camp', w: 1.4,
    live: (g, o) => { const h = hero(g, o && o.name), E = h && h.earned; if (!E) return null; const K = E.kept || [], H = E.honours || [];
      if (E.fear && E.fear.k) return {k: 'fear', fear: ({dead: 'the dead', deep: 'the deep places', dark: 'the dark'})[E.fear.k] || 'it'};
      if (H.length) return {k: 'honour'}; if (K.length) return {k: 'virtue'}; return null; },
    say: L('fear|tense|I don\'t like {fear}. Not since last time.', 'fear|tense|Talk about something else. Anything but {fear}.', 'fear|It\'ll pass. It has to pass.',
      'honour|I never wanted my name on the honours board. Still, it\'s there.', 'honour|wry|They keep calling me by that new name. I haven\'t got used to it.',
      'virtue|Something steadied in me down there. It\'s stayed.', 'virtue|I found my nerve when I needed it. Three times now.'),
    ex: L(['fear|tense|You went quiet when they spoke of {fear}.', 'I know. Give it time. It\'s getting smaller.'],
      ['honour|How does it feel, having a name for it?', 'Heavy. Like a good cloak.'],
      ['virtue|You held when the rest of us shook. How?', 'I don\'t know. I just didn\'t run. Then I didn\'t want to.'])},
  /* collections and honours (iq-m5-191): a deed done, the honours board, the Hall of Fame */
  {id: 'deeds', feat: ['iq-m5-191'], where: 'hall,town,camp', w: 1.3,
    live: g => { const D = (g.deeds && g.deeds.done) || {}, d = day(g), recent = Object.values(D).some(v => typeof v === 'number' && d - v <= 3); return recent ? {k: 'deed'} : (g.fame && g.fame.firsts && Object.keys(g.fame.firsts).length ? {k: 'fame'} : null); },
    say: L('deed|triumphant|That one goes in the Book of Deeds.', 'deed|Somebody write it down before we forget it.', 'deed|wry|Another deed for the book. The clerk will need more ink.',
      'fame|The honours board in the great hall is filling up.', 'fame|Did you see the names in the Hall of Fame?', 'fame|wry|My face on a wall. My mother would laugh.'),
    ex: L(['deed|Will that go in the Book of Deeds?', 'It already has. The clerk was waiting with his pen.'],
      ['fame|Is my name on the honours board yet?', 'Not yet. Do something daft and brave, and it will be.']),
    house: L('deed|The clerk\'s been at the Book of Deeds all morning.', 'fame|Polish the honours board. Visitors look at it first.', 'fame|Mind the portraits in the hall of heroes. Dust them gently.')},
  /* the follow-ups (iq-m5-192): the Long Hunt's beasts, the Frost Giants' Howe, the watch again */
  {id: 'follow', feat: ['iq-m5-192'], where: 'hall,town,camp', w: .9,
    live: g => { const T = g.trophies || []; if (T.some(t => String(t.site || '').startsWith('hunt:'))) return {k: 'hunt'};
      const S = (g.realm && g.realm.sites) || {}; if (S.howe && (S.howe.clears || 0) > 0) return {k: 'howe'}; return null; },
    say: L('hunt|That beast from the Long Hunt still looks at me from the wall.', 'hunt|awed|You should have seen it run through the snow.', 'hunt|wry|The hunt\'s trophy gets bigger every time I tell it.',
      'howe|awed|Everything in that howe was built for a giant. Even the doors.', 'howe|weary|My neck still aches from looking up in the howe.', 'howe|A giant\'s grave. I felt like a mouse in a crypt.'),
    ex: L(['hunt|Was the hunt as hard as they say?', 'Harder. It nearly had two of us.'],
      ['howe|How big were those graves in the howe?', 'Big enough to lie down in. Don\'t ask how I know.']),
    house: L('hunt|Careful with the antlers on the trophy wall. They catch on sleeves.')},
  /* a master's ways by grade (iq-m5-226): the last master's dread ways, talked over once the Company is out */
  {id: 'master_ways', feat: ['iq-m5-226'], where: 'hall,town,camp', w: 1,
    live: g => { const M = g.realm && g.realm.mechLast; if (!M || !M.keys || !M.keys.length || (g.clock || 0) - (M.at || 0) > 3*DAY) return null; const S = SITES.find(x => x.id === M.site); return {k: M.keys[M.keys.length - 1], site: S ? S.name : 'that place'}; },
    say: L('weary|That last master had more tricks than I had answers.', 'I keep going over that fight. What it did, and when.', 'wry|Next time something like that starts chanting, I\'m not waiting.',
      'servants|Should\'ve gone for the one mending it sooner.', 'ground|I still check the floor before I step.', 'rite|That chant. I can still hear it.', 'ward|Took all of us to crack that ward.',
      'twin|Two of the thing. Two. As if one wasn\'t enough.', 'last|At the end it threw everything it had at us.'),
    ex: L(['Did you see what it did when it was nearly done?', 'I saw. I was in the middle of it.'], ['weary|I didn\'t know they could do that.', 'Neither did it, I think, till it was hurt.'],
      ['rite|Who broke off that chant?', 'Does it matter? Someone did. Thank them.'], ['twin|Which one was the real one?', 'Both, near as I could tell.'], ['servants|Why did we go for the little one first?', 'Because it kept mending the big one.']),
    folk: L('They say the dungeon masters out there are getting cleverer.'), keeper: L('Heard your lot met something nasty. You look like it.')},
  /* a dungeon cleared at Heat 3 or Heat 5 for the Book of Deeds (iq-m5-261): talked over for a few days after */
  {id: 'heat_cleared', feat: ['iq-m5-261'], where: 'hall,town,camp', w: 1,
    live: g => { const D = (g.deeds && g.deeds.done) || {}, now = day(g); let best = null;
      for (const [k, d] of Object.entries(D)){ const m = /^heat([35])_(.+)$/.exec(k); if (!m || now - d > 3) continue; if (!best || d > best.d || d === best.d && +m[1] > best.n) best = {d, n: +m[1], id: m[2]}; }
      if (!best) return null; const S = SITES.find(x => x.id === best.id); return {k: best.n === 5 ? 'five' : 'three', site: S ? S.name : 'that place'}; },
    say: L('three|weary|The dial was up and we still came out. I\'ll take it.', 'three|wry|Somebody turned the Heat up. Somebody should buy the drinks.', 'three|That was harder than it had any right to be.',
      'five|awed|Heat five. I didn\'t think anyone came out of that.', 'five|weary|I\'ve never been so tired and so pleased at once.', 'five|They\'ll write that one in the book. They already have.',
      'It\'s in the guild\'s book now. Our names under it.'),
    ex: L(['three|Was it worth turning the dial up?', 'Count the packs we brought home and ask me again.'], ['five|Would you do that again?', 'Ask me in a week. Not today.'],
      ['Did you see the Steward\'s face when we walked back in?', 'He was already writing it in the book.']),
    folk: L('They say your lot went in the hard way, and came out.'), keeper: L('Heard you did that place the hard way. You\'ll want a seat.')},
  /* raiding rival halls (iq-m5-276, M6.1): the warband riding and inside, a raid won or beaten off, a truce, the walls
     going up, the hall after a raid on it */
  {id: 'war_ride', feat: ['iq-m5-276'], where: 'hall,town,camp', w: 1.1,
    live: g => { const B = g.realm && g.realm.war && g.realm.war.band; if (!B) return null; return {k: (g.clock || 0) < B.at ? 'ride' : 'inside', rival: B.name}; },
    say: L('ride|tense|Dark cloaks and quiet boots. I feel like a thief already.', 'ride|tense|{rival} won\'t see us coming. That\'s the whole plan.', 'ride|wry|Funny, riding at someone else\'s gate for once.',
      'ride|We camp cold tonight. No fires near their road.', 'ride|tense|Masks on before the gate. Nobody uses a name.', 'inside|tense|They\'re in. Now we wait and hope.',
      'inside|tense|Somewhere in the hall of {rival}, our lot are breaking a door.', 'ride|merry|Their vault, our sacks. I like the sound of that.'),
    ex: L(['ride|tense|Is this how the raiders felt, coming at our hall?', 'Probably. Feels worse from this side.'], ['ride|Who\'s on the door when we get there?', 'Whoever the scouts say. Pray they counted right.'],
      ['ride|wry|Do I look frightening in this hood?', 'You look like a wet crow. Keep it on.'], ['inside|tense|Any word yet?', 'Not yet. No news is still news.'],
      ['ride|tense|What if their party\'s come home?', 'Then we run faster than they do.']),
    folk: L('«G» rode out with faces covered, they say. Somebody\'s hall is in for it.', 'Saw «G»\'s lot go by in dark cloaks. Didn\'t ask where.'),
    keeper: L('Riding out masked? I didn\'t see a thing. Good luck to you.', 'Whatever you\'re about, I\'d not want to be on the other end of it.'),
    house: L('The warband\'s out. The Steward hasn\'t left the war table.', 'Lamps lit in the War Room all night. Nobody says why.')},
  {id: 'war_after', feat: ['iq-m5-276'], where: 'hall,town,camp', w: 1,
    live: g => { const W = g.realm && g.realm.war, l = W && (W.log || []).filter(x => x.ours).slice(-1)[0]; if (!l || day(g) - (l.day || 0) > 3) return null; return {k: l.won ? 'won' : 'lost', won: !!l.won, rival: l.name}; },
    say: L('won|triumphant|Out of the hall of {rival} with their silver. Still can\'t believe it.', 'won|merry|Their banner\'s on our wall now. Looks better there.', 'won|wry|I\'ve never carried a sack so heavy or run so fast.',
      'won|Their watch never knew which way we came.', 'lost|gloomy|{rival} were ready for us. That stung.', 'lost|weary|Back with nothing but bruises. Next time we scout twice.',
      'lost|wry|Their guards hit harder than ours. I\'ll say it once.', 'lost|tense|They\'ll ride on us now. We\'d best be ready.'),
    ex: L(['won|Did you see their faces?', 'Only their backs. They were busy losing.'], ['won|triumphant|Whose idea was the side door?', 'Mine. You\'re welcome.'],
      ['lost|gloomy|What went wrong in there?', 'Too many of them awake. The scouts were wrong, or unlucky.'], ['lost|Will they come for us now?', 'Within days, I\'d say. Let\'s be home.'],
      ['won|wry|Is it stealing if they started it?', 'Ask the Steward. He\'s counting it.']),
    folk: L('Heard «G» raided the hall of {rival} and got away with it.', 'They say {rival} beat off a raid from «G». Bloody business.'),
    keeper: L('Word travels. {rival} won\'t be buying you a drink.', 'A raid on a guild hall? I hope it was worth it.'),
    house: L('There\'s a new banner going up in the great hall. Someone fetch a ladder.', 'The wounded from the raid are in the infirmary. Nothing deep, the healers say.')},
  {id: 'war_truce', feat: ['iq-m5-276'], where: 'hall,town,camp', w: .8,
    live: g => { const W = g.realm && g.realm.war, t = g.clock || 0; if (!W) return null; for (const [id, u] of Object.entries(W.truce || {})) if (u - t > 39*1800) { const q = ((g.realm.rivals || {}).list || []).find(z => String(z.id) === id); if (q) return {rival: q.name}; } return null; },
    say: L('A truce with {rival}. I\'ll sleep tonight.', 'wry|Peace with {rival}. For now, anyway.', 'Six weeks without looking over our shoulder at {rival}. Good.', 'tense|A truce is only a pause. Remember that.'),
    ex: L(['Do you trust {rival} to keep the truce?', 'I trust them to want the rest as much as we do.'], ['wry|So we\'re friends now?', 'We\'re not enemies this month. Close enough.'],
      ['Who asked for the truce, us or them?', 'Does it matter? Nobody\'s bleeding.']),
    folk: L('They say «G» and {rival} have shaken hands at last.', 'A truce between the guilds. The roads will be quieter.'),
    keeper: L('A truce, I hear. Good for trade, good for my windows.'),
    house: L('The Steward wrote the truce into the book himself.', 'No raids for a while. The gate wardens can sleep in shifts again.')},
  {id: 'war_walls', feat: ['iq-m5-276'], where: 'hall', w: .9,
    live: g => { const W = g.realm && g.realm.war; if (!W) return null; if (W.fortAt) return {k: 'raising'}; if ((W.fort || 0) > 0 && day(g) - (W.fortDay || -99) <= 3) return {k: 'done'}; return null; },
    say: L('raising|The masons are raising the walls. Raiders will have to climb now.', 'raising|wry|More stone, more scaffolding, more dust in my soup.', 'raising|Good, high walls. I\'ve wanted them since the first raid.',
      'done|triumphant|The walls are up. The Quarter looks like a keep now.', 'done|Let them try the gate now.', 'done|wry|Lovely walls. Shame about the view.'),
    ex: L(['raising|How high are they going?', 'High enough that a raider needs a ladder.'], ['done|triumphant|Seen the new walls?', 'Walked the whole round. Not a gap in them.'],
      ['raising|Will they be done before the next raid?', 'If the masons stop gossiping.']),
    house: L('Mind the masons\' ropes by the gate.', 'The wall is going up a course a day.')},
  /* orders for the night (28 Dec, sim/nightorders.js): what he set them on, and what came of it */
  {id: 'night_orders', feat: ['night-orders'], where: 'hall,town,camp', w: 1.2,
    live: g => { const N = (g.realm || {}).night, O = N && N.on, L = N && N.last; if (O && !O.over) return {k: O.k, site: O.site != null && (siteById(O.site) || {}).name || 'that place'}; if (L && (g.clock || 0) - L.end < 1.5*1800) return {k: L.met === false ? 'missed' : 'done', site: L.siteName || 'that place'}; return null; },
    say: L('deep|tense|The deep ones, he said. I packed two of everything.', 'deep|triumphant|About time somebody let us at a proper dungeon.', 'deep|wry|Hard places tonight. I\'ve written my name inside my boots.', 'deep|weary|I\'d have liked one easy week first. Never mind.', 'deep|If the line holds, the rest is walking.',
      'one|tense|Everybody\'s talking about {site}. It has to come down this time.', 'one|{site}, and then the next lot, and then the next. Until it\'s done.', 'one|wry|I hope {site} knows how many of us there are.', 'one|triumphant|One place, and all of us behind it. I like that.',
      'build|wry|I joined to swing a sword. Today it\'s a hod.', 'build|Mind your fingers under that beam.', 'build|calm|It\'s good to make something for once.', 'build|weary|My back was fine yesterday.', 'build|I\'ll tell people I built that wall. Part of it.',
      'rest|calm|Nobody\'s going anywhere. I might read a whole book.', 'rest|weary|I didn\'t know how tired I was until I sat down.', 'rest|wry|Drill in the morning, soup at noon. I could get used to it.', 'rest|calm|My shoulder\'s stopped clicking. That\'s the rest doing it.',
      'done|triumphant|We did what we were asked. All of it.', 'done|calm|That\'s that done, and everybody still at the table.', 'missed|weary|Not this time. We know more about it now, though.', 'missed|wry|We\'ll call it a first look.'),
    ex: L(['deep|tense|Are we ready for that sort of place?', 'Ask me on the way out.'], ['deep|Who\'s going in first?', 'Whoever has the biggest shield. It\'s only manners.'], ['one|What if {site} throws us back?', 'Then the next squad goes, and we lend them our notes.'], ['one|wry|Everyone at {site}, one after another. It\'s a queue.', 'Best queue I\'ve ever stood in.'],
      ['build|Is this straight?', 'Straighter than the last one.'], ['build|wry|Do masons get paid more than us?', 'Yes. And nobody bites them.'], ['rest|calm|When did you last sleep past dawn?', 'Today. It was wonderful.'], ['rest|How\'s the leg?', 'Better for being left alone.'],
      ['done|How did it go?', 'As it was meant to, for once.'], ['missed|weary|What went wrong?', 'We weren\'t enough for it. Yet.']),
    folk: L('deep|Your people are off to the bad places again, I hear.', 'one|Is it true the whole guild is after {site}? Good.', 'build|Heroes carrying bricks! My children won\'t believe it.', 'rest|Quiet at the guild today. You can hear them snoring from the road.'),
    house: L('deep|Bread for the road, on the end of the table. Take two.', 'one|I\'ll keep supper back until they\'re home from {site}.', 'build|Boots off at the door. There\'s mortar all down the hall.', 'rest|Nobody touches the big pot. It\'s for everyone.', 'done|There\'s cake. Don\'t ask how much.')},
  /* a recruit tried in the yard before the fee was paid (29 Dec, sim/tryout.js) */
  {id: 'tryout', feat: ['tryout'], where: 'hall', w: 1.1,
    live: g => { const T = (g.realm || {}).tryout; if (!T || (g.clock || 0) - T.at > 1800 || (g.clock || 0) < T.at) return null; const f = n => String(n).split(' ')[0]; return {k: T.k, new: f(T.name), old: f(T.who)}; },
    say: L('Did you see the bout? I got there for the end.', 'won|{new} put {old} on a knee. I spilled my drink.', 'won|wry|Nobody mention the yard to {old} today.', 'lost|calm|{new} kept getting up. I liked that.', 'lost|{old} went easy on nobody. Fair enough.', 'even|They\'d still be at it if nobody had called time.', 'even|wry|{new} and {old} both say they won.', 'I was twice as bad when I tried out.', 'wry|Mine was in the rain. Nobody clapped.'),
    ex: L(['What did you make of {new}?', 'Quick feet. Bad boots.'], ['won|Is {old} all right?', 'Fine. Quiet, but fine.'], ['lost|Would you have {new} next to you?', 'After a month of drill? Yes.'], ['even|Who had the better of it?', 'The one who sat down second.'], ['How was yours, when you came?', 'I fell over the rail getting in.']),
    folk: L('I heard the clatter from the road. Trying somebody out, were you?'),
    house: L('Somebody rake that sand before it\'s all over my floor.', 'There\'s bread for the two who fought. Only the two.')},
  /* monsters at the hall (sim/monraid.js): a dungeon stirring, the horde on its way, and the days after it */
  {id: 'mon_stir', feat: ['iq-m5-432', 'iq-m5-434', 'iq-m5-437'], where: 'hall,town,camp', w: 1.4,
    live: g => { const M = ((g.realm || {}).raids || {}).mon, S = M && M.stir; const P = ((g.realm || {}).raids || {}).plan; if (P && P.mon) return {k: P.co ? 'come' : P.horde.more && day(g) % 2 ? 'many' : 'march', site: P.name.replace(/^The horde from /, '')}; return S ? {k: S.co ? 'come' : (stirNow(g) || {}).squad ? 'sent' : hordeAsk(g) ? 'short' : 'stir', site: S.name || 'that dungeon'} : null; },
    say: L('short|tense|I counted who\'s home. Then I counted again.', 'short|tense|We left {site} too long. Everybody knows it.', 'short|weary|I\'d sleep better with the Company under this roof.', 'short|wry|I can hold a door. I can\'t hold four.',
      'many|tense|Those aren\'t strays out of a cellar. Somebody\'s leading them.', 'many|All those weeks we said we\'d get round to {site}.', 'many|tense|Don\'t let anyone stand alone tonight.',
      'come|triumphant|The Company\'s coming in for this one. I heard it from the Steward.', 'come|Lay the long table. There\'ll be more of us.', 'come|wry|Nothing like monsters at the gate to get everybody home.',
      'sent|One of ours has gone to {site} to put a stop to it. Good.', 'sent|tense|I keep looking up the road from {site}. They\'ll be back when they\'re back.', 'sent|wry|Somebody volunteered for {site}. It wasn\'t me, for once.',
      'stir|tense|Something\'s moving at {site}. Too quiet for too long.', 'stir|A pedlar turned back from the road by {site}. Eyes in the dark, she said.', 'stir|wry|Leave a cellar alone and it fills up. That place is no different.', 'stir|Somebody ought to clear {site} before it comes to us.',
      'march|tense|They\'re on the road. All of them.', 'march|I\'ve sharpened everything I own. Twice.', 'march|wry|Well, it saves us the walk.', 'march|Get the little ones and the hens inside before dark.'),
    ex: L(['short|tense|Are there enough of us?', 'Ask me when it\'s over.'], ['short|Why did nobody clear {site}?', 'There was always something nearer. There always is.'], ['many|tense|What\'s that big one at the front?', 'One of the captains. Leave it to whoever\'s holding the line.'],
      ['come|Is it true the Company\'s called in?', 'It\'s true. Breathe out.'], ['sent|Did you see them off to {site}?', 'I did. Packed light and walking fast.'], ['sent|tense|Will they be through it before the rest of them march?', 'That\'s the whole idea. Eat something.'], ['stir|tense|How many do you think are down there?', 'More than there were last month.'], ['stir|Will the Steward send anyone?', 'If we\'re told to go, we go. It\'s not far.'],
      ['march|tense|Where do you want me?', 'By the gate, behind the shields. And stay with the healers.'], ['march|Do monsters want the gold?', 'No. They want to break things. That\'s worse.']),
    folk: L('short|The guild\'s thin on the ground, they say, with {site} about to boil over.', 'come|I saw a rider go out after your Company. In a hurry, too.', 'many|That\'s no pack of strays. My brother saw them from the ridge.', 'sent|Your people went by this morning, off to {site}. I gave them a loaf.', 'stir|They say {site} is waking up. I\'d not walk that road tonight.', 'march|Monsters on the road to the guild\'s hall! Hundreds, my cousin says.'),
    house: L('short|I\'ve put the good plates in the cellar. Just in case.', 'come|Clean sheets on every bed in the Company\'s room.', 'many|Buckets, sand and bandages by every door, please.', 'sent|I\'ll keep a pot warm for the ones who went to {site}.', 'stir|I\'ve counted the shutters. They all close.', 'march|To the shelter when the bell rings, and no going back for your boots.')},
  {id: 'mon_after', feat: ['iq-m5-432'], where: 'hall', w: 1.3,
    live: g => { const R = (g.realm || {}).raids || {}, A = R.after, wr = Object.keys((R.mon || {}).wreck || {}).length; if (wr) return {k: 'wreck'}; if (!A || !A.mon || (g.clock || 0) >= A.until) return null; return {k: A.lost ? 'lost' : 'held', won: !A.lost}; },
    say: L('wreck|gloomy|Not one chair with four legs left.', 'wreck|weary|Hand me that broom. No, the other one\'s in two pieces.', 'wreck|wry|I never liked that table anyway.', 'wreck|wry|We\'ll build it back better than it was.',
      'held|triumphant|All that way, and they got no further than our blades.', 'held|weary|I\'ll smell of monster for a week.', 'held|Did everyone eat? You fight, then you eat.', 'lost|gloomy|They walked through us like tall grass.', 'lost|tense|We should have cleared that place when we heard.'),
    ex: L(['wreck|How long, do the masons say?', 'A few days. Longer if you keep asking them.'], ['held|triumphant|Did you see the size of it?', 'I saw the inside of its mouth, thank you.'], ['lost|gloomy|Is everybody accounted for?', 'Everybody. Bruised, not broken.'], ['wreck|gloomy|They clawed the walls.', 'Walls can be scrubbed. We\'re all still here.']),
    house: L('wreck|Mind your feet, there\'s glass and splinters yet.', 'held|I\'ve found a tooth in the flower bed. As long as my hand.', 'Bones in one barrow, boards in the other, please.')},
  /* a party asked along to a dungeon (438; sim/bring.js): on its way to meet the Company, or the Company waiting at the mouth */
  {id: 'bring_along', feat: ['iq-m5-438'], where: 'hall,town,camp', w: 1.1,
    live: g => { const R = g.realm || {}, B = R.bring, T = R.trip || {}; if (!B || !B.picks || !B.picks.length) return null; return {k: `${B.out ? 'road' : 'asked'}|${B.picks[0][0] === 'g' ? 'guild' : 'own'}`.replace('|', '')}; },
    say: L('askedguild|They said yes. Now we have to look as if we expected it.', 'askedguild|eager|More blades beside us. I like this one already.', 'askedown|merry|Our own lot are coming along. About time.', 'roadguild|I wonder what they sing on the march.', 'roadguild|wry|Somebody hide the good bread before their company gets to it.',
      'roadown|They will want to walk in front. Let them, for a bit.'),
    ex: L(['askedguild|Do you trust them at your back?', 'I trust them at their own. That is a start.'], ['askedown|Think they are ready for it?', 'They think so. That is half of ready.'], ['roadguild|tense|What if they are late?', 'Then we wait. Nobody goes in short.'], ['roadown|merry|It will be good to have them with us.', 'Tell them that. They will be unbearable for a week.']),
    folk: L('roadguild|Two banners on one road? Somebody\'s in for it.'), house: L('askedown|Extra bread in the packs, then. They eat like horses, that squad.')},
  /* a recruit along with the Company to learn (sim/learner.js): picked, on the way, and home again a while after */
  {id: 'learner', feat: ['iq-m5-453'], where: 'hall,town,camp', w: 1.1,
    live: g => { const R = g.realm || {}, L = R.learn, D = R.taught; if (L && g.heroes[L.name]) return {k: L.out ? 'road' : 'picked', b: L.name.split(' ')[0]}; return D && g.heroes[D.name] && day(g) - D.day <= 5 ? {k: D.down ? 'hurt' : D.up ? 'grown' : 'back', b: D.name.split(' ')[0]} : null; },
    say: L('picked|merry|{b} is going out with the Company. {b}! Our {b}.', 'picked|I told {b} to pack spare socks. Nobody told me, my first time.', 'road|Quiet without {b} about.', 'road|wry|I give it one day before {b} asks if they are nearly there.',
      'grown|{b} walks differently since. Have you seen?', 'grown|wry|{b} has a story now. We are all going to hear it.', 'back|{b} is back in one piece. That was the first lesson.', 'hurt|{b} took a knock out there. It happens to everybody once.', 'hurt|Somebody sit with {b} a while. The first one stings longest.'),
    ex: L(['picked|Is {b} ready for this?', 'No. That is what it is for.'], ['picked|Who is looking after {b} out there?', 'The four best we have. I would not worry.'], ['road|Do you think {b} is all right?', 'With that lot around them? Safer than here.'],
      ['grown|merry|What did they let {b} do?', 'Everything, by the sound of it.'], ['back|Did {b} learn anything?', 'To look before going round a corner. Worth the walk.'], ['hurt|{b} says they are fine.', 'They would. Bring them soup anyway.']),
    folk: L('road|That young one with the guild looked pleased as anything.'), house: L('picked|{b} came by for the small pack. I gave them the good one.', 'grown|{b} asked for second helpings. That is a proper hero, that is.')},
  /* the Company known by sight in a low dungeon (sim/cowed.js): told at the hall for a few days */
  {id: 'known', feat: ['iq-m5-453'], where: 'hall,town,camp', w: .9,
    live: g => { const R = (g.realm || {}).known; return R && day(g) - R.day <= 4 ? {k: R.bar ? 'bar' : 'n', s: R.site} : null; },
    say: L('n|wry|Half of {s} was gone before we were through the door.', 'n|They knew us at {s}. I am not sure how I feel about that.', 'n|calm|Nobody at {s} wanted trouble. It was almost restful.', 'bar|They barred the door at {s}. Against us, as if we were the monsters.', 'bar|wry|I have never been barricaded against before. I was rather flattered.'),
    ex: L(['n|How was {s}?', 'Quiet. They saw us coming and remembered they were busy.'], ['n|Did they really run?', 'Some ran. Some hid. One lay down and pretended.'], ['bar|What was behind the door?', 'A lot of very worried eyes.']),
    folk: L('n|They say things run from that Company now. I would run and all.'), house: L('n|Hardly a dent in the armour this time. More of that, please.')},
  /* something that does not belong, at the bottom of a low dungeon (sim/misfit.js): left there, fought and not beaten, or slain */
  {id: 'misfit', feat: ['iq-m5-453'], where: 'hall,town,camp', w: 1.2,
    live: g => { const F = (g.realm || {}).misfit, O = F && F.on, W = F && F.won; if (O && day(g) <= O.until && day(g) - Math.max(O.fought || 0, O.left || 0) <= 9) return {k: O.fought ? 'fought' : 'left', s: O.at, m: midName(O.id)}; return W && day(g) - W.day <= 5 ? {k: 'won', s: W.site, m: midName(W.id)} : null; },
    say: L('left|I keep thinking about what we left at {s}.', 'left|calm|We knew when to walk past. That is worth something too.', 'left|eager|One more good blade and I would go back to {s} tomorrow.', 'left|wry|That easy a place, with that at the bottom. Somebody put up a sign.',
      'fought|grim|It is still down there at {s}. I can feel it.', 'fought|weary|I hit it with everything I had. It looked at me.', 'fought|We got out. All of us. Start with that.', 'won|triumphant|We brought down {m}. At {s}!', 'won|wry|I told my mother {s} was a small job.', 'won|awed|Did you see how much it had dragged down there?'),
    ex: L(['left|Should we have gone in?', 'Not that day. There will be another.'], ['left|What was it doing at {s}?', 'Hiding, I think. Most things that size are hiding from something bigger.'], ['fought|What would you do differently?', 'Better gear. Slower start. And I would not stand where I stood.'], ['fought|Are you going back for it?', 'When I am ready. It is not going anywhere yet.'],
      ['won|triumphant|Tell it again.', 'You were there.'], ['won|How is the arm?', 'Sore. It was worth a sore arm.']),
    folk: L('left|Do not go near {s}, they say. Not the usual reasons.', 'won|What came up out of {s} broke the cart that carried it.'), house: L('fought|They came home very quiet from {s}. I made the good soup.', 'won|I had to clear a shelf for what they brought up from {s}.')},
  /* a hall raid lost to monsters (sim/lostraid.js): what they dragged off, the masons' bill, low spirits */
  {id: 'mon_lost', feat: ['iq-m5-434'], where: 'hall,town,camp', w: 1.3,
    live: g => { const L = lootOf(g)[0], c = []; if (L) c.push({k: 'taken', site: L.name}); if (lowK(g)) c.push({k: 'low'}); if (Object.values(wrecksOf(g)).some(w => w.lost && w.asked && !w.paid)) c.push({k: 'bill'}); return c.length ? c[day(g) % c.length] : null; },
    say: L('taken|tense|They\'re down in {site} right now, pawing at our things.', 'taken|triumphant|I want to be there when we open {site} up again.', 'taken|wry|What does a monster even do with good boots?', 'taken|Our gear\'s in {site}. It isn\'t going anywhere without us.',
      'low|gloomy|I keep hearing the gate go.', 'low|weary|I\'ve not slept a whole night since.', 'low|We should have held. We will next time.', 'low|gloomy|Nobody sang at supper. Did you notice?',
      'bill|wry|The masons work slower when they\'re owed. Who knew?', 'bill|weary|One stone, a long look at the sky, then another stone.'),
    ex: L(['taken|tense|Who\'s going down to {site} for it?', 'Whoever\'s fit first. Put my name down.'], ['taken|Did they take anything of yours?', 'No, I was wearing it. I was lucky.'], ['taken|wry|Think they\'ve scratched it?', 'If they have, I\'m charging them for it.'],
      ['low|gloomy|You\'re quiet tonight.', 'So is the hall. I don\'t much like it.'], ['low|weary|Does it get easier?', 'It does. Eat something, that\'s where it starts.'], ['low|Was there more we could have done?', 'Stood closer together. We\'ll drill it.'],
      ['bill|Why\'s only one mason on the wall?', 'Ask the Steward. Then ask his purse.'], ['bill|wry|Could we mend it ourselves?', 'I\'ve seen the shelf you put up. No.']),
    folk: L('taken|They say the things from {site} went home with the guild\'s own gear.', 'low|I heard the hall was lost. They don\'t look themselves, poor things.', 'bill|The masons are up at the hall still. In no hurry, from what I saw.'),
    house: L('taken|I had the stash all in order, too. I know every piece that\'s gone.', 'low|I\'ve put honey in the porridge. It\'s that sort of week.', 'bill|I give the masons their dinner. It\'s all they\'ve been given so far.')},
  /* the mess hall in the Garrison Ward (437): around a meal, and the quiet after it */
  {id: 'mess_meal', feat: ['iq-m5-437'], where: 'hall', w: .8,
    live: g => { if (!wardOn(g)) return null; const h = Math.floor(((g.clock || 0) % DAY)/HOUR); return h === 12 || h === 13 || h === 18 || h === 19 ? {k: 'meal'} : h === 14 || h === 20 || h === 21 ? {k: 'after'} : null; },
    say: L('meal|What\'s in the big pot today? It smells of leeks.', 'meal|wry|First in the line gets the meat. Last gets the stories.', 'meal|weary|A hot bowl and somewhere to sit. That\'s all I want.', 'meal|Save me the end of the bench, would you?',
      'after|I ate too fast again.', 'after|wry|That was the best burnt bread I\'ve had all week.', 'after|Rinse your own bowl. Osmund counts them.'),
    ex: L(['meal|Is there any bread left?', 'If you run.'], ['meal|Room for one more there?', 'Squeeze in. Mind the elbow.'], ['after|Did you try the stew?', 'Twice. Don\'t tell the cook.'], ['after|Who left a bowl on the bench?', 'Not me. I licked mine clean.']),
    house: L('meal|One ladle each, then see what\'s left.', 'after|Forty bowls out, thirty-nine back. It\'s always thirty-nine.')},
  {id: 'called_off', feat: ['iq-m5-439'], where: 'hall,town,camp', w: .7,
    live: g => { const T = (g.realm && g.realm.together) || {}, id = Object.keys(T.backs || {}).find(k => dayNo(g) - T.backs[k] <= 1), q = id != null && ((((g.realm.rivals || {}).list) || []).find(z => String(z.id) === id)); return q ? {k: 'word', rival: q.name} : null; },
    say: L('word|So we\'re not riding for {rival} after all. I\'d packed and everything.', 'word|wry|Packed, unpacked. That\'s my exercise done.', 'word|{rival} will manage. They did before they knew us.', 'word|weary|I won\'t complain about a night in my own bed.'),
    ex: L(['word|Weren\'t we off to help {rival}?', 'We were. Now we aren\'t. Sit down, have some soup.'], ['word|wry|Do I put my boots back or not?', 'Leave them by the door. You know how this goes.'], ['word|Will {rival} mind?', 'Once, no. I wouldn\'t make a habit of it.']),
    folk: L('word|I heard {rival} are standing on their own this time.'),
    house: L('word|That\'s the travelling bread going spare, then. Eat up.')},
  {id: 'war_aftermath', feat: ['iq-m5-276'], where: 'hall', w: 1.1,
    live: g => { const A = g.realm && g.realm.raids && g.realm.raids.after; if (!A || A.mon || (g.clock || 0) >= A.until) return null; return {k: A.lost ? 'lost' : 'held', won: !A.lost, rival: A.by}; },
    say: L('lost|gloomy|Look at the gate. They went through it like paper.', 'lost|tense|Ash on the step and the doors scorched. {rival} will pay for this.', 'lost|weary|We\'ll be sweeping up for days.',
      'held|triumphant|They forced the gate, but the hall held.', 'held|wry|They broke the gate. Pity they got nothing for it.', 'held|The masons have the gate back on its hinges by tomorrow.'),
    ex: L(['lost|gloomy|How bad is it?', 'Bad enough. The masons say a day or two.'], ['held|triumphant|Did you see them run?', 'Right back through the gate they broke.'],
      ['lost|tense|Do we ride on {rival}?', 'Within three days, if we want back what they took.']),
    house: L('Mind the broken boards by the gate. The masons are on it.', 'Sweep the ash before it\'s trodden through the hall.', 'The scorch on the doors will scrub off. Mostly.')},
  /* (iq-m5-276, the M6 design's 25A) the insurers paying back after a lost raid, a relic ransomed home, a sellsword band
     hired and riding with the warband */
  {id: 'war_insure', feat: ['iq-m5-276'], where: 'hall,town,camp', w: .8,
    live: g => { const P = g.realm && g.realm.war && g.realm.war.paid; if (!P || day(g) - (P.day || 0) > 3) return null; return {k: 'paid', gold: P.gold}; },
    say: L('paid|wry|The insurers paid up. First time I\'ve liked a man with a ledger.', 'paid|The insurance gave us back a share of what they took. Better than nothing.', 'paid|weary|Two fifths back from the insurers. The rest we win back ourselves.',
      'paid|tense|Insured or not, I want the rest of our silver back.'),
    ex: L(['paid|Did the insurers really pay?', 'Every coin they promised. The Steward counted twice.'], ['paid|wry|So losing is cheaper now?', 'Losing is never cheap. It\'s just a little less dear.'],
      ['paid|Is it worth the premium, all told?', 'Ask me after the next raid.']),
    keeper: L('Insured your vault, did you? Wise. Fire and thieves don\'t knock.'),
    house: L('The insurers\' clerk came with a strongbox and a long face.', 'The Steward wrote the insurers\' payment into the book with some care.')},
  {id: 'war_ransom', feat: ['iq-m5-276'], where: 'hall,town,camp', w: .8,
    live: g => { const R = g.realm && g.realm.war && g.realm.war.ransomed; if (!R || day(g) - (R.day || 0) > 3) return null; return {k: 'home', relic: R.relic, rival: R.rival}; },
    say: L('home|merry|{relic} is back on its podium. Bought, but back.', 'home|wry|We paid {rival} for our own relic. That will rankle for a while.', 'home|Good to see the relic back where it belongs.',
      'home|tense|Paying {rival} only fills their purse for the next raid.'),
    ex: L(['home|Was the ransom worth it?', 'Ask the podium. It looked bare without it.'], ['home|wry|Do we raid them for the gold back?', 'One thing at a time.'],
      ['home|Did {rival} haggle?', 'They named a price and smiled. That was the haggle.']),
    folk: L('They say «G» bought a relic back from {rival}. Strange times.'),
    keeper: L('Buying back what was yours? Some trade, that.'),
    house: L('Polish the podium. The relic is home.', 'A ransom paid in full, the Steward says. Mind the dust on the stand.')},
  {id: 'war_sellswords', feat: ['iq-m5-276'], where: 'hall,town,camp', w: .8,
    live: g => { const W = g.realm && g.realm.war; if (!W) return null; if (W.band && W.band.sell) return {k: 'ride', rival: W.band.name}; if (W.sell && !W.sell.used) return {k: 'hired'}; return null; },
    say: L('hired|wry|Sellswords in the yard. Count the spoons.', 'hired|They\'re hired for one raid, the Steward says. Then they\'re paid and gone.', 'hired|tense|I don\'t like fighting beside folk I don\'t know.',
      'ride|The sellswords ride at the back and say nothing. Suits me.', 'ride|wry|Hired blades on the road to {rival}. They\'ve done this before.', 'ride|tense|Let\'s hope the sellswords earn their coin at the gate of {rival}.'),
    ex: L(['hired|Who are the hard-faced lot by the gate?', 'Sellswords. Hired for the next raid, not for the hall.'], ['hired|wry|Do they sleep in our beds?', 'In the stables. They prefer it, apparently.'],
      ['ride|Will the sellswords hold if it goes badly?', 'They hold as long as the pay does.']),
    folk: L('A band of sellswords drinking on «G»\'s coin, they say.'),
    keeper: L('Sellswords in my common room last night. Paid up, I\'ll give them that.'),
    house: L('The sellswords want feeding before they ride. The cook isn\'t pleased.', 'Keep the sellswords out of the vault level. Steward\'s orders.')},
  /* (iq-m5-276, the user, 13 Nov: every hall its own) the hall the warband broke into, talked over by its kind: a raiders'
     hall of spoil-poles, a merchants' of bales and a counting table, a builders' with its mason's yard, a hall of victory
     stones; and the war table in the War Room while a raid is planned */
  {id: 'war_hall', feat: ['iq-m5-276'], where: 'hall,town,camp', w: .9,
    live: g => { const W = g.realm && g.realm.war, l = W && (W.log || []).filter(x => x.ours && x.ways).slice(-1)[0]; if (!l || day(g) - (l.day || 0) > 4) return null; return {k: l.ways, rival: l.name}; },
    say: L('raider|wry|Skulls and spoil-poles in their yard. Charming people, {rival}.', 'raider|tense|Stakes all round the gate of {rival}. They expect trouble, that lot.', 'raider|Their great hall had a fire trench down the middle. Smoke everywhere.',
      'trader|wry|Bales and scales in the yard of {rival}. More warehouse than hall.', 'trader|merry|A counting table at the head of their hall. Gold on the cloth and everything.', 'trader|They weigh everything at {rival}. Even their guards, I bet.',
      'builder|Half-carved stone everywhere at {rival}. They never stop building.', 'builder|wry|A model of a keep in their great hall. Proud of their walls, {rival}.', 'builder|Their yard was all banker stones and chippings. Mind your ankles.',
      'glory|wry|Victory stones in the yard of {rival}. Every one a boast.', 'glory|A high seat under a canopy at {rival}. Like a king\'s.', 'glory|tense|Laurels on every wall at {rival}. They\'ll want their pride back.'),
    ex: L(['raider|What did their hall look like inside?', 'Like a war camp with a roof on.'], ['trader|wry|Did you see their counting table?', 'Saw it. Didn\'t have time to count it.'],
      ['builder|Their walls were good stone, weren\'t they?', 'Better than ours in places. Don\'t tell the masons.'], ['glory|Did you read the stones in their yard?', 'Enough to know they think a lot of themselves.']),
    folk: L('They say the hall of {rival} looks nothing like yours.', 'Every guild builds its hall its own way, they say.'),
    keeper: L('Never been inside a guild hall but my own tavern. What\'s theirs like?')},
  {id: 'war_table', feat: ['iq-m5-276'], where: 'hall', w: .8,
    live: g => { const W = g.realm && g.realm.war; if (!W || ((g.rooms || {}).maproom || 0) < 4) return null; const t = g.clock || 0, S = Object.values(W.scouts || {}).find(s => !s.ready || t - s.seen < 1800); if (!W.band && !S) return null; return {k: W.band ? 'ride' : 'plan'}; },
    say: L('plan|The Steward\'s moved the pins on the war table three times today.', 'plan|tense|Their hall in little on the table. It looks smaller than it will be.', 'plan|wry|The captains have worn a groove round that table.',
      'ride|tense|The war table\'s still lit. The pins haven\'t moved since they rode.', 'ride|The Steward keeps tracing the road with his finger.'),
    ex: L(['plan|What are they planning in the War Room?', 'Somebody\'s hall. Don\'t ask whose.'], ['plan|wry|Can we look at the model?', 'Touch a pin and the Steward will have your hand.'],
      ['ride|Any word from the warband?', 'The table says they\'re on the road. That\'s all it says.']),
    house: L('Don\'t dust the war table. The Steward knows where every pin goes.', 'Candles for the War Room again. They\'re up all night with the map.')},
  /* the Guild's Annals (iq-m5-266): a new page written as the month ends, talked over for a few days */
  {id: 'annals', feat: ['iq-m5-266'], where: 'hall,town,camp', w: .8,
    live: g => { const P = ((g.realm && g.realm.annals) || {}).pages || [], p = P[P.length - 1]; if (!p || p.recon || day(g) - (p.to || 0) > 3) return null; const good = (p.lines || []).some(l => /fell|beaten off|rose to rank|slain at last/.test(l)), hurt = (p.lines || []).some(l => /gravely wounded|got away with/.test(l));
      return {k: hurt ? 'hard' : good ? 'proud' : 'quiet', month: p.title || 'last month'}; },
    say: L('proud|merry|There\'s a new page in the Annals. We come out of it rather well.', 'proud|They\'ve written up {month}. I read my bit twice.', 'proud|wry|Somebody wrote me in the Annals. I\'ve never looked so brave.',
      'hard|gloomy|The Annals have {month} down now. Not all of it reads easily.', 'hard|weary|I read the new page. I\'d rather have lived a quieter one.', 'hard|It\'s all in there, the bad with the good. That\'s fair.',
      'quiet|A quiet page this month. Nothing wrong with a quiet page.', 'quiet|wry|{month} in the Annals: mostly road. Accurate, at least.', 'Someone keeps the guild\'s story. Good. I forget half of it.'),
    ex: L(['proud|Have you read the new page of the Annals?', 'Twice. Don\'t tell anyone.'], ['proud|Who writes those, anyway?', 'Someone with a better memory than mine. And kinder.'],
      ['hard|Did you read what they wrote about {month}?', 'I did. They didn\'t make it sound worse than it was.'], ['hard|gloomy|Do we have to keep the hard pages?', 'We keep them. That\'s what they\'re for.'],
      ['quiet|Anything in the Annals this month?', 'The road, mostly. And the weather.']),
    folk: L('They say «G» keep a book of their own doings. A page a month.', 'Heard «G» write it all down. Even the bad parts.'),
    keeper: L('A guild that writes its story down means to be remembered.'),
    house: L('The new page of the Annals is on the reading desk, if anyone wants it.', 'Mind the ink on the Annals. The page is still drying.')},
  /* a hero let go from the guild by your hand (iq-m5-280, sim/dismiss.js; g.realm.letGo read only): talked over for a
     few days, by friends of theirs a little more sorrowfully; the Steward and the household too */
  {id: 'let_go', feat: ['iq-m5-280'], where: 'hall,town,camp', w: 1,
    live: (g, o) => { const L = (g.realm && g.realm.letGo) || [], e = L[L.length - 1]; if (!e || day(g) - (e.day || 0) > 5 || hero(g, e.name)) return null;
      const who = String(e.name).split(' ')[0], me = o && o.name; if (me && String(me).split(' ')[0] === who) return null;
      return {who, k: me && (e.sad || []).includes(me) ? 'friend' : 'plain'}; },
    say: L('friend|gloomy|{who}\'s gone. Just like that. I keep looking for them at table.', 'friend|weary|I helped {who} pack. Didn\'t know what to say.', 'friend|grieving|I\'ll miss {who}. More than I let on.',
      'friend|wry|{who} took my good whetstone with them. I hope it serves.', 'friend|I\'ll write to {who}. Somebody should.',
      'plain|So {who}\'s left the guild. The beds are a little quieter.', 'plain|wry|One less snorer in the barracks. I won\'t say who it was.', 'plain|{who} went with their pay in hand. That\'s fair dealing.',
      'plain|tense|First {who}. I wonder who\'s next.', 'Every guild loses hands. Doesn\'t mean I like it.', 'gloomy|The roll\'s one name shorter. It shows.'),
    ex: L(['friend|Did {who} say where they were going?', 'Home, I think. Or somewhere with fewer dungeons.'], ['friend|gloomy|Do you think {who} wanted to go?', 'I think {who} knew it was time. That\'s different.'],
      ['plain|Why was {who} let go?', 'Not ours to ask. They went with their pay and their name.'], ['plain|wry|Is {who}\'s bunk free now?', 'Ask the Steward. And wash the blankets first.'],
      ['tense|Are they letting more of us go?', 'Do your work and stop counting.'], ['Will {who} be all right?', 'Their pay and a good name go a long way.']),
    folk: L('Saw one of «G»\'s lot walk out with their pack. For good, they say.', 'Heard «G» let one of theirs go. Paid them fair, mind.'),
    keeper: L('One of yours came through with a pack and no badge. Gone their own way?'),
    house: L('I\'ve struck {who} from the roll. Their gear\'s back in the stash.', 'The bed\'s stripped. Someone new will want it soon enough.', 'gloomy|{who} shook my hand at the gate. Quiet without them.',
      'The Steward settled {who}\'s pay at the gate. All proper.', 'wry|The cook laid one place too many at supper. Habit.')},
  /* Charter presets (iq-m5-266): the Charter set at a stroke, talked about for a few days */
  {id: 'charter_preset', feat: ['iq-m5-266'], where: 'hall,town,camp', w: .7,
    live: g => { const A = (g.charter || {}).presetAt; if (!A || day(g) - (A.day || 0) > 3) return null; return {k: A.id}; },
    say: L('bold|merry|New orders: push on, hit the big one, no poking about in corners. Suits me.', 'bold|tense|Bold, the Charter says now. My knees say otherwise.',
      'careful|Careful and steady, now. I\'ll not argue with patching up first.', 'careful|wry|Hold the doorways, guard the healer, drink early. Somebody\'s been reading manuals.',
      'rich|Gold first, the Charter says. The Steward looks happier already.', 'rich|wry|We search everything now. Every shelf. Every coffin.',
      'rank|triumphant|Push for rank. About time somebody said it out loud.', 'rank|New orders: build, climb, take every job going.',
      'hands|The orders come straight from the top now. Hire, build, the lot.', 'hands|wry|The Steward\'s been told to keep his hands in his pockets. He\'s sulking.',
      'The Charter\'s changed. Same road, different pace.'),
    ex: L(['bold|Did you see the new Charter?', 'I did. We\'re going straight for the big ones.'], ['careful|Why the change to the Charter?', 'Someone wants us all home in one piece. Can\'t fault that.'],
      ['rich|Gold first? Since when?', 'Since this morning. Mind the coffers.'], ['rank|Push for rank, is it?', 'Rank, and everything that comes with it.'],
      ['hands|Who decides what we build now?', 'Not the Steward. Not any more.']),
    house: L('The Steward has rewritten the orders on the board. All of them at once.', 'New Charter on the wall. The Steward read it out twice.')},
  /* the lushness pass (iq-m5-195): the country by the month as people see it on the road */
  {id: 'country', feat: ['iq-m5-195'], where: 'camp,town', w: .9,
    live: g => { const s = seasonAt(day(g)); return s ? {season: s.season} : null; },
    say: L('spring|The hedgerows are coming into leaf.', 'spring|Lambs in every field we passed.', 'summer|Saw deer at the edge of the wood this morning.', 'summer|A heron stood in the shallows all the while we walked.',
      'autumn|Blackberries all along the hedges. Mind the thorns.', 'autumn|The mills are busy with the harvest in.', 'winter|weary|The hedges are bare. You can see for miles.', 'winter|Hares in the snow. Tracks everywhere.',
      'Drystone walls go on for ever out here.', 'There\'s a tower mill on every rise in this country.'),
    ex: L(['spring|Did you see the hares in that field?', 'Boxing. Spring does that to them.'],
      ['summer|What was that by the river?', 'A heron. Stood stock still till we were nearly on it.'],
      ['autumn|Who builds all these walls?', 'Somebody\'s great-grandfather, stone by stone.']),
    folk: L('port|Mind the wharf edge, the planks are slick.', 'The hedges want laying before the frost.')},
  /* the working country, water at the banks and the kit on their backs (iq-m5-224): the fen's peat and eel traps, the
     Reach's slag and old workings, the lap of water and the boats on their lines, packs and bedrolls on the road */
  {id: 'worked', feat: ['iq-m5-224'], where: 'town,camp', w: 1,
    live: (g, o = {}) => { const T = g.realm && g.realm.trip, P = placeById(o.place || (T && T.place)); const R = P && P.region;
      return R === 'gloamfen' ? {land: 'fen'} : R === 'cinder' ? {land: 'cinder'} : null; },
    say: L('fen|Peat stacked on every bank to dry. They burn nothing else out here.', 'fen|Count the eel traps along that dyke.', 'fen|tense|Keep to the withy fences. The ground between them lies.',
      'fen|weary|Peat smoke in everything. My shirt, my hair, the bread.', 'fen|They cut the bog like bread. Black, wet slices.',
      'cinder|gloomy|Slag tips as far as you can see.', 'cinder|tense|Old workings everywhere. Mind where you put your feet.', 'cinder|A headframe fallen in over its shaft. Nobody came back for it.',
      'cinder|weary|Grit in my teeth again.', 'cinder|wry|Spoil heaps and ash. They don\'t sell this country on its looks.'),
    ex: L(['fen|What are those wicker things by the water?', 'Eel traps. Set them at dusk, lift them at dawn.'],
      ['fen|Why stack the peat like that?', 'To dry it. Wet turf won\'t burn for anyone.'],
      ['cinder|tense|Is that a mine mouth in the hill?', 'An old adit. Nobody\'s worked it in years. I hope.'],
      ['cinder|Who tipped all this slag?', 'Generations of smelters. The hills are half spoil now.']),
    folk: L('fen|The turf\'s dry enough to bring in.', 'cinder|Don\'t let the children near the old shafts.')},
  {id: 'water', feat: ['iq-m5-224'], where: 'town', w: .8,
    live: (g, o = {}) => { const P = placeById(o.place); return P && (P.kind === 'port' || P.kind === 'stilt' || RIVERS.some(Rv => (Rv.landings || []).includes(P.node))) ? {} : null; },
    say: L('Hear the water at the bank? Better than any lullaby.', 'Boats nodding on their lines. Peaceful, that.', 'wry|The boats rock and my stomach rocks with them.',
      'I could sit and watch the water lap all day.', 'tense|Still water, and something moving under it.'),
    ex: L(['Do you think they ever sink, tied up like that?', 'Not if the knots are good. Look at them bob.'],
      ['What\'s that slapping noise?', 'Water under the wharf. It never stops.']),
    folk: L('Mind the boats, the lines are slack today.')},
  {id: 'kit', feat: ['iq-m5-224'], where: 'town,camp', w: .7,
    live: g => { const T = g.realm && g.realm.trip; return T ? {} : null; },
    say: L('Packs down. My shoulders thank you.', 'weary|That pack gets heavier every mile. I\'m sure of it.', 'Unroll the bedrolls before it gets dark.',
      'wry|Whose idea was the second pot? It rode on my back.', 'Bedroll, bread, a dry shirt. What more does anyone need?'),
    ex: L(['Can I put this pack down now?', 'You can. Don\'t lose the bedroll strap again.'],
      ['wry|Why is your pack twice the size of mine?', 'Because I carry the bread. Be kind to me.'])},
  /* road scenes by the way the Company travels, the coach (iq-m5-196) */
  {id: 'ride', feat: ['iq-m5-196'], where: 'town,camp', w: 1.2,
    live: g => { const T = g.realm && g.realm.trip, M = T && T.legs && T.legs.map(l => l.mode).filter(m => m === 'coach' || m === 'boat' || m === 'ship'); return M && M.length ? {mode: M[M.length - 1]} : null; },
    say: L('coach|weary|Every rut on that road went up my spine.', 'coach|wry|The coachman sang the whole way. Badly.', 'coach|Beats walking. Just about.', 'boat|The river\'s kinder on the feet than the road.',
      'boat|Slept most of the way on the riverboat.', 'ship|weary|My legs still think they\'re at sea.', 'ship|awed|The sea at dawn. I\'ll not forget that.'),
    ex: L(['coach|Did you sleep at all in that coach?', 'With my head on your shoulder. You didn\'t notice.'],
      ['boat|Riverboat again on the way back?', 'If the purse allows. My feet vote yes.'],
      ['ship|weary|How\'s your stomach?', 'Ask me when the ground stops moving.'])},
  /* on the water (iq-m5-256): what befell the Company on a riverboat, a ship or the quay, talked over for a day or two after */
  {id: 'afloat', feat: ['iq-m5-256'], where: 'town,camp,hall', w: 1.4,
    live: g => { const D = g.ev && g.ev.log, d = day(g) - 1, W = new Set(WATER_IDS); if (!D) return null; for (let i = D.length - 1; i >= 0; i--){ const q = D[i]; if (d - q.day > 2) break; if (W.has(q.id)) return {ev: q.id}; } return null; },
    say: L('pirates|tense|River pirates. On a riverboat. In broad day.', 'pirates|wry|I\'ve never seen a man jump back into a boat so fast.', 'pirates|The master still owes us a drink for that.',
      'overboard|weary|I can still taste the river.', 'overboard|That line went out just in time.', 'overboard|tense|I thought we\'d lost him under the hull.',
      'fogbank|You couldn\'t see your own hand in that fog.', 'fogbank|weary|Tied to a willow half the morning, waiting.', 'fogbank|awed|The river was so quiet in the fog. Like the world had stopped.',
      'passenger|That tale on the boat\'s been going round my head.', 'passenger|Funny who you meet on a riverboat.', 'passenger|I want to see the place that old one talked about.',
      'fishing|merry|Best fish I\'ve eaten all year. Caught it myself.', 'fishing|wry|Some of us caught supper. Some of us caught a boot.',
      'squall|weary|I\'m still wet from that squall. Somewhere.', 'squall|tense|When that spar swung round I thought we were done.', 'squall|The sea doesn\'t warn you. It just arrives.',
      'stowaway|I keep wondering where that boy will end up.', 'stowaway|wry|A stowaway with a stolen purse. Not his best idea.',
      'seabeast|awed|That eye. The size of a cartwheel, I swear it.', 'seabeast|Nobody believes us about the thing in the water.', 'seabeast|tense|I won\'t sleep on deck again. Not ever.',
      'harbourtoll|A duty on our own packs. The nerve of them.', 'harbourtoll|wry|Customs men. Toll men with a stamp.',
      'stranded|I hope that traveller got where she was going.', 'stranded|There\'s always room for one more. That\'s what I say.'),
    ex: L(['pirates|Did you see their faces when they came over the side?', 'Not for long. They went straight back over it.'], ['pirates|tense|Are the rivers always like that?', 'Only when the reeds are tall.'],
      ['overboard|Were you scared, in the water?', 'Too cold to be scared. Ask me now, though.'], ['fogbank|How did you know which way, in the fog?', 'You listen. The water tells you where the stones are.'],
      ['passenger|Do you believe that tale on the boat?', 'Half of it. The worse half.'], ['fishing|merry|Who caught the big one?', 'Who do you think?'],
      ['squall|weary|Is your stomach right yet?', 'Ask me when the ground stops moving.'], ['stowaway|Should we have paid for the boy?', 'We did. And I\'d do it again.'],
      ['seabeast|awed|What was it, do you think?', 'Something older than ships. Leave it at that.'], ['harbourtoll|Did we really pay that duty?', 'We paid. Don\'t remind me.'],
      ['stranded|Who was that we took aboard?', 'Someone who\'ll remember the guild kindly. That\'s enough.']),
    folk: L('pirates|They say pirates were on the river again.', 'squall|Bad weather out at sea this week.', 'seabeast|Sailors are talking about something seen off the coast.', 'harbourtoll|The customs men on the quay are worse than the weather.', 'fogbank|River fog\'s been thick of a morning.'),
    keeper: L('pirates|Keep your purse close on the river boats. There\'s talk of pirates.', 'harbourtoll|The duty on the quay went up again. Everyone\'s complaining.', 'seabeast|A sailor drank here last night swearing he saw a sea serpent.', 'squall|Ships came in battered from the squalls.'),
    house: L('pirates|The Company had pirates on the river, they say. Came home grinning about it.', 'seabeast|Word is the Company saw something in the sea. Cook doesn\'t believe it.', 'overboard|One of ours went into the river after a deckhand, I hear.')},
  /* raids: the raid scouted, squads called home, the raiders on the road, the raid after (iq-m5-197) */
  {id: 'raid_coming', feat: ['iq-m5-197'], where: 'hall,town,camp', w: 2.2,
    live: g => { const R = raids(g), P = R.plan; if (!P || P.mon || R.live) return null; const called = squads(g).filter(q => q.raidCall).map(sqName).filter(Boolean), road = P.road && (g.clock || 0) >= (P.road.leave || 0);
      return {by: P.name || 'raiders', cap: called[0] || null, road: !!road}; },
    say: L('tense|{by} have scouted the hall. They\'re coming.', 'tense|Raiders on the road from their own hall. A day or two out.', 'tense|Lock the vault slots. Every one.',
      'called|The Steward\'s called {cap}\'s squad home to guard the hall.', 'called|Good. Squads coming home. Not all of them, just enough.', 'road|tense|Somebody saw {by}\'s colours on the road this morning.',
      'tense|Sleep in your boots tonight.'),
    ex: L(['tense|Will the hall hold against {by}?', 'With the squads called home, it\'s a fair fight.'],
      ['called|Why only some of the squads?', 'Just enough to hold. The rest keep earning.'],
      ['road|tense|Where are they now?', 'On the road, camped by night. The map room has them marked.']),
    folk: L('Riders in {by}\'s colours came through. Making for your hall.', 'Saw armed folk on the road at dawn. Not traders.'),
    keeper: L('Some of {by} stopped here for ale. Hoods up.', 'There\'s talk of raiders on the road. Your hall, they say.'),
    house: L('tense|Barricades on the store doors before dark.', 'tense|The Steward wants every lamp lit tonight.', 'called|A squad\'s come in from the roads to stand guard.')},
  {id: 'raid_after', feat: ['iq-m5-197', 'iq-m5-437'], where: 'hall,town,camp', w: 1.6,
    live: g => { const R = raids(g), last = R.last; return last && !last.mon && (g.clock || 0) < (R.protectUntil || 0) ? {by: last.by || 'the raiders', won: !!last.won} : null; },
    say: L('won|triumphant|{by} won\'t try that again in a hurry.', 'won|The squads held the gate. Good lads.', 'lost|grieving|They got into the vault. I can\'t believe it.',
      'lost|tense|We\'ll get it back. Three days to do it.', 'Two days\' grace, then we\'re fair game again.', 'Has anyone watched the raid back? I want to see how it went.',
      'won|They didn\'t run till they were beaten. I\'ll give them that.', 'won|weary|I kept waiting for them to break. They took their time about it.', 'won|Leave the gate open and stand round it. They walked right into the middle.', 'lost|weary|They could see they were winning. Nobody runs from that.'),
    ex: L(['won|Did you see {by} run?', 'Back the way they came, carrying their own.'],
      ['lost|tense|What did {by} take?', 'Enough to hurt. Not enough to stop us.'],
      ['won|Why stand back from the gate like that?', 'So they come out of it with one of us on every side.'], ['won|weary|I thought they\'d turn tail sooner.', 'Would you have?']),
    folk: L('won|Heard the «G» hall saw off raiders. Good for them.', 'lost|They say raiders got into the «G» vault. Shocking.'),
    house: L('won|Sweep the yard. Raiders leave a mess even when they lose.', 'lost|grieving|Tidy what they broke. Quietly now.')},
  /* item sets: a piece found, a set's quest in the book, a set made whole (iq-m5-217, sim/sets.js; the dungeon's own word
     on a set piece, its power and a dry quest run is sim/settalk.js, laid into sim/talk.js) */
  {id: 'sets', feat: ['iq-m5-217'], where: 'hall,town,camp', w: 1,
    live: g => { const S = g.sets; if (!S || !S.got) return null; const d = day(g), nm = id => (SET_NAME[id] || 'the set').replace(/^The /, 'the ');
      for (const [id, Q] of Object.entries(S.q || {})) if (Q && Q.done != null && d - Q.done <= 6) return {set: nm(id), k: 'whole'};
      for (const [id, Q] of Object.entries(S.q || {})) if (Q && Q.open != null && Q.done == null) return {set: nm(id), site: siteName(SET_QUEST[id]) || 'its dungeon', k: 'quest'};
      const id = Object.keys(S.got).find(k => (S.got[k] || []).length); return id ? {set: nm(id), k: 'found'} : null; },
    say: L('found|That piece of {set} has the look of something with brothers.', 'found|Somebody once wore the whole of {set}. I\'d like to see it.', 'found|wry|I keep catching {set} in the corner of my eye. It\'s the trim.',
      'quest|The rest of {set} is in {site}, Osric says.', 'quest|tense|Back to {site} again, I expect. Until it gives up the rest.', 'quest|One more trip to {site} and it\'ll turn up. It has to.',
      'whole|triumphant|All of {set}, together again. Took us long enough.', 'whole|Put the whole of {set} on and you stand differently.', 'whole|merry|I said we\'d finish {set}. Nobody believed me.',
      'Matching kit used to be for show. Not this kind.', 'Salvage the second one. The smiths want the seal.'),
    ex: L(['found|Is that a piece of {set}?', 'It is. The rest is out there somewhere.'],
      ['found|What\'s so special about matching armour?', 'Wear enough of it and it starts to work together. You\'ll see.'],
      ['quest|Why do we keep going back to {site}?', 'The rest of {set} is down there. It turns up in the end.'],
      ['quest|tense|Nothing again. How many times now?', 'Doesn\'t matter. It comes. It always does in the end.'],
      ['whole|Does it feel different, the whole of {set}?', 'Like it was made for the four of us to wear together.'],
      ['whole|wry|Now what? Start another set?', 'Why not. There\'s more than one out there.']),
    folk: L('The «G» lot keep going back to the same old dungeon. Looking for something.', 'Saw one of the «G» in matched armour. Very fine.'),
    keeper: L('Old harness turns up now and then. Never the whole of it, mind.', 'If you\'re after matched pieces, they say the old dungeons hold them.'),
    house: L('The smiths have a seal on the bench again. Set work.', 'Polish the matched pieces separately. The Steward was particular about it.')},
  /* the five types of hero (iq-m5-302, the Armoury Plan's G6): a hero whose path brought a second type, and a set of it the
     guild holds that they can now wear whole for its power */
  {id: 'set_types', feat: ['iq-m5-302'], where: 'hall,town,camp', w: 1,
    live: g => { const got = (g.sets && g.sets.got) || {};
      for (const [n, h] of Object.entries(g.heroes || {})){ const p = pathOf(h); if (!p) continue; const T = typesOf(h); if (T.length < 2) continue;
        const id = Object.keys(got).find(k => (got[k] || []).length && ITEM_SETS[k] && ITEM_SETS[k].type === T[1]); if (id) return {who: n, path: PATH_NAME[p], set: ITEM_SETS[id].name.replace(/^The /, 'the '), type: HERO_TYPES[T[1]].name.toLowerCase()}; }
      return null; },
    say: L('{who} took the {path}\'s road, and now {set} fits.', 'wry|Since {who} went {path}, the smiths measure them twice.',
      'Every path opens something. For {who} it was {set}.', 'merry|{who} keeps trying on {set}. Says it suits a {path}.', 'A {path} wears the {type}\'s sets, Osric says.',
      'calm|It isn\'t the calling that wears a set. It\'s how you fight.', 'tense|If {who} wears {set} whole, we stand easier.'),
    ex: L(['Since when does {who} wear {set}?', 'Since the {path}\'s road. A second kind of kit.'],
      ['wry|Matching kit for a {path}?', 'Made for how you fight, not what you trained as.'],
      ['Does the path change what you can wear?', 'It adds to it. You keep what you had.'],
      ['merry|{who}, you look the part.', 'Feels like it was cut for me. Near enough.'],
      ['calm|Will {set} work for {who}, truly?', 'All of it, once the pieces are together.']),
    folk: L('One of the «G» changed their ways last season. Changed their armour too.', 'They say the «G» match their kit to how they fight now.'),
    keeper: L('Old sets were made for a way of fighting, not a trade.', 'A set fits whoever fights like its makers did.'),
    house: L('The Steward had the set pieces moved to another rack. By who can wear them, he said.', 'There\'s a list on the armoury door now: who wears which set.')},
  /* the chase for sets (iq-m5-303, the Armoury Plan's G7): a piece made at the forge for someone, armour refitted, a piece
     renewed, the Steward putting a whole set on a hero; the last few days' work from g.sets.log */
  {id: 'set_forge', feat: ['iq-m5-303'], where: 'hall,town,camp', w: 1,
    live: g => { const L = ((g.sets || {}).log) || [], d = day(g), e = L.filter(x => x && d - x.day <= 5).slice(-1)[0]; if (!e) return null;
      return {k: e.k, who: e.who || 'one of us', set: (SET_NAME[e.id] || 'the set').replace(/^The /, 'the '), piece: e.name || 'a piece'}; },
    say: L('made|The forge made {piece} from seals. For {who}.', 'made|merry|Four seals and a shard, and there\'s {piece}. Smiths are wizards.',
      'refit|They cut {piece} down for {who}. Fits like it was always theirs.', 'refit|wry|Same piece, new cut. The armourer swears it\'s no trick.',
      'renew|{piece} came back from the forge like new.', 'renew|calm|Old kit, made good again. {who} won\'t part with it now.',
      'plan|The Steward put the whole of {set} on {who}.', 'plan|triumphant|{who} in the whole of {set}. Look at that.',
      'plan|tense|If the whole of {set} works as they say, {who} is the one to watch.'),
    ex: L(['made|Who\'s {piece} for?', '{who}. The Steward picked it.'],
      ['refit|Can armour change its weight?', 'A good armourer can recut it. Costs a seal.'],
      ['renew|Isn\'t that the old {piece}?', 'Renewed. Made as good as anything found today.'],
      ['plan|Why the whole set, all at once?', 'Together they do what no one piece can.'],
      ['plan|merry|{who}, you clink when you walk now.', 'Matching kit. Get used to it.']),
    folk: L('The «G» smiths had a matched helm on the anvil, recut for someone else.', 'Saw one of the «G» in kit that all matched. Expensive, that.'),
    keeper: L('Recutting good armour is fine work. Not many do it right.', 'Old pieces made new again? That\'s a seal\'s worth of work.'),
    house: L('The forge has seals on the bench again. Set work, the smiths say.', 'The Steward had a whole set laid out on the table before he gave it over.')},
  /* the name is the look (iq-m5-304, the Armoury Plan's G8): a legendary with a name of its own, worn by one of the guild,
     and a piece that looks its name (rusted, plain, its house's device) */
  {id: 'named_piece', feat: ['iq-m5-304'], where: 'hall,town,camp', w: 1,
    live: g => { for (const n of Object.keys(g.heroes || {}).sort()){ const G = (g.heroes[n] || {}).gear || {}; for (const it of Object.values(G)) if (it && it.dn && it.name) return {who: n, piece: it.name, k: 'named'}; }
      for (const n of Object.keys(g.heroes || {}).sort()){ const G = (g.heroes[n] || {}).gear || {}; for (const it of Object.values(G)) if (it && it.rar === 'com' && /^(Rusted|Battered|Cracked|Old) /.test(it.name || '')) return {who: n, piece: it.name, k: 'shabby'}; }
      return null; },
    say: L('named|{who} calls it {piece} now. The name stuck.', 'named|merry|{piece}. Every good blade wants a name.', 'named|calm|Nobody else has a {piece}. Nobody ever will.',
      'named|wry|{who} talks to {piece} when nobody is listening.', 'shabby|{who}\'s {piece} has seen better years.', 'shabby|wry|That {piece} looks every bit as bad as it sounds.',
      'shabby|We\'ll find {who} something better than that {piece}.'),
    ex: L(['named|Where does a name like {piece} come from?', 'The old country. Somebody wore it first, I expect.'],
      ['named|Is there another {piece} anywhere?', 'No. One of its kind.'],
      ['shabby|Is that rust on {who}\'s {piece}?', 'It\'s holding. Just.'],
      ['shabby|wry|{who}, your {piece} is falling apart.', 'Then it\'ll fall apart on someone else first.']),
    folk: L('The «G» name their blades, like the old companies did.', 'Saw a «G» shield with their colours on the face.'),
    keeper: L('A piece with a name of its own fetches a story, not a price.', 'Rust like that wants a whetstone and an honest week.'),
    house: L('The armourer keeps a list of the named pieces now.', 'Somebody\'s scratched a name over a peg on the weapon rack.')},
  /* sets look the part (iq-m5-305, the Armoury Plan's G9): a hero seen in a whole set for the first time, and whoever is
     near has something to say */
  {id: 'set_whole', feat: ['iq-m5-305'], where: 'hall,town,camp', w: 1,
    live: g => { const L = ((g.sets || {}).log) || [], d = day(g), e = L.filter(x => x && x.k === 'whole' && d - x.day <= 6).slice(-1)[0]; return e ? {who: e.who || 'one of us', set: (SET_NAME[e.id] || 'the set').replace(/^The /, 'the ')} : null; },
    say: L('{who} in the whole of {set}. You can see it from across the yard.', 'triumphant|Look at {who}. The whole of {set}, at last.', 'calm|{who} stands differently in {set}.',
      'wry|{who} hasn\'t taken {set} off since. Sleeps in it, I think.', 'merry|Somebody find {who} a mirror.', 'tense|Whatever {set} does, {who} had better be right about it.'),
    ex: L(['Is that all of {set} on {who}?', 'Every piece. Took long enough.'],
      ['merry|{who}, you\'re shining.', 'It\'s the set. Mostly the set.'],
      ['calm|Does it feel any different?', 'Like it was made for me. It was, near enough.'],
      ['wry|Do we salute now?', 'Only on feast days.']),
    folk: L('One of the «G» wears a whole matched harness now. Old, by the look of it.', 'Saw a «G» hero in matched kit that shone.'),
    keeper: L('A whole set is a rare thing to see on one body these days.', 'Old harness like that was made to be worn together.'),
    house: L('The Steward had a new frame made for a portrait. The set\'s colours.', 'The washerwomen have learned the set\'s colours by now.')},
  /* the Armoury Plan's southern part (iq-m5-353, G10 to G18): a named piece, a masterwork, a unique of the south or a
     guild's taken arms worn by one of the guild; a beast's part brought home for the forge, or the Great Hunt worn together;
     an early set or a Rift's set piece found. The lines kept private: counts only in the notes */
  {id: 'renowned_piece', feat: ['iq-m5-353'], where: 'hall,town,camp', w: 1,
    live: g => { for (const n of Object.keys(g.heroes || {}).sort()){ const G = (g.heroes[n] || {}).gear || {}; for (const it of Object.values(G)){ if (!it) continue;
        if (it.arms) return {who: n, piece: it.name.replace(/^The /, 'the '), k: 'arms'}; if (it.named) return {who: n, piece: it.name.replace(/^The /, 'the '), k: 'named'};
        if (it.mw) return {who: n, piece: it.name.replace(/^The /, 'the '), k: 'mw'}; if (it.unique && SOUTH_UQ.has(it.unique)) return {who: n, piece: it.name.replace(/^The /, 'the '), k: 'unique'}; } }
      return null; },
    say: L('named|{who} carries {piece} like it was owed. Maybe it was.', 'named|merry|Every tavern from here to the coast knows the song about {piece}.', 'named|calm|{piece}. You don\'t sell a thing like that.',
      'mw|{who} keeps turning {piece} to the light. Good work is good work.', 'mw|wry|Whoever made {piece} would weep to see how {who} cleans it.', 'mw|calm|You can feel the maker\'s hand in {piece}.',
      'unique|{who}\'s {piece} has a mind of its own. Watch it in a fight.', 'unique|tense|Don\'t stand too near {who} when {piece} wakes up.', 'unique|merry|There\'s only one {piece}, and {who} has it.',
      'arms|{who} wears {piece}. Its old owners will want it back.', 'arms|wry|They\'ll come for {piece}. Let them come.', 'arms|tense|Keep {piece} where we can see it. They know where we live.'),
    ex: L(['named|Is that really {piece}?', 'The very one. Look at the wear on it.'], ['named|merry|Will they sing about you now?', 'They\'re singing about {piece}. I just carry it.'],
      ['mw|Who made {piece}?', 'Read the mark. Some still make things to last.'], ['mw|wry|Bit fine for you, isn\'t it?', 'Fine enough to wear, not too fine to use.'],
      ['unique|What does {piece} do, exactly?', 'Stand back next fight and see.'], ['unique|calm|Is it heavy?', 'Lighter than it ought to be.'],
      ['arms|They\'ll ride for {piece}, you know.', 'Then they\'ll know where to find it.'], ['arms|tense|Should we hide {piece}?', 'Hide it? It goes on the wall when it isn\'t on me.']),
    folk: L('One of the «G» carries a blade with a name everyone knows.', 'Saw the maker\'s own mark on a «G» shield. Not cheap, that.', 'They say the «G» took a great guild\'s own arms off its wall.'),
    keeper: L('A maker\'s mark is worth more than the steel it\'s struck on.', 'That piece has a name. Things with names find their way home, mostly.', 'I\'ve heard the song about that one.'),
    house: L('The armourer gave the named piece a rack of its own.', 'Someone polishes that masterwork every morning whether it needs it or not.', 'The gate wardens doubled the watch since the raid brought those arms home.')},
  {id: 'beast_forge', feat: ['iq-m5-353'], where: 'hall,camp,town', w: 1,
    live: g => { const S = g.sets || {}, P = S.parts || {}, k = Object.keys(P).find(q => P[q] > 0); if (k) return {k: 'part', beast: BEAST_PART_NAME[k] || 'the beast'};
      const L0 = (S.log || []).filter(x => x && x.k === 'craft' && day(g) - x.day <= 6).slice(-1)[0]; if (L0) return {k: 'made', who: L0.who || 'one of us', piece: (L0.name || 'the piece').replace(/^The /, 'the ')};
      let n = 0; for (const m of (((g.company || {}).members) || [])) for (const it of Object.values(((g.heroes || {})[m] || {}).gear || {})) if (it && it.beast) n++; return n >= 2 ? {k: 'hunt'} : null; },
    say: L('part|We brought home a piece of {beast}. The forge wants it.', 'part|calm|There\'s {beast}\'s hide on the forge bench. Strange to see it still.', 'part|wry|The smiths keep poking at what\'s left of {beast}.',
      'made|{who} wears {piece} now. Made from the beast that nearly had us.', 'made|triumphant|{piece}, from our own kill. That\'s a thing to wear.', 'made|calm|It still smells of the beast, {piece}.',
      'hunt|Between us we\'re wearing half the great beasts of the realm.', 'hunt|merry|Next great beast had better know what we\'re wearing.', 'hunt|tense|Wearing their prizes won\'t make the next one smaller.'),
    ex: L(['part|What can the forge make from {beast}?', 'Something it won\'t want to meet again.'], ['made|Does {piece} fit?', 'Like it was grown for me. In a way it was.'], ['hunt|Do the beasts know, do you think?', 'They know. Watch how they look at us.']),
    folk: L('The «G» bring their kills home in pieces and wear them.', 'A «G» hero in a beast\'s own hide walked through the market.'),
    keeper: L('Beast-work wants a steady hand at the forge.', 'I\'d pay a good price for a scale like that. They won\'t sell.'),
    house: L('The forge has a beast\'s part soaking in the quench tub. Nobody goes near it.', 'The smiths argued all night about how to cut the hide.')},
  {id: 'set_found', feat: ['iq-m5-353'], where: 'hall,town,camp', w: 1,
    live: g => { const S = g.sets || {}, got = S.got || {}; for (const [id, L0] of Object.entries(got)){ const T = ITEM_SETS[id]; if (!T || !L0 || !L0.length) continue;
        if (T.src === 'rift' || T.src === 'rifthard') return {k: 'rift', set: T.name.replace(/^The /, 'the ')}; if (T.rar === 'epi') return {k: 'early', set: T.name.replace(/^The /, 'the ')}; } return null; },
    say: L('early|We found a piece of {set}. More of it about, I\'d wager.', 'early|merry|{set}! Old kit, but good kit.', 'early|calm|Somebody wore {set} before us. Somebody good.',
      'rift|That came out of a Rift. {set}. It hums.', 'rift|tense|I don\'t trust anything that comes out of a Rift. Even {set}.', 'rift|wry|{set}. Looks like it was sewn by someone who\'d never seen cloth.'),
    ex: L(['early|Where\'s the rest of {set}?', 'Osric will have a tale about it. He always does.'], ['rift|Is {set} safe to wear?', 'Safer on us than in the Rift.']),
    folk: L('The «G» found old kit in the barrows, they say. Matched pieces.', 'They brought something out of a Rift that the priests won\'t look at.'),
    keeper: L('Matched old kit turns up in the barrows now and then. Rarely a whole set.', 'Whatever comes out of those Rifts, I don\'t buy it.'),
    house: L('The Steward keeps a list of the set pieces and the gaps in it.', 'A Rift piece sits in the stash and nobody wants to dust it.')},
  /* the history audit's gaps (iq-m5-216): the bell rung as raiders passed, the bridge washed out and mended, the
     ferryman fetched by his bell, Gull Rock's evening tide home, a piece fitted by a local craft, a wake's mark */
  // the story's work in between (iq-m5-328, sim/arcs.js storyBeat): while an act waits on its next dungeon, and a few days after each beat
  {id: 'story_salt', feat: ['iq-m5-328'], where: 'town,hall,camp', w: 2,
    live: g => { const B = storyBeat(g); return B && B.act === 'main2' ? {k: B.tag} : null; },
    say: L('quay|Blackhorn\'s man comes in on the evening tide, they say. We\'ll see.', 'quay|tense|A cask that sloshes like that isn\'t wine.', 'quay|weary|Half a day on a wet quay. The glamour of the trade.',
      'moonwater|grim|Moon-water, by the cask. Somebody\'s been busy.', 'moonwater|Poured into the sea. Let the fish have the dreams.', 'moonwater|tense|I can still smell it on my boots.',
      'courier|A rider with a sealed letter, up the coast road every week.', 'courier|tense|Keep an eye on the dunes. He knows the ground better than we do.',
      'ledger|Blackhorn kept accounts. Of course they did.', 'ledger|wry|Every cask and every coin. Somebody\'s going to be very unhappy.', 'ledger|tense|That ledger could sink a whole guild.'),
    ex: L(['quay|What are we looking for, exactly?', 'A man with a cask and a worried face. Blackhorn\'s.'], ['moonwater|What do they do with moon-water anyway?', 'Nothing good. Better it\'s in the sea.'],
      ['courier|Did we get the letter?', 'We know where he was going. That\'s near enough.'], ['ledger|What do we do with the ledger?', 'That\'s for the Steward. I\'d nail it to the wall myself.']),
    folk: L('quay|The harbour-reeve\'s had folk watching the quay all week.', 'ledger|They say Blackhorn\'s been caught with the cult\'s money.', 'moonwater|Strange casks out at the Brine Caves, my brother says.'),
    keeper: L('quay|Blackhorn\'s boats come in late and leave early. Make of that what you like.', 'ledger|tense|If that ledger names who I think it names, I never served them.')},
  {id: 'story_cinder', feat: ['iq-m5-328'], where: 'town,hall,camp', w: 2,
    live: g => { const B = storyBeat(g); return B && B.act === 'main3' ? {k: B.tag} : null; },
    say: L('warmwind|Hask talks like the mountain\'s alive.', 'warmwind|tense|You can feel it on your face at the shaft-head. Warm.', 'clinker|A crack no wider than a hand, breathing.',
      'clinker|tense|Hask\'s chalk mark, twenty years old. He knew.', 'assay|The assayer wouldn\'t keep the rock in his shop.', 'assay|grim|Warm in cold water. That\'s not right.',
      'slagsmoke|Smoke over the Slag Kings\' hall. Nobody\'s lit a fire there in two hundred years.', 'slagsmoke|tense|Smoke where there\'s no one to light it. I don\'t like that.', 'shafts|weary|Timber and clay, three shafts. My back.', 'shafts|It won\'t hold the wind. It\'ll let them sleep, though.',
      'slaggate|tense|Something behind that gate is hammering.', 'slaggate|grim|The iron was warm. Like the rock.'),
    ex: L(['warmwind|Do you believe him? Hask?', 'I believe the wind. It\'s warm, and it shouldn\'t be.'], ['assay|What did the assayer say?', 'Nothing he\'d put his name to.'],
      ['slagsmoke|Who\'s lighting fires in a dead hall?', 'Whoever it is, they\'re not dead.'], ['shafts|Will the clay hold?', 'A week, maybe. Long enough.']),
    folk: L('warmwind|The wind\'s up from the deep shafts again. Warm as breath.', 'slagsmoke|Smoke over the old hall, they say. Ashby\'s talking of nothing else.', 'shafts|The masters are stopping the old shafts. About time.'),
    keeper: L('warmwind|Old Hask\'s been saying it for twenty years. Nobody listened.', 'assay|tense|Don\'t bring that rock in here. I mean it.')},
  {id: 'story_fen', feat: ['iq-m5-328'], where: 'town,hall,camp', w: 2,
    live: g => { const B = storyBeat(g); return B && B.act === 'main4' ? {k: B.tag} : null; },
    say: L('cords|A whole court\'s history in knots. Who keeps records like that?', 'cords|gloomy|One black knot. Oswin\'s.', 'priory|The clerks went in with their books and never came out.',
      'priory|weary|Pulp, all of it. All but one roll.', 'causeway|awed|White stone under black water. It just goes on west.', 'causeway|tense|I don\'t like water I can\'t see the bottom of.',
      'knot|What would you do with the black knot?', 'knot|gloomy|It\'s our founder\'s knot. That\'s the trouble.'),
    ex: L(['cords|Can Teasel really read all that?', 'Slowly. And only once, she says.'], ['priory|What did the roll say?', 'Enough to find the causeway. Not enough to like it.'],
      ['causeway|Where does it go?', 'West. To someone who knows the truth, if Teasel\'s right.'], ['knot|Should we have cut it?', 'Ask me again when we\'ve seen the court.']),
    folk: L('cords|Old Teasel\'s unpicking the court\'s tally. First time in my life.', 'causeway|They\'re poling out to the drowned wood. Rather them than me.'),
    keeper: L('cords|Teasel won\'t say what the cords told her. Not to me.', 'priory|gloomy|The Priory took my grandfather\'s brother. Mind how you go.')},
  {id: 'story_frost', feat: ['iq-m5-328'], where: 'town,hall,camp', w: 2,
    live: g => { const B = storyBeat(g); return B && B.act === 'main5' ? {k: B.tag} : null; },
    say: L('skald|A southern lord with a black blade, the song said. That\'s Oswin.', 'skald|gloomy|He came down without it. The song didn\'t say why.', 'passway|weary|Snow again. We sit, we wait.',
      'passway|Past Wolfsgate, along the ridge, to a door in the ice.', 'wolfsgate|tense|Whatever holds Wolfsgate holds the pass.', 'wolfsgate|Ash on the snow beyond the fort. Grey as old bone.',
      'ridge|awed|Oswin\'s quill, cut in the stone. Two hundred years.', 'ridge|tense|Ash in a clear sky. The gate\'s breathing again.'),
    ex: L(['skald|Did you understand the song?', 'Enough. He went up, and he came back different.'], ['passway|How long will the snow hold us?', 'As long as the wardens say. They\'ve buried folk who didn\'t listen.'],
      ['wolfsgate|Is the pass ours now?', 'For now. Keep a fire lit up there.'], ['ridge|He meant someone to follow, didn\'t he?', 'He meant us, I think.']),
    folk: L('skald|The skald sang the old Oswin song in the long hall last night.', 'passway|No one goes up past Wolfsgate in this weather. No one sane.'),
    keeper: L('passway|Sit by the fire. The wardens will tell you when the pass is fit.', 'ridge|tense|Ash on the high snow again. My father saw that once.')},
  // the Cult's fires seen near a town, a day before its raid (iq-m5-327, sim/cultwarn.js)
  {id: 'cult_fires', feat: ['iq-m5-327'], where: 'town,hall,camp', w: 2,
    live: g => { const W = g.realm && g.realm.cult && g.realm.cult.warn; return W && W.day >= Math.floor((g.clock || 0)/DAY) + 1 ? {town: placeName(W.place) || 'the town'} : null; },
    say: L('tense|Fires in the hills near {town}. The Cult again.', 'tense|They light fires so we know they\'re coming. Bold of them.', 'grim|{town} tomorrow night, if the fires are anything to go by.',
      'tense|Someone should be in {town} when the Cult comes down off those hills.', 'weary|Fires on the hills, and every door in {town} barred by now.'),
    ex: L(['tense|You saw the fires near {town}?', 'From the road. They\'ll come down tomorrow night.'], ['Can {town} hold?', 'With help. Without it, I wouldn\'t want to live there.'],
      ['grim|Why warn anyone at all?', 'They want the town afraid first. It\'s half the raid.']),
    folk: L('tense|Fires in the hills near {town}. My sister lives there.', 'They say the Cult means {town} next. Gods keep them.'),
    keeper: L('tense|Fires near {town} last night. I\'ve bolted my door, and I\'m miles off.', 'grim|Word from {town}: Cult fires on the hills. Folk keep off the road.')},
  // the Ashen Cult's last raid, coming and done (iq-m5-395, sim/cult.js LAST_RAID)
  {id: 'cult_lastraid', feat: ['iq-m5-395'], where: 'hall,town,camp', w: 3,
    live: g => { const P = g.realm && g.realm.raids && g.realm.raids.plan; return P && P.cult && P.last ? {} : null; },
    say: L('tense|Every torch the Cult has left is on that ridge.', 'gloomy|This is the last of them. They know it too.', 'tense|Nothing to lose makes a man dangerous. Mind that tomorrow.',
      'gloomy|They mean to end it at our gate, one way or the other.', 'weary|One more night. Then it\'s done.'),
    ex: L(['tense|How many up there?', 'More than we\'ve got. Doesn\'t matter. They\'re finished either way.'], ['gloomy|Will the squads be back?', 'The Steward\'s sent for who he needs.']),
    folk: L('tense|They say the Cult is coming for the guild hall. All of it.', 'gloomy|Last throw of the dice, my father says.'),
    keeper: L('tense|The Cult\'s marching on the guild\'s hall. I\'d not be on that road tonight.')},
  {id: 'cult_broken', feat: ['iq-m5-395'], where: 'hall,town,camp', w: 2,
    live: g => { const C = g.realm && g.realm.cult; return C && C.broken != null && Math.floor((g.clock || 0)/DAY) - C.broken < 14 ? {} : null; },
    say: L('triumphant|No more fires on the hills.', 'Strange, the roads without the Cult on them.', 'wry|I almost miss the ash. Almost.', 'triumphant|Broken. Gone. Good.'),
    ex: L(['triumphant|Is it really over?', 'Their fires are out. That\'s as over as it gets.']),
    folk: L('merry|The Cult is gone, they say! The guild broke them.', 'Children can play on the hill road again.'),
    keeper: L('merry|First week in years I\'ve not barred the shutters for the Cult.')},
  // a squad that took up an urgent notice on purpose (iq-m5-327, sim/squads.js urgentFor)
  {id: 'squad_urgent', feat: ['iq-m5-327'], where: 'hall,town,camp', w: 1.5,
    live: g => { const q = ((g.squads && g.squads.list) || []).find(z => z.trip && z.trip.urgent); const s = q && siteById(q.trip.site); return q && s ? {squad: q.name, site: s.name} : null; },
    say: L('{squad} took the urgent notice. Good for them.', 'proud|{squad} rode for {site} the day the notice went up.', 'Half again the gold, if {squad} can be quick about it.',
      'tense|An urgent notice. I hope {squad} looked before they leapt.', 'wry|{squad} got to the board before we did.'),
    ex: L(['Who took the urgent notice?', '{squad}. They\'re on the road to {site} now.'], ['Will they make it in time?', 'If they don\'t dawdle. The Steward reckoned they would.'],
      ['proud|Is that one of ours on the urgent notice?', 'It is. {squad}, off to {site}.']),
    house: L('{squad} left before breakfast. An urgent notice, the clerk said.', 'The clerk struck the urgent notice off. {squad} took it.'),
    folk: L('One of the «G»\'s squads took the urgent notice, they said.', 'Saw {squad} ride out. Something urgent at {site}.')},
  {id: 'bell_rung', feat: ['iq-m5-216'], where: 'town,hall,camp', w: 2,
    live: g => { const B = (g.realm && g.realm.bells) || [], t = g.clock || 0, b = B.filter(x => t >= x.at && t - x.at <= 48*HOUR).slice(-1)[0]; return b ? {town: placeName(b.place) || 'the town', by: b.name || 'raiders'} : null; },
    say: L('tense|They rang the bell in {town}. Riders on the road to the hall.', 'tense|{by}, they said. Riding for our gate.', 'A bell that carries news. Good folk in {town}.',
      'tense|If the bell rang in {town}, they\'re half a day out at most.', 'weary|Bells and riders. No rest this week.'),
    ex: L(['tense|Did you hear about the bell in {town}?', 'I did. The hall will be ready for them.'],
      ['Who rang it, the watch?', 'The watch in {town}. They saw {by}\'s colours go by.'],
      ['tense|Will the bell make any difference?', 'It tells us when. That\'s worth something.']),
    folk: L('tense|The bell rang for riders on the hall road.', 'Riders went by in a hurry. The watch rang the bell.'),
    keeper: L('tense|Our bell rang when those riders passed. Making for your hall, I\'d say.', 'The watch rang the bell for a band of riders. Yours, were they?')},
  {id: 'bridge_wash', feat: ['iq-m5-216'], where: 'town,camp', w: 1.4,
    live: g => { const W = (g.realm && g.realm.washouts) || [], d = day(g), w = W.filter(x => d - x.day < 7 || (x.seen != null && d - x.seen <= 4)).slice(-1)[0];
      return w ? {near: w.near || 'the road', k: d - w.day < 7 ? 'mending' : 'mended'} : null; },
    say: L('mending|weary|Still the ford by {near}. My boots won\'t dry.', 'mending|They\'re mending that bridge by {near}. A week, they say.', 'mending|Carpenters out on the river by {near}.',
      'mended|New bridge by {near}. Fresh timber all the way over.', 'mended|Dry feet by {near} again.', 'mended|They built that bridge back quicker than I thought.'),
    ex: L(['mending|weary|The ford again?', 'Until they finish the bridge by {near}.'], ['mending|Will the bridge be done soon?', 'A week, the carpenters said. Maybe less.'],
      ['mended|Did you see the new bridge by {near}?', 'Walked over it. Smells of pine.'], ['mended|Sounder than the old one, that bridge.', 'It\'d have to be.']),
    folk: L('mending|The flood took the bridge by {near}.', 'mended|They\'ve the bridge by {near} up again.'),
    keeper: L('mending|Mind the road by {near}. The bridge is down and the ford\'s no joke.', 'mended|The bridge by {near} is open again. Saves an hour.')},
  {id: 'ferry_bell', feat: ['iq-m5-216'], where: 'town,camp', w: 1.2,
    live: g => { const T = g.realm && g.realm.trip, e = T && (T.events || []).filter(x => x.id === 'ferryman' && x.done).slice(-1)[0]; return e ? {ferry: (e.ferry && e.ferry.name) || 'the ferry'} : null; },
    say: L('One pull of the bell and the ferryman came over. Easy as that.', 'I liked the ferryman\'s hut. Smoke from the chimney and all.', 'wry|Who rang the ferry bell so hard? I\'m still deaf.',
      'The river was broad at {ferry}. Glad of the boat.'),
    ex: L(['Did you pay the ferryman?', 'Fair fare, too. He earned it with that pole.'], ['How long did he take to come over?', 'Long enough to wonder if he heard the bell.'],
      ['Is the ferry quicker than the road round?', 'By half a day at {ferry}.'])},
  {id: 'gull_back', feat: ['iq-m5-216'], where: 'town', w: 1.4,
    live: g => { const G = g.realm && g.realm.gull, f = G && G.finds && G.finds[G.finds.length - 1]; return f && f.day === day(g) ? {k: f.k === 'cave' && !f.won ? 'cave' : f.rough ? 'rough' : 'calm'} : null; },
    say: L('calm|Solid ground. I\'ll never take it for granted.', 'calm|The tide brought us home kindly.', 'rough|weary|That crossing back was worse than the one out.', 'cave|gloomy|We should have left that cave alone.',
      'The skipper hummed the whole way home.'),
    ex: L(['How are your sea legs?', 'Still on the boat, I think.'], ['calm|Would you sail out to Gull Rock again?', 'On a day like this, gladly.'], ['rough|weary|Never again?', 'Until the next time.'])},
  {id: 'fitted', feat: ['iq-m5-216'], where: 'town', w: 1,
    live: (g, o) => { const h = o && o.name && hero(g, o.name), d = day(g); if (!h) return null; const it = Object.values(h.gear || {}).find(x => x && x.fit && x.fit.day === d); return it ? {place: placeName(it.fit.place) || 'here'} : null; },
    say: L('Feel this. They did a proper job on it.', 'It sits better already.', 'The fitters in {place} know their trade.', 'I\'ll think kindly of {place} when it\'s cold below.'),
    ex: L(['Worth the coin, that fitting?', 'Ask me when we\'re knee deep in a flooded passage.'], ['Did they fit your piece or mine?', 'Mine. Yours can wait its turn.'])},
  {id: 'wake_mark', feat: ['iq-m5-216'], where: 'town', w: 1,
    live: (g, o) => { const h = o && o.name && hero(g, o.name), W = h && h.scrip && h.scrip.wakes, w = W && W[W.length - 1]; return w && w.day === day(g) ? {place: placeName(w.place) || 'the village', saint: w.saint || 'the saint'} : null; },
    say: L('Another mark on my scrip. A wake counts for something.', 'I walked behind {saint} today. It felt right.', 'Small shrines are holy too.', 'The priest at {place} marked my scrip.'),
    ex: L(['Is that a new mark on your scrip?', 'From the wake at {place}. Not a station, but it counts for me.'], ['Did you follow the procession?', 'All the way round the green.'])},
];
/* ---------------------------------------------------------------- reunions (iq-m5-202, the user by the parent session):
   a hero back from mending, a lent day with another guild, a squad home to the Quarter, a member back in their seat as the
   stand-in steps down, the Company home after a long trip or an epic (sim/backs.js). Two sides: the welcome ('them': glad,
   teasing, worried when they come back hurt or worn, sober when it went badly) and the returner's own words ('me'); then
   the others' news of what happened while they were away, from what the save holds (reunionExchange) */
const BACK_TONE = (g, b, n) => b.won === false ? 'sober' : (hurtNow(g, n) || stressOf(hero(g, n)) >= .5 || b.hurt) ? 'worry' : 'glad';
function reunionLive(g, o){ const here = [o && o.name].concat((o && o.mates) || []).filter(Boolean);
  for (const b of freshBacks(g)){ const back = b.names.filter(n => here.includes(n)); if (!back.length) continue;
    const me = back.includes(o.name), who = me ? o.name : back[0], rest = here.filter(n => !b.names.includes(n));
    if (!me && !rest.length) continue;      // (only those who came back there: they talk among themselves of being home, as 'me')
    return {side: me ? 'me' : 'them', who, from: b.from, tone: BACK_TONE(g, b, who), stand: b.standin || null, guild: b.guild || null, squad: b.squad || null, rec: b}; }
  return null; }
const REUNION = {id: 'reunion', feat: ['iq-m5-202'], where: 'hall,town,camp', w: 3,
  live: (g, o) => reunionLive(g, o),
  say: L('them|glad|There\'s {who}. About time.', 'them|glad|Look who\'s back.', 'them|wry|{who}! We\'d started dividing your things.', 'them|worry|tense|{who}\'s back, but look at them. Go easy.',
    'them|sober|{who}\'s home. Let them be a while.', 'them|mend|glad|{who}\'s mended. Good to see them on their feet.', 'them|loan|{who}\'s back from the day with {guild}.', 'them|squad|{who}\'s lot are home. Kettle on.',
    'them|epic|awed|They\'re back from the long road. Look at their boots.', 'them|trip|glad|Home. The hall\'s missed the noise.',
    'me|glad|Home. I could kiss the floor.', 'me|mend|Good as new. Nearly.', 'me|mend|wry|The healers wouldn\'t let me leave till I ate their soup.', 'me|loan|Other guilds do things very differently.', 'me|loan|sober|weary|That day with {guild} went badly. I\'d rather not.',
    'me|squad|weary|My own bed tonight. Finally.', 'me|squad|sober|We came back short. Don\'t ask yet.', 'me|standin|Back in my own seat. It feels right.', 'me|trip|weary|I\'d forgotten how good the hall smells.', 'me|epic|awed|I\'ll be telling this one for years.', 'me|worry|weary|I\'m back. Don\'t fuss. Well, fuss a little.'),
  ex: L(['them|glad|There you are! How did it go?', 'Long. But I\'m back, and that\'s the main thing.'], ['them|wry|We were about to give your bunk away.', 'Try it. See what happens.'],
    ['them|worry|tense|You look done in. Sit down.', 'I will. Just for a bit. It was a hard one.'], ['them|sober|Was it bad out there?', 'Bad enough. I\'ll tell you later. Not now.'],
    ['them|mend|Are you mended? Truly mended?', 'The healers say so. My ribs disagree.'], ['them|loan|What are {guild} like, then?', 'Loud. Good fighters. Worse cooks than ours.'],
    ['them|loan|sober|How did it go with {guild}?', 'Badly. We were beaten back. I\'m all right.'], ['them|squad|Your squad\'s back. Everyone whole?', 'Everyone whole. Tired, but whole.'],
    ['them|squad|sober|Rough run?', 'We came back with less than we went out with. The purse too.'], ['them|standin|Your seat\'s been kept warm for you.', 'So I hear. I\'ll thank them later.'],
    ['them|epic|awed|What was it like, out there?', 'Cold, dark and long. And I\'d go again.'], ['them|trip|You\'ve been gone an age.', 'Felt longer from the road, believe me.'],
    ['me|glad|I\'m back. What did I miss?', 'Less than you think. More than you\'d like.'], ['me|mend|Back on my feet. Anything need hitting?', 'Sit down first. Then we\'ll talk about hitting.'],
    ['me|loan|They pay well, {guild}. They don\'t sleep much.', 'Then sleep here. We do sleep, mostly.'], ['me|squad|weary|Is there anything hot to eat?', 'There\'s stew. There\'s always stew.'],
    ['me|epic|awed|We actually did it. The long road.', 'You did. Now sit and tell it slowly.'], ['me|trip|weary|Is my bed still where I left it?', 'Somebody\'s cat\'s in it. Fight it for it.'],
    ['me|worry|weary|Don\'t look at me like that. I\'m fine.', 'You\'re not. But you\'re home, so you will be.']),
  house: L('trip|The Company\'s home! Get the fires up.', 'squad|A squad\'s back from the roads. Hot water, quick.', 'epic|They\'re back from the long road. Find clean blankets.', 'mend|One of them\'s home from the healers. Make up their bed.')};
/* the others' news of what happened while the returner was away: [text], from the save (never a count) */
const NEWS = {newcomer: ['{new} joined while you were away.', 'You\'ve not met {new} yet. They joined while you were gone.'], cleared: ['We cleared {site} while you were gone.', 'You missed {site}. We took it.'],
  hurt: ['{mate} took a knock while you were away. Mending.', 'Go and see {mate}. They got hurt.'], raid: ['Raiders came at the hall while you were gone.', 'We had raiders at the hall. You missed it.'],
  quiet: ['Not much happened. It was quiet without you.', 'Nothing much. The cook tried a new stew.']};
export function backNews(g, b, here, r){ const R = r || Math.random, sinceDay = Math.floor((b.since != null ? b.since : b.t - BACK_DAY*2) / DAY) + 1, out = [], pk = a => a[Math.floor(R()*a.length)];
  const nw = Object.keys(g.heroes || {}).find(n => !b.names.includes(n) && hero(g, n).joined != null && hero(g, n).joined > (b.since || 0) && !(hero(g, n).hired < sinceDay) /* (somebody of the guild's already is no news) */ && (members(g).includes(n) || (here || []).includes(n))); if (nw) out.push(pk(NEWS.newcomer).replace('{new}', nw));
  const S = (g.realm && g.realm.sites) || {}, cl = Object.keys(S).find(id => S[id] && S[id].cleared != null && S[id].cleared >= sinceDay && liveSite(id)); if (cl && siteName(cl)) out.push(pk(NEWS.cleared).replace('{site}', siteName(cl)));
  const hm = (here || []).find(n => !b.names.includes(n) && hurtNow(g, n)) || members(g).find(n => !b.names.includes(n) && hurtNow(g, n)); if (hm) out.push(pk(NEWS.hurt).replace('{mate}', hm));
  const RL = raids(g).last; if (RL && RL.day >= sinceDay) out.push(pk(NEWS.raid));
  if (!out.length) out.push(pk(NEWS.quiet)); return out; }
const BACK_DAY = 1800;
/* a reunion as the views ask (heroExchange): {text, by, reply: {name, text}, more: [{name, text}], mood} or null.
   'them': the speaker welcomes, the returner answers, another (or the speaker) gives the news; 'me': the returner opens,
   a friend answers and gives the news */
export function reunionExchange(g, name, o, r, seen){ const R = r || Math.random, v = TOPIC_FORCE.on ? (TOPIC_FORCE.on.reunion ? Object.assign({}, TOPIC_FORCE.on.reunion) : null) : reunionLive(g, Object.assign({}, o, {name})); if (!v) return null;
  const grave = friendHurt(g, Object.assign({}, o, {name})), ls = linesOf(REUNION, 'ex', v, {grave}).filter(x => !(seen && (seen(x.text) || seen(x.reply))) && [x.text, x.reply].every(t => isTrue(g, {where: o && o.where || 'hall'})(t, 'reunion', v.rec && v.rec.names))); if (!ls.length) return null;
  const l = ls[Math.floor(R()*ls.length)], here = ((o && o.mates) || []).filter(n => n !== name), others = here.filter(n => !v.rec.names.includes(n));
  const replyBy = v.side === 'them' ? v.who : (others[Math.floor(R()*others.length)] || null); if (!replyBy || replyBy === name) return null;
  const teller = v.side === 'them' ? (others.find(n => n !== name) || name) : replyBy, news = backNews(g, v.rec, [name].concat(here), R).filter(t => !(seen && seen(t))).slice(0, 1);
  return {text: l.text, by: name, mood: l.mood, fam: 'reunion', topic: 'reunion', reply: {name: replyBy, text: l.reply}, more: news.map(t => ({name: teller, text: t}))}; }
export const REUNION_TOPIC = REUNION; TOPICS.push(REUNION);
/* the Party Finder (iq-m5-211): one of the Company, or a hand from the hall, setting out to run another guild's dungeon (the
   farewell), out with them, a stand-in in their seat, on the way back; a hero on the queue waiting for word. Read from the
   save (g.realm.loans of kind finder, g.realm.finder.queue); the one away is never named, as they cannot hear it. The
   welcome home is the reunion's ('loan', sim/backs.js) and catching up inside a dungeon the run's rejoin (run.rejoined) */
const FINDER_T = {id: 'finder', feat: ['iq-m5-229'], where: 'hall,town,camp', w: 2,
  live: (g, o) => { const R = g.realm || {}, runs = (R.loans || []).filter(L => L.kind === 'finder'), M = members(g), T = R.trip || {};
    const L = runs.find(x => M.includes(x.name) && x.name !== (o && o.name)) || runs.find(x => x.name !== (o && o.name));
    if (L){ const st = L.comp && (T.stand || {})[L.name], k = L.phase === 'back' ? 'soon' : L.phase === 'out' && (g.clock || 0) - L.start < 6*HOUR ? 'leaving' : 'away';
      return Object.assign({k, guild: L.guild, ours: L.comp ? 'company' : 'hall'}, st && st !== (o && o.name) ? {s: 'stand', stand: st} : st ? {s: 'standing'} : {}); }
    const Q = ((R.finder || {}).queue || []).map(e => e.name); if (o && o.name && Q.includes(o.name)) return {k: 'queued'};
    return null; },
  say: L('leaving|They\'ve set off to run a dungeon with {guild}. Seems odd without them.', 'leaving|wry|Lent out to {guild}. They\'d better bring something back.', 'leaving|tense|I hope {guild} know what they\'ve got.',
    'away|Wonder how the run with {guild} is going.', 'away|wry|If {guild} send ours back with a scratch, they\'ll hear about it.', 'away|Quiet without them. Can\'t say I like it.', 'away|tense|No word from {guild} yet.',
    'company|away|One short. We\'ll manage.', 'stand|{stand}\'s doing well in that seat.', 'stand|wry|{stand} keeps looking at the door, waiting to hand the seat back.', 'standing|I\'m only keeping the seat warm. It\'s not mine.',
    'standing|wry|Don\'t get used to me. I\'m off home when they\'re back.', 'soon|They\'re on the road back from {guild}\'s run. Not long now.', 'soon|Back by tomorrow, they reckon.',
    'queued|If some guild wants a hand, I\'m free.', 'queued|The Steward says another guild might ask for me.', 'queued|wry|Waiting on word from the wall. Someone will want a hand.', 'queued|I wouldn\'t mind seeing how another guild works a dungeon.'),
  ex: L(['leaving|Did they say goodbye?', 'At the gate. Told us not to eat their share of the bread.'], ['leaving|tense|Do you trust {guild}?', 'Enough for one run. We\'ll see after.'],
    ['away|How long do these runs take?', 'Long as the dungeon wants. A day or two, with the roads.'], ['away|wry|Think {guild} will split it fair?', 'They\'d better. We know where they live.'],
    ['stand|Is {stand} staying on after?', 'Only till ours is back. Then home.'], ['standing|How long are you with us?', 'Till the one whose seat this is gets back.'],
    ['soon|Any word?', 'On the road back. They\'ll have a story.'], ['queued|Would you go, if a guild asked?', 'In a heartbeat. New faces, new halls.'], ['queued|wry|Bored at the hall?', 'Bored enough to run someone else\'s dungeon.'])};
TOPICS.push(FINDER_T);
export const NEWS_LINES = NEWS;

/* the place ideas of the third batch (sim/pursuits.js), whose doings a friend talks about */
export const PURSUIT_IDS = new Set(['threads', 'beggarking', 'gullrock', 'freetrade', 'cutters', 'furnacenight', 'icefish', 'holmgang', 'knotcords', 'lowwater', 'militia', 'millwheel', 'hedgelay', 'drovers',
  'thatchbee', 'herbround', 'burnerstale', 'cairns', 'passlog', 'lasthearth', 'moontide', 'eggs', 'mummers', 'beastshow', 'signon', 'fartales', 'sortie', 'housedrill', 'firstyear', 'challenge', 'localfit',
  'seatcourt', 'patronask', 'loafmass', 'roadfeast', 'holdnight', 'seathunt']);

/* ---------------------------------------------------------------- leaving and arriving together (iq-m5-194) */
export const LEAVE_SAY = {
  gather: ['Everyone to the gate.', 'Packs on. We\'re off.', 'Come on, the gate. Leave that.', 'Finish your drink. We\'re going.', 'Time to go. Gather up.', 'Wake up the slow ones.'],
  wait: ['Who are we waiting for?', 'Still one missing.', 'Come on, come on.', 'There they are.', 'Is that everyone?'],
  go: ['Right. Out we go.', 'Single file. Off we go.', 'All here? Then let\'s go.', 'Mind the gate.', 'Keep together on the road.'],
  hurt: ['Lean on me. Slowly.', 'Easy. We\'ll go at your pace.', 'I\'ve got your arm. Step.', 'Take your time. Nobody\'s leaving you.'],
  arrive: ['Here at last.', 'Made it. Boots off soon.', 'Home. Or near enough.', 'Somebody find the inn.', 'Right, off you go, all of you.'],
  rival: ['Move out.', 'On me, all of you.', 'Let\'s go before it rains.', 'Out the gate. Keep up.'],
  letgo: ['Well. That\'s me, then.', 'Look after each other.', 'Mind how you go, all of you.', 'I\'ll not forget this place.', 'No long faces. I\'m only leaving.'],
  // striking the camp before the road (iq-m5-285): said as they start to pack, by someone awake
  strike: ['Up, all of you. Roll them tight.', 'Someone see to the fire.', 'Pack it up. We\'re moving.', 'Bedrolls first, then the pot.', 'Leave the stumps. Take everything else.', 'Douse it properly this time.']
};
/* a leaving line for a walker, in their voice where they are a hero (view/leave.js calls it through its map's say) */
export function leaveLine(kind, r){ const R = r || Math.random, L0 = LEAVE_SAY[kind] || LEAVE_SAY.go; return L0[Math.floor(R()*L0.length)]; }

/* ---------------------------------------------------------------- reading the bank */
const LIGHT = new Set(['merry', 'lively', 'triumphant', 'wry']);
/* how often the views reach for the bank: its weight in a hero's line, the share of exchanges, townsfolk, keepers, the household */
export const TALKBANK_TUNE = {chat: 2.4, ex: .38, folk: .3, keeper: .55, house: .3, reunion: .7};
const MOODS = new Set(['lively', 'merry', 'wry', 'tense', 'weary', 'gloomy', 'awed', 'grieving', 'triumphant']);
/* a line's parts: its keys before the text ('request|tense|...'): moods, and the sub-key the live slots must carry */
/* moods written in the bank that the engine does not know, read as the nearest it does (the user, 17 Nov: "A"), unless the
   word is one of the situation's own keys (the Annals' 'proud' month) */
export const MOOD_ALIAS = {grim: 'tense', eager: 'lively', proud: 'triumphant', hopeful: 'lively', calm: ''};      /* (calm: no mood of its own, a plain line) */
export const KEYS_OK = new Set(['open', 'called', 'road', 'won', 'lost', 'port']);
export const keysOf = T => T ? (T._k || (T._k = new Set((SAMPLES[T.id] || []).flatMap(v => Object.values(v || {})).map(String)))) : new Set();
export function parseLine(s, T){ const P = String(s).split('|'), text = P.pop(); let mood = null; const keys = [];
  for (const p of P){ if (MOODS.has(p)) mood = p; else if (p in MOOD_ALIAS && !keysOf(T).has(p)) mood = mood || MOOD_ALIAS[p] || null; else keys.push(p); } return {text, mood, keys}; }
/* does a line's sub-key fit the situation as it is (the slots' k, wrong, mode, season, or a slot that is set) */
const fits = (keys, v) => keys.every(k => (k === 'open' ? v.wrong === null : k === 'called' ? !!v.cap : k === 'road' ? !!v.road : k === 'won' ? v.won === true : k === 'lost' ? v.won === false : k === 'port' ? !!v.port :
  Object.values(v).includes(k)));
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k, at) => v[k] != null && v[k] !== false && v[k] !== true ? k === 'squad' && /[a-z,] $/.test(t.slice(0, at)) ? mid(v[k]) : String(v[k]) : m);      /* (a squad called The something keeps its capital only where a sentence starts, 433) */
/* a test hook for the policing: situations forced on with their slots ({id: slots}) */
TOPICS.push(...NEW_TOPICS, ...NORTH_TOPICS, ...NORTH_DEEP_TOPICS, ...NORTH_SET_TOPICS);      // the north's talk (M6.7, iq-m5-352; sim/northtalk.js)
export const TOPIC_FORCE = {on: null};
/* the situations going on for this speaker here: [{T, v}] */
export function liveTopics(g, where, o = {}){ const out = [];
  for (const T of TOPICS){ if (!T.where.split(',').includes(where)) continue; let v = null;
    if (TOPIC_FORCE.on){ if (TOPIC_FORCE.on[T.id]) v = Object.assign({}, TOPIC_FORCE.on[T.id]); }
    else { try { v = T.live(g, o); } catch (e) { v = null; } }
    if (v) out.push({T, v}); }
  return out; }
/* is a friend of the speaker hurt or away mending (nothing light then) */
export function friendHurt(g, o = {}){ const M = (o.mates || []).concat(members(g)); if (M.some(n => n !== o.name && hurtNow(g, n))) return true;
  return (((g.realm && g.realm.rejoin) || []).some(q => q && hero(g, q.name) && (q.phase === 'healers' || q.phase === 'mend'))); }
/* the lines of one kind a situation has that fit it now, filled: [{text, mood}] (keepers and folk, a hero's say) */
export function linesOf(T, kind, v, o = {}){ const out = []; for (const s of T[kind] || []){ const a = kind === 'ex' ? s[0] : s, P = parseLine(a, T); if (!fits(P.keys, v)) continue; if (o.grave && P.mood && LIGHT.has(P.mood)) continue;
  const text = fill(P.text, v); if (/\{\w+\}/.test(text)) continue;
  if (kind === 'ex'){ const B = parseLine(s[1], T), reply = fill(B.text, v); if (/\{\w+\}/.test(reply)) continue; out.push({text, mood: P.mood, reply}); } else out.push({text, mood: P.mood}); }
  return out; }
/* a Company hero who is not there to hear (asleep, or not among the mates): a line never names them */
function absentOf(g, name, o){ const M = o && o.mates; if (!M || !M.length) return null; const here = new Set([name, ...M]);
  const all = ((g && g.company && g.company.members) || []).map(m => typeof m === 'string' ? m : m && m.name).filter(Boolean), out = all.filter(n => !here.has(n));
  return out.length ? new RegExp('\\b(' + out.join('|') + ')\\b') : null; }
/* what the hero says about what is going on, as heroChat asks: {text, mood, topic} or null. seen: a line said lately (the
   views' memory), so nothing comes round again inside the span */
export function topicChat(g, name, where, o, r, seen){ const R = r || Math.random, live = liveTopics(g, where, Object.assign({}, o, {name})); if (!live.length) return null;
  const grave = friendHurt(g, Object.assign({}, o, {name})), pool = [];
  const me = name ? new RegExp(`\\b${String(name).replace(/\W/g, '')}\\b`) : null;      // (never a line that names its own speaker: natural talk, iq-m5-217)
  const gone = absentOf(g, name, o);
  for (const {T, v} of live){ const ls = linesOf(T, 'say', v, {grave}).filter(x => !(seen && seen(x.text)) && !(gone && gone.test(x.text)) && !(me && me.test(x.text)) && isTrue(g, {where})(x.text, T.id)); if (ls.length) pool.push([T, ls]); }
  if (!pool.length) return null; let x = R()*pool.reduce((a, p) => a + p[0].w, 0);
  for (const [T, ls] of pool){ x -= T.w; if (x <= 0){ const l = ls[Math.floor(R()*ls.length)]; return {text: l.text, mood: l.mood, topic: T.id}; } }
  const [T, ls] = pool[pool.length - 1], l = ls[Math.floor(R()*ls.length)]; return {text: l.text, mood: l.mood, topic: T.id}; }
/* an exchange about what is going on: {text, reply, mood, topic} or null */
export function topicExchange(g, name, where, o, r, seen){ const R = r || Math.random, live = liveTopics(g, where, Object.assign({}, o, {name})); if (!live.length) return null;
  const grave = friendHurt(g, Object.assign({}, o, {name})), pool = [];
  const gone = absentOf(g, name, o);
  for (const {T, v} of live){ if (T.id === 'reunion') continue;      // (a reunion's reply is the returner's own: reunionExchange)
    const ls = linesOf(T, 'ex', v, {grave}).filter(x => !(seen && (seen(x.text) || seen(x.reply))) && !(gone && (gone.test(x.text) || gone.test(x.reply))) && [x.text, x.reply].every(t => isTrue(g, {where})(t, T.id))); if (ls.length) pool.push([T, ls, v.mate || null]); }
  if (!pool.length) return null; const [T, ls, about] = pool[Math.floor(R()*pool.length)], l = ls[Math.floor(R()*ls.length)]; return {text: l.text, reply: l.reply, mood: l.mood, topic: T.id, about}; }
/* a townsperson's, keeper's or the household's line about what is going on (kind 'folk' | 'keeper' | 'house') */
export function otherLine(g, kind, where, o, r, seen){ const R = r || Math.random, live = liveTopics(g, where, o || {}), grave = friendHurt(g, o || {}), pool = [];
  for (const {T, v} of live){ if (kind === 'folk' && T.id === 'country' && o && o.place){ const P = placeById(o.place); if (P && P.kind === 'port') v.port = true; }
    const ls = linesOf(T, kind, v, {grave}).filter(x => !(seen && seen(x.text)) && isTrue(g, {where})(x.text, T.id)); if (ls.length) pool.push(...ls.map(l => Object.assign(l, {topic: T.id}))); }
  return pool.length ? pool[Math.floor(R()*pool.length)] : null; }

/* Godhand grows, G3 to G5 (iq-m5-218): a room raised past tier III, the great hall at its proudest, a lodging raised in
   the Garrison Ward, the squads on its muster field, the Steward's party after a raid, the great guilds. g.hallNews is
   written by sim/hall.js finishProject (the room and tier just raised, read only by the talk) */
const NEWS_DAYS = 4, roomWord = id => ({tavern: 'the tavern', infirmary: 'the infirmary', yard: 'the training yard', archive: 'the archive', forge: 'the forge', armoury: 'the armoury', chapel: 'the chapel', trophy: 'the trophy hall', barracks: 'the barracks',
  bunkhouse: 'the Bunkhouse', dormer: 'the Dormer House', captains: 'Captains\' Row', longbarracks: 'the Long Barracks', keep: 'the Garrison Keep'})[id] || null;
const newsOf = (g, lodging) => { const N = g.hallNews; return N && !!N.lodging === lodging && day(g) - (N.day || 0) <= NEWS_DAYS && roomWord(N.room) ? {room: roomWord(N.room)} : null; };
TOPICS.push(
  {id: 'tier_up', feat: ['iq-m5-218'], where: 'hall', w: 1.4, live: g => newsOf(g, false),
    say: L('Have you seen {room} since the masons left? You could lose an afternoon in there.', 'Have a look at {room}. It belongs to a proper guild now.', 'I walked past {room} twice before I knew it.',
      'wry|Somebody spent real coin on {room}. I\'m not complaining.', 'There\'s a smell of fresh timber in {room}. I like it.', 'awed|When I joined, {room} was a heap of stones. Look at it.',
      'I sat in {room} this morning and just looked at it a while.', 'wry|They\'ll be charging us to sleep near {room} next.'),
    ex: L(['Seen what they\'ve done with {room}?', 'Took them long enough. Worth it, mind.'], ['wry|Fancy a look round {room}?', 'Everyone else has. Go on, then.'], ['Was {room} always that big?', 'No. The masons raised it again. You keep finding new corners.']),
    house: L('Mind the new floor in {room}. Boots off the polish.', 'Another load of fittings for {room}, and up the stairs with them.')},
  {id: 'hall_proud', feat: ['iq-m5-218'], where: 'hall', w: .4, live: g => hallCondition(g) >= 5 ? {} : null,
    say: L('The great hall has never looked better. Not even in the old days, I\'d wager.', 'Strangers stop at the gate just to stare at the hall now.', 'awed|I remember the founders\' fire in that one corner. Now look at it.'),
    ex: L(['Ever think the hall would look like this?', 'Not when we were sleeping under its one good wall.'], ['Who polished the great hall\'s floor?', 'The novices. All week. Don\'t walk on it in those boots.'])},
  {id: 'lodging_up', feat: ['iq-m5-218'], where: 'hall', w: 1.3, live: g => (g.hallNews || {}).room === 'dormer' ? null : newsOf(g, true),      // (the Dormer House stands in the estate, not out in the ward these lines speak of, 12 Dec)
    say: L('There are beds going into {room}. Proper beds, with straw that doesn\'t bite.', 'Seen {room}? We\'ll need more names to fill it.', 'The masons finished {room}. It smells of lime and new timber.',
      'I could get used to the walk out to the ward. Quieter out there.', 'wry|Somebody\'s already carved their name into a bunk in {room}.', 'It was a sheep field last spring, where {room} stands now.'),
    ex: L(['More beds in {room}. More faces at the mess.', 'And more boots to trip over.'], ['Are you moving out to {room}?', 'If I get a bunk by the window, aye.']),
    house: L('Clean linen for {room}, and quick about it.', 'Out to the ward again with the bedding. My poor legs.')},
  {id: 'ward_muster', feat: ['iq-m5-218'], where: 'hall', w: .7,
    live: g => squads(g).length >= 3 && LODGINGS.some(k => ((g.rooms || {})[k] || 0) > 0) ? {} : null,
    say: L('A squad was forming up on the muster field at first light. Smart, they looked.', 'The captains drill their lot on the muster field like it\'s a parade.', 'You can hear the mess hall from the gate at supper.',
      'Four of ours went out through the ward gate this morning, packs and all.', 'wry|The muster field is mud again. Every squad tramps it to porridge.'),
    ex: L(['Who was that leaving through the ward gate?', 'One of the squads. Back by supper, if the roads are kind.'], ['Why is the mess so loud tonight?', 'Two squads home at once. They\'re comparing scars.']),
    house: L('Breakfast for the mess hall, and there\'s two squads in this morning.', 'Somebody\'s left a shield on the muster field again.')},
  {id: 'ward_after', feat: ['iq-m5-218'], where: 'hall', w: 1.5,
    live: g => { const L0 = raids(g).last; return L0 && (L0.wardens || []).length && day(g) - (L0.day || 0) <= 2 ? {who: L0.wardens[day(g) % L0.wardens.length]} : null; },
    say: L('Did you see {who} at the gate? I didn\'t know they had it in them.', '{who} held them long enough for the rest of us. Buy them a drink.', 'Osric with a sword in his hand. I\'ll not forget that.',
      'tense|The wardens bled for the hall. They\'re all right, thank the gods.'),
    ex: L(['{who} fought at the gate, I heard.', 'And knew when to fall back. Wise.'], ['Is Osric hurt?', 'Bruised and cross. He says he\'s too old for it. He isn\'t.']),
    house: L('The Steward\'s sword is back on its pegs. Nobody touch it.', 'Bandages for the wardens, and a hot meal.')},
  {id: 'great_guilds', feat: ['iq-m5-218'], where: 'hall,town', w: .5,
    live: g => { const big = (((g.realm && g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.alive && (q.heroes || []).length >= 40)); return big.length ? {guild: big[day(g) % big.length].name} : null; },
    say: L('They say {guild} has more members than some villages have people.', 'Have you seen the size of {guild} now? A small army.', 'Little bands come and go. It\'s the great guilds you watch.'),
    ex: L(['How many does {guild} keep on its roll now?', 'Sixty, seventy. More mouths to feed, more wages to pay.'], ['tense|What if {guild} comes for the hall?', 'Then the watch and the bell. Keep your blade by the bed.'])},
  /* the other guilds at work (26 Dec, sim/rivals.js): one with many parties on the roads, one just risen, one that lost people */
  {id: 'guilds_work', feat: ['rivals-grow'], where: 'hall,town,camp', w: .6,
    live: g => { const Q = (((g.realm && g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.alive && !q.cult)), d = day(g), c = [];
      const pick = (L, k) => { if (L.length) c.push({k, guild: L[d % L.length].name}); };
      pick(Q.filter(q => (q.out || []).length >= 4), 'many'); pick(Q.filter(q => q.roseAt && d - q.roseAt < 7), 'risen'); pick(Q.filter(q => q.fellAt && d - q.fellAt < 3), 'hurt'); return c.length ? c[d % c.length] : null; },
    say: L('many|I met three parties of {guild} on the road. Three!', 'many|wry|{guild} must buy boots by the cartload.', 'many|tense|If we don\'t get to a dungeon soon, {guild} will.', 'risen|{guild} are going up in the world. You can tell by the boasting.', 'risen|wry|{guild} got their new rank. I give it a week before they mention it to me.',
      'risen|Good for {guild}. They worked for it.', 'hurt|gloomy|{guild} didn\'t bring everyone home.', 'hurt|I raised a cup for {guild} last night. It could have been any of us.', 'hurt|tense|{guild} went in too deep. Let\'s not do that.'),
    ex: L(['many|How does {guild} keep so many out at once?', 'More beds, more hands, more mouths. I\'d hate their kitchen.'], ['many|Do you know anyone in {guild}?', 'A cousin of a friend. She says they never sit down.'], ['risen|Heard about {guild}?', 'Hard not to. They\'ve hung new banners.'],
      ['risen|Will we pass {guild}, do you think?', 'One dungeon at a time.'], ['hurt|gloomy|Did you hear about {guild}?', 'I did. Check your straps twice tomorrow.']),
    folk: L('many|There\'s {guild} colours on every road this month.', 'risen|{guild} paid for the drinks at the inn. A new rank, they said.', 'hurt|{guild} came through very quiet. Fewer than went out.')},
  /* the rankings (26 Dec, sim/guildperf.js): who has cleared the most dungeons these last weeks, us or another guild, once a week is counted */
  {id: 'guild_ranks', feat: ['guild-perf'], where: 'hall,town,camp', w: .4,
    live: g => { if (!g.realm || !g.realm.perf || !g.realm.rivals || perfDays(g) < 7) return null; const won = k => perfFor(g, k).won, us = won('you'); let top = null, n = 0;
      for (const q of g.realm.rivals.list) if (q.alive && !q.cult){ const w = won(q.id); if (w > n){ n = w; top = q.name; } } return us > n ? {k: 'us'} : top && n > us ? {k: 'them', guild: top} : null; },
    say: L('us|Nobody has cleared more dungeons than us lately. Nobody!', 'us|wry|Top of the list. My feet could have told you that.', 'us|Someone asked me who we were last year. Not this month.', 'them|{guild} are clearing more dungeons than anyone. For now.', 'them|wry|I\'d like to know when {guild} sleep.', 'them|There\'s no shame in being behind {guild}. There\'s no fun in it either.'),
    ex: L(['us|Did you see the rankings?', 'I did. Don\'t let it go to your head.'], ['us|wry|Most dungeons cleared, they say.', 'And who sharpened the swords for it?'], ['them|How do {guild} clear so many?', 'Early starts, I expect. You wouldn\'t like it.'], ['them|We could catch {guild}, you know.', 'We could. After supper.']),
    folk: L('us|You\'re the ones clearing out all those dungeons. Bless you.', 'them|{guild} have been busy. You see their carts go by, full.')},
  /* armour by type (iq-m5-242): a hero on how their own armour is made, or a friend's (sim/armourtype.js; the speaker's
     own chest or helm, else a mate's; words only) */
  {id: 'armour_look', feat: ['iq-m5-242'], where: 'hall,town,camp', w: .6,
    live: (g, o) => { const pick = h => { if (!h) return null; for (const sl of ['chest', 'helm']){ const it = (h.gear || {})[sl], w = it && !it.unique && !it.set && typeWord(it); if (w) return w.replace(/^an? /, ''); } return null; };
      const own = pick(hero(g, o && o.name)); if (own) return {k: 'own', piece: own};
      const m = ((o && o.mates) || []).find(n => n !== (o && o.name) && pick(hero(g, n))); return m ? {k: 'mate', mate: m, piece: pick(hero(g, m))} : null; },
    say: L('mate|{mate}\'s {piece} suits them. Makes them look like they mean it.', 'own|This {piece} took some getting used to. I\'d not give it up now.', 'own|wry|Every strap on this {piece} has an opinion about how I sit.',
      'own|I had the {piece} looked over in town. Good work, whoever made it.', 'mate|Did you see {mate} in that {piece}? You\'d know them across a field.', 'own|There\'s a knack to getting into a {piece} quick. I\'m learning it.',
      'own|wry|My last one was lighter. This {piece} is warmer, I\'ll give it that.', 'own|awed|The first {piece} I wore, I couldn\'t stop admiring the work.'),
    ex: L(['own|What do you make of this {piece}?', 'It suits you. Looks like it was made for you.'], ['own|wry|Help me with these straps? This {piece} fights back.', 'Hold still, then.'],
      ['mate|Seen {mate} in that {piece}?', 'Hard to miss. Made to last, that one.'], ['own|You get used to the weight of a {piece}, don\'t you?', 'After a day on the road. Mostly.']),
    house: L('Mind the straps on that {piece} when you hang it up.', 'Oil for the buckles, and the {piece} wants brushing down.')}
);
/* the Steward's party's words in a raid (iq-m5-218; sim/run.js, bubbles from the raid's own talk stream) */
export const WAR_SAY = {in: L('Quiet now. Masks up.', 'Through the gate, keep low.', 'Not a word till we\'re at the vault.', 'In. Stay together.', 'Mind the yard. Watch the windows.'),
  door: L('Put your backs into it!', 'Again! It\'s giving!', 'Hurry, they\'ll hear this.', 'Break it before the bells go.'),
  sack: L('Got it! Out, out!', 'Full sack. Run!', 'That\'s ours now. Go!', 'Grab and go, no heroics.'),
  out: L('Back to the gate! Now!', 'Fall back, we\'re done here!', 'Out, before they wake the rest!', 'Leave it. Run!'),
  look_raider: L('Mind the stakes.', 'Spoil-poles. Lovely.', 'Keep clear of that fire trench.'), look_trader: L('Bales everywhere. Stay low.', 'Their counting table. Leave it.', 'Past the scales, quick.'),
  look_builder: L('Watch the stone chips, they crunch.', 'Round the mason\'s yard.', 'Good walls. Shame about the gate.'), look_glory: L('Past the victory stones.', 'Their high seat. Don\'t touch it.', 'Laurels everywhere. Mind the banners.')};      // (iq-m5-276; look_*: the hall's own kind, sim/rivalhall.js)
export const WARD_SAY = {gate: L('Raiders on the road! Bar the gate!', 'To me! They\'re at the gate!', 'Not past this gate, you won\'t.', 'Ring the bell! Raiders!', 'Hold here. Make them pay for every step.'),
  fall: L('Back to the hall! I\'ve done what I can.', 'I\'m spent. Falling back!', 'To the great hall. Hold them, the rest of you!', 'That\'s all I have. Back, back!', 'Leave them to the heroes now.'),
  /* a scouted raid met at the gate (14 Nov): turning out, the line holding the gate as they come, the rearguard at the vault */
  turnout: L('They\'re coming. Everyone to the gate.', 'Scouts were right. Out we go.', 'Front line at the gate, the rest behind.', 'We meet them on the road, not in our cellar.', 'Form up by the gate. Quickly now.', 'No one gets as far as the treasure room.', 'Light the braziers. Let them see us waiting.'),
  hold: L('Here they come. Hold the line!', 'Steady. Let them come to us.', 'Not one step past the gate!', 'Now! Hit them as they come through!', 'Hold! Make them pay for the road.', 'Shoulder to shoulder. Hold the gate!'),
  rear: L('I\'ll keep the vault door.', 'Go on. I\'ve got the treasure room.', 'Nobody gets past me down here.', 'I\'ll hold the door. Shout if they break through.'),
  back: L('Give ground! Back towards the vault!', 'They\'re through! Fall back to the treasure room!', 'Back, back, keep between them and the door!', 'Don\'t let them get round us. Back to the vault!'),
  /* RAID-HALL (1 Dec): the raid carried into the great hall, its tables and high seat held, the last stand at the treasure door */
  hallin: L('They\'re in the hall!', 'Through the doors! Meet them at the tables!', 'They\'ve breached the hall. Every blade to me!', 'In the hall now. Use the pillars.', 'Inside! Don\'t let them reach the back.', 'Doors are gone. Fight them here.'),
  hightable: L('Hold the high table!', 'Not past the high seat!', 'Over the tables, behind the pillars. Make them come.', 'Keep the dais. This is our hall.', 'Behind the board! Let them climb to us.', 'We stand where we eat. Hold!'),
  laststand: L('This door holds or nothing does.', 'Last stand. The treasure room stays ours.', 'Nobody touches the vault while I breathe.', 'Back to the door! All of you!', 'Here. We end it here.', 'The strongroom\'s behind me. Come on, then.')};
/* monsters at the hall (sim/run.js MONRAID): turning out, waves, rooms torn up, the hunt through the grounds, their master */
export const MON_SAY = {turnout: L('Everyone out! Blades in front!', 'Get the household inside, then meet me at the gate.', 'They followed the road right to our door.', 'Tanks up. Healers behind. You know this.'),
  more: L('There\'s more behind them!', 'Another lot coming up the road!', 'Catch your breath. Here come the rest.', 'Did anyone count these?'),
  hunt: L('They\'re in! Hunt them down!', 'Spread out, room by room!', 'After them! Don\'t let them settle!', 'In pairs! Nobody goes round a corner alone!'),
  wreck: L('They\'re smashing the place up!', 'I just swept in there!', 'Get them out of that room!', 'That took the masons a month!'),
  fight: L('On your left!', 'This one\'s mine!', 'Keep them off the healers!', 'It bites! Of course it bites.', 'Down! Next!', 'Is the household safe?', 'Watch the roofs!', 'Together now, on the big one!', 'They fight better at home. So do we.', 'Drive them back to the road!'),
  master: L('There it is. The one that leads them.', 'That\'s the master. All together!', 'It came itself. Good.', 'Bring that one down and the rest will run!'),
  beastout: L('That thing is coming here. Here!', 'Tanks in front, and nobody stands in a line with it!', 'I have seen pictures. The pictures were small.', 'Get the household in. All of them. Now.', 'We hunted for beasts like that. Kind of it to visit.'),
  beast: L('Gods. Look at the size of it.', 'It just walked through the gate!', 'All together! It is only one!', 'Healers, stay well back from its reach!', 'Mind the ground when it moves!'),
  win: L('It\'s down! They\'re running!', 'That\'s the master done. Chase them out!', 'Off our land, the lot of you!', 'Somebody fetch a broom. A big one.')};
/* ---------------------------------------------------------------- what each build is answered by (the language engine) */
const GROWN_STAGES = new Set(['lift', 'chains', 'matriarch', 'moot', 'keepers', 'skyiron', 'burrow', 'greatlamp', 'horns', 'cornice', 'eyrie', 'library', 'mate', 'summit', 'raft', 'honey', 'lanterns', 'firebreak', 'heartwood', 'herders', 'deerrun', 'lightsring', 'barrows', 'gale', 'blizzard', 'oldlevels', 'roots', 'ledge', 'stilts', 'shrine', 'cellars', 'barracks', 'avalanche', 'allycamp']);
export const FEATURES = {
  'iq-m5-460': {what: 'somebody in a town near by asks for the guild at a sight: waiting, helped, or beaten back and to try again', topics: ['sight_ask']},
  'iq-m5-463': {what: 'the way in to a quiet moment on the road, and the talk by the water at Gull Rock and the harbour (sim/talklines/enter2.js, enter1.js); and what the Company did about something it met on the road, and what came of it', topics: ['road_word']},
  tryout: {what: 'a recruit tried in the training yard before the fee is paid: the day after, by who knelt or nobody', topics: ['tryout']},
  'night-orders': {what: 'orders for the night: the squads sent deep, at one dungeon, at the building or kept home to rest and drill, and the days after it went well or badly', topics: ['night_orders']},
  'iq-m5-462': {what: 'how a road scene begins: something heard at a halt, a scout back with word, a chase, going to ground, parting to come from two sides (sim/staging.js SAY); and the way in to a great beast, its trail, the wait, the runner it is after (sim/talklines/enter1.js)', topics: []},
  'iq-m5-454': {what: 'another guild, or squads of ours sent alone, driven off by a great beast', topics: ['beast_held']},
  'iq-m5-452': {what: 'the hours of a stop on an epic journey: whoever keeps the place, after an easy stretch or a hard one, met for the first time or again', topics: ['epic_rest']},
  'iq-m5-453': {what: 'a recruit along with the Company to learn: picked, away, home a level up, home hurt; and in the dungeon beside it; monsters who will not fight a Company far above them, there and told afterwards; something that does not belong at the bottom of a low dungeon: its tracks, left alone, fought, slain; a piece of the new rank between epic and legendary, on the speaker or on a friend', topics: ['learner', 'known', 'misfit', 'exalted_worn'], run: ['learner', 'learnerasks', 'cowed', 'misfit']},
  'iq-m5-450': {what: 'the tower\'s surprise floors, on the stair and told afterwards; a village a great beast haunts and the days after it fell; the host mustering outside Highmoor before the Ashfall War, and the field there in the days after', topics: ['tower_odd', 'beast_life', 'war_camp'], run: ['tower_odd']},
  'iq-m5-447': {what: 'the Foot of the Unending as it lives: the record stone on its day, a guild up the stair, the lift, supper, a season turning', topics: ['foot_life']},
  'iq-m5-437': {what: 'raiders who fight on until they are plainly beaten, the hall\'s half circle inside the gate; a squad sent to clear a stirring dungeon before its monsters march; the mess hall at its meals: the line at the counter, a place on the bench, the bowls after', topics: ['raid_after', 'mon_stir', 'mess_meal']},
  'iq-m5-438': {what: 'parties asked along to a dungeon, another guild\'s or a squad of ours, met at the mouth; a large dungeon\'s great hall', topics: ['bring_along'], run: ['greathall', 'together']},
  'iq-m5-439': {what: 'help promised to another guild and taken back', topics: ['called_off']},
  'guild-perf': {what: 'the rankings: who has cleared the most dungeons lately, us or another guild', topics: ['guild_ranks']},
  'rivals-grow': {what: 'the other guilds at work: many parties on the roads, a guild risen a rank, one that lost people', topics: ['guilds_work']},
  'iq-m5-434': {what: 'a hall raid lost to monsters: the pieces dragged off to a dungeon, the masons\' unpaid bill, a shaken guild; a horde grown while its dungeon was left, too few at home, the Company called in', topics: ['mon_lost', 'mon_stir']},
  'iq-m5-432': {what: 'monsters at the hall: a dungeon stirring, the horde on the road, the fight in the grounds, the days after with rooms wrecked or the hall held', topics: ['mon_stir', 'mon_after']},
  'squad-names': {what: 'the squads\' own names: how they came by them, and a new one earned by a great deed', topics: ['squad_name', 'squad_renamed']},
  'iq-m5-395': {what: 'the Ashen Cult\'s last raid on the hall, and the Cult broken', topics: ['cult_lastraid', 'cult_broken']},
  'high-dungeons': {what: 'the places the old seat sealed near the hall: their clouds lifting from rank C, and a door won through with its key brought home', topics: ['old_doors', 'door_key', 'far_door', 'far_won']},
  'raid-hall': {what: 'the treasure room behind the great hall and its defence, and the Counting House: the Steward at his desk, the clerks, the couriers and the guard at its door', topics: ['counting_house']},
  'iq-m5-341': {what: 'town works that matter: a town prospering on the guild\'s works, its plaque and banner, the watchtower\'s beacon, the chapel\'s priest, and a Quarter room\'s finishing touches', topics: ['town_prosper', 'work_beacon', 'work_priest', 'hall_finish']},
  'iq-m5-344': {what: 'more with other guilds by a pact\'s warmth (a guest hero, drill together, a shared camp, the ball), the Guild Tourney at Highmoor, and raiders in force', topics: ['ally_guest', 'ally_drill', 'ally_camp', 'ally_ball', 'tourney_soon', 'tourney_after', 'raid_force']},
  'grandcamp': {what: 'a grand dungeon\'s camp followers: the squires and two guards left at the way in as the Company pushes on, walking up to the night\'s camp, the camp at night, the guards on the watch and the heroes\' thanks at dawn', topics: [], run: ['gc_stay', 'gc_catch', 'gc_camp', 'gc_dawn']},
  'ashfall-war': {what: 'the Ashfall War: Ashgrave\'s host gathering, the march on Highmoor, a war lost and a war won', topics: ['ashfall']},
  'iq-m5-349': {what: 'the Guild Tourney watched live: our bouts fought again before the crowd in Highmoor\'s tiltyard, waited on at the hall and cheered in the city', topics: ['tourney_watch']},
  'iq-m5-345': {what: 'renown made visible: the guild\'s colours known in towns, heroes greeted by name, new colours learnt again, the livery in the Guild Quarter and a raid\'s marks on it', topics: ['colours_known', 'colours_new', 'colours_home']},
  'r10-climb': {what: 'A climb of the Unending: under way, the record and a warden felled', topics: ['climbing']},
  'r10-prestige': {what: 'A title of the Unending, said by heroes, townsfolk and keepers', topics: ['tower_title']},
  'vast': {what: 'a hall so great its far end is lost in the dark: the long stair up, the hall itself, the bridge over the deep, and a drum far off', run: ['vast_stair', 'vast_hall', 'vast_span'], battle: ['drumHeard', 'drumReady']},
  'downs': {what: 'the White Downs: the Chalkborn met below, and the land\'s own young guild', run: ['downs_meet'], topics: ['land_guilds', 'downs_people']},
  'harder': {what: 'the harder dungeons\' own families met, a host in ranks seen and its last rank down, the next ranks coming up or round by the side, and one of a patrol running for help', run: ['hard_meet', 'hard_host'], battle: ['hostSeen', 'hostReady', 'hostMore', 'hostFlank', 'runnerSeen', 'runnerBack']},
  'r10-tower': {what: 'The tower\'s families met, its wardens felled, the Other Company and each band\'s trouble as it bites', run: ['tower_meet', 'tower_warden', 'tower_mirror', 'tower_hazard']},
  'r10-reaches': {what: 'The tower turning with the season, and the far reaches past floor 100', topics: ['tower_turned']},
  'r10-foot': {what: 'The other guilds\' pavilions at the Foot of the Unending, each its own by the guild\'s ways', topics: ['foot_pavilions']},
  'r10-together': {what: 'A climb of several guilds: waiting in the room, on the stair together, a record shared, a rival higher', topics: ['climb_together']},
  'r10-finale': {what: 'The finale played and the Unending risen at the Ashgate: the news fresh, then the tower standing', topics: ['unending_rose']},
  'as4-as7': {what: 'A hero\'s own quest past its old ending: beyond the Hoarfast in the Long Night, or down into a mythic dungeon of Grade IX or X', topics: ['own_far']},
  'as8-echo': {what: 'The echo at Ascension X: a hero\'s own tale come back in the Unending, then closed', topics: ['asc_echo']},
  'r9-ascension': {what: 'Ascension from 100: a hero at the height of their craft, one Ascended after their own quest, one climbing the ranks', topics: ['ascended']},
  'iq-m5-346': {what: 'the Ashen Cult\'s web: its cells on the map, their schemes stopped or landed, a Herald fallen, the Ash Preacher hunted', topics: ['ash_web']},
  'iq-m5-337a': {what: 'other guilds\' calls in one place, the Steward answering them, and hostile guilds raiding the hall together', topics: ['joint_raid', 'steward_calls', 'calls_board', 'open_call', 'steward_joined', 'joint_raid_after']},
  'iq-m5-336a': {what: 'the guild\'s guards on their rounds of the grown Quarter: greetings, a word in passing, the watch handed over', topics: ['patrol_watch', 'patrol_morning', 'patrol_afternoon', 'patrol_evening', 'patrol_night', 'patrol_cold', 'patrol_wet', 'patrol_raid', 'patrol_build']},
  'iq-m5-324b': {what: 'gear to the Company first and the Steward\'s rider, captains you choose, squads grown with rank', topics: ['gear_rider']},
  'iq-m5-167': {what: 'the battle AI\'s plan and who to hit', topics: ['tac_plan'], battle: ['callBack'], run: ['tactics']},
  'iq-m5-171': {what: 'the ground: doorways, pulls, regrouping', topics: ['tac_plan'], battle: ['pullBack', 'regroupBack'], run: ['tactics']},
  'iq-m5-169': {what: 'Godhand grows: beds, lodgings, the retainer', topics: ['beds'], newcomer: true},
  'iq-m5-186': {what: 'captains, squads\' orders, the Muster board', topics: ['muster'], wall: ['captains'], newcomer: true},
  'iq-m5-184': {what: 'what waits for you', topics: ['waits']},
  'iq-m5-185': {what: 'places as scenes, with portraits', topics: ['scenes']},
  'iq-m5-187': {what: 'epic journeys', topics: ['epic_ask', 'epic_on', 'epic_done'], wall: ['epic'], run: ['epic']},
  'iq-m5-188': {what: 'dungeons that fill again, rumours that are wrong', topics: ['refill', 'tale'], wall: ['refill', 'tale_off'], run: ['tale', 'tenants']},
  'iq-m5-189': {what: 'the rest of the place ideas', topics: ['pursuit'], wall: ['places3']},
  'iq-m5-190': {what: 'stress, nerve, virtues, honours and fears', topics: ['stress_self', 'stress_mate', 'nerve'], battle: ['steady', 'steadyBack', 'brave', 'braveBack'], run: ['stress'], newcomer: true},
  'iq-m5-191': {what: 'collections and honours', topics: ['deeds'], wall: ['fame']},
  'iq-m5-192': {what: 'the follow-ups: the Long Hunt\'s beasts, the Frost Giants\' Howe', topics: ['follow']},
  'iq-m5-194': {what: 'leaving together', leave: true},
  'iq-m5-195': {what: 'the lushness pass: the country by the month', topics: ['country'], wall: ['country']},
  'iq-m5-196': {what: 'road scenes by the way of travel, the coach', topics: ['ride'], wall: ['ride']},
  'iq-m5-202': {what: 'reunions: a hero back from mending, a lent day, a squad, a stand-in, a long trip or an epic', topics: ['reunion'], run: ['rejoin']},
  'iq-m5-217': {what: 'item sets: a piece found, a set\'s quest, a set made whole', topics: ['sets']},
  'iq-m5-305': {what: 'sets look the part: a hero seen in a whole set', topics: ['set_whole']},
  'iq-m5-304': {what: 'the name is the look: a legendary named, a piece that looks its name', topics: ['named_piece']},
  'iq-m5-303': {what: 'the chase for sets: a piece made, armour refitted, a piece renewed, a whole set put on', topics: ['set_forge']},
  'iq-m5-302': {what: 'the five types of hero: a path brings a second type, and a set of it', topics: ['set_types']},
  'iq-m5-224': {what: 'the working country, water at the banks, packs and bedrolls on the road', topics: ['worked', 'water', 'kit']},
  'iq-m5-197': {what: 'raids: squads called home, raiders on the road', topics: ['raid_coming', 'raid_after'], battle: ['raid', 'raidBack'], wall: ['raid_call']},
  'iq-m5-206': {what: 'the guild growing: the hall filling, new hands, captains, squads out, on guard or drilling, a hire held for the gold (the mood families and lines in sim/growtalk.js, heard at the hall)', mood: ['crowd', 'newhands', 'captains', 'squadsout', 'guarding', 'training', 'tight'], wall: ['you_grow', 'you_grow_bad', 'you_captain', 'you_squads']},
  'iq-m5-209': {what: 'a named monster waiting for the guild, left by the squads to the Company (the mood family nemesis and its lines in sim/growtalk.js, heard at the hall)', mood: ['nemesis']},
  'iq-m5-228': {what: 'epic journeys E6 to E8: the other journeys, Larkspire and its makers, the story\'s journeys, skyiron and the Underway', topics: ['epic_waits', 'epic_trailhead', 'epic_journey', 'epic_larkspire', 'epic_makers', 'epic_skyiron', 'epic_runner', 'epic_joining']},
  'iq-m5-229': {what: 'the Party Finder: a hero out on another guild\'s run, the farewell, a stand-in in the seat, on the way back, a name on the queue; the welcome home and catching up inside a dungeon', topics: ['finder'], run: ['rejoin'], wall: ['pf_ask', 'pf_offer', 'pf_take', 'pf_thanks', 'pf_grumble', 'pf_short']},
  'iq-m5-232': {what: 'the way forced when the party gets nowhere (the progress watchdog)', run: ['forced']},
  'iq-m5-216': {what: 'the history audit\'s gaps: the bell when raiders pass, the bridge mended, the ferryman\'s bell, Gull Rock\'s way home, a local fitting, a wake\'s mark', topics: ['bell_rung', 'bridge_wash', 'ferry_bell', 'gull_back', 'fitted', 'wake_mark']},
  'iq-m5-265': {what: 'news of new tenants sometimes wrong, tales of the roads, commissions in the Book of Deeds', topics: ['tenant_news', 'road_tale', 'comm_deed']},
  'iq-m5-256': {what: 'events on water journeys: river pirates, a man overboard, fog on the river, a fellow passenger, fishing, a squall, a stowaway, something in the sea, customs on the quay, a traveller stranded', topics: ['afloat']},
  'iq-m5-242': {what: 'armour by type: every piece shows on the hero by how it is made', topics: ['armour_look']},
  'iq-m5-235': {what: 'Godhand grows G3 to G5: five tiers, the Garrison Ward, the Steward\'s party in a raid, the great guilds', topics: ['tier_up', 'hall_proud', 'lodging_up', 'ward_muster', 'ward_after', 'great_guilds'], raid: ['gate', 'fall']},
  'iq-m5-226': {what: 'a master\'s ways by grade: seen, answered, hurting and its last stand in a fight, and talked over afterwards', topics: ['master_ways'], battle: ['mechCall', 'mechBack', 'mechDone', 'mechDoneBack', 'mechBad', 'fury', 'furyBack']},
  'iq-m5-261': {what: 'a dungeon cleared at Heat 3 or Heat 5, written in the Book of Deeds, talked over for a few days after', topics: ['heat_cleared']},
  'iq-m5-266': {what: 'Charter presets and the Guild\'s Annals: a new page of the Annals, a new Charter', topics: ['annals', 'charter_preset']},
  'iq-m5-273': {what: 'the trades\' goods on show in their rooms', topics: ['displays']},
  'iq-m5-280': {what: 'a hero let go from the guild for good: friends downcast, the others, the Steward and the household; the walk out by the gate', topics: ['let_go'], leave: true},
  'r8-story': {what: 'the story epics grown by about half: the Company at each new stage of the Ninth Level, the White Causeway and the Road to Ashgate', topics: ['epic_grown']},
  'r8-together': {what: 'the north\'s together calls: Greyhedge\'s firebreak held with an ally, a sledge train run beside one', topics: ['ally_call']},
  'r8-keepsakes': {what: 'the epics\' keepsakes: one worn by one of the Company', topics: ['keepsake']},
  'r8-rivals': {what: 'the north\'s own guilds: the Rime Oath at Frostwold, the Starfall Claim Company, and the passes shut to raids in winter', topics: ['north_guilds']},
  'r8-elders': {what: 'the north\'s elder beasts roaming: the Hornfather, Old Tusk, the Thunder Elk, the Skerry Serpent', topics: ['elder_north']},
  'iq-m5-277': {what: 'the great beasts: one roaming near, the hunt, one slain by the guild or a rival, a giant beyond a lair', topics: ['beast_near', 'beast_slain']},
  'world-growth-2': {what: 'the open country\'s own grounds (23 Dec): what the Company camps on, by the country', topics: ['open_ground']},
  'world-growth-4': {what: 'homes by country and by means (23 Dec): the fine houses, the poor huts and each country\'s own', topics: ['homes_here']},
  'late-squads': {what: 'another guild\'s squad that follows the Company into a dungeon (28 Dec): somebody behind, the ones who only watch, and after they have gone', topics: [], run: ['followed']},
  'world-growth-5': {what: 'the ground of a place nobody built (23 Dec): caves, dens, the ice, the rootdeep, sea caves and ship-howes', topics: [], run: ['bare_ground']},
  'world-growth-6': {what: 'yards and city walls by country (23 Dec): fences, hedges, gates and mended lengths', topics: ['yard_walls']},
  'world-growth-3': {what: 'a dungeon as the party leaves it (23 Dec): the vault\'s chest open and emptied, a trap wedged and made safe', topics: [], run: ['left_behind']},
  'beasts-more': {what: 'more great beasts (2 Dec): the Gallows Drake, Old Bruin, the Ironshell and Mother Loom each as itself, and several beasts roaming at once', topics: ['beast_four', 'beasts_many']},
  'iq-m5-337e': {what: 'the phoenix: it roaming near, risen from its ash, grown into the Undying Flame, its nest warm, brought down', topics: ['phoenix']},
  'iq-m5-289': {what: 'the ranking at the end of a great beast\'s or a giant\'s fight: the most harm, the best healer and their prizes', topics: ['beast_rank']},
  'iq-m5-333': {what: 'items made to matter: every draught, bandage, loaf, torch, scroll and bomb used and seen, bread at camp, the packs scaled to the dungeon so running low is real', topics: ['packs'], run: ['items']},
  'moving-seat': {what: 'moving the guild\'s seat to a new one in the middle of the realm', topics: ['seat_move']},
  'fewer-defenders': {what: 'The Steward\'s line at the gate, and Alastair mending in his bed', topics: ['emeritus_abed', 'line_chosen']},
  'emeritus-battle': {what: 'Alastair, the Master Emeritus, riding with the guild into its major battles', topics: ['emeritus_rides']},
  'r8-newepics': {what: 'the two new northern epics: the great star seen falling, the Starfall\'s race to its heart, and the long road Beyond the Hoarfast', topics: ['great_star', 'epic_north']},
  'r8-epics': {what: 'the northern epics doubled: the new set pieces, havens, deeps and second fights of Karrowdeep, Whitecrown, the Greenway and the Lost Caravan', topics: ['epic_grown']},
  'r3-chapter': {what: 'the guild\'s chapter house in a town: new, being raised, grown and grand', topics: ['chapter_here']},
  'r3-free': {what: 'heroes in no squad set to work by the Steward, and a hero saved for the Company', topics: ['free_hands']},
  'founders-moments': {what: 'the founders\' moments: Wren\'s hawk and Saving Shot, Odrin\'s Old Lore, Brynja\'s Unbroken, Brann\'s Call; each growing at 40 and 80', topics: ['founder_moment']},
  'iq-m5-331': {what: 'skill slots: a fifth skill carried from level 40 and a sixth from level 80, the new slot filled by the Steward unless you choose', topics: ['slot_open']},
  'iq-m5-330c': {what: 'a fight lost outside a dungeon: the beast or giant gone its way, the fallen come to and helped up, talked over afterwards', topics: ['beaten_down']},
  'iq-m5-330b': {what: 'parties together: a joint run or a guild raid fought on the same floors beside other guilds, talked over afterwards; a joint run waiting in the lobby', topics: ['fought_together'], run: ['together']},
  'iq-m5-330': {what: 'a hunt sent from a great beast\'s card: the Company riding after it, squads sent on their own, a waiting room of the guild\'s own gathering guilds', topics: ['beast_sent']},
  'iq-m5-306': {what: 'the Guild Quarter lit at night: the founders\' lanterns, the lanterns by each door, lamps down the lanes and round the square, the gate\'s fire', topics: ['quarter_lit']},
  'iq-m5-328': {what: 'the story\'s work in between: the quay watch, the moon-water, the courier and Blackhorn\'s ledger; the warm wind, Hask Ember, the Slag Kings\' smoke and gate; the stilt-folk\'s cords, the Sunken Priory, the causeway\'s start and the black knot; the skald\'s song, the pass-wardens, Wolfsgate and the ridge', topics: ['story_salt', 'story_cinder', 'story_fen', 'story_frost'], run: ['story']},
  'iq-m5-353': {what: 'monsters on their rounds: a patrol heard coming and waited for, and one walking into the party', topics: [], battle: ['patrolSeen', 'patrolReady', 'patrolMet', 'patrolBraced']},
  'iq-m5-327': {what: 'a fight\'s opening: the party seeing the foes first and readying, and caught by an ambush or a charge; the Cult\'s fires seen near a town a day before its raid; a squad that took up an urgent notice', topics: ['cult_fires', 'squad_urgent'], battle: ['openSeen', 'openReady', 'openCaught', 'openBraced']},
  'iq-m5-308': {what: 'grander late skills and foes: a grand skill cast beside a friend, and the caster\'s answer', topics: [], battle: ['grandSeen', 'grandBack']},
  'iq-m5-301': {what: 'the turning year: winter, the thaw, harvest and summer in play; a themed season and its colours earned', topics: ['yearpart', 'themed']},
  'iq-m5-300': {what: 'hero stats (the Company\'s strongest, quickest, most learned, steadiest and hardiest) and loyalty (a hero who asks to be heard, and the answer)', topics: ['stats', 'loyal']},
  'iq-m5-299': {what: 'Hollow Rifts (one torn open, the hardest kind, closed by the Company or another guild), the mythic grades opening, guild raids of three parties and enemies that adapt', topics: ['rift', 'mythic', 'graid', 'adapt'], wall: ['rift_open', 'rift_closed']},
  'iq-m5-291': {what: 'guilds together: a pact sworn, held or cooling, an ally\'s call, what was shared with an ally (a joint run, a town held, a caravan, the hall defended, a raid ridden, a hunt), the waiting room\'s listings, the coalition against a Nemesis', topics: ['pact', 'ally_call', 'together_done', 'waiting_room', 'coalition'], wall: ['pact_offer', 'pact_sworn', 'pact_broken', 'held_town', 'caravan_done', 'coalition']},
  'iq-m5-269': {what: 'each place\'s own inn, tavern and market: the sign, the house\'s name, the fittings and the stalls', topics: ['own_place']},
  'iq-m5-276': {what: 'raiding rival halls: the warband riding and inside, a raid won or beaten off, a truce, the walls raised, the hall after a raid on it, the insurers paying back, a relic ransomed home, a sellsword band hired and riding; the rivals\' posts about it', topics: ['war_ride', 'war_after', 'war_truce', 'war_walls', 'war_aftermath', 'war_hall', 'war_table', 'war_insure', 'war_ransom', 'war_sellswords'], wall: ['raided_by', 'beat_raid']},
  'iq-m5-285': {what: 'the camp struck before the Company sets out: a word as they start to pack', leave: true},
  'iq-m5-310cg': {what: 'the collections catching up with M6: a great beast\'s curio or relic carried home, a beast\'s head won back off a rival\'s wall, a deed of War, Beasts or Together; and the Rifts and the mythic grades (CG2): a Rift\'s relic or curio, a hardest Rift\'s heart-shard, a legendary skill learned past Grade VIII, a deed of the Rifts', topics: ['coll_find', 'coll_rift']},
  'iq-m5-311': {what: 'the treasure room by what it holds: the open gold heaped high, the room near bare, a raid just carried off its share, every lock slot holding a piece; the quartermaster at his strongbox', topics: ['vault_fill']},
  'iq-m5-342': {what: 'the treasure room as a grand vault: the gold cast in bars once the pallets are full, the great door stood open, the finest pieces on show below', topics: ['vault_grand']},
  'iq-m5-312': {what: 'tomes and deeds: a mastery tome found, read, or waiting on the archive shelf, and a deed of legend done', topics: ['tome_deed']},
  'iq-m5-289a': {what: 'healing, wards and songs that reach a friendly party fighting beside the Company, and their healers helping ours; a scouted raid met at the gate', battle: ['friendHeal', 'friendThanks'], raid: ['turnout', 'hold', 'rear', 'back']},
  'iq-m5-309': {what: 'the south filled: a city\'s own way into its dungeons (Highmoor\'s and Saltmere\'s), gone down and come up by; sights by the roads the Company stops at, and the hamlets of Stoneacre, Kellbridge, Saltcote, Hythe Cross, Westmarch End and Withy Holme', topics: ['city_way', 'sight', 'hamlet']}
};
FEATURES['R10c'] = {what: 'a master turning at a mark of its health into its next phase: the call as it turns and a friend\'s answer', topics: [], battle: ['phaseCall', 'phaseBack']};
FEATURES['iq-m5-352'] = NORTH_FEATURE; FEATURES['iq-m5-426'] = NEW_FEATURE;
FEATURES['m6-8'] = NORTH_DEEP_FEATURE;
FEATURES['g21'] = NORTH_SET_FEATURE;
FEATURES['g25'] = MYTHIC_SET_FEATURE;
FEATURES['g23'] = NORTH_SET2_FEATURE;
FEATURES['g22'] = NORTH_UQ_FEATURE;
FEATURES['iq-m5-353'] = {what: 'the Armoury Plan\'s southern part: a named epic, masterwork, unique or a guild\'s taken arms worn; a great beast\'s part at the forge and the Great Hunt; an early or a Rift set found', topics: ['renowned_piece', 'beast_forge', 'set_found']};
/* each situation's slots as it can stand, one set for every sub-key its lines carry: the policing forces each on in turn
   and reads what is said (tools/police/naturaltalk.mjs sampleSituations) */
/* asks between allies, the Guild Tourney and raiders in force (iq-m5-344): the lines kept private, counts only in the notes */
const togT = g => (g.realm && g.realm.together) || {};
const onNow = (g, X) => X && (g.clock || 0) < (X.until || 0) ? X : null;
const guestNow = g => onNow(g, togT(g).guest);
const drillNow = g => onNow(g, togT(g).train);
const campShared = g => onNow(g, togT(g).campShare);
const ballAlly = g => togT(g).ballGuest || null;
const tCur = g => { const T = g.realm && g.realm.tourney; return T && T.cur ? T.cur : null; };
const tSoon = g => { const C = tCur(g); return C && !C.done && C.ours ? C : null; };
const tAfter = g => { const C = tCur(g), d = Math.floor((g.clock || 0)/DAY) + 1; if (!C || !C.done || !C.ours || d - C.day > 3 || tWatch(g) || (C.tell && C.tell.length)) return null; return {k: C.champ === 'us' ? 'champ' : C.rounds.some(r => r.us && r.won) ? 'fair' : 'out'}; };
/* the tourney watched live (iq-m5-349): a bout of ours before the crowd now ('on'), or between two of them after a win ('won');
   at the hall the word comes by the heralds' runners, in Highmoor the crowd sees it */
const tWatch = (g, o) => { const C = tCur(g), now = g.clock || 0; if (!C || !C.done || !C.show) return null; const S = C.show, ours = (C.rounds || []).filter(r => r.us);
  const i = S.findIndex(s => now >= s.start && now <= s.start + s.time + 2), here = o && o.place === 'highmoor';
  const low = n => String(n || 'the other guild').replace(/^The /, 'the ');
  if (i >= 0) return {k: here ? 'onhere' : 'on', foe: low(S[i].o.vars && S[i].o.vars.foe), round: (S[i].o.vars && S[i].o.vars.round) || 'the first round'};
  const j = S.findIndex(s => s.start > now); if (j > 0 && ours[j - 1] && ours[j - 1].won) return {k: here ? 'wonhere' : 'won', foe: low(S[j].o.vars && S[j].o.vars.foe), round: (S[j].o.vars && S[j].o.vars.round) || 'the next round'};
  return null; };
const forceRaid = g => { const R = g.realm && g.realm.raids, P = R && (R.plan || R.live); if (!P || P.cult || P.joint) return null;
  const q = (((g.realm.rivals || {}).list) || []).find(z => z.id === P.by); return q && (q.heroes || []).length >= 24 ? {} : null; };
TOPICS.push(
  {id: 'ally_guest', feat: ['iq-m5-344'], where: 'hall', w: 1.2, live: g => guestNow(g) ? {} : null,
    say: L('calm|Our guest knows how to hold a sword. Good to see.', 'Their blade stands the watch with ours tonight.', 'wry|A stranger in the barracks and nobody\'s stolen anything yet.', 'They drill differently over there. Worth watching.', 'merry|Friends in the hall. It feels a bigger place.'),
    ex: L(['Who\'s the newcomer at the gate?', 'One of our allies\'. Here a day, standing the watch.'], ['Will they fight if raiders come?', 'They said so. I believe them.'], ['Picked up anything from them?', 'A better way to hold a shield. Ask me tomorrow.'])},
  {id: 'ally_drill', feat: ['iq-m5-344'], where: 'hall', w: 1.2, live: g => drillNow(g) ? {} : null,
    say: L('My arms ache. Their drillmaster doesn\'t stop.', 'wry|A week of drill with friends. Friends who hit hard.', 'calm|Training beside another guild sharpens everyone.', 'They\'ve a trick with the off hand I want to learn.', 'merry|Good sparring. Better company.'),
    ex: L(['How\'s the drill going?', 'Sore and slower than them. For now.'], ['Do they know their business?', 'They do. So do we, by the end of the week.'], ['Why train with them?', 'They learn from us, we learn from them. Fair trade.'])},
  {id: 'ally_camp', feat: ['iq-m5-344'], where: 'town,camp', w: 1, live: g => campShared(g) ? {} : null,
    say: L('Their tents beside ours. Half the cost and twice the fires.', 'calm|A camp shared with friends is a camp well kept.', 'wry|Their cook is better than ours. Don\'t tell ours.', 'Good to have allies at the camp when the night comes.'),
    ex: L(['Whose tents are those?', 'Our allies\'. We share the camp a few weeks.'], ['Is it safe, sharing?', 'Safer. More eyes on the dark.'])},
  {id: 'ally_ball', feat: ['iq-m5-344'], where: 'hall,town', w: .9, live: g => ballAlly(g) ? {} : null,
    say: L('Our allies are coming to the next ball with us.', 'merry|We\'ll have friends on the floor at the ball this time.', 'wry|I suppose I\'ll have to dance now.', 'Arriving with allies makes the houses take notice.'),
    ex: L(['Who\'s coming to the ball?', 'Us, and our allies with us.'], ['Do they dance well?', 'Better than you. That\'s not hard.'])},
  {id: 'tourney_soon', feat: ['iq-m5-344'], where: 'hall,town', w: 1.3, live: g => tSoon(g) ? {} : null,
    say: L('The Guild Tourney\'s cried at Highmoor. Our four ride soon.', 'tense|Four against four, before the whole tiltyard.', 'wry|Polish the armour. The crowd judges the shine first.', 'Eight guilds. One cup. We\'ll see.', 'calm|Yield when beaten, they say. Nobody wants a death at a tourney.'),
    ex: L(['Who\'s riding for us?', 'The four the Steward picked. Good choices.'], ['Can we win it?', 'If we keep our feet together, we can.'], ['What\'s the prize?', 'A cup for the trophy hall and a banner for ours.'])},
  {id: 'tourney_after', feat: ['iq-m5-344'], where: 'hall,town', w: 1.6, live: g => tAfter(g),
    say: L('champ|The cup\'s ours! Champions of the Guild Tourney!', 'champ|merry|A new banner for the hall. Hang it high.', 'champ|They\'ll talk about that final in Highmoor for a season.', 'fair|We won a bout or two. Not bad for the tiltyard.', 'fair|calm|Went out with honour. Next season, further.', 'out|grim|Out in the first round. Bruised and quiet.', 'out|They were better on the day. We\'ll drill.'),
    ex: L(['champ|Did you see the final?', 'Every blow. They never gave ground.'], ['champ|Where does the cup go?', 'The trophy hall. By the door, where everyone sees it.'], ['fair|How far did they get?', 'Further than most. Not as far as they wanted.'], ['out|Anyone hurt?', 'Bruises and pride. Both mend.'])},
  {id: 'tourney_watch', feat: ['iq-m5-349'], where: 'hall,town', w: 1.9, live: (g, o) => tWatch(g, o),
    say: L('on|They\'ll be in the tiltyard about now. Against {foe}.', 'on|tense|Somewhere in Highmoor our four are fighting {round}. I can\'t sit still.', 'on|wry|Osric\'s pretending to read. He\'s been on the same page an hour.', 'on|calm|Nothing to do but wait for the runner.',
      'onhere|tense|There they are, under our colours. Keep your feet, all of you!', 'onhere|merry|Listen to that crowd! They know our banner here.', 'onhere|Shields up, together. That\'s how we drilled it.', 'onhere|wry|I\'d be in there myself if they\'d let me.',
      'won|merry|The runner says they took it! Next, {foe} for {round}.', 'won|They won the bout. Now {foe}, and nobody rests.', 'won|calm|One bout won. Water, a breath, and back out.',
      'wonhere|merry|One bout down! Here comes {foe} for {round}.', 'wonhere|tense|They won, but {foe} looks fresher.', 'wonhere|wry|They took that one. My voice won\'t last the day.'),
    ex: L(['on|Any word from Highmoor?', 'Not yet. They\'re fighting {round} as we speak.'], ['on|Who are they up against?', '{foe}. Four of their best.'], ['onhere|Can you see our four?', 'There, by the barrier. Under our colours.'], ['onhere|Are they winning?', 'Too close to say. Watch the shields.'],
      ['won|Did they win the first?', 'They did. {foe} next, for {round}.'], ['wonhere|Is that it, then?', 'One down. Next, {foe} for {round}.']),
    folk: L('on|The guilds are at it in the tiltyard. You can hear it from here.', 'on|Half the city\'s gone to watch the tourney.', 'onhere|Four against four, and the «G» under their colours. Come and see!', 'onhere|The crowd\'s roaring for the «G»! Hurry, or you\'ll miss it.', 'wonhere|The «G» took their bout! They fight {foe} next.', 'won|Word is the «G» won their bout in the tiltyard.')},
  {id: 'ashfall', feat: ['ashfall-war'], where: 'hall,town', w: 2.2, live: g => ashTalk(g),
    say: L('gather|tense|Ashgrave\'s been seen over the Cinder Reach. The whole Cult\'s marching with him.', 'gather|grim|Highmoor\'s calling every blade in the realm to its walls.', 'gather|They say his wings shadow a whole village when he passes.', 'gather|calm|We cleared the Crypt for this. Now we finish it.',
      'march|tense|We march on Highmoor. Sharpen everything twice.', 'march|wry|Three lines of earthworks and a dragon. I\'ve had quieter weeks.', 'march|Knights of every house, the town militias, our squads. A real army, for once.',
      'lost|grim|We lost the field. Towns burned behind us.', 'lost|He\'ll come back. And he\'ll know how we fought him.', 'lost|tense|Next time, the wings first. Or the jaw. Something different.', 'lost|calm|Nobody died. That\'s the one mercy of it.',
      'won|merry|The Old Flame is dead. I watched the heart go dark.', 'won|They\'re singing about it in every tavern from here to Saltmere.', 'won|calm|His skull\'s in the trophy hall. I still can\'t walk past it without looking.', 'won|wry|I\'ll be telling that story until nobody can stand me.'),
    ex: L(['gather|Is it true about Ashgrave?', 'True enough. His host gathers on the north road.'], ['march|How many are coming with us?', 'Every squad at home, our allies, and the realm\'s own.'], ['lost|What did he burn?', 'Too much. We\'ll rebuild, and we\'ll go again.'], ['won|Was it the heart that did it?', 'The heart. After every part of him was broken.']),
    folk: L('gather|The dragon\'s coming for Highmoor. Lock your doors.', 'gather|Every guild in the realm\'s been called to the walls.', 'march|The «G» marched for Highmoor this morning. Gods keep them.', 'lost|The host burned half the villages north of the capital.', 'won|The «G» killed the Old Flame! Drinks are on the house!')},
  {id: 'raid_force', feat: ['iq-m5-344'], where: 'hall', w: 1.8, live: g => forceRaid(g),
    say: L('tense|They\'re not sending a party. They\'re sending a war band.', 'grim|A great guild\'s whole strength, riding on our gate.', 'tense|Every hand who can hold a blade, to the walls.', 'Their best is leading them. We know the name.', 'grim|If help can\'t reach us in time, we hold with who\'s here.'),
    ex: L(['How many are coming?', 'Parties of them. More than we\'ve ever seen at the gate.'], ['Will the squads get back?', 'The ones near enough. Osric\'s sent riders.'], ['Can we hold that many?', 'We hold the gate. Nobody dies for a vault.'])});

export const SAMPLES = {
  tryout: ['won', 'lost', 'even'].map(k => ({k, new: 'Ivo', old: 'Hale'})),
  night_orders: ['deep', 'one', 'build', 'rest', 'done', 'missed'].map(k => ({k, site: 'the Tidewall Forts'})),
  road_word: [{k: 'toll'}, {k: 'poachers'}, {k: 'deserters'}, {k: 'mud'}, {k: 'rivalblock'}],
  beast_held: [{k: 'theirs', beast: 'the Thornback', by: 'The Iron Wolves'}, {k: 'ours', beast: 'Greymaw', by: ''}],
  squad_name: [{squad: 'No Quarter', chief: 'Halvard'}], squad_renamed: [{squad: 'Grave Tidings', was: 'No Quarter'}], old_doors: [{site: 'the Siege Cistern'}], far_door: [{site: 'the Refectory of Saint Oll', tale: 'there are still forty candles burning down that old lead mine'}], far_won: [{site: 'the Refectory of Saint Oll'}], door_key: [{site: 'the Siege Cistern', key: 'key to the cistern lid'}],
  town_prosper: [{k: 'up', place: 'Saltmere'}, {k: 'rich', place: 'Saltmere'}, {k: 'new', place: 'Saltmere'}], work_beacon: [{place: 'Coldwater'}], work_priest: [{place: 'Fenwick'}], hall_finish: [{k: 'rest', thing: 'feather mattresses', room: 'barracks'}, {k: 'work', thing: 'great bellows', room: 'forge'}, {k: 'show', thing: 'watch bell', room: 'trophy hall'}],      // (iq-m5-341)
  ally_guest: [{}], ally_drill: [{}], ally_camp: [{}], ally_ball: [{}], tourney_soon: [{}], tourney_after: [{k: 'champ'}, {k: 'fair'}, {k: 'out'}], raid_force: [{}],      // (iq-m5-344)
  tourney_watch: ['on', 'onhere', 'won', 'wonhere'].map(k => ({k, foe: 'the Gilded Horn', round: 'the half-final'})),      // (iq-m5-349)
  ashfall: ['gather', 'march', 'lost', 'won'].map(k => ({k})),      /* (the Ashfall War) */
  colours_known: [{k: 'known', who: 'Wren', place: 'Saltmere'}, {k: 'famous', who: 'Wren', place: 'Saltmere'}], colours_new: [{k: 'fresh'}, {k: 'learning'}], colours_home: [{k: 'dressed'}, {k: 'proud'}, {k: 'marred'}],
  joint_raid: [{}], steward_calls: [{}], calls_board: [{}], open_call: [{}], steward_joined: [{}], joint_raid_after: [{k: 'held'}, {k: 'lost'}],      // (iq-m5-337a)
  patrol_watch: [{}], patrol_morning: [{}], patrol_afternoon: [{}], patrol_evening: [{}], patrol_cold: [{}], patrol_night: [{}], patrol_wet: [{}], patrol_raid: [{}], patrol_build: [{}],      // (the guild's guards, iq-m5-336a)
  packs: ['hungry', 'draughts', 'low', 'drank'].map(k => ({k})),
  unending_rose: [{k: 'new'}, {k: 'stands'}],
  climbing: [{k: 'on', way: 'the Spire', n: '3'}, {k: 'record', floor: '14'}, {k: 'warden', floor: '20'}],
  tower_turned: [{k: 'turned'}, {k: 'far', floor: '114'}],
  tower_odd: [{k: 'ambush', floor: '14'}, {k: 'hunted', floor: '27'}, {k: 'lost', floor: '33'}, {k: 'others', floor: '18'}],
  tower_title: [{k: 'titled', who: 'Wren', title: 'the Cloudwalker', way: 'the Spire'}],
  own_far: [{k: 'beyond', who: 'Brann'}, {k: 'myth', who: 'Brann'}],
  epic_rest: ['alone', 'under', 'colony', 'herders', 'high', 'wood', 'city', 'fishers', 'diggers', 'stars', 'fen', 'wall'].map((k, i) => ({k, how: i % 2 ? 'hard' : 'easy', back: i % 3 ? 'new' : 'again'})),
  war_camp: ['muster', 'eve', 'won', 'lost'].map(k => ({k})),
  beast_life: ['watch', 'night', 'after'].map(k => ({k})),
  foot_life: [{k: 'stone', guild: 'Blackhorn'}, {k: 'upstair', guild: 'Blackhorn'}, {k: 'season'}, {k: 'supper'}, {k: 'lift'}],
  foot_pavilions: [{k: 'raider', guild: 'Blackhorn'}, {k: 'trader', guild: 'Blackhorn'}, {k: 'builder', guild: 'Blackhorn'}, {k: 'glory', guild: 'Blackhorn'}],
  climb_together: [{k: 'room', guild: 'Blackhorn'}, {k: 'with', guild: 'Blackhorn'}, {k: 'shared', guild: 'Blackhorn', floor: '14'}, {k: 'rivals', guild: 'Blackhorn', floor: '22'}],
  ascended: [{k: 'height', who: 'Brann'}, {k: 'ascended', who: 'Wren'}, {k: 'ranks', who: 'Odrin'}],
  asc_echo: [{k: 'waits', who: 'Brann'}, {k: 'closed', who: 'Wren'}],
  ash_web: [{k: 'cell', cell: 'the Ash Camp at Redwater'}, {k: 'scheme', cell: 'the Ash Camp at Redwater'}, {k: 'landed'}, {k: 'broke', cell: 'the Ash Camp at Redwater'}, {k: 'herald'}, {k: 'preacher'}, {k: 'over'}],
  emeritus_rides: [{k: 'before'}, {k: 'after'}], emeritus_abed: [{k: 'abed'}], line_chosen: [{k: 'few'}, {k: 'called'}],
  seat_move: [{k: 'building'}, {k: 'convoy'}, {k: 'done'}],
  great_star: [{}], epic_north: ['rush', 'dugout', 'storm', 'starwatch', 'plates', 'rival', 'walls', 'strike', 'lowest', 'lump', 'vigil', 'sheet', 'lights', 'cracking', 'runestone', 'cityouter', 'citystair', 'hungerhowe', 'jarl', 'frozenship', 'edge', 'crowned', 'longnight', 'homecoming'].map(k => ({k})),
  epic_grown: [...GROWN_STAGES].map(k => ({k})),
  chapter_here: ['new', 'up', 'grown', 'grand'].map(k => ({k, place: 'Saltmere'})),
  free_hands: [{k: 'saved'}, {k: 'savedo', who: 'Wren'}, {k: 'set'}, {k: 'seto'}],
  founder_moment: [['hawk', 'Wren'], ['hawko', 'Wren'], ['lore', 'Odrin'], ['loreo', 'Odrin'], ['unb', 'Brynja'], ['unbo', 'Brynja'], ['call', 'Brann'], ['callo', 'Brann'], ['grow', 'Wren'], ['growo', 'Wren']].map(([k, who]) => ({k, who})),
  exalted_worn: [{k: 'own'}, {k: 'other', who: 'Wren'}],
  slot_open: [{k: 'five', who: 'Wren'}, {k: 'six', who: 'Wren'}, {k: 'fivem', who: 'Wren'}, {k: 'sixm', who: 'Wren'}],
  beaten_down: [{k: 'beast', beast: 'Greymaw'}, {k: 'giant', beast: 'the giant'}],
  fought_together: [{k: 'won', with: 'the Gilded Horn'}, {k: 'lost', with: 'the Gilded Horn'}, {k: 'raidwon', with: 'the Gilded Horn'}, {k: 'raidlost', with: 'the Gilded Horn'}, {k: 'lobby', with: 'the Gilded Horn'}],
  beast_sent: [{k: 'company', beast: 'the Thornback'}, {k: 'squads', beast: 'the Thornback'}, {k: 'room', beast: 'the Thornback'}],
  learner: [{k: 'picked', b: 'Tamsin'}, {k: 'road', b: 'Tamsin'}, {k: 'grown', b: 'Tamsin'}, {k: 'back', b: 'Tamsin'}, {k: 'hurt', b: 'Tamsin'}],
  known: [{k: 'n', s: 'Miller\'s Barrow'}, {k: 'bar', s: 'Miller\'s Barrow'}], misfit: ['left', 'fought', 'won'].map(k => ({k, s: 'Miller\'s Barrow', m: 'Skarl the Crag Drake'})),
  bring_along: [{k: 'askedguild'}, {k: 'askedown'}, {k: 'roadguild'}, {k: 'roadown'}],
  gear_rider: [{k: 'rider'}, {k: 'captain', who: 'Halvard'}, {k: 'grow'}],
  quarter_lit: [{k: 'ruin'}, {k: 'doors'}, {k: 'lanes'}, {k: 'grand'}],
  war_ride: [{k: 'ride', rival: 'The Gilded Horn'}, {k: 'inside', rival: 'The Gilded Horn'}], war_after: [{k: 'won', won: true, rival: 'The Gilded Horn'}, {k: 'lost', won: false, rival: 'The Gilded Horn'}], war_truce: [{rival: 'The Gilded Horn'}],
  mess_meal: [{k: 'meal'}, {k: 'after'}], mon_stir: [{k: 'sent', site: 'Miller\'s Barrow'}, {k: 'short', site: 'Miller\'s Barrow'}, {k: 'many', site: 'Miller\'s Barrow'}, {k: 'come', site: 'Miller\'s Barrow'}, {k: 'stir', site: 'Miller\'s Barrow'}, {k: 'march', site: 'Miller\'s Barrow'}], mon_after: [{k: 'wreck'}, {k: 'held', won: true}, {k: 'lost'}], mon_lost: [{k: 'taken', site: 'Miller\'s Barrow'}, {k: 'low'}, {k: 'bill'}],
  called_off: [{k: 'word', rival: 'The Silver Pact'}],
  guild_ranks: [{k: 'us'}, {k: 'them', guild: 'The Gilded Horn'}],
  guilds_work: [{k: 'many', guild: 'The Gilded Horn'}, {k: 'risen', guild: 'The Gilded Horn'}, {k: 'hurt', guild: 'The Gilded Horn'}],
  war_walls: [{k: 'raising'}, {k: 'done'}], war_hall: ['raider', 'trader', 'builder', 'glory'].map(k => ({k, rival: 'The Gilded Horn'})), war_table: [{k: 'plan'}, {k: 'ride'}], war_insure: [{k: 'paid', gold: 1200}], war_ransom: [{k: 'home', relic: 'The Drowned Bell', rival: 'The Gilded Horn'}], war_sellswords: [{k: 'hired'}, {k: 'ride', rival: 'The Gilded Horn'}], war_aftermath: [{k: 'lost', won: false, rival: 'The Gilded Horn'}, {k: 'held', won: true, rival: 'The Gilded Horn'}],
  heat_cleared: [{k: 'three', site: 'the Frost Vault'}, {k: 'five', site: 'the Frost Vault'}],
  sight_ask: [['gullhole', 'Gull Hole', 'Gullhaven', 'fisher takings drowned'], ['ninemaids', 'the Ring of the Nine Maids', 'Highmoor', 'ram wolves'], ['blacksands', 'the Wreck on Black Sands', 'Saltmere', 'hold scavengers'], ['wykehall', 'the Ruin of Wyke Hall', 'Thornby', 'book beasts'], ['ashlow', 'the Battle Field of Ashlow', 'Highmoor', 'ring robbers'], ['whitehorse', 'the White Horse on the Down', 'Ashcombe', 'hoof scour'], ['beaconhill', 'the Old Beacon Hill', 'Millbrook', 'fire watch'], ['drownedtower', 'the Drowned Church Tower', 'Reedmarsh', 'toll lights'], ['gulllighthouse', 'Gullhaven Lighthouse', 'Gullhaven', 'lamp wreckers'], ['stbrede', 'St Brede\'s Chapel', 'Varrow Mill', 'grave vigil'], ['pennythorn', 'the Penny Thorn', 'Dewpond', 'flock strings'], ['longfish', 'the Long Fish', 'Chalkminster', 'diggers measure'], ['rollinghut', 'the Rolling Hut', 'Ramsfold', 'night roll'], ['hillboat', 'the Boat on the Hill', 'Ramsfold', 'lamp tar'], ['mizmaze', 'the Mizmaze', 'Dewpond', 'child recut'], ['kitedown', 'Kite Down', 'Chalkminster', 'fell eye'], ['emptycage', 'the Empty Cage', 'Bellwether', 'shut hinge'], ['singingwall', 'the Singing Wall', 'Bellwether', 'quiet swarm']]
    .flatMap(([id, sight, town, ks]) => ks.split(' ').flatMap(k => ['asked', 'helped', 'beaten'].map(st => ({k: id + '_' + k, st, sight, town})))),
  sight: ['ninemaids', 'ashlow', 'kellwood', 'whitehorse', 'gulllighthouse', 'blacksands', 'beaconhill', 'drownedtower', 'slaggiant', 'wykehall', 'gullhole', 'stbrede', 'pennythorn', 'longfish', 'rollinghut', 'hillboat', 'mizmaze', 'kitedown', 'emptycage', 'singingwall'].map(k => ({k, sight: 'the Ring of the Nine Maids'})), hamlet: [['stoneacre', 'Stoneacre'], ['kellbridge', 'Kellbridge'], ['saltcote', 'Saltcote'], ['hythecross', 'Hythe Cross'], ['westmarch', 'Westmarch End'], ['withyholme', 'Withy Holme']].map(([k, place]) => ({k, place})),
  city_way: [{k: 'up', site: 'the Highmoor Sinks', way: 'the grate in Tanners\' Square', place: 'Highmoor'}, {k: 'near', site: 'the Highmoor Sinks', way: 'the grate in Tanners\' Square', place: 'Highmoor'}, {k: 'near', site: 'the Saltmere Sumps', way: 'the sluice under the fish market', place: 'Saltmere'}],
  own_place: ['port', 'fen', 'mine', 'frost', 'capital', 'lowland', 'weald'].map(k => ({k, inn: 'the Red Fox', Inn: 'The Red Fox', tavern: 'the Bell', place: 'Saltmere', lay: 'ring'})),
  let_go: ['friend', 'plain'].map(k => ({k, who: 'Halvard'})),
  annals: ['proud', 'hard', 'quiet'].map(k => ({k, month: 'Highsun, Year 1137'})), charter_preset: ['bold', 'careful', 'rich', 'rank', 'hands'].map(k => ({k})),
  master_ways: ['servants', 'ground', 'rite', 'ward', 'twin', 'last'].map(k => ({k, site: 'the Frost Vault'})),
  armour_look: [{k: 'own', piece: 'brigandine'}, {k: 'mate', piece: 'sallet', mate: 'Wren'}],
  tier_up: [{room: 'the forge'}], hall_proud: [{}], lodging_up: [{room: 'the Bunkhouse'}], ward_muster: [{}], ward_after: [{who: 'Gareth'}], great_guilds: [{guild: 'The Gilded Horn'}],
  story_salt: [{k: 'quay'}, {k: 'moonwater'}, {k: 'courier'}, {k: 'ledger'}], story_cinder: [{k: 'warmwind'}, {k: 'clinker'}, {k: 'assay'}, {k: 'slagsmoke'}, {k: 'shafts'}, {k: 'slaggate'}],
  story_fen: [{k: 'cords'}, {k: 'priory'}, {k: 'causeway'}, {k: 'knot'}], story_frost: [{k: 'skald'}, {k: 'passway'}, {k: 'wolfsgate'}, {k: 'ridge'}],
  bell_rung: [{town: 'Greywater', by: 'The Gilded Horn'}], cult_fires: [{town: 'Fenwick'}], squad_urgent: [{squad: 'No Quarter', site: 'the Sunken Crypt'}], bridge_wash: [{near: 'Fenwick', k: 'mending'}, {near: 'Fenwick', k: 'mended'}], ferry_bell: [{ferry: 'Fenwick Ferry'}],
  gull_back: [{k: 'calm'}, {k: 'rough'}, {k: 'cave'}], fitted: [{place: 'Saltmere'}], wake_mark: [{place: 'Millbrook', saint: 'Saint Aldric'}],
  finder: [{k: 'leaving', guild: 'The Gilded Horn', ours: 'company'}, {k: 'away', guild: 'The Gilded Horn', ours: 'company'}, {k: 'away', guild: 'The Gilded Horn', ours: 'company', s: 'stand', stand: 'Halvard'}, {k: 'away', guild: 'The Gilded Horn', ours: 'company', s: 'standing'}, {k: 'soon', guild: 'The Gilded Horn', ours: 'hall'}, {k: 'queued'}],
  worked: [{land: 'fen'}, {land: 'cinder'}], water: [{}], kit: [{}],
  tac_plan: [{lead: 'Brann'}], beds: [{lodge: 'the bunkhouse', full: true}], muster: [{cap: 'Halvard', order: 'roads', n: 4}],
  waits: [{k: 'request', rival: 'The Gilded Horn'}, {k: 'path'}], scenes: [{place: 'Greywater'}], displays: ['armoury', 'apothecary', 'smithy', 'jeweller', 'tailor', 'bakery', 'tradepost'].map(k => ({k, place: 'Saltmere'})),
  epic_ask: [{}], epic_on: [{low: 'the light'}, {low: null}], epic_done: [{}],
  tenant_news: [{site: 'the Sunken Crypt', k: 'wrong'}, {site: 'the Sunken Crypt', k: 'heard'}],
  road_tale: ['bandits', 'bridge', 'quick'].flatMap(kind => ['true', 'false', 'heard'].map(k => ({road: 'the road north-west of Greywater', k, kind}))),
  vault_fill: ['full', 'thin', 'raided', 'locked'].map(k => ({k})), vault_grand: [{k: 'bars'}, {k: 'door'}], comm_deed: [{k: 'deed'}], coll_find: [{k: 'relic', beast: 'the Rimehorn'}, {k: 'curio', beast: 'the Thornback'}, {k: 'head', beast: 'Greymaw'}, {k: 'deed'}], coll_rift: [{k: 'relic', rift: 'the Violet Rift'}, {k: 'curio', rift: 'the Violet Rift'}, {k: 'heart', rift: 'the Violet Rift'}, {k: 'skill'}, {k: 'deed'}],
  comm_deed: [{k: 'deed'}],
  tome_deed: [{k: 'found'}, {k: 'read'}, {k: 'deed'}, {k: 'shelf'}],
  yearpart: ['winter', 'thaw', 'harvest', 'summer'].map(k => ({k})), themed: [{k: 'on'}, {k: 'got'}], stats: ['str', 'dex', 'int', 'wil', 'vit'].map(k => ({k, mate: 'Wren'})), loyal: ['ask', 'word', 'raise', 'no'].map(k => ({k, mate: 'Halvard'})), mythic: [{k: 'nine'}, {k: 'ten'}], adapt: [{k: 'up', fam: 'undead', more: 'archers'}, {k: 'fade', fam: 'undead', more: 'archers'}], graid: ['set', 'won', 'shut', 'lost'].map(k => ({k, ward: 'the Deep Wards of Miller\'s Barrow', with: 'the Gilded Horn and the Brass Owls'})),
  rift: [{k: 'open', rift: 'the Violet Rift'}, {k: 'hard', rift: 'the Violet Rift'}, {k: 'ours', rift: 'the Violet Rift', by: ''}, {k: 'theirs', rift: 'the Violet Rift', by: 'The Gilded Horn'}],
  keepsake: ['bellrope', 'ninthlamp', 'glenleaf', 'caravanseal', 'starshard', 'wardknot'].map(k => ({k, who: 'Wren', item: 'a keepsake'})),
  land_guilds: [{k: 'downs', guild: 'The Long Ditch'}],
  downs_people: ['lowon', 'lowoff', 'topwateron', 'topwateroff', 'thirdstoneon', 'thirdstoneoff', 'fair'].map(k => ({k, flock: 'the Beacon', shepherd: 'Joan Yarrow'})),
  north_guilds: [{k: 'frostwold', guild: 'The Rime Oath'}, {k: 'starfall', guild: 'The Starfall Claim Company'}, {k: 'pass', guild: 'The Rime Oath'}],
  elder_north: ['ram', 'tusk', 'elk', 'serpent'].map(k => ({k, place: 'Frostwold'})),
  beast_near: ['here', 'far', 'hunt'].map(k => ({k, beast: 'the Thornback', Beast: 'The Thornback', place: 'Ashcombe'})), yard_walls: ['port', 'fen', 'mine', 'frost', 'capital', 'lowland', 'weald'].map(k => ({k, place: 'Saltmere'})), homes_here: ['port', 'fen', 'mine', 'frost', 'capital', 'lowland', 'weald'].map(k => ({k, place: 'Saltmere'})), open_ground: ['farm', 'wood', 'weald', 'fen', 'hills', 'frost', 'ash', 'shatter', 'coast', 'burnt'].map(k => ({k})), beast_four: ['drake', 'bruin', 'ironshell', 'loom'].map(k => ({k, place: 'Ashcombe'})), beasts_many: [{k: 'two', n: '2', a: 'the Gallows Drake', b: 'Old Bruin'}, {k: 'many', n: '4', a: 'Mother Loom', b: 'the Ironshell'}], phoenix: ['near', 'risen', 'flame', 'nest', 'fell'].map(k => ({k, place: 'Cinderhold'})), pact: ['sworn', 'held', 'cool'].map(k => ({k, ally: 'the Gilded Horn', Ally: 'The Gilded Horn'})), ally_call: ['hold', 'caravan', 'asked', 'sledge', 'fire'].map(k => ({k, ally: 'the Gilded Horn', Ally: 'The Gilded Horn', town: 'Ashcombe'})), together_done: ['joint', 'held', 'caravan', 'defend', 'rode', 'hunt'].map(k => ({k, ally: 'the Gilded Horn', Ally: 'The Gilded Horn'})), waiting_room: [{k: 'hunt', host: 'the Gilded Horn', Host: 'The Gilded Horn', place: 'Ashcombe'}, {k: 'joint', host: 'the Gilded Horn', Host: 'The Gilded Horn', place: 'the Sunken Crypt'}], coalition: ['feud', 'won', 'broken'].map(k => ({k, foe: 'the Black Lantern', Foe: 'The Black Lantern'})), beast_rank: [{k: 'top', hero: 'Brynja', by: '', beast: 'the Thornback', healer: 'Brann'}, {k: 'theirs', hero: 'Ser Hale', by: 'the Gilded Horn', beast: 'the Ossuary Colossus', healer: 'Brann'}, {k: 'lost', hero: 'Wren', by: '', beast: 'Greymaw', healer: ''}], beast_slain: [{k: 'ours', beast: 'the Thornback', by: ''}, {k: 'theirs', beast: 'the Thornback', by: 'The Gilded Horn'}, {k: 'giant', beast: 'the Ossuary Colossus', by: ''}],
  afloat: ['pirates', 'overboard', 'fogbank', 'passenger', 'fishing', 'squall', 'stowaway', 'seabeast', 'harbourtoll', 'stranded'].map(ev => ({ev})),
  epic_waits: [{story: true, season: false}], epic_trailhead: [{place: 'Cragfoot'}], epic_journey: [{road: 'the Greenway'}], epic_larkspire: [{}], epic_makers: [{item: 'The Bow That Sings'}], epic_skyiron: [{k: 'piece'}], epic_runner: [{}], epic_joining: [{name: 'Maud Ferrers'}],
  refill: [{site: 'the Sunken Crypt', coming: true}], tale: [{site: 'the Sunken Crypt', wrong: 'worse'}, {site: 'the Sunken Crypt', wrong: 'better'}, {site: 'the Sunken Crypt', wrong: null}],
  pursuit: [{mate: 'Wren', doing: 'out on the ice, fishing'}], stress_self: [{edge: true}], stress_mate: [{mate: 'Odrin'}],
  nerve: [{k: 'fear', fear: 'the dark'}, {k: 'honour'}, {k: 'virtue'}], deeds: [{k: 'deed'}, {k: 'fame'}], follow: [{k: 'hunt'}, {k: 'howe'}],
  country: [{season: 'spring'}, {season: 'summer'}, {season: 'autumn'}, {season: 'winter'}, {season: 'summer', port: true}], ride: [{mode: 'coach'}, {mode: 'boat'}, {mode: 'ship'}],
  set_whole: [{who: 'Brann', set: 'the Oathbound'}],
  renowned_piece: ['named', 'mw', 'unique', 'arms'].map(k => ({k, who: 'Wren', piece: 'the Wildfowler\'s Bow'})), beast_forge: [{k: 'part', beast: 'the Thornback'}, {k: 'made', who: 'Brann', piece: 'the Quillhide Coat'}, {k: 'hunt'}], set_found: [{k: 'early', set: 'the Greywater Watch'}, {k: 'rift', set: 'the Hollow Step'}],
  named_piece: [{who: 'Wren', piece: 'Fenstring', k: 'named'}, {who: 'Brann', piece: 'Rusted Mace', k: 'shabby'}],
  set_forge: [{k: 'made', who: 'Brann', set: 'the Oathbound', piece: 'Oathbound Helm'}, {k: 'refit', who: 'Brynja', set: 'the Oathbound', piece: 'Oathbound Cuirass'}, {k: 'renew', who: 'Wren', set: 'the Rimewalker', piece: 'Rimewalker Hood'}, {k: 'plan', who: 'Odrin', set: 'the Fenwitch\'s Weeds', piece: 'Fenwitch\'s Cowl'}],
  set_types: [{who: 'Odrin', path: 'Pyromancer', set: 'the Cinderborn', type: 'slayer'}, {who: 'Brynja', path: 'Ravager', set: 'the Oathbound', type: 'front line'}],
  sets: [{set: 'the Oathbound', k: 'found'}, {set: 'the Oathbound', site: 'Sixth Dawn', k: 'quest'}, {set: 'the Oathbound', k: 'whole'}],
  raid_coming: [{by: 'The Gilded Horn', cap: 'Halvard', road: true}, {by: 'The Gilded Horn', cap: null, road: false}], raid_after: [{by: 'The Gilded Horn', won: true}, {by: 'The Gilded Horn', won: false}],
  reunion: ['mend', 'company', 'loan', 'squad', 'standin', 'trip', 'epic'].flatMap(from => ['them', 'me'].flatMap(side => ['glad', 'worry', 'sober'].map(tone => ({side, who: 'Brynja', from, tone, stand: 'Halvard', guild: 'The Gilded Horn', squad: 'Grave Tidings', rec: {names: ['Brynja'], from, t: 0, since: 0}}))))};
Object.assign(SAMPLES, NEW_SAMPLES, NORTH_SAMPLES, NORTH_DEEP_SAMPLES, NORTH_SET_SAMPLES);
/* the guild's guards on their rounds (iq-m5-336a; the user: "a couple of guards ... that patrol the compound but greet people
   and some basic natural language"). Each situation: the heroes' own talk of them (say, ex), and the guards' greet (a nod
   or a word to whoever they pass), gex (a word in passing, the one passed answering) and hand (the watch handed over at
   the gate, the other answering). Read by view/hallmap.js guardWord; the lines private (counts only) */
const patrolOn = g => hallStage(g) >= 2, hourOf = g => Math.floor(((g.clock || 0) % DAY)/HOUR), nightOf = g => { const h = hourOf(g); return h >= 21 || h < 5; }, inHours = (g, a, b) => { const h = hourOf(g); return h >= a && h < b; };
export const GREET_HOURS = {morning: [5, 12], afternoon: [12, 17], evening: [17, 21]};      // (the words of the hour and when they may be said: tools/police/guards336a.mjs)
const winterOf = g => { try { const S = seasonAt(day(g)); return !!S && S.season === 'winter'; } catch (e){ return false; } };
const wetOf = g => { try { const W = weatherAt(g); return !!W && /rain|storm|snow|sleet/.test(W.k || ''); } catch (e){ return false; } };
TOPICS.push(
  {id: 'patrol_watch', feat: ['iq-m5-336a'], where: 'hall', w: .5, live: g => patrolOn(g) && !nightOf(g) ? {} : null,
    say: L('The guards have walked the lanes three times since breakfast. I counted.', 'Nice to have someone on the walls who isn\'t us.', 'The guard by the square nodded at me like I owed him money.', 'calm|Feels safer with someone walking the rounds.'),
    ex: L(['Do the guards ever sit down?', 'Not on their rounds. They\'ve a bench at the gate for after.'], ['Who pays the guards?', 'The Steward. Out of the upkeep, and he grumbles about it.'], ['Know the guard\'s name?', 'Ask. They like being asked.']),
    greet: L('All well?', 'Quiet so far.', 'Keeping busy?', 'Watch your step.', 'Nothing to report.', 'All in order?'),
    gex: L(['All quiet on your side?', 'Quiet as a chapel.'], ['Seen anything on the road?', 'Carts and crows, that\'s all.'], ['Long round today.', 'Every round\'s long by noon.'], ['Kitchen smells good.', 'Stew again, by the nose of it.'], ['Gate shut properly?', 'Checked it myself.']),
    hand: L(['Your watch. Nothing on the road.', 'Mine, then. Get some sleep.'], ['Gate\'s quiet. Lamps are lit.', 'Right. I\'ll take it from here.'], ['Fox by the east wall again.', 'I\'ll keep an eye out for it.'])},
  {id: 'patrol_morning', feat: ['iq-m5-336a'], where: 'hall', w: .7, live: g => patrolOn(g) && inHours(g, ...GREET_HOURS.morning) && !wetOf(g) ? {} : null,
    say: L('The morning guard had the gate open before the cook was up.', 'calm|Nice, hearing the guard wish everyone a good morning.', 'The guard\'s already done a full round and I\'m still on my porridge.'),
    ex: L(['Did the guard say good morning to you too?', 'To everyone. Even the hens.'], ['Early round today.', 'He likes to see the mist off the pond.']),
    greet: L('Morning.', 'Good morning.', 'Early start?', 'Morning. Sleep well?', 'Bright and early.', 'Morning to you.'),
    gex: L(['Morning. Kitchen fire lit yet?', 'Just about. Porridge soon.'], ['Morning. Dew\'s heavy today.', 'Soaked my boots already.'])},
  {id: 'patrol_afternoon', feat: ['iq-m5-336a'], where: 'hall', w: .7, live: g => patrolOn(g) && inHours(g, ...GREET_HOURS.afternoon) && !wetOf(g) ? {} : null,
    say: L('The afternoon round goes past the orchard. The guard always takes an apple.', 'wry|Saw the guard leaning on his halberd by the square. Hard work, that.', 'The guard waved at me from the wall walk this afternoon.'),
    ex: L(['Guard\'s slowed down since lunch.', 'Wouldn\'t you, in that harness?'], ['Afternoon round already?', 'He keeps time better than the bell.']),
    greet: L('Afternoon.', 'Good afternoon.', 'Warm one this afternoon.', 'Afternoon to you.', 'Slow afternoon.'),
    gex: L(['Afternoon. Had your lunch?', 'Just now. You?'], ['Afternoon. Long day still.', 'Halfway there.'])},
  {id: 'patrol_evening', feat: ['iq-m5-336a'], where: 'hall', w: .7, live: g => patrolOn(g) && inHours(g, ...GREET_HOURS.evening) && !wetOf(g) ? {} : null,
    say: L('The guard lights his lantern at the gate every evening, regular as the bell.', 'calm|Evenings, the guard walks slower. You can hear him humming.', 'The evening round goes past the tavern. He never stops in.'),
    ex: L(['Lantern\'s lit at the gate.', 'Evening round, then.'], ['Guard wished me a good evening.', 'He does that to everyone after supper.']),
    greet: L('Evening.', 'Good evening.', 'Evening. Supper good?', 'Evening to you.', 'Getting dark.'),
    gex: L(['Evening. Supper\'s on.', 'Save me a bowl.'], ['Evening. Lamps lit?', 'Every one along the lanes.'])},
  {id: 'patrol_cold', feat: ['iq-m5-336a'], where: 'hall', w: .6, live: g => patrolOn(g) && winterOf(g) ? {} : null,
    say: L('The guard\'s breath steams like a kettle on these rounds.', 'wry|Winter rounds. I\'d rather fight a troll.', 'Someone knitted the guard a scarf. Looks warm.'),
    ex: L(['Cold for the rounds today.', 'He\'s two cloaks on. I counted.'], ['Ice on the lanes this morning?', 'The guard put ash down by the gate.']),
    greet: L('Cold one.', 'Mind the ice.', 'Wrap up warm.', 'Bitter out.', 'Frost on the wall.'),
    gex: L(['Cold enough for you?', 'My fingers say yes.'], ['Ice by the well again.', 'I\'ll put ash on it.'])},
  {id: 'patrol_night', feat: ['iq-m5-336a'], where: 'hall', w: .5, live: g => patrolOn(g) && nightOf(g) ? {} : null,
    say: L('Saw the guard\'s lantern go past the window twice tonight.', 'calm|You can hear the guard\'s boots on the lane at night. I sleep better for it.', 'The night guard never yawns. I\'ve watched.'),
    ex: L(['Was that a lantern by the wall?', 'The night guard. Go back to sleep.'], ['Who\'s on the night watch?', 'One of the guild\'s guards, with a lantern and a halberd.']),
    greet: L('Late one.', 'Can\'t sleep?', 'Mind the dark.', 'All quiet.', 'Off to bed?', 'Lamp\'s low, careful.', 'Quiet night.'),
    gex: L(['Can\'t sleep either?', 'Not with this wind.'], ['Quiet night.', 'Let\'s keep it that way.'], ['Lantern needs oil.', 'Fetch some from the lodge.']),
    hand: L(['Long night. Nothing stirring.', 'Good. Get yourself fed.'], ['Owl on the gate post all night.', 'He\'s on our side, then.'])},
  {id: 'patrol_wet', feat: ['iq-m5-336a'], where: 'hall', w: .6, live: g => patrolOn(g) && wetOf(g) ? {} : null,
    say: L('The guard\'s soaked through and still walking the rounds.', 'wry|Wouldn\'t want the guard\'s job today.', 'Somebody take the guard a hot cup.'),
    ex: L(['Is the guard still out in this?', 'Under the gate lodge\'s eaves, last I saw.'], ['Rain\'s not stopping the rounds, then.', 'Not much stops the rounds.']),
    greet: L('Wet one.', 'Get under cover.', 'Mind the mud.', 'Rain\'s not letting up.', 'Keep dry.', 'Boots full of water.', 'Mind the puddles.'),
    gex: L(['Wet enough for you?', 'Wetter than the pond.'], ['Rain\'s easing, maybe.', 'You said that an hour ago.']),
    hand: L(['Bring your cloak. Wet as a ditch.', 'Brought two.'])},
  {id: 'patrol_raid', feat: ['iq-m5-336a'], where: 'hall', w: 1.4, live: g => patrolOn(g) && g.realm && g.realm.raids && !(g.realm.raids.plan || g.realm.raids.live || {mon: true}).mon ? {} : null,
    say: L('tense|The guards are walking the wall twice as often since the scouts came in.', 'tense|Raiders on the way, and the guards have their halberds out.', 'The guards say they\'ll hold the gate with the wardens.'),
    ex: L(['Are the guards ready?', 'They\'ve been ready since the scouts came in.'], ['Where do the guards go when it starts?', 'The gate. With the wardens.']),
    greet: L('Stay close to the hall.', 'Keep your eyes open.', 'Not long now.', 'Steady.', 'Get the children in.', 'Weapons to hand.'),
    gex: L(['Heard when they come?', 'Soon. Keep your boots on.'], ['Gate holding?', 'It\'ll hold.']),
    hand: L(['Watch the road. They\'re coming.', 'I know. I\'m ready.'])},
  {id: 'patrol_build', feat: ['iq-m5-336a'], where: 'hall', w: .6, live: g => patrolOn(g) && g.project ? {} : null,
    say: L('The guard keeps shooing people off the scaffolding.', 'The guards walk a new way round the building site every day.', 'Even the guards stop to watch the masons.'),
    ex: L(['Guards don\'t like the scaffolding much.', 'Hard to see over it.'], ['Is the site guarded at night?', 'The night guard walks past it every round.']),
    greet: L('Mind the scaffolding.', 'Keep clear of the stones.', 'Dusty work today.', 'Watch your head.', 'Masons hard at it.'),
    gex: L(['Masons finished for the day?', 'Not by the sound of it.'], ['Mind the ropes there.', 'I\'ve tripped on them twice.']),
    hand: L(['Site\'s shut. Tools locked away.', 'Good. I\'ll walk past it on each round.'])});
/* a guard's word (iq-m5-336a): kind 'greet', 'gex' or 'hand' from the situations live now; null when none */
/* every line a guard could say now of a kind (the policing's eyes) */
export function guardPool(g, kind){ const out = []; for (const T of TOPICS){ if (!(T.feat || []).includes('iq-m5-336a') || !T[kind]) continue; let v = null; try { v = T.live(g, {}); } catch (e){ v = null; } if (!v) continue; for (const s2 of T[kind]) out.push(parseLine(Array.isArray(s2) ? s2[0] : s2, T).text); } return out; }
export function guardWord(g, kind, r, seen){ const R = r || Math.random, pool = [];
  for (const T of TOPICS){ if (!(T.feat || []).includes('iq-m5-336a') || !T[kind]) continue; let v = null; try { v = T.live(g, {}); } catch (e){ v = null; } if (!v) continue;
    for (const s2 of T[kind]){ const a = Array.isArray(s2) ? s2 : [s2], P = parseLine(a[0], T), Q = a[1] != null ? parseLine(a[1], T) : null; if (seen && seen(P.text)) continue; pool.push({text: P.text, reply: Q ? Q.text : null, w: T.w, topic: T.id}); } }
  if (!pool.length) return null; let x = R()*pool.reduce((a, p) => a + p.w, 0); for (const p of pool){ x -= p.w; if (x <= 0) return p; } return pool[pool.length - 1]; }
/* counts only, for the notes and the policing (never the lines) */
export function bankCounts(){ const o = {topics: TOPICS.length, say: 0, ex: 0, folk: 0, keeper: 0, house: 0, leave: 0};
  for (const T of TOPICS) for (const k of ['say', 'ex', 'folk', 'keeper', 'house']) o[k] += (T[k] || []).length;
  for (const v of Object.values(LEAVE_SAY)) o.leave += v.length; return o; }

/* other guilds' calls and hostile guilds raiding together (iq-m5-337a): the lines kept private, counts only in the notes */
const jointPlan = g => { const P = g.realm && g.realm.raids && (g.realm.raids.plan || g.realm.raids.live); return P && P.joint && P.joint.length ? P : null; };
const saidLately = g => { const S = ((g.realm && g.realm.together) || {}).said || [], s = S[S.length - 1]; return s && (g.clock || 0) - (s.at || 0) < 2*DAY ? s : null; };
const openAsk = g => (((g.realm && g.realm.together) || {}).calls || []).some(c => !c.answer && c.open);
const joinedLately = g => { const s = saidLately(g); return s && s.room && s.yes; };
const jointAfter = g => { const L = g.realm && g.realm.raids && g.realm.raids.last, A = g.realm && g.realm.raids && g.realm.raids.after; return L && L.joint && A && (g.clock || 0) < (A.until || 0) ? {k: A.lost ? 'lost' : 'held'} : null; };
const roomBusy = g => (((g.realm && g.realm.together) || {}).room || []).length >= 2;
TOPICS.push(
  {id: 'joint_raid', feat: ['iq-m5-337a'], where: 'hall', w: 2.2, live: g => jointPlan(g) ? {} : null,
    say: L('tense|More than one banner out there. They\'ve come together this time.', 'grim|Two guilds who hate each other, riding as one. Against us.', 'tense|The scouts counted three sets of colours on the road.', 'They\'ll squabble over the takings before they get to the gate.', 'grim|Every hand on the walls tonight.'),
    ex: L(['Since when do they ride together?', 'Since they decided they hate us more than each other.'], ['How many, do you think?', 'More than we\'d like. Lock the vault.'], ['Will our allies come?', 'If they can get here in time, they will.'], ['Can we hold?', 'We hold the gate. That\'s the whole trick.'])},
  {id: 'steward_calls', feat: ['iq-m5-337a'], where: 'hall', w: 1.2, live: g => saidLately(g) ? {} : null,
    say: L('Osric answered another guild\'s call for us again.', 'wry|The Steward\'s got a ledger just for who asked us for what.', 'Osric says he only says yes when it\'s near enough.', 'calm|Good to have someone weighing the asks.'),
    ex: L(['Did Osric say yes to them?', 'He says yes when it suits. He wrote down why.'], ['Who answers the calls now?', 'Osric, by the Charter. He tells us after.'])},
  {id: 'calls_board', feat: ['iq-m5-337a'], where: 'town', w: .8, live: g => roomBusy(g) ? {} : null,
    say: L('Every guild in the realm wants a hand with something this week.', 'The waiting room\'s full of calls again.', 'wry|Hunts, runs, caravans. Everyone needs help but nobody pays well.'),
    ex: L(['Anything good on the board?', 'A hunt or two. Ask the Steward.'], ['Who posted the joint run?', 'One of the other guilds. They want company down there.'])},
  {id: 'open_call', feat: ['iq-m5-337a'], where: 'town', w: 1.1, live: g => openAsk(g) ? {} : null,
    say: L('Not even an ally, and they still ask us for help.', 'wry|Funny how a guild remembers our name when the Cult\'s about.', 'Someone\'s asking for a hand again. It\'s in the waiting room.', 'calm|Helping them costs a day. Could earn a friend.'),
    ex: L(['They\'re no friends of ours. Why help?', 'Because next time it might be us asking.'], ['Do we answer them?', 'Up to the Steward. Or to you, if you\'d rather.'], ['What do they want?', 'A town held, or wagons watched. The usual.'])},
  {id: 'steward_joined', feat: ['iq-m5-337a'], where: 'hall', w: 1.2, live: g => joinedLately(g) ? {} : null,
    say: L('Osric put our name down for another guild\'s run.', 'wry|Apparently we\'re hunting with strangers now. The Steward said so.', 'calm|He reckoned the odds were fair. I\'ll trust his sums.', 'Somebody else\'s hunt, our blades. Fine by me.'),
    ex: L(['Who signed us up for that?', 'The Steward. It\'s on the Charter, his call.'], ['Do we know these people?', 'We will by the end of it.'])},
  {id: 'joint_raid_after', feat: ['iq-m5-337a'], where: 'hall', w: 1.6, live: g => jointAfter(g),
    say: L('held|Three guilds at the gate, and they still went home empty.', 'held|They came together and they ran together.', 'held|calm|Held the gate against the lot of them. Not bad.', 'lost|Too many of them. There was no holding that.', 'lost|grim|They brought more blades than we had. Simple as that.', 'lost|We\'ll get it back. One guild at a time.'),
    ex: L(['held|Did you see them argue as they ran?', 'All the way down the road.'], ['lost|Could we have held?', 'Not with that many. Next time we\'re ready.'],
      ['held|How many banners did you count?', 'Three. Three, and none of them got in.'], ['lost|What did they take?', 'Enough. And they\'ll fight over it on the road home.'])});

/* town works that matter (iq-m5-341): a town prospering on the guild's works, what a work does as it does it, and a
   room's finishing touches at the hall (the lines kept private; counts only in reports) */
const prosOfPlace = (g, id) => { const r = id && g.life && g.life.places && g.life.places[id]; return r && r.pros ? r.pros.step | 0 : 0; };
const worksIn341 = (g, id) => ((((g.realm || {}).works) || {})[id] || []).filter(w => w && w.done != null);
TOPICS.push(
  {id: 'town_prosper', feat: ['iq-m5-341'], where: 'town', w: 1.1,
    live: (g, o) => { const P = o && o.place && placeById(o.place); if (!P) return null; const st = prosOfPlace(g, P.id); if (!st && !worksIn341(g, P.id).length) return null;
      return {k: st >= 3 ? 'rich' : st >= 1 ? 'up' : 'new', place: P.name}; },
    say: L('up|merry|Busier than last time. You can feel it in the street.', 'up|Look at the stalls. Half of them weren\'t here before.', 'rich|awed|{place} has come up in the world. Our gold did that.', 'rich|proud|New houses at the edge, new faces at the market. Good.',
      'new|calm|The plaque by the new work has our name on it. Odd to see.', 'new|wry|They put our name in stone. I hope they spelled it right.', 'up|The shops here carry better stuff now.', 'rich|merry|Finer goods on every shelf. Mind your purse.'),
    ex: L(['up|Was {place} always this crowded?', 'No. It grew after the works went up.'], ['rich|Who are all these new people?', 'Families come for the trade. Plenty of work here now.'],
      ['new|Did you read the plaque?', 'I did. Nice to be remembered for something besides a fight.'], ['up|Better recruits at the tavern, have you noticed?', 'Word gets round when a town does well.']),
    folk: L('up|Since the «G» paid for the works, trade\'s been good.', 'rich|My cousin moved here last month. Everyone wants to now.', 'new|Did you see the plaque? «G», it says.', 'up|There\'s a new shop down the way. First time in years.'),
    keeper: L('up|Business is up. I\'ve the «G» to thank, I suppose.', 'rich|Finer stock in this month, and the buyers for it.', 'new|You\'re the ones who paid for it? Then the first one\'s on the house.'),
    house: L('up|The Steward\'s books show {place} doing well these days.')},
  {id: 'work_beacon', feat: ['iq-m5-341'], where: 'town,hall,camp', w: 1.4,
    live: g => { const W = g.realm && g.realm.cult && g.realm.cult.warn; if (!W || !W.beacon || W.day < day(g)) return null; const P = placeById(W.place); return P ? {place: P.name} : null; },
    say: L('tense|The beacon at {place} is lit. That tower was worth every coin.', 'grim|Two nights\' warning, thanks to the watchtower. Use them.', 'tense|Fire on the tower at {place}. The Cult is coming.'),
    ex: L(['tense|Who lit the beacon at {place}?', 'The watch on the tower we built. They saw the fires first.'], ['grim|How long have we got?', 'Two nights. The beacon bought us one of them.']),
    folk: L('tense|The beacon\'s lit! The «G»\'s tower saw them coming.', 'tense|Two nights, the watch says. Bar the doors.'),
    keeper: L('tense|The beacon\'s lit. I\'m shutting early tomorrow.'),
    house: L('tense|Word from {place}: the watchtower\'s beacon is lit.')},
  {id: 'work_priest', feat: ['iq-m5-341'], where: 'town', w: 1,
    live: (g, o) => { const P = o && o.place && placeById(o.place); if (!P || !worksIn341(g, P.id).some(w => w.kind === 'chapel')) return null; const T = g.realm && g.realm.trip; if (!T || T.place !== P.id) return null;
      const hurt = Object.values(g.heroes || {}).some(h => (h.injuredUntil || 0) > (g.clock || 0)); return hurt ? {place: P.name} : null; },
    say: L('calm|The chapel\'s priest came by with clean linen. Kind of her.', 'weary|That priest has gentle hands. I feel better already.', 'calm|Our own chapel, tending our own hurt. Fair trade.'),
    ex: L(['Did the priest see to you?', 'Twice today. Says I\'ll be fit by morning.'], ['weary|Does it hurt still?', 'Less, since the chapel\'s priest came.']),
    folk: L('calm|The priest at the new chapel is up with the «G»\'s wounded.'),
    keeper: L('The priest asked me for broth for your wounded. It\'s on the fire.')},
  {id: 'hall_finish', feat: ['iq-m5-341'], where: 'hall', w: 1,
    /* (a room's own touch just up, the owner 12 Dec: sim/touches.js; rest for the rooms the heroes live and mend in, work
       for those they train and work in, show for the trophy hall) */
    live: g => { const R = ((g.livery || {}).rooms) || {}, H = Math.floor((g.clock || 0)/75); let best = null; for (const [room, q] of Object.entries(R)) for (const [k, v] of Object.entries(q || {})) if (v && v.ready <= H && H - v.ready < 24*5 && touchOf(room, k) && (!best || v.ready > best.ready)) best = {ready: v.ready, k, room};
      if (!best) return null; const T = touchOf(best.room, best.k), kind = ['barracks', 'tavern', 'infirmary', 'chapel'].includes(best.room) ? 'rest' : best.room === 'trophy' ? 'show' : 'work';
      return {k: kind, thing: T.name.replace(/^(A|An) /, '').toLowerCase(), room: {yard: 'yard', maproom: 'Map Room', trophy: 'trophy hall'}[best.room] || best.room}; },
    say: L('rest|calm|The new {thing} in the {room}. I slept like a stone.', 'rest|wry|Somebody finally spent gold on the {room}. On us, for once.', 'work|proud|Have you seen the {thing} in the {room}? Proper work.',
      'work|calm|The {room} is a better place to work with the {thing} in.', 'show|proud|The {thing} in the {room}. Let anyone try us now.', 'show|wry|Somebody expects visitors, with that {thing} up.'),
    ex: L(['rest|Was the {room} always this comfortable?', 'No. The {thing} went in this week.'], ['work|Who paid for the {thing}?', 'The guild. Worth every coin.'], ['show|Have you seen the {thing} in the {room}?', 'I have. It looks like a proper guild\'s hall now.']),
    house: L('rest|The {room} has its {thing} now. It feels like home.', 'work|The {thing} went up in the {room} this morning.', 'show|The {thing} is up in the {room}. Mind it.')});
TOPICS.push(
  {id: 'counting_house', feat: ['raid-hall'], where: 'hall', w: .8, live: g => g && !g.look && g.rooms ? {} : null,      /* (the Counting House, RAID-HALL: ours, always standing) */
    say: L('calm|Osric\'s lamp was lit in the Counting House before the cocks.', 'wry|I walked past the Counting House and the guard checked my face. My own guild.', 'calm|There\'s a ledger on those shelves for every year we\'ve had a roof.',
      'wry|The clerks were arguing over a ha\'penny again.', 'calm|Somebody stands at that door every hour of the day. Every hour.', 'proud|A proper counting house. We used to keep the books on a stone.',
      'wry|That rolling ladder. I want a go on it.', 'calm|A courier ran off from the Counting House with a satchel. Wages, I hope.'),
    ex: L(['Why a guard on the Counting House?', 'The books and the seal. A guild\'s word is in there.'], ['Where\'s Osric?', 'At his desk. Where else, in the working hours?'],
      ['Who keeps the door at night?', 'The night watch. Never left, not once. The relief comes before the other goes.'], ['What\'s on all those shelves?', 'Every coin in and out. Years of it.']),
    house: L('The day book wants carrying to the Steward\'s desk.', 'New quills for the Counting House.', 'Letters to sort in the pigeonholes before noon.', 'The night guard likes his broth hot. Take it over.'),
    folk: L('They say the guild\'s counting house never shuts its eyes.')});
/* the old seat's sealed places near the hall (Dec 2026, sim/highdungeons.js): a door known and not yet won through, and a
   door just opened, its key brought home */
const FAR_TALES = {candledrift: 'there are still forty candles burning down that old lead mine', widowsmuster: 'a lady up in the hills never heard the war was over', giantslarder: 'the pits under those great flat stones aren\'t empty', ninebells: 'there are nine bells in that wood, and somebody counted ten',
  assize: 'there\'s a trial still sitting under the fen', tallyman: 'the mine never paid what it owed, and he can count', menagerie: 'a king lost a shipload of beasts, and not to the sea', refectory: 'the fen brothers lay one more place at table every year',
  unlit: 'there\'s a furnace kept ready ninety years and never lit', mastwood: 'the king\'s oaks closed ranks on the men who came to fell them',
  lowtide: 'Saltmere\'s lost ships still pay their mooring', playhouse: 'that play outside Highmoor is still on its fifth act', saltchurch: 'one of the salt pillars turned round', stayedfair: 'the fair by Hythe Cross has never packed up',
  hourmill: 'you could sell a bad hour to the miller at Millbrook', goodwell: 'nobody has ever died at the House of Good Water'};
const doorSite = id => { const s = siteById(id); return s ? s.name.replace(/^The /, 'the ') : null; };
TOPICS.push(
  {id: 'old_doors', feat: ['high-dungeons'], where: 'hall', w: .8,
    live: g => { const S = g.realm && g.realm.sites; if (!S) return null; const L = Object.keys(DOOR_KEYS).filter(id => S[id] && !S[id].clears); return L.length ? {site: doorSite(L[day(g) % L.length])} : null; },
    say: L('calm|You can see {site} from the wall. I never looked.', 'wry|They locked {site} and told nobody. Helpful.', 'tense|Who builds a hall a short walk from {site}?', 'grim|They struck {site} off their own map. In shame, I think.',
      'calm|In Osric\'s ledger: {site}, underlined twice.', 'wry|All those far-off ruins, and {site} next door.'),
    ex: L(['tense|Did you know about {site}?', 'Nobody did. That was the idea.'], ['wry|Why lock {site} and not write down why?', 'Maybe they did. There is a page cut out.'], ['calm|How far is {site}?', 'You could be back for supper. If you came back.']),
    house: L('tense|The porters won\'t cut wood out by {site} any more.', 'calm|Gran never let a cow graze near {site}.')},
  {id: 'door_key', feat: ['high-dungeons'], where: 'hall', w: 1.4,
    live: g => { const own = [...((g.company && g.company.pack && g.company.pack.items) || []), ...(Array.isArray(g.cabinet) ? g.cabinet : [])], t = day(g);
      for (const [sid, id] of Object.entries(DOOR_KEYS)){ const q = own.find(z => z && z.kind === 'curio' && z.id === id); if (q && t - q.day < 7) return {site: doorSite(sid), key: CURIOS[id].name.replace(/^(The|A) /, '')}; } return null; },
    say: L('proud|We opened {site}. The old seat never dared.', 'calm|The {key} is in the cabinet. I looked at it a good while.', 'wry|One door fewer. I slept better before I knew there were doors.', 'grim|I see why they locked {site}. I would have too.'),
    ex: L(['proud|What was it like, {site}?', 'Older than us. It is quiet now.'], ['calm|Are we keeping the {key}?', 'In the cabinet. Somebody should remember which door it was.']),
    house: L('proud|They came home from {site}, every one of them.', 'calm|There\'s a new key in the archive, and nobody will tell me what it\'s for.'),
    folk: L('proud|The «G» opened {site}, they say. Shut for lifetimes.')},
  /* the high dungeons farther off, each its own country's tale: one charted and not yet won through, and one the Company
     has just won ({tale} a clause a listener could pass on, never what waits inside) */
  {id: 'far_door', feat: ['high-dungeons'], where: 'hall,town,camp', w: .8,
    live: g => { const S = g.realm && g.realm.sites; if (!S) return null; const L = Object.keys(FAR_TALES).filter(id => S[id] && !S[id].clears), id = L[day(g) % (L.length || 1)]; return id ? {site: doorSite(id), tale: FAR_TALES[id]} : null; },
    say: L('calm|They say {tale}.', 'wry|Sober men tell me {tale}.', 'grim|I keep thinking about {site}. I wish I didn\'t.', 'tense|Nobody I ask has been to {site} and come back talking.',
      'proud|{site}. That one\'s ours to finish, I reckon.', 'wry|If {site} is just rats, I want my boots back.'),
    ex: L(['calm|You heard that {tale}?', 'I heard. I was hoping you hadn\'t.'], ['tense|Are we ready for {site}?', 'Ask me at the door.'], ['wry|Who names a place like {site}?', 'Whoever got out of it.']),
    folk: L('calm|My uncle always said {tale}.', 'tense|You\'re not going to {site}? Oh. You are.', 'grim|We don\'t send the children out toward {site}.')},
  {id: 'far_won', feat: ['high-dungeons'], where: 'hall,town,camp', w: 1.2,
    live: g => { const S = g.realm && g.realm.sites; if (!S) return null; const id = Object.keys(FAR_TALES).find(k => S[k] && S[k].clears === 1 && S[k].wonAt != null && (g.clock || 0) - S[k].wonAt < 6*DAY); return id ? {site: doorSite(id)} : null; },
    say: L('proud|{site}, done. I\'d like that on my stone.', 'calm|I dreamt I was still in {site}. Woke up and counted us all.', 'wry|I\'ll tell the story of {site} better with a drink in me.', 'grim|I felt a bit sorry for it, at the end. Only a bit.'),
    ex: L(['proud|We did it. {site}.', 'We did. Say it again tomorrow, I might believe it.'], ['calm|What do you remember of it?', 'Your back. I stayed behind it.']),
    folk: L('proud|The «G» walked back out of {site}. I\'d not have bet on it.', 'calm|It\'s quieter at night, since {site}. You notice it.')});
/* the squads' own names (433, sim/squadnames.js): how they came by them, and one lately earned by a great deed. Every line
   suits a name for many as well as a name for one ({squad} may be either) */
const squadsNow = g => (((g.squads || {}).list) || []).filter(q => q.name && q.leader);
TOPICS.push(
  {id: 'squad_name', feat: ['squad-names'], where: 'hall,camp', w: .5,
    live: g => { const L = squadsNow(g).filter(q => !q.ownName), q = L[day(g) % (L.length || 1)]; return q ? {squad: q.name, chief: String(q.leader).split(' ')[0]} : null; },
    say: L('wry|{squad}. They must have been up all night over that.', 'merry|Somebody has chalked {squad} on the stable door. Neatly, too.', 'proud|You should hear them shout it at the gate. {squad}!',
      'calm|{chief} pretends not to like the name. {chief} has it sewn in a coat.', 'wry|I had a better name. Nobody asked.'),
    ex: L(['calm|Who came up with {squad}?', 'All of them, if you ask them one at a time.'], ['wry|{squad}? Really?', 'Say it out loud a few times. It grows on you.'],
      ['merry|What would you call a squad of your own?', 'Early To Bed. And we would be.'], ['calm|If {chief} steps down, do they keep the name?', 'Of course. It was never only {chief}.']),
    house: L('merry|The laundry marks used to say who. Now they say {squad}.', 'wry|The clerk had to rule a wider column for the squads\' names.')},
  {id: 'squad_renamed', feat: ['squad-names'], where: 'hall,town,camp', w: 1.4,
    live: g => { const q = squadsNow(g).find(z => !z.ownName && z.deed && day(g) - z.deed.day < 10); return q ? {squad: q.name, was: q.deed.was} : null; },
    say: L('proud|{squad}, now. They earned that one.', 'calm|I keep calling them {was}. Old habits.', 'proud|You don\'t get a new name for sitting still.'),
    ex: L(['calm|What happened to {was}?', 'Nothing. They did something worth a better name.'], ['proud|{squad}. Do you like it?', 'I like how they came by it.']),
    house: L('calm|All that good chalk on the board, and {was} rubbed out for {squad}.'),
    folk: L('proud|That squad of the «G»\'s has a new name, I hear. {squad}.')});
