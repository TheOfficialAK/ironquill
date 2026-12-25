/* A cache bounded by a pixel budget (iq-m5-034, the World Builder engine): what is painted once and kept (3D props,
   the realm map's art, the lit copies of sprites) stays only while the pixels it holds fit the budget; the least
   recently used is dropped first and painted again if it is wanted again. Whoever holds a painting keeps it: dropping
   it from the cache only means the next ask paints it anew. stats() tells the policing and the debug handle how full
   each cache is.
   iq-m5-325 (the user, 19 Nov: the game slowed after a long watch on the phone): each entry remembers when it was last
   asked for (LRU_CLOCK.t, seconds, set once a frame by view/memtrim.js), so art not drawn for a while can be let go
   (trimIdle, trimLru); what is on screen is asked for every frame, so it is never the one dropped.
   WebGL stage 3 (the user's iPhone in Highmoor, 15 Dec: 80 pictures of buildings and props painted again every frame): a
   cache never lets go of what was asked for this very moment, even past its budget, so a view that needs more than the
   budget holds keeps it all painted once, not painting the oldest of it again each frame; trimIdle lets it go once unseen */
const ALL = [];
/* (433: and nothing drawn the frame before either, for every store that counts pixels, the ground's and the buildings' too:
   what this frame had not come to yet was let go for the first new picture, painted again a moment later, and that pushed out
   the next, right through the view: the lit windows of a grown Guild Quarter all painted again every frame, its buildings one
   by one while the next town was painted ahead) */
let lruT = 0, lruWas = 0;
export const LRU_CLOCK = {get t(){ return lruT; }, set t(v){ if (v !== lruT){ lruWas = lruT; lruT = v; } }};
/* drawn this frame or the one before (t: when it was last asked for): never let go for room */
export const lruFresh = t => lruT > 0 && t >= (lruWas > 0 ? lruWas : lruT);
/* told of each painting a cache lets go (412, the outside audit's item 3): the GPU drawing gives back a big picture's own
   texture at once (gfx/glbatch.js), not when the painting is collected, which on a phone may be long after. Only what was
   let go: what is asked for this very moment never is (below), so nothing on screen is copied up again because of it */
export const LRU_GONE = {fn: null};
const gone = v => { const f = LRU_GONE.fn; if (f && v && typeof v === 'object') try { f(v); } catch (e) {} };
export class PixelLru {
  constructor(name, budget, sizeOf, onDrop){ this.name = name; this.budget = budget; this.sizeOf = sizeOf || (v => v && v.px ? v.px : v && v.width ? v.width*v.height : 1); this.onDrop = onDrop || null; this.map = new Map(); this.px = 0; this.drops = 0; this.idled = 0; ALL.push(this); }      // (onDrop(k, v): told when an entry is let go, so a holder's memo of it can go too, iq-m5-325)
  has(k){ return this.map.has(k); }
  get(k){ if (!this.map.has(k)) return undefined; const e = this.map.get(k); this.map.delete(k); this.map.set(k, e); e.t = LRU_CLOCK.t; return e.v; }
  set(k, v){ const old = this.map.get(k); if (old){ this.px -= old.n; this.map.delete(k); }
    const n = Math.max(1, this.sizeOf(v) | 0); this.map.set(k, {v, n, t: LRU_CLOCK.t}); this.px += n;
    for (const [k2, e] of this.map){ if (this.px <= this.budget || lruFresh(e.t)) break; if (k2 === k) continue; this.map.delete(k2); this.px -= e.n; this.drops++; if (this.onDrop) this.onDrop(k2, e.v); gone(e.v); }
    return v; }
  /* used without being asked for (a holder drawing what it was given): kept fresh, and counted again if it had been dropped */
  touch(k, v){ const e = this.map.get(k); if (e){ if (e.t !== LRU_CLOCK.t){ this.map.delete(k); this.map.set(k, e); e.t = LRU_CLOCK.t; } return; } if (v !== undefined) this.set(k, v); }
  /* what k holds grew by n pixels after it was kept (a look's sheets and pages filling): counted, and the least recently
     used beyond the budget let go (never k itself) */
  grow(k, n){ const e = this.map.get(k); if (!e || !n) return; e.n += n; this.px += n;
    if (this.px > this.budget) for (const [k2, e2] of this.map){ if (this.px <= this.budget || lruFresh(e2.t)) break; if (k2 === k) continue; this.map.delete(k2); this.px -= e2.n; this.drops++; if (this.onDrop) this.onDrop(k2, e2.v); gone(e2.v); } }
  /* the value for k, made (and kept) when missing */
  take(k, make){ if (this.map.has(k)) return this.get(k); return this.set(k, make()); }
  /* let go of what was not asked for in the last `age` seconds (oldest first: the map is in the order of last use) */
  trimIdle(age){ const before = LRU_CLOCK.t - age; let px = 0;
    for (const [k, e] of this.map){ if (e.t >= before) break; this.map.delete(k); this.px -= e.n; px += e.n; this.idled++; if (this.onDrop) this.onDrop(k, e.v); gone(e.v); }
    return px; }
  peekV(k){ const e = this.map.get(k); return e ? e.v : undefined; }      // (what is kept under k, left where it is in the order)
  get size(){ return this.map.size; }
  clear(){ this.map.clear(); this.px = 0; }
}
export const cacheStats = () => ALL.map(c => ({name: c.name, n: c.map.size, px: c.px, budget: c.budget, drops: c.drops, idled: c.idled}));
/* every cache's idle art let go; the pixels freed */
export const trimLru = age => ALL.reduce((a, c) => a + c.trimIdle(age), 0);
