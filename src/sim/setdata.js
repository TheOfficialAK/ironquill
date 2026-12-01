/* Item sets (iq-m5-217, the equipment spec's G5, decision 7A, signed off 7 Nov: "all as recommended"): six sets of four
   pieces, one for each region with dungeons of Grade V and over, and the wanderers' for anyone. Each leans to two
   callings (the wanderers' to every one), has a two-piece bonus (a stat or two) and a four-piece bonus (a set power,
   played by the fight as a legendary's is: sim/run.js pwSet), a home region whose Grade V and harder dungeons drop its
   pieces now and then, and its own quest in one of them, where bad-luck protection applies (sim/sets.js). Set pieces
   sit in the legendary band, drawn in sea-green on the card, and each set has its own trim and colour on the hero
   (tools/art/sets217.py). Pure data: imported by sim/items.js and sim/powers.js, so it imports nothing.
   iq-m5-302 (the Armoury Plan's G6): each set belongs to a type of hero (sim/types.js), not to two callings; the old
   six took the type their two callings share and only widened. `also` keeps a calling an old set had by name where its
   two callings crossed types (the Rimewalker for bards, the Dawn Choir for mages); `was` the callings it had before, for
   the policing and its canary (no calling may lose a bonus it had). A set power's callings read 'type:<type>|<also>'.
   Each set: name, region (null: anywhere), type (null: anyone), also, was, armour kind of its armour pieces, its quest's dungeon and title,
   the two-piece bonus {stat: value}, the four-piece power's id (SET_POWERS below), and its pieces [slot, name, icon key]
   (the icon key the base icon the art recolours: tools/art/sets217.py reads the same table). */
export const SETS = {
  oath:   {name: 'The Oathbound', region: 'vellmarch', type: 'front', was: ['knight', 'paladin'], armour: 'plate', quest: 'sixthdawn', title: 'The Oathbound Hoard',
    two: {hp: .06, armour: .03}, power: 'set_oath', col: '#5a7fb0',
    tale: 'Knights of the old Vellmarch swore on these and were buried in them. The barrows of Sixth Dawn keep the rest.',
    pieces: [['helm', 'Oathbound Helm', 'helm_plate'], ['chest', 'Oathbound Cuirass', 'chest_plate'], ['amulet', 'Oathbound Seal', 'amulet_talisman'], ['ring', 'Oathbound Signet', 'ring_signet']]},
  fen:    {name: 'The Fenwitch\'s Weeds', region: 'gloamfen', type: 'caster', was: ['mage', 'warlock'], armour: 'cloth', quest: 'mirefane', title: 'The Fenwitch\'s Last Bower',
    two: {dmg: .05, cdr: .04}, power: 'set_fen', col: '#4f7448',
    tale: 'A fen witch sank with her finery a hundred years ago. Mirefane\'s black water gives back a piece of it now and then.',
    pieces: [['helm', 'Fenwitch\'s Cowl', 'helm_cloth'], ['gloves', 'Fenwitch\'s Wraps', 'gloves_cloth'], ['amulet', 'Fenwitch\'s Charm', 'amulet_amulet'], ['trinket', 'Fenwitch\'s Knucklebone', 'trinket_charm']]},
  cinder: {name: 'The Cinderborn', region: 'cinder', type: 'slayer', was: ['berserker', 'rogue'], armour: 'leather', quest: 'emberdeep', title: 'The Cinderborn Forge',
    two: {aspd: .05, crit: .02}, power: 'set_cinder', col: '#b8401a',
    tale: 'Raiders out of the Cinder Reach wore hides cured in the vents. Their forge lies somewhere under Emberdeep.',
    pieces: [['chest', 'Cinderborn Jerkin', 'chest_leather'], ['gloves', 'Cinderborn Bracers', 'gloves_leather'], ['boots', 'Cinderborn Treads', 'boots_leather'], ['ring', 'Cinderborn Band', 'ring_band']]},
  rime:   {name: 'The Rimewalker', region: 'frostspine', type: 'hunter', also: ['bard'], was: ['ranger', 'bard'], armour: 'leather', quest: 'rimehold', title: 'The Rimewalker\'s Cairn',
    two: {crit: .025, move: .04}, power: 'set_rime', col: '#9cb8cc',
    tale: 'The first to cross the Frostspine left their kit in the ice for whoever came after. Rimehold has kept most of it.',
    pieces: [['helm', 'Rimewalker Hood', 'helm_leather'], ['boots', 'Rimewalker Boots', 'boots_leather'], ['amulet', 'Rimewalker Torc', 'amulet_pendant'], ['trinket', 'Rimewalker\'s Horn', 'trinket_token']]},
  dawn:   {name: 'The Dawn Choir', region: 'heartland', type: 'mender', also: ['mage'], was: ['cleric', 'mage'], armour: 'cloth', quest: 'seasaint', title: 'The Dawn Choir\'s Vestry',
    two: {heal: .07, ward: .06}, power: 'set_dawn', col: '#d8c8a8',
    tale: 'A choir sang the sun up over the capital for three hundred years. Its vestry fell into the Sea Saint\'s keeping.',
    pieces: [['chest', 'Dawn Choir Vestment', 'chest_cloth'], ['boots', 'Dawn Choir Sandals', 'boots_cloth'], ['amulet', 'Dawn Choir Pendant', 'amulet_pendant'], ['ring', 'Dawn Choir Ring', 'ring_ring']]},
  way:    {name: 'The Wayfarer\'s Tokens', region: null, type: null, was: null, armour: null, quest: 'quietbells', title: 'The Wayfarer\'s Road',
    two: {hp: .05, find: .03}, power: 'set_way', col: '#3aa08a',
    tale: 'Tokens a wandering company handed down, one to each new hand. They turn up anywhere; the last were lost at Quiet Bells.',
    pieces: [['amulet', 'Wayfarer\'s Pendant', 'amulet_pendant'], ['ring', 'Wayfarer\'s Ring', 'ring_ring'], ['ring', 'Wayfarer\'s Band', 'ring_band'], ['trinket', 'Wayfarer\'s Coin', 'trinket_coin']]},
  /* ---- iq-m5-353, the Armoury Plan's G10: eleven epic sets of three, early goals at Grades II to IV from rank E. Two
     pieces give a stat, all three a small effect (about half a legendary power). rar 'epi' (the epic band's power and
     three affixes); grades: the masters whose dungeons drop them; src 'any' a set any master of those grades may drop. */
  watch:  {name: 'The Greywater Watch', rar: 'epi', grades: [2, 4], rank: 'E', region: 'vellmarch', type: 'front', armour: 'plate', quest: 'palewatch', title: 'The Old Watch-House',
    two: {hp: .03, armour: .02}, power: 'set_watch', col: '#3c5c8c',
    tale: 'Greywater\'s watch once kept the Pale Watch tower as an outpost. When the dead took it, the watchmen\'s kit stayed with them.',
    pieces: [['helm', 'Watch Kettle Hat', 'helm_plate'], ['chest', 'Watch Coat', 'chest_plate'], ['boots', 'Watch Boots', 'boots_plate']]},
  saltoil: {name: 'The Saltwatch Oilskins', rar: 'epi', grades: [2, 4], rank: 'E', region: 'heartland', type: 'front', armour: 'leather', quest: 'saltwatch', title: 'The Wreckers\' Locker',
    two: {hp: .04}, power: 'set_saltoil', col: '#c8a23a',
    tale: 'The coastguard\'s oilskins, stiff with tar and salt. The wreckers who took the Saltwatch kept them in a locker below the lamp.',
    pieces: [['helm', 'Saltwatch Sou\'wester', 'helm_leather'], ['chest', 'Saltwatch Oilskin', 'chest_leather'], ['boots', 'Saltwatch Sea-Boots', 'boots_leather']]},
  wolves: {name: 'The Road Wolves\' Colours', rar: 'epi', grades: [2, 4], rank: 'E', region: 'vellmarch', type: 'slayer', armour: 'leather', quest: 'gallows', title: 'The Road Wolves\' Hoard',
    two: {aspd: .03}, power: 'set_wolves', col: '#8a2a22',
    tale: 'A band of highwaymen who wore a red rag at the arm and a wolf\'s tooth at the neck. They were hanged at Gallows Hill; their kit went down into the vault with them.',
    pieces: [['helm', 'Wolf\'s Half-Mask', 'helm_leather'], ['gloves', 'Wolf\'s Bracers', 'gloves_leather'], ['trinket', 'Wolf\'s Tooth', 'trinket_token']]},
  reed:   {name: 'The Reedcutter\'s Garb', rar: 'epi', grades: [2, 4], rank: 'E', region: 'gloamfen', type: 'slayer', armour: 'leather', quest: 'reedcrypt', title: 'The Reedcutter\'s Last Bundle',
    two: {move: .04}, power: 'set_reed', col: '#6a7a3a',
    tale: 'The fen\'s reedcutters go out in waxed jerkins and waders and come back with eels and stories. One did not come back; Reedmarsh Crypt has his things.',
    pieces: [['helm', 'Reedcutter\'s Hat', 'helm_leather'], ['chest', 'Reedcutter\'s Jerkin', 'chest_leather'], ['boots', 'Reedcutter\'s Waders', 'boots_leather']]},
  poacher: {name: 'The Poacher\'s Lot', rar: 'epi', grades: [2, 4], rank: 'E', region: 'heartland', type: 'hunter', armour: 'leather', quest: 'barrowdown', title: 'The Poacher\'s Cache',
    two: {crit: .02}, power: 'set_poacher', col: '#5a6a34',
    tale: 'A poacher hid from the lords\' keepers in the barrows on the downs, and hid his kit there when they caught him.',
    pieces: [['helm', 'Poacher\'s Cap', 'helm_leather'], ['gloves', 'Snare-Wire Gloves', 'gloves_leather'], ['boots', 'Poacher\'s Soft Boots', 'boots_leather']]},
  candle: {name: 'The Candle Scholars', rar: 'epi', grades: [2, 4], rank: 'E', region: 'heartland', type: 'caster', armour: 'cloth', quest: 'highvault', title: 'The Scholars\' Carrel',
    two: {cdr: .03}, power: 'set_candle', col: '#4a3a6a',
    tale: 'Students of the capital who read through the night in the Undervault\'s old archive. They left in a hurry when the archive woke.',
    pieces: [['helm', 'Scholar\'s Skullcap', 'helm_cloth'], ['gloves', 'Ink-Stained Wraps', 'gloves_cloth'], ['trinket', 'Candle-Stub Charm', 'trinket_charm']]},
  boglamp: {name: 'The Bog-Lantern Charms', rar: 'epi', grades: [2, 4], rank: 'E', region: 'gloamfen', type: 'caster', armour: 'cloth', quest: 'blackwater', title: 'The Lantern-Wife\'s Hut',
    two: {dmg: .03}, power: 'set_boglamp', col: '#5a8a4a',
    tale: 'The fen\'s lantern-wives hung charms to lead the drowned astray. One of them sank with hers in the Blackwater.',
    pieces: [['helm', 'Bog-Lantern Cowl', 'helm_cloth'], ['ring', 'Eel-Bone Ring', 'ring_band'], ['trinket', 'Bog-Lantern Charm', 'trinket_relic']]},
  pilgrim: {name: 'The Pilgrim\'s Habit', rar: 'epi', grades: [2, 4], rank: 'E', region: 'vellmarch', type: 'mender', armour: 'cloth', quest: 'wendel', title: 'The Pilgrims\' Chest',
    two: {heal: .04}, power: 'set_pilgrim', col: '#8a7a58',
    tale: 'Pilgrims on the old Way left their hats and tokens at Saint Wendel\'s Court in thanks. A stamp in the scrip still opens the way to them.',
    pieces: [['helm', 'Pilgrim\'s Hat', 'helm_cloth'], ['boots', 'Pilgrim\'s Sandals', 'boots_cloth'], ['amulet', 'Scallop Token', 'amulet_pendant']]},
  vigil:  {name: 'The Gravekeeper\'s Vigil', rar: 'epi', grades: [2, 4], rank: 'E', region: 'vellmarch', type: 'mender', armour: 'cloth', quest: 'thornfield', title: 'The Sexton\'s Lodge',
    two: {heal: .04}, power: 'set_vigil', col: '#5a5a6a',
    tale: 'The gravekeepers of Thornfield kept a lamp lit by the newest grave all night. Their lodge is in the ossuary now.',
    pieces: [['chest', 'Gravekeeper\'s Stole', 'chest_cloth'], ['gloves', 'Gravedigger\'s Gloves', 'gloves_cloth'], ['trinket', 'Sexton\'s Lantern', 'trinket_relic']]},
  pennies: {name: 'The Low Kings\' Pennies', rar: 'epi', grades: [2, 4], rank: 'E', region: 'vellmarch', type: null, armour: null, quest: 'lowkings', title: 'The Low Kings\' Grave-Goods',
    two: {find: .03}, power: 'set_pennies', col: '#a88a3a',
    tale: 'The Low Kings were buried with a penny for the ferryman, a ring and a chain. Robbers have been at their rest ever since.',
    pieces: [['trinket', 'Low King\'s Penny', 'trinket_coin'], ['ring', 'Low King\'s Ring', 'ring_signet'], ['amulet', 'Low King\'s Chain', 'amulet_talisman']]},
  militia: {name: 'The Militia\'s Colours', rar: 'epi', grades: [2, 4], rank: 'E', region: null, src: 'any', type: null, armour: null, quest: 'catacombs', title: 'The Militia\'s Muster-Box',
    two: {hp: .03}, power: 'set_militia', col: '#7a3a3a',
    tale: 'Every town\'s militia wears a badge in its colours. When a muster fails, the badges go down into the dark with the dead.',
    pieces: [['trinket', 'Militia Badge', 'trinket_token'], ['amulet', 'Militia Cockade', 'amulet_talisman'], ['ring', 'Militia Ring', 'ring_ring']]},
  /* ---- G17: three new legendary sets of the south, four pieces, Grade V and up */
  slag:   {name: 'The Slag Kings\' Harness', region: 'cinder', type: 'front', armour: 'plate', quest: 'slagkings', title: 'The Slag Kings\' Armoury',
    two: {armour: .04, hp: .04}, power: 'set_slag', col: '#7a3a1a',
    tale: 'The Slag Kings forged their harness from the furnace\'s own run-off and wore it hot. Their hall under the slag keeps it still.',
    pieces: [['helm', 'Slag-Iron Helm', 'helm_plate'], ['chest', 'Furnace Cuirass', 'chest_plate'], ['gloves', 'Rivet Gauntlets', 'gloves_plate'], ['boots', 'Slag Kings\' Sabatons', 'boots_plate']]},
  gravelord: {name: 'The Grave-Lord\'s Regalia', region: 'vellmarch', type: 'caster', armour: 'cloth', quest: 'kingsgrave', title: 'The Grave-Lord\'s Barrow',
    two: {dmg: .05, cdr: .03}, power: 'set_gravelord', col: '#3a4a3a',
    tale: 'A barrow-lord of the old Vellmarch held court among his dead. His crown and shroud lie in the deepest barrow of Kingsgrave.',
    pieces: [['helm', 'Barrow Crown', 'helm_cloth'], ['chest', 'Shroud-Robe', 'chest_cloth'], ['amulet', 'Grave-Lord\'s Torc', 'amulet_talisman'], ['ring', 'Grave-Lord\'s Ring', 'ring_signet']]},
  wintercourt: {name: 'The Winter Court\'s Grace', region: 'frostspine', type: 'mender', armour: 'cloth', quest: 'winter', title: 'The Winter Court\'s Wardrobe',
    two: {heal: .06, ward: .05}, power: 'set_wintercourt', col: '#a8c8e0',
    tale: 'The ladies of the Winter Court wore frost-silk and snow-pearl and never felt the cold. Their wardrobe froze shut with the court.',
    pieces: [['helm', 'Rime Circlet', 'helm_cloth'], ['chest', 'Winter Mantle', 'chest_cloth'], ['gloves', 'Frost-Silk Gloves', 'gloves_cloth'], ['ring', 'Snow-Pearl Ring', 'ring_ring']]},
  /* ---- G16: the Rift sets, four pieces, from the Hollow Rifts only (src 'rift': a Rift's sure piece now and then; each
     themed season leans to one, `season`, and each comes round again every year). Their powers read the floor's conditions. */
  riftward: {name: 'The Riftwarden\'s Plates', src: 'rift', season: 'frost', region: null, type: 'front', armour: 'plate', quest: null, title: 'The Riftwarden\'s Plates',
    two: {armour: .03, hp: .05}, power: 'set_riftward', col: '#5a4a8a',
    tale: 'Plates of iron that the Rifts\' own air has turned dull violet. Whoever wore them held a tear shut with their back.',
    pieces: [['helm', 'Riftwarden\'s Visor', 'helm_plate'], ['chest', 'Riftwarden\'s Breastplate', 'chest_plate'], ['gloves', 'Riftwarden\'s Grips', 'gloves_plate'], ['boots', 'Riftwarden\'s Stride', 'boots_plate']]},
  hollowstep: {name: 'The Hollow Step', src: 'rift', season: 'ashen', region: null, type: 'slayer', armour: 'leather', quest: null, title: 'The Hollow Step',
    two: {aspd: .04, crit: .02}, power: 'set_hollowstep', col: '#3a3a5a',
    tale: 'Leathers with no seams anyone can find. They come out of the Rifts on those who learned to walk between.',
    pieces: [['helm', 'Hollow-Step Hood', 'helm_leather'], ['chest', 'Hollow-Step Jerkin', 'chest_leather'], ['gloves', 'Hollow-Step Wraps', 'gloves_leather'], ['boots', 'Hollow-Step Shoes', 'boots_leather']]},
  seamseek: {name: 'The Seamseekers\' Garb', src: 'rift', season: 'tide', region: null, type: 'hunter', armour: 'leather', quest: null, title: 'The Seamseekers\' Garb',
    two: {crit: .025, dmg: .03}, power: 'set_seamseek', col: '#2a6a7a',
    tale: 'Hunters who follow the seams in the air to where the Rifts open. Their lens shows where the world is thin.',
    pieces: [['helm', 'Seamseeker\'s Hood', 'helm_leather'], ['chest', 'Seamseeker\'s Coat', 'chest_leather'], ['gloves', 'Seamseeker\'s Gloves', 'gloves_leather'], ['trinket', 'Seamseeker\'s Lens', 'trinket_token']]},
  unmade: {name: 'The Unmade Sigils', src: 'rift', season: 'ember', region: null, type: 'caster', armour: 'cloth', quest: null, title: 'The Unmade Sigils',
    two: {dmg: .05, cdr: .03}, power: 'set_unmade', col: '#6a3a7a',
    tale: 'Robes stitched with signs that unwrite themselves as you read them. The more the world is wrong round them, the stronger they burn.',
    pieces: [['helm', 'Unmade Circlet', 'helm_cloth'], ['chest', 'Unmade Robe', 'chest_cloth'], ['ring', 'Unmade Signet', 'ring_signet'], ['trinket', 'Unmade Script', 'trinket_relic']]},
  stitched: {name: 'The Stitched Light', src: 'rift', season: 'bloom', region: null, type: 'mender', armour: 'cloth', quest: null, title: 'The Stitched Light',
    two: {heal: .06, ward: .04}, power: 'set_stitched', col: '#c8b8e0',
    tale: 'Vestments sewn with thread of light by menders who closed Rifts by hand. Their healing runs strongest where the world is torn.',
    pieces: [['helm', 'Stitched-Light Circlet', 'helm_cloth'], ['chest', 'Stitched-Light Vestment', 'chest_cloth'], ['gloves', 'Stitched-Light Mitts', 'gloves_cloth'], ['amulet', 'Stitched-Light Pendant', 'amulet_pendant']]},
  /* the Hollow Regalia: an ancestral set of five for anyone, only from the hardest Rifts, from rank A (src 'rifthard').
     steps: three pieces its power's lesser form, four the power, five the great step */
  hollowreg: {name: 'The Hollow Regalia', rar: 'anc', src: 'rifthard', rank: 'A', region: null, type: null, armour: 'cloth', quest: null, title: 'The Hollow Regalia', steps: {3: .5, 4: 1, 5: 1.6},
    two: {hp: .05, dmg: .03}, power: 'set_hollowreg', col: '#4a2a6a',
    tale: 'A crown, two rings, an eye and a shard that belong to nowhere. Only the hardest Rifts give them up, one at a time.',
    pieces: [['helm', 'Hollow Circlet', 'helm_cloth'], ['ring', 'Rift-Torn Ring', 'ring_ring'], ['ring', 'Rift-Torn Band', 'ring_band'], ['amulet', 'Hollow Eye', 'amulet_amulet'], ['trinket', 'Shard of Nowhere', 'trinket_relic']]},
  /* ---- G26: the Unending's marks (D2 A): two ancestral sets of five for anyone, a piece now and then from the tower's own
     wardens (src 'spire' or 'roots'; sim/climb.js towerSetDrop, its bad-luck protection on the wardens alone). Their power
     acts only inside the Unending (sim/armouryfx.js, run.tower): anywhere else they are prestige. */
  spiremarks: {name: 'The Spire-Climber\'s Marks', rar: 'anc', src: 'spire', region: null, type: null, armour: 'cloth', quest: null, title: 'The Spire-Climber\'s Marks', steps: {3: .5, 4: 1, 5: 1.6},
    two: {hp: .04, dodge: .02}, power: 'set_spiremarks', col: '#c8d8f0',
    tale: 'The Keepers give these to those who keep climbing: pale things that hold the thin air and the starlight above the clouds.',
    pieces: [['helm', 'Circlet of the Thin Air', 'helm_cloth'], ['boots', 'Cloudstep Boots', 'boots_leather'], ['ring', 'Ring of the Hundredth Landing', 'ring_ring'], ['amulet', 'Spire-Climber\'s Star', 'amulet_pendant'], ['trinket', 'The Rope-Lift Token', 'trinket_token']]},
  rootmarks: {name: 'The Root-Delver\'s Marks', rar: 'anc', src: 'roots', region: null, type: null, armour: 'leather', quest: null, title: 'The Root-Delver\'s Marks', steps: {3: .5, 4: 1, 5: 1.6},
    two: {hp: .04, armour: .02}, power: 'set_rootmarks', col: '#5a3a7a',
    tale: 'Dark iron and root-wood the Keepers hand to those who keep going down: a lamp that will not go out, and a grip that will not let go.',
    pieces: [['helm', 'Root-Delver\'s Lamp-Crown', 'helm_cloth'], ['gloves', 'Rootgrip Gauntlets', 'gloves_leather'], ['ring', 'Ring of the Deepest Landing', 'ring_band'], ['amulet', 'Root-Delver\'s Knot', 'amulet_talisman'], ['trinket', 'The Keeper\'s Iron Key', 'trinket_relic']]},
  /* ---- G11: beastcraft, made not dropped (src 'beast'): the forge makes each piece from a part of the great beast it
     names (`from`), brought home when the guild takes part in its kill (sim/beastcraft.js). Their powers act only against
     great beasts and giants (outside the contract band). */
  lesserhunt: {name: 'The Lesser Hunt', src: 'beast', region: null, type: null, armour: 'leather', quest: null, title: 'The Lesser Hunt',
    two: {hp: .05}, power: 'set_lesserhunt', col: '#7a5a3a',
    tale: 'Pieces made at the guild\'s own forge from what the lesser beasts left: a quill, a fang and a scale.',
    pieces: [['chest', 'Quillhide Coat', 'chest_leather', 'thornback'], ['amulet', 'Greymaw-Fang Necklace', 'amulet_talisman', 'greymaw'], ['gloves', 'Mirecoil-Scale Gloves', 'gloves_leather', 'mirecoil']]},
  elderhunt: {name: 'The Elder Hunt', src: 'beast', region: null, type: null, armour: 'plate', quest: null, title: 'The Elder Hunt',
    two: {hp: .05, armour: .03}, power: 'set_elderhunt', col: '#5a6a7a',
    tale: 'Made at the guild\'s forge from the elder beasts: a tusk, a pinion, a bough and a cinder hide.',
    pieces: [['chest', 'Tusk-Plate', 'chest_plate', 'rimehorn'], ['helm', 'Pinion-Feather Hood', 'helm_leather', 'gryphon'], ['ring', 'Bough-Wood Ring', 'ring_band', 'wealdfather'], ['boots', 'Cinder-Hide Boots', 'boots_plate', 'behemoth']]},
  /* ---- G21: the north's legendary sets I, the twelve at Grades V and VI, two a region, each in its region's own make
     (whalebone, sealskin, antler, felt, star-glass, amber, living bark, sea-silver), with its quest in one of the north's
     dungeons. Drop and quest as the southern sets (sim/sets.js); `make` the northern armour type its armour is made in,
     by the weight it is cut in (sim/armourtype.js NORTH_POOL: lamellar, a felt coat, a sealskin parka, a feather mantle) */
  eyrie: {name: 'The Eyrie-Keepers\' Harness', region: 'fells', type: 'hunter', armour: 'leather', make: {leather: 'felt', cloth: 'feather', plate: 'lamellar'}, quest: 'stormeyrie', title: 'The Eyrie-Keepers\' Ledge',
    two: {critDmg: .1, spot: 1}, power: 'set_eyrie', col: '#d8d0c0',
    tale: 'The fell folk who kept the storm eagles went up to the eyrie each spring for the eaglets. One spring they did not come down.',
    pieces: [['helm', 'Eyrie Hood', 'helm_leather'], ['gloves', 'Lure Gauntlet', 'gloves_leather'], ['boots', 'Eyrie Crag-Boots', 'boots_leather'], ['trinket', 'Bone Whistle', 'trinket_token']]},
  hornward: {name: 'The Hornwardens\' Call', region: 'fells', type: 'mender', armour: 'cloth', make: {leather: 'felt', plate: 'lamellar'}, quest: 'hornless', title: 'The Hornwardens\' Cell',
    two: {heal: .06, ward: .06}, power: 'set_hornward', col: '#8a3a2a',
    tale: 'The brothers of the Hermitage blew the horns when the snow came down off the crags. The winter the horns went silent, so did the brothers.',
    pieces: [['chest', 'Hornwarden\'s Cloak', 'chest_cloth'], ['helm', 'Horn-Toggled Hood', 'helm_cloth'], ['boots', 'Iron-Shod Boots', 'boots_cloth'], ['trinket', 'The Warning Horn', 'trinket_token']]},
  sledgejarl: {name: 'The Sledge-Jarl\'s Harness', region: 'rimefields', type: 'front', armour: 'plate', make: {plate: 'lamellar', leather: 'parka'}, quest: 'drownedsledges', title: 'The Sledge-Jarl\'s Barrow-Sledge',
    two: {hp: .06, armour: .03}, power: 'set_sledgejarl', col: '#a08a6a',
    tale: 'A jarl of the plateau led the sledge train over the mere at the thaw. The ice took the train, the jarl and his antlered helm together.',
    pieces: [['helm', 'Antler Helm', 'helm_plate'], ['chest', 'Bone-Plated Deerhide', 'chest_plate'], ['gloves', 'Sledge Mittens', 'gloves_plate'], ['boots', 'Runner Boots', 'boots_plate']]},
  lightsveil: {name: 'The Lights-Ring Veil', region: 'rimefields', type: 'caster', armour: 'cloth', make: {cloth: 'feather', leather: 'felt'}, quest: 'lightsring', title: 'The Veil in the Stones',
    two: {dmg: .05, cdr: .04}, power: 'set_lightsveil', col: '#3a8a6a',
    tale: 'A seer of the herders stood in the stone ring on clear nights and wove what she saw overhead into her veil. The Host came down for her one winter.',
    pieces: [['helm', 'Aurora Veil', 'helm_cloth'], ['chest', 'Star-Stitched Robe', 'chest_cloth'], ['amulet', 'Lights-Glass Amulet', 'amulet_amulet'], ['ring', 'Lights-Ring Band', 'ring_band']]},
  lightsing: {name: 'The Lightsingers\' Felts', region: 'rimefields', type: 'mender', armour: 'leather', make: {leather: 'felt', plate: 'lamellar', cloth: 'feather'}, quest: 'rimewood', title: 'The Lightsingers\' Mound',
    two: {heal: .06, cdr: .04}, power: 'set_lightsing', col: '#b8302a',
    tale: 'The herders\' singers wore red felt stitched in cream and sang the lights down to the sick. They were laid in the Rime Wood with their sledges and bells.',
    pieces: [['helm', 'Belled Cap', 'helm_leather'], ['chest', 'Lightsinger\'s Felt Coat', 'chest_leather'], ['boots', 'Curl-Toed Boots', 'boots_leather'], ['amulet', 'Sledge Bell', 'amulet_talisman']]},
  woodward: {name: 'The Woodwards\' Green', region: 'deepweald', type: 'hunter', armour: 'leather', quest: 'bolehall', title: 'The Woodwards\' Walk',
    two: {crit: .025, move: .04}, power: 'set_woodward', col: '#4a6a2a',
    tale: 'The weald\'s wardens walked the high ways of the tree-halls in bark and moss. When Bole Hall fell, the last of them went down with it.',
    pieces: [['helm', 'Leaf Hood', 'helm_leather'], ['chest', 'Bark-Scale Jerkin', 'chest_leather'], ['gloves', 'Woodward\'s Bracers', 'gloves_leather'], ['boots', 'Moss Boots', 'boots_leather']]},
  amber: {name: 'The Amber Choir', region: 'deepweald', type: 'mender', armour: 'cloth', quest: 'amberdeeps', title: 'The Choir in the Amber',
    two: {heal: .06, hp: .05}, power: 'set_amber', col: '#d89a2a',
    tale: 'A choir that sang in the roots of the buried forest, to keep what sleeps in the amber asleep. They are in the amber now, still singing.',
    pieces: [['helm', 'Amber Circlet', 'helm_cloth'], ['chest', 'Honeyed Vestment', 'chest_cloth'], ['amulet', 'Amber Drop', 'amulet_pendant'], ['ring', 'Comb Ring', 'ring_ring']]},
  skyiron: {name: 'The Skyiron Harness', region: 'shatter', type: 'front', armour: 'plate', quest: 'skyironvault', title: 'The Kings\' Armoury',
    two: {armour: .03, hp: .06}, power: 'set_skyiron', col: '#5a6a8a',
    tale: 'The star-kings had their guard armed in iron that fell from the sky. It rings when struck, and the vault kept it ringing.',
    pieces: [['helm', 'Star-Iron Helm', 'helm_plate'], ['chest', 'Fallen-Iron Plate', 'chest_plate'], ['gloves', 'Skyiron Gauntlets', 'gloves_plate'], ['boots', 'Glassed Greaves', 'boots_plate']]},
  starread: {name: 'The Star-Readers\' Vestments', region: 'shatter', type: 'caster', armour: 'cloth', quest: 'glasscrater', title: 'The Star-Readers\' Rim',
    two: {dmg: .05, crit: .02}, power: 'set_starread', col: '#2a3a6a',
    tale: 'Readers of the sky camped on the crater\'s rim to chart where the next star would fall. One fell on them.',
    pieces: [['helm', 'Star-Chart Hood', 'helm_cloth'], ['chest', 'Bead-Hung Robe', 'chest_cloth'], ['trinket', 'Star-Reader\'s Astrolabe', 'trinket_relic'], ['ring', 'Glass-Bead Ring', 'ring_ring']]},
  shardbreak: {name: 'The Shardbreakers\' Irons', region: 'shatter', type: 'slayer', armour: 'leather', quest: 'shardfield', title: 'The Shardbreakers\' Claim',
    two: {stagger: .06, pierce: .04}, power: 'set_shardbreak', col: '#6a5a4a',
    tale: 'Claim-diggers who broke star-glass out of the plates with bars and hammers. The field sang back, and grew things to answer them.',
    pieces: [['helm', 'Smoked-Glass Visor', 'helm_leather'], ['chest', 'Crater Jack', 'chest_leather'], ['gloves', 'Pry-Bar Gauntlets', 'gloves_leather'], ['boots', 'Claim Boots', 'boots_leather']]},
  harpoon: {name: 'The Harpooner\'s Rig', region: 'skerry', type: 'hunter', armour: 'leather', make: {leather: 'parka', plate: 'lamellar', cloth: 'feather'}, quest: 'wreckskerry', title: 'The Harpooner\'s Chest',
    two: {critDmg: .1, far: .045}, power: 'set_harpoon', col: '#3a3024',
    tale: 'The whaler\'s first harpooner went over the side with the line round his wrist. The crew still aboard her keep his chest locked.',
    pieces: [['helm', 'Tarred Hood', 'helm_leather'], ['chest', 'Harpooner\'s Oilskin', 'chest_leather'], ['gloves', 'Line Gloves', 'gloves_leather'], ['ring', 'Whalebone-Toggle Ring', 'ring_band']]},
  truce: {name: 'The Truce-Tide Silver', region: 'skerry', type: null, armour: null, quest: 'sealcaves', title: 'The Truce-Tide Hoard',
    two: {hp: .05, move: .04}, power: 'set_truce', col: '#a8c0c8',
    tale: 'The Finfolk and the skerry folk swore truce on sea-silver at every slack tide. The Finfolk kept the silver, and broke the truce.',
    pieces: [['amulet', 'Sea-Silver Torc', 'amulet_talisman'], ['ring', 'Flood Ring', 'ring_ring'], ['ring', 'Ebb Ring', 'ring_band'], ['trinket', 'Seal-Stone', 'trinket_charm']]},
  /* ---- G23: the north's legendary sets II, at Grade VII (four pieces, each in its region's own make), and the first
     ancestral sets of the north (five pieces, steps as the Hollow Regalia's); each with its quest in a dungeon of its
     region (sim/armouryfx.js bloom, keepFire, cutDeep; holdDark, moonFrenzy, readFall, highWater) */
  mosslight: {name: 'The Mosslight Raiment', grades: [7, 99], region: 'deepweald', type: 'caster', armour: 'cloth', quest: 'nightroot', title: 'The Glowcap Grotto',
    two: {crit: .02, dmg: .05}, power: 'set_mosslight', col: '#7ac85a',
    tale: 'A hermit of the Nightroot wove her raiment from the moss that glows in the deep weald. It still gives a little light where there is none.',
    pieces: [['helm', 'Mosslight Cowl', 'helm_cloth'], ['chest', 'Barkcloth Robe', 'chest_cloth'], ['amulet', 'Amber String', 'amulet_pendant'], ['ring', 'Glow-Cap Ring', 'ring_ring']]},
  longwatch: {name: 'The Long Watch', grades: [7, 99], region: 'hoarfast', type: 'front', armour: 'plate', make: {plate: 'lamellar', leather: 'parka'}, quest: 'longnight', title: 'The Watch-Barrow',
    two: {hp: .06, save: 1}, power: 'set_longwatch', col: '#c8783a',
    tale: 'The watchers of the hold kept the fire through the Long Night, every year, in whalebone and bearskin. The last watch is buried with its fire-pot still warm.',
    pieces: [['helm', 'Long Watch Helm', 'helm_plate'], ['chest', 'Watch Lamellar', 'chest_plate'], ['gloves', 'Bearskin Mitts', 'gloves_plate'], ['trinket', 'Fire-Pot', 'trinket_relic']]},
  runecarve: {name: 'The Rune-Carvers\' Marks', grades: [7, 99], region: 'hoarfast', type: 'caster', armour: 'cloth', make: {cloth: 'feather', leather: 'parka'}, quest: 'rimesealed', title: 'The Carvers\' Hall',
    two: {dmg: .05, cdr: .04}, power: 'set_runecarve', col: '#6a8ab8',
    tale: 'The carvers cut the runes that sealed the city in rime. Whatever they cut stays cut: a curse of theirs is a long time wearing off.',
    pieces: [['chest', 'Sealskin Rune-Robe', 'chest_cloth'], ['gloves', 'Carving Gloves', 'gloves_cloth'], ['amulet', 'Rune-Cut Torc', 'amulet_talisman'], ['trinket', 'Carver\'s Rune Stone', 'trinket_charm']]},
  unlitiron: {name: 'The Unlit Kings\' Iron', rar: 'anc', grades: [8, 99], rank: 'A', region: 'frostspine', type: 'front', armour: 'plate', quest: 'mattocktombs', title: 'The Kings\' Last Hall', steps: {3: .5, 4: 1, 5: 1.6},
    two: {hp: .07, armour: .04}, power: 'set_unlitiron', col: '#8a7a5a',
    tale: 'The Mattock Kings went down into the dark in iron and carried their own light. They were buried with the lamps lit.',
    pieces: [['helm', 'Lamp-Crown', 'helm_plate'], ['chest', 'Mattock Plate', 'chest_plate'], ['gloves', 'Delver\'s Gauntlets', 'gloves_plate'], ['boots', 'Deep-Road Sabatons', 'boots_plate'], ['amulet', 'Lamp-Chain', 'amulet_talisman']]},
  greymother: {name: 'The Grey Mother\'s Get', rar: 'anc', grades: [7, 99], rank: 'A', region: 'deepweald', type: 'slayer', armour: 'leather', quest: 'moonhollow', title: 'The Grey Mother\'s Den', steps: {3: .5, 4: 1, 5: 1.6},
    two: {critDmg: .12, aspd: .04}, power: 'set_greymother', col: '#8a8a9a',
    tale: 'The Grey Mother bore the Moonborn in the hollow under the weald. What her get left of the hunters who came for them, they wore.',
    pieces: [['helm', 'Wolf-Head Hood', 'helm_leather'], ['chest', 'Moonborn Pelt', 'chest_leather'], ['gloves', 'Moonborn Claws', 'gloves_leather'], ['boots', 'Moonborn Treads', 'boots_leather'], ['trinket', 'Moon-Tooth', 'trinket_token']]},
  starwatch: {name: 'The Starwatch Sights', rar: 'anc', grades: [7, 99], rank: 'A', region: 'shatter', type: 'hunter', armour: 'leather', quest: 'fallenstar', title: 'The Readers\' Fall', steps: {3: .5, 4: 1, 5: 1.6},
    two: {crit: .02, far: .05}, power: 'set_starwatch', col: '#a8c0f0',
    tale: 'The watchers on the rim saw where every star would come down. They kept their lenses and charts on them when the Fallen Star came down on them too.',
    pieces: [['helm', 'Lensed Hood', 'helm_leather'], ['chest', 'Chart-Coat', 'chest_leather'], ['gloves', 'Starwatch Gloves', 'gloves_leather'], ['amulet', 'Star-Glass Pendant', 'amulet_pendant'], ['ring', 'Reader\'s Ring', 'ring_ring']]},
  finwife: {name: 'The Finwife\'s Dowry', rar: 'anc', grades: [8, 99], rank: 'A', region: 'skerry', type: 'mender', armour: 'cloth', make: {cloth: 'feather', leather: 'parka'}, quest: 'finwifehall', title: 'The Finwife\'s Bower', steps: {3: .5, 4: 1, 5: 1.6},
    two: {heal: .07, ward: .06}, power: 'set_finwife', col: '#5aa8a8',
    tale: 'The Finwife\'s dowry: pearls from the deep, a mantle of sealskin that never dries, and a comb she combed the tide with.',
    pieces: [['helm', 'Pearl Net', 'helm_cloth'], ['chest', 'Finwife\'s Mantle', 'chest_cloth'], ['trinket', 'Whalebone Comb', 'trinket_charm'], ['ring', 'Tide-Pearl Ring', 'ring_ring'], ['amulet', 'Dowry Chain', 'amulet_talisman']]},
  /* ---- G25: the mythic ancestral sets, five pieces each, from the masters of the north's mythic dungeons (Grades IX and X)
     and their quest there; steps as the Hollow Regalia's: three pieces the power's lesser form, four the power, five its
     great step (sim/armouryfx.js burnBright, pullDeep, rooted, lightsDown) */
  starwell: {name: 'The Starwell Harness', rar: 'anc', grades: [9, 99], rank: 'S', region: 'shatter', type: 'front', armour: 'plate', quest: 'starwell', title: 'The Foot of the Starwell', steps: {3: .5, 4: 1, 5: 1.6},
    two: {hp: .07, armour: .04}, power: 'set_starwell', col: '#9ab8f0',
    tale: 'Plate beaten from the iron at the bottom of the Starwell, where the readers say stars are made. It is never quite cool to the touch.',
    pieces: [['helm', 'Starwell Helm', 'helm_plate'], ['chest', 'Starwell Cuirass', 'chest_plate'], ['gloves', 'Starwell Gauntlets', 'gloves_plate'], ['boots', 'Starwell Sabatons', 'boots_plate'], ['amulet', 'Heart of the Starwell', 'amulet_amulet']]},
  deepship: {name: 'The Deep Ship\'s Gear', rar: 'anc', grades: [9, 99], rank: 'S', region: 'skerry', type: 'slayer', armour: 'leather', make: {leather: 'parka', plate: 'lamellar', cloth: 'feather'}, quest: 'deepship', title: 'The Sea Kings\' Hold', steps: {3: .5, 4: 1, 5: 1.6},
    two: {critDmg: .12, pierce: .05}, power: 'set_deepship', col: '#2a5a6a',
    tale: 'The sea kings were laid in their ship at the bottom of the sea with their war gear. The water never gave it back, until now.',
    pieces: [['helm', 'Sea-King\'s Helm', 'helm_leather'], ['chest', 'Drowned Hauberk', 'chest_leather'], ['gloves', 'Oar-Callused Grips', 'gloves_leather'], ['boots', 'Deck-Walker\'s Boots', 'boots_leather'], ['ring', 'The Ship-King\'s Ring', 'ring_signet']]},
  heartwood: {name: 'The Heartwood Mantle', rar: 'anc', grades: [9, 99], rank: 'S', region: 'deepweald', type: 'mender', armour: 'cloth', quest: 'heartwood', title: 'Under the First Tree', steps: {3: .5, 4: 1, 5: 1.6},
    two: {heal: .07, hp: .05}, power: 'set_heartwood', col: '#5a8a3a',
    tale: 'Living wood that grew round the first tree\'s keepers as they slept and never let them wake. It still grows, slowly, on whoever wears it.',
    pieces: [['helm', 'Heartwood Crown', 'helm_cloth'], ['chest', 'Living-Bark Robe', 'chest_cloth'], ['gloves', 'Root-Knot Gloves', 'gloves_cloth'], ['boots', 'Moss-Soled Shoes', 'boots_cloth'], ['amulet', 'Seed of the First Tree', 'amulet_pendant']]},
  crownlight: {name: 'The Crowned Light\'s Regalia', rar: 'anc', grades: [10, 99], rank: 'S', region: 'hoarfast', type: 'caster', armour: 'cloth', quest: 'worldsedge', title: 'The Crowned Light\'s Throne', steps: {3: .5, 4: 1, 5: 1.6},
    two: {dmg: .06, cdr: .05}, power: 'set_crownlight', col: '#7ae0b0',
    tale: 'The Aurora Host\'s master wore the lights themselves at the edge of the world. Taken off it, they still will not hold one colour for long.',
    pieces: [['helm', 'Crown of the Lights', 'helm_cloth'], ['chest', 'Veil-Robe', 'chest_cloth'], ['gloves', 'Light-Wound Wraps', 'gloves_cloth'], ['boots', 'Frost Slippers', 'boots_cloth'], ['trinket', 'Shard of the Lights', 'trinket_relic']]}
};
export const SET_IDS = Object.keys(SETS);
/* a power's words read for the wearer's seat (sim/types.js seatOf), where the default would read wrong: the same size
   for every seat, only the words change (decision O's per-seat readings) */
export const SET_READS = {
  set_cinder: {cast: 'Each kill quickens the wearer\'s casting by {v} for 4 seconds.', song: 'Each kill quickens the wearer\'s verses by {v} for 4 seconds.', shot: 'Each kill quickens the wearer\'s shots by {v} for 4 seconds.'},
  set_oath:   {heal: 'Allies beside the wearer take {v} less.'},
  set_dawn:   {song: 'As each fight begins, a ward of {v} of the wearer\'s health.'},
  set_truce:  {heal: 'The fight turns like the tide: for six seconds the wearer heals and deals {v} more, then for six takes {v} less; every other heal flows on to a second ally at half.'}
};
/* the four-piece powers, in the library's own row (sim/powers.js POWERS): [name, callings ('a|b' or 'any'), slot groups
   (none: never rolled on a piece), mechanic, tied skill, [lo, hi], unit, the card's words, the chronicle's, the look]. Each
   uses a mechanic the fight already plays for every calling, so it works for both of its set's callings alike; sized
   like a library power's top (the set takes four slots to earn it). */
export const SET_POWERS = {
  set_oath:   ['Oath of the Bound', 'type:front', '', 'bell', null, [.08, .08], 'pc', 'Allies beside the wearer take {v} less.', 'stands between {a} and the blow', 'bell'],
  set_fen:    ['Bog-Hunger', 'type:caster', '', 'killCd', null, [3, 3], 's', 'Each kill brings every skill round {v} sooner.', 'feeds on the kill', 'drain'],
  set_cinder: ['Ember Rush', 'type:slayer', '', 'killHaste', null, [.25, .25], 'pc', 'Each kill quickens the wearer\'s blows by {v} for 4 seconds.', 'runs hot on the kill', 'flame'],
  set_rime:   ['Hard Winter', 'type:hunter|bard', '', 'lowDmg', null, [.2, .2], 'pc', '{v} more damage while below half health.', 'grows colder and harder', 'frost'],
  set_dawn:   ['Hymn at Dawn', 'type:mender|mage', '', 'fightWard', null, [.15, .15], 'pc', 'As each fight begins, a ward of {v} of the wearer\'s health.', 'stands in the light', 'wall'],
  set_way:    ['Wayfarer\'s Return', 'any', '', 'steady', null, [.2, .2], 'pc', 'Takes {v} less while below 30% health.', 'will not fall here', 'wall'],
  /* iq-m5-353 (G10, G11, G16, G17): the new sets' powers. Kinds the fight already plays, and a few small ones of their
     own (sim/armouryfx.js): firstHalf, bigGuard, killCrit, wetDmg, openHit, castCd, wisp, lowHeal, trapShrug, beside,
     molten, wardChill, condGuard, between, condOpen, condDmg, condHeal, turned, beastDmg, beastGuard */
  set_watch:   ['Hold the Gate', 'type:front', '', 'firstHalf', null, [.5, .5], 'pc', 'The first blow each fight on the wearer, or on the ally beside, lands at {v} less.', 'takes the first blow on the shield', 'wall'],
  set_saltoil: ['Breakwater', 'type:front', '', 'bigGuard', null, [.08, .08], 'pc', 'The wearer and the ally beside take {v} less from a master\'s or lieutenant\'s blows.', 'stands like a sea wall', 'wall'],
  set_wolves:  ['Cut and Run', 'type:slayer', '', 'killCrit', null, [.2, .2], 'pc', 'After a kill, the wearer\'s next blow strikes critically and {v} harder.', 'is on the next one before the first falls', 'blood'],
  set_reed:    ['Fen-footed', 'type:slayer', '', 'wetDmg', null, [.15, .15], 'pc', '{v} more damage on flooded, fogged or fen ground.', 'is at home in the wet', 'venom'],
  set_poacher: ['Out of the Bracken', 'type:hunter', '', 'openHit', null, [.15, .15], 'pc', 'The first blow on an unhurt foe lands {v} harder, and strikes critically if the foe is not after the wearer.', 'comes out of nowhere', 'eye'],
  set_candle:  ['Midnight Oil', 'type:caster', '', 'castCd', null, [1.5, 1.5], 's', 'Every third skill brings the wearer\'s other skills round {v} sooner.', 'burns the midnight oil', 'spark'],
  set_boglamp: ['Will-o\'-the-Wisp', 'type:caster', '', 'wisp', null, [.35, .35], 'pc', 'A kill leaves a wisp that strikes the nearest foe once for {v} of a blow.', 'lets a wisp loose', 'drain'],
  set_pilgrim: ['Staff and Scallop', 'type:mender', '', 'lowHeal', null, [.2, .2], 'pc', 'The wearer\'s healing on an ally below half health is {v} stronger.', 'carries {a} the last mile', 'mend'],
  set_vigil:   ['Lamp at the Graveside', 'type:mender', '', 'lowHeal', null, [.5, .5], 'pc', 'The wearer\'s healing on an ally below a quarter of their health is {v} stronger.', 'keeps the lamp lit for {a}', 'mend'],
  set_pennies: ['Buried With Them', 'any', '', 'trapShrug', null, [1, 1], 'luck', 'Once a contract, the first trap or curse on the wearer does nothing.', 'pays the ferryman', 'wall'],
  set_militia: ['Close the Ranks', 'any', '', 'beside', null, [.06, .06], 'pc', 'Takes {v} less while an ally stands beside.', 'closes up with {a}', 'banner'],
  set_slag:    ['Molten Core', 'type:front', '', 'molten', null, [.45, .45], 'pc', 'Heat builds with every blow the wearer takes; at ten it bursts as slag, striking every foe close by for {v} of a blow.', 'bursts in running slag', 'flame'],
  set_gravelord: ['Court of the Dead', 'type:caster', '', 'wisp', null, [.3, .3], 'pc', 'Each kill raises a barrow-wisp that strikes three times for {v} of a blow and fades.', 'raises a barrow-wisp', 'drain'],
  set_wintercourt: ['Frost Grace', 'type:mender', '', 'wardChill', null, [3, 3], 's', 'The first foe to strike a warded ally is chilled for {v}.', 'turns the blow to frost', 'frost'],
  set_riftward: ['Anchored', 'type:front', '', 'condGuard', null, [.1, .1], 'pc', 'While the floor lies under a condition, the wearer and the ally beside take {v} less.', 'holds the tear shut', 'wall'],
  set_hollowstep: ['Between', 'type:slayer', '', 'between', null, [.4, .4], 'pc', 'Once a fight, the wearer steps through a seam to a foe\'s back: that blow strikes critically and {v} harder.', 'steps out of the air behind it', 'fang'],
  set_seamseek: ['Marked by the Rift', 'type:hunter', '', 'condOpen', null, [.2, .2], 'pc', 'While the floor lies under a condition, the first blow on each foe lands {v} harder and strikes critically.', 'finds the thin place in it', 'eye'],
  set_unmade:  ['The Blank Sigil', 'type:caster', '', 'condDmg', null, [.06, .06], 'pc', '{v} more damage for each condition on the floor, up to three.', 'writes the wrongness into the spell', 'spark'],
  set_stitched: ['Mend the Tear', 'type:mender', '', 'condHeal', null, [.25, .25], 'pc', 'While the floor lies under a condition, the wearer\'s healing is {v} stronger.', 'stitches {a} back together', 'mend'],
  set_hollowreg: ['Turned About', 'any', '', 'turned', null, [.06, .06], 'pc', 'For each condition on the floor, up to three, the wearer deals {v} more and takes {v} less.', 'turns the Rift\'s own air against it', 'drain'],
  set_spiremarks: ['Higher Still', 'any', '', 'spireUp', null, [.02, .02], 'pc', 'Inside the Unending only: for each warden the guild has felled on the Spire, the wearer deals {v} more and takes {v} less, a fifth at most.', 'climbs on the wardens already fallen', 'drain'],
  set_rootmarks: ['Deeper Still', 'any', '', 'rootsUp', null, [.02, .02], 'pc', 'Inside the Unending only: for each warden the guild has felled down the Roots, the wearer deals {v} more and takes {v} less, a fifth at most.', 'goes down on the wardens already fallen', 'drain'],
  set_lesserhunt: ['Hunter\'s Due', 'any', '', 'beastDmg', null, [.15, .15], 'pc', 'Against a great beast or a giant the wearer deals {v} more, and the party a third of that.', 'finds the old wound', 'blood'],
  set_elderhunt: ['Elder\'s Respect', 'any', '', 'beastGuard', null, [.12, .12], 'pc', 'Against a great beast or a giant the party takes {v} less from its blows.', 'reads the beast\'s next move', 'wall'],
  /* G21: the north's legendary sets I (sim/armouryfx.js: stoop, horn, snowbound, ribbon, lowReady, overWard, ringing, star, crack, hookLine, tide) */
  set_eyrie:    ['Stoop', 'type:hunter', '', 'stoop', null, [.15, .15], 'pc', 'The first blow on each unhurt foe strikes critically, {v} harder, and staggers it; after a kill the next blow stoops as well.', 'stoops on it like an eagle', 'eye'],
  set_hornward: ['Avalanche Warning', 'type:mender', '', 'horn', null, [.12, .12], 'pc', 'Once a fight, when an ally first falls below a third, the horn sounds and every ally within six paces of the wearer takes a ward of {v} of their health.', 'sounds the warning horn', 'horn'],
  set_sledgejarl: ['Snowbound', 'type:front', '', 'snowbound', null, [1.5, 1.5], 's', 'A foe that strikes the wearer wades as through deep snow for {v}.', 'stands like a drift in its way', 'frost'],
  set_lightsveil: ['Curtain of Lights', 'type:caster', '', 'ribbon', null, [.5, .5], 'pc', 'Every third spell that lands bends on in a ribbon of green and violet to strike a second foe for {v} of it.', 'bends the spell in a ribbon of light', 'aurora'],
  set_lightsing: ['Lights Overhead', 'type:mender', '', 'lowReady', null, [12, 12], 's', 'When an ally falls below a third, the wearer\'s helping skills are ready at once; not again for {v}.', 'looks up to the lights for {a}', 'aurora'],
  set_woodward: ['Among the Boles', 'type:hunter', '', 'openHit', null, [.2, .2], 'pc', 'The first blow on an unhurt foe lands {v} harder from cover, and strikes critically if the foe is not after the wearer.', 'steps out from behind a bole', 'roots'],
  set_amber:    ['Sealed in Amber', 'type:mender', '', 'overWard', null, [.08, .08], 'pc', 'Healing that brings an ally to full health sets a ward of {v} of their health on them.', 'seals {a} in amber', 'wall'],
  set_skyiron:  ['Ringing Plates', 'type:front', '', 'ringing', null, [.4, .4], 'pc', 'Every blow taken rings the plates; at the eighth they burst in star-iron shards, striking every foe close by for {v} of a blow.', 'rings like a struck bell and bursts', 'ring'],
  set_starread: ['Falling Star', 'type:caster', '', 'star', null, [.7, .7], 'pc', 'Every fourth skill calls a small star down on the thickest knot of foes, striking each within two paces for {v} of a blow.', 'calls a star down on them', 'star'],
  set_shardbreak: ['Break the Plate', 'type:slayer', '', 'crack', null, [.1, .1], 'pc', 'Every fourth blow cracks the foe\'s guard for four seconds: everyone\'s blows on it land {v} harder.', 'cracks its guard open', 'crack'],
  set_harpoon:  ['Fast to the Whale', 'type:hunter', '', 'hookLine', null, [.2, .2], 'pc', 'The first hit on a master or lieutenant makes a line fast to it for ten seconds; it takes {v} more from the wearer while the line holds.', 'makes a line fast to it', 'line'],
  set_truce:    ['Ebb and Flow', 'any', '', 'tide', null, [.1, .1], 'pc', 'The fight turns like the tide: for six seconds the wearer deals {v} more, then for six takes {v} less, and round again.', 'turns with the tide', 'tide'],
  /* G23: the north's legendary sets II and the first ancestral sets (sim/armouryfx.js: bloom, keepFire, cutDeep, holdDark,
     moonFrenzy, readFall, highWater); after "at five pieces", the great step's */
  set_mosslight: ['Glowcap Bloom', 'type:caster', '', 'bloom', null, [.15, .15], 'pc', 'A foe the wearer\'s spell kills leaves a glowing bloom for six seconds; foes standing in it take {v} more from spells.', 'leaves a glowcap bloom', 'roots'],
  set_longwatch: ['Keep the Fire', 'type:front', '', 'keepFire', null, [.08, .08], 'pc', 'Allies within two paces of the wearer cannot be chilled or slowed, take {v} less and mend a little each second.', 'keeps the fire for {a}', 'flame'],
  set_runecarve: ['Cut Deep', 'type:caster', '', 'cutDeep', null, [.1, .1], 'pc', 'A burn, curse or poison from the wearer marks the foe for five seconds: it takes {v} more from everyone.', 'cuts the rune deep', 'crack'],
  set_unlitiron: ['Hold the Dark', 'type:front', '', 'holdDark', null, [.2, .2], 'pc', 'No single blow takes more than a share of the wearer\'s health, the stronger the set the smaller; at five pieces the lamp lights, and allies near the wearer take a tenth less.', 'holds the dark back', 'wall'],
  set_greymother: ['Under the Moon', 'type:slayer', '', 'moonFrenzy', null, [.04, .04], 'pc', 'Each kill builds a frenzy that carries from foe to foe: {v} more harm for each, up to five, until the fight ends; at five pieces the allies\' kills feed it too.', 'howls under the moon', 'blood'],
  set_starwatch: ['Read the Fall', 'type:hunter', '', 'readFall', null, [.15, .15], 'pc', 'The wearer\'s blows on the foe the plan wants dead first land {v} harder; at five pieces the party\'s land a third of that harder too.', 'reads where it will fall', 'eye'],
  set_finwife: ['High Water', 'type:mender', '', 'highWater', null, [.06, .06], 'pc', 'Healing and wards rise as a fight goes on: {v} stronger for every ten seconds, up to three; at five pieces, once a fight at high water, the most hurt ally is warded.', 'brings the tide in', 'tide'],
  /* G25: the mythic ancestral sets (sim/armouryfx.js: burnBright, pullDeep, rooted, lightsDown); the clause after "at five
     pieces" is the great step's */
  set_starwell: ['Burn Bright', 'type:front', '', 'burnBright', null, [3, 3], 's', 'Once a contract, when the wearer would fall he burns instead for {v} and nothing can touch him; at five pieces the burning lights the allies beside him, who take a quarter less while it lasts.', 'burns too bright to touch', 'star'],
  set_deepship: ['Pull of the Deep', 'type:slayer', '', 'pullDeep', null, [1.2, 1.2], 's', 'Each kill drags the foes beside it a pace towards the wearer and off their feet for {v}; at five pieces the pull reaches twice as far and the dragged are slowed.', 'drags them down towards her', 'tide'],
  set_heartwood: ['Rooted Fast', 'type:mender', '', 'rooted', null, [2, 2], 's', 'An ally the wearer heals cannot be downed for {v}; at five pieces the roots spread to the allies beside them.', 'roots {a} where they stand', 'roots'],
  set_crownlight: ['The Lights Come Down', 'type:caster', '', 'lightsDown', null, [.8, .8], 'pc', 'Every fourth spell that lands is cast again in another colour for {v} of it; at five pieces it hangs a curtain of light that strikes the foes beside it, and the allies\' helping skills come round a second sooner.', 'casts it again in another colour', 'aurora']
};
/* a set's sea-green, the band's colour on the card and in the chronicle (the spec: "set pieces sit in the legendary band,
   in sea-green") */
export const SET_COL = '#4fd0b0';
/* a piece's set id and index, or null */
export const setOfItem = it => it && it.set && SETS[it.set.id] ? it.set : null;
/* a set piece's four-piece power at its strength */
export const setPowerV = (id, n) => { const S = SETS[id], v = SET_POWERS[S.power][5][0]; if (!S.steps || n == null) return v; let k = 0; for (const [m, f] of Object.entries(S.steps)) if (n >= +m) k = f; return v*k; };
/* how many pieces wake a set's power: all of them, or an ancestral set's lesser form at its first step (iq-m5-353) */
export const setWakes = id => { const S = SETS[id]; return S.steps ? Math.min(...Object.keys(S.steps).map(Number)) : S.pieces.length; };
/* the set a set power belongs to */
export const SET_OF_POWER = Object.fromEntries(SET_IDS.map(id => [SETS[id].power, id]));
