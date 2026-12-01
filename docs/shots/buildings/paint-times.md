# R10b paint cost: frame times (iPhone 16 Pro shape, CPU slowed 4x)

`SLOW=4 node tools/paint10b.cjs 8873 <places>`; before is `SPREAD=0` (each building painted at once), after is spread
(a building in ranges painted a slice at a time within the frame's 9 ms, a flat stand-in eased out once it is ready).
Milliseconds at the 4x slowdown (divide by about 4 for the phone). "paint max" is the most a single frame spent painting.

| Town, moment | before: p95 / worst frame | before: paint max | after: p95 / worst frame | after: paint max |
|---|---|---|---|---|
| Greywater, first open | 161 / 1514 | 1387 | 66 / 249 | 112 |
| Greywater, fast pan | 69 / 151 | 0 | 62 / 72 | 0 |
| Saltmere, first open | 217 / 859 | 696 | 66 / 794 * | 24 |
| Saltmere, fast pan | 71 / 185 | 0 | 64 / 177 | 140 ** |
| Highmoor, first open | 265 / 1506 | 1449 | 177 / 653 * | 28 |
| Highmoor, fast pan | 68 / 312 | 235 | 67 / 84 | 29 |
| Hrimgard, first open | 149 / 712 | 460 | 102 / 546 | 492 ** |
| Hrimgard, fast pan | 261 / 354 | 102 | 75 / 1492 | 101 ** |

\* not painting: the town's own build and ground behind the cover.
\** buildings still on the old painter (Hrimgard's longhouses, a few homes), not yet ranges; the North and Cinderhold as
ranges (the next step) brings them under the same spreading.

Hrimgard swings from run to run (a second run's pan: 1255 ms worst, then 1492): its long frames are the old painter's longhouses, unchanged by this step.

## The North and Cinderhold as ranges (the same tool and slowdown; before is the build before R10b, port 8876)

| Town, moment | before: p95 / worst frame | after: p95 / worst frame | after: paint max |
|---|---|---|---|
| Hrimgard, first open | 110 / 595 | 60 / 196 | 169 * |
| Hrimgard, fast pan | 514 / 955 | 57 / 385 | 350 * |
| Cinderhold, first open | 113 / 984 | 68 / 636 | 201 * |
| Cinderhold, fast pan | 370 / 370 | 62 / 290 | 0 |

\* the buildings still on the old painter (Hrimgard's smithy, castle, ice hut, stables and the like; Cinderhold's furnaces and smithies), painted at once.
