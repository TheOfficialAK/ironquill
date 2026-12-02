/* The great beasts' tables (iq-m5-277, M6.2; the M6 design signed off 13 Nov, docs/designs/m6-design.html, choices 8, 8b,
   9, 10, 11 and 12, the addition 28). No imports: read by the sim (sim/beasts.js, sim/beastfight.js, sim/run.js's scene
   foes, sim/battlefield.js) and the views alike.

   Three tiers (choice 9A), each kind its own body, size and moves, drawn by hand at its own size (tools/art/beasts277.py,
   sprites 'mgq_wb_*' and 'mgc_wb_*', side-on on the beasts' gaits as decided in iq-m5-209), never a dungeon monster scaled up:
     lesser (from rank D, fought about Grade IV): the Thornback, a quilled boar the size of a hay wain; Greymaw, a dire wolf
       that runs with a pack; the Mirecoil, a fen serpent as long as a barge;
     elder (from rank B, about Grade VI): the Rimehorn, a shaggy frost mammoth; the Fell Gryphon; the Wealdfather, a stag
       grown into an oak; the Cinder Behemoth, an ash-crusted beast of the vents;
     great (rank S, Grade VIII): the dragon, Ashgrave the Old Flame, the end game's mark (sim/endgame.js E.bossSlain).
   Each fights on a battlefield of its own (sim/battlefield.js FIELDS) laid out from its country. */

export const TIERS = {
  lesser: {name: 'lesser beast', rank: 'D', grade: 4, lv: 36, word: 'A LESSER BEAST'},
  elder: {name: 'elder beast', rank: 'B', grade: 6, lv: 62, word: 'AN ELDER BEAST'},
  great: {name: 'the great beast', rank: 'S', grade: 8, lv: 92, word: 'THE GREAT BEAST'}};

/* each kind: tier, its name (in a sentence) and short name, what it is, the art (front; the back is art + '_bk'), its gait
   (quad or crawl, read by the rig from the sprite's prefix), its element, how much bigger than its canvas it is drawn
   (big), its strength on the monster builder's brute (hp, dmg), the regions it roams (homes; the first is where it is
   first seen), the battlefields it is fought on, its moves (sim/beastfight.js MOVES), its prize's name, and the head's
   look for the trophy hall (view/trophyart.js 'beast:*') */
export const KINDS = {
  thornback: {tier: 'lesser', name: 'the Thornback', short: 'Thornback', what: 'a boar the size of a hay wain, its back a ridge of quills as long as spears', art: 'mgq_wb_thornback', el: 'physical', big: 1.2, hp: 310, dmg: 18.7, speed: 1.15,
    homes: ['heartland', 'vellmarch', 'gloamfen'], fields: ['bf_clearing', 'bf_burnt'], moves: ['charge', 'quills'], prize: 'Thornback', look: 'beast:boar'},
  greymaw: {tier: 'lesser', name: 'Greymaw', short: 'Greymaw', what: 'a dire wolf as tall as a horse, grey as old ash, who runs with a pack of his own', art: 'mgq_wb_greymaw', el: 'frost', big: 1.15, hp: 250, dmg: 14, speed: 1.3,
    homes: ['frostspine', 'vellmarch', 'heartland'], fields: ['bf_ravine', 'bf_cliff'], moves: ['howl', 'pounce'], prize: 'Greymaw', look: 'beast:wolf'},
  mirecoil: {tier: 'lesser', name: 'the Mirecoil', short: 'Mirecoil', what: 'a fen serpent as long as a barge, green-black, with a crest of fins and a bite that numbs', art: 'mgc_wb_mirecoil', el: 'poison', big: 1.2, hp: 290, dmg: 17.8, speed: 1,
    homes: ['gloamfen', 'vellmarch', 'heartland'], fields: ['bf_mere', 'bf_burnt'], moves: ['venom', 'coil'], prize: 'Mirecoil', look: 'beast:serpent'},
  /* the four of 2 Dec (docs/designs/beasts-more.html, 1A to 3A): each a different animal from the three above, fought at
     Grade IV from rank D in the older lands; art from the user's pair sheets (tools/art/beasts354.py, atlas page 2) */
  drake: {tier: 'lesser', name: 'the Gallows Drake', short: 'Gallows Drake', what: 'a carrion drake as long as a hay wain, bald-headed and wattled, gliding on torn leathery wings from gibbet to burnt rafter', art: 'mgq_wb_drake', el: 'poison', big: 1.2, hp: 280, dmg: 17.5, speed: 1.25,
    homes: ['cinder', 'heartland', 'vellmarch'], fields: ['bf_burnt', 'bf_vents'], moves: ['dive', 'carrion'], prize: 'Gallows Drake', look: 'beast:drake', winged: true},
  bruin: {tier: 'lesser', name: 'Old Bruin', short: 'Old Bruin', what: 'a cave bear the size of a cart-shed, brown going grey at the muzzle, old scars through its fur and a broken arrow in its hump', art: 'mgq_wb_bruin', el: 'physical', big: 1.25, hp: 330, dmg: 19, speed: 1.05,
    homes: ['frostspine', 'vellmarch'], fields: ['bf_ravine', 'bf_cliff'], moves: ['stamp', 'pounce', 'denroar'], prize: 'Old Bruin', look: 'beast:bear'},
  ironshell: {tier: 'lesser', name: 'the Ironshell', short: 'Ironshell', what: 'a snapping turtle as wide as a ferry, its shell ridged like a keel and hung with weed, its beak able to bite through a boat', art: 'mgq_wb_ironshell', el: 'physical', big: 1.25, hp: 340, dmg: 17, speed: .85,
    homes: ['vellmarch', 'heartland'], fields: ['bf_ford', 'bf_mere'], moves: ['tusks', 'shellup'], prize: 'Ironshell', look: 'beast:turtle', names: {tusks: 'Neck Lash'}},
  loom: {tier: 'lesser', name: 'Mother Loom', short: 'Mother Loom', what: 'a spider as big as a barn, banded black and rust, a cluster of pale eyes, who strings old woods and ruins with her web', art: 'mgc_wb_loom', el: 'poison', big: 1.2, hp: 270, dmg: 17, speed: 1.15,
    homes: ['gloamfen', 'vellmarch'], fields: ['bf_clearing', 'bf_fort'], moves: ['venom', 'websnare', 'brood'], prize: 'Mother Loom', look: 'beast:spider', webs: true},
  rimehorn: {tier: 'elder', name: 'the Rimehorn', short: 'Rimehorn', what: 'a frost mammoth shaggy to the ground, its tusks rimed white, old as the snow', art: 'mgq_wb_rimehorn', el: 'frost', big: 1.3, hp: 400, dmg: 22.5, speed: .95,
    homes: ['rimefields', 'frostspine', 'fells'], fields: ['bf_lake', 'bf_cliff'], moves: ['stamp', 'tusks'], prize: 'Rimehorn', look: 'beast:mammoth'},
  gryphon: {tier: 'elder', name: 'the Fell Gryphon', short: 'Gryphon', what: 'an eagle-headed lion of the high fells, its wings as wide as a barn', art: 'mgq_wb_gryphon', el: 'physical', big: 1.25, hp: 340, dmg: 21.5, speed: 1.4,
    homes: ['fells', 'frostspine', 'heartland'], fields: ['bf_cliff', 'bf_ravine'], moves: ['dive', 'gale'], prize: 'Gryphon', look: 'beast:gryphon'},
  wealdfather: {tier: 'elder', name: 'the Wealdfather', short: 'Wealdfather', what: 'a great stag grown half into an oak, moss on its flanks and a crown of branches', art: 'mgq_wb_wealdfather', el: 'poison', big: 1.3, hp: 400, dmg: 20.6, speed: 1,
    homes: ['deepweald', 'heartland', 'gloamfen'], fields: ['bf_clearing', 'bf_fort'], moves: ['roots', 'mend'], prize: 'Wealdfather', look: 'beast:treestag'},
  behemoth: {tier: 'elder', name: 'the Cinder Behemoth', short: 'Behemoth', what: 'a horned beast of the vents, crusted in cooling ash with fire in its cracks', art: 'mgq_wb_behemoth', el: 'fire', big: 1.3, hp: 410, dmg: 22.5, speed: .95,
    homes: ['cinder', 'frostspine', 'heartland'], fields: ['bf_vents', 'bf_fort'], moves: ['ashbreath', 'stamp'], prize: 'Behemoth', look: 'beast:behemoth'},
  dragon: {tier: 'great', name: 'Ashgrave the Old Flame', short: 'Ashgrave', what: 'the last of the old dragons, red-black and scarred, its breath the colour of a forge\'s heart', art: 'mgq_wb_dragon', el: 'fire', big: 1.4, hp: 540, dmg: 26.2, speed: 1.2,
    homes: ['cinder', 'frostspine', 'fells'], fields: ['bf_vents', 'bf_cliff', 'bf_fort'], moves: ['breath', 'wing', 'dive'], prize: 'Ashgrave', look: 'beast:dragon', great: true},
  /* the north's own four elder beasts (N-ELD, R8; the north design section 7, art from the user's sheet
     docs/art/north/08_elder_beasts.png by tools/art/northref368.py): a great ram of the Fells, a rime mammoth of the plateau
     and the Hoarfast, the Thunder Elk of the Deepweald and the Skerry Serpent of the northern sea; fought on the north's
     own battlefields (an ice-fall, the frozen mere, a felled clearing among the giant trees, a glass crater, the sea ice of
     a fjord); slowed by the closed passes as everyone is */
  hornfather: {tier: 'elder', name: 'the Hornfather', short: 'Hornfather', what: 'a ram of the High Fells as big as a byre, his spiralled horns ridged with age, frost in his fleece and hooves of black stone', art: 'mgq_wb_hornfather', el: 'frost', big: 1.3, hp: 390, dmg: 22.5, speed: 1.1,
    homes: ['fells', 'shatter', 'rimefields'], fields: ['bf_icefall', 'bf_cliff'], moves: ['horncrash', 'rockfall'], prize: 'Hornfather', look: 'beast:ram'},
  oldtusk: {tier: 'elder', name: 'Old Tusk', short: 'Old Tusk', what: 'a rime mammoth older than the holds, its tusks long and yellowed, an old broken spear still standing in its shoulder', art: 'mgq_wb_oldtusk', el: 'frost', big: 1.32, hp: 420, dmg: 22, speed: .9,
    homes: ['hoarfast', 'rimefields'], fields: ['bf_lake', 'bf_fjord'], moves: ['tusks', 'snowslide'], prize: 'Old Tusk', look: 'beast:oldtusk'},
  thunderelk: {tier: 'elder', name: 'the Thunder Elk', short: 'Thunder Elk', what: 'an elk of the Deepweald taller than the lodges, its vast antlers crackling with blue lightning between the tines', art: 'mgq_wb_thunderelk', el: 'physical', big: 1.3, hp: 380, dmg: 23, speed: 1.2,
    homes: ['deepweald', 'shatter'], fields: ['bf_clearing', 'bf_crater'], moves: ['antlers', 'thunder'], prize: 'Thunder Elk', look: 'beast:thunderelk'},
  skerry: {tier: 'elder', name: 'the Skerry Serpent', short: 'Skerry Serpent', what: 'a sea serpent of the northern sound, its grey-green coils crusted with barnacles and a long finned crest down its back', art: 'mgc_wb_skerry', el: 'frost', big: 1.3, hp: 400, dmg: 22.5, speed: 1,
    homes: ['skerry', 'hoarfast'], fields: ['bf_fjord', 'bf_lake'], moves: ['coil', 'breaker'], prize: 'Skerry Serpent', look: 'beast:skerry'},
  /* the phoenix (iq-m5-337e; the phoenix design signed off 26 Nov "as recommended", docs/designs/phoenix-design.html): a fire
     bird that does not stay dead (sim/phoenix.js). The grown bird an elder beast (P3 A), the Undying Flame the great form it
     grows into if left alone at rank S (P4 A); never spawned as the rest are: the first comes in the elder beasts' turn,
     then every one rises from the ash nest the last left. `art` is a stand-in until the art build draws `want` (the list in
     docs/m5-living.md, "The phoenix, art to draw"); the gait is the birds' (side-on, as the gryphon's) */
  phoenix: {tier: 'elder', name: 'the Phoenix', short: 'Phoenix', what: 'a great bird of living fire, gold-cream with red and orange flight feathers and a tail that trails flame', art: 'mgq_wb_phoenix', want: 'mgq_wb_phoenix', el: 'fire', big: 1.25, hp: 330, dmg: 22, speed: 1.4,
    homes: ['cinder', 'heartland', 'frostspine'], fields: ['bf_eyrie'], moves: ['ashwings', 'emberdive', 'haze', 'rebirth'], prize: 'Phoenix', look: 'beast:phoenix', phoenix: true, winged: true},
  flame: {tier: 'great', name: 'the Undying Flame', short: 'Undying Flame', what: 'the phoenix grown old in its fire, its wings as wide as a hall and its tail a river of flame', art: 'mgq_wb_flame', want: 'mgq_wb_flame', el: 'fire', big: 1.4, hp: 470, dmg: 24.5, speed: 1.3,
    homes: ['cinder', 'heartland', 'frostspine'], fields: ['bf_eyrie'], moves: ['ashwings', 'emberdive', 'haze', 'firestorm', 'rebirth'], prize: 'Flame', look: 'beast:flame', great: true, phoenix: true, winged: true, grown: 'phoenix'}};
export const KIND_IDS = Object.keys(KINDS);
/* each kind's prize (choice 11: "one unique piece in the legendary band"; the user's rule of 13 Nov: rewards with their own
   looks): its own name, slot and make, what it is, its own icon ('ic_wb_<kind>', tools/art/beasts277.py) and the beast's
   colour about it when worn (view/gearart.js beastSheen) */
export const PRIZES = {
  thornback: {name: 'The Thornback Ward', slot: 'offhand', kind: 'shield', what: 'a heater shield faced with the Thornback\'s own quills', glow: '216,190,150'},
  greymaw: {name: 'Greymaw\'s Pelt', slot: 'chest', kind: 'leather', what: 'his grey hide worn as a coat, the head for a hood', glow: '200,228,255'},
  mirecoil: {name: 'The Mirecoil Fang', slot: 'amulet', kind: 'amulet', what: 'one of its numbing fangs on a cord of its own sinew', glow: '190,240,120'},
  drake: {name: 'Drake-scale Boots', slot: 'boots', kind: 'leather', what: 'boots of the Gallows Drake\'s grey-green scale, ash still in the seams', glow: '200,214,150'},
  bruin: {name: 'Bruin\'s Grip', slot: 'gloves', kind: 'leather', what: 'gauntlets of its hide with its black claws set over the knuckles', glow: '214,170,120'},
  ironshell: {name: 'The Ironshell Cuirass', slot: 'chest', kind: 'plate', what: 'plate faced with plates of its keeled shell, river weed still in the seams', glow: '170,200,120'},
  loom: {name: 'Mother Loom\'s Eye', slot: 'ring', kind: 'ring', what: 'a ring set with one of her pale milky eyes, a thread of web wound under the stone', glow: '236,230,214'},
  rimehorn: {name: 'The Rimehorn Tusk', slot: 'weapon', kind: 'mace', what: 'a length of its tusk bound in iron, cold to the touch in summer', glow: '170,220,255'},
  gryphon: {name: 'The Gryphon\'s Pinion', slot: 'weapon', kind: 'bow', what: 'a bow strung with its sinew, its arrows fletched with its feathers', glow: '255,226,150'},
  wealdfather: {name: 'The Wealdfather\'s Bough', slot: 'weapon', kind: 'staff', what: 'a bough of its crown that never stops coming into leaf', glow: '190,240,140'},
  behemoth: {name: 'The Behemoth\'s Horns', slot: 'helm', kind: 'plate', what: 'a helm made from its horned skull, the fire still glowing in the cracks', glow: '255,150,70'},
  dragon: {name: 'Ashgrave\'s Tooth', slot: 'weapon', kind: 'sword', what: 'a blade ground from the Old Flame\'s fang, warm as a coal', glow: '255,120,60'},
  /* the north's four elder prizes (G25, the Armoury Plan: "one power each, as the beasts' prizes have; made from the beast,
     at its own colours"): each a legendary piece of the kind's own make, its power rolled from the library as every prize's */
  hornfather: {name: 'The Hornfather\'s Brow', slot: 'helm', kind: 'plate', what: 'a helm cut from the Hornfather\'s brow, his spiralled horns sweeping back from the temples', glow: '214,226,240'},
  oldtusk: {name: 'Old Tusk\'s Ivory', slot: 'weapon', kind: 'sword', what: 'a long blade ground from Old Tusk\'s yellowed ivory, the broken spearhead from his shoulder set in its pommel', glow: '236,222,180'},
  thunderelk: {name: 'The Thunder Elk\'s Antler', slot: 'weapon', kind: 'staff', what: 'a staff of one great antler tine that crackles blue when it strikes', glow: '150,200,255'},
  skerry: {name: 'The Skerry Serpent\'s Scale', slot: 'offhand', kind: 'shield', what: 'a shield faced with one grey-green scale of the Skerry Serpent, barnacles still on its rim', glow: '140,210,200'},
  /* the phoenix's two (P9 A): the Pinion's fire skills burn a little longer (sim/run.js 'pinion'), the Ember Heart raises its
     wearer once a contract at a fifth of their health ('emberheart') */
  phoenix: {name: 'The Phoenix Pinion', slot: 'weapon', kind: 'staff', what: 'a staff tipped with one of its burning flight feathers; the wearer\'s fires kindle a little longer', glow: '255,170,70', uq: 'pinion'},
  flame: {name: 'The Ember Heart', slot: 'amulet', kind: 'amulet', what: 'a coal of the Undying Flame that never cools; once a contract its wearer, struck down, rises at a fifth of their health', glow: '255,120,40', uq: 'emberheart'}};
/* the kinds whose art is still a stand-in (the art build draws each `want` and sets `art` to it; tools/police/phoenix337.mjs
   lists what is still to draw) */
export const ART_WAITS = () => KIND_IDS.filter(k => KINDS[k].want && KINDS[k].art !== KINDS[k].want);
export const kindsOf = tier => KIND_IDS.filter(k => KINDS[k].tier === tier);
/* the kinds that come by the usual turn (never the phoenix: the first of it comes once, then it rises from its own ash) */
export const spawnKinds = tier => kindsOf(tier).filter(k => !KINDS[k].phoenix);

/* the regions next to each (a beast's journey goes to one of these); the lesser keep to the older lands, the elder roam
   the north too (choice 8 as amended: "elder beasts roam the northern lands too") */
export const NEIGHBOURS = {
  vellmarch: ['heartland', 'gloamfen', 'frostspine'], heartland: ['vellmarch', 'gloamfen', 'cinder'], gloamfen: ['vellmarch', 'heartland'],
  cinder: ['heartland', 'frostspine', 'deepweald', 'shatter'], frostspine: ['vellmarch', 'cinder', 'fells'], fells: ['frostspine', 'rimefields', 'deepweald', 'shatter', 'hoarfast'],
  rimefields: ['fells', 'hoarfast'], deepweald: ['fells', 'cinder', 'skerry', 'shatter'],
  shatter: ['cinder', 'fells', 'deepweald'], hoarfast: ['rimefields', 'fells', 'skerry'], skerry: ['deepweald', 'hoarfast']};      /* (the Hoarfast and the Skerry Coast's beasts, N-ELD) */      /* (the phoenix's own crags, iq-m5-343; the Hoarfast and the Skerry Coast have no beasts until M6.14) */
export const NORTH = new Set(['fells', 'rimefields', 'deepweald', 'shatter', 'hoarfast', 'skerry']);

/* the scene foes the beasts fight as (sim/run.js SCENE_FOE takes these): the monster builder's brute of the beasts'
   family, at the kind's own strength, in its own art */
/* what runs with each great beast (AL-RET; the user, 18 Nov: "a retinue for every great beast fight"): its own kind of
   company, by what it is, placed round it ('set'): [scene foe kind (sim/run.js SCENE_FOE), how many, lieutenant-grade
   (stronger, a lieutenant in the kill order), its name in the chronicle]; one more of the pack when Alastair rides with
   them (sim/emeritus.js); rk how hardy, beside its kind on the road (the beasts of a great beast's country, fed on its kills) */
export const RETINUE = {
  thornback:  {words: 'its sounder', list: [['boar', 1, false, 'Thornback\'s sounder'], ['greyboar', 1, true, 'The old sow']]},
  greymaw:    {words: 'its pack', list: [['wolf', 2, false, 'Greymaw\'s pack'], ['snowwolf', 1, true, 'Greymaw\'s mate']]},
  mirecoil:   {words: 'its brood', list: [['rt_brood', 2, false, 'Mirecoil brood'], ['rt_elder', 1, true, 'The elder coil']]},
  drake:      {words: 'the carrion crows that follow it and an old cock-drake', list: [['rt_crow', 2, false, 'Carrion crow'], ['rt_cockdrake', 1, true, 'The old cock-drake']]},
  bruin:      {words: 'its cubs, half grown, two more of them come when it roars', list: [['rt_cub', 1, false, 'Half-grown cub']]},      /* (one at her heel; the other two at her Den Roar, MOVES.denroar) */
  ironshell:  {words: 'its hatchling snappers', list: [['rt_hatch', 2, false, 'Hatchling snapper']]},
  loom:       {words: 'her spiderlings', list: [['rt_spiderling', 2, false, 'Spiderling']]},
  rimehorn:   {words: 'a frost elk bull of its herd and the wolves that trail them', list: [['wolf', 1, false, 'Herd-wolf'], ['rt_bull', 1, true, 'A frost elk bull']]},
  gryphon:    {words: 'its fledged young', list: [['rt_fledge', 1, true, 'A young gryphon']]},
  wealdfather:{words: 'the harts of the weald', list: [['rt_hart', 1, false, 'Hart of the weald'], ['rt_greathart', 1, true, 'The great hart']]},
  behemoth:   {words: 'the ember beetles of its vents', list: [['emberbeetle', 2, false, 'Vent beetle'], ['emberking', 1, true, 'The ember king']]},
  dragon:     {words: 'its drakes', list: [['rt_drake', 1, true, 'A drake of the Old Flame'], ['emberbeetle', 2, false, 'Ash-mite']]},
  hornfather: {words: 'the wolves that follow his flock off the fells', list: [['snowwolf', 2, false, 'Fell wolf'], ['whitewolf', 1, true, 'The white wolf of the pass']]},
  oldtusk:    {words: 'the herd that walks in its track', list: [['elk', 1, false, 'A rime-deer stag of the herd'], ['tusker', 1, true, 'A young tusker']]},
  thunderelk: {words: 'the storm-harts of the weald', list: [['rt_hart', 2, false, 'Storm-hart'], ['rt_greathart', 1, true, 'The Thunder Elk\'s yearling']]},
  skerry:     {words: 'the things of the sound that follow it', list: [['seabeast', 2, false, 'Thing of the sound'], ['seabeast', 1, true, 'The serpent\'s brood-mother']]},
  phoenix:    {words: 'its Emberlings', list: [['rt_ember', 2, false, 'Emberling']]},
  flame:      {words: 'its Emberlings', list: [['rt_ember', 3, false, 'Emberling']]}};
export const RET_K = {pack: .8, lt: 1.1, beast: .7};      /* the pack's and the lieutenant-grade one's hardiness; the beast's own health beside its retinue */
export const retinueFoes = (kind, em) => (RETINUE[kind] ? RETINUE[kind].list : []).map(([k, n, lt, name]) => ({kind: k, n: n + (em && !lt ? 1 : 0), at: 'set', lt, name, rk: lt ? RET_K.lt : RET_K.pack}));
export const BEAST_FOES = Object.fromEntries(KIND_IDS.map(k => { const K = KINDS[k];
  return ['wb_' + k, {mon: {fam: 'beast', look: K.art.startsWith('mgc_') ? 'centipede' : 'bear', role: 'brute', el: K.el}, hp: K.hp, dmg: K.dmg, name: K.name.replace(/^./, c => c.toUpperCase()), big: K.big, layers: [K.art], beast: k}]; }));
/* Greymaw's pack, called in by his howl: wolves of the scene's own kind */
export const PACK_FOE = 'wolf';

/* the battlefields (sim/battlefield.js): what each is called and said to be */
export const FIELD_NAME = {bf_ravine: 'a ravine with ledges', bf_burnt: 'a burnt village', bf_fort: 'a ruined fort', bf_clearing: 'a forest clearing with felled trunks', bf_lake: 'a frozen lake', bf_cliff: 'a cliffside', bf_mere: 'a fen mere with black channels', bf_vents: 'a field of cooling ash and vents', bf_eyrie: 'a burnt crag-top with the phoenix\'s nest on the high ground', bf_icefall: 'a glacier\'s tongue split by crevasses', bf_crater: 'the glass bowl where a star fell', bf_fjord: 'a fjord\'s sea ice broken by open leads', bf_ford: 'a river ford: shallow water that slows the feet, sandbars and a broken ferry landing', bf_arena: 'the hall beyond the dungeon'};
export const FIELDS = Object.keys(FIELD_NAME);

/* how a kind that learned answers the way the last of it fell (choice 8b, signed off 13 Nov): a rival's kill by blades,
   arrows or spells; the next of its kind takes less of that, and is a little stronger */
export const ANSWER = {melee: {name: 'a hide grown thicker against blades', k: .85}, shot: {name: 'keeps under cover from arrows and bolts', k: .85}, spell: {name: 'shrugs off spells it has felt before', k: .85}};
/* the way a rival's hunting party brought one down, by the calling that led it */
export const CLS_ANSWER = {knight: 'melee', paladin: 'melee', berserker: 'melee', rogue: 'melee', ranger: 'shot', mage: 'spell', warlock: 'spell', cleric: 'spell', bard: 'spell'};
