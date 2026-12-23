/* The person in charge of a place, tapped (iq-m5-115, the user, 3 Nov: "the NPC in charge of a visitable place
   (barkeep, trader, smith, priest...): tap them to see a conversation, rumours or a quest to start"; joined with the
   quest rework, iq-m5-111, at iq-m5-120).

   Every building heroes can visit has someone who runs it (view/citymap.js CityMap.keepers): the head of its trade in
   the life engine's people (sim/life.js population, `head`), else the senior hand who works there, else (a signature
   building or a work the people do not staff: the tale room, the weirs, the parlour) a keeper of the view's own, named
   for the building (KEEPER_ROLE, keeperName). Tapped anywhere on them in a town:
     - one of the life engine's people opens the quest rework's talk card (view/talkcard.js, hud.openTalk(pid)): its NEWS,
       WORK, their service and quest lines are the quest rework's (sim/keepers.js askKeeper, sim/life.js offerFrom);
       its greeting is said in their words from keeperTalk below (sim/keepers.js greeting);
     - a keeper of the view's own opens this branch's card (view/keepercard.js): who they are, keeperTalk's few lines and
       a rumour, and no work (they keep the place; work comes from the people of the town).
   keeperTalk: an opener by the kind of place and how the town thinks of the guild, what is going on (a raid, a feast, the
   Cult, the guild's name), the weather or the season, the hour or closing; each line said in the keeper's own voice
   through sim/voices.js speak (natural talk), plainly when the town is grieving. In person only (keeperCan). The talk is
   words only, on its own random stream; the rumour (since iq-m5-127) is picked from the sim's own stream and what it
   names is charted when the Company hears it (keeperRumour, hearKeeper). Keeper dialogue lives in this file's own
   tables. */
import { EVERY, keeperLine, ctxOf } from './everyday.js';
import { NORTH_SIGS } from './northplaces.js';      // the north's places (M6.7, iq-m5-352)
import { groupLine } from './talkhook.js';      /* a keeper on what just happened near them (TK4) */      /* everyday small talk (TK, iq-m5-307) */
import { otherLine, TALKBANK_TUNE } from './talkbank.js';
import { personById, hearLegendFrom } from './life.js';
import { speak } from './voices.js';
import { placeById } from './world.js';
import { SITES, unheard, NODES, weatherAt, HOUR, rankIndex, chart } from './realm.js';
import { rng, hashSeed } from './rng.js';
import { standingAt, feastAt } from './places.js';
import { raidedNow } from './changes.js';
import { legendsOf } from './legends.js';
import { companyPlace } from './company.js';
import { seasonAt, today } from './calendar.js';
import { the } from './words.js';
import { tellTale, keeperSrc } from './tales.js';
import { tellRoad } from './roadtales.js';      // tales of the roads (iq-m5-265)      // rumours that are sometimes wrong (iq-m5-188)
import { washesNear } from './roadcross.js';      // the bridges the flood took near by (iq-m5-216)
import { bellNow } from './militiabell.js';      // the bell rung when raiders passed (iq-m5-216)

/* every: hours a keeper's talk stays the same */
export const KEEPER_TUNE = {every: 2};
const hourOf = g => (g.realm && g.realm.lastHour != null) ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR);
const placeOf = pid => String(pid).slice(0, String(pid).lastIndexOf(':'));
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

/* the kinds of place, for what is said in them */
const GROUP = {tavern: 'drink', inn: 'drink', longhouse: 'drink', taleroom: 'drink', parlour: 'drink', sagahouse: 'drink', meadhall: 'drink',
  market: 'trade', tradepost: 'trade', apothecary: 'trade', jeweller: 'trade', tailor: 'trade', bakery: 'trade', fishhall: 'trade', markethall: 'trade', glassworks: 'trade', chandlery: 'trade', tannery: 'trade', mcompanies: 'trade', bank: 'trade', assayhouse: 'trade', weirs: 'trade', stiltloft: 'trade', boathouse: 'trade', shipwrights: 'trade', lifeboathouse: 'trade',
  smithy: 'smith', forge: 'smith', armoury: 'smith', anvilhall: 'smith', crafthall: 'smith', bellfoundry: 'smith', pithead: 'smith',
  temple: 'faith', shrine: 'faith', churchhouse: 'faith', chapel: 'faith', poorhouse: 'faith',
  stables: 'horse', coltbarn: 'horse', fold: 'horse', barn: 'horse',
  library: 'learned', courthall: 'learned', guild: 'learned', castle: 'learned', manor: 'learned',
  barracks: 'watch', arms: 'watch', watchhut: 'watch', lodge: 'watch', wisphouse: 'watch', bothy: 'watch',
  bathhouse: 'bath', spa: 'bath',
  rollsroom: 'learned', cordhouse: 'learned', passhouse: 'learned', customhouse: 'watch', militiahall: 'watch', lawhouse: 'watch', commandtent: 'watch', refuge: 'faith', ragcourt: 'drink', droveyard: 'drink', masterwagon: 'trade',
  smackhouse: 'trade', bellhut: 'trade', driftstore: 'trade', icehut: 'trade', eggerhut: 'trade', cuttershall: 'smith', furnacehouse: 'smith', fitter: 'trade', herbhouse: 'trade', mummerscart: 'trade', beastwagon: 'trade',
  sluicehouse: 'horse', hedgeshed: 'horse', reedstore: 'horse', cartyard: 'horse', settlerhut: 'horse',
  guidehut: 'watch', mulefold: 'horse', fellerslodge: 'horse', mootlodge: 'learned', masonyard: 'smith', bridgechapel: 'faith', boilinghouse: 'trade', crosshouse: 'trade', shearbarn: 'horse', baskethouse: 'trade'};
for (const S of NORTH_SIGS) GROUP[S.bld] = S.group;      // the north's (M6.7)
export const groupOf = svc => GROUP[svc] || 'other';

/* who runs a building the life engine's people do not staff (a signature building, a work): what they are called, and the
   trade they work at in the view (view/perform.js TRADES), so they keep its hours at its furniture */
export const KEEPER_ROLE = {taleroom: ['keeper of the tale room', 'innkeeper'], parlour: ['keeper of the parlour', 'innkeeper'], sagahouse: ['skald', 'innkeeper'], meadhall: ['mead-hall keeper', 'innkeeper'],
  weirs: ['weir-keeper', 'trader'], stiltloft: ['net-loft keeper', 'trader'], boathouse: ['boatwright', 'trader'], shipwrights: ['master shipwright', 'trader'], lifeboathouse: ['lifeboat coxswain', 'trader'], fishhall: ['warden of the fish hall', 'trader'],
  barn: ['farmer', 'farmer'], fold: ['shepherd', 'farmer'], coltbarn: ['horse-breaker', 'ostler'], watchhut: ['barrow-watcher', 'watchman'], wisphouse: ['causeway-keeper', 'watchman'], bothy: ['charcoal-burner', 'woodcutter'],
  churchhouse: ['churchwarden', 'priest'], courthall: ['clerk of the court', 'scholar'], pithead: ['pit captain', 'smith'], anvilhall: ['master of the Anvil Hall', 'smith'], lodge: ['master of the hunt', 'watchman'],
  fortune: ['fortune-teller', 'trader'], prizebooth: ['ringmaster', 'trader'], markethall: ['warden of the market hall', 'trader'], crafthall: ['master of the craft hall', 'smith'],
  glassworks: ['master glassmaker', 'trader'], chandlery: ['ship chandler', 'trader'], tannery: ['master tanner', 'trader'], assayhouse: ['assay master', 'scholar'], bellfoundry: ['bellfounder', 'smith'], mcompanies: ['warden of the merchant companies', 'scholar'],
  // the third batch (iq-m5-189)
  rollsroom: ['keeper of the rolls', 'scholar'], ragcourt: ['king of the beggars', 'woodcutter'], smackhouse: ['smack-master', 'trader'], customhouse: ['customs officer', 'watchman'], cuttershall: ['master cutter', 'smith'],
  furnacehouse: ['furnace master', 'smith'], icehut: ['ice-fisher', 'trader'], lawhouse: ['lawspeaker', 'scholar'], cordhouse: ['knot-cord elder', 'scholar'], bellhut: ['bell boatman', 'trader'], militiahall: ['militia captain', 'watchman'],
  sluicehouse: ['miller', 'farmer'], hedgeshed: ['hedger', 'farmer'], droveyard: ['drove master', 'farmer'], reedstore: ['reed-cutter', 'farmer'], herbhouse: ['herb-wife', 'trader'], cartyard: ['carter', 'farmer'],
  passhouse: ['pass-keeper', 'watchman'], refuge: ['refuge keeper', 'priest'], driftstore: ['beachcomber', 'trader'], eggerhut: ['cliff-man', 'farmer'], mummerscart: ['mummers\' master', 'trader'], beastwagon: ['showman', 'trader'],
  masterwagon: ['caravan master', 'trader'], commandtent: ['sergeant', 'watchman'], settlerhut: ['headman', 'farmer'], fitter: ['fitter', 'trader'],
  guidehut: ['fell guide', 'watchman'], mulefold: ['muleteer', 'ostler'], fellerslodge: ['head woodcutter', 'woodcutter'], mootlodge: ['keeper of the moot-lodge', 'scholar'],
  masonyard: ['master mason', 'smith'], bridgechapel: ['bridge-warden', 'priest'],      // the south's hamlets (iq-m5-309)
  boilinghouse: ['head boiler', 'trader'], crosshouse: ['cross-reeve', 'trader'], shearbarn: ['head shepherd', 'farmer'], baskethouse: ['master basket-maker', 'trader']};
for (const S of NORTH_SIGS) KEEPER_ROLE[S.bld] = S.role;      // the north's (M6.7)
const FIRST = ['Aldo', 'Bertil', 'Cora', 'Dunstan', 'Edda', 'Fenn', 'Greta', 'Hob', 'Ilsa', 'Jory', 'Katrin', 'Lowe', 'Mabel', 'Nell', 'Osgar', 'Petra', 'Quill', 'Rowan', 'Sabine', 'Tobin', 'Ulla', 'Wat', 'Yolanda', 'Elric'];
const FAMILY = ['Ashdown', 'Brightwater', 'Coppersmith', 'Dunmore', 'Fallow', 'Gorse', 'Hartwell', 'Kettle', 'Larkin', 'Marsh', 'Oakes', 'Pell', 'Reed', 'Sallow', 'Thatcher', 'Underhill', 'Wren', 'Yarrow'];
/* a view keeper's name: the same for the building every time */
export const keeperName = (place, key) => { const h = hashSeed('keepername', place, key); return `${FIRST[h % FIRST.length]} ${FAMILY[(h >>> 7) % FAMILY.length]}`; };

/* the talk: a few lines in their own words. Openers by the kind of place (s: Strangers, k: the guild known here, f:
   friends of the town and better); the weather; the hour; what is going on. {h}: a hero of the Company, «G»: the guild */
const OPEN = {
  drink: {s: ['Sit where you like. The ale is honest, the stew less so.', 'New faces. You\'ll want the corner table; the regulars bite.', 'Coin first, songs after. House rule.', 'We get your sort through now and then. Keep your blades sheathed and we\'ll get on.'],
    k: ['Back again? Your usual table\'s free.', 'Ah, «G». The cellar\'s been waiting for you.', 'There\'s a barrel just tapped, if {h} is buying.', 'Wipe your boots and pull up a stool.'],
    f: ['{h}! The first one\'s on the house, and don\'t tell the others.', 'Look who it is. I\'ll put the good cups out.', 'Half the room\'s been telling your stories wrong. Put them right, would you?']},
  trade: {s: ['Looking or buying? Looking is free, mind, but only just.', 'Fair prices, fair weights. Ask anyone. Well, ask most.', 'Mind the stock. You break it, it\'s yours.'],
    k: ['«G» again. I put a few things by that might suit.', 'Good to see you. Trade\'s been slow without adventurers about.', 'I remember your purse. Come in.'],
    f: ['For «G», I\'ll knock a bit off. Don\'t spread it about.', '{h}, there you are. I\'ve kept the best of the new stock under the counter.', 'Friends pay less here. Not much less. But less.']},
  smith: {s: ['Mind the sparks. And the tongs. And me.', 'Steel needs mending? Put it on the bench.', 'If it\'s bent, I can straighten it. If it\'s snapped, you\'ve had a bad week.'],
    k: ['Your blades come back to me notched every time. What do you hit, rocks?', 'Back from the dark? Let\'s see what it did to your edges.', 'I\'ve the fire hot, if «G» has the coin.'],
    f: ['{h}, I put a new edge on your sword in my head all week. Hand it over.', 'For you, I\'ll work through supper.', 'Best customers I\'ve had in years. Worst-treated steel, too.']},
  faith: {s: ['Peace on you. Sit, if you need to.', 'All are welcome here, even those with mud on their boots.', 'The candles are for the dead. The bench is for the living.'],
    k: ['I prayed for «G» while you were away. It seems to have worked.', 'Back safe. Light a candle for those who weren\'t.', 'You carry the dark in with you. Leave some of it here.'],
    f: ['{h}, the town prays for «G» by name now. I thought you should know.', 'Bless you, all of you. The door is always open.', 'Rest here as long as you like. You\'ve earned it.']},
  horse: {s: ['Mind the grey, she kicks.', 'Need a horse looked at, or just passing through?', 'Hay\'s dear this year. Everything\'s dear this year.'],
    k: ['Your horses ate well last time. So did you, I hear.', 'Back on the road soon? I\'ll see to the shoes.'],
    f: ['{h}! Come and see the new foal.', 'For «G», the best stalls and the sweetest hay.']},
  learned: {s: ['Quietly, please. People are thinking.', 'State your business and we\'ll see if it\'s ours.', 'Write your name in the book, if you can write.'],
    k: ['«G». Your name keeps turning up in the reports.', 'Back again. I suppose you\'ll want the old maps.', 'We\'ve been reading about you. Some of it may even be true.'],
    f: ['{h}, the door is open to «G», always.', 'A pleasure, truly. Sit, sit.', 'Half my clerks want to join you. I won\'t let them.']},
  watch: {s: ['State your business.', 'Swords stay sheathed inside the walls. That\'s the law.', 'Adventurers. Grand. More paperwork.'],
    k: ['«G». The roads have been quieter since you came through.', 'Back? Good. We could use the extra blades about.'],
    f: ['{h}! The lads still talk about the last time.', 'If «G» needs anything from the watch, ask.']},
  bath: {s: ['Hot water, cold plunge, and no blades in the pool.', 'Leave your boots and your worries at the door.'],
    k: ['Back for a soak? You look like you need it.', 'The steam\'s good today. Sore backs welcome.'],
    f: ['{h}, the best room\'s free. On the house.', 'For «G», as hot as you can stand it.']},
  other: {s: ['Good day to you.', 'Can I help you with something?', 'Strangers are rare enough. Welcome.'],
    k: ['Good to see «G» back.', 'Back again? Welcome.'],
    f: ['{h}! Always a pleasure.', 'For «G», anything within reason.']}};
/* what each counter's keeper says of their own counter (iq-m5-208: every counter drawn as a place, and talk for every
   new feature): the things set out on it, by how the day is going (easy, a feast's merry, a raided town's grim) */
const COUNTER_SAY = {
  temple: {easy: ['The basins are filled fresh each morning. Bring your hurt to the rail.', 'Mind the candles by the rail; they\'re for the ones who didn\'t come back.', 'The glass throws its colours on the floor about now. People come just to stand in it.', 'An offering\'s whatever you can spare. The healing\'s the same either way.', 'We\'ve dressings by the altar, if you\'re heading back out.'],
    merry: ['Feast or no feast, someone always needs a wound seen to.', 'The altar cloth\'s the good one today. Try not to bleed on it.'],
    grim: ['We\'ve had cots along the rail since the Cult came. Every basin\'s been used.', 'I\'ve lit more candles this week than all last winter.']},
  shrine: {easy: ['It\'s only a ledge and a saint, but it\'s kept a few travellers on their feet.', 'Someone leaves fresh flowers every morning. I\'ve never caught who.', 'Sit by the ledge and I\'ll clean that up. It won\'t take long.', 'The candles are cheap. The prayers are free.'],
    merry: ['Even the saint looks cheerful today. Must be the flowers.'],
    grim: ['The niche was smoke-black when we came back. I scrubbed it all night.']},
  apothecary: {easy: ['Don\'t touch the jars on the top shelf. Some of them bite back.', 'The herbs on the beam want another week. The ones in the jars are ready.', 'The still\'s been going since dawn. That\'s your healing draughts, that is.', 'Red for wounds, green for mending. Don\'t mix them up on the road.', 'Bandages are boiled, every one. People laugh, but it helps.'],
    merry: ['Busy day for headaches tomorrow. I\'ve a remedy ready.'],
    grim: ['I\'m down to the last of the yarrow. Everything went on burns.']},
  stables: {easy: ['That one in the end stall\'s for sale, if «G» wants it. Steady as a wall.', 'Saddles are oiled, bridles mended. Just the hay to haul.', 'A good beast saves you more days on the road than you\'d think.', 'Don\'t stand behind the grey. I keep telling people.', 'Mules are stubborn, but they\'ll carry what a horse won\'t.'],
    merry: ['Half the town\'s borrowed a horse for the feast. I\'ll get them back lame, you watch.'],
    grim: ['The Cult ran off half the horses. The ones left won\'t settle.']},
  smithy: {easy: ['Lay it on the bench. I\'ll take a look once this piece cools.', 'A good edge is half the fight. The other half is you.', 'The fire\'s hot and the bellows are wheezing. Same as me.', 'I can hone it. I can\'t make it something it isn\'t.'],
    merry: ['Feast day, and still someone brings me a dented helm. Fair enough.'],
    grim: ['Every blade in town\'s been through here since the raid. Notched to the hilt.']},
  jeweller: {easy: ['Look all you like, but look through the glass.', 'That tray changes every few days. The good stones don\'t stay long.', 'A ruby\'s for a blade, a sapphire for armour. Everyone asks.', 'Under the lamp they all shine. Outside is where you see the flaws.'],
    merry: ['People buy rings on feast days. Then they come back to sell them.'],
    grim: ['I hid the best stones under the floor when the Cult came. Most of them are still there.']},
  library: {easy: ['Quietly. Even the ladder creaks too loud in here.', 'There\'s a book on the desk this week. Somebody\'s calling will want it.', 'Most of these were copied by hand. Mind your fingers.', 'Some books teach a skill. Most teach patience.'],
    merry: ['The scholars have all gone to the feast. Peace at last.'],
    grim: ['We carried the oldest books out the back while the town burned.']}};
const counterSay = (g, K, mood) => { const C = COUNTER_SAY[K.svc]; if (!C) return null; const r = rng(hashSeed('countersay', (g.realm && g.realm.seed) || 0, K.pid || K.name, Math.floor(hourOf(g)/KEEPER_TUNE.every)));
  const L = (mood === 'grim' && C.grim) || (mood === 'merry' && r() < .5 && C.merry) || C.easy; return r() < .6 ? L[Math.floor(r()*L.length)] : null; };
export const counterSayCount = () => Object.values(COUNTER_SAY).reduce((a, C) => a + Object.values(C).reduce((b, L) => b + L.length, 0), 0);
/* the weather and the season, as said indoors */
const WX = {rain: ['Come in out of the wet. Shake off by the door, not on the floor.', 'Raining stair-rods again. Good for trade, bad for the roof.', 'Wet out? Course it is. It\'s been wet since the thaw.'],
  storm: ['Hear that wind? The shutters won\'t last the night.', 'Nobody sensible\'s on the roads in this.', 'Lightning struck the mill last storm. Mind how you go.'],
  fog: ['Fog thick as porridge out there. Lost a cart in it this morning.', 'Can\'t see your hand in front of your face out there. Stay a while.'],
  clear: ['Fine day for it. Whatever it is you do.', 'Sun\'s out, so everyone\'s out. Busy day.'], cloud: ['Grey old day. Might rain, might not.', 'Dull out. Still, dry is dry.'],
  winter: ['Cold enough to freeze the ink. Stand by the fire.', 'Snow on the roads soon, mark me.'], summer: ['Warm one. Mind you drink water as well as ale.'], autumn: ['Leaves down already. Winter\'s coming early.'], spring: ['Lambs in the fields and mud on every boot.']};
const HOUR_SAY = {morning: ['Early for it. I\'ve barely got the shutters up.', 'Morning. The bread\'s still warm, if you\'re quick.'], day: [], evening: ['Evening crowd\'s starting to come in.', 'Long day? It shows.'],
  night: ['Late, isn\'t it? Most folk are abed.', 'Night owls, the lot of you.'], closing: ['I\'m shutting up soon, mind. Don\'t get comfortable.', 'Nearly closing. Make it quick.']};
/* what is going on in the town, in their words */
const ON = {raided: ['The Cult came through here. You can still smell the smoke.', 'We lost good people when the Cult came. Don\'t let it happen again.', 'Half the street\'s still black from the fires.'],
  feast: ['It\'s {f} today. Everyone\'s in a good mood, for once.', 'You\'ve picked a good time: it\'s {f}.', 'Mind the crowds, it\'s {f}.'],
  cultHigh: ['People whisper about the Ashen Cult on every corner now.', 'Folk lock their doors at dusk these days. The Cult, you know.'],
  cultLow: ['Quiet times, touch wood.', 'Nothing much happens here, and we like it that way.'],
  rankLow: ['«G»? Can\'t say I\'ve heard of you. Yet.', 'Your guild\'s new, isn\'t it? Everyone starts somewhere.'],
  bell: ['You heard the bell? Riders in {c} colours, going hell for leather towards your hall.', 'The bell went up when they rode by, {c} colours on every one of them. You\'ll want to get home.', 'We rang the bell for your sake. Riders in {c} colours, on the road to your hall.', 'Haven\'t heard the bell like that since the old war. Those {c} riders were not out for the air.'],
  rankHigh: ['«G», here! Wait till I tell my sister.', 'Everyone knows «G» now. You\'re in the songs.']};

/* the rumour (iq-m5-127, the user, 4 Nov: "chart keepers' rumours on the map", as the quest rework's NEWS does): a local
   legend, a dungeon near by, a rival guild's doings, the Cult. Picked from the sim's own stream (the realm's seed, the
   place, the keeper and the Company's stay), so the same keeper tells the same thing all stay, and what it names is
   charted once when the Company hears it (hearKeeper): a dungeon near by goes on the realm map as a rumour (as NEWS puts
   one there: one the guild could think of facing, its grade at most three over the rank's), and the Map Room charts it
   at once when its reach takes it in (sim/realm.js chart); a legend of the place goes in the journal's LEGENDS page (and is
   looked into this stay, sim/life.js hearLegendFrom). Nothing is counted. Weighted towards what the guild does not know
   yet, so a keeper is worth asking. Returns {text, site?, legend?} and changes nothing */
const RUMOUR_W = {legend: 3, dungeon: 3, known: 1, heard: 1, rival: 2, cult: 1, bridge: 2, bell: 3};
/* a bridge on the roads near by that the flood took, being mended or mended (iq-m5-216, sim/roadcross.js): the keepers know */
const BRIDGE_RUMOUR = {mending: ['The bridge on the road by {near} went in the flood. Carpenters are out there now; a week, they say.', 'Mind the road by {near}: the bridge is down, and the ford above it is no joke.', 'They\'re rebuilding the bridge by {near}. My cousin\'s hauling the timber for it.'],
  mended: ['They\'ve put the bridge by {near} back up. New timber, and sounder than the old one, they say.', 'The bridge by {near} is open again. Saves an hour wading the ford.', 'Fresh pine on the bridge by {near}. You can smell it from the road.']};
const stayOf = g => (g.life && g.life.since) || 0;
export function keeperRumour(g, K){
  const R = g.realm || {}, place = K.place, P = placeById(place), r = rng(hashSeed('keeperrumour', R.seed || 0, place, K.name || K.pid || '', stayOf(g))), opts = [];
  const L = g.life || {}, heardL = id => !!(L.legends && L.legends[id]);
  for (const q of legendsOf(P, R.seed || 0)) opts.push([heardL(q.id) ? 'heard' : 'legend', () => ({text: `They say ${q.rumour}.`, legend: q})]);
  const at = P && NODES[P.node];
  if (at){ const near = SITES.filter(s => !s.gone && !unheard(g, s) && s.x != null).map(s => [s, Math.hypot(s.x - at[0], s.y - at[1])]).sort((a, b) => a[1] - b[1] || (a[0].id < b[0].id ? -1 : 1)).slice(0, 4);
    for (const [s] of near){ const dx = s.x - at[0], dy = s.y - at[1], dir = Math.abs(dx) > Math.abs(dy) * 2 ? (dx > 0 ? 'east' : 'west') : Math.abs(dy) > Math.abs(dx) * 2 ? (dy > 0 ? 'south' : 'north') : `${dy > 0 ? 'south' : 'north'}-${dx > 0 ? 'east' : 'west'}`;
      const st = R.sites && R.sites[s.id], known = !!(st && st.state === 'charted'), fear = s.grade >= rankIndex(R.rank || 'F') + 3 ? 'Nobody who went in last year came out.' : s.grade >= 4 ? 'Dangerous, they say.' : 'Not so bad, if you keep your wits.';
      opts.push([known ? 'known' : 'dungeon', () => ({text: known ? `You'll know ${the(s.name)}, ${dir} of here. ${fear}` : `Have you heard of ${the(s.name)}, ${dir} of here? ${fear}`, site: known ? null : s, about: s})]); } }
  if (at) for (const {w, state} of washesNear(g, at[0], at[1]).slice(-1)) opts.push(['bridge', () => { const L = BRIDGE_RUMOUR[state] || BRIDGE_RUMOUR.mended; return {text: L[Math.floor(r()*L.length)].replace('{near}', w.near)}; }]);
  const rv = ((R.rivals && R.rivals.list) || []).filter(q => q.alive && q.name).slice(0, 12);
  if (rv.length) opts.push(['rival', () => { const q = rv[Math.floor(r()*rv.length)], d = (q.deeds || []).slice(-1)[0];
    return {text: d && d.text ? `Word is: ${d.text.replace(/\.$/, '')}.` : `${q.name} came through last month, ${q.leader ? `${q.leader} at their head` : 'loud as anything'}. Watch your purse around them.`}; }]);
  const bl = bellNow(g, place); if (bl) opts.push(['bell', () => ({text: `Riders in ${bl.name} colours went by not long since, towards your hall. We rang the bell; I hope somebody heard it.`})]);      // (iq-m5-216: only while it is fresh)
  const th = (R.cult && R.cult.threat) || 0;
  opts.push(['cult', () => ({text: th > 60 ? 'The Ashen Cult are bold as brass now. Ash on the doorsteps, and folk going missing on the roads.' : th > 30 ? 'There\'s talk of the Ashen Cult on the roads east. Hooded folk, buying lamp oil by the barrel.' : 'The Ashen Cult? Old wives\' tales, mostly. Mostly.'})]);
  let tot = 0; for (const [k] of opts) tot += RUMOUR_W[k] || 1; let x = r()*tot;
  for (const [k, f] of opts){ x -= RUMOUR_W[k] || 1; if (x <= 0) return f(); }
  return opts.length ? opts[opts.length - 1][1]() : {text: 'Nothing worth repeating, I\'m afraid.'};
}
/* the Company hears a keeper's rumour (in person only, once a stay; from their card, view/keepercard.js): what it names is
   charted (keeperRumour). Returns {heard, charted: 'site' | 'legend' | null, name} (the same record every time this stay) */
export function hearKeeper(g, K){
  if (!g || !g.realm || !keeperCan(g, K.place).ok) return null;
  const L = g.life || (g.life = {}), T = L.talked || (L.talked = {}), key = `view:${K.place}:${K.name}`, t = T[key];
  if (t && t.stay === stayOf(g)) return t;
  const Q = keeperRumour(g, K), R = g.realm, rec = T[key] = {stay: stayOf(g), heard: Q.text, charted: null, name: null};
  if (Q.site && !(R.sites[Q.site.id] && R.sites[Q.site.id].state === 'charted') && Q.site.grade <= rankIndex(R.rank || 'F') + 3){
    if (!R.sites[Q.site.id]) R.sites[Q.site.id] = {state: 'rumour', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0};
    chart(g); rec.charted = R.sites[Q.site.id].state === 'charted' ? 'chart' : 'site'; rec.name = Q.site.name; }
  else if (Q.legend && hearLegendFrom(g, Q.legend, K.place)){ rec.charted = 'legend'; rec.name = Q.legend.name; }
  if (Q.about && R.sites[Q.about.id]){ const w = tellTale(g, Q.about, rec.charted === 'chart' ? 'maproom' : keeperSrc(K.svc), K.place); if (w) rec.tale = w.trim(); }
  else if (!rec.charted){ const w = tellRoad(g, K.place, keeperSrc(K.svc)); if (w) rec.tale = w.trim(); }      // else a road out of the town, true or not      // a tale of what is inside, true or not (sim/tales.js, iq-m5-188)
  return rec;
}
/* what the card says the rumour did, in plain words (never a count) */
export const chartedLine = rec => !rec || !rec.charted ? null : rec.charted === 'legend' ? `Now in the quest book's LEGENDS: ${cap(rec.name)}.` : rec.charted === 'chart' ? `Now on the realm map, charted by the Map Room: ${rec.name}.` : `Now on the realm map, as a rumour: ${rec.name}.`;

/* who runs it, by person id (a population keeper) or a view keeper's own record ({name, role, svc, place}) */
export function keeperWho(pid, view){ if (view) return view; const p = personById(pid); return p ? {name: p.name, role: p.role, svc: p.work, place: placeOf(pid), pid, head: !!p.head, cls: p.cls, traits: p.traits} : null; }
/* in person: the Company is in that town (the user's buildings rule, 4: services in person only while the Company is
   there); else why, in words */
export function keeperCan(g, place){ const here = companyPlace(g) === place; return {ok: here, why: here ? null : `Only in person: the Company is not in ${(placeById(place) || {name: 'this town'}).name}.`}; }
/* the card's words: talk (a few lines), a rumour; cosmetic, the same for a couple of hours */
export function keeperTalk(g, K, o = {}){
  const place = K.place, P = placeById(place), H = hourOf(g), r = rng(hashSeed('keepertalk', (g.realm && g.realm.seed) || 0, K.pid || K.name, Math.floor(H/KEEPER_TUNE.every)));
  const pick = a => a && a.length ? a[Math.floor(r()*a.length)] : null;
  const st = standingAt(g, place), grp = groupOf(K.svc), OP = OPEN[grp] || OPEN.other, tier = st.step >= 2 ? 'f' : st.step >= 1 ? 'k' : 's';
  const T = g.realm && g.realm.trip, hero = (((T && T.party) || (g.company && g.company.members) || []).filter(n => g.heroes && g.heroes[n]))[Math.floor(r()*3)] || ((g.company && g.company.members) || [])[0] || 'friend';
  const fill = s => String(s).replace(/\{h\}/g, hero);
  const lines = [fill(pick(OP[tier]) || pick(OP.s))];
  // what is going on: a raid, a feast, the Cult, the guild's name
  const hr = (H % 24 + 24) % 24, f = feastAt((g.realm && g.realm.seed) || 0, place, H), th = (g.realm && g.realm.cult && g.realm.cult.threat) || 0, ri = rankIndex((g.realm && g.realm.rank) || 'F');
  const bell = bellNow(g, place), on = raidedNow(g, place) ? pick(ON.raided) : bell ? pick(ON.bell).replace(/\{c\}/g, bell.name) : f ? pick(ON.feast).replace('{f}', f.name) : th > 55 ? pick(ON.cultHigh) : ri >= 4 && st.step < 2 ? pick(ON.rankHigh) : ri <= 0 && tier === 's' && r() < .35 ? pick(ON.rankLow) : r() < .5 ? pick(ON.cultLow) : null;
  if (on) lines.push(fill(on));
  // what else is going on that a keeper would mention across the counter (sim/talkbank.js, iq-m5-202): raiders seen on the
  // road, a dungeon near by filling again, the squads passing through, the board and the shelves
  if (r() < TALKBANK_TUNE.keeper){ const x = otherLine(g, 'keeper', 'town', {place}, r); if (x && !lines.includes(x.text)) lines.push(x.text); }
  { const hk = groupLine(g, 'keeper', 'town', {place, ctx: ctxOf(g, {place})}, r); if (hk){ const tx = hk.text.replace(/^([a-z]+\|)+/, ''); if (!lines.includes(tx)) lines.push(tx); } }
  if (r() < EVERY.keeper){ const ev = keeperLine(K.svc, r, ctxOf(g, {place})); if (ev && !lines.includes(ev)) lines.push(ev); }      // a keeper's everyday word at work (sim/everyday.js, TK)
  // the weather and the hour, said indoors
  const wx = weatherAt(g).k, sea = seasonAt(today(g)).season, closing = o.closesIn != null && o.closesIn <= 1;
  const w = r() < .6 ? pick(WX[wx]) : pick(WX[sea]); if (w) lines.push(w);
  const hs = closing ? pick(HOUR_SAY.closing) : hr < 9 ? pick(HOUR_SAY.morning) : hr >= 22 || hr < 5 ? pick(HOUR_SAY.night) : hr >= 18 ? pick(HOUR_SAY.evening) : null; if (hs && r() < .7) lines.push(hs);
  const mood = raidedNow(g, place) ? 'grim' : f ? 'merry' : wx === 'storm' || wx === 'rain' ? 'cosy' : 'easy', who = {name: K.name, cls: K.cls, traits: K.traits || []};
  { const cs = counterSay(g, K, mood); if (cs) lines.splice(1, 0, cs); }      // the counter's own words (iq-m5-208), from its own stream
  const say = l => speak(who, cap(l), r, mood === 'grim' ? 'grieving' : null);      // in their own voice (sim/voices.js), plainly in a town that grieves
  return {lines: lines.map((l, i) => i ? cap(l) : say(l)), rumour: cap(keeperRumour(g, K).text), mood};      // (the voice's flourish once, on the opener: never a closer on every line)
}

/* the keepers' own words for what the card can do, for the tips and the handbook */
export const KEEPER_TIPS = {
  placeKeeper: {title: 'The keeper of the place', what: 'Whoever looks after a place the town\'s own people do not run: the tale room, the parlour, the weirs, a barn or a hut. They talk about their town and pass on a rumour.', forWhat: 'News of the town and the roads. A dungeon near by they name goes on the realm map as a rumour (the Map Room charts it if its reach takes it in); a legend of the place goes in the quest book\'s LEGENDS.',
    how: 'Tap them in a town while the Company is there (pan over the building to see inside): the Company hears their rumour, once each stay. They have no work to give; for work ask the people who run the inns, shops and temples.'},
  peek: {title: 'Peeking in', what: 'Pan over a building heroes can visit and its roof and front walls come down, so you can see who is inside and what they are doing; a building in front that hides part of the room is drawn faint while you look. Homes stay shut.', forWhat: 'Seeing who is in an inn, a shop or a temple and what they are doing, and finding the person in charge to talk to.',
    how: 'Drag the town so the building is in the middle of the screen. It closes again when you pan away.'}};
