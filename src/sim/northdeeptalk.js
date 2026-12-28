/* The north's dungeons in talk (M6.8; the standing rule "Talk for every new feature"): the north's deeps spoken of at the
   hall and in towns once the guild is known there (rank C), first as a rumour and then as a place the Company has been;
   and inside one, the deep itself by its setting (a fallen star's crater, the roots, a canopy, an eyrie, a frozen city,
   a ship-howe, a sea cave, the lights' ring), the north's families as they are met, and a master too big for the
   doorways. Joined to the talk bank (sim/talkbank.js TOPICS, FEATURES, SAMPLES) and the dungeon's bank
   (sim/talkrun.js RUN_BANK). Read-only tests of the save and the run; the lines are kept private (counts only). */
import { NORTH_IDS } from './northdungeons.js';
import { auroraUp } from './northspecial.js';
const L = (...a) => a;
const rankC = g => ['C', 'B', 'A', 'S'].includes((g.realm || {}).rank);
const NFAM = new Set(['shard', 'storm', 'beetle', 'moon', 'gaunt', 'finfolk', 'aurora']);
const beenNorth = g => [...NORTH_IDS].some(id => ((((g.realm || {}).sites) || {})[id] || {}).clears);

export const NORTH_DEEP_TOPICS = [
  {id: 'north_deeps', feat: ['m6-8'], where: 'hall,town', w: .5,
    live: g => rankC(g) ? {k: beenNorth(g) ? 'been' : 'heard'} : null,
    say: L('heard|They say a star fell in the Shatter and something lives in the hole.', 'heard|tense|Halls under the ice up north. Whole streets, frozen.', 'heard|wry|A barrow with a ship in it. Who buries a ship?',
      'heard|There are wolves in the Deepweald that walk on two legs at the full moon.', 'heard|awed|Beetles the size of carts, they say, under the old trees.',
      'been|The north\'s deeps are bigger than anything down here.', 'been|tense|I still hear wings when the wind gets up.', 'been|wry|My shield has a dent the shape of a beetle.', 'been|awed|Those halls were built for something taller than us.'),
    ex: L(['heard|Are the north\'s dungeons worth the road?', 'Bigger halls, bigger things in them. Bigger hauls too.'], ['heard|tense|What lives up there?', 'Things we\'ve no names for yet. That\'s why we go.'],
      ['been|Would you go back into the ice?', 'With a better fire and a warmer coat. Yes.'], ['been|What was the worst of it?', 'The size of the masters. You don\'t forget that.']),
    folk: L('heard|Up north they dig into a fallen star. Madness.', 'heard|Fisherfolk on the Skerry Coast won\'t sail near the sea caves.', 'been|You\'re the ones who came back from the north? Tell me about it.')}
];

export const NORTH_RUN = [
  {id: 'north_deep', feat: ['m6-8'], a: 'any', b: 'other',
    live: run => run.where && run.where.north && !run.inFight ? {k: run.where.set} : null,
    ex: L(['crater|awed|The rock\'s still warm down here. After all these years.', 'Whatever fell burned its way deep.'], ['crater|tense|Everything glitters. I can\'t tell what\'s moving.', 'Watch for the edges that catch the light wrong.'],
      ['rootdeep|The roots go down further than the halls.', 'And something\'s been chewing them.'], ['rootdeep|wry|Smells like a cellar nobody\'s opened in an age.', 'Smells like supper to something.'],
      ['canopy|awed|We\'re higher than the birds here.', 'Then don\'t look down.'], ['canopy|tense|These walkways creak every step.', 'They held whoever built them. They\'ll hold us.'],
      ['eyrie|tense|The wind wants us off this ledge.', 'Keep low and keep together.'], ['eyrie|wry|Feathers everywhere. Big ones.', 'I\'d rather not meet the bird.'],
      ['icecity|awed|A whole street, under the ice.', 'Shops, doors, a fountain. All of it frozen.'], ['icecity|tense|Somebody lived here. Where did they go?', 'Nowhere. Look at the walls.'],
      ['shiphowe|A ship. Buried whole, oars and all.', 'And its crew still aboard, I\'d wager.'], ['shiphowe|wry|They took their gold with them, at least.', 'Then let\'s go and ask for it.'],
      ['seacave|tense|The tide\'s coming in. Hear it?', 'Then we work fast and keep to the high rock.'], ['seacave|weary|Everything\'s wet. My bones are wet.', 'Salt keeps the rot off. Small mercy.'],
      ['lightsring|awed|The sky\'s moving. Green, then white.', 'And the stones are humming with it.'], ['lightsring|tense|Something in the lights is watching us.', 'Then let it watch. We\'re not here for it.'])},
  {id: 'north_kin', feat: ['m6-8'], a: 'any', b: 'other',
    live: run => { if (!run.where || !run.where.north) return null; const f = (run.foes || []).find(f => f.hp <= 0 && f.k && NFAM.has(f.k.fam)); return f ? {k: f.k.fam} : null; },
    ex: L(['shard|My arrows just skip off them.', 'Hit them square, or let the hammers do it.'], ['shard|wry|Like fighting a chandelier.', 'A chandelier that bites.'],
      ['storm|tense|That gust put me on my back.', 'Stand closer. They pick off whoever\'s alone.'], ['storm|Wings like a sail. Never seen the like.', 'Up here everything\'s built bigger.'],
      ['beetle|My blade didn\'t even scratch the shell at first.', 'Keep at it. The plates crack in the end.'], ['beetle|wry|I\'ll never look at a beetle the same way.', 'Good. Neither will it.'],
      ['moon|tense|It changed halfway. Right in front of me.', 'Finish them before the turn, if we can.'], ['moon|gloomy|Those were people, once.', 'Once. Not tonight.'],
      ['gaunt|weary|One touch and my hands went numb.', 'Stay near the paladin. The cold doesn\'t take there.'], ['gaunt|tense|They don\'t breathe. Did you notice?', 'Their breath\'s the cold. They don\'t need it back.'],
      ['finfolk|The longer it went, the harder they hit.', 'Then we end it quickly next time.'], ['finfolk|wry|Sealskin cloaks and whalebone. Smart dressers.', 'Smelled of the sea, too.'],
      ['aurora|tense|I swung at you. I\'m sorry, I couldn\'t see.', 'The lights did that. Not you.'], ['aurora|awed|Beautiful, and they nearly killed us.', 'Most beautiful things up here would.'])},
  {id: 'north_great', feat: ['m6-8'], a: 'any', b: 'other',
    live: run => { if (!run.where || !run.where.north) return null; const f = (run.foes || []).find(f => f.foot && f.hp > 0 && f.aware); return f && !run.inFight ? {k: 'big'} : null; },
    ex: L(['big|tense|It can barely fit through the doors.', 'Then we fight it in the doorway.'], ['big|awed|Look at the size of that.', 'Bigger they come. You know the rest.'],
      ['big|wry|I think it\'s heard us.', 'Everything for a mile has heard you.'])}
];

/* the specials (M6.11b): the sea inside the Tide Halls, the vault's own night, the Wound's depth and the others in it */
NORTH_RUN.push(
  {id: 'north_tide', feat: ['m6-8'], a: 'any', b: 'other',
    live: run => run.where && run.where.special === 'tide' && !run.inFight && run.tideSet ? {k: run.tideSet.h > .6 ? 'in' : 'out'} : null,
    ex: L(['in|tense|The water\'s over my boots. It was dry here an hour ago.', 'Then we don\'t come back this way. Up and on.'], ['in|Hear it? The sea\'s coming back in.', 'Keep to the high halls till it turns.'],
      ['out|The tide\'s gone out again. Look, a whole passage we never saw.', 'Quick, before it comes back.'], ['out|wry|Seaweed on the ceiling. Says all you need about this place.', 'Says we\'ve got about six hours.'])},
  {id: 'north_vault', feat: ['m6-8'], a: 'any', b: 'other',
    live: run => run.where && run.where.special === 'aurora' && !run.inFight ? {k: run.t > 2400 ? 'late' : 'early'} : null,
    ex: L(['early|awed|The walls are made of the lights. I can see through my own hand.', 'Don\'t look too long. Keep moving.'], ['early|It\'s warm in here. Why is it warm?', 'The lights don\'t know it\'s winter.'],
      ['late|tense|The colours are going pale. Dawn\'s coming.', 'Then whatever we want from here, we take now.'], ['late|weary|How long have we been in? It feels like days and minutes.', 'Long enough. The light\'s thinning.'])},
  {id: 'north_wound', feat: ['m6-8'], a: 'any', b: 'other',
    live: run => run.where && run.where.special === 'wound' && !run.inFight ? {k: run.floorIdx >= 6 ? 'deep' : run.meet && !(run.meet.O && run.meet.O.phase === 'road') ? 'others' : 'down'} : null,
    ex: L(['down|awed|Look down. It just keeps going.', 'So do we.'], ['down|They say nobody\'s seen the bottom and come back to tell it.', 'Then we\'ll be the first.'],
      ['others|Lamps below us. Another guild\'s on the way down.', 'Let them break the trail. We\'ll pass them.'], ['others|wry|Busy for the end of the world down here.', 'Everybody wants a look at the star.'],
      ['deep|tense|The glass here is warm. And it\'s humming.', 'We\'re close to whatever fell.'], ['deep|weary|I\'ve lost count of the floors.', 'Good. Counting doesn\'t help.'])});
/* the one-of-a-kind dungeons (M6.11c, sim/northunique.js), each by its own rule */
NORTH_RUN.push({id: 'north_unique', feat: ['m6-8'], a: 'any', b: 'other',
  live: run => run.where && run.where.unique && !run.inFight ? {k: run.where.unique} : null,
  ex: L(['glacier|tense|Did you hear the ice? It groaned like a beast.', 'Then don\'t stand under the big slabs.'], ['glacier|wry|This passage wasn\'t here when the trappers drew their map.', 'The glacier redraws it every winter.'],
    ['tilt|weary|Every step up this deck feels like a hill.', 'And every step down like a slide. Hold the rail.'], ['tilt|awed|She went down with her sails set. Look at them, frozen.', 'Her crew too. Still at their posts.'],
    ['heart|tense|There it is again. Under the floor. A heartbeat.', 'Keep your feet when it comes.'], ['heart|awed|We\'re walking about inside a giant.', 'Try not to think about which part.'],
    ['deepbreak|tense|These walls aren\'t the miners\' work. Look at the cut.', 'Older. Much older. We\'ve broken into something.'], ['deepbreak|The lamps down here never were lit by anyone living.', 'Then keep ours burning.'],
    ['wind|tense|The wind nearly had me off that edge.', 'Keep close, and keep low.'], ['wind|awed|We\'re above the clouds. The whole north below us.', 'Lovely. Don\'t look down.'],
    ['lightwell|awed|The ceiling\'s alight. The lights are right above us.', 'Then we see by the sky tonight.'], ['lightwell|tense|Black as pitch. The lights must be down.', 'Torches, and stay together.'],
    ['steam|I can\'t see my own hand in this steam.', 'Then talk, so I know where you are.'], ['steam|merry|Warm water. I could stay here all night.', 'Five minutes. Then we move.'],
    ['choir|tense|Singing. Under the ice. Do you hear it?', 'Find the singers. Silence them first.'], ['choir|gloomy|They laid the sea\'s dead here, and the dead kept singing.', 'Not for long.'],
    ['rising|tense|The bones are moving again. The tide must have turned.', 'Then we move faster than the tide.'], ['rising|wry|Ribs for walls and a skull for a door. Homely.', 'For a Finfolk.'],
    ['echo|tense|Shh. Every word carries for a mile in here.', 'Then they already know we\'re coming.'], ['echo|wry|Somewhere ahead, something just heard you sneeze.', 'Something heard you talking about it.'],
    ['thaw|gloomy|Two armies, frozen where they fell.', 'And our torches are waking them.'], ['thaw|tense|Keep the light low. The ice weeps where it touches.', 'And what\'s in the ice gets up.'],
    ['moon|tense|Look at the moon. It\'s full.', 'Then they\'ll be wolves already. All of them.'], ['moon|The Moonborn hold their courts here. It\'s their temple.', 'And we\'re walking in without asking.'])});
NORTH_DEEP_TOPICS.push({id: 'north_lights', feat: ['m6-8'], where: 'hall,town,camp', w: .6, live: g => auroraUp(g) ? {} : null,
  say: L('awed|The lights are up tonight. They say the vault in the Hoarfast opens.', 'The sky\'s gone green over the north.', 'wry|A night for the Aurora Vault, if you like your treasure cold.'),
  ex: L(['Is that the lights?', 'It is. Somewhere in the Hoarfast a door\'s just opened.'], ['Will it last till morning?', 'Till dawn, and not a breath after.']),
  folk: L('The lights are up. Bar your door, my gran said, and don\'t go looking.')});
export const NORTH_DEEP_SAMPLES = {north_deeps: [{k: 'heard'}, {k: 'been'}], north_lights: [{}]};
export const NORTH_DEEP_FEATURE = {what: 'the north\'s dungeons: the deeps spoken of, each setting inside, the north\'s seven families met, a master too big for the doors', topics: ['north_deeps', 'north_lights'], run: ['north_deep', 'north_kin', 'north_great', 'north_tide', 'north_vault', 'north_wound', 'north_unique']};
