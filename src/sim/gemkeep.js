/* Gems never lost (iq-m5-353, the user: "if i had a good set of gems then found a better weapon wouldn't i lose all my
   gems"). A gem set in a piece goes with the piece only while the guild keeps it: when a hero's piece is replaced its gems
   move into the new piece's free sockets and the rest come out; when a piece leaves the guild (sold, salvaged, left
   behind) every gem in it comes out first. The callers put what comes out where the piece was: the forge's pouch at the
   hall, the Company's pack while it is away, a contract's own finds inside a dungeon. Pure: no dice, nothing drawn. */
import { lootOf } from './wreck.js';

/* every gem set in a piece, taken out (its sockets left empty); notes how many on the piece for its card and THE HAUL */
export function takeGems(it){
  if (!it || !Array.isArray(it.sockets)) return [];
  const out = it.sockets.filter(Boolean); if (!out.length) return out;
  it.sockets = it.sockets.map(() => null); it.gemsOut = (it.gemsOut || 0) + out.length;
  return out;
}
/* a piece replaced on a hero: its gems into the new piece's free sockets, best first; returns those with no socket to go
   to (keep: those stay set in the old piece instead, which stays with the guild; nothing returned) */
export function moveGems(from, to, keep){
  const gems = takeGems(from); if (!gems.length) return gems;
  if (from) from.gemsOut = Math.max(0, (from.gemsOut || 0) - gems.length);
  const best = gems.slice().sort((a, b) => (b.t || 0) - (a.t || 0)), left = [];
  let n = 0;
  for (const q of best){ const i = to && Array.isArray(to.sockets) ? to.sockets.indexOf(null) : -1; if (i < 0){ left.push(q); continue; } to.sockets[i] = q; n++; }
  if (n && to) to.gemsIn = (to.gemsIn || 0) + n;
  if (from){ from.gemsMoved = (from.gemsMoved || 0) + n; if (left.length && !keep) from.gemsOut = (from.gemsOut || 0) + left.length; }
  if (keep && left.length){ let j = 0; from.sockets = from.sockets.map(q => q || (j < left.length ? left[j++] : null)); return []; }
  return left;
}
/* every gem the guild holds: the pouch, the pack, the forward camp's stash, the stash's pieces, what heroes wear (the
   policing's count; a gem only ever moves between these, or is fused into one of the next grade at the forge) */
export function gemCount(g){
  const inIt = it => it && Array.isArray(it.sockets) ? it.sockets.filter(Boolean).length : 0;
  let n = (g.gems || []).length;
  const P = g.company && g.company.pack; if (P){ n += (P.gems || []).length; for (const it of P.items || []) n += inIt(it); }
  const C = g.realm && g.realm.camp; if (C){ for (const it of C.stash || []) n += inIt(it); n += ((C.haul && C.haul.gems) || []).length; for (const it of (C.haul && C.haul.curios) || []) n += inIt(it); }      /* (14 Dec) the camp's haul waiting for its carrier */
  for (const it of g.stash || []) n += inIt(it);
  for (const L of lootOf(g)) for (const it of L.items) n += inIt(it);      /* dragged off by a horde, to be won back (sim/lostraid.js) */
  for (const c of (g.realm && g.realm.couriers && g.realm.couriers.list) || []){ const K = c.cargo || {}; n += (K.gems || []).length; for (const it of K.items || []) n += inIt(it); }      /* on the road home */
  for (const j of (g.forge && g.forge.queue) || []) if (j.kind === 'fuse' && j.gem) n += 1;      /* a fused gem on the anvil */
  for (const h of Object.values(g.heroes || {})) for (const it of Object.values(h.gear || {})) n += inIt(it);
  return n;
}
/* the card's and THE HAUL's words for what happened to a piece's gems */
export function gemWords(it){
  if (!it) return '';
  const a = it.gemsMoved || 0, b = it.gemsOut || 0, w = k => k === 1 ? 'gem' : 'gems';
  if (a && b) return `${a} ${w(a)} moved to the piece that replaced it, ${b} back to the pouch`;
  if (a) return `its ${a === 1 ? 'gem' : a + ' gems'} moved to the piece that replaced it`;
  if (b) return `its ${b === 1 ? 'gem' : b + ' gems'} taken out and kept`;
  return '';
}
/* the policing's eyes (a gem truly gone by design: fused into one of the next grade, taken by robbers or raiders); nothing
   reads it back and nothing is saved, so the sim is unchanged */
export function gemSpent(n, why){ const T = globalThis.__IQ_GEMS; if (T && n > 0){ T.spent = (T.spent || 0) + n; (T.why || (T.why = {}))[why] = ((T.why || {})[why] || 0) + n; } }
