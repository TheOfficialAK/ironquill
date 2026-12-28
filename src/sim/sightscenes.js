/* What is played at the sights with a place of their own (457+; sim/sightmap.js lays them, sim/sights.js `scene` names one,
   sim/scene.js joins them to its SCENES). One row a sight: its branches are its asks' own keys (sim/sightasks.js) and
   'look' (nobody there) and 'den' (beasts have moved in). A branch without a fight is still seen. The lines are private. */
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
  sight_ninemaids: {map: 'st_ninemaids', place: true, land: {terrain: 'hills', region: 'heartland'}, branches: ['ram', 'wolves', 'look'], cap: 240,
    foes: c => c.branch === 'wolves' ? [{kind: 'wolf', n: n3(c)}] : [],
    npcs: c => c.branch === 'ram' ? [{look: 'tf_n_herder', at: 'fold', name: 'Isolde Farrant, a shepherd', exact: true}] : [],
    beats: {
      ram: [B('walk', 'mid'), B('say', 'npc0', ['Hear him? He is behind you now. He was behind me a minute ago.', 'There. That is him. Now tell me where he is.']), B('wait', 1.2), B('say', 'other', ['It is coming up through the ground.', 'Not behind. Under.']), B('walk', 'beside'),
        B('act', 'hero', 'search', 2.6), B('say', 'hero', ['There is a tenth. She is lying down.', 'This is one of them. She fell, and the turf went with her.']), B('npc', 0, 'beside'), B('act', 'all', 'lift', 3), B('fx', 'ram', 'hole'), B('say', 'npc0', ['Oh, you great daft lump. Come here.', 'Look at the state of you. Look at your knees.']),
        B('say', 'lead', ['Those are steps he was standing on.', 'Nobody digs steps for a sheep.']), B('act', 'hero', 'search', 2.4), B('npc', 0, 'fold'), B('walk', 'start')],
      wolves: [B('walk', 'mid'), B('wait', 1.6), B('say', 'other', ['One of those stones just moved.', 'Count the shadows, not the stones.']), B('fight', {flee: .5}), ifH('walk', 'set'), ifH('act', 'all', 'search', 2.4), ifH('say', 'lead', ['They had a good place here. Dry, and nobody looks twice.', 'Dug in under the skirts of every stone.']), B('walk', 'start')],
      look: [B('walk', 'mid'), B('say', 'hero', ['Eight. No. Start again.', 'I had nine a moment ago.']), B('walk', 'set'), B('act', 'all', 'sit', 4), B('say', 'other', ['The wind has stopped. Only in here.', 'Put your hand on that one. It is warm.']), B('walk', 'beside'), B('act', 'other', 'search', 2.4), B('walk', 'start')]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Down to the road! Keep the stones at your back!', 'Off the hill! Carry who cannot walk!'])]}}},

  sight_blacksands: {map: 'st_blacksands', place: true, land: {terrain: 'coast', region: 'heartland'}, branches: ['hold', 'scavengers', 'look'], cap: 240,
    foes: c => c.branch === 'hold' ? [{kind: 'm_construct', n: n3(c) - 1}] : c.branch === 'scavengers' ? [{kind: 'looter', n: n3(c)}] : [],
    npcs: () => [],
    beats: {
      hold: [B('walk', 'mid'), B('say', 'other', ['Look at the size of her. Who builds a ship black?', 'I had thought the ribs were trees.']), B('walk', 'set'), B('wait', 1.4), B('say', 'hero', ['The light has stopped.', 'It has seen us. Whatever it is.']), B('fight', {stand: true}), ifH('walk', 'hold'), ifH('act', 'all', 'search', 3),
        ifH('say', 'hero', ['Empty. It stood guard over nothing, all this time.', 'There is nothing here. There has been nothing here for years.']), ifH('say', 'other', ['Then why is the sand going down through the floor?', 'Mind that board. There is a draught coming up it.']), ifH('act', 'hero', 'search', 2.4), B('walk', 'start')],
      scavengers: [B('walk', 'mid'), B('say', 'lead', ['That is far enough. Put down what you are carrying.', 'You can walk back to town. Leave the boots.']), B('fight', {flee: .5}), ifH('walk', 'ribs'), ifH('act', 'all', 'search', 2.6), ifH('fx', 'coins', 'ribs'), ifH('say', 'other', ['Nails, mostly. And somebody\'s wedding ring.', 'They were pulling her apart a plank at a time.']), B('walk', 'start')],
      look: [B('walk', 'mid'), B('say', 'other', ['Nobody has taken so much as a plank off her.', 'You would think they would have used the wood.']), B('walk', 'ribs'), B('act', 'all', 'search', 3), B('walk', 'hold'), B('say', 'hero', ['It is colder in there than out here.', 'Hello? No. I did not want an answer.']), B('act', 'hero', 'search', 2.4), B('walk', 'start')]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Up the beach! Leave it! Go!', 'Back to the road, before the tide has us as well!'])]}}},

  sight_wykehall: {map: 'st_wykehall', place: true, land: {terrain: 'farm', region: 'heartland'}, branches: ['book', 'beasts', 'look', 'den'], cap: 240,
    foes: c => ({beasts: 1, den: 1})[c.branch] ? [{kind: 'm_beast', n: n3(c) - (c.branch === 'den' ? 1 : 0)}] : [],
    npcs: c => c.branch === 'book' ? [{look: 'tf_n_elder', at: 'stool', name: 'Piers Oakley, an old man', exact: true}] : [],
    beats: {
      book: [B('walk', 'mid'), B('wait', 1), B('say', 'npc0', ['The family is not at home. May I say who called?', 'You will forgive the draught. We are between roofs.']), B('walk', 'hearth'), B('say', 'lead', ['We are looking for a book. And for whoever lit this.', 'Edith Marlowe sent us. She wants the house book.']),
        B('say', 'npc0', ['Marlowe. The steward\'s girl? Then it is in the cellar, where he kept it.', 'I was the boot boy. I only came to see the fire lit once more.']), B('act', 'all', 'sit', 4), B('walk', 'cellar'), B('npc', 0, 'cellar'), B('act', 'hero', 'search', 3), B('say', 'hero', ['Here. In the wine rack, wrapped in a tablecloth.', 'Got it. Every name in it, down to the cats.']),
        B('say', 'npc0', ['Mind the far end. It goes on. We used to dare each other.', 'That passage comes out in the wood. I never got to the end of it.']), B('npc', 0, 'end'), B('walk', 'start')],
      beasts: [B('walk', 'mid'), B('say', 'hero', ['Can you smell that?', 'Straw, and something that has been eating.']), B('fight', {flee: .5}), ifH('walk', 'cellar'), ifH('act', 'all', 'lift', 2.6), ifH('say', 'lead', ['Bar it. Both doors. Put a stone on them.', 'That will hold until somebody opens it, and somebody will.']), B('walk', 'start')],
      look: [B('walk', 'mid'), B('say', 'other', ['There was a whole house here. Look, that is a bedroom hearth.', 'Somebody has to have danced in here.']), B('walk', 'hearth'), B('act', 'all', 'sit', 4), B('walk', 'cellar'), B('act', 'hero', 'search', 2.4), B('walk', 'start')],
      den: [B('walk', 'mid'), B('say', 'other', ['Something has been sleeping in those cellars.', 'Those are fresh. Look at the size of them.']), B('fight', {flee: .5}), ifH('walk', 'cellar'), ifH('act', 'all', 'search', 2.4), B('walk', 'start')]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Out through the front! Down the drive!', 'Leave it to them! Back to the road!'])]}}}
};
export const SIGHT_SCENE_TITLES = {sight_gullhole: 'GULL HOLE', sight_ninemaids: 'THE NINE MAIDS', sight_blacksands: 'BLACK SANDS', sight_wykehall: 'WYKE HALL'};
