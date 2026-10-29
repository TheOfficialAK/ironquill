# People and creatures

How to design and draw characters, civilians, monsters, bosses, animals and map figures so that a crowd of them reads
as one world. Each section gives the rule, why it works, how it changes with theme or projection, and the worked
example from Ironquill (an isometric medieval guild game; 32x16 tiles; a person is 29 px tall).

Contents
1. Decide the figure language before drawing anything
2. The canvas, the anchor and the template space
3. Proportions and the vertical budget
4. The head and the face
5. Building the body back to front
6. Clothing, cloth and costume
7. The paper doll: layering gear and outfits
8. Variety without new bodies
9. Civilians, crowds and social rank
10. Monsters and the bestiary
11. Bosses and giants
12. Animals and mounts
13. Motion: cheap animation that works on every combination
14. Map figures: the second figure language
15. Effects that attach to the body
16. Re-theming a cast
17. The character checklist

---

## 1. Decide the figure language before drawing anything

Write these six answers down first; every later choice follows from them.

| Decision | Options | Ironquill's answer |
|---|---|---|
| Figure height at 1x | 16 / 24 / 29-32 / 48 / 64 px | 29 px on 32x16 iso tiles (about 1.8 tile heights) |
| Head-to-body ratio | chibi 1:2, cartoon 1:2.5-1:3, heroic 1:4-1:5, realistic 1:7 | cartoon 1:2.5 (big expressive faces) |
| Views | 1 (mirrored), 2 (front/back), 3 (side mirrored + front + back), 4, 8 | scene: 1 drawn view, mirrored; map: 3 views |
| Animation | procedural only, procedural + per-layer frames, full frame sets | procedural bob, lunge, flash, tip-over, fade |
| Layering | baked whole sprites, paper doll on a shared canvas | paper doll: body, helm, armour, off-hand, weapon |
| Line | black, coloured selective, none | coloured selective, light-aware |

**Why it matters.** The figure height sets the scale of the whole world (doors, counters, carts, trees are measured
in figures). The ratio sets how much face you can draw. The view count sets the art budget multiplier. Change them
later and everything has to be redrawn.

**Rules of thumb.**
- Below ~24 px tall, use 1:2 or 1:2.5: the face is the only thing a player can read, so give it the pixels.
- At 29-32 px, 1:2.5-1:3 buys an expressive face *and* readable gear.
- Realistic 1:7 needs 60+ px or the head is 8 px and the face is a smudge.
- Top-down games read the head and shoulders from above: keep the head larger than you would in side view.
- Side-view platformers need real walk frames: a bob alone reads badly in profile.

## 2. The canvas, the anchor and the template space

**Rule: one canvas size and one foot anchor per figure family.** Every layer of a figure (body, helm, armour, cape,
off-hand, weapon) is drawn on the same canvas and anchored at the same foot point, so the layers stack, mirror and
scale together with no per-layer offsets.

- Choose the canvas generously: room for a hat or crest above, a weapon held out to one side, a cape below.
- The anchor is the point between the feet on the ground. It travels with the sprite (stored in the atlas metadata),
  never with the caller.
- Mirroring keeps the anchor: the flipped anchor x is `w - 1 - ax`.
- Draw in a **template space** where the top of the head is at y ≈ 0, then offset down by a fixed headroom (OY) so
  hats and plumes at negative template y still fit. All parts are designed in template coordinates.

**Ironquill.** Heroes, every gear layer and every townsperson: 26x40 canvas, anchor (13, 34), headroom OY = 6.
Children use the same canvas with the head drawn 6 px lower. Monsters on an older 24x27 grid, anchor (11, 25), are
about 80 % of a hero's height (a known inconsistency worth avoiding: put every humanoid on one grid). Four-legged
beasts 30x22 anchor (14, 20); crawlers 30x18; swarms 30x20; bosses 30-34x44 anchor (15-17, 40); a horse 46x36
anchor (23, 33).

**Portraits.** Do not draw separate portraits at small sizes. Crop the head region of the body and helm layers (for
Ironquill a 16x16 crop at (5, 4)), which means *the head must sit inside a known box on the canvas*. Plan that box.

## 3. Proportions and the vertical budget

Lay out the body as a row budget before drawing. For a 29 px cartoon figure (template rows; add OY for canvas rows):

| Part | Rows | Notes |
|---|---|---|
| Hair or hat top | 0-4 (hats to -6) | spikes, hood peaks, cones break the silhouette |
| Head | ellipse centre (12.8, 7.6), rx 4.7, ry 5.0 | about 10 px tall, 9-10 px wide |
| Shoulders | 12-15 | pauldrons as ellipses rx 2.7, ry 2.0 at x 8 and 17; span ≈ 15 px |
| Torso | 12-19 | a trapezoid 10 px wide at the shoulders, 8 at the waist |
| Belt | 18 | one row, a buckle pixel |
| Hips | 18-21 | |
| Legs | 20-25 | two 3 px columns; shift ±1 for a stride |
| Feet | 26-27 | 4 px wide |
| Ground | 28 | the anchor row |

**Children** keep the adult head and shorten the body (smock to row 19, legs 2 px wide, shoes at row 22: 22 px tall).
Never scale an adult down: scaling breaks the pixel grid and reads as a small adult, not a child.

**Large figures.** For a 48-64 px hero, keep the same budget proportions and spend the extra pixels on hands, folds,
facial features (brows, nose) and a 5th tone, not on a longer neck.

**Giants and bosses** get their own proportions (heavier shoulders, smaller head ratio) and their own silhouettes.
Never scale a regular monster up: it reads as a zoomed sprite (fat pixels) and has no new information.

## 4. The head and the face

At 29 px the face is 5-7 pixels. What reads as "expressive" at that size:

- **Two eye columns, 1 px wide and 3 px tall**, 3 px apart, in a warm near-black (never #000), each with a white
  catch-light on its top pixel.
- **A blush pixel** under each eye (`#f49a8a` on fair skin).
- **A one-pixel mouth** in a deep warm red-brown (`#a8503a`).
- **A 3/4 view toward the facing side**: eyes right of the head's centre, the ear on the back side, the shade on the
  far cheek and under the jaw. One mirrored sprite then serves both directions.
- **A forehead highlight** of two pixels at the upper left (the light side).

Ironquill's face, as code (template coordinates):
```python
def face(s, skin, hx=0):
    pts = s.ell(12.8 + hx, 7.6, 4.7, 5.0, skin[1])                 # head in the skin's mid tone
    for (x, y) in pts:
        if x >= 16 + hx or y >= 11: s.p(x, y, skin[2])               # far cheek and jaw in shade
    s.p(9 + hx, 8, skin[2]); s.p(9 + hx, 9, skin[2])                 # ear on the back side
    for ex in (13, 16):                                              # eyes: 1x3 columns
        for ey in (7, 8, 9): s.p(ex + hx, ey, EYE)                   # EYE = '#2a160e'
        s.p(ex + hx, 7, '#ffffff')                                   # catch-light
    s.p(12 + hx, 10, BLUSH); s.p(17 + hx, 10, BLUSH)
    s.p(15 + hx, 11, '#a8503a')                                      # mouth
    s.p(11 + hx, 5, skin[0]); s.p(12 + hx, 4, skin[0])               # forehead highlight
```

**Hair** goes on *after* the face, as an ellipse clipped by a mask so it covers the crown and the back of the head
(the side away from the face). Light its upper-left pixels with the lightest tone, darken the back edge, then add a
few single pixels at the top to break the silhouette (spikes, a lock over the brow). Long hair is a polygon drawn
*first*, behind the body. Beards are a fixed stamp along the jaw. Bald is a few side pixels.

**Helmets and masks.** A closed helm or a sci-fi visor replaces the face with a band: one emissive pixel (or a 2-3 px
glowing slit) is the strongest "alive" signal at this size. Undead: a dark 2x2 socket with one glow pixel.

**Expressions** at this size are carried by the eyes: closed (a 1-px line), wide (add a row), angry (a brow pixel
tilted), hurt (eyes as `><`). Change only the eye pixels; never redraw the head.

## 5. Building the body back to front

There is no z-buffer in a sprite: **the draw order is the depth order.** Paint from the back of the figure to the
front. Ironquill's knight, in order:

1. Cape behind the body (polygon), shaded one step darker than normal (ramp indices 1, 2, 3) so it reads as farther.
2. Back hair (long styles).
3. Legs: two 3x6 rects, shaded, a knee highlight row, feet 4x2.
4. Hips or skirt (polygon).
5. Torso (polygon), shaded with a hard dark lower edge for plate (indices 0, 1, 3).
6. Over-garment (tabard, apron, vest), with a coloured edge on its boundary pixels and an emblem.
7. Belt (one row) and buckle (one bright pixel).
8. Shoulders (ellipses).
9. Front arm and hand.
10. Face, then hair, then hat.
11. Held item, then the weapon on top (separate layers in a paper doll).

**Draw with shapes, not pixels.** Ellipses for heads, joints and pauldrons; polygons for torsos, robes, capes and
sleeves; rects for limbs. Each shape returns its pixel list so it can be shaded and masked as a region. Polygons are
filled by the even-odd rule at pixel centres (x + .5, y + .5).

**Edge-in shading per shape.** For each shape's pixel list: a pixel with no neighbour above or to the left (inside
the shape) takes the light tone; one with no neighbour below or to the right takes the dark tone; the rest take the
mid tone. Every part gets its own rim, which is what makes figures look chunky and solid at 30 px with no gradients.
Choose the tone triple by depth: (0, 1, 2) normal; (1, 2, 3) for things behind the body; (0, 1, 3) for hard shiny
materials.

```python
def shade(s, pts, ramp, li=0, mid=1, dk=2):
    P = set(pts)
    for (x, y) in pts:
        up, lf, dn, rt = (x, y-1) in P, (x-1, y) in P, (x, y+1) in P, (x+1, y) in P
        if not up or not lf: s.p(x, y, ramp[li])
        elif not dn or not rt: s.p(x, y, ramp[dk])
        else: s.p(x, y, ramp[mid])
```

**Arms and hands.** Arms are 3 px wide; hands are 2 skin pixels at the cuff. Bare arms (smith, docker, athlete) use
the skin ramp. The near arm is drawn over the torso; the far arm is mostly hidden.

## 6. Clothing, cloth and costume

- **Robes** are one flared polygon fitted at the waist and widening to the hem (Ironquill:
  `[(8,12),(17,12),(16,18),(19,28),(6,28),(9,18)]`).
- **Folds** are 1 px diagonal streaks in the robe's dark tone that splay outward as the robe flares. This is the
  cheapest way to make cloth read as cloth:
  ```python
  for fx in (8, 11, 14, 17):
      for y in range(21, 28):
          x = fx + (y - 21) // 4 * (1 if fx > 12 else -1)
          if (x, y) in robe: s.p(x, y, ROBE[2])
  ```
- **Hems, trims and stoles** are 1-2 px strips in an accent colour (gold, crimson) on the boundary of a garment.
- **Capes and cloaks** go behind the body, darker by one ramp step, wider at the hem than the shoulders.
- **Hoods** frame the face with an inner shadow in the darkest tone and a peak that breaks the head's silhouette.
- **Aprons, tabards and sashes** are flat polygons over the torso: the cheapest way to change a role (smith's leather
  apron, guard's tabard, noble's sash). A sash is a 2 px diagonal across the chest.
- **Armour** uses a 5-tone metal ramp with a near-white specular tone, shaded hard (0, 1, 3).

## 7. The paper doll: layering gear and outfits

A paper doll lets equipment show on the character (a hero who finds a better sword carries it). The recipe:

1. **Shared canvas and anchor** for every layer (section 2).
2. **A fixed grip point** where every weapon's handle sits (Ironquill: the fist at (21, 15) on the 26x40 canvas;
   staffs at x 20-22; bows at x 21-24). Draw every weapon around that point.
3. **A fixed layer order**: body → headgear → armour overlay → off-hand → weapon (always last, on top).
4. **Masks for "behind" pieces**: capes, quivers and high collars are painted only where the body is *not* opaque.
   Read the registered body's opaque pixels into a mask and skip them.
5. **Outline only the new silhouette**: an overlay gets an outline only where it leaves the body's silhouette (inside
   it, the body's own lines already exist), with a darker formula.
6. **Three axes of variety for gear**: *shape* from the item's base type (arming sword, longsword, broadsword; war
   axe, bearded axe), *material* from its rarity or tier (rusted iron and old wood → plain iron → blued steel with
   silver → bright steel with gold and a gem → gilded with glowing runes → blackened steel with red gold), *size* from
   its power band (blade 9/11/12 px for an arming sword across three bands, plus quillons, a gem pommel and a fuller
   from band 2). A dozen drawing functions then give hundreds of readable variants.
7. **Draw by material role, not colour.** Paint with roles ('m1' metal mid, 't0' trim light, 'g' gem, 'w' wood,
   'h' grip, 'r' rune) and look the colours up in a per-material table. The same sword function renders a rusty
   blade, a blued one or a neon vibro-blade.
8. **Outfit colour from the chest piece's tier**: commons wear the class's plain look; higher tiers recolour the
   outfit (blue, violet, orange-gold, crimson in Ironquill). The player reads progress from across the screen.
9. **Glow pixels** (gems, runes, orbs, embers) are marked so they neither get nor seed an outline: light reads as
   emitted, not painted.

## 8. Variety without new bodies

Variety comes from **orthogonal axes multiplied together**, not from new drawings:

| Population | Axes |
|---|---|
| Heroes | class silhouette × outfit tier colour × weapon shape × material × size band × headgear |
| Civilians | skin (4+) × hair colour (6) × hair style (4-5) × top (12 dyes) × legs (trousers, skirt, short) × over-garment × hat (8-10) × held prop (10-12) × child |
| Monsters | body × head × role weapon × element tint × rank scale |

**Silhouette first.** Classes must differ at the head and in what sticks out of the body outline: a knight's spiky
hair and shield, a ranger's hood peak and longbow taller than the body, a mage's cone hat bent back and staff, a
cleric's bun and circlet and sceptre. Test by filling every figure in solid black: if two classes look the same, the
silhouettes are wrong.

## 9. Civilians, crowds and social rank

- **Civilians must not look like adventurers.** No cape, no weapon out; an apron, a tool, a basket. Muted ramps.
- **One builder, many dicts.** Ironquill builds 31 townsfolk looks from one `person()` function with parameters
  (skin, hair, hair_style, longhair, beard, top, legs, legs colour, robe, apron, tabard, sash, trim, bare arms, hat,
  item, child). The draw order inside the builder is fixed:
  `back hair → legs → torso or robe → apron → tabard → sash → trim → belt → arms → face → beard → hair → hat → item`.
- **Rank and role from one or two accessories**: a gold sash and a feathered hat (noble), purple with gold trim and a
  wine cap (merchant), grey with a hood and a stick (beggar), a tabard, an iron helm and a spear (guard), a white robe,
  bald, a gold sash and a staff (priest). Do not draw new bodies for rank.
- **Roles map to looks in data** (`guard: ['tf_guard', 'tf_guard_b']`), with a common pool for crowd fill. Crowd
  density by place size (a capital's square ~34 people on screen, a village ~4).
- **Held items** are drawn at the hand by code (bucket, lantern, banner, crate on the back) so one figure can carry
  anything.

## 10. Monsters and the bestiary

**Separate what it is, what it does and what it is made of.**
- *What it is*: body + head layers (skeleton, ghoul, cultist; skull, horned skull, helmed skull, hood, gold mask).
- *What it does*: the held weapon is the role (maul = brute, daggers = skirmisher, bow = archer, staff = caster,
  censer = healer, tome = summoner). The player reads tactics from the weapon.
- *What it is made of*: the element is a runtime tint over all layers (about 30 % alpha) plus a soft glow at the
  chest (fire `#ff7a3a`, frost `#8ad0ff`, poison `#8ae04a`, shadow `#a070f0`). No extra art per element.
- *How dangerous*: rank by scale and a mark (champions at 1.5x with a small crown; elites with a shield bubble).

**Non-bipeds** are whole sprites drawn side-on facing right, mirrored to walk left: four-legged beasts (an ellipse
body, four 2x6 legs with the far pair darker, a head ellipse and snout, one emissive eye, ear, tail, fur speckle),
crawlers (spider: eight two-segment legs; beetle: a wing-case split line and mandibles; centipede: alternating segments
on a sine), swarms (5-6 small things scattered over the canvas).

**Eyes are the hostility signal**: a dark socket with one bright emissive pixel (red-orange for normal, ice-blue for
elite) reads instantly as "alive and hostile".

## 11. Bosses and giants

- Bespoke sprites at their own size (30-34 x 44 px in Ironquill, drawn at 2x), never a scaled regular monster.
- "Silhouette first, then glow colour": a ragged hooded robe with a skull in the hood's shadow and two violet eye
  pixels; a horned helm with a burning slit and ember cracks in the chest plate; a tattered crimson cape, a ribcage,
  a bone crown and a greatsword point-down with cold blue eyes.
- One signature glow colour per boss, used for its eyes, weapon and spell effects, so its attacks read as its own.
- Giant bosses need an arena that grows to fit and a figure built at the right scale (the head small relative to the
  body, as a real giant would be), with its own skills and animations.

## 12. Animals and mounts

- Side view facing right; the renderer flips them to face the way they walk.
- Sizes against the person: a hen 12x11, a cat 14x11, a dog 20x14, a horse 46x36 (31 px tall, a little taller than a
  person, less than half as tall again).
- A horse is an ellipse body, four 3 px legs with dark hooves, a thick neck leaning forward as stacked offset rects,
  head and muzzle ellipses, mane strips, a tail; ramps in brown, grey, black and dapple.
- Animals live: they peck, sniff, sit, walk off; birds perch on ridges and fly away. A static animal is a bug.

## 13. Motion: cheap animation that works on every combination

With layered figures, every extra frame multiplies by every layer. At about 30 px, procedural motion sells every
state with zero extra frames and works for every gear combination automatically:

| State | How | Values |
|---|---|---|
| Facing | mirror the stack | from the screen direction of travel |
| Walk | vertical bob | `y -= |sin(t*5.5)| * 1.6` px |
| Work (pry, rummage, browse) | nod and lean | `y += round(|sin(t*7)|*1.4)`, `x += facing*round(|sin(t*7)|)` |
| Attack | lunge forward | `x += facing * sin(a/.3*π) * 3` over .3 s |
| Hurt | whole-silhouette white flash | alpha `min(1, hit*5)` for .12-.22 s |
| Down, asleep | rotate the whole stack 90° | about the feet, toward the back |
| Death | fade | alpha `1 - t/1.2` |
| Ghost | pulse | alpha `.5 + sin(t*3)*.12` |
| Lifted (ladder, box) | raise | `y -= lift` |

**When to add real frames:** at 48 px and above, or in side view. Add them *per layer* on the shared canvas (a legs
layer with 4 walk frames) so gear still stacks; keep the upper body still or bobbing.

## 14. Map figures: the second figure language

An overview map needs a smaller, simpler figure language: about 10 px tall (head 3x3, body 3x3, legs 3 rows),
3 views (side mirrored, front, back) chosen from the heading, 4 walk frames at ~7 fps with a 1 px bob on odd frames,
legs stepping diagonally on frames 0 and 2, arms swinging. A "look" is a short code (`kind|cloth|accent|variant`):
knight (helm with a plume), ranger (hood, quiver), mage (pointed hat, staff gem), cleric (coif, mace), pilgrim,
merchant, drover, shepherd (crook), cultist (red hood, torch), carter, scout. Ramps from one colour:
`[mix(c, white, .28), c, mix(c, black, .32)]`. Rain adds a hood; night gives the leader a lantern whose light is added.

Keep the same outline and light logic as the scene figures so both read as one world. Respect the map's scale rules:
a person stands lower than any roof ridge; a horse is taller than a person but less than 1.5x.

## 15. Effects that attach to the body

Define **body landmarks** once, as offsets from the anchor, and hang every effect on them (scaled with the unit):

| Landmark | Offset (29 px figure) |
|---|---|
| hands / chest (cast gather) | y - 16 (glow at y - 18) |
| body centre (hits, beams) | y - 14 |
| swing centre | (x + facing*4, y - 16), ellipse squashed .72 vertically |
| head / aura | y - 20 to y - 22 |
| health bar | y - 36 |
| ground marks | at y, ellipses squashed .45-.55 |

- **Swings**: an additive, tapering band of ~9 segments, brightest at the head, with a white 1 px edge; trail colour
  by weapon tier; style by weapon kind (blade arc, heavy axe sweep with chips, mace ring and dust, claws for monsters).
- **Casts** in three beats: gather (motes to the hands), release and impact (glow, hard core, sparks, a shock ring),
  then a ground mark by element. Rare skills add rune circles under the caster.
- **Gear glow**: top-tier weapons get a 1 px outline halo in their colour, additive, pulsing, with motes rising.
- **Status**: burn (rising orange pixels), poison (green bubbles), chill (orbiting blue pixels), ward (a gold ring).
- Effects are additive, unoutlined, and never darken the figure.

## 16. Re-theming a cast

Keep: proportions, canvas and anchor, layer order, light direction, outline rule, edge-in shading, motion.
Swap: ramps (keep 4 tones with a hue shift), garment, hat and held-item part functions, accessories for rank.

| Theme | Garments | Headgear | Held | Rank marks | Glow |
|---|---|---|---|---|---|
| Medieval fantasy | tunic, robe, tabard, apron, cape | hood, cap, helm, mitre | tool, basket, spear | gold sash, feather | runes, embers |
| Desert | wraps, kaftan, sash, layered veils | turban, keffiyeh, hood | water skin, staff | indigo dye, silver jewellery | heat shimmer |
| Arctic | parka, furs, mittens | fur hood, goggles | harpoon, lantern | carved bone, bead | aurora tint |
| Sci-fi | jumpsuit, plate, harness | helmet, visor | tool, rifle, scanner | rank stripes, insignia | visor, status LEDs |
| Cyberpunk | jacket, coat, hoodie | cap, hood, visor | phone, bag, cigarette | chrome, corporate badge | neon trims, implants |
| Post-apocalyptic | patched layers, scrap armour | gas mask, goggles | pipe, canister | trophies, paint | none or rad-green |
| Gothic | frock coat, cassock | tricorn, veil | lantern, stake | silver cross, lace | candle glow |

For a darker, colder world, raise the outline offset toward the ambient hue (for example +10, +18, +30 for blue) and
keep neon or magic as glow pixels outside the material ramps.

## 17. The character checklist

- [ ] Fits the canvas, stands on the anchor, the head inside the portrait box.
- [ ] Silhouette reads in solid black at 1x and differs from every other class.
- [ ] Face: eye columns with catch-lights, turned toward the facing side.
- [ ] Every part edge-in shaded; back parts one step darker.
- [ ] Ramps of 4 tones (5 for polished metal), hue-shifted; no pure black anywhere.
- [ ] Selective coloured outline; glow pixels unoutlined.
- [ ] Height within the figure family's range; children shorter in body, not head.
- [ ] Layers align on the grip point; back pieces masked by the body.
- [ ] Contact shadow and cast shadow in the scene's shadow colour.
- [ ] Mirrored copy keeps the light on the same side (bake light after mirroring).
- [ ] Linted: no stray pixels, no anti-aliased edges, no orphan outline pixels.
