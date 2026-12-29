/* Big moments (the user, 28 Dec: "i like 1, 8, 4, 3"): when a master, a great beast or a lieutenant falls, somebody is
   saved at the last or the last one standing ends it, the fight slows for a breath and the view leans in on them, then
   both ease back to the game's own speed and his own view. In a dungeon, a watched scene and a raid; only what is on the
   screen, one switch in SETTINGS (view/saver.js BIG_SET). A finger on the screen has the view back at once.
   View only: a clock's pace and where the picture is taken from. The same seed gives the same fight. */
export const BIG = {k: .3, ease: .6, in: .45, out: .8, hand: .2, most: 3.4, low: .12, up: .2,
  kinds: {master: {t: 2.3, z: 1.4, near: 1.7, gap: 0}, last: {t: 1.9, z: 1.35, near: 1.6, gap: 0}, saved: {t: 1.7, z: 1.3, near: 1.5, gap: 45}, lt: {t: 1.5, z: 1.2, near: 1.25, gap: 10},
    horn: {t: 3.2, z: 1.4, near: 1.8, gap: 20, k: .5}, ride: {t: 5.4, z: 1.55, near: 2, gap: 8, k: .7}, charge: {t: 4.8, z: 1.61, near: 2.1, gap: 0}}};
/* k: the share of the game's speed; ease: seconds back to it; in, out, hand: seconds to lean in, to lean back, to lean
   back from under a finger; most: never nearer than this in all; low, up: a hero with less health than low who is given up
   or more with a foe on them is saved; t: seconds; z: how much nearer than his own zoom, near: and at the least so near, from far out; gap: seconds since the last moment before one of that kind;
   k: its own share of the game's speed, where it is not the usual */
export const newBig = () => ({on: null, t: 0, u: 0, since: 1e3, z: 1, near: 1, at: null, run: null, was: new Map()});

/* how far off his three nearest are: the one in the thick of them is looked at */
const near3 = (T, p) => T.map(q => Math.hypot(q.x - p.x, q.y - p.y)).sort((a, b) => a - b).slice(0, 4).reduce((a, v) => a + v, 0);

/* a step of the fight on the screen just played: the moment in it, if any */
export function bigSee(S, run){
  if (S.run !== run || run.tick - S.tick > 2){ S.run = run; S.was = new Map(); S.rode = false; } S.tick = run.tick;      /* (a while unseen: what changed meanwhile is no moment) */
  const away = !!(run.raid && run.raid.away), H = run.heroes, foes = run.foes.filter(f => f.alive && (f.aware || run.raid || run.scene)), up = H.filter(h => h.alive && !h.downed); let kind = null, at = null;
  const see = (k, u) => { if (!kind || BIG.kinds[k].z > BIG.kinds[kind].z){ kind = k; at = u; } };
  for (const e of run.events){
    if (e.type === 'die' && !away){ const f = run.foes.find(q => q.id === e.id); if (!f) continue;
      if (f.kit || f.boss || f.master || f.wb) see('master', f); else if (f.lt) see('lt', f);
      else if (!foes.length && (up.length === 1 && H.length > 2 || run.raid && run.foes.length > 5 && !(run.raid.waves || []).length)) see('last', f); }
    else if (e.type === 'horn' && !away){ const T = foes.filter(q => q.face), f = T.sort((p, q) => near3(T, p) - near3(T, q))[0] || foes[0]; if (f) see('horn', f); }      /* (riders to a hall about to fall, sim/run.js dawnTick: the horn, the first up the road, and as they go through the raiders) */
    else if (e.type === 'ridein' && !away){ const h = H.find(q => q.rider === e.key && q.saddle); if (h) see('ride', {get x(){ return h.x + 1; }, get y(){ return h.y - 3.5; }}); }
    else if (e.type === 'charge' && !away && !S.rode){ const h = H.find(q => q.id === e.id); if (h){ S.rode = true; see('charge', {x: e.x - 1.6, y: e.y - 5.6}); } }
    else if (e.type === 'down' && away && !up.length){ const h = H.find(q => q.id === e.id); if (h) see('last', h); } }
  for (const h of H){ const p = S.was.get(h.id), s = h.maxHp ? h.hp/h.maxHp : 1;
    if (p && !away && !h.downed && h.alive && (p.down || p.s < BIG.low && s - p.s >= BIG.up) && foes.some(f => Math.hypot(f.x - p.x, f.y - p.y) < (p.down ? 9 : 2.6))) see('saved', h);
    S.was.set(h.id, {s, down: !!h.downed, x: h.x, y: h.y}); }
  if (!kind) return null; const K = BIG.kinds[kind]; if (S.since < K.gap || S.on && BIG.kinds[S.on].z >= K.z) return null;
  S.on = kind; S.t = 0; S.since = 0; S.z = K.z; S.near = K.near; S.at = at; return kind; }

/* a frame. dt: real seconds (0 while paused); ok: that fight is still what is on the screen; hand: a finger is on it */
export function bigTick(S, dt, ok, hand){
  S.since += dt; if (S.on){ S.t += dt; if (!ok || S.t >= BIG.kinds[S.on].t) S.on = null; }
  if (!ok){ S.u = 0; return; } const to = S.on && !hand && S.t < BIG.kinds[S.on].t - BIG.out*.5 ? 1 : 0;
  S.u = to ? Math.min(1, S.u + dt/BIG.in) : Math.max(0, S.u - dt/(hand ? BIG.hand : BIG.out)); }
/* the share of the game's speed now */
export function bigK(S){ if (!S.on) return 1; const K = BIG.kinds[S.on], k = K.k ?? BIG.k, left = K.t - S.t; return left > BIG.ease ? k : k + (1 - k)*(1 - Math.max(0, left)/BIG.ease); }
const soft = u => u*u*(3 - 2*u);
/* how much nearer, over his own zoom z; and where the picture is drawn to (view/world.js lean) */
export const bigZ = (S, z) => S.u > 0 ? 1 + Math.max(0, Math.min(Math.max(S.z, S.near/z), BIG.most/z) - 1)*soft(S.u) : 1;
export const bigLean = S => S.u > 0 && S.at ? {x: S.at.x, y: S.at.y, u: soft(S.u)} : null;

export const BIG_TIPS = {bigMoments: {title: 'BIG MOMENTS', what: 'When a master falls, somebody is saved at the last, the last one standing ends a fight, or riders come to save the hall, the fight slows for a breath and the view leans in.', forWhat: 'So the best of a fight is not over before you have seen it. It changes nothing in how the fight goes.', how: 'Pick SLOW AND CLOSE, the usual, or OFF on SETTINGS (on the Guild screen). A touch gives you your own view back at once.', page: 'watching'}};
