/* The people of the Crucible Under Karn in a fight (the first legendary dungeon, world-growth/legendary-1-plan.md section 5).
   Two families, each kind with a habit of its own that reads on screen and that a party answers by how it fights:
     Kept hand      takes hold of a hero with the long tongs: slowed, and every blow from the others tells more, a breath or two
     Lodger         fights in company: harder while another Lodger is on the same hero
     Chain hand     throws the hook past the front and drags whoever stands furthest back towards the line
     Ladler         tips the ladle at a hero's feet: marked first, and the metal burns there three times before it sets
     Lamp bearer    whoever stands in the light of a living lamp takes less: put the lamp out
     Casting        cold iron turns most of a blow. Fire softens it a while; a chill (chilling blows, a frost rune) on one still soft cracks it
     Blank          when one of the others falls near it, it takes that one's place, and its habit
   Timing from the foe's own id, nothing drawn from any stream, nothing saved. The same small api as sim/basefoes.js. */
import { los } from './path.js';
import { slide, unit } from './basefoes.js';

export const KARN_TRAITS = new Set(['kept', 'cast']);
export const KARN = {
  gap: {grip: 3, hook: 6},      // (however many of them stand in the fight, one of a kind at a time)
  grip: {cd: 10, r: 1.4, chill: 1.8, dur: 2.2, v: .12},
  row: 1.15,
  hook: {cd: 11, min: 2.6, max: 7, pull: 2.4, pct: .03, chill: .8},
  ladle: {cd: 9, max: 7.5, r: 1.35, t: 1.2, gap: 1.5, n: 3, pct: .035},
  lamp: {r: 4, k: .82},
  cast: {cold: .62, soft: 5, warm: 1.12, crack: 1.5},
  take: 6
};
const kind = f => f && (f.took || (f.m && f.m.look) || '').slice(3);
const sight = (run, f, h) => los(run.d, f.x, f.y, h.x, h.y);

const turn = (run, k) => { const K = run.karnT || (run.karnT = {}); if (K[k] > run.t) return false; K[k] = run.t + KARN.gap[k]; return true; };
export function karnTrait(run, f, k, heroes, tgt, A){
  f.famCD = (f.famCD == null ? 2 + ((f.id | 0) % 5) : f.famCD) - A.DT; if (f.famCD > 0 || !tgt) return false;
  const K = kind(f), d = A.dist(f, tgt), t = run.t;
  if (K === 'kept' && d < KARN.grip.r){ if (!turn(run, 'grip')){ f.famCD = 1; return false; } const G = KARN.grip; f.famCD = G.cd; f.anim.cast = .5; tgt.chill = Math.max(tgt.chill || 0, G.chill); tgt.vuln = {v: G.v, until: t + G.dur};
    run.events.push({type: 'grip', id: f.id, to: tgt.id, x: tgt.x, y: tgt.y}); A.log(run, `${f.name} has ${tgt.name} in the tongs. Get them loose!`, 'warn'); return true; }
  if (K === 'chainer'){ if (run.karnT && run.karnT.hook > t){ f.famCD = 1.5; return false; } const H = KARN.hook, far = heroes.filter(h => { const q = A.dist(f, h); return q >= H.min && q <= H.max && sight(run, f, h); }).sort((a, b) => A.dist(f, b) - A.dist(f, a) || a.id - b.id)[0]; if (!far){ f.famCD = 2; return false; }
    const [ux, uy] = unit(far, f), x0 = far.x, y0 = far.y, [nx, ny] = slide(run, A, far.x, far.y, ux, uy, H.pull); if (Math.hypot(nx - x0, ny - y0) < .6){ f.famCD = 2; return false; }
    turn(run, 'hook'); f.famCD = H.cd; f.anim.cast = .6; far.x = far.px = nx; far.y = far.py = ny; far.path = null; far.chill = Math.max(far.chill || 0, H.chill); A.hurt(run, f, far, far.maxHp*H.pct, 'mech');
    run.events.push({type: 'undertow', rope: true, chain: true, id: f.id, to: far.id, x0, y0, x1: nx, y1: ny}); A.log(run, `${f.name}'s hook goes over the front and drags ${far.name} out of place.`, 'warn'); return true; }
  if (K === 'ladler' && d <= KARN.ladle.max && sight(run, f, tgt)){ const L = KARN.ladle; f.famCD = L.cd; f.anim.cast = L.t;
    for (let i = 0; i < L.n; i++) A.addZone(run, {kind: 'burst', fx: 'elburst', shape: 'circle', x: tgt.x, y: tgt.y, r: L.r, t: L.t + i*L.gap, pct: L.pct, el: 'fire'});
    A.log(run, `${f.name} tips the ladle at ${tgt.name}'s feet. Off that floor!`, 'warn'); return true; }
  f.famCD = 2; return false;
}
/* what they do to a blow, given and taken: a factor on its amount */
export function karnHurt(run, src, tgt, how){
  let k = 1; const S = src && src.k && src.k.trait, T = tgt && tgt.k && tgt.k.trait, t = run.t;
  if (S === 'kept' && kind(src) === 'lodger' && tgt.team === 0 && run.foes.some(o => o !== src && o.alive && kind(o) === 'lodger' && o.target === tgt)) k *= KARN.row;
  if (T === 'kept' && src && src.team === 0 && run.foes.some(o => o.alive && o !== tgt && kind(o) === 'lampman' && Math.hypot(o.x - tgt.x, o.y - tgt.y) < KARN.lamp.r)) k *= KARN.lamp.k;
  if (T === 'cast' && src && src.team === 0 && (kind(tgt) === 'casting')){ const C = KARN.cast, soft = tgt.softT > t;
    if (how === 'fire'){ if (!soft) run.events.push({type: 'soften', id: tgt.id, x: tgt.x, y: tgt.y}); tgt.softT = t + C.soft; k *= C.warm; }
    else if (soft && tgt.chillT > t){ tgt.softT = 0; tgt.crackT = t + C.soft; run.events.push({type: 'crack', id: tgt.id, x: tgt.x, y: tgt.y}); k *= C.crack; }
    else if (!soft && !(tgt.crackT > t)) k *= C.cold; }
  return k;
}
/* one falls: the nearest Blank with nothing to do of its own steps into its place */
export function karnFall(run, f){
  const was = f.m && f.m.look; if (!was || was === 'cu_blank' || !['cu_casting', 'cu_ladler', 'cu_kept', 'cu_chainer'].includes(was)) return;
  const b = run.foes.filter(o => o.alive && o !== f && !o.took && o.m && o.m.look === 'cu_blank' && Math.hypot(o.x - f.x, o.y - f.y) < KARN.take).sort((p, q) => Math.hypot(p.x - f.x, p.y - f.y) - Math.hypot(q.x - f.x, q.y - f.y) || p.id - q.id)[0]; if (!b) return;
  b.took = was; b.famCD = 1.5; run.events.push({type: 'tookplace', id: b.id, x0: f.x, y0: f.y, x: b.x, y: b.y}); }
