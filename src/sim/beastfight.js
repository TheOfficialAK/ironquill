/* A great beast in a fight (iq-m5-277, M6.2; the M6 design's choices 9, 10 and 12): its own moves on their own timers,
   each warned on the ground before it lands (read and dodged like any marked ground, sim/run.js zoneStep), a mend that a
   bash or a stun cuts short, a pack called in, a flight to the back line; and the party falling back when the fight turns
   (choice 10 as amended: "the party can fall back at a cost; the beast heals and remembers them"). Played inside a scene
   (sim/run.js sceneFoe and sceneCore call beastAct and beastTick through the api A), so it is seeded and replays exactly.
   Nothing kills outright: a hero caught is knocked down, never lost.
   A: {zone(z), cast(f, name, dur, inter, done), log(text, kind), spawn(kind, x, y), move(e, x, y, spd), standing(),
       dist(a, b), r(), t, ev(e), exit(f), zoneStep()} */
import { KINDS, PACK_FOE } from './beastdata.js';

/* each move: what it is called, the first time it may come and how often after (s), its warning (s), its share of a
   hero's health (pct), its shape, how it is drawn (fx: view/foefx.js FOE_FX) and what the chronicle says */
export const MOVES = {
  charge:   {name: 'Gore Charge', first: 6, cd: 15, warn: 1.5, pct: .3, shape: 'line', w: 1.7, fx: 'charge', dash: true, say: '{b} lowers its head and paws the ground at {h}. Out of the line!'},
  quills:   {name: 'Quill Storm', first: 11, cd: 18, warn: 1.7, pct: .22, shape: 'ring', r: 3.2, fx: 'stomp', say: '{b} shakes its back: a storm of quills is coming. Get clear of it!'},
  howl:     {name: 'The Pack Howl', first: 8, cd: 30, call: 2, say: '{b} throws back his head and howls: his pack comes running.'},
  pounce:   {name: 'Pounce', first: 5, cd: 12, warn: 1.2, pct: .28, shape: 'line', w: 1.4, fx: 'charge', dash: true, back: true, say: '{b} crouches, eyes on {h}. Pounce!'},
  venom:    {name: 'Venom Spit', first: 5, cd: 13, warn: 1.4, pct: .24, shape: 'line', w: 1.5, fx: 'gloom_lash', say: '{b} rears and spits venom at {h}. Out of the line!'},
  coil:     {name: 'Crushing Coil', first: 10, cd: 16, warn: 1.3, pct: .34, shape: 'spot', r: 1.4, fx: 'ltburst', say: '{b} gathers its coils round {h}. Move!'},
  stamp:    {name: 'Quake', first: 8, cd: 16, warn: 1.8, pct: .3, shape: 'ring', r: 3.4, fx: 'slam', say: '{b} rears up: the ground is about to break round it. Back!'},
  tusks:    {name: 'Tusk Sweep', first: 5, cd: 12, warn: 1.4, pct: .3, shape: 'line', w: 2, len: 5, fx: 'sweep', say: '{b} swings its head low at {h}. Out of the sweep!'},
  dive:     {name: 'Dive', first: 9, cd: 17, warn: 2, pct: .32, shape: 'spot', r: 2.1, fx: 'gslam', dash: true, back: true, say: '{b} takes to the air over {h}. It is coming down!'},
  gale:     {name: 'Wing Gale', first: 13, cd: 19, warn: 1.5, pct: .18, shape: 'line', w: 2.8, len: 7, fx: 'sweep', say: '{b} beats its wings: a gale down the line at {h}!'},
  roots:    {name: 'Rising Roots', first: 7, cd: 14, warn: 1.6, pct: .22, shape: 'spots', r: 1.25, n: 3, fx: 'sylvan_burst', say: 'Roots stir under the party\'s feet as {b} stamps. Step off the marked ground!'},
  mend:     {name: 'Green Mending', first: 20, cd: 28, cast: 3, heal: .1, below: .75, say: '{b} lowers its crown and draws the green into its wounds. Cut it short!'},
  ashbreath: {name: 'Ash Breath', first: 6, cd: 14, warn: 1.8, pct: .34, shape: 'line', w: 2.2, len: 7, fx: 'firebreath', ash: 3, say: '{b} draws in a breath that glows in its throat, at {h}. Out of the line!'},
  breath:   {name: 'Dragonfire', first: 6, cd: 13, warn: 1.9, pct: .38, shape: 'line', w: 2.4, len: 8, fx: 'firebreath', ash: 4, say: '{b} draws breath, its throat glowing like a forge, at {h}. Out of the fire\'s path!'},
  wing:     {name: 'Wing Buffet', first: 12, cd: 16, warn: 1.5, pct: .25, shape: 'ring', r: 3.2, fx: 'stomp', say: '{b} spreads its wings to beat the ground about it. Back!'},
  // the north's four elder beasts' own (N-ELD, R8): each its two, drawn in view/foefx.js by the existing looks
  horncrash: {name: 'Horn Crash', first: 6, cd: 14, warn: 1.6, pct: .32, shape: 'line', w: 2, len: 6, fx: 'charge', dash: true, say: '{b} lowers his great horns at {h} and comes down the slope. Out of his line!'},
  rockfall: {name: 'Rockfall', first: 11, cd: 18, warn: 1.8, pct: .24, shape: 'spots', r: 1.4, n: 3, fx: 'rockfall', say: '{b} crashes his horns into the rock above: stones are coming down. Off the marked ground!'},
  snowslide: {name: 'Snowslide', first: 10, cd: 18, warn: 1.9, pct: .26, shape: 'line', w: 3, len: 7, fx: 'sweep', say: '{b} heaves the drifts with its tusks: a wall of snow is coming at {h}. Out of its path!'},
  antlers: {name: 'Antler Sweep', first: 5, cd: 12, warn: 1.3, pct: .28, shape: 'line', w: 2.2, len: 5, fx: 'sweep', say: '{b} swings its vast antlers low at {h}. Out of the sweep!'},
  thunder: {name: 'Thunder Call', first: 9, cd: 16, warn: 1.7, pct: .26, shape: 'spots', r: 1.3, n: 3, fx: 'bolt', say: 'Lightning crackles between {b}\'s tines: it is calling the storm down. Off the marked ground!'},
  breaker: {name: 'The Breaker', first: 8, cd: 15, warn: 1.8, pct: .3, shape: 'line', w: 3, len: 8, fx: 'wake', say: '{b} rears up out of the water and brings a breaker down at {h}. Out of its path!'},
  // the four lesser beasts of 2 Dec (docs/designs/beasts-more.html, 2A): three new, each warned on the ground and answered by
  // more than one calling, and two calls of the howl's kind under the beast's own name
  carrion:  {name: 'Carrion Cloud', first: 7, cd: 15, warn: 1.5, pct: .14, shape: 'spots', r: 1.5, n: 3, fx: 'gloom_lash', ash: 4, rot: true, say: '{b} shakes the rot from its wings over the party: where it lands it will fester. Step out of it, or a healer cleanses it!'},
  shellup:  {name: 'Shell Up', first: 9, cd: 17, shell: 4.5, say: '{b} draws into its shell: blows glance off it. A bash or a heavy blow will tip it open!'},
  websnare: {name: 'Web Snare', first: 8, cd: 16, warn: 1.4, pct: .06, shape: 'spots', r: 1.2, n: 2, fx: 'ltburst', web: 3.5, say: '{b} flings web over the party\'s feet. Off the marked ground, or a friend must cut you free!'},
  denroar:  {name: 'Den Roar', first: 10, cd: 99, call: 2, foe: 'rt_cub', once: true, say: '{b} rears and roars down the ravine: two half-grown cubs come crashing out to her.'},
  brood:    {name: 'Hatch the Brood', first: 12, cd: 99, call: 3, foe: 'rt_spiderling', once: true, say: '{b} splits her egg-sac on the ground: spiderlings pour out over the web.'},
  // the phoenix's own (iq-m5-337e, P7 A): fire moves, damped a little by rain or snow (PHX_FIGHT.damp); each drawn as its own
  // in view/foefx.js (ashring, emberfall, featherfall; iq-m5-353)
  ashwings: {name: 'Ash Wings', first: 6, cd: 14, warn: 1.6, pct: .22, shape: 'ring', r: 3.3, fx: 'ashring', fire: true, dim: 2.2, say: '{b} beats its wings round itself: a ring of burning ash is coming. Get clear of it!'},
  emberdive: {name: 'Ember Dive', first: 9, cd: 16, warn: 2, pct: .3, shape: 'spot', r: 2, fx: 'emberfall', fire: true, dash: true, back: true, ash: 2, say: '{b} climbs into the sky over {h}: its shadow marks where it will fall. Move!'},
  haze:     {name: 'Heat Haze', first: 12, cd: 22, haze: {r: 3.6, dur: 7}, fire: true, say: 'The air round {b} shimmers with heat: shots and spells from inside it will go wide. Step out of it!'},
  firestorm: {name: 'Firestorm', first: 16, cd: 24, warn: 1.8, pct: .2, shape: 'storm', r: 1.5, waves: 3, gap: 1.1, fx: 'featherfall', fire: true, ash: 1.6, cast: 1.4, say: '{b} hangs in the air and the sky about it catches: feathers of fire are coming down in waves. Off the marked ground!'},
  rebirth:  {name: 'Rebirth from Flame', rebirth: true, say: '{b} falls burning into a pyre of its own fire. Strike the pyre, or it rises strong!'}};
/* the phoenix in a fight (P7 A): its pyre (Rebirth from Flame, once a fight at a fifth of its health: for `secs` it cannot fall,
   the harm done to the pyre counted, and it rises with `hi` of its health less as the pyre is struck, never under `lo`), its
   Heat Haze and Ash Wings' dimmed sight (a shot or a spell from inside goes wide `wide` and `dimWide` of the time), and the
   day's rain or snow damping its fire moves (`damp`) */
/* the Ironshell's Shell Up (2A): it takes `k` of a blow while drawn in; a stun, a bash or one blow past `tip` of its health
   tips it, and it lies open a moment (`open` s) taking `openK` more */
export const SHELL = {k: .25, tip: .035, open: 2.5, openK: 1.25};
export const PHX_FIGHT = {at: .2, secs: 4, hi: .5, lo: .25, soak: .18, wide: .5, dimWide: .3, damp: .9};

/* the fall back (choice 10): when the fight has turned (a third of the party or fewer on its feet while the beast still
   has much of its health) the Company breaks off and carries its fallen back the way it came; the beast lets them go,
   heals and remembers them (sim/beasts.js) */
export const FALLBACK = {standing: 1/3, beastAbove: .35, after: 20};

/* more hunters, a harder beast (the user, 13 Nov: "soften slightly": four alone about half, eight very likely but never
   certain): past four in the fight a beast's health and blows grow a little with each hunter more, so the squads called
   in help a great deal without making it a sure thing; giants beyond a dungeon keep their own strength */
/* every party joining, a harder beast still (iq-m5-330, the user: "the challenge scales up behind the scenes with every party
   joining"): past the first party in the fight (the Company, a squad, another guild's party) its health and blows grow a
   little more with each, a few parties at most; with MANY above, more hands keep helping, each less than the last, and it
   is never a sure thing (sim/hunts.js huntOdds says the odds in words) */
export const PARTIES = {hp: .06, dmg: .03, most: 6};
export const MANY = {from: 4, past: .35, lesser: {hp: 1.2, dmg: .25}, elder: {hp: .3, dmg: .05}, great: {hp: .1, dmg: 0}};      /* by tier: a lesser beast is far behind eight hunters, the dragon close to them */

/* a beast's fight state, set up as the scene begins (sim/run.js newScene, for a foe of a beast's kind) */
export function beastDress(run, f, kind, o){
  const K = KINDS[kind]; o = o || {};
  f.great = true; f.wb = kind; f.tint = null;      /* (drawn in its own colours: no element's wash over the art) */ f.tm = {}; f.cast = null; f.called = 0;
  f.moves = (o.moves || (K && K.moves) || ['stamp', 'tusks']).filter(m => MOVES[m]);
  f.answer = o.answer || null;
  const L = o.learned || 0, M = o.remember || 0;
  const hk = (1 + .08*Math.min(3, L))*(1 + .06*Math.min(4, M)), dk = (1 + .04*Math.min(3, L))*(1 + .04*Math.min(4, M));
  const more = K ? Math.max(0, (run.heroes || []).length - MANY.from)/MANY.from : 0, MT = (K && MANY[K.tier]) || {hp: 0, dmg: 0};      /* (hunters past four, in fours) */
  const pp = K ? Math.min(PARTIES.most, Math.max(0, (o.parties || 1) - 1)) : 0;      /* (parties past the first) */
  const m1 = Math.min(1, more), m2 = Math.max(0, more - 1)*MANY.past;      /* (past eight each four more counts less, so a full field of sixteen still helps: iq-m5-330; up to eight as before) */
  f.maxHp = f.hp = Math.round(f.maxHp*hk*(1 + MT.hp*(m1 + m2))*(1 + PARTIES.hp*pp)); f.scale = (f.scale || 1)*dk*(1 + MT.dmg*(m1 + m2))*(1 + PARTIES.dmg*pp);
  if (o.ret){ f.maxHp = f.hp = Math.round(f.maxHp*o.ret); }      // its retinue fights beside it: the beast itself a little the lesser, so the fight as a whole holds (AL-RET)
  if (o.em > 1){ f.maxHp = f.hp = Math.round(f.maxHp*o.em); f.scale = (f.scale || 1)*(1 + (o.em - 1)*.5); }      // Alastair beside them: the beast or giant hardier for it (sim/emeritus.js)
  if (o.hpLeft != null && o.hpLeft < 1) f.hp = Math.max(1, Math.round(f.maxHp*o.hpLeft));      // (never: a beast heals between hunts; kept for a test)
  f.mvName = o.names || (K && K.names) || null;
  if (f.moves.includes('rebirth')){ f.pyreOK = true; f.reborn = false; }      // the phoenix's pyre, once a fight (iq-m5-337e)
  // one turn at half health (R10c, 9A): a roar, its held-back third move, its retinue's lieutenant in; never the phoenix or the dragon (their own)
  if (!f.moves.includes('rebirth') && !(K && K.great) && kind !== 'dragon'){ f.turnAt = BEAST_TURN.at;
    f.held = f.moves.length >= 3 ? f.moves.pop() : BEAST_TURN.third.find(m => !f.moves.includes(m)); }      // the phoenix's pyre, once a fight (iq-m5-337e)
  run.bt = {id: f.id, kind, name: f.name, fell: false, hpF: f.hp/f.maxHp, start: null};      /* (its name kept for the closing card once it has left the field, iq-m5-330c) */
}
const nameOf = f => f.name;
const fill = (s, f, h) => s.replace('{b}', nameOf(f)).replace('{h}', h ? h.name : 'them');
/* the beast's turn, before its blows (sim/run.js sceneFoe): true when it is busy with a move */
export function beastAct(run, f, H, tgt, A){
  if (!f.great || !f.alive) return false;
  if (run.bt && run.bt.fell) return true;      // (the Company is falling back: it lets them go)
  if (f.pyre){ pyreStep(run, f, A); return true; }
  if (f.shellT > A.t()){ if (f.stunT > A.t()) tipShell(run, f, A.log); else return true; }      // drawn into its shell: it waits it out (Shell Up)      // in its pyre: it cannot act, only burn and rise (iq-m5-337e)
  if (f.dash){ const D = f.dash; D.t -= .05; A.move(f, D.x, D.y, (f.k && f.k.speed || 1.6)*4.2); if (D.t <= 0 || A.dist(f, D) < .4) f.dash = null; return true; }
  if (f.cast){ f.cast.t -= .05; f.facing = tgt && (tgt.x - f.x - (tgt.y - f.y)) > 0 ? 1 : -1; if (f.cast.t <= 0){ const c = f.cast; f.cast = null; c.done(); } return true; }
  if (f.turnAt && f.hp < f.maxHp*f.turnAt){ beastTurn(run, f, A); return true; }
  for (const m of f.moves){ if (f.tm[m] == null) f.tm[m] = MOVES[m].first + A.r()*3; f.tm[m] -= .05*(A.fury ? A.fury() : 1); }      /* (the Great Hunt's six: its fury comes later, iq-m5-353) */
  const live = H.filter(h => !h.downed); if (!live.length) return false;
  for (const m of f.moves){ if (f.tm[m] > 0) continue; if (useMove(run, f, m, live, tgt, A)) return true; }
  return false;
}
/* a great beast's or giant's turn (R10c): a roar it cannot be stunned out of, then its third move and its retinue's lieutenant */
export const BEAST_TURN = {at: .5, cast: 2.2, third: ['stamp', 'tusks', 'charge']};
export function beastTurn(run, f, A){ f.turnAt = 0; const m = f.held; f.held = null;
  A.ev({type: 'phase', id: f.id, n: 2, stance: 'roar'}); A.log(`${f.name} throws back its head and roars: it turns!`, 'warn'); f.phK = 1.06;
  A.cast(f, 'The Roar', BEAST_TURN.cast, false, () => { if (m && MOVES[m] && !f.moves.includes(m)){ f.moves.push(m); f.tm[m] = 2; A.log(`${f.name} has a new move: ${mvName(f, m)}!`, 'warn'); }
    const lt = run.foes.find(q => q.alive && q.lt && q.retHold); if (lt){ lt.retHold = 0; A.log(`${lt.name} answers the roar and joins the fight.`, 'warn'); } }); }
const backOf = (f, H, A) => H.slice().sort((a, b) => A.dist(f, b) - A.dist(f, a))[0];
function mvName(f, m){ return (f.mvName && f.mvName[m]) || MOVES[m].name; }
const wetDay = run => { const w = run.d && run.d.wx; return w === 'rain' || w === 'storm' || w === 'snow' || w === 'sleet' || w === 'heavyrain' || w === 'drizzle'; };
function useMove(run, f, m, H, tgt, A){
  const M = MOVES[m], el = (f.k && f.k.el) || null, base = {kit: null, big: false, el: el === 'physical' ? null : el, kind: 'beast_' + m, fx: [M.fx || 'ltburst'], pct: (M.pct || 0)*(M.fire && wetDay(run) ? PHX_FIGHT.damp : 1)};
  if (M.rebirth) { f.tm[m] = 999; return false; }      // (never on a timer: its pyre comes when it falls to a fifth, sim/run.js hurt)
  if (M.shell){ f.tm[m] = M.cd + A.r()*3; f.shellT = A.t() + M.shell;
    A.ev({type: 'ltsig', key: 'shell', fx: ['shell'], id: f.id, x: f.x, y: f.y, dur: M.shell}); A.log(fill(M.say, f), 'warn'); return true; }
  if (M.haze){ f.tm[m] = M.cd + A.r()*3; f.haze = {x: f.x, y: f.y, r: M.haze.r, until: A.t() + M.haze.dur};
    A.ev({type: 'ltsig', key: 'haze', fx: ['heathaze', 'elburst'], id: f.id, x: f.x, y: f.y, el: 'fire', r: M.haze.r, dur: M.haze.dur}); A.log(fill(M.say, f), 'warn'); return true; }
  if (M.shape === 'storm'){ f.tm[m] = M.cd + A.r()*3;
    A.cast(f, mvName(f, m), M.cast || 1.2, false, () => { const live = H.filter(h => !h.downed).sort((a, b) => a.id - b.id);
      for (let w = 0; w < (M.waves || 3); w++) for (let i = 0; i < live.length && i < 4; i++){ const h = live[(i + w) % live.length], ox = ((w*7 + i*3) % 5 - 2)*.4, oy = ((w*5 + i*7) % 5 - 2)*.3;
        const z = A.zone(Object.assign({}, base, {shape: 'circle', x: h.x + ox, y: h.y + oy, r: M.r, t: M.warn + w*(M.gap || 1)})); if (z && M.ash){ z.ash = M.ash; z.ashPct = .025; } }
      A.ev({type: 'ltsig', key: m, fx: [M.fx], id: f.id, x: f.x, y: f.y, el: 'fire'}); });
    A.log(fill(M.say, f), 'warn'); return true; }
  if (M.call){ if (f.called >= 2 || (M.once && f.tm['_' + m])) { f.tm[m] = 99; return false; } f.called++; f.tm[m] = M.cd; if (M.once) f.tm['_' + m] = 1;
    A.cast(f, mvName(f, m), 1.2, false, () => { const S = run.d.spots || {end: run.d.raid.entry}, edge = S.cover || [S.end]; for (let i = 0; i < M.call; i++){ const p = edge[(i + f.called*3) % Math.max(1, edge.length)] || S.end; A.spawn(M.foe || PACK_FOE, p[0], p[1]); } A.ev({type: 'ltsig', key: 'call', fx: ['sylvan_call'], id: f.id, x: f.x, y: f.y}); });
    A.log(fill(M.say, f), 'warn'); return true; }
  if (M.cast){ if (f.hp > f.maxHp*M.below) return false; f.tm[m] = M.cd;
    A.cast(f, mvName(f, m), M.cast, true, () => { const n = Math.round(f.maxHp*M.heal); f.hp = Math.min(f.maxHp, f.hp + n); A.ev({type: 'ltsig', key: 'mend', fx: ['sylvan_mend'], id: f.id, x: f.x, y: f.y, n}); A.log(`${f.name} mends its wounds.`, 'bad'); });
    A.log(fill(M.say, f), 'warn'); return true; }
  const t = M.back ? backOf(f, H, A) : tgt && !tgt.downed ? tgt : H[0]; if (!t) return false;
  f.tm[m] = M.cd + A.r()*3;
  if (M.shape === 'ring'){ const z = A.zone(Object.assign(base, {shape: 'circle', x: f.x, y: f.y, r: M.r, t: M.warn})); if (z && M.dim) z.dim = M.dim; }
  else if (M.shape === 'spot'){ const z = A.zone(Object.assign(base, {shape: 'circle', x: t.x, y: t.y, r: M.r, t: M.warn})); if (z && M.ash){ z.ash = M.ash; z.ashPct = .03; } if (M.dash) f.dashTo = {x: t.x, y: t.y}; }
  else if (M.shape === 'spots'){ const pick = H.slice().sort((a, b) => a.id - b.id).slice(0, M.n || 2); for (const h of pick){ const z = A.zone(Object.assign({}, base, {shape: 'circle', x: h.x, y: h.y, r: M.r, t: M.warn})); if (z && M.ash){ z.ash = M.ash; z.ashPct = .025; if (M.rot) z.rot = true; } if (z && M.web) z.web = M.web; } }
  else { let dx = t.x - f.x, dy = t.y - f.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const len = M.len || Math.min(8, l + 1.6);
    const z = A.zone(Object.assign(base, {shape: 'line', x: f.x, y: f.y, dx, dy, len, w: M.w || 1.6, t: M.warn})); if (M.ash){ z.ash = M.ash; z.ashPct = .03; }
    if (M.dash) f.dashTo = {x: f.x + dx*Math.max(1, len - 1), y: f.y + dy*Math.max(1, len - 1)}; }
  A.cast(f, mvName(f, m), M.warn, false, () => { if (f.dashTo){ f.dash = Object.assign({t: .8}, f.dashTo); f.dashTo = null; } A.ev({type: 'ltsig', key: m, fx: [M.fx || 'ltburst'], id: f.id, x: t.x, y: t.y, el: base.el}); });
  A.log(fill(M.say, f, t), 'warn'); return true; }

/* the Ironshell tipped out of its shell (a stun, a bash or a heavy blow): it lies open a moment */
export function tipShell(run, f, log){ f.shellT = 0; f.tipT = run.t + SHELL.open; run.events.push({type: 'ltsig', key: 'tipped', fx: ['ltburst'], id: f.id, x: f.x, y: f.y});
  if (log) log(`${f.name} is tipped half over: it lies open!`, 'gold'); }
/* how much of a blow lands on a shelled or tipped Ironshell (sim/run.js hurt); a heavy blow tips it */
export function shellK(run, tgt, amount, kind, log){
  if (tgt.shellT > run.t){ if (amount > tgt.maxHp*SHELL.tip || kind === 'bash'){ tipShell(run, tgt, log); return SHELL.openK; } return SHELL.k; }
  return tgt.tipT > run.t ? SHELL.openK : 1; }
/* every tick of a beast's fight (sim/run.js sceneCore): the marked ground, the pack when its master falls, the fall back */
export function beastTick(run, H, A){
  const B = run.bt; if (!B) return; const f = run.foes.find(q => q.id === B.id), S = run.scene;
  if (run.zones.length) A.zoneStep();
  if (B.start == null) B.start = A.t();
  if (f){ B.hpF = Math.max(0, f.hp/f.maxHp); if (!f.alive) B.hpF = 0; }
  if (!S) return;      /* (at the hall's gate, sim/run.js MONRAID: nobody falls back from their own hall, and the raid sees to the pack) */
  // its master down: the pack breaks and runs
  if (f && !f.alive) for (const q of run.foes) if (q.alive && q.packOf === f.id && !q.fleeing){ q.fleeing = true; q.exit = A.exit(q); }
  // the fall back: the party gives way while it still can carry its fallen
  if (f && f.alive && !B.fell && S.phase === 'fight' && A.t() - B.start > FALLBACK.after){
    const all = run.heroes.length, up = H.filter(h => !h.downed).length;
    if (up > 0 && up <= Math.max(1, Math.floor(all*FALLBACK.standing)) && B.hpF > FALLBACK.beastAbove){ B.fell = true; S.lost = true; S.fellBack = true;
      f.cast = null; f.dash = null; run.zones.length = 0; f.fleeing = true; f.exit = A.exit(f);
      for (const q of run.foes) if (q.alive && q !== f){ q.fleeing = true; q.exit = A.exit(q); }
      A.log(`The fight has turned. The Company falls back, carrying its fallen, and ${f.name} lets them go.`, 'bad'); } }
}
/* what the scene's result keeps of the beast (sim/run.js finishScene): its health left, whether the Company fell back */
export const beastOut = run => run.bt ? {kind: run.bt.kind, hpF: Math.round(run.bt.hpF*100)/100, fell: !!run.bt.fell, rank: rankOf(run)} : null;
/* the fight's ranking (the user, 14 Nov: "Damage, plus a healer's prize"): every hero who stood in it with the harm they did the
   beast and the healing they gave, by name, most first; read from the fight's own tallies (sim/run.js hurt, beastHeals) */
export const RANK = {top: 5};
export function rankOf(run){ const B = run.bt, D = B.dealt || {}, Hl = B.healed || {}, name = id => { const h = run.heroes.find(q => q.id === +id); return h && !h.emeritus ? h.name : undefined; };      /* (the Master Emeritus is never ranked for a prize) */
  const dealt = Object.entries(D).map(([id, n]) => [name(id), Math.round(n)]).filter(([n, v]) => n && v > 0).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const healed = Object.entries(Hl).map(([id, n]) => [name(id), Math.round(n)]).filter(([n, v]) => n && v > 0).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const all = dealt.reduce((s, x) => s + x[1], 0), w = new Map();
  for (const [n, v] of dealt.concat(healed)) w.set(n, (w.get(n) || 0) + v);      /* (each hero's work, harm and healing: the haul is shared by it, the owner, 14 Dec) */
  return {dealt: dealt.slice(0, RANK.top), healed: healed.slice(0, 1), all, work: [...w].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))}; }
/* how much of a blow a beast that learned takes (choice 8b): less of the kind that felled the last of it */
export function answerK(tgt, src, kind){ const a = tgt.answer; if (!a || !src || src.team !== 0) return 1;
  const ranged = kind === 'shot', spell = kind === 'fire' || kind === 'frost' || kind === 'shadow' || kind === 'holy' || kind === 'poison' || kind === 'spell';
  return (a === 'shot' && ranged) || (a === 'spell' && spell) || (a === 'melee' && !ranged && !spell && kind !== 'mech') ? .85 : 1; }

/* ------------------------------------------------------------------ the phoenix's pyre and haze (iq-m5-337e, P7 A) */
/* the blow that would take a phoenix under a fifth (sim/run.js hurt, before its health falls): stopped at the fifth, and it
   falls into its pyre; once in it, every blow is the pyre's (counted, its health untouched). Returns the harm that lands */
export function pyreTake(run, f, dmg, log){
  if (!f.pyreOK) return dmg;
  if (f.pyre){ f.pyre.dealt += dmg; return 0; }
  if (f.reborn || f.hp - dmg >= f.maxHp*PHX_FIGHT.at) return dmg;
  const floor = Math.round(f.maxHp*PHX_FIGHT.at), land = Math.max(0, f.hp - floor);
  f.reborn = true; f.cast = null; f.dash = null; f.dashTo = null; f.haze = null; f.pyre = {t: PHX_FIGHT.secs, dealt: 0, at: run.t};
  run.events.push({type: 'ltsig', key: 'pyre', fx: ['pyrefall', 'shell'], id: f.id, x: f.x, y: f.y, el: 'fire', dur: PHX_FIGHT.secs});
  if (run.bt){ run.bt.pyre = (run.bt.pyre || 0) + 1; }
  if (log) log(MOVES.rebirth.say.replace('{b}', f.name), 'warn');
  return land; }
function pyreStep(run, f, A){ const P = f.pyre; P.t -= .05; if (P.t > 0) return;
  const k = Math.min(1, P.dealt/(f.maxHp*PHX_FIGHT.soak)), share = PHX_FIGHT.hi - (PHX_FIGHT.hi - PHX_FIGHT.lo)*k, n = Math.max(1, Math.round(f.maxHp*share) - f.hp);
  f.hp = Math.min(f.maxHp, f.hp + n); f.pyre = null; if (run.bt){ run.bt.rose = (run.bt.rose || 0) + 1; run.bt.riseK = Math.round(share*100)/100; }
  A.ev({type: 'heal', x: f.x, y: f.y, n, id: f.id}); A.ev({type: 'ltsig', key: 'rise', fx: ['phxrise', 'elburst'], id: f.id, x: f.x, y: f.y, el: 'fire'});
  A.log(k >= .99 ? `${f.name} rises from its pyre, but the party beat the fire down: it comes back weak.` : k > .4 ? `${f.name} rises from its pyre, smaller than it was.` : `${f.name} rises from its pyre, blazing.`, k > .4 ? 'gold' : 'bad'); }
/* does a hero's shot or spell go wide (sim/run.js hurt): from inside a phoenix's Heat Haze, or with sight dimmed by Ash Wings;
   from the fight's own stream, so the fight replays the same */
const SHOTS = new Set(['shot', 'fire', 'frost', 'shadow', 'holy', 'poison', 'spell', 'storm']);
export function goesWide(run, hero, kind){
  if (!SHOTS.has(kind)) return false; let p = 0;
  for (const f of run.foes) if (f.haze && f.alive && f.haze.until > run.t && Math.hypot(hero.x - f.haze.x, hero.y - f.haze.y) < f.haze.r){ p = PHX_FIGHT.wide; break; }
  if (hero.dimT > run.t) p = Math.max(p, PHX_FIGHT.dimWide);
  return p > 0 && run.r() < p; }
