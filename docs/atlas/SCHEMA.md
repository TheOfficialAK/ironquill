# Atlas placement rules, structured (one entry per Placement.csv row)

File: rules-<zone>.json (zone = dungeons | settlements | open-world): a JSON object keyed by the row's ID.
Every row of /mnt/project-files/art-reference/<zone>/Placement.csv gets exactly one entry. Keep the row's own words in `text`.

Entry fields (omit a field when the sentence says nothing about it; never invent):
- text    the row's Placement rule, copied exactly
- role    what the piece is, a short lower-case noun from its Asset/Purpose column ("table", "tall wall", "covered trap")
- layer   one of: wall, floor, ground, edge, prop, furniture, interactive, building, defence, street, nature, landmark, camp, decal
- anchor  where it stands, one of: wall (back to a wall), corner, centre (middle of its room/space), threshold (in or at a
          doorway/gate/entrance), along (follows a line: a road, a bank, a wall run, a slope), edge (rim of a space/zone),
          over (on top of / hung over another thing), free (anywhere the other rules allow)
- near    [terms] should stand within 2-3 cells of one of these
- adjoin  [terms] must touch one of these (shares an edge)
- away    [terms] never within 2 cells of these ("away from", "clear of", "never in")
- face    what its front turns to: room | wall | door | path | road | centre | out | a term
- clear   {front, sides, around}: cells kept free beside it for use (seat clearance, lid clearance, a work front, an approach);
          numbers of cells, small integers, from words like "leave clearance" (use 1) or "both approaches clear" (front 2)
- keep    [what it must not block]: path, door, sightline, approach, light, traffic, water-flow, view
- group   how several stand: single, pair, row, run (joined end to end), ring, cluster, scatter, flank (either side of a thing),
          grid, stack
- ground  [kinds it needs]: floor, dry, wet, water, mud, soil, rock, sand, snow, ice, slope, raised, low, road, grass
- zone    [where it belongs]: room or place roles named or plainly meant ("library", "shrine", "lair", "market", "drill yard",
          "residential lane", "ford", "camp")
- join    for walls, edges, ground: what it connects or caps ("perpendicular runs", "upstream and downstream banks")

Terms in near/adjoin/away/face/zone: lower-case nouns, singular, as plain as the sentence allows ("door", "road", "altar",
"bed", "water", "supply route", "hostile approach"). Prefer a word that is another row's `role` when it means that piece.

Added 21 Dec after the first pass:
- under   [terms] lies beneath these (a slab under a heavy fixture: same cells)
- side    the side of its target it keeps to ("approach": a lever on the approach side)
- clear.back  cells kept free behind it (a cottage's garden, diners behind a bench)
- replaces  the role whose place it takes when its state changes (gate open replaces gate shut: same cells)
- skip    true: the row is reference only in its zone, never placed there
The eight dungeons share 59 sentences; their entries are identical apart from the ID (one reading per sentence).
