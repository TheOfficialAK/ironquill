/* The monster builder (M5 step 4). A dungeon has no fixed list of foes: each contract's encounter director assembles a
   roster from the parts pool for the biome (the crypt: undead, cultists and grave beasts), steering away from what the
   guild has fought in its last few contracts, and each floor's foe slots are filled from it.
   A monster is built from layers: family, body (biped, four legs, crawler, swarm) and its look, role (brute,
   skirmisher, archer, caster, healer, summoner), element (physical, fire, frost, poison, shadow) and rank (normal,
   elite, champion), with elite affixes (Vampiric, Splitting, Frenzied, Shielded, Volatile, Blinking, Commander).
   Difficulty stays as tuned: every monster is scaled so it costs the same as the slot it fills (the M1 skeleton,
   archer and elite), counting its role's and element's extras. Champions appear in about one contract in four from
   Grade II; one that downs a hero and lives takes a title and comes back, 15% stronger each time. Nothing named stays
   dead: a slain one returns later in a form that fits its family (undead rise again, the cult re-raises its own, a
   beast's brood comes to avenge it), 20% stronger for each death, up to 2.5 times its first strength.
   The Bestiary records every combination and counts each family's kills: 100, 400, 1200 and 3000 kills raise its tier
   (+1%, +2%, +3%, +4% damage and armour against it); the top tier with every role beaten and 3 of its champions slain
   completes the chapter: +10% damage and armour, and +10% gold and loot chance from that family. Everything here is seeded, so contracts replay exactly. */
import { whole } from './numfmt.js';
import { poolKeeps } from './muster.js';
import { rng, hashSeed } from './rng.js';
import { famsOf, leanOf, SITE_SET, SETTINGS } from './settings.js';
import { SIGNATURES, SIG_OF_FAM, LAD, AURAS } from './ladder.js';
import { siteKindOf } from './puzzles.js';
import { adaptRoles } from './adapt.js';      // enemies that adapt (M6.5)      // (the grand dungeons, M6.5: sim/trip.js isGreat's own test, kept here so no import goes round in a circle)
const GREAT_KINDS = new Set(['crypt', 'abbey', 'mine', 'gate', 'fort', 'temple', 'giant', 'vault', 'forge', 'feyhall']);
const isGreat = site => !!site && (site.north ? !!(SITE_SET[site.id] || {}).grand : site.grade >= 3 && !site.dyn && GREAT_KINDS.has(siteKindOf(site)) && hashSeed(site.id, 'great') % 5 < 2);      /* (the north's twelve grand ones by name, sim/northdungeons.js, M6.8) */      // the mythic masters (iq-m5-077)      // the families each dungeon's setting breeds (iq-m5-067)

export const FAMILIES = {
  undead:  {name: 'Undead', plural: 'undead', elements: [['physical', 4], ['frost', 2], ['shadow', 2]], weak: {fire: .2}, trait: 'reknit', x: 1.04,
    what: 'The restless dead of old crypts and battlefields: skeletons, ghouls and the like. Badly hurt, an undead pulls its bones back together once.',
    how: 'Fire on one keeps its bones from knitting.'},
  cultist: {name: 'Cultists', plural: 'cultists', elements: [['physical', 3], ['fire', 2], ['shadow', 2], ['poison', 1]], weak: {}, trait: 'zeal', x: 1.03,
    what: 'Robed worshippers of dark things. A cultist will cut its own palm and give its blood to a kin fighting beside it, who then hits harder for a few seconds.',
    how: 'Bring down the one giving blood first.'},
  beast:   {name: 'Grave beasts', plural: 'grave beasts', elements: [['physical', 4], ['poison', 3], ['frost', 1]], weak: {fire: .1}, trait: 'pack', x: 1.04,
    what: 'Hounds, rats and worse that have fed on the dead. They hunt as a pack: while one holds a hero, another leaps on the same hero from a few paces off.',
    how: 'Keep heroes close together so no one is pulled down alone.'},
  // the plan's other five (iq-m5-067), each bred by its own dungeons' settings (sim/settings.js)
  construct: {name: 'Constructs', plural: 'constructs', elements: [['physical', 4], ['fire', 1], ['frost', 1]], weak: {}, trait: 'vent', x: 1.04,
    what: 'Iron and stone made to move by old craft. Steam builds in their vents and blasts down a marked line in front of them.',
    how: 'Step out of the marked line when the vents hiss.'},
  fungal:  {name: 'Fungal growths', plural: 'fungal growths', elements: [['poison', 4], ['physical', 2], ['shadow', 1]], weak: {fire: .25}, trait: 'spores', x: 1.03,
    what: 'Mushrooms and moulds grown big and hungry. One that falls bursts into a cloud of spores where it stood.',
    how: 'Step back from one that is about to fall; fire burns them well.'},
  drowned: {name: 'The drowned', plural: 'drowned', elements: [['frost', 3], ['physical', 3], ['poison', 1]], weak: {}, trait: 'undertow', x: 1.04,
    what: 'Sailors and fishers the sea kept. Black water rises round a hero a few paces off and drags them in, cold to the bone.',
    how: 'Fight them up close or out of their sight.'},
  fey:     {name: 'The fey', plural: 'fey', elements: [['shadow', 3], ['frost', 2], ['physical', 1]], weak: {}, trait: 'glamour', x: 1.03,
    what: 'Bright cruel folk of the old woods. Hit up close, one flashes like a mirror and is suddenly a few paces away, the hero dazzled for a breath.',
    how: 'Bows and spells catch them where blades cannot.'},
  demon:   {name: 'Demons', plural: 'demons', elements: [['fire', 4], ['shadow', 2], ['physical', 1]], weak: {}, trait: 'fel', x: 1.04,
    what: 'Things from the fire below. Their blows leave a green fel brand on a hero; at three brands it bursts on the hero and anyone beside them.',
    how: 'Spread out when a hero glows green.'},
  /* iq-m5-081 (the user, 2 Nov: "more types of monsters/bosses (and their skills)", after the great bestiaries of fantasy;
     every design and name our own). grade: the first grade of dungeon they are met in (sim/settings.js says where);
     trait: what each does in a fight (sim/run.js famTrait); x: what that trick is worth, so the slot-cost scaling keeps
     every monster costing what its slot did (statsFor); what and how: the tip's words. The crones' and bound spirits'
     tricks costed a little lower since iq-m5-170 (the user's yes, 8 Nov: they won 16 of 16 as Grade IV masters), so their
     own are a little harder */
  barrow:  {name: 'Barrow dead', plural: 'barrow dead', elements: [['frost', 3], ['physical', 3], ['shadow', 1]], weak: {fire: .15}, grade: 1, trait: 'wake', x: 1.03,
    what: 'Old warriors laid in the wall-niches of their barrows, mail rusting on dried flesh. They sleep in their alcoves until someone walks close, then wake: some breathe frost, the biggest give a shout that staggers.',
    how: 'They lie in barrows, ruined forts, frost vaults and giants\' barrows, and in the hills and farmland\'s older crypts. A sleeping one wakes when a hero comes near: the party fights them as they rise.'},
  sylvan:  {name: 'Forest spirits', plural: 'forest spirits', elements: [['physical', 3], ['poison', 2], ['frost', 1]], weak: {fire: .25}, grade: 1, trait: 'sun', x: 1.03,
    what: 'Spirits of bark, root and moss that keep the old woods and the courts the trees took back. Under the open sky by day the sun mends them; their callers bring wolves out of the trees.',
    how: 'Met in the Old Folk\'s halls, overgrown temple courts and the woods\' older dungeons. Fight them below ground, at night or in the rain, or bring them down fast: fire hurts them more.'},
  bound:   {name: 'Bound spirits', plural: 'bound spirits', elements: [['fire', 2], ['frost', 2], ['physical', 2]], weak: {}, grade: 4, trait: 'burst', x: 1,
    what: 'Spirits of flame, frost and storm bound into a shape by old sorcery, iron cuffs on their wrists. Each fights in its own element, and bursts in it when it falls: step away from one about to die.',
    how: 'Met from Grade IV dungeons in the ashen forges and the Ash Reach\'s older dungeons, where the forge-sorcerers bound them.'},
  troll:   {name: 'Trolls', plural: 'trolls', elements: [['physical', 4], ['frost', 1]], weak: {fire: .25}, grade: 3, trait: 'regen', x: 1.08,
    what: 'Big, slow and ugly, and their wounds close as you watch. Only fire stops them knitting for a while: a mage\'s fire or a burning blade is worth twice as much against a troll.',
    how: 'Met from Grade III dungeons in mines, quarries, ruined forts and the hills and peaks\' older dungeons. Bring fire.'},
  giant:   {name: 'Giants', plural: 'giants', elements: [['physical', 4], ['frost', 2]], weak: {}, grade: 5, trait: 'slam', x: 1.06,
    what: 'Hill and frost giants half again a man\'s height and their shaggy tuskers. They hurl boulders from afar and slam the ground about them: keep apart from one another when a giant raises its fists.',
    how: 'Met from Grade V dungeons in quarries, frost vaults, giants\' barrows and the peaks\' older dungeons.'},
  gloom:   {name: 'The Sightless', plural: 'Sightless', elements: [['poison', 4], ['physical', 2]], weak: {}, grade: 3, trait: 'venom', x: 1.08,
    what: 'Pale folk of the deep who lost their eyes to the dark ages ago, in chitin armour, with the insect beasts they breed. Every blow of theirs carries venom, and the dark does not trouble them.',
    how: 'Met from Grade III dungeons in the deep mines and sunken sewers and the Ash Reach\'s older dungeons.'},
  crone:   {name: 'Rook-crones', plural: 'rook-crones', elements: [['shadow', 3], ['physical', 2], ['poison', 1]], weak: {fire: .1}, grade: 3, trait: 'hex', x: 1,
    what: 'Hags in cloaks of black feathers, half bird, with their rooks about them. Their hexes slow a hero\'s hands and feet, and their rook-mothers call the flocks down.',
    how: 'Met from Grade III dungeons in the Old Folk\'s halls, temple courts and the woods\' and marshes\' older dungeons.'},
  wraith:  {name: 'Pale spirits', plural: 'pale spirits', elements: [['frost', 3], ['shadow', 2], ['physical', 1]], weak: {}, grade: 4, trait: 'split', x: 1.02,
    what: 'Wisp-mothers in gowns of mist, the ice wraiths that coil through cold places, and the motes they bear. A wisp-mother breaks into wisps when she falls; an ice wraith\'s bite chills.',
    how: 'Met from Grade IV dungeons in frost vaults, wrecks, the Old Folk\'s halls and the marshes\' and peaks\' older dungeons.'},
  brood:   {name: 'Spider broods', plural: 'spiders', elements: [['poison', 4], ['physical', 2], ['shadow', 1]], weak: {fire: .2}, grade: 1, trait: 'web', x: 1.03,
    what: 'Great spiders, their spitting weavers and swarms of young. A weaver\'s web holds a hero\'s feet for a breath; the brood spiders lay more young in a fight.',
    how: 'Met in mines, temple courts and the farmland\'s and woods\' older dungeons from the first grade.'},
  lurker:  {name: 'Water lurkers', plural: 'water lurkers', elements: [['physical', 3], ['poison', 2], ['frost', 1]], weak: {}, grade: 2, trait: 'lurk', x: 1.04,
    what: 'Fanged fish that drag themselves out of black water on their fins, and their snapping fry. They lie still under the water until someone passes, and their first bite is the worst.',
    how: 'Met from Grade II dungeons in sunken sewers, wrecks and the marshes\' older dungeons.'},
  /* the epic quests' four (E4; docs/designs/epic-quests.md, "The monster builder"): met only on an epic, in its own
     country and its own dungeons (SETTINGS karrow, rimeice, weald, fells; sim/settings.js), never in an ordinary
     contract's roster. epic: true keeps them out of every realm site's breeding; their tricks are sim/epicfoes.js's */
  crag:    {name: 'Crag beasts', plural: 'crag beasts', elements: [['physical', 4], ['frost', 2]], weak: {}, grade: 1, trait: 'crag', x: 1.05, epic: true,
    what: 'Snow cats, great rams, wolves and cliff drakes of the High Fells. They come from above, off ledges and out of the rocks, and a ram or a drake can knock a hero off their feet into a drift (never off a cliff).',
    how: 'Met only on the High Fells\' epic, on the ledges, the passes and the ice. Keep the back line close to the front: a snow cat drops on whoever stands alone.'},
  lightless: {name: 'The Lightless', plural: 'Lightless', elements: [['physical', 3], ['poison', 2], ['shadow', 2]], weak: {fire: .1}, grade: 1, trait: 'dark', x: 1.0, epic: true,
    what: 'Pale, blind hunters of the deep halls, their crawlers and their matrons. They come to noise, so a loud fight draws more of them, and shy from bright light: their blows land softer near a lantern or a mage.',
    how: 'Met only in Karrowdeep, the Long Dark\'s epic. Bring light (lanterns, a mage, a cleric or a paladin keep the party in it), and quiet feet: a rogue or a ranger in the party keeps the noise from carrying so far.'},
  blight:  {name: 'The Blight', plural: 'Blight', elements: [['poison', 4], ['physical', 2], ['shadow', 1]], weak: {fire: .3}, grade: 1, trait: 'rot', x: 1.05, epic: true,
    what: 'Barkhusks (hollow walking trees), briar hounds, rot stags and ash moths of the Deepweald. The rot spreads on the ground where their big ones stand, and clean fire and blessings hurt them most.',
    how: 'Met only on the Deepweald\'s epic. Step out of the rot as it spreads; a mage\'s fire, a cleric\'s and a paladin\'s blows cut them deepest.'},
  rimeborn: {name: 'The Rimeborn', plural: 'Rimeborn', elements: [['frost', 5], ['physical', 1]], weak: {fire: .3}, grade: 1, trait: 'rime', x: 1.06, epic: true,
    what: 'Shapes of packed snow and wind that rise out of a whiteout, some hidden in the drifts. Every blow leaves rime, and the chill builds until a hero is frozen stiff for a breath, unless fire or the Paladin\'s aura lifts it.',
    how: 'Met only on the snowfields and in the ice of the High Fells and the north. A paladin\'s aura and a mage\'s fire near by lift the rime; keep them close to whoever is fighting.'}
};
/* M6's world bosses (the end game's great beast that walks the realm): the dragons are kept for them, not built here */
export const WORLD_BOSS_HOOK = {dragon: {fam: 'dragon', when: 'M6', note: 'a world boss of its own build, never a family of the dungeons'}};
/* the first grade a family is met in (the older eight: from the first) */
export const famGrade = f => (FAMILIES[f] && FAMILIES[f].grade) || 1;
export const ROLES = ['brute', 'skirmisher', 'archer', 'caster', 'healer', 'summoner'];
export const ROLE_NAME = {brute: 'Brute', skirmisher: 'Skirmisher', archer: 'Archer', caster: 'Caster', healer: 'Healer', summoner: 'Summoner'};
const FRONT = ['brute', 'skirmisher', 'healer', 'summoner'], RANGED = ['archer', 'caster'];
/* which bodies (and looks) can take each role, by family: [body, look, sprite layers builder] */
const B = {
  skel:    {body: 'biped', look: 'skel', heads: ['skull', 'horned', 'helm'], base: 'mb_undead_skel', hp: 'mh_undead_'},
  ghoul:   {body: 'biped', look: 'ghoul', heads: ['ghoul'], base: 'mb_undead_ghoul', hp: 'mh_undead_'},
  hound:   {body: 'quad', look: 'hound', sprite: 'mq_undead_hound'}, crawler: {body: 'crawl', look: 'crawler', sprite: 'mc_undead_crawler'}, mites: {body: 'swarm', look: 'mites', sprite: 'ms_undead_mites'},
  red:     {body: 'biped', look: 'red', heads: ['hood', 'horns'], base: 'mb_cultist_red', hp: 'mh_cultist_'},
  black:   {body: 'biped', look: 'black', heads: ['hoodk', 'mask'], base: 'mb_cultist_black', hp: 'mh_cultist_'},
  wolf:    {body: 'quad', look: 'wolf', sprite: 'mq_beast_wolf'}, boar: {body: 'quad', look: 'boar', sprite: 'mq_beast_boar'},
  elk:     {body: 'quad', look: 'elk', sprite: 'mq_beast_elk'},      // the Long Hunt's frost elk (iq-m5-192), never in a dungeon's roster
  beetle:  {body: 'crawl', look: 'beetle', sprite: 'mc_beast_beetle'}, centipede: {body: 'crawl', look: 'centipede', sprite: 'mc_beast_centipede'},
  rats:    {body: 'swarm', look: 'rats', sprite: 'ms_beast_rats'}, bats: {body: 'swarm', look: 'bats', sprite: 'ms_beast_bats'},
  ember:   {body: 'swarm', look: 'ember', sprite: 'ms_beast_ember', el: 'fire'},      // the phoenix's young (iq-m5-337e), drawn in iq-m5-350 (tools/art/phoenix337.py)
  // iq-m5-067 (tools/art/world67.py)
  golem:   {body: 'biped', look: 'golem', heads: ['stone', 'iron', 'rune'], base: 'mb_construct_golem', hp: 'mh_construct_'},
  cog:     {body: 'crawl', look: 'cog', sprite: 'mc_construct_cog'}, shards: {body: 'swarm', look: 'shards', sprite: 'ms_construct_shards'},
  myco:    {body: 'biped', look: 'myco', heads: ['red', 'brown', 'glow'], base: 'mb_fungal_myco', hp: 'mh_fungal_'},
  slug:    {body: 'crawl', look: 'slug', sprite: 'mc_fungal_slug'}, spores: {body: 'swarm', look: 'spores', sprite: 'ms_fungal_spores'},
  drowned: {body: 'biped', look: 'drowned', heads: ['weed', 'bloat', 'helm'], base: 'mb_drowned_body', hp: 'mh_drowned_'},
  crab:    {body: 'crawl', look: 'crab', sprite: 'mc_drowned_crab'}, eels: {body: 'swarm', look: 'eels', sprite: 'ms_drowned_eels'},
  fey:     {body: 'biped', look: 'fey', heads: ['antler', 'leaf', 'mask'], base: 'mb_fey_body', hp: 'mh_fey_'},
  stag:    {body: 'quad', look: 'stag', sprite: 'mq_fey_stag'}, wisps: {body: 'swarm', look: 'wisps', sprite: 'ms_fey_wisps'},
  demon:   {body: 'biped', look: 'demon', heads: ['horns', 'ram', 'flame'], base: 'mb_demon_body', hp: 'mh_demon_'},
  hellhound: {body: 'quad', look: 'hellhound', sprite: 'mq_demon_hound'}, imps: {body: 'swarm', look: 'imps', sprite: 'ms_demon_imps'},
  // iq-m5-081 (tools/art/bestiary81.py). el: a look that is always its element; wpn: what every role holds; big: drawn larger
  wight:   {body: 'biped', look: 'wight', heads: ['helm', 'crown', 'hood'], base: 'mb_barrow_wight', hp: 'mh_barrow_'},
  barkling: {body: 'biped', look: 'barkling', heads: ['moss', 'birch', 'thorn'], base: 'mb_sylvan_bark', hp: 'mh_sylvan_'},
  flamesp: {body: 'biped', look: 'flamesp', heads: ['flame'], base: 'mb_bound_flame', hp: 'mh_bound_', el: 'fire', wpn: 'mw_bound_orb'},
  frostsp: {body: 'biped', look: 'frostsp', heads: ['frost'], base: 'mb_bound_frost', hp: 'mh_bound_', el: 'frost', wpn: 'mw_bound_orb'},
  stormsp: {body: 'biped', look: 'stormsp', heads: ['storm'], base: 'mb_bound_storm', hp: 'mh_bound_', el: 'physical', wpn: 'mw_bound_orb'},
  troll:   {body: 'biped', look: 'troll', heads: ['cave', 'frost', 'moss'], base: 'mb_troll_body', hp: 'mh_troll_', big: 1.12},
  giant:   {body: 'biped', look: 'giant', heads: ['hill', 'frost', 'bald'], base: 'mb_giant_body', hp: 'mh_giant_', big: 1.45},
  tusker:  {body: 'quad', look: 'tusker', sprite: 'mq_giant_tusker', big: 1.12},
  sightless: {body: 'biped', look: 'sightless', heads: ['blind', 'crest', 'shaman'], base: 'mb_gloom_body', hp: 'mh_gloom_'},
  chitterer: {body: 'crawl', look: 'chitterer', sprite: 'mc_gloom_chitterer'},
  crone:   {body: 'biped', look: 'crone', heads: ['beak', 'skull', 'hag'], base: 'mb_crone_body', hp: 'mh_crone_'},
  rooks:   {body: 'swarm', look: 'rooks', sprite: 'ms_crone_rooks'},
  mother:  {body: 'biped', look: 'mother', heads: ['veil', 'crown', 'hollow'], base: 'mb_wraith_mother', hp: 'mh_wraith_'},
  icewraith: {body: 'crawl', look: 'icewraith', sprite: 'mc_wraith_ice', el: 'frost'}, motes: {body: 'swarm', look: 'motes', sprite: 'ms_wraith_motes'},
  spider:  {body: 'crawl', look: 'spider', sprite: 'mc_brood_spider'}, weaver: {body: 'crawl', look: 'weaver', sprite: 'mc_brood_weaver'}, spiderlings: {body: 'swarm', look: 'spiderlings', sprite: 'ms_brood_young'},
  lurker:  {body: 'crawl', look: 'lurker', sprite: 'mc_lurker_fish'}, fry: {body: 'swarm', look: 'fry', sprite: 'ms_lurker_fry'},
  // the epic quests' four (E4, tools/art/epic190.py)
  snowcat: {body: 'quad', look: 'snowcat', sprite: 'mq_crag_cat'}, ram: {body: 'quad', look: 'ram', sprite: 'mq_crag_ram', big: 1.08},
  cragwolf: {body: 'quad', look: 'cragwolf', sprite: 'mq_crag_wolf'}, drake: {body: 'quad', look: 'drake', sprite: 'mq_crag_drake', big: 1.06},
  pale:    {body: 'biped', look: 'pale', heads: ['blind', 'maw', 'matron'], base: 'mb_lightless_pale', hp: 'mh_lightless_'},
  lcrawler: {body: 'crawl', look: 'lcrawler', sprite: 'mc_lightless_crawler'},
  husk:    {body: 'biped', look: 'husk', heads: ['hollow', 'antler', 'cap'], base: 'mb_blight_husk', hp: 'mh_blight_', big: 1.1},
  briar:   {body: 'quad', look: 'briar', sprite: 'mq_blight_hound'}, rotstag: {body: 'quad', look: 'rotstag', sprite: 'mq_blight_stag', big: 1.06},
  moths:   {body: 'swarm', look: 'moths', sprite: 'ms_blight_moths'},
  rime:    {body: 'biped', look: 'rime', heads: ['drift', 'horn', 'hollow'], base: 'mb_rime_shape', hp: 'mh_rime_', el: 'frost', wpn: 'mw_rime_shard'},
  flurry:  {body: 'swarm', look: 'flurry', sprite: 'ms_rime_flurry', el: 'frost'}
};
export const lookBig = look => (B[look] && B[look].big) || 1;
export const ROLEBODY = {
  undead:  {brute: ['skel', 'ghoul', 'hound'], skirmisher: ['ghoul', 'skel', 'hound', 'crawler', 'mites'], archer: ['skel', 'crawler'], caster: ['skel'], healer: ['skel', 'ghoul'], summoner: ['skel']},
  cultist: {brute: ['red', 'black'], skirmisher: ['black', 'red'], archer: ['black', 'red'], caster: ['red', 'black'], healer: ['black', 'red'], summoner: ['red', 'black']},
  beast:   {brute: ['boar', 'wolf'], skirmisher: ['wolf', 'rats', 'bats'], archer: ['centipede'], caster: ['beetle'], healer: ['beetle'], summoner: ['wolf', 'centipede']},
  construct: {brute: ['golem', 'cog'], skirmisher: ['cog', 'shards', 'golem'], archer: ['golem', 'cog'], caster: ['golem'], healer: ['golem'], summoner: ['golem']},
  fungal:  {brute: ['myco', 'slug'], skirmisher: ['spores', 'slug', 'myco'], archer: ['myco', 'slug'], caster: ['myco'], healer: ['myco'], summoner: ['myco']},
  drowned: {brute: ['drowned', 'crab'], skirmisher: ['eels', 'crab', 'drowned'], archer: ['drowned'], caster: ['drowned'], healer: ['drowned'], summoner: ['drowned', 'crab']},
  fey:     {brute: ['stag', 'fey'], skirmisher: ['wisps', 'fey', 'stag'], archer: ['fey'], caster: ['fey', 'wisps'], healer: ['fey'], summoner: ['fey']},
  demon:   {brute: ['demon', 'hellhound'], skirmisher: ['imps', 'hellhound', 'demon'], archer: ['demon'], caster: ['demon'], healer: ['demon'], summoner: ['demon']},
  barrow:  {brute: ['wight'], skirmisher: ['wight'], archer: ['wight'], caster: ['wight'], healer: ['wight'], summoner: ['wight']},
  sylvan:  {brute: ['barkling'], skirmisher: ['barkling'], archer: ['barkling'], caster: ['barkling'], healer: ['barkling'], summoner: ['barkling']},
  bound:   {brute: ['flamesp', 'frostsp', 'stormsp'], skirmisher: ['stormsp', 'flamesp'], archer: ['flamesp', 'frostsp', 'stormsp'], caster: ['frostsp', 'stormsp', 'flamesp'], healer: ['frostsp'], summoner: ['flamesp', 'stormsp']},
  troll:   {brute: ['troll'], skirmisher: ['troll'], archer: ['troll'], caster: ['troll'], healer: ['troll'], summoner: ['troll']},
  giant:   {brute: ['giant', 'tusker'], skirmisher: ['tusker', 'giant'], archer: ['giant'], caster: ['giant'], healer: ['giant'], summoner: ['giant']},
  gloom:   {brute: ['sightless', 'chitterer'], skirmisher: ['sightless', 'chitterer'], archer: ['sightless', 'chitterer'], caster: ['sightless'], healer: ['sightless'], summoner: ['sightless']},
  crone:   {brute: ['crone'], skirmisher: ['rooks', 'crone'], archer: ['crone'], caster: ['crone'], healer: ['crone'], summoner: ['crone']},
  wraith:  {brute: ['icewraith', 'mother'], skirmisher: ['icewraith', 'motes'], archer: ['mother'], caster: ['mother', 'motes'], healer: ['mother'], summoner: ['mother']},
  brood:   {brute: ['spider'], skirmisher: ['spiderlings', 'spider'], archer: ['weaver'], caster: ['weaver'], healer: ['weaver'], summoner: ['spider']},
  lurker:  {brute: ['lurker'], skirmisher: ['fry', 'lurker'], archer: ['lurker'], caster: ['lurker'], healer: ['lurker'], summoner: ['lurker']},
  crag:    {brute: ['ram', 'drake'], skirmisher: ['snowcat', 'cragwolf'], archer: ['drake'], caster: ['drake'], healer: ['ram'], summoner: ['cragwolf']},
  lightless: {brute: ['pale', 'lcrawler'], skirmisher: ['pale', 'lcrawler'], archer: ['lcrawler', 'pale'], caster: ['pale'], healer: ['pale'], summoner: ['pale']},
  blight:  {brute: ['husk', 'rotstag'], skirmisher: ['briar', 'moths', 'husk'], archer: ['husk'], caster: ['husk', 'moths'], healer: ['husk'], summoner: ['husk', 'rotstag']},
  rimeborn: {brute: ['rime'], skirmisher: ['flurry', 'rime'], archer: ['rime'], caster: ['rime', 'flurry'], healer: ['rime'], summoner: ['rime']}
};
const WEAPON = {brute: 'mw_maul', skirmisher: 'mw_daggers', archer: 'mw_bow', caster: 'mw_staff', healer: 'mw_censer', summoner: 'mw_tome'};
/* names: the thing, by look and role */
const NOUN = {skel: {brute: 'Bone brute', skirmisher: 'Skeleton cutthroat', archer: 'Bone archer', caster: 'Skeletal hexer', healer: 'Bone priest', summoner: 'Grave caller'},
  ghoul: {brute: 'Ghoul', skirmisher: 'Ghoul stalker', healer: 'Ghoul flesh-mender'}, hound: {brute: 'Bone mastiff', skirmisher: 'Bone hound'}, crawler: {skirmisher: 'Bone crawler', archer: 'Marrow spitter'},
  mites: {skirmisher: 'Skull mites'}, red: {brute: 'Cult zealot', skirmisher: 'Cult knife', archer: 'Cult bowman', caster: 'Cult adept', healer: 'Cult mender', summoner: 'Cult invoker'},
  black: {brute: 'Ashen enforcer', skirmisher: 'Ashen blade', archer: 'Ashen archer', caster: 'Ashen hexer', healer: 'Ashen chanter', summoner: 'Ashen summoner'},
  wolf: {brute: 'Grave wolf', skirmisher: 'Carrion wolf', summoner: 'Pack mother'}, boar: {brute: 'Barrow boar'}, elk: {brute: 'Frost elk'}, beetle: {caster: 'Plague beetle', healer: 'Carrion beetle'},
  centipede: {archer: 'Bile centipede', summoner: 'Brood centipede'}, rats: {skirmisher: 'Grave rats'}, bats: {skirmisher: 'Crypt bats'}, ember: {skirmisher: 'Emberling'},
  golem: {brute: 'Stone golem', skirmisher: 'Iron reaver', archer: 'Bolt thrower', caster: 'Rune golem', healer: 'Mender engine', summoner: 'Forge warden'}, cog: {brute: 'Iron crawler', skirmisher: 'Cog spider', archer: 'Spark spider'},
  shards: {skirmisher: 'Flying shards'}, myco: {brute: 'Fungal hulk', skirmisher: 'Sporeling', archer: 'Spore spitter', caster: 'Mould weaver', healer: 'Bloom tender', summoner: 'Spore mother'},
  slug: {brute: 'Cave slug', skirmisher: 'Slime creeper', archer: 'Acid slug'}, spores: {skirmisher: 'Spore cloud'},
  drowned: {brute: 'Drowned bosun', skirmisher: 'Drowned cutlass', archer: 'Drowned harpooner', caster: 'Tide caller', healer: 'Brine priest', summoner: 'Bell ringer of the deep'}, crab: {brute: 'Shell crusher', skirmisher: 'Reef crab', summoner: 'Mother crab'},
  eels: {skirmisher: 'Gutter eels'}, fey: {brute: 'Thorn knight', skirmisher: 'Fey dancer', archer: 'Fey archer', caster: 'Glamour weaver', healer: 'Dew singer', summoner: 'Hollow piper'},
  stag: {brute: 'Ghost stag', skirmisher: 'Moon hart'}, wisps: {skirmisher: 'Will-o\'-wisps', caster: 'Wisp knot'},
  demon: {brute: 'Ash brute', skirmisher: 'Cinder fiend', archer: 'Hellfire archer', caster: 'Flame imp', healer: 'Blood chanter', summoner: 'Pit caller'}, hellhound: {brute: 'Hell hound', skirmisher: 'Ember hound'}, imps: {skirmisher: 'Imp pack'},
  wight: {brute: 'Barrow-wight', skirmisher: 'Howe-runner', archer: 'Barrow bowman', caster: 'Frost-breather', healer: 'Grave-singer', summoner: 'Howe-caller'},
  barkling: {brute: 'Barkwarden', skirmisher: 'Thornling', archer: 'Thorn-flinger', caster: 'Rootweaver', healer: 'Sap-mender', summoner: 'Wildcaller'},
  flamesp: {brute: 'Flame-bound', skirmisher: 'Cinderling', archer: 'Ember-hurler', caster: 'Fire spirit', healer: 'Hearth spirit', summoner: 'Kindler'},
  frostsp: {brute: 'Frost-bound', skirmisher: 'Rime-dancer', archer: 'Ice-hurler', caster: 'Frost spirit', healer: 'Snow spirit', summoner: 'Rime-caller'},
  stormsp: {brute: 'Storm-bound', skirmisher: 'Spark-dancer', archer: 'Bolt-hurler', caster: 'Storm spirit', healer: 'Rain spirit', summoner: 'Gale-caller'},
  troll: {brute: 'Cave troll', skirmisher: 'Troll whelp', archer: 'Rock-chucker troll', caster: 'Troll shaman', healer: 'Troll bonesetter', summoner: 'Troll mother'},
  giant: {brute: 'Hill giant', skirmisher: 'Giant runner', archer: 'Boulder-thrower', caster: 'Giant rune-chanter', healer: 'Giant herb-wife', summoner: 'Giant herdsman'}, tusker: {brute: 'Shaggy tusker', skirmisher: 'Tusker calf'},
  sightless: {brute: 'Sightless warrior', skirmisher: 'Sightless stalker', archer: 'Sightless archer', caster: 'Gloom-shaman', healer: 'Gloom-tender', summoner: 'Hive-keeper'}, chitterer: {brute: 'Chitterer', skirmisher: 'Chitterer drone', archer: 'Spitting chitterer'},
  crone: {brute: 'Rook-crone', skirmisher: 'Crone talon', archer: 'Bone-thrower crone', caster: 'Hex-crone', healer: 'Crone brewer', summoner: 'Rook-mother'}, rooks: {skirmisher: 'Rook flock'},
  mother: {brute: 'Pale matron', skirmisher: 'Pale dancer', archer: 'Wisp-thrower', caster: 'Wisp-mother', healer: 'Mist-mender', summoner: 'Lantern-mother'}, icewraith: {brute: 'Ice wraith', skirmisher: 'Ice wraith'}, motes: {skirmisher: 'Wisp motes', caster: 'Mote cluster'},
  spider: {brute: 'Great spider', skirmisher: 'Hunting spider', summoner: 'Brood spider'}, weaver: {archer: 'Web-spitter', caster: 'Venom weaver', healer: 'Cocoon tender'}, spiderlings: {skirmisher: 'Spiderlings'},
  lurker: {brute: 'Gulper', skirmisher: 'Snapjaw', archer: 'Spitting lurker', caster: 'Glowgill', healer: 'Slime lurker', summoner: 'Spawning lurker'}, fry: {skirmisher: 'Snapper fry'},
  snowcat: {skirmisher: 'Snow cat'}, ram: {brute: 'Great ram', healer: 'Old ewe'}, cragwolf: {skirmisher: 'Crag wolf', summoner: 'Pack leader'},
  drake: {brute: 'Cliff drake', archer: 'Stone-spitting drake', caster: 'Hissing drake'},
  pale: {brute: 'Pale brute', skirmisher: 'Blind hunter', archer: 'Bone-dart hunter', caster: 'Pale matron', healer: 'Pale tender', summoner: 'Pale caller'}, lcrawler: {brute: 'Deep crawler', skirmisher: 'Crawler', archer: 'Spitting crawler'},
  husk: {brute: 'Barkhusk', skirmisher: 'Husk runner', archer: 'Thorn-husk', caster: 'Blight-weaver', healer: 'Rot-tender', summoner: 'Blight-caller'}, briar: {skirmisher: 'Briar hound'}, rotstag: {brute: 'Rot stag', summoner: 'Rot stag'},
  moths: {skirmisher: 'Ash moths', caster: 'Ash-moth cloud'},
  rime: {brute: 'Rimeborn hulk', skirmisher: 'Drift-runner', archer: 'Ice-hurler', caster: 'Whiteout shape', healer: 'Snow-mender', summoner: 'Storm-caller'}, flurry: {skirmisher: 'Flurry', caster: 'Wind-wraith'}};
export const ELEMENT = {physical: {name: '', tint: null}, fire: {name: 'Burning', tint: '#ff7a3a', glow: '255,120,50'}, frost: {name: 'Frost', tint: '#8ad0ff', glow: '120,200,255'},
  poison: {name: 'Plague', tint: '#8ae04a', glow: '130,220,80'}, shadow: {name: 'Shadow', tint: '#a070f0', glow: '160,110,240'}};
export const AFFIX = {vampiric: 'Vampiric', splitting: 'Splitting', frenzied: 'Frenzied', shielded: 'Shielded', volatile: 'Volatile', blinking: 'Blinking', commander: 'Commander'};
export const monKey = m => `${m.fam}|${m.look}|${m.role}|${m.el}`;
export function monName(m){ const n = (NOUN[m.look] || {})[m.role] || ROLE_NAME[m.role], e = B[m.look] && B[m.look].el ? "" : ELEMENT[m.el].name; return e && !n.toLowerCase().split(' ').includes(e.toLowerCase()) ? `${e} ${n.charAt(0).toLowerCase() + n.slice(1)}` : n; }      // never "plague plague beetle"

/* the base the slots were tuned on (the M1 crypt's skeleton, bone archer and ashen guard) */
const SLOT = {front: {hp: 120, dmg: [12, 18], range: 1.05, rate: 1.3, speed: 1.6, armour: .05},
  ranged: {hp: 84, dmg: [10, 16], range: 8.25, rate: 1.6, speed: 1.5, armour: 0, proj: 'arrow_bone'},
  elite: {hp: 280, dmg: [20, 28], range: 1.1, rate: 1.5, speed: 1.4, armour: .25, block: .25}};
/* what a role does to the slot's numbers, and what its extra trick is worth (for keeping the cost the same) */
const ROLEM = {brute: {hp: 1.45, dmg: 1.3, rate: 1.35, speed: .85, armour: .08, extra: 1.15}, skirmisher: {hp: .8, dmg: .9, rate: .78, speed: 1.35, armour: -.03, extra: 1.1},
  archer: {hp: 1, dmg: 1, rate: 1, speed: 1, armour: 0, extra: 1, range: 8.25}, caster: {hp: .85, dmg: 1.15, rate: 1.25, speed: .95, armour: 0, extra: 1.25, range: 7.5},
  healer: {hp: .95, dmg: .55, rate: 1.2, speed: 1, armour: .03, extra: 2.2, range: 1.05}, summoner: {hp: .9, dmg: .5, rate: 1.3, speed: .95, armour: 0, extra: 1.75, range: 6.75}};
/* the ranged roles' reaches (half as far again since 14 Nov: archer 5.5, caster 5, summoner 4.5 before), for the policing */
export const ROLE_REACH = {archer: ROLEM.archer.range, caster: ROLEM.caster.range, summoner: ROLEM.summoner.range};
const BODYM = {biped: {hp: 1, speed: 1, armour: 0}, quad: {hp: .9, speed: 1.25, armour: 0}, crawl: {hp: .85, speed: 1.1, armour: .05}, swarm: {hp: .72, speed: 1.2, armour: -.05, rate: .8, dmg: .85}};
const ELEXTRA = {physical: 1, fire: 1.1, frost: 1.06, poison: 1.1, shadow: 1.08};
const PROJ = {physical: 'arrow_bone', fire: 'fireball', frost: 'arrow', poison: 'arrow_bone', shadow: 'arrow'};
/* the numbers for one monster in one slot, scaled so it costs what the slot cost (hp x damage rate, with extras) */
export function statsFor(m, slot){
  const S = SLOT[slot === 'ranged' ? 'ranged' : slot === 'elite' ? 'elite' : 'front'], R = ROLEM[m.role], Bd = BODYM[B[m.look].body];
  const ranged = m.role === 'archer' || m.role === 'caster' || m.role === 'summoner';
  const hp = S.hp*R.hp*Bd.hp, dmgM = R.dmg*(Bd.dmg || 1), rate = (ranged && slot !== 'ranged' ? 1.6 : S.rate)*R.rate*(Bd.rate || 1);
  const cost = hp*dmgM/rate*R.extra*ELEXTRA[m.el]*(1 + .15*(m.affixes || []).length)*(FAMILIES[m.fam].x || 1), want = S.hp/S.rate, k = Math.sqrt(want/cost);
  const st = {name: monName(m), hp: Math.round(hp*k), dmg: [S.dmg[0]*dmgM*k, S.dmg[1]*dmgM*k], range: R.range || S.range, rate, speed: S.speed*R.speed*Bd.speed,
    armour: Math.max(0, (S.armour || 0) + R.armour + Bd.armour), block: S.block || 0, role: m.role, el: m.el, fam: m.fam, body: B[m.look].body, mon: true};
  if (ranged) st.proj = m.role === 'archer' && (m.look === 'giant' || m.look === 'troll') ? 'boulder' : m.role === 'archer' && m.el === 'physical' ? 'arrow_bone' : PROJ[m.el];      // (a giant or a troll hurls rocks)
  if (m.role === 'healer') st.heal = [1.2, 1.6];                         // a mend is worth about one and a half of its own blows
  if (B[m.look].big) st.big = B[m.look].big; const tr = FAMILIES[m.fam].trait; if (tr) st.trait = tr;      // (iq-m5-081: a giant drawn larger, and the trick its family plays in a fight, sim/run.js famTrait)
  return st;
}
/* how a monster looks: sprite layers (bipeds: body, head, weapon; others: one sprite), and its element's tint */
export function layersFor(m, id){      // (id: the foe's own number, so a kind that comes in several bodies is never one body in ranks)
  const b = B[m.look]; if (b.sprite) return [b.sprite];
  if (b.bodies) return [b.bodies[((m.head || 0) + (b.crowd ? id | 0 : 0)) % b.bodies.length]];
  const head = b.heads[(m.head || 0) % b.heads.length];
  return [b.base, b.hp + head, b.wpn || WEAPON[m.role]];
}
/* a body's layers by its look: a whole figure (the north's, drawn from the user's sheets) or body, head and weapon */
const bodyOf = (b0, head, weapon) => b0.sprite ? [b0.sprite] : b0.bodies ? [b0.bodies[(head || 0) % b0.bodies.length]] : [b0.base, b0.hp + (b0.heads || [''])[(head || 0) % Math.max(1, (b0.heads || []).length)], weapon];

/* ---------------------------------------------------------------- the guild's record of monsters */
export function fixMonsters(g){
  const M0 = g.monsters || (g.monsters = {}), D0 = {recent: [], named: [], next: 1}; for (const k in D0) if (M0[k] === undefined) M0[k] = D0[k];     // in place
  for (const n of g.monsters.named){ if (!n.base) n.base = n.title.replace(/, Twice-Returned$/, ''); if (n.deaths == null) n.deaths = 0;
    if (n.slain){ n.slain = false; n.deaths = Math.max(1, n.deaths); n.dueAt = Math.max(n.dueAt || 0, (n.slainOn || 0) + 8); n.title = namedTitle(n); } }      // older saves: the slain come back
  const BZ = g.bestiary || (g.bestiary = {}), D1 = {seen: {}, roles: {}, champs: {}, kills: {}, done: {}}; for (const k in D1) if (BZ[k] === undefined) BZ[k] = D1[k];
  if (!BZ.kills) BZ.kills = {};
  for (const f of Object.keys(BZ.champs)) if (BZ.champs[f] === true) BZ.champs[f] = 1;           // older saves kept a yes/no
  for (const f of Object.keys(FAMILIES)) if (BZ.done[f] && !completes(BZ, f)) delete BZ.done[f];
  return g.monsters;
}
/* the Bestiary's tiers: kills of a family, and the bonus each gives against it (damage dealt, damage taken off) */
export const BEST_TIERS = [{kills: 100, b: .01, name: 'Novice'}, {kills: 400, b: .02, name: 'Hunter'}, {kills: 1200, b: .03, name: 'Slayer'}, {kills: 3000, b: .04, name: 'Bane'}];
export const BEST_DONE = .10, BEST_CHAMPS = 3;
const tierOf = n => BEST_TIERS.filter(t => n >= t.kills).length;
function completes(BZ, f){ return tierOf((BZ.kills || {})[f] || 0) >= BEST_TIERS.length && ((BZ.roles || {})[f] || []).length >= ROLES.length && ((BZ.champs || {})[f] || 0) >= BEST_CHAMPS; }
/* what the Bestiary gives in every contract, by family: {b: damage and armour share, loot: gold and loot chance share} */
export function bestiaryBonus(g){ const BZ = g.bestiary || {}, out = {};
  for (const f of Object.keys(FAMILIES)){ const t = tierOf((BZ.kills || {})[f] || 0), done = !!(BZ.done || {})[f];
    if (done) out[f] = {b: BEST_DONE, loot: .1}; else if (t) out[f] = {b: BEST_TIERS[t - 1].b, loot: 0}; }
  return out; }
export const bestiaryDone = g => Object.keys((g.bestiary || {}).done || {});
export const familyProgress = (g, fam) => { const B0 = g.bestiary || {}, kills = (B0.kills || {})[fam] || 0, tier = tierOf(kills);
  return {roles: ((B0.roles || {})[fam] || []).slice(), champs: (B0.champs || {})[fam] || 0, done: !!(B0.done || {})[fam], kills, tier,
    name: tier ? BEST_TIERS[tier - 1].name : 'Unknown', next: BEST_TIERS[tier] ? BEST_TIERS[tier].kills : null, prev: tier ? BEST_TIERS[tier - 1].kills : 0,
    bonus: (B0.done || {})[fam] ? BEST_DONE : tier ? BEST_TIERS[tier - 1].b : 0}; };

/* ---------------------------------------------------------------- the encounter director */
const SYL1 = ['Gra', 'Mor', 'Sketh', 'Vul', 'Ash', 'Kra', 'Ul', 'Dree', 'Thar', 'Nox', 'Bel', 'Gor', 'Ysk', 'Hal'];
const SYL2 = ['kka', 'vul', 'ith', 'ra', 'gath', 'mor', 'ix', 'une', 'oth', 'ek', 'dra', 'zul'];
const EPITHET = ['the Unburied', 'the Hollow', 'Skullcrown', 'the Grave-Glutton', 'Who Walks Twice', 'the Lantern-Eater', 'the Pale'];
const FOURS = fam => fam === 'kept' || fam === 'poured' ? 3 : 2;      // (the Crucible's people come in four bodies a kind)
function buildOne(r, fam, role, elWeights, recent){
  let best = null;
  for (let t = 0; t < 6; t++){
    const look = r.pick(ROLEBODY[fam][role]), el0 = r.weighted(elWeights || FAMILIES[fam].elements), el = B[look].el || el0, head = r.int(0, FOURS(fam));
    const m = {fam, look, role, el, head}; const k = monKey(m), seen = recent.filter(x => x === k).length;
    if (!best || seen < best.seen) best = {m, seen}; if (!seen) break;
  }
  return best.m;
}
/* the roster for a contract: two families, three front-line monsters and two ranged ones, avoiding the last few
   contracts' combinations; a champion from Grade II in about one contract in four, or a named monster that is due */
export function directorRoster(g, site, seed){
  const M = fixMonsters(g), r = rng(hashSeed('roster', seed)), recent = M.recent || [];
  const famUse = f => recent.filter(k => k.startsWith(f + '|')).length;
  const fams = famsOf(site).filter(f => FAMILIES[f] && famGrade(f) <= Math.max(1, site.grade || 1)), picks = [];      // (a site breeds its setting's families; an older site the three it always had, in their old order)
  const order = fams.slice().sort((a, b) => famUse(a) - famUse(b) || (r() - .5));
  const main = site.family && FAMILIES[site.family] ? site.family : r() < .7 ? order[0] : r.pick(fams), second = r.pick(fams.filter(f => f !== main));
  const list = [];
  const lean = leanOf(site), elW = f => !lean ? null : FAMILIES[f].elements.some(([e]) => e === lean) ? FAMILIES[f].elements.map(([e, w]) => [e, e === lean ? w + 3 : w]) : null;      // (a setting's cold or heat, iq-m5-067d)
  for (const [fam, role] of adaptRoles(g, [[main, r.pick(FRONT)], [main, r.pick(FRONT)], [second, r.pick(FRONT)], [main, r.pick(RANGED)], [second, r.pick(RANGED)]])){      // (a family that has adapted answers the Company's way, sim/adapt.js, M6.5)
    const m = buildOne(r, fam, role, elW(fam), recent.concat(list.map(monKey))); list.push(m); }
  let champion = null;
  const due = (M.named || []).filter(n => (n.dueAt || 0) <= beastClock(g)).sort((a, b) => a.dueAt - b.dueAt)[0];
  if (site.grade >= 2 && due) champion = {named: due.id};
  else if (site.grade >= 2 && r() < .25){ const fam = r.pick([main, second]), m = buildOne(r, fam, r.pick(ROLES), null, recent);
    const aff = r.shuffle(Object.keys(AFFIX).slice()).slice(0, 2); champion = Object.assign(m, {rank: 'champion', affixes: aff, given: r.pick(SYL1) + r.pick(SYL2)}); }
  return {list, champion};
}
/* how a named monster comes back after it is slain: by family, one form per death (the last one repeats) */
export const FORMS = {undead: ['Risen', 'Twice-Risen', 'Thrice-Risen', 'the Undying'], cultist: ['Ash-Reborn', 'Twice-Reborn', 'Thrice-Reborn', 'the Unending Rite'],
  beast: ['Brood-Avenger', 'Second Brood', 'Third Brood', 'the Endless Brood'], construct: ['Rebuilt', 'Twice-Rebuilt', 'Thrice-Rebuilt', 'the Unbroken Engine'],
  fungal: ['Regrown', 'Second Bloom', 'Third Bloom', 'the Endless Bloom'], drowned: ['Risen from the Deep', 'Twice-Drowned', 'Thrice-Drowned', 'the Tide That Returns'],
  fey: ['Returned at Dusk', 'Twice-Returned at Dusk', 'Thrice-Returned', 'the Ever-Dancing'], demon: ['Re-Summoned', 'Twice-Summoned', 'Thrice-Summoned', 'the Unbanished'],
  barrow: ['Woken Again', 'Twice-Woken', 'Thrice-Woken', 'the Sleepless'], sylvan: ['Regrown', 'Second Spring', 'Third Spring', 'the Evergreen'], bound: ['Re-Bound', 'Twice-Bound', 'Thrice-Bound', 'the Unbreakable'],
  troll: ['Knitted Whole', 'Twice-Knitted', 'Thrice-Knitted', 'the Unkillable'], giant: ['Risen from the Rocks', 'Twice-Risen', 'Thrice-Risen', 'the Mountain'], gloom: ['Out of the Dark', 'Twice-Returned', 'Thrice-Returned', 'the Unseen'],
  crone: ['Hexed Back', 'Twice-Hexed', 'Thrice-Hexed', 'the Undying Crone'], wraith: ['Gathered Again', 'Twice-Gathered', 'Thrice-Gathered', 'the Ever-Lit'], brood: ['Hatched Anew', 'Second Brood', 'Third Brood', 'the Endless Brood'],
  lurker: ['Back from the Deep', 'Twice-Surfaced', 'Thrice-Surfaced', 'the Ever-Hungry'],
  crag: ['Down from the Heights', 'Twice-Returned', 'Thrice-Returned', 'the Mountain\'s Own'], lightless: ['Out of the Long Dark', 'Twice-Returned', 'Thrice-Returned', 'the Unlit'],
  blight: ['Regrown in Rot', 'Second Rot', 'Third Rot', 'the Undying Blight'], rimeborn: ['Risen in the Snow', 'Twice-Risen', 'Thrice-Risen', 'the Endless Winter']};
const RETURN_LINE = {undead: 'Its bones are already knitting back together.', cultist: 'The cult carries its ashes away for the rite.', beast: 'Somewhere in the dark, its brood stirs.',
  construct: 'Its pieces drag themselves back together.', fungal: 'Its spores are already on the air.', drowned: 'The tide takes the body, and the tide gives back.',
  fey: 'It laughs as it fades. The Old Folk do not stay dead.', demon: 'It goes back to the fire it came from, and the fire is never out.',
  barrow: 'It lies down in its alcove again. Barrows do not stay quiet.', sylvan: 'Its seed is already in the ground.', bound: 'Its element slips its chains and goes looking for a new shape.',
  troll: 'Unless it was burned to ash, it will get up again.', giant: 'Its kin carry it back to the hills, and the hills are patient.', gloom: 'Its folk drag it down into the dark to mend.',
  crone: 'Her rooks carry off what is left, cawing.', wraith: 'Its lights scatter, and gather again somewhere cold.', brood: 'Its eggs are already hatching somewhere.', lurker: 'It sinks back into the black water.',
  crag: 'It drags itself up into the rocks to lick its wounds.', lightless: 'Its kin carry it off into the dark without a sound.', blight: 'The rot takes it back into the roots, and the roots grow.', rimeborn: 'It falls apart into snow, and the wind gathers it again.'};
export const namedForm = n => n.deaths ? FORMS[n.spec.fam][Math.min(n.deaths, 4) - 1] : '';
export const namedTitle = n => n.base + (n.deaths ? ', ' + namedForm(n) : n.returns >= 2 ? ', Twice-Returned' : '');
export const namedPower = n => Math.min(2.5, 1 + .15*(n.returns || 0) + .2*(n.deaths || 0));
/* the named monster (or new champion) a contract's champion slot holds */
export function championSpec(g, ros){ if (!ros || !ros.champion) return null; const c = ros.champion;
  if (c.named){ const n = ((g.monsters || {}).named || []).find(q => q.id === c.named); if (!n) return null;
    // each death it comes back in its family's way: the undead in shadow, the cult's own in fire, a beast's brood with a new trick
    const sp = Object.assign({}, n.spec, {affixes: (n.spec.affixes || []).slice()});
    if (n.deaths && n.spec.fam === 'undead') sp.el = 'shadow'; if (n.deaths && n.spec.fam === 'cultist') sp.el = 'fire';
    if (n.deaths >= 2 && sp.affixes.length < 3){ const add = Object.keys(AFFIX).find(a => !sp.affixes.includes(a) && hashSeed(n.id, a, n.deaths) % 3 === 0) || Object.keys(AFFIX).find(a => !sp.affixes.includes(a)); if (add) sp.affixes.push(add); }
    return Object.assign(sp, {rank: 'champion', named: n.id, title: n.title, given: n.given, deaths: n.deaths || 0, power: namedPower(n)}); }
  return Object.assign({}, c, {power: 1}); }
export const champName = c => c.title ? `${c.given} ${c.title}` : `${c.given} the ${monName(c).toLowerCase()}`;

/* the menagerie wing stands and is kept (sim/wings.js wingOn; read here from the state, to keep this file's imports few) */
const menagerieOn = g => { const w = ((((g || {}).realm || {}).tre || {}).wings || {}).menagerie; return !!(w && w.done != null && !w.shut); };
/* the named monsters' clock (iq-m5-173): the guild's contracts, a squad's counting as its share of the renown pool
   (sim/muster.js poolK), so many squads never bring the named back sooner than one did; an older save starts it at its
   contracts (g.beastClock, kept in sim/guild.js settle) */
export const beastClock = g => (g && g.beastClock != null) ? g.beastClock : ((g && g.contracts) || 0);
/* what a named monster's death is worth, against a plain champion's (sim/guild.js championRenown): its first pays in full,
   each one after it a little over half (three quarters in 431, .55 since 432: clerics at the back slay them five times as often, and the same few paid a win's
   worth twice over every week or so); capped like their strength: a monster slain for the tenth time is no greater a deed
   than the fourth (the policing engine's long road: uncapped, it gave 95% of all renown). n as it stands once slain; ahead
   1 for its next death (the Bestiary's page, 433) */
export const AGAIN = .55;
export const namedPay = (n, ahead) => { const d = (n.deaths || 0) + (ahead || 0); return 2*Math.min(4, (n.returns || 0) + d)*(d > 1 ? AGAIN : 1); };
/* ---------------------------------------------------------------- after a contract: the Bestiary and the named */
export function settleMonsters(g, run, feed, trophy){
  const M = fixMonsters(g), BZ = g.bestiary, R = run.result, mon = R.monsters; if (!mon) return;
  for (const k of mon.seen || []){ const e = BZ.seen[k] || (BZ.seen[k] = {n: 0, kills: 0}); e.n++; }
  const was = Object.fromEntries(Object.keys(FAMILIES).map(f => [f, tierOf(BZ.kills[f] || 0)]));
  for (const s of mon.slain || []){ const e = BZ.seen[s.key] || (BZ.seen[s.key] = {n: 1, kills: 0}); e.kills++;
    const roles = BZ.roles[s.fam] || (BZ.roles[s.fam] = []); if (!roles.includes(s.role)) roles.push(s.role);
    if (s.rank === 'champion') BZ.champs[s.fam] = (BZ.champs[s.fam] || 0) + 1;
    if (!mon.kills){ if (s.w == null) BZ.kills[s.fam] = (BZ.kills[s.fam] || 0) + 1;
      else { const wc = BZ.wcarry || (BZ.wcarry = {}), c = (wc[s.fam] || 0) + s.w, add = Math.floor(c + 1e-9); wc[s.fam] = Math.round((c - add)*1000)/1000; if (add) BZ.kills[s.fam] = (BZ.kills[s.fam] || 0) + add; } } }      // (a deeper floor's kill counts its share, the rest carried: sim/run.js shareOf)
  for (const [f, n] of Object.entries(mon.kills || {})) BZ.kills[f] = (BZ.kills[f] || 0) + n;          // a summary only knows the totals
  // the guild's menagerie (Treasury II, H1; sim/wings.js): live beasts studied up close count a tenth more, the odd
  // tenth carried over to the next contract
  if (menagerieOn(g)){ const carry = BZ.carry || (BZ.carry = {}), slain = {}; for (const s of mon.slain || []) if (!mon.kills) slain[s.fam] = (slain[s.fam] || 0) + 1; for (const [f, n] of Object.entries(mon.kills || {})) slain[f] = (slain[f] || 0) + n;
    for (const [f, n] of Object.entries(slain)){ const c = (carry[f] || 0) + n*.1, add = Math.floor(c); carry[f] = Math.round((c - add)*100)/100; if (add) BZ.kills[f] = (BZ.kills[f] || 0) + add; } }
  for (const fam of Object.keys(FAMILIES)){ const t = tierOf(BZ.kills[fam] || 0);
    if (t > was[fam] && !BZ.done[fam]) feed(`The Bestiary: ${BEST_TIERS[t - 1].name} of ${FAMILIES[fam].plural} (${whole(BEST_TIERS[t - 1].kills)} slain). +${Math.round(BEST_TIERS[t - 1].b*100)}% damage and armour against them.`, true);
    if (!BZ.done[fam] && completes(BZ, fam)){ BZ.done[fam] = true; (BZ.doneOn || (BZ.doneOn = {}))[fam] = Math.floor((g.clock || 0)/1800) + 1;      /* the day it was whole, for TOMES AND DEEDS (iq-m5-312; realm.js dayNo, its DAY of 1800 written here to keep this file's imports few) */
      feed(`The Bestiary's chapter on ${FAMILIES[fam].plural} is complete: +${Math.round(BEST_DONE*100)}% damage and armour against them, and +10% gold and loot from them, for good.`, true); } }
  // the last few contracts' combinations, for the director
  M.recent = (M.recent || []).concat(mon.roster || []).slice(-15);
  // the champion: slain, escaped with a title, or back again stronger
  const C = mon.champion; if (!C) return;
  const rr = rng(hashSeed('named', run.seed)), named = C.named ? M.named.find(n => n.id === C.named) : null;
  if (named) named.met = (named.met || named.returns + (named.deaths || 0)) + 1;
  if (C.slain){
    if (named){ const was = `${named.given} ${named.title}`, met = (named.met || named.returns + 1);
      trophy({name: `The head of ${was}`, grade: run.grade || 1, fam: named.spec.fam});
      named.deaths = (named.deaths || 0) + 1; named.slainOn = beastClock(g); named.dueAt = beastClock(g) + 8 + rr.int(0, 7); named.title = namedTitle(named);
      feed(`The guild settles the score: ${was} is slain after ${met} meeting${met > 1 ? 's' : ''}. ${RETURN_LINE[named.spec.fam]}`, true, namedPay(named)); }
    else feed(`${C.name}, a champion, is cut down.`, true, 1);
    return;
  }
  if (named){ named.returns++; named.dueAt = beastClock(g) + 3 + rr.int(0, 5); named.last = beastClock(g); if (C.downed.length) named.downed = (named.downed || []).concat(C.downed).slice(-6);
    named.title = namedTitle(named);
    feed(`${named.given} ${named.title} escapes again, stronger (${Math.round(namedPower(named)*100)}% of its first strength). It will be back.`, false); return; }
  if (C.downed.length && (!run.squadName || run.poolK == null || poolKeeps((run.seed >>> 0) + 31337, run.poolK))){      // (a squad's champion who gets away shares the renown pool, iq-m5-173)
    const hero = C.downed[0], title = rr() < .5 ? 'the Hero-Breaker' : rr() < .5 ? `Bane of ${hero}` : rr.pick(EPITHET);
    const spec = {fam: C.spec.fam, look: C.spec.look, role: C.spec.role, el: C.spec.el, head: C.spec.head, affixes: C.spec.affixes};
    M.named.push({id: M.next++, given: C.spec.given, title, base: title, spec, returns: 0, deaths: 0, dueAt: beastClock(g) + 3 + rr.int(0, 5), downed: C.downed.slice(), first: beastClock(g)});
    feed(`${C.spec.given} downed ${hero} and got away. They call it ${C.spec.given} ${title} now. It will be back.`, false);
  }
}
/* a contract settled by the summary model while away: what the party probably met and beat */
export function summaryMonsters(ros, won, seed, champ, hurt, total){
  if (!ros) return null; const r = rng(hashSeed('summon', seed));
  const slain = ros.list.filter(() => won || r() < .5).map(m => ({key: monKey(m), fam: m.fam, role: m.role, rank: 'normal'}));
  // the floor's kills, shared between the roster's families as the slots were
  const kills = {}; for (const m of ros.list) kills[m.fam] = (kills[m.fam] || 0) + Math.round((total || 0)/ros.list.length);
  const out = {roster: ros.list.map(monKey), seen: ros.list.map(monKey), slain, kills, champion: null};
  if (champ){ const killed = won ? r() < .75 : r() < .2; if (killed) slain.push({key: monKey(champ), fam: champ.fam, role: champ.role, rank: 'champion'});
    out.champion = {named: champ.named || null, name: champName(champ), spec: champ, slain: killed, downed: !killed && hurt && hurt.length && r() < .6 ? [hurt[0]] : []}; }
  return out;
}

/* ---------------------------------------------------------------- the bosses (iq-m5-054, the user's point 24: "the bosses
   in the first dungeons are all gravecallers")
   The monster builder makes each site's master too: its family (the site's own, else what its ground breeds), a body
   from that family's great forms, drawn at its own size (a cave bear, a brood mother, a lich, a cult hierophant), an
   element, a name and title, its own moves and its own servants. It fights on one of the three tuned boss frames (the
   caller that raises servants and casts, the bulwark that charges and braces, the warden that slams, cages and shells
   itself), so the per-grade balance holds (GRADES[].bossF: an at-level party that knows it wins about four in five);
   a frame off its usual grade carries a measured strength factor (FRAME_K). A signature (swift, enduring, savage, brood)
   reshapes it a little without making it stronger. A boss is never a regular monster scaled up: it has a kit.
   The hand-made master stays where the story needs it (the Crypt of Ash, Oswin's Tomb, the Ashgate Approach: the Bone
   Warden); lieutenants are built the same way on their own frames. Seeded by the site, so a site's master is the same
   every visit and the Bestiary can record it. */
export const BOSS_KEEP = new Set(['ash', 'oswin', 'ashgate']);
const FRAME_KIND = {caller: 'gravecaller', bulwark: 'sentinel', warden: 'boss'};
export const KIND_FRAME = {gravecaller: 'caller', sentinel: 'bulwark', boss: 'warden'};
/* the great forms, by family: the look, the sprite layers, its size, the frames it suits */
const GREAT = {
  undead: [{look: 'skel', head: 1, weapon: 'mw_staff', size: 1.75, frames: ['caller', 'warden']}, {look: 'skel', head: 2, weapon: 'mw_maul', size: 1.8, frames: ['bulwark', 'warden']},
    {look: 'ghoul', head: 0, weapon: 'mw_maul', size: 1.85, frames: ['bulwark', 'warden']}],
  cultist: [{look: 'red', head: 1, weapon: 'mw_tome', size: 1.65, frames: ['caller', 'warden']}, {look: 'black', head: 1, weapon: 'mw_maul', size: 1.7, frames: ['bulwark', 'warden']},
    {look: 'red', head: 0, weapon: 'mw_staff', size: 1.65, frames: ['caller', 'warden']}],
  beast: [{look: 'bear', size: 1.9, frames: ['bulwark', 'warden']}, {look: 'boar', size: 1.85, frames: ['bulwark', 'warden']}, {look: 'wolf', size: 1.75, frames: ['bulwark', 'warden']},
    {look: 'centipede', size: 1.95, frames: ['caller', 'warden']}, {look: 'beetle', size: 1.85, frames: ['caller', 'warden']}],
  construct: [{look: 'golem', head: 0, weapon: 'mw_maul', great: 'mg_construct_colossus', gsize: 1.08, size: 1.95, frames: ['bulwark', 'warden']}, {look: 'golem', head: 2, weapon: 'mw_staff', great: 'mg_construct_colossus', gsize: 1.0, size: 1.8, frames: ['caller', 'warden']}, {look: 'cog', size: 1.9, frames: ['bulwark', 'warden']}],
  fungal: [{look: 'myco', head: 2, weapon: 'mw_staff', great: 'mg_fungal_bloom', gsize: 1.0, size: 1.8, frames: ['caller', 'warden']}, {look: 'myco', head: 0, weapon: 'mw_maul', great: 'mg_fungal_bloom', gsize: 1.05, size: 1.85, frames: ['bulwark', 'warden']}, {look: 'slug', size: 1.9, frames: ['caller', 'warden']}],
  drowned: [{look: 'drowned', head: 2, weapon: 'mw_maul', great: 'mg_drowned_captain', gsize: 1.05, size: 1.8, frames: ['bulwark', 'warden']}, {look: 'drowned', head: 0, weapon: 'mw_staff', great: 'mg_drowned_captain', gsize: 1.0, size: 1.75, frames: ['caller', 'warden']}, {look: 'crab', size: 1.95, frames: ['bulwark', 'warden']}],
  fey: [{look: 'fey', head: 0, weapon: 'mw_staff', great: 'mg_fey_lord', gsize: 1.05, size: 1.75, frames: ['caller', 'warden']}, {look: 'stag', size: 1.9, frames: ['bulwark', 'warden']}, {look: 'fey', head: 2, weapon: 'mw_maul', great: 'mg_fey_lord', gsize: 1.0, size: 1.7, frames: ['bulwark', 'warden']}],
  demon: [{look: 'demon', head: 0, weapon: 'mw_maul', great: 'mg_demon_lord', gsize: 1.1, size: 1.9, frames: ['bulwark', 'warden']}, {look: 'demon', head: 2, weapon: 'mw_tome', great: 'mg_demon_lord', gsize: 1.02, size: 1.8, frames: ['caller', 'warden']}, {look: 'hellhound', size: 1.85, frames: ['bulwark', 'warden']}]};
const TITLES = {skel: ['the Barrow-King', 'the Hollow Priest', 'the Bone Lord', 'the Lantern Lich', 'the Pale Abbot', 'the Crowned Dead', 'the Grave-Bishop', 'the Last Sexton', 'the Candle-Eater'],
  ghoul: ['the Glutton', 'the Charnel Brute', 'the Stitched One', 'the Corpse-Hulk', 'the Gravemaw', 'the Bloated Abbot'],
  red: ['the Ember Prophet', 'the Ash Hierophant', 'the Red Invoker', 'the Smoke-Speaker', 'the Cinder Saint', 'the Pyre-Mother'], black: ['the Ashen Executioner', 'the Masked Inquisitor', 'the Cinder Headsman', 'the Black Penitent'],
  bear: ['the Cave Mother', 'the Bonecrusher', 'the Hollow Bear', 'the Old Bear of the Barrows'], boar: ['the Tusked King', 'the Gore-Tusk', 'the Barrow Boar', 'the Bristleback'], wolf: ['the Pack Father', 'the Moon-Eater', 'the Grey Hunger', 'the Howler in the Dark'],
  centipede: ['the Brood Mother', 'the Thousand-Legs', 'the Pit Wyrm', 'the Coiled Queen'], beetle: ['the Carrion Queen', 'the Shell-Mother', 'the Plague Queen', 'the Dung-King'],
  golem: ['the Iron Warden', 'the Last Engine', 'the Rune-Bound', 'the Stone Colossus', 'the Forge-King\'s Hand'], cog: ['the Clockwork Queen', 'the Iron Spider', 'the Grinding Mother'],
  myco: ['the Bloom-Mother', 'the Rot Abbot', 'the Spore King', 'the Grey Cap'], slug: ['the Great Slime', 'the Pale Devourer', 'the Wallow-Queen'],
  drowned: ['the Drowned Captain', 'the Tide King', 'the Brine Abbess', 'the Bell-Ringer of the Deep'], crab: ['the Reef Tyrant', 'the Shell-King', 'the Old Pincer'],
  fey: ['the Thorn Queen', 'the Pale Piper', 'the Moon Prince', 'the Lady of the Hollow'], stag: ['the White Hart', 'the King of the Wood', 'the Antlered Lord'],
  demon: ['the Pit Lord', 'the Ember Tyrant', 'the Ash Duke', 'the Burning Bishop'], hellhound: ['the Hound of the Pit', 'the Cinder Hound', 'the Black Shuck'],
  // iq-m5-081
  wight: ['the Barrow-Thane', 'the Howe-King', 'the Cold Jarl', 'the Sleeper Under the Hill', 'the Rimed Lord', 'the Mound-Warden'], barkling: ['the Elder Bark', 'the Old Oak', 'the Moss-Father', 'the Root-Mother', 'the Heartwood'],
  flamesp: ['the Unbound', 'the Broken Shackle', 'the Three-Fold Storm', 'the Escaped Flame'], frostsp: ['the Unbound', 'the Broken Shackle', 'the Winter Unchained'], stormsp: ['the Unbound', 'the Broken Shackle', 'the Tempest Unchained'],
  troll: ['the Old Troll', 'the Gutter-King', 'the Bridge-Breaker', 'the Mossback', 'the Grey Grandfather'], giant: ['the Giant-Jarl', 'the Stone-Hurler', 'the Hill-Shaker', 'the Frost Chieftain'],
  tusker: ['the Old Tusker', 'the Mountain-Back'], sightless: ['the Pale Seer', 'the Hive-Mother', 'the Blind Matriarch', 'the Listener in the Dark'],
  crone: ['the Rook Mother', 'the Feathered Hag', 'the Gallows-Crone', 'the Mother of Crows'], mother: ['the Lantern Queen', 'the Mother of Lights', 'the Pale Lady', 'the Mist-Queen'],
  // the epic quests' four (E4): their lieutenants' and any master's titles (the great beasts are named in GREAT_BEASTS)
  ram: ['the Old Horn', 'the Crag-King'], drake: ['the Ledge-Wyrm', 'the Grey Drake'], snowcat: ['the White Prowler'], cragwolf: ['the Fell-Hound'],
  pale: ['the Blind Matron', 'the Listener', 'the Pale Mother'], lcrawler: ['the Deep Crawler'], husk: ['the Hollow Elder', 'the Rot-King', 'the Grey Husk'], rotstag: ['the Rotting Hart'],
  rime: ['the Drift-Lord', 'the Shape in the Snow', 'the Cold That Walks'],
  icewraith: ['the Coil of Winter', 'the Rime Serpent'], spider: ['the Brood Queen', 'the Silk-Mother', 'the Weaver in the Dark', 'the Many-Eyed'], lurker: ['the Deep Maw', 'the Lantern-Jaw', 'the Old Gulper', 'the Drowned Hunger']};
const FAM_KIN = {construct: 'undead', fungal: 'beast', drowned: 'undead', fey: 'cultist', demon: 'cultist', barrow: 'undead', sylvan: 'beast', bound: 'cultist', troll: 'beast', giant: 'beast', gloom: 'cultist', crone: 'cultist', wraith: 'undead', brood: 'beast', lurker: 'beast', crag: 'beast', lightless: 'cultist', blight: 'beast', rimeborn: 'undead'};      // (a newer family's move names, where it has none of its own: its kin's)
const BYFAM = (f, o) => o[f] || o[FAM_KIN[f]] || o.undead, BYEL = (e, o) => o[e] || o.physical;
/* the new families' masters (iq-m5-081): their great forms, drawn at their own size (tools/art/bestiary81.py) */
Object.assign(GREAT, {
  barrow: [{look: 'wight', head: 1, weapon: 'mw_maul', great: 'mg_barrow_thane', gsize: 1.05, size: 1.8, frames: ['bulwark', 'warden']}, {look: 'wight', head: 2, weapon: 'mw_staff', great: 'mg_barrow_thane', gsize: 1.0, size: 1.75, frames: ['caller', 'warden']}],
  sylvan: [{look: 'barkling', head: 0, weapon: 'mw_staff', great: 'mg_sylvan_elder', gsize: 1.05, size: 1.85, frames: ['caller', 'warden']}, {look: 'barkling', head: 2, weapon: 'mw_maul', great: 'mg_sylvan_elder', gsize: 1.1, size: 1.9, frames: ['bulwark', 'warden']}],
  bound: [{look: 'flamesp', head: 0, weapon: 'mw_bound_orb', great: 'mg_bound_great', gsize: 1.05, size: 1.8, frames: ['caller', 'warden']}, {look: 'stormsp', head: 0, weapon: 'mw_bound_orb', great: 'mg_bound_great', gsize: 1.08, size: 1.85, frames: ['bulwark', 'warden']}],
  troll: [{look: 'troll', head: 0, weapon: 'mw_maul', great: 'mg_troll_old', gsize: 1.1, size: 1.95, frames: ['bulwark', 'warden']}],
  giant: [{look: 'giant', head: 1, weapon: 'mw_maul', great: 'mg_giant_jarl', gsize: 1.15, size: 2.0, frames: ['bulwark', 'warden']}],
  gloom: [{look: 'sightless', head: 2, weapon: 'mw_staff', great: 'mg_gloom_seer', gsize: 1.0, size: 1.75, frames: ['caller', 'warden']}],
  crone: [{look: 'crone', head: 0, weapon: 'mw_tome', great: 'mg_crone_mother', gsize: 1.02, size: 1.75, frames: ['caller', 'warden']}],
  wraith: [{look: 'mother', head: 1, weapon: 'mw_staff', great: 'mg_wraith_queen', gsize: 1.02, size: 1.75, frames: ['caller', 'warden']}],
  brood: [{look: 'spider', great: 'mgc_brood_queen', gsize: 1.0, size: 1.9, frames: ['caller', 'bulwark', 'warden']}],
  lurker: [{look: 'lurker', great: 'mgc_lurker_maw', gsize: 1.0, size: 1.9, frames: ['bulwark', 'warden']}],
  // the epic quests' four (E4): a lieutenant on an epic's floors is its kind grown big (their masters are the great
  // beasts, greatBeastSpec, drawn at their own size)
  // (iq-m5-330b: each drawn at its own size, never its regular sprite made big: tools/art/great330b.py)
  crag: [{look: 'ram', size: 1.7, frames: ['bulwark', 'warden']}, {look: 'drake', size: 1.75, frames: ['caller', 'warden']}],
  lightless: [{look: 'pale', head: 2, weapon: 'mw_staff', great: 'mg_lightless_matron', gsize: 1.0, size: 1.6, frames: ['caller', 'warden']}, {look: 'pale', head: 0, weapon: 'mw_maul', great: 'mg_lightless_hulk', gsize: 1.05, size: 1.65, frames: ['bulwark', 'warden']}],
  blight: [{look: 'husk', head: 0, weapon: 'mw_maul', great: 'mg_blight_elder', gsize: 1.05, size: 1.55, frames: ['bulwark', 'warden']}, {look: 'husk', head: 1, weapon: 'mw_staff', great: 'mg_blight_rotking', gsize: 1.0, size: 1.5, frames: ['caller', 'warden']}],
  rimeborn: [{look: 'rime', head: 1, weapon: 'mw_rime_shard', great: 'mg_rime_driftlord', gsize: 1.08, size: 1.6, frames: ['caller', 'bulwark', 'warden']}]});
/* the beasts' and crawlers' masters drawn at their own size (iq-m5-081; iq-m5-080 left them their regular sprite drawn
   big): the great form and the size it is drawn at (a great beast is 1.72 times its kind's shapes, a crawler 1.9) */
export const GREAT_BEAST = {boar: 'mgq_beast_boar', bear: 'mgq_beast_bear', wolf: 'mgq_beast_wolf', hellhound: 'mgq_demon_hound', stag: 'mgq_fey_stag',
  centipede: 'mgc_beast_centipede', beetle: 'mgc_beast_beetle', cog: 'mgc_construct_cog', slug: 'mgc_fungal_slug', crab: 'mgc_drowned_crab',
  ram: 'mgq_crag_oldhorn', drake: 'mgq_crag_ledgewyrm'};      /* (the crag's two, iq-m5-330b) */
/* every master form and the layers it is drawn with (the policing's "every master form drawn" reads it, iq-m5-330b) */
export function masterForms(){ const out = []; for (const [fam, L] of Object.entries(GREAT)) for (const b of L){ if (L.some(q => q.master) && !b.master) continue;      /* (a family with a master's own form: its other forms are its lieutenants', M6.8) */
  const gb = !b.great && GREAT_BEAST[b.look], b0 = B[b.look] || {};
  out.push({fam, look: b.look, layers: b.great ? [b.great] : gb ? [gb] : LOOK_LAYERS[b.look] || bodyOf(b0, b.head, b.weapon)}); } return out; }
const greatK = n => /^mgq_/.test(n) ? 1.72 : /^mgc_/.test(n) ? 1.9 : 1;
/* the new families' own words for their masters' moves (else their kin's), and their lieutenants' */
const FAM_WORDS = {
  barrow: {adds: 'Wake the Barrow', feast: 'Drink the Cold', hands: 'Grave-Cold Hands', sweep: 'Barrow-Axe Sweep', charge: 'Howe-Charge', bulwark: 'Shield of the Mound', slam: 'The Word That Staggers', prison: 'Rime Chains', ward: 'Grave Frost', shell: 'Barrow Ward', ltmend: 'Draw the Cold In', ltcall: 'Wake a Sleeper', lash: 'Cold Breath', ltburst: 'Grave-Cold Burst'},
  sylvan: {adds: 'Call the Wild', feast: 'Take Back the Green', hands: 'Grasping Roots', sweep: 'Branch Sweep', charge: 'Uprooted Rush', bulwark: 'Bark Skin', slam: 'Root Burst', prison: 'Bramble Cage', ward: 'Heartwood', shell: 'Ring of Thorns', ltmend: 'Sap Mending', ltcall: 'Call a Wolf', lash: 'Lashing Vine', ltburst: 'Thorn Burst'},
  bound: {adds: 'Call the Sparks', feast: 'Feed the Element', hands: 'Elemental Circle', sweep: 'Elemental Sweep', charge: 'Elemental Surge', bulwark: 'Iron Bindings', slam: 'Shackle Smash', prison: 'Elemental Prison', ward: 'Bound Ward', shell: 'Eye of the Storm', ltmend: 'Draw the Element', ltcall: 'Kindle a Spark', lash: 'Elemental Lash', ltburst: 'Shackle Burst'},
  troll: {adds: 'Call the Brood', feast: 'Gnaw and Mend', hands: 'Rock Fall', sweep: 'Club Sweep', charge: 'Troll Rush', bulwark: 'Thick Hide', slam: 'Troll Stomp', prison: 'Pinned Under', ward: 'Knitting Flesh', shell: 'Hunker Down', ltmend: 'Slow Knitting', ltcall: 'Call a Whelp', lash: 'Backhand', ltburst: 'Heavy Stamp'},
  giant: {adds: 'Call the Herd', feast: 'Giant\'s Meal', hands: 'Rockslide', sweep: 'Club Sweep', charge: 'Earth-Shaking Charge', bulwark: 'Stone Skin', slam: 'Ground Slam', prison: 'Buried in Rock', ward: 'Mountain\'s Patience', shell: 'Boulder Wall', ltmend: 'Packed Snow', ltcall: 'Call a Tusker', lash: 'Thrown Rock', ltburst: 'Earth Shudder'},
  gloom: {adds: 'Wake the Hive', feast: 'Feed the Brood', hands: 'Burrowing Hive', sweep: 'Blind Sweep', charge: 'Scuttling Rush', bulwark: 'Chitin Wall', slam: 'Venom Burst', prison: 'Cocooned', ward: 'Listen in the Dark', shell: 'Chitin Shell', ltmend: 'Glow-Moss Poultice', ltcall: 'Call a Chitterer', lash: 'Venom Spit', ltburst: 'Spore-Sac Burst'},
  crone: {adds: 'Call the Flock', feast: 'Blood for the Hex', hands: 'Circle of Crows', sweep: 'Talon Sweep', charge: 'Swooping Rush', bulwark: 'Wings Wrapped', slam: 'Hex of Ruin', prison: 'Feathered Snare', ward: 'Charm of Bones', shell: 'Storm of Wings', ltmend: 'Brewed Draught', ltcall: 'Call the Rooks', lash: 'Raking Talons', ltburst: 'Hex Burst'},
  wraith: {adds: 'Let the Wisps Fly', feast: 'Take Back a Wisp', hands: 'Grasping Mist', sweep: 'Mist Sweep', charge: 'Coiling Rush', bulwark: 'Mist Form', slam: 'Cold Light', prison: 'Rime Coil', ward: 'Veil of Mist', shell: 'Ring of Lights', ltmend: 'Gather the Mist', ltcall: 'Loose a Wisp', lash: 'Chilling Touch', ltburst: 'Burst of Cold Light'},
  brood: {adds: 'Hatch the Young', feast: 'Feed on the Young', hands: 'Webs Underfoot', sweep: 'Leg Sweep', charge: 'Pounce', bulwark: 'Silk Shield', slam: 'Venom Bite', prison: 'Web Cocoon', ward: 'Silk Wrapping', shell: 'Web Fortress', ltmend: 'Silk Mending', ltcall: 'Hatch a Spider', lash: 'Web Spit', ltburst: 'Egg-Sac Burst'},
  crag: {adds: 'Call the Pack', feast: 'Gnaw the Kill', hands: 'Rockslide', sweep: 'Horn Sweep', charge: 'Ledge Charge', bulwark: 'Thick Fleece', slam: 'Butting Rush', prison: 'Pinned in the Drift', ward: 'Winter Coat', shell: 'Den in the Rocks', ltmend: 'Lick its Wounds', ltcall: 'Call a Wolf', lash: 'Leaping Strike', ltburst: 'Falling Scree'},
  lightless: {adds: 'Wake the Hunters', feast: 'Feed in the Dark', hands: 'Grasping Dark', sweep: 'Blind Sweep', charge: 'Rush at the Sound', bulwark: 'Pale Hide', slam: 'Stone-Breaker', prison: 'Dragged into the Dark', ward: 'Darkness Drawn In', shell: 'Coiled in the Dark', ltmend: 'Lap the Wound', ltcall: 'Call a Crawler', lash: 'Lunge from the Dark', ltburst: 'Rock Shower'},
  blight: {adds: 'Wake the Husks', feast: 'Drink the Rot', hands: 'Rotting Roots', sweep: 'Bough Sweep', charge: 'Rotting Rush', bulwark: 'Bark of Rot', slam: 'Root Upheaval', prison: 'Briar Cage', ward: 'Rot Ward', shell: 'Thicket of Thorns', ltmend: 'Sap of Rot', ltcall: 'Call a Briar Hound', lash: 'Briar Lash', ltburst: 'Spore Bloom'},
  rimeborn: {adds: 'Raise the Drifts', feast: 'Take Back the Snow', hands: 'Grasping Drifts', sweep: 'Gale Sweep', charge: 'Blizzard Rush', bulwark: 'Packed Ice', slam: 'Avalanche Fist', prison: 'Frozen Fast', ward: 'Veil of Snow', shell: 'Whiteout', ltmend: 'Pack the Snow', ltcall: 'Raise a Flurry', lash: 'Ice Gale', ltburst: 'Rime Burst'},
  lurker: {adds: 'Call the Shoal', feast: 'Swallow the Small', hands: 'Undertow', sweep: 'Tail Sweep', charge: 'Lunging Bite', bulwark: 'Scaled Hide', slam: 'Gulping Lunge', prison: 'Dragged Under', ward: 'Slime Coat', shell: 'Murky Water', ltmend: 'Slime Mend', ltcall: 'Call the Fry', lash: 'Quick Snap', ltburst: 'Black Water Burst'}};
/* a master's signature move of its own (iq-m5-081, the user: "and their skills"): the new families' masters and the
   beasts' and crawlers' carry one, played on its own timer on top of their frame (sim/run.js ltSigStep, as a lieutenant's
   move but a master's), each a little frailer for it (MASTER_HP) so the frame's tuning (GRADES[].bossF) holds. Keyed by
   family, else by look */
export const MASTER_MOVES = {barrow: {key: 'lash', name: 'Frost Breath'}, sylvan: {key: 'mend', name: 'Rising Sap'}, bound: {key: 'burst', name: 'Elemental Surge'},
  troll: {key: 'mend', name: 'Regrowth'}, giant: {key: 'burst', name: 'Hurled Boulder'}, gloom: {key: 'lash', name: 'Venom Spray'}, crone: {key: 'burst', name: 'Hex of Ruin'},
  wraith: {key: 'call', name: 'Let the Wisps Fly'}, brood: {key: 'call', name: 'Hatch the Young'}, lurker: {key: 'lash', name: 'Snapping Lunge'},
  crag: {key: 'lash', name: 'Leap from the Heights'}, lightless: {key: 'call', name: 'Call the Blind Ones'}, blight: {key: 'burst', name: 'Rot Bloom'}, rimeborn: {key: 'burst', name: 'Breath of Winter'},
  boar: {key: 'lash', name: 'Gore Rush'}, bear: {key: 'burst', name: 'Mauling Roar'}, wolf: {key: 'call', name: 'Call the Pack'}, hellhound: {key: 'lash', name: 'Fire Breath'}, stag: {key: 'mend', name: 'Moonlit Mending'},
  undead: {key: 'burst', name: 'Bone Storm'}, cultist: {key: 'lash', name: 'Ritual Flame'}, construct: {key: 'lash', name: 'Steam Lance'}, fungal: {key: 'burst', name: 'Choking Bloom'}, demon: {key: 'lash', name: 'Hellfire Lash'},      // the first five (skills rework, 15 Dec)
  centipede: {key: 'lash', name: 'Venom Lash'}, beetle: {key: 'burst', name: 'Shell Burst'}, cog: {key: 'lash', name: 'Spark Arc'}, slug: {key: 'burst', name: 'Acid Pool'}, crab: {key: 'mend', name: 'Shed the Shell'}};
export const MASTER_HP = 1;
const masterMove = (fam, look, el, frame) => { const M0 = MASTER_MOVES[fam] || MASTER_MOVES[look]; if (!M0) return null; const key = M0.key === 'call' && frame === 'caller' ? 'burst' : M0.key; return {key, name: key === M0.key ? M0.name : (FAM_WORDS[fam] || {}).slam || M0.name, el, master: true}; };      // (a caller already raises servants: a burst instead)
const CRAWLS = new Set(['centipede', 'beetle']);
/* what each of its moves is called, by the move keys of its frame (sim/away.js MOVES, run.js bossAct; FRAME_MOVES is the
   order the boss sheet lists them in) */
export const FRAME_MOVES = {caller: ['adds', 'bolt', 'feast', 'hands'], bulwark: ['sweep', 'charge', 'brand', 'bulwark', 'stomp'], warden: ['slam', 'prison', 'ward', 'rot', 'shell']};
function moveNames(frame, fam, look, el){ const W = FAM_WORDS[fam], o = moveNames0(frame, fam, look, el); if (W) for (const k of FRAME_MOVES[frame]) if (W[k]) o[k] = W[k]; return o; }
function moveNames0(frame, fam, look, el){
  if (frame === 'caller') return {adds: BYFAM(fam, {undead: 'Call the Dead', cultist: 'Call the Faithful', beast: 'Call the Brood', construct: 'Wake the Engines', fungal: 'Spread the Spores', drowned: 'Call the Drowned', fey: 'Call the Dance', demon: 'Open the Pit'}),
    bolt: BYEL(el, {physical: fam === 'beast' ? 'Bone Spit' : fam === 'cultist' ? 'Dark Word' : 'Death Bolt', shadow: 'Shadow Bolt', frost: 'Frost Lance', fire: 'Hellfire', poison: 'Bile Spit'}),
    feast: BYFAM(fam, {undead: 'Feast', cultist: 'Blood Offering', beast: 'Devour the Young', construct: 'Salvage', fungal: 'Rot and Regrow', drowned: 'Drink the Tide', fey: 'Steal the Years', demon: 'Feed the Fire'}),
    hands: BYFAM(fam, {undead: 'Grasping Dead', cultist: 'Ash Sigils', beast: 'Burrowing Young', construct: 'Grinding Gears', fungal: 'Grasping Mycelium', drowned: 'Undertow', fey: 'Fairy Ring', demon: 'Hellfire Circle'})};
  if (frame === 'bulwark') return {sweep: ({bear: 'Paw Sweep', boar: 'Tusk Sweep', wolf: 'Tail Lash', ghoul: 'Cleaver Sweep'})[look] || (fam === 'cultist' ? 'Ash Sweep' : 'Bone Sweep'),
    charge: ({bear: 'Maul Rush', boar: 'Gore Charge', wolf: 'Pounce', ghoul: 'Lurching Charge'})[look] || (fam === 'cultist' ? 'Ash Charge' : 'Bone Charge'),
    brand: BYEL(el, {physical: "Hunter's Mark", fire: 'Ember Brand', frost: 'Frost Mark', poison: 'Venom Mark', shadow: 'Shadow Mark'}),
    bulwark: ({bear: 'Hackles Up', boar: 'Bristling Hide', wolf: 'Snarl and Brace', ghoul: 'Bone Spurs'})[look] || 'Bulwark',
    stomp: BYEL(el, {physical: 'Quake', fire: 'Ember Stomp', frost: 'Frost Stomp', poison: 'Spore Stomp', shadow: 'Dark Quake'})};
  return {slam: ({bear: 'Earthshaker', boar: 'Gore Quake', wolf: 'Howling Leap', centipede: 'Coil Crush', beetle: 'Shell Crash', ghoul: 'Gut Slam', black: "Headsman's Blow", red: 'Pillar of Ash',
      golem: 'Piston Fist', cog: 'Grinding Charge', myco: 'Spore Slam', slug: 'Crushing Wallow', drowned: 'Anchor Drop', crab: 'Claw Crush', fey: 'Thorn Burst', stag: 'Antler Charge', demon: 'Brimstone Slam', hellhound: 'Pounce of the Pit'})[look] || 'Grave Slam',
    prison: fam === 'beast' ? (CRAWLS.has(look) ? 'Web Cocoon' : 'Pinned Down') : fam === 'cultist' ? 'Ash Shackles' : ({construct: 'Iron Cage', fungal: 'Spore Cocoon', drowned: 'Net of Weed', fey: 'Thorn Bower', demon: 'Chains of the Pit'})[fam] || 'Bone Prison',
    ward: BYFAM(fam, {undead: 'Ashen Ward', cultist: 'Rite of Ash', beast: 'Hardened Hide', construct: 'Plated Shell', fungal: 'Thick Cap', drowned: 'Barnacle Hide', fey: 'Glamour', demon: 'Infernal Ward'}),
    rot: BYEL(el, {physical: BYFAM(fam, {undead: 'Grave Rot', cultist: 'Ash Rot', beast: 'Festering Bite'}), fire: 'Smoulder', frost: 'Frostbite', poison: 'Venom', shadow: 'Shadow Rot'}),
    shell: BYFAM(fam, {undead: 'Bone shell', cultist: 'Circle of Ash', beast: 'Den Guard', construct: 'Lock Down', fungal: 'Puffball Shield', drowned: 'Shell of Coral', fey: 'Ring of Mushrooms', demon: 'Wall of Fire'})};
}
/* its servants: monsters of its own family, built for the slot the hand-made boss's skeletons filled */
const ADD_ROLE = {front: ['brute', 'skirmisher'], ranged: ['archer', 'caster'], elite: ['brute', 'skirmisher']};
export function bossAdd(spec, slot, r){ const fam = spec.fam, roles = ADD_ROLE[slot].filter(q => ROLEBODY[fam][q] && ROLEBODY[fam][q].length), role = r.pick(roles.length ? roles : ['brute']);
  return {fam, look: r.pick(ROLEBODY[fam][role]), role, el: spec.el, head: r.int(0, FOURS(fam))}; }
/* signatures: a little reshaping, never a stronger boss (cd: its moves come round faster; mech: the share of health its
   moves take; hp, dmg: its health and plain blows; adds: one more servant each call, each a fifth weaker) */
export const SIGS = {swift: {name: 'Swift', cd: 1.08, mech: .9, line: 'Its moves come round faster, and land a little lighter.'},
  enduring: {name: 'Enduring', hp: 1.1, dmg: .9, line: 'It takes longer to bring down, and hits a little lighter.'},
  savage: {name: 'Savage', hp: .94, mech: 1.05, line: 'Its moves bite harder, but it falls sooner.'},
  brood: {name: 'Brood', adds: 1, addHp: .8, line: 'It raises one more servant each time, each a little weaker.'}};
/* a frame off its usual grade fights at a measured strength (tools/gradetest.mjs with MON=1); 1 everywhere else */
export const FRAME_K = {'caller:2': 1.06, 'bulwark:1': 1, 'bulwark:3': 1};
/* the lieutenants' signature moves (iq-m5-056, round 8: "Give them signature moves too"): each lieutenant carries one
   move of its own, a lesser cousin of its master's signature (swift: a lash, enduring: it mends, savage: a burst, brood:
   it calls one servant), named by its family and element, seeded by the site and the floor. Played on its own timer
   (run.js ltSigStep), weaker and slower than any of its frame's moves, so a floor's lieutenant stays well below the
   master. pct: the share of a hero's health it takes (before the save); heal: of its own; cd: seconds between; first:
   seconds before the first */
export const LT_MOVES = {lash: {kin: 'swift', pct: .18, cd: 16, first: 8, line: 'A quick strike along a line at a hero behind the front. Step out of the line and it misses.'},
  burst: {kin: 'savage', pct: .15, r: 1.3, cd: 18, first: 10, line: 'A patch of ground bursts where heroes stand close together. Spread out and it catches fewer.'},
  mend: {kin: 'enduring', heal: .05, cd: 20, first: 12, line: 'It stops to mend its wounds. A knight\'s bash or a ranger\'s pinning shot cuts it short.'},
  call: {kin: 'brood', n: 1, cd: 18, first: 9, line: 'It calls one servant of its own kind to its side.'}};
const LT_KIN = {swift: 'lash', enduring: 'mend', savage: 'burst', brood: 'call'};
/* a lieutenant carrying its move is a little frailer, so its floor fights as hard as before (MON=1 tools/gradetest.mjs) */
export const LT_HP = .85;
function ltMoveName(key, fam, look, el){
  const W = FAM_WORDS[fam]; if (W && key === 'burst' && el === 'poison') return 'Venom Spatter'; if (W && (key !== 'burst' || el === 'physical')) return W[key === 'lash' ? 'lash' : key === 'mend' ? 'ltmend' : key === 'burst' ? 'ltburst' : 'ltcall'];      // (a physical burst in the family's own words: a giant's Ground Slam, never a Spore Burst)      // (iq-m5-081: the new families' own)
  if (key === 'lash') return ({bear: 'Raking Claws', boar: 'Tusk Rip', wolf: 'Snapping Lunge', centipede: 'Mandible Lash', beetle: 'Horn Thrust', ghoul: 'Hook Lash', black: 'Chain Lash', red: 'Ember Whip'})[look] || BYFAM(fam, {undead: 'Bone Whip', cultist: 'Chain Lash', beast: 'Raking Claws'});
  if (key === 'burst') return BYEL(el, {physical: BYFAM(fam, {undead: 'Grave Burst', cultist: 'Ash Burst', beast: 'Spore Burst'}), fire: 'Ember Burst', frost: 'Frost Burst', poison: fam === 'beast' ? 'Venom Spray' : 'Bile Burst', shadow: 'Shadow Burst'});
  if (key === 'mend') return BYFAM(fam, {undead: 'Drink the Dark', cultist: 'Blood Rite', beast: 'Lick its Wounds'});
  return BYFAM(fam, {undead: 'Raise a Guard', cultist: 'Call an Acolyte', beast: 'Call the Pack'});
}
/* a lieutenant's move: the master's kin about three times in five, else its own; a caller already raises servants, so
   it never takes the call (a burst instead) */
function ltMove(site, floor, frame, fam, look, el){
  const r = rng(hashSeed('ltsig', site.id, floor || 0)), M = BOSS_KEEP.has(site.id) ? null : bossSpec(site), kin = M && M.sig ? LT_KIN[M.sig] : null;
  let key = kin && r() < .6 ? kin : r.pick(Object.keys(LT_MOVES)); if (key === 'call' && frame === 'caller') key = 'burst';
  return {key, name: ltMoveName(key, fam, look, el), el, kin: !!kin && key === kin};
}
const usualFrame = grade => grade <= 1 ? 'caller' : grade === 2 ? 'bulwark' : 'warden';
const LOOK_LAYERS = {bear: ['mq_beast_bear']};
/* a site's boss (lt: a floor's lieutenant, on the frame it would have had, 'gravecaller' or 'sentinel'; floor: which);
   null where the hand-made master is kept */
export function bossSpec(site, lt, floor){
  if (!site || (!lt && BOSS_KEEP.has(site.id))) return null;
  const r = rng(hashSeed('boss', site.id, lt ? 'lt' + (floor || 0) : 'final'));
  const SS = SITE_SET[site.id] && !SITE_SET[site.id].look ? SETTINGS[SITE_SET[site.id].set] : null;      // (a new site's setting breeds its master, iq-m5-067; an older site in a setting's look keeps its master and its lieutenants, iq-m5-067d: lieutenants of the newer families there made Hollowmere and Emberdeep markedly harder, measured)
  const fam0 = site.family && FAMILIES[site.family] ? site.family : SS ? r.weighted(SS.fams.map((f, i) => [f, SS.famW[i] || 1]).filter(([f]) => famGrade(f) <= Math.max(1, site.grade || 1))) : r.weighted(({farm: [['undead', 3], ['beast', 2], ['cultist', 1]], wood: [['beast', 3], ['undead', 2], ['cultist', 1]], marsh: [['undead', 3], ['beast', 2], ['cultist', 1]],
    hills: [['undead', 3], ['beast', 2], ['cultist', 1]], ash: [['cultist', 3], ['undead', 2], ['beast', 1]], peaks: [['undead', 2], ['beast', 2], ['cultist', 1]]})[site.terrain] || [['undead', 1]]);
  const fam = !site.family && SITE_SET[site.id] && SITE_SET[site.id].master && famGrade(SITE_SET[site.id].master) <= (site.grade || 1) ? SITE_SET[site.id].master : fam0;      // (a site kept for a new family's master, iq-m5-081, so every family has a master somewhere)
  const want = lt ? KIND_FRAME[lt] : null, grade = Math.max(1, Math.min(8, site.grade || 1));
  // the frame: a lieutenant keeps its own; a master takes its grade's usual frame, or (Grades I and II) the one its body suits
  let forms = GREAT[fam].filter(b => (!want || b.frames.includes(want)) && !(lt && b.master)); if (!forms.length) forms = GREAT[fam].filter(b => !(lt && b.master)); if (!forms.length) forms = GREAT[fam]; if (!lt && GREAT[fam].some(b => b.master)) forms = GREAT[fam].filter(b => b.master);      /* (a family's own master form never a lieutenant, and a master always its own, M6.8) */
  const body = (site.form && forms.find(b => b.look === site.form)) || r.pick(forms), u = usualFrame(grade);
  // (Grade III: a brute may stand on the bulwark frame, measured even with the warden there; the caller is not, it is far
  // harder under the Deathmark, so it never takes a Grade III master; from Grade IV the warden alone)
  const frame = want || (grade >= 4 ? 'warden' : grade === 3 ? (body.frames.includes('bulwark') && r() < .5 ? 'bulwark' : 'warden') : body.frames.includes(u) ? u : body.frames.find(f => f !== 'warden') || u);
  const el0 = r.weighted(FAMILIES[fam].elements), el = (B[body.look] || {}).el || el0, sig0 = r.pick(Object.keys(SIGS).filter(s => s !== 'brood' || frame === 'warden')), sig = lt ? null : sig0;      // (a lieutenant is lesser kin: no passive signature, measured, one made a Grade III dungeon far harder; it carries a move of its own instead, LT_MOVES)      // (a caller's brood would feed it more often)
  const s1 = r.pick(SYL1), s2 = r.pick(SYL2.filter(q => !s1.toLowerCase().endsWith(q.slice(0, 2)) && q !== s1.toLowerCase())), given = (!lt && SITE_SET[site.id] && SITE_SET[site.id].given) || s1 + s2, title = (!lt && SITE_SET[site.id] && SITE_SET[site.id].title) || r.pick(TITLES[body.look]), moves = moveNames(frame, fam, body.look, el), b0 = B[body.look];
  const gb = !body.great && GREAT_BEAST[body.look], layers = body.great ? [body.great] : gb ? [gb] : LOOK_LAYERS[body.look] || bodyOf(b0, body.head, body.weapon);      // (the newer families' masters in a great form of their own, drawn at its own size: gsize, iq-m5-067d)
  const big = SS && SS.bossBig && !lt ? SS.bossBig : 1;      // (a giant's barrow's master stands a head taller still; its size is only how it is drawn)
  return {site: site.id, lt: !!lt, kind: FRAME_KIND[frame], frame, fam, look: body.look, layers, size: Math.round((body.great ? body.gsize : gb ? body.size/greatK(gb) : body.size)*(lt ? .82 : 1)*big*100)/100, el,
    tint: el === 'physical' ? null : ELEMENT[el].tint, glow: ELEMENT[el].glow || null, given, title, name: `${given} ${title}`, moves, sig, k: (lt ? 1 : (FRAME_K[frame + ':' + grade] || 1))*(lt || !mythicReach(site) || !SIG_OF_FAM[fam] || (!site.deep && rng(hashSeed('mythicmaster', site.id))() >= LAD.sigMaster) ? 1 : MYTHIC_K),
    move: lt ? ltMove(site, floor, frame, fam, body.look, el) : masterMove(fam, body.look, el, frame), body: body.body && !lt ? body.body : null, ...mythicMaster(site, lt, fam, given)};      /* (body: the room a northern master's body takes, sim/bodies.js BIG, M6.8) */
}
/* a mythic master (iq-m5-077): from Grade VI, a master of a family with a signature form (the Burning Lord of the demons,
   the Rime Sovereign of the dead, the Thunder Colossus of the constructs) takes it about seven times in ten, drawn by hand
   at its great size (view/mythicart.js) with its aura in the fight (sim/delve.js); an under-vault's master always does.
   Its own stream, so no other site's master changes; on the same frame, a little frailer for its aura (k) */
export const MYTHIC_K = .95;
/* where a master may take its mythic form: from Grade VI, an under-vault, and (M6.5, the user, 14 Nov: "let's make mythics
   appear in grand dungeons or earlier", answer A) a grand dungeon's master from Grade V */
export const mythicReach = site => !!site && (site.grade >= 6 || !!site.deep || (site.grade >= 5 && isGreat(site)));
function mythicMaster(site, lt, fam, given){
  if (lt || !mythicReach(site)) return {}; const key = SIG_OF_FAM[fam]; if (!key) return {};
  if (!site.deep && rng(hashSeed('mythicmaster', site.id))() >= LAD.sigMaster) return {};
  const S = SIGNATURES[key]; return {mythic: key, art: key, aura: S.aura, title: S.title, name: `${given} ${S.title}`, size: Math.round(S.size*(SITE_SET[site.id] && !SITE_SET[site.id].look && SETTINGS[SITE_SET[site.id].set].bossBig || 1)*100)/100, tint: null, glow: AURAS[S.aura].col};
}
/* a contract's bosses: the master and each floor's lieutenant (null for a hand-made one) */
export function siteBosses(site, lts){ return {final: bossSpec(site), lts: (lts || []).map((k, i) => bossSpec(site, k, i))}; }
/* the master's name as the map, the site sheet and the trophies say it ("the Bone Warden" where it is kept) */
export const HANDMADE = {gravecaller: 'the Gravecaller', sentinel: 'the Ashen Sentinel', boss: 'the Bone Warden'};
export function bossNameOf(site, finalKind){ const b = bossSpec(site); return b ? b.name : HANDMADE[finalKind] || 'its master'; }
/* the Bestiary's record of the masters the guild has put down: by site, its name, family and how many times */
export function recordBoss(g, spec, day){ if (!spec) return null; fixMonsters(g); const BZ = g.bestiary, M0 = BZ.bosses || (BZ.bosses = {});
  const e = M0[spec.site] || (M0[spec.site] = {name: spec.name, fam: spec.fam, look: spec.look, frame: spec.frame, first: day, kills: 0}); e.kills++; e.last = day; e.name = spec.name; return e; }

/* ---------------------------------------------------------------- the great beasts (the epic quests, E4)
   Four masters of the epics' countries, each built by the monster builder at its own size with its own moves (never a
   regular monster scaled up): the storm roc of the High Fells, the Gnawer of Karrowdeep (the stone-eating wyrm, the
   pilot's master, the grandest of the four), the Grey Heart of the Deepweald and the Hollow Wind of the snowfields. Each
   fights on the warden frame (so the per-grade tuning, GRADES[].bossF, holds), carries its family's master move on its
   own timer (LT_MOVES, as the newer families' masters) and plays its own moves on top (sim/epicfoes.js greatStep: the
   roc's dive and its gust, the Gnawer's tunnelling, the roof brought down and its jaws, the Grey Heart's rot and briars,
   the Hollow Wind's whiteout and gale), each a little frailer for them (k), so it costs about what a master of its grade
   costs. Drawn by hand at its own size (tools/art/epic190.py). The same every time it is met. */
export const GREAT_BEASTS = {
  stormroc:   {name: 'The Storm Roc', family: 'crag', look: 'drake', layers: ['mg_crag_stormroc'], size: 1.25, el: 'physical', k: .9,
    move: {key: 'lash', name: 'Talons from the Sky'},
    own: [{key: 'dive', name: 'Storm Dive', cd: 15, first: 7}, {key: 'gust', name: 'Wing Gust', cd: 19, first: 12}],
    what: 'A grey eagle of the high crags big enough to carry off a ram, its wings full of the storm it rides on.',
    words: 'It dives on whoever stands furthest from the others and beats a gale that throws the heroes into the drifts. Stand together, and bring arrows.'},
  gnawer:     {name: 'The Gnawer', family: 'lightless', look: 'lcrawler', layers: ['mgc_lightless_gnawer'], size: 1.3, el: 'physical', k: .86,
    move: {key: 'call', name: 'Wake the Blind Ones'},
    own: [{key: 'tunnel', name: 'Through the Stone', cd: 17, first: 9}, {key: 'cavein', name: 'Bring Down the Roof', cd: 21, first: 14}, {key: 'gnash', name: 'Stone-Grinding Jaws', cd: 12, first: 5}],
    what: 'The stone-eating wyrm of Karrowdeep, blind and older than the Mattock Kings\' halls, that drove them out of their own deeps.',
    words: 'It tunnels through the rock and bursts up where the heroes stand closest, brings the roof down on them, and grinds a hero in its jaws. Spread out when the floor shakes; bright light near it makes it falter.'},
  greyheart:  {name: 'The Grey Heart', family: 'blight', look: 'husk', layers: ['mg_blight_greyheart'], size: 1.2, el: 'poison', k: .9,
    move: {key: 'mend', name: 'Draw on the Rot'},
    own: [{key: 'bloom', name: 'The Rot Spreads', cd: 13, first: 6}, {key: 'thorns', name: 'Grasping Briars', cd: 20, first: 11}],
    what: 'The rotten heart of the Deepweald: an old, old tree gone grey and hollow, the blight pouring out of it.',
    words: 'Rot spreads under the heroes in rings, and briars burst up round one of them. Fire and blessings hurt it most, and cut its mending short.'},
  hollowwind: {name: 'The Hollow Wind', family: 'rimeborn', look: 'rime', layers: ['mg_rime_hollowwind'], size: 1.2, el: 'frost', k: .9,
    move: {key: 'burst', name: 'Breath of Winter'},
    own: [{key: 'whiteout', name: 'The Whiteout', cd: 18, first: 9}, {key: 'gale', name: 'Ice Gale', cd: 14, first: 6}],
    what: 'A storm of snow and wind with something inside it, that walks the snowfields in winter and leaves the drifts full of the frozen.',
    words: 'It vanishes into a whiteout and leaves rime on every hero, and drives an ice gale down a line. The Paladin\'s aura and a mage\'s fire lift the rime.'}};
/* a great beast as a boss spec (the shape of bossSpec(...) and siteBosses(...).final): newRun({finalBoss: spec.kind,
   bosses: {final: spec, lts: []}, ...}) puts it at the bottom of the last floor. level: the contract's level (kept on the
   spec; the fight's own scale comes from the run's level) */
export function greatBeastSpec(id, level){
  const G = GREAT_BEASTS[id]; if (!G) return null; const frame = 'warden', el = G.el;
  return {site: 'great:' + id, great: id, lt: false, kind: FRAME_KIND[frame], frame, fam: G.family, look: G.look, layers: G.layers.slice(), size: G.size, el,
    tint: null, glow: el === 'physical' ? null : ELEMENT[el].glow || null, given: '', title: G.name, name: G.name, moves: moveNames(frame, G.family, G.look, el), sig: null, k: G.k,
    move: Object.assign({el, master: true}, G.move), own: G.own.map(o => Object.assign({}, o)), level: level || null};
}
/* an epic's roster: two of the families given (the first the commonest), three front-line monsters and two ranged, a
   champion from Grade II in about one roster in four; the shape of contractOpts(...).monsters ({list, champ}) */
export function epicRoster(fams, grade, seed){
  const r = rng(hashSeed('epicroster', seed >>> 0)), F0 = (fams || []).filter(f => FAMILIES[f]); if (!F0.length) return {list: [], champ: null};
  const main = r() < .7 ? F0[0] : r.pick(F0), rest = F0.filter(f => f !== main), second = rest.length ? r.pick(rest) : main, list = [];
  for (const [fam, role] of [[main, r.pick(FRONT)], [main, r.pick(FRONT)], [second, r.pick(FRONT)], [main, r.pick(RANGED)], [second, r.pick(RANGED)]]) list.push(buildOne(r, fam, role, null, list.map(monKey)));
  let champ = null;
  if ((grade || 1) >= 2 && r() < .25){ const fam = r.pick([main, second]), m = buildOne(r, fam, r.pick(ROLES), null, []);
    champ = Object.assign(m, {rank: 'champion', affixes: r.shuffle(Object.keys(AFFIX).slice()).slice(0, 2), given: r.pick(SYL1) + r.pick(SYL2), power: 1}); }
  return {list, champ};
}
/* a great beast fallen: the Bestiary's record (g.bestiary.great: its name, family, first and last day, how many times) */
export function recordGreat(g, id, day){ if (!GREAT_BEASTS[id]) return null; fixMonsters(g); const M0 = g.bestiary.great || (g.bestiary.great = {});
  const e = M0[id] || (M0[id] = {name: GREAT_BEASTS[id].name, fam: GREAT_BEASTS[id].family, first: day, kills: 0}); e.kills++; e.last = day; return e; }

/* ---------------------------------------------------------------- the north's seven families (M6.8; docs/designs/north-design.html,
   N9 A; drawn from the user's north sheets, docs/art/north/01 to 07, by tools/art/north368.py). Met only in the north's
   dungeons (sim/northdungeons.js breeds them); each from Grade IV, each its own trick (trait, sim/northfoes.js), costed
   by x so a monster still costs what its slot did. Their masters stand in great forms of their own, larger than any
   southern master (body: the size their body takes on the floor, sim/bodies.js BIG), front and back. */
Object.assign(FAMILIES, {
  shard:   {name: 'The Shardborn', plural: 'Shardborn', elements: [['physical', 3], ['fire', 2], ['frost', 1]], weak: {}, grade: 4, trait: 'glance', x: 1.05, north: true,
    what: 'Things grown of star-glass and skyiron where the stars came down: shard hounds, glass moths, walking plates. Spells and arrows glance off their facets unless they land square; heavy blows break them.',
    how: 'Met in the north\'s starfall craters and the Mattock Kings\' skyiron halls, from Grade IV. Bring heavy blades: a knight\'s, a berserker\'s or a paladin\'s blows break them, and a critical blow never glances.'},
  storm:   {name: 'The Stormwings', plural: 'Stormwings', elements: [['physical', 3], ['frost', 2], ['shadow', 1]], weak: {}, grade: 4, trait: 'gust', x: 1.04, north: true,
    what: 'Grey-winged wind-hags of the high crags, white-haired and taloned. Their gusts knock heroes off their footing and break the line.',
    how: 'Met on the High Fells\' ledges, eyries and canopies, from Grade IV. Keep the back line tucked behind the front: a gust throws whoever stands alone.'},
  beetle:  {name: 'Weald beetles', plural: 'weald beetles', elements: [['physical', 4], ['fire', 1], ['poison', 1]], weak: {fire: .1}, grade: 4, trait: 'plate', x: 1.04, north: true,
    what: 'Stag beetles big as ponies, bark-borers and a beetle that sprays fire, out of the Deepweald\'s roots. Their plates must be broken before blows bite deep.',
    how: 'Met in the rootdeep and the canopy ruins of the Deepweald, from Grade IV. The first blows on a fresh one glance off its plates: a heavy hitter cracks them fastest.'},
  moon:    {name: 'The Moonborn', plural: 'Moonborn', elements: [['physical', 4], ['frost', 1], ['shadow', 1]], weak: {}, grade: 4, trait: 'turn', x: 1.05, north: true,
    what: 'Folk in wolf pelts who turn wolf under the moon and the lights: hunters with bows, then the change mid-fight, faster and harder when the light catches them.',
    how: 'Met in the Deepweald\'s moonlit courts, the lights ring and the Fells\' woods, from Grade IV. Bring one down before it turns: a hurt one changes and mends a little.'},
  gaunt:   {name: 'The Gaunt', plural: 'Gaunt', elements: [['frost', 4], ['physical', 2], ['shadow', 1]], weak: {fire: .2}, grade: 4, trait: 'chill', x: 1.04, north: true,
    what: 'The starved dead of the Long Night, tall and thin under rotten furs, with eyes of cold blue light. They steal warmth: whoever they touch moves and strikes slower.',
    how: 'Met in the Hoarfast\'s barrows, ship-howes and the ice-locked cities, from Grade IV. Fire warms a hero again, and a paladin\'s aura keeps the cold off those near him.'},
  finfolk: {name: 'The Finfolk', plural: 'Finfolk', elements: [['frost', 3], ['physical', 3], ['poison', 1]], weak: {}, grade: 4, trait: 'tide', x: 1.05, north: true,
    what: 'A sea people in sealskin and whalebone, with tide magic and long bone spears. The longer a fight with them runs, the higher their tide comes and the harder they hit.',
    how: 'Met in the Skerry Coast\'s sea caves and ship-howes, from Grade IV. Not always foes: they trade at Selsound\'s truce tide. In a fight, end it quickly before the tide comes in.'},
  aurora:  {name: 'The Aurora Host', plural: 'Aurora Host', elements: [['frost', 3], ['shadow', 3]], weak: {}, grade: 4, trait: 'dazzle', x: 1.05, north: true,
    what: 'Spirits of the northern lights, beautiful and cold, robed in green and violet. Their flash turns a hero round against their friends for a moment.',
    how: 'Met where the lights come down: the lights ring, the ice-locked cities and the World\'s Edge, from Grade IV. Keep the party a little apart: a dazzled hero strikes whoever is next to them.'}});
Object.assign(B, {
  plate:    {body: 'biped', look: 'plate', bodies: ['mb_shard_plate'], big: 1.08},
  shardhound: {body: 'quad', look: 'shardhound', sprite: 'mq_shard_hound'}, glassmoth: {body: 'crawl', look: 'glassmoth', sprite: 'mc_shard_moth'},
  splinters: {body: 'swarm', look: 'splinters', sprite: 'ms_shard_splinters'},
  hag:      {body: 'biped', look: 'hag', bodies: ['mb_storm_hag', 'mb_storm_hag2']},
  gale:     {body: 'swarm', look: 'gale', sprite: 'ms_storm_feathers'},
  stagbeetle: {body: 'crawl', look: 'stagbeetle', sprite: 'mc_beetle_stag', big: 1.15}, borer: {body: 'crawl', look: 'borer', sprite: 'mc_beetle_borer'},
  firebeetle: {body: 'crawl', look: 'firebeetle', sprite: 'mc_beetle_fire', el: 'fire'}, grubs: {body: 'swarm', look: 'grubs', sprite: 'ms_beetle_grubs'},
  wolfkin:  {body: 'biped', look: 'wolfkin', bodies: ['mb_moon_kin']},
  werewolf: {body: 'biped', look: 'werewolf', bodies: ['mb_moon_were'], big: 1.12},
  moonwolf: {body: 'quad', look: 'moonwolf', sprite: 'mq_moon_wolf'},
  gaunt:    {body: 'biped', look: 'gaunt', bodies: ['mb_gaunt_body', 'mb_gaunt_body2'], big: 1.06},
  coldbreath: {body: 'swarm', look: 'coldbreath', sprite: 'ms_gaunt_breath', el: 'frost'},
  finman:   {body: 'biped', look: 'finman', bodies: ['mb_fin_body', 'mb_fin_body2']},
  seal:     {body: 'quad', look: 'seal', sprite: 'mq_fin_seal'}, skuas: {body: 'swarm', look: 'skuas', sprite: 'ms_fin_skuas'},
  lightsp:  {body: 'biped', look: 'lightsp', bodies: ['mb_aurora_body', 'mb_aurora_body2']},
  glimmers: {body: 'swarm', look: 'glimmers', sprite: 'ms_aurora_glimmer'}});
Object.assign(ROLEBODY, {
  shard:   {brute: ['plate', 'shardhound'], skirmisher: ['shardhound', 'splinters', 'glassmoth'], archer: ['plate', 'glassmoth'], caster: ['glassmoth', 'plate'], healer: ['plate'], summoner: ['plate']},
  storm:   {brute: ['hag'], skirmisher: ['hag', 'gale'], archer: ['hag'], caster: ['hag', 'gale'], healer: ['hag'], summoner: ['hag']},
  beetle:  {brute: ['stagbeetle', 'borer'], skirmisher: ['borer', 'grubs'], archer: ['firebeetle'], caster: ['firebeetle'], healer: ['borer'], summoner: ['stagbeetle']},
  moon:    {brute: ['werewolf', 'moonwolf'], skirmisher: ['moonwolf', 'werewolf'], archer: ['wolfkin'], caster: ['wolfkin'], healer: ['wolfkin'], summoner: ['wolfkin']},
  gaunt:   {brute: ['gaunt'], skirmisher: ['gaunt', 'coldbreath'], archer: ['gaunt'], caster: ['gaunt', 'coldbreath'], healer: ['gaunt'], summoner: ['gaunt']},
  finfolk: {brute: ['finman', 'seal'], skirmisher: ['finman', 'skuas'], archer: ['finman'], caster: ['finman'], healer: ['finman'], summoner: ['finman']},
  aurora:  {brute: ['lightsp'], skirmisher: ['glimmers', 'lightsp'], archer: ['lightsp'], caster: ['lightsp', 'glimmers'], healer: ['lightsp'], summoner: ['lightsp']}});
Object.assign(NOUN, {
  plate: {brute: 'Walking plate', skirmisher: 'Shard knight', archer: 'Splinter-thrower', caster: 'Glass-singer', healer: 'Facet-mender', summoner: 'Star-caller'},
  shardhound: {brute: 'Shard mastiff', skirmisher: 'Shard hound'}, glassmoth: {skirmisher: 'Glass moth', archer: 'Prism moth', caster: 'Star moth'}, splinters: {skirmisher: 'Singing splinters'},
  hag: {brute: 'Storm-hag', skirmisher: 'Wind-hag', archer: 'Hail-thrower', caster: 'Gale-witch', healer: 'Cloud-mender', summoner: 'Storm-crier'}, gale: {skirmisher: 'Feather gale', caster: 'Gust of quills'},
  stagbeetle: {brute: 'Weald stag beetle', summoner: 'Brood stag'}, borer: {brute: 'Bark-borer', skirmisher: 'Borer', healer: 'Sap-borer'},
  firebeetle: {archer: 'Fire beetle', caster: 'Ember-spitter'}, grubs: {skirmisher: 'Root grubs'},
  wolfkin: {archer: 'Moonborn hunter', caster: 'Moon-speaker', healer: 'Pack-mother', summoner: 'Howl-caller'},
  werewolf: {brute: 'Moonborn ravager', skirmisher: 'Moonborn stalker'}, moonwolf: {brute: 'Moon wolf', skirmisher: 'Grey runner'},
  gaunt: {brute: 'Gaunt', skirmisher: 'Starveling', archer: 'Gaunt spearman', caster: 'Frost-whisperer', healer: 'Hunger-tender', summoner: 'Hollow-caller'}, coldbreath: {skirmisher: 'Stolen breath', caster: 'Cold breath'},
  finman: {brute: 'Finfolk reaver', skirmisher: 'Finfolk raider', archer: 'Harpooner', caster: 'Tide-witch', healer: 'Brine-mender', summoner: 'Seal-caller'},
  seal: {brute: 'Bull seal', skirmisher: 'Grey seal'}, skuas: {skirmisher: 'Skua flock'},
  lightsp: {brute: 'Light-wraith', skirmisher: 'Shimmer', archer: 'Light-thrower', caster: 'Aurora singer', healer: 'Glow-mender', summoner: 'Lights-caller'}, glimmers: {skirmisher: 'Glimmers', caster: 'Glimmer knot'}});
Object.assign(TITLES, {
  plate: ['the Shard Knight', 'the Glass Warden'], shardhound: ['the Ringing Hound'], glassmoth: ['the Prism Queen'],
  hag: ['the Storm-Crone', 'the Grey Wing'], stagbeetle: ['the Old Antlers'], borer: ['the Root-Gnawer'], firebeetle: ['the Ember Back'],
  wolfkin: ['the Pack-Speaker'], werewolf: ['the Moon-Turned', 'the Grey Ravager'], moonwolf: ['the Silver Runner'],
  gaunt: ['the Starved Thane', 'the Hungry Jarl'], finman: ['the Tide Reaver', 'the Seal-Lord'], seal: ['the Old Bull'], lightsp: ['the Bright One', 'the Green Lady'],
  shardheart: ['the Shardheart'], stormmother: ['the Mother of Storms'], elderstag: ['the Elder Stag'], greymother: ['the Grey Mother'],
  hollowjarl: ['the Hollow Jarl'], finwife: ['the Finwife'], crownedlight: ['the Crowned Light']});
Object.assign(FORMS, {shard: ['Regrown in Glass', 'Twice-Faceted', 'Thrice-Faceted', 'the Unshattered'], storm: ['Back on the Wind', 'Twice-Blown', 'Thrice-Blown', 'the Endless Gale'],
  beetle: ['Hatched Again', 'Second Shell', 'Third Shell', 'the Ever-Plated'], moon: ['Risen at Moonrise', 'Twice-Turned', 'Thrice-Turned', 'the Ever-Turning'],
  gaunt: ['Hungry Again', 'Twice-Starved', 'Thrice-Starved', 'the Unfed'], finfolk: ['Back on the Tide', 'Twice-Tided', 'Thrice-Tided', 'the Ever-Tide'],
  aurora: ['Lit Again', 'Twice-Lit', 'Thrice-Lit', 'the Unfading']});
Object.assign(RETURN_LINE, {shard: 'Its shards ring on the stone, and begin to grow again.', storm: 'Its feathers scatter on the wind, and the wind brings them back.',
  beetle: 'Somewhere in the roots, its eggs are already hard.', moon: 'Its pack drags it off under the moon to mend.', gaunt: 'It goes down into the cold, and the cold is hungry still.',
  finfolk: 'The sea takes it back, and the tide always turns.', aurora: 'Its light goes out, and comes again with the next clear night.'});
Object.assign(FAM_KIN, {shard: 'undead', storm: 'cultist', beetle: 'beast', moon: 'beast', gaunt: 'undead', finfolk: 'undead', aurora: 'cultist'});
/* the masters' great forms (body: the room the body takes, sim/bodies.js BIG; drawn at its own size, never a regular sprite made big) */
Object.assign(B, {shardheart: {body: 'biped', look: 'shardheart', sprite: 'mg_shard_heart'}, stormmother: {body: 'biped', look: 'stormmother', sprite: 'mg_storm_mother'},
  elderstag: {body: 'crawl', look: 'elderstag', sprite: 'mgc_beetle_elderstag'}, greymother: {body: 'quad', look: 'greymother', sprite: 'mgq_moon_greymother'},
  hollowjarl: {body: 'biped', look: 'hollowjarl', sprite: 'mg_gaunt_jarl'}, finwife: {body: 'biped', look: 'finwife', sprite: 'mg_fin_wife'},
  crownedlight: {body: 'biped', look: 'crownedlight', sprite: 'mg_aurora_crown'}});
Object.assign(GREAT, {
  shard:   [{look: 'shardheart', great: 'mg_shard_heart', master: true, gsize: 1, body: 2.8, size: 1, frames: ['bulwark', 'warden']}, {look: 'plate', head: 1, weapon: 'mw_shard_blade', size: 1.7, frames: ['caller', 'warden']}],
  storm:   [{look: 'stormmother', great: 'mg_storm_mother', master: true, gsize: 1, body: 2.3, size: 1, frames: ['caller', 'warden']}],
  beetle:  [{look: 'elderstag', great: 'mgc_beetle_elderstag', master: true, gsize: 1, body: 3.0, size: 1, frames: ['bulwark', 'warden']}, {look: 'stagbeetle', size: 1.85, frames: ['bulwark', 'warden']}],
  moon:    [{look: 'greymother', great: 'mgq_moon_greymother', master: true, gsize: 1, body: 2.8, size: 1, frames: ['bulwark', 'warden']}, {look: 'werewolf', head: 0, weapon: 'mw_moon_claws', size: 1.7, frames: ['bulwark', 'warden']}],
  gaunt:   [{look: 'hollowjarl', great: 'mg_gaunt_jarl', master: true, gsize: 1, body: 2.3, size: 1, frames: ['bulwark', 'warden']}, {look: 'gaunt', head: 2, weapon: 'mw_staff', size: 1.7, frames: ['caller', 'warden']}],
  finfolk: [{look: 'finwife', great: 'mg_fin_wife', master: true, gsize: 1, body: 2.2, size: 1, frames: ['caller', 'warden']}, {look: 'finman', head: 2, weapon: 'mw_fin_spear', size: 1.7, frames: ['bulwark', 'warden']}],
  aurora:  [{look: 'crownedlight', great: 'mg_aurora_crown', master: true, gsize: 1, body: 2.3, size: 1, frames: ['caller', 'warden']}, {look: 'lightsp', head: 1, weapon: 'mw_aurora_glow', size: 1.7, frames: ['caller', 'warden']}]});
Object.assign(FAM_WORDS, {
  shard:   {adds: 'Grow the Shards', feast: 'Drink the Starlight', hands: 'Rain of Glass', sweep: 'Faceted Sweep', charge: 'Skyiron Rush', bulwark: 'Plates Closed', slam: 'Star-Fall Slam', prison: 'Glass Cage', ward: 'Prism Ward', shell: 'Ringing Shell', ltmend: 'Regrow a Facet', ltcall: 'Call a Hound', lash: 'Thrown Shard', ltburst: 'Shard Burst'},
  storm:   {adds: 'Call the Flock', feast: 'Breathe the Storm', hands: 'Hailfall', sweep: 'Wing Sweep', charge: 'Diving Rush', bulwark: 'Wings Furled', slam: 'Thunderclap', prison: 'Eye of the Gale', ward: 'Cloud Veil', shell: 'Wall of Wind', ltmend: 'Rain Mending', ltcall: 'Call a Sister', lash: 'Raking Talons', ltburst: 'Gust Burst'},
  beetle:  {adds: 'Wake the Brood', feast: 'Bore and Feed', hands: 'Roots Underfoot', sweep: 'Antler Sweep', charge: 'Shell Rush', bulwark: 'Plates Down', slam: 'Mandible Crush', prison: 'Pinned in the Roots', ward: 'Hardened Shell', shell: 'Shell Closed', ltmend: 'Sap Mending', ltcall: 'Call the Grubs', lash: 'Spray', ltburst: 'Ember Spray'},
  moon:    {adds: 'Call the Pack', feast: 'Blood Under the Moon', hands: 'Hunting Circle', sweep: 'Claw Sweep', charge: 'Pack Rush', bulwark: 'Thick Pelt', slam: 'Howl That Shakes', prison: 'Run to Ground', ward: 'Moon\'s Mending', shell: 'Ring of Wolves', ltmend: 'Lick the Wounds', ltcall: 'Call a Wolf', lash: 'Snapping Jaws', ltburst: 'Howl'},
  gaunt:   {adds: 'Wake the Starved', feast: 'Eat the Warmth', hands: 'Grasping Cold', sweep: 'Rusted Sweep', charge: 'Hunger\'s Rush', bulwark: 'Frost-Matted Furs', slam: 'Stamp of the Long Night', prison: 'Frozen Hold', ward: 'Ice in the Veins', shell: 'Wrapped in Furs', ltmend: 'Steal a Breath', ltcall: 'Call a Starveling', lash: 'Cold Touch', ltburst: 'Breath of the Long Night'},
  finfolk: {adds: 'Call the Seals', feast: 'Brine Feast', hands: 'Rising Water', sweep: 'Spear Sweep', charge: 'Wave Rush', bulwark: 'Sealskin Ward', slam: 'Breaker', prison: 'Kelp Snare', ward: 'Tide Ward', shell: 'Shell of Foam', ltmend: 'Salt Mending', ltcall: 'Call a Seal', lash: 'Whalebone Thrust', ltburst: 'Spray of Brine'},
  aurora:  {adds: 'Call the Glimmers', feast: 'Drink the Light', hands: 'Curtain of Lights', sweep: 'Veil Sweep', charge: 'Streaking Light', bulwark: 'Shimmer Veil', slam: 'The Bright Flash', prison: 'Caught in the Lights', ward: 'Cold Radiance', shell: 'Crown of Lights', ltmend: 'Glow Mending', ltcall: 'Call a Glimmer', lash: 'Ray of Cold', ltburst: 'Flash'}});
/* ---- the Unending's own families (R10 U7; the finale design's bands, drawn from the user's sheets t104 to t129 at about
   58 tall, view/rigdata.js NATIVE): met only on the tower's floors (sim/climb.js BANDS), never bred by a southern or
   northern setting. Each reuses a trait the fight already plays. */
Object.assign(FAMILIES, {
  watchstone: {name: 'The Watchstones', plural: 'Watchstones', elements: [['physical', 5], ['shadow', 1]], weak: {}, grade: 8, trait: 'wake', x: 1.05, tower: true,
    what: 'Gargoyles of the tower\'s own grey stone that wake on the ledges as the party passes, heavy-shouldered, horned and clawed.',
    how: 'Met on the Spire\'s Belfries and the Shattered Sky. One still on a ledge is waiting: strike it before it wakes, or walk past ready.'},
  hallowed: {name: 'The Hallowed', plural: 'Hallowed', elements: [['physical', 3], ['fire', 2]], weak: {shadow: .15}, grade: 8, trait: 'dazzle', x: 1.05, tower: true,
    what: 'False angels of stolen holy light: masked, gilded, four-winged, with slim golden spears. Their glare turns a hero round against their friends for a moment.',
    how: 'Met in the Spire\'s Glass Cloisters and the Sunward Court. Keep the party a little apart: a dazzled hero strikes whoever stands beside them.'},
  clockwrought: {name: 'The Clockwrought', plural: 'Clockwrought', elements: [['physical', 4], ['fire', 1]], weak: {frost: .1}, grade: 8, trait: 'plate', x: 1.05, tower: true,
    what: 'Brass engine-soldiers of the great orrery, each with a caught star burning in a cage in its chest and a hammer and a toothed blade for hands.',
    how: 'Met in the Spire\'s Stormcrown and the Orrery. The first blows on a fresh one glance off its plates: a heavy hitter cracks them fastest.'},
  hollowborn: {name: 'The Hollowborn', plural: 'Hollowborn', elements: [['shadow', 3], ['physical', 3], ['poison', 1]], weak: {fire: .15}, grade: 8, trait: 'regen', x: 1.05, tower: true,
    what: 'Children of the living underworld, grey flesh grown into stone, mouths along their arms, violet veins glowing through the skin. They knit back together if left alone.',
    how: 'Met down the Roots, in the Hollow\'s Lungs and its heart. Finish one before turning to the next: a hurt one mends.'},
  rootbound: {name: 'The Rootbound', plural: 'Rootbound', elements: [['physical', 4], ['poison', 2]], weak: {fire: .2}, grade: 8, trait: 'web', x: 1.04, tower: true,
    what: 'People the roots took long ago: bone laced through with grey root, root-fingers reaching. What they catch they hold fast.',
    how: 'Met down the Roots, in the Root Halls. A held hero cannot step away: keep someone free to cut them loose, and fire burns the roots.'},
  moonlost: {name: 'The Moonlost', plural: 'Moonlost', elements: [['frost', 3], ['physical', 2], ['shadow', 1]], weak: {}, grade: 8, trait: 'lurk', x: 1.05, tower: true,
    what: 'Pale swimmers of the underworld\'s moon, webbed and finned, wrapped in kelp and scales, with great lantern eyes. They wait under the black water.',
    how: 'Met down the Roots, in the Moon Cistern. Still water is never empty there: the first one up strikes from below.'}});
Object.assign(B, {
  watchstone: {body: 'biped', look: 'watchstone', bodies: ['mt_watchstone'], big: 1.3}, hallowed: {body: 'biped', look: 'hallowed', bodies: ['mt_hallowed'], big: 1.3},
  clockwrought: {body: 'biped', look: 'clockwrought', bodies: ['mt_clockwrought'], big: 1.3}, hollowborn: {body: 'biped', look: 'hollowborn', bodies: ['mt_hollowborn'], big: 1.3},
  rootbound: {body: 'biped', look: 'rootbound', bodies: ['mt_rootbound'], big: 1.3}, moonlost: {body: 'biped', look: 'moonlost', bodies: ['mt_moonlost'], big: 1.3}});
for (const f of ['watchstone', 'hallowed', 'clockwrought', 'hollowborn', 'rootbound', 'moonlost']) ROLEBODY[f] = Object.fromEntries(ROLES.map(r => [r, [f]]));
Object.assign(NOUN, {
  watchstone: {brute: 'Watchstone', skirmisher: 'Ledge-crawler', archer: 'Stone-thrower', caster: 'Old Watchstone', healer: 'Mortar-mender', summoner: 'Ledge-caller'},
  hallowed: {brute: 'Hallowed spear', skirmisher: 'Hallowed wing', archer: 'Hallowed lancer', caster: 'Hallowed choir', healer: 'Hallowed mender', summoner: 'Hallowed herald'},
  clockwrought: {brute: 'Clockwrought', skirmisher: 'Wound-up runner', archer: 'Gear-thrower', caster: 'Star-engine', healer: 'Oiler', summoner: 'Spring-winder'},
  hollowborn: {brute: 'Hollowborn', skirmisher: 'Hollow crawler', archer: 'Spitting mouth', caster: 'Vein-singer', healer: 'Flesh-knitter', summoner: 'Hollow-caller'},
  rootbound: {brute: 'Rootbound', skirmisher: 'Root-runner', archer: 'Thorn-thrower', caster: 'Root-whisperer', healer: 'Sap-mender', summoner: 'Root-caller'},
  moonlost: {brute: 'Moonlost', skirmisher: 'Moonlost swimmer', archer: 'Moonlost spearer', caster: 'Moon-singer', healer: 'Tide-mender', summoner: 'Moon-caller'}});
Object.assign(TITLES, {watchstone: ['the Old Gargoyle', 'the Ledge-King'], hallowed: ['the Gilded Herald', 'the False Seraph'], clockwrought: ['the Great Engine', 'the Star-Caged'],
  hollowborn: ['the Many-Mouthed', 'the First of the Hollow'], rootbound: ['the Root-Taken', 'the Old Bones'], moonlost: ['the Lantern-Eyed', 'the Pale Swimmer']});
Object.assign(FORMS, {watchstone: ['Woken Again', 'Twice-Carved', 'Thrice-Carved', 'the Unweathered'], hallowed: ['Lit Again', 'Twice-Gilded', 'Thrice-Gilded', 'the Ever-Bright'],
  clockwrought: ['Wound Again', 'Twice-Wound', 'Thrice-Wound', 'the Unstopping'], hollowborn: ['Born Again', 'Twice-Born', 'Thrice-Born', 'the Unending Brood'],
  rootbound: ['Taken Again', 'Twice-Rooted', 'Thrice-Rooted', 'the Deep-Rooted'], moonlost: ['Risen Again', 'Twice-Drowned', 'Thrice-Drowned', 'the Moon\'s Own']});
Object.assign(RETURN_LINE, {watchstone: 'Its pieces lie still on the ledge, and the tower sets them back where they stood.', hallowed: 'Its light goes out, and the tower lights another.',
  clockwrought: 'Its star gutters in its cage, and something deep in the orrery winds it again.', hollowborn: 'The Hollow takes it back into the stone, and the stone gives birth.',
  rootbound: 'The roots draw it down, and in time give it back.', moonlost: 'It sinks under the black water, and the moon calls it up again.'});
Object.assign(FAM_KIN, {watchstone: 'construct', hallowed: 'cultist', clockwrought: 'construct', hollowborn: 'beast', rootbound: 'undead', moonlost: 'drowned'});
for (const f of ['watchstone', 'hallowed', 'clockwrought', 'hollowborn', 'rootbound', 'moonlost']) GREAT[f] = GREAT[FAM_KIN[f]];      // (a tower family's master or lieutenant away from its band's own warden stands in its kin's great forms; each band's warden is its own, sim/climb.js WARDEN_ART)
Object.assign(FAM_WORDS, {
  watchstone: {adds: 'Wake the Ledges', feast: 'Grind of Stone', hands: 'Falling Masonry', sweep: 'Wing Sweep', charge: 'Ledge Drop', bulwark: 'Wings Folded', slam: 'Stone Fall', prison: 'Mortared Fast', ward: 'Weathered Hide', shell: 'Turned to Stone', ltmend: 'Fresh Mortar', ltcall: 'Wake a Watchstone', lash: 'Stone Claw', ltburst: 'Crumbling Shriek'},
  hallowed: {adds: 'Call the Choir', feast: 'Drink the Light', hands: 'Lances of Light', sweep: 'Spear Sweep', charge: 'Wings Spread', bulwark: 'Gilded Wings', slam: 'Hammer of Light', prison: 'Halo Bind', ward: 'False Grace', shell: 'Wrapped in Light', ltmend: 'Stolen Blessing', ltcall: 'Call a Herald', lash: 'Spear Thrust', ltburst: 'Glare'},
  clockwrought: {adds: 'Wind the Engines', feast: 'Feed the Star', hands: 'Turning Gears', sweep: 'Blade Sweep', charge: 'Wound-Up Rush', bulwark: 'Plates Locked', slam: 'Hammer Drop', prison: 'Caught in the Gears', ward: 'Brass Plating', shell: 'Shuttered Shell', ltmend: 'Fresh Oil', ltcall: 'Wind a Runner', lash: 'Toothed Blade', ltburst: 'Starburst'},
  hollowborn: {adds: 'Birth from the Stone', feast: 'Many Mouths', hands: 'Grasping Stone', sweep: 'Dragging Arms', charge: 'Hollow Rush', bulwark: 'Stone Skin', slam: 'Fist of Stone', prison: 'Swallowed', ward: 'Knitting Flesh', shell: 'Sealed in Stone', ltmend: 'Knit Together', ltcall: 'Call the Brood', lash: 'Biting Arm', ltburst: 'Violet Breath'},
  rootbound: {adds: 'Wake the Taken', feast: 'Drink the Sap', hands: 'Roots Underfoot', sweep: 'Root Sweep', charge: 'Root Rush', bulwark: 'Bark and Bone', slam: 'Root Slam', prison: 'Taken by the Roots', ward: 'Grown Over', shell: 'Wrapped in Root', ltmend: 'Fresh Root', ltcall: 'Call a Root-runner', lash: 'Reaching Fingers', ltburst: 'Burst of Thorns'},
  moonlost: {adds: 'Call from the Water', feast: 'Moon Feast', hands: 'Rising Water', sweep: 'Fin Sweep', charge: 'Out of the Deep', bulwark: 'Kelp and Scale', slam: 'Wave Crash', prison: 'Pulled Under', ward: 'Moonlit Skin', shell: 'Under the Water', ltmend: 'Tide Mending', ltcall: 'Call a Swimmer', lash: 'Webbed Claw', ltburst: 'Lantern Glare'}});
/* the harder dungeons' own (sim/harder.js): the Stoked, the furnace levies of the Reach who were worked past dying, and the
   Petitioners, who waited on the Frostspine until they froze in line. Each has its one master, drawn front and back */
Object.assign(FAMILIES, {
  stoked: {name: 'The Stoked', plural: 'Stoked', elements: [['fire', 3], ['physical', 3]], weak: {frost: .15}, grade: 8, own: true, trait: 'burst', x: 1.05,
    what: 'People sent below to feed a furnace, who went on feeding it. There is a fire banked where the breath was, and it goes out badly.', how: 'Met in the harder dungeon of the Cinder Reach. Frost bites them; stand clear as one falls, for the fire in it bursts.'},
  petitioner: {name: 'The Petitioners', plural: 'Petitioners', elements: [['frost', 3], ['shadow', 2], ['physical', 1]], weak: {fire: .15}, grade: 8, own: true, trait: 'chill', x: 1.05,
    what: 'People told to wait, who waited. The cold took them in order of arrival, and they have kept their places since.', how: 'Met in the harder dungeon of the Frostspine. Fire bites them; their blows chill and slow whoever they strike, so do not let them gather round one hero.'}});
Object.assign(B, {stoked: {body: 'biped', look: 'stoked', bodies: ['mt_stoked'], big: 1.3}, petitioner: {body: 'biped', look: 'petitioner', bodies: ['mt_petitioner'], big: 1.3},
  overseer: {body: 'biped', look: 'overseer', sprite: 'mg_stoked_overseer'}, usher: {body: 'biped', look: 'usher', sprite: 'mg_petitioner_usher'}});
for (const f of ['stoked', 'petitioner']) ROLEBODY[f] = Object.fromEntries(ROLES.map(r => [r, [f]]));
Object.assign(NOUN, {stoked: {brute: 'Stoked hauler', skirmisher: 'Stoked runner', archer: 'Slag-thrower', caster: 'Bellows-hand', healer: 'Coal-tender', summoner: 'Shift-caller'},
  petitioner: {brute: 'Petitioner', skirmisher: 'Queue-breaker', archer: 'Icicle-caster', caster: 'Candle-bearer', healer: 'Frost-mender', summoner: 'Name-caller'}});
Object.assign(TITLES, {stoked: ['the Unrelieved', 'the Double Shift'], petitioner: ['the Next in Line', 'the First to Arrive'], overseer: ['the Last Overseer'], usher: ['the Usher Without a Door']});
Object.assign(FORMS, {stoked: ['Relit', 'Twice-Relit', 'Thrice-Relit', 'the Never-Cold'], petitioner: ['Waiting Again', 'Twice-Turned-Away', 'Thrice-Turned-Away', 'the Ever-Waiting']});
Object.assign(RETURN_LINE, {stoked: 'The coal in it never quite went out, and somebody has blown on it.', petitioner: 'It got up out of the snow and went back to its place in the line.'});
Object.assign(FAM_KIN, {stoked: 'construct', petitioner: 'wraith'});
GREAT.stoked = [{look: 'overseer', great: 'mg_stoked_overseer', master: true, gsize: 1, body: 2.3, size: 1, frames: ['bulwark', 'warden']}, ...GREAT.construct];
GREAT.petitioner = [{look: 'usher', great: 'mg_petitioner_usher', master: true, gsize: 1, body: 2.3, size: 1, frames: ['caller', 'warden']}, ...GREAT.wraith];
Object.assign(FAM_WORDS, {stoked: {adds: 'Call the Shift', feast: 'Bank the Fire', hands: 'Hands from the Slag', sweep: 'Rake the Coals', charge: 'Haul Away', bulwark: 'Furnace Door', slam: 'Hammer Fall', prison: 'Shut In', ward: 'Slag Crust', shell: 'Banked Down', ltmend: 'Stoke', ltcall: 'Call a Hand', lash: 'Chain Lash', ltburst: 'Open the Door'},
  petitioner: {adds: 'Next, Please', feast: 'Warm the Hands', hands: 'Hands from the Line', sweep: 'Clear the Way', charge: 'Out of Turn', bulwark: 'Closed Doors', slam: 'Knock for Silence', prison: 'Wait Here', ward: 'Hoarfrost', shell: 'Not Today', ltmend: 'Share a Candle', ltcall: 'Call a Name', lash: 'Rope Line', ltburst: 'Snuff the Lights'}});
/* the next three (the High Fells, the Deepweald, the Shatter): the Folded, a valley taken in with its flocks and never let
   out; the Wickerkin, woven of willow and left in children's places; the Donors, who paid to be put in a window for ever */
Object.assign(FAMILIES, {
  folded: {name: 'The Folded', plural: 'Folded', elements: [['physical', 3], ['frost', 3]], weak: {fire: .2}, grade: 8, trait: 'pack', x: 1.05,
    what: 'People brought in with the flock one hard winter and never counted out again. Fleece has grown where the coats were, and they keep together.', how: 'Met in the harder dungeon of the High Fells. Fire bites them; they are at their worst about one hero alone, so stand close.'},
  wicker: {name: 'The Wickerkin', plural: 'Wickerkin', elements: [['poison', 3], ['physical', 3]], weak: {fire: .2}, grade: 8, trait: 'regen', x: 1.05,
    what: 'Children of woven willow, left in the place of real ones and reared as such. They grew up, and went home to the wood. Something pale beats about inside the ribs.', how: 'Met in the harder dungeon of the Deepweald. Fire bites them and stops their withies knitting up again; without it, bring each one down quickly.'},
  donor: {name: 'The Donors', plural: 'Donors', elements: [['fire', 3], ['frost', 2], ['physical', 1]], weak: {shadow: .15}, grade: 8, trait: 'split', x: 1.05,
    what: 'Those who gave to the temple and were given a place in its window. The glass has their colours and their faces, and has never let them out of the light.', how: 'Met in the harder dungeon of the Shatter. Shadow bites them; they may break into lesser pieces as they fall, so see to those as well.'}});
Object.assign(B, {folded: {body: 'biped', look: 'folded', bodies: ['mt_folded'], big: 1.3}, wicker: {body: 'biped', look: 'wicker', bodies: ['mt_wicker'], big: 1.3}, donor: {body: 'biped', look: 'donor', bodies: ['mt_donor'], big: 1.3},
  shepherd: {body: 'biped', look: 'shepherd', sprite: 'mg_folded_shepherd'}, foster: {body: 'biped', look: 'foster', sprite: 'mg_wicker_foster'}, patron: {body: 'biped', look: 'patron', sprite: 'mg_donor_patron'}});
for (const f of ['folded', 'wicker', 'donor']) ROLEBODY[f] = Object.fromEntries(ROLES.map(r => [r, [f]]));
Object.assign(NOUN, {folded: {brute: 'Folded wether', skirmisher: 'Folded stray', archer: 'Folded slinger', caster: 'Bell-wearer', healer: 'Fold-tender', summoner: 'Flock-caller'},
  wicker: {brute: 'Wickerkin', skirmisher: 'Withy-runner', archer: 'Thorn-thrower', caster: 'Moth-keeper', healer: 'Mending weaver', summoner: 'Cradle-rocker'},
  donor: {brute: 'Glass donor', skirmisher: 'Glass cutter', archer: 'Shard-thrower', caster: 'Light-bearer', healer: 'Lead-setter', summoner: 'Alms-caller'}});
Object.assign(TITLES, {folded: ['the Miscounted', 'the Hundredth'], wicker: ['the Good Child', 'the Eldest'], donor: ['the Generous', 'the Twice-Given'], shepherd: ['the Shepherd of the Lost Winter'], foster: ['the Foster Mother'], patron: ['the Last Patron']});
Object.assign(FORMS, {folded: ['Counted Again', 'Twice-Counted', 'Thrice-Counted', 'the Never-Missing'], wicker: ['Rewoven', 'Twice-Woven', 'Thrice-Woven', 'the Ever-Green'], donor: ['Reset', 'Twice-Leaded', 'Thrice-Leaded', 'the Ever-Lit']});
Object.assign(RETURN_LINE, {folded: 'The count came up one short, and somebody went out and fetched it back.', wicker: 'The willow it was cut from had put out new shoots, and somebody has woven them.', donor: 'Its pieces were swept up and set in fresh lead. It had paid for that place.'});
Object.assign(FAM_KIN, {folded: 'gaunt', wicker: 'sylvan', donor: 'shard'});
GREAT.folded = [{look: 'shepherd', great: 'mg_folded_shepherd', master: true, gsize: 1, body: 2.3, size: 1, frames: ['caller', 'bulwark']}, ...GREAT.gaunt];
GREAT.wicker = [{look: 'foster', great: 'mg_wicker_foster', master: true, gsize: 1, body: 2.4, size: 1, frames: ['caller', 'warden']}, ...GREAT.sylvan];
GREAT.donor = [{look: 'patron', great: 'mg_donor_patron', master: true, gsize: 1, body: 2.4, size: 1, frames: ['warden', 'bulwark']}, ...GREAT.shard];
Object.assign(FAM_WORDS, {folded: {adds: 'Call Them In', feast: 'Winter Feed', hands: 'Hands Through the Hurdle', sweep: 'Swing of the Crook', charge: 'Drive the Flock', bulwark: 'Shut the Fold', slam: 'Staff on Stone', prison: 'Penned', ward: 'Frozen Fleece', shell: 'Heads Down', ltmend: 'Fold Close', ltcall: 'Ring the Bell', lash: 'Crook and Pull', ltburst: 'Shear'},
  wicker: {adds: 'Wake the Cradles', feast: 'Green Milk', hands: 'Hands of Root', sweep: 'Switch of Withies', charge: 'Come to Mother', bulwark: 'Woven Wall', slam: 'Hush Now', prison: 'Put to Bed', ward: 'Willow Weave', shell: 'Tucked In', ltmend: 'Knit Up', ltcall: 'Rock the Cradle', lash: 'Withy Lash', ltburst: 'Shake Out the Moths'},
  donor: {adds: 'Pass the Plate', feast: 'Take the Light', hands: 'Hands in the Glass', sweep: 'Sweep of Colours', charge: 'Make Way', bulwark: 'Leaded Pane', slam: 'Break the Light', prison: 'Set in Lead', ward: 'Glazed', shell: 'Shuttered', ltmend: 'Fresh Lead', ltcall: 'Call for Alms', lash: 'Lead Line', ltburst: 'Burst of Colour'}});
/* the last two (the Hoarfast, the Skerry Coast): the Haulers, forty at the ropes of a jarl nobody could bury; the
   Lamp-Wreckers, who lit ships on to the rocks until something came ashore */
Object.assign(FAMILIES, {
  hauler: {name: 'The Haulers', plural: 'Haulers', elements: [['frost', 4], ['physical', 3]], weak: {fire: .2}, grade: 8, trait: 'undertow', x: 1.05,
    what: 'The hands that took the ropes when a jarl had to be hauled to ground soft enough to bury him in. The ropes have frozen to them, and they have never been told to let go.', how: 'Met in the harder dungeon of the Hoarfast. Fire bites them. They throw a rope over whoever stands a few paces off and haul: fight them up close, or from well out of reach.'},
  wrecker: {name: 'The Lamp-Wreckers', plural: 'Lamp-Wreckers', elements: [['physical', 3], ['frost', 2], ['poison', 2]], weak: {storm: .15}, grade: 8, trait: 'dazzle', x: 1.05,
    what: 'Families who hung a second lamp out in foul weather and lived on the ships that steered by it. The sea has moved in with them since, and they carry the lamps for it.', how: 'Met in the harder dungeon of the Skerry Coast. Storm bites them. Their lamps dazzle: a hero who looks into one strikes whoever is beside them, so keep the party a little apart.'}});
Object.assign(B, {hauler: {body: 'biped', look: 'hauler', bodies: ['mt_hauler'], big: 1.3}, wrecker: {body: 'biped', look: 'wrecker', bodies: ['mt_wrecker'], big: 1.3},
  hauljarl: {body: 'biped', look: 'hauljarl', sprite: 'mg_hauler_jarl'}, lampkeeper: {body: 'biped', look: 'lampkeeper', sprite: 'mg_wrecker_keeper'}});
for (const f of ['hauler', 'wrecker']) ROLEBODY[f] = Object.fromEntries(ROLES.map(r => [r, [f]]));
Object.assign(NOUN, {hauler: {brute: 'Hauler', skirmisher: 'Trace-runner', archer: 'Ice-pick thrower', caster: 'Rune-cutter', healer: 'Rope-splicer', summoner: 'Haul-caller'},
  wrecker: {brute: 'Lamp-wrecker', skirmisher: 'Tide-picker', archer: 'Grapnel-thrower', caster: 'False lamp', healer: 'Oil-bringer', summoner: 'Fog-caller'}});
Object.assign(TITLES, {hauler: ['the Anchor Hand', 'the Fortieth'], wrecker: ['the Well-Provided', 'the First Ashore'], hauljarl: ['the Jarl Above Ground'], lampkeeper: ['the Keeper of the Second Lamp']});
Object.assign(FORMS, {hauler: ['Back in the Traces', 'Twice-Harnessed', 'Thrice-Harnessed', 'the Never-Relieved'], wrecker: ['Washed Up Again', 'Twice-Drowned', 'Thrice-Drowned', 'the Ever-Kindled']});
Object.assign(RETURN_LINE, {hauler: 'There was a gap on the rope, and it was not left empty for long.', wrecker: 'The tide took it out, thought better of it, and brought it back to the lamp.'});
Object.assign(FAM_KIN, {hauler: 'gaunt', wrecker: 'drowned'});
GREAT.hauler = [{look: 'hauljarl', great: 'mg_hauler_jarl', master: true, gsize: 1, body: 2.3, size: 1, frames: ['bulwark', 'warden']}, ...GREAT.gaunt];
GREAT.wrecker = [{look: 'lampkeeper', great: 'mg_wrecker_keeper', master: true, gsize: 1, body: 2.3, size: 1, frames: ['caller', 'warden']}, ...GREAT.drowned];
Object.assign(FAM_WORDS, {hauler: {adds: 'More Hands', feast: 'Breath from the Ropes', hands: 'Hands on the Line', sweep: 'Swing of the Stone', charge: 'All Together', bulwark: 'Dig In', slam: 'Set the Marker', prison: 'Roped Fast', ward: 'Old Ice', shell: 'Under the Sledge', ltmend: 'Splice and Bind', ltcall: 'Call the Haul', lash: 'Rope End', ltburst: 'Snap the Line'},
  wrecker: {adds: 'Something Ashore', feast: 'Drink the Oil', hands: 'Hands from the Wash', sweep: 'Swing of the Anchor', charge: 'Running Aground', bulwark: 'Ship\'s Side', slam: 'Drop Anchor', prison: 'Netted', ward: 'Salt Glass', shell: 'Behind the Shutters', ltmend: 'Trim the Wick', ltcall: 'Raise the Fog', lash: 'Chain Swing', ltburst: 'Burning Oil'}});
/* the first legendary dungeon's own (the Crucible Under Karn, world-growth/legendary-1-plan.md): the Kept, who lived over the
   works and were never let go, and the Poured, cast to take their places. Each kind is a look of its own, four bodies to a
   look (tools/art/crucible.py, assets/legend.png), chosen by its part in the fight */
Object.assign(FAMILIES, {
  kept: {name: 'The Kept', plural: 'Kept', elements: [['physical', 5], ['fire', 2]], weak: {shadow: .15}, grade: 9, trait: 'kept', x: 1.12,
    what: 'Families who lived over a foundry and were not let leave it. They still keep the shift, the stairs and the lamps.', how: 'Met in the legendary dungeon of the Cinder Reach. Bring down whoever carries the lamps, or the hurt get up again; stop the one beating a rail before the next landing hears it.'},
  poured: {name: 'The Poured', plural: 'Poured', elements: [['physical', 4], ['fire', 3]], weak: {}, grade: 9, trait: 'cast', x: 1.15,
    what: 'Workers cast in iron and white metal when the living ones ran out. The same few faces, over and over, and at last none.', how: 'Met in the legendary dungeon of the Cinder Reach. Cold, they turn most blows. Fire softens them, and frost cracks one that is still soft.'}});
Object.assign(B, Object.fromEntries(['kept', 'lodger', 'caller', 'lampman', 'chainer', 'ladler', 'casting', 'blank'].map(k => ['cu_' + k, {body: 'biped', look: 'cu_' + k, bodies: [0, 1, 2, 3].map(v => 'cu_' + k + v), crowd: 1, big: k === 'casting' ? 1.33 : k === 'chainer' ? 1.13 : k === 'blank' ? 1.22 : 1.12}])));
ROLEBODY.kept = {brute: ['cu_kept'], skirmisher: ['cu_lodger'], archer: ['cu_chainer'], caster: ['cu_ladler'], healer: ['cu_lampman'], summoner: ['cu_caller']};
ROLEBODY.poured = {brute: ['cu_casting'], skirmisher: ['cu_blank'], archer: ['cu_ladler'], caster: ['cu_ladler'], healer: ['cu_blank'], summoner: ['cu_blank']};
Object.assign(NOUN, {cu_kept: {brute: 'Kept hand'}, cu_lodger: {skirmisher: 'Lodger'}, cu_caller: {summoner: 'Stair caller'}, cu_lampman: {healer: 'Lamp bearer'}, cu_chainer: {archer: 'Chain hand'}, cu_ladler: {archer: 'Ladler', caster: 'Ladler'}, cu_casting: {brute: 'Casting'}, cu_blank: {skirmisher: 'Blank', healer: 'Mending blank', summoner: 'Calling blank'}});
Object.assign(TITLES, {kept: ['the Ninth Floor Back', 'the Never-Late'], poured: ['the First Good One', 'the Sent Back']});
Object.assign(FORMS, {kept: ['Back on Shift', 'Twice-Kept', 'Thrice-Kept', 'the Always-In'], poured: ['Poured Again', 'Twice-Poured', 'Thrice-Poured', 'the Ever-Cast']});
Object.assign(RETURN_LINE, {kept: 'Its bed was still warm, and there was a shift to fill.', poured: 'They kept the mould.'});
Object.assign(FAM_KIN, {kept: 'undead', poured: 'construct'});
Object.assign(B, {knocker: {body: 'biped', look: 'knocker', sprite: 'mg_karn_knocker'}, tilter: {body: 'biped', look: 'tilter', sprite: 'mg_karn_tilter', el: 'fire'}, forewoman: {body: 'biped', look: 'forewoman', sprite: 'mg_karn_forewoman', el: 'fire'}}, Object.fromEntries(['renttaker', 'gaffer', 'patternmaker', 'twincast'].map(k => [k, {body: 'biped', look: k, sprite: 'mg_karn_' + k}])));
Object.assign(TITLES, {knocker: ['the Knocker-Up'], tilter: ['the Tilter'], forewoman: ['the Forewoman'], renttaker: ['the Rent-Taker'], gaffer: ['the Gaffer'], patternmaker: ['the Pattern-Maker'], twincast: ['the Twin-Cast']});
/* its three masters (tools/art/karnmasters.py, sim/karnmasters.js), each asked for by its floor (bossSpec site.form) */
GREAT.kept = [{look: 'knocker', great: 'mg_karn_knocker', master: true, gsize: 1, body: 2.3, size: 1, frames: ['warden', 'bulwark']}, {look: 'tilter', great: 'mg_karn_tilter', master: true, gsize: 1.15, body: 2.8, size: 1, frames: ['bulwark', 'warden']}, ...['renttaker', 'gaffer', 'patternmaker'].map(look => ({look, great: 'mg_karn_' + look, master: true, gsize: 1, size: 1, frames: ['warden', 'bulwark']})), ...GREAT.undead];
GREAT.poured = [{look: 'forewoman', great: 'mg_karn_forewoman', master: true, gsize: 1.1, body: 2.5, size: 1, frames: ['warden', 'bulwark']}, {look: 'twincast', great: 'mg_karn_twincast', master: true, gsize: 1, size: 1, frames: ['bulwark', 'warden']}, ...GREAT.construct];
Object.assign(FAM_WORDS, {kept: {adds: 'Knock on the Doors', feast: 'Eat Standing', hands: 'Hands on the Rail', sweep: 'Swing of the Pole', charge: 'Late for the Shift', bulwark: 'Shut the Door', slam: 'Down Tools', prison: 'Kept In', ward: 'Boarded Up', shell: 'Iron Shutters', ltmend: 'Pass the Lamp', ltcall: 'Call the Landing', lash: 'Chain Swing', ltburst: 'Kick the Brazier'},
  poured: {adds: 'Break the Mould', feast: 'Take It Back', hands: 'Hands from the Sand', sweep: 'Swing of the Ladle', charge: 'Run of Metal', bulwark: 'Cold Iron', slam: 'Tap the Furnace', prison: 'Cast In', ward: 'Scale', shell: 'Mould', ltmend: 'Pour Over', ltcall: 'Next in the Row', lash: 'Run-out', ltburst: 'Burst Mould'}});
/* the White Downs' own (sim/downs.js): the Chalkborn, pieces of the hill that stand up with the turf still on them. own: a
   family of one land or one dungeon: in the Bestiary once met, and never asked for by the end game's mark */
Object.assign(FAMILIES, {
  chalkborn: {name: 'The Chalkborn', plural: 'Chalkborn', elements: [['physical', 5]], weak: {frost: .15}, grade: 2, own: true, trait: 'chalk', x: 1.05,
    what: 'Where the turf is cut too deep on the White Downs, what is under it sometimes gets up. They are chalk all through, with grass on their backs and flints for teeth, and they put the holes back.', how: 'Met in the dungeons of the White Downs. Frost gets into the cracks and bites them; their first few knocks land on loose chalk, so strike them often rather than hard.'}});
Object.assign(B, {chalkborn: {body: 'biped', look: 'chalkborn', bodies: ['mt_chalkborn'], big: 1.3}, poles: {body: 'biped', look: 'poles', sprite: 'mg_chalkborn_poles'}});
ROLEBODY.chalkborn = Object.fromEntries(ROLES.map(r => [r, ['chalkborn']]));
NOUN.chalkborn = {brute: 'Chalk hauler', skirmisher: 'Turf-walker', archer: 'Flint-thrower', caster: 'Dust-breather', healer: 'Turf-layer', summoner: 'Hill-knocker'};
Object.assign(TITLES, {chalkborn: ['the Unfilled Pit', 'the Second Spit'], poles: ['the One on the Hill']});
FORMS.chalkborn = ['Cut Again', 'Twice-Cut', 'Thrice-Cut', 'the Ever-White'];
RETURN_LINE.chalkborn = 'Rain got into the heap, and the heap set, and the grass took on it again.';
FAM_KIN.chalkborn = 'construct';
GREAT.chalkborn = [{look: 'poles', great: 'mg_chalkborn_poles', master: true, gsize: 1, body: 2.3, size: 1, frames: ['warden', 'bulwark']}, ...GREAT.construct];
FAM_WORDS.chalkborn = {adds: 'Knock on the Hill', feast: 'Fill the Hollow', hands: 'Hands from the Turf', sweep: 'Both Poles Round', charge: 'Down the Slope', bulwark: 'Hill Stands', slam: 'Pole Fall', prison: 'Buried to the Knees', ward: 'Fresh Turf', shell: 'Back in the Hill', ltmend: 'Pack It In', ltcall: 'Knock One Up', lash: 'Flint Rake', ltburst: 'White Dust'};
/* the Grey Sound's own (sim/sound.js): the Heronkin, grey waders who stood so long in the marsh that they stood up. Patient:
   a first blow from one that nobody has touched yet lands half as hard again (sim/run.js FT.still); hit it first and it never does */
Object.assign(FAMILIES, {
  heronkin: {name: 'The Heronkin', plural: 'Heronkin', elements: [['physical', 3], ['frost', 1]], weak: {fire: .15}, grade: 3, own: true, trait: 'still', x: 1.05,
    what: 'Tall grey waders of the Sound who learned to stand on two legs, wear their wings like cloaks and carry an eel spear. They can stand in one place for a day and a night, and they do it until you are close enough.', how: 'Met in the dungeons of the Grey Sound. Fire frightens them. The first blow of one that has not been touched lands half as hard again, so get yours in first: an arrow or a spell will do.'}});
Object.assign(B, {heronkin: {body: 'biped', look: 'heronkin', bodies: ['mt_heronkin'], big: 1.3}, lampwader: {body: 'biped', look: 'lampwader', sprite: 'mg_heronkin_lantern'}});
ROLEBODY.heronkin = Object.fromEntries(ROLES.map(r => [r, ['heronkin']]));
NOUN.heronkin = {brute: 'Heron stalker', skirmisher: 'Reed-strider', archer: 'Spear-caster', caster: 'Mist-wader', healer: 'Nest-tender', summoner: 'Marsh-caller'};
Object.assign(TITLES, {heronkin: ['the Unmoved', 'the Long Wait'], lampwader: ['the Lamp Over the Water']});
FORMS.heronkin = ['Still There', 'Twice-Risen', 'Thrice-Risen', 'the Ever-Waiting'];
RETURN_LINE.heronkin = 'By the next morning something tall was standing in the same place, on one leg.';
FAM_KIN.heronkin = 'beast';
GREAT.heronkin = [{look: 'lampwader', great: 'mg_heronkin_lantern', master: true, gsize: 1, body: 2.3, size: 1, frames: ['warden', 'bulwark']}, ...GREAT.construct];
FAM_WORDS.heronkin = {adds: 'Call Across the Marsh', feast: 'Swallow Whole', hands: 'Bills from the Mist', sweep: 'Wings Out', charge: 'Low Over the Water', bulwark: 'Not a Feather Moves', slam: 'The Strike', prison: 'Mired Fast', ward: 'Folded Wings', shell: 'Head Under the Wing', ltmend: 'Preen', ltcall: 'Clap the Bill', lash: 'Spear Jab', ltburst: 'Marsh Damp'};
/* the Hundred Meres' own (sim/meres.js): the Nixen, the well-dressed folk under the water. They hold hands with it and with
   each other: a blow on one is halved with another of them standing near (sim/run.js FT.share), so pull them apart, or hit
   them all at once */
Object.assign(FAMILIES, {
  nixen: {name: 'The Nixen', plural: 'Nixen', elements: [['frost', 3], ['physical', 1]], weak: {fire: .15}, grade: 4, own: true, trait: 'share', x: 1.05,
    what: 'Pale, polite people who live under the meres and come up dressed for a dance. You can tell them by the hem, which is always wet. Most of them have a fiddle, and all of them have cold hands.', how: 'Met in the dungeons of the Hundred Meres. Fire dries them out. A blow on one is halved with another of them standing close by, so draw them apart, or strike where it catches them all.'}});
Object.assign(B, {nixen: {body: 'biped', look: 'nixen', bodies: ['mt_nixen'], big: 1.2}, merebride: {body: 'biped', look: 'merebride', sprite: 'mg_nixen_bride'}});
ROLEBODY.nixen = Object.fromEntries(ROLES.map(r => [r, ['nixen']]));
NOUN.nixen = {brute: 'Groomsman', skirmisher: 'Wet-hem', archer: 'Reed-piper', caster: 'Mere fiddler', healer: 'Bridesmaid', summoner: 'Caller of the dance'};
Object.assign(TITLES, {nixen: ['the Well-Mannered', 'the Partner'], merebride: ['the Bride of the Mere']});
FORMS.nixen = ['Asked Again', 'Twice-Risen', 'Thrice-Risen', 'the Everlasting Guest'];
RETURN_LINE.nixen = 'By the next morning there were wet footprints leading away from the place, in step, and two sets of them.';
FAM_KIN.nixen = 'fey';
GREAT.nixen = [{look: 'merebride', great: 'mg_nixen_bride', master: true, gsize: 1, body: 2.2, size: 1, frames: ['caller', 'warden']}, ...GREAT.construct];
FAM_WORDS.nixen = {adds: 'Strike Up the Band', feast: 'Kiss of the Mere', hands: 'Cold Hands from Below', sweep: 'Swirl of the Train', charge: 'Take Your Partners', bulwark: 'Hold Hands', slam: 'The Last Chord', prison: 'One More Dance', ward: 'Wet Veil', shell: 'Under the Lilies', ltmend: 'Smooth the Hem', ltcall: 'Tune Up', lash: 'Bow Stroke', ltburst: 'Pond Water'};
