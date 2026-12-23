/* The new places on today's map, talked of while the Company stays there (the standing rule "Talk for every new
   feature"; sim/newplaces.js): heroes, exchanges, townsfolk and keepers, joined to the talk bank (sim/talkbank.js TOPICS,
   FEATURES, SAMPLES) as the north's are. Read-only tests of the save; the lines are private (counts only in reports). */
import { placeById } from './world.js';
import { NEW_PLACE_IDS } from './newplaces.js';
const L = (...a) => a;
export const NEW_TOPICS = [
  {id: 'new_place', feat: ['iq-m5-426'], where: 'town', w: 1,
    live: (g, o) => { const P = o && o.place && placeById(o.place); return P && NEW_PLACE_IDS.includes(P.id) ? {k: P.id, place: P.name} : null; },
    say: L('sallowbar|I counted forty turns to get that bar up.', 'sallowbar|wry|The road stops for a boat here. I feel for the carters.', 'sallowbar|They write down everyone who crosses. Everyone.', 'sallowbar|That barge had half a hill in it.',
      'sallowbar|tense|Who crosses a river at this hour and won\'t sign?', 'sallowbar|My hands smell of chain grease and I\'m rather proud of it.', 'sallowbar|wry|The bar-keeper corrected my spelling. Of my own name.',
      'hartsmend|They\'ve a badger in there with opinions.', 'hartsmend|You\'d think a hurt wolf would be louder.', 'hartsmend|wry|I was bitten by something the size of a loaf.', 'hartsmend|tense|Another line of snares by the brook. Fresh ones.',
      'hartsmend|The old mender hums to them. I think it\'s the same tune every time.', 'hartsmend|They don\'t name them here. It makes the gate easier.', 'hartsmend|I held the lamp while she set that wing. Didn\'t breathe once.'),
    ex: L(['sallowbar|What happens if two barges come at once?', 'Then the carts wait, and the inn does very well.'], ['sallowbar|Did you sign the book?', 'Twice. He said the first one was a drawing.'], ['sallowbar|tense|Why keep a lantern in the window all night?', 'So the river knows that somebody\'s awake.'],
      ['hartsmend|What do they do when it\'s mended?', 'Open the gate and look the other way.'], ['hartsmend|Did the fox thank you?', 'He took my glove. I think that was it.'], ['hartsmend|tense|Who sets those snares?', 'Somebody hungry, mostly. Not always.']),
    folk: L('sallowbar|Mind your toes when the bar comes down.', 'sallowbar|My brother\'s on the ore boats. Give him a wave.', 'sallowbar|You\'ll be in the book by now. We all are.', 'hartsmend|If you find one in the wire, don\'t pull. Cut.', 'hartsmend|Quiet by the end stall, please. She\'s only just asleep.', 'hartsmend|We\'ve room for one more. We always say that.'),
    keeper: L('sallowbar|Carters drink while the bar\'s up. I\'m very fond of that bar.', 'sallowbar|The ferrymen hate our bridge. The bargemen hate it more.', 'hartsmend|No game on the table here. You\'ll have had the cheese before.', 'hartsmend|There\'s a hedgehog asleep in the flour. Don\'t mind him.')}
];
export const NEW_SAMPLES = {new_place: [{k: 'sallowbar', place: 'Sallowbar'}, {k: 'hartsmend', place: 'Hartsmend'}]};
export const NEW_FEATURE = {what: 'the new places on today\'s map: Sallowbar\'s lifting bridge and bar book, Hartsmend\'s snare lines and mending house', topics: ['new_place']};
