# Audit & Logic Policing Engine: report

Build `iq-m5-416`, 2026-12-21 21:00 UTC, 1522 s. Layers: live, sim (default). 3 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 3 notes · 0 proposals.

## Notes

- **furniture in use** · Stood idle all of a played day (natural, never forced): armstable, barcounter4, bookcase2, chainwinch, countdesk2, countdesk4, curio_cabinet, cutwheel, dovecote, f_basin, f_bedroll, f_maptable, f_stall_b, f_urn, fishslab, garmentrail, grandhearth, haywain, hiderack, hitchrail, hx_alecask, hx_archivestacks, hx_bakeoven, hx_barcounter, hx_bookcart, hx_bookpress, hx_bootrack, hx_brewcopper, hx_bulliontruck, hx_candletree, hx_carvingtable, hx_cheesepress, hx_churn, hx_climbwall, hx_coldframe, hx_copydesk, hx_cornbin, hx_countingtable, hx_drawers, hx_fallenstones, hx_fireirons, hx_flourbin, hx_gametable, hx_guildshrine, hx_hamrack, hx_harnesspair, hx_harp, hx_hideframe, hx_hipbath, hx_laundrybaskets, hx_liftstones, hx_linenpress, hx_mailstand, hx_mangle, hx_minstreldais, hx_pigsty, hx_plinth, hx_plungepool, hx_prayerrail, hx_readingcarrel, hx_saddlerack, hx_sandtable, hx_sawpit, hx_scourbarrel, hx_scrollrack, hx_skeps, hx_skittles, hx_staffboard, hx_sundial, hx_swordrack, hx_tackchest, hx_telescope, hx_trophycase, hx_votives, hx_wellhouse, hx_winerack, hx_wyrmbones, iforge, loom, mooring, netrack, shieldrack, toychest, tx_aboard, tx_baitboard, tx_barberpole, tx_beeskeps, tx_caskrack, tx_coldframe, tx_coverstall, tx_goatpen, tx_henhouse, tx_herbbeds, tx_lanternshrine, tx_laundry, tx_openforge, tx_rabbithutch, tx_stonetable, tx_streetshrine, tx_thatchbundles, tx_troughrow, tx_wheelwright, tx_woodshed, wagon, well.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/world/uses.js
- **furniture in use** · Of an evening, half past seven: The Grey Heron in Greywater: 24 of 24 patrons in, 32 in the room; The Crown in Highmoor: 25 of 26 patrons in, 38 in the room; The Reed Lantern in Saltmere: 30 of 30 patrons in, 42 in the room; The Kingsroad Arms in Cinderhold: 29 of 30 patrons in, 38 in the room; The Iron Kettle in Millbrook: 18 of 18 patrons in, 31 in the room.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/view/citymap.js
- **furniture in use** · A played day: 158 of 263 kinds of furniture present were used (105 not); at most 6% of the pieces in sight in use at once (930 looks); 64832 looks at people at their piece, 0 out of reach, 346 off their spot. Kinds used by: staff 134, folk 59, hero 10, sitter 39, watch 1, lamplighter 1.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/world/uses.js

## Timings

**The slowest ten:** sim:guilds together: every flow, and weeks of pacts (iq-m5-291) 728.5 s; live:the callings in a fight 706.9 s; live:furniture in use: used naturally, coming and going 86.3 s.

**Over budget (2):** live:the callings in a fight 706.9 s of 240 s; sim:guilds together: every flow, and weeks of pacts (iq-m5-291) 728.5 s of 150 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| live:the callings in a fight | 706.9 | 240 | 0 |
| sim:guilds together: every flow, and weeks of pacts (iq-m5-291) | 728.5 | 150 | 0 |
| live:furniture in use: used naturally, coming and going | 86.3 | 240 | 3 |

