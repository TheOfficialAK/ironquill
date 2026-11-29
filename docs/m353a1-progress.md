# iq-m5-353 helper a1: the north's buildings (sheet: docs/art/north/12_buildings.png)
- Done: 1 longhall (northern longhouse/meadhall/sagahouse/lawhouse with horns): round painted shields along both long walls (red and gold, blue and white), carved dragon-head finials on the ridge ends (`buildart.js shields block, dragon()`, `SPEC.longhall`).
- Next: 2 turf cottage check, 3 stave smithy lean-to and glow, 4 stilt house mining banner, 5 tree house / sledge hut (check for a building they belong to).
- Tool: `node tools/northbld353.cjs <dir> <port> <place> <svc,...>` paints a building straight from buildart.js.
- Done 2: turf and stoneturf roofs hang shaggy tufts over the eaves (`buildart.js`, after the shield row); the stone chimney already stood.
- Done 3: northern smithies/forges show the forge's glowing mouth in the wall (reuses the Cinder Reach's `furnace()`, `SPEC.forgeNorth`). Crossed carved bargeboards already come from `horns` on stave homes. A separate lean-to was skipped: the canvas margin would clip it.
- Skipped 4: no northern mining place stands on stilts (the only 'stilt' place is Reedmarsh, southern fen).
- Skipped 5: no great-tree building exists; Hearthwain's herders live in round felt yurts, not sledge huts.
- Checks: world bar + preflight started detached (/tmp/wb353.txt, /tmp/pf353.txt); results to follow.
- Preflight (1 run): world bar 0 errors; preflight failed on data/static checks outside my files (patrol talk 0 voices, patrol.js missing from sw.js SHELL, mg_drowned_captain/mg_giant_jarl backs, mr_* gaits, shatter/cinder neighbours): from the parent branch's in-flight work, not buildart.js. Restored docs/police-report.md that the run overwrote.
