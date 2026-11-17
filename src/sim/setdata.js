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
    pieces: [['amulet', 'Wayfarer\'s Pendant', 'amulet_pendant'], ['ring', 'Wayfarer\'s Ring', 'ring_ring'], ['ring', 'Wayfarer\'s Band', 'ring_band'], ['trinket', 'Wayfarer\'s Coin', 'trinket_coin']]}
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
  set_way:    ['Wayfarer\'s Return', 'any', '', 'steady', null, [.2, .2], 'pc', 'Takes {v} less while below 30% health.', 'will not fall here', 'wall']
};
/* a set's sea-green, the band's colour on the card and in the chronicle (the spec: "set pieces sit in the legendary band,
   in sea-green") */
export const SET_COL = '#4fd0b0';
/* a piece's set id and index, or null */
export const setOfItem = it => it && it.set && SETS[it.set.id] ? it.set : null;
/* a set piece's four-piece power at its strength */
export const setPowerV = id => SET_POWERS[SETS[id].power][5][0];
/* the set a set power belongs to */
export const SET_OF_POWER = Object.fromEntries(SET_IDS.map(id => [SETS[id].power, id]));
