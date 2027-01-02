/* The Cabinet of Curiosities (iq-m5-042; the spec docs/m5-places-spec.md `curios`, signed off 30 Oct). Sixty regional
   curios, found by the places' own activities (never simply bought), carried home in the Company's pack and shelved in
   the archive's cabinet in the Guild Quarter, each with a line of where it came from. A region's full set gives a small
   lasting boon there (gold from its contracts, its towns warming quicker), capped. Curios are never stolen and have no power in a fight.

   They travel in the Company's pack (sim/pack.js, iq-m5-041) as entries of kind 'curio' ({kind, id, name, from, day,
   hero, place}), which the pack unpacks at the hall onto the archive's cabinet (g.cabinet). Nothing here rolls dice but
   the life engine's own stream, passed in.
   Seeded and deterministic: the finds draw only from the stream the life engine passes in. */
import { commCurio } from './commissions.js';
import { placeById, REGIONS, PLACES, regionsAt, NORTH_PLACES } from './world.js';
import { PRIZES, saintOf } from './places.js';
import { dayNo } from './realm.js';
import { packGear, companyAway } from './pack.js';
import { KEEPSAKES } from './legends.js';
import { NORTH_CURIOS, NORTH_CURIO_SETS, NORTH_PRIZES } from './northcurios.js';      // the north's six regional sets (CG3, M6.11e)

/* [id, name, set, where (a place id, 'village:<id>', 'fair', or '*' for the set's region), the activities that find it,
   the icon's shape and two colours, what it is] */
const C = [
  // Vellmarch: Greywater and Millbrook
  ['vm_tankard', 'A Drowned Lantern tankard', 'vellmarch', 'town', ['talltales'], 'tankard', ['#b8bcc8', '#6a6e7a'], 'Pewter, dented, with the lantern on its lid: the house\'s round for the best tale.'],
  ['vm_feather', 'The tale-teller\'s feather', 'vellmarch', 'town', ['talltales', 'yarns'], 'feather', ['#f2ead8', '#8a6a4a'], 'A heron quill worn in the hat of whoever told the tale of the night.'],
  ['vm_hook', 'A bargeman\'s brass hook', 'vellmarch', 'town', ['quay'], 'hook', ['#f2c55e', '#8a6a24'], 'The head of a barge-pole, polished by a lifetime of hands on the Grey.'],
  ['vm_pearl', 'A Grey river pearl', 'vellmarch', 'town', ['quay', 'yarns'], 'pearl', ['#f6f2ee', '#a8a4b4'], 'A small grey pearl from the mussel beds below the old bridge.'],
  ['vm_chip', 'A millstone chip', 'vellmarch', 'millbrook', ['mill'], 'shard', ['#c8c0b0', '#7a7266'], 'A flake of the old millstone, cut when Millbrook\'s wheel was first set turning.'],
  ['vm_signet', 'A disgraced lord\'s signet', 'vellmarch', 'millbrook', ['notables'], 'ring', ['#f2c55e', '#7a2a2a'], 'Pressed on the guild for a debt of honour by a lord on the run.'],
  ['vm_compass', 'A cartographer\'s spare compass', 'vellmarch', 'millbrook', ['notables'], 'compass', ['#d8a83a', '#3a5aa8'], 'Left behind in the parlour; its needle points a touch east of north.'],
  ['vm_badge', 'A bishop\'s pilgrim badge', 'vellmarch', 'millbrook', ['notables'], 'badge', ['#e0e4ec', '#6a3a8a'], 'A tin shell from the shrine roads, given by a bishop passing through.'],
  ['vm_dolly', 'Millbrook\'s corn dolly', 'vellmarch', 'village:millbrook', ['harvesthome'], 'dolly', ['#f2d27a', '#b83a3a'], 'The last sheaf of Millbrook\'s harvest, plaited and tied with a red ribbon.'],
  ['vm_ferrule', 'A coaching bell', 'vellmarch', 'millbrook', ['notables', 'mill'], 'bell', ['#d8a83a', '#6a4c14'], 'The Highmoor coach\'s old bell, swapped at the inn for a better one.'],
  // the Heartland: Highmoor, Saltmere, Thornby and Gullhaven
  ['hl_comb', 'A mermaid\'s comb', 'heartland', 'saltmere', ['nightmarket'], 'comb', ['#f2e8d8', '#5ab0a0'], 'Carved from a shell the size of a plate; the fishwife swears it was found in a net.'],
  ['hl_toggle', 'A narwhal-tooth toggle', 'heartland', 'saltmere', ['nightmarket', 'docks'], 'tooth', ['#f6f0e0', '#9a8e74'], 'A spiral of ivory from the far islands, worn smooth on a sailor\'s coat.'],
  ['hl_amber', 'A jar of ambergris', 'heartland', 'saltmere', ['nightmarket'], 'jar', ['#c8a46a', '#6a8aa8'], 'Grey, waxy and sweet-smelling; perfumers in Highmoor would pay well for it.'],
  ['hl_shark', 'A shark\'s-tooth necklace', 'heartland', 'saltmere', ['nightmarket', 'tattoo'], 'tooth', ['#f2f2ea', '#3a4a6a'], 'Seven teeth on a cord, from a shark caught off the mole.'],
  ['hl_ship', 'A ship in a bottle', 'heartland', 'saltmere', ['docks', 'boat'], 'bottle', ['#8acad8', '#8a643c'], 'A three-master under full sail, made through the neck by an old sailor.'],
  ['hl_tally', 'A smuggler\'s tally stick', 'heartland', 'saltmere', ['smugglers'], 'tally', ['#a87e50', '#46301a'], 'Notched for every cask landed on a moonless night; nobody will say whose.'],
  ['hl_favour', 'A tourney favour', 'heartland', 'highmoor', ['tourney', 'arena', 'duel'], 'favour', ['#d8483c', '#f2d266'], 'A silk sleeve thrown from the stands of Highmoor\'s arena.'],
  ['hl_pomander', 'A courtier\'s pomander', 'heartland', 'highmoor', ['noble', 'gardens', 'feast'], 'pomander', ['#f2c55e', '#9a6ae8'], 'A gilt ball of cloves and rose petals, against the smells of the city.'],
  ['hl_horn', 'A coaching horn', 'heartland', 'thornby', ['coaching'], 'horn', ['#d8a83a', '#6a4c14'], 'The guard\'s horn of the Kingsroad coach, blown at every inn.'],
  ['hl_float', 'A glass float', 'heartland', 'gullhaven', ['nets', 'fishing', 'docks'], 'pearl', ['#7cc0ec', '#2a5a8c'], 'Green glass in a net of tarred cord, washed up from a far-off fleet.'],
  ['hl_dolly_t', 'Thornby\'s corn dolly', 'heartland', 'village:thornby', ['harvesthome'], 'dolly', ['#f2d27a', '#3a6ab8'], 'Thornby\'s last sheaf, plaited as a horse for the coaching village.'],
  ['hl_dolly_g', 'Gullhaven\'s corn dolly', 'heartland', 'village:gullhaven', ['harvesthome'], 'dolly', ['#f2d27a', '#3a8a8a'], 'Gullhaven plaits its last sheaf as a fish, for the cove.'],
  // the Gloamfen: Reedmarsh and Fenwick
  ['gf_cord', 'A knotted cord', 'gloamfen', 'reedmarsh', ['weirs', 'boat'], 'cord', ['#c8ae78', '#5a4a2c'], 'The stilt-folk keep their records in knots; this one counts eels, they say.'],
  ['gf_purse', 'An eel-skin purse', 'gloamfen', 'reedmarsh', ['eelrun'], 'purse', ['#6a7a5a', '#2c3426'], 'Tough, black-green and waterproof: the Eel Run\'s best catch, made into a purse.'],
  ['gf_clapper', 'The drowned bell\'s pin', 'gloamfen', 'reedmarsh', ['eelrun', 'boat'], 'nail', ['#7a9a8a', '#3a4a42'], 'A green bronze pin from the bell tower under the marsh, brought up in a net.'],
  ['gf_ring', 'An old ring from the nets', 'gloamfen', 'reedmarsh', ['eelrun'], 'ring', ['#d8a83a', '#2e7a4e'], 'Gold, with a stone gone dark; whoever lost it lost it long ago.'],
  ['gf_bogoak', 'A bog-oak charm', 'gloamfen', 'reedmarsh', ['boat', 'weirs'], 'charm', ['#3a2a1e', '#a8805a'], 'Black oak from under the peat, carved into a heron for luck on the water.'],
  ['gf_fan', 'A heron-feather fan', 'gloamfen', 'reedmarsh', ['weirs', 'fishing'], 'feather', ['#c8ccd8', '#3a3644'], 'Grey feathers bound with reed, to keep the midges off on the boardwalks.'],
  ['gf_nail', 'A lead coffin nail', 'gloamfen', 'reedmarsh', ['eelrun'], 'nail', ['#9a94a0', '#3c3644'], 'From the sunken coffins of the stilt town\'s dead. The weir-keeper threw it back; the guild did not.'],
  ['gf_jar', 'A leech-gatherer\'s jar', 'gloamfen', 'fenwick', ['reedcut'], 'jar', ['#9ab88a', '#3a4a2a'], 'Stoppered with wax; mercifully empty.'],
  ['gf_whistle', 'A reed whistle', 'gloamfen', 'fenwick', ['reedcut'], 'whistle', ['#e2cc9a', '#846c42'], 'Cut on the fen\'s edge; it sounds like a bittern booming.'],
  ['gf_dolly', 'Fenwick\'s corn dolly', 'gloamfen', 'village:fenwick', ['harvesthome'], 'dolly', ['#f2d27a', '#2e7a4e'], 'Fenwick plaits its last sheaf as an eel, coiled.'],
  // the Cinder Reach: Cinderhold and Ashby
  ['cr_coin', 'A Slag King\'s coin', 'cinder', 'cinderhold', ['mine', 'slaghills'], 'coin', ['#a8a8b0', '#4a3a2a'], 'Iron, crowned on one face, fused with slag on the other: money of the kings under the ash.'],
  ['cr_opal', 'A fire-opal shard', 'cinder', 'cinderhold', ['mine', 'jeweller'], 'shard', ['#ff9a3a', '#c43a34'], 'Too flawed to cut, too bright to throw away.'],
  ['cr_mark', 'A forgemaster\'s touchmark', 'cinder', 'cinderhold', ['masterwork'], 'token', ['#5c606c', '#f2d266'], 'The steel punch a master strikes into the finest work of the great forge.'],
  ['cr_cage', 'A miner\'s canary cage', 'cinder', 'cinderhold', ['mine'], 'cage', ['#d8a83a', '#f2d266'], 'Brass, the size of a fist; its bird lived a long life and died in its sleep.'],
  ['cr_ember', 'An ember charm', 'cinder', 'cinderhold', ['masterwork', 'slaghills'], 'charm', ['#e8602a', '#3a2a1e'], 'A coal sealed in glass that never quite goes out.'],
  ['cr_geode', 'Half a geode', 'cinder', 'cinderhold', ['mine', 'slaghills'], 'geode', ['#9c78c8', '#625d57'], 'Plain grey outside, a cave of violet crystals within.'],
  ['cr_drop', 'A cooled drop of iron', 'cinder', 'cinderhold', ['masterwork', 'slaghills'], 'pearl', ['#7c808c', '#2a2c34'], 'A tear of iron that fell from the pour and set as it rolled.'],
  ['cr_stone', 'An assayer\'s touchstone', 'cinder', 'cinderhold', ['jeweller'], 'stone', ['#3a3644', '#d8a83a'], 'Black stone streaked with the gold of a thousand tests.'],
  ['cr_token', 'A charcoal burner\'s token', 'cinder', 'ashby', ['charcoal'], 'coin', ['#625d57', '#e8602a'], 'A wooden token good for a sack of charcoal at any burner\'s camp.'],
  ['cr_dolly', 'Ashby\'s corn dolly', 'cinder', 'village:ashby', ['harvesthome'], 'dolly', ['#d8b860', '#625d57'], 'Ashby\'s thin harvest, plaited as a little hearth.'],
  // the Frostspine: Hrimgard and Coldwater
  ['fs_rubbing', 'A runestone rubbing', 'frostspine', 'hrimgard', ['longhouse'], 'rune', ['#e8e2d0', '#3a3644'], 'Charcoal on linen from the old stone by the longhouse door.'],
  ['fs_horn', 'A skald\'s drinking horn', 'frostspine', 'hrimgard', ['longhouse', 'feast'], 'horn', ['#e8dcc0', '#6a4c24'], 'Rimmed in silver; the skald gave it to the guild after the saga of its last clear.'],
  ['fs_tine', 'A frost elk\'s antler tine', 'frostspine', 'hrimgard', ['hunt', 'furs'], 'tooth', ['#f2ead8', '#8a7a64'], 'The tip of a tine as long as a forearm, from the beast of the Frostspine.'],
  ['fs_wolf', 'A white wolf\'s tooth', 'frostspine', 'hrimgard', ['hunt', 'furs'], 'tooth', ['#ffffff', '#8e9cb4'], 'From the wolves of the pass, which are white all year round.'],
  ['fs_piece', 'A walrus-ivory gamepiece', 'frostspine', 'hrimgard', ['longhouse', 'furs'], 'piece', ['#f2ead8', '#a87e50'], 'A seated king with a sword across his knees, from a board long lost.'],
  ['fs_ring', 'A jarl\'s arm-ring', 'frostspine', 'hrimgard', ['feast'], 'ring', ['#e0e4ec', '#5c606c'], 'Twisted silver, given at the jarl\'s table to guests worth the giving.'],
  ['fs_bell', 'A pass-rider\'s bell', 'frostspine', 'coldwater', ['passwatch'], 'bell', ['#c0c6d2', '#484c58'], 'Rung by the riders who bring travellers down off the pass in a storm.'],
  ['fs_goggle', 'Snow goggles of bone', 'frostspine', 'coldwater', ['passwatch', 'hunt'], 'goggle', ['#f2ead8', '#3a3644'], 'Two slits in carved bone against the glare of the snowfields.'],
  ['fs_dolly', 'Coldwater\'s corn dolly', 'frostspine', 'village:coldwater', ['harvesthome'], 'dolly', ['#e8d27a', '#5e8ccc'], 'Coldwater\'s oats, plaited as a star for the long nights.'],
  ['fs_skate', 'A bone skate', 'frostspine', 'coldwater', ['hunt', 'passwatch'], 'skate', ['#f2ead8', '#6a5040'], 'A horse\'s shin-bone, ground flat, for crossing the frozen lake.'],
  // the wanderers: fairs and camps
  ['wd_card', 'A fortune-teller\'s card', 'wanderers', 'fair', ['fortune'], 'card', ['#f2e8d0', '#6a3a8a'], 'The Tower, painted by hand; she said it was the guild\'s card, and smiled.'],
  ['wd_ball', 'A cracked crystal ball', 'wanderers', 'fair', ['fortune'], 'pearl', ['#d8e8ff', '#9a8ac8'], 'It shows nothing now but the room upside down, which may be the point.'],
  ['wd_chart', 'A palmist\'s chart', 'wanderers', 'fair', ['fortune'], 'card', ['#f2e2b8', '#8a4a3a'], 'A hand with every line named in red ink: the heart, the head, the road.'],
  ['wd_torch', 'A fire-eater\'s torch stub', 'wanderers', 'fair', ['play', 'song'], 'torch', ['#8a643c', '#ffa030'], 'Charred, and still smelling of lamp oil.'],
  ['wd_ribbon', 'A tumbler\'s ribbon', 'wanderers', 'fair', ['play', 'song', 'wager'], 'favour', ['#3a8a5a', '#f2d266'], 'Green and gold, from the acrobats who threw them to the crowd.'],
  ['wd_buckle', 'A prize-ring belt buckle', 'wanderers', 'fair', ['arena', 'duel', 'wager', 'prizering'], 'coin', ['#d8a83a', '#7a2a2a'], 'Won off the fair\'s strongman, who wanted it back.'],
  ['wd_bell', 'A dancing bear\'s bell', 'wanderers', 'fair', ['play', 'song', 'fortune'], 'bell', ['#d8a83a', '#6a3a2a'], 'A brass bell on a frayed collar; the bear has a bigger one now.'],
  ['wd_poster', 'A circus bill', 'wanderers', 'fair', ['play', 'song'], 'card', ['#f2d266', '#d8483c'], 'THE GREATEST SHOW IN FIVE REGIONS, it says, in letters a hand high.']];
// the beasts' set (CG1, the collections design signed off 17 Nov): one from each kind of great beast, taken on the
// battlefield where the guild brought it down with the Company in the fight (sim/beasts.js beastShare); never found in a
// town (where 'beast' fits no place), never bought or stolen
C.push(
  ['bc_thornback', 'A Thornback quill', 'beasts', 'beast', ['beast:thornback'], 'quill', ['#e8dcc0', '#5a4632'], 'One of the quills off its back, as long as a forearm, banded brown and bone and still needle-sharp.'],
  ['bc_greymaw', 'Greymaw\'s broken claw', 'beasts', 'beast', ['beast:greymaw'], 'claw', ['#d8d4cc', '#5a606e'], 'A dewclaw the size of a hook, snapped off in the fight; it smells of ash and frost.'],
  ['bc_mirecoil', 'A Mirecoil scale', 'beasts', 'beast', ['beast:mirecoil'], 'scale', ['#3a5a3c', '#a8d860'], 'A scale like a green-black shield, ridged down the middle; it gleams wet even when it is dry.'],
  ['bc_rimehorn', 'A rimed tusk-tip', 'beasts', 'beast', ['beast:rimehorn'], 'tusktip', ['#eef4f8', '#7aa8c8'], 'The broken tip of the Rimehorn\'s tusk, rimed white; frost forms on it on a summer\'s day.'],
  ['bc_gryphon', 'A Fell Gryphon\'s pinion', 'beasts', 'beast', ['beast:gryphon'], 'pinion', ['#d8a840', '#5a3a1a'], 'A flight feather as long as a spear, barred gold and brown, that hums in a draught.'],
  ['bc_wealdfather', 'A leafing tine of the Wealdfather', 'beasts', 'beast', ['beast:wealdfather'], 'tine', ['#8a6a44', '#7ac850'], 'A tine of its antler-crown, bark and bone together, that puts out a new leaf each spring.'],
  ['bc_behemoth', 'A cinder from the Behemoth\'s hide', 'beasts', 'beast', ['beast:behemoth'], 'cinder', ['#4a3a36', '#ff8a3a'], 'A crust of its ash-hide the size of a fist, the fire still glowing in its cracks.'],
  ['bc_dragon', 'A scale of Ashgrave the Old Flame', 'beasts', 'beast', ['beast:dragon'], 'dscale', ['#6a1a1a', '#ffb040'], 'A red-black scale with an ember\'s edge, warm to hold however long it is kept.'],
  ['bc_phoenix', 'A phoenix\'s smouldering feather', 'beasts', 'beast', ['beast:phoenix'], 'flamefeather', ['#ffd070', '#d8402a'], 'A flight feather red at the root and gold at the tip, its edge still glowing; it never quite burns out.'],
  ['bc_flame', 'A coal of the Undying Flame', 'beasts', 'beast', ['beast:flame'], 'coal', ['#5a2a1a', '#ffd060'], 'A coal the size of a plum, gold-hearted, that warms the hand through a glove and never goes grey.'],
  ['bc_hornfather', 'A ring-cut of the Hornfather\'s horn', 'beasts', 'beast', ['beast:hornfather'], 'hornring', ['#d8c8a0', '#8a7050'], 'A slice from the curl of its horn, every year of its long life in a ring; it smells of cold stone.'],
  ['bc_oldtusk', 'A chip of Old Tusk\'s ivory', 'beasts', 'beast', ['beast:oldtusk'], 'ivorybit', ['#f2e6c8', '#9a8058'], 'Yellowed ivory with an old spearhead\'s notch cut in it, long before the Company\'s time.'],
  ['bc_thunderelk', 'A sparking tine of the Thunder Elk', 'beasts', 'beast', ['beast:thunderelk'], 'sparkhorn', ['#cbb48c', '#a8d8ff'], 'The forked tip of an antler that crackles in dry weather and makes the hair on your arm stand up.'],
  ['bc_drake', 'A Gallows Drake\'s talon', 'beasts', 'beast', ['beast:drake'], 'talon', ['#b8b0a0', '#4a4a3a'], 'A hooked grey talon as long as a finger, ash still in its grooves; it smells of the gibbet.'],
  ['bc_bruin', 'The broken arrow from Old Bruin\'s hump', 'beasts', 'beast', ['beast:bruin'], 'arrowhd', ['#8a6a44', '#c8c4b8'], 'The arrow she carried for years, its shaft snapped and its head rusted; whoever loosed it never came back for it.'],
  ['bc_ironshell', 'A scute of the Ironshell', 'beasts', 'beast', ['beast:ironshell'], 'scute', ['#6a6a4a', '#a8c060'], 'One keeled plate off its shell, weed still dried in the seam, heavy as a cobblestone.'],
  ['bc_loom', 'A skein of Mother Loom\'s silk', 'beasts', 'beast', ['beast:loom'], 'silk', ['#ece6d6', '#8a3a2a'], 'A hank of her web wound on a stick, stronger than rope and cold to the touch.'],
  ['bc_skerry', 'A spine from the Skerry Serpent\'s fin', 'beasts', 'beast', ['beast:skerry'], 'finspine', ['#6e9e8c', '#2c403a'], 'A sea-green spine as long as an arm, torn webbing still on it; it always feels wet.']);      /* (the north's elders, R8) */      /* (the phoenix's two, iq-m5-337e) */
// the Hollow Rifts' set (CG2, the collections design signed off 17 Nov): things that came through a tear in the world, found
// in a Rift's last hall when the Company closes it (sim/rifts.js riftSettle), one at a time; never in a town (where 'rift'
// fits no place), never bought or stolen
C.push(
  ['rc_upstone', 'A stone that falls upward', 'rifts', 'rift', ['rift'], 'upstone', ['#6a6280', '#c8a8ff'], 'A grey river pebble that drifts slowly up when it is let go, and has to be kept under a cup.'],
  ['rc_compass', 'A compass that points inward', 'rifts', 'rift', ['rift'], 'riftcompass', ['#a88a5a', '#8a64c8'], 'Its needle swings to whoever holds it, wherever they stand; the archivist has stopped asking why.'],
  ['rc_coin', 'A coin of no realm', 'rifts', 'rift', ['rift'], 'holedcoin', ['#b8b0a0', '#5a4a8a'], 'Silver, pierced through the middle, struck with a king\'s head no herald of Vellmarch can name.'],
  ['rc_candle', 'A candle with a black flame', 'rifts', 'rift', ['rift'], 'blackcandle', ['#e8e0cc', '#2a1e40'], 'Lit, it gives no light, only a cold black flame that leans towards the nearest door.'],
  ['rc_key', 'A key with no lock', 'rifts', 'rift', ['rift'], 'oddkey', ['#7a8090', '#c8a8ff'], 'Iron, its teeth cut the wrong way round; it fits no lock in the hall, and every lock in the Rift.'],
  ['rc_mirror', 'A mirror that shows yesterday', 'rifts', 'rift', ['rift'], 'handmirror', ['#b0885a', '#9ab8e8'], 'A hand-mirror whose glass shows the room as it was the day before, a day late and a little sad.'],
  ['rc_feather', 'A feather of no bird', 'rifts', 'rift', ['rift'], 'twistfeather', ['#4a4060', '#d8c8ff'], 'Long and dark and curled in a spiral, from a bird nobody in the realm has ever seen fly.'],
  ['rc_hourglass', 'An hourglass that runs up', 'rifts', 'rift', ['rift'], 'hourglass', ['#8a6a44', '#e8c870'], 'Its sand pours upward through the neck, and takes exactly as long to do it as a night in the Rift felt.']);
// the keepsakes of the local legends that turn out true (iq-m5-043, sim/legends.js): the legends' own shelf, open-ended
C.push(...KEEPSAKES);
// the second batch's prizes and keepsakes (iq-m5-047, sim/pastimes.js): a shelf of their own, and a pilgrim's badge of
// each lasting village's saint, given at its wake
C.push(...PRIZES);
// the keepsakes of the sights by the roads (iq-m5-309, sim/sights.js): a shelf of their own, each found now and then when
// the Company stops at its sight (never by a place's activity, never bought)
C.push(
  ['sg_maidspebble', 'A pebble from the Nine Maids', 'sights', 'highmoor', ['sight'], 'stone', ['#e8e4dc', '#7a7484'], 'A white quartz pebble from the middle of the Ring of the Nine Maids, where nothing grows.'],
  ['sg_ashlowhead', 'An arrowhead from Ashlow', 'sights', 'highmoor', ['sight'], 'nail', ['#8a6a4a', '#4a3a30'], 'A rusted bodkin arrowhead turned up by the plough on Ashlow field, from the day the old kings broke the northern host.'],
  ['sg_hermitcord', 'The hermit\'s knotted cord', 'sights', 'thornby', ['sight'], 'cord', ['#c8a46e', '#5a3a20'], 'A cord the hermit of Kell Wood knots a blessing into for travellers, one knot for each mile of the road.'],
  ['sg_horsechalk', 'Chalk from the White Horse', 'sights', 'ashcombe', ['sight'], 'shard', ['#f2f0e8', '#8aa86a'], 'A lump of white chalk cut from the White Horse on the Down at its scouring, with the turf still on one side.'],
  // SF2 to SF4 (iq-m5-309)
  ['sg_lampglass', 'A pane of the lighthouse\'s lamp', 'sights', 'gullhaven', ['sight'], 'shard', ['#e8d890', '#5a7a8a'], 'A thick curved pane of yellow glass from Gullhaven Lighthouse\'s old lantern, cracked when the new lens went in.'],
  ['sg_blacknail', 'A nail from the black wreck', 'sights', 'saltmere', ['sight'], 'nail', ['#2e2e2e', '#9a6a3a'], 'A square iron nail out of the wreck on the black sands north of Saltmere, rusted to the colour of the sand it lay in.'],
  ['sg_beaconcoal', 'A coal from the old beacon', 'sights', 'millbrook', ['sight'], 'stone', ['#3a3434', '#c8622a'], 'A lump of charred oak from the hearth on the Old Beacon Hill, where the march once lit its warning fires.'],
  ['sg_towerglass', 'A shard of the drowned window', 'sights', 'reedmarsh', ['sight'], 'shard', ['#5a8ab0', '#c8a040'], 'A shard of blue and gold window glass washed out of the drowned church tower in the fen, its saint\'s eye still painted on it.'],
  ['sg_forceslate', 'A slate from behind Eyre Force', 'sights', 'slatebridge', ['sight'], 'shard', ['#4a5866', '#a8bcc6'], 'A leaf of blue slate the water has been polishing since before there was a road, thin enough to ring.'],
  ['sg_baleencomb', 'A whalebone comb', 'sights', 'whalesend', ['sight'], 'comb', ['#2c3438', '#8a8f86'], 'A comb cut long ago from a whale\'s jaw-plate, black and springy, with two teeth gone and a name scratched out along the back. It came out of the sand on the Whale Strand.'],
  ['sg_poolrim', 'A frill of white pool stone', 'sights', 'merefrost', ['sight'], 'stone', ['#c8ccc8', '#f4f2ea'], 'A piece of the rim of a basin at the Whitecrown Pools, as thin as a biscuit and laid down one skin at a time by hot water.'],
  ['sg_oakletter', 'A letter nobody came for', 'sights', 'woodwards', ['sight'], 'rune', ['#8a7048', '#ecdcae'], 'It has been on the shelf in the Stair Oak so long that the paper has gone soft as cloth. Nobody has opened it. Nobody is going to.'],
  ['sg_glasstear', 'A tear of star-glass', 'sights', 'mattock', ['sight'], 'pearl', ['#1a2030', '#a8ccd8'], 'One black drop off the rim of the Ringing Bowl, brown where the light comes through it. Flick it and it gives the same note as all the rest.'],
  ['sg_harnessbell', 'A bell out of the ice', 'sights', 'houndsgarth', ['sight'], 'bell', ['#8a6a34', '#e6c878'], 'A bronze bell as big as a fist, off a harness made for something very large. The ice kept it so well that it rang the first time it was warm.'],
  ['sg_slagbead', 'A bead from the Slag Giant', 'sights', 'ashby', ['sight'], 'pearl', ['#4a5a6a', '#9ab0c0'], 'A bead of glassy blue slag broken off the Slag Giant by the Cinderhold road, smooth as a sea pebble.'],
  ['sg_manorkey', 'A key from Wyke Hall', 'sights', 'thornby', ['sight'], 'coin', ['#8a7a5a', '#4a3a2a'], 'A heavy iron key with a crest worn smooth, found under the fallen hearth of the burnt manor by the Thornby road.'],
  ['sg_cavecoin', 'A coin from Gull Hole', 'sights', 'gullhaven', ['sight'], 'coin', ['#c8a040', '#5a7a8a'], 'A green-crusted coin of no king anyone remembers, washed into the sea cave below the lighthouse road.'],
  ['sg_chapelglass', 'A pane from St Brede\'s', 'sights', 'varrowmill', ['sight'], 'shard', ['#a04a4a', '#c8b060'], 'A diamond of red glass from the fallen chapel on the Brede road, a saint\'s halo still in its lead.']);
for (const P of PLACES.filter(q => q.kind === 'village' && !q.dyn)) C.push([`pz_badge_${P.id}`, `${P.name}'s wake badge`, 'prizes', `village:${P.id}`, ['wake'], 'badge', ['#e0e4ec', ['#3a6ab8', '#b83a3a', '#2e7a4e', '#6a3a8a', '#c8962e', '#3a8a8a'][P.id.length % 6]],
  `A pilgrim's badge of ${saintOf(P)}, ${P.name}'s own saint, given at its wake to those who walked in the procession.`]);
// the keys of the old seat's doors (Dec 2026, sim/highdungeons.js): each brought out by the Company the first time it wins
// through the sealed place it belongs to, near the hall (doorKey, from sim/guild.js settleSite); a shelf, never a set
export const DOOR_KEYS = {cistern: 'ok_lidkey', coldarmoury: 'ok_forgekey', graincut: 'ok_bargepin', eighthlamp: 'ok_lampkey', hedgeking: 'ok_leafkey', undercroft: 'ok_stonekey', firstmound: 'ok_guildkey', winterdoor: 'ok_twinkey', lowtower: 'ok_stairkey'};
C.push(
  ['ok_lidkey', 'The key to the cistern lid', 'doors', '*', [], 'wardkey', ['#6f8a7c', '#3f5f5c'], 'Bronze gone green, as long as a forearm, with the seat\'s mark filed off the bow so nobody would ask what it opened.'],
  ['ok_forgekey', 'The last smith\'s key', 'doors', '*', [], 'cogkey', ['#4e4644', '#e0662e'], 'Black iron, still warm a week after it was carried out. The smith wore it round his neck, and there is a burn in the cord to match.'],
  ['ok_bargepin', 'The Grain Fleet\'s mooring pin', 'doors', '*', [], 'pinkey', ['#a8885a', '#5a4632'], 'A locking pin of horn and brass from the chain that held nine barges. The chain was locked on the land side.'],
  ['ok_lampkey', 'The eighth lamp\'s key', 'doors', '*', [], 'lampkey', ['#d8b45a', '#f6e6a0'], 'A little gilt key for trimming a chapel lamp. Seven were made and seven are written down. This is the other one.'],
  ['ok_leafkey', 'The tenant\'s silver key', 'doors', '*', [], 'leafkey', ['#c8d4dc', '#6a9a5a'], 'Silver, and it grows: there is a bud on the bow now that was not there when the Company brought it home.'],
  ['ok_stonekey', 'A key cut from the hill', 'doors', '*', [], 'stonekey', ['#8e8778', '#5b554b'], 'One piece of grey stone, worn by hands with too few fingers. It fits the quarry\'s door and no lock anyone has made since.'],
  ['ok_guildkey', 'The first guild\'s gate key', 'doors', '*', [], 'crownkey', ['#9a7a3e', '#8a2a2a'], 'A gate key with a guild\'s badge on it, scratched out. It turns in the hall\'s own gate, if anybody cares to try.'],
  ['ok_twinkey', 'The two keys of the Winter Door', 'doors', '*', [], 'twinkeys', ['#a8bcd4', '#5a3a34'], 'Two keys on one ring, the same to the last notch: one was in the lock outside, and one was in a hand.'],
  ['ok_stairkey', 'The key of the lowest floor', 'doors', '*', [], 'stairkey', ['#6e6a84', '#e0b45c'], 'It opens the bottom door of the Downward Tower, and there is a blank beside it on the ring for the floor below.']);
C.push(...NORTH_CURIOS, ...NORTH_PRIZES);
export const CURIOS = Object.fromEntries(C.map(([id, name, set, where, src, shape, cols, what]) => [id, {id, name, set, where, src, shape, cols, what}]));
/* the sets: one for each region, and the wanderers'; a full set's boon, small and capped */
export const SETS = {
  vellmarch: {name: 'The Vellmarch set', region: 'vellmarch', boon: {gold: .02, standing: .02}},
  heartland: {name: 'The Heartland set', region: 'heartland', boon: {gold: .02, standing: .02}},
  gloamfen: {name: 'The Gloamfen set', region: 'gloamfen', boon: {gold: .02, standing: .02}},
  cinder: {name: 'The Cinder Reach set', region: 'cinder', boon: {gold: .02, standing: .02}},
  frostspine: {name: 'The Frostspine set', region: 'frostspine', boon: {gold: .02, standing: .02}},
  wanderers: {name: 'The wanderers\' set', region: null, boon: {gold: .01, standing: 0}},
  beasts: {name: 'The great beasts\' set', region: null, boon: {gold: .01, standing: 0}, beasts: true},      // (CG1: one from each kind, on its battlefield)
  rifts: {name: 'The Hollow Rifts\' set', region: null, boon: {gold: .01, standing: 0}, rifts: true},      // (CG2: found in the Rifts' last halls, one at a time)
  // the legends' keepsakes: a shelf, never a set to complete (how many legends there are stays unknown)
  legends: {name: 'Keepsakes of the legends', region: null, boon: {gold: 0, standing: 0}, open: true, blurb: 'Keepsakes of the local legends that turned out true.'},
  // the second batch's prizes (iq-m5-047): a shelf, never a set to complete
  prizes: {name: 'Prizes of the places', region: null, boon: {gold: 0, standing: 0}, open: true, blurb: 'Prizes and keepsakes the places gave the Company: won, saved, earned or given.'},
  // the sights' keepsakes (iq-m5-309): a shelf, never a set to complete
  sights: {name: 'Keepsakes of the sights', region: null, boon: {gold: 0, standing: 0}, open: true, blurb: 'Keepsakes the Company found where it stopped by the roads to look round.'},
  // the old seat's keys: a shelf, and how many doors were locked is never said
  doors: {name: 'Keys of the old seat', region: null, boon: {gold: 0, standing: 0}, open: true, blurb: 'Keys to the places the old seat locked and struck off its own map.'},
  ...NORTH_CURIO_SETS};
export const BOON_CAP = .05;
export const setOf = k => Object.values(CURIOS).filter(c => c.set === k);
const REGION_NAME = k => (REGIONS[k] || {name: 'the realm'}).name;
/* the beasts' set: a kind's curio, and taken on its battlefield (sim/beasts.js beastShare, only with the Company in the fight) */
export const beastCurio = kind => CURIOS['bc_' + kind] || null;
/* the Rifts' set (CG2): a Rift closed by the Company now and then leaves one in its last hall, never one already held, never
   two at once; r the Rift's own stream (sim/rifts.js riftSettle) */
export const RIFT_CURIO = {p: .5};
export function riftCurio(g, r){ const L = setOf('rifts').filter(c => !owned(g, c.id)); if (!L.length || !(r() < RIFT_CURIO.p)) return null; return L[Math.floor(r()*L.length)]; }
export const boonText = k => { const S = SETS[k]; return S.region ? `+${Math.round(S.boon.gold*100)}% gold from contracts in ${REGION_NAME(S.region).replace(/^The /, 'the ')} and its towns warming +${Math.round(S.boon.standing*100)}% quicker` : `+${Math.round(S.boon.gold*100)}% gold from every contract`; };

/* ------------------------------------------------------------------ the guild's records */
/* the cabinet's shelves: g.cabinet, the curios the pack has brought home (sim/pack.js unpackHall); the sets made whole
   are kept in g.cabinetSets so each is told once */
export const shelf = g => (Array.isArray(g.cabinet) ? g.cabinet : []).filter(q => q && q.kind === 'curio');
export const carried = g => ((g.company && g.company.pack && g.company.pack.items) || []).filter(q => q && q.kind === 'curio');
export const owned = (g, id) => shelf(g).some(q => q.id === id) || carried(g).some(q => q.id === id);
/* does a curio belong to a place: its own place, a village's own, a fair, or anywhere in its set's region */
function fits(c, P){ if (!P) return false; if (c.where === '*') return P.region === c.set; if (c.where === 'fair') return P.kind === 'fair'; if (c.where.startsWith('village:')) return P.id === c.where.slice(8); return P.id === c.where; }
/* the curios still to be found here by an activity */
export const findable = (g, placeId, act) => { const P = placeById(placeId); return Object.values(CURIOS).filter(c => !SETS[c.set].open && fits(c, P) && (!act || c.src.includes(act)) && !owned(g, c.id)); };      // (the open shelves' keepsakes and prizes are given, never found by chance)
/* a find: into the Company's pack (sim/pack.js), with where it came from; returns the curio or null. r: the life
   engine's stream (the only dice here) */
export function findCurio(g, placeId, act, r, hero, how){
  const L = findable(g, placeId, act); if (!L.length) return null; const c = L[Math.floor(r()*L.length)], P = placeById(placeId), from = how || `Found in ${P.name}`;
  const entry = {kind: 'curio', id: c.id, name: c.name, from, day: dayNo(g), hero: hero || null, place: placeId};
  commCurio(g);      // a commission for a curio found (sim/commissions.js)
  if (companyAway(g)) packGear(g, entry, 'found', from); else (g.cabinet || (g.cabinet = [])).push(Object.assign(entry, {home: g.clock || 0}));
  return c;
}
/* a particular curio found (a true legend's keepsake): into the Company's pack, or the cabinet at the hall; null if owned */
export function findCurioId(g, id, placeId, hero, how){
  const c = CURIOS[id]; if (!c || owned(g, id)) return null; const P = placeById(placeId), from = how || `Found in ${P ? P.name : 'the realm'}`;
  const entry = {kind: 'curio', id: c.id, name: c.name, from, day: dayNo(g), hero: hero || null, place: placeId};
  if (companyAway(g)) packGear(g, entry, 'found', from); else (g.cabinet || (g.cabinet = [])).push(Object.assign(entry, {home: g.clock || 0}));
  return c;
}
/* a sealed door's key, brought out when the Company wins through it, once */
export const doorKey = (g, siteId, hero, name) => DOOR_KEYS[siteId] ? findCurioId(g, DOOR_KEYS[siteId], siteId, hero, `Brought out of ${name}`) : null;
/* the sets made whole since last asked (the life engine tells each once): [set key] */
export function newSets(g){ const S = g.cabinetSets || (g.cabinetSets = []), out = [];
  for (const k of Object.keys(SETS)) if (!SETS[k].open && !S.includes(k) && setOf(k).every(c => shelf(g).some(q => q.id === c.id))){ S.push(k); out.push(k); }
  return out; }
/* the boon of the full sets in a region: {gold (its contracts), standing (its towns warming)}, each capped. No renown:
   the collections' guardrail (8A, the user's answer of 11 Nov) says no book gives renown, so the regional sets' old
   renown share (iq-m5-042) became their towns warming quicker */
export function curioBoon(g, region){ const S = g.cabinetSets; if (!S || !S.length) return {gold: 0, standing: 0}; let gold = 0, standing = 0;
  for (const k of S){ const T = SETS[k]; if (!T) continue; if (T.region && T.region !== region) continue; gold += T.boon.gold; standing += T.boon.standing || 0; }
  return {gold: Math.min(BOON_CAP, gold), standing: Math.min(BOON_CAP, standing)}; }
/* the region a dungeon site lies in (the nearest region's heart, by its reach) */
/* a northern dungeon belongs to the region of the village it stands by, where that is a lasting place (G21: the
   Lightswatch's three stand nearer the Hoarfast's heart but are the Rimefields'); otherwise the nearest region's heart */
let NORTH_NODE = null;
export function siteRegion(s){ if (s && s.north){ if (!NORTH_NODE) NORTH_NODE = Object.fromEntries(NORTH_PLACES.map(p => [p.node, p.region])); const r = NORTH_NODE[s.node]; if (r) return r; }
  let best = 'vellmarch', bd = 1e9; for (const [k, R] of regionsAt(s.x, s.y)){ const d = Math.hypot(s.x - R.at[0], s.y - R.at[1])/R.reach; if (d < bd){ bd = d; best = k; } } return best; }
/* how a set stands: found (on the shelf), carried (in the pack), of n */
export function setState(g, k){ const L = setOf(k), sh = shelf(g), ca = carried(g);
  return {n: L.length, found: L.filter(c => sh.some(s => s.id === c.id)).length, carried: L.filter(c => ca.some(s => s.id === c.id)).length, whole: (g.cabinetSets || []).includes(k)}; }
