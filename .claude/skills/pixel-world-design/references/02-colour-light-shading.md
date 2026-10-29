# Colour, ramps, light, shading and edges

The rules that make thousands of separately drawn things look like one world: one light, a disciplined palette,
banded shading, coloured outlines and glows that read as emitted.

Contents
1. One light for the whole world
2. Ramps: the unit of colour
3. Hue shift: warm lights, cool shadows
4. A theme is a set of ramps
5. Banded shading: quantise light before colour
6. Edge-in shading for hand-drawn sprites
7. Baked light as a post-process (rim light, rim shade, grounded lower third)
8. Textures step along the ramp
9. Outlines: selective, coloured, light-aware
10. Seams between overlapping parts
11. Glow and emissive pixels
12. Dithering: where it belongs and where it does not
13. States as tints, not art
14. Checklist

---

## 1. One light for the whole world

Pick one light direction and use it in every renderer: hand-drawn sprites, ray-cast props, rasterised buildings,
ground relief, cast shadows, map icons. This, more than any palette, is what makes a scene cohere.

| Projection | Recommended key light | Shadows fall |
|---|---|---|
| Iso 2:1 | upper left, high | lower right on screen |
| 3/4 top-down | top of screen, slightly left | down and slightly right |
| Side view | upper left or upper front | onto the floor plane below, behind |

Ironquill's one sun:
```
SUN = {x: 1/24, y: .3/24}                 # tiles of shadow per pixel of height
sunPx(z) = [(SUN.x - SUN.y)*16*z, (SUN.x + SUN.y)*8*z] = [0.467z, 0.433z]   # screen px, down-right
LS (toward the sun, 3D props) = normalise([-K/24, -.3K/24, 1]) = (-0.621, -0.186, 0.761)
```
A 29 px person's shadow tip lands about 13.5 px right and 12.6 px down.

**Mirroring flips light.** If a sprite is mirrored to face left, bake its light *after* the mirror (keep a separate
cached lit copy per mirror) so the lit side stays on the left. For 3D models, rotate the geometry and re-light; never
mirror a lit image.

## 2. Ramps: the unit of colour

A **ramp** is a short list of tones for one material, lightest first. Never pick colours freely per pixel; pick a
ramp and an index.

| Material type | Tones | Roles |
|---|---|---|
| Skin, cloth, hair, wood, leather | 4 | light, mid, shade, deep |
| Polished metal | 5 | specular (near-white), light, mid, shade, deep |
| Stone, roofs, building materials | 5 | catch-light, three body tones, groove/mortar |
| 3D-rendered props | 5 | one per light band |
| Ground | 3 per stone or 6-8 per field | lit, mid, shade per unit; continuous fields for grass and sand |

Rules:
- **The darkest tone is never black.** Ironquill's darkest metal is `#2a2c34`; eyes and outlines use a warm
  near-black (`#2a160e`, `#3a2418`).
- Lightest tones of a bright, cartoony world are high-value pastels (`#fbe0c0` skin, `#a8c8f0` sky cloth, `#fff4b0`
  gold).
- Keep ~15-25 named ramps for a whole game. More ramps means less coherence.

## 3. Hue shift: warm lights, cool shadows

Shadows are not darker versions of the colour; they rotate in hue toward the shadow colour (cool, purple-blue under a
warm sun) and lights rotate toward the light colour (warm cream). Examples from Ironquill:

```
SKIN  = ['#fbe0c0', '#f2c49a', '#d6976c', '#a8603e']           # cream → peach → terracotta → red-brown
STEEL = ['#ffffff', '#dfe6ee', '#a9b4c4', '#6f7a8c', '#454c5c']  # white → blue-grey → slate
LEAF  = (yellow-green → blue-green)                             # foliage cools in shadow
SLATE = ['#98a2b6', ..., indigo]                                # roofs go blue-grey → indigo
STONE = ['#e2d8c2', '#cdc0a6', '#b2a68c', '#938770', '#6e6452'] # warm cream → olive-brown
BRONZE= ['#a8d8bc', '#7cbc9c', '#5c9a7e', '#457a62', '#2e5444'] # verdigris, not brown: weathered bronze is green
```

Buildings in shade go darker **and bluer**: `colour × f, blue + (1 - f) × 26` for f < 1. The universal shadow colour
is a cool violet-black `rgb(20, 16, 34)` laid with alpha, so the ground's own colour shows through.

Invert the shift for cold-lit worlds (a sci-fi station under white-blue light: cool lights, warm shadows from
bounced orange emergency lighting), or tint shadows with the scene's ambient (magenta under neon, warm in a desert
interior lit by bounce from sand).

## 4. A theme is a set of ramps

Re-theming a game is mostly re-choosing ~15-25 ramps while keeping the method: 4-5 tones, hue-shifted, no black.

| Theme | Ramp character | Shadow hue | Accents |
|---|---|---|---|
| Medieval fantasy | warm earths, bright pastel lights, saturated cloth dyes | cool violet | gold, crimson, guild blue |
| Desert | sand, ochre, terracotta, sun-bleached cloth, hot near-white lights | strong cool blue | indigo dye, turquoise, brass |
| Arctic | snow whites with blue shadows, dark wood, fur browns | deep blue | aurora green, ember orange |
| Sci-fi (clean) | off-white panels, gunmetal, desaturated mid tones | cool grey-blue | one or two emissive colours (cyan, amber) |
| Cyberpunk | desaturated darks, wet asphalt, rain-blue | magenta-violet | 2-3 neon ramps used *only* for glow pixels |
| Post-apocalyptic | rust, dust, faded paint, sickly green | brown-grey | hazard yellow, rad green |
| Gothic horror | cold greys, deep purples, bone, dried blood | blue-black | candle amber, sickly moon green |
| Tropical | lush greens, turquoise water, coral, sand | teal | hibiscus red, parrot colours |

The `scripts/ramps.py` tool generates hue-shifted ramps from a base colour and ships starter palettes for these.

## 5. Banded shading: quantise light before colour

For anything rendered from geometry (3D props, buildings, map relief), compute a light factor from the surface
normal, **quantise it into a few bands, then pick the ramp tone for the band**. No gradients on the model.

Ironquill's 3D props:
```
f = clamp(.7 + .3*n_y + .1*n_x + .32*n_z, .5, 1.1)        # an artist's diffuse: top and front-left bright
if facing away from the sun, or another part blocks the sun: f *= .8     # self-shadow is a flat step
if near the ground (z < 7 px) on a side face: f *= .8 + .2*z/7           # a darker foot
band = 0 if f > 1.03 else 1 if f > .93 else 2 if f > .8 else 3 if f > .66 else 4
colour = ramp[band] (then the texture nudges the band ±1)
```
For a plain box this gives **top = tone 1, front-left = tone 3, front-right = tone 4**; a sphere reads top-left
highlight to bottom-right core shadow with no gradient.

**Three readable planes** (top light, one side mid, the other side dark) are the core of every pixel-art solid in
any theme. For top-down, the top dominates (make it the mid tone with a thin lit and dark rim); for side view, the
front dominates and the top is a 1-2 px lit lip.

Buildings use the same idea with face factors: the lit front ×1, the side ×.8, back faces ×.7, roof slopes .68-1
by orientation (the slope facing the eye 1, the far one .72).

## 6. Edge-in shading for hand-drawn sprites

For sprites drawn from shapes (characters, small props), shade each shape's pixel region:
- a pixel with no neighbour above or to the left inside the region → the light tone;
- a pixel with no neighbour below or to the right → the dark tone;
- otherwise the mid tone.

Each part gets its own 1 px rim, so a figure reads as chunky and solid at 30 px with zero gradients. Choose the tone
triple by depth: normal (0, 1, 2); behind the body (1, 2, 3); hard and shiny (0, 1, 3). See
`03-people-and-creatures.md` for code.

## 7. Baked light as a post-process

Apply a consistent light to *finished* sprites automatically, so artists can draw flat-ish and the engine guarantees
the look. Ironquill's "look C" pass on every sprite (cached, per mirror):
- **Rim light**: the first non-outline pixel in from a top or left edge, tinted toward white (+.26 figures,
  +.20 props).
- **Rim shade**: the first non-outline pixel in from a bottom or right edge, toward black (-.26 / -.22).
- Outline pixels (luminance < 42) are kept as they are.
- **Grounded lower third**: figures 26 px or taller darken every non-outline pixel below 64 % of their height by 10 %
  (the legs sit in the body's own shade).
- **Walls darken toward their foot** in bands (-.07 from half height, -.14 from 68 %, -.22 from 84 %).
- **Floor stones** get a faint bevel (+.1 on the top-left edge, -.12 bottom-right).
- **Weapons and effects are left alone** so they stay crisp against the body (a dark edge on a blade reads as dirt).

## 8. Textures step along the ramp

A texture must never introduce new colours: it **nudges the tone index by ±1** using a hash of the world position.
This keeps a material's palette tiny and texture subordinate to form. Ironquill's step rules:

| Texture | Rule |
|---|---|
| block (stone) | tops: a grid every 7/16 tile one tone darker, 25 % stones lighter; sides: courses 5 px, joints every 8 px, offset half a stone on alternate courses, 20 % stones lighter |
| grain (wood) | streaks along the length; 16 % of cells a tone darker |
| straw / thatch | diagonal strands; 22 % darker, 10 % lighter |
| bands | horizontal bands every 3 px (bound straw, hives) |
| tiles (roofs) | courses 3 px, a dark line per course, 20 % tiles darker, half offset |
| leaf | 2x2 clumps: 20 % darker, 14 % lighter |
| soil | 20 % speckle darker |
| brick | courses 3 px, joints every 6 px, offset 3 |
| water | 8 % sparkle at tone 0, 22 % a tone lighter |
| rough (weathered stone) | 8 % pits darker, 5 % grain lighter |
| birch bark | lenticels: 20 % jump 3 tones, 10 % +1 |
| flowers | 42 % of up-facing pixels become a flower colour |

New themes write new step rules (panel seams and rivets, scanlines, rust bloom, sand ripples); the painter stays.

## 9. Outlines: selective, coloured, light-aware

A black outline flattens everything into stickers. Use a **selective, coloured outline**: each outline pixel takes a
deep shade of the colour it wraps, lighter on the lit side, darker underneath.

For hand-drawn sprites (grown 1 px outside the shape):
```
for each empty pixel next to a filled one:
    look at its 4 neighbours; weight by position: filled BELOW it (this is a top edge) k = .5;
        left/right k = .44; filled ABOVE it (an underside) k = .34
    take the darkest neighbour by luminance (r*.3 + g*.59 + b*.11) and its k
    outline = (r*k*.62 + 26, g*k*.58 + 15, b*k*.55 + 10)        # a warm bias: red > green > blue
```
Worked colours: on skin `#f2c49a` the top edge is `#654734`, sides `#5c412f`, underside `#4d3526`; on plate
`#c7d0dc`: `#574b46` / `#50443f` / `#433833`.

For 3D-rendered props: the silhouette pixel is the material's darkest tone × .72 with blue lifted
(`b × .78 + 6`): a cool, hue-kept outline (deep green round leaves, deep brown round stone).

Adapting it:
- Bright cartoon style: push the outline darker.
- Dark sci-fi palette: use the outline sparingly or as lighter rim lines; bias the offset toward the ambient hue
  (+10, +18, +30 for a cold blue world).
- Thin parts (spokes, hoops, stripes, inner boards, grass blades) get **no outline** (`noLine`), or they turn into
  black lines.
- Overlays in a paper doll are outlined only where they leave the body's silhouette.
- On overview maps a single warm near-black outline (`#1a120c`) is acceptable, with thin held items drawn *after* the
  outline so they stay thin.

## 10. Seams between overlapping parts

Where a nearer part passes in front of a farther one, darken the farther part's pixels along the edge (one-sided,
on the side away from the light): two tones darker in its own ramp (3D props), or toward a deep brown at 55 %
(the sprite ray-caster). Without seams, heaps of things (a woodpile, a pile of sacks, a tree's clumps) merge into a
blob. Seams are what make "a heap of things" read as a heap.

## 11. Glow and emissive pixels

- Emissive materials (fire, embers, neon, runes, eyes, screens) **skip lighting and outlines** and **do not seed
  outlines** on their neighbours. Mark them in a no-outline set.
- Keep emissive colours **out of the material ramps** so they always pop.
- Fire flickers between 3 tones by hash (30/40/30 %); neon may be steady or stutter.
- One emissive pixel in a dark socket is the strongest "alive" signal at small sizes.
- Light from an emissive belongs to the light system (colour, reach, flicker, schedule), not to the sprite. Draw
  emissive sprites and glows **after** the darkness multiply so they glow at night.

## 12. Dithering: where it belongs and where it does not

- **No dithering on sprites or tiles**: it reads as noise at 1x and breaks under scaling.
- Use an ordered (4x4 Bayer) dither only for **steps within a continuous field** (ground tone changes, fog density,
  rain shafts, cloud shade bands), where a 1-tone step would band.
- Soft gradients live only in separate layers that are blurred and scaled anyway (light, shadow, fog).
- The legacy hard cast shadow (every other pixel) looks dated; use a blurred alpha field.

## 13. States as tints, not art

Element, poison, frozen, enraged, hit flash, burned, powered off: apply as runtime tints or material swaps over the
existing art. Ironquill tints a monster's layers at 30 % alpha with its element colour plus a soft glow at the
chest, flashes the whole silhouette white for .12-.22 s when hit, and derives burned/ruined props by swapping
materials (wood → char, cloth → scraps) and removing parts. One drawing then covers every state.

## 14. Checklist

- [ ] One light direction in every renderer; shadows all fall the same way.
- [ ] Every colour comes from a named ramp; 4 tones (5 for metal or rendered solids).
- [ ] Ramps hue-shift toward light and shadow colours; nothing is pure black.
- [ ] Rendered solids use banded light (three planes clearly distinct).
- [ ] Hand-drawn sprites use edge-in shading per part.
- [ ] Baked rim light and rim shade after mirroring; weapons and effects untouched.
- [ ] Textures only step ±1 along a ramp.
- [ ] Outlines selective and coloured; thin parts unoutlined; seams between overlapping parts.
- [ ] Emissives outside ramps, unoutlined, drawn after the light pass.
- [ ] No dithering on sprites.
