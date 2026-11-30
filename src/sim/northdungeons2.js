/* The north's further dungeons (M6.10b; the user, 30 Nov: "is 58 dungeons enough? ... maybe add more and then something
   special too", and "even more unique ones that the south does not have"). Fifty-two more, so no stretch of the north is
   bare and the late grades the north is for are well stocked: fourteen at Grade IV along its southern edge, ten at V,
   six at VI, seven at VII, twelve at VIII, two at IX and one at X; among them the three specials (the Wound in the
   Shatter, the Tide Halls, the Aurora Vault: sim/northspecial.js) and the twelve uniques, each with a mechanic the south has
   none of (sim/northunique.js). Appended after the design's fifty-eight (sim/northdungeons.js), so every older site keeps
   its place in the list. Rows and settings as there; NORTH_OFF2 by tools/northspots368.mjs. */
const N = (set, master, fams, o) => Object.assign({set, master, fams, north: true}, o || {});

export const NORTH_ROWS2 = [
  // Grade IV: the north's southern edge, from rank C
  ['drovershole', 'The Drovers\' Hole', 4, 34, 'v_kingsneck', 'peaks', 'A sheep-cave under the Kingsneck where a whole drove was lost to the snow one winter. The drovers say the flock still moves in the dark.'],
  ['tollcairn', 'The Old Toll Cairn', 4, 35, 'r_kneck1', 'peaks', 'The tollhouse of a road nobody uses now, sunk in its own rubble. Its cellar went deeper than any tollkeeper needed.'],
  ['bellfounders', 'The Bellfounders\' Pit', 4, 36, 'v_bellherm', 'peaks', 'Where the Hermitage cast its great bell, a casting pit gone cold and a crack in its floor that rings when anything walks below.'],
  ['slatehollow', 'Slate Hollow', 4, 33, 'v_slatebridge', 'peaks', 'A quarry gallery under the gorge, its roof held up by slate left standing. The quarrymen left when the pillars began to hum.'],
  ['hornwind', 'The Hornwind Caves', 4, 37, 'v_hornhaugh', 'peaks', 'Caves on the drift slope above Hornhaugh where the wind blows like a horn. The herders count their beasts twice after a storm.'],
  ['kettlesump', 'The Kettle Sump', 4, 34, 'c_kettlewick', 'peaks', 'The old drain under the hot springs, warm and dripping, where the bath-keepers throw what they would rather not find again.'],
  ['amberbank', 'The Amber Bank', 4, 35, 'p_ambermouth', 'wood', 'A cut bank of the river where amber-diggers tunnelled for the big lumps and broke into a nest of something under the roots.'],
  ['beehollow', 'The Old Bee Hollow', 4, 33, 'v_honeyhallow', 'wood', 'A hollow oak the honey hunters abandoned when the swarm in it grew to the size of a cart and the oak began to rot from inside.'],
  ['hedgebarrow', 'The Hedge Barrow', 4, 36, 'v_greyhedge', 'wood', 'A barrow half swallowed by the grey hedge, its stones split by roots. The hedge-layers will not cut there.'],
  ['glassmerepit', 'The Glassmere Pit', 4, 37, 'v_glassmere', 'ash', 'A diggers\' claim that went too deep under the glass lake and opened into a pocket of red grit that moves when nobody looks.'],
  ['mattockcellar', 'Mattock\'s Cellar', 4, 34, 'v_mattock', 'ash', 'The cellar under the inn at Mattock\'s Rest, older than the inn, older than the town. The landlord keeps the door chained.'],
  ['skerrycave', 'The Skerry Smugglers\' Cave', 4, 35, 'p_skerryholm', 'hills', 'A smugglers\' cave in the skerries, used till the seals came and stayed and the smugglers stopped coming back.'],
  ['sealrocks', 'The Seal Rocks', 4, 33, 'v_selsound', 'hills', 'Tide caves under the seal rocks, full of the barking of the colony and of something underneath it that does not bark.'],
  ['houndkennel', 'The Old Kennels', 4, 38, 'v_houndsgarth', 'peaks', 'The kennels Houndsgarth built for its sled dogs before the wolves came for them, long empty, now not.'],
  // Grade V
  ['steamhollow', 'The Steam Hollow', 5, 48, 'v_leafhame', 'wood', 'A hollow of hot springs under the weald, steam so thick a hand held out is lost; the warm pools a rest, the cold ones home to the Gaunt.'],
  ['wolfgate', 'The Wolfskin Gate', 5, 46, 'v_wolfskin', 'peaks', 'A cleft gate the trappers walled up after a bad winter. The wall is broken from inside.'],
  ['merefrostcellars', 'The Mere Cellars', 5, 47, 'v_merefrost', 'peaks', 'Ice cellars dug into the frozen mere\'s bank to keep the fishers\' catch, where the catch is long gone and something else keeps.'],
  ['hearthwainrest', 'The Herders\' Grave-Ring', 5, 49, 'g_hw2', 'peaks', 'Where the herders bury their dead on the way between grounds: a ring of cairns and the passage the oldest of them hides.'],
  ['steinvault', 'The Stone Counters\' Vault', 5, 51, 'v_steinholt', 'peaks', 'The vault under Steinholt where the rune stones were cut, its chips sharp as knives and the mason\'s marks still glowing.'],
  ['eyreledges', 'The Lower Ledges', 5, 45, 'v_eyrecombe', 'peaks', 'The ledges below the eagle cliff, nests and bones and a way into the rock the eagle-keepers never found the end of.'],
  ['driftwrack', 'The Driftwrack', 5, 50, 'g_dh2', 'wood', 'A raft-town\'s wreck jammed in the river\'s bend, its houses half under water and its cellars full of the weald\'s beetles.'],
  ['woodwardsden', 'The Woodwards\' Den', 5, 52, 'v_woodwards', 'wood', 'An old woodward\'s post sunk in the moss, its watch-tower fallen and its cellar a den under the roots.'],
  ['starwatchpit', 'The Watchers\' Pit', 5, 47, 'v_starwatch', 'ash', 'A pit the star-readers dug to see the stars by day, glassed at its bottom where a shard came down after them.'],
  ['whalesendhold', 'The Old Whaling Hold', 5, 53, 'p_whalesend', 'hills', 'The cellar-hold of the first whaling station, oil-dark, its vats empty but for what the Finfolk left there.'],
  // Grade VI
  ['tidehalls', 'The Tide Halls', 6, 62, 'p_skerryholm', 'hills', 'Halls under the skerries that open only at low tide. When the sea comes back it fills them from the bottom, and it always comes back.'],
  ['creepglacier', 'The Creeping Glacier', 6, 60, 'v_merefrost', 'peaks', 'Halls cut into a glacier that moves. Nobody walks them the same way twice; the ice groans and closes a way behind and opens another.'],
  ['lightwell', 'The Lightwell Cave', 6, 63, 'v_lightswatch', 'peaks', 'A cave roofed in clear ice, lit only by the lights in the sky: bright as day when they dance, black as the grave when they do not.'],
  ['echoingdeep', 'The Echoing Deep', 6, 65, 'v_starwatch', 'ash', 'A glassed cave where every sound carries for a mile. A fight in one hall is heard in all of them, and everything comes to see.'],
  ['moonden', 'The Whelping Den', 6, 66, 'v_greyhedge', 'wood', 'Where the Moonborn bear their young, a warren of earth and roots under the grey hedge. Nothing guards a den like its mothers.'],
  ['frostwolddeep', 'The Frostwold Deeps', 6, 58, 'c_frostwold', 'peaks', 'The galleries under the hold where the old jarls stored their winter, ice to the ceiling and the jarls\' guards still standing in it.'],
  // Grade VII
  ['auroravault', 'The Aurora Vault', 7, 76, 'v_houndsgarth', 'peaks', 'A vault that is there only on a winter night when the lights are up, and gone at dawn with whoever is still inside it.'],
  ['iceboundmerrow', 'The Icebound Merrow', 7, 74, 'p_whalesend', 'hills', 'A great ship frozen into the pack ice off Whalesend, her decks tilted, her holds full of frozen cargo and her drowned crew still at their posts.'],
  ['deepbreak', 'The Deepbreak', 7, 78, 'c_frostwold', 'peaks', 'A mine under the Hoarfast that broke through into an older hold of the Mattock Kings, and let out what was waiting in its dark.'],
  ['whaleisle', 'The Whalebone Isle', 7, 79, 'v_selsound', 'hills', 'The Finfolk\'s burial isle, reached by boat: ribs for walls and a skull for a gate, and the dead who rise when the tide turns.'],
  ['frozenfield', 'The Frozen Battlefield', 7, 81, 'g_hw3', 'peaks', 'An old war frozen where it fell, both hosts in the ice. Light a fire and they thaw.'],
  ['rimeforge', 'The Rime Forge', 7, 75, 'v_steinholt', 'peaks', 'A forge the frost giants kept under the snow, its anvils rimed and its bellows breathing cold.'],
  ['honeyhalls', 'The Honey Halls', 7, 83, 'v_honeyhallow', 'wood', 'Wax halls a mile long under the oldest tree in the hallow, built by bees the size of hounds and held by beetles who ate them.'],
  // Grade VIII
  ['woundshatter', 'The Wound in the Shatter', 8, 92, 'c_starfall', 'ash', 'Where the star went in: a crater that goes down and down, floor below floor, for days. Guilds go in by three ways and few reach the bottom.'],
  ['stonegiant', 'The Stone Giant\'s Hollow', 8, 90, 'v_mattock', 'ash', 'A giant turned to stone where he fell in the snow, his chest hollowed into halls. His heart still beats, once in a while, and the halls shake.'],
  ['skyruin', 'The Frozen Stair to the Sky-ruin', 8, 94, 'v_bellherm', 'peaks', 'A stair cut in ice up the peak above the Hermitage to a ruin in the cloud, across open terraces where the wind tries to take you off.'],
  ['drownedchapel', 'The Cathedral of the Drowned', 8, 95, 'p_whalesend', 'hills', 'An ice cathedral the sea-folk raised for their drowned, where a choir of the dead still sings, and while it sings the dead do not tire.'],
  ['glaciertomb', 'The Glacier Kings\' Tomb', 8, 89, 'v_kingsneck', 'peaks', 'The tomb of the kings before the Kingsneck had a name, sealed under a glacier that is only now letting it go.'],
  ['nightmarehowe', 'The Mare\'s Howe', 8, 91, 'g_hw0', 'peaks', 'A howe the herders ride round at night: a horse-chieftain buried with his herd, and the herd still runs below.'],
  ['amberthrone', 'The Amber Throne', 8, 93, 'p_ambermouth', 'wood', 'A hall of amber deep under the river\'s mouth, a king of the old weald sat in it, and the beetles that keep him.'],
  ['brokenmoon', 'The Broken Moon', 8, 96, 'v_leafhame', 'wood', 'A ring of fallen stones in the deepest weald where the Moonborn hold their courts, and under it the cave where they were first made.'],
  ['glassabbey', 'The Glass Abbey', 8, 90, 'v_glassmere', 'ash', 'An abbey built of star-glass by an order that worshipped the fallen star, and found out what it was.'],
  ['skerrydeep', 'The Skerry Deep', 8, 97, 'v_selsound', 'hills', 'A sea trench under the last skerry, reached down the Finfolk\'s own stair, where the light gives out a long way above the floor.'],
  ['wolfjarl', 'The Wolf Jarl\'s Hall', 8, 94, 'v_wolfskin', 'peaks', 'The hall of a jarl who ran with the wolves, under the snow past the trappers\' post, his pack still about his high seat.'],
  ['hornhall', 'The Horn Kings\' Hall', 8, 92, 'v_hornhaugh', 'peaks', 'Where the first herders blew the great horns, a hall under the drift with horns the length of ships along its walls.'],
  // the mythic grades
  ['starbelow', 'The Star Below', 9, 95, 'c_starfall', 'ash', 'The bottom of the bottom: the star\'s own cold heart, reached only by those who have gone through everything above it.'],
  ['lastlight', 'Where the Lights Stand', 9, 97, 'v_lightswatch', 'peaks', 'Where the lights in the sky come down to the ice and stand. The watchers have a word for it and do not say it.'],
  ['endofsea', 'The End of the Sea', 10, 100, 'p_skerryholm', 'hills', 'Past the last skerry the sea goes down, and down, and there is a hall at the bottom with a throne in it.']
];

export const NORTH_SET2 = {
  drovershole: N('fells', 'barrow', ['barrow', 'beast', 'crag']), tollcairn: N('fort', 'barrow', ['barrow', 'troll', 'gaunt']), bellfounders: N('forge', 'construct', ['construct', 'bound', 'crag']),
  slatehollow: N('quarry', 'construct', ['construct', 'troll', 'storm']), hornwind: N('rimeice', 'storm', ['storm', 'rimeborn', 'beast']), kettlesump: N('sewer', 'gaunt', ['gaunt', 'drowned', 'fungal']),
  amberbank: N('rootdeep', 'beetle', ['beetle', 'brood', 'fungal']), beehollow: N('canopy', 'beetle', ['beetle', 'brood', 'sylvan']), hedgebarrow: N('weald', 'barrow', ['barrow', 'blight', 'moon']),
  glassmerepit: N('crater', 'shard', ['shard', 'gloom', 'construct']), mattockcellar: N('karrow', 'lightless', ['lightless', 'construct', 'gloom']), skerrycave: N('seacave', 'finfolk', ['finfolk', 'drowned', 'beast']),
  sealrocks: N('seacave', 'finfolk', ['finfolk', 'lurker', 'drowned']), houndkennel: N('fells', 'moon', ['moon', 'beast', 'crag']),
  steamhollow: N('rootdeep', 'gaunt', ['gaunt', 'fungal', 'blight'], {unique: 'steam', title: 'the Pale Bather'}), wolfgate: N('fells', 'moon', ['moon', 'beast', 'gaunt']),
  merefrostcellars: N('rimeice', 'gaunt', ['gaunt', 'drowned', 'rimeborn']), hearthwainrest: N('shiphowe', 'barrow', ['barrow', 'gaunt', 'moon']), steinvault: N('lightsring', 'construct', ['construct', 'aurora', 'bound']),
  eyreledges: N('eyrie', 'storm', ['storm', 'crag', 'beast']), driftwrack: N('wreck', 'beetle', ['beetle', 'drowned', 'fungal']), woodwardsden: N('rootdeep', 'moon', ['moon', 'beetle', 'blight']),
  starwatchpit: N('crater', 'shard', ['shard', 'aurora', 'gloom']), whalesendhold: N('shiphowe', 'finfolk', ['finfolk', 'drowned', 'gaunt']),
  tidehalls: N('seacave', 'finfolk', ['finfolk', 'drowned', 'lurker'], {special: 'tide', title: 'the Finwife\'s Daughter'}),
  creepglacier: N('rimeice', 'rimeborn', ['rimeborn', 'gaunt', 'storm'], {unique: 'glacier', title: 'the Ice That Walks'}),
  lightwell: N('rimeice', 'aurora', ['aurora', 'rimeborn', 'gaunt'], {unique: 'lightwell', title: 'the Lamp of the Sky'}),
  echoingdeep: N('crater', 'shard', ['shard', 'storm', 'construct'], {unique: 'echo', title: 'the Voice in the Glass'}),
  moonden: N('rootdeep', 'moon', ['moon', 'beast', 'blight'], {title: 'the Grey Mother\'s Eldest'}), frostwolddeep: N('icecity', 'gaunt', ['gaunt', 'barrow', 'construct']),
  auroravault: N('lightsring', 'aurora', ['aurora', 'gaunt', 'rimeborn'], {special: 'aurora', title: 'the Dawn-Eater'}),
  iceboundmerrow: N('shiphowe', 'finfolk', ['finfolk', 'drowned', 'gaunt'], {unique: 'tilt', title: 'the Merrow\'s Captain'}),
  deepbreak: N('mine', 'lightless', ['construct', 'gloom', 'lightless'], {unique: 'deepbreak', title: 'the Thing in the Old Hold'}),
  whaleisle: N('shiphowe', 'finfolk', ['finfolk', 'barrow', 'drowned'], {unique: 'rising', title: 'the Bone-Singer'}),
  frozenfield: N('fort', 'gaunt', ['gaunt', 'barrow', 'rimeborn'], {unique: 'thaw', title: 'the Frozen Warlord'}), rimeforge: N('forge', 'giant', ['giant', 'construct', 'rimeborn']),
  honeyhalls: N('canopy', 'beetle', ['beetle', 'brood', 'fungal'], {grand: true}),
  woundshatter: N('crater', 'shard', ['shard', 'aurora', 'construct', 'lightless'], {grand: true, special: 'wound', title: 'the Star Below'}),
  stonegiant: N('giant', 'giant', ['giant', 'construct', 'gloom'], {unique: 'heart', title: 'the Giant\'s Heart'}),
  skyruin: N('eyrie', 'storm', ['storm', 'aurora', 'crag'], {grand: true, unique: 'wind', title: 'the Queen of the Cloud'}),
  drownedchapel: N('icecity', 'drowned', ['drowned', 'finfolk', 'wraith'], {grand: true, unique: 'choir', title: 'the Drowned Precentor'}),
  glaciertomb: N('rimeice', 'barrow', ['barrow', 'rimeborn', 'gaunt'], {grand: true}), nightmarehowe: N('shiphowe', 'barrow', ['barrow', 'moon', 'gaunt']),
  amberthrone: N('rootdeep', 'beetle', ['beetle', 'blight', 'construct'], {grand: true}), brokenmoon: N('lightsring', 'moon', ['moon', 'aurora', 'blight'], {grand: true}),
  glassabbey: N('crater', 'shard', ['shard', 'cultist', 'aurora']), skerrydeep: N('seacave', 'finfolk', ['finfolk', 'drowned', 'lurker'], {grand: true}),
  wolfjarl: N('shiphowe', 'moon', ['moon', 'barrow', 'beast']), hornhall: N('icecity', 'storm', ['storm', 'crag', 'giant']),
  starbelow: N('crater', 'shard', ['shard', 'aurora', 'lightless'], {grand: true}), lastlight: N('lightsring', 'aurora', ['aurora', 'gaunt', 'rimeborn']),
  endofsea: N('seacave', 'finfolk', ['finfolk', 'drowned', 'lurker'], {grand: true})};

/* each one's place off its node (tools/northspots368.mjs) */
export const NORTH_OFF2 = {drovershole:[-43,28], tollcairn:[17,34], bellfounders:[32,-37], slatehollow:[27,-39], hornwind:[26,40], kettlesump:[-63,34], amberbank:[-152,-27], beehollow:[40,-31], hedgebarrow:[-43,-29], glassmerepit:[-52,17], mattockcellar:[27,-39], skerrycave:[-13,-52], sealrocks:[40,-31], houndkennel:[27,-39], steamhollow:[27,-39], wolfgate:[35,35], merefrostcellars:[53,13], hearthwainrest:[17,34], steinvault:[-31,37], eyreledges:[-29,-56], driftwrack:[-18,-34], woodwardsden:[39,32], starwatchpit:[31,38], whalesendhold:[-149,-38], tidehalls:[-1,53], creepglacier:[40,-31], lightwell:[24,49], echoingdeep:[-6,-53], moonden:[-14,52], frostwolddeep:[-95,-9], auroravault:[-43,-29], iceboundmerrow:[145,-45], deepbreak:[77,-59], whaleisle:[24,49], frozenfield:[44,11], rimeforge:[24,49], honeyhalls:[-40,32], woundshatter:[64,-33], stonegiant:[-40,-32], skyruin:[25,49], drownedchapel:[-127,-86], glaciertomb:[-49,-21], nightmarehowe:[-76,5], amberthrone:[-150,36], brokenmoon:[66,0], glassabbey:[40,-32], skerrydeep:[-40,32], wolfjarl:[44,-28], hornhall:[-49,-22], starbelow:[31,64], lastlight:[-27,48], endofsea:[-86,6]};
