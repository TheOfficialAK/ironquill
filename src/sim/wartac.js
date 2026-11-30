/* The Ashfall War's battle AI, both sides (AW2, AW3; the user: "smart battle AI on both sides", never reactive only).
   Built on the fight plan's way (sim/tactics.js): a plan rethought on a beat (every two seconds of the war), a threat
   reckoning, a leader who calls it, and words for each call. Pure, deterministic, read from the war's own state.

   The defenders across posts: each manned post weighed by its pressure (the host's strength in reach against its own)
   and its state; a post badly pressed takes the reserve of its line, a post spent falls back to its place on the line
   behind, and a line with most of its front given up falls back whole. The leader (the Company's tank, else the sharpest
   of its heroes) calls which of Ashgrave's parts to break next, read like a kill order (partCall). The engines aim by
   threat (engineAim): the ballistae at whatever flies and at the wings, the trebuchets at the strongest company of the
   host in reach, a siege beast or a captain first.

   The host: every wave picks the weakest post of the front line by strength, morale and works, sends its weight down the
   approach that reaches it and a share down another to turn the post beside it (the flank), its flyers at the engines
   and the reserve; each captain calls a target for the companies about him.

   Ashgrave (ashMind): the line to burn, where to land and when to take off, weighed by where the harm he takes comes from
   in this battle (adapting within the fight) and, from the start, by how he lost the last war (smarter, M.lostTo). */
import { WAR, PARTS, ASH, postsOf, coStrength, coShare, fallBack, sendReserve, partsLeft, canFly } from './war.js';

const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const WTAC = {press: 1.5, spent: .3, line: 3, reach: 13, flank: 3, capReach: 26, every: 2};

const manned = W => W.cos.filter(C => C.post != null && C.state !== 'broken' && coStrength(W, C) > 0);
function frontLine(W){ const P = postsOf(W); let L = 3; for (const C of manned(W)){ const p = P[C.post]; if (p.k !== 'engines' && p.k !== 'reserve') L = Math.min(L, p.line); } return L > 2 ? 2 : L; }
function pressureOn(W, C){ let s = 0; for (const H of W.host) if (H.state !== 'gone' && H.state !== 'flee' && D(H, C) < WTAC.reach) s += H.pool; return s/Math.max(1, coStrength(W, C)); }

/* ---------------------------------------------------------------- the defenders */
export function defenderPlan(W){
  const P = postsOf(W), M = manned(W);
  for (const C of M){ if (C.state === 'fall') continue; const p = P[C.post], pr = pressureOn(W, C), sh = coShare(W, C);
    if (p.k === 'reserve' || p.k === 'engines') continue;
    if (pr > WTAC.press && sendReserve(W, C)) continue;
    if (sh < WTAC.spent && pr > 1 && p.line < 2) fallBack(W, C); }
  // a line with most of its front given up falls back whole
  for (let li = 0; li < 2; li++){ const front = P.filter(p => p.line === li && p.k !== 'engines' && p.k !== 'reserve');
    const held = front.filter(p => M.some(C => C.post === p.id && C.state !== 'fall')).length;
    if (held && front.length - held >= WTAC.line) for (const C of M) if (P[C.post].line === li) fallBack(W, C); }
  const k = W.ash.state === 'land' ? partCall(W) : null; if (k && k !== W.kill){ W.kill = k; W.log.push({t: W.t, k: 'call', part: k, by: leaderName(W)}); }
}
export function leaderName(W){ const ours = W.heroes.filter(h => h.company && !h.down); return (ours.find(h => h.tank) || ours[0] || W.heroes.find(h => !h.down) || {}).name || null; }

/* the leader's kill order on Ashgrave's parts: the wings while he still flies and has burnt a line, else the part whose
   moves are doing harm now, a part nearly broken finished first; the strike card's choice over all */
export function partCall(W){
  const A = W.ash; if (A.state === 'unbound') return null;
  if (W.strike && !A.parts[W.strike].broken) return W.strike;
  let best = null, bs = -1;
  for (const P of PARTS){ const S = A.parts[P.k]; if (S.broken) continue;
    let s = P.k === 'claws' ? 1.6 : P.k === 'tail' ? 1.2 + .5*W.engines.filter(E => E.hp > 0 && D(E, A) < 22).length : P.k === 'jaw' ? 1.8 : (canFly(A) ? 1.4 + .6*A.flights : .6);
    if (A.move && P.moves.includes(A.move)) s *= 1.4;
    s *= 1 + (1 - S.hp/S.max)*1.2;
    if (P.k === 'wingR' && !A.parts.wingL.broken && A.parts.wingL.hp <= S.hp) s *= .9;      // the weaker wing first
    if (s > bs){ bs = s; best = P.k; } }
  return best;
}

/* ---------------------------------------------------------------- the engines */
export function engineAim(W, E){
  const A = W.ash, reach = E.k === 'trebuchet' ? 70 : 55;
  if (E.k === 'ballista' && (A.state === 'sky' || A.state === 'land') && D(E, A) < reach){
    if (canFly(A) && A.state === 'sky') return {part: A.parts.wingL.hp <= A.parts.wingR.hp ? 'wingL' : 'wingR'};
    const k = partCall(W); if (k) return {part: k}; }
  if (E.k === 'ballista' && A.state === 'unbound' && D(E, A) < reach) return {part: 'heart'};
  let best = null, bs = 0;
  for (const H of W.host){ if (H.state === 'gone' || H.state === 'flee' || D(E, H) > reach) continue;
    if (E.k === 'trebuchet' && H.fly) continue;
    const s = H.pool*H.dpsF/Math.max(1, H.hpF)*(H.big ? 2 : 1)*(H.fly && E.k === 'ballista' ? 2.5 : 1);
    if (s > bs){ bs = s; best = H; } }
  for (const c of W.caps) if (c.alive && D(E, c) < reach && c.dps*60 > bs){ bs = c.dps*60; best = c; }
  return best;
}

/* ---------------------------------------------------------------- the host */
export function hostPlan(W, fresh){
  const P = postsOf(W), M = manned(W); if (!M.length) return;
  const L = frontLine(W), front = M.filter(C => P[C.post].line === L || P[C.post].line === Math.min(2, L));
  const weak = C => coStrength(W, C)*(.4 + C.morale)*(1 + WAR.works[P[C.post].line]*(W.works[C.post] || 0));
  const byWeak = front.slice().sort((a, b) => weak(a) - weak(b) || a.id - b.id), weakest = byWeak[0];
  const V = W.wave, wave = W.host.filter(H => H.wave === V && H.state !== 'gone' && H.state !== 'flee');
  const cap = W.caps[V], call = cap && cap.alive ? (cap.call = (byWeak.find(C => D(C, cap) < 60) || weakest).post) : null;
  let n = 0;
  for (const H of wave){
    if (!fresh && H.tgt != null && M.some(C => C.post === H.tgt) && n++ % 4) continue;      // a quarter of them rethink each beat
    let t;
    if (H.fly) t = (M.find(C => P[C.post].k === 'engines') || M.find(C => P[C.post].k === 'reserve') || weakest).post;
    else if (cap && cap.alive && D(H, cap) < WTAC.capReach && call != null) t = call;
    else { const way = W.F.ways[H.way], ex = way.pts[way.pts.length - 1][0];
      const near = front.filter(C => P[C.post].k !== 'reserve').sort((a, b) => Math.abs(a.x - ex) - Math.abs(b.x - ex)).slice(0, 2).sort((a, b) => weak(a) - weak(b));
      t = (H.id % WTAC.flank === 0 && near[1] ? near[1] : near[0] || weakest).post; }
    if (WAVES_WEAKEST(W) && !H.fly) t = weakest.post;
    if (H.tgt !== t){ H.tgt = t; }
  }
}
const WAVES_WEAKEST = W => W.wave === 5;

/* ---------------------------------------------------------------- Ashgrave's mind */
export function ashMind(W){
  const A = W.ash; if (A.mind && A.mind.t > W.t - 1) return A.mind;
  const P = postsOf(W), M = manned(W), H = Object.assign({}, A.harmBy);
  if (A.bias) H[A.bias] = (H[A.bias] || 0) + 1500;      // how he lost the last war weighs from the start (smarter)
  const top = Object.keys(H).sort((a, b) => H[b] - H[a])[0] || 'melee';
  const ranged = C => C.heroes.map(i => W.heroes[i]).filter(h => !h.down && h.range > 3).length + (C.ranged ? 3 : 0);
  const engNear = C => W.engines.filter(E => E.hp > 0 && D(E, C) < 16).length;
  const val = C => coStrength(W, C)/1000*(top === 'ranged' ? 1 + ranged(C)*.5 : 1)*(top === 'engine' ? 1 + engNear(C) : 1) + C.heroes.filter(i => !W.heroes[i].down).length*2;
  // the line to burn: where the harm he means to do is greatest
  const lines = [0, 1, 2].map(li => M.filter(C => P[C.post].line === li).reduce((s, C) => s + val(C), 0));
  const burnLine = lines.some(v => v > 0) ? lines.indexOf(Math.max(...lines)) : null;
  // where to land: the post worth most to break, near the line he burnt
  let land = null, ls = -1; for (const C of M){ const s = val(C)*(P[C.post].line === burnLine ? 1.3 : 1) + engNear(C)*(top === 'engine' ? 3 : 1); if (s > ls){ ls = s; land = P[C.post]; } }
  A.recent = (A.recent || 0)*Math.pow(.5, 1/6);
  const total = PARTS.reduce((s, p) => s + A.parts[p.k].max, 0), shy = top === 'melee' ? .7 : 1;
  const takeOff = canFly(A) && A.state === 'land' && A.t > ASH.landMin*shy && (A.recent > total*.05 || A.t > ASH.landMax);
  // the breath: down the strongest company near him, or into the strikers when they crowd him
  const S = W.heroes.filter(h => h.job === 'strike' && !h.down), near = M.filter(C => D(C, A) < 30).sort((a, b) => coStrength(W, b) - coStrength(W, a));
  const breath = S.length >= 4 ? {x: S.reduce((s, h) => s + h.x, 0)/S.length, y: S.reduce((s, h) => s + h.y, 0)/S.length} : near[0] ? {x: near[0].x, y: near[0].y} : null;
  return (A.mind = {t: W.t, burnLine, land, takeOff, breath, top});
}

/* ---------------------------------------------------------------- the cards and the Steward's call */
export function stewardCard(W, k){
  const P = postsOf(W);
  if (k === 'council'){
    // the Steward's proposal: troops of the realm across the outer line's front, the strongest at the centres, bowmen at
    // the engines, the Company in the outer reserve to go in at Ashgrave, squads and allies where they fill a gap
    const order = [1, 2, 0, 3, 4, 5].flatMap(i => [0, 1, 2].map(li => li*6 + i)).sort((a, b) => Math.floor(a/6) - Math.floor(b/6));
    const rank = C => C.heroes.some(i => W.heroes[i].company) ? 2 : C.kind === 'bowmen' ? 1 : 0, cos = W.cos.slice().sort((a, b) => rank(b) - rank(a) || coStrength(W, b) - coStrength(W, a) || a.id - b.id);
    const free = order.slice(), places = [];
    for (const C of cos){ const isCo = C.heroes.some(i => W.heroes[i].company);
      let want = isCo ? 5 : C.kind === 'bowmen' ? free.find(id => P[id].k === 'engines') : free.find(id => P[id].k !== 'reserve' && P[id].k !== 'engines');
      if (want == null || !free.includes(want)) want = free[0]; if (want == null) want = [1, 2, 0, 3][places.length % 4];      // more companies than posts: a second company at the outer line's front
      if (free.includes(want)) free.splice(free.indexOf(want), 1); places.push({co: C.id, post: want}); }
    W.ask = {k, wait: 0, steward: {places}};
  } else if (k === 'lull'){
    const acts = []; for (const C of manned(W)){ const p = P[C.post]; if (p.k === 'reserve' || p.k === 'engines') continue; const sh = coShare(W, C);
      if (sh < .45 || C.morale < .35) acts.push({co: C.id, act: sh < .3 && p.line < 2 ? 'fall' : W.cos.some(R => R.post === p.line*6 + 5 && R.state !== 'broken') ? 'reserve' : 'hold'}); }
    if (!acts.length) return; W.ask = {k, wait: 0, steward: {acts}};
  } else if (k === 'strike'){
    const go = W.heroes.filter(h => !h.down && h.ours && h.job === 'line').sort((a, b) => (b.company ? 1 : 0) - (a.company ? 1 : 0) || b.dps - a.dps || a.id - b.id).slice(0, WAR.strikeMax).map(h => h.id);
    W.ask = {k, wait: 0, steward: {part: null, go}};
  }
}
