/* The north's one-of-a-kind dungeons (M6.11c; the user, 30 Nov: "even more unique ones that the south does not have"):
   each its own rule, from the run's own clock and seed (no die drawn here but the run's monster stream when something
   rises, so a contract replays from its options as every contract does). The site carries it as SITE_SET[].unique
   (sim/northdungeons.js, sim/northdungeons2.js), the run as run.where.unique.
     glacier   the Creeping Glacier: the ice groans and falls; every so often a slab drops on one of the party
     tilt      the Icebound Merrow: her decks tilt; walking up them is slow, down them a little quicker
     heart     the Stone Giant's Hollow: his heart beats; the floor heaves and everyone standing staggers a breath
     deepbreak the Deepbreak: past its upper floors the mine has broken into the Mattock Kings' hold (its walls the
               Kings' own from there: view/settinglook.js)
     wind      the Frozen Stair to the Sky-ruin: the wind on the open terraces throws whoever stands apart a pace or two
     lightwell the Lightwell Cave: lit by the sky through its ice; under the lights it is bright, without them black
     steam     the Steam Hollow: steam hides all but the near; its warm pools mend the party out of a fight
     choir     the Cathedral of the Drowned: while a singer of theirs stands, the dead do not tire and strike harder
     rising    the Whalebone Isle: the dead rise as the tide turns; more of them every while, a few at most a floor
     echo      the Echoing Deep: every sound carries; foes hear the party twice as far round the corners
     thaw      the Frozen Battlefield: the party's torches thaw the ice; on each floor below the first the dead wake ahead
     moon      Moonhollow: by the moon's phase (the realm's calendar), at the full the Moonborn come in already turned
               and harder, at the dark a little weaker */
import { hashSeed } from './rng.js';
import { passable } from './path.js';

export const UQ = {fall: 75, fallPct: .045, fallStun: .5, tilt: [.8, 1.08], beat: 40, beatStun: .4, wind: 32, push: 1.6, windStun: .5,
  light: [1.2, .55], steam: .55, warm: 30, warmPct: .03, choir: 1.12, rise: 110, riseMax: 4, echo: 2, thaw: 2, full: [12, 16], dark: [26, 2], moonDark: .9};
const DAY = 1800, HOUR = 75;
const h01 = (...a) => (hashSeed(...a) % 1000)/1000;
export const uniqueOf = run => run && run.where && run.where.unique || null;
/* the moon's age in days, 0 to 27, by the realm's calendar */
export const moonAge = clock => Math.floor((clock || 0)/DAY) % 28;
export const moonFull = clock => { const a = moonAge(clock); return a >= UQ.full[0] && a <= UQ.full[1]; };
export const moonDark = clock => { const a = moonAge(clock); return a >= UQ.dark[0] || a <= UQ.dark[1]; };
/* at the run's start: the light and steam on its sight, the moon */
export function uniqueInit(run, lightsUp){
  const u = uniqueOf(run); if (!u) return;
  if (u === 'lightwell') run.wx = Object.assign({}, run.wx, {sight: (run.wx.sight || 1)*(lightsUp ? UQ.light[0] : UQ.light[1])});
  if (u === 'steam') run.wx = Object.assign({}, run.wx, {sight: (run.wx.sight || 1)*UQ.steam});
  if (u === 'moon' && typeof run.clock0 === 'number') run.moon = moonFull(run.clock0) ? 'full' : moonDark(run.clock0) ? 'dark' : null;
  if (u === 'lightwell') run.lightsUp = !!lightsUp; }
/* a step's pace on the Merrow's tilted decks: up the screen is uphill */
export function uniquePace(run, e, ty){ return uniqueOf(run) === 'tilt' ? (ty < e.y - .05 ? UQ.tilt[0] : ty > e.y + .05 ? UQ.tilt[1] : 1) : 1; }
/* a blow's factor: the choir while a singer stands; the dark moon's weaker Moonborn */
export function uniqueHurt(run, src, tgt){ const u = uniqueOf(run); if (!u || !src || src.team !== 1 || !tgt || tgt.team !== 0) return 1;
  if (u === 'choir' && run.choirOn) return UQ.choir;
  if (u === 'moon' && run.moon === 'dark' && src.k && src.k.fam === 'moon') return UQ.moonDark;
  return 1; }
/* how far round corners the foes hear the party */
export const uniqueHear = run => uniqueOf(run) === 'echo' ? UQ.echo : 1;
/* a newly spawned foe: at the full moon a Moonborn comes in already turned */
export function uniqueSpawn(run, f){ if (uniqueOf(run) !== 'moon' || run.moon !== 'full' || !f.k || f.k.trait !== 'turn' || f.turned) return;
  f.turned = true; f.k = Object.assign({}, f.k, {speed: f.k.speed*1.25, dmg: [f.k.dmg[0]*1.18, f.k.dmg[1]*1.18]}); }
/* every step (from sim/run.js step), the place's own doings: A {DT, dist, hurt, log, heroes, foes, spawnAt} */
export function uniqueTick(run, A){
  const u = uniqueOf(run); if (!u || run.state !== 'run' || !run.d) return;
  const t = run.t, every = n => Math.floor(t/n) !== Math.floor((t - A.DT)/n) && t > 5, H = A.heroes().filter(h => h.alive && !h.downed);
  if (!H.length) return;
  const pick = (L, salt) => L[hashSeed(run.seed, Math.floor(t), salt) % L.length], N = run.uqN || (run.uqN = {}), tally = k => { N[k] = (N[k] || 0) + 1; };      /* (what the place did, counted for the checks) */
  if (u === 'glacier' && every(UQ.fall)){ const h = pick(H, 'fall'); A.hurt(run, null, h, h.maxHp*UQ.fallPct, 'mech'); h.stunT = Math.max(h.stunT || 0, t + UQ.fallStun); run.events.push({type: 'shout', x: h.x, y: h.y, el: 'frost'});
    tally('fall'); A.log(run, `The glacier groans overhead, and a slab of ice comes down on ${h.name}.`, 'warn'); }
  if (u === 'heart' && every(UQ.beat)){ for (const e of [...H, ...A.foes().filter(f => f.alive && !f.foot)]) e.stunT = Math.max(e.stunT || 0, t + UQ.beatStun);
    run.events.push({type: 'shout', x: H[0].x, y: H[0].y, el: 'earth'}); tally('beat'); A.log(run, 'The giant\'s heart beats once, deep in the stone: the floor heaves and everyone staggers.', 'warn'); }
  if (u === 'wind' && every(UQ.wind)){ const lone = H.slice().sort((a, b) => H.reduce((q, o) => q + A.dist(o, b), 0) - H.reduce((q, o) => q + A.dist(o, a), 0) || a.id - b.id)[0];
    let bx = lone.x, by = lone.y; for (let s = .25; s <= UQ.push; s += .25){ const nx = lone.x + s, ny = lone.y; if (!passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) || (run.d.chasm && run.d.chasm[Math.floor(ny)*run.d.W + Math.floor(nx)])) break; bx = nx; by = ny; }
    if (bx !== lone.x){ lone.x = lone.px = bx; lone.y = lone.py = by; lone.path = null; } lone.stunT = Math.max(lone.stunT || 0, t + UQ.windStun);
    tally('wind'); A.log(run, `The wind comes over the terrace and throws ${lone.name} across the ice.`, 'warn'); }
  if (u === 'steam' && every(UQ.warm) && !run.inFight){ let n = 0; for (const h of H){ const rm = run.d.roomOf[Math.floor(h.y)*run.d.W + Math.floor(h.x)]; if (rm >= 0 && h01(run.seed, run.floorIdx, 'warm', rm) < .35 && h.hp < h.maxHp){ const k = Math.round(h.maxHp*UQ.warmPct); h.hp = Math.min(h.maxHp, h.hp + k); run.events.push({type: 'heal', x: h.x, y: h.y, n: k, id: h.id}); n++; } }
    if (n) tally('warm');
    if (n && !run.warmSaid){ run.warmSaid = true; A.log(run, 'The pools here are warm: the party eases its hurts in the steam.', 'good'); } }
  if (u === 'choir'){ const on = A.foes().some(f => f.alive && f.k && (f.k.role === 'caster' || f.k.role === 'healer')); if (on !== !!run.choirOn){ run.choirOn = on; tally('choir'); A.log(run, on ? 'Somewhere in the ice a choir of the drowned is singing, and the dead fight the harder for it.' : 'The singing stops. The dead falter.', on ? 'warn' : 'good'); } }
  if (u === 'rising' && every(UQ.rise) && (run.risen || 0) < UQ.riseMax*(run.floorIdx + 1)){ const L = A.leaderOf(), far = run.d.rooms.filter(rm => rm.type !== 'entrance' && rm.type !== 'boss' && Math.hypot(rm.cx - L.x, rm.cy - L.y) > 12);
    if (far.length){ const rm = pick(far, 'rise'); if (A.spawnAt(rm)){ run.risen = (run.risen || 0) + 1; tally('rise'); A.log(run, 'The tide turns under the isle, and somewhere in the bones the dead stand up again.', 'warn'); } } }
  if (u === 'thaw' && run.floorIdx > 0 && run.thawFor !== run.floorIdx){ run.thawFor = run.floorIdx; const L = A.leaderOf(), far = run.d.rooms.filter(rm => rm.type !== 'entrance' && rm.type !== 'boss' && Math.hypot(rm.cx - L.x, rm.cy - L.y) > 10);
    let n = 0; for (let i = 0; i < UQ.thaw && far.length; i++) if (A.spawnAt(far[hashSeed(run.seed, run.floorIdx, 'thaw', i) % far.length])) n++;
    tally('thaw'); if (n) A.log(run, 'Torchlight on the ice: ahead, the dead of the old war begin to thaw.', 'warn'); }
}
/* the walls a floor is drawn in: the Deepbreak's lower floors the Mattock Kings' */
export const uniqueSet = run => uniqueOf(run) === 'deepbreak' && run.floorIdx >= 2 ? 'karrow' : null;
