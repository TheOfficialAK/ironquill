/* Local legends (iq-m5-043; the spec docs/m5-places-spec.md `local-legends`, the first batch, signed off 30 Oct). Each
   place has one or two legends of its own (the white stag above Coldwater, the bell under Reedmarsh, the drowned ship
   off Gullhaven, the king in the Highmoor well), and every new place the changing world makes gets one too, drawn from
   the realm's seed. They are heard as rumours, in the place or told of elsewhere, and looked into while the Company stays
   there: a night out, a search of the town, or a short scene on a small map of the country round about (sim/scene.js).
   Each turns out true, a hoax, or something stranger, decided by the realm's seed (so each realm differs) and never
   shown before it is looked into. A true legend gives something small: a keepsake for the archive's cabinet (a curio
   of the legends' own shelf, sim/curios.js), a lead on a relic (a quest, never certain), a hidden way into a site nearby
   (sim/realm.js addHiddenWay), or a rare beast to fight (the Bestiary, and its head for the trophies). A hoax gives a
   laugh; a stranger one a chill and a little lore. Some end in a fight or a soaking: a few hours' wound at worst.
   The journal keeps them on a page of their own (view/hud.js LEGENDS) and never counts them: how many there are, or
   are left, stays unknown, like the quests. They are not story arcs: short, local, seeded per realm, small rewards.
   State: g.life.legends {id: {state: 'heard' | 'looking' | 'true' | 'hoax' | 'stranger', heard, where, day, how, got}}.
   Pure data and small sums; the life engine (sim/life.js) hears, takes up and settles them. Seeded and deterministic. */
import { hashSeed, rng } from './rng.js';
import { placeById, PLACES } from './world.js';
import { NORTH_LEGENDS } from './northlegends.js';      // the north's thirty-six (CG3, M6.11e)

/* the region's own creature for a legend that turns out a beast (sim/run.js SCENE_FOE) */
export const REGION_BEAST = {vellmarch: 'blackdog', heartland: 'greyboar', gloamfen: 'bogwyrm', cinder: 'emberking', frostspine: 'snowwolf'};
/* how a legend is looked into: a night out (at the tavern or on the quay till the small hours), a search of the town by
   day, or a short scene out in the country (a map: woods, ruin, fen, shrine, pass, crossroads) */
export const HOW_WORD = {night: 'a night out', search: 'a search of the town', road: 'a walk out into the country'};
/* [id, place, name, the rumour (what people say), how, map (for a walk out), what it is if true (curio, relic, way,
   beast), the keepsake (a curio's name, shape, colours and what it is), and the three endings: true, a hoax, stranger] */
const L0 = [
  ['gw-bells', 'town', 'The drowned chapel\'s bells', 'on still nights you can hear bells under the Grey, where the old chapel slid into the river a hundred years ago', 'night', null, 'curio',
    ['The drowned chapel\'s clapper', 'bell', ['#7a9a8a', '#3a4a42'], 'A green bronze clapper fished up from the river bed below the old bridge.'],
    'Past midnight the bells ring under the Grey, slow and deep; at first light {hero} wades out and brings up the clapper of one of them.', 'The bells under the Grey are the miller\'s boys, banging a pot in a boat by the bridge. {hero} buys them a drink for their trouble.', 'No bells ring. But at the turn of the night {hero} hears a choir under the water, singing, and the river goes still as glass.'],
  ['gw-lantern', 'town', 'The lantern-man of the quay', 'a drowned bargeman walks the quay with a lantern, looking for the cargo he lost', 'search', null, 'relic', null,
    'In the harbour-master\'s old ledgers {hero} finds the drowned bargeman\'s last cargo: a holy thing, bound for a shrine, that never came.', 'The lantern-man is old Dunn the night-watchman, who likes to frighten courting couples off the quay.', '{hero} finds the bargeman\'s grave in the churchyard. Fresh flowers on it, every morning, and nobody in Greywater will say who leaves them.'],
  ['hm-well', 'highmoor', 'The king in the well', 'the old king who lost the last war sleeps at the bottom of the palace well with his crown on, waiting for the realm to need him', 'search', null, 'relic', null,
    'Down the palace well on a rope {hero} finds no king, but a dry chamber cut in its side, and on its wall the name of a relic and where it was taken.', 'There is no king in the well; there is a very old, very fat carp, and the palace cooks swear it bites.', 'At the bottom of the well the water is warm, and when {hero} calls down, after a long while, something calls back.'],
  ['hm-gargoyle', 'highmoor', 'The weeping gargoyle', 'one of the cathedral\'s gargoyles weeps real tears on the night of every new moon', 'night', null, 'curio',
    ['A gargoyle\'s stone tear', 'stone', ['#c8c0b0', '#5a6a8a'], 'A drop of grey stone, smooth as glass, that fell from the cathedral\'s north side.'],
    'Under the cathedral at midnight {hero} watches the north gargoyle weep, drop by drop, and catches one of its tears: it hardens to stone in the hand.', 'The gargoyle weeps because a gutter behind it is blocked; a verger on a ladder clears it while {hero} watches.', 'The gargoyle does not weep. But in the morning {hero} finds that it has turned its head, very slightly, towards the inn.'],
  ['sm-seadoor', 'saltmere', 'The sea door under the mole', 'at the lowest tide there is a door in the harbour wall that leads to the smugglers\' old caves', 'road', 'ruin', 'way', null,
    'At the lowest tide of the month {hero} finds the sea door, green with weed, and behind it a passage that runs inland: a hidden way into {site}.', 'The sea door is a drain. A very old, very smelly drain.', 'The door is there, and it is locked from the inside. Someone in there knocks back, three times.'],
  ['sm-mermaid', 'saltmere', 'The mermaid of the lighthouse rocks', 'a mermaid sings on the rocks below the lighthouse, and gives a gift to whoever answers her song', 'night', null, 'curio',
    ['A mermaid\'s scale', 'shard', ['#9ad0c8', '#3a6a8a'], 'A scale as wide as a palm, green and silver; it is warm, and it smells of the sea.'],
    'On the lighthouse rocks at night {hero} hears the singing, answers it, and in the morning finds a scale the size of a palm on the stone.', 'The mermaid is a seal, and the singing is the lighthouse keeper\'s daughter, practising where nobody can hear her.', 'The song comes from everywhere at once. {hero} answers it, and does not remember walking back to the inn.'],
  ['ch-slagking', 'cinderhold', 'The Slag King', 'on nights when the furnaces glow, a king of iron and cinders walks the slag hills looking for his crown', 'road', 'pass', 'beast', null,
    'Out on the slag hills the glow moves, and it is no king: it is a beetle the size of a cart, armoured in clinker, and it does not want company.', 'The Slag King is a drunk furnaceman in a coal-scuttle helmet, who has been walking the slag hills every glowing night for years.', 'Out on the slag hills {hero} finds footprints burned into the clinker, too big for any man, going up the hill and not coming down.'],
  ['hg-jarl', 'hrimgard', 'The jarl under the ice', 'the first jarl of the hold lies frozen under the lake with his sword in his hands, and the ice never melts over him', 'road', 'pass', 'relic', null,
    'Through the clear ice of the lake {hero} sees the first jarl, his sword in his hands; a stone on the shore names the holy thing he died guarding, and where it went.', 'The jarl under the ice is a sunken boat with a mast that looks, if you squint, like a man with a sword.', 'There is a man under the ice. When {hero} looks again, there is no man under the ice.'],
  ['hg-runestone', 'hrimgard', 'The speaking runestone', 'the old runestone by the longhouse speaks to anyone who sits with it from dusk to dawn', 'search', null, 'curio',
    ['A chip of the speaking stone', 'rune', ['#e8e2d0', '#3a3644'], 'A chip of grey stone with half a rune cut in it, still faintly warm.'],
    '{hero} sits with the runestone all night; at dawn a chip of it lies at their feet, cut with half a rune, warm to the touch.', 'The runestone speaks because the skald hides behind it and does the voices. The skald is very proud of the voices.', 'The runestone says nothing all night. In the morning {hero} can read the runes on it, every one, and never could before.'],
  ['rm-bell', 'reedmarsh', 'The bell under Reedmarsh', 'the old bell tower sank into the marsh with its bell, and on the dark of the moon it tolls under the boardwalks', 'night', null, 'way', null,
    'At the dark of the moon the bell tolls under the boardwalks; {hero} follows the sound to the drowned tower, and inside it a stair goes down: a hidden way into {site}.', 'The bell under Reedmarsh is a cracked cooking pot hung under the boardwalk by the children, who ring it with a stick.', 'The bell tolls once, and every eel in the channels goes still. {hero} does not sleep well that night.'],
  ['rm-wyrm', 'reedmarsh', 'The bog wyrm of the channels', 'something long and black lives in the deep channels and takes a net now and then, net, boat and all', 'road', 'fen', 'beast', null,
    'In the deep channel something long and black rises: the bog wyrm is real, and it is hungry.', 'The bog wyrm is a log. A long, black, slimy log. Three fishermen swear it moved.', 'The bog wyrm does not come. But every net {hero} lifts comes up cut, cleanly, as if by a blade.'],
  ['mb-gold', 'millbrook', 'The miller\'s gold', 'the first miller buried his gold under the third millstone, and nobody has ever found which stone was the third', 'search', null, 'curio',
    ['The first miller\'s purse', 'purse', ['#8a643c', '#d8a83a'], 'A rotted leather purse with three old coins in it, from under the third millstone.'],
    'Under the third millstone, counting from the mill race, {hero} digs up a rotted purse with three old coins in it: the first miller\'s gold, or all that is left of it.', 'Every millstone in Millbrook has been dug under, twice, by every guest of the inn who heard the tale. The innkeeper tells it to every one of them.', 'Under the third millstone is a stone box, empty, with the lid on the wrong way up. The miller goes very quiet when he sees it.'],
  ['tb-blacktom', 'thornby', 'Black Tom\'s hoard', 'Black Tom the highwayman hid his last haul by the gallows crossroads before they hanged him there', 'road', 'crossroads', 'curio',
    ['Black Tom\'s mask', 'favour', ['#2a2632', '#c84a3a'], 'A black silk mask with red stitching, from a box under the gallows stone.'],
    'Under the gallows stone at the crossroads {hero} finds a box: no gold, but Black Tom\'s own black silk mask.', 'Black Tom\'s hoard was found forty years ago by a tinker, who spent it all in Thornby\'s inn. The inn still has his portrait.', 'There is nothing under the gallows stone. But the rope on the gallows sways, on a still night.'],
  ['fw-lights', 'fenwick', 'The lantern-men of the fen', 'lights walk the fen on misty nights; follow them and they lead you somewhere nobody comes back from', 'road', 'fen', 'way', null,
    'The lights lead {hero} along a causeway nobody knew was there, to a door in an old mound: a hidden way into {site}.', 'The lantern-men are the eel-catchers of Fenwick, out with their lamps, who laugh all the way home.', 'The lights lead {hero} in a slow circle back to the edge of the fen, and wink out, one by one, as if they had made their point.'],
  ['ab-burner', 'ashby', 'The burner who never sleeps', 'one old charcoal burner in the woods above Ashby has watched the same clamp for a hundred years', 'night', null, 'curio',
    ['An ember that never goes out', 'charm', ['#e8602a', '#3a2c20'], 'A coal in a little iron cage that glows on and on, and is never hot to hold.'],
    'The old burner is there, by his clamp, and he gives {hero} a coal from it in a little iron cage: it glows and glows and never burns the hand.', 'The burner who never sleeps is four brothers who look very alike and take the watch in turns.', 'The clamp is cold and the burner gone, but his stool is warm, and his pipe is still smoking.'],
  // the new country's hamlets (iq-m5-187)
  ['cf-lamp', 'cragfoot', 'The lamp on the fell', 'on the darkest nights a lamp moves along the fellside above Cragfoot, where no path runs, and a lost climber who follows it comes down safe', 'night', null, 'curio',
    ['A guide\'s horn lantern', 'torch', ['#e8c060', '#4a3a2a'], 'A small horn-paned lantern, old and dented, that still lights at a touch.'],
    'Near midnight the lamp moves on the fellside; {hero} climbs to where it stood and finds an old horn lantern set on a cairn, its wick still warm.', 'The lamp on the fell is the innkeeper\'s daughter, checking her father\'s snares by lantern light.', 'The lamp comes down the fell towards {hero}, stops a stone\'s throw away, and goes out. In the morning there are boot prints in the frost, very old-fashioned ones.'],
  ['fh-hart', 'fernhythe', 'The hart of the Greenway', 'a great hart with moss in its antlers stands where the Greenway goes in under the trees, and the woodcutters leave it the first loaf of the year', 'road', 'woods', 'curio',
    ['A mossed antler tine', 'tooth', ['#c8b48a', '#4e6a34'], 'A tine of antler grown over with soft green moss.'],
    'At the first light {hero} sees the hart standing on the Greenway; it lowers its head, and a tine of mossed antler lies on the path where it stood.', 'The hart is a stag carved from a stump by a woodcutter with time on his hands, and painted green by his children.', 'The hart steps off the Greenway into the trees and the trees close behind it without a sound, though {hero} would swear they were further apart.'],
  ['cw-stag', 'coldwater', 'The white stag above Coldwater', 'a white stag walks the snowfields above Coldwater, and whoever sees it will have a year without hunger', 'road', 'pass', 'curio',
    ['A white stag\'s shed antler', 'tooth', ['#ffffff', '#a8b4c8'], 'A tine of white antler, shed in the snowfields above Coldwater.'],
    'High on the snowfield {hero} sees the white stag, close enough to touch; where it stood lies a tine of white antler, shed in the snow.', 'The white stag is a very old, very dirty goat that the pass-riders whitewash every winter for the travellers.', 'The white stag stands on the ridge and looks at {hero} for a long time. When it turns away, its tracks lead up the ridge and stop.'],
  ['gh-ship', 'gullhaven', 'The drowned ship off Gullhaven', 'a treasure ship went down off the point in a storm, and at the lowest tide her masts show above the water', 'search', null, 'relic', null,
    'At the lowest tide the masts show, and the oldest fisher of Gullhaven rows {hero} out; carved on the stern, the name of the shrine whose holy thing she carried.', 'The drowned ship\'s masts are two old posts of a fish weir that rotted away before anyone living was born.', 'At the lowest tide {hero} sees the masts. At the next lowest tide, there are three.'],
  // the houses' seats (iq-m5-189)
  ['vm-wheel', 'varrowmill', 'The first Varrow\'s ring', 'the first lord of Varrow dropped his ring into the millrace on his wedding day, and the wheel has turned on it ever since', 'search', null, 'curio',
    ['The first Varrow\'s ring', 'ring', ['#e8d070', '#2f5a2a'], 'A thin gold ring worn smooth by two hundred years of water, the Varrow sheaf just visible inside.'],
    'When the race is drained for the wheel\'s mending {hero} sifts the silt below it and finds a thin gold ring with the Varrow sheaf inside the band.', 'The ring was found long ago by the miller\'s wife, who wears it to church, and the house is too polite to ask for it back.', 'There is no ring in the race. But the wheel stops, once, at noon, for no reason anyone can find.'],
  ['ac-coach', 'ashcombe', 'The coach that never arrives', 'on winter nights a black coach comes down the Kingsroad to Ashcombe\'s gate, and nobody ever gets out of it', 'night', null, 'curio',
    ['A coach lamp\'s glass', 'shard', ['#d8d0e0', '#1e2a5a'], 'A curved pane of old lamp glass, still faintly sooted, found where the coach stopped.'],
    'At midnight the coach is there at the gate, and gone again; where it stood {hero} picks up a curved pane of old lamp glass, still warm.', 'The coach is the house\'s own, sent out on winter nights to bring in anyone caught on the road, and its driver is very shy.', 'No coach comes. But in the morning there are wheel ruts in the frost at the gate, going in and not coming out.'],
  ['mk-wolf', 'morrandt', 'The wolf on the keep\'s banner', 'the wolf on Morrandt\'s first banner was a real one, and its great-great-grandchildren still run the pines above the keep', 'road', 'pass', 'curio',
    ['A grey wolf\'s tooth', 'tooth', ['#e8e2d0', '#5a1a1a'], 'A long grey tooth, found in the snow above the keep, where the great wolf had stood.'],
    'High in the pines above the keep {hero} meets a grey wolf the size of a pony; it looks a long while, turns away, and leaves a shed tooth in its track.', 'The wolves above Morrandt are the keep\'s own hounds, gone half wild, and they come home every evening for their supper.', 'The pines are silent all day. At dusk every hound in the keep howls at once, and then stops.'],
  // the south's hamlets (iq-m5-309): Stoneacre's moving bound stone and the host of Ashlow, Kellbridge's drowned bell and
  // the Nine Maids' dance (heard there, and at the sights: sim/sights.js)
  ['sa-walker', 'stoneacre', 'The bound stone that walks', 'one of the bound stones of Stoneacre will not stay where the parish set it, and every year it is found a yard further on, towards the capital', 'road', 'crossroads', 'curio',
    ['A bound stone\'s chip', 'stone', ['#a8a49c', '#3e6a2c'], 'A flake of grey stone with a scrap of old carving on it: half a cross and a letter.'],
    'At dawn {hero} finds the stone a yard from yesterday\'s mark, a furrow behind it in the turf; at its foot lies a chip of its own carving.', 'The bound stone walks because the next parish\'s ploughman shifts it a yard every autumn. He has done it for thirty years.', 'The stone is where it was. But in the morning the frost on the down shows a long trail behind it, and the trail is warm.'],
  ['sa-ashlow', 'stoneacre', 'The host of Ashlow', 'on midsummer night the northern host marches again over Ashlow field, and whoever stands on the mounds hears the drums', 'night', null, 'curio',
    ['A drummer\'s brass ring', 'ring', ['#c8962e', '#3a3a3a'], 'A green brass ring off a drum\'s hoop, from a host that broke two hundred years ago.'],
    'At midnight on the mounds {hero} hears drums from nowhere, slow, passing west to east; in the morning there is a green brass drum-ring in the grass.', 'The drums are Stoneacre\'s masons, practising for the midsummer fair in the barn over the hill. They are very bad at it.', 'No drums. But every bird on Ashlow field goes up at once at midnight, and settles again facing north.'],
  ['kb-bell', 'kellbridge', 'The bell under the arches', 'a bell was being carried to Highmoor\'s cathedral when its cart went off Kellbridge into the flood, and it still rings under the arches before high water', 'night', null, 'curio',
    ['The drowned bell\'s clapper ring', 'bell', ['#7a9a8a', '#3a4a42'], 'A green bronze ring from a bell\'s crown, fished out of the mud below the bridge.'],
    'In the small hours the bell rings under the arches; at first light {hero} wades in below the bridge and brings up a green bronze ring from its crown.', 'The bell under the arches is a cracked pot the miller\'s boys hung under the second arch to frighten the carriers.', 'The bell rings once, very near. The water under the bridge stops running for the space of a breath, then goes on.'],
  ['kb-maids', 'kellbridge', 'The dance of the Nine Maids', 'the Nine Maids were girls of Kellbridge turned to stone for dancing on a holy day, and on midsummer night they dance again', 'night', null, 'curio',
    ['A maid\'s hair ribbon', 'cord', ['#d8483c', '#e8e2d0'], 'A faded red ribbon, very old, found tied round one of the Nine Maids at dawn.'],
    'At midnight {hero} watches the stones and they do not move; at dawn there is an old red ribbon round the ninth, and dew on every stone but that one.', 'The dance of the Nine Maids is Kellbridge\'s young folk, who go up to the ring on midsummer night and come back very late.', 'The stones do not dance. But {hero} counts them at midnight and there are ten.'],
  // SF2 to SF4's hamlets (iq-m5-309): Saltcote's salt-wife and the black ship on the sands, Hythe Cross's drowned drover,
  // Westmarch End's grey shepherd and its old beacon, Withy Holme's weeping willow (some heard at the sights: sim/sights.js)
  ['sc-saltwife', 'saltcote', 'The salt-wife of the strand', 'a woman in a white shawl walks Saltcote\'s strand at the turn of the tide, and where she stops, the next boiling comes out sweet', 'night', null, 'curio',
    ['The salt-wife\'s shell pin', 'pearl', ['#e8e4dc', '#6a8a9a'], 'A pin of mother-of-pearl, very old, found on the tide line where the white shawl stopped.'],
    'At the turn of the tide {hero} sees the white shawl on the strand, far off, walking; where it stopped there is a shell pin in the wet sand and no footprints at all.', 'The salt-wife is old Maud the boiler\'s widow, who walks the strand to see the tide in and does not care who sees her.', 'No shawl comes. But the next boiling at Saltcote comes out with a taste of honey, and nobody can say why.'],
  ['sc-blackship', 'saltcote', 'The black ship on the sands', 'the wreck on the black sands north of Saltmere was a slaver that ran aground on purpose, and at the dark of the moon her crew bail her out to sail again', 'road', 'ruin', 'curio',
    ['A blackened ship\'s nail', 'nail', ['#3a3a3a', '#8a5a3a'], 'A long square nail out of the wreck\'s timbers, black as the sand, still warm in the hand.'],
    'At the dark of the moon {hero} watches the wreck from the dunes and hears bailing, steady, from inside her; at dawn there is a hot black nail on the sand beside her keel.', 'The bailing in the wreck is the Saltcote lads, who use her for a dice house. They swear {hero} to silence over a cup of their rum.', 'No bailing. But the wreck\'s shadow at noon lies the wrong way, out towards the sea.'],
  ['hc-drover', 'hythecross', 'The drover who never landed', 'a drover poling his flock over the mere in a fog went down with every sheep, and on misty mornings his punt is still crossing', 'road', 'fen', 'curio',
    ['A drowned drover\'s tally', 'tally', ['#6a5a3a', '#3a4a42'], 'A sheep tally of black bog oak, its notches worn smooth, fished out of the mere by the landing.'],
    'In the morning mist {hero} hears the pole and the bleating out on the mere; the punt-men find a bog-oak tally caught on the landing stakes when it lifts.', 'The punt in the mist is the Hythe Cross ferryman taking a short cut he would rather the drovers did not know about.', 'No punt. But every sheep on the green turns at once to look at the water, and stays looking until the mist lifts.'],
  ['we-shepherd', 'westmarch', 'The grey shepherd', 'a shepherd in a grey cloak counts Westmarch End\'s flock on the down at night, and any sheep he counts twice is gone by morning', 'night', null, 'curio',
    ['A grey shepherd\'s counting stone', 'stone', ['#8a8a84', '#3e5a2c'], 'A flat grey stone with tally marks scratched on both faces, found on the down where the flock had been counted.'],
    'Past midnight {hero} watches a grey figure walk along the flock on the down, touching each sheep; none is gone in the morning, and there is a counting stone where he stood.', 'The grey shepherd is the hamlet\'s own old Tam, who cannot sleep and goes out to count the flock in his blanket.', 'No shepherd. But the flock is found in the morning lying in a perfect ring, every head to the middle.'],
  ['we-beacon', 'westmarch', 'The beacon that lights itself', 'the old beacons of Varrow\'s march, from Westmarch End to the hill above the Highmoor road, light themselves on the night before a war', 'road', 'shrine', 'curio',
    ['A beacon coal', 'geode', ['#2a2a2a', '#c8582a'], 'A lump of old beacon coal from the cold hearth on the hill, with a red glow deep in it that never goes out.'],
    'On the beacon hill {hero} finds the old hearth cold, but one coal in it glows red when breathed on, and goes on glowing in the hand.', 'The beacon that lights itself is the shepherds\' boys, who build a fire on the hill every Hearthfall eve and run.', 'The hearth is cold. But that night the hill\'s beacon is seen burning from Westmarch End, though nobody was on the hill.'],
  ['wh-willow', 'withyholme', 'The weeping willow of the holme', 'the great willow on the point of Withy Holme weeps real water the night before anyone in the fen is drowned', 'night', null, 'curio',
    ['A willow-water phial', 'bottle', ['#8aa86a', '#e8e8d8'], 'A tiny phial of clear water caught from the great willow\'s leaves, which never goes stale.'],
    'In the small hours the great willow weeps; {hero} catches a phial of it, and in the morning the holme goes out in the boats and nobody is lost.', 'The weeping willow is the dew, and Withy Holme knows it, and tells the tale to visitors because they enjoy it so.', 'The willow does not weep. But at midnight every rod in the basket house\'s dyke stands up on end in the water.'],
  // the new places on today's map (sim/newplaces.js): Sallowbar's barge with no crew, Hartsmend's white hart
  ['sb-lampbarge', 'sallowbar', 'The barge that pays', 'on certain nights the bar must be raised for a barge that nobody sees, and in the morning the toll is on the sill, in coins a hundred years old', 'night', null, 'curio',
    ['A drowned king\'s penny', 'coin', ['#8a9a8a', '#3a4a42'], 'A thin silver penny green with river water, paid on the sill at Sallowbar for a barge that nobody saw.'],
    'A little after two {hero} hears a horn on the river, winds the bar up over empty water, and feels something go under it; in the morning there is a wet penny on the sill.', 'The barge that pays is a barge that would rather not be written in the book. The bar-keeper has known the master for years, and the coins are from his uncle\'s field.', 'No horn, and no barge. But at two in the morning the bar goes up by itself, as gently as breathing, and comes down again.'],
  ['ht-whitehart', 'hartsmend', 'The white hart\'s debt', 'the first mender cut a white hart out of a king\'s snare, and on hard nights it still brings the lost ones as far as the gate', 'night', null, 'curio',
    ['A white hart\'s velvet', 'favour', ['#f0ece2', '#b8a890'], 'A strip of shed velvet as white as milk, left on the gate at Hartsmend.'],
    'Before dawn something knocks at the gate at Hartsmend, twice, with what might be a hoof; {hero} finds a half-drowned fawn on the step, and white velvet on the latch.', 'The white hart is the miller\'s old billy goat, who has learned that a knock at the menders\' gate means turnips.', 'Nothing comes to the gate. But every beast in the mending house stands up in the dark, all at once, and faces the door.'],
  ['bw-deserter', 'breachwall', 'The forty-first name', 'a soldier of the last garrison deserted the wall on the night that it broke, and has been trying to report for duty ever since', 'night', null, 'curio',
    ['A deserter\'s button', 'badge', ['#8a8a96', '#8a3a3a'], 'A pewter button with the march fort\'s tower on it, left on the parapet at Breachwall where nobody had been standing.'],
    'On the last hour of the watch a voice below the breach gives its name and asks leave to come in; {hero} says yes, and in the morning there is a button on the stone and the sergeant has forty-one names.', 'The forty-first name is the sergeant\'s brother, who is eighty, lives in Saltmere and comes for a week every summer.', 'Nobody comes. But when {hero} calls the roll in the dark, as a joke, forty voices are too many.'],
  ['hs-farmarket', 'halfspan', 'The other market', 'on still nights the half of the bridge that fell keeps its own market under the water, and will trade with anyone who leans over and calls', 'night', null, 'curio',
    ['A drowned stall\'s weight', 'bell', ['#5a7a72', '#b0a070'], 'A bronze market weight, furred with green, set down on the end of the span by a wet hand.'],
    'There are lamps under the water off the end of the span, in two rows, as stalls have them. {hero} lowers a loaf on a string, and what comes up on the string is a bronze weight, polished.', 'The lights under the water are the lights above it, and the voices are the salvagers, who go down at night because the toll-keeper counts what they bring up by day.', 'No lamps, no voices. But the loaf {hero} lowers on a string comes back up with one neat bite out of it and the string tied in a better knot.'],
  ['tf-undergoat', 'turfstead', 'The bell under the hill', 'when the hill came down at Turfstead it took one goat with it, and on still nights her bell can be heard going about in there, quite unhurried', 'night', null, 'curio',
    ['A bell gone green', 'bell', ['#6a8a5a', '#c8b070'], 'A goat bell as green as grass, found on the turf at Turfstead with no goat near it.'],
    'Lying with one ear on the turf, {hero} hears a bell go by underneath, stop to eat something, and go on. In the morning the bell is lying on the grass, and there is a small round hole in the hill that a goat might just have come out of.', 'The bell under the hill is a loose pipe in the old wash house, which rings when anybody upstairs lets out a tub. The herders have always known, and like it too well to mend it.', 'There is no bell. But towards dawn every goat in the fold lies down with its ear to the ground, and then they all look at {hero}.'],
  ['mr-emptychair', 'merchantsrise', 'The thirteenth guest', 'there is always one chair too many at the feasts on the Rise, and whoever counts the plates afterwards finds that it has been eaten at', 'night', null, 'curio',
    ['A place card with no name', 'card', ['#e8e0cc', '#8a7a5a'], 'A thick cream card with a gilt edge, from a place at the table where nobody sat. It smells a little of earth.'],
    'All evening {hero} watches the empty chair and nobody comes near it. But the wine in its glass goes down, slowly, as if somebody were being polite; and after the speeches the card is lying in {hero}\'s own pocket.', 'The thirteenth guest is the boot boy, who is quick, and small, and very fond of swan. The cook has laid a place for him since the night she caught him.', 'The chair stays empty and the plate stays clean. But in every portrait in the long gallery that has a table in it there is one chair too many, and {hero} is certain that there was not before.']
];
/* a new place's legend, drawn from these by the realm's seed ({place} its name) */
const T0 = [
  ['dyn-dog', 'The black dog of {place}', 'a black dog the size of a calf walks the road out of {place} on moonless nights', 'road', 'woods', 'beast',
    'Out on the road it is waiting: the beast of {place} is real.', 'The black dog of {place} is the reeve\'s mastiff, which gets out, and is the size of a calf.', 'The road is empty. But every dog in {place} howls until dawn.'],
  ['dyn-chapel', 'The chapel under the hill at {place}', 'there was a chapel on the hill above {place} before the hill swallowed it, and its door still opens to the right knock', 'road', 'ruin', 'way',
    'Under the bracken {hero} finds the chapel\'s door, and the right knock: a hidden way into {site}.', 'The chapel under the hill is a badger sett. A very large badger sett.', 'The door is there, and {hero} knocks, and from far below, after a long while, someone knocks back.'],
  ['dyn-silver', 'The pedlar\'s silver at {place}', 'a pedlar murdered on the road buried his silver by {place} before he died, wrapped in an old holy roll', 'search', null, 'relic',
    'No silver, but the old roll is there, wrapped in oilcloth: it names something holy and where it was taken.', 'The pedlar was not murdered; he lives in the next valley, and laughs about the story.', '{hero} digs where the pedlar is said to have dug, and finds his spade, rusted to nothing, and nothing else.']];
const ROW = ([id, place, name, rumour, how, map, kind, keep, yes, hoax, odd]) => ({id, place, name, rumour, how, map, kind, keep, text: {true: yes, hoax, stranger: odd}});
L0.push(...NORTH_LEGENDS);
export const LEGENDS = Object.fromEntries(L0.map(row => [row[0], ROW(row)]));
export const TEMPLATES = T0.map(([id, name, rumour, how, map, kind, yes, hoax, odd]) => ({id, name, rumour, how, map, kind, text: {true: yes, hoax, stranger: odd}}));
/* the legends of a place: its own, or (a place the changing world made) one drawn from the templates by the seed */
export function legendsOf(P, seed){
  if (!P) return []; const own = Object.values(LEGENDS).filter(q => q.place === P.id); if (own.length || !P.dyn) return own;
  const t = TEMPLATES[hashSeed('legendtpl', seed >>> 0, P.id) % TEMPLATES.length], f = s => s.replace(/\{place\}/g, P.name);
  return [{id: t.id + ':' + P.id, place: P.id, name: f(t.name), rumour: f(t.rumour), how: t.how, map: t.map, kind: t.kind, keep: null, dyn: true, text: {true: f(t.text.true), hoax: f(t.text.hoax), stranger: f(t.text.stranger)}}];
}
export function legendById(id, seed){ if (LEGENDS[id]) return LEGENDS[id]; const pid = String(id).split(':')[1]; return pid ? legendsOf(placeById(pid), seed).find(q => q.id === id) || null : null; }
/* what a legend turns out to be in this realm: 'true', 'hoax' or 'stranger' (a third of them or so are not true) */
export function truthOf(seed, id){ const r = rng(hashSeed('legendtruth', seed >>> 0, id)); return r.weighted([['true', 5], ['hoax', 3], ['stranger', 2]]); }
/* the keepsakes of true legends for the archive's cabinet (sim/curios.js adds them as the legends' own shelf) */
export const KEEPSAKES = Object.values(LEGENDS).filter(q => q.keep).map(q => ['lg_' + q.id.replace(/-/g, '_'), q.keep[0], 'legends', q.place, ['legend'], q.keep[1], q.keep[2], q.keep[3]]);
export const keepsakeOf = q => q && q.keep ? 'lg_' + q.id.replace(/-/g, '_') : null;
/* the guild's record */
export const legendRec = (L, id) => (L.legends || (L.legends = {}))[id] || null;
/* every legend the guild has heard, for the journal: [{q, rec}] newest first */
export function heardLegends(g){ const L = g.life || {}, out = [];
  for (const [id, rec] of Object.entries(L.legends || {})){ const q = legendById(id, (g.realm || {}).seed) || (rec.title ? {id, place: rec.place, name: rec.title, rumour: rec.rumour || '', gone: true} : null); if (q) out.push({q, rec}); }
  return out.sort((a, b) => (b.rec.day || 0) - (a.rec.day || 0));
}
/* how a legend stands, in words for the journal */
export function legendLine(g, q, rec){
  const P = placeById(q.place), where = P ? P.name : (rec.name || 'a place now gone');
  if (!P && (rec.state === 'heard' || rec.state === 'looking')) return `${rec.name ? rec.name.replace(/^./, c => c.toUpperCase()) : 'The place'} is gone, and the legend with it, untold.`;
  if (rec.state === 'heard') return `Heard ${rec.where && rec.where !== q.place ? `in ${(placeById(rec.where) || {name: 'a place now gone'}).name}` : `in ${where}`}: ${q.rumour}. The Company will look into it when it stays in ${where}.`;
  if (rec.state === 'looking') return `In ${where}: the Company is looking into it.`;
  if (rec.state === 'gone') return `${where} is gone, and the legend with it.`;
  const word = rec.state === 'true' ? 'True' : rec.state === 'hoax' ? 'A hoax' : 'Something stranger';
  return `${word}. ${rec.got || ''}`.trim();
}
export { PLACES };
