# Light, shadow, life, weather and time

The layers that make a pixel world feel lit and alive: grounded shadows, soft local lights, flicker, smoke, weather
above and below ground, clouds and the day's cycle.

Contents
1. Two shadows for everything that stands
2. Shadow fields, one shadow colour
3. Soft local light (area lights, not rings)
4. Light from props: what to declare
5. Shadows thrown by local lights
6. Emissives after the multiply
7. Fire, flicker, embers and smoke
8. Small cyclic life
9. Weather above ground
10. Weather felt below ground
11. Clouds
12. Time of day
13. Theme transfer
14. Checklist

---

## 1. Two shadows for everything that stands

Every standing thing (person, animal, prop, tree, building) gets:
1. A **cast shadow**: directional, soft-edged, about 35-40 % dark, falling away from the sun (tells light direction
   and height).
2. A **contact shadow**: non-directional, darkest right at the base, a few pixels wide (makes it sit *on* the ground
   instead of floating).

Plus a slightly darker foot on its own sides. Missing contact shadows are the most common reason assets look "painted
on" (the user's words for the flat first version of the Guild Quarter).

| Thing | Contact shadow (Ironquill) |
|---|---|
| person | an ellipse rx 7, ry 2.6 px, alpha `(1 - d)^0.8 * .55`, centred under the feet, 1 px toward the shadow side |
| prop sprite | an ellipse `rx = base half width + 1.5`, `ry = max(1.6, rx*.42)` |
| 3D prop | an AO field `1 - z/14` under every part lower than 14 px, blurred r 2 |
| building | the footprint grown by .2 cells, blurred r 2 |
| map figure | a 6 px wide strip |

Cast shadow for a sprite: move each opaque pixel by its height above the anchor along the sun vector
(`X = x + hg*kx, Y = ay - 1 + hg*ky`), blur (r 1, 2 passes). For a 3D model: a sun ray from each ground point toward
the light, hitting any solid taller than 1 px. For a building: the convex hull of its shadow volume.

## 2. Shadow fields, one shadow colour

- Shadows are **alpha fields**, blurred, in **one cool shadow colour** laid over the ground (Ironquill
  `rgb(20, 16, 34)`), so the ground's own colour shows through. Never paint black shapes.
- Combine sun and contact like light through two filters: `A = 1 - (1 - sun*ks)*(1 - ao*ka)` (ks .34-.4, ka .5-.62).
- Shadow strength fades at night (moon shadows are fainter), and with a building's opening alpha.
- Side view: the shadow is a drop onto the floor plane below. Top-down: a short offset of the silhouette.

## 3. Soft local light (area lights, not rings)

The first lighting looked like "a set of rings of different brightness"; the user asked for "soft, like ray tracing".
What fixed it:
- **Ray-cast each light on the gameplay grid** (about 120 rays, DDA through cells, stopping at walls and opaque
  props). Mark stop points on walls so wall *faces* get lit up to their height.
- **Treat each light as a small disc**: cast from n points spread over the flame (a Vogel disc,
  `r = rad*sqrt((i + .5)/n)`, `angle = i*2.399963`), each lighting what it sees with a 1/n share: real penumbrae.
- **Falloff with a knee, eased to zero**, laid through many gradient stops (24, at `t = (i/24)^1.25`):
  `GAIN*u²/(1 + KNEE*t²)` with `u = 1 - t²`, KNEE 1.6, GAIN 1.25. Squash pools vertically (×.62) to sit on the floor.
- **Bounce**: about 10 % of the light as an unshadowed pool at .75 of the reach.
- Composite a low-resolution light buffer (~260 px across), scaled up smoothly, with **multiply**, after an ambient
  fill.
- **Static lights are baked** (more points, blurred) and cached; **moving lights** (a torch bearer, a fireball, a
  lantern) are cast each frame from fewer points, with a budget (8 at full quality).
- Open daylit scenes are lifted (`255 - (255 - v)*k`) so they are never vignetted; keep darkness and light rings for
  dungeons and night raids only.

## 4. Light from props: what to declare

A light-emitting prop declares four things in data:
1. **where the flame is**: its height on the model (lamp 37 px, lantern 40, candles 26, a hearth 10, a campfire 8);
2. **what kind**: colour, reach, strength, flame radius, flicker;
3. **when it is on**: always, dusk to dawn, daytime (an oven);
4. **what it lights**: the light system, not the sprite (the model carries a self-lit glow material at the flame).

| Source | Reach px | Colour | Strength | Flame radius (cells) |
|---|---|---|---|---|
| party torch | 240 | 255,214,160 | .94 | .3 |
| candle | 70 | 255,180,110 | .75 | .12 |
| lamp | 80 | 255,200,130 | .8 | .14 |
| hearth | 110 | 255,150,70 | 1 | .38 |
| fire, brazier | 95 | 255,150,70 | .9 | .3 |
| wall torch | 78 | 255,150,70 | .8 | .2 |
| camp fire | 120 | 255,160,80 | 1 | .4 |
| fireball | 70 | 255,140,50 | .85 | .15 |
| spell cast | 84 | the spell's colour | ≤ .9 | .12 |

Street lamps go on a lamplighter's round at dusk. Flames must sit exactly on their torches and lanterns.

## 5. Shadows thrown by local lights

In the dark (and outdoors from dusk), each unit and solid prop finds the strongest one or two lights that see it and
stretches a soft radial blob **away from each light** (length grows with distance, alpha with the light's strength;
the second light at ×.55). Every light source then casts shadows, as the user asked.

## 6. Emissives after the multiply

Draw flames, glows, embers, lit windows, projectiles and effects **after** the light multiply, additively, so they
glow in the dark. Lit windows at night recolour exactly the glass pixels and add a soft spill round them.

## 7. Fire, flicker, embers and smoke

- **Flicker** from three incommensurate sines plus noise, a phase per fire:
  `1 + amp*(.07 sin(8.3t + ph) + .05 sin(13.1t + 1.7ph) + .035 sin(21.7t + 2.9ph) + rand*.035)`.
- Flame frames (3) at 8-10 fps offset per fire; torches lean 1-2 px in a draft.
- **Embers**: 1 px particles rising (vy −10..−24), swaying, living .6-1.5 s, coloured by age `#fff0a0 → #ffb040 →
  #d0502a`, capped (90).
- **Smoke**: 9-11 puffs rising ~44 px, drifting sideways, radius 2.2 → 9, alpha `(1 - t)² * .7`; grey for homes,
  black for forges, white for steam. Fresh fire smoke is dark and full, later a pale thread.
- Fire always flickers. Never a static flame.

## 8. Small cyclic life

"Alive" comes from many small cyclic motions at **incommensurate rates with per-instance phase**, so nothing pulses
in sync: fountain droplets on parabolas, birds pecking and flying off every ~23 s, banners waving, chimneys smoking
(not all of them), animals wandering, people at their activities, leaves falling in autumn.

## 9. Weather above ground

- Rain only on **open** cells: not under roofs, not behind building strips. Drops live in world cells so they stay put
  when the camera moves (up to ~420), length 3/5/7 px and slant by strength, 2 px splashes, puddles with rain rings in a
  downpour.
- Heavy rain sends people under cover and slows travel; overcast tints by strength (.06 / .12 / .20).
- Storm flashes (`rgba(230, 236, 255, flash*.9)`), drifting cloud shadows (`rgba(16, 18, 32, .10)` ellipses).
- Snow, heat shimmer, sandstorms (a tinted drifting dither) and smog for other themes.

## 10. Weather felt below ground

Never rain indoors: underground, weather is **felt**:
- drips (7 % of floor cells get a puddle with a sheen; drops fall every 1.2-3 s and splash);
- floods (rooms tinted blue, ripple dashes, rings round anyone wading);
- fog and mist (a tileable dithered texture in two parallax layers, clearing in a banded ellipse round the party's
  light), which limits vision in marshes;
- ash (falling flakes and rising embers), frost (rime along wall bases, icy flags, visible breath), drafts (dust
  threads; torches lean).
Each with a faint screen tint.

## 11. Clouds

The user's reference: **compact, never a long sausage, about twice as wide as tall**; one big dome off-centre; smaller
puffs stepping down on either side, each overlapping the last by about half; a low tapering wisp trailing off one end;
a **flat base**; crisp edges and few tones: a white body, a pale shade band along the base (scalloped, rising under
each base puff, with a checkered step row), and thin curl lines only where one puff sits in front of another.

- Fair `#ffffff / #e4ebf2 / #c9d6e2`; rain `#d4d8e2 / #b6bccb / #9ea5b8` with dithered rain shafts thinning
  downward; storm `#8a8ca2 / #6e7088 / #5a5c74`. **Grey only in rain or storm.**
- Width 40-110 px by weather; the cloud's own shadow at alpha .16 offset on the ground; drawn at .9-.95 alpha; drift
  4 px/s (storm 9); counts by weather (clear 4, cloudy 12).

## 12. Time of day

An ambient colour multiplied over the scene: night `rgb(78, 72, 102)` (blue-violet) to day `rgb(196, 184, 164)` (warm
cream), easing 5-7 h and 18-21 h; dimmer and cooler in rain and storms. On overview maps: night multiplies
`rgb(60, 70, 130)` at .55, dusk and dawn `rgb(230, 150, 110)` at .22; windows light up (one in five dark).

## 13. Theme transfer

- **Cyberpunk**: light sources become neon tubes (flame points along a line), screens and signs in cool and magenta
  colours, no flicker or a stutter, always on; wet ground reflects them; constant drizzle; smog clouds with emissive
  underglow from the city.
- **Sci-fi interior**: strip lights with a hard edge, emergency red at night, holograms as emissive with scanlines.
- **Desert**: a harsh high sun (shorter, darker, bluer shadows), heat shimmer, sandstorms, cool blue night, fire as
  the only warm light.
- **Gothic horror**: candles, lanterns and moonlight only; deep blue nights; fog everywhere.
- **Arctic**: low sun, very long shadows, blue snow shade, aurora as a sky emissive.

## 14. Checklist

- [ ] Every standing thing has a cast shadow and a contact shadow, in one shadow colour.
- [ ] Shadows are blurred alpha fields, never black shapes.
- [ ] Local lights are discs with penumbrae, falloff with a knee, many stops; no rings.
- [ ] Light-emitting props declare flame height, kind, schedule.
- [ ] Every light source throws soft shadows from people and solid props at night.
- [ ] Emissives drawn after the multiply.
- [ ] Fire flickers; smoke rises; life cycles out of sync.
- [ ] Rain only on open ground; underground weather felt, never seen falling.
- [ ] Clouds compact with a flat base, grey only in rain.
- [ ] Ambient cycles day to night with the weather.
