// the guards between a hero and its master (iq-m5-337d probe): where a guard stands while it guards, as the timing pass reads it
const R = process.cwd() + '/';
const TM = await import(R + 'tools/police/tactics.mjs'), RO = await import(R + 'tools/realopts.mjs'), RN = await import(R + 'src/sim/run.js'), SC = await import(R + 'src/sim/subclasses.js');
const NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Ivo', 'Tam'];
const grades = (process.argv[2] || '5,7').split(',').map(Number), L = TM.LINEUPS, lineups = process.argv[3] === 'all' ? L : [L[0], L[1], L[3], L[7]], secs = +(process.argv[4] || 900);
globalThis.__IQ_TAC = {};
const W = {t: 0, between: 0, reach: 0, reachOff: 0, far: 0, near: 0, alt: 0};
for (const gr of grades) for (let li = 0; li < lineups.length; li++){ const Lx = lineups[li], site = RO.gradeSites(gr)[(li + gr) % RO.gradeSites(gr).length], seed = 6300 + gr*37 + li*13;
  const party = Lx.map((cls, i) => ({name: NAMES[i], cls, lv: Math.max(site.level, 12), sub: (SC.SUBS_OF[cls] || [])[(li + i + gr) % 2] || null}));
  const run = RN.newRun(Object.assign(RO.realOpts(site, seed, 3), {seed, party}));
  while (!run.result && run.t < secs){ RN.step(run);
    const live = run.foes.filter(f => f.alive && f.aware && f.team === 1);
    for (const f of live) if (f.guardAt && f.guardFor != null){ const K = live.find(q => q.kit && q.room === f.room), H = run.heroes.find(h => h.id === f.guardFor); if (!K || !H) continue; W.t++;
      const dx = K.x - H.x, dy = K.y - H.y, l = Math.hypot(dx, dy) || 1, u = ((f.x - H.x)*dx + (f.y - H.y)*dy)/(l*l), off = Math.hypot(f.x - (H.x + dx*u), f.y - (H.y + dy*u)), b = u > -.2 && u < 1.1 && off < 1.3;
      if (b) W.between++; if (Math.hypot(H.x - K.x, H.y - K.y) >= 1.8){ W.tFar = (W.tFar || 0) + 1; if (b) W.bFar = (W.bFar || 0) + 1; } const dd = Math.hypot(f.x - H.x, f.y - H.y);
      if (!b){ const nr = Math.hypot(H.x - K.x, H.y - K.y) < 1.8; const k = (nr ? 'N' : '') + (dd < 1.6 ? 'r' : 'f') + (u > 1.1 ? 'B' : u < -.2 ? 'H' : 'S') + (f.target && f.target.id === f.guardFor ? 't' : 'o') + (Math.hypot(f.x - f.px, f.y - f.py) > .001 ? 'm' : 's') + ':' + (f.still && run.t - (f.stillT || 0) < .2 ? f.still : '-'); W[k] = (W[k] || 0) + 1; } if (f.alt && f.alt.until > run.t) W.alt++; if (H.target === K && Math.hypot(H.x - K.x, H.y - K.y) < 1.8) W.near++; } } }
console.log(JSON.stringify(W), 'share', (W.between/Math.max(1, W.t)).toFixed(3));
