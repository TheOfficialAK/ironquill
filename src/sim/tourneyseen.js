/* The Guild Tourney as it may be seen (the owner, 15 Dec: "a bout's result stays hidden until it has played"). The day is
   settled at its hour (sim/tourney.js bracket) and our bouts are then fought again before the crowd one after another
   (C.show), the heralds' words for each cried as it ends (C.tell). Every result the day settles carries when it is told:
   a round's bout (C.rounds[].at), the beast round's (C.beast.went[].at), the champions (C.champAt), each pass of the joust
   and its winner (C.joust.passes[].at, the passes between two other guilds C.joust.side[].at, C.joust.champAt), the archery and the melee and each melee bout (C.events[].at,
   .bouts[].at), the renown (C.renownAt), the cup's and the laurels' place in the trophy hall (trophies' seenAt), the
   banner (seenAt) and the season's line in the past tourneys (T.log[].at). What was there before the day is kept until the
   show is over (C.over): the holders of the title (C.prevHolder), the cups won (C.prevWon) and each of our riders' own
   tourney record (C.pre). Everything the player can see reads through here, so nothing tells a result before its bout
   has played; once it has, or once the show is over, it is shown as it now is. View only: the sim's own state is never
   changed, and a save without these times (before 15 Dec) is shown whole, as it always was. */
const now = g => (g && g.clock) || 0;
const T_ = g => (g && g.realm && g.realm.tourney) || null;
const C_ = g => { const T = T_(g); return T && T.cur ? T.cur : null; };
/* a result told at `at` has been told by now */
export const knownAt = (g, at) => at == null || now(g) >= at;
/* the day is settled but its show not over */
export const tourneyHiding = g => { const C = C_(g); return !!(C && C.done && C.over != null && now(g) < C.over); };
/* the trophies as the hall shows them: none still waiting on its bout */
export const trophiesSeen = g => ((g && g.trophies) || []).filter(t => knownAt(g, t.seenAt));
export const bannersSeen = g => ((T_(g) || {}).banners || []).filter(b => knownAt(g, b.seenAt));
export const logSeen = g => ((T_(g) || {}).log || []).filter(e => knownAt(g, e.at));
/* the holders of the title: last season's until this one's final has played */
export function holderSeen(g){ const T = T_(g), C = C_(g); if (!T) return null; return C && C.done && !knownAt(g, C.champAt) && C.prevHolder !== undefined ? C.prevHolder : (T.holder || null); }
export function wonSeen(g){ const T = T_(g), C = C_(g); if (!T) return 0; return C && C.done && !knownAt(g, C.champAt) && C.prevWon != null ? C.prevWon : (T.won || 0); }
/* a hero's own tourney record as shown: as it stood before the day until the show is over */
export function recordSeen(g, n){ const C = C_(g), h = g && g.heroes && g.heroes[n]; if (C && C.pre && C.pre[n] && tourneyHiding(g)) return C.pre[n]; return h ? h.tourney || null : null; }
/* this season's tourney as it may be shown: each result not yet told left as still to come (pending: the pairing only) */
export function curSeen(g, C){ C = C || C_(g); if (!C) return null; if (!C.done) return C;
  const k = at => knownAt(g, at), out = Object.assign({}, C);
  out.rounds = (C.rounds || []).map(r => k(r.at) ? r : {round: r.round, a: r.a, b: r.b, us: r.us, pending: true});
  if (C.beast) out.beast = Object.assign({}, C.beast, {went: C.beast.went.map(e => k(e.at) ? e : {name: e.name, us: e.us, pending: true})});
  if (!k(C.champAt)){ out.champ = null; out.champName = null; out.champPending = true; out.champPurse = null; }
  if (C.joust){ const J = C.joust; out.joust = Object.assign({}, J, {passes: (J.passes || []).filter(p => k(p.at)), side: (J.side || []).filter(p => k(p.at))}); if (!k(J.champAt)){ out.joust.champ = null; out.joust.pending = true; out.joust.purse = null; } }
  out.events = (C.events || []).map(e => k(e.at) ? e : {k: e.k, pending: true, bouts: (e.bouts || []).filter(b => k(b.at))});
  if (!k(C.renownAt)){ out.renown = null; out.wins = null; }
  if (tourneyHiding(g)) out.purse = null;
  return out; }
