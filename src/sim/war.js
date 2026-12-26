/* The Ashfall War, the battle (AW2 and AW3; docs/designs/war-design.html sections 2 to 7, signed off 30 Nov). Pure and
   seeded: newWar(seed, inputs, mem) builds the battle, warStep(W) moves it one tick (WAR.dt seconds), the same inputs give
   the same war. The view only reads it (view/warview.js); the AI is in sim/wartac.js.

   Companies on both sides fight as blocks with a strength (their figures' health pooled) and morale; heroes and named foes
   (the wave captains, the siege beasts) one by one. The defenders hold three lines of six posts (sim/warfield.js); seven
   waves come at them, each with a captain; Ashgrave comes with the fifth: five parts (the two wings, the foreclaws, the
   tail, the jaw), each its own health, moves and break, in whatever order the battle takes; then the Old Flame Unbound,
   the Ember Heart with a health bar as large as all the parts together and new moves equal to all he lost (never a
   weakened state). Nobody dies: a hero down is carried back wounded. The cards (the war council, a lull's, a strike's)
   wait in W.ask; with nobody to answer them the Steward's call is taken (WAR.askWait seconds, at once headless). */
import { rng, hashSeed } from './rng.js';
import { CLASSES } from './classes.js';
import { buildWarField, costAt, WF } from './warfield.js';
import { defenderPlan, hostPlan, ashMind, engineAim, partCall, stewardCard } from './wartac.js';

export const WAR = {waveGap: 2.5, crowd: 2, crowdK: 1.06, dt: .25, lull: 50, waveMax: 260, waveEnd: .14, cap: 3600, askWait: 20, strikeMax: 14,
  melee: 2.2, ranged: 15, flyHit: .3, rout: .12, steady: .02, losses: 1.6, heroHp: 1.6, lvBase: 60,
  works: [.35, .25, .5], hostFig: 1.7, burn: .018, ram: .05, carry: 16};
/* the realm's and the guilds' troops (figures, each figure's health and harm a second at the war's scale) */
export const TROOPS = {
  knights: {name: 'knights', fig: 18, hp: 260, dps: 9, range: 1.6, speed: 2.2, morale: .9},
  militia: {name: 'militia', fig: 36, hp: 120, dps: 3.6, range: 1.6, speed: 1.6, morale: .6},
  bowmen: {name: 'bowmen', fig: 24, hp: 90, dps: 4.2, range: 16, speed: 1.6, morale: .55, ranged: true},
  party: {name: 'party', fig: 0, hp: 0, dps: 0, range: 1.6, speed: 2, morale: .85}};
/* the host's kinds: fig, health, harm, reach, pace, morale, and what they do */
export const HOST = {
  cultist: {name: 'cultists', fig: 30, hp: 140, dps: 4.2, range: 1.6, speed: 1.8, morale: .7},
  hound: {name: 'ash-hounds', fig: 16, hp: 110, dps: 6, range: 1.4, speed: 2.8, morale: .6},
  caller: {name: 'fire-callers', fig: 18, hp: 90, dps: 5.5, range: 13, speed: 1.5, morale: .6, ranged: true, burn: 1},
  shield: {name: 'shield-bearers', fig: 24, hp: 210, dps: 2.6, range: 1.6, speed: 1.5, morale: .8, armour: .3},
  wyrmling: {name: 'wyrmlings', fig: 12, hp: 130, dps: 6.5, range: 1.6, speed: 3.2, morale: .7, fly: true},
  drake: {name: 'cinder drakes', fig: 4, hp: 700, dps: 22, range: 6, speed: 3, morale: .9, fly: true, fire: true},
  siege: {name: 'a slag-backed beast', fig: 1, hp: 9000, dps: 60, range: 2.5, speed: .9, morale: 1, ram: true, big: true},
  chosen: {name: 'the Preacher\'s chosen', fig: 18, hp: 320, dps: 9, range: 1.6, speed: 2, morale: .95}};
/* the seven waves (the design's section 4): what comes and who leads it */
export const WAVES = [
  {name: 'the Cult\'s vanguard', mix: [['cultist', 6], ['hound', 3]], cap: 'Varric Soot, the vanguard\'s captain', capMove: 'rally'},
  {name: 'the fire-callers', mix: [['caller', 4], ['shield', 4]], cap: 'Sister Ember Vael', capMove: 'burn'},
  {name: 'the brood', mix: [['wyrmling', 5], ['drake', 2]], cap: 'Cindermaw, eldest of the brood', capMove: 'dive', capFly: true},
  {name: 'the siege beasts', mix: [['siege', 3], ['cultist', 4]], cap: 'Hask the Slag-Driver', capMove: 'call'},
  {name: 'Ashgrave comes', mix: [['cultist', 4], ['hound', 2]], cap: 'the Ashen Herald', capMove: 'rally', ash: true},
  {name: 'the Preacher\'s chosen', mix: [['chosen', 5], ['caller', 2]], cap: 'the Ash Preacher\'s champion', capMove: 'call', weakest: true},
  {name: 'everything left', mix: [['cultist', 4], ['hound', 2], ['wyrmling', 2], ['chosen', 2], ['shield', 2]], cap: 'Morrow, the last of the Herald\'s band', capMove: 'rally', all: true}];
/* Ashgrave: his five parts and the heart (health in parts of the whole, the moves each part gives) */
export const PARTS = [
  {k: 'wingL', name: 'the left wing', hp: .19, moves: ['fly', 'gale'], ranged: true},
  {k: 'wingR', name: 'the right wing', hp: .19, moves: ['fly', 'gale'], ranged: true},
  {k: 'claws', name: 'the foreclaws', hp: .22, moves: ['sweep', 'grab']},
  {k: 'tail', name: 'the tail', hp: .18, moves: ['tail']},
  {k: 'jaw', name: 'the jaw and fire-throat', hp: .22, moves: ['breath', 'roar']}];
export const ASH = {hp: 130000, dps: 1, burnDps: 15, sweep: 560, grab: 1400, tail: 480, breath: 26, roarK: .1, gale: 220,
  landMin: 40, landMax: 70, skyT: 16, heartK: 1, unbound: {lava: 22, storm: 28, splash: .02, pillar: 2400, call: .35, fast: 1.35},
  every: {sweep: 9, grab: 17, tail: 11, breath: 14, roar: 24, gale: 13, lava: 18, storm: 16, pillar: 22, call: 40}, mem: {per: .025, cap: 1.15, losses: 4}};

const lvK = L => Math.pow(1.025, (L || WAR.lvBase) - WAR.lvBase);
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* a hero for the war: their own fight numbers (h.fight, from gear, path and passives: sim/ashfall.js warFight, iq-m5-403,
   the user: "it's not about odds right it's about equipment and skills etc") at their level; a hero given none (the old
   master, or a save's war begun before) fights on their calling's numbers at their level */
function warHero(h, id, cid){
  const C = CLASSES[h.cls] || CLASSES.knight, em = h.emeritus ? h.emK || {dmg: 1, hp: 1} : {dmg: 1, hp: 1}, k = lvK(h.level), F = h.fight;      /* (Alastair: the old master's own strength over his level's) */
  const hp = (F ? F.hp : C.hp)*k*WAR.heroHp*em.hp, dps = (F ? F.dps : (C.dmg[0] + C.dmg[1])/2/(C.rate || 1))*k*em.dmg, heal = F ? F.hps*k : C.heal ? (C.heal[0] + C.heal[1])/2/(C.healRate || 2)*k : 0;
  return {id, name: h.name, cls: h.cls, em: !!h.emeritus, level: h.level || WAR.lvBase, guild: h.guild || null, ours: !!h.ours, company: !!h.company, co: cid,
    hp, max: hp, dps, heal, range: C.range > 3 ? WAR.ranged : WAR.melee,
    armour: F ? F.arm : C.armour || 0, tank: C.role === 'tank', x: 0, y: 0, job: 'line', down: false, harm: 0, healed: 0};
}

/* the defenders' companies from the inputs: each group one company (its troops and its heroes) */
function defenders(W, inputs){
  let hid = 0, cid = 0;
  for (const gr of inputs.groups || []){
    const T = TROOPS[gr.kind] || TROOPS.party, n = gr.n != null ? gr.n : T.fig, k = lvK(gr.level || WAR.lvBase)*.5 + .5;
    const C = {id: cid++, side: 0, kind: gr.kind || 'party', name: gr.name, guild: gr.guild || null, ours: !!gr.ours, fig: n, hpF: T.hp*k || 1, dpsF: T.dps*k,
      pool: n*T.hp*k, max: n*T.hp*k, range: T.range, speed: T.speed, morale: T.morale, base: T.morale, ranged: !!T.ranged, heroes: [], post: null, state: 'hold', x: 0, y: 0, tgt: null, harm: 0};
    for (const h of gr.heroes || []){ const H = warHero(h, hid++, C.id); C.heroes.push(H.id); W.heroes.push(H); }
    if (!C.pool && !C.heroes.length) continue;
    W.cos.push(C);
  }
}

export function newWar(seed, inputs, mem, land){
  const F = buildWarField(seed, land), M = mem || {};
  const W = {seed, t: 0, tick: 0, F, rs: hashSeed('war', seed), cos: [], heroes: [], host: [], caps: [], engines: [], ev: [], log: [],
    wave: -1, waveT: 0, lull: 0, phase: 'council', ask: null, orders: {}, strike: null, kill: null, over: null, mem: M, harm: {}, wounded: [], nextId: 1000,
    works: {}, stats: {routs: 0, falls: 0, heroesDown: 0, partsBroken: [], taken: {}, byMove: {}}};
  defenders(W, inputs || {});
  for (const L of F.lines) for (const P of L.posts) W.works[P.id] = 1;
  // the engines: trebuchets and ballistae on the outer line's engines post and the middle ridge (sim's own, the field's props drawn)
  let eid = 0; for (const p of F.props) if (p.k === 'trebuchet' || p.k === 'ballista'){ const line = Math.abs(p.y - F.lines[0].posts[4].y) < 4 ? 0 : 1;
    W.engines.push({id: eid++, k: p.k, x: p.x, y: p.y, line, reload: p.k === 'trebuchet' ? 12 : 6, t: 0, hp: 1, aim: null, swing: 0}); }
  // Ashgrave, as he has come back (stronger and smarter each lost war, the user's word)
  const em = inputs && inputs.em && inputs.em.host ? inputs.em : {host: 1, ash: 1};      /* the war's foes scaled for Alastair, so it is no easier with him (CLAUDE.md Alastair in battle) */
  const lost = Math.min(ASH.mem.losses, M.losses || 0), k = Math.min(ASH.mem.cap, 1 + ASH.mem.per*lost)*em.ash, lv = inputs && inputs.level ? lvK(inputs.level)/lvK(88) : 1;      /* (he grows no further after about four lost wars) */
  W.ash = {state: 'away', x: F.W/2, y: -30, z: 60, face: 0, k: k*lv, t: 0, move: null, moveT: 0, cd: {}, parts: {}, heart: 0, heartMax: 0, harmBy: {engine: 0, ranged: 0, melee: 0},
    guard: M.first || null, bias: M.lostTo || null, flights: 0, landed: 0, last: {}};
  for (const P of PARTS) W.ash.parts[P.k] = {hp: ASH.hp*P.hp*W.ash.k, max: ASH.hp*P.hp*W.ash.k, broken: false, flash: 0};
  W.ash.heartMax = ASH.hp*W.ash.k*ASH.heartK;
  W.hostK = Math.max(.6, lv)*(1 + .01*lost)*em.host;
  W.r = rng(W.rs);
  stewardCard(W, 'council');
  return W;
}

/* ---------------------------------------------------------------- the host */
function spawnWave(W, wi){
  const V = WAVES[wi], F = W.F, r = W.r, ways = F.ways, k = W.hostK*(1.2 + .02*wi);
  W.wave = wi; W.waveT = 0; W.waveStart = 0;
  const cap = {id: W.nextId++, side: 1, cap: true, name: V.cap, move: V.capMove, hp: 4200*k, max: 4200*k, dps: 40*k, x: 0, y: 0, way: 0, wp: 0, tgt: null, call: null, fly: !!V.capFly, cd: 0, alive: true};
  let n = 0;
  for (const [kind, count] of V.mix) for (let i = 0; i < count; i++){
    const T = HOST[kind], f = Math.round(T.fig*WAR.hostFig*WAR.crowd), way = ways[(n + wi) % ways.length], j = r.range(-4, 4), hpF = T.hp*k/(WAR.crowd*WAR.crowdK);      /* (a denser host: more figures, each lighter, the company's strength the same) */
    const C = {id: W.nextId++, side: 1, kind, name: T.name, fig: f, hpF, dpsF: T.dps*k/(WAR.crowd*WAR.crowdK), pool: f*hpF, max: f*hpF, range: T.range, speed: T.speed,
      morale: T.morale, base: T.morale, ranged: !!T.ranged, fly: !!T.fly, armour: T.armour || 0, burn: !!T.burn, ram: !!T.ram, big: !!T.big, fire: !!T.fire,
      way: ways.indexOf(way), wp: 0, x: way.pts[0][0] + j, y: -2 - i*WAR.waveGap - r.range(0, 6),      /* (a wave comes on together: its companies close behind each other on their ways, not strung out) */ state: 'come', tgt: null, wave: wi, harm: 0};
    W.host.push(C); W.waveStart += C.max; n++;
  }
  if (V.all) for (const C of W.host) if (C.state !== 'gone' && C.wave !== wi) C.wave = wi;
  const w0 = ways[wi % ways.length]; cap.x = w0.pts[0][0]; cap.y = -8; cap.way = wi % ways.length; W.caps.push(cap); W.waveStart += cap.max;
  if (V.ash) ashComes(W);
  hostPlan(W, true);
  say(W, 'wave', {wave: wi, name: V.name, cap: V.cap});
}
function waveLeft(W){ let s = 0; for (const C of W.host) if (C.wave === W.wave && C.state !== 'gone') s += C.pool; for (const c of W.caps) if (c.alive && W.caps.indexOf(c) === W.wave) s += c.hp; return s; }

/* ---------------------------------------------------------------- moving */
function moveTo(W, U, tx, ty, sp){
  const dx = tx - U.x, dy = ty - U.y, d = Math.hypot(dx, dy); if (d < .3) return true;
  const st = Math.min(d, sp*WAR.dt), a0 = Math.atan2(dy, dx);
  for (const da of [0, .5, -.5, 1, -1, 1.6, -1.6]){ const a = a0 + da, nx = U.x + Math.cos(a)*st, ny = U.y + Math.sin(a)*st;
    const c = U.fly || ny < 0 ? 1 : costAt(W.F, nx, ny); if (c > 0 && !(U.side === 1 && ny > W.F.wall - 1 && !U.fly)){ U.x += Math.cos(a)*st*Math.min(1, c); U.y += Math.sin(a)*st*Math.min(1, c); U.face = Math.cos(a); return false; } }
  return false;
}

/* ---------------------------------------------------------------- harm */
function heroesOf(W, C){ return C.heroes.map(i => W.heroes[i]).filter(h => !h.down && h.job === 'line'); }
function strength(W, C){ let s = C.pool; if (C.side === 0) for (const h of heroesOf(W, C)) s += h.hp; return s; }
export function coStrength(W, C){ return strength(W, C); }
function coMax(W, C){ let s = C.max; if (C.side === 0) for (const i of C.heroes) s += W.heroes[i].max; return s; }
export function coShare(W, C){ return strength(W, C)/Math.max(1, coMax(W, C)); }
function dpsOf(W, C, vsFly){
  let d = C.pool/Math.max(1, C.hpF)*C.dpsF; if (C.side === 0) for (const h of heroesOf(W, C)) d += h.dps;
  if (vsFly && !C.ranged){ let r = 0; if (C.side === 0) for (const h of heroesOf(W, C)) if (h.range > 3) r += h.dps; d = d*WAR.flyHit + r*(1 - WAR.flyHit); }
  return d*(.6 + .4*C.morale);
}
function hurtCo(W, C, dmg, by){
  if (C.side === 0){ const P = W.F.lines.flatMap(L => L.posts)[C.post]; if (P && C.state === 'hold') dmg *= 1 - WAR.works[P.line]*(W.works[P.id] || 0); }
  dmg *= 1 - (C.armour || 0);
  const hs = C.side === 0 ? heroesOf(W, C) : [];
  const hpH = hs.reduce((s, h) => s + h.hp, 0), tot = C.pool + hpH; if (tot <= 0) return;
  const toH = hpH/tot*dmg, tank = hs.find(h => h.tank);
  for (const h of hs){ const share = tank ? (h === tank ? .5 : .5/(hs.length - 1 || 1)) : 1/hs.length; hurtHero(W, h, toH*share*(1 - h.armour*.5)); }
  const before = C.pool; C.pool = Math.max(0, C.pool - (dmg - toH));
  C.morale = Math.max(0, C.morale - (before - C.pool)/Math.max(1, C.max)*WAR.losses);
  if (by) by.harm = (by.harm || 0) + dmg;
  const src = by ? (by.cap ? 'captain' : by.kind || 'host') : 'ashgrave'; W.stats.taken[src] = (W.stats.taken[src] || 0) + dmg;
}
function hurtHero(W, h, d){ if (h.down || d <= 0) return; h.hp -= d;
  if (h.em && h.hp <= h.max*.1){ h.hp = Math.max(1, h.hp); h.down = true; h.job = 'carried'; say(W, 'emleave', {hero: h.name}); return; }      // Alastair is never struck down: badly hurt, he walks back behind the walls (sim/emrest.js)
  if (h.hp <= 0){ h.hp = 0; h.down = true; h.job = 'carried'; W.wounded.push(h.id); W.stats.heroesDown++; say(W, 'down', {hero: h.name}); } }

/* ---------------------------------------------------------------- the fight, a tick */
function fight(W){
  const dt = WAR.dt, alive = W.cos.filter(C => C.state !== 'broken' && C.post != null && strength(W, C) > 0);
  const host = W.host.filter(C => C.state !== 'gone' && C.pool > 0);
  // the host on the defenders (and the defenders back): each company with its nearest foe in reach
  for (const H of host){
    let best = null, bd = 1e9; for (const C of alive){ const d = D(H, C); if (d < bd){ bd = d; best = C; } }
    H.foe = best && bd <= Math.max(H.range, 3) + 1.5 ? best : null;
    if (H.foe){ hurtCo(W, H.foe, dpsOf(W, H)*dt*(.85 + .3*W.r()), H);
      if (H.burn || H.ram){ const id = H.foe.post; W.works[id] = Math.max(0, (W.works[id] || 0) - (H.ram ? WAR.ram : WAR.burn)*dt); }
      if (W.r() < .08) ev(W, H.ranged || H.fire ? 'shot' : 'clash', H, H.foe); }
  }
  for (const C of alive){
    let best = null, bd = 1e9; for (const H of host){ const d = D(H, C); if (d < bd){ bd = d; best = H; } }
    const reach = C.ranged || heroesOf(W, C).some(h => h.range > 3) ? WAR.ranged : C.range + 1.5;
    C.foe = best && bd <= reach ? best : null;
    if (C.foe){ const d = dpsOf(W, C, C.foe.fly)*dt*(.85 + .3*W.r()); hurtHost(W, C.foe, d, 'line'); C.harm += d; for (const h of heroesOf(W, C)) h.harm += d*h.dps/Math.max(1, dpsOf(W, C)); if (W.r() < .06) ev(W, 'clash', C, C.foe); }
    else C.morale = Math.min(C.base, C.morale + WAR.steady*dt);
    // healers in the company keep its heroes up
    for (const h of heroesOf(W, C)) if (h.heal){ const lo = heroesOf(W, C).sort((a, b) => a.hp/a.max - b.hp/b.max)[0]; if (lo && lo.hp < lo.max){ const v = Math.min(lo.max - lo.hp, h.heal*dt); lo.hp += v; h.healed += v; } }
  }
  // the captains: in the fight, and their own moves
  for (const c of W.caps) if (c.alive){
    let best = null, bd = 1e9; for (const C of alive){ const d = D(c, C); if (d < bd){ bd = d; best = C; } }
    if (best && bd < 4){ hurtCo(W, best, c.dps*dt, c); if (bd < 3) hurtCap(W, c, dpsOf(W, best)*dt*.25); }
  }
  // the routed and the broken
  for (const C of W.cos) if (C.state !== 'broken' && C.post != null){ const s = coShare(W, C);
    if (C.heroes.some(i => W.heroes[i].job === 'strike' && !W.heroes[i].down)) continue;      // its heroes are at Ashgrave: the post is thin, not broken
    if (s <= 0.001 || (C.morale < WAR.rout && s < .5)){ C.state = 'broken'; W.stats.routs++; say(W, 'rout', {co: C.name}); } }
  for (const H of W.host) if (H.state !== 'gone' && (H.pool <= 0 || H.morale < WAR.rout*.6)){ H.state = H.pool > 0 ? 'flee' : 'gone'; }
}
function hurtHost(W, H, d, by){ if (H.side !== 1) return; d *= 1 - (H.armour || 0); const before = H.pool; H.pool = Math.max(0, H.pool - d); H.morale = Math.max(0, H.morale - (before - H.pool)/Math.max(1, H.max)*WAR.losses*.8); }
function hurtCap(W, c, d){ if (!c.alive) return; c.hp -= d; if (c.hp <= 0){ c.alive = false; say(W, 'captain', {cap: c.name}); for (const H of W.host) if (H.wave === W.caps.indexOf(c)) H.morale *= .7; } }

/* ---------------------------------------------------------------- the engines */
function engines(W){
  for (const E of W.engines){ if (E.hp <= 0) continue; E.swing = Math.max(0, E.swing - WAR.dt); E.t -= WAR.dt; if (E.t > 0) continue;
    const aim = engineAim(W, E); if (!aim) continue; E.t = E.reload; E.swing = 1.2; E.aim = aim.id != null ? aim.id : aim.k;
    if (aim.part){ hitPart(W, aim.part, E.k === 'ballista' ? 520 : 380, 'engine'); ev(W, 'bolt', E, {x: W.ash.x, y: W.ash.y, z: W.ash.z}); }
    else { const dmg = E.k === 'trebuchet' ? 2600 : 1500; hurtHost(W, aim, dmg*W.hostK, 'engine'); if (aim.cap) hurtCap(W, aim, dmg*.6); ev(W, E.k === 'trebuchet' ? 'stone' : 'bolt', E, aim); }
  }
}

/* ---------------------------------------------------------------- Ashgrave */
function ashComes(W){ const A = W.ash; A.state = 'sky'; A.t = 0; A.x = W.F.W/2; A.y = -20; A.z = 40; say(W, 'ashgrave', {}); }
export function partsLeft(A){ return PARTS.filter(P => !A.parts[P.k].broken); }
export const canFly = A => !A.parts.wingL.broken && !A.parts.wingR.broken;
function hitPart(W, k, d, by){
  const A = W.ash; if (A.state === 'away' || A.state === 'slain') return;
  if (A.state === 'unbound'){ A.heart = Math.max(0, A.heart - d); A.harmBy[by] = (A.harmBy[by] || 0) + d; if (A.heart <= 0) ashSlain(W); return; }
  const P = A.parts[k]; if (!P || P.broken) return;
  if (A.guard === k) d *= .75;      // the part broken first last time, now guarded (smarter, the user's word)
  P.hp -= d; P.flash = .3; A.recent = (A.recent || 0) + d; A.harmBy[by] = (A.harmBy[by] || 0) + d;
  if (P.hp <= 0){ P.hp = 0; P.broken = true; W.stats.partsBroken.push(k); say(W, 'break', {part: k});
    if ((k === 'wingL' || k === 'wingR') && A.state === 'sky'){ A.state = 'crash'; A.moveT = 2.5; }
    if (!partsLeft(A).length){ A.state = 'unbinding'; A.moveT = 6; A.heart = A.heartMax; say(W, 'unbound', {}); } }
}
function ashSlain(W){ const A = W.ash; A.state = 'slain'; A.moveT = 0; say(W, 'slain', {}); for (const H of W.host) if (H.state !== 'gone') H.state = 'flee'; W.over = {won: true, t: W.t}; }
/* his blows: on the company at a post, on the strikers near him, on a whole line from the air */
function ashOnPost(W, C, d){ if (!C) return; W.stats.byMove[W.ash.move || 'burn'] = (W.stats.byMove[W.ash.move || 'burn'] || 0) + d*W.ash.k; hurtCo(W, C, d*W.ash.k, null); }
function strikers(W){ return W.heroes.filter(h => h.job === 'strike' && !h.down); }
function ashAct(W){
  const A = W.ash, dt = WAR.dt, r = W.r; A.t += dt; for (const k in A.cd) A.cd[k] -= dt; for (const P of Object.values(A.parts)) P.flash = Math.max(0, P.flash - dt);
  if (A.state === 'away' || A.state === 'slain') return;
  const mind = ashMind(W);
  if (A.state === 'crash' || A.state === 'unbinding'){ A.moveT -= dt; A.z = Math.max(0, A.z - 30*dt); if (A.moveT <= 0){ const was = A.state; A.state = was === 'crash' ? 'land' : 'unbound'; A.t = 0; if (was === 'crash' && !strikers(W).length) stewardCard(W, 'strike'); } return; }
  if (A.state === 'sky'){
    // a pass over the line he chose, burning it end to end; then the landing he chose
    const L = mind.burnLine; if (L != null){ A.move = 'burn'; const y = W.F.lines[L].y(Math.round(A.x)) - 2; A.y += (y - A.y)*Math.min(1, dt*.8); A.x += (A.dir || 1)*24*dt; A.z = 22;
      if (A.x > W.F.W - 8){ A.dir = -1; } if (A.x < 8){ A.dir = 1; }
      for (const C of W.cos) if (C.post != null && C.state !== 'broken' && Math.abs(C.y - A.y) < 6 && Math.abs(C.x - A.x) < 8) ashOnPost(W, C, ASH.burnDps*dt*12);
      if (canFly(A)) for (const h of W.heroes) if (!h.down && h.job === 'line' && h.range > 3 && Math.abs(h.y - A.y) < 20) hitPart(W, r() < .5 ? 'wingL' : 'wingR', h.dps*dt*.8, 'ranged'); }
    if (A.t > ASH.skyT && mind.land){ A.state = 'land'; A.t = 0; A.x = mind.land.x; A.y = mind.land.y - 4; A.z = 0; A.landed++; A.move = 'land'; say(W, 'land', {post: mind.land.id});
      stewardCard(W, 'strike'); }
    return;
  }
  if (A.state === 'land'){
    A.z = 0; const S = strikers(W);
    if (canFly(A) && mind.takeOff){ A.state = 'sky'; A.t = 0; A.flights++; A.dir = r() < .5 ? 1 : -1; A.move = 'rise'; for (const h of S) h.job = 'line'; W.strike = null; say(W, 'rise', {}); return; }
    moveTo(W, A, mind.land ? mind.land.x : A.x, mind.land ? mind.land.y - 4 : A.y, .8*(A.parts.claws.broken ? .6 : 1));
    const near = W.cos.filter(C => C.post != null && C.state !== 'broken' && D(C, A) < 14).sort((a, b) => D(a, A) - D(b, A));
    const want = (m, p) => !A.parts[p].broken && !(A.cd[m] > 0);
    if (want('sweep', 'claws') && (near[0] || S.length)){ A.cd.sweep = ASH.every.sweep; A.move = 'sweep'; A.moveT = 1.2; ashOnPost(W, near[0], ASH.sweep); for (const h of S) if (D(h, A) < 7 && r() < .5) hurtHero(W, h, ASH.sweep*.25*A.k); ev(W, 'sweep', A, near[0] || A); }
    else if (want('grab', 'claws') && S.length){ A.cd.grab = ASH.every.grab; A.move = 'grab'; A.moveT = 1.6; const h = S[Math.floor(r()*S.length)]; hurtHero(W, h, ASH.grab*.6*A.k); h.x += r.range(-10, 10); h.y += 8; ev(W, 'grab', A, h); }
    else if (want('tail', 'tail')){ A.cd.tail = ASH.every.tail; A.move = 'tail'; A.moveT = 1.2;
      for (const E of W.engines) if (E.hp > 0 && D(E, A) < 16){ E.hp = 0; say(W, 'engine', {k: E.k}); }
      for (const C of W.cos) if (C.post != null && C.state !== 'broken' && C.y > A.y + 2 && D(C, A) < 16) ashOnPost(W, C, ASH.tail); for (const h of S) if (h.y > A.y + 1 && D(h, A) < 9) hurtHero(W, h, ASH.tail*.3*A.k); ev(W, 'tail', A, A); }
    else if (want('breath', 'jaw') && mind.breath){ A.cd.breath = ASH.every.breath; A.move = 'breath'; A.moveT = 2.4; const t = mind.breath;
      for (const C of W.cos) if (C.post != null && C.state !== 'broken' && Math.abs(C.y - t.y) < 5 && Math.abs(C.x - t.x) < 22) ashOnPost(W, C, ASH.breath*28); for (const h of S) if (D(h, t) < 10) hurtHero(W, h, ASH.breath*6*A.k); ev(W, 'breath', A, t); }
    else if (want('roar', 'jaw')){ A.cd.roar = ASH.every.roar; A.move = 'roar'; A.moveT = 1.5; for (const C of W.cos) if (C.post != null && D(C, A) < 40) C.morale = Math.max(0, C.morale - ASH.roarK); ev(W, 'roar', A, A); }
    else if (want('gale', 'wingL') && !A.parts.wingR.broken && near[0]){ A.cd.gale = ASH.every.gale; A.move = 'gale'; A.moveT = 1.4; ashOnPost(W, near[0], ASH.gale); ev(W, 'gale', A, near[0]); }
    A.moveT = Math.max(0, A.moveT - dt); if (!A.moveT) A.move = null;
    return;
  }
  if (A.state === 'unbound'){
    // the Old Flame Unbound: faster and fiercer, never still, new moves equal to all he lost
    const U = ASH.unbound, S = strikers(W), near = W.cos.filter(C => C.post != null && C.state !== 'broken').sort((a, b) => D(a, A) - D(b, A));
    if (mind.land) moveTo(W, A, mind.land.x, mind.land.y - 4, 1.2*U.fast);
    const ready = m => !(A.cd[m] > 0);
    if (ready('lava')){ A.cd.lava = ASH.every.lava/U.fast; A.move = 'lava'; A.moveT = 2; const y = A.y + r.range(4, 18); A.lava = (A.lava || []).concat([{y, x0: A.x - 40, x1: A.x + 40, t: 20}]).slice(-4); for (const C of near) if (Math.abs(C.y - y) < 4) ashOnPost(W, C, U.lava*9); ev(W, 'lava', A, {x: A.x, y}); }
    else if (ready('storm')){ A.cd.storm = ASH.every.storm/U.fast; A.move = 'storm'; A.moveT = 2.5; const L = mind.burnLine != null ? mind.burnLine : 0; for (const C of near) if (C.post != null && W.F.lines.flatMap(x => x.posts)[C.post].line === L) ashOnPost(W, C, U.storm*6); ev(W, 'storm', A, {x: A.x, y: W.F.lines[L].posts[1].y}); }
    else if (ready('pillar') && S.length){ A.cd.pillar = ASH.every.pillar/U.fast; A.move = 'pillar'; A.moveT = 2.2; for (const h of S) if (D(h, A) < 10) hurtHero(W, h, U.pillar*.12*A.k); if (near[0]) ashOnPost(W, near[0], U.pillar*.25); ev(W, 'pillar', A, A); }
    else if (ready('call')){ A.cd.call = ASH.every.call; A.move = 'call'; A.moveT = 2; for (const H of W.host) if (H.state !== 'gone'){ if (!H.frenzy){ H.frenzy = 1; H.dpsF *= 1 + U.call; } H.state = 'frenzy'; H.morale = 1; } ev(W, 'call', A, A); }
    else if (ready('sweep') && near[0] && D(near[0], A) < 14){ A.cd.sweep = ASH.every.sweep/U.fast; A.move = 'heartsweep'; A.moveT = 1; ashOnPost(W, near[0], ASH.sweep*.9); for (const h of S) if (D(h, A) < 8 && r() < .6) hurtHero(W, h, ASH.sweep*.3*A.k); }
    for (const P of A.lava || []) P.t -= dt; A.lava = (A.lava || []).filter(P => P.t > 0);
    A.moveT = Math.max(0, A.moveT - dt); if (!A.moveT) A.move = null;
  }
}
/* the strikers at him: each hero sent in strikes the part the plan calls (or the heart), the healers among them heal */
function strike(W){
  const A = W.ash, S = strikers(W); if (!S.length || (A.state !== 'land' && A.state !== 'unbound')) return;
  const call = partCall(W), dt = WAR.dt;
  for (const h of S){ const P = A.state === 'unbound' ? null : call; const tx = A.x + (h.range > 3 ? (h.id % 2 ? -14 : 14) : (h.id % 3 - 1)*5), ty = A.y + (h.range > 3 ? 10 : 5);
    if (moveTo(W, h, tx, ty, 2.4) || D(h, A) < (h.range > 3 ? 18 : 8)){
      if (h.heal){ const lo = S.slice().sort((a, b) => a.hp/a.max - b.hp/b.max)[0]; if (lo.hp < lo.max){ const v = Math.min(lo.max - lo.hp, h.heal*dt); lo.hp += v; h.healed += v; continue; } }
      const d = h.dps*dt; h.harm += d; hitPart(W, P, d, h.range > 3 ? 'ranged' : 'melee');
      if (A.state === 'unbound' && h.range <= 3) hurtHero(W, h, d*ASH.unbound.splash*10);      // his blood alight: blows at the heart splash fire back
    } }
}

/* ---------------------------------------------------------------- cards */
export function answer(W, choice){ const Q = W.ask; if (!Q) return; (W.answers || (W.answers = [])).push({tick: W.tick, k: Q.k, choice: choice || null}); Q.done = choice || Q.steward; applyCard(W, Q, Q.done); W.ask = null; }
function applyCard(W, Q, c){
  if (Q.k === 'council'){ for (const a of c.places || []){ const C = W.cos[a.co]; if (C) C.post = a.post; } placeAll(W); W.phase = 'fight'; }
  else if (Q.k === 'lull'){ for (const a of c.acts || []){ const C = W.cos[a.co]; if (!C) continue; if (a.act === 'fall') fallBack(W, C); if (a.act === 'reserve') sendReserve(W, C); } }
  else if (Q.k === 'strike'){ W.strike = c.part || null; for (const id of c.go || []){ const h = W.heroes[id]; if (h && !h.down) h.job = 'strike'; } }
  say(W, 'card', {card: Q.k, steward: c === Q.steward});
}
/* ---------------------------------------------------------------- posts, falling back, the reserve */
export function postsOf(W){ return W.F.lines.flatMap(L => L.posts); }
function placeAll(W){ const P = postsOf(W); for (const C of W.cos){ if (C.post == null) continue; const p = P[C.post]; C.x = p.x + (C.id % 3 - 1)*2.5; C.y = p.y + (C.id % 2)*1.5; for (const i of C.heroes){ const h = W.heroes[i]; h.x = C.x + (i % 4 - 1.5)*1.1; h.y = C.y + 2; } } }
export function fallBack(W, C){ const P = postsOf(W)[C.post]; if (!P || P.line >= 2) return false; C.post = (P.line + 1)*6 + (P.id % 6); C.state = 'fall'; C.morale = Math.min(C.base, C.morale + .15); W.stats.falls++; say(W, 'fall', {co: C.name, line: P.line + 1}); return true; }
export function sendReserve(W, to){ const P = postsOf(W)[to.post]; if (!P) return false; const R = W.cos.find(C => C.post === P.line*6 + 5 && C.state !== 'broken' && C !== to && !C.heroes.some(i => W.heroes[i].company)); /* (the Company is kept back for Ashgrave) */ if (!R) return false; R.post = to.post; R.state = 'fall'; say(W, 'reserve', {co: R.name, to: to.name}); return true; }

/* ---------------------------------------------------------------- the tick */
export function warStep(W, o){
  if (W.over) return W;
  const dt = WAR.dt; W.ev.length = 0;
  if (W.ask){ const Rp = W.replay;      // a card: answered as it was when the war is replayed, else by you (o.hold: time stands still) or the Steward
    if (Rp && Rp.length && Rp[0].tick === W.tick && Rp[0].k === W.ask.k) answer(W, Rp.shift().choice);
    else { W.ask.wait += dt; if (!(o && o.hold) || W.ask.wait >= WAR.askWait) answer(W, null); else return W; } }
  if (W.phase === 'council') return W;
  W.t += dt; W.tick++;
  if (W.lull > 0){ W.lull -= dt; lullTick(W); if (W.lull <= 0) spawnWave(W, W.wave + 1); }
  else if (W.wave < 0) spawnWave(W, 0);
  else { W.waveT += dt;
    const left = waveLeft(W); if (W.wave < WAVES.length - 1 && (left < W.waveStart*WAR.waveEnd || W.waveT > WAR.waveMax)){ W.lull = WAR.lull; for (const H of W.host) if (H.state !== 'gone' && H.pool < H.max*.4) H.state = 'flee'; say(W, 'lull', {wave: W.wave}); stewardCard(W, 'lull'); } }
  if (W.tick % 8 === 0){ defenderPlan(W); hostPlan(W, false); }
  // the defenders to their posts (and back to them after a fall back)
  const P = postsOf(W);
  for (const C of W.cos) if (C.post != null && C.state !== 'broken'){ const p = P[C.post]; const at = moveTo(W, C, p.x + (C.id % 3 - 1)*2.5, p.y + (C.id % 2)*1.5, C.state === 'fall' ? C.speed*1.3 : C.speed); if (at && C.state === 'fall') C.state = 'hold';
    for (const i of C.heroes){ const h = W.heroes[i]; if (h.job === 'line' && !h.down) moveTo(W, h, C.x + (i % 4 - 1.5)*1.1, C.y + 2, 2.4); } }
  for (const h of W.heroes) if (h.down && h.y < W.F.wall + 4) moveTo(W, h, h.x, W.F.wall + 6, 1.2);      // carried back behind the walls
  // the host walks its way in, then at the post it was given
  for (const H of W.host){ if (H.state === 'gone') continue;
    if (H.state === 'flee'){ moveTo(W, H, H.x, -10, H.speed*1.2); if (H.y < -6) H.state = 'gone'; continue; }
    if (H.foe && D(H, H.foe) <= H.range + 1) continue;
    const way = W.F.ways[H.way]; if (H.wp < way.pts.length){ const [x, y] = way.pts[H.wp]; if (moveTo(W, H, x + (H.id % 5 - 2), y, H.speed) || D(H, {x, y}) < 3) H.wp++; }
    else if (H.tgt != null){ const p = P[H.tgt]; moveTo(W, H, p.x + (H.id % 5 - 2)*1.5, p.y - 2, H.speed); } }
  for (const c of W.caps) if (c.alive){ const H = W.host.find(h => h.wave === W.caps.indexOf(c) && h.state !== 'gone'); if (H) moveTo(W, c, H.x, H.y - 2, 2.2); else if (c.y > -5) moveTo(W, c, c.x, -10, 2); }
  fight(W); engines(W); ashAct(W); strike(W);
  if (W.ash.state === 'land' && !strikers(W).length && W.strike != null){ W.strike = null; }
  endCheck(W);
  if (!W.snap && W.ash.state === 'unbinding') W.snap = warSnap(W);      // the climax kept as it begins (WATCH THE WAR AGAIN)
  return W;
}
function lullTick(W){ const dt = WAR.dt;
  for (const C of W.cos) if (C.state !== 'broken'){ C.morale = Math.min(C.base, C.morale + WAR.steady*2*dt); }
  for (const id in W.works) W.works[id] = Math.min(1, W.works[id] + .004*dt);      // stakes reset, the palisade mended where it can be
  for (const E of W.engines) if (E.hp > 0) E.t = Math.min(E.t, 1); }
function endCheck(W){
  if (W.over) return;
  const P = postsOf(W), manned = W.cos.filter(C => C.post != null && C.state !== 'broken' && strength(W, C) > 0);
  const atWall = W.host.some(H => H.state !== 'gone' && H.state !== 'flee' && H.pool > H.max*.2 && H.y > W.F.wall - 6) && !manned.some(C => P[C.post].line === 2 && P[C.post].k !== 'reserve');
  if (!manned.length || atWall || W.t > WAR.cap){ W.over = {won: false, t: W.t, why: !manned.length ? 'broken' : atWall ? 'wall' : 'time'}; say(W, 'lost', {why: W.over.why}); }
}

/* ---------------------------------------------------------------- words and the view's events */
function say(W, k, o){ W.log.push(Object.assign({t: W.t, k}, o)); if (W.log.length > 400) W.log.shift(); }
function ev(W, k, a, b){ W.ev.push({k, ax: a.x, ay: a.y, bx: b ? b.x : a.x, by: b ? b.y : a.y}); }

/* the climax kept (R10; the user: WATCH THE WAR AGAIN plays only Ashgrave's last phase): the war's state taken as the Old
   Flame begins to unbind, small (the field is laid again from the seed, the words and the moment's events left out, each
   company's foe kept as its id), and stepped from there to his fall with the cards answered as they were */
const SNAP_SKIP = new Set(['F', 'r', 'ev', 'log', 'replay', 'snap']);
export function warSnap(W){ const o = {}; for (const k in W) if (!SNAP_SKIP.has(k)) o[k] = W[k];
  const s = JSON.parse(JSON.stringify(o, (k, v) => k === 'foe' && v && typeof v === 'object' ? {$: W.host.includes(v) ? 'host' : 'cos', id: v.id} : v)); s.rstate = W.r.state(); return s; }
export function warFromSnap(S, land){ const W = JSON.parse(JSON.stringify(S)); W.F = buildWarField(W.seed, land || {}); W.r = rng(W.rs); W.r.setState(S.rstate); delete W.rstate; W.ev = []; W.log = [];
  for (const L of [W.host, W.cos]) for (const u of L) if (u.foe && u.foe.$) u.foe = W[u.foe.$].find(q => q.id === u.foe.id) || null; return W; }
/* the war under way in the save built again from its seed, a slice at a time (412, the outside audit's item 2: the
   whole replay in one frame took 60 to 145 ms at tick 1500): warRebuild begins it, warRebuildStep plays on until the
   save's tick, the war's end or the slice's milliseconds (now() is the caller's clock), the same ticks in the same order
   with the cards answered as they were, so the war it gives is the one-pass replay's to the last number. A step that
   moves no tick REBUILD.still times over ends it where it stands (nothing in the war does that; a guard, not a rule) */
export const REBUILD = {still: 1000};
export function warRebuild(war){ const W = newWar(war.seed, war.inputs, war.mem, {}); W.replay = (war.cards || []).slice(); return {W, to: war.ticks || 0, still: 0, steps: 0, done: false, stuck: false}; }
export function warRebuildStep(R, ms, now){ if (R.done) return true; const t0 = now(), W = R.W;
  while (W.tick < R.to && !W.over){ const k = W.tick; warStep(W); R.steps++;
    if (W.tick === k){ if (++R.still >= REBUILD.still){ R.stuck = true; break; } } else R.still = 0;
    if (now() - t0 >= ms) break; }
  R.done = R.stuck || W.tick >= R.to || !!W.over; return R.done; }
/* run a war to its end with nobody at the cards (the tools, a check): the Steward answers every card */
export function playWar(seed, inputs, mem, land, until){ const W = newWar(seed, inputs, mem, land); let n = 0; while (!W.over && n++ < (until || 40000)) warStep(W); return W; }

/* what the war leaves behind for Ashgrave's memory when it is lost (he comes back answering how he lost) */
export function warMemory(W){ const A = W.ash, M = Object.assign({}, W.mem); M.losses = (M.losses || 0) + (W.over && !W.over.won ? 1 : 0);
  M.first = W.stats.partsBroken[0] || M.first || null; const H = A.harmBy; M.lostTo = Object.keys(H).sort((a, b) => H[b] - H[a])[0] || null; return M; }

/* a force for the tools, the checks and the test hook (__iq.testWar): the Company, squads, allies and the realm's troops */
export function sampleForce(level = 88, o = {}){
  const L = level, cls = ['paladin', 'ranger', 'mage', 'berserker', 'cleric', 'knight'];
  const groups = [{name: 'the Company', kind: 'party', ours: true, guild: 'Godhand', level: L, heroes: ['Brann', 'Wren', 'Odrin', 'Brynja', 'Ysolde', 'Corwin'].slice(0, o.six ? 6 : 4).map((n, i) => ({name: n, cls: cls[i], level: L, ours: true, company: true}))}];
  const sq = o.squads == null ? 6 : o.squads, sc = [['knight', 'ranger', 'mage', 'cleric'], ['paladin', 'rogue', 'warlock', 'bard'], ['berserker', 'ranger', 'mage', 'cleric']];
  if (o.em) groups[0].heroes.push({name: 'Alastair', cls: 'knight', level: Math.min(100, L + 10), ours: true, company: true, emeritus: true, emK: o.em.k});      /* (o.em: sim/emeritus.js emWar(), passed in: war.js stays clear of the items' import loop) */
  for (let s = 0; s < sq; s++) groups.push({name: 'Squad ' + (s + 1), kind: 'party', ours: true, guild: 'Godhand', level: L - 8, heroes: sc[s % 3].map((c, i) => ({name: `S${s}${i}`, cls: c, level: L - 8, ours: true}))});
  for (let a = 0; a < (o.allies == null ? 2 : o.allies); a++) groups.push({name: 'Ally ' + (a + 1), kind: 'party', guild: 'Ally' + a, level: L - 5, heroes: sc[a % 3].map((c, i) => ({name: `A${a}${i}`, cls: c, level: L - 5}))});
  for (let k = 0; k < (o.knights == null ? 4 : o.knights); k++) groups.push({name: 'Knights of house ' + k, kind: 'knights', level: L - 10});
  for (let m = 0; m < (o.militia == null ? 6 : o.militia); m++) groups.push({name: 'Militia ' + m, kind: 'militia', level: L - 20});
  for (let b = 0; b < (o.bowmen == null ? 3 : o.bowmen); b++) groups.push({name: 'Bowmen ' + b, kind: 'bowmen', level: L - 20});
  return {level: L, groups, em: o.em ? o.em.foe : null};
}

