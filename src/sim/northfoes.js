/* The north's seven families in a fight (M6.8; docs/designs/north-design.html, "Seven new families of the north"). Each
   family's trick (sim/monsters.js FAMILIES[].trait, costed by its x so a monster still costs what its slot did), played
   from sim/run.js through the small api it hands in (as sim/epicfoes.js is), so nothing here reaches into the run:
     glance  the Shardborn: a spell or an arrow glances off their facets (a third of it) unless it lands square (about
             one in three); a heavy blow (a knight's, a berserker's or a paladin's) breaks them a fifth harder;
     gust    the Stormwings: a gust throws the nearest hero who stands apart a pace or two (onto ground they could walk,
             never off an edge) and staggers them a breath;
     plate   the weald beetles: a fresh one's plates turn blows (two in five of each) until a share of its health is lost;
     turn    the Moonborn: hurt past half, one changes: faster, harder, and mends a little, once;
     chill   the Gaunt: whoever they strike is chilled (slower hands and feet, run.js chill), a paladin's aura keeps it off;
     tide    the Finfolk: the longer the fight, the higher their tide (a little more harm a while, capped);
     dazzle  the Aurora Host: a flash turns a hero round a moment: they strike the friend beside them, lightly, then stand
             dazed a breath.
   Plain words in the chronicle. Every draw from the run's own monster stream (run.mr), so a contract without these
   families draws nothing here and replays as it always did. */
import { passable, los } from './path.js';

export const NORTH_TRAITS = new Set(['glance', 'gust', 'plate', 'turn', 'chill', 'tide', 'dazzle']);
export const NF = {
  glance: {k: .66, sq: .34, heavy: 1.2, heavyCls: ['knight', 'berserker', 'paladin']},
  gust: {cd: 9, r: 4.5, push: 1.8, stun: .6, pct: .04, apart: 2.2},
  plate: {k: .6, until: .8},
  turn: {at: .5, spd: 1.25, dmg: 1.18, mend: .1},
  chill: 1.3,
  tide: {per: .015, every: 4, max: .24},
  dazzle: {cd: 12, r: 6, pct: .035, daze: 1.1}
};
const HEAVY = new Set(NF.glance.heavyCls);
/* a shot landing square (about one in three), by the blow's own moment: no die drawn, so no stream moves */
const square = (a, b) => { let h = Math.imul((a | 0) + 77, 374761393) ^ Math.imul((b | 0) + 5, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const famOf = f => f && f.k && f.k.trait;
/* the hero standing furthest from the others (as a gust picks one off) */
const loneOf = (heroes, A) => heroes.slice().sort((a, b) => heroes.reduce((q, o) => q + A.dist(o, b), 0) - heroes.reduce((q, o) => q + A.dist(o, a), 0) || a.id - b.id)[0];
function pushTo(run, A, x, y, dx, dy, len){ let bx = x, by = y;
  for (let s = .25; s <= len + 1e-6; s += .25){ const nx = x + dx*s, ny = y + dy*s; if (!passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) || A.solidAt(run, nx, ny) || (run.d.chasm && run.d.chasm[Math.floor(ny)*run.d.W + Math.floor(nx)])) break; bx = nx; by = ny; }
  return [bx, by]; }
/* the family's trick; true when it spent its tick on it */
export function northTrait(run, f, k, heroes, tgt, A){
  const T = k.trait, d = tgt ? A.dist(f, tgt) : 99;
  if (T === 'turn' && !f.turned && f.hp < f.maxHp*NF.turn.at){ f.turned = true; f.anim.cast = .6;
    f.k = Object.assign({}, f.k, {speed: f.k.speed*NF.turn.spd, dmg: [f.k.dmg[0]*NF.turn.dmg, f.k.dmg[1]*NF.turn.dmg]});
    const n = Math.round(f.maxHp*NF.turn.mend); f.hp = Math.min(f.maxHp, f.hp + n); run.events.push({type: 'heal', x: f.x, y: f.y, n, id: f.id}); run.events.push({type: 'shout', x: f.x, y: f.y, el: 'frost'});
    A.log(run, `${f.name} throws back its head and turns: the wolf comes out of it.`, 'warn'); return true; }
  f.famCD = (f.famCD == null ? 4 + run.mr.range(0, 4) : f.famCD) - A.DT;
  if (f.famCD > 0 || !tgt) return false;
  if (T === 'gust' && d < NF.gust.r){ const lone = loneOf(heroes, A); if (!lone || A.dist(f, lone) > NF.gust.r + 2 || heroes.filter(h => h !== lone && A.dist(h, lone) < NF.gust.apart).length > 1){ f.famCD = 2; return false; }
    f.famCD = NF.gust.cd; f.anim.cast = .5; let dx = lone.x - f.x, dy = lone.y - f.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const [nx, ny] = pushTo(run, A, lone.x, lone.y, dx, dy, NF.gust.push); if (Math.hypot(nx - lone.x, ny - lone.y) > .2){ lone.x = lone.px = nx; lone.y = lone.py = ny; lone.path = null; }
    lone.stunT = Math.max(lone.stunT || 0, run.t + NF.gust.stun); A.hurt(run, f, lone, lone.maxHp*NF.gust.pct, 'mech');
    run.events.push({type: 'gust', x: f.x, y: f.y, tx: lone.x, ty: lone.y, id: f.id}); A.log(run, `${f.name} beats its wings: a gust throws ${lone.name} off their feet.`, 'warn'); return true; }
  if (T === 'dazzle' && d < NF.dazzle.r && los(run.d, f.x, f.y, tgt.x, tgt.y)){ const mate = heroes.filter(h => h !== tgt && A.dist(h, tgt) < 1.8).sort((a, b) => A.dist(a, tgt) - A.dist(b, tgt) || a.id - b.id)[0];
    if (!mate){ f.famCD = 3; return false; }
    f.famCD = NF.dazzle.cd; f.anim.cast = .7; A.hurt(run, tgt, mate, mate.maxHp*NF.dazzle.pct, 'mech'); tgt.stunT = Math.max(tgt.stunT || 0, run.t + NF.dazzle.daze);
    run.events.push({type: 'dazzle', from: f.id, id: tgt.id, to: mate.id, x: tgt.x, y: tgt.y}); A.log(run, `${f.name} flares: ${tgt.name}, dazzled, turns and strikes ${mate.name}.`, 'warn'); return true; }
  f.famCD = 2; return false;
}
/* what a blow does to or from one of them: a factor on its amount (1 as it was) */
export function northHurt(run, src, tgt, kind){
  let k = 1;
  const T = famOf(tgt), hero = src && src.team === 0 ? src : null;
  if (T === 'glance' && hero){ if ((kind === 'shot' || kind === 'fire' || kind === 'storm') && square(tgt.id, run.tick) > NF.glance.sq) k *= NF.glance.k; else if (kind === 'melee' && HEAVY.has(hero.cls)) k *= NF.glance.heavy; }
  if (T === 'plate' && hero && tgt.hp > tgt.maxHp*NF.plate.until && kind !== 'mech' && kind !== 'rot') k *= NF.plate.k;
  const S = famOf(src);
  if (S === 'tide' && tgt.team === 0){ const on = Math.floor(Math.max(0, run.t - (run.fightT0 || run.t))/NF.tide.every); k *= 1 + Math.min(NF.tide.max, on*NF.tide.per); }
  if (S === 'chill' && tgt.team === 0 && kind !== 'mech') tgt.chill = Math.max(tgt.chill || 0, NF.chill);
  return k;
}
