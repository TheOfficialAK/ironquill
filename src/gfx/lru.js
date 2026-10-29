/* A cache bounded by a pixel budget (iq-m5-034, the World Builder engine): what is painted once and kept (3D props,
   the realm map's art, the lit copies of sprites) stays only while the pixels it holds fit the budget; the least
   recently used is dropped first and painted again if it is wanted again. Whoever holds a painting keeps it: dropping
   it from the cache only means the next ask paints it anew. stats() tells the policing and the debug handle how full
   each cache is. */
const ALL = [];
export class PixelLru {
  constructor(name, budget, sizeOf){ this.name = name; this.budget = budget; this.sizeOf = sizeOf || (v => v && v.px ? v.px : v && v.width ? v.width*v.height : 1); this.map = new Map(); this.px = 0; this.drops = 0; ALL.push(this); }
  has(k){ return this.map.has(k); }
  get(k){ if (!this.map.has(k)) return undefined; const e = this.map.get(k); this.map.delete(k); this.map.set(k, e); return e.v; }
  set(k, v){ const old = this.map.get(k); if (old){ this.px -= old.n; this.map.delete(k); }
    const n = Math.max(1, this.sizeOf(v) | 0); this.map.set(k, {v, n}); this.px += n;
    for (const [k2, e] of this.map){ if (this.px <= this.budget) break; if (k2 === k) continue; this.map.delete(k2); this.px -= e.n; this.drops++; }
    return v; }
  /* the value for k, made (and kept) when missing */
  take(k, make){ if (this.map.has(k)) return this.get(k); return this.set(k, make()); }
  get size(){ return this.map.size; }
  clear(){ this.map.clear(); this.px = 0; }
}
export const cacheStats = () => ALL.map(c => ({name: c.name, n: c.map.size, px: c.px, budget: c.budget, drops: c.drops}));
