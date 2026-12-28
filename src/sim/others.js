/* Others in the dungeon the whole way (iq-m5-110; the user, 3 Nov: "other parties met in a dungeon must be there all the
   way, not appear once"). Another guild's party, or a treasure hunter or two, work the dungeon from end to end on their
   own: they come in by their own way in (or are already inside, a floor or so ahead), work their own rooms floor by floor
   (fight that room's foes, open its chests, rest when hurt), take the stair down, and on the last floor come to the lair
   door. They never stand idle: every task has an end, and a way that is barred is worked at for a while and then given up.
   This module is the party at work; sim/meet.js is who they are, what passes when the paths cross, and what is remembered.
   On the Company's floor they move for real (the run's own pathfinding, through sim/run.js mApi); on the floors the
   Company is not on they keep their own clock (`est`), so a party ahead is found further on, rooms already cleared and
   chests open, and a party behind comes down the stair later. Their fights with a room's foes are their own: the foe turns
   on them (`othersFoe`, the one hook in sim/run.js foeAct), the kill is theirs (no XP, gold or drop for the Company), and
   their hurt is a share of their strength (`O.hp`); hurt too badly, they turn back. Seeded: every draw is on the run's
   meeting stream (run.mtr).
   One that comes late (28 Dec, the owner: "yes let them follow") is on its road until its own hour (phase 'road'), comes in
   by its own way when nobody would see it appear, else by the Company's door, and catches up through the halls the Company
   has cleared (chaseStep): to join it, to watch from a few paces off, to trade, or, a guild with a reason, to wait for the
   Company to be busy or hurt with something worth taking. One that sees no such chance goes its own way. */
export const WORK = {share: .5, rooms: [3, 10], est: 280, estFloor: .1, look: 1.6, chest: [1.4, 2.4], chests: 2, hit: .13, rate: 1.3, foeHit: .009, heal: .008, healNone: .0025,
  rest: .5, down: 45, back: .24, stuck: 6, barred: 300, barWork: 18, lairWait: 160, lurk: 200, pace: .95, gap: 1.15};
const TAKE = ['cache', 'tomb', 'coffin', 'gold', 'dead', 'urn', 'sacks'];
/* what they search: never the body that holds a lost key's key (sim/sprawl.js pzKey): it is the party's to find, and they took it and left the party at the lock (the user's point 20, iq-m5-200) */
const takes = p => p.search && TAKE.includes(p.search) && p.pzKey == null;
/* a foe the others leave alone: the floor's guardians, a champion, a master and anything summoned */
export const strong = f => !!(f.boss || f.kit || f.lt || f.elite || f.rank === 'champion' || f.summoned || f.minion || f.kind === 'cage' || f.stranger);
export const est = (M, i) => WORK.est*(1 + WORK.estFloor*i)/(M.pace || 1);
const standingS = run => (run.strangers || []).filter(s => s.alive && !s.downed);
const roomAt = (run, x, y) => run.d.roomOf[Math.floor(y)*run.d.W + Math.floor(x)];
/* a free spot in a room, near its middle */
function freeIn(run, A, rm, from){
  const c = [Math.floor(rm.cx), Math.floor(rm.cy)];
  for (let k = 0; k < 4; k++) for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== k) continue;
    const x = c[0] + dx + .5, y = c[1] + dy + .5; if (A.free(x, y) && roomAt(run, x, y) === rm.id) return [x, y]; }
  return from ? null : [rm.cx, rm.cy];
}
/* beside a solid thing (a tomb, a chest) */
function besideOf(A, p, s){ let best = null;
  for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){ const x = Math.floor(p.x) + dx + .5, y = Math.floor(p.y) + dy + .5; if (!A.free(x, y)) continue;
    const dd = Math.hypot(x - s.x, y - s.y) + (dx && dy ? .4 : 0); if (!best || dd < best[2]) best = [x - dx*.15, y - dy*.15, dd]; }
  return best; }

/* ------------------------------------------------------------------ the plan of a floor: their way in, their rooms, the way on */
function entryOf(run, M, A){
  const d = run.d, O = M.O;
  if (run.floorIdx === 0 && O.own){ // their own way in: the room furthest from the party's (no stair, lair, vault)
    const e0 = d.rooms[typeof d.entrance === 'number' ? d.entrance : 0] || d.rooms[0], cand = d.rooms.filter((rm, i) => i !== d.exit && i !== d.vault && i !== d.entrance && !['vault', 'boss', 'stairs', 'key'].includes(rm.type));
    cand.sort((a, b) => Math.hypot(b.cx - e0.cx, b.cy - e0.cy) - Math.hypot(a.cx - e0.cx, a.cy - e0.cy));
    for (const rm of cand.slice(0, 6)){ const at = freeIn(run, A, rm, true); if (at && A.reach(at, [d.start[0], d.start[1]]) && (!M.late || quietWay(run, A, at))) return {room: rm.id, at, way: 'own'}; } }      // (a way in that joins the halls the party walks; the way on may still be barred, as it is for the party)
  return {room: roomAt(run, d.start[0], d.start[1]), at: [d.start[0], d.start[1]], way: 'stair'};
}
/* a way of their own only where the halls between it and the Company are clear already, and never in its sight (a squad that follows it in) */
function quietWay(run, A, at){ const C = A.lead(); if (!C || A.sees(null, at) || run.heroes.some(h => Math.hypot(h.x - at[0], h.y - at[1]) < 12)) return false; const P = A.findPath(at[0], at[1], C.x, C.y); if (!P) return false;
  const live = new Set(run.foes.filter(f => f.alive && f.room >= 0).map(f => f.room)); return !P.some(c => live.has(roomAt(run, c[0], c[1]))); }
/* after the Company through halls it has cleared (28 Dec): friends, traders and the greedy walk up to it; those who only
   want to see how it is done stay a few paces behind for a while, and go on to their own work; those after its purses
   hang back out of the light until they see their chance (it is fighting, or badly hurt) or tire of waiting, and then dare
   it only against a party with a haul worth it and no stronger than they are, else they walk up as if nothing was meant.
   Never in the master's hall */
export const CHASE = {hang: 9.5, watch: [3.6, 6], most: 420, wait: [50, 60], see: [70, 90], rush: 1.5};
function chaseStep(run, M, A, S, L, sp, dt){
  const O = M.O, T = O.task, C = A.lead(), R = run.mtr, up = run.heroes.filter(h => h.alive !== false && !h.dead && !h.downed), end = () => { O.chase = false; O.hang = false; O.task = null; };
  T.t += dt; O.hang = false; if (!C || !up.length || T.t > CHASE.most){ end(); return; }
  T.rt = (T.rt || 0) - dt; if (T.rt <= 0){ T.rt = 1.5; T.no = A.reach([L.x, L.y], [C.x, C.y]) ? 0 : (T.no || 0) + 1; if (T.no > 12){ end(); return; } }      // (a way shut behind the Company: they turn to the halls on their side)
  const dd = Math.min(...up.map(h => Math.hypot(h.x - L.x, h.y - L.y))), stand = () => { for (const s of S){ s.doing = 'wait'; s.facing = C.x > s.x ? 1 : -1; } L.anim.work = Math.floor(T.t/4) % 3 === 1 ? 'point' : 0; O.stuckT = 0; };
  const walk = (k, near) => { L.anim.work = 0; if (T.no){ stand(); return; } stepTo(run, M, A, L, [C.x, C.y], sp*k, near); follow(run, M, A, S, sp*k); };
  if (M.temper === 'cutthroat' && !M.rush){ O.hang = true; if (run.arena){ stand(); return; }
    const seen = A.sees(null, [L.x, L.y]), hurt = up.length < run.heroes.length || up.reduce((a, h) => a + h.hp/h.maxHp, 0)/up.length < .5; if (T.pat == null) T.pat = CHASE.wait[0] + R()*CHASE.wait[1];
    if (dd < CHASE.hang + 3) T.near = (T.near || 0) + dt;
    if (T.near && (run.inFight || hurt || seen || T.near > T.pat)){ if (run.inFight || hurt || (run.gold > run.gs*60 && up.length <= S.length + 1)) M.rush = true; else { M.temper = 'neutral'; M.kind = 'nod'; M.warm = false; } O.hang = false; return; }
    if (dd > CHASE.hang) walk(1.2, .5); else stand(); return; }
  if (M.rush){ walk(CHASE.rush, .5); return; }
  if (M.temper === 'neutral' && M.met){ if (O.see == null) O.see = CHASE.see[0] + R()*CHASE.see[1]; O.see -= dt; if (O.see <= 0){ end(); return; }
    if (run.arena || dd < CHASE.watch[1]) stand(); else walk(1.15, CHASE.watch[0]); return; }
  if (dd < 2.6) stand(); else walk(1.25, 1.6);
}
function routeOf(run, M, A, E){
  const d = run.d, R = run.mtr, from = E.room, rooms = d.rooms.filter((rm, i) => { if (i === from || i === d.exit || i === d.vault || ['vault', 'boss', 'stairs', 'entrance'].includes(rm.type)) return false; const at = freeIn(run, A, rm, true); return !!at && A.reach(E.at, at); });
  const n = Math.max(WORK.rooms[0], Math.min(WORK.rooms[1], Math.round(rooms.length*WORK.share)));
  const worth = rm => 1 + d.props.filter(p => takes(p) && roomAt(run, p.x, p.y) === rm.id).length*.6 + run.foes.filter(f => f.alive && f.room === rm.id && !strong(f)).length*.25;
  const pool = rooms.map(rm => ({rm, w: worth(rm)*(.6 + R()*.8)})).sort((a, b) => b.w - a.w).slice(0, n).map(q => q.rm);
  // nearest first from where they stand: a walk that makes sense, then the way on
  const out = []; let at = d.rooms[from] || d.rooms[0];
  while (pool.length){ let bi = 0; for (let i = 1; i < pool.length; i++) if (Math.hypot(pool[i].cx - at.cx, pool[i].cy - at.cy) < Math.hypot(pool[bi].cx - at.cx, pool[bi].cy - at.cy)) bi = i; at = pool.splice(bi, 1)[0]; out.push(at.id); }
  return out;
}
/* where the lair door is: the last cell outside the master's room on the way in */
function lairDoor(run, A, from){
  const d = run.d, B = d.rooms[d.exit]; if (!B) return null; const P = A.findPath(from[0], from[1], B.cx, B.cy);
  let k = P && P.length ? P.findIndex(([x, y]) => roomAt(run, x, y) === d.exit) : -1;
  if (k < 0){ const nb = (B.links || []).map(i => d.rooms[i]).filter(Boolean)[0], o = nb && freeIn(run, A, nb, true), i = freeIn(run, A, B, true); return o && i ? {out: o, ins: i} : null; }      // (a long way: the room before the lair's)
  const k0 = Math.max(0, k - 2); return {out: P[k0], ins: P[Math.min(P.length - 1, k + 2)]};
}

/* ------------------------------------------------------------------ the strangers themselves */
export function spawnParty(run, M, A, at, look){
  const R = run.mtr; run.strangers = run.strangers.filter(s => s.alive);
  const D = look && look.dir || [.7071, .7071];
  for (let i = 0; i < M.n; i++){ let x = at[0] - D[0]*WORK.gap*i + (i % 2 ? .35 : -.35)*(i ? 1 : 0), y = at[1] - D[1]*WORK.gap*i; if (!A.free(x, y)){ x = at[0] + (i % 2 ? .5 : -.5)*(i ? 1 : 0); y = at[1] + (i > 1 ? .5 : 0); if (!A.free(x, y)){ x = at[0]; y = at[1]; } }
    const c = M.cls[i % M.cls.length], nm = M.members[i];
    const s = {id: run.nextId++, team: 2, npc: true, stranger: true, nameTag: i === 0, tag: M.tag, tagCol: M.tagCol, name: nm, cls: c, gear: A.kit(c, M.lv, i + 7*(M.uid || 0)), banner: M.cols, x, y, px: x, py: y, hp: 1, maxHp: 1, alive: true, downed: false, facing: R() < .5 ? -1 : 1,
      torch: i === 0, anim: {atk: 0, hit: 0, cast: 0, walk: 0, work: 0}, path: null, pathT: 0, cd: 1 + i*.4, doing: 'walk', idleT: 0, ox: x, oy: y};
    run.strangers.push(s); }
  return standingS(run);
}
const gone = run => { for (const s of run.strangers || []) s.alive = false; };
/* they come onto the Company's floor: down the stair or by their own way in, `frac` of their round already done (the
   rooms before that point worked: their foes dead, their chests open) */
export function come(run, M, A, frac){
  const O = M.O, E = entryOf(run, M, A);
  if (E.way === 'stair' && run.floorIdx === 0 && O.own && !(frac > 0)){ O.own = false; O.arrive = 25; O.phase = 'virtual'; return; }      // (no way in of their own joins these halls: they come in behind the party by its door)
  O.phase = 'here'; O.entry = E; O.route = routeOf(run, M, A, E); O.ri = 0; O.task = null; O.trail = []; O.stuckT = 0; O.best = 1e9;
  const k = Math.max(0, Math.min(O.route.length, Math.floor((frac || 0)*(O.route.length + 1))));
  for (let i = 0; i < k; i++) workedOff(run, M, run.d.rooms[O.route[i]]);
  O.ri = k; let at = E.at;
  if (k > 0){ const rm = run.d.rooms[O.route[k - 1]]; at = freeIn(run, A, rm) || at; }
  if (k >= O.route.length && frac >= 1) at = E.at;
  spawnParty(run, M, A, at);
  if (E.way === 'own' && k === 0) M.cameOwn = true;
}
/* a room they worked while the Company was elsewhere: its ordinary foes fallen to them, its chests open */
function workedOff(run, M, rm){ if (!rm) return; const O = M.O;
  for (const f of run.foes) if (f.alive && f.room === rm.id && !strong(f) && !f.aware){ f.alive = false; f.hp = 0; f.byOthers = true; O.kills++; O.loot += Math.round(15*run.gs); }
  let n = 0; for (const p of run.d.props) if (n < WORK.chests && takes(p) && !p.searched && !p.claim && !p.hidden && roomAt(run, p.x, p.y) === rm.id){ p.searched = true; p.byOthers = true; if (p.after) p.type = p.after; O.chests++; O.loot += Math.round((20 + 10*run.floorIdx)*run.gs); n++; }
}
/* off the Company's floor: their own clock */
export function offFloor(run, M, A, dt){
  const O = M.O; if (O.phase === 'gone') return;
  if (O.phase === 'road'){ if (run.t < O.due) return;      // at the mouth: in by a way of their own, or down the cleared floors after the Company
    O.phase = 'virtual'; O.depth = run.floorIdx; if (run.floorIdx){ O.arrive = WORK.down*run.floorIdx; return; } come(run, M, A, 0); return; }
  if (O.phase === 'lair'){ O.lairT += dt; lairTimers(run, M, A); return; }
  if (O.arrive != null){ O.arrive -= dt; if (O.arrive > 0) return; O.arrive = null; O.t = 0; if (O.depth === run.floorIdx) come(run, M, A, 0); return; }
  if (O.depth === run.floorIdx){ come(run, M, A, O.t/est(M, O.depth)); return; }
  O.t += dt; const need = est(M, O.depth); if (O.t < need) return;
  if (O.depth < run.floors - 1){ O.depth++; O.t -= need; if (O.depth === run.floorIdx){ O.t = 0; come(run, M, A, 0); } return; }
  reachLair(run, M, A, false);
}
/* the Company comes down onto a new floor: where are they? */
export function onFloor(run, M, A){
  const O = M.O; if (O.phase === 'road') return; run.strangers = [];
  if (O.chase && O.phase !== 'gone'){ O.phase = 'virtual'; O.depth = run.floorIdx; O.arrive = Math.max(0, O.arrive || 0) + WORK.down*(.4 + run.mtr()*.4); return; }      // (after the Company, a floor behind)
  if (O.phase === 'here'){ // they were on the floor the Company has left: their clock carries on from how far round they were
    O.phase = 'virtual'; O.t = est(M, O.depth)*Math.min(.95, O.ri/Math.max(1, O.route.length + 1)); }
  if (O.phase === 'gone') return;
  if (O.phase === 'lair'){ if (run.floorIdx === run.floors - 1) placeLair(run, M, A); return; }
  if (O.arrive == null && O.depth === run.floorIdx) come(run, M, A, O.t/est(M, O.depth));
}

/* ------------------------------------------------------------------ the lair: reached first, they wait, lurk, try it, or turn back */
const LAIR = {friendly: 'wait', cutthroat: 'lurk', trader: 'back', needy: 'back', neutral: 'try', greedy: 'try'};
function reachLair(run, M, A, here){
  const O = M.O, L = here && run.heroes.find(h => h.alive && !h.downed), near = L && run.strangers.some(s => s.alive && Math.hypot(s.x - L.x, s.y - L.y) < 12);
  let how = LAIR[M.temper] || 'try'; if (here && run.arena) how = M.temper === 'friendly' ? 'wait' : 'back'; else if (near && M.temper === 'neutral') how = 'back';      // (the Company is at it, or close: a friend waits or joins, the rest leave the master to it)      // (the Company is already at it: a friend joins, the rest stand back)
  if (how === 'back'){ O.phase = 'gone'; O.end = O.end || 'back'; O.why = 'lair'; if (here) leaveNow(run, M, A, 'lair'); return; }
  O.phase = 'lair'; O.lair = how === 'try' ? 'beaten' : how; O.lairT = 0;
  if (how === 'try'){ O.hp = Math.min(O.hp, .15); O.loot = Math.round(O.loot*.5); }
  if (here) placeLair(run, M, A);
}
function lairTimers(run, M, A){ const O = M.O;
  if ((O.lair === 'wait' && O.lairT > WORK.lairWait) || (O.lair === 'lurk' && O.lairT > WORK.lurk)){ // they could not wait any longer: they went in, and came off worst
    const was = O.lair; O.lair = 'beaten'; O.hp = .15; O.loot = Math.round(O.loot*.5);
    if (run.floorIdx === run.floors - 1 && standingS(run).length){ const D = lairDoor(run, A, [standingS(run)[0].x, standingS(run)[0].y]); if (D) for (const s of standingS(run)){ s.downed = true; s.x = s.px = D.ins[0] + (run.mtr() - .5)*.8; s.y = s.py = D.ins[1] + (run.mtr() - .5)*.8; s.doing = 'down'; }
      if (M.seenNow) A.log(`${M.They} could not wait any longer and went in after the master. It did not go well for them.`, 'warn'); }
    O.tried = was; }
}
function placeLair(run, M, A){
  const O = M.O, d = run.d; run.strangers = [];
  const D = lairDoor(run, A, d.start); if (!D){ O.phase = 'gone'; O.end = O.end || 'back'; return; }
  const ss = spawnParty(run, M, A, [D.out[0], D.out[1]]);
  if (O.lair === 'beaten'){ for (const s of ss){ s.downed = true; s.x = s.px = D.ins[0] + (run.mtr() - .5)*.8; s.y = s.py = D.ins[1] + (run.mtr() - .5)*.8; s.doing = 'down'; } }
  else for (const s of ss){ s.doing = 'wait'; s.anim.work = O.lair === 'wait' && s === ss[0] ? 'rummage' : 0; }
  O.door = D;
}
function leaveNow(run, M, A, why){ gone(run); M.O.phase = 'gone'; M.O.why = why; }

/* ------------------------------------------------------------------ on the Company's floor: the work, tick by tick */
export function onWork(run, M, A, dt){ workStep(run, M, A, dt); const S = standingS(run); if (S.length > 1) keepApart(run, A, S, A.speed*WORK.pace*.6); }
function workStep(run, M, A, dt){
  const O = M.O, S = standingS(run); if (!S.length){ if (O.phase === 'here' && !(run.strangers || []).some(s => s.alive)){ O.phase = 'gone'; O.end = O.end || 'back'; } return; }
  const L = S[0], d = run.d, sp = A.speed*WORK.pace*(O.hp < .4 ? .75 : 1);
  // they heal between fights: their healer, or rest and bandages
  const T0 = O.task; if (O.chase && (!T0 || !['chase', 'leave'].includes(T0.kind))) O.task = {kind: 'chase', t: 0};
  if (O.task && O.task.kind === 'chase'){ if (O.chase){ chaseStep(run, M, A, S, L, sp, dt); return; } O.task = null; }
  const fight = O.task && O.task.kind === 'fight';
  if (!fight && O.hp < 1) O.hp = Math.min(1, O.hp + dt*(M.cls.some(c => c === 'cleric' || c === 'paladin' || c === 'bard') ? WORK.heal : WORK.healNone));
  if (O.hp < WORK.back && O.task && O.task.kind !== 'leave'){ turnBack(run, M, A, 'hurt'); }
  if (!O.task) O.task = nextTask(run, M, A, L);
  const T = O.task; if (!T) return;
  for (const s of S) s.doing = 'walk';
  if (T.kind === 'go'){
    const dd = Math.hypot(T.to[0] - L.x, T.to[1] - L.y);
    if (dd < WORK.look || (roomAt(run, L.x, L.y) === T.room && dd < 3)){ O.task = clearTask(run, M, A, T.room) || null; if (!O.task) O.ri++; follow(run, M, A, S, sp); return; }
    stepTo(run, M, A, L, T.to, sp, .5); if (stuck(run, M, L, T.to, dt)){ O.ri++; O.task = null; }
    follow(run, M, A, S, sp); return; }
  if (T.kind === 'fight'){ const live = T.foes.filter(f => f.alive && !f.aware && f.vsO != null);
    if (!live.length){ O.task = clearTask(run, M, A, T.room) || null; if (!O.task) O.ri++; return; }
    S.forEach((s, i) => { const f = live.reduce((a, b) => Math.hypot(b.x - s.x, b.y - s.y) < Math.hypot(a.x - s.x, a.y - s.y) ? b : a); f.vsO = f.vsO != null && run.strangers.some(q => q.id === f.vsO && q.alive && !q.downed) ? f.vsO : s.id;
      const ranged = s.cls === 'ranger' || s.cls === 'mage' || s.cls === 'warlock', reach = ranged ? 3.8 : 1.15, dd = Math.hypot(f.x - s.x, f.y - s.y);
      s.doing = 'fight'; if (dd > reach){ A.moveE(s, f.x, f.y, sp*1.1, reach*.85); return; }
      s.facing = (f.x - s.x - (f.y - s.y)) > 0 ? 1 : -1; s.cd -= dt;
      if (s.cd <= 0){ s.cd = WORK.rate*(.85 + run.mtr()*.3); if (ranged) s.anim.cast = .3; else s.anim.atk = .3; f.anim.hit = .25;
        f.hp -= Math.max(1, Math.round(f.maxHp*WORK.hit*M.str)); if (f.hp <= 0){ f.hp = 0; f.alive = false; f.byOthers = true; run.events.push({type: 'die', x: f.x, y: f.y, id: f.id}); O.kills++; O.loot += Math.round(15*run.gs); } } });
    return; }
  if (T.kind === 'chest'){ const p = T.p;
    if (p.searched || p.claim){ O.task = clearTask(run, M, A, T.room) || null; if (!O.task) O.ri++; return; }
    const at = T.at, dd = Math.hypot(at[0] - L.x, at[1] - L.y);
    if (dd > .5 && !T.t){ stepTo(run, M, A, L, at, sp, .3); if (stuck(run, M, L, at, dt)){ T.p.othersSkip = true; O.task = null; } follow(run, M, A, S, sp); return; }
    T.t = (T.t || 0) + dt; L.facing = (p.x - L.x - (p.y - L.y)) > 0 ? 1 : -1; L.anim.work = p.search === 'tomb' || p.search === 'coffin' ? 'pry' : 'rummage'; L.doing = 'work'; for (const s of S) if (s !== L) s.doing = 'work';
    if (T.t >= T.dur){ L.anim.work = 0; p.searched = true; p.byOthers = true; if (p.after) p.type = p.after; O.chests++; O.loot += Math.round((20 + 10*run.floorIdx)*run.gs); run.events.push({type: 'dust', x: p.x, y: p.y}); O.task = clearTask(run, M, A, T.room) || null; if (!O.task) O.ri++; }
    return; }
  if (T.kind === 'rest'){ T.t += dt; for (const s of S){ s.doing = 'work'; } const H = S.find(s => s.cls === 'cleric' || s.cls === 'paladin' || s.cls === 'bard') || L; H.anim.work = 'pray'; O.hp = Math.min(1, O.hp + dt*.02);
    if (T.t > T.dur || O.hp > .9){ H.anim.work = 0; O.task = null; } return; }
  if (T.kind === 'exit'){ const dd = Math.hypot(T.to[0] - L.x, T.to[1] - L.y);
    if (dd < 1.3 || (dd < 3.5 && O.stuckT > 1.5)){ downStair(run, M, A); return; }      // (the party crowding the stair foot: close enough)
    if (!A.reach([L.x, L.y], T.to)){ O.task = {kind: 'barred', t: 0, to: T.to, at: barrierAt(run, A, L)}; return; }
    stepTo(run, M, A, L, T.to, sp, .4); if (stuck(run, M, L, T.to, dt)){ O.task = {kind: 'barred', t: 0, to: T.to, at: barrierAt(run, A, L)}; } follow(run, M, A, S, sp); return; }
  if (T.kind === 'barred'){ T.t += dt;      // the way on is shut (a puzzle's barrier, a locked gate) and only the Company can open it: they work at it, look round the halls on their side, and work at it again; given up only after a long while
    if (A.reach([L.x, L.y], T.to)){ L.anim.work = 0; O.task = null; return; }
    if (T.t >= WORK.barred){ L.anim.work = 0; turnBack(run, M, A, 'barred'); return; }
    if (T.roam){ stepTo(run, M, A, L, T.roam, sp, .8); follow(run, M, A, S, sp); if (Math.hypot(T.roam[0] - L.x, T.roam[1] - L.y) < 1.4 || stuck(run, M, L, T.roam, dt)){ T.roam = null; T.wt = 0; } return; }
    if (T.at && Math.hypot(T.at[0] - L.x, T.at[1] - L.y) > 1){ stepTo(run, M, A, L, T.at, sp, .6); follow(run, M, A, S, sp); if (stuck(run, M, L, T.at, dt)) T.at = null; return; }
    T.wt = (T.wt || 0) + dt;
    if (T.at && T.wt < WORK.barWork){ L.anim.work = 'pry'; L.facing = T.at[0] > L.x ? 1 : -1; for (const s of S) s.doing = 'work'; return; }
    L.anim.work = 0; const rooms = run.d.rooms.filter(rm => rm.id !== roomAt(run, L.x, L.y)).map(rm => freeIn(run, A, rm, true)).filter(p => p && A.reach([L.x, L.y], p));
    T.roam = rooms.length ? rooms[Math.floor(run.mtr()*rooms.length)] : null; O.best = 1e9; O.stuckT = 0; if (!T.roam) T.t = Math.max(T.t, WORK.barred - 20); T.at = T.at || barrierAt(run, A, L); return; }
  if (T.kind === 'lairdoor'){ const dd = Math.hypot(T.to[0] - L.x, T.to[1] - L.y);
    if (dd < 1.2 || (dd < 3.5 && O.stuckT > 1.5) || (T.t = (T.t || 0) + dt) > 90){ reachLair(run, M, A, true); return; }
    if (!A.reach([L.x, L.y], T.to)){ O.task = {kind: 'barred', t: 0, to: T.to, at: barrierAt(run, A, L)}; return; }
    stepTo(run, M, A, L, T.to, sp, .4); if (stuck(run, M, L, T.to, dt)) reachLair(run, M, A, true); follow(run, M, A, S, sp); return; }
  if (T.kind === 'leave'){ const dd = Math.hypot(T.to[0] - L.x, T.to[1] - L.y);
    if (dd < 1.3 || (T.t = (T.t || 0) + dt) > 70){ leaveNow(run, M, A, T.why); if (M.seenNow) A.log(`${M.They} ${M.plural ? 'are' : 'is'} gone, back the way they came.`); return; }
    stepTo(run, M, A, L, T.to, sp*.8, .5); if (stuck(run, M, L, T.to, dt)) T.t = 99; follow(run, M, A, S, sp*.8); return; }
}
function nextTask(run, M, A, L){
  const O = M.O, d = run.d;
  while (O.ri < O.route.length){ const rm = d.rooms[O.route[O.ri]], to = freeIn(run, A, rm, true); if (to && A.reach([L.x, L.y], to)){ O.best = 1e9; O.stuckT = 0; return {kind: 'go', room: rm.id, to}; } O.ri++; }
  if (O.hp < WORK.rest) return {kind: 'rest', t: 0, dur: 6};
  if (d.lastFloor){ const D = lairDoor(run, A, [L.x, L.y]); O.best = 1e9; O.stuckT = 0; return D ? {kind: 'lairdoor', to: [D.out[0], D.out[1]]} : (reachLair(run, M, A, true), null); }
  O.best = 1e9; O.stuckT = 0; return d.stairs ? {kind: 'exit', to: [d.stairs[0] + .5, d.stairs[1]]} : null;
}
/* what is left to do in a room they stand in: its foes, then up to two of its chests, then a rest if they need one */
function clearTask(run, M, A, room){
  const O = M.O, L = standingS(run)[0]; if (!L) return null;
  const foes = run.foes.filter(f => f.alive && f.room === room && !strong(f) && !f.aware && (f.vsO == null || run.strangers.some(q => q.id === f.vsO && q.alive)));
  if (foes.length){ for (const f of foes) if (f.vsO == null) f.vsO = L.id; return {kind: 'fight', room, foes}; }
  const done = run.d.props.filter(p => p.byOthers && roomAt(run, p.x, p.y) === room).length;
  if (done < WORK.chests){ const ps = run.d.props.filter(p => takes(p) && !p.searched && !p.claim && !p.hidden && !p.othersSkip && roomAt(run, p.x, p.y) === room);
    if (ps.length){ const p = ps.reduce((a, b) => Math.hypot(b.x - L.x, b.y - L.y) < Math.hypot(a.x - L.x, a.y - L.y) ? b : a), at = besideOf(A, p, L);
      if (at && A.reach([L.x, L.y], at)){ O.best = 1e9; O.stuckT = 0; return {kind: 'chest', room, p, at, dur: WORK.chest[0] + run.mtr()*(WORK.chest[1] - WORK.chest[0])}; } p.othersSkip = true; } }
  if (O.hp < WORK.rest) return {kind: 'rest', t: 0, dur: 6};
  return null;
}
function barrierAt(run, A, L){ const d = run.d; let best = null;      // the nearest shut barrier they can stand beside
  for (const p of d.puzzles || []){ if (p.state === 'open' || !p.at) continue; const at = [Math.floor(p.at[0]) + .5, Math.floor(p.at[1]) + .5]; if (!A.reach([L.x, L.y], at)) continue; const dd = Math.hypot(at[0] - L.x, at[1] - L.y); if (!best || dd < best[2]) best = [at[0], at[1], dd]; }
  return best ? [best[0], best[1]] : null; }
export function turnBack(run, M, A, why){ const O = M.O; O.end = O.end || 'back'; O.why = why; const E = O.entry || entryOf(run, M, A); O.task = {kind: 'leave', to: [E.at[0], E.at[1]], why};
  for (const f of run.foes) if (f.vsO != null && run.strangers.some(s => s.id === f.vsO)) f.vsO = null;
  if (M.seenNow) A.log(why === 'hurt' ? `${M.They} ${M.plural ? 'are' : 'is'} hurt too badly to go on, and turn${M.plural ? '' : 's'} back.` : `${M.They} find${M.plural ? '' : 's'} the way on shut, and give${M.plural ? '' : 's'} it up.`, 'warn'); }
function downStair(run, M, A){ const O = M.O;
  if (M.seenNow) A.log(`${M.They} take${M.plural ? '' : 's'} the stair down, ahead of the party.`);
  gone(run); O.phase = 'virtual'; O.depth = run.floorIdx + 1; O.t = 0; O.went = (O.went || 0) + 1; }
function stepTo(run, M, A, s, to, sp, near){ A.moveE(s, to[0], to[1], sp, near); s.doing = 'walk'; { const l = Math.hypot(to[0] - s.x, to[1] - s.y); if (l > .2) M.O.dir = [(to[0] - s.x)/l, (to[1] - s.y)/l]; }
  const O = M.O, last = O.trail[O.trail.length - 1]; if (!last || Math.hypot(last.x - s.x, last.y - s.y) > .45){ O.trail.push({x: s.x, y: s.y}); if (O.trail.length > 30) O.trail.shift(); } }
function stuck(run, M, L, to, dt){ const O = M.O, dd = Math.hypot(to[0] - L.x, to[1] - L.y);
  if (dd < O.best - .3){ O.best = dd; O.stuckT = 0; return false; } O.stuckT += dt; if (O.stuckT > WORK.stuck){ O.best = 1e9; O.stuckT = 0; return true; } return false; }
/* side by side, never inside each other: they may slip past each other as friends do (idleWatch), so two closing on the
   same foe, or holding still, stood in one spot (the policing's bodies check, iq-m5-200); the later steps aside */
export const APART = .62;
export function keepApart(run, A, S, sp){
  for (const s of S){ const o = S.find(q => q !== s && q.id < s.id && Math.hypot(q.x - s.x, q.y - s.y) < APART); if (!o) continue;
    const l = Math.hypot(s.x - o.x, s.y - o.y), ux = l > .02 ? (s.x - o.x)/l : 1, uy = l > .02 ? (s.y - o.y)/l : 0;
    for (const [vx, vy] of [[ux, uy], [-uy, ux], [uy, -ux], [-ux, -uy]]){ const tx = o.x + vx*APART*1.3, ty = o.y + vy*APART*1.3; if (A.free(tx, ty)){ A.moveE(s, tx, ty, sp, .1); break; } } }
}
/* the rest walk in file behind the first */
export function follow(run, M, A, S, sp){ const O = M.O;
  S.forEach((s, i) => { if (i === 0) return; const back = WORK.gap*i; let acc = 0, px = S[0].x, py = S[0].y, tx = null, ty = null;
    for (let k = O.trail.length - 1; k >= 0; k--){ const p = O.trail[k], seg = Math.hypot(p.x - px, p.y - py); if (acc + seg >= back){ const f = (back - acc)/Math.max(.01, seg); tx = px + (p.x - px)*f; ty = py + (p.y - py)*f; break; } acc += seg; px = p.x; py = p.y; }
    if (tx == null){ const D = O.dir || [1, 0], sx = S[0].x - D[0]*back - D[1]*.5*(i % 2 ? 1 : -1), sy = S[0].y - D[1]*back + D[0]*.5*(i % 2 ? 1 : -1); if (A.free(sx, sy)){ tx = sx; ty = sy; } else { tx = s.x; ty = s.y; } }      // (no trail yet: behind the first, out of their way)
    if (Math.hypot(tx - s.x, ty - s.y) > .5){ A.moveE(s, tx, ty, sp*1.12, .35); s.doing = 'walk'; } else s.doing = S[0].doing; });
}
/* a foe the others are fighting turns on them (sim/run.js foeAct calls this for a foe not yet aware of the Company) */
export function othersFoe(run, f, A){
  const s = (run.strangers || []).find(q => q.id === f.vsO && q.alive && !q.downed), M = run.meet;
  if (!s || !M || !M.O){ f.vsO = null; return; }
  const k = A.kf(f), rg = k.proj ? Math.min(3.6, k.range || 3.6) : (k.range || 1.1), dd = Math.hypot(s.x - f.x, s.y - f.y);
  if (dd > rg){ A.moveE(f, s.x, s.y, k.speed || 1.2, rg*.8); return; }
  f.facing = (s.x - f.x - (s.y - f.y)) > 0 ? 1 : -1;
  if (f.cd <= 0){ f.cd = (k.rate || 1.2)*(.9 + run.mtr()*.25); f.anim.atk = .3; s.anim.hit = .25; let n = WORK.foeHit*(f.scale || 1)/Math.max(.5, M.str)*(4/Math.max(1, M.n));
    const O = M.O; if (A.aura) n *= 1 - (A.aura(s) || 0); if (O.ward > 0 && O.wardT > run.t){ const w = Math.min(O.ward, n); O.ward -= w; n -= w; }      /* (a paladin's aura and a ward of the Company's on them, 14 Nov) */
    O.hp = Math.max(0, O.hp - n); }
}
/* the idle watch (the policing's check): someone standing still with nothing to do */
export function idleWatch(run, M, dt){
  for (const s of run.strangers || []){ if (!s.alive || s.downed){ s.idleT = 0; continue; }
    const lead = !M.mode && s === (run.strangers || []).find(q => q.alive && !q.downed);
    { const H = s.hA; if (!H || Math.hypot(s.x - H.x, s.y - H.y) > .5 || s.doing !== 'walk') s.hA = {x: s.x, y: s.y, t: run.t}; }      /* (iq-m5-331: one behind the first, held up on the move by a sleeping foe in a narrow way, stood there for good) */
    const held = s.doing === 'walk' && s.hA && run.t - s.hA.t > 2.5;
    if ((lead && M.O.stuckT > 2.5) || held){ if (!(s.thruT > run.t) || !s.thruAll){ s.thruT = run.t + 1.5; s.thruAll = true; } }      // (the first, held up for good by a sleeping foe in a doorway or a crowd: through, as anyone is at the last)
    else if (!(s.thruAll && s.thruT > run.t) && s.doing === 'walk'){ s.thruT = run.t + .25; s.thruAll = false; }      // (only while on the move: at a fight or a chest they keep their own room, iq-m5-200)      // (they slip past each other and the Company in a narrow way, as friends do: sim/bodies.js; a file turning round in a corridor jammed itself, and one standing in a corridor held the Company up)
    const moved = Math.hypot(s.x - s.ox, s.y - s.oy); s.ox = s.x; s.oy = s.y;
    if (moved > .004 || ['fight', 'work', 'talk', 'wait', 'down'].includes(s.doing) || M.mode) s.idleT = 0; else s.idleT += dt;
    if (s.idleT > (M.idleMax || 0)) M.idleMax = s.idleT; }
}
