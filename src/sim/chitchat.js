/* Hero chit-chat in town, at the hall and at camp (iq-m5-064, the user's point 14: "more hero chit-chat"). What the
   Company says between things, about what is around them: the place they are in (its kind, its own things), why the
   Company came, the quest it has taken up, the weather and the hour, and each other (by name: the hero the line is about
   is always one of the Company who is there). Each line is then put in the speaker's own voice (sim/voices.js speak), so
   the same words come out differently from each of them. Cosmetic only: lines are chosen with the caller's own random
   (the views' Math.random), and nothing here touches the guild.
   heroChat(g, name, where, o, rnd): where 'town' | 'hall' | 'camp'; o: {place, mates: [names], night, wet}. Returns a
   line or null (the caller then uses its old lines). */
import { isTrue } from './talkgate.js';      /* what a line says of the guild holds as it is said (24 Dec) */
import { placeById, RIVERS } from './world.js';
import { weatherAt, DAY, HOUR, powerAt, NODES, HALL, dayNo } from './realm.js';
import { bellNow } from './militiabell.js';      // the bell rung when raiders passed (iq-m5-216)
import { seasonAt } from './calendar.js';
import { precipFalls } from '../world/rules.js';
import { FORGE_SAY } from './powertalk.js';
import { EMBER_SAY } from './phoenixtalk.js';      // the phoenix's down (iq-m5-353)
import { SET_SAY } from './settalk.js';      // item sets (iq-m5-217)
import { SETS } from './setdata.js';
import { POWERS } from './powers.js';
/* the sky as it is said where they are (iq-m5-094): a wet day falls as snow in the cold country in the depth of winter
   (world/rules.js precipFalls, as the views draw it), so the talk is of snow there, not rain. Talk only */
function skyOf(g, o){ const W = weatherAt(g); if (W.k !== 'rain' && W.k !== 'storm') return W; const P = o && o.place ? placeById(o.place) : null, n = P ? NODES[P.node] : [HALL.x, HALL.y];
  const p = n ? precipFalls(n[0], n[1], P ? P.region : 'vellmarch', seasonAt(Math.floor((g.clock || 0)/DAY) + 1).month) : 0; return p === 2 && W.k === 'rain' ? Object.assign({}, W, {k: 'snow'}) : W; }
import { moodExchange, moodLine, FOLK, MINSTREL, PATRON } from './mood.js';
import { questLog } from './questlog.js';
import { saidLately, VIEW_MEM, voiceFor } from './voices.js';
import { reactLine, reactExchange, groupLine, HOOK } from './talkhook.js';
import { EVERY, everydaySay, everydayEx, bare, folkLine, ctxOf } from './everyday.js';      /* everyday small talk (TK, iq-m5-307) */
import { SOUND_CHAT } from './soundtalk.js';
import { MERES_CHAT } from './merestalk.js';
import './talklines.js';      // the hook's banks, registered (sim/talklines/*.js)      // talk everywhere: what just happened, by its kind (TK1, iq-m5-307)
import { joinStage, isEarly, noteMet, hasMet, JOIN_TUNE, NEW_EX, NEW_SAY, ABOUT_NEW, CHORUS, sayHere } from './newtalk.js';      // a newcomer's weeks, and a full Company together (iq-m5-147)
import { FOUNDER_PART } from './classes.js';
import { washouts } from './roadcross.js';      // the bridges the flood took (iq-m5-216)
import { growNow, GROW_SAY } from './growtalk.js';
import { canCaptain } from './muster.js';
import { pairEx, groupEx, newbieEx, squadOf, squadSay, squadEx, FRIEND_TUNE } from './talklines/friends.js';      // friends' talk: running jokes, a full Company, a newcomer's questions, a squad and its captain (iq-m5-326)      // the guild growing: new hands, captains, squads, the hall filling (iq-m5-201)
import { COMM_SAY, HEAT_SAY } from './heattalk.js';      // commissions and the Heat dial in talk (iq-m5-203)
import { topicChat, topicExchange, otherLine, reunionExchange, TALKBANK_TUNE, friendHurt } from './talkbank.js';      // what is going on, as the builds since natural talk added it (iq-m5-202)

const PLACE_KIND = {
  capital: ['I have never seen so many people in one street.', 'The palace looks taller every time.', 'Everything in {place} costs twice what it should.', 'You could get lost in {place} for a week.', 'The cathedral bells again. Every hour, on the hour.', 'Half the realm\'s gold walks these streets.'],
  port: ['Smell that? Salt and tar.', 'Every boat in the harbour nodding on its line.', 'One day I will take ship from here and not come back. Maybe.', 'The gulls in {place} would steal the boots off your feet.', 'Every sailor here has a story, and every story is a lie.', 'I like a town that ends in the sea.', 'Those ships go places we have only heard of.'],
  mining: ['Soot on everything. Even the bread.', 'You can hear the hammers from the gate.', 'The miners here could out-drink an army.', '{place} never sleeps. The forges see to that.', 'Mind the carts. They do not stop for anyone.', 'Slag tips right up to the walls. Grim, but honest.', 'Half these hills are old workings. Hollow as a drum.'],
  hold: ['Cold enough to crack teeth.', 'The folk of {place} do not waste words.', 'Mead and smoke and old songs. I like it here.', 'Wrap up. The wind in {place} has teeth.'],
  stilt: ['Everything in {place} is damp. Everything.', 'Mind the boardwalk, it bites.', 'Eels again for supper, then.', 'The fen goes on forever from up here.', 'Peat stacks drying on every bank. They burn it for everything.', 'Count the eel traps along that dyke. Somebody eats well.', 'Hear the water slapping under the boardwalk?'],
  town: ['A good honest town, {place}.', 'The inn in {place} does a decent stew.', 'Quiet streets. I could get used to it.', 'Market day, by the look of it.', 'Folk here have long memories.'],
  village: ['Peaceful. Too peaceful.', 'Good to have the pack off for a while.', 'Everyone here knows everyone. And now they know us.', 'Smell the hay. That is a proper smell.', 'Not much to {place}, but what there is, is kind.'],
  fair: ['I lost a silver at the ring toss already.', 'Fried bread! Somebody hold my pack.', 'Every fair is the same fair, and I love it.'],
  camp: ['A camp is a camp. Mud and canvas.', 'Keep your hand on your purse in a war camp.']};
const PURPOSE_SAY = {
  restock: ['Draughts first, then the ale.', 'Who has the list for the market?', 'We need bandages more than we need cake.', 'Supplies, then we sleep. Then we go.'],
  mend: ['Let the healers see to it before it festers.', 'Sit still and let them stitch it.', 'We are not leaving until everyone can walk.'],
  rest: ['A real bed tonight. I may weep.', 'Nobody say the word dungeon for a whole day.', 'Rest first. The world will keep.'],
  feast: ['Feast day! Somebody find me a seat by the fire.', 'Eat now, fight later.', 'I came for the feast and I am not ashamed.'],
  games: ['The Games! I hope our banners are up.', 'Who is entering what? I want a wager.'],
  recruit: ['Keep an eye out for anyone handy with a blade.', 'We could use another pair of hands.', 'Ask at the tavern. The good ones drink early.'],
  sell: ['The pack is heavy. Time to lighten it.', 'Somebody here will pay for this junk.', 'Sell it before we have to carry it again.'],
  rebuild: ['Roll up your sleeves. This town needs us.', 'Bricks, again. At least nobody bites.']};
/* a place's own things, talked of while the Company stays (iq-m5-208, the user, 11 Nov: talk for every new feature):
   the trailhead hamlets' guides, mules and fell lamp, woodcutters, the hart's loaf and the Wealdkin, by the mood of the
   hour (bright on a fine day, gloom at night or in bad weather) */
const PLACE_SAY = {
  cragfoot: {bright: ['The guides say the snow bridges are holding this week.', 'I\'d trust those mules on a ledge before I\'d trust myself.', 'You can see the whole Crag Trail from the top of the hamlet on a day like this.', 'The guides test every step. I like that in a guide.', 'Somebody should tell that lead mule who\'s in charge.'],
    gloom: ['Nobody wants to be up on the fell tonight.', 'They\'ll have the lamp out on the guides\' hut, I expect.', 'Listen to that wind coming off the scree.', 'The guides don\'t like to talk about the other light.', 'Somebody\'s still out there. Look at the guides\' faces.']},
  fernhythe: {bright: ['You can hear the axes from the inn.', 'They never touch the old trees. Not one.', 'A Wealdkin came out to the moot-lodge this morning, they say.', 'I\'d give a lot to see that hart.', 'Smells like sawdust and bread. Good smell.'],
    gloom: ['The trees are very close tonight.', 'I wouldn\'t walk the Greenway after dark.', 'Something\'s moving out past the woodpiles.', 'The Wealdkin will be watching the ways. They always are.', 'They leave a loaf out for the hart. I don\'t blame them.']},
  // the south's hamlets (iq-m5-309, sim/hamlets.js)
  stoneacre: {bright: ['Every wall in this place is dressed stone. Even the pigsty.', 'You can hear the mallets from the inn.', 'The masons say half of Highmoor\'s new wall came out of that yard.',
      'They beat the bounds here with willow wands. The children love it.', 'Grey stone, grey roofs, and the best cider I\'ve had in a month.'],
    gloom: ['The bound stones look like men standing out on the down at dusk.', 'Quiet once the masons put their tools away.', 'They say one of the stones moves. I\'d rather not watch it.',
      'Cold wind off the down tonight.', 'Every house here has a mason\'s mark over the door. Like eyes.']},
  kellbridge: {bright: ['That bridge is older than the capital, they say.', 'The carriers all stop here. Best gossip on the road.', 'You could miss the chapel if you blinked. It\'s the size of a wardrobe.',
      'Watch them bring the big wagons through the ford. It\'s a show.', 'Nice to hear water running under the window.'],
    gloom: ['They light the lamp on the bridge on nights like this.', 'I don\'t like the sound the water makes under the arches.', 'Somebody\'s still out on the road. Poor soul.',
      'They say a bell rings under that bridge. I\'m not listening for it.', 'The ford will be up by morning, with this rain.']},
  saltcote: {bright: ['You can taste the salt on the air before you see the houses.', 'Those pans never go off. Day and night, they say.', 'I like a place where you can hear the sea from bed.',
      'The salt here is whiter than anything in the capital.', 'Fish stew again. I\'m not complaining.'],
    gloom: ['The steam off the boiling house looks like ghosts at dusk.', 'That wind off the sea goes right through you.', 'Somebody\'s walking the strand. I can see a shawl.',
      'Quiet tonight. Just the sea and the fire under the pans.', 'Everything here is grey. The sea, the sky, the stew.']},
  hythecross: {bright: ['Drovers from three counties, all in one inn. Loud.', 'That cross must be older than the road.', 'You can see right across the mere from the green.',
      'I\'d trust that punt with sheep. With me, I\'m less sure.', 'Market day here is half the fun of the road.'],
    gloom: ['Mist on the mere again. I don\'t like not seeing the far bank.', 'The drovers go quiet when the fog comes down.', 'Listen. Something splashing out there.',
      'The landing creaks all night. Old wood.', 'Nobody crosses the mere after dark here. Nobody.']},
  westmarch: {bright: ['Sheep everywhere. I counted forty on the way in and gave up.', 'You can see the Grey from the top of the down.', 'That barn is bigger than the church. Says a lot.',
      'The shepherds\' cheese is worth the walk alone.', 'Quiet, clean air. I could sleep for a week here.'],
    gloom: ['End of the march. Feels like the end of something.', 'The wind comes up off the Grey at night like it\'s looking for you.', 'Who\'s that out on the down? Only a shepherd, I hope.',
      'Not a light between here and the river.', 'The dogs won\'t settle tonight.']},
  withyholme: {bright: ['Every yard\'s got willow stacked in it. Smells green.', 'The basket-makers never stop talking, even weaving.', 'An island of willows in the fen. Who\'d have thought it.',
      'I\'m buying a creel before we go. I\'ve decided.', 'Lovely evening for it, out on the holme.'],
    gloom: ['The fen\'s right up to the doors. Mind your step at night.', 'That big willow on the point gives me the shivers.', 'Lights out on the fen again. Don\'t look at them.',
      'The causeway floods if it rains hard. Then we\'re stuck.', 'Hear that? Just the rods knocking in the dyke. Probably.']},
  // the new places on today's map (sim/newplaces.js)
  sallowbar: {bright: ['Look at that. A whole bridge, standing on end.', 'The bargemen wave at everyone. Everyone!', 'I could watch that bar go up all day.', 'Ore from Cinderhold, carts from the capital, and one inn. Clever inn.', 'The children bet on the barges. I\'ve lost twice.'],
    gloom: ['The river\'s loud tonight. I don\'t like it so near the bed.', 'Somebody\'s in the bar house window with a lantern. Good.', 'What comes down a river at this hour?', 'The chains creak even when the bar\'s down.', 'Nobody\'s crossed for an hour.']},
  hartsmend: {bright: ['There\'s a fox in there with a bandage. He hates it.', 'That owl turned its head all the way round to watch me.', 'They mend anything here. Not swords. I asked.', 'The fawn walked today. Three steps. The whole hamlet clapped.', 'Even the goats look well rested.'],
    gloom: ['Something\'s crying in the end stall. Shall we go and see?', 'Wire. All through those woods. Who does that?', 'Walk softly here at night. They only just got them to sleep.', 'The wolf\'s awake. She\'s looking at the door.', 'There\'s a row of little mounds behind that hedge.']},
  breachwall: {bright: ['Somebody\'s hung their washing on the battlements. I love it here.', 'You can tell the new stone from the old. Give it a winter.', 'The masons sing. Badly. All of them, all day.', 'That old man saluted me. I saluted back. It felt right.', 'The hens go in and out through the hole in the wall like generals.'],
    gloom: ['The wind comes straight in through that gap.', 'What broke a wall that thick?', 'Forty names, he said. He knows every one.', 'I keep looking at the breach. Anything could walk in.', 'Listen. Somebody\'s still on the wall.']},
  halfspan: {bright: ['A market on a bridge to nowhere. Who thought of this?', 'I dropped a bun off the end. A pike had it before it landed.', 'They\'ve named the stalls after the arches that fell.', 'Best view in the fen, and you can buy cheese while you look at it.', 'The cat walks the parapet. The whole parapet. I can\'t watch.'],
    gloom: ['Don\'t go near the end in this light.', 'You can hear the river going round the fallen stones.', 'It just stops. The whole road just stops.', 'I saw a light on the other stump. There\'s nobody over there.', 'How many were on it when it went?']},
  turfstead: {bright: ['There\'s a goat on that roof. There\'s a goat on all of them.', 'You\'d walk straight past this place if it weren\'t for the smoke.', 'I want a house with a lawn on top.', 'I sat down on a nice bank and somebody came out of it.', 'That kid\'s following us. I haven\'t fed it. Much.'],
    gloom: ['A whole house. The hill just took it.', 'It\'s very quiet with all that earth on your head.', 'Is the ceiling meant to drip?', 'I dreamed the door wouldn\'t open. I\'d like to sleep outside.', 'The goats won\'t go near the slide after dark.']},
  merchantsrise: {bright: ['That\'s not a house. That\'s four houses holding hands.', 'Somebody\'s combed the grass.', 'The fish in there have names. They told me the names.', 'I\'ve been called sir three times. I\'m beginning to like it.', 'Smell that? That\'s butter. All of it\'s butter.'],
    gloom: ['Every window lit, and every door locked.', 'They look at our boots before they look at us.', 'All that silver, and the gatekeeper\'s coat\'s in holes.', 'I don\'t like a place this clean. Where does it all go?', 'Somebody up here\'s lost a fortune. You can hear them not saying it.']},
  orrinsrest: {bright: ['A whole hall for things nobody wanted. I like them.', 'There\'s ivy on that wall older than my family.', 'I was going to laugh at the button. Then I saw its lamp.', 'That cat has never once been told to move.', 'You could hear a pin drop. They\'d keep the pin.'],
    gloom: ['Somebody loved every one of those, once.', 'All those little lamps, and one of them\'s out.', 'They say he only meant to sit a minute.', 'It\'s very quiet here. I keep thinking of people.', 'Whose shoe was that? It\'s so small.']},
  guildmoot: {bright: ['Look at all those banners. Ours is the straightest.', 'I can smell four different suppers.', 'That big one lifted a pony last year. The pony didn\'t mind.', 'No sharp swords for a whole field. It\'s like a holiday.', 'Somebody\'s teaching the marshal\'s dog to salute.'],
    gloom: ['There\'s a pitch over there with nothing on it.', 'They stopped talking when we walked past.', 'Half of these will be robbing the other half by spring.', 'The rain\'s got into every tent but the marshal\'s.', 'I looked for someone I knew. They didn\'t come this year.']},
  chalkminster: {bright: ['They race here. In the actual town.', 'Everything\'s white. I feel underdressed.', 'That horse looked at me as if I owed it money.', 'I could live somewhere with this much sky.', 'Did you see the size of that rider? He\'d fit in my pack.'],
    gloom: ['All that open hill, and nowhere to hide on it.', 'One of the runners went lame. The whole street\'s gone quiet.', 'The wind never stops up here, does it?', 'You can see the weather coming an hour off. It isn\'t any help.', 'There\'s a stable door with a wreath on it.']},
  dewpond: {bright: ['I can see our road from here. All of it.', 'They\'ve a pond on top of a hill. Just sitting there.', 'It\'s a horse. I\'ve decided.', 'The turf\'s like a bed. I may have tried it.', 'Larks! Listen. I can\'t even see them.'],
    gloom: ['Something was here before all this. You can feel it in the hill.', 'The pond was very still last night. Too polite to be water.', 'It\'s a long way down, and there\'s no wall.', 'They keep it clean and don\'t know why. Would you want to know?', 'I don\'t like a hill that looks back.']},
  sarsencross: {bright: ['Somebody carried those. On purpose!', 'I got thirty-eight. Beat that.', 'That one\'s shaped like the quartermaster.', 'There\'s a wren nesting in the big one. Good for her.', 'They\'ve named a pie after the leaning one.'],
    gloom: ['Do they look closer to you?', 'Whoever made it had all the time in the world. And then hadn\'t.', 'I don\'t care for the middle.', 'There\'s no birds inside the ring. Round it, yes.', 'It\'s older than the oldest thing I know, and it\'s just stood there.']},
  ...SOUND_CHAT, ...MERES_CHAT,
  bellwether: {bright: ['Listen to that. It\'s like walking into a clock.', 'She rang one bell, and forty sheep looked round.', 'I found my note. It\'s a goat\'s.', 'They let me strike the big one!', 'You could find this town with your eyes shut.'],
    gloom: ['They\'re all looking at the hill. Nobody\'s saying why.', 'It\'s the bell that stops that you notice.', 'Eleven years, over one note. I\'ve had shorter wars.', 'There\'s a bell on that wall with no name under it.', 'I keep hearing one that isn\'t there.']},
  ramsfold: {bright: ['That\'s a lot of wool with legs.', 'The dog\'s doing all the work. They all are, but the dog knows it.', 'I held a lamb. I\'m a different person now.', 'They sing when they clip. The sheep nearly join in.', 'Everybody smells of the same soap.'],
    gloom: ['They lost nine in the last snow. They\'ve all got names, you know.', 'Hear that? One of them\'s calling, and nobody\'s answering.', 'It\'s lonely out there with only a lamp and a dog.', 'Something\'s been at the far hurdles.', 'That ewe\'s still looking for it.']},
  barefold: {bright: ['Smell that. From an altar!', 'She\'s planted thyme in a cultist\'s face.', 'They\'ve hung the washing on the sermon poles.', 'He showed me his shoes. He was so proud of those shoes.', 'Somebody\'s painted a daisy on the fence. It\'s a very black fence.'],
    gloom: ['Nobody here walks behind you. They all know what that\'s like.', 'All those shoes, and nobody in them.', 'What did they make you do, up there?', 'She was talking, and then she just stopped.', 'It\'s a good fence. It was built to keep people in.']}};
/* the quest in hand, said the way people mention a job (iq-m5-114: its title is the journal's, never said in quotes) */
const QUEST_SAY = ['We\'re not here for the sights. There\'s the job.', 'Don\'t forget why we came.', 'Somebody\'s counting on us for this one.', 'After this job, I want a long sleep.', 'What do you make of this business we\'ve taken on?', 'I keep turning this job over in my head.',
  'The sooner it\'s done, the sooner we\'re home.', 'Any word on the job?', 'This job\'s been nagging at me.', 'Let\'s not dawdle. People are waiting on us.'];
const WX_SAY = {rain: ['Rain again. My boots will never be dry.', 'At least the rain keeps the dust down.', 'Get under the eaves.', 'Wet to the skin, and smiling. Look at me.'],
  storm: ['Listen to that thunder.', 'Nobody sane is out in this.', 'The roof\'s holding. Just.', 'That one shook the windows.', 'Stay in, I would.'],
  snow: ['Snow again. My toes gave up an hour ago.', 'Watch the ice by the well.', 'Hear how quiet the snow makes everything?', 'Knock the snow off your boots before you come in.'],
  fog: ['Can\'t see the end of the street.', 'Fog like this hides things. Stay close.', 'Damp to the bone in this fog.', 'Lost the church tower completely.', 'It\'ll burn off by noon.'],
  clear: ['Fine day for it.', 'Sun on my face. I\'d forgotten what that\'s like.', 'Good walking weather tomorrow, if it holds.', 'Warm, for once.', 'Not a cloud anywhere.'],
  night: ['Late. We should turn in.', 'Stars are out.', 'Lamps lit already? Where does the day go?', 'One more, then bed.', 'Quiet out, this late.']};
const MATE_SAY = ['{mate} snores like a bear in a barrel.', 'Has anyone seen {mate}?', 'Your round, {mate}.', '{mate}\'s got sharper since the last job.', 'I\'d follow {mate} into any crypt. Don\'t tell them.',
  '{mate} still owes me a silver.', '{mate} keeps humming that same song.', 'Watch {mate}. They\'re up to something.', 'Who ate my pie? Was it you, {mate}?', 'I worry about {mate}. They push too hard.',
  '{mate} says the next one\'s easy. They always say that.', 'Somebody get {mate} a proper hat.', 'Did {mate} ever get that boot mended?', '{mate}\'s been quiet today.', 'I\'ll say this for {mate}: never late.'];
const HALL_SAY = ['The hall looks better every week.', 'Every building with a roof on it now. Look at that.', 'The Steward\'s got his ledger out again.', 'Home. Proper home.', 'Who left the forge door open?', 'The training yard needs new straw dummies.',
  'I could sleep for a week in those bunks.', 'The cook\'s tried something new. I\'m not sure about it.', 'Somebody\'s always hammering.', 'Somebody\'s pinched my good blanket.', 'The new roof keeps the rain out. Mostly.', 'Smells like bread. Proper bread.',
  'Quiet without the Company here.', 'The dog\'s got into the kitchen again.', 'Somebody should mend that gate.'];
const CAMP_SAY = ['Packs down. My shoulders thank you.', 'Unroll the bedrolls before it gets dark.', 'Who\'s got first watch?', 'Pass the bread, and the salt.', 'Another night under canvas.', 'Best part of any camp, a fire.', 'My boots are still wet.', 'One more job from here, then home.', 'Quiet out tonight. I don\'t trust it.',
  'Shove up, you\'re in the smoke.', 'Who packed the onions? Thank you.', 'That log\'s too wet. It\'ll only spit.', 'My back\'s going to hate this ground.', 'Somebody stir the pot.', 'Listen to the wind in those trees.',
  'Don\'t sit on my bedroll.', 'Is that owl following us?', 'I\'ll sleep in my boots tonight.'];

/* the road's crossings remembered (iq-m5-216, sim/roadcross.js): the bridge the Company found washed out, while it is
   mended and once it has walked over it new */
const BRIDGE_SAY = {mending: ['That bridge by {near} will be a week yet. Wet boots till then.', 'Still the ford by {near}, I suppose.', 'At least someone\'s mending that bridge by {near}.', 'My boots haven\'t dried since that ford.'],
  mended: ['Good work on that new bridge by {near}.', 'I like a bridge that smells of fresh pine.', 'Dry feet over the river by {near}. Small mercies.', 'They built that bridge back quicker than I thought.']};
/* what has just happened where they are (iq-m5-216, the history audit's partial pieces): the bell rung when raiders passed
   on their road to the hall (sim/militiabell.js), the Company back off the evening tide from Gull Rock (sim/gullrock.js),
   a piece of the speaker's own just fitted by a local craft (sim/wayfare.js), a village wake's mark on the speaker's
   pilgrim's scrip (sim/pilgrims.js). Each only while it is fresh, and only where it happened */
const NOW_SAY = {
  bell: ['That bell. Whoever it was, they were riding for our hall.', 'Raiders on the road home, and us stood here.', 'I hope the guards heard the bell too.', 'Did anyone see their colours?', 'They rang it for us, that bell. Decent of them.', 'If they want the hall, they can come through the gate like everyone else.'],
  gull: ['My legs still think they are on the boat.', 'Solid ground. I will never take it for granted again.', 'Those seals were the best thing I have seen all year.', 'I can still taste the salt.', 'The skipper never stopped humming, the whole way back.', 'Gull Rock from the quay looks so small now.'],
  gullRough: ['I am never getting in a boat again. Until the next time.', 'Somebody hold my head. The ground is still moving.', 'That crossing back was worse than the one out.'],
  gullCave: ['Whatever was in that cave, I am glad we left it.', 'We should have stayed out of that cave.', 'The tide brought us home, and I have never been so glad of it.'],
  fitted: ['Feel this. They did a proper job on it.', 'Fitted for the weather down there. Let us hope it is worth the coin.', 'It sits better already.', 'The fitters here know their trade.', 'I will think kindly of this town when it is cold and wet below.'],
  bellHall: ['A bell rang for us down the road. They are coming.', 'Word from the bell: they will be at the gate soon.', 'Shutters up, blades out. The bell has rung.', 'Let them come. We heard them coming.'],
  wake: ['Another mark on my scrip. A wake counts for something.', 'The procession was lovely. The saint\'s mark is on my scrip.', 'I walked behind the saint today. It felt right.', 'Small shrines are holy too.', 'The priest marked my scrip and wished me a good road.']};
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : m);
/* the count of lines it can say (for the notes and the policing) */
export const chitchatLines = () => [PLACE_KIND, PURPOSE_SAY, WX_SAY, FORGE_SAY, NOW_SAY, BRIDGE_SAY, SET_SAY].reduce((a, T) => a + Object.values(T).reduce((b, x) => b + x.length, 0), 0) + QUEST_SAY.length + MATE_SAY.length + HALL_SAY.length + CAMP_SAY.length + Object.values(PLACE_SAY).reduce((a, M) => a + M.bright.length + M.gloom.length, 0);
export const CHITCHAT = {PLACE_KIND, PURPOSE_SAY, QUEST_SAY, WX_SAY, MATE_SAY, HALL_SAY, CAMP_SAY, FORGE_SAY, PLACE_SAY, NOW_SAY, BRIDGE_SAY, SET_SAY};

/* the town's counters as the heroes see them (iq-m5-208: every counter drawn as a place, and talk for every new
   feature): a word about a place's temple, apothecary, stables, smithy, jeweller or library when the town has one */
const COUNTER_TALK = {
  temple: ['I\'d like to stand in that temple\'s coloured light a while. Just stand.', 'The priests here keep the basins full. That\'s a kindness, in a town like this.', 'Light a candle at the rail before we go. For the ones who aren\'t walking with us.'],
  shrine: ['That little shrine\'s got fresh flowers again. Someone here cares.', 'A ledge, a saint and a candle. Sometimes that\'s enough.'],
  apothecary: ['Smell that? The apothecary\'s got half the hedgerow drying from the beams.', 'We should stock up on dressings while we\'re here. Just in case.', 'Red for wounds, green for mending. I always forget which.'],
  stables: ['There\'s a mule in the stables I\'ve taken a liking to. Don\'t tell anyone.', 'A faster beast would save us days on the road. Worth thinking about.'],
  smithy: ['The smith here could put a proper edge on this. It\'s been chipping.', 'I like a town with a working forge. You can hear it from the square.'],
  jeweller: ['The jeweller\'s tray had a ruby on it this morning. Our forge would like that.', 'Looked through the jeweller\'s glass. Couldn\'t afford the dust off it.'],
  library: ['The library here has a ladder to the beams and every rung creaks.', 'If there\'s a book on that desk for one of us, it\'s worth the gold.']};
export function heroChat(g, name, where, o, rnd){
  const r = rnd || Math.random, pick = a => a[Math.floor(r()*a.length)], P = o && o.place ? placeById(o.place) : null, mates = ((o && o.mates) || []).filter(n => n !== name && g.heroes[n]);
  const pool = [];
  const add = (lines, w, v, kind) => { if (lines && lines.length) pool.push([lines, w, v || {}, kind || null]); };
  if (mates.length && !VIEW_MEM.names.slice(-3).some(Boolean)) add(MATE_SAY, 2, {mate: pick(mates)});      // (not straight after a line that named someone, iq-m5-114)
  const W = skyOf(g, o), wx = o && o.night ? 'night' : W.k === 'cloud' ? null : W.k; if (wx) add(WX_SAY[wx], wx === 'clear' ? .8 : 1.6);
  const q = questLog(g).find(e => e.state === 'inhand' || e.tracked) || questLog(g).find(e => e.state === 'accepted'); if (q) add(QUEST_SAY, where === 'town' ? 1.2 : .8, {quest: q.title});
  if (where === 'town' && P){ add(PLACE_KIND[P.kind] || PLACE_KIND.town, 2.2, {place: P.name}); const PS = PLACE_SAY[P.id]; if (PS) add(PS[(o && o.night) || ['rain', 'storm', 'fog', 'snow'].includes(W.k) ? 'gloom' : 'bright'], 1.8); const Lp = g.life && g.life.place === P.id && g.life.purpose; if (Lp && PURPOSE_SAY[Lp.k]) add(PURPOSE_SAY[Lp.k], 1.6);
    // what has just happened here (iq-m5-216)
    const day = dayNo(g), h = g.heroes[name];
    if (bellNow(g, P.id)) add(NOW_SAY.bell, 2.6, {}, 'bell');
    const GR = g.realm && g.realm.gull, last = GR && GR.finds && GR.finds[GR.finds.length - 1];
    if (P.id === 'saltmere' && last && last.day === day) add(last.k === 'cave' && !last.won ? NOW_SAY.gullCave : last.rough ? NOW_SAY.gullRough.concat(NOW_SAY.gull) : NOW_SAY.gull, 2, {}, 'gullback');
    if (h && Object.values(h.gear || {}).some(it => it && it.fit && it.fit.place === P.id && it.fit.day === day)) add(NOW_SAY.fitted, 2.2, {}, 'fitted');
    const wm = h && h.scrip && h.scrip.wakes && h.scrip.wakes[h.scrip.wakes.length - 1]; if (wm && wm.place === P.id && wm.day === day) add(NOW_SAY.wake, 2.2, {}, 'wakemark'); }
  if (where === 'town' && P){ const cs = Object.keys(COUNTER_TALK).filter(k => P.services.includes(k)); if (cs.length) add(cs.flatMap(k => COUNTER_TALK[k]), .7); }      // the town's counters (iq-m5-208)
  // the bridge by the road (iq-m5-216): while it is mended after the Company found it gone, and for a few days after it
  // crossed it new
  { const day = Math.floor((g.clock || 0)/DAY) + 1, W = washouts(g).filter(w => w.seen != null ? day - w.seen <= 4 : day - w.day <= 6).slice(-1)[0];
    if (W && where !== 'hall') add(BRIDGE_SAY[W.seen != null ? 'mended' : 'mending'], .9, {near: W.near}); }
  if (where === 'hall'){ add(HALL_SAY, 2); for (const [k, w] of Object.entries(growNow(g))) add(GROW_SAY[k], .5*w); const RP = g.realm && g.realm.raids && g.realm.raids.plan; if (RP && RP.bells && RP.bells.length) add(NOW_SAY.bellHall, 3, {}, 'bell'); }      /* the bell's word reached the hall (iq-m5-216) */
  if (where === 'hall' && g.forge){ const day = Math.floor((g.clock || 0)/DAY), R = g.forge.roll || {}, L = Object.entries(R).filter(([id, e]) => POWERS[id] && e && e.day != null && day - e.day <= 3).sort((a, b) => b[1].day - a[1].day)[0], I = g.forge.lastImprint;      // the forge's news (iq-m5-199)
    if (g.forge.lastEmber != null && day - g.forge.lastEmber <= 5) add(EMBER_SAY.ember, 2.5); if (g.forge.lastLine != null && day - g.forge.lastLine <= 4) add(EMBER_SAY.lined, 2);      /* (iq-m5-353) */
    if (L) add(FORGE_SAY.learned, 2.5, {power: POWERS[L[0]][0]}); if (I && POWERS[I.pid] && day - I.day <= 3) add(FORGE_SAY.imprinted, 3, {power: POWERS[I.pid][0]}); }
  if (g.sets && (where === 'hall' || where === 'town')){ const day = Math.floor((g.clock || 0)/DAY) + 1, S = g.sets;      // the sets' news (iq-m5-217, sim/sets.js)
    if (where === 'hall' && S.lastSeal && day - S.lastSeal.day <= 3) add(SET_SAY.sealed, 2.5, {item: S.lastSeal.name});
    for (const [id, Q] of Object.entries(S.q || {})){ if (!SETS[id] || !Q) continue; if (Q.done != null && day - Q.done <= 5) add(SET_SAY.whole, 2.5, {set: SETS[id].name.replace(/^The /, 'the ')}); else if (Q.open != null && Q.done == null && day - Q.open <= 4) add(SET_SAY.heard, 1.6, {set: SETS[id].name.replace(/^The /, 'the ')}); } }
  if (where === 'camp') add(CAMP_SAY, 2);
  // the guild board's commissions and the Heat dial, read only (iq-m5-203): a note in hand or pinned, one just met, the dial
  { const C = (g.realm || {}).comm, day = Math.floor((g.clock || 0)/DAY), log = (C && C.log) || [], last = log[log.length - 1];
    if (last && day - last.day < 1) add(last.size === 'w' ? COMM_SAY.done.concat(COMM_SAY.weekly) : COMM_SAY.done, .25);
    else if (C && (C.list || []).some(c => !c.done && c.got > 0)) add(C.pin ? COMM_SAY.pinned.concat(COMM_SAY.open) : COMM_SAY.open, where === 'town' ? .35 : .2);
    if (C && (C.list || []).some(c => c.done && !c.paid)) add(COMM_SAY.weekly, .3);
    const Hh = (g.realm || {}).heat, dial = ((g.charter || {}).heat) | 0;
    if (Hh && Hh.drop && dial) add(HEAT_SAY.loss, .5); else if (dial && Hh && Hh.runs) add(HEAT_SAY.on, .25);
    if (Hh && Hh.deeds && Object.values(Hh.deeds).some(d => day - d <= 2)) add(HEAT_SAY.deed, .8); }
  // a newcomer's own weeks (iq-m5-147, sim/newtalk.js): their own lines while they find their feet, and a founder's word
  // about one of them who is there (a founder only: the newcomer's friends at the hall are the founders)
  LAST.kind = null; const st = joinStage(g, name), newMate = FOUNDER_PART[name] ? mates.find(n => joinStage(g, n)) : null;
  if (st && NEW_SAY[st]) add(sayHere(NEW_SAY[st], where), 6*JOIN_TUNE.views[st], {}, 'newcomer');
  else if (newMate){ const ns = joinStage(g, newMate); if (ABOUT_NEW[ns]) add(sayHere(ABOUT_NEW[ns], where), 3*JOIN_TUNE.views[ns], {new: newMate}, 'newcomer'); }
  // what is going on now (sim/talkbank.js, iq-m5-202): a raid coming, squads called home, a dungeon filled again, a friend
  // worn thin, the coach ride in; weighed up when something is going on, so the talk follows the situation
  { const tc = topicChat(g, name, where, o, r, t => saidLately(null, t)); if (tc) add([tc.text], TALKBANK_TUNE.chat, {}, 'topic:' + tc.topic); }
  // what just happened, by its kind (sim/talkhook.js, TK1): a road's danger met, a town's day, a floor's turn; the Company's
  // own lines for it in the speaker's voice, else its family's; a hero outside the Company speaks as the guild's heroes
  { const h0 = g.heroes[name], co = ((g.company || {}).members || []).includes(name), hk = h0 ? reactLine(g, voiceFor(h0), where, Object.assign({}, o, {grave: friendHurt(g, Object.assign({name, mates}, o)), me: name, ctx: ctxOf(g, Object.assign({}, o, {grave: friendHurt(g, Object.assign({name, mates}, o))}))}), r, co ? 'company' : 'heroes') : null;      // (nothing light while a friend is down)
    if (hk){ const tx = hk.text.replace(/^([a-z]+\|)+/, ''); add([tx], HOOK.chat, Object.assign({place: P ? P.name : '', mate: mates[0] || ''}, hk.slots), 'hook:' + hk.kind); }
    // everyday small talk here, in the speaker's voice (sim/everyday.js): the most of what people say is about nothing much
    if (h0){ const gr = friendHurt(g, Object.assign({name, mates}, o)), ev = everydaySay(where, voiceFor(h0), gr, ctxOf(g, Object.assign({}, o, {grave: gr}))).map(bare); add(ev, EVERY.chat, {mate: mates[0] || ''}, 'everyday'); } }
  // a squad's captain talks like the leader of a small band, its members defer to them (iq-m5-326): at the hall and in
  // a town, wherever the squad's heroes are seen
  if (where === 'hall' || where === 'town'){ const q = squadOf(g, name), h0 = g.heroes[name];
    if (q && h0 && g.heroes[q.leader] && canCaptain(g.heroes[q.leader])){ const gr = friendHurt(g, Object.assign({name, mates}, o)), cap = q.leader === name;
      add(squadSay(cap, voiceFor(h0), gr, q.leader), FRIEND_TUNE.squad*(cap ? 1.4 : 1), {}, 'squad'); } }
  if (!pool.length) return null;
  // a line said lately (by anyone) is not said again inside the span (iq-m5-114); a pool with nothing fresh steps aside
  const ok = isTrue(g, {where}); for (const p of pool) p[0] = p[0].filter(t => !saidLately(null, fill(t, p[2])) && ok(fill(t, p[2]), p[3] && p[3].replace(/^\w+:/, ''))); const live = pool.filter(p => p[0].length); if (!live.length) return null;
  let t = r()*live.reduce((a, p) => a + p[1], 0); for (const [lines, w, v, kind] of live){ t -= w; if (t <= 0){ LAST.kind = kind; return fill(pick(lines), v); } }
  const [lines, , v, kind] = live[live.length - 1]; LAST.kind = kind; return fill(pick(lines), v);
}
/* what kind of line heroChat last gave ('newcomer' or null), for the policing's count (tools/police/talkshare147.mjs) */
export const LAST = {kind: null};

/* ---------------------------------------------------------------- the mood of the place (iq-m5-078, sim/mood.js)
   What a town, the hall or a camp is like now, as the mood engine's families: the sky (storm, rain, fog, snow, night,
   dawn, a fine day), the place (a burned town, a feast, a tavern late at night, the hall, a camp by the road, a town),
   the guild (wealth or hardship by its gold against its level, the Cult's threat) and the Company (a friend wounded or
   away mending, a rival near). Read only.
   o: {place, mates, night, raided, feast, tavern, rival, road} */
const hour = g => ((g.clock || 0) % DAY) / HOUR;
export function townMood(g, where, o){
  o = o || {}; const fams = {}, slots = {}, add = (k, w) => { fams[k] = Math.max(fams[k] || 0, w); }, H = hour(g), W = skyOf(g, o);
  const night = o.night != null ? o.night : H < 6 || H >= 21;
  if (W.k === 'storm') add('storm', 2); else if (W.k === 'rain') add('rain', W.sev >= 2 ? 1.6 : 1); else if (W.k === 'fog') add('fog', 1.4); else if (W.k === 'snow') add('snow', 1.4); else if (W.k === 'clear' && !night) add('clear', .7);
  if (night) add('night', 1.1); else if (H >= 5 && H < 8) add('dawn', 1.2);
  if (where === 'hall'){ add('hall', 1.5); for (const [k, w] of Object.entries(growNow(g))) add(k, w); } else if (where === 'camp') add('camp', 1.6);
  else { add('town', 1);
    if (o.raided) add('burned', 3); if (o.feast) add('feast', 3); if (o.tavern || H >= 20 || H < 2) add('tavern', o.tavern ? 2.2 : .6); }
  if (o.road) add('road', 1.2);
  { const P = o.place ? placeById(o.place) : null;      // the country round the place, and its water (iq-m5-209)
    if (P && (P.region === 'gloamfen' || P.kind === 'stilt')) add('fenland', 1.1); else if (P && (P.region === 'cinder' || P.kind === 'mining')) add('cinder', 1.1);
    if (P && where === 'town' && (P.kind === 'port' || P.kind === 'stilt' || RIVERS.some(Rv => (Rv.landings || []).includes(P.node)))) add('waterside', .7); }
  const lv = Math.max(1, ...Object.values(g.heroes || {}).map(h => h.lv || 1)), k = powerAt(lv)/720, gold = g.gold || 0;
  if (gold > 9000*k) add('wealth', .9); else if (gold < 400*k) add('hardship', 1.1);
  const threat = ((g.realm && g.realm.cult) || {}).threat || 0; if (threat >= 60) add('cult', (threat - 40)/30);
  if (o.rival) add('rival', 1);
  const mates = (o.mates || []).filter(n => g.heroes && g.heroes[n]);
  const hurt = mates.find(n => (g.heroes[n].injuredUntil || 0) > (g.clock || 0)); if (hurt){ slots.hurt = hurt; add('wounded', 1.3); }
  const away = ((g.realm && g.realm.rejoin) || []).find(q => q && g.heroes && g.heroes[q.name] && (q.phase === 'healers' || q.phase === 'mend')); if (away){ slots.fallen = away.name; add('fallen', 1.2); }
  if (o.place){ const P = placeById(o.place); if (P) slots.place = P.name; }
  return {fams, slots, lean: o.feast ? {merry: 1.4, lively: 1.2} : o.raided ? {grieving: 1.3, merry: .5} : {}};
}
const asHero = (g, n) => { const h = g.heroes && g.heroes[n]; return h ? {name: n, cls: h.cls, traits: h.traits || [], mood: h.mood || 0} : null; };
/* an exchange between two of the Company in a town, the hall or a camp: {text, reply: {name, text}} (the reply said a
   moment later by its hero), or {text} alone, or null. Lines are plain: the caller puts each in its speaker's voice */
export function heroExchange(g, name, where, o, rnd){ const ok = isTrue(g, {where});      /* (every turn of it true, or another is found) */
  for (let i = 0; i < 3; i++){ const x = exchangeOf(g, name, where, o, rnd); if (!x || [x.text, x.reply && x.reply.text, ...(x.more || []).map(m => m.text)].every(t => !t || ok(t, x.topic || x.fam))) return x; }
  return null; }
function exchangeOf(g, name, where, o, rnd){
  const r = rnd || Math.random, me = asHero(g, name); if (!me) return null;
  const mates = ((o && o.mates) || []).filter(n => n !== name).map(n => asHero(g, n)).filter(Boolean), ctx = townMood(g, where, o);
  if (!mates.length){ const s = moodLine(ctx, me, r); return s ? {text: s.text, by: name, mood: s.mood, fam: s.fam, reply: null} : null; }
  // a newcomer's weeks, and a full Company together (iq-m5-147)
  const nx = newcomerExchange(g, name, mates, where, o, r); if (nx) return nx;
  const ch = chorus(name, mates, where, r); if (ch) return ch;
  // a reunion (sim/talkbank.js, iq-m5-202): the welcome or the returner's own words, the answer, then the news since
  if (r() < TALKBANK_TUNE.reunion){ const rx = reunionExchange(g, name, Object.assign({}, o, {mates: mates.map(m => m.name)}), r, t => saidLately(null, t)); if (rx) return rx; }
  // an exchange about what is going on (sim/talkbank.js, iq-m5-202): the reply from one of the others, never the friend it is about
  if (r() < TALKBANK_TUNE.ex){ const tx = topicExchange(g, name, where, Object.assign({}, o, {mates: mates.map(m => m.name)}), r, t => saidLately(null, t));
    if (tx){ const by = mates.filter(m => !tx.about || m.name !== tx.about), b = by.length ? by[Math.floor(r()*by.length)] : null;
      if (b) return {text: tx.text, by: name, mood: tx.mood, fam: 'topic', topic: tx.topic, reply: {name: b.name, text: tx.reply}}; } }
  // what just happened, talked over (sim/talkhook.js, TK1): the speaker's opener in their voice and one of the others' answer
  if (r() < HOOK.reply){ const hx = reactExchange(g, voiceFor(g.heroes[name]), where, Object.assign({}, o, {me: name, ctx: ctxOf(g, o)}), r); if (hx){ const [A, B2] = hx.pair.map(s => s.replace(/^([a-z]+\|)+/, '')); const L2 = hx.by ? mates.filter(m => hx.by.includes(m.name)) : mates; if (!saidLately(null, A) && L2.length){ const b = L2[Math.floor(r()*L2.length)]; return {text: A, by: name, mood: null, fam: 'hook', topic: hx.kind, reply: {name: b.name, text: B2}}; } } }
  // the speaker opens (else another of them, when nothing fits the speaker); one of the others answers. Those who may
  // answer are drawn from everyone there (iq-m5-147: before, only the first three, so a fifth or sixth never answered)
  const pool = mates.slice(); for (let i = pool.length - 1; i > 0; i--){ const j = Math.floor(r()*(i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  // friends' talk (iq-m5-326): two founders' running joke, a newcomer's everyday question, a captain and their squad
  { const gx = friendHurt(g, Object.assign({name, mates: mates.map(m => m.name)}, o)), said = t => saidLately(null, t);
    if (r() < FRIEND_TUNE.pair){ const pj = pairEx([name, ...mates.map(m => m.name)], r, gx, said); if (pj && pj.a === name) return {text: pj.lines[0], by: name, mood: null, fam: 'friends', reply: {name: pj.b, text: pj.lines[1]}, more: pj.lines.slice(2).map((t, i) => ({name: i % 2 ? pj.b : pj.a, text: t}))}; }
    const nw = [name, ...mates.map(m => m.name)].find(n => isEarly(joinStage(g, n))), fd = [name, ...mates.map(m => m.name)].find(n => FOUNDER_PART[n]);
    if (nw && fd && (name === nw || name === fd) && r() < FRIEND_TUNE.newbie){ const x = newbieEx(r, gx, said); if (x){ const a = x.first === 'N' ? nw : fd, b = a === nw ? fd : nw; if (a === name) return {text: x.lines[0], by: a, mood: null, fam: 'friends', reply: {name: b, text: x.lines[1]}}; } }
    const q = squadOf(g, name); if (q && q.leader === name && canCaptain(g.heroes[name]) && r() < FRIEND_TUNE.squadEx){ const sm = mates.filter(m => (q.members || []).includes(m.name)); if (sm.length){ const x = squadEx(r, gx); if (x && !said(x[0])) return {text: x[0], by: name, mood: null, fam: 'squad', reply: {name: sm[0].name, text: x[1]}, more: x.slice(2).map((t, i) => ({name: i % 2 ? sm[0].name : name, text: t}))}; } }
    if (mates.length >= 4 && r() < FRIEND_TUNE.group){ const gl = groupEx(where, mates.length + 1, r, gx, said); if (gl){ const who = pool.slice(); return {text: gl[0], by: name, mood: null, fam: 'friends', reply: {name: who[0].name, text: gl[1]}, more: gl.slice(2).map((t, i) => ({name: who[(i + 1) % who.length].name, text: t}))}; } } }
  // everyday small talk, talked over (sim/everyday.js): the speaker opens, one of the others answers (and, with friends'
  // talk, it may drift on a line or two)
  if (r() < EVERY.ex && pool.length){ const gx = friendHurt(g, Object.assign({name, mates: mates.map(m => m.name)}, o)), x = everydayEx(where, voiceFor(g.heroes[name] || {}), r, gx, ctxOf(g, Object.assign({}, o, {grave: gx}))); if (x && !saidLately(null, x[0])) return {text: x[0], by: name, mood: null, fam: 'everyday', reply: {name: pool[0].name, text: x[1]}, more: x.slice(2).map((t, i) => ({name: i % 2 ? pool[0].name : name, text: t}))}; }
  const c = moodExchange(ctx, [me, ...pool.slice(0, 3)], r, null, true); if (!c) return null;
  const [a, b] = c.lines; return {text: a.text, by: a.h.name, mood: c.mood, fam: c.fam, reply: b ? {name: b.h.name, text: b.text} : null};
}
/* a newcomer's two-line exchange (sim/newtalk.js NEW_EX): the newcomer opens to a founder, or a founder to the newcomer,
   by their stage. Null when none fits or by chance */
function newcomerExchange(g, name, mates, where, o, r){
  const fresh = (t, v) => !saidLately(null, fill(t, v));
  // (a hello once from each founder, then they talk on: 456)
  const stageOf = (n, f) => { const s = joinStage(g, n); return s === 'welcome' && hasMet(g, n, f) ? 'settling' : s; };
  let myStage = joinStage(g, name);
  if (myStage){ let fs = mates.filter(m => FOUNDER_PART[m.name]); if (myStage === 'welcome'){ const un = fs.filter(m => !hasMet(g, name, m.name)); if (un.length) fs = un; else myStage = 'settling'; } if (!fs.length || r() >= JOIN_TUNE.views[myStage]) return null;
    const v = {new: name, place: o && o.place && placeById(o.place) ? placeById(o.place).name : null};
    const L = (NEW_EX[myStage] || []).filter(e => e[0] === 'N' && e[3].includes(where) && (v.place || !/\{place\}/.test(e[1] + e[2])) && fresh(e[1], v)); if (!L.length) return null;
    const e = L[Math.floor(r()*L.length)], f = fs[Math.floor(r()*fs.length)]; if (myStage === 'welcome') noteMet(g, name, f.name);
    return {text: fill(e[1], v), by: name, mood: null, fam: 'newcomer', newcomer: myStage, reply: {name: f.name, text: fill(e[2], v)}}; }
  if (!FOUNDER_PART[name]) return null;
  const nm = mates.filter(m => joinStage(g, m.name)); if (!nm.length) return null;
  const n = nm[Math.floor(r()*nm.length)], st = stageOf(n.name, name); if (r() >= JOIN_TUNE.views[st]) return null;
  const v = {new: n.name, place: o && o.place && placeById(o.place) ? placeById(o.place).name : null};
  const L = (NEW_EX[st] || []).filter(e => e[0] === 'F' && e[3].includes(where) && (v.place || !/\{place\}/.test(e[1] + e[2])) && fresh(e[1], v)); if (!L.length) return null;
  const e = L[Math.floor(r()*L.length)]; if (st === 'welcome') noteMet(g, n.name, name);
  return {text: fill(e[1], v), by: name, mood: null, fam: 'newcomer', newcomer: st, reply: {name: n.name, text: fill(e[2], v)}}; }
/* a full Company together (five or six there, sim/newtalk.js CHORUS): the speaker opens, then one after another of the
   others answers, each once; {text, by, reply, more: [{name, text}]} */
export const CHORUS_TUNE = {chance: .14, min: 4};
function chorus(name, mates, where, r){
  if (mates.length < CHORUS_TUNE.min || r() >= CHORUS_TUNE.chance) return null;
  const n = mates.length + 1, L = CHORUS.filter(x => x.w.includes(where) && (!/\bSix\b/.test(x.lines[0]) || n >= 6) && !saidLately(null, x.lines[0])).map(x => x.lines); if (!L.length) return null;
  const c = L[Math.floor(r()*L.length)], who = mates.slice(); for (let i = who.length - 1; i > 0; i--){ const j = Math.floor(r()*(i + 1)); [who[i], who[j]] = [who[j], who[i]]; }
  const ans = c.slice(1, 1 + who.length).map((t, i) => ({name: who[i].name, text: t}));
  return {text: c[0], by: name, mood: null, fam: 'chorus', reply: ans[0], more: ans.slice(1)}; }
/* the bubbles after an exchange's answer: [{name, text, at}] each a moment after the one before (the views push them with
   a negative age, as the answer); at counts from the opening line */
export function followOn(ans, text){
  const out = []; let at = 1.4 + String(text || '').length*.035;
  if (ans && ans.reply) at += 1.4 + String(ans.reply.text).length*.035;
  for (const m of (ans && ans.more) || []){ out.push({name: m.name, text: m.text, at}); at += 1.2 + String(m.text).length*.035; }
  return out; }
/* what the townsfolk say by the mood of the place: a line for 'folk', 'minstrel' or 'patron', or null (their usual) */
export function folkMood(g, role, o, rnd){
  const r = rnd || Math.random, H = hour(g), W = skyOf(g, o), cult = ((((g.realm && g.realm.cult) || {}).threat) || 0) >= 60;
  const T = role === 'minstrel' ? MINSTREL : role === 'patron' ? PATRON : FOLK, keys = [];
  if (o && o.place && bellNow(g, o.place)) keys.push('bell', 'bell');      // raiders passed on their road to the hall (iq-m5-216)
  if (o && o.raided) keys.push('burned', 'burned'); if (o && o.feast) keys.push('feast', 'feast'); if (W.k === 'storm') keys.push('storm'); if (W.k === 'fog') keys.push('fog'); if (W.k === 'snow') keys.push('snow');
  if (cult) keys.push('cult'); if (H >= 5 && H < 8) keys.push('dawn'); if (H >= 23 || H < 3) keys.push('late'); if (o && o.hardship) keys.push('hardship');
  if (role === 'folk'){ const hk = groupLine(g, 'folk', 'town', Object.assign({}, o, {ctx: ctxOf(g, o)}), r); if (hk && !saidLately(null, hk.text)) return hk.text.replace(/^([a-z]+\|)+/, ''); }      // what just happened near them (sim/talkhook.js, TK1)
  if (role === 'folk' && r() < TALKBANK_TUNE.folk){ const x = otherLine(g, 'folk', 'town', o || {}, r, t => saidLately(null, t)); if (x) return x.text; }      // what is going on (sim/talkbank.js, iq-m5-202)
  if (role === 'folk' && r() < EVERY.folk){ const fl = folkLine(o && o.place ? placeById(o.place) : null, r, ctxOf(g, o)); if (fl && !saidLately(null, fl)) return fl; }      // everyday talk by the kind of place (sim/everyday.js)
  const ok = keys.filter(k => T[k]); if (!ok.length || r() < .45) return null;
  const L = T[ok[Math.floor(r()*ok.length)]]; return L[Math.floor(r()*L.length)];
}

export const counterTalkCount = () => Object.values(COUNTER_TALK).reduce((a, L) => a + L.length, 0);
