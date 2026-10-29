# Worked example: Ironquill's exact values

Ironquill is an isometric medieval guild-manager game whose art follows this design language. Its values are a
complete, tested reference: start from them when a project has no style yet, then re-theme (see
`09-themes-and-projections.md`). File paths refer to the Ironquill repository.

Contents
1. Grid and scale
2. Sun, shadow and light
3. Character palettes
4. Prop materials
5. Building materials
6. Ground palettes
7. Map palettes
8. Formulas
9. Figure and asset sizes
10. Bands, budgets and rules
11. Where each technique lives in the code

---

## 1. Grid and scale

| Constant | Value |
|---|---|
| Floor diamond | 32 × 16 px (`TW = 16, TH = 8` half sizes) |
| Projection | `[(x - y)*16, (x + y)*8 - z]` |
| Round-keeping constant | `K = 19.6` z px per cell |
| Reference figure | `PERSON = 29` px |
| Storey | `SH = 30` px |
| Dungeon or hall wall | 44 px (stub 8 px) |
| Doors | 27 px (great 29); `DOORWAY = [.92, 1.2]` people |
| Functional heights | waist .5-.82, head/clear 1.02-1.6 people |
| Device scale | `max(2, round(width/390))` device px per art px |
| UI scale | .8 |
| Zoom [min, max, default] | scene [.8, 3, 1.6], town/hall [.8, 3, .8], map [.5, 4, 1.6]; rests on whole-pixel steps |

## 2. Sun, shadow and light

```
SUN = {x: 1/24, y: .3/24}                   sunPx(z) = [0.467z, 0.433z]   (down-right)
LS (3D props) = (-0.621, -0.186, 0.761)     LD (sprite ray-caster) = normalise(-0.34, 0.56, 0.76)
SHADE = {sun: .4, ao: .5, rgb: [20, 16, 34]}
shadow alpha  A = 1 - (1 - sun*ks)*(1 - ao*ka)   figures ks .34, props .38-.4, buildings .36; ka .5-.62
contact blob  alpha (1 - d)^0.8 * .55, person rx 7 ry 2.6
ambient       night rgb(78,72,102) → day rgb(196,184,164); vault rgb(84,78,102)
map night     multiply rgb(60,70,130) at .55; dusk/dawn rgb(230,150,110) at .22
```
Local lights: see the table in `07-light-shadow-weather.md` section 4.

## 3. Character palettes (4 tones, light → dark)

```
SKIN    #fbe0c0 #f2c49a #d6976c #a8603e      SKIN2 #f6cfa4 #e3a878 #bd7a50 #8a4a2c
SKIN3   #e2ad84 #bf8660 #946044 #64402a      SKIN4 #b88a64 #946a48 #704c32 #4a3020
HAIR    #fff0a0 #f8c048 #d88a24 #9a5414      BLOND #fff6c8 #f6dc7a #d8aa3e #9a7020
BROWN   #a07050 #7a5034 #563420 #382012      GREY  #e8e8ec #c4c4cc #9a9aa6 #6e6e7a
STEEL   #ffffff #dfe6ee #a9b4c4 #6f7a8c #454c5c   PLATE #f2f5f9 #c7d0dc #929daf #636d80 #40485a
SKY     #a8c8f0 #6a9ad8 #3e6aa8 #24427a      CRIM  #e8686a #c03a44 #86202e #55121c
PURP2   #b58ae6 #8a5ccc #62389e #3e2070      ROBE_W #ffffff #ece6da #c9bfaa #9a907c
LEATHER #b98a5c #8e6440 #66462c #452e1c      CLOAKG #7cb46a #4f8a48 #336234 #1f4024
GOLD    #fff4b0 #f8cc50 #d0941e #8a5a10      WOOD  #c68e5a #9c6a3e #744a28 #4a2c16
FIRE    #ffffe0 #fff08a #ffbe48 #f27a2a #c24018
EYE #2a160e   BLUSH #f49a8a   MOUTH #a8503a   OUTLINE seed #3a2418
rarity outfits: rare #9ab4ff #5a78e0 #3448a8 #1c2868 · epic #d6a2ff #a466e0 #7038b0 #461e74
                legendary #ffc878 #f0943c #b85c1c #6e3210 · ancestral #ff9a8a #d83a40 #901a2a #500c18
monsters: GHOUL #b8c8a0 #8fa47a #6a7e58 #48583c · FUR #9a8a74 #7a6a56 #5a4c3c #3c3228 · CHITIN #6a7a5a #4e5c42 #36422e #222a1c
element tints: fire #ff7a3a, frost #8ad0ff, poison #8ae04a, shadow #a070f0
```

## 4. Prop materials (5 tones, light → dark, texture)

```
stone  #e2d8c2 #cdc0a6 #b2a68c #938770 #6e6452 block     marble #ffffff #eeeef2 #d8d8e2 #b4b4c4 #868698
dark   #9a94a0 #837d8b #6e6878 #585262 #3c3644 block     bronze #a8d8bc #7cbc9c #5c9a7e #457a62 #2e5444
gold   #fff2a8 #f2d266 #d8a83a #a87a24 #6e4c14           wood   #c49a6a #a87e50 #8a643c #6c4c2c #46301a grain
oak    #a8805a #8c6644 #704e32 #563a24 #36240e grain     grey   #c8c0b4 #ada69a #918a80 #757068 #524e48 grain
iron   #a4a8b4 #7c808c #5c606c #444852 #2a2c34           steel  #e6eaf2 #c0c6d2 #969cab #6e7482 #484c58
water  #c8eaff #7cc0ec #4c98d0 #3a78b0 #2a5a8c water     tile   #e08a66 #c86c4e #ac563c #8c442e #62301e tiles
oakleaf #8cbe5e #68a046 #4e8436 #3a682a #26481c leaf
flower flecks #f25a6a #f2d266 #ffffff #e86aa8 #9a6ae8 #f29a4a #6ab0f2
burned cloth  r*.62+8, g*.56+6, b*.54+6
```

## 5. Building materials (5 tones: catch-light, body ×3, mortar)

```
stone #dcd0b8 #c8baa0 #b0a288 #94866c #706450      darkstone #8e8894 #78727f #66606e #544e5c #38343e
plaster #f4ead2 #eadec2 #ddd0b2 #c9ba98 #a89a7a    whitewash #ffffff #f6f4ee #eae6dc #d6d0c4 #b8b2a2
brick #d48e6e #bc7256 #a45e46 #884a38 #d8c8b0      logs #c0905c #a07246 #845a36 #644226 #3a2614
timber #70503a #5e4028 #4c321e #3c2616 #2a180c     thatch #e4c87e #ccac62 #b4944e #94763c #6c5428
tile #d67e5c #be6448 #a65038 #88402c #5e2a1e       slate #8e98ac #727c90 #5e687c #4c5468 #323848
snow #ffffff #f0f6fe #dee8f6 #c6d2e8 #9eaccc        copper #8ec6ac #6caa90 #568e76 #42745e #2c5242
greystone #aaa4b0 #8a8490 #7e7884 #726c78 #5a5562  guildslate #545a76 #464c66 #3e425a #2e3144 #24263a
glass #2c3648 (lit) #283244   highlight #8ea6c6   night glass #ffd682 #ffc468 #ffe4a0
shutters #4a7a5a #4a6a9a #9a4a3a #6a5a3a #3a6a6a #7a5a8a   guild banner #2c3a78 / #f2c55e
```

## 6. Ground palettes

```
grass base   #33572a #3c652c #4a7a36 #5a9040 #6fa64a #80b456
grass yellow #3c5626 #4a662c #5b7a34 #6e8e3c #84a246 #98b252     grass blue #2c5030 #355e36 #427242 #4f854e #62995a #76aa68
grass dry    #4e5a30 #5e6a36 #727c40 #87904a #9ca456 #b0b462
flowers #f2e6a0 #e8a0b8 #f0eee4 #a8bce8 #e07a5a #d8c8f0
dirt #5e4c36 #74604a #8a7456 #9a8460 #b09670 #c8ae7e #d4bc8c #e6d2a4    pebbles #6a5e4c #b4ac9c #d8d0c0
cobble (one of 4 per stone) #8a8790 #6f6c75 #55525b ...   grout #2a282d    moss #2e3e24 #3c5228 #4f6a34 #5e7a3c
flag (one of 4) #c9b48e #b49e78 #9a8462 ...   mortar #6e5e48 / #5a4c3a
plank (one of 3) #b07a4a #966236 #7a4c28 ...   gap #4e3018
water #183856 #1c4060 #24506f #2e5f86 #3a6e94 #5a8cb4 #a8d0ec   shallow #2e5a72 #3a6c80 #4a7e8e #6a9aa0 #8eb4b0
```

## 7. Map palettes

```
land grass #3d5a2a #4f7232 #64883c #7d9f4a   wood #22381e #2c4626 #365430 #42623a
sea #14304c #1a3c5e #214a72 #2a5a86 #3a6e9a  river #1d3a58 #27506e #336486 #5f8fb8   road #4a3624 #6a4e32 #86683f #a08254
rock #3e3a46 #57525f #78727e #9c96a2 #c0bac4   snow #b8c2d6 #d8dfee #f2f5fb #ffffff
map outline #1a120c   guild colours #1e2a5a / #e8b04a
clouds fair #ffffff #e4ebf2 #c9d6e2 · rain #d4d8e2 #b6bccb #9ea5b8 · storm #8a8ca2 #6e7088 #5a5c74
```

## 8. Formulas

```
selective outline     empty pixel next to filled; darkest neighbour; k = .5 (filled below), .44 (sides), .34 (filled above)
                      colour = (r*k*.62 + 26, g*k*.58 + 15, b*k*.55 + 10)
3D silhouette         darkest tone × .72, blue × .78 + 6
3D inner seam         two tones darker where the up or left neighbour is farther by > .3
3D light              f = clamp(.7 + .3*ny + .1*nx + .32*nz, .5, 1.1); ×.8 self-shadow; foot ×(.8 + .2*z/7) below 7 px
                      band = f>1.03:0 | >.93:1 | >.8:2 | >.66:3 | else 4
sprite ray-caster     tone = lam>.74:0 | >.5:1 | >.24:2 | >0:3 | else 4; seams darken 55 % toward (20,13,9)
baked light (look C)  rim +.26 figures / +.20 props; shade -.26 / -.22; lower 36 % of figures ≥ 26 px -.1
building faces        lit 1, side .8, back .7; shade cooler: b + (1 - f)*26; foot k = .74 + .26*(z/10)^.75 below 10 px
soft light falloff    GAIN*u²/(1 + KNEE*t²), u = 1 - t², KNEE 1.6, GAIN 1.25, 24 stops at t = (i/24)^1.25
flicker               1 + amp*(.07 sin(8.3t + ph) + .05 sin(13.1t + 1.7ph) + .035 sin(21.7t + 2.9ph) + rand*.035)
walk bob              y -= |sin(t*5.5)|*1.6     lunge x += facing*sin(a/.3*π)*3
```

## 9. Figure and asset sizes

| Thing | Canvas | Anchor | Height |
|---|---|---|---|
| hero, gear layer, townsperson | 26 × 40 | (13, 34) | 28-30 px (children 22) |
| monster biped (older grid) | 24 × 27 | (11, 25) | 24-25 |
| four-legged beast | 30 × 22 | (14, 20) | 18 |
| boss | 30-34 × 44 | (15-17, 40) | 38-41 (drawn at 2x) |
| horse | 46 × 36 | (23, 33) | 31 |
| dog, cat, hen | 20 × 14, 14 × 11, 12 × 11 | | |
| map person | 22 × 28 | (10, 25) | ~10 (3 views, 4 frames at 7 fps) |
| portrait | 16 × 16 crop at (5, 4) | | |
| fist / grip point | (21, 15) | | |

## 10. Bands, budgets and rules

- Density of open ground: road scene .02-.35, town .03-.5, hall .02-.45, dungeon .02-.32.
- Crowd budget on the map: ~4 traveller groups by day, 2 by night, 2 rival parties.
- Town sizes (cells): capital 140, port 122, town 90, village 58; square capital 20 × 15, town 13 × 10, village 9 × 7.
- Lamps 7 apart on main streets, 11 on side streets; avenue trees 5 apart.
- Caches: props 4 M px, buildings 6 M, ground 6 M + 10 M, lit sprites 2.5 M; paint budget ~6-7 ms per frame.
- See-through alpha .38 over the player's characters; roof fade open 3/s, close 1.6/s.

## 11. Where each technique lives in the code

| Technique | File |
|---|---|
| sprite toolkit, palettes, outline, atlas | `tools/art/sprites.py`, `heroes3.py`, `heroes4.py`, `townsfolk.py`, `monsters.py`, `gear5.py` |
| sprite ray-caster | `tools/art/polish.py` |
| 3D props, materials, turns | `src/view/propart.js` |
| buildings | `src/view/buildart.js` |
| ground | `src/view/ground.js` |
| baked light, cast shadows | `src/gfx/depth.js`, `src/gfx/shade.js` |
| soft light | `src/view/lightcast.js` |
| weather, clouds | `src/view/weather.js`, `src/view/realmmap.js` |
| map art, dioramas, vessels | `src/view/realmart.js` |
| catalogue, placer, rules, scale | `src/world/catalogue.js`, `src/world/place.js`, `src/world/rules.js` |
| town planning | `src/view/citymap.js` |
| world checks | `tools/police/world.mjs` |
