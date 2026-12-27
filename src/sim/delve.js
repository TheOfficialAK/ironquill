/* The unlock ladder played in the dungeon (iq-m5-077; the tables and the plan in sim/ladder.js). Driven from sim/run.js
   through the api it hands over (run.js lApi: the meeting's api and a few more), on the run's own ladder stream (run.lad.lr),
   so a contract whose plan holds nothing plays exactly as before.
     - auras on elites and mythic monsters: what each does every tick (auraTick), and in the blow itself (hitK, thornsBack);
     - floor conditions: the weather a condition lays on the floor (ladderPre), its gold, its curse, its fires, its echoes,
       and the collapsing floor's run for the stair (rushTick);
     - happenings: the shrine, the lost patrol's scout, the ambush, the guarded vault, each staged with the party walking
       there, kneeling, binding, searching, and plain-English dice where a test applies;
     - puzzle twists (twistBegin, twistDone), from sim/puzzles.js through run.js.
   Reads and writes only the run; the guild hears of it in the result (ladderResult, read by sim/guild.js settle). */
import { rng, hashSeed } from './rng.js';
import { lineClear } from './path.js';
import { LAD, AURAS, MODS, EVENTS, TWISTS, LADDER_HOOKS } from './ladder.js';
import { witOf } from './bossmech.js';
import { hasTrait } from './people.js';
import { hookNote } from './talknote.js';
import { hazardTick } from './towerhaz.js';      // the Unending's band hazards (R10 U4)      // the moment told to the talk hook (TK3, iq-m5-307; talk only)

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/* a hero on a bridge or at a chasm's lip is never the mark of the ladder's flames, rock or pull (the crossing is its own business, sim/puzzles.js) */
const onSpan = (run, x, y) => { const d = run.d, i = Math.floor(y)*d.W + Math.floor(x); return !!((d.bridge && d.bridge[i]) || (d.chasm && d.chasm[i])); };
const offSpan = (run, hs) => hs.filter(h => !onSpan(run, h.x, h.y));
const SYL1 = ['Vor', 'Skar', 'Mal', 'Uth', 'Grav', 'Ery', 'Xan', 'Kol', 'Bael', 'Thra', 'Ish', 'Nol'], SYL2 = ['goth', 'nax', 'ira', 'unn', 'ek', 'oz', 'athra', 'mir', 'uul', 'esh', 'ond'];
export const hasMod = (L, k) => !!L && (L.mods ? L.mods.includes(k) : L.mod === k);
export function ladderInit(run, opts){
  if (!opts.ladder || opts.raid || opts.scene) return;
  const P = opts.ladder;
  run.lad = {plan: P, lr: rng(hashSeed(run.seed >>> 0, 'ladder')), dmgK: 1, healK: 1, goldK: 1, sight: 1, mod: null, rush: null, ev: null, fireT: 6,
    met: {mods: [], event: null, auras: new Set(), mythic: 0, twist: null, shrine: null, scout: false, vault: false, ambush: null, mythicSlain: 0}, risen: new Set()};
  run.baseWeather = run.weather;
}
/* before a floor is laid out: its condition (the weather it lays down is read by the floor's puzzles and the view) */
export function ladderPre(run, idx, wxMods){
  const L = run.lad; if (!L) return; const raw = L.plan.mods[idx] || null, keys = (Array.isArray(raw) ? raw : raw ? [raw] : []).filter(k => MODS[k]), key = keys[0] || null;      /* (a climb's floor stacks its band's conditions, up to three: sim/climb.js) */
  L.mod = key; L.mods = keys; const all = f => keys.reduce((a, k) => a*(f(MODS[k]) || 1), 1), M = keys.map(k => MODS[k]).find(q => q.set) || null;
  L.goldK = all(q => q.gold); L.healK = all(q => q.heal); L.sight = all(q => q.sight); L.rush = null; L.fireT = 6; L.dmgK = 1; L.shrineHeal = 0;
  run.weather = M ? Object.assign({}, M.set) : run.baseWeather; run.wx = wxMods(run.weather);
  if (L.sight < 1) run.wx = Object.assign({}, run.wx, {sight: run.wx.sight*L.sight});
  for (const k of keys) if (!L.met.mods.includes(k)) L.met.mods.push(k);
}
/* once the floor's foes stand: the mythic monster, the happening's place, the condition's line */
export function ladderFloor(run, A){
  const L = run.lad; if (!L) return; const d = run.d, P = L.plan, idx = run.floorIdx;
  if (P.ambush && P.ambush.floor === idx && LADDER_HOOKS.ambush) LADDER_HOOKS.ambush(run, A, idx);      // a rival party lying in wait (sim/ladder.js LADDER_HOOKS, iq-m5-116)
  for (const k of L.mods || (L.mod ? [L.mod] : [])){ A.log(MODS[k].see + ` (${MODS[k].name} floor)`, 'warn'); hookNote(run, 'mod:' + k); }
  // the mythic: an elite of this floor (else a monster in a room) made into one
  if (P.mythic && P.mythic.floor === idx){ const pool = run.foes.filter(f => f.alive && f.m && !f.minion && f.rank === 'elite'), pool2 = pool.length ? pool : run.foes.filter(f => f.alive && f.m && !f.minion && f.rank === 'normal' && f.room >= 0 && f.room !== d.exit);
    if (pool2.length) makeMythic(run, L.lr.pick(pool2), P.mythic.aura, A); }
  if (P.odd === 'lost') A.log('This is not the floor the stair promised. It has opened on another country of the tower.', 'warn');      // (a surprise floor, sim/towerodd.js, iq-m5-450)
  if (P.hunted && P.hunted.floor === idx) hunter(run, A);      // Heat: Hunted (sim/heat.js)
  // the happening on its floor
  L.ev = null;
  if (P.event && P.event.floor === idx){ const rm = eventRoom(run, P.event.kind); if (rm) placeEvent(run, P.event.kind, rm, A); }
}
const roomCells = (d, rm) => { const out = []; for (let i = 0; i < d.W*d.H; i++) if (d.roomOf[i] === rm.id && d.tiles[i] !== 1) out.push(i); return out; };
function eventRoom(run, kind){
  const d = run.d, L = run.lad, [sx, sy] = d.start;
  const ok = d.rooms.filter(rm => rm.type !== 'entrance' && rm.type !== 'boss' && rm.id !== d.exit && rm.id !== d.vault && rm.w >= 4 && rm.h >= 4 && Math.hypot(rm.cx - sx, rm.cy - sy) > 6);
  if (!ok.length) return null;
  const far = ok.slice().sort((a, b) => Math.hypot(b.cx - sx, b.cy - sy) - Math.hypot(a.cx - sx, a.cy - sy));
  return kind === 'vault' ? far[0] : far[Math.min(far.length - 1, L.lr.int(0, Math.min(2, far.length - 1)))];
}
/* Heat's Hunted: an elite wakes in a far room and stalks the party from room to room until it is put down */
function hunter(run, A){
  const d = run.d, rm = eventRoom(run, 'vault'); if (!rm) return; const at = freeAt(run, A, Math.floor(rm.cx) + .5, Math.floor(rm.cy) + .5); if (!at) return;
  const f = A.spawnElite(at[0], at[1], rm.id); f.aware = true; f.hunter = true;
  const ok = Object.keys(AURAS).filter(k => AURAS[k].grade <= run.grade); if (ok.length && !f.aura) giveAura(run, f, run.lad.lr.pick(ok), A);
  f.name = 'Stalking ' + f.name.charAt(0).toLowerCase() + f.name.slice(1); run.lad.met.hunted = true;
  A.log('Something on this floor has caught the party\'s scent, and it is coming. (Hunted)', 'warn');
}
function freeAt(run, A, x, y){ for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [0, 2], [-2, 0], [0, -2]]) if (A.free(x + dx, y + dy)) return [x + dx, y + dy]; return null; }
function placeEvent(run, kind, rm, A){
  const L = run.lad, at = freeAt(run, A, Math.floor(rm.cx) + .5, Math.floor(rm.cy) + .5); if (!at) return;
  const ev = L.ev = {kind, room: rm.id, x: at[0], y: at[1], state: 'wait', t: 0, seed: (run.seed >>> 0) % 997};
  if (kind === 'scout'){      // the scout hides in the room's corner, monsters between: three of the floor's own, asleep
    const c = freeAt(run, A, rm.x + 1.5, rm.y + 1.5) || at; ev.x = c[0]; ev.y = c[1]; ev.down = true; ev.face = 1;
    for (let i = 0; i < 3; i++){ const a = i*2.1 + .4, p = freeAt(run, A, Math.floor(rm.cx + Math.cos(a)*1.5) + .5, Math.floor(rm.cy + Math.sin(a)*1.5) + .5); if (p){ const f = A.spawnFront(p[0], p[1], rm.id); f.aware = false; f.scoutGuard = true; } } }
  if (kind === 'vault'){      // the strongbox at the room's heart, its guardian asleep before it
    const gpos = freeAt(run, A, at[0] + 1, at[1] + 1) || at, f = A.spawnElite(gpos[0], gpos[1], rm.id); f.aware = false; f.vaultGuard = true;
    if (run.grade >= 7) makeMythic(run, f, L.plan.auras[0] || 'fire', A); else giveAura(run, f, L.plan.auras[0] || L.lr.pick(Object.keys(AURAS).filter(k => AURAS[k].grade <= run.grade)), A);
    ev.guard = f.id; }
  if (kind === 'shrine'){ ev.solid = true; }
}
/* an elite takes an aura (sim/run.js spawnMonster, on the ladder's stream; its affix's worth goes to the aura, so it costs
   the slot what it did) */
export function eliteAura(run, f, A){
  const L = run.lad; if (!L || !L.plan.auras.length || run.raid || run.scene) return;
  if (L.plan.heatAuras && L.plan.heatAuras.length){ giveAura(run, f, L.lr.pick(L.plan.heatAuras), A); f.affixes = []; f.name = `${AURAS[f.aura].name} ${f.baseName.charAt(0).toLowerCase() + f.baseName.slice(1)}`; return; }      // Heat: every elite carries the Heat's aura (sim/heat.js)
  if (L.lr() >= LAD.elite[Math.min(10, witOf(run))] && !(L.plan.deep && L.lr() < .3)) return;
  giveAura(run, f, L.lr.pick(L.plan.auras), A);
  f.affixes = []; f.name = `${AURAS[f.aura].name} ${f.baseName.charAt(0).toLowerCase() + f.baseName.slice(1)}`;
}
function giveAura(run, f, key, A){ if (!AURAS[key]) return; f.aura = key; f.auraT = 1 + (f.id % 5)*.4; run.lad.met.auras.add(key); if (!f.name.includes(AURAS[key].name)) f.name = `${AURAS[key].name} ${(f.baseName || f.name).charAt(0).toLowerCase() + (f.baseName || f.name).slice(1)}`; }
function makeMythic(run, f, aura, A){
  const L = run.lad, given = L.lr.pick(SYL1) + L.lr.pick(SYL2);
  f.mythic = true; f.elite = true; f.rank = f.rank === 'champion' ? 'champion' : 'elite'; f.affixes = [];
  f.hp = f.maxHp = Math.round(f.maxHp*(f.rank === 'elite' ? 1.55 : 2.4)); f.scale *= 1.12; f.big = 1.4;
  giveAura(run, f, aura, A); f.name = `${given}, a mythic ${(f.baseName || f.name).toLowerCase()}`; L.met.mythic++;
  A.log(`Something of legend walks this floor: ${f.name}, ${AURAS[aura].name.toLowerCase()}.`, 'warn'); hookNote(run, 'aura:' + aura);
}
/* what an aura does each tick (every half second, on its own clock) */
export function auraTick(run, heroes, A){
  const DT = A.DT;
  for (const f of run.foes){ if (!f.alive || !f.aura || !f.aware) continue; const Au = AURAS[f.aura];
    if (Au.fx === 'burn' || Au.fx === 'drain'){ f.auraAcc = (f.auraAcc || 0) + DT; if (f.auraAcc < .5) continue; f.auraAcc = 0;
      for (const h of heroes) if (dist(f, h) < Au.r){ const n = h.maxHp*Au.pct*.5*(f.mythic ? 1.3 : 1); A.hurt(h, n);
        if (Au.fx === 'drain' && f.hp < f.maxHp){ f.hp = Math.min(f.maxHp, f.hp + Math.round(n*1.5)); } }
      continue; }
    if (Au.fx === 'chill'){ for (const h of heroes) if (dist(f, h) < Au.r) h.chill = Math.max(h.chill || 0, .6); continue; }
    if (Au.fx === 'rot'){ for (const h of heroes) if (dist(f, h) < Au.r) h.rotAura = run.t + .6; continue; }
    if (Au.fx === 'chain' || Au.fx === 'mend' || Au.fx === 'pull'){ f.auraT = (f.auraT == null ? Au.cd*.5 : f.auraT) - DT; if (f.auraT > 0) continue; f.auraT = Au.cd*(f.mythic ? .8 : 1);
      if (Au.fx === 'chain'){ const hit = []; let cur = f; for (let i = 0; i < Au.n; i++){ const nx = heroes.filter(h => !hit.includes(h) && dist(cur, h) < (i ? 3.5 : Au.r)).sort((a, b) => dist(cur, a) - dist(cur, b))[0]; if (!nx) break; hit.push(nx); cur = nx; }
        if (!hit.length){ f.auraT = 1; continue; }
        let px = f.x, py = f.y; for (const h of hit){ run.events.push({type: 'chain', x: px, y: py, tx: h.x, ty: h.y}); A.hurt(h, h.maxHp*Au.pct*(f.mythic ? 1.25 : 1)); px = h.x; py = h.y; }
        if (!f.chainSaid){ f.chainSaid = true; A.log(`Lightning leaps off ${f.name} from hero to hero. Spread out!`, 'warn'); } }
      else if (Au.fx === 'mend'){ const kin = run.foes.filter(q => q.alive && q !== f && q.team === 1 && !q.kit && q.kind !== 'cage' && dist(q, f) < Au.r && q.hp < q.maxHp);
        for (const q of kin){ const n = Math.round(q.maxHp*Au.pct); q.hp = Math.min(q.maxHp, q.hp + n); run.events.push({type: 'heal', x: q.x, y: q.y, n, id: q.id}); }
        if (kin.length) run.events.push({type: 'auramend', x: f.x, y: f.y}); }
      else {      // (a pull lands only where the hero could walk about as directly, iq-m5-150: it once dragged the mage through a wall's corner, the policing's straggle check)
        const far = offSpan(run, heroes).filter(h => dist(f, h) < Au.r && dist(f, h) > 2.2).sort((a, b) => dist(f, b) - dist(f, a))[0];
        if (far){ const dx = f.x - far.x, dy = f.y - far.y, l = Math.hypot(dx, dy) || 1, s = Math.min(2, l - 1.2), nx = far.x + dx/l*s, ny = far.y + dy/l*s;
          if (A.free(nx, ny) && !onSpan(run, nx, ny) && lineClear(run.d, far.x, far.y, nx, ny, run.gateOpen) && A.walk(far, nx, ny)){ run.events.push({type: 'pull', x: far.x, y: far.y, tx: nx, ty: ny}); run.events.push({type: 'dash', id: far.id, sk: 'drag', x0: far.x, y0: far.y, x1: nx, y1: ny, dur: Math.max(.25, Math.hypot(nx - far.x, ny - far.y)/3)});      /* (never dragged through a wall; the drag's time at a pull's pace, 14 Nov) */ far.x = nx; far.y = ny; far.path = null; A.log(`${f.name} drags ${far.name} across the floor to its side.`, 'warn'); } } } } }
}
/* a blow's worth, by the ladder: a shrine's blessing or chill on the party's blows, false-hallowed light round monsters */
export function hitK(run, src, tgt){
  const L = run.lad; if (!L) return 1; let k = 1;
  if (src && src.team === 0) k *= L.dmgK;
  if (tgt.team === 1 && !tgt.kit) for (const q of run.foes) if (q.aura === 'hallow' && q.alive && q.aware && dist(q, tgt) < AURAS.hallow.r){ k *= 1 - AURAS.hallow.k; break; }
  return k;
}
/* a thorn-backed monster cuts back whoever strikes it up close */
export function thornsBack(run, src, tgt, dmg, A){ if (tgt.aura === 'thorns' && src && src.team === 0 && dmg > 0 && dist(src, tgt) < 2.2) A.hurt(src, dmg*AURAS.thorns.k); }
/* healing as the floor allows it: a cursed floor's fifth less, half in a rot fog. Healing lands all over sim/run.js, so the
   ladder takes back its share at the end of the tick from what each hero gained (ladderHeal) */
export function ladderMark(run){ if (!run.lad) return; for (const h of run.heroes) h.hp0 = h.hp; }
export function ladderHeal(run){
  const L = run.lad; if (!L) return;
  for (const h of run.heroes){ if (h.hp0 == null || h.downed || h.hp <= h.hp0) continue; const k = L.healK*((h.rotAura || 0) > run.t ? AURAS.rot.k : 1);
    if (k < 1) h.hp = Math.max(h.hp0, Math.round(h.hp - (h.hp - h.hp0)*(1 - k))); }
}
/* a monster falls: an echoing floor's dead rise once as shades; a mythic's spoils; the scout's room cleared; the vault's guardian */
export function ladderDown(run, f, A){
  const L = run.lad; if (!L) return;
  if (f.mythic){ L.met.mythicSlain++; A.log(`${f.name} falls. A legend ends here.`, 'gold'); const top = run.grade >= 8 && L.lr() < .33 ? 'anc' : 'leg'; A.loot(top, f.x, f.y); A.gem(f); }
  if (f.vaultGuard && L.ev && L.ev.kind === 'vault'){ L.ev.state = 'open'; L.met.vault = true; A.log('The vault\'s guardian is down. Its hoard lies open.', 'gold');
    A.gold(Math.round(360*A.gs*L.goldK), L.ev.x, L.ev.y); A.loot(run.grade >= 6 ? 'leg' : 'epi', L.ev.x, L.ev.y); run.events.push({type: 'vaultopen', x: L.ev.x, y: L.ev.y}); }
  if (hasMod(L, 'echoing') && !f.minion && !f.kit && !f.shade && !L.risen.has(f.id) && f.m && L.lr() < MODS.echoing.rise){
    L.risen.add(f.id); const q = A.spawnFront(f.x, f.y, f.room, f.m); q.hp = q.maxHp = Math.round(q.maxHp*.4); q.minion = true; q.shade = true; q.aware = true; q.name = 'Shade of ' + f.name.charAt(0).toLowerCase() + f.name.slice(1);
    q.tint = '#9ab0d8'; run.events.push({type: 'rise', x: q.x, y: q.y}); if (!L.echoSaid){ L.echoSaid = true; A.log('The echo of its death comes back, and the dead thing stands up again as a shade.', 'warn'); } }
}
/* a floor's guardian (a lieutenant) falls: a collapsing floor starts to come down, and the party runs for the stair */
export function ladderLtDown(run, f, A){
  const L = run.lad; if (!L || !hasMod(L, 'collapsing') || L.rush || !run.d.stairs) return;
  const R = MODS.collapsing.rush; L.rush = {t: R.t, next: 1.5}; run.descending = true; run.goal = null; for (const h of run.heroes) h.path = null;
  A.log('With a groan the roof begins to give. Run for the stair!', 'bad'); const h = A.lead(); if (h) A.bubble(h, A.br.pick(['Leave it! Run!', 'Go, go, go!', 'The roof! Move!']), 2.4);
}
function rushTick(run, heroes, A){
  const L = run.lad, R = MODS.collapsing.rush, U = L.rush; U.t -= A.DT; U.next -= A.DT;
  if (U.next <= 0 && offSpan(run, heroes).length){ U.next = R.every; const h = L.lr.pick(offSpan(run, heroes)); A.zone({kind: 'rockfall', shape: 'circle', x: h.x + L.lr.range(-.6, .6), y: h.y + L.lr.range(-.6, .6), r: .95, t: 1.1, pct: R.pct});
    run.events.push({type: 'dust', x: h.x, y: h.y}); }
  if (U.t <= 0){ L.rush = null; for (const h of heroes) A.hurtPct(h, R.late); A.log('The roof comes down on the stragglers. Bruised and choking, they get clear.', 'bad'); }
}
/* each tick (from sim/run.js step, after the heroes have acted): the auras, the burning floor's flames, the collapse, and
   the happening when the party comes to it */
export function ladderTick(run, heroes, fighting, A){
  const L = run.lad; if (!L) return;
  auraTick(run, heroes, A);
  if (L.plan && L.plan.hz) hazardTick(run, heroes, fighting, A);
  if (hasMod(L, 'burning') && fighting && offSpan(run, heroes).length){ L.fireT -= A.DT; if (L.fireT <= 0){ const F = MODS.burning.fire; L.fireT = F.cd; const h = L.lr.pick(offSpan(run, heroes));
    A.zone({kind: 'floorfire', shape: 'circle', x: h.x, y: h.y, r: F.r, t: 1.4, pct: F.pct}); } }
  if (L.rush) rushTick(run, heroes, A);
  if (L.plan.odd === 'ambush' && !L.oddDone && !fighting && !run.busy && !run.descending && run.stats.rooms >= 4){ L.oddDone = true; ambush(run, heroes, A, true); return; }      // (the tower's own, once the party is well in)
  const ev = L.ev; if (!ev || ev.state === 'done' || ev.state === 'open' || fighting || run.busy || run.descending && ev.kind !== 'vault') return;
  const d = run.d, seen = run.roomSeen[ev.room], near = heroes.some(h => dist(h, ev) < 5), quiet = !run.foes.some(f => f.alive && f.team === 1 && f.kind !== 'cage' && (f.room === ev.room || dist(f, ev) < 7));      // (never kneel with monsters about)
  if (seen && ev.state === 'wait' && !ev.hooked){ ev.hooked = true; hookNote(run, 'happen:' + ev.kind); }      // (told to the talk hook once it is seen; ev.hooked is the view's word only)
  if (ev.kind === 'shrine' && seen && near && quiet && ev.state === 'wait'){ run.busy = {kind: 'ladder', ph: 'gather', t: 0}; A.log('A little shrine stands here, candles long dead. Someone kneels to it.', 'warn'); return; }
  if (ev.kind === 'scout' && seen && ev.state === 'wait'){ const guards = run.foes.filter(f => f.alive && f.scoutGuard); if (guards.length){ if (!ev.heard){ ev.heard = true; A.log('A voice calls out weakly from the dark: "Here! Over here!" Monsters stand between.', 'warn'); for (const f of guards) f.aware = true; } return; }
    if (quiet) run.busy = {kind: 'ladder', ph: 'gather', t: 0}; return; }
  if (ev.kind === 'ambush' && seen && ev.state === 'wait' && heroes.some(h => d.roomOf[Math.floor(h.y)*d.W + Math.floor(h.x)] === ev.room)){ ambush(run, heroes, A); return; }
  if (ev.kind === 'vault' && seen && ev.state === 'wait' && near){ ev.state = 'woke'; const f = run.foes.find(q => q.id === ev.guard); if (f){ f.aware = true; A.log(`A sealed vault, and before it ${f.name} stirs awake.`, 'warn'); } }
}
/* (odd: a surprise floor of the Unending, iq-m5-450: a larger pack, and no roll: the sharpest eye in the party hears them, or
   nobody does, by acumen, a keen eye in the gear, a scout's calling) */
const EYE = {base: 11, scout: 3, vigilant: 2};
export const eyeOf = h => ((h.st && h.st.spot) || 0) + (h.acumen || .5)*10 + (h.cls === 'ranger' || h.cls === 'rogue' ? EYE.scout : 0) + (hasTrait(h, 'vigilant') ? EYE.vigilant : 0);
function ambush(run, heroes, A, odd){
  const L = run.lad; if (!odd) L.ev.state = 'done'; L.met.ambush = 'met';
  if (heroes.some(h => h.pwK && h.pwK.lampLight)){ A.log && A.log('The Lamp of the Ninth Level shows the ambush before it is sprung: they melt back into the dark.'); return; }      // never ambushed (the epic's keepsake, R8 G24)
  const tb = A.trail(7), back = tb ? [tb.x, tb.y] : [heroes[0].x, heroes[0].y], spot0 = heroes.slice().sort((a, b) => ((b.st && b.st.spot) || 0) + (b.acumen || .65)*6 - ((a.st && a.st.spot) || 0) - (a.acumen || .65)*6)[0]; let spot = spot0;
  if (odd) spot = heroes.slice().sort((a, b) => eyeOf(b) - eyeOf(a) || a.id - b.id)[0];
  const n = odd ? 4 + Math.round(heroes.length/3) : run.grade >= 6 ? 4 : 3, foes = [];
  for (let i = 0; i < n; i++){ const p = freeAt(run, A, Math.floor(back[0] + (i % 2 ? .8 : -.8)) + .5, Math.floor(back[1] + (i > 1 ? .8 : -.8)) + .5); if (!p) continue; const f = A.spawnFront(p[0], p[1], -1); f.aware = true; f.ambusher = true; foes.push(f); run.events.push({type: 'rise', x: f.x, y: f.y}); }
  const ok = odd ? eyeOf(spot) >= EYE.base + run.grade - 8 : A.check(spot, 10 + run.grade, Math.round(((spot.st && spot.st.spot) || 0)), ['SPOTTED IT', 'AMBUSH!']);
  if (ok){ L.met.ambush = 'spotted'; A.log(`${spot.name} hears them a heartbeat early: monsters closing in from behind! The party turns and strikes first.`, 'gold'); for (const f of foes){ A.hurtFoe(f, f.maxHp*.18); f.cd = 2.2; } }
  else { L.met.ambush = 'missed'; A.log('Ambush! Monsters burst out of the dark behind the party and strike before anyone turns.', 'bad');
    const backs = heroes.filter(h => !A.isTank(h)), ar = rng(hashSeed(run.seed, 'ambushed', run.floorIdx)); for (const f of foes){ const L0 = backs.length ? backs : heroes, h = odd ? L0.slice().sort((a, b) => dist(a, f) - dist(b, f) || a.id - b.id)[0] : ar.pick(L0); A.hurtPct(h, .045); } }      // (who is caught: a stream of its own, never the talk's, iq-m5-202: talk drawn more or less never changes who is hurt)
}
/* the happening's staging while the party sees to it (run.busy.kind 'ladder'): walk there, kneel or bind, the dice, after */
export function ladderBusy(run, heroes, A){
  const L = run.lad, ev = L && L.ev, b = run.busy; if (!ev){ run.busy = null; return; } b.t += A.DT;
  const hold = list => list.forEach((h, i) => { const a = 1.9 + i*.95; A.move(h, ev.x + Math.cos(a)*2.2, ev.y + Math.sin(a)*2.2, .4, .8); });
  if (ev.kind === 'shrine'){
    const pick = () => heroes.slice().sort((a, c) => devout(c) - devout(a))[0];
    if (b.ph === 'gather'){ b.who = (pick() || heroes[0]).id; b.ph = 'walk'; b.t = 0; }
    const h = heroes.find(q => q.id === b.who); if (!h){ run.busy = null; return; }
    if (b.ph === 'walk'){ hold(heroes.filter(q => q !== h)); if (A.move(h, ev.x, ev.y + .9, .4, .9) || b.t > 7){ b.ph = 'work'; b.t = 0; h.anim.work = 'kneel'; A.bubble(h, A.br.pick(['Whoever you were, watch over us.', 'A prayer, then.', 'Bless the road down.']), 2.6); } return; }
    if (b.ph === 'work'){ hold(heroes.filter(q => q !== h)); h.anim.work = 'kneel'; if (b.t < 3) return; h.anim.work = 0;
      const ok = A.check(h, 9 + run.grade, devout(h) >= 3 ? 3 : 0, ['BLESSED', 'IT TURNS COLD']); L.met.shrine = ok ? 'blessed' : 'cold';
      if (ok){ L.dmgK = 1.12; for (const q of heroes){ const n = Math.round(q.maxHp*.2); q.hp = Math.min(q.maxHp, q.hp + n); run.events.push({type: 'heal', x: q.x, y: q.y, n, id: q.id}); } A.log(`The candles catch by themselves. The shrine answers ${h.name}: the party is mended a little and fights harder on this floor.`, 'gold'); }
      else { L.dmgK = .92; A.log(`The shrine stays dark, and a chill settles on the party: their blows land weaker on this floor.`, 'bad'); }
      run.events.push({type: 'shrine', x: ev.x, y: ev.y, ok}); ev.state = 'done'; ev.ok = ok; b.ph = 'after'; b.t = 0; return; }
    if (b.ph === 'after' && b.t > 1.2){ run.busy = null; } return; }
  if (ev.kind === 'scout'){
    if (b.ph === 'gather'){ const healer = heroes.find(q => A.isHealer(q)) || heroes[0]; b.who = healer.id; b.ph = 'walk'; b.t = 0; }
    const h = heroes.find(q => q.id === b.who); if (!h){ run.busy = null; return; }
    if (b.ph === 'walk'){ hold(heroes.filter(q => q !== h)); if (A.move(h, ev.x + .8, ev.y + .3, .4, .9) || b.t > 7){ b.ph = 'work'; b.t = 0; h.anim.work = 'bandage'; } return; }
    if (b.ph === 'work'){ h.anim.work = 'bandage'; if (b.t < 2.6) return; h.anim.work = 0; ev.down = false; ev.state = 'done'; L.met.scout = true;
      ev.say = 'The others went down the east stair. Only me left. Thank you.';
      for (const tp of run.d.traps || []) tp.seen = true; A.gold(Math.round(220*A.gs), ev.x, ev.y);
      A.log(`${h.name} binds the scout's wounds. The last of a lost patrol, they mark every trap on this floor for the party, and press the patrol's purse on them for the town.`, 'gold');
      run.events.push({type: 'scout', x: ev.x, y: ev.y}); b.ph = 'after'; b.t = 0; return; }
    if (b.ph === 'after' && b.t > 1.5){ ev.leaving = run.t; run.busy = null; } return; }
  run.busy = null;
}
const devout = h => (['cleric', 'paladin'].includes(h.cls) ? 3 : 0) + ((h.traits || []).includes('pious') ? 2 : 0) + ((h.st && h.st.save) || 0)*.3;
/* puzzle twists: a guardian wakes, the stone is unstable, an echo answers (sim/puzzles.js puzzleBegin, solved, failed) */
export function twistOf(run, p){ const L = run.lad; if (!L || !L.plan.twist || L.plan.twist.floor !== run.floorIdx || p.kind === 'bridge') return null;
   if (L.twisted && L.twisted !== p.id) return null; return L.plan.twist.kind; }
export function twistBegin(run, p, A){
  const k = twistOf(run, p); if (!k) return; const L = run.lad; if (L.twisted === p.id) return; L.twisted = p.id; L.met.twist = k; p.twist = k;
  hookNote(run, 'twist:' + k);
  if (k === 'unstable'){ p.dc = (p.dc || 0) + TWISTS.unstable.dc; A.log('The stonework here groans at the lightest touch. Careful now.', 'warn'); }
  if (k === 'guarded'){ const at = freeAt(run, A, p.at[0] + .5, p.at[1] + .5); if (at){ const f = A.spawnElite(at[0], at[1], -1); f.aware = true; const au = L.plan.auras[0]; if (au) giveAura(run, f, au, A); run.events.push({type: 'rise', x: f.x, y: f.y}); A.log(`As they touch it, a guardian stirs beside it: ${f.name}!`, 'warn'); } }
  if (k === 'echo') A.log('Every sound they make here comes back changed, as if the puzzle were listening.', 'warn');
}
export function twistDone(run, p, ok, h, A){
  if (!p.twist) return; const L = run.lad;
  if (p.twist === 'unstable'){ if (ok){ A.gold(Math.round(90*A.gs), p.at[0], p.at[1]); A.log('A loosened stone falls away and coins spill out from behind it.', 'gold'); }
    else { for (const q of A.standing()) if (dist(q, h) < 3) A.zone({kind: 'rockfall', shape: 'circle', x: q.x, y: q.y, r: .9, t: .9, pct: .05}); A.log('The ceiling shudders and rock comes down round them!', 'bad'); } }
  if (p.twist === 'echo' && ok){ A.gem({x: p.at[0], y: p.at[1]}); A.log('The echo answers with a chime: a gem rolls out of a crack in the old work.', 'gold'); }
}
/* what the guild hears of it (sim/guild.js settle reads result.ladder) */
export function ladderResult(run){
  const L = run.lad; if (!L) return undefined; const M = L.met;
  return {mods: M.mods.slice(), event: L.plan.event ? L.plan.event.kind : null, eventMet: !!(M.shrine || M.scout || M.ambush || M.vault), metAuras: [...M.auras], twist: M.twist, mythicMet: M.mythic, mythicSlain: M.mythicSlain,
    shrine: M.shrine, scout: M.scout, ambush: M.ambush, vault: M.vault, deep: !!L.plan.deep};
}
