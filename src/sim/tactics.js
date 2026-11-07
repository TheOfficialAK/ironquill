/* The battle AI's fight plan (iq-m5-159, build 1 of 4; the user, 7 Nov: "redesign or fix the battle AI, it's to be more
   realistically strategic not just reactive. for both range and melee"; signed off "all as recommended", with two
   additions: it holds when several parties fight together or near each other, and it covers every calling and path).
   Each side of a fight keeps a shared plan, rethought every ten ticks while the fight is on: who matters most (a threat
   table), the order to bring them down in (the kill order), each fighter's job (hold, guard, strike, shoot, heal) and the
   place the line is held. Each fighter still acts on its own (dodging marked ground, kiting, healing), but picks its
   target from the plan.
     the heroes   the leader calls the plan: the tank, or the sharpest hero standing when there is none (1A). How well he
                  weighs the foes comes from his acumen: a green leader goes for whatever is close and hitting hard, a
                  veteran for the healer, the caster and the summoner first. The Charter's temperament and edicts feed it
                  (6A): Bold reaches further for the back line, Careful fights what is close; "Casters first" weighs the
                  healers, casters, summoners and archers up; "Clear servants first" and "Go for the leader" keep their old
                  meaning. A foe nearly dead is finished by whoever is on it; nobody else wastes a blow on a falling body.
                  The tank holds a point between the foes and his back line, keeps his taunt for a foe that has turned on
                  someone else, and peels it off them.
     allies       another party fighting beside the Company (a friendly guild or treasure hunters teamed up, sim/meet.js)
                  takes the same kill order, and a ranged one of theirs steps out of the Company's firing lanes.
     the foes     targets by role, sharper by grade and in each family's character (4A): archers and casters aim at the
                  softest hero they can see (the healer, a mage or warlock, then a ranger), and the tank's body in the line
                  of a shot makes them think again; brutes hold the front; skirmishers and swarms go for the back line,
                  and from Grade III packs go round the tank's flank and the ranks guard their casters. Grades I and II
                  fight by role only, and softly. Masters, lieutenants and the floor's guardians keep their own scripts
                  (build 3 gives them a voice in the plan). A foe weighs every party it can reach: a teamed party's
                  fighters are fair game too. A rival guild's brawlers fight to a plan of their own.
   Calls (5A): the leader's call in the chronicle and a bubble when the focus changes to a foe that matters, a small mark
   over the focused foe (view/world.js reads run.tac.mark), and the foes' own calls. Words only on the cosmetic stream.
   Determinism: the plan is made from what is on the floor, every list in a fixed order with ties broken by id, and no
   dice at all (the calls' words use the run's banter stream, which never touches the fight). */
import { CLASSES, isTank, isFront, isHealer, isRanged } from './classes.js';

export const TAC = {
  every: 10,                 // ticks between rethinks (half a second)
  callGap: 7, foeCallGap: 13,      // seconds between the leader's calls, and the foes'
  hold: 2.6,                 // paces in front of the back line the tank holds
  holdNear: 4,               // a foe this close to the hold point is the tank's to meet; further off, he goes for the focus
  keep: 1.4,                 // how much worse a new foe must be before the called one is let go
  low: .3,                   // a foe under this share of its health is being finished: whoever is on it stays on it
  reach: {Bold: .06, Steady: .1, Careful: .16},      // how much distance from the party counts against a foe in the kill order
  casters: 1.5,              // "Casters first": what the edict weighs the healers, casters, summoners and archers up by
  soft: 1.1,                 // how many paces of distance a foe archer gives up for a soft target, at full sharpness
  screen: .3,                // a soft target behind the tank's body keeps this share of its pull
  flank: 1.7,                // how far round the tank's flank a pack goes
  doorHold: 9,               // seconds the holder keeps a passage before he presses on (no stand-off without end)
  use: {focus: true, hold: true, taunt: true, foes: true, ranged: true, brute: true, pack: true},      // the dials, each part of the plan on or off (for the measuring tools; all on in play)
  scene: .6,                 // a road fight is a quick, confused skirmish: the foes there aim by role at this share of their sharpness (build 3 brings road fights and raids to the full plan)
  allyHp: .3                 // a teamed party worn below this share of its strength drops out of the foes' reckoning
};
/* the foes' plan by role: a hero's softness to a foe archer or caster (healers first, the armoured last) */
export const SOFT = {cleric: 2.4, mage: 2.1, warlock: 1.9, bard: 1.5, ranger: 1.3, rogue: .8, paladin: .3, berserker: .25, knight: 0};
/* the heroes' plan: what each kind of foe is worth bringing down first, beyond the harm it deals */
export const ROLE_W = {healer: 2.3, summoner: 1.9, caster: 1.7, archer: 1.35, skirmisher: 1.05, brute: 1, minion: .65, boss: 1.15, lieutenant: 1.25};
/* each family in its own character (4A): press straight on, hold the ground, hunt as a pack, keep ranks round their
   casters, or swarm round */
export const FAM_STYLE = {undead: 'press', barrow: 'press', drowned: 'press', troll: 'press', giant: 'press', construct: 'hold', bound: 'hold',
  beast: 'pack', sylvan: 'pack', gloom: 'pack', lurker: 'pack', cultist: 'ranks', crone: 'ranks', demon: 'ranks', fey: 'swarm', fungal: 'swarm', wraith: 'swarm', brood: 'swarm'};
/* how sharp the foes are by grade (4A): I and II by role only and softly, III and IV sharper (packs flank, ranks guard
   their casters), V and up at full sharpness; people (raiders, a rival's brawlers, the road's bandits) think as people */
export const sharpOf = (run, f) => { const g = run.grade || 1, s = (g <= 2 ? .55 : g <= 4 ? .8 : 1)*(run.scene ? TAC.scene : 1); return f && (f.stranger || f.meetOf != null || (f.kind && f.kind.startsWith('r_'))) ? Math.max(s, .8) : s; };
export const styleOf = f => (f.m && FAM_STYLE[f.m.fam]) || (f.stranger || (f.kind && f.kind.startsWith('r_')) ? 'ranks' : 'press');

const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
let FOEK = () => null;
/* sim/run.js hands over its table of the old foe kinds (skeletons, raiders, the first bosses) once, at load */
export const bindFoes = fn => { FOEK = fn; };
const kf = (run, f) => f.k || FOEK(f) || {};
const byId = (a, b) => (a.id > b.id) - (a.id < b.id);
/* a foe's role in a fight, read the same for built monsters, the old kinds, raiders, a rival's brawlers and scene foes */
export function foeRole(run, f){
  if (f.kit || f.boss) return 'boss'; if (f.lt) return 'lieutenant'; if (f.minion || f.summoned) return 'minion';
  if (f.role && ROLE_W[f.role]) return f.role;
  const k = kf(run, f); if (k.heal) return 'healer'; if (k.proj) return k.aoe || k.proj === 'fireball' ? 'caster' : 'archer';
  return (k.hp || 0) >= 250 || f.elite ? 'brute' : 'skirmisher';
}
const ranged = (run, f) => !!kf(run, f).proj;
/* the back line: the heroes who shoot, cast and heal from behind (and a bard) */
const backOf = h => isRanged(h) || h.cls === 'cleric';
/* the leader (1A): the tank standing, else the sharpest hero standing (ties by id) */
export function leaderOf(list){ const T = list.filter(isTank).sort(byId)[0]; if (T) return T; return list.slice().sort((a, b) => (b.acumen || 0) - (a.acumen || 0) || byId(a, b))[0] || null; }
/* how well the leader plans: his acumen, a little less in a black mood */
const qOf = L => Math.max(0, Math.min(1, ((L.acumen || .6) - ((L.mood || 0) < -.55 ? .05 : 0) - .4)/.5));
/* the party's allies in the fight: another party teamed up with the Company (sim/meet.js team mode) */
export function alliesOf(run){ const M = run.meet; if (!M || !M.mode || M.mode.k !== 'team' || !run.strangers) return []; return run.strangers.filter(s => s.alive && !s.downed); }
const allyFit = run => { const M = run.meet; return !!(M && M.O && M.O.hp > TAC.allyHp); };
/* blows on the way to a foe (arrows and spells in flight from the heroes' side) */
function incoming(run){ const m = new Map(); for (const s of run.shots || []) if (!s.done && s.team === 0 && s.target != null) m.set(s.target, (m.get(s.target) || 0) + (s.dmg || 0)); return m; }

/* ------------------------------------------------------------------ the heroes' plan */
function threat(run, f, P, from, E, q, T0){
  const k = kf(run, f), dmg = k.dmg ? (k.dmg[0] + k.dmg[1])/2 : 20, dps = dmg*(f.scale || 1)/Math.max(.4, k.rate || 1.3);
  const r = foeRole(run, f); let w = ROLE_W[r] || 1;
  if (E.includes('casters') && (r === 'healer' || r === 'caster' || r === 'summoner' || r === 'archer')) w *= TAC.casters;
  w = 1 + (w - 1)*q;      // a green leader barely tells a healer from a brute
  const t = f.target, onBack = t && t.team === 0 && !isTank(t) && D(f, t) < (k.proj ? (k.range || 5) : 2.2) ? 1.35 : 1;
  const left = Math.max(0, f.hp)/Math.max(1, f.maxHp), low = 1 + 1.4*(1 - left)*(1 - left);
  const reach = 1/(1 + (TAC.reach[T0] || TAC.reach.Steady)*(1.4 - .6*q)*Math.max(0, D(f, from) - 2));
  return dps*w*onBack*low*reach;
}
export function heroPlan(run, heroes, near){
  const R = run.tac || (run.tac = {plan: null, foes: {}, mark: null, calls: 0, foeCalls: 0, lastKind: null});
  const pool = near.filter(f => f.alive && f.team !== 0 && f.kind !== 'cage' && !f.yielded && !f.fleeing && !f.hidden).sort(byId);
  if (!heroes.length || !pool.length){ R.plan = null; R.mark = null; return null; }
  const old = R.plan, due = !old || run.tick - old.tick >= TAC.every || !pool.some(f => f.id === old.focus);
  if (!due) return old;
  const L = leaderOf(heroes), q = qOf(L), E = (run.charter && run.charter.edicts) || [], T0 = (run.charter && run.charter.temperament) || run.stance || 'Steady';
  const B = heroes.filter(backOf), from = L || heroes[0];
  const sc = new Map(pool.map(f => [f.id, threat(run, f, pool, from, E, q, T0)]));
  const order = pool.slice().sort((a, b) => sc.get(b.id) - sc.get(a.id) || byId(a, b)).map(f => f.id);
  // the focus held: a called foe still standing stays called unless another is clearly worse to leave (TAC.keep)
  if (old && old.focus !== order[0] && sc.has(old.focus) && sc.get(order[0]) < sc.get(old.focus)*TAC.keep){ order.splice(order.indexOf(old.focus), 1); order.unshift(old.focus); }
  // the line to hold: a little in front of the back line, towards the melee foes
  const mel = pool.filter(f => !ranged(run, f)), fc = (mel.length ? mel : pool), cx = fc.reduce((a, f) => a + f.x, 0)/fc.length, cy = fc.reduce((a, f) => a + f.y, 0)/fc.length;
  let hold = null, door = false; if (B.length){ const bx = B.reduce((a, h) => a + h.x, 0)/B.length, by = B.reduce((a, h) => a + h.y, 0)/B.length, l = Math.hypot(cx - bx, cy - by) || 1, s = Math.min(1, TAC.hold/l); hold = [bx + (cx - bx)*s, by + (cy - by)*s]; }
  // "Hold the doorways" (6A), or a Careful Charter: when the line's holder stands in a passage as a crowded or archer-heavy
  // fight begins (2A), he holds the passage itself, and the foes come to him through it (build 2 adds the pull)
  const holder0 = heroes.filter(isTank).sort(byId)[0] || heroes.filter(isFront).sort(byId)[0];
  if (holder0 && (E.includes('doors') || T0 === 'Careful') && run.d && run.d.roomOf){ const no = run.fightNo || 0;
    if (R.door && R.door.no === no) door = R.door.until > run.t ? R.door : null;
    else { const c = run.d.roomOf[Math.floor(holder0.y)*run.d.W + Math.floor(holder0.x)], crowd = pool.length > heroes.length || pool.filter(f => ranged(run, f)).length >= 2;
      R.door = {no, until: c < 0 && crowd ? run.t + TAC.doorHold : -1, at: [holder0.x, holder0.y]}; door = R.door.until > run.t ? R.door : null; }
    if (door) hold = door.at.slice(); }
  // jobs: the tank holds (else the first at the front), a second at the front guards the flank, the rest strike, shoot or heal
  const jobs = {}, holder = heroes.filter(isTank).sort(byId)[0] || heroes.filter(isFront).sort(byId)[0] || heroes.filter(h => !backOf(h)).sort(byId)[0];
  for (const h of heroes.slice().sort(byId)){ const role = (CLASSES[h.cls] || {}).role;
    jobs[h.id] = h === holder ? 'hold' : role === 'healer' ? 'heal' : !backOf(h) && !jobs.guard ? (jobs.guard = h.id, 'guard') : backOf(h) ? 'shoot' : 'strike'; }
  delete jobs.guard;
  const P = {tick: run.tick, leader: L ? L.id : null, lname: L ? L.name : null, q, order, focus: order[0], jobs, hold, door: !!door, n: pool.length, allies: alliesOf(run).map(s => s.id)};
  R.plan = P; R.mark = P.focus;
  audit('plan', run, P, pool, heroes);
  return P;
}
/* the plan's next foe for a hero, from those the hero can act on (`list`, already filtered by what the hero has read: the
   boss's servants first, a bulwark held off): the focus, or the next in the kill order; a foe already falling to blows
   in flight, or about to fall to another hero's next blow, is left to them */
export function planTarget(run, h, list, role){
  const P = run.tac && run.tac.plan; if (!P || !list.length || !TAC.use.focus) return null;
  const live = list.filter(f => f.alive), inc = incoming(run), avail = new Set(live.map(f => f.id)), byid = new Map(live.map(f => [f.id, f]));      // (a foe felled earlier this tick is still in the tick's list: never ordered onto)
  const falling = f => (inc.get(f.id) || 0) >= f.hp;
  // a foe nearly dead that this hero is already on: finish it
  const cur = h.target && h.target.alive && avail.has(h.target.id) ? h.target : null;
  if (cur && cur.hp < cur.maxHp*TAC.low && !falling(cur)) return cur;
  // already on one of the first two of the order, in reach: stay on it (no turning about every half second)
  if (cur && !falling(cur) && P.order.slice(0, 2).includes(cur.id) && D(h, cur) <= ((CLASSES[h.cls] || {}).range || 1.2) + .4) return cur;
  const melee = role === 'tank' || role === 'bruiser' || role === 'skirmisher' || role === 'healer';
  if (melee && run.scene) return null;      // a road fight: the blades fight what is in front of them, the bows and spells take the call (build 3 brings the rest)
  const reach = ((CLASSES[h.cls] || {}).range || 1.2) + .3;
  // a blade already in a foe stays in it unless the called foe is as close (no walking off a foe mid-swing)
  if (melee && cur && !falling(cur) && D(h, cur) <= reach){ const foc = byid.get(P.focus); if (!foc || D(h, foc) > reach) return cur; }
  const blowOf = o => { const c = CLASSES[o.cls] || {}; return c.dmg ? (c.dmg[0] + c.dmg[1])/2*(o.mult || 1) : 0; };
  const claimed = f => run.heroes.some(o => o !== h && o.alive && !o.downed && o.target === f && o.cd <= .6 && D(o, f) <= ((CLASSES[o.cls] || {}).range || 1.2) + .2 && blowOf(o) >= f.hp);
  for (const id of P.order){ const f = byid.get(id); if (!f) continue;
    if (falling(f) || claimed(f)) continue;
    if (melee && D(h, f) > (role === 'skirmisher' ? 4.5 : role === 'healer' ? 3 : 4)) continue;      // the front does not run the length of the room past other foes
    audit('order', run, f, list); return f; }
  return null;
}
/* the tank's line (build 1): the foe coming at the hold point, else the focus when it is near, else null (his old pick) */
export function holdTarget(run, h, list){
  const P = run.tac && run.tac.plan; if (!P || !P.hold || P.jobs[h.id] !== 'hold' || !TAC.use.hold || run.scene) return null;      // (on the open road there is no line to hold: build 3)
  const on = list.filter(f => !ranged(run, f) && f.kind !== 'cage' && f.alive && f.target === h && D(f, h) < 1.7).sort((a, b) => D(a, h) - D(b, h) || byId(a, b))[0]; if (on) return on;      // a foe already at him: he fights it where he stands
  const hp = {x: P.hold[0], y: P.hold[1]}, mel = list.filter(f => !ranged(run, f) && f.kind !== 'cage' && D(f, hp) < TAC.holdNear).sort((a, b) => D(a, hp) - D(b, hp) || byId(a, b));
  if (mel.length) return mel[0];
  if (P.door) return 'wait';      // holding the passage: the foes come to him
  const foc = list.find(f => f.id === P.focus); return foc && D(h, foc) < 4.5 ? foc : null;
}
/* the guard (the second at the front, a berserker or a rogue): a melee foe at someone of the back line, close by, first */
export function guardTarget(run, h, list){
  const P = run.tac && run.tac.plan; if (!P || P.jobs[h.id] !== 'guard' || !TAC.use.hold) return null;
  return list.filter(f => f.alive && !ranged(run, f) && f.kind !== 'cage' && f.target && f.target.team === 0 && backOf(f.target) && D(f, f.target) < 2.4 && D(h, f) < 5).sort((a, b) => D(h, a) - D(h, b) || byId(a, b))[0] || null;
}
/* the tank's taunt is kept for when it matters (build 1): a foe close by that has turned on someone else, or the
   opening of a crowded fight; a green leader with no plan spends it as soon as it is ready, as before */
export function tauntNow(run, h, foesNear){
  const P = run.tac && run.tac.plan; if (!P || (h.acumen || .6) < .55 || !TAC.use.taunt) return true;
  const close = foesNear.filter(f => f.kind !== 'cage' && f.alive && D(h, f) < 4);
  if (close.some(f => f.target && f.target !== h && f.target.team === 0)) return true;      // someone else is being hit
  return close.length >= 2;      // a crowd at him: hold them all (one foe already on him needs no taunt)
}
/* an ally of another party, fighting beside the Company: the same kill order, the nearest when it is far */
export function allyTarget(run, s, foes){
  const P = run.tac && run.tac.plan, near = foes.slice().sort((a, b) => D(a, s) - D(b, s) || byId(a, b));
  if (!P) return near[0];
  const inc = incoming(run);
  for (const id of P.order){ const f = foes.find(q => q.id === id); if (f && (inc.get(f.id) || 0) < f.hp && D(s, f) < 8) return f; }
  return near[0];
}
/* a spot out of the Company's firing lanes for an ally of theirs: the lane from each ranged hero to its target, and the
   ally standing within half a pace of it steps a pace to the side (null: nothing in the way) */
export function laneStep(run, s){
  for (const h of run.heroes){ if (!h.alive || h.downed || !isRanged(h) || !h.target || !h.target.alive) continue;
    const t = h.target, dx = t.x - h.x, dy = t.y - h.y, l = Math.hypot(dx, dy); if (l < 1) continue;
    const u = ((s.x - h.x)*dx + (s.y - h.y)*dy)/(l*l); if (u <= .08 || u >= .92) continue;
    const px = h.x + dx*u, py = h.y + dy*u, off = Math.hypot(s.x - px, s.y - py); if (off >= .65) continue;
    const side = ((s.x - px)*(-dy) + (s.y - py)*dx) >= 0 ? 1 : -1; return [s.x - dy/l*side*1.3, s.y + dx/l*side*1.3]; }
  return null;
}
/* in the lane: a body of the given side standing within half a pace of the line between a shooter and its target */
export function inLane(a, t, bodies){ const dx = t.x - a.x, dy = t.y - a.y, l = Math.hypot(dx, dy); if (l < 1) return null;
  for (const b of bodies){ if (b === a || b === t) continue; const u = ((b.x - a.x)*dx + (b.y - a.y)*dy)/(l*l); if (u <= .08 || u >= .92) continue;
    if (Math.hypot(b.x - (a.x + dx*u), b.y - (a.y + dy*u)) < .5) return b; }
  return null; }

/* the policing's eyes (tools/police/tactics.mjs sets globalThis.__IQ_TAC): every plan made and every order given, read
   only, never changing a fight */
function audit(k, run, a, b, c){ const A = globalThis.__IQ_TAC; if (!A) return;
  if (k === 'plan'){ A.plans = (A.plans || 0) + 1; const f = b.find(q => q.id === a.focus); if (!f || !f.alive) (A.bad || (A.bad = [])).push('a plan called a fallen foe');
    if (a.leader == null || !c.some(h => h.id === a.leader)) (A.bad || (A.bad = [])).push('a plan with no leader standing');
    for (const h of c) if (!a.jobs[h.id]) (A.bad || (A.bad = [])).push(`${h.cls} with no job in the plan`);
    const key = c.map(h => h.cls).sort().join(','); (A.lineups || (A.lineups = {}))[key] = (A.lineups[key] || 0) + 1; }
  if (k === 'order'){ A.orders = (A.orders || 0) + 1; if (!a.alive || !b.includes(a)) (A.bad || (A.bad = [])).push('an order onto a foe fallen or out of reach'); }
  if (k === 'foe'){ const g = (run.grade || 1) <= 2 ? 'low' : (run.grade || 1) <= 4 ? 'mid' : 'high', key = `${g}.${a}.${b}`; (A.foe || (A.foe = {}))[key] = (A.foe[key] || 0) + 1; }
}
/* ------------------------------------------------------------------ the foes' plan */
/* a foe's pick among the heroes (and a teamed party's fighters) it can reach, by role, grade and family. `cands` are the
   heroes standing (already narrowed by what hides from it); returns null to keep the old pick (nearest) */
export function foeTarget(run, f, cands, o){
  if (!cands.length || !TAC.use.foes || f.kit || f.boss || f.lt || f.rank === 'champion') return null;      // masters, lieutenants, champions and guardians keep their scripts (build 3)
  const k = kf(run, f), r = foeRole(run, f), sh = sharpOf(run, f), st = styleOf(f), los = o && o.los;
  const tank = cands.filter(isTank).sort(byId)[0] || null;
  if (k.proj && TAC.use.ranged){
    // archers and casters: the softest they can see, the tank's body in the line of the shot weighing against it
    const rng = (k.range || 5)*((o && o.rangeK) || 1) + 2, n0 = cands.reduce((a, b) => D(b, f) < D(a, f) || (D(b, f) === D(a, f) && byId(b, a) < 0) ? b : a);
    const pick = cands.map(h => { const d = D(f, h); if (d > rng && h !== n0) return null; if (los && !los(f, h)) return {h, s: d + 6};
      let soft = (SOFT[h.cls] != null ? SOFT[h.cls] : 1)*TAC.soft*sh; if (tank && h !== tank && screened(f, h, tank)) soft *= TAC.screen;
      return {h, s: d - soft - (h.maxHp - h.hp)*.004}; }).filter(Boolean).sort((a, b) => a.s - b.s || byId(a.h, b.h));
    const got = pick.length ? pick[0].h : null; if (got) audit('foe', run, 'ranged', got === tank ? 'tank' : isFront(got) || got.cls === 'rogue' ? 'front' : 'back'); return got; }
  const near = cands.slice().sort((a, b) => D(a, f) - D(b, f) || byId(a, b)), n0 = near[0], d0 = D(n0, f);
  if (k.proj) return null;
  if ((r === 'brute' || r === 'lieutenant') && TAC.use.brute){
    // brutes hold the front: the nearest at the front when not much further than the nearest of all
    const ranks = st === 'ranks' && (run.grade || 1) >= 3 ? guardCaster(run, f, cands) : null; if (ranks) return ranks;
    const fr = near.find(h => isFront(h)), got = fr && D(fr, f) < d0 + 1.8 ? fr : n0; audit('foe', run, 'brute', isFront(got) ? 'front' : 'back'); return got; }
  if ((r === 'skirmisher' || r === 'minion') && TAC.use.pack){
    if (st === 'press' || st === 'hold' || (run.grade || 1) <= 2) return null;      // the undead and the constructs press on at whatever is nearest; at Grades I and II a pack goes for whoever is not the tank (by role only, 4A)
    const back = near.filter(h => !isTank(h)); if (!back.length) return null;
    // a pack or a swarm hunts the soft: the softest within a few paces of the nearest, sharper by grade
    const sc = h => D(h, f) - (SOFT[h.cls] || 0)*.5*sh, got = back.slice().sort((a, b) => sc(a) - sc(b) || byId(a, b))[0]; audit('foe', run, 'pack', backOf(got) ? 'back' : 'front'); return got; }
  return null;
}
function screened(f, h, tank){ const dx = h.x - f.x, dy = h.y - f.y, l = Math.hypot(dx, dy); if (l < 1.2) return false;
  const u = ((tank.x - f.x)*dx + (tank.y - f.y)*dy)/(l*l); if (u <= .1 || u >= .95) return false;
  return Math.hypot(tank.x - (f.x + dx*u), tank.y - (f.y + dy*u)) < .75; }
/* the ranks (from Grade III) guard their casters: a brute turns on the hero closest to a caster, healer or summoner of
   its own side that is under attack */
function guardCaster(run, f, cands){
  const mine = run.foes.filter(q => q !== f && q.alive && q.aware && q.team === f.team && !q.kit && ['healer', 'caster', 'summoner'].includes(foeRole(run, q)) && D(q, f) < 5).sort(byId);
  for (const c of mine){ const h = cands.filter(x => !isRanged(x) && D(x, c) < 2.2).sort((a, b) => D(a, c) - D(b, c) || byId(a, b))[0]; if (h) return h; }
  return null; }
/* from Grade III a pack going for the back line goes round the tank's flank, not through his shield: a point beside the
   target on the side away from the tank, while the tank stands near the straight way there (null: go straight) */
export function flankPoint(run, f, tgt, cands){
  if ((run.grade || 1) < 3 || isTank(tgt)) return null; const st = styleOf(f); if (st !== 'pack' && st !== 'swarm') return null;
  const T = cands.filter(isTank).sort(byId)[0]; if (!T) return null;
  const dx = tgt.x - f.x, dy = tgt.y - f.y, l = Math.hypot(dx, dy); if (l < 2.4) return null;
  const u = ((T.x - f.x)*dx + (T.y - f.y)*dy)/(l*l); if (u <= 0 || u >= 1) return null;
  const off = Math.hypot(T.x - (f.x + dx*u), T.y - (f.y + dy*u)); if (off > 1.5) return null;
  const side = ((T.x - f.x)*(-dy) + (T.y - f.y)*dx) >= 0 ? -1 : 1;      // the side away from the tank
  return [tgt.x - dx/l*1.2 - dy/l*side*TAC.flank, tgt.y - dy/l*1.2 + dx/l*side*TAC.flank];
}
/* the foes' plan, one per side of theirs (the dungeon's own, and a rival guild's brawlers fighting to their own): who they
   are going for now, for their calls; rethought with the heroes' */
export function foePlans(run, heroes){
  const R = run.tac || (run.tac = {plan: null, foes: {}, mark: null, calls: 0, foeCalls: 0, lastKind: null});
  if (run.tick % TAC.every) return R.foes;
  const out = {};
  for (const f of (run.foes || []).filter(q => q.alive && q.aware && q.team === 1 && q.kind !== 'cage').sort(byId)){ const key = f.meetOf != null ? 'rival' : 'own';
    const G = out[key] || (out[key] = {n: 0, on: {}, sharp: sharpOf(run, f), style: {}});
    G.n++; if (f.target && f.target.team === 0) G.on[f.target.id] = (G.on[f.target.id] || 0) + 1; const s = styleOf(f); G.style[s] = (G.style[s] || 0) + 1; }
  for (const key in out){ const G = out[key], ids = Object.keys(G.on).map(Number).sort((a, b) => G.on[b] - G.on[a] || a - b), top = ids[0];
    G.focus = top != null && G.on[top] >= 2 ? top : null; const prev = R.foes[key]; G.since = prev && prev.focus === G.focus ? prev.since : run.t; }
  R.foes = out; return out;
}

/* ------------------------------------------------------------------ calls (5A): the words, written once
   Plain, natural and short, said in the leader's own voice (sim/talk.js voiceLine); never the same line twice running
   (sim/talk.js freshBark). The chronicle names who called it. */
export const CALLS = {
  healer:   {say: ['Their healer first!', 'Get the healer!', 'Down the one mending them!', 'Stop that healer!', 'Healer first, then the rest!'],
             log: ['{L} calls their healer first.', '{L} points out their healer: it goes down first.', 'At {L}\'s word the party turns on their healer.']},
  caster:   {say: ['Caster first!', 'Get the caster!', 'Down the spellcaster!', 'Stop that caster before it lets fly!'],
             log: ['{L} calls the caster first.', '{L} wants the caster down before it lets fly.', 'At {L}\'s word the party turns on the caster.']},
  summoner: {say: ['Get the summoner!', 'Kill the caller first!', 'Stop the one calling them up!'],
             log: ['{L} calls the summoner first, before it calls up more.', '{L} wants the summoner down before anything else.']},
  archer:   {say: ['Archers first!', 'Get the archer!', 'Bring down the archer!', 'Take the bowman!'],
             log: ['{L} calls the archer first.', '{L} turns the party on the archer.']},
  focus:    {say: ['On this one!', 'All together, this one!', 'With me, this one first!', 'Together now!'],
             log: ['{L} calls the party onto {F}.', '{L} picks {F} to bring down first.']},
  peel:     {say: ['Over here!', 'Face me, not them!', 'I\'ve got it!', 'Leave them be!']},
  ally:     {log: ['{A} take the same foe as the party, at {L}\'s call.', '{A} follow {L}\'s call.']},
  foe:      {say: ['Go for the healer!', 'The healer! Cut them down!', 'Take the soft ones!', 'Get past the shield!', 'Kill the mage!', 'Behind the big one!'],
             log: ['Their side turns on {H}.', 'They go for {H}, past the shields.', 'Their blows and shots turn to {H}.']},
  pack:     {log: ['The pack turns on {H}.', 'They circle round towards {H}.', 'They hunt {H}, away from the shields.']}
};
/* what kind of call a new focus earns (null: none: a plain foe close by needs no call) */
export function callKind(run, f){ const r = foeRole(run, f); return r === 'healer' || r === 'caster' || r === 'summoner' || r === 'archer' ? r : (f.rank === 'champion' || f.elite) ? 'focus' : null; }
/* the families that speak a call aloud (people and the cults); the rest only in the chronicle */
export const speaks = f => !!(f.stranger || f.meetOf != null || f.sceneKind || (f.kind && f.kind.startsWith('r_')) || (f.m && ['cultist', 'crone', 'demon', 'gloom'].includes(f.m.fam)));
/* words for a tip, the handbook and the Charter (the two new edicts, the focus mark) */
export const TACTICS_TIPS = {
  doors: 'A standing order to the Company: when a room is crowded or full of archers, stop at the doorway and fight the foes as they come through.',
  casters: 'A standing order to the Company: the leader calls healers, casters, summoners and archers first, before the brutes in front of them.',
  mark: 'The small gold mark over a foe in a fight: the one the party\'s leader has called, that everyone turns on together.'
};
