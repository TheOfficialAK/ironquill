/* The north's talk (M6.7, iq-m5-352; the standing rule "Talk for every new feature"): each northern place talked of
   while the Company stays there (heroes, an exchange, townsfolk, the keepers), the north's ways in their season (the
   passes shut, the sleds, the ice road, the cold without furs), the north opening to the guild at rank C, and the moving
   towns on their rounds. Joined to the talk bank (sim/talkbank.js TOPICS, FEATURES 'iq-m5-352', SAMPLES). Read-only
   tests of the save; the lines are kept private (counts and kinds only in reports). */
import { placeById, NORTH_PLACES } from './world.js';
import { dateOf } from './calendar.js';
const L = (...a) => a;
const day = g => Math.floor(((g && g.clock) || 0)/1800) + 1;
const monthOf = g => dateOf(day(g)).month;
const NORTH_IDS = NORTH_PLACES.map(P => P.id);
const rankC = g => ['C', 'B', 'A', 'S'].includes((g.realm || {}).rank);
export const NORTH_TOPICS = [
  {id: 'north_place', feat: ['iq-m5-352'], where: 'town', w: 1,
    live: (g, o) => { const P = o && o.place && placeById(o.place); return P && NORTH_IDS.includes(P.id) ? {k: P.id, place: P.name} : null; },
    say: L('kettlewick|You can smell the springs from the pass.', 'kettlewick|wry|Snow in my hair and steam off my boots. Lovely.', 'kettlewick|Every roof here has stones on it. The wind must be wicked.',
      'hornhaugh|Those horns are longer than a boat.', 'hornhaugh|tense|Did the slope just move, or was that the light?', 'hornhaugh|They hear a horn and they all just stop. Every one of them.',
      'eyrecombe|There\'s an eagle watching me. I\'m sure of it.', 'eyrecombe|wry|The children whistle better than I talk.', 'eyrecombe|Look at the size of those nests up there.',
      'slatebridge|I\'m not crossing that bridge until someone heavier does.', 'slatebridge|wry|Even the beds here are made of slate.', 'slatebridge|The whole gorge hums when the wind gets in the ropes.',
      'bellherm|Quiet as the bottom of a well up here.', 'bellherm|They\'ve written down every snowfall for three hundred years.', 'bellherm|wry|I asked one brother about the weather. I\'m still listening.',
      'kingsneck|Warmest room in the north, and the smallest.', 'kingsneck|tense|Listen to it blow out there.', 'kingsneck|The keeper reads the passes like a priest reads scripture.',
      'hearthwain|A whole town on runners. I didn\'t believe it.', 'hearthwain|wry|My bed moved twelve miles while I slept.', 'hearthwain|Those deer move like the tide coming in.',
      'merefrost|You can hear the ice talking under the snow.', 'merefrost|wry|Everything here is frozen, including the ale.', 'merefrost|They skate to market. To market!',
      'wolfskin|I\'ve never seen so many skins in one place.', 'wolfskin|tense|Some of those are very big wolves.', 'wolfskin|wry|It smells like a wet dog wearing a wet dog.',
      'lightswatch|Clear tonight. Maybe we\'ll see them.', 'lightswatch|The sky up here is bigger. I can\'t explain it.',
      'ambermouth|Amber on every stall. I want all of it.', 'ambermouth|Those rafts are whole forests floating down.', 'ambermouth|wry|Red houses, grey sea, grey sky. Cheerful, in its way.',
      'driftholm|The floor\'s moving. The floor is definitely moving.', 'driftholm|wry|I\'ve been seasick in a town. That\'s new.', 'driftholm|They\'ll break all this up and sell it at the coast. Strange.',
      'honeyhallow|Everything here is sticky. Everything.', 'honeyhallow|Look at those ropes, right up into the crowns.', 'honeyhallow|wry|Their mead is dangerous. In a good way.',
      'greyhedge|You can see where the grey starts. Right there, past the stakes.', 'greyhedge|tense|I don\'t like how quiet those grey woods are.', 'greyhedge|They burn their own trees to save the rest.',
      'leafhame|I\'m trying very hard not to look down.', 'leafhame|The whole hall is alive. It moved when I leant on it.', 'leafhame|wry|Never thought I\'d sleep in a tree.',
      'woodwards|They know every path in the weald by name.', 'woodwards|wry|Their axes are better kept than our swords.',
      'starfall|Everyone here is either rich or about to be.', 'starfall|tense|Keep a hand on your purse in this town.', 'starfall|wry|Nothing here is older than last spring.', 'starfall|Watch the sky. When it falls, they run.',
      'glassmere|The beach is glass. Actual glass.', 'glassmere|Look at the blue in those beads.', 'glassmere|wry|Hot work, and hot fingers.',
      'starwatch|They\'ve painted every falling star on the walls.', 'starwatch|wry|I asked for supper and got a lecture on comets.',
      'mattock|Iron crowns, left out in the rain.', 'mattock|tense|Feels like the kings are listening.', 'mattock|Keep your voice down here.',
      'frostwold|The walls are whale ribs. Whale ribs!', 'frostwold|That fire\'s never gone out, they say.', 'frostwold|wry|My breath freezes before I finish talking.', 'frostwold|tense|The dark comes very early up here.',
      'steinholt|Every stone here is somebody\'s deed.', 'steinholt|I wonder what they\'d carve for us.', 'steinholt|wry|The wind sings in the stones. Off-key.',
      'houndsgarth|I\'ve never been so loudly welcomed by dogs.', 'houndsgarth|Those teams can outrun a horse on the ice.', 'houndsgarth|wry|I\'ve been adopted by a grey one. It won\'t leave.',
      'whalesend|You can smell the smokehouses from the fjord.', 'whalesend|Look at those dragon heads on the church.', 'whalesend|wry|Fish for breakfast, fish for supper. I\'m growing gills.',
      'skerryholm|Nothing between us and the sea but a few boats.', 'skerryholm|tense|The sound looks cold enough to stop a heart.', 'skerryholm|They row everywhere. Even to visit.',
      'selsound|The truce stone looks older than the sea.', 'selsound|tense|Something was watching from the water. Something with eyes.', 'selsound|wry|Sealers. They smell like their trade.'),
    ex: L(['kettlewick|Are the pools really warm all winter?', 'Warmer, they say. The colder it gets, the better they feel.'], ['hornhaugh|What does the long call mean?', 'Snow moving. You stop and listen for the next.'],
      ['slatebridge|Why take the bridges down at all?', 'The winter would take them anyway. Better to take them first.'], ['hearthwain|Where does the town go next?', 'Wherever the deer go. They just follow.'],
      ['merefrost|tense|Is the ice thick enough?', 'Thick enough for a fair. Not thick enough for you to stamp.'], ['ambermouth|How do you tell amber from glass?', 'Amber\'s warm in your hand. Glass never is.'],
      ['driftholm|What happens to the town in winter?', 'It\'s sold for timber at the coast. Then they build it again.'], ['greyhedge|Does the firebreak really stop it?', 'It slows it. Slowing is all anyone\'s ever done.'],
      ['starfall|When does the next star fall?', 'Ask the star-readers. Or just watch the sky and run when they do.'], ['frostwold|How long does the dark last here?', 'Days, in the deep of winter. They keep the fire and wait.'],
      ['steinholt|Who decides what gets a stone?', 'The carvers. And they\'re very hard to impress.'], ['whalesend|When do the whales come?', 'Haysel. The whole town goes up the headland.'],
      ['selsound|Who are the Finfolk, really?', 'Sea people. They trade one day a year and keep the rest to themselves.']),
    folk: L('kettlewick|Try the top pool. The one the old men won\'t share.', 'hornhaugh|If you hear the horn, stand still and listen.', 'eyrecombe|The birds know a stranger. Don\'t take it personally.',
      'slatebridge|Cross one at a time and don\'t bounce.', 'hearthwain|We\'ll be gone from here by the next moon.', 'merefrost|Come back in Deepwinter for the fair.',
      'ambermouth|After a storm, everybody\'s on the strand. Everybody.', 'driftholm|Keep off the outer logs. They roll.', 'honeyhallow|Don\'t swat. They remember.',
      'greyhedge|Never walk past the stakes after dark.', 'starfall|Staked my claim last week. Rich by spring, you watch.', 'glassmere|Mind your feet on the strand. It cuts.',
      'frostwold|The fire\'s older than the hold. Keep it fed and it keeps you.', 'steinholt|Don\'t lean on the stones. They\'re not walls.', 'houndsgarth|Want a team? Come to the trials.',
      'whalesend|The whales come back every year. So do the songs.', 'skerryholm|When the sound freezes, we mark the ice road.', 'selsound|On the truce day, keep your hands where they can see them.'),
    keeper: L('kettlewick|Pools first, beds after. That\'s the order here.', 'kingsneck|Board\'s up to date. Read it before you ask me.', 'hearthwain|The inn moves with the town. Pay before it does.',
      'wolfskin|Furs for the cold, coin for the furs. Simple.', 'ambermouth|Amber, timber, fish. That\'s the whole town in three words.', 'starfall|Pay up front. Folk here leave sudden.',
      'frostwold|Sit by the fire and mind your manners.', 'whalesend|There\'s smoked fish and there\'s smoked fish. Ours is the second.')},
  {id: 'north_ways', feat: ['iq-m5-352'], where: 'town,camp,hall', w: .8,
    live: (g, o) => { if (!rankC(g)) return null; const m = monthOf(g), N = (g.realm || {}).north || {}; if (m >= 9){ const furs = N.furs > day(g); return {k: m === 10 ? 'deep' : furs ? 'winter' : 'cold'}; } if (m === 8) return {k: 'soon'}; if (m === 0) return {k: 'thaw'}; return null; },
    say: L('soon|The passes north shut soon. Kingsneck first.', 'soon|wry|If we\'re going north, we\'d better go now.', 'winter|Sleds in the north now. Twice the pace, half the warmth.', 'winter|The Kingsneck\'s shut till the thaw.',
      'cold|tense|Going north without furs would be a mistake.', 'cold|We want furs before the north, and good ones.', 'deep|They say the sound\'s frozen hard enough to walk to the island.', 'deep|The sun barely rises in the far north now.',
      'thaw|The passes are open again.', 'thaw|wry|Meltwater everywhere. The fords will be high.'),
    ex: L(['soon|Can we still get north before the passes shut?', 'If we leave this week. Otherwise it\'s the long way round.'], ['winter|How does anyone get north in winter?', 'The Glass Road from Starfall, or a ship. Or you don\'t.'],
      ['cold|tense|How cold does it get up there?', 'Cold enough that furs aren\'t a choice.'], ['thaw|Are the passes open?', 'Since this morning. The refuge keeper chalked it up.'])},
  {id: 'north_open', feat: ['iq-m5-352'], where: 'hall,town', w: .5,
    live: (g, o) => { if (!rankC(g)) return null; const P = o && o.place && placeById(o.place); if (P && NORTH_IDS.includes(P.id)) return null; const been = NORTH_IDS.some(id => (((g.life || {})[id]) || {}).visits); return {k: been ? 'been' : 'new'}; },
    say: L('new|The guild\'s known as far as the north now. Kettlewick, Ambermouth, all of it.', 'new|They say there\'s a town up north that moves with the deer.', 'new|wry|A boomtown on a field of glass. I\'d pay to see that.',
      'new|There\'s a hold past the Rimefields with walls of whale bone.', 'been|I miss the pools at Kettlewick.', 'been|wry|My boots still have glass from Starfall in them.', 'been|The north stays with you.'),
    ex: L(['new|Is it true about the town on rafts?', 'It drifts down the river every summer. So I hear.'], ['been|Would you go back north?', 'In summer. With furs. And the pools.'])},
  {id: 'north_moving', feat: ['iq-m5-352'], where: 'town', w: .6,
    live: (g, o) => { const P = o && o.place && placeById(o.place); if (!P || !P.moving) return null; return {k: P.moving, place: P.name}; },
    say: L('hearthwain|Every quarter they pack the whole town on sledges and go.', 'hearthwain|wry|I left my good boots at the last ground.', 'driftholm|Next bend, they say. We\'ll moor at the next bend.', 'driftholm|wry|A town you can fish from the windows of.'),
    ex: L(['hearthwain|Do they ever lose a house on the way?', 'One a winter, they say. It turns up in spring.'], ['driftholm|Why build it again every year?', 'The timber is the cargo. The town just rides on it.']),
    folk: L('hearthwain|The deer decide. We just follow.', 'driftholm|Down to the sea by Leaffall, every year.')}
];
export const NORTH_SAMPLES = {
  north_place: NORTH_PLACES.map(P => ({k: P.id, place: P.name})), north_ways: ['soon', 'winter', 'cold', 'deep', 'thaw'].map(k => ({k})), north_open: [{k: 'new'}, {k: 'been'}],
  north_moving: [{k: 'hearthwain', place: 'Hearthwain'}, {k: 'driftholm', place: 'Driftholm'}]};
export const NORTH_FEATURE = {what: 'the north\'s land and places: the Shatter, the Hoarfast and the Skerry Coast, the high passes, sleds and the ice road, twenty-six northern places each with its own thing, the moving towns', topics: ['north_place', 'north_ways', 'north_open', 'north_moving']};
