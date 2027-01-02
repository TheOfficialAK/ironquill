/* The three masters of the Crucible Under Karn (world-growth/legendary-1-plan.md section 5), each with one way of its own
   on top of a master's usual ones, and all three answered the same way: somebody leaves the fight and sees to a thing in the
   room while the rest hold.
     The Knocker-Up   knocks at two doors. Whoever holds a door keeps it shut; an unheld one lets two more out.
     The Tilter       hoists a ladle over everybody. Two chains cut in time and it comes down on the Tilter instead.
     The Forewoman    calls castings up at two thirds; at a third she goes back into the metal to be poured again in the
                      likeness of whoever hurt her most. Two sluices turned before she sets and she comes out cracked.
   Who goes: the nearest who is neither holding the front nor mending the hurt, one to a post; if they fall, the next.
   No die decides one: being there in time does. The places are drawn from the monsters' own stream. */
import { passable } from './path.js';
export const KM = {
  knocker: {first: 9, every: 23, time: 8, hold: 2.2, out: 2},
  tilter: {first: 12, every: 27, time: 8, hold: 2.6, pour: .3, back: .05, stagger: 3},
  forewoman: {time: 9, hold: 3, crack: 1.18, whole: .12, calls: 3, first: 5, every: 9},
  near: .9, reach: [3.2, 9]
};
const up = h => h.alive && !h.downed && !h.caged;
/* two places a few paces off, well apart, that can be walked to; a door is in the room's own back wall, where there is a
   run of it, turned to the room */
function inWall(run, rm, x, y){ const open = (a, b) => passable(run.d, a, b, run.gateOpen), ok = (a, b) => open(a, b) && !run.d.block[b*run.d.W + a]; if (!ok(x, y)) return -1;
  if (y <= rm.y + 2 && ok(x, y + 1) && [-1, 0, 1].every(k => !open(x + k, y - 1))) return 0; if (x <= rm.x + 2 && ok(x + 1, y) && [-1, 0, 1].every(k => !open(x - 1, y + k))) return 1; return -1; }
function places(run, f, n, wall){ const rm = run.d.rooms[f.room]; if (!rm) return []; const C = [], R = wall ? 15 : KM.reach[1];
  for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ const q = Math.hypot(x + .5 - f.x, y + .5 - f.y); if (q >= KM.reach[0] && q <= R && passable(run.d, x, y, run.gateOpen) && !run.d.block[y*run.d.W + x]) C.push([x + .5, y + .5, wall ? inWall(run, rm, x, y) : -1, q]); }
  if (wall){ const w = C.filter(c => c[2] >= 0); C.splice(0, C.length, ...(w.length > 3 ? w : C.filter(c => c[3] <= KM.reach[1]))); }
  if (C.length < 4) return []; const out = [C[run.mr.int(0, C.length - 1)]];
  while (out.length < n){ let b = null, v = 0; for (const c of C){ const m = Math.min(...out.map(o => Math.hypot(o[0] - c[0], o[1] - c[1]))); if (m > v && m < 11){ v = m; b = c; } } if (!b || v < 2.5) break; out.push(b); } return out; }
function set(run, f, kind, time, hold){ const P = places(run, f, 2, kind === 'door'); if (P.length < 2) return null; return f.km = {kind, t: time, time, hold, posts: P.map(([x, y, side]) => ({x, y, side, kind, hold, until: run.t + time, by: null, held: 0, done: false}))}; }
/* one to a post: the nearest free hero, never the one in front nor the one mending while there is anybody else */
function send(run, f, heroes, A){ const K = f.km; run.posts = K.posts; for (const p of K.posts){ if (p.done) continue; let h = p.by != null && heroes.find(q => q.id === p.by && up(q)); if (h) continue; p.by = null;
    const free = heroes.filter(q => up(q) && !q.leap && !q.rush && !K.posts.some(o => o.by === q.id) && !A.isTank(q) && !A.isHealer(q)); if (!free.length) continue;
    h = free.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y) || a.id - b.id)[0]; p.by = h.id; h.post = p; if (!K.said){ K.said = true; A.call(h, 'kmGo'); } } }
/* a hero with somewhere to be (sim/run.js heroAct): true while that is all they do */
export function postStep(run, h, A){ const p = h.post; if (!p || p.done || p.by !== h.id || run.posts == null || !run.posts.includes(p)){ h.post = null; return false; }
  if (Math.hypot(h.x - p.x, h.y - p.y) > KM.near){ A.move(h, p.x, p.y); return true; }
  p.held += A.DT; h.path = null; h.anim.cast = Math.max(h.anim.cast || 0, .2); h.still = p.kind === 'door' ? 'holding a door' : 'at a chain'; h.stillT = run.t; return true; }
const clear = (run, f) => { for (const h of run.heroes) if (h.post && f.km && f.km.posts.includes(h.post)) h.post = null; f.km = null; run.posts = null; };
const first = h => String(h.name).split(' ')[0];

/* the master's turn, every tick: true when it has nothing else to do */
export function karnMaster(run, f, heroes, tgt, e, A){
  const own = f.bspec && f.bspec.karn; if (!own || !tgt) return false; const S = KM[own], frac = f.hp/f.maxHp;
  if (f.ph && f.ph.turning) return false;
  if (f.km){ const K = f.km; K.t -= A.DT; send(run, f, heroes, A); for (const p of K.posts) if (!p.done && p.held >= K.hold){ p.done = true; run.events.push({type: 'postdone', x: p.x, y: p.y, kind: p.kind}); }
    const all = K.posts.every(p => p.done); if (all || K.t <= 0){ finish(run, f, heroes, e, A, all); return own === 'forewoman'; }
    if (own === 'forewoman'){ f.cd = Math.max(f.cd || 0, .3); f.still = 'setting in the metal'; f.stillT = run.t; return true; }
    return false; }
  if (f.cast || f.immune) return false;
  if (own === 'forewoman'){
    if (!f.kmCalls && frac < 2/3){ f.kmCalls = true; A.adds(f, S.calls); A.log(run, `${f.name} reads three names out of the shift book, and three castings get up.`, 'warn'); return true; }
    if (!f.kmPoured && frac < 1/3){ f.kmPoured = true; if (!set(run, f, 'sluice', S.time, S.hold)){ pour(run, f, heroes, A, false); return true; }
      for (const p of f.km.posts) run.events.push({type: 'post', x: p.x, y: p.y, kind: p.kind, p}); f.immune = true; f.shellT = 99; run.events.push({type: 'shell', id: f.id}); A.log(run, `${f.name} steps back into the metal to be poured again. Turn the two sluices before she sets!`, 'warn'); return true; }
    if (f.kmAs){ f.tm.kmAs = f.tm.kmAs == null ? S.first : f.tm.kmAs; if (f.tm.kmAs <= 0){ f.tm.kmAs = S.every; return likeness(run, f, heroes, tgt, e, A); } }
    return false; }
  f.tm.km = f.tm.km == null ? S.first : f.tm.km; if (f.tm.km > 0) return false; f.tm.km = S.every;
  if (!set(run, f, own === 'knocker' ? 'door' : 'chain', S.time, S.hold)) return false; f.anim.cast = .7;
  for (const p of f.km.posts) run.events.push({type: 'post', x: p.x, y: p.y, kind: p.kind, p});
  A.log(run, own === 'knocker' ? `${f.name} reaches up and raps at two doors. Somebody hold them shut!` : `${f.name} runs a full ladle up over all of them. Cut both chains!`, 'warn'); return false; }

function finish(run, f, heroes, e, A, all){ const own = f.bspec.karn, S = KM[own], left = f.km.posts.filter(p => !p.done), who = heroes.filter(h => f.km.posts.some(p => p.by === h.id)); clear(run, f);
  if (own === 'knocker'){ if (!left.length){ A.log(run, 'Both doors stay shut.', 'gold'); if (who[0]) A.call(who[0], 'kmGood'); return; } A.adds(f, S.out*left.length); A.log(run, left.length > 1 ? 'Both doors open, and the shift comes out.' : 'One of the doors opens, and two more come out.', 'bad'); return; }
  if (own === 'tilter'){ if (all){ f.stagger = Math.max(f.stagger || 0, S.stagger); run.events.push({type: 'post', x: f.x, y: f.y, kind: 'spill'}); A.own(f, f.maxHp*S.back); A.log(run, `The chains part, and the ladle comes down on ${f.name}.`, 'gold'); if (who[0]) A.call(who[0], 'kmGood'); return; }
    run.events.push({type: 'post', x: f.x, y: f.y, kind: 'pour'}); for (const h of heroes) if (up(h)) A.hurt(run, f, h, h.maxHp*S.pour*(left.length/2)*e, 'mech'); A.log(run, 'The ladle goes over, and there is nowhere to stand that it does not reach.', 'bad'); return; }
  pour(run, f, heroes, A, all); if (all && who[0]) A.call(who[0], 'kmGood'); }
/* out of the metal again, as whoever did her the most harm */
function pour(run, f, heroes, A, cracked){ const T = run.tal && run.tal.d || {}, L = heroes.filter(h => !h.dead).sort((a, b) => (T[b.id] || 0) - (T[a.id] || 0) || a.id - b.id)[0]; f.immune = false; run.events.push({type: 'shell_end', id: f.id});
  f.kmAs = !L ? 'front' : A.isHealer(L) && !A.isTank(L) ? 'mend' : A.isCaster(L) ? 'cast' : A.isRanged(L) ? 'shoot' : 'front'; f.kmOf = L && L.name; if (cracked) f.kmCrack = true; else f.shield = Math.round(f.maxHp*KM.forewoman.whole);
  A.log(run, `${f.name} comes up out of the metal ${L ? `with ${first(L)}'s face on, and fights as ${first(L)} does` : 'again'}.${cracked ? ' She set too soon: there are cracks all over her.' : ' She has set hard.'}`, cracked ? 'gold' : 'warn'); }
function likeness(run, f, heroes, tgt, e, A){ const as = f.kmAs, H = heroes.filter(up), z = o => A.addZone(run, Object.assign({kit: f.kit, big: false, kind: 'blast', fx: ['elburst'], el: 'fire', shape: 'circle', t: 1.5}, o)); f.anim.cast = .6;
  if (as === 'mend'){ const n = Math.round(f.maxHp*.02); f.hp = Math.min(f.maxHp, f.hp + n); run.events.push({type: 'heal', x: f.x, y: f.y, n, id: f.id}); return true; }
  if (as === 'shoot') for (const h of H.slice().sort((a, b) => A.dist(f, b) - A.dist(f, a) || a.id - b.id).slice(0, 3)) z({x: h.x, y: h.y, r: .9, t: 1.2, pct: .1*e});
  else if (as === 'cast'){ let b = tgt, v = 0; for (const h of H){ const n = H.filter(o => A.dist(o, h) < 2).length; if (n > v){ v = n; b = h; } } z({x: b.x, y: b.y, r: 2, t: 1.9, pct: .17*e}); }
  else { let dx = tgt.x - f.x, dy = tgt.y - f.y; const l = Math.hypot(dx, dy) || 1; z({shape: 'line', x: f.x, y: f.y, dx: dx/l, dy: dy/l, len: 4, w: 1.4, t: 1.2, pct: .14*e}); }
  return true; }
export const karnCrack = f => f.kmCrack ? KM.forewoman.crack : 1;
/* nobody stands at a post for a master that has fallen */
export function karnMasterFall(run, f){ if (f.km) clear(run, f); }
/* said as they go to one, and when it holds, by voice; the lines are private */
export const KM_TALK = {
  kmGo: {gruff: ['I\'ve got that one.', 'Mine. Keep it busy.'], dry: ['I\'ll go. I wasn\'t using my arms.', 'Mine, apparently.'], grand: ['Leave that to me!', 'I shall see to it!'], warm: ['I\'ll get it. Mind yourselves.', 'Keep them off me a moment!'], eager: ['On it!', 'I\'m nearest, I\'m going!'], nervous: ['I\'ll go. Don\'t move. Well, move.', 'Oh no, it\'s me. Going!'],
    blunt: ['Mine.', 'Going.'], poetic: ['I\'ll be a moment in the dark.', 'I\'ll still it.'], devout: ['Hands, be steady. Going!', 'I\'ll go. Watch over them.'], sly: ['I\'ll take the quiet job.', 'Nobody look at me. Going.'], cheerful: ['Back in a tick!', 'That one\'s mine!'], stoic: ['I\'ll go.', 'Hold here.'], fierce: ['That is mine. Hold it here!', 'I go. Do not finish without me.']},
  kmGood: {gruff: ['There. Done.', 'That\'s that seen to.'], dry: ['You\'re welcome.', 'It held. So did I, just.'], grand: ['It is done!', 'Thus!'], warm: ['All right, it held!', 'Done. Coming back to you!'], eager: ['Got it! Got it!', 'Did you see that?'], nervous: ['It worked. It worked?', 'Done. Can I come back now?'],
    blunt: ['Done.', 'Held.'], poetic: ['Quiet again.', 'It sleeps.'], devout: ['Thank heaven for that.', 'Held, by grace.'], sly: ['Told you I was useful.', 'And nobody clapped.'], cheerful: ['Easy!', 'Ha! Lovely.'], stoic: ['It held.', 'Good.'], fierce: ['It is done. Now this one.', 'Ha! Now I come back.']}};
