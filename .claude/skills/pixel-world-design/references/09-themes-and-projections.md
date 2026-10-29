# Themes and projections

How to carry the design language to any theme and any camera. The method stays; the vocabulary changes.

Contents
1. What stays and what changes
2. The theme sheet (fill this in first)
3. Theme packs
   3.1 Medieval fantasy (the worked example)
   3.2 Desert and oasis
   3.3 Arctic and northern
   3.4 Clean sci-fi (stations, ships, colonies)
   3.5 Cyberpunk city
   3.6 Post-apocalyptic
   3.7 Gothic horror
   3.8 Tropical and island
   3.9 Steampunk and industrial
4. Projections
   4.1 2:1 isometric
   4.2 3/4 top-down
   4.3 Pure top-down
   4.4 Side view
5. Re-theming an existing asset set step by step

---

## 1. What stays and what changes

| Stays (the method) | Changes (the vocabulary) |
|---|---|
| one light direction for every renderer | the light's colour, height and the shadow hue |
| ramps of 4-5 tones, hue-shifted, no black | the ramps themselves (~15-25 per game) |
| banded light on solids; edge-in shading on sprites | texture step rules (panels, rivets, ripples) |
| coloured selective outlines; seams; glows outside ramps | the emissive colours and their kinds |
| two shadows for everything; soft local lights | the light sources (flames, neon, strip lights) |
| reference figure and a scale table in people | the reference figure (citizen, trooper, robot) |
| props as solids built like the real thing | the construction vocabulary (planks and stones → plates and rivets) |
| four facings, facing rules, the placer | what faces what (stalls → kiosks, carts → hover-carts) |
| settlements planned as growth | the plan (gates and squares → docks, concourses, atria) |
| states as transformations | the states (burned → blasted, ruined → derelict, powered off) |
| quality checks and the polish sweep | the failure catalogue for the theme |

## 2. The theme sheet (fill this in first)

Before drawing anything for a new theme, write one page:
1. **Era and mood** in one sentence ("a sun-bleached caravan city at the edge of salt flats").
2. **Light**: sun colour and height, shadow hue, night ambient, the main local light kinds.
3. **Palette**: 15-25 named ramps (skins, hair, 4-6 cloth or paint colours, 3-4 building materials, 2 metals, foliage,
   ground, water, 1-3 emissives, outline seed, shadow colour). Generate with `scripts/ramps.py`.
4. **Reference figure**: height in pixels, head ratio, silhouette rules for the main roles.
5. **Construction vocabulary**: what things are made of and how they join (rivets, lashings, mortar, welds).
6. **Signature details**: 5-8 things that make the place *this* place (prayer flags, cable bundles, salt crust).
7. **Landmark ladder**: the centrepiece by settlement size (well → cistern → fountain → monument).
8. **Biome table**: trees, undergrowth, forest and waterside mixes, town plantings.
9. **States**: what new, worn, ruined, damaged and seasonal look like here.
10. **Failure catalogue**: the 5 ways assets in this theme usually go wrong.

## 3. Theme packs

Each pack lists the vocabulary to swap in. Starter ramps for every pack ship in `scripts/themes/*.json`.

### 3.1 Medieval fantasy (the worked example)

- Light: a warm cream sun high at the upper left; cool violet shadows `rgb(20,16,34)`; night blue-violet; flames,
  candles, lanterns, hearths.
- Palette: pastel lights, warm earths, saturated dyes (guild blue, crimson, gold), verdigris bronze, grey stone and
  slate, honey thatch.
- Construction: timber framing on stone plinths, ashlar in courses, tile and slate roofs, thatch, wattle, iron straps.
- Signature: market crosses, wells, inn signs, burgage yards, churchyards with yews, banners, smoke from chimneys.
- Landmark ladder: well → cross → roofed market cross → fountain → grand fountain.
- See `11-worked-example-ironquill.md` for exact values.

### 3.2 Desert and oasis

- Light: a harsh, high white-gold sun; short, dark, **strongly blue** shadows; a deep cool-blue night; braziers and
  lanterns of pierced brass throwing patterned light.
- Palette: sand, ochre, terracotta, sun-bleached linen, **indigo** and saffron dyes, turquoise tile, brass, palm green;
  whites very close to the sun colour.
- Construction: mud brick and adobe with rounded edges (soft goods technique: cylinders clipped by slabs), flat roofs
  with parapets, domes, wind towers, arches, carved wooden screens, awnings of striped cloth on poles.
- Figures: wraps, kaftans, layered veils, turbans, sandals; rank by indigo dye and silver.
- Props: water jars, cisterns, caravan camels, palanquins, rug stalls, spice sacks in cones, hookahs, tents.
- Ground: dune ripples, cracked earth (Voronoi), salt crust, oasis water with reeds; palms, scrub, acacia.
- Landmark ladder: well → cistern → tiled fountain → great domed fountain.
- Weather: heat shimmer, sandstorms (tinted drifting dither), cold clear nights.
- Failure catalogue: everything one beige (separate materials by hue, not just value); adobe drawn with sharp
  corners; shadows too warm.

### 3.3 Arctic and northern

- Light: a low sun, very long shadows; blue snow shade; aurora as a sky emissive; fire as the only warm light.
- Palette: snow whites with blue shadows, dark tarred wood, fur browns, bone, iron; accents of red cloth and ember
  orange.
- Construction: log walls, turf roofs, steep snow-laden roofs with icicles, stone longhouses, ice blocks.
- Figures: parkas, fur hoods, mittens, goggles; rank by carved bone and bead.
- Props: sleds, dog teams, fish racks, drying hides, ice holes, snow-covered barrels.
- Ground: wind-packed ridges, ice with crack lines, snow drifts against walls, frozen rivers.
- Failure catalogue: white on white with no value structure; snow without blue shade; missing footprints.

### 3.4 Clean sci-fi (stations, ships, colonies)

- Light: cool white strip lights with hard edges; emergency red; monitor glow; for colonies, an alien sun colour.
- Palette: off-white panels, gunmetal, desaturated mid tones, **one or two emissive colours** (cyan, amber).
- Construction: panels with seams and rivets (texture rule), chamfered edges, pipes and conduits as rods, grilles,
  hatches, bulkhead doors 1.1-1.3 people high.
- Figures: jumpsuits, plate, harnesses, helmets with visors (a glowing band instead of eyes); rank by stripes and
  insignia.
- Props: crates and cargo pods (box builders), terminals, vending machines (face the corridor), hover-carts (the cart
  pattern on skids), drones, plants in hydroponic racks.
- Ground: deck plates (Voronoi or a grid with jitter), hazard stripes as a road line, grime near walls, coolant leaks.
- States: damaged = panels missing in whole panels, scorch round breaches, exposed frames; powered off = emissives
  dark.
- Failure catalogue: everything grey (give materials hue); emissives inside ramps (they stop popping); noisy greebles
  instead of structure.

### 3.5 Cyberpunk city

- Light: a dark ambient; **neon** in 2-3 colours (magenta, cyan, acid yellow) as lines of flame points; screens; wet
  reflections; smog with emissive underglow.
- Palette: desaturated darks, wet asphalt, rain blue; **neon ramps used only for glow pixels**; skin under neon tinted.
- Construction: megablocks, stacked containers, sheet metal, cable bundles (sagging rods), signage, AC units, fire
  escapes.
- Figures: jackets, coats, hoodies, caps, visors; implants as glow pixels; rank by chrome and corporate badges.
- Props: noodle stalls and kiosks (face the street), vending machines, holo-signs, bikes, trash drifts.
- Ground: wet pavement with neon reflections, cracked tarmac, manhole and grate decals, puddles.
- Weather: constant drizzle, steam from vents, smog.
- Outline: bias toward the ambient (magenta-violet), or rim-light outlines on dark silhouettes.
- Failure catalogue: neon everywhere (it stops being special); no value structure in the darks; flat signs.

### 3.6 Post-apocalyptic

- Light: a dusty, hazy sun; brown-grey shadows; fires in barrels; rad-green glow if radiation is a theme.
- Palette: rust, dust, faded paint, sickly green, bone; accents of hazard yellow.
- Construction: scrap patchwork, corrugated sheet, sandbags, tyres, ruined concrete with rebar.
- Figures: patched layers, scrap armour, gas masks, goggles; rank by trophies and paint.
- States: everything is "ruined"; restoration (clean patches, new paint) is the growth.
- Failure catalogue: per-pixel grime noise (use structure: dents, missing panels, rust blooms at seams).

### 3.7 Gothic horror

- Light: candles, lanterns and moonlight only; deep blue nights; fog everywhere; a sickly moon-green accent.
- Palette: cold greys, deep purples, bone, dried-blood red, wet black stone.
- Construction: tall narrow buildings, pointed arches, gargoyles, iron railings, crooked timber.
- Figures: frock coats, cassocks, tricorns, veils; lanterns carried; rank by silver and lace.
- Props: gallows, coffins, gravestones, wrought-iron fences, carriages, braziers.
- Failure catalogue: too dark to read (keep value structure; light the focal areas).

### 3.8 Tropical and island

- Light: a bright high sun, teal shadows, warm sunsets; torches and lanterns.
- Palette: lush greens, turquoise water, coral, white sand, hibiscus red, parrot colours.
- Construction: stilts, bamboo lashings, palm thatch, woven walls, outrigger canoes.
- Ground: sand with shells, shallow lagoons, coral, mangroves; palms, ferns, flowering shrubs.
- Failure catalogue: oversaturated everywhere (keep pastel lights, deeper teal shadows).

### 3.9 Steampunk and industrial

- Light: gas lamps, furnace glow, smog-filtered sun.
- Palette: brass and copper (verdigris in shadow), soot black-brown, brick red, steel.
- Construction: riveted plates, pipes and valves (rods with collars), gears, chimneys and smokestacks, glass domes.
- Props: steam carts, boilers, cranes, gantries, airship moorings.
- Animated anchors: steam from valves, smoke from stacks, turning gears.

## 4. Projections

### 4.1 2:1 isometric
- Three planes (top, front-left, front-right); sort by `x + y`; slice wide things into tile-wide strips.
- Two visible walls; cut the near walls away indoors.
- Four facings, of which two show fronts.

### 4.2 3/4 top-down
- Tops dominate: make the top the mid tone with a thin lit rim and dark rim; fronts are a band below.
- Sort by the foot line (y); slice tall things by rows.
- Characters: keep the head larger; 4 views (or 3 with mirroring); walk cycles help.
- Shadows: a short offset down-right of the silhouette; contact shadows still essential.
- Light from the top of the screen, slightly left.

### 4.3 Pure top-down
- Only tops are seen: depth comes from cast shadows, contact shadows and rim light on edges.
- Height is read from shadow length and size; give tall things a slight lean or a lit edge.
- Characters seen from above: shoulders and head; animate with arm and leg swings.

### 4.4 Side view
- Fronts dominate; the top is a 1-2 px lit lip.
- Sort by layer, then x; parallax for depth.
- Characters need real walk frames (a bob alone reads badly in profile); profile faces.
- Shadows drop onto the floor plane below and behind; contact shadows under feet.
- Light upper left or upper front; rim light the silhouette against busy backgrounds.

## 5. Re-theming an existing asset set step by step

1. Write the theme sheet (section 2).
2. Generate the ramps; map every old material name to a new one.
3. Swap part functions for figures (garments, hats, held items, rank accessories) and keep the bodies.
4. Swap construction builders for props (planks → plates, rope → cable), keeping the recipes' structure.
5. Rewrite texture step rules for the new materials.
6. Re-declare the light kinds and their schedules.
7. Re-make the landmark ladder and the biome table.
8. Re-run the placer with the same rules; adjust facing rules for new kinds.
9. Run the quality gate (`10-quality-and-review.md`) and a polish sweep.
