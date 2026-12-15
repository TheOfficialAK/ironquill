/* The look of every skill (iq-m5-098; the user, 3 Nov: "has skills been reworked recently? so every skill is flashier and
   more realistically or mythically accurate. ensure no visual bugs and its clear when its a positive skill meant for
   friendlies like buffs or heals"). Pure data, read by view/spells.js (the casts), view/skillicons.js (the icons), the
   lasting marks in view/skillfx.js and the policing (tools/police/skillfx98.mjs); no DOM, so Node reads it too.

   ELEM: each element's ramp, lightest first, hue-shifted (warm lights, cool darks, never black), and the particle it throws:
     fire embers and smoke, frost shards and rime, storm forked arcs, holy motes and halos, arcane runes, shadow smoke and
     tendrils, fel green fire, blood droplets and mist, poison bubbles and fumes, nature leaves, steel glints and sparks,
     earth chunks and dust, wind streaks, song notes, void flakes drawn inwards, moon pale motes, spirit wisps.
   The language of sides, the same everywhere, carried by shape and motion as well as colour (for colour-blind eyes):
     - FRIEND (a hero's heal, ward, buff, revive, any good done to the Company): warm gold and pale light (heals add a soft
       green, wards a sky blue); everything RISES: a ring under the friend's feet that settles, chevrons climbing through
       them, motes going up, a badge over the head (a plus for a heal, a shield for a ward, chevrons for a strength, a sun for
       a revive) and a short word in gold (MIGHT, HASTE, WARDED, RISES).
     - HARM (a hero's blow, curse or snare on a foe): the element's own colour; everything comes DOWN or IN: strikes from
       above and from the hand, jagged impact stars, a mark over a cursed foe with chevrons pointing down and drips.
       A hero's area attack marks its ground in steel and white with ticks pointing in (never gold, never red).
     - DANGER (a foe's attack on the Company, view/foefx.js): warm red and orange ground that fills before it strikes.
     - THEIRS (a foe's heal, ward or strength on its own side): crimson and sickly violet with the same upward motion as the
       heroes' but a barbed badge, never gold or green.
   SPELLS: id: [element, layers, icon]. Layers are drawn in order by view/spells.js; each [name, options]. The icon is the
   hero page's tile (view/skillicons.js): [motif, second motif or '', element for its colours, accent]. */
export const ELEM = {
  fire:   {ramp: ['255,246,206', '255,198,92', '255,124,44', '196,58,26', '92,32,28'], part: 'ember', smoke: '62,52,58'},
  frost:  {ramp: ['248,253,255', '196,234,255', '128,194,248', '72,124,204', '44,62,124'], part: 'shard', smoke: '170,200,230'},
  storm:  {ramp: ['255,255,236', '246,238,150', '176,200,255', '108,118,232', '58,50,140'], part: 'arc', smoke: '90,96,130'},
  holy:   {ramp: ['255,252,232', '255,236,168', '255,206,98', '218,148,58', '138,88,48'], part: 'mote', smoke: '200,180,140'},
  arcane: {ramp: ['250,240,255', '218,178,255', '168,118,240', '108,70,188', '58,40,108'], part: 'rune', smoke: '70,52,104'},
  shadow: {ramp: ['226,214,255', '158,128,222', '92,70,142', '46,34,72', '22,16,32'], part: 'wisp', smoke: '30,24,44'},
  fel:    {ramp: ['238,255,214', '170,250,118', '98,212,68', '42,122,40', '22,52,26'], part: 'ember', smoke: '34,44,30'},
  blood:  {ramp: ['255,206,196', '255,108,90', '210,40,42', '128,18,28', '62,10,18'], part: 'drop', smoke: '70,16,22'},
  poison: {ramp: ['228,255,186', '162,232,88', '92,170,52', '50,100,34', '28,52,22'], part: 'bubble', smoke: '60,80,40'},
  nature: {ramp: ['238,255,206', '170,230,118', '102,180,78', '60,120,52', '40,70,32'], part: 'leaf', smoke: '90,110,70'},
  steel:  {ramp: ['255,255,255', '224,232,244', '170,182,202', '110,120,142', '62,66,84'], part: 'spark', smoke: '120,120,130'},
  earth:  {ramp: ['250,222,164', '208,160,100', '150,110,72', '100,72,50', '58,42,32'], part: 'chunk', smoke: '120,100,84'},
  wind:   {ramp: ['250,255,255', '212,246,250', '160,222,236', '110,170,192', '70,110,132'], part: 'streak', smoke: '170,200,210'},
  song:   {ramp: ['255,250,232', '255,220,140', '246,140,190', '190,80,140', '100,40,82'], part: 'note', smoke: '150,100,130'},
  void:   {ramp: ['238,220,255', '188,140,255', '110,60,180', '44,22,74', '14,8,22'], part: 'flake', smoke: '20,12,30'},
  moon:   {ramp: ['250,252,255', '220,228,255', '162,172,232', '92,98,162', '42,42,82'], part: 'mote', smoke: '40,40,70'},
  spirit: {ramp: ['240,248,255', '192,216,255', '140,172,232', '90,112,182', '52,62,112'], part: 'wisp', smoke: '120,140,190'},
  soul:   {ramp: ['236,250,255', '150,220,255', '80,160,250', '40,90,200', '24,44,110'], part: 'ember', smoke: '30,40,70'},
  dawn:   {ramp: ['255,248,214', '255,214,124', '255,150,64', '214,90,48', '120,52,40'], part: 'ember', smoke: '120,90,70'}
};
/* the sides' colours (each a ramp, lightest first) */
export const SIDE_COL = {
  friend: {ramp: ['255,250,224', '255,226,138', '255,196,84', '208,140,54'], heal: '170,240,150', ward: '170,214,255', word: '#ffe08a', badge: '255,226,138'},
  harm:   {rim: '226,234,246', tick: '200,214,236', fill: '150,170,200', word: '#8fd0ff'},
  danger: {fill: '220,30,20', rim: '255,96,64', core: '255,70,30', hot: '255,170,90'},
  theirs: {ramp: ['255,196,214', '232,96,140', '170,40,90', '96,20,56'], sick: '190,120,230', word: '#e889b0', badge: '232,96,140'}
};
/* which kinds do good to the Company (friend), which harm a foe, which are both */
export const FRIEND_KINDS = new Set(['heal', 'hot', 'beacon', 'buff', 'ward', 'wardall', 'last', 'revive', 'raise', 'miracle', 'choir', 'mercy', 'martyr', 'form', 'frenzy', 'deathless',
  'rampart', 'intercept', 'evade', 'vanish', 'avenge', 'spirits', 'passive', 'fiendfury', 'pact', 'echo', 'cleanse', 'tempo', 'rescue', 'reflect']);
export const MIXED_KINDS = new Set(['tauntall', 'zone']);      // a taunt wards the knight and pulls the foes; a hallowed ground mends friends and burns foes
/* the short word over each friend a cast reaches (never the caster, whose name is already shown); by kind, then the buff's stat */
export const WORD = {ward: 'WARDED', wardall: 'WARDED', hot: 'MENDING', revive: 'RISES', raise: 'RISES', miracle: 'RISES', mercy: 'HOLDS', choir: 'MENDING', martyr: 'WARDED', rampart: 'SHELTERED',
  intercept: 'GUARDED', avenge: 'MIGHT', fiendfury: 'FURY', echo: 'ECHO'};
export const STAT_WORD = {dmg: 'MIGHT', aspd: 'HASTE', armour: 'ARMOUR', dr: 'STEADFAST', leech: 'LIFE-DRINK', crit: 'KEEN'};
/* the badge over a friend's head, by kind (shape carries the meaning) */
export const BADGE = {heal: 'plus', hot: 'plus', beacon: 'plus', last: 'plus', choir: 'plus', martyr: 'plus', ward: 'shield', wardall: 'shield', rampart: 'shield', intercept: 'shield', mercy: 'shield',
  revive: 'sun', raise: 'sun', miracle: 'sun', buff: 'chevrons', avenge: 'chevrons', form: 'chevrons', frenzy: 'chevrons', deathless: 'shield', evade: 'chevrons', vanish: 'chevrons', spirits: 'chevrons',
  fiendfury: 'chevrons', pact: 'chevrons', echo: 'chevrons', tauntall: 'shield', zone: 'plus', passive: 'chevrons'};

const T = Math.PI*2;
/* every skill: [element, layers, icon]. Layer names and their options are view/spells.js's (LAYERS). */
export const SPELLS = {
  // ---- the knight: steel, the guild's gold, the earth
  k_cleave:   ['steel', [['sweep', {span: 2.4, r: 26, heavy: 1}], ['burst', {k: 'steel'}]], ['greatsword', 'arc', 'steel']],
  k_rally:    ['holy', [['roar', {k: 'rally'}], ['surge', {k: 'horn'}]], ['horn', 'rings', 'holy']],
  k_bulwark:  ['steel', [['shell', {k: 'iron', who: 'self'}]], ['shield', 'rivets', 'steel']],
  k_charge:   ['steel', [['dash', {k: 'shield'}], ['burst', {k: 'steel', ring: 1}]], ['shield', 'speed', 'steel']],
  k_guard:    ['steel', [['aura', {k: 'guard'}]], ['helm', 'shield', 'steel']],
  k_whirl:    ['steel', [['sweep', {span: T, r: 30, spin: 2}], ['nova', {k: 'wind', r: 40}]], ['swords', 'spin', 'steel']],
  k_sunder:   ['steel', [['sweep', {span: 1.1, r: 18, down: 1}], ['hex', {g: 'brokenshield'}]], ['shield', 'crack', 'steel']],
  k_last:     ['dawn', [['pillar', {k: 'flame', at: 'self', w: 10}], ['bloom', {k: 'ember', who: 'self'}]], ['sword', 'flame', 'dawn']],
  k_oath:     ['steel', [['emblem', {k: 'gauntlet'}], ['surge', {k: 'iron'}]], ['gauntlet', 'rings', 'steel']],
  k_kingfall: ['holy', [['fall', {k: 'blade', n: 1}], ['pillar', {k: 'gold', at: 't', w: 6}], ['burst', {k: 'holy', big: 1}]], ['sword', 'crown', 'holy']],
  k_banner:   ['holy', [['emblem', {k: 'banner'}], ['surge', {k: 'banner'}]], ['banner', '', 'holy']],
  k_unbroken: ['steel', [['dash', {k: 'guard'}], ['shell', {k: 'iron', who: 't'}]], ['heart', 'shield', 'steel']],
  k_quake:    ['earth', [['rift', {k: 'earth', len: 5}], ['quake', {k: 'earth'}], ['burst', {k: 'shatter'}]], ['crack', 'slabs', 'earth']],
  k_wbreak:   ['steel', [['hex', {g: 'brokenshield', big: 1}], ['burst', {k: 'shatter'}]], ['shield', 'shards', 'storm']],
  k_lion:     ['holy', [['roar', {k: 'lion'}], ['emblem', {k: 'lion'}], ['surge', {k: 'roar'}]], ['lion', '', 'holy']],
  k_crown:    ['holy', [['taunt', {}], ['emblem', {k: 'crown'}], ['shell', {k: 'gold', who: 'self'}]], ['crown', 'shield', 'holy']],
  // the north's mastery tomes (CG4): each its own look
  k_rimewall:  ['frost', [['shell', {k: 'rampart', who: 'party'}], ['burst', {k: 'shatter'}]], ['rimewall', '', 'frost']],
  r_snowblind: ['frost', [['fall', {k: 'arrows', n: 5}], ['burst', {k: 'shatter'}]], ['snowvolley', '', 'frost']],
  m_shatterfall: ['storm', [['fall', {k: 'stars', n: 4}], ['burst', {k: 'shatter'}]], ['shardfall', '', 'storm']],
  c_hearth:    ['holy', [['erupt', {k: 'hallow', at: 'h'}], ['burst', {k: 'holy'}]], ['hearth', 'rays', 'holy']],
  p_aurora:    ['dawn', [['pillar', {k: 'gold', at: 't', w: 6}], ['burst', {k: 'holy', big: 1}]], ['aurora', 'sun', 'dawn']],
  b_bearsark:  ['blood', [['shell', {k: 'iron', who: 'self'}], ['roar', {k: 'frenzy', self: 1}]], ['bearclaw', 'drops', 'blood']],
  g_whiteout:  ['frost', [['smoke', {k: 'snow'}], ['hex', {g: 'crosshair'}]], ['whiteout', '', 'frost']],
  w_gauntbind: ['frost', [['bind', {k: 'soulchains'}], ['burst', {k: 'shatter'}]], ['ironcold', 'chains', 'frost']],
  v_skaldsaga: ['holy', [['emblem', {k: 'book'}], ['surge', {k: 'legend'}], ['burst', {k: 'holy'}]], ['saga', 'rays', 'holy']],
  k_oldkings: ['earth', [['shell', {k: 'rampart', who: 'party'}], ['emblem', {k: 'crown'}]], ['oldwall', 'crown', 'earth']],      // the mythic deeds (CG2): each its own look
  k_titan:    ['earth', [['form', {k: 'titan'}]], ['helm', 'mountain', 'earth']],
  k_rampart:  ['earth', [['shell', {k: 'rampart', who: 'party'}]], ['wall', '', 'earth']],
  // ---- the ranger: ash and goose-feather, the wood, the moon and the wild
  r_double:   ['steel', [['missile', {k: 'arrow', n: 2, seq: 1}]], ['arrows2', '', 'nature']],
  r_mark:     ['blood', [['hex', {g: 'crosshair'}]], ['crosshair', '', 'blood']],
  r_volley:   ['steel', [['missile', {k: 'arrow', n: 4, fan: 1, arc: 18}]], ['arrows4', 'fan', 'steel']],
  r_snare:    ['nature', [['missile', {k: 'arrow'}], ['bind', {k: 'rope'}]], ['noose', '', 'earth']],
  r_eagle:    ['holy', [['aura', {k: 'glint'}]], ['eye', 'feather', 'holy']],
  r_barbs:    ['blood', [['missile', {k: 'barb'}], ['drops', {k: 'blood'}]], ['barbed', 'drops', 'blood']],
  r_tumble:   ['nature', [['dash', {k: 'tumble'}]], ['roll', 'leaves', 'nature']],
  r_rain:     ['steel', [['fall', {k: 'arrows', n: 10}]], ['cloud', 'arrows', 'steel']],
  r_wind:     ['wind', [['nova', {k: 'wind', r: 50}], ['surge', {k: 'wind'}]], ['feather', 'wind', 'wind']],
  r_heart:    ['blood', [['missile', {k: 'arrow', big: 1, trail: 'blood'}], ['burst', {k: 'blood'}]], ['heart', 'arrow', 'blood']],
  r_ghost:    ['spirit', [['beam', {k: 'ghost', w: 4}]], ['arrow', 'ghost', 'spirit']],
  r_rite:     ['blood', [['hex', {g: 'antler', big: 1}], ['burst', {k: 'rite'}]], ['antler', 'rune', 'blood']],
  r_falcon:   ['wind', [['dash', {k: 'leap'}], ['spirits', {k: 'falcon', n: 1}], ['missile', {k: 'arrow', n: 3, fan: 1, air: 1}]], ['falcon', '', 'wind']],
  r_starfall: ['moon', [['fall', {k: 'stars', n: 7}]], ['quiver', 'stars', 'moon']],
  r_wild:     ['spirit', [['spirits', {k: 'wildhunt', n: 3}], ['bloom', {k: 'leaf', who: 'party'}]], ['wolf', 'hawk', 'spirit']],
  r_moon:     ['moon', [['smoke', {k: 'moon'}], ['emblem', {k: 'moon'}]], ['moon', '', 'moon']],
  r_hollow:   ['void', [['beam', {k: 'ghost', w: 3}], ['burst', {k: 'shatter'}]], ['hollowarrow', 'void', 'void']],
  r_tree:     ['nature', [['emblem', {k: 'tree'}], ['missile', {k: 'leafarrow', all: 1}]], ['tree', '', 'nature']],
  r_eternal:  ['nature', [['form', {k: 'hunt'}]], ['spiral', 'arrow', 'nature']],
  // ---- the mage: fire, frost, the storm and the arcane
  m_arc:      ['storm', [['chain', {k: 'storm', n: 2}]], ['bolt', 'fork', 'storm']],
  m_nova:     ['frost', [['nova', {k: 'frost', r: 46}], ['erupt', {k: 'ice', at: 'h', ring: 1}]], ['snowflake', '', 'frost']],
  m_shield:   ['arcane', [['shell', {k: 'hex', who: 'self'}]], ['hexshield', '', 'arcane']],
  m_meteor:   ['fire', [['fall', {k: 'meteor', n: 1}], ['burst', {k: 'fire', big: 1}]], ['meteor', '', 'fire']],
  m_focus:    ['arcane', [['aura', {k: 'orbit'}]], ['orb', 'rune', 'arcane']],
  m_blink:    ['arcane', [['dash', {k: 'blink'}]], ['star4', 'speed', 'arcane']],
  m_hex:      ['arcane', [['hex', {g: 'frail'}]], ['rune', 'crack', 'arcane']],
  m_storm:    ['fire', [['fall', {k: 'stars', n: 4}], ['erupt', {k: 'hallow', at: 'h'}]], ['flames', 'cloud', 'fire']],
  m_haste:    ['arcane', [['emblem', {k: 'hourglass'}], ['surge', {k: 'clock'}]], ['hourglass', 'wings', 'arcane']],
  m_soul:     ['soul', [['missile', {k: 'soulfire'}], ['pillar', {k: 'soul', at: 't', w: 8}]], ['skull', 'flame', 'soul']],
  m_tstop:    ['arcane', [['still', {k: 'clock'}], ['emblem', {k: 'clock'}]], ['clock', '', 'arcane']],
  m_bsun:     ['void', [['vortex', {k: 'blacksun'}]], ['sun', 'void', 'void']],
  m_images:   ['arcane', [['images', {k: 'mirror'}]], ['mirror', '', 'arcane']],
  m_echo:     ['arcane', [['nova', {k: 'echo', r: 40}], ['emblem', {k: 'rune'}]], ['rings', 'rune', 'arcane']],
  m_tomb:     ['frost', [['bind', {k: 'ice'}]], ['iceblock', '', 'frost']],
  m_sky:      ['fire', [['fall', {k: 'meteor', n: 3}]], ['meteors', '', 'fire']],
  m_starbind: ['moon', [['vortex', {k: 'blacksun'}], ['fall', {k: 'stars', n: 5}]], ['starbind', 'stars', 'moon']],
  m_archon:   ['arcane', [['form', {k: 'archon'}]], ['diamond', 'wings', 'arcane']],
  m_unmake:   ['void', [['unmake', {k: 'void'}]], ['figure', 'flakes', 'void']],
  // ---- the cleric: holy light, dawn and the green of mending
  c_mend:     ['holy', [['bloom', {k: 'holy', who: 'party'}]], ['hands', 'plus', 'holy']],
  c_smite:    ['holy', [['pillar', {k: 'holyfire', at: 't', w: 8}], ['burst', {k: 'holy'}]], ['mace', 'rays', 'holy']],
  c_bless:    ['holy', [['surge', {k: 'halo'}]], ['halo', 'hands', 'holy']],
  c_renew:    ['nature', [['bloom', {k: 'leaf', who: 't'}]], ['sprout', '', 'nature']],
  c_grace:    ['holy', [['aura', {k: 'halo'}]], ['dove', '', 'holy']],
  c_sanct:    ['holy', [['shell', {k: 'dome', who: 'party'}]], ['dome', '', 'holy']],
  c_rise:     ['holy', [['revive', {k: 'holy'}]], ['figure', 'rays', 'holy']],
  c_judge:    ['holy', [['emblem', {k: 'scales', at: 't'}], ['pillar', {k: 'gold', at: 't', w: 14}], ['burst', {k: 'holy', big: 1}]], ['scales', '', 'holy']],
  c_beacon:   ['holy', [['pillar', {k: 'beacon', at: 't', w: 12, far: 1}], ['bloom', {k: 'holy', who: 't'}]], ['beacon', 'rays', 'holy']],
  c_aegis:    ['holy', [['emblem', {k: 'aegis'}], ['surge', {k: 'aegis'}]], ['shield', 'wings', 'holy']],
  c_dawn:     ['dawn', [['nova', {k: 'dawn', r: 50}], ['bloom', {k: 'dawn', who: 'party'}]], ['sun', 'horizon', 'dawn']],
  c_raise:    ['holy', [['sweep', {span: 1.5, r: 22, k: 'radiant', down: 1}], ['burst', {k: 'holy', big: 1}], ['quake', {k: 'sky', big: 1}]], ['figure', 'wings', 'holy']],
  c_choir:    ['holy', [['notes', {k: 'choir'}], ['bloom', {k: 'choir', who: 'party'}]], ['candles', 'notes', 'holy']],
  c_ground:   ['holy', [['erupt', {k: 'hallow', at: 'h'}]], ['circle', 'rays', 'holy']],
  c_mercy:    ['holy', [['emblem', {k: 'hand'}], ['shell', {k: 'mercy', who: 'party'}]], ['hand', '', 'holy']],
  c_martyr:   ['blood', [['bloom', {k: 'blood', who: 't'}]], ['heart', 'halo', 'blood']],      /* (no line from the caster: the gift rises on the friend, iq-m5-324a) */
  c_lantern:  ['holy', [['emblem', {k: 'lantern'}], ['surge', {k: 'lantern'}]], ['lantern', '', 'holy']],
  c_elder:    ['nature', [['pillar', {k: 'gold', at: 't', w: 6}], ['fall', {k: 'blade', n: 1}], ['hex', {g: 'antler', big: 1}]], ['eldertree', 'plus', 'nature']],
  c_avatar:   ['dawn', [['form', {k: 'dawnwings'}]], ['sun', 'wings', 'dawn']],
  c_miracle:  ['holy', [['revive', {k: 'miracle', all: 1}]], ['star8', 'figure', 'holy']],
  // ---- the paladin: gold and white light, hammers of light, the sun on the ground
  p_smite:    ['holy', [['sweep', {span: 1.5, r: 22, k: 'radiant', down: 1}], ['burst', {k: 'holy', cross: 1}]], ['sword', 'rays', 'holy']],
  p_charge:   ['holy', [['dash', {k: 'charge'}], ['burst', {k: 'holy', ring: 1}]], ['towershield', 'speed', 'holy']],      // iq-m5-137: the paladin a holy warrior (a charge, a radiant sweep, a hammer of judgement)
  p_radiant:  ['holy', [['sweep', {span: 2.6, r: 28, heavy: 1, k: 'radiant'}], ['burst', {k: 'holy'}]], ['greatsword', 'rays', 'holy']],
  p_light:    ['holy', [['bloom', {k: 'holy', who: 't'}]], ['hand', 'rays', 'holy']],      /* (no line from the caster: the light rises on the friend, iq-m5-324a) */
  p_shield:   ['holy', [['shell', {k: 'divine', who: 'self'}]], ['bubble', 'cross', 'holy']],
  p_consec:   ['holy', [['erupt', {k: 'consecrate', at: 'h'}]], ['sun', 'rings', 'holy']],
  p_hammer:   ['holy', [['missile', {k: 'hammer'}], ['burst', {k: 'holy', big: 1, cross: 1}]], ['hammer', 'scales', 'holy']],
  p_storm:    ['holy', [['sweep', {span: T, r: 32, spin: 2, k: 'radiant'}], ['nova', {k: 'holy', r: 44}]], ['spiral', 'cross', 'holy']],
  p_lay:      ['holy', [['revive', {k: 'hands'}]], ['hands', 'rays', 'holy']],
  p_avenger:  ['holy', [['chain', {k: 'shield', n: 2}]], ['shield', 'arc', 'holy']],
  p_wings:    ['holy', [['form', {k: 'goldwings'}]], ['wings', '', 'holy']],
  p_bulwark:  ['holy', [['taunt', {}], ['shell', {k: 'faith', who: 'self'}]], ['towershield', '', 'holy']],
  p_hammers:  ['holy', [['fall', {k: 'hammers', n: 3}]], ['hammers', '', 'holy']],
  p_sacred:   ['holy', [['dash', {k: 'guard'}], ['shell', {k: 'sacred', who: 't'}]], ['heart', 'sword', 'holy']],
  p_verdict:  ['holy', [['fall', {k: 'blade', n: 1, big: 1}], ['pillar', {k: 'verdict', at: 't', w: 10}], ['burst', {k: 'holy', big: 1}]], ['sword', 'scales', 'holy']],
  p_sunlance: ['dawn', [['beam', {k: 'sunlance', w: 5}]], ['spear', 'sun', 'dawn']],
  p_mythbane: ['dawn', [['missile', {k: 'hammer'}], ['pillar', {k: 'gold', at: 't', w: 8}], ['burst', {k: 'holy', big: 1}]], ['mythhammer', 'sun', 'dawn']],
  p_avatar:   ['dawn', [['form', {k: 'sun'}]], ['helm', 'rays', 'dawn']],
  p_interv:   ['holy', [['revive', {k: 'intervention', all: 1}]], ['hand', 'figure', 'holy']],
  // ---- the berserker: blood-red and ember; great sweeps, roars, the broken ground
  b_cleave:   ['blood', [['sweep', {span: 1.4, r: 26, heavy: 3, k: 'axe'}], ['quake', {k: 'earth'}], ['drops', {k: 'blood'}]], ['slamaxe', 'crack', 'blood']],
  b_roar:     ['fire', [['roar', {k: 'rage'}], ['nova', {k: 'blood', r: 44}], ['hex', {g: 'brokenshield'}]], ['howl', 'rings', 'fire']],
  b_quake:    ['earth', [['quake', {k: 'earth'}]], ['crack', 'ring', 'earth']],
  b_frenzy:   ['blood', [['roar', {k: 'frenzy', self: 1}], ['surge', {k: 'frenzy', who: 'self'}]], ['axes', 'rage', 'blood']],
  b_hide:     ['earth', [['aura', {k: 'hide'}]], ['pelt', '', 'earth']],
  b_whirl:    ['steel', [['sweep', {span: T, r: 34, spin: 5, heavy: 2, k: 'axe'}], ['nova', {k: 'blood', r: 40}], ['drops', {k: 'blood', light: 1}]], ['bladestorm', 'spin', 'blood']],
  b_gore:     ['steel', [['missile', {k: 'axe', n: 1}], ['drops', {k: 'blood', light: 1}]], ['ricochet', 'speed', 'blood']],
  b_undying:  ['fire', [['pillar', {k: 'rage', at: 'self', w: 12}], ['shell', {k: 'undying', who: 'self'}]], ['skull', 'flames', 'fire']],
  b_hurl:     ['steel', [['missile', {k: 'axe', n: 2}]], ['axe', 'speed', 'steel']],
  b_thirst:   ['blood', [['surge', {k: 'thirst', who: 'self'}]], ['cup', 'drops', 'blood']],
  b_rampage:  ['fire', [['form', {k: 'rampage'}]], ['horns', 'rage', 'fire']],
  b_bloodfr:  ['blood', [['drops', {k: 'blood'}], ['stab', {n: 1}], ['nova', {k: 'blood', r: 44}]], ['fang', 'drops', 'blood']],
  b_skyfall:  ['earth', [['quake', {k: 'sky', big: 1}]], ['figure', 'crack', 'earth']],
  b_deathless:['blood', [['shell', {k: 'deathless', who: 'self'}], ['emblem', {k: 'skullwings'}]], ['skull', 'wings', 'blood']],
  b_wolf:     ['blood', [['spirits', {k: 'redwolf', n: 1}]], ['wolf', '', 'blood']],
  b_elder:    ['blood', [['roar', {k: 'lion'}], ['bind', {k: 'rope'}]], ['elderfang', 'rage', 'blood']],
  b_skull:    ['steel', [['sweep', {span: 1, r: 20, down: 1, k: 'axe'}], ['hex', {g: 'skullcrack'}], ['burst', {k: 'bone'}]], ['skull', 'crack', 'steel']],
  b_wrath:    ['fire', [['form', {k: 'wrath'}]], ['flames', 'figure', 'fire']],
  b_vengeance:['blood', [['roar', {k: 'vengeance', big: 1}], ['surge', {k: 'vengeance'}]], ['mouth', 'flames', 'blood']],
  // ---- the rogue: steel and shadow, poison
  g_backstab: ['steel', [['stab', {n: 1}], ['burst', {k: 'blood', small: 1}]], ['dagger', 'back', 'steel']],
  g_poison:   ['poison', [['stab', {n: 1, k: 'venom'}], ['drops', {k: 'poison'}]], ['vial', '', 'poison']],
  g_smoke:    ['shadow', [['smoke', {k: 'bomb'}]], ['bomb', 'smoke', 'shadow']],
  g_fan:      ['steel', [['missile', {k: 'dagger', n: 8, ring: 1}]], ['daggers', 'fan', 'steel']],
  g_eye:      ['steel', [['aura', {k: 'edge'}]], ['eye', 'dagger', 'steel']],
  g_cheap:    ['earth', [['stab', {k: 'kick'}], ['bind', {k: 'daze'}]], ['boot', 'stars', 'earth']],
  g_step:     ['shadow', [['dash', {k: 'shadow'}]], ['mask', 'speed', 'shadow']],
  g_death:    ['blood', [['hex', {g: 'skull'}]], ['crosshair', 'skull', 'blood']],
  g_evade:    ['shadow', [['images', {k: 'blur'}]], ['figure', 'blur', 'shadow']],
  g_assass:   ['blood', [['stab', {n: 3}], ['burst', {k: 'crit'}]], ['dagger', 'drops', 'blood']],
  g_blades:   ['steel', [['form', {k: 'blades'}]], ['daggers', 'spin', 'steel']],
  g_ghost:    ['spirit', [['images', {k: 'mirror'}], ['sweep', {span: 1.1, r: 18, down: 1}]], ['mask', 'ghost', 'spirit']],
  g_lotus:    ['poison', [['erupt', {k: 'lotus', at: 't'}], ['missile', {k: 'barb'}], ['drops', {k: 'poison'}]], ['lotus', '', 'poison']],
  g_king:     ['holy', [['stab', {n: 1, k: 'gold'}], ['hex', {g: 'crownbreak', big: 1}]], ['crown', 'dagger', 'holy']],
  g_vanish:   ['shadow', [['smoke', {k: 'vanish'}], ['stab', {n: 3}]], ['cloak', 'smoke', 'shadow']],
  g_twins:    ['shadow', [['spirits', {k: 'twins', n: 2}]], ['mask', 'mask', 'shadow']],
  g_riftstep: ['void', [['vortex', {k: 'gate'}], ['images', {k: 'blur'}]], ['riftcloak', 'blur', 'void']],
  g_reaper:   ['void', [['unmake', {k: 'reaper'}]], ['scythe', '', 'void']],
  g_cuts:     ['blood', [['form', {k: 'cuts'}]], ['slashes', '', 'blood']],
  // ---- the warlock: green fire, shadow and curses
  w_curse:    ['fel', [['missile', {k: 'fel'}], ['hex', {g: 'agony'}]], ['skull', 'tendril', 'fel']],
  w_drain:    ['fel', [['beam', {k: 'drain', w: 3}]], ['drop', 'tendril', 'fel']],
  w_fury:     ['fel', [['surge', {k: 'fiend', who: 'fiend'}]], ['imp', 'rage', 'fel']],
  w_hex:      ['shadow', [['hex', {g: 'weak'}]], ['eye', 'rune', 'shadow']],
  w_pact:     ['blood', [['pillar', {k: 'pact', at: 'self', w: 9}], ['surge', {k: 'pact', who: 'self'}]], ['drop', 'pact', 'blood']],
  w_rain:     ['fel', [['fall', {k: 'felfire', n: 8}]], ['cloud', 'flames', 'fel']],
  w_terror:   ['shadow', [['still', {k: 'terror'}]], ['terror', '', 'shadow']],
  w_doom:     ['fel', [['pillar', {k: 'doom', at: 't', w: 8}], ['hex', {g: 'hourglass'}]], ['hourglass', 'skull', 'fel']],
  w_siphon:   ['fel', [['chain', {k: 'fel', n: 2}]], ['drop', 'fork', 'fel']],
  w_ward:     ['shadow', [['shell', {k: 'shadow', who: 'self'}]], ['mask', 'hexshield', 'shadow']],
  w_gate:     ['fire', [['vortex', {k: 'gate'}], ['spirits', {k: 'demons', n: 2}]], ['gate', 'imp', 'fire']],
  w_harvest:  ['fel', [['erupt', {k: 'souls', all: 1}]], ['scythe', 'souls', 'fel']],
  w_eclipse:  ['fel', [['vortex', {k: 'eclipse'}]], ['moon', 'sun', 'fel']],
  w_deep:     ['void', [['shell', {k: 'deep', who: 'self'}]], ['eye', 'tendril', 'void']],
  w_plague:   ['poison', [['fall', {k: 'ash', n: 9}], ['erupt', {k: 'plague', at: 't'}]], ['rat', 'cloud', 'poison']],
  w_bind:     ['arcane', [['shell', {k: 'gold', who: 'self'}], ['beam', {k: 'ghost', w: 3}]], ['chains', 'souls', 'arcane']],
  w_maw:      ['void', [['erupt', {k: 'souls', all: 1}], ['vortex', {k: 'eclipse'}]], ['maw', 'souls', 'void']],
  w_lord:     ['fire', [['form', {k: 'demonlord'}]], ['horns', 'flames', 'fire']],
  w_void:     ['void', [['unmake', {k: 'void2'}]], ['eye', 'void', 'void']],
  // ---- the bard: rose and gold; notes, rings of song
  v_ballad:   ['song', [['notes', {k: 'valour'}], ['surge', {k: 'song'}]], ['note', 'sword', 'song']],
  v_lull:     ['moon', [['notes', {k: 'lull'}], ['bind', {k: 'sleep'}]], ['moon', 'note', 'moon']],
  v_mend:     ['song', [['notes', {k: 'mend'}], ['bloom', {k: 'song', who: 'party'}]], ['heart', 'note', 'nature']],
  v_discord:  ['song', [['missile', {k: 'note'}], ['hex', {g: 'discord'}]], ['note', 'crack', 'song']],
  v_tempo:    ['song', [['aura', {k: 'tempo'}]], ['metronome', '', 'song']],
  v_charm:    ['song', [['missile', {k: 'heart'}], ['hex', {g: 'heart'}]], ['heart', 'sparkle', 'song']],
  v_anthem:   ['holy', [['emblem', {k: 'horn'}], ['surge', {k: 'anthem'}]], ['horn', 'note', 'holy']],
  v_requiem:  ['moon', [['notes', {k: 'dirge'}], ['burst', {k: 'sound'}]], ['bell', '', 'moon']],
  v_inspire:  ['song', [['emblem', {k: 'quill'}], ['surge', {k: 'inspire'}]], ['quill', 'note', 'song']],
  v_chord:    ['song', [['nova', {k: 'sound', r: 46}]], ['lute', 'rings', 'song']],
  v_legend:   ['holy', [['emblem', {k: 'book'}], ['surge', {k: 'legend'}]], ['book', 'rays', 'holy']],
  v_siren:    ['frost', [['still', {k: 'siren'}]], ['shell', 'wave', 'frost']],
  v_chorus:   ['song', [['notes', {k: 'chorus'}], ['bloom', {k: 'chorus', who: 'party'}]], ['notes', 'plus', 'song']],
  v_epic:     ['fire', [['roar', {k: 'epic'}], ['surge', {k: 'epic'}]], ['harp', 'flames', 'fire']],
  v_mirth:    ['song', [['quake', {k: 'mirth'}]], ['mask', 'crack', 'song']],
  v_muse:     ['arcane', [['emblem', {k: 'lyre'}], ['notes', {k: 'muse'}]], ['lyre', '', 'arcane']],
  v_elder:    ['song', [['roar', {k: 'epic'}], ['still', {k: 'lullaby'}]], ['elderlyre', 'notes', 'song']],
  v_saga:     ['holy', [['form', {k: 'saga'}]], ['scroll', 'rays', 'holy']],
  v_finale:   ['song', [['notes', {k: 'finale', all: 1}], ['nova', {k: 'sound', r: 70}]], ['bell', 'stars', 'song']],
  // ---- the paths (part B), each its own look now
  s_wall:     ['steel', [['shell', {k: 'rampart', who: 'party'}], ['emblem', {k: 'gauntlet'}]], ['shield', 'arrows', 'steel']],
  s_hold:     ['steel', [['missile', {k: 'barb'}], ['bind', {k: 'soulchains'}], ['taunt', {}]], ['spear', 'shield', 'steel']],
  s_bastion:  ['frost', [['shell', {k: 'iron', who: 'self'}], ['bloom', {k: 'holy', who: 'party'}]], ['tower', '', 'frost']],
  s_banner:   ['blood', [['emblem', {k: 'warbanner'}], ['surge', {k: 'warbanner'}]], ['banner', 'axes', 'blood']],
  s_press:    ['fire', [['roar', {k: 'press'}], ['surge', {k: 'press'}]], ['sword', 'chevrons', 'fire']],
  s_charge:   ['earth', [['dash', {k: 'grand'}], ['rift', {k: 'charge', len: 5}]], ['horse', '', 'earth']],
  s_brand:    ['dawn', [['hex', {g: 'brand'}], ['burst', {k: 'dawn'}]], ['brand', '', 'dawn']],
  s_judge:    ['holy', [['fall', {k: 'blade', n: 1, big: 1}], ['nova', {k: 'holy', at: 't', r: 36}]], ['sword', 'ring', 'holy']],
  s_wrath:    ['holy', [['fall', {k: 'blade', n: 1}], ['bind', {k: 'daze'}]], ['pillars', '', 'holy']],
  s_mend:     ['holy', [['sweep', {span: 1.1, r: 18, k: 'radiant', down: 1}], ['burst', {k: 'holy', big: 1}], ['nova', {k: 'holy', r: 30}]], ['hands', 'heart', 'holy']],
  s_bless:    ['holy', [['shell', {k: 'feathers', who: 'party'}]], ['feather', 'shield', 'holy']],
  s_dawn:     ['dawn', [['revive', {k: 'sunrise'}]], ['horizon', 'figure', 'dawn']],
  s_drink:    ['blood', [['drops', {k: 'veins'}], ['burst', {k: 'shatter'}]], ['goblet', '', 'blood']],
  s_gash:     ['blood', [['sweep', {span: .9, r: 16, k: 'thin', n: 2}], ['drops', {k: 'veins'}]], ['slashes', 'drops', 'blood']],
  s_feast:    ['blood', [['sweep', {span: T, r: 28, spin: 2, k: 'axe'}], ['drops', {k: 'mist', all: 1}]], ['fang', 'spin', 'blood']],
  s_crash:    ['earth', [['dash', {k: 'leap'}], ['quake', {k: 'crash'}]], ['boulder', 'crack', 'earth']],
  s_storm:    ['steel', [['sweep', {span: 2.4, r: 26, heavy: 1}], ['nova', {k: 'wind', r: 50}]], ['axes', 'cloud', 'steel']],
  s_quake:    ['fire', [['quake', {k: 'crash'}], ['bind', {k: 'daze'}]], ['flames', 'crack', 'fire']],
  s_hawk:     ['wind', [['spirits', {k: 'falcon', n: 1}], ['stab', {n: 3}]], ['hawk', 'paw', 'wind']],
  s_pack:     ['nature', [['hex', {g: 'paw'}]], ['paw', 'crosshair', 'nature']],
  s_alpha:    ['spirit', [['spirits', {k: 'alpha', n: 1, big: 1}]], ['wolf', 'moon', 'spirit']],
  s_aim:      ['steel', [['aura', {k: 'scope'}]], ['crosshair', 'eye', 'steel']],
  s_pierce:   ['steel', [['beam', {k: 'drain', w: 3}], ['bind', {k: 'rope'}], ['burst', {k: 'steel'}]], ['arrow', 'shards', 'steel']],
  s_dead:     ['blood', [['missile', {k: 'arrow', big: 1, trail: 'steel'}], ['hex', {g: 'crosshair', flash: 1}]], ['eye', 'arrow', 'blood']],
  s_venom:    ['poison', [['stab', {n: 1, k: 'venom'}], ['drops', {k: 'poison'}], ['burst', {k: 'shatter'}]], ['snake', '', 'poison']],
  s_mark:     ['blood', [['hex', {g: 'x'}]], ['x', 'drops', 'blood']],
  s_exec:     ['poison', [['stab', {n: 1, k: 'execute'}], ['burst', {k: 'crit'}]], ['axe', 'skull', 'poison']],
  s_smoke:    ['arcane', [['smoke', {k: 'bomb'}], ['still', {k: 'terror'}]], ['mirror', 'smoke', 'arcane']],
  s_caltrops: ['steel', [['erupt', {k: 'caltrops', at: 't'}]], ['caltrops', '', 'steel']],
  s_vanish:   ['arcane', [['smoke', {k: 'bomb'}], ['bind', {k: 'rope'}]], ['card', 'smoke', 'arcane']],
  s_burn:     ['fire', [['missile', {k: 'firebolt'}], ['burst', {k: 'ignite'}]], ['flame', '', 'fire']],
  s_wave:     ['fire', [['nova', {k: 'fire', r: 70}]], ['flames', 'wave', 'fire']],
  s_phoenix:  ['fire', [['revive', {k: 'holy'}], ['bloom', {k: 'ember', who: 'self'}], ['burst', {k: 'holy', big: 1}]], ['phoenix', '', 'fire']],
  s_chill:    ['frost', [['missile', {k: 'frostbolt'}], ['bind', {k: 'frost'}]], ['icicle', '', 'frost']],
  s_lance:    ['frost', [['beam', {k: 'icelance', w: 4}]], ['spear', 'shards', 'frost']],
  s_winter:   ['frost', [['nova', {k: 'frost', r: 46}], ['hex', {g: 'brokenshield'}]], ['snowflake', 'cloud', 'frost']],
  s_fore:     ['arcane', [['still', {k: 'clock'}], ['aura', {k: 'glint'}]], ['eye', 'shield', 'arcane']],
  s_veil:     ['moon', [['surge', {k: 'veil'}]], ['veil', 'stars', 'moon']],
  s_return:   ['moon', [['revive', {k: 'stars'}]], ['figure', 'stars', 'moon']],
  s_smite:    ['dawn', [['missile', {k: 'hammer', fall: 1}], ['pillar', {k: 'inquisitor', at: 't', w: 9}]], ['hammer', 'flame', 'dawn']],
  s_purge:    ['holy', [['hex', {g: 'brokenshield'}], ['nova', {k: 'wind', r: 40}]], ['flame', 'ring', 'holy']],
  s_trial:    ['fire', [['erupt', {k: 'consecrate', at: 'h'}], ['bind', {k: 'daze'}]], ['pyre', '', 'fire']],
  s_feed:     ['arcane', [['hex', {g: 'antler', big: 1}], ['drops', {k: 'veins'}]], ['drop', 'imp', 'arcane']],
  s_imps:     ['arcane', [['spirits', {k: 'imps', n: 3}]], ['imp', 'imp', 'arcane']],
  s_greater:  ['arcane', [['vortex', {k: 'gate2'}], ['spirits', {k: 'greater', n: 1, big: 1}]], ['horns', 'gate', 'arcane']],
  s_wither:   ['fel', [['hex', {g: 'wither'}]], ['leaf', 'skull', 'fel']],
  s_rot:      ['poison', [['erupt', {k: 'consecrate', at: 'h'}], ['drops', {k: 'poison'}]], ['tendril', 'fork', 'poison']],
  s_ruin:     ['fel', [['unmake', {k: 'ruin'}]], ['ruin', '', 'fel']],
  s_drum:     ['fire', [['quake', {k: 'earth'}], ['nova', {k: 'wind', r: 40}], ['notes', {k: 'valour'}]], ['drum', '', 'fire']],
  s_saga:     ['holy', [['notes', {k: 'mend'}], ['bloom', {k: 'holy', who: 'party'}]], ['runestone', '', 'holy']],
  s_thunder:  ['storm', [['beam', {k: 'sunlance', w: 5}], ['chain', {k: 'storm', n: 2}]], ['lute', 'bolt', 'storm']],
  s_hymn:     ['nature', [['notes', {k: 'hymn'}], ['bloom', {k: 'hymn', who: 't'}]], ['note', 'leaf', 'nature']],
  s_lull:     ['moon', [['still', {k: 'lullaby'}], ['notes', {k: 'lull'}]], ['moon', 'stars', 'moon']],
  s_chorus:   ['nature', [['notes', {k: 'chorus2'}], ['bloom', {k: 'chorus2', who: 'party'}]], ['notes', 'heart', 'nature']]
};
/* each skill's own release and impact (iq-m5-137, the user's point 13: "every skill its own unique animation"): [how the
   power leaves the hand or gathers round the caster, how it lands], drawn by view/spells.js LAYERS.sig on top of the
   skill's layers. Given to every skill whose cast moved like another's in another colour (tools/police/skillanim137.mjs),
   and to the reworked paladin's; no two the same. Friends' rise and open, harms' come down and in. */
export const SIG = {
  k_titan: ['stomp', 'quake'], b_rampage: ['slashX', 'splashcrown'], b_wrath: ['rise', 'spikes'], c_avatar: ['rise', 'crownup'], g_blades: ['spokes', 'shatter'],
  g_cuts: ['slashX', 'shatter'], m_archon: ['star5', 'rune'], p_avatar: ['spokes', 'crownup'], p_wings: ['orbit', 'crownup'], r_eternal: ['ripple', 'petals'], v_saga: ['star5', 'shatter'],
  w_lord: ['stomp', 'tri'], b_roar: ['ripple', 'spikes'], b_thirst: ['shroud', 'splashcrown'], b_undying: ['rise', 'bars'], b_wolf: ['ripple', 'eye'], c_aegis: ['shroud', 'ringhalo'],
  c_choir: ['star5', 'petals'], c_dawn: ['spokes', 'petals'], c_mend: ['skyfall', 'petals'], c_miracle: ['star5', 'crownup'], c_sanct: ['shroud', 'rune'], g_evade: ['slashX', 'twister'],
  g_smoke: ['stomp', 'twister'], g_vanish: ['shroud', 'implode'], k_banner: ['stomp', 'stack'], k_bulwark: ['shroud', 'bars'], k_last: ['rise', 'plus'], k_oath: ['slashX', 'ringhalo'],
  k_rally: ['ripple', 'stack'], k_unbroken: ['twin', 'bars'], m_haste: ['orbit', 'stack'], m_images: ['star5', 'twister'], m_shield: ['orbit', 'rune'], p_bulwark: ['stomp', 'rune'],
  p_interv: ['shroud', 'plus'], p_lay: ['beads', 'plus'], c_rise: ['lob', 'ringhalo'], c_raise: ['skyfall', 'crownup'], s_dawn: ['fan', 'petals'], s_return: ['helix', 'rune'],
  p_sacred: ['twin', 'ringhalo'], p_shield: ['shroud', 'crownup'], s_alpha: ['stomp', 'eye'], s_bless: ['orbit', 'petals'], s_chorus: ['stomp', 'petals'], s_drink: ['orbit', 'splashcrown'],
  s_drum: ['ripple', 'quake'], s_feed: ['spokes', 'implode'], s_fore: ['skyfall', 'eye'], s_hawk: ['orbit', 'spikes'], s_hold: ['stomp', 'bars'], s_imps: ['orbit', 'shatter'],
  s_press: ['slashX', 'spikes'], s_banner: ['stomp', 'crownup'], s_saga: ['star5', 'ringhalo'], s_smoke: ['ripple', 'twister'], v_anthem: ['ripple', 'crownup'],
  v_ballad: ['orbit', 'ringhalo'], v_chorus: ['rise', 'ringhalo'], v_epic: ['rise', 'stack'], v_inspire: ['star5', 'plus'], v_legend: ['shroud', 'stack'], v_mend: ['orbit', 'plus'],
  w_deep: ['stomp', 'implode'], w_fury: ['spokes', 'spikes'], w_pact: ['rise', 'implode'], w_ward: ['shroud', 'eye'], b_cleave: ['fan', 'crater'], b_gore: ['slashX', 'crater'],
  b_whirl: ['spokes', 'splashcrown'], c_smite: ['skyfall', 'needle'], g_death: ['hook', 'tri'], g_reaper: ['hook', 'crater'], k_cleave: ['fan', 'spikes'],
  k_kingfall: ['skyfall', 'crater'], k_wbreak: ['twin', 'shatter'], k_whirl: ['spokes', 'quake'], m_arc: ['zig', 'spikes'], m_hex: ['ribbon', 'tri'], m_nova: ['ripple', 'shatter'],
  m_soul: ['helix', 'needle'], m_unmake: ['beads', 'implode'], p_storm: ['spokes', 'rune'], r_ghost: ['beads', 'spikes'], r_mark: ['twin', 'eye'], r_rite: ['fan', 'tri'],
  s_brand: ['skyfall', 'rune'], s_dead: ['twin', 'plus'], s_lance: ['beads', 'shatter'], s_lull: ['ribbon', 'ringhalo'], s_mark: ['lob', 'tri'], s_pack: ['furrow', 'eye'],
  s_ruin: ['furrow', 'crater'], s_smite: ['skyfall', 'plus'], s_thunder: ['zig', 'quake'], s_wave: ['furrow', 'splashcrown'], s_winter: ['ripple', 'rain'], s_wither: ['ribbon', 'rain'],
  v_charm: ['hook', 'petals'], v_chord: ['furrow', 'stack'], v_discord: ['zig', 'tri'], w_curse: ['helix', 'rain'], w_doom: ['skyfall', 'bars'], w_hex: ['hook', 'bars'],
  w_siphon: ['helix', 'implode'], w_terror: ['hook', 'eye'], w_void: ['furrow', 'implode'], p_smite: ['skyfall', 'spikes'], p_charge: ['furrow', 'shatter'], p_radiant: ['fan', 'plus'],
  p_hammer: ['hook', 'needle'], p_consec: ['ripple', 'rune'], p_light: ['beads', 'petals'], c_renew: ['ribbon', 'petals'], g_step: ['twin', 'twister'], s_hymn: ['lob', 'plus'],
  // the mythic deeds (CG2): each its own release and impact
  k_oldkings: ['stomp', 'ringhalo'], r_hollow: ['beads', 'needle'], m_starbind: ['helix', 'twister'], c_elder: ['rise', 'petals'], p_mythbane: ['skyfall', 'shatter'],
  b_elder: ['star5', 'splashcrown'], g_riftstep: ['shroud', 'twister'], w_maw: ['zig', 'implode'], v_elder: ['ribbon', 'eye'],
  // the north's mastery tomes (CG4): each its own release and impact
  k_rimewall: ['stomp', 'shatter'], r_snowblind: ['fan', 'rain'], m_shatterfall: ['skyfall', 'twister'], c_hearth: ['rise', 'ringhalo'], p_aurora: ['ribbon', 'needle'],
  b_bearsark: ['star5', 'crater'], g_whiteout: ['shroud', 'petals'], w_gauntbind: ['hook', 'shatter'], v_skaldsaga: ['orbit', 'stack']
};
/* the paths' higher forms (iq-m5-319): each carried skill's cast is several beats of its own (view/spells.js aegis, herd,
   lotus, prison, covenant) over the shared ones, the form's sigil turning under the caster (formsig) and its own release
   and impact (SIG); the always-on skills are never cast (their tells are view/formfx.js's) but have their own icons */
Object.assign(SPELLS, {
  x_unyield:   ['steel', [['taunt', {}], ['shell', {k: 'tower', who: 'self'}], ['pillar', {k: 'gold', at: 'self', w: 12}], ['formsig', {k: 'ironwall'}]], ['towershield', 'mountain', 'steel']],
  x_host:      ['holy', [['emblem', {k: 'warbanner'}], ['roar', {k: 'rally'}], ['shell', {k: 'feathers', who: 'party'}], ['formsig', {k: 'warmaster'}]], ['banner', 'wings', 'holy']],
  x_daybreak:  ['dawn', [['sweep', {span: 1.6, r: 34, heavy: 1}], ['beam', {k: 'sunlance', w: 5}], ['drops', {k: 'mist', all: 1}], ['formsig', {k: 'justicar'}]], ['sword', 'horizon', 'dawn']],
  x_aegis:     ['holy', [['aegis', {}], ['bloom', {k: 'holy', who: 'party'}], ['formsig', {k: 'sunwarden'}]], ['dome', 'rays', 'dawn']],
  x_heart:     ['blood', [['surge', {k: 'redthirst', who: 'self'}], ['nova', {k: 'fire', r: 36}], ['drops', {k: 'veins', all: 1}], ['formsig', {k: 'bloodsworn'}]], ['heart', 'drops', 'blood']],
  x_heaven:    ['fire', [['quake', {k: 'world', big: 1}], ['fall', {k: 'embers', n: 8}], ['formsig', {k: 'wrathborn'}]], ['boulder', 'wings', 'fire']],
  x_stampede:  ['spirit', [['herd', {n: 3}], ['rift', {k: 'charge', len: 5}], ['formsig', {k: 'packlord'}]], ['antler', 'speed', 'spirit']],
  x_ruin:      ['blood', [['missile', {k: 'arrow', n: 5, fan: 1, arc: 26, trail: 'blood'}], ['fall', {k: 'arrows', n: 6}], ['formsig', {k: 'marksman'}]], ['arrows4', 'drops', 'blood']],
  x_lotus:     ['poison', [['dash', {k: 'blink'}], ['lotus', {}], ['drops', {k: 'venom', all: 1}], ['formsig', {k: 'nightblade'}]], ['lotus', 'fork', 'poison']],
  x_faces:     ['arcane', [['images', {k: 'ghost'}], ['smoke', {k: 'trick'}], ['formsig', {k: 'phantom'}]], ['mask', 'souls', 'arcane']],
  x_pyre:      ['fire', [['nova', {k: 'fire', at: 't', r: 40}], ['pillar', {k: 'flame', at: 't', w: 14}], ['fall', {k: 'embers', n: 14, foes: 1}], ['formsig', {k: 'infernalist'}]], ['pyre', 'flames', 'fire']],
  x_prison:    ['frost', [['prison', {}], ['bind', {k: 'ice'}], ['formsig', {k: 'rimecaller'}]], ['iceblock', 'ring', 'frost']],
  x_fate:      ['moon', [['pillar', {k: 'beacon', at: 't', w: 12, far: 1}], ['fall', {k: 'stars', n: 5}], ['bloom', {k: 'holy', who: 't'}], ['formsig', {k: 'starseer'}]], ['star8', 'hands', 'moon']],
  x_litany:    ['holy', [['chain', {k: 'holy', n: 2}], ['pillar', {k: 'holyfire', at: 't', w: 7}], ['formsig', {k: 'purifier'}]], ['book', 'flame', 'holy']],
  x_fiendpyre: ['fel', [['nova', {k: 'fire', at: 't', r: 44}], ['pillar', {k: 'flame', at: 't', w: 10}], ['burst', {k: 'fire', big: 1}], ['formsig', {k: 'fiendbinder'}]], ['imp', 'flames', 'fel']],
  x_covenant:  ['shadow', [['covenant', {}], ['nova', {k: 'echo', r: 56}], ['formsig', {k: 'blightblade'}]], ['runestone', 'tendril', 'shadow']],
  x_fallen:    ['song', [['roar', {k: 'press'}], ['notes', {k: 'saga'}], ['surge', {k: 'roar'}], ['formsig', {k: 'runesinger'}]], ['drum', 'rune', 'song']],
  x_verse:     ['song', [['revive', {k: 'angel'}], ['notes', {k: 'choir'}], ['formsig', {k: 'songweaver'}]], ['lute', 'wings', 'song']],
  o_wall:      ['steel', [['aura', {k: 'wall', form: 1}]], ['gate', 'shield', 'steel']],
  o_command:   ['holy', [['aura', {k: 'command', form: 1}]], ['horn', 'chevrons', 'holy']],
  o_fury:      ['holy', [['aura', {k: 'fury', form: 1}]], ['mace', 'rage', 'holy']],
  o_radiant:   ['holy', [['aura', {k: 'radiant', form: 1}]], ['sun', 'shield', 'holy']],
  o_tide:      ['blood', [['aura', {k: 'tide', form: 1}]], ['drop', 'wave', 'blood']],
  o_unstop:    ['fire', [['aura', {k: 'unstop', form: 1}]], ['boot', 'rage', 'fire']],
  o_wild:      ['nature', [['aura', {k: 'wild', form: 1}]], ['paw', 'leaves', 'nature']],
  o_still:     ['moon', [['aura', {k: 'still', form: 1}]], ['quiver', 'eye', 'moon']],
  o_cold:      ['frost', [['aura', {k: 'cold', form: 1}]], ['dagger', 'sparkle', 'frost']],
  o_slip:      ['arcane', [['aura', {k: 'slip', form: 1}]], ['cloak', 'blur', 'arcane']],
  o_flame:     ['fire', [['aura', {k: 'flame', form: 1}]], ['flame', 'spin', 'fire']],
  o_bitter:    ['frost', [['aura', {k: 'bitter', form: 1}]], ['snowflake', 'shards', 'frost']],
  o_presc:     ['moon', [['aura', {k: 'presc', form: 1}]], ['eye', 'stars', 'moon']],
  o_faith:     ['holy', [['aura', {k: 'faith', form: 1}]], ['hammer', 'plus', 'holy']],
  o_leash:     ['fel', [['aura', {k: 'leash', form: 1}]], ['chains', 'imp', 'fel']],
  o_wither:    ['poison', [['aura', {k: 'wither', form: 1}]], ['skull', 'flakes', 'poison']],
  o_rouse:     ['song', [['aura', {k: 'rouse', form: 1}]], ['mouth', 'note', 'song']],
  o_soothe:    ['song', [['aura', {k: 'soothe', form: 1}]], ['harp', 'wind', 'song']]
});
/* Ascension V's crowns (R9): each its own cast over the crown of light rising (view/spells.js crownrise), the form's sigil
   turning under the caster and its own release and impact; the icon a crown at the corner (view/skillicons.js marks it gold) */
Object.assign(SPELLS, {
  cr_bastion:    ['steel', [['shell', {k: 'tower', who: 'party'}], ['pillar', {k: 'gold', at: 'self', w: 18}], ['formsig', {k: 'ironwall'}], ['crownrise', {k: 'ironwall', n: 5, cut: 'spike'}]], ['tower', 'crown', 'steel']],
  cr_banner:     ['holy', [['emblem', {k: 'warbanner'}], ['roar', {k: 'rally'}], ['bloom', {k: 'holy', who: 'party'}], ['formsig', {k: 'warmaster'}], ['crownrise', {k: 'warmaster', n: 3, cut: 'leaf'}]], ['banner', 'crown', 'holy']],
  cr_judgement:  ['dawn', [['beam', {k: 'sunlance', w: 8}], ['sweep', {span: 2, r: 40, heavy: 1}], ['fall', {k: 'stars', n: 7}], ['formsig', {k: 'justicar'}], ['crownrise', {k: 'justicar', n: 7, cut: 'spike'}]], ['greatsword', 'crown', 'dawn']],
  cr_noon:       ['holy', [['pillar', {k: 'beacon', at: 'self', w: 22}], ['bloom', {k: 'holy', who: 'party'}], ['nova', {k: 'holy', r: 40}], ['formsig', {k: 'sunwarden'}], ['crownrise', {k: 'sunwarden', n: 9, cut: 'round'}]], ['sun', 'crown', 'dawn']],
  cr_bloodmoon:  ['blood', [['surge', {k: 'redthirst', who: 'self'}], ['sweep', {span: 6.3, r: 30, heavy: 1}], ['drops', {k: 'veins', all: 1}], ['formsig', {k: 'bloodsworn'}], ['crownrise', {k: 'bloodsworn', n: 4, cut: 'spike'}]], ['moon', 'crown', 'blood']],
  cr_skyrend:    ['fire', [['fall', {k: 'embers', n: 16}], ['quake', {k: 'world', big: 1}], ['nova', {k: 'fire', at: 't', r: 48}], ['formsig', {k: 'wrathborn'}], ['crownrise', {k: 'wrathborn', n: 6, cut: 'spike'}]], ['meteor', 'crown', 'fire']],
  cr_wildhunt:   ['spirit', [['herd', {n: 5}], ['spirits', {k: 'wolf'}], ['formsig', {k: 'packlord'}], ['crownrise', {k: 'packlord', n: 4, cut: 'leaf'}]], ['wolf', 'crown', 'spirit']],
  cr_volley:     ['blood', [['missile', {k: 'arrow', n: 7, fan: 1, arc: 40, trail: 'blood'}], ['fall', {k: 'arrows', n: 10}], ['formsig', {k: 'marksman'}], ['crownrise', {k: 'marksman', n: 7, cut: 'leaf'}]], ['arrows2', 'crown', 'blood']],
  cr_eclipse:    ['shadow', [['dash', {k: 'blink'}], ['lotus', {}], ['smoke', {k: 'trick'}], ['formsig', {k: 'nightblade'}], ['crownrise', {k: 'nightblade', n: 3, cut: 'round'}]], ['daggers', 'crown', 'shadow']],
  cr_masque:     ['arcane', [['images', {k: 'ghost'}], ['vortex', {k: 'arcane'}], ['formsig', {k: 'phantom'}], ['crownrise', {k: 'phantom', n: 5, cut: 'round'}]], ['mirror', 'crown', 'arcane']],
  cr_sunfall:    ['fire', [['missile', {k: 'fireball', n: 1}], ['nova', {k: 'fire', at: 't', r: 56}], ['pillar', {k: 'flame', at: 't', w: 18}], ['formsig', {k: 'infernalist'}], ['crownrise', {k: 'infernalist', n: 8, cut: 'spike'}]], ['sun', 'crown', 'fire']],
  cr_heartfrost: ['frost', [['prison', {}], ['nova', {k: 'frost', at: 't', r: 44}], ['fall', {k: 'snow', n: 12}], ['formsig', {k: 'rimecaller'}], ['crownrise', {k: 'rimecaller', n: 6, cut: 'spike'}]], ['snowflake', 'crown', 'frost']],
  cr_stars:      ['moon', [['fall', {k: 'stars', n: 9}], ['pillar', {k: 'beacon', at: 't', w: 16, far: 1}], ['bloom', {k: 'holy', who: 't'}], ['formsig', {k: 'starseer'}], ['crownrise', {k: 'starseer', n: 7, cut: 'round'}]], ['star8', 'crown', 'moon']],
  cr_purge:      ['holy', [['chain', {k: 'holy', n: 4}], ['pillar', {k: 'holyfire', at: 't', w: 10}], ['burst', {k: 'fire', big: 1}], ['formsig', {k: 'purifier'}], ['crownrise', {k: 'purifier', n: 5, cut: 'leaf'}]], ['hammer', 'crown', 'holy']],
  cr_unchained:  ['fel', [['burst', {k: 'fire', big: 1}], ['nova', {k: 'fire', at: 't', r: 52}], ['bind', {k: 'chain'}], ['formsig', {k: 'fiendbinder'}], ['crownrise', {k: 'fiendbinder', n: 4, cut: 'spike'}]], ['chains', 'crown', 'fel']],
  cr_doom:       ['shadow', [['covenant', {}], ['hex', {k: 'doom'}], ['nova', {k: 'echo', r: 64}], ['formsig', {k: 'blightblade'}], ['crownrise', {k: 'blightblade', n: 3, cut: 'spike'}]], ['skull', 'crown', 'shadow']],
  cr_saga:       ['song', [['notes', {k: 'saga'}], ['roar', {k: 'press'}], ['emblem', {k: 'warbanner'}], ['formsig', {k: 'runesinger'}], ['crownrise', {k: 'runesinger', n: 6, cut: 'leaf'}]], ['runestone', 'crown', 'song']],
  cr_encore:     ['song', [['notes', {k: 'choir'}], ['bloom', {k: 'holy', who: 'party'}], ['shell', {k: 'feathers', who: 'party'}], ['formsig', {k: 'songweaver'}], ['crownrise', {k: 'songweaver', n: 8, cut: 'round'}]], ['harp', 'crown', 'song']]
});
Object.assign(SIG, {cr_bastion: ['stomp', 'bars'], cr_banner: ['spokes', 'stack'], cr_judgement: ['fan', 'shatter'], cr_noon: ['ribbon', 'ringhalo'], cr_bloodmoon: ['orbit', 'crater'], cr_skyrend: ['skyfall', 'crater'],
  cr_wildhunt: ['furrow', 'twister'], cr_volley: ['fan', 'rain'], cr_eclipse: ['twin', 'implode'], cr_masque: ['orbit', 'eye'], cr_sunfall: ['lob', 'quake'], cr_heartfrost: ['beads', 'shatter'],
  cr_stars: ['star5', 'needle'], cr_purge: ['zig', 'splashcrown'], cr_unchained: ['hook', 'crater'], cr_doom: ['ripple', 'implode'], cr_saga: ['star5', 'spikes'], cr_encore: ['ribbon', 'petals']});
Object.assign(SIG, {x_unyield: ['stomp', 'shatter'], x_host: ['spokes', 'ringhalo'], x_daybreak: ['fan', 'rain'], x_aegis: ['shroud', 'petals'], x_heart: ['rise', 'crater'], x_heaven: ['skyfall', 'quake'],
  x_stampede: ['furrow', 'spikes'], x_ruin: ['fan', 'needle'], x_lotus: ['twin', 'petals'], x_faces: ['orbit', 'twister'], x_pyre: ['lob', 'splashcrown'], x_prison: ['beads', 'bars'],
  x_fate: ['beads', 'ringhalo'], x_litany: ['zig', 'needle'], x_fiendpyre: ['lob', 'crater'], x_covenant: ['ripple', 'tri'], x_fallen: ['star5', 'stack'], x_verse: ['ribbon', 'crownup']});
for (const [id, [rel, hit]] of Object.entries(SIG)) if (SPELLS[id] && !SPELLS[id][1].some(l => l[0] === 'sig')) SPELLS[id][1].push(['sig', {rel, hit}]);
/* Raise the Fallen (iq-m5-063) and the rest are in SPELLS above; a skill id's look, or null */
export const lookOf = id => SPELLS[id] || null;
/* the side a skill's cast is on, by its kind ('friend', 'harm' or 'mixed') */
export const sideOfKind = kind => FRIEND_KINDS.has(kind) ? 'friend' : MIXED_KINDS.has(kind) ? 'mixed' : 'harm';
/* whether a unit stands against the player: a foe, or in our own warband's raid on a rival hall the hall's heroes (our
   warband raids as team 1 there, so its good is the player's good and the defenders' good is theirs) */
export const enemyOf = (run, u) => !!u && u.team != null && (run && run.raid && run.raid.ours ? u.team === 0 : u.team !== 0);
