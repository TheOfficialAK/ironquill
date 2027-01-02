/* The eight first families' own tricks (skills rework, 15 Dec; the user: "them monsters too get the same review + fancy
   effects"). Until now undead, cultists, grave beasts, constructs, fungal growths, the drowned, the fey and demons fought
   alike, each only its roles; now each family does one thing of its own that reads on screen and that the party can
   answer by how it fights, never a die:
     reknit   undead: once, when badly hurt, its bones pull back together (a fifth of its health); fire on it stops that
     zeal     cultists: one gives its own blood to a kin fighting near it, whose blows land harder for a few seconds
     pack     grave beasts: while a kin has a hero, another leaps on the same hero from a few paces off
     vent     constructs: steam blasts from its vents down a marked line in front of it
     spores   fungal growths: one that falls bursts in a cloud of spores where it stood (run.js famFall)
     undertow the drowned: a hero a few paces off is dragged in by the water, cold to the bone
     glamour  the fey: hit up close, it flashes and is suddenly a few paces away, the hero dazzled a breath
     fel      demons: their blows leave a fel brand; at three it bursts on the hero and those beside them
   Each trick costed by its family's x (sim/monsters.js), so a monster still costs what its slot did. Same api as the
   north's (sim/northfoes.js); timing from the monster's own id, so nothing draws a random number. */
import { passable, los } from './path.js';

export const BASE_TRAITS = new Set(['reknit', 'zeal', 'pack', 'vent', 'spores', 'undertow', 'glamour', 'fel']);
export const BF = {
  reknit: {at: .3, mend: .2},
  zeal: {cd: 10, r: 4, pay: .08, k: 1.2, dur: 5},
  pack: {cd: 9, min: 2, max: 5, k: 1.2, stun: .35},
  vent: {cd: 10, r: 2.2, len: 2.6, w: 1.4, t: 1.1, pct: .06},
  spores: {r: 1.6, t: 1.2, pct: .05},
  undertow: {cd: 11, min: 2.2, max: 4.5, pull: 1.6, pct: .03, chill: 1.3},
  glamour: {cd: 9, r: 1.3, away: 2.6, daze: .4},
  fel: {at: 3, keep: 6, r: 1.5, pct: .05}
};
const famOf = f => f && f.k && f.k.trait;
export function slide(run, A, x, y, dx, dy, len){ let bx = x, by = y;
  for (let s = .25; s <= len + 1e-6; s += .25){ const nx = x + dx*s, ny = y + dy*s; if (!passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) || A.solidAt(run, nx, ny) || (run.d.chasm && run.d.chasm[Math.floor(ny)*run.d.W + Math.floor(nx)])) break; bx = nx; by = ny; }
  return [bx, by]; }
export const unit = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; return [dx/l, dy/l, l]; };

/* the family's trick; true when it spent its tick on it */
export function baseTrait(run, f, k, heroes, tgt, A){
  const T = k.trait, t = run.t, d = tgt ? A.dist(f, tgt) : 99;
  if (T === 'reknit'){ if (f.reknit || f.minion || f.hp > f.maxHp*BF.reknit.at || f.burnT > t) return false; f.reknit = true; f.anim.cast = .8;
    const n = Math.round(f.maxHp*BF.reknit.mend); f.hp = Math.min(f.maxHp, f.hp + n); run.events.push({type: 'heal', x: f.x, y: f.y, n, id: f.id}); run.events.push({type: 'reknit', id: f.id, x: f.x, y: f.y});
    A.log(run, `${f.name}'s bones grind back together. Fire would keep them apart.`, 'warn'); return true; }
  if (T === 'fel'){ const ripe = heroes.filter(h => h.alive && (h.fel || 0) >= BF.fel.at && A.dist(f, h) < 6); if (!ripe.length) return false;
    for (const h of ripe){ h.fel = 0; for (const o of heroes) if (o.alive && A.dist(o, h) < BF.fel.r) A.hurt(run, f, o, o.maxHp*BF.fel.pct, 'mech'); run.events.push({type: 'felburst', id: h.id, x: h.x, y: h.y}); }
    A.log(run, `The fel brand on ${ripe[0].name} bursts into green fire.`, 'warn'); return false; }      // (it bursts as the demon fights on: no tick spent)
  f.famCD = (f.famCD == null ? 3 + ((f.id | 0) % 4) : f.famCD) - A.DT;
  if (f.famCD > 0 || !tgt || T === 'spores') return false;
  if (T === 'zeal' && f.hp > f.maxHp*.5){ const kin = run.foes.filter(o => o !== f && o.alive && famOf(o) === 'zeal' && o.target && A.dist(f, o) < BF.zeal.r && !(o.zealT > t)).sort((a, b) => A.dist(f, a) - A.dist(f, b) || a.id - b.id)[0];
    if (!kin){ f.famCD = 2; return false; } f.famCD = BF.zeal.cd; f.anim.cast = .7; f.hp -= Math.round(f.maxHp*BF.zeal.pay); kin.zealT = t + BF.zeal.dur;
    run.events.push({type: 'zeal', id: f.id, to: kin.id, x: f.x, y: f.y, tx: kin.x, ty: kin.y}); A.log(run, `${f.name} cuts its palm and gives its blood to ${kin.name}, who fights the harder for it.`, 'warn'); return true; }
  if (T === 'pack' && d >= BF.pack.min && d <= BF.pack.max && los(run.d, f.x, f.y, tgt.x, tgt.y) && run.foes.some(o => o !== f && o.alive && famOf(o) === 'pack' && o.target === tgt)){
    const [ux, uy, l] = unit(f, tgt), [nx, ny] = slide(run, A, f.x, f.y, ux, uy, Math.max(0, l - .9)); if (Math.hypot(nx - tgt.x, ny - tgt.y) > 1.6){ f.famCD = 2; return false; }
    f.famCD = BF.pack.cd; f.anim.cast = .4; const x0 = f.x, y0 = f.y; f.x = f.px = nx; f.y = f.py = ny; f.path = null;
    A.hurt(run, f, tgt, (k.dmg[0] + k.dmg[1])/2*f.scale*BF.pack.k, 'melee'); tgt.stunT = Math.max(tgt.stunT || 0, t + BF.pack.stun);
    run.events.push({type: 'pounce', id: f.id, to: tgt.id, x0, y0, x1: nx, y1: ny}); A.log(run, `${f.name} leaps on ${tgt.name} while the pack holds them.`, 'warn'); return true; }
  if (T === 'vent' && d < BF.vent.r){ const [dx, dy] = unit(f, tgt); f.famCD = BF.vent.cd; f.anim.cast = BF.vent.t;
    A.addZone(run, {kind: 'blast', fx: 'steam', shape: 'line', x: f.x, y: f.y, dx, dy, len: BF.vent.len, w: BF.vent.w, t: BF.vent.t, pct: BF.vent.pct, el: 'fire'});
    A.log(run, `Steam is coming from the ${f.name}. Get out of its line!`, 'warn'); return true; }
  if (T === 'undertow' && d >= BF.undertow.min && d <= BF.undertow.max && los(run.d, f.x, f.y, tgt.x, tgt.y)){ const [ux, uy] = unit(tgt, f), x0 = tgt.x, y0 = tgt.y, [nx, ny] = slide(run, A, tgt.x, tgt.y, ux, uy, BF.undertow.pull);
    if (Math.hypot(nx - x0, ny - y0) < .3){ f.famCD = 2; return false; } f.famCD = BF.undertow.cd; f.anim.cast = .6; tgt.x = tgt.px = nx; tgt.y = tgt.py = ny; tgt.path = null; tgt.chill = Math.max(tgt.chill || 0, BF.undertow.chill);
    A.hurt(run, f, tgt, tgt.maxHp*BF.undertow.pct, 'mech'); run.events.push({type: 'undertow', rope: f.k.fam === 'hauler', id: f.id, to: tgt.id, x0, y0, x1: nx, y1: ny}); A.log(run, f.k.fam === 'hauler' ? `${f.name} throws a rope over ${tgt.name} and hauls them in.` : `Black water rises round ${tgt.name} and drags them to ${f.name}.`, 'warn'); return true; }
  if (T === 'glamour' && d < BF.glamour.r && f.hp < f.maxHp){ const [ux, uy] = unit(tgt, f), [nx, ny] = slide(run, A, f.x, f.y, ux, uy, BF.glamour.away); if (Math.hypot(nx - f.x, ny - f.y) < 1){ f.famCD = 2; return false; }
    f.famCD = BF.glamour.cd; const x0 = f.x, y0 = f.y; f.x = f.px = nx; f.y = f.py = ny; f.path = null; tgt.stunT = Math.max(tgt.stunT || 0, t + BF.glamour.daze);
    run.events.push({type: 'blink', id: f.id, x0, y0, x1: nx, y1: ny}); A.log(run, `${f.name} flashes like a mirror and is somewhere else; ${tgt.name} blinks, dazzled.`, 'warn'); return true; }
  f.famCD = 2; return false;
}
/* what a blow does to or from one of them: a factor on its amount (1 as it was) */
export function baseHurt(run, src, tgt, kind){
  const S = famOf(src); let k = 1;
  if (S === 'zeal' && src.zealT > run.t) k *= BF.zeal.k;
  if (S === 'fel' && tgt.team === 0 && kind !== 'mech'){ if (!(tgt.felT > run.t)) tgt.fel = 0; tgt.fel = (tgt.fel || 0) + 1; tgt.felT = run.t + BF.fel.keep; }
  return k;
}
/* where a fallen one's spores burst (sim/run.js famFall) */
export const sporeZone = f => ({kind: 'burst', fx: 'spores', shape: 'circle', x: f.x, y: f.y, r: BF.spores.r, t: BF.spores.t, pct: BF.spores.pct, el: 'poison'});
