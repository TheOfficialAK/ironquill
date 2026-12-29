/* People talking at the places the Company stops at (461, the owner: "more unique, creative and naturally crafted
   conversations and dialogue is done for the new instances and places of visit etc. and then some"). A scene's own beats
   say what it is about (sim/sightscenes.js and the rest); this is the talk round them: several turns, between these people,
   that could happen only here. Libraries in the hall library's form (sim/lifefacts.js parseTalk), one topic a moment:
     # <scene>.<branch>.<moment> conditions...      (scene without its 'sight_'; '*' any)
     moments: in (walking up), work (busy at something), after (a fight is over), out (about to go)
   Letters: A, B, C the Company's, by who fits; D, E, F, G the scene's own people, in their order.
   Conditions: everything a dungeon talk may ask of a person or a pair (sim/deeptalk.js: a.v.dry, b.c.mage, a.n.Wren,
   a.sister, samehome, friend...), and
     been, first       the Company has stopped here before, or never; been.<branch> what it met the last time
     lost, won         how it went the last time; long (over three weeks ago), lately (within a week)
     a.there, a.fresh  this one was there the last time, or has never seen it
     a.hero            the one the scene is about; a.fell went down in the fight just now
     held, fell        how the fight just now went; hard (somebody went down, or nearly)
     fx.<name>         a thing of the scene has happened already (its fx beats)
     night, day, rain, snow, fog, wind
   What was said is kept (g.realm.heard, sim/events.js) and not said again for a very long while. Talk never moves the scene
   on by itself: it plays while they walk and work, the next word of the scene waits for it, and a fight breaks it off. It
   draws from its own stream and changes nothing but what is heard. To add talk: another file in FILES, or a topic for a new
   scene; nothing else to join up. Guide: world-growth/talk-guide.md */
import { rng, hashSeed } from './rng.js'; import { parseTalk, factsOf, first, hash } from './lifefacts.js'; import { condition as deepCondition, mouthOk } from './deeptalk.js'; import { warmMap } from './fellows.js'; import { breachOf, digOf, cultMood } from './newplaces.js';
import s1 from './talklines/place1.js'; import s2 from './talklines/place2.js'; import s3 from './talklines/place3.js';
const FILES = [s1, s2, s3];
/* most: conversations a scene; room: past this many seconds into a scene none begins; chance by moment: silence is allowed;
   near: how close two must stand to talk; gap: a breath after the last word */
export const PLACETALK = {max: 84, most: 3, room: 80, near: 6.5, gap: .8, chance: {in: .6, work: .7, after: .85, out: .6}, keep: 160};
export const MOMENTS = ['in', 'work', 'after', 'out'];
export const PLACE_WORDS = ['been', 'first', 'lost', 'won', 'long', 'lately', 'held', 'fell', 'hard', 'night', 'day', 'rain', 'snow', 'fog', 'wind'];
let LIB = null;
export function library(){ if (LIB) return LIB; LIB = parseTalk(FILES); for (const T of LIB){ [T.scene, T.branch, T.moment] = T.id.split('.'); for (const l of T.lines) l.key = hash(l.turns.map(t => t[1]).join('/')).toString(36); } return LIB; }
export const placeCounts = () => { const L = library(); return {topics: L.length, conversations: L.reduce((n, T) => n + T.lines.length, 0)}; };
const bare = id => String(id || '').replace(/^sight_/, '');
export const topicsOf = id => { const k = bare(id); return library().filter(T => T.scene === k); };

/* ---------------------------------------------------------------- what is true here */
const WX = {rain: /rain|drizzle|storm/i, snow: /snow|sleet/i, fog: /fog|mist/i, wind: /wind|gale|storm/i};
const MOMENT = {been: X => !!X.past.n, first: X => !X.past.n, lost: X => !!X.past.lost, won: X => !!X.past.won, long: X => X.past.ago >= 21, lately: X => X.past.n > 0 && X.past.ago <= 7,
  held: X => !!X.S.fight && !X.S.lost, fell: X => !!X.S.lost, hard: X => X.S.downed.size > 0 || X.run.heroes.some(h => h.hp < h.maxHp*.35), night: X => !!X.o.night, day: X => !X.o.night};
for (const k in WX) MOMENT[k] = X => WX[k].test(String(X.past.wx || ''));
const WHO = {there: (h, X) => (X.past.who || []).includes(h.name), fresh: (h, X) => !(X.past.who || []).includes(h.name), hero: (h, X) => X.S.vars.hero === h.name, fell: (h, X) => X.S.downed.has(h.name)};
const TESTS = new Map();
export function condition(tok){ let T = TESTS.get(tok); if (T !== undefined) return T; const not = tok[0] === '!', k = not ? tok.slice(1) : tok; let m; T = null;
  if (MOMENT[k]) T = MOMENT[k];
  else if ((m = /^been\.(\w+)$/.exec(k))) T = X => X.past.branch === m[1];
  else if ((m = /^fx\.(\w+)$/.exec(k))) T = X => !!(X.S.fxDone || {})[m[1]];
  else if ((m = /^([abc])\.(\w+)$/.exec(k)) && WHO[m[2]]) T = X => !!X[m[1]] && WHO[m[2]](X[m[1]], X);
  else if (/^[abc]\.|^(friend|close|odds|samecls|samehome)$/.test(k)) T = deepCondition(k);
  if (T && not){ const Y = T; T = X => !Y(X); } TESTS.set(tok, T); return T; }
export const slotKnown = k => { const m = /^([a-c])\.(\w+)$/.exec(k); return !!m && (m[2] === 'name' || m[2] in factsOf({name: 'Someone', cls: 'knight'})); };
const fill = (t, X) => { let miss = false; const out = t.replace(/\{([a-c])\.(\w+)\}/g, (_, q, k) => { const h = X[q], v = h && (k === 'name' ? first(h.name) : (X.F[q] || {})[k]); if (!v) miss = true; return v; });
  return miss ? null : out.replace(/(^['"]?|[.!?] ['"]?)([a-z])/g, (_, a, b) => a + b.toUpperCase()); };

/* ---------------------------------------------------------------- one of them, said by these people */
const up = h => h && h.alive && !h.downed && !h.sleep, LOCAL = ['d', 'e', 'f', 'g'], secsOf = t => Math.min(5.5, Math.max(2.2, 1.6 + t.length*.055)), stepOf = t => /^\.+$/.test(t) ? 1.4 : secsOf(t)*.82 + .25;
const far = L => L.some(p => L.some(q => Math.hypot(p.x - q.x, p.y - q.y) > PLACETALK.near));
/* a long turn is said a bubble at a time, broken between sentences */
export function breaths(t){ if (!t || t.length <= PLACETALK.max) return [t]; const out = []; for (const x of t.match(/\S.*?[.!?]+(?=\s|$)|\S.+$/g)) if (out.length && (out[out.length - 1] + ' ' + x).length <= PLACETALK.max) out[out.length - 1] += ' ' + x; else out.push(x); return out; }
/* every way these heroes may take the parts of a conversation */
function castings(H, letters, X, conds, F){ const out = []; const go = (i, Y) => { if (i === letters.length){ if (conds.every(c => condition(c)(Y))) out.push(Y); return; }
    for (const h of H){ if (letters.slice(0, i).some(q => Y[q] === h)) continue; go(i + 1, Object.assign({}, Y, {[letters[i]]: h, F: Object.assign({}, Y.F, {[letters[i]]: F(h)})})); } };
  go(0, X); return out; }
const PERSON = /^!?[abc]\.|^(friend|close|odds|samecls|samehome|been|lost|won|long|lately)/;
function choose(run, S, moment){ const P = S.pt, H = run.heroes.filter(h => up(h) && h.ally == null), F = factsOf, X0 = {run, S, o: P.o, past: P.past, M: new Set(), fams: {}, slots: {}, a: null, b: null, c: null, F: {a: null, b: null, c: null}}, live = [];
  const br = P.o.branch, locals = run.npcs.filter(w => w.alive && !w.leaving && !w.downed);
  for (const T of P.topics){ if (T.moment !== moment || T.branch !== '*' && T.branch !== br) continue;
    for (const l of T.lines){ if (P.heard.has(l.key)) continue; const conds = [...T.cond, ...l.cond]; if (conds.some(c => !PERSON.test(c) && !condition(c)(X0))) continue;
      const L = [...new Set(l.turns.map(t => t[0]))], mine = L.filter(q => !LOCAL.includes(q)).sort(), theirs = L.filter(q => LOCAL.includes(q)).map(q => run.npcs[LOCAL.indexOf(q)]);
      if (theirs.some(w => !locals.includes(w)) || mine.length > H.length) continue;
      const ways = castings(H, mine, X0, conds, F).filter(Y => !far([...mine.map(q => Y[q]), ...theirs])); if (!ways.length) continue;
      const Y = run.pr.pick(ways), lines = l.turns.flatMap(([q, t]) => breaths(/^\.+$/.test(t) ? '...' : fill(t, Y)).map(text => ({e: LOCAL.includes(q) ? run.npcs[LOCAL.indexOf(q)] : Y[q], text})));
      if (lines.some(x => !x.text || x.text.length > PLACETALK.max || x.e.team === 0 && !mouthOk(x.e, factsOf(x.e), x.text))) continue;
      const secs = lines.reduce((s, x) => s + stepOf(x.text), 0); if (run.t + secs > PLACETALK.room + 35) continue;
      live.push([{l, lines, secs}, 1 + 2*conds.filter(c => PERSON.test(c)).length]); } }
  if (!live.length) return null; let r = run.pr()*live.reduce((s, q) => s + q[1], 0); for (const [c, w] of live){ r -= w; if (r <= 0) return c; } return live[live.length - 1][0]; }

/* ---------------------------------------------------------------- in the scene (sim/run.js) */
export function placeTalkInit(run, o){ const topics = o.noTalk ? [] : topicsOf(o.id); if (!topics.length) return;
  run.pr = rng(hashSeed(o.seed >>> 0, 'placetalk')); if (o.past && o.past.warm) run.warm = o.past.warm; run.scene.pt = {o, topics, past: o.past || {n: 0}, heard: new Set(o.heard || []), said: [], n: 0, done: {}, cur: null, i: 0, t: 0, rest: 0}; }
/* with a fight still to come nothing waits for talk, so the fight is the same fight with the talk or without it */
const before = run => run.scene.total > 0 && !run.scene.fight;
export const placeTalking = run => !!(run.scene.pt && run.scene.pt.cur) && !before(run);
/* a moment has come: once each (work as often as they set to something new) */
function open(run, S, moment, key){ const P = S.pt; if (P.done[key] || P.cur || P.rest > 0) return; P.done[key] = 1;
  if (P.n >= PLACETALK.most || run.t > PLACETALK.room || run.pr() >= PLACETALK.chance[moment]) return; const c = choose(run, S, moment); if (!c) return;
  P.cur = c; P.i = 0; P.t = 0; P.n++; P.heard.add(c.l.key); P.said.push(c.l.key); }
/* A: {bubble, log} the run's own ways of saying a thing; every tick */
export function placeTalkStep(run, A){ const S = run.scene, P = S && S.pt; if (!P) return; if (P.rest > 0) P.rest -= A.dt;
  if (S.phase === 'fight' || S.phase === 'duel' || S.phase === 'after' || S.endT){ if (P.cur){ P.cur = null; } P.rest = Math.max(P.rest, .4); return; }
  if (!P.cur){ const b = S.beats[S.bi];
    if (S.phase === 'beats' && b){
      if (S.fight && !P.done.after){ P.rest = Math.min(P.rest, 0); open(run, S, 'after', 'after'); }
      else if (!S.fight && S.bi <= 1 && (b[0] === 'walk' || b[0] === 'split')) open(run, S, 'in', 'in');
      else if (b[0] === 'split' && S.splitT > 0 || b[0] === 'act' && S.wait > 0 && b[3] >= 2.4) open(run, S, 'work', 'work' + S.bi); }
    if (!P.cur) return; }
  P.t -= A.dt; if (P.t > 0) return; const L = P.cur.lines;
  if (P.i >= L.length){ P.cur = null; P.rest = PLACETALK.gap; return; }
  const x = L[P.i], y = L.find((q, i) => q.e !== x.e && i > P.i - 2) || L.find(q => q.e !== x.e); if (L.some(q => !up(q.e) || q.e.leaving)){ P.cur = null; P.rest = PLACETALK.gap; return; }
  if (x.text !== '...'){ A.bubble(x.e, x.text, secsOf(x.text)); A.log(`${x.e.name}: "${x.text}"`); }
  if (y && !before(run) && !x.e.goal && Math.hypot(x.e.x - x.e.px, x.e.y - x.e.py) < .01 && !(x.e.anim && x.e.anim.work)) x.e.facing = y.e.x - x.e.x - (y.e.y - x.e.y) > 0 ? 1 : -1;
  P.t = stepOf(x.text); P.i++; }
/* the last beat is done: a word before they go. true while they should stay for it (all of it when they stay sitting there,
   else its last turns are said on the way) */
export function placeTalkOut(run, stay){ const S = run.scene, P = S.pt; if (!P) return false; if (!P.cur){ if (P.rest > 0) return true; if (!S.lost) open(run, S, 'out', 'out'); if (!P.cur) return false; }
  return stay || P.cur.lines.length - P.i > 2; }
const GOES = new Set(['walk', 'split', 'busy', 'npc', 'flee']);
/* may this beat begin, or go on to its end, while they are still talking? Walking goes on; words and set pieces wait */
export function placeTalkHolds(run, b){ const P = run.scene.pt; if (!P.cur || GOES.has(b[0])) return false; if (!before(run)) return true;
  if (b[0] === 'say' && !(P.i >= P.cur.lines.length)) P.cur = null; return false; }      /* (the scene has something to say: theirs is left there) */
/* ---------------------------------------------------------------- what the guild keeps of it (sim/events.js stageScenes) */
/* what a scene is told of the last time they stopped there, and what was said there before */
export function placePast(g, id, party, today, wx){ if (!topicsOf(id).length) return null; const k = bare(id), S0 = (g.realm && g.realm.sights) || {}, at = (S0.last || {})[k], q = (S0.log || []).filter(x => x.id === k).pop() || null;
  const C = (g.company && g.company.members) || [], mine = new Set(topicsOf(id).flatMap(T => T.lines.map(l => l.key)));
  return {past: {n: at != null ? 1 : 0, ago: at != null ? today - at : null, branch: q ? q.br || q.ask || null : null, lost: !!(q && q.won === false), won: !!(q && q.won), who: at == null ? [] : q && q.who || C, wx: wx || null, warm: warmMap(g, party)},
    heard: ((g.realm && g.realm.heard) || []).filter(x => mine.has(x))}; }
export function noteHeard(g, said){ if (!said || !said.length) return; const H = g.realm.heard || (g.realm.heard = []); for (const k of said){ const i = H.indexOf(k); if (i >= 0) H.splice(i, 1); H.push(k); } if (H.length > PLACETALK.keep) H.splice(0, H.length - PLACETALK.keep); }

/* ---------------------------------------------------------------- the same places talked of elsewhere (view/lifetalk.js) */
/* at.<place>            in this town or village
   s.<sight>[.<branch>]  the Company stopped there within SAW days (and met that), s.<sight>.lost beaten back there
   old.<sight>           it was there, but longer ago; helped.<sight>[.2] somebody's trouble there was put right, ever (or the second one too)
   asks.<sight>[.<k>]    somebody is asking for help there now
   a.saw.<sight>         this one was with the Company there, those days
   new.<place>           the Company's first stay there; back.<place> its third or later
   a.did.<act>           this one has taken a hand in that place's own work (sim/epithets.js noteDeed)
   wallwhole, dugout     Breachwall's gap closed for good, Turfstead's buried house dug out; cultgone the Cult broken */
export const SAW = 6;
const logOf = (g, id) => (((g.realm || {}).sights || {}).log || []).filter(q => q.id === id).pop() || null, today = g => Math.floor((g.clock || 0)/1800) + 1;
const STATE = {wallwhole: X => breachOf(X.g).full, dugout: X => digOf(X.g).full, cultgone: X => cultMood(X.g) === 'gone'};
export function placeCond(k){ let m;
  if ((m = /^at\.(\w+)$/.exec(k))) return X => X.place === m[1];
  if ((m = /^s\.(\w+)(?:\.(\w+))?$/.exec(k))) return X => { const q = logOf(X.g, m[1]); return !!q && today(X.g) - q.day <= SAW && (!m[2] || (m[2] === 'lost' ? q.won === false : (q.br || q.ask) === m[2] && q.won !== false)); };
  if ((m = /^old\.(\w+)$/.exec(k))) return X => { const at = (((X.g.realm || {}).sights || {}).last || {})[m[1]]; return at != null && today(X.g) - at > SAW; };
  if ((m = /^helped\.(\w+)(?:\.(\d))?$/.exec(k))) return X => ((((X.g.realm || {}).sights || {}).met || {})[m[1]] || 0) >= +(m[2] || 1);
  if ((m = /^asks\.(\w+)(?:\.(\d))?$/.exec(k))) return X => { const q = ((X.g.realm || {}).sights || {}).ask; return !!q && q.id === m[1] && (m[2] == null || q.k === +m[2]); };
  if ((m = /^([abc])\.saw\.(\w+)$/.exec(k))) return X => { const p = X[m[1]], q = p && logOf(X.g, m[2]); return !!q && today(X.g) - q.day <= SAW && (q.who || []).includes(p.name); };
  if ((m = /^(new|back)\.(\w+)$/.exec(k))) return X => { const n = ((((X.g.life || {}).places || {})[m[2]]) || {}).visits || 0; return m[1] === 'new' ? n <= 1 : n >= 3; };
  if ((m = /^([abc])\.did\.(\w+)$/.exec(k))) return X => { const p = X[m[1]], E = p && ((X.g.life || {}).epi || {})[p.name]; return !!E && Object.values(E).some(q => q.acts[m[2]]); };
  if (STATE[k]) return STATE[k];
  return null; }
