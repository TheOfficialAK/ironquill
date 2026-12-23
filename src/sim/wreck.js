/* Rooms monsters have wrecked (sim/monraid.js): {room: {at, until}} on g.realm.raids.mon.wreck. A wrecked room gives nothing
   until the masons have it whole again; its tier, its beds and its people are never lost. No imports, so anything may read it */
export const wrecksOf = g => (((g && g.realm || {}).raids || {}).mon || {}).wreck || {};
export const wrecked = (g, id) => { const w = wrecksOf(g)[id]; return !!w && (g.clock || 0) < w.until; };
/* a room's tier as it works today: nothing while it is wrecked */
export const roomT = (g, id) => wrecked(g, id) ? 0 : (g.rooms || {})[id] || 0;
