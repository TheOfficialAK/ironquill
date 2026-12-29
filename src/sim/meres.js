/* The Hundred Meres (Dec 2026; the third of the six new lands, sim/newlands.js): a hundred lakes in a pine wood, west of
   Vellmarch and north of the Downs. A lord's great weir drowned seven of its valleys a century ago, so half of what was
   ever built there is under water and everybody rows. Opens at rank C with work of Grades IV and V, and eight harder ones
   to come back for. Pure data, imports nothing: read by newlands.js (its waypoints and roads), world.js (its places),
   realm.js (its dungeons), the same way the White Downs are (sim/downs.js, which says what land: means and why a new land
   pays a fifth less). */

/* waypoints: the ones on the land's own roads are in newlands.js (x_mere the stilt town, x_mere2 the timber town, x_haul the haulers' village) */
export const MERES_NODES = {
  x_half: [-1190, 1420], x_tar: [-760, 1010],
  x_chimney: [-700, 1360], x_netloft: [-470, 1300], x_eleven: [-380, 1560], x_ringed: [-640, 1660], x_pike: [-790, 1500], x_whet: [-260, 1200], x_upturned: [-180, 1540], x_salmon: [-420, 1150],
  x_tarcellars: [-860, 880], x_lodge: [-570, 900], x_potash: [-600, 1080], x_kingfisher: [-950, 1080], x_owl: [-400, 980], x_candle: [-720, 770], x_boathill: [-1030, 900],
  x_merrin: [-1300, 1320], x_minster: [-1090, 1540], x_hermits: [-1040, 1270], x_divers: [-1350, 1500], x_standing: [-1200, 1160], x_dragon: [-1420, 1190], x_hundredth: [-1480, 1650],
  x_sawpit: [-880, 1760], x_oldraft: [-740, 1870], x_timbertoll: [-1180, 1800], x_icebarn: [-830, 2040], x_weir: [-960, 2130], x_wander: [-420, 1840], x_summer: [-1200, 2080], x_keels: [-1430, 1920]
};
/* spurs off the towns and the villages, then the ones that join them into rounds along the shores; the sights stand by them (sim/meressights.js) */
export const MERES_ROADS = [['x_mere', 'x_chimney'], ['x_mere', 'x_netloft'], ['x_mere', 'x_eleven'], ['x_mere', 'x_ringed'], ['x_mere', 'x_pike'], ['x_haul', 'x_whet'], ['x_haul', 'x_upturned'],
 ['x_tar', 'x_tarcellars'], ['x_tar', 'x_lodge'], ['x_tar', 'x_potash'], ['x_tar', 'x_kingfisher'], ['x_tarcellars', 'x_candle'], ['x_tarcellars', 'x_boathill'], ['x_lodge', 'x_owl'],
 ['x_half', 'x_merrin'], ['x_half', 'x_minster'], ['x_half', 'x_hermits'], ['x_half', 'x_divers'], ['x_half', 'x_standing'], ['x_standing', 'x_dragon'], ['x_divers', 'x_hundredth'],
 ['x_mere2', 'x_sawpit'], ['x_mere2', 'x_oldraft'], ['x_mere2', 'x_timbertoll'], ['x_mere2', 'x_weir'], ['x_oldraft', 'x_icebarn'], ['x_oldraft', 'x_wander'], ['x_weir', 'x_summer'], ['x_timbertoll', 'x_keels'],
 ['x_netloft', 'x_salmon'], ['x_salmon', 'x_whet'], ['x_salmon', 'x_potash'], ['x_owl', 'x_salmon'], ['x_eleven', 'x_upturned'], ['x_chimney', 'x_hermits'], ['x_pike', 'x_minster'], ['x_merrin', 'x_dragon'], ['x_kingfisher', 'x_standing'], ['x_boathill', 'x_kingfisher'], ['x_sawpit', 'x_ringed'], ['x_wander', 'x_ringed'], ['x_icebarn', 'x_weir'], ['x_keels', 'x_hundredth'], ['x_minster', 'x_timbertoll'], ['x_summer', 'x_keels']];

/* where the land lies: its own regions' reach is measured so that the Downs keep every place of theirs */
export const MERES_REGION = {land: 'meres', beastsLater: true, name: 'The Hundred Meres', at: [-800, 1450], reach: 880, ground: 'wood', grades: [4, 7],
  blurb: 'Water, then pines, then more water. Seven valleys went under when the great weir was shut, and the people went up the hill with their beds on their heads and bought boats. They say there are a hundred meres. Nobody has ever counted past ninety-nine.'};

const P = o => Object.assign({land: 'meres', hid: 'meres', late: true, region: 'meres', style: 'meres', districts: ['green']}, o);
export const MERES_PLACES = [
  P({id: 'alderstand', name: 'Alderstand', kind: 'town', node: 'x_mere', size: 3, pop: 88, lay: 'stilt', canals: true, districts: ['square', 'lanes', 'harbour', 'green'],
    services: ['inn', 'tavern', 'market', 'temple', 'smithy', 'armourer', 'stables', 'apothecary', 'bakery', 'tailor', 'jeweller', 'library', 'post', 'fishmarket', 'board'],
    blurb: 'A town on four thousand alder posts, a good way out from the shore. Every family owns its own posts and is taxed by the post, so there are houses here that lean on their neighbours in more ways than one.'}),
  P({id: 'boomgate', name: 'Boomgate', kind: 'town', node: 'x_mere2', size: 2, pop: 44, mere: 'boom', districts: ['square', 'harbour', 'green'],
    services: ['inn', 'tavern', 'market', 'shrine', 'smithy', 'stables', 'bakery', 'board'],
    blurb: 'Every log cut in the Meres comes down to Boomgate and lies against a chain of other logs until it is wanted. The town smells of new bread and is mostly sawdust. Nobody here has ever been seen to walk round something they could walk across.'}),
  P({id: 'haulover', name: 'Haulover', kind: 'village', node: 'x_haul', size: 1, pop: 22, mere: 'haul', services: ['inn', 'stables', 'smithy', 'board'],
    blurb: 'There is a hill between two meres and boats go over it, on rails, across the grass, pulled by a water wheel. Haulover lives by that wheel. Cows look up as you sail past the church.'}),
  P({id: 'halfsteeple', name: 'Halfsteeple', kind: 'village', node: 'x_half', size: 1, pop: 21, mere: 'steeple', services: ['inn', 'shrine', 'apothecary', 'market', 'board'],
    blurb: 'The village is on the hill now. The old one is under the mere, all but the top half of the church, and people here still give directions by it: left at the smithy, and mind your head, you would be in the smithy.'}),
  P({id: 'tarhallow', name: 'Tarhallow', kind: 'village', node: 'x_tar', size: 1, pop: 20, mere: 'tar', services: ['inn', 'stables', 'shrine', 'bakery', 'board'],
    blurb: 'Tar burners, all of them black to the elbow and very particular about their curtains. Every boat in the Meres floats because of Tarhallow, and Tarhallow will mention it.'})
];

/* [id, name, grade, level, node, terrain, blurb], as sim/realm.js SITE_ROWS */
export const MERES_ROWS = [
  ['chimneystair', 'The Chimney Stair', 4, 35, 'x_chimney', 'wood', 'A farmhouse went under with its valley and only the chimney stands out of the water. It is a wide one, with steps for the sweep. There has been smoke from it for nine days.'],
  ['sawpit', 'The Long Sawpit', 4, 35, 'x_sawpit', 'wood', 'One man stands on the log and one stands in the pit, and the pit is dug a little deeper every year to keep up with the sawdust. This one was dug for two hundred years. The bottom man still pulls when you pull.'],
  ['greatlodge', 'The Great Lodge', 4, 36, 'x_lodge', 'marsh', 'A beaver lodge, begun by beavers. It is as high as a church now and has eleven ways in below the water, and some of what has been gnawed through to build it was not trees.'],
  ['tarcellars', 'The Tar Cellars', 4, 36, 'x_tarcellars', 'wood', 'Four generations of tar were laid down here in barrels to get better, as you would with wine. The hoops have gone and it has all run together in the dark, and learned to come when it hears a step.'],
  ['icebarn', 'The Ice Barn', 4, 37, 'x_icebarn', 'wood', 'Ice is cut from the meres each winter and packed in sawdust to last the summer. The newest is at the front. At the very back there is ice that nobody\'s grandfather remembers cutting, and there is somebody in it.'],
  ['upturned', 'The Upturned Fleet', 4, 37, 'x_upturned', 'hills', 'The ferry families bury their dead under their own boats, keel to the sky, in rows on a green hill. You are meant to knock before you lift one. A good many have been lifted from beneath.'],
  ['elevenlocks', 'The Flight of Eleven', 4, 38, 'x_eleven', 'hills', 'Eleven locks down one hillside, each with its own keeper\'s room in the wall of it. They still fill in order from the top, every dawn, and empty from the bottom, though the canal was never joined to anything.'],
  ['sevenhermits', 'The Seven Hermits', 4, 38, 'x_hermits', 'wood', 'Seven holy men came out here to be alone and could not agree which of them had thought of it first. They built seven chapels against each other, back to back. The argument can be heard from the shore.'],
  ['salmonstair', 'The Salmon Stair', 4, 39, 'x_salmon', 'hills', 'A stair of forty pools was cut through the rock so that salmon could get up past the falls. It worked very well. The salmon have stopped using it and what uses it now takes the pools four at a time.'],
  ['netloft', 'The Net Loft', 4, 39, 'x_netloft', 'wood', 'A shed a quarter of a mile long, where all of Alderstand hung its nets to dry. Spiders came for the flies, and stayed for the example. Nobody can say any longer which of it is net.'],
  ['ringedhouse', 'The Ringed House', 4, 40, 'x_ringed', 'marsh', 'A round house on an island that somebody made by hand, stone by stone, so as to be let alone. It has seven rings of stakes about it. All the points face in.'],
  ['owlgrange', 'The Owl Grange', 4, 40, 'x_owl', 'farm', 'A monks\' barn as long as an abbey, with an owl hole in each gable to keep the mice down. There are no mice. There are no monks. The owls have kept up the services.'],
  ['whetstones', 'The Whetstone Isle', 4, 41, 'x_whet', 'hills', 'The best sharpening stone in the realm comes from one small island, and every blade that was ever finished there was tried once on something. The quarrymen left in a hurry. The wheel has not stopped.'],
  ['standingwood', 'The Standing Wood', 5, 45, 'x_standing', 'wood', 'A pine wood was drowned standing when the weir was shut, and it is standing yet, forty feet down, with its needles on. Boats go over the top of it. On still days there is wind in it.'],
  ['oldraft', 'The Raft That Never Landed', 5, 46, 'x_oldraft', 'wood', 'They lashed nine hundred logs together, with a cabin and a cow, and set off for Boomgate in the spring of the great flood. It has grown a wood of its own since, and a street. It has never once touched the bank.'],
  ['lowmerrin', 'Low Merrin', 5, 46, 'x_merrin', 'marsh', 'One of the seven villages under the mere. Its people were told in good time and most of them came up the hill. It still has a market on the green, on the usual day, and the stalls are not short of custom.'],
  ['dragonposts', 'The Hall of Dragon Posts', 5, 47, 'x_dragon', 'wood', 'A king\'s hall made without one nail, and every post in it carved with a beast swallowing the next. There were forty posts when it was drawn by a monk. There are thirty-one, and they are fatter.'],
  ['divershouse', 'The Divers\' House', 5, 47, 'x_divers', 'marsh', 'When the valleys were drowned, men in leather and lead were paid to go down for the church plate. They built a house on the bottom, to save the walk. The bell at the top is still rung for air now and then.'],
  ['pikeshouse', 'The Pike\'s House', 5, 48, 'x_pike', 'marsh', 'Old Mother Tansley left her house to the pike in her pond, out of spite, and it was all quite legal. That was before the water rose. He has had it eighty years and has kept it up beautifully, and he has not stopped growing.'],
  ['wanderisle', 'The Island That Wanders', 5, 48, 'x_wander', 'marsh', 'An island of moss and roots with trees on it, that goes about. It was off Alderstand in the spring and it is here today. There is a door on the side that is usually turned away from you.'],
  ['potash', 'The Potash House', 5, 49, 'x_potash', 'wood', 'Whole hillsides were burned here for a barrel of white ash to make glass and soap. When the trees were gone they looked round for what else would burn. The fires are banked and the scales are out.'],
  ['timbertoll', 'The Timber Toll', 5, 49, 'x_timbertoll', 'farm', 'Every tenth log was the king\'s, and this is where it was taken. The king has been dead three hundred years and it has gone on being taken. The stack behind the house can be seen from Halfsteeple.'],
  ['kingfisher', 'The Kingfisher\'s Stair', 5, 50, 'x_kingfisher', 'wood', 'A round hole in a river bank, as a kingfisher digs, but a man can walk up it. It is floored with small white bones, very neatly, and a long way in there is a light of the most beautiful blue.'],
  ['longweir', 'The Long Weir', 6, 56, 'x_weir', 'hills', 'The wall that drowned seven valleys, a mile from end to end. It is hollow, for the gate men, with a stair and a lamp every forty paces. Lately somebody inside it has been letting out a little more than the book says.'],
  ['summerpalace', 'The Summer Palace', 6, 58, 'x_summer', 'marsh', 'It was built on a bog, against advice, and went down a floor in the first hundred years, so they built another on top. That was nine floors ago. The dancing is in the bottom one, where it always was.'],
  ['boatonhill', 'The Boat on the Hill', 6, 60, 'x_boathill', 'hills', 'A man was told in a dream how much water was coming, and he built for it, on the highest hill he could find. The valleys filled and stopped a mile short of him. He is not a man to waste a boat.'],
  ['candlepines', 'The Candle Pines', 6, 62, 'x_candle', 'wood', 'The lightning goes to these nine pines and to no others, and when it has been they burn at the top for a week with a small clear flame. Somebody has built a stair inside each. Somebody is waiting for the ninth.'],
  ['merrinminster', 'Merrin Minster', 7, 73, 'x_minster', 'marsh', 'The half steeple is only the top of it. Under the water the rest goes down and down, nave and quire and crypt, with all its lamps lit, and on feast days you can see from a boat that there is not a seat to be had.'],
  ['hundredthmere', 'The Hundredth Mere', 7, 74, 'x_hundredth', 'hills', 'Everybody says there are a hundred, and everybody who counts them gets ninety-nine. The last one has been found. It is underneath the others, and it is a good deal larger, and it is not yet full.'],
  ['fortykeels', 'The Hill of Forty Keels', 7, 75, 'x_keels', 'hills', 'A fleet rowed up the river once to take the whole of this country, and was let in, and the water was let out behind it. They buried it as it lay, forty ships and every man at his oar. The hill has begun to keep time.']
];
const S = (set, master, fams, title, o) => Object.assign({set, master, fams, title}, o || {});
export const MERES_SET = {
  chimneystair: S('undermere', 'nixen', ['nixen', 'drowned', 'gloom'], 'the Lady of the House', {given: 'Damaris', near: 'alderstand'}),
  sawpit: S('logworks', 'undead', ['undead', 'construct', 'brood'], 'the Bottom Man', {given: 'Kerf', near: 'boomgate'}),
  greatlodge: S('rootdeep', 'beast', ['beast', 'troll', 'lurker'], 'the Head of the Lodge', {given: 'Gnarl', near: 'tarhallow'}),
  tarcellars: S('forge', 'gloom', ['gloom', 'demon', 'fungal'], 'the Black Vintage', {art: 'tarmouth', given: 'Stannard', near: 'tarhallow'}),
  icebarn: S('frost', 'barrow', ['barrow', 'beast', 'wraith'], 'the First One Cut', {given: 'Isbert', near: 'boomgate'}),
  upturned: S('shiphowe', 'undead', ['undead', 'barrow', 'wraith'], 'the Last Fare', {art: 'keelrow', given: 'Wherriman', near: 'haulover'}),
  elevenlocks: S('sewer', 'drowned', ['drowned', 'construct', 'troll'], 'the Keeper of the Eleventh', {art: 'lockflight', given: 'Paddock', near: 'alderstand'}),
  sevenhermits: S('temple', 'crone', ['crone', 'undead', 'beast'], 'the Eighth Hermit', {given: 'Oswy', near: 'halfsteeple'}),
  salmonstair: S('seacave', 'lurker', ['lurker', 'beast', 'troll'], 'the One Going Up', {art: 'fallstair', given: 'Leaper', near: 'haulover'}),
  netloft: S('logworks', 'brood', ['brood', 'crone', 'beast'], 'the Mender', {given: 'Tangle', near: 'alderstand'}),
  ringedhouse: S('fort', 'troll', ['troll', 'beast', 'barrow'], 'the One Kept In', {art: 'crannog', given: 'Hodd', near: 'alderstand'}),
  owlgrange: S('temple', 'fey', ['fey', 'crone', 'beast'], 'the White Prior', {art: 'owlbarn', given: 'Tuwen', near: 'tarhallow'}),
  whetstones: S('quarry', 'construct', ['construct', 'giant', 'beast'], 'the Last Edge', {given: 'Keenan', near: 'haulover'}),
  standingwood: S('undermere', 'sylvan', ['sylvan', 'nixen', 'lurker'], 'the Forester Below', {given: 'Pinnock', near: 'halfsteeple'}),
  oldraft: S('logworks', 'undead', ['undead', 'sylvan', 'drowned'], 'the Raftmaster', {art: 'raftwood', given: 'Lashley', near: 'boomgate'}),
  lowmerrin: S('undermere', 'nixen', ['nixen', 'undead', 'drowned'], 'the Market Reeve', {given: 'Merrick', near: 'halfsteeple'}),
  dragonposts: S('logworks', 'wraith', ['wraith', 'barrow', 'beast'], 'the Fortieth Post', {given: 'Hroar', near: 'halfsteeple'}),
  divershouse: S('undermere', 'lurker', ['lurker', 'drowned', 'construct'], 'the Man on the Line', {given: 'Plumb', near: 'halfsteeple'}),
  pikeshouse: S('undermere', 'lurker', ['lurker', 'nixen', 'beast'], 'the Lawful Owner', {art: 'pondhouse', given: 'Lucius', near: 'alderstand'}),
  wanderisle: S('rootdeep', 'sylvan', ['sylvan', 'fungal', 'nixen'], 'the Pilot', {art: 'mossisle', given: 'Drift', near: 'boomgate'}),
  potash: S('forge', 'demon', ['demon', 'cultist', 'bound'], 'the Weigher', {given: 'Cinderby', near: 'tarhallow'}),
  timbertoll: S('fort', 'cultist', ['cultist', 'construct', 'undead'], 'the King\'s Tenth', {given: 'Tallis', near: 'boomgate'}),
  kingfisher: S('feyhall', 'fey', ['fey', 'nixen', 'beast'], 'the Blue Gentleman', {art: 'bankhole', given: 'Halcyon', near: 'tarhallow'}),
  longweir: S('crypt', 'construct', ['construct', 'drowned', 'nixen'], 'the Gate Man', {kind: 'vault', pave: 'tower', art: 'weirwall', given: 'Sluys', near: 'boomgate'}),
  summerpalace: S('crypt', 'bound', ['bound', 'undead', 'fungal'], 'the Dancing Master', {kind: 'vault', pave: 'reliquary', art: 'sunkpalace', given: 'Florian', near: 'boomgate'}),
  boatonhill: S('logworks', 'giant', ['giant', 'beast', 'cultist'], 'the Shipwright', {art: 'hillboat', given: 'Utnam', near: 'tarhallow'}),
  candlepines: S('feyhall', 'wraith', ['wraith', 'fey', 'demon'], 'the Ninth Flame', {art: 'candlepines', given: 'Tapir', near: 'tarhallow'}),
  merrinminster: S('undermere', 'nixen', ['nixen', 'drowned', 'bound'], 'the Bride of the Mere', {given: 'Merewen', near: 'halfsteeple'}),
  hundredthmere: S('seacave', 'gloom', ['gloom', 'lurker', 'demon'], 'the Hundredth', {art: 'merehole', given: 'Naught', near: 'halfsteeple'}),
  fortykeels: S('shiphowe', 'barrow', ['barrow', 'giant', 'wraith'], 'the Stroke Oar', {given: 'Harald', near: 'halfsteeple'})
};
/* where each picture stands from its waypoint */
export const MERES_OFF = {chimneystair: [-20, 14], sawpit: [18, -18], greatlodge: [16, -20], tarcellars: [-22, 12], icebarn: [20, 14], upturned: [18, 16], elevenlocks: [20, -14], sevenhermits: [-14, -22], salmonstair: [-22, -10], netloft: [20, -16], ringedhouse: [-22, 14], owlgrange: [18, -16], whetstones: [22, -10], standingwood: [14, -24], oldraft: [-18, 18], lowmerrin: [-20, -16], dragonposts: [-22, -12], divershouse: [-20, 16], pikeshouse: [-16, 20], wanderisle: [22, 12], potash: [16, 20], timbertoll: [-22, 12], kingfisher: [-20, -14], longweir: [4, 26], summerpalace: [-20, 16], boatonhill: [-20, -16], candlepines: [10, -26], merrinminster: [20, 14], hundredthmere: [-22, 10], fortykeels: [-22, 12]};
