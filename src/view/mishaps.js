/* Small things that go wrong at the hall (the owner, 28 Dec: "pranks, burnt dinners and lost bets"). Each comes of what
   people are truly at, plays out in full where anybody can watch it, and is over:
     - burnt: a cook called off the pot while a meal is coming finds it has caught: smoke, a run back, a cloth flapped at it,
       and bread and cheese carried round in place of the stew. The meal is late, never missed.
     - prank: somebody with mischief in them fetches a pail, a scoop of flour or a snowball and creeps up on a friend at
       their ease, who laughs, sulks or gives chase, then dries off by the fire.
     - bet: a game of cards done, whoever has the poorer head for them works it off where the winner can watch.
   One at a time, by cause and chance, never by a clock; never in a raid or after a defeat (map.low), never on the wounded,
   the low or Alastair's family. View only: draws from Math.random, keeps nothing in the save, costs nobody anything.
   map.mis.now() is where it is happening, for a camera to find. */
import { put } from './bodytalk.js';
import { rise, unseat } from './seating.js';
import { snowNow } from './snowlie.js';
import { hearer } from './chatter.js';
import { hasTrait } from '../sim/people.js';
import { passable } from '../sim/path.js';
import { speak } from '../sim/voices.js';
import { MISHAP_SAY } from '../sim/talklines/life12.js';
/* burn: a pot left with a meal coming catches; prank: a look round finds somebody up to it; bet: a game had something on it;
   seen: that much likelier where the player is looking; gap: game seconds before anything else goes wrong */
export const MISHAP = {burn: .05, prank: .02, bet: .12, seen: 3, gap: [260, 620], look: [4, 9], hours: [7, 21.3], smoke: 7, chase: [5, 8]};
const rnd = ([a, b]) => a + Math.random()*(b - a), pick = a => a[Math.floor(Math.random()*a.length)], far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const first = w => (w.name || '').split(/[ ,]/)[0], walks = w => !!(w.path && w.path.length) || !!w.glide, OUTDOOR = /^(court|garden|orchard|pond|paddock|yard|range|gate)$/;
const chance = (m, w, p) => Math.random() < p*(m.onScreen(w.x, w.y) ? MISHAP.seen : 1);
/* a hero up and about at their own time, sound and in fair spirits: who a prank or a bet may touch */
const easy = (g, w) => { const h = g.heroes[w.name]; return !!h && !w.staff && !w.animal && !w.downed && !w.upstairs && !w.leave && !w.leaving && !w.loftMove && !w.onLoft && !!w.job && w.job.phase === 'free' && !w.job.mis && !w.job.meal && !w.job.hail && !((h.injuredUntil || 0) > (g.clock || 0)) && (h.mood || 0) > -.25; };
/* how much mischief is in somebody, and how good a head they have for cards: what they are, never a throw of dice */
const sly = (g, w) => { const h = g.heroes[w.name]; return (hasTrait(h, 'cheerful') ? 2 : 0) + (hasTrait(h, 'curious') || hasTrait(h, 'glory') ? 1 : 0) + (h.cls === 'rogue' || h.cls === 'bard' ? 2 : 0) + ((h.mood || 0) > .4 ? 1 : 0) - (hasTrait(h, 'grumpy') || hasTrait(h, 'pious') ? 3 : 0); };
export const wit = (g, w) => { const h = g.heroes[w.name]; return (h.cls === 'rogue' ? 3 : h.cls === 'bard' || h.cls === 'warlock' ? 2 : 0) + (hasTrait(h, 'bookish') || hasTrait(h, 'vigilant') ? 2 : 0) + (hasTrait(h, 'cautious') ? 1 : 0) - (hasTrait(h, 'greedy') || hasTrait(h, 'brave') ? 2 : 0) - (hasTrait(h, 'lazy') ? 1 : 0) + (h.mood || 0); };
export const takesIt = (g, w) => { const h = g.heroes[w.name]; return hasTrait(h, 'grumpy') || (h.mood || 0) < -.1 ? 'sulk' : hasTrait(h, 'cheerful') || (h.mood || 0) > .5 ? 'laugh' : hasTrait(h, 'brave') || hasTrait(h, 'strong') || hasTrait(h, 'glory') || h.cls === 'berserker' ? 'chase' : hasTrait(h, 'pious') || hasTrait(h, 'bookish') || hasTrait(h, 'lazy') ? 'sulk' : pick(['laugh', 'chase']); };

export class Mishaps {
  constructor(nameOf){ this.nameOf = nameOf; this.on = null; this.quiet = 40 + Math.random()*120; this.lookT = 3; this.last = null; this.pots = new Map(); this.cards = new Map(); this.late = null; }
  now(){ const o = this.on; return o ? {k: o.k, x: o.v ? o.v.x : o.at[0], y: o.v ? o.v.y : o.at[1]} : null; }
  /* a step of dt for the hall m */
  tick(m, g, dt, raid){
    if (raid){ this.on = null; this.late = null; this.cards.clear(); return; } const o = this.on;
    if (o){ if (this[o.k](m, g, dt, o) === false){ if (this.on === o) this.on = null; this.quiet = rnd(MISHAP.gap); } return; }
    this.quiet -= dt; const may = this.quiet <= 0 && !m.low; this.potsLeft(m, g, may); if ((this.lookT -= dt) > 0) return; this.lookT = rnd(MISHAP.look); this.cardsDone(m, g, may);
    if (may && !this.on && m.hourF > MISHAP.hours[0] && m.hourF < MISHAP.hours[1]) this.mischief(m, g); }
  begin(k, o, g){ this.on = Object.assign({k, step: 0, t: 0, f: 0}, o); this.last = {k, by: first(o.p || o.cook), to: o.v ? first(o.v) : null, room: o.room || null, at: g.clock || 0}; return this.on; }
  /* w sent to at with something to do there; J.mis marks it, so the rest of the day leaves them be and we know it is ours */
  send(m, w, at, J, face){ const near = Math.hypot(at[0] - w.x, at[1] - w.y) < .25, way = near ? [] : m.route(w, at[0], at[1]); if (!way) return false; const phase = w.job && w.job.phase;
    if (w.seated) rise(w); else if (w.seatGo) unseat(w, m.seats); w.path = way; w.wait = 0; w.t = 0; w.feltN = null; w.job = Object.assign({act: 'use', pose: 'look', dur: 30, phase, mis: this.on || true, spot: {at, face}, go: at}, J); return true; }
  mine(o, w){ return !!w && !!w.job && w.job.mis === o && !w.leave; }
  /* a word from w's own bank, only with somebody by to hear it */
  say(m, w, bank){ const L = MISHAP_SAY[bank]; if (!L || m.bubbles.some(b => b.id === w.id && b.t >= 0) || !hearer(w, [...m.walkers.values()].filter(q => q !== w && !q.animal && !q.downed && !q.upstairs))) return;
    const h = m.g && m.g.heroes[w.name]; m.bubbles = m.bubbles.filter(b => b.id !== w.id); m.bubbles.push({id: w.id, text: speak(w.staff || {name: w.name, cls: w.cls, traits: h && h.traits || []}, pick(L)), t: 0}); }
  /* everybody by who sees it takes it as they would */
  seen(m, x, y, R, skip, wait = 0){ for (const w of m.walkers.values()) if (!skip.includes(w) && !w.animal && !w.downed && !w.upstairs && !walks(w) && Math.hypot(w.x - x, w.y - y) < R && m.roomAt(w.x, w.y) === m.roomAt(x, y) && Math.random() < .75){ const h = m.g && m.g.heroes[w.name]; put(w, h && hasTrait(h, 'grumpy') ? 'shake' : pick(['laugh', 'laugh', 'chuckle', 'shake']), wait + Math.random()*.8); } }

  /* ---- a pot left ---- */
  /* the cooks and their pots: the mess cook's, and Nell's hearth in the tavern */
  potsLeft(m, g, may){ for (const id of ['s_messcook', 's_cook']){ const w = m.walkers.get(id); if (!w || !w.job) continue; const pot = id === 's_messcook' ? m.L.messLay && m.L.messLay.pot : m.S && m.S.hearth.find(q => m.inRoom(q.at, 'tavern')); if (!pot) continue;
      const by = Math.hypot(w.x - pot.at[0], w.y - pot.at[1]) < 1.2, was = this.pots.get(id); this.pots.set(id, by && !walks(w)); if (!was || !walks(w) || !may || w.job.act === 'sleep' || !this.mealNear(m)) continue;
      if (chance(m, w, MISHAP.burn)){ this.begin('burnt', {cook: w, pot, at: pot.face ? [pot.face.x, pot.face.y] : pot.at, room: id === 's_messcook' ? 'mess' : 'tavern', meal: this.mealNear(m), sm: 0, e: 0, see: 4 + Math.random()*3}, g); return; } } }
  /* the meal on the table or an hour off, by the hall's own day */
  mealNear(m){ const h = m.hourF; return h > 6 && h < 8.6 ? 'breakfast' : h > 11.3 && h < 13.4 ? 'lunch' : h > 17.4 && h < 19.6 ? 'dinner' : null; }
  burnt(m, g, dt, o){ const c = o.cook, S = o.step; o.t += dt; o.sm = Math.max(0, Math.min(1, o.sm + dt*(S < 1 || S === 1 && o.f < 3 ? 1/MISHAP.smoke : -.09)));
    if ((o.e -= dt) <= 0 && o.sm > .04){ o.e = .15 + (1 - o.sm)*.45; m.events.push({type: 'mis', kind: 'smoke', x: o.at[0] + (Math.random() - .5)*.3, y: o.at[1] + (Math.random() - .5)*.3, z: 12, k: o.sm}); }
    if (S > 0 && S < 3 && !this.mine(o, c) || m.walkers.get(c.id) !== c) return o.sm > .04 ? undefined : false;
    if (S === 0){ if (o.t < o.see || c.glide) return; if (!this.send(m, c, o.pot.at, {pose: 'flap', dur: 40, sp: 2, words: 'Running for the pot: something is burning.'}, o.pot.face)) return false; this.late = {room: o.room, meal: o.meal, bread: false}; o.step = 1; return; }
    if (S === 1){ if (walks(c)) return; if (!o.f){ c.job.words = 'Flapping a cloth at a pot of burnt stew.'; this.say(m, c, 'cook'); this.seen(m, c.x, c.y, 9, [c], .6); } o.f += dt; if (o.f < 8) return;
      const tub = o.room === 'mess' && m.L.messLay.tub || o.pot; o.f = 0; o.step = 2; if (!this.send(m, c, tub.at, {pose: 'wash', dur: 40, words: 'Scraping the black out of a burnt pot.'}, tub.face)) return false; return; }
    if (S === 2){ if (walks(c) || (o.f += dt) < 11) return; o.step = 3; o.given = 0; o.f = 0; }
    /* bread and cheese carried round to those who have sat down, a table at a time */
    if ((o.f += dt) > 150 || o.given > 4 || this.mealNear(m) !== o.meal) { this.late = this.late && Object.assign(this.late, {bread: true}); return false; }
    if (this.mine(o, c)){ if (!walks(c) && c.job.act === 'serve' && !c.job.set){ c.job.set = true; o.given++; this.late.bread = true; } if (c.job.act === 'serve' && !(c.job.set && c.t > c.job.dur - .3)) return; }
    const D = m.dinersNow().filter(w => m.inRoom([w.x, w.y], o.room) && !(o.had || (o.had = new Set())).has(w)); if (!D.length){ if (!this.mine(o, c)) return; c.job.dur = c.t + 1; return; }
    const w = D.sort((a, b) => far(a, c) - far(b, c))[0], at = m.bedside(w); o.had.add(w); if (at) this.send(m, c, at, {act: 'serve', pose: 'board', carry: 'board', dur: 2.6, words: 'Carrying round bread and cheese: the stew burnt.'}, w); }
  /* somebody sat at a meal in that room: null, or what is before them ('none' until the bread comes) */
  table(m, w, J){ const L = this.late; if (!L) return null; if (this.mealNear(m) !== L.meal && !(this.on && this.on.k === 'burnt')){ this.late = null; return null; } if (J.room !== L.room || J.meal !== L.meal) return null;
    J.words = L.bread ? `Bread and cheese for ${L.meal} in ${this.nameOf(L.room)}: the stew burnt.` : `At the table in ${this.nameOf(L.room)}, waiting to hear what is left of ${L.meal}.`; return L.bread ? 'bread' : 'none'; }

  /* ---- mischief ---- */
  mischief(m, g){ const E = [...m.walkers.values()].filter(w => easy(g, w) && !walks(w)); for (const p of E){ if (sly(g, p) < 2 || !chance(m, p, MISHAP.prank)) continue;
      const V = E.filter(v => v !== p && v.job.kind && !/^(game|use|walk|chat)$/.test(v.job.kind) && far(v, p) > 2.5 && far(v, p) < 15 && this.howFor(m, v)); if (V.length && this.prankOn(m, g, p, pick(V))) return; } }
  /* what can be tipped over them where they are: snow where it lies, a pail out of doors on a mild dry day, flour by a hearth */
  howFor(m, v){ const r = m.roomAt(v.x, v.y); if (!r) return null; if (/^(tavern|great|mess|lodge)$/.test(r)) return 'flour'; if (!OUTDOOR.test(r) || m.wet() > 0) return null;
    const s = snowNow(m.L.d, null, true); return s && s.lv > .35 ? 'snow' : s && s.lv > .05 ? null : 'water'; }
  prankOn(m, g, p, v){ const how = this.howFor(m, v); if (!how || [...m.walkers.values()].filter(q => q !== v && q !== p && !q.animal && far(q, v) < 1.9).length > (how === 'flour' ? 1 : 0)) return null;      /* (never in the thick of a crowd: nobody would see it) */
    let src = null; const way = q => far(q, p) + far(q, v);      /* (there for it, and on to them) */
    if (how === 'water'){ const W = (m.objs || []).concat(m.L.d.props || []).filter(q => /well|trough|butt|pump|fountain/.test(q.type || '')).sort((a, b) => way(a) - way(b))[0]; if (W && way(W) < 24) src = {at: m.bedside(W), face: W}; }
    else if (how === 'flour'){ const M = m.roomAt(v.x, v.y) === 'mess' && m.L.messLay; src = M ? M.flour : m.S.hearth.filter(q => m.inRoom(q.at, m.roomAt(v.x, v.y)))[0]; }
    if (!src || !src.at) src = how === 'snow' ? {at: [p.x, p.y], face: v} : null; if (!src) return null;
    const o = this.begin('prank', {p, v, how, vj: v.job, at: [v.x, v.y], room: m.roomAt(v.x, v.y)}, g); if (!this.send(m, p, src.at, {pose: 'rummage', dur: 40, words: 'Up to something.'}, src.face)){ this.on = null; return null; } v.job.dur = Math.max(v.job.dur || 0, v.t + 100); return o; }
  /* where to do it from: at their back, or for a snowball a few paces off with nothing between */
  from(m, o){ const v = o.v, d = m.L.d, open = (x, y) => passable(d, Math.floor(x), Math.floor(y), true); let best = null, bs = -9; const R = o.how === 'snow' ? 4 : 1;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++){ const x = Math.floor(v.x) + dx + .5, y = Math.floor(v.y) + dy + .5, l = Math.hypot(x - v.x, y - v.y); if (l < .6 || o.how === 'snow' && (l < 2.6 || l > 4.4) || !open(x, y) || m.roomAt(x, y) !== o.room) continue;
      if (R > 1){ let clear = true; for (let k = 1; k < 6 && clear; k++) clear = open(v.x + (x - v.x)*(.3 + k*.12), v.y + (y - v.y)*(.3 + k*.12)); if (!clear) continue; } const s = -((x - v.x) - (y - v.y))*v.facing/l - .35*((x - v.x) + (y - v.y))/l + Math.random()*.2;      /* (at their back, and up the screen of them, so what is in the hand is seen) */
      if (s > bs){ bs = s; best = [x, y]; } } return best; }
  prank(m, g, dt, o){ const {p, v} = o; o.t += dt; const S = o.step; if (o.t > 130 || !this.mine(o, p) && S < 5 || m.walkers.get(v.name) !== v && m.walkers.get(v.id) !== v) return false;
    if (S < 3 && (v.job !== o.vj || walks(v))){ p.job.dur = p.t; return false; }      /* (they have got up and gone: nothing doing) */
    if (S === 0){ if (walks(p) || (o.f += dt) < 2.6) return; const at = this.from(m, o), hold = {water: 'pail', flour: 'scoop', snow: 'snowball'}[o.how]; if (!at || !this.send(m, p, at, {pose: hold, carry: hold, sp: .62, dur: 60, words: 'Up to something.'}, v)){ p.job.dur = p.t; return false; } o.step = 1; o.f = 0; return; }
    if (S === 1){ p.job.sp = far(p, v) < 5 ? .62 : 1.15; if (walks(p) || (o.f += dt) < 1.9) return; o.step = 2; o.f = 0; p.job.pose = o.how === 'snow' ? 'lob' : 'tip'; if (o.how === 'snow') m.events.push({type: 'mis', kind: 'ball', x0: p.x, y0: p.y, x: v.x, y: v.y, z: 16}); return; }
    if (S === 2){ if (!o.hit && (o.f += dt) > .34){ o.hit = true; o.f = 0; m.events.push({type: 'mis', kind: o.how, x: v.x, y: v.y, z: v.seated ? 22 : 27, x0: p.x, y0: p.y, f: p.facing}); } if (!o.hit || (o.f += dt) < .5) return;      /* (it lands, and only then are they up) */
      o.take = takesIt(g, v); const at = v.seated ? v.seated.ap.slice() : [v.x, v.y]; this.send(m, v, at, {dur: 90, words: {water: 'Soaked to the skin.', flour: 'White with flour from the hair down.', snow: 'Snow down the back of the neck.'}[o.how]}, p); o.step = 3; o.f = 0; o.wet = 26; p.job.words = `Very pleased about what just happened to ${first(v)}.`; return; }
    if (o.how !== 'flour' && (o.wet -= dt) > 0 && (o.e = (o.e || 0) - dt) <= 0){ o.e = .3 + Math.random()*.5; m.events.push({type: 'mis', kind: 'drip', x: v.x, y: v.y, z: 9}); }
    if (S === 3){ if (!this.mine(o, v)) return false; if (v.glide) return; if (!o.f){ if (p.job.pose !== 'look') p.job.pose = 'look'; put(v, 'fling'); this.say(m, v, 'victim'); this.seen(m, v.x, v.y, 8, [p, v], .4); } o.f += dt; if (o.f > .5 && !o.ha){ o.ha = true; p.anim.work = 'look'; put(p, 'laugh'); } if (o.f < 1.7) return; o.step = 4; o.f = 0; o.run = o.take === 'chase' ? rnd(MISHAP.chase) : 0; if (o.take === 'laugh') put(v, 'laugh', .2); else if (o.take === 'sulk' && put(v, 'fold', .1)) v.feltN.from = p; }
    if (S === 4 || o.step === 4){ o.f += dt; if (o.run > 0){ if (!this.mine(o, v)) return false; if ((o.run -= dt) > 0 && !(o.f > 2.5 && far(p, v) < .9)){ p.feltN = null;
          if (!walks(p)){ let to = null; for (let k = 0; k < 5 && !to; k++){ const q = m.spot(o.room); if (Math.hypot(q[0] - v.x, q[1] - v.y) > 3 || k > 2) to = q; } this.send(m, p, to, {sp: 1.9, dur: 60, words: `Running from ${first(v)}.`}, v); }
          if ((o.re = (o.re || 0) - dt) <= 0){ o.re = .7; const at = m.bedside(p); if (at) this.send(m, v, at, {sp: 1.75, dur: 60, words: `After ${first(p)}, dripping.`.replace('dripping', o.how === 'flour' ? 'shedding flour' : 'dripping')}, p); } return; }
        o.run = 0; o.f = 0; for (const w of [p, v]){ w.path = []; this.send(m, w, [w.x, w.y], {dur: 60, words: 'Out of breath.'}, w === p ? v : p); } put(v, 'fling', .2); put(p, 'laugh', .5); return; }
      if (o.f < 3.4) return; if (o.take !== 'sulk' && far(p, v) < 1.4 && put(v, 'pat')) v.feltN.q = p; o.step = 5; o.f = 0; return; }
    /* and off to get dry, or to brush it out */
    if (S === 5){ if ((o.f += dt) < (o.take === 'sulk' ? 5 : 2)) return; if (this.mine(o, p)) p.job.dur = p.t; if (!this.mine(o, v)) return false; const H = m.S.hearth.filter(q => m.inRoom(q.at, 'tavern') || m.inRoom(q.at, 'great')).sort((a, b) => Math.hypot(a.at[0] - v.x, a.at[1] - v.y) - Math.hypot(b.at[0] - v.x, b.at[1] - v.y))[0] || m.QS && m.QS.camp && {at: m.bedside({x: m.QS.camp[0], y: m.QS.camp[1]}), face: {x: m.QS.camp[0], y: m.QS.camp[1]}};
      if (o.how === 'flour') this.send(m, v, [v.x, v.y], {pose: 'wipe', dur: 7, words: 'Beating flour out of everything.'}); else if (H && H.at) this.send(m, v, H.at, {act: 'warm', pose: 'warm', dur: 34, words: 'Drying off by the fire.'}, H.face); else v.job.dur = v.t; o.step = 6; o.f = 0; return; }
    if (!this.mine(o, v)) return false; if (o.how === 'flour' && (o.e = (o.e || 0) - dt) <= 0){ o.e = .8; m.events.push({type: 'mis', kind: 'dusting', x: v.x, y: v.y, z: 16}); } }

  /* ---- something on the cards ---- */
  cardsDone(m, g, may){ const now = new Map(), t = this.clockOf(g); for (const w of m.walkers.values()) if (w.seated && !w.glide && w.job && w.job.kind === 'game' && g.heroes[w.name]){ const c = this.cards.get(w); now.set(w, c || {t}); }
    if (may && !this.on) for (const [w, c] of this.cards){ if (now.has(w) || t - c.t < 22 || !easy(g, w) || w.job.kind === 'game') continue; const q = [...this.cards.keys()].find(q => q !== w && easy(g, q) && t - this.cards.get(q).t > 18 && Math.hypot(q.x - w.x, q.y - w.y) < 3.6 + (walks(w) ? 8 : 0)); if (!q || !chance(m, w, MISHAP.bet)) continue; this.betOver(m, g, w, q); break; }
    this.cards = now; }
  clockOf(g){ return g.clock || 0; }
  betOver(m, g, a, b){ const [v, p] = wit(g, a) < wit(g, b) ? [a, b] : [b, a], out = m.wet() < 1 && m.hourF < 20 && m.hourF > 7, rooms = out ? ['court', 'garden'] : ['great', 'tavern'], J = m.sweepJob(v, rooms); if (!J) return null;
    const o = this.begin('bet', {p, v, at: J.spot.at, room: J.room}, g), go = J.spot.at, by = m.bedside({x: go[0], y: go[1]}); J.chain = J.chain.concat(Array.from({length: 3}, () => m.spotNear(J.room, v)));
    if (!by || !this.send(m, v, go, Object.assign(J, {mis: o, dur: 6 + Math.random()*3, words: `Sweeping ${this.nameOf(J.room)}: a bet lost to ${first(p)}.`}))){ this.on = null; return null; } this.send(m, p, by, {act: 'stand', pose: 'sip', dur: 400, words: `Mug in hand, watching ${first(v)} work off a bet.`}, v); return o; }
  bet(m, g, dt, o){ const {p, v} = o; o.t += dt; if (!this.mine(o, p)) return false; if (this.mine(o, v) && o.t < 200){ if (walks(p) && !walks(v)) v.job.dur = Math.max(v.job.dur, v.t + 6);      /* (at it till the winner is there to see) */ if (!walks(p)){ if (!o.said && !walks(v) && far(p, v) < 6){ o.said = true; this.say(m, p, 'winner'); } p.anim.work = 'sip'; if (Math.random() < dt*.07) put(p, pick(['laugh', 'chuckle'])); } if (!walks(p) && far(p, v) > 6 && !walks(v)){ const at = m.bedside(v); if (at) this.send(m, p, at, {act: 'stand', pose: 'sip', dur: 400, words: p.job.words}, v); } return; }
    if (!o.end){ o.end = true; o.f = 0; if (far(p, v) < 1.4 && put(p, 'pat')) p.feltN.q = v; else put(p, 'chuckle'); } if ((o.f += dt) > 2.4){ p.job.dur = p.t; if (this.mine(o, v)){ v.job.chain = []; v.job.dur = v.t; } return false; } }      /* (the broom put down with it, however long it took: he swept on for minutes when the time ran out first) */
}

/* ---- how it is drawn: smoke, water, flour, snow (view/world.js, one of its effects: f {kind, x, y, z, t, parts, ...}) ---- */
export const MIS_LIFE = {smoke: 2.6, water: 1, flour: 1.7, snow: .8, ball: .34, drip: .5, dusting: .9};
export const misParts = kind => Array.from({length: {smoke: 5, water: 40, flour: 20, snow: 14, ball: 1, drip: 2, dusting: 5}[kind] || 4}, () => [(Math.random() - .5)*2, Math.random(), Math.random()]);
const COL = {smoke: ['#2e2a2e', '#443e42', '#5e565a'], water: ['#dff2ff', '#8fc3e6', '#5f98c6'], flour: ['#fffaf0', '#ece2cf', '#d8ccb4'], snow: ['#ffffff', '#e2ecf6', '#c2d2e4'], drip: ['#bfe0f4', '#8fc3e6', '#8fc3e6'], dusting: ['#fffaf0', '#ece2cf', '#ece2cf']};
/* a soft lump of whole pixels, its corners off so it never shows a straight cut edge */
const lump = (g, x, y, r) => { x = Math.round(x); y = Math.round(y); r = Math.max(1, Math.round(r)); if (r < 2) return g.fillRect(x, y, r, r); g.fillRect(x - r + 1, y - r, 2*r - 2, 2*r); g.fillRect(x - r, y - r + 1, 2*r, 2*r - 2); };
export function drawMis(g, f, S){ const k = f.t/f.life, C = COL[f.kind] || COL.snow, [x, y] = S(f.x, f.y);
  if (f.kind === 'ball'){ const [a, b] = S(f.x0, f.y0); g.fillStyle = '#ffffff'; g.fillRect(Math.round(a + (x - a)*k) - 1, Math.round(b + (y - b)*k - f.z - Math.sin(k*Math.PI)*7) - 1, 3, 2); g.fillStyle = '#c2d2e4'; g.fillRect(Math.round(a + (x - a)*k) - 1, Math.round(b + (y - b)*k - f.z - Math.sin(k*Math.PI)*7) + 1, 2, 1); return; }
  for (const [vx, vy, c] of f.parts){ g.fillStyle = C[Math.floor(c*3) % 3];
    if (f.kind === 'smoke'){ const tt = Math.max(0, k*1.2 - c*.2); if (tt <= 0 || tt >= 1) continue; g.globalAlpha = Math.sin(Math.PI*Math.min(1, tt*1.1 + .12))*.72*(f.d || 1); lump(g, x + vx*(2 + tt*10) + Math.sin(tt*4 + c*7)*2.5, y - f.z - tt*(34 + vy*14), 2 + tt*6*(.6 + c*.6)); }
    /* out of the pail in a sheet, over the head and off them every way, and a splash on the ground */
    else if (f.kind === 'water'){ const [a, b] = S(f.x0, f.y0), t = f.t - vy*.22; if (t < 0) continue; const T = .2; if (t < T){ const e = t/T; g.globalAlpha = .95; const h = a + 15*(f.f || 1); g.fillRect(Math.round(h + (x - h)*e + vx*2), Math.round(b - 29 + (y - f.z - b + 29)*e*e + (c - .5)*3), 2, c > .4 ? 3 : 2); continue; }
      const u = t - T, up = f.z + 16*c*u*3 - 150*u*u; if (up > 0){ g.globalAlpha = .92; g.fillRect(Math.round(x + vx*(4 + u*26)), Math.round(y - up), c > .7 ? 2 : 1, c > .35 ? 2 : 1); } else if (k < .92){ g.globalAlpha = .7*(1 - k); g.fillRect(Math.round(x + vx*13), Math.round(y + (c - .5)*8), 3, 1); } }
    else if (f.kind === 'flour' || f.kind === 'dusting'){ const big = f.kind === 'flour', e = 1 - Math.pow(1 - k, 3); g.globalAlpha = (1 - k)*(big ? .8 : .55); lump(g, x + vx*e*(big ? 12 : 6), y - f.z + (vy - .5)*e*(big ? 14 : 5) + k*k*(big ? 14 : 9), big ? 1 + e*3*c : 1); }
    else if (f.kind === 'snow'){ const t = f.t; g.globalAlpha = 1 - k*.7; const up = f.z + 10*vy*t - 60*t*t + (c - .5)*6; if (up > 0) g.fillRect(Math.round(x + vx*(1 + t*18)), Math.round(y - up), c > .6 ? 2 : 1, 1); }
    else { const up = f.z*(1 - k*k) - vy*3; if (up > 0){ g.globalAlpha = .8; g.fillRect(Math.round(x + vx*3), Math.round(y - up), 1, 1); } } }
  g.globalAlpha = 1; }
