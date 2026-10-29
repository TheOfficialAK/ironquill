# Quality and review

How to know an asset is finished, how to find the ones that are not, and how to keep a growing art set consistent.
Taste becomes tests wherever it can; the rest is a disciplined look.

Contents
1. The review loop
2. Look at it the way the player will
3. The silhouette test ("what else does it look like?")
4. The polish bar: what "unpolished" means
5. Failure catalogue
6. Automated checks worth building
7. The polish sweep (a whole-game pass)
8. Before and after evidence
9. Performance budgets
10. The final gate

---

## 1. The review loop

For every new or changed asset:
1. **Draw** it (or build its model).
2. **Lint** it (`scripts/lint.py`): stray pixels, pure black, anti-aliased edges, broken outlines, colour count,
   jaggies, scale against the reference figure.
3. **Readability sheet** (`lint.py --readability`): 1x, 2x, silhouette in solid black, greyscale.
4. **In context**: a screenshot of it placed in the game, at 1x and at the default zoom, by day and at night, beside
   its neighbours.
5. **Compare** before and after side by side.
6. **Fix and repeat** until it passes the polish bar (section 4).

Never judge an asset only on its own at 8x on a neutral background: that is how assets that read as bread get shipped.

## 2. Look at it the way the player will

- At **1x**, on the real ground, at the real zoom, among the real neighbours.
- At **night** (lights, glows, silhouettes against the dark).
- **Mirrored or turned** (every facing).
- In **every state** (new, worn, ruined, burned, seasons).
- Next to the **reference figure** (does a person fit the door, reach the counter, stand under the awning?).
- On a **phone screen** if the game is on phones: small and bright.

## 3. The silhouette test ("what else does it look like?")

Fill the asset in solid black and ask: *what else could this be?* If the answer is a different everyday object, the
asset is wrong however well it is shaded. Real cases:
- a woodpile that read as loaves of bread;
- a bunk that read as a loaf;
- a broken crate that read as a dead spider;
- a crack decal that read as a three-legged insect;
- a statue that read as a rocket;
- trees that read as lollipops;
- ruined wall tops with holes that read as toy-brick studs.

Fixes come from **structure**, not shading: sawn log ends with bark rims, a headboard and a folded blanket, staves and
an empty dark inside, a meandering hairline, a figure, clumped crowns on forked trunks, broken coping.

## 4. The polish bar: what "unpolished" means

An asset is unpolished if any of these is true:
- **Flat**: no plane change; a single fill with an outline (a sticker).
- **Painted on**: no contact shadow, no cast shadow, no darker foot; it floats.
- **Early style**: simpler than its neighbours (fewer tones, black outline, no texture) or drawn by a different
  method than the things around it.
- **Uniform units**: identical blocks, dots, rings or tiles repeating (bricks without variation, a wall of the same
  stone).
- **Noise as detail**: per-pixel speckle standing in for texture or damage.
- **Wrong size**: outside its range in people; a door shorter than the people going in; a tree under the eaves.
- **One-way**: a directional asset that cannot face the other ways, or a group all facing one way.
- **Misread**: fails the silhouette test.
- **Out of palette**: colours not from its ramps; pure black; anti-aliased edges in a crisp style.
- **Static where life is expected**: unflickering fire, still animals, smokeless chimneys everywhere or nowhere.

## 5. Failure catalogue

| Symptom | Cause | Fix |
|---|---|---|
| Sticker look | flat fill, black outline | banded planes, coloured outline, contact shadow |
| Floats above the ground | no contact shadow | AO ellipse or field at the base, darker foot |
| Blob instead of a heap | no seams between parts | one-sided seams where nearer parts overlap |
| Ball on a stick tree | one ellipsoid crown, straight pole | clumps round a core, forked tapering trunk, root flare |
| Toy-brick walls | regular units with dots | varied stones in courses, broken top, moss |
| Black speckle damage | per-pixel noise | damage that follows structure, smooth noise, aftermath |
| Repeating carpet floor | stamped tiles | world-space fields, Voronoi units, warped edges |
| Rings of light | banded radial gradient | area lights with penumbrae, falloff with a knee, many stops |
| Everything faces one way | no facing rules | front + facing per entry; placer turns to context |
| Plaza looks generated | uniform spacing, identical stalls | varied awnings, gaps at streets, no two identical side by side |
| Town packed wall to wall | no plots or yards | burgage plots with yards, lanes, greens |
| Tiny doors, short trees | no scale table | heights in people with functional heights |
| Mirrored prop lit from the wrong side | mirroring a lit image | rotate the geometry and re-light |
| Neon that does not pop | emissive colours inside ramps | glow pixels outside ramps, drawn after the multiply |
| Muddy darks | no value structure | keep 4-5 distinct values; hue-shift rather than darken |
| Cloud sausages | uniform puffs in a row | compact cloud, dominant off-centre dome, flat base |

## 6. Automated checks worth building

Encode taste as tests, run them on generated samples of every kind of place, and add a check whenever a new kind of
ugliness is found.

**Per asset (`scripts/lint.py`):**
- stray single pixels (an opaque pixel with no opaque 4-neighbour);
- orphan outline pixels;
- pure black or near-black below a luminance floor;
- semi-transparent edge pixels in a crisp sprite (anti-aliasing);
- too many colours for the size or per material;
- jaggies: irregular stair-step run lengths on a diagonal edge;
- pillow shading: concentric rings of one tone following the outline;
- missing outline segments;
- anchor outside the opaque base;
- height against the reference figure and the declared range in people.

**Per world (Ironquill's policing engine, for reference):**
- every asset entry has art and every art an entry; footprint after turning equals the model's;
- every model's height within its range; doors within the doorway range; centrepieces grander in bigger places;
- overlaps, wrong ground, off the map, things on kept walks, doorways or roads;
- solid things block and soft things do not;
- lights where the catalogue says; street lamps lit and on the lamplighters' round;
- no flat sprite outdoors where a 3D twin exists;
- nature in the right biome;
- density within the band per view;
- solo landmarks never side by side; wall dressing never twice running;
- facing: no context with everything one way, no square turning its back;
- buildings reachable from their square; dungeon doorways clear;
- map scale relations (boats in rivers, people under ridges);
- **an advisor** that proposes: things never placed, thin ground, missing landmarks.

## 7. The polish sweep (a whole-game pass)

Run periodically, and whenever someone says "that looks odd":
1. Screenshot **every surface**: each kind of place, each stage of growth, day and night, every state.
2. Build a **contact sheet of every asset** in the atlas and every model in all four facings (`pixelkit.contact_sheet`,
   `solids.py turntable`), at 1x and 4x, on grass and on floor.
3. Look at each one against the polish bar; list every failure with *why it looks wrong* in a few words.
4. Fix by structure (rebuild as solids where needed), keeping every asset name so nothing breaks.
5. Re-lint, re-screenshot, and put before and after side by side.
6. List anything you judged unpolished but did not fix, with what is wrong.

## 8. Before and after evidence

Always show changes as side-by-side pairs taken from the same camera, weather and time (a fresh camera per shot or
the comparison misleads). Label them. Keep the raw shots. Include a 1x crop for small assets.

## 9. Performance budgets

- Paint once and cache: every 3D prop, building, ground chunk and lit sprite, with pixel-budget LRUs (Ironquill: props
  ~4 M px, buildings ~6 M, ground buffers 6 M and canvases 10 M, lit sprites 2.5 M).
- Paint within a per-frame time budget (a few ms), warming what is near the camera first; cover a big first paint
  with a brief cover rather than a stall.
- Measure the draw time per frame (mean, p95, worst) before and after a visual change; frame time should stay within
  noise, and extra cost should be one-off painting.

## 10. The final gate

An asset or a set ships when:
- [ ] it passes the lint with no errors;
- [ ] its silhouette reads as itself and nothing else at 1x;
- [ ] it meets the polish bar in context, day and night, in every facing and state;
- [ ] its catalogue entry, scale rule and placement rules exist and the world checks pass;
- [ ] before and after shots were reviewed;
- [ ] frame time is within noise.
