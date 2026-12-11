/* The epic quests' foes in a fight (E4; docs/designs/epic-quests.md, "The monster builder"). The four families' tricks
   (sim/monsters.js FAMILIES[].trait, each costed by its x in statsFor, so a monster still costs what its slot did) and
   the four great beasts' own moves, played from sim/run.js through the small api it hands in (epicApi), so nothing here
   reaches into the run's own helpers and the run's file stays as it was but for four hooks:
     famTrait (a family's trick, each tick a built monster acts), hurt (what a blow does, epicHurt), bossAct (a great
     beast's own moves, greatStep) and the sleepers of spawnMonster (the Rimeborn hidden in the snow, as the wights sleep).
   crag:  the crag beasts come from above: a snow cat or a crag wolf leaps down on a hero standing apart (once, as it
          first closes); a ram or a drake butts a hero back a pace or two into a drift (never off a cliff: only onto
          ground the hero could walk), snow to the knees for a breath (a chill).
   dark:  the Lightless come to noise: one fighting calls the others of its kind near by out of the dark (not so far
          when the party moves quietly: a rogue or a ranger with it), and they shy from bright light: their blows land a
          fifth softer on a hero close to a light (a mage, a cleric or a paladin, or the party's lanterns, run.lantern).
   rot:   the Blight's rot spreads where its big ones stand (a patch of rotting ground that burns a while); fire hurts
          them more (FAMILIES.blight.weak) and so do blessings (a paladin's or a cleric's blows, a fifth more).
   rime:  every blow of the Rimeborn leaves rime on the hero; at four a hero is frozen stiff for a breath (a long chill);
          it melts off slowly, and at once in the Paladin's aura or beside a mage's fire; their big ones raise a gust of
          whiteout that slows everyone round them. Some lie hidden in the snow until someone passes (run.js spawnMonster).
   Plain words in the chronicle, never dice jargon. Every random draw from the run's own monster stream (run.mr), so a
   contract without these foes draws nothing here and replays as it always did. */
import { passable, los } from './path.js';
import { isTank } from './classes.js';

export const EPIC_TRAITS = new Set(['crag', 'dark', 'rot', 'rime']);
export const EF = {
  pounce: {r: 6, hp: .06},                       // a leap from above: the hero must be within r and in sight; its blow lands a share of health
  butt: {cd: 10, r: 1.7, push: 1.6, chill: 1.5, pct: .07},
  noise: {cd: 6, r: 8.5, quiet: 5, log: 10},    // the call to its kin: how far it carries, how far when the party moves quietly
  shy: {k: .8, r: 3.2, lantern: 4.6},           // how hard their blows land near a light, and how near
  rot: {cd: 11, r: 1.35, t: 1.6, ash: 4, ashPct: .018, pct: .05},
  bless: 1.2,                                    // a paladin's or a cleric's blow on the Blight
  rime: {max: 4, melt: 5, k: .04, stiff: 2.4, lift: 3.2, gust: {cd: 12, r: 2.2, chill: 1.4}},
  hide: .5                                       // the share of the Rimeborn's front line hidden in the snow (as a wight's niche)
};
const share = (k, f, heroes, c) => { const hit = (k.dmg[0] + k.dmg[1])/2*f.scale, mh = heroes.reduce((q, h) => q + h.maxHp, 0)/Math.max(1, heroes.length); return Math.max(.02, Math.min(c, hit*1.4/mh)); };
const QUIET = ['rogue', 'ranger'], LIGHT = ['mage', 'cleric', 'paladin'];
/* a step along (dx, dy) from (x, y) onto ground a hero could walk, up to len paces (never into a wall, a chasm or water) */
function pushTo(run, A, x, y, dx, dy, len){ let bx = x, by = y;
  for (let s = .25; s <= len + 1e-6; s += .25){ const nx = x + dx*s, ny = y + dy*s; if (!passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) || A.solidAt(run, nx, ny) || (run.d.chasm && run.d.chasm[Math.floor(ny)*run.d.W + Math.floor(nx)])) break; bx = nx; by = ny; }
  return [bx, by]; }
/* the family's trick; true when it spent its tick on it (as run.js famTrait) */
export function epicTrait(run, f, k, heroes, tgt, A){
  const T = k.trait, d = tgt ? A.dist(f, tgt) : 99;
  if (T === 'crag' && !f.pounced && tgt && (f.role === 'skirmisher') && d < EF.pounce.r && d > 1.6 && los(run.d, f.x, f.y, tgt.x, tgt.y)){ f.pounced = true;
    const lone = heroes.slice().sort((a, b) => heroes.reduce((q, o) => q + A.dist(o, b), 0) - heroes.reduce((q, o) => q + A.dist(o, a), 0)).find(h => A.dist(f, h) < EF.pounce.r && los(run.d, f.x, f.y, h.x, h.y)) || tgt;
    const ang = Math.atan2(f.y - lone.y, f.x - lone.x); let land = null;
    for (const a of [0, .7, -.7, 1.4, -1.4]){ const nx = lone.x + Math.cos(ang + a)*.85, ny = lone.y + Math.sin(ang + a)*.85; if (passable(run.d, Math.floor(nx), Math.floor(ny), run.gateOpen) && !A.solidAt(run, nx, ny)){ land = [nx, ny]; break; } }
    if (!land) return false;
    run.events.push({type: 'pounce', x: f.x, y: f.y, tx: land[0], ty: land[1], id: f.id}); f.x = f.px = land[0]; f.y = f.py = land[1]; f.path = null; f.target = lone; f.anim.cast = .5;
    A.hurt(run, f, lone, lone.maxHp*share(k, f, heroes, EF.pounce.hp), 'mech');
    A.log(run, `${f.name} drops from the rocks above onto ${lone.name}!`, 'warn'); return true; }
  f.famCD = (f.famCD == null ? 4 + run.mr.range(0, 4) : f.famCD) - A.DT;
  if (T === 'dark' && tgt && d < 2.2 && !(f.noiseT > run.t)){ f.noiseT = run.t + EF.noise.cd;
    const reach = run.heroes.some(h => h.alive && (QUIET.includes(h.cls) || (h.pwK && h.pwK.quiet))) ? EF.noise.quiet : EF.noise.r; let n = 0;      // (a rogue or ranger, or the Quiet Staff, iq-m5-219)
    for (const o of run.foes) if (o.alive && !o.aware && !o.boss && !o.kit && o.k && o.k.trait === 'dark' && A.dist(o, f) < reach){ o.aware = true; o.dormant = false; o.target = tgt; n++; }
    if (n && (!run.noiseLog || run.t - run.noiseLog > EF.noise.log)){ run.noiseLog = run.t; A.log(run, `The noise of the fight carries: ${n > 1 ? 'more of the Lightless come' : 'another of the Lightless comes'} out of the dark.`, 'warn'); }
    return false; }
  if (f.famCD > 0 || !tgt) return false;
  if (T === 'crag' && f.role === 'brute' && d < EF.butt.r){ f.famCD = EF.butt.cd; f.anim.cast = .5;
    let dx = tgt.x - f.x, dy = tgt.y - f.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const [nx, ny] = pushTo(run, A, tgt.x, tgt.y, dx, dy, EF.butt.push); if (Math.hypot(nx - tgt.x, ny - tgt.y) > .2){ tgt.x = tgt.px = nx; tgt.y = tgt.py = ny; tgt.path = null; }
    tgt.chill = Math.max(tgt.chill || 0, EF.butt.chill); A.hurt(run, f, tgt, tgt.maxHp*share(k, f, heroes, EF.butt.pct), 'mech');
    run.events.push({type: 'drift', id: tgt.id, x: tgt.x, y: tgt.y});
    A.log(run, `${f.name} butts ${tgt.name} off their feet into the snow.`, 'warn'); return true; }
  if (T === 'rot' && (f.role === 'brute' || f.role === 'healer' || f.role === 'summoner') && d < 3.5){ f.famCD = EF.rot.cd + run.mr.range(0, 2); f.anim.cast = .6;
    A.addZone(run, {kind: 'blast', fx: 'rotpatch', rot: true, shape: 'circle', x: f.x, y: f.y, r: EF.rot.r, t: EF.rot.t, pct: share(k, f, heroes, EF.rot.pct), ash: EF.rot.ash, ashPct: EF.rot.ashPct, el: 'poison'});
    if (!run.rotLog || run.t - run.rotLog > 8){ run.rotLog = run.t; A.log(run, `Rot spreads over the ground round ${f.name}. Step out of it!`, 'warn'); } return true; }
  if (T === 'rime' && f.role === 'brute' && d < EF.rime.gust.r){ f.famCD = EF.rime.gust.cd; f.anim.cast = .6;
    for (const h of heroes) if (A.dist(f, h) < EF.rime.gust.r) h.chill = Math.max(h.chill || 0, EF.rime.gust.chill);
    run.events.push({type: 'shout', x: f.x, y: f.y, el: 'frost'}); A.log(run, `${f.name} whirls up a gust of whiteout: the heroes round it are slowed in the snow.`, 'warn'); return true; }
  f.famCD = 2; return false;
}
/* a hero close to a light (the shy Lightless) */
export function lit(run, h, A){ const r = run.lantern ? EF.shy.lantern : EF.shy.r; return run.heroes.some(o => o.alive && !o.downed && LIGHT.includes(o.cls) && A.dist(o, h) < r) || (!!run.lantern && h.alive); }
/* what a blow does on these families, as a factor on the amount (run.js hurt, before armour): the Lightless shy from
   light, the Blight hurt by blessings, the Rimeborn's rime; after: rime laid on the hero (epicAfter). A great beast
   tunnelling is under the rock (no blow reaches it) */
export function epicHurt(run, src, tgt, kind, A){
  if (tgt.under) return 0;
  let k = 1;
  if (src && src.k && src.k.trait === 'dark' && tgt.team === 0 && lit(run, tgt, A)) k *= EF.shy.k;
  if (src && src.team === 0 && tgt.k && tgt.k.trait === 'rot' && (src.cls === 'paladin' || src.cls === 'cleric')) k *= EF.bless;
  if (src && src.team === 0 && tgt.great === 'greyheart' && (src.cls === 'paladin' || src.cls === 'cleric')) k *= EF.bless;
  if (src && src.k && src.k.trait === 'rime' && tgt.team === 0 && tgt.rime) k *= 1 + EF.rime.k*rimeOf(run, tgt, A);
  return k;
}
/* the rime on a hero now: it melts a stack every few seconds, at once in the Paladin's aura or by a mage's fire */
export function rimeOf(run, h, A){ const R = h.rime; if (!R) return 0;
  if (A.auraOn(run, h) > 0 || run.heroes.some(o => o.cls === 'mage' && o.alive && !o.downed && A.dist(o, h) < EF.rime.lift)){ if (R.n && (!run.meltLog || run.t - run.meltLog > 8)){ run.meltLog = run.t; A.log(run, `The rime on ${h.name} melts away${A.auraOn(run, h) > 0 ? ' in the Paladin\'s warmth' : ' by the mage\'s fire'}.`, 'gold'); } h.rime = null; return 0; }
  const melt = Math.floor((run.t - R.t)/EF.rime.melt); if (melt > 0){ R.n = Math.max(0, R.n - melt); R.t += melt*EF.rime.melt; }
  return R.n; }
export function epicAfter(run, src, tgt, dmg, A){
  if (!(dmg > 0) || !src || !src.k || src.k.trait !== 'rime' || tgt.team !== 0 || !tgt.alive) return;
  const n = rimeOf(run, tgt, A) + 1; tgt.rime = {n, t: (tgt.rime && tgt.rime.t) || run.t};
  if (n >= EF.rime.max){ tgt.rime = {n: 1, t: run.t}; tgt.chill = Math.max(tgt.chill || 0, EF.rime.stiff); run.events.push({type: 'frozen', id: tgt.id, x: tgt.x, y: tgt.y});
    if (!run.stiffLog || run.t - run.stiffLog > 6){ run.stiffLog = run.t; A.log(run, `The rime builds on ${tgt.name} until they are frozen stiff for a breath.`, 'bad'); } }
}
/* a sleeper's wake-up words (the Rimeborn hidden in the snow) */
export const WAKE_WORDS = {rime: n => `The snow heaves: ${n} rises out of the drift.`};

/* ------------------------------------------------------------------ the great beasts' own moves (sim/monsters.js
   GREAT_BEASTS[].own), each on its own timer on top of its frame; true when the beast spent its tick on one. e: the
   frame's enrage and signature factor on its moves (run.js bossAct) */
const spot = (run, A, x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen) && !A.solidAt(run, x, y);
function cluster(heroes, A, r){ let best = null, bn = 0; for (const h of heroes){ const n = heroes.filter(o => A.dist(o, h) < r).length; if (n > bn){ best = h; bn = n; } } return [best, bn]; }
export function greatStep(run, f, heroes, tgt, e, A){
  const sp = f.bspec, own = sp && sp.own; if (!own || !tgt) return false;
  f.great = sp.great;
  // the Gnawer under the rock: it surfaces where its marked ground lands
  if (f.under){ f.underT -= A.DT; if (f.underT > 0) return true;
    f.under = false; if (spot(run, A, f.surf[0], f.surf[1])){ f.x = f.px = f.surf[0]; f.y = f.py = f.surf[1]; } f.path = null; run.events.push({type: 'surface', id: f.id, x: f.x, y: f.y});
    A.log(run, `${f.name} bursts up out of the floor!`, 'warn'); return true; }
  if (run.zones.some(z => z.kit === f.kit && z.t > 0)) return false;      // never on top of its frame's own marked ground
  for (const o of own){ if (f.tm['g_' + o.key] == null) f.tm['g_' + o.key] = o.first; }
  const ready = own.find(o => f.tm['g_' + o.key] <= 0); if (!ready) return false;
  const K = 'g_' + ready.key, fx = [sp.great + '_' + ready.key], back = heroes.filter(h => !isTank(h));
  const line = (t, len, w, pct, el) => { let dx = t.x - f.x, dy = t.y - f.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; A.addZone(run, {shape: 'line', x: f.x, y: f.y, dx, dy, len: Math.min(len, l + 1), w, t: 1.3, pct: pct*e, kit: f.kit, big: true, kind: 'blast', fx, el}); };
  if (ready.key === 'dive'){ const far = heroes.slice().sort((a, b) => heroes.reduce((q, o) => q + A.dist(o, b), 0) - heroes.reduce((q, o) => q + A.dist(o, a), 0))[0] || tgt; f.tm[K] = ready.cd;
    A.addZone(run, {shape: 'circle', x: far.x, y: far.y, r: 1.2, t: 1.6, pct: .16*e, kit: f.kit, big: true, kind: 'blast', fx, follow: null});
    A.startCast(run, f, ready.name, 1.6, false, () => { const ang = Math.atan2(f.y - far.y, f.x - far.x), nx = far.x + Math.cos(ang)*1.1, ny = far.y + Math.sin(ang)*1.1; if (spot(run, A, nx, ny)){ f.x = f.px = nx; f.y = f.py = ny; f.path = null; } run.events.push({type: 'pounce', id: f.id, x: f.x, y: f.y}); });
    A.log(run, `${f.name} climbs into the wind and turns to dive on ${far.name}. Get clear!`, 'warn'); return true; }
  if (ready.key === 'gust'){ f.tm[K] = ready.cd;
    A.startCast(run, f, ready.name, 1.2, false, () => { for (const h of heroes){ if (A.dist(f, h) > 4.5) continue; let dx = h.x - f.x, dy = h.y - f.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
        const [nx, ny] = pushTo(run, A, h.x, h.y, dx, dy, 1.4); h.x = h.px = nx; h.y = h.py = ny; h.path = null; h.chill = Math.max(h.chill || 0, 1.2); A.hurt(run, f, h, h.maxHp*.05*e, 'mech'); }
      run.events.push({type: 'gust', id: f.id, x: f.x, y: f.y}); });
    A.log(run, `${f.name} beats its great wings: a gale throws the heroes back into the drifts.`, 'warn'); return true; }
  if (ready.key === 'tunnel'){ const [c] = cluster(heroes, A, 1.8); if (!c) return false; f.tm[K] = ready.cd;
    A.addZone(run, {shape: 'circle', x: c.x, y: c.y, r: 1.7, t: 2.2, pct: .15*e, kit: f.kit, big: true, kind: 'blast', fx});
    f.under = true; f.underT = 2.2; f.surf = [c.x, c.y]; f.anim.cast = .6; run.events.push({type: 'burrow', id: f.id, x: f.x, y: f.y});
    A.log(run, `${f.name} sinks into the rock. The floor shakes under ${c.name}: spread out!`, 'warn'); return true; }
  if (ready.key === 'cavein'){ f.tm[K] = ready.cd; const tg = heroes.slice().sort((a, b) => a.id - b.id).slice(0, 3);
    for (const h of tg) A.addZone(run, {shape: 'circle', x: h.x + run.mr.range(-.4, .4), y: h.y + run.mr.range(-.4, .4), r: 1.0, t: 1.8, pct: .1*e, kit: f.kit, big: true, kind: 'rockfall', fx});
    A.startCast(run, f, ready.name, 1.4, false, () => run.events.push({type: 'quake', id: f.id, x: f.x, y: f.y}));
    A.log(run, `${f.name} hammers the walls: the roof comes down in pieces!`, 'warn'); return true; }
  if (ready.key === 'gnash'){ if (A.dist(f, tgt) > 2.2) return false; f.tm[K] = ready.cd;
    const lit0 = lit(run, tgt, A); line(tgt, 2.6, 1.3, (lit0 ? .1 : .14), null); A.startCast(run, f, ready.name, 1.3, false, () => {});      // (it gathers itself while the ground is marked, then snaps: before, it moved on as if nothing came)
    A.log(run, lit0 ? `${f.name} snaps at ${tgt.name}, but flinches from the light.` : `${f.name} opens its grinding jaws at ${tgt.name}. Out of the way!`, 'warn'); return true; }
  if (ready.key === 'bloom'){ f.tm[K] = ready.cd;
    A.startCast(run, f, ready.name, 1.7, false, () => {}); for (const h of heroes.slice(0, 4)) A.addZone(run, {kind: 'blast', fx, rot: true, shape: 'circle', x: h.x, y: h.y, r: 1.1, t: 1.7, pct: .07*e, kit: f.kit, big: true, ash: 5, ashPct: .02, el: 'poison'});
    A.log(run, `The rot spreads out from ${f.name} in rings under the heroes.`, 'warn'); return true; }
  if (ready.key === 'thorns'){ const v = back.length ? back[run.mr.int(0, back.length - 1)] : tgt; f.tm[K] = ready.cd;
    f.anim.cast = .6; v.chill = Math.max(v.chill || 0, 2.4); A.hurt(run, f, v, v.maxHp*.06*e, 'mech'); run.events.push({type: 'web', id: v.id, fx});
    A.log(run, `Briars burst up round ${v.name} and close: they can barely move.`, 'bad'); return true; }
  if (ready.key === 'whiteout'){ f.tm[K] = ready.cd; f.under = true; f.underT = 2.6; f.surf = [f.x, f.y]; run.events.push({type: 'whiteout', id: f.id, x: f.x, y: f.y});
    for (const h of heroes){ const n = rimeOf(run, h, A) + 2; h.rime = {n: Math.min(EF.rime.max - 1, n), t: run.t}; A.hurt(run, f, h, h.maxHp*.04*e, 'mech'); }
    A.log(run, `${f.name} vanishes into a whiteout. Rime settles on every one of them.`, 'warn'); return true; }
  if (ready.key === 'gale'){ const v = back.length ? back[run.mr.int(0, back.length - 1)] : tgt; f.tm[K] = ready.cd; line(v, 6, 1.4, .12, 'frost'); A.startCast(run, f, ready.name, 1.3, false, () => {});
    A.log(run, `${f.name} drives an ice gale at ${v.name}. Out of the line!`, 'warn'); return true; }
  return false;
}
/* the tips' words (view/tips.js): each trick and each great beast */
export const EPIC_TIPS = {
  'trait:crag': {title: 'From above', what: 'Crag beasts drop from the rocks onto a hero standing apart, and their rams and drakes butt a hero into the snow.', forWhat: 'A hero alone at the back is the one a snow cat leaps on.', how: 'Keep the party close together on the ledges; the Steward\'s Charter edicts that hold a line help. A knocked hero is only slowed for a breath, never thrown off a cliff.', page: 'bestiary'},
  'trait:dark': {title: 'Noise and light', what: 'The Lightless come to the noise of a fight and shy from bright light.', forWhat: 'A loud fight brings more of them; their blows land softer on a hero close to a light.', how: 'Take a mage, a cleric or a paladin (their light), or lanterns in the Company\'s kit; a rogue or a ranger keeps the party\'s steps quiet so the noise carries less far.', page: 'bestiary'},
  'trait:rot': {title: 'The rot', what: 'The Blight\'s big ones leave rot spreading on the ground where they stand.', forWhat: 'Rotting ground burns whoever stays in it.', how: 'The heroes step out of it once they have read it; fire hurts the Blight more, and so do a paladin\'s and a cleric\'s blows.', page: 'bestiary'},
  'trait:rime': {title: 'Rime', what: 'Every blow of the Rimeborn leaves rime on a hero; at four the hero is frozen stiff for a breath.', forWhat: 'The longer a hero fights them unwarmed, the harder they are hit and the slower they get.', how: 'It melts off slowly by itself, and at once in the Paladin\'s aura or beside a mage. Some Rimeborn lie hidden in the snow until someone passes.', page: 'bestiary'}};
