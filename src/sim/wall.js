/* The guild wall through the language engine (iq-m5-064, the user's point 14: "the guild wall's conversations natural,
   unique and plentiful via the engine").
   Every other guild writes in its own voice: its play style sets how it writes (raiders short and lowercase with the odd
   slip, glory-hunters loud, traders polite and businesslike, builders careful and full-stopped), and each guild has its
   own stamps, as heroes do (sim/voices.js): a sign-off, a pet word for the others, a verbal tic, all from its name. A
   post is put together from parts (an opener, what it is about, a tic, a closer), so the same line seldom comes round:
   the wall remembers its last WALL_TUNE.span posts and never repeats one inside them.
   What they write about is what happens: their own clears and losses, the weather, the Cult's meter, rumours and new
   dungeons, other guilds' deeds, the guild's own deeds (its rank, its tales, its statues, the Games), raids, feasts,
   the auction; besides the old timer's chatter, looking for a party and trading. Posts start threads: other guilds
   answer (agree, mock, congratulate, warn, haggle), and two guilds with bad blood trade jabs.
   Seeded from the hour, the guilds and the realm's seed; each post draws from its own stream (never from the rivals'
   own), so the rest of the simulation runs the same. State: g.realm.wall [{id, day, h, who, rid, col, text, key, re}],
   g.realm.wallLog (the last texts), g.realm.wallSeen (what has been reacted to). */
import { anyCls } from './classes.js';
import { rng, hashSeed } from './rng.js';
import { dayNo, HOUR, DAY, SITES, unheard, rankIndex, gradeTop, weatherAt, siteById } from './realm.js';
import { placeById } from './world.js';
import { captainsOf } from './muster.js';
import { heroName } from './names.js';
import { guildCols } from './heraldry.js';      // the guild's captains, for the board's talk of them (iq-m5-201)
import { WALL_HEAT, WALL_HEAT_REPLY } from './heattalk.js';      // Heat feats and the commissions boards on the wall (iq-m5-203)

export const WALL_TUNE = {span: 160, keep: 60, chatter: .34, reply: .5, reply2: .2, jab: .07, ours: .35};      /* (livelier, iq-m5-370; ours: how often the guild's own hero answers a thread) */
const hourOf = g => Math.floor((g.clock || 0) / HOUR);
const us = () => '«g»';      // the guild's name in lower case, filled when the post is drawn (sim/guildname.js; iq-m5-066e)

/* ---------------------------------------------------------------- voices */
/* how a guild writes, by its play style */
const STYLE = {
  us: {low: 0, slip: 0, bang: 0, open: ['A word from our hall:', 'For any guild with a run planned:', 'To all guilds:'], close: ['Send a rider to the hall.', 'Share by heads, as is fair.', 'Ask at our hall.']},      // the guild's own posts, the Party Finder's offers (iq-m5-211): plain and courteous
  raider: {low: 1, slip: .18, bang: 0, open: ['oi,', 'right,', 'listen,', 'ha,', 'so,', 'well well,', 'heads up:', 'lol', 'ok so', 'bit of news:', 'yeah so'], close: ['lol', 'deal with it', 'stay out of our way', 'ask nicely next time', 'you heard', 'whatever', 'come at us', 'later', 'ha']},
  glory: {low: 1, slip: .08, bang: .5, open: ['behold:', 'witness:', 'another one:', 'say it with me:', 'for the record:', 'remember this:', 'note the date:', 'yes!', 'big day:'], close: ['remember the name', 'bow down', 'next', 'too easy', 'write it down', 'tell your friends', 'who is next', 'as foretold']},
  trader: {low: 0, slip: .03, bang: 0, open: ['Friends,', 'A word to all guilds:', 'Notice:', 'For anyone on the roads:', 'Good day all.', 'Quick note:', 'Fair warning:'], close: ['Fair rates as ever.', 'Ask at our stall.', 'Good trading to all.', 'Safe roads.', 'Send a rider.', 'Our door is open.', 'Coin talks.']},
  builder: {low: 0, slip: 0, bang: 0, open: ['For the record:', 'A note for the board:', 'To all guilds:', 'Steady news:', 'Plainly put:', 'For what it is worth:', 'An update:'], close: ['Slow and sure.', 'Steady on.', 'Patience pays.', 'Mind your footing.', 'We hold the line.', 'One stone at a time.', 'Carry on.']}};
/* each guild's own stamps, the same every time (from its name) */
const SIGN = ['good hunting', 'gg all', 'see you on the roads', 'stay lucky', 'onwards', 'mind the traps', 'first round is ours', 'safe roads', 'keep your torches lit', 'eyes open', 'later all', 'cheers', 'take care out there', 'back to it'];
const PET = ['lads', 'all', 'friends', 'folks', 'crew', 'everyone', 'you lot', 'people', 'gentlefolk', 'adventurers'];
const TIC = ['honestly', 'no lie', 'mind you', 'to be fair', 'not going to lie', 'swear on my sword', 'as ever', 'if anyone cares', 'just saying', 'for once', 'I tell you', 'believe it or not'];
export function stampOf(q){ const h = hashSeed('wallstamp', q.name); return {sign: SIGN[h % SIGN.length], pet: PET[(h >>> 5) % PET.length], tic: TIC[(h >>> 11) % TIC.length], short: String(q.name).split(' ').pop().toLowerCase()}; }

/* ---------------------------------------------------------------- what they write about: the middle of a post. Slots:
   {site} {g} grade, {cls} {lv} {town} {wx} {rival} another guild, {us} the player's guild, {feast} {lot} {rank} {pet}
   {legend} {deed} */
const CORE = {
  clear: ['{site} cleared', '{site} done and dusted', 'full clear on {site}, nobody hurt', '{site} on farm now', 'cleared {site} before supper', 'the master at {site} went down like a sack of meal', 'finally got {site} done', 'cleared {site} first try',
    'took {site} apart', '{site}: done. loot was middling', 'whoever left a chest in {site}, thank you', 'ran {site} twice today', '{site} is ours this week', 'grade {g} cleared, {site}', 'cleaned out {site}, the lieutenants too', 'quiet run at {site}, in and out',
    'our {cls} carried {site} today', 'walked out of {site} with full packs'],
  loss: ['wiped at {site}', 'lost our {cls} at {site}', '{site} is not a grade {g}, it is a grade nope', 'never going back to {site}', '{site} ate our whole party', 'our {cls} pulled the entire floor at {site}', 'whoever said {site} was easy lied',
    'back to the hall to lick our wounds', 'the traps at {site} are brutal', '{site} won today', 'carried our {cls} out of {site} on a door', 'turned back at the lair door in {site}', 'the master at {site} is a nightmare', 'lost the map and nearly the {cls} at {site}'],
  lfg: ['looking for a {cls}, level {lv} or so, for {site} tonight', 'need a {cls} for {site}, loot split fair', 'anyone up for {site}? we have three', 'need a healer for {site}', 'any {cls} free? {site} at dusk', 'running {site}, one place left',
    'two more for {site}, level {lv} and up', 'need someone to hold the line at {site}', 'group for {site} forming at the inn', 'spare place for {site}, bring your own torches', 'want a {cls} who can read runes for {site}', 'short-handed for {site}, any takers'],
  trade: ['selling a {rar} {slot}', 'spare {slot}, cheap to a good home', 'buying {slot}s around level {lv}', 'after a {rar} {slot}, paying well', 'trading a {slot} for gems', 'have a {rar} {slot} nobody here can use', 'draughts going cheap, three for a silver',
    'anyone crafting {slot}s?', 'level {lv} {slot}, barely used', 'swap a {slot} for a good whetstone?', 'ember and scrap for sale, by the sack', 'want a smith who is not booked for a month'],
  chatter: ['quiet night', 'Greywater ale is still the worst in the realm', 'anyone seen the merchant restock?', 'coach to the coast was three hours late again', 'saw a merchant robbed on the north road', 'the trading post has gems again', 'who keeps scribbling on the board',
    'our cook quit', 'lost my good boots in a bog', 'the cart needs a new wheel', 'the new village has cheap bread', 'quiet week', 'anyone know a decent bard?', 'the inn in {town} waters the ale', 'who took the gallows hill entrance? it was ours',
    'the roads are full of pilgrims this week', 'my horse threw a shoe outside {town}', 'heard the temple in {town} is taking in the wounded for nothing', 'stew in {town} is worth the walk', 'somebody stole our banner pole'],
  you_good: ['{us} again? respect', '{us} out here carrying the realm', 'well played {us}', 'how is {us} always first', '{us} cleared {site} already?', 'teach me your ways {us}', '{us} steward knows the business', 'hats off to {us}',
    'saw {us} on the road, they looked sharp', 'say what you like, {us} gets it done', '{us} would make a fine ally'],
  met_good: ['ran into {us} down in {site}. decent lot', 'thanks {us} for the hand in {site}', '{us} pulled us out of a hole in {site}. owe you', 'shared a hall with {us} in {site}, fair split, no fuss', 'good people, {us}. saw them in {site}'],
  met_bad: ['{us} jumped us for a chest in {site}. noted', 'watch yourselves round {us}, {site} was a mess', '{us} took what was ours in {site}', 'see you in {site} again, {us}', 'not forgetting {site}, {us}'],
  you_bad: ['{us} got lucky', 'watch your vault {us}', '{us} is overrated', 'see you at {site}, {us}', '{us} could not clear a cellar', '{us}: all gear, no brains', 'is the {us} steward asleep again?', 'saw {us} running from {site}',
    '{us} hall looks like a barn', 'stay out of {site}, {us}', 'rank means nothing, {us}', 'enjoy it while it lasts, {us}'],
  wx: {rain: ['rained out at {site}', 'the roads round {town} are soup', 'soaked to the bone', 'rain again. the dungeons are drier than the roads', 'everything we own is wet', 'mud to the knee on the {town} road'],
    storm: ['storm coming in, we are staying put', 'lightning hit the inn sign in {town}', 'nobody sane is on the roads today', 'the coach from {town} turned back in the storm', 'roof leaking in three places'],
    fog: ['fog so thick you could lean on it', 'walked into a tree in the fog', 'fog on the fen road again, keep to the stones', 'lost the rest of the party in the fog for an hour', 'cannot see the next milestone'],
    snow: ['snow on the high passes', 'fingers too cold to hold a sword', 'snowed in at {town}, send mead', 'the pass to {site} is white over', 'built a snow guard at the gate, it has a better stance than our recruit'],
    clear: ['fine day for the road', 'sun out, roads dry, no excuses', 'clear skies over {town}, perfect for a long walk to {site}', 'good marching weather']},
  cult_up: ['the Ashen Cult is getting bold', 'cult marks on the bridges again', 'saw cultists near {town}, torches and all', 'the Cult is buying up lamp oil, that is never good', 'Cult raided a village near {town}', 'anyone else seeing the ash marks?', 'the Cult is stirring, travel in fours'],
  // the mood of the realm (iq-m5-078): grim talk when the Cult is strong or a storm is on, merry talk in a feast's week
  grim: ['another village burned near {town}. we buried the miller today', 'hard times on the roads, keep your blades close', 'lost a good friend this week. raise a cup if you have one', 'the Cult marks are on our door now',
    'nobody is laughing in {town} tonight', 'storm, ash and bad news. what a week', 'half the inns on the north road have shut their doors', 'counting coppers and graves, that is the season', 'pray the roads hold, {pet}', 'grim week. we are still here'],
  merry: ['ale is cheap and the music is loud in {town}', 'best week in a long while, {pet}', 'danced till the candles went out', 'somebody stole our cook and gave us a better one', 'sun out, purses full, nobody bleeding',
    'the whole of {town} is singing tonight', 'won a ham at the fair, the guild is eating like lords', 'good roads, good weather, good company', 'raise a cup to everyone on the board, even the rude ones', 'feast week. nobody take a contract, it is bad manners'],
  cult_down: ['the Cult has gone quiet', 'not a cultist on the roads all week', 'someone has been thinning the Cult out, thanks', 'the ash marks are fading, good'],
  rumour: ['heard there is a way into {site} nobody has found', 'old man in {town} swears {legend} is true', 'a cave opened up near {town}, anyone been?', 'rumour says {site} has a new master', 'something is moving in {site} again',
    'shepherds near {town} are talking about lights at night', 'a new dungeon near {town}, {site}, first in gets the best of it', 'has anyone looked into {legend}?'],
  rival_deed: ['{rival} cleared {site}? fair play', 'did {rival} really take {site}?', 'congratulations to {rival} on {site}', '{rival} must have paid somebody', 'word is {rival} ran {site} without a healer', '{rival} are on a roll', 'keep an eye on {rival}'],
  you_rank: ['{us} made rank {rank}. well earned', 'rank {rank} for {us}? already?', '{us} up to rank {rank}, the board is shaking', 'saw the crier in Greywater: {us} is rank {rank} now', 'rank {rank}, {us}. do not let it go to your heads'],
  you_tale: ['heard {us} finished {deed}. good work', '{us} saw {deed} through, the bards will be busy', 'they are singing about {us} and {deed} in {town}', 'so {us} ended {deed}. who saw that coming'],
  feast: ['{feast} in {town}. see you all there', 'anyone going to {feast}?', '{feast} is on, the ale will be flowing in {town}', 'off to {town} for {feast}', 'nobody work during {feast}, it is the law'],
  games: ['the «G» Games are on in {town}', 'who is entering the Games in {town}?', 'our champion is ready for the Games', 'fair play to {us} for putting on the Games'],
  auction: ['who is bidding at the Highmoor auction?', 'saw the lots at Highmoor, {lot} is going to cost someone dear', 'lost the {lot} at auction by a whisker', 'the auction in Highmoor is robbery with a gavel'],
  jab: ['{rival} could not find {site} with a map and a guide', 'tell {rival} their healer is looking for a new guild', 'saw {rival} running from a goat', '{rival} bought their rank', '{rival} still owe us for the last run', 'heard {rival} hired a bard to sing about the one dungeon they cleared'],
  jab_back: ['says the guild that lost its banner in a ditch', 'come and say that at {site}', 'at least we finish what we start', 'we will see who is laughing at the next clear', 'cheap words from cheap blades', 'jealousy is a terrible thing'],
  tookquest: ['took that job in {place}, {quest}. {us} let it slide, so', 'picked up {quest} in {place}. easy coin {us} left on the table', 'anyone else see {us} walk past {quest} in {place}? we did it', '{quest}, {place}: ours now',
    'if {us} wants the {place} work they should answer faster', 'did {quest} in {place} today. whoever let it lapse, thanks', 'the folk of {place} asked {us} first. they asked us second. we said yes', 'easy job in {place}: {quest}. done'],
  // the guild growing (iq-m5-201, talk for every new feature): other guilds see the hall fill, its captains named and its
  // squads on the roads; warmly or warily by their standing
  you_grow: ["{us} hiring again? the hall must be bursting", "{us} has more heroes than we have spoons", "half the tavern in {town} signed with {us} this month", "{us} is turning into a small army, good luck to them",
    "saw a line at the {us} gate. recruits, all of them", "{us} keeps growing. fair play", "whoever builds the {us} bunks is getting rich", "{us} roll gets longer every week"],
  you_grow_bad: ["{us} is hiring half the realm. what for, I wonder", "all those blades at {us}. watch your borders", "{us} buying up every sellsword in {town}", "too many heroes, not enough sense, {us}",
    "{us} can hire all they like, numbers are not skill", "nobody needs that many guards, {us}"],
  you_captain: ["{us} has captains now. very grand", "met a {us} captain on the {town} road. knew the job", "{us} captains running their own squads, good set up", "a {us} captain bought the whole inn a round in {town}",
    "the {us} captains look sharp", "{us} made a {cls} a captain. bold"],
  you_squads: ["{us} squads all over the roads this week", "ran into a {us} squad near {site}. polite enough", "{us} had a squad at {site} before us. again", "a {us} squad cleared the bounties off the {town} board",
    "is every road in the realm a {us} road now?", "{us} squad camped by the {town} bridge last night", "{us} squads keep the roads safer, I will give them that"],
  agree: ['this', 'agreed', 'same here', 'seconded', 'saw it too', 'every word of it', 'cannot argue with that', 'too right'],
  disagree: ['not how I heard it', 'rubbish', 'you would say that', 'tell that to the people of {town}', 'wishful thinking', 'not a chance'],
  congrats: ['well done', 'good work', 'fair play', 'nice one', 'deserved', 'the ale is on you then', 'about time', 'respect'],
  mock: ['ha', 'skill issue', 'try bringing a healer', 'shame', 'better luck next time', 'that is what happens', 'we told you', 'next time read the map'],
  sympathy: ['rough luck', 'hope your {cls} mends quickly', 'happens to the best of us', 'that place is cursed', 'we lost two there last month', 'chin up'],
  advice: ['take the side door at {site}, the front is a death trap', 'bring torches, the fog gets in', 'the master hits hard after the first fall back', 'more draughts, fewer heroes', 'wait for better weather'],
  // the Party Finder (iq-m5-211): a guild asks for a hand, we offer one, a guild takes them on, and the run's after-words
  pf_ask: ['want a {cls} of level {lv} or better for {site}, share by heads', 'running {site} soon, one place for a {cls}, level {lv} and up', 'need a {cls} for {site}. level {lv} or more, we pay', 'short a {cls} for {site}, anyone lend us one of level {lv}?',
    'grade {g} run at {site}, looking for a {cls} of level {lv} or better', 'taking one {cls} to {site}, fair split, level {lv} at least', 'any guild spare a {cls} for {site}? level {lv} or so'],
  pf_offer: ['our {cls} {name}, level {lv}, is free for a run', '{name}, a {cls} of level {lv}, free for anyone\'s run this week', 'lending {name} to a good run: {cls}, level {lv}', 'a {cls} of level {lv} free for a run, ask for {name}', '{name} ({cls}, level {lv}) wants work, share by heads'],
  pf_take: ['we will take {name} on our run at {site}, share by heads', '{name} would suit us for {site}', 'room for {name} at {site}, if {us} says yes', 'we can use {name} at {site}. fair split'],
  pf_thanks: ['thanks to {name} of {us} for the hand at {site}', '{name} pulled their weight at {site}. would run with them again', 'good run at {site}, {name} of {us} knows the work', '{us} lent us {name} for {site}. no complaints', 'cleared {site} with {name} from {us}. fair split, all square'],
  pf_grumble: ['rough run at {site}, even with {name} along', '{site} beat us back, {name} of {us} included', 'not our day at {site}. {name} held up their end, the rest of us did not', 'came out of {site} with nothing but bruises, {name} too'],
  pf_short: ['{name} got what {name} was owed, more or less', 'split the haul from {site} our way. {us} can count', 'short split at {site}, take it up with the steward', 'what share? {site} barely paid'],
  join: ['our {cls} is free', 'we can lend one', 'count us in', 'what is the split?', 'only if we get first pick'],
  decline: ['busy tonight', 'not for that split', 'we have done {site} enough for one month', 'ask {rival}'],
  haggle: ['what are you asking?', 'too dear', 'I will give you half', 'is it cursed?', 'does it come with a scabbard?', 'send a rider with the price'],
  scout: ['nice hall {us}. be a shame if', '{us} keeps a lot of gold lying around', 'anyone know how many guards {us} runs', '{us} hall looks cosy', 'how deep is the {us} vault anyway', '{us} gate guard looks sleepy', 'just passing by {us}. honest',
    'anyone mapped the {us} hall', '{us} trophies look heavy'],
  raid_won: ['thanks for the loot, {us}', '{us} vault was wide open', 'easy money at the {us} hall', '{us} should hire better guards', '{us} gold spends nicely', 'thanks for the trophy, {us}', 'in and out, {us} never saw us', '{us} guards napping again',
    'new shiny from the {us} vault', '{us} should lock more slots', 'raided {us}, would again', 'sorry not sorry, {us}'],
  raid_lost: ['{us} guards are no joke', 'lost half the crew at the {us} hall, never again', 'that vault door though', 'fine, {us}. respect. for now', '{us} home advantage is unreal', 'never raiding {us} at night again', 'who told us {us} was weak',
    '{us} ambush got us at the gate', 'our healer is still shaking', '{us} guards hit like trolls', 'retreat was not the plan', 'not raiding {us} again'],
  ambushed: ['{us} jumped our lads on the road. noted', 'so {us} ambushes people now', 'watch the roads, {us} is out for blood', '{us} hit our party on the way to a run. cowards', 'we will remember this, {us}'],
  ambush_won: ['{us} tried to jump us on the road', '{us} ambush went well for us', 'nice try {us}', '{us} laid an ambush and got sent home', 'tell {us} to bring more next time'],
  beast_top: ['our {hero} did the most harm to {beast}. the prize is ours', 'hit {beast} harder than the {us} lot. ask {hero}', '{hero} is wearing the prize from {beast} and will not shut up about it', 'stood with {us} against {beast}. we won the prize though', 'most harm to {beast}: {hero}. just saying'],
  statue: ['saw the new statue in {town}. bit much', '{us} put up a statue of themselves in {town}. we should do that', 'pigeons love the new statue in {town}', 'the statue in {town} looks nothing like them', 'they unveiled a statue in {town} today. there was cake',
    'went to {town} and everyone kept pointing at the statue', 'if we save {town} next time do we get a statue too', 'that statue in {town} is taller than they are'],
  /* iq-m5-276: the warband of the guild at their own hall */
  raided_by: ['{us} came at our hall in masks. cowards', 'so {us} raids halls now. noted', '{us} got into our vault. we will be visiting', 'who let {us} past the gate', 'lost good silver to {us} last night', '{us} took our banner. we want it back', 'double the watch, {us} is about', 'tell {us} the truce talks start after we get even'],
  beat_raid: ['{us} tried our gate. went home limping', 'nice masks {us}, shame about the raid', '{us} raid on our hall, beaten off', 'our watch earned their pay tonight. thanks {us}', '{us} should scout better', 'come again {us}, the door is fixed now', 'not today {us}'],
  pact_offer: ['would {us} swear a pact with us? asking for real', 'we have ridden beside {us} enough. time to make it official', 'putting it to {us}: a pact, both ways', 'any guild want a pact? {us}, we mean you'],
  pact_sworn: ['pact sworn with {us}. raise a cup', 'we and {us} answer each other now. mind that, raiders', 'sworn with {us} today. good people', 'allies with {us}. about time'],
  pact_broken: ['our pact with {us} is done. no hard words', 'called {us} three times. heard nothing. pact over', '{us} and us, no longer sworn', 'pact with {us} ended. we will manage'],
  /* Hollow Rifts (M6.5): one torn open, one closed by the guild posting */
  rift_open: ['there is a rift open by {site}. who is going', 'saw the light over {site} from the road. violet. not natural', '{site} is open. three days, they say', 'anyone been inside {site} yet', 'a rift at {site}. we are packing'],
  rift_closed: ['closed {site} last night. you are welcome', 'went into {site}, came out richer, it shut behind us', '{site} is done. sorry {us}', 'the rift at {site} is shut. we shut it', 'four of us into {site}, four out, one shard'],
  held_town: ['held {town} with {us} last night. cultists ran', 'side by side with {us} in {town}. good night\'s work', '{town} still standing thanks to us and {us}', 'the Cult picked the wrong town. ask {us}'],
  caravan_done: ['rode wagons to {town} with {us}. not one lost', 'bandits tried the caravan. {us} and us said no', 'good fee, good company. thanks {us}', 'merchant paid us and {us} double. worth it'],
  coalition: ['{name} broken at their own gate. stood with {us}', 'the coalition did it. {name} will not trouble anyone now', 'rode with {us} on {name}. twice. feud over', 'tell {name} the truce is long and they had better keep it'],
  /* iq-m5-202: what the builds since natural talk added, as the other guilds would post about it */
  // those the guild once helped rode for its hall (sim/riders.js): their own post after, and one for whoever did not come home
  rode_hall: ['saw the {us} fire from our wall last night. we do not leave friends in the dark', '{us} came when we called once. so we saddled up', 'for the record, the {us} cook makes the best breakfast in the realm', 'if your gate is ever on its last hinge, light a fire. somebody owes you more than you think', 'our horses are fat on {us} hay and will not look at ours', 'we are square with {us} now. will still go back for the pie'],
  rode_dead: ['{who} did not ride home from {us}. drink one for them tonight', 'we took an empty saddle home from {us}. {who} would want it said that the hall still stands', '{who} was first through the {us} gate. always was in a hurry', 'no jokes from us today. {who} fell for a friend\'s hall'],
  raid_call: ['{us} pulled squads home off the roads. somebody is about to have a bad night', 'saw {us} squads marching home in a hurry', '{us} steward smells a raid coming', 'whoever is raiding {us}, they are ready for you',
    'all those {us} squads heading home at once. interesting', '{us} called their guard home. smart'],
  epic: ['{us} set out on some long road north. weeks, they say', 'heard {us} took on an epic journey. brave or daft', '{us} bought every lamp in {town} for some long trip', 'no sign of {us} on the roads lately. off somewhere deep',
    'good luck to {us} out there. bring back stories'],
  refill: ['something moved back into {site}', '{site} is full again. new tenants, nasty ones', 'cleared {site} last week and now it is crawling again', 'tracks heading into {site}, fresh ones', 'whatever lives in {site} now, it is not the old lot'],
  tale_off: ['whoever said {site} was quiet owes us a healer', 'the tale about {site} was rubbish', '{site} was nothing like the barkeep said', 'stop believing tavern tales about {site}', 'heard {site} was easy. it was not'],
  captains: ['{us} has proper captains now', '{us} squads everywhere this week', 'count the {us} pennants on the roads, I dare you', '{us} is getting big', 'saw a {us} captain drilling her squad outside {town}'],
  fame: ['{us} put a new name on their honours board', 'heard the {us} hall of fame is filling up', '{us} keeps a book of deeds now. fancy', 'somebody in {us} did something worth a portrait'],
  places3: ['anyone tried the ice fishing up north?', 'the drovers came through {town}, sheep everywhere', 'sailed out to Gull Rock. never again, my stomach', 'the mummers were in {town} last night, worth seeing', 'the hedge-laying in {town} is a sight',
    'signed on with a caravan for a week. good pay, bad food', 'the Beggar King knows more than the crier', 'lost at a holmgang. do not ask'],
  country: ['the hedgerows are full of birds this week', 'saw deer by the road outside {town}', 'the mills are working day and night', 'herons all along the river to {town}', 'drystone walls for miles, nobody to talk to', 'hares in every field'],
  ride: ['coach to {town} was full again', 'took the riverboat, slept the whole way', 'the coach driver to {town} sings. badly', 'my spine still remembers that coach road', 'ship to the coast was rough, two of us were sick'],
  places3_re: ['same', 'worth it though', 'never again', 'we went too']};
Object.assign(CORE, WALL_HEAT);      // a guild's own Heat feat, the guild's, the boards' commissions (sim/heattalk.js)
/* which answers a post draws, by its subject */
const REPLY = {heat_brag: WALL_HEAT_REPLY.heat_brag, you_heat: WALL_HEAT_REPLY.you_heat, comm_board: WALL_HEAT_REPLY.comm_board, clear: ['congrats', 'congrats', 'mock'], loss: ['sympathy', 'mock', 'advice'], lfg: ['join', 'decline'], trade: ['haggle', 'haggle'], you_good: ['agree', 'disagree'], you_bad: ['agree', 'disagree'], met_good: ['agree'], met_bad: ['agree', 'disagree'], wx: ['agree'], cult_up: ['agree', 'advice'],
  cult_down: ['agree'], rumour: ['agree', 'disagree'], rival_deed: ['agree', 'disagree'], you_rank: ['congrats', 'disagree'], you_tale: ['congrats', 'agree'], feast: ['agree'], games: ['agree', 'join'], auction: ['agree'], jab: ['jab_back'],
  pf_ask: ['join', 'decline'], pf_offer: ['agree'], pf_thanks: ['agree', 'congrats'], pf_grumble: ['sympathy', 'mock'], pf_short: ['agree', 'disagree'],
  you_grow: ['agree', 'disagree'], you_grow_bad: ['agree', 'disagree'], you_captain: ['congrats', 'agree'], you_squads: ['agree', 'disagree'],
  raid_won: ['mock', 'agree'], raid_lost: ['mock', 'sympathy'], raided_by: ['sympathy', 'mock'], beat_raid: ['mock', 'agree'], pact_offer: ['agree'], pact_sworn: ['congrats', 'agree'], pact_broken: ['sympathy', 'mock'], held_town: ['agree', 'congrats'], rift_open: ['agree', 'advice'], rift_closed: ['congrats', 'mock'], caravan_done: ['agree'], coalition: ['agree', 'congrats'], scout: ['agree'], statue: ['agree', 'disagree'], chatter: ['agree', 'disagree'], raid_call: ['agree', 'advice'], rode_hall: ['agree', 'congrats'], epic: ['agree', 'congrats'], refill: ['agree', 'advice'], tale_off: ['agree', 'sympathy'], captains: ['agree', 'disagree'], fame: ['congrats', 'agree'], places3: ['places3_re', 'agree'], country: ['agree'], ride: ['agree', 'places3_re'], grim: ['sympathy', 'agree'], merry: ['agree', 'congrats'], ambushed: ['agree'], ambush_won: ['mock']};
/* how many parts the language engine has to put posts together from (for the policing and the notes) */
export const wallParts = () => { let n = 0; for (const v of Object.values(CORE)) n += Array.isArray(v) ? v.length : Object.values(v).reduce((a, b) => a + b.length, 0);
  for (const S of Object.values(STYLE)) n += S.open.length + S.close.length; return n + SIGN.length + PET.length + TIC.length; };
export const WALL_CORE = CORE;

/* put a post together in a guild's voice; the same text never twice within the span */
function compose(g, q, key, vars, r){
  const set = key === 'wx' ? (CORE.wx[vars.wxk] || CORE.wx.clear) : CORE[key]; if (!set || !set.length) return null;
  const S = STYLE[q.style] || STYLE.raider, st = stampOf(q), V = Object.assign({us: us(g), pet: st.pet}, vars), R = g.realm, log = R.wallLog || (R.wallLog = []);
  for (let k = 0; k < 8; k++){
    let core = r.pick(set).replace(/\{(\w+)\}/g, (m, w) => V[w] != null ? String(V[w]) : m).replace(/\b([Aa]) ([aeiou])/g, '$1n $2'); if (/\{\w+\}/.test(core)) continue;
    const q0 = /[?!]$/.test(core);      // (a question keeps its mark last)
    const parts = []; const reply = !!vars.reply;
    if (!reply && r() < .38) parts.push(r.pick(S.open));
    const mine = q.id === 0;      // (the guild's own post: no stamps)
    if (r() < .16 && !q0 && !mine) core = `${core}, ${st.tic}`;
    if (!reply && r() < .12 && !q0 && !mine) core = `${core}, ${st.pet}`;
    parts.push(core);
    let close = null; if (r() < (reply ? .12 : .3)) close = r.pick(S.close); else if (r() < .14 && !mine) close = st.sign;
    let t;
    if (S.low){ t = parts.join(' ') + (close ? ` - ${close}` : ''); t = t.toLowerCase().replace(/'/g, r() < .5 ? '' : "'"); }
    else { if (close) parts.push(close); t = parts.map((p, i) => { if (!(i && /,$/.test(parts[i - 1]))) p = p.charAt(0).toUpperCase() + p.slice(1); return /[.!?:,]$/.test(p) || i === parts.length - 1 ? p : p + '.'; }).join(' ');
      if (!/[.!?]$/.test(t)) t += '.'; t = t.replace(/([.?!]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/(^|[.?!]\s+)«g»/g, '$1«g^»'); }      // (the guild's name opening a sentence takes a capital, as it did when it was written in)
    if (S.low && S.bang && r() < S.bang) t += '!';
    if (S.slip && r() < S.slip) t = t.replace(/\bthe /, 'teh ').replace(/\byou\b/, 'u');
    if (!log.includes(t)) return t; }
  return null;
}
/* who writes it: a named hero of that guild, never the guild itself (iq-m5-370); ours from the roster, a rival's from a
   small cast of its own drawn from its id */
function posterOf(g, q, r){
  if (q.id === 0){ const H = Object.values(g.heroes || {}).filter(h => h && h.name); return H.length ? r.pick(H).name.split(' ')[0] : 'Osric'; }
  const k = Math.floor(r()*Math.min(8, Math.max(1, (q.heroes || []).length)));
  return heroName(rng(hashSeed('wallhero', q.id, k)), CAST[k % CAST.length], new Set()).split(' ')[0];
}
const CAST = ['knight', 'cleric', 'ranger', 'mage', 'rogue', 'paladin', 'bard', 'berserker'];
/* the guild's own voice on the wall, for its hero's answers */
export const ourGuild = g => ({id: 0, name: '«G»', style: 'us', banner: {cols: [guildCols(g)[0]]}});
/* post to the wall (and remember it); returns the post or null */
export function wallPost(g, q, key, vars, r, re){
  const R = g.realm; if (!q || !q.banner) return null; r = r || rng(hashSeed('wallpost', g.clock | 0, q.id, key, (R.wallN || 0)));
  const text = compose(g, q, key, vars || {}, r); if (!text) return null;
  R.wall = R.wall || []; R.wallN = (R.wallN || 0) + 1; const p = {id: R.wallN, day: dayNo(g), h: hourOf(g), who: posterOf(g, q, r), g: q.name, rid: q.id, col: q.banner.cols[0], text, key}; if (re) p.re = re;
  R.wall.push(p); if (R.wall.length > WALL_TUNE.keep) R.wall.splice(0, R.wall.length - WALL_TUNE.keep);
  const log = R.wallLog || (R.wallLog = []); log.push(text); if (log.length > WALL_TUNE.span) log.splice(0, log.length - WALL_TUNE.span);
  return p;
}
/* others answer a post: a reply now and then, two sometimes, from guilds online (a jab answered by its target) */
function replies(g, p, on, r, vars){
  const keys = REPLY[p.key]; if (!keys) return; const others = on.filter(q => q.id !== p.rid); if (!others.length) return;
  const n = p.key === 'jab' ? 1 : r() < WALL_TUNE.reply2 ? 2 : r() < WALL_TUNE.reply ? 1 : 0;
  for (let i = 0; i < n; i++){ const q = p.key === 'jab' && vars.target ? vars.target : r.pick(others); const k = r.pick(keys);
    wallPost(g, q, k, Object.assign({}, vars, {reply: 1, rival: (p.g || p.who).toLowerCase()}), rng(hashSeed('wallre', p.id, i, g.realm.seed)), p.id); }
  // our own hero answers too, now and then, with a plain word (never about «G» itself)
  const ok = keys.filter(k => /^(agree|congrats|sympathy|advice)$/.test(k)); if (p.rid !== 0 && ok.length && r() < WALL_TUNE.ours){ const k = r.pick(ok);
    wallPost(g, ourGuild(g), k, Object.assign({}, vars, {reply: 1, rival: (p.g || p.who).toLowerCase()}), rng(hashSeed('wallus', p.id, g.realm.seed)), p.id); }
}
export function wallThread(g, q, key, vars, on){ const r = rng(hashSeed('wallthread', g.clock | 0, q.id, key, g.realm.seed)), p = wallPost(g, q, key, vars, r); if (p && on) replies(g, p, on, r, vars || {}); return p; }

/* ---------------------------------------------------------------- the hour: what happened, and the old timer's chatter */
const pickSite = (r, q, g) => r.pick(SITES.filter(z => !z.gone && !unheard(g, z) && z.grade <= gradeTop(q.rank))) || SITES[0];
const townOf = (r, g) => { const known = Object.keys(((g.life || {}).places) || {}).filter(id => placeById(id)); return (placeById(known.length ? r.pick(known) : 'town') || placeById('town') || {name: 'Greywater'}).name; };
const SLOTS = ['ring', 'helm', 'bow', 'staff', 'shield', 'blade', 'amulet', 'cloak', 'bracer', 'belt'];
export function wallEvents(g, on, ctx){
  const R = g.realm, H = hourOf(g), day = dayNo(g), Sn = R.wallSeen || (R.wallSeen = {}), r = rng(hashSeed('wallev', H, R.seed)), q0 = () => r.pick(on);
  const base = q => ({site: pickSite(r, q, g).name, town: townOf(r, g), cls: anyCls(r), lv: Math.max(1, Math.round(ctx.avgLv(q))), g: pickSite(r, q, g).grade});
  // the weather of the day, once, in the morning
  if (Sn.wx !== day && H % 24 >= 7){ Sn.wx = day; const W = weatherAt(g); if (W.k !== 'cloud' && r() < (W.k === 'clear' ? .25 : .7)){ const q = q0(); wallThread(g, q, 'wx', Object.assign(base(q), {wxk: W.k === 'rain' && W.sev < 2 ? 'rain' : W.k}), on); } }
  // the Cult's meter crossing a line
  { const t = (R.cult && R.cult.threat) || 0, band = t >= 70 ? 2 : t >= 40 ? 1 : 0; if (Sn.cult == null) Sn.cult = band;
    if (band !== Sn.cult){ const up = band > Sn.cult; Sn.cult = band; const q = q0(); wallThread(g, q, up ? 'cult_up' : 'cult_down', base(q), on); } }
  // a new dungeon on the map: a rumour, a guild excited about it
  { const S0 = Sn.sites || (Sn.sites = {}); for (const s of SITES){ if (!s.dyn || S0[s.id]) continue; S0[s.id] = day; if (day > 1 && r() < .6){ const q = q0(); wallThread(g, q, 'rumour', Object.assign(base(q), {site: s.name, legend: 'the old tale'}), on); break; } } }
  // a legend the guild has heard: someone else has too
  { const Lg = (g.life || {}).legends || {}, S1 = Sn.legends || (Sn.legends = {}); for (const [id, rec] of Object.entries(Lg)){ if (S1[id]) continue; S1[id] = day; if (r() < .35){ const q = q0(); wallThread(g, q, 'rumour', Object.assign(base(q), {legend: String(rec.title || 'the legend').toLowerCase()}), on); break; } } }
  // another guild's deed (a first clear, a rank): its rivals and friends talk about it
  for (const q of ctx.list){ const d = (q.deeds || [])[q.deeds ? q.deeds.length - 1 : 0]; if (!d || d.day !== day) continue; const k = `${q.id}:${q.deeds.length}`, S2 = Sn.deeds || (Sn.deeds = {}); if (S2[q.id] === k) continue; S2[q.id] = k;
    if (/^First guild to clear|^Rose to rank/.test(d.text) && r() < .5){ const by = on.find(z => z.id !== q.id); const m = d.text.match(/clear (.+?) \(/); if (by) wallThread(g, by, 'rival_deed', Object.assign(base(by), {rival: q.name.toLowerCase(), site: m ? m[1] : base(by).site}), on); } }
  // the guild's own rank and tales
  { const rk = R.rank; if (Sn.rank == null) Sn.rank = rk; if (Sn.rank !== rk){ Sn.rank = rk; if (rankIndex(rk) >= 1){ const q = q0(); wallThread(g, q, 'you_rank', Object.assign(base(q), {rank: rk}), on); } } }
  { const A = (g.arcs || {}).done || {}, S3 = Sn.tales || (Sn.tales = {}); for (const id of Object.keys(A)){ if (S3[id]) continue; S3[id] = day; if (day - A[id] <= 1 && r() < .45){ const q = q0(); wallThread(g, q, 'you_tale', Object.assign(base(q), {deed: ctx.arcTitle(id)}), on); break; } } }
  // a feast starting somewhere the guilds go
  for (const f of ctx.feastsNow || []){ const k = f.k + ':' + f.place + ':' + f.start; if ((Sn.feast || '') === k) continue; Sn.feast = k; if (r() < .45){ const q = q0(); wallThread(g, q, 'feast', Object.assign(base(q), {feast: f.name, town: (placeById(f.place) || {name: 'town'}).name}), on); } }
  // the guild's Games, the auction
  { const Gm = (R.games || {}).next; if (Gm && Gm.place && Gm.start != null && Sn.games !== Gm.start){ Sn.games = Gm.start; const q = q0(); wallThread(g, q, 'games', Object.assign(base(q), {town: (placeById(Gm.place) || {name: 'town'}).name}), on); } }
  { const Au = R.auction, last = Au && (Au.results || [])[Au.results.length - 1]; if (last && Sn.auction !== last.week && (last.lots || []).length){ Sn.auction = last.week; if (r() < .6){ const q = q0(), lot = last.lots.find(l => l.winner && l.winner !== 'us') || last.lots[0];
      wallThread(g, q, 'auction', Object.assign(base(q), {lot: String(lot.name || 'the top lot').replace(/^The /, 'the ')}), on); } } }
  // the guild growing (iq-m5-201): the roster passing a band, a captain named, its squads out on the roads; on a stream
  // of its own, so the posts above come out as before
  if (on.length){ const rg = rng(hashSeed('wallgrow', H, R.seed)), n = Object.keys(g.heroes || {}).length, band = n >= 72 ? 4 : n >= 52 ? 3 : n >= 36 ? 2 : n >= 20 ? 1 : 0, caps = captainsOf(g).length, gb = q => ({site: pickSite(rg, q, g).name, town: townOf(rg, g), cls: anyCls(rg), lv: Math.max(1, Math.round(ctx.avgLv(q))), g: pickSite(rg, q, g).grade}), out = ((g.squads && g.squads.list) || []).filter(z => z.trip).length;
    if (Sn.grow == null) Sn.grow = band; if (Sn.caps == null) Sn.caps = caps;
    if (band > Sn.grow){ Sn.grow = band; const q = rg.pick(on); wallThread(g, q, (q.stand || 0) < -20 ? 'you_grow_bad' : 'you_grow', gb(q), on); }
    else if (caps > Sn.caps){ Sn.caps = caps; if (rg() < .7){ const q = rg.pick(on); wallThread(g, q, 'you_captain', gb(q), on); } }
    else if (out >= 3 && H % 24 >= 9 && Sn.sq !== day && rg() < .08){ Sn.sq = day; const q = rg.pick(on); wallThread(g, q, 'you_squads', gb(q), on); }
    if (band < Sn.grow) Sn.grow = band; if (caps < Sn.caps) Sn.caps = caps; }
  // the guild's own Heat deed: another guild remarks on it (iq-m5-203)
  { const n = Object.keys(((R.heat || {}).deeds) || {}).length; if (Sn.heat == null) Sn.heat = n; if (n > Sn.heat){ Sn.heat = n; if (r() < .5){ const q = q0(); wallThread(g, q, 'you_heat', base(q), on); } } }
  // what the builds since natural talk added (iq-m5-202): squads called home before a raid, an epic set out, a dungeon
  // filled again, a tale proved wrong, captains, a new name on the honours board
  { const P = R.raids && R.raids.plan, I = P && P.read; if (I && (I.called || []).length && Sn.raidCall !== P.at){ Sn.raidCall = P.at; const by = on.filter(z => z.id !== P.by); if (by.length && r() < .6){ const q = r.pick(by); wallThread(g, q, 'raid_call', base(q), on); } } }
  { const O = R.epics && R.epics.on; if (O && Sn.epic !== O.seed && r() < .5){ Sn.epic = O.seed; const q = q0(); wallThread(g, q, 'epic', base(q), on); } }
  { const S5 = Sn.refill || (Sn.refill = {}); for (const id of Object.keys(R.sites || {})){ const f = R.sites[id] && R.sites[id].fill, s = SITES.find(z => z.id === id && !z.gone); if (!f || f.k !== 'new' || !s || S5[id] === f.at) continue; S5[id] = f.at; if (r() < .4){ const q = q0(); wallThread(g, q, 'refill', Object.assign(base(q), {site: s.name}), on); } break; } }
  { const T = ((R.tales || {}).list || []).find(t => t.set === day && !t.gone && t.truth === 'worse'); if (T && Sn.tale !== T.id){ Sn.tale = T.id; const s = SITES.find(z => z.id === T.site); if (s && r() < .45){ const q = q0(); wallThread(g, q, 'tale_off', Object.assign(base(q), {site: s.name}), on); } } }
  { const n = ((g.squads && g.squads.list) || []).length; if (Sn.squadsN == null) Sn.squadsN = n; if (n >= Sn.squadsN + 3){ Sn.squadsN = n; const q = q0(); wallThread(g, q, 'captains', base(q), on); } else if (n < Sn.squadsN) Sn.squadsN = n; }
  { const F = g.fame && g.fame.firsts, k = F ? Object.keys(F).length : 0; if (Sn.fame == null) Sn.fame = k; if (k > Sn.fame){ Sn.fame = k; if (r() < .5){ const q = q0(); wallThread(g, q, 'fame', base(q), on); } } }
  // two guilds with bad blood between them trade jabs now and then
  if (on.length >= 2 && r() < WALL_TUNE.jab){ const a = r.pick(on), b = r.pick(on.filter(z => z.id !== a.id)), bad = hashSeed('feud', Math.min(a.id, b.id), Math.max(a.id, b.id)) % 3 === 0;
    if (bad) wallThread(g, a, 'jab', Object.assign(base(a), {rival: b.name.toLowerCase(), target: b}), [a, b]); }
  // the old timer's chatter: looking for a party, trading, the day's small talk, a word about the guild
  if (r() < WALL_TUNE.chatter){ const q = q0(), b = base(q), key = r.weighted([['lfg', 3], ['trade', 2], ['chatter', 3], [(q.stand || 0) < -20 ? 'you_bad' : 'you_good', R.renown > 100 ? 1.2 : 0],
      ['grim', (((R.cult && R.cult.threat) || 0) >= 60 ? 2 : 0) + (weatherAt(g).k === 'storm' ? 1.2 : 0)], ['merry', ((ctx.feastsNow || []).length ? 2 : 0) + (weatherAt(g).k === 'clear' ? .4 : 0)], ['places3', .5], ['country', weatherAt(g).k === 'clear' ? .6 : .2], ['ride', .4], ['heat_brag', rankIndex(q.rank) >= 2 ? .5 : 0], ['comm_board', .35]]);      // (a guild's own Heat feat, the boards' commissions: iq-m5-203)
    wallThread(g, q, key, Object.assign(b, {rar: r.pick(['rare', 'fine', 'masterwork', 'gilded']), slot: r.pick(SLOTS)}), on); }
}
/* the wall's talk read on each guild's own page, WHAT THEY SAY (view/groupsheet.js; the menu merges of 15 Dec folded THE WALL's own sheet in there) */
export const SAY_TIPS = {
  theySay: {title: 'What they say', what: 'What this guild posts on the guilds\' wall, and the answers to it, the newest at the foot, each in its own voice.', forWhat: 'A guild\'s talk shows its mood: a boast, a jab, an ask for a party on the Party Finder.', how: 'Nothing to do but read; an ask or an offer has OPEN IN THE FINDER. Open a guild from RANKINGS on RAIDS AND RANKINGS.'}};
