/* How much of the realm's life time away is worth (iq-m5-072, the user, 2 Nov: "if I missed a few days I won't miss
   out much"; they chose "away small, longer road"). The first half hour away counts in full; after that time away
   slows so that a whole day away is worth about one hour of play (three days in the realm), and each further day about
   one hour more, up to four days away. Play's own pace is unchanged, so the road to the end game is longer for a
   player who leans on time away.
   AWAY_TIERS: [until this many real seconds away, each second away lives this many seconds]. */
export const AWAY_FULL = 1800, AWAY_DAY = 86400, AWAY_MAX = 4*86400;
export const AWAY_TIERS = [[AWAY_FULL, 1], [AWAY_DAY, (3600 - AWAY_FULL)/(AWAY_DAY - AWAY_FULL)], [AWAY_MAX, 3600/AWAY_DAY]];
/* the real seconds the realm lives for this many real seconds away (never more than AWAY_MAX's worth) */
export function awayLived(secs){
  let left = Math.min(AWAY_MAX, Math.max(0, secs)), from = 0, out = 0;
  for (const [to, k] of AWAY_TIERS){ const span = Math.min(left, to - from); if (span <= 0) break; out += span*k; left -= span; from = to; }
  return out;
}
/* the most the realm may live for any absence: what the policing holds the catch-up to */
export const AWAY_CAP = awayLived(AWAY_MAX);
/* the rule in plain words, for the Since you left sheet, its tip and the handbook */
export const AWAY_WORDS = 'Time away slows after the first half hour: a day away is worth about an hour of play, each further day about an hour more, up to four days.';
/* a contract the summary model would settle fits in what is left of the time away (else the Company waits at its door
   and the contract begins when you are back) */
export const AWAY_TICKS = 12000;
export const fitsAway =(C, clock, t) => !C || t <= C.end - (clock || 0);
/* settle time away up to C.end, within a time budget (milliseconds), through the game's own hooks:
   api.clock() the realm's clock, api.live() a contract under way, api.stepLive(most) plays up to `most` of its ticks
   (unseen) and returns how many it played and whether it ended, api.advance(dt) moves the realm on dt sim seconds,
   api.nextIn() the sim seconds to the next thing that happens on the Company's road or stay, api.now() a timer.
   Never moves the clock past C.end: what is left of a contract under way goes on from there, watched. Returns true
   when the time away is all settled. Used by main.js and the policing (tools/police/away.mjs) alike. */
export function settleAway(C, api, budget, DT, DAY){
  const t0 = api.now();
  while (api.clock() < C.end - 1e-6 && api.now() - t0 < budget){
    if (api.live()){
      // played out unseen tick by tick, at most AWAY_TICKS of it (a phone settles that in a second or two): a contract
      // longer than that is left where it stands and you watch the rest, the realm living only up to it
      const room = AWAY_TICKS - (C.ticks || 0), most = Math.max(1, Math.min(room, Math.floor((C.end - api.clock()) / DT))), r = api.stepLive(Math.min(400, most));
      C.ticks = (C.ticks || 0) + r.n;
      if (!r.ended && r.n >= most){ C.midContract = true; break; }      // the time away is spent mid-contract
      continue;
    }
    const dt = Math.min(Math.max(1, api.nextIn()), C.end - api.clock(), DAY/4); if (dt <= 0) break;
    api.advance(dt);
  }
  C.left = Math.max(0, C.end - api.clock());
  return C.left <= 1e-6 || !!C.midContract;
}
