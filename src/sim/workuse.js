/* What the guild's town works do, read straight from the save (iq-m5-341, the user's T1A and T2A of 28 Nov). No imports, so
   anything may read it without a cycle (sim/services.js, sim/forge.js, sim/cultwarn.js, sim/changes.js, the views): a
   work finished in a place (g.realm.works, src/world/works.js), and the town's prosperity as sim/prosperity.js last set
   it (g.life.places[id].pros: {step, svcs}). Reading changes nothing. */

/* is a work of this kind finished in this place */
export const workDone = (g, placeId, kind) => !!(((g && g.realm && g.realm.works) || {})[placeId] || []).some(w => w && w.kind === kind && w.done != null);
/* the places where a work of this kind stands finished */
export const workPlaces = (g, kind) => Object.keys((g && g.realm && g.realm.works) || {}).filter(id => workDone(g, id, kind));
/* the town's prosperity step now: 0 as it was, 1 Thriving, 2 Prosperous, 3 Flourishing */
export const prosperStep = (g, placeId) => { const r = g && g.life && g.life.places && g.life.places[placeId]; return (r && r.pros && r.pros.step) | 0; };
/* the services prosperity has opened in the town (one a step, each a building of its own: src/world/works.js p_*). Once
   opened a shop stays open (the user, 29 Nov): a town that slips a step keeps it, only its stock and tavern slide */
export const prosperSvcs = (g, placeId) => { const r = g && g.life && g.life.places && g.life.places[placeId]; return (r && r.pros && r.pros.svcs || []).slice(); };
/* the craft halls' masters take on the guild's forge orders: a tenth quicker for each, two at most */
export const craftK = g => 1 + .1*Math.min(2, workPlaces(g, 'crafthall').length);
/* the market hall's travelling merchants: rare stock on its market's shelf */
export const MARKET_HALL = {extra: 2};
/* the works' worth to a town's prosperity, by kind (sim/prosperity.js PROSPER.pts reads it), and what a Cult fire takes */
export const PROSPER_PTS = {well: 1, fountain: 2, paving: 2, chapel: 2, roof: 1, watchtower: 1, gatehouse: 2, markethall: 3, crafthall: 3, monument: 2, rebuild: 1, chapterhouse: 1};
export const PROSPER_BURN = 4;
export function prosperPoints(g, placeId){ let n = 0; for (const w of ((g && g.realm && g.realm.works) || {})[placeId] || []) if (w && w.done != null) n += PROSPER_PTS[w.kind] || 0; return n; }
/* the Cult burned it (sim/works.js afterRaid): points lost at once, the mending begun again */
export function prosperBurn(g, placeId){ const pts = prosperPoints(g, placeId); if (!pts) return; const L = g.life || (g.life = {}), P = L.places || (L.places = {}), rec = P[placeId]; if (!rec) return;
  const p = rec.pros || (rec.pros = {lost: 0, step: 0, svcs: [], slip: 0, mend: 0}); p.lost = Math.min(pts, (p.lost | 0) + PROSPER_BURN); p.mend = 0; }
