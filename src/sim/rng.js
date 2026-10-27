/* Seeded randomness. Every run is reproducible from its seed. */
export function rng(seed){
  let a = seed >>> 0;
  const next = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const r = () => next();
  r.int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  r.pick = arr => arr[Math.floor(next() * arr.length)];
  r.chance = p => next() < p;
  r.range = (lo, hi) => lo + next() * (hi - lo);
  r.weighted = items => { let t = 0; for (const [, w] of items) t += w; let x = next() * t; for (const [v, w] of items){ x -= w; if (x <= 0) return v; } return items[items.length - 1][0]; };
  r.shuffle = arr => { for (let i = arr.length - 1; i > 0; i--){ const j = Math.floor(next() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  r.state = () => a; r.setState = s => { a = s >>> 0; };
  return r;
}
export function hashSeed(...parts){ let h = 2166136261; for (const p of parts){ const s = String(p); for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } } return h >>> 0; }
