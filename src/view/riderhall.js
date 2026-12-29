/* The morning after the riders came (29 Dec; sim/riders.js, view/riderroad.js). Those who rode in are still at the hall when
   it is over: they carry on from where they stood when the last blow fell. Their hurt are put to bed in the infirmary and
   tended by the nurse; the rest eat at the hall's tables, talk with whoever they stood beside, and sleep if it is night.
   Their dead lie on biers in the great hall with candles by them, their own keeping watch there and the guild's heroes
   coming to stand a while. Their horses wait by the road all this time. Some hours later, by day, each party goes: a
   guild and one alone in the saddle, down the whole road behind the standard, a fallen rider's horse led home with nobody
   on it; a town's people on foot. View only: who came, who is hurt and who is dead are the raid's (g.realm.raids.after). */
import { DAY, HOUR } from '../sim/realm.js';
import { riderKit } from '../sim/run.js';
import { looking } from './leave.js';
import { the } from '../sim/words.js';
import { RIDER_SAY } from '../sim/ridertalk.js';
import { RIDEIN, askHorses, figureOf, hash, horse, onRoad, standard, stepOf, vergeAt, waitDir, warmHorses } from './riderroad.js';
import { markOver } from './rideart.js';

export const RIDERHALL = {stay: 5, day: [8, 17], next: 8.5, gap: .12, tended: 2,      // hours they stay; between which hours they set out, else at 'next' in the morning; between one party and the next; hours before anyone sleeps
  home: 5.4, wait: 40, hurt: .7, vigil: .55, respects: .1, biers: 4};      // tiles a second on the way home; seconds a party waits for its slowest; a hurt one's pace; how often a mourner, and a hero of ours, turns to the biers; how many are laid out
export const RIDER_COLS = ['#b8a070', '#6a5a3c'];      // a town's or one alone: no colours of their own, so homespun
const hourOf = c => (c % DAY)/HOUR;
/* when they set out for home: some hours after it was over, by daylight */
export function leaveAt(at){ const t = at + RIDERHALL.stay*HOUR, h = hourOf(t); if (h >= RIDERHALL.day[0] && h <= RIDERHALL.day[1]) return t; const d = Math.floor(t/DAY)*DAY + RIDERHALL.next*HOUR; return d >= t ? d : d + DAY; }
const partyLeave = (A, i) => leaveAt(A.at) + i*RIDERHALL.gap*HOUR;
/* the dead still lying in the great hall now: [{name, no, cols}] (view/hallmap.js dress, and its key) */
export const biersOf = g => { const A = ((g.realm || {}).raids || {}).after; if (!A || !A.riders) return []; const c = g.clock || 0; return A.riders.flatMap((C, no) => c < partyLeave(A, no) ? C.dead.map(name => ({name, no, cols: C.cols})) : []).slice(0, RIDERHALL.biers); };
/* where they lie: side by side in the clear of the great hall, a candle stand at each end of the row */
export function layBiers(map, put){ const B = biersOf(map.g || {}), R = map.L.rooms.great; map.biers = []; if (!B.length || !R) return; const y0 = R.y + Math.floor(R.h*.74), x0 = R.x + Math.floor(R.w/2) - B.length*2 + 1;
  for (const [i, b] of B.entries()) for (let k = 0; k < 24; k++){ const x = x0 + i*4 + [0, 1, -1, 2, -2, 3][k % 6], o = x > R.x + 1 && x + 3 < R.x + R.w && put('bier', x, y0 + [0, 1, -1, -2][Math.floor(k/6)], hash(b.name) % 3*2); if (!o) continue;
    map.biers.push({...b, x: o.x + 1, y: o.y + .5}); for (const cx of [o.x - 1, o.x + 2]) put('f_candelabra', cx, o.y, i % 2); break; } }

/* the parties at the hall now, or null */
function state(map, g){ const A = ((g.realm || {}).raids || {}).after; if (!A || !A.riders || !A.riders.length || (g.clock || 0) > A.until) return map._rd = null;
  if (map._rd && map._rd.at === A.at) return map._rd; const rep = (((g.realm || {}).raids || {}).replays || []).slice().reverse().find(r => (r.inputs.riders || []).some(p => p.key === A.riders[0].key)), I = rep && rep.inputs, S = map._rd = {at: A.at, A, P: []}, d = map.L.d;
  A.riders.forEach((C, no) => { const src = I && I.riders.find(p => p.key === C.key), i0 = src ? I.riders.indexOf(src) : no; S.P.push({C, no, at: partyLeave(A, no), men: C.folk.map((f, i) => { const s = hash(f.name, 5), p = src && src.heroes.find(h => h.name === f.name);
      return {f, i, rank: Math.floor(i/2), back: Math.floor((C.n - 1)/2) - Math.floor(i/2), side: C.n === 1 ? 0 : i % 2 ? 1 : -1, coat: s >> 3 & 3, sway: s % 628/100, cols: C.kind === 'guild' ? C.cols : RIDEIN.plain[s % 3], dead: C.dead.includes(f.name), hurt: C.hurt.includes(f.name),
        wait: vergeAt(d, d.raid.entry[0], d.raid.entry[1], i0, i), gear: p ? riderKit(I, p) : {}, t0: null}; })}); });
  return S; }
const idOf = M => 'rd_' + M.f.name;
/* once a sync, beside the allies (view/hallmap.js folk) */
export function riderHall(map, g){ const S = state(map, g), c = g.clock || 0;
  if (!S){ if (map.riderAt) map.riderAt = null; for (const [k, w] of map.walkers) if (w.staff && w.staff.rides && !w.leave) map.drop([w]); return; }
  const live = !!(g.realm.raids || {}).live;
  for (const P of S.P){ const {C} = P; if (P.gone || live) continue;
    if (c < P.at){ for (const M of P.men){ if (M.dead || map.walkers.has(idOf(M))) continue; const at = map.riderAt && map.riderAt.get(M.f.name) || map.spot('great'), w = map.walker(idOf(M), M.f.name, M.f.cls, M.gear, at[0], at[1]);
        w.staff = {id: idOf(M), name: M.f.name, cls: M.f.cls, room: 'great', act: 'visit', rides: C.key, hurt: M.hurt, why: C.why, kind: C.kind, party: C.name, role: M.f.role, lost: C.dead.length, fallen: C.dead[0] || null, again: C.again, say: RIDER_SAY[C.dead.length ? 'lost' : C.kind]}; w.rider = M; w.party = P; w.gid = C.kind === 'guild' ? C.id : null; w.nameTag = false;
        if (C.cols) w.banner = C.cols.slice(); if (M.hurt){ w.speed = RIDERHALL.hurt; w.rideMarks = {hurt: true}; w.carryDraw = markOver; } map.walkers.set(idOf(M), w); }
      continue; }
    const ws = P.men.map(M => map.walkers.get(idOf(M))).filter(Boolean);
    if (!ws.length && !P.off){ P.gone = true; continue; }
    if (!P.off){ if (!looking(map)){ map.drop(ws); P.gone = true; continue; } P.off = map.clock || 0;
      if (!C.mounted){ map.sendOff(ws, 'Setting off home'); P.gone = true; continue; }
      askHorses(P.men.flatMap(M => [0, 1, 2, 3].map(f => [f | M.coat << 3, 1])));
      for (const w of ws){ map.leavePrep(w); toHorse(map, w); } } } }
/* out through the gate to where their own horse stands */
function toHorse(map, w){ const M = w.rider, [x, y, side] = M.wait, A = map.leaveA(), out = [x - side*.9, y + .3], p = map.route(w, A.gate[0], A.gate[1]) || []; w.job = {act: 'stand', spot: {at: out}, dur: 1e4, saddling: true, noted: true, words: 'On the way out to the horses.'}; w.t = 0; w.path = [...p, A.gate.slice(), out]; }
/* what one of them is at. null: nothing of ours, the hall's own say */
export function riderJob(map, g, w){ const st = w.staff; if (!st || !st.rides) return null; const P = w.party, hr = map.hourF != null ? map.hourF : 12, c = g.clock || 0, since = (c - ((map._rd || {}).at || c))/HOUR, night = hr >= 21.5 || hr < 5.5;
  if (P && P.off && P.C.mounted){ if (!(w.path && w.path.length)) toHorse(map, w); return w.job; }
  if (st.hurt){ const b = map.S.bunk.filter(q => map.inRoom(q.at, 'infirmary')); if (b.length) return {spot: map.freeBed(b), act: 'sleep', dur: 60, words: 'Laid up in the infirmary, bandaged and mending.'}; }
  const own = (map.biers || []).filter(b => P && b.no === P.no);
  if (own.length && Math.random() < (night ? .85 : RIDERHALL.vigil)) return atBier(map, w, own, 'Keeping watch by the one who did not get up again.', 30);
  if (night && since > RIDERHALL.tended){ const j = map.sleepJob(g, w, null); if (j) return j; }
  const meal = since < 2.5 || hr >= 7 && hr < 9.5 || hr >= 12 && hr < 13.5 || hr >= 18 && hr < 20;
  if (meal && Math.random() < .75){ const s = map.seatIn(w, ['great', 'mess', 'tavern'], {table: true, pose: 'eatsit', dur: 45 + Math.random()*40}); if (s) return Object.assign(s, {meal: hr < 10 ? 'breakfast' : hr < 16 ? 'dinner' : 'supper', words: 'At the guild\'s table, eating what the cooks bring.'}); }
  if (Math.random() < .55){ const j = map.chatJob(g, w, null, {words: 'Talking it all over with whoever stood beside them.'}); if (j) return j; }
  const s = Math.random() < .5 && map.seatIn(w, ['great', 'tavern'], {pose: 'talksit', dur: 30 + Math.random()*30}); if (s) return Object.assign(s, {words: 'Off their feet at last.'});
  return {spot: {at: map.spot(Math.random() < .5 ? 'gate' : 'court')}, act: 'stand', pose: 'look', dur: 10 + Math.random()*12, words: 'Looking over the grounds they fought for.'}; }
function atBier(map, w, L, words, dur){ const b = L[Math.floor(Math.random()*L.length)], at = map.famNear(w, [b.x + (Math.random() - .5)*2.4, b.y + 1.4 + Math.random()*.8], 1.6); if (!at) return null; return {spot: {at, face: {x: b.x, y: b.y}}, act: 'stand', pose: Math.random() < .6 ? 'mourn' : 'bow', bier: true, dur: dur*(.7 + Math.random()*.6), room: 'great', words}; }
/* one of the guild's own heroes, now and then: to the biers for a while */
export function respectsJob(map, w){ if (!(map.biers || []).length || Math.random() > RIDERHALL.respects) return null; return atBier(map, w, map.biers, 'By the biers in the great hall, paying their respects to those who rode for the guild.', 12); }
/* who they are, on a tap (view/hallmap.js personInfo) */
const WHY = {brought: 'The guild brought theirs home once.', held: 'The guild stood with them against the Cult.', lent: 'The guild lent them its own when they asked.', caravan: 'The guild rode their road with them.', fire: 'The guild stood on their firebreak.', boss: 'The guild stood beside them when it was worst.', hunt: 'The guild hunted beside them.', joint: 'The guild went down into the dark with them.', rebuilt: 'The guild raised their homes again.', quest: 'The guild saw their trouble through.', rescued: 'The guild brought them out of a dungeon alive.'};
export function riderInfo(map, w, out){ const st = w.staff; out.who = st.kind === 'guild' ? `Of ${the(st.party)}, who rode for this hall` : st.kind === 'town' ? `${st.role ? st.role[0].toUpperCase() + st.role.slice(1) + ', of ' : 'Of '}${st.party}, who came up the road when the fire was lit` : 'Rode alone for this hall when the fire was lit'; out.what = WHY[st.why] || WHY.held; out.now = w.job && w.job.saddling ? 'Setting off home.' : map.doingOf(w); out.worth = true; return out; }

/* the horses waiting by the road, and the ride home: things on the ground in the hall's view (view/hallmap.js view) */
export function riderStage(map, g){ const S = map._rd, out = []; if (!S || map.sg || !map.L) return out; const d = map.L.d, look = (x, y) => !map.onScreen || map.onScreen(x, y), now0 = map.clock || 0; warmHorses();
  for (const P of S.P){ if (!P.C.mounted || P.gone) continue; let left = 0;
    if (P.off != null && !P.ride && (now0 - P.off > RIDERHALL.wait || P.men.every(M => M.dead || atHorse(map, M)))) P.ride = now0;
    for (const M of P.men){ if (M.home) continue; left++; const [x0, y0, side] = M.wait, w = map.walkers.get(idOf(M));
      if (M.t0 == null){ if (P.ride && (M.dead || atHorse(map, M) || !w)){ M.t0 = Math.max(P.ride + M.rank*.55 + (M.dead ? .4 : 0), now0); if (w){ M.fig = figureOf(w, M); map.drop([w]); } } }
      if (M.t0 == null || now0 < M.t0){ if (look(x0, y0)) out.push({x: x0, y: y0, dk: -.01, draw: (c, X, Y, now) => horse(c, X, Y, M, waitDir(side), {still: true, breath: (now*.001 + M.sway) % 3.4 < 1.5 ? 1 : 0, now: true, rider: M.t0 != null && !M.dead})}); continue; }
      const s = (now0 - M.t0)*RIDERHALL.home*Math.min(1, .35 + (now0 - M.t0)*.3), y = y0 + s; if (y > RIDEIN.far){ M.home = true; continue; } const [xr] = onRoad(d, M.lane || (M.lane = {x: x0, y: y0 - 7, back: 0, side: M.side, sway: M.sway}), 7 + s), x = x0 + (xr - x0)*Math.min(1, s/6);
      if (!look(x, y)) continue; out.push({x, y, draw: (c, X, Y, now, H) => { horse(c, X, Y, M, 1, {frame: stepOf(M, s), rider: !M.dead, now: true}); if (P.C.kind === 'guild' && M.i === 0) standard(c, X, Y, P.C, now, false); }}); }
    if (!left) P.gone = true; }
  return out; }
const atHorse = (map, M) => { const w = map.walkers.get(idOf(M)); return !!w && !(w.path && w.path.length) && w.job && w.job.saddling && Math.hypot(w.x - M.wait[0], w.y - M.wait[1]) < 1.8; };
