/* Rides seen in the Guild Quarter (15 Dec, the owner: "my interactions like tourneys are not visually seen"; with
   view/rides.js and view/rideart.js). The Quarter already walks a hero who sets out to the gate and through it
   (view/leave.js, iq-m5-194), seats left empty while they are away. This adds, while it is looked at:
   - the party riding out on social work carries its standard: the first of them bears the guild's banner through the
     gate (e.banner, drawn by view/world.js unitOver), so the walk out reads as the party setting out;
   - a hero home from it shows what came of it on the way in and back to their seat, for the hours the return is fresh
     (view/rides.js backMarks): bandaged and slowed if hurt, a sack of the takings, a purse, the champion's sash and cup;
   - allies riding to hold the hall against a scouted raid come in at the gate once their party is there (view/rides.js
     alliesIn), their banner at their head, and wait about the Quarter with the guild until the raid is over, then leave
     the way they came. Tapped, each says who they are and why they are here (hallmap.js personInfo's visitor card).
   View only: who is away and who has come is the sim's; nothing here writes the guild. */
import { ridesOf, alliesIn, backMarks } from './rides.js';
import { markOver } from './rideart.js';
import { guildCols } from '../sim/livery.js';
import { beginArrive, beginLeave } from './leave.js';

export const RIDE_HALL = {slow: .7, allyWhy: 'to hold the hall with the guild against the raiders'};
const ALLY_SAY = ['We came as fast as the roads let us.', 'Where do you want us on the wall?', 'They will not find this gate easy.', 'Our captain sends her word: we hold with you.'];

/* once a sync (view/hallmap.js sync): the standards, the homecomings, the allies */
export function rideHall(M, g, fresh){
  if (!M || !g || !M.walkers) return;
  stageOut(M, g);
  const rides = ridesOf(g), cols = guildCols(g);
  // the standard through the gate: the first of a party leaving on social work carries it while it walks out
  const out = new Map(); for (const P of rides) if (!P.ally && P.src === 'loan' && P.phase === 'out') out.set(P.names[0], P);
  for (const [k, w] of M.walkers){ if (w.staff || w.animal) continue;
    if (w.leave && out.has(w.name)){ if (!w.rideBanner){ w.rideBanner = true; w.banner = [cols[0], cols[1] || cols[0]]; } }
    else if (w.rideBanner && !w.leave){ w.rideBanner = false; w.banner = null; }
    // the homecoming worn in, and back to the seat
    const m = backMarks(g, w.name);
    if (m){ w.rideMarks = m; if (!w.carryDraw || w.carryDraw === markOver) w.carryDraw = markOver; if (m.hurt){ if (!w.rideSlow){ w.rideSlow = true; w.speed = RIDE_HALL.slow; } } else if (w.rideSlow){ w.rideSlow = false; w.speed = 1; } }
    else if (w.rideMarks){ w.rideMarks = null; if (w.carryDraw === markOver) w.carryDraw = null; if (w.rideSlow){ w.rideSlow = false; w.speed = 1; } } }
  allyWalkers(M, g, rides);
}

/* watched from the HUD (view/ridenote.js WATCH): a party that set out while the Quarter was not looked at (its heroes
   simply gone, as view/leave.js does for a place out of sight) is walked out of it now as it would have been, up from the
   great hall, gathered and out through the gate behind the standard. Only within RIDE_NOTE.stage of setting out */
function stageOut(M, g){ const RS = M.rideStage; if (!RS) return; M.rideStage = null; if (performance.now()/1000 - RS.at > 3) return;
  const ws = []; for (const n of RS.names){ const h = g.heroes && g.heroes[n]; if (!h || M.walkers.has(n)) continue;
    const [x, y] = M.spot('great'), w = M.walker('h_' + n, n, h.cls, h.gear, x, y); w.mood = h.mood; M.walkers.set(n, w); ws.push(w); }
  if (ws.length && !beginLeave(M, M.leaveA(), ws, {id: 'ride:' + RS.key, who: 'guild'})) for (const w of ws) M.walkers.delete(w.name); }

/* allies at the hall for its defence: in at the gate on arrival, about the Quarter, out again when the raid is over */
function allyWalkers(M, g, rides){
  const want = new Set(), came = [], [gx, gy] = M.leaveA().gate;
  for (const P of rides.filter(P => P.ally && P.raid && P.phase === 'in')){
    P.names.slice(0, 4).forEach((n, i) => { const id = 'al_' + n; want.add(id); if (M.walkers.has(id)) return;
      const h = (P.heroes || [])[i] || {}, st = {id, name: n, cls: h.cls || 'knight', room: 'great', act: 'visit', say: ALLY_SAY, visitor: P.guild, why: RIDE_HALL.allyWhy, ally: true};
      const w = M.walker(id, n, st.cls, {}, gx, gy); w.staff = st; w.rival = P.guild; w.wait = 0; if (!i) w.banner = [P.cols[0], P.cols[1] || P.cols[0]];
      M.walkers.set(id, w); came.push(w); }); }
  if (came.length && M.settled) beginArrive(M, M.leaveA(), came, {id: 'ally:' + ((g.clock || 0) | 0), who: 'guild'});
  // the raid over (15 Dec, the owner: "everyone's crowding here why. jammed or stuck"): each guild's allies gather and go
  // out together through the gate and on down the road (view/leave.js), never all walking at one spot in the gateway
  const gone = new Map(); for (const [k, w] of M.walkers) if (k.startsWith('al_') && !want.has(k) && !w.leaving && !(w.leave && w.leave.grp && w.leave.grp.kind === 'leave')){
    if (w.leave){ w.leave = null; w.fadeK = null; } w.leaving = true; const key = w.rival || k; if (!gone.has(key)) gone.set(key, []); gone.get(key).push(w); }
  for (const [key, ws] of gone) if (!beginLeave(M, M.leaveA(), ws, {id: 'allyout:' + key + ':' + ((g.clock || 0) | 0), who: 'guild'})) for (const w of ws) M.walkers.delete(w.id);
}
export { alliesIn };
