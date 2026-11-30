/* The north's dungeons (M6.8 to M6.11; docs/designs/north-design.html section 4, N2 A: fifty-eight, four at Grade IV on the
   north's southern edge, the rest from V, seven at the mythic Grades IX and X; twelve grand). Each stands a little off
   one of the north's own places or ways (its node: no new road, so no journey between older places changes its hours,
   and every older site keeps its place in the list), placed clear of water, the places and each other by the World
   Builder's spot (tools/northspots368.mjs wrote the offsets). Charted by its grade's own rank and only once the north is
   open (rank C, sim/northways.js northOpen); the mythic ones by the mythic gate (sim/realm.js mythicTop); Karrowdeep's
   side halls off the Underway only once the Long Dark has been walked (sim/world.js karrowWalked).
   A row: [id, name, grade, level, node, terrain, blurb]; NORTH_SET: its setting, master family, the families it breeds
   (commonest first), grand, a master's own title. A leaf of the import graph but for the settings it fills in. */
import { SITE_SET } from './settings.js';
import { NORTH_ROWS2, NORTH_SET2, NORTH_OFF2 } from './northdungeons2.js';      // the fifty-two more (M6.10b), after these

export const NORTH_ROWS = [
  // the High Fells
  ['harrowcairn', 'Harrow Cairn', 4, 33, 'v_kingsneck', 'peaks', 'A drovers\' cairn-fort on the lower pass, burned by raiders a hundred winters back. Something still keeps the gate, and the drovers go the long way round.'],
  ['chainedpath', 'The Chained Path', 5, 44, 'v_eyrecombe', 'peaks', 'A cliff road of iron chains pinned to the rock, up to an eyrie the eagle-keepers gave up. The Stormwings roost there now, and they cut the chains.'],
  ['ravenmouth', 'Ravenmouth Caves', 5, 48, 'v_hornhaugh', 'peaks', 'Ice caves behind a frozen waterfall above Hornhaugh, where the Rimeborn shelter from the summer sun and the ravens will not go.'],
  ['slatedeeps', 'The Slate Deeps', 5, 52, 'v_slatebridge', 'peaks', 'Slatebridge\'s old galleries, worked deeper every generation until a gang broke through into something\'s lair. The quarriers walled it up; the wall is down.'],
  ['stormeyrie', 'The Stormwings\' Eyrie', 6, 58, 'v_eyrecombe', 'peaks', 'A cliff of nests and rope ways above the hanging valley, the Mother of Storms at the top of it, where the wind is always against you.'],
  ['kingsbaths', 'The Kings\' Baths', 6, 62, 'c_kettlewick', 'peaks', 'The Mattock Kings\' bath-halls under Kettlewick\'s hot springs, steaming in the dark. The warmth draws things up from far below.'],
  ['hornless', 'The Hornless Hermitage', 6, 66, 'v_bellherm', 'peaks', 'A cell-house on a crag above the brothers\' cloister, where the horns went silent one winter and the brothers inside did not come down.'],
  ['glacierdoor', 'The Glacier Door', 7, 73, 'v_slatebridge', 'peaks', 'A door in a glacier\'s tongue above the gorge, and through it the first street of a city the ice took: hall fronts and doorways seen through a hand of blue.'],
  ['hollowpeak', 'Hollowpeak', 7, 78, 'v_hornhaugh', 'peaks', 'Halls under a peak that never holds its snow. The herders say it is warm inside; the ones who went to see stayed to dance.'],
  ['windgallery', 'The Wind Gallery', 7, 83, 'r_saddle', 'peaks', 'Galleries cut right through the ridge above the Saddle by someone who wanted the wind. The wind never stops in them, and it carries voices.'],
  ['whitecrownthrone', 'The Throne of Whitecrown', 8, 90, 'v_bellherm', 'peaks', 'The peak\'s own heart, an ice hall far above the hermitage and the bell, where a throne of blue ice waits for a winter that never ends.'],
  ['falleneyrie', 'The Fallen Eyrie', 8, 95, 'v_eyrecombe', 'peaks', 'The roc-kings\' old crag, half fallen into the valley with its nests and bones. What nests in the half that still stands is bigger than any roc.'],
  ['skystair', 'The Sky Stair', 9, 94, 'v_eyrecombe', 'peaks', 'A stair up the tallest peak beyond Whitecrown, past the last cairn and the last rope, to where the storms are born.'],
  // the Rimefields
  ['drownedsledges', 'The Drowned Sledges', 5, 46, 'v_merefrost', 'peaks', 'A sledge train that went through the mere\'s ice one thaw, and the caves under the ice where it came to rest. Its bells still ring when the ice moves.'],
  ['rimewood', 'The Rime Wood Barrows', 6, 59, 'v_wolfskin', 'peaks', 'Mounds among the rimed pines west of the trappers\' post, where the plateau\'s first herders were laid with their sledges and their dogs.'],
  ['lightsring', 'The Lights Ring', 6, 64, 'v_lightswatch', 'peaks', 'A circle of standing stones on the rise beyond the Lightswatch, where the Aurora Host comes down to the snow on clear winter nights and does not like to be watched.'],
  ['windhollow', 'Wind Hollow', 7, 79, 'g_hw1', 'peaks', 'A pit in the plateau where the wind goes down into the ground, and something far down breathes it out again, colder.'],
  ['whitejarl', 'The White Jarl\'s Howe', 8, 92, 'v_lightswatch', 'peaks', 'The plateau\'s first king, buried in his sledge under the ice with his hounds and his hall-men, the howe raised over him in packed snow that never melts.'],
  // the Deepweald
  ['charcoalhollow', 'Charcoal Hollow', 4, 34, 'v_honeyhallow', 'wood', 'Old charcoal pits in a hollow south of Honeyhallow that fell through one wet spring into the roots below. The burners hear chewing at night.'],
  ['woodwardstower', 'The Woodwards\' Tower', 4, 38, 'v_woodwards', 'wood', 'A forest keepers\' tower lost to the trees two lifetimes ago. Its keepers still walk their rounds at dusk, and they still wear wolfskins.'],
  ['bolehall', 'Bole Hall', 5, 45, 'v_leafhame', 'wood', 'A fallen tree-hall high in the crown of a dead giant, its walkways hanging by their ropes. The Stormwings nest in its roof.'],
  ['beetlemounds', 'The Beetle Mounds', 5, 49, 'v_honeyhallow', 'wood', 'Mounds of chewed wood as high as a house where the weald beetles brood, the ground between them hollow and humming.'],
  ['greyrood', 'Greyrood Edge', 5, 53, 'v_greyhedge', 'wood', 'Where the Ashblight first got into the weald: lodges gone grey with rot, a chapel of living timber dead on its feet, and the grey moving on the wind.'],
  ['oakmoot', 'The Hollow Oakmoot', 6, 57, 'v_greyhedge', 'wood', 'The Wealdkin\'s old moot ring under a hill of roots, left when the Blight came. The roots still remember the songs and sing them wrong.'],
  ['amberdeeps', 'The Amber Deeps', 6, 63, 'p_ambermouth', 'wood', 'Amber seams in the roots of a buried forest behind Ambermouth, with things caught in the amber that stir when the lamps come near.'],
  ['sunkenmill', 'The Sunken Mill', 6, 67, 'g_dh1', 'wood', 'A mill-town drowned below the Narrows when the Slowwater changed its bed, its wheel still turning in the dark under the river.'],
  ['nightroot', 'The Nightroot Deep', 7, 74, 'v_woodwards', 'wood', 'Under the oldest tree in the weald, roots as wide as roads go down into a dark that the amber does not light.'],
  ['greycourt', 'The Grey Court', 7, 80, 'v_greyhedge', 'wood', 'The Blight\'s own court beyond the firebreak, a palace grown of rot with grey gardens and a throne of fungus, open to the sky and the falling ash.'],
  ['moonhollow', 'Moonhollow', 7, 84, 'v_leafhame', 'wood', 'A clearing among the giants that the moon never seems to leave, its old temple court silver even at noon, where the Moonborn gather to turn.'],
  ['crownfall', 'The Crownfall', 8, 89, 'v_leafhame', 'wood', 'The Wealdkin\'s first city, fallen into the crowns of the trees that grew up through it: halls hanging in the boughs, bridges to nowhere, and the long drop.'],
  ['wealdsroot', 'The Weald\'s Root', 8, 96, 'g_dh2', 'wood', 'Where every root of the Deepweald meets under the river, a knot as big as a town, and everything the forest ever buried with it.'],
  ['heartwood', 'The Heartwood', 9, 96, 'g_dh2', 'wood', 'The tree the whole weald grew from, still alive under the knot of roots, and not kind.'],
  // the Shatter
  ['claimshafts', 'The Claim Shafts', 4, 36, 'c_starfall', 'ash', 'Prospectors\' shafts south of the boomtown that broke into older tunnels lined in skyiron. The claim jumpers who went down after them did not come up to argue.'],
  ['glasscrater', 'The Glass Crater', 5, 47, 'v_glassmere', 'ash', 'A crater glassed by an old fall beside the lake, its shards grown up out of the glass into walking things that ring when they move.'],
  ['mattockwatch', 'Mattock Watch', 5, 51, 'v_mattock', 'ash', 'A Mattock Kings\' watchtower on a plate of red rock above the old shafts, its iron wardens woken by the boomtown\'s blasting.'],
  ['skyironvault', 'The Skyiron Vault', 6, 60, 'v_mattock', 'ash', 'The kings\' treasury of star-iron, sealed under the plain behind doors no prospector could open, until one did.'],
  ['shardfield', 'Shardfield', 6, 65, 'v_starwatch', 'ash', 'A field of upthrust plates south of the Starwatch that sing in the wind, and the things grown between them that sing back.'],
  ['fallenstar', 'The Fallen Star', 7, 76, 'c_starfall', 'ash', 'The great crater at the Shatter\'s heart, a bowl of black glass a mile across, and the star still in it, burning under the glass.'],
  ['assayersfolly', 'The Assayers\' Folly', 7, 81, 'c_starfall', 'ash', 'A boom mine dug too greedily into a seam that went down and down. The town above it emptied in a night; its lamps are still lit.'],
  ['deepstrike', 'The Deep Strike', 8, 93, 'v_starwatch', 'ash', 'Where the star went through the rock and into the Mattock Kings\' lowest halls, the stone glassed round its way, and what it woke down there.'],
  ['starwell', 'The Starwell', 9, 95, 'v_starwatch', 'ash', 'A shaft of light straight down out of the crater floor to where the stars are made, the readers say. They say it from a long way off.'],
  // the Hoarfast
  ['calvinghalls', 'The Calving Halls', 6, 61, 'v_houndsgarth', 'peaks', 'Caves in the glacier\'s sea front north of Houndsgarth, open only between the calvings, when the ice falls into the sea like thunder.'],
  ['rimesealed', 'The Rime-sealed City', 7, 77, 'c_frostwold', 'peaks', 'A city of the old north under the ice sheet beyond Frostwold, its streets whole in blue ice, its people still at their doors.'],
  ['longnight', 'The Long Night Barrows', 7, 82, 'v_steinholt', 'peaks', 'Where the north laid those lost in the Long Night, under turf and stone among the runestones. They did not stay.'],
  ['oldfrostwold', 'Old Frostwold', 8, 91, 'c_frostwold', 'peaks', 'The first Frostwold, swallowed by the ice when the sheet grew, its longhouse fire gone out for a thousand years and something sat by it still.'],
  ['hungerhowe', 'The Hungerhowe', 8, 97, 'v_houndsgarth', 'peaks', 'The Gaunt\'s own howe on the tundra, and under it the Hollow Jarl\'s ship, crewed by the starved and steered for nowhere.'],
  ['heartofice', 'The Heart of the Ice', 9, 97, 'v_steinholt', 'peaks', 'Down through the ice sheet, past the last runestone the carvers dared to cut, to the cold that made it.'],
  ['worldsedge', 'The World\'s Edge', 10, 100, 'c_frostwold', 'peaks', 'Where the ice sheet ends at a cliff over a sea of cloud, and the northern lights come down and touch the ground, and a crown of light waits there.'],
  // the Skerry Coast
  ['sealcaves', 'The Seal Caves', 5, 50, 'v_selsound', 'hills', 'Tide caves at the fjord\'s head where the Finfolk keep their stores between the truce tides, and do not keep the truce.'],
  ['harrekhowe', 'The Ship-howe of Harrek', 6, 59, 'p_whalesend', 'hills', 'A longship under a mound on the whale headland, with Jarl Harrek and his crew still at the oars, rowing for a shore they never reached.'],
  ['wreckskerry', 'Wreck Skerry', 6, 68, 'p_skerryholm', 'hills', 'A whaler driven onto the rocks of the outer skerry in a storm, her crew still aboard her and still cutting in.'],
  ['stavechurch', 'The Drowned Stave Church', 7, 75, 'p_skerryholm', 'hills', 'An island church the sea took in one night, its dragon gables under the waves and its bell ringing at the lowest ebb.'],
  ['finwifehall', 'The Finwife\'s Hall', 8, 94, 'v_selsound', 'hills', 'The Finfolk\'s halls under the sea beyond the truce stone, open to the air only at the lowest ebb of the year, and the Finwife in them.'],
  ['deepship', 'The Deep Ship', 9, 98, 'p_whalesend', 'hills', 'The old sea kings\' howe on the floor of the sea off the headland, a ship the size of a hall, and the kings still at its feast.'],
  // Karrowdeep's side halls, off the Underway, once walked
  ['lampcisterns', 'The Lamp Cisterns', 6, 64, 'k_west', 'peaks', 'The oil cisterns under the mountain that fed every lamp in Karrowdeep, and what drinks from them now that the lamps are out.'],
  ['hallofmoulds', 'The Hall of Moulds', 7, 79, 'k_east', 'peaks', 'Where the Mattock Kings cast their iron guardians, the moulds still standing open, some of the castings never finished and walking anyway.'],
  ['mattocktombs', 'The Mattock Kings\' Tombs', 8, 98, 'k_west', 'peaks', 'Every king of the under-kingdom in his own hall, with his iron, his lamp and his guard, the tombs running down into the mountain king by king.'],
  ['unlitkings', 'The Unlit Kings', 9, 98, 'k_east', 'peaks', 'The first kings of Karrowdeep, who dug before there were lamps, and who never wanted any.']];
/* each one's setting, master, families, grand and title */
const N = (set, master, fams, o) => Object.assign({set, master, fams, north: true}, o || {});
export const NORTH_SET = {
  harrowcairn: N('fort', 'barrow', ['barrow', 'troll', 'crag', 'gaunt']), chainedpath: N('fells', 'storm', ['storm', 'crag', 'rimeborn']),
  ravenmouth: N('rimeice', 'rimeborn', ['rimeborn', 'crag', 'gaunt']), slatedeeps: N('mine', 'troll', ['construct', 'troll', 'gloom', 'brood']),
  stormeyrie: N('eyrie', 'storm', ['storm', 'crag', 'giant']), kingsbaths: N('karrow', 'lightless', ['lightless', 'construct', 'drowned']),
  hornless: N('temple', 'gaunt', ['gaunt', 'wraith', 'barrow', 'aurora']), glacierdoor: N('icecity', 'gaunt', ['gaunt', 'rimeborn', 'construct', 'aurora'], {grand: true}),
  hollowpeak: N('feyhall', 'fey', ['fey', 'aurora', 'sylvan', 'wraith']), windgallery: N('fells', 'storm', ['storm', 'crag', 'rimeborn'], {grand: true}),
  whitecrownthrone: N('rimeice', 'rimeborn', ['rimeborn', 'aurora', 'crag'], {grand: true}), falleneyrie: N('eyrie', 'storm', ['storm', 'giant', 'crag']),
  skystair: N('fells', 'storm', ['storm', 'aurora', 'crag', 'rimeborn'], {title: 'the Mother of Storms'}),
  drownedsledges: N('rimeice', 'rimeborn', ['rimeborn', 'drowned', 'gaunt']), rimewood: N('frost', 'barrow', ['barrow', 'gaunt', 'wraith', 'moon']),
  lightsring: N('lightsring', 'aurora', ['aurora', 'moon', 'wraith', 'rimeborn']), windhollow: N('rimeice', 'rimeborn', ['rimeborn', 'aurora', 'gaunt']),
  whitejarl: N('shiphowe', 'gaunt', ['gaunt', 'barrow', 'rimeborn'], {title: 'the White Jarl'}),
  charcoalhollow: N('rootdeep', 'beetle', ['beetle', 'fungal', 'brood']), woodwardstower: N('fort', 'moon', ['moon', 'sylvan', 'barrow', 'beast']),
  bolehall: N('canopy', 'storm', ['storm', 'sylvan', 'beetle']), beetlemounds: N('rootdeep', 'beetle', ['beetle', 'fungal', 'brood']),
  greyrood: N('weald', 'blight', ['blight', 'fungal', 'moon']), oakmoot: N('feyhall', 'sylvan', ['sylvan', 'fey', 'blight', 'beetle']),
  amberdeeps: N('rootdeep', 'beetle', ['beetle', 'fungal', 'brood', 'lightless']), sunkenmill: N('sewer', 'drowned', ['drowned', 'lurker', 'beetle']),
  nightroot: N('rootdeep', 'beetle', ['beetle', 'blight', 'fungal', 'lightless'], {grand: true, title: 'the Elder Stag'}), greycourt: N('weald', 'blight', ['blight', 'fungal', 'moon', 'beetle'], {grand: true}),
  moonhollow: N('temple', 'moon', ['moon', 'aurora', 'sylvan'], {title: 'the Grey Mother', unique: 'moon'}), crownfall: N('canopy', 'sylvan', ['sylvan', 'storm', 'beetle', 'moon'], {grand: true}),
  wealdsroot: N('rootdeep', 'beetle', ['beetle', 'blight', 'fungal', 'brood']), heartwood: N('rootdeep', 'blight', ['blight', 'beetle', 'sylvan', 'moon']),
  claimshafts: N('mine', 'construct', ['construct', 'shard', 'gloom']), glasscrater: N('crater', 'shard', ['shard', 'construct', 'aurora']),
  mattockwatch: N('fort', 'construct', ['construct', 'shard', 'barrow']), skyironvault: N('karrow', 'shard', ['construct', 'shard', 'lightless']),
  shardfield: N('crater', 'shard', ['shard', 'aurora', 'construct']), fallenstar: N('crater', 'shard', ['shard', 'construct', 'aurora'], {grand: true, title: 'the Shardheart'}),
  assayersfolly: N('mine', 'gloom', ['construct', 'gloom', 'shard', 'brood']), deepstrike: N('karrow', 'shard', ['shard', 'lightless', 'construct'], {grand: true}),
  starwell: N('crater', 'aurora', ['shard', 'aurora', 'construct']),
  calvinghalls: N('rimeice', 'rimeborn', ['rimeborn', 'gaunt', 'finfolk']), rimesealed: N('icecity', 'aurora', ['gaunt', 'aurora', 'rimeborn', 'construct'], {grand: true}),
  longnight: N('frost', 'gaunt', ['gaunt', 'barrow', 'wraith']), oldfrostwold: N('icecity', 'gaunt', ['gaunt', 'rimeborn', 'barrow', 'construct']),
  hungerhowe: N('shiphowe', 'gaunt', ['gaunt', 'barrow', 'rimeborn'], {grand: true, title: 'the Hollow Jarl'}), heartofice: N('rimeice', 'rimeborn', ['rimeborn', 'gaunt', 'aurora']),
  worldsedge: N('lightsring', 'aurora', ['aurora', 'rimeborn', 'gaunt'], {title: 'the Crowned Light'}),
  sealcaves: N('seacave', 'finfolk', ['finfolk', 'drowned', 'lurker']), harrekhowe: N('shiphowe', 'barrow', ['barrow', 'gaunt', 'drowned'], {title: 'Jarl Harrek'}),
  wreckskerry: N('wreck', 'drowned', ['drowned', 'finfolk', 'lurker']), stavechurch: N('seacave', 'drowned', ['drowned', 'finfolk', 'wraith']),
  finwifehall: N('seacave', 'finfolk', ['finfolk', 'drowned', 'lurker'], {grand: true, title: 'the Finwife'}), deepship: N('shiphowe', 'finfolk', ['finfolk', 'drowned', 'gaunt']),
  lampcisterns: N('karrow', 'lightless', ['lightless', 'drowned', 'construct'], {karrow: true}), hallofmoulds: N('karrow', 'construct', ['construct', 'lightless'], {karrow: true}),
  mattocktombs: N('karrow', 'construct', ['construct', 'lightless', 'barrow'], {grand: true, karrow: true}), unlitkings: N('karrow', 'lightless', ['lightless', 'construct'], {karrow: true})};
NORTH_ROWS.push(...NORTH_ROWS2); Object.assign(NORTH_SET, NORTH_SET2);
Object.assign(SITE_SET, NORTH_SET);
export const NORTH_IDS = new Set(NORTH_ROWS.map(r => r[0]));
/* each one's place off its node (tools/northspots368.mjs: on dry ground, clear of the places, the roads' crossings and each other) */
export const NORTH_OFF = {harrowcairn:[53,13], chainedpath:[53,13], ravenmouth:[56,0], slatedeeps:[56,0], stormeyrie:[-40,32], kingsbaths:[76,0], hornless:[-56,4], glacierdoor:[-43,28], hollowpeak:[-47,25], windgallery:[-36,23], whitecrownthrone:[53,13], falleneyrie:[-53,-13], skystair:[18,51], drownedsledges:[-55,-10], rimewood:[-56,4], lightsring:[56,0], windhollow:[46,0], whitejarl:[-55,-10], charcoalhollow:[-55,-10], woodwardstower:[-55,-10], bolehall:[35,35], beetlemounds:[46,25], greyrood:[35,35], oakmoot:[-52,17], amberdeeps:[156,0], sunkenmill:[-26,31], nightroot:[52,-16], greycourt:[40,-31], moonhollow:[-40,32], crownfall:[-55,-10], wealdsroot:[-26,31], heartwood:[33,-25], claimshafts:[73,18], glasscrater:[53,13], mattockwatch:[46,25], skyironvault:[-52,17], shardfield:[56,0], fallenstar:[-63,34], assayersfolly:[-72,-19], deepstrike:[-40,32], starwell:[-53,-14], calvinghalls:[46,25], rimesealed:[96,0], longnight:[-55,-10], oldfrostwold:[79,43], hungerhowe:[-40,32], heartofice:[56,0], worldsedge:[-80,43], sealcaves:[-55,-10], harrekhowe:[156,0], wreckskerry:[-43,28], stavechurch:[-49,-21], finwifehall:[53,13], deepship:[-155,10], lampcisterns:[38,21], hallofmoulds:[38,21], mattocktombs:[-43,14], unlitkings:[-26,31]};
Object.assign(NORTH_OFF, NORTH_OFF2);
