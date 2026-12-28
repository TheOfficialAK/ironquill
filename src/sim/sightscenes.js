/* What is played at the sights with a place of their own (457+; sim/sightmap.js lays them, sim/sights.js `scene` names one,
   sim/scene.js joins them to its SCENES). One row a sight: its branches are its asks' own keys (sim/sightasks.js) and
   'look' (nobody there) and 'den' (beasts have moved in). A branch without a fight is still seen. The lines are private. */
import { DOWNS_SCENES, DOWNS_SCENE_TITLES } from './downsightscenes.js';
const B = (...a) => a, ifW = (...b) => ['if', 'won', b], ifL = (...b) => ['if', 'lost', b], ifH = (...b) => ['if', 'held', b], ifF = (...b) => ['if', 'fell', b];
const n3 = c => 3 + (c.grade >= 3 ? 1 : 0) + (c.grade >= 5 ? 1 : 0);

export const SIGHT_SCENES = {
  sight_gullhole: {map: 'st_gullhole', place: true, land: {terrain: 'coast', region: 'heartland'}, branches: ['fisher', 'takings', 'drowned', 'look', 'den'], cap: 240,
    foes: c => ({fisher: 1, drowned: 1, den: 1})[c.branch] ? [{kind: 'm_drowned', n: n3(c) - (c.branch === 'den' ? 1 : 0)}] : [],
    npcs: c => c.branch === 'fisher' ? [{look: 'tf_n_fisher', at: 'ledge', name: 'Col Tarrow, a fisherman', exact: true}] : [],
    beats: {
      fisher: [B('walk', 'mid'), B('say', 'npc0', ['Up here! On the shelf! Mind the water!', 'Is that a light? Here! Over here!']), B('say', 'lead', ['That is him. Keep off the water\'s edge.', 'There he is. Stay on the rock, all of you.']), B('walk', 'pool'),
        B('go', 'cleric', 'npc0'), B('act', 'cleric', 'bandage', 3), B('say', 'npc0', ['They come up when it goes quiet. They will be back.', 'Do not sit down. They wait till you sit down.']),
        B('fight', {flee: .4}), ifH('wait', 1), ifH('say', 'npc0', ['There is a stair. I found it in the dark, with my hands.', 'I sat by a stair three days and never climbed it.']), ifH('npc', 0, 'stair'), ifH('walk', 'stair'), ifH('act', 'hero', 'search', 2.6),
        ifH('say', 'hero', ['Cut steps. These go right up under the light.', 'Tool marks. Somebody wanted a quiet way up.']), ifH('npc', 0, 'end'), B('walk', 'start')],
      takings: [B('walk', 'mid'), B('say', 'other', ['Rings in the rock. They moored right in here.', 'You could hide a ship\'s hold in this place.']), B('walk', 'cache'), B('act', 'hero', 'search', 2.6), B('say', 'hero', ['Under the tarpaulin. Still dry, most of it.', 'Here. They never came back for this.']),
        B('act', 'all', 'lift', 2.4), B('fx', 'coins', 'cache'), B('say', 'lead', ['Take what will keep. The tide is turning.', 'Quick and tidy. Our feet are wet already.']), B('walk', 'start')],
      drowned: [B('walk', 'mid'), B('wait', 2), B('say', 'other', ['The gulls have stopped.', 'Look at the water. There is no wind in here.']), B('fight', {flee: .8}), ifW('act', 'all', 'search', 2.4), ifW('say', 'lead', ['Rope on their wrists. Somebody tied them, once.', 'They were somebody\'s crew. Let them lie now.']),
        ifW('act', 'cleric', 'pray', 2.4), B('walk', 'start')],
      look: [B('walk', 'mid'), B('say', 'hero', ['Listen to that. It breathes.', 'Mind your heads. The gulls are not shy.']), B('walk', 'pool'), B('act', 'all', 'sit', 4), B('walk', 'cache'), B('act', 'other', 'search', 2.4), B('walk', 'start')],
      den: [B('walk', 'mid'), B('say', 'other', ['Something is moving under the weed.', 'That is not driftwood.']), B('fight', {flee: .4}), ifH('walk', 'cache'), ifH('act', 'all', 'search', 2.4), B('walk', 'start')]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Out, before the tide shuts it! Help who cannot walk.', 'Leave it! Out, while there is still a way out!'])]}}},
  ...DOWNS_SCENES
};
export const SIGHT_SCENE_TITLES = {sight_gullhole: 'GULL HOLE', ...DOWNS_SCENE_TITLES};
