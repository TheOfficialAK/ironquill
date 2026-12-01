# R7b: the forms still to redraw (for the reference sheets)

Every boss and related form the sweep's 1.25× check still lists (`tools/police/sweep7.mjs upscaled`; all owned in
`tools/police/known.json` by work-r7b-bosses), plus the four flat ones. Each entry gives:
- **true size**: the pixels the form fills on screen at 1x at its biggest site (old sprite × the scale it is drawn at), so
  that size is what the sprite needs;
- **views**: every upright form needs a front (three-quarter, turned to the lower left, lit from the upper left) and a
  true back (walking away up the screen); beasts and crawlers on gaits are drawn side-on, so they need a side view only.

Done and kept: the Bone Warden (`warden`, 63×88, front and back, rigged). The first native drafts of the three mythic
masters, the jarl and the ghoul king are in the atlas behind the switch `R7B_LOOKS.on` (`src/view/rigdata.js`, off); the
old art draws.

## The mythic masters (hand-drawn canvas today, `src/view/mythicart.js`, drawn at size × .94)

| Form | Family | True size | What it is | Where | Views |
|---|---|---|---|---|---|
| The Rime Sovereign (Tharzul) | mythic, frost | ~62×86 | A towering dead queen: frozen robes over a dark under-robe, a gaunt skull face with two cold eyes, a tall jagged crown of ice, a staff of ice with a glowing shard head; shards turning round her, mist at the hem. Ice blue, bone, deep blue-black. | The Giant's Barrow (and mythic rolls) | front, back |
| The Burning Lord (Skethek) | mythic, fire | ~60×82 | A great horned lord of the pit: cracked black hide with magma in every crack, back-bent legs on hooves, a barrel chest, a low head with tusks and burning eyes, great horns curling forward, fire pouring off the shoulders, a notched black cleaver as long as a man. | The Ember Forge | front, back |
| The Thunder Colossus (Kraith) | mythic, storm | ~54×63 | A colossus of grey coursed stone and green-bronze plates: pillar legs with bronze greaves, riveted pauldrons, a storm caught behind a grille in its chest, a slit visor glowing, lightning crawling over it; great stone fists. | The Sulphur Workings | front, back |

## Great forms of older families (page-1 sprites, 36×46, drawn larger)

| Form | Family | True size | What it is | Where | Views |
|---|---|---|---|---|---|
| The Giant-Jarl (Belix) | giants | 52×66 | A frost giant: blue skin, white fur mantle, white beard (in braids), a gold-buckled belt, cross-gartered breeches and fur-topped boots, a great twin-bladed axe. Also its lieutenants at 0.94. | The Chalk Kings' Hollow, the Rime Vault, the Stair of Kings | front, back |
| The Ghoul King (the Bloated Abbot) | undead | 50×64 | A hunched green ghoul: massive shoulders, ribs under the hide, long arms to the knee with claws, fangs, one yellow eye, a jewelled gold crown, a ragged hide kilt, a bone club. | The Frost Giants' Howe | front, back |

## The north's six lieutenant bodies (page-1 sprites 46×40, drawn at 1.39; the beetle 48×30 at 1.52)

| Form | Family | True size | What it is | Where | Views |
|---|---|---|---|---|---|
| Yskdra the Hungry Jarl (`mb_gaunt_body`) | the Gaunt | 64×56 | The starved dead of the Long Night: tall, thin and hunched under rotten furs and rags, pale grey-tan flesh, long clawed arms, eyes of cold blue. | The Hornless Hermitage | front, back |
| Moroth the Bright One (`mb_aurora_body2`) | the Aurora Host | 64×56 | A spirit of the northern lights: a flowing robe of green, teal and violet light, ribbon-like arms and trailing streamers, a hooded face of cold light. | The Lights Ring | front, back |
| Skethith the Old Antlers (`mc_beetle_stag`) | Weald beetles | 73×46 | A stag beetle as big as a pony: glossy brown chitin, six legs, great antler-like mandibles curving up. | Charcoal Hollow | side |
| Ulzul the Moon-Turned (`mb_moon_were`) | the Moonborn | 64×56 | One turned wolf under the moon: a hunched grey-tan werewolf in wolf pelts, long muzzle and ears, long clawed arms, digitigrade legs. | The Woodwards' Tower | front, back |
| Dreeix the Shard Knight (`mb_shard_plate`) | the Shardborn | 64×56 | A knight grown of star-glass and skyiron: faceted violet crystal plate, heavy pauldrons, a crested helm, crystal fists. | The Glass Crater | front, back |
| Noxoth the Seal-Lord (`mb_fin_body`) | the Finfolk | 64×56 | A lord of the sea people: a dappled sealskin cloak and hood over whalebone, a long bone spear, tide magic. | The Seal Caves | front, back |

## The champions (drawn at 1.5× their family's sprite; `view/world.js` champion scale)

A champion is a family's ordinary monster raised (about 1 in 4 contracts from Grade II), named when it downs a hero,
coming back stronger. Each family's champion wants its own look at that size: the family's form, heavier kit and a
champion's mark (a crown-like trophy, scars, a banner or fetish by family). Sizes: an upright family's sprite is about
30×38, so **~45×57**; a four-legged beast's about 36×30, so **~54×45** (side); a crawler's about 30×24, so **~45×36** (side).

| Family | Body | Views | What the champion is |
|---|---|---|---|
| Undead | upright | front, back | a risen warlord in rusted mail |
| Cultists (the Ashen Cult) | upright | front, back | a red-robed cult champion, horned mask, tome or blade |
| Grave beasts | four-legged | side | a great boar, wolf or bear of the barrows |
| Constructs | upright | front, back | an iron and stone guardian |
| Fungal growths | upright | front, back | a towering mushroom-man shedding spores |
| The drowned | upright | front, back | a bloated, weed-hung drowned sailor |
| The fey | upright | front, back | a thorned fey knight |
| Demons | upright | front, back | a horned red demon |
| Barrow dead | upright | front, back | a barrow king in rusting mail on dried flesh |
| Forest spirits | upright | front, back | a bark-and-moss guardian |
| Bound spirits | upright | front, back | a spirit of flame, frost or storm in iron cuffs |
| Trolls | upright | front, back | a huge regenerating troll |
| Giants | upright | front, back | a hill or frost giant champion |
| The Sightless | upright | front, back | an eyeless deep-folk in chitin armour |
| Rook-crones | upright | front, back | a hag in a cloak of black feathers, rooks about her |
| Pale spirits | upright | front, back | a wisp-mother in a gown of mist |
| Spider broods | crawler | side | a great spider |
| Water lurkers | crawler | side | a fanged fish dragging itself on its fins |
| Crag beasts | four-legged | side | a snow cat, great ram or cliff drake |
| The Lightless | upright | front, back | a pale blind hunter |
| The Blight | upright | front, back | a barkhusk (a hollow walking tree) |
| The Rimeborn | upright | front, back | a shape of packed snow and wind |
| The Shardborn | upright | front, back | a star-glass knight |
| The Stormwings | upright | front, back | a grey-winged, white-haired wind-hag |
| Weald beetles | crawler | side | a great stag beetle |
| The Moonborn | upright | front, back | a hunter in wolf pelts, half turned |
| The Gaunt | upright | front, back | a starved, fur-wrapped dead man |
| The Finfolk | upright | front, back | a sea warrior in sealskin with a bone spear |
| The Aurora Host | upright | front, back | a robed spirit of the northern lights |

## The four flat ones (drawn about 1:1, but read flat)

| Form | Family | True size | What it is | Where | Views |
|---|---|---|---|---|---|
| The Ash Hierophant (`mg_cultist_hierophant`) | Cultists | 36×46 | The Ashen Cult's high priest in its great form: red and black robes, a horned mask, a tome of rites. | Cult sites' masters | front, back |
| The pale lantern matron (`mg_lightless_matron`) | the Lightless | 36×46 | A blind matron of the deep halls: pale, tall, a staff and a lantern. | Karrowdeep and the Lightless' halls | front, back |
| The wraith queen (`mg_wraith_queen`) | Pale spirits | 36×46 | Queen of the pale spirits: a gown of mist, a pale crowned head. | Pale spirits' masters | front, back |
| Halvul's boar (`mgq_beast_boar`) | Grave beasts | 64×50 | The great boar: tusked, bristled, massive shoulders. | Grave beasts' masters | side |
