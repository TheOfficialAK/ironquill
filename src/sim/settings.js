/* The dungeons' settings (iq-m5-067, the user's point 22: "more dungeons, each with its own design, theme and monsters,
   some above ground"; and the original plan's six biomes: the crypt, the sunken sewer, the deep mines, the old folk's
   ruins, the ashen forge and the frost vault). A setting is what a dungeon is made of and what lives in it: its walls,
   floor and light (view/world.js, view/ground.js, view/rockart.js), its weather, the monster families that breed there
   (sim/monsters.js directorRoster and bossSpec), the kinds of puzzle that fit it (sim/puzzles.js, by its art kind), and
   its picture on the realm map (view/realmart.js siteSprite). Five stand under the open sky (open: true): a ruined fort,
   an open quarry, an overgrown temple court, a wreck on the shore at low tide and a giant's barrow open to the sky; their
   floors are paving, turf and sand under daylight, their walls broken low, and the weather is the sky's.
   A leaf of the import graph (no imports), so the realm's tables can read it. The crypt is every older site's own. */

/* the families every older site breeds (in this order, so their rosters are as they always were) */
export const CORE_FAMS = ['undead', 'cultist', 'beast'];
/* each setting: name; open (above ground); fams (the families that live there, first the commonest) and famW (their
   weights for the master and the main family); kind (the art kind: the realm map's picture and the puzzles' fit); walls
   (the wall set, view/world.js) and floor (the ground's tone over the stone: [r, g, b, share]); outdoor ground (fk: the
   floor kinds of rooms and of the ways between, view/ground.js) and bg (the country round it); light (the air: underground
   ambient, or 'day'); words for the tips and the chronicle */
export const SETTINGS = {
  crypt:   {name: 'Crypt', open: false, fams: CORE_FAMS, famW: [3, 2, 1], kind: 'crypt', walls: 'crypt', floor: null,
    what: 'Tombs and vaults of the dead: dressed stone, candles and bones.', enter: null},
  sewer:   {name: 'Sunken sewer', open: false, fams: ['drowned', 'beast', 'cultist', 'lurker', 'gloom'], famW: [3, 2, 1, 2, 1], kind: 'sewer', walls: 'sewer', floor: [70, 96, 74, .26],
    what: 'Old brick drains under a town, half full of black water: the drowned walk them, and rats the size of dogs.', enter: 'down a slimed ladder into the old drains'},
  mine:    {name: 'Deep mine', open: false, fams: ['construct', 'beast', 'undead', 'gloom', 'brood', 'troll'], famW: [3, 2, 1, 2, 1, 1], kind: 'mine', walls: 'mine', floor: [96, 78, 58, .22],
    what: 'Shafts and galleries shored with timber, cut deep after ore: the old diggers\' iron guardians still keep them.', enter: 'down the shaft on the old ladders'},
  feyhall: {name: 'The Old Folk\'s halls', open: false, fams: ['fey', 'fungal', 'beast', 'sylvan', 'wraith', 'crone'], famW: [3, 2, 1, 2, 1, 1], kind: 'feyhall', walls: 'fey', floor: [120, 150, 120, .2],
    what: 'Pale halls under a hill, older than any kingdom: roots through the walls, lights that move on their own, and the fey who never left.', enter: 'through a door in the hillside that was not there yesterday'},
  forge:   {name: 'Ashen forge', open: false, fams: ['demon', 'construct', 'cultist', 'bound'], famW: [3, 2, 1, 2], kind: 'forge', walls: 'forge', floor: [92, 52, 40, .24],
    what: 'Forges under the ash hills where something other than iron was worked: cracked black stone, slag and embers.', enter: 'down the slag stair into the heat'},
  frost:   {name: 'Frost vault', open: false, fams: ['undead', 'construct', 'beast', 'barrow', 'wraith', 'giant'], famW: [3, 2, 1, 2, 1, 1], kind: 'vault', walls: 'frost', floor: [130, 156, 190, .22], frost: true,
    what: 'Vaults cut into the ice, where the cold keeps everything: the dead, their guardians, and the beasts that dig in the drifts.', enter: 'through the ice door, rime on every step'},
  fort:    {name: 'Ruined fort', open: true, fams: ['undead', 'cultist', 'beast', 'barrow', 'troll'], famW: [3, 2, 1, 2, 1], kind: 'fort', walls: 'fort', fk: [1, 4], bg: '#3a5a2c',
    what: 'A fort fallen to ruin under the open sky: broken curtain walls, a gate tower, the old garrison that never stood down.', enter: 'in through the broken gate'},
  quarry:  {name: 'Open quarry', open: true, fams: ['construct', 'beast', 'fungal', 'giant', 'troll'], famW: [3, 2, 1, 2, 1], kind: 'quarry', walls: 'quarry', fk: [5, 5], bg: '#6a6052',
    what: 'A quarry worked open to the sky, its terraces cut in steps: the stone it gave walks now, and things nest in the spoil.', enter: 'down the cart road into the pit'},
  temple:  {name: 'Overgrown temple court', open: true, fams: ['fungal', 'fey', 'beast', 'sylvan', 'crone', 'brood'], famW: [3, 2, 1, 2, 1, 1], kind: 'temple', walls: 'temple', fk: [1, 4], bg: '#2e4a26',
    what: 'The courts of a temple the woods took back: pale paving split by roots, statues in ivy, and things growing that should not.', enter: 'through the ivy at the old court gate'},
  wreck:   {name: 'Wreck at low tide', open: true, fams: ['drowned', 'beast', 'undead', 'lurker', 'wraith'], famW: [3, 2, 1, 2, 1], kind: 'wreck', walls: 'wreck', fk: [2, 5], bg: '#5a5a48',
    what: 'A great ship broken on the shore, her decks and holds open to the sky when the tide is out: the drowned crew still keep her.', enter: 'across the wet sand at low tide'},
  giant:   {name: 'Giant\'s barrow', open: true, fams: ['undead', 'construct', 'beast', 'barrow', 'giant'], famW: [3, 2, 1, 2, 2], kind: 'giant', walls: 'giant', fk: [1, 4], bg: '#3e5230', bossBig: 1.25,
    what: 'A barrow raised for a giant, its roof long fallen in so its stone chambers lie open to the sky: everything in it is built to a giant\'s size.', enter: 'down between the great kerb stones'},
  /* the epic quests' own (E4; docs/designs/epic-quests.md): met only on an epic's stretches, never at a realm site (epic:
     true; no SITE_SET entry names them), so no ordinary contract changes. The puzzles that belong to them fit only here
     (sim/puzzles.js PUZZLES[].only) */
  karrow:  {name: 'The Mattock Kings\' halls', open: false, epic: true, fams: ['lightless', 'construct', 'drowned'], famW: [4, 2, 1], kind: 'karrow', walls: 'karrow', floor: [92, 84, 76, .2],
    what: 'The Mattock Kings\' under-kingdom: halls cut from the living rock in great square blocks, lamp niches by the hundred, iron doors and deep sluices. The Lightless hunt it now; the kings\' iron guardians still keep watch.', enter: 'down the great stair under the mountain',
    how: 'Only on Karrowdeep\'s epic (The Long Dark): when the Company takes it up and reaches the halls, the Long Dark\'s stretches are of this setting.'},
  tenement: {name: 'The Long Row', open: false, epic: true, fams: ['kept', 'poured'], famW: [6, 1], kind: 'tenement', walls: 'tenement', floor: [70, 74, 92, .2],
    what: 'Streets of workers\' houses built inside a mountain, stair over stair and never a sky: soot-black fronts, washing on the lines, lamps still lit by whoever lives there.', enter: 'down the stair the day shift used',
    how: 'Only in the legendary dungeon of the Cinder Reach.'},
  rimeice: {name: 'The blue ice caves', open: false, epic: true, frost: true, fams: ['rimeborn', 'crag'], famW: [3, 2], kind: 'icecave', walls: 'ice', floor: [150, 176, 206, .26],
    what: 'Caves in a glacier, their walls blue ice you can see a little way into, the floor frozen meltwater and drifted snow, icicles over every opening.', enter: 'in under a lip of blue ice',
    how: 'Only on the epics of the snowfields and the High Fells: a stretch through the ice.'},
  weald:   {name: 'The blighted weald', open: true, epic: true, fams: ['blight', 'fungal'], famW: [4, 2], kind: 'weald', walls: 'weald', fk: [1, 4], bg: '#2a3022',
    what: 'The ruins of an old forest hall half swallowed by the Deepweald: broken walls held in roots as thick as a man, grey moss, rot on the stones and the light coming down green and dim.', enter: 'in between two roots the height of a house',
    how: 'Only on the Deepweald\'s epic: its stretches through the blighted ruins.'},
  fells:   {name: 'The high ledges', open: true, epic: true, fams: ['crag', 'rimeborn'], famW: [4, 2], kind: 'fells', walls: 'fells', fk: [5, 5], bg: '#9aa6b4',
    what: 'Ledges, passes and shelves of the High Fells under the open sky: bare grey rock in beds, snow lying in the hollows, cairns where the old roads went, and the drop never far.', enter: 'up the last of the path onto the ledges',
    how: 'Only on the High Fells\' epic: its stretches over the ledges and passes.'}};
/* the north's own eight (M6.8; docs/designs/north-design.html, "Twelve northern settings"): met only in the north's
   dungeons (sim/northdungeons.js), each its families (a northern site may name its own, SITE_SET[].fams), walls
   (view/wallart.js), floor, air (view/settinglook.js) and picture on the realm map (view/realmart.js); the four epic
   settings above are opened to the north's ordinary dungeons too, their epic puzzles kept to their own country */
Object.assign(SETTINGS, {
  crater:   {name: 'Starfall crater', open: true, fams: ['shard', 'construct', 'aurora'], famW: [4, 2, 1], kind: 'crater', walls: 'crater', fk: [0, 5], bg: '#6a3e34',
    what: 'A crater glassed by a falling star under the open sky: bowls of black glass, upthrust plates of red rock, skyiron spikes standing out of the ground and a glow from somewhere below.', enter: 'down over the lip of glass into the bowl'},
  rootdeep: {name: 'The rootdeep', open: false, fams: ['beetle', 'fungal', 'blight', 'brood'], famW: [4, 2, 2, 1], kind: 'rootdeep', walls: 'rootdeep', floor: [96, 72, 44, .24],
    what: 'Tunnels through the roots of the Deepweald\'s giant trees, roots as wide as roads for walls, lit by amber sap weeping from them and fungus glowing in the damp.', enter: 'down between two roots into the earth'},
  canopy:   {name: 'Canopy ruins', open: true, fams: ['storm', 'sylvan', 'beetle', 'blight', 'moon'], famW: [3, 2, 2, 1, 1], kind: 'canopy', walls: 'canopy', fk: [2, 2], bg: '#22301c',
    what: 'The Wealdkin\'s fallen tree-halls high in the crowns of the giants: walkways of old planks along the boughs, grown halls of living timber and the long drop always below.', enter: 'up the rope ladders into the crowns'},
  eyrie:    {name: 'Eyrie cliffs', open: true, fams: ['storm', 'crag', 'giant', 'troll'], famW: [4, 2, 1, 1], kind: 'eyrie', walls: 'eyrie', fk: [0, 5], bg: '#8c949e',
    what: 'A cliff face of nests, ledges and rope ways under the open sky, where the wind is part of the fight and the bones of what the nests were fed lie in every hollow.', enter: 'up the cut steps onto the first ledge'},
  icecity:  {name: 'The ice-locked city', open: false, frost: true, fams: ['gaunt', 'rimeborn', 'construct', 'aurora', 'barrow'], famW: [4, 3, 1, 1, 1], kind: 'icecity', walls: 'icecity', floor: [150, 176, 206, .26],
    what: 'Streets and houses of an old northern city held in blue ice: carved doorways and hall fronts seen through a hand\'s depth of ice, room after room under the sheet.', enter: 'in through a door cut in the glacier\'s face'},
  shiphowe: {name: 'The ship-howe', open: false, fams: ['gaunt', 'barrow', 'undead', 'drowned'], famW: [3, 3, 1, 1], kind: 'shiphowe', walls: 'shiphowe', floor: [110, 92, 70, .22],
    what: 'A longship buried under a mound with its jarl and crew: her strakes and ribs the long hall\'s walls, her oar-benches and shields where the crew sat, turf and stone heaped over all.', enter: 'down through the mound\'s stone door'},
  seacave:  {name: 'Sea caves', open: false, fams: ['finfolk', 'drowned', 'lurker', 'beast'], famW: [4, 2, 2, 1], kind: 'seacave', walls: 'seacave', floor: [76, 96, 102, .24],
    what: 'Tidal caves in the skerries, wave-worn and hung with weed, flooding and draining as the sea breathes, the Finfolk\'s stores and shrines in their dry chambers.', enter: 'in at low water through the cave mouth'},
  lightsring: {name: 'The lights ring', open: true, fams: ['aurora', 'moon', 'wraith', 'rimeborn'], famW: [4, 2, 1, 1], kind: 'lightsring', walls: 'lightsring', fk: [1, 4], bg: '#c8d4e2',
    what: 'A circle of frost-split standing stones on the snow, where the northern lights come down to the ground and the snow shines green and violet under them.', enter: 'in between the outer stones'}});
/* the White Downs' own two (sim/downs.js): met only there */
Object.assign(SETTINGS, {
  chalk:   {name: 'Chalk galleries', open: false, fams: ['chalkborn', 'beast', 'brood', 'fungal'], famW: [4, 2, 1, 1], kind: 'chalk', walls: 'chalk', floor: [186, 182, 168, .24],
    what: 'Galleries dug through the white chalk of the Downs, bright as a church by one candle: black bands of flint running along the walls, pick marks as fresh as the day they were cut, and every footprint showing.', enter: 'down a shaft in the turf, hand under hand'},
  banks:   {name: 'Ring banks', open: true, fams: ['barrow', 'chalkborn', 'undead', 'troll'], famW: [3, 3, 1, 1], kind: 'banks', walls: 'banks', fk: [4, 4], bg: '#5f7a3a',
    what: 'Rings and streets of old turf banks under the open sky, chalk showing white where the sheep have worn them, with a ditch before each and one way in that nobody would choose.', enter: 'in through the gap in the bank'}});
/* the Grey Sound's own two (sim/sound.js) */
Object.assign(SETTINGS, {
  staithe: {name: 'Staithes', open: true, fams: ['heronkin', 'drowned', 'wraith', 'fey'], famW: [4, 2, 1, 1], kind: 'staithe', walls: 'staithe', fk: [2, 2], bg: '#46564c',
    what: 'Landings and boardwalks out over the marsh under an open sky, one plank wide in places: black water between the boards, posts with the tide marked up them in weed, and mist that comes to about the knee.', enter: 'out along the boards from the bank'},
  saltern: {name: 'Salt halls', open: false, fams: ['construct', 'heronkin', 'gloom', 'undead'], famW: [3, 2, 2, 1], kind: 'saltern', walls: 'saltern', floor: [176, 172, 170, .22],
    what: 'Halls white with salt from floor to roof, long iron pans on brick hearths and pillars left standing to hold the hill up. It crunches underfoot, it stings in every scratch, and nothing in there has ever gone off.', enter: 'in by the brine door'}});
export const NORTH_SETS = new Set(['crater', 'rootdeep', 'canopy', 'eyrie', 'icecity', 'shiphowe', 'seacave', 'lightsring', 'karrow', 'rimeice', 'weald', 'fells']);
export const settingOf = s => SETTINGS[(s && s.set) || 'crypt'] || SETTINGS.crypt;
export const isOpenAir = s => !!settingOf(s).open;
/* the sites and their settings: the new ones (iq-m5-067) breed their setting's families; older ones keep the families they
   always had and take only the setting's look (look: true) */
export const SITE_SET = {
  brackley: {set: 'fort'}, gorsedown: {set: 'quarry'}, hobhollow: {set: 'feyhall'}, wendel: {set: 'temple'}, merrow: {set: 'wreck'}, sinks: {set: 'sewer'},
  ravenscar: {set: 'fort'}, sumps: {set: 'sewer'}, weeping: {set: 'temple', master: 'crone'}, coldiron: {set: 'mine', master: 'brood'}, emberforge: {set: 'forge'}, giantsbarrow: {set: 'giant'},
  rimevault: {set: 'frost'}, hollowkings: {set: 'mine'}, underhill: {set: 'feyhall'}, palethrone: {set: 'frost'},
  saltwatch: {set: 'fort'}, locks: {set: 'sewer'}, seasaint: {set: 'temple'}, sulphur: {set: 'mine'}, greyscar: {set: 'quarry', master: 'troll'}, winter: {set: 'feyhall'},
  brimstone: {set: 'forge', master: 'bound'}, wolfsgate: {set: 'fort'}, gannet: {set: 'wreck'}, howe: {set: 'giant'},
  /* the south filled, SF1 (17 Nov): the Heartland's own (near: the town it stands by, which the policing measures it from;
     the three crypts are crypt-built, as the older sites are, so they have no entry) */
  drains: {set: 'sewer', master: 'lurker', near: 'highmoor'}, harrowgate: {set: 'fort', master: 'barrow', near: 'highmoor'}, chalkkings: {set: 'giant', master: 'giant', near: 'highmoor'},
  hesk: {set: 'temple', master: 'sylvan', near: 'highmoor'}, warren: {set: 'feyhall', near: 'thornby'}, hangingwood: {set: 'feyhall', master: 'crone', near: 'thornby'},
  ashquarry: {set: 'quarry', near: 'ashcombe'},
  /* the south filled, SF2 to SF4 (17 Nov): the coast, the quiet villages, the Gloamfen and the Cinder Reach (the two
     crypts, Hrimgard Barrows and the Eel-Kings' Mound, crypt-built with no entry, as SF1's); each master its own of the
     setting's families where its grade allows it (sim/monsters.js bossSpec reads famGrade) */
  wreckerscove: {set: 'wreck', near: 'gullhaven'}, smugrun: {set: 'sewer', master: 'cultist', near: 'gullhaven'}, gulllight: {set: 'fort', master: 'troll', near: 'gullhaven'},
  brinecaves: {set: 'mine', master: 'beast', near: 'saltmere'}, tidewall: {set: 'fort', near: 'saltmere'}, saltworks: {set: 'sewer', master: 'gloom', near: 'saltmere'}, chantry: {set: 'temple', master: 'fey', near: 'saltmere'},
  mbhollows: {set: 'feyhall', master: 'sylvan', near: 'millbrook'}, millrace: {set: 'sewer', master: 'beast', near: 'varrowmill'}, brede: {set: 'temple', master: 'brood', near: 'varrowmill'},
  mwatch: {set: 'fort', master: 'barrow', near: 'morrandt'}, icecaves: {set: 'frost', master: 'wraith', near: 'coldwater'}, stairkings: {set: 'frost', master: 'giant', near: 'hrimgard'},
  decoy: {set: 'wreck', master: 'lurker', near: 'fenwick'}, priory: {set: 'temple', near: 'fenwick'}, ashbypit: {set: 'mine', master: 'undead', near: 'ashby'},
  clinker: {set: 'mine', master: 'troll', near: 'cinderhold'}, assayvaults: {set: 'forge', master: 'construct', near: 'cinderhold'},
  /* older sites that took a setting's look (look: true) keep their named master and its balance (sim/monsters.js bossSpec
     reads the terrain as before), but since iq-m5-067d (the user, 1 Nov: "update the monsters accordingly") breed what
     fits the setting mixed with what they always had (fams, commonest first, always with the family of the master it keeps): iron guardians and growths in the mines,
     the forges' demons and engines among the slag kings' dead, the drowned in the capital's flooded cellars */
  emberdeep: {set: 'mine', look: true, fams: ['construct', 'cultist', 'undead', 'fungal', 'gloom']},      // a mine that broke into a burning crypt, held by the Cult
  hollowmere: {set: 'mine', look: true, fams: ['fungal', 'construct', 'beast', 'gloom', 'brood']},       // a shaft older than the realm: the growths of the deep
  frostvault: {set: 'frost', look: true, fams: ['undead', 'construct', 'beast', 'wraith', 'barrow']},      // the deepest cold: the dead, their guardians, the drift beasts
  whiteveil: {set: 'frost', look: true, fams: ['undead', 'construct', 'beast', 'wraith', 'giant']},
  slagkings: {set: 'forge', look: true, fams: ['construct', 'cultist', 'demon', 'undead', 'bound']},      // kings buried in slag, their iron and the fire under it
  blackpyre: {set: 'forge', look: true, fams: ['cultist', 'demon', 'undead', 'bound']},         // the Cult's pyre and what it called up
  highvault: {set: 'sewer', look: true, fams: ['drowned', 'undead', 'beast', 'lurker']}};        // the plague cellars, flooded
/* the families a site breeds, commonest first (an older site without a setting: the three it always had) */
/* the older crypt-built sites breed, beside the three they always had, what their country holds (iq-m5-081): barrow dead
   in the hills and the farmland, forest spirits, crones and spiders in the woods, lurkers, wisp-mothers and crones in the
   marshes, bound spirits and the Sightless in the Ash Reach, giants, trolls and ice wraiths in the peaks (each from its own
   grade, sim/monsters.js famGrade; the masters these sites keep are unchanged) */
export const TERRAIN_FAMS = {farm: ['barrow', 'brood'], wood: ['sylvan', 'crone', 'brood'], marsh: ['lurker', 'wraith', 'crone'], hills: ['barrow', 'troll', 'giant'], ash: ['bound', 'gloom'], peaks: ['giant', 'troll', 'wraith']};
export const famsOf = s => { const e = s && SITE_SET[s.id]; return !e ? (s && !s.family && TERRAIN_FAMS[s.terrain] ? CORE_FAMS.concat(TERRAIN_FAMS[s.terrain]) : CORE_FAMS) : e.look ? e.fams || CORE_FAMS : e.fams || SETTINGS[e.set].fams; };      /* (a northern site may name its own: sim/northdungeons.js, M6.8) */
/* the element a setting's cold or heat leans its monsters to (sim/monsters.js directorRoster): frost vaults frost, the
   forges fire, the sewers poison; only where the family already has that element */
export const LEAN = {frost: 'frost', forge: 'fire', sewer: 'poison', icecity: 'frost', rimeice: 'frost', crater: 'fire', seacave: 'frost'};
export const leanOf = s => { const e = s && SITE_SET[s.id]; return e ? LEAN[e.set] || null : null; };
/* the Hundred Meres' own two (sim/meres.js) */
Object.assign(SETTINGS, {
  undermere: {name: 'Halls under the water', open: false, fams: ['nixen', 'drowned', 'lurker', 'gloom'], famW: [4, 2, 2, 1], kind: 'undermere', walls: 'undermere', floor: [92, 118, 112, .2],
    what: 'House walls, streets and garden paths at the bottom of a mere, with the water standing overhead like a ceiling and staying there. The light comes down green and never keeps still. Everything is dry until you touch it.', enter: 'down through the skin of the water'},
  logworks: {name: 'Timber halls', open: false, fams: ['undead', 'brood', 'construct', 'sylvan'], famW: [2, 2, 2, 2], kind: 'logworks', walls: 'logworks', floor: [168, 134, 88, .2],
    what: 'Halls laid up out of whole pines, one log on another, with the bark left on. Sawdust to the ankle, resin running down the walls like candle grease, and a creak a little after every step, as if somebody were being polite and waiting.', enter: 'in under the log gate'}});
