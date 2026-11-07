// Tolls the Company will not pay (iq-m5-136, the user's point 12, 7 Nov): guilds played for weeks as the game plays
// them; every toll on the road followed: how it went (paid, bargained, fought, gone round), and for each one gone round
// (or beaten by the toll men) that the Company turned back where it stood (the new road starts at its feet, no jump),
// went round by another road or a track off it, the hours that added, and that it still reached where it was going.
// Usage: node tools/tollround136.mjs [guilds=6] [days=40]
import { player } from './police/sim.mjs';
const Re = await import('../src/sim/realm.js'), Tr = await import('../src/sim/trip.js'), Ct = await import('../src/sim/continuity.js');
export async function tollRounds(guilds = 6, days = 40){
  const out = {tolls: 0, branch: {}, round: 0, road: 0, track: 0, jump: 0, extra: [], reached: 0, lost: 0, breaks: [], scenesBack: 0};
  for (let k = 0; k < guilds; k++){
    const {g, advance} = await player(7300 + k*7919); g.charter.temperament = ['Bold', 'Steady', 'Careful'][k % 3];
    let watch = null, prev = Ct.snapshot(g);
    for (let h = 0; h < days*24*4; h++){
      const T0 = g.realm.trip, before = T0 && T0.phase === 'out' ? Tr.partyAt(g) : null, rnd0 = T0 && T0.round;
      advance(Re.HOUR/4);
      const T = g.realm.trip;
      if (T && T.events) for (const e of T.events) if (e.id === 'toll' && !e.counted){ e.counted = true; out.tolls++; const b = (e.res || {}).branch || '?'; out.branch[b] = (out.branch[b] || 0) + 1; if (e.won === false) out.lost++; }
      if (T && T.round && T.round !== rnd0){ out.round++; out[T.round.by]++; out.extra.push(T.round.extra);
        const pa = Tr.partyAt(g), p0 = T.path[0], d = Math.hypot(p0[0] - T.round.at[0], p0[1] - T.round.at[1]); if (d > .5 || !pa) out.jump++;
        watch = {T, dest: T.site || T.dest}; }
      if (watch && (!T || T !== watch.T || T.phase !== 'out')){ if (T && (T.phase === 'delve' || T.phase === 'home' && (T.place === watch.dest || T.site === watch.dest)) || (T && T.site === watch.dest)) out.reached++; watch = null; }
      if (h % 4 === 3){ for (const b of Ct.continuity(g, prev)) if (out.breaks.length < 5) out.breaks.push(b.text); prev = Ct.snapshot(g); }
    } }
  return out; }
if (import.meta.url === `file://${process.argv[1]}`){ const G = +(process.argv[2] || 6), D = +(process.argv[3] || 40), o = await tollRounds(G, D);
  console.log(`${G} guilds, ${D} days: ${o.tolls} tolls on the road: ${JSON.stringify(o.branch)}; ${o.lost} fights lost`);
  console.log(`turned back and went round: ${o.round} (${o.road} by another road, ${o.track} by a track round the chain); hours added ${o.extra.length ? `${Math.min(...o.extra)} to ${Math.max(...o.extra)}, ${(o.extra.reduce((a, b) => a + b, 0)/o.extra.length).toFixed(1)} on average` : '-'}; reached where it was going ${o.reached} of ${o.round}`);
  console.log(o.jump ? `JUMPED ${o.jump} times` : 'no jump: each new way starts where the Company stood'); if (o.breaks.length) console.log('continuity: ' + o.breaks.join(' / ')); }
