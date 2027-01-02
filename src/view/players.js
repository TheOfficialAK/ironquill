/* The travelling players (the owner's pick of 28 Dec: "plays about you", a troupe that acts out the guild's own deeds, a
   bit wrongly). A painted wagon comes up the road on some afternoons, the players put up their boards and a painted cloth
   in the open, and after supper they play one thing the guild has truly done: the beast is two men in a cloth, the heroes
   are three players in wool wigs, and it never went quite like that. People drift over, sit, laugh, and drift off; in the
   morning the wagon goes. The same play is given at the fairs (view/townstage3.js).
   View only: which days a troupe calls comes from the realm's seed and the day alone, the deed from what the save already
   keeps (read, never written); no gold, renown, mood or time changes hands, and nothing of it is saved. */
import { hashSeed } from '../sim/rng.js';
import { bossFights } from '../sim/hunts.js';
import { raidRecord } from '../sim/warband.js';
import { KINDS } from '../sim/beastdata.js';
import { fillGuild } from '../sim/guildname.js';
import { PLAY_SAY } from '../sim/talklines/life15.js';
import { hasTrait } from '../sim/people.js';
import { COSTUME } from './playmodels.js';
import { playArt, playReady, playSteps } from './propart.js';
import { clothArt, clothStrip, drawCloth, drawWing, drawFoot, wear, partOf } from './playart.js';
import { put } from './bodytalk.js';

const DAY = 1800, BW = 4, BD = 2.2, UP = 10;      // the boards' length and depth in tiles, and how high they stand
const rnd = (a, b) => a + Math.random()*(b - a), pick = L => L[Math.random()*L.length | 0], first = n => String(n || '').split(' ')[0];
export const PLAYS = {span: 8, spread: 6, come: 15.1, curtain: 19.72, latest: 20.9, dark: 22, go: 8.1, cap: 18, near: 16};

/* ---- which deed, and how the players tell it ---- */
const LAND = {heartland: 'fields', vellmarch: 'wood', gloamfen: 'fen', frostspine: 'snow', cinder: 'ash', cinderreach: 'ash', saltcoast: 'sea', highfells: 'snow', rimefields: 'snow', deepweald: 'wood', shatter: 'ash', hoarfast: 'snow', skerry: 'sea'};
const AS = {gryphon: 'bird', phoenix: 'bird', flame: 'bird', treestag: 'elk', thunderelk: 'elk', behemoth: 'boar', oldtusk: 'mammoth', skerry: 'serpent'};
const FAM = {undead: 'ghost', cultist: 'ghost', beast: 'wolf', construct: 'stone', fungal: 'giant', drowned: 'serpent', fey: 'elk', demon: 'dragon', brood: 'spider', giant: 'giant', troll: 'giant'};
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
/* everything of the guild's a troupe could have heard of, newest first: only what is done, won and seen */
export function talesOf(g){ const out = [], R = g.realm || {}, here = n => !!g.heroes[n], comp = ((g.company || {}).members || []).filter(here), who = L => { const P = (L || []).filter(p => p && here(p.name)).map(p => p.name); return P.length > 1 ? P : comp; };
  try { const B = bossFights(g); for (const e of [...B.last, ...B.great]) if (e.won){ const K = e.beast && KINDS[e.beast]; if (K){ const look = String(K.look || '').split(':')[1]; out.push({k: 'beast', day: e.day, foe: K.name, as: AS[look] || (look in COSTUME ? look : 'dragon'), land: LAND[e.land] || LAND[(K.homes || [])[0]] || 'fields', who: who(e.party)}); }
      else if (e.k === 'giant') out.push({k: 'beast', day: e.day, foe: 'the Giant', as: 'giant', land: 'cave', who: who(e.party)}); } } catch (x) { /* an old save without the record: the other deeds */ }
  try { for (const e of raidRecord(g)) if (e.name && (e.kind === 'onus' ? e.held : e.won)) out.push({k: e.kind === 'onus' ? 'held' : 'raid', day: e.day, foe: e.name, as: null, land: 'hall', who: comp}); } catch (x) { /* as above */ }
  const F = (g.fame || {}).firsts || {}, T = (g.trophies || []).filter(t => t && t.name && t.look !== 'laurel');
  for (const k in F) if (F[k] && F[k].name){ const t = T.find(q => q.site === F[k].site); out.push({k: 'deep', day: F[k].day || 1, foe: F[k].name, as: FAM[t && t.fam] || ['ghost', 'spider', 'stone', 'dragon'][hashSeed('deep', F[k].name) % 4], land: 'cave', who: comp}); }
  if (comp.length > 1) out.push({k: 'start', day: 1, foe: 'the empty hall', as: 'ghost', land: 'hall', who: comp});
  const seen = new Set(); return out.filter(t => t.who.length > 1 && !seen.has(t.k + t.foe) && seen.add(t.k + t.foe)).sort((a, b) => b.day - a.day); }
/* the one they give this time: news first, else round the ones they know, never the same twice running */
export function taleFor(g, seed, n = 0, deed){ const L = talesOf(g), day = (g.clock || 0)/DAY | 0; if (!L.length) return null; const t = Object.assign({}, L.find(q => deed && q.foe === deed) || (day - L[0].day < PLAYS.span + 2 ? L[0] : L[((seed % 97) + n) % L.length]));
  t.seed = seed; const W = t.who.slice(), k = seed % W.length; t.who = [...W.slice(k), ...W.slice(0, k)].slice(0, 4); return t; }

/* ---- a performance ---- */
const FOLK = [['tf_bard', 'tf_man_b', 'tf_woman_c', 'tf_man_d', 'tf_woman_a'], ['tf_scholar', 'tf_woman_b', 'tf_man_a', 'tf_man_c', 'tf_wench'], ['tf_elder', 'tf_man_c', 'tf_woman_d', 'tf_woman_b', 'tf_farmer']];
const WRONG = ['fish', 'ladle', 'goose', 'broom'];
export class Play {
  /* x, y the back corner of the boards; env: {say(w, text), react(kinds, share, wait)} what the place does with a word or a laugh; wagon: where theirs stands */
  constructor(x, y, liv, tale, env, wagon){ Object.assign(this, {x, y, liv: liv % 3, tale, env, wagon, t: 0, gap: 0, up: 0, built: 0, done: false, wait: null, warm: null, foes: [], lights: 0}); this.seed = tale ? tale.seed : liv; this.C = null;
    this.men = FOLK[this.liv].map((l, i) => this.man('pl_' + i, l, x + rnd(0, 3.5), y - .9 - (i % 2)*.4)); this.lead = this.men[0]; this.P = this.men.slice(1, 4); this.fifth = this.men[4];
    for (const m of this.men) m.off = true; this.goose = this.seed >> 3 & 3; if (tale) this.cast(); }
  man(id, look, x, y){ return {id, name: '', cls: 'folk', gear: null, layers: [look], x, y, px: x, py: y, alive: true, downed: false, hp: 1, maxHp: 1, facing: -1, anim: {walk: 0, work: null, atk: 0, hit: 0, cast: 0}, path: null, lift: 0, off: false, player: true, sp: 1.3, hold: null}; }
  cast(){ const g = this.env.g, T = this.tale; this.parts = T.who.map(n => partOf(n, (g.heroes[n] || {}).cls)); this.C = null; this.land = T.land;
    if (T.as){ this.v = COSTUME[T.as] || 0; const b = this.man('pl_beast', 'tf_man_a', this.x + 3.2, this.y - .7); b.art = (d, f) => playArt('pp_beast', this.beastLook(b, f), b.lie || b._dir === 3 || b._dir === 2 && this.v >= COSTUME.giant ? 1 : b._dir || 0); b.off = true; b.sp = 1.15; b.beast = true; b._dir = 1; b.odo = 0; this.foes = [b]; }
    else { this.foes = [this.lead, this.fifth]; } }
  beastLook(b, f){ return this.v | (b.lie ? 64 : (b.jaw ? 32 : 0) | (f ? 16 : 0)); }
  /* everything they will want painted, a few milliseconds at a time while the wagon stands there */
  prep(ms = 3){ if (this.ready) return true; if (!this.warm){ const L = [['pp_boards', this.liv, 0], ['pp_wagon', this.liv, 0]]; if (this.tale && this.tale.as) for (const [q, d] of [[0, 1], [32, 1], [0, 0], [16, 0], [0, 2], [16, 2], [16, 1], [48, 1], [64, 1]]) L.push(['pp_beast', this.v | q, d]); this.warm = L; }
    const t0 = performance.now(); while (this.warm.length){ if (!this.gen) this.gen = playSteps(...this.warm[0]); if (this.gen.next().done){ this.gen = null; this.warm.shift(); } if (performance.now() - t0 > ms) return false; } return (this.ready = true); }

  /* ---- moving about: w goes by the points given, in the boards' own tiles ---- */
  to(w, pts, sp){ w.path = pts.map(([u, v]) => [this.x + u, this.y + v]); w.sp = sp || 1.3; w.off = false; if (w.anim) w.anim.work = null; return () => !w.path; }
  at(w, u, v){ w.x = w.px = this.x + u; w.y = w.py = this.y + v; w.off = false; }
  face(w, q){ const dx = q.x - w.x, dy = q.y - w.y; if (Math.abs(dx - dy) > .1) w.facing = dx - dy > 0 ? 1 : -1; if (w.beast) w._dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : 1; }
  front(w){ w.facing = -1; if (w.beast) w._dir = 1; }
  pose(w, k){ w.anim.work = k; }
  say(w, bank){ const L = PLAY_SAY[bank]; if (!L) return 0; const T = this.tale || {}, H = this.parts || [], s = fillGuild(this.fresh(L).replace(/\{foe\}/g, T.foe || '').replace(/\{a\}/g, first((w.part || H[0] || {}).name)).replace(/\{b\}/g, first((H[1] || {}).name)).replace(/\{c\}/g, first((H[2] || {}).name))); this.env.say(w, cap(s)); return 1.3 + s.length*.045; }
  fresh(L){ const U = this.used || (this.used = new Set()), R = L.filter(s => !U.has(s)), s = pick(R.length ? R : L); U.add(s); return s; }
  react(k, share, wait){ this.env.react(k, share, wait || 0); }
  dress(w, part, o){ w.part = part || null; w.hold = part || o ? wear(part, o || {}) : null; }
  /* in through the curtain, from the wing, or up the steps out of the crowd */
  enter(w, how, u, v, sp){ if (how === 'wing'){ this.at(w, -.6, .6); return this.to(w, [[.5, .9], [u, v]], sp); } if (how === 'steps'){ if (w.off) this.at(w, 5.6, 2.2); return this.to(w, [[4.9, 1.2], [3.6, 1.2], [u, v]], sp); } this.at(w, 3.19, .06); return this.to(w, [[3.1, .8], [u, v]], sp); }
  exit(w, how, sp){ const P = how === 'wing' ? [[.6, .9], [-.6, .6]] : [[3.1, .8], [3.19, .06]]; const f = this.to(w, P, sp); w.then = () => { w.off = true; }; return f; }

  /* ---- the play itself: each beat waits for the last to be truly over, and no two nights begin alike ---- */
  *script(){ yield* this[['drum', 'peep', 'burst', 'roof', 'wig'][this.seed % 5]](); yield* this.prologue(); yield* this.journey(); yield* this.meet(); yield* this.chase(); yield* this.fight(); yield* this.end(); }
  /* somebody drumming the crowd in, all round them and up the steps */
  *drum(){ const w = this.lead; this.at(w, 5.4, -.4); this.dress(w, null, {arm: 'drum'}); const f = this.to(w, this.env.round || [[6, 3], [4, 6.4], [0, 6.4], [-1.2, 3.4], [1, 2.9], [5, 2.9]], 1.2); yield 2; this.say(w, 'call'); yield f; yield this.to(w, [[4.9, 1.2], [2, 1.5]]); this.front(w); this.pose(w, 'dance'); this.react(['laugh', 'nod'], .4); yield 3; }
  /* a head round the curtain, and in again; then another; then the beast's, who is not supposed to be there yet */
  *peep(){ for (const w of [this.P[0], this.P[2]]){ this.at(w, 3.19, .3); this.front(w); this.pose(w, 'point'); yield rnd(1.2, 2); this.say(w, 'peep'); yield 1.6; w.off = true; yield rnd(.7, 1.4); }
    const b = this.foes[0]; if (b.beast){ this.at(b, 3.1, .45); b._dir = 1; yield 1.6; b.jaw = 1; this.react(['laugh', 'spring'], .6); yield 1.4; b.jaw = 0; yield this.exit(b, 'door', 1.8); const w = this.P[1]; this.at(w, 3.19, .3); this.say(w, 'early'); this.pose(w, 'shake'); this.react(['laugh', 'chuckle'], .7, .3); yield 2.2; w.off = true; } }
  /* the foe comes from behind everybody, and runs straight through to the steps */
  *burst(){ const b = this.foes[0]; this.at(b, 6.4, -.6); if (!b.beast) this.dress(b, null, {villain: true, arm: 'sword'}); const f = this.to(b, this.env.round || [[6.4, 3], [4.6, 6.8], [0, 6.8], [-1.4, 3.6], [1, 2.95], [5, 2.95]], 1.9); yield 1.6; this.react(['spring'], .5); if (b.beast) b.jaw = 1; yield f; b.jaw = 0; yield this.to(b, [[5, 1.2], [3, 1.3]], 1.6); this.front(b); b.jaw = 1; this.react(['spring', 'laugh'], .6); yield 1.8; b.jaw = 0; yield this.exit(b, 'door', 1.8); }
  /* called from the wagon's own roof, with a horn */
  *roof(){ const w = this.lead, W = this.wagon || [1.8, -1.6]; this.at(w, W[0], W[1]); w.roof = 41; this.front(w); this.dress(w, null, {arm: 'horn'}); this.pose(w, 'raise'); yield 2.2; this.say(w, 'call'); this.react(['nod', 'chuckle'], .4); yield 3; this.pose(w, 'wave'); this.say(w, 'call'); yield 3; w.roof = 0; w.off = true; yield 1.2; yield this.enter(w, 'door', 2, 1.5); }
  /* two of them fall out through the curtain over who wears the wig */
  *wig(){ const [a, b] = this.P, H = this.parts; this.dress(a, H[0]); this.dress(b, null, {}); this.at(a, 3.19, .2); this.at(b, 3.19, .06); const f = this.to(a, [[2.6, 1], [1.9, 1.5]], 1.7); this.to(b, [[3, .9], [2.7, 1.4]], 1.7); yield f; this.face(a, b); this.face(b, a); this.pose(b, 'fling'); this.say(b, 'wig'); yield 2.4; this.dress(a, null); this.dress(b, H[0]); this.pose(a, 'fling'); this.say(a, 'wig2'); this.react(['laugh', 'chuckle'], .6); yield 2.6; this.dress(b, null); this.dress(a, H[0]); yield .9; this.dress(a, null); this.dress(b, H[0]); this.pose(a, 'slump'); this.react(['laugh'], .8); yield 1.8; this.exit(a, 'door', 1.6); yield .5; yield this.exit(b, 'door', 1.6); }

  *prologue(){ const w = this.lead; this.dress(w, null, {arm: 'staff', crown: 0}); if (w.off) yield this.enter(w, pick(['wing', 'door']), 1.9, 1.6); else yield this.to(w, [[1.9, 1.6]]); this.front(w); this.pose(w, 'bow'); yield 1.4; this.pose(w, 'invoke'); yield this.say(w, this.tale.k + '1') + .6; this.pose(w, 'point'); yield this.say(w, 'swear') + .5; this.react(['shake', 'laugh', 'nod'], .45); yield 1;
    this.exit(w, 'wing'); const ways = pick([['door', 'wing', 'steps'], ['steps', 'door', 'wing'], ['wing', 'steps', 'door']]), H = this.parts;
    for (let i = 0; i < 3; i++){ const p = this.P[i], h = H[i] || H[0]; this.dress(p, h); p.off = true; yield this.enter(p, ways[i], [2.9, 1.7, .8][i], 1.55, i === 1 ? 1.9 : 1.2); this.front(p); this.pose(p, pick(['raise', 'cheer', 'invoke'])); const t = this.say(p, 'iam'); this.env.named && this.env.named(h.name); this.react(['laugh', 'chuckle', 'nod'], .5, .5); yield t + .4; this.pose(p, null); } yield .6; }
  /* a long way, on four paces of boards: the same tree goes by more than once */
  *journey(){ const w = this.lead; this.dress(w, null, {arm: 'bough'}); yield this.enter(w, 'wing', .9, .8, 1.6); this.front(w); const P = this.P; this.say(P[0], 'road'); let last; const loop = [[3.4, 1.2], [3.2, .75], [.7, .75], [.5, 1.5], [2, 1.7], [3.5, 1.5]];
    P.forEach((p, i) => { last = this.to(p, [...loop, ...loop].slice(i), 1.35 - i*.05); }); yield 2.8; this.to(w, [[2.2, .75]], 1.9); yield 2.4; this.react(['chuckle', 'laugh'], .5); this.to(w, [[3.5, .8]], 1.9); this.say(P[1], 'tree'); yield last; yield .8; this.exit(w, 'door', 1.6); P.forEach((p, i) => this.to(p, [HEROES[i]], 1.4)); yield 1.6; }
  *meet(){ const F = this.foes, P = this.P, how = this.seed >> 2 & 1 ? 'door' : 'steps'; if (!F[0].beast) F.forEach((f, i) => this.dress(f, null, {villain: true, arm: i ? 'ladle' : 'sword', crown: 0}));
    for (const p of P){ this.face(p, {x: this.x + 4, y: this.y + 1}); this.pose(p, 'crouch'); } this.say(P[2], 'hush'); yield 2; let f; F.forEach((q, i) => { q.off = true; f = this.enter(q, i ? 'door' : how, 2.9 + i*.5, 1.2 + i*.4, 1.1); }); yield f; F.forEach(q => { this.face(q, P[0]); q.jaw = 1; this.pose(q, 'raise'); }); this.react(['spring', 'laugh'], .55); yield this.say(F[0], F[0].beast ? 'roar' : 'villain') + .3; F.forEach(q => { q.jaw = 0; }); this.pose(P[0], 'raise'); yield this.say(P[0], 'dare') + .3; this.pose(P[1], 'slump'); P[1].facing = -1; yield this.say(P[1], 'afraid') + .2; this.react(['laugh', 'chuckle'], .6); }
  /* off by one way and on by the other; and by the third time nobody is sure who is after whom */
  *chase(){ const F = this.foes, P = this.P, n = 2 + (this.seed >> 4 & 1); for (let k = 0; k < n; k++){ const back = k % 2 === 1, A = back ? F : P, B = back ? P : F; let f;
      for (const w of [...A, ...B]) w.off || (w.anim.work = null); for (let i = 0; i < A.length; i++){ if (A[i].off) this.at(A[i], -.6, .6); f = this.to(A[i], [[.6, 1.1 + i*.2], [2.6, 1.5], [3.1, .8], [3.19, .06]], 2.1); A[i].then = this.hide(A[i]); yield .45; }
      for (let i = 0; i < B.length; i++){ if (B[i].off) this.at(B[i], -.6, .6); f = this.to(B[i], [[.6, 1.1 + i*.2], [2.6, 1.5], [3.1, .8], [3.19, .06]], 1.9); B[i].then = this.hide(B[i]); if (F[0].beast) F[0].jaw = back ? 0 : 1; yield .5; } this.react(['laugh', 'cheerup'], .35 + k*.15); yield f; yield rnd(.5, 1.1); }
    // one of them comes round alone, sees nobody, and is pleased; then does not
    const p = P[1]; yield this.enter(p, 'wing', 1.9, 1.5, 1.2); this.front(p); this.pose(p, 'cheer'); yield 1.5; F.forEach((q, i) => { this.enter(q, 'door', 3 - i*.7, .85, .9); }); yield 1.9; this.react(['spring', 'fling'], .7); this.env.shout && this.env.shout('behind'); yield 1.4; p.facing = 1; F[0].jaw = 1; this.pose(p, 'slump'); yield 1.1; this.pose(p, 'cheer'); this.say(p, 'yelp'); yield .8; const q = this.exit(p, 'wing', 2.3); this.react(['laugh'], .8); yield q; }
  *fight(){ const F = this.foes, P = this.P, foe = F[0]; let f; yield this.to(foe, [[foe.beast ? 3.4 : 3.2, 1.1]], 1.2); if (F[1]) this.to(F[1], [[3.4, 1.6]]); foe.jaw = 0; P.forEach((p, i) => { if (p.off) f = this.enter(p, 'wing', HEROES[i][0], HEROES[i][1], 1.5); }); yield f; for (const p of P) this.face(p, foe); this.face(foe, P[0]);
    for (let k = 0; k < 3; k++){ const p = P[k % 2 ? 2 : 0], q = p.x - this.x, v = p.y - this.y; yield this.to(p, [[1.9, 1.3]], 2); this.face(p, foe); this.hit(p); yield .35; this.shake(foe, k); if (k === 1) this.say(p, 'blow'); yield .5; foe.jaw = 1; yield .5; this.hit(foe); this.pose(p, 'fling'); yield this.to(p, [[q, v]], 2.4); foe.jaw = 0; this.face(p, foe); yield rnd(.3, .8); }
    // the leader of them falls, and takes his time over it
    const a = P[0]; foe.jaw = 1; yield .5; a.downed = true; this.react(['shake', 'spring', 'laugh'], .6); yield 1.3; a.downed = false; this.pose(a, 'invoke'); this.say(a, 'die'); yield 2.2; a.downed = true; yield 1.6; foe.jaw = 0;
    // and it is the wrong one who ends it, with the wrong thing
    const h = P[1], arm = WRONG[this.goose]; this.dress(h, this.parts[1] || this.parts[0], {arm}); this.pose(h, 'slump'); yield 1; yield this.to(h, [[2, 1.45]], 1); this.face(h, foe); this.say(h, 'sorry'); yield 1.9; this.hit(h); this.pose(h, 'fling'); yield .3; this.shake(foe, 3); this.react(['laugh', 'fling'], .9, .2); yield 1.2;
    this.pose(h, null); yield* this.death(); }
  *death(){ const F = this.foes, b = F[0]; const down = v => { for (const f of F) if (f.beast) f.lie = v; else f.downed = v; };
    b.jaw = 1; yield this.to(b, [[2.4, 1.2]], .7); yield .6; yield this.to(b, [[3.1, 1.3]], .7); down(true); b.jaw = 0; yield 1.8; this.react(['laugh', 'nod'], .5); down(false); b.jaw = 1; this.say(b, b.beast ? 'last' : 'lastv'); yield 2.4; yield this.to(b, [[1.9, 1.3]], .7); b.jaw = 0; down(true); this.react(['laugh', 'shake'], .6); yield 2.2; down(false); this.front(b); b.jaw = 1; yield 1.2; b.jaw = 0; down(true); this.react(['laugh', 'chuckle'], .9); yield 1.6; }
  *end(){ const P = this.P, b = this.foes[0], T = this.tale; P[0].downed = false; this.dress(P[1], this.parts[1] || this.parts[0]); this.pose(P[1], 'cheer'); this.pose(P[2], 'cheer'); yield this.say(P[2], T.k + '2') + .5; const L = this.lead, M = this.fifth;
    if (b.beast){ this.dress(L, null); this.dress(M, null); this.at(L, b.x - this.x + .5, 1.5); this.at(M, b.x - this.x - .4, 1.55); this.pose(L, 'crouch'); this.pose(M, 'crouch'); yield .9; this.pose(L, 'wipe'); this.pose(M, 'yawn'); this.react(['laugh', 'chuckle'], .5); yield 1.2; } else { L.downed = M.downed = false; }
    const row = [P[0], L, P[1], M, P[2]]; let f; row.forEach((w, i) => { f = this.to(w, [[.5 + i*.72, 1.75]], 1.3); }); yield f; yield .5; for (let k = 0; k < 2; k++){ for (const w of row){ this.front(w); this.pose(w, 'bow'); } this.react(['clap'], .95, k*.3); yield 2; for (const w of row) this.pose(w, k ? 'wave' : null); yield 1.2; }
    // one of them is still bowing
    this.pose(P[1], 'bow'); for (const w of [P[0], P[2]]) this.exit(w, 'door', 1.3); if (b.beast){ const bx = b.x - this.x, by = b.y - this.y; this.to(M, [[bx + .5, by + .1]], 1.3); M.then = () => { this.exit(M, 'door', .7); this.exit(b, 'door', .7); }; } else this.exit(M, 'door', 1.3); this.dress(L, null, {arm: 'hat'}); this.to(L, [[3.6, 1.3], [4.9, 1.3], [5, 2.9], ...(this.env.hat || [[3, 2.95], [.6, 2.95], [-.9, 3.6]])], 1); yield 1.6; this.say(L, 'hat'); yield 2; this.front(P[1]); yield this.exit(P[1], 'door', 2); this.react(['chuckle', 'nod'], .4); yield () => !L.path && (b.off || !b.beast); yield 1; this.after = true; }
  hide(w){ return () => { w.off = true; w.jaw = 0; }; }
  hit(w){ w.anim.atk = .3; }
  shake(w){ w.anim.hit = .16; w.push = .3; }

  /* ---- the clock of it ---- */
  start(){ if (this.on || !this.tale) return; this.on = this.script(); this.wait = .5; this.up = this.built = 1; }
  tick(dt){ this.t += dt; if (!this.ready) this.prep();
    if (this.on){ let n = 0; while (n++ < 6){ const W = this.wait; if (typeof W === 'number'){ if ((this.wait -= dt) > 0) break; } else if (W && !W()) break; const s = this.on.next(); if (s.done){ this.on = null; this.done = true; break; } this.wait = s.value; dt = n > 1 ? 0 : dt; } }
    let door = 0; for (const w of this.all()){ w.px = w.x; w.py = w.y; for (const a of ['atk', 'hit', 'cast']) w.anim[a] = Math.max(0, w.anim[a] - dt); const P = w.path; let left = w.sp*dt; w.anim.moved = false;
      while (P && P.length && left > 0){ const [tx, ty] = P[0], dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy); if (d <= left){ w.x = tx; w.y = ty; P.shift(); left -= d; } else { w.x += dx/d*left; w.y += dy/d*left; if (Math.abs(dx - dy) > .15*d) w.facing = dx - dy > 0 ? 1 : -1; w._away = dx + dy < -.2*d; left = 0; } w.anim.moved = true; w.anim.walk += dt; if (w.odo != null) w.odo += w.sp*dt; }
      if (P && !P.length){ w.path = null; w._away = false; if (w.then){ const f = w.then; w.then = null; f(); } } if (w.push > 0){ w.push -= dt; }
      const u = w.x - this.x, v = w.y - this.y; w.lift = w.roof ? w.roof : v > -.3 && v < BD + .1 && u > -.75 ? UP*Math.max(0, Math.min(1, (4.85 - u)/.7)) : 0; w.dk = w.lift && !w.roof && v < .7 ? .5 : 0; if (!w.off && w.lift && v < .75 && Math.abs(u - 3.19) < .5) door = 1; }
    this.gap += (door - this.gap)*Math.min(1, dt*7); }
  all(){ return this.foes.length && this.foes[0].beast ? [...this.men, this.foes[0]] : this.men; }
  units(){ return this.all().filter(w => !w.off); }
  now(){ const f = this.units()[0]; return this.on ? {k: 'play', x: this.x + 2, y: this.y + 1.5, f} : null; }

  /* ---- drawn ---- */
  draws(out, dusk){ const {x, y, liv} = this, B = this.built, blit = (g, A, sx, sy, X, Y, k) => { const a = g.globalAlpha; g.globalAlpha = a*k; if (A.sh) g.drawImage(A.sh.cv, Math.round(sx - A.shx), Math.round(sy - A.shy)); g.globalAlpha = a; if (k >= 1){ g.drawImage(A.cv, Math.round(sx - A.ax), Math.round(sy - A.ay)); return; }
      // going up or coming down a plank at a time along their length: cut across the boards, then straight down the front
      const u = Math.ceil(k*20)/20*4.9 - .1, bx = X + u*16 + 5, by = Y + u*8 - UP - 2, fx = X + (u - BD - .1)*16, fy = Y + (u + BD + .1)*8 - UP; g.save(); g.beginPath(); for (const [px, py] of [[bx, by - 60], [bx, by], [fx, fy], [fx, fy + 60], [X - 120, fy + 60], [X - 120, by - 60]]) g.lineTo(Math.round(px), Math.round(py)); g.clip(); g.drawImage(A.cv, Math.round(sx - A.ax), Math.round(sy - A.ay)); g.restore(); };
    if (B > 0 && playReady('pp_boards', liv, 0)) out.push({x, y, dk: -.06, draw: (g, sx, sy) => blit(g, playArt('pp_boards', liv, 0), sx + 16, sy + 32, sx, sy, B)});
    if (this.up > 0 && this.land){ if (!this.C) this.C = clothArt(this.land, this.liv);      /* painted when first drawn */
       if (this.up < 1) out.push({x, y, dk: -.04, draw: (g, sx, sy, now) => drawCloth(g, sx, sy, UP, this.C, liv, this.up, 0, now)}); else { for (let i = 0; i < 4; i++) out.push({x: x + i, y, dk: i ? .1 : -.02, draw: (g, sx, sy, now) => clothStrip(g, sx - i*16, sy - i*8, UP, this.C, liv, this.gap, now, i)});
        out.push({x: x + .02, y: y + .75, dk: .05, draw: (g, sx, sy, now) => drawWing(g, sx + 12, sy - 6, UP, liv, now)}); } }
    if (this.up >= 1 && dusk && !this.after) for (let i = 0; i < 4; i++) out.push({x: x + .5 + i, y: y + BD - .12, dk: .4, draw: (g, sx, sy, now, H) => drawFoot(g, sx, sy - UP, now, i, H)}); }
  glow(out, dusk){ if (dusk && this.up >= 1 && !this.after){ for (const u of [.8, 2, 3.2]) out.push({x: x_(this, u), y: this.y + 1.7, z: 16, r: 74, c: '255,206,132', a: .5*dusk, flick: .06}); } }
}
/* where the three heroes stand against the foe: each in a place of their own across the boards, as the eye sees them */
const HEROES = [[.55, 1.8], [.45, .8], [1.4, 1.05]];
const x_ = (P, u) => P.x + u;
/* the word goes round quickly while there is nobody there, and stragglers come as they come */
const P_ = n => n < 8 ? rnd(.25, 1.3) : rnd(1, 4);

/* ---- the troupe that calls at the guild's hall ---- */
const seedOf = g => ((g && g.realm && g.realm.seed) | 0) + 131;
/* the day of a call, or null: by the realm's own seed and the day alone, about one in eight, never on a beat you could count */
export function callOn(g, day){ const w = Math.floor(day/PLAYS.span), s = hashSeed('players', seedOf(g), w); if (day !== w*PLAYS.span + s % PLAYS.spread) return null; if (Math.floor(day/28) % 12 === 10) return null; return {day, w, liv: (s >>> 5) % 3, seed: s >>> 3}; }
const phase = (g, day, h) => { const T = callOn(g, day), Y = callOn(g, day - 1); if (T && h >= PLAYS.come) return {T, k: h < PLAYS.curtain ? 'camp' : h < PLAYS.dark ? 'play' : 'night'}; if (Y && h < PLAYS.go) return {T: Y, k: 'night'}; return null; };
const CREW = [['juggle', 9, 16], ['mend', 12, 25], ['play', 10, 20], ['talk', 6, 12], ['eat', 8, 14], ['stretch', 3, 5], ['look', 4, 9], ['point', 4, 7]];

export class Troupe {
  constructor(){ this.k = null; this.P = null; this.crowd = new Map(); this.miss = null; this.last = null; }
  /* what the talk may know of them (view/lifetalk.js) */
  news(){ return this.last; }
  now(){ return this.P && this.P.on ? this.P.now() : null; }
  clear(m){ this.unblock(); if (m) for (const w of m.walkers.values()) if (w.job && w.job.mis === this){ w.job = null; w.seeBack = false; w.anim.work = null; } this.k = null; this.P = null; this.crowd.clear(); this.wag = null; }
  unblock(){ const B = this.blk; if (B) for (const i of B.c) B.d.block[i] = 0; this.blk = null; }
  block(m){ const d = m.L.d; if (this.blk && this.blk.d === d) return; this.blk = {d, c: []}; const S = this.site; for (const [x, y, w, h] of [[S.x, S.y, 4, 2], [S.wx, S.wy, 3, 1]]) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++){ const q = j*d.W + i; if (!d.block[q]){ d.block[q] = 1; this.blk.c.push(q); } } }
  /* whoever stands where the boards go up, a hen as much as a hero, steps out of the way */
  shoo(m, dt){ const S = this.site; for (const w of m.walkers.values()) for (const [x, y, a, b] of [[S.x, S.y, 4, 2], [S.wx, S.wy, 3, 1]]) if (w.x > x - .1 && w.x < x + a + .1 && w.y > y - .1 && w.y < y + b + .1){ const e = [[w.x - x, -1, 0], [x + a - w.x, 1, 0], [y + b - w.y, 0, 1]].sort((p, q) => p[0] - q[0])[0]; w.x += e[1]*dt*1.5; w.y += e[2]*dt*1.5; } }
  /* open ground for the boards, the wagon behind and people in front, as near the square as there is; none, no call */
  find(m){ const L = m.L, d = L.d, r = L.rooms.court || L.rooms.approach || L.rooms.yard || L.rooms.great; if (!r) return null; const ok = (x, y) => x > 1 && y > 1 && x < d.W - 2 && y < d.H - 2 && !d.block[y*d.W + x] && (!d.sky || d.sky[y*d.W + x]) && !(d.hide && d.hide[y*d.W + x]) && d.tiles[y*d.W + x] > 0, cx = r.x + r.w/2, cy = r.y + r.h/2; let best = null, bs = 1e9;
    for (let y = Math.floor(cy) - 16; y < cy + 16; y++) for (let x = Math.floor(cx) - 18; x < cx + 16; x++){ let bad = 0, n = 0; for (let j = -3; j < 3 && !bad; j++) for (let i = -1; i < 5; i++) if (!ok(x + i, y + j)){ bad = 1; break; } if (bad) continue; for (let j = 3; j < 8; j++) for (let i = -1; i < 6; i++) if (!ok(x + i, y + j)) n++; if (n > 5) continue; const s = Math.hypot(x + 2 - cx, y + 2 - cy) + n*.9; if (s < bs){ bs = s; best = {x, y, wx: x, wy: y - 3}; } }
    return best; }
  env(m, g){ const self = this; return {g, say(w, text){ m.bubbles = m.bubbles.filter(b => b.id !== w.id); m.bubbles.push({id: w.id, text, t: 0, carry: true}); }, react: (k, share, wait) => self.react(m, g, k, share, wait), named: n => self.named(m, g, n), shout: b => self.shout(m, b)}; }
  react(m, g, kinds, share, wait){ for (const [id, c] of this.crowd){ const w = m.walkers.get(id); if (!w || !c.here || Math.random() > share) continue; const h = g.heroes[w.name], k = pick(kinds); if (k === 'clap' || k === 'cheerup'){ c.pose = k === 'clap' ? 'clap' : 'cheer'; c.pt = rnd(1.6, 3.4); continue; } put(w, h && hasTrait(h, 'grumpy') && k !== 'nod' ? pick(['shake', 'shake', 'chuckle']) : k, wait + Math.random()*.8); } }
  /* somebody hears their own name called from the boards */
  named(m, g, n){ const c = this.crowd.get(n), w = m.walkers.get(n); if (!w || !c || !c.here) return; const h = g.heroes[n]; put(w, h && hasTrait(h, 'glory') ? 'laugh' : h && (hasTrait(h, 'grumpy') || hasTrait(h, 'pious')) ? 'fold' : pick(['shake', 'laugh', 'slump']), .5); if (Math.random() < .5) this.word(m, w, 'mine', 1); for (const [id, q] of this.crowd){ const o = m.walkers.get(id); if (o && o !== w && q.here && Math.hypot(o.x - w.x, o.y - w.y) < 1.7) put(o, pick(['laugh', 'pat']), .8); } }
  shout(m, bank){ let n = 0; for (const [id, c] of this.crowd){ const w = m.walkers.get(id); if (w && c.here && n < 3 && Math.random() < .45){ n++; this.word(m, w, bank, n*.35); c.pose = 'point'; c.pt = 2; } } }
  word(m, w, bank, wait = 0){ const L = PLAY_SAY[bank]; if (L && !m.bubbles.some(b => b.id === w.id)) m.bubbles.push({id: w.id, text: fillGuild(pick(L)), t: -wait, carry: true}); }

  /* a step of dt; raid: they are off the grounds at once, as anybody would be */
  tick(m, g, dt, raid){ if (raid || !g || !g.realm){ if (this.k) this.clear(m); return; } const clock = g.clock || 0, day = Math.floor(clock/DAY), h = (clock/DAY - day)*24, W = phase(g, day, h);
    if (!W){ if (this.k === 'road' && this.wag && this.wag.out){ this.drive(m, dt); return; } if (this.k){ if (h < PLAYS.go + 2.2 && this.k !== 'road') this.leave(m, g, dt, h); else this.clear(m); } return; }
    if (this.miss === W.T.day) return; if (m.low && !this.k){ this.miss = W.T.day; return; }      /* (not to a hall that has just lost a fight) */
    if (!this.k || this.T && this.T.day !== W.T.day){ this.clear(m); this.T = W.T; const tale = taleFor(g, W.T.seed, W.T.w), S = tale && this.find(m); if (!S){ this.miss = W.T.day; return; } this.site = S; this.P = new Play(S.x, S.y, W.T.liv, tale, this.env(m, g), [1.7, -2]); this.last = {k: tale.k, foe: tale.foe, who: tale.who, day: W.T.day, at: clock, seen: false};
      if (W.k === 'camp' && h < PLAYS.come + .5 && this.road(m)) this.k = 'road'; else this.settle(W.k !== 'camp' || h > PLAYS.come + 2.6); }
    const P = this.P; if (this.k !== 'road'){ this.block(m); this.shoo(m, dt); }
    if (this.k === 'road'){ this.drive(m, dt); return; }
    P.tick(dt); this.crew(m, g, dt, h, W.k);
    if (this.k === 'build') return this.build(m, dt);
    const wet = m.wet() >= 2; if (W.k === 'play' && !P.on && !P.done && !wet && h < PLAYS.latest){ if (!this.drummed){ this.drummed = clock; } this.gather(m, g, dt); if (this.crowd.size >= 6 && [...this.crowd.values()].filter(c => c.here).length > this.crowd.size*.55 || clock - this.drummed > 62){ for (const w of P.men){ w.off = true; w.path = null; w.hold = null; w.anim.work = null; w.crew = null; } P.start(); } }
    else if (P.on){ this.gather(m, g, dt); if (this.last && !this.last.seen){ this.last.seen = true; this.last.at = clock; } } else if (this.crowd.size) this.scatter(m, dt);
    this.watch(m, g, dt, P); }
  settle(up){ this.k = 'here'; const P = this.P; P.built = P.up = up ? 1 : 0; if (!up) this.k = 'build'; this.wag = null; this.horse(); }
  horse(){ const S = this.site, h = this.P.man('pl_horse', pick(['a_horse_b', 'a_horse_c']), S.wx + 4.4, S.wy - .3); h.animal = true; h.facing = 1; this.nag = h; }
  /* up the whole of the road, in by the gate and across to the place */
  road(m){ const R = m.L.rooms.gate || m.L.rooms.great, gate = [R.x + R.w/2, R.y + R.h - .5], S = this.site, W = m.wholeRoad(gate) || [gate]; const w = this.P.man('pl_wagon', 'tf_man_a', W[0][0], W[0][1]), way = m.route({x: gate[0], y: gate[1]}, S.wx + 1.5, S.wy + .5); if (!way || W.length < 3) return false; w.art = (d, f) => playArt('pp_wagon', this.P.liv | 4 | (f ? 8 : 0), d); w.cart = true; w.odo = 0; w._dir = 3; w.sp = 1.5; w.path = [...W, ...way]; this.wag = w; return true; }
  drive(m, dt){ const w = this.wag, P = w.path; this.P.prep(4); w.px = w.x; w.py = w.y; let left = w.sp*dt; while (P.length && left > 0){ const dx = P[0][0] - w.x, dy = P[0][1] - w.y, d = Math.hypot(dx, dy); if (d <= left){ w.x = P[0][0]; w.y = P[0][1]; P.shift(); left -= d; } else { w.x += dx/d*left; w.y += dy/d*left; left = 0; } } w.odo += w.sp*dt; if (!P.length){ if (w.out) this.clear(m); else this.settle(false); } }
  /* the boards and the cloth going up: two at the posts, one on the rope */
  build(m, dt){ const P = this.P; if (!P.ready) return; P.built = Math.min(1, P.built + dt/14); if (P.built >= 1) P.up = Math.min(1, P.up + dt/7); if (P.up >= 1) this.k = 'here'; }
  /* between times: about the wagon, each at something of their own, for as long as it takes */
  crew(m, g, dt, h, k){ const P = this.P, S = this.site; const pack = this.k === 'pack'; if (!pack && (P.on || k === 'night' || P.done && P.after == null)) return;
    P.men.forEach((w, i) => { const C = w.crew || (w.crew = {t: 0, i}); if (w.path) return; if (w.off && this.k !== 'off'){ w.off = false; P.at(w, 1 + i*.7 - 1.2, -1.4 - (i % 2)*.5); w.x = w.px = S.wx + .4 + i*.75; w.y = w.py = S.wy + 1.5 + (i % 2)*.4; }
      if ((C.t -= dt) > 0) return; if (this.k === 'build' || pack){ C.t = rnd(4, 8); const at = i < 3 ? [[-.4, 2.5], [4.3, 2.4], [2, 2.6]][i] : [i, -.7]; w.path = P.lane(w, at); w.then = () => { w.anim.work = i < 3 ? 'mallet' : 'haul'; w.facing = i === 0 ? 1 : -1; }; return; }
      if (P.done && Math.random() < .4 && h > 21.2){ w.off = true; C.t = 9999; return; }
      const [pose, a, b] = pick(CREW), at = pick([[-.9, .8], [-.8, 2.6], [4.9, .4], [5.1, 2.4], [1.2, -1.3], [3.4, -1.2], [2.2, 1.4], [1, 1.1], [3.2, 2.9]]); if (P.men.some(q => q !== w && Math.hypot(q.x - P.x - at[0], q.y - P.y - at[1]) < .8)){ C.t = .8; return; } C.t = rnd(a, b); w.path = P.lane(w, at); w.sp = rnd(.8, 1.15); w.hold = null; w.then = () => { w.anim.work = pose; P.front(w); if (Math.random() < .25) this.near(m, w); }; }); }
  near(m, w){ for (const q of m.walkers.values()) if (!q.animal && !q.downed && !q.upstairs && Math.hypot(q.x - w.x, q.y - w.y) < 4){ this.word(m, w, 'bill'); return; } }
  /* people coming over, a few at a time: who is free, who is curious, who was in the thing itself */
  gather(m, g, dt){ if ((this.gt = (this.gt || 0) - dt) > 0) return; this.gt = P_(this.crowd.size); if (this.crowd.size >= PLAYS.cap) return; const P = this.P, T = P.tale, S = this.seats || (this.seats = this.rows(m)); const spot = S.find(s => !s.who); if (!spot) return;
    let best = null, bs = -1; for (const w of m.walkers.values()){ if (this.crowd.has(w.name) || w.animal || w.emeritus || w.downed || w.upstairs || w.leave || w.leaving || w.loftMove || w.onLoft || !w.job || w.job.mis || w.job.meal || w.job.phase !== 'free' || !g.heroes[w.name] && !w.staff) continue; const h = g.heroes[w.name]; if (h && (h.injuredUntil || 0) > (g.clock || 0)) continue; const s = Math.random()*2 + (T.who.includes(w.name) ? 3 : 0) + (h && (hasTrait(h, 'cheerful') || hasTrait(h, 'curious')) ? 1 : 0) - (h && hasTrait(h, 'grumpy') ? 1 : 0) - Math.hypot(w.x - P.x, w.y - P.y)*.05; if (s > bs){ bs = s; best = w; } }
    if (!best) return; if (!m.mis.send(m, best, spot.at, {pose: 'look', dur: 400, mis: this}, {x: P.x + 2, y: P.y})) { spot.who = '?'; return; } spot.who = best.name || best.id; this.crowd.set(best.name && m.walkers.get(best.name) === best ? best.name : best.id, {spot, here: false, pose: null, pt: 0}); }
  /* where they stand: the front ones sat on the ground, the rows a little ragged, and a way left open */
  rows(m){ const d = m.L.d, posts = (m.objs || []).filter(o => /^lamppost|^standlamp/.test(o.type)).concat((d.props || []).filter(o => o.light === 'lamp'));      /* (nobody just behind a lamp post: it would fade away in front of them, its light left hanging) */
    const grass = s => d.fk && d.fk[Math.floor(s.at[1])*d.W + Math.floor(s.at[0])] === 4 ? 1 : 0;      /* (the paving first; the flower beds last) */
    return rowsOf(this.P, (x, y) => { const q = Math.floor(y)*d.W + Math.floor(x); return !d.block[q] && d.tiles[q] > 0 && !posts.some(o => { const u = o.x + .5 - x, v = o.y + .5 - y; return Math.abs(u - v) < .8 && u + v > -.5 && u + v < 6.5; }); }).sort((a, b) => grass(a) - grass(b)); }
  watch(m, g, dt, P){ for (const [id, c] of this.crowd){ const w = m.walkers.get(id); if (!w || !w.job || w.job.mis !== this){ if (w){ w.seeBack = false; } if (c.spot) c.spot.who = null; this.crowd.delete(id); continue; } if (!c.here){ if (!w.path || !w.path.length){ const off = Math.hypot(w.x - c.spot.at[0], w.y - c.spot.at[1]); if (off < .12 || off < 1.3 && (c.shuf = (c.shuf || 0) + dt) > 2.5) c.here = true; else if (off < 1.3){ const q = Math.min(1, dt*.9/off); w.x += (c.spot.at[0] - w.x)*q; w.y += (c.spot.at[1] - w.y)*q; continue; } else if (!(c.tries = (c.tries || 0) + 1) || c.tries > 3 || !m.mis.send(m, w, c.spot.at, {pose: 'look', dur: 400, mis: this}, {x: P.x + 2, y: P.y})){ w.job = null; continue; } else continue; } else continue; } w.seeBack = true; w.job.dur = 400;
      if ((c.pt -= dt) <= 0) c.pose = null; w.job.pose = c.pose || (c.spot.sit ? 'sit' : 'look'); w.anim.work = w.job.pose; w.facing = P.x + 2 - w.x - (P.y + 1 - w.y) > 0 ? 1 : -1; } }
  /* and off again, not all at once; some stay to say how it really went */
  scatter(m, dt){ if (!this.P.done) return; if ((this.st = (this.st == null ? 2 : this.st) - dt) > 0) return; this.st = rnd(.6, 4); const id = pick([...this.crowd.keys()]), w = m.walkers.get(id), c = this.crowd.get(id); this.crowd.delete(id); if (c.spot) c.spot.who = null; if (w){ w.seeBack = false; if (Math.random() < .5) this.word(m, w, 'after'); if (w.job && w.job.mis === this){ w.job = null; w.anim.work = null; } } }
  /* the morning: cloth down, boards down, the horse put to, and away down the road */
  leave(m, g, dt, h){ const P = this.P; for (const id of this.crowd.keys()){ const w = m.walkers.get(id); if (w){ w.seeBack = false; if (w.job && w.job.mis === this) w.job = null; } } this.crowd.clear(); if (this.k !== 'pack'){ this.load = 0; for (const w of P.men) w.crew = null; } this.k = 'pack'; P.on = null; P.tick(dt); P.up = Math.max(0, P.up - dt/6); if (P.up <= 0) P.built = Math.max(0, P.built - dt/9); if (P.built > 0){ this.crew(m, g, dt, h, 'pack'); return; }
    // the last of it in, and themselves after it
    if (!this.load){ this.load = .1; P.men.forEach((w, i) => { w.then = () => { w.off = true; }; w.anim.work = null; w.sp = rnd(1.1, 1.6); w.path = w.off ? null : [[this.site.wx + .6 + (i % 2)*.5, this.site.wy + 1.3]]; w.crew = {t: 1e9, i}; }); } if ((this.load += dt) < 12 && P.men.some(w => !w.off)) return; this.unblock(); if (!this.road(m)){ this.clear(m); return; } const w = this.wag; w.path.reverse(); w.x = w.px = w.path[0][0]; w.y = w.py = w.path[0][1]; w.out = true; w._dir = 1; P.men.forEach(q => { q.off = true; }); this.nag = null; this.k = 'road'; }

  /* ---- drawn: their people among everybody else's, the rest as pieces of the scene ---- */
  view(heroes, stage, lights, hour){ const P = this.P; if (!this.k || !P) return; if (this.k === 'road'){ if (this.wag) heroes.push(this.wag); return; }
    heroes.push(...P.units()); const S = this.site, dusk = duskOf(hour); if (this.nag) heroes.push(this.nag);
    wagonHere(P, S.wx, S.wy, stage, lights, dusk); P.draws(stage, dusk > .05); P.glow(lights, dusk); }
}
const duskOf = d => Math.max(0, Math.min(1, d < 12 ? (7 - d)/1.2 : (d - 17.4)/1.4));
/* their wagon stood by the boards, its lantern lit from dusk */
function wagonHere(P, wx, wy, stage, lights, dusk){ if (playReady('pp_wagon', P.liv, 0)) stage.push({x: wx + 1.5, y: wy + .5, dk: .35, draw: (g, sx, sy) => { const A = playArt('pp_wagon', P.liv, 0); if (A.sh) g.drawImage(A.sh.cv, Math.round(sx - A.shx), Math.round(sy - A.shy)); g.drawImage(A.cv, Math.round(sx - A.ax), Math.round(sy - A.ay)); }});
  if (dusk > .05) lights.push({x: wx + 2.9, y: wy + 1.1, z: 22, r: 60, c: '255,190,104', a: .45*dusk, flick: .08}); }
/* where people stand for a play: the front ones sat on the ground, the rows a little ragged, and a way left open */
function rowsOf(P, ok){ const out = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++){ const a = (i - 2.5)*1.55 + (j*.525 + .4) % 1.55 - .78, x = P.x + 2.1 + a + rnd(-.14, .14), y = P.y + 3.6 + j*1.3 - Math.max(0, Math.abs(a) - 1.9)**1.4*.26 + rnd(-.12, .12);      /* (each row looks between the heads of the one before it, as the eye has it) */
    if (ok(x, y)) out.push({at: [x, y], sit: j === 0 || j === 1 && Math.random() < .35, who: null, o: j + Math.random()*1.7}); } return out.sort((a, b) => a.o - b.o); }

/* ---- the same at a fair (view/townstage3.js, the mummers): their boards already up among the tents, and the fair's own
   people for a crowd. S the town's stage, A the happening, n how many come to see; false when there is no room or no tale ---- */
/* SHIFT: what two people can carry out of the way. PITCH: a trader's stall asked to pitch elsewhere, a lone young tree, only
   at a fair with no other ground. touches: does a thing stand on the ground a stage at (x, y) keeps clear */
export const SHIFT = new Set(['handcart', 'cargo', 'washstand', 'f_stump', 'f_barrels', 'f_standard', 'haystack']), PITCH = /^(stall|reeds|f_(pine|tree|bush).*)$/;
export const ROOM = {l: 2, r: 6, b: 3, f: 6}, touches = (o, x, y) => o.x < x + ROOM.r && o.x + (o.w || 1) > x - ROOM.l && o.y < y + ROOM.f && o.y + (o.h || 1) > y - ROOM.b;
export function fairBoards(c, g){ if (c.boards !== undefined) return c.boards; c.boards = null; const S = c.stage, B = (c.bySvc.mummerscart || [])[0], near = B && (B.out && B.out[0] || [B.x, B.y]); if (!near) return null;
  /* clear ground all round (ROOM: cells left, right, behind and in front of the boards): no stall, tent, cart or tree
     within a couple of steps, and a way through for those who come. As near as may be to the players' tent and the fair's
     heart; a small thing in the way (SHIFT) is carried off before the boards go up, but only where that is much nearer */
  const d = c.L.d, seed = hashSeed(c.place, 'boards') & 0xffff, W1 = d.W + 1, sum = new Int32Array(W1*(d.H + 1)), sq = c.L.square || [d.W/2, d.H/2], stood = (c.L.objs || []).concat(c.L.r3 || [], c.closed, d.props || []), own = new Set(); let best = null, bs = 1e9;
  let goes; for (const give of [false, true]){ if (best) break; goes = o => SHIFT.has(o.type) || give && PITCH.test(o.type || '');
    own.clear(); for (const o of stood) if (goes(o)) for (let j = 0; j < (o.h || 1); j++) for (let i = 0; i < (o.w || 1); i++) own.add((Math.floor(o.y) + j)*d.W + Math.floor(o.x) + i);
    for (let y = 0; y < d.H; y++) for (let x = 0; x < d.W; x++) sum[(y + 1)*W1 + x + 1] = (own.has(y*d.W + x) || S.free(x, y) && S.outdoor(x, y) ? 0 : 1) + sum[y*W1 + x + 1] + sum[(y + 1)*W1 + x] - sum[y*W1 + x];
    const light = stood.filter(goes), fixed = stood.filter(o => !goes(o) && !/^f_(weeds|reeds|rubble|flower|tuft|grass)/.test(o.type || ''));
    for (let y = ROOM.b + 1; y + ROOM.f < d.H; y++) for (let x = ROOM.l + 1; x + ROOM.r < d.W; x++){ const x0 = x - ROOM.l, y0 = y - ROOM.b, x2 = x + ROOM.r, y2 = y + ROOM.f; if (sum[y2*W1 + x2] - sum[y0*W1 + x2] - sum[y2*W1 + x0] + sum[y0*W1 + x0]) continue;
      const s = (Math.hypot(x + 2 - near[0], y + 2 - near[1]) + Math.hypot(x + 2 - sq[0], y + 2 - sq[1]))/2; if (s >= bs || fixed.some(o => touches(o, x, y))) continue; const k = s + 4*light.filter(o => touches(o, x, y)).length; if (k < bs){ bs = k; best = [x, y]; } } }
  if (!best) return null; const [X, Y] = best;
  for (const L of [c.L.objs, c.L.r3, d.props]) if (L) for (let i = L.length - 1; i >= 0; i--){ const o = L[i]; if (!goes(o) || !touches(o, X, Y)) continue; L.splice(i, 1); for (let j = 0; j < (o.h || 1); j++) for (let k = 0; k < (o.w || 1); k++) d.block[(Math.floor(o.y) + j)*d.W + Math.floor(o.x) + k] = 0; }
  c._objsOf = c.all3 = null;
  for (const [x, y, w, h] of [[X, Y, 4, 2], [X, Y - 3, 3, 1]]) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++){ const q = j*d.W + i; if (!d.block[q])d.block[q] = 1; }
  for (const w of c.walkers.values()) if (w.x > X - .4 && w.x < X + 4.4 && w.y > Y - 3.2 && w.y < Y + 2.6) w.y = w.py = Y + 3 + Math.random()*2;      /* (nobody has looked yet) */
  /* carts keep off the players' ground, and one standing on it pulls out first */
  const L = c.L, wide = c.wide || [], near2 = (x, y) => x >= X - 2 && x < X + 7 && y >= Y - 4 && y < Y + 9, open = wide.filter(i => !near2(i % d.W, Math.floor(i/d.W)));
  if (open.length > 60){ for (const w of c.walkers.values()) if (w.cart && (near2(w.x, w.y) || (w.path || []).some(p => near2(p[0], p[1])))){ let b = null, bd = 1e9; if (near2(w.x, w.y)) for (const i of open){ const x = i % d.W + .5, y = Math.floor(i/d.W) + .5, q = Math.abs(x - w.x) + Math.abs(y - w.y); if (q < bd){ bd = q; b = [x, y]; } } w.path = b ? c.cartPath(w.x, w.y, b[0], b[1]) : null; }
    for (const i of wide) if (near2(i % d.W, Math.floor(i/d.W))) L.wide[i] = 0; c.wide = open; c._lane = null; }
  return (c.boards = {X, Y, seed, P: null, ground: {x: X - ROOM.l, y: Y - ROOM.b, w: ROOM.l + ROOM.r, h: ROOM.b + ROOM.f}}); }
/* what stands there between plays: the boards and the cloth, and the lamps out */
export function boardsView(c, g){ const B = fairBoards(c, g); if (!B || B.on || !c.inWin(B.X + 2, B.Y, 6)) return null; if (!B.P){ B.P = new Play(B.X, B.Y, B.seed, taleFor(g, B.seed), {g}, [1.7, -2]); B.P.built = B.P.up = 1; for (const w of B.P.men) w.off = true; } const out = [], k = duskOf((g.clock || 0)/75 % 24); wagonHere(B.P, B.X, B.Y - 3, out, [], k); B.P.draws(out, false); return out; }
/* a play given on them */
export function fairPlay(S, A, g, seed, n, fill){ const c = S.c, B = fairBoards(c, g), told = (((g.realm || {}).wayfare || {}).mum || {})[c.place], tale = B && taleFor(g, seed, seed >> 5 & 7, told && told.deed); if (!tale) return false; const {X, Y} = B, seats = new Map();
  const word = (w, bank, t = 0) => { const L = PLAY_SAY[bank]; if (L && !S.c.bubbles.some(b => b.id === w.id)) S.c.bubbles.push({id: w.id, text: fillGuild(pick(L)), t: -t, carry: true}); }, here = () => [...seats].filter(([, c]) => c.here);
  const env = {g, say(w, text){ S.c.bubbles = S.c.bubbles.filter(b => b.id !== w.id); S.c.bubbles.push({id: w.id, text, t: 0, carry: true}); },
    react(kinds, share, wait){ for (const [w, c] of here()) if (Math.random() < share){ const k = pick(kinds); if (k === 'clap' || k === 'cheerup'){ c.pose = k === 'clap' ? 'clap' : 'cheer'; c.pt = rnd(1.6, 3.4); } else put(w, k, wait + Math.random()*.8); } },
    named(){}, shout(bank){ let k = 0; for (const [w, c] of here()) if (k < 3 && Math.random() < .35){ k++; word(w, bank, k*.35); c.pose = 'point'; c.pt = 2; } }};
  const P = B.P = B.on = new Play(X, Y, B.seed, tale, env, [1.7, -2]), spots = rowsOf(P, (x, y) => S.free(x, y)); P.built = P.up = 1; A.focus = A.centre = [X + 2, Y + 2.2]; A.play = P; A.ready = true;
  for (const w of fill(Math.min(n, spots.length))){ const c = spots[seats.size]; if (!c) break; w.look = [X + 2, Y + 1]; S.go(w, c.at[0], c.at[1], rnd(1.1, 1.7)); seats.set(w, {sit: c.sit, here: false, pose: null, pt: 0}); }
  A.tick = dt => { P.tick(dt); let m = 0; for (const [w, c] of seats){ if (w.cast !== A.key){ seats.delete(w); continue; } if (!c.here && S.there(w, .9)) c.here = true; if (!c.here) continue; m++; if ((c.pt -= dt) <= 0) c.pose = null; w.seeBack = true; w.anim.work = c.pose || (c.sit ? 'sit' : 'look'); w.facing = X + 2 - w.x - (Y + 1 - w.y) > 0 ? 1 : -1; }
    if (!P.on && !P.done && P.ready && (m > seats.size*.6 || A.t > 30)) P.start();
    /* over, and they drift off by ones and twos, some of them still telling each other how it really went */
    if (P.done && seats.size && (A.st = (A.st == null ? 2 : A.st) - dt) <= 0){ A.st = rnd(.6, 3.5); const w = pick([...seats.keys()]); seats.delete(w); if (Math.random() < .5) word(w, 'after'); w.seeBack = false; w.anim.work = null; A.all.delete(w); S.release(A, w); } };
  A.units = () => P.units(); A.dyn = (stage, lights) => { const k = duskOf((A.g.clock || 0)/75 % 24); wagonHere(P, X, Y - 3, stage, lights, k); P.draws(stage, k > .05); P.glow(lights, k); };
  A.end = () => { B.on = null; for (const w of P.all()) w.off = true; for (const w of seats.keys()){ w.seeBack = false; w.anim.work = null; } }; return true; }
/* round the outside of the boards, never through them */
Play.prototype.lane = function(w, at){ const u = w.x - this.x, v = w.y - this.y, side = v < 0 !== at[1] < 0; const P = []; if (side){ const e = u + at[0] < 4 ? -.95 : 5; P.push([e, v < 0 ? -.8 : 2.8], [e, at[1] < 0 ? -.8 : 2.8]); } P.push(at); return P.map(([a, b]) => [this.x + a, this.y + b]); };
