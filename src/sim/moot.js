/* The Guildmoot's field (24 Dec, world-growth/new-places.md): which guilds have a tent there now, read live from the
   realm's own guilds and never saved. The field keeps a peace between the ropes: a Nemesis pitches at the far edge and
   will not spar; a guild whose raid on the hall the feed has told of, or that our own warband rides on, has struck its
   tent until two days after; a guild whose party is out leaves one hand behind a half shut flap. The Ashen Cult never
   comes. Pure: read by the acts (sim/newplaces.js), the marshal's sheet and the town's view (view/citymap.js). */
import { hashSeed } from './rng.js';
import { the, The } from './words.js';

export const MOOT = {tents: 6, after: 2*24*75};      // (after: two days, as long as the peace that follows a raid, sim/vault.js protectUntil)
const HOUR = 75;
/* the guilds with whom there is open war, as far as the player has been told (a raid's plan is told as it is made) */
export function atWar(g){ const R = g.realm || {}, D = R.raids || {}, W = R.war || {}, t = g.clock || 0, out = new Set(), add = P => { if (P){ out.add(P.by); for (const z of P.joint || []) if (z && z.id != null) out.add(z.id); } };
  add(D.plan); add(D.live); add(W.band);
  const byName = n => { const q = ((R.rivals && R.rivals.list) || []).find(z => z.name === n); if (q) out.add(q.id); };
  if (D.last && (D.protectUntil || 0) > t){ byName(D.last.by); for (const n of D.last.joint || []) byName(n); }
  for (const l of W.log || []) if (l && l.ours && l.at + MOOT.after > t) out.add(l.by);
  for (const [id, till] of Object.entries(W.truce || {})) if (till > t) for (const w of [...out]) if (String(w) === id && !(D.plan && D.plan.by === w) && !(D.live && D.live.by === w)) out.delete(w);      // a truce brings the tent back
  return out; }
/* the tents: {id, name, cols, banner, look 0 open 1 half shut 2 struck, stand 'ally'|'friend'|'plain'|'cool'|'nemesis', q}; the
   same guilds keep the same pitches while they last, allies nearest ours and a Nemesis last, at the far edge */
export function mootTents(g){ const R = g && g.realm; if (!R || !R.rivals) return [];
  const pacts = new Set((((R.together || {}).pacts) || []).map(p => p.id)), war = atWar(g), t = g.clock || 0;
  const rank = q => pacts.has(q.id) ? 0 : q.stand < -60 ? 2 : 1;
  const come = R.rivals.list.filter(q => q.alive && !q.cult).sort((a, b) => (pacts.has(b.id) - pacts.has(a.id)) || hashSeed('moot', R.seed, a.id) - hashSeed('moot', R.seed, b.id)).slice(0, MOOT.tents);
  return come.sort((a, b) => rank(a) - rank(b)).map(q => ({id: q.id, name: q.name, cols: (q.banner || {}).cols || ['#8a8a96', '#c8c0b0'], q,
    look: war.has(q.id) ? 2 : q.trip && q.trip.end > t ? 1 : 0, stand: pacts.has(q.id) ? 'ally' : q.stand < -60 ? 'nemesis' : q.stand < -20 ? 'cool' : q.stand >= 20 ? 'friend' : 'plain'})); }
/* the pitches in their order from ours to the far edge: the guilds from the near end, a Nemesis from the far one */
export function mootPitches(g){ const A = mootTents(g), out = Array(MOOT.tents).fill(null); let a = 0, b = MOOT.tents - 1; for (const T of A) if (T.stand === 'nemesis') out[b--] = T; else out[a++] = T; return out; }
/* who will step into the ring with ours: anyone whose tent stands, but never a Nemesis */
export const sparTents = g => mootTents(g).filter(T => T.look < 2 && T.stand !== 'nemesis');
export const hourKey = g => Math.floor(((g && g.clock) || 0)/HOUR);
/* what the marshal says of the field, a line or two for the building's sheet */
export function mootLines(g){ const A = mootTents(g), L = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0], up = A.filter(T => T.look < 2).map(T => the(T.name)), down = A.filter(T => T.look === 2), nem = A.filter(T => T.look < 2 && T.stand === 'nemesis'), out = [];
  out.push({text: up.length ? `Pitched on the field: ${L(up)}.` : 'No other guild is pitched on the field just now.', col: 'faint', tip: 'sig:gm-ring'});
  for (const T of down) out.push({text: `${The(T.name)} struck their tent: nobody who is at war with «G» may camp on the field. The pitch is kept for them.`, col: 'gold', tip: 'sig:gm-ring'});
  for (const T of nem) out.push({text: `${The(T.name)} pitched at the far edge and will not step into the ring with «G».`, col: 'faint', tip: 'sig:gm-ring'});
  return out; }
