# Audit & Logic Policing Engine: report

Build `iq-m5-213`, 2026-11-11 06:55 UTC, 346 s. Layers: live (default). 1 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 5 notes · 0 proposals.

## Notes

- **bodies** · Sim runs watched: 88; overlaps past 0.6 s: 0; held up too long: 0; the last resort (walked through): 0; squeezed past a friend: 77; the longest overlap: 0.45 s.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 37 people in view, the longest overlap 0.00 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 103 people in view, the longest overlap 0.30 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 13 people, the longest overlap 0.00 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 3575; slipped through (last resort): 184.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js

## Timings

**The slowest ten:** live:bodies take up space 346.4 s.

**Over budget (1):** live:bodies take up space 346.4 s of 240 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| live:bodies take up space | 346.4 | 240 | 5 |

