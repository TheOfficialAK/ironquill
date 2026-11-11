# No flat sprite on any surface (helper notes for iq-m5-216)

The user signed off the history audit's recommendation (11 Nov): the road scenes' rule "nothing outdoors is a flat
sprite where a 3D model exists" (`tools/police/crossings146.mjs`), with the depth rule's contact shadow at every
base, held on every surface. View only: the sim is untouched.

## The check: `tools/police/flat216.mjs`

Registered in `tools/police.mjs` in the world layer as `world:no flat sprite on any surface (iq-m5-216)`, with an
advisor `advise:what would want a 3D model next (iq-m5-216)`. It lays out each surface the way its view draws it
and lists every thing placed:

| Surface | What is laid out |
|---|---|
| towns | every lasting place (`sim/world.js PLACES` and `HIDDEN_PLACES`, 18) and four of the changing world's (a new village, a fully endowed guild village, a caravan's camp, a fair), by `view/citymap.js buildCity` (the town's own `as3d`/`inside3d` marks, `d.sky`) |
| the Guild Quarter | three ranks (F, C, S) at every condition 0 to 5 (quick: F, B at 0, 2, 5), one with a room in scaffolding, by `view/hallmap.js HallMap.sync` (its `d.sky`) |
| dungeons | two sites of every setting and every crypt kind, two floors each, sprawling as contracts are (`tools/realopts.mjs`), with the view's own dressing (`view/dundress.js`, its standing pieces and its `f_` floor pieces) and its pieces as the view draws them (`src/world/catalogue.js dungeonPieces`, now shared with `src/main.js`) |
| road scenes, the forward camp, the camp by the road | every scene map, `base` and `bivouac` in three countries, drawn as `main.js`, `view/campmap.js` and `view/campwatch.js` draw them |
| the realm map | the country as its chunks bake (`World.bake` on the stand-in canvas, its probe now carrying each piece's shadow state), and every draw of the living layer (`putSprite` calls and `drawImage(litOf(...))` read from the source) |

Its rules:

- **must3d**: a sprite of the crossings check's `MUST3D` kinds (carts, wagons, ore tubs, hay, fences, benches, wells,
  lamps, casks, kegs, sacks, reeds, tall grass, stalls) flat under the sky: an error.
- **3d**: a sprite whose 3D model exists (the catalogue's `as3d`, `in3d` or `d3`, or a model of its own name) drawn
  as its sprite: an error unless the catalogue entry's new `flat` list gives the reason for that case. The reasons
  are `src/world/rules.js REASONS` entries (each `lifts: ['3d']`): `indoors` (a room keeps its lit sprites),
  `woods` (a road scene's, a camp's, a caravan's or a fair's woods stay sprites), `searched` (a dungeon's
  searchable that changes its look stays the sprite of its after-look), `scale` (a namesake of another size: the
  one-cell `f_fountain`, the one-cell `f_boat`), `cramped` (a bed with no free second cell). Read with
  `catalogue.js flatWhy`.
- **contact**: every sprite drawn stands on its contact shadow, read from the rule `src/gfx/depth.js` bakes (moved
  into the pure `src/gfx/shade.js` as `DEPTH_KINDS`, `depthKind`, `spriteShadows`, so the check and the renderer read
  one rule); every 3D model placed has a part low enough for `paintModel`'s contact shadow, but what floats
  (`afloat`), is hung aloft (`aloft`, the Wealdkin's walkway) or lies flush in the ground (every part within 3 px);
  every catalogue model is checked in four looks too (a warning).
- **realm**: every piece of the baked country casts its shadow, is too low to (under 5 px), is a field bound lit as
  built, or bakes its own (`noShadow: 'own'`); a bare `noShadow: true` is an error. Every `putSprite` of the living
  layer carries a shadow width, but a campfire, the coach and the wagon (their shadows baked) and the shadow itself;
  every lit direct draw has its `castOn` or is a site's or the hall's picture (each piece's shadow from its own foot).

## Before and after

Run on origin/main (5bf706d) with the same check (a scratch copy with the check's helpers shimmed in, no reasons):
**101 errors and 1 warning** (findings are kept once per surface and kind of fault, so each line stands for every
place it happens on that surface). After the fixes: **0 errors, 0 warnings** (full and quick).

Before, by kind (each counted once per surface):

| Fault | Where |
|---|---|
| must3d: casks, kegs, sacks, hay, a bench, tall grass flat under the sky | the open-air dungeons (fort, quarry, temple, wreck, giant's barrow), the caravan and the fair, the Guild Quarter's ruined foundations |
| 3d: dummies, butts, racks, armour stands, standards, ferns, statues, crates, firewood, pillars flat under the sky | the Guild Quarter's training field and its ruins, open-air dungeons, the caravan and the fair |
| 3d with no reason given: every sprite with a twin indoors (benches, casks, beds without room), the scenes' and camps' woods | towns, the Quarter, dungeons, scenes, camps |
| contact: candles on the floor with no contact shadow | the Quarter, crypt dungeons |
| contact: the Wealdkin's walkway with no part near the ground | Larkspire |
| realm: 12 pieces drawn with no shadow (sleepers and the lying wounded at the camp fires, tents, a farm's stumps, a mine's slag heap, sheep, the shepherd's dog, the ferryman); the jetties with no shadow and no reason | the realm map |

The counts after (full run): towns 22 laid out, 22,454 things placed, 10,296 sprites drawn as their 3D models,
12,158 as lit sprites (2,842 indoors, 508 beds with no room, 6 a camp's woods by the catalogue's reasons), 39,573
models on their contact shadows; the Quarter 18 laid out, 13,467 things, 3,847 in 3D; dungeons 60 floors, 6,388
things, 939 in 3D (32 searched pieces left as sprites under the open sky); scenes 54 maps, the forward camp 3, the
camp by the road 3; the realm map 7,068 pieces of country in 42 chunks (5,740 casting, 1,327 field bounds, 1 own),
41 draws of the living layer, each with its shadow.

## What was fixed (all view only)

- `src/world/catalogue.js`: new twins drawn in 3D under the sky (`as3d`): `ipillar` (the dark column the dungeons
  already draw), `f_dummy` (dummy), `f_butt` (target), `f_rack` (weapon rack), `istand` (armour stand),
  `f_standard` (banner pole), `f_scaffold` (scaffold), `f_fern` (fern); the `flat` reasons; `dungeonPieces` and
  `flatWhy`; the walkway `aloft`.
- `src/world/rules.js REASONS`: `indoors`, `woods`, `searched`, `cramped`, `scale`.
- `src/main.js`: a dungeon's 3D pieces from `dungeonPieces`; under the open sky (`floorLook(...).open`) its yard's
  things and the view's dressing stand as their 3D models like a town's (all but a searchable that changes its look).
- `src/view/hallmap.js`: under the sky means the weather's `d.sky` (the old foundations and a room in scaffolding
  are open to it), so their things stand in 3D; the raid replay's dressing the same.
- `src/view/citymap.js`: a caravan's camp and a fair draw their stalls, carts and casks in 3D (their woods stay
  sprites) and their bedrolls at a person's length.
- `src/gfx/shade.js`, `src/gfx/depth.js`: the sprite classes moved to `shade.js` unchanged but for `candles`, which now
  stands on its contact shadow (a cluster of candles on a floor).
- `src/view/realmmap.js`: a soft shadow under every sleeper and wounded hero at the fires, the tents, a farm's
  stumps, a mine's slag, the sheep, the dog and the ferryman; the four baked pieces marked `noShadow: 'own'`; the
  bake's probe carries each piece's shadow state.
- `src/view/realmart.js jetty`: its own shadow on the water under the deck (the one sun, under everything drawn).
- `tools/police/crossings146.mjs`: `MUST3D` exported (the one list).
- `tools/police/rules.mjs`: `depth` and `cross146` name the new check.

## Checks run

- `tools/police/flat216.mjs`: before (origin/main, 5bf706d) 101 errors and 1 warning; after 0 errors and 0 warnings,
  quick (6 s) and full (11 s).
- `node tools/determinism.mjs`: "same" on every line (ladder, grand four and six, night camp four and six among them).
- `node tools/police.mjs --quick --only=static,data,world`: 1 error, 1 warning. The error, "Thawmoot: cinder leaves
  10.0% of its land open grass (over 10%)" (`world:the realm map's open country filled (iq-m5-195)`), is on
  origin/main too: the same check run on a clean copy of 5bf706d gives the same 10.0%. Nothing here touches the realm
  map's bake (only the living layer's shadows, the jetty's own shadow and the probe). The warning is the ledger's
  long-standing "giant-bosses: M6 not built yet". The new check: 0 errors, 0 warnings, 7 notes.
- `node tools/enginepass.mjs --since origin/main --engines=world,lighting` (quick, 2023 s):

| Engine | Rules | Checks run | Errors | Warnings | Result | What it caught |
|---|---|---|---|---|---|---|
| world | 53 | 119 of 127 | 1 | 3 | FAIL | Thawmoot: cinder leaves 10.0% of its land open grass (over 10%). |
| lighting | 20 | 60 of 64 | 0 | 1 | pass | warnings only: No night was made inside Hollowmere Deep to watch the sleepers. |

  The world engine's one error is the same open-grass share on origin/main (above), not this change; its warnings
  (Cragfoot's and Fernhythe's own things in a stay, the giant bosses not built) and lighting's (no night made inside
  Hollowmere Deep in the sample) are untouched by it.
- Shots after, served on port 18411 (`node tools/worldshots.cjs <dir> after 18411 hall-0,hall-5,dungeon,realm-town`,
  all "ok"): the ruined Quarter's pillar now the 3D column and its tall grass and ferns in 3D; the restored Quarter
  as before. No before shots were taken (the counts above are the before and after).

## Left, and why

- The contact rule for sprites reads the sprite's name class and height (`spriteShadows`), which is what `depth.js`
  bakes; it does not decode the atlas to see that the bottom rows hold pixels (depth.js also needs opaque pixels in
  the 3 rows above the anchor). A browser render of every placed sprite would close that gap; not done (the machine
  is shared).
- Indoors the rooms keep their lit sprites (`indoors`): turning every room's casks, benches and crates into 3D models
  touches furniture in use, seats, the tables at the belt and the peeking cut-away; it wants its own build and the
  user's say. Likewise the road scenes' and camps' woods (`woods`), kept as decided on 30 Oct.
- `f_ship` (Saltmere's and the ports' moored ships) has no 3D model of its size, so it is not a twin; the advisor
  names the outdoor sprites with no 3D model yet (bushes, bracken, stumps, dead trees) as the next models to make.
- A CLAUDE.md line for the rule is the parent's to write; when it is, its ledger entry could read:
  `R('flat216', 'No flat sprite on any surface: nothing under the sky is a flat sprite where its 3D model exists, and every thing placed stands on its contact shadow.', '11 Nov', '<the line's start>', ['world', 'lighting'], ['world:no flat sprite on any surface (iq-m5-216)', 'advise:what would want a 3D model next (iq-m5-216)'], {manual: {why: 'How deep a surface reads is judged by eye.', shots: 'tools/depthshots.cjs'}})`.
