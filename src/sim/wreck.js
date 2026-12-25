/* Rooms monsters have wrecked (sim/monraid.js): {room: {at, until}} on g.realm.raids.mon.wreck. A wrecked room gives nothing
   until the masons have it whole again; its tier, its beds and its people are never lost. No imports, so anything may read it */
export const wrecksOf = g => (((g && g.realm || {}).raids || {}).mon || {}).wreck || {};
/* what hordes dragged off and still hold (sim/lostraid.js), and how much lower moods settle while the guild is shaken */
export const lootOf = g => (((g && g.realm || {}).raids || {}).mon || {}).loot || [];
export const lowK = g => { const L = (((g && g.realm || {}).raids || {}).mon || {}).low; return L && (g.clock || 0) < L.until ? L.k : 0; };
export const wrecked = (g, id) => { const w = wrecksOf(g)[id]; return !!w && (g.clock || 0) < w.until; };
/* a room's tier as it works today: nothing while it is wrecked */
export const roomT = (g, id) => wrecked(g, id) ? 0 : (g.rooms || {})[id] || 0;
/* what stops while it is wrecked, said on the room's own sheet; days left, never under one */
export const WRECK_STOPS = {forge: 'Forge work waits on the anvil and nothing in it is lost.', armoury: 'Worn gear is mended at the plain pace.', infirmary: 'The wounded mend at half the pace, still in their beds.',
  yard: 'No training until it is whole.', tavern: 'No recruits come to its tables.', archive: 'Its extra experience from contracts stops.', trophy: 'The trophies are safe in crates, and their lift to spirits stops.'};
export const wreckDays = (g, id) => Math.max(1, Math.ceil(((wrecksOf(g)[id] || {}).until - (g.clock || 0))/1800));
export const wreckLine = (g, id) => { if (!wrecked(g, id)) return null; const d = wreckDays(g, id); return `Wrecked by monsters. The masons need about ${d} more day${d === 1 ? '' : 's'}. ${WRECK_STOPS[id] || ''}${g.project && g.project.room === id ? ' The building work here waits too.' : ''}`; };
