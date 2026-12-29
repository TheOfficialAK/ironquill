/* The Company's camp to watch (iq-m5-100): the camp sim/campnight.js keeps, drawn as a small scene. The area is the
   camp's own (sim/scene.js buildArea 'bivouac', from the camp's seed and land), the people in it played by the scene
   engine (sim/run.js newScene/sceneStep): a happening's stored options when its hour has come (what the sim settled, so
   a fight ends as it did), else the camp's quiet hour (everyone where the hour has them: round the fire, asleep in their
   bedrolls or tents, one on watch, the carried wounded on their litters). Played in real time at the scene's pace while
   the clock runs at the camp's (main.js campPace): watching never slows it. Cosmetic: nothing here changes the guild.
   Snores, the watch tending the fire, a word by the fire (sim/chitchat.js) and the night's small lights (beasts' eyes,
   a falling star, fireflies, marsh-light, the northern lights) are drawn here. */
import { squadById, squadTalk } from './squadwalk.js'; import { lifeTalk } from './lifetalk.js'; import { lineTime, spell } from './chatter.js';      /* people talking of their lives (24 Dec) */
import { isTrue } from '../sim/talktruth.js';
import { squiresFor } from './squireview.js';
import { rankIndex } from '../sim/ranks.js';
import { hashSeed } from '../sim/rng.js';
import { passable, findPath } from '../sim/path.js';
import { newScene, sceneStep } from '../sim/run.js';
import { campWatch, routineOpts } from '../sim/campnight.js';
import { landOf } from './openland.js';      // the country's own ground, for a word about it
import { as3d, inside3d } from '../world/catalogue.js';
import { art } from './propart.js';
import { guildPole, liveryCloth } from './bannerart.js';
import { campDress, CAMP_DRESS, CAMP_POOL } from './more/camp.js';      // twice the art (15 Dec): the camps' new pieces
import { guildCols, heraldryOf } from '../sim/livery.js';
import { heroChat } from '../sim/chitchat.js';
import { speak } from '../sim/voices.js';
import { talkFault, murmur } from '../sim/awake.js';
import { beginLeave, leaveTick, looking } from './leave.js';
import { CampCam } from './campframe.js';      // the camp framed whole and held still (iq-m5-285)
import { planStrike, strikeStep } from './campstrike.js';      // the camp struck before they go (iq-m5-285)
import { leaveLine } from '../sim/talkbank.js';      // breaking camp: up, gathered on the road and off along it (iq-m5-194)      // who is awake, and talk that knows it (iq-m5-144)

const PACE = 1.5;
export class CampWatch {
  constructor(){ this.key = null; this.run = null; this.fx = []; this.chat = 4; this.zz = 2; this.cc = new CampCam(); }
  /* the scene for the hour: a happening's (stored when it was settled) or the quiet hour's own */
  sync(g){
    const W = campWatch(g);
    // the camp struck while it was being watched (iq-m5-194, the user: "when heroes leave locations they should gather then
    // walk out the entrance not just disappear suddenly"): the scene plays on a little, the sim no longer stepped, while
    // everyone gets up, gathers where the trodden way meets the road and walks off along it; then the scene ends as before
    if ((!W || this.forceStrike) && this.run && (this.tail || looking(this) || this.forceStrike)){ if (!this.tail) this.strike(); if (this.tail && this.run.heroes.length) return this.run; this.tail = null; this.run = null; this.key = null; this.pack = null; this.forceStrike = false; return null; }      /* (forceStrike: the tools strike a test camp, __iq.strikeCamp) */
    this.tail = null; this.W = W; if (!W) return null; const rec = W.rec, s = W.slot, want = s ? 's:' + s.h + ':' + s.id : 'q:' + W.hour;
    if (rec.key !== this.key){ this.key = rec.key; this.run = null; this.playing = null; this.cam = null; }
    // a happening starts the moment its hour comes; the quiet hour changes only once whatever is playing has finished
    const busy = this.run && !this.run.result && this.playing && this.playing.startsWith('s:');
    if (this.playing !== want && (s && !this.playing?.startsWith('s:' + s.h) || !busy)){ const o = s ? s.o : routineOpts(g, rec, W.hour);
      if (o){ const was = this.run, soon = was && !s && (g.clock || 0) - (this.lastT ?? -99) < 6; this.run = newScene(o); this.playing = want; this.turning = soon ? this.turnIn(was) : null; this.dress(g); this.fx = []; this.px = null; } }
    return this.run; }
  /* the hour turns while it is watched (iq-m5-445): nobody jumps from the log to their bed. Each gets up in their own
     moment and walks to where the new hour has them, to lie down or sit there; whoever sat keeps their seat */
  turnIn(was){ const d = this.run.d, H = this.run.heroes, old = new Map(was.heroes.map(h => [h.name, h])), far = (h, p) => Math.hypot(p[0] - h.x, p[1] - h.y), S = (d.spots.seats || []).slice(), sat = H.filter(h => h.rest === 'sit' && !h.carried && S.some(q => far(h, q) < .1)), used = new Set();
    const give = (h, q) => { used.add(q); h.x = h.px = q[0]; h.y = h.py = q[1]; h.home = q.slice(); h.facing = q[0] < d.spots.fire[0] ? 1 : -1; };
    for (const h of sat){ const o = old.get(h.name), q = o && !o.sleep && S.find(z => !used.has(z) && far(o, z) < .45); if (q){ h.kept = true; give(h, q); } } for (const h of sat) if (!h.kept){ const q = S.find(z => !used.has(z)); if (q) give(h, q); }
    const out = []; for (const h of H){ const o = old.get(h.name); if (!o || h.carried || o.carried || h.downed || o.downed || Math.hypot(o.x - h.x, o.y - h.y) < .5) continue; const p = findPath(d, o.x, o.y, h.x, h.y); if (!p || !p.length) continue; p.push([h.x, h.y]);
      out.push({h, p, end: [h.x, h.y], sleep: !!h.sleep, inTent: h.inTent, rest: h.rest, face: h.facing, wait: .4 + out.length*1.1 + Math.random(), up: o.sleep, was: {inTent: o.inTent, bedI: o.bedI, rest: o.rest}}); h.x = h.px = o.x; h.y = h.py = o.y; h.sleep = !!o.sleep; h.inTent = o.inTent; h.bedI2 = h.bedI; h.bedI = o.bedI; h.rest = o.rest; }
    return out.length ? out : null; }
  turnStep(dt){ const L = this.turning; if (!L) return; for (const q of L){ const h = q.h; h.px = h.x; h.py = h.y; if ((q.wait -= dt) > 0) continue; if (!q.go){ q.go = true; h.sleep = false; h.inTent = false; h.rest = null; h.bedI = h.bedI2; if (h.anim) h.anim.work = null; }
      let st = 1.35*dt; while (st > 0 && q.p.length){ const dx = q.p[0][0] - h.x, dy = q.p[0][1] - h.y, L1 = Math.hypot(dx, dy); if (L1 <= st){ h.x = q.p[0][0]; h.y = q.p[0][1]; q.p.shift(); st -= L1; } else { h.x += dx/L1*st; h.y += dy/L1*st; st = 0; if (Math.abs(dx - dy) > .2) h.facing = dx - dy >= 0 ? 1 : -1; } h.anim.walk = (h.anim.walk || 0) + dt; }
      if (!q.p.length){ q.done = true; h.x = h.px = q.end[0]; h.y = h.py = q.end[1]; h.sleep = q.sleep; h.inTent = q.inTent; h.rest = q.rest; h.facing = q.face; } }
    if (L.every(q => q.done)) this.turning = null; else this.turning = L.filter(q => !q.done); }
  /* breaking camp: everyone up (the carried helped along on their feet), off along the road east, the way on */
  strike(){ for (const q of this.turning || []) if (q.h.bedI2 != null) q.h.bedI = q.h.bedI2; this.turning = null; const run = this.run, d = run.d, R = d.road, fire = d.spots.fire; let gate = null;
    for (let x = d.W - 1; x > d.W - 6 && !gate; x--) for (let y = 0; y < d.H; y++){ const i = y*d.W + x; if (R && R[i] && d.tiles[i] === 1 && !(d.block && d.block[i])){ gate = [x + .5, y + .5]; break; } }
    gate = gate || [d.W - 1.5, d.H/2]; const far = Math.round(Math.hypot(gate[0] - fire[0], gate[1] - fire[1]));
    this.tail = {d, gate, inward: fire, from: [Math.max(3, far - 12), Math.max(6, far - 7)], key: 'biv', has: h => run.heroes.includes(h), remove: h => { const i = run.heroes.indexOf(h); if (i >= 0) run.heroes.splice(i, 1); if (this.px) this.px.delete(h); },
      prep: h => { h.sleep = false; h.inTent = false; if (h.carried){ h.carried = false; h.hurt = true; } h.rest = null; h.downed = false; h.seated = null; h.seatView = null; h.dk = 0; if (h.anim){ h.anim.work = null; h.anim.walk = h.anim.walk || 0; } h.workT = 0; },
      say: (h, t) => { if (!(run.bubbles || []).some(b => b.id === h.id)) (run.bubbles || (run.bubbles = [])).push({id: h.id, text: speak({name: h.name, cls: h.cls, traits: h.traits || []}, t), t: 2.4}); }};      // (a word as they go, iq-m5-202)
    // first the camp struck on screen (iq-m5-285, view/campstrike.js): up from the bedrolls, the bedrolls rolled and
    // carried to the packs, the fire doused, the pot, the banner, the canvas and the litters packed, the load on the cart
    // or the mule; then they gather and go (view/leave.js)
    this.pack = planStrike(run); this.packN = -1; this.said0 = false; }
  /* (13 Nov, the user: "heroes clip into each other" walking off from a struck camp): packing up and setting out move
     them with nothing keeping bodies apart (a town and the Quarter have view/crowd.js; the camp did not); two closer than
     a body's width are eased apart, each half the way, onto open ground only. View only */
  apart(){ const run = this.run, d = run.d, moving = h => !h.leave || h.leave.state === 'go' || h.leave.state === 'walk', H = run.heroes.filter(h => !h.carried && !h.sleep && !h.inTent && moving(h)), R = .62;      /* (only those walking: one gathered or waiting keeps the place leave.js gave it) */
    const open = (x, y) => { const c = Math.floor(x), r = Math.floor(y); return c >= 0 && r >= 0 && c < d.W && r < d.H && d.tiles[r*d.W + c] === 1 && !(d.block && d.block[r*d.W + c]); };
    for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++){ const a = H[i], b = H[j]; let dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
      if (L >= R) continue; if (L < 1e-3){ dx = (j % 2 ? 1 : -1)*.7; dy = .7; L = 1; }      /* (on the very same spot: apart along a fixed slant, so it never flickers) */
      const k = Math.min(.08, (R - L)/2)/L, ux = dx*k, uy = dy*k;
      if (open(a.x - ux, a.y - uy)){ a.x -= ux; a.y -= uy; } if (open(b.x + ux, b.y + uy)){ b.x += ux; b.y += uy; } } }
  /* the camp struck: off along the road together */
  setOut(){ const run = this.run; if (!beginLeave(this, this.tail, run.heroes.slice(), {id: 'camp', who: 'company'})) this.tail = null; }
  /* what still stands of the camp as it is struck: the 3D things not yet packed */
  standing(){ const P = this.pack; if (!P || P.struck.size === this.packN) return; this.packN = P.struck.size; this.buildings = (this.allB || []).filter(b => !P.struck.has(b.ref) && !(b.ref && b.ref.from && P.struck.has(b.ref.from))); }
  /* the camp's 3D things (bedrolls at a person's length, the banner in the guild's colours) */
  dress(g){ const d = this.run.d;
    if (!d._r3) d._r3 = as3d(d.props, () => true).concat(inside3d(d.props, (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1, {blocked: (x, y) => !!d.block[y*d.W + x]}));
    this.allB = d.objs.filter(o => !o.low).concat(d._r3).map(o => ({x: o.x, y: o.y, B: o.type === 'bannerpole' ? guildPole(art('bannerpole', o.v), heraldryOf(g), guildCols(g)) : art(o.type, o.v), a: 1, birds: 0, baked: !o.from, type: o.type, ref: o}));
    // twice the art (15 Dec): what a night's camp leaves standing at the clearing's edge and, when another guild has made
    // camp across the road, its tent, banner and gear in its colours (view only: placed on copies, the scene's grid untouched)
    const S0 = this.W && this.W.slot, rc = S0 && S0.id === 'rivalcamp' ? ((S0.o && S0.o.vars) || {}).rivalCols || ['#8a2a2a', '#d8b040'] : null, ck = (rc ? rc.join('') : '-');
    if (!d._cx || d._cx.k !== ck) d._cx = {k: ck, list: dressRoad(d, this.key, !!rc)};
    for (const o of d._cx.list) this.allB.push({x: o.x, y: o.y, B: o.type.startsWith('cx_rival') && rc ? liveryCloth(art(o.type, o.v), rc) : art(o.type, o.v), a: 1, birds: 0, baked: true, type: o.type, ref: o});
    this.buildings = this.allB.slice(); this.packN = -1;
    // each bedroll's 3D bed (inside3d gave its prop p.bed): the sleeper lies in it
    this.bedOf = new Map(); const B = d.spots.beds || []; B.forEach((b, i) => { if (b.cell){ const p = d.props.find(q => Math.floor(q.x) === b.cell[0] && Math.floor(q.y) === b.cell[1] && q.bed); if (p) this.bedOf.set(i, p.bed); } else if (b.type !== 'tent') this.bedOf.set(i, b); }); }
  tick(g, dt, k = 1){ const run = this.run; if (!run) return; this.lastT = g.clock || 0;      /* (k: a fight's natural pace, view/fightpace.js) */
    if (this.tail && this.pack && !this.pack.done){ const P = this.pack, was = P.doused; strikeStep(P, run, dt*PACE); this.standing();
      if (!was && P.doused){ const [x, y] = P.doused.at; this.fx.push({k: 'smoke', x, y, t: 0, life: 16, seed: 1.3}, {k: 'sparks', x, y, t: 0, life: 2.2, seed: 2.1}); }      // (the fire doused: its smoke and the last embers)
      if (!this.said0 && P.t > 1.2){ this.said0 = true; const up = run.heroes.filter(q => !q.sleep && !q.carried), h = up.length > 1 && up[0]; if (h && !run.bubbles.some(b => b.id === h.id) && Math.random() < .7) run.bubbles.push({id: h.id, text: speak({name: h.name, cls: h.cls, traits: h.traits || []}, leaveLine('strike')), t: 2.4}); }      // (a word as they start: the talk bank's own, sim/talkbank.js LEAVE_SAY)
      for (const f of this.fx) f.t += dt; this.fx = this.fx.filter(f => f.t < f.life); for (const b of run.bubbles) b.t -= dt; run.bubbles = run.bubbles.filter(b => b.t > 0);
      this.apart(); if (P.done) this.setOut(); return; }
    if (this.tail){ leaveTick(this, this.tail, dt); this.apart(); for (const f of this.fx) f.t += dt; this.fx = this.fx.filter(f => f.t < f.life); for (const b of run.bubbles) b.t -= dt; run.bubbles = run.bubbles.filter(b => b.t > 0); return; }
    this.acc = (this.acc || 0) + dt*PACE*k; let n = 0; while (this.acc >= .05 && n++ < 40){ this.acc -= .05; if (!run.result) sceneStep(run); else { run.t += .05; for (const b of run.bubbles) b.t -= .05; run.bubbles = run.bubbles.filter(b => b.t > 0); }
      for (const e of run.events) if (e.type === 'campfx') this.fx.push({k: e.k, x: e.x, y: e.y, t: 0, life: e.k === 'aurora' ? 9 : e.k === 'star' ? 1.6 : e.k === 'flies' ? 8 : e.k === 'wisp' ? 7 : e.k === 'eyes' ? 5 : 4, seed: Math.random()*9}); }
    this.turnStep(dt);
    for (const f of this.fx) f.t += dt; this.fx = this.fx.filter(f => f.t < f.life);
    // the quiet hour's life: someone snores, the watch sees to the fire, a word between those awake
    // (iq-m5-144, the user's point 10: a sleeper only murmurs or snores, and nobody speaks to one as if awake: sim/awake.js)
    const H = run.heroes, asleep = H.filter(h => h.sleep).map(h => h.name);
    if ((this.zz -= dt) <= 0){ this.zz = 3 + Math.random()*5; const sl = H.filter(h => h.sleep && !h.carried); if (sl.length){ const h = sl[Math.floor(Math.random()*sl.length)];
      if (Math.random() < .2 && !run.bubbles.some(b => b.id === h.id)){ const m = murmur(); this.said(h.name, m, asleep, H); run.bubbles.push({id: h.id, text: m, t: 2.2}); } else this.fx.push({k: 'zzz', x: h.x, y: h.y, t: 0, life: 2.4, seed: Math.random()*9}); } }
    this.lifeSay(dt, asleep, H);
    if (run.result || this.playing && this.playing.startsWith('q:')){ if ((this.chat -= dt) <= 0){ this.chat = spell(asleep.length ? 30 : 9); const aw = H.filter(h => !h.sleep && !h.downed && !run.bubbles.some(b => b.id === h.id)), awake = H.filter(h => !h.sleep).map(h => h.name);
        if (this.lifeChat(g, run, aw, asleep, H)) return;
        if (aw.length){ const h = aw[Math.floor(Math.random()*aw.length)], hero = g.heroes[h.name]; let text = null;
          if (aw.length > 1 && g.squad == null) for (let k = 0; k < 4 && !text; k++){ const t = heroChat(g, h.name, 'camp', {mates: aw.map(q => q.name), land: landOf(run.d)}); if (t && hero){ const v = speak({name: h.name, cls: hero.cls, traits: hero.traits || []}, t); if (!talkFault(v, h.name, awake, asleep) && isTrue(g, {where: 'camp'})(v)) text = v; } }
          if (h.rest === 'sit' && aw.length === 1 && Math.random() < .5){ h.anim.work = 'light'; h.workT = 2; }      // (a lone watch says nothing: there is nobody to hear it, iq-m5-431)
          if (text){ this.said(h.name, text, asleep, H); run.bubbles.push({id: h.id, text, t: Math.min(5, 2 + text.length*.05)}); } } } } }
  /* two or three of those awake talking a while (24 Dec, view/lifetalk.js): the opener now, the rest in their turn (tq) */
  lifeChat(g, run, aw, asleep, H){ if (aw.length < 2 || this.tq && this.tq.length || Math.random() > .7) return false; const L = aw.filter(h => g.heroes[h.name]).sort(() => Math.random() - .5).slice(0, 3); if (L.length < 2) return false;
    const P = L.map(h => ({name: h.name, cls: g.heroes[h.name].cls, h: g.heroes[h.name]})), o = {where: 'camp', soft: L.some(h => h.carried || (g.heroes[h.name].injuredUntil || 0) > (g.clock || 0))}, RG = g.real || g, own = g.squad != null && Math.random() < .5 ? squadTalk(RG, squadById(RG, g.squad), P.map(p => p.name)) : null,      /* (a squad's own camp, view/squadwalk.js) */
      T = own ? {turns: own.map(([n, t]) => [P.find(p => p.name === n), t])} : P[2] && Math.random() < .25 && lifeTalk(RG, P[0], P[1], P[2], o) || lifeTalk(RG, P[0], P[1], null, o); if (!T) return false;
    let at = 0; this.tq = T.turns.map(([p, text]) => { const q = {at, id: L[P.indexOf(p)].id, name: p.name, text}; at += lineTime(text); return q; }); this.chat += at; return true; }
  lifeSay(dt, asleep, H){ const Q = this.tq; if (!Q || !Q.length) return; for (const q of Q) q.at -= dt; while (Q.length && Q[0].at <= 0){ const q = Q.shift(), h = H.find(z => z.id === q.id); if (!h || h.sleep || h.downed){ Q.length = 0; return; } this.run.bubbles = this.run.bubbles.filter(b => b.id !== q.id); this.said(q.name, q.text, asleep, H); this.run.bubbles.push({id: q.id, text: q.text, t: lineTime(q.text) + .8}); } }
  /* every line said at the camp, with who was awake and asleep (read by the policing: tools/police/camp144.mjs) */
  said(name, text, asleep, H){ if (!this.log) return; this.log.push({name, text, asleep: asleep.slice(), awake: H.filter(h => !h.sleep).map(h => h.name)}); }
  /* what the renderer draws: the sleepers lying in their beds (in a tent they are out of sight), the wounded on their
     litters, those sitting by the fire seated; the camp's sky and lights over all */
  view(g, sky, ambient){ const run = this.run; if (!run) return null; const fight = run.scene.phase === 'fight', d = run.d;
    // each hero's stand-in for the renderer, kept from frame to frame (the rig keeps its pose and steps by the object:
    // a new one a frame would start every pose afresh)
    const PX = this.px || (this.px = new Map()), OWN = ['downed', 'bed', 'talks', 'x', 'px', 'y', 'py', 'facing', 'seatView', 'dk', 'seated', 'anim'];
    const heroes = run.heroes.filter(h => !(h.sleep && h.inTent)).map(h => { let p = PX.get(h); if (!p){ p = Object.create(h); PX.set(h, p); } for (const k of OWN) p[k] = h[k];
      if (h.sleep){ p.downed = true; p.bed = this.bedOf.get(h.bedI) || null;
        if (!p.bed){ const b = (d.spots.beds || [])[h.bedI], c = b && b.cell; p.bed = {cx: c ? c[0] + .5 : h.x, cy: c ? c[1] + .5 : h.y, dx: 1, dy: 0, look: (h.bedI || 0) % 4, type: 'bedroll', bare: true}; } }      // (never sat up: a sleeper lies down, iq-m5-144)
      else if (h.carried){ p.downed = true; p.talks = true; }
      else if (h.rest === 'sit' && Math.hypot(h.x - h.px, h.y - h.py) < .001){ const q = (d.spots.seatSpots || []).find(z => Math.hypot(z.ap[0] - h.x, z.ap[1] - h.y) < .45);
        // sat on the log or the stump whose approach they stand at, facing the fire (src/world/seats.js); a moment's work
        // (a poke at the fire, a cheer) is done standing up beside it
        if (q && !h.anim.work){ p.x = p.px = q.sx; p.y = p.py = q.sy; p.facing = q.fc; p.seatView = q.back ? 'back' : 'front'; p.dk = q.dk; p.seated = q; p.anim = Object.assign({}, h.anim, {work: 'sit'}); }
        else if (!q && !h.anim.work) p.anim = Object.assign({}, h.anim, {work: 'warm'}); }
      return p; });
    const foes = run.foes.filter(f => !f.hidden), cam = this.cam || (this.cam = camHome(d));
    const fx = this.fx, P = this.pack, ground = P && P.flat.length ? [(G, now, HP) => drawStruck(G, HP.S, P)] : null;
    return Object.assign(Object.create(run), {heroes: [...heroes, ...(fight ? [] : squiresFor(this, heroes, g, null, true)), ...(fight ? [] : this.retinue(g, d)), ...run.npcs],      /* squires a step behind, never in a fight (iq-m5-297) */ foes, home: true, bars: fight, cam, buildings: this.buildings, sky, ambient, overlay: (G, S, now) => drawFx(G, S, now, fx, run), stageGround: ground}); }
  /* the coach's retinue (iq-m5-375, the user: "where are the guards and whoever else follows the coach?"): outriders
     who ride with the guild's coach or mount, more by rank; by night one keeps watch at the fire's edge, the rest asleep
     in their bedrolls (never spoken to: not in run.heroes, sim/awake.js). View only, read from g.realm.stable and rank */
  retinue(g, d){ const st = (g.realm && g.realm.stable) || 0, ri = Math.max(0, rankIndex((g.realm && g.realm.rank) || 'F')), n = st >= 3 ? 2 + (ri >= 4 ? 1 : 0) : st >= 1 && ri >= 3 ? 1 : 0;
    if (!n) return []; const R = this._ret || (this._ret = []), f = d.spots.fire, hr = ((g.clock || 0) % 1800)/75, night = hr >= 21 || hr < 6;
    const SPOT = [[5, 3], [-5, 4], [4, -4]];
    for (let i = 0; i < n; i++){ let u = R[i]; const [ox, oy] = SPOT[i], x = f[0] + .5 + ox, y = f[1] + .5 + oy;
      if (!u) u = R[i] = {id: 'rt_' + i, name: 'Outrider', extra: true, layers: [i % 2 ? 'tf_guard_b' : 'tf_guard'], alive: true, hp: 1, maxHp: 1, anim: {walk: 0, work: null, atk: 0, hit: 0, cast: 0}};
      const sleep = night && i > 0; u.downed = sleep; u.lying = sleep;
      u.bed = sleep ? {cx: x, cy: y, dx: 1, dy: 0, look: (i + 1) % 4, type: 'bedroll', bare: true} : null;
      if (sleep || u.x == null){ u.x = u.px = x; u.y = u.py = y; u.facing = ox > 0 ? -1 : 1; u.anim.work = sleep ? null : 'look'; u.tgt = null; u.wait = 2 + i; continue; }
      /* awake: a slow stroll round the camp's edge on open ground, a pause, another spot (iq-m5-376); the stride follows the
         ground covered (view/rig.js), as the squires' */
      u.px = u.x; u.py = u.y; const now = performance.now()/1000, dt = Math.min(.1, now - (u.t || now)); u.t = now;
      if (!u.tgt){ if ((u.wait -= dt) > 0) continue; for (let k = 0; k < 8 && !u.tgt; k++){ const a = Math.random()*6.283, r = 4 + Math.random()*2, tx = f[0] + .5 + Math.cos(a)*r, ty = f[1] + .5 + Math.sin(a)*r;
          if (passable(d, Math.floor(tx), Math.floor(ty)) && Math.hypot(tx - u.x, ty - u.y) > 1.5) u.tgt = [tx, ty]; } u.anim.work = null; if (!u.tgt){ u.wait = 1; continue; } }
      const dx = u.tgt[0] - u.x, dy = u.tgt[1] - u.y, L = Math.hypot(dx, dy), st = Math.min(L, .8*dt), nx = u.x + dx/L*st, ny = u.y + dy/L*st;
      if (L < .05 || !passable(d, Math.floor(nx), Math.floor(ny))){ u.tgt = null; u.wait = 3 + Math.random()*4; u.anim.work = night ? 'look' : 'shift'; continue; }
      u.x = nx; u.y = ny; u.anim.walk += st*1.6; u.facing = dx - dy >= 0 ? 1 : -1; }
    return R.slice(0, n); }
  pan(sx, sy){ const d = this.run && this.run.d; if (!d) return; this.cc.pan(sx, sy, d, performance.now()); }      // a drag looks round; the frame comes back after it (view/campframe.js, iq-m5-285)
}
/* the night's camp on the road dressed (twice the art, 15 Dec): a couple of pieces at the clearing's edge, past where anyone
   sits, sleeps or walks to the road, and another guild's camp across the road when it is there; seeded by the camp, so two
   nights' camps differ. Into copies of the grid (campDress without write): the scene's own grid is the sim's */
/* (place8, the user's yes 21 Dec: "Yes to all three") another guild's pitch across the road, a little bigger: its tent up to
   tent cells from the spot across the road (where the woods leave it room), its gear within gear cells of the tent, its wagon
   in a share of camps (wagon, in 100) up to wagonR from the tent, where it keeps its turning room and two cells from the tent
   (the atlas's cart, V12) */
export const RIVAL_PITCH = {tent: 10.5, gear: 6, wagon: 45, wagonR: 11};
export function dressRoad(d, key, rival){ const S = d.spots || {}, F = S.fire; if (!F) return []; const W = d.W, R = d.road, seed = hashSeed('cxroad', String(key || ''));
  const nearRoad = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < W && Y < d.H && R && R[Y*W + X]) return true; } return false; };
  const pts = Object.values(S).filter(v => Array.isArray(v) && typeof v[0] === 'number'), beds = (S.beds || []).flatMap(b => [b.cell ? [b.cell[0] + .5, b.cell[1] + .5] : null, b.door, b.cx != null ? [b.cx, b.cy] : null]).filter(Boolean);
  const keep = pts.concat(beds, S.seats || [], (S.litters || []).map(l => [l.cx, l.cy])), reach = [F, ...pts, ...beds, ...(S.seats || [])];
  const fx = Math.floor(F[0]), edge = (x, y) => { const r = Math.hypot(x + .5 - F[0], (y + .5 - F[1])*1.15); return r > 8 && r < 12.5 && Math.abs(x - fx) > 2 && !nearRoad(x, y, 2); };
  const A = S.across, side = (x, y) => y + 1 < A[1] - .5 && !nearRoad(x, y, 2), within = (C, r, x, y) => Math.hypot(x + .5 - C[0], (y + .5 - C[1])*1.2) < r;
  const kp = rival && A ? keep.concat([A, S.lane].filter(Boolean)) : keep, rc = rival && A ? reach.concat([A, S.lane].filter(Boolean)) : reach;
  const road = {pool: CAMP_POOL.road, n: CAMP_DRESS.road, cell: edge, face: F, loose: true};
  if (!(rival && A)) return campDress(d, {seed, keep: kp, reach: rc, zones: [road]});
  /* (place8) another guild's camp across the road, in two steps on one copy of the grid: their tent where the woods leave
     it room, up to RIVAL_PITCH.tent cells from the spot across the road; then their wagon (a seeded share of camps, with
     its turning room and two cells from the tent, the atlas's cart) and their gear round where the tent stood, and the
     night's own pieces at the clearing's edge. The scene's grid is the sim's: only the copy takes them */
  const G = Object.assign({}, d, {block: Uint8Array.from(d.block || new Uint8Array(d.W*d.H)), objs: (d.objs || []).slice()});
  const tent = campDress(G, {seed, write: true, keep: kp, reach: rc, zones: [{pool: CAMP_POOL.rival.filter(t => /tent|pavilion/.test(t)), n: 1, cell: (x, y) => side(x, y) && within(A, RIVAL_PITCH.tent, x, y), face: A, loose: true}]});
  const T = tent[0] ? [tent[0].x + (tent[0].w || 1)/2, tent[0].y + (tent[0].h || 1)/2] : A, wag = (hashSeed('rivalwagon', seed) >>> 0) % 100 < RIVAL_PITCH.wagon;
  const rest = campDress(G, {seed, write: true, keep: kp, reach: rc, zones: [...(wag ? [{pool: ['cx_rivalwagon'], n: 1, cell: (x, y) => side(x, y) && within(T, RIVAL_PITCH.wagonR, x, y), face: T, loose: true}] : []),
    {pool: CAMP_POOL.rival.filter(t => !/tent|pavilion|wagon/.test(t)), n: CAMP_DRESS.rival - 1, cell: (x, y) => side(x, y) && within(T, RIVAL_PITCH.gear, x, y), face: T, loose: true}, road]});
  return tent.concat(rest); }
/* where the camera rests: on the fire, or between it and the dungeon's way in at a dungeon's camp */
const camHome = d => { const f = d.spots.fire, m = d.spots.mouth; return m ? [f[0]*.6 + m[0]*.4, f[1]*.6 + m[1]*.4] : f.slice(); };
/* where the camp was struck: the grass flattened where they lay and the tents stood, pale and pressed (iq-m5-285); the cold
   fire ring is the fire's own stones, unlit */
export function drawStruck(g, S, P){ for (const f of P.flat){ const L = f.k === 'bed' ? .95 : 1.05, W = f.k === 'bed' ? .42 : .95, px = -f.dy, py = f.dx, Q = [[-L, -W], [L, -W], [L, W], [-L, W]].map(([u, w]) => S(f.x + f.dx*u + px*w, f.y + f.dy*u + py*w));
    g.fillStyle = 'rgba(196,186,120,.22)'; g.beginPath(); Q.forEach(([x, y], i) => i ? g.lineTo(Math.round(x), Math.round(y)) : g.moveTo(Math.round(x), Math.round(y))); g.closePath(); g.fill();
    g.fillStyle = 'rgba(70,84,40,.28)'; for (let k = 0; k < 7; k++){ const u = -L*.8 + (k/6)*L*1.6, w = ((k*7) % 5 - 2)*W*.3, [x, y] = S(f.x + f.dx*u + px*w, f.y + f.dy*u + py*w); g.fillRect(Math.round(x), Math.round(y), 2, 1); } } }
/* the night's small lights and the snores, over the scene (screen space from S) */
function drawFx(g, S, now, fx, run){
  for (const f of fx){ const [x, y] = S(f.x, f.y), a = Math.min(1, f.t/.4, (f.life - f.t)/.8), k = f.k;
    if (k === 'zzz'){ g.fillStyle = `rgba(230,236,255,${(.7*a).toFixed(2)})`; const r = f.t/f.life; for (let i = 0; i < 3; i++){ const q = r*1.4 - i*.3; if (q < 0 || q > 1) continue; const zx = Math.round(x + 4 + q*8 + i*2), zy = Math.round(y - 22 - q*14), s = i ? 2 : 3; g.fillRect(zx, zy, s, 1); g.fillRect(zx + s - 1, zy + 1, 1, 1); g.fillRect(zx, zy + 2, s, 1); } }
    else if (k === 'eyes'){ for (let i = 0; i < 3; i++){ const ex = x + Math.sin(f.seed + i*2.1)*18, ey = y - 6 + Math.cos(f.seed*1.3 + i)*5, bl = Math.sin(now*2 + i*1.7 + f.seed) > .92; if (bl) continue; g.fillStyle = `rgba(255,214,120,${(.9*a).toFixed(2)})`; g.fillRect(Math.round(ex), Math.round(ey), 1, 1); g.fillRect(Math.round(ex) + 3, Math.round(ey), 1, 1); } }
    else if (k === 'star'){ const q = f.t/f.life, sx = x - 60 + q*120, sy = y - 120 + q*40; const gr = g.createLinearGradient(sx - 26, sy - 9, sx, sy); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, `rgba(255,250,230,${a.toFixed(2)})`); g.strokeStyle = gr; g.lineWidth = 1; g.beginPath(); g.moveTo(sx - 26, sy - 9); g.lineTo(sx, sy); g.stroke(); g.fillStyle = `rgba(255,255,240,${a.toFixed(2)})`; g.fillRect(Math.round(sx), Math.round(sy), 2, 1); }
    else if (k === 'flies'){ for (let i = 0; i < 18; i++){ const px = x + Math.sin(now*.6 + i*2.3 + f.seed)*34 + Math.cos(i*1.7)*10, py = y - 10 + Math.cos(now*.5 + i*1.1 + f.seed)*14, on = (Math.sin(now*3 + i*5.1) + 1)/2; g.fillStyle = `rgba(214,255,140,${(on*.85*a).toFixed(2)})`; g.fillRect(Math.round(px), Math.round(py), 1, 1); if (on > .8){ g.fillStyle = `rgba(214,255,140,${(.18*a).toFixed(2)})`; g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3); } } }
    else if (k === 'wisp'){ const px = x + Math.sin(now*.7 + f.seed)*12, py = y - 14 + Math.sin(now*1.3)*4; const gr = g.createRadialGradient(px, py, 0, px, py, 9); gr.addColorStop(0, `rgba(190,240,255,${(.8*a).toFixed(2)})`); gr.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = gr; g.fillRect(px - 9, py - 9, 18, 18); }
    else if (k === 'aurora'){ for (let i = 0; i < 5; i++){ const gr = g.createLinearGradient(0, 0, 0, 70); const col = i % 2 ? '120,255,190' : '140,200,255'; gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(.5, `rgba(${col},${(.22*a).toFixed(2)})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr;
        const bx = x - 140 + i*60 + Math.sin(now*.3 + i)*20; g.beginPath(); g.moveTo(bx, 0); g.bezierCurveTo(bx + 30, 20, bx - 20, 40, bx + 15, 70); g.lineTo(bx + 45, 70); g.bezierCurveTo(bx + 10, 40, bx + 60, 20, bx + 40, 0); g.closePath(); g.fill(); } }
    else if (k === 'bird'){ const q = f.t/f.life, bx = x - 30 + q*70, by = y - 40 - Math.sin(q*3.1)*16, w = Math.sin(now*14) > 0 ? 2 : 1; g.fillStyle = `rgba(30,26,40,${a.toFixed(2)})`; g.fillRect(Math.round(bx) - 3, Math.round(by) - w + 1, 3, 1); g.fillRect(Math.round(bx) + 1, Math.round(by) - w + 1, 3, 1); g.fillRect(Math.round(bx), Math.round(by), 1, 1); }
    else if (k === 'sparks'){ for (let i = 0; i < 10; i++){ const q = (f.t*.8 + i/10) % 1, px = x + Math.sin(i*3.3 + f.seed)*6*q, py = y - 10 - q*30; g.fillStyle = `rgba(255,${180 - Math.round(q*80)},60,${((1 - q)*a).toFixed(2)})`; g.fillRect(Math.round(px), Math.round(py), 1, 1); } }
    else if (k === 'mist' || k === 'steam'){ for (let i = 0; i < 6; i++){ const px = x + Math.sin(i*2 + f.seed + now*.2)*26, py = y - 4 - (k === 'steam' ? ((f.t*.4 + i/6) % 1)*30 : 0); g.fillStyle = `rgba(214,220,228,${((k === 'steam' ? .16 : .12)*a).toFixed(2)})`; g.beginPath(); g.ellipse(px, py, 18, 7, 0, 0, 7); g.fill(); } }
    else if (k === 'glow' || k === 'lantern'){ const r = k === 'glow' ? 14 : 9, gr = g.createRadialGradient(x, y - 10, 0, x, y - 10, r); gr.addColorStop(0, k === 'glow' ? `rgba(200,240,255,${(.55*a).toFixed(2)})` : `rgba(255,214,140,${(.7*a).toFixed(2)})`); gr.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gr; g.fillRect(x - r, y - 10 - r, r*2, r*2); }
    else if (k === 'splash'){ for (let i = 0; i < 6; i++){ const q = (f.t*1.4 + i/6) % 1; g.strokeStyle = `rgba(200,226,250,${((1 - q)*.6*a).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(x + (i - 3)*3, y, 2 + q*7, 1 + q*3, 0, 0, 7); g.stroke(); } }
    else if (k === 'smoke'){ const fade = Math.max(0, 1 - f.t/f.life); for (let i = 0; i < 9; i++){ const q = (f.t*.22 + i/9) % 1, px = x + Math.sin(i*2.7 + f.seed + q*3)*3 + q*9, py = y - 5 - q*44, r = 1.5 + q*6;      // a doused fire's smoke: thin grey puffs rising and spreading, thinning as it dies (iq-m5-285)
        g.fillStyle = `rgba(150,148,156,${((1 - q)*.42*fade*a).toFixed(2)})`; g.beginPath(); g.ellipse(Math.round(px), Math.round(py), r, r*.8, 0, 0, 7); g.fill(); } }
    else if (k === 'bells'){ const q = (f.t % 1.2)/1.2; g.strokeStyle = `rgba(200,220,255,${((1 - q)*.4*a).toFixed(2)})`; g.beginPath(); g.ellipse(x, y, 4 + q*22, 2 + q*10, 0, 0, 7); g.stroke(); } }
  void run; }
