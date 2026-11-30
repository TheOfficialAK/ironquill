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
    pieces: [['chest', 'Tusk-Plate', 'chest_plate', 'rimehorn'], ['helm', 'Pinion-Feather Hood', 'helm_leather', 'gryphon'], ['ring', 'Bough-Wood Ring', 'ring_band', 'wealdfather'], ['boots', 'Cinder-Hide Boots', 'boots_plate', 'behemoth']]}
};
export const SET_IDS = Object.keys(SETS);
/* a power's words read for the wearer's seat (sim/types.js seatOf), where the default would read wrong: the same size
   for every seat, only the words change (decision O's per-seat readings) */
export const SET_READS = {
  set_cinder: {cast: 'Each kill quickens the wearer\'s casting by {v} for 4 seconds.', song: 'Each kill quickens the wearer\'s verses by {v} for 4 seconds.', shot: 'Each kill quickens the wearer\'s shots by {v} for 4 seconds.'},
  set_oath:   {heal: 'Allies beside the wearer take {v} less.'},
  set_dawn:   {song: 'As each fight begins, a ward of {v} of the wearer\'s health.'}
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
  set_lesserhunt: ['Hunter\'s Due', 'any', '', 'beastDmg', null, [.15, .15], 'pc', 'Against a great beast or a giant the wearer deals {v} more, and the party a third of that.', 'finds the old wound', 'blood'],
  set_elderhunt: ['Elder\'s Respect', 'any', '', 'beastGuard', null, [.12, .12], 'pc', 'Against a great beast or a giant the party takes {v} less from its blows.', 'reads the beast\'s next move', 'wall']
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
