/* What is played at the sights with a place of their own (457+; sim/sightmap.js lays them, sim/sights.js `scene` names one,
   sim/scene.js joins them to its SCENES). One row a sight: its branches are its asks' own keys (sim/sightasks.js) and
   'look' (nobody there) and 'den' (beasts have moved in). A branch without a fight is still seen. The lines are private. */
import { DOWNS_SCENES, DOWNS_SCENE_TITLES } from './downsightscenes.js';
import { SOUND_SCENES, SOUND_SCENE_TITLES } from './soundsightscenes.js';
import { MERES_SCENES, MERES_SCENE_TITLES } from './meressightscenes.js';
const B = (...a) => a, ifW = (...b) => ['if', 'won', b], ifL = (...b) => ['if', 'lost', b], ifH = (...b) => ['if', 'held', b], ifF = (...b) => ['if', 'fell', b];
const n3 = c => 3 + (c.grade >= 3 ? 1 : 0) + (c.grade >= 5 ? 1 : 0);

/* `way`: how the Company comes in and goes, by branch ('any' for the rest; the map's own 'start' and 'end' without one). in:
   a spot, or one a group, so they may close on a place from two sides; out: a spot, or 'stay' to be left sitting there. No
   two places, nor two visits to one, should come in the same (the user, 28 Dec: "always the same movements in a different
   skin"). ['split', [spot, pose], ..., seconds] sends each group to work at its own spot, ['busy', n, pose] sets one of the
   people going on with something, and `busy` on a person's or a foe's row has them at it before anybody comes. */
export const SIGHT_SCENES = {
  sight_gullhole: {map: 'st_gullhole', place: true, land: {terrain: 'coast', region: 'heartland'}, branches: ['fisher', 'takings', 'drowned', 'look', 'den'], cap: 240, way: {in: {takings: ['stair'], drowned: ['stair']}, out: {fisher: 'stair', drowned: 'stair'}},
    foes: c => ({fisher: 1, drowned: 1, den: 1})[c.branch] ? [{kind: 'm_drowned', n: n3(c) - (c.branch === 'den' ? 1 : 0)}] : [],
    npcs: c => c.branch === 'fisher' ? [{look: 'tf_n_fisher', at: 'ledge', name: 'Col Tarrow, a fisherman', exact: true}] : [],
    beats: {
      fisher: [B('walk', 'mid'), B('say', 'npc0', ['Up here! On the shelf! Mind the water!', 'Is that a light? Here! Over here!']), B('say', 'lead', ['That is him. Keep off the water\'s edge.', 'There he is. Stay on the rock, all of you.']), B('walk', 'pool'),
        B('go', 'cleric', 'npc0'), B('act', 'cleric', 'bandage', 3), B('say', 'npc0', ['They come up when it goes quiet. They will be back.', 'Do not sit down. They wait till you sit down.']),
        B('fight', {flee: .4}), ifH('wait', 1), ifH('say', 'npc0', ['There is a stair. I found it in the dark, with my hands.', 'I sat by a stair three days and never climbed it.']), ifH('npc', 0, 'stair'), ifH('walk', 'stair'), ifH('act', 'hero', 'search', 2.6),
        ifH('say', 'hero', ['Cut steps. These go right up under the light.', 'Tool marks. Somebody wanted a quiet way up.']), ifH('npc', 0, 'stair')],
      takings: [B('walk', 'mid'), B('say', 'other', ['Rings in the rock. They moored right in here.', 'You could hide a ship\'s hold in this place.']), B('walk', 'cache'), B('act', 'hero', 'search', 2.6), B('say', 'hero', ['Under the tarpaulin. Still dry, most of it.', 'Here. They never came back for this.']),
        B('split', ['cache', 'lift'], ['set', 'haul'], 3), B('fx', 'coins', 'cache'), B('say', 'lead', ['Take what will keep. The tide is turning.', 'Quick and tidy. Our feet are wet already.']), ],
      drowned: [B('walk', 'pool'), B('wait', 2), B('say', 'other', ['The gulls have stopped.', 'Look at the water. There is no wind in here.']), B('fight', {flee: .8}), ifW('act', 'all', 'search', 2.4), ifW('say', 'lead', ['Rope on their wrists. Somebody tied them, once.', 'They were somebody\'s crew. Let them lie now.']),
        ifW('act', 'cleric', 'pray', 2.4)],
      look: [B('walk', 'mid'), B('say', 'hero', ['Listen to that. It breathes.', 'Mind your heads. The gulls are not shy.']), B('split', ['pool', 'sit'], ['cache', 'search'], 4), B('walk', 'start')],
      den: [B('walk', 'mid'), B('say', 'other', ['Something is moving under the weed.', 'That is not driftwood.']), B('fight', {flee: .4}), ifH('walk', 'cache'), ifH('act', 'all', 'search', 2.4), B('walk', 'start')]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Out, before the tide shuts it! Help who cannot walk.', 'Leave it! Out, while there is still a way out!'])]}}},
  sight_ninemaids: {map: 'st_ninemaids', place: true, land: {terrain: 'hills', region: 'heartland'}, branches: ['ram', 'wolves', 'look'], cap: 240, way: {in: {ram: ['east'], wolves: ['west', 'east'], look: ['top']}, out: {ram: 'west', look: 'start'}},
    foes: c => c.branch === 'wolves' ? [{kind: 'wolf', n: n3(c)}] : [],
    npcs: c => c.branch === 'ram' ? [{look: 'tf_farmer', at: 'fold', name: 'Isolde Farrant, a shepherd', exact: true}] : [],
    beats: {
      ram: [B('walk', 'fold'), B('say', 'npc0', ['Hear him? He is behind you now. He was behind me a minute ago.', 'There. That is him. Now tell me where he is.']), B('split', ['set', 'study'], ['mid', 'study'], 1.6), B('say', 'other', ['It is coming up through the ground.', 'Not behind. Under.']), B('walk', 'beside'),
        B('act', 'hero', 'search', 2.6), B('say', 'hero', ['There is a tenth. She is lying down.', 'This is one of them. She fell, and the turf went with her.']), B('npc', 0, 'beside'), B('act', 'all', 'lift', 3), B('fx', 'ram', 'hole'), B('say', 'npc0', ['Oh, you great daft lump. Come here.', 'Look at the state of you. Look at your knees.']),
        B('say', 'lead', ['Those are steps he was standing on.', 'Nobody digs steps for a sheep.']), B('act', 'hero', 'search', 2.4), B('npc', 0, 'west')],
      wolves: [B('wait', 1), B('split', ['mid', 0], ['set', 0], .6), B('say', 'other', ['One of those stones just moved.', 'Count the shadows, not the stones.']), B('fight', {flee: .5}), ifH('walk', 'set'), ifH('act', 'all', 'search', 2.4), ifH('say', 'lead', ['They had a good place here. Dry, and nobody looks twice.', 'Dug in under the skirts of every stone.']), B('walk', 'start')],
      look: [B('split', ['set', 'study'], ['mid', 'study'], 1.6), B('say', 'hero', ['Eight. No. Start again.', 'I had nine a moment ago.']), B('walk', 'set'), B('act', 'all', 'sit', 4), B('say', 'other', ['The wind has stopped. Only in here.', 'Put your hand on that one. It is warm.']), B('walk', 'beside'), B('act', 'other', 'search', 2.4)]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Down to the road! Keep the stones at your back!', 'Off the hill! Carry who cannot walk!'])]}}},

  sight_blacksands: {map: 'st_blacksands', place: true, land: {terrain: 'coast', region: 'heartland'}, branches: ['hold', 'scavengers', 'look'], cap: 240, way: {in: {hold: ['shore'], scavengers: ['dunes', 'shore'], look: ['dunes']}, out: {hold: 'dunes', look: 'shore'}},
    foes: c => c.branch === 'hold' ? [{kind: 'm_construct', n: n3(c) - 1}] : c.branch === 'scavengers' ? [{kind: 'looter', n: n3(c), at: 'ribs', busy: 'pry'}] : [],
    npcs: () => [],
    beats: {
      hold: [B('walk', 'mid'), B('say', 'other', ['Look at the size of her. Who builds a ship black?', 'I had thought the ribs were trees.']), B('walk', 'set'), B('wait', 1.4), B('say', 'hero', ['The light has stopped.', 'It has seen us. Whatever it is.']), B('fight', {stand: true}), ifH('walk', 'hold'), ifH('act', 'all', 'search', 3),
        ifH('say', 'hero', ['Empty. It stood guard over nothing, all this time.', 'There is nothing here. There has been nothing here for years.']), ifH('say', 'other', ['Then why is the sand going down through the floor?', 'Mind that board. There is a draught coming up it.']), ifH('act', 'hero', 'search', 2.4)],
      scavengers: [B('split', ['set', 0], ['mid', 0], .6), B('say', 'lead', ['That is far enough. Put down what you are carrying.', 'You can walk back to town. Leave the boots.']), B('fight', {flee: .5}), ifH('walk', 'ribs'), ifH('act', 'all', 'search', 2.6), ifH('fx', 'coins', 'ribs'), ifH('say', 'other', ['Nails, mostly. And somebody\'s wedding ring.', 'They were pulling her apart a plank at a time.']), B('walk', 'start')],
      look: [B('walk', 'set'), B('say', 'other', ['Nobody has taken so much as a plank off her.', 'You would think they would have used the wood.']), B('split', ['ribs', 'search'], ['set', 'study'], 3), B('walk', 'hold'), B('say', 'hero', ['It is colder in there than out here.', 'Hello? No. I did not want an answer.']), B('act', 'hero', 'search', 2.4)]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Up the beach! Leave it! Go!', 'Back to the road, before the tide has us as well!'])]}}},

  sight_wykehall: {map: 'st_wykehall', place: true, land: {terrain: 'farm', region: 'heartland'}, branches: ['book', 'beasts', 'look', 'den'], cap: 240, way: {in: {beasts: ['west', 'wood'], look: ['west']}, out: {beasts: 'start', look: 'wood'}},
    foes: c => ({beasts: 1, den: 1})[c.branch] ? [{kind: 'm_beast', n: n3(c) - (c.branch === 'den' ? 1 : 0)}] : [],
    npcs: c => c.branch === 'book' ? [{look: 'tf_elder', at: 'stool', name: 'Piers Oakley, an old man', exact: true}] : [],
    beats: {
      book: [B('walk', 'mid'), B('wait', 1), B('say', 'npc0', ['The family is not at home. May I say who called?', 'You will forgive the draught. We are between roofs.']), B('walk', 'hearth'), B('say', 'lead', ['We are looking for a book. And for whoever lit this.', 'Edith Marlowe sent us. She wants the house book.']),
        B('say', 'npc0', ['Marlowe. The steward\'s girl? Then it is in the cellar, where he kept it.', 'I was the boot boy. I only came to see the fire lit once more.']), B('act', 'all', 'sit', 4), B('split', ['cellar', 'search'], ['hearth', 'warm'], 3), B('say', 'hero', ['Here. In the wine rack, wrapped in a tablecloth.', 'Got it. Every name in it, down to the cats.']),
        B('npc', 0, 'cellar'), B('say', 'npc0', ['Mind the far end. It goes on. We used to dare each other.', 'That passage comes out in the wood. I never got to the end of it.']), B('npc', 0, 'end'), B('walk', 'start')],
      beasts: [B('split', ['set', 0], ['mid', 0], .6), B('say', 'hero', ['Can you smell that?', 'Straw, and something that has been eating.']), B('fight', {flee: .5}), ifH('walk', 'cellar'), ifH('act', 'all', 'lift', 2.6), ifH('say', 'lead', ['Bar it. Both doors. Put a stone on them.', 'That will hold until somebody opens it, and somebody will.'])],
      look: [B('walk', 'mid'), B('say', 'other', ['There was a whole house here. Look, that is a bedroom hearth.', 'Somebody has to have danced in here.']), B('split', ['hearth', 'sit'], ['cellar', 'search'], 4)],
      den: [B('walk', 'mid'), B('say', 'other', ['Something has been sleeping in those cellars.', 'Those are fresh. Look at the size of them.']), B('fight', {flee: .5}), ifH('walk', 'cellar'), ifH('act', 'all', 'search', 2.4), B('walk', 'start')]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Out through the front! Down the drive!', 'Leave it to them! Back to the road!'])]}}},

  /* Ashlow: they come through the long grass from three hedges, a row of stones to each, and it ends with heads down or backs to a mound */
  sight_ashlow: {map: 'st_ashlow', place: true, land: {terrain: 'plain', region: 'heartland'}, branches: ['ring', 'robbers', 'look'], cap: 240, way: {in: {ring: ['west', 'east', 'north'], robbers: ['west', 'east'], look: ['north']}, out: {ring: 'north', robbers: 'west', look: 'stay'}},
    foes: c => c.branch === 'robbers' ? [{kind: 'looter', n: n3(c), at: 'dig', busy: 'pry'}] : [],
    npcs: c => c.branch === 'ring' ? [{look: 'tf_elder', at: 'mid', name: 'Hester Vane, a widow', exact: true, busy: 'look', home: true}] : [],
    beats: {
      ring: [B('split', ['rowW', 'browse'], ['rowE', 'browse'], ['rowS', 'browse'], 3.4), B('say', 'hero', ['This one is Vane! Come and look!', 'Here! It says Vane, or it did once!']), B('busy', 0, 0), B('npc', 0, 'grave'), B('split', ['set', 0], ['grave', 0], .6), B('say', 'npc0', ['Eleven sons of the name went out. They cut it the one time.', 'My husband looked for this stone till his eyes went.']),
        B('act', 'npc0', 'kneel', 2.6), B('fx', 'ring', 'grave'), B('act', 'all', 'mourn', 4), B('say', 'lead', ['The front row is all pits. That is why it was never ploughed.', 'Walk back along the hedge. There are stakes under this grass.']), B('busy', 0, 'kneel')],
      robbers: [B('wait', 1.6), B('split', ['digW', 0], ['set', 0], .4), B('say', 'lead', ['Put the spades down.', 'You can leave. What you dug up stays.']), B('fight', {flee: .5}), ifH('split', ['dig', 'scatter'], ['digW', 'lift'], 4), ifH('fx', 'filled', 'dig'), ifH('say', 'other', ['There was a trip-line round the pit. They meant it for whoever came.', 'He had a wire strung at ankle height. Remember that one.']), ifH('walk', 'mid'), ifH('act', 'all', 'mourn', 2.6)],
      look: [B('walk', 'mid'), B('act', 'hero', 'haul', 2.4), B('say', 'hero', ['There. It stands a bit straighter, at least.', 'It has been bound twice already. It will hold.']), B('split', ['rowW', 'browse'], ['rowE', 'browse'], 3), B('walk', 'set'), B('act', 'all', 'sit', 5)]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Back to the hedge! Keep the mounds between you!', 'Leave them! Get to the road!'])]}}},

  /* the White Horse: the figure first, the scourers on it; then along the slope with them, or down from the top on to its back */
  sight_whitehorse: {map: 'st_whitehorse', place: true, land: {terrain: 'hills', region: 'heartland'}, branches: ['hoof', 'scour', 'look'], cap: 240, way: {in: {hoof: ['north'], scour: ['east'], look: ['west', 'north']}, out: {hoof: 'start', scour: 'stay', look: 'east'}},
    foes: () => [],
    npcs: c => c.branch === 'look' ? [] : [{look: 'tf_woman_c', at: c.branch === 'hoof' ? 'chest' : 'back', name: 'Rosamund Thatcher, the horse warden', exact: true, busy: c.branch === 'hoof' ? 'study' : 'scatter', home: true}, {look: 'tf_man_b', at: 'tail', name: 'An Ashcombe man', busy: 'sweep', home: true}, {look: 'tf_child_a', at: 'hind', name: 'An Ashcombe child', busy: 'scatter', home: true}, {look: 'tf_farmer', at: 'cart', name: 'A carter', busy: 'sack', home: true}],
    beats: {
      hoof: [B('wait', 1.6), B('split', ['eye', 'study'], ['back', 'study'], 1.8), B('say', 'npc0', ['Down here! Keep to the white, it is firm on the white!', 'Mind the foreleg! It went in Tuesday!']), B('busy', 0, 0), B('split', ['set', 0], ['chest', 'study'], 1.2), B('say', 'npc0', ['There was turf there when my gran was warden, and hers before.', 'It dropped with me stood on it. I have not been back on.']),
        B('act', 'hero', 'search', 2.6), B('say', 'hero', ['It is cut. Those are treads.', 'Chalk steps, worn in the middle. A lot of feet went down here.']), B('fx', 'steps', 'hoof'), B('say', 'npc0', ['Every horse stands on something, she used to say.', 'I thought it was only a rhyme.']), B('busy', 0, 'look')],
      scour: [B('split', ['back', 'scatter'], ['hind', 'sweep'], 4), B('say', 'npc0', ['Tread it in. It wants treading, not scraping.', 'Four hundred years nobody has missed a summer. Bend your back.']), B('split', ['tail', 'mallet'], ['chest', 'scatter'], 4), B('fx', 'white', 'back'), B('say', 'other', ['I have chalk in my ears.', 'My boots will never be black again.']), B('busy', 0, 0), B('npc', 0, 'cart'), B('walk', 'bank'), B('busy', 0, 'give'), B('act', 'all', 'eatsit', 6), B('say', 'npc0', ['Sit, sit. Look up at it. That is yours as well now.', 'You see it best from here. There.'])],
      look: [B('split', ['chest', 'study'], ['eye', 'study'], 2), B('say', 'hero', ['I am standing in its eye! Can you see me?', 'You cannot tell what it is at all from up here!']), B('split', ['hind', 'study'], ['back', 'study'], 1.6), B('walk', 'mid'), B('act', 'all', 'sit', 5), B('say', 'other', ['You can see every road we have been down this year.', 'There is the river. And that is the road we came by.'])]},
    close: {any: {held: [], fell: []}}},

  /* (home: they are on their own ground by day and stay when the Company goes; anybody else met is seen off it) */
  /* the Beacon: a fire burning on an empty hilltop, climbed to from both sides; what has been keeping it comes up out of the ground */
  sight_beaconhill: {map: 'st_beaconhill', place: true, land: {terrain: 'hills', region: 'vellmarch'}, branches: ['fire', 'watch', 'look'], cap: 240, way: {in: {fire: ['west', 'east'], watch: ['north'], look: ['start']}, out: {fire: 'east', watch: 'stay', look: 'west'}},
    foes: c => c.branch === 'fire' ? [{kind: 'deserter', n: n3(c)}] : [],
    npcs: c => c.branch === 'watch' ? [{look: 'tf_child_a', at: 'edgeE', name: 'Wat Pellam, the miller\'s lad', exact: true, busy: 'look'}] : [],
    beats: {
      fire: [B('wait', 2), B('split', ['edgeW', 'warm'], ['edgeE', 'warm'], 1.8), B('say', 'other', ['Nobody. And it was fed inside the hour.', 'That is a whole oak on there. Where are they?']), B('say', 'hero', ['That flag is warm. Not from the top.', 'There is smoke coming up between those stones.']), B('fight', {flee: .5}), ifH('split', ['mid', 'scatter'], ['wood', 'haul'], 3.4), ifH('fx', 'out', 'set'), ifH('say', 'lead', ['There. Now nobody comes running for nothing.', 'One false fire, and next time nobody looks up.']),
        ifH('walk', 'trap'), ifH('act', 'hero', 'search', 2.6), ifH('say', 'hero', ['A cellar for the oil. And the back of it is not a wall.', 'It goes down a long way for somewhere to keep firewood.'])],
      watch: [B('split', ['wood', 'haul'], ['edgeN', 0], 1.6), B('say', 'npc0', ['I stayed awake. I did. I only shut one of them.', 'You came! Dad said you would not come.']), B('busy', 0, 0), B('npc', 0, 'bench'), B('split', ['mid', 'light'], ['edgeW', 'scatter'], 3.2), B('fx', 'lit', 'set'), B('split', ['edgeW', 'look'], ['edgeE', 'look'], 4), B('fx', 'answer', 'edgeE'), B('say', 'npc0', ['There! There, look! They have seen us!', 'They answered! That is Harrow Down, that is!']),
        B('say', 'other', ['And another past it. You could draw a map by them.', 'Give me the chalk. I want those marked.']), B('busy', 0, 'warm'), B('walk', 'mid'), B('act', 'all', 'warmsit', 6)],
      look: [B('split', ['edgeW', 'look'], ['edgeE', 'look'], 3), B('say', 'hero', ['Three counties, and I owe money in all of them.', 'I can see the smoke from the mill.']), B('walk', 'mid'), B('act', 'hero', 'search', 2.6), B('split', ['set', 'eatsit'], ['trap', 'sit'], 5)]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Off the hill! Down the far side!', 'Leave the fire! Get below the skyline!'])]}}},

  /* the Drowned Tower: single file along the boards from behind it, or a lantern down each walk; nobody on the boards but what climbs onto them */
  sight_drownedtower: {map: 'st_drownedtower', place: true, land: {terrain: 'fen', region: 'gloamfen'}, branches: ['toll', 'lights', 'look'], cap: 240, way: {in: {toll: ['back'], lights: ['start', 'east'], look: ['east']}, out: {toll: 'start', lights: 'back', look: 'start'}},
    foes: c => c.branch === 'toll' ? [{kind: 'm_drowned', n: n3(c)}] : c.branch === 'lights' ? [{kind: 'lurkfry', n: n3(c)}] : [],
    npcs: c => c.branch === 'toll' ? [{look: 'tf_woman_c', at: 'moor', name: 'Merrin Oake, a ferrywoman', exact: true, busy: 'look', home: true}] : [],
    beats: {
      toll: [B('wait', 1.5), B('walk', 'lampN'), B('talk', 'drownedtower', 'boards', 'Reedmarsh'), B('fx', 'hush', 'door'), B('walk', 'mid'), B('say', 'hero', ['The rope is wet. All the way up.', 'Nobody rings a bell from underneath.']), B('fight', {flee: .5}), ifH('split', ['door', 'search'], ['edgeS', 'look'], 3), ifH('fx', 'stair', 'door'), ifH('talk', 'drownedtower', 'stair', 'Reedmarsh'),
        ifH('say', 'other', ['Tie the bell off, somebody. She can rest now.', 'Leave the bell be. Three nights is enough for anybody.']), ifH('walk', 'lampS'), ifH('talk', 'drownedtower', 'moor', 'Reedmarsh')],
      lights: [B('split', ['edgeS', 'look'], ['edgeE', 'look'], 2.2), B('talk', 'drownedtower', 'lights', 'Reedmarsh'), B('say', 'hero', ['They are not over the water. They are on something.', 'There is a mouth under that light.']), B('fight', {flee: .5}), ifH('split', ['lampS', 'light'], ['lampE', 'light'], 3), ifH('fx', 'lamps', 'mid'), ifH('split', ['lampN', 'light'], ['mid', 'scatter'], 2.4), ifH('talk', 'drownedtower', 'lit', 'Reedmarsh')],
      look: [B('walk', 'edgeE'), B('talk', 'drownedtower', 'edge', 'Reedmarsh'), B('split', ['edgeS', 'sit'], ['door', 'browse'], 5), B('talk', 'drownedtower', 'sit', 'Reedmarsh')]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Off the boards! Get to the bank!', 'Back! Do not stop on the boards!'])]}}},

  /* the lighthouse: out over the causeway between tides, the tower in sight long before the rock is. One night they come to it dark and run; one night they
     are there already, sat about in the lee with the door behind them, and it is somebody else who comes along the slabs */
  sight_gulllighthouse: {map: 'st_gulllighthouse', place: true, land: {terrain: 'coast', region: 'heartland'}, branches: ['lamp', 'wreckers', 'look'], cap: 240, way: {in: {any: ['start'], wreckers: ['hearth', 'west']}, out: {lamp: 'stay', wreckers: 'stay', look: 'start'}},
    foes: c => c.branch === 'wreckers' ? [{kind: 'looter', n: n3(c) - 1}] : [],
    npcs: c => c.branch === 'look' ? [{look: 'tf_elder', at: 'look', name: 'Absalom Reeve, the keeper', exact: true, busy: 'scatter', home: true}] : [{look: 'tf_elder', at: 'keeper', name: 'Absalom Reeve, the keeper', exact: true, busy: c.branch === 'lamp' ? 'sit' : 'look', home: true}],
    beats: {
      lamp: [B('walk', 'land'), B('talk', 'gulllighthouse', 'top', 'Gullhaven'), B('split', ['keeper', 'bandage'], ['crank', 'haul'], 3.4), B('talk', 'gulllighthouse', 'wind', 'Gullhaven'), B('fx', 'lit', 'set'), B('say', 'npc0', ['There she goes. There she goes. Oh, that is better than bed.', 'Slower. Slower. She turns, she does not race.']), B('split', ['west', 'look'], ['look', 'look'], 3), B('fx', 'boats', 'look'), B('talk', 'gulllighthouse', 'boats', 'Gullhaven'), B('say', 'npc0', ['That is the Fenn boy in front. He always cuts it fine.', 'Three out, three in. That is the whole of the job.']), B('split', ['hearth', 'sit'], ['crank', 'haul'], 4), B('talk', 'gulllighthouse', 'late', 'Gullhaven'), B('wait', 2)],
      wreckers: [B('fx', 'lit', 'set'), B('split', ['west', 'look'], ['hearth', 'eatsit'], 3), B('talk', 'gulllighthouse', 'wait', 'Gullhaven'), B('split', ['crank', 0], ['hearth', 0], .8), B('talk', 'gulllighthouse', 'boots', 'Gullhaven'), B('walk', 'mid'), B('fight', {flee: .5}), ifH('split', ['west', 'look'], ['mid', 'look'], 1.8), ifH('fx', 'ship', 'look'), ifH('talk', 'gulllighthouse', 'safe', 'Gullhaven'), ifH('split', ['hearth', 'eatsit'], ['west', 'eatsit'], 5)],
      look: [B('walk', 'mid'), B('split', ['west', 'look'], ['mid', 'look'], 3), B('talk', 'gulllighthouse', 'rock', 'Gullhaven'), B('split', ['look', 'browse'], ['east', 'search'], 3), B('talk', 'gulllighthouse', 'keeper', 'Gullhaven'), B('split', ['hearth', 'sit'], ['west', 'sit'], 5)]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Back over the slabs! Before the tide!', 'Get the keeper out! Leave the lamp!'])]}}},

  /* St Brede's: in at the yard gate after footmarks, by the west door with candles, or over the fallen wall; it ends at the grave, or sat up till morning */
  sight_stbrede: {map: 'st_stbrede', place: true, land: {terrain: 'farm', region: 'vellmarch'}, branches: ['grave', 'vigil', 'look', 'den'], cap: 240, way: {in: {grave: ['start'], vigil: ['west'], any: ['north']}, out: {grave: 'start', vigil: 'stay', look: 'west', den: 'start'}},
    foes: c => ({grave: 1, den: 1})[c.branch] ? [Object.assign({kind: 'm_undead', n: n3(c) - (c.branch === 'den' ? 1 : 0)}, c.branch === 'grave' ? {at: 'altar', busy: 'pray'} : {})] : [],
    npcs: c => c.branch === 'grave' || c.branch === 'vigil' ? [{look: 'tf_man_c', at: c.branch === 'grave' ? 'digE' : 'altW', name: 'Corin Slate, the sexton', exact: true, busy: c.branch === 'grave' ? 'look' : 'light', home: true}] : [],
    beats: {
      grave: [B('walk', 'dug'), B('talk', 'stbrede', 'yard', 'Millbrook'), B('split', ['dug', 'search'], ['stones', 'browse'], 2), B('talk', 'stbrede', 'door', 'Millbrook'), B('split', ['naveS', 0], ['wallE', 0], .8), B('fight', {flee: .5}), ifH('walk', 'altar'), ifH('act', 'all', 'lift', 3), ifH('fx', 'stair', 'altar'), ifH('talk', 'stbrede', 'altar', 'Millbrook'),
        ifH('split', ['dug', 'scatter'], ['digE', 'mourn'], 3.4), ifH('fx', 'filled', 'dug'), ifH('talk', 'stbrede', 'fill', 'Millbrook')],
      vigil: [B('walk', 'naveS'), B('talk', 'stbrede', 'light', 'Millbrook'), B('split', ['altE', 'light'], ['mid', 'light'], 3.4), B('fx', 'lit', 'altar'), B('busy', 0, 'pray'), B('split', ['set', 'sit'], ['naveS', 'sit'], 3), B('talk', 'stbrede', 'sit', 'Millbrook'), B('fx', 'come', 'stones'), B('wait', 4), B('talk', 'stbrede', 'come', 'Millbrook'), B('split', ['wallE', 'mourn'], ['naveS', 'mourn'], 4), B('fx', 'gone', 'stones'), B('split', ['set', 'sit'], ['altE', 'light'], 3), B('talk', 'stbrede', 'dawn', 'Millbrook')],
      look: [B('walk', 'mid'), B('talk', 'stbrede', 'nave', 'Millbrook'), B('split', ['altar', 'pray'], ['wallE', 'sit'], 4.5), B('split', ['altE', 'browse'], ['door', 'look'], 2)],
      den: [B('walk', 'mid'), B('talk', 'stbrede', 'stones', 'Millbrook'), B('fight', {flee: .5}), ifH('split', ['altar', 'search'], ['stones', 'mourn'], 3), ifH('talk', 'stbrede', 'after', 'Millbrook')]},
    close: {any: {held: [], fell: [B('say', 'lead', ['Out! Through the gate!', 'Leave them the chapel! Back to the road!'])]}}},
  ...DOWNS_SCENES,
  ...DOWNS_SCENES, ...SOUND_SCENES, ...MERES_SCENES
};
export const SIGHT_SCENE_TITLES = {sight_gullhole: 'GULL HOLE', sight_ninemaids: 'THE NINE MAIDS', sight_blacksands: 'BLACK SANDS', sight_wykehall: 'WYKE HALL', sight_ashlow: 'ASHLOW FIELD', sight_whitehorse: 'THE WHITE HORSE', sight_beaconhill: 'THE OLD BEACON HILL', sight_drownedtower: 'THE DROWNED TOWER', sight_gulllighthouse: 'GULLHAVEN LIGHTHOUSE', sight_stbrede: 'ST BREDE\'S CHAPEL', ...DOWNS_SCENE_TITLES, ...SOUND_SCENE_TITLES, ...MERES_SCENE_TITLES};
