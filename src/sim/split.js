/* Two parties, two ways (the legendary dungeons' first new rule; the user, 25 Dec: "required minimum 2 parties (including the
   company) either from guild or friendlies"). On a floor laid for it (sim/vast.js kind 'split') the parties part at the
   landing: the Company takes one way, the party beside it the other, a chasm between them and each other's lamps in sight.
   Each way has its own foes and its own bar at the end; the doors to the way on give only when both bars are up, so the first
   there waits, and they go on together. A party beaten down lies where it fell and the other comes back round for it; one
   that calls the retreat takes both out.
   While they are apart the run holds two parts, each stepped by the very rules a whole party is (sim/run.js step): a part
   is the run with its own people, foes, fight and goal, and everything else shared (the floor, what has been seen, the pack,
   the chronicle, the finds). The run itself goes on holding everyone, so whoever reads it (the view, the save's result)
   sees one contract. Deterministic: no die of its own, and a floor without a split never comes here. */
export const SPLIT = {gather: 5.5, wait: 18, lift: 4, reach: 1.7, meet: 6.5, join: 7};
/* what a part has of its own; the rest is the run's */
const fresh = () => ({shots: [], drops: [], bubbles: [], zones: [], hzones: [], events: [], ctx: [], tq: [], mq: [], later: [], trail: [], split: null, goal: null, busy: null, tac: null, inFight: false, stale: null, through: null, prog: null, stuck: null,
  _bT: -1, _bL: null, lastCast: {}, leaderRef: null, walkTick: null, fetch: 0, waitT: 0, stallT: 0, lost: false});
/* what both add to as they go, kept one number between them */
const SUMS = ['gold', 'slain', 'upgrades', 'nextId', 'nextZone', 'patrolMet', 'lastCamp', 'pathVer'], LAZY = ['sold', 'used', 'ilog', 'gemsBack', 'tal', 'armApi', 'vmem', 'lastBark', 'haul'];
/* a word said, and the answer to it a moment after */
const tell = (run, A, p, h, kind, o, back) => { const w = A.say(p, h, kind, o, back); if (w) (p.mq || (p.mq = [])).push({t: p.t + 1.6, id: w[0].id, text: w[1]}); };
const up = L => L.filter(h => h.alive && !h.downed && !h.dead), mean = (L, k) => L.reduce((a, h) => a + h[k], 0)/Math.max(1, L.length);

/* who goes which way: the Company one way, the first party beside it the other, a third with whichever is the fewer */
export function splitGroups(heroes){ const G = new Map(); for (const h of heroes){ const k = h.ally == null ? 0 : h.ally; if (!G.has(k)) G.set(k, []); G.get(k).push(h); }
  if (G.size < 2 || !G.has(0)) return null; const A = G.get(0).slice(), rest = [...G].filter(q => q[0] !== 0).map(q => q[1]), B = rest[0].slice(); for (const L of rest.slice(1)) (up(B).length <= up(A).length ? B : A).push(...L);
  return up(A).length && up(B).length ? [A, B] : null; }

/* a floor begun: they gather at the landing first */
export function splitFloor(run){ if (!run.d.split) return; run.split = null; run.sp = null; const X = run.d.split; if (X && splitGroups(run.heroes)) { run.sp = {gather: run.t, sides: []}; for (const i of X.doors) run.d.tiles[i] = 5; } }

/* where a party that is on a split floor is bound: null when there is nothing of its own to say */
export function splitGoal(run, L){ const X = run.d.split, P = run.sp; if (!X || !P) return null;
  if (P.gather != null) return {x: X.part[0], y: X.part[1], why: 'part', near: 1.4};
  if (P.help) return {x: P.help.x, y: P.help.y, why: 'help', near: 3};
  if (P.wait) return 'wait';
  if (P.meet) return {x: X.meet[0], y: X.meet[1], why: 'meet', near: 1.6};
  for (const s of P.sides){ for (const r of X.rooms[s]) if (!run.roomSeen[r]){ const R = run.d.rooms[r]; return {x: R.gx, y: R.gy, why: 'split', room: r, near: 1.6}; } if (!X.up[s]) return {x: X.stand[s][0], y: X.stand[s][1], why: 'bar', side: s, near: .7}; }
  return 'wait'; }

/* A: {step, log, leader, say(p, who, kind, other, their answer)} */
export function splitStep(run, A){
  const X = run.d && run.d.split, P = run.sp; if (!X || !P || run.state !== 'run') return false;
  if (!run.split){
    if (P.gather == null) return tend(run, run, A), false;      // (one party again, with a way still to finish)
    const S = up(run.heroes), L = A.leader(run); if (!L || run.inFight || run.busy) return false;
    const there = Math.hypot(L.x - X.part[0], L.y - X.part[1]) < 2.2, all = S.every(h => Math.hypot(h.x - X.part[0], h.y - X.part[1]) < SPLIT.gather);
    if (there && !P.said){ P.said = run.t; const o = up((splitGroups(run.heroes) || [[], []])[1])[0]; tell(run, A, run, L, 'splitPart', o, 'splitAye'); }
    if (!(there && (all && run.t - P.said > 3 || run.t - P.said > SPLIT.wait))) return false;
    const G = splitGroups(run.heroes); if (!G){ run.sp = {sides: [1, 2]}; return false; }
    begin(run, G, A); }
  const Z = run.split; run.tick++; run.t += A.dt;
  for (const p of Z.parts){ p.tick = run.tick - 1; for (const k of SUMS) p[k] = run[k]; for (const k of LAZY) if (run[k] && !p[k]) p[k] = run[k];
    A.step(p); for (const k of SUMS) run[k] = p[k]; for (const k of LAZY) if (p[k] && !run[k]) run[k] = p[k]; }
  gatherUp(run); control(run, A); return true; }

function begin(run, G, A){ const X = run.d.split, own = [new Set(G[0]), new Set(G[1])];
  const side = f => { const i = Math.floor(f.y)*run.d.W + Math.floor(f.x); return X.of[i] === 2 ? 1 : 0; }, base = Object.assign({}, run);
  run.split = {t: run.t, parts: [0, 1].map(k => Object.assign({}, base, fresh(), {part: k + 1, whole: run, heroes: run.heroes.filter(h => own[k].has(h)), foes: run.foes.filter(f => side(f) === k), sp: {sides: [k + 1]}, heading: run.heading.slice(), handT: run.handT, visible: new Uint8Array(run.visible.length), wingLead: null,
    ropts: Object.assign({}, run.ropts || {}, {joins: null}), talk: k ? {cur: null, next: run.t + 9999, themes: new Set(), solo: new Set()} : run.talk, met: run.met}, k ? {quest: null, lad: null, den: null, meet: null, misfit: null, rot: null} : {drops: run.drops}))};
  for (const p of run.split.parts){ if (p.order) p.order = p.order.filter(n => p.heroes.some(h => h.name === n || h.id === n)); for (const h of p.heroes){ h.path = null; if (h.fol && h.fol.w) h.fol.w.key = null; } }
  run.busy = null; run.goal = null; const B = run.split.parts[1].heroes;
  A.log(run, `They part here. ${G[1][0].guild ? A.the(G[1][0].guild) : up(B)[0].name + ' and the others'} take the far side, the Company the near. Each has a winch to turn at the end, and the doors want both.`, 'warn');
  run.events.push({type: 'part'}); }

/* the run made whole to look at: everyone's foes, shots and words in one place */
function gatherUp(run){ const [a, b] = run.split.parts; for (const k of ['foes', 'shots', 'drops', 'bubbles', 'zones', 'hzones', 'traps', 'events']) run[k] = (a[k] || []).concat(b[k] || []);
  for (let i = 0; i < run.visible.length; i++) run.visible[i] = a.visible[i] | b.visible[i];
  const f = a.inFight || !b.inFight ? a : b; run.inFight = a.inFight || b.inFight; run.tac = f.tac; run.fightNo = f.fightNo; run.fightT0 = f.fightT0; run.talAt = f.talAt; run.talEnd = f.talEnd; run.leaderRef = a.leaderRef; run.goal = a.goal; run.busy = a.busy; run.sightR = a.sightR; run.awake = a.awake; run.heading = a.heading; run.trail = a.trail; }

/* a party's bar: they come to it, the strongest puts his back into it, and it stays up */
function tend(run, p, A){ const X = run.d.split, P = p.sp, L = A.leader(p); if (!L || p.inFight || p.busy) return; const g = p.goal;
  if (g && g.why === 'split' && p.roomSeen[g.room]) p.goal = null;
  for (const s of P.sides){ if (X.up[s] || X.rooms[s].some(r => !p.roomSeen[r])) continue; const [bx, by] = X.bars[s]; if (Math.hypot(L.x - bx, L.y - by) > SPLIT.reach) continue;
    const H = P.by && P.by.alive && !P.by.downed ? P.by : (P.by = up(p.heroes).filter(h => Math.hypot(h.x - bx, h.y - by) < 4).sort((a, b) => (b.maxHp - a.maxHp) || a.id - b.id)[0] || L); H.anim.work = 'haul'; H.still = 'turns the winch'; H.stillT = p.t; L.still = L === H ? H.still : 'stands by the winch'; L.stillT = p.t; H.facing = bx - H.x - by + H.y > 0 ? 1 : -1;
    if ((P.lift = (P.lift || 0) + A.dt) < SPLIT.lift) return; P.lift = 0; H.anim.work = 0; P.by = null; X.up[s] = p.t || 1; p.goal = null; run.events.push({type: 'bar', x: bx, y: by, side: s});
    const both = X.up[1] && X.up[2]; A.log(run, both ? `${H.name} gets the second winch round. Both doors rise.` : `${H.name} gets the winch round and the pawl holds. The doors want the other one too.`, 'gold'); if (both) open(run); return; } }

function open(run){ const d = run.d; for (const i of d.split.doors) d.tiles[i] = 1; run.pathVer = (run.pathVer || 0) + 1; for (const p of run.split ? run.split.parts : [run]){ p.sp = {sides: [], meet: true}; p.goal = null; for (const h of p.heroes) h.path = null; } if (!run.split) run.sp = null; run.events.push({type: 'bothbars'}); }

/* two down with the fight still on, or a party worn under half its health in one */
const trouble = p => { const H = p.heroes.filter(h => !h.dead), U = up(H); return (p.inFight || p.fetch) && H.length - U.length >= 2 || p.inFight && p.t - (p.fightT0 || 0) > 8 && U.reduce((n, h) => n + h.hp/h.maxHp, 0) < U.length*.45; };

function control(run, A){ const X = run.d.split, Z = run.split, [a, b] = Z.parts;
  for (const p of Z.parts){ if (p.state !== 'run') continue; tend(run, p, A); const P = p.sp; P.wait = !P.meet && !P.help && P.sides.every(s => X.up[s]) && !(X.up[1] && X.up[2]);
    if (P.wait && !p.inFight){ if (P.waitT == null){ P.waitT = p.t; const L = A.leader(p); if (L) tell(run, A, p, L, 'splitWait'); } for (const h of up(p.heroes)){ h.still = 'waits at the door for the other party'; h.stillT = p.t; if (Math.hypot(h.x - h.px, h.y - h.py) < .01 && !h.act) h.anim.work = ['look', 'sit', 'lean', 'look'][(h.id + Math.floor(p.t/11)) % 4] === 'look' ? 'look' : h.anim.work === 'look' ? 0 : h.anim.work; } } else if (P.waitT != null && !P.wait){ P.waitT = null; for (const h of p.heroes) if (h.anim.work === 'look') h.anim.work = 0; } }
  /* one party in trouble calls across, and the other, if it is free, leaves what it is at and comes back round by the landing */
  for (const [p, o] of [[a, b], [b, a]]){ const O = o.sp, bad = p.state === 'run' && up(p.heroes).length && trouble(p);
    if (O.help && !bad){ O.help = null; o.goal = null; }
    else if (O.help){ O.help.x = mean(up(p.heroes), 'x'); O.help.y = mean(up(p.heroes), 'y'); if (run.tick % 40 === 0 && o.goal && o.goal.why === 'help') o.goal = null;
      if (up(o.heroes).some(h => up(p.heroes).some(q => Math.hypot(h.x - q.x, h.y - q.y) < SPLIT.join))){ A.log(run, `${A.leader(o).name} and the others are with them.`, 'good'); return whole(run, p, A, 'run'); } }
    else if (bad && !p.sp.help && !o.inFight && !o.busy && o.state === 'run' && up(o.heroes).length){ const L = A.leader(p), M = A.leader(o); O.help = {x: L.x, y: L.y}; o.goal = null; O.wait = false; A.log(run, `${L.name} shouts for help across the gulf. ${M.name} turns back for the landing.`, 'warn'); tell(run, A, p, L, 'splitHelp'); tell(run, A, o, M, 'splitCome'); run.events.push({type: 'callacross', id: L.id}); } }
  const gone = Z.parts.filter(p => !up(p.heroes).length), out = Z.parts.find(p => p.state === 'lost' && up(p.heroes).length);
  if (gone.length === 2) return whole(run, a, A, 'lost');
  if (out){ A.log(run, `${out === a ? 'The Company is' : 'The other party is'} going back, and nobody is left down here alone: both parties turn for the way out.`, 'bad'); run.fellBack = true; run.backedOut = out.backedOut; return whole(run, out, A, 'lost'); }
  if (gone.length){ const g = gone[0], o = g === a ? b : a; g.state = 'down'; if (!Z.cry){ Z.cry = run.t; A.log(run, `Across the gulf the other lamps have gone down. ${A.leader(o) ? A.leader(o).name : 'Someone'} calls over and nobody answers.`, 'bad'); const L = A.leader(o); if (L) tell(run, A, o, L, 'splitCry'); }
    if (o.inFight || o.busy) return; A.log(run, 'They go back round for them.', 'warn'); whole(run, o, A, 'run', g); return; }
  if (a.sp.meet && b.sp.meet && !a.inFight && !b.inFight){ const A1 = up(a.heroes), B1 = up(b.heroes), near = Math.hypot(mean(A1, 'x') - mean(B1, 'x'), mean(A1, 'y') - mean(B1, 'y')); if (near < SPLIT.meet){ const L = A.leader(a); whole(run, a, A, 'run'); run.sp = null; A.log(run, 'The two parties meet beyond the doors and go on as one.', 'gold'); if (L) tell(run, A, run, L, 'splitMet', A.leader(b), 'splitMeet2'); run.events.push({type: 'met'}); } } }

/* one party again, as the part p goes on; the fallen, if any lie on the other way, are fetched first */
function whole(run, p, A, state, fallen){ const all = run.heroes, X = run.d.split, keep = {heroes: all, foes: run.foes, shots: run.shots, drops: run.drops, bubbles: run.bubbles, zones: run.zones, hzones: run.hzones, traps: run.traps, events: run.events, visible: run.visible, ropts: run.ropts, order: run.order, talk: run.talk, quest: run.quest, lad: run.lad, den: run.den, meet: run.meet, misfit: run.misfit, fellBack: run.fellBack, backedOut: run.backedOut, wingLead: run.wingLead};
  for (const k of SUMS) keep[k] = run[k]; Object.assign(run, p, keep, {split: null, part: undefined, whole: undefined, state, goal: null, tac: null, _bT: -1}); delete run.part; delete run.whole;
  if (state === 'lost') run.endT = 3; run.sp = X.up[1] && X.up[2] ? null : {sides: p.sp.sides[0] === 2 ? [2, 1] : [1, 2]};
  for (const h of all){ h.path = null; h.spot = null; if (h.anim.work === 'look' || h.anim.work === 'haul') h.anim.work = 0; if (h.fol && h.fol.w) h.fol.w.key = null; }
  if (fallen){ for (const f of fallen.foes) if (f.alive && f.aware){ f.aware = false; f.target = null; f.lost = 0; f.back = !f.kit && !f.boss && !!f.post; } if (fallen.heroes.some(h => h.downed && !h.dead && !h.grave)){ run.fetch = run.t; } } }
