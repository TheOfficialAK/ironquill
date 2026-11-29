/* Named epics and masterworks of the south (iq-m5-353, the Armoury Plan's G14 and G15; docs/designs/gear-design.html
   section 4): the "epic class aside from these" the user asked for. Each its own design, one affix always on it at a
   good roll (`sure`) and one small quirk on top of its base's trait (`qk`, a small stat inside the bases' 5%). No power:
   an epic's item power, no stronger than an epic can be, and plainly a thing from somewhere.
   - Named epics (G14): twenty from the south's masters, four for each region, the master's own piece (likeliest on its
     first clear, in place of what the master would have dropped: planNamed, decided before the contract from its own
     stream); ten won by doing (the King's Lists, the Anvil Trial, the Harvest Fair, the Grey regatta, the Long Hunt, the
     Games' three events and all three in one Games, the auction): awardNamed from each place's own outcome. Called
     RENOWNED! on the floor.
   - Masterworks (G15): eighteen by a known maker, the maker's mark on the piece; ten on show on the stand by the door of
     a great town's armoury, market or forge, bought in person (sim/services.js shelf); all of them drop now and then in
     their maker's region from Grade II up, in place of an epic find (by the piece's own hash, never a die). Called
     MASTERWORK! on the floor.
   D3A (signed off 15 Nov): a named epic or masterwork the guild already holds never comes again.
   Each: name, slot, kind (armour pieces their weight, cut for the finder), base, from {site | deed | maker, region,
   place, svc}, sure (the stat), qk [stat, value, words], look (the art's words, tools/art/armoury353.py), cols [body, accent]. */
export const NAMED = {
  // ---- Vellmarch
  millersflail:  {name: 'The Miller\'s Flail', slot: 'weapon', kind: 'mace', base: 'Flail', site: 'millers', sure: 'stagger', qk: ['aspd', .02, 'swings like a mill-sail'], look: 'three small millstones on chains, flour in the grain of the haft', cols: ['#b8b0a0', '#e8e0d0']},
  wendelsandals: {name: 'Saint Wendel\'s Sandals', slot: 'boots', kind: 'cloth', site: 'wendel', sure: 'heal', qk: ['move', .03, 'walks lightly'], look: 'worn pilgrim\'s sandals with a scallop on each strap', cols: ['#8a6a4a', '#e8dcc0']},
  keeperring:    {name: 'The Catacomb-Keeper\'s Ring', slot: 'ring', kind: 'ring', site: 'catacombs', sure: 'hp', qk: ['find', .02, 'finds what was put away'], look: 'an iron ring shaped like a key-bow, a skull worked in the bezel', cols: ['#5a5a60', '#c8c0a8']},
  hobcap:        {name: 'The Hob-King\'s Cap', slot: 'helm', kind: 'leather', site: 'hobhollow', sure: 'crit', qk: ['move', .03, 'quick as a hob'], look: 'a pointed red leather cap with a bell at its tip', cols: ['#8a2a22', '#d8b040']},
  // ---- the Heartland
  lanternshield: {name: 'The Saltwatch Lantern-Shield', slot: 'offhand', kind: 'shield', base: 'Shield', site: 'saltwatch', sure: 'block', qk: ['ward', .03, 'shines a little light ahead'], look: 'a heater shield with the lamp-room\'s lantern glass set in its boss', cols: ['#3a5a7a', '#f0d070']},
  milestonemaul: {name: 'The Milestone Maul', slot: 'weapon', kind: 'mace', base: 'Mace', site: 'kingsroad', sure: 'stagger', qk: ['hp', .03, 'heavy as the road'], look: 'a mace whose head is a carved milestone, its miles worn away', cols: ['#8a8a80', '#c8b890']},
  brinehood:     {name: 'The Brine-Diver\'s Hood', slot: 'helm', kind: 'leather', site: 'brinecaves', sure: 'armour', qk: ['hp', .02, 'holds its breath'], look: 'a sealskin hood with a glass eye-plate, salt dried white on it', cols: ['#3a4a50', '#a8c8d0']},
  drainknife:    {name: 'The Drain-Rat\'s Knife', slot: 'weapon', kind: 'dagger', base: 'Long Knife', site: 'drains', sure: 'crit', qk: ['aspd', .03, 'darts like a rat'], look: 'a long thin knife with a rat\'s tail of wire wound round the grip', cols: ['#4a4a40', '#a89870']},
  // ---- the Gloamfen
  eelcirclet:    {name: 'The Eel-King\'s Circlet', slot: 'helm', kind: 'cloth', site: 'eelkings', sure: 'cdr', qk: ['dmg', .02, 'coils round the spell'], look: 'a circlet of two eels biting each other\'s tails, wet and gleaming', cols: ['#2a3a2a', '#7aa860']},
  mudlark:       {name: 'The Mudlark\'s Treads', slot: 'boots', kind: 'leather', site: 'mbhollows', sure: 'move', qk: ['hp', .02, 'never sinks'], look: 'wide-soled boots of tarred leather, crusted with fen mud', cols: ['#4a3a2a', '#8a7a4a']},
  wildfowler:    {name: 'The Wildfowler\'s Bow', slot: 'weapon', kind: 'bow', base: 'Hunting Bow', site: 'decoy', sure: 'crit', qk: ['aspd', .02, 'quick off the water'], look: 'a short fen bow with a carved duck at the grip and reed-wrapped limbs', cols: ['#6a5030', '#a8b878']},
  priorrod:      {name: 'The Prior\'s Lantern-Rod', slot: 'weapon', kind: 'staff', base: 'Rod', site: 'priory', sure: 'heal', qk: ['ward', .03, 'keeps the vigil'], look: 'a black rod with a drowned priory\'s lantern hung from it, green with weed', cols: ['#2a2a2a', '#c8d878']},
  // ---- the Cinder Reach
  clinkerhammer: {name: 'The Clinker-Hammer', slot: 'weapon', kind: 'mace', base: 'Mace', site: 'clinker', sure: 'dmg', qk: ['stagger', .05, 'rings like struck clinker'], look: 'a hammer head of fused clinker on an iron haft, still warm', cols: ['#3a2a2a', '#d86a2a']},
  coldironbracers: {name: 'The Coldiron Bracers', slot: 'gloves', kind: 'plate', site: 'coldiron', sure: 'armour', qk: ['block', .02, 'turns the cut'], look: 'blue-black bracers that never warm, frost in their rivets', cols: ['#2a3a4a', '#8ab0c8']},
  assayersignet: {name: 'The Assayer\'s Signet', slot: 'ring', kind: 'ring', site: 'assayvaults', sure: 'find', qk: ['crit', .015, 'knows true metal'], look: 'a heavy signet with the assay house\'s scales cut in it', cols: ['#a88a3a', '#f0e0a0']},
  quarryaxe:     {name: 'The Quarrymaster\'s Axe', slot: 'weapon', kind: 'axe', base: 'War Axe', site: 'greyscar', sure: 'boss', qk: ['stagger', .05, 'splits stone'], look: 'a broad axe with a stone-dressing notch in its beard, grey dust in the grain', cols: ['#7a7a78', '#c8c0b0']},
  // ---- the Frostspine
  barrowtorc:    {name: 'The Barrow-Thane\'s Torc', slot: 'amulet', kind: 'amulet', site: 'hrimbarrows', sure: 'hp', qk: ['armour', .02, 'holds the old oath'], look: 'a twisted bronze torc with wolf-head ends, green with age', cols: ['#6a5a2a', '#7aa890']},
  crampons:      {name: 'The Icecutter\'s Crampons', slot: 'boots', kind: 'plate', site: 'icecaves', sure: 'armour', qk: ['move', .03, 'sure on the ice'], look: 'iron boots with spiked crampons strapped beneath, rime on the toes', cols: ['#6a7a8a', '#d8e8f0']},
  watchvisor:    {name: 'The Watch-Captain\'s Visor', slot: 'helm', kind: 'plate', site: 'mwatch', sure: 'hp', qk: ['block', .02, 'sees the blow coming'], look: 'a barred visor with a captain\'s fur crest along the comb', cols: ['#7a8090', '#b0a080']},
  veilmantle:    {name: 'The Veil-Walker\'s Mantle', slot: 'chest', kind: 'cloth', site: 'whiteveil', sure: 'ward', qk: ['cdr', .02, 'walks through the white'], look: 'a long white mantle that frays into mist at the hem', cols: ['#d8e0e8', '#8aa0c0']},
  // ---- won by doing
  tiltinghelm:   {name: 'The Champion\'s Tilting Helm', slot: 'helm', kind: 'plate', deed: 'lists', sure: 'hp', qk: ['armour', .02, 'takes the lance'], look: 'a frog-mouthed tilting helm with the King\'s crowned lion on the brow', cols: ['#a8a8b0', '#d8a830']},
  forgehammer:   {name: 'The Forgemarked Hammer', slot: 'weapon', kind: 'mace', base: 'Mace', deed: 'anvil', sure: 'dmg', qk: ['stagger', .05, 'rings true'], look: 'a smith\'s war-hammer stamped with the Anvil Trial\'s forgemark', cols: ['#4a4a50', '#e07a30']},
  harvestcirclet: {name: 'The Harvest Queen\'s Circlet', slot: 'helm', kind: 'cloth', deed: 'fair', sure: 'heal', qk: ['hp', .02, 'wears the harvest'], look: 'a circlet of plaited wheat and poppies, gilt at the joins', cols: ['#d8b860', '#c83a2a']},
  regattaoar:    {name: 'The Regatta Oar-Staff', slot: 'weapon', kind: 'staff', base: 'Staff', deed: 'regatta', sure: 'cdr', qk: ['move', .03, 'pulls ahead'], look: 'a racing oar turned into a staff, its blade painted with the winners\' pennant', cols: ['#7a5a3a', '#3a6ab0']},
  antlerbow:     {name: 'The Long Hunt\'s Antler Bow', slot: 'weapon', kind: 'bow', base: 'Longbow', deed: 'hunt', sure: 'crit', qk: ['dmg', .02, 'remembers the great hunt'], look: 'a bow with antler tips and grip, the Long Hunt\'s ribbon at the nock', cols: ['#8a6a4a', '#e8dcc0']},
  laurelblade:   {name: 'The Victor\'s Laurel Blade', slot: 'weapon', kind: 'sword', base: 'Longsword', deed: 'games:tourney', sure: 'dmg', qk: ['crit', .015, 'carries the crowd'], look: 'a bright sword with a gilt laurel wreathed round the cross', cols: ['#c8c8d0', '#d8b040']},
  laurelbow:     {name: 'The Victor\'s Laurel Bow', slot: 'weapon', kind: 'bow', base: 'Recurve', deed: 'games:archery', sure: 'crit', qk: ['aspd', .02, 'looses like a champion'], look: 'a white recurve bound with a laurel garland at the grip', cols: ['#e0dcd0', '#d8b040']},
  laurelmace:    {name: 'The Victor\'s Laurel Mace', slot: 'weapon', kind: 'mace', base: 'Mace', deed: 'games:melee', sure: 'stagger', qk: ['hp', .02, 'stands last in the melee'], look: 'a flanged mace with gilt laurel leaves for its flanges', cols: ['#a8a8b0', '#d8b040']},
  laurelbuckler: {name: 'The Victor\'s Laurel Buckler', slot: 'offhand', kind: 'shield', base: 'Buckler', deed: 'games:all', sure: 'block', qk: ['ward', .03, 'won all three'], look: 'a round buckler with three gilt laurels on its face', cols: ['#8a6a3a', '#d8b040']},
  hammerprice:   {name: 'The Hammer-Price Signet', slot: 'ring', kind: 'ring', deed: 'auction', sure: 'find', qk: ['crit', .015, 'knows a bargain'], look: 'a signet with an auctioneer\'s hammer cut in a red stone', cols: ['#c8a040', '#a82a2a']}
};
export const MASTERWORKS = {
  // ---- on the stands of the great towns (bought in person), and dropped in their region
  haskblade:     {name: 'Hask\'s Arming Sword', maker: 'Hask, Greywater\'s cutler', region: 'vellmarch', place: 'town', svc: 'market', slot: 'weapon', kind: 'sword', base: 'Arming Sword', sure: 'crit', qk: ['crit', .02, 'its first blows land true'], look: 'a plain, perfect arming sword with Hask\'s hound stamped at the ricasso', cols: ['#b8c0c8', '#8a6a3a']},
  coldrecurve:   {name: 'The Coldwater Recurve', maker: 'the bowyers of Coldwater', region: 'frostspine', place: 'hrimgard', svc: 'armoury', slot: 'weapon', kind: 'bow', base: 'Recurve', sure: 'aspd', qk: ['aspd', .03, 'shoots a touch quicker in the cold'], look: 'a horn-backed recurve bound in red thread', cols: ['#6a4a30', '#b02a2a']},
  shellboss:     {name: 'The Shell-Boss of Saltmere', maker: 'Saltmere\'s shieldwright', region: 'heartland', place: 'saltmere', svc: 'armoury', slot: 'offhand', kind: 'shield', base: 'Buckler', sure: 'block', qk: ['block', .03, 'a block now and then splashes the attacker'], look: 'a buckler with a great scallop shell for its boss', cols: ['#4a6a8a', '#f0d8c0']},
  slagaxe:       {name: 'The Slag Guild War Axe', maker: 'the Slag Guild of Cinderhold', region: 'cinder', place: 'cinderhold', svc: 'forge', slot: 'weapon', kind: 'axe', base: 'War Axe', sure: 'stagger', qk: ['stagger', .06, 'lieutenants stagger a moment longer'], look: 'a war axe with a riveted cheek-plate, the guild\'s ladle stamped on it', cols: ['#3a3030', '#c86a2a']},
  royalcuirass:  {name: 'The Royal Armoury Cuirass', maker: 'the Royal Armoury of Highmoor', region: 'heartland', place: 'highmoor', svc: 'armoury', slot: 'chest', kind: 'plate', sure: 'armour', qk: ['hp', .03, 'fits like a king\'s'], look: 'a bright fluted cuirass with the crown\'s mark on the breast', cols: ['#c8ccd8', '#3a4a9a']},
  collegiumstaff: {name: 'The Collegium Staff', maker: 'the Collegium\'s turners', region: 'heartland', place: 'highmoor', svc: 'market', slot: 'weapon', kind: 'staff', base: 'Staff', sure: 'cdr', qk: ['dmg', .02, 'learned'], look: 'a staff of turned pearwood ringed with silver scholars\' bands', cols: ['#a87a4a', '#c8c8d0']},
  courtlute:     {name: 'The Court Lute of Highmoor', maker: 'Orwen, luthier of Highmoor', region: 'heartland', place: 'highmoor', svc: 'market', slot: 'offhand', kind: 'lute', base: 'Lute', sure: 'cdr', qk: ['heal', .02, 'sweet in the hall'], look: 'a lute with an inlaid rose of mother-of-pearl and a crowned peg-box', cols: ['#7a4a2a', '#f0e8d8']},
  sailbrigandine: {name: 'The Sailmaker\'s Brigandine', maker: 'the sailmakers of Saltmere', region: 'heartland', place: 'saltmere', svc: 'market', slot: 'chest', kind: 'leather', sure: 'hp', qk: ['move', .02, 'light as canvas'], look: 'a brigandine of doubled sailcloth riveted with brass, roped at the hem', cols: ['#d8d0b8', '#8a6a3a']},
  furnacehelm:   {name: 'The Furnace-Guild Helm', maker: 'the furnace guild of Cinderhold', region: 'cinder', place: 'cinderhold', svc: 'armoury', slot: 'helm', kind: 'plate', sure: 'armour', qk: ['hp', .02, 'shrugs off the heat'], look: 'a soot-black sallet with a smoked-glass slit', cols: ['#2a2a2a', '#c86a2a']},
  reedtome:      {name: 'The Reed-Paper Tome', maker: 'the reed-scribes of Reedmarsh', region: 'gloamfen', place: 'reedmarsh', svc: 'market', slot: 'offhand', kind: 'tome', base: 'Tome', sure: 'cdr', qk: ['heal', .02, 'patient as the fen'], look: 'a tome of pale reed paper between eel-skin boards', cols: ['#a8a070', '#4a6a3a']},
  // ---- dropped in their region only
  bellmace:      {name: 'The Bellfounder\'s Mace', maker: 'the bellfounders of Varrow Mill', region: 'vellmarch', slot: 'weapon', kind: 'mace', base: 'Mace', sure: 'stagger', qk: ['heal', .02, 'rings clear'], look: 'a mace cast like a small bell, the founder\'s mark on the lip', cols: ['#8a6a3a', '#d8b060']},
  greydirk:      {name: 'The Greywater Dirk', maker: 'Hask, Greywater\'s cutler', region: 'vellmarch', slot: 'weapon', kind: 'dagger', base: 'Dirk', sure: 'crit', qk: ['aspd', .02, 'quick in the hand'], look: 'a slim dirk with Hask\'s hound on the pommel cap', cols: ['#b8c0c8', '#8a6a3a']},
  thornbybow:    {name: 'The Thornby Longbow', maker: 'the fletchers of Thornby', region: 'heartland', slot: 'weapon', kind: 'bow', base: 'Longbow', sure: 'dmg', qk: ['crit', .015, 'pulls true'], look: 'a long yew bow with Thornby\'s green and white bound at the grip', cols: ['#8a5a30', '#3a8a4a']},
  eelmitts:      {name: 'The Eel-Skin Mitts', maker: 'the eel-wives of Fenwick', region: 'gloamfen', slot: 'gloves', kind: 'leather', sure: 'aspd', qk: ['move', .02, 'slippery'], look: 'grey-green mitts of cured eel-skin, the seams stitched in reed thread', cols: ['#4a5a4a', '#a8b890']},
  bogoakgrimoire: {name: 'The Bog-Oak Grimoire', maker: 'the bog-oak carvers of Withy Holme', region: 'gloamfen', slot: 'offhand', kind: 'tome', base: 'Grimoire', sure: 'dmg', qk: ['cdr', .02, 'old as the fen'], look: 'a grimoire between boards of black bog-oak carved with roots', cols: ['#1a1a1a', '#8a7a4a']},
  ashbyaxe:      {name: 'The Ashby Hand Axe', maker: 'the smiths of Ashby', region: 'cinder', slot: 'offhand', kind: 'hatchet', base: 'Hand Axe', sure: 'dmg', qk: ['aspd', .02, 'light in the hand'], look: 'a small hand axe with an ember-orange temper line along its edge', cols: ['#4a4040', '#e07a3a']},
  hrimharp:      {name: 'The Hrimgard Harp', maker: 'the harp-makers of Hrimgard', region: 'frostspine', slot: 'offhand', kind: 'lute', base: 'Harp', sure: 'heal', qk: ['cdr', .02, 'carries over snow'], look: 'a small harp with a carved wolf on its pillar, strung in gut', cols: ['#6a4a2a', '#c8d8e0']},
  morrandtkite:  {name: 'The Morrandt Kite Shield', maker: 'the armourers of Morrandt', region: 'frostspine', slot: 'offhand', kind: 'shield', base: 'Kite Shield', sure: 'block', qk: ['armour', .02, 'holds the pass'], look: 'a kite shield in House Morrandt\'s grey and blue, fur at the rim', cols: ['#5a6a7a', '#3a5a9a']}
};
export const NAMED_IDS = Object.keys(NAMED), MW_IDS = Object.keys(MASTERWORKS);
/* the chance a master leaves its own named piece: on its first clear by the guild, and on later clears; a masterwork in
   place of an epic find in its maker's region (by the piece's hash), from Grade II */
export const RENOWN = {first: .55, again: .06, mw: .08, mwGrade: 2};
export const NAMED_AT = Object.fromEntries(NAMED_IDS.filter(id => NAMED[id].site).map(id => [NAMED[id].site, id]));
export const NAMED_DEED = Object.fromEntries(NAMED_IDS.filter(id => NAMED[id].deed).map(id => [NAMED[id].deed, id]));
export const STANDS = {}; for (const id of MW_IDS){ const M = MASTERWORKS[id]; if (M.place) (STANDS[M.place + ':' + M.svc] || (STANDS[M.place + ':' + M.svc] = [])).push(id); }
export const MW_REGION = {}; for (const id of MW_IDS) (MW_REGION[MASTERWORKS[id].region] || (MW_REGION[MASTERWORKS[id].region] = [])).push(id);
