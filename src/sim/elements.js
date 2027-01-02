// The room takes part in the fight (the user, 29 Dec: "what about enviroments like lightning in water"). Lightning that
// lands on somebody standing in water runs through that water to everyone in it, friend and foe, weaker the further it
// goes; whoever is soaked draws the next bolt a short way over dry ground too. One rule for both sides and no dice: each
// one caught takes a share of the blow through their own armour. Water is where the sim already has it: the low rooms of a
// flooded floor, the Tide Halls' sea, the rising water (sim/films.js) and a river's shallows. Only a run whose options say
// so (opts.ground) plays by it, so one begun before plays out as it began. sim/run.js hands its functions over in `A`.
import { T } from './dungeon.js';
import { depthAt } from './films.js';
import { passable } from './path.js';
import { freeze, iceTick, FROST_SK, crack, CRACK_SK, heavyZone } from './ice.js';
import { fireAt, fireTick, tinder, FIRE } from './fire.js';

export const EL = {
  reach: 6,          // how far the current runs through water, in tiles
  share: .55,        // of the blow at the strike, falling to nothing at its reach
  jump: 1.8, jumpK: .3,      // to someone soaked, over dry ground
  soak: 9,           // seconds somebody stays wet once out of the water
  rest: 1.2,         // a caster's lightning runs once in this long
  mind: .05, few: 2, wait: 2.2, look: 4};      // the wits: a friend's harm that is too much (of the health left), foes for each friend caught, how long to wait for them to wade in, and how near to it counts

/* skills that are lightning, whatever the sim calls their blow */
export const STORM_SK = new Set(['m_arc', 's_thunder', 'm_shatterfall']);
/* made of storm: their every blow is lightning, and it does them no harm */
export const stormBorn = e => !!(e && ((e.m && e.m.look === 'stormsp') || e.look === 'stormsp' || e.beast === 'thunderelk'));

export const elInit = (run, opts, A) => { run.elm = opts && opts.ground ? {A, soak: EL.soak, frozen: /^bf_(lake|fjord|icefall)$/.test(opts.map || ''), now: null, busy: false, rain: /rain|storm/.test((opts.land && opts.land.wx) || ''), last: new Map(), said: new Set()} : null; };
const cellOf = (d, x, y) => Math.floor(y)*d.W + Math.floor(x);

/* how deep the water is where someone stands: 0 dry, to 1 (a chest) */
export function waterAt(run, x, y){ const i = cellOf(run.d, x, y); return run.elm.ice && run.elm.ice.has(i) ? 0 : waterUnder(run, x, y, i); }      /* (frozen over: sim/ice.js) */
function waterUnder(run, x, y, i = cellOf(run.d, x, y)){ const d = run.d;
  if (d.shallow && d.shallow[i]) return .4;
  if (run.flm){ const z = depthAt(run, x, y); if (z > .06) return z; }
  const F = run.elm.A.flooded(run); return F && F.has(d.roomOf[i]) && !(d.elev && d.elev[i]) ? .35 : 0; }      /* (a dais stands clear) */
export const inWater = (run, e) => waterAt(run, e.x, e.y) > 0;
export const isWet = (run, e) => run.elm.rain || (e.wetT || 0) > run.t;

/* the water joined to a spot, each cell with its steps from it (deep water carries it too); null on dry ground */
export function poolFrom(run, x, y, reach = EL.reach){
  if (!waterAt(run, x, y)) return null;
  const d = run.d, W = d.W, i0 = cellOf(d, x, y), P = new Map([[i0, 0]]), E = run.elm.ice; let ring = [i0];
  for (let n = 1; n <= reach && ring.length; n++){ const next = [];
    for (const i of ring) for (const j of [i - 1, i + 1, i - W, i + W]){ if (P.has(j) || j < 0 || j >= d.tiles.length) continue;
      if (E && E.has(j) || d.tiles[j] !== T.WATER && !(d.tiles[j] !== T.VOID && waterAt(run, j % W + .5, Math.floor(j/W) + .5))) continue; P.set(j, n); next.push(j); }
    ring = next; }
  return P;
}
const bodies = run => run.heroes.concat(run.foes).filter(e => e.alive && !e.safe && e.kind !== 'cage');
/* who a bolt landing at (x, y) would run on to, and with what share of the blow: [who, share] */
export function caught(run, src, at){
  const P = poolFrom(run, at.x, at.y), out = []; if (!P && !isWet(run, at)) return out;
  for (const e of bodies(run)){ if (e === at || e === src && stormBorn(e)) continue;
    const D = Math.hypot(e.x - at.x, e.y - at.y), n = P ? P.get(cellOf(run.d, e.x, e.y)) : null;
    const k = n != null ? EL.share*(1 - Math.max(D, n*.8)/(EL.reach + 1)) : isWet(run, e) && D < EL.jump ? EL.jumpK*(1 - D/EL.jump*.5) : 0;
    if (k > .02 && !stormBorn(e)) out.push([e, k]); }
  return out;
}
/* what a blow is made of */
const isStorm = (run, src, kind) => run.elm.now === 'storm' || kind === 'storm' || (kind !== 'rot' && kind !== 'thorns' && kind !== 'fire' && stormBorn(src));

const isFire = (run, src, kind) => run.elm.now !== 'storm' && run.elm.now !== 'frost' && (kind === 'fire' || kind !== 'rot' && kind !== 'thorns' && kind !== 'mech' && !!(src && src.k && src.k.el === 'fire'));
const waterOrIce = run => (x, y) => waterUnder(run, x, y) > 0;
function flameAt(run, src, x, y, great){ const E = run.elm, got = fireAt(run, src ? src.id : 0, x, y, great, waterOrIce(run)), no = got + (run.fightNo || 0); if (!got || E.said.has(no)) return; E.said.add(no);
  E.A.log(run, got === 'steam' ? 'The flame hits the water and the steam hides everyone in it.' : 'The fire takes hold of what lies about, and spreads.', ''); word(run, got, src && src.team === 0 && got !== 'steam' ? src : nearest(run, x, y), got === 'steam' ? 'elSteam' : 'elBlaze'); }

/* a blow has landed (sim/run.js hurt): amount as it left the hand, before anybody's armour */
export function elementHit(run, src, tgt, amount, kind){
  const E = run.elm; if (E.busy) return; if (isFire(run, src, kind)){ if (tgt.web && tgt.kind === 'cage') tgt.hp = 0; flameAt(run, src, tgt.x, tgt.y, E.now === 'cast'); return; }      // (a web that holds somebody burns off them)
  if (!isStorm(run, src, kind)) return;
  const id = src ? src.id : 0; if (run.t - (E.last.get(id) ?? -99) < EL.rest) return;
  const L = caught(run, src, tgt); if (!L.length && !inWater(run, tgt)) return;
  E.last.set(id, run.t); runThrough(run, src, tgt, L, amount, kind === 'fire' ? 'storm' : kind, tgt);
}
/* marked ground of lightning landing in water (a storm spirit's cast, the Thunder Elk's call): a share of their health, as such ground is */
export function elementZone(run, z){
  const E = run.elm; if (heavyZone(z)){ heavyBlow(run, run.foes.find(f => f.id === z.by) || null, z.x, z.y, (z.r || 1.4)*.8); return; }
  if (z.el === 'frost'){ const by = run.foes.find(f => f.id === z.by) || null; frostOn(run, by, z.x, z.y, z.shape === 'line' ? Math.max(.8, z.w || .8) : (z.r || 1.4) + .3, z.shape === 'line' ? z.len : 0, z.dx, z.dy); return; }
  if (z.el === 'fire' || z.fx === 'firebreath'){ const src = run.foes.find(f => f.id === z.by) || null, n = z.shape === 'line' ? Math.max(1, Math.round(z.len/2)) : 0, L = Math.hypot(z.dx || 0, z.dy || 0) || 1; for (let i = 0; i <= n; i++) flameAt(run, src, z.x + (n ? z.dx/L*z.len*i/n : 0), z.y + (n ? z.dy/L*z.len*i/n : 0), true); return; }
  if (z.el !== 'storm' && z.fx !== 'bolt' || !waterAt(run, z.x, z.y)) return;
  const at = {x: z.x, y: z.y, id: 0}, src = run.foes.find(f => f.id === z.by) || null, inIt = e => Math.hypot(e.x - z.x, e.y - z.y) <= (z.r || 1);
  runThrough(run, src, at, caught(run, src, at).filter(([e]) => !(e.team === 0 && inIt(e))), null, 'mech', null, z.pct);
}
/* a word about it from whoever it touched, once a fight for each thing (the lines: sim/groundtalk.js) */
function word(run, key, h, kind, back){ const E = run.elm, no = key + (run.fightNo || 0); if (!h || h.team !== 0 || E.said.has(no)) return; E.said.add(no); E.A.say(run, h, kind, back); }
const nearest = (run, x, y) => run.heroes.filter(h => h.alive && !h.downed && !h.dip).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
function runThrough(run, src, at, L, amount, kind, struck, pct){
  const E = run.elm, P = poolFrom(run, at.x, at.y); E.busy = true; E.ran = run.fightNo || 0;
  const mean = pct ? run.heroes.reduce((a, h) => a + h.maxHp, 0)/Math.max(1, run.heroes.length) : 0;
  run.events.push({type: 'current', by: src ? src.id : 0, x: at.x, y: at.y, seed: run.tick, pool: P ? [...P] : null, hits: L.map(([e, k]) => ({id: e.id, x: e.x, y: e.y, k}))});
  for (const [e, k] of L){ const aim = e.target; E.A.hurt(run, src, e, pct ? (e.team === 0 ? e.maxHp : mean)*pct*k : amount*k, kind);
    if (src && src.team === e.team) e.target = aim;      // (struck by a friend: no quarrel over it)
  }
  E.busy = false;
  const ours = L.filter(([e]) => e.team === 0).map(([e]) => e), theirs = L.filter(([e]) => e.team !== 0).length;
  if (L.length && !E.said.has(run.fightNo || 0)){ E.said.add(run.fightNo || 0);
    E.A.log(run, ours.length ? `The lightning runs through the water and finds ${ours.map(h => h.name).join(' and ')}${theirs ? ' and the foe alike' : ''}.` : 'The lightning runs through the water into everything standing in it.', ours.length ? 'bad' : 'gold'); }
  if (ours.length) word(run, 'stung', ours[0], 'elStung', 'elStungBack'); else if (theirs > 1 && src && src.team === 0) word(run, 'runs', src, 'elRuns', 'elRunsBack');
}

/* cold landing on water freezes it (sim/ice.js) */
function frostOn(run, by, x, y, r, len = 0, dx = 0, dy = 0){ const E = run.elm, n = Math.hypot(dx, dy) || 1, got = freeze(run, by, x, y, r, len ? x + dx/n*len : null, len ? y + dy/n*len : null, (a, b) => waterUnder(run, a, b) > 0); if (!got) return;
  for (const e of got) e.wetT = run.t + EL.soak; const ours = got.filter(e => e.team === 0), theirs = got.filter(e => e.team !== 0).length, no = 'f' + (run.fightNo || 0); if (ours.length) word(run, 'held', ours[0], 'elHeld'); else if (theirs) word(run, 'froze', by && by.team === 0 ? by : nearest(run, x, y), 'elFroze');
  if (got.length && !E.said.has(no)){ E.said.add(no); E.A.log(run, ours.length ? `The water freezes and holds ${ours.map(h => h.name).join(' and ')} fast by the shins.` : 'The water freezes round their legs and holds them.', ours.length ? 'bad' : 'gold'); } }
/* a great weight has come down: the ice under it breaks (sim/ice.js) */
export function heavyBlow(run, by, x, y, r){ const E = run.elm, got = crack(run, by, x, y, r); if (!got || !got.length) return; const ours = got.filter(e => e.team === 0 && e.name), no = 'c' + (run.fightNo || 0); if (ours.length) word(run, 'dip', ours[0], 'elDip', 'elDipBack'); else word(run, 'iced', by && by.team === 0 ? by : nearest(run, x, y), 'elIced');
  if (!E.said.has(no)){ E.said.add(no); E.A.log(run, ours.length ? `The ice breaks and ${ours.map(h => h.name).join(' and ')} ${ours.length > 1 ? 'go' : 'goes'} in to the waist.` : 'The ice breaks under them and they go in to the waist.', ours.length ? 'bad' : 'gold'); } }
/* a heavy skill has been used (sim/run.js) */
export function heavyCast(run, h, q, X){ const F = CRACK_SK[q.id], at = F && (F[1] === 'me' ? h : X.at || X.tgt); if (at) heavyBlow(run, h, at.x, at.y, F[0]); }
/* whether to strike so now: never when it would put more friends in the water than foes (the one who strikes among them; a leaper lands in the hole) */
export function heavyMind(run, h, x, y, r, lands){ const I = run.elm.ice; if (!I || !I.size) return true; let n = lands && I.has(cellOf(run.d, x, y)) ? -2 : 0; for (const e of bodies(run)) if (!(lands && e === h) && Math.hypot(e.x - x, e.y - y) < r*1.1 && I.has(cellOf(run.d, e.x, e.y))) n += e.team === h.team ? -1 : 1; return n >= 0; }
/* a frost skill has been used (sim/run.js): X.at or its target */
export function frostCast(run, h, q, X){ const F = FROST_SK[q.id]; if (!F) return; const at = X.at || X.tgt; if (F[1] === 'me') frostOn(run, h, h.x, h.y, F[0]); else if (at) F[1] === 'line' ? frostOn(run, h, h.x, h.y, F[0], F[2], at.x - h.x, at.y - h.y) : frostOn(run, h, at.x, at.y, F[0]); }
/* whether to freeze it now: never when it would hold more friends than foes */
export function frostMind(run, h, q, X){ const F = FROST_SK[q.id], at = F[1] === 'me' ? h : X.tgt; if (!at || F[1] === 'line') return true; let n = 0; for (const e of bodies(run)) if (e !== h && Math.hypot(e.x - at.x, e.y - at.y) < F[0] && inWater(run, e)) n += e.team === h.team ? -1 : 1; return n >= 0; }

/* twice a second: who is standing in water, and so soaked for a while after */
export function elementTick(run){ const E = run.elm; if (E.ice) iceTick(run, bodies(run)); if (E.fires || run.d.steam) fireTick(run, bodies(run), waterOrIce(run), E.A.hurt); if (run.tick % 10) return;
  for (const e of bodies(run)){ const deep = inWater(run, e); if (E.rain || deep) e.wetT = run.t + EL.soak; if (deep){ e.burn = null; if (e.dots && e.dots.some(q => q.sear)) e.dots = e.dots.filter(q => !q.sear); } } }      // (wading puts out whoever is alight)

/* ---- the wits, for heroes and for foes sharp enough to plan (sim/tactics.js skillGate; captains may ask too) ---- */
/* what a bolt at f would do: foes caught, friends caught, and the worst harm to a friend as a share of the health left */
export function weigh(run, me, f, blow){ let foes = 1, friends = 0, worst = 0;
  for (const [e, k] of caught(run, me, f)) if (e.team !== me.team) foes++; else { friends++; worst = Math.max(worst, blow*k/Math.max(1, e.hp)); }
  return {foes, friends, worst}; }
export const kindly = W => !W.friends || W.worst < EL.mind && W.foes >= W.friends*EL.few;
/* lightning kept, or sent where the water does the most: false holds it, a foe is where it goes, null leaves it as it was */
export function stormAim(run, h, tgt, near, reach, blow, hold){
  if (!near.some(f => inWater(run, f) || isWet(run, f))) return null;
  let best = null; for (const f of near){ if (f.kind === 'cage' || Math.hypot(f.x - h.x, f.y - h.y) > reach || !run.elm.A.los(run, h, f)) continue;
    const W = weigh(run, h, f, blow); if (!kindly(W)) continue; const s = W.foes - W.worst*2 + (f === tgt ? .5 : 0); if (!best || s > best.s) best = {f, s, n: W.foes}; }
  if (!best) return false;
  // more of them about to wade in: a moment's patience, once
  const coming = near.filter(f => !inWater(run, f) && f.aware && f.target && inWater(run, f.target) && Math.hypot(f.x - f.target.x, f.y - f.target.y) < EL.look).length;
  if (coming >= 2 && best.n < 3 && hold() < EL.wait) return false;
  return best.f; }
/* who would be caught by a flame at (x, y), counted for the one who sends it: foes less friends, with a friend nearer by */
function burnSum(run, me, x, y){ const T = tinder(run, x, y, waterOrIce(run)); if (!T.length) return 0; let n = 0; for (const e of bodies(run)) if (e !== me && !(e.k && e.k.el === 'fire') && T.some(q => Math.hypot(e.x - q.x, e.y - q.y) < FIRE.r + .25)) n += e.team === me.team ? -1 : 1; return n; }
/* a flame kept back where it would set light to more friends than foes */
export const flameMind = (run, h, at) => burnSum(run, h, at.x, at.y) >= 0;
/* where a foe that thinks sends its marked blast (sim/run.js monsterAct): at the one whose water, ice or straw catches the
   most heroes and the fewest of its own; null holds it when every aim would harm its own more. Beasts and the mindless aim as they always did */
const NO_PLAN = new Set(['beast', 'crag', 'beetle', 'brood', 'lurker', 'gaunt', 'fungal', 'blight', 'undead', 'drowned']);
export function foeAim(run, f, tgt, heroes, el, reach, sharp){ if (!run.elm || !el || sharp < .8 || f.m && NO_PLAN.has(f.m.fam)) return tgt;
  const E = run.elm, sum = h => { if (el === 'storm'){ const W = weigh(run, f, h, 0); return W.foes - 1 - W.friends; } if (el === 'fire') return burnSum(run, f, h.x, h.y);
    let n = 0; for (const e of bodies(run)) if (e !== f && Math.hypot(e.x - h.x, e.y - h.y) < 1.5 && inWater(run, e)) n += e.team === f.team ? -1 : 1; return n; };
  let best = null; for (const h of heroes) if (h === tgt || Math.hypot(h.x - f.x, h.y - f.y) < reach && E.A.los(run, f, h)){ const s = sum(h) + (h === tgt ? .5 : 0); if (!best || s > best.s) best = {h, s}; }
  return best && best.s >= 0 ? best.h : null; }
/* lightning about in this fight: the ones who stand back want dry ground under them (heroes by their own mage or a storm among the foe, foes once it has run through them) */
export const stormAbout = run => run.heroes.some(h => h.alive && !h.downed && (h.skills || []).some(q => STORM_SK.has(q.id))) || run.foes.some(f => f.alive && f.aware && stormBorn(f));
export function dryStep(run, f){ if (!run.elm || run.elm.ran !== (run.fightNo || 0) || stormBorn(f) || !inWater(run, f)) return null; let best = null;
  for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++){ const x = Math.floor(f.x) + a + .5, y = Math.floor(f.y) + b + .5, D = Math.hypot(a, b); if ((!best || D < best[2]) && passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !waterAt(run, x, y) && !run.elm.A.solid(run, x, y) && run.elm.A.los(run, f, {x, y})) best = [x, y, D]; }
  return best; }
/* the water a storm gathering over it would run through: ground to be out of (sim/run.js dodgeStep) */
export function stormPool(run, z){ if (!run.elm || z.el !== 'storm' && z.fx !== 'bolt' || !waterAt(run, z.x, z.y)) return; z.pool = new Set(poolFrom(run, z.x, z.y, 4).keys()); z.poolW = run.d.W; }
export const inPool = (z, e) => !!(z.pool && z.pool.has(Math.floor(e.y)*z.poolW + Math.floor(e.x)));

const tip = (title, what, forWhat, how) => ({title, what, forWhat, how, page: 'room'});
export const EL_TIPS = {
  elWater: tip('Lightning in water', 'Lightning that strikes someone in water runs through it to everyone standing there, yours and theirs, weaker further off.', 'It finds a whole pack at once, or your own line if they stand in the same pool.', 'Bring a mage who carries Arc Spark to a flooded place. They wait until your own are clear, and those who stand back look for dry ground.'),
  elWet: tip('Soaked', 'Whoever has waded or fallen in stays wet for a few seconds.', 'The next lightning can jump to them on dry ground, and wading puts out whoever is alight.', 'It dries by itself once they are out of the water.'),
  elIce: tip('Ice on water', 'Frost freezes water for a while: it holds the legs of those standing in it, then bears anyone, slippery underfoot.', 'A great weight coming down breaks it. Whoever stands there goes in to the waist and climbs out in seconds, slowed.', 'Frost skills freeze it, heavy blows break it. A friend beside them gives a hand; heavy armour takes longer. Nobody drowns, and it thaws by itself.'),
  elFire: tip('Fire and steam', 'Straw, webs, papers, barrels and spilt oil catch from a flame and burn on to what lies beside them.', 'The burning floor hurts whoever stands in it. On water a great flame raises steam that archers and casters cannot see through.', 'Fire skills light it. Your own hold back where it would burn more of you than of them; each piece burns once.')};
