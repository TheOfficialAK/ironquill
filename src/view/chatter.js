/* Several talks at once (24 Dec, the owner, of his great hall: "not enough people talk (seems unnaturally quiet)"). One
   person in the whole Quarter spoke every four to ten seconds, wherever they stood, on the screen or off it. The Chatter
   keeps conversations going among the people on the screen who stand or sit near each other (view/lifetalk.js finds the
   words): one for every five or so of them, four at most, each beginning a little away from the last so its bubbles have
   room; one at a time at night and after a defeat; and now and then a lull. A conversation breaks off, its next words
   unsaid, when somebody in it leaves, falls asleep, sits down elsewhere or is called to arms. Every map hands it who can
   talk (tick's m): {g, dt, bubbles, people: () => [{w, p, soft}], fit: id => walker or null, o: lifeTalk's place, quiet}.
   View only: draws from Math.random, keeps nothing in the save.
   As in life, not by a clock (iq-m5-431; the owner, 25 Dec, of a guard alone on the grounds: "who is he talking to lol",
   then "they don't HAVE to speak every few seconds ... it has to be realistic and true to life how it is"): there is no
   timer. Once a second everyone there has a small chance of beginning, by what they are doing (TALKY: high at table, by
   the hearth and just home, low at work and on guard, next to nothing late at night), so talk swells and falls away as
   people gather and part; and nobody says a word unless somebody awake is near enough to hear it (hearer, remark) */
import { lifeTalk, library } from './lifetalk.js';
import { toneOf, heed, feelStep, lonely, moodOf, LOW } from './bodytalk.js';      // how it is taken, seen (28 Dec)
import { passable } from '../sim/path.js';
import { gazeStep } from './skies.js'; import { skyNow } from './wxmix.js'; import { SKY_SAY } from '../sim/talklines/life13.js';
export const CHAT = {each: 5, max: 4, near: 3.4, apart: 6, clear: 3, three: .24, stay: 4.5, warm: 2, look: 1};
/* the chance a second that somebody begins a talk, by what they are at; night: what is left of it late at night (and
   low: after a defeat; call: come to our hall to speak with somebody, and stood before them); remark: a single word to a neighbour against a whole talk */
export const TALKY = {table: .013, back: .014, hearth: .011, free: .006, call: .07, camp: .042, street: .014, work: .0016, guard: .0009, night: .1, low: .4, remark: .3};
const rnd = ([a, b]) => a + Math.random()*(b - a), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), first = p => p[0];
/* how long a line stands before the next one speaks: read at an easy pace; a silence is a short one */
export const lineTime = t => t === '...' ? 1.3 : 1.3 + t.length*.036;
/* whether somebody of P ({k: their TALKY}) begins this second (n: the share of it), and who: the likelier the more often */
const begins = (P, n) => Math.random() < 1 - Math.exp(-P.reduce((a, q) => a + (q.k != null ? q.k : TALKY.free), 0)*n*CHAT.look);
function draw(P){ let r = Math.random()*P.reduce((a, q) => a + (q.k != null ? q.k : TALKY.free), 0), i = 0; while (i < P.length - 1 && (r -= P[i].k != null ? P[i].k : TALKY.free) > 0) i++; return P.splice(i, 1)[0]; }
/* turned to whoever they speak with: never off a seat's own way, a walk or work in hand */
function turnTo(w, q){ if (w && q && !w.seated && !(w.path && w.path.length) && !(w.anim && w.anim.work && !/^(look|talk)$/.test(w.anim.work))) w.facing = (q.x - w.x - (q.y - w.y)) > 0 ? 1 : -1; }
/* who hears w: the nearest of all within reach, awake, standing or sat (or walking along beside), in the same place */
const walks = w => !!(w.path && w.path.length);
export function hearer(w, all, same, R = CHAT.near){ let best = null, bd = R; for (const q of all) if (q !== w && (!(walks(q) || walks(w)) || far(q, w) < 1.8)){ const d = far(q, w); if (d <= bd && (!same || same(w, q))){ best = q; bd = d; } } return best; }
/* a single word, now and then, from somebody of people() ({w, k, carry}) to somebody by them: {w, to}, both turned, or
   null. carry: a cry, a tune, an order called out, words that need no one near. S keeps the second's count */
export function remark(S, dt, people, same){ if ((S.rmk = (S.rmk == null ? 1 : S.rmk) - dt) > 0) return null; S.rmk = CHAT.look;
  const P = people(), all = P.map(q => q.w), can = P.filter(q => q.k > 0 && (q.to = hearer(q.w, all, same)) || q.carry); if (!can.length || !begins(can, TALKY.remark)) return null;
  const A = draw(can); turnTo(A.w, A.to); turnTo(A.to, A.w); return {w: A.w, to: A.to || null}; }
/* and on their own, quiet: somebody stood with nothing in hand shifts, stretches, yawns (the more by night) or looks about,
   once in a while, over whatever way they stand (anim.lone, view/rig.js; no picture that is not kept) */
export const LONE = {shift: 8, stretch: 3.2, yawn: 2.8, look: 4.5, slump: 9, fold: 11, spring: 1.9};
function alone(w, dt, night, g){ const a = w.anim; if (w.seated || walks(w) || a.work && a.work !== 'look'){ a.lone = null; return; }
  if ((w.loneT = (w.loneT == null ? rnd([1, 14]) : w.loneT) - dt) > 0) return; if (a.lone){ a.lone = null; w.loneT = rnd([5, 20]); return; }
  const full = w.carryDraw || w.gear && w.gear.weapon && !w.armsOff, r = full ? .55 + Math.random()*.45 : Math.random(); /* (a weapon in hand or on the shoulder stays there: they shift and look about) */ a.lone = lonely(moodOf(w, g)) || (r < (night ? .4 : .14) ? 'yawn' : r < (night ? .55 : .34) ? 'stretch' : r < .75 ? 'shift' : 'look'); w.loneT = LONE[a.lone]; }
/* a word as the sky does something, to whoever is stood by them: two at a time, never to nobody (view/skies.js) */
function skyWord(S, w, k){ if (!S.bubbles || w.staff && w.staff.fam || w.rival || S.bubbles.filter(b => b.sky).length > 1 || S.bubbles.some(b => b.id === w.id) || !hearer(w, [...S.walkers.values()].filter(q => q !== w && up(q)))) return; const L = SKY_SAY[k]; S.bubbles.push({id: w.id, text: L[Math.floor(Math.random()*L.length)], t: 0, sky: true}); }
/* everyone of ws on their own at once, four times a second (S keeps the count); ok(w): who may */
export function idleLife(S, dt, ws, night, ok, g){ const d = S.d && S.d.tiles ? S.d : S.L && S.L.d; feelStep(S.walkers.values(), dt, d && ((x, y) => passable(d, Math.floor(x), Math.floor(y), true)));      /* (what they feel runs its course, and a mood is in the walk: view/bodytalk.js) */
  gazeStep(S, dt, S.walkers.values(), skyNow(g, 0), g, (w, k) => skyWord(S, w, k));      /* (an eclipse, a falling star: they stop and look up, view/skies.js) */
  if ((S.idlT = (S.idlT || 0) - dt) > 0) return; S.idlT = .25; for (const w of ws) if (!w.animal && w.anim){ w.anim.low = moodOf(w, g) < LOW; if (ok(w)) alone(w, .25, night, g); else w.anim.lone = null; } }
/* a line is said only if somebody can hear it as it comes up (iq-m5-434): an answer waits a second or three for its turn, and
   whoever it was for may have walked off by then. Looked at as it shows and four times a second while it is up: somebody
   awake within CHAT.apart and in the same place (or right beside); else it is not said, or ends as the last to hear it goes,
   with what was left of its conversation */
const up = q => !(q.animal || q.cart || q.away || q.inTent || q.lying || q.downed || q.upstairs || q.dead || q.job && /^(sleep|loft|ownroom)$/.test(q.job.act));
export function stillHeard(B, W, same){ let cut = null, A = null;
  for (const b of B) if (b.t >= 0 && !b.carry && !(b.t < b.ear)){ b.ear = b.t + .25; A = A || [...W.values()].filter(up); const w = W.get(b.id) || A.find(q => q.id === b.id);
    if (w && !A.some(q => { const d = q === w ? 9 : far(q, w); return d < 2.2 || d <= CHAT.apart && (!same || same(w, q)); })) (cut = cut || new Set()).add(b).add(b.c != null ? b.c : b); }
  return cut ? B.filter(b => !cut.has(b) && !(b.t < 0 && cut.has(b.c))) : B; }
/* how long till the next word where a few sit about, on average m seconds and never by the clock */
export const spell = m => 1.5 - Math.log(1 - Math.random())*m;
let CID = 0;
export class Chatter {
  constructor(){ this.next = 1 + Math.random(); this.live = []; this.chk = 0; this.age = 0; this.began = 0; }
  /* words not yet said are dropped, those on the screen are let finish */
  hush(bubbles, id){ const cs = id != null ? this.live.filter(L => L.ids.includes(id)) : this.live.slice(); if (!cs.length) return bubbles; const S = new Set(cs.map(L => L.c)); this.live = this.live.filter(L => !S.has(L.c)); return bubbles.filter(b => !(S.has(b.c) && b.t < 0)); }
  tick(m){ let B = m.bubbles; this.age += m.dt; if (this.age > CHAT.warm && !this.read){ this.read = true; library(); return B; }      /* (the library read once, on a frame of its own) */
    if ((this.chk -= m.dt) <= 0){ this.chk = .4; for (const L of this.live.slice()){ const ws = L.ids.map(m.fit); if (ws.some(w => !w) || ws.some(w => far(w, ws[0]) > CHAT.apart)) B = this.hush(B, L.ids[0]); }
      this.live = this.live.filter(L => B.some(b => b.c === L.c)); }
    if (this.live.length) heed(B, this.live, m.fit, m.g);
    if (!this.read || (this.next -= m.dt) > 0) return B; this.next = CHAT.look;
    const P = m.people(); if (P.length < 2) return B;
    const cap = m.quiet ? 1 : Math.max(1, Math.min(CHAT.max, Math.round(P.length/CHAT.each))); if (this.live.length >= cap || !begins(P, 1)) return B;
    const busy = new Set(B.map(b => b.id)), talking = B.map(b => m.fit(b.id)).filter(Boolean), free = P.filter(q => !busy.has(q.w.id)), room = free.filter(q => !talking.some(t => far(t, q.w) < CHAT.clear)), from = room.length ? room : free;
    for (let k = 0; k < 4 && from.length; k++){ const A = draw(from), near = free.filter(q => q !== A && far(q.w, A.w) <= CHAT.near && (!m.near || m.near(A.w, q.w))).map(q => [far(q.w, A.w) + Math.random()*1.4, q]).sort((a, b) => a[0] - b[0]).map(q => q[1]); if (!near.length) continue;
      const C = near.length > 1 && Math.random() < CHAT.three ? near[1] : null, o = Object.assign({}, m.o(A.w)); o.soft = A.soft || near[0].soft || !!C && C.soft;
      const T = C && lifeTalk(m.g, A.p, near[0].p, C.p, o) || lifeTalk(m.g, A.p, near[0].p, null, o); if (!T) continue;
      const by = new Map([A, near[0], C].filter(Boolean).map(q => [q.p, q.w])), c = ++CID, ids = [...new Set(T.turns.map(first))].map(p => by.get(p).id); let at = 0;
      T.turns.forEach(([p, text], i) => { const w = by.get(p), mine = lineTime(text), nx = T.turns[i + 1]; B.push({id: w.id, text, t: at ? -at : 0, c, till: Math.min(CHAT.stay, mine + (nx ? lineTime(nx[1])*.8 : 1.2))}); at += mine; });
      this.live.push({c, ids, tone: toneOf(T.topic, T.mood === 'gloomy' || o.soft)}); this.began++; this.last = T; for (const w of by.values()) turnTo(w, [...by.values()].find(z => z !== w));
      return B; }
    return B; } }
/* a bubble's time on the screen: its own (till), else the view's; and done once its speaker's next line comes up */
export const bubbleOn = (b, stay, B) => b.t < (b.till || stay) && !(B && b.t > 0 && B.some(q => q !== b && q.id === b.id && q.t >= 0 && q.t < b.t));
