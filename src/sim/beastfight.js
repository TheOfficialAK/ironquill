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
  wing:     {name: 'Wing Buffet', first: 12, cd: 16, warn: 1.5, pct: .25, shape: 'ring', r: 3.2, fx: 'stomp', say: '{b} spreads its wings to beat the ground about it. Back!'}};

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
  if (o.hpLeft != null && o.hpLeft < 1) f.hp = Math.max(1, Math.round(f.maxHp*o.hpLeft));      // (never: a beast heals between hunts; kept for a test)
  f.mvName = o.names || null;
  run.bt = {id: f.id, kind, name: f.name, fell: false, hpF: f.hp/f.maxHp, start: null};      /* (its name kept for the closing card once it has left the field, iq-m5-330c) */
}
const nameOf = f => f.name;
const fill = (s, f, h) => s.replace('{b}', nameOf(f)).replace('{h}', h ? h.name : 'them');
/* the beast's turn, before its blows (sim/run.js sceneFoe): true when it is busy with a move */
export function beastAct(run, f, H, tgt, A){
  if (!f.great || !f.alive) return false;
  if (run.bt && run.bt.fell) return true;      // (the Company is falling back: it lets them go)
  if (f.dash){ const D = f.dash; D.t -= .05; A.move(f, D.x, D.y, (f.k && f.k.speed || 1.6)*4.2); if (D.t <= 0 || A.dist(f, D) < .4) f.dash = null; return true; }
  if (f.cast){ f.cast.t -= .05; f.facing = tgt && (tgt.x - f.x - (tgt.y - f.y)) > 0 ? 1 : -1; if (f.cast.t <= 0){ const c = f.cast; f.cast = null; c.done(); } return true; }
  for (const m of f.moves){ if (f.tm[m] == null) f.tm[m] = MOVES[m].first + A.r()*3; f.tm[m] -= .05; }
  const live = H.filter(h => !h.downed); if (!live.length) return false;
  for (const m of f.moves){ if (f.tm[m] > 0) continue; if (useMove(run, f, m, live, tgt, A)) return true; }
  return false;
}
const backOf = (f, H, A) => H.slice().sort((a, b) => A.dist(f, b) - A.dist(f, a))[0];
function mvName(f, m){ return (f.mvName && f.mvName[m]) || MOVES[m].name; }
function useMove(run, f, m, H, tgt, A){
  const M = MOVES[m], el = (f.k && f.k.el) || null, base = {kit: null, big: false, el: el === 'physical' ? null : el, kind: 'beast_' + m, fx: [M.fx || 'ltburst'], pct: M.pct || 0};
  if (M.call){ if (f.called >= 2) { f.tm[m] = 99; return false; } f.called++; f.tm[m] = M.cd;
    A.cast(f, mvName(f, m), 1.2, false, () => { const S = run.d.spots, edge = S.cover || [S.end]; for (let i = 0; i < M.call; i++){ const p = edge[(i + f.called*3) % Math.max(1, edge.length)] || S.end; A.spawn(PACK_FOE, p[0], p[1]); } A.ev({type: 'ltsig', key: 'call', fx: ['sylvan_call'], id: f.id, x: f.x, y: f.y}); });
    A.log(fill(M.say, f), 'warn'); return true; }
  if (M.cast){ if (f.hp > f.maxHp*M.below) return false; f.tm[m] = M.cd;
    A.cast(f, mvName(f, m), M.cast, true, () => { const n = Math.round(f.maxHp*M.heal); f.hp = Math.min(f.maxHp, f.hp + n); A.ev({type: 'ltsig', key: 'mend', fx: ['sylvan_mend'], id: f.id, x: f.x, y: f.y, n}); A.log(`${f.name} mends its wounds.`, 'bad'); });
    A.log(fill(M.say, f), 'warn'); return true; }
  const t = M.back ? backOf(f, H, A) : tgt && !tgt.downed ? tgt : H[0]; if (!t) return false;
  f.tm[m] = M.cd + A.r()*3;
  if (M.shape === 'ring'){ A.zone(Object.assign(base, {shape: 'circle', x: f.x, y: f.y, r: M.r, t: M.warn})); }
  else if (M.shape === 'spot'){ A.zone(Object.assign(base, {shape: 'circle', x: t.x, y: t.y, r: M.r, t: M.warn})); if (M.dash) f.dashTo = {x: t.x, y: t.y}; }
  else if (M.shape === 'spots'){ const pick = H.slice().sort((a, b) => a.id - b.id).slice(0, M.n || 2); for (const h of pick) A.zone(Object.assign({}, base, {shape: 'circle', x: h.x, y: h.y, r: M.r, t: M.warn})); }
  else { let dx = t.x - f.x, dy = t.y - f.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const len = M.len || Math.min(8, l + 1.6);
    const z = A.zone(Object.assign(base, {shape: 'line', x: f.x, y: f.y, dx, dy, len, w: M.w || 1.6, t: M.warn})); if (M.ash){ z.ash = M.ash; z.ashPct = .03; }
    if (M.dash) f.dashTo = {x: f.x + dx*Math.max(1, len - 1), y: f.y + dy*Math.max(1, len - 1)}; }
  A.cast(f, mvName(f, m), M.warn, false, () => { if (f.dashTo){ f.dash = Object.assign({t: .8}, f.dashTo); f.dashTo = null; } A.ev({type: 'ltsig', key: m, fx: [M.fx || 'ltburst'], id: f.id, x: t.x, y: t.y, el: base.el}); });
  A.log(fill(M.say, f, t), 'warn'); return true; }

/* every tick of a beast's fight (sim/run.js sceneCore): the marked ground, the pack when its master falls, the fall back */
export function beastTick(run, H, A){
  const B = run.bt; if (!B) return; const f = run.foes.find(q => q.id === B.id), S = run.scene;
  if (run.zones.length) A.zoneStep();
  if (B.start == null) B.start = A.t();
  if (f){ B.hpF = Math.max(0, f.hp/f.maxHp); if (!f.alive) B.hpF = 0; }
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
export function rankOf(run){ const B = run.bt, D = B.dealt || {}, Hl = B.healed || {}, name = id => (run.heroes.find(h => h.id === +id) || {}).name;
  const dealt = Object.entries(D).map(([id, n]) => [name(id), Math.round(n)]).filter(([n, v]) => n && v > 0).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const healed = Object.entries(Hl).map(([id, n]) => [name(id), Math.round(n)]).filter(([n, v]) => n && v > 0).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const all = dealt.reduce((s, x) => s + x[1], 0);
  return {dealt: dealt.slice(0, RANK.top), healed: healed.slice(0, 1), all}; }
/* how much of a blow a beast that learned takes (choice 8b): less of the kind that felled the last of it */
export function answerK(tgt, src, kind){ const a = tgt.answer; if (!a || !src || src.team !== 0) return 1;
  const ranged = kind === 'shot', spell = kind === 'fire' || kind === 'frost' || kind === 'shadow' || kind === 'holy' || kind === 'poison' || kind === 'spell';
  return (a === 'shot' && ranged) || (a === 'spell' && spell) || (a === 'melee' && !ranged && !spell && kind !== 'mech') ? .85 : 1; }
