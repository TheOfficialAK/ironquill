/* The south's new uniques (iq-m5-353, the Armoury Plan's G12 and G13; docs/designs/gear-design.html section 4): one
   for each of today's bases that had none, so a legendary flail is no longer a Dawnbreaker (15); two regional seconds
   for each southern region, drawn only there (10); armour, two for each armour slot (8); rings, amulets and trinkets,
   two of each (6). They come from the same rolls as before (about one legendary in five, one ancestral in three are a
   unique), so no drop is added: a unique rolled for a base that has its own is that base's; one rolled in a dungeon of a
   region with a second of that kind is now and then the region's (by the piece's own hash, never a die), else today's.
   Each does something seen in the fight on a mechanic the fight already plays (sim/run.js, sim/armouryfx.js): its power
   is kept on POWERS but not enumerable (as the makers' are), so nothing rolls it, the Armourer's Roll never learns it and
   the library still counts its 45; the piece names it with it.pw.
   Each: [name, kind, the card's words, base or null, region or null, slot (armour and jewellery), power [kind, strength,
   unit], the chronicle's words, the look's words (drawn by tools/art/armoury353.py), its ramps [body, accent]].
   Pure data: imports nothing. */
export const UNIQUES = {
  // ---- G12, one for each base that had none
  ironvow:     ['Ironvow', 'sword', 'After a kill, the next blow strikes critically and {v} harder.', 'Broadsword', null, null, ['killCrit', .25, 'pc'], 'keeps its vow on the next one', 'a broad grey blade with an oath cut down the fuller and a chain wound round the grip', ['#5a6470', '#c8a050']],
  saltreaver:  ['Barnacle-Edge', 'sword', '{v} more damage on flooded, fogged or fen ground.', 'Arming Sword', null, null, ['wetDmg', .25, 'pc'], 'cuts like the tide coming in', 'a sea-steel blade gone pale with salt, barnacles crusted on the guard', ['#7a9aa8', '#d8e8e0']],
  greyhewer:   ['The Grey Hewer', 'axe', 'The first blow on an unhurt foe lands {v} harder, and strikes critically if the foe is not after the wearer.', 'Bearded Axe', null, null, ['openHit', .25, 'pc'], 'opens the fight with a hewing blow', 'a long-bearded axe head notched like a saw, its haft wrapped in grey hide', ['#6a6a70', '#a87a4a']],
  hartsbane:   ['Hartsbane', 'bow', 'The first shot at an unhurt foe always strikes critically, and {v} harder.', 'Hunting Bow', null, null, ['firstCrit', .35, 'pc'], 'finds the heart with the first shaft', 'a yew bow with a stag\'s head carved at the grip and antler tips', ['#7a5030', '#e0c8a0']],
  gullwing:    ['Gullwing', 'bow', 'A shot loosed straight after stepping back strikes {v} harder.', 'Recurve', 'heartland', null, ['kiteShot', .3, 'pc'], 'looses as it falls back, like a gull on the wind', 'white limbs swept back like wings; now and then a feather drifts down', ['#e0e4e8', '#8a9aa8']],
  ferrypole:   ['The Ferryman\'s Pole', 'staff', 'Spells shove the foe a pace back; every third staggers it, and those blows land {v} harder.', 'Rod', null, null, ['shove', .15, 'pc'], 'poles the foe back across the water', 'a punt pole with a lantern on its hook, a wet line halfway up', ['#5a4a3a', '#f0c870']],
  lambward:    ['Lambward', 'staff', 'The wearer\'s healing on an ally below half health is {v} stronger.', 'Crook', null, null, ['lowHeal', .3, 'pc'], 'brings {a} back into the fold', 'a shepherd\'s crook of pale ash, a lamb\'s fleece knotted under the hook', ['#d8ccb0', '#f0f0e8']],
  tollbreaker: ['Tollbreaker', 'mace', 'Wraps round a guard: a foe\'s block never stops it, and every fifth blow staggers it ({v} harder that blow).', 'Flail', null, null, ['tollbreak', .2, 'pc'], 'swings round the guard', 'three heads on toll-chain, a snapped padlock for a pommel', ['#4a4a50', '#a8a8b0']],
  millersluck: ['Miller\'s Luck', 'shield', 'The first blow on the wearer each fight is turned aside and sent straight back at {v} of its strength.', 'Buckler', 'vellmarch', null, ['returnFirst', 1, 'pc'], 'sends the blow back where it came from', 'a small millstone for a face, dusted pale with flour', ['#a8a090', '#e8e0d0']],
  hearthguard: ['The Hearth-Warden\'s Kite', 'shield', 'Allies beside the wearer take {v} less.', 'Kite Shield', null, null, ['bell', .07, 'pc'], 'keeps the fire from {a}', 'a kite shield painted with a hearth and its fire, a soot-black rim', ['#7a2a1a', '#f0a040']],
  blackleaf:   ['Blackleaf', 'tome', 'Each kill brings every skill round {v} sooner.', 'Grimoire', null, null, ['killCd', 2.5, 's'], 'turns a black page', 'a grimoire bound in leaves gone black, one of them always turning', ['#2a2a2a', '#7aa858']],
  kestrel:     ['Kestrel', 'hatchet', 'Once a fight, its throw finds a foe\'s back: that blow strikes critically and {v} harder.', 'Throwing Axe', null, null, ['between', .4, 'pc'], 'stoops like a kestrel', 'a narrow throwing axe with a barred brown head, a feather tied at the haft', ['#8a5a3a', '#d8b890']],
  gutterblade: ['Gutterblade', 'dagger', 'Each kill quickens the wearer\'s blows by {v} for 4 seconds.', 'Long Knife', null, null, ['killHaste', .22, 'pc'], 'moves faster in the gutter', 'a long knife ground thin as a reed, the grip bound in black cord', ['#3a3a40', '#a0a0a8']],
  sicklemoon:  ['Sickle-Moon', 'dagger', '{v} more damage while below half health.', 'Curved Dagger', null, null, ['lowDmg', .18, 'pc'], 'cuts deeper in the dark of it', 'a curved blade bright as a new moon, a dark stone at the pommel', ['#c8d0e0', '#4a5a8a']],
  nightingale: ['The Nightingale', 'lute', 'The wearer\'s heals leave a soft light that mends {v} more over the next few seconds.', 'Harp', null, null, ['glow', .3, 'pc'], 'sings {a} whole again', 'a small harp of dark wood, a carved bird on its pillar, strung in silver', ['#4a3020', '#d8d8e0']],
  // ---- G12, the regional seconds: two for each southern region, drawn only there
  cryptbell:   ['The Crypt-Bell', 'mace', 'Every fourth blow tolls: it staggers the foe and slows every foe close by for {v}.', null, 'vellmarch', null, ['toll', 1.5, 's'], 'tolls over the dead', 'a green bronze bell for a head, always wet; a ripple on the floor when it tolls', ['#4a7a5a', '#a8d0a0']],
  ossuaryward: ['The Ossuary Ward', 'shield', 'Takes {v} less while below 30% health.', null, 'vellmarch', null, ['steady', .18, 'pc'], 'stands among the bones', 'a heater shield faced with old bone, a skull at the boss', ['#d8d0b8', '#6a6050']],
  heraldblade: ['The Herald\'s Blade', 'sword', 'Allies beside the wearer take {v} less.', null, 'heartland', null, ['bell', .06, 'pc'], 'calls {a} to stand fast', 'a long blade with a tabard-red grip and a gilt lion on the cross', ['#c8c8d0', '#b02a2a']],
  harvestsickle: ['The Harvest Sickle', 'dagger', 'Each kill heals the wearer {v} of their health.', null, 'heartland', null, ['killHeal', .05, 'pc'], 'reaps and is fed', 'a curved reaping blade with a wheat-sheaf bound at the grip', ['#c8b070', '#e8d8a0']],
  brackwater:  ['Brackwater', 'bow', 'Its arrows leave the foe in clinging mire, slowed for {v}.', null, 'gloamfen', null, ['mireShot', 2, 's'], 'mires the foe', 'bog-oak limbs bound in reed, a drip of black water at the nock', ['#3a3020', '#6a8a4a']],
  mirehymnal:  ['The Mire Hymnal', 'tome', '{v} more damage on flooded, fogged or fen ground.', null, 'gloamfen', null, ['wetDmg', .22, 'pc'], 'sings up the black water', 'a hymn-book swollen with fen water, an eel-skin cover and a reed bookmark', ['#4a5a3a', '#a8b880']],
  slagfather:  ['Slagfather', 'mace', 'One blow in four leaves the ground glowing: foes round the target take {v} of it as fire.', null, 'cinder', null, ['scorch', .5, 'pc'], 'leaves the ground glowing', 'a slag-crusted hammer head with a glowing seam', ['#3a2a2a', '#f07a2a']],
  ashfang:     ['Ashfang', 'dagger', 'After a kill, the next blow strikes critically and {v} harder.', null, 'cinder', null, ['killCrit', .25, 'pc'], 'bites from the ash', 'a soot-black dagger with an ember-orange edge', ['#2a2222', '#f08a3a']],
  rimecleaver: ['Rimecleaver', 'axe', 'Its blows chill the foe, slowing it for {v}.', null, 'frostspine', null, ['frostBite', 1.5, 's'], 'leaves rime in the wound', 'a pale steel axe furred with frost, bone toggles on the haft', ['#b8d0e0', '#5a7a9a']],
  passhorn:    ['The Pass-Warden\'s Lute', 'lute', 'Every third skill brings the wearer\'s other skills round {v} sooner.', null, 'frostspine', null, ['castCd', 1.5, 's'], 'plays the pass open', 'a lute with a ram\'s-horn peg-box and knotwork round the rose', ['#6a4a30', '#c8d8e0']],
  // ---- G13, armour: two for each armour slot, for anyone (cut in the weight of whoever finds it)
  lamplighter: ['The Lamplighter\'s Hood', null, 'In fog, flood and the deep floors the wearer spots traps and hidden things {v} more surely.', null, null, 'helm', ['lantern', 3, 'luck'], 'sees the way through', 'a hood with a little brass lamp hung from its point', ['#5a4a3a', '#f0c060']],
  tiltvisor:   ['The Tiltyard Bascinet', null, 'The first blow each fight on the wearer, or on the ally beside, lands at {v} less.', null, null, 'helm', ['firstHalf', .4, 'pc'], 'takes the first lance', 'a pointed tourney helm with a red-and-gold plume', ['#a0a8b0', '#c82a2a']],
  beggarking:  ['The Beggar King\'s Rags', null, 'Foes overlook the wearer for the first {v} of every fight.', null, null, 'chest', ['unseen', 3, 's'], 'is overlooked', 'a cloak of thirty patches over the armour, a tin crown pinned to it', ['#6a5a4a', '#b8b0a0']],
  hearthstone: ['The Hearthstone Brigandine', null, 'Takes {v} less while below 30% health.', null, null, 'chest', ['steady', .18, 'pc'], 'stands like a hearthstone', 'a brigandine faced in hearth-red cloth with brass studs', ['#7a2a22', '#d8a840']],
  hangsgrip:   ['The Hangman\'s Grips', null, 'After a kill, the next blow strikes critically and {v} harder.', null, null, 'gloves', ['killCrit', .22, 'pc'], 'takes the next one by the throat', 'black gloves with a rope-burn on each palm', ['#2a2a2a', '#8a6a4a']],
  tinkerfingers: ['The Tinker\'s Fingers', null, 'Every third skill brings the wearer\'s other skills round {v} sooner.', null, null, 'gloves', ['castCd', 1.5, 's'], 'is quick with the work', 'fingerless gloves with a thimble and a little hook on each thumb', ['#6a4a2a', '#c8c8c8']],
  smugglers:   ['The Smugglers\' Soles', null, 'Foes overlook the wearer for the first {v} of every fight.', null, null, 'boots', ['unseen', 2, 's'], 'slips past unseen', 'soft-soled boots with a hidden pocket at each heel', ['#3a3a30', '#8a8a6a']],
  drover:      ['The Drover\'s Hobnails', null, 'Takes {v} less while an ally stands beside.', null, null, 'boots', ['beside', .08, 'pc'], 'keeps the herd together', 'heavy hobnailed boots with a drover\'s red laces', ['#5a3a2a', '#b02a2a']],
  // ---- G13, rings, amulets and trinkets, two of each
  leanyear:    ['The Ring of the Lean Year', null, 'Each kill heals the wearer {v} of their health.', null, null, 'ring', ['killHeal', .045, 'pc'], 'eats in a lean year', 'a thin iron ring set with a single grain of barley in amber', ['#6a6a6a', '#e0b050']],
  oathbreaker: ['The Oathbreaker\'s Band', null, '{v} more damage while below half health.', null, null, 'ring', ['lowDmg', .15, 'pc'], 'breaks its word and fights on', 'a gold band cut through and bent back on itself', ['#c8a040', '#6a2a2a']],
  hangedsaint: ['The Hanged Saint\'s Medal', null, 'As each fight begins, a ward of {v} of the wearer\'s health.', null, null, 'amulet', ['fightWard', .12, 'pc'], 'stands under the saint\'s ward', 'a tin medal of a saint on a gallows, worn smooth by thumbs', ['#a8a8b0', '#e0d8a0']],
  wellwife:    ['The Wellwife\'s Locket', null, 'The wearer\'s heals leave a soft light that mends {v} more over the next few seconds.', null, null, 'amulet', ['glow', .25, 'pc'], 'draws up cool water for {a}', 'a locket shaped like a bucket, a drop of well-water sealed inside', ['#8a9aa8', '#d0e8f0']],
  cardsharp:   ['The Cardsharp\'s Ace', null, '{v} chance a blow calls lightning on the foe and one beside it for three fifths of it.', null, null, 'trinket', ['proc', .07, 'pc'], 'plays the ace', 'a worn playing card, the ace of crowns, with a lightning-mark scratched on it', ['#e8e0d0', '#b02a2a']],
  bonesetter:  ['The Bonesetter\'s Knuckle', null, 'The wearer\'s healing on an ally below half health is {v} stronger.', null, null, 'trinket', ['lowHeal', .25, 'pc'], 'sets {a} straight', 'a knucklebone on a thong, scored with the bonesetter\'s marks', ['#e0d8c0', '#7a5a3a']]
};
export const UQ_IDS = Object.keys(UNIQUES);
/* the powers the fight plays, in the library's own row: [name, 'any', '', kind, null, [v, v], unit, the card's words,
   the chronicle's, the look]; ids 'u_<unique>' */
export const UQ_POWERS = Object.fromEntries(UQ_IDS.map(id => { const U = UNIQUES[id], [k, v, unit] = U[6];
  return ['u_' + id, [U[0], 'any', '', k, null, [v, v], unit, U[2], U[7], ({killCrit: 'blood', wetDmg: 'venom', openHit: 'eye', firstCrit: 'eye', kiteShot: 'arrows', shove: 'ring', lowHeal: 'mend', tollbreak: 'hammer', returnFirst: 'wall',
    bell: 'bell', killCd: 'spark', between: 'fang', killHaste: 'blood', lowDmg: 'flame', glow: 'mend', toll: 'bell', steady: 'wall', killHeal: 'blood', mireShot: 'venom', scorch: 'flame', frostBite: 'frost', castCd: 'spark',
    lantern: 'eye', firstHalf: 'wall', unseen: 'frost', beside: 'banner', fightWard: 'wall', proc: 'storm'})[k] || 'spark']]; }));
/* the unique a base has of its own, and a region's seconds by kind (or armour and jewellery slot) */
export const UQ_BASE = Object.fromEntries(UQ_IDS.filter(id => UNIQUES[id][3]).map(id => [UNIQUES[id][3], id]));
export const UQ_REGION = {};
for (const id of UQ_IDS){ const U = UNIQUES[id]; if (!U[4] || U[3]) continue; const key = U[1] || U[5]; ((UQ_REGION[U[4]] || (UQ_REGION[U[4]] = {}))[key] || (UQ_REGION[U[4]][key] = [])).push(id); }
/* armour and jewellery: the new pair of each slot (today's one is the third) */
export const UQ_SLOT = {};
for (const id of UQ_IDS){ const U = UNIQUES[id]; if (U[5] && !U[4]) (UQ_SLOT[U[5]] || (UQ_SLOT[U[5]] = [])).push(id); }
/* a rival guild's arms (G13, sim/rivalarms.js): one power for all six, acting only against the guild it was taken from */
export const ARMS_V = .2;
export const ARMS_POWER = {u_arms: ['A guild\'s own arms', 'any', '', 'vsGuild', null, [ARMS_V, ARMS_V], 'pc', 'Against the guild it was taken from, the wearer deals {v} more and takes {v} less.', 'turns their own steel on them', 'banner']};
